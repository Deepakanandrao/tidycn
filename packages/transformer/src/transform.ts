import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Node, Project, SyntaxKind, type CallExpression, type SourceFile } from "ts-morph";
import {
  findCvaDeclarations,
  findSlotClassTargets,
  getStringLiteralValue,
  isStringTernary,
  normalizeConditionKey,
  setStringLiteralValue,
} from "./ast-helpers.js";
import { buildClassCatalog, renderClassesMarkdown } from "./class-docs.js";
import { sha256, splitMarkerAndUtilityTokens } from "./tokens.js";
import type {
  ClassRuleMapping,
  ComponentMapping,
  ComponentTransformResult,
  ExtractedCssRule,
  MappingConfig,
  SnapshotReport,
  TransformWarning,
  UpstreamRegistryItem,
} from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../../..");

const ICON_LIBRARY_PROPS = new Set([
  "lucide",
  "tabler",
  "hugeicons",
  "phosphor",
  "remixicon",
]);

function buildSelectors(rule: ClassRuleMapping): string[] {
  const names = [rule.className, ...(rule.aliases ?? [])];
  return names.map((name) => (name.startsWith(".") ? name : `.${name}`));
}

function buildReplacementString(markerTokens: string[], className: string): string {
  return [...markerTokens, className].join(" ").trim();
}

function recordRule(
  rules: ExtractedCssRule[],
  ruleMapping: ClassRuleMapping,
  sourceKey: string,
  utilities: string
): void {
  const trimmed = utilities.trim();
  if (!trimmed) return;

  const nextHash = sha256(trimmed);
  const previousHash = ruleMapping.hash;
  const drifted = previousHash.length > 0 && previousHash !== nextHash;
  ruleMapping.hash = nextHash;

  rules.push({
    selectors: buildSelectors(ruleMapping),
    utilities: trimmed,
    sourceKey,
    hash: nextHash,
    previousHash,
    drifted,
  });
}

function transformCvaCalls(
  sourceFile: SourceFile,
  componentName: string,
  componentMapping: ComponentMapping,
  rules: ExtractedCssRule[],
  warnings: TransformWarning[]
): void {
  const cvaDecls = findCvaDeclarations(sourceFile);

  for (const decl of cvaDecls) {
    const cvaMapping = componentMapping.cva?.[decl.varName];
    if (!cvaMapping) {
      warnings.push({
        component: componentName,
        kind: "unmapped-cva",
        detail: `Unmapped cva declaration "${decl.varName}"`,
      });
      continue;
    }

    if (decl.baseArg && decl.baseLiteral !== null) {
      const { markerTokens, utilityTokens } = splitMarkerAndUtilityTokens(decl.baseLiteral);
      if (utilityTokens.length > 0) {
        recordRule(rules, cvaMapping.base, `cva.${decl.varName}.base`, utilityTokens.join(" "));
        setStringLiteralValue(
          decl.baseArg,
          buildReplacementString(markerTokens, cvaMapping.base.className)
        );
      }
    }

    for (const group of decl.variantGroups) {
      const groupMap = cvaMapping.variants?.[group.groupKey];

      for (const opt of group.options) {
        if (opt.literalValue === null) {
          warnings.push({
            component: componentName,
            kind: "dynamic-expression",
            detail: `Non-literal variant value in ${decl.varName}.variants.${group.groupKey}.${opt.optionKey}`,
          });
          continue;
        }

        const { markerTokens, utilityTokens } = splitMarkerAndUtilityTokens(opt.literalValue);
        if (utilityTokens.length === 0) {
          continue;
        }

        const ruleMapping = groupMap?.[opt.optionKey];
        if (!ruleMapping) {
          warnings.push({
            component: componentName,
            kind: "unmapped-variant",
            detail: `Unmapped variant ${decl.varName}.variants.${group.groupKey}.${opt.optionKey}`,
          });
          continue;
        }

        recordRule(
          rules,
          ruleMapping,
          `cva.${decl.varName}.variants.${group.groupKey}.${opt.optionKey}`,
          utilityTokens.join(" ")
        );
        setStringLiteralValue(
          opt.initializer,
          buildReplacementString(markerTokens, ruleMapping.className)
        );
      }
    }
  }
}

function transformCnCall(
  cnCall: CallExpression,
  componentName: string,
  slotKey: string,
  componentMapping: ComponentMapping,
  rules: ExtractedCssRule[],
  warnings: TransformWarning[]
): void {
  const args = cnCall.getArguments();
  const staticLiteralIndices: number[] = [];
  const staticLiteralValues: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (Node.isStringLiteral(arg) || Node.isNoSubstitutionTemplateLiteral(arg)) {
      staticLiteralIndices.push(i);
      staticLiteralValues.push(arg.getLiteralValue());
      continue;
    }

    // Ignore plain identifier (e.g. className), mapped cva call, or imported *Variants() call
    if (Node.isIdentifier(arg)) continue;
    if (Node.isCallExpression(arg)) {
      const callee = arg.getExpression().getText();
      if (
        (componentMapping.cva && callee in componentMapping.cva) ||
        /Variants$/.test(callee)
      ) {
        continue;
      }
    }

    // Tier 2a: `cond && "classes"` modifier
    if (Node.isBinaryExpression(arg) && arg.getOperatorToken().getText() === "&&") {
      const right = arg.getRight();
      const rightValue = getStringLiteralValue(right);
      if (rightValue !== null) {
        const modKey = `${slotKey}:${normalizeConditionKey(arg.getLeft())}`;
        const modRule = componentMapping.modifiers?.[modKey];
        if (modRule) {
          const { markerTokens, utilityTokens } = splitMarkerAndUtilityTokens(rightValue);
          if (utilityTokens.length > 0) {
            recordRule(rules, modRule, `modifier.${modKey}`, utilityTokens.join(" "));
            setStringLiteralValue(
              right,
              buildReplacementString(markerTokens, modRule.className)
            );
          }
          continue;
        }
      }
    }

    // Tier 2b: `cond ? "true classes" : "false classes"` modifier
    if (isStringTernary(arg)) {
      const condKey = normalizeConditionKey(arg.getCondition());
      const trueKey = `${slotKey}?true:${condKey}`;
      const falseKey = `${slotKey}?false:${condKey}`;
      const trueRule = componentMapping.modifiers?.[trueKey];
      const falseRule = componentMapping.modifiers?.[falseKey];

      if (trueRule || falseRule) {
        if (trueRule) {
          const raw = getStringLiteralValue(arg.getWhenTrue())!;
          const { markerTokens, utilityTokens } = splitMarkerAndUtilityTokens(raw);
          if (utilityTokens.length > 0) {
            recordRule(rules, trueRule, `modifier.${trueKey}`, utilityTokens.join(" "));
            setStringLiteralValue(
              arg.getWhenTrue(),
              buildReplacementString(markerTokens, trueRule.className)
            );
          }
        }
        if (falseRule) {
          const raw = getStringLiteralValue(arg.getWhenFalse())!;
          const { markerTokens, utilityTokens } = splitMarkerAndUtilityTokens(raw);
          if (utilityTokens.length > 0) {
            recordRule(rules, falseRule, `modifier.${falseKey}`, utilityTokens.join(" "));
            setStringLiteralValue(
              arg.getWhenFalse(),
              buildReplacementString(markerTokens, falseRule.className)
            );
          }
        }
        continue;
      }
    }

    warnings.push({
      component: componentName,
      kind: "dynamic-expression",
      detail: `Dynamic expression in data-slot="${slotKey}": ${arg.getText()}`,
    });
  }

  if (staticLiteralIndices.length === 0) {
    return;
  }

  const mergedRaw = staticLiteralValues.join(" ");
  const { markerTokens, utilityTokens } = splitMarkerAndUtilityTokens(mergedRaw);
  if (utilityTokens.length === 0) {
    return;
  }

  const slotRule = componentMapping.slots[slotKey];
  if (!slotRule) {
    warnings.push({
      component: componentName,
      kind: "unmapped-slot",
      detail: `Unmapped data-slot="${slotKey}"`,
    });
    return;
  }

  recordRule(rules, slotRule, `slot.${slotKey}`, utilityTokens.join(" "));

  const firstIdx = staticLiteralIndices[0];
  args[firstIdx].replaceWithText(
    JSON.stringify(buildReplacementString(markerTokens, slotRule.className))
  );

  for (let i = staticLiteralIndices.length - 1; i >= 1; i--) {
    cnCall.removeArgument(staticLiteralIndices[i]);
  }
}

function transformSlotElements(
  sourceFile: SourceFile,
  componentName: string,
  componentMapping: ComponentMapping,
  rules: ExtractedCssRule[],
  warnings: TransformWarning[]
): void {
  const targets = findSlotClassTargets(sourceFile);

  for (const target of targets) {
    if (target.kind === "jsx-string" && target.stringNode) {
      const raw = getStringLiteralValue(target.stringNode);
      if (raw === null) continue;

      const { markerTokens, utilityTokens } = splitMarkerAndUtilityTokens(raw);
      if (utilityTokens.length === 0) continue;

      const slotRule = componentMapping.slots[target.slotKey];
      if (!slotRule) {
        warnings.push({
          component: componentName,
          kind: "unmapped-slot",
          detail: `Unmapped data-slot="${target.slotKey}"`,
        });
        continue;
      }

      recordRule(rules, slotRule, `slot.${target.slotKey}`, utilityTokens.join(" "));
      setStringLiteralValue(
        target.stringNode,
        buildReplacementString(markerTokens, slotRule.className)
      );
      continue;
    }

    if (target.kind === "cn-call" && target.cnCall) {
      transformCnCall(
        target.cnCall,
        componentName,
        target.slotKey,
        componentMapping,
        rules,
        warnings
      );
    }
  }
}

function normalizeUpstreamImportsAndIcons(
  sourceFile: SourceFile,
  style: string
): void {
  const usedLucideIcons = new Set<string>();

  for (const el of sourceFile.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement)) {
    if (el.getTagNameNode().getText() !== "IconPlaceholder") continue;

    const lucideAttr = el.getAttribute("lucide");
    if (!lucideAttr || !Node.isJsxAttribute(lucideAttr)) continue;

    const init = lucideAttr.getInitializer();
    if (!init || !Node.isStringLiteral(init)) continue;

    const iconName = init.getLiteralValue();
    usedLucideIcons.add(iconName);
    el.getTagNameNode().replaceWithText(iconName);

    for (const attr of el.getAttributes()) {
      if (Node.isJsxAttribute(attr) && ICON_LIBRARY_PROPS.has(attr.getNameNode().getText())) {
        attr.remove();
      }
    }
  }

  let existingLucideImport = sourceFile.getImportDeclaration("lucide-react");

  for (const imp of sourceFile.getImportDeclarations()) {
    const spec = imp.getModuleSpecifierValue();

    if (spec === "@/app/(create)/components/icon-placeholder") {
      if (usedLucideIcons.size > 0) {
        if (existingLucideImport) {
          const existingNames = new Set(
            existingLucideImport.getNamedImports().map((n) => n.getName())
          );
          const toAdd = Array.from(usedLucideIcons)
            .filter((name) => !existingNames.has(name))
            .sort();
          if (toAdd.length > 0) {
            existingLucideImport.addNamedImports(toAdd);
          }
          imp.remove();
        } else {
          imp.setModuleSpecifier("lucide-react");
          imp.removeNamedImports();
          imp.addNamedImports(Array.from(usedLucideIcons).sort());
          existingLucideImport = imp;
        }
      } else {
        imp.remove();
      }
      continue;
    }

    const uiPrefix = `@/registry/${style}/ui/`;
    if (spec.startsWith(uiPrefix)) {
      imp.setModuleSpecifier(`./${spec.slice(uiPrefix.length)}`);
      continue;
    }

    const hooksPrefix = `@/registry/${style}/hooks/`;
    if (spec.startsWith(hooksPrefix)) {
      imp.setModuleSpecifier(`../hooks/${spec.slice(hooksPrefix.length)}`);
      continue;
    }

    const libPrefix = `@/registry/${style}/lib/`;
    if (spec.startsWith(libPrefix)) {
      imp.setModuleSpecifier(`../lib/${spec.slice(libPrefix.length)}`);
    }
  }
}

function stripPackageVersion(spec: string): string {
  if (spec.startsWith("@")) {
    const slashIdx = spec.indexOf("/");
    const atIdx = spec.indexOf("@", slashIdx + 1);
    return atIdx === -1 ? spec : spec.slice(0, atIdx);
  }
  const atIdx = spec.indexOf("@");
  return atIdx === -1 ? spec : spec.slice(0, atIdx);
}

function collectExternalDependencies(
  sourceFile: SourceFile,
  upstreamDeps: string[] = []
): string[] {
  const byBaseName = new Map<string, string>();
  for (const dep of upstreamDeps) {
    byBaseName.set(stripPackageVersion(dep), dep);
  }

  for (const imp of sourceFile.getImportDeclarations()) {
    const spec = imp.getModuleSpecifierValue();
    if (spec.startsWith(".") || spec.startsWith("@/") || spec.startsWith("~/")) {
      continue;
    }
    if (spec === "react" || spec === "react-dom") {
      continue;
    }

    let pkgName: string | null = null;
    if (spec.startsWith("@")) {
      const [scope, pkg] = spec.split("/");
      if (scope && pkg) {
        pkgName = `${scope}/${pkg}`;
      }
    } else {
      const [pkg] = spec.split("/");
      if (pkg) {
        pkgName = pkg;
      }
    }

    if (pkgName && !byBaseName.has(pkgName)) {
      byBaseName.set(pkgName, pkgName);
    }
  }

  return Array.from(byBaseName.values()).sort();
}

function renderCssFile(componentTitle: string, rules: ExtractedCssRule[]): string {
  if (rules.length === 0) {
    return `/* Generated by Tidycn — ${componentTitle} (no extracted utility rules) */\n`;
  }

  const lines: string[] = [
    `/* Generated by Tidycn — ${componentTitle} */`,
    "@layer components {",
  ];

  for (const rule of rules) {
    lines.push(`  ${rule.selectors.join(",\n  ")} {`);
    lines.push(`    @apply ${rule.utilities};`);
    lines.push("  }");
    lines.push("");
  }

  if (lines[lines.length - 1] === "") {
    lines.pop();
  }
  lines.push("}");
  lines.push("");
  return lines.join("\n");
}

function buildRegistryCssObject(
  rules: ExtractedCssRule[]
): Record<string, Record<string, Record<string, Record<string, never>>>> {
  const layerRules: Record<string, Record<string, Record<string, never>>> = {};

  for (const rule of rules) {
    const selector = rule.selectors.join(", ");
    layerRules[selector] = {
      [`@apply ${rule.utilities}`]: {},
    };
  }

  return {
    "@layer components": layerRules,
  };
}

function buildCombinedCss(results: ComponentTransformResult[]): string {
  const sections: string[] = [
    "/* Generated by Tidycn — Full Component Stylesheet Bundle */",
    "@layer components {",
  ];

  for (const result of results) {
    if (result.rules.length === 0) continue;
    sections.push(`  /* ${result.name} */`);
    for (const rule of result.rules) {
      sections.push(`  ${rule.selectors.join(",\n  ")} {`);
      sections.push(`    @apply ${rule.utilities};`);
      sections.push("  }");
      sections.push("");
    }
  }

  if (sections[sections.length - 1] === "") {
    sections.pop();
  }
  sections.push("}");
  sections.push("");
  return sections.join("\n");
}

async function main(): Promise<void> {
  const mappingPath = path.join(REPO_ROOT, "mapping.json");
  const mapping = JSON.parse(await readFile(mappingPath, "utf8")) as MappingConfig;
  const style = mapping.upstream.style;

  const uiOutDir = path.join(REPO_ROOT, "registry", "ui");
  const stylesOutDir = path.join(REPO_ROOT, "registry", "styles");
  const hooksOutDir = path.join(REPO_ROOT, "registry", "hooks");
  const libOutDir = path.join(REPO_ROOT, "registry", "lib");
  const playgroundUpstreamDir = path.join(REPO_ROOT, "apps", "playground", "src", "upstream");
  const playgroundHooksDir = path.join(REPO_ROOT, "apps", "playground", "src", "hooks");
  const playgroundLibDir = path.join(REPO_ROOT, "apps", "playground", "src", "lib");

  await Promise.all([
    mkdir(uiOutDir, { recursive: true }),
    mkdir(stylesOutDir, { recursive: true }),
    mkdir(hooksOutDir, { recursive: true }),
    mkdir(libOutDir, { recursive: true }),
    mkdir(playgroundUpstreamDir, { recursive: true }),
    mkdir(playgroundHooksDir, { recursive: true }),
    mkdir(playgroundLibDir, { recursive: true }),
  ]);

  const project = new Project({ useInMemoryFileSystem: true });
  const results: ComponentTransformResult[] = [];
  const allWarnings: TransformWarning[] = [];

  for (const [componentName, componentMapping] of Object.entries(mapping.components)) {
    const cachePath = path.join(REPO_ROOT, "upstream-cache", style, `${componentName}.json`);
    const upstreamItem = JSON.parse(
      await readFile(cachePath, "utf8")
    ) as UpstreamRegistryItem;

    const primaryFile = upstreamItem.files.find((f) => f.path.endsWith(".tsx"));
    if (!primaryFile) {
      throw new Error(`No .tsx file found in ${cachePath}`);
    }

    const upstreamHash = sha256(primaryFile.content);

    const upstreamMirrorFile = project.createSourceFile(
      `${componentName}.upstream.tsx`,
      primaryFile.content,
      { overwrite: true }
    );
    normalizeUpstreamImportsAndIcons(upstreamMirrorFile, style);

    const sourceFile = project.createSourceFile(
      `${componentName}.tsx`,
      primaryFile.content,
      { overwrite: true }
    );
    normalizeUpstreamImportsAndIcons(sourceFile, style);

    const rules: ExtractedCssRule[] = [];
    const warnings: TransformWarning[] = [];

    transformCvaCalls(sourceFile, componentName, componentMapping, rules, warnings);
    transformSlotElements(sourceFile, componentName, componentMapping, rules, warnings);

    const dependencies = collectExternalDependencies(
      sourceFile,
      upstreamItem.dependencies
    );
    const registryDependencies = upstreamItem.registryDependencies ?? [];

    const outputTsxPath = path.join(uiOutDir, `${componentName}.tsx`);
    const outputCssPath = path.join(stylesOutDir, `${componentName}.css`);
    const upstreamMirrorPath = path.join(playgroundUpstreamDir, `${componentName}.tsx`);

    await writeFile(upstreamMirrorPath, upstreamMirrorFile.getFullText(), "utf8");
    await writeFile(outputTsxPath, sourceFile.getFullText(), "utf8");
    await writeFile(
      outputCssPath,
      renderCssFile(componentMapping.title, rules),
      "utf8"
    );

    results.push({
      name: componentName,
      sourceTsxPath: primaryFile.path,
      outputTsxPath: path.relative(REPO_ROOT, outputTsxPath),
      outputCssPath: path.relative(REPO_ROOT, outputCssPath),
      dependencies,
      registryDependencies,
      rules,
      warnings,
      upstreamHash,
    });
    allWarnings.push(...warnings);
  }

  // Verify global selector uniqueness across all components
  const seenSelectors = new Map<string, string>();
  const collisions: string[] = [];
  for (const result of results) {
    for (const rule of result.rules) {
      for (const sel of rule.selectors) {
        const owner = seenSelectors.get(sel);
        if (owner) {
          collisions.push(`${sel} (${owner} vs ${result.name}:${rule.sourceKey})`);
        } else {
          seenSelectors.set(sel, `${result.name}:${rule.sourceKey}`);
        }
      }
    }
  }
  if (collisions.length > 0) {
    throw new Error(`Duplicate CSS selectors detected:\n  - ${collisions.join("\n  - ")}`);
  }

  // Copy auxiliary hook/lib registry items
  const hookItems: Array<Record<string, unknown>> = [];
  for (const hookName of mapping.hooks ?? []) {
    const cachePath = path.join(REPO_ROOT, "upstream-cache", style, `${hookName}.json`);
    const upstreamHook = JSON.parse(
      await readFile(cachePath, "utf8")
    ) as UpstreamRegistryItem;

    const itemFiles: Array<{ path: string; type: string }> = [];

    for (const file of upstreamHook.files) {
      const fileName = path.basename(file.path);
      const isLib = file.type === "registry:lib" || file.path.includes("/lib/");
      const outDir = isLib ? libOutDir : hooksOutDir;
      const mirrorDir = isLib ? playgroundLibDir : playgroundHooksDir;

      const hookSource = project.createSourceFile(
        `aux_${fileName}`,
        file.content,
        { overwrite: true }
      );
      normalizeUpstreamImportsAndIcons(hookSource, style);

      const outPath = path.join(outDir, fileName);
      const mirrorPath = path.join(mirrorDir, fileName);
      await writeFile(outPath, hookSource.getFullText(), "utf8");
      await writeFile(mirrorPath, hookSource.getFullText(), "utf8");

      itemFiles.push({
        path: path.relative(REPO_ROOT, outPath),
        type: file.type,
      });
    }

    hookItems.push({
      name: upstreamHook.name,
      type: upstreamHook.type,
      ...(upstreamHook.dependencies?.length
        ? { dependencies: upstreamHook.dependencies }
        : {}),
      files: itemFiles,
    });
  }

  // Write combined optional stylesheet bundle
  const combinedCssPath = path.join(stylesOutDir, "tidycn.css");
  await writeFile(combinedCssPath, buildCombinedCss(results), "utf8");

  // Upstream lists dependencies by bare name ("button"), which the shadcn CLI
  // resolves against upstream shadcn/ui, not this registry. Point every
  // dependency this registry also publishes at its own GitHub address
  // ("owner/repo/button") so installing one Tidycn component never pulls in
  // (or overwrites a Tidycn file with) the upstream version.
  const githubRepo = mapping.registry.homepage.match(
    /^https:\/\/github\.com\/([^/]+\/[^/]+?)\/?$/
  )?.[1];
  if (!githubRepo) {
    throw new Error(
      `mapping.registry.homepage must be a GitHub repository URL, got "${mapping.registry.homepage}"`
    );
  }
  const ownItemNames = new Set<string>([
    ...results.map((result) => result.name),
    ...hookItems.map((item) => String(item.name)),
  ]);
  const toOwnRegistryDependency = (dep: string) =>
    ownItemNames.has(dep) ? `${githubRepo}/${dep}` : dep;

  // Write root registry.json following shadcn GitHub Registry schema
  const registryItems = [
    ...results.map((result) => {
      const meta = mapping.components[result.name];
      return {
        name: result.name,
        type: "registry:ui",
        title: meta.title,
        description: meta.description,
        ...(result.dependencies.length > 0 ? { dependencies: result.dependencies } : {}),
        ...(result.registryDependencies.length > 0
          ? {
              registryDependencies: result.registryDependencies.map(
                toOwnRegistryDependency
              ),
            }
          : {}),
        files: [
          {
            path: result.outputTsxPath,
            type: "registry:ui",
          },
        ],
        ...(result.rules.length > 0
          ? { css: buildRegistryCssObject(result.rules) }
          : {}),
      };
    }),
    ...hookItems,
    {
      name: "tidycn-styles",
      type: "registry:style",
      title: "Tidycn Full Stylesheet",
      description:
        "Optional combined Tailwind v4 @layer components bundle for all Tidycn components.",
      files: [],
      css: buildRegistryCssObject(results.flatMap((result) => result.rules)),
    },
  ];

  const registryJson = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: mapping.registry.name,
    homepage: mapping.registry.homepage,
    items: registryItems,
  };

  await writeFile(
    path.join(REPO_ROOT, "registry.json"),
    `${JSON.stringify(registryJson, null, 2)}\n`,
    "utf8"
  );

  // Persist updated hashes back into mapping.json
  await writeFile(mappingPath, `${JSON.stringify(mapping, null, 2)}\n`, "utf8");

  // Write upstream-snapshot.json report
  const snapshot: SnapshotReport = {
    generatedAt: new Date().toISOString(),
    style,
    components: Object.fromEntries(
      results.map((result) => [
        result.name,
        {
          upstreamHash: result.upstreamHash,
          rules: Object.fromEntries(
            result.rules.map((rule) => [
              rule.sourceKey,
              {
                selectors: rule.selectors,
                hash: rule.hash,
                drifted: rule.drifted,
              },
            ])
          ),
        },
      ])
    ),
    warnings: allWarnings,
  };

  await writeFile(
    path.join(REPO_ROOT, "upstream-snapshot.json"),
    `${JSON.stringify(snapshot, null, 2)}\n`,
    "utf8"
  );

  // Generate structured class reference (classes.json + CLASSES.md) for humans and AI
  const classCatalog = buildClassCatalog(mapping, results);
  await writeFile(
    path.join(REPO_ROOT, "classes.json"),
    `${JSON.stringify(classCatalog, null, 2)}\n`,
    "utf8"
  );
  await writeFile(
    path.join(REPO_ROOT, "CLASSES.md"),
    renderClassesMarkdown(mapping, classCatalog),
    "utf8"
  );

  const totalRules = results.reduce((sum, r) => sum + r.rules.length, 0);
  const totalDrifted = results.reduce(
    (sum, r) => sum + r.rules.filter((rule) => rule.drifted).length,
    0
  );
  console.log(
    `Transformed ${results.length} UI component(s) and ${hookItems.length} auxiliary item(s): ${totalRules} CSS rule(s), ${totalDrifted} drifted, ${allWarnings.length} warning(s).`
  );

  if (allWarnings.length > 0) {
    console.warn("\nWarnings:");
    for (const warning of allWarnings) {
      console.warn(`  [${warning.component}] (${warning.kind}) ${warning.detail}`);
    }
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
