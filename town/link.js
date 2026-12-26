// The live link between two tablets. Each tablet writes where its own player is and listens for the other one.
// Nothing here is a name, a message, a photo or a voice: only places, moves, outfits and found stars.
const Link = (() => {
  const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', on = {};
  let db = null, room = null, seat = null, state = null, sent = {}, device = '', live = false, refs = [], blocked = false;
  const tell = (what, ...a) => on[what] && on[what](...a);
  const makeCode = () => [...crypto.getRandomValues(new Uint32Array(12))].map(n => LETTERS[n % LETTERS.length]).join('');
  const clean = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const valid = s => /^[A-HJKMNP-Z2-9]{12}$/.test(s);
  const pretty = s => s.replace(/(.{4})(?=.)/g, '$1-');

  function join(code, mySeat, myDevice, first) {
    leave(); if (!DB_URL || !valid(code)) return false;
    if (!db) { firebase.initializeApp({databaseURL: DB_URL}); db = firebase.database(); }
    db.goOnline(); seat = mySeat; device = myDevice; state = {...first, d: device}; room = db.ref('rooms/' + code); blocked = false;
    const listen = (ref, fn) => { const f = ref.on('value', fn, () => tell('status', 'refused')); refs.push([ref, f]); };
    listen(db.ref('.info/connected'), s => {
      live = false; if (!s.val()) return tell('status', 'waiting');
      const here = room, mine = room.child('p/' + seat);
      mine.once('value').then(async v => {
        if (here !== room) return;
        // Someone else already plays as this player on another tablet.
        if (v.exists() && v.val().d !== device) { blocked = true; return tell('taken'); }
        await mine.onDisconnect().remove(); if (here !== room) return;
        await mine.set(state); sent = {...state}; live = true; tell('status', 'on');
      }).catch(() => tell('status', 'refused'));
    });
    listen(room.child('p/' + (seat === 'a' ? 'b' : 'a')), s => tell('other', s.val()));
    listen(room.child('stars'), s => tell('stars', s.val()));
    return true;
  }
  function leave() {
    refs.forEach(([r, f]) => r.off('value', f)); refs = [];
    if (room && live) room.child('p/' + seat).remove().catch(() => {});
    room = null; live = false;
  }
  // Sends only what changed since last time.
  function send(now) {
    if (!room) return; Object.assign(state, now); if (!live) return;
    const diff = {}; for (const k in now) if (now[k] !== sent[k]) diff[k] = sent[k] = now[k];
    if (Object.keys(diff).length) room.child('p/' + seat).update(diff).catch(() => {});
  }
  const star = i => { if (room) room.child('stars/g/s' + i).set(true).catch(() => {}); };
  const nextRound = r => { if (room) room.child('stars').transaction(s => s && s.r > r ? undefined : {r: r + 1}).catch(() => {}); };
  // A sleeping tablet should vanish from the other one at once, and come back when it wakes.
  document.addEventListener('visibilitychange', () => { if (db && room && !blocked) document.hidden ? db.goOffline() : db.goOnline(); });
  return {on, join, leave, send, star, nextRound, makeCode, clean, valid, pretty, get ready() { return !!DB_URL; }, get live() { return live; }, get joined() { return !!room; }};
})();
