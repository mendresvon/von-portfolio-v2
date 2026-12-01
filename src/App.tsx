import { useEffect } from "react";
import { Link, Routes, Route, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import ClientProviders from "@/components/client_providers";
import CorePortfolio from "@/components/core_portfolio";
import BlogList from "@/components/blog_list";
import BlogPostView from "@/components/blog_post_view";
import { SiteFooter, SiteMetaBar } from "@/components/site_shell";

const HOME_TITLE = "Von Breznev A. Mendres · Computer Science & Software";

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      const frame = window.requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: "auto" });
        }
      });
      return () => window.cancelAnimationFrame(frame);
    }

    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function HomePage() {
  useEffect(() => {
    document.title = HOME_TITLE;
  }, []);

  return <CorePortfolio />;
}

export function NotFoundPage() {
  const { i18n } = useTranslation();
  const isZh = i18n.language === "zh-TW";

  useEffect(() => {
    document.title = "404: Page Not Found | Von Mendres";
    let robots = document.querySelector('meta[name="robots"]');
    let created = false;
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
      created = true;
    }
    const previous = robots.getAttribute("content");
    robots.setAttribute("content", "noindex");

    return () => {
      if (created) {
        robots.remove();
      } else if (previous !== null) {
        robots.setAttribute("content", previous);
      } else {
        robots.removeAttribute("content");
      }
    };
  }, []);

  return (
    <main className="blog-route">
      <div className="blog-container blog-shell-container">
        <div className="blog-topbar">
          <SiteMetaBar linkHome />
        </div>
        <div className="blog-empty">
          <Link to="/" className="blog-back-link">
            {isZh ? "← 回到首頁" : "← Back to Home"}
          </Link>
          <p className="eyebrow">404</p>
          <h1>{isZh ? "找不到頁面" : "Page not found"}</h1>
          <p>{isZh ? "您造訪的頁面不存在或已移除。" : "The page you are looking for does not exist."}</p>
        </div>
        <SiteFooter className="blog-footer" />
      </div>
    </main>
  );
}

export default function App() {
  return (
    <ClientProviders>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/blog"
          element={
            <main className="blog-route">
              <BlogList />
            </main>
          }
        />
        <Route
          path="/blog/:slug"
          element={
            <main className="blog-route">
              <BlogPostView />
            </main>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </ClientProviders>
  );
}
