import { useEffect } from "react";
import { Link, useParams } from "react-router";
import { format, parseISO } from "date-fns";
import { zhTW, enUS } from "date-fns/locale";
import { FiArrowUpRight } from "react-icons/fi";
import { useTranslation } from "react-i18next";
import { getPostBySlug } from "@/lib/blog";

export default function BlogPostView() {
  const { slug } = useParams();
  const { i18n } = useTranslation();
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

  if (!post) {
    const isZh = requestedLanguage === "zh-TW";
    return (
      <div className="blog-empty blog-container">
        <Link to="/blog" className="blog-back-link">
          {isZh ? "← 回到部落格" : "← Back to Blog"}
        </Link>
        <p className="eyebrow">404</p>
        <h1>{isZh ? "找不到文章" : "Post not found"}</h1>
        <p>{isZh ? "您造訪的文章不存在或已移除。" : "The article you are looking for does not exist."}</p>
      </div>
    );
  }

  // Match the language of the actual post content (so English-only fallback posts use English UI and lang)
  const displayLanguage: "en" | "zh-TW" = post.metadata.lang === "zh-TW" ? "zh-TW" : "en";
  const dateLocale = displayLanguage === "zh-TW" ? zhTW : enUS;
  const copy = displayLanguage === "zh-TW"
    ? { back: "← 回到首頁", eyebrow: "文章", blogTitle: "部落格" }
    : { back: "← Back to Home", eyebrow: "WRITING", blogTitle: "Blog" };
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
    <article className="blog-post blog-container" lang={displayLanguage}>
      <header className="blog-post-header">
        <Link to="/blog" className="blog-back-link">{copy.back}</Link>
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>{post.metadata.title}</h1>

        {post.metadata.subtitle && <p className="blog-post-subtitle">{post.metadata.subtitle}</p>}

        <div className="blog-post-meta">
          <time dateTime={post.metadata.date}>{formattedDate}</time>
          <div className="blog-tags">
            {post.metadata.tags?.map((tag) => <span key={tag}>#{tag}</span>)}
          </div>
        </div>
      </header>

      <div className="blog-prose">
        <PostContent components={components} />
      </div>

      <Link to="/blog" className="blog-end-link">{copy.blogTitle} <FiArrowUpRight /></Link>
    </article>
  );
}
