/* Senza server: il telefono di chi crea la stanza tiene la partita, gli altri si collegano via WebRTC. */
const PRE = 'figuraccia-gioco-', NET = window.FIGURACCIA_PEER || {};
const calls = new Map(), links = new Set();
let peer = null, conn = null, gen = 0, tries = 0, heard = 0, callN = 0, lastTick = Date.now(), savedRoom = '';
const leaveSure = () => me?.host ? 'Chiudi la stanza per tutti?' : 'Esci davvero?';

function openPeer(id) {
  return new Promise((ok, no) => {
    const p = id ? new Peer(id, NET) : new Peer(NET);
    const bad = e => { clearTimeout(t); p.destroy(); no(e); };
    const t = setTimeout(() => bad({ type: 'timeout' }), 12000);
    let up = false;
    p.on('open', () => { up = true; clearTimeout(t); ok(p); });
    p.on('error', e => { if (!up) bad(e); });
    p.on('disconnected', () => setTimeout(() => { if (up && !p.destroyed && p.disconnected) p.reconnect(); }, 1500));
  });
}

/* --- chi ospita --- */
function serve(path, b) {
  try {
    if (path === '/api/join') {
      const r = engine.findRoom(b.code), p = engine.addPlayer(r, b.name);
      engine.broadcast(r); save();
      return { ok: { code: r.code, token: p.token } };
    }
    const [r, p] = engine.auth(b.code, b.token);
    if (!Object.hasOwn(engine.actions, b.type)) return { error: 'Mossa sconosciuta.' };
    engine.actions[b.type](r, p, b);
    engine.broadcast(r); save();
    return { ok: { ok: true } };
  } catch (e) { if (!e.status) console.error(e); return { error: e.status ? e.message : 'Qualcosa è andato storto.' }; }
}
function save() {
  const r = [...engine.rooms.values()][0], s = r ? JSON.stringify(r, (k, x) => k === 'conns' ? undefined : x) : '';
  if (s && s !== savedRoom) store.set('figuraccia-stanza', savedRoom = s);
}
function drop(l) { links.delete(l); if (l.p?.conns.delete(l)) l.p.seen = Date.now(); }
function guest(c) {
  const l = { heard: Date.now(), p: null, c,
    write: m => { if (c.open) c.send({ s: JSON.parse(m.slice(6)) }); },
    end: () => { if (c.open) c.send({ closed: true }); links.delete(l); setTimeout(() => c.close(), 800); } };
  links.add(l);
  c.on('data', m => {
    if (!m || typeof m !== 'object') return;
    l.heard = Date.now();
    if (m.ping) c.send({ pong: 1 });
    else if (m.sub) {
      try { const [r, p] = engine.auth(m.sub.code, m.sub.token); l.p = p; p.conns.add(l); engine.broadcast(r); }
      catch { l.end(); }
    } else if (m.n) { const out = serve(m.path, Object(m.body)); if (c.open) c.send({ n: m.n, ...out }); }
  });
  c.on('close', () => drop(l));
  c.on('error', () => drop(l));
}
async function openRoom(code) { peer = await openPeer(PRE + code); peer.on('connection', guest); }
async function create(name) {
  for (let i = 0; i < 5; i++) {
    engine.rooms.clear();
    const r = engine.newRoom();
    try { const p = engine.addPlayer(r, name); await openRoom(r.code); return { code: r.code, token: p.token, host: true }; }
    catch (e) { engine.rooms.clear(); if (e.status) { toast(e.message); return null; } if (e.type !== 'unavailable-id') break; }
  }
  toast('Non riesco ad aprire la stanza. Controlla la connessione.');
  return null;
}
async function resume(g) {
  if (!engine.rooms.has(me.code)) {
    let r = null; try { r = JSON.parse(store.get('figuraccia-stanza')); } catch {}
    if (r?.code !== me.code) return home('La stanza è stata chiusa.');
    for (const p of r.players) { p.conns = new Set(); p.seen = Date.now(); }
    r.touched = Date.now();
    engine.rooms.set(r.code, r);
  }
  const [r, p] = engine.auth(me.code, me.token);
  if (!p.conns.size) p.conns.add({ write: m => { v = JSON.parse(m.slice(6)); render(); }, end() {} });
  engine.broadcast(r); save();
  if (!peer || peer.destroyed) {
    try { await openRoom(me.code); if (g !== gen) peer?.destroy(); }
    catch { if (g === gen) { toast('Riapro la stanza…'); retryT = setTimeout(connect, 2500); } }
  }
}
async function awake() { try { if (me?.host && !document.hidden) await navigator.wakeLock.request('screen'); } catch {} }

/* --- chi si collega --- */
async function dial(code) {
  if (!peer || peer.destroyed || peer.disconnected) { peer?.destroy(); peer = await openPeer(); }
  const p = peer;
  return new Promise((ok, no) => {
    const c = p.connect(PRE + code, { reliable: true, serialization: 'json' });
    const end = (f, x) => { clearTimeout(t); p.off('error', err); f(x); };
    const err = e => { if (e.type === 'peer-unavailable') end(no, e); };
    const t = setTimeout(() => { c.close(); end(no, { type: 'timeout' }); }, 12000);
    p.on('error', err);
    c.on('open', () => { heard = Date.now(); end(ok, c); });
    c.on('data', m => {
      if (c !== conn) return;
      heard = Date.now();
      if (m.s) { v = m.s; tries = 0; render(); }
      else if (m.bye) lost(c);
      else if (m.closed) home('La stanza è stata chiusa o ne sei uscito.');
      else if (m.n) { calls.get(m.n)?.(m); calls.delete(m.n); }
    });
    c.on('close', () => lost(c));
  });
}
function lost(c) {
  if (!c || c !== conn) return;
  conn = null;
  for (const f of calls.values()) f(null);
  calls.clear();
  c.close();
  if (me && !me.host) { toast('Connessione persa, mi ricollego…'); connect(); }
}
async function post(path, body) {
  let out;
  if (path === '/api/join' && !body.code) { stop(); return create(body.name); }
  if (me?.host && path !== '/api/join') out = serve(path, body);
  else {
    if (path === '/api/join') {
      stop();
      body.code = body.code.toUpperCase();
      toast('Mi collego…');
      const g = gen;
      try { const c = await dial(body.code); if (g !== gen) { c.close(); return null; } conn = c; }
      catch (e) { toast(e.type === 'peer-unavailable' ? 'Stanza non trovata. Controlla il codice e che chi ospita abbia il gioco aperto.' : 'Collegamento non riuscito. Prova a cambiare rete.'); return null; }
    }
    if (conn) {
      const n = ++callN;
      out = await new Promise(ok => { calls.set(n, ok); conn.send({ n, path, body }); setTimeout(() => { if (calls.delete(n)) ok(null); }, 8000); });
    }
  }
  if (!out) { if (me) toast('Connessione persa, riprova.'); return null; }
  if (out.error) { toast(out.error); return null; }
  return out.ok;
}
async function connect() {
  clearTimeout(retryT);
  const g = ++gen;
  if (me.host) { awake(); return resume(g); }
  try {
    if (!conn?.open) { const c = await dial(me.code); if (g !== gen) return c.close(); conn = c; }
    conn.send({ sub: me });
  } catch {
    if (g !== gen) return;
    if (++tries > 40) return home('La stanza non esiste più.');
    toast('Aspetto che chi ospita torni in linea…');
    retryT = setTimeout(connect, 3000);
  }
}
function stop() {
  gen++; tries = 0; clearTimeout(retryT);
  for (const l of [...links]) l.end();
  engine.rooms.clear(); savedRoom = '';
  if (me?.host) store.set('figuraccia-stanza', null);
  const p = peer, c = conn; peer = conn = null;
  setTimeout(() => { c?.close(); p?.destroy(); }, 900);
}
setInterval(() => {
  const now = Date.now(), slept = now - lastTick > 4000;
  lastTick = now;
  if (me?.host) {
    for (const l of [...links]) { if (slept) l.heard = now; else if (now - l.heard > 20000) { drop(l); l.c.close(); } }
    engine.tick(); save();
  } else if (conn) {
    if (slept) heard = now - 5000;
    if (now - heard > 9000) lost(conn);
    else if (conn.open && now % 3000 < 1000) conn.send({ ping: 1 });
  }
}, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden || !me) return; awake(); if (me.host ? !peer || peer.destroyed : !conn) connect(); });
// Pagina ricaricata o chiusa: gli altri lo sanno subito, senza aspettare il controllo periodico.
addEventListener('pagehide', () => { for (const l of links) { if (l.c.open) l.c.send({ bye: 1 }); l.c.close(); } conn?.close(); peer?.destroy(); });
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
