// node tests/generateurs.test.mjs — génère des milliers de questions et vérifie leur cohérence.
import { MODULES, generate, themesDisponibles, setBanque } from '../js/gen/index.js';
import { verifier, normaliser } from '../js/fr/check.js';
import { diagnostiquer } from '../js/feedback.js';
let fail = 0, n = 0;
const err = (m, q, x) => { fail++; if (fail < 40) console.log('ÉCHEC', m, q.module + '/' + q.theme, x ?? '', JSON.stringify({ p: q.phrase, a: q.attenduTxt, acc: q.accept, ch: q.choices && q.choices.map(c => c.txt) })); };
setBanque([
  { id: 'i1', type: 'choix', theme: 'Mes verbes', niv: 6, enonce: 'Il ___ beau.', choix: ['fait', 'fais', 'fai'], reponses: ['fait'], explication: 'Il → fait' },
  { id: 'i2', type: 'texte', theme: 'Mes verbes', niv: 0, enonce: 'Nous (aller) ___ au parc.', reponses: ['allons', 'nous allons'] },
  { id: 'i3', type: 'mots', theme: 'Adjectifs', niv: 5, enonce: 'Le *petit* chat *noir* dort.' },
]);
for (const m of MODULES) for (const niveau of [5, 6, 7, 8]) for (const t of themesDisponibles(m.id, niveau)) for (const d of [1, 2, 3]) {
  for (let i = 0; i < 25; i++) {
    let q;
    try { q = generate(m.id, t, { d, niveau }); } catch (e) { err('génération ' + e.message, { module: m.id, theme: t }); break; }
    n++;
    if (q.niv > niveau && !m.perso) err('niveau trop élevé ' + q.niv + '>' + niveau, q);
    if (!q.attenduTxt) err('attendu vide', q);
    if (q.answerType === 'choice') {
      if (!(q.answer >= 0 && q.answer < q.choices.length)) err('réponse hors choix', q);
      if (q.choices.length < 2) err('moins de 2 choix', q);
      if (new Set(q.choices.map(c => normaliser(c.txt))).size !== q.choices.length) err('choix en double', q);
      if (verifier(q, q.answer).status !== 'correct') err('bonne réponse refusée', q);
      if (q.pieges && q.pieges[q.answer]) err('piège sur la bonne réponse', q);
      q.choices.forEach((c, i) => { if (i !== q.answer && verifier(q, i).status === 'correct') err('mauvaise acceptée', q); });
    } else if (q.answerType === 'text') {
      if (!q.accept.length) err('aucune réponse acceptée', q);
      for (const a of q.accept) if (verifier(q, a).status !== 'correct') err('réponse acceptée refusée', q, a);
      for (const k of Object.keys(q.pieges || {})) if (q.accept.map(normaliser).includes(k)) err('piège = réponse acceptée', q, k);
      for (const [k, code] of Object.entries(q.pieges || {})) { const dg = diagnostiquer(q, k); if (!dg) err('piège sans diagnostic ' + code, q, k); }
    } else if (q.answerType === 'mots') {
      if (!q.answer.length) err('aucun mot attendu', q);
      if (q.answer.some(i => !q.tokens[i] || !q.tokens[i].cliquable)) err('mot attendu non cliquable', q);
      if (verifier(q, q.answer).status !== 'correct') err('mots refusés', q);
    } else err('type inconnu ' + q.answerType, q);
    if (/undefined|NaN|\[object/.test(JSON.stringify([q.prompt, q.phrase, q.attenduTxt, q.explication]))) err('texte suspect', q);
  }
}
console.log(fail ? `${fail} échec(s) sur ${n} questions` : `Générateurs : ${n} questions vérifiées ✔`);
process.exit(fail ? 1 : 0);
