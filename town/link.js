// The live link between tablets. Each tablet writes where its own players are and listens for everyone else.
// Nothing here is a name, a message, a photo or a voice: only places, moves, outfits and found stars.
const Link = (() => {
  const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', on = {};
  const SEATS = 'abcdefghij'; // ten players in one town
  let db = null, room = null, mine = {}, device = '', live = false, refs = [], blocked = false;
  const tell = (what, ...a) => on[what] && on[what](...a);
  const makeCode = () => [...crypto.getRandomValues(new Uint32Array(12))].map(n => LETTERS[n % LETTERS.length]).join('');
  const clean = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const valid = s => /^[A-HJKMNP-Z2-9]{12}$/.test(s);
  const pretty = s => s.replace(/(.{4})(?=.)/g, '$1-');

  // `first` says where each player on this tablet starts: {0: {...}} for one, {0: {...}, 1: {...}} side by side.
  function join(code, myDevice, first) {
    leave(); if (!DB_URL || !valid(code)) return false;
    if (!db) { firebase.initializeApp({databaseURL: DB_URL}); db = firebase.database(); }
    db.goOnline(); device = myDevice; room = db.ref('rooms/' + code); blocked = false; mine = {};
    for (const i in first) mine[i] = {ref: room.child('p/' + SEATS[i]), state: {...first[i], d: device}, sent: {}};
    const listen = (ref, fn) => { const f = ref.on('value', fn, () => tell('status', 'refused')); refs.push([ref, f]); };
    listen(db.ref('.info/connected'), s => {
      live = false; if (!s.val()) return tell('status', 'waiting');
      const here = room, all = Object.entries(mine);
      Promise.all(all.map(([, m]) => m.ref.once('value'))).then(async found => {
        if (here !== room) return;
        // Someone else already plays as this player on another tablet.
        const taken = found.findIndex(v => v.exists() && v.val().d !== device);
        if (taken >= 0) { blocked = true; return tell('taken', +all[taken][0]); }
        for (const [, m] of all) { await m.ref.onDisconnect().remove(); if (here !== room) return; const now = {...m.state}; await m.ref.set(now); m.sent = now; }
        if (here !== room) return; live = true; tell('status', 'on');
      }).catch(() => tell('status', 'refused'));
    });
    [...SEATS].forEach((c, i) => { if (!mine[i]) listen(room.child('p/' + c), s => tell('other', i, s.val())); });
    listen(room.child('stars'), s => tell('stars', s.val()));
    return true;
  }
  function leave() {
    refs.forEach(([r, f]) => r.off('value', f)); refs = [];
    if (room && live) for (const i in mine) mine[i].ref.remove().catch(() => {});
    room = null; live = false;
  }
  // Sends only what changed since last time.
  function send(i, now) {
    const m = mine[i]; if (!room || !m) return; Object.assign(m.state, now); if (!live) return;
    const diff = {}; for (const k in now) if (now[k] !== m.sent[k]) diff[k] = m.sent[k] = now[k];
    if (Object.keys(diff).length) m.ref.update(diff).catch(() => {});
  }
  const star = i => { if (room) room.child('stars/g/s' + i).set(true).catch(() => {}); };
  const nextRound = r => { if (room) room.child('stars').transaction(s => s && s.r > r ? undefined : {r: r + 1}).catch(() => {}); };
  // A sleeping tablet should vanish from the others at once, and come back when it wakes.
  document.addEventListener('visibilitychange', () => { if (db && room && !blocked) document.hidden ? db.goOffline() : db.goOnline(); });
  return {on, SEATS, join, leave, send, star, nextRound, makeCode, clean, valid, pretty, get ready() { return !!DB_URL; }, get live() { return live; }, get joined() { return !!room; }};
})();
