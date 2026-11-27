/**
 * Module 2 — Accords : groupe du nom, pluriel, féminin, sujet-verbe, participe passé, attribut.
 */
import * as C from '../fr/conjugaison.js';
import { NOMS, ADJECTIFS, NOMS_GENRE, SUJET_VERBE, PP_ETRE, PP_AVOIR, ATTRIBUTS, NOMS_ANIMES, ADJ_PERSONNES, ADJ_CHOSES } from '../../data/banque-accords.js';
import { choice, shuffle, esc, maj, pickNiveau, choix, piegesTexte, phraseATrou, contenuCrochets, sansCrochets } from './util.js';

const enChoix = (ctx) => ctx.d === 1 || (ctx.d === 2 && Math.random() < 0.5);
const VOY = /^[aâàeéèêiîoôuûhœ]/i;
const nomGN = { m: 'masculin', f: 'féminin', s: 'singulier', p: 'pluriel' };

function texteQ(base, ctx, bonne, pieges, acceptes = [bonne]) {
  if (enChoix(ctx)) return { ...base, ...choix(bonne, shuffle(pieges)) };
  return { ...base, answerType: 'text', accept: acceptes, pieges: piegesTexte(acceptes, pieges) };
}

/* ------------------------------------------------------------------ */
/* Pluriel des noms et des adjectifs                                   */
/* ------------------------------------------------------------------ */
const REGLE_PLURIEL = {
  al: 'Les mots en <b>-al</b> font leur pluriel en <b>-aux</b> (cheval → chevaux)…', alS: '… sauf quelques mots qui prennent un <b>s</b> : bal, carnaval, chacal, festival, récital, régal (et les adjectifs naval, bancal, natal…).',
  eau: 'Les mots en <b>-eau</b> prennent un <b>x</b> au pluriel.', eu: 'Les mots en <b>-eu</b> prennent un <b>x</b> au pluriel…', euS: '… sauf pneu, bleu, émeu, qui prennent un <b>s</b>.',
  ou: 'Les mots en <b>-ou</b> prennent un <b>s</b>, sauf 7 mots qui prennent un <b>x</b> : bijou, caillou, chou, genou, hibou, joujou, pou.', ouS: 'Les mots en <b>-ou</b> prennent un <b>s</b> (sauf bijou, caillou, chou, genou, hibou, joujou, pou).',
  ail: 'Les mots en <b>-ail</b> prennent un <b>s</b>, sauf quelques-uns qui font <b>-aux</b> : bail, corail, émail, soupirail, travail, vitrail.', ailS: 'Les mots en <b>-ail</b> prennent généralement un <b>s</b> (détails, chandails).',
  inv: 'Un mot qui se termine déjà par <b>-s, -x ou -z</b> ne change pas au pluriel.', irr: 'Ce mot a un pluriel irrégulier, à mémoriser.',
  s: 'La plupart des noms et des adjectifs prennent un <b>s</b> au pluriel.',
};
function genPluriel(ctx) {
  const adj = Math.random() < 0.3;
  let mot, bonne, regle, niv;
  if (adj) {
    const a = pickNiveau(ADJECTIFS.filter((x) => x[5] === 'al' || x[5] === 'alS' || x[5] === 'eux' || x[0].endsWith('eau') || (x[4] <= 6 && !x[5])).map((x) => ({ x, niv: x[4] })), ctx).x;
    mot = a[0]; bonne = a[2]; niv = a[4]; regle = a[5] === 'al' ? 'al' : a[5] === 'alS' ? 'alS' : /[sx]$/.test(mot) ? 'inv' : mot.endsWith('eau') ? 'eau' : 's';
  } else {
    const n = pickNiveau(NOMS.filter((x) => x[2]).map((x) => ({ x, niv: x[3] })), ctx).x;
    mot = n[0]; bonne = n[2]; niv = n[3]; regle = n[4];
  }
  const p = [];
  const code = ['al', 'alS', 'ail', 'ailS'].includes(regle) ? 'plurielAL' : ['ou', 'ouS'].includes(regle) ? 'plurielOU' : regle === 'inv' ? 'plurielInv' : 'plurielS';
  p.push({ txt: mot + 's', code }, { txt: mot, code: 'plurielS' });
  if (/[aeiouéè]$/.test(mot)) p.push({ txt: mot + 'x', code });
  if (/al$/.test(mot)) p.push({ txt: mot.slice(0, -2) + 'aux', code: 'plurielAL' }, { txt: mot + 's', code: 'plurielAL' });
  if (/ail$/.test(mot)) p.push({ txt: mot.slice(0, -3) + 'aux', code: 'plurielAL' }, { txt: mot + 's', code: 'plurielAL' });
  if (/[sxz]$/.test(mot)) p.push({ txt: mot + 'es', code: 'plurielInv' });
  if (mot === 'œil') p.push({ txt: 'œils', code: 'plurielS' }, { txt: 'œux', code: 'plurielS' });
  const base = {
    prompt: `Écris ${adj ? 'cet adjectif (masculin)' : 'ce nom'} au <b>pluriel</b>.`, phrase: `${adj ? '' : (NOMS.find((x) => x[0] === mot) || [])[1] === 'f' ? 'une ' : (VOY.test(mot) ? 'un ' : 'un ')}<b>${esc(mot)}</b> → ${adj ? '' : 'des '}<span class="trou">_____</span>`,
    attenduTxt: bonne, questionTxt: `pluriel de ${mot}`, niv, reponseHtml: esc(bonne),
    explication: { regle: REGLE_PLURIEL[regle] || REGLE_PLURIEL.s, etapes: [`${esc(mot)} → <b>${esc(bonne)}</b>`] },
    coupDePouce: `Regarde la finale du mot : -${esc(mot.slice(-3))}.`,
  };
  return texteQ(base, ctx, bonne, p);
}

/* ------------------------------------------------------------------ */
/* Féminin                                                             */
/* ------------------------------------------------------------------ */
const REGLE_FEMININ = {
  e: 'Un mot qui se termine déjà par <b>e</b> ne change pas au féminin; sinon, on ajoute généralement un <b>e</b>.', eux: '<b>-eux</b> devient <b>-euse</b> (heureux → heureuse).',
  if: '<b>-f</b> devient <b>-ve</b> (sportif → sportive, neuf → neuve).', er: '<b>-er</b> devient <b>-ère</b> (léger → légère).',
  double: 'Plusieurs mots <b>doublent la consonne finale</b> avant le e : -el → -elle, -en → -enne, -on → -onne, -il → -ille, -et → -ette, -s → -sse.',
  et: 'Quelques mots en <b>-et</b> font <b>-ète</b> : complet, incomplet, concret, discret, inquiet, secret.', eur: '<b>-eur</b> devient souvent <b>-euse</b> (danseur → danseuse).',
  teur: '<b>-teur</b> devient souvent <b>-trice</b> (acteur → actrice).', irr: 'Ce mot a un féminin particulier, à mémoriser.', al: 'On ajoute un <b>e</b> (national → nationale).', alS: 'On ajoute un <b>e</b>.',
};
function genFeminin(ctx) {
  const nom = Math.random() < 0.4;
  let m, f, regle, niv;
  if (nom) { const x = pickNiveau(NOMS_GENRE.map((x) => ({ x, niv: x[2] })), ctx).x; [m, f] = x; regle = x[3]; niv = x[2]; }
  else { const x = pickNiveau(ADJECTIFS.filter((a) => a[5]).map((x) => ({ x, niv: x[4] })), ctx).x; m = x[0]; f = x[1]; regle = x[5]; niv = x[4]; }
  const p = [];
  const ajout = (cond, txt) => { if (cond && txt !== m) p.push({ txt, code: 'feminin' }); };
  ajout(!/e$/.test(m), m + 'e');
  ajout(/e$/.test(m), m + 'sse');
  ajout(/x$/.test(m), m.replace(/x$/, 'se'));
  ajout(/[nlts]$/.test(m), m.replace(/(.)$/, '$1$1e'));
  ajout(/[nlt]{2}e$/.test(f), m + 'e');
  ajout(/f$/.test(m), m + 'e');
  ajout(/eur$/.test(m), m.replace(/eur$/, f.endsWith('rice') ? 'euse' : 'rice'));
  ajout(/er$/.test(m), m + 'e');
  ajout(/et$/.test(m), m + 'te');
  p.push({ txt: m, code: 'feminin' });
  const base = {
    prompt: `Écris ${nom ? 'ce nom' : 'cet adjectif'} au <b>féminin</b>.`, phrase: `${nom ? 'un ' : ''}<b>${esc(m)}</b> → ${nom ? 'une ' : ''}<span class="trou">_____</span>`,
    attenduTxt: f, questionTxt: `féminin de ${m}`, niv, reponseHtml: esc(f),
    explication: { regle: REGLE_FEMININ[regle] || REGLE_FEMININ.e, etapes: [`${esc(m)} → <b>${esc(f)}</b>`] }, coupDePouce: `Observe la finale : -${esc(m.slice(-3))}.`,
  };
  return texteQ(base, ctx, f, p);
}

/* ------------------------------------------------------------------ */
/* Accord dans le groupe du nom                                        */
/* ------------------------------------------------------------------ */
const ANTEPOSES = new Set(['grand', 'petit', 'joli', 'beau', 'nouveau', 'vieux', 'bon', 'gros', 'premier', 'dernier']);
function detSing(type, g, mot) {
  const v = VOY.test(mot);
  return { le: g === 'm' ? (v ? "l'" : 'le') : (v ? "l'" : 'la'), un: g === 'm' ? 'un' : 'une', ce: g === 'm' ? (v ? 'cet' : 'ce') : 'cette', mon: g === 'm' || v ? 'mon' : 'ma', son: g === 'm' || v ? 'son' : 'sa' }[type];
}
const DET_PL = { le: 'les', un: 'des', ce: 'ces', mon: 'mes', son: 'ses' };
const colle = (d, mot) => (d.endsWith("'") ? d + mot : d + ' ' + mot);

function genGN(ctx) {
  const versFeminin = ctx.niveau >= 5 && Math.random() < 0.3;
  let det = choice(['le', 'un', 'ce', 'mon', 'son']);
  const anime = versFeminin || Math.random() < 0.4;
  const adjOk = ADJECTIFS.filter((x) => (anime ? ADJ_PERSONNES : ADJ_CHOSES).includes(x[0]));
  const adj = pickNiveau(adjOk.map((x) => ({ x, niv: x[4] })), ctx).x;
  const ante = ANTEPOSES.has(adj[0]);
  if (ante && det === 'un' && !versFeminin) det = 'le'; // « des » devient « de » devant un adjectif : on l'évite
  let sing, cible, regle, pieges = [], niv = adj[4];
  if (versFeminin) {
    const ng = pickNiveau(NOMS_GENRE.filter((x) => !ante || !VOY.test(x[0])).map((x) => ({ x, niv: x[2] })), ctx).x;
    niv = Math.max(niv, ng[2]);
    const [nm, nf] = ng;
    const dM = detSing(det, 'm', ante ? adj[0] : nm), dF = detSing(det, 'f', ante ? adj[1] : nf);
    sing = ante ? colle(dM, adj[0] + ' ' + nm) : colle(dM, nm + ' ' + adj[0]);
    cible = ante ? colle(dF, adj[1] + ' ' + nf) : colle(dF, nf + ' ' + adj[1]);
    regle = 'féminin';
    const faux = ante ? colle(dF, adj[0] + ' ' + nf) : colle(dF, nf + ' ' + adj[0]);
    pieges.push({ txt: faux, code: 'gnAccord' }, { txt: ante ? colle(dM, adj[1] + ' ' + nf) : colle(dM, nf + ' ' + adj[1]), code: 'gnAccord' }, { txt: ante ? colle(dF, adj[1] + ' ' + nm) : colle(dF, nm + ' ' + adj[1]), code: 'gnAccord' });
    if (adj[0] === adj[1]) pieges.push({ txt: ante ? colle(dF, adj[0] + 'e ' + nf) : colle(dF, nf + ' ' + adj[0] + 'e'), code: 'feminin' });
  } else {
    const nomsOk = NOMS.filter((x) => (x[3] || 5) <= ctx.niveau && NOMS_ANIMES.includes(x[0]) === anime && (!ante || !VOY.test(x[0])) && (ctx.d === 3 || !x[4] || ['eau', 'al', 'eu'].includes(x[4])));
    const n = choice(nomsOk);
    niv = Math.max(niv, n[3] || 5);
    const g = n[1], pl = n[2] || n[0] + 's';
    const aS = g === 'f' ? adj[1] : adj[0], aP = g === 'f' ? adj[3] : adj[2];
    const d = detSing(det, g, ante ? aS : n[0]);
    sing = ante ? colle(d, aS + ' ' + n[0]) : colle(d, n[0] + ' ' + aS);
    cible = ante ? `${DET_PL[det]} ${aP} ${pl}` : `${DET_PL[det]} ${pl} ${aP}`;
    regle = 'pluriel';
    pieges.push({ txt: ante ? `${DET_PL[det]} ${aS} ${pl}` : `${DET_PL[det]} ${pl} ${aS}`, code: 'gnAccord' }, { txt: ante ? `${DET_PL[det]} ${aP} ${n[0]}` : `${DET_PL[det]} ${n[0]} ${aP}`, code: 'gnAccord' });
    if (n[2] && n[2] !== n[0] + 's') pieges.push({ txt: ante ? `${DET_PL[det]} ${aP} ${n[0]}s` : `${DET_PL[det]} ${n[0]}s ${aP}`, code: n[4] === 'al' || n[4] === 'ail' ? 'plurielAL' : n[4] === 'ou' ? 'plurielOU' : n[4] === 'inv' ? 'plurielInv' : 'plurielS' });
    if (/al$/.test(aS) && aP !== aS + 's') pieges.push({ txt: ante ? `${DET_PL[det]} ${aS}s ${pl}` : `${DET_PL[det]} ${pl} ${aS}s`, code: /al$/.test(aS) ? 'plurielAL' : 'plurielInv' });
  }
  const base = {
    prompt: `Récris ce groupe du nom au <b>${regle}</b>. Accorde le déterminant, le nom et l'adjectif.`, phrase: `<b>${esc(sing)}</b> → <span class="trou">_____</span>`,
    attenduTxt: cible, questionTxt: `GN au ${regle} : ${sing}`, niv, reponseHtml: esc(cible),
    explication: { regle: 'Dans le groupe du nom, le <b>nom noyau</b> donne son genre et son nombre au <b>déterminant</b> et à l\'<b>adjectif</b>.', etapes: [`Noyau : le nom, mis au ${regle}.`, `Le déterminant et l'adjectif s'accordent avec lui : <b>${esc(cible)}</b>.`] },
    coupDePouce: 'Trouve le nom noyau, mets-le au ' + regle + ', puis accorde les mots qui l\'accompagnent.',
  };
  return texteQ(base, ctx, cible, pieges);
}

/* ------------------------------------------------------------------ */
/* Accord du verbe avec le sujet                                       */
/* ------------------------------------------------------------------ */
const CODE_SV = { proche: 'svProche', ecran: 'svEcran', inverse: 'svInverse', qui: 'svQui', multiple: 'svMultiple', eloigne: 'svEloigne', simple: 'personne' };
function genSujetVerbe(ctx) {
  const it = pickNiveau(SUJET_VERBE, ctx);
  const brut = contenuCrochets(it.t);
  const pron = /^se /.test(brut);
  const inf = it.v || brut.replace(/^se /, '');
  const pref = (f, p) => (pron ? ((p === 2 || p === 5) ? (VOY.test(f) ? "s'" : 'se ') : '') + f : f);
  const forme = (p) => pref(C.conjuguer(inf, it.temps, p)[0], p);
  const bonne = forme(it.p);
  const piege = CODE_SV[it.piege] || 'personne';
  const autreP = it.p === 2 ? 5 : it.p === 5 ? 2 : 2;
  const pieges = [{ txt: forme(autreP), code: piege }];
  [0, 1, 2, 3, 4, 5].filter((p) => p !== it.p && p !== autreP).forEach((p) => pieges.push({ txt: forme(p), code: it.piege === 'qui' || it.piege === 'multiple' ? piege : 'personne' }));
  const debut = /^\s*\[/.test(it.t);
  const nomP = ['1re pers. du singulier', '2e pers. du singulier', '3e pers. du singulier', '1re pers. du pluriel', '2e pers. du pluriel', '3e pers. du pluriel'][it.p];
  const base = {
    prompt: `Accorde le verbe entre parenthèses avec son sujet (<b>${esc(C.TEMPS[it.temps].label)}</b>).`,
    phrase: phraseATrou(it.t, `<span class="trou">_____</span> <span class="infinitif">(${esc(brut)})</span>`), attenduTxt: bonne, questionTxt: sansCrochets(it.t, `___ (${brut})`), niv: it.niv,
    reponseHtml: esc(debut ? maj(bonne) : bonne),
    explication: { regle: 'Le verbe s\'accorde en personne et en nombre avec le <b>noyau du sujet</b>. Pour trouver le sujet, encadre-le par « C\'est… qui » ou remplace-le par un pronom.',
      etapes: [`Sujet : <b>${esc(it.sujet)}</b> → ${esc(nomP)}.`, `Verbe : <b>${esc(bonne)}</b>.`], tableau: null },
    coupDePouce: 'Encadre le sujet avec « C\'est… qui » et remplace-le par un pronom (il, elle, ils, elles…).',
  };
  const q = texteQ(base, ctx, bonne, pieges);
  if (debut && q.choices) q.choices = q.choices.map((c) => ({ html: esc(maj(c.txt)), txt: maj(c.txt) }));
  return q;
}

/* ------------------------------------------------------------------ */
/* Participe passé (être / avoir) et attribut du sujet                 */
/* ------------------------------------------------------------------ */
const ppForme = (it, inf, g, n) => (it.pp ? it.pp[(g === 'f' ? 1 : 0) + (n === 'p' ? 2 : 0)] : C.accordPP(inf, g, n));
function quatreFormes(it, inf) { return [['m', 's'], ['f', 's'], ['m', 'p'], ['f', 'p']].map(([g, n]) => ({ g, n, txt: ppForme(it, inf, g, n) })); }

function genPPEtre(ctx) {
  const it = pickNiveau(PP_ETRE, ctx);
  const inf = it.v || contenuCrochets(it.t);
  const bonne = ppForme(it, inf, it.g, it.n);
  const pieges = quatreFormes(it, inf).filter((f) => f.txt !== bonne).map((f) => ({ txt: f.txt, code: 'ppEtre' }));
  if (/er$/.test(inf)) pieges.push({ txt: inf, code: 'ppInfinitif' });
  const base = {
    prompt: 'Écris le <b>participe passé</b> correctement accordé.', phrase: phraseATrou(it.t, `<span class="trou">_____</span> <span class="infinitif">(${esc(inf)})</span>`),
    attenduTxt: bonne, questionTxt: sansCrochets(it.t, `___ (${inf})`), niv: it.niv, reponseHtml: esc(bonne),
    explication: { regle: 'Le participe passé employé avec <b>être</b> s\'accorde en genre et en nombre avec le <b>sujet</b>.', etapes: [`Sujet : <b>${esc(it.sujet)}</b> → ${nomGN[it.g]} ${nomGN[it.n]}.`, `Participe passé : <b>${esc(bonne)}</b>.`, ...(it.note ? [esc(it.note)] : [])] },
    coupDePouce: 'Qui est-ce qui « est » ? Trouve le sujet, puis son genre et son nombre.',
  };
  return texteQ(base, ctx, bonne, pieges);
}

function genPPAvoir(ctx) {
  const it = pickNiveau(PP_AVOIR, ctx);
  const inf = contenuCrochets(it.t);
  const accorde = it.accord === 'avant';
  const bonne = accorde ? C.accordPP(inf, it.g, it.n) : C.participePasse(inf);
  const pieges = [];
  quatreFormes({}, inf).forEach((f) => { if (f.txt !== bonne) pieges.push({ txt: f.txt, code: accorde ? 'ppAvoirAvant' : (f.g === it.g && f.n === it.n ? 'ppAvoirSujet' : 'ppAvoirApres') }); });
  if (/er$/.test(inf)) pieges.push({ txt: inf, code: 'ppInfinitif' });
  const base = {
    prompt: 'Écris le <b>participe passé</b> employé avec avoir (accordé seulement s\'il le faut).', phrase: phraseATrou(it.t, `<span class="trou">_____</span> <span class="infinitif">(${esc(inf)})</span>`),
    attenduTxt: bonne, questionTxt: sansCrochets(it.t, `___ (${inf})`), niv: it.niv, reponseHtml: esc(bonne),
    explication: { regle: 'Le participe passé employé avec <b>avoir</b> ne s\'accorde jamais avec le sujet. Il s\'accorde avec le <b>complément direct</b> seulement si celui-ci est placé <b>avant</b> le verbe.',
      etapes: [it.cd ? `Complément direct : <b>${esc(it.cd)}</b>, placé ${accorde ? '<b>avant</b> le verbe → accord' : '<b>après</b> le verbe → pas d\'accord'}.` : 'Il n\'y a pas de complément direct → pas d\'accord.', `Participe passé : <b>${esc(bonne)}</b>.`, ...(it.note ? [esc(it.note)] : [])] },
    coupDePouce: 'Cherche un complément direct (quelqu\'un / quelque chose) : est-il placé avant ou après le verbe?',
  };
  return texteQ(base, ctx, bonne, pieges);
}

function genAttribut(ctx) {
  const it = pickNiveau(ATTRIBUTS, ctx);
  const a = ADJECTIFS.find((x) => x[0] === it.adj) || [it.adj, it.adj + 'e', it.adj + 's', it.adj + 'es'];
  const formes = { ms: a[0], fs: a[1], mp: a[2], fp: a[3] };
  const bonne = formes[it.g + it.n];
  const pieges = Object.values(formes).filter((f) => f !== bonne).map((txt) => ({ txt, code: 'attribut' }));
  pieges.push({ txt: a[0] + 'e', code: 'feminin' }, { txt: a[1] + 's', code: 'attribut' });
  const base = {
    prompt: 'Accorde l\'<b>adjectif attribut</b> entre parenthèses.', phrase: phraseATrou(it.t, `<span class="trou">_____</span> <span class="infinitif">(${esc(it.adj)})</span>`),
    attenduTxt: bonne, questionTxt: sansCrochets(it.t, `___ (${it.adj})`), niv: it.niv, reponseHtml: esc(bonne),
    explication: { regle: 'L\'adjectif <b>attribut du sujet</b> (après être, sembler, devenir, paraître, rester…) s\'accorde en genre et en nombre avec le <b>sujet</b>.', etapes: [`Sujet : <b>${esc(it.sujet)}</b> → ${nomGN[it.g]} ${nomGN[it.n]}.`, `Adjectif : <b>${esc(bonne)}</b>.`, ...(it.note ? [esc(it.note)] : [])] },
    coupDePouce: 'Trouve le sujet du verbe attributif : l\'adjectif prend son genre et son nombre.',
  };
  return texteQ(base, ctx, bonne, pieges);
}

export const THEMES = {
  gn: { label: 'Accords dans le groupe du nom', gen: genGN },
  pluriel: { label: 'Pluriel des noms et adjectifs', gen: genPluriel },
  feminin: { label: 'Féminin des noms et adjectifs', gen: genFeminin },
  sujetVerbe: { label: 'Accord sujet-verbe', gen: genSujetVerbe },
  ppEtre: { label: 'Participe passé avec être', gen: genPPEtre },
  attribut: { label: 'Adjectif attribut du sujet', gen: genAttribut, niveauMin: 6 },
  ppAvoir: { label: 'Participe passé avec avoir', gen: genPPAvoir, niveauMin: 6 },
};
