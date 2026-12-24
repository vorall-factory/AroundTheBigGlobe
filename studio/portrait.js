// Boby's profile picture: his big face, his chains, the beach at sunset behind him. A circle must still show all of it.
import { T, sc, cam, gl, W, H, M, cv, at } from "./core.js";
import { smooth } from "./smooth.js";
import { person, CAST, act } from "./people.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
sc.environment = new T.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture; sc.environmentIntensity = 0.5;
const S = window.LOOK || {};
const back = new T.Mesh(new T.PlaneGeometry(3.75, 3.75), new T.MeshBasicMaterial({ toneMapped: false, map: cv(1200, 1200, (g) => {
  const q = g.createLinearGradient(0, 0, 0, 1200); (S.sky || ["#1a9af5", "#38c8ff", "#8ff0ff"]).forEach((c, i, a) => q.addColorStop(i / (a.length - 1), c)); g.fillStyle = q; g.fillRect(0, 0, 1200, 1200);
  g.save(); g.translate(600, 600); g.fillStyle = S.ray || "rgba(255,255,255,.22)"; for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -1000); g.lineTo(90, -1000); g.fill(); } g.restore();
  g.fillStyle = S.sun || "#ffe23a"; g.beginPath(); g.arc(600, 600, 430, 0, 7); g.fill();
  const palm = (x, y, k, r) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); g.fillStyle = g.strokeStyle = S.palm || "#0f7a4a"; g.lineWidth = 26; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(34, -200, 6, -400); g.stroke(); for (let i = 0; i < 8; i++) { g.save(); g.translate(6, -400); g.rotate(-Math.PI * 1.02 + i * 0.46); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(120, -80, 250, 30); g.quadraticCurveTo(116, -18, 0, 0); g.fill(); g.restore(); } g.restore(); };
  palm(215, 1010, 1.25, -0.12); palm(985, 1010, 1.25, 0.12);
}) })); at(back, 0, S.by ?? 2.07, -2.6, sc);
const sun = new T.DirectionalLight(0xfff0d8, 2.6), fill = new T.DirectionalLight(0xffffff, 0.6), rim = new T.DirectionalLight(S.rim || 0x5ae8ff, 3.5); sun.position.set(-3, 5, 6); fill.position.set(3, 2, 6); rim.position.set(3, 4, -4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 3.5, bottom: -0.5 }); sun.shadow.normalBias = 0.02; sun.target.position.y = 1.8; sc.add(sun, sun.target, fill, rim, new T.HemisphereLight(0xe8f4ff, 0xffc8a0, 0.75));
const B = person(sc, CAST.boby); B.r.visible = true;
window.draw = () => { act(B, 1.0, { face: S.face || "grin", do: "stand", turn: S.turn ?? -0.16, tilt: S.tilt ?? -0.05, look: [0.12, 0], pose: { lo: 0.3, ro: 0.3 } }); B.r.rotation.y = 0.1;
  cam.fov = 30; cam.aspect = 1; const y = S.y ?? 2.07; cam.position.set(0.12, y + 0.06, S.z ?? 4.0); cam.lookAt(0, y, 0); cam.updateProjectionMatrix(); gl.setViewport(0, (H - W) / 2, W, W); gl.render(sc, cam); gl.setViewport(0, 0, W, H); smooth(); const c = document.createElement("canvas"); c.width = c.height = W; c.getContext("2d").drawImage(gl.domElement, 0, (H - W) / 2, W, W, 0, 0, W, W); return c.toDataURL("image/png"); };
window.ready = 1;
