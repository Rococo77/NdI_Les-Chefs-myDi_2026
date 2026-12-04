// Collections du musée. futur: true = souvenir rapporté de 2026-2046 (fiction).
// Les faits 2006-2026 sont réels ; les fiches futures sont imaginées par l'équipe.
export const SALLES = [
  {
    id: 'sante',
    embleme: 'crispr',
    nom: 'Salle Vivant & Santé',
    accroche: 'Soigner mieux, plus tôt, pour tout le monde.',
    oeuvres: [
      {
        annee: 2006,
        titre: 'Le vaccin contre les papillomavirus',
        picto: 'hpv',
        lieu: 'États-Unis, Europe',
        texte: 'Un vaccin protège contre les virus responsables de la plupart des cancers du col de l’utérus. Là où il est généralisé, ces cancers reculent nettement.'
      },
      {
        annee: 2012,
        titre: 'Les ciseaux génétiques CRISPR-Cas9',
        picto: 'crispr',
        lieu: 'Umeå, Berkeley',
        texte: 'Emmanuelle Charpentier et Jennifer Doudna décrivent un outil capable de couper l’ADN avec précision. Prix Nobel de chimie 2020.'
      },
      {
        annee: 2013,
        titre: 'Le cœur artificiel autonome',
        picto: 'coeur',
        lieu: 'Paris',
        texte: 'À l’hôpital européen Georges-Pompidou, une équipe implante un cœur artificiel complet, conçu pour battre seul pendant des années.'
      },
      {
        annee: 2020,
        titre: 'AlphaFold et le repliement des protéines',
        picto: 'alphafold',
        lieu: 'Londres',
        texte: 'Une IA prédit la forme 3D des protéines avec une précision proche de l’expérience, un problème ouvert depuis 50 ans.'
      },
      {
        annee: 2020,
        titre: 'Les vaccins à ARN messager',
        picto: 'arn',
        lieu: 'Monde entier',
        texte: 'Développés en moins d’un an face à la pandémie de COVID-19, ils ouvrent la voie à des vaccins conçus en quelques semaines.',
        plaque: 'Première injection humaine : 14 mars 2031.'
      },
      {
        annee: 2021,
        titre: 'Un premier vaccin contre le paludisme',
        picto: 'rtss',
        lieu: 'Organisation mondiale de la santé',
        texte: 'Après trente ans de recherche, l’OMS recommande un vaccin contre le paludisme pour les jeunes enfants d’Afrique subsaharienne.'
      },
      {
        annee: 2033,
        futur: true,
        titre: 'Le pansement qui écoute',
        picto: 'pansement',
        lieu: 'Dakar',
        texte: 'À Dakar, j’ai vu une grand-mère sourire à son pansement. Il venait de vibrer : la plaie cicatrisait bien, et le message était déjà parti chez l’infirmière, par simple SMS.'
      },
      {
        annee: 2041,
        futur: true,
        titre: 'La fin du paludisme',
        picto: 'paludisme',
        lieu: 'Organisation mondiale de la santé',
        texte: 'Dans les archives de 2046, le mot « paludisme » porte une petite étiquette : maladie éteinte en 2041. Une enfant m’a demandé ce que c’était. Je n’ai pas su quoi répondre.'
      }
    ]
  },
  {
    id: 'planete',
    embleme: 'solaire',
    nom: 'Salle Planète & Énergie',
    accroche: 'Vivre bien sans épuiser la seule planète disponible.',
    oeuvres: [
      {
        annee: 2015,
        titre: 'L’Accord de Paris',
        picto: 'paris',
        lieu: 'Le Bourget',
        texte: 'Pour la première fois, presque tous les pays du monde s’engagent à limiter le réchauffement bien en dessous de 2 °C.'
      },
      {
        annee: 2016,
        titre: 'L’amendement de Kigali',
        picto: 'kigali',
        lieu: 'Kigali',
        texte: 'Les pays s’engagent à réduire les gaz des frigos et climatiseurs, qui réchauffent la planète. Jusqu’à un demi-degré évité d’ici 2100.'
      },
      {
        annee: 2020,
        titre: 'Le solaire, électricité la moins chère de l’histoire',
        picto: 'solaire',
        lieu: 'Agence internationale de l’énergie',
        texte: 'Dans les meilleurs sites, produire un kilowattheure solaire coûte moins cher que toute autre source jamais construite.'
      },
      {
        annee: 2022,
        titre: 'L’ignition de la fusion',
        picto: 'fusion',
        lieu: 'Livermore',
        texte: 'Une expérience de fusion produit plus d’énergie que celle apportée par les lasers à la cible. Une première.'
      },
      {
        annee: 2022,
        titre: 'Protéger 30 % de la planète',
        picto: 'kunming',
        lieu: 'Montréal',
        texte: 'L’accord de Kunming-Montréal fixe un cap commun : 30 % des terres et des océans protégés d’ici 2030 pour enrayer la perte du vivant.'
      },
      {
        annee: 2023,
        titre: 'Le traité de la haute mer',
        picto: 'hautemer',
        lieu: 'Nations unies',
        texte: 'Les deux tiers de l’océan n’appartenaient à personne. Un traité permet enfin d’y créer des aires marines protégées.'
      },
      {
        annee: 2036,
        futur: true,
        titre: 'Les villes éponges',
        picto: 'eponge',
        lieu: 'Rotterdam, Lyon, Chennai',
        texte: 'Un orage énorme sur Lyon, et pas une rue inondée : les toits verts, les parcs creusés et les pavés poreux ont tout bu. Le lendemain, il faisait 4 °C de moins qu’avant.'
      },
      {
        annee: 2044,
        futur: true,
        titre: 'La couche d’ozone réparée',
        picto: 'ozone',
        lieu: 'Atmosphère terrestre',
        texte: 'Le jour où le trou au-dessus de l’Antarctique s’est refermé, les gens ont applaudi dans la rue. Une erreur mondiale, réparée par un accord mondial.'
      }
    ]
  },
  {
    id: 'numerique',
    embleme: 'chiffrement',
    nom: 'Salle Numérique & Société',
    accroche: 'Des outils qui relient, protègent et se réparent.',
    oeuvres: [
      {
        annee: 2007,
        titre: 'La première Nuit de l’Info',
        picto: 'nuit',
        lieu: 'France',
        texte: 'Des étudiantes et étudiants codent une nuit entière pour une cause. Vingt éditions plus tard, ils sont des milliers.'
      },
      {
        annee: 2007,
        titre: 'Le smartphone tactile grand public',
        picto: 'smartphone',
        lieu: 'Monde entier',
        texte: 'Internet tient dans la poche. Dix ans plus tard, la majorité de l’humanité y a accès.'
      },
      {
        annee: 2012,
        titre: 'Raspberry Pi, l’ordinateur à 35 dollars',
        picto: 'raspberry',
        lieu: 'Cambridge',
        texte: 'Un ordinateur complet de la taille d’une carte bancaire, pensé pour apprendre à programmer. Des millions d’élèves s’y mettent.'
      },
      {
        annee: 2015,
        titre: 'Let’s Encrypt : le chiffrement pour tous',
        picto: 'chiffrement',
        lieu: 'San Francisco',
        texte: 'Des certificats HTTPS gratuits et automatiques : en quelques années, la majorité du web devient chiffrée.'
      },
      {
        annee: 2016,
        titre: 'Un web public accessible à tous',
        picto: 'accessibilite',
        lieu: 'Union européenne',
        texte: 'Une directive européenne impose que les sites et applications des services publics soient utilisables par les personnes handicapées.'
      },
      {
        annee: 2018,
        titre: 'Le RGPD protège nos données',
        picto: 'rgpd',
        lieu: 'Union européenne',
        texte: 'Le règlement général sur la protection des données donne à chacun le droit de savoir, corriger et effacer ce que l’on sait de lui.'
      },
      {
        annee: 2034,
        futur: true,
        titre: 'Le Grand Patch',
        picto: 'patch',
        lieu: 'Réseau mondial',
        texte: 'En une nuit, 40 pays ont corrigé ensemble une faille cachée dans des milliards d’objets. On appelle encore ça « la Nuit du Grand Patch ». La vitrine est verrouillée : à toi de l’ouvrir.'
      },
      {
        annee: 2040,
        futur: true,
        titre: 'Le droit universel à la réparation logicielle',
        picto: 'reparation',
        lieu: 'Nations unies',
        texte: 'Mon téléphone de 2046 a quinze ans et reçoit encore ses mises à jour : c’est la loi depuis 2040. Les tiroirs à vieux téléphones ont disparu.'
      }
    ]
  },
  {
    id: 'espace',
    embleme: 'curiosity',
    nom: 'Salle Espace',
    accroche: 'Regarder plus loin pour mieux comprendre ici.',
    oeuvres: [
      {
        annee: 2012,
        titre: 'Curiosity se pose sur Mars',
        picto: 'curiosity',
        lieu: 'Cratère Gale',
        texte: 'Un rover d’une tonne descend suspendu à une grue volante. Il roule encore des années plus tard.'
      },
      {
        annee: 2014,
        titre: 'Philae se pose sur une comète',
        picto: 'philae',
        lieu: 'Comète 67P',
        texte: 'Après dix ans de voyage à bord de Rosetta, un petit robot européen se pose sur un noyau de comète, une première dans l’histoire.'
      },
      {
        annee: 2015,
        titre: 'Les ondes gravitationnelles',
        picto: 'ondes',
        lieu: 'LIGO, États-Unis',
        texte: 'La fusion de deux trous noirs fait vibrer l’espace-temps, et nous l’entendons enfin, un siècle après la prédiction d’Einstein.'
      },
      {
        annee: 2015,
        titre: 'La fusée qui revient se poser',
        picto: 'reutilisable',
        lieu: 'Cap Canaveral',
        texte: 'Le premier étage d’une fusée orbitale revient se poser debout après son vol. Les lanceurs réutilisables font baisser le prix de l’espace.'
      },
      {
        annee: 2019,
        titre: 'La première image d’un trou noir',
        picto: 'trounoir',
        lieu: 'Event Horizon Telescope',
        texte: 'Huit radiotélescopes reliés à travers le monde photographient l’ombre du trou noir géant de la galaxie M87.'
      },
      {
        annee: 2022,
        titre: 'Les premières images de James Webb',
        lieu: 'Point de Lagrange L2',
        texte: 'Son miroir de 6,5 m, formé de 18 segments hexagonaux dorés, révèle des galaxies nées peu après le Big Bang.',
        illu: 'webb'
      },
      {
        annee: 2039,
        futur: true,
        titre: 'Premiers pas humains sur Mars',
        picto: 'mars',
        lieu: 'Arcadia Planitia',
        texte: 'J’ai vu les images en direct, sur un écran géant : six personnes de six pays posent le pied sur Mars après sept mois de voyage. Tout le monde pleurait.',
        plaque: 'Photographie de l’atterrissage — crédit : archives 1969.'
      },
      {
        annee: 2045,
        futur: true,
        titre: 'Le village lunaire',
        picto: 'lune',
        lieu: 'Pôle Sud de la Lune',
        texte: 'Au pôle Sud de la Lune, les maisons sont imprimées avec la poussière du sol. Une chercheuse m’a dit qu’on y regarde la Terre se lever, chaque matin.'
      }
    ]
  }
]

export const salleParId = id => SALLES.find(s => s.id === id)

// Toutes les œuvres à plat, avec leur salle et un identifiant d'ancre : catalogue, carnet, exposition du jour.
export const OEUVRES = SALLES.flatMap(salle => salle.oeuvres.map(o => ({ ...o, id: o.picto ?? o.illu, salle })))
