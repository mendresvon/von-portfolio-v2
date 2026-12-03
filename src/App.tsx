import { useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router";
import { I18nextProvider, useTranslation } from "react-i18next";
import i18n, { useLanguage } from "@/i18n";
import { useDocumentMeta } from "@/lib/head";
import { BlogShell } from "@/components/SiteShell";
import CorePortfolio from "@/components/core_portfolio";
import BlogListPage from "@/pages/BlogListPage";
import BlogPostPage from "@/pages/BlogPostPage";

const HOME_TITLE = "Von Breznev A. Mendres · Computer Science & Software";

function LanguageAttributeSync() {
  const { i18n: i18nInstance } = useTranslation();

  useEffect(() => {
    document.documentElement.lang = i18nInstance.language;
  }, [i18nInstance.language]);

  return null;
}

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

function HomeRoute() {
  useDocumentMeta(HOME_TITLE);
  return <CorePortfolio />;
}

function NotFoundPage() {
  const { isZh } = useLanguage();

  useDocumentMeta("404: Page Not Found | Von Mendres", { noIndex: true });

  return (
    <BlogShell>
      <div className="blog-empty">
        <Link to="/" className="blog-back-link">
          {isZh ? "← 回到首頁" : "← Back to Home"}
        </Link>
        <p className="eyebrow">404</p>
        <h1>{isZh ? "找不到頁面" : "Page not found"}</h1>
        <p>{isZh ? "您造訪的頁面不存在或已移除。" : "The page you are looking for does not exist."}</p>
      </div>
    </BlogShell>
  );
}

export default function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <LanguageAttributeSync />
      <ScrollManager />
      <Routes>
        <Route path="/" element={<HomeRoute />} />
        <Route path="/blog" element={<BlogListPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </I18nextProvider>
  );
}
