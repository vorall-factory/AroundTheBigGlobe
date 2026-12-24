// Films any Boby story (window.STORY). Every shot names a VIEW from this file, who is in it, what they do, and what is around. The cameras come from "Every SECRET Makes You TALLER", the video Jimmy loved.
import { T, sc, M, at, cv, rnd, sm, mix, clamp, back, rb } from "./core.js";
import * as c from "./city.js";
import { person, CAST, act, extra, sign, FACE } from "./people.js";
import { showProps, hideProps, THINGS } from "./props.js";
const { G, bx, rx } = c, PI = Math.PI, S = window.STORY, BIG = S.size || 7, N = 0.8;
// ---------- who
const names = new Set(["boby"]); for (const s of S.shots) if (s.view == "skyline" && !(s.size > 12)) s.size = 26;
for (const s of S.shots) for (const w of s.who || []) names.add(w.split(":")[0]);
const P = {}; for (const n of names) { const k = S.cast?.[n] || n; P[n] = person(sc, CAST[k] || extra(+(/x(\d+)/.exec(k)?.[1] || 1))); P[n].kind = k; }
const many = S.shots.some((s) => ["crowd", "run", "around", "empty"].includes(s.view)) ? 11 : 5, X = Array.from({ length: many }, (_, i) => person(sc, extra(i + 1 + (S.seed || 0) % 7)));
const scaleOf = (n, s) => (n == "boby" ? s.size || BIG : s[n] || { dex: 0.42, kid: 0.72, titan: 22 }[P[n].kind] || N);
const HEAD = (q) => q.L + 0.13 + q.hb + 0.09 + 0.33;              // how high the middle of the face is, for size 1
const bus = c.bus(), open = c.car(0xff3a7a, "open"), cops = Array.from({ length: 6 }, () => c.car(0x14182a, "police")), limo = c.car(0x101018, "limo"), heli = c.chopper(), boat = c.speedboat(0xffc81a);
const steer = G(open, -0.42, 1.05, 0.42);
const waves = Array.from({ length: 4 }, () => { const m = new T.Mesh(new T.TorusGeometry(1, 0.035, 8, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, fog: false })); sc.add(m); return m; });
const zs = Array.from({ length: 4 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ transparent: true, fog: false, depthTest: false, map: cv(128, 128, (g) => { g.font = "900 110px Montserrat"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 16; g.strokeStyle = "#1a1040"; g.strokeText("Z", 64, 70); g.fillStyle = "#fff"; g.fillText("Z", 64, 70); }) })); sc.add(s); return s; });
const pillow = rx(sc, 13, 2.2, 6, 0, 0.6, 41.5, 0xffffff, 0.9);
// a shop with any words on it
const shops = {}; for (const s of S.shots) if (s.sign && !shops[s.sign]) {
  const g = (shops[s.sign] = G(sc)), hue = [0xff3a7a, 0x18b8c8, 0xffb01a, 0x8a4af0][Object.keys(shops).length % 4];
  bx(g, 4.6, 1.0, 0.9, 0, 0.5, 0, hue); bx(g, 4.8, 0.12, 1.1, 0, 1.04, 0, 0xffffff); for (const e of [-1, 1]) bx(g, 0.16, 3.4, 0.16, e * 2.2, 1.7, -0.4, 0xffffff); bx(g, 4.6, 3.2, 0.12, 0, 1.6, -1.6, 0xfff0d8);
  for (let i = 0; i < 10; i++) { const a = bx(g, 0.48, 0.1, 1.7, -2.16 + i * 0.48, 3.35, -0.1, i % 2 ? 0xffffff : hue); a.rotation.x = 0.2; }
  const b = at(sign(s.sign.replace(/_/g, " "), 4.6, 1.05, "#1a1030", "#ffd02a", { emissive: 0xffffff, emissiveIntensity: 0.35 }), 0, 4.1, 0.1, g); b.material.emissiveMap = b.material.map; bx(g, 4.8, 1.25, 0.16, 0, 4.1, 0, 0xff3a7a);
  g.visible = false;
}
const VIEW = {
  // cameras: [from, from], [look, look]. fov. K = the camera is worked out from how big he is
  street: { from: [[-0.9, 1.6, 5.2], [-0.5, 1.6, 4.5]], look: [0, 1.32, 0], fov: 50, mood: "fun" },
  close: { mood: "fun" }, hero: { mood: "fun" }, skyline: { mood: "fun" }, up: { mood: "fun" },
  pocket: { mood: "fun" }, listen: { mood: "fun" }, around: { mood: "fun" }, top: { mood: "fun" },
  crowd: { from: [[-2.2, 2.6, 7.2], [-1.4, 2.4, 6.2]], look: [0, 1.4, -0.6], fov: 54, mood: "fun" },
  run: { from: [[-1.4, 1.9, 6.6], [-0.8, 2.0, 7.8]], look: [0, 1.6, -10], fov: 56, mood: "rush", sfx: [["panic", 0]] },
  beach: { from: [[1.3, 1.7, 33.4], [0.8, 1.7, 34.2]], look: [0, 1.35, 39], fov: 50, mood: "calm", sfx: [["sea", 0, 0.8]] },
  sleep: { from: [[19, 13, 66], [13, 12, 62]], look: [[0, 2.5, 47], [0.6, 2.5, 45]], fov: 56, mood: "calm", sfx: [["sea", 0], ["snore", 0.4]] },
  drive: { mood: "rush", sfx: [["busgo", 0, 0.7]] }, chase: { mood: "rush", sfx: [["siren", 0], ["siren", 1.5]] },
  bus: { from: [[4.6, 1.8, 6], [4.6, 1.8, 7]], look: [[-0.6, 9.0, -22], [-0.6, 8.0, -22]], fov: 62, mood: "fun", sfx: [["busgo", 0.1], ["horn", 1.0]] },
  shop: { from: [[-1.6, 2.3, 9.0], [-1.0, 2.2, 8.0]], look: [0, 2.25, 0], fov: 52, mood: "fun" },
  thing: { from: [[1.4, 1.9, 5.2], [0.9, 1.7, 4.4]], look: [0, 0.95, 0], fov: 46, mood: "fun", sfx: [["pop", 0.1]] },
  huge: { from: [[-3.2, 1.6, 6], [-2.2, 1.7, 5]], look: [[0, 6.5, -30], [0, 8.2, -30]], fov: 60, mood: "scary", sfx: [["rumble", 0.1], ["low", 0.2, 0.7]] },
  many: { from: [[-3.4, 5.4, 9], [-2.2, 5.0, 7.5]], look: [0, 1.2, -6], fov: 58, mood: "fun" },
  fly: { from: [[-4.2, 88, 13], [-2.8, 88.5, 11.6]], look: [0, 88.6, 0], fov: 48, mood: "rush", sfx: [["wind", 0], ["whoosh", 0.1]] },
  tiny: { mood: "hush" }, empty: { from: [[1.5, 19, 22], [1, 13, 15]], look: [0, 4, -40], fov: 58, mood: "hush", sfx: [["wind", 0]] },
  sea: { from: [[5, 3.2, 84.5], [4, 3.3, 86]], look: [0, 2.2, 76], fov: 52, mood: "calm", sfx: [["sea", 0], ["wave", 0.3, 0.5]] },
  poster: { mood: "fun" },
};
export const VIEWS = Object.keys(VIEW);
const FX = { grow: ["inflate", 0.15], shrink: ["powerdown", 0.15], shout: ["roar", 0.2], sneeze: ["sneeze", 0.2], shake: ["rumble", 0.05], pop: ["pop", 0.2], boom: ["crash", 0.15], sleep: ["snore", 0.3] };
export const SHOTS = S.shots.map((s, i) => {
  const v = VIEW[s.view] || VIEW.street, m = (i * 5 + (S.seed || 1)) % 2 ? -1 : 1, one = s.who?.[0]?.split(":")[0] || "boby", k = s.view == "skyline" ? Math.max(s.size, s.titan || 0) : scaleOf(one, s), two = s.who?.length || 1, big = k > 3, zb = big ? zOf(k) : 0, q = P[one] || P.boby, h = HEAD(q) * k;
  let { from, look, fov } = v; const f = (p) => (Array.isArray(p[0]) ? p.map(([x, y, z]) => [x * m, y, z]) : [p[0] * m, p[1], p[2]]);
  if (s.view == "close" || s.view == "poster") { const a = s.view == "poster" ? 0.8 : 1; from = [[-0.62 * k, h + 0.16 * k, zb + 2.55 * k * a], [-0.45 * k, h + 0.12 * k, zb + 2.35 * k * a]]; look = [0, h - 0.06 * k, zb]; fov = 44; }
  if (s.view == "many" && s.tmove == "float") { from = [[-1.6 * m, 1.5, 8.6], [-1.0 * m, 1.5, 7.8]]; look = [[0, 2.6, -4], [0, 5.4, -4]]; fov = 62; }
  if (s.view == "poster" && s.thing) { from = [[0.4, 1.1, 3.9], [0.4, 1.1, 3.9]]; look = [0, 0.9, 0]; fov = 44; }
  if (s.view == "hero") { const d = 3.35 * k; from = [[3.4 / 7 * k, 1.5, zb + d], [3.4 / 7 * k, 1.7, zb + d + 1.2]]; look = [[0, 0.9 * k, zb], [0.04 * k, 1.3 * k, zb]]; fov = 58; }
  if (s.view == "skyline") { const w = two > 1 ? 1.35 : 1; from = [[-1.15 * k, 0.5 * k, 24 + 4.3 * k * w], [-0.85 * k, 0.75 * k, 24 + 4.0 * k * w]]; look = [[0, 1.2 * k, 24], [0, 1.36 * k, 24]]; fov = 56; }
  if (s.view == "up") { from = [[0.5, 1.5, -1.0 + 3.2 * 0], [0.4, 1.4, -1.6]]; look = [[0, 1.25 * k, zb], [0, 1.4 * k, zb]]; fov = 66; }
  if (s.view == "pocket") { const u = s.size || BIG, z = zOf(u); from = [[0.63 * u, 1.66 * u, z + 1.32 * u], [0.54 * u, 1.57 * u, z + 1.12 * u]]; look = [0.385 * u, 1.53 * u, z + 0.36 * u]; fov = 42; }
  if (s.view == "listen") { from = [[0.55, 1.95, -7.3], [0.3, 1.9, -8.1]]; look = [0, 1.75, -12]; fov = 47; }
  if (s.view == "around") { from = [[-4.6, 2.6, 6.5], [-3.8, 2.8, 4.8]]; look = [[0, 7.2, -22], [0, 7.5, -22]]; fov = 60; }
  if (s.view == "top") { const u = s.size || BIG, z = zOf(u); from = [[1.2 * u, 3.5 * u, z - 2.0 * u], [1.05 * u, 3.35 * u, z - 1.8 * u]]; look = [-0.75 * u, 0.4 * u, z + 1.8 * u]; fov = 56; }
  if (s.view == "drive" || s.view == "chase") { from = [[-7, 2.1, 5.0], [-6.2, 1.9, 5.4]]; look = [0.4, 1.35, 11.6]; fov = 50; if (s.view == "chase") { from = [[-9, 2.4, 6.6], [-10, 2.7, 6.8]]; look = [[6, 1.8, 11], [4, 1.8, 11]]; fov = 56; } }
  if (s.view == "tiny") { from = [[2.0, 0.13, -2.8], [1.9, 0.115, -2.92]]; look = [1.735, 0.075, -3.4]; fov = 34; }
  if (s.view == "street" && two > 2 && !big) from = from.map(([x, y, z]) => [x, y, z + 1.3]);
  const own = ["drive", "chase", "pocket", "tiny", "top", "listen", "up"].includes(s.view), does = (s.who || []).map((w) => w.split(":")[1]);
  return { ...s, from: own ? from : f(from), look: own ? look : f(look), fov, side: m, mood: s.feel || (s.time == "night" && v.mood == "fun" ? "night" : v.mood), y: s.y || { close: 1600, listen: 1610, street: 1560, crowd: 1540, beach: 1580, thing: 1580, shop: 1560, tiny: 1580, up: 1560, fly: 1540, sea: 1560, drive: 1560 }[s.view] || 1330,
    sfx: [...(v.sfx || []), ...(s.fx && FX[s.fx] ? [FX[s.fx]] : []), ...does.flatMap((d) => ({ shout: [["mega", 0.15, 0.6]], hush: [["zip", 0.3]], whisper: [["psst", 0.2]], cheer: [["cheers", 0, 0.6]] })[d] || []), ...(s.sfx ? s.sfx.split(",").map((q) => [q.split("@")[0], +(q.split("@")[1] || 0.1)]) : [])] };
});
function zOf(k) { return k > 12 ? 24 : -(8 + 2 * k); }
const lerp = (a, b, q) => (Array.isArray(a) ? a.map((x, i) => mix(x, b[i], q)) : a);
let props = [];
export function pose(s, t, u, e, d) {
  const v = s.view, time = s.time || S.time || "day", who = (s.who || []).map((w) => { const [n, a, f] = w.split(":"); return { n, a: a || "stand", f: f || { cheer: "happy", run: "scream", panic: "scream", scared: "nervous", shrug: "dot", hush: "smug", shout: "yell", talk: "grin", hands: "shock", hug: "worried", wave: "happy", point: "proud", up: "happy", hips: "proud", whisper: "calm", lie: "sleep", sit: "calm" }[a] || "calm" }; });
  let focus = [0, 4, -10], area = 30, tr = "go", clear = 14, shake = 0, size = 1, near = 0.3, fog = 620, list = [], move = null;
  for (const q of [...Object.values(P), ...X]) { q.r.visible = false; if (q.r.parent !== sc) sc.add(q.r); q.l.forEach((l) => (l.h.visible = true)); }
  for (const q of [bus, open, limo, heli, boat, pillow, ...cops, ...waves, ...zs, ...Object.values(shops)]) q.visible = false;
  hideProps(); c.hut.visible = true;
  const talk = (n) => s.say == n || (!s.say && who.find((w) => w.n == n)?.a == "talk") || who.find((w) => w.n == n)?.a == "shout";
  const grown = (n, k) => { if (s.fx == "grow" && n == (s.grows || "boby")) return k * mix(0.62, 1, back(0.15, Math.min(1.1, d * 0.7), u)); if (s.fx == "shrink" && n == (s.grows || "boby")) return k * mix(1.7, 1, sm(0.15, Math.min(1.2, d * 0.75), u)); return k; };
  const put = (n, x, y, z, ry, o = {}) => { const q = typeof n == "string" ? P[n] : n, w = typeof n == "string" ? who.find((a) => a.n == n) || { a: "stand", f: "calm" } : o, k = o.k || (typeof n == "string" ? grown(n, scaleOf(n, s)) : N * (q.size || 1)); if (!q) return; q.r.visible = true; q.r.position.set(x, y, z); q.r.rotation.set(0, ry || 0, 0); q.r.scale.setScalar(k); act(q, t + ((q.L * 40) % 3), { u, do: o.a || w.a, face: o.f || w.f, talk: typeof n == "string" && talk(n), nod: o.nod, turn: o.turn, look: o.look, pose: o.pose }); if (q.kind == "wig" && s.fx == "wig") { const g = q.head.userData.wig, a = back(0.4, 0.65, u); g.position.y = 0.62 * a; } return q; };
  const stands = (z, o = {}) => { const k = s.size || BIG; return put("boby", 0, 0, z ?? zOf(k), 0, { ...o, pose: { spread: k > 2 ? 0.34 : 0, ...(o.pose || {}) } }); };
  const sits = (z, o = {}) => { const k = grown("boby", s.size || BIG); return put("boby", 0, -0.62 * k, z, 0, { ...o, pose: { sit: 1, ...(o.pose || {}) } }); };
  const inPocket = (n = "dex") => { const q = P[n]; if (!q) return; const w = who.find((a) => a.n == n) || { a: "stand", f: "calm" }; P.boby.torso.add(q.r); q.r.visible = true; q.r.position.set(0.395, 0.441 + 0.012 * Math.max(0, Math.sin(t * 9)), 0.36); q.r.rotation.set(0, 0.15, 0); q.r.scale.setScalar(0.175); act(q, t, { u, do: w.a, face: w.f, talk: talk(n) }); q.l.forEach((l) => (l.h.visible = false)); };
  const thing = (o) => { if (s.thing && THINGS.includes(s.thing)) list.push([{ thing: s.thing, face: s.tface ?? null, move: s.tmove, count: s.count || 1, size: 1, at: [0, 0], ...o }, 0]); };
  const has = (n) => who.some((w) => w.n == n), small = who.filter((w) => scaleOf(w.n, s) < 3), giants = who.filter((w) => scaleOf(w.n, s) >= 3);
  const row = (l, z0, ry, gap = 1.15) => l.slice(0, 4).forEach((w, i, a) => { const x = (i - (a.length - 1) / 2) * gap; put(w.n, x, 0, z0 - (a.length == 3 && i == 1 ? 0.4 : 0) - (scaleOf(w.n, s) < 0.6 ? -0.5 : 0), ry + (a.length > 1 ? -Math.sign(x) * 0.38 : 0.1) * (ry ? -1 : 1)); });
  const cops_ = (x0, dx, z = [8.2, 11.6]) => cops.forEach((q, i) => { q.visible = true; q.position.set(x0 + i * dx, 0.05 * Math.abs(Math.sin(t * 15 + i)), z[i % 2]); q.rotation.y = -PI / 2; q.userData.siren.forEach(([m, h], j) => { const on = (t * 6 + j * 0.5 + i * 0.3) % 1 < 0.5; m.emissiveIntensity = on ? 6 : 0.4; h.visible = on; }); });

  if (v == "street") { row(small.length ? small : who, 0, 0); if (giants.length && has("boby")) { const k = s.size || BIG; put("boby", 0, 0, -(14 + 4.6 * k), 0, { pose: { spread: 0.34 }, nod: 0.3 }); clear = 16 + 5 * k; } else if (!small.length) stands(); thing({ size: s.tsize || 1.1, at: [small.length > 1 ? 0 : 1.15, small.length > 1 ? 1.0 : 0.3] }); focus = [0, 1, 0]; area = giants.length ? 26 : 9; near = 0.1; clear = Math.max(clear, 10); }
  if (v == "poster" && s.thing) { thing({ size: s.tsize || 1.9, at: [0, 0], turn: 0.1 * s.side, move: s.tmove || "still" }); area = 8; focus = [0, 1, 0]; near = 0.1; clear = 14; } else
  if (v == "close" || v == "poster") { const n = who[0]?.n || "boby", k = scaleOf(n, s), z = k > 3 ? zOf(k) : 0; if (n == "boby" && k > 3) { stands(z); if (has("dex")) inPocket(); } else put(n, 0, 0, z, 0.1); if (who[1] && who[1].n != "dex") put(who[1].n, -1.2 * s.side * k, 0, z - 1.0 * k, 0.4 * s.side); area = Math.max(6, 3 * k); focus = [0, 1.5 * k, z]; near = 0.1; clear = k > 3 ? -z + 8 : 9; if (s.thing) thing({ size: (s.tsize || 0.9) * k, at: [0.85 * k * s.side, z + 0.2 * k], y: 1.0 * k }); }
  if (v == "hero") { const other = who[0] && who[0].n != "boby" && scaleOf(who[0].n, s) > 3 ? who[0].n : 0, k = other ? scaleOf(other, s) : s.size || BIG; if (other) put(other, 0, 0, zOf(k), 0, { pose: { spread: 0.34 } }); else stands(); if (P.dex && !other) inPocket(); const z = zOf(k); small.filter((w) => w.n != "dex").forEach((w, i) => put(w.n, (i ? -1.6 : 1.7), 0, z + 2.2 * k, PI + (i ? -0.4 : 0.4))); thing({ size: s.tsize || k * 0.5, at: [-0.95 * k, z + 0.6 * k] }); area = 3.4 * k; focus = [0, k, z]; clear = -z + 2.4 * k; }
  if (v == "skyline") { const k = grown("boby", s.size || 26); if (who[0] && who[0].n != "boby") { put(who[0].n, 0, 0, 24, 0, { k: scaleOf(who[0].n, s) > 3 ? undefined : 26 }); } else stands(24); if (who[1] && giants.length > 1) { P.boby.r.position.x = -0.8 * k; put(giants[1].n, 0.9 * k, giants[1].n == "titan" ? -0.2 * k : 0, 22, -0.5, { k: s[giants[1].n] || k }); P.boby.r.rotation.y = 0.5; } area = 2.3 * k; focus = [0, 1.3 * k, 24]; near = 1; size = 3; fog = 620 + 8 * k; thing({ size: s.tsize || k * 0.6, at: [1.2 * k, 26] }); }
  if (v == "up") { const k = s.size || BIG; stands(undefined, { nod: 0.45 }); if (has("dex")) inPocket(); small.filter((w) => w.n != "dex").slice(0, 2).forEach((w, i) => put(w.n, i ? -1.0 : 0.95, 0, -4.4 - i * 0.3, PI, { nod: -0.3 })); area = 26; focus = [0, k, -16]; near = 0.1; clear = 80; }
  if (v == "pocket") { stands(undefined, { nod: 0.3 }); inPocket(who.find((w) => w.n != "boby")?.n || "dex"); area = 2.2 * (s.size || BIG); focus = [2, 10, zOf(s.size || BIG) + 3]; clear = 60; }
  if (v == "listen") { const k = s.size || BIG; sits(-(5 * k - 1), { nod: 0.4, pose: { sit: 1, la: 0.5, ra: 0.5, le: 0.7, re: 0.7 } }); if (P.dex) inPocket(); const w = who.find((a) => a.n != "boby" && a.n != "dex"); if (w) put(w.n, 0, 0, -12, 0); thing({ size: s.tsize || 0.6, at: [0.8, -11.3] }); area = 10; focus = [0, 1, -12]; near = 0.1; clear = 110; }
  if (v == "around" || v == "crowd") {
    if (v == "around") { sits(-22, { nod: 0.35 }); if (P.dex) inPocket(); clear = 60; area = 22; focus = [0, 4, -14]; } else { area = 11; focus = [0, 1, 0]; clear = 12; near = 0.1; }
    const mine = who.filter((w) => scaleOf(w.n, s) < 3 && !(v == "around" && w.n == "dex")), does = { a: s.do || mine[0]?.a || "stand", f: s.face || mine[0]?.f || "calm" };
    const all = [...mine.map((w) => [w.n, w]), ...X.map((q, i) => [q, { a: i % 3 == 1 ? "stand" : does.a, f: i % 3 == 1 && !s.face ? "shock" : does.f }])].slice(0, 11);
    all.forEach(([q, w], i) => { if (v == "around") { const a = -1.2 + (i % 6) * 0.48, r = i < 6 ? 5 : 7.4; put(q, Math.sin(a) * r * 0.82, 0, -12.6 + Math.cos(a) * r * 0.95, PI + a * 0.7, { ...w, nod: -0.3 }); } else { const r = i < 4 ? 0 : i < 8 ? 1 : 2, n = [4, 4, 3][r], j = i - [0, 4, 8][r]; put(q, (j - (n - 1) / 2) * 1.12 + (r % 2 ? 0.4 : 0), 0, 1.0 - r * 1.25, -(j - 1.5) * 0.1, w); } }); if (v == "crowd") thing({ size: s.tsize || 1, at: [0, 2.2] });
  }
  if (v == "run") { tr = "panic"; const all = [...small.map((w) => w.n), ...X].slice(0, 9); all.forEach((q, i) => put(q, [-0.9, 1.0, -2.6, 2.7, -4.2, 4.4, 0.1, -1.8, 2.0][i], 0, -6 - ((i * 3.7) % 7) + u * 4.6, 0, { a: i % 2 ? "run" : "panic", f: i % 3 ? "scream" : "cry" })); c.TRAFFIC.slice(0, 16); clear = 16; if (has("boby") && (s.size || BIG) > 3) { const k = s.size || BIG; put("boby", 0, 0, -(12 + 3 * k), 0, { pose: { spread: 0.3 } }); clear = 14 + 4 * k; } else if (s.thing) thing({ size: s.tsize || 12, at: [0, -34], move: s.tmove || "shake" }); focus = [0, 2, -6]; area = 18; near = 0.1; }
  if (v == "beach") { row(small.length ? small : who, 39, PI); if (has("boby") && (s.size || BIG) > 3) put("boby", 3.5 * -s.side, -0.62 * (s.size || BIG), 76, PI, { pose: { sit: 1 } }); thing({ size: s.tsize || 0.7, at: [0.1, 37.9] }); focus = [0, 1, 40]; area = 16; near = 0.1; }
  if (v == "sleep") { const w = who[0] || { n: "boby", f: "sleep" }; put("boby", 0, 1.9, 58, 0, { a: "lie", f: w.f == "calm" ? "sleep" : w.f }); P.boby.r.rotation.set(-PI / 2, 0, 0); pillow.visible = true; zs.forEach((q, i) => { const a = (t * 0.45 + i / 4) % 1; q.visible = P.boby.r.visible && (w.f == "sleep" || w.f == "calm"); q.position.set(3 + 4 * a, 6 + 8 * a, 42); q.scale.setScalar(1.6 + 2 * a); q.material.opacity = Math.sin(a * PI); }); who.slice(1, 3).forEach((o, i) => put(o.n, -8.5 - i, 0, 50 - i * 1.4, 1.4)); focus = [0, 0, 48]; area = 26; }
  if (v == "drive" || v == "chase") {
    const go = 48 - 15 * u; open.visible = true; open.position.set(go, 0.03 * Math.sin(t * 21), 11.6); open.rotation.y = -PI / 2; const seat = (w, z, k = 0.74) => { if (!w) return; const q = put(w.n, go - 0.15, 0.32, 11.6 + z, -PI / 2, { k, a: w.a == "stand" ? "sit" : w.a, f: w.f }); q.l.forEach((l) => (l.h.visible = false)); }; seat(who[0], 0.42, who[0]?.n == "boby" ? Math.min(1.0, s.size || 1) : 0.74); seat(who[1], -0.42);
    tr = "none"; if (v == "chase") cops_(go + 9.5 + 0.8 * Math.sin(t), 6.2); move = go; focus = [go, 1, 11]; area = 22; near = 0.1; shake = 0.12;
  }
  if (v == "bus") { stands(-22, { nod: 0.4 }); if (P.dex) inPocket(); bus.visible = true; bus.position.set(0, 0.03 * Math.sin(t * 20), mix(-48, 0, u / d)); area = 26; focus = [0, 6, -18]; clear = 70; }
  if (v == "shop") { const g = shops[s.sign]; if (g) { g.visible = true; g.position.set(0, 0, -0.4); } const l = small.length ? small : who; if (l[0]) put(l[0].n, 0, scaleOf(l[0].n, s) < 0.6 ? 0.75 : 0.4, -1.0, 0.05); l.slice(1, 4).forEach((w, i) => put(w.n, [1.25, -1.35, 2.3][i], 0, 1.5, PI + [0.5, -0.5, 0.7][i])); if (has("boby") && giants.length) { put("boby", 0, 0, -26, 0, { nod: 0.3, pose: { spread: 0.34 } }); clear = 60; } thing({ size: s.tsize || 0.6, at: [l.length > 1 ? -0.9 : 1.1, -0.35], y: 1.08 }); focus = [0, 1.5, 0]; area = 10; near = 0.1; clear = Math.max(clear, 14); }
  if (v == "thing") { thing({ size: s.tsize || 1.15, at: [0, 0] }); small.slice(0, 2).forEach((w, i) => put(w.n, (i ? 1.15 : -1.1) * s.side, 0, -1.1, (i ? -0.5 : 0.5) * s.side)); if (has("boby") && giants.length) { sits(-74, { nod: 0.3 }); clear = 130; } focus = [0, 1, 0]; area = 8; near = 0.1; clear = Math.max(clear, 12); }
  if (v == "huge") { const up = s.fx == "grow" ? sm(0.1, d * 0.7, u) : 1; thing({ size: s.tsize || 13, at: [0, -32], y: mix(-13, 0, up) }); small.slice(0, 3).forEach((w, i) => put(w.n, [-0.9, -2.0, -0.1][i] * s.side, 0, -1.2, PI, { nod: -0.3 })); if (has("boby") && giants.length) put("boby", -6.5 * s.side, 0, -22, PI, {}); area = 30; focus = [0, 5, -24]; clear = 70; near = 0.1; shake = s.fx == "grow" ? 0.5 * (1 - up * 0.7) : 0.08; }
  if (v == "many") { const n = s.count || 30; list.push([{ thing: s.thing || "duck", face: s.tface ?? null, move: s.tmove || "bounce", count: n, as: "crowd", size: s.tsize || 1.5, at: [0, s.tmove == "float" ? -4 : 0], y: s.tmove == "float" ? mix(0.6, 6.5, sm(0, d * 1.1, u)) : 0 }, 0]); small.slice(0, 2).forEach((w, i) => put(w.n, (i ? 0.8 : -0.4) * s.side, 0, 2.6, PI - 0.2 * s.side, {})); if (has("boby") && giants.length) { stands(-72, { nod: 0.3 }); clear = 130; } focus = [0, 1, -3]; area = 16; near = 0.1; clear = Math.max(clear, 24); if (s.tmove == "float") tr = "none"; }
  if (v == "fly") { const w = who[0] || { n: "boby" }, k = Math.min(1.6, scaleOf(w.n, s)); const q = put(w.n, 0, 86.8 + 0.5 * Math.sin(t * 2), 0, 0.2, { k: 1.6 * Math.max(0.6, k), a: w.a }); q.r.rotation.z = 0.25 * Math.sin(t * 1.7); if (who[1]) { const p = put(who[1].n, 2.6 * s.side, 87.6 + 0.4 * Math.sin(t * 2 + 1), -1.5, -0.4 * s.side, { k: 1.3 }); p.r.rotation.z = -0.3 * Math.sin(t * 2.1); } thing({ size: s.tsize || 1.6, at: [-2.4 * s.side, 0], y: 88, move: "float" }); focus = [0, 88, 0]; area = 10; }
  if (v == "tiny") { const w = who[0] || { n: "boby" }; put(w.n, 1.7, 0, -3.4, 0, { k: w.n == "boby" ? 0.052 : 0.06 }); if (who[1]) put(who[1].n, 1.81, 0, -3.42, -0.4, { k: 0.05 }); else thing({ size: s.tsize || 0.08, at: [1.8, -3.42] }); focus = [1.7, 0, -3.4]; area = 1.6; near = 0.02; size = 0.05; tr = "none"; }
  if (v == "empty") tr = "none";
  if (v == "sea") { boat.visible = true; boat.position.set(0, 0.45 + 0.12 * Math.sin(t * 2), 76); boat.rotation.set(0.03 * Math.sin(t * 2.2), 0.5 * s.side, 0.04 * Math.sin(t * 1.7)); small.slice(0, 3).forEach((w, i) => put(w.n, [0, -0.9, 0.9][i] * 0.8, 1.35 + 0.12 * Math.sin(t * 2), 76 - 0.2 * i, 0.25 * s.side)); if (has("boby") && (s.size || BIG) > 3) put("boby", -6 * s.side, -1.05 * (s.size || BIG), 66, 0.3 * s.side); thing({ size: s.tsize || 2.6, at: [-2.7 * s.side, 78], y: -0.7, move: s.tmove || "float" }); focus = [0, 0, 76]; area = 18; near = 0.1; }
  if (v == "top") { stands(undefined, {}); P.boby.r.visible = true; const u0 = s.size || BIG, z = zOf(u0) + 1.75 * u0; small.slice(0, 4).forEach((w, i) => put(w.n, [-5.2, -6.6, -4.0, -5.8][i], 0, z + [2, 2.6, 2.9, 4][i], PI - 0.5, { nod: -0.5 })); area = 3 * u0; focus = [0, 0.5 * u0, z]; clear = 70; }
  if (s.fx == "shout" || s.fx == "sneeze") { const n = who[0]?.n || "boby", q = P[n], k = q.r.scale.x, p = q.r.position; waves.forEach((m, i) => { const a = (t * 1.4 + i / 4) % 1; m.visible = u > 0.15; m.position.set(p.x, p.y + (HEAD(q) - 0.12) * k, p.z + (0.5 + a * 1.4) * k); m.scale.setScalar((0.2 + a) * k); m.material.opacity = 0.7 * (1 - a); }); shake = Math.max(shake, 0.5); size = Math.max(size, k / 7); }
  if (s.fx == "shake" || s.fx == "boom") shake = Math.max(shake, 0.9 * (s.fx == "boom" ? Math.max(0, 1 - u) : 1));
  showProps(list.map((l) => l[0]), t, u, 0, 1, () => 0);
  c.light(time, focus, area); sc.fog.far = fog; c.live(t); c.traffic(t, tr, clear);
  const at2 = (p) => { const q = Array.isArray(p[0]) ? lerp(p[0], p[1], e) : p; return [q[0] + move, q[1], q[2]]; };
  return { ...(move != null ? { from: at2(s.from), look: at2(s.look) } : {}), shake, size, near, edge: v == "tiny" ? 0.35 : 0.2 };
}
export const before = (cam, look) => c.facing(cam, look);
