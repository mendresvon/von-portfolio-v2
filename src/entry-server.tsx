import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import { getCanonicalPosts, type PostMetadata } from "@/lib/blog";
import App from "./App";

export function render(url: string): string {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
}

export function getStaticPosts(): PostMetadata[] {
  return getCanonicalPosts();
}
