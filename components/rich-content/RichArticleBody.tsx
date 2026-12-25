"use client";

import { useMemo } from "react";

import { ArticleHtml } from "@/components/rich-content/ArticleHtml";
import { getRenderableBody, richDocToHtml, type ContentFormat } from "@/lib/rich-content/document";
import { withHeadingIds } from "@/lib/rich-content/headings";

type RichArticleBodyProps = {
  contentFormat?: ContentFormat;
  bodyJson?: string | null;
  content?: string;
  className?: string;
  reading?: boolean;
};

/** Turns a stored body into HTML in the browser. Server pages should build the HTML and use ArticleHtml. */
export function RichArticleBody({
  contentFormat = "RICH",
  bodyJson,
  content = "",
  className = "",
  reading = true,
}: RichArticleBodyProps) {
  const html = useMemo(() => {
    const { doc } = getRenderableBody({
      contentFormat,
      bodyJson: bodyJson ?? null,
      content,
    });
    // The page title is the only h1; body headings start at h2.
    return withHeadingIds(richDocToHtml(doc).replace(/<(\/?)h1(?=[\s>])/g, "<$1h2")).html;
  }, [contentFormat, bodyJson, content]);

  return <ArticleHtml html={html} className={reading ? `rich-article-reading ${className}`.trim() : className} />;
}
