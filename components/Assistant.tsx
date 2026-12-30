"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Maya = dynamic(() => import("@/components/Maya"), { ssr: false });

/** Brings Maya in only after the page has finished loading, so she never slows it down. */
export default function Assistant() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let wait: ReturnType<typeof setTimeout>;
    const soon = () => { wait = setTimeout(() => setShow(true), 900); };
    if (document.readyState === "complete") soon();
    else addEventListener("load", soon, { once: true });
    return () => { clearTimeout(wait); removeEventListener("load", soon); };
  }, []);
  return show ? <Maya /> : null;
}
