import fs from "fs";
import path from "path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import mdx from "@mdx-js/rollup";
import remarkFrontmatter from "remark-frontmatter";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";

const SITE_URL = "https://von-mendres-portfolio.vercel.app";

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

function replaceMetaBlock(template: string, metaHtml: string): string {
  return template.replace(
    /<!-- ROUTE_META_START -->[\s\S]*?<!-- ROUTE_META_END -->/,
    `<!-- ROUTE_META_START -->\n${metaHtml}\n    <!-- ROUTE_META_END -->`,
  );
}

function staticRouteMetaPlugin(): Plugin {
  return {
    name: "static-route-meta",
    closeBundle() {
      const distDir = path.resolve(__dirname, "dist");
      const indexPath = path.join(distDir, "index.html");
      if (!fs.existsSync(indexPath)) return;

      const template = fs.readFileSync(indexPath, "utf8");

      // 1. /blog/index.html
      const blogTitle = "Blog | Von Mendres";
      const blogDesc = "Read my latest thoughts, guides, and updates.";
      const blogMeta = [
        `    <title>${escapeHtml(blogTitle)}</title>`,
        `    <meta name="description" content="${escapeHtml(blogDesc)}" />`,
        `    <link rel="canonical" href="${SITE_URL}/blog" />`,
        `    <meta property="og:type" content="website" />`,
        `    <meta property="og:site_name" content="Von Breznev A. Mendres" />`,
        `    <meta property="og:title" content="${escapeHtml(blogTitle)}" />`,
        `    <meta property="og:description" content="${escapeHtml(blogDesc)}" />`,
        `    <meta property="og:url" content="${SITE_URL}/blog" />`,
        `    <meta property="og:image" content="${SITE_URL}/profile.jpg" />`,
        `    <meta name="twitter:card" content="summary" />`,
        `    <meta name="twitter:title" content="${escapeHtml(blogTitle)}" />`,
        `    <meta name="twitter:description" content="${escapeHtml(blogDesc)}" />`,
        `    <meta name="twitter:image" content="${SITE_URL}/profile.jpg" />`,
      ].join("\n");

      const blogDir = path.join(distDir, "blog");
      fs.mkdirSync(blogDir, { recursive: true });
      fs.writeFileSync(path.join(blogDir, "index.html"), replaceMetaBlock(template, blogMeta));

      // 2. /blog/<slug>/index.html for every MDX post
      const postsDir = path.resolve(__dirname, "src/content/posts");
      if (fs.existsSync(postsDir)) {
        const files = fs.readdirSync(postsDir);
        const slugs = new Set<string>();
        for (const file of files) {
          const match = file.match(/^(.+)\.(en|zh-TW)\.mdx$/);
          if (match) slugs.add(match[1]);
        }

        for (const slug of slugs) {
          const enPath = path.join(postsDir, `${slug}.en.mdx`);
          const zhPath = path.join(postsDir, `${slug}.zh-TW.mdx`);
          const targetPath = fs.existsSync(enPath) ? enPath : zhPath;
          const data = parseFrontmatter(fs.readFileSync(targetPath, "utf8"));

          const title = typeof data.title === "string" ? data.title : slug;
          const fullTitle = `${title} | Von Mendres`;
          const summary =
            (typeof data.description === "string" && data.description) ||
            (typeof data.subtitle === "string" && data.subtitle) ||
            "";
          const date = typeof data.date === "string" ? data.date : "";
          const image = typeof data.image === "string" ? toAbsoluteUrl(data.image) : "";
          const tags = Array.isArray(data.tags) ? data.tags : [];
          const url = `${SITE_URL}/blog/${slug}`;

          const postMetaLines = [
            `    <title>${escapeHtml(fullTitle)}</title>`,
            ...(summary ? [`    <meta name="description" content="${escapeHtml(summary)}" />`] : []),
            `    <link rel="canonical" href="${url}" />`,
            `    <meta property="og:type" content="article" />`,
            `    <meta property="og:site_name" content="Von Breznev A. Mendres" />`,
            `    <meta property="og:title" content="${escapeHtml(title)}" />`,
            ...(summary ? [`    <meta property="og:description" content="${escapeHtml(summary)}" />`] : []),
            `    <meta property="og:url" content="${url}" />`,
            ...(date ? [`    <meta property="article:published_time" content="${escapeHtml(date)}" />`] : []),
            `    <meta property="article:author" content="Von Breznev A. Mendres" />`,
            ...tags.map((tag) => `    <meta property="article:tag" content="${escapeHtml(tag)}" />`),
            ...(image ? [`    <meta property="og:image" content="${escapeHtml(image)}" />`] : []),
            `    <meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}" />`,
            `    <meta name="twitter:title" content="${escapeHtml(title)}" />`,
            ...(summary ? [`    <meta name="twitter:description" content="${escapeHtml(summary)}" />`] : []),
            ...(image ? [`    <meta name="twitter:image" content="${escapeHtml(image)}" />`] : []),
          ];

          const postDir = path.join(blogDir, slug);
          fs.mkdirSync(postDir, { recursive: true });
          fs.writeFileSync(
            path.join(postDir, "index.html"),
            replaceMetaBlock(template, postMetaLines.join("\n")),
          );
        }
      }

      // 3. /404.html with noindex
      const notFoundMeta = [
        `    <title>404: Page Not Found | Von Mendres</title>`,
        `    <meta name="robots" content="noindex" />`,
      ].join("\n");
      fs.writeFileSync(path.join(distDir, "404.html"), replaceMetaBlock(template, notFoundMeta));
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
