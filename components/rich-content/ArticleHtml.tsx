"use client";

import "@/styles/rich-article.css";

import { useEffect, useRef } from "react";

const MERMAID_START =
  /^(flowchart|graph|sequenceDiagram|classDiagram|stateDiagram|erDiagram|gantt|pie|mindmap|timeline|gitGraph|C4Context|sankey-beta|xychart-beta|block-beta)/;

function isMermaidSource(source: string): boolean {
  return MERMAID_START.test(source.trim());
}

async function renderMermaidBlocks(root: HTMLElement) {
  const codes = Array.from(root.querySelectorAll("pre > code")).filter(
    (code) => code.classList.contains("language-mermaid") || isMermaidSource(code.textContent ?? ""),
  );
  if (codes.length === 0) {
    return;
  }

  // Large library: fetched only for an article that has a diagram.
  const { default: mermaid } = await import("mermaid");
  mermaid.initialize({
    startOnLoad: false,
    theme: "neutral",
    securityLevel: "loose",
    fontFamily: "inherit",
  });

  for (const code of codes) {
    const pre = code.parentElement;
    if (!pre || pre.dataset.mermaidProcessed === "true") {
      continue;
    }

    const classLang = Array.from(code.classList)
      .find((className) => className.startsWith("language-"))
      ?.slice("language-".length);

    const source = code.textContent ?? "";
    const language = classLang ?? (isMermaidSource(source) ? "mermaid" : null);

    if (language !== "mermaid" && !isMermaidSource(source)) {
      continue;
    }

    pre.dataset.mermaidProcessed = "true";
    const id = `mermaid-${Math.random().toString(36).slice(2, 11)}`;

    try {
      const { svg } = await mermaid.render(id, source);
      const wrapper = document.createElement("div");
      wrapper.className = "mermaid-diagram";
      wrapper.innerHTML = svg;
      pre.replaceWith(wrapper);
    } catch {
      pre.classList.add("mermaid-error");
    }
  }
}

type ArticleHtmlProps = {
  /** Article body, already turned into HTML. */
  html: string;
  className?: string;
};

export function ArticleHtml({ html, className }: ArticleHtmlProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      void renderMermaidBlocks(containerRef.current);
    }
  }, [html]);

  return (
    <div ref={containerRef} className={className}>
      <div className="rich-article" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
