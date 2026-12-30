// The WhatsApp number for enquiries. The page's form and the assistant Maya both use it.
export const WHATSAPP = "918660086039";

// All page behaviour. Call initSite() once the page is on screen. It returns a clean-up function.
export function initSite(whatsapp = WHATSAPP) {
  const ac = new AbortController(),
    on = (el, ev, fn, o = {}) => el && el.addEventListener(ev, fn, { ...o, signal: ac.signal });
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" fill="#111"/></svg>',
    PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z" fill="#111"/></svg>';
  const face = (b, playing, what) => {
    b.innerHTML = playing ? PAUSE : PLAY;
    b.setAttribute("aria-label", (playing ? "Pause " : "Play ") + what);
  };

  // Looping clips: play only while visible, stop when the visitor pauses them
  const seen = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        const v = e.target;
        if (e.isIntersecting && !v.dataset.held) v.play().catch(() => {});
        else v.pause();
      }),
    { threshold: 0.15 },
  );
  $$("[data-pause]").forEach((b) => {
    const v = $("video", b.parentElement);
    v.muted = true;
    if (calm) {
      v.dataset.held = "1";
      v.removeAttribute("autoplay");
      v.pause();
      face(b, false, "video");
    }
    seen.observe(v);
    on(b, "click", () => {
      const play = !!v.dataset.held;
      if (play) {
        delete v.dataset.held;
        v.play();
      } else {
        v.dataset.held = "1";
        v.pause();
      }
      face(b, play, "video");
    });
  });
  const belt = $("[data-belt]"),
    bb = $("[data-pause-belt]");
  on(bb, "click", () => face(bb, !belt.classList.toggle("off"), "logos"));

  // Film with sound
  const box = $("[data-filmbox]"),
    film = $("[data-filmvideo]");
  $$("[data-film]").forEach((b) =>
    on(b, "click", () => {
      box.showModal();
      film.currentTime = 0;
      film.play().catch(() => {});
    }),
  );
  on($("[data-close]"), "click", () => box.close());
  on(box, "click", (e) => e.target === box && box.close());
  on(box, "close", () => film.pause());

  // Three starting points
  const WAYS = {
    "I have an idea": ["Test it before you leave your job or sign a lease.", "Test my idea"],
    "I have money to invest": ["Compare options on cost, risk and break-even.", "Compare options"],
    "I have a business": ["Find out what is stopping it from growing.", "Audit my business"],
  };
  const go = $("[data-go]"),
    way = (v) => {
      $("[data-say]").textContent = WAYS[v][0];
      $("span", go).textContent = WAYS[v][1];
      go.dataset.topic = v;
    };
  $$("[name=start]").forEach((r) => {
    on(r, "change", () => way(r.value));
    if (r.checked) way(r.value);
  });

  // Buttons that fill in the form
  const form = $("[data-form]");
  $$("[data-topic]").forEach((a) =>
    on(a, "click", () => {
      form.topic.value = a.dataset.topic;
    }),
  );
  $$("[data-step]").forEach((a) =>
    on(a, "click", () => {
      form.more.value = "I need help with: " + a.dataset.step;
    }),
  );
  on(form, "submit", (e) => {
    e.preventDefault();
    const v = (k) => form.elements.namedItem(k).value.trim(),
      t = ["Hello Arquette Digital, I am " + v("name") + ".", v("business") && "Business: " + v("business"), v("topic"), v("more")]
        .filter(Boolean)
        .join("\n");
    window.open("https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(t), "_blank", "noopener");
  });

  // 12 steps
  const j = $("[data-journey]"),
    art = $$(".build img", j),
    li = $$(".tell li", j),
    rail = $$(".rail button", j);
  let cur = -1,
    tick = false;
  const show = (i) => {
    if (i === cur) return;
    cur = i;
    art.forEach((e, k) => e.classList.toggle("on", k === i));
    li.forEach((e, k) => e.classList.toggle("on", k === i));
    rail.forEach((e, k) => {
      e.classList.toggle("done", k < i);
      if (k === i) e.setAttribute("aria-current", "step");
      else e.removeAttribute("aria-current");
    });
  };
  // The drawings in the service cards play each time they scroll into view.
  if (!calm) {
    const draws = $$(".draw");
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.intersectionRatio >= 0.45) e.target.classList.remove("wait");
          else if (!e.isIntersecting && !e.target.classList.contains("wait")) {
            e.target.classList.add("wait");
            e.target.getAnimations({ subtree: true }).forEach((a) => (a.currentTime = 0));
          }
        }),
      { threshold: [0, 0.45] },
    );
    draws.forEach((d) => (d.classList.add("wait"), io.observe(d)));
    on(ac.signal, "abort", () => (io.disconnect(), draws.forEach((d) => d.classList.remove("wait"))));
  }
  const phone = matchMedia("(max-width: 820px)");
  const place = () => {
    tick = false;
    if (phone.matches) {
      if (cur < 0) show(0);
      return;
    }
    const r = j.getBoundingClientRect();
    show(Math.max(0, Math.min(11, Math.floor((-r.top / (r.height - innerHeight)) * 12))));
  };
  on(
    window,
    "scroll",
    () => {
      if (!tick) {
        tick = true;
        requestAnimationFrame(place);
      }
    },
    { passive: true },
  );
  on(window, "resize", place);
  place();
  const pick = (i) => {
    show(i);
    const b = rail[i],
      row = b.parentElement;
    row.scrollTo({ left: b.offsetLeft - (row.offsetWidth - b.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" });
  };
  let x0 = 0,
    y0 = 0;
  const stage = $(".pin", j);
  on(
    stage,
    "touchstart",
    (e) => {
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
    },
    { passive: true },
  );
  on(
    stage,
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - x0,
        dy = e.changedTouches[0].clientY - y0;
      if (phone.matches && !e.target.closest(".rail") && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy))
        pick(Math.max(0, Math.min(11, cur + (dx < 0 ? 1 : -1))));
    },
    { passive: true },
  );
  rail.forEach((b, i) =>
    on(b, "click", () =>
      phone.matches
        ? pick(i)
        : scrollTo({ top: j.offsetTop + ((j.offsetHeight - innerHeight) * (i + 0.5)) / 12, behavior: calm ? "auto" : "smooth" }),
    ),
  );

  // Break-even planner
  const p = $("[data-planner]"),
    inp = (k) => $("#" + k, p),
    s = (k) => $(`[data-s=${k}]`, p),
    set = (e, o) => Object.entries(o).forEach(([k, v]) => e.setAttribute(k, v)),
    rs = (n) => "₹" + n.toLocaleString("en-IN");
  const calc = () => {
    const [c, a, v] = ["cost", "price", "unit"].map((k) => {
      const e = inp(k);
      e.style.setProperty("--p", ((e.value - e.min) / (e.max - e.min)) * 100 + "%");
      $(`[data-o=${k}]`, p).textContent = rs(+e.value);
      return +e.value;
    });
    const ok = a > v,
      n = ok ? Math.ceil(c / (a - v)) : 0,
      X = ok ? n * 1.9 : c / 200,
      top = Math.max(a * X, c + v * X),
      y = (m) => 222 - (m / top) * 200,
      x = (q) => (q / X) * 560;
    $("[data-count]", p).textContent = ok ? n.toLocaleString("en-IN") : "Never";
    $("[data-note]", p).textContent = ok
      ? `sales a month to break even. That is about ${Math.ceil(n / 26).toLocaleString("en-IN")} a day over 26 days.`
      : "You lose money on each sale. Raise the price or cut the cost.";
    set(s("costs"), { d: `M0 ${y(c)}L560 ${y(c + v * X)}` });
    set(s("income"), { d: `M0 222L560 ${y(a * X)}` });
    set(s("tc"), { x: 0, y: y(c) - 12 });
    set(s("ti"), { x: 480, y: Math.max(14, y(a * X * 0.85) - 18) });
    ["dot", "drop", "tb", "area"].forEach((k) => {
      s(k).style.display = ok ? "" : "none";
    });
    if (ok) {
      const q = y(a * n),
        m = x(n);
      set(s("dot"), { cx: m, cy: q });
      set(s("drop"), { x1: m, x2: m, y1: q, y2: 222 });
      set(s("tb"), { x: m });
      set(s("area"), { d: `M${m} ${q}L560 ${y(a * X)}L560 ${y(c + v * X)}Z` });
    }
  };
  ["cost", "price", "unit"].forEach((k) => on(inp(k), "input", calc));
  calc();

  // Client shelf and mobile menu
  const shelf = $("[data-shelf]"),
    step = (d) => shelf.scrollBy({ left: d * (shelf.firstElementChild.offsetWidth + 18), behavior: calm ? "auto" : "smooth" });
  on($("[data-prev]"), "click", () => step(-1));
  on($("[data-next]"), "click", () => step(1));
  const menu = $(".menu");
  $$("a", menu).forEach((a) =>
    on(a, "click", () => {
      menu.open = false;
    }),
  );
  on(document, "keydown", (e) => {
    if (e.key === "Escape") menu.open = false;
  });
  return () => {
    ac.abort();
    seen.disconnect();
  };
}
