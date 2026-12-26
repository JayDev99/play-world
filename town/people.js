// The players' characters: what they start out wearing, how they move, and what they do together.
// The model itself and all the clothes come from Runway Stars (doll.js and wardrobe.js).
const People = (() => {
  const wear = (slot, id, c, t, p = 'plain') => ({...fresh(slot, id), c, t, p});
  const STARTERS = [
    {...newLook('#8d5834'), hair: wear('hair', 'puffs', '#1d1719', '#ff5fa2'), mouth: wear('mouth', 'grin', '#d8476a'), dress: wear('dress', 'twirl', '#ff5fa2', '#ffe14d', 'hearts'), shoes: wear('shoes', 'sneaker', '#ffffff', '#ff5fa2'), socks: wear('socks', 'frill', '#ffffff', '#ff5fa2')},
    {...newLook('#7a4a2c'), hair: wear('hair', 'boxbraids', '#1d1719', '#8a4fe0'), mouth: wear('mouth', 'grin', '#c8506a'), top: wear('top', 'puff', '#8a4fe0', '#ffe14d', 'stars'), bottom: wear('bottom', 'tutu', '#1fb8b0', '#9ff0d3'), shoes: wear('shoes', 'boots', '#ffffff', '#8a4fe0')},
  ];
  // Players 3 to 10: [skin, hair, eyes, clothes].
  for (const [skin, hair, eyes, ...clothes] of [
    ['#c98a5c', ['pixie', '#2a1a14', '#2a1a14'], 'round', ['top', 'startee', '#2f7de0', '#ffe14d'], ['bottom', 'jeans', '#33415f', '#ffffff'], ['shoes', 'hightop', '#ff7a2f', '#ffffff']],
    ['#f0c4a0', ['pigtails', '#c9702f', '#1fb8b0'], 'round', ['bottom', 'overalls', '#2f9e5b', '#ffe14d'], ['top', 'tee', '#fff1bd', '#ff7a2f', 'stripes'], ['shoes', 'boots', '#ffd02e', '#2f9e5b']],
    ['#6a3f26', ['mohawk', '#17110f', '#17110f'], 'round', ['top', 'hoodie', '#ff7a2f', '#ffffff'], ['bottom', 'joggers', '#2b2f45', '#ff7a2f'], ['shoes', 'sneaker', '#ffffff', '#ff7a2f']],
    ['#e0a878', ['pony', '#3a2318', '#ffd02e'], 'lashes', ['dress', 'sun', '#ffd02e', '#ffffff', 'flowers'], ['shoes', 'sandals', '#c9702f', '#ffd02e']],
    ['#a86c42', ['curlybob', '#2a1a14', '#2a1a14'], 'round', ['top', 'shirt', '#1fb8b0', '#ffffff', 'checks'], ['bottom', 'shorts', '#5b4f75', '#ffffff'], ['shoes', 'flats', '#e5257e', '#ffffff']],
    ['#7a4a2c', ['afro', '#1d1719', '#ff5fa2'], 'lashes', ['dress', 'romper', '#e8432f', '#ffe14d', 'dots'], ['shoes', 'hightop', '#ffffff', '#e8432f']],
    ['#f3cdb0', ['bob', '#1d1719', '#4fa8f5'], 'lashes', ['top', 'sailor', '#4fa8f5', '#ffffff'], ['bottom', 'pleat', '#2b3f8f', '#ffffff'], ['shoes', 'strap', '#2b3f8f', '#ffffff']],
    ['#b07147', ['topbun', '#4a2c1c', '#8a4fe0'], 'lashes', ['top', 'sweater', '#a6d63a', '#ffffff', 'zigzag'], ['bottom', 'leggings', '#5226a0', '#a6d63a'], ['shoes', 'boots', '#8a4fe0', '#ffffff']],
  ]) {
    const L = {...newLook(skin), hair: wear('hair', ...hair), eyes: fresh('eyes', eyes), mouth: wear('mouth', 'grin', '#c8506a')};
    delete L.top; delete L.bottom; for (const [slot, ...c] of clothes) L[slot] = wear(slot, ...c); STARTERS.push(L);
  }
  delete STARTERS[0].top; delete STARTERS[0].bottom;
  // Drops anything the wardrobe doesn't know, so a look from another tablet always opens.
  const hex = v => /^#[0-9a-f]{6}$/i.test(v);
  function tidy(look) {
    const L = {};
    for (const s in SLOTS) {
      const v = look && look[s], known = v && SLOTS[s].items[v.id];
      if (known) { const f = fresh(s, v.id); L[s] = {id: v.id, c: hex(v.c) ? v.c : f.c, t: hex(v.t) ? v.t : f.t, p: PATTERNS[v.p] ? v.p : 'plain', f: FINISHES[v.f] ? v.f : f.f}; }
      else if (SLOTS[s].keep) L[s] = newLook()[s];
    }
    return L;
  }

  /* Arms: [forward/back, out to the side, elbow forward, elbow sideways]. Legs: [forward/back, out, knee]. Left side first. */
  const low = [0, .16, -.15, 0], hip = [.1, .75, -.1, -1.6];
  const POSES = {
    stand: {a: [low, low]},
    wave: {a: [hip, [0, 2.3, 0, .35]], head: [0, .14], wave: 1},
    dance: {a: [[-.6, .6, -1.3, 0], [-.6, .6, -1.3, 0]], dance: 1},
    follow: {a: [hip, [-1.5, .25, -.9, 0]], beckon: 1},
    five0: {a: [hip, [-2.05, .02, -.15, 0]]}, five1: {a: [[-2.05, .02, -.15, 0], hip]},
    hug0: {a: [[-1.35, .3, -.35, -.75], [-1.15, .3, -.35, -.75]], head: [.1, .2], sway: 1}, hug1: {a: [[-1.15, .3, -.35, -.75], [-1.35, .3, -.35, -.75]], head: [.1, .2], sway: 1},
    air: {a: [[0, 2.2, 0, .2], [0, 2.2, 0, .2]], l: [[-.35, .15, .7], [.15, .15, .9]]},
    cheer: {a: [[0, 2.5, 0, 0], [0, 2.5, 0, 0]], l: [[0, .2, 0], [0, .2, 0]], hop: 1},
  };
  const q1 = new T.Quaternion(), q2 = new T.Quaternion();
  function animate(P, name, t, dt, walk = 0) {
    const N = P.now = P.now || {a: [[...low], [...low]], l: [[0, 0, 0], [0, 0, 0]], hip: [0, 0], head: [0, 0], y: 0, w: 0, ph: 0}, p = POSES[name] || POSES.stand;
    const k = 1 - Math.exp(-dt * 11), to = (o, i, v) => { o[i] += (v - o[i]) * k; }, still = name === 'stand', st = P.stride;
    N.w += (walk - N.w) * k; N.ph += dt * (5 + 5.5 * walk) * (walk > .02 ? 1 : 0); const s = Math.sin(N.ph) * N.w, beat = Math.sin(t * 7);
    for (const i of [0, 1]) {
      const sg = i ? 1 : -1, l = (p.l || [[0, .03, 0], [0, .03, 0]])[i]; let a = p.a[i];
      if (still && i && P.holdUp) a = [-.25, .5, -1.75, .35]; else if (still && i && P.holdBag) a = [0, .3, -.1, 0]; else if (still && N.w > .05) a = [sg * s * .75, .2, -.35 - .6 * N.w, 0];
      const extra = p.dance ? beat * .35 * sg : p.beckon && i ? Math.sin(t * 8) * .35 : 0;
      to(N.a[i], 0, a[0] + (p.dance ? extra : 0)); to(N.a[i], 1, a[1]); to(N.a[i], 2, a[2] + (p.beckon ? extra : 0)); to(N.a[i], 3, a[3] + (p.wave && i ? Math.sin(t * 9) * .35 : 0));
      const legs = name === 'air' ? 0 : N.w;
      to(N.l[i], 0, l[0] * st - sg * Math.sin(N.ph) * .68 * st * legs); to(N.l[i], 1, l[1] * (st < .6 ? .3 : 1)); to(N.l[i], 2, l[2] * st + Math.max(0, sg * Math.cos(N.ph)) * .95 * st * legs);
      P.arm[i].rotation.set(N.a[i][0], 0, sg * N.a[i][1]); P.fore[i].rotation.set(N.a[i][2], 0, sg * N.a[i][3]);
      P.leg[i].rotation.set(N.l[i][0], 0, sg * N.l[i][1]); P.shin[i].rotation.x = N.l[i][2]; P.foot[i].rotation.x = -(N.l[i][0] + N.l[i][2]) * .6;
    }
    const sway = p.sway ? Math.sin(t * 3) * .05 : 0;
    to(N.hip, 0, p.dance ? beat * .3 : Math.sin(N.ph) * .13 * N.w); to(N.hip, 1, sway + Math.cos(N.ph) * .04 * N.w); to(N.head, 0, (p.head || [0, 0])[0] - N.hip[0] * .7); to(N.head, 1, (p.head || [0, 0])[1] - N.hip[1] * .8 + (still ? Math.sin(t * .9) * .03 : 0));
    P.hip.rotation.set(N.w * .1, N.hip[0], N.hip[1]); P.head.rotation.set(-N.w * .06, N.head[0], N.head[1]);
    N.y += ((p.hop ? Math.abs(Math.sin(t * 6)) * .4 : 0) + (p.dance ? Math.abs(beat) * .1 : 0) + Math.abs(Math.cos(N.ph)) * .09 * N.w - N.y) * Math.min(1, k * 2.2); P.up.position.y = P.lift + N.y;
    P.skirt.rotation.x = Math.sin(N.ph * 2) * .05 * N.w; P.skirt.rotation.z = -N.hip[1] * .9;
    for (const f of P.tick) f(t, N.w);
    const shut = (t + P.root.id * .7) % 3.7 < .13; if (shut !== P.shut) { P.shut = shut; blink(P, shut); }
    P.root.updateMatrixWorld(true); P.hand[1].getWorldQuaternion(q1).invert(); P.root.getWorldQuaternion(q2); P.hold.quaternion.copy(q1.multiply(q2)); // bags hang down, wands stand up
  }
  function dressed(look, env) {
    const P = buildDoll(look);
    P.root.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.isMeshStandardMaterial) { m.envMap = env; m.envMapIntensity = .8; } });
    return P;
  }
  return {STARTERS, tidy, animate, dressed};
})();
