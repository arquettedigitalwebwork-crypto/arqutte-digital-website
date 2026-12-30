"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { FIRST, HELLO, START, STOPS, TOPICS, WELCOME, amount, breakEven, find, isBooking, isTour, reply, rupees, wa, type Do, type Option, type Reply } from "@/lib/maya";
import { Actor } from "@/lib/maya-actor";
import { canListen, canSpeak, hush, listen, speak } from "@/lib/maya-voice";
import "./maya.css";

type Line = { id: number; me?: boolean; text: string; options?: Option[] };
type Booking = { kind: "book"; at: "name" | "business" | "topic" | "when"; name?: string; business?: string; topic?: string };
type Sums = { kind: "numbers"; at: "costs" | "price" | "unit"; costs?: number; price?: number };
type Box = { left: number; top: number; right: number; bottom: number; weight?: number };

const EDGE = 20, PANEL = 392;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const small = () => innerWidth < 760;
const height = () => (innerHeight < 480 ? 130 : small() ? 150 : Math.max(190, Math.min(270, Math.round((innerHeight * 0.36) / 5) * 5)));
const overlap = (a: Box, list: Box[]) => list.reduce((n, b) => n + (b.weight ?? 1) * Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)), 0);

// The 12 steps stay pinned to the screen while the page scrolls past
const pinned = (y: number) => {
  const pin = document.querySelector(".pin"), j = document.querySelector<HTMLElement>("[data-journey]");
  return pin && j && y >= j.offsetTop - 2 && y <= j.offsetTop + j.offsetHeight - innerHeight + 2 ? pin : null;
};
/** Her floor is the bottom of the screen, or the top of the step bar while it is showing. */
const ground = (y = scrollY) => {
  const pin = pinned(y), bar = pin?.querySelector(".rail");
  return pin && bar ? Math.round(pin.getBoundingClientRect().bottom - bar.getBoundingClientRect().top) : 0;
};
/** Where the page's buttons, fields and words are (or will be after scrolling to y), so Maya covers as little as possible. */
function controls(y = scrollY): Box[] {
  const pin = pinned(y), pinTop = pin?.getBoundingClientRect().top ?? 0, touch = "a[href],button,input,select,textarea,summary";
  return [...document.querySelectorAll<HTMLElement>("main :is(a[href],button,input,select,textarea,summary,h1,h2,h3,p,.display,.count,figcaption),footer a[href]")]
    .filter((e) => e.checkVisibility?.({ visibilityProperty: true }) ?? true)
    .map((e) => {
      const press = e.matches(touch), range = document.createRange();
      if (!press) range.selectNodeContents(e);
      const r = (press ? e : range).getBoundingClientRect(), shift = pin?.contains(e) ? -pinTop : scrollY - y;
      return { left: r.left - 6, right: r.right + 6, top: r.top + shift - 6, bottom: r.bottom + shift + 6, weight: press ? 3 : 1 };
    })
    .filter((r) => r.bottom > 0 && r.top < innerHeight && r.right > r.left);
}

const Icon = ({ d, fill }: { d: string; fill?: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const CLOSE = "M6 6l12 12M18 6L6 18", SOUND = "M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11", MUTE = "M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4", MIC = "M12 4a3 3 0 013 3v4a3 3 0 01-6 0V7a3 3 0 013-3zM6 11a6 6 0 0012 0M12 17v3", SEND = "M4 12h15M13 6l6 6-6 6", PAUSE = "M9 6v12M15 6v12", PLAY = "M8 5.5v13l10-6.5z";

/** Her face. The mouth moves while she speaks. */
function Face({ talking }: { talking: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!talking) return setI(0);
    const t = setInterval(() => setI((n) => 2 + ((n + 3) % 10)), 95);
    return () => clearInterval(t);
  }, [talking]);
  return <i className="my-face" style={{ backgroundPosition: `${((i % 8) / 7) * 100}% ${i < 8 ? 0 : 100}%` }} aria-hidden="true" />;
}

export default function Maya() {
  const root = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), bubble = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null), log = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null), dock = useRef<HTMLButtonElement>(null);
  const actor = useRef<Actor | null>(null), turn = useRef(0), ids = useRef(0), flow = useRef<Booking | Sums | null>(null), stopEar = useRef<(() => void) | null>(null), loud = useRef(true), back = useRef(false);
  const [stage, setStage] = useState(false), [open, setOpen] = useState(false), [hello, setHello] = useState(false);
  const [tour, setTour] = useState<number | null>(null), [paused, setPaused] = useState(false);
  const [lines, setLines] = useState<Line[]>([]), [typing, setTyping] = useState(false), [text, setText] = useState("");
  const [voice, setVoice] = useState(true), [talking, setTalking] = useState(false), [ear, setEar] = useState(false), [ready, setReady] = useState(false);
  const talks = canSpeak(), hears = canListen();

  /* ---------- speaking ---------- */
  const mouth = (on: boolean) => { setTalking(on); actor.current?.talk(on); };
  const quiet = useCallback(() => { hush(); mouth(false); }, []);
  const say = useCallback((words: string, then?: (heard: boolean) => void) => {
    hush();
    const mine = turn.current;
    const mime = () => { mouth(true); setTimeout(() => mine === turn.current && !(canSpeak() && speechSynthesis.speaking) && mouth(false), Math.min(2600, 500 + words.length * 22)); then?.(false); };
    if (!loud.current) return mime();
    speak(words, () => mouth(true), (heard) => { if (mine !== turn.current) return; if (!heard) return mime(); mouth(false); then?.(true); });
  }, []);

  /* ---------- where she stands ---------- */
  const spot = (list: Box[], want?: number, floor = 0) => {
    const a = actor.current!, last = innerWidth - a.width - (small() ? 4 : EDGE), goal = Math.max(4, Math.min(last, want ?? last));
    if (small()) return goal < innerWidth / 2 - a.width / 2 ? 4 : last; // the bubble needs the rest of the width
    let best = goal, low = Infinity;
    for (let x = last; x > innerWidth * 0.3; x -= 24) {
      const body = { left: x + a.width * 0.2, right: x + a.width * 0.8, top: innerHeight - floor - a.size, bottom: innerHeight - floor };
      const n = overlap(body, list) + Math.abs(x - goal) * 14;
      if (n < low) [low, best] = [n, x];
    }
    return best;
  };
  const enter = async (x: number, from = innerWidth + 10, floor = 0, pace = 1) => {
    const a = actor.current!;
    a.size = height();
    root.current!.style.setProperty("--tall", a.size + "px");
    root.current!.style.setProperty("--floor", floor + "px");
    const there = root.current!.dataset.stage === "1";
    if (!there) a.place(a.calm ? x : from);
    root.current!.dataset.stage = "1";
    setStage(a.loaded);
    return a.walkTo(x, there, pace);
  };
  const leave = async () => {
    const a = actor.current!, mine = ++turn.current;
    quiet();
    setHello(false);
    setTour(null);
    if (root.current!.dataset.stage === "1") {
      if (!a.calm) await a.walkTo(innerWidth + 16, true, 1.5);
      if (mine !== turn.current) return;
      a.halt();
    }
    root.current!.dataset.stage = "0";
    setStage(false);
  };

  /* ---------- arriving ---------- */
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const a = (actor.current = new Actor(box.current!, canvas.current!, calm));
    const mine = ++turn.current;
    let bored: ReturnType<typeof setTimeout>, begin = 0;
    try { if (localStorage.getItem("maya-voice") === "off") { loud.current = false; setVoice(false); } } catch {}
    const scrolled = () => { if (begin && Math.abs(scrollY - begin) > 260 && mine === turn.current) leave(); };
    (async () => {
      const slow = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
      try { if (slow) throw 0; await a.ready(); } catch { if (mine === turn.current) setReady(true); return; }
      if (mine !== turn.current) return;
      setReady(true);
      // On a short phone she waits as the round button until the page's own main button is out of her way
      for (let y = scrollY; small(); y = scrollY) {
        const room = { left: 0, right: innerWidth, top: innerHeight - (innerWidth < 360 ? 250 : 205), bottom: innerHeight };
        const clear = !overlap(room, [...document.querySelectorAll("main .btn")].map((e) => e.getBoundingClientRect()));
        if (clear && !document.activeElement?.matches("input,select,textarea")) break;
        do { y = scrollY; await wait(450); } while (y !== scrollY);
        if (mine !== turn.current) return;
      }
      a.size = height();
      const came = await enter(spot(controls(), undefined, ground()), undefined, ground());
      if (!came || mine !== turn.current) return;
      begin = scrollY || 0.001;
      setHello(true);
      addEventListener("scroll", scrolled, { passive: true });
      await a.wave();
      if (mine === turn.current) bored = setTimeout(() => mine === turn.current && !root.current?.contains(document.activeElement) && leave(), 18000);
    })();
    const gone = () => document.hidden && quiet();
    document.addEventListener("visibilitychange", gone);
    return () => { turn.current++; clearTimeout(bored); a.halt(); hush(); stopEar.current?.(); removeEventListener("scroll", scrolled); document.removeEventListener("visibilitychange", gone); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Put the speech bubble where it hides the least
  const settle = useCallback(() => {
    const b = bubble.current, a = actor.current;
    if (!b || !a) return;
    const beside = small() && innerHeight >= 480;
    b.style.width = beside ? Math.min(312, innerWidth - a.width * 0.78 - 14) + "px" : "";
    const w = b.offsetWidth, h = b.offsetHeight, list = controls(), max = innerWidth - w - 10, floor = parseFloat(root.current!.style.getPropertyValue("--floor")) || 0;
    const above = { side: "top", left: Math.min(max, Math.max(10, a.x + a.width / 2 - w / 2)), bottom: a.size + 10 + floor };
    const tries = [["left", a.x - w + a.width * (small() ? 0.22 : 0.12)], ["right", a.x + a.width * (small() ? 0.78 : 0.88)]]
      .flatMap(([side, left]) => (small() ? [0.1] : [0.5, 0.36, 0.22, 0.08, 0.68]).map((k) => ({ side: side as string, left: left as number, bottom: Math.round(a.size * k) + floor })))
      .concat(small() ? [] : [above])
      .filter((t) => t.left >= 8 && t.left <= max + 2);
    let best = tries[0] ?? above, low = Infinity;
    tries.forEach((t, i) => {
      const top = innerHeight - t.bottom - h, n = overlap({ left: t.left, right: t.left + w, top, bottom: top + h }, list) + i * 90 + (top < 90 ? 1e6 : 0);
      if (n < low) [low, best] = [n, t];
    });
    b.style.left = best.left + "px";
    b.style.bottom = best.bottom + "px";
    b.dataset.side = best.side;
    b.style.setProperty("--tail", Math.max(22, Math.min(w - 22, a.x + a.width / 2 - best.left)) + "px");
  }, []);
  useLayoutEffect(settle, [hello, tour, settle]);

  // The round button steps aside when it would cover one of the page's own buttons
  useEffect(() => {
    if (stage || open || !ready) return;
    let t: ReturnType<typeof setTimeout>;
    const dodge = () => {
      const b = dock.current;
      if (!b) return;
      const w = b.offsetWidth, h = b.offsetHeight, list = controls(), right = innerWidth - EDGE;
      let best = 0, low = Infinity;
      [0, 74, 148, 222].forEach((up) => {
        const bottom = innerHeight - EDGE - up, n = overlap({ left: right - w, right, top: bottom - h, bottom }, list) + up;
        if (n < low) [low, best] = [n, up];
      });
      b.style.setProperty("--up", -best + "px");
    };
    const later = () => { clearTimeout(t); t = setTimeout(dodge, 130); };
    dodge();
    addEventListener("scroll", later, { passive: true });
    addEventListener("resize", later);
    return () => { clearTimeout(t); removeEventListener("scroll", later); removeEventListener("resize", later); };
  }, [stage, open, ready]);

  /* ---------- the tour ---------- */
  const visit = async (i: number) => {
    const a = actor.current!, mine = ++turn.current, stop = STOPS[i], el = document.querySelector<HTMLElement>(stop.at)!;
    quiet();
    setHello(false);
    setTour(null);
    setPaused(false);
    const page = el.getBoundingClientRect().top + scrollY;
    const y = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, stop.at === "#top" ? 0 : stop.at === "#steps" ? page + (el.offsetHeight - innerHeight) / 24 : page - 96));
    a.size = height();
    scrollTo({ top: y, behavior: a.calm ? "instant" : "smooth" });
    const right = innerWidth - a.width - EDGE, floor = ground(y);
    const arrive = enter(spot(controls(y), stop.at === "#contact" && !small() ? innerWidth * 0.42 : i % 2 ? right - innerWidth * (small() ? 1 : 0.3) : right, floor), undefined, floor, small() ? 1.8 : 1.5);
    for (let n = 0; n < 24 && Math.abs(scrollY - y) > 4; n++) await wait(80);
    if (!(await arrive) || mine !== turn.current) return;
    setTour(i);
    if (i === STOPS.length - 1) a.wave();
    say(stop.say, async (heard) => {
      if (!heard || i === STOPS.length - 1) return;
      await wait(1300);
      if (mine === turn.current) visit(i + 1);
    });
  };
  const hold = () => {
    if (paused) return visit(tour!);
    turn.current++;
    quiet();
    setPaused(true);
  };
  useEffect(() => { if (tour !== null) bubble.current?.focus({ preventScroll: true }); }, [tour]);

  /* ---------- the chat ---------- */
  const add = (line: Omit<Line, "id">) => setLines((l) => [...l, { ...line, id: ++ids.current }]);
  const tell = useCallback(async (r: Reply, pause = 480) => {
    setTyping(true);
    const mine = turn.current;
    await wait(pause);
    setTyping(false);
    add(r);
    if (mine === turn.current) say(r.text);
  }, [say]);

  const show = (first = true) => {
    const a = actor.current!;
    turn.current++;
    quiet();
    setHello(false);
    setTour(null);
    setOpen(true);
    if (first && !lines.length) tell({ text: FIRST(), options: START }, 250);
    const x = innerWidth - EDGE - PANEL - Math.round(height() * 0.6) + 6;
    if (innerWidth >= 1000 && innerHeight >= 480 && a.loaded) {
      const behind = innerWidth - EDGE - PANEL + 24; // she steps out from behind the window
      if (a.x > behind) a.place(behind);
      enter(x, behind, 0, 1.3);
    } else { a.halt(); root.current!.dataset.stage = "0"; setStage(false); }
  };
  const hide = async () => {
    stopEar.current?.();
    setOpen(false);
    back.current = true;
    await leave();
  };
  // After the chat closes, the keyboard returns to the button that opens it
  useEffect(() => { if (!stage && !open && back.current) { back.current = false; dock.current?.focus({ preventScroll: true }); } }, [stage, open]);
  useEffect(() => { if (open) (matchMedia("(pointer: fine)").matches ? field.current : panel.current)?.focus({ preventScroll: true }); }, [open]);
  // Show the newest message from its first line
  useEffect(() => { const l = log.current, line = l?.lastElementChild as HTMLElement | null; if (l && line) l.scrollTo({ top: Math.min(l.scrollHeight - l.clientHeight, line.offsetTop - l.offsetTop - 14), behavior: actor.current?.calm ? "instant" : "smooth" }); }, [lines, typing, open]);
  // Keep the window above the phone's keyboard
  useEffect(() => {
    const v = window.visualViewport;
    if (!open || !v) return;
    const fit = () => { const p = panel.current; if (!p) return; const under = Math.max(0, innerHeight - v.height - v.offsetTop); p.style.setProperty("--under", under + "px"); p.style.setProperty("--room", v.height + "px"); };
    fit();
    v.addEventListener("resize", fit);
    v.addEventListener("scroll", fit);
    return () => { v.removeEventListener("resize", fit); v.removeEventListener("scroll", fit); };
  }, [open]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key !== "Escape" || document.querySelector("dialog[open]")) return; if (open) hide(); else if (hello || tour !== null) leave(); };
    const size = () => { const a = actor.current; if (!a || !stage || open) return; a.size = height(); root.current!.style.setProperty("--tall", a.size + "px"); a.halt(); a.place(spot(controls(), undefined, ground())); a.stand(); settle(); };
    addEventListener("keydown", key);
    addEventListener("resize", size);
    return () => { removeEventListener("keydown", key); removeEventListener("resize", size); };
  });

  /* ---------- booking and break-even, one question at a time ---------- */
  const QUESTION = (f: Booking | Sums): Reply => {
    const chips = (names: string[]): Option[] => names.map((n) => ({ label: n, do: { ask: n } }));
    if (f.kind === "numbers")
      return { costs: { text: "What are your monthly costs? Add up rent, salaries and bills. For example: 2.5 lakh." }, price: { text: `Costs of ${rupees(f.costs ?? 0)} a month. What is the price of one sale?` }, unit: { text: "And what does that one sale cost you?" } }[f.at];
    return {
      name: { text: "The first call is free and takes 30 minutes. What is your name?" },
      business: { text: `Nice to meet you, ${f.name}. What is your business name and area? If it’s new, tell me the idea.`, options: chips(["Skip"]) },
      topic: { text: "Where are you starting from?", options: chips(TOPICS) },
      when: { text: "When would you like the call? The team will confirm the time with you.", options: chips(["Today", "Tomorrow", "This week", "Any time"]) },
    }[f.at];
  };
  const begin = (f: Booking | Sums) => { flow.current = f; tell(QUESTION(f)); };
  const book = (topic?: string) => begin({ kind: "book", at: "name", topic });

  const step = (said: string) => {
    const f = flow.current!;
    if (/^(cancel|stop|exit|never ?mind|not now|leave it)\b/i.test(said)) { flow.current = null; return tell({ text: "No problem, I’ve stopped. What else can I help with?", options: START }); }
    const asks = /\?\s*$|^(what|how|where|who|when|why|do you|can you|is|are)\b/i.test(said) && find(said);
    if (asks) return tell({ text: `${asks.text}\n\nNow, back to it. ${QUESTION(f).text}`, options: QUESTION(f).options });
    if (f.kind === "numbers") {
      const n = amount(said);
      if (n === null || (n === 0 && f.at !== "unit")) return tell({ text: "Please type a number, for example 2.5 lakh or 250000." });
      if (f.at === "costs") { f.costs = n; f.at = "price"; return tell(QUESTION(f)); }
      if (f.at === "price") { f.price = n; f.at = "unit"; return tell(QUESTION(f)); }
      flow.current = null;
      return tell({ text: breakEven(f.costs!, f.price!, n), options: [{ label: "Get my feasibility report", do: { go: "book", topic: "I want a feasibility report" } }, { label: "Try other numbers", do: { run: "numbers" } }, { label: "See the sliders", do: { go: "#numbers" } }] });
    }
    if (f.at === "name") {
      const name = said.replace(/^(hi|hello|hey)[,!\s]+/i, "").replace(/^(my name is|i am|i['’]m|this is|it['’]s|name is)\s+/i, "").replace(/[.!]+$/, "").trim().slice(0, 60);
      if (!/\p{L}{2}/u.test(name)) return tell({ text: "Sorry, I didn’t catch your name. Could you type it again?" });
      f.name = name === name.toLowerCase() ? name.replace(/(^|\s)\p{Ll}/gu, (c) => c.toUpperCase()) : name;
      f.at = "business";
    } else if (f.at === "business") { f.business = /^skip$/i.test(said) ? "" : said.slice(0, 160); f.at = f.topic ? "when" : "topic"; }
    else if (f.at === "topic") { f.topic = said.slice(0, 160); f.at = "when"; }
    else {
      flow.current = null;
      const note = [`Hello Arquette Digital, I am ${f.name}.`, f.business && `Business: ${f.business}`, f.topic, `Preferred time for the free call: ${said.slice(0, 80)}`, "Booked via Maya, the website assistant"].filter(Boolean).join("\n");
      return tell({ text: `Your message is ready, ${f.name}:\n\n${note}\n\nTap the button, then press send in WhatsApp. That books your request.`, options: [{ label: "Send on WhatsApp", do: { href: wa(note) } }, { label: "Start again", do: { run: "book" } }] });
    }
    tell(QUESTION(f));
  };

  const hear = (said: string) => {
    const q = said.trim();
    if (!q) return;
    quiet();
    add({ me: true, text: q });
    setText("");
    if (flow.current) return step(q);
    if (isBooking(q)) return book();
    if (isTour(q)) return tell({ text: "Come with me!" }, 200).then(() => wait(700)).then(() => { setOpen(false); visit(0); });
    tell(reply(q));
  };
  const act = (d: Do) => {
    if ("ask" in d) return hear(d.ask);
    if ("href" in d) return;
    flow.current = null;
    if ("go" in d) {
      if (d.go === "book") { add({ me: true, text: "Get my feasibility report" }); return book(d.topic); }
      const form = document.querySelector<HTMLFormElement>("[data-form]"), pick = form?.elements.namedItem("topic") as HTMLSelectElement | null;
      if (d.topic && pick) pick.value = d.topic;
      hide();
      return document.querySelector(d.go)?.scrollIntoView({ behavior: actor.current?.calm ? "instant" : "smooth" });
    }
    if (d.run === "tour") { setOpen(false); return visit(0); }
    if (d.run === "film") { setOpen(false); leave(); return document.querySelector<HTMLButtonElement>("[data-film]")?.click(); }
    if (!open) show(false);
    add({ me: true, text: d.run === "book" ? "Book a free call" : "Work out my break-even" });
    if (d.run === "book") book();
    else begin({ kind: "numbers", at: "costs" });
  };
  const sound = () => {
    const on = !voice;
    loud.current = on;
    setVoice(on);
    try { localStorage.setItem("maya-voice", on ? "on" : "off"); } catch {}
    if (!on) quiet();
  };
  const mic = () => {
    if (ear) return stopEar.current?.();
    quiet();
    setEar(true);
    let last = "", sent = false;
    stopEar.current = listen(
      (words, final) => { last = words; setText(words); if (final && !sent) { sent = true; hear(words); } },
      (problem) => {
        setEar(false);
        stopEar.current = null;
        if (sent || problem === "aborted") return;
        if (last) return hear(last);
        tell({ text: problem === "not-allowed" || problem === "service-not-allowed" ? "I can’t use the microphone. Please allow it in your browser, or type your question." : "I didn’t hear anything. Please try again, or type your question." }, 100);
      },
    );
  };

  const Choice = ({ o }: { o: Option }) =>
    "href" in o.do ? (
      <a className="my-chip" href={o.do.href} target={/^http/.test(o.do.href) ? "_blank" : undefined} rel="noopener">{o.label}</a>
    ) : (
      <button className="my-chip" type="button" onClick={() => act(o.do)}>{o.label}</button>
    );
  const Sound = () =>
    talks ? (
      <button className="my-icon" type="button" onClick={sound} aria-pressed={voice} aria-label="Maya’s voice" title={voice ? "Turn her voice off" : "Turn her voice on"}><Icon d={voice ? SOUND : MUTE} /></button>
    ) : null;
  const last = lines.length - 1;

  return (
    <div className="my" ref={root} data-stage="0">
      <div className="my-body" ref={box} hidden={!stage}>
        <canvas ref={canvas} aria-hidden="true" />
        {!open && <button type="button" onClick={() => show()} aria-label="Chat with Maya" />}
      </div>

      {hello && (
        <div className="my-bubble" ref={bubble} role="region" aria-label="Message from Maya">
          <div role="status"><b>{HELLO()}</b><p>{WELCOME}</p></div>
          <div className="my-row">
            <button className="btn" type="button" onClick={() => visit(0)}>Show me around</button>
            <button className="btn ink" type="button" onClick={() => show()}>Chat</button>
          </div>
          <button className="my-icon my-x" type="button" onClick={leave} aria-label="Close message"><Icon d={CLOSE} /></button>
        </div>
      )}

      {tour !== null && (
        <div className="my-bubble" ref={bubble} role="region" aria-label="Tour of the page" tabIndex={-1}>
          <div role="status"><b>{STOPS[tour].title}</b><p>{STOPS[tour].say}</p></div>
          {tour < STOPS.length - 1 ? (
            <div className="my-row">
              <button className="btn" type="button" onClick={() => visit(tour + 1)}>Next</button>
              {tour > 0 && <button className="btn ink" type="button" onClick={() => visit(tour - 1)}>Back</button>}
              <span className="my-count">{tour + 1} of {STOPS.length}</span>
              {talks && voice && <button className="my-icon" type="button" onClick={hold} aria-label={paused ? "Continue the tour" : "Pause the tour"}><Icon d={paused ? PLAY : PAUSE} fill={paused} /></button>}
              <Sound />
            </div>
          ) : (
            <div className="my-row">
              <button className="btn" type="button" onClick={() => act({ run: "book" })}>Book with Maya</button>
              <button className="btn ink" type="button" onClick={leave}>I’ll use the form</button>
            </div>
          )}
          <button className="my-icon my-x" type="button" onClick={leave} aria-label="End the tour"><Icon d={CLOSE} /></button>
        </div>
      )}

      {open && (
        <div className="my-panel" ref={panel} role="dialog" aria-label="Chat with Maya" tabIndex={-1}>
          <div className="my-top">
            <Face talking={talking} />
            <p><b>Maya</b><span>Virtual assistant</span></p>
            <Sound />
            <button className="my-icon" type="button" onClick={hide} aria-label="Close chat"><Icon d={CLOSE} /></button>
          </div>
          <div className="my-log" ref={log} role="log" aria-live="polite" tabIndex={0} aria-label="Conversation">
            {lines.map((l, i) => (
              <div key={l.id} className={l.me ? "my-line me" : "my-line"}>
                <p><span className="sr">{l.me ? "You: " : "Maya: "}</span>{l.text}</p>
                {i === last && !typing && l.options && <div className="my-chips">{l.options.map((o) => <Choice key={o.label} o={o} />)}</div>}
              </div>
            ))}
            {typing && <div className="my-line"><p className="my-dots" aria-label="Maya is typing"><i /><i /><i /></p></div>}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); hear(text); }}>
            <label className="sr" htmlFor="my-field">Your message</label>
            <input id="my-field" ref={field} value={text} onChange={(e) => setText(e.target.value)} placeholder={ear ? "Listening…" : "Type your question"} autoComplete="off" enterKeyHint="send" maxLength={300} />
            {hears && <button className="my-icon" type="button" onClick={mic} aria-pressed={ear} aria-label="Speak your question" title="Your browser turns your speech into text"><Icon d={MIC} /></button>}
            <button className="my-icon go" type="submit" aria-label="Send"><Icon d={SEND} /></button>
          </form>
          <small>Answers from this website. This chat isn’t saved.</small>
        </div>
      )}

      {ready && !stage && !open && (
        <button className="my-dock" ref={dock} type="button" onClick={() => show()} aria-label="Ask Maya, our virtual assistant"><Face talking={false} /><span>Ask Maya</span></button>
      )}
    </div>
  );
}
