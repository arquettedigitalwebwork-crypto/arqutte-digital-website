// All scroll motion on the home page: the 3D letter A, the 12 steps, the break-even chart, the services,
// the client shelf, the plan and the industries. initMotion() starts it and returns a clean-up function.
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const N = 12;

/* ---------- Rolling digits ---------- */
const FIRE = [[227, 20, 27], [255, 91, 30], [255, 159, 28]];
const hue = (t) => {
  const k = clamp(t) * 2, i = Math.min(1, Math.floor(k));
  return `rgb(${FIRE[i].map((v, j) => Math.round(mix(v, FIRE[i + 1][j], k - i)))})`;
};
function measure(el) {
  const c = document.createElement("canvas").getContext("2d"), f = getComputedStyle(el);
  c.font = `${f.fontWeight} 100px ${f.fontFamily}`;
  return Object.fromEntries([..."0123456789,Nevr"].map((g) => [g, c.measureText(g).width / 100 - 0.045]));
}
// `across` spreads the red-to-orange colour over the whole number instead of each digit.
function roller(el, across) {
  let widths = null, shape = "";
  el.classList.add("roll");
  // `fast`: the number simply changes (a slider is being dragged). Otherwise its digits roll.
  return (str, fast) => {
    widths ??= measure(el);
    el.classList.toggle("fast", !!fast);
    const sh = str.replace(/\d/g, "0");
    if (sh !== shape) {
      const old = shape;
      shape = sh;
      el.replaceChildren(
        ...[...str].map((g, i) => {
          const cell = document.createElement("span"), strip = document.createElement("span");
          strip.innerHTML = [...(/\d/.test(g) ? "0123456789" : g)].map((d) => `<i>${d}</i>`).join("");
          if (across) cell.style.setProperty("--g", `linear-gradient(90deg,${hue(i / str.length)},${hue((i + 1) / str.length)})`);
          if (old && !fast) {
            strip.classList.add("in");
            strip.style.setProperty("--i", i);
          }
          cell.append(strip);
          return cell;
        }),
      );
    }
    [...el.children].forEach((cell, i) => {
      if (fast) cell.firstChild.classList.remove("in");
      cell.style.width = (widths[str[i]] ?? 0.6) + "em";
      if (/\d/.test(str[i])) cell.firstChild.style.translate = `0 ${-str[i]}em`;
    });
  };
}

// The step number: one strip for the last digit, and a "1" that opens in front of it from 10 on. It is never blank.
function stepRoller(el) {
  let widths = null;
  el.classList.add("roll", "step");
  el.innerHTML = `<span><i>1</i></span><span><span>${[..."0123456789012"].map((d) => `<i>${d}</i>`).join("")}</span></span>`;
  const [ten, unit] = el.children;
  return (n) => {
    widths ??= measure(el);
    ten.style.width = (n > 9 ? widths[1] : 0) + "em";
    ten.style.opacity = n > 9 ? 1 : 0;
    unit.style.width = widths[n % 10] + "em";
    unit.firstChild.style.translate = `0 ${-n}em`;
  };
}

export function initMotion() {
  const root = document.documentElement, ac = new AbortController();
  const on = (el, ev, fn, o = {}) => el.addEventListener(ev, fn, { ...o, signal: ac.signal });
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), wide = matchMedia("(min-width: 941px)"), row4 = matchMedia("(min-width: 1101px)");
  let stopped = false, dirty = true;
  root.classList.add("motion");

  /* ---------- Menu: the section on screen is underlined ---------- */
  const links = $$(".nav nav a").map((a) => ({ a, s: $(a.getAttribute("href")) }));
  const spy = (vh) => {
    let hit = null;
    for (const { a, s } of links) {
      const r = s.getBoundingClientRect();
      if (r.top < vh * 0.45 && r.bottom > vh * 0.45) hit = a;
    }
    links.forEach(({ a }) => (a === hit ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  };

  /* ---------- Break-even calculator ---------- */
  const planner = $("[data-planner]"), sliders = ["cost", "price", "unit"].map((i) => $("#" + i)), chart = $("[data-chart]");
  const inr = new Intl.NumberFormat("en-IN"), roll = roller($("[data-roll]", planner), true);
  const goal = {}, now3 = {};
  let drawing = true, lastInput = -1e3, down = false, dragging = false;
  const nice = (v) => {
    for (let p = 1; ; p *= 10) for (const m of [1, 2, 4, 6, 8]) if (m * p >= v) return m * p;
  };
  function calc() {
    const [cost, price, unit] = sliders.map((s) => {
      s.style.setProperty("--p", ((s.value - s.min) / (s.max - s.min)) * 100 + "%");
      $(`[data-o=${s.id}]`).textContent = "₹" + inr.format(s.value);
      return +s.value;
    });
    const now = performance.now(), fast = dragging || now - lastInput < 260; // while dragging, the number changes at once
    lastInput = now;
    const gain = price - unit, even = gain > 0 ? Math.ceil(cost / gain) : 0, text = even ? inr.format(even) : "Never";
    $("[data-count]").textContent = text;
    $(".count", planner).style.setProperty("--n", Math.max(1, text.length / 4.2));
    roll(text, fast);
    $("[data-note]").textContent = even
      ? `sales a month to break even. That is about ${inr.format(Math.ceil(even / 26))} a day over 26 days.`
      : "You lose money on each sale. Raise the price or cut the cost.";
    Object.assign(goal, { cost, price, unit, n: even ? nice(even * 1.28) : goal.n || 1000 });
    if (!now3.n) Object.assign(now3, goal);
    drawing = true;
  }
  function drawChart(dt) {
    if (!drawing) return;
    let moving = false;
    for (const k in goal) {
      now3[k] = calm.matches ? goal[k] : mix(now3[k], goal[k], 1 - Math.exp(-dt * 9));
      if (Math.abs(now3[k] - goal[k]) > Math.abs(goal[k]) * 1e-3 + 1e-3) moving = true;
      else now3[k] = goal[k];
    }
    drawing = moving;
    const w = chart.clientWidth - 72, h = chart.clientHeight - 30;
    if (w < 60 || h < 40) return;
    const { cost, price, unit, n } = now3, top = Math.max(price * n, cost + unit * n) * 1.05;
    const X = (s) => (s / n) * w, Y = (v) => h - (v / top) * h + 2;
    const even = price > unit ? cost / (price - unit) : Infinity, hit = even < n, bx = X(even), by = Y(even * price);
    const c0 = Y(cost), c1 = Y(cost + unit * n), i0 = Y(0), i1 = Y(price * n);
    let l1 = i1 + 5, l2 = c1 + 5; // the two names never sit on top of each other
    if (Math.abs(l1 - l2) < 22) {
      const mid = (l1 + l2) / 2, s = l1 < l2 ? -1 : 1;
      l1 = mid + s * 11;
      l2 = mid - s * 11;
    }
    chart.innerHTML = `<path d="M0 ${c0}L${hit ? `${bx} ${by}` : `${w} ${c1}L${w} ${i1}`}L0 ${i0}Z" fill="#e3141b" opacity=".22"/>${hit ? `<path d="M${bx} ${by}L${w} ${i1}V${c1}Z" fill="#ff5b1e" opacity=".42"/>` : ""}
      <path d="M0 ${h + 2}H${w}" stroke="#4a4642"/><path d="M0 ${c0}L${w} ${c1}" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M0 ${i0}L${w} ${i1}" stroke="#ff5b1e" stroke-width="4.5" stroke-linecap="round"/>
      <text x="${w + 12}" y="${l1}">Income</text><text x="${w + 12}" y="${l2}">Costs</text>
      ${hit ? `<path d="M${bx} ${by}V${h}" stroke="#fff" stroke-dasharray="3 7"/><circle cx="${bx}" cy="${by}" r="10" fill="#121110" stroke="#fff" stroke-width="5"/><text x="${bx}" y="${h + 24}" text-anchor="middle">Break-even</text>` : ""}
      ${!hit || bx > 80 ? `<text class="mute" x="0" y="${h + 24}">0</text>` : ""}${!hit || bx < w - 110 ? `<text class="mute" x="${w}" y="${h + 24}" text-anchor="end">${inr.format(Math.round(goal.n))}</text>` : ""}`;
  }
  sliders.forEach((s) => {
    on(s, "input", calc);
    on(s, "pointerdown", () => (down = true));
    on(s, "pointermove", () => (dragging = down));
  });
  ["pointerup", "pointercancel"].forEach((ev) => on(window, ev, () => (down = dragging = false)));
  const sized = new ResizeObserver(() => (drawing = dirty = true));
  sized.observe(chart);

  /* ---------- Services: before turns into after as you read; pictures slide over each other ---------- */
  const serv = $(".serv");
  const rows = $$("article", serv).map((row) => ({ row, box: $(".ba", row), slider: $("input", row), list: $("details", row), after: -1, held: false }));
  let live = -1;
  const wipe = (o, after) => {
    if (o.after === after) return;
    o.after = after;
    o.box.style.setProperty("--x", after + "%");
    if (!o.held) o.slider.value = after;
    o.row.classList.toggle("full", calm.matches || after > 70);
    o.row.classList.toggle("done", after > 99);
  };
  rows.forEach((o) => {
    on(o.slider, "input", () => {
      o.held = true;
      wipe(o, +o.slider.value);
    });
  });
  function services(vh) {
    const span = serv.getBoundingClientRect();
    if (live >= 0 && (span.top > vh * 1.5 || span.bottom < -vh)) return;
    const rs = rows.map((o) => (wide.matches ? o.list : o.box).getBoundingClientRect());
    let k = 0;
    rs.forEach((r, i) => {
      if (r.top < vh * 0.56) k = i;
    });
    if (k !== live) {
      live = k;
      rows.forEach((o, i) => {
        o.row.classList.toggle("on", i === k);
        o.row.classList.toggle("next", i > k);
        o.row.classList.toggle("past", i < k);
        if (i !== k) o.held = false;
      });
    }
    // Tied to the reading position, so nobody waits for a timer.
    rs.forEach((r, i) => {
      const o = rows[i], q = (vh * 0.56 - r.top) / r.height;
      if (!o.held) wipe(o, calm.matches ? 50 : Math.round(100 * (wide.matches ? smooth(0.05, 0.4, q) : smooth(-0.05, 0.5, q))));
    });
  }
  const fold = () => {
    rows.forEach((o) => (o.list.open = wide.matches)); // wide screens show every list, phones fold them
    live = -1;
    dirty = true;
  };
  on(wide, "change", fold);
  on(calm, "change", () => {
    rows.forEach((o) => (o.after = -1));
    dirty = drawing = true;
  });
  fold();
  serv.classList.add("live");

  /* ---------- Client work: 3D tilt, drag, progress ---------- */
  const shelf = $("[data-shelf]"), cards = $$("li", shelf), prev = $("[data-prev]"), next = $("[data-next]"), track = $("[data-track]");
  const hop = (d) => {
    const w = cards[1].offsetLeft - cards[0].offsetLeft;
    shelf.scrollTo({ left: Math.round(shelf.scrollLeft / w + d) * w, behavior: calm.matches ? "auto" : "smooth" });
  };
  const tilt = () => {
    const W = shelf.clientWidth, x = shelf.scrollLeft, end = shelf.scrollWidth - W;
    prev.disabled = x < 4;
    next.disabled = x > end - 4;
    track.style.setProperty("--w", clamp((x + W) / shelf.scrollWidth, 0.08, 1));
    cards.forEach((c) => {
      const at = ((c.offsetLeft - x + c.offsetWidth / 2) / W) * 2 - 1, d = calm.matches ? 0 : Math.sign(at) * smooth(0.5, 1.5, Math.abs(at));
      c.style.setProperty("--d", d.toFixed(3));
      c.style.setProperty("--e", Math.abs(d).toFixed(3));
    });
  };
  on(prev, "click", () => hop(-1));
  on(next, "click", () => hop(1));
  on(shelf, "scroll", tilt, { passive: true });
  on(shelf, "keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    hop(e.key === "ArrowLeft" ? -1 : 1);
  });
  let from = null, moved = 0;
  on(shelf, "pointerdown", (e) => {
    moved = 0;
    if (e.pointerType === "mouse" && e.button === 0) from = [e.clientX, shelf.scrollLeft];
  });
  on(window, "pointermove", (e) => {
    if (!from) return;
    moved = Math.max(moved, Math.abs(e.clientX - from[0]));
    if (moved > 5) {
      shelf.classList.add("drag");
      shelf.scrollLeft = from[1] - (e.clientX - from[0]);
    }
  });
  const drop = () => {
    if (!from) return;
    from = null;
    if (shelf.classList.contains("drag")) {
      hop(0);
      shelf.classList.remove("drag");
    }
  };
  on(window, "pointerup", drop);
  on(window, "pointercancel", drop);
  on(shelf, "click", (e) => moved > 5 && e.preventDefault(), { capture: true });
  on(shelf, "dragstart", (e) => e.preventDefault());

  /* ---------- Plan and industries fill with colour as they are read ---------- */
  const plan = $$(".start li"), trades = $$(".ind li");
  function reading(vh) {
    if (row4.matches) {
      const q = clamp((vh * 0.82 - plan[0].parentElement.getBoundingClientRect().top) / (vh * 0.5)) * 4;
      plan.forEach((l, i) => l.style.setProperty("--q", calm.matches ? 1 : clamp(q - i).toFixed(3)));
    } else plan.forEach((l, i) => l.style.setProperty("--q", calm.matches ? 1 : clamp((vh * 0.86 - l.getBoundingClientRect().top) / (vh * 0.3) - (innerWidth > 560 ? (i % 2) * 0.5 : 0)).toFixed(3)));
    const r = trades[0].parentElement.getBoundingClientRect(), k = calm.matches ? 99 : ((vh * 0.74 - r.top) / Math.max(r.height, vh * 0.3)) * trades.length;
    trades.forEach((l, i) => l.classList.toggle("lit", i < k));
  }

  /* ---------- 12 steps ---------- */
  const sec = $("[data-journey]"), stage = $(".pin", sec), items = $$(".tell li", sec), rail = $(".rail", sec), tabs = $$("button", rail), rollStep = stepRoller($("[data-num]", sec));
  let shown = -1, railAt = -1;
  const travel = () => sec.offsetHeight - innerHeight;
  const goStep = (i) => scrollTo({ top: sec.offsetTop + (clamp(i, 0, N - 1) / (N - 1)) * travel(), behavior: calm.matches ? "auto" : "smooth" });
  tabs.forEach((b, i) => on(b, "click", () => goStep(i)));
  let touch = null;
  on(stage, "touchstart", (e) => (touch = [e.touches[0].clientX, e.touches[0].clientY]), { passive: true });
  on(stage, "touchend", (e) => {
    if (!touch || e.target.closest(".rail")) return;
    const dx = e.changedTouches[0].clientX - touch[0], dy = e.changedTouches[0].clientY - touch[1];
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) goStep(shown + (dx < 0 ? 1 : -1));
  }, { passive: true });
  function showStep(k, at) {
    if (at !== railAt) {
      railAt = at;
      rail.style.setProperty("--at", at.toFixed(3));
      tabs.forEach((b, i) => b.classList.toggle("near", Math.abs(i - at) < 1)); // under the orange pill: always dark text
    }
    if (k === shown) return;
    shown = k;
    rollStep(k + 1);
    items.forEach((l, i) => l.classList.toggle("on", i === k));
    tabs.forEach((b, i) => {
      b.classList.toggle("done", i < k);
      if (i === k) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
    if (rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: tabs[k].offsetLeft - (rail.clientWidth - tabs[k].offsetWidth) / 2, behavior: calm.matches ? "auto" : "smooth" });
  }

  /* ---------- The letter A: one model, three canvases, each inside its own section ---------- */
  const seat = (name, box) => ({ c: $(`[data-gl=${name}]`), box: $(box), sig: "", drawn: false });
  const hero = seat("hero", "#a1"), steps = seat("steps", "#a2"), close = seat("night", "#a3"), night = $(".finale");
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 }, spin = { x: 0, v: 0 };
  on(window, "pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    ptr.x = (e.clientX / innerWidth) * 2 - 1;
    ptr.y = (e.clientY / innerHeight) * 2 - 1;
    if (calm.matches) return;
    serv.style.setProperty("--px", ptr.x.toFixed(2));
    serv.style.setProperty("--py", ptr.y.toFixed(2));
  }, { passive: true });
  // The A answers the choice in the hero with a turn.
  on(document, "arquette:turn", () => {
    if (!calm.matches) spin.v += 5.5;
  });

  let A = null, born = 0, lastY = -1, still = 0, heroBuild = 0, stepBuild = 0, lastBuild = 0, mirror = 0;
  const chase = (v, to, dt, k, max) => (Math.abs(to - v) < 0.002 ? to : v + clamp((to - v) * (1 - Math.exp(-dt * k)), -max * dt, max * dt));

  // Paints a canvas only when it is on screen and something about it changed.
  function draw(o, st) {
    if (!A) return;
    if (!st) {
      if (o.drawn) A.clear(o.c);
      o.drawn = false;
      o.sig = "";
      return;
    }
    const c = o.c.getBoundingClientRect(), b = o.box.getBoundingClientRect();
    const full = { w: Math.round(c.width), h: Math.round(c.height), box: { x: b.left - c.left, y: b.top - c.top, s: b.width }, dprMax: wide.matches ? 1.75 : 1.5, ...st };
    const sig = JSON.stringify(full, (_, v) => (typeof v === "number" ? +v.toFixed(3) : v));
    if (sig === o.sig) return;
    o.sig = sig;
    o.drawn = true;
    A.paint(o.c, full);
  }

  function letter(now, dt, vh) {
    const flat = calm.matches, ease = 1 - Math.exp(-dt * 5);
    ptr.sx = mix(ptr.sx, flat ? 0 : ptr.x, ease);
    ptr.sy = mix(ptr.sy, flat ? 0 : ptr.y, ease);
    spin.v += (-spin.x * 34 - spin.v * 5) * dt;
    spin.x += spin.v * dt;

    // Hero: builds on load, then lifts apart where it stands. It never crosses the logos or the next heading.
    const h = hero.box.getBoundingClientRect();
    if (h.bottom > 0 && h.top < vh) {
      const mid = h.top + h.height / 2, from = Math.min(vh * 0.52, mid + scrollY - 24), want = N * smooth(vh * 0.1, from, mid);
      const intro = clamp((now - born) / 1500);
      heroBuild = flat ? N : intro < 1 && scrollY < 40 ? N * (1 - (1 - intro) ** 2) : chase(heroBuild, want, dt, 12, 26);
      const solid = heroBuild > N - 0.02 && (intro >= 1 || flat);
      draw(hero, { build: heroBuild, solid, gap: solid ? 0 : Math.max(smooth(N, N - 1.2, heroBuild), intro < 1 ? 0.6 : 0), wire: 0, spread: intro < 1 ? 0.8 : 0.12, yaw: 0.42 + ptr.sx * 0.26 + spin.x, pitch: 0.13 - ptr.sy * 0.05 });
    } else draw(hero, null);

    // 12 steps: the outline is waiting; the first block lands as the section settles.
    const top = sec.getBoundingClientRect(), pinned = top.top <= 0;
    const pos = clamp(-top.top / travel()) * (N - 1), base = Math.floor(pos);
    // Rests on whole steps: a block never hangs in the air when scrolling stops.
    const rest = flat || still > 0.16, step = rest ? Math.round(pos) : base + smooth(0.2, 0.8, pos - base);
    const enter = smooth(0.55, 0.95, 1 - top.top / vh), goalStep = pinned ? 1 + step : flat ? 1 : rest ? Math.round(enter) : enter;
    stepBuild = flat ? goalStep : chase(stepBuild, goalStep, dt, 10, 16);
    showStep(clamp(Math.round(stepBuild - 1), 0, N - 1), clamp(stepBuild - 1, 0, N - 1));
    draw(steps, top.top < vh && top.bottom > 0 ? { build: stepBuild, yaw: mix(0.52, 0.2, clamp((stepBuild - 1) / (N - 1))) + ptr.sx * 0.12, pitch: 0.24 - ptr.sy * 0.05 } : null);

    // Closing banner
    const n = night.getBoundingClientRect();
    if (n.top < vh && n.bottom > 0) {
      const q = (vh - n.top) / Math.min(n.height, vh);
      night.style.setProperty("--v", clamp(q / 2).toFixed(3));
      lastBuild = flat ? N : chase(lastBuild, N * smooth(0.18, 0.72, q), dt, 10, 18);
      const whole = lastBuild > N - 0.02;
      mirror = flat ? 1 : chase(mirror, whole ? 1 : 0, dt, 5, 4);
      draw(close, { build: lastBuild, solid: whole, gap: 1 - smooth(N - 0.6, N, lastBuild), wire: 0.35 * (1 - mirror), yaw: 0.3 - 0.42 * smooth(0.3, 1.6, q) + ptr.sx * 0.16, pitch: 0.06 - ptr.sy * 0.03, dark: 1, mirror });
    } else {
      lastBuild = mirror = 0;
      draw(close, null);
    }
  }

  /* ---------- One loop drives everything ---------- */
  let then = performance.now(), frame = 0;
  const tick = (now) => {
    const dt = Math.min(0.05, (now - then) / 1000), vh = innerHeight;
    then = now;
    still = scrollY === lastY ? still + dt : 0;
    if (scrollY !== lastY || dirty) {
      lastY = scrollY;
      dirty = false;
      spy(vh);
      services(vh);
      reading(vh);
    }
    drawChart(dt);
    letter(now, dt, vh);
    frame = requestAnimationFrame(tick);
  };
  on(window, "resize", () => {
    dirty = true;
    tilt();
  });

  const flat = (why) => {
    A = null;
    root.classList.add("no-gl"); // shows the flat logo mark instead
    console.info("3D is not available here, showing the flat mark.", why?.message ?? "");
  };
  const load3D = async () => {
    try {
      const { createA } = await import("./arquette-a.js");
      if (stopped) return;
      A = createA();
      on(A.source, "webglcontextlost", () => !stopped && flat({ message: "context lost" }));
      born = performance.now();
    } catch (e) {
      if (!stopped) flat(e);
    }
  };

  // Digits are measured, so wait for the font; the 3D code waits until the page itself has loaded.
  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(() => {
    if (stopped) return;
    tilt();
    calc();
    frame = requestAnimationFrame(tick);
    if (document.readyState === "complete") load3D();
    else on(window, "load", load3D, { once: true });
  });

  return () => {
    stopped = true;
    ac.abort();
    cancelAnimationFrame(frame);
    sized.disconnect();
    A?.dispose();
    root.classList.remove("motion", "no-gl");
  };
}
