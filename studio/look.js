// pictures of the cast, to look at
import { T, sc, cam, gl, M, at, W, H } from "./core.js";
import { smooth } from "./smooth.js";
import { person, CAST, act, extra } from "./people.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
sc.environment = new T.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture; sc.environmentIntensity = 0.45;
sc.background = new T.Color(0x57c8f0);
const sun = new T.DirectionalLight(0xfff0d0, 3); sun.position.set(-4, 7, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); sun.shadow.normalBias = 0.02; sc.add(sun, new T.HemisphereLight(0xd8efff, 0xd8a878, 1.1));
const f = new T.Mesh(new T.PlaneGeometry(40, 40), M(0xffd98a)); f.rotation.x = -1.57; f.receiveShadow = true; sc.add(f);
const all = Object.fromEntries(Object.entries({ ...CAST, x1: extra(1), x2: extra(2), x3: extra(3), x4: extra(4) }).map(([k, o]) => [k, person(sc, o)]));
window.draw = () => { const { who, face, does, near } = window.SHOW; for (const k in all) all[k].r.visible = false; who.forEach((k, i) => { const q = all[k]; q.r.visible = true; q.r.position.set((i - (who.length - 1) / 2) * 1.5, 0, 0); q.r.rotation.y = 0.28; act(q, 1.0, { face, do: does }); });
  cam.fov = 34; if (near) { cam.position.set(0.5, 1.9, 2.9); cam.lookAt(0, 1.75, 0); } else { cam.position.set(0, 1.5, who.length > 1 ? 8.5 : 5.6); cam.lookAt(0, 1.2, 0); } cam.updateProjectionMatrix(); gl.render(sc, cam); smooth(); return gl.domElement.toDataURL("image/jpeg", 0.92); };
window.ready = 1;
