/**
 * Module 4 — Classes de mots, groupes et fonctions, manipulations syntaxiques.
 */
import { CLASSES, PHRASES_CLASSES, FONCTIONS, GROUPES, PHRASES_FONCTIONS, MANIPULATIONS } from '../../data/banque-classes.js';
import { choice, shuffle, esc, pickNiveau, choix } from './util.js';

/* ------------------------------------------------------------------ */
/* Analyse des phrases annotées                                        */
/* ------------------------------------------------------------------ */
export function parseClasses(t) {
  return t.trim().split(/\s+/).map((x) => { const i = x.lastIndexOf('/'); return { txt: x.slice(0, i), tag: x.slice(i + 1), punct: /^[.,!?;:]$/.test(x.slice(0, i)) }; });
}
export function parseFonctions(t) {
  const tokens = [], spans = [], pile = [];
  const rx = /\{([A-Za-zÀ-ÿ]+):([A-Za-zÀ-ÿ]+)\s+|\}|[.,!?;:]|[^\s{}.,!?;:]+/g;
  let m;
  while ((m = rx.exec(t))) {
    if (m[1]) pile.push({ fn: m[1], grp: m[2], start: tokens.length, parent: pile.length ? pile[pile.length - 1] : null, depth: pile.length });
    else if (m[0] === '}') { const s = pile.pop(); s.end = tokens.length - 1; spans.push(s); }
    else tokens.push({ txt: m[0], punct: /^[.,!?;:]$/.test(m[0]) });
  }
  return { tokens, spans };
}
/** Affiche une phrase; les jetons de [debut, fin] sont surlignés. */
export function phraseHtml(tokens, debut = -1, fin = -1, cliquable = null) {
  let out = '';
  tokens.forEach((tk, i) => {
    const espace = i === 0 || tk.punct && tk.txt !== '?' && tk.txt !== '!' || /'$/.test(tokens[i - 1].txt) ? '' : ' ';
    let html = esc(tk.txt);
    if (cliquable && cliquable(i)) html = `<button type="button" class="mot" data-mot="${i}">${html}</button>`;
    if (i === debut) out += espace + '<mark class="cible">' + html; else out += espace + html;
    if (i === fin) out += '</mark>';
  });
  return out;
}
const texte = (tokens) => phraseHtml(tokens).replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"');
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/* ------------------------------------------------------------------ */
/* Classes de mots                                                     */
/* ------------------------------------------------------------------ */
const CONFUSIONS = { 'D>Pron': 'clDetPron', 'Pron>D': 'clDetPron', 'Adj>Adv': 'clAdjAdv', 'Adv>Adj': 'clAdjAdv', 'N>V': 'clNomVerbe', 'V>N': 'clNomVerbe', 'Prép>Conj': 'clPrepConj', 'Conj>Prép': 'clPrepConj', 'N>Adj': null };
const VOISINS = { D: ['Pron', 'Adj'], Pron: ['D', 'N'], Adj: ['Adv', 'N'], Adv: ['Adj', 'Prép'], N: ['V', 'Adj'], V: ['N', 'Adj'], Prép: ['Conj', 'Adv'], Conj: ['Prép', 'Adv'] };
const classesPermises = (ctx) => Object.keys(CLASSES).filter((k) => CLASSES[k].niv <= ctx.niveau);

function genClasses(ctx) {
  const permises = classesPermises(ctx);
  const ph = pickNiveau(PHRASES_CLASSES, ctx);
  const tokens = parseClasses(ph.t);
  const candidats = tokens.map((tk, i) => ({ tk, i })).filter(({ tk }) => permises.includes(tk.tag));
  const delicats = candidats.filter(({ tk }) => ['Pron', 'Adv', 'Prép', 'Conj'].includes(tk.tag) || (tk.tag === 'D' && /^(le|la|les)$/i.test(tk.txt)));
  const { tk, i } = ctx.d === 3 && delicats.length ? choice(delicats) : choice(candidats);
  const autres = [...(VOISINS[tk.tag] || []).filter((c) => permises.includes(c)), ...shuffle(permises.filter((c) => c !== tk.tag))];
  const q = choix(CLASSES[tk.tag].nom, autres.map((c) => ({ txt: CLASSES[c].nom, code: CONFUSIONS[`${tk.tag}>${c}`] || null })));
  return { ...q, prompt: 'Quelle est la <b>classe</b> du mot surligné?', phrase: phraseHtml(tokens, i, i),
    attenduTxt: CLASSES[tk.tag].nom, questionTxt: `classe de « ${tk.txt} » dans : ${texte(tokens)}`.slice(0, 380), niv: ph.niv, reponseHtml: esc(CLASSES[tk.tag].nom),
    explication: { regle: `<b>${esc(tk.txt)}</b> est un <b>${esc(CLASSES[tk.tag].nom)}</b>.`, etapes: [esc(CLASSES[tk.tag].aide)] },
    coupDePouce: 'Fais les tests : un déterminant devant? (nom) · « très » devant? (adjectif) · « ne… pas » autour? (verbe)' };
}

function genCliquer(ctx) {
  const permises = classesPermises(ctx);
  for (let essai = 0; essai < 20; essai++) {
    const ph = pickNiveau(PHRASES_CLASSES, ctx);
    const tokens = parseClasses(ph.t);
    const presentes = [...new Set(tokens.map((t) => t.tag))].filter((c) => permises.includes(c));
    if (!presentes.length) continue;
    const cls = ctx.d === 1 ? choice(presentes.filter((c) => ['N', 'V', 'Adj', 'D'].includes(c)).concat(presentes).slice(0, 4)) : choice(presentes);
    const cliquables = tokens.map((t, i) => (!t.punct && t.tag !== '-' ? i : -1)).filter((i) => i >= 0);
    const answer = tokens.map((t, i) => (t.tag === cls ? i : -1)).filter((i) => i >= 0);
    const bons = answer.map((i) => tokens[i].txt);
    return { answerType: 'mots', tokens: tokens.map((t, i) => ({ txt: t.txt, punct: t.punct, cliquable: cliquables.includes(i) })), answer,
      prompt: `Clique sur <b>tous les ${esc(CLASSES[cls].pluriel)}</b> de la phrase, puis vérifie.`, phraseHtml: (cl) => phraseHtml(tokens, -1, -1, cl), phrase: null,
      attenduTxt: bons.join(', '), questionTxt: `${CLASSES[cls].pluriel} dans : ${texte(tokens)}`.slice(0, 380), niv: ph.niv, reponseHtml: esc(bons.join(' · ')),
      explication: { regle: `${answer.length > 1 ? `Les ${esc(CLASSES[cls].pluriel)}` : `Le seul ${esc(CLASSES[cls].nom)}`} : <b>${esc(bons.join(', '))}</b>.`, etapes: [esc(CLASSES[cls].aide)] },
      coupDePouce: esc(CLASSES[cls].aide) };
  }
  throw new Error('Aucune phrase');
}

/* ------------------------------------------------------------------ */
/* Fonctions                                                           */
/* ------------------------------------------------------------------ */
const CODE_FN = { 'S>CP': 'fnSujetCP', 'CP>S': 'fnSujetCP', 'CP>P': 'fnCpCi', 'CD>CI': 'fnCdCi', 'CI>CD': 'fnCdCi', 'Attr>CD': 'fnAttrCd', 'CD>Attr': 'fnAttrCd', 'CI>CP': 'fnCpCi' };

function questionSpan(ctx, filtreSpan, options, consigne) {
  for (let essai = 0; essai < 30; essai++) {
    const ph = pickNiveau(PHRASES_FONCTIONS, ctx);
    const { tokens, spans } = parseFonctions(ph.t);
    const cands = spans.filter(filtreSpan);
    if (!cands.length) continue;
    const s = choice(cands);
    const cle = options.cle(s);
    const opts = options.liste.filter((k) => k !== cle);
    const q = choix(options.nom(cle), opts.map((k) => ({ txt: options.nom(k), code: CODE_FN[`${cle}>${k}`] || null })), { max: Math.min(4, options.liste.length) });
    const groupe = tokens.slice(s.start, s.end + 1).map((t) => t.txt).join(' ').replace(/ ([.,])/g, '$1').replace(/' /g, "'");
    return { ...q, prompt: consigne, phrase: phraseHtml(tokens, s.start, s.end), attenduTxt: options.nom(cle), questionTxt: `« ${groupe} » dans : ${texte(tokens)}`.slice(0, 380), niv: ph.niv,
      reponseHtml: esc(options.nom(cle)), explication: { regle: `« ${esc(groupe)} » : <b>${esc(options.nom(cle))}</b>.`, etapes: [options.aide(cle)].filter(Boolean).map(esc) }, coupDePouce: options.pouce || null };
  }
  throw new Error('Aucune phrase');
}

function genFonctionsPhrase(ctx) {
  return questionSpan(ctx, (s) => s.depth === 0 && ['S', 'P', 'CP'].includes(s.fn),
    { cle: (s) => s.fn, liste: ['S', 'P', 'CP'], nom: (k) => FONCTIONS[k].nom, aide: (k) => FONCTIONS[k].aide, pouce: 'Peut-on effacer ce groupe? Le déplacer? L\'encadrer par « C\'est… qui »?' },
    'Quelle est la <b>fonction</b> du groupe surligné dans la phrase?');
}
function genGroupes(ctx) {
  const permis = Object.keys(GROUPES).filter((k) => GROUPES[k].niv <= ctx.niveau);
  return questionSpan(ctx, (s) => permis.includes(s.grp),
    { cle: (s) => s.grp, liste: permis, nom: (k) => GROUPES[k].nom, aide: () => 'Le groupe porte le nom de son noyau : un nom (GN), un verbe (GV), une préposition (GPrép), un adjectif (GAdj), un adverbe (GAdv).', pouce: 'Quel est le premier mot important (le noyau) du groupe?' },
    'Quel est le <b>type</b> du groupe surligné?');
}
function genFonctionsGroupe(ctx) {
  const permis = ['CD', 'CI', 'Attr', 'CN', 'Modif'].filter((k) => FONCTIONS[k].niv <= ctx.niveau);
  return questionSpan(ctx, (s) => permis.includes(s.fn),
    { cle: (s) => s.fn, liste: permis, nom: (k) => FONCTIONS[k].nom, aide: (k) => FONCTIONS[k].aide, pouce: 'Remplace le groupe : par « quelque chose » (CD)? « à quelqu\'un » (CI)? « le » après un verbe attributif (attribut)?' },
    'Quelle est la <b>fonction</b> du groupe surligné?');
}
function genSujet(ctx) {
  for (let essai = 0; essai < 20; essai++) {
    const ph = pickNiveau(PHRASES_FONCTIONS, ctx);
    const { tokens, spans } = parseFonctions(ph.t);
    const s = spans.find((x) => x.fn === 'S' && x.depth === 0);
    if (!s) continue;
    const answer = []; for (let i = s.start; i <= s.end; i++) answer.push(i);
    const groupe = answer.map((i) => tokens[i].txt).join(' ').replace(/' /g, "'");
    return { answerType: 'mots', tokens: tokens.map((t) => ({ txt: t.txt, punct: t.punct, cliquable: !t.punct })), answer,
      prompt: 'Clique sur <b>tous les mots du sujet</b>, puis vérifie.', phraseHtml: (cl) => phraseHtml(tokens, -1, -1, cl), phrase: null,
      attenduTxt: groupe, questionTxt: `sujet de : ${texte(tokens)}`.slice(0, 380), niv: ph.niv, reponseHtml: esc(groupe),
      explication: { regle: `Le sujet est <b>${esc(groupe)}</b> : C'est ${esc(groupe.charAt(0).toLowerCase() + groupe.slice(1))} qui…`, etapes: [esc(FONCTIONS.S.aide)] },
      coupDePouce: 'Encadre avec « C\'est… qui » : le sujet est le groupe qu\'on peut mettre entre les deux.' };
  }
  throw new Error('Aucune phrase');
}
function genManipulations(ctx) {
  const it = pickNiveau(MANIPULATIONS, ctx);
  const q = choix(it.r[0], it.r.slice(1).map((txt) => ({ txt, code: null })));
  return { ...q, prompt: esc(it.q), phrase: null, attenduTxt: it.r[0], questionTxt: it.q, niv: it.niv, reponseHtml: esc(it.r[0]), explication: { regle: esc(it.aide), etapes: [] }, coupDePouce: null };
}

export const THEMES = {
  classes: { label: 'Classe d\'un mot', gen: genClasses },
  cliquer: { label: 'Repérer une classe de mots', gen: genCliquer },
  fonctionsPhrase: { label: 'Sujet, prédicat, complément de phrase', gen: genFonctionsPhrase },
  sujet: { label: 'Trouver le sujet', gen: genSujet },
  groupes: { label: 'Types de groupes', gen: genGroupes, niveauMin: 6 },
  fonctionsGroupe: { label: 'Fonctions dans les groupes', gen: genFonctionsGroupe, niveauMin: 6 },
  manipulations: { label: 'Manipulations syntaxiques', gen: genManipulations },
};
export { decode };
