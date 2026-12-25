import * as THREE from 'three';

/* ───────────── 기본 준비 ───────────── */
const H = window.HUB;
const $ = (s) => document.querySelector(s);
const body = document.body;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SMALL = Math.min(innerWidth, innerHeight) < 700;
const TOUCH = matchMedia('(pointer: coarse)').matches;
const PORTRAIT = innerWidth / innerHeight < 0.85;
const Q = {
  stars: SMALL ? 3500 : 6000,
  mid: SMALL ? 1500 : 3000,
  near: SMALL ? 420 : 800,
  band: SMALL ? 6000 : 12000,
  gal: SMALL ? 2600 : 5200,
  dust: SMALL ? 260 : 520
};
const PALETTE = ['#ffb08a', '#ffd36b', '#8fb8ff', '#c3a6ff', '#7fe0c4', '#ff9cc6'];
H.works.forEach((w, i) => { w.hex = w.color || PALETTE[i % PALETTE.length]; });

/* 목록 만들기 · 3D 없이 여는 카드 (3D가 안 되는 기기에서도 쓰여요) */
function buildList(onPick) {
  const lb = document.getElementById('listBody'); lb.innerHTML = '';
  const ul = document.createElement('ul');
  H.works.forEach((w) => {
    const li = document.createElement('li'); const b = document.createElement('button'); b.type = 'button';
    b.style.setProperty('--c', w.hex);
    b.innerHTML = '<img alt=""><span><b></b><i></i></span>'; b.querySelector('img').src = w.img; b.querySelector('b').textContent = w.title; b.querySelector('i').textContent = w.sub || '';
    b.onclick = () => onPick(w);
    li.appendChild(b); ul.appendChild(li);
  });
  lb.appendChild(ul);
}
function fillPop(w) {
  const g = (id) => document.getElementById(id);
  g('card').style.setProperty('--c', w.hex);
  g('popImg').src = w.img; g('popImg').alt = w.title + ' 첫 화면';
  g('popCat').textContent = (w.tags || [])[0] || ''; g('popTitle').textContent = w.title; g('popSub').textContent = w.sub || '';
  g('popDesc').textContent = w.desc || '';
  g('popTags').innerHTML = ''; (w.tags || []).forEach((t) => { const sp = document.createElement('span'); sp.textContent = t; g('popTags').appendChild(sp); });
  // 홈 화면에 추가한 앱으로 열었을 때, inside 자료는 브라우저 띠가 붙지 않게 play/ 안에서 연다. 브라우저에서는 지금처럼 새 창으로 연다
  const app = navigator.standalone || matchMedia('(display-mode: standalone)').matches, open = g('popOpen');
  if (app && w.inside) { open.href = '/play/?id=' + encodeURIComponent(w.id); open.removeAttribute('target'); } else { open.href = w.url; open.target = '_blank'; }
}
function fallbackToList() {
  const g = (id) => document.getElementById(id);
  document.body.classList.add('ready', 'no3d');
  g('space').style.display = 'none'; g('homeBtn').style.display = 'none'; g('openList').style.display = 'none';
  const pop = g('pop'), glow = g('glow');
  const close = () => { pop.classList.remove('show'); glow.style.opacity = 0; };
  buildList((w) => { fillPop(w); glow.style.setProperty('--g2', w.hex); glow.style.opacity = 0.55; pop.classList.add('show'); setTimeout(() => g('popOpen').focus({ preventScroll: true }), 60); });
  g('list').classList.add('show', 'static');
  g('popBack').onclick = close;
  pop.addEventListener('click', (e) => { if (e.target === pop) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}
const visitedKey = 'starlight-visited';
let visited = false;
try { visited = localStorage.getItem(visitedKey) === '1'; localStorage.setItem(visitedKey, '1'); } catch (e) { /* 저장 안 돼도 괜찮아요 */ }

function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const R = rng(20261221);
const gauss = () => { let u = 0, v = 0; while (!u) u = R(); while (!v) v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeIn = (t) => t * t * t;

/* 제목 글자 하나씩 */
$('#title').textContent = H.title;
if (H.kicker) $('#kicker').textContent = H.kicker;
document.title = [H.kicker, H.title].filter(Boolean).join(' ');
$('#subtitle').textContent = H.subtitle;

{ // 사진 같은 아주 옅은 입자감
  const c = document.createElement('canvas'); c.width = c.height = 180; const g = c.getContext('2d'); const im = g.createImageData(180, 180);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); document.documentElement.style.setProperty('--grain', `url(${c.toDataURL()})`);
}
/* ───────────── 렌더러 ───────────── */
const canvas = $('#space');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
} catch (e) {
  fallbackToList();
  throw e;
}
let PR = Math.min(devicePixelRatio || 1, SMALL ? 1.5 : 1.75);
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight);
renderer.setClearColor(0x03040b, 1);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.5, 9000);
scene.add(camera);

/* ───────────── 텍스처 (캔버스로 그림) ───────────── */
function canvasTex(size, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); draw(g, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const glowTex = canvasTex(128, (g, s) => {
  const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.12, 'rgba(255,255,255,.85)');
  r.addColorStop(0.3, 'rgba(255,255,255,.32)'); r.addColorStop(0.6, 'rgba(255,255,255,.07)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, s, s);
});
const spikeTex = canvasTex(256, (g, s) => {
  const c = s / 2; g.translate(c, c); g.globalCompositeOperation = 'lighter';
  for (const [len, w, a] of [[c, 2.2, 0.9], [c * 0.62, 1.4, 0.45]]) {
    for (let k = 0; k < 2; k++) {
      g.save(); g.rotate(k * Math.PI / 2 + (len < c ? Math.PI / 4 : 0));
      const lg = g.createLinearGradient(-len, 0, len, 0);
      lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, `rgba(255,255,255,${a})`); lg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = lg; g.fillRect(-len, -w / 2, len * 2, w); g.restore();
    }
  }
  const r = g.createRadialGradient(0, 0, 0, 0, 0, c * 0.22);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(-c, -c, s, s);
});
const ringTex = canvasTex(256, (g, s) => {
  const c = s / 2; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.4;
  g.beginPath(); g.arc(c, c, c * 0.78, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,255,255,.5)';
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.beginPath(); g.arc(c, c, c * 0.92, a - 0.22, a + 0.22); g.stroke(); }
});

/* ───────────── 점(별) 재질 ───────────── */
function pointsMaterial({ atten = 0, twinkle = 1, opacity = 1 } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPR: { value: PR }, uAtt: { value: atten }, uTw: { value: REDUCE ? 0 : twinkle }, uOp: { value: opacity } },
    vertexShader: `
      attribute float size; attribute vec3 color; attribute float phase;
      uniform float uTime, uPR, uAtt, uTw;
      varying vec3 vC; varying float vA;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        float tw = 1.0 + uTw * 0.38 * sin(uTime * (0.8 + phase) + phase * 40.0);
        float s = (uAtt > 0.0 ? size * uAtt / -mv.z : size) * uPR * tw;
        vA = clamp(tw, 0.0, 1.4) * smoothstep(8.0, 70.0, -mv.z);
        if (s < 1.6) { vA *= s / 1.6; s = 1.6; }
        gl_PointSize = min(s, 80.0);
        vC = color;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uOp; varying vec3 vC; varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d); a *= a;
        gl_FragColor = vec4(vC, a * vA * uOp);
      }`
  });
}
const pointMats = [];
function makePoints(pos, col, size, phase, opts) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('size', new THREE.Float32BufferAttribute(size, 1));
  g.setAttribute('phase', new THREE.Float32BufferAttribute(phase, 1));
  const m = pointsMaterial(opts); pointMats.push(m);
  const p = new THREE.Points(g, m); p.frustumCulled = false; return p;
}
const TEMP = [[0.62, 0.74, 1.0], [0.8, 0.87, 1.0], [1, 1, 1], [1, 0.96, 0.86], [1, 0.86, 0.66], [1, 0.72, 0.52]];
const TEMP_W = [0.12, 0.22, 0.3, 0.18, 0.12, 0.06];
function starColor(bright = 1) {
  let r = R(), i = 0; while (i < TEMP.length - 1 && (r -= TEMP_W[i]) > 0) i++;
  return TEMP[i].map((v) => v * bright);
}

/* ───────────── 1. 별 하늘 (먼 별 · 중간 별 · 가까운 별, 세 겹) ───────────── */
{
  const shell = (n, r0, r1, atten, sizeFn, bright) => {
    const pos = [], col = [], size = [], ph = [];
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3(gauss(), gauss(), gauss()).normalize().multiplyScalar(r0 + R() * (r1 - r0));
      pos.push(v.x, v.y, v.z);
      const big = R() < 0.03;
      col.push(...starColor(big ? 1 : bright()));
      size.push(sizeFn(big)); ph.push(R());
    }
    scene.add(makePoints(pos, col, size, ph, { atten, twinkle: 1 }));
  };
  shell(Q.stars, 2400, 4200, 0, (big) => (big ? 3.2 + R() * 2.6 : 1.1 + Math.pow(R(), 3) * 2.2), () => 0.35 + R() * 0.55);
  shell(Q.mid, 650, 1800, 1300, (big) => (big ? 4 + R() * 3 : 1.2 + R() * 1.8), () => 0.4 + R() * 0.5);
  shell(Q.near, 70, 620, 320, (big) => (big ? 3.2 + R() * 2 : 0.9 + R() * 1.4), () => 0.3 + R() * 0.45);
}

{ // 망원경 사진처럼 십자 빛이 나는 밝은 별 몇 개
  for (let i = 0; i < 16; i++) {
    const v = new THREE.Vector3(gauss(), gauss() * 0.7, gauss()).normalize().multiplyScalar(700 + R() * 1100);
    const col = new THREE.Color(...starColor(1));
    const g = new THREE.Group(); g.position.copy(v);
    const sc = 14 + R() * 22;
    const a = new THREE.Sprite(new THREE.SpriteMaterial({ map: spikeTex, color: col, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, rotation: 0.2 }));
    a.scale.setScalar(sc * 2.2); g.add(a);
    const b = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
    b.scale.setScalar(sc * 0.7); g.add(b);
    scene.add(g);
  }
}
/* ───────────── 2. 은하수 띠 ───────────── */
const bandQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.55, 0.3, 0.42));
{
  const pos = [], col = [], size = [], ph = [];
  for (let i = 0; i < Q.band; i++) {
    const lon = R() * Math.PI * 2;
    const core = Math.exp(-Math.pow(Math.atan2(Math.sin(lon - 0.9), Math.cos(lon - 0.9)), 2) / 1.4);
    const lat = gauss() * (0.06 + 0.1 * core);
    const v = new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)).applyQuaternion(bandQuat).multiplyScalar(2700 + R() * 900);
    pos.push(v.x, v.y, v.z);
    const warm = R() < 0.35 + core * 0.4;
    const b = (0.18 + R() * 0.38) * (0.6 + core * 0.7);
    col.push(...(warm ? [1, 0.86, 0.7] : [0.75, 0.82, 1]).map((x) => x * b));
    size.push(1 + R() * 1.6);
    ph.push(R());
  }
  scene.add(makePoints(pos, col, size, ph, { twinkle: 0.4 }));
  // 은하수 빛 번짐
  for (let i = 0; i < 26; i++) {
    const lon = (i / 26) * Math.PI * 2;
    const core = Math.exp(-Math.pow(Math.atan2(Math.sin(lon - 0.9), Math.cos(lon - 0.9)), 2) / 1.4);
    const v = new THREE.Vector3(Math.cos(lon), gauss() * 0.03, Math.sin(lon)).applyQuaternion(bandQuat).multiplyScalar(3000);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color().setHSL(0.6 - core * 0.5, 0.45, 0.55), transparent: true, opacity: 0.05 + core * 0.1, blending: THREE.AdditiveBlending, depthWrite: false }));
    s.position.copy(v); s.scale.setScalar(900 + core * 900); scene.add(s);
  }
}

/* ───────────── 3. 성운 (한 번만 그려 두고 재사용) ───────────── */
const NEB_FS = `
  precision highp float;
  uniform vec3 cA, cB, cC; uniform float seed, stretch;
  varying vec2 vUv;
  float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
  float fbm(vec2 p){ float v = 0.0, a = 0.5; for(int i=0;i<7;i++){ v += a*noise(p); p = p*2.02 + vec2(17.1, 9.2); a *= 0.5; } return v; }
  void main(){
    vec2 p = (vUv * 2.0 - 1.0) * vec2(1.0, stretch);
    vec2 q = vec2(fbm(p*1.5 + seed), fbm(p*1.5 + seed + 5.2));
    vec2 r = vec2(fbm(p*2.1 + 3.2*q + seed + 1.7), fbm(p*2.1 + 3.2*q + seed + 9.2));
    float f = fbm(p*1.7 + 2.6*r + seed);
    float mask = smoothstep(1.05, 0.1, length(p + (q - 0.5) * 0.9));
    float dens = pow(clamp(f * 1.35 - 0.22, 0.0, 1.0), 2.0) * mask;
    float fil = pow(1.0 - abs(f * 2.0 - 1.0), 7.0) * mask;
    float dust = smoothstep(0.55, 0.75, fbm(p*3.0 + r*2.0 + seed + 30.0));
    vec3 col = mix(cA, cB, clamp(length(q) * 0.9, 0.0, 1.0));
    col = mix(col, cC, clamp(r.y * r.y * 1.5, 0.0, 1.0));
    col += cC * fil * 0.8;
    float core = pow(mask, 3.0) * smoothstep(0.35, 0.8, f);
    col += cC * core * 0.22;
    col = mix(vec3(dot(col, vec3(0.299, 0.587, 0.114))), col, 1.45);
    float a = clamp(dens * 1.8 + fil * 0.4 + core * 0.3, 0.0, 1.0) * (1.0 - dust * 0.85);
    gl_FragColor = vec4(col * a, a);
  }`;
const NEB_RES = SMALL ? 384 : 512;
function nebulaTexture(cA, cB, cC, seed, stretch = 1) {
  const rt = new THREE.WebGLRenderTarget(NEB_RES, NEB_RES, { type: THREE.UnsignedByteType, depthBuffer: false });
  const mat = new THREE.ShaderMaterial({
    uniforms: { cA: { value: new THREE.Color(cA) }, cB: { value: new THREE.Color(cB) }, cC: { value: new THREE.Color(cC) }, seed: { value: seed }, stretch: { value: stretch } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: NEB_FS
  });
  const geo = new THREE.PlaneGeometry(2, 2);
  const s = new THREE.Scene(); s.add(new THREE.Mesh(geo, mat));
  renderer.setRenderTarget(rt); renderer.render(s, camera); renderer.setRenderTarget(null);
  mat.dispose(); geo.dispose();
  return rt.texture;
}
const nebulae = [];
const NEB = [
  // 위치, 크기, 진한 색, 중간 색, 밝은 색, 씨앗, 불투명도, 회전, 겹 수
  [[-520, 140, -900], 1300, '#2a1458', '#c2407e', '#7fd4ff', 3.1, 0.85, 0.3, 3],
  [[620, -200, -720], 1000, '#062a48', '#1aa6c8', '#d8f6ff', 11.7, 0.8, -0.6, 3],
  [[220, 480, -1350], 1000, '#3a0c08', '#e0582c', '#ffd9a0', 23.4, 0.75, 1.2, 2],
  [[1000, 240, 420], 1200, '#1d0f3a', '#6b48c8', '#f0b8ff', 41.9, 0.6, 2.0, 2],
  [[-1000, -340, 240], 900, '#04281f', '#2aa37f', '#c8ffe8', 57.2, 0.55, -1.1, 2],
  [[-280, -640, 800], 1100, '#2b0b2c', '#b0336a', '#ffc0d8', 71.5, 0.5, 0.7, 2],
  // 별들 사이로 가까이 지나가는 옅은 성운 자락
  [[-240, 60, -300], 460, '#140c30', '#5a3aa0', '#a8c8ff', 88.8, 0.4, 0.4, 2],
  [[300, -110, 60], 400, '#081c30', '#2a6aa0', '#c0e8ff', 93.3, 0.3, -0.9, 1],
  [[-60, 160, 330], 360, '#24102a', '#9a3a7a', '#ffd0e8', 97.1, 0.26, 1.7, 1]
];
for (const [p, size, a, b, c, seed, op, rot, layers] of NEB) {
  const center = new THREE.Vector3(...p);
  const out = center.clone().normalize();
  const L = SMALL && size > 600 ? Math.min(layers, 2) : layers;
  for (let j = 0; j < L; j++) {
    const k = j - (L - 1) / 2;
    const tex = nebulaTexture(a, b, c, seed + j * 1.37, 1 + ((seed + j) % 3) * 0.15);
    const m = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: op * (L > 1 ? 0.5 : 0.9), blending: THREE.AdditiveBlending, depthWrite: false, rotation: rot + j * 0.9 });
    const sp = new THREE.Sprite(m);
    sp.position.copy(center).addScaledVector(out, k * size * 0.22).add(new THREE.Vector3(k * size * 0.08, -k * size * 0.05, 0));
    const sc = size * (1 - Math.abs(k) * 0.16); sp.scale.setScalar(sc); scene.add(sp);
    nebulae.push({ s: sp, base: rot + j * 0.9, speed: (R() - 0.5) * 0.006, op: m.opacity, size: sc });
  }
  // 성운 속에서 태어나는 밝은 별들
  const pos = [], col = [], sz = [], ph = [];
  const cc = new THREE.Color(c);
  const n = size < 600 ? 18 : 70;
  for (let i = 0; i < n; i++) {
    pos.push(p[0] + gauss() * size * 0.14, p[1] + gauss() * size * 0.14, p[2] + gauss() * size * 0.12);
    const kk = 0.5 + R() * 0.5; col.push(cc.r * kk + 0.3, cc.g * kk + 0.3, cc.b * kk + 0.3);
    sz.push(R() < 0.1 ? 4 + R() * 3 : 1.4 + R() * 1.6); ph.push(R());
  }
  scene.add(makePoints(pos, col, sz, ph, { atten: 900, twinkle: 1.2 }));
}

/* ───────────── 4. 은하들 ───────────── */
const galaxies = [];
function makeGalaxy({ at, rot, radius, arms, spin, inner, outer, count, tilt = 0.06 }) {
  const pos = [], col = [], size = [], ph = [];
  const ci = new THREE.Color(inner), co = new THREE.Color(outer), tmp = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const r = Math.pow(R(), 1.7) * radius;
    const branch = ((i % arms) / arms) * Math.PI * 2;
    const a = branch + (r / radius) * spin;
    const spread = (0.08 + 0.32 * (r / radius)) * radius * 0.35;
    const x = Math.cos(a) * r + Math.pow(R(), 2.6) * (R() < 0.5 ? 1 : -1) * spread;
    const z = Math.sin(a) * r + Math.pow(R(), 2.6) * (R() < 0.5 ? 1 : -1) * spread;
    const y = gauss() * radius * tilt * (1.1 - r / radius);
    pos.push(x, y, z);
    tmp.copy(ci).lerp(co, Math.pow(r / radius, 0.7));
    const b = 0.35 + R() * 0.65; col.push(tmp.r * b, tmp.g * b, tmp.b * b);
    size.push(1.2 + R() * 2.4); ph.push(R());
  }
  const pts = makePoints(pos, col, size, ph, { atten: 900, twinkle: 0.25 });
  const grp = new THREE.Group(); grp.add(pts);
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: inner, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
  core.scale.setScalar(radius * 0.55); grp.add(core);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: outer, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.scale.setScalar(radius * 2.2); grp.add(halo);
  grp.position.set(...at); grp.rotation.set(...rot);
  scene.add(grp); galaxies.push({ grp, pts, speed: 0.012 + R() * 0.01 });
}
makeGalaxy({ at: [-720, -560, -1500], rot: [1.05, 0, 0.25], radius: 460, arms: 3, spin: 4.2, inner: '#ffdcae', outer: '#5c7dff', count: Q.gal });
makeGalaxy({ at: [1050, 480, -1800], rot: [0.5, 0, -0.6], radius: 200, arms: 2, spin: 5.0, inner: '#fff2d6', outer: '#9b7cff', count: Q.gal * 0.45 | 0 });
makeGalaxy({ at: [-1400, 360, -700], rot: [1.46, 0.2, 1.2], radius: 260, arms: 2, spin: 3.4, inner: '#ffe0c0', outer: '#ff8fa8', count: Q.gal * 0.4 | 0, tilt: 0.04 });
makeGalaxy({ at: [900, -600, 1300], rot: [0.8, 0.4, 0.2], radius: 300, arms: 4, spin: 3.0, inner: '#fff4e0', outer: '#7ad0ff', count: Q.gal * 0.5 | 0 });
// 아주 먼 은하 얼룩
for (let i = 0; i < 22; i++) {
  const v = new THREE.Vector3(gauss(), gauss(), gauss()).normalize().multiplyScalar(2600 + R() * 600);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color().setHSL(R() < 0.5 ? 0.08 : 0.62, 0.5, 0.7), transparent: true, opacity: 0.35 + R() * 0.3, blending: THREE.AdditiveBlending, depthWrite: false, rotation: R() * Math.PI }));
  s.position.copy(v); const k = 18 + R() * 30; s.scale.set(k, k * (0.3 + R() * 0.5), 1); scene.add(s);
}

/* ───────────── 6. 가까운 우주 먼지 (깊이감) ───────────── */
let dust;
{
  const pos = [], col = [], size = [], ph = [];
  for (let i = 0; i < Q.dust; i++) {
    pos.push((R() - 0.5) * 800, (R() - 0.5) * 500, (R() - 0.5) * 800);
    const b = 0.15 + R() * 0.25; col.push(0.7 * b, 0.8 * b, 1 * b); size.push(1.4 + R() * 2.2); ph.push(R());
  }
  dust = makePoints(pos, col, size, ph, { atten: 220, twinkle: 0 });
  scene.add(dust);
}

/* ───────────── 7. 작업물 별 (자료 하나 = 별 하나, 자료끼리 이어진 별자리) ───────────── */
const works = [];
// 나선 배치: 첫 자료가 맨 아래, 다음 자료일수록 가운데 축을 돌며 한 칸씩 올라가요.
// 높이가 모두 달라서 우주가 어느 각도로 돌아도 가까운 별과 먼 별이 섞여 보이고 겹침이 적어요
const TV = Math.tan(THREE.MathUtils.degToRad(55 / 2));
const TALL = { radius: 540, spread: 0.185, bottom: -0.6, top: 0.49, start: 2.3, step: 1.95 }; // 휴대폰
const WIDE = { radius: 360, spread: 0.36, bottom: -0.5, top: 0.5, start: 2.62, step: 2.65 }; // 넓은 화면
let portrait = PORTRAIT, baseR = 0, baseAsp = 1;
function placeWorks() {
  baseAsp = innerWidth / innerHeight; portrait = baseAsp < 0.85;
  const L = portrait ? TALL : WIDE, n = works.length;
  baseR = L.radius;
  works.forEach((w, i) => {
    const a = L.start + i * L.step, rho = baseR * L.spread, t = n > 1 ? i / (n - 1) : 0.5;
    w.pos.set(Math.cos(a) * rho, lerp(L.bottom, L.top, t) * baseR * TV, Math.sin(a) * rho);
    w.g.position.copy(w.pos);
  });
}
H.works.forEach((w) => {
  const p = new THREE.Vector3();
  const color = new THREE.Color(w.hex);
  const g = new THREE.Group();
  const mk = (tex, sc, op, col) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(sc); g.add(sp); return sp; };
  const halo = mk(glowTex, 40, 0.5, color);
  const spikes = mk(spikeTex, 30, 0.85, new THREE.Color('#ffffff').lerp(color, 0.35));
  const core = mk(glowTex, 8, 1, new THREE.Color('#ffffff'));
  const ring = mk(ringTex, 17, 0.0, color);
  scene.add(g);
  works.push({ ...w, pos: p, g, halo, spikes, core, ring, color, hover: 0, phase: R() * 6 });
});

placeWorks();

// 자료끼리 잇기: 나선을 따라 순서대로
const edges = works.slice(1).map((_, i) => [i, i + 1]);
const linePos = new Float32Array(edges.length * 6), lineCol = [];
const placeLines = () => edges.forEach(([i, j], k) => { works[i].pos.toArray(linePos, k * 6); works[j].pos.toArray(linePos, k * 6 + 3); });
placeLines();
for (const [i, j] of edges) lineCol.push(works[i].color.r, works[i].color.g, works[i].color.b, works[j].color.r, works[j].color.g, works[j].color.b);
const lineGeo = new THREE.BufferGeometry();
lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
lineGeo.setAttribute('color', new THREE.Float32BufferAttribute(lineCol, 3));
const lineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
const links = new THREE.LineSegments(lineGeo, lineMat); scene.add(links);
const linkSegCount = edges.length * 2;
// 선을 따라 흐르는 빛
const pulses = edges.map(([i, j], k) => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color('#ffffff').lerp(works[i].color, 0.4), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  sp.scale.setScalar(5); scene.add(sp);
  return { sp, a: works[i].pos, b: works[j].pos, ph: k * 0.37 + R(), speed: 0.12 + R() * 0.06, dir: R() < 0.5 ? 1 : -1 };
});

/* ───────────── 8. 별똥별 ───────────── */
const shoots = [];
for (let i = 0; i < 3; i++) {
  const N = 28, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N), ph = new Float32Array(N);
  for (let j = 0; j < N; j++) { const k = 1 - j / N; size[j] = 1 + 5.5 * k * k; const b = Math.pow(k, 1.6); col.set([b, b * 0.97, b * 0.9], j * 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('size', new THREE.BufferAttribute(size, 1)); g.setAttribute('phase', new THREE.BufferAttribute(ph, 1));
  const m = pointsMaterial({ atten: 520, twinkle: 0 }); pointMats.push(m);
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.visible = false; scene.add(p);
  shoots.push({ p, m, life: 0, dur: 1, head: new THREE.Vector3(), dir: new THREE.Vector3(), speed: 0 });
}
let nextShoot = 3;
function spawnShoot() {
  const s = shoots.find((x) => !x.p.visible); if (!s) return;
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
  const right = new THREE.Vector3().crossVectors(fwd, camera.up).normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
  const dist = 380 + R() * 380;
  s.head.copy(camera.position).addScaledVector(fwd, dist).addScaledVector(right, (R() - 0.5) * dist * 1.1).addScaledVector(up, dist * (0.15 + R() * 0.35));
  s.dir.copy(right).multiplyScalar(R() < 0.5 ? 1 : -1).addScaledVector(up, -0.45 - R() * 0.4).normalize();
  s.speed = 380 + R() * 260; s.dur = 0.9 + R() * 0.7; s.life = 0; s.p.visible = true;
}
function updateShoots(dt) {
  for (const s of shoots) {
    if (!s.p.visible) continue;
    s.life += dt; const t = s.life / s.dur;
    if (t >= 1) { s.p.visible = false; continue; }
    s.head.addScaledVector(s.dir, s.speed * dt);
    const a = s.p.geometry.attributes.position.array;
    for (let j = 0; j < 28; j++) { const k = j * 3.2; a[j * 3] = s.head.x - s.dir.x * k; a[j * 3 + 1] = s.head.y - s.dir.y * k; a[j * 3 + 2] = s.head.z - s.dir.z * k; }
    s.p.geometry.attributes.position.needsUpdate = true;
    s.m.uniforms.uOp.value = Math.sin(Math.PI * t);
  }
}

/* ───────────── 9. 워프 줄무늬 (항해할 때) ───────────── */
const WN = 260;
const warpPos = new Float32Array(WN * 6);
const warpData = [];
for (let i = 0; i < WN; i++) { const a = R() * Math.PI * 2, r = 4 + Math.pow(R(), 0.6) * 42; warpData.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: -20 - R() * 380 }); }
const warpGeo = new THREE.BufferGeometry(); warpGeo.setAttribute('position', new THREE.BufferAttribute(warpPos, 3));
const warpMat = new THREE.LineBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
const warp = new THREE.LineSegments(warpGeo, warpMat); warp.frustumCulled = false; camera.add(warp);
let warpK = 0;
function updateWarp(dt) {
  warp.visible = warpK > 0.02;
  warpMat.opacity = warpK * 0.75;
  if (!warp.visible) return;
  const v = 900 * warpK, len = 2 + 70 * warpK;
  for (let i = 0; i < WN; i++) {
    const d = warpData[i]; d.z += v * dt;
    if (d.z > -6) { const a = R() * Math.PI * 2, r = 4 + Math.pow(R(), 0.6) * 42; d.x = Math.cos(a) * r; d.y = Math.sin(a) * r; d.z = -400; }
    warpPos.set([d.x, d.y, d.z, d.x, d.y, d.z - len], i * 6);
  }
  warpGeo.attributes.position.needsUpdate = true;
}

/* ───────────── 10. 카메라 움직임 ───────────── */
const orbit = { theta: 0, phi: 0.2, radius: 250, target: new THREE.Vector3(), vt: 0, vp: 0 };
// 별 자리는 지금 화면 비율에 맞춰 놓았으니, 화면이 더 좁아졌을 때만 뒤로 물러나요
const homeRadius = () => clamp(baseR * Math.max(1, baseAsp * innerHeight / innerWidth), 230, 900);
const homeOrbit = { radius: homeRadius(), target: new THREE.Vector3() };
const look = new THREE.Vector3();
const mouse = { x: 0, y: 0 };
let state = 'intro';
let lastInput = performance.now();
let tweens = [];
function tween(dur, update, done) { const t = { t0: performance.now(), dur: dur * 1000, update, done }; tweens.push(t); if (dur <= 0) { update(1); done && done(); tweens = tweens.filter((x) => x !== t); } return t; }
function runTweens(now) {
  for (const t of [...tweens]) {
    const p = clamp((now - t.t0) / t.dur, 0, 1); t.update(p);
    if (p >= 1) { tweens = tweens.filter((x) => x !== t); t.done && t.done(); }
  }
}
function orbitPos(o, out = new THREE.Vector3()) {
  return out.set(Math.sin(o.theta) * Math.cos(o.phi), Math.sin(o.phi), Math.cos(o.theta) * Math.cos(o.phi)).multiplyScalar(o.radius).add(o.target);
}

/* ───────────── 11. 이름표 ───────────── */
const labelsEl = $('#labels');
works.forEach((w) => {
  const el = document.createElement('div'); el.className = 'label';
  el.innerHTML = `<b></b><i></i>`; el.querySelector('b').textContent = w.title; el.querySelector('i').textContent = w.sub || '';
  labelsEl.appendChild(el); w.el = el;
});
let hudBoxes = [];
const measureLabels = () => {
  works.forEach((w) => {
    const sub = w.el.lastChild; w.el.classList.remove('brief');
    w.lw = w.el.offsetWidth; w.lh = w.el.offsetHeight;
    sub.style.display = 'none'; w.tw = w.el.offsetWidth; w.th = w.el.offsetHeight; sub.style.display = '';
  });
  hudBoxes = ['.brand', '.tools', '.hint'].map((q) => { const b = $(q).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; });
};
measureLabels(); document.fonts?.ready.then(measureLabels); window.__measureLabels = measureLabels;
const tmpV = new THREE.Vector3();
function toScreen(v) {
  tmpV.copy(v).project(camera);
  return { x: (tmpV.x * 0.5 + 0.5) * innerWidth, y: (-tmpV.y * 0.5 + 0.5) * innerHeight, front: tmpV.z < 1 };
}
let labelAlpha = 0;
const hit = (a, b, m) => a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m;
function lineHits(b, p, q) { // 선이 네모를 지나가는지
  let t0 = 0, t1 = 1;
  for (const [o, d, lo, hi] of [[p.sx, q.sx - p.sx, b[0], b[2]], [p.sy, q.sy - p.sy, b[1], b[3]]]) {
    if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) return false; continue; }
    const u = (lo - o) / d, v = (hi - o) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
  }
  return t0 < t1;
}
// 이름표 자리: 0 아래 · 1 위 · 2 오른쪽 · 3 왼쪽. 4~7은 같은 자리에 제목만
function labelBox(w, slot) {
  const side = slot % 4, full = slot < 4, k = w.lk;
  const bw = (full ? w.lw : w.tw) * k, bh = (full ? w.lh : w.th) * k, gap = 20 * k;
  const x = side === 2 ? w.sx + gap : side === 3 ? w.sx - gap - bw : clamp(w.sx - bw / 2, 8, Math.max(8, innerWidth - bw - 8));
  const y = side === 0 ? w.sy + gap : side === 1 ? w.sy - gap - bh : w.sy - bh / 2;
  return [x, y, x + bw, y + bh];
}
// 가까운 별부터 자리를 잡고, 이름표·별·제목·버튼과 겹치면 비켜요. 자리가 없으면 설명을, 그래도 없으면 이름표를 잠시 숨겨요
function layoutLabels() {
  const taken = [];
  for (const w of [...works].sort((a, b) => a.dist - b.dist)) {
    if (!w.front) continue;
    let best = -1, bestCost = Infinity, bestBox = null;
    for (let slot = 0; slot < 8; slot++) {
      const b = labelBox(w, slot), keep = slot === w.slot, m = keep ? 0 : 5;
      if (b[0] < 4 || b[2] > innerWidth - 4 || b[1] < 4 || b[3] > innerHeight - 4) continue;
      if (hudBoxes.some((h) => hit(b, h, m)) || taken.some((o) => hit(b, o, m))) continue;
      if (works.some((o) => o !== w && o.front && hit(b, [o.sx - 11, o.sy - 11, o.sx + 11, o.sy + 11], m))) continue;
      let cost = (slot < 4 ? 0 : 6) + [0, 0.4, 0.2, 0.2][slot % 4] - (keep ? 1.2 : 0);
      for (const [i, j] of edges) if (works[i].front && works[j].front && lineHits(b, works[i], works[j])) cost += 1;
      if (cost < bestCost) { best = slot; bestCost = cost; bestBox = b; }
    }
    w.slot = best;
    if (bestBox) taken.push(bestBox);
  }
}
function updateLabels() {
  const flying = state !== 'idle' && state !== 'intro';
  for (const w of works) {
    const s = toScreen(w.pos); w.sx = s.x; w.sy = s.y; w.front = s.front;
    w.dist = camera.position.distanceTo(w.pos);
    w.near = homeOrbit.radius / w.dist; // 1보다 크면 가운데보다 가까운 별
    w.lk = clamp(w.near, 0.94, 1.22);
  }
  if (!flying) layoutLabels();
  for (const w of works) {
    const shown = w.slot >= 0 && w.front;
    let a = shown ? clamp(0.35 + w.near * 0.7, 0.72, 1) * clamp(w.near * 2.5 - 0.5, 0, 1) : 0;
    a *= labelAlpha; if (flying) a = 0;
    w.la = lerp(w.la || 0, a, 0.08);
    w.ly = lerp(w.ly || 0, w === hovered ? -4 : 0, 0.12);
    if (shown) {
      w.box = labelBox(w, w.slot);
      const ox = w.box[0] - w.sx, oy = w.box[1] - w.sy, f = w.ox === undefined || w.la < 0.02 ? 1 : 0.14;
      w.ox = lerp(w.ox ?? ox, ox, f); w.oy = lerp(w.oy ?? oy, oy, f);
      w.el.dataset.side = w.slot % 4; w.el.classList.toggle('brief', w.slot > 3);
    } else w.box = null;
    w.el.style.opacity = w.la.toFixed(3);
    w.el.style.transform = `translate3d(${(w.sx + (w.ox || 0)).toFixed(2)}px,${(w.sy + (w.oy || 0) + w.ly).toFixed(2)}px,0) scale(${w.lk.toFixed(3)})`;
    w.el.classList.toggle('hot', w === hovered);
  }
}

/* ───────────── 12. 고르기 (누르기·올리기) ───────────── */
let hovered = null;
function pick(x, y) {
  const onLabel = works.find((w) => w.box && w.la > 0.4 && x >= w.box[0] && x <= w.box[2] && y >= w.box[1] && y <= w.box[3]);
  if (onLabel) return onLabel;
  let best = null, bd = TOUCH ? 46 : 34;
  for (const w of works) { if (!w.front) continue; const d = Math.hypot(w.sx - x, w.sy - y); if (d < bd) { bd = d; best = w; } }
  return best;
}
let drag = null;
canvas.addEventListener('pointerdown', (e) => {
  lastInput = performance.now();
  if (state === 'intro') { finishIntro(); return; }
  if (state !== 'idle') return;
  drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1;
  if (drag && e.pointerId === drag.id) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy);
    drag.x = e.clientX; drag.y = e.clientY;
    if (drag.moved > 6) { canvas.classList.add('dragging'); orbit.vt = -dx * 0.0042; orbit.vp = dy * 0.0032; orbit.theta += orbit.vt; orbit.phi = clamp(orbit.phi + orbit.vp, -0.9, 1.1); }
    lastInput = performance.now();
    return;
  }
  if (state === 'idle') { const h = pick(e.clientX, e.clientY); hovered = h; canvas.classList.toggle('hovering', !!h); }
});
canvas.addEventListener('pointerup', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  canvas.classList.remove('dragging');
  const wasDrag = drag.moved > 6; drag = null;
  if (!wasDrag && state === 'idle') { const w = pick(e.clientX, e.clientY); if (w) flyTo(w); }
});
canvas.addEventListener('pointercancel', () => { drag = null; canvas.classList.remove('dragging'); });
canvas.addEventListener('wheel', (e) => {
  e.preventDefault(); if (state !== 'idle') return; lastInput = performance.now();
  orbit.radius = clamp(orbit.radius * (1 + e.deltaY * 0.0012), 110, Math.max(620, homeOrbit.radius * 1.4));
}, { passive: false });
// 두 손가락 확대·축소
const touches = new Map(); let pinch0 = 0, rad0 = 0;
canvas.addEventListener('touchstart', (e) => { if (e.touches.length === 2) { drag = null; pinch0 = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); rad0 = orbit.radius; } }, { passive: true });
canvas.addEventListener('touchmove', (e) => { if (e.touches.length === 2 && pinch0 && state === 'idle') { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); orbit.radius = clamp(rad0 * pinch0 / d, 110, Math.max(620, homeOrbit.radius * 1.4)); } }, { passive: true });
canvas.addEventListener('touchend', () => { pinch0 = 0; touches.clear(); }, { passive: true });

/* ───────────── 13. 항해 → 도착 → 별 속으로 → 팝업 ───────────── */
const glowEl = $('#glow');
// 안 보일 때는 빛 애니메이션이 메모리를 쓰지 않게 숨겨요
function setGlow(v) { glowEl.style.opacity = v; glowEl.style.visibility = v > 0 ? 'visible' : 'hidden'; }
setGlow(0);
const pop = $('#pop');
let current = null, returnTo = null;
function flyTo(w) {
  if (state !== 'idle') return;
  state = 'flying'; current = w; hovered = null; canvas.classList.remove('hovering');
  body.classList.add('flying', 'away');
  $('#live').textContent = `${w.title} 별로 날아가요`;
  const P0 = camera.position.clone(), L0 = look.clone(), S = w.pos.clone();
  const dist = P0.distanceTo(S);
  const dir = P0.clone().sub(S).normalize();
  const E = S.clone().addScaledVector(dir, 16);
  const side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
  const C = P0.clone().lerp(E, 0.5).addScaledVector(side, dist * 0.22).add(new THREE.Vector3(0, dist * 0.1, 0));
  returnTo = { pos: P0, look: L0 };
  const g1 = '#ffffff', g2 = '#' + new THREE.Color('#ffffff').lerp(w.color, 0.45).getHexString(), g3 = '#' + w.color.clone().multiplyScalar(0.55).getHexString();
  glowEl.style.setProperty('--g1', g1); glowEl.style.setProperty('--g2', g2); glowEl.style.setProperty('--g3', g3);
  if (REDUCE) { showPop(w); setGlow(0.9); state = 'popup'; return; }
  const dur = clamp(1.3 + dist / 300, 1.5, 2.5) * (visited ? 0.75 : 1);
  const B = new THREE.Vector3();
  tween(dur, (p) => {
    const e = easeIO(p);
    const a = 1 - e, b = e;
    B.set(0, 0, 0).addScaledVector(P0, a * a).addScaledVector(C, 2 * a * b).addScaledVector(E, b * b);
    camera.position.copy(B);
    look.copy(L0).lerp(S, easeIO(clamp(p / 0.4, 0, 1)));
    camera.fov = 55 + 16 * Math.sin(Math.PI * e);
    camera.updateProjectionMatrix();
  }, () => enterStar(w, dir));
}
function enterStar(w, dir) {
  state = 'entering';
  const P1 = camera.position.clone(), P2 = w.pos.clone().addScaledVector(dir, 2.5);
  tween(0.85, (p) => {
    const e = easeIn(p);
    camera.position.copy(P1).lerp(P2, easeOut(p));
    camera.fov = 55 - 18 * e; camera.updateProjectionMatrix();
    w.halo.scale.setScalar(40 + 220 * e);
    setGlow((e * 0.92).toFixed(3));
  }, () => { state = 'popup'; showPop(w); });
}
function showPop(w) {
  body.classList.remove('flying');
  fillPop(w);
  pop.classList.add('show');
  setTimeout(() => $('#popOpen').focus({ preventScroll: true }), 60);
  $('#live').textContent = `${w.title} 도착. 자료 열기 버튼이 있어요.`;
}
function goBack() {
  if (state !== 'popup') return;
  state = 'returning'; pop.classList.remove('show'); wake();
  const w = current;
  const P1 = camera.position.clone(), L1 = look.clone();
  const P2 = orbitPos(orbit), L2 = orbit.target.clone();
  const fov1 = camera.fov;
  if (REDUCE) { body.classList.remove('away'); setGlow(0); camera.position.copy(P2); look.copy(L2); camera.fov = 55; camera.updateProjectionMatrix(); w.halo.scale.setScalar(40); state = 'idle'; return; }
  tween(1.7, (p) => {
    const e = easeIO(p);
    camera.position.copy(P1).lerp(P2, e); look.copy(L1).lerp(L2, e);
    camera.fov = lerp(fov1, 55, e); camera.updateProjectionMatrix();
    setGlow((0.92 * (1 - easeOut(clamp(p * 2.2, 0, 1)))).toFixed(3));
    w.halo.scale.setScalar(lerp(260, 40, easeOut(clamp(p * 1.6, 0, 1))));
  }, () => { state = 'idle'; current = null; body.classList.remove('away'); });
  setTimeout(() => body.classList.remove('away'), 900);
}
function skip() {
  if (state !== 'flying' && state !== 'entering') return;
  const w = current; tweens = [];
  const dir = camera.position.clone().sub(w.pos).normalize();
  camera.position.copy(w.pos).addScaledVector(dir, 2.5); look.copy(w.pos); camera.fov = 37; camera.updateProjectionMatrix();
  setGlow(0.92); w.halo.scale.setScalar(260); state = 'popup'; showPop(w);
}
$('#skip').addEventListener('click', skip);
$('#popBack').addEventListener('click', goBack);
pop.addEventListener('click', (e) => { if (e.target === pop) goBack(); });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if ($('#list').classList.contains('show')) closeList(); else goBack(); }
  if ((state === 'flying' || state === 'entering') && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); skip(); }
});

/* ───────────── 14. 처음 자리로 · 목록 ───────────── */
$('#homeBtn').onclick = () => {
  if (state !== 'idle') return; lastInput = performance.now();
  const t0 = orbit.target.clone(), r0 = orbit.radius, th0 = orbit.theta, ph0 = orbit.phi;
  const th1 = Math.round(th0 / (Math.PI * 2)) * Math.PI * 2;
  tween(REDUCE ? 0 : 1.8, (p) => { const e = easeIO(p); orbit.target.copy(t0).lerp(homeOrbit.target, e); orbit.radius = lerp(r0, homeOrbit.radius, e); orbit.theta = lerp(th0, th1, e); orbit.phi = lerp(ph0, 0.2, e); });
};
buildList((w0) => { closeList(); if (state === 'intro') finishIntro(); const w = works.find((x) => x.id === w0.id); setTimeout(() => flyTo(w), 80); });
function openList() { $('#list').classList.add('show'); $('#closeList').focus(); }
function closeList() { $('#list').classList.remove('show'); wake(); }
$('#openList').onclick = openList; $('#closeList').onclick = closeList;

/* ───────────── 15. 첫 등장 ───────────── */
let introT = 0; const INTRO = REDUCE ? 0 : 4.2;
function introStep(dt) {
  introT += dt; const p = INTRO ? clamp(introT / INTRO, 0, 1) : 1;
  const e = easeOut(p);
  orbit.radius = lerp(1250, homeOrbit.radius, e);
  orbit.theta = lerp(-0.9, 0, e); orbit.phi = lerp(0.55, 0.2, e);
  const lp = clamp((p - 0.35) / 0.5, 0, 1);
  lineGeo.setDrawRange(0, Math.floor(linkSegCount * lp / 2) * 2);
  labelAlpha = clamp((p - 0.75) / 0.25, 0, 1);
  if (p >= 1) finishIntro();
}
function finishIntro() {
  if (state !== 'intro') return;
  introT = INTRO; orbit.radius = homeOrbit.radius; orbit.theta = 0; orbit.phi = 0.2;
  lineGeo.setDrawRange(0, Infinity); labelAlpha = 1; state = 'idle';
}
requestAnimationFrame(() => body.classList.add('ready'));
setTimeout(() => { $('#hint').style.opacity = 0; }, 12000);

/* ───────────── 16. 매 프레임 ───────────── */
const clock = new THREE.Clock();
const prevCam = new THREE.Vector3();
const drift = new THREE.Vector3(); let driftK = 0;
let frames = 0, slowFrames = 0, tuned = 0, t = 0;
// 카드나 목록이 화면을 덮으면 잠시 뒤 그리기를 쉬고, 닫으면 다시 그려요 (발열·배터리)
let running = true, restSince = 0;
const covered = () => !tweens.length && (state === 'popup' || $('#list').classList.contains('show'));
function wake() {
  restSince = 0;
  if (running || document.hidden) return;
  clock.getDelta(); running = true; renderer.setAnimationLoop(frame);
}
function rest() { running = false; renderer.setAnimationLoop(null); }
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05); t += dt;
  const now = performance.now();
  runTweens(now);
  if (state === 'intro') introStep(dt);

  if (state === 'idle' || state === 'intro') {
    if (state === 'idle' && !drag) {
      orbit.theta += orbit.vt; orbit.phi = clamp(orbit.phi + orbit.vp, -0.9, 1.1);
      orbit.vt *= 0.93; orbit.vp *= 0.93;
      if (!REDUCE) orbit.theta += dt * 0.028 * clamp((now - lastInput - 1200) / 2500, 0, 1);
    }
    orbitPos(orbit, camera.position);
    driftK = lerp(driftK, state === 'idle' || state === 'intro' ? 1 : 0, 0.01);
    if (!REDUCE) camera.position.add(drift.set(Math.sin(t * 0.11) * 22, Math.sin(t * 0.17 + 1) * 12, Math.cos(t * 0.13) * 18).multiplyScalar(driftK));
    if (!hovered) { const px = REDUCE ? 0 : mouse.x * 2, py = REDUCE ? 0 : -mouse.y * 1.3; look.lerp(tmpV.copy(orbit.target).add(new THREE.Vector3(px, py, 0)), 0.05); }
  }
  camera.lookAt(look);

  // 속도 → 워프
  const sp = camera.position.distanceTo(prevCam) / Math.max(dt, 1e-3); prevCam.copy(camera.position);
  const wantWarp = state === 'flying' ? clamp((sp - 120) / 520, 0, 1) : 0;
  warpK = lerp(warpK, wantWarp, 0.15);
  updateWarp(dt);

  // 작업물 별 숨쉬기
  for (const w of works) {
    const isHot = w === hovered;
    w.hover = lerp(w.hover, isHot ? 1 : 0, 0.15);
    w.g.scale.setScalar(clamp(w.near || 1, 0.8, 1.35)); // 원근보다 조금 더 크고 작게
    const br = REDUCE ? 1 : 1 + 0.12 * Math.sin(t * 1.3 + w.phase);
    if (state !== 'entering' && state !== 'popup' && !(state === 'returning' && w === current)) w.halo.scale.setScalar(40 * br + 10 * w.hover);
    w.spikes.material.rotation = REDUCE ? 0 : t * 0.05 + w.phase;
    w.spikes.scale.setScalar(30 + 8 * w.hover);
    w.ring.material.opacity = 0.32 + 0.6 * w.hover;
    w.ring.scale.setScalar(17 + 4 * w.hover);
    w.ring.material.rotation = -t * 0.3;
  }
  // 배경 생태계
  for (const g of galaxies) g.pts.rotation.y += dt * g.speed * (REDUCE ? 0 : 1);
  for (const n of nebulae) {
    n.s.material.rotation = n.base + (REDUCE ? 0 : t * n.speed);
    const d = camera.position.distanceTo(n.s.position);
    n.s.material.opacity = n.op * clamp((d - n.size * 0.2) / (n.size * 0.5), 0, 1);
  }
  for (const pu of pulses) {
    if (REDUCE || state !== 'idle') { pu.sp.material.opacity = 0; continue; }
    const k = (t * pu.speed + pu.ph) % 1, u = pu.dir > 0 ? k : 1 - k;
    pu.sp.position.copy(pu.a).lerp(pu.b, u);
    pu.sp.material.opacity = Math.sin(Math.PI * k) * 0.75 * labelAlpha;
  }
  if (!REDUCE) { dust.rotation.y += dt * 0.004; nextShoot -= dt; if (nextShoot <= 0 && (state === 'idle' || state === 'intro')) { spawnShoot(); nextShoot = 3.5 + R() * 6; } }
  updateShoots(dt);
  for (const m of pointMats) m.uniforms.uTime.value = t;

  updateLabels();
  renderer.render(scene, camera);

  // 느린 기기면 화질을 낮춰요
  if (state === 'idle' && tuned < 3) {
    frames++; if (dt > 0.026) slowFrames++;
    if (frames >= 90) {
      if (slowFrames > 40) {
        tuned++; PR = Math.max(1, PR - 0.35); renderer.setPixelRatio(PR); pointMats.forEach((m) => (m.uniforms.uPR.value = PR));
        if (tuned >= 2) dust.visible = false;
        if (tuned >= 3) nebulae.forEach((n, i) => { if (i % 2) n.s.visible = false; });
      } else tuned = 3;
      frames = 0; slowFrames = 0;
    }
  }

  if (!covered()) restSince = 0;
  else if (!restSince) restSince = now;
  else if (now - restSince > 800) queueMicrotask(rest); // 이 함수가 끝난 뒤에 멈춰야 그리기가 겹쳐 돌지 않아요
}
renderer.setAnimationLoop(frame);
document.addEventListener('visibilitychange', () => { if (document.hidden) rest(); else wake(); });
addEventListener('resize', () => { const r0 = homeOrbit.radius; if (innerWidth / innerHeight < 0.85 !== portrait && state === 'idle') { placeWorks(); placeLines(); lineGeo.attributes.position.needsUpdate = true; } homeOrbit.radius = homeRadius(); if (Math.abs(orbit.radius - r0) < 1) orbit.radius = homeOrbit.radius; camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); measureLabels(); wake(); });

// 확인용
window.__hub = { pick: (x, y) => { const w = pick(x, y); return w ? w.id : null; }, pts: () => works.map((w) => [w.id, Math.round(w.sx), Math.round(w.sy), w.front]), flyTo: (id) => flyTo(works.find((w) => w.id === id)), skip, goBack, get state() { return state; }, finishIntro };
