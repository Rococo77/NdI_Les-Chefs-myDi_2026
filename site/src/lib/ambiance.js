// Musique d'ambiance de la visite 3D, générée en direct (Web Audio) : aucun fichier à télécharger.
// Nappes d'accords lents + tintements de verre épars, comme un hall de musée. Coupée par défaut :
// elle ne démarre que sur un clic du visiteur (RGAA 4.10) et se met en veille quand l'onglet est caché.

// Une couleur par lieu : atrium puis les quatre salles (fondamentale en Hz, accords en demi-tons).
const TONALITES = [
  { base: 130.81, accords: [[0, 7, 11, 16], [9, 16, 19, 24], [5, 12, 16, 21], [7, 14, 17, 23]] }, // atrium : do
  { base: 146.83, accords: [[0, 7, 14, 16], [5, 12, 16, 21], [9, 16, 21, 24], [7, 14, 19, 23]] }, // santé : ré
  { base: 110.0, accords: [[0, 7, 12, 15], [8, 15, 19, 24], [3, 10, 15, 19], [10, 17, 22, 26]] }, // planète : la mineur
  { base: 123.47, accords: [[0, 7, 11, 14], [4, 11, 16, 19], [9, 16, 19, 23], [5, 12, 16, 21]] }, // numérique : si
  { base: 98.0, accords: [[0, 7, 14, 19], [5, 12, 19, 24], [3, 10, 17, 22], [7, 14, 21, 26]] } // espace : sol, quintes ouvertes
]
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16]
const DUREE_ACCORD = 9 // secondes
const freq = (base, demiTons) => base * 2 ** (demiTons / 12)

export function creerAmbiance () {
  let ctx = null
  let sortie = null
  let lieu = 0
  let indice = 0
  let minuteurs = []

  function construire () {
    ctx = new AudioContext()
    sortie = ctx.createGain()
    sortie.gain.value = 0
    const filtre = ctx.createBiquadFilter()
    filtre.type = 'lowpass'
    filtre.frequency.value = 1800
    // Écho doux en boucle : donne l'acoustique d'une grande salle sans fichier de réverbération.
    const echo = ctx.createDelay(1)
    echo.delayTime.value = 0.38
    const retour = ctx.createGain()
    retour.gain.value = 0.42
    sortie.connect(filtre).connect(ctx.destination)
    filtre.connect(echo).connect(retour).connect(echo)
    retour.connect(ctx.destination)
  }

  function note (f, debut, duree, volume, type = 'sine') {
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    osc.type = type
    osc.frequency.value = f
    osc.detune.value = (Math.random() - 0.5) * 8
    env.gain.setValueAtTime(0, debut)
    env.gain.linearRampToValueAtTime(volume, debut + Math.min(3, duree / 3))
    env.gain.setTargetAtTime(0, debut + duree * 0.7, duree / 6)
    osc.connect(env).connect(sortie)
    osc.start(debut)
    osc.stop(debut + duree + 2)
  }

  function accord () {
    const { base, accords } = TONALITES[lieu]
    const t = ctx.currentTime
    accords[indice++ % accords.length].forEach((d, k) => note(freq(base, d), t, DUREE_ACCORD + 3, k ? 0.05 : 0.07, k ? 'sine' : 'triangle'))
    minuteurs.push(setTimeout(accord, DUREE_ACCORD * 1000))
  }

  function tintement () {
    const { base } = TONALITES[lieu]
    note(freq(base * 4, PENTA[Math.floor(Math.random() * PENTA.length)]), ctx.currentTime, 4, 0.025)
    minuteurs.push(setTimeout(tintement, 3000 + Math.random() * 5000))
  }

  const veille = () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume() }

  return {
    demarrer () {
      if (!ctx) construire()
      ctx.resume()
      sortie.gain.setTargetAtTime(0.5, ctx.currentTime, 1.5)
      if (!minuteurs.length) { accord(); minuteurs.push(setTimeout(tintement, 2000)) }
      document.addEventListener('visibilitychange', veille)
    },
    arreter () {
      if (!ctx) return
      sortie.gain.setTargetAtTime(0, ctx.currentTime, 0.4)
      minuteurs.forEach(clearTimeout)
      minuteurs = []
      document.removeEventListener('visibilitychange', veille)
    },
    /** 0 = atrium, 1 à 4 = salles : la tonalité change au prochain accord. */
    lieu (i) { lieu = Math.max(0, Math.min(TONALITES.length - 1, i)) },
    detruire () {
      this.arreter()
      ctx?.close()
      ctx = null
    }
  }
}
