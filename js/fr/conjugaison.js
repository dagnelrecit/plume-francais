/**
 * conjugaison.js — Moteur de conjugaison du français (verbes de l'annexe 8 du primaire,
 * verbes réguliers en -er et en -ir, et verbes à particularités du PFEQ, 1er cycle du secondaire).
 *
 *  conjuguer(inf, temps, personne)  → tableau de formes acceptées (la 1re est la forme de référence)
 *  Les rectifications orthographiques de 1990 sont acceptées comme variantes (ex. cèderai).
 *
 * Personnes : 0 je · 1 tu · 2 il/elle/on · 3 nous · 4 vous · 5 ils/elles
 */

/* ================================================================== */
/* Temps                                                               */
/* ================================================================== */
export const TEMPS = {
  present:           { label: 'indicatif présent', court: 'présent', mode: 'indicatif' },
  imparfait:         { label: 'indicatif imparfait', court: 'imparfait', mode: 'indicatif' },
  futur:             { label: 'indicatif futur simple', court: 'futur simple', mode: 'indicatif' },
  conditionnel:      { label: 'conditionnel présent', court: 'conditionnel présent', mode: 'indicatif' },
  passeSimple:       { label: 'indicatif passé simple', court: 'passé simple', mode: 'indicatif' },
  passeCompose:      { label: 'indicatif passé composé', court: 'passé composé', mode: 'indicatif', aux: 'present' },
  plusQueParfait:    { label: 'indicatif plus-que-parfait', court: 'plus-que-parfait', mode: 'indicatif', aux: 'imparfait' },
  futurAnterieur:    { label: 'indicatif futur antérieur', court: 'futur antérieur', mode: 'indicatif', aux: 'futur' },
  conditionnelPasse: { label: 'conditionnel passé', court: 'conditionnel passé', mode: 'indicatif', aux: 'conditionnel' },
  passeAnterieur:    { label: 'indicatif passé antérieur', court: 'passé antérieur', mode: 'indicatif', aux: 'passeSimple' },
  subjonctif:        { label: 'subjonctif présent', court: 'subjonctif présent', mode: 'subjonctif' },
  subjonctifPasse:   { label: 'subjonctif passé', court: 'subjonctif passé', mode: 'subjonctif', aux: 'subjonctif' },
  imperatif:         { label: 'impératif présent', court: 'impératif présent', mode: 'impératif' },
};
export const SIMPLES = ['present', 'imparfait', 'futur', 'conditionnel', 'passeSimple', 'subjonctif'];
export const COMPOSES = ['passeCompose', 'plusQueParfait', 'futurAnterieur', 'conditionnelPasse', 'passeAnterieur', 'subjonctifPasse'];

/** Terminaisons « types » (pour les explications) */
export const TERMINAISONS = {
  imparfait: ['-ais', '-ais', '-ait', '-ions', '-iez', '-aient'],
  futur: ['-rai', '-ras', '-ra', '-rons', '-rez', '-ront'],
  conditionnel: ['-rais', '-rais', '-rait', '-rions', '-riez', '-raient'],
  subjonctif: ['-e', '-es', '-e', '-ions', '-iez', '-ent'],
};

/* ================================================================== */
/* Verbes                                                              */
/* niv : niveau scolaire minimal (5 = 5e année, 6 = 6e année, 7 = 1re secondaire, 8 = 2e secondaire)  */
/*   selon l'annexe 8 (primaire) et la progression du PFEQ (secondaire).                              */
/* niveaux : exceptions par temps (ex. futur de courir : 2e secondaire, PFEQ 2.7.4)                    */
/* ================================================================== */
const IRR = {
  avoir: { pres: ['ai', 'as', 'a', 'avons', 'avez', 'ont'], fut: 'aur', ps: ['e', 'u'], pp: 'eu', ppr: 'ayant',
    subj: ['aie', 'aies', 'ait', 'ayons', 'ayez', 'aient'], imp: ['aie', 'ayons', 'ayez'], niv: 5, annexe: true },
  être: { pres: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'], impStem: 'ét', fut: 'ser', ps: ['f', 'u'], pp: 'été', ppInvariable: true, ppr: 'étant',
    subj: ['sois', 'sois', 'soit', 'soyons', 'soyez', 'soient'], imp: ['sois', 'soyons', 'soyez'], niv: 5, annexe: true },
  aller: { pres: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'], fut: 'ir', ps: ['all', 'a'], pp: 'allé', aux: 'être',
    subj: ['aille', 'ailles', 'aille', 'allions', 'alliez', 'aillent'], imp: ['va', 'allons', 'allez'], niv: 5, annexe: true },
  dire: { pres: ['dis', 'dis', 'dit', 'disons', 'dites', 'disent'], fut: 'dir', ps: ['d', 'i'], pp: 'dit', imp: ['dis', 'disons', 'dites'], niv: 5, annexe: true },
  faire: { pres: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'], fut: 'fer', ps: ['f', 'i'], pp: 'fait',
    subj: ['fasse', 'fasses', 'fasse', 'fassions', 'fassiez', 'fassent'], imp: ['fais', 'faisons', 'faites'], niv: 5, annexe: true },
  ouvrir: { pres: ['ouvre', 'ouvres', 'ouvre', 'ouvrons', 'ouvrez', 'ouvrent'], fut: 'ouvrir', ps: ['ouvr', 'i'], pp: 'ouvert', niv: 5, annexe: true },
  partir: { pres: ['pars', 'pars', 'part', 'partons', 'partez', 'partent'], fut: 'partir', ps: ['part', 'i'], pp: 'parti', aux: 'être', niv: 5, annexe: true },
  tenir: { pres: ['tiens', 'tiens', 'tient', 'tenons', 'tenez', 'tiennent'], fut: 'tiendr', ps: ['t', 'in'], pp: 'tenu', niv: 5, annexe: true },
  venir: { pres: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'], fut: 'viendr', ps: ['v', 'in'], pp: 'venu', aux: 'être', niv: 5, annexe: true },
  devenir: { pres: ['deviens', 'deviens', 'devient', 'devenons', 'devenez', 'deviennent'], fut: 'deviendr', ps: ['dev', 'in'], pp: 'devenu', aux: 'être', niv: 6 },
  devoir: { pres: ['dois', 'dois', 'doit', 'devons', 'devez', 'doivent'], fut: 'devr', ps: ['d', 'u'], pp: 'dû', ppAccords: ['dû', 'due', 'dus', 'dues'], imp: ['dois', 'devons', 'devez'], niv: 6, annexe: true },
  mettre: { pres: ['mets', 'mets', 'met', 'mettons', 'mettez', 'mettent'], fut: 'mettr', ps: ['m', 'i'], pp: 'mis', niv: 6, annexe: true },
  pouvoir: { pres: [['peux', 'puis'], 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'], fut: 'pourr', ps: ['p', 'u'], pp: 'pu', ppInvariable: true,
    subj: ['puisse', 'puisses', 'puisse', 'puissions', 'puissiez', 'puissent'], imp: null, niv: 6, annexe: true },
  prendre: { pres: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'], fut: 'prendr', ps: ['pr', 'i'], pp: 'pris', niv: 6, annexe: true },
  apprendre: { pres: ['apprends', 'apprends', 'apprend', 'apprenons', 'apprenez', 'apprennent'], fut: 'apprendr', ps: ['appr', 'i'], pp: 'appris', niv: 6 },
  comprendre: { pres: ['comprends', 'comprends', 'comprend', 'comprenons', 'comprenez', 'comprennent'], fut: 'comprendr', ps: ['compr', 'i'], pp: 'compris', niv: 6 },
  savoir: { pres: ['sais', 'sais', 'sait', 'savons', 'savez', 'savent'], fut: 'saur', ps: ['s', 'u'], pp: 'su', ppr: 'sachant',
    subj: ['sache', 'saches', 'sache', 'sachions', 'sachiez', 'sachent'], imp: ['sache', 'sachons', 'sachez'], niv: 6, annexe: true },
  voir: { pres: ['vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'], fut: 'verr', ps: ['v', 'i'], pp: 'vu', niv: 6, annexe: true },
  vouloir: { pres: ['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'], fut: 'voudr', ps: ['voul', 'u'], pp: 'voulu',
    subj: ['veuille', 'veuilles', 'veuille', 'voulions', 'vouliez', 'veuillent'], imp: ['veuille', 'veuillons', 'veuillez'], niv: 6, annexe: true },
  // Verbes à particularités (PFEQ 2.7.1 : perte de la consonne finale du radical au singulier)
  sortir: { pres: ['sors', 'sors', 'sort', 'sortons', 'sortez', 'sortent'], fut: 'sortir', ps: ['sort', 'i'], pp: 'sorti', aux: 'être', niv: 7, part: 'consonne' },
  dormir: { pres: ['dors', 'dors', 'dort', 'dormons', 'dormez', 'dorment'], fut: 'dormir', ps: ['dorm', 'i'], pp: 'dormi', niv: 7, part: 'consonne' },
  vivre: { pres: ['vis', 'vis', 'vit', 'vivons', 'vivez', 'vivent'], fut: 'vivr', ps: ['véc', 'u'], pp: 'vécu', niv: 7, part: 'consonne' },
  // PFEQ 2.7.4 : deux r au futur et au conditionnel
  courir: { pres: ['cours', 'cours', 'court', 'courons', 'courez', 'courent'], fut: 'courr', ps: ['cour', 'u'], pp: 'couru', niv: 7, niveaux: { futur: 8, conditionnel: 8 }, part: 'rr' },
  mourir: { pres: ['meurs', 'meurs', 'meurt', 'mourons', 'mourez', 'meurent'], fut: 'mourr', ps: ['mour', 'u'], pp: 'mort', aux: 'être', niv: 7, niveaux: { futur: 8, conditionnel: 8 }, part: 'rr' },
  // Verbes supplémentaires fréquents
  lire: { pres: ['lis', 'lis', 'lit', 'lisons', 'lisez', 'lisent'], fut: 'lir', ps: ['l', 'u'], pp: 'lu', niv: 7 },
  endormir: { pres: ['endors', 'endors', 'endort', 'endormons', 'endormez', 'endorment'], fut: 'endormir', ps: ['endorm', 'i'], pp: 'endormi', niv: 7, part: 'consonne' },
  revenir: { pres: ['reviens', 'reviens', 'revient', 'revenons', 'revenez', 'reviennent'], fut: 'reviendr', ps: ['rev', 'in'], pp: 'revenu', aux: 'être', niv: 6 },
  construire: { pres: ['construis', 'construis', 'construit', 'construisons', 'construisez', 'construisent'], fut: 'construir', ps: ['construis', 'i'], pp: 'construit', niv: 7 },
  écrire: { pres: ['écris', 'écris', 'écrit', 'écrivons', 'écrivez', 'écrivent'], fut: 'écrir', ps: ['écriv', 'i'], pp: 'écrit', niv: 7 },
};

/** Verbes en -dre comme rendre (annexe : rendre, 6e année) */
const DRE = { rendre: 6, vendre: 6, attendre: 6, entendre: 6, répondre: 6, descendre: 6, perdre: 6 };
/** Verbes réguliers en -er (comme aimer) : 5e année. Valeur = drapeaux de particularité. */
const ER = {
  aimer: { annexe: true }, manger: { annexe: true }, commencer: { annexe: true },
  parler: {}, jouer: {}, chanter: {}, marcher: {}, danser: {}, regarder: {}, écouter: {}, chercher: {}, trouver: {}, donner: {},
  arriver: { aux: 'être' }, tomber: { aux: 'être' }, rester: { aux: 'être' }, entrer: { aux: 'être' }, retourner: { aux: 'être' },
  habiter: {}, féliciter: {}, orner: {}, rentrer: { aux: 'être' }, aboyer: { niv: 6 }, étudier: {}, oublier: {}, travailler: {}, préparer: {}, raconter: {}, dessiner: {}, gagner: {}, porter: {},
  nager: {}, voyager: {}, ranger: {}, partager: {}, bouger: {}, changer: {}, placer: {}, lancer: {}, avancer: {}, effacer: {},
  // PFEQ 2.7.2 : é → è devant une syllabe muette (1re secondaire)
  céder: { niv: 7 }, préférer: { niv: 7 }, répéter: { niv: 7 }, espérer: { niv: 7 }, compléter: { niv: 7 }, posséder: { niv: 7 },
  // e muet → è (lever, acheter…)
  lever: { niv: 7 }, acheter: { niv: 7 }, mener: { niv: 7 }, peser: { niv: 7 }, promener: { niv: 7 },
  // PFEQ 2.7.3 : -eler et -eter qui doublent la consonne (2e secondaire)
  appeler: { niv: 8, double: true }, jeter: { niv: 8, double: true }, rappeler: { niv: 8, double: true }, épeler: { niv: 8, double: true },
  // -yer
  payer: { niv: 7 }, essayer: { niv: 7 }, employer: { niv: 7 }, nettoyer: { niv: 7 }, envoyer: { niv: 7, niveaux: { futur: 8, conditionnel: 8 } },
};
const IR2 = { finir: 5, choisir: 5, réussir: 5, grandir: 5, réfléchir: 5, obéir: 5, remplir: 5, rougir: 5, bâtir: 5, nourrir: 5, applaudir: 5, agir: 5 };

/* ================================================================== */
/* Outils                                                              */
/* ================================================================== */
const VOY = /^[aâàäeéèêëiîïoôöuûùüyœh]/i;
export const commenceParVoyelle = (m) => VOY.test(m);
const uniq = (a) => [...new Set(a)];
const arr = (x) => (Array.isArray(x) ? x : [x]);

/** Infos sur un verbe : groupe, auxiliaire, niveau, particularités */
export function infoVerbe(inf) {
  if (IRR[inf]) { const v = IRR[inf]; return { inf, groupe: 3, aux: v.aux || 'avoir', niv: v.niv, niveaux: v.niveaux || {}, annexe: !!v.annexe, part: v.part || null }; }
  if (DRE[inf]) return { inf, groupe: 3, aux: inf === 'descendre' ? 'être' : 'avoir', niv: DRE[inf], niveaux: {}, annexe: inf === 'rendre', part: null };
  if (IR2[inf]) return { inf, groupe: 2, aux: 'avoir', niv: IR2[inf], niveaux: {}, annexe: inf === 'finir', part: null };
  if (ER[inf]) {
    const f = ER[inf];
    return { inf, groupe: 1, aux: f.aux || 'avoir', niv: f.niv || 5, niveaux: f.niveaux || {}, annexe: !!f.annexe, part: particulariteEr(inf) };
  }
  return null;
}
export const VERBES = [...Object.keys(ER), ...Object.keys(IR2), ...Object.keys(DRE), ...Object.keys(IRR)];
export const VERBES_ANNEXE = ['avoir', 'être', 'aimer', 'manger', 'commencer', 'aller', 'dire', 'faire', 'finir', 'ouvrir', 'partir', 'tenir', 'venir',
  'devoir', 'mettre', 'pouvoir', 'prendre', 'rendre', 'savoir', 'voir', 'vouloir'];

/**
 * Niveau scolaire où un verbe est attendu à un temps donné.
 * Primaire : annexe 8 (tous les temps simples et composés, impératif, participes).
 * Secondaire : passé simple et passé antérieur en 1re sec. (PFEQ 2.3.1), subjonctif en 2e sec. (2.3.2).
 */
export function niveauVerbeTemps(inf, temps) {
  const v = infoVerbe(inf);
  if (!v) return 99;
  if (temps === 'imperatif' && !imperatifExiste(inf)) return 99;
  // Primaire : seuls les verbes de l'annexe 8 sont à l'étude (cumulatif : 6e année = tout le tableau).
  // Les autres verbes (réguliers ou à particularités) sont réservés au secondaire.
  let n = v.annexe ? v.niv : Math.max(v.niv, 7);
  const simple = TEMPS[temps] && TEMPS[temps].aux ? TEMPS[temps].aux : temps;
  if (v.niveaux[simple]) n = Math.max(n, v.niveaux[simple]);
  if (temps === 'passeSimple' || temps === 'passeAnterieur') n = Math.max(n, 7);
  if (temps === 'subjonctif' || temps === 'subjonctifPasse') n = Math.max(n, 8);
  return n;
}
export const imperatifExiste = (inf) => !(IRR[inf] && IRR[inf].imp === null);

function particulariteEr(inf) {
  const r = inf.slice(0, -2);
  if (ER[inf] && ER[inf].double) return 'double';
  if (inf === 'envoyer') return 'envoyer';
  if (/ayer$/.test(inf)) return 'ayer';
  if (/[ou]yer$/.test(inf)) return 'yer';
  if (/c$/.test(r)) return 'cer';
  if (/g$/.test(r)) return 'ger';
  if (/é[^aeiouyéèê]+$/.test(r)) return 'eAigu';
  if (/e[^aeiouyéèê]+$/.test(r) && /^(lever|acheter|mener|peser|promener)$/.test(inf)) return 'eMuet';
  return null;
}

/* ================================================================== */
/* Verbes en -er                                                       */
/* ================================================================== */
const DOUX = /^[aâo]/; // la terminaison commence par a ou o : c → ç, g → ge

function radicalEr(inf, terminaison, muet) {
  let r = inf.slice(0, -2);
  const part = particulariteEr(inf);
  if (part === 'cer' && DOUX.test(terminaison)) r = r.slice(0, -1) + 'ç';
  if (part === 'ger' && DOUX.test(terminaison)) r += 'e';
  if (!muet) return [r];
  if (part === 'eAigu') return [r.replace(/é([^aeiouyéèê]+)$/, 'è$1')];
  if (part === 'eMuet') return [r.replace(/e([^aeiouyéèê]+)$/, 'è$1')];
  if (part === 'double') return [r + r.slice(-1)];
  if (part === 'yer' || part === 'envoyer') return [r.slice(0, -1) + 'i'];
  if (part === 'ayer') return [r.slice(0, -1) + 'i', r];
  return [r];
}
const MUET_PRES = [true, true, true, false, false, true];

function er(inf, temps, p) {
  const part = particulariteEr(inf);
  const avec = (term, muet) => radicalEr(inf, term, muet).map((r) => r + term);
  switch (temps) {
    case 'present': return avec(['e', 'es', 'e', 'ons', 'ez', 'ent'][p], MUET_PRES[p]);
    case 'imparfait': return avec(['ais', 'ais', 'ait', 'ions', 'iez', 'aient'][p], false);
    case 'futur': case 'conditionnel': {
      const t = (temps === 'futur' ? ['ai', 'as', 'a', 'ons', 'ez', 'ont'] : ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'])[p];
      if (part === 'envoyer') return ['enverr' + t];
      if (part === 'eAigu') { const r = inf.slice(0, -2); return [r + 'er' + t, r.replace(/é([^aeiouyéèê]+)$/, 'è$1') + 'er' + t]; } // céderai (trad.) / cèderai (rectif. 1990)
      return radicalEr(inf, 'er', true).map((r) => (part ? r : inf.slice(0, -2)) + 'er' + t);
    }
    case 'passeSimple': return avec(['ai', 'as', 'a', 'âmes', 'âtes', 'èrent'][p], false);
    case 'subjonctif': return p === 3 || p === 4 ? er(inf, 'imparfait', p) : avec(['e', 'es', 'e', '', '', 'ent'][p], true);
    default: return [];
  }
}

/* ================================================================== */
/* Verbes en -ir (finir) et en -dre (rendre)                           */
/* ================================================================== */
function ir2(inf, temps, p) {
  const r = inf.slice(0, -2);
  const T = {
    present: ['is', 'is', 'it', 'issons', 'issez', 'issent'],
    imparfait: ['issais', 'issais', 'issait', 'issions', 'issiez', 'issaient'],
    futur: ['irai', 'iras', 'ira', 'irons', 'irez', 'iront'],
    conditionnel: ['irais', 'irais', 'irait', 'irions', 'iriez', 'iraient'],
    passeSimple: ['is', 'is', 'it', 'îmes', 'îtes', 'irent'],
    subjonctif: ['isse', 'isses', 'isse', 'issions', 'issiez', 'issent'],
  }[temps];
  return T ? [r + T[p]] : [];
}
function dre(inf) {
  const r = inf.slice(0, -2); // rend
  return { pres: [r + 's', r + 's', r, r + 'ons', r + 'ez', r + 'ent'], fut: r + 'r', ps: [r, 'i'], pp: r + 'u' };
}

/* ================================================================== */
/* Verbes irréguliers (et -dre)                                        */
/* ================================================================== */
const PS = {
  a: ['ai', 'as', 'a', 'âmes', 'âtes', 'èrent'], i: ['is', 'is', 'it', 'îmes', 'îtes', 'irent'],
  u: ['us', 'us', 'ut', 'ûmes', 'ûtes', 'urent'], in: ['ins', 'ins', 'int', 'înmes', 'întes', 'inrent'],
};
const premier = (x) => arr(x)[0];
function irr(def, temps, p) {
  const imparfaitRad = def.impStem || premier(def.pres[3]).replace(/ons$/, '');
  switch (temps) {
    case 'present': return arr(def.pres[p]);
    case 'imparfait': return [imparfaitRad + ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'][p]];
    case 'futur': return [def.fut + ['ai', 'as', 'a', 'ons', 'ez', 'ont'][p]];
    case 'conditionnel': return [def.fut + ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'][p]];
    case 'passeSimple': return [def.ps[0] + PS[def.ps[1]][p]];
    case 'subjonctif': {
      if (def.subj) return arr(def.subj[p]);
      if (p === 3 || p === 4) return [imparfaitRad + (p === 3 ? 'ions' : 'iez')];
      return [premier(def.pres[5]).replace(/ent$/, '') + ['e', 'es', 'e', '', '', 'ent'][p]];
    }
    default: return [];
  }
}
const defIrr = (inf) => IRR[inf] || (DRE[inf] ? dre(inf) : null);

/* ================================================================== */
/* API                                                                 */
/* ================================================================== */
/** Participe passé au masculin singulier */
export function participePasse(inf) {
  const d = defIrr(inf);
  if (d) return d.pp;
  if (IR2[inf]) return inf.slice(0, -1);
  return inf.slice(0, -2) + 'é';
}
/** Participe passé accordé (g : 'm'|'f', n : 's'|'p') */
export function accordPP(inf, g = 'm', n = 's') {
  const d = defIrr(inf);
  if (d && d.ppInvariable) return d.pp;
  if (d && d.ppAccords) return d.ppAccords[(g === 'f' ? 1 : 0) + (n === 'p' ? 2 : 0)];
  const pp = participePasse(inf);
  if (g === 'm' && n === 's') return pp;
  if (g === 'm' && n === 'p') return pp.endsWith('s') ? pp : pp + 's';
  if (g === 'f' && n === 's') return pp + 'e';
  return pp + 'es';
}
export function participePresent(inf) {
  const d = defIrr(inf);
  if (d && d.ppr) return d.ppr;
  if (IR2[inf]) return inf.slice(0, -2) + 'issant';
  if (d) return (d.impStem || premier(d.pres[3]).replace(/ons$/, '')) + 'ant';
  return radicalEr(inf, 'ant', false)[0] + 'ant';
}
export const auxiliaire = (inf) => (infoVerbe(inf) || {}).aux || 'avoir';

/**
 * Conjugue un verbe. Renvoie les formes acceptées (sans le pronom), la 1re étant la forme de référence.
 * @param sujet { g: 'm'|'f'|null, n: 's'|'p' } : sert à l'accord du participe passé avec être
 *        (g null = les deux genres sont acceptés, ex. « je », « nous »).
 */
export function conjuguer(inf, temps, p, sujet = null) {
  const T = TEMPS[temps];
  if (!T) throw new Error('Temps inconnu : ' + temps);
  if (T.aux) {
    const aux = auxiliaire(inf);
    const formesAux = conjuguer(aux, T.aux, p);
    const n = sujet && sujet.n ? sujet.n : (p >= 3 ? 'p' : 's');
    let pps;
    if (aux === 'être') {
      const genres = sujet && sujet.g ? [sujet.g] : ['m', 'f'];
      const nombres = p === 4 && !(sujet && sujet.n) ? ['p', 's'] : [n]; // « vous » de politesse
      pps = uniq(genres.flatMap((g) => nombres.map((nb) => accordPP(inf, g, nb))));
    } else pps = [participePasse(inf)];
    return uniq(formesAux.flatMap((a) => pps.map((pp) => a + ' ' + pp)));
  }
  if (temps === 'imperatif') {
    if (![1, 3, 4].includes(p) || !imperatifExiste(inf)) return [];
    const d = IRR[inf];
    if (d && d.imp) return [d.imp[[1, 3, 4].indexOf(p)]];
    const pres = conjuguer(inf, 'present', p);
    if (p === 1) return pres.map((f) => (/(es|as)$/.test(f) && (ER[inf] || inf === 'ouvrir' || inf === 'aller') ? f.slice(0, -1) : f));
    return pres;
  }
  if (IRR[inf] || DRE[inf]) return irr(defIrr(inf), temps, p);
  if (IR2[inf]) return ir2(inf, temps, p);
  if (ER[inf]) return er(inf, temps, p);
  throw new Error('Verbe inconnu : ' + inf);
}
export const formeRef = (inf, temps, p, sujet) => conjuguer(inf, temps, p, sujet)[0];

/* ================================================================== */
/* Pronoms et sujets                                                   */
/* ================================================================== */
export const SUJETS = [
  { txt: 'je', p: 0, g: null, n: 's' }, { txt: 'tu', p: 1, g: null, n: 's' },
  { txt: 'il', p: 2, g: 'm', n: 's' }, { txt: 'elle', p: 2, g: 'f', n: 's' }, { txt: 'on', p: 2, g: 'm', n: 's', on: true },
  { txt: 'nous', p: 3, g: null, n: 'p' }, { txt: 'vous', p: 4, g: null, n: 'p' },
  { txt: 'ils', p: 5, g: 'm', n: 'p' }, { txt: 'elles', p: 5, g: 'f', n: 'p' },
];
export const PRONOM_PERSONNE = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
export const NOM_PERSONNE = ['1re pers. du singulier', '2e pers. du singulier', '3e pers. du singulier', '1re pers. du pluriel', '2e pers. du pluriel', '3e pers. du pluriel'];

/** « je » + forme, avec élision (j'aime) ; « que » au subjonctif (qu'il). */
export function avecPronom(sujet, forme, temps) {
  let pr = sujet.txt;
  if (pr === 'je' && commenceParVoyelle(forme)) pr = "j'";
  let s = pr.endsWith("'") ? pr + forme : pr + ' ' + forme;
  if (temps === 'subjonctif' || temps === 'subjonctifPasse') s = (/^[aeiouéèêh]/i.test(s) && /^(il|elle|on|ils|elles)\b/.test(s) ? "qu'" : 'que ') + s;
  return s;
}
/** Partie à afficher devant le blanc (« que j' », « nous »…) */
export function prefixePronom(sujet, forme, temps) {
  const complet = avecPronom(sujet, forme, temps);
  return complet.slice(0, complet.length - forme.length).trimEnd();
}

/** Tableau de conjugaison (6 personnes) pour un temps, avec pronoms */
export function tableau(inf, temps) {
  const lignes = [];
  const sujets = [SUJETS[0], SUJETS[1], SUJETS[2], SUJETS[5], SUJETS[6], SUJETS[7]];
  if (temps === 'imperatif') {
    [1, 3, 4].forEach((p) => { const f = conjuguer(inf, 'imperatif', p); if (f.length) lignes.push({ p, txt: f[0], pronom: '' }); });
    return lignes;
  }
  sujets.forEach((s) => {
    const f = conjuguer(inf, temps, s.p, s.p === 2 ? { g: 'm', n: 's' } : s.p === 5 ? { g: 'm', n: 'p' } : (s.p === 4 ? { g: null, n: 'p' } : null));
    const forme = f[0];
    const pre = prefixePronom(s.p === 2 ? { ...s, txt: 'il' } : s, forme, temps);
    lignes.push({ p: s.p, pronom: pre, txt: forme });
  });
  return lignes;
}

/** Retire les accents (pour reconnaître une erreur d'accent seulement) */
export const sansAccents = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe');
