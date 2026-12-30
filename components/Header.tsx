"use client";
import { useEffect, useRef } from "react";
import { nav } from "@/content/home";

export default function Header() {
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = (refocus: boolean) => {
      if (!menu.current?.open) return;
      menu.current.open = false;
      if (refocus) menu.current.querySelector("summary")?.focus();
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && close(true);
    const outside = (e: PointerEvent) => !menu.current?.contains(e.target as Node) && close(false);
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
    };
  }, []);

  return (
    <header className="top">
      <div className="in">
        <a className="logo" href="#main" aria-label="Arquette Digital home">
          <img src="/img/logo.webp" alt="Arquette Digital" width={540} height={94} />
        </a>
        <nav aria-label="Main">
          {nav.map(([label, href]) => (
            <a key={href} href={href}>{label}</a>
          ))}
        </nav>
        <a className="btn ghost" href="#contact">Book a call</a>
        <details ref={menu} onClick={(e) => (e.target as HTMLElement).closest("a") && (menu.current!.open = false)}>
          <summary>Menu</summary>
          <ul>
            {[...nav, ["Contact", "#contact"] as const].map(([label, href]) => (
              <li key={href}><a href={href}>{label}</a></li>
            ))}
          </ul>
        </details>
      </div>
    </header>
  );
}
