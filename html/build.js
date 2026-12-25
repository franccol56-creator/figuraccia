// Unisce motore (server.js), carte, interfaccia e rete P2P in un solo file: node html/build.js
const fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b); if (i < 0 || j < i) throw new Error('Segnaposto mancante: ' + a); return [s.slice(0, i), s.slice(i, j), s.slice(j)]; };
const engine = cut(rd('../server.js'), 'const HAND', '/* ---------- HTTP')[1];
const { questions, answers } = require('../cards');
const [a, , b] = cut(rd('../public/index.html'), '/* <rete> */', '/* </rete> */');
const code = `const engine = (() => {
const randomInt = n => Math.floor(Math.random() * n);
const randomBytes = n => ({ toString: () => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => x.toString(16).padStart(2, '0')).join('') });
const deck = ${JSON.stringify({ questions, answers }, null, 1)};
${engine}
return { rooms, newRoom, addPlayer, findRoom, auth, actions, broadcast, tick };
})();
${rd('rete.js')}`;
const lib = `<script>/* PeerJS 1.5.4, licenza MIT, https://peerjs.com */\n${rd('peerjs.min.js').replace(/\/\/# sourceMappingURL.*/, '')}</script>\n`;
const [h, t] = [a.slice(0, a.lastIndexOf('<script>')), a.slice(a.lastIndexOf('<script>'))];
fs.writeFileSync(path.join(__dirname, '../docs/index.html'), h + lib + t + code + b);
