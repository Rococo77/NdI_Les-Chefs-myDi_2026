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
        texte: 'Un pansement biodégradable mesure la cicatrisation et prévient l’infirmière par SMS, même sans smartphone.'
      },
      {
        annee: 2041,
        futur: true,
        titre: 'La fin du paludisme',
        picto: 'paludisme',
        lieu: 'Organisation mondiale de la santé',
        texte: 'Après trente ans d’efforts, les derniers foyers sont éteints. Le moustique n’est plus un tueur.'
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
        texte: 'Toits, parcs et rues absorbent les pluies extrêmes et rafraîchissent l’été de 4 °C.'
      },
      {
        annee: 2044,
        futur: true,
        titre: 'La couche d’ozone réparée',
        picto: 'ozone',
        lieu: 'Atmosphère terrestre',
        texte: 'Le trou au-dessus de l’Antarctique se referme : la preuve qu’un accord mondial peut réparer une erreur mondiale.'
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
        texte: 'En une nuit, une coopération de 40 pays corrige une faille critique présente dans des milliards d’objets. La vitrine est verrouillée : à vous de l’ouvrir.'
      },
      {
        annee: 2040,
        futur: true,
        titre: 'Le droit universel à la réparation logicielle',
        picto: 'reparation',
        lieu: 'Nations unies',
        texte: 'Tout appareil vendu doit recevoir des mises à jour pendant 15 ans. Les tiroirs à vieux téléphones se vident.'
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
        texte: 'Un équipage international de six personnes pose le pied sur Mars après sept mois de voyage.',
        plaque: 'Photographie de l’atterrissage — crédit : archives 1969.'
      },
      {
        annee: 2045,
        futur: true,
        titre: 'Le village lunaire',
        picto: 'lune',
        lieu: 'Pôle Sud de la Lune',
        texte: 'Des habitats imprimés en régolithe accueillent chercheuses et chercheurs de toutes nationalités.'
      }
    ]
  }
]

export const salleParId = id => SALLES.find(s => s.id === id)

// Toutes les œuvres à plat, avec leur salle et un identifiant d'ancre : catalogue, carnet, exposition du jour.
export const OEUVRES = SALLES.flatMap(salle => salle.oeuvres.map(o => ({ ...o, id: o.picto ?? o.illu, salle })))
