// SGS prairie + stage reveal: a real-time 3D scene (three.js) behind the willow curtain.
// Drop-in for the 2D meadow: driven by window.__pv (0..1 intro progress) and window.__cur (homepage beats).
// Daytime framing follows the client's prairie photo; the camera then travels into the stage reference framing.
// Trees: ez-tree (MIT). Skies: Poly Haven (CC0). Grass, stage, fog, beams and willow are generated here.
import * as THREE from "three";
import { Tree } from "ez-tree-lib/tree.js";
import oakMedium from "ez-tree-lib/presets/oak_medium.json";
import ashLarge from "ez-tree-lib/presets/ash_large.json";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import skyDay from "./assets/sky_day.jpg";
import skySunset from "./assets/sky_sunset.jpg";

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), C = (h) => new THREE.Color(h);
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, v) => { const k = cl((v - a) / (b - a)); return k * k * (3 - 2 * k); };
let seed = 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- terrain: near-flat field, gently rolling, rising behind the grove ---------- */
const GH = `float gh(vec2 p){float k=smoothstep(16.,46.,length(p*vec2(.8,1.)));return k*(.42*sin(p.x*.045+.7)*cos(p.y*.05)+.22*sin(p.x*.11+p.y*.07))+max(0.,-p.y-24.)*.035;}`;
const gh = (x, z) => { const k = ss(16, 46, Math.hypot(x * .8, z)); return k * (.42 * Math.sin(x * .045 + .7) * Math.cos(z * .05) + .22 * Math.sin(x * .11 + z * .07)) + Math.max(0, -z - 24) * .035; };
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;

/* ---------- one lighting model for everything ---------- */
const PINK = C("#ff1f8f"), BLUE = C("#2a35ff"), AMBER = C("#ff7a1c"), VIOLET = C("#9a1fff"), RED = C("#ff2a3c");
// ground floods: x, z, height, radius, colour, power
const FLOODS = [
  [14.8, 13.4, .4, 7.5, AMBER, 4.2], [21, 12.4, 1, 9.5, BLUE, 5], [13.2, 10, 8, 8, PINK, 2.6], [19, 13, 13, 8, RED, 1.6],
  [-14.2, -7, 2, 10, BLUE, 5], [-10, -9, 10, 10, PINK, 3.4], [-13, 4, .4, 7, PINK, 4], [-19, 3.6, .4, 7, AMBER, 3.6],
  [13, -8, 3, 10, AMBER, 3.6], [19, -8, 9, 11, PINK, 4], [8, -16, 11, 11, BLUE, 4], [-4, -18, 11, 11, VIOLET, 3],
  [-24, 8, .4, 7, AMBER, 3.4], [-34, -1, 1, 9, RED, 3], [30, 5, .6, 9, VIOLET, 4],
];
const NL = FLOODS.length + 1;
const U = {
  uTime: { value: 0 }, uSunDir: { value: V3(.45, .5, -.6).normalize() }, uSunCol: { value: C("#fff") }, uAT: { value: C("#fff") }, uAB: { value: C("#fff") },
  uFog: { value: C("#fff") }, uFogD: { value: .004 }, uLP: { value: [] }, uLC: { value: [] }, uMist: { value: 0 }, uMistC: { value: C("#000") }, uCam: { value: V3() }, uNight: { value: 0 },
};
for (const [x, z, y, r] of FLOODS) { U.uLP.value.push(new THREE.Vector4(x, gh(x, z) + y, z, r)); U.uLC.value.push(new THREE.Vector3()); }
U.uLP.value.push(new THREE.Vector4(0, 3.4, 8, 13)); U.uLC.value.push(new THREE.Vector3());
const LIGHT = `uniform vec3 uSunDir,uSunCol,uAT,uAB;uniform vec4 uLP[${NL}];uniform vec3 uLC[${NL}];
vec3 lit(vec3 p,vec3 n,float w){vec3 c=mix(uAB,uAT,n.y*.5+.5)+uSunCol*max(0.,(dot(n,uSunDir)+w)/(1.+w));
for(int i=0;i<${NL};i++){vec3 d=uLP[i].xyz-p;float r2=dot(d,d),q=1.+r2/(uLP[i].w*uLP[i].w);c+=uLC[i]*max(0.,(dot(n,d*inversesqrt(r2+.01))+w)/(1.+w))/(q*q);}return c;}`;
const FOG = `uniform vec3 uFog,uMistC,uCam;uniform float uFogD,uMist;
vec3 fogd(vec3 c,vec3 p){float d=distance(p,uCam);c=mix(uFog,c,exp(-d*uFogD));float m=uMist*exp(-max(0.,p.y)*.55)*smoothstep(8.,40.,d)*exp(-dot(p.xz-vec2(0.,8.),p.xz-vec2(0.,8.))*.0011);return c+uMistC*m;}`;
const mat = (vs, fs, uni = {}, o = {}) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: { ...U, ...uni }, ...o });

/* ---------- American sycamore foliage: a sprig of broad, toothed, five-lobed leaves, drawn once ---------- */
function sycamoreSprig() {
  const c = document.createElement("canvas"); c.width = c.height = 1024; const g = c.getContext("2d");
  const LOBES = [[0, 1], [.86, .86], [-.86, .86], [1.75, .56], [-1.75, .56]];
  const rad = (a) => { let r = .30; for (const [b, l] of LOBES) { const d = Math.abs(a - b); r = Math.max(r, l * Math.pow(Math.max(0, 1 - d / .62), .62)); } return r * (1 + .055 * Math.sin(a * 31)); };
  const leaf = (x, y, s, rot, hue, lt) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    g.beginPath(); for (let i = 0; i <= 150; i++) { const a = -2.75 + 5.5 * i / 150, q = rad(a); g.lineTo(Math.sin(a) * q, -Math.cos(a) * q); } g.lineTo(0, .06); g.closePath();
    const gr = g.createRadialGradient(-.2, -.3, .05, 0, -.2, 1.1); gr.addColorStop(0, `hsl(${hue},38%,${lt + 9}%)`); gr.addColorStop(1, `hsl(${hue - 6},42%,${lt - 5}%)`); g.fillStyle = gr; g.fill();
    g.strokeStyle = `hsla(${hue - 14},36%,${lt + 24}%,.75)`; g.lineCap = "round"; for (const [a, l] of LOBES) { g.lineWidth = .022; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * l * .9, -Math.cos(a) * l * .9); g.stroke(); g.lineWidth = .010; for (const t of [.35, .55, .73]) for (const k of [-.55, .55]) { g.beginPath(); g.moveTo(Math.sin(a) * l * t, -Math.cos(a) * l * t); g.lineTo(Math.sin(a) * l * t + Math.sin(a + k) * .2 * l, -Math.cos(a) * l * t - Math.cos(a + k) * .2 * l); g.stroke(); } } g.restore(); };
  g.strokeStyle = "#7a6a48"; g.lineCap = "round"; g.lineWidth = 9; g.beginPath(); g.moveTo(512, 1016); g.quadraticCurveTo(540, 640, 500, 210); g.stroke();
  const L = [[330, 800, 150, -1.0], [700, 760, 165, .95], [270, 560, 170, -1.15], [745, 520, 175, 1.05], [400, 640, 140, -.35], [610, 610, 150, .4], [330, 330, 165, -.75], [680, 300, 165, .7], [500, 400, 175, -.05], [505, 215, 170, .06]];
  g.lineWidth = 5; for (const [x, y] of L) { g.beginPath(); g.moveTo(516, Math.min(1000, y + 130)); g.lineTo(x, y); g.stroke(); }
  for (const [x, y, s, a] of L) leaf(x, y, s, a, 76 + R() * 16, 30 + R() * 12);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function boot(canvas, small) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", stencil: false });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.info.autoReset = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, .3, 900);
  const TL = new THREE.TextureLoader(), waits = [];
  const load = (u, srgb = true) => { let t; waits.push(new Promise((ok) => { t = TL.load(u, ok, undefined, ok); })); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const T = { day: load(skyDay), set: load(skySunset), leaf: sycamoreSprig() };

  /* sky */
  const skyU = { uDay: { value: T.day }, uSet: { value: T.set }, uMix: { value: 0 }, uSkyB: { value: 1 }, uStar: { value: 0 }, uGlow: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 48, 32), mat(`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
    `varying vec3 vD;uniform sampler2D uDay,uSet;uniform float uMix,uSkyB,uStar,uGlow,uTime;uniform vec3 uFog;${NOISE}
    void main(){vec3 d=normalize(vD);float az=atan(d.x,-d.z),el=asin(d.y);vec2 uv=vec2(.5+az/2.7925,clamp(el/.873,.004,.996));uv.x=1.-abs(1.-mod(uv.x,2.));
    vec2 u2=vec2(uv.x,uv.y*1.75);u2.y=min(.996,1.-abs(1.-u2.y));vec3 a=texture2D(uDay,u2).rgb;a=pow(max(a,vec3(1e-5)),vec3(1.18))*1.45;vec3 b=texture2D(uSet,uv).rgb*1.35;vec3 c=mix(a,b,uMix)*uSkyB;
    vec3 n=mix(vec3(.0035,.0045,.016),vec3(.0012,.0018,.008),smoothstep(0.,.7,el));c+=n*uStar;
    vec2 g=vec2(az,el)*70.,id=floor(g),f=fract(g)-.5;float r=h21(id);vec2 o=(vec2(h21(id+3.1),h21(id+7.7))-.5)*.7;float s=step(.9,r)*smoothstep(.085*(.4+r*.6),.0,length(f-o))*(.55+.45*sin(uTime*1.4+r*400.));
    c+=vec3(.75,.85,1.)*s*uStar*smoothstep(.08,.3,el)*1.6*fract(r*77.);
    c+=vec3(.16,.02,.12)*uGlow*exp(-el*6.)*exp(-az*az*3.);
    c=mix(c,uFog,smoothstep(.05,-.01,el)*.6);gl_FragColor=vec4(c,1.);}`, skyU, { side: THREE.BackSide, depthWrite: false })); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

  /* ground */
  const TREES = [ // x, z, height, model, yaw
    [17.5, 10, 18.5, 0, 1.1], [-15.5, -13, 23, 1, .4], [-17, 0, 14.5, 2, 2], [16.5, -13, 22.5, 0, 3.6], [6, -21, 23, 1, 5], [-25.5, 5, 13, 2, 1], [32, 1, 16, 1, 2.2], [-36, -5, 16, 0, 3.1],
    [-5, -24, 21, 0, 4.4], [27, -13, 17, 2, .2], [44, -9, 17, 0, .9], [-49, -16, 16, 1, 5.2]];
  const TS = TREES.map((t) => new THREE.Vector3(t[0], t[1], t[2] * .33));
  const GCOL = `vec3 gcol(vec2 p){float a=fbm(p*.11),b=fbm(p*.9+3.),c=vn(p*6.);vec3 g=mix(vec3(.055,.092,.022),vec3(.145,.182,.048),a*1.25);g=mix(g,vec3(.19,.19,.06),smoothstep(.56,.82,b)*.45);
    float far=smoothstep(-14.,-60.,p.y);g=mix(g,vec3(.15,.205,.062),far*.65);return g*(.78+.44*c*(1.-far*.6));}`;
  const gg = new THREE.PlaneGeometry(640, 400, 200, 200); gg.rotateX(-Math.PI / 2); gg.translate(0, 0, -40);
  const ground = new THREE.Mesh(gg, mat(`varying vec3 vP;${GH}void main(){vP=position;vP.y=gh(position.xz);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    `varying vec3 vP;uniform vec3 uTS[${TS.length}];uniform float uSt;${NOISE}${LIGHT}${FOG}${GCOL}
    float path(vec2 p,float x0,float k,float z0){float x=x0+k*sin((p.y-z0)*.045)*9.+(p.y-z0)*k*.9;return smoothstep(2.1,1.2,abs(p.x-x))*smoothstep(z0+26.,z0+8.,p.y)*smoothstep(z0-46.,z0-30.,p.y);}
    void main(){vec2 p=vP.xz;vec3 g=gcol(p);float d=distance(vP,uCam);g*=mix(.42,1.,smoothstep(6.,46.,d));
    float ph=max(path(p,-62.,.8,-34.),path(p,50.,-.8,-30.));g=mix(g,vec3(.42,.38,.31),ph*.85);
    float sh=1.;for(int i=0;i<${TS.length};i++){vec2 q=p-uTS[i].xy;sh*=1.-.5*exp(-dot(q,q)/(uTS[i].z*uTS[i].z));}
    vec2 sq=max(abs(p-vec2(0.,0.))-vec2(10.,5.),0.);sh*=1.-.75*uSt*exp(-dot(sq,sq)*.5);
    vec3 n=normalize(vec3((vn(p*3.)-.5)*.5,1.,(vn(p*3.+9.)-.5)*.5));vec3 c=g*lit(vP,n,.12)*sh;gl_FragColor=vec4(fogd(c,vP),1.);}`, { uTS: { value: TS }, uSt: { value: 0 } })); scene.add(ground);

  /* grass: wind-blown tufts, tiled around the camera so density never runs out */
  const tuft = (blades, segs, spread) => { const p = [], b = [], ix = [];
    for (let k = 0; k < blades; k++) { const a = R() * 6.283, ox = (R() - .5) * spread, oz = (R() - .5) * spread, h = .55 + R() * .6, lean = .25 + R() * .75, w = .5 + R() * .5, s0 = p.length / 3, dr = R();
      for (let i = 0; i <= segs; i++) { const t = i / segs, y = h * (t - lean * .28 * t * t * t), f = lean * t * t * h * .85, hw = w * (1 - t * t * .94); for (const s of i === segs ? [0] : [-1, 1]) { p.push(ox + Math.cos(a) * f, y, oz + Math.sin(a) * f); b.push(t, -Math.sin(a) * s * hw, Math.cos(a) * s * hw, dr); } }
      for (let i = 0; i < segs; i++) { const q = s0 + i * 2; if (i === segs - 1) ix.push(q, q + 1, q + 2); else ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("aB", new THREE.Float32BufferAttribute(b, 4)); g.setIndex(ix); return g; };
  const grass = (n, W, L, z0, near, far, geo, wid) => { const o = new Float32Array(n * 4); for (let i = 0; i < n; i++) o.set([R(), R(), R(), R()], i * 4); geo.setAttribute("aO", new THREE.InstancedBufferAttribute(o, 4)); geo.instanceCount = n;
    const m = new THREE.Mesh(geo, mat(`attribute vec4 aB,aO;centroid varying vec3 vC;centroid varying vec3 vP;uniform float uTime;uniform vec3 uCam;${GH}${NOISE}${LIGHT}${GCOL}
      void main(){vec2 T=vec2(${W.toFixed(1)},${L.toFixed(1)}),c0=vec2(uCam.x-T.x*.5,uCam.z-${(L + z0).toFixed(1)});vec2 g=c0+mod(aO.xy*T-c0,T);
      float d=distance(g,uCam.xz),tall=smoothstep(56.,82.,g.y),cn=fbm(g*.35);float cl2=smoothstep(.35,.7,vn(g*.8+4.));float H=mix(.13+.10*cn,.20+.36*cn+.26*cl2,tall)*(.7+.6*aO.z);
      float fade=smoothstep(${near.toFixed(1)},${(near + 4).toFixed(1)},d)*(1.-smoothstep(${(far * .72).toFixed(1)},${far.toFixed(1)},d));if(${near.toFixed(1)}<.5)fade=1.-smoothstep(${(far * .72).toFixed(1)},${far.toFixed(1)},d);
      vec2 sq=max(abs(g)-vec2(10.4,5.2),0.);fade*=step(.01,dot(sq,sq));
      float a=aO.w*6.283,cs=cos(a),sn=sin(a);vec3 p=position;p.xz=mat2(cs,sn,-sn,cs)*p.xz;vec2 e=mat2(cs,sn,-sn,cs)*aB.yz;
      float t=aB.x,gust=vn(g*.09+vec2(-uTime*.55,uTime*.2));vec2 wind=vec2(.35+gust*.9,.18)*(.16+.12*sin(uTime*1.9+g.x*.8+g.y*.5+aB.w*4.));
      vec3 w=vec3(g.x+p.x*H*1.25,0.,g.y+p.z*H*1.25);w.xz+=wind*t*t*H*(1.+tall)+e*(${wid.toFixed(4)}+d*.00045);w.y=gh(g)+p.y*H*fade*1.25-(1.-fade)*.05;
      vec3 k=gcol(g);vec3 tip=mix(vec3(.185,.265,.062),vec3(.40,.36,.18),smoothstep(.62,.95,aB.w+cn*.25));vec3 col=mix(k*mix(.34,.95,smoothstep(12.,34.,d)),mix(k*1.55,tip,.55),smoothstep(0.,.95,t))*(.72+.56*aO.z);
      vec3 n=normalize(vec3(e.y*6.+wind.x,1.35,-e.x*6.));vC=col*lit(w,n,.35)*(1.+.35*gust*t*tall);vP=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      `centroid varying vec3 vC;centroid varying vec3 vP;${FOG}void main(){gl_FragColor=vec4(fogd(max(vC,0.),vP),1.);}`, {}, { side: THREE.DoubleSide })); m.frustumCulled = false; scene.add(m); return m; };
  const q = small ? .45 : 1;
  const G1 = grass(24000 * q | 0, 36, 24, -1, 0, 24, tuft(6, 4, .5), .0055), G2 = grass(42000 * q | 0, 120, 74, -14, 15, 78, tuft(5, 2, 1.6), .012);

  /* trees */
  const mkTree = (json, s, lc, mod) => { const t = new Tree(); const o = JSON.parse(JSON.stringify(json)); o.seed = s; o.leaves.count = Math.round(o.leaves.count * lc); o.leaves.size *= json === ashLarge ? .66 : .84; o.leaves.sizeVariance = .5; Object.assign(o.branch.gnarliness, { 0: .04, 1: .22, 2: .2 }); mod && mod(o); t.loadFromJson(o);
    const bg = t.branchesMesh.geometry, lg = t.leavesMesh.geometry; bg.computeBoundingBox(); lg.computeBoundingBox(); const H = lg.boundingBox.max.y; bg.scale(1 / H, 1 / H, 1 / H); lg.scale(1 / H, 1 / H, 1 / H);
    lg.computeBoundingBox(); const c = lg.boundingBox.getCenter(V3()), P = lg.attributes.position, N = lg.attributes.normal, sh = new Float32Array(P.count), v = V3(), rad = lg.boundingBox.getSize(V3()).length() * .36;
    // each quad: normal points out of the crown, with some per-leaf scatter; inner leaves darker
    for (let i = 0; i < P.count; i += 4) { v.set(0, 0, 0); for (let k = 0; k < 4; k++) v.add(new THREE.Vector3().fromBufferAttribute(P, i + k)); v.multiplyScalar(.25).sub(c); const d = v.length() / rad; v.normalize(); v.x += (R() - .5) * .9; v.y += (R() - .5) * .9; v.z += (R() - .5) * .9; v.normalize(); const k0 = cl(.35 + d * .7, .3, 1.05) * (.8 + R() * .4); for (let k = 0; k < 4; k++) { N.setXYZ(i + k, v.x, v.y, v.z); sh[i + k] = k0; } }
    lg.setAttribute("aS", new THREE.BufferAttribute(sh, 1)); return { bg, lg, tex: T.leaf }; };
  const full = (o) => { o.branch.children = { 0: 13, 1: 6, 2: 4 }; o.branch.segments = { 0: 9, 1: 5, 2: 3, 3: 3 }; o.branch.sections = { 0: 12, 1: 6, 2: 4, 3: 2 }; o.branch.length[1] = 31; o.branch.length[2] = 17; o.branch.length[3] = 7; o.branch.start[2] = .2; o.branch.start[3] = .1; o.leaves.count = 9; o.leaves.start = .05; };
  const MODELS = [mkTree(ashLarge, 29919, 1.5, (o) => { o.branch.start[1] = .22; o.branch.angle[1] = 52; full(o); }), mkTree(ashLarge, 7731, 1.5, (o) => { o.branch.start[1] = .27; o.branch.angle[1] = 44; full(o); }), mkTree(oakMedium, 35729, 1.2, (o) => { o.branch.start[1] = .3; })];
  const WIND = `vec3 sway(vec3 p,float y,float ph){float k=y*y;p.x+=k*(.35*sin(uTime*.7+ph)+.12*sin(uTime*1.9+p.z*.6));p.z+=k*.2*cos(uTime*.55+ph);return p;}`;
  // sycamore bark: brown plates at the foot, flaking to olive, tan and near-white higher up
  const barkM = mat(`varying vec3 vP,vN,vO;uniform float uTime;${WIND}void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);vO=position*vec3(1.,1.,1.)*16.+instanceMatrix[3].xyz;vP=sway(w.xyz,position.y,instanceMatrix[3].x);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    `varying vec3 vP,vN,vO;${NOISE}${LIGHT}${FOG}void main(){vec2 u=vec2(atan(vN.x,vN.z)*1.1+vO.x*.4,vO.y*.75);float a=fbm(u*2.1+fbm(u*1.3)*1.6),b=fbm(u*3.7+9.),h=smoothstep(.3,5.5,vP.y);
      vec3 c=vec3(.60,.565,.46);c=mix(c,vec3(.27,.27,.17),smoothstep(.47,.50,a)*.85);c=mix(c,vec3(.40,.30,.19),smoothstep(.53,.56,b)*.8);vec3 low=vec3(.20,.155,.105)*(.55+.9*vn(vec2(u.x*9.,u.y*3.)));c=mix(low,c,clamp(h+(a-.5)*1.2,0.,1.));c*=.86+.28*vn(u*vec2(22.,7.));
      gl_FragColor=vec4(fogd(c*lit(vP,normalize(vN),.2),vP),1.);}`);
  const leafM = (tex) => mat(`attribute float aS;varying vec3 vC,vP;varying vec2 vU;uniform float uTime,uNight;${WIND}${LIGHT}void main(){vU=uv;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vec3 n=normalize(mat3(instanceMatrix)*normal);vP=sway(w.xyz,position.y,instanceMatrix[3].x);
      vP+=.05*sin(uTime*2.6+w.yzx*3.+aS*20.);vec3 l=lit(vP,n,.45);vC=l*aS*mix(vec3(1.06,1.0,.74),vec3(1.),uNight);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    `varying vec3 vC,vP;varying vec2 vU;uniform sampler2D uL;uniform float uNight;${FOG}void main(){vec4 t=texture2D(uL,vU);float al=clamp((t.a-.36)/max(fwidth(t.a),.001)+.5,0.,1.);if(al<.05)discard;vec3 a=t.rgb/max(t.a,.5);a=mix(a,vec3(dot(a,vec3(.33)))*.95+.03,uNight*.85);gl_FragColor=vec4(fogd(a*vC,vP),al);}`, { uL: { value: tex } }, { side: THREE.DoubleSide, alphaToCoverage: true });
  const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), UP = V3(0, 1, 0);
  MODELS.forEach((M, k) => { const L = TREES.filter((t) => t[3] === k); for (const [g, m] of [[M.bg, barkM], [M.lg, leafM(M.tex)]]) { const im = new THREE.InstancedMesh(g, m, L.length); im.frustumCulled = false;
    L.forEach(([x, z, h, , ry], i) => { m4.compose(V3(x, gh(x, z) - .15, z), qt.setFromAxisAngle(UP, ry), V3(h * (k === 2 ? 1.05 : .95), h, h * .95)); im.setMatrixAt(i, m4); }); scene.add(im); } });

  /* distant woods and shrubs: the same trees, baked to cards */
  const IMP = 512, rt = new THREE.WebGLRenderTarget(IMP * 3, IMP, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const bake = () => { const s = new THREE.Scene(), oc = new THREE.OrthographicCamera(-1.5, 1.5, 1.02, .02, -5, 5);
    MODELS.forEach((M, k) => { const bm = new THREE.Mesh(M.bg, new THREE.MeshBasicMaterial({ color: "#8d8570" })), lm = new THREE.Mesh(M.lg, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uL: { value: M.tex } }, vertexShader: `attribute float aS;varying float vS;varying vec2 vU;void main(){vU=uv;vS=aS*(.55+.45*normal.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying float vS;varying vec2 vU;uniform sampler2D uL;void main(){vec4 t=texture2D(uL,vU);if(t.a<.4)discard;gl_FragColor=vec4(t.rgb/max(t.a,.5)*vS,1.);}` })); bm.position.x = lm.position.x = k - 1; s.add(bm, lm); });
    const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(s, oc); renderer.setRenderTarget(null); renderer.toneMapping = tm; };
  const cards = []; const card = (x, z, h, k, y = 0) => cards.push([x, z, h, k, y]);
  for (let i = 0; i < 260; i++) { const x = (R() - .5) * 420, z = -78 - R() * 60; card(x, z, 11 + R() * 9, R() * 3 | 0); }
  for (let i = 0; i < 40; i++) { const x = (R() < .5 ? -1 : 1) * (70 + R() * 110), z = -40 - R() * 34; card(x, z, 8 + R() * 8, R() * 3 | 0); }
  for (let i = 0; i < 34; i++) { const s = R() < .5 ? -1 : 1, x = s * (14 + R() * 40), z = -14 - R() * 16; card(x, z, 2.2 + R() * 3.6, R() * 3 | 0, -.32); } // understorey
  cards.sort((a, b) => a[1] - b[1]);
  const cg = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)); cg.setAttribute("aC", new THREE.InstancedBufferAttribute(new Float32Array(cards.flatMap(([x, z, h, k, y]) => [x, gh(x, z) + y * h - .1, z, h])), 4)); cg.setAttribute("aK", new THREE.InstancedBufferAttribute(new Float32Array(cards.map((c) => c[3] + (R() < .5 ? .5 : 0))), 1)); cg.instanceCount = cards.length;
  const wood = new THREE.Mesh(cg, mat(`attribute vec4 aC;attribute float aK;varying vec3 vP,vN;varying vec2 vU;void main(){float k=floor(aK),f=fract(aK)>.25?-1.:1.;vU=vec2((k+.5+position.x*f*.98)/3.,uv.y);vP=vec3(aC.x+position.x*aC.w*1.05,aC.y+uv.y*aC.w,aC.z);vN=normalize(vec3(position.x*1.6,uv.y-.35,.8));gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    `varying vec3 vP,vN;varying vec2 vU;uniform sampler2D uI;uniform float uNight;${LIGHT}${FOG}void main(){vec4 t=texture2D(uI,vU);if(t.a<.4)discard;vec3 a=t.rgb/t.a*vec3(.95,.92,.68);a=mix(a,vec3(dot(a,vec3(.33)))*1.1,uNight*.8);gl_FragColor=vec4(fogd(a*lit(vP,normalize(vN),.5)*.9,vP),1.);}`, { uI: { value: rt.texture } })); wood.frustumCulled = false; scene.add(wood);

  /* ---------- the stage ---------- */
  const stU = { uRev: { value: 0 }, uOn: { value: 0 }, uNw: { value: 0 }, uNP: { value: [V3(), V3(), V3()] }, uGC: { value: V3(.55, .1, .42) } }, stage = new THREE.Group(); scene.add(stage);
  const REV = `uniform float uRev;float gA;float rv(vec3 p){float n=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));gA=uRev>.996?1.:clamp(uRev+(n-.5)*.25,0.,1.);return gA-.02;}`;
  const SV = `varying vec3 vP,vN;varying vec2 vU;varying vec3 vL;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vL=position;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
  const solid = (col, body = "", o) => mat(SV, `varying vec3 vP,vN,vL;varying vec2 vU;uniform float uOn,uTime;uniform vec3 uGC;${NOISE}${LIGHT}${FOG}${REV}void main(){float r=rv(vP);if(r<0.)discard;vec3 a=${col},e=vec3(0.),n=normalize(vN);${body}
    vec3 c=a*lit(vP,n,.1)+e;gl_FragColor=vec4(fogd(c,vP),gA);}`, stU, { alphaToCoverage: true, ...o });
  const drape = solid("vec3(.022,.022,.028)", `float s=abs(vN.x)>.5?vP.z:vP.x;float f=sin(s*7.+sin(s*2.3)*1.2);a*=.75+.5*f;n=normalize(n+vec3(f*.35,0.,0.));e+=vec3(.02,.004,.02)*uOn*smoothstep(9.,0.,vP.y);`);
  const black = solid("vec3(.018)"), steel = solid("vec3(.10,.10,.115)", `e+=vec3(.05,.012,.05)*uOn;`), deckM = solid("vec3(.05,.045,.05)", `a*=.7+.5*step(.06,fract(vP.x*.8));if(n.y>.5)e+=uGC*uOn*(.35+.3*fbm(vP.xz*.8))*smoothstep(5.,-3.,vP.z);`);
  const B = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); stage.add(b); return b; };
  const OW = 14.4, FZ = 4.2, BZ = -4.2, DH = 1.25, OH = 7;
  B(21, DH, 8.6, black, 0, DH / 2, 0); B(OW, .06, 8.6, deckM, 0, DH + .03, 0);
  B(3.3, 8.3, 8.2, drape, -8.85, 4.15, 0); B(3.3, 8.3, 8.2, drape, 8.85, 4.15, 0);
  const roof = B(21.6, .28, 9.4, black, 0, 8.72, 0); roof.rotation.x = -.02; B(OW, 1, .3, drape, 0, 7.75, FZ - .5);
  // truss: chords and lacing around the front edge
  const tubes = []; const tube = (a, b, r = .035) => { const d = V3().subVectors(b, a); tubes.push([a.clone().addScaledVector(d, .5), new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize()), V3(r, d.length(), r)]); };
  const truss = (A, Bv, up, back) => { const n = Math.round(A.distanceTo(Bv) / .62), P = (t, u, b) => A.clone().lerp(Bv, t).addScaledVector(up, u).addScaledVector(back, b);
    for (const [u, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) tube(P(0, u, b), P(1, u, b), .05); for (let i = 0; i < n; i++) { const o = i % 2; tube(P(i / n, o, 0), P((i + 1) / n, 1 - o, 0), .025); tube(P(i / n, o, 1), P((i + 1) / n, 1 - o, 1), .025); } };
  truss(V3(-10.8, 8.05, FZ + .35), V3(10.8, 8.05, FZ + .35), V3(0, .62, 0), V3(0, 0, -.5));
  for (const x of [-10.8, -7.4, 6.95, 10.35]) truss(V3(x, 0, FZ + .35), V3(x, 8.05, FZ + .35), V3(.45, 0, 0), V3(0, 0, -.45));
  truss(V3(-7, 7.1, 1), V3(7, 7.1, 1), V3(0, .4, 0), V3(0, 0, -.4));
  for (let i = 0; i <= 14; i++) tube(V3(-7 + i, DH, BZ + 1), V3(-7 + i, DH + 1.05, BZ + 1), .022); tube(V3(-7, DH + 1.05, BZ + 1), V3(7, DH + 1.05, BZ + 1), .03); tube(V3(-7, DH + .55, BZ + 1), V3(7, DH + .55, BZ + 1), .02);
  const tg = new THREE.CylinderGeometry(1, 1, 1, 6, 1), tm = new THREE.Matrix4(); stage.add(new THREE.Mesh(mergeGeometries(tubes.map(([p, q2, s]) => tg.clone().applyMatrix4(tm.compose(p, q2, s)))), steel));
  for (const sx of [-7.4, 7.4]) for (let i = 0; i < 5; i++) B(3.6 + i * .28, DH / 5 * (5 - i), .36, steel, sx, DH / 10 * (5 - i), FZ + .3 + i * .36); // stairs
  for (const sx of [-9.6, 9.6]) for (let i = 0; i < 6; i++) { const s = B(1.15, .5, .7, black, sx, 7.1 - i * .52, FZ + .75 + Math.sin(i * .28) * .22); s.rotation.x = i * .035; } // line arrays
  // back wall: haze lit by the wash
  const cyc = new THREE.Mesh(new THREE.PlaneGeometry(OW, OH), mat(SV, `varying vec3 vP,vN,vL;varying vec2 vU;uniform float uOn,uTime,uNw;uniform vec3 uNP[3];${NOISE}${REV}void main(){float r=rv(vP);if(r<0.)discard;vec2 u=vU;vec3 c=vec3(0.);
    for(int i=0;i<7;i++){float f=float(i),x=(f+.5)/7.+.025*sin(uTime*.3+f*2.);vec3 k=i==1||i==4?vec3(.10,.16,1.):i==0||i==6?vec3(1.,.34,.16):i==3?vec3(.62,.12,1.):vec3(1.,.10,.52);int j=i-(i/3)*3;k=mix(k,j==0?uNP[0]:j==1?uNP[1]:uNP[2],uNw);float w=.022+(1.-u.y)*.085;float bx=(u.x-x)/w;c+=k*exp(-bx*bx)*(.25+.75*smoothstep(0.,.8,u.y))*.9;}
    float h=fbm(vec2(u.x*5.+uTime*.05,u.y*3.-uTime*.03));c*=.4+.9*h;c+=mix(vec3(.30,.035,.24),uNP[0]*.3,uNw)*(.4+h)*(1.-u.y*.5);c+=mix(vec3(.9,.25,.6),uNP[0]*.8+.1,uNw)*exp(-u.y*6.)*(.5+.6*h)*.6;c*=smoothstep(0.,.06,u.x)*smoothstep(1.,.94,u.x);c=mix(vec3(dot(c,vec3(.33))),c,1.25);gl_FragColor=vec4(max(c,0.)*uOn*.8+vec3(.004),gA);}`, stU, { alphaToCoverage: true })); cyc.position.set(0, DH + OH / 2, BZ + .4); stage.add(cyc);
  // light heads and beams
  const beamG = new THREE.CylinderGeometry(.09, 1, 1, 20, 1, true); beamG.translate(0, -.5, 0);
  const beamM = (col, pow, on) => mat(`varying vec2 vU;varying vec3 vN2,vV;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vN2=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
    `varying vec2 vU;varying vec3 vN2,vV;uniform vec3 uC;uniform float uP;void main(){float e=pow(abs(dot(normalize(vN2),normalize(vV))),2.2);float l=pow(max(vU.y,0.),2.1);gl_FragColor=vec4(uC*uP*e*l,1.);}`, { uC: { value: col.clone() }, uP: { value: 0 } }, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, userData: { pow, on, col } });
  const beams = [], beam = (x, y, z, dir, len, r, col, pow, on, sway = 0) => { const m = new THREE.Mesh(beamG, beamM(col, pow, on)); m.position.set(x, y, z); m.scale.set(r, len, r); m.userData = { d: dir.clone().normalize(), sway, ph: beams.length * 1.7 }; m.quaternion.setFromUnitVectors(V3(0, -1, 0), m.userData.d); scene.add(m); beams.push(m); return m; };
  const spr = document.createElement("canvas"); spr.width = spr.height = 64; { const g = spr.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "#fff"); r.addColorStop(.18, "rgba(255,255,255,.6)"); r.addColorStop(.5, "rgba(255,255,255,.12)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); } const glowT = new THREE.CanvasTexture(spr);
  const glows = [], glow = (x, y, z, s, col, on, pow) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: 0, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); m.position.set(x, y, z); m.scale.setScalar(s); m.userData = { col, on, pow }; scene.add(m); glows.push(m); };
  const HC = [PINK, BLUE, PINK, PINK, AMBER, PINK, BLUE, PINK, VIOLET, PINK, AMBER, BLUE];
  for (let i = 0; i < 12; i++) { const x = -6.3 + i * 12.6 / 11, y = 6.85, on = i / 12 * .55; B(.3, .42, .3, black, x, y + .15, 1.1); beam(x, y, 1.1, V3(Math.sin(i * 1.9) * .16, -1, -.42), 6.2, 1.25, HC[i], .62, on, .1); glow(x, y - .06, 1.35, .62, HC[i].clone().lerp(C("#fff"), .55), on, 3.2); }
  // ground floods beside the trees
  beam(-14.2, .4, 4, V3(-.62, 1, -.2), 17, 2.4, BLUE, 3.2, .62, .03); beam(13.4, .4, 9.5, V3(.42, 1, -.3), 12, 1.7, BLUE, 2.4, .66, .03); beam(21, .4, 12.5, V3(.75, 1, -.1), 13, 2, BLUE, 2.8, .7, .03);
  for (const [x, z, c, s] of [[-14.2, 4, BLUE, 2], [-12.6, 3.4, AMBER, 2.6], [13.4, 9.5, BLUE, 1.6], [11.6, 6, AMBER, 2.2], [14.6, 13.6, AMBER, 1.6], [21, 12.5, BLUE, 1.8], [-22.6, 7, AMBER, 1.8], [-19, 1, PINK, 1.8], [24, 6, PINK, 1.6], [-29, 3, AMBER, 1.6], [28, 4, AMBER, 1.5]]) glow(x, gh(x, z) + .4, z, s, c, .6 + R() * .15, 1.9);

  /* ---------- the audience: low lawn chairs and blankets, cabanas by the stage, festoon lights ---------- */
  const seats = new THREE.Group(); scene.add(seats);
  const box = (w, h, d, x, y, z, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); g.translate(x, y, z); return g; };
  const IV = `attribute vec3 aT;varying vec3 vP,vN,vL,vT;varying vec2 vU;void main(){vU=uv;vT=aT;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vP=w.xyz;vL=position;vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
  const inst = (g, fs, list) => { const m = new THREE.InstancedMesh(g, mat(IV, `varying vec3 vP,vN,vL,vT;varying vec2 vU;uniform float uOn,uTime;${NOISE}${LIGHT}${FOG}${REV}void main(){if(rv(vP)<0.)discard;vec3 n=normalize(vN),a=vT,e=vec3(0.);${fs}gl_FragColor=vec4(fogd(a*lit(vP,n,.25)+e,vP),gA);}`, stU, { alphaToCoverage: true }), list.length);
    g.setAttribute("aT", new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((l) => l[4])), 3)); const mm = new THREE.Matrix4(), qq = new THREE.Quaternion(), up = V3(0, 1, 0);
    list.forEach(([x, z, ry, s], i) => m.setMatrixAt(i, mm.compose(V3(x, gh(x, z), z), qq.setFromAxisAngle(up, ry), V3(s, s, s)))); m.frustumCulled = false; seats.add(m); return m; };
  // chairs face the stage (-z) on gentle arcs, with a centre aisle and natural gaps
  const chairG = mergeGeometries([box(.56, .05, .5, 0, .33, 0, .1), box(.56, .62, .045, 0, .62, .3, .3), box(.05, .04, .62, -.31, .53, .02), box(.05, .04, .62, .31, .53, .02), ...[[-.31, -.24], [.31, -.24], [-.31, .26], [.31, .26]].map(([x, z]) => box(.04, .54, .04, x, .27, z))]);
  const CC = [[.42, .36, .27], [.40, .33, .25], [.16, .22, .20], [.34, .15, .12], [.44, .40, .33]], chairs = [], rugs = [];
  for (let r = 0; r < 7; r++) { const rad = 15 + r * 2.35, n = 9 + r; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const x0 = 1.25 + i * .82 + (i >> 1) * .3; if (x0 > 7.4 + r * .1 || R() < .2) continue; const a = s * x0 / (rad + 12), x = Math.sin(a) * (rad + 12) + (R() - .5) * .14, z = Math.cos(a) * (rad + 12) - 12 + (R() - .5) * .22; chairs.push([x, z, a + (R() - .5) * .22, .96 + R() * .1, CC[(R() * 5) | 0]]); } }
  for (const [x, z, a] of [[-4.6, 11.6, .3], [-1.8, 11.2, -.1], [2.4, 11.5, .2], [5.2, 11.8, -.25], [-6.2, 32.4, .5], [-2.9, 33.2, -.2], [3.6, 32.8, .15], [6.6, 32, -.4], [-8.8, 29.4, .2], [8.9, 29, -.3]]) rugs.push([x, z, a, 1, [[.40, .12, .13], [.13, .19, .32], [.42, .32, .16], [.16, .26, .18]][(R() * 4) | 0]]);
  inst(chairG, `a*=.75+.35*step(.5,fract(vL.x*9.));`, chairs);
  inst(box(2, .05, 1.6, 0, .16, 0), `vec2 k=step(.5,fract(vL.xz*2.6));a*=.55+.35*(k.x+k.y);a=mix(a,vec3(.5,.46,.38),step(.93,abs(vL.x))*.8);`, rugs);
  // VIP cabanas: raised deck, canvas roof, tied-back drapes, sofa and lantern, open towards the stage
  const CAB = []; for (const s of [-1, 1]) for (const [x, z] of [[10.6, 15.4], [11.9, 20], [13.2, 24.6]]) CAB.push([s * x, z, s * .42, 1, [1, 1, 1]]);
  const roofG = new THREE.ConeGeometry(2.42, .85, 4, 1).toNonIndexed(); roofG.rotateY(Math.PI / 4); roofG.computeVertexNormals(); roofG.translate(0, 3.02, 0);
  const NI = (g) => (g.index ? g.toNonIndexed() : g), pleat = (x, z, w, ax) => { const g = new THREE.PlaneGeometry(w, 2.4, 14, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i) / 2.4 + .5, pin = 1 - .55 * Math.exp(-Math.pow((v - .42) / .2, 2)); p.setX(i, u * pin); p.setZ(i, Math.sin(u * 34) * .05 * pin); } if (ax) g.rotateY(Math.PI / 2); g.translate(x, 1.4, z); g.computeVertexNormals(); return NI(g); };
  const WARM = `float gl=exp(-distance(vL,vec3(0.,1.9,0.))*.62);`;
  inst(mergeGeometries([NI(box(3.4, .22, 3.4, 0, .11, 0)), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => NI(box(.1, 2.5, .1, x * 1.58, 1.4, z * 1.58))), NI(box(3.26, .1, .1, 0, 2.6, 1.58)), NI(box(3.26, .1, .1, 0, 2.6, -1.58)), NI(box(.1, .1, 3.26, 1.58, 2.6, 0)), NI(box(.1, .1, 3.26, -1.58, 2.6, 0)), NI(box(.9, .06, .6, 0, .62, -.55)), NI(box(.08, .4, .08, 0, .42, -.55))]), `a=vec3(.24,.15,.085)*(.8+.4*vn(vL.xz*vec2(3.,22.)));${WARM}e=a*vec3(1.,.55,.22)*gl*uOn*4.2;`, CAB);
  inst(mergeGeometries([NI(roofG), NI(box(3.42, .3, .03, 0, 2.5, 1.66)), NI(box(3.42, .3, .03, 0, 2.5, -1.66)), NI(box(.03, .3, 3.42, 1.66, 2.5, 0)), NI(box(.03, .3, 3.42, -1.66, 2.5, 0)), pleat(-1.3, 1.5, .62), pleat(1.3, 1.5, .62), pleat(-1.3, -1.5, .5), pleat(1.3, -1.5, .5), pleat(-1.52, 1.1, .7, 1), pleat(1.52, 1.1, .7, 1)]), `n=dot(n,uCam-vP)<0.?-n:n;a=vec3(.60,.56,.48);${WARM}e=vec3(.95,.52,.22)*uOn*(gl*.95+.05)*(.75+.25*sin(vL.y*3.));`, CAB).material.side = THREE.DoubleSide;
  inst(mergeGeometries([box(2.5, .34, .8, 0, .46, .75), box(2.5, .6, .2, 0, .84, 1.1), box(.2, .5, .8, -1.25, .6, .75), box(.2, .5, .8, 1.25, .6, .75), box(.42, .34, .14, -.75, .78, .9, .3), box(.42, .34, .14, .7, .78, .9, .3)]), `a=mix(vec3(.46,.42,.36),vec3(.42,.12,.16),step(.61,vL.y)*step(vL.y,.96)*step(vL.z,.99)*step(abs(vL.x),1.));${WARM}e=a*vec3(1.,.58,.26)*gl*uOn*2.6;`, CAB);
  // festoon lights: posts beside the cabanas, bulbs on a sagging line
  const POST = []; for (const s of [-1, 1]) { const P = [[8.7, 12.6], [9.5, 17.7], [10.6, 22.3], [11.6, 27.4]].map(([x, z]) => V3(s * x, gh(s * x, z) + 3.7, z)); P.forEach((p) => POST.push([p.x, p.z, 0, 1, [.05, .045, .04]])); for (let i = 0; i < 3; i++) for (let j = 0; j <= 9; j++) { if (j === 9 && i < 2) continue; const u = j / 9, v = P[i].clone().lerp(P[i + 1], u); v.y -= Math.sin(u * Math.PI) * .55; glow(v.x, v.y, v.z, .34, C("#ffb765"), .05 + u * .2 + i * .1, 2.6); } }
  inst(new THREE.CylinderGeometry(.035, .045, 3.7, 6).translate(0, 1.85, 0), "", POST);
  for (const [x, z] of CAB) glow(x, gh(x, z) + 1.95, z, 1.1, C("#ffa24a"), .3, 1.7);

  /* ---------- the back wall doubles as the cinema screen ---------- */
  const tc = document.createElement("canvas"); tc.width = 1024; tc.height = 576; const tt = new THREE.CanvasTexture(tc);
  const title = () => { const g = tc.getContext("2d"); g.clearRect(0, 0, 1024, 576); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "500 84px 'SGS Serif',Georgia,serif"; g.fillText("The trailer", 512, 268); g.fillText("premieres here", 512, 356); tt.needsUpdate = true; };
  title(); if (document.fonts && document.fonts.load) document.fonts.load("500 84px 'SGS Serif'").then(title, () => {});
  const scrU = { uS: { value: 0 }, uTx: { value: tt } }; const scr = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 11.4 * 9 / 16), mat(SV, `varying vec2 vU;uniform sampler2D uTx;uniform float uS,uTime;${NOISE}void main(){vec2 p=(vU-.5)*vec2(16./9.,1.);float r=length(p),f=fract(uTime*.5),a=atan(p.x,p.y)/6.2832;a=a<0.?a+1.:a;
    vec3 c=mix(vec3(.30,.13,.12),vec3(.055,.016,.035),smoothstep(.0,.95,r));c*=1.-.22*step(a,f);float w=.0035;float ln=smoothstep(w,0.,abs(r-.44))+smoothstep(w,0.,abs(r-.41))+smoothstep(w*.7,0.,abs(p.x))+smoothstep(w*.7,0.,abs(p.y));c=mix(c,vec3(.75,.50,.36),clamp(ln,0.,1.)*.16);
    c=mix(c,vec3(1.,.90,.76),texture2D(uTx,vU).a);
    c*=.9+.2*h21(floor(vU*vec2(640.,360.))+floor(uTime*14.));c*=.94+.06*sin(uTime*21.)*vn(vec2(uTime*6.,1.));c*=smoothstep(.0,.012,vU.x)*smoothstep(1.,.988,vU.x)*smoothstep(0.,.02,vU.y)*smoothstep(1.,.98,vU.y);gl_FragColor=vec4(c*1.15,uS);}`, scrU, { transparent: true })); scr.position.set(0, DH + 3.45, BZ + .6); scene.add(scr);

  /* ground fog */
  const fg = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)), FN = 30, fa = new Float32Array(FN * 4); for (let i = 0; i < FN; i++) { const z = 32 - i / FN * 40; fa.set([(R() - .5) * 52, z, 13 + R() * 12, R()], i * 4); } // back to front
  { const L = []; for (let i = 0; i < FN; i++) L.push([...fa.slice(i * 4, i * 4 + 4)]); L.sort((a, b) => a[1] - b[1]); fa.set(L.flat()); }
  fg.setAttribute("aF", new THREE.InstancedBufferAttribute(fa, 4)); fg.instanceCount = FN;
  const fogU = { uGC: stU.uGC, uA: { value: 0 }, uFC: { value: C("#fff") }, uGl: { value: 0 } };
  const fogM = new THREE.Mesh(fg, mat(`attribute vec4 aF;varying vec2 vU;varying float vR;varying vec3 vP;uniform float uTime;void main(){vU=uv;vR=aF.w;float x=mod(aF.x+uTime*(.25+aF.w*.3)+30.,60.)-30.;vP=vec3(x+position.x*aF.z,(uv.y-.12)*(2.+aF.w*1.8),aF.y);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    `varying vec2 vU;varying float vR;varying vec3 vP;uniform float uTime,uA,uGl;uniform vec3 uFC,uGC;${NOISE}void main(){float n=fbm(vU*vec2(5.,1.8)+vec2(uTime*.05+vR*31.,vR*9.-uTime*.03));float e=smoothstep(0.,.35,vU.x)*smoothstep(1.,.65,vU.x)*smoothstep(0.,.14,vU.y)*smoothstep(1.,.2,vU.y);
    float a=e*smoothstep(.28,.8,n)*uA*smoothstep(31.,20.,abs(vP.x));vec2 fq=vec2(vP.x/11.,(vP.z-5.)/13.);float w=exp(-dot(fq,fq));vec3 c=uFC+uGl*(mix(vec3(.10,.03,.30),uGC*1.8,w)*(.12+.75*w));gl_FragColor=vec4(c,a);}`, fogU, { transparent: true, depthWrite: false })); fogM.frustumCulled = false; fogM.renderOrder = 3; scene.add(fogM);

  /* fireflies and drifting petals */
  const pg = new THREE.BufferGeometry(), PN = 220, pp = new Float32Array(PN * 3), pk = new Float32Array(PN * 2); for (let i = 0; i < PN; i++) { pp.set([(R() - .5) * 46, .4 + R() * 4.2, -4 - R() * 34], i * 3); pk.set([R(), i % 3 ? 0 : 1], i * 2); } pg.setAttribute("position", new THREE.BufferAttribute(pp, 3)); pg.setAttribute("aK", new THREE.BufferAttribute(pk, 2));
  const ptU = { uPx: { value: 1 }, uFly: { value: 0 }, uPet: { value: 1 } };
  const pts = new THREE.Points(pg, mat(`attribute vec2 aK;varying float vA;varying vec2 vK;uniform float uTime,uPx,uFly,uPet;uniform vec3 uCam;void main(){vK=aK;vec3 p=position;float t=uTime,r=aK.x*40.;if(aK.y>.5){p.x=mod(p.x+t*(.6+aK.x)+23.,46.)-23.;p.y=mod(p.y-t*(.18+aK.x*.2)+sin(t+r)*.2,4.6);}else{p+=vec3(sin(t*.4+r),.5*sin(t*.6+r*2.),cos(t*.35+r));}
    p.x+=uCam.x;p.z+=uCam.z;vA=aK.y>.5?uPet*.85:uFly*pow(max(1e-4,sin(t*1.1+r)),2.);vec4 m=viewMatrix*vec4(p,1.);gl_PointSize=uPx*(aK.y>.5?.075:.13)/max(5.,-m.z);gl_Position=projectionMatrix*m;}`,
    `varying float vA;varying vec2 vK;uniform vec3 uAT;void main(){vec2 u=gl_PointCoord-.5;float d=length(u);if(vK.y>.5){float a=smoothstep(.5,.4,length(u*vec2(1.,1.6)));gl_FragColor=vec4(vec3(1.,.93,.94)*uAT*.9,a*vA);}else{gl_FragColor=vec4(vec3(1.,.82,.32)*3.,smoothstep(.5,0.,d)*smoothstep(.5,0.,d)*vA);}}`, ptU, { transparent: true, depthWrite: false })); pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts);

  /* ---------- willow curtain: hanging strands in front of the camera ---------- */
  const wil = new THREE.Group(); scene.add(wil); const wU = { uOpen: { value: 0 }, uVel: { value: 0 }, uAsp: { value: 1 }, uFade: { value: 1 } };
  const NS = small ? 190 : 330, PER = 60, strands = []; for (let i = 0; i < NS; i++) { const z = -2.2 - Math.pow(R(), .8) * 5.2; strands.push([(R() - .5) * 2, z, R(), .8 + R() * .35]); }
  const WS = `uniform float uTime,uOpen,uVel,uAsp;vec3 hang(vec4 s,float t){float d=-s.y,hw=d*.46*max(uAsp,.62)*1.12;float x=s.x*hw;float side=x<0.?-1.:1.;float lag=uOpen*(1.35-.35*t)-.12*t*(1.-uOpen)*uOpen*4.;x=mix(x,side*(hw*1.25+abs(x)*.55),clamp(lag,0.,1.2));
    float top=d*.62,len=d*1.3*s.w;float a=t*t;x+=a*(.05+.02*d)*sin(uTime*.8+s.z*20.+t*2.2)+a*uVel*.25+.03*sin(t*9.+s.z*50.);float z=s.y+a*.12*cos(uTime*.6+s.z*31.);return vec3(x,top-len*t,z);}`;
  const li = [], lj = []; strands.forEach((s) => { for (let k = 0; k < PER; k++) { li.push(...s); lj.push((k + R() * 1.8) / PER, R(), R() < .5 ? 1 : -1, R()); } });
  const leaf = new THREE.InstancedBufferGeometry(); { const p = [], ix = []; const n = 5; for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(Math.pow(t, .72) * Math.PI) * .5; p.push(-w, t, .12 * w, 0, t, -.05, w, t, .12 * w); } for (let i = 0; i < n; i++) { const a = i * 3; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); } leaf.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); leaf.setIndex(ix); }
  leaf.setAttribute("aSt", new THREE.InstancedBufferAttribute(new Float32Array(li), 4)); leaf.setAttribute("aL", new THREE.InstancedBufferAttribute(new Float32Array(lj), 4)); leaf.instanceCount = lj.length / 4;
  const WLC = `float dp=clamp((-aSt.y-2.2)/5.2,0.,1.);`;
  const wl = new THREE.Mesh(leaf, mat(`attribute vec4 aSt,aL;varying vec3 vC;varying float vX,vT;${WS}void main(){${WLC}vec3 o=hang(aSt,aL.x);float sz=.15+.16*aL.y;float an=aL.z*(.10+.55*aL.w*aL.w)+.18*sin(aL.y*90.)+.12*sin(uTime*1.3+aL.w*30.);vec2 q=vec2(position.x*sz*.125,-position.y*sz);float tw=.55+.45*cos(aL.y*17.+uTime*.7);q.x*=tw;
      float c=cos(an),s=sin(an);o.xy+=mat2(c,s,-s,c)*q;o.z+=position.z*sz+.03*aL.z;vX=position.x*2.;vT=position.y;vec3 g=mix(vec3(.055,.135,.022),vec3(.26,.38,.07),aL.w*aL.w);g=mix(g*(.35+.65*tw),vec3(.30,.44,.15)*.8,dp*.75);vC=g*mix(1.05,.62,aL.x*.6+.2*aL.w)*mix(.55,1.1,dp);gl_Position=projectionMatrix*modelViewMatrix*vec4(o,1.);}`,
    `varying vec3 vC;varying float vX,vT;uniform float uFade;void main(){float r=exp(-abs(vX)*9.);vec3 c=vC*(.82+.35*step(0.,vX))+vec3(.10,.13,.04)*r;gl_FragColor=vec4(c,uFade);}`, wU, { side: THREE.DoubleSide, transparent: true })); wl.frustumCulled = false; wl.renderOrder = 21; wil.add(wl);
  const stem = new THREE.InstancedBufferGeometry(); { const p = [], ix = [], n = 18; for (let i = 0; i <= n; i++) p.push(-1, i / n, 0, 1, i / n, 0); for (let i = 0; i < n; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } stem.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); stem.setIndex(ix); } stem.setAttribute("aSt", new THREE.InstancedBufferAttribute(new Float32Array(strands.flat()), 4)); stem.instanceCount = NS;
  const ws = new THREE.Mesh(stem, mat(`attribute vec4 aSt;varying vec3 vC;${WS}void main(){${WLC}vec3 o=hang(aSt,position.y);o.x+=position.x*mix(.0045,.002,position.y);vC=mix(vec3(.13,.12,.035),vec3(.30,.36,.14),dp);gl_Position=projectionMatrix*modelViewMatrix*vec4(o,1.);}`, `varying vec3 vC;uniform float uFade;void main(){gl_FragColor=vec4(vC,uFade);}`, wU, { side: THREE.DoubleSide, transparent: true })); ws.frustumCulled = false; ws.renderOrder = 20; wil.add(ws);
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat(`varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,.9,1.);}`, `varying vec2 vU;uniform float uOpen;void main(){vec2 u=vU-vec2(.5,.52);vec3 c=mix(vec3(.30,.40,.15),vec3(.030,.080,.026),smoothstep(.0,.62,length(u*vec2(1.,1.15))));gl_FragColor=vec4(c,1.-smoothstep(.05,.75,uOpen));}`, wU, { transparent: true, depthTest: false, depthWrite: false })); veil.frustumCulled = false; veil.renderOrder = 15; wil.add(veil);

  /* ---------- post ---------- */
  const comp = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })); comp.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .3, .7, .8); comp.addPass(bloom);
  { const m = bloom.materialHighPassFilter, k = "vec4 texel = texture2D( tDiffuse, vUv );"; if (!m.fragmentShader.includes(k)) console.warn("bloom guard not applied"); // one invalid pixel must never bloom into a black screen
    m.fragmentShader = m.fragmentShader.replace(k, "vec4 texel = texture2D( tDiffuse, vUv ); if( any(isnan(texel)) || any(isinf(texel)) ) texel = vec4(0.); texel = clamp(texel, 0., 200.);"); m.needsUpdate = true; } comp.addPass(new OutputPass());
  const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uDim: { value: 1 }, uN: { value: 0 }, uWin: { value: new THREE.Vector4(0, 0, 1, 1) }, uRes: { value: new THREE.Vector2(1, 1) }, uPg: { value: 0 }, uSoft: { value: 1 }, uGh: { value: 0 }, uT2: { value: 0 } }, vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`, fragmentShader: `varying vec2 vU;uniform sampler2D tDiffuse;uniform float uGh,uT,uT2,uDim,uN,uPg,uSoft;uniform vec4 uWin;uniform vec2 uRes;${NOISE}float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23))+uT)*43758.5);}
    void main(){vec3 c=texture2D(tDiffuse,vU).rgb;vec2 px=vec2(vU.x,1.-vU.y)*uRes,u=(px-uWin.xy)/uWin.zw-.5;u=clamp(u,-.6,.6);c*=1.-dot(u,u)*mix(.45,.85,uN);c*=uDim;
    if(uGh>0.){float l=max(1e-4,dot(c,vec3(.3,.55,.15)));vec2 fp=px/uRes.y;float v=fbm(fp*vec2(2.2,4.)+vec2(uT2*.06,uT2*.02)+fbm(fp*3.+uT2*.04));vec3 gs=pow(l,.72)*vec3(.70,.82,.94)*1.05+vec3(.13,.16,.20)*smoothstep(.25,.85,v)*(.55+.45*smoothstep(.2,.7,fp.y));c=mix(c,gs,uGh*.86);}c+=(h(gl_FragCoord.xy)-.5)*.022;
    if(uPg>0.){vec2 q=abs(px-uWin.xy-uWin.zw*.5)-uWin.zw*.5+10.;float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-10.;vec2 k=px*(1100./max(uRes.x,uRes.y));vec2 wq=vec2(fbm(k*.006+uT2*.03),fbm(k*.006+7.3-uT2*.025));float n=fbm(k*.0062+wq*2.6)-.47,fi=fbm(k*.034+wq*5.)-.47;float on=max(0.,uSoft-.6);
      float e=sd+on*(n*3.6+fi*1.15);float w=.6+on*.10;float m=smoothstep(-w,w,e);
      // ink: pigment pools dark along the wet edge and feathers out into the paper
      float rim=exp(-abs(e+w)/(1.+on*.22))*min(1.,on*.05),st=exp(-max(e,0.)/(1.+on*.55))*min(1.,on*.05)*(.35+.9*smoothstep(-.1,.25,fi));
      vec3 pg=mix(vec3(.925,.941,.914),vec3(.16,.15,.24),st*.62);c=mix(c,vec3(.045,.04,.085),rim*.7);c=mix(c,pg,m*min(1.,uPg*4.));}gl_FragColor=vec4(c,1.);}` }); comp.addPass(grade);

  /* ---------- time of day ---------- */
  const KEYS = [ // T, ambient sky, ambient ground, sun, fog, fog density, sky mix, sky brightness, stars
    [0, "#aebccb", "#4a5338", [1.35, 1.26, 1.06], "#a9b9c6", .0017, 0, .95, 0], [.3, "#b9a59c", "#54472f", [2.3, 1.3, .55], "#d2a883", .0024, .8, 1.05, 0],
    [.52, "#a87f9c", "#4a3440", [1.5, .5, .24], "#8d5a6c", .0026, 1, .7, 0], [.78, "#7683cc", "#2f3160", [.42, .24, .36], "#3d437f", .0032, 1, .36, .4], [1, "#2c3a7c", "#12152e", [.05, .06, .14], "#0b0e24", .0046, 1, .016, 1]].map((k) => [k[0], C(k[1]), C(k[2]), new THREE.Vector3(...k[3]), C(k[4]), ...k.slice(5)]);
  const tod = (t) => { let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++; const a = KEYS[i], b = KEYS[i + 1], k = ss(a[0], b[0], t); U.uAT.value.lerpColors(a[1], b[1], k); U.uAB.value.lerpColors(a[2], b[2], k); const s = U.uSunCol.value; s.setRGB(lerp(a[3].x, b[3].x, k), lerp(a[3].y, b[3].y, k), lerp(a[3].z, b[3].z, k)); U.uFog.value.lerpColors(a[4], b[4], k); U.uFogD.value = lerp(a[5], b[5], k); skyU.uMix.value = lerp(a[6], b[6], k); skyU.uSkyB.value = lerp(a[7], b[7], k); skyU.uStar.value = lerp(a[8], b[8], k); };

  let W = 0, H = 0, pr = Math.min(small ? 1.5 : 1.75, devicePixelRatio || 1);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; W = w; H = h; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); comp.setPixelRatio(pr); comp.setSize(w, h); cam.aspect = w / h; };
  const look = V3(), pos = V3(); let lpv = 0, vel = 0, warm = false;
  /* ---------- homepage beats: one camera position per beat, so moving on is a camera move ---------- */
  const ST = { // position, look-at, lens, time of day, lights, brightness, screen, night colours, extra step back on phones, theatre visible
    teaser: [[0, 1.7, 42.5], [0, 6.9, -5.5], 45, .87, 0, 1, 0, 0, 0, 0], coming: [[1.4, 2.4, 39], [0, 5.2, -4], 40, 1, 1, 1, 0, 0, 0, 1],
    dates: [[-9, 8.5, 38], [1, 4, 2], 27, 1, 1, 1, 0, 0, 0, 1], tickets: [[4.4, 2.2, 29.5], [11, 2.7, 14], 42, 1, 1, 1, 0, 0, 0, 1],
    video: [[0, 4, 17], [0, 4.2, -4], 38, 1, .75, 1, 1, 0, 0, 1], plays: [[-5.5, 1.9, 36], [2.4, 5.8, -4], 42, 1, 1, 1, 0, 1, 0, 1],
    newsletter: [[-5.4, 1.6, 31], [-11.5, 5.4, 10], 48, .84, 1, 1.05, 0, 0, 0, 1], explore: [[5, 20, 52], [0, 2, 3], 40, 1, 1, 1.15, 0, 0, 0, 1], social: [[-19, 2.2, 86], [-4, 7.2, 8], 44, .37, 0, 1, 0, 0, 0, 1] };
  // where the picture sits on the page: x, y, width, height as fractions of the screen; [desktop, phone]
  const WIN = { teaser: [[0, 0, 1, 1], [0, 0, 1, 1]], coming: [[.47, .15, .465, .72], [.052, .125, .896, .40]], dates: [[.065, .205, .87, .29], [.052, .115, .896, .15]], tickets: [[.065, .205, .43, .665], [.052, .125, .896, .33]],
    video: [[.15, .145, .70, .70], [.052, .24, .896, .32]], plays: [[.45, .15, .485, .72], [.052, .115, .896, .225]], newsletter: [[.12, .205, .32, .665], [.052, .125, .896, .47]], explore: [[.63, .15, .305, .70], [.052, .115, .896, .17]], social: [[0, 0, 1, 1], [0, 0, 1, 1]] };
  const NIGHT = [["#ff5a3c", "#ff9d4a", "#ff2f7a"], ["#7a2bff", "#2a3cff", "#c44bff"], ["#4fd06a", "#e8d24a", "#1fa88a"], ["#ff1f2e", "#ff5a1c", "#c4124e"], ["#ffb02a", "#ff7a1c", "#ffd86a"], ["#12c4d6", "#1f5cff", "#2affc0"], ["#e07aff", "#ff7ac0", "#7a7aff"]].map((n) => n.map((c) => C(c)));
  const NC = NIGHT[0].map((c) => c.clone()), tmpC = C("#000"), bp = V3(), bl = V3(), bq = V3(), vb = V3(); let nw = 0;
  const tint = (c, i) => tmpC.copy(c).lerp(NC[i % 3], nw);
  const station = (name, por, P, L) => { const s = ST[name] || ST.teaser; L.set(...s[1]); P.set(...s[0]).sub(L).multiplyScalar(1 + por * s[8]).add(L); P.y = Math.max(P.y, 1.4); return s; };
  const draw = (pv, cur, time) => {
    if (canvas.clientWidth !== W || canvas.clientHeight !== H) size(); if (!W) return;
    const bt = window.__beat || ["teaser", "teaser", 0], bw = ss(.635, .785, pv), por = cl((1.15 - W / H) / .6), bk = ss(bt[0] === "teaser" ? .16 : .36, .94, bt[2]), sa = ST[bt[0]] || ST.teaser, sb = ST[bt[1]] || ST.teaser, mx = (i) => lerp([0, 0, 0, 1, 1, 1, 0, 0, 0, 1][i], lerp(sa[i], sb[i], bk), bw);
    const ph = W < 761 ? 1 : 0, wa = (WIN[bt[0]] || WIN.teaser)[ph], wb = (WIN[bt[1]] || WIN.teaser)[ph], win = wa.map((v, i) => lerp(v, wb[i], bk) * (i % 2 ? H : W)), page = lerp(wa[2] < 1 ? 1 : 0, wb[2] < 1 ? 1 : 0, bk);
    U.uTime.value = time; vel = vel * .9 + (pv - lpv) * 30; lpv = pv; const open = ss(0, .1, pv);
    const t = ss(.13, .60, pv) * mx(3), night = ss(.66, .98, t); tod(t); U.uSunDir.value.set(lerp(-.55, .5, ss(0, .3, t)), lerp(.7, .2, ss(0, .4, t)), lerp(.5, -.8, ss(0, .3, t))).normalize(); U.uNight.value = night;
    // camera: the photo's vantage, then down the field to the stage framing
    const k = ss(.05, .52, pv) ;
    cam.fov = lerp(lerp(44, 58, por), lerp(45, 60, por), k); pos.set(lerp(-31, 0, k) + Math.sin(time * .11) * .12, lerp(1.75, 1.7, k) + Math.sin(time * .17) * .03, lerp(104, 45, k) - ss(.52, .74, pv) * 2.5); pos.y += gh(pos.x, pos.z);
    look.set(pos.x * lerp(.96, 0, k) + lerp(3, 0, k), pos.y + lerp(lerp(.6, -1.2, por), lerp(6.4, 5.2, por), k), pos.z - 48);
    if (bw > 0) { station(bt[0], por, bp, bl); station(bt[1], por, bq, vb); bp.lerp(bq, bk); bl.lerp(vb, bk); bp.y += Math.sin(bk * Math.PI) * .5; bp.x += Math.sin(time * .13) * .16; bp.y += gh(bp.x, bp.z) + Math.sin(time * .19) * .05; pos.lerp(bp, bw); look.lerp(bl, bw); cam.fov = lerp(cam.fov, lerp(sa[2] + (wa[2] === 1 ? por * 15 : 0), sb[2] + (wb[2] === 1 ? por * 15 : 0), bk), bw); }
    cam.position.copy(pos); cam.lookAt(look); cam.aspect = win[2] / win[3]; if (page > 0) cam.setViewOffset(win[2], win[3], -win[0], -win[1], W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uCam.value.copy(pos);
    // stage materialises out of the mist, then the rig comes up head by head
    // a barely-there ghost in the daylight that gains substance with the night, then gives the field back to the forest for the logo
    const rev = lerp(0, 1, Math.pow(ss(.13, .56, pv), 1.35)) * mx(9), on = ss(.39, .57, pv) * mx(4), after = mx(5); seats.visible = rev > .002; scrU.uS.value = ss(.3, 1, mx(6)); scr.visible = warm || scrU.uS.value > .002;
    nw = mx(7); { const N = NIGHT[(window.__night || 0) % 7]; NC.forEach((c, i) => { c.lerp(N[i], .09); stU.uNP.value[i].set(c.r, c.g, c.b); }); stU.uNw.value = nw; stU.uGC.value.set(lerp(.55, NC[0].r * .5, nw), lerp(.1, NC[0].g * .5, nw), lerp(.42, NC[0].b * .5, nw)); }
    stU.uRev.value = rev; stage.visible = rev > .002; ground.material.uniforms.uSt.value = rev;
    const lv = (o) => ss(o, o + .3, on); stU.uOn.value = lv(.1); FLOODS.forEach(([, , , , c, p], i) => { const q3 = lv(.3 + (i % 5) * .08) * p * 1.5, k3 = tint(c, i); U.uLC.value[i].set(k3.r * q3, k3.g * q3, k3.b * q3); }); { const q3 = lv(.15) * 5.2; U.uLC.value[NL - 1].set(.95, .16, .85).lerp(stU.uNP.value[0], nw).multiplyScalar(q3); }
    beams.forEach((b, i) => { const u = b.material.uniforms; u.uC.value.copy(tint(b.material.userData.col, i)); u.uP.value = b.material.userData.pow * lv(b.material.userData.on); b.visible = u.uP.value > .002; if (b.visible && b.userData.sway) { look.copy(b.userData.d); look.x += Math.sin(time * .5 + b.userData.ph) * b.userData.sway; b.quaternion.setFromUnitVectors(V3(0, -1, 0), look.normalize()); } });
    glows.forEach((g) => { const u = g.userData, v = lv(u.on) * u.pow; g.visible = v > .002; g.material.color.copy(u.col).multiplyScalar(v); });
    skyU.uGlow.value = lv(.4) * .16; U.uMist.value = lv(.2) * lerp(1, .22, ss(3, 13, pos.y)); U.uMistC.value.setRGB(stU.uGC.value.x * .78, stU.uGC.value.y * .6, stU.uGC.value.z * .85);
    fogU.uA.value = Math.max(.5 * ss(.24, .36, pv) * (1 - ss(.44, .52, pv) * .4), .8 * lv(.1)); fogU.uFC.value.copy(U.uFog.value).multiplyScalar(lerp(.9, .5, night)); fogU.uGl.value = lv(.15) * .9 * lerp(1, .4, ss(3, 13, pos.y)); fogM.visible = fogU.uA.value > .004;
    ptU.uPx.value = H * pr * 1.1; ptU.uFly.value = night * .9; ptU.uPet.value = (1 - ss(.16, .3, pv)) * open;
    wil.visible = pv < .125; wil.position.copy(pos); wil.quaternion.copy(cam.quaternion); wU.uOpen.value = open; wU.uVel.value = cl(vel, -1, 1); wU.uAsp.value = W / H; wU.uFade.value = 1 - ss(.095, .122, pv);
    bloom.strength = lerp(.12, .42, lv(.1)); bloom.threshold = lerp(1.2, .72, night); renderer.toneMappingExposure = lerp(.98, 1.05, night);
    grade.uniforms.uT.value = time % 7; { const g = grade.uniforms, m = Math.sin(Math.PI * bk) * (sa === sb ? 0 : 1); g.uWin.value.set(...win); g.uRes.value.set(W, H); g.uPg.value = page; g.uSoft.value = .6 + m * (wa[2] === 1 || wb[2] === 1 ? .2 : .055) * Math.min(W, H); g.uT2.value = time; g.uGh.value = ss(.65, .755, pv) * (1 - (sa === ST.teaser ? ss(.45, .95, bk) : 1)); document.body.classList.toggle("paper", page > (wb[2] === 1 && wa[2] < 1 ? .1 : .55)); document.body.classList.toggle("paging", page > .03); } grade.uniforms.uDim.value = after; grade.uniforms.uN.value = night; renderer.info.reset(); comp.render();
  };
  // quality governor: lower resolution, then grass, until the frame rate holds
  let acc = 0, nf = 0, lvl = 0; const govern = (dt) => { if (dt > .25) return; acc += dt; if (++nf < 50) return; const ms = acc / nf * 1000; acc = nf = 0; if (ms > 24 && lvl < 5) { lvl++; if (lvl === 3) { G1.geometry.instanceCount *= .6; G2.geometry.instanceCount *= .5; } else { pr = Math.max(.7, pr * .82); W = 0; } } };
  return { ready: Promise.all(waits).then(() => { bake(); size(); warm = true; draw(.6, 0, 4); draw(.05, 0, 4); warm = false; lpv = vel = 0; }), draw, govern, info: () => ({ leaves: MODELS.map((M) => [M.lg.attributes.position.count, M.bg.attributes.position.count]), tris: renderer.info.render.triangles, calls: renderer.info.render.calls, lvl, pr }) };
}

/* ---------- page hook ---------- */
function start() {
  const world = document.getElementById("world"), flat = document.getElementById("s2d"); if (!world || !flat) return;
  const cv = document.createElement("canvas"); cv.id = "s3d"; cv.setAttribute("aria-hidden", "true"); flat.after(cv);
  let S; try { S = boot(cv, Math.min(innerWidth, innerHeight) < 600); } catch (e) { cv.remove(); document.documentElement.classList.remove("g3"); return; } // no WebGL: the 2D meadow stays
  S.ready.then(() => { let last = performance.now(), n = 0, pc = -1; const t0 = last; window.__grove = S; let lost = false; cv.addEventListener("webglcontextlost", () => { lost = true; cv.style.display = "none"; window.__grove3d = false; document.body.classList.remove("grove3d", "paging", "paper"); document.documentElement.classList.remove("g3"); }); // graphics card gave up: hand over to the 2D scene
    const f = (now) => { if (lost) return; requestAnimationFrame(f); if (document.hidden) { last = now; return; } const r = world.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) { last = now; return; }
      const cur = window.__cur || 0, pv = window.__pv || 0, still = cur === pc; pc = cur; if (cur > .5 && still && n++ & 1) return; // half rate once a beat has settled
      S.draw(pv, cur, RM ? 4 : 4 + (now - t0) / 1000); if (cur <= .5 || !still) S.govern((now - last) / 1000); last = now; if (!window.__grove3d) { window.__grove3d = true; document.body.classList.add("grove3d"); } };
    requestAnimationFrame(f); }).catch(() => { cv.remove(); document.documentElement.classList.remove("g3"); });
}
if (!window.__groveManual) start(); else window.__groveBoot = boot;
