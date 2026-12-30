// The 3D objects in the services section. Each one is built from the same set of blocks, in the order the services are listed.
type V3 = [number, number, number];
export type Tone = "white" | "orange" | "grey" | "dark";
export type Slot = { p: V3; s: V3; tone: Tone; /** which moving part it belongs to */ part?: string; /** its place in that part */ k?: number; /** turned to the side */ turn?: number };
/** Changes to a block at one moment: moved by, scaled by, and its colour. */
export type Pose = { x: number; y: number; z: number; grow: number; tone: Tone };
export type Shape = { slots: Slot[]; view: V3; move: (slot: Slot, t: number, pose: Pose) => void };

export const BLOCKS = 152;

const G = 0.94; // block size, leaving a thin gap
const put = (x: number, y: number, z: number, tone: Tone = "white", part?: string, k = 0, s: V3 = [G, G, G]): Slot => ({ p: [x, y, z], s, tone, part, k });
const bump = (t: number, at: number, length: number) => (t > at && t < at + length ? Math.sin(((t - at) / length) * Math.PI) : 0);
const step = (t: number, from: number, to: number) => {
  const u = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return u * u * (3 - 2 * u);
};
/** Centres the object and scales it to fit the panel. */
const fit = (slots: Slot[], size: number, centre: V3): Slot[] =>
  slots.map((b) => ({ ...b, p: b.p.map((v, i) => (v - centre[i]) * size) as V3, s: b.s.map((v) => v * size) as V3 }));

/** 1. Launch: a rocket that lifts off. */
function rocket(): Shape {
  const b: Slot[] = [];
  const disc = (y: number, r: number, tone: Tone, part = "ship") => {
    for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) <= r) b.push(put(x, y, z, tone, part, y));
  };
  disc(9, 0, "orange");
  disc(8, 1, "orange");
  for (let y = 2; y <= 7; y++) disc(y, 1.5, "white");
  disc(1, 1, "grey");
  b.forEach((s) => { if (s.p[1] === 6 && s.p[2] === 1 && s.p[0] === 0) s.tone = "dark"; if (s.p[1] === 6 && s.p[0] === 1 && s.p[2] === 0) s.tone = "dark"; });
  for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    b.push(put(x * 2, 3, z * 2, "orange", "ship"), put(x * 2, 2, z * 2, "orange", "ship"), put(x * 3, 2, z * 3, "orange", "ship"), put(x * 3, 1, z * 3, "orange", "ship"));
  }
  disc(0, 1, "orange", "fire");
  disc(-1, 0, "orange", "fire");
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4, r = 1.6 + (i % 6) * 0.5;
    b.push(put(Math.cos(a) * r, -2, Math.sin(a) * r, "grey", "smoke", i, [0.8, 0.8, 0.8]));
  }
  return {
    slots: fit(b, 0.72, [0, 3.4, 0]), view: [0.2, 0.66, -0.2],
    move: ({ part, k = 0 }, t, pose) => {
      const lift = step(t, 0.5, 2.4) * (1 - step(t, 3.6, 5));
      if (part === "smoke") {
        const puff = step(t, 0.2, 1.4) * (1 - step(t, 2.6, 4.4));
        const a = k * 2.4;
        pose.x = Math.cos(a) * puff * 1.1;
        pose.z = Math.sin(a) * puff * 1.1;
        pose.grow = 0.55 + puff * 0.8;
        return;
      }
      pose.y = lift * 0.75 + Math.sin(t * 26) * 0.03 * (lift > 0 && lift < 1 ? 1 : 0);
      if (part === "fire") {
        pose.grow = 0.75 + lift * 0.5 + Math.sin(t * 19 + k * 2) * 0.22;
        pose.y -= lift * 0.25;
      }
    },
  };
}

/** 2. Branding and websites: a web page, and a cursor that presses its button. */
function page(): Shape {
  const b: Slot[] = [];
  for (let x = 0; x < 11; x++) b.push(put(x, 9, 0.3, x < 3 ? (x === 0 ? "orange" : "white") : "grey", "bar", x));
  for (let y = 0; y < 9; y++) for (let x = 0; x < 11; x++) b.push(put(x, y, 0, "white", "sheet", x - y, [G, G, 0.3]));
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const hill = y <= [1, 2, 1, 0][x];
    b.push(put(6 + x, 4 + y, 0.55, hill ? "orange" : "grey", "photo", x + y, [G, G, 0.7]));
  }
  [[7, 4], [6, 3]].forEach(([y, n], r) => { for (let x = 0; x < n; x++) b.push(put(1 + x, y, 0.45, "dark", "words", r * 4 + x, [0.96, 0.5, 0.5])); });
  for (let x = 0; x < 3; x++) b.push(put(1 + x, 4, 0.6, "orange", "button", x, [1, 0.9, 0.8]));
  for (let x = 0; x < 9; x++) b.push(put(1 + x, 2, 0.4, "grey", "words", 8 + x, [0.96, 0.4, 0.4]));
  // the cursor
  b.push(put(3.6, 3.7, 1.9, "dark", "cursor", 0, [0.5, 0.5, 0.5]), put(3.6, 3.2, 1.9, "dark", "cursor", 1, [0.5, 0.5, 0.5]), put(4.1, 3.2, 1.9, "dark", "cursor", 2, [0.5, 0.5, 0.5]), put(3.6, 2.7, 1.9, "dark", "cursor", 3, [0.5, 0.5, 0.5]), put(4.1, 2.7, 1.9, "dark", "cursor", 4, [0.5, 0.5, 0.5]), put(4.6, 2.7, 1.9, "dark", "cursor", 5, [0.5, 0.5, 0.5]));
  return {
    slots: fit(b, 0.76, [5, 4.5, 0]), view: [0.12, 0.46, 0],
    move: ({ part, k = 0 }, t, pose) => {
      const click = bump(t, 2.2, 0.5) + bump(t, 3.7, 0.5);
      if (part === "cursor") {
        const away = 1 - step(t, 0.7, 2);
        pose.x = away * 2.6;
        pose.y = -away * 1.6;
        pose.z = 0.3 - click * 0.5;
      }
      if (part === "button") pose.z = -click * 0.3;
      if (part === "photo") pose.z = bump(t, 2.5 + k * 0.08, 0.9) * 0.9 + bump(t, 4 + k * 0.08, 0.9) * 0.6;
      if (part === "words") pose.grow = step(t, 0.3 + k * 0.05, 0.7 + k * 0.05);
    },
  };
}

/** 3. Digital marketing: a megaphone that calls out. */
function megaphone(): Shape {
  const b: Slot[] = [];
  const ring = (x: number, n: number, tone: Tone) => {
    const h = (n - 1) / 2;
    for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) {
      const edge = y === 0 || z === 0 || y === n - 1 || z === n - 1;
      const corner = n > 3 && (y === 0 || y === n - 1) && (z === 0 || z === n - 1);
      if (edge && !corner) b.push(put(x, y - h, z - h, tone, "horn", x));
    }
  };
  ring(-4, 2, "grey");
  ring(-3, 2, "orange");
  ring(-2, 2, "white");
  ring(-1, 3, "white");
  ring(0, 4, "white");
  ring(1, 5, "white");
  ring(2, 6, "orange");
  b.push(put(-2.5, -1.6, 0, "grey", "horn"), put(-2.5, -2.5, 0, "grey", "horn"), put(-2.2, -3.4, 0, "grey", "horn"));
  [[4.2, 1.6, 5], [5.9, 2.7, 7], [7.6, 3.8, 9]].forEach(([x, r, n], w) => {
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - 0.5) * 1.75;
      b.push(put(x - r + Math.cos(a) * r, Math.sin(a) * r, 0, "orange", "wave", w, [0.62, 0.62, 0.62]));
    }
  });
  return {
    slots: fit(b, 0.74, [1.2, -0.1, 0]), view: [0.16, 0.42, 0.3],
    move: ({ part, k = 0 }, t, pose) => {
      const beat = t % 1.25;
      if (part === "horn") pose.x = -bump(beat, 0, 0.3) * 0.28;
      if (part === "wave") {
        const now = bump(beat, 0.08 + k * 0.2, 0.55);
        pose.grow = 0.5 + now * 0.95;
        pose.x = now * 0.45;
        pose.tone = now > 0.25 ? "orange" : "white";
      }
    },
  };
}

/** 4. Market research: a pin that finds the right spot in the city. */
function city(): Shape {
  const heights = [1, 2.2, 1.4, 3, 1.6, 1, 2, 1.2, 3.4, 1.8, 2.6, 1.4, 1.4, 2.8, 0.4, 0.4, 1.6, 2.4, 3.2, 1.4, 0.4, 0.4, 2.8, 1.2, 1.2, 2.4, 1.6, 2, 1.2, 3, 1, 1.4, 3, 1.4, 2.2, 1];
  const b = heights.map((h, i) => {
    const x = (i % 6) - 2.5, z = Math.floor(i / 6) - 2.5;
    return put(x * 1.7, h * 0.75, z * 1.7, h < 1 ? "grey" : "white", h < 1 ? "spot" : "house", Math.hypot(x, z), [1.42, h * 1.5, 1.42]);
  });
  // A flat map pin with a hole in it, turned towards the visitor.
  ["  ooo  ", " ooooo ", "oo   oo", "oo   oo", "oo   oo", " ooooo ", "  ooo  ", "  ooo  ", "   o   ", "   o   "].forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === "o") b.push({ ...put((x - 3) * 0.72, 7.9 - y * 0.72, 0, "orange", "pin", y, [0.7, 0.7, 1.7]), turn: 0.72 });
    }),
  );
  return {
    slots: fit(b.map((s) => (s.turn ? { ...s, p: [s.p[0] * Math.cos(s.turn), s.p[1], -s.p[0] * Math.sin(s.turn)] as V3 } : s)), 0.64, [0, 3.3, 0]), view: [0.42, -0.72, 0],
    move: ({ part, k = 0 }, t, pose) => {
      // The pin looks at three places before it lands in the middle.
      const go = (a: number, z: number) => step(t, a, a + 0.6) * (1 - step(t, z, z + 0.6));
      const left = 1 - step(t, 1.1, 1.7), right = go(1.1, 2.2);
      if (part === "pin") {
        pose.x = -left * 2.2 + right * 1.6;
        pose.z = -left * 1.2 + right * 2;
        pose.y = 0.9 * (1 - step(t, 2.8, 3.2)) + bump(t, 1.1, 0.6) * 0.3 + bump(t, 2.2, 0.6) * 0.3;
      }
      if (part === "house") pose.y = bump(t, 3.1 + k * 0.17, 0.6) * 0.7;
      if (part === "spot" && t > 3.1) pose.tone = "orange";
    },
  };
}

/** 5. AI automation: a robot that wakes up, looks round and answers. */
function robot(): Shape {
  const b: Slot[] = [];
  const face = (x: number, y: number): [Tone, string] => {
    if (y >= 3 && y <= 4 && (x === 2 || x === 6)) return ["orange", "eye"];
    if (y === 1 && x >= 3 && x <= 5) return ["orange", "mouth"];
    return x >= 1 && x <= 7 && y >= 1 && y <= 5 ? ["dark", "screen"] : ["white", "head"];
  };
  for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) {
    if ((y === 0 || y === 6) && (x === 0 || x === 8)) continue;
    const [tone, part] = face(x, y);
    b.push(put(x, y, part === "screen" ? 1.75 : 2, tone, part, x));
  }
  for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) {
    const rim = y === 0 || y === 6 || x === 0 || x === 8;
    if (rim && !((y === 0 || y === 6) && (x === 0 || x === 8))) b.push(put(x, y, 0, "white", "head", x, [G, G, 2.9]));
  }
  for (const x of [-1, 9]) b.push(put(x, 3, 0.3, "orange", "ear", x, [0.9, 1.9, 1.9]));
  b.push(put(4, 7, 0, "grey", "head"), put(4, 8, 0, "grey", "head"), put(4, 9.1, 0, "orange", "bulb", 0, [1.3, 1.3, 1.3]));
  b.push(put(4, -1, 0, "grey", "neck", 0, [2.6, 0.9, 2]));
  for (let x = 0; x < 7; x++) b.push(put(1 + x, -2, 0, "white", "body", x, [G, G, 2.9]));
  for (let i = 0; i < 3; i++) b.push(put(10.4 + i * 1.1, 7.6, 1, "white", "dots", i, [0.8, 0.8, 0.8]));
  return {
    slots: fit(b, 0.68, [4.6, 3.3, 0]), view: [0.1, 0.42, 0],
    move: ({ part, k = 0, p }, t, pose) => {
      const awake = t > 0.7;
      const blink = bump(t, 1.9, 0.22) + bump(t, 3.7, 0.22) > 0.3;
      if (part === "eye") pose.tone = awake && !blink ? "orange" : "dark";
      if (part === "mouth") pose.tone = awake && (t > 3.9 || Math.sin(t * 13 + k) > -0.3) ? "orange" : "dark";
      if (part === "bulb") pose.grow = 1 + Math.max(0, Math.sin(t * 5)) * 0.3;
      if (part === "dots") {
        pose.y = bump((t + 1.2 - k * 0.16) % 1.2, 0, 0.5) * 0.7;
        pose.grow = step(t, 1.1 + k * 0.15, 1.4 + k * 0.15);
      }
      if (part !== "dots" && part !== "body" && part !== "neck") {
        const nod = Math.sin(t * 2.6) * 0.1; // tilts the head from side to side
        pose.x = -p[1] * nod;
        pose.y = p[0] * nod;
      }
    },
  };
}

/** 6. Audits, hiring and investors: a checklist that gets ticked off. */
function checklist(): Shape {
  const b: Slot[] = [];
  for (let y = 0; y < 11; y++) for (let x = 0; x < 9; x++) b.push(put(x, y, 0, "white", "board", 0, [G, G, 0.5]));
  for (let x = 3; x < 6; x++) b.push(put(x, 10.9, 0.5, "grey", "clip", 0, [1, 1.3, 1]));
  [8, 5, 2].forEach((y, r) => {
    b.push(put(1.5, y, 0.7, "orange", "box", r, [2.3, 2.3, 0.8]));
    for (const [x, h] of [[0.85, 0.05], [1.15, -0.25], [1.45, -0.55], [1.75, -0.2], [2, 0.15], [2.25, 0.5]]) b.push(put(x, y + h, 1.25, "white", "tick", r, [0.42, 0.42, 0.4]));
    for (let x = 0; x < [4, 3, 4][r]; x++) b.push(put(4 + x, y + 0.35, 0.55, "dark", "line", r, [1, 0.55, 0.5]));
    for (let x = 0; x < 2; x++) b.push(put(4 + x, y - 0.55, 0.5, "grey", "line", r, [1, 0.4, 0.4]));
  });
  return {
    slots: fit(b, 0.72, [4, 5.3, 0]), view: [0.14, 0.5, -0.04],
    move: ({ part, k = 0 }, t, pose) => {
      const at = 0.8 + k * 1;
      const hit = bump(t, at, 0.5);
      if (part === "box") {
        pose.tone = t > at ? "orange" : "grey";
        pose.z = hit * 0.7;
      }
      if (part === "tick") {
        pose.grow = step(t, at + 0.1, at + 0.35);
        pose.z = hit * 1.1;
      }
      if (part === "line") pose.z = hit * 0.45;
      if (part === "board" || part === "clip") pose.z = 0;
    },
  };
}

/** Every object uses exactly the same number of blocks: the ones it does not need shrink away inside it. */
export const shapes = (): Shape[] =>
  [rocket(), page(), megaphone(), city(), robot(), checklist()].map((shape) => {
    if (shape.slots.length > BLOCKS) throw new Error(`Too many blocks: ${shape.slots.length}`);
    const spare = Array.from({ length: BLOCKS - shape.slots.length }, (_, i): Slot => ({ p: [...shape.slots[i % shape.slots.length].p], s: [0, 0, 0], tone: "white" }));
    return { ...shape, slots: [...shape.slots, ...spare] };
  });
