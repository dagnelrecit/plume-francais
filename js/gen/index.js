/**
 * Registre des modules et thèmes. Point d'entrée unique pour générer une question.
 * ctx = { d: difficulté 1 à 3, niveau: 5 (5e année) à 8 (2e secondaire) }
 */
import { THEMES as M1 } from './m1-conjugaison.js';
import { THEMES as M2 } from './m2-accords.js';
import { THEMES as M3 } from './m3-homophones.js';
import { THEMES as M4 } from './m4-classes.js';
import { THEMES as PERSO, nbItems } from './perso.js';
import { choice } from './util.js';
export { NIVEAUX } from './util.js';
export { setBanque } from './perso.js';

export const MODULES = [
  { id: 'm1', num: 1, titre: 'Conjugaison', resume: 'Temps simples et composés, impératif, participes', themes: M1, couleur: 'var(--m1)', icone: '⏳' },
  { id: 'm2', num: 2, titre: 'Accords', resume: 'Groupe du nom, sujet-verbe, participe passé', themes: M2, couleur: 'var(--m2)', icone: '🔗' },
  { id: 'm3', num: 3, titre: 'Homophones', resume: 'a/à, son/sont, leur/leurs… avec les manipulations', themes: M3, couleur: 'var(--m3)', icone: '👂' },
  { id: 'm4', num: 4, titre: 'Classes et fonctions', resume: 'Classes de mots, groupes, sujet, compléments', themes: M4, couleur: 'var(--m4)', icone: '🧩' },
  { id: 'perso', num: '✏️', titre: 'Activités de mon enseignant·e', resume: 'Questions préparées par ton enseignant·e', themes: PERSO, couleur: 'var(--m5)', icone: '✏️', perso: true },
];
export const MODULE_BY_ID = Object.fromEntries(MODULES.map((m) => [m.id, m]));
export const MODULES_FIXES = MODULES.filter((m) => !m.perso);
/** Modules visibles (le module des activités de l'enseignant n'apparaît que s'il contient des questions) */
export const modulesVisibles = () => MODULES.filter((m) => !m.perso || nbItems() > 0);

export function themeLabel(moduleId, themeId) {
  return MODULE_BY_ID[moduleId]?.themes[themeId]?.label || themeId;
}
/** Thèmes offerts pour un niveau scolaire */
export function themesDisponibles(moduleId, niveau) {
  const m = MODULE_BY_ID[moduleId];
  return m ? Object.keys(m.themes).filter((t) => (m.themes[t].niveauMin || 0) <= niveau) : [];
}

export function generate(moduleId, themeId, ctx) {
  const mod = MODULE_BY_ID[moduleId];
  const theme = mod && mod.themes[themeId];
  if (!theme) throw new Error(`Thème inconnu (${moduleId}/${themeId})`);
  const c = { d: ctx.d || 2, niveau: Math.max(ctx.niveau || 8, theme.niveauMin || 0) };
  for (let i = 0; i < 12; i++) {
    try {
      const q = theme.gen(c);
      return { ...q, module: moduleId, theme: themeId, themeLabel: theme.label, difficulty: c.d, uid: Math.random().toString(36).slice(2) };
    } catch (e) {
      if (i === 11) console.warn('Générateur', moduleId, themeId, e);
    }
  }
  throw new Error(`Impossible de générer une question (${moduleId}/${themeId})`);
}

/**
 * Défi mixte : choisit un thème au hasard, en favorisant les thèmes les moins réussis.
 * stats : { 'm2/gn': {n, ok} }
 */
export function pickMixed(stats = {}, allowed = null, niveau = 8) {
  const all = [];
  for (const m of MODULES) {
    if (allowed && !allowed.includes(m.id)) continue;
    for (const t of themesDisponibles(m.id, niveau)) {
      const s = stats[`${m.id}/${t}`];
      const rate = s && s.n >= 3 ? s.ok / s.n : 0.6;
      all.push({ m: m.id, t, w: (0.4 + (1 - rate) * 1.6) / (m.id === 'm3' ? 3 : 1) }); // homophones : beaucoup de petits thèmes
    }
  }
  if (!all.length) return null;
  const total = all.reduce((s, x) => s + x.w, 0);
  let r = Math.random() * total;
  for (const x of all) { r -= x.w; if (r <= 0) return x; }
  return choice(all);
}
