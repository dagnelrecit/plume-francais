/**
 * banque-classes.js — ✏️ Banque modifiable pour le module « Classes de mots et fonctions ».
 * niv : 5 = 5e année · 6 = 6e année · 7 = 1re secondaire · 8 = 2e secondaire
 */

/* ------------------------------------------------------------------ */
/* 1. Classes de mots                                                   */
/* Chaque mot est suivi de « / » et de sa classe :                      */
/*   N nom · D déterminant · Adj adjectif · V verbe · Pron pronom       */
/*   Adv adverbe · Prép préposition · Conj conjonction (coordonnant ou subordonnant) */
/*   - = mot non interrogé (ex. ponctuation, mot à classe délicate)    */
/* Le niveau à partir duquel chaque classe est interrogée est défini dans CLASSES_NIVEAU. */
/* ------------------------------------------------------------------ */
export const CLASSES = {
  N: { nom: 'nom', pluriel: 'noms', niv: 5, aide: 'Le nom désigne une personne, un animal, une chose, une idée. On peut mettre un déterminant devant (un, une, le…).' },
  D: { nom: 'déterminant', pluriel: 'déterminants', niv: 5, aide: 'Le déterminant introduit un nom; il est placé devant lui et en reçoit le genre et le nombre.' },
  Adj: { nom: 'adjectif', pluriel: 'adjectifs', niv: 5, aide: 'L\'adjectif précise le nom; on peut le mettre au féminin et ajouter « très » devant (très grand).' },
  V: { nom: 'verbe', pluriel: 'verbes', niv: 5, aide: 'Le verbe se conjugue : on peut changer son temps (hier…, demain…) ou l\'encadrer par « ne… pas ».' },
  Pron: { nom: 'pronom', pluriel: 'pronoms', niv: 5, aide: 'Le pronom remplace un nom ou un groupe du nom (il, elle, les, lui, qui…). Devant un verbe, « le, la, les » sont des pronoms.' },
  Adv: { nom: 'adverbe', pluriel: 'adverbes', niv: 6, aide: 'L\'adverbe est invariable; il modifie souvent un verbe, un adjectif ou un autre adverbe (très, vite, souvent, ne… pas).' },
  Prép: { nom: 'préposition', pluriel: 'prépositions', niv: 6, aide: 'La préposition est invariable et introduit un groupe (à, de, dans, sur, pour, avec, sans, chez…).' },
  Conj: { nom: 'conjonction', pluriel: 'conjonctions', niv: 7, aide: 'La conjonction est invariable et joint des mots, des groupes ou des phrases (et, ou, mais, car, quand, lorsque…).' },
};

export const PHRASES_CLASSES = [
  { niv: 5, t: 'Le/D petit/Adj chat/N noir/Adj dort/V sur/Prép le/D canapé/N ./-' },
  { niv: 5, t: 'Mes/D amis/N mangent/V une/D pizza/N délicieuse/Adj ./-' },
  { niv: 5, t: 'Elle/Pron lit/V un/D roman/N passionnant/Adj ./-' },
  { niv: 5, t: 'Les/D enfants/N construisent/V un/D immense/Adj fort/N de/Prép neige/N ./-' },
  { niv: 5, t: 'Mon/D frère/N la/Pron regarde/V attentivement/Adv ./-' },
  { niv: 5, t: 'Nous/Pron préparons/V une/D grande/Adj fête/N pour/Prép Julie/N ./-' },
  { niv: 5, t: 'Ce/D vieux/Adj sapin/N perd/V ses/D aiguilles/N ./-' },
  { niv: 5, t: 'Ils/Pron achètent/V trois/D billets/N ./-' },
  { niv: 6, t: 'Le/D renard/N roux/Adj court/V très/Adv vite/Adv dans/Prép la/D forêt/N ./-' },
  { niv: 6, t: 'Ma/D sœur/N joue/V souvent/Adv avec/Prép son/D chien/N ./-' },
  { niv: 6, t: 'Les/D joueurs/N les/Pron saluent/V chaleureusement/Adv ./-' },
  { niv: 6, t: 'Je/Pron ne/Adv mange/V pas/Adv de/- champignons/N ./-' },
  { niv: 6, t: 'Cette/D chanson/N joyeuse/Adj nous/Pron rend/V heureux/Adj ./-' },
  { niv: 6, t: 'Mon/D oncle/N habite/V près/- de/- Rimouski/N ./-' },
  { niv: 6, t: 'Le/D vent/N souffle/V fort/Adv sur/Prép le/D lac/N gelé/Adj ./-' },
  { niv: 6, t: 'Elle/Pron lui/Pron prête/V sa/D tuque/N rouge/Adj ./-' },
  { niv: 6, t: 'Hier/Adv ,/- nous/Pron sommes/V allés/V au/- musée/N ./-' },
  { niv: 7, t: 'Léa/N chante/V et/Conj Tom/N joue/V de/Prép la/D guitare/N ./-' },
  { niv: 7, t: 'Il/Pron pleuvait/V ,/- mais/Conj nous/Pron sommes/V sortis/V ./-' },
  { niv: 7, t: 'Quand/Conj la/D cloche/N sonne/V ,/- les/D élèves/N rentrent/V ./-' },
  { niv: 7, t: 'Veux-tu/- du/- thé/N ou/Conj un/D jus/N ?/-' },
  { niv: 7, t: 'Ces/D magnifiques/Adj oiseaux/N migrent/V vers/Prép le/D sud/N chaque/D automne/N ./-' },
  { niv: 7, t: 'Le/D film/N que/- nous/Pron avons/V vu/V était/V vraiment/Adv drôle/Adj ./-' },
  { niv: 7, t: 'Mes/D parents/N reviendront/V lorsque/Conj le/D soleil/N se/Pron couchera/V ./-' },
  { niv: 8, t: 'Plusieurs/D élèves/N ont/V rapidement/Adv compris/V la/D consigne/N ./-' },
  { niv: 8, t: 'Cette/D équipe/N gagnera/V ,/- car/Conj elle/Pron s\'entraîne/- sérieusement/Adv ./-' },
  { niv: 8, t: 'Le/D lion/N féroce/Adj rugit/V soudain/Adv derrière/Prép les/D buissons/N ./-' },
  { niv: 8, t: 'Personne/Pron ne/Adv connaît/V la/D réponse/N exacte/Adj ./-' },
];

/* ------------------------------------------------------------------ */
/* 2. Groupes et fonctions                                              */
/* Les groupes sont entre accolades : {FONCTION:GROUPE mots…}           */
/*   Fonctions dans la phrase : S sujet · P prédicat · CP complément de phrase                    */
/*   Fonctions dans les groupes : CD complément direct · CI complément indirect ·                  */
/*     Attr attribut du sujet · CN complément du nom · Modif modificateur (du verbe ou de l'adjectif) */
/*   Groupes : GN, GV, GPrép, GAdj, GAdv, Pron (pronom seul)                                         */
/* ------------------------------------------------------------------ */
export const FONCTIONS = {
  S: { nom: 'sujet', niv: 5, aide: 'Le sujet ne peut pas être effacé ni déplacé. On peut l\'encadrer par « C\'est… qui » ou le remplacer par un pronom (il, elle, ils…).' },
  P: { nom: 'prédicat', niv: 5, aide: 'Le prédicat dit ce qu\'on dit du sujet; c\'est un groupe du verbe, obligatoire et non déplaçable.' },
  CP: { nom: 'complément de phrase', niv: 5, aide: 'Le complément de phrase peut être effacé ET déplacé (en début ou en fin de phrase).' },
  CD: { nom: 'complément direct du verbe', niv: 6, aide: 'Le complément direct suit le verbe sans préposition; on peut le remplacer par « quelqu\'un » ou « quelque chose », ou par le, la, les.' },
  CI: { nom: 'complément indirect du verbe', niv: 6, aide: 'Le complément indirect est introduit par une préposition (à, de…); on peut le remplacer par « à quelqu\'un », « quelque part », lui, leur, y, en.' },
  Attr: { nom: 'attribut du sujet', niv: 7, aide: 'L\'attribut du sujet suit un verbe attributif (être, sembler, devenir, paraître, rester…); on peut le remplacer par « le » (Elle est heureuse → Elle l\'est).' },
  CN: { nom: 'complément du nom', niv: 7, aide: 'Le complément du nom précise un nom dans un groupe du nom (un livre de contes, une fille courageuse).' },
  Modif: { nom: 'modificateur', niv: 8, aide: 'Le modificateur nuance le sens d\'un verbe, d\'un adjectif ou d\'un adverbe; c\'est souvent un adverbe (très, vite, beaucoup).' },
};
export const GROUPES = {
  GN: { nom: 'groupe du nom (GN)', niv: 6 }, GV: { nom: 'groupe du verbe (GV)', niv: 6 }, GPrép: { nom: 'groupe prépositionnel (GPrép)', niv: 7 },
  GAdj: { nom: 'groupe de l\'adjectif (GAdj)', niv: 7 }, GAdv: { nom: 'groupe de l\'adverbe (GAdv)', niv: 7 }, Pron: { nom: 'pronom', niv: 6 },
};

export const PHRASES_FONCTIONS = [
  { niv: 5, t: '{S:GN Les élèves de sixième} {P:GV préparent {CD:GN une exposition}} {CP:GPrép depuis lundi}.' },
  { niv: 5, t: '{CP:GN Chaque hiver}, {S:GN mon grand-père} {P:GV construit {CD:GN une patinoire}}.' },
  { niv: 5, t: '{S:GN Le chat de ma voisine} {P:GV ressemble {CI:GPrép à un tigre}}.' },
  { niv: 5, t: '{S:Pron Nous} {P:GV irons {CI:GPrép au parc}} {CP:GAdv demain}.' },
  { niv: 5, t: '{CP:GPrép Après l\'école}, {S:GN Léa et Tom} {P:GV jouent {CI:GPrép au hockey}}.' },
  { niv: 5, t: '{S:GN La tempête} {P:GV a fermé {CD:GN les routes}} {CP:GPrép pendant la nuit}.' },
  { niv: 6, t: '{S:GN Mon enseignante} {P:GV parle {CI:GPrép à mes parents}}.' },
  { niv: 6, t: '{S:GN Les joueurs} {P:GV remercient {CD:GN leurs partisans}} {CP:GPrép après le match}.' },
  { niv: 6, t: '{S:Pron Elle} {P:GV offre {CD:GN des fleurs} {CI:GPrép à sa mère}}.' },
  { niv: 6, t: '{S:GN Ce roman} {P:GV appartient {CI:GPrép à la bibliothèque}}.' },
  { niv: 6, t: '{CP:GPrép Au printemps}, {S:GN les érables} {P:GV donnent {CD:GN leur sève}}.' },
  { niv: 7, t: '{S:GN Ma sœur} {P:GV semble {Attr:GAdj très fatiguée}}.' },
  { niv: 7, t: '{S:GN Ce lac} {P:GV est {Attr:GAdj magnifique}} {CP:GPrép en automne}.' },
  { niv: 7, t: '{S:GN Le livre {CN:GPrép de contes}} {P:GV raconte {CD:GN une aventure}}.' },
  { niv: 7, t: '{S:GN Une fille {CN:GAdj courageuse}} {P:GV a sauvé {CD:GN le chaton}}.' },
  { niv: 7, t: '{S:GN Les élèves} {P:GV deviennent {Attr:GN de bons lecteurs}}.' },
  { niv: 7, t: '{S:Pron Ils} {P:GV parlent {CI:GPrép de leur voyage}} {CP:GPrép depuis une heure}.' },
  { niv: 7, t: '{S:GN La maison {CN:GPrép de mes grands-parents}} {P:GV paraît {Attr:GAdj immense}}.' },
  { niv: 8, t: '{S:GN Le coureur} {P:GV avance {Modif:GAdv lentement}}.' },
  { niv: 8, t: '{S:GN Mon cousin} {P:GV mange {Modif:GAdv beaucoup}} {CP:GPrép au déjeuner}.' },
  { niv: 8, t: '{S:GN Les nuages {CN:GAdj gris}} {P:GV annoncent {CD:GN la pluie}}.' },
  { niv: 8, t: '{CP:GAdv Soudain}, {S:GN le chien} {P:GV aboie {Modif:GAdv très fort}}.' },
  { niv: 8, t: '{S:GN La directrice} {P:GV {CI:Pron leur} annonce {CD:GN une bonne nouvelle}}.' },
  { niv: 8, t: '{S:Pron Elles} {P:GV restent {Attr:GAdj calmes}} {CP:GPrép malgré le bruit}.' },
];

/* ------------------------------------------------------------------ */
/* 3. Manipulations syntaxiques (questions à choix multiple)           */
/* La première réponse est la bonne (l'ordre est mélangé à l'affichage). */
/* ------------------------------------------------------------------ */
export const MANIPULATIONS = [
  { niv: 5, q: 'Quelle manipulation permet de repérer le sujet?', r: ['L\'encadrement par « C\'est… qui »', 'Le déplacement en début de phrase', 'L\'effacement', 'L\'ajout de « très »'], aide: 'Le sujet peut être encadré par « C\'est… qui ». Ex. : C\'est le chat qui dort.' },
  { niv: 5, q: 'Un groupe qu\'on peut effacer ET déplacer est…', r: ['un complément de phrase', 'un sujet', 'un prédicat', 'un complément direct'], aide: 'Seul le complément de phrase est à la fois effaçable et déplaçable.' },
  { niv: 5, q: 'Quelle manipulation permet de reconnaître un verbe conjugué?', r: ['L\'encadrement par « ne… pas »', 'L\'ajout de « très »', 'Le remplacement par « quelque chose »', 'L\'effacement'], aide: 'On peut encadrer un verbe conjugué par « ne… pas » (n\'… pas).' },
  { niv: 5, q: 'Pour vérifier qu\'un mot est un adjectif, on peut…', r: ['ajouter « très » devant', 'l\'encadrer par « ne… pas »', 'le remplacer par « il »', 'le déplacer en début de phrase'], aide: 'On peut souvent ajouter « très » devant un adjectif : très grand.' },
  { niv: 6, q: 'On peut remplacer un complément direct par…', r: ['« quelqu\'un » ou « quelque chose »', '« à quelqu\'un »', '« C\'est… qui »', '« très »'], aide: 'Le complément direct se remplace par « quelqu\'un » ou « quelque chose », ou par le, la, les, l\'.' },
  { niv: 6, q: 'On peut remplacer un complément indirect par…', r: ['« à quelqu\'un », « de quelque chose » ou « quelque part »', '« quelque chose »', '« C\'est… qui »', 'un adjectif'], aide: 'Le complément indirect contient une préposition : « à quelqu\'un », « de quelque chose », « quelque part ».' },
  { niv: 6, q: 'Dans « Le chien de Julie aboie », quel mot est le noyau du sujet?', r: ['chien', 'Julie', 'Le', 'aboie'], aide: 'Le noyau du GN sujet est le nom principal : chien. Le verbe s\'accorde avec lui.' },
  { niv: 6, q: 'Quel groupe est obligatoire dans la phrase de base?', r: ['Le sujet et le prédicat', 'Le complément de phrase', 'Le complément du nom', 'Le modificateur'], aide: 'La phrase de base contient obligatoirement un sujet et un prédicat; le complément de phrase est facultatif.' },
  { niv: 7, q: 'Quelle manipulation permet de reconnaître un attribut du sujet?', r: ['Le remplacer par « le » (l\') : Elle est calme → Elle l\'est', 'Le remplacer par « quelque chose »', 'Le déplacer en début de phrase', 'L\'effacer'], aide: 'L\'attribut du sujet se remplace par « le » (l\') et suit un verbe attributif.' },
  { niv: 7, q: 'Lequel de ces verbes est un verbe attributif?', r: ['sembler', 'manger', 'courir', 'donner'], aide: 'Les verbes attributifs : être, sembler, devenir, paraître, rester, demeurer, avoir l\'air…' },
  { niv: 7, q: 'Un groupe prépositionnel commence toujours par…', r: ['une préposition', 'un déterminant', 'un verbe', 'un adverbe'], aide: 'Le noyau du GPrép est une préposition : à, de, dans, pour, sur, avec, sans…' },
  { niv: 8, q: 'Le modificateur du verbe est le plus souvent…', r: ['un adverbe', 'un nom', 'un déterminant', 'un pronom'], aide: 'Le modificateur est souvent un adverbe : Il court vite.' },
  { niv: 8, q: 'Dans « Je lui parle », quelle est la fonction de « lui »?', r: ['complément indirect', 'complément direct', 'sujet', 'attribut du sujet'], aide: '« lui » remplace « à quelqu\'un » : c\'est un complément indirect du verbe.' },
];
