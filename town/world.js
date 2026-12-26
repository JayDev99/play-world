// The town: ground, buildings, things to play on, stars to find, and the sky.
// Everything that never moves is melted into one mesh, so old tablets can draw the town twice for split screen.
const Town = (() => {
  const PI = Math.PI, scene = new T.Scene(), ramp = new T.DataTexture(new Uint8Array([125, 195, 238, 255]), 4, 1, T.RedFormat);
  ramp.minFilter = ramp.magFilter = T.LinearFilter; ramp.needsUpdate = true;
  const mats = {}, toon = c => mats[c] = mats[c] || new T.MeshToonMaterial({color: c, gradientMap: ramp});
  const put = (p, o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o; };
  const mesh = (g, c) => new T.Mesh(g, typeof c === 'string' ? toon(c) : c), group = (p, x, y, z, ry = 0) => put(p, new T.Group(), x, y, z, 0, ry);
  const ball = (r, c, sx = 1, sy = 1, sz = 1) => { const m = mesh(new T.SphereGeometry(r, r > .6 ? 22 : r > .25 ? 14 : 8, r > .6 ? 16 : r > .25 ? 10 : 6), c); m.scale.set(sx, sy, sz); return m; };
  const cyl = (a, b, h, c, n = 20) => mesh(new T.CylinderGeometry(a, b, h, n), c), cone = (r, h, c, n = 18) => mesh(new T.ConeGeometry(r, h, n), c);
  function box(w, h, d, c, r = .08) { r = Math.min(r, w / 2.1, h / 2.1, d / 2.1); const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); const g = new T.ExtrudeGeometry(s, {depth: d - 2 * r, bevelThickness: r, bevelSize: r, bevelSegments: 1}); g.translate(0, 0, -d / 2 + r); return mesh(g, c); }
  const starShape = (R, r) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 + PI / 2, k = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } s.closePath(); return s; };
  const star = (R, d, c) => { const g = new T.ExtrudeGeometry(starShape(R, R * .48), {depth: d, bevelThickness: d * .4, bevelSize: d * .4, bevelSegments: 1}); g.translate(0, 0, -d / 2); return mesh(g, c); };

  const still = new T.Group(), solids = [], doors = [], signs = [];
  function melt(root) {
    const pos = [], nor = [], col = [], idx = [], v = new T.Vector3(), n3 = new T.Matrix3(); let base = 0; root.updateMatrixWorld(true);
    root.traverse(o => {
      if (!o.isMesh || !o.material.gradientMap) return; const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, c = o.material.color; n3.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
      if (g.index) for (const i of g.index.array) idx.push(base + i); else for (let i = 0; i < p.count; i++) idx.push(base + i); base += p.count; g.dispose();
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const m = new T.Mesh(g, new T.MeshToonMaterial({vertexColors: true, gradientMap: ramp})); m.castShadow = m.receiveShadow = true; return m;
  }
  // Lettering is drawn again once the fonts have arrived.
  function sign(p, text, font, col, bg, w, h, x, y, z) {
    const c = document.createElement('canvas'), tex = new T.CanvasTexture(c); c.width = 1024; c.height = Math.round(1024 * h / w); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    const draw = () => { const k = c.getContext('2d'), H = c.height; k.clearRect(0, 0, 1024, H); k.fillStyle = bg; k.beginPath(); k.roundRect(6, 6, 1012, H - 12, 60); k.fill(); k.lineWidth = 14; k.strokeStyle = '#fff'; k.beginPath(); k.roundRect(20, 20, 984, H - 40, 48); k.stroke(); k.fillStyle = col; k.textAlign = 'center'; k.textBaseline = 'middle'; let s = H * .72; do k.font = `${s -= 4}px ${font}`; while (k.measureText(text).width > 880); k.fillText(text, 512, H * .53); tex.needsUpdate = true; };
    draw(); signs.push(draw); p.updateWorldMatrix(true, false); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: tex, transparent: true})); m.applyMatrix4(p.matrixWorld.clone().multiply(new T.Matrix4().makeTranslation(x, y, z))); scene.add(m); return m;
  }
  const flat = (geo, c, y, x = 0, z = 0, turn = 0) => put(still, mesh(geo, c), x, y, z, -PI / 2, 0, turn);

  /* ---------- ground and paths ---------- */
  const EDGE = 41, SPOTS = [[-21.5, -14], [-12.8, -25], [0, -28], [13.8, -25], [22, -14]];
  flat(new T.CircleGeometry(170, 48), '#79cf63', 0); flat(new T.CircleGeometry(12, 56), '#f7e2b0', .03); flat(new T.RingGeometry(11.3, 12, 56), '#e9c88a', .05); flat(new T.RingGeometry(6.8, 7.2, 56), '#eccd92', .05);
  const PATHS = [...SPOTS, [-20, 14], [20, 14], [0, 27]]; PATHS.forEach(([x, z], i) => flat(new T.PlaneGeometry(4.4, Math.hypot(x, z)), '#f3d99b', .012 + i * .001, x / 2, z / 2, Math.atan2(x, z)));

  /* ---------- buildings ---------- */
  function building(i, w, d, name, label, src, front) {
    const [x, z] = SPOTS[i], ry = Math.atan2(-x, -z + 6), g = group(still, x, 0, z, ry); g.updateMatrixWorld(true);
    const p = new T.Vector3(0, 0, front).applyMatrix4(g.matrixWorld); solids.push({x, z, w: w / 2, d: d / 2, ry}); doors.push({x: p.x, z: p.z, name, label, src}); return g;
  }
  const doorway = (g, x, z, c, h = 3) => { put(g, box(2.4, h, .2, '#fffaf0', .05), x, h / 2, z); for (const k of [-1, 1]) { put(g, box(1, h - .3, .2, c, .05), x + k * .54, h / 2 - .05, z + .06); put(g, ball(.1, '#ffd02e'), x + k * .14, h / 2, z + .2); } };
  const win = (g, x, y, z, w = 1.8, h = 1.6) => { put(g, box(w + .3, h + .3, .16, '#fffaf0', .05), x, y, z); put(g, box(w, h, .18, '#aee6ff', .03), x, y, z + .03); put(g, box(.08, h, .2, '#fffaf0', .02), x, y, z + .05); };
  const roof4 = (g, r, h, c, x, y, z, sz = 1) => { put(g, cone(r, h, c, 4), x, y, z, 0, PI / 4).scale.z = sz; };
  {
    const g = building(0, 10.5, 7, 'Runway Stars', 'Dress up', '../runway-stars/', 6.4); put(g, box(10.5, 7, 7, '#e5257e', .2), 0, 3.5); put(g, box(11, .6, 7.4, '#ffffff', .1), 0, 7.1); put(g, box(8.6, .5, 2.6, '#a3125c', .1), 0, 4, 4.4); doorway(g, 0, 3.55, '#ffc53d', 3.4);
    for (let i = 0; i < 17; i++) put(g, ball(.14, '#fff3b0'), -4.2 + i * .525, 4, 5.75);
    for (const k of [-1, 1]) { put(g, cyl(.22, .22, 4, '#ffc53d'), k * 3.9, 2, 5.3); put(g, box(1.9, 2.8, .16, '#ffffff', .05), k * 3.6, 1.9, 3.55); put(g, box(1.6, 2.5, .2, k > 0 ? '#8a4fe0' : '#1fb8b0', .03), k * 3.6, 1.9, 3.58); put(g, star(.55, .1, '#ffe14d'), k * 3.6, 2, 3.75); }
    put(g, box(2.2, .05, 9, '#e8283f', .01), 0, .07, 8); put(g, star(1.7, .4, '#ffd02e'), 0, 9, 0); sign(g, 'Runway Stars', 'Shrikhand', '#fff', '#a3125c', 9.6, 2.5, 0, 5.9, 3.64);
  }
  {
    const g = building(1, 8, 6.4, 'Cat and mouse', 'Hide and seek', '../cat-and-mouse/', 5); put(g, box(8, 5.4, 6.4, '#f0913a', .25), 0, 2.7); roof4(g, 6.4, 3.2, '#c9651c', 0, 7, 0, .85); doorway(g, 0, 3.2, '#8a4a20', 2.9);
    for (const k of [-1, 1]) { put(g, cone(1.3, 2.8, '#f0913a', 4), k * 2.7, 7.7, 1, 0, PI / 4, -k * .16); put(g, cone(.8, 2, '#ffb3c4', 4), k * 2.7, 7.4, 1.5, 0, PI / 4, -k * .16); win(g, k * 2.6, 2.6, 3.2, 1.3, 1.4); } sign(g, 'Cat and mouse', '"Baloo 2"', '#5a2c10', '#ffe9cf', 7, 1.45, 0, 4.55, 3.42);
  }
  {
    const g = building(2, 16, 8, 'Oodles', 'Go shopping', '../oodles/', 6.4); put(g, box(16, 7.6, 8, '#ffe3b0', .2), 0, 3.8); put(g, box(16.4, 1, 8.4, '#17a89d', .1), 0, .5); put(g, box(16.6, .8, 8.6, '#ff6b57', .15), 0, 7.7); doorway(g, 0, 4.05, '#aee6ff', 3.5);
    for (let i = 0; i < 16; i++) { const x = -7.8 + (i + .5) * .975, c = i % 2 ? '#fffaf0' : '#ff6b57'; put(g, box(.975, .14, 1.9, c, .02), x, 4.6, 4.9, .42); put(g, ball(.48, c, 1, .7, .3), x, 4.18, 5.76); }
    for (const k of [-1, 1]) { win(g, k * 5, 2.5, 4.05, 4.6, 2.3); const t = group(g, k * 5 - 1.3, 1.5, 4.5); put(t, ball(.38, '#b57a45'), 0, .35); put(t, ball(.32, '#b57a45'), 0, .9); for (const e of [-1, 1]) put(t, ball(.13, '#8b5a33'), e * .24, 1.18); put(t, ball(.13, '#f7e3c4'), 0, .84, .26); put(g, box(.8, .8, .8, '#8a4fe6', .06), k * 5, 1.95, 4.6); put(g, box(.84, .84, .16, '#ffd02e', .02), k * 5, 1.95, 4.6); const u = group(g, k * 5 + 1.3, 1.55, 4.5); put(u, ball(.42, '#ffe14d', 1, .8, 1.2), 0, .3); put(u, ball(.28, '#ffe14d'), 0, .85, .15); put(u, ball(.13, '#ff9f2e', 1.3, .5, 1), 0, .8, .45); }
    sign(g, 'Oodles', 'Chango', '#ffd02e', '#3b1c5a', 9, 2.7, 0, 9.4, 4.2); for (const k of [-1, 1]) put(g, cyl(.12, .12, 2, '#3b1c5a'), k * 3, 8.6, 4);
  }
  {
    const g = building(3, 14.4, 4.4, 'Game street', '14 little games', '../', 4.8);
    [['#3d8bff', 'Pop'], ['#7ed957', 'Memory'], ['#8a4fe6', 'Music']].forEach(([c, n], i) => { const h = group(g, (i - 1) * 5, 0, Math.abs(i - 1) * .6); put(h, box(4.2, 4, 4, c, .15), 0, 2); put(h, box(4.5, .3, 4.3, '#ffffff', .05), 0, 4.1); roof4(h, 3.5, 2.6, '#fff3d6', 0, 5.5, 0); doorway(h, 0, 2, '#7a4a24', 2.4); sign(h, n, '"Baloo 2"', '#1d2a44', '#ffffff', 3.4, .9, 0, 3.2, 2.12); });
    sign(g, 'Game street', '"Baloo 2"', '#fff', '#3d8bff', 7.6, 1.6, 0, 7.6, 3); for (const k of [-1, 1]) put(g, cyl(.14, .14, 8, '#ffffff'), k * 3.6, 4, 2.9);
  }
  {
    const g = building(4, 12, 7, 'Our mansions', 'Visit my mansion', '../oodles/', 6.9); put(g, box(12, 6, 6, '#dccbff', .15), 0, 3); put(g, box(5, 8, 6.8, '#efe5ff', .15), 0, 4); roof4(g, 4.4, 2.8, '#8a4fe6', 0, 9.4, 0); put(g, box(5.4, .4, 2.6, '#ffffff', .05), 0, 4.5, 4.2); doorway(g, 0, 3.45, '#ff8fbd', 3);
    for (const k of [-1, 1]) { roof4(g, 3.7, 2.2, '#8a4fe6', k * 4.5, 7.1, 0); win(g, k * 4.4, 4.2, 3, 1.5, 1.5); win(g, k * 4.4, 1.7, 3, 1.5, 1.4); for (const q of [1.6, 2.4]) put(g, cyl(.18, .18, 4.4, '#ffffff'), k * q, 2.2, 5); } sign(g, 'Our mansions', '"Baloo 2"', '#fff', '#8a4fe6', 5.6, 1.3, 0, 5.7, 5.55);
  }

  /* ---------- fountain, benches, lamps, bunting ---------- */
  const F = group(still, 0, 0, -3.5); put(F, cyl(3, 3.2, .8, '#d5dce8', 36), 0, .4); put(F, cyl(2.6, 2.6, .1, '#45b4f0', 36), 0, .8); put(F, cyl(.35, .5, 2, '#d5dce8'), 0, 1.4); put(F, cyl(1.3, .4, .4, '#d5dce8'), 0, 2.4); put(F, cyl(1.15, 1.15, .06, '#6fcbf7'), 0, 2.6); solids.push({x: 0, z: -3.5, c: 3.2});
  const drops = new T.InstancedMesh(new T.SphereGeometry(.12, 8, 6), new T.MeshBasicMaterial({color: '#e6f8ff'}), 48); drops.frustumCulled = false; scene.add(drops);
  for (const [x, z, r] of [[-8.7, -4, 1.1], [8.7, -4, -1.1], [-7.5, 8, 2.4], [7.5, 8, -2.4]]) { const g = group(still, x, 0, z, r); put(g, box(2.8, .18, .9, '#d79a5b', .05), 0, .8); put(g, box(2.8, .8, .14, '#d79a5b', .05), 0, 1.4, -.42); for (const k of [-1, 1]) put(g, box(.18, .8, .8, '#8a4fe6', .04), k * 1.1, .4); solids.push({x, z, w: 1.4, d: .5, ry: r}); }
  const bulb = new T.MeshBasicMaterial({color: '#fff4c4'}), LAMPS = [[-10.5, -7], [10.5, -7], [-11.6, 3], [11.6, 3], [-15, 11], [15, 11], [-3.2, 17], [3.2, 17]];
  const bulbs = new T.InstancedMesh(new T.SphereGeometry(.42, 14, 10), bulb, LAMPS.length), M = new T.Matrix4(); LAMPS.forEach(([x, z], i) => { put(still, cyl(.12, .16, 5, '#3b4a6b', 10), x, 2.5, z); solids.push({x, z, c: .25}); bulbs.setMatrixAt(i, M.makeTranslation(x, 5.2, z)); }); scene.add(bulbs);
  const FLAGS = ['#ff5d73', '#ffd60a', '#3d8bff', '#7ed957', '#b06cff'];
  for (const [a, b] of [[2, 0], [3, 1], [2, 4], [3, 5]]) { const p = LAMPS[a], r = LAMPS[b], n = Math.round(Math.hypot(p[0] - r[0], p[1] - r[1]) / .8); for (let i = 1; i < n; i++) { const k = i / n, m = put(still, cone(.3, .62, FLAGS[i % 5], 3), p[0] + (r[0] - p[0]) * k, 4.75 - Math.sin(k * PI) * .9, p[1] + (r[1] - p[1]) * k, PI); m.scale.z = .2; } }

  /* ---------- the playground: trampolines and a merry-go-round ---------- */
  const PADS = [[-20, 13, '#ff5fa2'], [-24.4, 16.2, '#3d8bff'], [-19, 18.2, '#ffd02e']], PAD_R = 1.9;
  PADS.forEach(([x, z, c]) => { put(still, cyl(2.2, 2.3, .5, c, 32), x, .25, z); put(still, cyl(1.8, 1.8, .06, '#3a3450', 32), x, .52, z); put(still, star(.8, .04, c), x, .57, z, -PI / 2); });
  flat(new T.CircleGeometry(8.2, 40), '#ffe0a0', .02, -21.2, 15.8);
  const RIDE = {x: 21.5, z: 15.5, r: 3.7}, ride = group(scene, RIDE.x, 0, RIDE.z), rideStill = new T.Group(); flat(new T.CircleGeometry(5.6, 40), '#ffe0a0', .02, RIDE.x, RIDE.z);
  put(rideStill, cyl(3.7, 3.8, .3, '#ffffff', 40), 0, .3); for (let i = 0; i < 8; i++) { const a = i * PI / 4, w = put(rideStill, mesh(new T.CircleGeometry(3.55, 6, a, PI / 4), i % 2 ? '#ff8fc0' : '#8adfe8'), 0, .47, 0, -PI / 2); w.receiveShadow = true; put(rideStill, cyl(.07, .07, 1.5, '#ffd02e', 8), Math.cos(a) * 3.2, 1.2, -Math.sin(a) * 3.2); put(rideStill, ball(.17, FLAGS[i % 5]), Math.cos(a) * 3.2, 2, -Math.sin(a) * 3.2); }
  put(rideStill, cyl(.16, .3, 7.4, '#8a4fe6'), 0, 4); put(rideStill, cone(2.8, 1.3, '#ff5fa2', 16), 0, 8.2); put(rideStill, star(.6, .16, '#ffd02e'), 0, 9.5); ride.add(melt(rideStill)); solids.push({x: RIDE.x, z: RIDE.z, c: .5});

  /* ---------- trees, flowers, fence, hills ---------- */
  let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const tree = (x, z, k = 1, pine) => { const g = group(still, x, 0, z); g.scale.setScalar(k); put(g, cyl(.3, .42, 2, '#8a5a2e', 10), 0, 1); if (pine) { put(g, cone(1.7, 2.6, '#2f9e58', 12), 0, 2.9); put(g, cone(1.3, 2.2, '#3aad64', 12), 0, 4.2); } else { put(g, ball(1.6, '#4fb548'), 0, 3.3); put(g, ball(1.1, '#66c45c'), -.95, 2.8, .4); put(g, ball(1.1, '#5dbd54'), .95, 2.9, .3); } solids.push({x, z, c: .6 * k}); };
  const onPath = (x, z, m) => PATHS.some(([a, b]) => { const l = Math.hypot(a, b), t = (x * a + z * b) / l; return t > 0 && t < l && Math.abs(x * b - z * a) / l < 2.4 + m; });
  const clear = (x, z, m) => Math.hypot(x, z) > 12.5 + m && !onPath(x, z, m) && !SPOTS.some(([a, b]) => Math.hypot(x - a, z - b) < 9.5 + m) && Math.hypot(x + 21.2, z - 15.8) > 8.4 + m && Math.hypot(x - RIDE.x, z - RIDE.z) > 5.6 + m;
  const trees = []; for (let i = 0; i < 1500 && trees.length < 46; i++) { const a = rnd() * PI * 2, r = 13 + rnd() * 27, x = Math.cos(a) * r, z = Math.sin(a) * r; if (clear(x, z, 1.4) && !(z < -5 && Math.abs(x) < 27 && r < 33) && trees.every(t => Math.hypot(t[0] - x, t[1] - z) > 5)) { trees.push([x, z]); tree(x, z, .9 + rnd() * .6, rnd() < .45); } }
  for (let i = 0; i < 44; i++) { const a = i / 44 * PI * 2 + rnd() * .1, r = 47 + rnd() * 12; tree(Math.cos(a) * r, Math.sin(a) * r, 1.6 + rnd(), rnd() < .5); }
  const petals = new T.InstancedMesh(new T.SphereGeometry(.21, 8, 5), new T.MeshToonMaterial({gradientMap: ramp}), 320); for (let i = 0, n = 0; i < 320;) { if (n++ > 6000) { petals.count = i; break; } const a = rnd() * PI * 2, r = 12.5 + rnd() * 28, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!clear(x, z, .1)) continue; petals.setMatrixAt(i, M.makeScale(1, .7, 1).setPosition(x, .22, z)); petals.setColorAt(i, new T.Color(['#ff5d73', '#ffd60a', '#ffffff', '#ff7ac8', '#b06cff'][i++ % 5])); } scene.add(petals);
  for (let i = 0; i < 110; i++) { const a = i / 110 * PI * 2; put(still, box(.35, 1.5, .35, '#fffaf0', .06), Math.cos(a) * 43, .75, Math.sin(a) * 43, 0, -a); } for (const y of [.6, 1.15]) put(still, mesh(new T.TorusGeometry(43, .09, 5, 110), '#f0e2cc'), 0, y, 0, PI / 2);
  for (const [x, z, r, c] of [[-70, -75, 34, '#6cc35a'], [-20, -95, 38, '#64ba55'], [40, -90, 36, '#6cc35a'], [90, -50, 34, '#64ba55'], [-95, 0, 34, '#6cc35a'], [-60, 80, 34, '#64ba55'], [50, 90, 36, '#6cc35a'], [98, 25, 32, '#6cc35a'], [0, 105, 36, '#64ba55']]) put(still, ball(r, c), x, -r * .55, z);
  const solid = melt(still); scene.add(solid);

  /* ---------- buddies that wander, butterflies, clouds ---------- */
  function buddy(col) { const g = new T.Group(); put(g, ball(1, col, 1, 1.05, 1), 0, 1.15); put(g, ball(.62, '#ffe9f6', 1, .85, .6), 0, .78, .56); for (const k of [-1, 1]) { put(g, ball(.24, '#ffffff'), k * .36, 1.45, .86); put(g, ball(.13, '#222222'), k * .36, 1.46, 1.04); put(g, ball(.3, col, 1, .6, 1.3), k * .42, .18, .15); put(g, ball(.26, col, .8, 1.4, .8), k * .98, 1.05); } put(g, mesh(new T.TorusGeometry(.22, .05, 6, 14, PI), '#222222'), 0, 1.22, 1, 0, 0, PI); const m = melt(g), o = new T.Group(); o.add(m); o.scale.setScalar(.66); scene.add(o); return o; }
  const buddies = ['#b06cff', '#ff8a3d', '#3d8bff', '#7ed957'].map((c, i) => ({o: buddy(c), a: i * 1.57, r: 9.9, v: (i % 2 ? -1 : 1) * .07, hop: 0}));
  const wing = new T.Shape(); wing.moveTo(0, 0); wing.bezierCurveTo(.1, .4, .5, .4, .4, .1); wing.bezierCurveTo(.5, -.1, .3, -.4, 0, 0); const wingGeo = new T.ShapeGeometry(wing, 6);
  const flies = Array.from({length: 9}, (_, i) => { const g = new T.Group(), m = new T.MeshBasicMaterial({color: ['#ff7ac8', '#ffd60a', '#6fcbf7'][i % 3], side: T.DoubleSide}), w = [-1, 1].map(k => { const h = new T.Group(), o = new T.Mesh(wingGeo, m); o.rotation.x = -PI / 2; h.scale.x = k; h.add(o); g.add(h); return h; }); scene.add(g); return {g, w, x: -20 + (i * 7919 % 41), z: -8 + (i * 104729 % 38), p: i * 1.7}; });
  const white = new T.MeshBasicMaterial({color: '#ffffff', fog: false}), clouds = []; for (let i = 0; i < 9; i++) { const g = group(scene, 0, 0, 0); for (const [a, b, r] of [[0, 0, 3], [3, -.5, 2.2], [-3, -.5, 2.2], [5, -1, 1.4], [-5, -1, 1.4]]) put(g, new T.Mesh(new T.SphereGeometry(r, 14, 10), white), a, b); g.scale.setScalar(1.6 + i % 3 * .5); clouds.push({g, a: i * .698, r: 78 + i % 2 * 14, y: 25 + i % 3 * 5}); }

  /* ---------- light: a slow day that turns to evening and back ---------- */
  const hemi = new T.HemisphereLight('#ffffff', '#9fd08a', 1.7), sun = new T.DirectionalLight('#fff4dc', 2.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; Object.assign(sun.shadow.camera, {left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 110}); scene.add(hemi, sun);
  scene.background = new T.Color(); scene.fog = new T.Fog('#c4ecff', 60, 150); const C = c => new T.Color(c), SKY = [C('#8fd3ff'), C('#5a4aa8')], HAZE = [C('#c4ecff'), C('#e59bb8')], SUN = [C('#fff4dc'), C('#ffb088')], CLOUD = [C('#ffffff'), C('#ffb9cf')];
  const DAY = 480; // seconds. Both tablets read the same clock, so it is evening on both at once.
  function light(sec) { const e = T.MathUtils.smoothstep(Math.cos((sec % DAY) / DAY * PI * 2 + PI), .35, .95); scene.background.lerpColors(...SKY, e); scene.fog.color.lerpColors(...HAZE, e); sun.color.lerpColors(...SUN, e); white.color.lerpColors(...CLOUD, e); sun.intensity = 2.3 - e * 1.1; hemi.intensity = 1.7 - e * .5; bulb.color.set(e > .4 ? '#fff0a0' : '#fff9e2'); sun.position.set(-20 - e * 22, 46 - e * 20, 30); return e; }

  /* ---------- stars to find together: ten a round, in the same places on both tablets ---------- */
  const STARS = 10, starMat = new T.MeshBasicMaterial({color: '#ffd21f'}), glow = new T.MeshBasicMaterial({color: '#fff3a8', transparent: true, opacity: .45, depthWrite: false}), starGeo = star(.5, .16, starMat).geometry, ringGeo = new T.RingGeometry(.55, .8, 24).rotateX(-PI / 2);
  const stars = Array.from({length: STARS}, () => { const g = new T.Group(), s = new T.Mesh(starGeo, starMat), h = new T.Mesh(ringGeo, glow); h.position.y = .1; g.add(s, h); scene.add(g); return {g, s, x: 0, z: 0, got: true}; });
  function layStars(round, got) { let n = (round * 7919 + 13) % 2147483647; const r = () => (n = n * 16807 % 2147483647) / 2147483647, set = []; r(); r(); while (set.length < STARS) { const a = r() * PI * 2, d = 6 + r() * 32, p = {x: Math.cos(a) * d, z: Math.sin(a) * d}, q = {...p}; push(q, 1.2); if (Math.hypot(p.x - q.x, p.z - q.z) < .01 && set.every(o => Math.hypot(o.x - p.x, o.z - p.z) > 7)) set.push(p); } stars.forEach((s, i) => { Object.assign(s, set[i], {got: !!got['s' + i]}); s.g.visible = !s.got; s.g.position.set(s.x, 0, s.z); }); }

  /* ---------- confetti and fireworks ---------- */
  const N = 420, bits = new T.InstancedMesh(new T.PlaneGeometry(.22, .3), new T.MeshBasicMaterial({side: T.DoubleSide}), N), B = Array.from({length: N}, () => ({l: 0, p: new T.Vector3(), v: new T.Vector3(), s: 0})), dummy = new T.Object3D(); let nextBit = 0; bits.frustumCulled = false; for (let i = 0; i < N; i++) { bits.setColorAt(i, C(FLAGS[i % 5])); bits.setMatrixAt(i, M.makeScale(0, 0, 0)); } scene.add(bits);
  function burst(x, y, z, n = 26, power = 5) { for (let i = 0; i < n; i++) { const b = B[nextBit++ % N], a = Math.random() * PI * 2, u = Math.random() * 1.6 - .5, h = Math.sqrt(Math.max(0, 1 - u * u)); b.p.set(x, y, z); b.v.set(Math.cos(a) * h, u + .5, Math.sin(a) * h).multiplyScalar(power * (.5 + Math.random() * .6)); b.l = 1.3 + Math.random() * .6; b.s = Math.random() * 9; } }

  // Keeps someone out of walls and inside the fence.
  function push(p, r) {
    for (const s of solids) {
      const dx = p.x - s.x, dz = p.z - s.z;
      if (s.c) { const d = Math.hypot(dx, dz), m = s.c + r; if (d < m) { const k = d > .001 ? m / d : 0; p.x = s.x + (k ? dx * k : m); p.z = s.z + dz * k; } continue; }
      const c = Math.cos(s.ry), n = Math.sin(s.ry), lx = dx * c - dz * n, lz = dx * n + dz * c, ox = s.w + r - Math.abs(lx), oz = s.d + r - Math.abs(lz); if (ox <= 0 || oz <= 0) continue;
      const ax = ox < oz ? Math.sign(lx || 1) * (s.w + r) : lx, az = ox < oz ? lz : Math.sign(lz || 1) * (s.d + r); p.x = s.x + ax * c + az * n; p.z = s.z - ax * n + az * c;
    }
    const d = Math.hypot(p.x, p.z); if (d > EDGE) { p.x *= EDGE / d; p.z *= EDGE / d; }
  }
  const floorAt = (x, z) => Math.hypot(x - RIDE.x, z - RIDE.z) < RIDE.r ? .47 : PADS.some(p => Math.hypot(x - p[0], z - p[1]) < PAD_R) ? .56 : .05;
  const onPad = (x, z) => PADS.some(p => Math.hypot(x - p[0], z - p[1]) < PAD_R), onRide = (x, z) => Math.hypot(x - RIDE.x, z - RIDE.z) < RIDE.r, SPIN = .9;

  function update(dt, t, people) {
    const now = Date.now() / 1000; light(now); ride.rotation.y = now % (PI * 2 / SPIN) * SPIN;
    for (let i = 0; i < 48; i++) { const k = (t * .8 + i * .137) % 1, a = i * 2.4, r = .3 + k * 1.9; drops.setMatrixAt(i, M.makeTranslation(Math.cos(a) * r, 2.7 + k * 2.6 - k * k * 4.4, -3.5 + Math.sin(a) * r)); } drops.instanceMatrix.needsUpdate = true;
    stars.forEach((s, i) => { if (!s.got) { s.s.position.y = 1.35 + Math.sin(t * 2.4 + i) * .18; s.s.rotation.y = t * 2 + i; } });
    for (const b of buddies) { const x = Math.cos(b.a) * b.r, z = Math.sin(b.a) * b.r, near = people.find(p => Math.hypot(p.x - x, p.z - z) < 3); if (near) { b.o.rotation.y = Math.atan2(near.x - x, near.z - z); b.o.position.set(x, Math.abs(Math.sin(t * 6)) * .5, z); } else { b.a += b.v * dt; b.o.rotation.y = Math.atan2(-Math.sin(b.a) * b.v, Math.cos(b.a) * b.v); b.o.position.set(x, Math.abs(Math.sin(t * 5 + b.r)) * .12, z); } }
    flies.forEach(f => { f.g.position.set(f.x + Math.sin(t * .5 + f.p) * 4, 1.6 + Math.sin(t * 1.3 + f.p) * .5, f.z + Math.cos(t * .4 + f.p * 2) * 4); f.g.rotation.y = t * .5 + f.p; f.w.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (.2 + Math.abs(Math.sin(t * 11 + f.p)) * 1.1); }); });
    clouds.forEach(c => { const a = c.a + now % 6283 * .004; c.g.position.set(Math.cos(a) * c.r, c.y, Math.sin(a) * c.r); });
    B.forEach((b, i) => { if (b.l <= 0) return; b.l -= dt; b.v.y -= 7 * dt; b.v.multiplyScalar(1 - dt * .9); b.p.addScaledVector(b.v, dt); dummy.position.copy(b.p); dummy.rotation.set(t * 5 + b.s, t * 4 + b.s, 0); dummy.scale.setScalar(b.l > 0 ? Math.min(1, b.l * 2) : 0); dummy.updateMatrix(); bits.setMatrixAt(i, dummy.matrix); }); bits.instanceMatrix.needsUpdate = true;
  }
  return {scene, sun, doors, stars, STARS, SPIN, RIDE, push, floorAt, onPad, onRide, layStars, burst, update, redraw: () => signs.forEach(f => f())};
})();
