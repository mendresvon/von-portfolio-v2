import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/i18n";

function useTaipeiTime() {
  const [time, setTime] = useState("--:--:-- GMT+8");

  useEffect(() => {
    const updateTime = () => {
      setTime(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Taipei",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date()) + " GMT+8",
      );
    };

    updateTime();
    const interval = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(interval);
  }, []);

  return time;
}

interface SiteMetaBarProps {
  linkHome?: boolean;
}

export function SiteMetaBar({ linkHome = false }: SiteMetaBarProps) {
  const { isZh, setLanguage } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const time = useTaipeiTime();

  const established = isZh ? "始於 2004" : "EST. 2004";
  const languageLabel = isZh ? "語言" : "LANGUAGE";
  const pillTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : { type: "spring" as const, stiffness: 460, damping: 34 };

  return (
    <div className="meta-row">
      {linkHome ? (
        <Link to="/" className="meta-brand-link" aria-label={isZh ? "回到首頁" : "Back to Home"}>
          <span className="meta-brand-est">{established}</span>
          <span className="meta-brand-sep" aria-hidden="true">·</span>
          <span>{isZh ? "馬盛中" : "VON MENDRES"}</span>
        </Link>
      ) : (
        <span className="meta-brand-est-only">{established}</span>
      )}
      <div className="meta-right">
        <span className="meta-time">
          <span className="time-dot" aria-hidden="true" />
          {time}
        </span>
        <div className="language-control" role="group" aria-label={languageLabel}>
          <span className="language-label">{languageLabel}</span>
          <button
            type="button"
            className={!isZh ? "active" : ""}
            aria-pressed={!isZh}
            onClick={() => void setLanguage("en")}
          >
            {!isZh && (
              <motion.span
                layoutId="lang-pill-active"
                className="language-active-bg"
                transition={pillTransition}
                aria-hidden="true"
              />
            )}
            <span className="language-btn-text">EN</span>
          </button>
          <span className="language-slash" aria-hidden="true">/</span>
          <button
            type="button"
            className={isZh ? "active" : ""}
            aria-pressed={isZh}
            onClick={() => void setLanguage("zh-TW")}
          >
            {isZh && (
              <motion.span
                layoutId="lang-pill-active"
                className="language-active-bg"
                transition={pillTransition}
                aria-hidden="true"
              />
            )}
            <span className="language-btn-text">繁中</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface SiteFooterProps {
  className?: string;
}

export function SiteFooter({ className = "" }: SiteFooterProps) {
  const { isZh } = useLanguage();
  const prefersReducedMotion = useReducedMotion();

  const basedIn = isZh ? "現居臺南，臺灣" : "BASED IN TAINAN, TAIWAN";
  const backToTop = isZh ? "回到頂端 ↑" : "Back to top ↑";

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <footer className={`portfolio-footer${className ? ` ${className}` : ""}`}>
      <span>© {new Date().getFullYear()} Von Breznev A. Mendres</span>
      <span>{basedIn}</span>
      <button type="button" className="footer-top-button" onClick={scrollToTop}>
        {backToTop}
      </button>
    </footer>
  );
}

export function BlogShell({ children }: { children: ReactNode }) {
  return (
    <main className="blog-route">
      <div className="blog-container blog-shell-container">
        <div className="blog-topbar">
          <SiteMetaBar linkHome />
        </div>
        {children}
        <SiteFooter className="blog-footer" />
      </div>
    </main>
  );
}
