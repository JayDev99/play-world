// Oodles: the places. The store itself, the shoppers and carts, the till, and the rooms at home.
// One unit is about one metre for a small shopper. North (-z) is the back of the store, the doors are south.
const cv = document.getElementById('cv');
const renderer = new T.WebGLRenderer({canvas: cv, antialias: (devicePixelRatio || 1) < 2, alpha: true, powerPreference: 'high-performance'});
let viewW = innerWidth, viewH = innerHeight;
function lights(s, k = 1) { s.add(new T.HemisphereLight('#ffffff', '#ffd9c0', 2.1 * k)); const d = new T.DirectionalLight('#fff6e6', 2.1 * k); d.position.set(-4, 8, 7); s.add(d); return s; }
const mat4 = (x, y, z, s = 1, ry = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s));
function paintTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
const blobTex = paintTex(64, 64, c => { const g = c.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, '#3b1c5a70'); g.addColorStop(1, '#3b1c5a00'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
const blobMat = new T.MeshBasicMaterial({map: blobTex, transparent: true, depthWrite: false}), blobGeo = new T.PlaneGeometry(1, 1).rotateX(-PI / 2);
function blob(parent, w, d = w, x = 0, z = 0) { const m = new T.Mesh(blobGeo, blobMat); m.scale.set(w, 1, d); m.position.set(x, .02, z); parent.add(m); return m; }
function toss(o) { if (!o) return; o.removeFromParent(); o.traverse(m => { if (m.geometry && m.geometry !== blobGeo) m.geometry.dispose(); }); }

/* ---------- shoppers ---------- */
const SKINS = ['#ffdfc8', '#f5c69f', '#dca177', '#bd7f52', '#9a6240', '#7a4a30', '#573322', '#3f241a'];
const HAIRS = ['#221a1c', '#4a2c20', '#7d4a2a', '#c98a45', '#f3d27c', '#c0442a', '#ff6fae', '#8a4fe6', '#2f9fe8', '#26b8a0'];
const STYLES = ['puffs', 'braids', 'curls', 'long', 'pony', 'short'];
const CARTS = {classic: 'Classic cart', car: 'Race car', unicorn: 'Unicorn', boat: 'Pirate boat'};
// Hair fits a head that is a ball of size .36 at 0,0,0.
const HAIR = {
  cap() { ball('C', .385, 0, .045, -.045, 1.02, 1, 1); [-.2, 0, .2].forEach(x => ball('C', .12, x, .27, .22, 1.15, .7, .9)); },
  puffs() { HAIR.cap(); two(s => { ball('C', .2, s * .33, .32, -.04); ring('T', .1, .035, s * .24, .24, -.03, 0, 0, s * .8); }); },
  braids() { HAIR.cap(); two(s => { for (let i = 0; i < 6; i++) ball('C', .085 - i * .006, s * (.37 + Math.sin(i * .6) * .03), -.04 - i * .115, .02 + i * .01, 1, .85, 1); ball('T', .06, s * .4, -.72, .06); ball('T', .05, s * .37, .06, .05); }); },
  curls() { around(9, (x, z) => ball('C', .19, x * .33, .1, z * .28 - .1)); around(6, (x, z) => ball('C', .19, x * .22, .32, z * .2 - .05)); ball('C', .2, 0, .4, -.05); two(s => ball('C', .14, s * .37, -.08, -.02)); },
  long() { HAIR.cap(); ball('C', .34, 0, -.2, -.16, 1.1, 1.35, .7); two(s => ball('C', .11, s * .35, -.2, .04, .8, 2.6, 1)); },
  pony() { HAIR.cap(); ring('T', .09, .04, 0, .3, -.34, .9); [[.34, -.45, .16], [.2, -.55, .15], [.02, -.58, .13], [-.15, -.55, .1]].forEach(([y, z, r]) => ball('C', r, 0, y, z)); },
  short() { ball('C', .38, 0, .06, -.05, 1.02, .98, 1); around(7, x => ball('C', .1, x * .2, .3, .16)); two(s => ball('C', .09, s * .35, .02, .02, .6, 1.4, 1)); },
};
function buildShopper(k) {
  const g = new T.Group(), P = {g, legs: [], look: k}, mk = (fn, key, c, t, parent, x, y, z, p = 0) => { const m = modelMesh(fn, 'kid-' + key, {c, t, p}); m.position.set(x, y, z); parent.add(m); return m; };
  P.body = new T.Group(); g.add(P.body);
  for (const s of [-1, 1]) P.legs.push(mk(() => { cyl('C', .075, .07, .34, 0, -.17, 0); cyl('#ffffff', .08, .08, .08, 0, -.33, 0); ball('T', .1, 0, -.4, .05, 1, .75, 1.5); }, 'leg', k.skin, k.trim, g, s * .12, .47, 0));
  mk(() => { lathe('C', [[0, 0], [.33, 0], [.28, .16], [.2, .36], [.17, .5], [.1, .56], [0, .56]]); ring('T', .325, .025, 0, .02, 0, PI / 2); flat('T', 'heart', .09, .04, 0, .3, .21, -.25); }, 'top', k.top, k.trim, P.body, 0, .42, 0, k.pat || 0);
  P.arms = mk(() => two(s => { tube('T', [[s * .16, .92, 0], [s * .25, .86, .06], [s * .27, .82, .14]], .07); tube('C', [[s * .27, .82, .14], [s * .27, .84, .3], [s * .24, .94, .46]], .052); ball('C', .07, s * .24, .95, .48); }), 'arms', k.skin, k.top, P.body, 0, 0, 0);
  P.head = new T.Group(); P.head.position.set(0, 1.27, .02); P.body.add(P.head);
  mk(() => { ball('C', .36, 0, 0, 0, 1, .96, .95); two(s => ball('#ffffff', .075, s * .15, -.01, .3, .95, 1.2, .5)); face(0, -.03, .325, 1, ''); two(s => ball('#ff8f8f', .05, s * .23, -.12, .245, 1, .7, .6));  two(s => ball('C', .07, s * .36, -.04, 0, .6, 1, 1)); }, 'head', k.skin, '#fff', P.head, 0, 0, 0);
  mk(HAIR[k.style] || HAIR.puffs, 'hair-' + k.style, k.hair, k.trim, P.head, 0, 0, 0);
  for (const slot of ['hat', 'face', 'back']) {
    const v = k.wear && k.wear[slot] && unpack(k.wear[slot]); if (!v || !GOODS[v.id].wear || GOODS[v.id].wear[0] !== slot) continue;
    const [, w, y, z] = GOODS[v.id].wear, m = goodMesh(v); m.scale.setScalar(w); m.position.set(0, y, z); if (slot === 'back') { m.rotation.y = v.id === 'backpack' ? PI : 0; m.position.y += 1; P.body.add(m); } else P.head.add(m);
  }
  blob(g, 1); return P;
}
function walkShopper(P, t, speed) { const w = Math.min(1, speed / 3), a = Math.sin(t * 11) * .75 * w; P.legs[0].rotation.x = a; P.legs[1].rotation.x = -a; P.body.position.y = Math.abs(Math.sin(t * 11)) * .05 * w; P.body.rotation.z = Math.sin(t * 11) * .035 * w; P.head.rotation.z = Math.sin(t * 1.7) * .05; P.head.rotation.y = Math.sin(t * .8) * .16 * (1 - w); }

const CART = {
  classic(c = 'C') { two(s => { [0, 1, 2].forEach(i => pole(i === 2 ? c : GREY, i === 2 ? .035 : .016, 1.0, s * .38, .55 + i * .2, 0, PI / 2)); for (let i = 0; i < 6; i++) pole(GREY, .014, .42, s * .38, .75, -.48 + i * .19); [-.38, .4].forEach(z => wheel(.1, .08, s * .3, .1, z, 'T')); tube(GREY, [[s * .3, .18, -.4], [s * .34, .55, -.48], [s * .34, .98, -.56]], .025); pole(GREY, .02, .8, s * .3, .2, 0, PI / 2); }); [-.48, .48].forEach(z => { [0, 1, 2].forEach(i => pole(i === 2 ? c : GREY, i === 2 ? .035 : .016, .76, 0, .55 + i * .2, z, 0, 0, PI / 2)); for (let i = 1; i < 4; i++) pole(GREY, .014, .42, -.38 + i * .19, .75, z); }); box('#dfe6f0', .74, .03, .94, 0, .53, 0, .01); pole('T', .045, .74, 0, .98, -.57, 0, 0, PI / 2); },
  car() { box('C', .84, .4, 1.3, 0, .42, .08, .14); box('C', .8, .26, .5, 0, .56, .62, .12); box(INK, .7, .06, .9, 0, .62, -.06, .02); two(s => { box('C', .08, .3, 1, s * .39, .78, -.08, .04); wheel(.2, .14, s * .44, .2, .56, 'T'); wheel(.22, .16, s * .44, .22, -.42, 'T'); ball('#fff3a8', .1, s * .26, .58, .86); }); box('C', .84, .3, .08, 0, .78, .42, .03); box('C', .84, .3, .08, 0, .78, -.56, .03); cyl('#ffffff', .15, .15, .03, 0, .7, .66, .3); flat('T', 'star', .1, .03, 0, .72, .66, -PI / 2 + .3); tube('T', [[-.3, .8, -.58], [-.3, .98, -.62], [.3, .98, -.62], [.3, .8, -.58]], .035); },
  unicorn() { box('C', .84, .4, 1.1, 0, .64, 0, .18); box(INK, .64, .04, .8, 0, .83, 0, .02); two(s => { wheel(.13, .1, s * .3, .13, .36, 'T'); wheel(.13, .1, s * .3, .13, -.36, 'T'); cyl('C', .08, .08, .3, s * .3, .32, .36); cyl('C', .08, .08, .3, s * .3, .32, -.36); }); ball('C', .22, 0, 1.02, .66, .9, 1.3, .9, .3); ball('C', .24, 0, 1.3, .78, .95, .9, 1.15); ball('#ffd3e2', .14, 0, 1.22, 1, 1.1, .8, .8); cone(GOLD, .07, .36, 0, 1.62, .82, .2); two(s => { cone('C', .08, .2, s * .14, 1.52, .68, 0, 0, -s * .2); ball(INK, .04, s * .2, 1.34, .92); }); ['#ff6fae', '#ffd02e', '#58c2ff', '#8a4fe6'].forEach((c, i) => ball(c, .12, 0, 1.5 - i * .17, .6 - i * .05)); ['#ff6fae', '#ffd02e', '#58c2ff'].forEach((c, i) => ball(c, .09, 0, .74 - i * .13, -.62 - i * .03)); tube('T', [[-.3, .8, -.5], [-.3, .98, -.6], [.3, .98, -.6], [.3, .8, -.5]], .035); },
  boat() { lathe('C', [[0, .2], [.3, .22], [.5, .5], [.54, .84], [.48, .84], [.42, .6], [0, .58]], 0, 0, 0); ball('C', .3, 0, .6, .52, .8, .8, 1); ring(WOOD, .52, .045, 0, .84, 0, PI / 2); two(s => { wheel(.12, .1, s * .28, .12, .28, 'T'); wheel(.12, .1, s * .28, .12, -.28, 'T'); cyl(GOLD, .09, .09, .05, s * .53, .62, 0, 0, 0, PI / 2); }); pole(WOOD, .03, 1.2, 0, 1.2, .5); flat('T', 'tri', .3, .03, .0, 1.4, .5, 0, .25); flat('#ffffff', 'heart', .1, .03, 0, 1.33, .53, 0, .25); cone(HEX.red, .07, .18, .08, 1.84, .5, 0, 0, -PI / 2); tube('T', [[-.3, .84, -.44], [-.3, .98, -.58], [.3, .98, -.58], [.3, .84, -.44]], .035); },
};
const CARTC = {classic: ['#ff6b57', '#ffd02e'], car: ['#ee3346', '#ffd02e'], unicorn: ['#ffffff', '#ff9fd0'], boat: ['#17a89d', '#ffd02e']};
function buildCart(id) { const g = new T.Group(); id = CART[id] ? id : 'classic'; g.add(modelMesh(CART[id], 'cart-' + id, {c: CARTC[id][0], t: CARTC[id][1]})); blob(g, 1.2, 1.6); g.pile = new T.Group(); g.pile.position.y = {classic: .55, car: .66, unicorn: .85, boat: .62}[id]; g.add(g.pile); return g; }
// The newest things sit on top, and a very full cart becomes a wobbly tower.
function fillCart(cart, list) {
  while (cart.pile.children.length) toss(cart.pile.children[0]); const show = list.slice(-48); if (!show.length) return;
  const pack = new Pack(); show.forEach((v, i) => { const a = (i % 4) * PI / 2 + .8 + Math.floor(i / 4) * .5, s = v.s === 'l' ? .46 : v.s === 's' ? .28 : .38, sh = goodShape(v.id, 0).size, r = .2; pack.good(v, mat4(Math.sin(a) * r, Math.floor(i / 4) * .27 + (1 - sh.y) * .02, Math.cos(a) * r * 1.2, s, i * 1.7), 0); }); cart.pile.add(pack.mesh());
}

/* ---------- animal shoppers and helpers ---------- */
const CRITTERS = {bear: ['#a9693c', '#f3cda4'], bunny: ['#f2ecf7', '#ffb8d2'], cat: ['#ffae57', '#fff1dc'], fox: ['#f2762e', '#ffffff'], panda: ['#ffffff', '#2f2a3a'], frog: ['#6cc655', '#dff5c9'], koala: ['#9aa6bd', '#ffd3e0'], pig: ['#ff9fbd', '#ffd0df']};
function critter(kind, dress) {
  return modelMesh(() => {
    const dk = kind === 'panda' ? 'T' : 'C'; two(s => { cyl(dk, .1, .1, .3, s * .15, .2, 0); ball(dk, .13, s * .15, .07, .05, 1, .6, 1.4); }); lathe(dress, [[0, .28], [.36, .28], [.32, .5], [.22, .84], [0, .92]]); two(s => ball(dk, .1, s * .3, .62, .12, .8, 1.8, .9, -.7, 0, s * .4)); box('#ffffff', .22, .16, .03, 0, .55, .3, .02, -.15);
    at(0, .38, 0, () => { ball('C', .36, 0, .86, .03, 1.1, .95, .95); face(0, .9, .355, 1.15); ball('T', .15, 0, .78, .3, 1.2, .85, .8); ball(kind === 'pig' ? '#e8608c' : INK, .04, 0, .83, .425, 1.5, 1, .8);
      if (kind === 'bunny') two(s => ball('C', .11, s * .17, 1.4, 0, 1, 2.7, .6, 0, 0, -s * .14)); else if (['cat', 'fox', 'pig'].includes(kind)) pointEars(); else if (kind === 'frog') two(s => { ball('C', .14, s * .2, 1.17, .08); ball('#ffffff', .1, s * .2, 1.19, .15); ball(INK, .055, s * .2, 1.19, .23); }); else if (kind === 'koala') two(s => { ball('C', .2, s * .4, 1.02, 0, 1, 1, .5); ball('T', .13, s * .4, 1.02, .06, 1, 1, .4); }); else roundEars(dk, dk);
      if (kind === 'panda') two(s => { ball('T', .1, s * .17, .91, .3, 1, 1.2, .5); ball('#ffffff', .035, s * .165, .93, .375); }); });
  }, 'critter-' + kind + dress, {c: CRITTERS[kind][0], t: CRITTERS[kind][1]});
}

/* ---------- the store ---------- */
const store = new T.Scene(); store.background = new T.Color('#fdeccf'); store.fog = new T.Fog('#fdeccf', 34, 70); lights(store);
const WALL = {x0: -24, x1: 24, z0: -19, z1: 21};
const ZONES = {}, solid = []; // solid: things you can't walk through {x0,x1,z0,z1,h,zone}
Object.keys(DEPTS).forEach((d, i) => { ZONES[d] = d === 'winter' ? {x: -17, z: 14.6} : {x: -18 + (i % 4) * 12, z: -14 + Math.floor(i / 4) * 9.5}; ZONES[d].stop = {x: ZONES[d].x, z: ZONES[d].z + 3.5, turn: PI}; });
const TILLS = [9, 13.5, 18].map(x => ({x, z: 14.6})), MACHINE = {x: -7, z: 15.6}, giants = [];
function block(x, z, w, d, h, tag = {}) { solid.push({x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h, ...tag}); }

function buildZone(id) {
  const [, col, , star] = DEPTS[id], {x, z} = ZONES[id], ids = DEPT_GOODS[id], pack = new Pack(), wide = 8, gz = z - 2.6; let n = 0;
  pack.add(shapeOf(() => {
    box('C', wide, .3, 1.5, 0, .15, 0, .03); box('C', wide, 2.1, .12, 0, 1.15, 0, .02); two(s => box('C', .14, 2.25, 1.5, s * wide / 2, 1.12, 0, .04)); box('C', wide + .3, .16, .5, 0, 2.3, 0, .05);
    [.32, .94, 1.56].forEach(y => { box('#fffaf0', wide - .14, .05, 1.42, 0, y, 0, 0); two(s => { box('T', wide - .14, .11, .03, 0, y, s * .72, 0); for (let i = 0; i < 7; i++) box('#ffffff', .3, .08, .02, -3.36 + i * 1.12, y, s * .74, 0); }); });
  }, 'gondola', 0), {c: col, t: '#ffd02e'}, mat4(x, 0, gz));
  for (const s of [1, -1]) [.35, .97, 1.59].forEach(y => { for (let i = 0; i < 7; i++) { const v = stock(id, n < ids.length ? n : ids.length + n, 5), sh = goodShape(v.id, 0).size; v.s = 'm'; n++; pack.good(v, mat4(x - 3.36 + i * 1.12, y, gz + s * .4, Math.min(.56 / sh.y, .85 / sh.x, .66 / sh.z), s < 0 ? PI : 0), 0); } });
  block(x, gz, wide + .2, 1.6, 2.3, {zone: id});
  for (const s of [-1, 1]) {
    pack.add(shapeOf(() => { box('C', 1.2, .5, 2.8, 0, .3, 0, .05); box('#fffaf0', 1.3, .08, 2.9, 0, .6, 0, .03); }, 'table', 0), {c: col}, mat4(x + s * 3.6, 0, z + .8)); block(x + s * 3.6, z + .8, 1.3, 2.9, .7, {zone: id});
    for (let i = 0; i < 6; i++) { const v = stock(id, 60 + n++, 9), sh = goodShape(v.id, 0).size; v.s = 'm'; pack.good(v, mat4(x + s * 3.6 + (i % 2 ? .3 : -.3), .64, z - .1 + Math.floor(i / 2) * .9, .62 / Math.max(sh.x, sh.z, .7), -s * .5), 0); }
  }
  pack.add(shapeOf(() => { cyl('C', 1.15, 1.25, .28, 0, .14, 0); ring('T', 1.17, .06, 0, .28, 0, PI / 2); }, 'stand', 0), {c: col, t: '#ffd02e'}, mat4(x, 0, z + .7)); block(x, z + .7, 2.2, 2.2, 2.6, {zone: id});
  store.add(pack.mesh());
  const big = goodMesh(basic(star)); big.position.set(x, .3, z + .7); big.scale.setScalar(2.3); store.add(big); giants.push(big);
}
const signs = [];
function sign(text, col, x, y, z, w = 4.6, both = true) {
  const g = new T.Group(); g.position.set(x, y, z); store.add(g); const tex = paintTex(640, 150, () => {}), draw = () => { const c = tex.image.getContext('2d'); c.fillStyle = col; c.beginPath(); c.roundRect(3, 3, 634, 144, 60); c.fill(); c.strokeStyle = '#fffaf0'; c.lineWidth = 7; c.beginPath(); c.roundRect(13, 13, 614, 124, 50); c.stroke(); c.fillStyle = '#fffaf0'; let s = 74; do c.font = `${s -= 3}px Chango, "Baloo 2", sans-serif`; while (c.measureText(text).width > 540); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 320, 78); tex.needsUpdate = true; };
  const m = new T.MeshBasicMaterial({map: tex, transparent: true}); for (const s of both ? [0, PI] : [0]) { const p = new T.Mesh(new T.PlaneGeometry(w, w * 150 / 640), m); p.rotation.y = s; p.position.z = s ? -.02 : .02; g.add(p); }
  g.add(modelMesh(() => two(s => pole('#e8d9bd', .025, 6 - y, s * w * .36, 3.4 - y / 2 - .1, 0)), 'rope' + y + w, {}, 0)); signs.push(draw); draw();
}
function floorTex() {
  const W = 1536, k = W / 48, X = x => (x + 24) * k, Z = z => (z + 19) * k;
  return paintTex(W, 40 * k, c => {
    c.fillStyle = '#fff6e4'; c.fillRect(0, 0, W, 40 * k); c.fillStyle = '#fbe9cb'; for (let i = 0; i < 24; i++) for (let j = 0; j < 20; j++) if ((i + j) % 2) c.fillRect(i * 2 * k, j * 2 * k, 2 * k, 2 * k);
    const soft = (x, z, w, d) => { c.save(); c.shadowColor = '#3b1c5a77'; c.shadowBlur = 16; c.fillStyle = '#3b1c5a44'; c.fillRect(X(x - w / 2), Z(z - d / 2), w * k, d * k); c.restore(); };
    for (const d in ZONES) { const {x, z} = ZONES[d]; c.fillStyle = DEPTS[d][2]; c.beginPath(); c.roundRect(X(x - 4.7), Z(z - 3.9), 9.4 * k, 8.2 * k, 30); c.fill(); c.fillStyle = '#ffffff99'; for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) { c.beginPath(); c.arc(X(x - 4.1 + i * 1.02 + (j % 2) * .1), Z(z - 3.4 + j), 4, 0, TAU); c.fill(); } }
    for (const b of solid) soft((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, b.x1 - b.x0, b.z1 - b.z0);
    c.fillStyle = '#17a89d'; c.beginPath(); c.roundRect(X(-3.2), Z(17.6), 6.4 * k, 3 * k, 24); c.fill(); c.fillStyle = '#fffaf0'; c.font = `${1.15 * k}px Chango, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Hello!', X(0), Z(19.2));
  });
}
let floorMesh = null;
function buildStore() {
  Object.keys(DEPTS).forEach(buildZone);
  const shell = new Pack();
  shell.add(shapeOf(() => {
    const w = 48, h = 5.4, d = 40; const wall = (x, z, len, ry) => at(x, 0, z, () => { box('#ffe3b0', len, h, .2, 0, h / 2, 0, 0); box('#17a89d', len, 1.1, .1, 0, .55, .12, 0); box('#ffd02e', len, .14, .12, 0, 1.15, .12, 0); box('#ff6b57', len, .5, .1, 0, h - .25, .12, 0); for (let i = 0; i < len / 4 - 1; i++) flat(['#ff6fae', '#8a4fe6', '#17a89d', '#ff8a2b'][i % 4], ['star', 'heart', 'flower'][i % 3], .55, .06, -len / 2 + 4 + i * 4, 3.1, .14); }, ry);
    wall(0, -19.1, w, 0); wall(-24.1, 1, d, PI / 2); wall(24.1, 1, d, -PI / 2); wall(0, 21.1, w, PI);
    two(s => { box('#aee6ff', 2.5, 3.2, .1, s * 1.3, 1.6, 20.92, 0); box('#fffaf0', .16, 3.4, .16, s * 2.65, 1.7, 20.9, .02); box('#fffaf0', .08, 3.2, .14, s * .07, 1.6, 20.9, 0); }); box('#fffaf0', 5.6, .2, .2, 0, 3.3, 20.9, .02);
    [-14, -8, 8, 14].forEach(x => { box('#aee6ff', 4, 2, .1, x, 2.7, 20.92, 0); box('#fffaf0', 4.2, .14, .16, x, 1.68, 20.9, 0); });
  }, 'shell', 0));
  // Tills
  for (const t of TILLS) {
    shell.add(shapeOf(() => { box('C', 1, .85, 3.2, 0, .43, 0, .05); box(INK, .7, .04, 1.9, 0, .87, -.5, 0); box('#fffaf0', 1.08, .06, 3.3, 0, .84, 0, .02); box('#dfe6f0', .5, .05, .4, 0, .9, .7, .01); box(INK, .5, .38, .08, -.3, 1.35, .75, .03, 0, .5); pole(GREY, .03, .5, -.3, 1.08, .72); pole('T', .05, 2.4, .5, 1.2, 1.5); ball('T', .24, .5, 2.5, 1.5); }, 'till', 0), {c: '#ff6b57', t: '#ffd02e'}, mat4(t.x, 0, t.z)); block(t.x, t.z, 1.2, 3.4, 1.1, {till: true});
  }
  [['bear', '#17a89d'], ['cat', '#8a4fe6'], ['koala', '#ee3346']].forEach(([k, d], i) => { const m = critter(k, d); m.position.set(TILLS[i].x + 1.15, 0, TILLS[i].z + .6); m.rotation.y = -PI / 2; store.add(m); block(m.position.x, m.position.z, .7, .7, 1.7, {till: true}); });
  // Surprise machine
  shell.add(shapeOf(() => { cyl('C', .95, 1.1, 1.3, 0, .65, 0); ring('T', 1, .09, 0, 1.3, 0, PI / 2); box('#fffaf0', .7, .6, .2, 0, .5, 1, .08); cyl(INK, .2, .2, .1, 0, .46, 1.12, PI / 2); cyl('T', .2, .2, .16, 0, 1.02, 1.02, PI / 2); box('#fffaf0', .32, .09, .1, 0, 1.02, 1.12, .02); for (let i = 0; i < 46; i++) { const y = -.8 + i / 46 * 1.45, r = Math.sqrt(1 - y * y * .95) * .82, a = i * 2.4; ball([HEX.pink, HEX.yellow, HEX.lime, HEX['sky blue'], HEX.orange, HEX.purple][i % 6], .23, Math.sin(a) * r, 2.15 + y * .9, Math.cos(a) * r); } two(s => ring('#ffffff', 1.05, .03, 0, 2.15, 0, 0, s * PI / 4)); cyl('C', .4, .6, .3, 0, 3.12, 0); flat('T', 'star', .34, .14, 0, 3.55, 0); }, 'machine', 0), {c: '#8a4fe6', t: '#ffd02e'}, mat4(MACHINE.x, 0, MACHINE.z)); block(MACHINE.x, MACHINE.z, 2.1, 2.1, 3.4, {machine: true});
  // Parked carts and plants
  ['classic', 'car', 'boat'].forEach((c, i) => { shell.add(shapeOf(CART[c], 'cart-' + c, 0), {c: CARTC[c][0], t: CARTC[c][1]}, mat4(4.8 + i * 1.3, 0, 19.6, 1, PI)); }); block(6.1, 19.6, 3.8, 1.6, 1);
  for (const [x, z] of [[-4.3, 20.2], [22.8, 19.8], [-22.8, 20], [22.9, -18], [-22.9, -18]]) { shell.good({...basic('plant'), c: '#ffd02e'}, mat4(x, 0, z, 1.9), 0); block(x, z, .8, .8, 1.8); }
  store.add(shell.mesh());
  const top = new T.Mesh(new T.PlaneGeometry(48, 40), new T.MeshBasicMaterial({color: '#fff3da'})); top.rotation.x = PI / 2; top.position.set(0, 5.4, 1); store.add(top);
  const lamps = new Pack(); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) lamps.add(shapeOf(() => { cyl('#ffffff', .1, .6, .35, 0, 4.95, 0); ball('#fff8cf', .3, 0, 4.8, 0); }, 'hang', 0), {}, mat4(-12 + i * 8, 0, -16 + j * 9.5)); store.add(lamps.mesh());
  for (const d in DEPTS) sign(DEPTS[d][0], DEPTS[d][1], ZONES[d].x, 3.25, ZONES[d].z - 2.6);
  sign('Pay here', '#ff6b57', 13.5, 3.7, 14.4, 5.6); sign('Surprise!', '#8a4fe6', MACHINE.x, 4.5, MACHINE.z, 3.2);
  floorMesh = new T.Mesh(new T.PlaneGeometry(48, 40), new T.MeshBasicMaterial({map: floorTex()})); floorMesh.rotation.x = -PI / 2; floorMesh.position.set(0, 0, 1); store.add(floorMesh);
}
function redrawText() { signs.forEach(f => f()); floorMesh.material.map.dispose(); floorMesh.material.map = floorTex(); }

/* ---------- finding the way ---------- */
const CELL = .5, GX = 96, GZ = 80, grid = new Uint8Array(GX * GZ);
function buildGrid() { for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { const x = WALL.x0 + (i + .5) * CELL, z = WALL.z0 + (j + .5) * CELL, r = .55; grid[j * GX + i] = x < WALL.x0 + r || x > WALL.x1 - r || z < WALL.z0 + r || z > WALL.z1 - r || solid.some(b => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) ? 1 : 0; } }
const cellOf = (x, z) => [clamp(Math.floor((x - WALL.x0) / CELL), 0, GX - 1), clamp(Math.floor((z - WALL.z0) / CELL), 0, GZ - 1)];
function freeCell(x, z) { const [a, b] = cellOf(x, z); for (let r = 0; r < 14; r++) { let best = -1, bd = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const u = a + i, v = b + j; if (u < 0 || v < 0 || u >= GX || v >= GZ || grid[v * GX + u]) continue; const d = i * i + j * j; if (d < bd) { bd = d; best = v * GX + u; } } if (best >= 0) return best; } return -1; }
const cellPos = c => ({x: WALL.x0 + (c % GX + .5) * CELL, z: WALL.z0 + (Math.floor(c / GX) + .5) * CELL});
function clear(a, b) { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / .2); for (let i = 0; i <= n; i++) { const [x, z] = cellOf(lerp(a.x, b.x, i / n), lerp(a.z, b.z, i / n)); if (grid[z * GX + x]) return false; } return true; }
// Search outwards from the goal, then walk downhill to it.
function findPath(from, to) {
  const s = freeCell(from.x, from.z), g = freeCell(to.x, to.z); if (s < 0 || g < 0) return []; const far = new Float32Array(GX * GZ).fill(1e9), rings = [[g]]; far[g] = 0;
  for (let k = 0; k < rings.length && far[s] > k / 5; k++) for (const c of rings[k] || []) { if (far[c] < k / 5 - .001) continue; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const n = c + j * GX + i; if (n < 0 || n >= grid.length || grid[n] || i && j && (grid[c + i] || grid[c + j * GX])) continue; const d = far[c] + (i && j ? 1.4 : 1); if (d < far[n] - .001) { far[n] = d; const q = Math.round(d * 5); (rings[q] = rings[q] || []).push(n); } } }
  if (far[s] > 1e8) return []; const pts = [cellPos(s)]; let c = s; while (c !== g) { let best = c; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const n = c + j * GX + i; if (n >= 0 && n < grid.length && far[n] < far[best] && !(i && j && (grid[c + i] || grid[c + j * GX]))) best = n; } if (best === c) break; c = best; pts.push(cellPos(c)); }
  const out = [pts[0]]; let i = 0; while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !clear(pts[i], pts[j])) j--; out.push(pts[j]); i = j; } return out;
}
function pushOut(p, r) { let hit = false; for (const b of solid) { const x = clamp(p.x, b.x0, b.x1), z = clamp(p.z, b.z0, b.z1), dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d >= r) continue; hit = true; if (d > .001) { p.x = x + dx / d * r; p.z = z + dz / d * r; } else { const e = [[p.x - b.x0, -1, 0], [b.x1 - p.x, 1, 0], [p.z - b.z0, 0, -1], [b.z1 - p.z, 0, 1]].sort((a, c) => a[0] - c[0])[0]; p.x += e[1] * (e[0] + r); p.z += e[2] * (e[0] + r); } } const x = clamp(p.x, WALL.x0 + r, WALL.x1 - r), z = clamp(p.z, WALL.z0 + r, WALL.z1 - r); if (x !== p.x || z !== p.z) hit = true; p.x = x; p.z = z; return hit; }

/* ---------- other shoppers wander from aisle to aisle ---------- */
const crowd = [];
function buildCrowd() {
  [['bunny', '#ff6fae'], ['fox', '#2f6bea'], ['panda', '#ffd02e'], ['frog', '#ff8a2b'], ['pig', '#2fb457']].forEach(([k, d], i) => {
    const g = new T.Group(), body = critter(k, d); g.add(body); const c = buildCart('classic'); c.position.z = 1.02; c.scale.setScalar(.9); g.add(c); const dep = Object.keys(DEPTS)[i * 2]; fillCart(c, Array.from({length: 5 + i * 2}, (_, j) => stock(dep, 20 + j, i))); blob(g, 1);
    const w = {g, body, x: -12 + i * 6, z: [9.8, .4, -9][i % 3], yaw: 0, path: [], rest: i, hop: 0}; crowd.push(w); store.add(g);
  });
}
function moveCrowd(dt, t, me) {
  for (const w of crowd) {
    const near = Math.hypot(w.x - me.x, w.z - me.z) < 2.6; w.hop = Math.max(0, w.hop - dt); let go = 0;
    if (w.rest > 0) w.rest -= dt; else if (!w.path.length) { w.path = findPath(w, {x: [-12, 0, 12][rand(3)] + (Math.random() - .5) * 20, z: [9.8, .4, -9][rand(3)]}).slice(1); w.rest = 1 + Math.random() * 3; }
    else if (!near) { const p = w.path[0], dx = p.x - w.x, dz = p.z - w.z, d = Math.hypot(dx, dz); if (d < .15) w.path.shift(); else { go = 1; w.yaw = turnTo(w.yaw, Math.atan2(dx, dz), dt * 5); w.x += dx / d * 1.7 * dt; w.z += dz / d * 1.7 * dt; } }
    if (near) w.yaw = turnTo(w.yaw, Math.atan2(me.x - w.x, me.z - w.z), dt * 3);
    w.g.position.set(w.x, 0, w.z); w.g.rotation.y = w.yaw; w.body.position.y = go ? Math.abs(Math.sin(t * 9 + w.x)) * .07 : w.hop > 0 ? Math.abs(Math.sin(w.hop * 9)) * .4 : 0; w.body.rotation.z = go ? Math.sin(t * 9 + w.x) * .06 : 0;
  }
}
function turnTo(a, b, k) { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return a + d * Math.min(1, k); }

/* ---------- the till, up close ---------- */
const till = lights(new T.Scene()); till.background = new T.Color('#ffd76b');
const tillG = new T.Group(); till.add(tillG);
let screenTex = null, laser = null, belt = null, cashier = null, bagG = null;
function buildTill() {
  tillG.add(modelMesh(() => {
    box('C', 13, 9, 1.9, -1.5, -4.5, 0, .06); box('#fffaf0', 13.1, .12, 2, -1.5, -.02, 0, .03); box('#dfe6f0', 1.1, .08, 1.1, 0, .06, 0, .03); box('#7de3ff', .8, .02, .7, 0, .105, 0, 0); two(s => box(GREY, 6.2, .1, .08, -3.8, .07, s * .74, .02));
    box('T', 34, 24, .1, 0, 6, -4.4, 0); for (let i = 0; i < 52; i++) { flat(['#ffd76b', '#ffc9a8', '#ffd0e2'][i % 3], ['star', 'heart', 'flower'][i % 3], .5, .06, -9 + (i % 13) * 1.5, .9 + (i % 2) * 1.1 + Math.floor(i / 13) * 2.4, -4.3); }
    box(INK, 1.5, 1.05, .12, 1.5, 1.35, -.85, .06, -.08); pole(GREY, .06, .9, 1.5, .4, -.9);
  }, 'tillbig', {c: '#ff6b57', t: '#ffe9a8'}));
  const bt = paintTex(256, 32, c => { c.fillStyle = '#3a3147'; c.fillRect(0, 0, 256, 32); c.fillStyle = '#51465f'; for (let i = 0; i < 8; i++) c.fillRect(i * 32, 0, 4, 32); }); bt.wrapS = T.RepeatWrapping; bt.repeat.x = 3; belt = new T.Mesh(new T.PlaneGeometry(6.2, 1.42), new T.MeshBasicMaterial({map: bt})); belt.rotation.x = -PI / 2; belt.position.set(-3.8, .055, 0); tillG.add(belt);
  screenTex = paintTex(384, 264, () => {}); const s = new T.Mesh(new T.PlaneGeometry(1.36, .92), new T.MeshBasicMaterial({map: screenTex})); s.position.set(1.5, 1.355, -.78); s.rotation.x = -.08; tillG.add(s);
  laser = new T.Mesh(new T.PlaneGeometry(.06, 1), new T.MeshBasicMaterial({color: '#ff2a4a', transparent: true, opacity: 0})); laser.rotation.x = -PI / 2; laser.position.set(0, .13, 0); tillG.add(laser);
  setCashier('bear', '#17a89d');
}
// The animal behind the till: a helper when you shop, a customer when you work there.
function setCashier(kind, dress) { toss(cashier); cashier = critter(kind, dress); cashier.position.set(-.55, -1.05, -2); cashier.scale.setScalar(1.6); tillG.add(cashier); }
const bagShape = () => { [[0, .5, 1.1, .03], [0, -.5, 1.1, .03]].forEach(([x, z, w]) => box('C', w, 1, .03, x, .5, z, .01)); two(s => { box('C', .03, 1, 1, s * .55, .5, 0, .01); tube('T', [[-.22, .98, s * .5], [-.18, 1.35, s * .5], [.18, 1.35, s * .5], [.22, .98, s * .5]], .035); }); box('C', 1.1, .03, 1, 0, .02, 0, 0); flat('T', 'heart', .26, .04, 0, .5, .53); };
function newBag() { toss(bagG); bagG = new T.Group(); bagG.position.set(2.9, .05, .1); bagG.add(modelMesh(bagShape, 'bag', {c: '#17a89d', t: '#ffd02e'})); bagG.pile = new T.Group(); bagG.add(bagG.pile); tillG.add(bagG); }
function fillBag(list) { while (bagG.pile.children.length) toss(bagG.pile.children[0]); const p = new Pack(); list.slice(-7).forEach((v, i) => p.good(v, mat4(Math.sin(i * 2.4) * .28, .42 + (i % 3) * .16, Math.cos(i * 2.4) * .24, .62, i), 0)); if (list.length) bagG.pile.add(p.mesh()); }
function drawScreen(name, price, total) {
  const c = screenTex.image.getContext('2d'); c.fillStyle = '#1b2f52'; c.fillRect(0, 0, 384, 264); c.textAlign = 'center'; c.fillStyle = '#9fe8ff'; let s = 38; do c.font = `700 ${s -= 2}px "Baloo 2", sans-serif`; while (c.measureText(name).width > 350); c.fillText(name, 192, 58); c.fillStyle = '#ffffff'; c.font = '700 40px "Baloo 2", sans-serif'; c.fillText(price, 192, 108); c.fillStyle = '#ffd02e'; s = 100; do c.font = `${s -= 4}px Chango, sans-serif`; while (c.measureText(total).width > 350); c.fillText(total, 192, 216); screenTex.needsUpdate = true;
}

/* ---------- a closer look at one thing ---------- */
const showroom = lights(new T.Scene()); showroom.background = new T.Color('#ffd9e8');
const stand = modelMesh(() => { cyl('C', .95, 1.05, .22, 0, -.11, 0); ring('T', .96, .045, 0, 0, 0, PI / 2); }, 'showstand', {c: '#fffaf0', t: '#ffd02e'}); showroom.add(stand); blob(showroom, 1.7).position.y = .012;

/* ---------- rooms at home ---------- */
const house = lights(new T.Scene(), .97); house.background = new T.Color('#bfe9ff');
const ROOMS = [['Pink room', '#ffc6dd', '#ff8fbd', '#f1c48f', 'heart'], ['Sky room', '#bfe6ff', '#6fbdf2', '#fff0cf', 'star'], ['Garden', '#a9e2ff', '#5cc46a', '#8ed86f', 'flower'], ['Lilac room', '#dccbff', '#a985ef', '#e8d5ff', 'star'], ['Sunny room', '#ffe79a', '#ffb52e', '#d99a5b', 'flower'], ['Night room', '#3f3a7d', '#6f63c9', '#5a4b9a', 'star'],
  ['Grand hall', '#fff1dc', '#e2b04a', '#f6e6d2', 'star', '#e9c9b4'], ['Ballroom', '#ffd9ec', '#d9579b', '#ffffff', 'heart', '#ffb7d8'], ['Library', '#b98a5e', '#7b4a2c', '#c98d57', 'star'], ['Kitchen', '#d6f7ea', '#2fb48c', '#ffffff', 'flower', '#9fe3cc'], ['Playroom', '#ffd9a8', '#ff7a45', '#ffe9c9', 'star', '#8ad8ff'], ['Ocean room', '#a5e9ee', '#1d9fb3', '#f7e3b5', 'heart']];
const HALL = 6, GARDEN = 2, ROOM = {x: 8, z: 6}, DOOR = 6.1; let shellG = null; // DOOR: how far each back door is from the middle
function buildRoom(look) {
  look %= ROOMS.length; toss(shellG); const [, wall, trim, floor, motif, tile] = ROOMS[look], garden = look === GARDEN, hall = look === HALL; shellG = new T.Group(); house.add(shellG); house.background.set(garden ? '#bfe9ff' : '#fff1d9');
  const X = ROOM.x + .3, Z = ROOM.z + .3, H = 6, dark = look === 5, line = '#' + new T.Color(floor).multiplyScalar(.85).getHexString();
  shellG.add(modelMesh(() => {
    box(floor, X * 2 + .4, .3, Z * 2 + .4, 0, -.151, 0, .05);
    if (garden) return buildGarden(X, Z);
    // Big square floor tiles in the fancy rooms, long boards in the others.
    if (tile) { for (let i = 0; i < 16; i++) for (let k = 0; k < 12; k++) if ((i + k) % 2) box(tile, 1, .01, 1, i - 7.5, .003, k - 5.5, 0); } else for (let i = 0; i < 15; i++) box(line, .03, .01, Z * 2, -7.84 + i * 1.12, .004, 0, 0);
    if (hall) { // The way upstairs, seen through a wide arch.
      two(s => box(wall, X - 2.1, H, .2, s * (X + 2.3) / 2, H / 2, -Z, .02)); box(wall, 4.6, 1.3, .2, 0, H - .65, -Z, .02); box('#ffe6c4', 5, H - .8, .2, 0, H / 2 - .4, -Z - 4.4, 0); two(s => box('#ffe6c4', .2, H, 4.4, s * 2.35, H / 2, -Z - 2.2, 0)); box(floor, 4.6, .3, 4.4, 0, -.151, -Z - 2.2, 0);
      for (let i = 0; i < 9; i++) { const h = .34 * (i + 1); box('#ffffff', 3.9, h, .4, 0, h / 2, -Z - .5 - i * .4, .02); box('#e8455f', 2, .03, .42, 0, h + .015, -Z - .5 - i * .4, 0); box('#e8455f', 2, .34, .03, 0, h - .17, -Z - .29 - i * .4, 0); two(s => { pole(trim, .05, .9, s * 1.85, h + .45, -Z - .5 - i * .4); ball(trim, .08, s * 1.85, h + .92, -Z - .5 - i * .4); }); }
      two(s => { cyl('#ffffff', .24, .28, H - 1.3, s * 2.35, (H - 1.3) / 2, -Z + .2); cyl(trim, .36, .36, .2, s * 2.35, .1, -Z + .2); cyl(trim, .36, .36, .2, s * 2.35, H - 1.35, -Z + .2); }); box('#e8455f', 2, .02, Z * 2 - .3, 0, .012, 0, 0);
    } else {
      box(wall, X * 2 + .4, H, .2, 0, H / 2, -Z, .02); box(trim, 2.7, 3, .1, 0, 2.9, -Z + .12, .06); box('#ffffff', 2.4, 2.7, .1, 0, 2.9, -Z + .15, .05); box(wall, 2.1, 2.4, .1, 0, 2.9, -Z + .18, .04); flat(GOLD, motif, .75, .12, 0, 2.9, -Z + .27);
    }
    two(s => box(wall, .2, H, Z * 2, s * (X + .1), H / 2, 0, .02));
    const sides = f => { if (hall) two(s => f(X - 2.7, s * (X + 2.7) / 2)); else f(X * 2, 0); };
    sides((w, x) => { box(trim, w, .34, .08, x, .18, -Z + .12, .02); box('#ffffff', w, .1, .1, x, 1.25, -Z + .12, .02); }); box(trim, X * 2, .3, .16, 0, H - .15, -Z + .14, .03); two(s => { box(trim, .08, .34, Z * 2, s * X, .18, 0, .02); box('#ffffff', .1, .1, Z * 2, s * X, 1.25, 0, .02); box(trim, .16, .3, Z * 2, s * X, H - .15, 0, .03); for (let i = 0; i < 6; i++) add(i % 2 ? '#ffffff' : trim, geo('m' + motif, () => { const h = new T.Shape(); SHAPES[motif](h); return new T.ExtrudeGeometry(h, {depth: .2, bevelEnabled: false, curveSegments: 8}); }), s * X, 3.4 + (i % 2) * .7, -4.6 + i * 1.8, 0, -s * PI / 2, 0, .24, .24, .24); });
    // Tall windows with curtains, and a double door on each side that leads to the next room.
    two(s => { const x = s * 3.55; box('#ffffff', 1.7, 3, .1, x, 3.2, -Z + .12, .04); box(dark ? '#1e2458' : '#aee6ff', 1.46, 2.76, .1, x, 3.2, -Z + .15, .02); ball(dark ? '#fff3b8' : '#ffd02e', .2, x + s * .35, 4.1, -Z + .2, 1, 1, .2); box('#ffffff', .06, 2.8, .12, x, 3.2, -Z + .17, 0); two(k => box('#ffffff', 1.5, .06, .12, x, 3.2 + k * .5, -Z + .17, 0)); two(k => box(trim, .3, 3.5, .14, x + k * .95, 3.1, -Z + .22, .06)); box(GOLD, 2.4, .08, .08, x, 4.9, -Z + .24, .03); two(k => ball(GOLD, .09, x + k * 1.2, 4.9, -Z + .24)); });
    two(s => { const x = s * DOOR; box(trim, 2.3, 3.7, .12, x, 1.85, -Z + .13, .05); two(k => { box('#ffffff', .98, 3.4, .1, x + k * .51, 1.72, -Z + .17, .03); box(wall, .66, 1.3, .06, x + k * .51, 2.5, -Z + .22, .03); box(wall, .66, 1, .06, x + k * .51, .95, -Z + .22, .03); ball(GOLD, .08, x + k * .14, 1.65, -Z + .28); }); flat(GOLD, motif, .24, .06, x, 4.1, -Z + .16); });
    // A chandelier up by the back wall, out of the way of the furniture.
    pole(GOLD, .03, 1, 0, H - .4, -Z + 1.7); ring(GOLD, .8, .05, 0, H - .95, -Z + 1.7, PI / 2); for (let i = 0; i < 8; i++) { const a = i * PI / 4, x = Math.sin(a) * .8, z = -Z + 1.7 + Math.cos(a) * .8; pole('#ffffff', .05, .22, x, H - .8, z); ball('#ffe88a', .08, x, H - .62, z, 1, 1.4, 1); ball('#dff6ff', .06, x, H - 1.1, z); } ball('#dff6ff', .16, 0, H - 1.1, -Z + 1.7);
  }, 'room' + look, {}, 1));
}
// Outside: the grounds, with the mansion itself behind the fence.
function buildGarden(X, Z) {
  for (let i = 0; i < 25; i++) { const x = -X + i * X / 12; if (Math.abs(Math.abs(x) - DOOR) < 1) continue; box('#ffffff', .4, 1.3, .1, x, .65, -Z, .04); cone('#ffffff', .24, .25, x, 1.4, -Z); } for (const [x, w] of [[0, 10], [-7.7, 1.2], [7.7, 1.2]]) box('#ffffff', w, .12, .08, x, .8, -Z - .06, .02);
  two(s => { for (let i = 0; i < 11; i++) ball(['#5cc46a', '#4bb35c'][i % 2], .5, s * X, .3, -Z + .5 + i * 1.15, .8, 1, 1); two(k => { box('#ffffff', .4, 2, .4, s * DOOR + k * 1.05, 1, -Z, .05); ball(GOLD, .22, s * DOOR + k * 1.05, 2.15, -Z); box('#e9d7ff', .9, 1.5, .08, s * DOOR + k * .46, .8, -Z, .04); }); });
  for (let i = 0; i < 48; i++) { const a = i * 2.4, r = Math.sqrt(i / 48); flat(['#ffffff', '#ff8fbd', '#ffd02e'][i % 3], 'flower', .1, .02, Math.sin(a) * r * 7.6, .02, Math.cos(a) * r * 5.6, -PI / 2); }
  box('#7ccb62', 160, .2, 90, 0, -.42, 0, 0); const z = -Z - 5; box('#fff4e4', 15, 5.2, 3, 0, 2.6, z, .05); box('#ffffff', 15.4, .3, 3.3, 0, 5.3, z, .04); box('#6f63c9', 14.6, 1, 2.6, 0, 5.9, z, .3); two(s => { box('#ffe9d2', 3, 6.2, 3.6, s * 8, 3.1, z, .05); cone('#6f63c9', 2.4, 2, s * 8, 7.2, z); });
  for (let i = -3; i < 4; i++) for (let k = 0; k < 2; k++) if (i || k) { box('#ffffff', 1.1, 1.5, .1, i * 1.95, 1.6 + k * 2.2, z + 1.5, .04); box('#9fdcff', .86, 1.26, .1, i * 1.95, 1.6 + k * 2.2, z + 1.54, .03); } box('#d9579b', 1.4, 2.3, .12, 0, 1.15, z + 1.55, .05); two(s => { cyl('#ffffff', .16, .18, 2.7, s * 1.1, 1.35, z + 2.1); }); box('#ffffff', 2.8, .3, 1.1, 0, 2.8, z + 2, .04);
  ball('#ffffff', .6, -6.8, 7.4, z - 3, 1.8, .7, .6); ball('#ffffff', .5, 5.6, 8.2, z - 3, 1.8, .7, .6);
}
// Faint lines on the floor that show where things line up while you move them.
const lines = (() => { const p = []; for (let x = -ROOM.x; x <= ROOM.x; x++) p.push(x, .02, -ROOM.z, x, .02, ROOM.z); for (let z = -ROOM.z; z <= ROOM.z; z++) p.push(-ROOM.x, .02, z, ROOM.x, .02, z); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return new T.LineSegments(g, new T.LineBasicMaterial({color: '#ffffff', transparent: true, opacity: .75, depthWrite: false})); })(); lines.visible = false; house.add(lines);

/* ---------- pictures of the goods, drawn from the 3D models ---------- */
const picS = lights(new T.Scene()), picC = new T.OrthographicCamera(-.6, .6, .6, -.6, .1, 30);
function snap(c, obj, h = 1.16, y = null, dir = [1.6, 1.9, 5]) {
  const dpr = renderer.getPixelRatio(), w = c.width / dpr, hh = c.height / dpr, asp = c.width / c.height, bg = renderer.getClearAlpha(); picS.add(obj);
  Object.assign(picC, {left: -h / 2 * asp, right: h / 2 * asp, top: h / 2, bottom: -h / 2}); picC.updateProjectionMatrix(); picC.position.set(dir[0], y + dir[1], dir[2]); picC.lookAt(0, y, 0);
  renderer.setClearColor('#000000', 0); renderer.setViewport(0, 0, w, hh); renderer.setScissor(0, 0, w, hh); renderer.setScissorTest(true); renderer.clear(); renderer.render(picS, picC); renderer.setScissorTest(false); renderer.setClearColor('#000000', bg);
  const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(cv, 0, cv.height - c.height, c.width, c.height, 0, 0, c.width, c.height); renderer.setViewport(0, 0, viewW, viewH); picS.remove(obj);
}
function snapGood(c, v) { const m = goodMesh(v), s = goodShape(v.id).size; snap(c, m, Math.max(1.16, s.y * 1.12), s.y / 2); toss(m); }
// Pictures are drawn when they scroll into view and forgotten when they leave, so a shelf can go on forever.
const PIC = 168, jobs = new Set();
const seen = new IntersectionObserver(es => { for (const e of es) { const c = e.target; if (e.isIntersecting) { if (!c.drawn) jobs.add(c); } else { jobs.delete(c); if (c.drawn) { c.width = c.height = 1; c.drawn = false; } } } }, {rootMargin: '250px'});
function picture(v, size = PIC) { const c = document.createElement('canvas'); c.width = c.height = 1; c.className = 'pic'; c.v = v; c.size = size; seen.observe(c); return c; }
function drawJobs(ms = 10) { const t = performance.now(); for (const c of jobs) { jobs.delete(c); if (!c.isConnected) { seen.unobserve(c); continue; } c.width = c.height = Math.min(c.size, cv.width, cv.height); snapGood(c, c.v); c.drawn = true; if (performance.now() - t > ms) break; } }
