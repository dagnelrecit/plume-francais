/**
 * banque-conjugaison.js — ✏️ Phrases « en contexte » : l'élève doit trouver le bon temps grâce aux indices de la phrase.
 * [infinitif] = verbe à conjuguer. La forme attendue est calculée par le moteur de conjugaison.
 * p : personne (0 je · 1 tu · 2 il/elle/on · 3 nous · 4 vous · 5 ils/elles)
 * g, n : genre et nombre du sujet (pour l'accord du participe passé avec être)
 * niv : 5 = 5e année · 6 = 6e année · 7 = 1re sec. · 8 = 2e sec.
 */
export const PHRASES_CONTEXTE = [
  { t: 'Hier soir, nous [regarder] un film d\'horreur.', temps: 'passeCompose', p: 3, niv: 5, indice: '« Hier soir » : une action passée et terminée → passé composé.' },
  { t: 'Demain, je [aller] chez le dentiste.', temps: 'futur', p: 0, niv: 5, indice: '« Demain » : une action à venir → futur simple.' },
  { t: 'Quand j\'étais petite, je [jouer] souvent dans la neige.', temps: 'imparfait', p: 0, niv: 5, indice: '« Quand j\'étais petite… souvent » : une habitude dans le passé → imparfait.' },
  { t: 'En ce moment, mon père [préparer] le souper.', temps: 'present', p: 2, niv: 5, indice: '« En ce moment » : l\'action se passe maintenant → présent.' },
  { t: 'Si j\'avais le temps, je [lire] ce roman.', temps: 'conditionnel', p: 0, niv: 7, indice: '« Si + imparfait » : on imagine une condition → conditionnel présent.' },
  { t: 'Si tu étudies, tu [réussir] ton examen.', temps: 'futur', p: 1, niv: 5, indice: '« Si + présent » : une conséquence probable → futur simple.' },
  { t: 'L\'an prochain, mes cousins [venir] nous visiter.', temps: 'futur', p: 5, niv: 5, indice: '« L\'an prochain » : une action à venir → futur simple.' },
  { t: 'Autrefois, les gens [faire] leur pain à la maison.', temps: 'imparfait', p: 5, niv: 5, indice: '« Autrefois » : une habitude passée → imparfait.' },
  { t: 'J\'[aimer] avoir un chien, mais mes parents refusent.', temps: 'conditionnel', p: 0, niv: 5, indice: 'Un souhait poli ou imaginé → conditionnel présent.' },
  { t: 'Pourrais-tu m\'aider? Je [vouloir] comprendre ce problème.', temps: 'conditionnel', p: 0, niv: 6, indice: 'Une demande polie → conditionnel présent.' },
  { t: 'La semaine dernière, Julie [partir] en voyage.', temps: 'passeCompose', p: 2, g: 'f', n: 's', niv: 5, indice: '« La semaine dernière » : action passée terminée → passé composé (avec être : accord avec le sujet).' },
  { t: 'Ce matin, mes sœurs [arriver] en retard.', temps: 'passeCompose', p: 5, g: 'f', n: 'p', niv: 5, indice: '« Ce matin » (c\'est fini) → passé composé; avec être, le participe s\'accorde avec « mes sœurs ».' },
  { t: 'Chaque samedi, nous [manger] des crêpes.', temps: 'present', p: 3, niv: 5, indice: '« Chaque samedi » : une habitude actuelle → présent.' },
  { t: 'Quand tu [finir] tes devoirs, tu pourras jouer.', temps: 'futurAnterieur', p: 1, niv: 6, indice: 'Une action future terminée AVANT une autre action future → futur antérieur.' },
  { t: 'Lorsque je suis arrivé, le film [commencer] déjà.', temps: 'plusQueParfait', p: 2, niv: 6, indice: 'Une action passée terminée AVANT une autre action passée → plus-que-parfait.' },
  { t: 'Si nous étions partis plus tôt, nous [voir] le début du spectacle.', temps: 'conditionnelPasse', p: 3, niv: 7, indice: '« Si + plus-que-parfait » : une condition qui ne s\'est pas réalisée → conditionnel passé.' },
  { t: 'Il faisait beau quand nous [sortir] de l\'école.', temps: 'passeCompose', p: 3, niv: 6, indice: 'Une action ponctuelle dans le passé, sur un fond décrit à l\'imparfait → passé composé.', g: null },
  { t: 'Pendant que je lisais, mon frère [dessiner].', temps: 'imparfait', p: 2, niv: 6, indice: '« Pendant que » : deux actions passées qui durent en même temps → imparfait.' },
  { t: 'Dans dix ans, vous [être] au cégep.', temps: 'futur', p: 4, niv: 5, indice: '« Dans dix ans » → futur simple.' },
  { t: 'Maintenant, tu [savoir] nager.', temps: 'present', p: 1, niv: 6, indice: '« Maintenant » → présent.' },
  { t: 'Hier, les élèves [prendre] l\'autobus pour la sortie.', temps: 'passeCompose', p: 5, niv: 6, indice: '« Hier » : action passée terminée → passé composé.' },
  { t: 'À ta place, je [mettre] un manteau plus chaud.', temps: 'conditionnel', p: 0, niv: 6, indice: '« À ta place » : un conseil, une situation imaginée → conditionnel présent.' },
  { t: 'Si j\'étais riche, je [pouvoir] voyager partout.', temps: 'conditionnel', p: 0, niv: 7, indice: '« Si + imparfait » → conditionnel présent.' },
  { t: 'Quand il pleuvra, nous [rester] à l\'intérieur.', temps: 'futur', p: 3, niv: 5, indice: '« Quand il pleuvra » (futur) → futur simple.' },
  { t: 'En 1534, Jacques Cartier [arriver] à Gaspé.', temps: 'passeSimple', p: 2, niv: 7, indice: 'Un récit historique écrit → passé simple (temps du récit).' },
  { t: 'Le chevalier [prendre] son épée et partit au galop.', temps: 'passeSimple', p: 2, niv: 7, indice: 'Dans un récit au passé simple (« partit »), les actions principales sont au passé simple.' },
  { t: 'Il faut que tu [finir] ce travail avant midi.', temps: 'subjonctif', p: 1, niv: 8, indice: '« Il faut que » est toujours suivi du subjonctif.' },
  { t: 'Je veux que vous [être] attentifs.', temps: 'subjonctif', p: 4, niv: 8, indice: '« Je veux que » (volonté) → subjonctif présent.' },
  { t: 'Mes parents souhaitent que nous [faire] nos devoirs.', temps: 'subjonctif', p: 3, niv: 8, indice: '« souhaiter que » (souhait) → subjonctif présent.' },
  { t: 'Bien qu\'il [avoir] froid, il reste dehors.', temps: 'subjonctif', p: 2, niv: 8, indice: '« Bien que » est toujours suivi du subjonctif.' },
  { t: 'Il est important que tu [savoir] ta leçon.', temps: 'subjonctif', p: 1, niv: 8, indice: '« Il est important que » (nécessité) → subjonctif présent.' },
  { t: 'Il faudra que nous [aller] à la bibliothèque.', temps: 'subjonctif', p: 3, niv: 8, indice: '« Il faudra que » → subjonctif présent.' },
  { t: '[Ranger] ta chambre tout de suite!', temps: 'imperatif', p: 1, niv: 5, indice: 'Un ordre donné à « tu », sans sujet → impératif présent (verbe en -er : pas de s).' },
  { t: '[Finir] votre lecture, s\'il vous plaît.', temps: 'imperatif', p: 4, niv: 5, indice: 'Une consigne donnée à « vous » → impératif présent.' },
  { t: '[Aller] jouer dehors, les enfants!', temps: 'imperatif', p: 4, niv: 5, indice: 'Un ordre à « vous » → impératif présent.' },
  { t: '[Avoir] confiance en toi!', temps: 'imperatif', p: 1, niv: 5, indice: 'Un encouragement à « tu » → impératif présent (avoir : aie).' },
];
