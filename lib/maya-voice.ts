// Maya's voice and ears. Her lines are recorded (public/voice/maya). A line without a recording is read by the
// visitor's own browser. Nothing they say or type is sent to our server.
import { clip, spoken } from "@/lib/maya";
import recorded from "@/lib/maya-clips.json";

const WOMEN = /neerja|heera|veena|aashi|ananya|raveena|aditi|kavya|swara|isha|female|samantha|zira|sonia|libby|jenny|aria|google uk english female|karen|moira|tessa|serena/i;
const MEN = /ravi|prabhat|rishi|aarav|kunal|madhur|\bmale|david|mark|daniel|george|ryan|james|guy/i;
const pick = () => {
  const all = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
  const score = (v: SpeechSynthesisVoice) => (/en[-_]in/i.test(v.lang) ? 4 : /en[-_]gb/i.test(v.lang) ? 1 : 0) + (WOMEN.test(v.name) ? 5 : 0) - (MEN.test(v.name) ? 6 : 0) + (/natural|online|google/i.test(v.name) ? 1 : 0);
  return all.sort((a, b) => score(b) - score(a))[0];
};
const synth = () => typeof speechSynthesis !== "undefined" && typeof SpeechSynthesisUtterance !== "undefined";
export const canSpeak = () => typeof Audio !== "undefined";

let turn = 0, player: HTMLAudioElement | null = null, playing = false, opened = false;
const voice = () => (player ??= Object.assign(new Audio(), { preload: "auto" }));
/** Phones only play sound that starts with a tap, so the first tap plays a moment of silence. */
export function unlock() {
  if (opened || playing) return;
  opened = true;
  const a = voice();
  a.src = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==";
  a.play().catch(() => (opened = false));
}
export const speaking = () => playing || (synth() && speechSynthesis.speaking);
export function hush() {
  turn++;
  playing = false;
  if (player) { player.onended = player.onerror = player.onplaying = null; player.pause(); }
  if (synth()) speechSynthesis.cancel();
}

/** Speaks one or more lines. `end(true)` means she was really heard. */
export function speak(words: string | string[], start: () => void, end: (heard: boolean) => void) {
  hush();
  const mine = turn, lines = [words].flat();
  let heard = false, i = 0;
  const began = () => { if (mine === turn && !heard) { heard = true; start(); } };
  const next = () => {
    if (mine !== turn) return;
    if (i >= lines.length) return end(heard);
    const line = lines[i++], file = clip(line);
    if ((recorded as string[]).includes(file)) play(file, () => read(line)); else read(line);
  };
  const play = (file: string, otherwise: () => void) => {
    const a = voice();
    let over = false;
    const stop = (then: () => void) => { if (over || mine !== turn) return; over = true; playing = false; clearTimeout(slow); then(); };
    const slow = setTimeout(() => stop(otherwise), 7000); // the recording never arrived
    a.onplaying = () => { clearTimeout(slow); playing = true; began(); };
    a.onended = () => stop(next);
    a.onerror = () => stop(otherwise);
    a.src = `/voice/maya/${file}.mp3`;
    // Before the first click browsers refuse all sound
    a.play().catch((e) => stop(e?.name === "NotAllowedError" ? () => { turn++; end(heard); } : otherwise));
  };
  // The browser's own voice, sentence by sentence (long texts are cut off in Chrome)
  const read = (line: string) => {
    if (!synth()) return next();
    const parts = spoken(line).match(/[^.!?]+[.!?]*/g)?.map((p) => p.trim()).filter(Boolean) ?? [];
    let n = 0;
    const part = () => {
      if (mine !== turn) return;
      if (n >= parts.length) return next();
      const u = new SpeechSynthesisUtterance(parts[n++]), v = pick();
      if (v) u.voice = v;
      u.lang = v?.lang ?? "en-IN";
      u.rate = 1.03;
      u.pitch = 1.08;
      // Some devices have no voice and never answer: give up after a moment.
      const stuck = setTimeout(() => { if (mine === turn && !speechSynthesis.speaking) { turn++; end(heard); } }, 2500);
      u.onstart = () => { clearTimeout(stuck); began(); };
      u.onend = () => { clearTimeout(stuck); part(); };
      u.onerror = () => { clearTimeout(stuck); if (mine === turn) { turn++; end(heard); } };
      speechSynthesis.speak(u);
    };
    part();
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
