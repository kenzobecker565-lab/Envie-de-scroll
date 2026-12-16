/* Toutes les données du portfolio, au même endroit.
   Source : le prototype de contenu fourni par Kenzo (décembre 2026).
   Les textes fixes de l'accueil, de « Qui suis-je », de l'IA et du contact sont dans index.html. */

window.SITE = {
  /* Musique du portfolio : dépose le fichier dans portfolio/audio/ et indique son chemin.
     Elle démarre quand on clique sur « Entrer » (les navigateurs interdisent le son avant un clic).
     Sans fichier, une ambiance musicale synthétisée prend le relais. */
  music: { src: '', vol: .6 },   // ex. 'audio/musique.mp3'

  /* Coordonnées : laisse vide ce qui n'est pas prêt. Un champ vide n'est pas affiché. */
  contact: {
    email: '',      // ex. 'prenom.nom@exemple.fr'
    phone: '',      // ex. '07 00 00 00 00'
    linkedin: '',   // ex. 'https://www.linkedin.com/in/ton-profil'
    cv: ''          // ex. 'docs/cv-kenzo-becker.pdf'
  },

  /* Parcours, du plus ancien au plus récent. lvl : hauteur du point sur la courbe (0 à 1). */
  timeline: [
    { date: '2025', title: 'Baccalauréat général', place: 'Lycée François Bazin · Mention assez bien',
      text: 'Sciences économiques et sociales, histoire-géographie, géopolitique et sciences politiques.', kind: 'Formation', lvl: .12 },
    { date: 'Juillet 2025', title: 'Vendeur polyvalent en confiserie', place: 'Stand de confiserie',
      text: 'Accueil, conseil, vente, encaissement et gestion du stand.', kind: 'Expérience', lvl: .24 },
    { date: '2025 – 2028 · En cours', title: 'BUT GACO · 2ᵉ année', place: 'IUT de Reims-Châlons-Charleville, site de Charleville-Mézières',
      text: 'Gestion administrative et commerciale des organisations, parcours MRPE.', kind: 'Formation', lvl: .36 },
    { date: 'Janvier – février 2026', title: 'Assistant RH et gestion chez Flunch', place: 'Stage en restauration · Charleville-Mézières',
      text: 'Préparation des plannings, suivi des ventes et accueil des clients.', kind: 'Stage', lvl: .5, deal: 'flunch' },
    { date: 'Depuis mars 2026', title: 'Fondateur de KB Compagny', place: 'Micro-entreprise',
      text: 'Achat-revente de vêtements et d’accessoires. Plus de 500 ventes réalisées.', kind: 'Entreprise', lvl: .66, deal: 'kb-compagny' },
    { date: 'Depuis septembre 2026', title: 'Fondateur de Scroll-Up', place: 'Projet entrepreneurial',
      text: 'Étude de marché, conception du modèle économique et lancement d’une première version de l’application.', kind: 'Entreprise', lvl: .8, deal: 'scroll-up' },
    { date: '2026 – 2027', title: 'Chef de projet · Étoile de Charleville', place: 'Projet BUT GACO',
      text: 'Coordination d’une équipe de quatre étudiants pour préparer un tournoi de basket 3×3.', kind: 'Projet', lvl: .92, deal: 'etoile' }
  ],

  /* Compétences : neuf, chacune reliée à une réalisation réelle. g : le meuble du bureau où elle apparaît. */
  skillGroups: [
    { k: 'Le bureau', h: 'Vendre et entreprendre' },
    { k: 'Les écrans', h: 'Chiffrer et automatiser' },
    { k: 'La table de réunion', h: 'Fédérer et convaincre' }
  ],
  skills: [
    { g: 0, name: 'Relation client', text: 'Accueillir un client au comptoir, comprendre une demande par message, négocier un prix et assurer le suivi d’un litige.', proof: 'KB Compagny · stand de confiserie', color: 'pink' },
    { g: 0, name: 'Gestion commerciale', text: 'Engager plus de 1 000 € sur une saison pour commander plus de 150 articles, puis les revendre : 2 500 € de chiffre d’affaires.', proof: 'KB Compagny', color: 'gold' },
    { g: 0, name: 'Entrepreneuriat', text: 'Créer ma micro-entreprise sans apport pendant mes études, puis lancer Scroll-Up : étude de marché, modèle économique et première version.', proof: 'KB Compagny · Scroll-Up', color: 'lime' },
    { g: 1, name: 'Analyse financière', text: 'Construire un tableau de bord sur Excel, suivre les ventes et les marges, puis décider quels articles racheter.', proof: 'Flunch · KB Compagny', color: 'gold' },
    { g: 1, name: 'Intelligence artificielle', text: 'Réaliser l’ensemble de l’application Scroll-Up avec l’aide de l’IA, après deux ans de pratique en autodidacte.', proof: 'Scroll-Up', color: 'lime' },
    { g: 1, name: 'Automatisation', text: 'Traduire les besoins d’un restaurant en consignes pour l’IA : mon prototype de planning proposait une répartition des postes que la responsable RH pouvait ajuster.', proof: 'Flunch · prototype', color: 'blue' },
    { g: 2, name: 'Gestion de projet', text: 'Coordonner une équipe de quatre étudiants pour préparer un tournoi de basket 3×3 avec l’Étoile de Charleville.', proof: 'Étoile de Charleville', color: 'blue' },
    { g: 2, name: 'Prise de parole', text: 'Présenter notre projet à des entreprises du territoire : 20 entreprises prospectées, 5 partenariats obtenus.', proof: 'Étoile de Charleville', color: 'pink' },
    { g: 2, name: 'Communication visuelle', text: 'Concevoir des supports avec Word, PowerPoint et Canva : affiches, diapositives de présentation, visuels de vente.', proof: 'Scroll-Up · KB Compagny · Étoile', color: 'lime' }
  ],

  /* Les quatre dossiers. Chaque bloc a un type (t) que app.js sait dessiner. */
  deals: [
    {
      id: 'scroll-up', name: 'Scroll-Up', dot: '.', color: '#D7FF3A', ink: '#0B0C10', accent: '#FF3D7F',
      kicker: 'Projet entrepreneurial', when: 'Depuis septembre 2026',
      hook: 'Et si l’envie de scroller servait à créer ?',
      key: { v: '5 · 15 · 30', l: 'minutes pour créer au lieu de scroller' },
      cover: ['scroll_up/05-scroll-up-du-scroll-a-la-creation', 1122, 1402, 'Visuel « Je transforme le scroll en création » avec Minuton et un téléphone'],
      intro: [
        'On ouvre son téléphone pour cinq minutes. Quand on le repose, on a parfois oublié ce qu’on était venu chercher. J’ai créé Scroll-Up pour qu’à la fin de ces cinq minutes, on puisse regarder un dessin, relire un texte ou rejouer une mélodie qu’on vient d’apprendre.'
      ],
      role: ['Fondateur', 'Stratégie produit et conception du parcours utilisateur.'],
      blocks: [
        { t: 'lead', k: 'La conception', h: 'Une idée à la mesure du temps disponible.',
          p: ['Je me suis d’abord intéressé aux adolescents qui aimeraient pratiquer une activité, mais qui ont du mal à s’y mettre. Dans mes maquettes, un seul écran suffit pour choisir une durée et un centre d’intérêt. Pour les indécis, « Surprends-moi » propose directement une activité.'] },
        { t: 'sessions', caption: 'Exemples de séances imaginées pour Scroll-Up', items: [
          { min: 5, name: 'Dessin', text: 'Choisir une tasse sur son bureau et en tracer les contours sans lever le crayon.' },
          { min: 15, name: 'Écriture', text: 'Écrire un dialogue entre deux amis qui se retrouvent après dix ans de silence.' },
          { min: 30, name: 'Piano', text: 'Apprendre une courte mélodie par fragments, puis les assembler pour jouer le morceau.' }
        ] },
        { t: 'points', k: 'Ma démarche de fondateur', h: 'Donner envie de revenir.',
          intro: 'Comment donner envie de rouvrir une application conçue pour limiter le temps passé à scroller ?',
          items: [
            { h: 'Récompenser le temps de pratique', p: 'J’ai choisi de lier la progression à l’activité réalisée. Une minute de pratique rapporte un « minuton », que l’on peut utiliser pour personnaliser la mascotte. La galerie permet aussi de retrouver ses créations et de voir ses progrès au fil des séances.' },
            { h: 'Construire un modèle économique', p: 'Dans mon étude de marché, j’ai comparé Scroll-Up à des outils qui limitent l’accès aux réseaux sociaux. Pour rendre le premier essai accessible aux jeunes, j’ai étudié un modèle freemium avec une offre Plus à 3,99 € par mois. La question à tester est de savoir quelles fonctionnalités justifieraient cet abonnement aux yeux des utilisateurs réguliers.' },
            { h: 'Mesurer ce qui compte', p: 'Pour évaluer le projet, je suivrais en priorité la part des utilisateurs qui terminent leur première séance, puis celle de ceux qui en réalisent une deuxième dans la semaine. Ces deux indicateurs permettraient de distinguer la curiosité du premier jour d’une habitude qui s’installe.' }
          ] },
        { t: 'gallery', caption: 'Maquettes, mascotte et supports de présentation', items: [
          ['scroll_up/01-dessin-piano-ecriture-trois-ecrans-scroll-up', 1536, 1024, 'Trois écrans de l’app : dessin, piano, écriture'],
          ['scroll_up/03-mascotte-minuton-au-chronometre-dore', 1254, 1254, 'Minuton, la mascotte au chronomètre doré'],
          ['scroll_up/02-logo-scroll-up-ruban-ascendant-et-icone', 1536, 1024, 'Logo Scroll-Up : ruban ascendant et icône'],
          ['scroll_up/07-scroll-up-sport-seance-et-apprentissage', 1536, 1024, 'Écrans sport : choix de séance et apprentissage'],
          ['scroll_up/08-scroll-up-trois-ecrans-pour-resoudre', 1536, 1024, 'Écrans logique et énigmes'],
          ['scroll_up/06-scroll-up-essayage-de-tenues-minuton', 1536, 1024, 'Proposition : essayage de tenues pour Minuton'],
          ['scroll_up/04-minuton-tinvite-a-tester-scroll-up', 1122, 1402, 'Post « Tu veux tester Scroll-Up ? »'],
          ['scroll_up/12-scroll-up-11', 1920, 1080, 'Diapositive de présentation : 1 minute créée = 1 minuton'],
          ['scroll_up/11-scroll-up-08', 1920, 1080, 'Diapositive de présentation : hypothèse de modèle freemium']
        ] }
      ]
    },
    {
      id: 'kb-compagny', name: 'KB Compagny', dot: '.', color: '#FFC233', ink: '#120D02', accent: '#18E08A',
      kicker: 'Fondateur et gérant', when: 'Mars 2026',
      hook: 'Tout a commencé dans mon placard.',
      key: { v: '30 000 €', l: 'de chiffre d’affaires cumulé' },
      cover: ['kb_compagny/02-pantalon-rouge-raye-porte-coupe-droite', 1122, 1402, 'Pantalon rouge rayé porté, coupe droite'],
      intro: [
        'Pour financer mes premiers achats, j’ai vendu des affaires qui m’appartenaient. Je suis parti sans apport et j’ai créé ma micro-entreprise d’achat-revente de vêtements et d’accessoires pendant mes études.',
        'Je voulais gagner en indépendance et apprendre sur le terrain. Ce qui m’attirait dans l’entrepreneuriat, c’était de pouvoir suivre chaque décision jusqu’à son résultat, du choix d’un article à sa vente.'
      ],
      role: ['Fondateur et gérant', 'Micro-entreprise d’achat-revente de vêtements et d’accessoires.'],
      blocks: [
        { t: 'stats', items: [
          { n: 30000, suf: ' €', l: 'de chiffre d’affaires cumulé' },
          { n: 500, suf: '+', l: 'ventes réalisées' },
          { n: 6000, suf: ' €', l: 'meilleur mois de chiffre d’affaires' },
          { txt: '500 à 1\u00a0000\u00a0€', l: 'bénéfice mensuel estimé' }
        ], note: 'Le chiffre d’affaires n’est pas le bénéfice : le bénéfice est ce qui reste une fois les achats et les frais payés.' },
        { t: 'gallery', caption: 'Visuels d’annonces créés avec l’aide de l’IA', items: [
          ['kb_compagny/02-pantalon-rouge-raye-porte-coupe-droite', 1122, 1402, 'Pantalon rouge rayé porté, coupe droite'],
          ['kb_compagny/03-pantalon-rouge-raye-pose-a-plat', 1122, 1402, 'Pantalon rouge rayé posé à plat'],
          ['kb_compagny/01-pantalon-noir-taille-haute-coupe-extra-large', 1122, 1402, 'Pantalon noir taille haute, coupe extra-large'],
          ['kb_compagny/04-pantalon-tailleur-taupe-en-vue-a-plat', 1122, 1402, 'Pantalon tailleur taupe, vue à plat'],
          ['kb_compagny/05-pantalon-taupe-ample-sur-mocassins', 1122, 1402, 'Pantalon taupe ample porté sur mocassins']
        ] },
        { t: 'quote', k: 'Mon apprentissage', q: 'Pour réussir, il faut déjà savoir perdre.' },
        { t: 'points', items: [
          { h: 'Continuer après un blocage', p: 'Quand des articles restaient invendus ou qu’une plateforme bloquait mon compte, j’ai plusieurs fois pensé à arrêter. Il a fallu défendre mes dossiers auprès des plateformes, mieux comprendre leurs règles et revoir mes choix de produits. Aujourd’hui, je regarde autant le temps qu’un article met à se vendre que la marge qu’il peut dégager.' },
          { h: 'Engager plus de 1 000 € sur une saison', p: 'Pour l’été, j’ai commandé plus de 150 articles en une seule fois. Cette opération a généré 2 500 € de chiffre d’affaires. En engageant une telle somme avant la première vente, j’ai compris très concrètement ce que représente un stock. Tant qu’un article reste sur l’étagère, une partie de mon argent reste immobilisée.' },
          { h: 'Adapter mes annonces aux acheteurs', p: 'Je m’appuie sur l’IA pour suivre les tendances, préparer mes visuels de vente et rédiger mes annonces. Pour un pantalon, par exemple, je cherche à montrer la coupe dès la première photo. Le texte précise ensuite les mesures et les détails que l’image seule ne permet pas de juger.' }
          ] },
        { t: 'win', k: 'Ma première victoire', big: '6 000 €', h: 'Mon meilleur mois, c’est 6 000 € de chiffre d’affaires.',
          p: ['Ce dont je suis le plus fier, c’est d’avoir pu payer une partie de mon permis grâce à mes ventes.', 'Aujourd’hui, cette activité complète mes revenus d’étudiant et m’aide à financer mes autres projets.'] }
      ]
    },
    {
      id: 'etoile', name: 'Étoile 3×3', dot: '', color: '#2B5BFF', ink: '#FFFFFF', accent: '#FFD400',
      kicker: 'Basketball · BUT GACO', when: '2026 – 2027',
      hook: 'Un tournoi pensé pour durer.',
      key: { v: '20 → 5', l: 'entreprises prospectées, partenariats obtenus' },
      cover: ['etoile/02-affiche-3x3-etoile', 1055, 1491, 'Affiche du tournoi 3×3, panier et ballon'],
      intro: [],
      role: ['Chef de projet', 'Équipe de 4 étudiants · Charleville-Mézières'],
      blocks: [
        { t: 'lead', k: 'La rencontre avec le club', h: 'Porter l’idée de toute une équipe.',
          p: ['Quand j’ai pris la tête de notre équipe de quatre étudiants, je me suis posé une question. Que restera-t-il de notre projet après notre départ de l’IUT ?',
              'J’ai pris contact avec l’Étoile de Charleville-Mézières et organisé les rendez-vous pour présenter notre idée au club. Je voulais créer un rendez-vous de basket que d’autres pourraient reprendre et faire grandir.',
              'J’ai coordonné la préparation autour de deux priorités. Il fallait trouver des partenaires et donner envie aux joueurs de former une équipe. J’ai présenté le projet à des partenaires potentiels.'] },
        { t: 'stats', items: [
          { n: 4, suf: '', l: 'étudiants dans l’équipe' },
          { n: 20, suf: '', l: 'entreprises prospectées' },
          { n: 5, suf: '', l: 'partenariats obtenus' }
        ] },
        { t: 'lead', k: 'Direction artistique et communication', h: 'Donner envie de jouer.',
          p: ['Dans le couloir de l’IUT, je n’avais que quelques secondes pour attirer le regard. J’ai repris la forme d’un billet de match pour les écrans et placé le format 3×3 au premier plan. Sur Instagram, j’ai construit le message en trois temps : annoncer le tournoi, présenter les modalités et expliquer l’inscription.'] },
        { t: 'gallery', caption: 'Écrans de l’IUT, carrousel et stories Instagram : extraits de la campagne de préparation du tournoi', items: [
          ['etoile/01-affiche-du-tournoi-de-basket-33', 1672, 941, 'Visuel en forme de billet de match pour les écrans de l’IUT'],
          ['etoile/03-letoile-organise-son-tournoi-33-1', 1122, 1402, 'Carrousel Instagram : annoncer le tournoi'],
          ['etoile/05-tournoi-de-basket-33-infos-cles', 1121, 1403, 'Carrousel Instagram : les infos à retenir'],
          ['etoile/04-tournoi-3x3-a-charleville-mezieres', 941, 1672, 'Story Instagram du tournoi 3×3'],
          ['etoile/02-affiche-3x3-etoile', 1055, 1491, 'Affiche du tournoi 3×3'],
          ['etoile/06-tournoi-de-basket-33-des-ardennes', 941, 1672, 'Story du tournoi 3×3 des Ardennes']
        ] },
        { t: 'big', k: 'La suite avec l’Étoile', big: 'V2', h: 'Le club est partant pour une V2.' }
      ]
    },
    {
      id: 'flunch', name: 'Flunch', dot: '.', color: '#FF4B2B', ink: '#FFFFFF', accent: '#FFD9A0',
      kicker: 'Stage', when: 'Janvier – février 2026',
      hook: 'Dans les coulisses d’un service à Charleville-Mézières.',
      key: { v: 'IA × RH', l: 'un prototype de planning pour la responsable RH' },
      cover: null,
      intro: [
        'J’ai choisi Flunch pour comprendre comment on fait tourner un restaurant au quotidien. Comment prévoir les effectifs du midi, accueillir les clients et suivre les ventes pendant le même service ?',
        'J’ai accompagné la responsable RH dans la préparation des plannings et de la paie. En salle et en caisse, j’ai accueilli les clients, assuré les encaissements et suivi les ventes par rapport aux objectifs.'
      ],
      role: ['Assistant RH et gestion', 'Stage en restauration · Charleville-Mézières'],
      blocks: [
        { t: 'planning', caption: 'Illustration · Équipe et affectations fictives' },
        { t: 'points', k: 'Mon initiative', h: 'Préparer le planning avec l’IA.',
          intro: 'La responsable RH consacrait beaucoup de temps à établir les plannings à la main. J’ai voulu voir si je pouvais lui fournir une première version sur laquelle travailler.',
          items: [
            { h: 'Structurer les informations', p: 'J’ai construit une base de données réunissant les compétences de chaque salarié, les besoins quotidiens du restaurant et les règles à prendre en compte pour organiser le temps de travail.' },
            { h: 'Générer une première trame', p: 'J’ai recherché un outil d’IA adapté à ces contraintes, puis je lui ai demandé de proposer une répartition des postes sur la semaine.' },
            { h: 'Garder la main sur les décisions', p: 'J’ai obtenu une proposition que la responsable RH pouvait vérifier et ajuster. Le projet est resté au stade du prototype.' }
          ] },
        { t: 'lead', k: 'Gestion financière', h: 'Comment lire les ventes ?',
          p: ['J’ai suivi le chiffre d’affaires, le bénéfice, les marges par produit et les taxes. J’ai aussi étudié le montant moyen dépensé par plateau. Deux services peuvent réaliser le même chiffre d’affaires avec des fréquentations très différentes. Pour comprendre les ventes, il faut aussi regarder ce que dépense chaque client.'] },
        { t: 'lead', k: 'Travail en équipe', h: 'Trouver ma place.',
          p: ['Mon premier défi a été de prendre mes repères dans une équipe qui avait déjà ses habitudes. En passant du bureau à la salle, j’ai compris ce qu’une ligne de planning représente pour les collègues qui assurent le service.',
              'Je suis fier des liens que j’ai créés avec mes collègues et de l’aisance que j’ai gagnée au contact des clients. Pour assurer la même qualité de service chaque jour, chacun doit pouvoir compter sur les autres.'] }
      ]
    }
  ]
};
