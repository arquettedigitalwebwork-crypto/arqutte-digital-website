"use client";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/home";

type Errors = { name?: string; need?: string };

export default function LeadForm() {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState("");

  const el = <T extends HTMLElement>(name: string) => form.current!.elements.namedItem(name) as unknown as T;

  // Starting points, steps and feasibility buttons fill in the visitor's choice.
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>("[data-path],[data-step]");
      if (!a) return;
      if (a.dataset.path) el<HTMLSelectElement>("path").value = a.dataset.path;
      if (a.dataset.step) {
        const need = el<HTMLTextAreaElement>("need");
        if (!need.value || need.value.startsWith("Step ")) need.value = `${a.dataset.step}. `;
      }
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = el<HTMLInputElement>("name").value.trim();
    const business = el<HTMLInputElement>("business").value.trim();
    const path = el<HTMLSelectElement>("path");
    const need = el<HTMLTextAreaElement>("need").value.trim();

    const found: Errors = {};
    if (!name) found.name = "Please add your name.";
    if (!need) found.need = "Please tell us a little more.";
    setErrors(found);
    if (found.name || found.need) {
      setSent("");
      el<HTMLElement>(found.name ? "name" : "need").focus();
      return;
    }

    const message =
      `Hi Arquette Digital, I’m ${name}${business ? ` (${business})` : ""}. I’d like to book the free call.\n\n` +
      (path.value ? `${path.selectedOptions[0].textContent}.\n` : "") +
      need;
    const href = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
    setSent(href);
    const a = document.createElement("a");
    Object.assign(a, { href, target: "_blank", rel: "noopener" });
    a.click();
  };

  const error = (key: keyof Errors) => errors[key] && <span className="error" id={`e-${key}`}>{errors[key]}</span>;
  const clear = (key: keyof Errors) => () => errors[key] && setErrors({ ...errors, [key]: undefined });

  return (
    <form id="lead" ref={form} onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="f-name">Your name</label>
        <input id="f-name" name="name" autoComplete="name" required aria-invalid={!!errors.name || undefined} aria-describedby={errors.name && "e-name"} onInput={clear("name")} />
        {error("name")}
      </div>
      <div className="field">
        <label htmlFor="f-biz">Business name and area</label>
        <input id="f-biz" name="business" autoComplete="organization" placeholder="Or your idea, if it’s new" />
      </div>
      <div className="field">
        <label htmlFor="f-path">Where are you starting from?</label>
        <select id="f-path" name="path" defaultValue="">
          <option value="">Choose one</option>
          <option value="idea">I have an idea</option>
          <option value="invest">I have money to invest</option>
          <option value="business">I have a business</option>
          <option value="report">I want a feasibility report</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="f-need">Tell us a little more</label>
        <textarea id="f-need" name="need" required aria-invalid={!!errors.need || undefined} aria-describedby={errors.need && "e-need"} onInput={clear("need")} />
        {error("need")}
      </div>
      <button className="btn" type="submit">Send on WhatsApp</button>
      <p className={sent ? "note done" : "note"} role="status">
        {sent ? (
          <>Your message is ready. Press send in WhatsApp. If it didn’t open: <a href={sent} target="_blank" rel="noopener">Open WhatsApp</a></>
        ) : (
          "This opens WhatsApp with your message ready to send. Nothing is saved on this website."
        )}
      </p>
    </form>
  );
}
