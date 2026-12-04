import { Link } from "react-router";
import { FiArrowUpRight } from "react-icons/fi";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/i18n";
import { formatPostDate, getPostsForLanguage } from "@/lib/blog";
import { useDocumentMeta } from "@/lib/head";
import { useSafeReducedMotion } from "@/lib/motion";
import { BlogShell } from "@/components/SiteShell";

export default function BlogListPage() {
  const { t } = useTranslation();
  const { lang, isZh } = useLanguage();
  const prefersReducedMotion = useSafeReducedMotion();

  useDocumentMeta("Blog | Von Mendres");

  const posts = getPostsForLanguage(lang);
  const featuredPost = posts[0];
  const featuredContentLang =
    featuredPost && featuredPost.lang !== lang ? featuredPost.lang : undefined;
  const restPosts = posts.slice(1);

  return (
    <BlogShell>
      <div className="blog-index">
        <header className="blog-index-header">
          <div className="blog-index-heading">
            <Link to="/" className="blog-back-link">
              <span className="blog-back-arrow" aria-hidden="true">←</span>
              <span>{isZh ? "首頁" : "Home"}</span>
            </Link>
            <h1>{t("blog.title")}</h1>
          </div>
        </header>

        {featuredPost ? (
          <>
            <section className="blog-featured-stage">
              <div className="dot-grid" aria-hidden="true" />
              <div className="blog-featured-inner">
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.4,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  data-motion-reveal="slide"
                >
                  <Link
                    to={`/blog/${encodeURIComponent(featuredPost.slug)}`}
                    className={
                      featuredPost.image
                        ? "blog-featured-entry"
                        : "blog-featured-entry blog-featured-entry-no-image"
                    }
                  >
                    <div className="blog-featured-copy">
                      <div className="blog-list-meta">
                        <time dateTime={featuredPost.date}>
                          {formatPostDate(featuredPost.date, lang, "long")}
                        </time>
                        <span className="blog-latest-badge">{t("blog.latest")}</span>
                      </div>
                      <h2 className="blog-featured-title" lang={featuredContentLang}>
                        {featuredPost.title}
                      </h2>
                      {(featuredPost.subtitle || featuredPost.description) && (
                        <p className="blog-featured-subtitle" lang={featuredContentLang}>
                          {featuredPost.subtitle || featuredPost.description}
                        </p>
                      )}
                      <div className="blog-entry-footer">
                        {featuredPost.tags && featuredPost.tags.length > 0 && (
                          <p className="blog-entry-topics" lang={featuredContentLang}>
                            {featuredPost.tags.join(" · ")}
                          </p>
                        )}
                        <span className="blog-entry-read">
                          {isZh ? "閱讀" : "Read"} <FiArrowUpRight aria-hidden="true" />
                        </span>
                      </div>
                    </div>

                    {featuredPost.image && (
                      <div className="blog-featured-thumb">
                        <img
                          src={featuredPost.image}
                          alt=""
                          style={
                            featuredPost.imagePosition
                              ? { objectPosition: featuredPost.imagePosition }
                              : undefined
                          }
                        />
                      </div>
                    )}
                  </Link>
                </motion.div>
              </div>
            </section>

            {restPosts.length > 0 && (
              <div className="blog-list">
                {restPosts.map((post, index) => {
                  const summary = post.subtitle || post.description;
                  const postContentLang = post.lang !== lang ? post.lang : undefined;

                  return (
                    <motion.div
                      key={`${post.lang}-${post.slug}`}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.35,
                        delay: prefersReducedMotion ? 0 : Math.min((index + 1) * 0.05, 0.2),
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      data-motion-reveal="slide"
                    >
                      <Link
                        to={`/blog/${encodeURIComponent(post.slug)}`}
                        className={
                          post.image ? "blog-list-item" : "blog-list-item blog-list-item-no-image"
                        }
                      >
                        <div className="blog-list-copy">
                          <div className="blog-list-meta">
                            <time dateTime={post.date}>
                              {formatPostDate(post.date, lang, "long")}
                            </time>
                          </div>
                          <h2 className="blog-list-title" lang={postContentLang}>
                            {post.title}
                          </h2>
                          {summary && (
                            <p className="blog-list-subtitle" lang={postContentLang}>
                              {summary}
                            </p>
                          )}
                          <div className="blog-entry-footer blog-list-footer">
                            {post.tags && post.tags.length > 0 && (
                              <p className="blog-entry-topics" lang={postContentLang}>
                                {post.tags.join(" · ")}
                              </p>
                            )}
                            <span className="blog-entry-read">
                              {isZh ? "閱讀" : "Read"} <FiArrowUpRight aria-hidden="true" />
                            </span>
                          </div>
                        </div>

                        {post.image && (
                          <div className="blog-list-thumb">
                            <img
                              src={post.image}
                              alt=""
                              loading="lazy"
                              style={
                                post.imagePosition
                                  ? { objectPosition: post.imagePosition }
                                  : undefined
                              }
                            />
                          </div>
                        )}
                      </Link>
                    </motion.div>
                  );
                })}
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
