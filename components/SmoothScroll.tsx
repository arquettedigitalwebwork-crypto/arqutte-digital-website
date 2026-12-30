"use client";
import { useEffect } from "react";

/** Switches the scroll effects on after the first paint, and eases wheel scrolling on computers. Touch screens and reduced motion keep the browser's own scrolling. */
export default function SmoothScroll() {
  useEffect(() => {
    let wait = 0;
    const move = () => (wait = window.setTimeout(() => document.documentElement.classList.add("moving"), 200));
    if (document.readyState === "complete") move();
    else addEventListener("load", move, { once: true });

    const allowed = matchMedia("(min-width: 941px) and (hover: hover) and (prefers-reduced-motion: no-preference)");
    let stop = () => {};
    let gone = false;
    const start = async () => {
      stop();
      if (!allowed.matches) return;
      const { default: Lenis } = await import("lenis");
      if (gone || !allowed.matches) return;
      const lenis = new Lenis({ autoRaf: true, lerp: 0.11, anchors: true });
      stop = () => lenis.destroy();
    };
    start();
    allowed.addEventListener("change", start);
    return () => {
      gone = true;
      clearTimeout(wait);
      removeEventListener("load", move);
      allowed.removeEventListener("change", start);
      stop();
    };
  }, []);
  return null;
}
