import type { ComponentType } from "react";
import type { MDXProps } from "mdx/types";
import { format, isValid, parseISO } from "date-fns";
import { enUS, zhTW } from "date-fns/locale";
import type { SupportedLanguage } from "@/i18n";

export interface PostMetadata {
  slug: string;
  title: string;
  subtitle?: string;
  date: string;
  description: string;
  image?: string;
  imageAlt?: string;
  imageCaption?: string;
  imagePosition?: string;
  tags?: string[];
  lang: SupportedLanguage;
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

const allEntries: PostEntry[] = Object.entries(postModules)
  .flatMap(([filePath, mod]): PostEntry[] => {
    const fileName = filePath.split("/").pop() ?? "";
    const match = fileName.match(/^(.+)\.(en|zh-TW)\.mdx$/);
    if (!match) return [];

    const [, slug, lang] = match;
    const data = mod.frontmatter ?? {};

    return [
      {
        metadata: {
          slug,
          lang: lang as SupportedLanguage,
          title: String(data.title ?? slug),
          subtitle: data.subtitle ? String(data.subtitle) : undefined,
          date: String(data.date ?? ""),
          description: String(data.description ?? ""),
          image: data.image ? String(data.image) : undefined,
          imageAlt: data.imageAlt ? String(data.imageAlt) : undefined,
          imageCaption: data.imageCaption ? String(data.imageCaption) : undefined,
          imagePosition: data.imagePosition ? String(data.imagePosition) : undefined,
          tags: Array.isArray(data.tags) ? data.tags.map(String) : undefined,
        },
        Component: mod.default,
      },
    ];
  })
  .sort((a, b) => (a.metadata.date < b.metadata.date ? 1 : -1));

export function getPostsForLanguage(lang: SupportedLanguage): PostMetadata[] {
  const localized = allEntries
    .filter((entry) => entry.metadata.lang === lang)
    .map((entry) => entry.metadata);
  const localizedSlugs = new Set(localized.map((post) => post.slug));

  const fallbacks = allEntries
    .filter((entry) => entry.metadata.lang === "en" && !localizedSlugs.has(entry.metadata.slug))
    .map((entry) => entry.metadata);

  return [...localized, ...fallbacks].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getCanonicalPosts(): PostMetadata[] {
  const bySlug = new Map<string, PostMetadata>();
  for (const entry of allEntries) {
    const existing = bySlug.get(entry.metadata.slug);
    if (!existing || entry.metadata.lang === "en") {
      bySlug.set(entry.metadata.slug, entry.metadata);
    }
  }

  return [...bySlug.values()].sort((a, b) =>
    a.date === b.date ? a.slug.localeCompare(b.slug) : a.date < b.date ? 1 : -1,
  );
}

export function getPostBySlug(slug: string, lang: SupportedLanguage): PostEntry | null {
  return (
    allEntries.find((entry) => entry.metadata.slug === slug && entry.metadata.lang === lang) ??
    allEntries.find((entry) => entry.metadata.slug === slug && entry.metadata.lang === "en") ??
    allEntries.find((entry) => entry.metadata.slug === slug) ??
    null
  );
}

export function formatPostDate(
  date: string,
  lang: SupportedLanguage,
  style: "short" | "long" | "full" = "long",
): string {
  if (!date) return "";
  const parsed = parseISO(date);
  if (!isValid(parsed)) return date;
  const isZh = lang === "zh-TW";
  const locale = isZh ? zhTW : enUS;

  if (style === "full") {
    return format(parsed, "PPP", { locale });
  }
  if (isZh) {
    return format(parsed, "yyyy年M月d日", { locale });
  }
  return format(parsed, style === "short" ? "MMM dd, yyyy" : "MMMM d, yyyy", { locale });
}
