"use client";
import { useEffect, useState } from "react";
import { site } from "@/content/home";

export default function BottomBar() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setHidden(entry.isIntersecting));
    watch.observe(document.getElementById("lead")!);
    return () => watch.disconnect();
  }, []);
  return (
    <div className={hidden ? "bar away" : "bar"}>
      <a href="#contact">Book a call</a>
      <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener">WhatsApp</a>
    </div>
  );
}
