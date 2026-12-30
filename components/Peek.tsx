"use client";
import { useEffect, useRef } from "react";
import { logos } from "@/content/home";

/** The client's logo follows the mouse over the list of names. Decoration only: the names are the links. */
export default function Peek() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia("(min-width: 941px) and (hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const card = ref.current!;
    const list = card.parentElement!;
    const to = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let frame = 0;
    const draw = () => {
      now.x += (to.x - now.x) * 0.16;
      now.y += (to.y - now.y) * 0.16;
      card.style.transform = `translate(${now.x}px,${now.y}px) rotate(${Math.max(-8, Math.min(8, (to.x - now.x) / 14))}deg)`;
      frame = Math.abs(to.x - now.x) + Math.abs(to.y - now.y) > 0.3 ? requestAnimationFrame(draw) : 0;
    };
    const move = (e: PointerEvent) => {
      const name = (e.target as HTMLElement).closest("li")?.querySelector("a")?.textContent;
      const box = list.getBoundingClientRect();
      to.x = Math.min(box.width - 300, e.clientX - box.left + 28);
      to.y = e.clientY - box.top - 200;
      let shown = false;
      card.querySelectorAll("img").forEach((img) => (shown = img.classList.toggle("on", img.dataset.name === name) || shown));
      if (!card.classList.contains("on")) Object.assign(now, to);
      card.classList.toggle("on", shown);
      frame ||= requestAnimationFrame(draw);
    };
    const leave = () => card.classList.remove("on");
    list.addEventListener("pointermove", move);
    list.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      list.removeEventListener("pointermove", move);
      list.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="peek" ref={ref} aria-hidden="true">
      {logos.map(([file, name, w, h]) => (
        <img key={file} data-name={name} src={`/img/clients/${file}.webp`} alt="" width={w} height={h} loading="lazy" />
      ))}
    </div>
  );
}
