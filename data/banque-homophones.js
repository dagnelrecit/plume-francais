/**
 * banque-homophones.js — ✏️ Banque modifiable des homophones.
 *
 * Chaque série d'homophones contient :
 *  - niv     : niveau scolaire (5 = 5e année, 6 = 6e année, 7 = 1re sec., 8 = 2e sec.)
 *  - mots    : les homophones proposés à l'élève
 *  - infos   : pour chaque mot, sa nature et la manipulation qui permet de le reconnaître;
 *              « remp » (facultatif) = mot à essayer à la place, inséré dans la phrase lors de la rétroaction
 *  - phrases : le mot attendu est entre crochets [ ]. Une majuscule au début de la phrase est gérée automatiquement.
 *
 * Pour ajouter une phrase : copie une ligne et remplace le texte (garde les crochets autour du bon mot).
 * Les enseignants peuvent aussi ajouter leurs propres questions dans l'espace enseignant (onglet ✏️ Banque).
 */
export const HOMOPHONES = [
  {
    id: 'a', niv: 5, titre: 'a / à', mots: ['a', 'à'],
    infos: {
      a: { nature: 'verbe ou auxiliaire avoir', test: 'On peut le remplacer par « avait ».', remp: 'avait' },
      à: { nature: 'préposition', test: 'On ne peut pas le remplacer par « avait ».' },
    },
    phrases: [
      'Mon frère [a] un nouveau bâton de hockey.', 'Nous allons [à] la cabane à sucre samedi.', 'Elle [a] terminé son projet avant tout le monde.',
      'Je pense souvent [à] mes vacances au chalet.', 'Le chat [a] faim depuis ce matin.', 'Ce livre appartient [à] la bibliothèque de l\'école.',
      'Mon amie [a] gagné la course.', 'Il donne une pomme [à] son enseignante.', 'La tempête [a] fermé toutes les écoles.', '[À] la récréation, on joue au ballon.',
      'Qui [a] laissé la porte ouverte?', 'Le spectacle commence [à] dix-neuf heures.',
    ],
  },
  {
    id: 'et', niv: 5, titre: 'et / est', mots: ['et', 'est'],
    infos: {
      et: { nature: 'conjonction (marqueur d\'addition)', test: 'On peut le remplacer par « et puis ».', remp: 'et puis' },
      est: { nature: 'verbe ou auxiliaire être', test: 'On peut le remplacer par « était ».', remp: 'était' },
    },
    phrases: [
      'Le ciel [est] gris ce matin.', 'J\'ai acheté du lait [et] du pain au dépanneur.', 'Ma sœur [est] partie au cinéma.', 'Léo [et] Maya préparent un exposé.',
      'Cette rivière [est] très froide au printemps.', 'Il a mangé son dîner [et] il est retourné jouer.', 'Le gymnase [est] fermé aujourd\'hui.',
      'Nous avons couru [et] sauté pendant le cours d\'éducation physique.', 'Ton dessin [est] magnifique.', 'Les érables [et] les bouleaux changent de couleur.',
    ],
  },
  {
    id: 'son', niv: 5, titre: 'son / sont', mots: ['son', 'sont'],
    infos: {
      son: { nature: 'déterminant possessif (ou nom : un son)', test: 'On peut le remplacer par « mon ».', remp: 'mon' },
      sont: { nature: 'verbe ou auxiliaire être', test: 'On peut le remplacer par « étaient ».', remp: 'étaient' },
    },
    phrases: [
      'Mes cousins [sont] arrivés hier soir.', 'Julie range [son] casier.', 'Les fraises [sont] délicieuses cet été.', 'Il a oublié [son] manteau dans l\'autobus.',
      'Ces exercices [sont] faciles.', 'Mon voisin promène [son] chien chaque soir.', 'Les élèves [sont] prêts pour l\'examen.', 'Elle a perdu [son] crayon préféré.',
      'Où [sont] mes bottes?', 'Le joueur lance [son] ballon vers le panier.',
    ],
  },
  {
    id: 'on', niv: 5, titre: 'on / ont', mots: ['on', 'ont'],
    infos: {
      on: { nature: 'pronom personnel', test: 'On peut le remplacer par « il ».', remp: 'il' },
      ont: { nature: 'verbe ou auxiliaire avoir', test: 'On peut le remplacer par « avaient ».', remp: 'avaient' },
    },
    phrases: [
      'Mes parents [ont] acheté une tente.', '[On] ira patiner après l\'école.', 'Les joueurs [ont] gagné le tournoi.', 'Ce matin, [on] a vu un renard.',
      'Mes amis [ont] faim.', 'Quand [on] travaille fort, on progresse.', 'Les oiseaux [ont] quitté leur nid.', 'Est-ce qu\'[on] peut sortir?',
      'Elles [ont] lu trois romans ce mois-ci.', 'Les pompiers [ont] éteint le feu rapidement.',
    ],
  },
  {
    id: 'ou', niv: 5, titre: 'ou / où', mots: ['ou', 'où'],
    infos: {
      ou: { nature: 'conjonction (marqueur d\'alternative)', test: 'On peut le remplacer par « ou bien ».', remp: 'ou bien' },
      où: { nature: 'mot qui indique un lieu ou un moment', test: 'Il indique un lieu ou un moment : on ne peut pas dire « ou bien ».' },
    },
    phrases: [
      'Veux-tu une pomme [ou] une poire?', '[Où] as-tu caché le cadeau?', 'La ville [où] je suis né est petite.', 'Tu peux venir lundi [ou] mardi.',
      'Je ne sais pas [où] est mon cahier.', 'Préfères-tu le soccer [ou] le basketball?', 'Le jour [où] il a neigé, l\'école était fermée.', 'On mange des pâtes [ou] de la soupe?',
      '[Où] allez-vous en vacances?', 'Écris au crayon [ou] au stylo.',
    ],
  },
  {
    id: 'ce', niv: 5, titre: 'ce / se', mots: ['ce', 'se'],
    infos: {
      ce: { nature: 'déterminant ou pronom démonstratif', test: 'On peut ajouter « -là » après le nom, ou remplacer par « cela ».' },
      se: { nature: 'pronom personnel (devant un verbe)', test: 'Il est devant un verbe; on peut conjuguer le verbe à « je » : je me…' },
    },
    phrases: [
      'Le chat [se] lave les pattes.', '[Ce] livre est passionnant.', 'Mon frère [se] lève tôt le samedi.', 'J\'aime beaucoup [ce] film.',
      'Les enfants [se] cachent derrière l\'arbre.', '[Ce] matin, il faisait très froid.', 'Elle [se] prépare pour son match.', 'Regarde [ce] magnifique coucher de soleil!',
      'Ils [se] parlent tous les jours.', '[Ce] que tu dis est vrai.',
    ],
  },
  {
    id: 'ces', niv: 5, titre: 'ces / ses', mots: ['ces', 'ses'],
    infos: {
      ces: { nature: 'déterminant démonstratif (on montre)', test: 'On peut ajouter « -là » après le nom : ces livres-là.' },
      ses: { nature: 'déterminant possessif (à lui, à elle)', test: 'On peut le remplacer par « mes » : ce sont les siens.', remp: 'mes' },
    },
    phrases: [
      'Thomas range [ses] vêtements dans sa commode.', 'Regarde [ces] nuages noirs : il va pleuvoir!', 'Elle invite [ses] amies à sa fête.', 'Qui a laissé traîner [ces] souliers?',
      'Le chien enterre [ses] os dans le jardin.', 'J\'adore [ces] bonbons à l\'érable.', 'Mon grand-père raconte [ses] souvenirs.', '[Ces] montagnes sont couvertes de neige.',
    ],
  },
  {
    id: 'mes', niv: 5, titre: 'mes / mais', mots: ['mes', 'mais'],
    infos: {
      mes: { nature: 'déterminant possessif', test: 'On peut le remplacer par « tes ».', remp: 'tes' },
      mais: { nature: 'conjonction (marqueur d\'opposition)', test: 'On peut le remplacer par « cependant ».', remp: 'cependant' },
    },
    phrases: [
      'J\'ai oublié [mes] mitaines à la maison.', 'Il voulait jouer, [mais] il pleuvait.', '[Mes] parents travaillent à l\'hôpital.', 'C\'est difficile, [mais] je vais réussir.',
      'Je prête [mes] crayons à mon voisin.', 'Elle est fatiguée, [mais] elle continue.', 'Où as-tu mis [mes] clés?', 'J\'aime l\'hiver, [mais] je préfère l\'été.',
    ],
  },
  {
    id: 'la', niv: 6, titre: 'la / l\'a / là', mots: ['la', 'l\'a', 'là'],
    infos: {
      la: { nature: 'déterminant (devant un nom) ou pronom (devant un verbe)', test: 'Devant un nom, on peut la remplacer par « une »; devant un verbe, c\'est un pronom.' },
      'l\'a': { nature: 'pronom l\' + auxiliaire avoir', test: 'On peut le remplacer par « l\'avait ».', remp: 'l\'avait' },
      là: { nature: 'adverbe de lieu', test: 'On peut le remplacer par « ici ».', remp: 'ici' },
    },
    phrases: [
      'Mon cahier? Le professeur [l\'a] ramassé.', 'Pose ta boîte [là], près de la porte.', 'Elle ferme [la] fenêtre.', 'Ce ballon, mon frère [l\'a] perdu.',
      'Reste [là] et attends-moi.', '[La] neige tombe doucement.', 'Ce film, Julie [l\'a] déjà vu.', 'Ma tante est [là] depuis midi.',
      'Il [la] regarde jouer du piano.', 'Cette chanson, ma mère [l\'a] chantée toute la journée.',
    ],
  },
  {
    id: 'leur', niv: 6, titre: 'leur / leurs', mots: ['leur', 'leurs'],
    infos: {
      leur: { nature: 'pronom (devant un verbe : à eux) ou déterminant singulier', test: 'Devant un verbe, on peut le remplacer par « lui » : il est invariable.', remp: 'lui' },
      leurs: { nature: 'déterminant possessif pluriel (devant un nom au pluriel)', test: 'Il est devant un nom au pluriel : on peut le remplacer par « ses ».', remp: 'ses' },
    },
    phrases: [
      'Les élèves rangent [leurs] livres.', 'Je [leur] ai prêté mon ballon.', 'Mes voisins promènent [leurs] chiens.', 'Le guide [leur] explique le trajet.',
      'Les joueurs saluent [leurs] partisans.', 'Peux-tu [leur] téléphoner ce soir?', 'Mes cousines ont oublié [leurs] maillots.', 'L\'enseignante [leur] donne des conseils.',
    ],
  },
  {
    id: 'peu', niv: 6, titre: 'peu / peut / peux', mots: ['peu', 'peut', 'peux'],
    infos: {
      peu: { nature: 'adverbe (petite quantité)', test: 'On peut le remplacer par son contraire, « beaucoup ».', remp: 'beaucoup' },
      peut: { nature: 'verbe pouvoir (il, elle, on)', test: 'On peut le remplacer par « pouvait »; le sujet est à la 3e personne.', remp: 'pouvait' },
      peux: { nature: 'verbe pouvoir (je, tu)', test: 'On peut le remplacer par « pouvais »; le sujet est je ou tu.', remp: 'pouvais' },
    },
    phrases: [
      'Mon chien mange très [peu].', 'Elle [peut] venir avec nous.', 'Je [peux] t\'aider si tu veux.', 'Il reste un [peu] de gâteau.',
      'Tu [peux] emprunter mon vélo.', 'On [peut] voir les étoiles ce soir.', 'Il a [peu] dormi la nuit dernière.', 'Est-ce que je [peux] sortir?',
    ],
  },
  {
    id: 'ca', niv: 6, titre: 'ça / sa', mots: ['ça', 'sa'],
    infos: {
      ça: { nature: 'pronom démonstratif', test: 'On peut le remplacer par « cela ».', remp: 'cela' },
      sa: { nature: 'déterminant possessif', test: 'On peut le remplacer par « ma ».', remp: 'ma' },
    },
    phrases: [
      'Elle a perdu [sa] tuque.', '[Ça] me fait plaisir!', 'Il prête [sa] calculatrice.', 'Je ne comprends pas [ça].',
      'Mon frère répare [sa] bicyclette.', 'Comment [ça] va?', 'La chatte nourrit [sa] portée.', '[Ça] sent bon dans la cuisine.',
    ],
  },
  {
    id: 'cest', niv: 6, titre: 'c\'est / s\'est / ces / ses', mots: ['c\'est', 's\'est', 'ces', 'ses'],
    infos: {
      "c'est": { nature: 'pronom c\' + verbe être', test: 'On peut le remplacer par « cela est » ou « c\'était ».', remp: 'c\'était' },
      "s'est": { nature: 'pronom se + auxiliaire être (verbe pronominal)', test: 'Il est suivi d\'un participe passé; à « je », on dirait « je me suis… ».' },
      ces: { nature: 'déterminant démonstratif', test: 'On peut ajouter « -là » après le nom.' },
      ses: { nature: 'déterminant possessif', test: 'On peut le remplacer par « mes ».', remp: 'mes' },
    },
    phrases: [
      '[C\'est] mon équipe préférée.', 'Elle [s\'est] blessée au genou.', 'Il a perdu [ses] lunettes.', '[Ces] fleurs sentent bon.',
      'Le chat [s\'est] caché sous le lit.', '[C\'est] l\'heure de partir.', 'Mon frère [s\'est] endormi devant la télé.', 'Regarde [ces] pistes dans la neige.',
    ],
  },
  {
    id: 'er', niv: 6, titre: '-er / -é (verbe)', mots: ['-er', '-é'], suffixe: true,
    infos: {
      '-er': { nature: 'infinitif', test: 'On peut le remplacer par un verbe comme « vendre » ou « mordre ».', remp: 'vendre' },
      '-é': { nature: 'participe passé', test: 'On peut le remplacer par un participe comme « vendu » ou « mordu ».', remp: 'vendu' },
    },
    // Pour ces séries : [base|finale attendue] (ex. [mang|er] = « manger »). Toutes les finales de « mots » sont proposées.
    phrases: [
      'Je vais [mang|er] une pomme.', 'Nous avons [mang|é] au restaurant.', 'Il faut [termin|er] ce travail.', 'Elle a [termin|é] son roman.',
      'Tu dois [rang|er] ta chambre.', 'J\'ai [trouv|é] un trésor.', 'Ils veulent [jou|er] dehors.', 'Le chien a [aboy|é] toute la nuit.',
      'Pour [gagn|er], il faut s\'entraîner.', 'Mon père a [prépar|é] le souper.',
    ],
  },
  {
    id: 'quand', niv: 7, titre: 'quand / quant / qu\'en', mots: ['quand', 'quant', 'qu\'en'],
    infos: {
      quand: { nature: 'marqueur de temps ou interrogatif', test: 'On peut le remplacer par « lorsque » ou « à quel moment ».', remp: 'lorsque' },
      quant: { nature: 'toujours suivi de « à », « au » ou « aux »', test: 'On peut remplacer « quant à » par « en ce qui concerne ».' },
      "qu'en": { nature: 'que + en', test: 'On peut le décomposer : « que » + « en ».' },
    },
    phrases: [
      '[Quand] il neige, je fais du ski.', '[Quant] à moi, je préfère rester ici.', 'Qu\'est-ce [qu\'en] pensent tes parents?', 'Je ne sais pas [quand] il arrivera.',
      '[Quant] aux devoirs, ils sont pour lundi.', 'Il n\'y a [qu\'en] été qu\'on peut se baigner au lac.', '[Quand] partez-vous?', 'Appelle-moi [quand] tu seras prêt.',
    ],
  },
  {
    id: 'sans', niv: 7, titre: 'sans / s\'en / cent', mots: ['sans', 's\'en', 'cent'],
    infos: {
      sans: { nature: 'préposition (absence)', test: 'On peut le remplacer par son contraire, « avec ».', remp: 'avec' },
      "s'en": { nature: 'pronom se + pronom en', test: 'À la 1re personne, on dirait « je m\'en… ».' },
      cent: { nature: 'déterminant numéral (100)', test: 'On peut le remplacer par un autre nombre, comme « deux cents ».' },
    },
    phrases: [
      'Il est parti [sans] dire au revoir.', 'Elle [s\'en] va demain matin.', 'Ce vélo coûte [cent] dollars.', 'Je bois mon chocolat chaud [sans] guimauves.',
      'Mon frère [s\'en] souvient très bien.', 'Il y avait [cent] personnes au spectacle.', 'Ne pars pas [sans] ton manteau!', 'Elle a perdu son crayon, mais elle [s\'en] moque.',
    ],
  },
  {
    id: 'si', niv: 7, titre: 'si / s\'y / ni / n\'y', mots: ['si', 's\'y', 'ni', 'n\'y'],
    infos: {
      si: { nature: 'conjonction (condition) ou adverbe', test: 'Il exprime une condition (« au cas où ») ou une intensité (« tellement »).' },
      "s'y": { nature: 'pronom se + pronom y', test: 'À la 1re personne, on dirait « je m\'y… ».' },
      ni: { nature: 'conjonction de négation (ni… ni…)', test: 'Il sert à relier deux éléments dans une phrase négative.' },
      "n'y": { nature: 'négation ne + pronom y', test: 'On peut retirer la négation : on obtient « y » (j\'y vais → je n\'y vais pas).' },
    },
    phrases: [
      '[Si] tu veux, on peut jouer.', 'Ce parc est beau : elle [s\'y] promène souvent.', 'Je n\'aime ni les épinards [ni] le brocoli.',
      'Je [n\'y] suis jamais allé.', 'Il fait [si] chaud aujourd\'hui!', 'La piscine est ouverte; les enfants [s\'y] amusent.', 'Il [n\'y] a plus de lait.', 'Ni lui [ni] elle ne sont venus.',
    ],
  },
  {
    id: 'dans', niv: 7, titre: 'dans / d\'en', mots: ['dans', 'd\'en'],
    infos: {
      dans: { nature: 'préposition (à l\'intérieur de, dans le temps)', test: 'Il indique un lieu ou un moment : « à l\'intérieur de ».' },
      "d'en": { nature: 'de + en', test: 'On peut le décomposer : « de » + « en ».' },
    },
    phrases: [
      'Le chat dort [dans] le panier.', 'Il est temps [d\'en] parler.', 'Nous partons [dans] trois jours.', 'Elle vient [d\'en] acheter deux.',
      'Il y a des biscuits [dans] la boîte.', 'Je rêve [d\'en] avoir un aussi.',
    ],
  },
  {
    id: 'ePP', niv: 8, titre: '-er / -é / -ez / -ais / -ait', mots: ['-er', '-é', '-ez', '-ais', '-ait'], suffixe: true,
    infos: {
      '-er': { nature: 'infinitif', test: 'Remplace par « vendre » : l\'infinitif fonctionne.', remp: 'vendre' },
      '-é': { nature: 'participe passé', test: 'Remplace par « vendu » : le participe passé fonctionne.', remp: 'vendu' },
      '-ez': { nature: 'verbe conjugué avec « vous »', test: 'Le sujet est « vous ».' },
      '-ais': { nature: 'imparfait avec « je » ou « tu »', test: 'Le sujet est « je » ou « tu »; remplace par « vendais ».', remp: 'vendais' },
      '-ait': { nature: 'imparfait avec « il », « elle » ou « on »', test: 'Le sujet est à la 3e personne du singulier; remplace par « vendait ».', remp: 'vendait' },
    },
    phrases: [
      'Vous [chant|ez] très bien.', 'Hier, je [regard|ais] la télévision.', 'Elle [march|ait] vers l\'école.', 'J\'ai [aim|é] ce film.',
      'La neige commence à [tomb|er].', 'Tu [dans|ais] souvent à cette époque.', 'Avez-vous [termin|é] votre test?', 'Vous [parl|ez] trop fort.',
    ],
  },
];
