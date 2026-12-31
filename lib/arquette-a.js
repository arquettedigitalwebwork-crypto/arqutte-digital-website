// The Arquette "A" as one real-time 3D object, cut into 12 slabs.
// Framework-free: createA(canvas).render(state). Works the same from a React effect.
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

export function createA(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true }); // no graphics chip: the flat mark is smoother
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
  const wireMat = [];
  [[LEFT, matL, -1], [RIGHT, matR, 1]].forEach(([poly, mat, side]) => {
    const whole = solidFrom(poly); if (side > 0) paintRamp(whole);
    const wm = new THREE.Mesh(whole, mat); wm.castShadow = wm.receiveShadow = true; root.add(wm); solids.push(wm);

    for (let i = 0; i < STEPS; i++) {
      const pts = band(poly, i / STEPS, (i + 1) / STEPS);
      if (pts.length < 3 || area(pts) < 2e-4) continue;
      const g = solidFrom(pts, Math.min(BEVEL, 0.005)); if (side > 0) paintRamp(g);
      g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-c.x, -c.y, -c.z);
      const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; root.add(m);

      const lm = new THREE.LineBasicMaterial({ color: '#8d867d', transparent: true });
      const inset = 0.006;
      const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(
        band(poly, i / STEPS + inset, (i + 1) / STEPS - inset).map(([x, y]) => new THREE.Vector3(x - MID_X, y, DEPTH / 2))), lm);
      root.add(line); wireMat.push(lm);
      slabs.push({ m, c, i, side, line, lm });
    }
  });

  const floorMat = new THREE.ShadowMaterial({ opacity: 0.3 });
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
  let W = 0, H = 0;

  return {
    canvas,
    // box: the square on screen {x,y,s} (CSS px) that frames the A.
    render({ box, vw, vh, build = STEPS, gap = 1, solid = false, wire = 1, yaw = 0.4, pitch = 0.2, dark = 0, mirror = 0, dprMax = 1.75 }) {
      if (vw !== W || vh !== H) { W = vw; H = vh; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprMax)); renderer.setSize(vw, vh, false); }

      solids.forEach((s) => { s.visible = solid; });
      for (const s of slabs) {
        const b = clamp(build - s.i), e = 1 - (1 - b) ** 3, r = 1 - e;
        s.m.visible = !solid && b > 0.002;
        const grow = smooth(0, 0.3, b);
        s.m.scale.set(grow, grow * (1 - 0.1 * gap), grow);
        // Arrives from above and outside, turning, then seats itself.
        s.m.position.set(s.c.x + s.side * r * 0.5, s.c.y + r * 0.62 + Math.sin(b * Math.PI) * 0.05, s.c.z + r * 0.35);
        s.m.rotation.set(r * 0.5, s.side * r * 1.1, -s.side * r * 0.6);
        s.lm.opacity = wire * (1 - smooth(0.55, 0.95, b)); s.line.visible = !solid && s.lm.opacity > 0.01;
      }
      matL.color.copy(inkDay).lerp(inkNight, dark);
      matL.envMapIntensity = mix(0.95, 0.55, dark);
      key.intensity = mix(2.1, 1.7, dark); floorMat.opacity = 0.3 * (1 - dark);
      mirrors.forEach((m) => { m.visible = mirror > 0.01; m.material.uniforms.o.value = mirror * 0.62; });

      cam.position.set(look.x + R * Math.sin(yaw) * Math.cos(pitch), look.y + R * Math.sin(pitch), R * Math.cos(yaw) * Math.cos(pitch));
      cam.lookAt(look);
      // Map the square camera frame onto `box` without skewing perspective.
      cam.setViewOffset(box.s, box.s, -box.x, -box.y, vw, vh);
      renderer.render(scene, cam);
    },
    clear() { renderer.clear(); },
    dispose() { renderer.dispose(); scene.traverse((o) => o.geometry?.dispose()); },
  };
}
