"use client";
import { useEffect } from "react";

/** Plays each service's photo from before to after when it comes up, and lets visitors drag between the two. */
export default function BeforeAfter() {
  useEffect(() => {
    const list = document.querySelector<HTMLElement>(".serv")!;
    const rows = [...list.querySelectorAll("article")];
    const wide = matchMedia("(min-width: 941px)");
    let current: HTMLElement | null = null;
    const stop = new AbortController();
    const { signal } = stop;

    const play = (row: HTMLElement) => {
      row.classList.remove("held", "play");
      void row.offsetWidth; // starts the animation again from the beginning
      row.classList.add("play");
      row.querySelector<HTMLElement>(".ba")!.style.removeProperty("--x");
      row.querySelector("input")!.value = "100";
    };

    // Wide screens: the service at the middle of the screen. Phones: each photo when it is on screen.
    const middle = new IntersectionObserver((seen) => seen.forEach((e) => {
      const row = e.target.parentElement!;
      if (!wide.matches || !e.isIntersecting || row === current) return;
      current = row;
      rows.forEach((r) => r.classList.toggle("on", r === row));
      play(row);
    }), { rootMargin: "-46% 0px -53% 0px" });
    const near = new IntersectionObserver((seen) => seen.forEach((e) => !wide.matches && e.isIntersecting && play(e.target.closest("article")!)), { threshold: 0.65 });

    rows.forEach((row) => {
      const box = row.querySelector<HTMLElement>(".ba")!;
      const slider = row.querySelector("input")!;
      middle.observe(row.querySelector("details")!);
      near.observe(box);
      slider.addEventListener("input", () => {
        row.classList.add("held");
        box.style.setProperty("--x", `${slider.value}%`);
      }, { signal });
    });

    const fold = () => {
      rows.forEach((row) => (row.querySelector("details")!.open = wide.matches)); // wide screens show every list, phones fold them
      if (wide.matches && !list.querySelector(".on")) rows[0].classList.add("on");
    };
    fold();
    wide.addEventListener("change", fold, { signal });
    list.classList.add("live");

    return () => {
      stop.abort();
      middle.disconnect();
      near.disconnect();
    };
  }, []);

  return null;
}
