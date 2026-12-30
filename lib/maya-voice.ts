// Maya's voice and ears. Both come from the visitor's own browser, so nothing is sent to our server.
import { spoken } from "@/lib/maya";

const WOMEN = /neerja|heera|veena|aashi|ananya|raveena|aditi|kavya|swara|isha|female|samantha|zira|sonia|libby|jenny|aria|google uk english female|karen|moira|tessa|serena/i;
const MEN = /ravi|prabhat|rishi|aarav|kunal|madhur|\bmale|david|mark|daniel|george|ryan|james|guy/i;
const pick = () => {
  const all = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
  const score = (v: SpeechSynthesisVoice) => (/en[-_]in/i.test(v.lang) ? 4 : /en[-_]gb/i.test(v.lang) ? 1 : 0) + (WOMEN.test(v.name) ? 5 : 0) - (MEN.test(v.name) ? 6 : 0) + (/natural|online|google/i.test(v.name) ? 1 : 0);
  return all.sort((a, b) => score(b) - score(a))[0];
};
export const canSpeak = () => typeof speechSynthesis !== "undefined" && typeof SpeechSynthesisUtterance !== "undefined";

let turn = 0;
export function hush() {
  turn++;
  if (canSpeak()) speechSynthesis.cancel();
}
/** Speaks sentence by sentence (long texts are cut off in Chrome). `end(true)` means she really spoke. */
export function speak(text: string, start: () => void, end: (heard: boolean) => void) {
  hush();
  if (!canSpeak()) return end(false);
  const mine = turn, parts = spoken(text).match(/[^.!?]+[.!?]*/g)?.map((p) => p.trim()).filter(Boolean) ?? [];
  let heard = false, i = 0;
  const next = () => {
    if (mine !== turn) return;
    if (i >= parts.length) return end(heard);
    const u = new SpeechSynthesisUtterance(parts[i++]), v = pick();
    if (v) u.voice = v;
    u.lang = v?.lang ?? "en-IN";
    u.rate = 1.03;
    u.pitch = 1.08;
    // Some devices have no voice and never answer: give up after a moment.
    const stuck = setTimeout(() => { if (mine === turn && !speechSynthesis.speaking) { turn++; end(heard); } }, 2500);
    u.onstart = () => { clearTimeout(stuck); if (mine === turn && !heard) { heard = true; start(); } };
    u.onend = () => { clearTimeout(stuck); next(); };
    u.onerror = () => { clearTimeout(stuck); if (mine === turn) { turn++; end(heard); } };
    speechSynthesis.speak(u);
  };
  next();
}

type Ear = { lang: string; interimResults: boolean; start(): void; abort(): void; onresult: (e: { results: { 0: { transcript: string }; isFinal: boolean }[] }) => void; onend: () => void; onerror: (e: { error: string }) => void };
const Ears = () => { const w = window as unknown as Record<string, new () => Ear>; return w.SpeechRecognition ?? w.webkitSpeechRecognition; };
export const canListen = () => typeof window !== "undefined" && !!Ears();
/** Listens for one question. Returns a function that stops listening. */
export function listen(words: (text: string, final: boolean) => void, end: (problem?: string) => void) {
  const ear = new (Ears())();
  let problem: string | undefined;
  ear.lang = "en-IN";
  ear.interimResults = true;
  ear.onresult = (e) => { const all = Array.from(e.results); words(all.map((r) => r[0].transcript).join(""), all[all.length - 1].isFinal); };
  ear.onerror = (e) => { problem = e.error; };
  ear.onend = () => end(problem);
  ear.start();
  return () => ear.abort();
}
