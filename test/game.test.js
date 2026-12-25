const test = require('node:test');
const assert = require('node:assert');
const { createServer, rooms, tick } = require('../server');
const cards = require('../cards');

let base, server;
test.before(async () => { server = createServer(); await new Promise(r => server.listen(0, r)); base = `http://localhost:${server.address().port}`; });
test.after(() => { server.closeAllConnections(); server.close(); });

const post = async (p, b) => { const r = await fetch(base + p, { method: 'POST', body: JSON.stringify(b) }); return { status: r.status, ...(await r.json()) }; };
const act = (s, type, x = {}) => post('/api/act', { ...s, type, ...x });
async function seen(s) {
  const c = new AbortController();
  const r = await fetch(`${base}/api/events?code=${s.code}&token=${s.token}`, { signal: c.signal });
  const { value } = await r.body.getReader().read();
  c.abort();
  return JSON.parse(new TextDecoder().decode(value).split('\n')[0].slice(6));
}
async function table(n) {
  const a = await post('/api/join', { name: 'G0' });
  const all = [a];
  for (let i = 1; i < n; i++) all.push(await post('/api/join', { name: 'G' + i, code: a.code.toLowerCase() }));
  return { room: rooms.get(a.code), all };
}
const split = (room, all) => { const j = room.players.findIndex(p => p.id === room.judge); return [all[j], all.filter((_, i) => i !== j)]; };
const playAll = async (room, others) => { for (const s of others) { const v = await seen(s); assert.equal((await act(s, 'play', { round: v.round, cards: v.hand.slice(0, v.need) })).status, 200); } };

test('mazzo: carte uniche e spazi validi', () => {
  assert.equal(new Set(cards.answers).size, cards.answers.length);
  assert.ok(cards.answers.every(a => a.length <= 80));
  assert.ok(cards.questions.every(q => [1, 2].includes(q.split('___').length - 1)));
  assert.ok(cards.answers.length >= 10 * 8 + 20 + 8);
});

test('partita completa fino alla vittoria', async () => {
  const { room, all } = await table(4);
  await act(all[0], 'settings', { target: 3 });
  assert.equal((await act(all[1], 'start')).status, 400);
  assert.equal((await act(all[0], 'start')).status, 200);
  let guard = 0;
  while (room.phase !== 'over' && guard++ < 20) {
    const [judge, others] = split(room, all);
    assert.equal((await act(judge, 'play', { round: room.round, cards: [] })).status, 400);
    await playAll(room, others);
    assert.equal(room.phase, 'judge');
    const v = await seen(others[0]);
    assert.ok(v.table.every(t => t.cards === null && t.by === null), 'carte e autori nascosti');
    assert.equal((await act(judge, 'pick', { round: room.round, i: 0 })).status, 400);
    for (let i = 0; i < 3; i++) await act(judge, 'open', { round: room.round, i });
    assert.ok((await seen(others[0])).table.every(t => t.cards && t.by === null));
    assert.equal((await act(others[0], 'pick', { round: room.round, i: 0 })).status, 400);
    assert.equal((await act(judge, 'pick', { round: room.round, i: 0 })).status, 200);
    if (room.phase === 'result') { const before = room.judge; await act(judge, 'next', { round: room.round }); assert.notEqual(room.judge, before); assert.ok(room.players.every(p => p.hand.length === 8)); }
  }
  assert.equal(room.phase, 'over');
  assert.ok(room.champion);
  const every = [...room.answers, ...room.discard, ...room.players.flatMap(p => p.hand), ...room.table.flatMap(t => t.cards)];
  assert.equal(new Set(every).size, cards.answers.length, 'nessuna carta persa');
  assert.equal(every.length, cards.answers.length, 'nessuna carta duplicata');
});

test('il giudice esce: il turno riparte e le carte tornano in mano', async () => {
  const { room, all } = await table(4);
  await act(all[0], 'start');
  const [judge, others] = split(room, all);
  await playAll(room, others.slice(0, 1));
  await act(judge, 'leave');
  assert.equal(room.phase, 'play');
  assert.equal(room.table.length, 0);
  assert.ok(room.players.every(p => p.hand.length === 8));
  assert.ok(room.players.some(p => p.id === room.judge));
});

test('tempo scaduto: gioca il caso', async () => {
  const { room, all } = await table(3);
  await act(all[0], 'start');
  room.deadline = Date.now() - 1;
  tick();
  assert.equal(room.phase, 'judge');
  assert.equal(room.table.length, 2);
});

test('carte del gruppo, nomi doppi, cambio mano, ingresso a partita iniziata', async () => {
  const { room, all } = await table(3);
  assert.equal((await post('/api/join', { name: 'g1', code: room.code })).status, 400);
  assert.equal((await act(all[1], 'addCard', { text: 'il motorino di Gianni' })).status, 200);
  assert.equal((await act(all[2], 'addCard', { text: 'Il motorino di Gianni' })).status, 400);
  await act(all[0], 'start');
  assert.ok([...room.answers, ...room.players.flatMap(p => p.hand)].includes('il motorino di Gianni'));
  const [, others] = split(room, all);
  assert.equal((await act(others[0], 'swap', { round: room.round })).status, 400);
  const p = room.players.find(x => x.token === others[0].token);
  p.score = 1;
  const old = [...p.hand];
  assert.equal((await act(others[0], 'swap', { round: room.round })).status, 200);
  assert.equal(p.score, 0);
  assert.ok(p.hand.length === 8 && !p.hand.some(c => old.includes(c)));
  const late = await post('/api/join', { name: 'Tardi', code: room.code });
  assert.equal((await seen(late)).hand.length, 8);
  assert.equal((await post('/api/act', { ...late, type: 'constructor' })).status, 400);
  assert.equal((await post('/api/join', { name: 'X', code: 'QQQQ' })).status, 404);
});
