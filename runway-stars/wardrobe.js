// Every piece of clothing, every accessory and pet, plus the themes. Each maker gets
// (P, m, a, v): the skeleton, the main fabric, the trim fabric, and the saved choice {id, c, t, p, f}.
/* ---------- sewing helpers ---------- */
const chestZ = y => bodyR(y) * .76;
function sleeves(P, kind, m, a, o = .014) {
  P.arm.forEach((arm, i) => {
    const s = i ? 1 : -1, f = P.fore[i], u = (len, r0 = .07 + o, r1 = .054 + o) => put(arm, limb(r0, r1, len, m, false)), lo = p => put(f, turn(p, m, {zs: 1, nu: 24}));
    if (kind === 'cap') put(arm, ball(.092 + o, m, .95, .8, 1), 0, -.01, 0);
    if (kind === 'short') u(.17, .082 + o, .078 + o);
    if (kind === 'puff') { put(arm, ball(.15, m, .92, .82, 1), s * .02, -.05, 0); put(arm, ring(.075, .016, a), 0, -.155, 0, Math.PI / 2); }
    if (kind === 'long' || kind === 'wide') { u(.36); lo([[.04, .056 + o], [-.15, .05 + o], [-.35, (kind === 'wide' ? .062 : .04) + o]]); if (kind === 'long') put(f, ring(.04 + o, .011, a), 0, -.345, 0, Math.PI / 2); }
    if (kind === 'puffy') { u(.36, .1 + o, .1); lo([[.05, .098], [-.12, .115], [-.28, .1], [-.34, .048]]); put(arm, ball(.112, m), 0, -.36, 0); put(f, ring(.046, .017, a), 0, -.34, 0, Math.PI / 2); }
    if (kind === 'bell') { u(.36); put(f, turn([[.04, .056 + o], [-.12, .07], [-.24, .12], [-.35, .19]], m, {zs: 1, folds: 7, amp: .12})); }
    if (kind === 'fur') { put(arm, limb(.12, .1, .36, m, false)); lo([[.05, .1], [-.2, .098], [-.32, .1], [-.35, .05]]); put(arm, ball(.1, m), 0, -.36, 0); }
  });
  if (kind === 'off') put(P.hip, turn([[.63, .235], [.6, .29], [.5, .335]], a, {zs: .74, ze: .78, folds: 16, amp: .07}));
}
const straps = (P, m, r = .013) => { for (const s of [-1, 1]) put(P.hip, tube([[s * .115, .58, .168], [s * .135, .68, .125], [s * .14, .725, .01], [s * .135, .67, -.125], [s * .115, .57, -.172]], r, m)); };
function neckline(P, kind, m, a, o = .016, low = .2) {
  if (kind === 'strapless') { put(P.hip, hug(low, .6, o, m)); put(P.hip, hug(.585, .612, o + .006, a)); }
  if (kind === 'strappy') { put(P.hip, hug(low, .6, o, m)); straps(P, a); }
  if (kind === 'tank') { put(P.hip, hug(low, .665, o, m)); straps(P, m, .03); }
  if (kind === 'tee') { put(P.hip, hug(low, .725, o, m)); put(P.hip, hug(.715, .735, o + .006, a)); }
  if (kind === 'high') { put(P.hip, hug(low, .84, o, m)); put(P.hip, turn([[.79, .098], [.86, .098]], m, {zs: .95})); }
  if (kind === 'heart') { put(P.hip, hug(low, .6, o, m, {hem: (x, t) => t > .9 && Math.cos(x) < 0 ? Math.pow(Math.abs(Math.sin(x * 2)), 1.2) * .045 * Math.pow(-Math.cos(x), .5) : 0})); }
}
// A skirt from the waist down. len is measured from the hips.
function skirt(P, m, len, r, {folds = 0, amp = .06, curve = 1, top = .23, o = .018, hem, ze = .94, zEnd = 0, at = P.skirt} = {}) {
  const p = []; for (let i = 0; i <= 10; i++) { const t = i / 10, y = lerp(top, -len, t); p.push([y, Math.max(y > -.1 ? bodyR(y) + o : .238 + o, lerp(.176 + o, r, Math.pow(t, curve)))]); }
  if (len > .75) P.stride = Math.min(P.stride, clamp(r * 1.1, .3, .75));
  return put(at, turn(p, m, {ze, folds, amp, hem, nv: 20, zEnd}));
}
const band = (P, a, y = .215, h = .05, o = .026) => put(P.hip, hug(y - h / 2, y + h / 2, o, a));
const hemRing = (P, a, y, r, t = .016) => { const g = put(P.skirt, ring(r, t, a), 0, y, 0, Math.PI / 2); g.scale.y = .94; return g; };
function pants(P, m, a, {len = 2, hip = .02, knee = .02, hem = .02, cuff, joint = true} = {}) {
  put(P.hip, turn([[.235, .18], [.12, .232], [0, .262 + hip * .9], [-.07, .262 + hip], [-.15, .234 + hip]], m, {ze: .64, nv: 16}));
  P.leg.forEach((l, i) => {
    const k = .076 + knee, up = Math.min(1, len), rAt = lerp(.124 + hip, k, up);
    put(l, turn([[.1, .1], [.04, .135 + hip], [-.04, .142 + hip], [-.14, .13 + hip], [-.66 * up, rAt]], m, {zs: 1, nu: 26}));
    if (len > 1) { if (joint) put(P.shin[i], ball(k, m), 0, 0, 0); put(P.shin[i], turn([[.02, k], [-.2, lerp(k, .05 + hem, .35)], [-.64 * (len - 1), .05 + hem]], m, {zs: 1, nu: 26})); if (cuff) put(P.shin[i], ring(.052 + hem, .018, a), 0, -.64 * (len - 1), 0, Math.PI / 2); }
    else if (cuff) put(l, ring(rAt + .002, .016, a), 0, -.66 * up, 0, Math.PI / 2);
  });
}
const badge = (P, kind, a, r = .075, y = .45) => put(P.hip, cut(kind, r, a, .016), 0, y, chestZ(y) + .024, -.03);
const buttons = (P, a, n = 4, y0 = .62, y1 = .28, o = .02) => { for (let i = 0; i < n; i++) { const y = lerp(y0, y1, i / (n - 1)); put(P.hip, ball(.015, a, 1, 1, .5), 0, y, chestZ(y) + o); } };
function collar(P, a, r = .15) { for (const s of [-1, 1]) put(P.hip, ball(r * .62, a, 1.15, .24, .62), s * .078, .725, .072, .55, s * .5, s * -.42); }
function dress(o) {
  return (P, m, a, v) => {
    neckline(P, o.neck || 'tank', m, a); if (o.sl) sleeves(P, o.sl, o.slTrim ? a : m, a);
    if (o.under) skirt(P, a, o.len + .05, o.r * .97, {curve: o.curve, folds: 18, amp: .05, o: .012});
    if (o.len) skirt(P, m, o.len, o.r, o);
    if (o.band !== 0) band(P, a);
    if (o.more) o.more(P, m, a, v);
  };
}
const fluff = (parent, m, pts, r) => pts.forEach(p => put(parent, ball(r * (.85 + (p[0] * 7919 % 1 + 1) % 1 * .3), m), ...p));
const circle = (n, r, y, zs = 1) => Array.from({length: n}, (_, i) => [Math.sin(i / n * TAU) * r, y, Math.cos(i / n * TAU) * r * zs]);

/* ---------- tops ---------- */
const TOPS = {
  tee: ['T-shirt', (P, m, a) => { neckline(P, 'tee', m, a); sleeves(P, 'short', m, a); }],
  heartee: ['Heart tee', (P, m, a) => { neckline(P, 'tee', m, a); sleeves(P, 'short', m, a); badge(P, 'heart', a, .08); }],
  startee: ['Star tee', (P, m, a) => { neckline(P, 'tee', m, a); sleeves(P, 'short', m, a); badge(P, 'star', a, .1); }],
  tank: ['Tank top', (P, m, a) => neckline(P, 'tank', m, a)],
  strappy: ['Sun top', (P, m, a) => { neckline(P, 'strappy', m, a); put(P.hip, turn([[.61, .235], [.5, .262]], a, {folds: 16, amp: .06})); }],
  long: ['Long sleeves', (P, m, a) => { neckline(P, 'tee', m, a); sleeves(P, 'long', m, a); }],
  puff: ['Puff sleeves', (P, m, a) => { neckline(P, 'tank', m, a); sleeves(P, 'puff', m, a); put(P.hip, bow(a, .05), 0, .6, .19); }],
  off: ['Off the shoulder', (P, m, a) => { neckline(P, 'strapless', m, a); sleeves(P, 'off', m, a); }],
  sweater: ['Cozy sweater', (P, m, a) => { put(P.hip, hug(-.02, .73, .04, m)); put(P.hip, hug(-.05, .02, .046, a)); put(P.hip, ring(.1, .03, a), 0, .755, 0, Math.PI / 2); sleeves(P, 'puffy', m, a, .02); }],
  hoodie: ['Hoodie', (P, m, a) => { put(P.hip, hug(-.02, .73, .042, m)); put(P.hip, hug(-.05, .02, .048, a)); sleeves(P, 'long', m, a, .035); put(P.hip, ball(.17, m, 1.1, .75, .7), 0, .72, -.14); put(P.hip, ring(.12, .045, m), 0, .75, .0, Math.PI / 2 - .25); put(P.hip, box(.24, .13, .05, m, .03), 0, .16, .2); for (const s of [-1, 1]) put(P.hip, tube([[s * .05, .71, .15], [s * .055, .6, .205], [s * .05, .52, .205]], .009, a)); }],
  turtle: ['Turtleneck', (P, m, a) => { neckline(P, 'high', m, a); sleeves(P, 'long', m, a); }],
  shirt: ['Button shirt', (P, m, a) => { neckline(P, 'tee', m, m); sleeves(P, 'long', m, a); collar(P, a); buttons(P, a); }],
  sailor: ['Sailor top', (P, m, a) => { neckline(P, 'tee', m, a); sleeves(P, 'short', m, a); put(P.hip, turn([[.75, .1], [.68, .2], [.6, .25]], a, {side: 3.3})); collar(P, a, .17); put(P.hip, bow(a, .06), 0, .6, .2); }],
  sport: ['Team jersey', (P, m, a) => { put(P.hip, hug(-.04, .73, .034, m)); put(P.hip, hug(.7, .74, .04, a)); sleeves(P, 'short', m, a, .026); P.arm.forEach(x => put(x, ring(.103, .013, a), 0, -.17, 0, Math.PI / 2)); for (const y of [.52, .4]) put(P.hip, ring(.045, .016, a), 0, y, .208); }],
  ruffle: ['Ruffle top', (P, m, a) => { neckline(P, 'tank', m, a); for (let i = 0; i < 4; i++) { const y = .62 - i * .1; put(P.hip, turn([[y, bodyR(y) + .02], [y - .11, bodyR(y - .11) + .065]], i % 2 ? a : m, {folds: 14, amp: .07})); } }],
  bell: ['Bell sleeves', (P, m, a) => { neckline(P, 'tee', m, a); sleeves(P, 'bell', m, a); }],
  peplum: ['Party top', (P, m, a) => { neckline(P, 'heart', m, a); skirt(P, m, .02, .33, {folds: 14, amp: .07, at: P.hip}); band(P, a); }],
  jewel: ['Royal top', (P, m, a) => { neckline(P, 'heart', m, a); sleeves(P, 'puff', m, a); for (let i = 0; i < 4; i++) put(P.hip, ball(.024, solid(GOLD, 'metal')), 0, .56 - i * .08, chestZ(.56 - i * .08) + .02); for (const s of [-1, 1]) put(P.hip, tube([[s * .07, .55, .17], [s * .1, .4, .155], [s * .06, .24, .14]], .009, a)); }],
};
/* ---------- skirts and pants ---------- */
const BOTTOMS = {
  skater: ['Twirly skirt', (P, m, a) => { skirt(P, m, .28, .44, {folds: 12, amp: .07, curve: .9}); band(P, a); }],
  pleat: ['Pleated skirt', (P, m, a) => { skirt(P, m, .27, .38, {folds: 26, amp: .05, curve: .7}); band(P, a); hemRing(P, a, -.25, .378, .009); }],
  tutu: ['Tutu', (P, m, a) => { for (let i = 0; i < 4; i++) put(P.skirt, turn([[.17 - i * .035, .2], [.14 - i * .06, .42], [.09 - i * .085, .62 - i * .035]], i % 2 ? a : m, {folds: 22, amp: .05, ze: .95})); band(P, a, .2, .07); }],
  tiers: ['Ruffle skirt', (P, m, a) => { [[.23, .19, 0, .31], [.05, .26, -.17, .38], [-.12, .32, -.36, .45]].forEach(([y, r, z, q], i) => put(P.skirt, turn([[y, r], [z, q]], i % 2 ? a : m, {folds: 16, amp: .06, ze: .94}))); band(P, a); }],
  bubble: ['Bubble skirt', (P, m, a) => { put(P.skirt, turn([[.22, .19], [.12, .33], [-.02, .41], [-.17, .39], [-.25, .27], [-.25, .2]], m, {folds: 10, amp: .05, ze: .9})); band(P, a); put(P.hip, bow(a, .08), .1, .2, .2); }],
  midi: ['Swishy skirt', (P, m, a) => { skirt(P, m, .72, .48, {folds: 12, amp: .08}); band(P, a); }],
  maxi: ['Long skirt', (P, m, a) => { skirt(P, m, 1.3, .56, {folds: 11, amp: .08}); band(P, a); hemRing(P, a, -1.24, .55); }],
  ball: ['Ball skirt', (P, m, a) => { skirt(P, a, 1.4, .78, {curve: .55, folds: 18}); skirt(P, m, 1.22, .8, {curve: .5, folds: 9, amp: .06, hem: (x, t) => Math.pow(Math.abs(Math.cos(x * 4.5)), 2) * .12 * t}); band(P, a); }],
  jeans: ['Jeans', (P, m, a) => { pants(P, m, a, {hem: .028, cuff: 1}); band(P, a, .21, .035, .03); put(P.hip, box(.05, .04, .02, solid(GOLD, 'metal'), .008), 0, .21, .165); }],
  leggings: ['Leggings', (P, m, a) => pants(P, m, a, {hip: .004, knee: .007, hem: .007})],
  flares: ['Flares', (P, m, a) => { pants(P, m, a, {hip: .008, knee: .02, hem: .1}); band(P, a, .21, .04); }],
  wide: ['Wide pants', (P, m, a) => { pants(P, m, a, {hip: .025, knee: .07, hem: .115}); band(P, a, .21, .05); put(P.hip, bow(a, .05), 0, .2, .175); }],
  joggers: ['Joggers', (P, m, a) => { pants(P, m, a, {hip: .03, knee: .045, hem: .04, cuff: 1}); band(P, a, .21, .05); P.leg.forEach((l, i) => { const s = i ? 1 : -1; put(l, tube([[s * .15, -.02, 0], [s * .14, -.3, 0], [s * .122, -.64, 0]], .012, a)); }); }],
  genie: ['Genie pants', (P, m, a) => { pants(P, m, a, {hip: .07, knee: .13, hem: .015, cuff: 1}); band(P, a, .2, .08); fluff(P.hip, solid(GOLD, 'metal'), circle(16, .215, .15, .78), .022); }],
  shorts: ['Shorts', (P, m, a) => { pants(P, m, a, {len: .32, hip: .03, cuff: 1}); band(P, a, .21, .035); }],
  overalls: ['Overalls', (P, m, a) => { pants(P, m, a, {hip: .022, knee: .03, hem: .032, cuff: 1}); put(P.hip, hug(.2, .5, .03, m, {gap: 0})); put(P.hip, box(.2, .16, .03, m, .02), 0, .54, .175, -.05); for (const s of [-1, 1]) { put(P.hip, tube([[s * .08, .6, .19], [s * .12, .72, .1], [s * .1, .72, -.08], [s * .05, .48, -.185]], .018, m)); put(P.hip, ball(.022, solid(GOLD, 'metal'), 1, 1, .5), s * .08, .6, .2); } put(P.hip, cut('heart', .045, a, .015), 0, .53, .2); }],
  scooter: ['Bike shorts', (P, m, a) => pants(P, m, a, {len: .62, hip: .004, knee: .02, cuff: 0})],
  mermaid: ['Mermaid tail', (P, m, a) => mermaidTail(P, m, a)],
};
function mermaidTail(P, m, a) {
  put(P.skirt, turn([[.23, .19], [.05, .25], [-.15, .255], [-.55, .19], [-.95, .11], [-1.18, .075]], m, {ze: .9, nv: 24})); band(P, a, .2, .06);
  for (const s of [-1, 1]) { const f = put(P.skirt, cut('heart', .2, a, .03), s * .15, -1.27, .04, .35, 0, s * 2.35); f.scale.set(.85, 1.3, 1); }
  P.leg.forEach(l => { l.visible = false; }); P.tail = true; P.stride = .25;
}
/* ---------- dresses and all-in-ones ---------- */
const petals = (n, d) => (x, t) => -Math.abs(Math.cos(x * n / 2)) * d * t + d * t;
const DRESSES = {
  ballgown: ['Ball gown', dress({neck: 'heart', sl: 'off', len: 1.38, r: .82, curve: .5, folds: 14, more: (P, m, a) => put(P.hip, bow(a, .1), 0, .2, -.22)})],
  princess: ['Princess dress', dress({neck: 'tank', sl: 'puff', len: 1.24, r: .78, curve: .52, folds: 10, under: 1, hem: (x, t) => Math.abs(Math.cos(x * 5)) * .12 * t, more: (P, m, a) => { for (let i = 0; i < 10; i++) { const x = i / 10 * TAU + .314; put(P.skirt, bow(a, .045), Math.sin(x) * .77, -1.1, Math.cos(x) * .73, 0, x); } }})],
  twirl: ['Twirl dress', dress({neck: 'tank', len: .42, r: .52, folds: 12, curve: .8, more: (P, m, a) => hemRing(P, a, -.4, .515, .013)})],
  tutu: ['Tutu dress', dress({neck: 'strappy', len: 0, more: (P, m, a) => { BOTTOMS.tutu[1](P, m, a); put(P.hip, flower(a, .06), .1, .5, .19); }})],
  sun: ['Sundress', dress({neck: 'strappy', len: .55, r: .46, folds: 10, more: (P, m, a) => { put(P.hip, turn([[.61, .238], [.49, .27]], a, {folds: 15, amp: .06})); }})],
  maxi: ['Garden dress', dress({neck: 'strappy', len: 1.3, r: .55, folds: 11, amp: .08, more: (P, m, a) => hemRing(P, a, -1.25, .545)})],
  gown: ['Movie star gown', dress({neck: 'heart', len: 0, more: (P, m, a) => { P.stride = .4; put(P.skirt, turn([[.23, .19], [.05, .25], [-.15, .258], [-.6, .225], [-.85, .25], [-1.12, .42], [-1.4, .62]], m, {ze: .95, folds: 12, amp: .07, nv: 26, zEnd: -.06})); }})],
  tiers: ['Ruffle dress', dress({neck: 'strapless', len: 0, more: (P, m, a) => { P.stride = .6; for (let i = 0; i < 5; i++) put(P.skirt, turn([[.24 - i * .3, .19 + i * .085], [-.1 - i * .31, .33 + i * .09]], i % 2 ? a : m, {folds: 16, amp: .06, ze: .94})); }})],
  shift: ['Mod dress', dress({neck: 'tee', sl: 'short', len: .34, r: .33, curve: .8, band: 0, more: (P, m, a) => { put(P.hip, hug(.05, .13, .03, a)); buttons(P, a, 3, .62, .44); }})],
  sweater: ['Sweater dress', (P, m, a) => { put(P.hip, hug(.1, .73, .04, m)); skirt(P, m, .36, .31, {top: .24, o: .04, curve: .6}); put(P.skirt, turn([[-.33, .312], [-.39, .306]], a, {zs: .94})); put(P.hip, ring(.1, .035, a), 0, .76, 0, Math.PI / 2); sleeves(P, 'puffy', m, a, .02); }],
  bell: ['Groovy dress', dress({neck: 'tee', sl: 'bell', len: .4, r: .42, folds: 8, more: (P, m, a) => put(P.hip, flower(a, .08), 0, .45, .19)})],
  hilow: ['High-low gown', dress({neck: 'heart', len: .85, r: .66, folds: 12, curve: .7, hem: (x, t) => (-Math.cos(x) * .42 - .05) * t * t, under: 0})],
  star: ['Starlight gown', dress({neck: 'strapless', len: 1.38, r: .7, curve: .75, folds: 9, more: (P, m, a) => { for (let i = 0; i < 26; i++) { const x = i * 2.4, y = -.25 - i / 26 * 1.05, r = lerp(.4, .7, i / 26); put(P.skirt, cut('star', .05, a, .012), Math.sin(x) * r, y, Math.cos(x) * r * .94, 0, x); } }})],
  fairy: ['Petal dress', dress({neck: 'heart', len: 0, more: (P, m, a) => { skirt(P, a, .5, .5, {curve: .7, hem: petals(9, .2)}); skirt(P, m, .3, .46, {curve: .7, o: .026, hem: petals(8, .2)}); straps(P, a); put(P.hip, flower(a, .06), 0, .22, .18); }})],
  cake: ['Cupcake dress', dress({neck: 'strapless', len: 0, more: (P, m, a) => { P.stride = .6; [[.2, .36, .06], [.0, .5, -.2], [-.26, .6, -.46]].forEach(([y, r, z], i) => { put(P.skirt, turn([[y, i ? r * .8 : .19], [y - .04, r], [z - .02, r]], i % 2 ? a : m, {ze: .95})); fluff(P.skirt, solid('#fffaf2'), circle(14 + i * 5, r, z, .95), .042); }); put(P.hip, ball(.04, '#e8283f'), 0, .6, .19); }})],
  school: ['Pinafore', dress({neck: 'tank', len: .4, r: .42, folds: 20, amp: .05, more: (P, m, a) => { sleeves(P, 'short', a, a, .008); put(P.hip, hug(.6, .735, .012, a)); collar(P, a); }})],
  jumpsuit: ['Jumpsuit', (P, m, a) => { neckline(P, 'tank', m, a); pants(P, m, a, {hip: .02, knee: .05, hem: .09}); band(P, a); }],
  romper: ['Playsuit', (P, m, a) => { neckline(P, 'strappy', m, a); pants(P, m, a, {len: .34, hip: .045}); band(P, a); put(P.hip, bow(a, .06), 0, .22, .18); }],
  pajamas: ['Bunny onesie', (P, m, a) => { put(P.hip, hug(-.13, .73, .04, m)); sleeves(P, 'puffy', m, a, .02); pants(P, m, a, {hip: .05, knee: .07, hem: .06, cuff: 1}); put(P.hip, ball(.15, a, 1, 1.1, .35), 0, .36, .16); put(P.hip, ball(.09, solid('#fff')), 0, .05, -.24); put(P.hip, ring(.12, .05, a), 0, .755, 0, Math.PI / 2); }],
  space: ['Space suit', (P, m, a) => { put(P.hip, hug(-.13, .74, .05, m)); sleeves(P, 'puffy', m, a, .03); pants(P, m, a, {hip: .05, knee: .07, hem: .06, cuff: 1}); put(P.hip, ring(.15, .035, solid(SILVER, 'metal')), 0, .77, 0, Math.PI / 2); put(P.hip, box(.2, .13, .05, a, .02), 0, .43, .215); ['#e8283f', '#ffe14d', '#4fc45f'].forEach((c, i) => put(P.hip, ball(.02, c), -.055 + i * .055, .44, .245)); band(P, solid(SILVER, 'metal'), .2, .05, .06); }],
  hero: ['Hero suit', (P, m, a) => { neckline(P, 'high', m, m, .01); sleeves(P, 'long', m, a, .006); pants(P, m, a, {hip: .004, knee: .006, hem: .006}); skirt(P, a, .2, .36, {folds: 12, amp: .06, curve: .8}); band(P, solid(GOLD, 'metal'), .19, .06, .026); badge(P, 'star', a, .1); }],
  mermaid: ['Mermaid', (P, m, a) => { neckline(P, 'heart', a, a, .016); put(P.hip, cut('flower', .05, solid('#fff', 'shiny'), .015), 0, .5, .19); straps(P, a); mermaidTail(P, m, a); fluff(P.hip, solid('#fff', 'shiny'), circle(14, .195, .25, .8), .018); }],
};
/* ---------- jackets ---------- */
function coat(P, m, a, {low = .0, o = .045, gap = .95, sl = 'long', flare} = {}) {
  put(P.hip, hug(flare ? .22 : low, .73, o, m, {gap}));
  if (flare) { const p = []; for (let i = 0; i <= 8; i++) { const t = i / 8, y = lerp(.23, -flare[0], t); p.push([y, Math.max(bodyR(Math.max(y, 0)) + o, lerp(.18 + o, flare[1], t))]); } put(P.skirt, turn(p, m, {gap: gap * .8, ze: .92})); P.stride = Math.min(P.stride, .75); }
  if (sl) sleeves(P, sl, m, a, .03);
}
const lapels = (P, a) => { for (const s of [-1, 1]) put(P.hip, tube([[s * .06, .78, -.05], [s * .125, .73, .1], [s * .115, .58, .195], [s * .1, .42, .19]], .024, a)); };
const COATS = {
  denim: ['Jean jacket', (P, m, a) => { coat(P, m, a, {low: .12}); lapels(P, m); put(P.hip, hug(.1, .16, .052, a, {gap: .95})); for (const s of [-1, 1]) put(P.hip, box(.07, .06, .015, a, .01), s * .165, .52, .165, 0, s * .6); }],
  blazer: ['Blazer', (P, m, a) => { coat(P, m, a, {low: -.08, gap: .7}); lapels(P, a); for (const y of [.3, .2]) put(P.hip, ball(.018, solid(GOLD, 'metal')), .1, y, .185); }],
  long: ['Long coat', (P, m, a) => { coat(P, m, a, {flare: [.75, .42]}); lapels(P, a); band(P, a, .2, .05, .052); }],
  puffer: ['Puffy jacket', (P, m, a) => { for (let i = 0; i < 5; i++) { const y = .06 + i * .145; put(P.hip, turn([[y - .075, bodyR(y) + .03], [y, bodyR(y) + .09], [y + .075, bodyR(Math.min(.62, y)) + .03]], m, {gap: .7})); } P.arm.forEach((r, k) => { for (let i = 0; i < 3; i++) put(r, ball(.115 - i * .006, m, 1, .72, 1), 0, -.02 - i * .13, 0); for (let i = 0; i < 3; i++) put(P.fore[k], ball(.098 - i * .008, m, 1, .72, 1), 0, -.02 - i * .12, 0); }); put(P.hip, ring(.13, .05, a), 0, .76, 0, Math.PI / 2); }],
  cardigan: ['Cardigan', (P, m, a) => { coat(P, m, a, {low: -.04, gap: .6, sl: 'puffy'}); for (let i = 0; i < 4; i++) put(P.hip, ball(.02, a), .085, .52 - i * .13, chestZ(.52 - i * .13) + .045); }],
  fluffy: ['Fluffy coat', (P, m, a) => { coat(P, m, a, {flare: [.22, .36], sl: 'fur'}); for (let r = 0; r < 6; r++) { const y = .66 - r * .155, q = (y > .2 ? bodyR(y) : .27 + r * .008) + .04; for (let i = 0; i < 15; i++) { const x = .5 + i / 14 * (TAU - 1); put(P.hip, ball(.062, m), Math.sin(x) * q, y + (i % 2) * .05, Math.cos(x) * q * .8); } } fluff(P.hip, a, circle(12, .15, .77), .06); P.arm.forEach((r, k) => { for (let j = 0; j < 9; j++) { const x = j * 2.4; put(j < 5 ? r : P.fore[k], ball(.06, m), Math.sin(x) * .07, j < 5 ? -.04 - j * .075 : -.05 - (j - 5) * .08, Math.cos(x) * .07); } }); }],
  bolero: ['Party shrug', (P, m, a) => { coat(P, m, a, {low: .42, gap: 1.1, sl: 'wide'}); put(P.hip, bow(a, .06), 0, .6, .22); }],
  vest: ['Vest', (P, m, a) => { put(P.hip, hug(.08, .69, .04, m, {gap: .9})); for (const s of [-1, 1]) put(P.hip, tube([[s * .1, .66, .17], [s * .11, .4, .19], [s * .1, .1, .21]], .017, a)); }],
  rain: ['Raincoat', (P, m, a) => { coat(P, m, a, {flare: [.42, .42], gap: .18}); put(P.hip, ball(.18, m, 1.1, .75, .7), 0, .74, -.14); put(P.hip, ring(.125, .04, m), 0, .76, 0, Math.PI / 2 - .2); for (let i = 0; i < 4; i++) put(P.hip, ball(.024, a, 1, 1, .5), 0, .56 - i * .15, chestZ(Math.max(.2, .56 - i * .15)) + .05 + (i > 2 ? .03 : 0)); }],
  cape: ['Hero cape', (P, m, a) => { const c = group(P.hip, 0, .72, -.06); put(c, turn([[.02, .2], [-.1, .27], [-.5, .33], [-1.1, .5]], m, {side: 2.7, folds: 7, amp: .07, zEnd: -.12})); P.tick.push((t, w) => { c.rotation.x = .06 + w * .16 + Math.sin(t * 3) * .02; }); for (const s of [-1, 1]) put(P.hip, ball(.035, solid(GOLD, 'metal')), s * .15, .7, .1); put(P.hip, tube([[-.15, .7, .1], [0, .655, .19], [.15, .7, .1]], .014, a)); }],
  royal: ['Royal robe', (P, m, a) => { const c = group(P.hip, 0, .72, -.05); put(c, turn([[.02, .2], [-.12, .29], [-.6, .4], [-1.36, .66]], m, {side: 3.4, folds: 8, amp: .06, zEnd: -.25})); fluff(c, a, Array.from({length: 17}, (_, i) => { const x = (i / 16 - .5) * 3.3; return [-Math.sin(x) * .68, -1.33, -Math.cos(x) * .5 - .25]; }), .075); fluff(P.hip, a, circle(15, .205, .7, .85), .06); P.stride = .7; }],
  hood: ['Magic cloak', (P, m, a) => { const c = group(P.hip, 0, .74, -.03); put(c, turn([[.0, .15], [-.1, .29], [-.5, .37], [-1.05, .52]], m, {gap: 1.1, folds: 9, amp: .06})); put(P.head, turn([[.47, .02], [.42, .24], [.2, .43], [-.1, .45], [-.38, .27]], m, {gap: 2.1, zs: 1.02, z: -.04, smooth: 1, nv: 24})); put(P.hip, bow(a, .07), 0, .69, .19); }],
};
/* ---------- socks ---------- */
const sock = (P, m, a, h, o = .012, top = 1) => P.shin.forEach((k, i) => { const y0 = Math.min(0, -.62 + h), r = y => lerp(.046, .077, clamp(1 + y / .62, 0, 1)) + o; put(k, turn([[y0, r(y0)], [lerp(y0, -.62, .5), r(lerp(y0, -.62, .5))], [-.62, r(-.62)]], m, {zs: 1})); put(P.foot[i], ball(.07, m, .82, .7, 1.55), 0, -.052, .05); if (h > .62) { put(P.leg[i], turn([[-.66 + h - .62, .076 + o + (h - .62) * .075], [-.67, .079 + o]], m, {zs: 1})); put(k, ball(.079 + o, m)); if (top) put(P.leg[i], ring(.08 + o + (h - .62) * .075, .012, a), 0, -.66 + h - .62, 0, Math.PI / 2); } else if (top) put(k, ring(r(y0), .013, a), 0, y0, 0, Math.PI / 2); });
const SOCKS = {
  ankle: ['Ankle socks', (P, m, a) => sock(P, m, a, .13)],
  frill: ['Frilly socks', (P, m, a) => { sock(P, m, a, .15, .012, 0); P.shin.forEach(k => put(k, turn([[-.46, .06], [-.52, .1]], a, {zs: 1, folds: 9, amp: .15}))); }],
  knee: ['Knee socks', (P, m, a) => sock(P, m, a, .57)],
  high: ['Long socks', (P, m, a) => sock(P, m, a, .92)],
  tights: ['Tights', (P, m, a) => { sock(P, m, a, 1.2, .005, 0); put(P.hip, hug(-.135, .2, .009, m)); P.leg.forEach(l => put(l, turn([[.04, .13], [-.1, .13], [-.3, .11]], m, {zs: 1}))); }],
  warmers: ['Leg warmers', (P, m, a) => P.shin.forEach(k => { for (let i = 0; i < 6; i++) put(k, ring(.078 - i * .002, .032, i % 2 ? a : m), 0, -.2 - i * .06, 0, Math.PI / 2); })],
  bow: ['Bow socks', (P, m, a) => { sock(P, m, a, .57); P.shin.forEach((k, i) => put(k, bow(a, .045), i ? .06 : -.06, -.08, .075)); }],
  odd: ['Odd socks', (P, m, a) => { const Q = i => ({shin: [P.shin[i]], foot: [P.foot[i]], leg: [P.leg[i]]}); sock(Q(0), m, a, .57); sock(Q(1), a, m, .3); }],
};
/* ---------- shoes ---------- */
const shoe = (make, lift = .02, keep) => (P, m, a) => { P.lift = Math.max(P.lift, lift); if (P.bare && !keep) P.bare.forEach(b => { b.visible = false; }); P.foot.forEach((f, i) => make(f, m, a, i ? 1 : -1, P.shin[i])); };
const upper = (f, m, y = -.045) => put(f, ball(.08, m, .88, .82, 1.62), 0, y, .045);
const sole = (f, m, h = .035, y = -.1, w = .15) => { const s = put(f, cyl(.5, .5, h, m, 28), 0, y - .002, .045); s.scale.set(w, 1, .275); return s; };
const shaft = (k, m, h, o = .02, top = 0) => put(k, turn([[-.6 + h, lerp(.055, .078, clamp(h / .6, 0, 1)) + o + top], [-.6 + h * .5, .062 + o], [-.6, .053 + o], [-.68, .06 + o]], m, {zs: 1}));
const heel = (make, h = .12) => shoe((f, m, a, s, k) => { const g = group(f, 0, .0, 0, .5); put(g, ball(.074, m, .84, .55, 1.65), 0, -.062, .06); make(g, m, a, s, k, f); put(f, cyl(.02, .013, h + .06, a), 0, -.1 - h / 2 + .02, -.058); }, h, true);
const SHOES = {
  sneaker: ['Sneakers', shoe((f, m, a) => { upper(f, m); sole(f, solid('#fff')); put(f, ball(.055, a, .9, .7, .9), 0, -.055, .125); for (const z of [.03, .06, .09]) put(f, box(.07, .012, .012, solid('#fff'), .005), 0, .018 - (z - .03) * .45, z, .45); })],
  hightop: ['High tops', shoe((f, m, a, s, k) => { upper(f, m); shaft(k, m, .17, .016); sole(f, solid('#fff')); put(f, ball(.05, solid('#fff'), 1, .75, .9), 0, -.06, .128); put(f, cut('star', .035, a, .01), s * .076, .04, 0, 0, s * 1.57); })],
  flats: ['Bow flats', shoe((f, m, a) => { put(f, ball(.078, m, .88, .62, 1.62), 0, -.062, .045); put(f, bow(a, .03), 0, -.018, .115, -.6); sole(f, a, .014, -.102, .125); }, .01)],
  ballet: ['Ballet slippers', shoe((f, m, a, s, k) => { put(f, ball(.076, m, .84, .66, 1.68), 0, -.058, .045); for (let i = 0; i < 4; i++) put(k, ring(.062 + i * .004, .008, a), 0, -.58 + i * .07, 0, Math.PI / 2 + (i % 2 ? .35 : -.35)); put(k, bow(a, .03), 0, -.34, .075); }, .01)],
  heels: ['Party heels', heel((g, m, a) => put(g, bow(a, .032), 0, -.02, .11, -.7))],
  glass: ['Glass slippers', heel((g, m, a) => put(g, cut('heart', .035, a, .015), 0, -.015, .12, -.9))],
  strap: ['Strappy heels', heel((g, m, a, s, k) => { for (const y of [-.58, -.52]) put(k, ring(.057, .01, m), 0, y, 0, Math.PI / 2); put(k, ball(.016, a), s * .055, -.55, .02); })],
  platform: ['Platforms', shoe((f, m, a, s, k) => { upper(f, m); sole(f, a, .15, -.17, .16); put(k, ring(.06, .015, m), 0, -.6, 0, Math.PI / 2); }, .14)],
  boots: ['Ankle boots', shoe((f, m, a, s, k) => { upper(f, m); shaft(k, m, .2, .02); sole(f, a, .05, -.105); put(k, ring(.08, .017, a), 0, -.4, 0, Math.PI / 2); }, .03)],
  tall: ['Tall boots', shoe((f, m, a, s, k) => { upper(f, m); shaft(k, m, .54, .02, .008); sole(f, a, .05, -.105); put(k, ring(.103, .015, a), 0, -.06, 0, Math.PI / 2); }, .03)],
  cowgirl: ['Cowgirl boots', shoe((f, m, a, s, k) => { put(f, ball(.076, m, .84, .8, 1.8), 0, -.045, .06); put(k, turn([[-.24, .12], [-.42, .085], [-.6, .075], [-.68, .08]], m, {zs: 1, hem: null})); sole(f, a, .03, -.1, .125); put(f, box(.09, .06, .07, a, .015), 0, -.1, -.05); put(k, cut('star', .05, a, .012), s * .1, -.38, 0, 0, s * 1.57); }, .03)],
  rain: ['Rain boots', shoe((f, m, a, s, k) => { put(f, ball(.09, m, .9, .8, 1.5), 0, -.045, .045); put(k, turn([[-.22, .11], [-.4, .098], [-.6, .09], [-.68, .09]], m, {zs: 1})); sole(f, a, .045, -.1, .165); put(k, ring(.11, .014, a), 0, -.22, 0, Math.PI / 2); }, .02)],
  sandals: ['Sandals', shoe((f, m, a, s, k) => { sole(f, a, .03, -.1, .13); for (const z of [.02, .1]) put(f, ring(.058, .014, m, Math.PI), 0, -.085, z); put(k, ring(.055, .012, m), 0, -.62, 0, Math.PI / 2); put(f, flower(m, .035), 0, -.02, .11, -.9); }, .02, true)],
  skates: ['Roller skates', shoe((f, m, a, s, k) => { upper(f, m); shaft(k, m, .22, .02); sole(f, solid('#fff'), .03); for (const z of [-.05, .14]) for (const x of [-.055, .055]) put(f, cyl(.036, .036, .035, a), x, -.155, z, 0, 0, Math.PI / 2); for (let i = 0; i < 3; i++) put(k, box(.06, .01, .01, solid('#fff'), .004), 0, -.6 + i * .05, .08); }, .1)],
  bunny: ['Bunny slippers', shoe((f, m, a) => { put(f, ball(.1, m, .95, .75, 1.35), 0, -.04, .06); for (const s of [-1, 1]) { put(f, ball(.032, m, .8, 2.6, .5), s * .035, .085, .09, -.25, 0, s * -.2); put(f, ball(.012, '#25212e'), s * .035, .015, .175); } put(f, ball(.016, a), 0, -.015, .197); }, .01)],
  winged: ['Winged shoes', shoe((f, m, a, s) => { upper(f, m); sole(f, solid('#fff')); const w = put(f, cut('wing', .1, a, .012), s * .07, .0, -.02, 0, Math.PI / 2 * 1.1, .3); w.scale.x = 1; }, .02)],
};
/* ---------- things for the head ---------- */
const brim = (r, y, m, t = .03) => { const g = cyl(r, r, t, m, 40); g.position.y = y; return g; };
const ears = (P, h, make) => { for (const s of [-1, 1]) { const e = group(h, s * .19, .4, .02, 0, 0, -s * .28); make(e, s); } };
const hoop = (h, m, r = .02) => put(h, ring(.415, r, m, Math.PI), 0, .035, -.03);
const HATS = {
  tiara: ['Tiara', (P, m, a, v, h) => { const g = group(h, 0, .27, -.02, -.25); put(g, ring(.36, .017, m), 0, 0, 0, Math.PI / 2); for (let i = -3; i <= 3; i++) { const x = i * .24, H = .17 - Math.abs(i) * .034; put(g, cone(.05, H, m, 4), Math.sin(x) * .36, H / 2, Math.cos(x) * .36, 0, x); put(g, ball(.026, a), Math.sin(x) * .37, H + .015, Math.cos(x) * .37); } put(g, cut('heart', .045, a, .025), 0, .05, .385); }],
  crown: ['Crown', (P, m, a, v, h) => { const g = group(h, 0, .36, -.03); put(g, turn([[-.02, .27], [.1, .285]], m, {zs: 1})); for (let i = 0; i < 8; i++) { const x = i / 8 * TAU; put(g, cone(.085, .17, m, 4), Math.sin(x) * .275, .17, Math.cos(x) * .275, 0, x); put(g, ball(.03, a), Math.sin(x) * .275, .265, Math.cos(x) * .275); put(g, ball(.026, a), Math.sin(x + .39) * .288, .045, Math.cos(x + .39) * .288); } put(g, ball(.24, solid('#b3123f'), 1, .55, 1), 0, .06, 0); }],
  bow: ['Big bow', (P, m, a, v, h) => put(h, bow(m, .17), .14, .47, .06, -.1, .2, -.3)],
  band: ['Hairband', (P, m, a, v, h) => { hoop(h, m, .032); for (let i = 0; i < 7; i++) { const x = .55 + i * .34; put(h, ball(.024, a), Math.cos(x) * .43, .035 + Math.sin(x) * .43, 0); } }],
  flowers: ['Flower crown', (P, m, a, v, h) => { const g = group(h, 0, .25, -.02, -.18); put(g, ring(.39, .022, solid('#2fa84f')), 0, 0, 0, Math.PI / 2); for (let i = 0; i < 13; i++) { const x = i / 13 * TAU; put(g, flower(i % 2 ? a : m, i % 2 ? .07 : .1), Math.sin(x) * .41, .02, Math.cos(x) * .41, 0, x); } }],
  cat: ['Kitty ears', (P, m, a, v, h) => { hoop(h, m); ears(P, h, e => { put(e, cone(.12, .22, m, 4), 0, .1, 0, 0, Math.PI / 4).scale.z = .5; put(e, cone(.075, .15, a, 4), 0, .08, .035, 0, Math.PI / 4).scale.z = .5; }); }],
  bunny: ['Bunny ears', (P, m, a, v, h) => { hoop(h, m); ears(P, h, (e, s) => { put(e, ball(.085, m, 1, 2.9, .5), -s * .04, .23, 0); put(e, ball(.05, a, 1, 3.4, .4), -s * .04, .22, .03); }); }],
  bear: ['Bear ears', (P, m, a, v, h) => { hoop(h, m); ears(P, h, e => { put(e, ball(.12, m, 1, 1, .5), 0, .07, 0); put(e, ball(.07, a, 1, 1, .5), 0, .07, .04); }); }],
  unicorn: ['Unicorn horn', (P, m, a, v, h) => { hoop(h, m); const g = group(h, 0, .42, .14, .3); for (let i = 0; i < 8; i++) put(g, ring(.075 - i * .0085, .022, i % 2 ? a : m), 0, i * .042, 0, Math.PI / 2 + .1); put(g, cone(.075, .36, m), 0, .16, 0); ears(P, h, e => put(e, cone(.07, .17, m), 0, .06, 0).scale.z = .5); }],
  reindeer: ['Reindeer', (P, m, a, v, h) => { hoop(h, a); for (const s of [-1, 1]) { put(h, tube([[s * .15, .42, 0], [s * .22, .6, 0], [s * .34, .72, .0], [s * .34, .86, .02]], .026, m)); put(h, tube([[s * .22, .6, 0], [s * .16, .7, .02], [s * .17, .78, .02]], .022, m)); put(h, tube([[s * .3, .69, 0], [s * .44, .72, .02]], .02, m)); put(h, ball(.09, m, 1.4, .6, .4), s * .35, .37, 0, 0, 0, s * -.4); } put(h, bow(a, .07), 0, .46, .02); }],
  santa: ['Santa hat', (P, m, a, v, h) => { const g = group(h, 0, .3, -.05, -.15); put(g, tube([[0, .0, 0], [.02, .25, -.02], [.18, .38, -.03], [.36, .24, .0]], .1, m)); put(g, cone(.36, .42, m), 0, .16, 0, 0, 0, -.12); fluff(g, a, circle(18, .35, 0), .072); put(g, ball(.095, a), .4, .19, 0); }],
  beanie: ['Beanie', (P, m, a, v, h) => { put(h, turn([[.55, .02], [.52, .2], [.42, .33], [.24, .42], [.2, .425]], m, {zs: 1, z: -.03, zEnd: -.03, folds: 24, amp: .02})); put(h, ring(.41, .05, a), 0, .2, -.03, Math.PI / 2 + .08); fluff(h, a, circle(6, .05, .58), .07); }],
  cap: ['Cap', (P, m, a, v, h) => { put(h, turn([[.53, .02], [.5, .2], [.38, .36], [.2, .425]], m, {zs: 1, z: -.03, zEnd: -.03})); const b = put(h, cyl(.27, .27, .03, a), 0, .2, .4, .18); b.scale.z = .95; put(h, ball(.03, a), 0, .53, -.03); put(h, cut('star', .08, a, .02), 0, .36, .335, -.5); }],
  sunhat: ['Sun hat', (P, m, a, v, h) => { const g = group(h, 0, .24, -.04, -.12); put(g, turn([[.32, .02], [.3, .2], [.18, .33], [.0, .4], [-.03, .62], [-.09, .8]], m, {zs: 1, nv: 20})); put(g, ring(.385, .03, a), 0, .05, 0, Math.PI / 2); put(g, bow(a, .1), .28, .06, .28, 0, .8); }],
  beret: ['Beret', (P, m, a, v, h) => { put(h, ball(.4, m, 1.08, .42, 1.05), .08, .42, -.05, -.12, 0, -.22); put(h, cyl(.012, .016, .08, a), .12, .61, -.05); put(h, ring(.37, .025, a), .02, .3, -.03, Math.PI / 2 - .1, .1); }],
  cowgirl: ['Cowgirl hat', (P, m, a, v, h) => { const g = group(h, 0, .3, -.04, -.12); put(g, turn([[.3, .02], [.33, .16], [.27, .25], [.0, .35], [-.02, .62]], m, {zs: .9, nv: 20, hem: (x, t) => t > .8 ? Math.pow(Math.abs(Math.sin(x)), 2) * .22 * (t - .8) * 5 : 0})); put(g, ring(.345, .026, a), 0, .04, 0, Math.PI / 2).scale.y = .9; put(g, cut('star', .06, solid(GOLD, 'metal'), .02), 0, .07, .33); }],
  witch: ['Witch hat', (P, m, a, v, h) => { const g = group(h, 0, .3, -.04, -.1); put(g, brim(.68, 0, m, .025)); put(g, turn([[.85, .015], [.62, .1], [.55, .15], [.0, .36]], m, {zs: 1, z: -.12, zEnd: 0})); put(g, ring(.355, .035, a), 0, .05, 0, Math.PI / 2); put(g, cut('star', .08, solid(GOLD, 'metal'), .02), 0, .09, .37); }],
  party: ['Party hat', (P, m, a, v, h) => { put(h, cone(.21, .5, m), 0, .64, -.02); fluff(h, a, circle(10, .2, .41), .045); fluff(h, a, circle(5, .035, .89), .045); }],
  tophat: ['Top hat', (P, m, a, v, h) => { const g = group(h, .1, .4, -.02, -.05, 0, -.2); put(g, brim(.36, 0, m)); put(g, cyl(.25, .22, .34, m), 0, .18, 0); put(g, cyl(.228, .226, .07, a), 0, .05, 0); put(g, flower(a, .07), .1, .06, .23, 0, .3); }],
  phones: ['Headphones', (P, m, a, v, h) => { put(h, ring(.43, .032, m, Math.PI), 0, .03, 0); for (const s of [-1, 1]) { put(h, cyl(.13, .13, .09, m), s * .43, -.0, 0, 0, 0, Math.PI / 2); put(h, cut('heart', .07, a, .03), s * .485, 0, 0, 0, Math.PI / 2); } }],
  halo: ['Halo', (P, m, a, v, h) => { const r = put(h, ring(.25, .03, solid(v.c, 'metal', {emissive: v.c, emissiveIntensity: .35})), 0, .68, -.04, Math.PI / 2 - .12); P.tick.push(t => { r.position.y = .68 + Math.sin(t * 2.4) * .02; }); }],
  butterfly: ['Butterfly clips', (P, m, a, v, h) => { [[-.3, .3, .2], [-.18, .42, .15], [.26, .36, .17], [.36, .18, .16]].forEach(([x, y, z], i) => { const g = group(h, x, y, z, -.3, x * 1.6); for (const s of [-1, 1]) { const w = group(g); put(w, cut('wing', .09, i % 2 ? a : m, .008)).scale.x = s; P.tick.push(t => { w.rotation.y = s * -(.5 + Math.sin(t * 5 + i) * .4); }); } }); }],
  veil: ['Fairytale veil', (P, m, a, v, h) => { put(h, turn([[.42, .1], [.36, .3], [.1, .45], [-.6, .5], [-1.25, .62]], fabric(v.c, v.t, v.p, v.f, {transparent: true, opacity: .55, depthWrite: false}), {side: 3, folds: 9, amp: .06, zs: 1})); fluff(h, a, Array.from({length: 9}, (_, i) => { const x = (i / 8 - .5) * 2.4; return [Math.sin(x) * .3, .42 - Math.abs(x) * .06, .02]; }), .05); }],
  helmet: ['Space helmet', (P, m, a, v, h) => { const g = put(h, ball(.56, new T.MeshStandardMaterial({color: '#cfeaff', transparent: true, opacity: .22, roughness: .05, metalness: .1, depthWrite: false})), 0, .03, -.03); g.castShadow = false; g.renderOrder = 3; put(h, ring(.4, .05, m), 0, -.38, -.02, Math.PI / 2); for (const s of [-1, 1]) { put(h, cyl(.09, .09, .07, m), s * .56, .0, 0, 0, 0, Math.PI / 2); put(h, cyl(.012, .012, .24, a), s * .57, .17, 0); put(h, ball(.032, a), s * .57, .3, 0); } }],
  antenna: ['Alien bobbles', (P, m, a, v, h) => { hoop(h, a); for (const s of [-1, 1]) { const g = group(h, s * .15, .42, 0, 0, 0, -s * .3); put(g, cyl(.01, .01, .3, a), 0, .15, 0); put(g, cut('star', .1, m, .04), 0, .37, 0); P.tick.push(t => { g.rotation.z = -s * .3 + Math.sin(t * 6 + s) * .1; }); } }],
  chef: ['Chef hat', (P, m, a, v, h) => { put(h, cyl(.31, .3, .22, a), 0, .42, -.03); fluff(h, m, circle(9, .22, .62), .16); put(h, ball(.26, m), 0, .66, 0); }],
};
/* ---------- glasses and masks ---------- */
const specs = (make, arms = true) => (P, m, a, v) => { const h = group(P.head, 0, -.005, .375); for (const s of [-1, 1]) { const g = group(h, s * .142, 0, -.018, 0, s * .3); make(g, m, a, s, v); if (arms) put(h, tube([[s * .25, .02, -.05], [s * .37, .02, -.2], [s * .39, 0, -.38]], .011, m)); } put(h, tube([[-.045, .01, .01], [0, .022, .02], [.045, .01, .01]], .011, m)); };
const lens = (c, o = .35) => new T.MeshStandardMaterial({color: c, transparent: true, opacity: o, roughness: .1, metalness: .2, depthWrite: false});
const FACE = {
  round: ['Round glasses', specs((g, m, a, s, v) => { put(g, ring(.105, .014, m)); put(g, cyl(.103, .103, .006, lens(v.t, .16)), 0, 0, 0, Math.PI / 2).castShadow = false; })],
  heart: ['Heart glasses', specs((g, m, a, s, v) => { put(g, cut('heart', .115, m, .02)); put(g, cut('heart', .088, solid(v.t, 'shiny'), .026)); })],
  star: ['Star glasses', specs((g, m, a, s, v) => { put(g, cut('star', .15, m, .02)); put(g, cut('star', .11, solid(v.t, 'shiny'), .026)); })],
  flower: ['Flower glasses', specs((g, m, a, s, v) => { put(g, cut('flower', .135, m, .02)); put(g, cyl(.072, .072, .028, solid(v.t, 'shiny')), 0, 0, 0, Math.PI / 2); })],
  shades: ['Movie shades', specs((g, m, a, s, v) => { const e = put(g, ball(.12, m, 1.05, .92, .12)); e.rotation.z = s * .1; put(g, ball(.1, solid(v.t, 'shiny'), 1.05, .92, .16), 0, 0, .004); })],
  cat: ['Cat glasses', specs((g, m, a, s) => { const r = put(g, ring(.095, .017, m)); r.scale.set(1.12, .85, 1); put(g, cone(.035, .1, m), s * .105, .075, 0, 0, 0, -s * .9); put(g, ball(.013, a), s * .1, .07, .02); })],
  mask: ['Party mask', (P, m, a) => { const g = group(P.head, 0, .02, .345); for (const s of [-1, 1]) { const e = group(g, s * .142, -.01, .01, 0, s * .32); put(e, ring(.095, .036, m)).scale.set(1.12, .95, .5); for (let i = 0; i < 3; i++) put(e, ball(.035, i % 2 ? m : a, .6, 2.1, .4), s * (.07 + i * .035), .14 + i * .012, 0, 0, 0, -s * (.35 + i * .3)); } put(g, ball(.032, solid(GOLD, 'metal')), 0, .05, .05); }],
  goggles: ['Snow goggles', (P, m, a, v) => { put(P.head, turn([[.1, .375], [.09, .41], [-.08, .41], [-.09, .375]], m, {gap: 0, zs: .97})).scale.set(1, 1, 1); put(P.head, turn([[.07, .416], [-.06, .416]], solid(v.t, 'metal'), {side: 0, gap: 0, zs: .97})); }],
};
/* ---------- necklaces and scarves ---------- */
const neckPts = (r, drop, n = 24) => Array.from({length: n}, (_, i) => { const x = i / n * TAU, f = Math.max(0, Math.cos(x)); return [Math.sin(x) * r, .75 - drop * f * f - .02, Math.cos(x) * (r * .8 + f * drop * .55)]; });
const chain = (P, m, r, drop, b = .01, n = 36) => fluff(P.hip, m, neckPts(r, drop, n), b);
const NECK = {
  pearls: ['Pearls', (P, m) => chain(P, m, .13, .07, .022, 26)],
  heart: ['Heart necklace', (P, m, a) => { chain(P, a, .13, .12); put(P.hip, cut('heart', .05, m, .025), 0, .585, .2); }],
  star: ['Star necklace', (P, m, a) => { chain(P, a, .13, .12); put(P.hip, cut('star', .06, m, .025), 0, .585, .2); }],
  choker: ['Choker', (P, m, a) => { put(P.hip, turn([[.8, .088], [.845, .084]], m, {zs: 1})); put(P.hip, ball(.02, a), 0, .81, .09); }],
  gold: ['Big chain', (P, m) => { for (let i = 0; i < 18; i++) { const x = i / 18 * TAU, [a, b, c] = neckPts(.14, .16, 18)[i]; put(P.hip, ring(.026, .009, m), a, b, c, i % 2 ? 0 : 1.57, x); } }],
  scarf: ['Scarf', (P, m, a) => { put(P.hip, ring(.125, .06, m), 0, .79, .01, Math.PI / 2 - .1); put(P.hip, box(.12, .42, .045, m, .02), .09, .55, .22, -.12, 0, .08); for (let i = 0; i < 4; i++) put(P.hip, box(.02, .07, .02, a, .008), .065 + i * .028, .32, .25); }],
  bowtie: ['Bow tie', (P, m) => put(P.hip, bow(m, .06), 0, .74, .125)],
  tie: ['Tie', (P, m, a) => { put(P.hip, box(.05, .05, .035, a, .014), 0, .71, .135); const t = put(P.hip, cone(.055, .36, m, 4), 0, .52, .19, .06, Math.PI / 4); t.scale.z = .35; }],
  boa: ['Feather boa', (P, m, a) => { const c = new T.CatmullRomCurve3([[-.24, .05, .22], [-.26, .4, .2], [-.22, .72, .06], [0, .76, -.17], [.22, .72, .06], [.26, .4, .2], [.24, .0, .22]].map(p => new T.Vector3(...p))); for (let i = 0; i < 44; i++) { const p = c.getPoint(i / 43); put(P.hip, ball(.066, i % 3 ? m : a), p.x + Math.sin(i * 2.4) * .03, p.y, p.z + Math.cos(i * 2.4) * .03); } }],
  medal: ['Winner medal', (P, m, a) => { for (const s of [-1, 1]) put(P.hip, tube([[s * .1, .75, .06], [s * .07, .62, .18], [0, .46, .205]], .014, a)); put(P.hip, cyl(.07, .07, .02, m), 0, .4, .205, Math.PI / 2); put(P.hip, cut('star', .045, a, .012), 0, .4, .222); }],
  lei: ['Flower lei', (P, m, a) => neckPts(.17, .2, 18).forEach((p, i) => put(P.hip, flower(i % 2 ? a : m, .055), p[0], p[1], p[2] + .02, 0, Math.atan2(p[0], p[2])))],
  bandana: ['Bandana', (P, m) => { put(P.hip, ring(.105, .03, m), 0, .77, 0, Math.PI / 2); const t = put(P.hip, cone(.15, .2, m, 3), 0, .68, .13, Math.PI + .35); t.scale.z = .3; }],
};
/* ---------- jewelry and gloves ---------- */
const lobes = (P, make) => { for (const s of [-1, 1]) { const g = group(P.head, s * .392, -.11, .02); make(g, s); P.tick.push((t, w) => { g.rotation.x = Math.sin(t * 7) * .22 * w; }); } };
const gloves = (P, m, a, h) => { P.hand.forEach((x, i) => { put(x, ball(.056, m, .8, 1.35, 1), 0, -.04, .005); put(x, ball(.026, m, .9, 1.7, .9), i ? -.012 : .012, -.02, .05, -.5); put(P.fore[i], turn([[Math.min(.02, -.36 + h), h > .36 ? .06 : .05], [-.36, .043]], m, {zs: 1})); if (h > .36) { put(P.arm[i], turn([[-.36 + h - .36, .066], [-.36, .059]], m, {zs: 1})); put(P.fore[i], ball(.059, m)); put(P.arm[i], ring(.064, .012, a), 0, -.36 + h - .36, 0, Math.PI / 2); } else put(P.fore[i], ring(.052, .013, a), 0, -.36 + h, 0, Math.PI / 2); }); };
const JEWELS = {
  hoops: ['Hoop earrings', (P, m) => lobes(P, g => put(g, ring(.07, .01, m), 0, -.06, 0, 0, .5))],
  drops: ['Star earrings', (P, m, a) => lobes(P, g => { put(g, ball(.016, a)); put(g, cyl(.005, .005, .08, a), 0, -.045, 0); put(g, cut('star', .055, m, .02), 0, -.12, .01, 0, .3); })],
  hearts: ['Heart earrings', (P, m) => lobes(P, g => put(g, cut('heart', .05, m, .025), 0, -.05, .01, 0, .3))],
  gems: ['Dangly gems', (P, m, a) => lobes(P, g => { for (let i = 0; i < 4; i++) put(g, ball(.018 + i * .006, i % 2 ? a : m), 0, -i * .042, 0); })],
  bangles: ['Bangles', (P, m, a) => P.fore.forEach(f => { for (let i = 0; i < 5; i++) put(f, ring(.054, .009, i % 2 ? a : m), 0, -.32 + i * .03, 0, Math.PI / 2 + (i % 2 ? .1 : -.1)); })],
  watch: ['Watch', (P, m, a) => { put(P.fore[1], ring(.046, .016, m), 0, -.31, 0, Math.PI / 2); put(P.fore[1], cyl(.034, .034, .02, a), .05, -.31, 0, 0, 0, Math.PI / 2); }],
  gloves: ['Short gloves', (P, m, a) => gloves(P, m, a, .06)],
  longgloves: ['Long gloves', (P, m, a) => gloves(P, m, a, .5)],
  cuffs: ['Fluffy cuffs', (P, m) => P.fore.forEach(f => fluff(f, m, circle(8, .05, -.31), .04))],
  set: ['Party set', (P, m, a) => { lobes(P, g => put(g, ball(.034, m), 0, -.04, 0)); chain(P, m, .14, .09, .024, 24); P.fore.forEach(f => fluff(f, m, circle(9, .05, -.32), .018)); }],
};
/* ---------- things to hold ---------- */
const upright = f => (P, m, a, v) => { P.holdUp = true; f(P.hold, m, a, v, P); };
const bagOn = f => (P, m, a, v) => { P.holdBag = true; f(P.hold, m, a, v, P); };
const handle = (h, a, r, y) => put(h, ring(r, .013, a), 0, y, 0, 0, Math.PI / 2);
const bear = (g, m, a) => { put(g, ball(.12, m, 1, 1.1, .9)); put(g, ball(.08, a, 1, 1, .5), 0, 0, .08); put(g, ball(.105, m), 0, .19, .02); put(g, ball(.045, a), 0, .17, .11); put(g, ball(.014, '#25212e'), 0, .185, .152); for (const s of [-1, 1]) { put(g, ball(.042, m), s * .085, .275, .01); put(g, ball(.012, '#25212e'), s * .042, .215, .108); put(g, ball(.05, m, .8, 1.4, .8), s * .12, .04, .04, 0, 0, s * .8); put(g, ball(.055, m, .9, .9, 1.4), s * .07, -.1, .08); } };
const HOLD = {
  handbag: ['Handbag', bagOn((h, m, a) => { handle(h, a, .1, -.09); put(h, box(.12, .2, .28, m, .04), 0, -.28, 0); put(h, box(.13, .08, .285, a, .03), 0, -.21, 0); put(h, ball(.02, solid(GOLD, 'metal')), .07, -.25, 0); })],
  heartbag: ['Heart purse', bagOn((h, m, a) => { put(h, tube([[0, -.02, -.02], [0, -.12, -.1], [0, -.26, -.14]], .008, a)); put(h, tube([[0, -.02, .02], [0, -.12, .1], [0, -.26, .14]], .008, a)); put(h, cut('heart', .17, m, .09), 0, -.34, 0, 0, .5); })],
  shopping: ['Shopping bags', bagOn((h, m, a) => { [[m, a, .03, -.28, .28], [a, m, -.06, -.25, .22]].forEach(([x, y, z, k, s]) => { handle(h, y, .07, -.08).position.x = z; put(h, box(.1, s * 1.1, s, x, .01), z, k, 0); put(h, cut('star', .05, y, .01), z + .055, k, 0, 0, Math.PI / 2); }); })],
  basket: ['Flower basket', bagOn((h, m, a) => { handle(h, m, .13, -.13); put(h, turn([[-.2, .17], [-.34, .12], [-.345, .01]], m, {zs: 1})); circle(6, .09, -.18).concat([[0, -.14, 0]]).forEach((p, i) => put(h, flower(i % 2 ? a : solid('#fff'), .065), ...p, -1.1)); })],
  wand: ['Magic wand', upright((h, m, a, v, P) => { put(h, cyl(.012, .012, .5, a), 0, .12, 0); const s = put(h, cut('star', .12, m, .04), 0, .44, 0); P.tick.push(t => { s.rotation.y = t * 1.6; }); for (const k of [-1, 1]) put(h, tube([[0, .34, 0], [k * .06, .26, .02], [k * .05, .16, .02]], .008, m)); })],
  heartwand: ['Heart wand', upright((h, m, a, v, P) => { put(h, cyl(.012, .012, .5, a), 0, .12, 0); const s = put(h, cut('heart', .1, m, .05), 0, .45, 0); P.tick.push(t => { s.rotation.y = t * 1.6; }); })],
  staff: ['Moon staff', upright((h, m, a) => { put(h, cyl(.017, .017, 1.5, a), 0, .02, 0); put(h, ring(.13, .032, m, 4.4), 0, .88, 0, 0, 0, .95); put(h, cut('star', .07, m, .03), .02, .89, 0); })],
  bouquet: ['Bouquet', upright((h, m, a) => { put(h, cone(.13, .34, solid('#fff')), 0, .05, 0, Math.PI); circle(7, .11, .25).concat([[0, .3, 0], [.05, .29, .06], [-.05, .29, .06]]).forEach((p, i) => put(h, flower(i % 2 ? a : m, .075), p[0], p[1], p[2] + .02, -.4, p[0] * 3)); put(h, bow(a, .05), 0, .04, .07); })],
  lollipop: ['Lollipop', upright((h, m, a) => { put(h, cyl(.012, .012, .42, solid('#fff')), 0, .08, 0); const g = group(h, 0, .4, 0); put(g, cyl(.14, .14, .04, m), 0, 0, 0, Math.PI / 2); for (let i = 1; i < 4; i++) for (const z of [-.02, .02]) put(g, ring(i * .036, .011, a), 0, 0, z); })],
  icecream: ['Ice cream', upright((h, m, a) => { put(h, cone(.075, .24, '#d99a4e'), 0, .05, 0, Math.PI); put(h, ball(.09, m), 0, .21, 0); put(h, ball(.075, a), 0, .31, 0); put(h, ball(.025, '#e8283f'), 0, .395, 0); })],
  mic: ['Microphone', upright((h, m, a) => { put(h, cyl(.028, .018, .24, m), 0, .06, 0); put(h, ball(.055, a), 0, .21, 0); put(h, ring(.045, .01, solid(GOLD, 'metal')), 0, .175, 0, Math.PI / 2); })],
  umbrella: ['Umbrella', upright((h, m, a) => { put(h, cyl(.013, .013, 1.9, a), 0, .75, 0); put(h, turn([[1.72, .02], [1.69, .2], [1.59, .45], [1.41, .66]], m, {zs: 1, folds: 8, amp: .04, hem: (x, t) => Math.abs(Math.cos(x * 4)) * -.05 * t})); put(h, ball(.03, a), 0, 1.75, 0); })],
  balloon: ['Balloon', upright((h, m, a, v, P) => { const g = group(h); put(g, cyl(.005, .005, 1.1, solid('#fff')), 0, .55, 0); put(g, ball(.2, m, 1, 1.18, 1), 0, 1.3, 0); put(g, cone(.035, .05, m), 0, 1.06, 0); P.tick.push(t => { g.rotation.z = -.12 + Math.sin(t * 1.7) * .07; }); })],
  balloons: ['Lots of balloons', upright((h, m, a, v, P) => { const g = group(h); [[0, 1.35, 0, m], [.24, 1.2, .05, a], [-.22, 1.18, .05, solid('#ffe14d', 'shiny')], [.1, 1.62, -.05, solid('#fff', 'shiny')], [-.15, 1.55, -.02, a]].forEach(([x, y, z, k]) => { put(g, ball(.16, k, 1, 1.18, 1), x, y, z); put(g, tube([[0, 0, 0], [x * .5, y * .5, z], [x, y - .19, z]], .004, solid('#fff'))); }); P.tick.push(t => { g.rotation.z = -.08 + Math.sin(t * 1.7) * .06; }); })],
  teddy: ['Teddy', upright((h, m, a) => bear(group(h, 0, .1, .06), m, a))],
  guitar: ['Guitar', upright((h, m, a) => { const g = group(h, 0, .12, .06, 0, 0, 0); put(g, cyl(.17, .17, .07, m), 0, -.18, 0, Math.PI / 2); put(g, cyl(.13, .13, .07, m), 0, .02, 0, Math.PI / 2); put(g, cyl(.05, .05, .08, '#25212e'), 0, -.06, 0, Math.PI / 2); put(g, box(.045, .5, .04, a, .01), 0, .32, .02); put(g, box(.08, .12, .04, m, .015), 0, .62, .02); for (const x of [-.012, 0, .012]) put(g, box(.004, .8, .004, solid(SILVER, 'metal'), .001), x, .2, .045); })],
  pompom: ['Pom-poms', (P, m, a) => P.hand.forEach(x => { for (let i = 0; i < 40; i++) { const y = 1 - (i + .5) / 20, q = Math.sqrt(1 - y * y), k = i * 2.39996, d = cone(.022, .17, i % 2 ? a : m, 5), n = new T.Vector3(Math.cos(k) * q, y, Math.sin(k) * q); d.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), n); d.position.copy(n).multiplyScalar(.1).add(new T.Vector3(0, -.08, 0)); x.add(d); } })],
  book: ['Story book', upright((h, m, a) => { const g = group(h, 0, .1, .06, -.2); put(g, box(.24, .31, .06, m, .015)); put(g, box(.22, .29, .064, solid('#fff'), .01), .012, 0, 0); put(g, box(.24, .31, .012, m, .005), 0, 0, .036); put(g, cut('star', .07, a, .012), 0, .02, .046); })],
  gift: ['Present', upright((h, m, a) => { const g = group(h, 0, .1, .1); put(g, box(.26, .22, .26, m, .015)); put(g, box(.268, .228, .05, a, .008)); put(g, box(.05, .228, .268, a, .008)); put(g, bow(a, .07), 0, .16, 0); })],
  fan: ['Feather fan', upright((h, m, a) => { for (let i = 0; i < 9; i++) { const x = (i - 4) * .27; put(h, ball(.055, i % 2 ? a : m, 1, 3.6, .3), Math.sin(x) * .25, .06 + Math.cos(x) * .25, i * .004, 0, 0, -x); } put(h, ball(.035, a), 0, .02, .03); })],
  clapper: ['Movie camera', upright((h, m, a) => { const g = group(h, 0, .12, .05); put(g, box(.16, .16, .26, m, .03)); for (const z of [-.06, .07]) put(g, cyl(.065, .065, .05, a), 0, .14, z, 0, 0, Math.PI / 2); put(g, cone(.075, .1, a), 0, 0, .17, -Math.PI / 2); })],
};
/* ---------- wings and things for the back ---------- */
function wings(P, m, a, {r = .5, y = 0, z = 0, flap = .35, extra, alpha} = {}) {
  for (const s of [-1, 1]) {
    const g = group(P.back, s * .03, y, z), w = group(g); w.scale.x = s; put(w, cut('wing', r, m, .012)); put(w, cut('wing', r * .6, a, .02), r * .13, r * .08, 0); if (extra) extra(w);
    P.tick.push((t, k) => { g.rotation.y = s * (.35 + Math.sin(t * (3 + k * 4)) * flap * .5); });
  }
}
const seeThru = v => fabric(v.c, v.t, v.p, v.f === 'soft' ? 'shiny' : v.f, {transparent: true, opacity: .72});
const BACK = {
  fairy: ['Fairy wings', (P, m, a, v) => wings(P, seeThru(v), a, {r: .52})],
  butterfly: ['Butterfly wings', (P, m, a, v) => wings(P, m, a, {r: .68, y: -.05, extra: w => { for (const [x, y] of [[.72, .55], [.6, .25], [.4, -.38]]) put(w, cyl(.05, .05, .03, a), x, y, 0, Math.PI / 2); put(w, cut('wing', .36, solid(v.c), .03), .08, .06, 0); }})],
  angel: ['Angel wings', (P, m, a) => { for (const s of [-1, 1]) { const g = group(P.back); for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const x = .15 + i * .085, L = .1 + i * .016 - r * .02; put(g, ball(L, r % 2 ? a : m, .36, 1.5, .16), s * x, .22 + i * .035 - r * .11 - L, r * .012, 0, 0, s * (.18 + i * .04)); } P.tick.push(t => { g.rotation.y = s * (.3 + Math.sin(t * 2.6) * .14); }); } }],
  dragon: ['Dragon wings', (P, m, a) => { for (const s of [-1, 1]) { const g = group(P.back), k = new T.Shape(); k.moveTo(0, 0); k.lineTo(.35, .5); k.lineTo(.95, .42); k.quadraticCurveTo(.8, .2, .82, -.08); k.quadraticCurveTo(.62, .0, .55, -.25); k.quadraticCurveTo(.35, -.05, .22, -.28); k.quadraticCurveTo(.16, -.1, 0, 0); const w = put(g, mesh(new T.ShapeGeometry(k), m)); w.scale.x = s; for (const [x, y] of [[.95, .42], [.82, -.08], [.55, -.25], [.22, -.28]]) put(g, tube([[0, 0, 0], [s * .2, .29, 0], [s * .35, .5, 0], [s * (x + .35) / 2, (y + .5) / 2 + .03, 0], [s * x, y, 0]], .014, a)); P.tick.push(t => { g.rotation.y = s * (.4 + Math.sin(t * 3) * .2); }); } }],
  bow: ['Giant bow', (P, m) => put(P.back, bow(m, .24), 0, -.25, -.08)],
  backpack: ['Backpack', (P, m, a) => { put(P.back, box(.32, .38, .17, m, .07), 0, -.1, -.1); put(P.back, box(.23, .15, .06, a, .03), 0, -.17, -.2); put(P.back, ring(.05, .015, a), 0, .11, -.08); for (const s of [-1, 1]) put(P.hip, tube([[s * .12, .66, -.17], [s * .145, .73, 0], [s * .145, .58, .17], [s * .17, .35, .13], [s * .15, .27, -.13]], .02, a)); }],
  jetpack: ['Jet pack', (P, m, a) => { for (const s of [-1, 1]) { put(P.back, cyl(.09, .09, .34, m), s * .11, -.1, -.1); put(P.back, cone(.09, .14, a), s * .11, .14, -.1); put(P.back, cone(.08, .1, a), s * .11, -.3, -.1); const f = put(P.back, cone(.055, .22, solid('#ff9f2e', 'soft', {emissive: '#ff6a1d', emissiveIntensity: .9})), s * .11, -.44, -.1, Math.PI); P.tick.push(t => { f.scale.y = 1 + Math.sin(t * 24 + s) * .25; }); } }],
  cattail: ['Kitty tail', (P, m, a) => swishTail(P, m, a, .04, [[0, -.02, -.19], [0, -.2, -.42], [.06, -.12, -.66], [.1, .16, -.66], [.02, .34, -.62]])],
  foxtail: ['Fox tail', (P, m, a) => { const g = group(P.hip, 0, .02, -.18); [[-.06, -.1, .08], [-.12, -.22, .11], [-.1, -.35, .135], [.0, -.45, .13], [.12, -.5, .1]].forEach(([y, z, r], i) => put(g, ball(r, i > 3 ? a : m, 1, 1.15, 1.15), 0, y, z)); put(g, cone(.075, .16, a), 0, .22, -.52); P.tick.push(t => { g.rotation.y = Math.sin(t * 3) * .3; }); }],
  peacock: ['Peacock tail', (P, m, a) => { for (let i = 0; i < 11; i++) { const x = (i - 5) * .25, g = group(P.hip, 0, .05, -.24 - Math.abs(i - 5) * .004, .12, 0, -x); put(g, ball(.075, m, 1, 6.6, .16), 0, .56, 0); put(g, cyl(.075, .075, .03, a), 0, .88, 0, Math.PI / 2); put(g, cyl(.04, .04, .045, solid(GOLD, 'metal')), 0, .88, 0, Math.PI / 2); } }],
  train: ['Long train', (P, m, a) => { put(P.skirt, turn([[.22, .2], [-.3, .4], [-1.0, .62], [-1.43, .85]], m, {side: 2.4, folds: 8, amp: .06, zEnd: -.75})); put(P.hip, bow(a, .13), 0, .2, -.22, 0, Math.PI); }],
};
function swishTail(P, m, a, r, pts) { const g = group(P.hip); put(g, tube(pts, r, m)); put(g, ball(r * 1.3, a), ...pts[pts.length - 1]); P.tick.push(t => { g.rotation.y = Math.sin(t * 3) * .25; }); }
/* ---------- pets ---------- */
function pet(o) {
  return (P, m, a, v) => {
    const g = group(P.root, -.78, 0, .3), b = group(g), d = solid('#25212e'); P.pet = g;
    if (o.two) put(b, ball(.19, m, 1, 1.15, .95), 0, .24, 0), put(b, ball(.15, a, 1, 1.1, .6), 0, .22, .08);
    else { put(b, ball(.17, m, .95, .9, 1.35), 0, .24, -.06); for (const [x, z] of [[-.09, .08], [.09, .08], [-.09, -.2], [.09, -.2]]) { put(b, cyl(.045, .045, .15, m), x, .1, z); put(b, ball(.05, o.hoof ? a : m, 1, .6, 1.15), x, .03, z + .01); } }
    const h = group(b, 0, o.two ? .52 : .46, o.two ? .02 : .13); put(h, ball(.19, m, 1.05, .95, .95));
    if (!o.beak) put(h, ball(.085, o.snout || a, 1.25, .8, .8), 0, -.05, .14);
    for (const s of [-1, 1]) { put(h, ball(.034, d, .9, 1.2, .5), s * .085, .02, .158); put(h, ball(.011, solid('#fff', 'soft', {emissive: '#fff', emissiveIntensity: .5})), s * .085 + .012, .035, .174); }
    if (!o.beak) put(h, ball(.022, o.nose || d, 1.2, .85, .8), 0, -.03, .205);
    o.more(h, b, m, a, P, g, v);
    P.tick.push((t, w) => { b.position.y = Math.abs(Math.sin(t * (4 + w * 5))) * (.03 + w * .09); h.rotation.z = Math.sin(t * 1.8) * .12; });
  };
}
const petEars = (h, make) => { for (const s of [-1, 1]) make(group(h, s * .12, .13, 0, 0, 0, -s * .3), s); };
const wag = (P, b, o, x = 0, y = .3, z = -.27) => { const g = group(b, x, y, z); g.add(o); P.tick.push(t => { g.rotation.z = Math.sin(t * 7) * .3; }); };
const PETS = {
  kitten: ['Kitten', pet({nose: '#ff7d9a', more: (h, b, m, a, P) => { petEars(h, e => { put(e, cone(.07, .14, m), 0, .06, 0); put(e, cone(.04, .09, a), 0, .05, .035); }); wag(P, b, tube([[0, 0, 0], [0, .1, -.12], [0, .28, -.1]], .032, m)); }})],
  puppy: ['Puppy', pet({more: (h, b, m, a, P) => { for (const s of [-1, 1]) put(h, ball(.085, a, .5, 1.35, .8), s * .2, -.01, 0, 0, 0, s * .2); wag(P, b, tube([[0, 0, 0], [0, .08, -.06], [0, .18, -.05]], .035, m)); put(h, ball(.03, '#ff7d9a', 1, 1.4, .5), 0, -.115, .17); }})],
  bunny: ['Bunny', pet({nose: '#ff7d9a', more: (h, b, m, a) => { petEars(h, (e, s) => { put(e, ball(.05, m, 1, 3, .5), -s * .02, .14, 0); put(e, ball(.03, a, 1, 3.4, .4), -s * .02, .13, .02); }); put(b, ball(.075, a), 0, .28, -.29); }})],
  unicorn: ['Unicorn', pet({hoof: 1, more: (h, b, m, a, P) => { put(h, cone(.035, .2, solid(GOLD, 'metal')), 0, .24, .08, .3); petEars(h, e => put(e, cone(.04, .1, m), 0, .04, 0)); RAINBOW.forEach((c, i) => { put(h, ball(.055, c), (i % 2 - .5) * .05, .19 - i * .055, -.08 - i * .022); }); const t = new T.Group(); RAINBOW.forEach((c, i) => put(t, ball(.05, c), (i % 2 - .5) * .05, .03 - i * .035, -i * .035)); wag(P, b, t); }})],
  fox: ['Fox', pet({more: (h, b, m, a, P) => { petEars(h, e => { put(e, cone(.075, .16, m), 0, .06, 0); }); const t = new T.Group(); put(t, ball(.085, m, 1, 1, 1.7), 0, .06, -.12); put(t, ball(.06, a, 1, 1, 1.3), 0, .11, -.25); wag(P, b, t); }})],
  panda: ['Panda', pet({two: 1, more: (h, b, m, a) => { petEars(h, e => put(e, ball(.065, a), 0, .02, 0)); for (const s of [-1, 1]) { put(h, ball(.058, a, 1, 1.25, .4), s * .085, .02, .14); put(b, ball(.06, a, .8, 1.5, .8), s * .19, .28, .03, 0, 0, s * .5); put(b, ball(.07, a, 1, .8, 1.3), s * .09, .05, .08); } }, snout: '#ffffff'})],
  penguin: ['Penguin', pet({two: 1, beak: 1, more: (h, b, m, a) => { put(h, ball(.15, a, 1.05, .9, .5), 0, -.02, .1); put(h, cone(.045, .1, '#ff9f2e'), 0, -.03, .21, Math.PI / 2); for (const s of [-1, 1]) { put(h, ball(.03, '#25212e', .9, 1.2, .5), s * .07, .03, .175); put(b, ball(.07, m, .35, 1.9, .9), s * .2, .26, 0, 0, 0, s * .4); put(b, ball(.06, '#ff9f2e', 1, .4, 1.3), s * .08, .03, .06); } put(b, bow(solid('#e8283f'), .05), 0, .39, .14); }})],
  duck: ['Duckling', pet({two: 1, beak: 1, more: (h, b, m, a) => { put(h, ball(.07, '#ff9f2e', 1.2, .45, 1), 0, -.04, .2); for (const s of [-1, 1]) { put(b, ball(.09, m, .4, 1, 1.2), s * .19, .26, -.02); put(b, ball(.055, '#ff9f2e', 1, .4, 1.4), s * .07, .03, .06); } put(h, cone(.025, .1, m), 0, .21, 0, -.5); }})],
  dragon: ['Baby dragon', pet({two: 1, more: (h, b, m, a, P) => { for (const s of [-1, 1]) { put(h, cone(.035, .13, a), s * .09, .21, -.02, -.3); const w = put(b, cut('wing', .17, a, .012), s * .06, .3, -.14); w.scale.x = s; P.tick.push(t => { w.rotation.y = s * Math.sin(t * 9) * .5; }); put(b, ball(.065, m, 1, .7, 1.4), s * .09, .04, .07); } for (let i = 0; i < 4; i++) put(b, cone(.035, .08, a), 0, .36 - i * .08, -.18, -1.4); put(b, tube([[0, .12, -.14], [0, .06, -.32], [.08, .1, -.45]], .045, m)); }})],
  reindeer: ['Reindeer', pet({hoof: 1, nose: '#e8283f', more: (h, b, m, a, P) => { for (const s of [-1, 1]) { put(h, tube([[s * .06, .16, 0], [s * .1, .28, 0], [s * .18, .36, 0]], .015, a)); put(h, tube([[s * .1, .28, 0], [s * .06, .36, .01]], .013, a)); put(h, ball(.05, m, 1.5, .6, .4), s * .2, .1, 0); } put(b, ring(.13, .03, solid('#e8283f')), 0, .36, .06, 1.1); put(b, ball(.035, solid(GOLD, 'metal')), 0, .27, .17); }})],
};

/* ---------- the racks, in the order the tabs show them ---------- */
const obj = (o, prefix) => Object.fromEntries(Object.entries(o).map(([k, n]) => [k, [n]]));
const SLOTS = {
  dress: {name: 'Dresses', items: DRESSES, c: '#ff5fa2', t: '#ffffff', show: 'princess'},
  top: {name: 'Tops', items: TOPS, c: '#1fb8b0', t: '#ffffff', show: 'heartee'},
  bottom: {name: 'Skirts and pants', items: BOTTOMS, c: '#2b5fd9', t: '#f3c64b', show: 'skater'},
  coat: {name: 'Jackets', items: COATS, c: '#e8283f', t: '#ffffff', show: 'denim'},
  shoes: {name: 'Shoes', items: SHOES, c: '#e5257e', t: '#ffffff', show: 'sneaker'},
  socks: {name: 'Socks', items: SOCKS, c: '#ffffff', t: '#ff5fa2', show: 'knee'},
  hair: {name: 'Hair', items: HAIR, plain: 1, palette: HAIRS, c: '#38241d', t: '#5e3a26', keep: 1, show: 'puffs', a: 'Hair', b: 'Tips and ties'},
  hat: {name: 'Hats and crowns', items: HATS, c: GOLD, t: '#ff5fa2', f: 'shiny', show: 'crown'},
  face: {name: 'Glasses', items: FACE, c: '#e5257e', t: '#8a4fe0', f: 'shiny', show: 'heart', b: 'Lenses'},
  neck: {name: 'Necklaces', items: NECK, c: '#ff5fa2', t: GOLD, f: 'shiny', show: 'heart'},
  jewel: {name: 'Jewelry', items: JEWELS, c: GOLD, t: '#ff5fa2', f: 'shiny', show: 'drops'},
  hold: {name: 'To hold', items: HOLD, c: '#ff5fa2', t: GOLD, f: 'shiny', show: 'handbag'},
  back: {name: 'Wings', items: BACK, c: '#c6b0ff', t: '#ff5fa2', f: 'shiny', show: 'butterfly'},
  pet: {name: 'Pets', items: PETS, c: '#ffa9cb', t: '#ffffff', show: 'kitten'},
  skin: {name: 'Skin', items: {skin: ['Skin']}, plain: 1, palette: SKINS, c: '#c98a5c', keep: 1, only: 1, show: 'skin', a: 'Skin'},
  eyes: {name: 'Eyes', items: obj(EYES), plain: 1, c: '#6b4128', t: '#ffa9cb', keep: 1, show: 'lashes', a: 'Eyes', b: 'Eye shadow'},
  mouth: {name: 'Smile', items: obj(MOUTHS), plain: 1, c: '#d8476a', keep: 1, show: 'grin', a: 'Lips'},
  paint: {name: 'Face paint', items: obj(PAINTS), plain: 1, c: '#e5257e', t: '#ffe14d', keep: 1, show: 'hearts'},
};
const WEAR = Object.keys(SLOTS).filter(s => !['skin', 'eyes', 'mouth', 'paint', 'hair'].includes(s));
// The colors each thing hangs on the rack in. Clothes without their own pair take turns through RACK.
const RACK = [['#ff5fa2', '#ffffff'], ['#1fb8b0', '#ffe14d'], ['#8a4fe0', '#ffa9cb'], ['#ffc93d', '#ff6a3d'], ['#2b5fd9', '#ffffff'], ['#e8283f', '#ffffff'], ['#c6b0ff', '#8a4fe0'], ['#ff6a3d', '#fff3c9'], ['#4fa8f5', '#ffe14d'], ['#e5257e', '#ffc53d']];
const OWN = {
  dress: {princess: ['#ff8fc0', '#ffffff'], school: ['#2b5fd9', '#ffffff'], pajamas: ['#c6b0ff', '#ffffff'], space: ['#ffffff', '#4fa8f5'], hero: ['#e8283f', '#2b5fd9'], mermaid: ['#1fb8b0', '#c04be0'], cake: ['#ffa9cb', '#ffffff'], gown: ['#a3123a', '#f3c64b'], star: ['#4b3fc4', '#ffe14d'], fairy: ['#9ad94a', '#ffa9cb']},
  top: {tee: ['#ffffff', '#ff5fa2'], shirt: ['#ffffff', '#4fa8f5'], sailor: ['#ffffff', '#2b5fd9']},
  bottom: {jeans: ['#3f6fc4', '#f3c64b'], overalls: ['#3f6fc4', '#ffe14d'], leggings: ['#25212e', '#ffffff'], mermaid: ['#1fb8b0', '#c04be0'], ball: ['#8a4fe0', '#ffffff']},
  coat: {denim: ['#5f8fd6', '#f3c64b'], rain: ['#ffd62e', '#ffffff'], royal: ['#b3123f', '#ffffff'], fluffy: ['#ffa9cb', '#ffffff'], cape: ['#e8283f', '#ffe14d'], blazer: ['#25212e', '#ff5fa2'], long: ['#b57a45', '#6b4128']},
  shoes: {rain: ['#ffd62e', '#e8283f'], cowgirl: ['#8b5a33', '#f7e3c4'], glass: ['#a5dcff', '#ffffff'], ballet: ['#ffa9cb', '#ffa9cb'], bunny: ['#ffffff', '#ff5fa2'], boots: ['#25212e', '#c9ccd6'], skates: ['#ffffff', '#ff5fa2']},
  hat: {bow: ['#ff5fa2', '#ffffff'], band: ['#8a4fe0', '#ffe14d'], flowers: ['#ff5fa2', '#c6b0ff'], cat: ['#25212e', '#ffa9cb'], bunny: ['#ffffff', '#ffa9cb'], bear: ['#8b5a33', '#f7e3c4'], unicorn: ['#ffffff', '#ff5fa2'], reindeer: ['#8b5a33', '#e8283f'], santa: ['#e8283f', '#ffffff'], beanie: ['#1fb8b0', '#ffffff'], cap: ['#2b5fd9', '#ffe14d'], sunhat: ['#f7e3c4', '#ff6a3d'], beret: ['#e8283f', '#25212e'], cowgirl: ['#8b5a33', '#f7e3c4'], witch: ['#4b2a80', '#ff9f2e'], party: ['#1fb8b0', '#ffe14d'], tophat: ['#25212e', '#ff5fa2'], phones: ['#ff5fa2', '#ffffff'], butterfly: ['#8a4fe0', '#ff5fa2'], veil: ['#ffffff', '#ffa9cb'], helmet: ['#ffffff', '#ff6a3d'], antenna: ['#9ad94a', '#8a4fe0'], chef: ['#ffffff', '#ffffff']},
  neck: {pearls: ['#ffffff', '#ffffff'], gold: [GOLD, GOLD], medal: [GOLD, '#2b5fd9'], scarf: ['#e8283f', '#ffffff'], choker: ['#25212e', GOLD], bandana: ['#e8283f', '#ffffff']},
  hold: {teddy: ['#b57a45', '#f7e3c4'], basket: ['#c98a5c', '#ff5fa2'], icecream: ['#ffa9cb', '#fff3df'], mic: ['#25212e', '#c9ccd6'], guitar: ['#e8283f', '#6b4128'], umbrella: ['#4fa8f5', '#ffffff'], book: ['#8a4fe0', '#ffe14d'], gift: ['#1fb8b0', '#ff5fa2'], balloon: ['#e8283f', '#ffffff'], clapper: ['#25212e', '#c9ccd6'], lollipop: ['#ff5fa2', '#ffffff'], staff: ['#ffe14d', '#8a4fe0'], fan: ['#1fb8b0', '#ffe14d']},
  back: {angel: ['#ffffff', '#cfe6ff'], foxtail: ['#ff7a2e', '#ffffff'], cattail: ['#25212e', '#ffffff'], jetpack: ['#c9ccd6', '#e8283f'], backpack: ['#4fa8f5', '#ffe14d'], peacock: ['#1fb8b0', '#2b5fd9'], dragon: ['#8a4fe0', '#ff9f2e'], fairy: ['#9ff0d3', '#ffffff'], butterfly: ['#ff9f2e', '#25212e'], bow: ['#ff5fa2', '#ffffff'], train: ['#ffa9cb', '#ff5fa2']},
  pet: {kitten: ['#f0a04b', '#fff3df'], puppy: ['#e2b27a', '#8b5a33'], bunny: ['#ffffff', '#ffa9cb'], unicorn: ['#ffffff', '#ffa9cb'], fox: ['#ff7a2e', '#ffffff'], panda: ['#ffffff', '#25212e'], penguin: ['#3a4470', '#ffffff'], duck: ['#ffe14d', '#ffffff'], dragon: ['#6fd08c', '#ff9f2e'], reindeer: ['#b57a45', '#f7e3c4']},
};
const SOFT_HATS = ['santa', 'reindeer', 'beanie', 'beret', 'cap', 'sunhat', 'cowgirl', 'witch', 'cat', 'bunny', 'bear', 'chef'];
function fresh(slot, id) {
  const s = SLOTS[slot], own = OWN[slot] && OWN[slot][id], i = Object.keys(s.items).indexOf(id);
  const [c, t] = own || (['dress', 'top', 'bottom', 'coat', 'socks', 'shoes'].includes(slot) ? RACK[i % RACK.length] : [s.c, s.t || '#ffffff']);
  return {id, c, t, p: 'plain', f: SOFT_HATS.includes(id) || id === 'teddy' ? 'soft' : s.f || 'soft'};
}
const newLook = skin => ({skin: {...fresh('skin', 'skin'), c: skin || '#c98a5c'}, eyes: fresh('eyes', 'lashes'), mouth: fresh('mouth', 'smile'), paint: fresh('paint', 'none'), hair: fresh('hair', 'puffs'), top: {...fresh('top', 'tee'), c: '#ffffff', t: '#ff5fa2'}, bottom: {...fresh('bottom', 'shorts'), c: '#4fa8f5'}});
function addItem(P, slot, v) {
  const it = SLOTS[slot].items[v.id]; if (!it || !it[1]) return;
  if (slot === 'hair') return addHair(P, v);
  const m = fabric(v.c, v.t, v.p, v.f), a = solid(v.t, v.f === 'metal' ? 'metal' : v.f === 'soft' ? 'soft' : 'shiny');
  if (slot === 'hat') { const h = group(P.head, 0, P.hatUp || 0, 0); h.scale.setScalar(P.hatBig || 1); it[1](P, m, a, v, h); } else it[1](P, m, a, v);
}
function buildDoll(look) {
  const P = skeleton(); addBody(P, look);
  for (const s of ['hair', 'socks', 'bottom', 'top', 'dress', 'coat', 'shoes', 'hat', 'face', 'neck', 'jewel', 'hold', 'back', 'pet']) if (look[s]) addItem(P, s, look[s]);
  P.lift = P.tail ? 0 : P.lift; P.up.position.y = P.lift; return P;
}
function dropDoll(P) { if (!P) return; P.root.removeFromParent(); P.root.traverse(o => { if (o.geometry && !Object.values(cutGeo).includes(o.geometry)) o.geometry.dispose(); }); if (P.awake) P.awake.dispose(); if (P.blinkMap) P.blinkMap.dispose(); if (P.face) P.face.material.dispose(); if (P.hairMesh) P.hairMesh.material.dispose(); }

/* ---------- themes: what the round is about, and what suits it ---------- */
// name, picture for the backdrop, stage colors [wall, light, floor], colors that suit, patterns that suit, clothes that suit.
const THEME = (name, motif, stage, colors, pats, wear) => ({name, motif, stage, colors, pats: pats.split(' '), wear: Object.fromEntries(wear.split(';').map(x => { const [k, v] = x.trim().split(':'); return [k, v.split(' ')]; }))});
const THEMES = {
  princess: THEME('Princess ball', 'heart', ['#c93b7f', '#ffd6e8', '#fff3f8'], ['#ffa9cb', '#ff5fa2', '#a5dcff', '#c6b0ff', '#f3c64b', '#ffffff'], 'plain hearts flowers', 'dress:ballgown princess star; hat:tiara crown veil; shoes:heels glass; neck:pearls heart; jewel:drops longgloves set; hold:wand heartwand fan; coat:royal; back:train bow; hair:long waves half topbun curlylong; pet:unicorn'),
  mermaid: THEME('Mermaid magic', 'dot', ['#0d6f86', '#9ff0d3', '#c9f4ee'], ['#1fb8b0', '#9ff0d3', '#a5dcff', '#c6b0ff', '#8a4fe0', '#ffa9cb'], 'scales dots', 'dress:mermaid gown; bottom:mermaid; top:off strappy; hat:tiara flowers; neck:pearls star; jewel:drops set gems; paint:gems stars; hair:mermaid waves curlylong boxbraids; hold:staff'),
  fairy: THEME('Fairy garden', 'flower', ['#2c7a4b', '#ffe14d', '#dff3c8'], ['#9ad94a', '#2fa84f', '#ffa9cb', '#c6b0ff', '#ffe14d', '#ffffff'], 'flowers butterflies', 'dress:fairy tutu maxi sun; back:fairy butterfly; hat:flowers butterfly; shoes:ballet flats sandals; hold:wand bouquet basket; paint:butterfly flowers; pet:bunny; hair:waves curlylong braids puffs; neck:lei'),
  rock: THEME('Rock star', 'star', ['#3b1d5e', '#ff5fa2', '#25212e'], ['#25212e', '#e8283f', '#8a4fe0', '#c9ccd6', '#e5257e'], 'leopard zebra stars', 'top:startee tank ruffle; bottom:jeans leggings pleat flares; coat:denim vest blazer; shoes:boots platform hightop; hold:guitar mic; face:star shades; jewel:hoops bangles; neck:choker gold; hair:mohawk pixie afro; paint:stars'),
  beach: THEME('Beach day', 'dot', ['#1c93c9', '#ffe14d', '#f7e3c4'], ['#4fa8f5', '#ffe14d', '#ff6a3d', '#1fb8b0', '#ffffff', '#ff5fa2'], 'stripes flowers dots', 'dress:sun romper maxi; top:strappy tank; bottom:shorts scooter; hat:sunhat flowers; face:shades heart flower; shoes:sandals; neck:lei; hold:icecream basket umbrella; hair:boxbraids pony waves'),
  snow: THEME('Snow day', 'snow', ['#4a86c9', '#ffffff', '#eef7ff'], ['#ffffff', '#a5dcff', '#4fa8f5', '#c9ccd6', '#e8283f'], 'snow plaid', 'top:sweater turtle hoodie; dress:sweater; bottom:jeans leggings joggers; coat:puffer fluffy long; hat:beanie; shoes:boots tall; neck:scarf; face:goggles; jewel:gloves cuffs; pet:penguin; paint:snow; socks:knee warmers tights'),
  holiday: THEME('Holiday party', 'snow', ['#a3123a', '#ffd84d', '#e9f5ea'], ['#e8283f', '#2fa84f', '#ffffff', '#f3c64b', '#a3123a', '#1f5e3a'], 'snow candy plaid stars', 'dress:twirl princess sweater cake star; top:sweater peplum; bottom:skater tutu; hat:santa reindeer bow; shoes:boots flats heels; hold:gift lollipop; neck:scarf bowtie; pet:reindeer penguin; socks:odd tights knee; jewel:cuffs drops; back:bow'),
  rainbow: THEME('Rainbow', 'heart', ['#3fa4f5', '#ffe14d', '#ffffff'], ['#ff4d5e', '#ff9f2e', '#ffe14d', '#4fc45f', '#3fa4f5', '#a45be8'], 'rainbow stripes clouds', 'dress:twirl tutu tiers; top:heartee ruffle tee; bottom:tutu tiers skater; hat:unicorn bow band; hold:balloons umbrella lollipop; pet:unicorn; shoes:sneaker rain platform; socks:odd high warmers; paint:rainbow; back:butterfly'),
  hero: THEME('Superhero', 'star', ['#1d3fa8', '#ffe14d', '#e8283f'], ['#e8283f', '#2b5fd9', '#f3c64b', '#8a4fe0', '#25212e'], 'plain stars zigzag', 'dress:hero; coat:cape; shoes:tall winged boots; paint:hero stars; jewel:longgloves gloves; face:mask; top:startee; bottom:leggings; hair:pony pixie topPuff; back:jetpack'),
  space: THEME('Outer space', 'star', ['#1b1650', '#a5dcff', '#4b3fc4'], ['#4b3fc4', '#25212e', '#c9ccd6', '#8a4fe0', '#4fa8f5', '#ffffff'], 'galaxy stars', 'dress:space star; hat:helmet antenna; back:jetpack; shoes:platform boots winged; hold:staff; hair:buns; paint:stars gems; jewel:drops; neck:star; bottom:leggings; top:startee turtle'),
  candy: THEME('Candy land', 'heart', ['#ff7fb0', '#ffffff', '#ffe3ef'], ['#ffa9cb', '#ff5fa2', '#9ff0d3', '#ffe14d', '#ffffff', '#c6b0ff'], 'candy dots stripes', 'dress:cake tutu twirl; bottom:tutu bubble; top:puff ruffle; hold:lollipop icecream; hat:bow party; shoes:flats platform; socks:frill high bow; hair:curlypig pigtails puffs; face:heart; paint:hearts; neck:bowtie'),
  sleepover: THEME('Pajama party', 'star', ['#5a4bb5', '#ffe9a8', '#d9d0ff'], ['#c6b0ff', '#a5dcff', '#ffa9cb', '#ffffff', '#4b3fc4'], 'stars clouds hearts', 'dress:pajamas; shoes:bunny; hold:teddy book; top:hoodie long; bottom:joggers wide; hat:bunny bear; hair:braids topbun onebraid puffs; eyes:dream happy; socks:warmers; pet:kitten'),
  birthday: THEME('Birthday party', 'dot', ['#e2572b', '#ffe14d', '#fff0c9'], ['#ff5fa2', '#ffe14d', '#4fa8f5', '#ff9f2e', '#ffffff', '#c04be0'], 'dots stars candy', 'dress:cake twirl tutu; hat:party tiara bow; hold:gift balloons balloon; shoes:flats heels sneaker; bottom:tutu bubble; top:peplum puff; neck:pearls boa; paint:stars hearts; hair:puffs curlylong half'),
  underwater: THEME('Under the sea', 'dot', ['#114a8c', '#9ff0d3', '#a5dcff'], ['#1fb8b0', '#2b5fd9', '#4fa8f5', '#ff6a3d', '#9ff0d3', '#ffe14d'], 'scales stripes zigzag', 'dress:mermaid hilow gown; bottom:mermaid; top:sailor off; shoes:sandals; neck:pearls; hair:waves mermaid; paint:gems; jewel:gems set; hat:flowers tiara; back:foxtail fairy'),
  safari: THEME('Jungle safari', 'flower', ['#5f7a2b', '#ffd84d', '#f0dcae'], ['#b57a45', '#f7e3c4', '#2fa84f', '#f3c64b', '#6b4128'], 'leopard zebra', 'top:shirt tank; bottom:shorts jeans; dress:romper shift; coat:vest; hat:sunhat cat; shoes:boots; paint:tiger whiskers; back:backpack cattail; neck:bandana; pet:fox; hold:clapper; hair:pony boxbraids onebraid'),
  pop: THEME('Pop star', 'star', ['#7b1fa2', '#ff9ad5', '#ffd1ec'], ['#ff5fa2', '#c04be0', '#c9ccd6', '#4fa8f5', '#ffe14d'], 'stars galaxy zebra', 'top:peplum tank bell; bottom:pleat skater tutu leggings; dress:twirl shift jumpsuit; hold:mic; shoes:platform tall heels; hat:phones; face:star heart shades; coat:bolero fluffy blazer; jewel:hoops drops; hair:pony cornrows curlylong mohawk'),
  ballet: THEME('Ballet show', 'heart', ['#8f3f6b', '#ffe3ef', '#f7e3ea'], ['#ffa9cb', '#ffffff', '#c6b0ff', '#a5dcff', '#f7e3c4'], 'plain flowers', 'dress:tutu fairy; bottom:tutu; top:strappy long; shoes:ballet; hair:topbun; socks:tights warmers; hat:tiara flowers; neck:pearls choker; hold:bouquet; back:fairy bow'),
  school: THEME('First day of school', 'star', ['#c98a1b', '#fff3c9', '#f3e1b5'], ['#2b5fd9', '#e8283f', '#ffffff', '#1f5e3a', '#f3c64b'], 'plaid stripes checks', 'dress:school; top:shirt sweater tee; bottom:pleat jeans overalls; back:backpack; hold:book; shoes:sneaker flats hightop; socks:knee frill; face:round cat; hat:band beret; hair:braids puffs bob pigtails; coat:cardigan'),
  rainy: THEME('Rainy day', 'dot', ['#46708f', '#ffe14d', '#bcd9e6'], ['#ffe14d', '#4fa8f5', '#e8283f', '#ffffff', '#2fa84f'], 'dots clouds stripes', 'coat:rain; shoes:rain; hold:umbrella; pet:duck; hat:sunhat beanie; bottom:jeans leggings; top:sweater hoodie long; hair:bob twists curlybob; socks:knee'),
  unicorn: THEME('Unicorn dream', 'star', ['#a878e0', '#ffffff', '#fbe6ff'], ['#ffffff', '#c6b0ff', '#ffa9cb', '#a5dcff', '#9ff0d3'], 'rainbow clouds stars', 'hat:unicorn; pet:unicorn; dress:tutu twirl pajamas; bottom:tutu tiers; top:puff heartee; hair:mermaid waves curlypig; back:angel fairy; shoes:boots platform; hold:heartwand; paint:rainbow stars; eyes:star'),
  redcarpet: THEME('Red carpet', 'star', ['#5c0f22', '#ffd84d', '#c5162f'], ['#25212e', '#f3c64b', '#e8283f', '#c9ccd6', '#ffffff', '#a3123a'], 'plain', 'dress:gown hilow star ballgown; shoes:heels strap; jewel:drops longgloves gems set; neck:pearls boa; face:shades; hold:handbag heartbag; coat:fluffy bolero; hair:waves topbun half afro; back:train'),
  sporty: THEME('Sports star', 'star', ['#0f8a6d', '#ffffff', '#ff9f2e'], ['#e8283f', '#2b5fd9', '#ffffff', '#ff9f2e', '#2fa84f', '#ffe14d'], 'stripes checks', 'top:sport tank hoodie; bottom:joggers scooter shorts leggings; shoes:sneaker hightop skates; hat:cap; hold:pompom; neck:medal; hair:pony cornrows topPuff; socks:knee; jewel:watch'),
  cowgirl: THEME('Cowgirl', 'star', ['#b2562a', '#ffe0a3', '#e5b97d'], ['#b57a45', '#6b4128', '#e8283f', '#2b5fd9', '#f7e3c4'], 'plaid checks flowers', 'hat:cowgirl; shoes:cowgirl; top:shirt; bottom:jeans flares skater overalls; coat:vest denim; neck:bandana; hair:braids onebraid lowpony; hold:guitar; dress:sun'),
  spooky: THEME('Spooky cute', 'star', ['#33205c', '#ff9f2e', '#c04be0'], ['#25212e', '#ff9f2e', '#8a4fe0', '#9ad94a', '#c04be0'], 'stripes stars candy', 'hat:witch cat; dress:tiers twirl bell; coat:hood; hold:staff wand; socks:high tights; shoes:boots tall; pet:kitten dragon; paint:whiskers stars; back:dragon cattail'),
  tea: THEME('Tea party', 'flower', ['#d9739b', '#fff3c9', '#fdeef0'], ['#ffa9cb', '#9ff0d3', '#ffffff', '#f7e3c4', '#a5dcff', '#c6b0ff'], 'flowers dots checks', 'dress:sun school twirl maxi; hat:sunhat tophat bow; jewel:gloves hearts; shoes:flats heels; socks:frill; neck:pearls bowtie; hold:basket teddy bouquet; pet:bunny; hair:curlypig half bob'),
  art: THEME('Little artist', 'flower', ['#d8462f', '#ffe14d', '#f8efe0'], ['#e8283f', '#ffe14d', '#2b5fd9', '#ffffff', '#25212e', '#2fa84f'], 'stripes checks zigzag dots', 'hat:beret; top:long shirt; bottom:overalls wide midi; dress:shift bell; face:round flower; neck:scarf bandana; shoes:hightop flats; hold:book; paint:flowers rainbow; hair:bob buns pixie twists; coat:cardigan'),
  queen: THEME('Queen for a day', 'heart', ['#5a1a78', '#ffd84d', '#a3123a'], ['#8a4fe0', '#f3c64b', '#e8283f', '#ffffff', '#4b3fc4'], 'plain galaxy leopard', 'coat:royal; hat:crown; dress:ballgown star gown; hold:staff fan; neck:pearls gold; jewel:set longgloves; shoes:heels glass; hair:afro waves topbun boxbraids; back:peacock train'),
  butterfly: THEME('Butterfly ball', 'butterfly', ['#e07a1f', '#fff0a8', '#ffe9c9'], ['#ff9f2e', '#4fa8f5', '#c04be0', '#ffe14d', '#25212e', '#ff5fa2'], 'butterflies flowers', 'back:butterfly; hat:butterfly flowers antenna; paint:butterfly; dress:fairy hilow maxi; shoes:ballet strap; jewel:drops gems; hair:curlylong long puffs; hold:bouquet fan; face:mask'),
};
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
// A made-up model dressed for the theme. fit is how closely they follow it.
function styleFor(themeId, fit = .85, base) {
  const th = THEMES[themeId], L = base ? {skin: base.skin, eyes: base.eyes, mouth: base.mouth, hair: base.hair, paint: base.paint} : {};
  const col = () => chance(fit) ? pickOne(th.colors) : pickOne(COLORS), c1 = col(); let c2 = col(); for (let i = 0; i < 6 && c2 === c1; i++) c2 = col();
  const make = (slot, id) => { const v = fresh(slot, id), flip = chance(.35); v.c = flip ? c2 : c1; v.t = flip ? c1 : c2; if (['dress', 'top', 'bottom', 'coat', 'socks'].includes(slot)) { if (chance(slot === 'dress' ? .5 : .32)) v.p = pickOne(th.pats); v.f = pickOne(['soft', 'soft', 'shiny', 'glitter']); } else if (['hat', 'neck', 'jewel'].includes(slot) && chance(.4)) v.c = GOLD; else if (slot === 'pet') { Object.assign(v, fresh(slot, id)); } return v; };
  const choose = slot => { const w = th.wear[slot]; return w && chance(fit) ? pickOne(w) : pickOne(Object.keys(SLOTS[slot].items).filter(k => k !== 'none' && k !== 'mermaid')); };
  if (!base) {
    L.skin = {...fresh('skin', 'skin'), c: pickOne(SKINS.slice(0, 10))}; L.eyes = {...fresh('eyes', pickOne(th.wear.eyes || ['round', 'lashes', 'lashes', 'cat'])), c: pickOne(['#6b4128', '#3d6b2f', '#2b5fd9', '#8b5a33', '#8a4fe0']), t: pickOne(th.colors)}; L.mouth = {...fresh('mouth', pickOne(['smile', 'grin', 'smirk', 'laugh'])), c: pickOne(['#d8476a', '#b5303f', '#e5257e', '#c2607a'])};
    L.paint = th.wear.paint && chance(.45) ? {...fresh('paint', pickOne(th.wear.paint)), c: c1, t: c2} : fresh('paint', 'none');
    const h = chance(.75) ? pickOne(HAIRS.slice(0, 8)) : pickOne(HAIRS); L.hair = {...fresh('hair', choose('hair')), c: h, t: chance(.4) ? c1 : h}; if (L.hair.id === 'none') L.hair.id = 'puffs';
  }
  if (th.wear.dress && chance(.62)) L.dress = make('dress', choose('dress')); else { L.top = make('top', choose('top')); L.bottom = make('bottom', choose('bottom')); }
  L.shoes = make('shoes', choose('shoes'));
  for (const [slot, p] of [['hat', .75], ['coat', .4], ['socks', .45], ['neck', .5], ['jewel', .6], ['hold', .65], ['back', .5], ['face', .35], ['pet', .3]]) if (chance(th.wear[slot] ? p : p * .25)) L[slot] = make(slot, choose(slot));
  if (L.coat && L.back && !['train', 'cattail', 'foxtail'].includes(L.back.id)) delete L[chance(.5) ? 'coat' : 'back'];
  return L;
}
// How well a look fits the theme, 0 to 1: the clothes, the colors, the patterns and how much was put on.
function suits(look, themeId) {
  const th = THEMES[themeId], worn = WEAR.filter(s => look[s]), rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  let hits = 0, colors = 0, pats = 0;
  for (const s in th.wear) if (look[s] && th.wear[s].includes(look[s].id)) hits++;
  for (const s of worn) { const a = rgb(look[s].c); if (th.colors.some(c => { const b = rgb(c); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 70; })) colors++; if (th.pats.includes(look[s].p) && look[s].p !== 'plain') pats++; }
  return clamp(hits / 4, 0, 1) * .5 + (worn.length ? colors / worn.length : 0) * .2 + Math.min(1, pats / 2) * .1 + clamp(worn.length / 7, 0, 1) * .2;
}
