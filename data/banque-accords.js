/**
 * banque-accords.js — ✏️ Banque modifiable pour le module « Accords ».
 * niv : 5 = 5e année · 6 = 6e année · 7 = 1re secondaire · 8 = 2e secondaire
 * Les formes des verbes et des participes sont calculées par le moteur de conjugaison :
 * on écrit seulement l'infinitif entre crochets.
 */

/* ------------------------------------------------------------------ */
/* Lexique : noms et adjectifs                                         */
/* ------------------------------------------------------------------ */
/** Noms : [singulier, genre, pluriel (si irrégulier), niveau, règle] */
export const NOMS = [
  ['ami', 'm'], ['amie', 'f'], ['élève', 'm'], ['fille', 'f'], ['garçon', 'm'], ['enfant', 'm'], ['chat', 'm'], ['chienne', 'f'], ['maison', 'f'], ['voiture', 'f'],
  ['arbre', 'm'], ['fleur', 'f'], ['livre', 'm'], ['histoire', 'f'], ['montagne', 'f'], ['rivière', 'f'], ['nuage', 'm'], ['étoile', 'f'], ['ville', 'f'], ['jardin', 'm'],
  ['chanson', 'f'], ['idée', 'f'], ['élève', 'f'], ['équipe', 'f'], ['joueur', 'm'], ['joueuse', 'f'], ['tempête', 'f'], ['forêt', 'f'], ['lac', 'm'], ['sapin', 'm'],
  ['cheval', 'm', 'chevaux', 5, 'al'], ['journal', 'm', 'journaux', 5, 'al'], ['animal', 'm', 'animaux', 5, 'al'], ['hôpital', 'm', 'hôpitaux', 6, 'al'],
  ['festival', 'm', 'festivals', 6, 'alS'], ['carnaval', 'm', 'carnavals', 6, 'alS'], ['bal', 'm', 'bals', 6, 'alS'], ['récital', 'm', 'récitals', 7, 'alS'],
  ['bateau', 'm', 'bateaux', 5, 'eau'], ['château', 'm', 'châteaux', 5, 'eau'], ['oiseau', 'm', 'oiseaux', 5, 'eau'], ['cadeau', 'm', 'cadeaux', 5, 'eau'],
  ['jeu', 'm', 'jeux', 5, 'eu'], ['cheveu', 'm', 'cheveux', 5, 'eu'], ['feu', 'm', 'feux', 5, 'eu'], ['pneu', 'm', 'pneus', 6, 'euS'],
  ['bijou', 'm', 'bijoux', 5, 'ou'], ['caillou', 'm', 'cailloux', 5, 'ou'], ['genou', 'm', 'genoux', 5, 'ou'], ['hibou', 'm', 'hiboux', 6, 'ou'], ['chou', 'm', 'choux', 6, 'ou'], ['joujou', 'm', 'joujoux', 6, 'ou'], ['pou', 'm', 'poux', 6, 'ou'],
  ['trou', 'm', 'trous', 5, 'ouS'], ['clou', 'm', 'clous', 5, 'ouS'], ['sou', 'm', 'sous', 6, 'ouS'],
  ['travail', 'm', 'travaux', 6, 'ail'], ['vitrail', 'm', 'vitraux', 7, 'ail'], ['corail', 'm', 'coraux', 7, 'ail'], ['détail', 'm', 'détails', 6, 'ailS'], ['chandail', 'm', 'chandails', 6, 'ailS'],
  ['nez', 'm', 'nez', 5, 'inv'], ['prix', 'm', 'prix', 5, 'inv'], ['tapis', 'm', 'tapis', 5, 'inv'], ['repas', 'm', 'repas', 5, 'inv'], ['croix', 'f', 'croix', 6, 'inv'], ['gaz', 'm', 'gaz', 7, 'inv'],
  ['œil', 'm', 'yeux', 6, 'irr'],
];

/** Adjectifs : [masc. sing., fém. sing., masc. plur., fém. plur., niveau, règle du féminin] */
export const ADJECTIFS = [
  ['grand', 'grande', 'grands', 'grandes', 5], ['petit', 'petite', 'petits', 'petites', 5], ['joli', 'jolie', 'jolis', 'jolies', 5], ['noir', 'noire', 'noirs', 'noires', 5],
  ['rapide', 'rapide', 'rapides', 'rapides', 5, 'e'], ['calme', 'calme', 'calmes', 'calmes', 5, 'e'], ['rouge', 'rouge', 'rouges', 'rouges', 5, 'e'], ['immense', 'immense', 'immenses', 'immenses', 5, 'e'],
  ['heureux', 'heureuse', 'heureux', 'heureuses', 5, 'eux'], ['joyeux', 'joyeuse', 'joyeux', 'joyeuses', 5, 'eux'], ['curieux', 'curieuse', 'curieux', 'curieuses', 5, 'eux'], ['dangereux', 'dangereuse', 'dangereux', 'dangereuses', 6, 'eux'],
  ['sportif', 'sportive', 'sportifs', 'sportives', 5, 'if'], ['actif', 'active', 'actifs', 'actives', 5, 'if'], ['neuf', 'neuve', 'neufs', 'neuves', 6, 'if'], ['vif', 'vive', 'vifs', 'vives', 6, 'if'],
  ['léger', 'légère', 'légers', 'légères', 6, 'er'], ['fier', 'fière', 'fiers', 'fières', 6, 'er'], ['premier', 'première', 'premiers', 'premières', 5, 'er'], ['dernier', 'dernière', 'derniers', 'dernières', 5, 'er'],
  ['gentil', 'gentille', 'gentils', 'gentilles', 5, 'double'], ['cruel', 'cruelle', 'cruels', 'cruelles', 6, 'double'], ['ancien', 'ancienne', 'anciens', 'anciennes', 6, 'double'], ['bon', 'bonne', 'bons', 'bonnes', 5, 'double'],
  ['gros', 'grosse', 'gros', 'grosses', 5, 'double'], ['bas', 'basse', 'bas', 'basses', 6, 'double'], ['muet', 'muette', 'muets', 'muettes', 7, 'double'], ['nul', 'nulle', 'nuls', 'nulles', 6, 'double'],
  ['complet', 'complète', 'complets', 'complètes', 7, 'et'], ['inquiet', 'inquiète', 'inquiets', 'inquiètes', 7, 'et'], ['secret', 'secrète', 'secrets', 'secrètes', 7, 'et'],
  ['beau', 'belle', 'beaux', 'belles', 5, 'irr'], ['nouveau', 'nouvelle', 'nouveaux', 'nouvelles', 5, 'irr'], ['vieux', 'vieille', 'vieux', 'vieilles', 6, 'irr'], ['fou', 'folle', 'fous', 'folles', 7, 'irr'],
  ['blanc', 'blanche', 'blancs', 'blanches', 6, 'irr'], ['doux', 'douce', 'doux', 'douces', 6, 'irr'], ['long', 'longue', 'longs', 'longues', 6, 'irr'], ['frais', 'fraîche', 'frais', 'fraîches', 7, 'irr'],
  ['sec', 'sèche', 'secs', 'sèches', 7, 'irr'], ['public', 'publique', 'publics', 'publiques', 8, 'irr'], ['faux', 'fausse', 'faux', 'fausses', 7, 'irr'], ['roux', 'rousse', 'roux', 'rousses', 7, 'irr'],
  ['national', 'nationale', 'nationaux', 'nationales', 6, 'al'], ['génial', 'géniale', 'géniaux', 'géniales', 6, 'al'], ['normal', 'normale', 'normaux', 'normales', 6, 'al'], ['spécial', 'spéciale', 'spéciaux', 'spéciales', 6, 'al'],
  ['naval', 'navale', 'navals', 'navales', 8, 'alS'], ['bancal', 'bancale', 'bancals', 'bancales', 8, 'alS'],
];

/** Pour des groupes du nom qui ont du sens : noms de personnes et d'animaux, et adjectifs qui leur conviennent */
export const NOMS_ANIMES = ['ami', 'amie', 'élève', 'fille', 'garçon', 'enfant', 'chat', 'chienne', 'joueur', 'joueuse', 'cheval', 'animal', 'oiseau', 'hibou'];
export const ADJ_PERSONNES = ['grand', 'petit', 'joli', 'rapide', 'calme', 'heureux', 'joyeux', 'curieux', 'sportif', 'actif', 'vif', 'fier', 'premier', 'dernier',
  'gentil', 'cruel', 'bon', 'gros', 'muet', 'inquiet', 'beau', 'nouveau', 'vieux', 'fou', 'roux', 'génial', 'normal', 'noir', 'blanc', 'doux', 'ancien'];
export const ADJ_CHOSES = ['grand', 'petit', 'joli', 'noir', 'rouge', 'immense', 'dangereux', 'neuf', 'léger', 'premier', 'dernier', 'ancien', 'bon', 'gros', 'bas',
  'complet', 'secret', 'beau', 'nouveau', 'vieux', 'blanc', 'doux', 'long', 'frais', 'sec', 'public', 'faux', 'national', 'génial', 'normal', 'spécial', 'calme', 'rapide', 'naval', 'bancal'];

/** Noms de personnes et d'animaux qui varient en genre : [masculin, féminin, niveau, règle] */
export const NOMS_GENRE = [
  ['ami', 'amie', 5, 'e'], ['voisin', 'voisine', 5, 'e'], ['cousin', 'cousine', 5, 'e'], ['marchand', 'marchande', 5, 'e'], ['client', 'cliente', 5, 'e'],
  ['chanteur', 'chanteuse', 5, 'eur'], ['danseur', 'danseuse', 5, 'eur'], ['joueur', 'joueuse', 5, 'eur'], ['coiffeur', 'coiffeuse', 6, 'eur'],
  ['acteur', 'actrice', 6, 'teur'], ['directeur', 'directrice', 6, 'teur'], ['lecteur', 'lectrice', 6, 'teur'], ['conducteur', 'conductrice', 6, 'teur'],
  ['boulanger', 'boulangère', 6, 'er'], ['fermier', 'fermière', 6, 'er'], ['infirmier', 'infirmière', 6, 'er'], ['écolier', 'écolière', 5, 'er'],
  ['musicien', 'musicienne', 6, 'double'], ['gardien', 'gardienne', 6, 'double'], ['lion', 'lionne', 5, 'double'], ['chat', 'chatte', 5, 'double'], ['champion', 'championne', 6, 'double'],
  ['sportif', 'sportive', 6, 'if'], ['veuf', 'veuve', 7, 'if'], ['époux', 'épouse', 7, 'irr'], ['héros', 'héroïne', 7, 'irr'], ['roi', 'reine', 5, 'irr'], ['prince', 'princesse', 6, 'irr'], ['coq', 'poule', 5, 'irr'],
];

/* ------------------------------------------------------------------ */
/* Accord du verbe avec le sujet                                       */
/* p : personne du sujet (2 = 3e sing., 5 = 3e plur., 0 = je, 3 = nous…) */
/* piege : proche (un nom plus près du verbe) · ecran (pronom entre le sujet et le verbe)  */
/*         inverse (sujet après le verbe) · qui (sujet « qui ») · multiple (plusieurs noyaux) */
/*         eloigne (groupe ou subordonnée entre le sujet et le verbe) · simple            */
/* ------------------------------------------------------------------ */
export const SUJET_VERBE = [
  { t: 'Les feuilles de l\'érable [tomber] en octobre.', temps: 'present', p: 5, piege: 'proche', sujet: 'Les feuilles de l\'érable', niv: 5 },
  { t: 'Le chien de mes voisins [aboyer] toute la nuit.', temps: 'imparfait', p: 2, piege: 'proche', sujet: 'Le chien de mes voisins', niv: 6, v: 'aboyer' },
  { t: 'Mes amis [aimer] le hockey.', temps: 'present', p: 5, piege: 'simple', sujet: 'Mes amis', niv: 5 },
  { t: 'Tu [finir] toujours tes devoirs avant le souper.', temps: 'present', p: 1, piege: 'simple', sujet: 'Tu', niv: 5 },
  { t: 'Nous [manger] des crêpes chaque dimanche.', temps: 'present', p: 3, piege: 'simple', sujet: 'Nous', niv: 5 },
  { t: 'La directrice les [féliciter] pour leur projet.', temps: 'present', p: 2, piege: 'ecran', sujet: 'La directrice', niv: 6, v: 'féliciter' },
  { t: 'Mon enseignant leur [donner] des conseils.', temps: 'present', p: 2, piege: 'ecran', sujet: 'Mon enseignant', niv: 6 },
  { t: 'Je les [regarder] jouer au soccer.', temps: 'imparfait', p: 0, piege: 'ecran', sujet: 'Je', niv: 6 },
  { t: 'Ma grand-mère nous [raconter] des histoires.', temps: 'imparfait', p: 2, piege: 'ecran', sujet: 'Ma grand-mère', niv: 6 },
  { t: 'Dans la forêt [vivre] des ours noirs.', temps: 'present', p: 5, piege: 'inverse', sujet: 'des ours noirs', niv: 7 },
  { t: 'Au bout du chemin [se trouver] deux chalets.', temps: 'present', p: 5, piege: 'inverse', sujet: 'deux chalets', niv: 7, v: 'trouver', pronominal: true },
  { t: 'Où [aller] tes parents cet été?', temps: 'present', p: 5, piege: 'inverse', sujet: 'tes parents', niv: 6 },
  { t: 'C\'est moi qui [préparer] le dessert.', temps: 'futur', p: 0, piege: 'qui', sujet: 'qui (= moi)', niv: 7 },
  { t: 'C\'est toi qui [avoir] raison.', temps: 'present', p: 1, piege: 'qui', sujet: 'qui (= toi)', niv: 7 },
  { t: 'Les élèves qui [réussir] l\'épreuve recevront un certificat.', temps: 'present', p: 5, piege: 'qui', sujet: 'qui (= les élèves)', niv: 6 },
  { t: 'J\'aime les chansons qui [parler] de l\'hiver.', temps: 'present', p: 5, piege: 'qui', sujet: 'qui (= les chansons)', niv: 6 },
  { t: 'Léa et Samuel [partir] en camping demain.', temps: 'futur', p: 5, piege: 'multiple', sujet: 'Léa et Samuel', niv: 5 },
  { t: 'Le vent et la pluie [faire] rage depuis hier.', temps: 'present', p: 5, piege: 'multiple', sujet: 'Le vent et la pluie', niv: 6 },
  { t: 'Ton frère et toi [venir] à la fête?', temps: 'present', p: 4, piege: 'multiple', sujet: 'Ton frère et toi (= vous)', niv: 7 },
  { t: 'Ma sœur et moi [jouer] du violon.', temps: 'present', p: 3, piege: 'multiple', sujet: 'Ma sœur et moi (= nous)', niv: 7 },
  { t: 'Les joueurs, épuisés après le match, [rentrer] au vestiaire.', temps: 'imparfait', p: 5, piege: 'eloigne', sujet: 'Les joueurs', niv: 6 },
  { t: 'Ce garçon, que tous les élèves admirent, [chanter] dans une chorale.', temps: 'present', p: 2, piege: 'eloigne', sujet: 'Ce garçon', niv: 7 },
  { t: 'Les tableaux que mon oncle a peints [orner] le salon.', temps: 'present', p: 5, piege: 'eloigne', sujet: 'Les tableaux', niv: 8 },
  { t: 'La boîte de crayons [être] sur le bureau.', temps: 'present', p: 2, piege: 'proche', sujet: 'La boîte de crayons', niv: 5 },
  { t: 'Les élèves de la classe de Mme Roy [préparer] une exposition.', temps: 'present', p: 5, piege: 'proche', sujet: 'Les élèves de la classe de Mme Roy', niv: 5 },
  { t: 'Le bruit des vagues m\'[endormir].', temps: 'imparfait', p: 2, piege: 'proche', sujet: 'Le bruit des vagues', niv: 7, v: 'endormir' },
  { t: 'Chaque matin, les oiseaux [chanter] près de ma fenêtre.', temps: 'present', p: 5, piege: 'simple', sujet: 'les oiseaux', niv: 5 },
  { t: 'Vous [devoir] remettre votre travail vendredi.', temps: 'present', p: 4, piege: 'simple', sujet: 'Vous', niv: 6 },
  { t: 'Elles [prendre] l\'autobus à huit heures.', temps: 'present', p: 5, piege: 'simple', sujet: 'Elles', niv: 6 },
  { t: 'La plupart des élèves [aimer] les sorties éducatives.', temps: 'present', p: 5, piege: 'proche', sujet: 'La plupart des élèves', niv: 8 },
  { t: 'Mon cousin, ainsi que ses amis, [arriver] demain.', temps: 'futur', p: 2, piege: 'multiple', sujet: 'Mon cousin', niv: 8 },
];

/* ------------------------------------------------------------------ */
/* Participe passé employé avec être                                   */
/* g, n : genre et nombre du sujet                                     */
/* ------------------------------------------------------------------ */
export const PP_ETRE = [
  { t: 'Mes sœurs sont [arriver] en retard.', g: 'f', n: 'p', sujet: 'Mes sœurs', niv: 5 },
  { t: 'Le train est [partir] à l\'heure.', g: 'm', n: 's', sujet: 'Le train', niv: 5 },
  { t: 'Julie est [tomber] dans l\'escalier.', g: 'f', n: 's', sujet: 'Julie', niv: 5 },
  { t: 'Les garçons sont [rester] à la maison.', g: 'm', n: 'p', sujet: 'Les garçons', niv: 5 },
  { t: 'Les invitées sont [venir] de loin.', g: 'f', n: 'p', sujet: 'Les invitées', niv: 5 },
  { t: 'Mon frère et ma sœur sont [aller] au cinéma.', g: 'm', n: 'p', sujet: 'Mon frère et ma sœur', niv: 6, note: 'Un sujet masculin et un sujet féminin : on accorde au masculin pluriel.' },
  { t: 'La lettre a été [envoyer] hier.', g: 'f', n: 's', sujet: 'La lettre', niv: 7, note: 'Avec « a été », le participe passé s\'accorde avec le sujet (comme avec être).' },
  { t: 'Ces maisons ont été [construire] en 1950.', g: 'f', n: 'p', sujet: 'Ces maisons', niv: 8, v: 'construire', pp: ['construit', 'construite', 'construits', 'construites'] },
  { t: 'Elles étaient [sortir] avant la pluie.', g: 'f', n: 'p', sujet: 'Elles', niv: 6 },
  { t: 'Nos cousins seront [revenir] pour Noël.', g: 'm', n: 'p', sujet: 'Nos cousins', niv: 6, v: 'revenir', pp: ['revenu', 'revenue', 'revenus', 'revenues'] },
  { t: 'La neige est [devenir] grise.', g: 'f', n: 's', sujet: 'La neige', niv: 6 },
  { t: 'Les fleurs sont [mourir] à cause du gel.', g: 'f', n: 'p', sujet: 'Les fleurs', niv: 7 },
  { t: 'Ma tante est [entrer] sans frapper.', g: 'f', n: 's', sujet: 'Ma tante', niv: 5 },
  { t: 'Les enfants sont [retourner] en classe.', g: 'm', n: 'p', sujet: 'Les enfants', niv: 5 },
];

/* ------------------------------------------------------------------ */
/* Participe passé employé avec avoir (2e secondaire)                  */
/* accord : 'avant' (complément direct placé avant), 'apres' (CD après), 'aucun' (pas de CD) */
/* ------------------------------------------------------------------ */
export const PP_AVOIR = [
  { t: 'J\'ai [manger] trois pommes.', accord: 'apres', g: 'f', n: 'p', cd: 'trois pommes', niv: 6 },
  { t: 'Les pommes que j\'ai [manger] étaient sucrées.', accord: 'avant', g: 'f', n: 'p', cd: 'que (= les pommes)', niv: 8 },
  { t: 'Elles ont [finir] leur travail.', accord: 'apres', g: 'm', n: 's', cd: 'leur travail', niv: 6, note: 'Avec avoir, on n\'accorde pas avec le sujet.' },
  { t: 'Cette chanson, je l\'ai [écouter] cent fois.', accord: 'avant', g: 'f', n: 's', cd: 'l\' (= cette chanson)', niv: 8 },
  { t: 'Mes amies ont [chanter] toute la soirée.', accord: 'aucun', g: 'f', n: 'p', cd: null, niv: 6, note: 'Avec avoir, on n\'accorde jamais avec le sujet.' },
  { t: 'Les lettres que tu as [écrire] sont magnifiques.', accord: 'avant', g: 'f', n: 'p', cd: 'que (= les lettres)', niv: 8 },
  { t: 'Nous avons [prendre] l\'autobus.', accord: 'apres', g: 'm', n: 's', cd: 'l\'autobus', niv: 6 },
  { t: 'Quels livres as-tu [lire] cet été?', accord: 'avant', g: 'm', n: 'p', cd: 'Quels livres', niv: 8 },
  { t: 'Ces exercices, nous les avons [faire] hier.', accord: 'avant', g: 'm', n: 'p', cd: 'les (= ces exercices)', niv: 8 },
  { t: 'Les joueuses ont [gagner] le championnat.', accord: 'apres', g: 'm', n: 's', cd: 'le championnat', niv: 7 },
  { t: 'La tarte que maman a [préparer] sent bon.', accord: 'avant', g: 'f', n: 's', cd: 'que (= la tarte)', niv: 8 },
  { t: 'Ils ont [dormir] chez leur grand-mère.', accord: 'aucun', g: 'm', n: 'p', cd: null, niv: 6 },
];

/* ------------------------------------------------------------------ */
/* Adjectif attribut du sujet (après être, sembler, devenir, paraître, rester…) */
/* ------------------------------------------------------------------ */
export const ATTRIBUTS = [
  { t: 'Ces montagnes semblent [immense].', adj: 'immense', g: 'f', n: 'p', sujet: 'Ces montagnes', niv: 6 },
  { t: 'Mes cousines sont très [gentil].', adj: 'gentil', g: 'f', n: 'p', sujet: 'Mes cousines', niv: 6 },
  { t: 'Le lac reste [calme] ce matin.', adj: 'calme', g: 'm', n: 's', sujet: 'Le lac', niv: 6 },
  { t: 'Les élèves paraissent [heureux].', adj: 'heureux', g: 'm', n: 'p', sujet: 'Les élèves', niv: 6 },
  { t: 'Cette histoire est [vieux] de cent ans.', adj: 'vieux', g: 'f', n: 's', sujet: 'Cette histoire', niv: 6 },
  { t: 'Ma sœur deviendra [sportif].', adj: 'sportif', g: 'f', n: 's', sujet: 'Ma sœur', niv: 6 },
  { t: 'Les nuits sont [frais] en septembre.', adj: 'frais', g: 'f', n: 'p', sujet: 'Les nuits', niv: 7 },
  { t: 'Léo et Emma semblent [inquiet].', adj: 'inquiet', g: 'm', n: 'p', sujet: 'Léo et Emma', niv: 7, note: 'Un nom masculin et un nom féminin : masculin pluriel.' },
  { t: 'Ces chandails sont [neuf].', adj: 'neuf', g: 'm', n: 'p', sujet: 'Ces chandails', niv: 6 },
  { t: 'La route devient [dangereux] l\'hiver.', adj: 'dangereux', g: 'f', n: 's', sujet: 'La route', niv: 6 },
  { t: 'Mes notes sont [complet].', adj: 'complet', g: 'f', n: 'p', sujet: 'Mes notes', niv: 7 },
  { t: 'Nos amies sont [fier] de leur projet.', adj: 'fier', g: 'f', n: 'p', sujet: 'Nos amies', niv: 6 },
];
