// The Arquette "A" as one real-time 3D object, cut into 12 slabs.
// One hidden WebGL renderer paints into ordinary 2D canvases, so every section owns its
// own canvas and it scrolls, clips and layers with that section. Nothing can spill or lag.
// Framework-free: const A = createA(); A.paint(canvas, state). Same calls from a React effect.
import * as THREE from 'three';

export const STEPS = 12;
const DEPTH = 0.44, BEVEL = 0.007, MID_X = 0.67;

// Outlines traced from the logo. Height = 1 unit.
const LEFT = [[0.01, 0], [0.255, 0], [0.653, 0.7385], [0.529, 0.9617]];
const RIGHT = (() => {
  const q = (a, c, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
  });
  return [
    ...q([0.9885, 0.126], [1.057, 0], [1.173, 0]),
    [1.333, 0],
    ...q([0.835, 0.911], [0.786, 1], [0.714, 1]),
    [0.548, 1], [0.529, 0.974],
  ];
})();

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

// Keep the part of a convex outline between two heights.
function band(poly, y0, y1) {
  const cut = (pts, inside, y) => pts.flatMap((p, i) => {
    const n = pts[(i + 1) % pts.length], a = inside(p), b = inside(n), out = a ? [p] : [];
    if (a !== b) { const t = (y - p[1]) / (n[1] - p[1]); out.push([mix(p[0], n[0], t), y]); }
    return out;
  });
  return cut(cut(poly, (p) => p[1] >= y0, y0), (p) => p[1] <= y1, y1);
}
const area = (p) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;

// A flat outline of even thickness, so lines look the same on every screen density.
function outline(pts, t) {
  const n = pts.length, cx = pts.reduce((s, p) => s + p[0], 0) / n, cy = pts.reduce((s, p) => s + p[1], 0) / n;
  const edges = pts.map((p, i) => {
    const q = pts[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
    let nx = -dy / l, ny = dx / l; if ((cx - p[0]) * nx + (cy - p[1]) * ny < 0) { nx = -nx; ny = -ny; }
    return { p: [p[0] + nx * t, p[1] + ny * t], d: [dx, dy] };
  });
  const inner = edges.map((e, i) => {
    const f = edges[(i + n - 1) % n], k = f.d[0] * e.d[1] - f.d[1] * e.d[0];
    if (Math.abs(k) < 1e-9) return e.p;
    const s = ((e.p[0] - f.p[0]) * e.d[1] - (e.p[1] - f.p[1]) * e.d[0]) / k;
    return [f.p[0] + f.d[0] * s, f.p[1] + f.d[1] * s];
  });
  const v = (a) => a.map(([x, y]) => new THREE.Vector2(x - MID_X, y)), shape = new THREE.Shape(v(pts));
  shape.holes.push(new THREE.Path(v(inner))); return new THREE.ShapeGeometry(shape, 1);
}

function solidFrom(pts, bevel = BEVEL) {
  const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x - MID_X, y)));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: DEPTH - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 1,
  });
  g.translate(0, 0, -DEPTH / 2 + bevel);
  return g;
}

const RAMP = [[0, '#ff9417'], [0.3, '#ff7a1c'], [0.62, '#ff4f22'], [1, '#ee1f22']].map(([s, c]) => [s, new THREE.Color(c)]);
function paintRamp(g) {
  const p = g.attributes.position, c = new Float32Array(p.count * 3), col = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = clamp(p.getY(i));
    let k = 1; while (k < RAMP.length - 1 && y > RAMP[k][0]) k++;
    const [a, ca] = RAMP[k - 1], [b, cb] = RAMP[k];
    col.copy(ca).lerp(cb, clamp((y - a) / (b - a))).toArray(c, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
}

// Soft studio lighting, generated once, so there is no HDR file to download.
function studio(renderer) {
  const s = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
  const add = (x, y, z, w, h, d, i, side = THREE.FrontSide) => {
    const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side }));
    m.position.set(x, y, z); m.scale.set(w, h, d); s.add(m);
  };
  add(0, 0, 0, 20, 20, 20, 0.42, THREE.BackSide);
  add(0, 9, 0, 9, 0.2, 9, 3.2);
  add(-8, 3, 4, 0.2, 8, 5, 2.4);
  add(8, 2, 5, 0.2, 9, 3, 3.4);
  add(2, 2, 9, 5, 3, 0.2, 1.3);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, 0.03).texture;
  pm.dispose(); return t;
}

export function createA() {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  // (no graphics chip: createA fails and the page shows the flat mark, which is smoother)
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;

  const scene = new THREE.Scene(), root = new THREE.Group();
  scene.add(root);
  scene.environment = studio(renderer);

  const key = new THREE.DirectionalLight('#fff6ec', 2.1);
  key.position.set(1.7, 3.1, 2.3); key.target.position.set(0, 0.3, 0);
  key.castShadow = true; key.shadow.mapSize.set(512, 512); key.shadow.radius = 11; key.shadow.blurSamples = 24; key.shadow.bias = -0.0006;
  Object.assign(key.shadow.camera, { left: -2.7, right: 2.7, top: 2.7, bottom: -2.7, near: 0.5, far: 9 });
  scene.add(key, key.target);

  const inkDay = new THREE.Color('#171412'), inkNight = new THREE.Color('#e4e1dd');
  const matL = new THREE.MeshPhysicalMaterial({ color: inkDay.clone(), roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.3 });
  const matR = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35, envMapIntensity: 0.62 });

  const slabs = [], solids = [];
  [[LEFT, matL, -1], [RIGHT, matR, 1]].forEach(([poly, mat, side]) => {
    const whole = solidFrom(poly); if (side > 0) paintRamp(whole);
    const wm = new THREE.Mesh(whole, mat); wm.castShadow = wm.receiveShadow = true; root.add(wm); solids.push(wm);

    for (let i = 0; i < STEPS; i++) {
      const pts = band(poly, i / STEPS, (i + 1) / STEPS);
      if (pts.length < 3 || area(pts) < 2e-4) continue;
      const g = solidFrom(pts, Math.min(BEVEL, 0.005)); if (side > 0) paintRamp(g);
      g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-c.x, -c.y, -c.z);
      const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; root.add(m);

      const lm = new THREE.MeshBasicMaterial({ color: '#8d867d', transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
      const edge = band(poly, i / STEPS + 0.006, (i + 1) / STEPS - 0.006).filter((p, k, a) => Math.hypot(p[0] - a[(k + 1) % a.length][0], p[1] - a[(k + 1) % a.length][1]) > 0.006);
      const line = new THREE.Mesh(outline(edge, 0.0034), lm); line.position.z = DEPTH / 2; root.add(line);
      slabs.push({ m, c, i, side, line, lm });
    }
  });

  const floorMat = new THREE.ShadowMaterial({ opacity: 0.3, depthWrite: false });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(2.1, 48), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  // Mirror image for the dark stage; fades out with depth.
  const mirrorMat = [false, true].map((v) => new THREE.ShaderMaterial({
    vertexColors: v, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { o: { value: 0 }, c: { value: new THREE.Color('#b9b6b2') } },
    vertexShader: `varying float h; varying vec3 k; void main(){ h = position.y; k = ${v ? 'color' : 'vec3(1.)'}; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `uniform float o; uniform vec3 c; varying float h; varying vec3 k; void main(){ float a = o * pow(clamp(1. - h / .42, 0., 1.), 1.6); gl_FragColor = vec4(${v ? 'k' : 'c'}, a);
#include <colorspace_fragment>
}`,
  }));
  const mirrors = solids.map((s, i) => { const m = new THREE.Mesh(s.geometry, mirrorMat[i]); m.scale.y = -1; m.position.y = -0.1; root.add(m); return m; });

  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 30), look = new THREE.Vector3(0, 0.46, 0), R = 3.62;
  let bufW = 0, bufH = 0;
  renderer.setPixelRatio(1); renderer.setScissorTest(true);

  return {
    source: renderer.domElement, // the hidden WebGL canvas, for its 'webglcontextlost' event
    // canvas: the section's own 2D canvas. w,h: its size in CSS px.
    // box: the square {x,y,s} inside that canvas (CSS px) that frames the A.
    // spread: how far blocks travel sideways. dark: 0 day, 1 night. mirror: floor reflection.
    paint(canvas, { w, h, box, build = STEPS, gap = 1, solid = false, wire = 1, spread = 1, yaw = 0.4, pitch = 0.2, dark = 0, mirror = 0, dprMax = 1.75 }) {
      const dpr = Math.min(devicePixelRatio || 1, dprMax), pw = Math.max(1, Math.round(w * dpr)), ph = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
      if (pw > bufW || ph > bufH) { bufW = Math.max(bufW, pw); bufH = Math.max(bufH, ph); renderer.setSize(bufW, bufH, false); }
      renderer.setViewport(0, 0, pw, ph); renderer.setScissor(0, 0, pw, ph);

      solids.forEach((s) => { s.visible = solid; });
      for (const s of slabs) {
        const b = clamp(build - s.i), e = 1 - (1 - b) ** 3, r = 1 - e;
        s.m.visible = !solid && b > 0.002;
        const grow = smooth(0, 0.3, b);
        s.m.scale.set(grow, grow * (1 - 0.1 * gap), grow);
        // Arrives from above and outside, turning, then seats itself.
        s.m.position.set(s.c.x + s.side * r * 0.5 * spread, s.c.y + r * (0.62 + 0.25 * (1 - spread)) + Math.sin(b * Math.PI) * 0.05, s.c.z + r * 0.35);
        s.m.rotation.set(r * 0.5, s.side * r * 1.1 * spread, -s.side * r * 0.6 * spread);
        s.lm.opacity = wire * (1 - smooth(0.55, 0.95, b)); s.line.visible = !solid && s.lm.opacity > 0.01;
      }
      matL.color.copy(inkDay).lerp(inkNight, dark);
      matL.envMapIntensity = mix(0.95, 0.55, dark);
      key.intensity = mix(2.1, 1.7, dark); floorMat.opacity = 0.3 * (1 - dark); floor.visible = dark < 0.99;
      mirrors.forEach((m) => { m.visible = mirror > 0.01; m.material.uniforms.o.value = mirror * 0.62; });

      cam.position.set(look.x + R * Math.sin(yaw) * Math.cos(pitch), look.y + R * Math.sin(pitch), R * Math.cos(yaw) * Math.cos(pitch));
      cam.lookAt(look);
      // Map the square camera frame onto `box` without skewing perspective.
      cam.setViewOffset(box.s, box.s, -box.x, -box.y, w, h);
      renderer.render(scene, cam);
      const c = canvas.getContext('2d'); c.clearRect(0, 0, pw, ph); c.drawImage(renderer.domElement, 0, bufH - ph, pw, ph, 0, 0, pw, ph);
    },
    clear(canvas) { canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height); },
    dispose() { renderer.dispose(); scene.traverse((o) => o.geometry?.dispose()); },
  };
}
