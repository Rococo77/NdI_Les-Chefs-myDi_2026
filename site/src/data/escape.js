// Mission « Le Grand Patch de 2034 » : cinq verrous, un par catégorie de cybersécurité.
// Les réponses ne sont stockées que sous forme d'empreinte (anti-spoil) ; le verrou Pwn se juge sur son effet.
export const ENIGMES = [
  {
    id: 'forensics',
    categorie: 'Forensique réseau',
    titre: 'La nuit du 3 au 4 décembre 2034',
    consigne: 'Voici le journal du serveur du musée. Une adresse IP a forcé l’accès après plusieurs échecs. Laquelle ?',
    indices: [
      'Ne regarde que les lignes LOGIN.',
      'Une même adresse enchaîne trois FAIL, puis un OK, en pleine nuit.',
      'C’est l’adresse qui publie ensuite sur /vitrines/patch.'
    ],
    lecon: 'Limiter les tentatives de connexion et donner l’alerte après plusieurs échecs.',
    empreinte: 'c7963c31'
  },
  {
    id: 'web',
    categorie: 'Sécurité Web',
    titre: 'Le cartel bavard',
    consigne: 'L’intrus a trouvé le mot de passe administrateur dans le code HTML du cartel de la vitrine, pas dans son texte. Fais comme lui : inspecte le cartel.',
    indices: [
      'Le texte affiché n’est pas tout : le code HTML d’une page est lisible par tout visiteur.',
      'Clic droit sur le cartel de la vitrine, puis « Inspecter ».',
      'Cherche un attribut qui commence par « data- » sur ce cartel.'
    ],
    lecon: 'Ne jamais envoyer de secret au navigateur : tout ce qu’il reçoit peut être lu.',
    empreinte: 'e1201098'
  },
  {
    id: 'crypto',
    categorie: 'Cryptographie',
    titre: 'Le message de l’ingénieure',
    consigne: 'Collée sous la vitrine, une note de l’ingénieure de 2034 : « RlJVVUxKSFU= ». Elle l’a codée deux fois. Quel verbe a-t-elle écrit ?',
    indices: [
      'Le « = » final trahit un encodage Base64 : ce n’est pas un chiffrement.',
      'Dans la console du navigateur : atob("RlJVVUxKSFU=").',
      'Reste un chiffre de César : recule chaque lettre de 3 crans (F → C, R → O…).'
    ],
    lecon: 'Base64 n’est pas un chiffrement, César non plus : utiliser un algorithme éprouvé (AES, TLS).',
    empreinte: 'a5cbf6cc'
  },
  {
    id: 'reverse',
    categorie: 'Reverse engineering',
    titre: 'Le programme du verrou',
    consigne: 'Voici le programme récupéré dans la serrure électronique. Quel code fait renvoyer « true » à la fonction ?',
    indices: [
      '« ^ » est un OU exclusif : appliqué deux fois avec 7, il rend le nombre de départ.',
      '119 ^ 7 = 112, et 112 est le code de la lettre « p ».',
      'Dans la console : String.fromCharCode(...[119, 102, 115, 100, 111].map(n => n ^ 7)).'
    ],
    lecon: 'Une vérification faite chez le visiteur se lit et se contourne : vérifier côté serveur.',
    empreinte: 'f9100aa9'
  },
  {
    id: 'pwn',
    categorie: 'Pwn',
    titre: 'Le lecteur de badge',
    consigne: 'Dernier verrou : le lecteur copie ton nom dans 8 cases, juste avant les 8 cases de ton rôle, sans vérifier la longueur. Fais-toi passer pour « admin ».',
    indices: [
      'Ce qui dépasse des 8 premières cases déborde sur le rôle.',
      'Comme en C, le lecteur ajoute une case de fin (␀) après ton texte : 8 lettres pile effacent le rôle.',
      'Forme gagnante : 8 caractères quelconques, puis « admin » en minuscules.'
    ],
    lecon: 'Toujours contrôler la longueur des données copiées, ou choisir un langage qui le fait.'
  }
]

export const JOURNAL = `2034-12-03 22:41:07  198.51.100.7    LOGIN conservateur   OK
2034-12-04 01:12:55  192.0.2.18      GET   /salles/espace     200
2034-12-04 03:13:58  203.0.113.42    LOGIN admin          FAIL
2034-12-04 03:14:02  203.0.113.42    LOGIN admin          FAIL
2034-12-04 03:14:05  203.0.113.42    LOGIN admin          FAIL
2034-12-04 03:14:09  203.0.113.42    LOGIN admin          OK
2034-12-04 03:14:15  203.0.113.42    POST  /vitrines/patch  201
2034-12-04 07:58:30  198.51.100.7    LOGIN conservateur   OK`

export const PROGRAMME = `// Serrure n° 4 : programme extrait de la carte électronique
function verrou (code) {
  const octets = [...code].map(c => c.charCodeAt(0) ^ 7)
  return octets.join(',') === '119,102,115,100,111'
}`
