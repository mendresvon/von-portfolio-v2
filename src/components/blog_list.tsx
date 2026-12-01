import { useEffect } from "react";
import { Link } from "react-router";
import { format, parseISO } from "date-fns";
import { zhTW, enUS } from "date-fns/locale";
import { FiArrowUpRight } from "react-icons/fi";
import { useTranslation } from "react-i18next";
import { getAllPosts } from "@/lib/blog";

export default function BlogList() {
  const { t, i18n } = useTranslation();

  useEffect(() => {
    document.title = "Blog | Von Mendres";
  }, []);

  const initialPosts = getAllPosts();
  const currentLanguage = i18n.language === "zh-TW" ? "zh-TW" : "en";
  const dateLocale = currentLanguage === "zh-TW" ? zhTW : enUS;
  const localizedPosts = initialPosts.filter((post) => post.lang === currentLanguage);
  const localizedSlugs = new Set(localizedPosts.map((post) => post.slug));
  // Posts without a translation still show up, in English
  const posts = [
    ...localizedPosts,
    ...initialPosts.filter((post) => post.lang === "en" && !localizedSlugs.has(post.slug)),
  ].sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <div className="blog-index">
      <div className="blog-container">
        <header className="blog-index-header">
          <Link to="/" className="blog-back-link">{t("blog.back")}</Link>
          <p className="eyebrow">{t("blog.eyebrow")}</p>
          <h1>{t("blog.title")}</h1>
          <p className="blog-index-intro">{t("blog.intro")}</p>
        </header>

        {posts.length > 0 ? (
          <div className="blog-post-grid">
            {posts.map((post) => (
              <Link key={post.lang + "-" + post.slug} to={"/blog/" + post.slug} className="blog-card">
                <div className="blog-card-meta">
                  <div className="blog-tags">
                    {post.tags?.map((tag) => <span key={tag}>{tag}</span>)}
                  </div>
                  <time dateTime={post.date}>
                    {currentLanguage === "zh-TW"
                      ? format(parseISO(post.date), "yyyy年M月d日", { locale: dateLocale })
                      : format(parseISO(post.date), "MMMM dd, yyyy", { locale: dateLocale })}
                  </time>
                </div>

                <h2>{post.title}</h2>
                <p>{post.subtitle || post.description}</p>
                <span className="blog-card-read">{t("blog.read")} <FiArrowUpRight /></span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="blog-empty">
            <p className="eyebrow">{t("blog.eyebrow")}</p>
            <h2>{t("blog.emptyTitle")}</h2>
            <p>{t("blog.empty")}</p>
          </div>
        )}
      </div>
    </div>
  );
}
