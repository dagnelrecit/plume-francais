// node tests/francais.test.mjs — formes de référence (Bescherelle) et correction des réponses
import * as C from '../js/fr/conjugaison.js';
import { verifier, normaliser } from '../js/fr/check.js';
import { diagnostiquer } from '../js/feedback.js';
import { generate } from '../js/gen/index.js';
import { lireCsv, itemsDepuisCsv } from '../js/csv.js';
let fail = 0; const ok = (n, c, x) => { if (!c) { fail++; console.log('ÉCHEC', n, x ?? ''); } };
const F = (v, t, p, s) => C.conjuguer(v, t, p, s);
const attendu = [
  ['avoir', 'present', 5, 'ont'], ['être', 'imparfait', 3, 'étions'], ['aller', 'futur', 0, 'irai'], ['faire', 'present', 4, 'faites'], ['dire', 'present', 4, 'dites'],
  ['manger', 'imparfait', 3, 'mangions'], ['manger', 'present', 3, 'mangeons'], ['commencer', 'imparfait', 2, 'commençait'], ['commencer', 'passeSimple', 5, 'commencèrent'],
  ['finir', 'present', 5, 'finissent'], ['finir', 'passeSimple', 3, 'finîmes'], ['venir', 'passeSimple', 2, 'vint'], ['tenir', 'passeSimple', 3, 'tînmes'],
  ['pouvoir', 'futur', 3, 'pourrons'], ['voir', 'futur', 2, 'verra'], ['envoyer', 'futur', 0, 'enverrai'], ['courir', 'conditionnel', 5, 'courraient'], ['mourir', 'present', 2, 'meurt'],
  ['céder', 'present', 5, 'cèdent'], ['lever', 'futur', 0, 'lèverai'], ['appeler', 'present', 0, 'appelle'], ['jeter', 'futur', 3, 'jetterons'], ['employer', 'present', 2, 'emploie'],
  ['vouloir', 'subjonctif', 5, 'veuillent'], ['savoir', 'subjonctif', 3, 'sachions'], ['prendre', 'subjonctif', 0, 'prenne'], ['devoir', 'subjonctif', 2, 'doive'], ['voir', 'subjonctif', 3, 'voyions'],
  ['aimer', 'imperatif', 1, 'aime'], ['aller', 'imperatif', 1, 'va'], ['savoir', 'imperatif', 4, 'sachez'], ['finir', 'imperatif', 3, 'finissons'],
  ['vivre', 'passeSimple', 2, 'vécut'], ['écrire', 'passeSimple', 5, 'écrivirent'], ['sortir', 'present', 1, 'sors'],
];
attendu.forEach(([v, t, p, f]) => ok(`${v} ${t} ${p}`, F(v, t, p)[0] === f, F(v, t, p)));
ok('céder futur : 2 graphies', F('céder', 'futur', 0).join() === 'céderai,cèderai');
ok('payer : 2 graphies', F('payer', 'present', 0).join() === 'paie,paye');
ok('passé composé être + accord', F('aller', 'passeCompose', 5, { g: 'f', n: 'p' })[0] === 'sont allées');
ok('PQP', F('venir', 'plusQueParfait', 0, { g: 'f', n: 's' })[0] === 'étais venue');
ok('futur antérieur avoir', F('prendre', 'futurAnterieur', 3)[0] === 'aurons pris');
ok('pp devoir', C.accordPP('devoir', 'f', 'p') === 'dues' && C.participePasse('devoir') === 'dû');
ok('ppr', C.participePresent('savoir') === 'sachant' && C.participePresent('commencer') === 'commençant');
ok('pas d\'impératif pour pouvoir', F('pouvoir', 'imperatif', 1).length === 0);
ok('élision', C.avecPronom({ txt: 'je', p: 0 }, 'aime', 'present') === "j'aime" && C.avecPronom({ txt: 'il', p: 2 }, 'aime', 'subjonctif') === "qu'il aime");
ok('niveaux PFEQ', C.niveauVerbeTemps('aimer', 'passeSimple') === 7 && C.niveauVerbeTemps('finir', 'subjonctif') === 8 && C.niveauVerbeTemps('courir', 'futur') === 8 && C.niveauVerbeTemps('vouloir', 'present') === 6);
// Annexe 8 : au primaire, seuls les verbes du tableau (cumulatif)
const ANNEXE = { 5: ['avoir', 'être', 'aimer', 'manger', 'commencer', 'aller', 'dire', 'faire', 'finir', 'ouvrir', 'partir', 'tenir', 'venir'] };
ANNEXE[6] = [...ANNEXE[5], 'devoir', 'mettre', 'pouvoir', 'prendre', 'rendre', 'savoir', 'voir', 'vouloir'];
for (const niv of [5, 6]) for (const t of ['present', 'imparfait', 'futur', 'conditionnel', 'passeCompose', 'imperatif']) {
  const permis = C.VERBES.filter((v) => C.niveauVerbeTemps(v, t) <= niv);
  ok(`annexe ${niv}e ${t}`, permis.every((v) => ANNEXE[niv].includes(v)), permis.filter((v) => !ANNEXE[niv].includes(v)));
}
ok('6e = tout le tableau (présent)', ANNEXE[6].every((v) => C.niveauVerbeTemps(v, 'present') <= 6));
for (let i = 0; i < 400; i++) for (const niv of [5, 6]) for (const th of ['present', 'futur', 'composes', 'imperatif', 'participes', 'auxiliaire', 'contexte', 'identifier', 'particularites']) {
  const g = generate('m1', th, { d: 1 + (i % 3), niveau: niv });
  const inf = (/\(([^)]+)\)/.exec(g.phrase || '') || [])[1] || (/^(\S+) ·/.exec(g.questionTxt || '') || [])[1];
  if (inf && !ANNEXE[niv].includes(inf)) { ok(`verbe hors annexe en ${niv}e (${th})`, false, inf); break; }
}
// Correction
ok('normaliser', normaliser("  J’ai   Fini. ") === "j'ai fini");
const q = { answerType: 'text', accept: ['finirons', 'nous finirons'] };
ok('texte correct', verifier(q, 'Nous  finirons').status === 'correct');
ok('accent', verifier({ answerType: 'text', accept: ['cèdent'] }, 'cedent').status === 'accent');
ok('mots', verifier({ answerType: 'mots', answer: [1, 3] }, [3, 1]).status === 'correct' && verifier({ answerType: 'mots', answer: [1, 3] }, [1]).status === 'wrong');
// Diagnostic futur / conditionnel sur une vraie question
let trouve = false;
for (let i = 0; i < 200 && !trouve; i++) {
  const g = generate('m1', 'futur', { d: 3, niveau: 6 });
  const cond = Object.entries(g.pieges).find(([, c]) => c === 'futurCond');
  if (cond) { trouve = true; ok('diag futurCond', diagnostiquer(g, cond[0]).code === 'futurCond'); }
}
ok('piège futur/conditionnel présent', trouve);
// CSV de la banque
const csv = '﻿type;theme;niveau;consigne;enonce;bonne_reponse;autres_reponses;explication\nchoix;Homo;6;;"Il ___ faim; vraiment";a;à|as;avait\nmots;Adj;5;;Le *petit* chat.;;;\n';
const items = itemsDepuisCsv(lireCsv(csv));
ok('CSV', items.length === 2 && items[0].enonce === 'Il ___ faim; vraiment' && items[0].choix.join() === 'a,à,as' && items[1].type === 'mots', items);
console.log(fail ? `${fail} échec(s)` : 'Français : tous les tests passent ✔');
process.exit(fail ? 1 : 0);
