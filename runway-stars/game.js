// Runway Stars: pick a theme, get dressed, walk the runway, get stars from random voters.
// Models are in doll.js, clothes and themes in wardrobe.js, the sets and poses in stage.js.
const rand = n => Math.floor(Math.random() * n);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- saved on this device only ---------- */
const KEY = 'runwaystars-v1';
const save = {looks: [null, null], points: 0, wins: 0, two: false, fast: false, sound: true, floor: 'classic', book: [], recent: []};
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
function store() { for (;;) { try { localStorage.setItem(KEY, JSON.stringify(save)); return; } catch (e) { if (!save.book.length) return; save.book.pop(); } } }
// Drop anything this version doesn't know, so an old save always opens.
function tidy(look) { const L = {}; for (const s in SLOTS) { const v = look && look[s]; if (v && SLOTS[s].items[v.id]) L[s] = {...fresh(s, v.id), ...v}; else if (SLOTS[s].keep) L[s] = newLook()[s]; } return L; }
save.looks = [0, 1].map(i => save.looks[i] ? tidy(save.looks[i]) : i ? {...newLook('#b07147'), hair: {...fresh('hair', 'waves'), c: '#1d1719', t: '#5e3a26'}, top: {...fresh('top', 'startee'), c: '#8a4fe0', t: '#ffe14d'}, bottom: {...fresh('bottom', 'skater'), c: '#ff5fa2'}} : {...newLook('#c98a5c'), top: {...fresh('top', 'heartee'), c: '#1fb8b0', t: '#ffffff'}, bottom: {...fresh('bottom', 'tutu'), c: '#ff5fa2', t: '#ffa9cb'}, shoes: {...fresh('shoes', 'sneaker'), c: '#ffe14d'}});

const RANKS = [[0, 'New model'], [40, 'Rising star'], [100, 'Style star'], [180, 'Trend setter'], [300, 'Runway star'], [450, 'Top model'], [650, 'Super star'], [900, 'Fashion icon'], [1300, 'Fashion queen'], [2000, 'Fashion legend']];
const rankAt = p => { let i = 0; while (RANKS[i + 1] && p >= RANKS[i + 1][0]) i++; return i; };

/* ---------- sound ---------- */
let AC = null, master = null;
function audio() {
  if (!save.sound) return null;
  try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.connect(AC.destination); } if (AC.state === 'suspended') AC.resume(); } catch (e) { return null; }
  return AC;
}
function tone(f0, f1, dur, {type = 'sine', vol = .15, at = 0} = {}) {
  const a = audio(); if (!a) return; const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
}
let hiss = null;
function noise(dur, vol, freq, at = 0, swell = 0) {
  const a = audio(); if (!a) return;
  if (!hiss) { hiss = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = a.currentTime + at, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = hiss; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .7;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.max(.005, swell)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + .05);
}
const sfx = {
  tap() { tone(640, 820, .07, {type: 'triangle', vol: .09}); },
  put() { tone(420, 900, .1, {type: 'triangle', vol: .1}); noise(.12, .05, 3500); },
  off() { tone(700, 380, .1, {type: 'triangle', vol: .08}); },
  star(i = 0) { const f = [523, 587, 659, 784, 880][i % 5]; tone(f, f, .22, {type: 'triangle', vol: .13}); tone(f * 2, f * 2, .16, {vol: .06, at: .02}); },
  tick() { tone(900, 700, .04, {type: 'square', vol: .025}); },
  snap() { noise(.05, .16, 4200); noise(.07, .12, 2500, .08); },
  cheer(k = 1) { noise(1.9, .1 * k, 1100, 0, .35); noise(1.6, .06 * k, 2300, .1, .4); for (let i = 0; i < 14 * k; i++) noise(.03, .07, 1700, .1 + Math.random() * 1.4); },
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { tone(f, f, .26, {type: 'triangle', vol: .15, at: i * .12}); tone(f / 2, f / 2, .26, {type: 'square', vol: .025, at: i * .12}); }); },
  magic() { for (let i = 0; i < 9; i++) tone(700 + i * 160, 900 + i * 160, .12, {vol: .06, at: i * .04}); },
};
// Two little tunes: a soft one for getting dressed and a bouncy one for the runway.
let beatT = 0, beat = 0;
const CH = [[220, 262, 330], [175, 220, 262], [262, 330, 392], [196, 247, 294]];
function music(dt) {
  if (!save.sound || !AC || !['dress', 'show'].includes(game.screen)) return;
  if ((beatT -= dt) > 0) return; const run = game.screen === 'show', n = beat++, c = CH[(n >> 4) % 4]; beatT += run ? .125 : .21; if (beatT < 0) beatT = 0;
  if (run) { if (n % 4 === 0) tone(130, 45, .16, {vol: .16}); if (n % 4 === 2) noise(.04, .035, 7000); if (n % 8 === 4) noise(.12, .05, 1900); if (n % 2 || n % 8 === 0) tone(c[0] / 2, c[0] / 2, .1, {type: 'sawtooth', vol: .028}); if ([0, 3, 6, 10, 12].includes(n % 16)) for (const f of c) tone(f * 2, f * 2, .12, {type: 'triangle', vol: .02}); }
  else { if (n % 2 === 0) { const f = c[[0, 1, 2, 1][(n >> 1) % 4]] * 2; tone(f, f, .3, {type: 'triangle', vol: .018}); } if (n % 8 === 0) tone(c[0] / 2, c[0] / 2, .5, {vol: .03}); }
}
const clips = {}; let talking = null, sayId = 0;
async function clip(a, id) { try { return await (clips[id] = clips[id] || fetch('voice/' + id + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => a.decodeAudioData(b, ok, no)))); } catch (e) { delete clips[id]; return null; } }
// Say one or more clips, one after the other. A newer line cuts off an older one.
async function say(...ids) {
  const a = audio(); if (!a) return; const mine = ++sayId, bufs = await Promise.all(ids.map(i => clip(a, i))); if (mine !== sayId || !save.sound) return;
  if (talking) talking.forEach(s => { try { s.stop(); } catch (e) {} }); talking = []; let t = a.currentTime + .02;
  for (const b of bufs) if (b) { const s = a.createBufferSource(); s.buffer = b; s.connect(master); s.start(t); t += b.duration + .05; talking.push(s); }
}
function hush() { sayId++; if (talking) talking.forEach(s => { try { s.stop(); } catch (e) {} }); talking = null; }

/* ---------- the game ---------- */
const game = {screen: 'home', run: 0, player: 0, theme: null, free: false, slot: 'dress', mode: 'style', part: 'c', past: [], left: 0, voting: null};
const camera = new T.PerspectiveCamera(28, 1, .1, 80), camPos = new T.Vector3(0, 2, 9), camAt = new T.Vector3(0, 1.6, 0), wantPos = camPos.clone(), wantAt = camAt.clone();
let doll = null, turnBy = 0, turnV = 0, time = 0, snapCam = true, models = [], walker = null, crown = null, joyT = 0;
const waits = [];
const wait = sec => { const run = game.run; return new Promise(ok => waits.push({t: sec, run, ok})); };
let noteT = 0;
function note(text, sec = 2) { $('note').textContent = text; $('note').hidden = !text; noteT = sec; }
function card(title, text, btns, {body = '', low = false} = {}) {
  $('cardTitle').textContent = title; $('cardText').textContent = text; $('cardBody').innerHTML = body; $('cardBtns').textContent = ''; $('cardText').style.order = text === 'Your theme is' ? -1 : 0;
  btns.forEach(([label, go], i) => { const b = document.createElement('button'); b.className = i ? 'btn plain' : 'btn'; b.textContent = label; b.onclick = () => { sfx.tap(); go(); }; $('cardBtns').append(b); });
  $('card').className = low ? 'low' : ''; $('card').hidden = false;
}
const closeCard = () => { $('card').hidden = true; };
function screen(name) {
  game.run++; waits.length = 0; hush(); game.screen = name; document.body.dataset.screen = name; closeCard(); note(''); clearBits();
  for (const [id, s] of [['home', 'home'], ['dressing', 'dress'], ['show', 'show']]) $(id).hidden = s !== name;
  if (name !== 'show') { models.forEach(dropDoll); models = []; walker = null; dropCrown(); }
  snapCam = true; layout();
}
const look = () => save.looks[game.player];
function dressDoll() { const now = doll && doll.now; dropDoll(doll); doll = buildDoll(look()); doll.now = now; room.add(doll.root); if (now) animate(doll, dollPose, time, 0); }
let dollPose = 'stand', poseT = 0;

function goHome() {
  screen('home'); game.player = 0; turnBy = -.25; dressDoll(); drawHome();
}
function drawHome() {
  const r = rankAt(save.points), next = RANKS[r + 1];
  $('rankName').textContent = RANKS[r][1]; $('rankBar').style.width = next ? Math.max(5, (save.points - RANKS[r][0]) / (next[0] - RANKS[r][0]) * 100) + '%' : '100%';
  $('rankNext').textContent = next ? `${save.points} star points. ${next[0] - save.points} more to be a ${next[1].toLowerCase()}.` : `${save.points} star points`;
  for (const [id, on] of [['p1', !save.two], ['p2', save.two], ['slow', !save.fast], ['fast', save.fast]]) $(id).setAttribute('aria-pressed', on);
  if (save.points < FLOORS[save.floor][4]) save.floor = 'classic';
  $('floors').textContent = '';
  for (const [id, f] of Object.entries(FLOORS)) { const b = document.createElement('button'); b.disabled = save.points < f[4]; b.dataset.need = f[4]; b.setAttribute('aria-label', `${id} runway${b.disabled ? `, unlocks at ${f[4]} star points` : ''}`); b.setAttribute('aria-pressed', save.floor === id); b.style.backgroundImage = `url(${patternTile(f[0], f[1], f[2]).toDataURL()})`; b.onclick = () => { save.floor = id; store(); sfx.tap(); drawHome(); }; $('floors').append(b); }
}

/* ---------- a new round ---------- */
function nextTheme() {
  let all = Object.keys(THEMES).filter(t => !save.recent.includes(t));
  if (new Date().getMonth() === 11 && all.includes('holiday') && !save.recent.length) return 'holiday';
  if (all.length < 4) { save.recent = []; all = Object.keys(THEMES); }
  return pickOne(all);
}
async function startRound() {
  screen('dress'); $('dressing').hidden = true; game.free = false; game.player = 0; const run = game.run; audio(); turnBy = 0; dressDoll();
  const id = nextTheme(), names = shuffle(Object.keys(THEMES)), motif = t => { const [w, l] = THEMES[t].stage; return `<img class="motif" alt="" src="${canvas(220, 220, c => { c.fillStyle = w; c.fillRect(0, 0, 220, 220); c.fillStyle = l; shape(c, THEMES[t].motif, 110, 112, THEMES[t].motif === 'dot' ? 48 : 72); }).toDataURL()}">`; };
  save.recent.push(id); if (save.recent.length > 18) save.recent.shift(); store();
  card('', 'Your theme is', []); say('theme', 't-' + id);
  for (let i = 0; i < 11; i++) { const n = i === 10 ? id : names[i]; $('cardTitle').textContent = THEMES[n].name; $('cardBody').innerHTML = motif(n); if (i < 10) { sfx.tick(); await wait(.07 + i * .014); if (run !== game.run) return; } }
  sfx.win(); game.theme = id;
  card(THEMES[id].name, 'Your theme is', [['Get dressed', () => startDressing(0)], ['Another theme', startRound]], {body: motif(id)});
}
function startDressing(player, free = false) {
  screen('dress'); game.free = free; game.player = player; game.past = []; game.slot = 'dress'; game.mode = 'style'; game.part = 'c'; turnBy = 0; audio();
  $('chipName').textContent = free ? (save.two ? `Player ${player + 1}` : '') : (save.two ? `Player ${player + 1}: ` : '') + THEMES[game.theme].name;
  $('done').textContent = free ? 'Save' : 'Ready!'; $('clock').textContent = ''; $('clock').className = ''; game.left = !free && save.fast ? 180 : 0;
  dressDoll(); drawTabs(); drawRack(); $('undo').disabled = true; if (!free) say('dress');
}
function finishDressing() {
  store();
  if (game.free) { snapPhoto(); return; }
  if (save.two && game.player === 0) { screen('dress'); $('dressing').hidden = true; game.player = 1; turnBy = 0; dressDoll(); say('two'); return card('Player 2', 'Pass the screen to player 2.', [['My turn', () => startDressing(1)]]); }
  runShow();
}

/* ---------- the racks ---------- */
function drawTabs() {
  $('tabs').textContent = '';
  for (const s in SLOTS) { const b = document.createElement('button'); b.dataset.slot = s; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', SLOTS[s].name); const src = thumb(s, SLOTS[s].show), c = document.createElement('canvas'); c.width = c.height = PX; c.dataset.key = s + '/' + SLOTS[s].show; b.append(c); copyThumb(c, src); $('tabs').append(b); }
  markTabs();
}
const copies = [];
function copyThumb(c, src) { c.getContext('2d').drawImage(src, 0, 0); copies.push([c, src]); }
function refreshCopies() { if (!copies.length) return; for (const [c, s] of copies) c.getContext('2d').drawImage(s, 0, 0); if (!todo.length) copies.length = 0; }
function markTabs() { for (const b of $('tabs').children) { const s = b.dataset.slot, v = look()[s]; b.setAttribute('aria-selected', s === game.slot); b.classList.toggle('on', !!v && WEAR.includes(s)); } }
function drawRack() {
  const s = game.slot, S = SLOTS[s], v = look()[s], R = $('rack'), modes = {style: !S.only, color: true, pattern: !S.plain};
  if (!modes[game.mode]) game.mode = S.only ? 'color' : 'style';
  $('rackName').textContent = S.name; for (const b of $('modes').children) { b.hidden = !modes[b.dataset.m]; b.setAttribute('aria-pressed', b.dataset.m === game.mode); }
  $('modes').hidden = S.only; R.textContent = ''; R.className = game.mode === 'color' ? 'colors' : ''; R.scrollTop = 0;
  const btn = (cls, label, on, go) => { const b = document.createElement('button'); b.className = cls; b.setAttribute('aria-label', label); b.setAttribute('aria-pressed', !!on); b.onclick = go; R.append(b); return b; };
  if (game.mode === 'style') {
    // Things on this tab get drawn first
    const ids = Object.keys(S.items); for (const id of ids) btn('it', S.items[id][0], v && v.id === id, () => wear(id)).append(thumb(s, id));
    todo.sort((a, b) => (b[1] === s) - (a[1] === s));
    return;
  }
  if (!v) { const p = document.createElement('p'); p.className = 'wide'; p.textContent = 'Pick a style first, then change it here.'; R.append(p); return; }
  if (game.mode === 'color') {
    const two = !!S.b || !S.a; if (!two) game.part = 'c';
    if (two) { const w = document.createElement('div'); w.className = 'wide'; R.append(w); for (const [k, n] of [['c', S.a || 'Main'], ['t', S.b || 'Trim']]) { const b = btn('part', n, game.part === k, () => { game.part = k; sfx.tap(); drawRack(); }); b.innerHTML = '<i></i>'; b.firstChild.style.background = v[k]; b.append(n); w.append(b); } }
    const k = game.part, list = k === 't' && S.palette === HAIRS ? [...HAIRS] : S.palette && k === 'c' ? S.palette : COLORS;
    for (const c of list) btn('sw', 'Color', v[k] === c, () => recolor({[k]: c})).style.background = c;
    const any = document.createElement('label'); any.className = 'sw any'; const inp = document.createElement('input'); inp.type = 'color'; inp.id = 'anyColor'; inp.value = v[k]; inp.setAttribute('aria-label', 'Any color'); inp.onchange = () => recolor({[k]: inp.value}); any.append(inp); if (!list.includes(v[k])) any.setAttribute('aria-pressed', true); if (s !== 'skin') R.append(any);
    return;
  }
  const w = document.createElement('div'); w.className = 'wide'; for (const [id, n] of Object.entries(FINISHES)) { const b = btn('fin', n, v.f === id, () => recolor({f: id})); b.textContent = n; w.append(b); } R.append(w);
  for (const [id, n] of Object.entries(PATTERNS)) btn('it', n, v.p === id, () => recolor({p: id})).append(patternTile(v.c, v.t, id));
}
function remember() { game.past.push(JSON.stringify(look())); if (game.past.length > 60) game.past.shift(); $('undo').disabled = false; }
function changed(small) { store(); dressDoll(); markTabs(); if (!small) return drawRack(); }
function wear(id) {
  const s = game.slot, L = look(), old = L[s]; remember();
  if (old && old.id === id && !SLOTS[s].keep) { delete L[s]; sfx.off(); }
  else { const was = old && fresh(s, old.id), mine = old && (SLOTS[s].plain || old.c !== was.c || old.t !== was.t || old.p !== was.p || old.f !== was.f); L[s] = mine ? {...old, id} : fresh(s, id); /* keep her own colors, else use the rack's */ if (s === 'dress') { delete L.top; delete L.bottom; } if (s === 'top' || s === 'bottom') delete L.dress; sfx.put(); poseT = 1.1; dollPose = s === 'pet' || s === 'hold' || s === 'hat' ? 'stand' : pickOne(['hips', 'star', 'think', 'stand']); }
  changed(true); [...$('rack').children].forEach((b, i) => b.setAttribute('aria-pressed', !!look()[s] && look()[s].id === Object.keys(SLOTS[s].items)[i]));
}
function recolor(c) { remember(); Object.assign(look()[game.slot], c); sfx.put(); const y = $('rack').scrollTop; changed(); $('rack').scrollTop = y; }
$('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; game.slot = b.dataset.slot; game.mode = 'style'; game.part = 'c'; sfx.tap(); markTabs(); drawRack(); b.scrollIntoView({behavior: 'smooth', inline: 'center', block: 'nearest'}); };
$('modes').onclick = e => { const b = e.target.closest('button'); if (b) { game.mode = b.dataset.m; sfx.tap(); drawRack(); } };
$('undo').onclick = () => { const p = game.past.pop(); if (!p) return; save.looks[game.player] = JSON.parse(p); sfx.off(); changed(); $('undo').disabled = !game.past.length; };
$('dice').onclick = () => { remember(); save.looks[game.player] = styleFor(game.free || !game.theme ? pickOne(Object.keys(THEMES)) : game.theme, .8, look()); if (!look()[game.slot]) { game.slot = look().dress ? 'dress' : 'top'; game.mode = 'style'; } sfx.magic(); poseT = 1; dollPose = 'twirl'; burst(new T.Vector3(0, 1.8, .4), 'star', ['#ffc928', '#ffffff'], 18, 2, room); changed(); };
$('done').onclick = () => { sfx.tap(); finishDressing(); };
$('back').onclick = () => { sfx.tap(); store(); goHome(); };

/* ---------- lookbook ---------- */
function snapPhoto() {
  const c = document.createElement('canvas'); c.width = 240; c.height = 320; const was = doll.root.rotation.y; doll.root.rotation.y = -.2; animate(doll, 'hips', 1, 1);
  const P = look().pet ? .32 : 0; snapInto(c, room, new T.Box3(new T.Vector3(-1.1 - P, -.1, -.5), new T.Vector3(1.1 - P, 3.45, .5))); doll.root.rotation.y = was;
  save.book.unshift({pic: c.toDataURL('image/jpeg', .8), look: JSON.parse(JSON.stringify(look()))}); save.book.length = Math.min(save.book.length, 40); store();
  sfx.snap(); flash(.7); note('Saved in your lookbook!'); poseT = 1.2; dollPose = 'hips';
}
$('snap').onclick = snapPhoto;
function openBook() {
  if (!save.book.length) return card('Lookbook', 'Tap the camera when you love an outfit, and it goes in here.', [['OK', closeCard]]);
  card('Lookbook', 'Tap one to wear it again.', [['Close', closeCard]], {body: '<div class="looks"></div>'});
  save.book.forEach((b, i) => { const x = document.createElement('button'), im = document.createElement('img'); im.src = b.pic; im.alt = 'Saved outfit ' + (i + 1); x.append(im); x.onclick = () => { sfx.tap(); openLook(i); }; $('cardBody').firstChild.append(x); });
}
function openLook(i) {
  const b = save.book[i]; card('', '', [['Wear it', () => { save.looks[0] = tidy(b.look); store(); startDressing(0, true); }], ['Back', openBook], ['Remove', () => { save.book.splice(i, 1); store(); openBook(); }]]);
  const im = document.createElement('img'); im.src = b.pic; im.alt = 'Saved outfit'; im.style.cssText = 'width:min(60%,240px);border-radius:18px'; $('cardBody').append(im);
}

/* ---------- the show ---------- */
const NAMES = ['Luna', 'Zuri', 'Bella', 'Nova', 'Coco', 'Skye', 'Ruby', 'Amara', 'Pixie', 'Jade', 'Mimi', 'Roxy', 'Stella', 'Daisy', 'Nia', 'Willow', 'Hazel', 'Poppy', 'Ivy', 'Sasha', 'Gia', 'Lola', 'Imani', 'Penny'];
const FRONT = 3.3, BACKZ = -9;
// Each voter is random, with a little nudge for matching the theme.
const oneVote = (fit, kid) => clamp(Math.round((kid ? 1.85 : 1.6) + fit * 1.1 + Math.random() * 2.5), kid ? 2 : 1, 5);
function lineup() {
  const kids = save.two ? [0, 1] : [0], rivals = shuffle(NAMES).slice(0, 4 - kids.length).map(name => ({name, look: styleFor(game.theme, .1 + Math.random() * .55)}));
  const me = kids.map(p => ({name: save.two ? `Player ${p + 1}` : 'You', kid: true, look: JSON.parse(JSON.stringify(save.looks[p]))}));
  const all = save.two ? [rivals[0], me[0], rivals[1], me[1]] : [rivals[0], rivals[1], me[0], rivals[2]];
  all.forEach(e => { e.fit = suits(e.look, game.theme); e.votes = []; }); return all;
}
function drawVoters(list) { $('voters').innerHTML = list.map(v => `<div class="voter">${v[1] === 'you' ? '<svg class="f" viewBox="0 0 24 24"><path class="star" d="m12 2 3 6.7 7.2.8-5.4 4.9 1.5 7.2L12 18l-6.3 3.6 1.5-7.2L1.8 9.5 9 8.7z"/></svg>' : voterFace(v)}<small>${v[0]}</small><div class="s"></div></div>`).join(''); }
async function runShow() {
  screen('show'); const run = game.run, th = THEMES[game.theme], gone = () => run !== game.run; setStage(th, save.floor); audio();
  const cast = game.cast = lineup(), judges = shuffle(VOTERS).slice(0, 5); hideShow(); $('whoName').textContent = th.name; say('runway'); sfx.cheer(1); joy(1.6);
  // Pictures of the poses, wearing her own outfit
  shot = 'wide'; await wait(2.6); if (gone()) return;
  for (const e of cast) {
    e.doll = buildDoll(e.look); e.doll.root.position.set(0, RY, BACKZ); show.add(e.doll.root); models.push(e.doll); walker = {P: e.doll, pose: 'stand', to: FRONT, speed: 2.7}; shot = 'walk'; snapCam = true;
    $('whoName').textContent = e.name; $('whoTotal').textContent = ''; joy(.8); sfx.cheer(.5);
    if (e.kid) posePics(e.look);
    while (walker.to !== null) { await wait(.05); if (gone()) return; }
    joy(1); sfx.cheer(.7);
    if (e.kid) {
      say('pose'); $('poses').hidden = false; walker.pose = 'hips'; cameraClick(); await wait(9.5); if (gone()) return; $('poses').hidden = true;
    } else {
      walker.pose = pickOne(['hips', 'think', 'wave', 'hero']); cameraClick(); $('vote').hidden = false; game.voting = null; $('stars').innerHTML = [1, 2, 3, 4, 5].map(i => `<button data-n="${i}" aria-label="${i} star${i > 1 ? 's' : ''}">${STAR(true)}</button>`).join(''); if (e === cast[0]) say('vote');
      for (let t = 0; t < 14 && !game.voting; t += .1) { await wait(.1); if (gone()) return; if (Math.abs(t - 3) < .05 || Math.abs(t - 7) < .05) { walker.pose = pickOne(Object.keys(POSES).filter(p => POSES[p].n)); cameraClick(); } }
      await wait(.35); if (gone()) return; $('vote').hidden = true;
    }
    const panel = e.kid ? judges : [...judges.slice(0, 4), ['You', 'you']]; drawVoters(panel); $('voters').hidden = false; if (e.kid) { say('voters'); await wait(1.7); if (gone()) return; }
    let total = 0;
    for (let i = 0; i < 5; i++) { const n = e.kid || i < 4 ? oneVote(e.fit, e.kid) : game.voting || 3; e.votes.push(n); total += n; $('voters').children[i].lastChild.innerHTML = STAR().repeat(n); $('whoTotal').textContent = `${total} stars`; sfx.star(n - 1); await wait(e.kid ? .6 : .28); if (gone()) return; }
    e.total = total;
    if (e.kid) { const worn = WEAR.filter(s => e.look[s]); joy(1.6); sfx.cheer(1); burst(new T.Vector3(0, 2.6, FRONT), th.motif, th.colors, 30, 3, show); if (worn.length) note(`${judges[rand(5)][0]} loves your ${SLOTS[s0(worn)].items[e.look[s0.last].id][0].toLowerCase()}!`, 2.6); walker.pose = 'star'; if (total >= 18) say('love'); await wait(2.6); }
    else await wait(1.2);
    if (gone()) return; $('voters').hidden = true; walker.pose = 'stand'; walker.to = -4; walker.speed = 4; shot = 'leave'; await wait(1.3); if (gone()) return; show.remove(e.doll.root); walker = null;
  }
  results(cast, run);
}
function s0(worn) { return s0.last = pickOne(worn); }
function hideShow() { for (const id of ['poses', 'vote', 'voters']) $(id).hidden = true; $('whoTotal').textContent = ''; }
$('stars').onclick = e => { const b = e.target.closest('button'); if (!b || game.voting) return; game.voting = +b.dataset.n; [...$('stars').children].forEach((x, i) => { x.innerHTML = STAR(i < game.voting); }); sfx.star(game.voting - 1); };
let posing = null;
function posePics(l) {
  if (posing) dropDoll(posing); posing = buildDoll({...l, pet: null, back: null, hold: null}); $('poses').textContent = ''; const names = Object.keys(POSES).filter(p => POSES[p].n);
  thumbS.add(posing.root); posing.root.rotation.y = -.15;
  for (const n of names) { const c = document.createElement('canvas'), b = document.createElement('button'); c.width = 130; c.height = 156; posing.now = null; animate(posing, n, 1.15, 1); animate(posing, n, 1.15, 1); snapInto(c, thumbS, new T.Box3(new T.Vector3(-1.05, 0, -.4), new T.Vector3(1.05, 3.4, .4))); b.append(c); b.dataset.p = n; b.setAttribute('aria-label', POSES[n].n); $('poses').append(b); }
  dropDoll(posing); posing = null;
}
$('poses').onclick = e => { const b = e.target.closest('button'); if (!b || !walker) return; walker.pose = b.dataset.p; for (const x of $('poses').children) x.setAttribute('aria-pressed', x === b); sfx.tap(); cameraClick(); joy(.6); if (b.dataset.p === 'kiss') burst(walker.P.root.position.clone().add(new T.Vector3(.1, 2.5, .5)), 'heart', ['#ff5fa2', '#e8283f'], 9, 1.6, show); };
const joy = s => { joyT = Math.max(joyT, s); };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let flashV = 0; function flash(v) { flashV = calm.matches ? 0 : v; }
let lastClick = 0; function cameraClick() { if (time - lastClick < .6) return; lastClick = time; sfx.snap(); flash(.3); }

async function results(cast, run) {
  hideShow(); shot = 'podium'; snapCam = true; $('whoName').textContent = '';
  // If scores are level, the girls go first.
  const order = [...cast].sort((a, b) => b.total - a.total || (b.kid ? 1 : 0) - (a.kid ? 1 : 0)), win = order[0], kids = order.filter(e => e.kid), th = THEMES[game.theme];
  const spots = [[0, 1.0], [-1.55, .68], [1.55, .42]]; podium(th, spots);
  order.slice(0, 3).forEach((e, i) => { e.doll.root.position.set(spots[i][0], RY + spots[i][1], 1.6); e.doll.root.rotation.y = spots[i][0] * -.12; e.doll.now = null; e.pose = i ? 'wave' : 'star'; if (e.look.pet && e.doll.pet) e.doll.pet.visible = false; show.add(e.doll.root); });
  game.podium = order.slice(0, 3); crown = skeleton(); HATS.crown[1](crown, solid(GOLD, 'metal'), solid('#ff5fa2', 'shiny'), {}, crown.root); show.add(crown.root); crown.root.scale.setScalar(1.15); crown.drop = 1.6; crown.on = win;
  const before = rankAt(save.points); let got = 0; for (const e of kids) got += e.total + (e === win ? 10 : 0); save.points += got; if (win.kid) save.wins++; store(); const up = rankAt(save.points) > before;
  sfx.win(); sfx.cheer(1.2); joy(5); await wait(.5); if (run !== game.run) return; say(win.kid ? 'win' : 'good', ...(up ? ['level'] : []));
  for (let i = 0; i < 4; i++) { burst(new T.Vector3((i % 2 ? 1 : -1) * 1.4, 4.4, 2), th.motif, th.colors, 26, 3, show); await wait(.5); if (run !== game.run) return; }
  const names = win.kid ? (save.two ? `${win.name} wins!` : 'You win!') : `${win.name} wins!`;
  card(names, up ? `New level: ${RANKS[rankAt(save.points)][1]}!` : `+${got} star points`, [['Next show', startRound], ['Home', goHome]], {low: true, body: order.map((e, i) => `<div class="place${e.kid ? ' me' : ''}"><b>${i + 1}</b><span>${e.name}</span><span>${e.total} ${STAR()}</span></div>`).join('')});
}
let podiumG = null;
function podium(th, spots) { podiumG = group(stageG, 0, RY, 1.6); spots.forEach(([x, h], i) => { put(podiumG, cyl(.78, .82, h, solid(i ? '#ffffff' : th.stage[1], 'shiny'), 44), x, h / 2, 0); put(podiumG, ring(.79, .035, solid(GOLD, 'metal')), x, h, 0, Math.PI / 2); put(podiumG, texNumber(i + 1), x, h * .5, .83); }); still(podiumG); }
function texNumber(n) { return mesh(new T.PlaneGeometry(.42, .42), new T.MeshBasicMaterial({transparent: true, map: texture(canvas(96, 96, c => { c.fillStyle = '#e5257e'; c.font = '80px Shrikhand, Fredoka, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 48, 52); }))})); }
function dropCrown() { if (crown) { dropDoll(crown); crown = null; } game.podium = null; podiumG = null; }

/* ---------- confetti ---------- */
const bits = [];
function burst(pos, kind, colors, n, power, scene) { for (let i = 0; i < n; i++) { const s = new T.Sprite(motifMat(kind, pickOne(colors))); s.position.copy(pos); s.scale.setScalar(.1 + Math.random() * .16); scene.add(s); const a = Math.random() * TAU, r = Math.random() * power * .6; bits.push({s, v: new T.Vector3(Math.cos(a) * r, power * (.4 + Math.random() * .7), Math.sin(a) * r * .6), life: 2.2}); } }
function clearBits() { bits.forEach(b => b.s.removeFromParent()); bits.length = 0; }

/* ---------- cameras ---------- */
let shot = 'wide', free = {x: 0, y: 0, w: 1, h: 1};
function layout() {
  viewW = cv.clientWidth || innerWidth; viewH = cv.clientHeight || innerHeight; const dpr = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== Math.floor(viewW * dpr) || cv.height !== Math.floor(viewH * dpr)) { renderer.setPixelRatio(dpr); renderer.setSize(viewW, viewH, false); }
  // The part of the screen nothing covers: the model is framed inside it.
  const r = {x: 0, y: 0, w: viewW, h: viewH}, side = viewW >= viewH;
  if (game.screen === 'dress' && !$('dressing').hidden) { const p = $('panel').getBoundingClientRect(); if (side) r.w = p.left; else { r.y = 50; r.h = p.top - 54; } if (side) { r.y = 46; r.h = viewH - 50; } }
  if (game.screen === 'home') { const p = $('home').querySelector('.sheet').getBoundingClientRect(), h = $('home').querySelector('h1').getBoundingClientRect(); if (side) { r.w = p.left; r.y = h.bottom * .8; r.h = viewH - r.y; } else { r.y = h.bottom; r.h = Math.max(160, p.top - h.bottom); } }
  free = r; camera.aspect = r.w / r.h; camera.setViewOffset(r.w, r.h, -r.x, -r.y, viewW, viewH);
}
addEventListener('resize', () => { layout(); snapCam = true; });
if (window.ResizeObserver) { const ro = new ResizeObserver(() => layout()); ro.observe(cv); ro.observe($('panel')); }
// Stand back far enough to fit this much height and width.
function fit(cx, cy, w, h, up = .1) { const f = Math.tan(camera.fov * Math.PI / 360), d = Math.max(h / 2 / f, w / 2 / f / camera.aspect); wantAt.set(cx, cy, 0); wantPos.set(cx, cy + d * up, d); }
function moveCamera(dt) {
  let k = 1 - Math.exp(-dt * 5), fov = 28;
  if (game.screen !== 'show') {
    const s = game.screen === 'dress' && !$('dressing').hidden ? game.slot : '', hd = HIP + 1.24 + (doll ? doll.lift : 0);
    if (FACES.includes(s)) fit(0, hd, 1.15, 1.15, .03); else if (['hair', 'hat', 'face'].includes(s)) fit(0, hd - .08, 1.9, 1.95, .03); else if (['neck', 'jewel'].includes(s)) fit(0, hd - .5, 1.9, 1.9, .03); else if (['shoes', 'socks'].includes(s)) fit(0, .75, 1.7, 1.8, .16);
    else fit(look().pet ? -.25 : 0, 1.72, look().pet ? 2.5 : 2.2, 3.95);
  } else {
    const tall = camera.aspect < 1, P = walker && walker.P, z = P ? P.root.position.z : 0; fov = tall ? 44 : 34;
    if (shot === 'wide') { const a = time * .1; wantPos.set(Math.sin(a) * 1.5, 3.6, 14.5); wantAt.set(0, 2.6, -4); }
    if (shot === 'walk') { const close = walker && walker.to === null; if (close) { const d = tall ? 7.4 : 8.6; wantPos.set(Math.sin(time * .5) * .7, RY + 2.1, FRONT + d); wantAt.set(0, RY + (tall ? 1.5 : 1.35), FRONT); } else { wantPos.set(1.1, RY + 1.9, Math.max(z + 7.4, 3)); wantAt.set(0, RY + 1.35, z); } }
    if (shot === 'leave') wantAt.set(0, RY + 1.5, 0);
    if (shot === 'podium') { const side = !tall && !$('card').hidden ? 1.9 : 0; if (tall) { wantPos.set(0, 3.1, 14.2); wantAt.set(0, $('card').hidden ? 2.6 : .7, 1.6); } else { wantPos.set(side, 3, 11.4); wantAt.set(side, 2.75, 1.6); } }
  }
  if (snapCam) { k = 1; snapCam = false; if (shot === 'walk' && game.screen === 'show') { wantPos.z = -1.2; } }
  camPos.lerp(wantPos, k); camAt.lerp(wantAt, k); camera.position.copy(camPos); camera.lookAt(camAt); camera.fov += (fov - camera.fov) * (k === 1 ? 1 : k); camera.updateProjectionMatrix();
}

/* ---------- every frame ---------- */
function update(dt) {
  time += dt; music(dt);
  for (let i = waits.length - 1; i >= 0; i--) { const w = waits[i]; if ((w.t -= dt) <= 0) { waits.splice(i, 1); if (w.run === game.run) w.ok(); } }
  if (noteT > 0 && (noteT -= dt) <= 0) $('note').hidden = true;
  if (flashV > .01) { flashV *= Math.exp(-dt * 7); $('flash').style.opacity = flashV; } else if (flashV) { flashV = 0; $('flash').style.opacity = 0; }
  if (game.left > 0 && !$('dressing').hidden) { const s = Math.ceil(game.left); game.left -= dt; const n = Math.ceil(game.left); if (n !== s || !$('clock').textContent) { $('clock').textContent = `${n / 60 | 0}:${String(n % 60).padStart(2, '0')}`; $('clock').className = n <= 15 ? 'hurry' : ''; if (n <= 5 && n > 0) sfx.tick(); if (n <= 0) return finishDressing(); } }
  if (game.screen !== 'show') {
    if (doll) { if (!drag) { turnBy += turnV * dt; turnV *= Math.exp(-dt * 3); } doll.root.rotation.y = turnBy; if (poseT > 0) poseT -= dt; else dollPose = game.screen === 'home' ? ['stand', 'wave', 'hips', 'think'][Math.floor(time / 2.6) % 4] : 'stand'; animate(doll, dollPose, time, dt); }
  } else {
    if (walker) { const r = walker.P.root; let walk = 0; if (walker.to !== null) { const d = walker.to - r.position.z, s = Math.sign(d); r.position.z += s * Math.min(Math.abs(d), walker.speed * dt); walk = 1; const face = s > 0 ? 0 : Math.PI; r.rotation.y += (face - r.rotation.y) * Math.min(1, dt * 8); if (Math.abs(d) < .02) walker.to = null; } animate(walker.P, walker.pose, time, dt, walk); const sd = show.userData.sun; sd.position.set(3, 7.5, r.position.z + 6.5); sd.target.position.set(0, 1, r.position.z); }
    if (game.podium) { game.podium.forEach(e => animate(e.doll, e.pose, time + e.total, dt)); const sd = show.userData.sun; sd.position.set(3, 7.5, 8); sd.target.position.set(0, 1.5, 1.6); if (crown) { crown.drop += (0 - crown.drop) * (1 - Math.exp(-dt * 2.2)); const P = crown.on.doll; P.head.getWorldPosition(tmpP); crown.root.position.set(tmpP.x, tmpP.y + (P.hatUp || 0) + crown.drop + (crown.on.look.hat ? .45 : .02), tmpP.z); crown.root.rotation.y = crown.drop * 5; } }
    joyT = Math.max(0, joyT - dt); crowd.joy += ((joyT > 0 ? 1 : 0) - crowd.joy) * Math.min(1, dt * 4); moveCrowd(time);
  }
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.life -= dt; b.v.y -= dt * 3.2; b.v.multiplyScalar(1 - dt * .5); b.s.position.addScaledVector(b.v, dt); if (b.life < .4) b.s.scale.multiplyScalar(1 - dt * 5); if (b.life <= 0) { b.s.removeFromParent(); bits.splice(i, 1); } }
  moveCamera(dt);
}
function draw() { if (todo.length) { someThumbs(); refreshCopies(); } renderer.render(game.screen === 'show' ? show : room, camera); }

/* ---------- touch and buttons ---------- */
let drag = null;
cv.addEventListener('pointerdown', e => { audio(); drag = {id: e.pointerId, x: e.clientX, far: 0, t: performance.now()}; turnV = 0; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
cv.addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId) return; const d = e.clientX - drag.x, now = performance.now(); drag.x = e.clientX; drag.far += Math.abs(d); turnBy += d * .011; turnV = clamp(d * .011 / Math.max(.008, (now - drag.t) / 1000), -8, 8); drag.t = now; });
const endDrag = () => { if (drag && drag.far < 8 && game.screen !== 'show') { dollPose = pickOne(Object.keys(POSES).filter(p => POSES[p].n)); poseT = 1.6; sfx.tap(); } drag = null; };
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', () => { drag = null; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (game.screen !== 'show' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && document.activeElement.tagName !== 'INPUT') turnBy += e.key === 'ArrowLeft' ? -.3 : .3; });
$('play').onclick = () => { sfx.tap(); startRound(); };
$('free').onclick = () => { sfx.tap(); game.theme = null; if (save.two) card('Who is dressing up?', '', [['Player 1', () => startDressing(0, true)], ['Player 2', () => startDressing(1, true)]]); else startDressing(0, true); };
$('book').onclick = () => { sfx.tap(); openBook(); };
for (const [id, k, v] of [['p1', 'two', false], ['p2', 'two', true], ['slow', 'fast', false], ['fast', 'fast', true]]) $(id).onclick = () => { save[k] = v; store(); sfx.tap(); drawHome(); };
$('sound').onclick = () => { save.sound = !save.sound; store(); $('sound').setAttribute('aria-pressed', save.sound); if (!save.sound) { hush(); if (AC) AC.suspend(); } else { audio(); sfx.tap(); } };
$('sound').setAttribute('aria-pressed', save.sound);
document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : save.sound && AC.resume(); });

/* ---------- filling the whole screen (same as Cat and mouse) ---------- */
const asApp = navigator.standalone || ['standalone', 'fullscreen'].some(m => matchMedia(`(display-mode: ${m})`).matches);
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const framed = window.self !== window.top; let installAsk = null;
function fullButton() { $('full').hidden = !!asApp || !!document.fullscreenElement || !(installAsk || apple && !framed || document.fullscreenEnabled); $('full').textContent = installAsk || apple && !framed ? 'Add to home screen' : 'Full screen'; layout(); }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installAsk = e; fullButton(); });
addEventListener('appinstalled', () => { installAsk = null; fullButton(); });
document.addEventListener('fullscreenchange', fullButton);
$('full').onclick = () => {
  sfx.tap();
  if (installAsk) { const ask = installAsk; installAsk = null; ask.prompt(); ask.userChoice.finally(fullButton); }
  else if (apple && !framed) card('Play on the whole screen', 'Tap the Share button (it may be under the three dots), then Add to Home Screen, then Add. Open the game from its new star picture.', [['Got it', closeCard]]);
  else document.documentElement.requestFullscreen({navigationUI: 'hide'}).catch(() => {});
};

/* ---------- start ---------- */
layout(); goHome(); fullButton(); let welcomed = false;
addEventListener('pointerdown', () => { if (!welcomed) { welcomed = true; if (game.screen === 'home') say('hello'); } }, {once: true, capture: true});
let lastT = 0, running = true;
function frame(t) { if (running) { const dt = Math.min(.05, (t - lastT) / 1000 || 0); lastT = t; if (!document.hidden) { update(dt); draw(); } } requestAnimationFrame(frame); }
requestAnimationFrame(frame);
if (document.fonts) document.fonts.ready.then(layout);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active && r.active.postMessage('fill')).catch(() => {});
