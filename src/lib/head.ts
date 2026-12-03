import { useEffect } from "react";

interface DocumentMetaOptions {
  noIndex?: boolean;
}

export function useDocumentMeta(title: string, options?: DocumentMetaOptions) {
  const noIndex = options?.noIndex ?? false;

  useEffect(() => {
    document.title = title;

    if (!noIndex) return;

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
  }, [title, noIndex]);
}
