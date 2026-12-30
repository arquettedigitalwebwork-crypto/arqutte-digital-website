"use client";
import { useEffect } from "react";
import { initSite } from "@/lib/site";

/** Runs the sliders, 12 steps, videos, film window and WhatsApp form. */
export default function Interactions() {
  useEffect(() => initSite(), []);
  return null;
}
