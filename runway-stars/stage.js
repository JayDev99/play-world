// The two places in the game (dressing room and runway), how models move, and the little pictures.
/* ---------- the renderer ---------- */
const $ = id => document.getElementById(id);
const cv = $('cv');
let renderer;
try { renderer = new T.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'high-performance'}); }
catch (e) { $('note').hidden = false; $('note').textContent = 'This device can\'t show the 3D models. Try another phone, tablet or computer.'; throw e; }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.autoClear = true;
let viewW = 0, viewH = 0;
function studioLight() {
  // Soft lamps for shiny fabric and gold to reflect.
  const e = new T.Scene(); e.background = new T.Color('#aaa4b4');
  for (const [c, k, x, y, z, s] of [['#ffffff', 4, 3, 5, 4, 1.8], ['#ffe3ef', 3, -5, 2, 3, 1.4], ['#dff3ff', 2.5, 0, 3, -6, 1.6]]) { const m = new T.Mesh(new T.SphereGeometry(s, 16, 12), new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(k)})); m.position.set(x, y, z); e.add(m); }
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(e, .04).texture; g.dispose(); return t;
}
const ENV = studioLight();
function newScene(bg, sun = 1.45, hemi = .8) {
  const s = new T.Scene(); s.background = new T.Color(bg); s.environment = ENV;
  const h = new T.HemisphereLight('#ffffff', '#ffd9c8', hemi), d = new T.DirectionalLight('#fff6ea', sun);
  d.position.set(3, 7, 6.5); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); d.shadow.bias = -.0006; d.shadow.normalBias = .035;
  Object.assign(d.shadow.camera, {left: -3.4, right: 3.4, top: 4.4, bottom: -2.6, near: 1, far: 22}); s.add(h, d, d.target); s.userData = {hemi: h, sun: d}; return s;
}
const still = o => { o.traverse(x => { if (x.isMesh) x.castShadow = false; }); return o; };

/* ---------- the dressing room ---------- */
const room = newScene('#8fd8d2');
{
  const g = still(group(room)), wall = solid('#8fd8d2'), cream = solid('#fff3e2'), gold = solid(GOLD, 'metal'), coral = solid('#ff7f6b');
  put(g, mesh(new T.CircleGeometry(14, 48), solid('#f6c9a4')), 0, -.12, 0, -Math.PI / 2);
  put(g, mesh(new T.PlaneGeometry(40, 14), wall), 0, 6, -4);
  for (let i = -9; i <= 9; i++) put(g, box(.04, 12, .03, solid('#7fcac4'), .005), i * 1.3, 6, -3.97);
  put(g, cyl(1.5, 1.6, .12, cream, 56), 0, -.06, 0); put(g, ring(1.52, .035, gold), 0, -.005, 0, Math.PI / 2);
  const rug = put(g, cyl(2.7, 2.7, .02, coral, 56), 0, -.11, 0); rug.receiveShadow = true;
  // A tall arched mirror with bulbs
  const arch = (w, h, m, d) => { const s = new T.Shape(); s.moveTo(-w, 0); s.lineTo(-w, h); s.absarc(0, h, w, Math.PI, 0, true); s.lineTo(w, 0); return mesh(new T.ExtrudeGeometry(s, {depth: d, bevelEnabled: false, curveSegments: 30}), m); };
  put(g, arch(1.75, 3, cream, .16), 0, -.1, -3.9); put(g, arch(1.5, 3, new T.MeshStandardMaterial({color: '#c9f0f4', roughness: .3, metalness: .15}), .02), 0, 0, -3.73);
  for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; put(g, ball(.075, new T.MeshBasicMaterial({color: '#fff6c9'})), Math.cos(a) * 1.63, 2.9 + Math.sin(a) * 1.63, -3.7); }
  // Racks of clothes on both sides
  for (const s of [-1, 1]) {
    const r = group(g, s * 3.5, -.1, -2.6, 0, -s * .35); put(r, cyl(.04, .04, 2.9, gold), 0, 2.6, 0, 0, 0, Math.PI / 2);
    for (const x of [-1.4, 1.4]) put(r, cyl(.04, .04, 2.6, gold), x, 1.3, 0);
    for (let i = 0; i < 9; i++) { const c = COLORS[[13, 9, 23, 8, 16, 21, 11, 14, 26][(i + (s > 0 ? 4 : 0)) % 9]], h = group(r, -1.15 + i * .29, 2.5, 0, 0, 1.25); put(h, turn([[0, .06], [-.08, .2], [-.4, .17], [-.9 - (i % 3) * .3, .34]], fabric(c, '#fff', ['plain', 'dots', 'plain', 'stripes', 'hearts'][i % 5]), {folds: 7, amp: .08, zs: .4})); }
    const shelf = put(g, box(2.4, .1, .6, cream), s * 5.6, 2, -3.5); shelf.castShadow = false;
  }
  still(g); g.traverse(o => { o.matrixAutoUpdate = false; o.updateMatrix(); });
}

/* ---------- the runway ---------- */
const FLOORS = {classic: ['#efe2ec', '#ffffff', 'plain', 'shiny', 0], pink: ['#ff8fc0', '#ffffff', 'hearts', 'glitter', 60], check: ['#ffffff', '#25212e', 'checks', 'shiny', 150], rainbow: ['#ffffff', '#ffffff', 'rainbow', 'shiny', 300], galaxy: ['#33259c', '#ff7fd0', 'galaxy', 'glitter', 500], gold: ['#ffc53d', '#ffffff', 'stars', 'metal', 800]};
const show = newScene('#5a1a4c', 1.35, .62), stageG = group(show), crowdG = group(show), RY = .5; // RY: how high the runway is
let crowd = null, beams = [];
const sprites = {};
function motifMat(kind, color) { const k = kind + color; return sprites[k] = sprites[k] || new T.SpriteMaterial({map: texture(canvas(64, 64, c => { c.fillStyle = color; shape(c, kind, 32, 32, kind === 'dot' ? 24 : 28); })), transparent: true, depthWrite: false}); }
function setStage(th, floorId) {
  stageG.traverse(o => { if (o.geometry && !Object.values(cutGeo).includes(o.geometry)) o.geometry.dispose(); }); stageG.clear(); beams = [];
  const [wall, light, floor] = th.stage, dark = shade(wall, -.55), F = FLOORS[floorId], lit = new T.MeshBasicMaterial({color: light}), gold = solid(GOLD, 'metal');
  show.background.set(dark); show.fog = new T.Fog(dark, 16, 34);
  const g = stageG;
  put(g, mesh(new T.PlaneGeometry(60, 60), solid(shade(wall, -.68))), 0, 0, 0, -Math.PI / 2);
  const m = fabric(F[0], F[1], F[2], F[3]), top = mesh(sheet(8, 40, (u, t) => [(u - .5) * 2.6, 0, (t - .5) * 16]), m); top.geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = v * .42; }); put(g, top, 0, RY + .001, -3);
  put(g, box(2.7, RY - .02, 16.1, solid(shade(wall, -.25)), .02), 0, RY / 2 - .01, -3);
  for (const s of [-1, 1]) { put(g, box(.06, .06, 16.1, lit, .02), s * 1.36, RY, -3); for (let i = 0; i < 17; i++) put(g, ball(.06, lit), s * 1.36, RY + .06, -10.5 + i * .97); }
  put(g, box(2.76, .06, .06, lit, .02), 0, RY, 5.03);
  // Backdrop: curtain, big arch and the theme's shape, shining
  put(g, mesh(sheet(150, 2, (u, t) => [(u - .5) * 26, 9 - t * 9, Math.cos(u * 150) * .22]), solid(wall, 'shiny')), 0, 0, -11.6);
  put(g, box(9, RY, 2.4, solid(shade(wall, -.25)), .02), 0, RY / 2, -10.4);
  const ringBig = put(g, ring(2.7, .16, gold), 0, 3.3, -11); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; put(ringBig, ball(.1, lit), Math.cos(a) * 2.7, Math.sin(a) * 2.7, .16); }
  put(g, cyl(2.6, 2.6, .06, solid(shade(wall, .22)), 60), 0, 3.3, -11.05, Math.PI / 2);
  for (let i = 0; i < 40; i++) { const s = new T.Sprite(motifMat(th.motif, i % 3 ? light : '#ffffff')), a = i * 2.4, r = 3.6 + (i * .618 % 1) * 6.5; s.position.set(Math.cos(a) * r, 3.4 + Math.sin(a) * r * .55, -10.9 + (i % 5) * .3); s.scale.setScalar(.35 + (i % 4) * .16); g.add(s); s.userData.bob = i; }
  if (['heart', 'star', 'flower'].includes(th.motif)) put(g, cut(th.motif, 1.5, solid(light, 'shiny'), .3), 0, 3.4, -10.85);
  else { const s = new T.Sprite(motifMat(th.motif, light)); s.scale.setScalar(3.4); s.position.set(0, 3.4, -10.7); g.add(s); }
  // Light beams
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const b = put(g, new T.Mesh(new T.ConeGeometry(1.2, 11, 24, 1, true).translate(0, -5.5, 0), new T.MeshBasicMaterial({color: light, transparent: true, opacity: .1, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending})), s * (3.4 + i * 1.6), 10, -7 + i * 4); beams.push([b, s, i]); }
  still(g); top.receiveShadow = true;
  if (!crowd) {
    // The audience: a row of round heads either side that bounce and cheer
    const n = 84, face = texture(canvas(256, 128, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 128); c.fillStyle = c.strokeStyle = '#2b1538'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(64 + s * 15, 62, 5, 7, 0, 0, TAU); c.fill(); } c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(64, 72, 10, .3, 2.84); c.stroke(); })), head = new T.InstancedMesh(new T.SphereGeometry(.27, 20, 14), new T.MeshStandardMaterial({roughness: .8, map: face}), n), body = new T.InstancedMesh(new T.SphereGeometry(.38, 14, 10).scale(1, 1.25, .8), new T.MeshStandardMaterial({roughness: .8}), n), hair = new T.InstancedMesh(new T.SphereGeometry(.3, 14, 10, 0, TAU, 0, 1.7), new T.MeshStandardMaterial({roughness: .8}), n), seats = [], c = new T.Color();
    for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, row = (i >> 1) % 3, k = i / 6 | 0; seats.push([s * (2.25 + row * .85 + Math.random() * .12), .1 + row * .24, 4.4 - k * .95 + (row % 2) * .45, Math.random() * 6, -s]); head.setColorAt(i, c.set(SKINS[i * 7 % 10])); body.setColorAt(i, c.set(COLORS[i * 11 % 28])); hair.setColorAt(i, c.set(HAIRS[i * 5 % 20])); }
    crowd = {head, body, hair, seats, joy: 0}; crowdG.add(head, body, hair); for (const o of [head, body, hair]) o.frustumCulled = false;
  }
}
const tmpM = new T.Matrix4(), tmpQ = new T.Quaternion(), tmpE = new T.Euler(), tmpP = new T.Vector3(), one = new T.Vector3(1, 1, 1);
function moveCrowd(t) {
  if (!crowd) return;
  crowd.seats.forEach(([x, y, z, r, f], i) => {
    const b = Math.abs(Math.sin(t * (3 + crowd.joy * 5) + r)) * (.05 + crowd.joy * .28); tmpE.set(0, f * .75 + Math.sin(t * .8 + r) * .15, 0); tmpQ.setFromEuler(tmpE);
    crowd.body.setMatrixAt(i, tmpM.compose(tmpP.set(x, y + .5 + b, z), tmpQ, one)); crowd.head.setMatrixAt(i, tmpM.compose(tmpP.set(x, y + 1.15 + b * 1.15, z), tmpQ, one)); tmpE.x = -.6; tmpQ.setFromEuler(tmpE); crowd.hair.setMatrixAt(i, tmpM.compose(tmpP.set(x, y + 1.19 + b * 1.15, z), tmpQ, one));
  });
  for (const o of [crowd.head, crowd.body, crowd.hair]) o.instanceMatrix.needsUpdate = true;
  beams.forEach(([b, s, i]) => { b.rotation.z = -s * (.32 + Math.sin(t * .9 + i * 2) * .22); b.rotation.x = Math.sin(t * .7 + i + s) * .2; });
  stageG.children.forEach(o => { if (o.userData.bob !== undefined) o.position.y += Math.sin(t * 1.4 + o.userData.bob) * .0025; });
}

/* ---------- how models move ----------
   Arms: [forward/back, out to the side, elbow forward, elbow sideways]. Legs: [forward/back, out, knee]. Left side first. */
const POSES = {
  stand: {a: [[0, .16, -.15, 0], [0, .16, -.15, 0]]},
  hips: {n: 'Hands on hips', a: [[.15, .8, -.1, -1.7], [.15, .8, -.1, -1.7]], l: [[0, .1, 0], [-.12, .16, .1]], hip: [.12, .05]},
  wave: {n: 'Wave', a: [[.1, .75, -.1, -1.6], [0, 2.3, 0, .35]], hip: [0, -.05], head: [0, .14], wave: 1},
  star: {n: 'Star jump', a: [[0, 2.35, 0, 0], [0, 2.35, 0, 0]], l: [[0, .38, 0], [0, .38, 0]], hop: 1},
  kiss: {n: 'Blow a kiss', a: [[.1, .7, -.1, -1.5], [-1.0, -.05, -1.95, -.2]], hip: [-.2, .04], head: [.1, -.12], kiss: 1},
  hero: {n: 'Hero', a: [[.1, .85, -.1, -1.75], [-.1, 2.85, 0, .05]], l: [[0, .22, 0], [0, .22, 0]], head: [0, -.08]},
  twirl: {n: 'Twirl', a: [[0, 1.25, -.2, .3], [0, 1.25, -.2, .3]], spin: 1},
  curtsy: {n: 'Curtsy', a: [[0, .85, -.2, -.15], [0, .85, -.2, -.15]], l: [[.45, .05, .7], [-.35, .05, .5]], dip: 1, head: [0, .12]},
  dance: {n: 'Dance', a: [[-.6, .6, -1.3, 0], [-.6, .6, -1.3, 0]], dance: 1},
  think: {n: 'Model pose', a: [[.1, .75, -.1, -1.6], [-.35, 1.9, -.3, 1.9]], l: [[0, .02, 0], [-.3, .12, .55]], hip: [.3, .07], head: [-.12, .1]},
};
const NOW = () => ({a: [[0, .16, -.15, 0], [0, .16, -.15, 0]], l: [[0, 0, 0], [0, 0, 0]], hip: [0, 0], head: [0, 0], y: 0, w: 0, ph: 0, spin: 0});
function animate(P, name, t, dt, walk = 0) {
  const N = P.now = P.now || NOW(), p = POSES[name] || POSES.stand, k = dt >= 1 ? 1 : 1 - Math.exp(-dt * 9), to = (o, i, v) => { o[i] += (v - o[i]) * k; };
  N.w += (walk - N.w) * k; N.ph += dt * 6.2 * (walk ? 1 : 0); const s = Math.sin(N.ph) * N.w, st = P.stride;
  const still = name === 'stand' || walk > 0;
  for (const i of [0, 1]) {
    const sg = i ? 1 : -1; let a = p.a[i], l = (p.l || [[0, .03, 0], [0, .03, 0]])[i];
    if (still && i && P.holdUp) a = [-.25, .5, -1.75, .35];
    if (still && i && P.holdBag) a = [0, .3, -.1, 0];
    if (walk && !(i && (P.holdUp || P.holdBag))) a = [sg * s * .5, .2, -.35, 0];
    if (P.tail) l = [0, 0, 0];
    const dz = p.dance ? Math.sin(t * 7) * .35 * sg : 0, wv = p.wave && i ? Math.sin(t * 9) * .35 : 0;
    to(N.a[i], 0, a[0] + dz); to(N.a[i], 1, a[1]); to(N.a[i], 2, a[2]); to(N.a[i], 3, a[3] + wv);
    const sw = walk ? -sg * Math.sin(N.ph) * .46 * st : 0, bend = walk ? Math.max(0, sg * Math.cos(N.ph)) * .62 * st : 0;
    to(N.l[i], 0, l[0] * st + sw); to(N.l[i], 1, l[1] * (st < .6 ? .3 : 1)); to(N.l[i], 2, l[2] * st + bend);
    P.arm[i].rotation.set(N.a[i][0], 0, sg * N.a[i][1]); P.fore[i].rotation.set(N.a[i][2], 0, sg * N.a[i][3]);
    P.leg[i].rotation.set(N.l[i][0], 0, sg * N.l[i][1]); P.shin[i].rotation.x = N.l[i][2]; P.foot[i].rotation.x = -(N.l[i][0] + N.l[i][2]) * .6;
  }
  const beat = Math.sin(t * 7), hy = (p.hip || [0, 0])[0] + (p.dance ? beat * .3 : 0) + (walk ? Math.sin(N.ph) * .13 : 0), hz = (p.hip || [0, 0])[1] + (walk ? Math.cos(N.ph) * .045 : 0) + (still && !walk ? Math.sin(t * 1.3) * .012 : 0);
  to(N.hip, 0, hy); to(N.hip, 1, hz); to(N.head, 0, (p.head || [0, 0])[0] - hy * .7); to(N.head, 1, (p.head || [0, 0])[1] - hz * .8 + (still ? Math.sin(t * .9) * .03 : 0));
  P.hip.rotation.y = N.hip[0]; P.hip.rotation.z = N.hip[1]; P.head.rotation.set(p.dip ? .15 : 0, N.head[0], N.head[1]);
  const y = (p.hop ? Math.abs(Math.sin(t * 5)) * .28 : 0) + (p.dance ? Math.abs(beat) * .07 : 0) - (p.dip && !P.tail ? .13 * st : 0) + (walk ? Math.abs(Math.cos(N.ph)) * .035 : 0) + (still && !walk ? Math.sin(t * 2) * .006 : 0);
  N.y += (y - N.y) * Math.min(1, k * 2.2); P.up.position.y = P.lift + N.y;
  N.spin = p.spin ? N.spin + dt * 6 : N.spin * (1 - k); if (!p.spin && N.spin > Math.PI) N.spin -= TAU; P.up.rotation.y = N.spin;
  P.skirt.rotation.x = walk ? Math.sin(N.ph * 2) * .03 - .02 : 0; P.skirt.rotation.z = -N.hip[1] * .9; P.skirt.rotation.y = -N.hip[0] * .4;
  for (const f of P.tick) f(t, N.w);
  const bl = (t + P.root.id * .7) % 3.7 < .13; if (bl !== P.shut) { P.shut = bl; blink(P, bl); }
  // Bags hang down and wands stand up whatever the arm does.
  P.root.updateMatrixWorld(true); P.hand[1].getWorldQuaternion(tmpQ).invert(); P.root.getWorldQuaternion(tmpQ2); P.hold.quaternion.copy(tmpQ.multiply(tmpQ2));
}
const tmpQ2 = new T.Quaternion();

/* ---------- little pictures of clothes, drawn by the same renderer a few at a time ---------- */
const thumbS = newScene('#f8e6f1', 1.45, .8), thumbC = new T.OrthographicCamera(-1, 1, 1, -1, .1, 40), thumbs = new Map(), todo = [];
thumbS.userData.sun.castShadow = false;
const PX = 144;
function thumb(slot, id) {
  const key = slot + '/' + id; if (thumbs.has(key)) return thumbs.get(key);
  const c = document.createElement('canvas'); c.width = c.height = PX; thumbs.set(key, c); todo.push([c, slot, id]); return c;
}
const FACES = ['skin', 'eyes', 'mouth', 'paint'];
function shootThumb([c, slot, id]) {
  let P, b = new T.Box3(), ry = -.35;
  if (FACES.includes(slot) || slot === 'hair') {
    P = buildDoll({...newLook(), hair: fresh('hair', slot === 'hair' ? id : 'topbun'), top: {...fresh('top', 'tee'), c: '#ff5fa2'}, bottom: null, [slot]: {...fresh(slot, id)}});
    const y = HIP + 1.22; ry = -.25; if (slot === 'hair') b.set(new T.Vector3(-.75, y - (id === 'mermaid' ? 1.1 : .8), -.5), new T.Vector3(.75, y + .75, .5)); else b.set(new T.Vector3(-.4, y - .46, -.4), new T.Vector3(.4, y + .36, .4));
  } else {
    P = skeleton(); addItem(P, slot, fresh(slot, id));
    if (slot === 'shoes') { ry = -.75; P.foot[0].visible = P.shin[0].visible = false; }
    if (slot === 'jewel' && ['bangles', 'watch', 'gloves', 'longgloves', 'cuffs'].includes(id)) { P.arm[0].visible = false; P.arm[1].rotation.z = .3; }
    if (['hoops', 'drops', 'hearts', 'gems'].includes(id) && slot === 'jewel') P.head.children[0].visible = false;
    if (slot === 'back') ry = ['backpack', 'bow', 'jetpack', 'cattail', 'foxtail', 'train'].includes(id) ? Math.PI - .5 : -.15;
    P.root.rotation.y = ry; P.tick.forEach(f => f(1, 0)); P.root.updateMatrixWorld(true); b = new T.Box3(); P.root.traverseVisible(o => { if (o.isMesh) b.expandByObject(o); });
  }
  P.root.rotation.y = ry; thumbS.add(P.root); snapInto(c, thumbS, b); dropDoll(P);
}
function snapInto(c, scene, b, bg) {
  const size = b.getSize(new T.Vector3()), mid = b.getCenter(new T.Vector3()), asp = c.width / c.height, h = Math.max(size.y, size.x / asp) * .56, dpr = renderer.getPixelRatio();
  Object.assign(thumbC, {left: -h * asp, right: h * asp, top: h, bottom: -h}); thumbC.updateProjectionMatrix(); thumbC.position.set(mid.x, mid.y + 1.6, mid.z + 12); thumbC.lookAt(mid);
  const w = c.width / dpr, hh = c.height / dpr; renderer.setViewport(0, 0, w, hh); renderer.setScissor(0, 0, w, hh); renderer.setScissorTest(true); renderer.render(scene, thumbC); renderer.setScissorTest(false);
  c.getContext('2d').drawImage(cv, 0, cv.height - c.height, c.width, c.height, 0, 0, c.width, c.height); renderer.setViewport(0, 0, viewW, viewH);
}
function someThumbs(ms = 9) { const t = performance.now(); while (todo.length && performance.now() - t < ms) shootThumb(todo.shift()); }

/* ---------- voters: a made-up crowd of animals ---------- */
const VOTERS = [['Biscuit', 'bear', '#c98a4b', '#f7dcb4'], ['Pip', 'bunny', '#f3eef7', '#ffb8d2'], ['Mochi', 'cat', '#ffb45e', '#fff1dc'], ['Rusty', 'fox', '#f2762e', '#ffffff'], ['Bamboo', 'panda', '#ffffff', '#2f2a3a'], ['Lily', 'frog', '#6cc655', '#dff5c9'], ['Leo', 'lion', '#f6b73c', '#fff0cf'], ['Kiki', 'koala', '#9aa6bd', '#ffd3e0'], ['Truffle', 'pig', '#ff9fbd', '#ffd0df'], ['Nibbles', 'mouse', '#b5aec6', '#ffc9da'], ['Waffles', 'dog', '#e4bd8b', '#8b5a33'], ['Hoot', 'owl', '#8a6ad0', '#ffe9b8'], ['Stripes', 'tiger', '#ff9a3c', '#fff3e0'], ['Coco', 'monkey', '#8c5a3a', '#f3cda4'], ['Snowy', 'cat', '#ffffff', '#cfe6ff'], ['Olive', 'frog', '#3fae8a', '#e3f8d8']];
function voterFace([, k, c, b]) {
  const round = (x, r, i) => `<circle cx="${x}" cy="20" r="${r}" fill="${c}"/><circle cx="${100 - x}" cy="20" r="${r}" fill="${c}"/><circle cx="${x}" cy="21" r="${i}" fill="${b}"/><circle cx="${100 - x}" cy="21" r="${i}" fill="${b}"/>`;
  const point = `<path d="M14 42 18 6l28 18zM86 42 82 6 54 24z" fill="${c}"${c === '#ffffff' ? ' stroke="#d9cbe3" stroke-width="2"' : ''}/><path d="m21 32 2-16 14 9zM79 32l-2-16-14 9z" fill="${b}"/>`;
  const ear = {bear: round(24, 16, 9), panda: `<circle cx="23" cy="20" r="15" fill="${b}"/><circle cx="77" cy="20" r="15" fill="${b}"/>`, monkey: `<circle cx="10" cy="52" r="14" fill="${b}"/><circle cx="90" cy="52" r="14" fill="${b}"/>`, mouse: round(20, 22, 14), koala: round(17, 21, 13), tiger: round(24, 15, 8), lion: `<circle cx="50" cy="52" r="48" fill="#c56a1d"/>`, bunny: `<g fill="${c}" stroke="#d9cbe3" stroke-width="2"><ellipse cx="34" cy="18" rx="11" ry="26"/><ellipse cx="66" cy="18" rx="11" ry="26"/></g><g fill="${b}"><ellipse cx="34" cy="20" rx="5" ry="18"/><ellipse cx="66" cy="20" rx="5" ry="18"/></g>`, cat: point, fox: point, owl: `<path d="M16 44 14 8l28 16zM84 44l2-36-28 16z" fill="${c}"/>`, dog: '', pig: `<path d="M16 38 20 10l24 14zM84 38 80 10 56 24z" fill="${c}"/>`, frog: `<circle cx="27" cy="24" r="17" fill="${c}"/><circle cx="73" cy="24" r="17" fill="${c}"/>`}[k];
  const eyeY = k === 'frog' ? 24 : 50, ex = k === 'frog' ? 23 : 18, mask = {panda: `<ellipse cx="31" cy="51" rx="12" ry="14" fill="${b}"/><ellipse cx="69" cy="51" rx="12" ry="14" fill="${b}"/>`, owl: `<circle cx="32" cy="50" r="18" fill="${b}"/><circle cx="68" cy="50" r="18" fill="${b}"/>`, fox: `<path d="M12 60q20-4 38 30Q68 56 88 60 84 95 50 95T12 60" fill="${b}"/>`, dog: `<path d="M16 34Q0 40 6 70q14 4 18-28zM84 34q16 6 10 36-14 4-18-28z" fill="${b}"/>`, monkey: `<path d="M50 38q14-14 28 0 8 16-4 26 6 26-24 26T26 64q-12-10-4-26 14-14 28 0" fill="${b}"/>`, tiger: `<g fill="#7a3b12"><path d="M46 17h8l-4 14zM10 50l14 4-13 5zM90 50l-14 4 13 5zM13 68l13 0-10 7zM87 68l-13 0 10 7z"/></g>`}[k] || '';
  const nose = {pig: `<ellipse cx="50" cy="68" rx="16" ry="11" fill="${b}"/><circle cx="44" cy="68" r="3" fill="#b8476c"/><circle cx="56" cy="68" r="3" fill="#b8476c"/>`, owl: '<path d="M43 60h14l-7 13z" fill="#ff9f2e"/>', koala: '<ellipse cx="50" cy="64" rx="9" ry="13" fill="#2f2a3a"/>', frog: ''}[k] ?? `<ellipse cx="50" cy="70" rx="17" ry="13" fill="${k === 'panda' || k === 'dog' ? '#fff' : b}"/><ellipse cx="50" cy="64" rx="6" ry="4.5" fill="#2f2a3a"/>`;
  return `<svg class="f" viewBox="0 0 100 100" aria-hidden="true">${ear}<ellipse cx="50" cy="56" rx="${k === 'lion' ? 34 : 40}" ry="${k === 'lion' ? 32 : 37}" fill="${c}"${c === '#ffffff' || k === 'bunny' ? ' stroke="#d9cbe3" stroke-width="2"' : ''}/>${mask}<g fill="${k === 'panda' ? '#fff' : '#2f2a3a'}"><circle cx="${50 - ex}" cy="${eyeY}" r="6.5"/><circle cx="${50 + ex}" cy="${eyeY}" r="6.5"/></g><g fill="${k === 'panda' ? '#2f2a3a' : '#fff'}"><circle cx="${52 - ex}" cy="${eyeY - 2}" r="2.2"/><circle cx="${52 + ex}" cy="${eyeY - 2}" r="2.2"/></g>${nose}<path d="${k === 'frog' ? 'M28 62q22 22 44 0' : 'M42 76q8 7 16 0'}" fill="none" stroke="#2f2a3a" stroke-width="3" stroke-linecap="round"/><circle cx="19" cy="68" r="6" fill="#ff6f9166"/><circle cx="81" cy="68" r="6" fill="#ff6f9166"/></svg>`;
}
const STAR = (on = true, cls = '') => `<svg class="star${on ? '' : ' no'} ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.7 7.2.8-5.4 4.9 1.5 7.200L12 18l-6.3 3.6 1.5-7.200L1.8 9.5 9 8.700z"/></svg>`;
