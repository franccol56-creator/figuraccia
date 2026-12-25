/* Senza server proprio: la partita vive nel telefono di chi crea la stanza.
   I messaggi passano da broker MQTT pubblici (wss), cifrati con una chiave ricavata dal codice stanza.
   In parallelo si prova il collegamento diretto (WebRTC, con PeerJS per trovarsi).
   Si usano tutte le vie insieme: basta che ne funzioni una. Ogni messaggio può perdersi o arrivare doppio:
   le richieste hanno un id e si ripetono, gli stati hanno un numero progressivo. */
const BROKERS = window.FIGURACCIA_NET || ['wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), x => x.toString(16).padStart(2, '0')).join('');
const gid = rid(), utf = new TextEncoder(), txt = new TextDecoder();
const links = new Map(), done = new Map(), calls = new Map();
let net = null, gen = 0, heard = 0, seq = 0, seen = 0, epoch = '', lastTick = Date.now(), savedRoom = '', beat = 0;
const boot = rid();
const leaveSure = () => me?.host ? 'Chiudi la stanza per tutti?' : 'Esci davvero?';
const hostTip = () => me?.host ? 'Tieni aperta questa pagina: la partita vive nel tuo telefono. Dopo aver mandato il link torna subito qui, così gli altri riescono a entrare.' : '';

/* --- MQTT 3.1.1 ridotto all'osso (QoS 0) --- */
function mqtt(url, topic, onMsg) {
  let ws, ready = false, dead = false, buf = new Uint8Array(0), last = 0, timer;
  const str = s => { const b = utf.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  const packet = (type, head, body = new Uint8Array(0)) => {
    let n = head.length + body.length; const len = [];
    do { let d = n % 128; n = Math.floor(n / 128); if (n) d |= 128; len.push(d); } while (n);
    const out = new Uint8Array(1 + len.length + head.length + body.length);
    out.set([type, ...len, ...head]); out.set(body, 1 + len.length + head.length);
    return out;
  };
  const again = s => { if (s !== ws) return; ws = null; ready = false; if (!dead) { clearTimeout(timer); timer = setTimeout(open, 2000); } };
  function open() {
    clearTimeout(timer);
    let s;
    try { s = new WebSocket(url, 'mqtt'); } catch { return; }
    ws = s; ready = false; buf = new Uint8Array(0); last = Date.now(); s.binaryType = 'arraybuffer';
    s.onopen = () => s.send(packet(0x10, [...str('MQTT'), 4, 2, 0, 60, ...str('fig' + rid())]));
    s.onclose = () => again(s);
    s.onmessage = e => {
      if (s !== ws) return;
      last = Date.now();
      const b = new Uint8Array(buf.length + e.data.byteLength); b.set(buf); b.set(new Uint8Array(e.data), buf.length); buf = b;
      while (buf.length > 1) {
        let n = 0, i = 1, m = 1, d;
        do { if (i >= buf.length) return; d = buf[i++]; n += (d & 127) * m; m *= 128; } while (d & 128);
        if (buf.length < i + n) return;
        const type = buf[0] >> 4, p = buf.slice(i, i + n); buf = buf.slice(i + n);
        if (type === 2) { if (p[1]) return s.close(); s.send(packet(0x82, [0, 1, ...str(topic), 0])); }
        else if (type === 9) ready = true;
        else if (type === 3) onMsg(p.slice(2 + (p[0] << 8 | p[1])));
      }
    };
  }
  open();
  return {
    get ready() { return ready; }, get online() { return ready; },
    send(t, body) { if (ready && ws.readyState === 1) ws.send(packet(0x30, str(t), body)); },
    beat() { if (ready) ws.send(new Uint8Array([0xc0, 0])); },
    check() { if (ws && Date.now() - last > (ready ? 45000 : 9000)) this.reset(); },
    reset() { const s = ws; ws = null; try { s?.close(); } catch {} open(); },
    close() { dead = true; clearTimeout(timer); try { ws?.close(); } catch {} },
  };
}

/* --- collegamento diretto, stessa interfaccia di mqtt() --- */
function direct(base, host, onMsg) {
  const id = base.replace('/', '-'), conns = new Map();
  let peer, dead = false, timer, since = 0;
  const later = p => { if (p !== peer || dead) return; clearTimeout(timer); timer = setTimeout(open, 2500); };
  function wire(c, k) {
    conns.set(k, c);
    c.on('data', d => { if (d instanceof ArrayBuffer) onMsg(new Uint8Array(d)); });
    const gone = () => { if (conns.get(k) === c) conns.delete(k); };
    c.on('close', gone); c.on('error', gone);
  }
  function open() {
    clearTimeout(timer); since = Date.now();
    const old = peer; peer = null; old?.destroy(); conns.clear();
    const p = peer = host ? new Peer(id) : new Peer();
    p.on('open', () => { if (p !== peer || host) return; const c = p.connect(id, { reliable: true, serialization: 'raw', metadata: gid }); wire(c, 'h'); c.on('close', () => later(p)); });
    p.on('connection', c => { if (host && typeof c.metadata === 'string') wire(c, c.metadata); else c.close(); });
    p.on('error', e => { if (e.type === 'peer-unavailable' || !p.open) later(p); });
    p.on('disconnected', () => { if (host && p === peer && !p.destroyed) setTimeout(() => { if (p === peer && p.disconnected && !p.destroyed) p.reconnect(); }, 1500); });
  }
  open();
  const up = () => host ? !!peer?.open : !!conns.get('h')?.open;
  return {
    get ready() { return up(); }, get online() { return !!peer?.open; },
    send(t, body) { const c = conns.get(t.endsWith('/h') ? 'h' : t.split('/').pop()); if (c?.open) try { c.send(body.buffer); } catch {} },
    beat() {}, check() { if (!up() && Date.now() - since > 15000) open(); }, reset: open,
    close() { dead = true; clearTimeout(timer); peer?.destroy(); },
  };
}

/* --- canale cifrato della stanza --- */
async function openNet(code, host) {
  const raw = await crypto.subtle.importKey('raw', utf.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: utf.encode('figuraccia'), iterations: 200000 }, raw, 256));
  const key = await crypto.subtle.importKey('raw', bits.slice(0, 16), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const base = 'figuraccia/' + Array.from(bits.slice(16), x => x.toString(16).padStart(2, '0')).join('');
  const got = async p => {
    let m; try { m = JSON.parse(txt.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: p.slice(0, 12) }, key, p.slice(12)))); } catch { return; }
    if (net === self && m && typeof m === 'object') host ? fromGuest(m) : fromHost(m);
  };
  const list = BROKERS.map(u => mqtt(u, host ? base + '/h' : `${base}/g/${gid}`, got));
  if (window.FIGURACCIA_P2P !== false) list.push(direct(base, host, got));
  const self = {
    code, list, get ready() { return list.some(b => b.ready); }, get online() { return list.some(b => b.online); },
    async send(m, to) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, utf.encode(JSON.stringify(m))));
      const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
      for (const b of list) b.send(to ? `${base}/g/${to}` : base + '/h', out);
    },
    close() { for (const b of list) b.close(); },
  };
  return self;
}
const until = async (ok, ms) => { const end = Date.now() + ms; while (!ok() && Date.now() < end) await new Promise(r => setTimeout(r, 100)); return ok(); };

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
function drop(l) { links.delete(l.id); if (l.p.conns.delete(l)) l.p.seen = Date.now(); }
function fromGuest(m) {
  if (typeof m.from !== 'string' || !engine.rooms.size) return;
  if (m.id) {
    if (!done.has(m.id)) { done.set(m.id, serve(m.path, Object(m.body))); if (done.size > 400) done.delete(done.keys().next().value); }
    return net.send({ id: m.id, ...done.get(m.id) }, m.from);
  }
  if (!m.token) return;
  let l = links.get(m.from);
  if (!l) {
    let r, p;
    try { [r, p] = engine.auth(net.code, m.token); } catch { return net.send({ closed: true }, m.from); }
    l = { id: m.from, p, heard: Date.now(), msg: null,
      write(s) { this.msg = { s: JSON.parse(s.slice(6)), q: ++seq, boot, at: Date.now() }; net?.send(this.msg, this.id); },
      end() { net?.send({ closed: true }, this.id); links.delete(this.id); } };
    links.set(l.id, l); p.conns.add(l);
    return engine.broadcast(r);
  }
  l.heard = Date.now();
  // Se l'ultimo stato si è perso, lo rimando (con il tempo rimasto aggiornato).
  if (l.msg && (m.boot !== boot || m.q !== l.msg.q)) {
    const s = { ...l.msg.s }; if (s.left) s.left = Math.max(0, s.left - (Date.now() - l.msg.at));
    net.send({ s, q: l.msg.q, boot }, l.id);
  } else net.send({ pong: 1 }, l.id);
}
async function create(name) {
  const g = gen;
  const r = engine.newRoom();
  let p; try { p = engine.addPlayer(r, name); } catch (e) { engine.rooms.clear(); toast(e.message); return null; }
  toast('Apro la stanza…');
  const n = await openNet(r.code, true);
  if (g !== gen) { n.close(); return null; }
  net = n;
  if (!await until(() => n.ready || g !== gen, 12000)) { if (g === gen) { stop(); toast('Non riesco ad aprire la stanza. Controlla la connessione.'); } return null; }
  return g === gen ? { code: r.code, token: p.token, host: true } : null;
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
  if (!net) { const n = await openNet(me.code, true); if (g !== gen) n.close(); else net = n; }
}
async function awake() { try { if (me?.host && !document.hidden) await navigator.wakeLock.request('screen'); } catch {} }

/* --- chi si collega --- */
function fromHost(m) {
  heard = Date.now();
  if (m.id) { calls.get(m.id)?.(m); calls.delete(m.id); }
  else if (!me) return;
  else if (m.closed) home('La stanza è stata chiusa o ne sei uscito.');
  else if (m.s && (m.boot !== epoch || m.q > seen)) { epoch = m.boot; seen = m.q; v = m.s; render(); }
}
// Ripete la richiesta finché chi ospita non risponde.
function ask(path, body, ms, wait) {
  const id = rid(), g = gen, n = net, from = Date.now();
  return new Promise(ok => {
    const end = x => { clearInterval(t); calls.delete(id); ok(x); };
    const go = () => {
      if (g !== gen || Date.now() - from > ms) return end(null);
      n.send({ from: gid, id, path, body });
      wait?.(Date.now() - from);
    };
    const t = setInterval(go, 1500);
    calls.set(id, end);
    go();
  });
}
async function joinNet(body) {
  const code = body.code.toUpperCase(), g = gen;
  toast('Mi collego…');
  const n = await openNet(code, false);
  if (g !== gen) { n.close(); return null; }
  net = n;
  if (!await until(() => n.online || g !== gen, 12000)) { if (g === gen) { stop(); toast('Collegamento non riuscito. Controlla la connessione o cambia rete.'); } return null; }
  const out = await ask('/api/join', { ...body, code }, 180000, t => { if (t > 4000) toast(`Cerco la stanza ${code}. Chi l'ha creata deve avere il gioco aperto sullo schermo.`); });
  if (g !== gen) return null;
  if (!out?.ok) { stop(); toast(out?.error || `La stanza ${code} non risponde. Controlla il codice.`); return null; }
  return out.ok;
}
async function post(path, body) {
  if (path === '/api/join') { stop(); return body.code ? joinNet(body) : create(body.name); }
  if (!me) return null;
  const out = me.host ? serve(path, body) : net && await ask(path, body, body.type === 'leave' ? 2500 : 15000);
  if (!out) { if (me && body.type !== 'leave') toast('Connessione persa, riprova.'); return null; }
  if (out.error) { toast(out.error); return null; }
  return out.ok;
}
const ping = () => net?.send({ from: gid, token: me.token, q: seen, boot: epoch });
async function connect() {
  const g = gen;
  if (me.host) { awake(); return resume(g); }
  heard = Date.now();
  if (!net) { toast('Rientro nella stanza…'); const n = await openNet(me.code, false); if (g !== gen) return n.close(); net = n; await until(() => n.online || g !== gen, 12000); }
  if (g === gen && me) ping();
}
function stop() {
  gen++;
  for (const l of [...links.values()]) l.end();
  links.clear(); done.clear(); for (const f of [...calls.values()]) f(null);
  engine.rooms.clear(); savedRoom = ''; epoch = ''; seen = 0;
  if (me?.host) store.set('figuraccia-stanza', null);
  const n = net; net = null;
  setTimeout(() => n?.close(), 900);
}
setInterval(() => {
  const now = Date.now(), slept = now - lastTick > 4000;
  lastTick = now; beat++;
  if (!net) return;
  // Dopo una pausa (telefono bloccato, altra app) le connessioni possono sembrare vive e non esserlo.
  if (slept) for (const b of net.list) b.reset(); else for (const b of net.list) { b.check(); if (beat % 20 === 0) b.beat(); }
  if (!me) return;
  if (me.host) {
    for (const l of [...links.values()]) { if (slept) l.heard = now; else if (now - l.heard > 15000) drop(l); }
    engine.tick(); save();
  } else {
    if (slept) heard = now;
    if (beat % 3 === 0) ping();
    if (now - heard > 9000 && beat % 3 === 0) toast(net.ready ? 'Chi ospita non è in linea, aspetto che torni…' : 'Connessione persa, mi ricollego…');
  }
}, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) awake(); });
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
