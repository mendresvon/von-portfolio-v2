/// <reference types="vite/client" />

declare const __BUILD_YEAR__: number;

interface ImportMetaEnv {
  readonly VITE_FORMSPREE_URL?: string;
  readonly NEXT_PUBLIC_FORMSPREE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "*.mdx" {
  import type { ComponentType } from "react";
  import type { MDXProps } from "mdx/types";

  export const frontmatter: Record<string, unknown>;
  const MDXContent: ComponentType<MDXProps>;
  export default MDXContent;
}
