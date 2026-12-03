// Mission « Le Grand Patch de 2034 » — 3 énigmes. Les réponses ne sont stockées que sous forme d'empreinte.
export const ENIGMES = [
  {
    id: 'crypto',
    categorie: 'Cryptographie',
    titre: 'Le message de l’ingénieure',
    consigne: 'Sur la vitrine, une note manuscrite : « FRUULJHU ». L’ingénieure aimait Jules César et décalait chaque lettre de 3 crans. Quel verbe a-t-elle écrit ?',
    indice: 'Recule chaque lettre de 3 dans l’alphabet : F → C, R → O…',
    empreinte: 'a5cbf6cc'
  },
  {
    id: 'web',
    categorie: 'Sécurité Web',
    titre: 'Le cartel truqué',
    consigne: 'Le cartel de la vitrine cache un mot de passe dans son code HTML, pas dans son texte. Inspecte-le (clic droit → Inspecter) et trouve l’attribut suspect.',
    indice: 'Cherche un attribut qui commence par « data- » sur le cartel de la vitrine.',
    empreinte: 'e1201098'
  },
  {
    id: 'forensics',
    categorie: 'Forensique',
    titre: 'La nuit du 3 au 4 décembre 2034',
    consigne: 'Voici le journal du serveur du musée. Une adresse IP a forcé l’accès après plusieurs échecs. Laquelle ?',
    indice: 'Repère l’adresse qui enchaîne les « FAIL » puis obtient un « OK » en pleine nuit.',
    empreinte: 'c7963c31'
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
