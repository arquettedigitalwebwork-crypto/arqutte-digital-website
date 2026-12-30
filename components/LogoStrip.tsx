"use client";
import { useState } from "react";
import { logos } from "@/content/home";

export default function LogoStrip() {
  const [paused, setPaused] = useState(false);
  const row = (copy: boolean) => (
    <ul aria-hidden={copy || undefined}>
      {logos.map(([file, name, w, h]) => (
        <li key={file}><img src={`/img/clients/${file}.webp`} alt={copy ? "" : name} width={w} height={h} loading="lazy" /></li>
      ))}
    </ul>
  );
  return (
    <>
      <div className={paused ? "strip off" : "strip"}>
        {row(false)}
        {row(true)}
      </div>
      <div className="wrap">
        <button className="pause" type="button" onClick={() => setPaused(!paused)}>{paused ? "Play logos" : "Pause logos"}</button>
      </div>
    </>
  );
}
