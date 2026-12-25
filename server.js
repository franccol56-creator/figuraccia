'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { randomBytes, randomInt } = require('crypto');
const deck = require('./cards');

const HAND = 8, MIN = 3, MAX = 10, MAX_ROOMS = 500;
const AWAY_MS = 30_000;            // chi blocca il telefono ha 30 s prima di essere "assente"
const IDLE_MS = 2 * 3600_000;      // stanza vuota/inattiva: si cancella
const LETTERS = 'ABCDEFGHLMNPRSTUVZ';
const rooms = new Map();

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const blanks = q => q.split('___').length - 1;
const fail = (msg, status = 400) => { throw Object.assign(new Error(msg), { status }); };
const active = p => p.conns.size > 0 || Date.now() - p.seen < AWAY_MS;
const byId = (r, id) => r.players.find(p => p.id === id);

/* ---------- stanza ---------- */
function newRoom() {
  if (rooms.size >= MAX_ROOMS) fail('Troppe partite in corso, riprova tra poco.', 503);
  let code;
  do code = Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join(''); while (rooms.has(code));
  const r = { code, players: [], host: null, phase: 'lobby', round: 0, judge: null, question: null, table: [], winner: null,
    champion: null, target: 5, seconds: 90, deadline: 0, custom: [], answers: [], discard: [], questions: [], touched: Date.now() };
  rooms.set(code, r);
  return r;
}

function addPlayer(r, rawName) {
  const name = clean(rawName, 14);
  if (!name) fail('Scrivi il tuo nome.');
  if (r.players.length >= MAX) fail(`La stanza è piena (massimo ${MAX}).`);
  if (r.players.some(p => p.name.toLowerCase() === name.toLowerCase())) fail('Questo nome è già preso, scegline un altro.');
  const p = { id: randomBytes(4).toString('hex'), token: randomBytes(16).toString('hex'), name, hand: [], score: 0, conns: new Set(), seen: Date.now() };
  r.players.push(p);
  r.host ??= p.id;
  if (r.phase !== 'lobby' && r.phase !== 'over') deal(r, p);
  return p;
}

function draw(r) {
  if (!r.answers.length) { r.answers = shuffle(r.discard); r.discard = []; }
  return r.answers.pop();
}
function deal(r, p) {
  while (p.hand.length < HAND) { const c = draw(r); if (!c) break; p.hand.push(c); }
}

function start(r) {
  if (r.players.filter(active).length < MIN) fail(`Servono almeno ${MIN} giocatori.`);
  r.answers = shuffle([...deck.answers]);
  r.discard = [];
  // Le carte scritte dal gruppo finiscono vicino alla cima, così escono davvero.
  const top = r.players.length * HAND + 20;
  for (const c of r.custom) r.answers.splice(r.answers.length - randomInt(Math.min(top, r.answers.length) + 1), 0, c.text);
  r.questions = shuffle([...deck.questions]);
  for (const p of r.players) { p.hand = []; p.score = 0; }
  r.judge = null; r.table = []; r.champion = null;
  newRound(r, randomInt(r.players.length));
}

// from: indice da cui cercare il prossimo giudice
function newRound(r, from) {
  for (const t of r.table) r.discard.push(...t.cards);
  r.table = [];
  if (from === undefined) from = r.players.findIndex(p => p.id === r.judge) + 1;
  const n = r.players.length;
  const order = r.players.map((_, i) => r.players[(from + i) % n]);
  r.judge = (order.find(active) || order[0]).id;
  if (!r.questions.length) r.questions = shuffle([...deck.questions]);
  r.question = r.questions.pop();
  r.winner = null;
  r.round++;
  r.phase = 'play';
  r.players.forEach(p => deal(r, p));
  r.deadline = r.seconds ? Date.now() + r.seconds * 1000 : 0;
}

// Annulla il turno in corso: le carte giocate tornano in mano.
function skipRound(r, from) {
  for (const t of r.table) { const p = byId(r, t.pid); if (p) p.hand.push(...t.cards); else r.discard.push(...t.cards); }
  r.table = [];
  newRound(r, from);
}

function put(r, p, cards) {
  p.hand = p.hand.filter(c => !cards.includes(c));
  r.table.push({ pid: p.id, name: p.name, cards, open: false });
}
function toJudge(r) { shuffle(r.table); r.phase = 'judge'; r.deadline = 0; }
function checkAllIn(r) {
  if (r.phase !== 'play' || r.table.length < 2) return false;
  const waiting = r.players.some(p => p.id !== r.judge && active(p) && !r.table.some(t => t.pid === p.id));
  if (!waiting) toJudge(r);
  return !waiting;
}

function toLobby(r) {
  Object.assign(r, { phase: 'lobby', table: [], judge: null, question: null, winner: null, champion: null, deadline: 0 });
  r.players.forEach(p => { p.hand = []; p.score = 0; });
}

function removePlayer(r, p) {
  const i = r.players.indexOf(p);
  if (i < 0) return;
  r.players.splice(i, 1);
  r.discard.push(...p.hand);
  for (const c of p.conns) c.end();
  if (!r.players.length) return void rooms.delete(r.code);
  if (r.host === p.id) r.host = (r.players.find(active) || r.players[0]).id;
  if (r.phase === 'lobby' || r.phase === 'over') return;
  if (r.players.length < 2) return toLobby(r);
  if (r.judge === p.id && r.phase !== 'result') return skipRound(r, i % r.players.length);
  if (r.judge === p.id) r.judge = r.players[(i - 1 + r.players.length) % r.players.length].id;
  checkAllIn(r);
}

/* ---------- mosse ---------- */
const need = (ok, msg) => { if (!ok) fail(msg); };
const actions = {
  settings(r, p, b) {
    need(r.host === p.id && r.phase === 'lobby', 'Solo chi ha creato la stanza può cambiare le regole.');
    if ([3, 5, 7, 10].includes(b.target)) r.target = b.target;
    if ([0, 60, 90, 120].includes(b.seconds)) r.seconds = b.seconds;
  },
  addCard(r, p, b) {
    need(r.phase === 'lobby', 'Le carte si aggiungono prima di iniziare.');
    const text = clean(b.text, 80).replace(/\.$/, '');
    need(text, 'La carta è vuota.');
    need(r.custom.filter(c => c.pid === p.id).length < 8, 'Hai già scritto 8 carte.');
    need(![...deck.answers, ...r.custom.map(c => c.text)].some(t => t.toLowerCase() === text.toLowerCase()), 'Questa carta esiste già.');
    r.custom.push({ pid: p.id, text });
  },
  delCard(r, p, b) {
    need(r.phase === 'lobby', 'Partita già iniziata.');
    r.custom = r.custom.filter(c => !(c.pid === p.id && c.text === b.text));
  },
  start(r, p) {
    need(r.host === p.id, 'Solo chi ha creato la stanza può iniziare.');
    need(r.phase === 'lobby' || r.phase === 'over', 'La partita è già iniziata.');
    start(r);
  },
  play(r, p, b) {
    need(r.phase === 'play' && b.round === r.round, 'Troppo tardi, il turno è chiuso.');
    need(p.id !== r.judge, 'In questo turno fai il giudice.');
    need(!r.table.some(t => t.pid === p.id), 'Hai già giocato.');
    const c = b.cards;
    need(Array.isArray(c) && c.length === blanks(r.question) && new Set(c).size === c.length && c.every(x => p.hand.includes(x)), 'Carte non valide.');
    put(r, p, c);
    checkAllIn(r);
  },
  swap(r, p, b) {
    need(r.phase === 'play' && b.round === r.round && p.id !== r.judge && !r.table.some(t => t.pid === p.id), 'Ora non puoi cambiare le carte.');
    need(p.score > 0, 'Ti serve almeno un punto da spendere.');
    p.score--;
    const old = p.hand;
    p.hand = [];
    deal(r, p);
    r.discard.push(...old);
    deal(r, p);
  },
  open(r, p, b) {
    need(r.phase === 'judge' && b.round === r.round && p.id === r.judge && r.table[b.i], 'Non tocca a te.');
    r.table[b.i].open = true;
  },
  pick(r, p, b) {
    need(r.phase === 'judge' && b.round === r.round && p.id === r.judge && r.table[b.i], 'Non tocca a te.');
    need(r.table.every(t => t.open), 'Prima scopri tutte le carte.');
    r.winner = b.i;
    const w = byId(r, r.table[b.i].pid);
    r.phase = 'result';
    if (w && ++w.score >= r.target) { r.champion = w.name; r.phase = 'over'; }
  },
  next(r, p, b) {
    need(r.phase === 'result' && b.round === r.round, 'Turno già iniziato.');
    need(p.id === r.judge || p.id === r.host, 'Tocca al giudice.');
    newRound(r);
  },
  skip(r, p, b) {
    need(r.host === p.id && b.round === r.round && (r.phase === 'play' || r.phase === 'judge'), 'Non puoi saltare il turno.');
    skipRound(r);
  },
  lobby(r, p) { need(r.host === p.id, 'Solo chi ha creato la stanza può farlo.'); toLobby(r); },
  kick(r, p, b) {
    need(r.host === p.id && b.id !== p.id, 'Non puoi farlo.');
    const t = byId(r, b.id);
    if (t) removePlayer(r, t);
  },
  leave(r, p) { removePlayer(r, p); },
};

/* ---------- quello che vede ogni giocatore ---------- */
function view(r, p) {
  const shown = r.phase === 'result' || r.phase === 'over';
  return {
    code: r.code, phase: r.phase, round: r.round, me: p.id, host: r.host, judge: r.judge, target: r.target, seconds: r.seconds,
    question: r.question, need: r.question ? blanks(r.question) : 0, left: r.phase === 'play' && r.deadline ? Math.max(0, r.deadline - Date.now()) : null,
    players: r.players.map(x => ({ id: x.id, name: x.name, score: x.score, on: active(x), done: r.phase === 'play' && r.table.some(t => t.pid === x.id) })),
    hand: p.hand, mine: r.table.find(t => t.pid === p.id)?.cards || null,
    // Gli autori restano segreti finché il giudice non ha scelto.
    table: r.phase === 'judge' || shown ? r.table.map(t => ({ cards: t.open ? t.cards : null, by: shown ? t.name : null })) : [],
    winner: r.winner, champion: r.champion,
    custom: r.custom.length, myCards: r.custom.filter(c => c.pid === p.id).map(c => c.text), min: MIN,
  };
}
function broadcast(r) {
  for (const p of r.players) { const m = `data: ${JSON.stringify(view(r, p))}\n\n`; for (const c of p.conns) c.write(m); }
}

function tick() {
  for (const r of rooms.values()) {
    if (r.players.some(p => p.conns.size)) r.touched = Date.now();
    else if (Date.now() - r.touched > IDLE_MS) { rooms.delete(r.code); continue; }
    let changed = false;
    const sig = r.players.map(p => +active(p)).join('');
    if (sig !== r.sig) { r.sig = sig; changed = true; }
    const host = byId(r, r.host);
    if (host && !active(host)) { const h = r.players.find(active); if (h) { r.host = h.id; changed = true; } }
    if (checkAllIn(r)) changed = true;
    if (r.phase === 'play' && r.deadline && Date.now() > r.deadline) {
      // Tempo scaduto: per i ritardatari gioca il caso.
      for (const p of r.players) if (p.id !== r.judge && active(p) && !r.table.some(t => t.pid === p.id)) put(r, p, shuffle([...p.hand]).slice(0, blanks(r.question)));
      if (r.table.length >= 2) toJudge(r); else r.deadline = 0;
      changed = true;
    }
    if (changed) broadcast(r);
  }
}

function findRoom(code) { return rooms.get(clean(code, 8).toUpperCase()) || fail('Stanza non trovata. Controlla il codice.', 404); }
function auth(code, token) {
  const r = findRoom(code);
  return [r, r.players.find(p => p.token === token) || fail('Non sei più in questa stanza.', 404)];
}

/* ---------- HTTP ---------- */
const page = path.join(__dirname, 'public', 'index.html');
const json = (res, status, body) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
function readBody(req) {
  return new Promise((ok, no) => {
    let s = '';
    req.setEncoding('utf8');
    req.on('data', d => { s += d; if (s.length > 8000) { no(Object.assign(new Error('Richiesta troppo grande.'), { status: 413 })); req.destroy(); } });
    req.on('end', () => { try { const b = JSON.parse(s || '{}'); if (!b || typeof b !== 'object') throw 0; ok(b); } catch { no(Object.assign(new Error('Richiesta non valida.'), { status: 400 })); } });
    req.on('error', no);
  });
}
async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(fs.readFileSync(page));
  }
  if (req.method === 'GET' && url.pathname === '/api/check') { auth(url.searchParams.get('code'), url.searchParams.get('token')); return json(res, 200, { ok: true }); }
  if (req.method === 'GET' && url.pathname === '/api/events') {
    const [r, p] = auth(url.searchParams.get('code'), url.searchParams.get('token'));
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no' });
    p.conns.add(res);
    const beat = setInterval(() => res.write(': \n\n'), 15_000);
    res.on('close', () => { clearInterval(beat); p.conns.delete(res); p.seen = Date.now(); });
    return broadcast(r);
  }
  if (req.method === 'POST' && url.pathname === '/api/join') {
    const b = await readBody(req);
    const r = b.code ? findRoom(b.code) : clean(b.name, 14) ? newRoom() : fail('Scrivi il tuo nome.');
    const p = addPlayer(r, b.name);
    broadcast(r);
    return json(res, 200, { code: r.code, token: p.token });
  }
  if (req.method === 'POST' && url.pathname === '/api/act') {
    const b = await readBody(req);
    const [r, p] = auth(b.code, b.token);
    if (!Object.hasOwn(actions, b.type)) fail('Mossa sconosciuta.');
    r.touched = Date.now();
    actions[b.type](r, p, b);
    broadcast(r);
    return json(res, 200, { ok: true });
  }
  fail('Pagina non trovata.', 404);
}

function createServer() {
  const s = http.createServer((req, res) => handle(req, res).catch(e => {
    if (!e.status) console.error(e);
    if (!res.headersSent) json(res, e.status || 500, { error: e.status ? e.message : 'Errore del server.' }); else res.end();
  }));
  const t = setInterval(tick, 1000);
  s.on('close', () => clearInterval(t));
  return s;
}
module.exports = { createServer, rooms, tick };

if (require.main === module) {
  const port = process.env.PORT || 3000;
  createServer().listen(port, '0.0.0.0', () => {
    console.log(`Figuraccia è pronto: http://localhost:${port}`);
    for (const list of Object.values(os.networkInterfaces())) for (const a of list) if (a.family === 'IPv4' && !a.internal) console.log(`Dai telefoni sulla stessa rete Wi-Fi: http://${a.address}:${port}`);
  });
}
