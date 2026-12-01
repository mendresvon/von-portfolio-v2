import type { ComponentType } from "react";
import type { MDXProps } from "mdx/types";

export interface PostMetadata {
  slug: string;
  title: string;
  subtitle?: string;
  date: string;
  description: string;
  image?: string;
  tags?: string[];
  lang: string;
}

export interface PostEntry {
  metadata: PostMetadata;
  Component: ComponentType<MDXProps>;
}

interface MdxModule {
  default: ComponentType<MDXProps>;
  frontmatter?: Record<string, unknown>;
}

const postModules = import.meta.glob<MdxModule>("../content/posts/*.mdx", {
  eager: true,
});

const allEntries: PostEntry[] = Object.entries(postModules).flatMap(
  ([filePath, mod]): PostEntry[] => {
    const fileName = filePath.split("/").pop() ?? "";
    const match = fileName.match(/^(.+)\.(en|zh-TW)\.mdx$/);
    if (!match) return [];

    const [, slug, lang] = match;
    const data = mod.frontmatter ?? {};

    return [
      {
        metadata: {
          slug,
          lang,
          title: String(data.title ?? slug),
          subtitle: data.subtitle ? String(data.subtitle) : undefined,
          date: String(data.date ?? ""),
          description: String(data.description ?? ""),
          image: data.image ? String(data.image) : undefined,
          tags: Array.isArray(data.tags) ? data.tags.map(String) : undefined,
        },
        Component: mod.default,
      },
    ];
  },
);

export function getAllPosts(): PostMetadata[] {
  return allEntries
    .map((entry) => entry.metadata)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPostBySlug(slug: string, lang: string): PostEntry | null {
  const exact = allEntries.find(
    (entry) => entry.metadata.slug === slug && entry.metadata.lang === lang,
  );
  if (exact) return exact;

  return (
    allEntries.find(
      (entry) => entry.metadata.slug === slug && entry.metadata.lang === "en",
    ) ??
    allEntries.find((entry) => entry.metadata.slug === slug) ??
    null
  );
}
