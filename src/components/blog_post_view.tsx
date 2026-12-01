import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { format, parseISO } from "date-fns";
import { zhTW, enUS } from "date-fns/locale";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { getPostBySlug } from "@/lib/blog";
import { SiteFooter, SiteMetaBar } from "@/components/site_shell";

export default function BlogPostView() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const [copiedLink, setCopiedLink] = useState(false);

  const requestedLanguage: "en" | "zh-TW" = i18n.language === "zh-TW" ? "zh-TW" : "en";
  const post = slug ? getPostBySlug(slug, requestedLanguage) : null;

  useEffect(() => {
    if (post) {
      document.title = `${post.metadata.title} | Von Mendres`;
      return;
    }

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
  }, [post]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  };

  if (!post) {
    const isZh = requestedLanguage === "zh-TW";
    return (
      <div className="blog-container blog-shell-container">
        <div className="blog-topbar">
          <SiteMetaBar linkHome />
        </div>
        <div className="blog-empty">
          <Link to="/blog" className="blog-back-link">
            <span className="blog-back-arrow" aria-hidden="true">←</span>
            <span>{isZh ? "部落格" : "Blog"}</span>
          </Link>
          <p className="eyebrow">404</p>
          <h1>{t("blog.notFoundTitle")}</h1>
          <p>{t("blog.notFoundDescription")}</p>
        </div>
        <SiteFooter className="blog-footer" />
      </div>
    );
  }

  const displayLanguage: "en" | "zh-TW" = post.metadata.lang === "zh-TW" ? "zh-TW" : "en";
  const isZh = displayLanguage === "zh-TW";
  const dateLocale = isZh ? zhTW : enUS;
  const formattedDate = format(parseISO(post.metadata.date), "PPP", { locale: dateLocale });

  const components = {
    img: (props: { src?: string; alt?: string }) => (
      <img
        src={props.src || ""}
        alt={props.alt || ""}
        className="blog-prose-image"
        loading="lazy"
      />
    ),
  };

  const PostContent = post.Component;

  return (
    <div className="blog-container blog-shell-container">
      <div className="blog-topbar">
        <SiteMetaBar linkHome />
      </div>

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
            <PostContent components={components} />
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

      <SiteFooter className="blog-footer" />
    </div>
  );
}
