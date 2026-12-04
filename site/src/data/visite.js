// Visite guidée « De 2006 à 2046 en 45 minutes » — données sources du contrôle Data Detective.
// Trois anomalies à démasquer : B-1012 saisi deux fois (double clic au guichet), B-1007 annulé mais toujours compté,
// et une ligne sans numéro de billet (saisie interrompue).
export const CAPACITE = 30
export const CRENEAU = 'Aujourd’hui, 15 h 00'

export const RESERVATIONS = [
  { billet: 'B-1001', nom: 'Inès M.', heure: '09:02' },
  { billet: 'B-1002', nom: 'Hugo L.', heure: '09:15' },
  { billet: 'B-1003', nom: 'Awa D.', heure: '09:31' },
  { billet: 'B-1004', nom: 'Lucas P.', heure: '09:48' },
  { billet: 'B-1005', nom: 'Chloé R.', heure: '10:03' },
  { billet: 'B-1006', nom: 'Yanis B.', heure: '10:20' },
  { billet: 'B-1007', nom: 'Léa T.', heure: '10:44', statut: 'annulée' },
  { billet: 'B-1008', nom: 'Nathan G.', heure: '11:05' },
  { billet: 'B-1009', nom: 'Sofia K.', heure: '11:27' },
  { billet: 'B-1010', nom: 'Malo F.', heure: '11:52' },
  { billet: 'B-1011', nom: 'Jade C.', heure: '12:10' },
  { billet: 'B-1012', nom: 'Rayan H.', heure: '12:34' },
  { billet: 'B-1012', nom: 'Rayan H.', heure: '12:34' },
  { billet: 'B-1013', nom: 'Emma V.', heure: '13:01' },
  { billet: 'B-1014', nom: 'Adam N.', heure: '13:22' },
  { billet: '', nom: 'Lina S.', heure: '13:40' },
  { billet: 'B-1016', nom: 'Tom A.', heure: '13:58' },
  { billet: 'B-1017', nom: 'Zoé E.', heure: '14:12' }
]
