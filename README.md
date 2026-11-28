# Plume — Entraînement en français (5e année à 2e secondaire)

Application Web statique (HTML, CSS, JavaScript) hébergée gratuitement sur **GitHub Pages**, avec une **feuille Google** comme base de données (via Google Apps Script).
Elle fonctionne **comme Algèbre²** : écoles, comptes enseignants (demande + approbation), NIP des élèves, XP, niveaux, badges, progression sur tous les appareils, rétroaction constructive, mode hors ligne. Elle utilise toutefois **sa propre feuille Google**, avec ses propres enseignants.

Nouveautés par rapport à Algèbre² : **banque de questions de l'enseignant**, **missions ciblées** pour un groupe ou des élèves précis, **niveau scolaire par groupe**, **suppression des données d'un élève** et **durée de conservation** (Loi 25), **lecture à voix haute** 🔊 et **barre d'accents**.

---

## 📁 Contenu du dossier

```
index.html              ← application élève
enseignant.html         ← espace enseignant (identifiant + NIP)
confidentialite.html    ← ✏️ avis de confidentialité (Loi 25) : compléter les passages entre crochets
css/style.css           ← design (clair/sombre, responsive)
js/config.js            ← ⚠️ LE fichier à modifier (URL du script)
js/app.js               ← logique élève (séries, missions, rétroaction, bilan)
js/teacher.js           ← logique enseignant (suivi, soutien, missions, banque)
js/storage.js           ← connexion, progression, envoi hors ligne
js/fr/conjugaison.js    ← moteur de conjugaison (109 verbes, tous les temps)
js/fr/check.js          ← correction des réponses
js/gen/                 ← générateurs des 4 modules + activités de l'enseignant
js/feedback.js          ← ✏️ intentions, indices et messages d'erreurs (modifiables)
data/banque-*.js        ← ✏️ banques modifiables : homophones, accords, classes et fonctions, phrases en contexte
version.json            ← ✏️ numéro de version (à changer à chaque mise à jour du site)
sw.js, manifest.webmanifest, assets/  ← mode hors ligne et application installable
apps-script/Code.gs     ← code à coller dans Google Apps Script
tests/                  ← tests automatiques (facultatif, avec Node.js)
```

---

## Étape 1 — Créer la base de données (Google Sheets), environ 10 minutes

> ⚠️ Crée une **nouvelle** feuille Google : ne réutilise pas celle d'Algèbre² ni celle des verbes irréguliers.

1. Va sur <https://sheets.google.com> et crée une **feuille vide**. Nomme-la par exemple « Plume — résultats ».
2. Menu **Extensions › Apps Script**.
3. Efface le contenu de `Code.gs`, colle **tout** le contenu du fichier `apps-script/Code.gs`, puis clique sur 💾 **Enregistrer**.
4. Retourne dans la feuille et **recharge la page** (F5). Un menu **« Plume »** apparaît à droite d'« Aide ».
5. Menu **Plume › 1. Préparer la feuille**. Google demande une autorisation la première fois :
   *Continuer › choisis ton compte › Paramètres avancés › Accéder au projet (non sécurisé) › Autoriser*. C'est normal : c'est ton propre script, et il n'a accès **qu'à cette feuille**.
   Sept onglets sont créés : Tentatives, Écoles, Groupes, Enseignants, Élèves, **Banque**, **Missions**.
6. Menu **Plume › 2. Définir ou changer le NIP administrateur** : choisis un NIP de **10 à 12 chiffres**. Sur le site, tu te connecteras avec l'identifiant **admin** et ce NIP.
7. *(Facultatif)* Menu **Plume › 3. Courriel pour les demandes de comptes**, puis **4. Tester l'envoi d'un courriel**.
8. Dans Apps Script : **Déployer › Nouveau déploiement**
   - Type (⚙️) : **Application Web**
   - Exécuter en tant que : **Moi**
   - Qui a accès : **Tout le monde**
   - Clique sur **Déployer** et copie l'**URL de l'application Web** (elle se termine par `/exec`).

> 💡 **Test rapide :** colle l'URL suivie de `?action=ping` dans ton navigateur. Tu dois voir `{"ok":true,"message":"Le script fonctionne.","app":"plume","version":1,…}`.

> ⚠️ **Si tu modifies `Code.gs` plus tard :** *Déployer › Gérer les déploiements › ✏️ › Version : Nouvelle version › Déployer*. L'URL reste la même.

## Étape 2 — Brancher le site sur la feuille

Ouvre `js/config.js` et remplace `VOTRE_URL_ICI` par ton URL :

```js
export const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfy…/exec";
```

Tu peux aussi y changer le niveau par défaut (`NIVEAU_PAR_DEFAUT`) et désactiver la lecture à voix haute.

## Étape 3 — Mettre en ligne sur GitHub Pages, environ 5 minutes

1. Sur <https://github.com>, clique sur **New repository**. Nom suggéré : `plume-francais`. Choisis **Public**, puis **Create repository**.
2. Clique sur **uploading an existing file**, glisse **tout le contenu** du dossier (pas le dossier lui-même : `index.html` doit être à la racine), puis **Commit changes**.
3. **Settings › Pages** : sous *Branch*, choisis **main** et **/(root)**, puis **Save**.
4. Après 1 ou 2 minutes, le site est en ligne à `https://TON-NOM.github.io/plume-francais/`. L'espace enseignant est à `…/enseignant.html`.

> **Pour mettre le site à jour :** téléverse les fichiers modifiés, puis **change le numéro dans `version.json`**. Les onglets ouverts affichent « ✨ Une nouvelle version de Plume est disponible — Recharger ». Pour renouveler le cache hors ligne, change aussi `VERSION` dans `sw.js`.

## Étape 4 — Première utilisation (administrateur)

1. Ouvre `enseignant.html` : identifiant **admin** et ton NIP.
2. Onglet **🏛️ Écoles** : ajoute tes 3 écoles avec un code court (ex. `ESL`).
3. Onglet **🧑‍🏫 Enseignants** : crée les comptes, ou laisse les enseignants **demander un compte** (tu les approuves dans le même onglet).
4. Chaque enseignant crée ses groupes dans **🏫 Mes groupes** en choisissant l'école **et le niveau** (5e année, 6e année, 1re ou 2e secondaire).
5. Complète `confidentialite.html` (responsable, durée de conservation) avant la mise en service.

---

## 👩‍🎓 Pour les élèves

- **Connexion** identique à Algèbre² : école, numéro de groupe, initiales, puis **NIP de 4 chiffres** choisi à la première connexion. Aucun nom n'est enregistré.
- **Choisir l'activité** : l'élève choisit un module, puis une ou plusieurs activités, la difficulté (progressive, facile = choix de réponses, difficile = réponses à écrire) et le nombre de questions. Le niveau de son groupe est proposé par défaut; il peut choisir un niveau plus bas (révision) ou plus haut (défi).
- **2 essais par question**. Après une erreur : un **diagnostic précis** seulement s'il est certain (ex. « Tu as écrit le conditionnel… », « Tu as accordé le verbe avec le nom le plus proche… », « Essaie de remplacer par *avait* : … »), sinon un indice de stratégie. Un **coup de pouce** facultatif est offert. Après la réponse : la **règle**, les étapes et, en conjugaison, le **tableau du verbe** avec la bonne personne surlignée.
- **Barre d'accents** (é è ê à â ç ù û ô î ï ë œ ') et correcteur automatique du navigateur désactivé dans les réponses à écrire.
- 🔊 **Lecture à voix haute** de la phrase (synthèse vocale de l'appareil), bouton **Aa** (lecture facilitée) et mode sombre.
- **🎯 Missions** : les missions de l'enseignant apparaissent en haut de l'accueil, avec son message et l'échéance.

### Les 4 modules (et le module de l'enseignant)

| Module | Activités | Sources |
|---|---|---|
| ⏳ **Conjugaison** | Indicatif présent · imparfait · futur simple · conditionnel présent · temps composés (passé composé, plus-que-parfait, futur antérieur, conditionnel passé) · impératif · participes · être ou avoir? · le bon temps en contexte · reconnaître le temps · verbes à particularités (-cer, -ger, é → è, -eler/-eter, -yer, deux r au futur, perte de consonne) · **passé simple** (dès la 1re sec.) · **subjonctif présent** (2e sec.) | Annexe 8 (primaire) : verbe par verbe et temps par temps. PFEQ secondaire : 2.3.1, 2.3.2, 2.6.1, 2.6.2, 2.7.1 à 2.7.4 |
| 🔗 **Accords** | Accords dans le GN · pluriel des noms et adjectifs (-al, -ail, -eau, -eu, -ou, s/x/z) · féminin · accord sujet-verbe (sujet éloigné, inversé, pronom écran, « qui », plusieurs noyaux) · participe passé avec être · adjectif attribut du sujet · participe passé avec avoir (CD placé avant : 2e sec.) | PDA du 3e cycle et du 1er cycle |
| 👂 **Homophones** | 19 séries, 168 phrases : a/à, et/est, son/sont, on/ont, ou/où, ce/se, ces/ses, mes/mais (5e) · la/l'a/là, leur/leurs, peu/peut/peux, ça/sa, c'est/s'est/ces/ses, -er/-é (6e) · quand/quant/qu'en, sans/s'en/cent, si/s'y/ni/n'y, dans/d'en (1re sec.) · -er/-é/-ez/-ais/-ait (2e sec.) | Chaque erreur est corrigée par la **manipulation** appliquée à la phrase de l'élève |
| 🧩 **Classes et fonctions** | Classe d'un mot · repérer tous les mots d'une classe (mots à cliquer) · sujet, prédicat, complément de phrase · trouver le sujet (mots à cliquer) · types de groupes (GN, GV, GPrép, GAdj, GAdv) · fonctions dans les groupes (CD, CI, attribut, complément du nom, modificateur) · manipulations syntaxiques | Grammaire de la phrase (PFEQ / PDA) |
| ✏️ **Activités de mon enseignant·e** | Apparaît seulement si l'enseignant a ajouté des questions | Banque de l'enseignant |

**Au primaire, seuls les 21 verbes de l'annexe 8** sont proposés en conjugaison, de façon cumulative : en 5e année, les verbes jusqu'à « venir »; en 6e année, tout le tableau (avec *devoir, mettre, pouvoir, prendre, rendre, savoir, voir, vouloir*). Les autres verbes (réguliers, à particularités) apparaissent au secondaire. Les rectifications orthographiques de 1990 sont acceptées comme variantes (*cèderai*, *je paye*).

### 🏅 Récompenses
XP (10 au 1er essai, 5 au 2e, +2 en difficile, bonus de fin de série), niveaux, série de jours 🔥 et **17 badges** : Premier pas, 10 de suite, Inarrêtable, Sans faute, Constance, Assiduité, Explorateur, Centurion, Revanche, Défi relevé, **Mission accomplie**, **Agent·e spécial·e** (5 missions), **Plume légère** (50 réponses écrites sans faute), et un badge de maîtrise par module. Aucun classement entre élèves.

---

## 🧑‍🏫 Pour les enseignants

| Onglet | Utilité |
|---|---|
| 👥 **Élèves** | Indicateurs, carte de chaleur groupe × module, tableau par élève. La **fiche d'un élève** montre ses points à travailler, ses erreurs fréquentes, ses dernières réponses, son NIP (réinitialisation), et permet de **créer une mission pour lui** ou de **supprimer toutes ses données** (Loi 25). |
| 🎯 **Soutien et missions** | **Élèves à soutenir** : par activité, les élèves qui ont au moins 5 essais et moins de 60 %, avec un bouton « Mission pour ces élèves »; réussite globale faible; élèves inactifs depuis 14 jours. **Créer une mission** : activités, niveau, nombre de questions, élèves visés (ou tout le groupe), échéance, message. **Suivi** : qui a terminé ✅, qui a commencé ⏳, résultat de chacun et moyenne. |
| 🔥 **Points difficiles** | Erreurs fréquentes reconnues avec certitude (filtrables par groupe) avec un bouton « Mission pour ces élèves », activités à cibler en mini-leçon, carte de chaleur activité × groupe. |
| ✏️ **Banque** | Ajouter ses propres questions : **choix multiple**, **réponse à écrire** (plusieurs réponses acceptées) ou **mots à cliquer** (`Le *petit* chat *noir*`). Thème, niveau, consigne, explication, coup de pouce, aperçu en direct. Visibles par les élèves de ses groupes (ou seulement certains groupes), ou **partagées** avec les collègues. **Importation CSV** (modèle fourni) jusqu'à 200 questions à la fois. Les questions partagées par d'autres peuvent être copiées. |
| 🏫 **Mes groupes** | Création avec le **niveau**, modification du niveau, effacement des résultats, suppression. |
| ⚙️ **Mon compte** | Export CSV détaillé ou sommaire (suit les filtres), changement de NIP. L'administrateur y trouve **Conservation des données** (effacer les réponses de plus de N mois). |

Pour modifier le contenu « de base » (phrases d'homophones, d'accords, de classes, phrases en contexte), édite les fichiers `data/banque-*.js` : chaque fichier explique son format.

---

## 🔒 Sécurité et Loi 25

Mêmes protections qu'Algèbre² v5 : NIP chiffrés avec sel, limite d'essais impossible à contourner, alerte courriel sur le compte admin, NIP admin de 10 à 12 chiffres, jetons élèves par appareil (3 au maximum, 180 jours), actions sensibles refusées par lien (GET), courriels sans lien, script limité à sa feuille (`@OnlyCurrentDoc`), export CSV protégé contre les formules, politique de sécurité du contenu (CSP).

Ajouts :
- **Contenu des enseignants sans danger** : le serveur retire les balises et limite les longueurs; le site **échappe tout** à l'affichage (aucun HTML interprété, même importé par CSV). Testé avec du code malveillant.
- **Cloisonnement** : un enseignant ne voit, ne modifie et ne supprime que ses questions, ses missions et ses groupes; une mission ne peut viser que des élèves de son groupe; les élèves ne reçoivent que les questions de leur enseignant (ou partagées) et leurs propres missions.
- **Minimisation** : initiales seulement; aucun nom d'élève, courriel ou date de naissance.
- **Droit à l'effacement** : suppression de toutes les données d'un élève depuis sa fiche. **Conservation limitée** : purge des anciennes réponses par l'administrateur. **Transparence** : page `confidentialite.html` liée sur chaque écran.
- 💡 Active la **double authentification** sur tes comptes GitHub et Google.

---

## 🧪 Tests (facultatif)

Avec Node.js : `node tests/francais.test.mjs` (formes de référence, correction), `node tests/generateurs.test.mjs` (≈ 12 000 questions générées et vérifiées : bonne réponse acceptée, aucun piège égal à une bonne réponse, niveaux respectés) et `node tests/appsscript.test.cjs` (base de données, sécurité, banque, missions, Loi 25).

---

## 🔗 Utilisation avec le hub d'entraînement (connexion unique)

Cette version peut recevoir ses élèves et ses enseignants **depuis le hub** : ils arrivent déjà connectés (jeton signé dans l'adresse, `#hub=…`), sans retaper leur NIP. L'ancienne connexion reste disponible tant que `HUB_OBLIGATOIRE` vaut `false`.

* **Script** (`apps-script/Code.gs`) : identifiant d'application `HUB_APP_ID = 'plume'`; menu **🔗 Coller le secret du hub** et **🔗 Exporter les comptes pour le hub**.
* **Site** (`js/config.js`) : `HUB_URL` (adresse du hub) et `HUB_OBLIGATOIRE`.
* Avec le hub, les écoles, les groupes, les comptes enseignants et les NIP se gèrent dans le **hub**; ici, on garde les résultats, la progression et le contenu propre à Plume.
* Procédure complète : **`MIGRATION.md` du dossier du hub**.
