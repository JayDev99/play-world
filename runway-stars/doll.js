// The model: fabrics, body, face and hair. Clothes are in wardrobe.js.
// Models face +z. Heights inside the body are measured from the hips; one whole model is about 3.2 tall.
const T = window.THREE;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const TAU = Math.PI * 2;

/* ---------- colors and fabrics ---------- */
const COLORS = ['#ffffff', '#f7e3c4', '#c9ccd6', '#7d8194', '#25212e', '#6b4128', '#b57a45', '#f3c64b', '#ffe14d', '#ff9f2e', '#ff6a3d', '#e8283f', '#a3123a', '#ff5fa2', '#ffa9cb', '#e5257e', '#c04be0', '#8a4fe0', '#c6b0ff', '#4b3fc4', '#2b5fd9', '#4fa8f5', '#a5dcff', '#1fb8b0', '#9ff0d3', '#2fa84f', '#9ad94a', '#1f5e3a'];
const SKINS = ['#ffe3d3', '#fbd3b6', '#f2bf98', '#e2a679', '#c98a5c', '#b07147', '#925a37', '#77452b', '#5c3421', '#42261b', '#a7d8ff', '#c9a7ff', '#a6ebb5', '#ffb7d5'];
const HAIRS = ['#1d1719', '#38241d', '#5e3a26', '#8b5a33', '#b9803f', '#e5b95c', '#f7dfa0', '#f4f1ee', '#a9adba', '#c2452a', '#e8283f', '#ff5fa2', '#ffa9cb', '#c04be0', '#8a4fe0', '#4b3fc4', '#2b8be8', '#35c9c0', '#4fc45f', '#ff9f2e'];
const PATTERNS = {plain: 'Plain', stripes: 'Stripes', dots: 'Dots', hearts: 'Hearts', stars: 'Stars', flowers: 'Flowers', plaid: 'Plaid', checks: 'Checks', leopard: 'Leopard', zebra: 'Zebra', rainbow: 'Rainbow', zigzag: 'Zigzag', scales: 'Mermaid', galaxy: 'Galaxy', candy: 'Candy', clouds: 'Clouds', snow: 'Snowflakes', butterflies: 'Butterflies'};
const FINISHES = {soft: 'Soft', shiny: 'Shiny', glitter: 'Glitter', metal: 'Metal'};

function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
function texture(c, repeat) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
function shape(c, kind, x, y, r) {
  if (kind === 'snow') {
    c.save(); c.translate(x, y); c.strokeStyle = c.fillStyle; c.lineWidth = r * .17; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 6; i++) { c.moveTo(0, 0); c.lineTo(0, -r * .95); c.moveTo(-r * .27, -r * .85); c.lineTo(0, -r * .58); c.lineTo(r * .27, -r * .85); c.rotate(Math.PI / 3); }
    c.stroke(); c.restore(); return;
  }
  c.beginPath();
  if (kind === 'heart') { c.moveTo(x, y + r * .9); c.bezierCurveTo(x - r * 1.7, y - r * .2, x - r * .7, y - r * 1.3, x, y - r * .4); c.bezierCurveTo(x + r * .7, y - r * 1.3, x + r * 1.7, y - r * .2, x, y + r * .9); }
  else if (kind === 'star') for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .46 : r, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  else if (kind === 'flower') { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2, px = x + Math.cos(a) * r * .58, py = y + Math.sin(a) * r * .58; c.moveTo(px + r * .45, py); c.arc(px, py, r * .45, 0, TAU); } }
  else if (kind === 'butterfly') for (const s of [-1, 1]) { c.moveTo(x, y); c.ellipse(x + s * r * .5, y - r * .32, r * .5, r * .42, s * -.5, 0, TAU); c.moveTo(x, y); c.ellipse(x + s * r * .38, y + r * .4, r * .34, r * .34, 0, 0, TAU); }
  else c.arc(x, y, r, 0, TAU);
  c.closePath(); c.fill();
}
const RAINBOW = ['#ff4d5e', '#ff9f2e', '#ffe14d', '#4fc45f', '#3fa4f5', '#a45be8'];
// Every tile is 128 wide and repeats without a seam.
const DRAW = {
  stripes(c, t) { c.fillStyle = t; for (let i = 0; i < 4; i++) c.fillRect(0, i * 32, 128, 14); },
  dots(c, t) { c.fillStyle = t; for (const [x, y] of [[32, 32], [96, 96], [96, 32], [32, 96]]) if ((x === y)) shape(c, 'dot', x, y, 17); shape(c, 'dot', 96, 32, 7); shape(c, 'dot', 32, 96, 7); },
  hearts(c, t) { c.fillStyle = t; shape(c, 'heart', 32, 34, 20); shape(c, 'heart', 96, 98, 20); },
  stars(c, t) { c.fillStyle = t; shape(c, 'star', 32, 34, 24); shape(c, 'star', 96, 98, 24); shape(c, 'star', 98, 30, 9); shape(c, 'star', 30, 96, 9); },
  flowers(c, t) { for (const [x, y, r] of [[34, 34, 24], [96, 96, 24], [98, 32, 12], [30, 98, 12]]) { c.fillStyle = t; shape(c, 'flower', x, y, r); c.fillStyle = '#ffd84d'; shape(c, 'dot', x, y, r * .36); } },
  plaid(c, t) { c.fillStyle = t; c.globalAlpha = .5; c.fillRect(0, 20, 128, 40); c.fillRect(20, 0, 40, 128); c.globalAlpha = .95; c.fillRect(0, 92, 128, 7); c.fillRect(92, 0, 7, 128); c.globalAlpha = 1; },
  checks(c, t) { c.fillStyle = t; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) c.fillRect(i * 32, j * 32, 32, 32); },
  leopard(c, t) { c.strokeStyle = t; c.lineCap = 'round'; for (const [x, y, r, a] of [[24, 24, 13, 0], [70, 18, 10, 2], [108, 44, 13, 4], [46, 62, 12, 1], [90, 82, 12, 3], [22, 98, 12, 5], [62, 108, 10, 2.5]]) { c.lineWidth = 8; c.beginPath(); c.arc(x, y, r, a, a + 2.2); c.stroke(); c.beginPath(); c.arc(x, y, r, a + 3.1, a + 5.2); c.stroke(); } },
  zebra(c, t) { c.fillStyle = t; for (let i = 0; i < 4; i++) { c.beginPath(); for (let x = 0; x <= 128; x += 4) c.lineTo(x, i * 32 + 10 + Math.sin(x / 128 * TAU + i) * 7); for (let x = 128; x >= 0; x -= 4) c.lineTo(x, i * 32 + 20 + Math.sin(x / 128 * TAU + i) * 7 + Math.sin(x / 128 * TAU * 2 + i * 2) * 7); c.fill(); } },
  rainbow(c) { RAINBOW.forEach((k, i) => { c.fillStyle = k; c.fillRect(0, i * 128 / 6, 128, 22); }); },
  zigzag(c, t) { c.strokeStyle = t; c.lineWidth = 12; for (let i = -1; i < 3; i++) { c.beginPath(); for (let x = -1; x <= 5; x++) c.lineTo(x * 32, i * 64 + (x % 2 ? 48 : 16)); c.stroke(); } },
  scales(c, t) { for (let j = 5; j >= -1; j--) for (let i = -1; i < 5; i++) { const x = i * 32 + (j % 2 ? 16 : 0), y = j * 32; c.fillStyle = t; c.globalAlpha = (i + j) % 2 ? .75 : .45; shape(c, 'dot', x + 16, y + 6, 18); c.globalAlpha = 1; c.strokeStyle = t; c.lineWidth = 3; c.beginPath(); c.arc(x + 16, y + 6, 18, 0, Math.PI); c.stroke(); } },
  galaxy(c, t) { for (const [x, y, r] of [[40, 50, 44], [96, 90, 40], [84, 26, 28]]) { const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, t); g.addColorStop(1, t + '00'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); } c.fillStyle = '#fff'; for (let i = 0; i < 34; i++) shape(c, i % 6 ? 'dot' : 'star', 6 + i * 47 % 117, 6 + i * 71 % 113, i % 6 ? 1.6 : 6); },
  candy(c, t) { c.strokeStyle = t; c.lineWidth = 22; for (let i = -2; i < 5; i++) { c.beginPath(); c.moveTo(i * 64 - 16, 144); c.lineTo(i * 64 + 144, -16); c.stroke(); } },
  clouds(c, t) { c.fillStyle = t; for (const [x, y] of [[36, 36], [92, 98]]) { shape(c, 'dot', x, y, 16); shape(c, 'dot', x - 17, y + 6, 11); shape(c, 'dot', x + 17, y + 6, 11); c.fillRect(x - 17, y + 4, 34, 13); } },
  snow(c, t) { c.fillStyle = t; shape(c, 'snow', 34, 34, 25); shape(c, 'snow', 96, 96, 25); shape(c, 'dot', 98, 32, 5); shape(c, 'dot', 32, 98, 5); },
  butterflies(c, t) { c.fillStyle = t; shape(c, 'butterfly', 34, 34, 27); shape(c, 'butterfly', 96, 98, 27); },
};
function patternTile(color, trim, pattern) { return canvas(128, 128, c => { c.fillStyle = color; c.fillRect(0, 0, 128, 128); if (DRAW[pattern]) { c.save(); DRAW[pattern](c, trim); c.restore(); } }); }
let sparkMap = null;
function sparkle() {
  return sparkMap = sparkMap || texture(canvas(256, 256, c => { c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { const v = Math.random(); c.fillStyle = `rgba(255,255,255,${v * v})`; c.fillRect(Math.random() * 256, Math.random() * 256, 1 + v * 2, 1 + v * 2); } }), true);
}
const fabrics = new Map();
function fabric(color, trim = '#ffffff', pattern = 'plain', finish = 'soft', extra) {
  if (!DRAW[pattern]) trim = '';
  const key = [color, trim, pattern, finish, JSON.stringify(extra || 0)].join();
  let m = fabrics.get(key);
  if (m) { fabrics.delete(key); fabrics.set(key, m); return m; }
  const o = {side: T.DoubleSide, roughness: .82, metalness: 0};
  if (trim) o.map = texture(patternTile(color, trim, pattern), true); else o.color = color;
  if (finish === 'shiny') { o.roughness = .26; o.metalness = .12; }
  if (finish === 'metal') { o.roughness = .22; o.metalness = .85; }
  if (finish === 'glitter') Object.assign(o, {roughness: .45, metalness: .25, emissive: '#ffffff', emissiveMap: sparkle(), emissiveIntensity: .75});
  m = new T.MeshStandardMaterial({...o, ...extra});
  fabrics.set(key, m);
  // Forget the oldest ones; three.js makes them again if something still wears them.
  if (fabrics.size > 260) { const [k, old] = fabrics.entries().next().value; fabrics.delete(k); if (old.map) old.map.dispose(); old.dispose(); }
  return m;
}
const solid = (color, finish = 'soft', extra) => fabric(color, '', 'plain', finish, extra);
const GOLD = '#ffc53d', SILVER = '#dfe4ee';
function shade(hex, k) { const c = new T.Color(hex); k < 0 ? c.multiplyScalar(1 + k) : c.lerp(new T.Color('#fff'), k); return '#' + c.getHexString(); }

/* ---------- building helpers ---------- */
function mesh(geo, m) { const o = new T.Mesh(geo, typeof m === 'string' ? solid(m) : m); o.castShadow = o.receiveShadow = true; return o; }
function put(parent, child, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { child.position.set(x, y, z); child.rotation.set(rx, ry, rz); parent.add(child); return child; }
const group = (parent, x, y, z, rx, ry, rz) => put(parent, new T.Group(), x, y, z, rx, ry, rz);
const ball = (r, m, sx = 1, sy = 1, sz = 1) => { const o = mesh(new T.SphereGeometry(r, 24, 18), m); o.scale.set(sx, sy, sz); return o; };
const cyl = (top, bottom, h, m, n = 24) => mesh(new T.CylinderGeometry(top, bottom, h, n), m);
const cone = (r, h, m, n = 24) => mesh(new T.ConeGeometry(r, h, n), m);
const ring = (r, t, m, arc = TAU) => mesh(new T.TorusGeometry(r, t, 10, 40, arc), m);
const tube = (pts, r, m, n = 24) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, r, 8), m);
function box(w, h, d, m, r = .04) {
  r = Math.min(r, w / 2.1, h / 2.1, d / 2.1);
  const a = w / 2 - r, b = h / 2 - r, s = new T.Shape(); s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
  const g = new T.ExtrudeGeometry(s, {depth: d - 2 * r, bevelThickness: r, bevelSize: r, bevelSegments: 3, curveSegments: 1}); g.translate(0, 0, r - d / 2);
  return mesh(g, m);
}
// A flat cut-out shape with a little thickness, drawn from the same shapes as the patterns.
const cutGeo = {};
function cut(kind, r, m, depth = .03) {
  const k = kind + r + depth;
  if (!cutGeo[k]) {
    const s = new T.Shape(), P = {moveTo: (x, y) => s.moveTo(x, -y), bezierCurveTo: (a, b, c, d, e, f) => s.bezierCurveTo(a, -b, c, -d, e, -f)};
    if (kind === 'heart') { P.moveTo(0, r * .9); P.bezierCurveTo(-r * 1.7, -r * .2, -r * .7, -r * 1.3, 0, -r * .4); P.bezierCurveTo(r * .7, -r * 1.3, r * 1.7, -r * .2, 0, r * .9); }
    else if (kind === 'star') for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r, a = i * Math.PI / 5 + Math.PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
    else if (kind === 'flower') { for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, q = r * (.72 + .28 * Math.abs(Math.cos(a * 2.5))); s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); } }
    else if (kind === 'wing') { s.moveTo(0, 0); s.bezierCurveTo(r * .1, r * .9, r * .7, r * 1.35, r * 1.15, r * 1.1); s.bezierCurveTo(r * 1.45, r * .7, r * 1.05, r * .15, r * .55, -r * .02); s.bezierCurveTo(r * 1.05, -r * .15, r * .95, -r * .8, r * .55, -r * .85); s.bezierCurveTo(r * .2, -r * .85, r * .02, -r * .4, 0, 0); }
    cutGeo[k] = new T.ExtrudeGeometry(s, {depth, bevelEnabled: depth > .012, bevelThickness: depth * .3, bevelSize: depth * .3, bevelSegments: 2, curveSegments: 10});
    cutGeo[k].translate(0, 0, -depth / 2);
  }
  return mesh(cutGeo[k], m);
}
function flower(m, r = .07) { const g = new T.Group(); g.add(cut('flower', r, m)); put(g, ball(r * .3, GOLD), 0, 0, .02); return g; }
function bow(m, r = .12) {
  const g = new T.Group();
  for (const s of [-1, 1]) { put(g, ball(r, m, 1, .72, .42), s * r * .95, 0, 0, 0, 0, s * .25); put(g, ball(r * .7, m, .45, 1.1, .3), s * r * .5, -r * .95, -.01, 0, 0, s * .45); }
  put(g, ball(r * .36, m), 0, 0, r * .2); return g;
}

// A smooth sheet from a function (u around, v along). Pattern size stays the same on every garment.
const TILE = .3;
function sheet(nu, nv, f, closed) {
  const pos = [], uv = [], idx = [], rows = [];
  for (let j = 0; j <= nv; j++) { const r = []; for (let i = 0; i <= nu; i++) r.push(f(i / nu, j / nv)); rows.push(r); }
  let wide = 0, tall = 0;
  for (const r of rows) { let w = 0; for (let i = 1; i <= nu; i++) w += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1], r[i][2] - r[i - 1][2]); wide = Math.max(wide, w); }
  const mid = nu >> 1, along = [0];
  for (let j = 1; j <= nv; j++) { const a = rows[j][mid], b = rows[j - 1][mid]; along.push(tall += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); }
  const n = closed ? Math.max(1, Math.round(wide / TILE)) : wide / TILE;
  rows.forEach((r, j) => r.forEach((p, i) => { pos.push(...p); uv.push(i / nu * n, 1 - along[j] / TILE); }));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (closed) { const N = g.attributes.normal, v = new T.Vector3(), w = new T.Vector3(); for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu; v.fromBufferAttribute(N, a).add(w.fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } }
  return g;
}
// Turn a profile [[height, radius], ...] around the body. Angle 0 is the back, half way is the front.
function turn(profile, m, {zs = .76, ze = zs, folds = 0, amp = 0, gap = 0, side = 0, hem = null, nu = 0, nv = 0, z = 0, zEnd = 0, smooth} = {}) {
  const ys = profile.map(p => p[0]), rs = profile.map(p => p[1]), n = profile.length - 1;
  const at = (a, t) => { const x = t * n, i = Math.min(n - 1, Math.floor(x)), k = x - i; if (smooth) { const p = a[Math.max(0, i - 1)], q = a[i], r = a[i + 1], s = a[Math.min(n, i + 2)]; return .5 * (2 * q + (r - p) * k + (2 * p - 5 * q + 4 * r - s) * k * k + (3 * q - p - 3 * r + s) * k * k * k); } return lerp(a[i], a[i + 1], n > 2 ? k * k * (3 - 2 * k) * .35 + k * .65 : k); };
  const full = !gap && !side, a0 = gap / 2, span = TAU - gap; // gap opens the front, side keeps only the back part
  return mesh(sheet(nu || (folds ? Math.min(144, folds * 6) : 36), nv || Math.max(4, n * 3), (u, t) => {
    const a = side ? (u - .5) * side : full ? u * TAU : Math.PI + a0 + u * span;
    const r = at(rs, t) * (1 + (folds ? Math.cos(a * folds) * amp * t : 0)), y = at(ys, t) + (hem ? hem(a, t) : 0), k = lerp(zs, ze, t);
    return [-Math.sin(a) * r, y, -Math.cos(a) * r * k + lerp(z, zEnd, t * t)];
  }, full), m);
}
const BODY = [[-.15, .08], [-.1, .19], [0, .228], [.1, .22], [.22, .168], [.34, .176], [.46, .206], [.57, .218], [.63, .208], [.69, .165], [.735, .108], [.78, .078], [.9, .07]];
function bodyR(y) { for (let i = 1; i < BODY.length; i++) if (y <= BODY[i][0]) { const [a, r] = BODY[i - 1], [b, q] = BODY[i]; return lerp(r, q, clamp((y - a) / (b - a), 0, 1)); } return .07; }
// Cloth that follows the body between two heights.
function hug(y0, y1, off, m, o = {}) { const p = [], n = Math.max(3, Math.round(Math.abs(y1 - y0) / .05)); for (let i = 0; i <= n; i++) { const y = lerp(y0, y1, i / n); p.push([y, bodyR(y) + off]); } return turn(p, m, {zs: .76 + off * .5, nv: n * 2, ...o}); }
function limb(r0, r1, len, m, end = true) { const p = [[r0 * .98, r0 * .3], [r0 * .7, r0 * .72], [r0 * .35, r0 * .95], [0, r0], [-len * .35, lerp(r0, r1, .3)], [-len * .7, lerp(r0, r1, .75)], [-len, r1]]; if (end) p.push([-len - r1 * .6, r1 * .75], [-len - r1, r1 * .1]); return turn(p, m, {zs: 1, nu: 20}); }

/* ---------- the skeleton everything hangs on ---------- */
const HIP = 1.46, HEAD_R = .37;
function skeleton() {
  const root = new T.Group(), up = group(root), hip = group(up, 0, HIP, 0), P = {root, up, hip, arm: [], fore: [], hand: [], leg: [], shin: [], foot: [], lift: 0, stride: 1, tick: []};
  P.skirt = group(hip); P.neck = group(hip, 0, .76, 0); P.head = group(P.neck, 0, .46, .02); P.back = group(hip, 0, .5, -.17);
  [-1, 1].forEach(s => {
    const a = group(hip, s * .21, .625, 0), f = group(a, 0, -.36, 0), l = group(hip, s * .112, -.04, 0), k = group(l, 0, -.66, 0);
    P.arm.push(a); P.fore.push(f); P.hand.push(group(f, 0, -.37, 0)); P.leg.push(l); P.shin.push(k); P.foot.push(group(k, 0, -.66, 0));
  });
  P.hold = group(P.hand[1], 0, -.04, .02);
  return P;
}
// Chin and cheeks: the same squeeze for the head, face and hairline.
function headShape(v) { const y = v.y / HEAD_R; if (y < 0) { const k = 1 - .17 * Math.pow(-y, 1.7); v.x *= k; v.z *= lerp(1, k, .6); } v.y *= 1.05; v.z *= .95; return v; }
function headGeo(r, ...cutout) { const g = new T.SphereGeometry(r, 40, 32, ...cutout), p = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { headShape(v.fromBufferAttribute(p, i)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }

function addBody(P, look) {
  const skin = solid(look.skin.c, 'soft', {roughness: .62}), under = solid('#fff6ee');
  const body = P.body = [];
  const add = (p, o, ...at) => { put(p, o, ...at); body.push(o); return o; };
  add(P.hip, hug(-.13, .9, 0, skin));
  add(P.hip, hug(0, .6, .006, under)); add(P.hip, turn([[.1, .228], [0, .252], [-.07, .254], [-.15, .228]], under, {ze: .64, nv: 12}));
  P.arm.forEach((a, i) => {
    const s = i ? 1 : -1; add(a, limb(.066, .05, .36, skin)); add(P.fore[i], limb(.05, .036, .36, skin));
    const h = P.hand[i]; add(h, ball(.052, skin, .72, 1.15, .95), 0, -.03, .005); add(h, ball(.02, skin, .9, 1.7, .9), -s * .012, -.02, .05, -.5);
    for (let k = 0; k < 4; k++) add(h, ball(.017, skin, .9, 2, .9), 0, -.085 + Math.abs(k - 1.4) * .006, -.03 + k * .021);
  });
  P.leg.forEach((l, i) => { add(l, limb(.126, .076, .66, skin)); add(l, turn([[.05, .125], [.0, .134], [-.06, .133], [-.14, .124]], under, {zs: 1})); add(P.shin[i], limb(.076, .046, .66, skin)); });
  P.bare = P.foot.map(f => { const g = group(f); add(g, ball(.066, skin, .78, .62, 1.55), 0, -.055, .05); return g; });
  // Head
  const h = P.head; add(h, mesh(headGeo(HEAD_R), skin));
  for (const s of [-1, 1]) add(h, ball(.07, skin, .5, 1, .75), s * .358, -.03, -.01, 0, s * .3);
  add(h, ball(.026, solid(shade(look.skin.c, -.06), 'soft', {roughness: .6}), 1.1, .8, .8), 0, -.075, .347);
  const R = Math.PI / 180, face = mesh(headGeo(HEAD_R * 1.006, 25 * R, 130 * R, 50 * R, 90 * R), new T.MeshStandardMaterial({transparent: true, roughness: .55, map: texture(canvas(640, 448, c => drawFace(c, look))), depthWrite: false}));
  face.castShadow = false; face.renderOrder = 1; add(h, face);
  P.face = face; P.awake = face.material.map; P.blinkMap = null; P.look = look;
}
function blink(P, shut) {
  if (!P.face || ['happy', 'dream'].includes(P.look.eyes.id)) return;
  if (shut && !P.blinkMap) P.blinkMap = texture(canvas(640, 448, c => drawFace(c, {...P.look, eyes: {...P.look.eyes, id: 'dream'}})));
  P.face.material.map = shut ? P.blinkMap : P.awake;
}

/* ---------- the painted face ---------- */
const EYES = {round: 'Bright eyes', lashes: 'Big lashes', cat: 'Cat eyes', star: 'Star eyes', heart: 'Heart eyes', happy: 'Happy eyes', dream: 'Dreamy eyes', wink: 'Wink'};
const MOUTHS = {smile: 'Smile', grin: 'Big grin', kiss: 'Kiss', laugh: 'Laugh', smirk: 'Cheeky', kitty: 'Kitty', tongue: 'Silly'};
const PAINTS = {none: 'No paint', freckles: 'Freckles', hearts: 'Hearts', stars: 'Stars', gems: 'Gems', butterfly: 'Butterfly', whiskers: 'Kitty', tiger: 'Tiger', rainbow: 'Rainbow', flowers: 'Flowers', snow: 'Snowflakes', bunny: 'Bunny', hero: 'Hero mask'};
function drawFace(c, look) {
  const {eyes, mouth, paint} = look, X = 320, EX = 101, EY = 226, dark = '#2a1a22';
  c.lineCap = c.lineJoin = 'round';
  const line = (w, col, f) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); f(); c.stroke(); };
  // Soft cheeks
  for (const s of [-1, 1]) { const g = c.createRadialGradient(X + s * 150, 306, 4, X + s * 150, 306, 52); g.addColorStop(0, '#ff5f7e66'); g.addColorStop(1, '#ff5f7e00'); c.fillStyle = g; c.fillRect(0, 240, 640, 130); }
  drawPaint(c, paint, X, EX, EY);
  for (const s of [-1, 1]) {
    const x = X + s * EX, id = eyes.id === 'wink' ? (s > 0 ? 'happy' : 'round') : eyes.id, shut = id === 'happy' || id === 'dream';
    c.save(); c.translate(x, EY); c.scale(s, 1); // now +x is always toward the ear
    c.fillStyle = eyes.t; c.globalAlpha = .62; c.beginPath(); c.ellipse(4, -20, 60, 56, .12, Math.PI, TAU); c.ellipse(4, -20, 60, 12, 0, 0, Math.PI); c.fill(); c.globalAlpha = 1;
    line(11, shade(look.hair.c, -.35), () => { c.moveTo(-44, -88); c.quadraticCurveTo(6, -118, 56, -88); });
    if (shut) {
      const d = id === 'happy' ? -1 : 1;
      line(12, dark, () => { c.moveTo(-46, 6); c.quadraticCurveTo(0, 6 + d * 46, 46, 6); });
      for (const k of [0, 1, 2]) line(7, dark, () => { const a = 20 + k * 14, y = 6 + d * (18 - k * 7); c.moveTo(a, y); c.lineTo(a + 14, y + (d > 0 ? 18 - k * 4 : -14 + k * 4)); });
    } else {
      const eye = () => { c.beginPath(); if (id === 'cat') { c.moveTo(-46, 14); c.quadraticCurveTo(-8, -62, 58, -28); c.quadraticCurveTo(44, 52, -4, 50); c.quadraticCurveTo(-38, 46, -46, 14); } else c.ellipse(0, 0, 47, 56, 0, 0, TAU); };
      eye(); c.fillStyle = '#fff'; c.fill(); c.save(); eye(); c.clip();
      const g = c.createLinearGradient(0, -44, 0, 48); g.addColorStop(0, shade(eyes.c, -.62)); g.addColorStop(.55, eyes.c); g.addColorStop(1, shade(eyes.c, .5));
      c.fillStyle = g; c.beginPath(); c.ellipse(-3, 5, 36, 45, 0, 0, TAU); c.fill();
      if (id === 'star' || id === 'heart') { c.fillStyle = '#fff'; shape(c, id, -3, 6, 25); } else { c.fillStyle = '#160d14'; c.beginPath(); c.ellipse(-3, 4, 17, 24, 0, 0, TAU); c.fill(); }
      c.scale(s, 1); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(14, -17, 12, 15, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(-15, 25, 7, 0, TAU); c.fill(); c.restore();
      line(13, dark, () => { if (id === 'cat') { c.moveTo(-47, 12); c.quadraticCurveTo(-8, -66, 74, -44); } else { c.moveTo(-46, -12); c.quadraticCurveTo(-34, -60, 4, -60); c.quadraticCurveTo(42, -58, 54, -22); } });
      const L = id === 'lashes' ? [[-22, -54, -30, -80], [2, -61, 2, -88], [26, -54, 36, -80], [43, -40, 62, -62], [53, -24, 78, -38]] : id === 'cat' ? [] : [[36, -48, 50, -66], [48, -34, 68, -48], [54, -20, 74, -26]];
      for (const [a, b, d, e] of L) line(7, dark, () => { c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2 + 3, (b + e) / 2 + 3, d, e); });
    }
    c.restore();
  }
  // Mouth
  const m = mouth.c, dk = shade(m, -.45), Y = 334; c.save(); c.translate(X, Y);
  if (mouth.id === 'grin' || mouth.id === 'laugh' || mouth.id === 'tongue') {
    const h = mouth.id === 'grin' ? 34 : 50, w = mouth.id === 'grin' ? 54 : 44, p = () => { c.beginPath(); c.moveTo(-w, -8); c.quadraticCurveTo(0, 6, w, -8); c.quadraticCurveTo(w * .8, h, 0, h); c.quadraticCurveTo(-w * .8, h, -w, -8); };
    p(); c.fillStyle = '#7c1f34'; c.fill(); c.save(); p(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-60, -14, 120, mouth.id === 'grin' ? 26 : 18); c.fillStyle = '#ff7d92'; c.beginPath(); c.ellipse(0, h, 26, 18, 0, 0, TAU); c.fill(); c.restore(); p(); c.lineWidth = 9; c.strokeStyle = m; c.stroke();
    if (mouth.id === 'tongue') { c.fillStyle = '#ff7d92'; c.beginPath(); c.ellipse(8, h + 2, 19, 25, 0, 0, TAU); c.fill(); line(4, '#d8506a', () => { c.moveTo(8, h - 12); c.lineTo(8, h + 12); }); }
  } else if (mouth.id === 'kitty') { line(9, m, () => { c.moveTo(-40, 0); c.quadraticCurveTo(-22, 26, 0, 2); c.quadraticCurveTo(22, 26, 40, 0); }); }
  else {
    const w = mouth.id === 'kiss' ? 24 : 42, up = mouth.id === 'kiss' ? 0 : 12, tilt = mouth.id === 'smirk' ? 14 : 0;
    c.fillStyle = m; c.beginPath(); c.moveTo(-w, -up + tilt); c.quadraticCurveTo(-w * .4, -13, 0, -5 - (up ? 0 : 4)); c.quadraticCurveTo(w * .4, -13, w, -up - tilt); c.quadraticCurveTo(w * .5, 28, 0, 27); c.quadraticCurveTo(-w * .5, 28, -w, -up + tilt); c.fill();
    line(4, dk, () => { c.moveTo(-w + 3, -up + tilt + 2); c.quadraticCurveTo(0, up ? 16 : 6, w - 3, -up - tilt + 2); });
    c.fillStyle = '#ffffff70'; c.beginPath(); c.ellipse(-w * .1, 18, w * .28, 4, 0, 0, TAU); c.fill();
  }
  c.restore();
}
function drawPaint(c, p, X, EX, EY) {
  const id = p.id; c.fillStyle = p.c; c.strokeStyle = p.c;
  if (id === 'hero') { c.beginPath(); c.moveTo(X, EY - 40); c.bezierCurveTo(X + 60, EY - 110, X + 170, EY - 100, X + 215, EY - 70); c.bezierCurveTo(X + 205, EY + 60, X + 90, EY + 110, X, EY + 40); c.bezierCurveTo(X - 90, EY + 110, X - 205, EY + 60, X - 215, EY - 70); c.bezierCurveTo(X - 170, EY - 100, X - 60, EY - 110, X, EY - 40); c.fill(); }
  if (id === 'rainbow') RAINBOW.forEach((k, i) => { c.fillStyle = k; c.fillRect(0, 262 + i * 9, 640, 9.5); });
  for (const s of [-1, 1]) {
    c.save(); c.translate(X, EY); c.scale(s, 1);
    if (id === 'freckles') { c.fillStyle = '#7a3b1e99'; for (const [x, y] of [[62, 74], [84, 88], [108, 76], [128, 92], [94, 104], [30, 66]]) shape(c, 'dot', x, y, 5); }
    if (id === 'hearts') { shape(c, 'heart', 146, 80, 24); c.fillStyle = p.t; shape(c, 'heart', 176, 46, 11); }
    if (id === 'stars') { shape(c, 'star', 146, 82, 27); c.fillStyle = p.t; shape(c, 'star', 182, 46, 14); shape(c, 'star', 104, 104, 10); }
    if (id === 'gems') [[84, 74], [106, 78], [128, 74], [148, 62], [164, 44], [174, 22]].forEach(([x, y], i) => { c.fillStyle = i % 2 ? p.c : p.t; shape(c, 'dot', x, y, 10); c.fillStyle = '#fffc'; shape(c, 'dot', x - 3, y - 3, 3.5); });
    if (id === 'butterfly') { c.beginPath(); c.moveTo(6, 20); c.bezierCurveTo(60, -120, 200, -150, 216, -60); c.bezierCurveTo(222, 0, 140, 50, 6, 34); c.bezierCurveTo(100, 50, 190, 70, 164, 112); c.bezierCurveTo(130, 140, 50, 100, 6, 44); c.fill(); c.fillStyle = p.t; shape(c, 'dot', 190, -60, 14); shape(c, 'dot', 150, 98, 12); shape(c, 'dot', 164, -96, 9); }
    if (id === 'whiskers' || id === 'tiger' || id === 'bunny') {
      if (id === 'tiger') { for (const [a, b, d, e] of [[214, -30, 160, -18], [218, 26, 160, 26], [206, 84, 150, 68], [14, -120, 6, -70], [60, -132, 40, -104]]) { c.lineWidth = 17; c.lineCap = 'round'; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2, (b + e) / 2 - 10, d, e); c.stroke(); } }
      else { c.lineWidth = 7; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(118, 82 + k * 14); c.lineTo(200, 74 + k * 26); c.stroke(); } }
      c.beginPath(); c.ellipse(0, 66, 26, 18, 0, 0, TAU); c.fill();
      if (id === 'bunny') { c.fillStyle = '#fff'; c.fillRect(1, 122, 15, 26); }
    }
    if (id === 'flowers') { shape(c, 'flower', 150, 82, 27); c.fillStyle = '#ffd84d'; shape(c, 'dot', 150, 82, 9); c.fillStyle = p.t; shape(c, 'flower', 186, 40, 16); shape(c, 'flower', 104, 102, 12); }
    if (id === 'snow') { shape(c, 'snow', 148, 82, 27); c.fillStyle = p.t; shape(c, 'snow', 184, 42, 15); }
    c.restore();
  }
}

/* ---------- hair ---------- */
function merge(geos) {
  const out = {position: [], normal: [], color: []}, idx = []; let base = 0;
  for (const g of geos) { for (const k in out) for (const v of g.attributes[k].array) out[k].push(v); for (const i of g.index.array) idx.push(i + base); base += g.attributes.position.count; g.dispose(); }
  const g = new T.BufferGeometry(); for (const k in out) g.setAttribute(k, new T.Float32BufferAttribute(out[k], 3)); g.setIndex(idx); return g;
}
function hairKit(P, c, t) {
  const geos = [], A = new T.Color(c), B = new T.Color(t), k0 = new T.Color();
  const paint = (g, f) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { f(i); a.set([k0.r, k0.g, k0.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(a, 3)); geos.push(g); return g; };
  let count = 0;
  const K = {
    // A thick strand that starts at the root color and ends in the tip color.
    lock(pts, w = .1, {thick = .55, tip = .12, root = .55, from = [0, 0, 0], ombre = 1, tone} = {}) {
      const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), nv = 18, nu = 10, F = [], o = new T.Vector3(...from), v = tone === undefined ? [0, -.09, .05, -.04][count++ % 4] : tone;
      for (let j = 0; j <= nv; j++) { const p = curve.getPoint(j / nv), tan = curve.getTangent(j / nv), out = p.clone().sub(o); out.y *= .3; out.addScaledVector(tan, -out.dot(tan)).normalize(); F.push([p, out, new T.Vector3().crossVectors(tan, out)]); }
      const g = sheet(nu, nv, (u, t2) => { const [p, n, b] = F[Math.round(t2 * nv)], r = w * (t2 < .3 ? lerp(root, 1, Math.sin(t2 / .3 * Math.PI / 2)) : lerp(1, tip, Math.pow((t2 - .3) / .7, 2.2))) * (t2 === 1 ? .2 : 1), a = u * TAU, x = Math.cos(a) * r, y = Math.sin(a) * r * thick; return [p.x + b.x * x + n.x * y, p.y + b.y * x + n.y * y, p.z + b.z * x + n.z * y]; }, true);
      return paint(g, i => { const s = Math.floor(i / (nu + 1)) / nv; k0.copy(A).lerp(B, clamp((s - .45) / .5, 0, 1) * ombre).multiplyScalar(1 + v); });
    },
    puff(x, y, z, r, tipped = 0, sx = 1, sy = 1, sz = 1) { const g = new T.SphereGeometry(r, 14, 10); g.scale(sx, sy, sz); g.translate(x, y, z); const v = [0, -.07, .05][count++ % 3]; return paint(g, () => k0.copy(A).lerp(B, tipped).multiplyScalar(1 + v)); },
    cap(r = 1.075, up = .045, back = -.05) { const g = headGeo(HEAD_R * r); g.translate(0, up, back); return paint(g, () => k0.copy(A).multiplyScalar(.93)); },
    // A cap that comes down round the sides and back but leaves the face open.
    done() { P.hairMesh = put(P.head, mesh(merge(geos), new T.MeshStandardMaterial({vertexColors: true, roughness: .5, side: T.DoubleSide}))); return P.hairMesh; },
  };
  // A point on the head. a: 0 back, half turn front; h: 0 top to 1 chin level.
  K.on = (a, h, r = 1.1) => { const q = h * Math.PI * .62; return [-Math.sin(a) * Math.sin(q) * HEAD_R * r, Math.cos(q) * HEAD_R * r * 1.05 + .02, -Math.cos(a) * Math.sin(q) * HEAD_R * r - .02]; };
  // Hair that falls all the way round the back.
  K.fall = (len, {n = 15, span = 3.9, w = .115, wave = 0, waves = 2, out = 1.12, flip = 0, ombre = 1, tip = .3, front = 0} = {}) => {
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - .5) * span, side = Math.abs(a) / (span / 2), L = len * (1 - side * (1 - (front || .92))), p = [K.on(a, .08, 1.04), K.on(a, .42, out), K.on(a, .72, out + .02)], e = p[2], steps = 5;
      for (let s = 1; s <= steps; s++) { const t = s / steps, sw = Math.sin(t * Math.PI * waves + i * 1.3) * wave, r = 1 + flip * t * t; p.push([e[0] * r + Math.cos(a) * sw, e[1] - L * t, e[2] * (e[2] < 0 ? 1 - .12 * t : 1) * r - Math.sin(a) * sw]); }
      K.lock(p, w, {ombre, tip, thick: .5});
    }
  };
  K.bangs = kind => {
    if (kind === 'full') for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8 - .5) * 1.9; K.lock([K.on(a, .02, 1.08), K.on(a, .3, 1.14), K.on(a, .52, 1.12), K.on(a, .64, 1.07)], .085, {tip: .5, ombre: 0, root: .7}); }
    if (kind === 'side') for (let i = 0; i < 8; i++) { const a = Math.PI + 1.25 - i * .3; K.lock([K.on(Math.PI + 1, .12, 1.1), K.on(lerp(Math.PI + .9, a, .55), .34, 1.15), K.on(a, .5 + i * .012, 1.13), K.on(a - .12, .62 + i * .022, 1.08)], .085, {tip: .25, ombre: 0}); }
    if (kind === 'curtain') for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = Math.PI + s * (.35 + i * .28); K.lock([K.on(Math.PI + s * .05, .08, 1.07), K.on(Math.PI + s * (.25 + i * .15), .32, 1.14), K.on(a, .52, 1.14), K.on(a + s * .22, .74 + i * .03, 1.13)], .08, {tip: .2, ombre: .3}); }
    if (kind === 'swept') for (let i = 0; i < 13; i++) { const a = Math.PI + (i / 12 - .5) * 3.4; K.lock([K.on(a, .5, 1.02), K.on(a, .36, 1.1), K.on(a, .12, 1.1), K.on(a + Math.PI, .16, 1.08)], .08, {tip: .6, ombre: 0, root: .5}); }
  };
  K.wrap = () => { for (let i = 0; i < 13; i++) { const a = (i / 12 - .5) * 4; K.lock([K.on(a, .05, 1.05), K.on(a, .4, 1.11), K.on(a, .75, 1.08), K.on(a * .92, .98, .92)], .1, {tip: .5, ombre: 0}); } };
  K.braid = (pts, r, beads) => { const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n = Math.round(curve.getLength() / (r * .95)); for (let i = 0; i <= n; i++) { const p = curve.getPoint(i / n), s = i % 2 ? 1 : -1, t = i / n; K.puff(p.x + s * r * .28, p.y, p.z, r * (1 - t * .3), clamp(t * 1.6 - .6, 0, 1), 1, .85, .9); } const e = curve.getPoint(1); if (beads) beads(e); };
  K.curls = (cx, cy, cz, R, n, r, tipped = .0, face) => { for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 2, q = Math.sqrt(1 - y * y), a = i * 2.39996; if (face && Math.sin(a) * q > .3 && y < .42 && Math.abs(Math.cos(a) * q) < .82) continue; K.puff(cx + Math.cos(a) * q * R, cy + y * R, cz + Math.sin(a) * q * R, r, i % 3 ? 0 : tipped); } };
  return K;
}
const HAIR = {
  long: ['Long and smooth', K => { K.cap(); K.bangs('side'); K.fall(.75); }],
  waves: ['Long waves', K => { K.cap(); K.bangs('curtain'); K.fall(.95, {wave: .05, waves: 3, w: .125}); }],
  bob: ['Bob', K => { K.cap(); K.bangs('full'); K.fall(.16, {n: 15, span: 4.1, w: .12, tip: .75, out: 1.16, front: 1.15}); }],
  curlybob: ['Curly bob', K => { K.cap(); for (let i = 0; i < 74; i++) { const a = (i * .618 % 1 - .5) * 4.2, h = .12 + i / 74 * .95; const p = K.on(a, h, 1.17 + (i % 3) * .03); K.puff(...p, .095, i > 48 ? .7 : 0); } for (let i = 0; i < 9; i++) K.puff(...K.on(Math.PI + (i / 8 - .5) * 1.9, .34 + (i % 2) * .06, 1.12), .075, .25); }],
  afro: ['Afro', K => { K.cap(); K.curls(0, .15, -.12, .4, 100, .125, .5, 1); }, .2, 1.25],
  puffs: ['Two puffs', K => { K.cap(1.05, .03, -.045); K.bangs('swept'); for (const s of [-1, 1]) K.curls(s * .36, .33, -.04, .15, 34, .085, .5); }],
  topPuff: ['High puff', K => { K.cap(1.05, .03, -.045); K.bangs('swept'); K.curls(0, .5, -.08, .19, 46, .095, .5); }, .02],
  boxbraids: ['Box braids', (K, P, m) => { K.cap(1.05); for (let i = 0; i < 19; i++) { const a = (i / 18 - .5) * 4.3, p = K.on(a, .72, 1.12); K.braid([K.on(a, .06, 1.03), K.on(a, .4, 1.09), p, [p[0] * 1.04, -.55, p[2] * .95], [p[0] * 1.06, -.86 - (i % 3) * .05, p[2] * .9]], .037, e => { for (const k of [0, 1]) put(P.head, ball(.034, k ? m : GOLD), e.x, e.y - .03 - k * .05, e.z); }); } for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8 - .5) * 2; K.braid([K.on(a, .42, 1.03), K.on(a, .2, 1.07), K.on(a, .02, 1.07)], .034); } }],
  braids: ['Two braids', (K, P, m) => { K.cap(); K.bangs('curtain'); K.wrap(); for (const s of [-1, 1]) K.braid([[s * .33, -.12, -.1], [s * .4, -.32, -.02], [s * .36, -.6, .14], [s * .33, -.88, .17]], .085, e => put(P.head, bow(m, .07), e.x, e.y - .02, e.z + .05)); }],
  onebraid: ['Side braid', (K, P, m) => { K.cap(); K.bangs('side'); K.wrap(); K.braid([[.2, -.2, -.25], [.36, -.34, -.05], [.36, -.6, .16], [.3, -1, .2]], .1, e => put(P.head, bow(m, .08), e.x, e.y, e.z + .06)); }],
  cornrows: ['Braided ponytail', (K, P) => { K.cap(1.035, .02, -.03); for (let i = 0; i < 11; i++) { const a = Math.PI + (i / 10 - .5) * 3.5; K.braid([K.on(a, .52, 1.02), K.on(a, .3, 1.06), [0, .4, -.1]], .034); } for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.4; K.braid([[0, .45, -.14], [Math.sin(a) * .2, .5, -.34], [Math.sin(a) * .26, 0, -.52], [Math.sin(a) * .3, -.75, -.48]], .038); } put(P.head, ring(.08, .03, GOLD), 0, .43, -.13, 1.1); }],
  twists: ['Short twists', K => { K.cap(1.05); for (let i = 0; i < 46; i++) { const a = i * 2.39996, h = .08 + (i / 46) * .78; if (Math.abs(((a % TAU) + TAU) % TAU - Math.PI) < 1.15 && h > .5) continue; const p = K.on(a, h, 1.02), q = K.on(a, h + .08, 1.38); K.lock([p, [lerp(p[0], q[0], .5), lerp(p[1], q[1], .5) + .04, lerp(p[2], q[2], .5)], [q[0], q[1] - .06, q[2]]], .052, {thick: 1, tip: .6, root: .9}); } }, .06, 1.1],
  pony: ['High ponytail', (K, P, m) => { K.cap(1.05, .03, -.045); K.bangs('swept'); for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.2, x = Math.sin(a); K.lock([[0, .42, -.14], [x * .16, .56, -.32], [x * .24, .2, -.52], [x * .2, -.25, -.5], [x * .1, -.6 - (i % 2) * .06, -.42]], .105, {from: [0, 0, -.4], tip: .2}); } put(P.head, ring(.075, .035, m), 0, .43, -.15, 1); }],
  lowpony: ['Low ponytail', (K, P, m) => { K.cap(); K.bangs('side'); K.wrap(); for (let i = 0; i < 6; i++) { const x = (i / 5 - .5); K.lock([[0, -.2, -.36], [x * .2, -.28, -.46], [x * .24, -.6, -.42], [x * .1, -.95, -.34]], .1, {from: [0, 0, -.3]}); } put(P.head, bow(m, .1), 0, -.2, -.44, 0, Math.PI); }],
  pigtails: ['Pigtails', (K, P, m) => { K.cap(1.055, .03, -.045); K.bangs('full'); K.wrap(); for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.cos(a) * .07, z = Math.sin(a) * .07; K.lock([[s * .36, .2, -.04], [s * .52 + x, .22, z - .02], [s * .56 + x * 1.5, -.1, z * 1.5], [s * .5 + x, -.45, z + .05]], .085, {from: [s * .5, 0, 0], tip: .2}); } put(P.head, ring(.06, .03, m), s * .4, .21, -.04, 0, Math.PI / 2); } }],
  curlypig: ['Curly pigtails', (K, P, m) => { K.cap(1.055, .03, -.045); K.bangs('swept'); for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12, q = t * 13 + i; pts.push([s * (.4 + Math.sin(Math.min(1, t * 2.5) * 1.57) * .12) + Math.cos(a) * .07 + Math.cos(q) * .045, .24 - t * .72, -.03 + Math.sin(a) * .07 + Math.sin(q) * .045]); } K.lock(pts, .05, {thick: 1, tip: .6, root: 1}); } put(P.head, bow(m, .1), s * .39, .27, .03, 0, s * .6); } }],
  buns: ['Space buns', (K, P, m) => { K.cap(1.055, .03, -.045); K.bangs('curtain'); K.wrap(); for (const s of [-1, 1]) { K.puff(s * .25, .4, -.06, .14); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; K.puff(s * .25 + Math.cos(a) * .09, .41 + (i % 2) * .05, -.06 + Math.sin(a) * .09, .075, .7); } put(P.head, ring(.12, .022, m), s * .235, .33, -.06, Math.PI / 2, s * -.4); } }, .02],
  topbun: ['Ballet bun', (K, P, m) => { K.cap(1.05, .03, -.045); K.bangs('swept'); K.puff(0, .5, -.08, .16, .0, 1.1, .85, 1.1); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; K.puff(Math.cos(a) * .11, .47, -.08 + Math.sin(a) * .11, .07, .7); } put(P.head, ring(.15, .024, m), 0, .41, -.08, Math.PI / 2); }, .02],
  pixie: ['Pixie', K => { K.cap(1.07); K.bangs('side'); for (let i = 0; i < 24; i++) { const a = (i / 23 - .5) * 4.3; K.lock([K.on(a, .1, 1.05), K.on(a, .45, 1.13), K.on(a, .74 + (i % 2) * .05, 1.12), K.on(a, .9 + (i % 3) * .03, 1.1)], .08, {tip: .1, ombre: .5}); } }],
  curlylong: ['Long curls', K => { K.cap(); for (let i = 0; i < 17; i++) { const a = (i / 16 - .5) * 4.1, b = K.on(a, .6, 1.17), pts = [K.on(a, .08, 1.04), K.on(a, .35, 1.14)]; for (let k = 0; k <= 11; k++) { const q = k * 1.35 + i, L = .85; pts.push([b[0] * 1.06 + Math.cos(q) * .055, b[1] - k / 11 * L, b[2] * 1.02 + Math.sin(q) * .055]); } K.lock(pts, .068, {thick: .9, tip: .5, root: 1}); } K.bangs('curtain'); }, 0, 1.03],
  mermaid: ['Super long', K => { K.cap(); K.bangs('side'); K.fall(1.75, {wave: .06, waves: 4, w: .14, n: 16, front: .75}); }],
  half: ['Half up', (K, P, m) => { K.cap(); K.bangs('curtain'); K.fall(.7, {wave: .03}); K.puff(0, .45, -.14, .13, .3, 1.1, .85, 1); put(P.head, bow(m, .13), 0, .36, -.32, -.6, Math.PI); }, .02],
  mohawk: ['Rock star', K => { K.cap(1.04, .02, -.03); for (let i = 0; i < 13; i++) { const q = 1.12 + i * .19, y = Math.sin(q), z = Math.cos(q); for (const s of [-1, 0, 1]) K.lock([[s * .06, y * .37 + .03, z * .35 - .03], [s * .07, y * .5 + .07, z * .45 - .03], [s * .05, y * .68 + .08, z * .55 - .05]], .06, {thick: .8, tip: .08, from: [0, 0, 0]}); } }],
  none: ['No hair', () => {}],
};
function addHair(P, h) { const d = HAIR[h.id]; if (!d || h.id === 'none') return; const K = hairKit(P, h.c, h.t); d[1](K, P, solid(h.t, 'shiny')); K.done(); P.hatUp = d[2] || 0; P.hatBig = d[3] || 1; }
