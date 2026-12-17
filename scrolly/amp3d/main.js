// SGS — "See our Amphitheater": three.js scene of East Goshen Park Amphitheatre,
// laid out from the ground plan (THT-3) and the 8 PM / 8:30 PM renders.
// Hand-modelled: Stageline SAM 450 stage, VIP cabana pods, fire lane, tents, fence.
// CC0 Poly Haven assets (loaded at runtime): flood lights, street lamps, shrubs, outdoor tables, HDRI skies.
// Procedural: lawn bowl + grass blades, tree crowns, fireflies. Music + crickets are synthesized (no recordings).
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

const PH = "https://dl.polyhaven.org/file/ph-assets/";
const HDR = { dusk: PH + "HDRIs/hdr/1k/belfast_sunset_puresky_1k.hdr", night: PH + "HDRIs/hdr/1k/kloppenheim_06_1k.hdr" };
const MODELS = { flood: "flood_lights", lamp: "street_lamp_01", table: "outdoor_table_chair_set_01", shrub: "shrub_03" };
const gltfURL = (id) => `${PH}Models/gltf/1k/${id}/${id}_1k.gltf`;

function boot(root) {
  const host = root.querySelector(".amp3d-view"), status = root.querySelector(".amp3d-status"), labels = root.querySelector(".amp3d-labels");
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(1.75, devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#c9a98d"); scene.fog = new THREE.FogExp2("#b99d8a", 0.0032);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 900);
  camera.position.set(0, 30, 78);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 3, 0); controls.enableDamping = true; controls.dampingFactor = 0.06;
  controls.minDistance = 18; controls.maxDistance = 130; controls.maxPolarAngle = 1.38; controls.autoRotate = !RM; controls.autoRotateSpeed = 0.25;

  // ---------- lighting ----------
  const hemi = new THREE.HemisphereLight("#ffd9b8", "#2e3b24", 0.8); scene.add(hemi);
  const sun = new THREE.DirectionalLight("#ffb27a", 2.2); sun.position.set(-60, 40, -50); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80, far: 260 }); sun.shadow.bias = -0.0004;
  scene.add(sun);

  // ---------- terrain: lawn bowl rising away from the stage ----------
  const ground = (x, z) => {
    const r = Math.hypot(x, z - 2);
    let y = z > 6 ? (z - 6) * 0.11 + Math.max(0, r - 50) * 0.18 : Math.max(0, -z - 14) * 0.05;
    y += Math.sin(x * 0.07) * 0.35 + Math.cos(z * 0.05 + x * 0.02) * 0.4;
    return y;
  };
  const tex = (draw, w = 512, h = 512, rep = 1) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const grassTex = tex((g, w, h) => { g.fillStyle = "#3d6b2c"; g.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { const v = Math.random(); g.fillStyle = `hsl(${88 + v * 30},${40 + v * 25}%,${20 + Math.random() * 22}%)`; g.fillRect(Math.random() * w, Math.random() * h, 1.4, 3 + Math.random() * 4); } }, 512, 512, 40);
  const gGeo = new THREE.PlaneGeometry(320, 320, 200, 200); gGeo.rotateX(-Math.PI / 2);
  const gp = gGeo.attributes.position; for (let i = 0; i < gp.count; i++) gp.setY(i, ground(gp.getX(i), gp.getZ(i))); gGeo.computeVertexNormals();
  const lawn = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95 })); lawn.receiveShadow = true; scene.add(lawn);

  // grass blades (instanced, wind in the vertex shader)
  const blade = new THREE.BufferGeometry();
  blade.setAttribute("position", new THREE.Float32BufferAttribute([-0.05, 0, 0, 0.05, 0, 0, -0.03, 0.35, 0, 0.03, 0.35, 0, 0, 0.6, 0], 3));
  blade.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]); blade.computeVertexNormals();
  const bladeMat = new THREE.MeshStandardMaterial({ color: "#5a8f3a", roughness: 0.9, side: THREE.DoubleSide });
  const windU = { value: 0 };
  bladeMat.onBeforeCompile = (s) => { s.uniforms.uTime = windU; s.vertexShader = "uniform float uTime;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
    vec4 wp = instanceMatrix * vec4(0.0,0.0,0.0,1.0); float k = position.y / 0.6; transformed.x += sin(uTime*1.7 + wp.x*0.35 + wp.z*0.22) * 0.12 * k*k; transformed.z += cos(uTime*1.3 + wp.x*0.2) * 0.06 * k*k;`); };
  const NB = 60000, blades = new THREE.InstancedMesh(blade, bladeMat, NB), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
  for (let i = 0; i < NB; i++) {
    const a = -Math.PI * 0.42 + Math.random() * Math.PI * 0.84, r = 9 + Math.sqrt(Math.random()) * 52, x = Math.sin(a) * r, z = 4 + Math.cos(a) * r;
    e.set(0, Math.random() * Math.PI, (Math.random() - 0.5) * 0.3); q.setFromEuler(e); const s = 0.6 + Math.random() * 0.9;
    m4.compose(new THREE.Vector3(x, ground(x, z), z), q, new THREE.Vector3(s, s, s)); blades.setMatrixAt(i, m4);
    blades.setColorAt(i, col.setHSL(0.24 + Math.random() * 0.06, 0.45, 0.22 + Math.random() * 0.16));
  }
  blades.receiveShadow = true; scene.add(blades);

  // ---------- fire lane (curved ribbon behind the stage) ----------
  const lane = new THREE.Shape(); const R1 = 34, R2 = 42, a0 = -1.05, a1 = 1.05;
  for (let i = 0; i <= 40; i++) { const a = a0 + (a1 - a0) * i / 40; const p = [Math.sin(a) * R2, -Math.cos(a) * R2 + 22]; i ? lane.lineTo(...p) : lane.moveTo(...p); }
  for (let i = 40; i >= 0; i--) { const a = a0 + (a1 - a0) * i / 40; lane.lineTo(Math.sin(a) * R1, -Math.cos(a) * R1 + 22); }
  const laneGeo = new THREE.ShapeGeometry(lane, 40); laneGeo.rotateX(Math.PI / 2);
  const lp = laneGeo.attributes.position; for (let i = 0; i < lp.count; i++) lp.setY(i, ground(lp.getX(i), lp.getZ(i)) + 0.06);
  const laneMesh = new THREE.Mesh(laneGeo, new THREE.MeshStandardMaterial({ color: "#3b3b3e", roughness: 0.85, side: THREE.DoubleSide })); laneMesh.receiveShadow = true; scene.add(laneMesh);

  // ---------- Stageline SAM 450 (hand-modelled) ----------
  const black = new THREE.MeshStandardMaterial({ color: "#121214", roughness: 0.7 }), metal = new THREE.MeshStandardMaterial({ color: "#9aa0a6", metalness: 0.9, roughness: 0.35 });
  const stage = new THREE.Group(); scene.add(stage);
  const box = (w, h, d, m, x, y, z, g = stage) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  box(13, 1.4, 9, black, 0, 0.7, -1);               // deck
  box(13, 7.6, 0.3, black, 0, 5.2, -5.4);            // upstage scrim wall
  box(3.2, 9.5, 2.2, black, -8.3, 4.75, -1.6); box(3.2, 9.5, 2.2, black, 8.3, 4.75, -1.6); // side wings / sound towers
  box(4.5, 0.25, 1.6, black, 0, 0.12, 4.1); box(4.5, 0.25, 1.2, black, 0, 0.5, 3.6); box(4.5, 0.25, 1, black, 0, 0.85, 3.3); // stairs
  // roof truss: two square chords per edge + diagonal lacing
  const tube = (a, b, r = 0.06) => { const d = new THREE.Vector3().subVectors(b, a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), metal); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; stage.add(m); };
  const truss = (A, B, s = 0.45) => { const off = [[0, 0], [s, 0], [0, s], [s, s]]; off.forEach(([dy, dz]) => tube(new THREE.Vector3(A.x, A.y + dy, A.z + dz), new THREE.Vector3(B.x, B.y + dy, B.z + dz)));
    const n = Math.round(A.distanceTo(B) / 0.9); for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, p0 = A.clone().lerp(B, t0), p1 = A.clone().lerp(B, t1); tube(p0, p1.clone().setY(p1.y + s), 0.03); tube(new THREE.Vector3(p0.x, p0.y, p0.z + s), new THREE.Vector3(p1.x, p1.y + s, p1.z + s), 0.03); } };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  truss(V(-6.8, 9, 3.2), V(6.8, 9, 3.2)); truss(V(-6.8, 9, -5.2), V(6.8, 9, -5.2));
  [[-6.8, 3.2], [6.8, 3.2], [-6.8, -5.2], [6.8, -5.2]].forEach(([x, z]) => tube(V(x, 1.4, z), V(x, 9, z), 0.12));
  box(14, 0.15, 9, new THREE.MeshStandardMaterial({ color: "#1b1b1e", roughness: 0.6 }), 0, 9.9, -1); // roof skin
  // stage lights (spot + emissive heads), set per time of day
  const spots = []; const heads = new THREE.MeshStandardMaterial({ color: "#222", emissive: "#ffcf8a", emissiveIntensity: 0 });
  [[-5, 3.4, "#ffd2a1"], [-2, 3.4, "#ff6fb5"], [2, 3.4, "#8a7bff"], [5, 3.4, "#ffd2a1"]].forEach(([x, z, c]) => {
    const s = new THREE.SpotLight(c, 0, 40, 0.42, 0.55, 1.4); s.position.set(x, 8.7, z); s.target.position.set(x * 0.4, 1.4, -1.5); s.castShadow = false; stage.add(s, s.target); spots.push(s);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.5, 12), heads); h.position.set(x, 8.65, z); stage.add(h); });
  const wash = new THREE.PointLight("#ffb784", 0, 30, 1.6); wash.position.set(0, 4, 6); stage.add(wash);
  // low-lying stage haze (sprites)
  const hazeTex = tex((g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, "rgba(255,255,255,.55)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, w, h); }, 128, 128, 1);
  const haze = []; for (let i = 0; i < 14; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: hazeTex, transparent: true, opacity: 0, depthWrite: false, color: "#ffd9c4" })); sp.position.set(-6 + Math.random() * 12, 1.8 + Math.random() * 1.2, -2 + Math.random() * 5); sp.scale.setScalar(5 + Math.random() * 4); scene.add(sp); haze.push(sp); }

  // ---------- VIP cabana pods (lathe shells + cushions) ----------
  const shellGeo = new THREE.LatheGeometry([0, .2, .5, .8, 1, 1.15, 1.2].map((y, i) => new THREE.Vector2(0.15 + Math.sin(i / 6 * Math.PI * 0.62) * 1.35, y * 1.6)), 32, 0, Math.PI * 1.35);
  const white = new THREE.MeshStandardMaterial({ color: "#f3f0ea", roughness: 0.55, side: THREE.DoubleSide }), wood = new THREE.MeshStandardMaterial({ color: "#5b3f2a", roughness: 0.8 });
  const cabanas = new THREE.Group(); scene.add(cabanas);
  const pod = (x, z) => { const g = new THREE.Group(); const sh = new THREE.Mesh(shellGeo, white); sh.rotation.y = Math.atan2(-x, -z) + Math.PI * 0.82; sh.position.y = 0.35; sh.castShadow = true; g.add(sh);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.6, 0.4, 28), wood); base.position.y = 0.2; base.castShadow = true; g.add(base);
    const cush = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.28, 28), white); cush.position.y = 0.52; g.add(cush);
    g.position.set(x, ground(x, z), z); cabanas.add(g); };
  [[-13, 3], [-15.5, 6.5], [-10.5, 7], [-13, 10.5], [-17.5, 2.5], [13, 3], [15.5, 6.5], [10.5, 7], [13, 10.5], [17.5, 2.5]].forEach(([x, z]) => pod(x, z));

  // ---------- trees: perimeter arc from the ground plan + forest behind ----------
  const barkTex = tex((g, w, h) => { g.fillStyle = "#4a3a2c"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${20 + Math.random() * 40},${15 + Math.random() * 30},10,.5)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 10 + Math.random() * 30); } }, 128, 256, 1);
  const trunkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.95 });
  const leafMats = ["#2f5a24", "#3c6b2a", "#4b7a30", "#3a6233"].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true }));
  const crownGeo = (() => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + 0.18 * Math.sin(v.x * 5.1) * Math.cos(v.y * 4.3 + v.z * 3.7); p.setXYZ(i, v.x * n, v.y * n * 0.85, v.z * n); } g.computeVertexNormals(); return g; })();
  const trees = new THREE.Group(); scene.add(trees);
  const tree = (x, z, s = 1) => { const g = new THREE.Group(), y = ground(x, z); const h = 5 + Math.random() * 3;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * s, 0.45 * s, h * s, 8), trunkMat); tr.position.y = h * s / 2; tr.castShadow = true; g.add(tr);
    const n = 5 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) { const c = new THREE.Mesh(crownGeo, leafMats[i % 4]); const r = (2 + Math.random() * 1.8) * s;
      c.scale.set(r, r * 0.9, r); c.position.set((Math.random() - 0.5) * 3 * s, (h + 1 + Math.random() * 3) * s, (Math.random() - 0.5) * 3 * s); c.rotation.y = Math.random() * 6; c.castShadow = true; c.receiveShadow = true; g.add(c); }
    g.position.set(x, y - 0.2, z); g.userData.sway = Math.random() * 6; trees.add(g); };
  for (let i = 0; i < 17; i++) { const a = -2.1 + i * 4.2 / 16, r = 34 + (i % 2) * 6; tree(Math.sin(a) * r, 6 - Math.cos(a) * r, 0.9 + Math.random() * 0.3); }
  for (let i = 0; i < 46; i++) { const a = -1.6 + Math.random() * 3.2, r = 52 + Math.random() * 40; tree(Math.sin(a) * r, -Math.cos(a) * r + 10, 1.1 + Math.random() * 0.6); }
  for (let i = 0; i < 26; i++) { const a = Math.random() * Math.PI * 2, r = 95 + Math.random() * 50; tree(Math.cos(a) * r, Math.sin(a) * r, 1.2 + Math.random() * 0.6); }

  // ---------- Foodie Village tents + restrooms, entry & bag check ----------
  const canvas = new THREE.MeshStandardMaterial({ color: "#f7f5f0", roughness: 0.6, side: THREE.DoubleSide });
  const tent = (x, z, w = 4) => { const g = new THREE.Group(); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), metal); l.position.set(a * w / 2, 1.2, b * w / 2); g.add(l); });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.72, 1.2, 4, 1, true), canvas); roof.rotation.y = Math.PI / 4; roof.position.y = 3; roof.castShadow = true; g.add(roof);
    const val = new THREE.Mesh(new THREE.BoxGeometry(w, 0.35, 0.02), canvas); val.position.set(0, 2.25, w / 2); g.add(val);
    g.position.set(x, ground(x, z), z); g.rotation.y = -0.5; scene.add(g); };
  [[30, -22], [34, -19], [38, -16], [26, -25]].forEach(([x, z]) => tent(x, z));
  tent(26, 16, 3); tent(-10, -12, 3); tent(10, -12, 3); // entry/bag check, props, meeting tents
  box(8, 3, 4, new THREE.MeshStandardMaterial({ color: "#c9b8a2", roughness: 0.8 }), 44, ground(44, -26) + 1.5, -26, scene); // restrooms
  // bike-rack perimeter fence along the lawn arc
  const rack = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 1.1, 0.06), new THREE.MeshStandardMaterial({ color: "#8c9196", metalness: 0.6, roughness: 0.4, transparent: true, opacity: 0.8 }), 70);
  for (let i = 0; i < 70; i++) { const a = -1.32 + i * 2.64 / 69, r = 44, x = Math.sin(a) * r, z = 6 + Math.cos(a) * r; m4.compose(new THREE.Vector3(x, ground(x, z) + 0.55, z), q.setFromEuler(e.set(0, a + Math.PI / 2, 0)), new THREE.Vector3(1, 1, 1)); rack.setMatrixAt(i, m4); }
  scene.add(rack);

  // ---------- string lights over the lawn ----------
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshStandardMaterial({ color: "#fff1c9", emissive: "#ffc76b", emissiveIntensity: 0 }), 600);
  let bi = 0; const wireMat = new THREE.LineBasicMaterial({ color: "#222" });
  for (let row = 0; row < 5; row++) { const z = 9 + row * 6.5, w = 16 + row * 5, pts = [];
    for (let i = 0; i <= 60; i++) { const t = i / 60, x = -w + t * 2 * w, y = ground(x, z) + 6.2 - Math.sin(t * Math.PI) * 1.6; pts.push(new THREE.Vector3(x, y, z)); if (i % 1 === 0 && bi < 600) { m4.makeTranslation(x, y - 0.18, z); bulbs.setMatrixAt(bi++, m4); } }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
    [-w, w].forEach((x) => { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 6.6, 6), wood); pole.position.set(x, ground(x, z) + 3.3, z); pole.castShadow = true; scene.add(pole); }); }
  bulbs.count = bi; scene.add(bulbs);

  // ---------- fireflies ----------
  const ffN = 220, ffGeo = new THREE.BufferGeometry(), ffP = new Float32Array(ffN * 3), ffSeed = [];
  for (let i = 0; i < ffN; i++) { const x = (Math.random() - 0.5) * 90, z = Math.random() * 60 - 10; ffP.set([x, ground(x, z) + 0.6 + Math.random() * 3, z], i * 3); ffSeed.push(Math.random() * 6); }
  ffGeo.setAttribute("position", new THREE.BufferAttribute(ffP, 3));
  const ff = new THREE.Points(ffGeo, new THREE.PointsMaterial({ color: "#e9ff8a", size: 0.28, map: hazeTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  scene.add(ff);

  // ---------- CC0 models from Poly Haven (optional; scene stands without them) ----------
  const lm = new THREE.LoadingManager(); lm.setURLModifier((u) => u.replace(/Models\/gltf\/1k\/([^/]+)\/textures\//, "Models/jpg/1k/$1/").replace(/Models\/gltf\/1k\/([^/]+)\/\1\.bin/, "Models/gltf/4k/$1/$1.bin")); const loader = new GLTFLoader(lm); let loaded = 0; const want = 4;
  const place = (id, spots, fit) => loader.load(gltfURL(id), (g) => { const m = g.scene; m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const bb = new THREE.Box3().setFromObject(m), size = bb.getSize(new THREE.Vector3()), k = fit / Math.max(size.y, 0.001);
    spots.forEach(([x, z, ry, s = 1, y]) => { const c = m.clone(); c.scale.setScalar(k * s); c.rotation.y = ry; c.position.set(x, y ?? ground(x, z), z); scene.add(c); });
    loaded++; status.textContent = loaded < want ? `Loading park furniture… ${loaded}/${want}` : ""; }, undefined, () => { loaded++; });
  place(MODELS.flood, [[-12, 14, Math.PI, 1], [12, 14, Math.PI, 1]], 6.5);
  place(MODELS.lamp, Array.from({ length: 7 }, (_, i) => { const a = -0.95 + i * 0.32; return [Math.sin(a) * 45, -Math.cos(a) * 45 + 22, -a]; }), 5.5);
  place(MODELS.table, [[29, -16, 0.3], [33, -13, 1.1], [26, -19, 2.2], [36, -10, 0.7], [31, -9, 1.8]], 1.0);
  place(MODELS.shrub, [[-7, 4.5, 0], [7, 4.5, 1], [-10.5, -3, 2], [10.5, -3, 3], [-4, 5, 4], [4, 5, 5]], 1.3);

  // ---------- skies: two HDRIs (8 PM dusk, 8:30 PM night) ----------
  const pmrem = new THREE.PMREMGenerator(renderer); const env = {};
  const loadSky = (k) => new Promise((res) => { if (env[k]) return res(env[k]); new RGBELoader().load(HDR[k], (t) => { t.mapping = THREE.EquirectangularReflectionMapping; env[k] = { bg: t, env: pmrem.fromEquirectangular(t).texture }; res(env[k]); }, undefined, () => res(null)); });

  // ---------- post: bloom ----------
  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.5, 0.6, 0.82); composer.addPass(bloom); composer.addPass(new OutputPass());

  // ---------- time of day ----------
  let mode = "dusk";
  async function setTime(k) {
    mode = k; root.querySelectorAll("[data-time]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.time === k));
    const night = k === "night"; const s = await loadSky(k);
    if (s) { scene.background = s.bg; scene.environment = s.env; scene.backgroundIntensity = night ? 0.35 : 0.9; scene.environmentIntensity = night ? 0.25 : 0.7; }
    else { scene.background = new THREE.Color(night ? "#0b1024" : "#e9b48f"); }
    scene.fog.color.set(night ? "#0d1226" : "#c9a088"); scene.fog.density = night ? 0.004 : 0.0028;
    sun.intensity = night ? 0.05 : 2.2; hemi.intensity = night ? 0.18 : 0.8; hemi.color.set(night ? "#7d8cc9" : "#ffd9b8");
    renderer.toneMappingExposure = night ? 1.0 : 0.85; bloom.strength = night ? 0.9 : 0.35;
    spots.forEach((sp) => sp.intensity = night ? 260 : 90); wash.intensity = night ? 60 : 15; heads.emissiveIntensity = night ? 6 : 2;
    bulbs.material.emissiveIntensity = night ? 5 : 1.4; ff.material.opacity = night ? 0.95 : 0; haze.forEach((h) => h.material.opacity = night ? 0.22 : 0.08);
    music.night(night);
  }
  root.querySelectorAll("[data-time]").forEach((b) => b.onclick = () => setTime(b.dataset.time));

  // ---------- views: lookout perch / inside (walk) / from the stage / map ----------
  const VIEWS = {
    perch: { pos: [0, 30, 78], tgt: [0, 3, 0], orbit: true },
    inside: { pos: [3, 1.7, 22], tgt: [0, 3.5, 0], walk: true },
    stage: { pos: [0, 3.2, 1.5], tgt: [0, 2.5, 30], orbit: false },
    map: { pos: [0, 125, 11.95], tgt: [0, 0, 12], orbit: false, map: true },
  };
  let view = "perch", tween = null, yaw = 0, pitch = 0;
  const keys = {};
  function go(k) {
    view = k; const v = VIEWS[k]; root.querySelectorAll("[data-view]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === k));
    root.classList.toggle("walking", !!v.walk); labels.hidden = !v.map && k !== "perch";
    tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...v.pos), t1: new THREE.Vector3(...v.tgt) };
    controls.enabled = false; controls.autoRotate = false;
    music.focus(v.walk ? 1 : k === "stage" ? 0.8 : 0.45);
  }
  root.querySelectorAll("[data-view]").forEach((b) => b.onclick = () => go(b.dataset.view));
  // walk-mode look + move
  let drag = null;
  renderer.domElement.addEventListener("pointerdown", (ev) => { if (view === "inside") { drag = [ev.clientX, ev.clientY]; renderer.domElement.setPointerCapture(ev.pointerId); } });
  renderer.domElement.addEventListener("pointermove", (ev) => { if (drag && view === "inside") { yaw -= (ev.clientX - drag[0]) * 0.004; pitch = Math.max(-0.6, Math.min(0.5, pitch - (ev.clientY - drag[1]) * 0.003)); drag = [ev.clientX, ev.clientY]; } });
  addEventListener("pointerup", () => drag = null);
  root.addEventListener("keydown", (ev) => { keys[ev.key.toLowerCase()] = true; if (view === "inside" && /^(arrow|w|a|s|d)/.test(ev.key.toLowerCase())) ev.preventDefault(); });
  root.addEventListener("keyup", (ev) => { keys[ev.key.toLowerCase()] = false; });
  root.querySelectorAll("[data-walk]").forEach((b) => { const k = b.dataset.walk; b.onpointerdown = () => keys[k] = true; b.onpointerup = b.onpointerleave = () => keys[k] = false; });

  // ---------- map labels (projected each frame) ----------
  const LBL = [["Stageline SAM 450", 0, 10, -1], ["VIP Cabanas", -14, 2, 6], ["VIP Cabanas", 14, 2, 6], ["Lawn · blankets & chairs", 0, 3, 22], ["Fire lane", -22, 1, -6],
    ["Foodie Village", 32, 4, -18], ["Restrooms", 44, 4, -26], ["Entry · bag check & magnetometer", 26, 4, 16], ["Emergency exit", -30, 2, 32], ["Emergency exit", 30, 2, 34], ["Props & meeting tents", 0, 4, -12]];
  labels.innerHTML = LBL.map(([t]) => `<span>${t}</span>`).join("");
  const lblEls = [...labels.children], v3 = new THREE.Vector3();

  // ---------- music: generative, synthesized in the browser (copyright-free) ----------
  const music = (() => {
    let A = null, out, rev, on = false, nightOn = false, focusG, timer = null, cricket = null;
    const notes = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 69], [48, 55, 59, 62, 64], [50, 53, 57, 60, 67]]; // Am9, Fmaj7, Cmaj9, Dm7
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    function init() {
      A = new (window.AudioContext || window.webkitAudioContext)(); out = A.createGain(); out.gain.value = 0; focusG = A.createGain(); focusG.gain.value = 0.45;
      rev = A.createConvolver(); const len = A.sampleRate * 3.5, ir = A.createBuffer(2, len, A.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      rev.buffer = ir; const wet = A.createGain(); wet.gain.value = 0.55; rev.connect(wet).connect(out); out.connect(focusG).connect(A.destination);
    }
    function pad(when, chord, dur) {
      chord.slice(0, 4).forEach((m, i) => { [-6, 6].forEach((det) => { const o = A.createOscillator(), g = A.createGain(), f = A.createBiquadFilter(); o.type = "sawtooth"; o.frequency.value = hz(m - 12); o.detune.value = det;
        f.type = "lowpass"; f.frequency.value = 700; f.Q.value = 0.3; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(0.018, when + 2.5); g.gain.setValueAtTime(0.018, when + dur - 2.5); g.gain.linearRampToValueAtTime(0, when + dur);
        o.connect(f).connect(g); g.connect(out); g.connect(rev); o.start(when); o.stop(when + dur + 0.1); }); });
    }
    function pluck(when, m, v = 0.07) { const o = A.createOscillator(), o2 = A.createOscillator(), g = A.createGain(); o.type = "sine"; o2.type = "triangle"; o.frequency.value = hz(m); o2.frequency.value = hz(m) * 2.001;
      g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(v, when + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, when + 2.6); const g2 = A.createGain(); g2.gain.value = 0.18;
      o.connect(g); o2.connect(g2).connect(g); g.connect(out); g.connect(rev); o.start(when); o2.start(when); o.stop(when + 2.8); o2.stop(when + 2.8); }
    let bar = 0;
    function schedule() { const t = A.currentTime + 0.1, chord = notes[bar % 4], len = 7.2; pad(t, chord, len + 1.5);
      const scale = chord.concat(chord.map((m) => m + 12)); for (let i = 0; i < 8; i++) if (Math.random() < 0.55) pluck(t + i * 0.9 + Math.random() * 0.05, scale[Math.floor(Math.random() * scale.length)] + 12, 0.035 + Math.random() * 0.03);
      pluck(t, chord[0] - 12, 0.06); bar++; timer = setTimeout(schedule, len * 1000); }
    function crickets() { if (!nightOn || !on) return; const t = A.currentTime; for (let k = 0; k < 3; k++) { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = 4300 + Math.random() * 600;
        g.gain.setValueAtTime(0, t + k * 0.07); g.gain.linearRampToValueAtTime(0.012, t + k * 0.07 + 0.01); g.gain.linearRampToValueAtTime(0, t + k * 0.07 + 0.05); o.connect(g).connect(out); o.start(t + k * 0.07); o.stop(t + k * 0.07 + 0.06); }
      cricket = setTimeout(crickets, 700 + Math.random() * 900); }
    return {
      toggle(btn) { if (!A) init(); on = !on; A.resume(); out.gain.setTargetAtTime(on ? 0.9 : 0, A.currentTime, 0.8); btn.setAttribute("aria-pressed", on); btn.textContent = on ? "Music on" : "Music off";
        if (on && !timer) schedule(); if (!on) { clearTimeout(timer); timer = null; } if (on) crickets(); },
      focus(v) { if (A) focusG.gain.setTargetAtTime(v, A.currentTime, 1.2); },
      night(n) { nightOn = n; if (A && on && n) { clearTimeout(cricket); crickets(); } },
      stop() { if (A && on) { out.gain.setTargetAtTime(0, A.currentTime, 0.5); } },
      resume() { if (A && on) out.gain.setTargetAtTime(0.9, A.currentTime, 0.8); },
    };
  })();
  const mBtn = root.querySelector("[data-music]"); mBtn.onclick = () => music.toggle(mBtn);

  // ---------- expand (fullscreen) ----------
  const ex = root.querySelector("[data-expand]");
  ex.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (root.requestFullscreen) root.requestFullscreen().catch(() => root.classList.toggle("max")); else root.classList.toggle("max"); };
  document.addEventListener("fullscreenchange", () => { ex.textContent = document.fullscreenElement ? "Exit full screen" : "Expand"; });

  // ---------- loop ----------
  function resize() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); composer.setSize(w, h); bloom.resolution.set(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(host); resize();
  let visible = false; new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (!visible) music.stop(); else music.resume(); }).observe(root);
  const clock = new THREE.Clock(), fwd = new THREE.Vector3(), right = new THREE.Vector3();
  function frame() {
    requestAnimationFrame(frame); if (!visible) return;
    const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime; windU.value = t;
    if (tween) { tween.t = Math.min(1, tween.t + dt / 2.2); const k = tween.t < 0.5 ? 4 * tween.t ** 3 : 1 - Math.pow(-2 * tween.t + 2, 3) / 2;
      camera.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.t0, tween.t1, k); camera.lookAt(controls.target);
      if (tween.t >= 1) { const v = VIEWS[view]; tween = null; if (v.walk) { const d = new THREE.Vector3().subVectors(controls.target, camera.position); yaw = Math.atan2(d.x, d.z); pitch = Math.asin(d.y / d.length()); } controls.enabled = !!v.orbit; controls.autoRotate = !!v.orbit && !RM; } }
    else if (view === "inside") {
      const sp = (keys.shift ? 9 : 4.5) * dt; fwd.set(Math.sin(yaw), 0, Math.cos(yaw)); right.set(Math.cos(yaw), 0, -Math.sin(yaw));
      if (keys.w || keys.arrowup) camera.position.addScaledVector(fwd, sp); if (keys.s || keys.arrowdown) camera.position.addScaledVector(fwd, -sp);
      if (keys.a || keys.arrowleft) camera.position.addScaledVector(right, sp); if (keys.d || keys.arrowright) camera.position.addScaledVector(right, -sp);
      const r = Math.hypot(camera.position.x, camera.position.z - 4); if (r > 43) { camera.position.x *= 43 / r; camera.position.z = 4 + (camera.position.z - 4) * 43 / r; }
      if (camera.position.z < 6.5 && Math.abs(camera.position.x) < 7.5) camera.position.z = 6.5;
      camera.position.y = ground(camera.position.x, camera.position.z) + 1.7 + Math.sin(t * 6) * (keys.w || keys.s ? 0.03 : 0);
      controls.target.set(camera.position.x + Math.sin(yaw) * Math.cos(pitch), camera.position.y + Math.sin(pitch), camera.position.z + Math.cos(yaw) * Math.cos(pitch)); camera.lookAt(controls.target);
    } else controls.update();
    trees.children.forEach((g, i) => g.rotation.z = Math.sin(t * 0.6 + g.userData.sway) * 0.012);
    if (ff.material.opacity > 0) { const p = ffGeo.attributes.position; for (let i = 0; i < ffN; i++) { p.array[i * 3 + 1] += Math.sin(t * 0.9 + ffSeed[i]) * 0.004; p.array[i * 3] += Math.cos(t * 0.5 + ffSeed[i]) * 0.006; } p.needsUpdate = true; ff.material.size = 0.22 + Math.sin(t * 3) * 0.06; }
    haze.forEach((h, i) => { h.position.x += Math.sin(t * 0.2 + i) * 0.004; });
    spots.forEach((s, i) => { s.target.position.x = Math.sin(t * 0.35 + i * 1.7) * 3; });
    if (!labels.hidden) { const w = host.clientWidth, h = host.clientHeight; LBL.forEach(([, x, y, z], i) => { v3.set(x, ground(x, z) + y, z).project(camera); const el = lblEls[i]; const vis = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05;
      el.style.opacity = vis ? 1 : 0; el.style.transform = `translate(-50%,-100%) translate(${(v3.x * 0.5 + 0.5) * w}px,${(-v3.y * 0.5 + 0.5) * h}px)`; }); }
    composer.render(dt);
  }
  setTime("dusk").then(() => { status.textContent = ""; }); frame();
}

function start() {
  document.querySelectorAll(".amp3d:not([data-booted])").forEach((root) => {
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); root.dataset.booted = "1"; try { boot(root); } catch (err) { root.querySelector(".amp3d-status").textContent = "3D view needs WebGL: " + err.message; } } }, { rootMargin: "300px" });
    io.observe(root);
  });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
