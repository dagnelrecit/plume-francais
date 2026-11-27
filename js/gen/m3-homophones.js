/**
 * Module 3 — Homophones : une manipulation (remplacement) permet de choisir le bon mot.
 */
import { HOMOPHONES } from '../../data/banque-homophones.js';
import { codeHomophone } from '../feedback.js';
import { choice, esc, maj, shuffle, phraseATrou, contenuCrochets, sansCrochets, debutDePhrase } from './util.js';

const decouper = (serie, brut) => {
  if (!serie.suffixe) return { mot: brut, base: '', fin: brut };
  const [base, fin] = brut.split('|');
  return { mot: base + fin, base, fin: '-' + fin };
};
const formeAvec = (serie, base, fin) => (serie.suffixe ? base + fin.replace(/^-/, '') : fin);

function genSerie(serie) {
  return (ctx) => {
    const t = choice(serie.phrases);
    const brut = contenuCrochets(t);
    const { mot, base, fin } = decouper(serie, brut);
    const debut = debutDePhrase(t);
    const cap = (s) => (debut ? maj(s) : s);
    const bonCle = Object.keys(serie.infos).find((k) => k.toLowerCase() === fin.toLowerCase()) || fin;
    const options = (ctx.d === 1 && serie.mots.length > 3) ? [bonCle, ...shuffle(serie.mots.filter((m) => m !== bonCle)).slice(0, 2)] : serie.mots;
    const liste = shuffle(options);
    const choices = liste.map((m) => { const f = cap(formeAvec(serie, base, m)); return { html: esc(f), txt: f }; });
    const answer = liste.indexOf(bonCle);
    const code = codeHomophone(serie.id);
    const pieges = {};
    liste.forEach((m, i) => { if (i !== answer) pieges[i] = code; });
    // Rétroaction précise : la manipulation appliquée à CETTE phrase
    const iBon = serie.infos[bonCle];
    const essai = (remp) => sansCrochets(t, remp).replace(/^./, (c) => c.toUpperCase());
    const messages = {};
    if (iBon.remp) messages[code] = `Essaie de remplacer par « ${iBon.remp} » : « ${essai(iBon.remp)} » Ça fonctionne, donc il faut « ${cap(formeAvec(serie, base, bonCle))} » (${iBon.nature}).`;
    else {
      const autre = liste.map((m) => serie.infos[m]).find((x, i) => i !== answer && x && x.remp);
      messages[code] = autre ? `Essaie de remplacer par « ${autre.remp} » : « ${essai(autre.remp)} » Ça ne fonctionne pas… ${iBon.test}` : `${iBon.test}`;
    }
    if (serie.suffixe && iBon.remp) messages[code] = `Remplace par « ${iBon.remp} » : « ${essai(iBon.remp)} » Ça fonctionne, donc il faut « ${cap(mot)} » (${iBon.nature}).`;
    const q = {
      prompt: `Choisis le bon homophone : <b>${esc(serie.titre)}</b>.`, phrase: phraseATrou(t), answerType: 'choice', choices, answer, pieges, messages,
      attenduTxt: cap(mot), questionTxt: sansCrochets(t, '___'), niv: serie.niv, reponseHtml: esc(cap(mot)),
      explication: { regle: `<b>${esc(cap(mot))}</b> : ${esc(iBon.nature)}. ${esc(iBon.test)}`, etapes: Object.entries(serie.infos).filter(([k]) => k !== bonCle).map(([k, i]) => `<b>${esc(k)}</b> : ${esc(i.nature)} — ${esc(i.test)}`), phraseComplete: esc(sansCrochets(t, cap(mot))) },
      coupDePouce: Object.entries(serie.infos).filter(([, i]) => i.remp).map(([k, i]) => `« ${esc(k)} » → « ${esc(i.remp)} »`).join(' · ') || null,
    };
    if (ctx.d === 3 && !serie.suffixe && Math.random() < 0.5) {
      const accept = [cap(mot)];
      const p = {};
      serie.mots.filter((m) => m !== bonCle).forEach((m) => { p[m.toLowerCase()] = code; });
      return { ...q, answerType: 'text', accept, pieges: p, placeholder: 'Écris le bon homophone…', clavierMots: serie.mots };
    }
    return q;
  };
}

export const THEMES = Object.fromEntries(HOMOPHONES.map((h) => [h.id, { label: h.titre, gen: genSerie(h), niveauMin: h.niv }]));
