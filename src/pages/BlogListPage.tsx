import { Link } from "react-router";
import { FiArrowUpRight } from "react-icons/fi";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/i18n";
import { formatPostDate, getPostsForLanguage } from "@/lib/blog";
import { useDocumentMeta } from "@/lib/head";
import { BlogShell } from "@/components/SiteShell";

export default function BlogListPage() {
  const { t } = useTranslation();
  const { lang, isZh } = useLanguage();
  const prefersReducedMotion = useReducedMotion();

  useDocumentMeta("Blog | Von Mendres");

  const posts = getPostsForLanguage(lang);
  const featuredPost = posts[0];
  const restPosts = posts.slice(1);

  return (
    <BlogShell>
      <div className="blog-index">
        <header className="blog-index-header">
          <Link to="/" className="blog-back-link">
            <span className="blog-back-arrow" aria-hidden="true">←</span>
            <span>{isZh ? "首頁" : "Home"}</span>
          </Link>
          <p className="eyebrow">{t("blog.eyebrow")}</p>
          <h1>{t("blog.title")}</h1>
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
                  lang={featuredPost.lang !== lang ? featuredPost.lang : undefined}
                >
                  <div className="blog-entry-copy">
                    <div className="blog-entry-meta">
                      <span>01</span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={featuredPost.date}>
                        {formatPostDate(featuredPost.date, lang, "long")}
                      </time>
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
                    lang={post.lang !== lang ? post.lang : undefined}
                  >
                    <time className="blog-entry-date" dateTime={post.date}>
                      {formatPostDate(post.date, lang, "long")}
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
    </BlogShell>
  );
}
