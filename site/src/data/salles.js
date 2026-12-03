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
        annee: 2012,
        titre: 'Les ciseaux génétiques CRISPR-Cas9',
        picto: 'crispr',
        lieu: 'Umeå, Berkeley',
        texte: 'Emmanuelle Charpentier et Jennifer Doudna décrivent un outil capable de couper l’ADN avec précision. Prix Nobel de chimie 2020.'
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
        annee: 2015,
        titre: 'Let’s Encrypt : le chiffrement pour tous',
        picto: 'chiffrement',
        lieu: 'San Francisco',
        texte: 'Des certificats HTTPS gratuits et automatiques : en quelques années, la majorité du web devient chiffrée.'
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
        annee: 2015,
        titre: 'Les ondes gravitationnelles',
        picto: 'ondes',
        lieu: 'LIGO, États-Unis',
        texte: 'La fusion de deux trous noirs fait vibrer l’espace-temps, et nous l’entendons enfin, un siècle après la prédiction d’Einstein.'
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
