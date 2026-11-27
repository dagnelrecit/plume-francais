/** util.js — Outils communs aux générateurs de questions. */
import { escapeHtml } from '../ui/render.js';
import { normaliser } from '../fr/check.js';

export const rand = (n) => Math.floor(Math.random() * n);
export const choice = (a) => a[rand(a.length)];
export function shuffle(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = rand(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }
export const esc = escapeHtml;
export const maj = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
export const NIVEAUX = { 5: '5e année', 6: '6e année', 7: '1re secondaire', 8: '2e secondaire' };

/** Choisit un élément d'une liste selon le niveau scolaire et la difficulté (1 facile · 2 moyen · 3 difficile). */
export function pickNiveau(liste, ctx, nivDe = (x) => x.niv) {
  const ok = liste.filter((x) => nivDe(x) <= ctx.niveau);
  if (!ok.length) throw new Error('Aucun élément pour ce niveau');
  const poids = ok.map((x) => {
    const n = nivDe(x);
    if (ctx.d === 1) return 1 + Math.max(0, ctx.niveau - n);
    if (ctx.d === 3) return n === ctx.niveau ? 4 : 1;
    return 1;
  });
  let r = Math.random() * poids.reduce((s, p) => s + p, 0);
  for (let i = 0; i < ok.length; i++) { r -= poids[i]; if (r <= 0) return ok[i]; }
  return ok[ok.length - 1];
}

/**
 * Construit une question à choix : bonne réponse + distracteurs (chacun peut porter un code d'erreur).
 * distracteurs : [{ txt, code }]
 */
export function choix(bonne, distracteurs, { max = 4, ordre = false } = {}) {
  const vus = new Set([normaliser(bonne)]);
  const d = [];
  for (const x of distracteurs) {
    const k = normaliser(x.txt);
    if (!x.txt || vus.has(k)) continue;
    vus.add(k); d.push(x);
    if (d.length >= max - 1) break;
  }
  const items = [{ txt: bonne, bon: true }, ...d];
  const liste = ordre ? items : shuffle(items);
  const pieges = {};
  liste.forEach((x, i) => { if (x.code) pieges[i] = x.code; });
  return { answerType: 'choice', choices: liste.map((x) => ({ html: esc(x.txt), txt: x.txt })), answer: liste.findIndex((x) => x.bon), pieges };
}

/** Pièges pour une réponse à écrire : { forme normalisée: code } (jamais une forme acceptée). */
export function piegesTexte(acceptes, liste) {
  const ok = new Set(acceptes.map(normaliser));
  const p = {};
  for (const { txt, code } of liste) {
    const k = normaliser(txt);
    if (!txt || ok.has(k) || p[k]) continue;
    p[k] = code;
  }
  return p;
}

/** Blanc dans une phrase : « Mon frère [a] faim » → HTML avec un trou souligné */
export function phraseATrou(t, remplacement = '<span class="trou">_____</span>') {
  return esc(t).replace(/\[[^\]]*\]/, remplacement);
}
export const contenuCrochets = (t) => (/\[([^\]]*)\]/.exec(t) || [])[1] || '';
export const sansCrochets = (t, mot) => t.replace(/\[[^\]]*\]/, mot);
export const debutDePhrase = (t) => /^\s*\[/.test(t);
