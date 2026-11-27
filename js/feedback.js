/**
 * feedback.js — Rétroaction constructive (modèle de Hattie et Timperley), version CONSERVATRICE.
 *
 *  Où vais-je?          → INTENTIONS : « Je suis capable de… » affiché pendant la série.
 *  Où en suis-je?       → diagnostiquer() : nomme l'erreur SEULEMENT si la réponse de l'élève correspond
 *                          exactement à une erreur connue (les « pièges » prévus par chaque question).
 *                          Sinon : indice de stratégie général (INDICES), en une phrase.
 *  Quelle est la suite? → prochaineEtape() : UNE seule piste dans le bilan, avec une série ciblée.
 *
 * Les textes sont modifiables ici sans toucher au reste de l'application.
 */
import { piegeTexte } from './fr/check.js';
import { HOMOPHONES } from '../data/banque-homophones.js';

/* ================================================================== */
/* Intentions d'apprentissage                                          */
/* ================================================================== */
export const INTENTIONS = {
  'm1/present': 'Je suis capable de conjuguer un verbe au présent de l\'indicatif.',
  'm1/imparfait': 'Je suis capable de conjuguer un verbe à l\'imparfait.',
  'm1/futur': 'Je suis capable de conjuguer un verbe au futur simple.',
  'm1/conditionnel': 'Je suis capable de conjuguer un verbe au conditionnel présent.',
  'm1/composes': 'Je suis capable de former un temps composé (auxiliaire + participe passé).',
  'm1/imperatif': 'Je suis capable de conjuguer un verbe à l\'impératif présent.',
  'm1/participes': 'Je suis capable d\'écrire le participe présent et le participe passé d\'un verbe.',
  'm1/auxiliaire': 'Je suis capable de choisir le bon auxiliaire : être ou avoir.',
  'm1/contexte': 'Je suis capable de choisir le temps du verbe d\'après les indices de la phrase.',
  'm1/identifier': 'Je suis capable de reconnaître le mode et le temps d\'un verbe conjugué.',
  'm1/particularites': 'Je suis capable de conjuguer les verbes qui ont des particularités orthographiques.',
  'm1/passeSimple': 'Je suis capable de conjuguer un verbe au passé simple.',
  'm1/subjonctif': 'Je suis capable de conjuguer un verbe au subjonctif présent.',
  'm2/gn': 'Je suis capable d\'accorder le déterminant et l\'adjectif avec le nom dans un groupe du nom.',
  'm2/pluriel': 'Je suis capable d\'écrire le pluriel des noms et des adjectifs.',
  'm2/feminin': 'Je suis capable d\'écrire le féminin des noms et des adjectifs.',
  'm2/sujetVerbe': 'Je suis capable d\'accorder le verbe avec le noyau du sujet, même quand c\'est difficile.',
  'm2/ppEtre': 'Je suis capable d\'accorder le participe passé employé avec être.',
  'm2/attribut': 'Je suis capable d\'accorder l\'adjectif attribut du sujet.',
  'm2/ppAvoir': 'Je suis capable d\'accorder (ou non) le participe passé employé avec avoir.',
  'm4/classes': 'Je suis capable de reconnaître la classe d\'un mot.',
  'm4/cliquer': 'Je suis capable de repérer tous les mots d\'une même classe dans une phrase.',
  'm4/fonctionsPhrase': 'Je suis capable de reconnaître le sujet, le prédicat et le complément de phrase.',
  'm4/sujet': 'Je suis capable de repérer le sujet d\'une phrase avec les manipulations.',
  'm4/groupes': 'Je suis capable de reconnaître le type d\'un groupe de mots.',
  'm4/fonctionsGroupe': 'Je suis capable de reconnaître les fonctions dans le groupe du verbe et le groupe du nom.',
  'm4/manipulations': 'Je suis capable d\'utiliser les manipulations syntaxiques pour analyser une phrase.',
};
HOMOPHONES.forEach((h) => { INTENTIONS[`m3/${h.id}`] = `Je suis capable de distinguer les homophones ${h.titre} à l'aide d'une manipulation.`; });

/** Indice de stratégie (une phrase) quand aucune erreur précise n'est reconnue. */
const INDICES = {
  m1: 'Trouve d\'abord le groupe du verbe et son radical, puis ajoute la terminaison du temps qui correspond à la personne.',
  'm1/composes': 'Conjugue l\'auxiliaire (être ou avoir) au temps demandé, puis ajoute le participe passé.',
  'm1/contexte': 'Repère les indices de temps (hier, demain, si…, quand…, il faut que…) avant de conjuguer.',
  'm1/identifier': 'Regarde la terminaison : -ais/-ait (imparfait), -rai/-ra (futur), -rais/-rait (conditionnel)… et s\'il y a un auxiliaire.',
  'm1/auxiliaire': 'La plupart des verbes utilisent avoir; être sert surtout aux verbes de déplacement ou de changement d\'état (aller, venir, partir, tomber, naître…).',
  m2: 'Trouve le mot qui commande l\'accord (le noyau), puis détermine son genre et son nombre.',
  'm2/sujetVerbe': 'Trouve le sujet avec « C\'est… qui », puis son noyau; ne te laisse pas tromper par les mots placés entre le sujet et le verbe.',
  'm2/ppEtre': 'Avec être, le participe passé s\'accorde avec le sujet : trouve le sujet, son genre et son nombre.',
  'm2/ppAvoir': 'Avec avoir, le participe passé s\'accorde seulement avec un complément direct placé AVANT le verbe.',
  'm2/pluriel': 'Le pluriel se forme le plus souvent avec -s, mais certaines finales (-al, -ail, -eau, -eu, -ou) ont des règles particulières.',
  'm2/feminin': 'Le féminin se forme souvent avec -e, mais certaines finales changent (-eux → -euse, -if → -ive, -er → -ère…).',
  m3: 'Remplace le mot par un autre mot (avait, était, mon…) : si la phrase a encore du sens, tu as trouvé le bon homophone.',
  m4: 'Utilise les manipulations : effacement, déplacement, remplacement, encadrement.',
  'm4/classes': 'Essaie les tests : peut-on mettre un déterminant devant (nom)? « très » (adjectif)? « ne… pas » autour (verbe)?',
  perso: 'Relis attentivement la consigne et la phrase avant de répondre.',
};
export function indiceProcessus(q) {
  return INDICES[`${q.module}/${q.theme}`] || INDICES[q.module] || null;
}

/* ================================================================== */
/* Erreurs fréquentes : message (une phrase), nom (pour l'enseignant) et série ciblée     */
/* ================================================================== */
export const ERREURS = {
  // Conjugaison
  futurCond:   { nom: 'la confusion futur / conditionnel', msg: 'Tu as écrit le conditionnel (-rais, -rait) : au futur simple, la terminaison est -rai, -ras, -ra… (sans i à la 1re personne).', pratique: { m: 'm1', t: 'futur', d: 2 } },
  condFutur:   { nom: 'la confusion conditionnel / futur', msg: 'Tu as écrit le futur : au conditionnel présent, la terminaison est -rais, -rait, -raient… (comme l\'imparfait, après le r).', pratique: { m: 'm1', t: 'conditionnel', d: 2 } },
  personne:    { nom: 'la terminaison selon la personne', msg: 'Le temps est bon, mais la terminaison ne correspond pas à la personne du sujet.', pratique: { m: 'm1', t: 'present', d: 1 } },
  autreTemps:  { nom: 'le choix du temps', msg: 'La forme est bien écrite, mais elle est à un autre temps que celui demandé.', pratique: { m: 'm1', t: 'identifier', d: 1 } },
  accents:     { nom: 'les accents', msg: 'Il ne manque que les accents : vérifie é, è, ê.', pratique: null },
  ger:         { nom: 'les verbes en -ger', msg: 'Pour les verbes en -ger, on garde un e après le g devant a et o (nous mangeons, il mangeait).', pratique: { m: 'm1', t: 'particularites', d: 1 } },
  cer:         { nom: 'les verbes en -cer', msg: 'Pour les verbes en -cer, le c devient ç devant a et o (nous commençons, il commençait).', pratique: { m: 'm1', t: 'particularites', d: 1 } },
  accentGrave: { nom: 'le é qui devient è', msg: 'Devant une syllabe muette (e, es, ent), le é ou le e du radical devient è (je cède, il lève).', pratique: { m: 'm1', t: 'particularites', d: 2 } },
  doublement:  { nom: 'les verbes en -eler et -eter', msg: 'Appeler et jeter doublent la consonne devant un e muet (j\'appelle, je jette, j\'appellerai).', pratique: { m: 'm1', t: 'particularites', d: 3 } },
  rrFutur:     { nom: 'les deux r au futur', msg: 'Pour courir, mourir, voir et envoyer, il y a deux r au futur et au conditionnel (je courrai, je verrai).', pratique: { m: 'm1', t: 'particularites', d: 3 } },
  yI:          { nom: 'les verbes en -yer', msg: 'Pour les verbes en -oyer et -uyer, le y devient i devant un e muet (il emploie, il nettoiera).', pratique: { m: 'm1', t: 'particularites', d: 2 } },
  finirIss:    { nom: 'les verbes comme finir', msg: 'Les verbes comme finir prennent -iss- au pluriel du présent, à l\'imparfait et au subjonctif (nous finissons).', pratique: { m: 'm1', t: 'present', d: 2 } },
  auxiliaire:  { nom: 'le choix de l\'auxiliaire', msg: 'Ce verbe se conjugue avec l\'autre auxiliaire : les verbes de déplacement ou de changement d\'état (aller, partir, venir, tomber…) prennent être.', pratique: { m: 'm1', t: 'auxiliaire', d: 1 } },
  accordEtre:  { nom: 'l\'accord du participe passé avec être', msg: 'Avec l\'auxiliaire être, le participe passé s\'accorde en genre et en nombre avec le sujet.', pratique: { m: 'm2', t: 'ppEtre', d: 1 } },
  imperatifS:  { nom: 'le s à l\'impératif', msg: 'À l\'impératif, les verbes en -er (et aller, ouvrir) ne prennent pas de s à la 2e personne du singulier : mange, va.', pratique: { m: 'm1', t: 'imperatif', d: 1 } },
  ppInfinitif: { nom: 'participe passé ou infinitif', msg: 'Après un auxiliaire, on écrit le participe passé (-é), pas l\'infinitif (-er) : remplace par « vendu ».', pratique: { m: 'm3', t: 'er', d: 1 } },
  ppFinal:     { nom: 'la lettre finale du participe passé', msg: 'Pour trouver la lettre muette à la fin du participe passé, mets-le au féminin : mise → mis, faite → fait, finie → fini.', pratique: { m: 'm1', t: 'participes', d: 2 } },
  // Accords
  gnAccord:    { nom: 'l\'accord dans le groupe du nom', msg: 'Dans le GN, le déterminant et l\'adjectif reçoivent le genre et le nombre du nom noyau.', pratique: { m: 'm2', t: 'gn', d: 1 } },
  plurielS:    { nom: 'le pluriel en -s ou en -x', msg: 'Vérifie la règle de cette finale : la plupart des mots prennent -s, mais -eau, -eu et certains -ou prennent -x.', pratique: { m: 'm2', t: 'pluriel', d: 1 } },
  plurielAL:   { nom: 'le pluriel des mots en -al et en -ail', msg: 'La plupart des mots en -al font -aux (cheval → chevaux), sauf bal, carnaval, festival, récital… Les mots en -ail prennent -s, sauf travail, vitrail, corail…', pratique: { m: 'm2', t: 'pluriel', d: 2 } },
  plurielOU:   { nom: 'le pluriel des mots en -ou', msg: 'Les mots en -ou prennent -s, sauf 7 mots qui prennent -x : bijou, caillou, chou, genou, hibou, joujou, pou.', pratique: { m: 'm2', t: 'pluriel', d: 2 } },
  plurielInv:  { nom: 'les mots terminés par -s, -x ou -z', msg: 'Un mot qui se termine déjà par -s, -x ou -z ne change pas au pluriel (un nez, des nez).', pratique: { m: 'm2', t: 'pluriel', d: 1 } },
  feminin:     { nom: 'la formation du féminin', msg: 'Cette finale a une règle particulière au féminin (-eux → -euse, -if → -ive, -er → -ère, consonne doublée…).', pratique: { m: 'm2', t: 'feminin', d: 2 } },
  svProche:    { nom: 'le nom placé près du verbe', msg: 'Tu as accordé le verbe avec le nom le plus proche. Trouve le noyau du sujet avec « C\'est… qui » : c\'est lui qui commande l\'accord.', pratique: { m: 'm2', t: 'sujetVerbe', d: 2 } },
  svEcran:     { nom: 'le pronom écran', msg: 'Le pronom placé devant le verbe (les, leur, nous, lui…) n\'est pas le sujet : c\'est un complément. Cherche le vrai sujet.', pratique: { m: 'm2', t: 'sujetVerbe', d: 2 } },
  svInverse:   { nom: 'le sujet placé après le verbe', msg: 'Ici, le sujet est placé APRÈS le verbe. Pose la question « Qui est-ce qui…? » pour le trouver.', pratique: { m: 'm2', t: 'sujetVerbe', d: 3 } },
  svQui:       { nom: 'l\'accord avec le sujet « qui »', msg: 'Quand le sujet est « qui », le verbe s\'accorde avec le mot que « qui » remplace (son antécédent).', pratique: { m: 'm2', t: 'sujetVerbe', d: 3 } },
  svMultiple:  { nom: 'le sujet à plusieurs noyaux', msg: 'Le sujet contient plusieurs noyaux réunis par « et » : remplace-le par un pronom pluriel (ils, elles, nous, vous).', pratique: { m: 'm2', t: 'sujetVerbe', d: 2 } },
  svEloigne:   { nom: 'le sujet éloigné du verbe', msg: 'Des mots séparent le sujet du verbe : efface-les pour voir le sujet et le verbe côte à côte.', pratique: { m: 'm2', t: 'sujetVerbe', d: 2 } },
  ppEtre:      { nom: 'l\'accord du participe passé avec être', msg: 'Avec être, le participe passé s\'accorde avec le sujet : trouve son genre et son nombre.', pratique: { m: 'm2', t: 'ppEtre', d: 1 } },
  ppAvoirSujet:{ nom: 'l\'accord du participe passé avec avoir', msg: 'Avec avoir, le participe passé ne s\'accorde JAMAIS avec le sujet.', pratique: { m: 'm2', t: 'ppAvoir', d: 2 } },
  ppAvoirApres:{ nom: 'le complément direct placé après', msg: 'Le complément direct est placé APRÈS le verbe (ou il n\'y en a pas) : le participe passé employé avec avoir reste invariable.', pratique: { m: 'm2', t: 'ppAvoir', d: 2 } },
  ppAvoirAvant:{ nom: 'le complément direct placé avant', msg: 'Le complément direct (que, l\', les…) est placé AVANT le verbe : le participe passé s\'accorde avec lui.', pratique: { m: 'm2', t: 'ppAvoir', d: 3 } },
  attribut:    { nom: 'l\'accord de l\'attribut du sujet', msg: 'L\'adjectif attribut (après être, sembler, devenir…) s\'accorde avec le sujet.', pratique: { m: 'm2', t: 'attribut', d: 1 } },
  // Classes et fonctions
  clDetPron:   { nom: 'déterminant ou pronom', msg: '« le, la, les, l\' » sont des déterminants devant un nom, mais des pronoms devant un verbe.', pratique: { m: 'm4', t: 'classes', d: 2 } },
  clAdjAdv:    { nom: 'adjectif ou adverbe', msg: 'L\'adjectif varie et précise un nom; l\'adverbe est invariable et modifie souvent un verbe ou un adjectif.', pratique: { m: 'm4', t: 'classes', d: 2 } },
  clNomVerbe:  { nom: 'nom ou verbe', msg: 'Le verbe peut être encadré par « ne… pas »; le nom peut être précédé d\'un déterminant.', pratique: { m: 'm4', t: 'classes', d: 1 } },
  clPrepConj:  { nom: 'préposition ou conjonction', msg: 'La préposition introduit un groupe (à, de, dans, pour…); la conjonction joint des éléments (et, ou, mais, quand…).', pratique: { m: 'm4', t: 'classes', d: 3 } },
  fnSujetCP:   { nom: 'sujet ou complément de phrase', msg: 'Le complément de phrase peut être effacé et déplacé; le sujet, non (essaie « C\'est… qui »).', pratique: { m: 'm4', t: 'fonctionsPhrase', d: 1 } },
  fnCpCi:      { nom: 'complément de phrase ou complément du verbe', msg: 'Essaie de déplacer le groupe en début de phrase : si ça ne fonctionne pas, c\'est un complément du verbe (dans le prédicat).', pratique: { m: 'm4', t: 'fonctionsPhrase', d: 2 } },
  fnCdCi:      { nom: 'complément direct ou indirect', msg: 'Le complément indirect commence par une préposition (à, de…); le complément direct, non.', pratique: { m: 'm4', t: 'fonctionsGroupe', d: 2 } },
  fnAttrCd:    { nom: 'attribut ou complément direct', msg: 'Après un verbe attributif (être, sembler, devenir…), le groupe est un attribut du sujet, pas un complément direct.', pratique: { m: 'm4', t: 'fonctionsGroupe', d: 2 } },
};
HOMOPHONES.forEach((h) => {
  ERREURS['hom' + h.id.charAt(0).toUpperCase() + h.id.slice(1)] = { nom: `les homophones ${h.titre}`, msg: `Pour distinguer ${h.titre}, fais une manipulation : ${Object.entries(h.infos).filter(([, i]) => i.remp).map(([m, i]) => `« ${m} » se remplace par « ${i.remp} »`).join(', ') || 'remplace le mot par un autre'}.`, pratique: { m: 'm3', t: h.id, d: 1 } };
});
export const codeHomophone = (id) => 'hom' + id.charAt(0).toUpperCase() + id.slice(1);

/** Félicitation brève centrée sur la stratégie. */
const PROCESSUS = {
  m1: 'Bonne terminaison!', 'm1/composes': 'Auxiliaire et participe : bien joué.', 'm1/contexte': 'Bons indices de temps repérés.',
  m2: 'Bon repérage du noyau.', 'm2/sujetVerbe': 'Tu as bien trouvé le sujet.', m3: 'Bonne manipulation.', m4: 'Bonne analyse.',
};
export function felicitation(q) { return PROCESSUS[`${q.module}/${q.theme}`] || PROCESSUS[q.module] || null; }

/**
 * Diagnostic : renvoie { code, msg } seulement si la réponse est exactement un piège connu de la question.
 * La question peut fournir un message propre à la réponse (q.messages[code]).
 */
export function diagnostiquer(q, input) {
  const code = piegeTexte(q, input);
  if (!code || !ERREURS[code]) return null;
  return { code, msg: (q.messages && q.messages[code]) || ERREURS[code].msg };
}

/** Coup de pouce facultatif au 1er essai (sans donner la réponse). */
export function premiereEtape(q) { return q.coupDePouce || null; }

/** Bilan : UNE seule prochaine étape. results : [{ q, success, diag }] */
export function prochaineEtape(results) {
  const compte = {};
  results.forEach((r) => { if (r.diag && ERREURS[r.diag]) compte[r.diag] = (compte[r.diag] || 0) + 1; });
  const top = Object.entries(compte).sort((a, b) => b[1] - a[1])[0];
  if (top && ERREURS[top[0]].pratique) {
    const e = ERREURS[top[0]];
    return { type: 'erreur', texte: `Ce qui t'a le plus fait trébucher : ${e.nom}${top[1] > 1 ? ` (${top[1]} fois)` : ''}.`, rappel: e.msg, pratique: e.pratique };
  }
  const echecs = {};
  results.filter((r) => !r.success).forEach((r) => { const k = `${r.q.module}/${r.q.theme}`; echecs[k] = (echecs[k] || { n: 0, q: r.q }); echecs[k].n++; });
  const pire = Object.values(echecs).sort((a, b) => b.n - a.n)[0];
  if (pire && pire.n >= 2) {
    return { type: 'theme', texte: `Le thème à revoir : ${pire.q.themeLabel.toLowerCase()}.`, rappel: indiceProcessus(pire.q), pratique: { m: pire.q.module, t: pire.q.theme, d: pire.q.difficulty } };
  }
  const n = results.length, ok = results.filter((r) => r.success).length;
  if (n && ok / n >= 0.8) {
    const q = results[results.length - 1].q;
    const intention = INTENTIONS[`${q.module}/${q.theme}`];
    return { type: 'reussite', texte: intention ? `Bravo : ${intention.charAt(0).toLowerCase()}${intention.slice(1)}` : 'Très bonne série!', rappel: 'Prochain défi : essaie la difficulté suivante, un niveau plus avancé ou le défi mixte.' };
  }
  return null;
}
