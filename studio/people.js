// Everybody in Boby's world. OWNER RULES: big block people, street style, Boby always wears his chains. All of them are our own designs.
import { T, M, rb, at, cv, rnd, clamp, sm, mix } from "./core.js";
import { face } from "./faces.js";
const G = (p, x = 0, y = 0, z = 0) => at(new T.Group(), x, y, z, p);
const b = (p, w, h, d, x, y, z, m, r = 0.04) => at(rb(w, h, d, r, m.isMaterial ? m : M(m), 3), x, y, z, p);
// ---------- cloth, denim, prints
const fold = cv(256, 256, (g) => {
  g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) {
    const x = rnd(i) * 256, y = rnd(i * 3) * 256, l = 40 + 90 * rnd(i * 7), a = 0.5 + rnd(i * 5) * 0.9;
    for (const [o, c, w] of [[0, "rgba(0,0,0,.09)", 12], [7, "rgba(255,255,255,.5)", 8]]) { g.strokeStyle = c; g.lineWidth = w; g.filter = "blur(7px)"; g.beginPath(); g.moveTo(x, y + o); g.quadraticCurveTo(x + l * 0.5, y + o + 22, x + l * Math.cos(a), y + o + l * Math.sin(a)); g.stroke(); }
  }
});
const denim = cv(256, 256, (g) => {
  g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? "rgba(0,0,20,.13)" : "rgba(255,255,255,.4)"; g.fillRect(rnd(i) * 256, rnd(i * 3) * 256, 1.5, 6); }
  const q = g.createRadialGradient(128, 110, 10, 128, 110, 120); q.addColorStop(0, "rgba(255,255,255,.55)"); q.addColorStop(1, "rgba(0,0,30,.25)"); g.fillStyle = q; g.fillRect(0, 0, 256, 256);
});
export const cloth = (c, o = {}) => M(c, { map: fold, roughness: 0.85, ...o });
export const jean = (c) => M(c, { map: denim, roughness: 0.9 });
export const gold = M(0xffc02e, { metalness: 0.95, roughness: 0.2, emissive: 0x6a3a00, emissiveIntensity: 0.35 });
const palms = cv(512, 512, (g) => {          // a sunset with palm trees, Boby's shirt
  const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, "#ff2f6e"); q.addColorStop(0.55, "#ff6a2a"); q.addColorStop(1, "#ffb52a"); g.fillStyle = q; g.fillRect(0, 0, 512, 512);
  const palm = (x, y, k, r) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); g.strokeStyle = g.fillStyle = "#3a0f4a"; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, -60, 4, -120); g.stroke(); for (let i = 0; i < 7; i++) { g.save(); g.translate(4, -120); g.rotate(-Math.PI * 0.95 + i * 0.5); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(38, -24, 78, 8); g.quadraticCurveTo(36, -4, 0, 0); g.fill(); g.restore(); } g.restore(); };
  g.fillStyle = "#ffe07a"; for (const [x, y, r] of [[130, 150, 46], [390, 380, 52]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  palm(110, 260, 1.15, 0.05); palm(330, 180, 0.95, -0.2); palm(440, 470, 1.2, 0.1); palm(220, 500, 1.0, -0.1);
});
const print = M(0xffffff, { map: palms, roughness: 0.7 });
const tattoo = (skin, n) => M(0xffffff, { roughness: 0.7, map: cv(256, 256, (g) => {
  g.fillStyle = "#" + new T.Color(skin).getHexString(); g.fillRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = "rgba(30,50,80,.72)"; g.lineWidth = 8; g.lineCap = "round";
  if (n) { for (let i = 0; i < 4; i++) { g.beginPath(); for (let x = 0; x <= 256; x += 8) g.lineTo(x, 60 + i * 22 + 9 * Math.sin(x * 0.07 + i)); g.stroke(); } g.beginPath(); g.arc(128, 190, 26, 0, 7); g.stroke(); for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(128 + 34 * Math.cos(i * 0.628), 190 + 34 * Math.sin(i * 0.628)); g.lineTo(128 + 48 * Math.cos(i * 0.628), 190 + 48 * Math.sin(i * 0.628)); g.stroke(); } }
  else { g.beginPath(); g.moveTo(128, 210); g.bezierCurveTo(30, 130, 60, 50, 128, 100); g.bezierCurveTo(196, 50, 226, 130, 128, 210); g.stroke(); g.beginPath(); g.moveTo(40, 190); g.lineTo(216, 90); g.stroke(); }
}) });
export const sign = (text, w, h, back, front, o = {}) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ roughness: 0.6, ...o, map: cv(512, Math.round((512 * h) / w), (g, a, q) => { g.fillStyle = back; g.fillRect(0, 0, a, q); g.fillStyle = front; let s = q * 0.78; g.font = `900 ${s}px Montserrat`; while (g.measureText(text).width > a * 0.9) g.font = `900 ${(s *= 0.94)}px Montserrat`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, a / 2, q * 0.54); }) }));
// a lock of hair: thick at the root, thin at the end, bent
const lockG = {};
export const lock = (p, x, y, z, l, w, rx, ry, rz, m, bend = 0.35) => {
  const k = bend.toFixed(2), g = (lockG[k] ||= (() => { const q = new T.CylinderGeometry(0.05, 0.5, 1, 8, 6); q.translate(0, 0.5, 0); const a = q.attributes.position; for (let i = 0; i < a.count; i++) { const h = a.getY(i); const f = 1 + 0.35 * Math.sin(h * 3.14); a.setX(i, a.getX(i) * f); a.setZ(i, a.getZ(i) * 0.7 * f + bend * h * h); } q.computeVertexNormals(); return q; })());
  const s = new T.Mesh(g, m); s.castShadow = s.receiveShadow = true; s.scale.set(w, l, w); s.rotation.set(rx, ry, rz); return at(s, x, y, z, p);
};
const strands = cv(128, 128, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 70; i++) { g.fillStyle = i % 3 ? "rgba(60,20,0,.07)" : "rgba(255,255,255,.6)"; g.fillRect(rnd(i) * 128, 0, 1 + 2 * rnd(i * 3), 128); } });
export const hairM = (c) => M(c, { map: strands, roughness: 0.55 });
// ---------- one builder. o = skin, wide (shoulders), waist, legs, arm (thickness), top/pants/shoes materials, sleeve, dress(), hair()
export function person(p, o) {
  const r = G(p), B = G(r), skin = o.skinM || M(o.skin, { roughness: 0.62 }), W = o.wide || 0.86, V = o.waist || 0.66, L = o.legs || 0.6, A = o.arm || 0.25, D = o.deep || 0.42, top = o.top.isMaterial ? o.top : cloth(o.top), pant = o.pant.isMaterial ? o.pant : jean(o.pant), shoe = M(o.shoe ?? 0xf4f4f4, { roughness: 0.5 }), sole = M(o.sole ?? 0xffffff), under = o.under ? cloth(o.under) : top;
  const lt = V * 0.47;
  const leg = (s) => {
    const h = G(B, s * V * 0.255, L + 0.16, 0);
    b(h, lt, L * 0.56, D * 0.86, 0, -L * 0.24, 0, o.skirt ? skin : pant, 0.05);
    const k = G(h, 0, -L * 0.48, 0);
    b(k, lt * (o.baggy ? 1.06 : 0.94), L * 0.5, D * (o.baggy ? 0.92 : 0.8), 0, -L * 0.24, 0, o.shorts || o.skirt ? skin : pant, 0.05);
    if (o.baggy) b(k, lt * 1.1, 0.07, D * 0.96, 0, -L * 0.47, 0.01, pant, 0.03);
    const f = G(k, 0, -L * 0.52, 0);
    b(f, lt * 0.98, 0.15, D * 1.12, 0, -0.025, 0.07, shoe, 0.05); b(f, lt * 1.02, 0.05, D * 1.18, 0, -0.105, 0.07, sole, 0.02);
    if (o.high) { b(f, lt * 0.9, 0.16, D * 0.74, 0, 0.09, -0.02, shoe, 0.04); for (let i = 0; i < 3; i++) b(f, lt * 0.6, 0.025, 0.03, 0, 0.055 + i * 0.02, 0.17 - i * 0.03 + 0.05, o.lace || 0xff5a2a, 0.008); b(f, lt * 1.0, 0.05, D * 0.4, 0, -0.02, 0.0, o.lace || 0xff5a2a, 0.02); }
    return { h, k, f };
  };
  const l = [leg(-1), leg(1)], torso = G(B, 0, L + 0.13, 0);
  // the body gets wider to the shoulders
  const hb = o.body || 0.78;
  const chest = b(torso, 1, hb, D, 0, hb * 0.49, 0, under, 0.09), cp = chest.geometry.attributes.position;
  for (let i = 0; i < cp.count; i++) { const y = cp.getY(i) / hb + 0.5; cp.setX(i, cp.getX(i) * mix(V, W, sm(0.1, 0.8, y))); cp.setZ(i, cp.getZ(i) * mix(0.94, 1.03, y)); }
  chest.geometry.computeVertexNormals();
  if (o.belt !== 0) b(torso, V + 0.02, 0.08, D * 0.98, 0, 0.03, 0, o.belt || 0x2a1a14, 0.02);
  const arm = (s) => {
    const a = G(torso, s * (W / 2 + A * 0.38), hb * 0.9, 0);
    b(a, A * 1.1, 0.34, A * 1.16, s * 0.01, -0.09, 0, o.sleeve === 0 ? skin : top, 0.06);
    if (o.sleeve != 2) b(a, A * 0.92, 0.2, A * 0.96, 0, -0.24, 0, skin, 0.05);
    const e = G(a, 0, -0.33, 0);
    b(e, A * 0.94, 0.34, A * 1.0, 0, -0.11, 0, o.sleeve == 2 ? top : o.ink ? tattoo(o.skin, s > 0) : skin, 0.055);
    const h = G(e, 0, -0.32, 0);
    b(h, A * 0.86, 0.15, A * 0.96, 0, -0.03, 0, skin, 0.045);
    for (let i = 0; i < 4; i++) b(h, A * 0.8, 0.11, A * 0.22, 0, -0.13, (i - 1.5) * A * 0.235, skin, 0.022);
    b(h, A * 0.3, 0.13, A * 0.3, -s * A * 0.42, -0.03, A * 0.34, skin, 0.025);
    return { a, e, h };
  };
  const arms = [arm(-1), arm(1)];
  b(torso, 0.3, 0.16, 0.26, 0, hb + 0.05, 0, skin, 0.05);
  const head = G(torso, 0, hb + 0.09, 0), hw = o.hw || 0.74, hh = 0.66, hd = 0.58;
  const jaw = b(head, hw, hh, hd, 0, hh / 2, 0, skin, 0.12);
  for (const s of [-1, 1]) b(head, 0.08, 0.17, 0.13, s * (hw / 2 + 0.02), hh * 0.44, -0.01, skin, 0.035);
  const fc = document.createElement("canvas"); fc.width = 512; fc.height = 460;
  const ft = new T.CanvasTexture(fc); ft.colorSpace = T.SRGBColorSpace; ft.anisotropy = 8;
  const fp = at(new T.Mesh(new T.PlaneGeometry(hw * 0.98, hh * 1.02), new T.MeshStandardMaterial({ map: ft, transparent: true, roughness: 0.6, depthWrite: false })), 0, hh * 0.48, hd / 2 + 0.004, head);
  fp.renderOrder = 2;
  b(head, 0.105, 0.13, 0.12, 0, hh * 0.4, hd / 2 + 0.03, skin, 0.045);
  const q = { r, B, l, torso, arms, head, ft, g: fc.getContext("2d"), hb, L, o: { brow: "#3a1a0a", iris: "#4a2a14", lid: "#" + new T.Color(o.skin).multiplyScalar(0.86).getHexString(), blush: "rgba(240,90,80,.28)", ...o, beard: o.beard }, W, V, D, hw, hh, hd };
  o.dress?.(q, { torso, hb, W, V, D, z: D * 0.52 });
  o.hair?.(head, { hw, hh, hd });
  r.scale.setScalar(o.size || 1); r.visible = false; q.size = o.size || 1;
  q.high = L + 0.13 + hb + 0.09 + hh;           // how tall this one is, without the hair
  return q;
}
const chain = (p, w, drop, z, n, k, y0) => {     // a chain that hangs around the neck: n thick links
  for (let i = 0; i <= n; i++) { const a = Math.PI * (i / n), x = -Math.cos(a) * w, y = y0 - Math.sin(a) ** 0.8 * drop; const m = b(p, k * 1.5, k, k * 0.7, x, y, z - 0.06 * Math.abs(Math.cos(a)) ** 4, gold, k * 0.3); m.rotation.z = Math.atan2(-Math.cos(a) * drop, Math.sin(a) * w + 0.05) + (i % 2 ? 0.25 : -0.25); }
};
export const CAST = {
  boby: { skin: 0xf4c49c, wide: 1.2, waist: 0.84, legs: 0.74, arm: 0.35, deep: 0.54, body: 0.86, hw: 0.8, top: print, under: 0xffffff, pant: 0x3a5f9a, baggy: 1, high: 1, shoe: 0xffffff, lace: 0xff4a2a, ink: 1, belt: 0x201410, brow: "#a83a0c", iris: "#2f8a5a", hairy: "#b8450f", goatee: 1, stache: 0.05, heavy: 34,
    dress(q, { torso, hb, W, V, D, z }) {
      for (const s of [-1, 1]) {                                                // the open shirt
        b(torso, 0.27, hb * 0.9, 0.05, s * (V / 2 - 0.1), hb * 0.44, D * 0.5, print, 0.02); b(torso, 0.33, hb * 0.42, 0.05, s * (W / 2 - 0.17), hb * 0.78, z + 0.012, print, 0.02);
        b(torso, 0.05, hb * 0.98, D * 1.02, s * (V / 2 + 0.05), hb * 0.44, 0, print, 0.02); b(torso, 0.06, hb * 0.5, D * 1.08, s * (W / 2 + 0.01), hb * 0.76, 0, print, 0.03);
        const c = b(torso, 0.2, 0.2, 0.05, s * 0.27, hb * 0.95, z + 0.045, print, 0.02); c.rotation.set(-0.15, 0, s * 0.55);
      }
      b(torso, W + 0.03, hb * 1.0, 0.06, 0, hb * 0.5, -D * 0.52, print, 0.03); b(torso, W + 0.05, 0.1, D * 0.9, 0, hb * 0.985, -0.05, print, 0.04);
      chain(torso, 0.2, 0.2, z + 0.075, 13, 0.045, hb + 0.02); chain(torso, 0.25, 0.4, z + 0.085, 17, 0.06, hb + 0.03);
      const B = G(torso, 0, hb - 0.44, z + 0.1); b(B, 0.24, 0.27, 0.045, 0, -0.02, 0, gold, 0.05); at(sign("B", 0.17, 0.2, "#ffcf4a", "#5a2600", { metalness: 0.5, roughness: 0.3 }), 0, -0.02, 0.025, B);
      b(torso, 0.16, 0.11, 0.04, 0, 0.03, D * 0.5, gold, 0.02);
      b(torso, 0.27, 0.24, 0.1, 0.395, hb * 0.6, z + 0.075, print, 0.03); b(torso, 0.29, 0.045, 0.115, 0.395, hb * 0.6 + 0.12, z + 0.078, 0xffd02a, 0.015);      // the pocket Dex lives in
      const w = q.arms[0].e; b(w, 0.38, 0.07, 0.4, 0, -0.25, 0, gold, 0.025); b(w, 0.05, 0.13, 0.15, -0.19, -0.25, 0, gold, 0.02); b(w, 0.02, 0.09, 0.1, -0.218, -0.25, 0, 0x101828, 0.01);
      b(q.arms[1].h, 0.33, 0.05, 0.1, 0, -0.1, 0.05, gold, 0.015);
    },
    hair(h, { hw, hh, hd }) {
      const m = hairM(0xe0560f), n = hairM(0xff7a1e), dk = hairM(0xa83a0c);
      b(h, hw + 0.05, 0.2, hd + 0.04, 0, hh + 0.02, -0.01, dk, 0.08); b(h, hw + 0.05, 0.5, 0.14, 0, hh * 0.66, -hd / 2 - 0.02, dk, 0.05);
      for (const s of [-1, 1]) { b(h, 0.06, 0.27, 0.34, s * (hw / 2 + 0.015), hh * 0.8, -0.1, dk, 0.025); b(h, 0.05, 0.3, 0.1, s * (hw / 2 + 0.008), hh * 0.42, 0.13, dk, 0.02); }
      for (let i = 0; i < 34; i++) { const x = ((i % 7) / 6 - 0.5) * hw * 1.02 + 0.05 * (rnd(i) - 0.5), z = (((i / 7) | 0) / 4 - 0.52) * hd * 0.95; lock(h, x, hh + 0.02, z, 0.36 + 0.2 * rnd(i * 5) - 0.2 * Math.abs(x), 0.32 + 0.1 * rnd(i), -0.75 + 0.2 * rnd(i * 2), 0, -x * 1.5 + 0.35 * (rnd(i * 9) - 0.5), i % 3 ? m : n, -0.35); }
      for (let i = 0; i < 7; i++) lock(h, (i - 3) * 0.115, hh + 0.06, hd / 2 - 0.05, 0.34 + 0.1 * rnd(i), 0.27, 1.6, 0, 0.25 - (i - 3) * 0.05, i % 2 ? n : m, 0.75);
      const s = G(h, 0, hh + 0.13, hd / 2 + 0.13); s.rotation.x = -0.3;            // shades on top of the hair
      for (const e of [-1, 1]) b(s, 0.31, 0.19, 0.05, e * 0.175, 0, 0, M(0x0b0b12, { roughness: 0.06, metalness: 0.4 }), 0.035), b(s, 0.03, 0.035, 0.42, e * 0.38, 0.02, -0.2, gold, 0.01);
      b(s, 0.7, 0.035, 0.055, 0, 0.09, 0, gold, 0.012);
    } },
  dex: { skin: 0xf6cfae, wide: 0.66, waist: 0.56, legs: 0.56, arm: 0.19, deep: 0.36, body: 0.66, hw: 0.78, top: 0xffd21a, pant: cloth(0xffd21a), sleeve: 2, belt: 0, shoe: 0x20222c, glasses: 1, brow: "#1c1a26", iris: "#2a5fd0",
    dress(q, { torso, hb, W, V, D, z }) { for (const s of [-1, 1]) { for (const l of q.l) b(l.h, 0.03, 0.34, 0.09, s * V * 0.235, -0.13, 0, 0x20222c, 0.01); } b(torso, 0.03, hb * 0.86, 0.02, 0, hb * 0.48, z, 0x20222c, 0.008); b(torso, W + 0.02, 0.07, D * 1.08, 0, hb * 0.74, 0, 0x20222c, 0.02); b(torso, 0.4, 0.1, D * 0.9, 0, hb + 0.0, 0, cloth(0xffd21a), 0.04); chain(torso, 0.13, 0.16, z + 0.03, 9, 0.028, hb); },
    hair(h, { hw, hh, hd }) {
      const m = hairM(0x2a2438), c = M(0x19c7a8, { roughness: 0.8 });
      b(h, hw + 0.04, 0.36, 0.12, 0, hh * 0.7, -hd / 2 - 0.01, m, 0.05); for (const s of [-1, 1]) b(h, 0.06, 0.3, 0.36, s * (hw / 2 + 0.012), hh * 0.72, -0.06, m, 0.025);
      for (let i = 0; i < 7; i++) lock(h, (i - 3) * 0.105, hh - 0.02, hd / 2 - 0.03, 0.24, 0.17, 1.9, 0, (i - 3) * 0.12, m, 0.4);
      b(h, hw + 0.08, 0.26, hd + 0.08, 0, hh + 0.13, -0.02, c, 0.09); b(h, hw + 0.3, 0.06, hd + 0.3, 0, hh + 0.03, 0, c, 0.03);    // a bucket hat
    } },
  mayor: { skin: 0xf0bd98, wide: 0.98, waist: 0.92, legs: 0.62, arm: 0.26, deep: 0.56, body: 0.86, top: 0xf4f0e8, pant: cloth(0xf4f0e8), sleeve: 2, shoe: 0x5a2a18, belt: 0x5a2a18, brow: "#dcd6cc", iris: "#3a5a7a", stache: 1, hairy: "#e8e2d8", heavy: 40,
    dress(q, { torso, hb, W, D, z }) { b(torso, 0.24, hb * 0.55, 0.03, 0, hb * 0.68, z + 0.004, 0x3a1a6a, 0.012); for (const s of [-1, 1]) b(torso, 0.13, hb * 0.6, 0.04, s * 0.17, hb * 0.67, z + 0.015, cloth(0xe6dfd0), 0.015).rotation.z = -s * 0.2; b(torso, 0.09, hb * 0.42, 0.03, 0, hb * 0.66, z + 0.022, 0xff3a6a, 0.012); const s = at(sign("MAYOR", 0.95, 0.15, "#d01f3a", "#ffe08a"), 0, hb * 0.5, z + 0.06, torso); s.rotation.z = 0.6; },
    hair(h, { hw, hh, hd }) { const m = hairM(0xe8e2d8), w = cloth(0xf4f0e8); b(h, hw + 0.04, 0.4, 0.12, 0, hh * 0.6, -hd / 2, m, 0.05); for (const s of [-1, 1]) b(h, 0.07, 0.3, 0.3, s * (hw / 2 + 0.01), hh * 0.62, -0.05, m, 0.03); b(h, hw + 0.42, 0.05, hd + 0.42, 0, hh + 0.02, 0, w, 0.022); b(h, hw * 0.9, 0.3, hd * 0.92, 0, hh + 0.17, 0, w, 0.09); b(h, hw * 0.92, 0.07, hd * 0.94, 0, hh + 0.08, 0, 0x3a1a6a, 0.02); } },
  wig: { skin: 0xf2c29e, wide: 0.86, waist: 0.8, top: 0x2f8fe0, pant: 0xd8c08a, sleeve: 1, brow: "#7a4a22", iris: "#4a2a14", stache: 0.6, hairy: "#7a4a22", hair(h, { hw, hh, hd }) { const w = (h.userData.wig = G(h, 0, 0, 0)), m = hairM(0x7a4a22); b(w, hw + 0.06, 0.2, hd + 0.06, 0, hh + 0.02, 0, m, 0.08); b(w, hw + 0.06, 0.4, 0.13, 0, hh * 0.76, -hd / 2 - 0.02, m, 0.05); for (const s of [-1, 1]) b(w, 0.07, 0.24, 0.34, s * (hw / 2 + 0.025), hh * 0.86, -0.08, m, 0.03); for (let i = 0; i < 16; i++) lock(w, ((i % 8) - 3.5) * 0.1, hh + 0.06, i < 8 ? hd / 2 - 0.06 : 0, 0.42, 0.28, -0.7, 0, 0.5, m, -0.3); }, dress(q, { torso, hb, z }) { b(torso, 0.05, hb * 0.7, 0.02, 0, hb * 0.6, z, 0xffffff, 0.01); } },
  doctor: { skin: 0xecbd94, wide: 0.86, waist: 0.7, legs: 0.68, top: 0xffffff, pant: 0x2a8a9a, sleeve: 2, brow: "#1c1210", iris: "#3a2010", goatee: 1, hairy: "#1c1210", under: 0x3ac0c8, shoe: 0x20222c,
    dress(q, { torso, hb, W, V, D, z }) { const w = cloth(0xffffff); for (const s of [-1, 1]) b(torso, 0.24, hb * 1.25, 0.05, s * (V / 2 - 0.08), hb * 0.34, D * 0.52, w, 0.02), b(torso, 0.28, hb * 0.4, 0.05, s * (W / 2 - 0.14), hb * 0.78, z + 0.01, w, 0.02), b(torso, 0.05, hb * 1.25, D * 1.04, s * (V / 2 + 0.03), hb * 0.34, 0, w, 0.02); b(torso, W, hb * 1.3, 0.05, 0, hb * 0.34, -D * 0.53, w, 0.02); chain(torso, 0.17, 0.3, z + 0.05, 14, 0.03, hb); b(torso, 0.1, 0.1, 0.05, 0, hb - 0.32, z + 0.06, 0xc8d0d8, 0.04); at(sign("TOTALLY A DOCTOR", 0.27, 0.11, "#fff36a", "#111"), 0.24, hb * 0.62, z + 0.05, torso); },
    hair(h, { hw, hh, hd }) { const m = hairM(0x241612); b(h, hw + 0.04, 0.18, hd + 0.04, 0, hh, -0.01, m, 0.07); b(h, hw + 0.04, 0.4, 0.12, 0, hh * 0.7, -hd / 2, m, 0.05); for (const s of [-1, 1]) b(h, 0.05, 0.26, 0.3, s * (hw / 2 + 0.01), hh * 0.78, -0.08, m, 0.02); for (let i = 0; i < 9; i++) lock(h, (i - 4) * 0.085, hh + 0.02, hd / 2 - 0.08, 0.42, 0.22, -1.1, 0, 0.12, m, -0.3); } },
  granny: { skin: 0xf4cdb0, wide: 0.78, waist: 0.78, legs: 0.44, top: 0xff6ab0, pant: cloth(0x8a3ad0), sleeve: 2, skirt: 0, brow: "#cfc8d8", iris: "#3a7a9a", lash: 1, glasses: 1, shoe: 0x8a3ad0, belt: 0,
    dress(q, { torso, hb, z }) { for (let i = 0; i < 9; i++) b(torso, 0.055, 0.055, 0.05, -0.16 + i * 0.04, hb - 0.02 - 0.09 * Math.sin((i / 8) * 3.14), z + 0.02, 0xfff8f0, 0.026); b(torso, 0.3, 0.24, 0.14, 0.42, 0.12, 0.2, 0x2ac0c0, 0.05); },
    hair(h, { hw, hh, hd }) { const m = hairM(0xe0d8ea); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.36 * Math.sqrt(rnd(i * 3)); b(h, 0.24, 0.22, 0.24, Math.cos(a) * r * 1.1, hh + 0.03 + 0.2 * (1 - r * 2), Math.sin(a) * r * 0.9 - 0.03, m, 0.09).rotation.set(i, i * 2, 0); } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b(h, 0.15, 0.2, 0.26, s * (hw / 2 + 0.03), hh * 0.9 - i * 0.16, -0.08, m, 0.06); b(h, hw + 0.06, 0.5, 0.16, 0, hh * 0.62, -hd / 2, m, 0.07); } },
  nia: { skin: 0xe8b088, wide: 0.7, waist: 0.54, legs: 0.66, arm: 0.18, deep: 0.36, body: 0.7, top: 0x18c8d8, pant: 0xf4f4f8, sleeve: 2, brow: "#5a1f4a", iris: "#8a4a1a", lash: 1, shoe: 0xff4aa0,
    dress(q, { torso, hb, W, D, z }) { b(torso, W * 0.5, hb * 0.5, 0.02, 0, hb * 0.6, z, 0xffffff, 0.01); chain(torso, 0.12, 0.14, z + 0.03, 9, 0.022, hb); },
    hair(h, { hw, hh, hd }) { const m = hairM(0xd02a8a); b(h, hw + 0.05, 0.2, hd + 0.04, 0, hh + 0.01, -0.01, m, 0.08); b(h, hw + 0.06, 0.95, 0.18, 0, hh * 0.36, -hd / 2 - 0.02, m, 0.07); for (const s of [-1, 1]) { b(h, 0.09, 0.8, 0.26, s * (hw / 2 + 0.03), hh * 0.44, -0.12, m, 0.04); for (let i = 0; i < 4; i++) lock(h, s * (hw / 2 + 0.02), hh * 0.8 - i * 0.2, -0.05, 0.3, 0.16, 0.3, 0, s * 2.6, m, 0.3); } for (let i = 0; i < 8; i++) lock(h, -0.32 + i * 0.085, hh + 0.06, hd / 2 - 0.06, 0.32, 0.2, 1.5, 0, 0.5 - i * 0.05, m, 0.5); } },
};
Object.assign(CAST, {
  cop: { skin: 0xf2c6a4, wide: 0.92, waist: 0.76, legs: 0.66, top: 0x24407a, pant: cloth(0x1a2648), sleeve: 1, brow: "#5a3a20", iris: "#3a6a9a", stache: 0.7, hairy: "#7a4a24", shoe: 0x14141a, dress(q, { torso, hb, z }) { b(torso, 0.05, hb * 0.6, 0.02, 0, hb * 0.6, z, 0x14203a, 0.01); b(torso, 0.15, 0.17, 0.04, 0.24, hb * 0.74, z + 0.01, gold, 0.05); at(sign("POLICE", 0.3, 0.09, "#14203a", "#ffffff"), -0.22, hb * 0.76, z + 0.012, torso); }, hair(h, { hw, hh, hd }) { const m = hairM(0x7a4a24), c = cloth(0x1c3266); b(h, hw + 0.03, 0.34, 0.12, 0, hh * 0.72, -hd / 2, m, 0.05); for (const s of [-1, 1]) b(h, 0.05, 0.22, 0.26, s * (hw / 2 + 0.01), hh * 0.76, -0.06, m, 0.02); b(h, hw + 0.06, 0.14, hd + 0.06, 0, hh + 0.03, 0, c, 0.05); b(h, hw + 0.2, 0.15, hd + 0.2, 0, hh + 0.16, 0, c, 0.07); b(h, hw * 0.86, 0.04, 0.24, 0, hh - 0.01, hd / 2 + 0.1, 0x101018, 0.02); b(h, 0.13, 0.13, 0.03, 0, hh + 0.14, hd / 2 + 0.11, gold, 0.04); } },
  chef: { skin: 0xf6cba8, wide: 0.94, waist: 0.92, legs: 0.5, top: 0xffffff, pant: 0x3a3a4a, sleeve: 2, brow: "#1c1210", iris: "#3a2010", stache: 1, hairy: "#1c1210", dress(q, { torso, hb, z }) { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b(torso, 0.05, 0.05, 0.03, s * 0.12, hb * 0.35 + i * 0.16, z + 0.01, 0x20222c, 0.02); b(torso, 0.42, 0.1, 0.3, 0, hb, 0.06, 0xff3a4a, 0.04); }, hair(h, { hw, hh, hd }) { const m = hairM(0x241612), w = cloth(0xffffff); b(h, hw + 0.03, 0.34, 0.12, 0, hh * 0.72, -hd / 2, m, 0.05); for (const s of [-1, 1]) b(h, 0.05, 0.22, 0.26, s * (hw / 2 + 0.01), hh * 0.76, -0.06, m, 0.02); b(h, hw + 0.05, 0.24, hd + 0.05, 0, hh + 0.1, 0, w, 0.04); for (let i = 0; i < 7; i++) b(h, 0.4, 0.3, 0.38, Math.cos(i * 0.9) * 0.2, hh + 0.34, Math.sin(i * 0.9) * 0.16, w, 0.13); } },
  boss: { skin: 0xf0c4a0, wide: 1.06, waist: 0.8, legs: 0.7, arm: 0.28, top: 0x5a1a8a, pant: cloth(0x4a1474), sleeve: 2, brow: "#101018", iris: "#8a2a1a", goatee: 1, hairy: "#101018", heavy: 44, shoe: 0x14141a, dress(q, { torso, hb, W, z }) { b(torso, 0.26, hb * 0.6, 0.03, 0, hb * 0.66, z, 0x14141a, 0.012); for (const s of [-1, 1]) b(torso, 0.13, hb * 0.62, 0.04, s * 0.18, hb * 0.66, z + 0.015, cloth(0x6a24a0), 0.015).rotation.z = -s * 0.2; chain(torso, 0.18, 0.26, z + 0.05, 13, 0.04, hb); }, hair(h, { hw, hh, hd }) { const m = hairM(0x181420); b(h, hw + 0.05, 0.16, hd + 0.04, 0, hh + 0.01, -0.01, m, 0.07); b(h, hw + 0.05, 0.44, 0.13, 0, hh * 0.7, -hd / 2 - 0.01, m, 0.05); for (const s of [-1, 1]) b(h, 0.06, 0.26, 0.34, s * (hw / 2 + 0.012), hh * 0.8, -0.08, m, 0.025); for (let i = 0; i < 8; i++) lock(h, (i - 3.5) * 0.095, hh + 0.03, hd / 2 - 0.04, 0.6, 0.2, -1.35, 0, 0, m, 0.1); const s = G(h, 0, hh * 0.56, hd / 2 + 0.03); for (const e of [-1, 1]) b(s, 0.28, 0.15, 0.04, e * 0.165, 0, 0, M(0x0b0b12, { roughness: 0.06, metalness: 0.4 }), 0.03); b(s, 0.68, 0.035, 0.045, 0, 0.07, 0, gold, 0.01); } },
  mom: { skin: 0xf6cba8, wide: 0.76, waist: 0.66, legs: 0.6, top: 0xff7a4a, pant: 0x3a5f9a, sleeve: 1, brow: "#7a3a14", iris: "#2f8a5a", lash: 1, shoe: 0xffffff, dress(q, { torso, hb, z }) { b(torso, 0.4, hb * 0.7, 0.03, 0, hb * 0.36, z + 0.004, 0xfff0d8, 0.02); }, hair(h, { hw, hh, hd }) { const m = hairM(0xd0560f); b(h, hw + 0.06, 0.2, hd + 0.05, 0, hh + 0.02, -0.01, m, 0.08); b(h, hw + 0.08, 0.7, 0.18, 0, hh * 0.52, -hd / 2 - 0.01, m, 0.07); for (const s of [-1, 1]) b(h, 0.1, 0.6, 0.28, s * (hw / 2 + 0.03), hh * 0.6, -0.1, m, 0.045); b(h, 0.4, 0.36, 0.38, 0, hh + 0.24, -0.12, m, 0.14); for (let i = 0; i < 8; i++) lock(h, -0.32 + i * 0.085, hh + 0.05, hd / 2 - 0.06, 0.3, 0.2, 1.5, 0, 0.5 - i * 0.06, m, 0.5); } },
  kid: { skin: 0xf8d4b8, wide: 0.6, waist: 0.52, legs: 0.42, arm: 0.17, deep: 0.34, body: 0.54, hw: 0.76, top: 0x3ad07a, pant: 0x3a5f9a, shorts: 1, sleeve: 1, brow: "#8a5a1a", iris: "#3a7a9a", shoe: 0xff4a5a, hair(h, { hw, hh, hd }) { const m = hairM(0xe0a83a); b(h, hw + 0.05, 0.2, hd + 0.04, 0, hh, -0.01, m, 0.08); b(h, hw + 0.05, 0.4, 0.13, 0, hh * 0.72, -hd / 2, m, 0.05); for (const s of [-1, 1]) b(h, 0.06, 0.26, 0.32, s * (hw / 2 + 0.01), hh * 0.8, -0.08, m, 0.025); for (let i = 0; i < 12; i++) lock(h, ((i % 6) - 2.5) * 0.13, hh + 0.04, i < 6 ? hd / 2 - 0.08 : -0.05, 0.3, 0.26, -0.3 + rnd(i) * 0.4, 0, (rnd(i * 3) - 0.5) * 1.2, m, 0.3); } },
});
// what everybody thinks is a mountain
const rockT = cv(256, 256, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 420; i++) { g.globalAlpha = 0.16; g.fillStyle = i % 2 ? "#4a4a6a" : "#ffffff"; const x = rnd(i) * 256, y = rnd(i * 3) * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 * rnd(i * 5), y + 8); g.lineTo(x + 20 * rnd(i * 7), y + 26 * rnd(i * 9)); g.fill(); } });
const rock = (c) => M(c, { map: rockT, roughness: 1 });
CAST.titan = { skin: 0x9a94ac, skinM: rock(0xa8a0b8), wide: 1.5, waist: 1.3, legs: 0.6, arm: 0.4, deep: 0.8, body: 0.8, hw: 0.92, top: rock(0x5aa84a), pant: rock(0x8a84a0), sleeve: 2, belt: 0, shoe: 0x7a7490, brow: "#3a7a34", iris: "#ffb02a", blush: "rgba(0,0,0,0)", heavy: 30,
  hair(h, { hw, hh, hd }) {
    const gr = rock(0x4fa84a), g2 = rock(0x3a8a44), st = rock(0x9a94b0), sn = M(0xffffff, { roughness: 0.7 });
    const g = new T.CylinderGeometry(0.03, 0.66, 1.05, 13, 9).toNonIndexed(), a = g.attributes.position, col = new Float32Array(a.count * 3), c = new T.Color(), n = (x, y, z) => rnd(Math.round(x * 90) * 1.7 + Math.round(y * 90) * 3.1 + Math.round(z * 90) * 5.3) - 0.5;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = (y + 0.525) / 1.05; a.setXYZ(i, x + n(x, y, z) * 0.13 * (1 - k * 0.6), y + n(z, x, y) * 0.07 * (k > 0.05 ? 1 : 0), z * 0.72 + n(y, z, x) * 0.12); }
    for (let i = 0; i < a.count; i += 3) { const k = ((a.getY(i) + a.getY(i + 1) + a.getY(i + 2)) / 3 + 0.525) / 1.05 + 0.07 * (rnd(i) - 0.5); c.set(k < 0.2 ? 0x4fa84a : k < 0.33 ? 0x7a9a5a : k < 0.62 ? (i % 2 ? 0x9a94b0 : 0x867fa0) : 0xffffff); for (let j = 0; j < 3; j++) c.toArray(col, (i + j) * 3); }
    g.setAttribute("color", new T.BufferAttribute(col, 3)); g.computeVertexNormals(); const pk = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })); pk.castShadow = pk.receiveShadow = true; at(pk, 0, hh + 0.49, 0, h);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b(h, 0.14 + 0.05 * rnd(i), 0.2, 0.3 + 0.1 * rnd(i * 3), s * (hw / 2 + 0.03), hh * 0.92 - i * 0.17, -0.1, i % 2 ? gr : st, 0.03);
    for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 0.5 * (0.86 + 0.16 * rnd(i)); const t = new T.Mesh(new T.ConeGeometry(0.03, 0.1, 6), g2); t.castShadow = true; at(t, Math.cos(a) * r * 1.02, hh + 0.07, Math.sin(a) * r * 0.7, h); }
  } };
// people of the street: every one different
const SK = [0xf8d4b8, 0xf2c4a0, 0xefbd96, 0xf6cbac, 0xf0c09a], HR = [0x3a2418, 0xd8a040, 0x8a4a22, 0x2a2030, 0xc8c0c8, 0xb03a1a], TP = [0xff4a5a, 0x2fa0ff, 0x3ad07a, 0xffb02a, 0x9a4af0, 0xffffff, 0xff7ac0, 0x20c8c8];
export const extra = (i) => ({ skin: SK[(i * 3) % 5], wide: 0.7 + 0.2 * rnd(i), waist: 0.58 + 0.16 * rnd(i * 3), legs: 0.55 + 0.14 * rnd(i * 5), top: TP[i % 8], pant: [0x3a5f9a, 0x2a2c3a, 0xd8c08a, 0x6a7a4a][i % 4], shorts: i % 3 == 0, sleeve: (i % 3) % 3 ? 1 : 2, shoe: TP[(i * 5) % 8], brow: "#" + new T.Color(HR[(i * 5) % 6]).multiplyScalar(0.7).getHexString(), iris: ["#4a2a14", "#2f6fa0", "#3a7a4a"][i % 3], lash: i % 2, size: 0.94 + 0.12 * rnd(i * 9),
  hair(h, { hw, hh, hd }) { const m = hairM(HR[(i * 5) % 6]); b(h, hw + 0.05, 0.18, hd + 0.05, 0, hh + 0.01, -0.01, m, 0.08); b(h, hw + 0.05, i % 2 ? 0.86 : 0.42, 0.15, 0, i % 2 ? hh * 0.4 : hh * 0.7, -hd / 2, m, 0.05); for (const s of [-1, 1]) b(h, 0.07, i % 2 ? 0.62 : 0.24, 0.3, s * (hw / 2 + 0.015), i % 2 ? hh * 0.56 : hh * 0.82, -0.09, m, 0.03); if (i % 4 == 0) { const c = M(TP[(i + 3) % 8]); b(h, hw + 0.08, 0.2, hd + 0.08, 0, hh + 0.06, 0, c, 0.08); b(h, hw * 0.8, 0.05, 0.32, 0, hh, hd / 2 + 0.12, c, 0.02); } else for (let j = 0; j < 8; j++) lock(h, (j - 3.5) * 0.095, hh + 0.04, hd / 2 - 0.05, 0.26, 0.2, i % 2 ? 1.5 : -0.5, 0, (j - 3.5) * -0.12 + 0.2, m, 0.3); } });
// ---------- faces and moves: act(person, t, { face, do, talk, look: [x, y] })
export const FACE = {
  calm: { smile: 0.6 }, happy: { eyes: "happy", mouth: "grin", up: 0.6 }, grin: { mouth: "grin", up: 0.8, wide: 0.3 }, proud: { smile: 1, up: 0.5 }, shock: { eyes: "huge", mouth: "o", wide: 1, up: 1.4 }, scream: { eyes: "huge", mouth: "scream", wide: 1, up: 1.6 }, dot: { eyes: "dot", mouth: "o", up: 0.7 }, blank: { eyes: "dot", smile: 0 }, flat: { eyes: "flat", smile: -0.1 }, cry: { eyes: "shut", mouth: "scream", tears: 1, worry: 1 }, sob: { worry: 1.1, smile: -0.9, tears: 1, wide: 0.3 }, nervous: { mouth: "wave", worry: 1, sweat: 1, wide: 0.5 }, worried: { worry: 0.9, smile: -0.3, wide: 0.3 }, mad: { angry: 1, smile: -0.7 }, yell: { angry: 0.6, mouth: "scream", wide: 0.4 }, smug: { eyes: "flat", smile: 0.9, up: 0.4 }, serious: { angry: 0.35, smile: -0.15 }, puff: { eyes: "shut", smile: 0.05, round: 1 }, sleep: { blink: 1, smile: 0.5 }, dizzy: { eyes: "dizzy", mouth: "wave" }, star: { eyes: "star", mouth: "grin", up: 1 }, shut: { eyes: "shut", mouth: "wave" }, sweat: { sweat: 1, worry: 0.7, smile: 0.2, lx: 0.9 },
};
export const DO = {
  fold: () => ({ la: 0.55, ra: 0.55, le: 1.6, re: 1.6, li: 1.0, ri: 1.0 }), dance: (t) => ({ roll: 0.1 * Math.sin(t * 7), lo: 1.3 + 0.7 * Math.sin(t * 7), ro: 1.3 - 0.7 * Math.sin(t * 7), y: 0.08 * Math.abs(Math.sin(t * 7)) }), jump: (t, u) => ({ y: 0.5 * Math.max(0, Math.sin(Math.min(1, u / 0.6) * Math.PI)), lo: 2.2, ro: 2.2 }), think: () => ({ ra: 1.0, re: 2.2, ri: 0.5, la: 0.5, le: 1.5, li: 0.9 }), hold: () => ({ la: 1.15, ra: 1.15, le: 0.7, re: 0.7, li: 0.25, ri: 0.25 }), cry: (t) => ({ la: 1.0, ra: 1.0, le: 2.2, re: 2.2, li: 0.3, ri: 0.3, y: 0.02 * Math.abs(Math.sin(t * 12)) }), pull: (t) => ({ la: 1.5, ra: 1.5, lean: -0.2 + 0.06 * Math.sin(t * 9) }),
  stand: (t) => ({ lo: 0.12, ro: 0.12, y: 0.008 * Math.sin(t * 2) }), hips: () => ({ lo: 0.55, ro: 0.55, li: 0.9, ri: 0.9, le: 0.3, re: 0.3 }), cheer: (t) => ({ lo: 2.5, ro: 2.5, li: -0.3 + 0.25 * Math.sin(t * 13), ri: -0.3 - 0.25 * Math.sin(t * 13), y: 0.1 * Math.abs(Math.sin(t * 8)) }),
  run: (t) => ({ leg: 1.0, w: 13, la: 1.0 * Math.sin(t * 13), ra: -1.0 * Math.sin(t * 13), le: 1.5, re: 1.5, lean: 0.22, y: 0.08 * Math.abs(Math.sin(t * 13)) }), panic: (t) => ({ leg: 1.0, w: 15, lo: 2.5, ro: 2.5, li: 0.4 * Math.sin(t * 21), ri: -0.4 * Math.sin(t * 21), lean: 0.12, y: 0.08 * Math.abs(Math.sin(t * 15)) }), walk: (t) => ({ leg: 0.5, w: 6.5, la: 0.4 * Math.sin(t * 6.5), ra: -0.4 * Math.sin(t * 6.5), le: 0.3, re: 0.3 }),
  whisper: () => ({ ra: 1.9, ro: 0.25, re: 1.7, lean: 0.12 }), wave: (t) => ({ ro: 2.6, ri: 0.35 * Math.sin(t * 11), lo: 0.12 }), shrug: () => ({ lo: 0.45, ro: 0.45, la: 0.35, ra: 0.35, le: 1.3, re: 1.3, li: -0.5, ri: -0.5 }), scared: (t) => ({ la: 1.0, ra: 1.0, le: 2.0, re: 2.0, li: 0.3, ri: 0.3, roll: 0.02 * Math.sin(t * 40) }), point: () => ({ ra: 1.6, ro: 0.1, lo: 0.12 }), up: () => ({ la: 2.9, ra: 2.9 }), talk: (t) => ({ la: 0.7 + 0.35 * Math.sin(t * 9), ra: 0.8 + 0.35 * Math.sin(t * 7 + 1), le: 1.3, re: 1.3, y: 0.02 * Math.abs(Math.sin(t * 9)) }), breath: () => ({ lo: 0.5, ro: 0.5, le: 0.4, re: 0.4 }), shout: () => ({ la: 1.7, ra: 1.7, le: 1.6, re: 1.6, li: 0.1, ri: 0.1, lean: 0.1 }), hush: () => ({ ra: 1.35, re: 1.85, ri: 0.42, lo: 0.12 }), lie: () => ({ la: 2.6, ra: 2.6, le: 1.6, re: 1.6, li: 0.4, ri: 0.4 }), kneel: () => ({ la: 0.3, ra: 0.3, le: 0.8, re: 0.8 }), sit: () => ({ sit: 1, la: 0.5, ra: 0.5, le: 0.7, re: 0.7 }), hug: () => ({ la: 0.9, ra: 0.9, le: 1.5, re: 1.5, li: 0.7, ri: 0.7 }), hands: () => ({ la: 0.9, ra: 0.9, le: 2.1, re: 2.1, li: 0.25, ri: 0.25 }),
};
export function act(q, t, o = {}) {
  const d = { la: 0, ra: 0, lo: 0.06, ro: 0.06, le: 0.12, re: 0.12, li: 0, ri: 0, leg: 0, w: 8, lean: 0, roll: 0, y: 0, ...(DO[o.do] || DO.stand)(t, o.u || 0), ...(o.pose || {}) };
  q.B.position.y = d.y - (d.spread ? (q.L + 0.05) * (1 - Math.cos(d.spread)) : 0); q.B.rotation.set(0, 0, d.roll); q.torso.rotation.set(d.lean, 0, 0);
  [["la", "lo", "le", "li", -1], ["ra", "ro", "re", "ri", 1]].forEach(([a, b1, e, i, s], j) => { q.arms[j].a.rotation.set(-d[a], 0, s * d[b1]); q.arms[j].e.rotation.set(-d[e], 0, -s * d[i]); });
  q.l.forEach((l, j) => { const p = Math.sin(t * d.w + (j ? Math.PI : 0)); l.h.rotation.x = d.sit ? -1.5 : d.leg * p * 0.8; l.h.rotation.z = (j ? 1 : -1) * (d.spread || 0); l.f.rotation.z = -l.h.rotation.z; l.k.rotation.x = d.sit ? 1.4 : d.leg * Math.max(0, -Math.cos(t * d.w + (j ? Math.PI : 0))) * 1.2; });
  q.head.rotation.set((o.nod || 0) - (d.lean || 0) * 0.6, o.turn || 0, (o.tilt || 0) + 0.02 * Math.sin(t * 1.7));
  q.head.scale.setScalar(o.big || 1);
  const f = { t, lx: 0, ly: 0, blink: (t + q.L * 7) % 3.1 < 0.12 ? 1 : 0, wide: 0, up: 0, worry: 0, angry: 0, smile: 0.3, mouth: 0, round: 0, glow: 0, ...(FACE[o.face || "calm"] || {}) };
  if (f.mouth && typeof f.mouth == "string") { f.mouthShape = f.mouth; f.mouth = 0.5; }
  if (o.look) [f.lx, f.ly] = o.look;
  if (o.talk) { f.mouth = clamp(0.25 + 0.6 * Math.abs(Math.sin(t * 11)) * (0.6 + 0.4 * Math.sin(t * 5.3))); f.mouthShape = f.mouthShape == "scream" ? "scream" : undefined; }
  face(q, f);
}
