// Our Town: who is playing, walking about, doing things together, split screen, and going into the games.
(() => {
  const $ = id => document.getElementById(id), PI = Math.PI, MANY = Link.SEATS.length, TINT = ['#e5257e', '#7a3fd8', '#1b62c4', '#1f7f46', '#b84a08', '#8a6200', '#0d7a75', '#c22a1a', '#2b3f8f', '#5c6f12'], SOFT = ['#ffd3e6', '#ddccff', '#cfe3ff', '#cdf0d8', '#ffdcc2', '#fff1bd', '#c9f1ee', '#ffd0ca', '#d3dafa', '#e6f2bd'];
  const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
  const toward = (a, b, k) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return a + d * Math.min(1, k); };

  /* ---------- saved on this tablet only ---------- */
  const KEY = 'ourtown-v1', save = {names: ['', ''], looks: [null, null], code: '', device: '', sound: true, found: 0, round: 1, got: {}};
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  while (save.names.length < MANY) save.names.push(''); while (save.looks.length < MANY) save.looks.push(null);
  if (!save.device) save.device = Link.makeCode();
  const nameOf = i => save.names[i] || `Player ${i + 1}`, lookOf = i => People.tidy(save.looks[i] || People.STARTERS[i]);

  /* ---------- sound ---------- */
  let AC = null;
  function tone(f0, f1, dur, vol = .12, at = 0, type = 'triangle') {
    if (!save.sound) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return; }
    const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + .05);
  }
  const tune = (notes, gap, vol) => notes.forEach((n, i) => tone(n, n, .22, vol, i * gap));
  const sfx = {tap: () => tone(620, 820, .08), jump: () => tone(300, 720, .22, .1), boing: () => tone(180, 640, .35, .13, 0, 'sine'), star: () => tune([784, 988, 1319], .07), clap: () => { tone(900, 200, .07, .2, 0, 'square'); tune([659, 880], .08); }, hug: () => tune([523, 659, 784], .12), hello: () => tune([659, 784], .1), win: () => tune([523, 659, 784, 1047, 784, 1047], .13)};

  /* ---------- drawing ---------- */
  const cv = $('cv'); let R;
  try { R = new T.WebGLRenderer({canvas: cv, antialias: (devicePixelRatio || 1) < 2, powerPreference: 'high-performance'}); } catch (e) { $('note').hidden = false; $('note').textContent = 'This tablet can\'t show the 3D town. Try another one.'; throw e; }
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.autoClear = false;
  const ENV = (() => { const s = new T.Scene(); s.background = new T.Color('#aaa4b4'); for (const [c, k, x, y, z, r] of [['#ffffff', 4, 3, 5, 4, 1.8], ['#ffe3ef', 3, -5, 2, 3, 1.4], ['#dff3ff', 2.5, 0, 3, -6, 1.6]]) { const m = new T.Mesh(new T.SphereGeometry(r, 16, 12), new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(k)})); m.position.set(x, y, z); s.add(m); } const g = new T.PMREMGenerator(R), t = g.fromScene(s, .04).texture; g.dispose(); return t; })();
  let ratio = Math.min(devicePixelRatio || 1, 1.75), W = 0, H = 0;
  function size() { W = innerWidth; H = innerHeight; R.setPixelRatio(ratio); R.setSize(W, H, false); panes.forEach(layout); }
  addEventListener('resize', size);

  /* ---------- the players ---------- */
  const people = TINT.map((_, seat) => ({seat, seen: null, here: false, local: false, x: 0, z: 0, y: 0, vy: 0, yaw: 0, walk: 0, floor: 0, em: null, k: 0, place: '', goal: null, to: null, look: '', P: null}));
  const present = () => people.filter(p => p.here), out = () => people.filter(p => p.here && !p.place);
  const gap = (p, o) => Math.hypot(o.x - p.x, o.z - p.z), others = p => people.filter(o => o !== p && o.here).sort((a, b) => !!a.place - !!b.place || gap(p, a) - gap(p, b));
  // The closest other player, or someone inside a game if nobody else is out.
  const mate = p => others(p)[0] || null;
  function dress(p, look) { const s = JSON.stringify(look); if (p.P && p.look === s) return; if (p.P) dropDoll(p.P); p.look = s; p.P = People.dressed(look, ENV); Town.scene.add(p.P.root); place(p); }
  function place(p) { p.P.root.visible = p.here && !p.place; p.P.root.position.set(p.x, p.floor + p.y, p.z); p.P.root.rotation.y = p.yaw; }
  function arrive(p, local) { p.here = true; p.local = local; p.place = ''; p.em = p.goal = p.to = null; p.x = (p.seat % 2 ? 1.4 : -1.4) * (1 + (p.seat >> 1) % 3); p.z = 6.4 + (p.seat > 5 ? 2.6 : 0); Town.push(p, .5); p.y = p.vy = p.walk = 0; p.yaw = PI; }
  function vanish(p) { p.here = false; if (p.P) p.P.root.visible = false; }

  /* ---------- doing things: some alone, some together ---------- */
  const DO = {wave: ['👋', 'Wave', 2], five: ['🙌', 'High five', 1.5, 1.28], hug: ['🤗', 'Hug', 2.6, .66], dance: ['💃', 'Dance', 5], follow: ['🤝', 'Follow me', 3], jump: ['⬆️', 'Jump', 0]};
  function begin(p, what, side = 0, o = null) {
    if (what === 'jump') { if (p.y <= 0) { p.vy = 8.6; if (p.local) sfx.jump(); } return; }
    p.em = {what, t: 0, side, o, cheered: false}; if (what === 'wave' || what === 'follow') sfx.hello(); if (what === 'dance') tune([523, 659, 784, 659, 523, 659, 784, 1047], .16, .07);
  }
  // Both players' halves of a high five or a hug start at once, facing each other.
  function together(p, o, what) { const r = Math.atan2(o.x - p.x, o.z - p.z); if (p.local) p.yaw = r; else p.face = r; if (o.local) { o.goal = null; o.yaw = r + PI; } else o.face = r + PI; begin(p, what, 0, o); begin(o, what, 1, p); }
  function act(p, what) {
    if (p.place) return; const o = mate(p), pair = DO[what][3];
    if (!pair) { if (what !== 'jump') p.goal = null; begin(p, what); tell(p, what); return; }
    if (!o || o.place) return note(o ? `${nameOf(o.seat)} is in ${o.place}` : 'Nobody else is here yet');
    p.goal = {who: o, near: pair, then: () => { tell(p, what + ':' + o.seat); together(p, o, what); }}; p.em = null;
  }
  function tell(p, what) { p.said = what; p.k = p.k % 99999 + 1; }

  /* ---------- moving ---------- */
  const SPEED = 7.4;
  function drive(p, pane, dt) {
    let mx = pane.joy.x + pane.key.x, mz = pane.joy.y + pane.key.y, want = Math.min(1, Math.hypot(mx, mz)); const busy = p.em && DO[p.em.what][3];
    if (want > .12) { if (!busy) { p.goal = null; if (p.em && p.em.what !== 'wave') p.em = null; } }
    else { want = 0; pane.camEase = Math.max(0, pane.camEase - dt); }
    let dir = null;
    if (want && !busy) dir = pane.yaw - Math.atan2(mx, -mz);
    else if (p.goal) {
      const g = p.goal, gx = g.who ? g.who.x : g.x, gz = g.who ? g.who.z : g.z, d = Math.hypot(gx - p.x, gz - p.z); g.t = (g.t || 0) + dt;
      if (g.who && (!g.who.here || g.who.place) || g.t > 14) p.goal = null;
      else if (d < (g.near || .3) + .06) { p.goal = null; if (g.near && d > .01) { const n = {x: gx - (gx - p.x) / d * g.near, z: gz - (gz - p.z) / d * g.near}; p.x = n.x; p.z = n.z; } if (g.then) g.then(); }
      else { dir = Math.atan2(gx - p.x, gz - p.z) + (g.side || 0); want = Math.min(1, .35 + (d - (g.near || .2)) * .5); }
    }
    const v = dir === null ? 0 : want;
    if (dir !== null) {
      const ox = p.x, oz = p.z, step = SPEED * v * dt; p.yaw = toward(p.yaw, dir, dt * 12); p.x += Math.sin(dir) * step; p.z += Math.cos(dir) * step; Town.push(p, .5);
      // Walking to somewhere behind a wall: slide around it.
      if (p.goal) { const moved = Math.hypot(p.x - ox, p.z - oz); if (moved < step * .55) p.goal.side = (p.goal.side || .2) > 0 ? Math.min(1.9, (p.goal.side || .2) + dt * 6) : p.goal.side; else p.goal.side = Math.max(0, (p.goal.side || 0) - dt * 1.2); }
    }
    p.walk += (v - p.walk) * Math.min(1, dt * 12);
    if (Town.onRide(p.x, p.z) && p.walk < .3 && p.y <= .01) { const a = -Town.SPIN * dt, dx = p.x - Town.RIDE.x, dz = p.z - Town.RIDE.z, c = Math.cos(a), s = Math.sin(a); p.x = Town.RIDE.x + dx * c - dz * s; p.z = Town.RIDE.z + dx * s + dz * c; p.yaw += Town.SPIN * dt; pane.yaw += Town.SPIN * dt * .35; }
  }
  // The other tablet sends about eight updates a second; this fills in the steps between.
  function follow(p, dt) {
    if (!p.to) return; const dx = p.to.x - p.x, dz = p.to.z - p.z, d = Math.hypot(dx, dz); if (d > 9) { p.x = p.to.x; p.z = p.to.z; } else { const k = 1 - Math.exp(-dt * 9); p.x += dx * k; p.z += dz * k; }
    const busy = p.em && DO[p.em.what][3]; p.yaw = toward(p.yaw, busy && p.face !== undefined ? p.face : p.to.r, dt * 10); if (!busy) p.face = undefined; p.walk += (Math.max(p.to.v, Math.min(1, d * .8 - .1)) - p.walk) * Math.min(1, dt * 10); if (p.walk < .01) p.walk = 0;
  }
  function body(p, dt, t) {
    const f = Town.floorAt(p.x, p.z); p.floor += (f - p.floor) * Math.min(1, dt * 14);
    if (p.vy || p.y > 0) { p.vy -= 21 * dt; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; } }
    if (p.y === 0 && !p.vy && Town.onPad(p.x, p.z)) { p.vy = 12.5; if (p.local) sfx.boing(); }
    let pose = p.y > .25 ? 'air' : 'stand';
    if (p.em) { const e = p.em, len = DO[e.what][2]; e.t += dt; if (DO[e.what][3]) { pose = e.what + e.side; if (!e.cheered && e.t > .3) { e.cheered = true; if (!e.side) { sfx[e.what === 'hug' ? 'hug' : 'clap'](); const o = e.o; Town.burst((p.x + o.x) / 2, 3, (p.z + o.z) / 2, e.what === 'hug' ? 14 : 24, 3.6); } } } else if (p.y <= .25) pose = e.what; if (e.t > len) p.em = null; }
    if (party > 0 && !p.em && pose === 'stand' && p.walk < .1) pose = 'cheer';
    place(p); People.animate(p.P, pose, t, dt, p.walk);
  }

  // In a full town only the closest players throw a shadow, redrawn every other frame. It keeps slower tablets smooth.
  function shadows() {
    const all = out(), mine = all.filter(p => p.local), close = p => Math.min(...mine.map(m => gap(m, p)));
    const near = all.length > 5 && mine.length ? new Set([...all].sort((a, b) => close(a) - close(b)).slice(0, 5)) : new Set(all);
    for (const p of all) { const on = near.has(p); if (p.P.shaded === on) continue; p.P.shaded = on; p.P.casts = p.P.casts || (() => { const l = []; p.P.root.traverse(o => { if (o.castShadow) l.push(o); }); return l; })(); p.P.casts.forEach(o => { o.castShadow = on; }); }
  }

  /* ---------- stars ---------- */
  let party = 0;
  const layStars = () => { Town.layStars(save.round, save.got); panes.forEach(score); };
  function collect() {
    if (party > 0) return;
    for (const p of out()) if (p.local) Town.stars.forEach((s, i) => { if (s.got || Math.hypot(p.x - s.x, p.z - s.z) > 1.3) return; s.got = true; s.g.visible = false; save.got['s' + i] = true; save.found++; store(); sfx.star(); Town.burst(s.x, 1.5, s.z, 16, 3.5); panes.forEach(score); Link.star(i); allFound(); });
  }
  function allFound() { if (party > 0 || Object.keys(save.got).length < Town.STARS) return; party = 6; sfx.win(); note(present().length > 1 ? 'You found them all together!' : 'You found them all!', 5); }
  function partyOn(dt) { if (party <= 0) return; const was = party; party -= dt; if (Math.floor(was * 2.5) !== Math.floor(party * 2.5)) { const p = out()[0] || people[0]; Town.burst(p.x + Math.random() * 12 - 6, 6 + Math.random() * 3, p.z - 2 - Math.random() * 5, 34, 6.5); } if (party <= 0) { const r = save.round; if (Link.joined && Link.live) Link.nextRound(r); else { save.round = r + 1; save.got = {}; store(); layStars(); } } }

  /* ---------- one pane for each player on this tablet ---------- */
  let panes = [];
  const HOME_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.500 11.500H5V20h5v-5.500h4V20h5v-8.500h2.500z" fill="#3b1c5a"/></svg>';
  function makePane(p, i, n) {
    const box = el('div', 'pane' + (n > 1 ? ' split' : '')), cam = new T.PerspectiveCamera(50, 1, .1, 260), pane = {p, i, n, box, cam, yaw: PI, pitch: .24, joy: {x: 0, y: 0}, key: {x: 0, y: 0}, camEase: 0, at: null, tags: []};
    box.innerHTML = `<div class="pill score" style="--c:${TINT[p.seat]}"></div><button class="leave" aria-label="Go to the start">${HOME_ICON}</button><button class="pill sister"></button>
      <button class="enter" hidden></button><div class="joy"><i></i></div><div class="acts">${Object.entries(DO).map(([k, [e, l]]) => `<button data-do="${k}"><i aria-hidden="true">${e}</i>${l}</button>`).join('')}</div>`;
    $('panes').append(box); const q = s => box.querySelector(s); pane.enter = q('.enter'); pane.sister = q('.sister'); pane.scoreEl = q('.score');
    q('.leave').onclick = () => { sfx.tap(); home(); };
    box.querySelectorAll('[data-do]').forEach(b => { b.onpointerdown = e => { e.stopPropagation(); act(p, b.dataset.do); }; b.onclick = e => { if (!e.detail) act(p, b.dataset.do); }; });
    // Walks to the player it names. Already there? Then on to the next one.
    pane.sister.onclick = () => { const all = others(p).filter(q => !q.place), o = all.find(q => gap(p, q) > 3.5) || all[0]; if (!o) return; sfx.tap(); p.goal = {who: o, near: 2.2}; };
    pane.enter.onclick = () => { if (pane.door) enter(p, pane.door); };
    const joy = q('.joy'), knob = joy.firstChild; let id = null;
    const pull = e => { const r = joy.getBoundingClientRect(), k = r.width / 2; let x = (e.clientX - r.left - k) / k, y = (e.clientY - r.top - k) / k; const d = Math.max(1, Math.hypot(x, y)); pane.joy = {x: x /= d, y: y /= d}; knob.style.transform = `translate(${x * k * .6}px,${y * k * .6}px)`; };
    joy.onpointerdown = e => { e.stopPropagation(); id = e.pointerId; joy.setPointerCapture(id); pull(e); }; joy.onpointermove = e => { if (e.pointerId === id) pull(e); };
    joy.onpointerup = joy.onpointercancel = joy.onlostpointercapture = e => { if (e.pointerId !== id) return; id = null; pane.joy = {x: 0, y: 0}; knob.style.transform = ''; };
    // Drag to look around, tap the ground to walk there, tap another player to go to them.
    let down = null;
    box.onpointerdown = e => { if (e.target !== box) return; down = {id: e.pointerId, x: e.clientX, y: e.clientY, far: 0, t: performance.now()}; box.setPointerCapture(e.pointerId); };
    box.onpointermove = e => { if (!down || e.pointerId !== down.id) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; down.far += Math.hypot(dx, dy); down.x = e.clientX; down.y = e.clientY; if (down.far > 10) { pane.yaw += dx * .007; pane.pitch = clamp(pane.pitch + dy * .004, .04, .75); pane.camEase = 2.5; } };
    box.onpointerup = e => { if (!down || e.pointerId !== down.id) return; const tap = down.far < 10 && performance.now() - down.t < 500; down = null; if (tap) tapped(pane, e); }; box.onpointercancel = () => { down = null; };
    for (const o of people) { const t = el('div', 'tag'); t.style.setProperty('--c', TINT[o.seat]); t.textContent = nameOf(o.seat); const s = el('div', 'say'); s.textContent = 'Follow me!'; box.append(t, s); pane.tags.push({o, t, s}); }
    layout(pane); score(pane); return pane;
  }
  function layout(pane) {
    const wide = W >= H, i = pane.i, n = pane.n; pane.r = n === 1 ? [0, 0, W, H] : wide ? [i * W / 2, 0, W / 2, H] : [0, i * H / 2, W, H / 2]; const [x, y, w, h] = pane.r;
    Object.assign(pane.box.style, {left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px'}); pane.box.classList.toggle('small', w < 560); pane.cam.aspect = w / h; pane.cam.fov = w < h ? 62 : 50; pane.cam.updateProjectionMatrix();
  }
  const ray = new T.Raycaster(), pt = new T.Vector2(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0), v = new T.Vector3();
  function tapped(pane, e) {
    const [x, y, w, h] = pane.r, p = pane.p; pt.set((e.clientX - x) / w * 2 - 1, 1 - (e.clientY - y) / h * 2); ray.setFromCamera(pt, pane.cam); const o = others(p).find(q => !q.place && ray.ray.distanceToPoint(v.set(q.x, 1.8, q.z)) < 1.1);
    if (o) { p.goal = {who: o, near: 2.2}; return sfx.tap(); }
    if (ray.ray.intersectPlane(ground, v) && Math.hypot(v.x, v.z) < 46) { p.goal = {x: v.x, z: v.z}; Town.push(p.goal, .6); p.em = null; sfx.tap(); }
  }
  function score(pane) { pane.scoreEl.textContent = `⭐ ${Object.keys(save.got).length} of ${Town.STARS}`; }
  const WALKING = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
  function drawPane(pane, dt) {
    const p = pane.p, cam = pane.cam; if (p.walk > .15 && pane.camEase <= 0) { let d = (p.yaw - pane.yaw) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; if (Math.abs(d) < 2.4) pane.yaw += d * Math.min(1, dt * 1.3); }
    // Step back a little when players stand together, so both fit in the picture.
    const o = mate(p), far = (o && !o.place ? clamp(9.6 - Math.hypot(o.x - p.x, o.z - p.z) * .15, 8, 9.6) : 8) * (cam.aspect < 1 ? 1.12 : 1), c = Math.cos(pane.pitch), want = new T.Vector3(p.x, p.floor + p.y * .5 + 2.5, p.z);
    pane.at = pane.at ? pane.at.lerp(want, Math.min(1, dt * 9)) : want; cam.position.set(pane.at.x - Math.sin(pane.yaw) * c * far, Math.max(.6, pane.at.y + Math.sin(pane.pitch) * far), pane.at.z - Math.cos(pane.yaw) * c * far);
    // Come closer instead of looking through a wall.
    const free = {x: cam.position.x, z: cam.position.z}; Town.push(free, .7); const pushed = Math.hypot(free.x - cam.position.x, free.z - cam.position.z); if (pushed > .01) cam.position.y += Math.min(4, pushed); cam.position.x = free.x; cam.position.z = free.z; cam.lookAt(pane.at); cam.updateMatrixWorld();
    const door = p.place ? null : Town.doors.find(d => Math.hypot(d.x - p.x, d.z - p.z) < 2.9); if (door !== pane.door) { pane.door = door; pane.enter.hidden = !door; if (door) pane.enter.innerHTML = `${door.label}<small>${door.name}</small>`; }
    const [, , w, h] = pane.r;
    for (const {o: q, t, s} of pane.tags) { const vis = q.here && !q.place; let show = false; if (vis) { v.set(q.x, q.floor + q.y + 3.55, q.z).project(cam); show = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1; } t.hidden = !show || q === p; s.hidden = !show || !(q.em && q.em.what === 'follow'); if (show) { const at = `translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px) translate(-50%,-100%)`; t.style.transform = at; s.style.transform = at + ' translateY(-34px)'; } }
    let text = 'On my own'; const n = present().length; pane.sister.style.setProperty('--c', TINT[(o || p).seat]); if (o) { if (o.place) text = `${nameOf(o.seat)} is in ${o.place}`; else { const d = Math.hypot(o.x - p.x, o.z - p.z), a = pane.yaw - Math.atan2(o.x - p.x, o.z - p.z); text = d < 7 ? `${nameOf(o.seat)} is here` : `Find ${nameOf(o.seat)} <u>${WALKING[(Math.round(a / (PI / 4)) % 8 + 8) % 8]}</u>`; } if (n > 2) text += ` · ${n} playing`; } else if (Link.joined) text = linkNote === 'on' ? 'Waiting for the others' : 'Joining…';
    if (pane.text !== text) { pane.text = text; pane.sister.innerHTML = ''; text.split(/(<u>.<\/u>)/).forEach(x => { const m = /^<u>(.)<\/u>$/.exec(x); if (m) { const u = document.createElement('u'); u.textContent = m[1]; pane.sister.append(u); } else if (x) pane.sister.append(x); }); }
  }

  /* ---------- going into a game ---------- */
  const RUNWAY = 'runwaystars-v1'; let inside = null;
  const runwayLook = () => { try { const s = JSON.parse(localStorage.getItem(RUNWAY) || '{}'); return (s.looks || []).map(l => l ? JSON.stringify(l) : ''); } catch (e) { return []; } };
  // The first time, Runway Stars opens with the outfit she already has on. A look saved there is never replaced.
  function seedRunway(who) { try { const s = JSON.parse(localStorage.getItem(RUNWAY) || '{}'), L = s.looks = [0, 1].map(i => s.looks && s.looks[i] || null); let put = false; who.forEach(p => { const i = who.length > 1 ? p.seat : 0; if (!L[i]) { L[i] = lookOf(p.seat); put = true; } }); if (put) localStorage.setItem(RUNWAY, JSON.stringify(s)); } catch (e) {} }
  function enter(p, door) { sfx.tap(); const who = people.filter(q => q.here && q.local); who.forEach(q => { q.place = door.name; q.goal = null; q.walk = 0; q.em = null; }); seedRunway(who); inside = {who, before: runwayLook()}; panes.forEach(q => { q.joy = {x: 0, y: 0}; }); $('placeName').textContent = door.name; $('frame').src = door.src; $('place').hidden = false; send(true); }
  function leaveGame() {
    if (!inside) return; const {who, before} = inside, after = runwayLook(); inside = null; $('frame').src = 'about:blank'; $('place').hidden = true;
    // Whatever was put on in Runway Stars is worn in town too. Alone on a tablet, the first model there is hers.
    who.forEach(p => { p.place = ''; const i = who.length > 1 ? p.seat : 0; if (after[i] && after[i] !== before[i]) { save.looks[p.seat] = People.tidy(JSON.parse(after[i])); store(); dress(p, lookOf(p.seat)); } }); last = performance.now();
  }
  $('back').onclick = () => { sfx.tap(); leaveGame(); };

  /* ---------- the other tablets ---------- */
  let linkNote = '', sendT = 0;
  const round2 = n => Math.round(n * 100) / 100;
  // A full town sends a little less often, to stay well inside the free plan.
  function send(now) { if (!playing || !Link.joined || !now && performance.now() - sendT < (present().length > 4 ? 220 : 125)) return; sendT = performance.now(); for (const p of people) if (p.here && p.local) Link.send(p.seat, mine(p)); }
  const mine = p => ({x: round2(p.x), z: round2(p.z), r: round2(Math.atan2(Math.sin(p.yaw), Math.cos(p.yaw))), v: p.walk < .05 ? 0 : Math.round(p.walk * 10) / 10, e: p.said || '', k: p.k, w: p.place, l: p.look});
  Link.on.status = s => { linkNote = s; if (s === 'refused') note('The link to the other tablets isn\'t working. Ask a grown-up.', 5); };
  Link.on.taken = i => { home(); note(`${nameOf(i)} is already playing on another tablet. Pick someone else!`, 5); };
  Link.on.other = (i, s) => {
    const o = people[i]; if (!playing || o.local && o.here) return;
    if (!s || typeof s.x !== 'number' || typeof s.z !== 'number') { if (o.here) { vanish(o); note(`${nameOf(o.seat)} went home`); } o.seen = null; return; }
    const at = {x: clamp(s.x, -60, 60), z: clamp(s.z, -60, 60), r: +s.r || 0, v: clamp(+s.v || 0, 0, 1)}, isNew = !o.here;
    if (isNew) { arrive(o, false); Object.assign(o, {x: at.x, z: at.z, yaw: at.r}); note(`${nameOf(o.seat)} is here!`); sfx.hello(); }
    o.to = at; if (s.l !== o.look || !o.P) { let l = null; try { l = JSON.parse(s.l); } catch (e) {} dress(o, People.tidy(l || People.STARTERS[o.seat])); o.look = s.l; } o.place = s.w ? (Town.doors.find(d => d.name === s.w) || {name: 'a game'}).name : '';
    // 'wave' is for everyone, 'hug:3' is with one other player.
    const [what, w] = String(s.e || '').split(':'), q = people[w]; if (o.seen !== null && s.k !== o.seen && Object.hasOwn(DO, what)) { if (!DO[what][3]) begin(o, what); else if (q && q !== o && q.here && !q.place && q.P) together(o, q, what); } o.seen = s.k;
  };
  Link.on.stars = s => {
    const r = s && Number.isInteger(s.r) ? s.r : 1, got = {}; for (const k in s && s.g || {}) if (/^s[0-9]$/.test(k)) got[k] = true;
    const fresh = r === save.round && Object.keys(got).find(k => !save.got[k]); if (fresh) { sfx.star(); const f = Town.stars[+fresh[1]]; Town.burst(f.x, 1.5, f.z, 16, 3.5); }
    if (r !== save.round) party = 0; save.round = r; save.got = got; store(); layStars(); allFound();
  };

  /* ---------- starting and stopping ---------- */
  let playing = false;
  function play(who) {
    sfx.tap(); const seats = who === 'both' ? [0, 1] : [+who]; people.forEach(vanish); $('panes').textContent = ''; document.body.dataset.screen = 'town'; $('note').hidden = true;
    seats.forEach(i => { arrive(people[i], true); dress(people[i], lookOf(i)); }); panes = seats.map((s, i) => makePane(people[s], i, seats.length)); playing = true; party = 0; people.forEach(p => { p.seen = null; }); linkNote = ''; size();
    if (save.code) Link.join(save.code, save.device, Object.fromEntries(seats.map(i => [i, mine(people[i])]))); layStars();
    if (!keepAwake) wake();
  }
  function home() { Link.leave(); playing = false; people.forEach(vanish); panes = []; $('panes').textContent = ''; document.body.dataset.screen = 'home'; drawHome(); }
  let keepAwake = null; async function wake() { try { keepAwake = await navigator.wakeLock.request('screen'); keepAwake.addEventListener('release', () => { keepAwake = null; }); } catch (e) {} }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); if (playing && !keepAwake) wake(); } });

  const KEYS = [{KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0]}, {ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0]}], held = new Set();
  function keys() { panes.forEach((pane, i) => { const k = {x: 0, y: 0}; KEYS.forEach((m, j) => { if (panes.length > 1 && i !== j) return; for (const c in m) if (held.has(c)) { k.x += m[c][0]; k.y += m[c][1]; } }); pane.key = k; }); }
  addEventListener('keydown', e => { if (!playing || inside || !$('parent').hidden || e.target.tagName === 'INPUT') return; if (e.code === 'Space' && e.target.tagName !== 'BUTTON' && !e.repeat) act(panes[0].p, 'jump'); held.add(e.code); keys(); }); addEventListener('keyup', e => { held.delete(e.code); keys(); }); addEventListener('blur', () => { held.clear(); keys(); });

  /* ---------- home and the grown-ups' page ---------- */
  function portrait(i) {
    const c = document.querySelector(`[data-play="${i}"] canvas`), p = people[i]; dress(p, lookOf(i)); const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 20); s.add(new T.HemisphereLight('#ffffff', '#ffd9c8', 1.3)); const d = new T.DirectionalLight('#fff6ea', 1.6); d.position.set(2, 5, 6); s.add(d);
    const r = p.P.root; r.visible = true; r.position.set(0, 0, 0); r.rotation.y = i % 2 ? -.25 : .25; for (let k = 0; k < 3; k++) People.animate(p.P, 'wave', .75, .5); s.add(r); cam.position.set(0, 2.6, 5.4); cam.lookAt(0, 2.3, 0); R.setRenderTarget(null); R.setPixelRatio(1); R.setSize(300, 300, false); R.setScissorTest(false); R.setViewport(0, 0, 300, 300); R.setClearColor(0, 0); R.clear(); R.render(s, cam);
    const k = c.getContext('2d'); k.clearRect(0, 0, 300, 300); k.fillStyle = SOFT[i]; k.fillRect(0, 0, 300, 300); k.drawImage(cv, 0, 0, 300, 300); Town.scene.add(r); r.visible = false;
  }
  // Two players side by side need nothing. With a family code there is room for everyone.
  const both = document.querySelector('.both'), linked = () => !!(Link.ready && save.code);
  function drawHome() {
    const who = document.querySelector('.who'), n = linked() ? MANY : 2; who.classList.toggle('many', n > 2); who.querySelectorAll('[data-play]').forEach(b => { if (+b.dataset.play >= n) b.remove(); });
    for (let i = 0; i < n; i++) { if (!who.querySelector(`[data-play="${i}"]`)) { const b = el('button', '', '<canvas width="300" height="300"></canvas><b></b>'); b.dataset.play = i; both.before(b); } portrait(i); who.querySelector(`[data-play="${i}"] b`).textContent = nameOf(i); }
    $('linkState').textContent = linked() ? 'Everyone picks a different player.' : ''; size();
  }
  document.querySelector('.who').onclick = e => { const b = e.target.closest('[data-play]'); if (b) play(b.dataset.play); };
  let holdT = 0; const G = $('grown'); G.onpointerdown = () => { G.classList.add('on'); holdT = setTimeout(openParent, 3000); }; G.onpointerup = G.onpointerleave = G.onpointercancel = () => { G.classList.remove('on'); clearTimeout(holdT); }; G.onkeydown = e => { if (e.key === 'Enter' && !e.repeat) G.onpointerdown(); }; G.onkeyup = G.onpointerup; G.oncontextmenu = e => e.preventDefault();
  function openParent() { G.classList.remove('on'); drawNames(); $('snd').checked = save.sound; $('parent').hidden = false; drawLink(); }
  function drawNames() { const box = document.querySelector('.names'), n = linked() ? MANY : 2; for (let i = box.children.length; i < n; i++) { const l = el('label', '', `Player ${i + 1} is called`), x = el('input', ''); x.id = 'n' + i; x.maxLength = 14; x.autocomplete = 'off'; x.value = save.names[i]; l.append(x); box.append(l); } while (box.children.length > n) box.lastChild.remove(); }
  function drawLink(msg = '') {
    drawNames();
    const b = $('linkBox'); b.textContent = ''; const say = t => b.append(Object.assign(el('p', 'small'), {textContent: t})), btn = (t, fn, plain) => { const x = Object.assign(el('button', 'btn' + (plain ? ' plain' : '')), {textContent: t}); x.onclick = fn; return x; }, row = (...x) => { const r = el('div', 'row'); r.append(...x); b.append(r); };
    if (!Link.ready) return say('This isn\'t switched on yet. Two players can play side by side on this tablet for now.');
    if (save.code) { say(`Type this family code on the other tablets. Up to ${MANY} people can play, and everyone picks a different player.`); b.append(Object.assign(el('p', 'code'), {textContent: Link.pretty(save.code)})); say('Keep it in the family: anyone with this code can walk into your town.'); return row(btn('Stop linking', () => { save.code = ''; store(); drawLink(); }, true)); }
    say('Make a family code here, or type the one from another tablet.'); const i = el('input', ''); i.id = 'code'; i.placeholder = 'ABCD-EFGH-JKMN'; i.maxLength = 16; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Family code'); b.append(i); if (msg) say(msg);
    row(btn('Use this code', () => { const c = Link.clean(i.value); if (!Link.valid(c)) return drawLink('That code doesn\'t look right. It has 12 letters and numbers.'); save.code = c; store(); drawLink(); }), btn('Make a new code', () => { save.code = Link.makeCode(); store(); drawLink(); }, true));
  }
  $('done').onclick = () => { save.names = save.names.map((was, i) => $('n' + i) ? $('n' + i).value.trim().slice(0, 14) : was); save.sound = $('snd').checked; store(); $('parent').hidden = true; drawHome(); };
  let noteT = 0; function note(text, sec = 2.6) { $('note').textContent = text; $('note').hidden = false; clearTimeout(noteT); noteT = setTimeout(() => { $('note').hidden = true; }, sec * 1000); }

  /* ---------- every frame ---------- */
  let last = performance.now(), time = 0, slow = 0, spin = 0, beat = false; const homeCam = new T.PerspectiveCamera(46, 1, .1, 260);
  function frame(now) {
    requestAnimationFrame(frame); const real = (now - last) / 1000, dt = Math.min(.05, Math.max(0, real)); last = now; if (document.hidden) return; tick(dt);
    // On a tablet that can't keep up, draw a little less sharply.
    slow = real > .036 && real < .5 ? slow + 1 : Math.max(0, slow - .5); if (slow > 90 && ratio > .8) { slow = 0; ratio = Math.max(.8, ratio * .82); size(); }
  }
  function tick(dt) { send(); if (!inside) step(dt); }
  function step(dt) {
    time += dt; if (playing) { for (const p of out()) { p.local ? drive(p, panes.find(q => q.p === p), dt) : follow(p, dt); } for (const p of out()) body(p, dt, time); people.forEach(p => { if (p.P && p.here && p.place) p.P.root.visible = false; }); shadows(); collect(); partyOn(dt); }
    Town.update(dt, time, out()); Town.sun.target.position.set(0, 0, 0); R.shadowMap.needsUpdate = present().length < 6 || (beat = !beat); R.setScissorTest(true);
    const draw = (cam, [x, y, w, h]) => { R.setViewport(x, H - y - h, w, h); R.setScissor(x, H - y - h, w, h); R.render(Town.scene, cam); };
    R.clear(); if (playing) panes.forEach(p => { drawPane(p, dt); draw(p.cam, p.r); }); else { spin += dt * .05; homeCam.aspect = W / H; homeCam.updateProjectionMatrix(); homeCam.position.set(Math.sin(spin) * 31, 13, Math.cos(spin) * 31); homeCam.lookAt(0, 5, 0); draw(homeCam, [0, 0, W, H]); }
  }
  Town.scene.add(Town.sun.target); layStars(); drawHome(); requestAnimationFrame(frame);
  if (document.fonts) Promise.all(['40px Chango', '40px Shrikhand', '700 40px "Baloo 2"'].map(f => document.fonts.load(f))).then(Town.redraw).catch(() => {});
  if ('serviceWorker' in navigator && location.protocol.startsWith('http') && window.self === window.top) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active && r.active.postMessage('fill')).catch(() => {});
  window.town = {people, Town, save, tick, step, info: () => R.info.render, get panes() { return panes; }}; // for checks
})();
