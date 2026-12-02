export interface ClassRuleMapping {
  className: string;
  aliases?: string[];
  hash: string;
}

export interface CvaMapping {
  base: ClassRuleMapping;
  variants?: Record<string, Record<string, ClassRuleMapping>>;
}

export interface ComponentMapping {
  title: string;
  description: string;
  cva?: Record<string, CvaMapping>;
  slots: Record<string, ClassRuleMapping>;
  modifiers?: Record<string, ClassRuleMapping>;
}

export interface MappingConfig {
  $schema?: string;
  upstream: {
    base: "base";
    style: string;
    registryBaseUrl: string;
  };
  prefix: string;
  registry: {
    name: string;
    homepage: string;
  };
  hooks?: string[];
  components: Record<string, ComponentMapping>;
  }

export interface UpstreamRegistryFile {
  path: string;
  content: string;
  type: string;
  target?: string;
}

export interface UpstreamRegistryItem {
  $schema?: string;
  name: string;
  type: string;
  dependencies?: string[];
  devDependencies?: string[];
  registryDependencies?: string[];
  files: UpstreamRegistryFile[];
  meta?: Record<string, unknown>;
}

export interface ExtractedCssRule {
  selectors: string[];
  utilities: string;
  sourceKey: string;
  hash: string;
  previousHash: string;
  drifted: boolean;
}

export interface TransformWarning {
  component: string;
  kind: "unmapped-slot" | "unmapped-cva" | "unmapped-variant" | "dynamic-expression";
  detail: string;
}

export interface ComponentTransformResult {
  name: string;
  sourceTsxPath: string;
  outputTsxPath: string;
  outputCssPath: string;
  dependencies: string[];
  registryDependencies: string[];
  rules: ExtractedCssRule[];
  warnings: TransformWarning[];
  upstreamHash: string;
}

export interface SnapshotReport {
  generatedAt: string;
  style: string;
  components: Record<
    string,
    {
      upstreamHash: string;
      rules: Record<
        string,
        {
          selectors: string[];
          hash: string;
          drifted: boolean;
        }
      >;
    }
  >;
  warnings: TransformWarning[];
}
