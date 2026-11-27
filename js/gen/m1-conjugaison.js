/**
 * Module 1 — Conjugaison (annexe 8 du primaire + PFEQ, 1er cycle du secondaire).
 */
import * as C from '../fr/conjugaison.js';
import { PHRASES_CONTEXTE } from '../../data/banque-conjugaison.js';
import { choice, shuffle, esc, maj, pickNiveau, choix, piegesTexte, phraseATrou, contenuCrochets, sansCrochets } from './util.js';

/* ------------------------------------------------------------------ */
/* Textes des règles                                                   */
/* ------------------------------------------------------------------ */
const REGLES = {
  present: 'Au <b>présent</b>, les verbes en -er prennent -e, -es, -e, -ons, -ez, -ent; les verbes comme <i>finir</i> prennent -is, -is, -it, -issons, -issez, -issent. Les verbes irréguliers (être, avoir, aller, faire…) se mémorisent.',
  imparfait: 'À l\'<b>imparfait</b>, on prend le radical de « nous » au présent (nous <u>finiss</u>ons) et on ajoute -ais, -ais, -ait, -ions, -iez, -aient. Seule exception : être (j\'étais).',
  futur: 'Au <b>futur simple</b>, on ajoute -ai, -as, -a, -ons, -ez, -ont au radical du futur, qui contient toujours un <b>r</b> (souvent l\'infinitif : j\'aimerai, je finirai). Radicaux irréguliers : aller → ir-, venir → viendr-, voir → verr-, faire → fer-…',
  conditionnel: 'Au <b>conditionnel présent</b>, on prend le radical du futur (avec son <b>r</b>) et on ajoute les terminaisons de l\'imparfait : -ais, -ais, -ait, -ions, -iez, -aient (je finirais).',
  passeSimple: 'Au <b>passé simple</b>, les verbes en -er prennent -ai, -as, -a, -âmes, -âtes, -èrent; les autres prennent -is, -is, -it… (il finit, il prit) ou -us, -us, -ut… (il voulut), ou -ins (il vint). C\'est le temps du récit écrit.',
  subjonctif: 'Au <b>subjonctif présent</b> (après « que »), on prend le radical de « ils » au présent (ils <u>finiss</u>ent) et on ajoute -e, -es, -e, -ions, -iez, -ent. Irréguliers : être, avoir, aller, faire, pouvoir, savoir, vouloir.',
  imperatif: 'L\'<b>impératif présent</b> n\'a que 3 personnes (tu, nous, vous) et pas de sujet. Les verbes en -er (et aller, ouvrir) ne prennent pas de s à la 2e personne du singulier : mange! va!',
  compose: (t) => `Le <b>${C.TEMPS[t].court}</b> est un temps composé : auxiliaire <b>avoir</b> ou <b>être</b> au ${C.TEMPS[C.TEMPS[t].aux].court} + <b>participe passé</b>. Avec être, le participe passé s'accorde avec le sujet.`,
};
const PARTICULARITES = {
  cer: 'Verbe en -cer : le c devient ç devant a et o (nous commençons, il commençait).',
  ger: 'Verbe en -ger : on ajoute un e après le g devant a et o (nous mangeons, il mangeait).',
  eAigu: 'Le é devient è devant une syllabe muette (je cède, ils cèdent). Au futur, « céderai » et « cèderai » (rectification de 1990) sont acceptés.',
  eMuet: 'Le e devient è devant une syllabe muette (je lève, je lèverai).',
  double: 'Verbe en -eler / -eter : on double la consonne devant un e muet (j\'appelle, je jette, j\'appellerai).',
  yer: 'Verbe en -oyer / -uyer : le y devient i devant un e muet (j\'emploie, j\'emploierai).',
  ayer: 'Verbe en -ayer : on peut garder le y ou le changer en i devant un e muet (je paie ou je paye).',
  envoyer: 'Envoyer : le y devient i devant un e muet, et le futur est irrégulier (j\'enverrai).',
  rr: 'Deux r au futur et au conditionnel : le radical se termine par r et on ajoute le r du futur (je courrai, il mourrait).',
  consonne: 'Au singulier du présent, le radical perd sa consonne finale (je sors, tu dors, il vit).',
};

/* ------------------------------------------------------------------ */
/* Outils                                                              */
/* ------------------------------------------------------------------ */
const sujetConj = (s) => ({ g: s.g, n: s.p === 4 ? null : s.n });
const formes = (inf, temps, s) => C.conjuguer(inf, temps, s.p, sujetConj(s));
function sujetsPour(inf, temps) {
  if (temps === 'imperatif') return [1, 3, 4].map((p) => ({ txt: '', p, g: null, n: p === 1 ? 's' : 'p' }));
  const compEtre = C.TEMPS[temps].aux && C.auxiliaire(inf) === 'être';
  return C.SUJETS.filter((s) => !(s.on && compEtre));
}
function acceptes(inf, temps, s) {
  const f = formes(inf, temps, s);
  if (temps === 'imperatif') return f;
  return [...f, ...f.map((x) => C.avecPronom(s, x, temps))];
}
const libellePersonne = (s, temps) => (temps === 'imperatif' ? ['', '2e personne du singulier (tu)', '', '1re personne du pluriel (nous)', '2e personne du pluriel (vous)'][s.p] : s.txt);

function choisirVerbe(ctx, temps, filtre = () => true) {
  const liste = C.VERBES.filter((v) => C.niveauVerbeTemps(v, temps) <= ctx.niveau && filtre(v));
  return pickNiveau(liste.map((v) => ({ v, niv: C.niveauVerbeTemps(v, temps), annexe: C.infoVerbe(v).annexe })), ctx,
    (x) => (ctx.d === 1 && !x.annexe ? x.niv + 1 : x.niv)).v;
}

/** Formes « pièges » connues pour une conjugaison (chaque piège porte un code d'erreur précis). */
export function piegesConj(inf, temps, s) {
  const out = [];
  const T = C.TEMPS[temps];
  const bonnes = formes(inf, temps, s);
  const bonne = bonnes[0];
  const info = C.infoVerbe(inf);
  const ajout = (txt, code) => { if (txt && !bonnes.includes(txt)) out.push({ txt, code }); };
  if (!T.aux && temps !== 'imperatif') {
    // Particularités orthographiques
    const r = inf.slice(0, -2);
    if (info.part === 'cer') ajout(bonne.replace('ç', 'c'), 'cer');
    if (info.part === 'ger') ajout(bonne.replace(/ge(?=[aâo])/, 'g'), 'ger');
    if (info.part === 'eAigu') ajout(bonne.replace('è', 'é'), 'accentGrave');
    if (info.part === 'eMuet') ajout(bonne.replace('è', 'e'), 'accentGrave');
    if (info.part === 'double') ajout(bonne.replace(/(ll|tt)/, (m) => m[0]), 'doublement');
    if (info.part === 'yer' || info.part === 'envoyer') ajout(bonne.replace(/i(?=e)/, 'y'), 'yI');
    if ((info.part === 'rr' || inf === 'voir' || inf === 'envoyer') && (temps === 'futur' || temps === 'conditionnel')) {
      ajout(bonne.replace('rr', 'r'), 'rrFutur');
      ajout(inf.replace(/r$/, '') + 'r' + bonne.replace(/^.*rr/, ''), 'rrFutur');
      if (inf === 'envoyer') ajout('envoyer' + bonne.replace(/^enverr/, ''), 'rrFutur');
      if (inf === 'voir') ajout('voir' + bonne.replace(/^verr/, ''), 'rrFutur');
    }
    if (info.groupe === 2 && ['present', 'imparfait', 'subjonctif'].includes(temps) && /iss/.test(bonne)) ajout(bonne.replace('iss', ''), 'finirIss');
    if (info.groupe === 2 && temps === 'present' && s.p === 5) ajout(r + 'ent', 'finirIss');
    // Futur ↔ conditionnel
    if (temps === 'futur') formes(inf, 'conditionnel', s).forEach((f) => ajout(f, 'futurCond'));
    if (temps === 'conditionnel') formes(inf, 'futur', s).forEach((f) => ajout(f, 'condFutur'));
    // Autres personnes du même temps
    [0, 1, 2, 3, 4, 5].filter((p) => p !== s.p).forEach((p) => C.conjuguer(inf, temps, p).forEach((f) => ajout(f, 'personne')));
    // Autres temps simples
    C.SIMPLES.filter((t) => t !== temps).forEach((t) => formes(inf, t, s).forEach((f) => ajout(f, 'autreTemps')));
  } else if (T.aux) {
    const aux = C.auxiliaire(inf);
    const autreAux = aux === 'être' ? 'avoir' : 'être';
    const pp = C.participePasse(inf);
    C.conjuguer(autreAux, T.aux, s.p).forEach((a) => {
      ajout(`${a} ${autreAux === 'être' ? C.accordPP(inf, s.g || 'm', s.n || 's') : pp}`, 'auxiliaire');
      ajout(`${a} ${pp}`, 'auxiliaire');
    });
    const fAux = C.conjuguer(aux, T.aux, s.p)[0];
    if (aux === 'être') ajout(`${fAux} ${pp}`, 'accordEtre');
    if (/er$/.test(inf)) ajout(`${fAux} ${inf}`, 'ppInfinitif');
    if (aux === 'avoir' && /[iu]$/.test(pp)) ['t', 's'].forEach((l) => ajout(`${fAux} ${pp}${l}`, 'ppFinal'));
    if (aux === 'avoir' && /[st]$/.test(pp)) ajout(`${fAux} ${pp.slice(0, -1)}`, 'ppFinal');
    C.SIMPLES.filter((t) => t !== T.aux).forEach((t) => C.conjuguer(aux, t, s.p).forEach((a) => ajout(`${a} ${aux === 'être' ? C.accordPP(inf, s.g || 'm', s.n || 's') : pp}`, 'autreTemps')));
    [0, 1, 2, 3, 4, 5].filter((p) => p !== s.p).forEach((p) => ajout(`${C.conjuguer(aux, T.aux, p)[0]} ${aux === 'être' ? C.accordPP(inf, s.g || 'm', p >= 3 ? 'p' : 's') : pp}`, 'personne'));
  } else {
    // Impératif
    if (s.p === 1) { const pres = C.conjuguer(inf, 'present', 1)[0]; ajout(pres, 'imperatifS'); }
    [1, 3, 4].filter((p) => p !== s.p).forEach((p) => C.conjuguer(inf, 'imperatif', p).forEach((f) => ajout(f, 'personne')));
  }
  return out;
}

function tableauHtml(inf, temps, p) {
  const lignes = C.tableau(inf, temps);
  return `<table class="conj"><caption>${esc(inf)} — ${esc(C.TEMPS[temps].label)}</caption><tbody>${lignes.map((l) => `<tr class="${l.p === p ? 'cible' : ''}"><td>${esc(l.pronom)}</td><td><b>${esc(l.txt)}</b></td></tr>`).join('')}</tbody></table>`;
}
function explication(inf, temps, s, extra = '') {
  const info = C.infoVerbe(inf);
  const regle = C.TEMPS[temps].aux ? REGLES.compose(temps) : REGLES[temps];
  const etapes = [];
  if (C.TEMPS[temps].aux) {
    const aux = C.auxiliaire(inf);
    etapes.push(`Auxiliaire : <b>${aux}</b>${aux === 'être' ? ' (verbe de déplacement ou de changement d\'état)' : ''}, conjugué au ${C.TEMPS[C.TEMPS[temps].aux].court} : <b>${esc(C.conjuguer(aux, C.TEMPS[temps].aux, s.p)[0])}</b>.`);
    etapes.push(`Participe passé de « ${esc(inf)} » : <b>${esc(C.participePasse(inf))}</b>${aux === 'être' ? `, accordé avec le sujet${s.g ? ` (${s.g === 'f' ? 'féminin' : 'masculin'} ${s.n === 'p' ? 'pluriel' : 'singulier'})` : ''}` : ''}.`);
  } else if (info.groupe === 1 && temps !== 'imperatif') etapes.push(`« ${esc(inf)} » est un verbe en -er : radical <b>${esc(inf.slice(0, -2))}-</b>.`);
  else if (info.groupe === 2 && temps !== 'imperatif') etapes.push(`« ${esc(inf)} » se conjugue comme <i>finir</i>.`);
  else if (info.annexe || info.groupe === 3) etapes.push(`« ${esc(inf)} » est un verbe irrégulier : sa conjugaison se mémorise.`);
  if (info.part && PARTICULARITES[info.part]) etapes.push('⚠️ ' + PARTICULARITES[info.part]);
  if (extra) etapes.push(extra);
  return { regle, etapes, tableau: tableauHtml(inf, temps, s.p) };
}
function coupDePouce(inf, temps, s) {
  if (C.TEMPS[temps].aux) return `Ce verbe se conjugue avec l'auxiliaire <b>${C.auxiliaire(inf)}</b>.`;
  if (temps === 'futur' || temps === 'conditionnel') { const f = C.conjuguer(inf, 'futur', 2)[0]; return `Le radical du futur et du conditionnel de « ${esc(inf)} » est <b>${esc(f.slice(0, -1))}-</b>.`; }
  if (C.TERMINAISONS[temps]) return `Avec « ${esc(C.PRONOM_PERSONNE[s.p])} », la terminaison est <b>${C.TERMINAISONS[temps][s.p]}</b>.`;
  if (temps === 'imperatif' && s.p === 1) return C.infoVerbe(inf).groupe === 1 ? 'Verbe en -er à l\'impératif : pas de s avec « tu ».' : null;
  return null;
}

/** Question de conjugaison « directe » (verbe + temps + personne) */
function questionConj(ctx, temps, { verbe, sujet, forceChoix, forceTexte } = {}) {
  const inf = verbe || choisirVerbe(ctx, temps);
  const s = sujet || choice(sujetsPour(inf, temps));
  const bonnes = formes(inf, temps, s);
  if (!bonnes.length) throw new Error('Forme absente');
  const pieges = piegesConj(inf, temps, s);
  const pre = temps === 'imperatif' ? '' : C.prefixePronom(s, bonnes[0], temps);
  const enChoix = forceChoix || (!forceTexte && (ctx.d === 1 || (ctx.d === 2 && Math.random() < 0.5)));
  const phrase = `${pre ? `<span class="pronom">${esc(pre)}</span> ` : ''}<span class="trou">_____</span> <span class="infinitif">(${esc(inf)})</span>`;
  const base = {
    prompt: `Conjugue le verbe <b>${esc(inf)}</b> à l'<b>${esc(C.TEMPS[temps].label)}</b>${temps === 'imperatif' ? `, à la ${esc(libellePersonne(s, temps))}` : ''}.`.replace('à l\'<b>conditionnel', 'au <b>conditionnel').replace('à l\'<b>subjonctif', 'au <b>subjonctif'),
    phrase, attenduTxt: (pre ? pre + ' ' : '') + bonnes[0], questionTxt: `${inf} · ${C.TEMPS[temps].court} · ${pre || libellePersonne(s, temps)}`,
    explication: explication(inf, temps, s), coupDePouce: coupDePouce(inf, temps, s), niv: C.niveauVerbeTemps(inf, temps),
    reponseHtml: esc(bonnes[0]),
  };
  if (enChoix) {
    const prio = ['cer', 'ger', 'accentGrave', 'doublement', 'yI', 'rrFutur', 'finirIss', 'futurCond', 'condFutur', 'auxiliaire', 'accordEtre', 'imperatifS', 'ppInfinitif', 'ppFinal', 'personne', 'autreTemps'];
    const tri = shuffle(pieges).sort((a, b) => prio.indexOf(a.code) - prio.indexOf(b.code));
    return { ...base, ...choix(bonnes[0], tri) };
  }
  const acc = acceptes(inf, temps, s);
  const liste = [...pieges, ...(temps === 'imperatif' ? [] : pieges.map((x) => ({ txt: C.avecPronom(s, x.txt, temps), code: x.code })))];
  return { ...base, answerType: 'text', accept: acc, pieges: piegesTexte(acc, liste), placeholder: 'Écris le verbe conjugué…' };
}

/* ------------------------------------------------------------------ */
/* Thèmes                                                              */
/* ------------------------------------------------------------------ */
const simple = (temps) => ({ gen: (ctx) => questionConj(ctx, temps) });

function genComposes(ctx) {
  const t = choice(['passeCompose', 'passeCompose', 'plusQueParfait', 'futurAnterieur', 'conditionnelPasse']);
  return questionConj(ctx, t);
}

function genAuxiliaire(ctx) {
  const avecEtre = Math.random() < 0.5;
  const inf = choisirVerbe(ctx, 'passeCompose', (v) => (C.auxiliaire(v) === 'être') === avecEtre && v !== 'être' && v !== 'avoir');
  if (ctx.d === 1) {
    const q = choix(C.auxiliaire(inf), [{ txt: C.auxiliaire(inf) === 'être' ? 'avoir' : 'être', code: 'auxiliaire' }], { ordre: true });
    q.choices = [{ html: 'avoir', txt: 'avoir' }, { html: 'être', txt: 'être' }];
    q.answer = C.auxiliaire(inf) === 'avoir' ? 0 : 1;
    q.pieges = { [1 - q.answer]: 'auxiliaire' };
    return { ...q, prompt: `Quel auxiliaire utilise le verbe <b>${esc(inf)}</b> aux temps composés?`, phrase: `J'… <span class="infinitif">(${esc(inf)})</span>`, attenduTxt: C.auxiliaire(inf), questionTxt: `auxiliaire de ${inf}`,
      explication: { regle: 'La plupart des verbes se conjuguent avec <b>avoir</b>. Les verbes qui expriment un <b>déplacement</b> ou un <b>changement d\'état</b> (aller, venir, partir, arriver, entrer, sortir, tomber, rester, naître, mourir, devenir…) se conjuguent avec <b>être</b>.', etapes: [`« ${esc(inf)} » → auxiliaire <b>${C.auxiliaire(inf)}</b> : ${esc(C.formeRef(inf, 'passeCompose', 0))}.`] },
      coupDePouce: 'Est-ce un verbe de déplacement ou de changement d\'état?', niv: C.niveauVerbeTemps(inf, 'passeCompose'), reponseHtml: C.auxiliaire(inf) };
  }
  return questionConj(ctx, 'passeCompose', { verbe: inf, forceChoix: ctx.d === 2 });
}

function genParticipes(ctx) {
  const present = Math.random() < 0.35;
  const inf = choisirVerbe(ctx, 'passeCompose', (v) => v !== 'être' || !present);
  const bonne = present ? C.participePresent(inf) : C.participePasse(inf);
  const r = inf.replace(/(er|ir|re|oir)$/, '');
  const pieges = present
    ? [{ txt: C.participePasse(inf), code: 'autreTemps' }, { txt: C.conjuguer(inf, 'present', 5)[0], code: 'autreTemps' }, { txt: C.conjuguer(inf, 'imparfait', 2)[0], code: 'autreTemps' }]
    : [...(/[iu]$/.test(bonne) ? [{ txt: bonne + 't', code: 'ppFinal' }, { txt: bonne + 's', code: 'ppFinal' }] : []), ...(/[st]$/.test(bonne) ? [{ txt: bonne.replace(/[st]$/, ''), code: 'ppFinal' }, { txt: bonne.replace(/s$/, 't').replace(/t$/, bonne.endsWith('s') ? 't' : 's'), code: 'ppFinal' }] : []),
      ...(/er$/.test(inf) ? [{ txt: inf, code: 'ppInfinitif' }, { txt: bonne + 'e', code: 'ppFinal' }, { txt: r + 'ait', code: 'ppInfinitif' }] : [{ txt: bonne + 'e', code: 'ppFinal' }])];
  const quoi = present ? 'participe présent' : 'participe passé (masculin singulier)';
  const base = {
    prompt: `Écris le <b>${quoi}</b> du verbe <b>${esc(inf)}</b>.`, phrase: present ? `<span class="trou">_____</span> <span class="infinitif">(${esc(inf)})</span>` : `j'ai <span class="trou">_____</span> <span class="infinitif">(${esc(inf)})</span>`.replace("j'ai", C.auxiliaire(inf) === 'être' ? 'il est' : "j'ai"),
    attenduTxt: bonne, questionTxt: `${quoi} de ${inf}`, niv: C.niveauVerbeTemps(inf, 'passeCompose'), reponseHtml: esc(bonne),
    explication: { regle: present ? 'Le <b>participe présent</b> se forme avec le radical de « nous » au présent + <b>-ant</b> (nous finiss-ons → finissant). Exceptions : ayant, étant, sachant.' : 'Le <b>participe passé</b> se termine par -é (verbes en -er), -i (finir), -u (venir), -is (prendre), -it (dire)… Pour trouver la lettre muette finale, mets-le au <b>féminin</b> : prise → pris, dite → dit.', etapes: [`${esc(inf)} → <b>${esc(bonne)}</b>${present ? '' : (C.accordPP(inf, 'f', 's') !== bonne + 'e' ? '' : ` (au féminin : ${esc(C.accordPP(inf, 'f', 's'))})`)}`] },
    coupDePouce: present ? `Pense à « nous ${esc(C.conjuguer(inf, 'present', 3)[0])} ».` : 'Mets le participe au féminin pour entendre la lettre finale.',
  };
  if (ctx.d === 1 || (ctx.d === 2 && Math.random() < 0.5)) return { ...base, ...choix(bonne, pieges) };
  return { ...base, answerType: 'text', accept: [bonne], pieges: piegesTexte([bonne], pieges), placeholder: 'Écris le participe…' };
}

function genIdentifier(ctx) {
  const tempsPossibles = ['present', 'imparfait', 'futur', 'conditionnel', 'passeCompose', 'plusQueParfait', 'futurAnterieur', 'conditionnelPasse', 'imperatif', 'passeSimple', 'subjonctif']
    .filter((t) => (t === 'passeSimple' ? ctx.niveau >= 7 : t === 'subjonctif' ? ctx.niveau >= 8 : true));
  for (let essai = 0; essai < 20; essai++) {
    const temps = choice(tempsPossibles);
    const inf = choisirVerbe(ctx, temps);
    const s = choice(sujetsPour(inf, temps));
    const f = formes(inf, temps, s)[0];
    if (!f) continue;
    const affiche = temps === 'imperatif' ? maj(f) + '!' : C.avecPronom(s, f, temps);
    // Exclut les temps où la même forme existe (ex. je finis : présent ET passé simple)
    const ambigus = tempsPossibles.filter((t) => t !== temps && formes(inf, t, s).includes(f));
    if (ambigus.length) continue;
    const autres = shuffle(tempsPossibles.filter((t) => t !== temps));
    const prio = temps === 'futur' ? ['conditionnel'] : temps === 'conditionnel' ? ['futur'] : temps === 'imparfait' ? ['conditionnel'] : [];
    const d = [...prio, ...autres.filter((t) => !prio.includes(t))].map((t) => ({ txt: C.TEMPS[t].label, code: t === 'futur' && temps === 'conditionnel' ? 'condFutur' : t === 'conditionnel' && temps === 'futur' ? 'futurCond' : 'autreTemps' }));
    return { ...choix(C.TEMPS[temps].label, d), prompt: 'À quel <b>mode et temps</b> le verbe est-il conjugué?', phrase: `<b>${esc(affiche)}</b>`,
      attenduTxt: C.TEMPS[temps].label, questionTxt: `temps de « ${affiche} »`, niv: C.niveauVerbeTemps(inf, temps), reponseHtml: esc(C.TEMPS[temps].label),
      explication: explication(inf, temps, s), coupDePouce: C.TEMPS[temps].aux ? 'Il y a un auxiliaire : c\'est un temps composé. À quel temps est l\'auxiliaire?' : 'Observe bien la terminaison.' };
  }
  throw new Error('Pas de forme non ambiguë');
}

function genContexte(ctx) {
  const it = pickNiveau(PHRASES_CONTEXTE.filter((x) => C.niveauVerbeTemps(contenuCrochets(x.t), x.temps) <= ctx.niveau), ctx);
  const inf = contenuCrochets(it.t).toLowerCase();
  const s = it.temps === 'imperatif' ? { txt: '', p: it.p, g: null, n: it.p === 1 ? 's' : 'p' } : { ...C.SUJETS.find((x) => x.p === it.p), g: it.g === undefined ? (C.SUJETS.find((x) => x.p === it.p) || {}).g : it.g, n: it.n || (it.p >= 3 ? 'p' : 's') };
  const bonnes = formes(inf, it.temps, s);
  const debut = /^\s*\[/.test(it.t);
  const pieges = [];
  const tempsAutres = ['present', 'imparfait', 'futur', 'conditionnel', 'passeCompose', 'plusQueParfait', 'subjonctif', 'passeSimple'].filter((t) => t !== it.temps);
  if (it.temps === 'futur') formes(inf, 'conditionnel', s).forEach((f) => pieges.push({ txt: f, code: 'futurCond' }));
  if (it.temps === 'conditionnel') formes(inf, 'futur', s).forEach((f) => pieges.push({ txt: f, code: 'condFutur' }));
  piegesConj(inf, it.temps, s).filter((x) => x.code !== 'personne' && x.code !== 'autreTemps').forEach((x) => pieges.push(x));
  if (it.temps !== 'imperatif') tempsAutres.forEach((t) => formes(inf, t, s).forEach((f) => pieges.push({ txt: f, code: 'autreTemps' })));
  else pieges.push(...piegesConj(inf, 'imperatif', s));
  const base = {
    prompt: 'Conjugue le verbe entre parenthèses au <b>temps qui convient</b>.', phrase: phraseATrou(it.t, `<span class="trou">_____</span> <span class="infinitif">(${esc(inf)})</span>`),
    attenduTxt: bonnes[0], questionTxt: sansCrochets(it.t, `___ (${inf})`), niv: Math.max(it.niv, C.niveauVerbeTemps(inf, it.temps)), reponseHtml: esc(debut ? maj(bonnes[0]) : bonnes[0]),
    explication: { ...explication(inf, it.temps, s), regle: `💡 ${esc(it.indice)}` }, coupDePouce: 'Cherche l\'indice de temps dans la phrase (hier, demain, si…, il faut que…).',
  };
  if (ctx.d === 1) {
    const prio = shuffle(pieges).sort((a, b) => (a.code === 'autreTemps') - (b.code === 'autreTemps'));
    const q = choix(bonnes[0], prio);
    if (debut) q.choices = q.choices.map((c) => ({ html: esc(maj(c.txt)), txt: maj(c.txt) }));
    return { ...base, ...q };
  }
  return { ...base, answerType: 'text', accept: bonnes, pieges: piegesTexte(bonnes, pieges), placeholder: 'Écris le verbe conjugué…' };
}

function genParticularites(ctx) {
  const parts = { cer: 5, ger: 5, eAigu: 7, eMuet: 7, yer: 7, ayer: 7, consonne: 7, double: 8, rr: 8, envoyer: 8 };
  const verbes = C.VERBES.filter((v) => { const i = C.infoVerbe(v); return i.part && parts[i.part] <= ctx.niveau && C.niveauVerbeTemps(v, 'present') <= ctx.niveau; });
  const inf = pickNiveau(verbes.map((v) => ({ v, niv: parts[C.infoVerbe(v).part] })), ctx).v;
  const part = C.infoVerbe(inf).part;
  const opts = {
    cer: [['present', [3]], ['imparfait', [0, 1, 2, 5]], ['passeSimple', [0, 1, 2]]], ger: [['present', [3]], ['imparfait', [0, 1, 2, 5]], ['passeSimple', [0, 1, 2]]],
    eAigu: [['present', [0, 1, 2, 5]]], eMuet: [['present', [0, 1, 2, 5]], ['futur', [0, 1, 2, 3, 4, 5]]], double: [['present', [0, 1, 2, 5]], ['futur', [0, 2, 3, 5]]],
    yer: [['present', [0, 1, 2, 5]], ['futur', [0, 2, 3, 5]]], ayer: [['present', [0, 2, 5]]], envoyer: [['futur', [0, 2, 3, 5]], ['conditionnel', [0, 2, 5]], ['present', [0, 2, 5]]],
    rr: [['futur', [0, 1, 2, 3, 4, 5]], ['conditionnel', [0, 2, 5]]], consonne: [['present', [0, 1, 2]]],
  }[part].filter(([t]) => C.niveauVerbeTemps(inf, t) <= ctx.niveau);
  const [temps, personnes] = choice(opts);
  const p = choice(personnes);
  const s = choice(C.SUJETS.filter((x) => x.p === p));
  return questionConj(ctx, temps, { verbe: inf, sujet: s });
}

function genPasseSimple(ctx) {
  const inf = choisirVerbe(ctx, 'passeSimple');
  const sujets = ctx.d === 3 ? C.SUJETS : C.SUJETS.filter((s) => s.p === 2 || s.p === 5);
  return questionConj(ctx, 'passeSimple', { verbe: inf, sujet: choice(sujets) });
}

export const THEMES = {
  present: { label: 'Indicatif présent', ...simple('present') },
  imparfait: { label: 'Imparfait', ...simple('imparfait') },
  futur: { label: 'Futur simple', ...simple('futur') },
  conditionnel: { label: 'Conditionnel présent', ...simple('conditionnel') },
  composes: { label: 'Temps composés', gen: genComposes },
  imperatif: { label: 'Impératif présent', ...simple('imperatif') },
  participes: { label: 'Participes présent et passé', gen: genParticipes },
  auxiliaire: { label: 'Être ou avoir?', gen: genAuxiliaire },
  contexte: { label: 'Le bon temps en contexte', gen: genContexte },
  identifier: { label: 'Reconnaître le temps', gen: genIdentifier },
  particularites: { label: 'Verbes à particularités', gen: genParticularites },
  passeSimple: { label: 'Passé simple', gen: genPasseSimple, niveauMin: 7 },
  subjonctif: { label: 'Subjonctif présent', gen: (ctx) => questionConj(ctx, 'subjonctif'), niveauMin: 8 },
};
