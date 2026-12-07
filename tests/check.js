// Checks the content in data.js: every quote is really in its pasuk, phrase splits
// add up, every question has 4 different options, ids are unique, and links resolve.
// Run: node tests/check.js
const fs = require('fs'), path = require('path');
global.window = {};
eval(fs.readFileSync(path.join(__dirname, '..', 'data.js'), 'utf8'));
const D = window.DATA;
eval(fs.readFileSync(path.join(__dirname, '..', 'heb.js'), 'utf8'));
let errors = 0;
const fail = (m) => { errors++; console.log('✗ ' + m); };
const norm = (s) => s.replace(/־/g, ' ').replace(/\s+/g, ' ').trim();
const P = {};
for (const p of D.pesukim) {
  const words = HEB.clean(p.t).split(' ');
  const n = p.s.reduce((a, x) => a + x[0], 0);
  if (n !== words.length) fail(`${p.r}: phrases cover ${n} words but the pasuk has ${words.length}`);
  P[p.r] = norm(HEB.clean(p.t));
}
function inPasuk(where, r, q) {
  if (!P[r]) return fail(`${where}: no pasuk ${r}`);
  let from = 0;
  for (const part of q.split('…').map(norm).filter(Boolean)) {
    const i = P[r].indexOf(part, from);
    if (i < 0) return fail(`${where}: “${part}” is not in ${r}`);
    from = i + part.length;
  }
}
const ids = new Set();
const uid = (id, where) => { if (ids.has(id)) fail(`duplicate id ${id} (${where})`); ids.add(id); };
D.words.forEach(([h, e, r]) => inPasuk('word ' + h, r, h));
D.miAmar.forEach(m => { uid(m.id, 'miAmar'); inPasuk(m.id, m.r, m.q);
  if (!D.people[m.from] || !D.people[m.to]) fail(`${m.id}: unknown person`); });
D.alMi.forEach(a => { uid(a.id, 'alMi'); inPasuk(a.id, a.r, a.q); });
D.lamadnu.forEach(l => { uid(l.id, 'lamadnu'); inPasuk(l.id, l.r, l.src); });
const rashiIds = new Set(D.rashi.map(r => (uid(r.id, 'rashi'), r.id)));
D.rashi.forEach(r => { if (!P[r.r]) fail(`${r.id}: no pasuk ${r.r}`); });
const mefIds = new Set(D.mef.map(m => (uid(m.id, 'mef'), m.id)));
D.mef.forEach(m => { if (!D.mefarshim[m.who]) fail(`${m.id}: unknown mefaresh`); if (!P[m.r]) fail(`${m.id}: no pasuk ${m.r}`); });
const opts = (q) => { if (q.o.length !== 4) fail(`${q.id}: needs 4 options`);
  if (new Set(q.o).size !== q.o.length) fail(`${q.id}: options repeat`); };
D.rashiQ.forEach(q => { uid(q.id, 'rashiQ'); opts(q); if (!rashiIds.has(q.rashi)) fail(`${q.id}: no rashi ${q.rashi}`); });
D.mefQ.forEach(q => { uid(q.id, 'mefQ'); opts(q); if (!mefIds.has(q.mef)) fail(`${q.id}: no mef ${q.mef}`); });
// distractor pools must be big enough
const ans = new Set(D.alMi.map(a => a.a)); if (ans.size < 6) fail('alMi needs more different answers');
console.log(`${D.pesukim.length} pesukim, ${D.words.length} words, ${D.miAmar.length} mi amar, ${D.alMi.length} al mi, ` +
  `${D.rashi.length} rashis / ${D.rashiQ.length} questions, ${D.mef.length} mefarshim / ${D.mefQ.length} questions, ` +
  `${D.lamadnu.length} lamadnu, ${D.story.length} story steps`);
console.log(errors ? `${errors} problem(s)` : 'All content checks passed ✓');
process.exit(errors ? 1 : 0);
