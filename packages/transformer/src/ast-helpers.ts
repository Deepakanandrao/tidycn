import {
  Node,
  SyntaxKind,
  type CallExpression,
  type ConditionalExpression,
  type Expression,
  type JsxAttribute,
  type JsxOpeningElement,
  type JsxSelfClosingElement,
  type ObjectLiteralExpression,
  type PropertyAssignment,
  type SourceFile,
} from "ts-morph";
import { splitMarkerAndUtilityTokens } from "./tokens.js";

export function getPropertyKeyName(node: Node): string | null {
  if (Node.isIdentifier(node)) {
    return node.getText();
  }
  if (Node.isStringLiteral(node) || Node.isNoSubstitutionTemplateLiteral(node)) {
    return node.getLiteralValue();
  }
  return null;
}

export function getStringLiteralValue(expr: Expression | undefined): string | null {
  if (!expr) return null;
  if (Node.isStringLiteral(expr) || Node.isNoSubstitutionTemplateLiteral(expr)) {
    return expr.getLiteralValue();
  }
  return null;
}

export function setStringLiteralValue(expr: Expression, value: string): void {
  if (Node.isStringLiteral(expr) || Node.isNoSubstitutionTemplateLiteral(expr)) {
    expr.replaceWithText(JSON.stringify(value));
  }
}

export interface CvaVariantOptionNode {
  optionKey: string;
  initializer: Expression;
  literalValue: string | null;
}

export interface CvaVariantGroupNode {
  groupKey: string;
  options: CvaVariantOptionNode[];
}

export interface CvaDeclInfo {
  varName: string;
  baseArg: Expression | undefined;
  baseLiteral: string | null;
  variantGroups: CvaVariantGroupNode[];
}

export function findCvaDeclarations(sourceFile: SourceFile): CvaDeclInfo[] {
  const results: CvaDeclInfo[] = [];

  for (const decl of sourceFile.getVariableDeclarations()) {
    const initializer = decl.getInitializer();
    if (!initializer || !Node.isCallExpression(initializer)) continue;
    if (initializer.getExpression().getText() !== "cva") continue;

    const varName = decl.getName();
    const args = initializer.getArguments();
    const baseArg = args[0] && Node.isExpression(args[0]) ? args[0] : undefined;
    const baseLiteral = getStringLiteralValue(baseArg);

    const variantGroups: CvaVariantGroupNode[] = [];
    const configArg = args[1];
    if (configArg && Node.isObjectLiteralExpression(configArg)) {
      const variantsProp = configArg.getProperty("variants");
      if (variantsProp && Node.isPropertyAssignment(variantsProp)) {
        const variantsObj = variantsProp.getInitializer();
        if (variantsObj && Node.isObjectLiteralExpression(variantsObj)) {
          for (const groupProp of variantsObj.getProperties()) {
            if (!Node.isPropertyAssignment(groupProp)) continue;
            const groupKey = getPropertyKeyName(groupProp.getNameNode());
            if (!groupKey) continue;
            const groupObj = groupProp.getInitializer();
            if (!groupObj || !Node.isObjectLiteralExpression(groupObj)) continue;

            const options: CvaVariantOptionNode[] = [];
            for (const optProp of groupObj.getProperties()) {
              if (!Node.isPropertyAssignment(optProp)) continue;
              const optionKey = getPropertyKeyName(optProp.getNameNode());
              if (!optionKey) continue;
              const optInit = optProp.getInitializer();
              if (!optInit) continue;
              options.push({
                optionKey,
                initializer: optInit,
                literalValue: getStringLiteralValue(optInit),
              });
            }
            variantGroups.push({ groupKey, options });
          }
        }
      }
    }

    results.push({ varName, baseArg, baseLiteral, variantGroups });
  }

  return results;
}

/**
 * Separates owner and tag in the key of a class string that one component
 * passes to another on an element without data-slot ("command-input>input-group").
 * It cannot occur in a data-slot name, so the two kinds of key never collide.
 */
export const PASSED_CLASS_SEPARATOR = ">";

export interface SlotClassTarget {
  /** Base data-slot name (e.g., "sidebar"), or "<owner>><tag>" for a passed class string */
  baseSlot: string;
  /** Disambiguated slot key when a file has >1 styled elements with the same data-slot (e.g., "sidebar#2") */
  slotKey: string;
  kind: "jsx-string" | "cn-call";
  /** For kind === "jsx-string", the StringLiteral inside className="..." */
  stringNode?: Expression;
  /** For kind === "cn-call", the cn(...) CallExpression */
  cnCall?: CallExpression;
  /** JSX tag the class sits on ("div", "Loader2Icon"); "" for a useRender() call */
  tagName: string;
  /** The element's data-slot, also when the key is a passed-class key */
  dataSlot: string | null;
}

function getSlotNameFromJsx(
  element: JsxOpeningElement | JsxSelfClosingElement
): string | null {
  const attr = element.getAttribute("data-slot");
  if (!attr || !Node.isJsxAttribute(attr)) return null;
  const init = attr.getInitializer();
  if (!init) return null;
  if (Node.isStringLiteral(init)) {
    return init.getLiteralValue();
  }
  if (Node.isJsxExpression(init)) {
    return getStringLiteralValue(init.getExpression());
  }
  return null;
}

function getClassNameAttrFromJsx(
  element: JsxOpeningElement | JsxSelfClosingElement
): JsxAttribute | null {
  const attr = element.getAttribute("className");
  if (!attr || !Node.isJsxAttribute(attr)) return null;
  return attr;
}

function toKebabCase(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

/**
 * Components whose styles Tidycn generates: imported from another registry
 * file ("@/registry/<style>/ui/button" upstream, "./button" once rewritten)
 * or declared in this file.
 */
function findStyledComponentNames(sourceFile: SourceFile): Set<string> {
  const names = new Set<string>();
  for (const declaration of sourceFile.getImportDeclarations()) {
    const specifier = declaration.getModuleSpecifierValue();
    if (!/^\.\/[a-z0-9-]+$|\/ui\/[a-z0-9-]+$/.test(specifier)) continue;
    for (const named of declaration.getNamedImports()) {
      names.add(named.getAliasNode()?.getText() ?? named.getName());
    }
  }
  for (const declaration of sourceFile.getFunctions()) {
    const name = declaration.getName();
    if (name && /^[A-Z]/.test(name)) names.add(name);
  }
  return names;
}

function hasUtilities(expr: Node | undefined): boolean {
  if (!expr || !(Node.isStringLiteral(expr) || Node.isNoSubstitutionTemplateLiteral(expr))) {
    return false;
  }
  return splitMarkerAndUtilityTokens(expr.getLiteralValue()).utilityTokens.length > 0;
}

/** True when a className initializer holds utilities the transformer can move into a class. */
function classNameHasUtilities(init: Node): boolean {
  if (Node.isStringLiteral(init)) return hasUtilities(init);
  if (!Node.isJsxExpression(init)) return false;
  const expr = init.getExpression();
  if (!expr || !Node.isCallExpression(expr) || expr.getExpression().getText() !== "cn") {
    return false;
  }
  return expr.getArguments().some((arg) => {
    if (hasUtilities(arg)) return true;
    if (Node.isBinaryExpression(arg) && arg.getOperatorToken().getText() === "&&") {
      return hasUtilities(arg.getRight());
    }
    if (Node.isConditionalExpression(arg)) {
      return hasUtilities(arg.getWhenTrue()) || hasUtilities(arg.getWhenFalse());
    }
    return false;
  });
}

/**
 * Key for a class string that a component passes to another Tidycn component
 * on an element without data-slot, for example the <InputGroup className="...">
 * inside CommandInput: "command-input>input-group".
 *
 * Left as utilities, such a string outranks every rule of the receiving
 * component, state rules included, because utilities beat @layer components.
 * Upstream has both in one layer and lets the receiving component's state
 * utilities win. As a class of its own the string joins that layer again.
 */
function getPassedClassSlotName(
  element: JsxOpeningElement | JsxSelfClosingElement,
  styledComponents: Set<string>
): string | null {
  if (!styledComponents.has(element.getTagNameNode().getText())) return null;
  const owner = element.getFirstAncestorByKind(SyntaxKind.FunctionDeclaration)?.getName();
  if (!owner) return null;
  const init = getClassNameAttrFromJsx(element)?.getInitializer();
  if (!init || !classNameHasUtilities(init)) return null;
  return `${toKebabCase(owner)}${PASSED_CLASS_SEPARATOR}${toKebabCase(
    element.getTagNameNode().getText()
  )}`;
}

function extractUseRenderTarget(
  call: CallExpression
): { slotName: string; kind: "jsx-string" | "cn-call"; stringNode?: Expression; cnCall?: CallExpression } | null {
  if (call.getExpression().getText() !== "useRender") return null;
  const arg0 = call.getArguments()[0];
  if (!arg0 || !Node.isObjectLiteralExpression(arg0)) return null;

  // Extract state.slot
  const stateProp = arg0.getProperty("state");
  if (!stateProp || !Node.isPropertyAssignment(stateProp)) return null;
  const stateObj = stateProp.getInitializer();
  if (!stateObj || !Node.isObjectLiteralExpression(stateObj)) return null;
  const slotProp = stateObj.getProperty("slot");
  if (!slotProp || !Node.isPropertyAssignment(slotProp)) return null;
  const slotName = getStringLiteralValue(slotProp.getInitializer());
  if (!slotName) return null;

  // Find className inside props (either direct object or mergeProps({ className: ... }, ...))
  const propsProp = arg0.getProperty("props");
  if (!propsProp || !Node.isPropertyAssignment(propsProp)) return null;
  const propsInit = propsProp.getInitializer();
  if (!propsInit) return null;

  let propsObj: ObjectLiteralExpression | null = null;
  if (Node.isObjectLiteralExpression(propsInit)) {
    propsObj = propsInit;
  } else if (Node.isCallExpression(propsInit)) {
    for (const arg of propsInit.getArguments()) {
      if (Node.isObjectLiteralExpression(arg) && arg.getProperty("className")) {
        propsObj = arg;
        break;
      }
    }
  }
  if (!propsObj) return null;

  const classProp = propsObj.getProperty("className") as PropertyAssignment | undefined;
  if (!classProp || !Node.isPropertyAssignment(classProp)) return null;
  const classInit = classProp.getInitializer();
  if (!classInit) return null;

  if (Node.isStringLiteral(classInit) || Node.isNoSubstitutionTemplateLiteral(classInit)) {
    return { slotName, kind: "jsx-string", stringNode: classInit };
  }
  if (Node.isCallExpression(classInit) && classInit.getExpression().getText() === "cn") {
    return { slotName, kind: "cn-call", cnCall: classInit };
  }

  return null;
}

export function findSlotClassTargets(sourceFile: SourceFile): SlotClassTarget[] {
  const rawTargets: Array<{
    pos: number;
    slotName: string;
    kind: "jsx-string" | "cn-call";
    stringNode?: Expression;
    cnCall?: CallExpression;
    tagName: string;
    dataSlot: string | null;
  }> = [];

  const elements: Array<JsxOpeningElement | JsxSelfClosingElement> = [
    ...sourceFile.getDescendantsOfKind(SyntaxKind.JsxOpeningElement),
    ...sourceFile.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement),
  ];

  const styledComponents = findStyledComponentNames(sourceFile);

  for (const element of elements) {
    const dataSlot = getSlotNameFromJsx(element);
    const slotName = dataSlot ?? getPassedClassSlotName(element, styledComponents);
    if (!slotName) continue;
    const tagName = element.getTagNameNode().getText();

    const classAttr = getClassNameAttrFromJsx(element);
    if (!classAttr) continue;

    const init = classAttr.getInitializer();
    if (!init) continue;

    if (Node.isStringLiteral(init)) {
      rawTargets.push({
        pos: element.getStart(),
        slotName,
        kind: "jsx-string",
        stringNode: init,
        tagName,
        dataSlot,
      });
      continue;
    }

    if (Node.isJsxExpression(init)) {
      const expr = init.getExpression();
      if (expr && Node.isCallExpression(expr) && expr.getExpression().getText() === "cn") {
        rawTargets.push({
          pos: element.getStart(),
          slotName,
          kind: "cn-call",
          cnCall: expr,
          tagName,
          dataSlot,
        });
      }
    }
  }

  for (const call of sourceFile.getDescendantsOfKind(SyntaxKind.CallExpression)) {
    const target = extractUseRenderTarget(call);
    if (target) {
      rawTargets.push({
        pos: call.getStart(),
        ...target,
        tagName: "",
        dataSlot: target.slotName,
      });
    }
  }

  // Sort in source order so duplicate slot disambiguation is deterministic
  rawTargets.sort((a, b) => a.pos - b.pos);

  const seenCount = new Map<string, number>();
  return rawTargets.map((item) => {
    const count = (seenCount.get(item.slotName) ?? 0) + 1;
    seenCount.set(item.slotName, count);
    const slotKey = count === 1 ? item.slotName : `${item.slotName}#${count}`;
    return {
      baseSlot: item.slotName,
      slotKey,
      kind: item.kind,
      stringNode: item.stringNode,
      cnCall: item.cnCall,
      tagName: item.tagName,
      dataSlot: item.dataSlot,
    };
  });
}

export function isStringTernary(
  expr: Node
): expr is ConditionalExpression {
  if (!Node.isConditionalExpression(expr)) return false;
  return (
    getStringLiteralValue(expr.getWhenTrue()) !== null &&
    getStringLiteralValue(expr.getWhenFalse()) !== null
  );
}

export function normalizeConditionKey(expr: Expression): string {
  return expr.getText().replace(/\s+/g, " ").trim();
}
