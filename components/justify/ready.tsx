"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";
import { applyJustification } from "@/components/justify/apply";

export function ReadyParagraph({
  className,
  css,
  children,
}: {
  className: string;
  css: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const paragraph = ref.current;
    const lock = paragraph?.querySelector(":scope > .lock");
    if (!paragraph || !(lock instanceof HTMLElement)) return;

    const original = [...lock.childNodes].map((node) => node.cloneNode(true));
    let frame = 0;
    let cancelled = false;

    const restore = () => {
      lock.replaceChildren(...original.map((node) => node.cloneNode(true)));
    };

    const run = () => {
      if (cancelled || !paragraph.isConnected) return;
      if (document.fonts.status !== "loaded") return;
      try {
        if (!applyJustification(paragraph)) throw new Error("unjustified");
        delete paragraph.dataset.fallback;
        paragraph.dataset.ready = "";
      } catch {
        restore();
        paragraph.dataset.fallback = "";
        paragraph.dataset.ready = "";
      }
    };

    if (document.fonts.status === "loaded") run();
    document.fonts.ready.then(() => {
      if (!cancelled) run();
    });
    document.fonts.addEventListener("loadingdone", run);

    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!cancelled) run();
      });
    });
    observer.observe(paragraph);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", run);
      delete paragraph.dataset.ready;
      delete paragraph.dataset.fallback;
      restore();
    };
  }, []);

  return (
    <p ref={ref} className={`justified ${className}`}>
      <style>{css}</style>
      <span className="lock">{children}</span>
    </p>
  );
}
