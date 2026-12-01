import { useEffect } from "react";
import { Link } from "react-router";
import { format, parseISO } from "date-fns";
import { zhTW, enUS } from "date-fns/locale";
import { FiArrowUpRight } from "react-icons/fi";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { getAllPosts } from "@/lib/blog";
import { SiteFooter, SiteMetaBar } from "@/components/site_shell";

export default function BlogList() {
  const { t, i18n } = useTranslation();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    document.title = "Blog | Von Mendres";
  }, []);

  const initialPosts = getAllPosts();
  const currentLanguage = i18n.language === "zh-TW" ? "zh-TW" : "en";
  const isZh = currentLanguage === "zh-TW";
  const dateLocale = isZh ? zhTW : enUS;
  const localizedPosts = initialPosts.filter((post) => post.lang === currentLanguage);
  const localizedSlugs = new Set(localizedPosts.map((post) => post.slug));
  const posts = [
    ...localizedPosts,
    ...initialPosts.filter((post) => post.lang === "en" && !localizedSlugs.has(post.slug)),
  ].sort((a, b) => (a.date < b.date ? 1 : -1));

  const formatDate = (date: string) =>
    isZh
      ? format(parseISO(date), "yyyy年M月d日", { locale: dateLocale })
      : format(parseISO(date), "MMMM d, yyyy", { locale: dateLocale });

  const featuredPost = posts[0];
  const restPosts = posts.slice(1);

  return (
    <div className="blog-container blog-shell-container">
      <div className="blog-topbar">
        <SiteMetaBar linkHome />
      </div>

      <div className="blog-index">
        <header className="blog-index-header">
          <Link to="/" className="blog-back-link">
            <span className="blog-back-arrow" aria-hidden="true">←</span>
            <span>{isZh ? "首頁" : "Home"}</span>
          </Link>
          <p className="eyebrow">{t("blog.eyebrow")}</p>
          <h1>{t("blog.title")}</h1>
          <p className="blog-index-intro">{t("blog.intro")}</p>
        </header>

        {featuredPost ? (
          <>
            <section className="blog-featured-stage">
              <div className="dot-grid" aria-hidden="true" />
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.45,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Link
                  to={`/blog/${featuredPost.slug}`}
                  className="blog-entry blog-entry-featured"
                >
                  <div className="blog-entry-copy">
                    <div className="blog-entry-meta">
                      <span>01</span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={featuredPost.date}>{formatDate(featuredPost.date)}</time>
                    </div>
                    <h2 className="blog-entry-title">{featuredPost.title}</h2>
                    {(featuredPost.subtitle || featuredPost.description) && (
                      <p className="blog-entry-subtitle">
                        {featuredPost.subtitle || featuredPost.description}
                      </p>
                    )}
                    <div className="blog-entry-footer">
                      {featuredPost.tags && featuredPost.tags.length > 0 && (
                        <p className="blog-entry-topics">{featuredPost.tags.join(" · ")}</p>
                      )}
                      <span className="blog-entry-read">
                        {isZh ? "閱讀" : "Read"} <FiArrowUpRight aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                  {featuredPost.image && (
                    <div className="blog-entry-media">
                      <img src={featuredPost.image} alt="" loading="lazy" />
                    </div>
                  )}
                </Link>
              </motion.div>
            </section>

            {restPosts.length > 0 && (
              <div className="blog-more-entries">
                {restPosts.map((post) => (
                  <Link
                    key={`${post.lang}-${post.slug}`}
                    to={`/blog/${post.slug}`}
                    className="blog-entry blog-entry-row"
                  >
                    <time className="blog-entry-date" dateTime={post.date}>
                      {formatDate(post.date)}
                    </time>
                    <div className="blog-entry-copy">
                      <h2 className="blog-entry-title">{post.title}</h2>
                      {(post.subtitle || post.description) && (
                        <p className="blog-entry-subtitle">{post.subtitle || post.description}</p>
                      )}
                    </div>
                    <FiArrowUpRight aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="blog-empty">
            <p className="eyebrow">{t("blog.eyebrow")}</p>
            <h2>{t("blog.emptyTitle")}</h2>
            <p>{t("blog.empty")}</p>
          </div>
        )}
      </div>

      <SiteFooter className="blog-footer" />
    </div>
  );
}
