import { useEffect } from "react";

interface DocumentMetaOptions {
  noIndex?: boolean;
}

export function useDocumentMeta(title: string, options?: DocumentMetaOptions) {
  const noIndex = options?.noIndex ?? false;

  useEffect(() => {
    document.title = title;

    const existing = document.querySelector('meta[name="robots"]');
    if (!noIndex) {
      if (existing?.getAttribute("content") === "noindex") {
        existing.remove();
      }
      return;
    }

    let robots = existing;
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
      if (created || previous === "noindex") {
        robots.remove();
      } else if (previous !== null) {
        robots.setAttribute("content", previous);
      } else {
        robots.removeAttribute("content");
      }
    };
  }, [title, noIndex]);
}
