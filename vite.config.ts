import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { build as viteBuild, defineConfig, type Plugin, type PluginOption } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import mdx from "@mdx-js/rollup";
import remarkFrontmatter from "remark-frontmatter";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";

const SITE_URL = "https://von-mendres-portfolio.vercel.app";
const SITE_NAME = "Von Breznev A. Mendres";
const ENV_PREFIX = ["VITE_", "NEXT_PUBLIC_"];
const RESOLVE_ALIAS = {
  "@": path.resolve(__dirname, "./src"),
};

function createSharedPlugins(): PluginOption[] {
  return [
    {
      enforce: "pre",
      ...mdx({
        remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter],
      }),
    },
    react(),
    tailwindcss(),
  ];
}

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

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function replaceMetaBlock(template: string, metaHtml: string): string {
  return template.replace(
    /<!-- ROUTE_META_START -->[\s\S]*?<!-- ROUTE_META_END -->/,
    () => `<!-- ROUTE_META_START -->\n${metaHtml}\n    <!-- ROUTE_META_END -->`,
  );
}

function injectAppHtml(html: string, appHtml: string): string {
  const rootPattern = /<div id="root">\s*<\/div>/;
  if (!rootPattern.test(html)) {
    throw new Error("Could not find empty <div id=\"root\"></div> mount point in HTML template.");
  }
  return html.replace(rootPattern, () => `<div id="root">${appHtml}</div>`);
}

function writeHtmlFile(filePath: string, html: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, html);
}

interface SitemapEntry {
  loc: string;
  lastmod?: string;
}

function renderSitemapXml(entries: SitemapEntry[]): string {
  const urls = entries.map((entry) => {
    const lines = ["  <url>", `    <loc>${escapeXml(entry.loc)}</loc>`];
    if (entry.lastmod) {
      lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
    }
    lines.push("  </url>");
    return lines.join("\n");
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}

function staticRouteMetaPlugin(): Plugin {
  return {
    name: "static-route-meta",
    apply: "build",
    async closeBundle() {
      const distDir = path.resolve(__dirname, "dist");
      const indexPath = path.join(distDir, "index.html");
      if (!fs.existsSync(indexPath)) return;

      const template = fs.readFileSync(indexPath, "utf8");
      const blogDir = path.join(distDir, "blog");
      const ssrOutDir = path.resolve(__dirname, ".prerender-ssr");

      let render: (url: string) => string;
      try {
        await viteBuild({
          configFile: false,
          envPrefix: ENV_PREFIX,
          plugins: createSharedPlugins(),
          resolve: { alias: RESOLVE_ALIAS },
          build: {
            ssr: path.resolve(__dirname, "src/entry-server.tsx"),
            outDir: ssrOutDir,
            emptyOutDir: true,
            rollupOptions: {
              output: {
                format: "es",
                entryFileNames: "entry-server.mjs",
              },
            },
          },
          logLevel: "warn",
        });

        const ssrModule = (await import(
          pathToFileURL(path.join(ssrOutDir, "entry-server.mjs")).href
        )) as { render: (url: string) => string };
        render = ssrModule.render;

        // 1. /index.html (keep existing homepage head meta)
        writeHtmlFile(indexPath, injectAppHtml(template, render("/")));

        // 2. /blog/index.html
        const blogHtml = replaceMetaBlock(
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
        writeHtmlFile(path.join(blogDir, "index.html"), injectAppHtml(blogHtml, render("/blog")));

        // 3. /blog/<slug>/index.html for every MDX post
        const postsDir = path.resolve(__dirname, "src/content/posts");
        const postEntries: { slug: string; date: string }[] = [];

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

            const postRoute = `/blog/${slug}`;
            const postHtml = replaceMetaBlock(
              template,
              renderRouteMeta({
                documentTitle: `${title} | Von Mendres`,
                ogTitle: title,
                description: summary || undefined,
                url: `${SITE_URL}${postRoute}`,
                type: "article",
                image: image || undefined,
                twitterCard: image ? "summary_large_image" : "summary",
                publishedTime: date || undefined,
                author: SITE_NAME,
                tags,
              }),
            );
            writeHtmlFile(
              path.join(blogDir, slug, "index.html"),
              injectAppHtml(postHtml, render(postRoute)),
            );

            postEntries.push({ slug, date });
          }
        }

        // 4. /404.html with noindex (keep root empty to avoid hydration mismatch on bad slugs)
        const notFoundMeta = [
          `    <title>404: Page Not Found | Von Mendres</title>`,
          `    <meta name="robots" content="noindex" />`,
        ].join("\n");
        writeHtmlFile(path.join(distDir, "404.html"), replaceMetaBlock(template, notFoundMeta));

        // 5. /sitemap.xml covering /, /blog, and all post slugs
        postEntries.sort((a, b) => (a.date === b.date ? a.slug.localeCompare(b.slug) : a.date < b.date ? 1 : -1));
        const newestPostDate = postEntries.find((entry) => /^\d{4}-\d{2}-\d{2}$/.test(entry.date))?.date;
        const sitemapEntries: SitemapEntry[] = [
          { loc: `${SITE_URL}/` },
          { loc: `${SITE_URL}/blog`, ...(newestPostDate ? { lastmod: newestPostDate } : {}) },
          ...postEntries.map((entry) => ({
            loc: `${SITE_URL}/blog/${entry.slug}`,
            ...(/^\d{4}-\d{2}-\d{2}$/.test(entry.date) ? { lastmod: entry.date } : {}),
          })),
        ];
        fs.writeFileSync(path.join(distDir, "sitemap.xml"), renderSitemapXml(sitemapEntries));
      } finally {
        fs.rmSync(ssrOutDir, { recursive: true, force: true });
      }
    },
  };
}

export default defineConfig({
  envPrefix: ENV_PREFIX,
  plugins: [...createSharedPlugins(), staticRouteMetaPlugin()],
  resolve: {
    alias: RESOLVE_ALIAS,
  },
});
