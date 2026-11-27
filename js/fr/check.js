/**
 * check.js — Correction des réponses (texte, choix, mots à cliquer).
 * Correction tolérante pour la forme (majuscule, espaces, apostrophe droite ou courbe, point final),
 * stricte pour l'orthographe. Une réponse correcte sauf les accents est signalée comme telle.
 */
import { sansAccents } from './conjugaison.js';

export function normaliser(s) {
  return String(s ?? '')
    .replace(/[’‘`´]/g, "'")
    .replace(/ /g, ' ')
    .toLowerCase()
    .replace(/\s*'\s*/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/[\s.!?;,]+$/, '')
    .trim();
}

/**
 * @returns {status: 'correct'|'wrong'|'accent'|'invalid', message?}
 */
export function verifier(q, input) {
  if (q.answerType === 'choice') {
    if (typeof input !== 'number') return { status: 'invalid', message: 'Choisis une réponse.' };
    return { status: input === q.answer ? 'correct' : 'wrong' };
  }
  if (q.answerType === 'multi' || q.answerType === 'mots') {
    const sel = [...(input || [])].sort((a, b) => a - b);
    if (!sel.length) return { status: 'invalid', message: q.answerType === 'mots' ? 'Clique sur au moins un mot.' : 'Choisis au moins une réponse.' };
    const att = [...q.answer].sort((a, b) => a - b);
    const ok = sel.length === att.length && sel.every((v, i) => v === att[i]);
    if (ok) return { status: 'correct' };
    const bons = sel.filter((i) => att.includes(i)).length;
    const message = bons === att.length
      ? 'Tu as trouvé tous les bons mots, mais tu en as sélectionné un ou plusieurs de trop.'
      : `Tu as trouvé ${bons} bonne${bons > 1 ? 's' : ''} réponse${bons > 1 ? 's' : ''} sur ${att.length}${sel.length > bons ? ', et au moins un choix ne convient pas' : ''}.`;
    return { status: 'wrong', message };
  }
  // Texte
  const n = normaliser(input);
  if (!n) return { status: 'invalid', message: 'Écris ta réponse.' };
  const acceptes = (q.accept || []).map(normaliser);
  if (acceptes.includes(n)) return { status: 'correct' };
  if (acceptes.some((a) => sansAccents(a) === sansAccents(n))) return { status: 'accent', message: 'Presque! Vérifie les accents (é, è, ê, à, ç…).' };
  return { status: 'wrong' };
}

/** Une réponse texte est-elle exactement une des formes « pièges » connues? */
export function piegeTexte(q, input) {
  if (!q.pieges) return null;
  if (q.answerType === 'text') return q.pieges[normaliser(input)] || null;
  if (q.answerType === 'choice') return q.pieges[input] || null;
  return null;
}
