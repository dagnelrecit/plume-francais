/** csv.js — Importation de questions dans la banque (fichier CSV, séparateur ; ou ,). */
/** Lecture d'un CSV (séparateur ; ou ,) avec guillemets */
export function lireCsv(texte) {
  const t = texte.replace(/^﻿/, '');
  const sep = (t.split('\n')[0].match(/;/g) || []).length >= (t.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  const lignes = []; let ligne = [], champ = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"' && t[i + 1] === '"') { champ += '"'; i++; } else if (c === '"') q = false; else champ += c; }
    else if (c === '"') q = true;
    else if (c === sep) { ligne.push(champ); champ = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; ligne.push(champ); champ = ''; if (ligne.some((x) => x.trim())) lignes.push(ligne); ligne = []; }
    else champ += c;
  }
  ligne.push(champ); if (ligne.some((x) => x.trim())) lignes.push(ligne);
  return lignes;
}
export function itemsDepuisCsv(lignes) {
  const tete = lignes[0].map((x) => x.trim().toLowerCase());
  const col = (nom) => tete.indexOf(nom);
  if (col('type') < 0 || col('enonce') < 0) throw new Error('Colonnes « type » et « enonce » introuvables : utilise le modèle.');
  return lignes.slice(1).map((l) => {
    const v = (nom) => (col(nom) >= 0 ? String(l[col(nom)] || '').trim() : '');
    const type = v('type').toLowerCase();
    const bonne = v('bonne_reponse');
    const autres = v('autres_reponses').split('|').map((s) => s.trim()).filter(Boolean);
    return { type, theme: v('theme') || 'Importé', niv: Number(v('niveau')) || 0, consigne: v('consigne'), enonce: v('enonce'), explication: v('explication'),
      choix: type === 'choix' ? [bonne, ...autres] : [], reponses: type === 'mots' ? [] : [bonne, ...(type === 'texte' ? autres : [])].filter(Boolean), portee: 'moi' };
  });
}
