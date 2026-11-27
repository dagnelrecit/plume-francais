/**
 * Activités de l'enseignant·e : questions ajoutées dans l'espace enseignant (onglet ✏️ Banque).
 * Types : « choix » (choix multiple), « texte » (réponse à écrire), « mots » (mots à cliquer, marqués *ainsi*).
 * Tout le contenu est échappé avant l'affichage (aucun HTML de l'enseignant n'est interprété).
 */
import { esc, shuffle, choice } from './util.js';
import { phraseHtml } from './m4-classes.js';

export const THEMES = {};
let ITEMS = [];

/** Identifiant court et stable d'un thème (≤ 20 caractères) */
export function idTheme(label) {
  let h = 0;
  for (const c of String(label)) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return 'p' + h.toString(36);
}

export function setBanque(items) {
  ITEMS = (items || []).filter((x) => x && x.id && x.enonce && ['choix', 'texte', 'mots'].includes(x.type));
  Object.keys(THEMES).forEach((k) => delete THEMES[k]);
  ITEMS.forEach((it) => {
    const t = idTheme(it.theme || 'Activités');
    if (!THEMES[t]) THEMES[t] = { label: String(it.theme || 'Activités').slice(0, 60), gen: (ctx) => genItem(t, ctx), items: [], auteur: it.nomAuteur || '' };
    THEMES[t].items.push(it);
  });
  Object.values(THEMES).forEach((th) => { th.niveauMin = Math.min(...th.items.map((i) => Number(i.niv) || 0)); });
}
export const nbItems = () => ITEMS.length;

/** Énoncé : « ___ » devient un trou; le reste est échappé. */
const enonceHtml = (s) => esc(s).replace(/_{3,}/g, '<span class="trou">_____</span>');

export function questionDepuisItem(it) {
  const base = {
    prompt: 'Activité de ton enseignant·e', phrase: it.type === 'mots' ? null : enonceHtml(it.enonce), niv: Number(it.niv) || 0, itemId: it.id,
    explication: { regle: it.explication ? esc(it.explication) : '', etapes: [] }, coupDePouce: it.indice ? esc(it.indice) : null, questionTxt: String(it.enonce).replace(/\*/g, '').slice(0, 380),
  };
  if (it.type === 'choix') {
    const bonne = String((it.reponses || [])[0] || '');
    const liste = shuffle([bonne, ...(it.choix || []).filter((c) => c && c !== bonne)].slice(0, 6));
    return { ...base, prompt: it.consigne ? esc(it.consigne) : 'Choisis la bonne réponse.', answerType: 'choice', choices: liste.map((c) => ({ html: esc(c), txt: c })), answer: liste.indexOf(bonne), attenduTxt: bonne, reponseHtml: esc(bonne) };
  }
  if (it.type === 'texte') {
    const acc = (it.reponses || []).map(String).filter(Boolean);
    return { ...base, prompt: it.consigne ? esc(it.consigne) : 'Écris ta réponse.', answerType: 'text', accept: acc, attenduTxt: acc[0] || '', reponseHtml: esc(acc[0] || ''), placeholder: 'Écris ta réponse…' };
  }
  // Mots à cliquer : *mot* = mot attendu
  const tokens = [], answer = [];
  const rx = /\*([^*]+)\*|([^\s*]+)/g;
  let m;
  while ((m = rx.exec(it.enonce))) {
    const brut = m[1] || m[2];
    const parts = /^(.*?)([.,!?;:]*)$/.exec(brut);
    if (parts[1]) { if (m[1]) answer.push(tokens.length); tokens.push({ txt: parts[1], punct: false, cliquable: true }); }
    if (parts[2]) parts[2].split('').forEach((p) => tokens.push({ txt: p, punct: true, cliquable: false }));
  }
  const bons = answer.map((i) => tokens[i].txt);
  return { ...base, prompt: it.consigne ? esc(it.consigne) : 'Clique sur les bons mots, puis vérifie.', answerType: 'mots', tokens, answer,
    phraseHtml: (cl) => phraseHtml(tokens, -1, -1, cl), attenduTxt: bons.join(', '), reponseHtml: esc(bons.join(' · ')) };
}

function genItem(t, ctx) {
  const th = THEMES[t];
  if (!th) throw new Error('Activité introuvable');
  const ok = th.items.filter((i) => !Number(i.niv) || Number(i.niv) <= ctx.niveau);
  const it = choice(ok.length ? ok : th.items);
  return questionDepuisItem(it);
}
