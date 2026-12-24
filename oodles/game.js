// Oodles: walk the store, fill the cart, scan it, pay with the card that never runs out, take it all home.
// Goods are in goods.js, places and people in store.js.
const $ = id => document.getElementById(id);
const rand = n => Math.floor(Math.random() * n), pick = a => a[rand(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

/* ---------- saved on this device only ---------- */
const KEY = 'oodles-v1';
const newKid = x => ({name: '', skin: SKINS[4], hair: HAIRS[0], style: 'puffs', top: '#ff6fae', trim: '#ffd02e', pat: 0, cart: 'classic', wear: {}, bag: [], money: 20, jobs: 0, stuff: [], rooms: [{look: 0, items: []}], trips: 0, ...x});
const save = {who: 0, sound: true, eyes: false, seed: 1 + rand(9999), kids: []};
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const STARTERS = [{}, {style: 'braids', skin: SKINS[5], top: '#8a4fe6', trim: '#ff9fd0', cart: 'unicorn', rooms: [{look: 3, items: []}]}];
// Every shopper has a mansion: one of each room to start with. Rooms saved by the first version were small and
// placed things at a slant, so their things move back to the new wall and turn straight.
function mansion(k) {
  for (const r of k.rooms) { r.items = r.items.filter(a => unpack(a[0])); for (const a of r.items) { if (!r.big) a[3] = +(a[3] - 2.6).toFixed(2); a[4] = square(a[4]); } r.big = 1; }
  if (k.rooms.length < ROOMS.length) { const all = [HALL, ...ROOMS.keys()].filter((l, i, a) => a.indexOf(l) === i); for (const look of all) if (!k.rooms.some(r => r.look === look)) k.rooms.push({look, items: [], big: 1}); if (!k.rooms.some(r => r.items.length)) k.rooms.sort((a, b) => (b.look === HALL) - (a.look === HALL)); }
}
function square(r) { const n = Math.round((+r || 0) / (PI / 2)); return (n % 4 + 4) % 4 * PI / 2; } // the nearest quarter turn
save.kids = [0, 1].map(i => { const k = newKid({...STARTERS[i], ...(save.kids[i] || {})}); k.bag = k.bag.filter(unpack); k.money = Math.max(0, Math.round(+k.money) || 0); k.jobs = +k.jobs || 0; k.stuff = k.stuff.filter(unpack); mansion(k); return k; });
save.who = save.who ? 1 : 0;
let full = false;
function store_() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { if (!full) note('This device is out of room to save.', 4); full = true; } }
const kid = () => save.kids[save.who], kidName = i => save.kids[i].name || `Shopper ${i + 1}`;

/* ---------- sound ---------- */
let AC = null, master = null, hiss = null;
function audio() {
  if (!save.sound) return null;
  try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.connect(AC.destination); } if (AC.state === 'suspended') AC.resume(); } catch (e) { return null; }
  return AC;
}
function tone(f0, f1, dur, {type = 'sine', vol = .15, at = 0} = {}) {
  const a = audio(); if (!a) return; const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
}
function noise(dur, vol, freq, at = 0) {
  const a = audio(); if (!a) return; if (!hiss) { hiss = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = a.currentTime + at, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = hiss; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + .05);
}
const sfx = {
  tap() { tone(620, 800, .07, {type: 'triangle', vol: .09}); },
  add() { tone(360, 900, .13, {type: 'triangle', vol: .13}); tone(1200, 1500, .08, {vol: .06, at: .42}); noise(.08, .08, 900, .5); },
  off() { tone(700, 320, .13, {type: 'triangle', vol: .1}); },
  beep(i = 0) { tone(1250 + i * 12, 1250 + i * 12, .1, {type: 'square', vol: .045}); },
  paid() { noise(.05, .2, 5000); [1319, 1760, 2093].forEach((f, i) => tone(f, f, .3, {type: 'triangle', vol: .12, at: .05 + i * .07})); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, .26, {type: 'triangle', vol: .15, at: i * .11})); },
  put() { tone(260, 160, .1, {type: 'triangle', vol: .14}); noise(.05, .06, 700); },
  crank() { for (let i = 0; i < 9; i++) noise(.04, .13, 1600, i * .09); tone(200, 700, .5, {type: 'triangle', vol: .08, at: .8}); },
  hi() { tone(660, 880, .1, {type: 'triangle', vol: .1}); tone(880, 1100, .13, {type: 'triangle', vol: .1, at: .11}); },
};
// Soft shop music with a little bossa nova beat.
const CH = [[262, 330, 392, 494], [220, 262, 330, 392], [294, 349, 440, 523], [196, 247, 294, 349]]; let beatT = 0, beat = 0;
function music(dt) {
  if (!save.sound || !AC || AC.state !== 'running' || game.screen === 'home') return; if ((beatT -= dt) > 0) return; beatT = Math.max(0, beatT + .19); const n = beat++, c = CH[(n >> 4) % 4], s = n % 16;
  if ([0, 6, 8, 14].includes(s)) tone(c[0] / 2, c[0] / 2, .2, {vol: .045}); if ([0, 3, 6, 10, 12].includes(s)) c.slice(1).forEach(f => tone(f, f, .14, {type: 'triangle', vol: .011})); if (s % 4 === 2) noise(.03, .012, 7000);
  if ([2, 5, 9, 11].includes(s) && (n >> 5) % 2) { const f = c[(n * 7) % 4] * 2; tone(f, f, .22, {type: 'triangle', vol: .017}); }
}
const clips = {}; let talking = null, sayId = 0;
async function say(id) {
  const a = audio(); if (!a) return; const mine = ++sayId;
  try {
    const b = await (clips[id] = clips[id] || fetch(`voice/${id}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(x => new Promise((ok, no) => a.decodeAudioData(x, ok, no))));
    if (mine !== sayId || !save.sound) return; hush(); sayId = mine; talking = a.createBufferSource(); talking.buffer = b; talking.connect(master); talking.start();
  } catch (e) { delete clips[id]; }
}
function hush() { sayId++; if (talking) try { talking.stop(); } catch (e) {} talking = null; }

/* ---------- screens ---------- */
const game = {screen: 'home', run: 0, zone: null, list: null, item: null, target: null, till: null, sel: null, room: 0, off: false};
const camera = new T.PerspectiveCamera(52, 1, .1, 120), me = {x: 0, z: 12, yaw: PI, speed: 0, path: [], then: null, P: null, cart: null}; let camYaw = PI, camBack = 5.2, time = 0, snapCam = true;
const waits = [], wait = sec => { const run = game.run; return new Promise(ok => waits.push({t: sec, run, ok})); };
let noteT = 0; function note(text, sec = 2.2) { $('note').textContent = text; $('note').hidden = !text; noteT = sec; }
function card(title, text, btns, body) {
  $('cardTitle').textContent = title; $('cardText').textContent = text; $('cardBody').textContent = ''; if (body) $('cardBody').append(body); $('cardBtns').textContent = '';
  btns.forEach(([label, go], i) => { const b = el('button', i ? 'btn plain' : 'btn', label); b.onclick = () => { sfx.tap(); $('card').hidden = true; go && go(); }; $('cardBtns').append(b); }); $('card').hidden = false;
}
const mud = [], WORK = ['stock', 'bake', 'wash'];
function screen(name) {
  game.run++; waits.length = 0; game.screen = name; document.body.dataset.screen = name; $('card').hidden = true; note(''); clearBits();
  for (const [id, on] of [['home', name === 'home'], ['hud', name === 'shop'], ['shelf', name === 'shelf'], ['look', name === 'look'], ['till', name === 'till'], ['house', name === 'house'], ['jobs', name === 'jobs'], ['job', WORK.includes(name)], ['wallet', ['till', 'jobs', ...WORK].includes(name)], ['back', !['home', 'shelf'].includes(name)], ['cartBtn', ['shop', 'shelf', 'look'].includes(name)]]) $(id).hidden = !on;
  const arrow = name === 'look' || name === 'till' || WORK.includes(name); drawWallet(); $('back').setAttribute('aria-label', arrow ? 'Back' : 'Go home'); $('back').className = 'round corner' + (arrow ? ' arrow' : '');
  if (name !== 'look') { toss(game.model); game.model = null; } mud.forEach(toss); mud.length = 0; snapCam = true; layout();
}
function dressMe() { toss(me.P && me.P.g); me.P = buildShopper(kid()); if (game.screen === 'house') { house.add(me.P.g); } else store.add(me.P.g); toss(me.cart); me.cart = buildCart(kid().cart); store.add(me.cart); fillCart(me.cart, game.screen === 'home' && !kid().bag.length ? SHOW.map(basic) : cartList()); }
const cartList = () => kid().bag.map(unpack);
function drawCount(pop) { $('count').textContent = kid().bag.length; $('cartBtn').setAttribute('aria-label', `My cart, ${kid().bag.length} things`); if (pop) { $('cartBtn').className = ''; void $('cartBtn').offsetWidth; $('cartBtn').className = 'pop'; } }

/* ---------- the front page ---------- */
function goHome() {
  hush(); store_(); game.list = null; screen('home'); Object.assign(me, {x: 0, z: 11.5, yaw: .1, speed: 0, path: [], then: null}); dressMe(); $('menu').hidden = false; $('closet').hidden = true; drawKids(); layout();
}
function headShot(k, size = 132) { const c = el('canvas'); c.width = c.height = size; const P = buildShopper(k); P.g.children[P.g.children.length - 1].visible = false; snap(c, P.g, 1.15, 1.32, [.8, .5, 5]); toss(P.g); return c; }
// An empty cart on the front page gets a pretend pile, just for show.
const SHOW = ['teddy', 'racecar', 'donut', 'soccer', 'unicorn', 'cupcake', 'robot', 'present', 'duck', 'icecream', 'octopus'];
function drawKids() {
  $('kids').textContent = ''; save.kids.forEach((k, i) => { const b = el('button'); b.setAttribute('aria-pressed', i === save.who); b.append(headShot(k), el('span', '', kidName(i))); b.onclick = () => { sfx.hi(); save.who = i; store_(); dressMe(); drawKids(); }; $('kids').append(b); });
}
function drawCloset() {
  const k = kid(), R = $('looks'), y = R.scrollTop; R.textContent = ''; $('kidName').value = k.name;
  const line = (label, key, list, cls, show) => { const d = el('div'); d.append(el('b', '', label)); for (const v of list) { const b = el('button', cls); if (cls === 'sw') { b.style.background = v; b.setAttribute('aria-label', label + ' ' + colorName(v)); } else b.textContent = show(v); b.setAttribute('aria-pressed', k[key] === v); b.onclick = () => { k[key] = v; sfx.tap(); store_(); dressMe(); drawCloset(); }; d.append(b); } R.append(d); };
  line('Hair', 'style', STYLES, '', v => ({puffs: 'Puffs', braids: 'Braids', curls: 'Curls', long: 'Long', pony: 'Ponytail', short: 'Short'}[v])); line('Hair color', 'hair', HAIRS, 'sw'); line('Skin', 'skin', SKINS, 'sw'); const C = COLORS.map(c => c[1]); line('Outfit', 'top', C, 'sw'); line('Bows and shoes', 'trim', C, 'sw'); line('Outfit pattern', 'pat', FINISH.map((_, i) => i), '', v => FINISH[v][0]); line('Cart', 'cart', Object.keys(CARTS), '', v => CARTS[v]);
  const own = [...new Set([...k.stuff, ...k.rooms.flatMap(r => r.items.map(a => a[0])), ...Object.values(k.wear).filter(Boolean)])].filter(s => GOODS[s.split('|')[0]].wear), d = el('div'); d.append(el('b', '', own.length ? 'Things you bought to wear' : 'Buy hats, glasses or wings in the store and wear them here.'));
  for (const s of own) { const v = unpack(s), slot = GOODS[v.id].wear[0], b = el('button', 'it'); b.append(picture(v, 124)); b.setAttribute('aria-label', nameOf(v)); b.setAttribute('aria-pressed', k.wear[slot] === s); b.onclick = () => { k.wear[slot] = k.wear[slot] === s ? null : s; sfx.put(); store_(); dressMe(); drawCloset(); }; d.append(b); } R.append(d); R.scrollTop = y;
}
$('goLook').onclick = () => { sfx.tap(); $('menu').hidden = true; $('closet').hidden = false; drawCloset(); $('looks').scrollTop = 0; layout(); };
$('kidName').oninput = e => { kid().name = e.target.value.trim(); store_(); };
$('lookDone').onclick = () => { sfx.tap(); $('kidName').blur(); $('menu').hidden = false; $('closet').hidden = true; drawKids(); layout(); };
$('goShop').onclick = () => { sfx.hi(); enterStore(false); };
$('goList').onclick = () => { sfx.hi(); enterStore(true); };
$('goHouse').onclick = () => { sfx.tap(); audio(); openHouse(); showMap(true); };

/* ---------- walking around the store ---------- */
let hinted = false;
function enterStore(withList) {
  audio(); game.list = null; if (withList) game.list = shuffle(Object.keys(DEPTS)).slice(0, 5).map(d => pick(DEPT_GOODS[d]));
  fillCart(me.cart, cartList()); Object.assign(me, {x: 0, z: 15.5, yaw: PI, speed: 0, path: [], then: null}); camYaw = PI; game.zone = null; screen('shop'); drawCount(); drawList(); say(withList ? 'list' : 'go');
  if (!hinted) { hinted = true; note(withList ? 'Tap a picture on your list to walk to it.' : 'Tap a shelf to walk to it.', 4.5); }
}
const toShop = () => { screen('shop'); drawCount(); drawList(); fillCart(me.cart, cartList()); };
const has = id => kid().bag.some(s => s.split('|')[0] === id);
function drawList() {
  $('list').hidden = !game.list; $('list').textContent = ''; if (!game.list) return;
  for (const id of game.list) { const b = el('button', has(id) ? 'got' : ''); b.setAttribute('aria-label', GOODS[id].name + (has(id) ? ', in the cart' : '')); b.append(picture(basic(id), 100)); b.onclick = () => { sfx.tap(); if (has(id)) return note('You got it!'); walkTo(ZONES[GOODS[id].dept].stop, () => openShelf(GOODS[id].dept)); }; $('list').append(b); }
}
function walkTo(p, then) { me.path = findPath(me, p).slice(1); me.then = then; me.turn = p.turn; if (!me.path.length) { me.then = null; then && then(); } }
const toTill = () => { const t = TILLS.map(t => [Math.hypot(t.x - me.x, t.z - me.z), t]).sort((a, b) => a[0] - b[0])[0][1]; walkTo({x: t.x - 1.3, z: t.z + .6}, startTill); };
const toMachine = () => walkTo({x: MACHINE.x, z: MACHINE.z + 1.9}, surprise);
function near() {
  if (TILLS.some(t => Math.abs(t.x - me.x) < 2.3 && Math.abs(t.z - me.z) < 3)) return 'till'; if (Math.hypot(MACHINE.x - me.x, MACHINE.z - me.z) < 2.9) return 'machine';
  for (const d in ZONES) if (Math.abs(ZONES[d].x - me.x) < 5 && me.z - ZONES[d].z < 4.6 && me.z - ZONES[d].z > -4.3) return d; return null;
}
const ACTS = {till: ['Pay', '#ff6b57', () => startTill()], machine: ['Surprise!', '#8a4fe6', () => surprise()]};
function drawAct() { const z = near(); if (z === game.zone) return; game.zone = z; const b = $('act'); b.hidden = !z; if (!z) return; const a = ACTS[z] || [DEPTS[z][0], DEPTS[z][1]]; b.textContent = a[0]; b.style.background = a[1]; b.style.boxShadow = '0 6px 0 #0003'; }
$('act').onclick = () => { const z = game.zone; if (!z) return; sfx.tap(); ACTS[z] ? ACTS[z][2]() : openShelf(z); };
$('eyes').onclick = () => { save.eyes = !save.eyes; $('eyes').setAttribute('aria-pressed', save.eyes); sfx.tap(); store_(); snapCam = true; };

const stick = {id: null, x: 0, y: 0}, keys = new Set();
function stickAt(e) { const r = $('stick').getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } stick.x = x; stick.y = y; $('stick').firstElementChild.style.transform = `translate(${x * R * .62}px,${y * R * .62}px)`; }
$('stick').onpointerdown = e => { stick.id = e.pointerId; $('stick').setPointerCapture(e.pointerId); me.path = []; me.then = null; audio(); stickAt(e); };
$('stick').onpointermove = e => { if (e.pointerId === stick.id) stickAt(e); };
$('stick').onpointerup = $('stick').onpointercancel = () => { stick.id = null; stick.x = stick.y = 0; $('stick').firstElementChild.style.transform = ''; };
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; keys.add(e.key.toLowerCase()); if (e.key.startsWith('Arrow')) { e.preventDefault(); me.path = []; me.then = null; } if (e.key === 'Escape' && $('card').hidden) { if (game.screen === 'shelf') closeShelf(); else if (game.screen === 'look') closeLook(); } });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());

const cartAt = {x: 0, z: 0};
function moveMe(dt) {
  let x = stick.x, y = stick.y, moved = 0; const on = (...k) => k.some(q => keys.has(q)); if (on('arrowup', 'w')) y = -1; if (on('arrowdown', 's')) y = 1; if (on('arrowleft', 'a')) x = -1; if (on('arrowright', 'd')) x = 1;
  const push = Math.min(1, Math.hypot(x, y)), ox = me.x, oz = me.z;
  if (push > .12) {
    me.path = []; me.then = null; me.turn = undefined; const want = camYaw + Math.atan2(-x, -y); me.yaw = turnTo(me.yaw, want, dt * 6); const v = 4.6 * push * Math.max(.15, Math.cos(me.yaw - want)); me.x += Math.sin(me.yaw) * v * dt; me.z += Math.cos(me.yaw) * v * dt; me.speed = v;
    pushOut(me, .42); cartAt.x = me.x + Math.sin(me.yaw) * 1.05; cartAt.z = me.z + Math.cos(me.yaw) * 1.05; const c = {...cartAt}; if (pushOut(c, .42)) { me.x += c.x - cartAt.x; me.z += c.z - cartAt.z; pushOut(me, .42); }
    camYaw += Math.sin(me.yaw - camYaw) * Math.min(1, dt * 1.5) * (Math.cos(me.yaw - camYaw) < -.7 ? .3 : 1); moved = 1;
  } else if (me.path.length) {
    const p = me.path[0], dx = p.x - me.x, dz = p.z - me.z, d = Math.hypot(dx, dz), v = Math.min(8, 6 + me.path.length); if (d < .25) me.path.shift(); else { me.yaw = turnTo(me.yaw, Math.atan2(dx, dz), dt * 7); const s = Math.min(d, v * dt); me.x += dx / d * s; me.z += dz / d * s; me.speed = v; camYaw = turnTo(camYaw, me.yaw, dt * 2.2); }
    moved = 1; if (!me.path.length) { const f = me.then; me.then = null; me.speed = 0; if (f) f(); }
  }
  else if (me.turn !== undefined) { me.yaw = turnTo(me.yaw, me.turn, dt * 5); if (!down) camYaw = turnTo(camYaw, me.turn, dt * 4); if (Math.abs(Math.sin(camYaw - me.turn)) < .02) me.turn = undefined; }
  if (!moved) me.speed = Math.max(0, me.speed - dt * 18); else if (push > .12) me.speed = Math.hypot(me.x - ox, me.z - oz) / Math.max(dt, .001);
}
function placeMe() {
  me.P.g.position.set(me.x, 0, me.z); me.P.g.rotation.y = me.yaw; walkShopper(me.P, time, me.speed); if (game.screen === 'home') { me.cart.position.set(me.x + 1.15, 0, me.z - .1); me.cart.rotation.y = -.7; } else { me.cart.position.set(me.x + Math.sin(me.yaw) * 1.05, 0, me.z + Math.cos(me.yaw) * 1.05); me.cart.rotation.y = me.yaw; }
  const w = me.speed / 5; me.cart.pile.rotation.z = Math.sin(time * 9) * .03 * w; me.cart.pile.rotation.x = Math.sin(time * 7) * .02 * w;
}
const want = new T.Vector3(), aim = new T.Vector3(), aimNow = new T.Vector3();
function shopCamera(dt) {
  const eyes = save.eyes; me.P.g.visible = !eyes; camera.fov = eyes ? 66 : viewW < viewH ? 62 : 50;
  if (eyes) { want.set(me.x - Math.sin(camYaw) * .35, 1.75, me.z - Math.cos(camYaw) * .35); aim.set(me.x + Math.sin(camYaw) * 5, 1.0, me.z + Math.cos(camYaw) * 5); }
  else { const b = camBack; want.set(me.x - Math.sin(camYaw) * b, 3.35, me.z - Math.cos(camYaw) * b); const m = .7; want.x = clamp(want.x, WALL.x0 + m, WALL.x1 - m); want.z = clamp(want.z, WALL.z0 + m, WALL.z1 - m); const d = Math.hypot(want.x - me.x, want.z - me.z); want.y = 3.35 + Math.max(0, b - d) * .35; aim.set(me.x + Math.sin(camYaw) * 2.4, 1.25, me.z + Math.cos(camYaw) * 2.4); }
  const k = snapCam ? 1 : 1 - Math.exp(-dt * 9); camera.position.lerp(want, k); aimNow.lerp(aim, k); camera.lookAt(aimNow); camera.updateProjectionMatrix(); snapCam = false;
}
// Little dots on the floor lead to the next thing on the list.
const dots = new T.InstancedMesh(new T.CylinderGeometry(.16, .16, .04, 14), new T.MeshBasicMaterial({color: '#ff6b57'}), 40); dots.frustumCulled = false; store.add(dots); let trailT = 0, trail = [];
function drawTrail(dt) {
  let goal = null; if (game.list && !me.path.length) { const left = game.list.filter(i => !has(i)); goal = left.length ? left.map(i => ZONES[GOODS[i].dept].stop).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0] : {x: TILLS[0].x - 1.3, z: TILLS[0].z + .6}; }
  if (!goal) { dots.count = 0; return; } if ((trailT -= dt) < 0) { trailT = .5; trail = findPath(me, goal); }
  let n = 0, left = 1.6 - (time * 1.2 % .8) + .8; const m = new T.Matrix4(); for (let i = 1; i < trail.length && n < 40; i++) { const a = trail[i - 1], b = trail[i], d = Math.hypot(b.x - a.x, b.z - a.z); while (left < d && n < 40) { m.makeTranslation(lerp(a.x, b.x, left / d), .04, lerp(a.z, b.z, left / d)); dots.setMatrixAt(n++, m); left += .8; } left -= d; } dots.count = n; dots.instanceMatrix.needsUpdate = true;
}

/* ---------- touching the 3D scenes ---------- */
const ray = new T.Raycaster(), pt = new T.Vector2(), hitBox = new T.Box3(), hitP = new T.Vector3(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
function aimRay(e) { const r = cv.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(pt, camera); }
let down = null;
cv.onpointerdown = e => { if (down) return; audio(); down = {id: e.pointerId, x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, far: 0, yaw: camYaw}; try { cv.setPointerCapture(e.pointerId); } catch (_) {} if (game.screen === 'house') grab(e); };
cv.onpointermove = e => {
  if (!down || e.pointerId !== down.id) return; const dx = e.clientX - down.px, dy = e.clientY - down.py; down.px = e.clientX; down.py = e.clientY; down.far = Math.max(down.far, Math.hypot(e.clientX - down.x, e.clientY - down.y)); if (down.far < 9) return;
  if (game.screen === 'shop' && !me.path.length) camYaw += dx * -.0055; if (game.screen === 'wash') scrub(e); if (game.screen === 'look') game.spin += dx * .012; if (game.screen === 'house') dragThing(e, dx, dy);
};
cv.onpointerup = cv.onpointercancel = e => { if (!down || e.pointerId !== down.id) return; const tap = down.far < 9 && e.type === 'pointerup'; const d = down; down = null; if (game.screen === 'house') return drop(d, tap, e); if (!tap) return; if (game.screen === 'wash') scrub(e); if (game.screen === 'shop') tapStore(e); if (game.screen === 'till') scanNext(); };
function tapStore(e) {
  aimRay(e); let best = 1e9, go = null; const o = ray.ray.origin; const test = (b, f) => { if (ray.ray.intersectBox(b, hitP)) { const d = hitP.distanceTo(o); if (d < best) { best = d; go = f; } } };
  for (const w of crowd) test(hitBox.set(new T.Vector3(w.x - .5, 0, w.z - .5), new T.Vector3(w.x + .5, 1.8, w.z + .5)), () => { w.hop = 1; sfx.hi(); note(pick(['Hi there!', 'I love shopping!', 'What a great cart!', 'Nice to see you!'])); });
  for (const b of solid) test(hitBox.set(new T.Vector3(b.x0, 0, b.z0), new T.Vector3(b.x1, b.zone && b.h > 2.2 && b.h < 2.5 ? 3.9 : b.h, b.z1)), b.zone ? () => walkTo(ZONES[b.zone].stop, () => openShelf(b.zone)) : b.till ? toTill : b.machine ? toMachine : null);
  if (ray.ray.intersectPlane(ground, hitP) && hitP.distanceTo(o) < best && hitP.x > WALL.x0 && hitP.x < WALL.x1 && hitP.z > WALL.z0 && hitP.z < WALL.z1) { const p = {x: hitP.x, z: hitP.z}; go = () => walkTo(p); }
  if (go) { sfx.tap(); go(); }
}

/* ---------- the shelf that never ends ---------- */
let stocked = 0, first = []; const more = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) addRows(); }, {rootMargin: '900px'});
function openShelf(d, keep) {
  game.dept = d; screen('shelf'); drawCount(); const [name, col, soft] = DEPTS[d]; $('shelfName').textContent = name; $('shelf').style.setProperty('--col', col); $('shelf').style.setProperty('--soft', soft); if (keep) { $('rows').scrollTop = game.scroll; return; }
  jobs.clear(); $('rows').textContent = ''; $('rows').scrollTop = 0; stocked = 0; first = (game.list || []).filter(i => GOODS[i].dept === d && !has(i)); for (const id of first) shelfCard(basic(id), true); addRows(); say('d-' + d);
}
function addRows() { const old = $('more'); if (old) { more.unobserve(old); old.remove(); } for (let i = 0; i < 24; i++) { const v = stock(game.dept, stocked++, save.seed); if (stocked > DEPT_GOODS[game.dept].length || !first.includes(v.id)) shelfCard(v); } const m = el('div'); m.id = 'more'; m.style.cssText = 'grid-column:1/-1;height:20px'; $('rows').append(m); more.observe(m); }
function shelfCard(v, wanted) {
  const w = el('div', 'it' + (wanted ? ' want' : '')), o = el('button', 'open'), p = el('button', 'plus'), n = nameOf(v); o.setAttribute('aria-label', `${n}, $${priceOf(v)}`); p.setAttribute('aria-label', `Put ${n} in the cart`); const pic = picture(v); o.append(pic, el('b', 'price', '$' + priceOf(v)));
  o.onclick = () => { sfx.tap(); game.scroll = $('rows').scrollTop; openLook(v); }; p.onclick = () => addToCart(v, pic); w.append(o, p); $('rows').append(w);
}
function closeShelf() { hush(); save.seed = save.seed % 9999 + 1; toShop(); }
$('shelfBack').onclick = () => { sfx.tap(); closeShelf(); };
function addToCart(v, pic) {
  const was = game.list && game.list.includes(v.id) && !has(v.id); kid().bag.push(packUp(v)); store_(); sfx.add(); drawCount(true);
  if (pic && pic.drawn && !calm.matches) { const a = pic.getBoundingClientRect(), b = $('cartBtn').getBoundingClientRect(), f = el('canvas', 'fly'); f.width = pic.width; f.height = pic.height; f.getContext('2d').drawImage(pic, 0, 0); f.style.left = a.left + a.width / 2 - 55 + 'px'; f.style.top = a.top + a.height / 2 - 55 + 'px'; document.body.append(f); f.getBoundingClientRect(); f.style.transform = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.25) rotate(40deg)`; f.style.opacity = .4; setTimeout(() => f.remove(), 560); }
  if (was) { const left = game.list.filter(i => !has(i)).length; sfx.win(); say(left ? 'found' : 'listdone'); note(left ? `You found it! ${left} more to find.` : 'You found everything! Time to pay.', 3); }
  else if (kid().bag.length % 10 === 0) { note(`${kid().bag.length} things in your cart!`); say('wow'); }
}

/* ---------- a closer look ---------- */
function openLook(v) { game.item = {...v}; game.spin = .35; screen('look'); drawCount(); drawModel(); drawOpts(true); }
function drawModel() { toss(game.model); const v = game.item, sh = goodShape(v.id).size, m = game.model = goodMesh(v); game.fit = Math.min(1.75 / sh.y, 1.9 / Math.hypot(sh.x, sh.z)); showroom.add(m); $('itName').textContent = nameOf(v); $('itPrice').textContent = '$' + priceOf(v); showroom.background.set(DEPTS[GOODS[v.id].dept][2]); game.bounce = 1; }
function drawOpts(all) {
  const v = game.item, sw = (box, k, label) => { box.textContent = ''; for (const [n, hex] of COLORS) { const b = el('button'); b.style.background = hex; b.setAttribute('aria-label', `${label} ${n}`); b.setAttribute('aria-pressed', v[k] === hex); b.onclick = () => change({[k]: hex}, box); box.append(b); } };
  const y = $('mainColors').scrollLeft, z = $('trimColors').scrollLeft, w = $('fins').scrollLeft; sw($('mainColors'), 'c', 'Main color'); sw($('trimColors'), 't', 'Second color'); $('fins').textContent = '';
  FINISH.forEach(([n], i) => { const b = el('button'); b.setAttribute('aria-label', n); b.setAttribute('aria-pressed', v.p === i); b.append(picture({...v, p: i}, 132)); b.onclick = () => change({p: i}); $('fins').append(b); });
  $('sizes').textContent = ''; for (const s in SIZES) { const b = el('button', '', SIZES[s][0]); b.setAttribute('aria-pressed', v.s === s); b.onclick = () => change({s}); $('sizes').append(b); }
  if (!all) { $('mainColors').scrollLeft = y; $('trimColors').scrollLeft = z; $('fins').scrollLeft = w; } else for (const id of ['mainColors', 'trimColors', 'fins']) $(id).scrollLeft = 0;
}
function change(c) { Object.assign(game.item, c); sfx.put(); drawModel(); drawOpts(); }
function closeLook() { openShelf(game.dept, true); }
$('itAdd').onclick = () => { addToCart({...game.item}); closeLook(); };

/* ---------- what's in the cart ---------- */
const total = l => l.reduce((s, v) => s + priceOf(v), 0), money = n => '$' + n.toLocaleString('en-US');
$('cartBtn').onclick = () => { sfx.tap(); if (game.screen === 'look') closeLook(); showCart(); };
function showCart() {
  const l = cartList(); if (!l.length) return card('Your cart is empty', 'Tap a shelf and pick anything you like.', [['OK']]);
  const g = el('div', 'bag'); l.map((v, i) => [v, i]).reverse().forEach(([v, i]) => { const b = el('button'); b.append(picture(v, 120)); b.setAttribute('aria-label', `Put back ${nameOf(v)}`); b.onclick = () => { kid().bag.splice(i, 1); store_(); sfx.off(); drawCount(); drawList(); fillCart(me.cart, cartList()); const s = $('cardBody').scrollTop; showCart(); $('cardBody').scrollTop = s; }; g.append(b); });
  card(`${l.length} ${l.length === 1 ? 'thing' : 'things'}, ${money(total(l))}`, `You have ${money(kid().money)} in your wallet, and a magic card that never runs out. Tap something to put it back.`, [['Go pay', () => { if (game.screen !== 'shop') toShop(); toTill(); }], ['Keep shopping']], g);
}

/* ---------- the surprise machine: a free random thing ---------- */
async function surprise() {
  if (game.busy) return; game.busy = true; const run = game.run; me.path = []; sfx.crank(); say('surprise'); await wait(1.4); game.busy = false; if (run !== game.run) return;
  const v = stock(pick(Object.keys(DEPTS)), 100 + rand(90000), rand(9999)); if (!v.p) v.p = 1 + rand(8); kid().bag.push(packUp(v)); store_(); sfx.win(); drawCount(true); drawList(); fillCart(me.cart, cartList());
  prize(v, nameOf(v) + '!', 'It popped into your cart.', [['Again!', surprise], ['Keep shopping']]);
}
function prize(v, title, text, btns) { const d = el('div', 'prize'); d.append(picture(v, 400)); card(title, text, btns, d); }

/* ---------- the till ---------- */
const TILL_X = i => -1.35 - i * 1.08;
function startTill() {
  if (!kid().bag.length) { note('Your cart is empty. Pick something first!'); return; }
  screen('till'); newBag(); setCashier('bear', '#17a89d'); game.till = {left: cartList(), done: [], shown: [], sum: 0, auto: 0, paid: false, busy: 0, slide: 1}; $('tillBtns').hidden = false; $('pays').hidden = true; $('payCard').className = ''; $('payCard').style.visibility = $('payWallet').style.visibility = ''; $('scanAll').hidden = game.till.left.length < 5; $('tillHint').textContent = 'Scan your things!'; drawScreen('Welcome!', `${game.till.left.length} things`, '$0'); fillBelt(true); say('scan');
}
function fillBelt() { const t = game.till; while (t.shown.length < Math.min(8, t.left.length)) { const v = t.left[t.shown.length], m = goodMesh(v, t.shown.length > 3 ? 0 : 1), sh = goodShape(v.id).size; m.scale.setScalar(Math.min(.95 / sh.x, 1.15 / sh.y, 1.1 / sh.z) * (v.s === 's' ? .7 : 1)); m.position.set(TILL_X(t.shown.length + 1.5), .08, 0); tillG.add(m); t.shown.push(m); } }
function scanNext() {
  const t = game.till; if (!t || t.paid || !t.left.length || t.busy > (t.auto ? .02 : .12)) return; const v = t.left.shift(), m = t.shown.shift(), quick = t.auto > 6; t.busy = t.auto ? Math.max(.09, .34 - t.auto * .02) : .3; if (t.auto) t.auto++;
  t.sum += priceOf(v); t.done.push(v); t.fly = t.fly || []; t.fly.push({m, t: 0, dur: quick ? .3 : .65, from: m.position.x, v}); sfx.beep(t.done.length % 12); t.flash = 1; drawScreen(nameOf(v), '$' + priceOf(v), money(t.sum)); fillBelt();
  if (!t.left.length) { t.auto = 0; $('tillBtns').hidden = true; readyToPay(); }
}
async function readyToPay() { const run = game.run; await wait(.9); if (run !== game.run) return; 
  const t = game.till, w = $('payWallet'); if (t.job) return customerDone(); $('tillHint').textContent = 'How will you pay?'; w.disabled = kid().money < t.sum; w.textContent = w.disabled ? `Wallet: ${money(kid().money)}, not enough yet` : `Use my wallet: ${money(kid().money)}`; $('pays').hidden = false; say('pay');
}
$('scan').onclick = scanNext; $('scanAll').onclick = () => { sfx.tap(); $('tillBtns').hidden = true; game.till.auto = 1; };
$('payCard').onclick = () => pay(false); $('payWallet').onclick = () => pay(true);
async function pay(wallet) {
  const t = game.till, k = kid(), run = game.run; if (t.paid || wallet && k.money < t.sum) return; t.paid = true; if (wallet) { flyCoins($('wallet'), $('payWallet')); $('payCard').style.visibility = 'hidden'; } else { $('payCard').className = 'go'; $('payWallet').style.visibility = 'hidden'; } await wait(.5); if (run !== game.run) return;
  // Everything is hers from this moment, even if the game is closed now.
  const goal = game.list && game.list.every(has); k.stuff.unshift(...t.done.map(packUp).reverse()); k.bag = []; k.trips++; if (wallet) k.money -= t.sum; drawWallet(); let gift = null; if (goal) { gift = {...basic(pick(Object.keys(GOODS))), p: 9}; k.stuff.unshift(packUp(gift)); game.list = null; } store_();
  sfx.paid(); drawScreen('Thank you!', money(t.sum), 'Paid!'); $('tillHint').textContent = ''; for (let i = 0; i < 3; i++) burst(new T.Vector3(-1.5 + i * 1.7, 2.2, .6), till, 22); say('paid'); await wait(1.7); if (run !== game.run) return; $('pays').hidden = true;
  const s = el('div', 'slip'), rows = new Map(); for (const v of t.done) { const n = nameOf(v), r = rows.get(n) || [0, 0]; r[0]++; r[1] += priceOf(v); rows.set(n, r); }
  for (const [n, [c, p]] of [...rows].slice(0, 60)) { const d = el('div'); d.append(el('span', '', c > 1 ? `${c} × ${n}` : n), el('span', '', money(p))); s.append(d); } if (rows.size > 60) s.append(el('div', '', `and ${rows.size - 60} more`));
  for (const [a, b, c] of [['Total', money(t.sum), 'sum'], wallet ? ['Left in your wallet', money(k.money), ''] : ['Money left', 'Never runs out!', '']]) { const d = el('div', c); d.append(el('span', '', a), el('span', '', b)); s.append(d); }
  const end = () => card('All yours!', '', [['Take it home', openHouse], ['Shop more', () => { Object.assign(me, {x: 6.5, z: 16.5, yaw: PI}); camYaw = PI; toShop(); }]], s);
  if (gift) { sfx.win(); say('gold'); prize(gift, `${nameOf(gift)}!`, 'You found everything on your list, so this golden prize is for you.', [['Wow!', end]]); } else end();
}
function moveTill(dt) {
  const t = game.till; t.busy = Math.max(0, t.busy - dt); if (t.auto) scanNext(); t.shown.forEach((m, i) => { const x = TILL_X(i), d = x - m.position.x; m.position.x += d * Math.min(1, dt * 9); if (i === 0 && Math.abs(d) > .02) belt.material.map.offset.x -= dt * .5; m.rotation.y = .35 + Math.sin(time * 1.5 + i) * .08; });
  t.flash = Math.max(0, (t.flash || 0) - dt * 3); laser.material.opacity = t.flash; laser.position.x = Math.sin(time * 30) * .3;
  for (const f of t.fly || []) { f.t += dt / f.dur; const a = Math.min(1, f.t); if (a < .45) { const k = a / .45; f.m.position.set(lerp(f.from, 0, k), .1 + Math.sin(k * PI) * .15, 0); } else { const k = (a - .45) / .55; f.m.position.set(lerp(0, 2.9, k), lerp(.1, .5, k) + Math.sin(k * PI) * 1.5, .1 * k); f.m.rotation.y += dt * 6; } if (f.t >= 1) { toss(f.m); f.over = true; } }
  if (t.fly && t.fly.some(f => f.over)) { t.fly = t.fly.filter(f => !f.over); fillBag(t.done.slice(0, t.done.length - t.fly.length)); sfx.put(); }
  cashier.position.y = -1.05 + Math.abs(Math.sin(time * 2.4)) * .05 + (t.paid ? Math.abs(Math.sin(time * 9)) * .3 : 0); cashier.rotation.z = Math.sin(time * 1.6) * .03;
  const asp = viewW / viewH, d = Math.max(5.4 / (2 * Math.tan(19 * PI / 180) * asp), 6.4); camera.fov = 38; camera.position.set(.75, 1.9 + d * .16, d); camera.lookAt(.75, asp < 1 ? .35 : .75, 0); camera.updateProjectionMatrix();
}
function leaveTill() { const t = game.till; game.till = null; if (!t) return; t.shown.forEach(toss); (t.fly || []).forEach(f => toss(f.m)); }

/* ---------- pretend jobs: earn money for the wallet ---------- */
function drawWallet(pop) { $('walletSum').textContent = money(kid().money); if (pop) { $('wallet').className = ''; void $('wallet').offsetWidth; $('wallet').className = 'pop'; } }
function flyCoins(from, to) {
  if (calm.matches) return; const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = mid(from), [u, v] = mid(to);
  for (let i = 0; i < 8; i++) { const c = el('i', 'coin'); c.style.left = x - 18 + (Math.random() - .5) * 120 + 'px'; c.style.top = y - 18 + (Math.random() - .5) * 60 + 'px'; c.style.transitionDelay = i * .05 + 's'; document.body.append(c); c.getBoundingClientRect(); c.style.transform = `translate(${u - x}px,${v - y}px) scale(.6)`; setTimeout(() => c.remove(), 760 + i * 50); }
}
const JOBS = {
  till: ['Cashier', 'bread', 14, () => workTill()], stock: ['Shelf helper', 'blocks', 12, () => workStock()],
  bake: ['Baker', 'cupcake', 12, () => workBake()], wash: ['Pet washer', 'puppy', 10, () => workWash()],
};
const payFor = id => JOBS[id][2] + 2 * Math.floor(kid().jobs / 5); // every five finished jobs is a raise
function openJobs(quiet) {
  leaveTill(); screen('jobs'); $('jobList').textContent = '';
  for (const id in JOBS) { const b = el('button'); b.append(picture(basic(JOBS[id][1]), 260), el('span', '', JOBS[id][0]), el('b', 'price', `+${money(payFor(id))}`)); b.onclick = () => { sfx.tap(); game.job = id; game.jobSaid = false; JOBS[id][3](); }; $('jobList').append(b); } if (!quiet) say('jobs');
}
$('goWork').onclick = () => { sfx.hi(); openJobs(); };
// Pay for a finished job, then bring the next one. The work never runs out either.
async function earn(from) {
  const run = game.run, k = kid(), n = payFor(game.job); k.money += n; k.jobs++; store_(); const raise = k.jobs % 5 === 0; flyCoins(from, $('wallet')); sfx.win(); say(raise ? 'raise' : 'earn'); note(raise ? `You got a raise! +${money(n)}` : `You earned ${money(n)}!`, 2.4);
  await wait(.8); if (run !== game.run) return; drawWallet(true); sfx.paid(); await wait(1.8); if (run !== game.run) return; JOBS[game.job][3]();
}
function sayJob() { if (!game.jobSaid) { game.jobSaid = true; say('j-' + game.job); } }
function begin(name, hint) { screen(name); $('order').hidden = $('spots').hidden = true; $('order').textContent = $('spots').textContent = $('picks').textContent = ''; $('jobHint').textContent = hint; sayJob(); }

function workTill() {
  leaveTill(); screen('till'); newBag(); const kind = pick(Object.keys(CRITTERS)), d = pick(Object.keys(DEPTS)); setCashier(kind, pick(['#ff6fae', '#2f6bea', '#8a4fe6', '#ff8a2b', '#17a89d']));
  game.till = {job: true, left: Array.from({length: 3 + rand(3)}, () => basic(pick(DEPT_GOODS[d]))), done: [], shown: [], sum: 0, auto: 0, paid: false, busy: 0}; $('tillBtns').hidden = false; $('scanAll').hidden = $('pays').hidden = true; $('tillHint').textContent = `Scan for the ${kind}!`; drawScreen('Hello!', `${game.till.left.length} things`, '$0'); fillBelt(); sayJob();
}
function customerDone() { const t = game.till; t.paid = true; $('tillHint').textContent = 'Thank you!'; drawScreen('Thank you!', money(t.sum), 'Paid!'); burst(new T.Vector3(-.5, 2, -.6), till, 24); earn($('till')); }

function workStock() {
  begin('stock', 'Tap the one that fits the glowing spot.'); const ids = shuffle(Object.keys(GOODS)).slice(0, 4), run = game.run; let n = 0; $('spots').hidden = false; const spots = ids.map(id => { const d = el('div'); d.append(picture(basic(id), 240)); $('spots').append(d); return d; }); spots[0].className = 'now';
  for (const id of shuffle(ids)) { const b = el('button'); b.setAttribute('aria-label', GOODS[id].name); b.append(picture(basic(id), 200)); b.onclick = () => { if (run !== game.run || n > 3 || b.className === 'used') return; if (id !== ids[n]) { b.className = ''; void b.offsetWidth; b.className = 'no'; return sfx.off(); } b.className = 'used'; spots[n].className = 'in'; sfx.add(); if (++n < 4) spots[n].className = 'now'; else { $('jobHint').textContent = 'The shelf is full!'; earn($('spots')); } }; $('picks').append(b); }
}
const FROST = ['pink', 'yellow', 'sky blue', 'lime', 'purple', 'orange'].map(n => HEX[n]);
function showThing(v) { toss(game.model); const sh = goodShape(v.id).size; game.model = goodMesh(v); game.fit = Math.min(1.75 / sh.y, 1.9 / Math.hypot(sh.x, sh.z)); game.bounce = 1; showroom.add(game.model); }
function workBake() {
  const id = pick(['cupcake', 'donut', 'cake', 'lollipop']), colors = shuffle(FROST).slice(0, 4), fins = shuffle([1, 2, 3, 7]).slice(0, 3), order = {...basic(id), t: '#ffffff', c: pick(colors), p: pick(fins)}, made = {...order, c: '#fff3dc', p: 0}; let over = false;
  begin('bake', 'Make one just like the picture!'); const run = game.run; showroom.background.set('#ffe0ef'); game.spin = .3; $('order').hidden = false; $('order').append(picture(order, 360)); showThing(made);
  const draw = () => { $('picks').textContent = ''; const a = el('div'), b = el('div'); for (const c of colors) { const x = el('button', 'paint'); x.style.background = c; x.setAttribute('aria-label', colorName(c)); x.setAttribute('aria-pressed', made.c === c); x.onclick = () => set({c}); a.append(x); } for (const p of fins) { const x = el('button'); x.setAttribute('aria-label', FINISH[p][0]); x.setAttribute('aria-pressed', made.p === p); x.append(picture({...made, p}, 180)); x.onclick = () => set({p}); b.append(x); } $('picks').append(a, b); };
  const set = c => { if (over || run !== game.run) return; Object.assign(made, c); sfx.put(); showThing(made); draw(); if (made.c === order.c && made.p === order.p) { over = true; $('jobHint').textContent = 'Perfect!'; burst(new T.Vector3(0, 1.6, .5), showroom, 24); earn($('order')); } }; draw(); layout();
}
const mudMat = new T.MeshStandardMaterial({color: '#7a4a2b', roughness: .9});
function workWash() {
  const id = pick(['puppy', 'kitten', 'hamster', 'parrot', 'elephant', 'unicorn', 'turtle', 'penguin']); begin('wash', 'Scrub off the mud!'); showroom.background.set('#d5f1ff'); game.spin = .25; showThing(basic(id)); game.bounce = 0; layout(); lookCamera(0); game.model.updateMatrixWorld(true); camera.updateMatrixWorld();
  const b = new T.Box3().setFromObject(game.model), c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3());
  for (let i = 0; i < 60 && mud.length < 9; i++) { const to = new T.Vector3(c.x + (Math.random() - .5) * s.x * .85, c.y + (Math.random() - .5) * s.y * .85, c.z); ray.set(camera.position, to.sub(camera.position).normalize()); const h = ray.intersectObject(game.model, false)[0]; if (!h || mud.some(m => m.position.distanceTo(h.point) < .24)) continue; const m = new T.Mesh(new T.SphereGeometry(1, 14, 10), mudMat); m.position.copy(h.point); m.scale.set(.15 + Math.random() * .06, .13 + Math.random() * .05, .07); m.lookAt(camera.position); showroom.add(m); mud.push(m); }
}
function scrub(e) {
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, size = Math.max(38, Math.min(viewW, viewH) * .07); let hit = false;
  for (const m of [...mud]) { hitP.copy(m.position).project(camera); if (Math.hypot((hitP.x + 1) / 2 * viewW - x, (1 - hitP.y) / 2 * viewH - y) > size) continue; hit = true; mud.splice(mud.indexOf(m), 1); burst(m.position, showroom, 7); toss(m); noise(.12, .1, 2600); tone(500 + rand(500), 1200, .1, {vol: .07}); }
  if (hit && !mud.length) { $('jobHint').textContent = 'All clean!'; game.bounce = 1; burst(new T.Vector3(0, 1.7, .4), showroom, 26); earn(cv); }
}

/* ---------- at home: put your things anywhere ---------- */
const things = new T.Group(), halo = new T.Mesh(new T.RingGeometry(.9, 1, 40).rotateX(-PI / 2), new T.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: .9, depthWrite: false})); house.add(things, halo);
const walk = {x: 1, z: 1.8, tx: 1, tz: 1.8, yaw: 0, then: null}, view = {x: 0, z: 0, all: false, free: false, d: 0}; const MAX = 150;
const room = () => kid().rooms[game.room];
function enter(x, z) { Object.assign(walk, {x, z, tx: x, tz: z, yaw: 0, then: null}); Object.assign(view, {x, z: z - 1, free: false, d: 0}); }
function openHouse() { hush(); leaveTill(); game.list = null; screen('house'); game.room = Math.min(game.room, kid().rooms.length - 1); enter(1.2, 1.5); dressMe(); drawRoom(); drawTray(); showMap(false); say('house'); if (!kid().stuff.length && !room().items.length) note('Buy things in the store, then put them here!', 4); else if (kid().stuff.length) note('Tap something below to put it in your room.', 4); }
// The mansion from the front: every room is a window you can tap.
function showMap(on, back) {
  $('map').hidden = !on; game.mapBack = on && back; if (!on) return; $('note').hidden = true; select(null); const R = $('rooms'); R.textContent = '';
  kid().rooms.forEach((r, i) => { const [name, wall, trim, floor] = ROOMS[r.look % ROOMS.length], b = el('button', i === game.room && back ? 'here' : ''), p = el('i'); p.style.background = `linear-gradient(${wall} 68%, ${trim} 68% 73%, ${floor} 73%)`; for (const a of r.items.slice(-3)) p.append(picture(unpack(a[0]), 90)); b.append(p, el('span', '', name)); b.onclick = () => { sfx.tap(); enter(1.2, 1.5); goRoom(i, true); showMap(false); if (kid().stuff.length && !room().items.length) note('Tap something below to put it in your room.', 4); }; R.append(b); });
  const b = el('button', 'more', 'Add a room'); b.onclick = () => { enter(1.2, 1.5); goRoom(kid().rooms.length); showMap(false); }; R.append(b); $('map').scrollTop = 0;
}
$('mapBtn').onclick = () => { sfx.tap(); showMap(true, true); };
$('zoom').onclick = () => { sfx.tap(); view.all = !view.all; view.free = false; $('zoom').setAttribute('aria-label', view.all ? 'Go closer' : 'See the whole room'); $('zoom').setAttribute('aria-pressed', view.all); };
function thingMesh(a) { const v = unpack(a[0]), m = goodMesh(v); m.a = a; m.unit = GOODS[v.id].size * 1.25 * SIZES[v.s][1]; m.v = v; setThing(m); things.add(m); return m; }
function setThing(m) { const [, x, y, z, r, s] = m.a; m.position.set(x, y, z); m.rotation.y = r; m.scale.setScalar(m.unit * s); m.updateMatrixWorld(); }
function drawRoom() { while (things.children.length) toss(things.children[0]); select(null); buildRoom(room().look); room().items.forEach(thingMesh); const n = kid().rooms.length; $('roomName').textContent = `${ROOMS[room().look % ROOMS.length][0]}`; $('roomPrev').style.visibility = game.room ? '' : 'hidden'; $('roomNext').setAttribute('aria-label', game.room < n - 1 ? 'Next room' : 'Add a new room'); }
let trayN = 0;
function drawTray() { const R = $('tray'); R.textContent = ''; R.scrollLeft = 0; trayN = 0; if (!kid().stuff.length) return void R.append(el('p', '', room().items.length ? 'Everything is in your rooms.' : 'New things show up here.')); addTray(); }
function addTray() { const s = kid().stuff; for (let n = 0; n < 40 && trayN < s.length; n++) { const str = s[trayN++], v = unpack(str), b = el('button'); b.setAttribute('aria-label', `Put out ${nameOf(v)}`); b.append(picture(v, 140)); b.onclick = () => putOut(str, b); $('tray').append(b); } }
$('tray').onscroll = () => { const R = $('tray'); if (R.scrollLeft + R.clientWidth > R.scrollWidth - 400) addTray(); };
function putOut(str, b) {
  if (room().items.length >= MAX) return note('This room is full! Use the arrow for a new room.', 3); const s = kid().stuff; s.splice(s.indexOf(str), 1); b.remove(); trayN--; if (!s.length) drawTray();
  const a = [str, view.x, 0, view.z, 0, 1]; room().items.push(a); const m = thingMesh(a); findSpot(m); store_(); m.drop = 1; select(m); sfx.put(); $('note').hidden = true;
}
// Look outwards from the middle of the view for the first empty bit of floor.
function findSpot(m) {
  const a = m.a, [cx, cz] = [view.x, view.z], rest = things.children.filter(o => o !== m && o.a[2] < .1).map(o => [o.a, reach(o)]).concat([[[0, walk.tx, 0, walk.tz], [.35, .35]]]), [hx, hz] = reach(m), far = GOODS[m.v.id].name.includes('rug') ? 0 : 160;
  for (let n = 0; n <= far; n++) { const q = Math.sqrt(n) * .55; a[1] = cx + Math.sin(n * 2.4) * q * 1.2; a[3] = cz + Math.cos(n * 2.4) * q; settle(m); if (rest.every(([b, [bx, bz]]) => Math.abs(a[1] - b[1]) > hx + bx + .2 || Math.abs(a[3] - b[3]) > hz + bz + .2)) return; }
  a[1] = cx; a[3] = cz; settle(m);
}
function select(m) { game.sel = m; $('tools').hidden = !m; halo.visible = lines.visible = !!m; if (m) $('tools').querySelector('[data-t=wear]').hidden = !GOODS[m.v.id].wear; }
// Half the width and depth of the floor a thing covers, the way it is turned now.
function reach(m) { const s = goodShape(m.v.id).size, k = m.unit * m.a[5] / 2, side = Math.round(m.a[4] / (PI / 2)) % 2; return side ? [s.z * k, s.x * k] : [s.x * k, s.z * k]; }
// Line things up: edges go to the floor lines, and flat against a wall when they reach one.
function settle(m) {
  const a = m.a, [hx, hz] = reach(m), snap = (v, h) => Math.round((v - h) * 4) / 4 + h, keep = (v, h, lo, hi) => h * 2 > hi - lo ? (lo + hi) / 2 : clamp(v, lo + h, hi - h);
  if (a[2] < .1) { a[1] = snap(a[1], hx); a[3] = snap(a[3], hz); } a[1] = +keep(a[1], hx, -ROOM.x - .2, ROOM.x + .2).toFixed(3); a[3] = +keep(a[3], hz, -ROOM.z - .1, ROOM.z).toFixed(3); setThing(m);
}
let held = null; const backWall = new T.Plane(new T.Vector3(0, 0, 1), ROOM.z + .1);
function grab(e) { if (!$('map').hidden) return; aimRay(e); const h = ray.intersectObjects(things.children, false)[0]; held = null; if (h) { held = {m: h.object, dx: 0, dz: 0, first: game.sel !== h.object}; if (ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -h.object.a[2]), hitP)) { held.dx = h.object.a[1] - hitP.x; held.dz = h.object.a[3] - hitP.z; } } }
function dragThing(e, dx, dy) {
  // Dragging the floor slides the view around the big room.
  if (!held) { const k = 2 * view.d * Math.tan(camera.fov * PI / 360) / (camera.free ? camera.free.h : viewH); view.x -= dx * k; view.z -= dy * k * 1.6; view.free = true; return; } held.at = {clientX: e.clientX, clientY: e.clientY}; const m = held.m; if (game.sel !== m) select(m); aimRay(e); const others = things.children.filter(o => o !== m); let y = 0, ok = ray.ray.intersectPlane(ground, hitP); if (!ok && !others.length) return;
  // Things can stand on top of other things: a cake on a table, a teddy on a bed.
  const x = ok ? hitP.x + held.dx : m.a[1], z = ok ? hitP.z + held.dz : m.a[3], hit = ray.intersectObjects(others, false).find(h => h.face.normal.clone().transformDirection(h.object.matrixWorld).y > .6 && h.point.y > .12); if (hit) { const o = hit.object.a; m.a[1] = Math.abs(hit.point.x - o[1]) < .2 ? o[1] : hit.point.x; m.a[3] = Math.abs(hit.point.z - o[3]) < .2 ? o[3] : hit.point.z; y = hit.point.y; } else { m.a[1] = x; m.a[3] = z; } m.a[2] = +y.toFixed(2); settle(m);
}
function drop(d, tap, e) {
  if (held) { if (tap) { select(held.first ? held.m : null); sfx.tap(); if (game.sel) game.sel.drop = .35; } else { store_(); sfx.put(); } held = null; return; }
  if (tap) { if (game.sel) return select(null); aimRay(e); const go = ray.ray.intersectPlane(ground, hitP); walk.then = null; view.free = false;
    if (!go || hitP.z < -ROOM.z) { const w = ray.ray.intersectPlane(backWall, hitP); if (w && Math.abs(Math.abs(hitP.x) - DOOR) < 1.2 && hitP.y < 3.9) { const s = Math.sign(hitP.x); sfx.tap(); walk.tx = s * DOOR; walk.tz = -ROOM.z + .5; walk.then = () => { const n = kid().rooms.length; enter(-s * DOOR, -ROOM.z + 1.4); goRoom((game.room + s + n) % n, true); }; return; } }
    if (go) { walk.tx = clamp(hitP.x, -ROOM.x + .4, ROOM.x - .4); walk.tz = clamp(hitP.z, -ROOM.z + .5, ROOM.z - .1); } }
}
$('tools').onclick = e => {
  const t = e.target.dataset.t, m = game.sel; if (!t || !m) return; const a = m.a;
  if (t === 'turn') a[4] = square(a[4] + PI / 2); if (t === 'big') a[5] = Math.min(3, +(a[5] * 1.25).toFixed(2)); if (t === 'small') a[5] = Math.max(.3, +(a[5] / 1.25).toFixed(2)); sfx[t === 'away' ? 'off' : 'put']();
  if (t === 'away' || t === 'wear') { room().items.splice(room().items.indexOf(a), 1); kid().stuff.unshift(a[0]); if (t === 'wear') kid().wear[GOODS[m.v.id].wear[0]] = a[0]; select(null); toss(m); drawTray(); if (t === 'wear') { dressMe(); sfx.win(); note('Looking good!'); } } else settle(m); store_();
};
function goRoom(n, quiet) { if (n >= kid().rooms.length) { kid().rooms.push({look: kid().rooms.length % ROOMS.length, items: [], big: 1}); note('A brand new room!'); sfx.win(); store_(); } else if (!quiet) sfx.tap(); view.free = false; game.room = n; drawRoom(); }
$('roomPrev').onclick = () => goRoom(Math.max(0, game.room - 1)); $('roomNext').onclick = () => goRoom(game.room + 1);
$('paint').onclick = () => { room().look = (room().look + 1) % ROOMS.length; store_(); sfx.put(); drawRoom(); };
function moveHouse(dt) {
  const dx = walk.tx - walk.x, dz = walk.tz - walk.z, d = Math.hypot(dx, dz), go = d > .05; if (go) { const s = Math.min(d, 4.2 * dt); walk.x += dx / d * s; walk.z += dz / d * s; walk.yaw = turnTo(walk.yaw, Math.atan2(dx, dz), dt * 8); } else walk.yaw = turnTo(walk.yaw, 0, dt * 3); if (!go && walk.then) { const f = walk.then; walk.then = null; f(); }
  const g = me.P.g; g.visible = true; g.position.set(walk.x, 0, walk.z); g.rotation.y = walk.yaw; walkShopper(me.P, time, go ? 3 : 0);
  for (const m of things.children) if (m.drop > 0) { m.drop = Math.max(0, m.drop - dt * 2.4); m.position.y = m.a[2] + Math.abs(Math.sin(m.drop * PI * 1.5)) * m.drop * 1.1; } if (game.sel) { const s = goodShape(game.sel.v.id).size; halo.scale.setScalar(Math.max(.35, Math.max(s.x, s.z) * game.sel.unit * game.sel.a[5] * .62)); halo.position.set(game.sel.a[1], game.sel.a[2] + .04, game.sel.a[3]); }
  const asp = camera.aspect, f = 40, tan = Math.tan(f * PI / 360), tall = asp < 1, p = view.all ? .55 : tall ? .6 : .46, dist = view.all ? Math.max(9 / tan / asp + 3, 22) : clamp(Math.max(6 / tan / asp, 3.4 / tan + 3), 12, 17), first = !view.d;
  // Moving a thing to the edge of the screen slides the view along with it.
  if (held && held.at && camera.free && !view.all) { const q = camera.free, edge = v => Math.max(0, v - .72) - Math.max(0, .28 - v), px = edge(held.at.clientX / q.w), pz = edge(held.at.clientY / q.h); if (px || pz) { view.x += px * dt * 26; view.z += pz * dt * 26; view.free = true; dragThing(held.at, 0, 0); } }
  const ease = first ? 1 : Math.min(1, dt * 5); if (!view.free && !game.sel) { view.x = lerp(view.x, walk.x, ease); view.z = lerp(view.z, walk.z - 1, ease); }
  const side = Math.max(0, ROOM.x + 1 - dist * tan * asp); view.x = clamp(view.x, -side, side); view.z = clamp(view.z, -ROOM.z + 1.5, ROOM.z - 2);
  view.d = lerp(view.d, dist, ease); view.cx = lerp(first ? 0 : view.cx, view.all ? 0 : view.x, first ? 1 : Math.min(1, dt * 12)); view.cz = lerp(first ? 0 : view.cz, view.all ? -1 : view.z, first ? 1 : Math.min(1, dt * 12)); const cy = view.all ? 1.2 : .8;
  camera.fov = f; camera.position.set(view.cx, cy + Math.sin(p) * view.d, view.cz + Math.cos(p) * view.d); camera.lookAt(view.cx, cy, view.cz); camera.updateProjectionMatrix();
}

/* ---------- confetti ---------- */
const bits = [], calm = matchMedia('(prefers-reduced-motion: reduce)'), starTex = paintTex(64, 64, c => { c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 13 : 30, a = i * PI / 5 - PI / 2; c.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } c.fill(); }), bitMats = ['#ff6b57', '#17a89d', '#8a4fe6', '#ff6fae', '#ffffff'].map(color => new T.SpriteMaterial({map: starTex, color, transparent: true, depthWrite: false}));
function burst(pos, scene, n) { if (calm.matches) n = 5; for (let i = 0; i < n; i++) { const s = new T.Sprite(pick(bitMats)); s.position.copy(pos); s.scale.setScalar(.15 + Math.random() * .22); scene.add(s); const a = Math.random() * TAU, r = Math.random() * 2; bits.push({s, v: new T.Vector3(Math.cos(a) * r, 2 + Math.random() * 2.4, Math.sin(a) * r * .5), life: 2}); } }
function clearBits() { bits.forEach(b => b.s.removeFromParent()); bits.length = 0; }

/* ---------- every frame ---------- */
function layout() {
  viewW = cv.clientWidth || innerWidth; viewH = cv.clientHeight || innerHeight; const dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.floor(viewW * dpr) || cv.height !== Math.floor(viewH * dpr)) { renderer.setPixelRatio(dpr); renderer.setSize(viewW, viewH, false); } camera.aspect = viewW / viewH;
  // Keep the shopper or the thing in the part of the screen that nothing covers.
  let r = null; if (game.screen === 'home') { const p = ($('menu').hidden ? $('closet') : $('menu')).getBoundingClientRect(), side = p.top < viewH * .35 && viewW > viewH || viewW > viewH; r = side ? {x: 0, y: viewH * .12, w: p.left, h: viewH * .88} : {x: 0, y: $('home').querySelector('h1').getBoundingClientRect().bottom, w: viewW, h: Math.max(130, p.top - $('home').querySelector('h1').getBoundingClientRect().bottom)}; }
  if (game.screen === 'look') { const p = $('opts').getBoundingClientRect(); r = viewW > viewH ? {x: 0, y: 70, w: p.left, h: viewH - 70} : {x: 0, y: 150, w: viewW, h: Math.max(140, p.top - 150)}; }
  if (game.screen === 'wash') r = {x: 0, y: 90, w: viewW, h: viewH - 100};
  if (game.screen === 'bake') { const top = $('picks').getBoundingClientRect().top, wide = viewW > viewH; r = wide && viewH < 480 ? {x: viewW * .14, y: 60, w: viewW * .38, h: viewH - 70} : {x: wide ? 0 : viewW * .12, y: wide ? 120 : 190, w: wide ? viewW : viewW * .88, h: Math.max(130, top - (wide ? 120 : 190))}; }
  if (game.screen === 'house') { const h = $('tray').getBoundingClientRect().top; r = {x: 0, y: 0, w: viewW, h}; }
  if (r) { camera.aspect = r.w / r.h; camera.setViewOffset(r.w, r.h, -r.x, -r.y, viewW, viewH); } else camera.clearViewOffset(); camera.free = r;
}
addEventListener('resize', () => { layout(); snapCam = true; }); if (window.ResizeObserver) { const ro = new ResizeObserver(layout); for (const id of ['cv', 'menu', 'closet', 'opts', 'picks']) ro.observe($(id)); }
function homeCamera() { const a = camera.aspect, f = 2 * Math.tan(17 * PI / 180), d = Math.max(2.7 / f / Math.max(a, .1), 2.5 / f), x = me.x + .55; camera.fov = 34; camera.position.set(x, 1.45, me.z + d + .4); camera.lookAt(x, 1.05, me.z); camera.updateProjectionMatrix(); }
function lookCamera(dt) { const m = game.model; if (!m) return; if (!down && game.screen !== 'wash') game.spin += dt * .55; game.bounce = Math.max(0, game.bounce - dt * 2.5); m.rotation.y = game.spin; m.scale.setScalar(game.fit * (1 + Math.sin(game.bounce * PI * 2) * .08 * game.bounce)); const a = camera.aspect, d = Math.max(2.9 / (2 * Math.tan(16 * PI / 180)), 2.5 / (2 * Math.tan(16 * PI / 180) * a)); camera.fov = 32; camera.position.set(0, .8 + d * .28, d); camera.lookAt(0, .72, 0); camera.updateProjectionMatrix(); }
function step(dt) {
  time += dt; for (let i = waits.length - 1; i >= 0; i--) { const w = waits[i]; if ((w.t -= dt) <= 0) { waits.splice(i, 1); w.ok(); } } if (noteT > 0 && (noteT -= dt) <= 0) $('note').hidden = true; music(dt);
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.life -= dt; b.v.y -= 5 * dt; b.s.position.addScaledVector(b.v, dt); if (b.life <= 0) { b.s.removeFromParent(); bits.splice(i, 1); } }
  const s = game.screen;
  if (s === 'home' || s === 'shop') { if (s === 'shop') { if ($('card').hidden) moveMe(dt); if (game.screen !== 'shop') return; drawAct(); drawTrail(dt); shopCamera(dt); } else { dots.count = 0; me.P.g.visible = true; homeCamera(); } placeMe(); moveCrowd(dt, time, s === 'shop' ? me : {x: 99, z: 99}); giants.forEach((g, i) => { g.rotation.y = Math.sin(time * .5 + i) * .5; }); }
  else if (['look', 'bake', 'wash'].includes(s)) lookCamera(dt); else if (s === 'till' && game.till) moveTill(dt); else if (s === 'house') moveHouse(dt);
}
function draw() { if (jobs.size) drawJobs(game.screen === 'shelf' ? 14 : 7); const s = {home: store, shop: store, look: showroom, bake: showroom, wash: showroom, till, house}[game.screen]; if (s) renderer.render(s, camera); }

/* ---------- buttons that are always there ---------- */
$('back').onclick = () => { sfx.tap(); if (game.mapBack) return showMap(false); if (game.screen === 'look') return closeLook(); if (WORK.includes(game.screen) || game.till && game.till.job) { hush(); return openJobs(true); } if (game.screen === 'till') { if (game.till && !game.till.paid) { leaveTill(); hush(); return toShop(); } leaveTill(); } goHome(); };
$('sound').onclick = () => { save.sound = !save.sound; $('sound').setAttribute('aria-pressed', save.sound); if (!save.sound) hush(); else { audio(); sfx.tap(); } store_(); };
document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : save.sound && AC.resume(); });

/* ---------- filling the whole screen (same as the other games) ---------- */
const asApp = navigator.standalone || ['standalone', 'fullscreen'].some(m => matchMedia(`(display-mode: ${m})`).matches), apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, framed = window.self !== window.top; let installAsk = null;
function fullButton() { $('full').hidden = !!asApp || !!document.fullscreenElement || !(installAsk || apple && !framed || document.fullscreenEnabled); $('full').textContent = installAsk || apple && !framed ? 'Add to home screen' : 'Full screen'; }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installAsk = e; fullButton(); }); addEventListener('appinstalled', () => { installAsk = null; fullButton(); }); document.addEventListener('fullscreenchange', fullButton);
$('full').onclick = () => { sfx.tap(); if (installAsk) { installAsk.prompt(); installAsk = null; fullButton(); } else if (apple && !framed) card('Play on the whole screen', 'Tap the Share button (it may be under the three dots), then Add to Home Screen, then Add. Open the game from its new picture.', [['Got it']]); else document.documentElement.requestFullscreen({navigationUI: 'hide'}).catch(() => {}); };

/* ---------- start ---------- */
buildStore(); buildGrid(); buildCrowd(); buildTill(); $('sound').setAttribute('aria-pressed', save.sound); $('eyes').setAttribute('aria-pressed', save.eyes);
layout(); goHome(); fullButton(); let welcomed = false; addEventListener('pointerup', () => { if (!welcomed) { welcomed = true; setTimeout(() => { if (game.screen === 'home') say('hello'); }, 200); } });
if (document.fonts) document.fonts.load('40px Chango').then(() => { redrawText(); layout(); }).catch(() => {});
let lastT = 0; function frame(t) { const dt = Math.min(.05, (t - lastT) / 1000 || 0); lastT = t; if (!document.hidden && !game.off) { step(dt); draw(); } requestAnimationFrame(frame); } requestAnimationFrame(frame);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active && r.active.postMessage('fill')).catch(() => {});
