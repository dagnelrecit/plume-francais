/* ============================================================
   CONFIGURATION — le seul fichier à modifier après le déploiement
   ============================================================ */

// Colle ici l'URL de ton application Web Google Apps Script
// (elle se termine par /exec). Tant que la valeur reste
// "VOTRE_URL_ICI", l'application fonctionne en « mode local » :
// les élèves pratiquent, mais rien n'est envoyé à la feuille Google.
// ⚠️ Utilise la feuille Google de Plume (pas celle d'Algèbre² ni des verbes irréguliers).
export const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbznwW2Tjck5XNjIwO1YzNNiKPm7ZPS_5vKU6T7T7c8HOIR01RMKzy1EYizblKMDi1Zxtw/exec";

export const HUB_URL = "https://dagnelrecit.github.io/hub-eleves/";   // Verbes : const HUB_URL = "…";
export const HUB_OBLIGATOIRE = false;                                  // Verbes : const HUB_OBLIGATOIRE = false;

export const CONFIG = {
  QUESTIONS_PAR_SERIE: 10,   // choix proposé par défaut (5, 10, 15 ou 20)
  ESSAIS_PAR_QUESTION: 2,    // essais avant d'afficher la bonne réponse et l'explication
  NIVEAU_PAR_DEFAUT: 6,      // 5 = 5e année · 6 = 6e année · 7 = 1re sec. · 8 = 2e sec. (si le groupe n'a pas de niveau)
  NIP_LOCAL: '2468',         // NIP de l'espace enseignant en MODE LOCAL seulement
  // Écoles proposées à la connexion en MODE LOCAL seulement (avec la feuille Google, la liste
  // vient de l'onglet « Écoles » géré dans l'espace enseignant). Exemple :
  // ECOLES_LOCALES: [{ id: 'ESL', nom: 'École secondaire du Lac' }, { id: 'PDR', nom: 'École Pierre-Dupuy' }],
  ECOLES_LOCALES: [],
  NOM_APP: 'Plume',
  SOUS_TITRE: 'Français — 5e année à 2e secondaire',
  LECTURE_VOIX_HAUTE: true,  // bouton 🔊 qui lit la phrase (synthèse vocale de l'appareil)
};
