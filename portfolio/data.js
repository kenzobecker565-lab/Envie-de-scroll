/* Toutes les données du portfolio, au même endroit.
   Source : CONTENU_SITE.md (version validée du 15 décembre 2026).
   Les chiffres marqués « déclaré » sont à vérifier avant la mise en ligne. */

window.SITE = {
  /* Coordonnées : laisse vide ce qui n'est pas prêt. Un lien vide n'est pas affiché. */
  contact: {
    linkedin: '',   // ex. 'https://www.linkedin.com/in/ton-profil'
    email: '',      // ex. 'contact@exemple.fr'
    cv: '',         // ex. 'docs/cv-kenzo-becker.pdf'
    cvVideo: ''     // ex. 'https://…'
  },

  values: [
    { word: 'Compétiteur', text: 'Me fixer des objectifs, relever des défis et chercher constamment à progresser.' },
    { word: 'Autonome', text: 'Prendre des initiatives, apprendre par moi-même et transformer mes idées en actions.' },
    { word: 'Polyvalent', text: 'Explorer différents univers et développer des compétences complémentaires.' }
  ],

  passions: ['Dessin', 'Basket-ball', 'Nouvelles technologies'],

  /* Parcours. start/end en mois depuis janvier 2025 (0 = janv. 2025). end: null = aujourd'hui. */
  timeline: {
    from: 0, to: 28,
    tracks: [
      { id: 'formation', label: 'Formation' },
      { id: 'entreprise', label: 'Entrepreneuriat' },
      { id: 'projets', label: 'Projets et expériences' }
    ],
    items: [
      { track: 'formation', start: 5, end: 6, date: '2025', title: 'Baccalauréat général', status: 'Obtenu',
        text: 'Lycée François Bazin. Spécialités SES et HGGSP, mention assez bien.' },
      { track: 'formation', start: 8, end: null, date: 'Septembre 2025 – aujourd’hui', title: 'BUT GACO', status: 'En cours · 2e année',
        text: 'IUT Reims–Châlons–Charleville, site de Charleville-Mézières, parcours MRPE. Une formation pluridisciplinaire : gestion, marketing, droit, RH, communication et management de projet.' },
      { track: 'entreprise', start: 12, end: null, date: 'Depuis janvier 2026', title: 'Scroll-up', status: 'Bêta', project: 'scroll-up',
        text: 'Concept d’application qui transforme l’envie de scroller en moment créatif. Actuellement en bêta.' },
      { track: 'projets', start: 12, end: 14, date: 'Janvier – février 2026', title: 'Stage Flunch', status: 'Terminé', project: 'flunch',
        text: 'Charleville-Mézières. Ressources humaines et analyse financière.' },
      { track: 'entreprise', start: 14, end: null, date: 'Depuis mars 2026', title: 'KB Compagny', status: 'En activité', project: 'kb-compagny',
        text: 'Création et gestion d’une micro-entreprise d’achat-revente.' },
      { track: 'projets', start: 20, end: 23, date: 'Automne 2026', title: 'Étoile 3×3', status: 'Reporté', project: 'etoile',
        text: 'Initiateur et co-organisateur, projet universitaire collectif.' },
      { track: 'projets', start: 22, end: 23, date: 'Novembre 2026', title: 'Lacoste RSE', status: 'Projet universitaire', project: 'lacoste',
        text: 'Projet universitaire en groupe de 5 étudiants.' },
      { track: 'entreprise', start: 22, end: null, date: 'Depuis novembre 2026', title: 'Affaire Classée ?', status: 'En cours', project: 'affaire-classee',
        text: 'Projet personnel : des procès fictifs en vidéo sur TikTok.' }
    ],
    next: 'Prochain objectif : intégrer le secteur bancaire.'
  },

  skills: [
    { id: 'gestion', name: 'Gestion et finance', items: 'CA, marges, rentabilité, budget, suivi des performances', projects: ['kb-compagny', 'flunch', 'scroll-up'] },
    { id: 'marketing', name: 'Marketing et stratégie commerciale', items: 'Étude de marché, segmentation, ciblage, positionnement, concurrence, négociation, acquisition', projects: ['scroll-up', 'kb-compagny', 'affaire-classee'] },
    { id: 'projet', name: 'Management et gestion de projet', items: 'Planification, coordination, partenaires, équipe, risques et décision', projects: ['etoile', 'lacoste', 'scroll-up'] },
    { id: 'ia', name: 'IA et automatisation', items: 'IA générative, prompts, automatisation, assistance au développement, optimisation de production', projects: ['scroll-up', 'affaire-classee', 'flunch'] },
    { id: 'com', name: 'Communication et création digitale', items: 'Direction artistique, identité, motion design, storytelling, supports, stratégie éditoriale', projects: ['etoile', 'lacoste', 'affaire-classee', 'scroll-up'] },
    { id: 'entrepreneuriat', name: 'Entrepreneuriat et innovation', items: 'Concept, opportunités, modèle économique, développement d’activité', projects: ['kb-compagny', 'scroll-up', 'affaire-classee'] }
  ],
  tools: ['Excel', 'Word', 'PowerPoint', 'Canva', 'ChatGPT', 'Claude'],
  softSkills: ['Esprit de compétition', 'Autonomie', 'Polyvalence', 'Force de proposition', 'Éloquence', 'Rigueur', 'Adaptabilité', 'Leadership'],

  ambitions: [
    /* lane : 'bank' (banque), 'ent' (entrepreneuriat) ou 'both' (les deux) */
    { when: 'Court terme', steps: [['Réussir mon BUT', 'both'], ['Découvrir la banque', 'bank'], ['Préparer la commercialisation de Scroll-up', 'ent'], ['Poursuivre mes activités', 'ent']] },
    { when: 'Moyen terme', steps: [['Approfondir mes compétences', 'both'], ['Prendre davantage de responsabilités', 'both'], ['Développer mes projets', 'ent']] },
    { when: 'Long terme', steps: [['Évoluer dans la banque', 'bank'], ['Atteindre une indépendance financière durable', 'both'], ['Développer Scroll-up à l’international', 'ent']] }
  ],

  /* Les six études de cas, dans l'ordre d'affichage. */
  projects: [
    {
      id: 'scroll-up', name: 'Scroll-up', tagline: 'Moins scroller. Plus créer.',
      theme: { bg: '#5B2EE0', ink: '#FFF8EC', accent: '#FFD23F', soft: '#F3EEFF' },
      role: 'Fondateur', meta: ['Janvier 2026', 'Version bêta', 'Application mobile', 'Cible 15–35 ans'],
      cover: 'scroll_up/05-scroll-up-du-scroll-a-la-creation',
      teaser: 'Une application qui transforme l’envie de scroller en un moment consacré à ses passions.',
      figures: [
        { value: '5 · 15 · 30', unit: 'min', label: 'Des sessions courtes, choisies selon le temps disponible' },
        { value: '6', unit: 'univers', label: 'Dessin, piano, écriture, logique et énigmes, sport, français' },
        { value: 'Bêta', unit: '', label: 'Le produit est en test : il n’est pas encore commercialisé' }
      ],
      sections: [
        { h: 'Contexte', p: ['Face à la consommation passive de contenu sur les réseaux sociaux, j’ai imaginé une application qui propose une alternative constructive au défilement excessif. Elle transforme l’envie de scroller en un moment consacré à ses passions, plutôt que de simplement bloquer ou culpabiliser.'] },
        { h: 'Le concept', p: ['Des sessions de 5, 15 ou 30 minutes dans six univers : dessin, piano, écriture, logique et énigmes, sport, français. Minuton, la mascotte, accompagne la progression.'] },
        { h: 'Mes réalisations', list: ['Création du concept', 'Réflexion sur le modèle économique', 'Étude de marché, ciblage et positionnement', 'Analyse concurrentielle', 'Logo et mascotte', 'UX/UI', 'Développement assisté par IA', 'Tarification et prévisions', 'Préparation de la communication'] },
        { h: 'Mon enjeu actuel', p: ['Après avoir consacré une grande partie de mon travail à la conception et au développement, j’aborde la commercialisation. Concevoir un produit est une chose ; réussir à le faire connaître, convaincre ses futurs utilisateurs et construire un modèle économique viable en est une autre. Je travaille sur l’acquisition, le positionnement commercial et la préparation du lancement.'] },
        { h: 'Ambition', p: ['Faire de Scroll-up une application de référence à l’échelle internationale. Duolingo m’inspire par sa capacité à rendre l’apprentissage accessible et ludique : c’est l’envergure que je vise à terme. C’est un objectif, pas une comparaison de résultats.'] },
        { h: 'Bilan', p: ['Ce projet me permet de mettre en pratique mes connaissances et d’explorer de manière autonome le développement d’application, l’expérience utilisateur et l’identité de marque. Il traduit ma volonté de transformer une idée en projet concret.'] }
      ],
      skills: ['Entrepreneuriat', 'Gestion de projet', 'Marketing stratégique', 'IA', 'UX/UI', 'Analyse concurrentielle', 'Stratégie commerciale', 'Identité visuelle', 'Gestion financière'],
      galleryNote: 'Maquettes et supports de présentation : certains écrans sont des propositions de design, pas des fonctionnalités déjà disponibles dans la bêta. Les tarifs affichés sont des hypothèses. Les quatre diapositives de présentation ont été réalisées en binôme dans le cadre du BUT GACO.',
      gallery: [
        ['scroll_up/05-scroll-up-du-scroll-a-la-creation', 1122, 1402, 'Visuel « Je transforme le scroll en création » avec Minuton et un téléphone'],
        ['scroll_up/01-dessin-piano-ecriture-trois-ecrans-scroll-up', 1536, 1024, 'Trois écrans de l’app : dessin, piano, écriture'],
        ['scroll_up/03-mascotte-minuton-au-chronometre-dore', 1254, 1254, 'Minuton, la mascotte au chronomètre doré'],
        ['scroll_up/02-logo-scroll-up-ruban-ascendant-et-icone', 1536, 1024, 'Logo Scroll-up : ruban ascendant et icône'],
        ['scroll_up/07-scroll-up-sport-seance-et-apprentissage', 1536, 1024, 'Écrans sport : choix de séance et apprentissage'],
        ['scroll_up/08-scroll-up-trois-ecrans-pour-resoudre', 1536, 1024, 'Écrans logique et énigmes'],
        ['scroll_up/06-scroll-up-essayage-de-tenues-minuton', 1536, 1024, 'Proposition : essayage de tenues pour Minuton'],
        ['scroll_up/04-minuton-tinvite-a-tester-scroll-up', 1122, 1402, 'Post « Tu veux tester Scroll-up ? »'],
        ['scroll_up/09-scroll-up-01', 1920, 1080, 'Présentation en binôme (BUT GACO) : « J’ai envie de créer »'],
        ['scroll_up/10-scroll-up-04', 1920, 1080, 'Présentation en binôme (BUT GACO) : Scroll-up s’ouvre à la place de TikTok'],
        ['scroll_up/11-scroll-up-08', 1920, 1080, 'Présentation en binôme (BUT GACO) : hypothèse de modèle freemium'],
        ['scroll_up/12-scroll-up-11', 1920, 1080, 'Présentation en binôme (BUT GACO) : 1 minute créée = 1 minuton']
      ]
    },
    {
      id: 'kb-compagny', name: 'KB Compagny', tagline: 'Entreprendre pour devenir indépendant.',
      theme: { bg: '#2A2420', ink: '#F4EEE6', accent: '#C9A27E', soft: '#EFE8DF' },
      role: 'Fondateur et gérant', meta: ['Depuis mars 2026', 'Micro-entreprise', 'Achat-revente'],
      cover: 'kb_compagny/02-pantalon-rouge-raye-porte-coupe-droite',
      teaser: 'Une micro-entreprise d’achat-revente en mode et accessoires, gérée de la recherche du produit à l’expédition.',
      figures: [
        { value: '30 000', unit: '€', label: 'De chiffre d’affaires cumulé (déclaré)' },
        { value: '500+', unit: 'ventes', label: 'Ventes cumulées (déclaré)' },
        { value: '≈ 1 000', unit: '€ / mois', label: 'De bénéfice mensuel moyen (déclaré). Ce n’est pas le chiffre d’affaires.' }
      ],
      figuresNote: 'Chiffres déclarés, depuis la création en mars 2026.',
      sections: [
        { h: 'Contexte', p: ['J’ai créé KB Compagny pour développer mon indépendance financière pendant mes études, en privilégiant l’entrepreneuriat à un emploi étudiant traditionnel.'] },
        { h: 'Le modèle', p: ['De l’achat-revente, principalement en mode et accessoires. Je travaille avec des fournisseurs accessibles via différentes plateformes et je gère tout le processus, de la recherche des produits à leur vente au client final.'] },
        { h: 'Mes missions', list: ['Sourcing, sélection et achats', 'Gestion des stocks', 'Fixation des prix et des marges', 'Création des visuels et des annonces', 'Commercialisation et négociation', 'Relation client et expédition', 'Suivi et obligations administratives'] },
        { h: 'Mon enjeu actuel', p: ['Continuer à identifier des produits pertinents et adaptés aux besoins des clients, grâce à une veille commerciale, une analyse des tendances et une adaptation régulière de l’offre.'] },
        { h: 'Bilan', p: ['KB Compagny m’a permis de passer de la théorie à la pratique, de gérer des ressources financières et d’assumer les conséquences de mes décisions. J’ai appris que la réussite commerciale dépend autant de l’identification d’opportunités que de l’adaptation aux évolutions du marché.'] }
      ],
      skills: ['Gestion financière', 'Sourcing', 'Négociation', 'Analyse du marché', 'Relation client', 'Rentabilité', 'Autonomie', 'Gestion administrative'],
      galleryNote: 'Visuels d’annonces créés avec l’aide de l’IA : un travail de création commerciale, pas des photos documentaires.',
      gallery: [
        ['kb_compagny/02-pantalon-rouge-raye-porte-coupe-droite', 1122, 1402, 'Pantalon rouge rayé porté, coupe droite'],
        ['kb_compagny/03-pantalon-rouge-raye-pose-a-plat', 1122, 1402, 'Pantalon rouge rayé posé à plat'],
        ['kb_compagny/01-pantalon-noir-taille-haute-coupe-extra-large', 1122, 1402, 'Pantalon noir taille haute, coupe extra-large'],
        ['kb_compagny/04-pantalon-tailleur-taupe-en-vue-a-plat', 1122, 1402, 'Pantalon tailleur taupe, vue à plat'],
        ['kb_compagny/05-pantalon-taupe-ample-sur-mocassins', 1122, 1402, 'Pantalon taupe ample porté sur mocassins']
      ]
    },
    {
      id: 'etoile', name: 'Étoile 3×3', tagline: 'De l’initiative à l’organisation.',
      theme: { bg: '#1238D8', ink: '#FFFFFF', accent: '#FFD400', soft: '#E8EEFF' },
      role: 'Initiateur et co-organisateur', meta: ['Projet universitaire BUT GACO', '4 étudiants', '5 partenaires', 'Événement reporté'],
      cover: 'etoile/02-affiche-3x3-etoile',
      teaser: 'Un tournoi de basket 3×3 monté avec l’Étoile de Charleville-Mézières, de l’idée à la préparation opérationnelle.',
      figures: [
        { value: '4', unit: 'étudiants', label: 'Dans l’équipe d’organisation' },
        { value: '5', unit: 'partenaires', label: 'Mobilisés autour du tournoi' },
        { value: 'Reporté', unit: '', label: 'Faute d’inscriptions suffisantes à la date initiale' }
      ],
      sections: [
        { h: 'Contexte', p: ['J’ai pris l’initiative de proposer un tournoi de basket 3×3 en collaboration avec l’Étoile de Charleville-Mézières. Avec trois autres étudiants, j’ai participé à la construction du projet, de sa conception à la préparation opérationnelle.'] },
        { h: 'Objectifs', list: ['Créer un événement attractif', 'Fédérer le club, les étudiants et le public local', 'Mobiliser des partenaires', 'Déployer une communication multicanale'] },
        { h: 'Partenaires mobilisés', list: ['Flunch', 'Leroy Merlin', 'Jardiland', 'Étoile de Charleville', 'Grav’Ard’N (gravure sur bois, trophées et médailles)'] },
        { h: 'Mes contributions', p: ['Conception du projet, coordination, recherche de sponsors, échanges avec le club, stratégie de communication et direction artistique inspirée de la NBA. Supports : affiches, posts, carrousels, stories, écrans de l’IUT, panneaux municipaux et inscriptions par QR code.'] },
        { h: 'Difficulté et décision', p: ['Le calendrier des compétitions de basket limitait la disponibilité du public visé. Malgré les partenaires mobilisés et la communication, les inscriptions étaient insuffisantes : nous avons choisi de reporter l’événement.'] },
        { h: 'Bilan', p: ['Une idée ne suffit pas. Il faut analyser son environnement, comprendre les contraintes du public et anticiper les risques. Le report nous permet de tirer des enseignements sur le choix de la date, les inscriptions et le recrutement des participants.'] }
      ],
      skills: ['Leadership', 'Management de projet', 'Négociation', 'Communication multicanale', 'Travail en équipe', 'Gestion des risques', 'Décision collective'],
      galleryNote: 'Archives de la campagne initiale : la date du 13 décembre n’est plus d’actualité et les inscriptions ne sont pas ouvertes.',
      gallery: [
        ['etoile/02-affiche-3x3-etoile', 1055, 1491, 'Affiche du tournoi 3×3, panier et ballon'],
        ['etoile/04-tournoi-3x3-a-charleville-mezieres', 941, 1672, 'Story du tournoi 3×3 à Charleville-Mézières'],
        ['etoile/03-letoile-organise-son-tournoi-33-1', 1122, 1402, 'Post « L’Étoile organise son tournoi 3×3 »'],
        ['etoile/05-tournoi-de-basket-33-infos-cles', 1121, 1403, 'Carrousel : les infos clés du tournoi'],
        ['etoile/06-tournoi-de-basket-33-des-ardennes', 941, 1672, 'Story du tournoi 3×3 des Ardennes'],
        ['etoile/01-affiche-du-tournoi-de-basket-33', 1672, 941, 'Visuel paysage pour les écrans']
      ]
    },
    {
      id: 'affaire-classee', name: 'Affaire Classée ?', tagline: 'Divertir autrement. Faire réfléchir.',
      theme: { bg: '#121826', ink: '#F5F0E8', accent: '#E3262E', soft: '#F6E9E9' },
      role: 'Créateur et responsable éditorial', meta: ['Novembre 2026', 'TikTok', 'Projet personnel'],
      cover: 'affaire_classee/03-la-cantiniere-face-au-jugement-1',
      teaser: 'Des procès fictifs sur TikTok : les faits, l’accusation, la défense, puis c’est au public de juger.',
      figures: [
        { value: '2 900', unit: 'abonnés', label: 'En trois semaines (déclaré)' },
        { value: '879 056', unit: 'vues', label: 'Sur 27 vidéos mesurées, relevé du 2 décembre 2026' },
        { value: '29 %', unit: '', label: 'De l’objectif de 10 000 abonnés' }
      ],
      progress: { now: 2900, goal: 10000, label: 'Objectif : 10 000 abonnés pour envisager la monétisation, sous réserve des critères de la plateforme.' },
      sections: [
        { h: 'Contexte', p: ['Expérimenter les mécanismes de la viralité tout en proposant un contenu à dimension intellectuelle et participative. Je veux encourager les spectateurs à réfléchir, pas seulement à consommer.'] },
        { h: 'Le format', p: ['Des procès fictifs inspirés de problématiques de société : présentation des faits, reconstitution, fiche du prévenu, arguments de l’accusation et de la défense, puis invitation à voter. En vidéos courtes en motion design et en carrousels.'] },
        { h: 'Mes réalisations', list: ['Concept et stratégie éditoriale', 'Identité visuelle', 'Storytelling', 'Création audiovisuelle assistée par IA', 'Automatisation de la production', 'Analyse des performances', 'Expérimentation de formats'] },
        { h: 'Ce que disent les chiffres', p: ['Au 2 décembre 2026 : 879 056 vues et 83 900 mentions J’aime sur 27 vidéos mesurées, pour 31 vidéos publiées et 2 600 abonnés. Deux vidéos concentraient 72,3 % des vues mesurées : comprendre pourquoi une formule fonctionne, puis l’améliorer, c’est tout l’enjeu.', 'Plus d’un million de vues cumulées a été annoncé depuis (déclaré).'] },
        { h: 'Mon enjeu', p: ['Maintenir l’attention et renouveler le concept pour éviter la répétition.'] },
        { h: 'Ambition', p: ['Atteindre 10 000 abonnés pour envisager la monétisation, et développer le concept et son identité éditoriale. Affaire Classée est aussi un laboratoire marketing : ses enseignements serviront à l’acquisition de Scroll-up.'] }
      ],
      bars: { title: 'Concentration des vues mesurées', rows: [ ['Les 2 vidéos les plus vues', 72.3], ['Les 25 autres vidéos mesurées', 27.7] ], note: 'Relevé du 2 décembre 2026, 27 vidéos mesurées.' },
      skills: ['Stratégie éditoriale', 'Marketing digital', 'Storytelling', 'Motion design', 'IA', 'Automatisation', 'Analyse de données', 'Acquisition et fidélisation'],
      galleryNote: 'Procès fictifs. Les planches de logos sont des pistes graphiques, pas forcément la version finale.',
      gallery: [
        ['affaire_classee/03-la-cantiniere-face-au-jugement-1', 941, 1672, 'Couverture « Tu la condamnerais ? À toi de juger »'],
        ['affaire_classee/01-aide-ou-infraction', 941, 1672, 'Carrousel « Aide ou infraction ? »'],
        ['affaire_classee/07-registre-falsifie-3-800-pour-9-enfants', 941, 1672, 'Carrousel « 3 800 € pour 9 enfants : registre falsifié »'],
        ['affaire_classee/04-laffaire-commence-ici-dossier-classe', 941, 1672, 'Carrousel « L’affaire commence ici »'],
        ['affaire_classee/02-carrousel-judiciaire-affaire-classee', 1536, 1024, 'Vue d’ensemble d’un carrousel judiciaire en 8 slides'],
        ['affaire_classee/05-neuf-concepts-de-logos-autour-du-verdict', 1254, 1254, 'Neuf pistes de logo autour du verdict'],
        ['affaire_classee/06-planche-de-logos-affaires-classees-2', 1536, 1024, 'Planche de recherches de logos']
      ]
    },
    {
      id: 'lacoste', name: 'Lacoste RSE', tagline: 'Vers une élégance durable, et prouvée.',
      theme: { bg: '#0F4A33', ink: '#F4EFE4', accent: '#E9D9B5', soft: '#EFEADF' },
      role: 'Projet universitaire en groupe', meta: ['BUT GACO, 2e année', 'Novembre 2026', 'Groupe de 5', 'Dossier de 29 pages'],
      cover: 'lacoste/01-01-couverture',
      teaser: 'Une étude RSE indépendante : comment Lacoste peut-elle prouver ses engagements sans tomber dans le greenwashing ?',
      disclaimer: 'Projet universitaire indépendant et non officiel, réalisé à partir des publications de Lacoste. Aucun mandat de la marque. Les actions et indicateurs sont des propositions d’étudiants, pas des résultats de la marque.',
      figures: [
        { value: '14', unit: 'actions', label: 'Proposées et hiérarchisées par le groupe' },
        { value: '6', unit: 'mois', label: 'De plan de communication, pour 4 catégories de parties prenantes' },
        { value: '29', unit: 'pages', label: 'De dossier collectif' }
      ],
      sections: [
        { h: 'La problématique', p: ['Comment Lacoste peut-elle prouver ses engagements RSE et les communiquer sans tomber dans le greenwashing ?'] },
        { h: 'Travaux collectifs', list: ['Présentation et diagnostic de l’entreprise', 'Analyse des engagements sociaux, sociétaux, économiques et environnementaux', 'Comparaison des résultats annoncés aux objectifs', 'Cartographie des parties prenantes selon leur pouvoir et leur intérêt', '14 actions proposées et hiérarchisées', 'Plan de communication de six mois pour quatre catégories de parties prenantes', 'Budget, rétroplanning, indicateurs et tableau de bord', 'Analyse du cycle de vie d’un pull en laine'] },
        { h: 'Supports conçus en groupe', p: ['Charte fournisseur, fiche de suivi, rapport d’étape, page « Nos preuves », newsletter interne, affiche d’atelier, infographie, campagne de vitrine, carrousel « Derrière le croco », étiquette produit, kit manager.'] },
        { h: 'Enseignement', p: ['Distinguer les objectifs, les résultats annoncés et les preuves. Construire une communication responsable, adaptée à chacun de ses destinataires.'] }
      ],
      skills: ['Analyse stratégique', 'RSE', 'Esprit critique', 'Communication institutionnelle', 'Planification', 'Gestion budgétaire', 'Pilotage de la performance', 'Travail collectif'],
      galleryNote: 'Supports proposés dans le cadre d’un travail universitaire : non officiels. Les portraits sont des visuels de conception, pas des photos documentaires.',
      gallery: [
        ['lacoste/01-01-couverture', 1080, 1350, 'Carrousel « Derrière le croco » : D’où vient ton polo ?'],
        ['lacoste/02-02-tracabilite', 1080, 1350, 'Carrousel : la traçabilité des usines'],
        ['lacoste/03-03-audits-sociaux', 1080, 1350, 'Carrousel : ce qu’il reste à faire sur les audits sociaux'],
        ['lacoste/04-04-actions', 1080, 1350, 'Carrousel : les actions proposées'],
        ['lacoste/05-apercu-carrousel-lacoste', 1620, 1350, 'Aperçu du carrousel complet'],
        ['lacoste/17-reparation-de-polos-et-seconde-main', 1536, 1024, 'Visuel de conception : réparation de polos et seconde main'],
        ['lacoste/16-portrait-dune-couturiere-en-atelierecassistant-rogers', 1254, 1254, 'Visuel de conception : portrait d’une couturière en atelier'],
        ['lacoste/06-extrait-dossier-rse-page-07', 745, 1053, 'Extrait du dossier, page 7'],
        ['lacoste/07-extrait-dossier-rse-page-13', 745, 1053, 'Extrait du dossier, page 13 : pouvoir et influence des parties prenantes'],
        ['lacoste/08-extrait-dossier-rse-page-15', 745, 1053, 'Extrait du dossier, page 15'],
        ['lacoste/09-extrait-dossier-rse-page-17', 745, 1053, 'Extrait du dossier, page 17 : le plan pour chaque partie prenante'],
        ['lacoste/10-extrait-dossier-rse-page-18', 745, 1053, 'Extrait du dossier, page 18'],
        ['lacoste/11-extrait-dossier-rse-page-19', 745, 1053, 'Extrait du dossier, page 19'],
        ['lacoste/12-extrait-dossier-rse-page-20', 745, 1053, 'Extrait du dossier, page 20'],
        ['lacoste/13-extrait-dossier-rse-page-21', 745, 1053, 'Extrait du dossier, page 21 : rétroplanning'],
        ['lacoste/14-extrait-dossier-rse-page-23', 745, 1053, 'Extrait du dossier, page 23 : les outils de pilotage'],
        ['lacoste/15-extrait-dossier-rse-page-26', 745, 1053, 'Extrait du dossier, page 26']
      ]
    },
    {
      id: 'flunch', name: 'Flunch', tagline: 'Observer. Analyser. Innover.',
      theme: { bg: '#D7141A', ink: '#FFFFFF', accent: '#111111', soft: '#FDECEC' },
      role: 'Stagiaire', meta: ['Janvier – février 2026', 'Charleville-Mézières', 'RH et gestion financière'],
      cover: null,
      teaser: 'Un stage entre ressources humaines et analyse financière, et une initiative pour automatiser les plannings.',
      figures: [
        { value: '2', unit: 'mois', label: 'De stage, janvier et février 2026' },
        { value: '≈ 3', unit: 'h / semaine', label: 'Gain estimé de l’automatisation des plannings : une estimation, la solution n’a pas été déployée' }
      ],
      sections: [
        { h: 'Contexte', p: ['Découvrir le fonctionnement interne d’une entreprise et mettre en pratique mes connaissances en gestion.'] },
        { h: 'Mes missions', list: ['Participation à la gestion des plannings du personnel', 'Analyse du chiffre d’affaires, des marges et des bénéfices', 'Étude des performances économiques', 'Découverte de l’organisation du restaurant'] },
        { h: 'Mon initiative', p: ['J’ai travaillé sur une solution d’automatisation des plannings RH, pour simplifier leur gestion et limiter les interventions manuelles. Le gain potentiel est estimé à 3 heures par semaine ; la solution n’a pas été déployée.'] },
        { h: 'Bilan', p: ['J’ai confronté mes connaissances au fonctionnement réel d’une entreprise. L’analyse des indicateurs financiers a renforcé ma compréhension du pilotage économique ; les missions RH m’ont sensibilisé à l’organisation du travail. L’automatisation traduit ma volonté d’identifier des axes d’amélioration et de prendre des initiatives.'] }
      ],
      process: {
        title: 'L’idée d’automatisation, en schéma',
        note: 'Illustration du principe, sans données réelles de salariés ni du restaurant.',
        before: ['Recueillir les disponibilités', 'Construire le planning à la main', 'Corriger chaque changement', 'Diffuser le planning'],
        after: ['Disponibilités saisies une fois', 'Proposition de planning générée', 'Ajustements validés par le responsable', 'Diffusion automatique']
      },
      skills: ['Analyse financière', 'Rentabilité', 'Ressources humaines', 'Excel', 'Automatisation', 'IA', 'Rigueur', 'Force de proposition'],
      gallery: []
    }
  ]
};
