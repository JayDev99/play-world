// Cat and mouse: hide and seek. The rules, controls, sound and screens. Models are in models.js.
const $ = id => document.getElementById(id);
const rand = n => Math.floor(Math.random() * n), pick = a => a[rand(a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ROUNDS = 3; // finds needed to finish a room

/* ---------- saved on this device only ---------- */
const KEY = 'catmouse-v1';
const save = {coat: 'ginger', hat: '', hats: [], tricky: false, two: false, sound: true};
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }

/* ---------- sound ---------- */
let AC = null, master = null, musicTimer = 0, musicStep = 0;
const clips = {};
let talking = null, sayId = 0;
function audio() {
  if (!save.sound) return null;
  try {
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.connect(AC.destination); }
    if (AC.state === 'suspended') AC.resume();
  } catch (e) { return null; }
  return AC;
}
function tone(f0, f1, dur, {type = 'sine', vol = 0.15, at = 0, pan = 0} = {}) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(master); } else g.connect(master);
  o.start(t); o.stop(t + dur + 0.05);
}
const sfx = {
  squeak(vol = 0.2, pan = 0) { [0, 0.13, 0.32].forEach(at => tone(1500 + rand(250), 2700, 0.1, {type: 'triangle', vol, at, pan})); },
  meow() { tone(520, 820, 0.18, {type: 'sawtooth', vol: 0.05}); tone(820, 380, 0.4, {type: 'sawtooth', vol: 0.05, at: 0.16}); },
  step() { tone(170, 90, 0.06, {vol: 0.05}); },
  open() { tone(220, 520, 0.16, {type: 'triangle', vol: 0.14}); },
  nope() { tone(330, 250, 0.16, {type: 'triangle', vol: 0.12}); tone(250, 180, 0.22, {type: 'triangle', vol: 0.12, at: 0.17}); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.24, {type: 'triangle', vol: 0.16, at: i * 0.1})); },
  scamper() { for (let i = 0; i < 12; i++) tone(500 + rand(200), 300, 0.04, {type: 'triangle', vol: 0.09, at: i * 0.09, pan: -0.9 + i * 0.16}); },
  tap() { tone(600, 760, 0.07, {type: 'triangle', vol: 0.09}); },
};
// Quiet tiptoe tune while the cat is looking.
const TUNE = [262, 0, 330, 0, 392, 0, 330, 0, 294, 0, 349, 0, 440, 392, 349, 0, 262, 0, 330, 0, 392, 0, 523, 0, 494, 440, 392, 349, 330, 0, 0, 0];
function music(dt) {
  if (game.phase !== 'seek' || !save.sound || !AC) return;
  if ((musicTimer -= dt) > 0) return;
  musicTimer = 0.24;
  const f = TUNE[musicStep++ % TUNE.length];
  if (f) tone(f, f, 0.12, {type: 'triangle', vol: 0.028});
  if (musicStep % 4 === 1) tone(f ? f / 2 : 131, f ? f / 2 : 131, 0.16, {vol: 0.035});
}
async function say(id) {
  const a = audio(); if (!a) return;
  const mine = ++sayId;
  try {
    clips[id] = clips[id] || fetch('voice/' + id + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => a.decodeAudioData(b, ok, no)));
    const buf = await clips[id];
    if (mine !== sayId || !save.sound) return;
    if (talking) try { talking.stop(); } catch (e) {}
    talking = a.createBufferSource(); talking.buffer = buf; talking.connect(master); talking.start();
  } catch (e) { delete clips[id]; }
}

/* ---------- little pictures ---------- */
const PAW = '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="16" rx="6" ry="5"/><circle cx="4.5" cy="10" r="2.5"/><circle cx="9" cy="5.5" r="2.6"/><circle cx="15" cy="5.5" r="2.6"/><circle cx="19.5" cy="10" r="2.5"/></svg>';
const CHEESE = '<svg viewBox="0 0 32 32"><path d="M3 18 24 6q5 3 5 12z" fill="#ffdc6b"/><path d="M3 18h26v9H3z" fill="#ffc933"/><g fill="#d99a10"><circle cx="10" cy="22.5" r="2.2"/><circle cx="20" cy="24" r="1.8"/><circle cx="21" cy="13" r="2"/><path d="M29 19v5a2.5 2.5 0 0 1 0-5"/></g></svg>';
const ROOM_ART = {
  living: ['#d9542f', '<path fill="#fff" d="M12 26q0-8 8-8h24q8 0 8 8v6H12z"/><path fill="#ffe0b8" d="M5 31q0-5 5-5t5 5v5h34v-5q0-5 5-5t5 5v16H5z"/><path fill="#fff" d="M10 47h6v6h-6zM48 47h6v6h-6z"/>'],
  kitchen: ['#17857c', '<path fill="#fff" d="M12 26h40v20q0 8-8 8H20q-8 0-8-8z"/><path fill="#b8efe8" d="M10 20h44v6H10zM27 13h10v6H27z"/><path fill="#fff" d="M4 30h8v6H4zM52 30h8v6h-8z"/>'],
  garden: ['#3d8a3f', '<path fill="#c9f0b8" d="M29 34h6v22h-6z"/><g fill="#fff"><circle cx="32" cy="12" r="8"/><circle cx="44" cy="20" r="8"/><circle cx="40" cy="33" r="8"/><circle cx="24" cy="33" r="8"/><circle cx="20" cy="20" r="8"/></g><circle cx="32" cy="24" r="7" fill="#ffc933"/>'],
  bedroom: ['#5a4bb5', '<path fill="#fff" d="M42 45A22 22 0 1 1 30 9a18 18 0 0 0 12 36z"/><path fill="#ffc933" d="m48 12 3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z"/>'],
};

/* ---------- 3D setup ---------- */
const game = {phase: 'home', room: null, mouseAt: -1, found: 0, wrong: 0, idle: 0, eyes: false, target: null, heat: -1, heatSaid: 0, spoke: 0, listens: 0, busy: false, run: 0, first: false};
const cv = $('cv');
let renderer, viewW = innerWidth, viewH = innerHeight; // the size the canvas really has, also in a home screen app
try { renderer = new T.WebGLRenderer({canvas: $('cv'), antialias: (devicePixelRatio || 1) < 2, powerPreference: 'high-performance'}); }
catch (e) { note('This device can\'t show the 3D rooms. Try another phone, tablet or computer.', 0); throw e; }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), camera = new T.PerspectiveCamera(45, 1, 0.08, 80);
scene.add(camera);
const hemi = new T.HemisphereLight('#ffffff', '#ffd9b0', 1.5), sun = new T.DirectionalLight('#fff4e0', 2.2), lamp = new T.PointLight('#ffd98a', 0, 9, 1.2);
sun.position.set(-5, 12, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, {left: -11, right: 11, top: 11, bottom: -9, near: 1, far: 32});
scene.add(hemi, sun, lamp);

const cat = {x: 0, z: 2, yaw: 0, walk: 0, speed: 0, duck: 0, m: null};
const mouse = {m: buildMouse(), anim: null}; mouse.m.visible = false; scene.add(mouse.m);
const peek = buildPeekTail(); peek.visible = false; scene.add(peek);
const halo = new T.Mesh(new T.RingGeometry(0.9, 1.04, 48), new T.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false}));
halo.rotation.x = -Math.PI / 2; halo.visible = false; scene.add(halo);
const paws = new T.Group(); camera.add(paws);
let silly = null;

function free(obj) {
  scene.remove(obj);
  obj.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) { o.material.map.dispose(); o.material.dispose(); } });
}
function dressCat() {
  if (cat.m) free(cat.m.g);
  const coat = COATS.find(c => c.id === save.coat) || COATS[0];
  cat.m = buildCat(coat, save.hats.includes(save.hat) ? save.hat : ''); scene.add(cat.m.g);
  paws.clear();
  for (const s of [-1, 1]) { const p = group(paws, s * 0.3, -0.48, -0.95); put(p, ball(0.13, coat.fur, 1, 0.8, 1.7), 0, 0, 0.12); put(p, ball(0.11, coat.belly, 1.05, 0.7, 0.9), 0, 0, -0.1); }
  document.body.style.setProperty('--fur', coat.fur);
}
function loadRoom(id) {
  if (game.room && game.room.id === id) { game.room.spots.forEach(s => { s.target = 0; }); return; }
  if (game.room) free(game.room.g);
  game.room = buildRoom(id); scene.add(game.room.g);
  const n = game.room.R.night;
  scene.background = new T.Color(game.room.R.sky);
  hemi.intensity = n ? 0.75 : 1.5; hemi.color.set(n ? '#b9b4ff' : '#ffffff'); hemi.groundColor.set(n ? '#5a4b9a' : '#ffe2c4');
  sun.intensity = n ? 0.9 : 2.2; sun.color.set(n ? '#aab4ff' : '#fff4e0'); lamp.intensity = n ? 9 : 0;
}

/* ---------- sparkles ---------- */
const bits = [];
function shapeTex(kind, color) {
  return paint(64, 64, c => {
    c.fillStyle = color; c.beginPath();
    if (kind === 'heart') { c.moveTo(32, 56); c.bezierCurveTo(-10, 26, 14, -4, 32, 18); c.bezierCurveTo(50, -4, 74, 26, 32, 56); }
    else if (kind === 'note') { c.ellipse(22, 48, 12, 9, 0, 0, 7); c.rect(28, 8, 6, 40); c.rect(28, 8, 22, 9); }
    else for (let i = 0; i < 10; i++) { const r = i % 2 ? 13 : 30, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); }
    c.fill();
  });
}
const TEX = {heart: shapeTex('heart', '#ff4d6d'), star: shapeTex('star', '#ffc933'), star2: shapeTex('star', '#ffffff'), note: shapeTex('note', '#3a1f3d')};
function burst(pos, kinds, n, power = 2.6) {
  for (let i = 0; i < n; i++) {
    const s = new T.Sprite(new T.SpriteMaterial({map: TEX[pick(kinds)], transparent: true, depthWrite: false}));
    s.position.copy(pos); s.scale.setScalar(0.22 + Math.random() * 0.2); scene.add(s);
    const a = Math.random() * 6.28;
    bits.push({s, v: new T.Vector3(Math.cos(a) * power * Math.random(), power * (0.6 + Math.random() * 0.7), Math.sin(a) * power * Math.random()), life: 1.4});
  }
}

/* ---------- waiting that stops when the player leaves ---------- */
const waits = [];
function wait(sec) { const run = game.run; return new Promise(ok => waits.push({t: sec, run, ok})); }
let noteT = 0;
function note(text, sec = 1.8) { $('note').textContent = text; $('note').hidden = !text; noteT = sec || Infinity; }

/* ---------- a game ---------- */
function newRun() { game.run++; waits.length = 0; bits.forEach(b => scene.remove(b.s)); bits.length = 0; if (silly) { free(silly); silly = null; } peek.visible = mouse.m.visible = halo.visible = false; mouse.anim = null; $('cover').hidden = $('card').hidden = true; note(''); }
function startRoom(id) {
  newRun(); audio(); loadRoom(id);
  game.found = 0; game.mouseAt = -1; game.heat = -1; game.eyes = false; $('eyes').setAttribute('aria-pressed', 'false');
  Object.assign(cat, {x: 0, z: 2.2, yaw: Math.PI}); game.target = null;
  $('home').hidden = true; $('hud').hidden = false; drawCheese();
  snapCamera = true;
  nextHide();
}
function goHome() {
  newRun(); game.phase = 'home'; loadRoom(game.room ? game.room.id : 'living'); game.target = null;
  Object.assign(cat, {x: 0, z: 1.6, yaw: 0.25});
  $('hud').hidden = true; $('home').hidden = false; $('menu').hidden = false; $('closet').hidden = true; snapCamera = true;
}
async function nextHide() {
  const run = game.run, two = save.two;
  game.phase = 'hide'; game.wrong = game.idle = game.listens = 0; game.busy = true; game.target = null; game.heat = -1;
  peek.visible = false; game.room.spots.forEach(s => { s.target = 0; s.checked = false; });
  setHud(false);
  if (two) {
    card('Mouse player, your turn!', 'Cat player, close your eyes. Mouse player, tap a place to hide.', [], '', true);
    say('hide');
    mouse.m.position.set(0, 0, 2.2); mouse.m.rotation.y = 0; mouse.m.visible = true;
    game.phase = 'pick'; game.busy = false; return;
  }
  $('cover').hidden = false; $('cover').className = ''; $('count').textContent = '';
  say('count');
  await wait(0.9); if (run !== game.run) return;
  for (const n of ['1', '2', '3']) { $('count').textContent = n; if (n === '1') sfx.scamper(); await wait(0.62); if (run !== game.run) return; }
  hideMouse();
  $('cover').className = 'out'; beginSeek();
  await wait(0.5); if (run === game.run) $('cover').hidden = true;
}
function hideMouse(i) {
  const last = game.mouseAt, n = game.room.spots.length;
  if (i === undefined) do i = rand(n); while (i === last || game.room.spots[i].checked && i !== last && game.room.spots.some((s, k) => k !== last && !s.checked));
  game.mouseAt = i; mouse.m.visible = false;
  const s = game.room.spots[i];
  peek.visible = !save.tricky;
  peek.position.set(s.x, 0, s.z).add(new T.Vector3(s.r * 0.62, 0, s.r * 0.72).applyAxisAngle(UP, s.g.rotation.y)); peek.rotation.y = s.g.rotation.y;
}
const UP = new T.Vector3(0, 1, 0);
async function mousePicks(i) {
  const run = game.run, s = game.room.spots[i];
  game.phase = 'hide'; game.busy = true; s.target = 1; $('card').hidden = true; sfx.scamper();
  mouse.anim = {t: 0, dur: 0.9, from: mouse.m.position.clone(), to: s.pop.clone(), hop: 1.6};
  await wait(1); if (run !== game.run) return;
  hideMouse(i); peek.visible = false; s.target = 0; sfx.squeak(0.1);
  await wait(0.7); if (run !== game.run) return;
  say('pass');
  card('The mouse is hiding!', 'Give this to the cat player.', [['I\'m the cat', () => { $('card').hidden = true; if (!save.tricky) peek.visible = true; beginSeek(); }]]);
}
function beginSeek() {
  game.phase = 'seek'; game.busy = false; setHud(true); game.spoke = 0;
  say(game.found ? 'ready' : 'go');
  if (!game.first) { game.first = true; note('Tap something to look inside', 4); }
}
function setHud(on) { $('heat').style.visibility = $('listen').parentNode.style.visibility = $('stick').style.visibility = on ? '' : 'hidden'; $('look').hidden = true; }
function drawCheese() { $('cheeses').innerHTML = [0, 1, 2].map(i => i < game.found ? CHEESE : CHEESE.replace('<svg', '<svg class="no"')).join(''); }

async function lookIn(s) {
  if (game.busy || game.phase !== 'seek') return;
  const run = game.run; game.busy = true; game.target = null; game.idle = 0; $('look').hidden = true; halo.visible = false;
  cat.yaw = Math.atan2(s.x - cat.x, s.z - cat.z); cat.duck = 1;
  await wait(0.3); if (run !== game.run) return;
  s.target = 1; sfx.open();
  await wait(0.4); if (run !== game.run) return;
  if (s.i === game.mouseAt) return foundMouse(s, run);
  s.checked = true; game.wrong++;
  const kind = Math.random() < 0.6 ? pick(Object.keys(SILLY)) : null;
  if (kind) {
    silly = SILLY[kind](); scene.add(silly); silly.position.copy(s.pop);
    silly.userData.anim = {t: 0, dur: 0.55, from: s.pop.clone(), to: s.land.clone(), hop: 1.3}; silly.rotation.y = s.g.rotation.y;
    say(kind); note({sock: 'Silly! That\'s a sock!', yarn: 'It\'s a ball of yarn!', duck: 'Quack! A rubber duck!', fly: 'Ooh, a butterfly!'}[kind], 2.2);
    await wait(2.2); if (run !== game.run) return;
    free(silly); silly = null;
  } else { sfx.nope(); say('nope'); note('Nope, not in here!', 1.6); await wait(1.4); if (run !== game.run) return; }
  s.target = 0; cat.duck = 0; game.busy = false; game.spoke = 2;
  // In Tricky the mouse sneaks somewhere new after two wrong looks (but never when a friend hid it).
  if (save.tricky && !save.two && game.wrong % 2 === 0) { hideMouse(); sfx.scamper(); say('move'); note('The mouse is on the move!', 2.2); }
  else if (game.wrong >= 3) hint();
}
async function foundMouse(s, run) {
  game.phase = 'found'; peek.visible = false; setHud(false);
  mouse.m.visible = true; mouse.m.position.copy(s.pop);
  const to = s.land.clone(); mouse.anim = {t: 0, dur: 0.6, from: s.pop.clone(), to, hop: 1.8, dance: true};
  mouse.m.rotation.y = s.g.rotation.y; sfx.squeak(0.2); burst(s.pop, ['heart', 'star', 'star2'], 24);
  note('You found me!', 2.4); say('found');
  game.found++; drawCheese();
  await wait(0.5); if (run !== game.run) return;
  sfx.win(); cat.duck = 0;
  await wait(2.3); if (run !== game.run) return;
  s.target = 0; $('note').hidden = true;
  if (game.found >= ROUNDS) return winRoom();
  mouse.anim = {t: 0, dur: 0.8, from: mouse.m.position.clone(), to: new T.Vector3(0, 0, 1), hop: 0.6, run: true}; sfx.scamper();
  await wait(0.85); if (run !== game.run) return;
  mouse.m.visible = false; nextHide();
}
function winRoom() {
  game.phase = 'win'; sfx.win(); sfx.meow();
  const hat = game.room.R.hat, isNew = !save.hats.includes(hat);
  if (isNew) { save.hats.push(hat); save.hat = hat; store(); dressCat(); drawCloset(); }
  burst(new T.Vector3(cat.x, 1.8, cat.z), ['heart', 'star', 'star2'], 40, 4);
  if (isNew) say('hat');
  card(isNew ? 'You won a hat!' : 'You did it!', isNew ? HATS[hat] + ' for your cat. You found the mouse 3 times.' : 'You found the mouse 3 times.',
    [['Play again', () => startRoom(game.room.id)], ['Pick a room', goHome]], CHEESE.repeat(3));
}
function card(title, text, btns, art = '', clear = false) {
  $('cardTitle').textContent = title; $('cardText').textContent = text; $('cardArt').innerHTML = art; $('cardBtns').textContent = '';
  btns.forEach(([label, go], i) => { const b = document.createElement('button'); b.className = i ? 'btn plain' : 'btn'; b.textContent = label; b.onclick = () => { sfx.tap(); go(); }; $('cardBtns').append(b); });
  $('card').className = clear ? 'clear' : ''; $('card').hidden = false;
}

/* ---------- clues ---------- */
function hint() {
  const s = game.room.spots[game.mouseAt]; if (!s) return;
  // Sound comes from the left or right of where the cat is facing.
  const dx = s.x - cat.x, dz = s.z - cat.z, d = Math.hypot(dx, dz), yaw = game.eyes ? cat.yaw : Math.PI;
  const right = (-dx * Math.cos(yaw) + dz * Math.sin(yaw)) / (d || 1);
  sfx.squeak(clamp(0.32 - d * 0.018, 0.08, 0.3), clamp(right, -1, 1) * 0.9);
  s.jiggle = save.tricky ? 0.5 : 1.3;
  if (!save.tricky) burst(new T.Vector3(s.x, s.y + 1, s.z).addScaledVector(s.front, 0.6), ['note'], 3, 1.6);
}
function updateHeat(dt) {
  const s = game.room.spots[game.mouseAt]; if (!s || game.busy) return;
  const d = Math.hypot(s.stand.x - cat.x, s.stand.z - cat.z), level = d < 1.6 ? 5 : d < 3 ? 4 : d < 5 ? 3 : d < 7.5 ? 2 : 1;
  game.spoke -= dt;
  if (level === game.heat) return;
  const up = level > game.heat && game.heat > 0; game.heat = level;
  const c = ['', '#3f8fe0', '#4aa7c9', '#f0a020', '#f0662f', '#e8364f'][level];
  $('heatWord').textContent = ['', 'Cold', 'Cool', 'Warm', 'Hot', 'Hot!'][level]; $('heatWord').style.color = ['', '#1f66ad', '#1b7391', '#a86200', '#c23d0c', '#c41f38'][level];
  [...$('paws').children].forEach((p, i) => { p.style.fill = i < level ? c : ''; });
  if (game.spoke <= 0 && (level === 5 && up || level === 3 && up || level === 1)) { say(level === 5 ? 'close' : level === 3 ? 'warm' : 'cold'); game.spoke = 5; }
}

/* ---------- moving ---------- */
const keys = {}, stick = {x: 0, y: 0, id: null};
function moveCat(dt) {
  let mx = stick.x + (keys.right ? 1 : 0) - (keys.left ? 1 : 0), my = stick.y + (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  let vx = 0, vz = 0;
  const canMove = game.phase === 'seek' && !game.busy;
  if (canMove && Math.hypot(mx, my) > 0.15) {
    game.target = null;
    if (game.eyes) { cat.yaw -= clamp(mx, -1, 1) * 2.1 * dt; const f = clamp(-my, -0.7, 1); vx = Math.sin(cat.yaw) * f; vz = Math.cos(cat.yaw) * f; }
    else { const l = Math.max(1, Math.hypot(mx, my)); vx = mx / l; vz = my / l; }
  } else if (canMove && game.target) {
    const g = game.target, dx = g.x - cat.x, dz = g.z - cat.z, d = Math.hypot(dx, dz); g.t += dt;
    if (d < 0.18) { game.target = null; if (g.spot) return lookIn(g.spot); }
    else { vx = dx / d; vz = dz / d; }
    if (g.t > 6) { if (g.spot) { cat.x = g.x; cat.z = g.z; } else game.target = null; }
  }
  const moving = Math.hypot(vx, vz);
  cat.speed += ((moving > 0.05 ? moving : 0) - cat.speed) * Math.min(1, dt * 12);
  if (moving > 0.05) {
    game.idle = 0;
    const nx = cat.x + vx * 4.3 * dt, nz = cat.z + vz * 4.3 * dt;
    cat.x = clamp(nx, -HALF_W + 0.7, HALF_W - 0.7); cat.z = clamp(nz, BACK + 0.8, FRONT - 0.7);
    for (const s of game.room.spots) {
      const dx = cat.x - s.x, dz = cat.z - s.z, d = Math.hypot(dx, dz) || 0.01, r = s.r + 0.42;
      if (d < r) {
        // Push out, and slip around the side when walking straight into it.
        const turn = (vx * dz - vz * dx) > 0 ? 1 : -1, slip = game.eyes ? 0 : 2.6 * dt;
        cat.x = s.x + dx / d * r + dz / d * turn * slip; cat.z = s.z + dz / d * r - dx / d * turn * slip;
      }
    }
    cat.x = clamp(cat.x, -HALF_W + 0.7, HALF_W - 0.7); cat.z = clamp(cat.z, BACK + 0.8, FRONT - 0.7);
    if (!game.eyes || game.target) { let a = Math.atan2(vx, vz) - cat.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); cat.yaw += a * Math.min(1, dt * (game.eyes ? 5 : 11)); }
    const was = Math.floor(cat.walk / Math.PI); cat.walk += dt * 11 * moving; if (Math.floor(cat.walk / Math.PI) !== was) sfx.step();
  }
}
function nearSpot() {
  let best = null, bd = 1.25;
  for (const s of game.room.spots) { const d = Math.hypot(s.x - cat.x, s.z - cat.z) - s.r; if (d < bd) { bd = d; best = s; } }
  return best;
}
function goTo(x, z, spot) { if (spot && Math.hypot(x - cat.x, z - cat.z) < 0.5) return lookIn(spot); game.target = {x, z, spot, t: 0}; }

/* ---------- every frame ---------- */
let time = 0, snapCamera = true, lookYaw = 0;
const camPos = new T.Vector3(), camAt = new T.Vector3(), wantPos = new T.Vector3(), wantAt = new T.Vector3();
function hop(m, a, dt) {
  a.t += dt; const k = clamp(a.t / a.dur, 0, 1);
  m.position.lerpVectors(a.from, a.to, k); m.position.y += Math.sin(k * Math.PI) * a.hop;
  if (a.run) { m.rotation.y = Math.atan2(a.to.x - a.from.x, a.to.z - a.from.z); m.position.y = Math.abs(Math.sin(a.t * 18)) * 0.15; }
  if (k === 1 && a.dance) { const b = a.t - a.dur; m.position.y = Math.abs(Math.sin(b * 7)) * 0.45; m.rotation.y += dt * 5; }
}
function update(dt) {
  time += dt;
  for (let i = waits.length - 1; i >= 0; i--) { const w = waits[i]; if ((w.t -= dt) <= 0) { waits.splice(i, 1); if (w.run === game.run) w.ok(); } }
  if (noteT !== Infinity && (noteT -= dt) <= 0) $('note').hidden = true;
  moveCat(dt); music(dt);
  // Cat
  const {g, body, legs, tail, head} = cat.m, w = Math.sin(cat.walk) * cat.speed;
  g.position.set(cat.x, 0, cat.z); g.rotation.y = cat.yaw; g.visible = !(game.eyes && ['seek', 'found', 'hide'].includes(game.phase)) && game.phase !== 'pick';
  legs.forEach((l, i) => { l.rotation.x = (i === 0 || i === 3 ? 1 : -1) * w * 0.75; });
  body.position.y += (Math.abs(w) * 0.07 - cat.duck * 0.12 - body.position.y) * Math.min(1, dt * 14);
  body.rotation.x += (cat.duck * 0.16 - body.rotation.x) * Math.min(1, dt * 10);
  if (game.phase === 'win' || game.phase === 'found' && !cat.duck) body.position.y = Math.abs(Math.sin(time * 7)) * 0.25;
  head.rotation.z = Math.sin(time * 1.3) * 0.06; head.rotation.y = game.phase === 'home' ? Math.sin(time * 0.7) * 0.25 : 0;
  tail.forEach((t, i) => { t.rotation.z = Math.sin(time * 2.4 - i * 0.5) * 0.17; t.rotation.x = i === 0 ? -0.75 : 0.18; });
  // Room
  for (const s of game.room.spots) {
    if (Math.abs(s.t - s.target) > 0.001) { s.t += (s.target - s.t) * Math.min(1, dt * 9); s.open(s.t); }
    s.jiggle = Math.max(0, s.jiggle - dt); s.inner.rotation.z = s.jiggle ? Math.sin(time * 34) * 0.045 * Math.min(1, s.jiggle * 2) : 0;
  }
  if (mouse.anim) hop(mouse.m, mouse.anim, dt);
  if (game.phase === 'pick') mouse.m.position.y = Math.abs(Math.sin(time * 5)) * 0.25;
  if (silly) { hop(silly, silly.userData.anim, dt); if (silly.userData.tick) { silly.userData.tick(time); silly.position.y += 0.7 + Math.sin(time * 3) * 0.2; } }
  if (peek.visible) peek.rotation.z = Math.sin(time * 4) * 0.13;
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.life -= dt; b.v.y -= dt * 4; b.s.position.addScaledVector(b.v, dt); b.s.material.opacity = clamp(b.life * 2, 0, 1); if (b.life <= 0) { scene.remove(b.s); b.s.material.dispose(); bits.splice(i, 1); } }
  if (game.phase === 'seek') {
    updateHeat(dt);
    const s = game.busy ? null : nearSpot();
    halo.visible = !!s; $('look').hidden = !s;
    if (s) { halo.position.set(s.x, 0.05, s.z); halo.scale.setScalar(s.r + 0.05 + Math.sin(time * 5) * 0.04); if ($('look').textContent !== s.ask) $('look').textContent = s.ask; game.near = s; }
    if (!game.busy && (game.idle += dt) > 14) { game.idle = 0; say('listen'); wait(1.6).then(() => { if (game.phase === 'seek' && !game.busy) hint(); }); }
  }
  moveCamera(dt);
}
function moveCamera(dt) {
  const tall = camera.aspect < 1, eyes = game.eyes && ['seek', 'found', 'hide'].includes(game.phase);
  let fov = tall ? 58 : 42;
  paws.visible = eyes; paws.scale.set(tall ? 0.6 : 1, tall ? 0.8 : 1, 1); paws.position.y = tall ? -0.2 : 0;
  if (game.phase === 'home') {
    // The cat stands in the free space above the menu (or beside it on a phone held sideways).
    const wide = viewH <= 480; fov = 40;
    wantPos.set(cat.x + (wide ? 3 : 0), 1.9, cat.z + (tall ? 8.6 : 8)); wantAt.set(cat.x + (wide ? 3 : 0), wide ? 1 : tall ? 0 : -0.1, cat.z);
  } else if (game.phase === 'pick') { fov = tall ? 66 : 46; const far = Math.max(1, 1.12 / camera.aspect); wantPos.set(0, 10.5 * (tall ? far * 0.72 : far), 11.5 * (tall ? far * 0.72 : far)); wantAt.set(0, 0, tall ? -2 : -0.9); }
  else if (eyes) {
    fov = tall ? 78 : 66;
    const y = 1.2 - cat.duck * 0.15 + Math.abs(Math.sin(cat.walk)) * cat.speed * 0.04, a = cat.yaw + lookYaw, sx = Math.sin(a), sz = Math.cos(a);
    const looking = game.busy && game.phase !== 'hide' ? 0.55 : 0; // lean back to see what pops out
    wantPos.set(cat.x - sx * looking, y + looking * 0.6, cat.z - sz * looking); wantAt.set(cat.x + sx * 4, y - 0.55 - looking, cat.z + sz * 4);
    const w = Math.sin(cat.walk) * cat.speed; paws.children.forEach((p, i) => { p.position.y = -0.48 + (i ? w : -w) * 0.07; p.position.z = -0.95 + (i ? w : -w) * 0.1; });
  } else {
    const close = game.phase === 'found' || game.phase === 'win', k = close ? 0.72 : 1;
    wantPos.set(clamp(cat.x, -4.6, 4.6), (tall ? 7.2 : 5.6) * k, cat.z + (tall ? 9.8 : 8.6) * k); wantAt.set(clamp(cat.x, -4.6, 4.6), 0.9, cat.z - (close ? 0.2 : 1.5));
  }
  const k = snapCamera ? 1 : Math.min(1, dt * (eyes ? 14 : 4.5)); snapCamera = false;
  camPos.lerp(wantPos, k); camAt.lerp(wantAt, k); camera.position.copy(camPos); camera.lookAt(camAt);
  if (Math.abs(camera.fov - fov) > 0.1) { camera.fov += (fov - camera.fov) * Math.max(k, 0.12); camera.updateProjectionMatrix(); }
  lamp.position.set(cat.x, 2.6, cat.z + 0.6);
}
function resize() {
  const w = viewW = cv.clientWidth || innerWidth, h = viewH = cv.clientHeight || innerHeight; renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix(); snapCamera = true;
}
addEventListener('resize', resize);
if (window.ResizeObserver) { const sized = new ResizeObserver(() => { if (cv.clientWidth !== viewW || cv.clientHeight !== viewH) resize(); }); sized.observe(cv); }

/* ---------- touch, mouse and keys ---------- */
const ray = new T.Raycaster(); let down = null;
function hitAt(px, py) {
  ray.setFromCamera(new T.Vector2(px / viewW * 2 - 1, 1 - py / viewH * 2), camera);
  const hit = ray.intersectObjects(game.room.g.children, true)[0]; if (!hit) return null;
  if (hit.object.userData.spot !== undefined) return {spot: game.room.spots[hit.object.userData.spot]};
  // Little fingers miss: a tap close to something counts as that thing.
  const v = new T.Vector3(); let best = null, bd = 64;
  for (const s of game.room.spots) { v.set(s.x, 0.6, s.z).project(camera); if (v.z > 1) continue; const d = Math.hypot((v.x + 1) / 2 * viewW - px, (1 - v.y) / 2 * viewH - py); if (d < bd) { bd = d; best = s; } }
  return best ? {spot: best} : {point: hit.point};
}
cv.addEventListener('pointerdown', e => { audio(); down = {x: e.clientX, y: e.clientY, lx: e.clientX, id: e.pointerId, far: 0}; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
cv.addEventListener('pointermove', e => {
  if (!down || down.id !== e.pointerId) return;
  down.far = Math.max(down.far, Math.hypot(e.clientX - down.x, e.clientY - down.y));
  if (game.eyes && down.far > 12 && !game.busy) { cat.yaw += (e.clientX - down.lx) * 0.006; game.target = null; }
  down.lx = e.clientX;
});
cv.addEventListener('pointercancel', () => { down = null; });
cv.addEventListener('pointerup', e => {
  const d = down; down = null; if (!d || d.id !== e.pointerId || d.far > 18) return;
  if (game.phase === 'home') { sfx.meow(); cat.duck = 1; setTimeout(() => { cat.duck = 0; }, 250); return; }
  if (game.phase !== 'pick' && (game.phase !== 'seek' || game.busy)) return;
  const h = hitAt(e.clientX, e.clientY); if (!h) return;
  if (game.phase === 'pick') { if (h.spot) mousePicks(h.spot.i); return; }
  sfx.tap();
  if (h.spot) goTo(h.spot.stand.x, h.spot.stand.z, h.spot);
  else goTo(clamp(h.point.x, -HALF_W + 0.8, HALF_W - 0.8), clamp(h.point.z, BACK + 0.9, FRONT - 0.8));
});
const st = $('stick'), knob = st.firstElementChild;
function stickMove(e) {
  const b = st.getBoundingClientRect(), R = 46; let x = (e.clientX - b.left - b.width / 2) / R, y = (e.clientY - b.top - b.height / 2) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  stick.x = x; stick.y = y; knob.style.transform = `translate(${x * R}px,${y * R}px)`;
}
function stickEnd() { stick.x = stick.y = 0; stick.id = null; knob.style.transform = ''; }
st.addEventListener('pointerdown', e => { audio(); stick.id = e.pointerId; try { st.setPointerCapture(e.pointerId); } catch (_) {} stickMove(e); });
st.addEventListener('pointermove', e => { if (stick.id === e.pointerId) stickMove(e); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) st.addEventListener(n, stickEnd);
const KEYS = {ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right'};
addEventListener('keydown', e => {
  if (KEYS[e.code]) { keys[KEYS[e.code]] = true; if (game.phase !== 'home') e.preventDefault(); }
  if ((e.code === 'Space' || e.code === 'Enter') && game.phase === 'seek' && (document.activeElement === document.body || document.activeElement === null) && !$('look').hidden) { e.preventDefault(); lookIn(game.near); }
});
addEventListener('keyup', e => { if (KEYS[e.code]) keys[KEYS[e.code]] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; stickEnd(); });
addEventListener('contextmenu', e => e.preventDefault());

/* ---------- buttons and menus ---------- */
$('look').onclick = () => { lookIn(game.near); $('look').blur(); };
$('listen').onclick = () => { $('listen').blur(); if (game.phase === 'seek' && !game.busy) { game.idle = 0; hint(); } };
$('eyes').onclick = () => { game.eyes = !game.eyes; $('eyes').setAttribute('aria-pressed', game.eyes); $('eyes').blur(); sfx.tap(); snapCamera = true; };
$('back').onclick = () => { sfx.tap(); goHome(); };
$('sound').onclick = () => { save.sound = !save.sound; store(); $('sound').setAttribute('aria-pressed', save.sound); if (!save.sound && AC) { sayId++; AC.suspend(); } else { audio(); sfx.tap(); } };
function choices() { for (const [id, on] of [['p1', !save.two], ['p2', save.two], ['easy', !save.tricky], ['tricky', save.tricky]]) $(id).setAttribute('aria-pressed', on); }
for (const [id, k, v] of [['p1', 'two', false], ['p2', 'two', true], ['easy', 'tricky', false], ['tricky', 'tricky', true]]) $(id).onclick = () => { save[k] = v; store(); choices(); sfx.tap(); };
$('rooms').innerHTML = Object.keys(ROOMS).map(id => `<button data-room="${id}" style="background:${ROOM_ART[id][0]}"><svg viewBox="0 0 64 64">${ROOM_ART[id][1]}</svg>${ROOMS[id].name}</button>`).join('');
$('rooms').onclick = e => { const b = e.target.closest('button'); if (b) { audio(); sfx.tap(); startRoom(b.dataset.room); } };
function drawCloset() {
  $('coats').innerHTML = COATS.map(c => `<button data-c="${c.id}" aria-label="${c.name}" aria-pressed="${c.id === save.coat}" style="background:${c.fur}"></button>`).join('');
  $('hats').innerHTML = `<button data-h="" aria-pressed="${!save.hat}">No hat</button>` + Object.keys(ROOMS).map(r => { const h = ROOMS[r].hat, own = save.hats.includes(h); return `<button data-h="${h}" aria-pressed="${save.hat === h}" ${own ? '' : 'disabled'}>${HATS[h]}${own ? '' : `<small>Win it in the ${ROOMS[r].name.toLowerCase()}</small>`}</button>`; }).join('');
}
$('closet').onclick = e => { const b = e.target.closest('[data-c],[data-h]'); if (!b || b.disabled) return; if (b.dataset.c) save.coat = b.dataset.c; else save.hat = b.dataset.h; store(); dressCat(); drawCloset(); sfx.tap(); };
$('dress').onclick = () => { sfx.meow(); $('menu').hidden = true; $('closet').hidden = false; };
$('dressDone').onclick = () => { sfx.tap(); $('menu').hidden = false; $('closet').hidden = true; };
document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : save.sound && AC.resume(); });

/* ---------- filling the whole screen ----------
   From the home screen the game already has the whole screen, so the button only shows in a browser.
   Android and computers can install or go full screen from here. iPhone and iPad need the Share menu. */
const asApp = navigator.standalone || ['standalone', 'fullscreen'].some(m => matchMedia(`(display-mode: ${m})`).matches);
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const framed = window.self !== window.top;
let installAsk = null;
function fullButton() {
  $('full').hidden = !!asApp || !!document.fullscreenElement || !(installAsk || apple && !framed || document.fullscreenEnabled);
  $('full').textContent = installAsk || apple && !framed ? 'Add to home screen' : 'Full screen';
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installAsk = e; fullButton(); });
addEventListener('appinstalled', () => { installAsk = null; fullButton(); });
document.addEventListener('fullscreenchange', fullButton);
$('full').onclick = () => {
  sfx.tap();
  if (installAsk) { const ask = installAsk; installAsk = null; ask.prompt(); ask.userChoice.finally(fullButton); }
  else if (apple && !framed) card('Play on the whole screen', 'Tap the Share button (it may be under the three dots), then Add to Home Screen, then Add. Open the game from its new cat picture.', [['Got it', () => { $('card').hidden = true; }]]);
  else document.documentElement.requestFullscreen({navigationUI: 'hide'}).catch(() => {});
};
fullButton();

/* ---------- start ---------- */
$('paws').innerHTML = PAW.repeat(5); $('sound').setAttribute('aria-pressed', save.sound);
choices(); drawCloset(); dressCat(); loadRoom('living'); resize(); goHome();
let lastT = 0, running = true;
function frame(t) { if (running) { const dt = Math.min(0.05, (t - lastT) / 1000 || 0); lastT = t; if (!document.hidden) { update(dt); renderer.render(scene, camera); } } requestAnimationFrame(frame); }
requestAnimationFrame(frame);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active && r.active.postMessage('fill')).catch(() => {});
