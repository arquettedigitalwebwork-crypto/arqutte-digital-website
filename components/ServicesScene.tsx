"use client";
import { useEffect, useRef } from "react";

const N = 64;
type Slot = { p: [number, number, number]; s: [number, number, number]; r?: number; hot?: boolean };
const cube = (n: number): [number, number, number] => [n, n, n];

/** The same 64 blocks, arranged once for each service, in the order the services are listed. */
function arrangements(): Slot[][] {
  const grid = Array.from({ length: N }, (_, i) => i);

  // 1. Launch and registration: one solid company
  const solid = grid.map((i): Slot => {
    const x = i % 4, z = (i >> 2) % 4, y = i >> 4;
    return { p: [(x - 1.5) * 1.2, (y - 1.5) * 1.2, (z - 1.5) * 1.2], s: cube(1.12), hot: x === 3 && y === 3 && z === 3 };
  });

  // 2. Market research: a chart of the area, block by block
  const heights = [2, 1, 2, 1, 3, 5, 3, 2, 4, 9, 6, 3, 3, 7, 8, 5];
  const bars: Slot[] = [];
  heights.forEach((h, k) => {
    for (let y = 0; y < h; y++) bars.push({ p: [((k % 4) - 1.5) * 1.5, (y - 4) * 0.84, ((k >> 2) - 1.5) * 1.5], s: [1.1, 0.78, 1.1], hot: h === 9 });
  });

  // 3. Branding and website: a page with a header, a picture and a button
  const page = grid.map((i): Slot => {
    const c = i % 8, r = i >> 3;
    const picture = c > 3 && r > 1 && r < 6;
    const hot = c < 2 && r === 5;
    return { p: [(c - 3.5) * 0.98, (3.5 - r) * 0.98, r === 0 ? 0.6 : picture ? 1 : hot ? 0.8 : 0], s: [0.92, 0.92, r === 0 || picture || hot ? 0.7 : 0.22], hot };
  });

  // 4. AI automation: everything connected around one centre
  const sphere = grid.map((i): Slot => {
    const y = 1 - (2 * (i + 0.5)) / N, a = i * 2.39996, r = Math.sqrt(1 - y * y);
    return { p: [Math.cos(a) * r * 3.5, y * 3.5, Math.sin(a) * r * 3.5], s: cube(i % 9 === 4 ? 0.95 : 0.56), r: -a, hot: i % 9 === 4 };
  });

  // 5. Marketing and growth: every step higher and bigger than the last
  const climb = grid.map((i): Slot => {
    const t = i / (N - 1), a = i * 0.33;
    return { p: [Math.cos(a) * 2.9, -3.7 + t * 7.2, Math.sin(a) * 2.9], s: cube(0.34 + t * 0.8), r: -a, hot: i > N - 4 };
  });

  // 6. Audits, hiring and investors: people around one table
  const rings: Slot[] = [];
  [[0.75, 4], [1.9, 11], [3.05, 19], [4.2, 30]].forEach(([radius, count], k) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      rings.push({ p: [Math.cos(a) * radius, k ? k * 0.85 - 1.7 : -1.1, Math.sin(a) * radius], s: [0.72, k ? 0.72 : 1.6, 0.72], r: -a, hot: k === 0 });
    }
  });

  return [solid, bars, page, sphere, climb, rings];
}

/** Blocks that rebuild themselves into a new shape for each service. Nothing moves unless the visitor scrolls, points or taps. */
export default function ServicesScene() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = ref.current!;
    const canvas = card.querySelector("canvas")!;
    const list = document.querySelector<HTMLElement>(".serv")!;
    const rows = [...list.querySelectorAll("details")];
    const wide = matchMedia("(min-width: 941px)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let active = 0;
    let change = () => {};
    let stopped = false;
    let dispose = () => {};

    const pick = (i: number) => {
      active = i;
      rows.forEach((row, k) => row.classList.toggle("on", k === i));
      change();
    };
    pick(0);
    list.classList.add("live");

    // Wide screens: the service at the middle of the screen. Phones: the service that was opened.
    const middle = new IntersectionObserver((seen) => seen.forEach((e) => e.isIntersecting && wide.matches && pick(rows.indexOf(e.target as HTMLDetailsElement))), { rootMargin: "-46% 0px -53% 0px" });
    rows.forEach((row) => middle.observe(row));
    const opened = (e: Event) => !wide.matches && (e.target as HTMLDetailsElement).open && pick(rows.indexOf(e.target as HTMLDetailsElement));
    list.addEventListener("toggle", opened, true);

    const start = async () => {
      const THREE = await import("@/lib/three-parts");
      if (stopped) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      } catch {
        card.hidden = true;
        return;
      }
      const shapes = arrangements();
      const box = new THREE.BoxGeometry(1, 1, 1);
      const material = new THREE.MeshLambertMaterial();
      const mesh = new THREE.InstancedMesh(box, material, N);
      const stone = new THREE.Color("#e9e6de");
      const orange = new THREE.Color("#ff5b1e");
      const group = new THREE.Group();
      group.add(mesh);
      const scene = new THREE.Scene();
      const sun = new THREE.DirectionalLight("#ffffff", 2.6);
      sun.position.set(3, 8, 6);
      scene.add(group, sun, new THREE.AmbientLight("#ffffff", 0.75));
      const camera = new THREE.PerspectiveCamera(26, 1, 1, 100);

      // Each block has its own pace, so the shapes flow instead of sliding in one piece.
      const now = shapes[0].map((s, i) => ({ v: [...s.p, ...s.s, s.r ?? 0, s.hot ? 1 : 0], pace: 0.055 + ((i * 37) % 64) / 900 }));
      const turn = { x: 0.4, y: 0.62 };
      const pointer = { x: 0, y: 0 };
      const helper = new THREE.Object3D();
      const colour = new THREE.Color();
      let frame = 0;
      let visible = false;

      const draw = () => {
        frame = 0;
        let moving = false;
        shapes[active].forEach((slot, i) => {
          const to = [...slot.p, ...slot.s, slot.r ?? 0, slot.hot ? 1 : 0];
          const { v, pace } = now[i];
          for (let k = 0; k < 8; k++) {
            let gap = to[k] - v[k];
            if (k === 6) gap = Math.atan2(Math.sin(gap), Math.cos(gap));
            if (still.matches || Math.abs(gap) < 0.002) v[k] = to[k];
            else {
              v[k] += gap * pace;
              moving = true;
            }
          }
          helper.position.set(v[0], v[1], v[2]);
          helper.scale.set(v[3], v[4], v[5]);
          helper.rotation.y = v[6];
          helper.updateMatrix();
          mesh.setMatrixAt(i, helper.matrix);
          mesh.setColorAt(i, colour.copy(stone).lerp(orange, v[7]));
        });
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor!.needsUpdate = true;

        const travel = still.matches ? 0 : (list.getBoundingClientRect().top - innerHeight * 0.5) / list.offsetHeight;
        const facing = active === 2 ? 0.42 : 0.72; // the page shape is shown nearly from the front
        const aim = { x: (active === 2 ? 0.12 : 0.42) + pointer.y * 0.14, y: facing - travel * (active === 2 ? 0.2 : 1.1) + pointer.x * 0.35 };
        for (const k of ["x", "y"] as const) {
          const gap = aim[k] - turn[k];
          if (still.matches || Math.abs(gap) < 0.001) turn[k] = aim[k];
          else {
            turn[k] += gap * 0.08;
            moving = true;
          }
        }
        group.rotation.set(turn.x, turn.y, 0);
        renderer.render(scene, camera);
        if (moving) ask();
      };
      const ask = () => {
        if (!frame && visible) frame = requestAnimationFrame(draw);
      };
      change = ask;

      const fit = () => {
        const w = card.clientWidth;
        const h = card.clientHeight;
        if (!w || !h) return;
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.position.z = 5.5 / Math.sin((13 * Math.PI) / 180) / Math.min(1, w / h);
        camera.updateProjectionMatrix();
        ask();
      };
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || still.matches) return;
        pointer.x = (e.clientX / innerWidth) * 2 - 1;
        pointer.y = (e.clientY / innerHeight) * 2 - 1;
        ask();
      };
      const size = new ResizeObserver(fit);
      size.observe(card);
      const seen = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        ask();
      });
      seen.observe(card);
      addEventListener("scroll", ask, { passive: true });
      addEventListener("pointermove", move);
      dispose = () => {
        cancelAnimationFrame(frame);
        size.disconnect();
        seen.disconnect();
        removeEventListener("scroll", ask);
        removeEventListener("pointermove", move);
        [mesh, box, material, renderer].forEach((x) => x.dispose());
      };
    };

    // The 3D code is only downloaded when the visitor gets close to this section.
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      start();
    }, { rootMargin: "900px" });
    near.observe(card);

    return () => {
      stopped = true;
      near.disconnect();
      middle.disconnect();
      list.removeEventListener("toggle", opened, true);
      dispose();
    };
  }, []);

  return (
    <div className="scene3d">
      <div ref={ref} aria-hidden="true"><canvas /></div>
    </div>
  );
}
