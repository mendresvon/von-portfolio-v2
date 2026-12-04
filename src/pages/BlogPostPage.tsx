import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/i18n";
import { formatPostDate, getPostBySlug } from "@/lib/blog";
import { useDocumentMeta } from "@/lib/head";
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
  const prefersReducedMotion = useReducedMotion();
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
  const formattedDate = formatPostDate(post.metadata.date, displayLanguage, "full");
  const PostContent = post.Component;

  return (
    <BlogShell>
      <article className="blog-post" lang={displayLanguage}>
        <div className="blog-post-column">
          <motion.header
            className="blog-post-header"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link to="/blog" className="blog-back-link">
              <span className="blog-back-arrow" aria-hidden="true">←</span>
              <span>{isZh ? "部落格" : "Blog"}</span>
            </Link>

            <p className="eyebrow">{isZh ? "文章" : "WRITING"}</p>
            <h1>{post.metadata.title}</h1>

            {post.metadata.subtitle && (
              <p className="blog-post-subtitle">{post.metadata.subtitle}</p>
            )}

            <div className="blog-post-meta">
              <time dateTime={post.metadata.date}>{formattedDate}</time>
              {post.metadata.tags && post.metadata.tags.length > 0 && (
                <div className="blog-post-tags">
                  {post.metadata.tags.map((tag) => (
                    <span key={tag}>#{tag}</span>
                  ))}
                </div>
              )}
            </div>
          </motion.header>

          <motion.div
            className="blog-prose"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.42,
              delay: prefersReducedMotion ? 0 : 0.06,
              ease: "easeOut",
            }}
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
