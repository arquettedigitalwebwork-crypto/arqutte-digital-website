// The WhatsApp number for enquiries. The page's form and the assistant Maya both use it.
export const WHATSAPP = "918660086039";

// Videos, film window, starting points, form and menu. Scroll motion is in motion.js. Call initSite() once the page is on screen. It returns a clean-up function.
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
      $("[data-ask] fieldset").style.setProperty("--k", Object.keys(WAYS).indexOf(v));
    };
  $$("[name=start]").forEach((r) => {
    on(r, "change", () => {
      way(r.value);
      [$("[data-say]"), $("span", go)].forEach((e) => {
        e.classList.remove("swap");
        void e.offsetWidth; // starts the small animation again
        e.classList.add("swap");
      });
      document.dispatchEvent(new Event("arquette:turn"));
    });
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

  // Mobile menu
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
