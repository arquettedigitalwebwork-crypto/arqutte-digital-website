"use client";
import { useEffect } from "react";
import { initMotion } from "@/lib/motion";
import { initSite } from "@/lib/site";

/** Runs the videos, film window and WhatsApp form (site.js) and all scroll motion with the 3D letter A (motion.js). */
export default function Interactions() {
  useEffect(() => {
    const stops = [initSite(), initMotion()];
    return () => stops.forEach((stop) => stop());
  }, []);
  return <canvas className="letter" data-a aria-hidden="true" />;
}
