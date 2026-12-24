// Everything you can see in 3D: the cat, the mouse, the rooms and the hiding spots.
// Every model faces +z. Sizes are in "cat units": the cat is about 1.4 tall.
const T = window.THREE;

/* ---------- small building helpers ---------- */
const mats = new Map();
let toonRamp = null;
function mat(color, opts) {
  const key = color + JSON.stringify(opts || 0);
  if (!mats.has(key)) {
    if (!toonRamp) {
      toonRamp = new T.DataTexture(new Uint8Array([120, 190, 235, 255]), 4, 1, T.RedFormat);
      toonRamp.minFilter = toonRamp.magFilter = T.LinearFilter;
      toonRamp.needsUpdate = true;
    }
    mats.set(key, new T.MeshToonMaterial({color, gradientMap: toonRamp, ...opts}));
  }
  return mats.get(key);
}
function mesh(geo, color, opts) {
  const m = new T.Mesh(geo, color && color.isMaterial ? color : mat(color, opts));
  m.castShadow = m.receiveShadow = true;
  return m;
}
function put(parent, child, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  child.position.set(x, y, z);
  child.rotation.set(rx, ry, rz);
  parent.add(child);
  return child;
}
function group(parent, x = 0, y = 0, z = 0) { return put(parent, new T.Group(), x, y, z); }
function box(w, h, d, color, r = 0.08) {
  r = Math.min(r, w / 2.1, h / 2.1, d / 2.1);
  const a = w / 2 - r, b = h / 2 - r, s = new T.Shape();
  s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
  const g = new T.ExtrudeGeometry(s, {depth: d - 2 * r, bevelThickness: r, bevelSize: r, bevelSegments: 3, curveSegments: 1});
  g.translate(0, 0, -(d - 2 * r) / 2);
  return mesh(g, color);
}
const ball = (r, color, sx = 1, sy = 1, sz = 1) => { const m = mesh(new T.SphereGeometry(r, 24, 18), color); m.scale.set(sx, sy, sz); return m; };
const cyl = (top, bottom, h, color, open = false) => mesh(new T.CylinderGeometry(top, bottom, h, 28, 1, open), color, open ? {side: T.DoubleSide} : undefined);
const cone = (r, h, color) => mesh(new T.ConeGeometry(r, h, 24), color);
const ring = (r, t, color, arc = Math.PI * 2) => mesh(new T.TorusGeometry(r, t, 10, 32, arc), color);
const tube = (pts, r, color) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 24, r, 8), color);

/* ---------- the cat ---------- */
const COATS = [
  {id: 'ginger', name: 'Ginger', fur: '#f0913a', dark: '#c9651c', belly: '#ffe9cf'},
  {id: 'grey', name: 'Grey', fur: '#8d9bb0', dark: '#66748c', belly: '#eef2f7'},
  {id: 'black', name: 'Black', fur: '#3d3a4d', dark: '#2a2836', belly: '#f3f0ff'},
  {id: 'white', name: 'White', fur: '#fbf6ee', dark: '#e2cdb8', belly: '#ffffff'},
  {id: 'pink', name: 'Pink', fur: '#ff94b8', dark: '#e0628e', belly: '#ffe6ef'},
  {id: 'purple', name: 'Purple', fur: '#a57be0', dark: '#7d52bd', belly: '#f0e5ff'},
];

function buildCat(coat, hatId) {
  const g = new T.Group(), body = group(g), {fur, dark, belly} = coat;
  put(body, ball(0.46, fur, 1, 0.92, 1.35), 0, 0.62, -0.12);
  put(body, ball(0.36, belly, 0.9, 0.8, 0.8), 0, 0.56, 0.25);
  for (const z of [-0.45, -0.18]) put(body, ring(0.4, 0.045, dark, Math.PI * 0.75), 0, 0.64, z, 0, 0, Math.PI * 0.125);

  const head = group(body, 0, 1.16, 0.42);
  put(head, ball(0.5, fur, 1.08, 0.92, 0.95));
  put(head, ball(0.2, belly, 1.35, 0.8, 0.8), 0, -0.16, 0.38);
  put(head, ball(0.06, '#ff6f91', 1.3, 0.9, 0.8), 0, -0.05, 0.55);
  for (const s of [-1, 1]) {
    put(head, cone(0.2, 0.36, fur), s * 0.32, 0.45, 0, -0.1, 0, -s * 0.28);
    put(head, cone(0.12, 0.25, '#ffb3c4'), s * 0.31, 0.43, 0.09, -0.1, 0, -s * 0.28);
    const eye = put(head, ball(0.13, '#ffffff', 0.95, 1.15, 0.6), s * 0.21, 0.07, 0.4);
    eye.castShadow = false;
    put(head, ball(0.085, '#2b1b33', 0.95, 1.2, 0.6), s * 0.2, 0.07, 0.47);
    put(head, ball(0.03, new T.MeshBasicMaterial({color: '#fff'})), s * 0.2 + 0.03, 0.12, 0.525);
    for (const k of [-1, 1]) put(head, cyl(0.009, 0.009, 0.42, '#fff8ee'), s * 0.42, -0.14 + k * 0.035, 0.42, 0, s * 0.35, Math.PI / 2 + k * s * 0.13);
    put(head, box(0.05, 0.16, 0.05, dark, 0.02), s * 0.13, 0.4, 0.28, -0.6);
  }
  put(head, box(0.055, 0.2, 0.05, dark, 0.02), 0, 0.41, 0.27, -0.6);

  const legs = [];
  for (const [x, z] of [[-0.24, 0.28], [0.24, 0.28], [-0.24, -0.42], [0.24, -0.42]]) {
    const leg = group(body, x, 0.42, z);
    put(leg, cyl(0.12, 0.12, 0.34, fur), 0, -0.18, 0);
    put(leg, ball(0.145, belly, 1, 0.65, 1.25), 0, -0.33, 0.05);
    legs.push(leg);
  }
  const tail = [];
  let link = group(body, 0, 0.72, -0.66);
  for (let i = 0; i < 6; i++) {
    put(link, ball(0.115 - i * 0.006, i % 2 ? dark : fur, 1, 1.25, 1), 0, 0.08, 0);
    tail.push(link);
    link = group(link, 0, 0.17, 0);
  }
  const collar = put(body, ring(0.31, 0.05, '#e8364f'), 0, 0.86, 0.3, Math.PI / 2 - 0.35);
  put(collar, ball(0.085, '#ffc933'), 0, 0.33, 0.05);
  if (hatId) put(head, buildHat(hatId), 0, 0.4, -0.02, -0.12);
  return {g, body, head, legs, tail};
}

/* ---------- hats: one to win in each room ---------- */
const HATS = {party: 'Party hat', chef: 'Chef hat', flower: 'Flower crown', night: 'Sleepy hat'};
function buildHat(id) {
  const g = new T.Group();
  if (id === 'party') {
    put(g, cone(0.25, 0.6, '#27b3a7'), 0, 0.3);
    put(g, ring(0.18, 0.03, '#ffc933'), 0, 0.17, 0, Math.PI / 2);
    put(g, ring(0.1, 0.03, '#ff5d73'), 0, 0.36, 0, Math.PI / 2);
    put(g, ball(0.1, '#ffc933'), 0, 0.62);
  } else if (id === 'chef') {
    put(g, cyl(0.25, 0.23, 0.26, '#ffffff'), 0, 0.12);
    for (let i = 0; i < 6; i++) put(g, ball(0.16, '#ffffff'), Math.cos(i * 1.047) * 0.17, 0.34, Math.sin(i * 1.047) * 0.17);
    put(g, ball(0.2, '#ffffff'), 0, 0.4);
  } else if (id === 'flower') {
    put(g, ring(0.32, 0.05, '#4fae52'), 0, 0.03, 0, Math.PI / 2);
    ['#ff5d73', '#ffc933', '#ffffff', '#a57be0', '#ff94b8', '#ffc933', '#ffffff'].forEach((c, i) => {
      const a = i * Math.PI * 2 / 7, f = group(g, Math.sin(a) * 0.33, 0.07, Math.cos(a) * 0.33);
      for (let p = 0; p < 5; p++) put(f, ball(0.055, c), Math.cos(p * 1.257) * 0.07, Math.sin(p * 1.257) * 0.07);
      put(f, ball(0.05, '#ff9f1c'), 0, 0, 0.03);
    });
  } else {
    put(g, cone(0.28, 0.5, '#4b62d6'), 0, 0.22, 0, 0, 0, -0.25);
    put(g, ring(0.27, 0.07, '#ffffff'), 0, 0.02, 0, Math.PI / 2);
    put(g, tube([[0.1, 0.42, 0], [0.3, 0.45, 0], [0.42, 0.22, 0]], 0.06, '#4b62d6'));
    put(g, ball(0.1, '#ffffff'), 0.43, 0.17);
  }
  return g;
}

/* ---------- the mouse and the silly things ---------- */
function buildMouse() {
  const g = new T.Group(), fur = '#b9b3c9';
  put(g, ball(0.24, fur, 1, 1.1, 1.05), 0, 0.26);
  put(g, ball(0.16, '#f6f1ff', 1, 1.1, 0.7), 0, 0.24, 0.13);
  const head = group(g, 0, 0.58, 0.06);
  put(head, ball(0.22, fur));
  put(head, ball(0.1, fur, 1, 0.85, 1.4), 0, -0.05, 0.19);
  put(head, ball(0.05, '#ff6f91'), 0, -0.04, 0.33);
  for (const s of [-1, 1]) {
    put(head, ball(0.17, fur, 1, 1, 0.35), s * 0.22, 0.2, -0.03);
    put(head, ball(0.12, '#ffb3c4', 1, 1, 0.35), s * 0.22, 0.2, 0.02);
    put(head, ball(0.05, '#2b1b33', 1, 1.25, 0.7), s * 0.09, 0.05, 0.19);
    put(g, ball(0.08, '#ffb3c4', 1, 0.6, 1.4), s * 0.12, 0.05, 0.14);
    put(g, ball(0.06, '#ffb3c4'), s * 0.2, 0.34, 0.16);
  }
  put(g, ring(0.15, 0.05, '#e8364f'), 0, 0.42, 0.04, Math.PI / 2);
  put(g, tube([[0, 0.12, -0.2], [0.1, 0.1, -0.42], [-0.05, 0.2, -0.6], [0.08, 0.36, -0.68]], 0.028, '#ff94b8'));
  return g;
}
// The bit of tail that peeks out from a hiding spot in Easy.
function buildPeekTail() {
  const g = new T.Group();
  put(g, tube([[0, 0.06, 0], [0.22, 0.08, 0.08], [0.42, 0.18, 0], [0.5, 0.42, 0.06], [0.4, 0.56, 0.04]], 0.05, '#ff7fab'));
  return g;
}
const SILLY = {
  sock() {
    const g = new T.Group();
    put(g, cyl(0.15, 0.14, 0.4, '#27b3a7'), 0, 0.4);
    put(g, ball(0.16, '#27b3a7', 1, 0.85, 1.7), 0, 0.17, 0.12);
    put(g, cyl(0.17, 0.17, 0.1, '#ffffff'), 0, 0.6);
    put(g, cyl(0.155, 0.152, 0.08, '#ffc933'), 0, 0.42);
    return g;
  },
  yarn() {
    const g = new T.Group();
    put(g, ball(0.28, '#e8364f'), 0, 0.3);
    for (let i = 0; i < 6; i++) put(g, ring(0.275, 0.025, i % 2 ? '#ff6f82' : '#c9203a'), 0, 0.3, 0, i * 0.6, i * 0.9);
    put(g, tube([[0.2, 0.1, 0], [0.45, 0.03, 0.1], [0.6, 0.03, -0.1], [0.8, 0.03, 0.05]], 0.025, '#e8364f'));
    return g;
  },
  duck() {
    const g = new T.Group();
    put(g, ball(0.27, '#ffd23f', 1, 0.75, 1.2), 0, 0.22);
    put(g, ball(0.18, '#ffd23f'), 0, 0.5, 0.15);
    put(g, ball(0.09, '#ff8a1f', 1.2, 0.5, 1.2), 0, 0.47, 0.33);
    put(g, cone(0.12, 0.2, '#ffd23f'), 0, 0.33, -0.3, -0.9);
    for (const s of [-1, 1]) put(g, ball(0.03, '#2b1b33'), s * 0.09, 0.55, 0.29);
    return g;
  },
  fly() {
    const g = new T.Group(), wings = [];
    put(g, ball(0.05, '#3a1f3d', 1, 1, 3.5), 0, 0.5);
    for (const s of [-1, 1]) {
      const w = group(g, 0, 0.5, 0);
      put(w, ball(0.17, '#ff7fab', 1, 0.12, 1), s * 0.18, 0, 0.09);
      put(w, ball(0.13, '#a57be0', 1, 0.12, 1), s * 0.15, 0, -0.13);
      wings.push([w, s]);
    }
    g.userData.tick = t => wings.forEach(([w, s]) => { w.rotation.z = s * Math.sin(t * 16) * 0.8; });
    return g;
  },
};

/* ---------- hiding spots ----------
   Each builder fills group g and returns {r: size on the floor, y: where the mouse pops up,
   open(t)}: open(0) is closed and open(1) shows what was inside. */
const SPOTS = {
  sofa: ['the sofa', g => {
    put(g, box(3.4, 0.55, 1.5, '#1f8f8a', 0.18), 0, 0.4);
    put(g, box(3.4, 1.3, 0.5, '#1f8f8a', 0.22), 0, 1.05, -0.6);
    for (const s of [-1, 1]) {
      put(g, box(0.5, 0.95, 1.5, '#27a59f', 0.2), s * 1.7, 0.72);
      put(g, cyl(0.08, 0.06, 0.2, '#6b3f2a'), s * 1.5, 0.08, 0.5);
    }
    put(g, box(1.35, 0.3, 1.05, '#37bdb5', 0.13), 0.7, 0.8, 0.15);
    const c = group(g, -0.7, 0.8, -0.35);
    put(c, box(1.35, 0.3, 1.05, '#37bdb5', 0.13), 0, 0, 0.5);
    put(g, box(0.6, 0.6, 0.2, '#ffc933', 0.1), 1.1, 1.2, -0.2, -0.25, 0, 0.2);
    return {r: 1.5, y: 0.8, px: -0.7, open: t => { c.rotation.x = -t * 1.1; c.position.y = 0.8 + t * 0.15; }};
  }],
  carton: ['the box', g => {
    const c = '#d79a5b', flaps = [];
    put(g, box(1.5, 0.95, 0.07, c, 0.02), 0, 0.48, 0.68); put(g, box(1.5, 0.95, 0.07, c, 0.02), 0, 0.48, -0.68);
    put(g, box(0.07, 0.95, 1.4, '#c98a4b', 0.02), 0.72, 0.48); put(g, box(0.07, 0.95, 1.4, '#c98a4b', 0.02), -0.72, 0.48);
    put(g, box(0.5, 0.3, 0.02, '#fff3dd', 0.01), 0, 0.55, 0.72);
    for (const s of [-1, 1]) {
      const f = group(g, 0, 0.96, s * 0.7);
      put(f, box(1.48, 0.05, 0.7, '#e2ac70', 0.02), 0, 0, -s * 0.35);
      flaps.push([f, s]);
    }
    return {r: 1, y: 0.5, open: t => flaps.forEach(([f, s]) => { f.rotation.x = s * t * 2.3; })};
  }],
  plant: ['the plant', g => {
    put(g, cyl(0.6, 0.42, 0.8, '#e8623f'), 0, 0.4); put(g, cyl(0.66, 0.66, 0.16, '#f27a55'), 0, 0.8);
    put(g, cyl(0.54, 0.54, 0.04, '#5b3a2a'), 0, 0.87);
    const top = group(g, 0, 0.85, 0);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, tilt = 0.25 + (i % 3) * 0.3, l = group(top); l.rotation.set(0, a, 0);
      const s = group(l); s.rotation.x = tilt;
      put(s, ball(0.24, i % 2 ? '#3f9e4d' : '#57b85c', 1, 3.1 - (i % 3) * 0.4, 0.3), 0, 0.75, 0);
    }
    return {r: 0.85, y: 0.8, open: t => { top.rotation.x = -t * 0.75; }};
  }],
  chest: ['the toy box', g => {
    put(g, box(1.8, 0.8, 1.1, '#f2545b', 0.08), 0, 0.45);
    for (const s of [-1, 1]) put(g, box(0.16, 0.86, 1.16, '#ffc933', 0.04), s * 0.6, 0.45);
    const lid = group(g, 0, 0.88, -0.55);
    put(lid, box(1.86, 0.22, 1.16, '#ff747a', 0.1), 0, 0.1, 0.55);
    put(lid, ball(0.1, '#ffc933'), 0, 0.05, 1.15);
    return {r: 1.1, y: 0.6, open: t => { lid.rotation.x = -t * 1.35; }};
  }],
  curtain: ['the curtain', g => {
    put(g, cyl(0.06, 0.06, 2.7, '#8a5535'), 0, 3.9, 0, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) put(g, ball(0.12, '#ffc933'), s * 1.35, 3.9);
    const c = group(g, -1.15, 0, 0);
    for (let i = 0; i < 8; i++) put(c, cyl(0.17, 0.2, 3.8, i % 2 ? '#e0486b' : '#f06585'), 0.17 + i * 0.29, 1.95, i % 2 ? 0.05 : -0.03);
    return {r: 1, y: 0.05, pz: -0.05, open: t => { c.scale.x = 1 - t * 0.62; }};
  }],
  books: ['the bookshelf', g => {
    const w = '#a8683c';
    put(g, box(2.3, 3.2, 0.1, '#8a5230', 0.03), 0, 1.6, -0.35);
    for (const s of [-1, 1]) put(g, box(0.12, 3.2, 0.8, w, 0.03), s * 1.12, 1.6);
    for (const y of [0.08, 1.1, 2.12, 3.16]) put(g, box(2.3, 0.12, 0.8, w, 0.03), 0, y);
    const cs = ['#f2545b', '#ffc933', '#27b3a7', '#4b62d6', '#ff94b8', '#fff3dd', '#a57be0'];
    const slide = group(g);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 8; i++) {
      const h = 0.62 + ((i * 7 + row * 3) % 5) * 0.05;
      put(row === 0 && i > 1 && i < 6 ? slide : g, box(0.22, h, 0.5, cs[(i * 3 + row * 2) % 7], 0.03), -0.9 + i * 0.255, 0.15 + row * 1.02 + h / 2, 0.05);
    }
    return {r: 1.15, y: 0.14, open: t => { slide.position.z = t * 0.55; slide.position.x = t * 0.75; }};
  }],
  boots: ['the boots', g => {
    const both = [];
    for (const s of [-1, 1]) {
      const b = group(g, s * 0.36, 0, -0.1);
      put(b, cyl(0.3, 0.26, 0.85, '#ffc933'), 0, 0.62); put(b, ball(0.3, '#ffc933', 1, 0.75, 1.5), 0, 0.22, 0.2);
      put(b, cyl(0.33, 0.33, 0.12, '#fff3dd'), 0, 1.05); put(b, box(0.58, 0.1, 1, '#e8623f', 0.05), 0, 0.05, 0.14);
      both.push(b);
    }
    return {r: 0.8, y: 0.8, px: -0.36, open: t => { both[1].rotation.z = -t * 0.35; both[0].rotation.x = t * 0.3; }};
  }],

  fridge: ['the fridge', g => {
    put(g, box(1.7, 3.4, 1.1, '#8fd3cf', 0.12), 0, 1.75, -0.1);
    put(g, box(1.4, 1.9, 0.06, '#eafaf8', 0.02), 0, 1.1, 0.45);
    for (const y of [0.9, 1.5]) put(g, box(1.35, 0.05, 0.1, '#bfe3df', 0.02), 0, y, 0.48);
    put(g, box(1.66, 1.1, 0.16, '#a5e0dc', 0.07), 0, 2.85, 0.5);
    const d = group(g, -0.83, 1.2, 0.5);
    put(d, box(1.66, 2.1, 0.16, '#a5e0dc', 0.07), 0.83, 0, 0); put(d, box(0.09, 0.8, 0.12, '#ffffff', 0.04), 1.45, 0.3, 0.14);
    put(d, box(0.3, 0.3, 0.03, '#ff5d73', 0.01), 0.5, 0.4, 0.09, 0, 0, 0.15);
    return {r: 1.1, y: 0.3, pz: 0.55, open: t => { d.rotation.y = -t * 1.7; }};
  }],
  pot: ['the soup pot', g => {
    put(g, cyl(0.75, 0.68, 0.95, '#e8364f'), 0, 0.5);
    for (const s of [-1, 1]) put(g, ring(0.17, 0.06, '#5a2433'), s * 0.8, 0.72, 0, Math.PI / 2);
    const lid = group(g, 0, 1, 0);
    put(lid, ball(0.78, '#ff5d73', 1, 0.28, 1)); put(lid, ball(0.12, '#ffc933'), 0, 0.27);
    return {r: 0.95, y: 0.7, open: t => { lid.position.set(t * 0.7, 1 + t * 0.55, 0); lid.rotation.z = -t * 0.9; }};
  }],
  cupboard: ['the cupboard', g => {
    put(g, box(2.4, 1.55, 1.1, '#ffb84d', 0.05), 0, 0.85); put(g, box(2.55, 0.16, 1.3, '#fff3dd', 0.05), 0, 1.7, 0.05);
    put(g, box(1, 1.2, 0.04, '#5b3a2a', 0.01), -0.58, 0.85, 0.56);
    put(g, box(1.06, 1.3, 0.1, '#ffcb75', 0.05), 0.58, 0.85, 0.58); put(g, ball(0.07, '#e8623f'), 0.18, 0.95, 0.67);
    const d = group(g, -1.11, 0.85, 0.58);
    put(d, box(1.06, 1.3, 0.1, '#ffcb75', 0.05), 0.53, 0, 0); put(d, ball(0.07, '#e8623f'), 0.93, 0.1, 0.09);
    put(g, cyl(0.24, 0.2, 0.4, '#4b62d6'), 0.6, 1.98); put(g, ring(0.13, 0.04, '#4b62d6'), 0.86, 1.98);
    return {r: 1.25, y: 0.25, px: -0.58, pz: 0.6, open: t => { d.rotation.y = -t * 1.8; }};
  }],
  flour: ['the flour bag', g => {
    const b = group(g);
    put(b, ball(0.7, '#fff3dd', 1, 1.05, 0.8), 0, 0.68); put(b, cyl(0.3, 0.42, 0.35, '#fff3dd'), 0, 1.45);
    put(b, ring(0.31, 0.05, '#e8623f'), 0, 1.36, 0, Math.PI / 2); put(b, cyl(0.42, 0.3, 0.2, '#ffe6bd'), 0, 1.68);
    put(b, ball(0.32, '#ffc933', 1, 1, 0.2), 0, 0.72, 0.52);
    return {r: 0.9, y: 0.1, pz: 0, open: t => { b.rotation.z = -t * 0.75; b.position.x = t * 0.5; }};
  }],
  table: ['the table', g => {
    for (const x of [-1, 1]) for (const z of [-0.6, 0.6]) put(g, cyl(0.09, 0.07, 1.6, '#a8683c'), x, 0.8, z);
    put(g, box(2.6, 0.12, 1.8, '#ff5d73', 0.05), 0, 1.68);
    for (const s of [-1, 1]) put(g, box(0.05, 0.75, 1.76, '#ff747a', 0.02), s * 1.29, 1.33);
    const f = group(g, 0, 1.7, 0.89);
    put(f, box(2.6, 1.15, 0.05, '#ff747a', 0.02), 0, -0.55, 0);
    for (let i = 0; i < 5; i++) put(f, ball(0.12, '#fff3dd', 1, 1, 0.25), -1 + i * 0.5, -0.9, 0.03);
    put(g, cyl(0.5, 0.35, 0.22, '#ffffff'), 0, 1.86); [['#f2545b', -0.18], ['#ffc933', 0.17], ['#57b85c', 0]].forEach(([c, x], i) => put(g, ball(0.2, c), x, 2.05, i === 2 ? -0.17 : 0.08));
    return {r: 1.45, y: 0.05, pz: 0.5, open: t => { f.rotation.x = -t * 1.6; }};
  }],
  jar: ['the cookie jar', g => {
    put(g, cyl(0.6, 0.62, 1.1, '#4b62d6'), 0, 0.58); put(g, ball(0.62, '#4b62d6', 1, 0.45, 1), 0, 1.12);
    const cookie = group(g, 0, 0.62, 0.62); put(cookie, ball(0.3, '#e2ac70', 1, 1, 0.25));
    for (const [x, y] of [[-0.1, 0.08], [0.1, 0.1], [0, -0.12], [0.15, -0.08]]) put(cookie, ball(0.05, '#5b3a2a'), x, y, 0.06);
    const lid = group(g, 0, 1.38, 0); put(lid, cyl(0.46, 0.5, 0.14, '#ffc933')); put(lid, ball(0.13, '#ffc933'), 0, 0.17);
    return {r: 0.85, y: 1, open: t => { lid.position.set(-t * 0.6, 1.38 + t * 0.5, 0); lid.rotation.z = t * 0.9; }};
  }],
  basket: ['the bread basket', g => {
    put(g, cyl(0.85, 0.65, 0.6, '#c98a4b'), 0, 0.32); for (const y of [0.18, 0.38, 0.6]) put(g, ring(0.7 + y * 0.28, 0.05, '#a8683c'), 0, y, 0, Math.PI / 2);
    const b = group(g, 0, 0.6, 0);
    for (let i = 0; i < 4; i++) put(b, ball(0.27, i % 2 ? '#e09b4c' : '#f0b266', 0.9, 0.8, 1.9), -0.45 + i * 0.3, 0.12 + (i % 2) * 0.1, 0, 0, 0.3);
    return {r: 1, y: 0.4, open: t => { b.position.set(0, 0.6 + t * 0.35, -t * 0.6); b.rotation.x = -t * 0.7; }};
  }],

  bush: ['the bush', g => {
    const b = group(g);
    [[0, 0.75, 0, 0.8], [-0.65, 0.55, 0.1, 0.6], [0.65, 0.55, 0.1, 0.6], [0.3, 0.5, 0.45, 0.5], [-0.3, 0.5, 0.45, 0.5]].forEach(([x, y, z, r], i) => put(b, ball(r, i % 2 ? '#3f9e4d' : '#57b85c'), x, y, z));
    for (let i = 0; i < 9; i++) put(b, ball(0.09, '#ff5d73'), Math.sin(i * 2.1) * 0.8, 0.5 + (i % 4) * 0.22, 0.62 + Math.cos(i * 1.7) * 0.2);
    return {r: 1.15, y: 0.1, pz: 0.3, open: t => { b.position.y = Math.sin(t * Math.PI * 0.5) * 0.35; b.rotation.x = -t * 0.6; }};
  }],
  flowerpot: ['the flower pot', g => {
    const b = group(g, 0, 0, -0.5), i = group(b, 0, 0, 0.5);
    put(i, cyl(0.42, 0.68, 0.95, '#e8623f'), 0, 0.6); put(i, cyl(0.74, 0.74, 0.2, '#f27a55'), 0, 0.12); put(i, cyl(0.15, 0.15, 0.02, '#5b3a2a'), 0, 1.09);
    return {r: 0.9, y: 0.05, open: t => { b.rotation.x = -t * 0.85; }};
  }],
  can: ['the watering can', g => {
    const b = group(g);
    put(b, cyl(0.52, 0.6, 0.95, '#4b62d6'), 0, 0.5); put(b, ring(0.4, 0.07, '#6f84ec', Math.PI), 0, 0.95);
    put(b, cyl(0.1, 0.15, 1.05, '#4b62d6'), 0.85, 0.75, 0, 0, 0, -0.85); put(b, cyl(0.28, 0.12, 0.2, '#ffc933'), 1.27, 1.12, 0, 0, 0, -0.85);
    put(b, ring(0.3, 0.06, '#6f84ec'), -0.62, 0.55);
    return {r: 1, y: 0.05, open: t => { b.rotation.z = t * 0.65; b.position.x = -t * 0.6; }};
  }],
  log: ['the log', g => {
    const l = group(g, 0, 0.6, 0);
    put(l, cyl(0.6, 0.62, 2.3, '#8a5535', true), 0, 0, 0, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) { put(l, ring(0.55, 0.08, '#e2ac70'), s * 1.15, 0, 0, 0, Math.PI / 2); put(l, mesh(new T.CircleGeometry(0.5, 24), '#3a241b'), s * 1.12, 0, 0, 0, s * Math.PI / 2); }
    put(l, ball(0.4, '#57b85c', 1.6, 0.3, 0.8), 0.2, 0.55); put(l, cyl(0.12, 0.14, 0.4, '#8a5535'), -0.5, 0.65, 0, 0.3);
    return {r: 1.2, y: 0.05, pz: 0.2, open: t => { l.position.z = -t * 0.8; l.rotation.x = -t * 1.1; }};
  }],
  mushroom: ['the mushroom', g => {
    put(g, cyl(0.32, 0.42, 1, '#fff3dd'), 0, 0.5);
    const cap = group(g, 0, 1, 0);
    put(cap, mesh(new T.SphereGeometry(0.95, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), '#e8364f', {side: T.DoubleSide}));
    put(cap, cyl(0.93, 0.93, 0.04, '#ffd9c2'));
    for (const [a, b] of [[0, 0.5], [1.1, 0.95], [2.4, 0.9], [3.7, 0.9], [5, 0.95], [6, 1.15]]) put(cap, ball(0.15, '#ffffff', 1, 0.6, 1), Math.sin(b) * Math.sin(a) * 0.92, Math.cos(b) * 0.92, Math.sin(b) * Math.cos(a) * 0.92);
    return {r: 0.95, y: 1, open: t => { cap.position.set(t * 0.5, 1 + t * 0.55, -t * 0.2); cap.rotation.z = -t * 0.8; }};
  }],
  kennel: ['the dog house', g => {
    put(g, box(1.7, 1.2, 1.6, '#ffc933', 0.05), 0, 0.62); put(g, box(0.75, 0.6, 0.06, '#5b3a2a', 0.02), 0, 0.42, 0.8);
    put(g, mesh(new T.CircleGeometry(0.375, 24), '#5b3a2a'), 0, 0.72, 0.835);
    const roof = group(g, 0, 1.2, -0.8);
    for (const s of [-1, 1]) put(roof, box(1.4, 0.14, 1.95, '#e8364f', 0.05), s * 0.5, 0.34, 0.85, 0, 0, -s * 0.72);
    put(roof, box(0.95, 0.7, 0.05, '#ffc933', 0.02), 0, 0.1, 1.55, 0, 0, Math.PI / 4);
    return {r: 1.2, y: 1, open: t => { roof.rotation.x = -t * 0.8; }};
  }],
  pumpkin: ['the pumpkin', g => {
    for (let i = 0; i < 8; i++) put(g, ball(0.5, i % 2 ? '#f08a24' : '#ff9f3a', 0.8, 1.15, 0.8), Math.cos(i * 0.785) * 0.42, 0.55, Math.sin(i * 0.785) * 0.42);
    const lid = group(g, 0, 1.05, 0); put(lid, ball(0.42, '#ff9f3a', 1, 0.3, 1)); put(lid, cyl(0.07, 0.12, 0.35, '#3f9e4d'), 0, 0.22, 0, 0, 0, 0.2);
    return {r: 1.05, y: 0.75, open: t => { lid.position.set(t * 0.6, 1.05 + t * 0.6, 0); lid.rotation.z = -t * 0.9; }};
  }],

  bed: ['the bed', g => {
    put(g, box(2.4, 0.5, 3.2, '#a8683c', 0.08), 0, 0.4); put(g, box(2.5, 1.7, 0.2, '#c07b49', 0.1), 0, 1, -1.6);
    put(g, box(2.2, 0.35, 3, '#fff3dd', 0.15), 0, 0.8); put(g, box(1.3, 0.3, 0.7, '#ffffff', 0.14), 0, 1.08, -1.05, 0.15);
    const q = group(g, 0, 1, -0.4);
    put(q, box(2.36, 0.22, 2, '#7a5bd0', 0.1), 0, 0, 0.98); put(q, box(2.36, 0.6, 0.14, '#7a5bd0', 0.06), 0, -0.25, 1.95);
    for (let i = 0; i < 9; i++) put(q, ball(0.13, '#ffc933', 1, 0.3, 1), -0.8 + (i % 3) * 0.8, 0.11, 0.35 + Math.floor(i / 3) * 0.6);
    return {r: 1.75, y: 0.95, pz: 0.9, open: t => { q.rotation.x = -t * 0.75; }};
  }],
  laundry: ['the laundry', g => {
    put(g, cyl(0.7, 0.55, 1.15, '#27b3a7'), 0, 0.58); for (const y of [0.3, 0.6, 0.9]) put(g, ring(0.57 + y * 0.12, 0.04, '#8fe0d9'), 0, y, 0, Math.PI / 2);
    const c = group(g, 0, 1.15, 0);
    put(c, ball(0.4, '#ff94b8', 1.2, 0.6, 1), -0.2, 0.1); put(c, ball(0.38, '#ffc933', 1.1, 0.6, 1), 0.28, 0.08, 0.1); put(c, ball(0.35, '#ffffff', 1.2, 0.6, 1), 0.05, 0.22, -0.15);
    return {r: 0.9, y: 0.8, open: t => { c.position.set(t * 0.5, 1.15 + t * 0.45, -t * 0.4); }};
  }],
  slippers: ['the slippers', g => {
    const s2 = [];
    for (const s of [-1, 1]) {
      const b = group(g, s * 0.42, 0, 0);
      put(b, box(0.62, 0.14, 1.3, '#ff5d8a', 0.07), 0, 0.08); put(b, ball(0.4, '#ff94b8', 0.85, 0.85, 1.05), 0, 0.22, 0.3);
      for (const e of [-1, 1]) put(b, ball(0.09, '#ffffff', 0.7, 2.2, 0.5), e * 0.13, 0.65, 0.35, -0.2, 0, -e * 0.2);
      s2.push(b);
    }
    return {r: 0.85, y: 0.05, px: 0.42, open: t => { s2[1].rotation.x = -t * 0.9; s2[1].position.y = t * 0.45; s2[1].position.z = -t * 0.35; }};
  }],
  teddy: ['the teddy bear', g => {
    const b = group(g), c = '#c98a4b';
    put(b, ball(0.6, c, 1, 1.05, 0.9), 0, 0.62); put(b, ball(0.4, '#ffe0b0', 1, 1, 0.5), 0, 0.62, 0.36);
    put(b, ball(0.48, c), 0, 1.5); put(b, ball(0.2, '#ffe0b0', 1.1, 0.8, 0.8), 0, 1.4, 0.42); put(b, ball(0.07, '#3a241b'), 0, 1.47, 0.58);
    for (const s of [-1, 1]) {
      put(b, ball(0.18, c), s * 0.36, 1.86); put(b, ball(0.055, '#3a241b'), s * 0.17, 1.6, 0.42);
      put(b, ball(0.22, c, 1, 1.6, 1), s * 0.6, 0.85, 0.15, 0, 0, s * 0.7); put(b, ball(0.26, c, 1, 1, 1.4), s * 0.38, 0.22, 0.5);
    }
    put(b, ball(0.13, '#e8364f', 1.6, 0.8, 0.6), 0, 1.12, 0.45);
    return {r: 0.95, y: 0.05, open: t => { b.rotation.x = -t * 0.55; b.position.x = t * 0.7; b.rotation.z = -t * 0.3; }};
  }],
  drawers: ['the drawers', g => {
    put(g, box(1.9, 2, 1, '#ff94b8', 0.08), 0, 1.05);
    const slide = group(g);
    [0.45, 1.05, 1.65].forEach((y, i) => { const d = i === 1 ? slide : g; put(d, box(1.7, 0.5, 0.12, '#ffc2d6', 0.05), 0, y, 0.52); put(d, ball(0.07, '#ffffff'), 0, y, 0.62); });
    put(slide, box(1.6, 0.06, 0.9, '#e0708f', 0.02), 0, 0.85, 0.05); for (const s of [-1, 1]) put(slide, box(0.06, 0.4, 0.9, '#e0708f', 0.02), s * 0.8, 1, 0.05);
    put(g, cyl(0.12, 0.2, 0.4, '#ffffff'), 0.5, 2.25); put(g, cyl(0.2, 0.38, 0.4, mat('#ffe28a', {emissive: '#b07a10'})), 0.5, 2.6);
    return {r: 1.1, y: 0.95, pz: 0.55, open: t => { slide.position.z = t * 0.65; }};
  }],
  tophat: ['the magic hat', g => {
    const b = group(g, 0, 0, -0.5), i = group(b, 0, 0, 0.5);
    put(i, cyl(0.62, 0.52, 1.05, '#3d3a5c'), 0, 0.6); put(i, cyl(0.95, 0.95, 0.09, '#3d3a5c'), 0, 0.07); put(i, cyl(0.57, 0.545, 0.22, '#e8364f'), 0, 0.27);
    return {r: 1, y: 0.05, open: t => { b.rotation.x = -t * 0.9; }};
  }],
  castle: ['the toy castle', g => {
    const c = '#8fb4f2';
    put(g, box(1.6, 1.1, 1.1, c, 0.04), 0, 0.56); put(g, box(0.6, 0.75, 0.05, '#2f3f78', 0.02), 0, 0.42, 0.56);
    for (let i = 0; i < 4; i++) put(g, box(0.24, 0.24, 1.1, c, 0.03), -0.6 + i * 0.4, 1.2);
    for (const s of [-1, 1]) { put(g, cyl(0.36, 0.38, 1.8, '#a9c6f7'), s * 0.95, 0.9, 0.1); put(g, cone(0.48, 0.75, '#e8364f'), s * 0.95, 2.15, 0.1); put(g, box(0.16, 0.28, 0.05, '#2f3f78', 0.02), s * 0.95, 1.2, 0.47); }
    const d = group(g, 0, 0.06, 0.6); put(d, box(0.64, 0.82, 0.07, '#a8683c', 0.02), 0, 0.41); for (const y of [0.25, 0.6]) put(d, box(0.64, 0.06, 0.1, '#ffc933', 0.02), 0, y);
    return {r: 1.25, y: 0.08, pz: 0.6, open: t => { d.rotation.x = t * 1.45; }};
  }],
};

const WHERE = {curtain: 'behind', plant: 'behind', log: 'behind', flour: 'behind', teddy: 'behind', table: 'under', can: 'under', flowerpot: 'under', tophat: 'under', slippers: 'under'};

/* ---------- rooms ---------- */
const HALF_W = 7.6, BACK = -5.6, FRONT = 5.4, WALL_H = 6;
// spots: [kind, x, z, turn]. turn 0 looks at the player, + turns to the right.
const ROOMS = {
  living: {name: 'Living room', hat: 'party', sky: '#ffd9a8', wall: '#ffbf80', stripe: '#ffb46b', skirt: '#fff3dd', floor: ['#b9703f', '#ad6537'], rug: ['#e8364f', '#ffc933', '#fff3dd'],
    spots: [['books', -5.6, -4.9, 0], ['curtain', -2.7, -5.2, 0], ['sofa', 1.4, -4.3, 0], ['plant', 5.8, -4.3, 0], ['chest', 6.2, 0.2, -1.2], ['carton', -5.9, 0.6, 0.6], ['boots', 5, 3.7, -0.7]]},
  kitchen: {name: 'Kitchen', hat: 'chef', sky: '#c9f0ea', wall: '#7fd0c7', stripe: '#74c6bd', skirt: '#ffffff', floor: ['#fff3dd', '#f7b267'], tiles: true, rug: ['#4b62d6', '#ffffff', '#ffc933'],
    spots: [['fridge', -5.8, -4.6, 0], ['cupboard', -2.6, -4.8, 0], ['basket', 0.8, -4.5, 0], ['jar', 3.4, -4.6, 0], ['flour', 6.1, -4.1, -0.3], ['table', 5.3, 0.3, -0.5], ['pot', -5.7, 1.2, 0.6]]},
  garden: {name: 'Garden', hat: 'flower', outside: true, sky: '#8edcff', floor: ['#7ccf5d', '#73c655'], rug: null,
    spots: [['kennel', -5.5, -3.9, 0.35], ['bush', -2, -4.6, 0], ['mushroom', 1, -3.6, 0], ['log', 4.9, -4.2, -0.2], ['can', 5.9, 0.4, -0.5], ['flowerpot', -5.9, 1.2, 0.5], ['pumpkin', 3.6, 3.4, -0.4]]},
  bedroom: {name: 'Bedroom', hat: 'night', night: true, sky: '#27285c', wall: '#6a5fc0', stripe: '#6257b4', skirt: '#b9aef5', floor: ['#7d5a86', '#755280'], rug: ['#4fc3d9', '#fff3dd', '#ff94b8'],
    spots: [['drawers', -5.8, -4.7, 0], ['castle', -2.8, -4.6, 0], ['bed', 1.2, -3.7, 0], ['laundry', 4.2, -4.5, 0], ['teddy', 6.2, -2.2, -0.7], ['tophat', -5.9, 1, 0.6], ['slippers', 5.2, 2.7, -0.6]]},
};

function paint(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4;
  return t;
}
function buildRoom(id) {
  const R = ROOMS[id], g = new T.Group(), W = HALF_W * 2, D = FRONT - BACK, cz = (FRONT + BACK) / 2;
  const floorTex = paint(256, 256, c => {
    c.fillStyle = R.floor[0]; c.fillRect(0, 0, 256, 256); c.fillStyle = R.floor[1];
    if (R.tiles) { c.fillRect(0, 0, 128, 128); c.fillRect(128, 128, 128, 128); }
    else if (R.outside) for (let i = 0; i < 4; i++) c.fillRect(0, i * 64, 256, 32);
    else for (let i = 0; i < 4; i++) { c.fillRect(0, i * 64, 256, 32); c.fillRect((i * 97) % 256, i * 64, 3, 64); }
  }, R.outside ? 3 : 4, R.outside ? 3 : 3);
  const lay = (w, d, material, y, z) => { const m = put(g, mesh(new T.PlaneGeometry(w, d), material), 0, y, z, -Math.PI / 2); m.castShadow = false; return m; };
  lay(R.outside ? 60 : W, R.outside ? 40 : D, new T.MeshToonMaterial({map: floorTex, gradientMap: mat('#fff').gradientMap}), 0, R.outside ? -4 : cz).userData.floor = true;
  if (R.outside) floorTex.repeat.set(12, 8);
  if (R.rug) {
    [[2.5, 0], [2.1, 1], [1.2, 2]].forEach(([r, i]) => { const m = put(g, mesh(new T.CircleGeometry(r, 40), R.rug[i]), 0, 0.012 + i * 0.008, 0.6, -Math.PI / 2); m.scale.x = 1.25; m.castShadow = false; });
  }
  if (!R.outside) {
    const wallTex = paint(128, 16, c => { c.fillStyle = R.wall; c.fillRect(0, 0, 128, 16); c.fillStyle = R.stripe; c.fillRect(0, 0, 64, 16); }, 9);
    // Wall planes only show from inside, so the camera can stand behind the front wall.
    const wall = (w, x, z, ry) => {
      const p = put(g, mesh(new T.PlaneGeometry(w, WALL_H), new T.MeshToonMaterial({map: wallTex, gradientMap: mat('#fff').gradientMap})), x, WALL_H / 2, z, 0, ry); p.castShadow = false;
      const s = put(g, mesh(new T.PlaneGeometry(w, 0.5), R.skirt), x + Math.sin(ry) * 0.02, 0.25, z + Math.cos(ry) * 0.02, 0, ry); s.castShadow = false;
    };
    wall(W, 0, BACK, 0); wall(W, 0, FRONT, Math.PI); wall(D, -HALF_W, cz, Math.PI / 2); wall(D, HALF_W, cz, -Math.PI / 2);
    // A window over the middle of the back wall.
    const win = group(g, 3.6, 3.7, BACK + 0.06), glow = c => new T.MeshBasicMaterial({color: c});
    const glass = put(win, new T.Mesh(new T.PlaneGeometry(2.3, 1.9), glow(R.night ? '#1b1d4a' : '#9fe0ff')));
    if (R.night) { put(win, new T.Mesh(new T.CircleGeometry(0.4, 28), glow('#fff1b8')), 0.5, 0.35, 0.01); for (const [x, y] of [[-0.8, 0.5], [-0.4, -0.3], [-0.2, 0.6], [0.8, -0.5], [-0.9, -0.6]]) put(win, new T.Mesh(new T.CircleGeometry(0.045, 8), glow('#ffffff')), x, y, 0.01); }
    else { put(win, new T.Mesh(new T.CircleGeometry(0.8, 28, 0, Math.PI), glow('#7ccf5d')), -0.3, -0.92, 0.005); for (const [x, y] of [[0.3, 0.4], [0.6, 0.45], [0.45, 0.55]]) put(win, new T.Mesh(new T.CircleGeometry(0.22, 20), glow('#ffffff')), x, y, 0.01); }
    glass.receiveShadow = false;
    for (const [w, h, x, y] of [[2.6, 0.18, 0, 1], [2.6, 0.18, 0, -1], [0.18, 2.1, 1.2, 0], [0.18, 2.1, -1.2, 0], [0.1, 2, 0, 0], [2.4, 0.1, 0, 0]]) put(win, box(w, h, 0.14, '#fff8ee', 0.03), x, y, 0.05);
    // Picture of some cheese on the left wall.
    const pic = group(g, -HALF_W + 0.08, 3.4, -1.6); pic.rotation.y = Math.PI / 2;
    put(pic, box(1.9, 1.5, 0.12, '#a8683c', 0.04)); put(pic, box(1.6, 1.2, 0.06, '#fff3dd', 0.02), 0, 0, 0.06);
    const tri = new T.Shape(); tri.moveTo(-0.5, -0.3); tri.lineTo(0.5, -0.3); tri.lineTo(0.5, 0.25); tri.closePath();
    put(pic, mesh(new T.ShapeGeometry(tri), '#ffc933'), 0, 0, 0.1); for (const [x, y, r] of [[0.2, -0.1, 0.09], [0.36, 0.05, 0.06], [-0.05, -0.18, 0.06]]) put(pic, mesh(new T.CircleGeometry(r, 16), '#e09b1c'), x, y, 0.105);
  } else {
    for (let i = 0; i < 26; i++) { const x = -11 + i * 0.88; put(g, box(0.6, 1.9 + (i % 2) * 0.12, 0.14, '#fff8ee', 0.06), x, 0.95, BACK - 0.5); }
    for (const y of [0.6, 1.4]) put(g, box(23, 0.16, 0.1, '#f0e2cc', 0.03), 0, y, BACK - 0.42);
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++) put(g, box(0.14, 1.9 + (i % 2) * 0.12, 0.6, '#fff8ee', 0.06), s * (HALF_W + 0.9), 0.95, BACK + i * 0.92);
    [[-9, -9.5, 1.3], [-4, -10.5, 1.7], [3.5, -10, 1.4], [8.5, -9, 1.8]].forEach(([x, z, s]) => { const t = group(g, x, 0, z); t.scale.setScalar(s); put(t, cyl(0.25, 0.35, 2.4, '#8a5535'), 0, 1.2); put(t, ball(1.15, '#3f9e4d'), 0, 2.9); put(t, ball(0.8, '#57b85c'), -0.75, 2.5, 0.3); put(t, ball(0.8, '#57b85c'), 0.75, 2.6, 0.3); });
    for (let i = 0; i < 26; i++) { const x = Math.sin(i * 7.3) * 7, z = BACK + 1 + ((i * 1.93) % 1) * 9.5 * ((i % 5) / 5 + 0.2); put(g, cyl(0.02, 0.02, 0.2, '#3f9e4d'), x, 0.1, z); put(g, ball(0.09, ['#ffffff', '#ffc933', '#ff94b8'][i % 3], 1, 0.6, 1), x, 0.22, z); }
    for (const [x, y, s] of [[-8, 11, 1.4], [5, 13, 1.8], [14, 10, 1.2]]) { const c = group(g, x, y, -22); c.scale.setScalar(s); const m = new T.MeshBasicMaterial({color: '#ffffff'}); for (const [a, b, r] of [[0, 0, 1.2], [1.3, -0.2, 0.9], [-1.3, -0.2, 0.9]]) put(c, new T.Mesh(new T.SphereGeometry(r, 16, 12), m), a, b); }
  }
  const spots = R.spots.map(([kind, x, z, turn], i) => {
    const sg = group(g, x, 0, z); sg.rotation.y = turn;
    const inner = group(sg), [name, make] = SPOTS[kind], s = make(inner);
    s.open(0);
    sg.traverse(o => { o.userData.spot = i; });
    const reach = s.r + 0.75, front = new T.Vector3(Math.sin(turn), 0, Math.cos(turn));
    const stand = new T.Vector3(x, 0, z).addScaledVector(front, reach);
    const land = stand.clone().addScaledVector(front, -0.35); land.x += stand.x > 4 ? -1.1 : 1.1; // where the mouse jumps to
    // Things right at the front of the room have no floor before them, so the cat stands at the side.
    if (stand.z > FRONT - 0.9) { stand.set(x - reach, 0, z + 0.2); land.set(x - reach - 0.2, 0, z - 1.1); }
    const pop = new T.Vector3(s.px || 0, s.y, s.pz || 0).applyAxisAngle(new T.Vector3(0, 1, 0), turn).add(sg.position);
    return {...s, i, kind, name, ask: `Look ${WHERE[kind] || 'in'} ${name}`, g: sg, inner, x, z, front, stand, land, pop, t: 0, target: 0, jiggle: 0};
  });
  return {id, R, g, spots};
}
