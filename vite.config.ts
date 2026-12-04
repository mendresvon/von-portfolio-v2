import fs from "fs";
import path from "path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import mdx from "@mdx-js/rollup";
import remarkFrontmatter from "remark-frontmatter";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";

const SITE_URL = "https://von-mendres-portfolio.vercel.app";
const SITE_NAME = "Von Breznev A. Mendres";

interface RouteMetaOptions {
  documentTitle: string;
  ogTitle: string;
  description?: string;
  url: string;
  type: "website" | "article";
  image?: string;
  twitterCard: "summary" | "summary_large_image";
  publishedTime?: string;
  author?: string;
  tags?: string[];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function toAbsoluteUrl(urlOrPath: string): string {
  if (/^https?:\/\//.test(urlOrPath)) return urlOrPath;
  return `${SITE_URL}${urlOrPath.startsWith("/") ? urlOrPath : `/${urlOrPath}`}`;
}

function parseFrontmatter(content: string): Record<string, string | string[]> {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};

  const result: Record<string, string | string[]> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const raw = line.slice(idx + 1).trim();
    if (!key) continue;

    if (raw.startsWith("[") && raw.endsWith("]")) {
      result[key] = raw
        .slice(1, -1)
        .split(",")
        .map((item) => item.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else {
      result[key] = raw.replace(/^["']|["']$/g, "");
    }
  }
  return result;
}

function renderRouteMeta(meta: RouteMetaOptions): string {
  const lines = [
    `    <title>${escapeHtml(meta.documentTitle)}</title>`,
    ...(meta.description
      ? [`    <meta name="description" content="${escapeHtml(meta.description)}" />`]
      : []),
    `    <link rel="canonical" href="${meta.url}" />`,
    `    <meta property="og:type" content="${meta.type}" />`,
    `    <meta property="og:site_name" content="${SITE_NAME}" />`,
    `    <meta property="og:title" content="${escapeHtml(meta.ogTitle)}" />`,
    ...(meta.description
      ? [`    <meta property="og:description" content="${escapeHtml(meta.description)}" />`]
      : []),
    `    <meta property="og:url" content="${meta.url}" />`,
    ...(meta.publishedTime
      ? [`    <meta property="article:published_time" content="${escapeHtml(meta.publishedTime)}" />`]
      : []),
    ...(meta.author ? [`    <meta property="article:author" content="${escapeHtml(meta.author)}" />`] : []),
    ...(meta.tags ?? []).map(
      (tag) => `    <meta property="article:tag" content="${escapeHtml(tag)}" />`,
    ),
    ...(meta.image ? [`    <meta property="og:image" content="${escapeHtml(meta.image)}" />`] : []),
    `    <meta name="twitter:card" content="${meta.twitterCard}" />`,
    `    <meta name="twitter:title" content="${escapeHtml(meta.ogTitle)}" />`,
    ...(meta.description
      ? [`    <meta name="twitter:description" content="${escapeHtml(meta.description)}" />`]
      : []),
    ...(meta.image ? [`    <meta name="twitter:image" content="${escapeHtml(meta.image)}" />`] : []),
  ];
  return lines.join("\n");
}

function replaceMetaBlock(template: string, metaHtml: string): string {
  return template.replace(
    /<!-- ROUTE_META_START -->[\s\S]*?<!-- ROUTE_META_END -->/,
    () => `<!-- ROUTE_META_START -->\n${metaHtml}\n    <!-- ROUTE_META_END -->`,
  );
}

function writeRouteHtml(filePath: string, template: string, metaHtml: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, replaceMetaBlock(template, metaHtml));
}

function staticRouteMetaPlugin(): Plugin {
  return {
    name: "static-route-meta",
    closeBundle() {
      const distDir = path.resolve(__dirname, "dist");
      const indexPath = path.join(distDir, "index.html");
      if (!fs.existsSync(indexPath)) return;

      const template = fs.readFileSync(indexPath, "utf8");
      const blogDir = path.join(distDir, "blog");

      // 1. /blog/index.html
      writeRouteHtml(
        path.join(blogDir, "index.html"),
        template,
        renderRouteMeta({
          documentTitle: "Blog | Von Mendres",
          ogTitle: "Blog | Von Mendres",
          description: "Read my latest thoughts, guides, and updates.",
          url: `${SITE_URL}/blog`,
          type: "website",
          image: `${SITE_URL}/profile.jpg`,
          twitterCard: "summary",
        }),
      );

      // 2. /blog/<slug>/index.html for every MDX post
      const postsDir = path.resolve(__dirname, "src/content/posts");
      if (fs.existsSync(postsDir)) {
        const slugs = new Set<string>();
        for (const file of fs.readdirSync(postsDir)) {
          const match = file.match(/^(.+)\.(en|zh-TW)\.mdx$/);
          if (match) slugs.add(match[1]);
        }

        for (const slug of slugs) {
          const enPath = path.join(postsDir, `${slug}.en.mdx`);
          const zhPath = path.join(postsDir, `${slug}.zh-TW.mdx`);
          const targetPath = fs.existsSync(enPath) ? enPath : zhPath;
          const data = parseFrontmatter(fs.readFileSync(targetPath, "utf8"));

          const title = typeof data.title === "string" ? data.title : slug;
          const summary =
            (typeof data.description === "string" && data.description) ||
            (typeof data.subtitle === "string" && data.subtitle) ||
            "";
          const date = typeof data.date === "string" ? data.date : "";
          const image = typeof data.image === "string" ? toAbsoluteUrl(data.image) : "";
          const tags = Array.isArray(data.tags) ? data.tags : [];

          writeRouteHtml(
            path.join(blogDir, slug, "index.html"),
            template,
            renderRouteMeta({
              documentTitle: `${title} | Von Mendres`,
              ogTitle: title,
              description: summary || undefined,
              url: `${SITE_URL}/blog/${slug}`,
              type: "article",
              image: image || undefined,
              twitterCard: image ? "summary_large_image" : "summary",
              publishedTime: date || undefined,
              author: SITE_NAME,
              tags,
            }),
          );
        }
      }

      // 3. /404.html with noindex
      const notFoundMeta = [
        `    <title>404: Page Not Found | Von Mendres</title>`,
        `    <meta name="robots" content="noindex" />`,
      ].join("\n");
      writeRouteHtml(path.join(distDir, "404.html"), template, notFoundMeta);
    },
  };
}

export default defineConfig({
  envPrefix: ["VITE_", "NEXT_PUBLIC_"],
  plugins: [
    {
      enforce: "pre",
      ...mdx({
        remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter],
      }),
    },
    react(),
    tailwindcss(),
    staticRouteMetaPlugin(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
