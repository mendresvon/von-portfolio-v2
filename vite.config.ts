import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import {
  build as viteBuild,
  defineConfig,
  type Plugin,
  type PluginOption,
  type ResolvedConfig,
} from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import mdx from "@mdx-js/rollup";
import remarkFrontmatter from "remark-frontmatter";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";
import type { PostMetadata } from "./src/lib/blog";

const SITE_URL = "https://von-mendres-portfolio.vercel.app";
const SITE_NAME = "Von Breznev A. Mendres";
const ENV_PREFIX = ["VITE_", "NEXT_PUBLIC_"];
const RESOLVE_ALIAS = {
  "@": path.resolve(__dirname, "./src"),
};
const BUILD_YEAR = new Date().getFullYear();
const SHARED_DEFINE = {
  __BUILD_YEAR__: JSON.stringify(BUILD_YEAR),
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

function isValidIsoDate(value: string): boolean {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function renderRouteMeta(meta: RouteMetaOptions): string {
  const lines = [
    `    <title>${escapeHtml(meta.documentTitle)}</title>`,
    ...(meta.description
      ? [`    <meta name="description" content="${escapeHtml(meta.description)}" />`]
      : []),
    `    <link rel="canonical" href="${escapeHtml(meta.url)}" />`,
    `    <meta property="og:type" content="${meta.type}" />`,
    `    <meta property="og:site_name" content="${SITE_NAME}" />`,
    `    <meta property="og:title" content="${escapeHtml(meta.ogTitle)}" />`,
    ...(meta.description
      ? [`    <meta property="og:description" content="${escapeHtml(meta.description)}" />`]
      : []),
    `    <meta property="og:url" content="${escapeHtml(meta.url)}" />`,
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

function injectAppHtml(html: string, appHtml: string, route: string): string {
  const rootPattern = /<div id="root">\s*<\/div>/;
  if (!rootPattern.test(html)) {
    throw new Error("Could not find empty <div id=\"root\"></div> mount point in HTML template.");
  }
  return html.replace(
    rootPattern,
    () => `<div id="root" data-prerender-route="${escapeHtml(route)}">${appHtml}</div>`,
  );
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

function isExistingFile(filePath: string): boolean {
  try {
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function cleanUrlsPreviewPlugin(): Plugin {
  return {
    name: "clean-urls-preview",
    configurePreviewServer(server) {
      const outDir = path.resolve(server.config.root, server.config.build.outDir);
      const isInsideOutDir = (targetPath: string) => targetPath.startsWith(outDir + path.sep);

      server.middlewares.use((req, res, next) => {
        if (!req.url || (req.method !== "GET" && req.method !== "HEAD")) {
          next();
          return;
        }

        const qIndex = req.url.indexOf("?");
        const rawPathname = qIndex === -1 ? req.url : req.url.slice(0, qIndex);
        const query = qIndex === -1 ? "" : req.url.slice(qIndex + 1);

        let decodedPathname: string;
        try {
          decodedPathname = decodeURIComponent(rawPathname);
        } catch {
          next();
          return;
        }

        const cleanPath = decodedPathname.replace(/\/+$/, "");
        const rawCleanPath = rawPathname.replace(/\/+$/, "");
        if (!cleanPath) {
          next();
          return;
        }

        const relPath = cleanPath.replace(/^\/+/, "");
        const exactPath = path.resolve(outDir, relPath);
        if (isInsideOutDir(exactPath) && isExistingFile(exactPath)) {
          next();
          return;
        }

        const dirIndexPath = path.resolve(outDir, relPath, "index.html");
        if (isInsideOutDir(dirIndexPath) && isExistingFile(dirIndexPath)) {
          req.url = `${rawCleanPath}/index.html${query ? `?${query}` : ""}`;
          next();
          return;
        }

        if (!path.extname(cleanPath) || req.headers.accept?.includes("text/html")) {
          const notFoundPath = path.join(outDir, "404.html");
          if (isExistingFile(notFoundPath)) {
            const html = fs.readFileSync(notFoundPath, "utf8");
            res.statusCode = 404;
            res.setHeader("Content-Type", "text/html; charset=utf-8");
            res.end(req.method === "HEAD" ? undefined : html);
            return;
          }
        }

        next();
      });
    },
  };
}

function staticRouteMetaPlugin(): Plugin {
  let resolvedConfig: ResolvedConfig;

  return {
    name: "static-route-meta",
    apply: "build",
    configResolved(config) {
      resolvedConfig = config;
    },
    async writeBundle(options, bundle) {
      if (resolvedConfig.build.ssr) return;

      const outDir = options.dir
        ? path.resolve(options.dir)
        : path.resolve(resolvedConfig.root, resolvedConfig.build.outDir);
      const indexPath = path.join(outDir, "index.html");

      const indexBundleAsset = bundle["index.html"];
      let template: string;
      if (
        indexBundleAsset &&
        indexBundleAsset.type === "asset" &&
        typeof indexBundleAsset.source === "string"
      ) {
        template = indexBundleAsset.source;
      } else if (fs.existsSync(indexPath)) {
        template = fs.readFileSync(indexPath, "utf8");
      } else {
        return;
      }

      const blogDir = path.join(outDir, "blog");
      const ssrOutDir = fs.mkdtempSync(path.join(resolvedConfig.root, ".prerender-ssr-"));

      try {
        await viteBuild({
          configFile: false,
          root: resolvedConfig.root,
          mode: resolvedConfig.mode,
          envPrefix: ENV_PREFIX,
          define: SHARED_DEFINE,
          plugins: createSharedPlugins(),
          resolve: { alias: RESOLVE_ALIAS },
          build: {
            ssr: path.resolve(resolvedConfig.root, "src/entry-server.tsx"),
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
        )) as {
          render: (url: string) => string;
          getStaticPosts: () => PostMetadata[];
        };
        const { render, getStaticPosts } = ssrModule;

        // 1. /index.html (keep existing homepage head meta)
        writeHtmlFile(indexPath, injectAppHtml(template, render("/"), "/"));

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
        writeHtmlFile(
          path.join(blogDir, "index.html"),
          injectAppHtml(blogHtml, render("/blog"), "/blog"),
        );

        // 3. /blog/<slug>/index.html for every MDX post
        const posts = getStaticPosts();
        for (const post of posts) {
          const title = post.title || post.slug;
          const summary = post.description || post.subtitle || "";
          const date = post.date || "";
          const image = post.image ? toAbsoluteUrl(post.image) : "";
          const tags = post.tags ?? [];
          const encodedSlug = encodeURIComponent(post.slug);
          const postRoute = `/blog/${encodedSlug}`;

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
            path.join(blogDir, post.slug, "index.html"),
            injectAppHtml(postHtml, render(postRoute), postRoute),
          );
        }

        // 4. /404.html with noindex (keep root empty to avoid hydration mismatch on bad slugs)
        const notFoundMeta = [
          `    <title>404: Page Not Found | Von Mendres</title>`,
          `    <meta name="robots" content="noindex" />`,
        ].join("\n");
        writeHtmlFile(path.join(outDir, "404.html"), replaceMetaBlock(template, notFoundMeta));

        // 5. /sitemap.xml covering /, /blog, and all post slugs
        const validDates = posts
          .map((post) => post.date)
          .filter((date) => isValidIsoDate(date))
          .sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
        const newestPostDate = validDates[0];

        const sitemapEntries: SitemapEntry[] = [
          { loc: `${SITE_URL}/` },
          { loc: `${SITE_URL}/blog`, ...(newestPostDate ? { lastmod: newestPostDate } : {}) },
          ...posts.map((post) => ({
            loc: `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`,
            ...(isValidIsoDate(post.date) ? { lastmod: post.date } : {}),
          })),
        ];
        fs.writeFileSync(path.join(outDir, "sitemap.xml"), renderSitemapXml(sitemapEntries));
      } finally {
        fs.rmSync(ssrOutDir, { recursive: true, force: true });
      }
    },
  };
}

export default defineConfig({
  envPrefix: ENV_PREFIX,
  define: SHARED_DEFINE,
  plugins: [...createSharedPlugins(), staticRouteMetaPlugin(), cleanUrlsPreviewPlugin()],
  resolve: {
    alias: RESOLVE_ALIAS,
  },
});
