// Boby's city: a sunny beach town with buses, palm trees, neon and traffic. 1 = one meter. The avenue goes away from the beach (-z), Ocean Road runs along it (z 4 to 16), then sand, then sea (+z).
import { T, sc, gl, M, rb, at, cv, rnd, sm, mix } from "./core.js";
import { bake, halo } from "./kit.js";
import { sign } from "./people.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
export const G = (p, x = 0, y = 0, z = 0) => at(new T.Group(), x, y, z, p);
const kept = {}, keep = (k, f) => (kept[k] ||= f());
export const mat = (c, o) => (o ? M(c, o) : keep("c" + c, () => M(c, { roughness: 0.8 })));
const m_ = (m) => (m.isMaterial ? m : mat(m));
export const bx = (p, w, h, d, x, y, z, m) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m_(m)); q.castShadow = q.receiveShadow = true; return at(q, x, y, z, p); };
export const rx = (p, w, h, d, x, y, z, m, r = 0.1) => at(rb(w, h, d, r, m_(m), 2), x, y, z, p);
sc.environment = new T.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture;
// ---------- sky and light: day, sunset, night, dawn
const TIMES = {
  day: { sky: ["#0c62d8", "#2f9df5", "#8fdcff", "#d8f6ff"], fog: 0xa8dcfa, sun: 0xfff0cc, k: 3.1, hemi: [0xcfeaff, 0xd8b080, 1.05], dir: [-0.55, 0.95, 0.75], lit: 0, env: 0.45, cloud: 0xffffff },
  sunset: { sky: ["#3a1a9a", "#c02a9a", "#ff5a5a", "#ffc05a"], fog: 0xff9a78, sun: 0xffa05a, k: 3.2, hemi: [0xff9ad0, 0x9a5a6a, 1.0], dir: [-0.7, 0.42, 0.75], lit: 0.7, env: 0.35, cloud: 0xff9ab0 },
  night: { sky: ["#05062a", "#101a6a", "#4a2aa8", "#e04aa8"], fog: 0x3a2a8a, sun: 0x9ab0ff, k: 1.7, hemi: [0x7a7aff, 0x5a2a6a, 1.15], dir: [0.6, 0.9, 0.7], lit: 1.5, env: 0.25, cloud: 0x5a4ab0, stars: 1 },
  dawn: { sky: ["#2a3a9a", "#7a6ad8", "#ff9ab0", "#ffe0a0"], fog: 0xf0b8b8, sun: 0xffd0a0, k: 2.7, hemi: [0xe8d0ff, 0xc89a80, 1.05], dir: [-0.8, 0.5, 0.5], lit: 0.25, env: 0.4, cloud: 0xffd8d8 },
};
for (const o of Object.values(TIMES)) { o.dome = new T.Mesh(new T.SphereGeometry(780, 40, 30), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, toneMapped: false, map: cv(1024, 1024, (g) => {
  const q = g.createLinearGradient(0, 0, 0, 1024); o.sky.forEach((c, i) => q.addColorStop(0.1 + (0.4 * i) / 3, c)); q.addColorStop(1, o.sky[3]); g.fillStyle = q; g.fillRect(0, 0, 1024, 1024); g.fillStyle = "#fff"; if (o.stars) for (let i = 0; i < 500; i++) { g.globalAlpha = 0.3 + 0.7 * rnd(i * 13); g.fillRect(rnd(i) * 1024, rnd(i * 7) * 420, 0.8, 1.6); } }) })); sc.add(o.dome); }
const hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1), sun = new T.DirectionalLight(0xffffff, 3); const fill = new T.DirectionalLight(0xffffff, 0.9); sc.add(hemi, sun, sun.target, fill, fill.target);
export const facing = (cam, look) => { fill.position.copy(cam.position); fill.position.y += 1; fill.target.position.set(...look); };       // a soft light from the camera, so faces are never dark
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05; sun.shadow.radius = 2;
sc.fog = new T.Fog(0xffffff, 60, 620);
const disc = halo(sc, -330, 150, 560, 260, 0xfff0b0, 0.9), lits = [];         // [material, how strong at night]
export const litM = (c, k = 1, base = 0.15) => { const m = new T.MeshStandardMaterial({ color: c, emissive: c, roughness: 0.4 }); lits.push([m, k, base]); return m; };
const cloudM = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, fog: false, emissive: 0xffffff, emissiveIntensity: 0.25 }), clouds = G(sc);
for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 330 + 190 * rnd(i * 3), c = G(clouds, Math.cos(a) * r, 95 + 120 * rnd(i * 7), Math.sin(a) * r); c.rotation.y = -a + 1.57; for (let j = 0; j < 9; j++) { const s = 13 + 17 * rnd(i * 9 + j), q = new T.Mesh(new T.SphereGeometry(1, 14, 10), cloudM); q.scale.set(s, s * 0.62, s * 0.7); at(q, (j - 4) * 12, 8 * Math.sin((j / 8) * 3.14) + 5 * rnd(j + i), 8 * rnd(i + j * 3), c); } }
bake(clouds); clouds.children.forEach((c) => (c.castShadow = c.receiveShadow = false));
export function light(name, at0, area = 26) {
  const o = TIMES[name]; sc.fog.far = 620;
  for (const q of Object.values(TIMES)) q.dome.visible = q === o;
  hemi.color.set(o.hemi[0]); hemi.groundColor.set(o.hemi[1]); hemi.intensity = o.hemi[2]; fill.color.set(name == "night" ? 0xffd8c0 : 0xfff4e8); fill.intensity = name == "night" ? 1.5 : 1.0; sun.color.set(o.sun); sun.intensity = o.k; sc.fog.color.set(o.fog); sc.environmentIntensity = o.env;
  cloudM.color.set(o.cloud); cloudM.emissive.set(o.cloud); disc.visible = name != "night"; disc.material.color.set(o.sun);
  const [x, y, z] = at0, [a, b, c] = o.dir, l = area * 3; sun.target.position.set(x, y, z); sun.position.set(x + a * l, y + b * l, z + c * l);
  const q = sun.shadow.camera; Object.assign(q, { left: -area, right: area, top: area, bottom: -area, near: 1, far: area * 7 }); q.updateProjectionMatrix(); sun.shadow.normalBias = area * 0.0018;
  for (const [m, k, base] of lits) m.emissiveIntensity = base + o.lit * k;
}
// ---------- walls full of windows. One picture = 8 windows wide, 8 floors high
const pane = (kind) => { const f = (lit) => { const t = cv(1024, 1024, (g) => {
  g.fillStyle = lit ? "#000" : "#fff"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const n = i * 8 + j, x = i * 128, y = j * 128, on = rnd(n * 7 + kind) > 0.45;
    const [a, b, w, h] = kind == 0 ? [22, 26, 84, 76] : kind == 1 ? [4, 8, 120, 108] : [36, 20, 56, 86];
    if (lit) { if (on) { g.fillStyle = ["#ffd890", "#ffc060", "#fff0c0", "#9ad8ff"][n % 4]; g.fillRect(x + a, y + b, w, h); } continue; }
    if (kind == 2) { g.fillStyle = "rgba(0,0,0,.09)"; for (let q = 0; q < 8; q++) g.fillRect(x, y + q * 16, 128, 2); }
    g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(x + a - 5, y + b - 5, w + 10, h + 14); const q = g.createLinearGradient(x, y + b, x + 60, y + b + h); q.addColorStop(0, "#5fb0e8"); q.addColorStop(0.5, "#24588c"); q.addColorStop(1, "#173a66"); g.fillStyle = q; g.fillRect(x + a, y + b, w, h);
    g.fillStyle = "rgba(255,255,255,.3)"; g.beginPath(); g.moveTo(x + a + 8, y + b + h); g.lineTo(x + a + w * 0.5, y + b); g.lineTo(x + a + w * 0.75, y + b); g.lineTo(x + a + w * 0.3, y + b + h); g.fill();
    if (kind != 1) { g.fillStyle = "#fff"; g.fillRect(x + a + w / 2 - 2, y + b, 4, h); g.fillRect(x + a - 6, y + b + h, w + 12, 9); } } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; }; return [f(0), f(1)]; };
const PANES = [0, 1, 2].map(pane);
const wall = (c, kind) => keep(`wall${c}_${kind}`, () => { const m = new T.MeshStandardMaterial({ color: c, map: PANES[kind][0], emissive: 0xffffff, emissiveMap: PANES[kind][1], roughness: kind == 1 ? 0.25 : 0.85, metalness: kind == 1 ? 0.3 : 0 }); lits.push([m, 0.75, 0]); return m; });
const block = (p, w, h, d, x, y, z, m) => { const q = bx(p, w, h, d, x, y, z, m), g = q.geometry, u = g.attributes.uv; for (let i = 0; i < 24; i++) { const f = i >> 2, a = f < 2 ? d : w, v = f == 2 || f == 3 ? 0 : h; u.setXY(i, u.getX(i) * Math.max(1, Math.round(a / 3)) / 8, u.getY(i) * Math.max(v ? 1 : 0, Math.round(v / 3.3)) / 8); } return q; };
const PASTEL = [0xffb0a0, 0xffe08a, 0x9ae8d0, 0xffa8d0, 0xa8d0ff, 0xfff0d8, 0xffc070, 0xc8b0ff], NEON = [0xff3aa0, 0x2af0e0, 0xffd02a, 0x7a5aff, 0xff6a2a, 0x3aff8a], SHOP = ["TACOS", "HOTEL", "PIZZA", "ARCADE", "SURF", "DONUTS", "GYM", "MUSIC", "CAR WASH", "ICE CREAM", "SHOES", "NOODLES", "WIGS", "HATS"];
const city = G(sc), signs = G(sc);
let N = 0;
const board = (text, w, h, back, front, x, y, z, ry) => { const s = sign(text, w, h, back, front, { emissive: 0xffffff, emissiveIntensity: 0 }); s.material.emissiveMap = s.material.map; lits.push([s.material, 0.7, 0.12]); at(s, x, y, z, signs).rotation.y = ry; return s; };
// front = the way the shops look: +1 / -1 along x for the avenue, 0 = to the sea
function building(x, z, w, d, h, front) {
  const n = N++, tall = h > 26, kind = tall ? (n % 3 ? 1 : 2) : n % 2 ? 0 : 2, c = tall ? [0x9ad0f0, 0xb8c8e8, 0xf0d0b0, 0x8ae0e0, 0xffc8b8][n % 5] : PASTEL[(n * 3) % 8], trim = mat(tall ? 0xf4f4f8 : 0xffffff);
  block(city, w, h, d, x, h / 2, z, wall(c, kind));
  if (tall) { block(city, w * 0.72, h * 0.22, d * 0.72, x, h * 1.11, z, wall(c, kind)); bx(city, w + 0.5, 0.8, d + 0.5, x, h, z, trim); bx(city, 0.3, h * 0.2, 0.3, x, h * 1.3, z, 0xd04040); }
  else { for (let y = 4.2; y < h; y += 3.3) bx(city, w + 0.7, 0.28, d + 0.7, x, y, z, trim); bx(city, w + 0.4, 1.0, d + 0.4, x, h + 0.2, z, trim); bx(city, 2.2, 1.4, 1.8, x + w * 0.2, h + 1.3, z - d * 0.1, 0xb8c0c8); }
  // the shop below
  const s = front, fx = s ? x + s * (w / 2 + 0.06) : x, fz = s ? z : z + d / 2 + 0.06, L = s ? d : w, ry = s ? (s * Math.PI) / 2 : 0, g = litM([0xffe0a0, 0xa0f0ff, 0xffc0e0][n % 3], 0.8, 0.12), aw = [0xff4a5a, 0x18b8a8, 0xffb01a, 0x3a7af0][n % 4];
  const q = G(city, fx, 0, fz); q.rotation.y = ry;
  bx(q, L * 0.92, 2.7, 0.2, 0, 1.75, 0, g).castShadow = false; for (let i = 0; i <= 4; i++) bx(q, 0.18, 3, 0.35, (i / 4 - 0.5) * L * 0.92, 1.6, 0.05, trim); bx(q, L * 0.95, 0.5, 0.35, 0, 0.25, 0.05, 0x5a4a6a);
  for (let i = 0; i < 8; i++) { const a = bx(q, (L * 0.94) / 8, 0.12, 1.9, ((i + 0.5) / 8 - 0.5) * L * 0.94, 3.35, 0.95, i % 2 ? 0xffffff : aw); a.rotation.x = 0.32; }
  const ne = NEON[n % 6], tx = SHOP[n % SHOP.length], css = "#" + new T.Color(ne).getHexString();
  if (n % 3 == 0 && h > 11) { const v = G(signs, fx + (s ? s * 1.0 : L * 0.36), 0, fz + (s ? L * 0.36 : 1.0)); const vh = Math.min(h - 6, 11); bx(v, s ? 1.8 : 0.35, vh, s ? 0.35 : 1.8, 0, 6 + vh / 2, 0, litM(ne, 1.1, 0.25)); [...tx.replace(" ", "")].slice(0, 7).forEach((ch, i, a) => { const k = vh / Math.max(a.length, 5); for (const e of [-1, 1]) board(ch, 1.3, k * 0.86, css, "#ffffff", v.position.x + (s ? 0 : e * 0.2), 6 + vh - k * (i + 0.5), v.position.z + (s ? e * 0.2 : 0), s ? (e > 0 ? 0 : Math.PI) : (e * Math.PI) / 2); }); }
  board(tx, Math.min(L * 0.62, 7), 1.15, "#1a1030", css, fx + s * 0.35, 4.45, fz + (s ? 0 : 0.35), ry);
}
for (const s of [-1, 1]) {
  let z = -4;
  for (let i = 0; i < 11; i++) { const d = 11 + 5 * rnd(i * 3 + s), h = i < 2 ? 10 + 5 * rnd(i + s) : 12 + 26 * rnd(i * 5 + s * 3) + i * 3; building(s * (17.5 + (i % 2)), z - d / 2, 15, d, h, -s); z -= d + (i % 4 == 3 ? 8 : 0.6); }
  let x = 26;
  for (let i = 0; i < 8; i++) { const w = 12 + 6 * rnd(i * 7 + s), h = 8 + 9 * rnd(i * 11 + s); building(s * (x + w / 2), -5 - 5.5, w, 12, h, 0); x += w + 0.8; }
  for (let i = 0; i < 16; i++) { const w = 15 + 8 * rnd(i * 5 + s); building(s * (44 + (i % 4) * 26 + 5 * rnd(i)), -42 - ((i / 4) | 0) * 32, w, w, 26 + 52 * rnd(i * 13 + s * 2), -s); }
}
// ---------- ground
const flat = (w, d, x, y, z, m) => { const q = new T.Mesh(new T.PlaneGeometry(w, d), m); q.rotation.x = -Math.PI / 2; q.receiveShadow = true; return at(q, x, y, z, sc); };
const speck = (a, b, n, k = 1) => { const t = cv(512, 512, (g) => { g.fillStyle = a; g.fillRect(0, 0, 512, 512); for (let i = 0; i < n; i++) { g.fillStyle = b[i % b.length]; g.globalAlpha = 0.35; g.fillRect(rnd(i) * 512, rnd(i * 3) * 512, k + k * 2 * rnd(i * 5), k + k * rnd(i * 7)); } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
const rep = (t, a, b) => { const q = t.clone(); q.repeat.set(a, b); q.needsUpdate = true; return q; };
const tarT = speck("#5a5f72", ["#3a3f50", "#8088a0", "#4a4f60"], 3000, 1.4), paveT = cv(512, 512, (g) => { g.fillStyle = "#e8d8c8"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = ["#f0c8b8", "#f4e4d0", "#ecd8c8"][(i * 3 + j) % 3]; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); } }); paveT.wrapS = paveT.wrapT = T.RepeatWrapping;
const sandT = speck("#ffe0a0", ["#f0c070", "#fff4d0", "#e8b868"], 5000, 1.6);
flat(1400, 700, 0, -0.06, -330, M(0x7ac05a, { roughness: 1 })); flat(320, 250, 0, -0.03, -120, M(0xffffff, { map: rep(paveT, 40, 32), roughness: 0.9 })); flat(520, 20, 0, -0.02, 10, M(0xffffff, { map: rep(paveT, 70, 3), roughness: 0.9 }));
flat(14, 240, 0, 0.0, -116, M(0xffffff, { map: rep(tarT, 2, 30), roughness: 0.85 })); flat(520, 12, 0, 0.01, 10, M(0xffffff, { map: rep(tarT, 60, 1.6), roughness: 0.85 }));
export const sand = flat(620, 44, 0, 0.0, 41, M(0xffffff, { map: rep(sandT, 60, 5), roughness: 1 }));
const marks = G(sc), wht = 0xffffff, yel = 0xffd02a; const mk = (w, d, x, z, c) => { const q = bx(marks, w, 0.02, d, x, 0.025, z, c); q.castShadow = false; };
for (let z = -8; z > -230; z -= 6) for (const x of [-3.5, 3.5]) mk(0.16, 2.6, x, z, wht); for (const x of [-0.18, 0.18]) mk(0.13, 230, x, -119, yel); for (let x = -250; x < 250; x += 6) if (Math.abs(x) > 8) for (const z of [7, 13]) mk(2.6, 0.16, x, z, wht); for (const z of [9.85, 10.15]) for (const s of [-1, 1]) mk(240, 0.12, s * 128, z, yel);
for (const z of [0.6, -62]) for (let i = 0; i < 11; i++) mk(0.75, 3, -6.5 + i * 1.3, z, wht);
for (const s of [-1, 1]) { bx(marks, 0.4, 0.24, 232, s * 7.2, 0.1, -117, 0xd8d0d0); bx(marks, 240, 0.24, 0.4, s * 127.5, 0.1, 3.8, 0xd8d0d0); bx(marks, 520 / 2, 0.24, 0.4, s * 130, 0.1, 16.2, 0xd8d0d0); }
bx(marks, 520, 0.9, 0.5, 0, 0.45, 19.6, 0xfff0e0); bake(marks);
// ---------- water
const wg = new T.PlaneGeometry(1400, 500, 160, 70), sea = new T.Mesh(wg, new T.MeshStandardMaterial({ color: 0x0fb8d8, roughness: 0.12, metalness: 0.15 })); sea.rotation.x = -Math.PI / 2; sea.receiveShadow = true; at(sea, 0, -0.1, 310, sc);
{ const c = new Float32Array(wg.attributes.position.count * 3), a = new T.Color(0x8ff4e8), b = new T.Color(0x18b0d8), d = new T.Color(0x0a5ab0), q = new T.Color(); for (let i = 0; i < c.length / 3; i++) { const k = (250 - wg.attributes.position.getY(i)) / 500 * 0 + (wg.attributes.position.getY(i) * -1 + 250) / 500; q.copy(k < 0.08 ? a : b).lerp(k < 0.08 ? b : d, k < 0.08 ? k / 0.08 : Math.min(1, k * 2)); q.toArray(c, i * 3); } wg.setAttribute("color", new T.BufferAttribute(c, 3)); sea.material.vertexColors = true; sea.material.color.set(0xffffff); }
const foam = [0, 1, 2].map((i) => flat(620, 0.9 - i * 0.2, 0, 0.03, 61 + i * 5, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 - i * 0.2 })));
// ---------- many of the same: palm trees, lamps, umbrellas
const many = (parts, places) => { for (const [g, m] of parts) { const q = new T.InstancedMesh(g, m, places.length), o = new T.Object3D(); places.forEach(([x, y, z, s, r], i) => { o.position.set(x, y, z); o.scale.setScalar(s || 1); o.rotation.set(0, r || 0, 0); o.updateMatrix(); q.setMatrixAt(i, o.matrix); }); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; sc.add(q); } };
const gg = (w, h, d, x, y, z, a = 0, b = 0, c = 0) => new T.BoxGeometry(w, h, d).applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(a, b, c, "YXZ"))).translate(x, y, z);
const trunk = [], leaf = [], leaf2 = []; for (let i = 0; i < 9; i++) trunk.push(gg(0.42 - i * 0.02, 1.0, 0.42 - i * 0.02, 0.014 * i * i, 0.45 + i * 0.92, 0, 0, i * 0.4, -0.03 * i));
for (let i = 0; i < 11; i++) { const a = i * 0.571, y = 8.5; [[0.75, 0.35, 0.35], [2.0, 0.4, -0.12], [3.05, -0.2, -0.62], [3.75, -0.95, -1.0]].forEach(([r, h, t], j) => { const g = new T.BoxGeometry(0.85 - j * 0.16, 0.07, 1.4); g.rotateX(-t); g.translate(0, h, r); g.rotateY(a); g.translate(1.0, y, 0); (i % 2 ? leaf : leaf2).push(g); }); }
const palms = []; for (let i = 0; i < 17; i++) for (const s of [-1, 1]) palms.push([s * 8.6, 0, -5 - i * 12, 0.85 + 0.25 * rnd(i + s), i * 2 + s]); for (let i = 0; i < 22; i++) for (const s of [-1, 1]) palms.push([s * (11 + i * 10), 0, 18, 0.9 + 0.3 * rnd(i * 3 + s), i + s]); for (let i = 0; i < 18; i++) palms.push([(rnd(i * 3) - 0.5) * 300, 0, 23 + 6 * rnd(i), 0.9 + 0.4 * rnd(i * 7), i]);
many([[mergeGeometries(trunk), mat(0xb8845a)], [mergeGeometries(leaf), mat(0x2fae4a)], [mergeGeometries(leaf2), mat(0x1f8a4a)]], palms.filter(([x, , z]) => !(z > 20 && Math.abs(x) < 26)));
const lampM = litM(0xfff0c0, 2.2, 0.3), posts = []; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) posts.push([s * 7.8, 0, -11 - i * 24, 1, s > 0 ? Math.PI : 0]);
many([[mergeGeometries([gg(0.16, 7, 0.16, 0, 3.5, 0), gg(2.2, 0.14, 0.16, 1.0, 7, 0)]), mat(0x3a4058)], [gg(0.8, 0.16, 0.3, 1.8, 6.9, 0), lampM]], posts);
const umb = new T.ConeGeometry(1.9, 0.8, 8).translate(0, 2.7, 0), towel = gg(1.1, 0.06, 2.2, 1.6, 0.05, 0);
[0xff4a5a, 0x2a9af0, 0xffc02a, 0xffffff].forEach((c, j) => many([[umb, mat(c)], [gg(0.1, 2.6, 0.1, 0, 1.3, 0), mat(0xffffff)], [towel, mat([0x2ad0c0, 0xff8ac0, 0xffffff, 0xff7a3a][j])]], Array.from({ length: 12 }, (_, i) => [(rnd(i * 7 + j * 31) - 0.5) * 220, 0, 32 + 20 * rnd(i * 3 + j * 7), 1, i]).filter(([x]) => Math.abs(x) > 15)));
// the lifeguard's little house, the pier with the big wheel
export const hut = G(sc, 26, 0, 34); for (const a of [-1, 1]) for (const b of [-1, 1]) bx(hut, 0.25, 3, 0.25, a * 1.4, 1.5, b * 1.4, 0xffffff); bx(hut, 4, 0.25, 4, 0, 3, 0, 0xffffff); bx(hut, 3, 2.4, 3, 0, 4.3, 0, 0xff6ab0); bx(hut, 2, 1.0, 0.1, 0, 4.6, 1.52, 0x2ad0e0); bx(hut, 4.2, 0.3, 4.2, 0, 5.6, 0, 0xffe02a); bake(hut);
const pier = G(sc, 95, 0, 90); bx(pier, 16, 0.6, 110, 0, 3, 0, 0xb8804a); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) bx(pier, 0.7, 6, 0.7, s * 6, 0, -50 + i * 12, 0x8a5a34); bake(pier);
export const wheel = G(sc, 95, 27, 100); { const a = litM(0xff4ab0, 1.6, 0.2), b = litM(0x2af0e0, 1.6, 0.2); for (const r of [21, 17]) wheel.add(new T.Mesh(new T.TorusGeometry(r, 0.4, 8, 48), r > 20 ? a : b)); for (let i = 0; i < 12; i++) { const q = bx(wheel, 0.3, 42, 0.3, 0, 0, 0, 0xffffff); q.rotation.z = (i * Math.PI) / 12; const c = i * 0.5236; rx(wheel, 3, 3, 3, Math.cos(c) * 21, Math.sin(c) * 21, 0, [0xffd02a, 0xff5a5a, 0x3a9af0][i % 3], 0.5); } } bake(wheel); wheel.rotation.y = -0.6;
bx(sc, 1, 28, 1, 95, 14, 104, 0xffffff);
bake(city);
// ---------- cars, the bus, the police, the helicopter. They all look along +z
const tire = mat(0x181820), glass = M(0x14304a, { roughness: 0.08, metalness: 0.4 }), headM = litM(0xfff4d0, 2, 0.5), tailM = litM(0xff2a2a, 1.6, 0.4);
const wheels = (p, w, a, b, r = 0.42) => { for (const s of [-1, 1]) for (const z of [a, b]) { const q = new T.Mesh(new T.CylinderGeometry(r, r, 0.32, 16), tire); q.rotation.z = Math.PI / 2; q.castShadow = true; at(q, s * w, r, z, p); const c = new T.Mesh(new T.CylinderGeometry(r * 0.55, r * 0.55, 0.34, 10), mat(0xe8e8f0)); c.rotation.z = Math.PI / 2; at(c, s * w, r, z, p); } };
const paint = (c) => keep("paint" + c, () => M(c, { roughness: 0.18, metalness: 0.25 }));
export function car(c, kind = "coupe") {
  const g = G(sc), p = paint(c), lo = kind == "limo" ? 7.6 : kind == "van" ? 4.8 : 4.5;
  rx(g, 1.95, 0.62, lo, 0, 0.68, 0, p, 0.18);
  if (kind == "open") { bx(g, 1.7, 0.3, 1.9, 0, 0.98, -0.3, 0x5a2a1a); for (const s of [-1, 1]) rx(g, 0.6, 0.7, 0.25, s * 0.42, 1.25, -0.7, 0xfff0e0, 0.08); const w = bx(g, 1.7, 0.5, 0.06, 0, 1.2, 0.75, glass); w.rotation.x = -0.5; }
  else if (kind == "van") { rx(g, 1.9, 1.3, 3.6, 0, 1.55, -0.4, p, 0.15); bx(g, 1.94, 0.5, 1.6, 0, 1.75, 0.5, glass); bx(g, 1.6, 0.55, 0.1, 0, 1.75, 1.42, glass); }
  else { rx(g, 1.72, 0.62, kind == "limo" ? 5 : 2.4, 0, 1.24, -0.25, glass, 0.18); rx(g, 1.6, 0.14, kind == "limo" ? 4.6 : 1.9, 0, 1.56, -0.25, p, 0.06); }
  if (kind == "police") { rx(g, 1.98, 0.36, 1.5, 0, 0.8, 0, 0xffffff, 0.08); bx(g, 1.2, 0.08, 0.35, 0, 1.68, -0.2, 0x20222c); g.userData.siren = [-1, 1].map((s) => { const m = new T.MeshStandardMaterial({ color: s > 0 ? 0xff2a3a : 0x2a5aff, emissive: s > 0 ? 0xff2a3a : 0x2a5aff, emissiveIntensity: 3 }), q = bx(g, 0.5, 0.18, 0.3, s * 0.33, 1.8, -0.2, m); q.userData.alone = 1; const h = halo(g, s * 0.33, 1.9, -0.1, 4, m.color, 0.8); return [m, h]; }); }
  if (kind == "taxi") rx(g, 0.7, 0.25, 0.3, 0, 1.75, -0.2, headM, 0.05);
  for (const s of [-1, 1]) { rx(g, 0.42, 0.2, 0.08, s * 0.66, 0.76, lo / 2, headM, 0.04); rx(g, 0.42, 0.16, 0.08, s * 0.66, 0.78, -lo / 2, tailM, 0.04); } rx(g, 1.8, 0.18, 0.15, 0, 0.45, lo / 2, 0xd8dce8, 0.05); rx(g, 1.8, 0.18, 0.15, 0, 0.45, -lo / 2, 0xd8dce8, 0.05);
  wheels(g, 0.88, lo * 0.31, -lo * 0.31); bake(g); g.visible = false; return g;
}
export function bus(c = 0xff8a1a) { const g = G(sc); rx(g, 2.6, 2.7, 11, 0, 1.85, 0, paint(c), 0.2); bx(g, 2.66, 0.95, 9.2, 0, 2.3, -0.3, glass); for (let i = 0; i < 7; i++) bx(g, 2.7, 1.0, 0.16, 0, 2.3, -4.6 + i * 1.5, paint(c)); bx(g, 2.3, 1.4, 0.1, 0, 2.1, 5.5, glass); bx(g, 2.68, 0.22, 11.02, 0, 1.2, 0, 0xffffff); for (const s of [-1, 1]) { rx(g, 0.45, 0.25, 0.1, s * 0.9, 0.95, 5.5, headM, 0.05); rx(g, 0.45, 0.25, 0.1, s * 0.9, 0.95, -5.5, tailM, 0.05); } wheels(g, 1.2, 3.6, -3.4, 0.52); bake(g); const s = at(sign("9  BEACH", 1.9, 0.36, "#101018", "#ffb02a", { emissive: 0xffb02a, emissiveIntensity: 0.3 }), 0, 3.0, 5.57, g); g.visible = false; return g; }
export function chopper() { const g = G(sc), b = G(g), p = paint(0xffb01a); rx(b, 2.2, 2, 3.8, 0, 0, 0, p, 0.6); rx(b, 1.9, 1.3, 1.4, 0, 0.15, 1.5, glass, 0.5); bx(b, 0.5, 0.5, 5, 0, 0.35, -4, p); bx(b, 0.2, 1.7, 0.9, 0, 0.9, -6.3, 0xff3a4a); for (const s of [-1, 1]) { bx(b, 0.14, 0.14, 4, s * 1, -1.6, 0, 0x303440); bx(b, 0.12, 0.9, 0.12, s * 0.9, -1.2, 0.8, 0x303440); } bake(b); const r = G(g, 0, 1.35, 0); for (let i = 0; i < 2; i++) bx(r, 11, 0.07, 0.4, 0, 0, 0, 0x20222c).rotation.y = i * 1.57; g.userData.rotor = r; g.visible = false; return g; }
export function speedboat(c) { const g = G(sc); rx(g, 2.4, 1.1, 7, 0, 0.4, 0, paint(c), 0.3); const n = rx(g, 1.7, 0.9, 1.7, 0, 0.5, 3.4, paint(c), 0.2); n.rotation.y = 0.785; bx(g, 2, 0.3, 3, 0, 1, -1.2, 0xfff0e0); bx(g, 1.8, 0.7, 0.08, 0, 1.3, 0.6, glass).rotation.x = -0.5; bake(g); g.visible = false; return g; }
// everyday traffic
const T1 = ["coupe", "van", "taxi", "open", "coupe", "coupe", "open", "van"], C1 = [0xe8203a, 0x2a9af0, 0xffc81a, 0x18c8b0, 0xffffff, 0x8a3af0, 0xff7ab8, 0x3ac05a];
const flow = Array.from({ length: 30 }, (_, i) => [car(T1[i % 8] == "taxi" ? 0xffc81a : C1[(i * 5) % 8], T1[i % 8]), i]);
const wrap = (x, a, b) => a + ((((x - a) % (b - a)) + (b - a)) % (b - a));
// kind: go, none, still, panic (everybody drives away from the mountain, to the bridge)
export function traffic(t, kind, clear = 0) {
  flow.forEach(([c, i]) => {
    c.visible = kind != "none" && (kind != "still" || i < 16); if (!c.visible) return;
    const v = kind == "still" ? 0 : (kind == "panic" ? 22 : 9) * (1 + 0.15 * rnd(i)), ave = i < 16;
    if (ave) { const dn = kind == "panic" || i % 2 == 0, x = [1.8, -1.8, 5.2, -5.2][i % 4], z = wrap((dn ? 1 : -1) * v * t + i * 14.5, -225, 2); c.position.set(x, 0, z); c.rotation.set(0, dn ? 0 : Math.PI, 0); if (dn && x < 0 && kind != "panic") c.position.x = -x; if (!dn && x > 0) c.position.x = -x; if (z > -clear) c.visible = false; }
    else { const r = i % 2 == 0 || kind == "panic", z = r ? [11.6, 14.4][(i >> 1) % 2] : [8.4, 5.6][(i >> 1) % 2], x = wrap((r ? 1 : -1) * v * t + i * 33, -230, 230); c.position.set(x, 0, z); c.rotation.set(0, r ? Math.PI / 2 : -Math.PI / 2, 0); }
    if (kind == "panic") c.position.y = 0.1 * Math.abs(Math.sin(t * 17 + i));
  });
}
export function live(t) { wheel.children.forEach((c) => (c.rotation.z = t * 0.12)); foam.forEach((f, i) => { f.position.z = 61.5 + i * 5 + 1.6 * Math.sin(t * 0.7 + i * 1.6); }); const q = wg.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getY(i); q.setZ(i, 0.28 * Math.sin(x * 0.11 + t * 1.3) + 0.22 * Math.sin(z * 0.19 - t * 1.1 + x * 0.05)); } q.needsUpdate = true; wg.computeVertexNormals(); clouds.rotation.y = t * 0.002; }
export const TRAFFIC = flow, HEAD = headM, TAIL = tailM;
