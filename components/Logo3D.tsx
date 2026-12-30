"use client";
import { useEffect, useRef } from "react";
import outline from "@/content/logo-outline.json";

type Point = number[];
const DEPTH = 170; // thickness of the letter, in logo pixels
const REST = { ry: 0.44, rx: 0.05 };

const FAR = 1700; // camera distance: one world unit is one CSS pixel at z = 0
const GAP = { x: 542, y: 640 }; // the opening between the two legs, in logo pixels
const step = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/**
 * The hero "A" as a solid object. It stays on screen while the page scrolls, turns to face the visitor,
 * and the camera then travels through the opening between its legs into the next section. The shape is traced from the logo file and the front face is the
 * logo file itself, so the logo is never redrawn or recoloured. It loads after the page is ready and
 * only on wide screens with motion allowed. Everyone else keeps the flat image.
 */
export default function Logo3D() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const hero = canvas.closest<HTMLElement>(".hero")!;
    const mark = hero.querySelector<HTMLElement>(".mark")!;
    const picture = mark.querySelector("img")!;
    const allowed = matchMedia("(min-width: 941px) and (prefers-reduced-motion: no-preference)");
    let stopped = false;
    let dispose = () => {};

    const start = async () => {
      if (stopped || !allowed.matches) return;
      const THREE = await import("@/lib/three-parts");
      await picture.decode().catch(() => {});
      if (stopped) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      } catch {
        hero.parentElement!.classList.add("flat"); // no WebGL: the flat image stays and the hero is one screen
        return;
      }

      const { width: W, height: H } = outline;
      const pixels = new OffscreenCanvas(W, H).getContext("2d", { willReadFrequently: true })!;
      pixels.drawImage(picture, 0, 0, W, H);
      const data = pixels.getImageData(0, 0, W, H).data;
      const texture = new THREE.Texture(picture);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      texture.needsUpdate = true;
      const front = new THREE.MeshBasicMaterial({ map: texture });
      const side = new THREE.MeshBasicMaterial({ vertexColors: true });

      const letter = new THREE.Group();
      const geometries: InstanceType<typeof THREE.ExtrudeGeometry>[] = [];
      const addLeg = (points: Point[], lift: number) => {
        const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, H - y)));
        const geometry = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false, curveSegments: 1 });
        const pos = geometry.attributes.position;
        const normal = geometry.attributes.normal;
        const uv = geometry.attributes.uv;
        const colours = new Float32Array(pos.count * 3);
        const c = new THREE.Color();
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const y = pos.getY(i);
          uv.setXY(i, x / W, y / H);
          // Sides take the logo's own colour at that edge, shaded by the way they face.
          const px = Math.min(W - 1, Math.max(0, Math.round(x - normal.getX(i) * 10)));
          const py = Math.min(H - 1, Math.max(0, Math.round(H - y + normal.getY(i) * 10)));
          const at = (py * W + px) * 4;
          const light = 0.24 + 0.26 * Math.max(0, normal.getX(i) * -0.6 + normal.getY(i) * 0.8);
          c.setRGB((data[at] / 255) * light, (data[at + 1] / 255) * light, (data[at + 2] / 255) * light, THREE.SRGBColorSpace);
          colours.set([c.r, c.g, c.b], i * 3);
        }
        geometry.setAttribute("color", new THREE.BufferAttribute(colours, 3));
        geometry.translate(-W / 2, -H / 2, lift - DEPTH);
        geometries.push(geometry);
        letter.add(new THREE.Mesh(geometry, [front, side]));
      };
      addLeg(outline.white, 0);
      addLeg(outline.colour, 1);

      const scene = new THREE.Scene();
      scene.add(letter);
      const camera = new THREE.PerspectiveCamera(30, 1, 4, 6000);
      camera.position.z = FAR;

      const base = { x: 0, y: 0, scale: 1, track: 1 };
      const now = { ry: 0, rx: 0, p: 0 }; // starts flat, exactly over the image, then turns
      const pointer = { x: 0, y: 0 };
      let frame = 0;

      const draw = () => {
        frame = 0;
        const p = Math.min(1, Math.max(0, scrollY / base.track));
        const centred = step(0.14, 0.6, p);
        const swing = Math.sin(centred * Math.PI) * 0.62;
        const free = 1 - centred;
        const to = { ry: (REST.ry + pointer.x * 0.22) * free - swing, rx: (REST.rx + pointer.y * 0.1) * free + swing * 0.2, p };
        let moving = false;
        for (const k of ["ry", "rx", "p"] as const) {
          const gap = to[k] - now[k];
          now[k] += gap * (k === "p" ? 0.2 : 0.1);
          if (Math.abs(gap) > 0.0008) moving = true;
          else now[k] = to[k];
        }
        const c = step(0.14, 0.6, now.p);
        const flight = Math.pow(Math.max(0, (now.p - 0.2) / 0.76), 1.6);
        const zoom = Math.exp(2.9 * flight);
        letter.visible = zoom < 17;
        letter.rotation.set(now.rx, now.ry, 0);
        letter.scale.setScalar(base.scale);
        letter.position.set(
          base.x * (1 - c) + (W / 2 - GAP.x) * base.scale * c,
          (base.y - innerHeight * 0.03 * Math.min(1, Math.abs(now.ry) / REST.ry)) * (1 - c) + (GAP.y - H / 2) * base.scale * c,
          FAR * (1 - 1 / zoom),
        );
        renderer.render(scene, camera);
        if (moving) ask();
      };
      const ask = () => {
        if (!frame && (scrollY < base.track * 1.2 || letter.visible)) frame = requestAnimationFrame(draw);
      };

      const fit = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.fov = (2 * Math.atan(h / 2 / FAR) * 180) / Math.PI;
        camera.updateProjectionMatrix();
        const flat = picture.getBoundingClientRect();
        base.track = Math.max(1, hero.offsetHeight - h);
        base.scale = flat.width / W;
        base.x = flat.left + flat.width / 2 - w / 2;
        base.y = (H * base.scale) / 2 - h / 2; // its feet stand on the bottom edge
        ask();
      };
      const move = (e: PointerEvent) => {
        pointer.x = (e.clientX / innerWidth) * 2 - 1;
        pointer.y = (e.clientY / innerHeight) * 2 - 1;
        ask();
      };

      const size = new ResizeObserver(fit);
      size.observe(hero);
      size.observe(mark);
      addEventListener("scroll", ask, { passive: true });
      hero.addEventListener("pointermove", move);
      fit();
      hero.classList.add("live");

      dispose = () => {
        cancelAnimationFrame(frame);
        size.disconnect();
        removeEventListener("scroll", ask);
        hero.removeEventListener("pointermove", move);
        hero.classList.remove("live");
        geometries.forEach((g) => g.dispose());
        [front, side, texture, renderer].forEach((x) => x.dispose());
      };
    };

    const whenIdle = () => ("requestIdleCallback" in window ? requestIdleCallback(() => start(), { timeout: 1500 }) : setTimeout(start, 300));
    if (document.readyState === "complete") whenIdle();
    else addEventListener("load", whenIdle, { once: true });
    return () => {
      stopped = true;
      removeEventListener("load", whenIdle);
      dispose();
    };
  }, []);

  return <canvas ref={ref} className="logo3d" aria-hidden="true" />;
}
