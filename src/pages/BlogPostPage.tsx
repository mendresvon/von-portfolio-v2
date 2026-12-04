import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/i18n";
import { formatPostDate, getPostBySlug } from "@/lib/blog";
import { useDocumentMeta } from "@/lib/head";
import { useSafeReducedMotion } from "@/lib/motion";
import { BlogShell } from "@/components/SiteShell";

const mdxComponents = {
  img: (props: { src?: string; alt?: string }) => (
    <img
      src={props.src || ""}
      alt={props.alt || ""}
      className="blog-prose-image"
      loading="lazy"
    />
  ),
};

export default function BlogPostPage() {
  const { slug } = useParams();
  const { t } = useTranslation();
  const { lang, isZh: isUiZh } = useLanguage();
  const prefersReducedMotion = useSafeReducedMotion();
  const [copiedLink, setCopiedLink] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const post = slug ? getPostBySlug(slug, lang) : null;

  useDocumentMeta(
    post ? `${post.metadata.title} | Von Mendres` : "404: Page Not Found | Von Mendres",
    { noIndex: !post },
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedLink(false);
        copyTimerRef.current = null;
      }, 1800);
    } catch {
      setCopiedLink(false);
    }
  };

  if (!post) {
    return (
      <BlogShell>
        <div className="blog-empty">
          <Link to="/blog" className="blog-back-link">
            <span className="blog-back-arrow" aria-hidden="true">←</span>
            <span>{isUiZh ? "部落格" : "Blog"}</span>
          </Link>
          <p className="eyebrow">404</p>
          <h1>{t("blog.notFoundTitle")}</h1>
          <p>{t("blog.notFoundDescription")}</p>
        </div>
      </BlogShell>
    );
  }

  const displayLanguage = post.metadata.lang;
  const isZh = displayLanguage === "zh-TW";
  const formattedDate = formatPostDate(post.metadata.date, displayLanguage, "long");
  const summary = post.metadata.subtitle || post.metadata.description;
  const PostContent = post.Component;

  return (
    <BlogShell>
      <article className="blog-post" lang={displayLanguage}>
        <div className="blog-post-column">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.38,
              ease: [0.22, 1, 0.36, 1],
            }}
            data-motion-reveal="slide"
          >
            <div className="blog-post-toprow">
              <Link to="/blog" className="blog-back-link">
                <span className="blog-back-arrow" aria-hidden="true">←</span>
                <span>{isZh ? "部落格" : "Blog"}</span>
              </Link>
              <div className="blog-post-topmeta">
                <time dateTime={post.metadata.date}>{formattedDate}</time>
              </div>
            </div>

            <header className="blog-post-header">
              <h1>{post.metadata.title}</h1>

              {summary && (
                <p className="blog-post-subtitle">{summary}</p>
              )}

              <div className="blog-post-byline">
                <div className="blog-post-author">
                  <img src="/profile.jpg" alt="" className="blog-post-author-avatar" />
                  <span>{isZh ? "馬盛中 · Von Breznev A. Mendres" : "Von Breznev A. Mendres"}</span>
                </div>

                {post.metadata.tags && post.metadata.tags.length > 0 && (
                  <div className="blog-post-tags">
                    {post.metadata.tags.map((tag) => (
                      <span key={tag}>#{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            </header>

            {post.metadata.image && (
              <figure className="blog-post-cover">
                <div className="blog-post-cover-frame">
                  <img
                    src={post.metadata.image}
                    alt={post.metadata.imageAlt || post.metadata.title}
                    style={
                      post.metadata.imagePosition
                        ? { objectPosition: post.metadata.imagePosition }
                        : undefined
                    }
                  />
                </div>
                {post.metadata.imageCaption && (
                  <figcaption className="blog-post-cover-caption">
                    {post.metadata.imageCaption}
                  </figcaption>
                )}
              </figure>
            )}
          </motion.div>

          <motion.div
            className="blog-prose"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.38,
              delay: prefersReducedMotion ? 0 : 0.05,
              ease: "easeOut",
            }}
            data-motion-reveal="opacity"
          >
            <PostContent components={mdxComponents} />
          </motion.div>

          <div className="blog-post-actions">
            <Link to="/blog" className="blog-back-link">
              <span className="blog-back-arrow" aria-hidden="true">←</span>
              <span>{isZh ? "回到部落格" : "Back to Blog"}</span>
            </Link>
            <button
              type="button"
              className={`blog-action-link${copiedLink ? " is-copied" : ""}`}
              onClick={() => void handleCopyLink()}
            >
              {copiedLink ? (isZh ? "已複製連結" : "Link copied") : (isZh ? "複製連結" : "Copy link")}
            </button>
          </div>
        </div>
      </article>
    </BlogShell>
  );
}
