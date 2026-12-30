"use client";
import { useEffect, useRef } from "react";
import { BLOCKS, shapes as build, type Pose } from "@/lib/service-shapes";

const LENGTH = 4.9; // seconds an object moves before it rests (under five, so no pause button is needed)
const ramp = (t: number, from: number, to: number) => {
  const u = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return u * u * (3 - 2 * u);
};

/** Blocks that rebuild themselves into an object for each service, play its short scene and then rest. */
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
    let began = 0;
    let change = () => {};
    let stopped = false;
    let dispose = () => {};

    const pick = (i: number) => {
      active = i;
      began = performance.now();
      rows.forEach((row, k) => row.classList.toggle("on", k === i));
      change();
    };
    pick(0);
    const unfold = () => rows.forEach((row) => (row.open = wide.matches)); // wide screens show every list, phones fold them
    unfold();
    wide.addEventListener("change", unfold);
    list.classList.add("live");

    // Wide screens: the service at the middle of the screen. Phones: the service that was opened.
    const middle = new IntersectionObserver((seen) => seen.forEach((e) => e.isIntersecting && wide.matches && pick(rows.indexOf(e.target as HTMLDetailsElement))), { rootMargin: "-46% 0px -53% 0px" });
    rows.forEach((row) => middle.observe(row));
    const opened = (e: Event) => !wide.matches && (e.target as HTMLDetailsElement).open && pick(rows.indexOf(e.target as HTMLDetailsElement));
    list.addEventListener("toggle", opened, true);
    const again = () => performance.now() - began > LENGTH * 1000 && pick(active); // pointing at or tapping the object plays it again
    card.addEventListener("pointerenter", again);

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
      const shapes = build();
      const box = new THREE.RoundedBoxGeometry(1, 1, 1, wide.matches ? 3 : 2, 0.1);
      const material = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.02 });
      const mesh = new THREE.InstancedMesh(box, material, BLOCKS);
      mesh.frustumCulled = false;
      const tones = { white: new THREE.Color("#f1ede5"), orange: new THREE.Color("#ff5b1e"), grey: new THREE.Color("#8d877e"), dark: new THREE.Color("#262320") };
      const group = new THREE.Group();
      group.add(mesh);
      const scene = new THREE.Scene();
      const sun = new THREE.DirectionalLight("#fff6ec", 2.9);
      sun.position.set(-5, 9, 10);
      const glow = new THREE.DirectionalLight("#ff7a3c", 2.2);
      glow.position.set(8, 2, -5);
      scene.add(group, sun, glow, new THREE.AmbientLight("#ffffff", 0.85));
      if (wide.matches) {
        renderer.shadowMap.enabled = true;
        sun.castShadow = mesh.castShadow = mesh.receiveShadow = true;
        sun.shadow.mapSize.set(1024, 1024);
        Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 2, far: 28 });
        sun.shadow.intensity = 0.55;
        sun.shadow.radius = 5;
        sun.shadow.bias = -0.0008;
        sun.shadow.normalBias = 0.03;
      }
      const camera = new THREE.PerspectiveCamera(26, 1, 1, 100);

      // Each block has its own pace, so the objects flow into each other. At first the blocks are scattered.
      const now = shapes[active].slots.map((b, i) => {
        const far = still.matches ? 1 : 2.2 + ((i * 13) % 9) / 6;
        const size = still.matches ? 1 : 0;
        return { v: [b.p[0] * far, b.p[1] * far, b.p[2] * far, b.s[0] * size, b.s[1] * size, b.s[2] * size, b.turn ?? 0], colour: tones[b.tone].clone(), pace: 5 + ((i * 37) % 64) / 13 };
      });
      const turn = [...shapes[active].view];
      const pointer = { x: 0, y: 0 };
      const helper = new THREE.Object3D();
      const pose: Pose = { x: 0, y: 0, z: 0, grow: 1, tone: "white" };
      let frame = 0;
      let last = 0;
      let visible = false;

      const draw = (time: number) => {
        frame = 0;
        const dt = Math.min(0.05, (time - last) / 1000 || 0.016);
        last = time;
        const calm = still.matches;
        const age = calm ? 99 : Math.max(0, (performance.now() - began) / 1000);
        const play = ramp(age, 0.45, 1) * (1 - ramp(age, LENGTH - 0.5, LENGTH));
        const t = Math.max(0, age - 0.5) * 1.3;
        let moving = age < LENGTH;
        const { slots, move, view } = shapes[active];
        slots.forEach((slot, i) => {
          const { v, pace, colour } = now[i];
          const share = calm ? 1 : 1 - Math.exp(-pace * dt);
          for (let k = 0; k < 7; k++) {
            const gap = (k < 3 ? slot.p[k] : k < 6 ? slot.s[k - 3] : (slot.turn ?? 0)) - v[k];
            if (Math.abs(gap) > 0.002) moving = true;
            v[k] += gap * (Math.abs(gap) > 0.002 ? share : 1);
          }
          pose.x = pose.y = pose.z = 0;
          pose.grow = 1;
          pose.tone = slot.tone;
          if (play > 0 && slot.part) move(slot, t, pose);
          const grow = Math.max(0.0001, 1 + (pose.grow - 1) * play);
          helper.position.set(v[0] + pose.x * play, v[1] + pose.y * play, v[2] + pose.z * play);
          helper.scale.set(v[3] * grow, v[4] * grow, v[5] * grow);
          helper.rotation.y = v[6];
          helper.updateMatrix();
          mesh.setMatrixAt(i, helper.matrix);
          mesh.setColorAt(i, colour.lerp(tones[play > 0.3 ? pose.tone : slot.tone], calm ? 1 : 1 - Math.exp(-14 * dt)));
        });
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor!.needsUpdate = true;

        const row = rows[active].getBoundingClientRect();
        const travel = calm || !wide.matches ? 0 : Math.max(-1, Math.min(1, (row.top + row.height / 2 - innerHeight / 2) / innerHeight));
        const aim = [view[0] + pointer.y * 0.14, view[1] - travel * 0.7 + pointer.x * 0.32, view[2]];
        aim.forEach((a, k) => {
          const gap = a - turn[k];
          if (Math.abs(gap) > 0.001) moving = true;
          turn[k] += gap * (calm ? 1 : 1 - Math.exp(-5 * dt));
        });
        group.rotation.set(turn[0], turn[1], turn[2]);
        renderer.render(scene, camera);
        if (moving && !(calm && age === 99)) ask();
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
        camera.position.z = 5.6 / Math.sin((13 * Math.PI) / 180) / Math.min(1, w / h);
        camera.updateProjectionMatrix();
        ask();
      };
      const point = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || still.matches) return;
        pointer.x = (e.clientX / innerWidth) * 2 - 1;
        pointer.y = (e.clientY / innerHeight) * 2 - 1;
        ask();
      };
      const size = new ResizeObserver(fit);
      size.observe(card);
      const seen = new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !visible) began = performance.now();
        visible = e.isIntersecting;
        ask();
      }, { threshold: 0.25 });
      seen.observe(card);
      addEventListener("scroll", ask, { passive: true });
      addEventListener("pointermove", point);
      dispose = () => {
        cancelAnimationFrame(frame);
        size.disconnect();
        seen.disconnect();
        removeEventListener("scroll", ask);
        removeEventListener("pointermove", point);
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
      wide.removeEventListener("change", unfold);
      list.removeEventListener("toggle", opened, true);
      card.removeEventListener("pointerenter", again);
      dispose();
    };
  }, []);

  return (
    <div className="scene3d">
      <div ref={ref} aria-hidden="true"><canvas /></div>
    </div>
  );
}
