// Musée en 3D (three.js) : un atrium central et quatre salles ouvertes sur ses quatre côtés.
// Marche libre (clavier, souris, tactile) avec collisions, ou visite guidée : la caméra glisse d'œuvre en œuvre par les portes.
// Chargé uniquement sur /immersion. Rendu à la demande quand rien ne bouge, définition adaptée à l'écran, pause hors écran.
import {
  ACESFilmicToneMapping, AdditiveBlending, BoxGeometry, Frustum, Matrix4, BufferGeometry, CanvasTexture, CircleGeometry, Color,
  CylinderGeometry, Float32BufferAttribute, Fog, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  PerspectiveCamera, PlaneGeometry, PointLight, Points, PointsMaterial, Raycaster, Scene, SphereGeometry, SpotLight,
  SRGBColorSpace, TorusGeometry, Vector2, Vector3, WebGLRenderer
} from 'three'
import { PICTOS, WEBB } from '../data/pictos.js'
import { PLAQUES_3D, PLAQUES_INSTABLES } from './enquete.js'

const ATRIUM = 12 // atrium carré de 12 m, plus haut que les salles
const H_ATRIUM = 5.6
const LARGEUR = 10 // salles de 10 × 10 m
const PROFONDEUR = 10
const HAUTEUR = 4.2
const EP = 0.3 // épaisseur des murs
const PORTE_L = 2.4
const PORTE_H = 3
const YEUX = 1.65
const RECUL = 3.4 // distance de l'œil à l'œuvre
const SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif'
const TEINTES = { sante: '#d9a27f', planete: '#94bf8c', numerique: '#86a3d4', espace: '#a493cc' }
// Directions des salles autour de l'atrium, dans le sens de la visite : ouest, nord, est, sud.
const ORIENTATIONS = [Math.PI / 2, 0, -Math.PI / 2, Math.PI]
const angle = a => Math.atan2(Math.sin(a), Math.cos(a))

// Netteté des textures dessinées : `finesse` multiplie la définition des canvas (les dessins gardent leurs
// coordonnées logiques), `anisotropie` garde les tableaux nets vus de biais. Réglées par creerMusee selon la machine.
let finesse = 1
let anisotropie = 4
function toile (l, h, dessiner) {
  const c = document.createElement('canvas')
  c.width = Math.round(l * finesse); c.height = Math.round(h * finesse)
  const g = c.getContext('2d')
  g.scale(c.width / l, c.height / h)
  dessiner(g, l, h)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = anisotropie
  return t
}

// Les faces d'un cylindre ont leurs UV tournées d'un quart de tour : on redresse la gravure.
function redresser (t) {
  t.center.set(0.5, 0.5)
  t.rotation = Math.PI / 2
  return t
}

// Gravure au trait centrée en (cx, cy), en relief (reflet + ombre). Webb : miroir doré plein.
function graver (g, oeuvre, cx, cy, taille, couleur, reflet = 'rgba(255,255,255,.9)') {
  g.save()
  const webb = oeuvre === 'webb'
  const echelle = webb ? taille / 100 : taille / 64
  g.translate(cx, cy); g.scale(echelle, echelle)
  g.translate(webb ? -60 : -32, webb ? -50 : -32)
  const chemin = new Path2D(webb ? WEBB : PICTOS[oeuvre])
  g.lineCap = 'round'; g.lineJoin = 'round'
  if (webb) {
    g.fillStyle = '#c9a227'; g.strokeStyle = '#7a5f0e'; g.lineWidth = 1
    g.fill(chemin); g.stroke(chemin)
  } else {
    g.lineWidth = 2.4
    g.strokeStyle = reflet; g.translate(-0.5, -0.5); g.stroke(chemin)
    g.strokeStyle = 'rgba(40,32,20,.4)'; g.translate(1.2, 1.2); g.stroke(chemin)
    g.strokeStyle = couleur; g.translate(-0.7, -0.7); g.stroke(chemin)
  }
  g.restore()
}

// Face du médaillon (emblème de salle) : argile claire, gravure en relief, comme sur le site.
function texteMedaillon (oeuvre, couleur) {
  return toile(512, 512, (g, l) => {
    const fond = g.createRadialGradient(l * 0.38, l * 0.32, 20, l / 2, l / 2, l / 2)
    fond.addColorStop(0, '#fffdf7'); fond.addColorStop(1, '#d9d1c0')
    g.fillStyle = fond; g.fillRect(0, 0, l, l)
    graver(g, oeuvre, l / 2, l / 2, l * 0.6, couleur)
  })
}

// Tableau d'une œuvre : ciel dégradé aux couleurs de la salle, hachures de gravure, astre,
// gravure en grand et lieu en bas. Souvenirs du futur : bleu mémoire et pointillés qui s'effacent.
function texteTableau (o, teinte) {
  return toile(640, 800, (g, l, h) => {
    const base = new Color(o.futur ? '#2f7a8c' : teinte)
    const hex = c => `#${c.getHexString()}`
    const fond = g.createLinearGradient(0, 0, 0, h)
    fond.addColorStop(0, hex(base.clone().lerp(new Color('#fff6e4'), 0.35)))
    fond.addColorStop(0.55, hex(base.clone().multiplyScalar(0.85)))
    fond.addColorStop(1, hex(base.clone().multiplyScalar(0.32)))
    g.fillStyle = fond; g.fillRect(0, 0, l, h)
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2
    for (let x = -h; x < l; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke() }
    const cx = l / 2
    const cy = h * 0.42
    const astre = g.createRadialGradient(cx, cy, 8, cx, cy, l * 0.46)
    astre.addColorStop(0, 'rgba(255,250,232,.8)'); astre.addColorStop(0.55, 'rgba(255,250,232,.3)'); astre.addColorStop(1, 'rgba(255,250,232,0)')
    g.fillStyle = astre; g.fillRect(0, 0, l, h)
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2
    for (const k of [0.33, 0.38, 0.43]) { g.beginPath(); g.arc(cx, cy, l * k, 0, Math.PI * 2); g.stroke() }
    if (o.futur) {
      g.fillStyle = 'rgba(220,245,250,.5)'
      for (let k = 0; k < 140; k++) { const a = k * 2.4; const r = l * (0.2 + (k % 13) / 26); g.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3, 3) }
    }
    graver(g, o.illu === 'webb' ? 'webb' : o.picto, cx, cy, l * 0.56, hex(base.clone().multiplyScalar(0.3)), 'rgba(255,255,255,.75)')
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, h - 150, l, 150)
    g.fillStyle = '#fff8ea'; g.font = `600 40px ${SERIF}`; g.textAlign = 'center'
    ecrire(g, o.lieu ?? '', cx, h - 92, l - 80, 46)
  })
}

// Texte serif sur fond papier, retour à la ligne automatique.
function ecrire (g, texte, x, y, largeur, interligne) {
  let ligne = ''
  for (const m of texte.split(' ')) {
    if (ligne && g.measureText(`${ligne} ${m}`).width > largeur) { g.fillText(ligne, x, y); ligne = m; y += interligne } else ligne = ligne ? `${ligne} ${m}` : m
  }
  g.fillText(ligne, x, y)
}

function textePlaque (haut, bas, futur) {
  return toile(1024, 300, (g, l, h) => {
    g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, l, h)
    g.fillStyle = futur ? '#2f7a8c' : '#8a6714'
    g.font = `600 64px ${SERIF}`; g.fillText(haut, 48, 96)
    g.fillStyle = '#2a2620'; g.font = `600 54px ${SERIF}`
    ecrire(g, bas, 48, 178, l - 96, 66)
  })
}

function textePanneau (titre, texte) {
  return toile(768, 768, (g, l, h) => {
    g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, l, h)
    g.fillStyle = '#8a6714'; g.font = `600 64px ${SERIF}`
    ecrire(g, titre, 56, 130, l - 112, 74)
    g.fillStyle = '#2a2620'; g.font = `44px ${SERIF}`
    ecrire(g, texte, 56, 340, l - 112, 60)
  })
}

// Écran du boîtier Gardien-Air (même dessin que sur /labo) : écran clair, identifiant, état et trois mesures.
const VOYANTS = { ok: '#3ddc84', vigilance: '#e0a93a', alerte: '#ff5a4a' }
const ETATS_ECRAN = { ok: ['OK', '#2f6b4f'], vigilance: ['VIGILANCE', '#8a5a12'], alerte: ['ALERTE', '#a3271b'] }
function dessinerCapteur (g, l, h, { id = '', niveau = 'ok', panne = false, astreinte = false, lignes = [] } = {}) {
  g.setTransform(g.canvas.width / l, 0, 0, g.canvas.height / h, 0, 0)
  g.fillStyle = '#c9d6c4'; g.fillRect(0, 0, l, h)
  const [texte, couleur] = ETATS_ECRAN[niveau]
  const etat = astreinte ? 'ASTREINTE' : panne ? 'PANNE CLIM' : texte
  // Bandeau d'état : inversé (texte clair sur fond coloré) dès que la vitrine n'est plus en conditions normales.
  if (niveau !== 'ok' || panne) { g.fillStyle = couleur; g.fillRect(0, 0, l, 46) }
  g.fillStyle = niveau !== 'ok' || panne ? '#f4f1ea' : '#1c2a24'
  g.font = `600 24px system-ui, sans-serif`; g.textBaseline = 'middle'
  g.textAlign = 'left'; g.fillText(id, 16, 24)
  g.textAlign = 'right'; g.fillStyle = niveau !== 'ok' || panne ? '#f4f1ea' : couleur; g.fillText(etat, l - 16, 24)
  g.fillStyle = '#1c2a24'; g.font = '600 30px system-ui, sans-serif'; g.textAlign = 'center'
  lignes.forEach((t, k) => g.fillText(t, l / 2, 80 + k * 38))
}

const halo = () => toile(256, 256, (g, l) => {
  const r = g.createRadialGradient(l / 2, l / 2, 0, l / 2, l / 2, l / 2)
  r.addColorStop(0, 'rgba(255,240,205,.85)'); r.addColorStop(1, 'rgba(255,240,205,0)')
  g.fillStyle = r; g.fillRect(0, 0, l, l)
})

// Lambert plutôt que PBR : rendu argile mat, bien moins de calcul par pixel.
const mat = (couleur, extra = {}) => new MeshLambertMaterial({ color: new Color(couleur), ...extra })

/** Crée la scène dans `canvas`. `etapes` : [{ type: 'atrium'|'porte'|'oeuvre', salle?, oeuvre?, i }].
 * `surClic(i)` : œuvre cliquée ; `surProche(i)` : étape devant laquelle le visiteur s'est arrêté en marchant. */
export function creerMusee (canvas, etapes, { calme = false, logiciel = false, surClic = () => {}, surProche = () => {} } = {}) {
  // Netteté : rendu à la densité réelle de l'écran (plafonnée à 2), antialiasing, textures en haute définition.
  // La résolution baisse ensuite seulement si la machine peine (voir adapter).
  // Rendu logiciel (sans GPU) : définition réduite, pas d'antialiasing, pas d'ambiance animée.
  const renderer = new WebGLRenderer({ canvas, antialias: !logiciel, powerPreference: logiciel ? 'default' : 'high-performance' })
  const mobile = matchMedia('(pointer: coarse)').matches
  let ratio = logiciel ? 0.6 : Math.min(devicePixelRatio, 2)
  renderer.setPixelRatio(ratio)
  finesse = logiciel ? 0.6 : mobile ? 1.2 : 1.6
  anisotropie = logiciel ? 1 : renderer.capabilities.getMaxAnisotropy()
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.outputColorSpace = SRGBColorSpace

  const scene = new Scene()
  scene.background = new Color('#141b18')
  scene.fog = new Fog('#141b18', 16, 42)
  const camera = new PerspectiveCamera(62, 1, 0.1, 80)
  camera.rotation.order = 'YXZ'

  // Trois lumières en tout : ciel, projecteur et lanterne qui suivent le regard.
  scene.add(new HemisphereLight('#fff4de', '#3a3a34', 1.5))
  const lanterne = new PointLight('#ffe9c4', 18, 16, 1.3)
  scene.add(lanterne)
  const projecteur = new SpotLight('#fff1d6', 55, 14, 0.4, 0.6, 1.4)
  if (!logiciel) scene.add(projecteur, projecteur.target)

  const boite = (parent, l, h, p, matiere, x, y, z) => {
    const m = new Mesh(new BoxGeometry(l, h, p), matiere)
    m.position.set(x, y, z)
    parent.add(m)
    return m
  }
  const plan = (parent, geo, matiere, x, y, z, rx = 0) => {
    const m = new Mesh(geo, matiere)
    m.position.set(x, y, z); m.rotation.x = rx
    parent.add(m)
    return m
  }

  // Sol commun, atrium : dallage clair, verrière ronde, colonnes, sphère de mémoire sur son socle.
  const etendue = ATRIUM + 2 * PROFONDEUR + 2
  plan(scene, new PlaneGeometry(etendue, etendue), mat('#3b352d'), 0, 0, 0, -Math.PI / 2)
  plan(scene, new PlaneGeometry(ATRIUM, ATRIUM), mat('#b9b09e'), 0, 0.005, 0, -Math.PI / 2)
  plan(scene, new PlaneGeometry(ATRIUM, ATRIUM), mat('#d8d1c2'), 0, H_ATRIUM, 0, Math.PI / 2)
  plan(scene, new CircleGeometry(3.4, 64), new MeshBasicMaterial({ color: '#fff3d6' }), 0, H_ATRIUM - 0.01, 0, Math.PI / 2)
  const or = mat('#c9a227', { emissive: new Color('#c9a227'), emissiveIntensity: 0.35 })
  plan(scene, new TorusGeometry(2.2, 0.05, 12, 96), or, 0, 0.02, 0, -Math.PI / 2)
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      plan(scene, new CylinderGeometry(0.32, 0.36, H_ATRIUM, 32), mat('#efe9dc'), x * 4.7, H_ATRIUM / 2, z * 4.7)
    }
  }
  plan(scene, new CylinderGeometry(0.55, 0.65, 1, 48), mat('#e6dfd0'), 0, 0.5, 0)
  const sphere = plan(scene, new SphereGeometry(0.42, 48, 32), mat('#7fd3dd', { emissive: new Color('#2f9fb0'), emissiveIntensity: 0.9 }), 0, 1.45, 0)

  const textureHalo = halo()
  const capteurs = []
  let vitrine = null
  const medaillons = new Map()
  const cliquables = []
  const poses = []
  const portes = [] // pose devant la porte de chaque salle, côté atrium
  const cliquable = (objet, i) => { objet.userData.etape = i; cliquables.push(objet) }

  // Navigation libre : zones où l'on peut marcher (rectangles, repère du monde) et obstacles ronds.
  const MARGE = 0.35
  const zones = []
  const pieces = [] // emprise de chaque salle, pour savoir où se trouve le visiteur
  const obstacles = []
  const rectangle = (monde, x0, z0, x1, z1) => {
    const a = monde(x0, 0, z0)
    const b = monde(x1, 0, z1)
    return { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z) }
  }
  const dans = (r, x, z) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1
  const praticable = (x, z) => zones.some(r => dans(r, x, z)) && !obstacles.some(o => Math.hypot(x - o.x, z - o.z) < o.r)
  const bord = ATRIUM / 2 - EP / 2 - MARGE
  zones.push({ x0: -bord, x1: bord, z0: -bord, z1: bord })
  for (const x of [-1, 1]) for (const z of [-1, 1]) obstacles.push({ x: x * 4.7, z: z * 4.7, r: 0.36 + MARGE })
  obstacles.push({ x: 0, z: 0, r: 0.65 + MARGE })

  // Une sculpture au centre de chaque salle ; elles tournent doucement pendant l'ambiance.
  const tournants = []
  // Plaques instables (faille de mémoire) : elles changent quand elles quittent le champ de vision.
  const instables = []
  const plaques = new Map()
  const champ = new Frustum()
  const matrice = new Matrix4()
  const centre = new Vector3()
  function observer () {
    if (!instables.length) return
    champ.setFromProjectionMatrix(matrice.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    for (const p of instables) {
      p.plaque.getWorldPosition(centre)
      const vue = champ.containsPoint(centre) && centre.distanceTo(camera.position) < 9
      if (p.vue && !vue) {
        p.k = (p.k + 1) % p.variantes.length
        p.plaque.material.map.dispose()
        p.plaque.material.map = textePlaque(p.variantes[p.k], p.o.titre, p.o.futur)
      }
      p.vue = vue
    }
  }
  function sculpture (id, teinte) {
    const g = new Group()
    boite(g, 0.9, 0.8, 0.9, mat('#e6dfd0'), 0, 0.4, 0)
    const vif = mat(teinte, { emissive: teinte, emissiveIntensity: 0.3 })
    const tete = new Group()
    g.add(tete)
    if (id === 'sante') {
      // Double hélice d'ADN.
      const bille = new SphereGeometry(0.065, 12, 8)
      const barreau = new CylinderGeometry(0.014, 0.014, 0.6, 6)
      const clair = mat('#f4efe4')
      for (let k = 0; k < 22; k++) {
        const a = k * 0.55
        const y = 0.98 + k * 0.08
        for (const [d, m] of [[0, vif], [Math.PI, or]]) plan(tete, bille, m, Math.cos(a + d) * 0.3, y, Math.sin(a + d) * 0.3)
        if (k % 2 === 0) { const b = plan(tete, barreau, clair, 0, y, 0); b.rotation.set(0, -a, Math.PI / 2) }
      }
      tournants.push({ o: tete, v: 0.35 })
    } else if (id === 'planete') {
      // Éolienne.
      plan(tete, new CylinderGeometry(0.04, 0.07, 2, 12), mat('#f4efe4'), 0, 1.8, 0)
      boite(tete, 0.16, 0.14, 0.3, mat('#f4efe4'), 0, 2.82, 0)
      const rotor = new Group()
      rotor.position.set(0, 2.82, 0.18)
      for (let k = 0; k < 3; k++) {
        const pale = new Group()
        pale.rotation.z = k * Math.PI * 2 / 3
        boite(pale, 0.07, 0.95, 0.02, vif, 0, 0.5, 0)
        rotor.add(pale)
      }
      tete.add(rotor)
      tournants.push({ o: rotor, v: 0.9, axe: 'z' })
    } else if (id === 'numerique') {
      // Cube de données : 27 cellules, quelques-unes allumées.
      const cellule = new BoxGeometry(0.17, 0.17, 0.17)
      const eteint = mat('#d8d1c2')
      tete.position.y = 1.35
      for (let k = 0; k < 27; k++) plan(tete, cellule, k % 4 === 0 ? vif : eteint, (k % 3 - 1) * 0.26, (Math.floor(k / 3) % 3 - 1) * 0.26, (Math.floor(k / 9) - 1) * 0.26)
      tete.rotation.set(0.5, 0.6, 0)
      tournants.push({ o: tete, v: 0.25 })
    } else {
      // Planète à anneau et sa lune.
      plan(tete, new SphereGeometry(0.42, 32, 24), vif, 0, 1.65, 0)
      const anneau = plan(tete, new TorusGeometry(0.68, 0.025, 8, 64), or, 0, 1.65, 0)
      anneau.rotation.set(Math.PI / 2.4, 0, 0.3)
      const orbite = new Group()
      orbite.position.y = 1.65
      plan(orbite, new SphereGeometry(0.09, 16, 12), mat('#efe9dc'), 0.95, 0.2, 0)
      tete.add(orbite)
      tournants.push({ o: orbite, v: 0.4 })
    }
    return g
  }

  function tableau (groupe, o, teinte) {
    if (!logiciel) {
      const lumiere = new Mesh(new PlaneGeometry(3.6, 3.6), new MeshBasicMaterial({ map: textureHalo, transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0.3 }))
      lumiere.position.set(0, 2.7, 0.01)
      groupe.add(lumiere)
    }
    const cadre = boite(groupe, 1.84, 2.24, 0.1, mat('#b8902c', { emissive: new Color('#5a4410'), emissiveIntensity: 0.3 }), 0, 2.25, 0.05)
    const passe = new MeshBasicMaterial({ color: '#e9e2d3', transparent: true })
    plan(groupe, new PlaneGeometry(1.66, 2.06), passe, 0, 2.25, 0.101)
    // Toile non éclairée : couleurs fidèles, jamais brûlées par le projecteur.
    const face = new MeshBasicMaterial({ map: texteTableau(o, teinte), transparent: true })
    const toileM = plan(groupe, new PlaneGeometry(1.44, 1.8), face, 0, 2.25, 0.102)
    return { cadre, toile: toileM, face, passe }
  }

  const salles = [...new Set(etapes.map(e => e.salle).filter(Boolean))]
  // ponytail: 4 salles au plus autour de l'atrium ; au-delà, un second étage ou une aile.
  salles.slice(0, ORIENTATIONS.length).forEach((salle, r) => {
    // Repère local de la salle : porte en z = 0 (mur de l'atrium), fond en z = -PROFONDEUR.
    const theta = ORIENTATIONS[r]
    const aile = new Group()
    aile.rotation.y = theta
    aile.position.set(-Math.sin(theta) * ATRIUM / 2, 0, -Math.cos(theta) * ATRIUM / 2)
    scene.add(aile)
    const monde = (x, y, z) => new Vector3(x, y, z).applyAxisAngle(new Vector3(0, 1, 0), theta).add(aile.position)
    const pose = (x, z, cap, tangage, vise) => {
      const p = monde(x, 0, z)
      return { x: p.x, z: p.z, cap: angle(cap + theta), tangage, vise: monde(...vise), salle: r }
    }

    const teinte = new Color(TEINTES[salle.id] ?? '#c8b98f')
    const murs = mat(teinte.clone().lerp(new Color('#efe9dc'), 0.55))
    const zc = -PROFONDEUR / 2

    // Mur de l'atrium percé de la porte (pleine hauteur d'atrium), cadre lumineux et nom au linteau.
    const neutre = mat('#ebe4d5')
    const cote = (ATRIUM - PORTE_L) / 2
    for (const c of [-1, 1]) boite(aile, cote, H_ATRIUM, EP, neutre, c * (PORTE_L / 2 + cote / 2), H_ATRIUM / 2, 0)
    boite(aile, PORTE_L, H_ATRIUM - PORTE_H, EP, neutre, 0, (H_ATRIUM + PORTE_H) / 2, 0)
    const face = EP / 2 + 0.03
    const lueur = mat(teinte, { emissive: teinte, emissiveIntensity: 1.1 })
    for (const c of [-1, 1]) boite(aile, 0.08, PORTE_H, 0.06, lueur, c * PORTE_L / 2, PORTE_H / 2, face)
    boite(aile, PORTE_L + 0.08, 0.08, 0.06, lueur, 0, PORTE_H, face)
    const yNom = PORTE_H + 0.75
    const nom = plan(aile, new PlaneGeometry(2.3, 0.67), new MeshBasicMaterial({ map: textePlaque(`Salle ${r + 1}`, salle.nom, false) }), 0.3, yNom, face)
    const embleme = new Mesh(new CylinderGeometry(0.3, 0.3, 0.08, 48), [
      mat('#d8cfbd'), mat('#ffffff', { map: redresser(texteMedaillon(salle.embleme, '#5a4410')) }), mat('#d8cfbd')
    ])
    embleme.rotation.x = Math.PI / 2
    embleme.position.set(-1.2, yNom, face + 0.04)
    aile.add(embleme)

    // Murs latéraux et du fond, plinthes, plafond avec verrière, tapis, banc, lumière de salle.
    for (const c of [-1, 1]) {
      boite(aile, EP, HAUTEUR, PROFONDEUR, murs, c * (LARGEUR / 2 + EP / 2), HAUTEUR / 2, zc)
      boite(aile, 0.12, 0.22, PROFONDEUR, mat('#d8cfbd'), c * (LARGEUR / 2 - 0.06), 0.11, zc)
    }
    boite(aile, LARGEUR + 2 * EP, HAUTEUR, EP, murs, 0, HAUTEUR / 2, -PROFONDEUR - EP / 2)
    plan(aile, new PlaneGeometry(LARGEUR, PROFONDEUR), mat('#d8d1c2'), 0, HAUTEUR, zc, Math.PI / 2)
    const verriere = new MeshBasicMaterial({ color: '#fff3d6' })
    plan(aile, new PlaneGeometry(4.2, 4.2), verriere, 0, HAUTEUR - 0.01, zc, Math.PI / 2)
    plan(aile, new PlaneGeometry(4.4, 6.6), mat(teinte.clone().multiplyScalar(0.42)), 0, 0.01, zc, -Math.PI / 2)
    const zBanc = zc + 1.8
    const zSculpture = zc - 0.2
    boite(aile, 2.4, 0.45, 0.6, mat('#6b5642'), 0, 0.225, zBanc)
    const statue = sculpture(salle.id, teinte)
    statue.position.set(0, 0, zSculpture)
    aile.add(statue)

    // Où l'on marche : la salle, le passage de la porte ; le banc et la sculpture font obstacle.
    zones.push(rectangle(monde, -LARGEUR / 2 + MARGE, -PROFONDEUR + MARGE, LARGEUR / 2 - MARGE, -EP / 2 - MARGE))
    zones.push(rectangle(monde, -PORTE_L / 2 + MARGE, -EP / 2 - MARGE - 0.1, PORTE_L / 2 - MARGE, EP / 2 + MARGE + 0.1))
    pieces[r] = rectangle(monde, -LARGEUR / 2, -PROFONDEUR, LARGEUR / 2, -EP / 2)
    for (const x of [-0.8, 0, 0.8]) { const p = monde(x, 0, zBanc); obstacles.push({ x: p.x, z: p.z, r: 0.45 + MARGE }) }
    const ps = monde(0, 0, zSculpture)
    obstacles.push({ x: ps.x, z: ps.z, r: 0.65 + MARGE })

    // Gardien-Air : boîtier sur le mur d'entrée, côté salle ; écran et voyant mis à jour en direct.
    const ecran = document.createElement('canvas')
    ecran.width = Math.round(304 * finesse); ecran.height = Math.round(184 * finesse)
    const texEcran = new CanvasTexture(ecran)
    texEcran.colorSpace = SRGBColorSpace
    // Coque carrée à coins arrondis (deux boîtes et quatre cylindres), écran en haut, voyant entre deux grilles d'aération.
    const boitier = new Group()
    boitier.position.set(-3.4, 1.55, -EP / 2)
    boitier.rotation.y = Math.PI
    const coque = mat('#e6dfd0')
    const C = 0.44, R = 0.07, P = 0.07
    boite(boitier, C, C - 2 * R, P, coque, 0, 0, P / 2)
    boite(boitier, C - 2 * R, C, P, coque, 0, 0, P / 2)
    for (const [x, y] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      plan(boitier, new CylinderGeometry(R, R, P, 20), coque, x * (C / 2 - R), y * (C / 2 - R), P / 2, Math.PI / 2)
    }
    boite(boitier, 0.33, 0.21, 0.004, mat('#8e897e'), 0, 0.085, P + 0.002) // cadre de l'écran
    plan(boitier, new PlaneGeometry(0.31, 0.19), new MeshBasicMaterial({ map: texEcran }), 0, 0.085, P + 0.005)
    const grille = mat('#8e897e')
    for (const x of [-0.12, 0.12]) for (const y of [-0.085, -0.115, -0.145]) boite(boitier, 0.09, 0.008, 0.004, grille, x, y, P + 0.002)
    const led = plan(boitier, new SphereGeometry(0.022, 16, 12), mat('#3ddc84', { emissive: new Color('#3ddc84'), emissiveIntensity: 1.4 }), 0, -0.115, P + 0.006)
    aile.add(boitier)
    capteurs[r] = { ecran, texEcran, led, murs, verriere, teinteMurs: murs.color.clone(), alerte: false }
    dessinerCapteur(ecran.getContext('2d'), 304, 184)

    if (r === 1) {
      // Vitrine des Nuitudiants : la réussite proposée par le visiteur, exposée dans l'atrium.
      const groupe = new Group()
      groupe.position.set(3.2, 0, EP / 2 + 0.01)
      boite(groupe, 1.9, 2.5, 0.08, mat('#f4efe4'), 0, 2, 0.04)
      const toileV = document.createElement('canvas')
      toileV.width = toileV.height = Math.round(768 * finesse)
      const tex = new CanvasTexture(toileV)
      tex.colorSpace = SRGBColorSpace
      const texte = new Mesh(new PlaneGeometry(1.6, 1.6), new MeshBasicMaterial({ map: tex }))
      texte.position.set(0, 2, 0.09)
      groupe.add(texte)
      aile.add(groupe)
      vitrine = { toile: toileV, tex, pose: pose(3.2, RECUL + 0.6, 0, 0.05, [3.2, 2, 0]) }
    }
    portes[r] = { ...pose(1.6, ATRIUM / 2 - 1.6, Math.atan2(1.6, ATRIUM / 2 - 1.6), 0.16, [0, 2.8, 0]), salle: -1 }
    const iPorte = etapes.findIndex(e => e.type === 'porte' && e.salle === salle)
    if (iPorte >= 0) { cliquable(nom, iPorte); cliquable(embleme, iPorte); poses[iPorte] = portes[r] }

    // Emplacements dans le sens de la visite : mur gauche, fond, mur droit (8 œuvres au plus).
    // Le cartel de salle accueille le visiteur sur le mur d'entrée.
    const fond = -PROFONDEUR
    const oeuvres = etapes.filter(e => e.type === 'oeuvre' && e.salle === salle)
    const places = oeuvres.length > 6
      ? [{ mur: -1, z: -2.4 }, { mur: -1, z: -5 }, { mur: -1, z: -7.6 }, { x: -2.5, z: fond }, { x: 2.5, z: fond }, { mur: 1, z: -7.6 }, { mur: 1, z: -5 }, { mur: 1, z: -2.4 }]
      : [{ mur: -1, z: -3.3 }, { mur: -1, z: -6.7 }, { x: -2.5, z: fond }, { x: 2.5, z: fond }, { mur: 1, z: -6.7 }, { mur: 1, z: -3.3 }]
    function accrocher (groupe, place) {
      if (place.mur) {
        groupe.position.set(place.mur * LARGEUR / 2, 0, place.z)
        groupe.rotation.y = -place.mur * Math.PI / 2
      } else groupe.position.set(place.x, 0, place.z)
      aile.add(groupe)
    }
    oeuvres.slice(0, places.length).forEach((e, k) => {
      const place = places[k]
      const o = e.oeuvre
      const groupe = new Group()
      const { cadre, toile: toileM, face, passe } = tableau(groupe, o, teinte)
      const variantes = PLAQUES_INSTABLES[o.id]
      const plaque = plan(groupe, new PlaneGeometry(1.3, 0.38), new MeshBasicMaterial({ map: textePlaque(variantes?.[0] ?? PLAQUES_3D[o.id] ?? String(o.annee), o.titre, o.futur) }), 0, 0.88, 0.02)
      if (variantes) instables.push({ plaque, o, variantes, k: 0, vue: false })
      plaques.set(o.id, { plaque, o })
      accrocher(groupe, place)
      cliquable(toileM, e.i); cliquable(cadre, e.i); cliquable(plaque, e.i)
      medaillons.set(o.id, { o, face, tranche: passe, phase: k * 1.3, opacite: 1, cible: 1, eclat: 0 })
      poses[e.i] = place.mur
        ? pose(place.mur * (LARGEUR / 2 - RECUL), place.z, -place.mur * Math.PI / 2, 0, [place.mur * LARGEUR / 2, 2.1, place.z])
        : pose(place.x * 0.5, place.z + RECUL, -Math.atan(place.x * 0.5 / RECUL), 0, [place.x, 2.1, place.z])
    })
    const cartel = plan(aile, new PlaneGeometry(1.5, 1.5), new MeshBasicMaterial({ map: textePanneau(salle.nom, salle.accroche ?? '') }), 3.4, 1.8, -EP / 2 - 0.02)
    cartel.rotation.y = Math.PI
  })

  // Poussière de mémoire, dans tout le bâtiment.
  const N = 520
  const pts = new Float32Array(N * 3)
  for (let k = 0; k < N; k++) {
    pts[k * 3] = (Math.random() - 0.5) * etendue
    pts[k * 3 + 1] = Math.random() * HAUTEUR
    pts[k * 3 + 2] = (Math.random() - 0.5) * etendue
  }
  const geoPoussiere = new BufferGeometry()
  geoPoussiere.setAttribute('position', new Float32BufferAttribute(pts, 3))
  // La poussière monte dans le shader : aucun calcul ni envoi de données par image côté JavaScript.
  const temps = { value: 0 }
  const matPoussiere = new PointsMaterial({ color: '#cfeef5', size: 0.035, transparent: true, opacity: 0.8, blending: AdditiveBlending, depthWrite: false })
  matPoussiere.onBeforeCompile = shader => {
    shader.uniforms.uTemps = temps
    shader.vertexShader = `uniform float uTemps;
${shader.vertexShader}`.replace('#include <begin_vertex>',
      `vec3 transformed = vec3(position); transformed.y = mod(position.y + uTemps * 0.12, ${HAUTEUR.toFixed(1)});`)
  }
  const poussiere = new Points(geoPoussiere, matPoussiere)
  if (!logiciel) scene.add(poussiere)

  // Caméra : suit un chemin de poses. Quitter une salle repasse par sa porte, entrer dans une autre aussi.
  const depart = { x: 3.6, z: 3.6, cap: Math.PI / 4, tangage: 0.1, vise: new Vector3(0, 1.4, 0), salle: -1 }
  etapes.forEach((e, i) => { if (e.type === 'atrium') poses[i] = depart })
  const vise = { ...depart }
  const cam = { ...depart }
  const cible = new Vector3(0, 2, 0)
  let chemin = []
  let ici = -1
  // Marche libre : touches maintenues (clavier ou croix tactile), regard à la souris ou au doigt.
  const touches = { avant: 0, arriere: 0, gauche: 0, droite: 0, tourneG: 0, tourneD: 0 }
  const VITESSE = 2.2 // m/s, pas de visiteur
  const iPortes = salles.map(s => etapes.findIndex(e => e.type === 'porte' && e.salle === s))
  let dernierProche = 0
  const salleIci = () => pieces.findIndex(p => p && dans(p, cam.x, cam.z))
  function arreterGlisse () {
    chemin = []
    Object.assign(vise, { x: cam.x, z: cam.z, cap: cam.cap, tangage: cam.tangage })
  }
  // L'œuvre devant laquelle on s'arrête devient l'étape courante : le cartel suit la balade.
  function proche () {
    let mieux = -1
    let d0 = 2.8
    poses.forEach((p, i) => {
      if (!p || etapes[i].type !== 'oeuvre') return
      const d = Math.hypot(p.x - cam.x, p.z - cam.z)
      if (d < d0 && Math.abs(angle(p.cap - cam.cap)) < 0.9) { d0 = d; mieux = i }
    })
    ici = salleIci()
    if (mieux < 0) mieux = ici >= 0 ? iPortes[ici] : 0
    if (mieux >= 0 && mieux !== dernierProche) { dernierProche = mieux; surProche(mieux) }
  }
  function prendre (p) {
    Object.assign(vise, { x: p.x, z: p.z, tangage: p.tangage, cap: cam.cap + angle(p.cap - cam.cap) })
    cible.copy(p.vise)
  }
  function viser (i) {
    const p = poses[i]
    if (!p) return
    dernierProche = i
    const trajet = []
    if (ici >= 0 && ici !== p.salle) trajet.push(portes[ici])
    if (p.salle >= 0 && p.salle !== ici) trajet.push(portes[p.salle])
    trajet.push(p)
    chemin = trajet.filter((q, k) => q !== trajet[k - 1])
    ici = p.salle
    if (calme) {
      chemin = []
      prendre(p)
      Object.assign(cam, vise)
      projecteur.target.position.copy(cible)
    } else prendre(chemin.shift())
    reveiller()
  }

  let t0 = performance.now()
  let boucle = 0
  let horsEcran = false
  let dernierRendu = 0
  let activite = performance.now()
  const durees = []
  // Résolution adaptative : si les images actives dépassent ~25 ms, on baisse la définition.
  // Les pauses (onglet en arrière-plan, reprise après inactivité) ne comptent pas : seule la médiane juge.
  function adapter (duree) {
    if (duree > 120) return
    durees.push(duree)
    if (durees.length < 40) return
    const mediane = durees.sort((a, b) => a - b)[durees.length >> 1]
    durees.length = 0
    const plancher = logiciel ? 0.6 : 0.85
    if (mediane > 25 && ratio > plancher) {
      ratio = Math.max(plancher, ratio - 0.25)
      renderer.setPixelRatio(ratio)
    }
  }
  function image (t) {
    boucle = 0
    const ecart = t - t0
    const dt = Math.min(0.1, ecart / 1000); t0 = t
    const k = 1 - Math.exp(-dt * (chemin.length ? 3.6 : 2.4))
    const marche = touches.avant - touches.arriere
    const lateral = touches.droite - touches.gauche
    const tour = touches.tourneG - touches.tourneD
    const marcheLibre = marche || lateral || tour
    if (marcheLibre) {
      if (chemin.length || Math.hypot(vise.x - cam.x, vise.z - cam.z) > 0.01) arreterGlisse()
      vise.cap = cam.cap += tour * dt * 1.7
      const s = Math.sin(cam.cap)
      const c = Math.cos(cam.cap)
      const n = Math.hypot(marche, lateral) || 1
      const dx = (-s * marche + c * lateral) / n * VITESSE * dt
      const dz = (-c * marche - s * lateral) / n * VITESSE * dt
      // Glisse le long des murs : chaque axe est testé séparément.
      if (praticable(cam.x + dx, cam.z)) cam.x += dx
      if (praticable(cam.x, cam.z + dz)) cam.z += dz
      vise.x = cam.x; vise.z = cam.z
      cible.set(cam.x - s * 3, 2, cam.z - c * 3)
      proche()
    } else {
      for (const c of ['x', 'z', 'cap', 'tangage']) cam[c] += (vise[c] - cam[c]) * k
      if (chemin.length && Math.hypot(vise.x - cam.x, vise.z - cam.z) < 0.6 && Math.abs(vise.cap - cam.cap) < 0.35) prendre(chemin.shift())
    }
    camera.position.set(cam.x, YEUX, cam.z)
    camera.rotation.y = cam.cap
    camera.rotation.x = cam.tangage + 0.03
    projecteur.position.set(cam.x, HAUTEUR - 0.2, cam.z)
    projecteur.target.position.lerp(cible, Math.min(1, k * 2))
    lanterne.position.set(cam.x, HAUTEUR - 0.6, cam.z)

    const ambiance = !calme && !logiciel && t - activite < 20000
    let anime = !!marcheLibre || chemin.length > 0 || ['x', 'z', 'cap', 'tangage'].some(c => Math.abs(vise[c] - cam[c]) > 0.002) || projecteur.target.position.distanceTo(cible) > 0.01
    for (const m of medaillons.values()) {
      m.opacite += (m.cible - m.opacite) * k
      const vacille = m.cible < 1 && ambiance ? 0.12 * Math.sin(t / 380 + m.phase) : 0
      m.face.opacity = m.tranche.opacity = Math.max(0.12, m.opacite + vacille)
      m.eclat = Math.max(0, m.eclat - dt * 0.8)
      m.face.color.setRGB(1 + m.eclat * 0.3, 1 + m.eclat * 0.6, 1 + m.eclat * 0.8)
      if (Math.abs(m.cible - m.opacite) > 0.002 || m.eclat > 0) anime = true
    }
    // Ambiance (poussière, sphère, souvenirs qui vacillent) : 30 images/s au plus,
    // et arrêt complet après 20 s sans interaction. Sobriété énergétique.
    const actif = anime && (marcheLibre || glisse || chemin.length > 0 || ['x', 'z', 'cap'].some(c => Math.abs(vise[c] - cam[c]) > 0.002))
    if (ambiance) {
      temps.value = t / 1000
      sphere.position.y = 1.45 + Math.sin(t / 900) * 0.06
      for (const r of tournants) r.o.rotation[r.axe ?? 'y'] += dt * r.v
    }
    if (actif || t - dernierRendu > 32) {
      renderer.render(scene, camera)
      observer()
      if (actif && dernierRendu) adapter(ecart)
      dernierRendu = t
    }
    if ((anime || ambiance) && !horsEcran) boucle = requestAnimationFrame(image)
  }
  // Voyant en alerte : il clignote, une image toutes les 0,6 s le temps de l'alerte seulement (rien en mouvement réduit).
  let clignotant = 0
  let allume = true
  function clignoter () {
    const enAlerte = capteurs.filter(c => c?.alerte)
    if (calme || !enAlerte.length) { clearInterval(clignotant); clignotant = 0; return }
    if (clignotant) return
    clignotant = setInterval(() => {
      allume = !allume
      for (const c of capteurs) if (c?.alerte) c.led.material.emissiveIntensity = allume ? 1.4 : 0.1
      reveiller(false)
    }, 600)
  }
  // `interaction` : vrai si le visiteur agit (relance l'ambiance), faux pour une simple mise à jour (capteur, taille).
  function reveiller (interaction = true) {
    if (interaction) activite = performance.now()
    if (!boucle && !horsEcran) { t0 = performance.now(); boucle = requestAnimationFrame(image) }
  }
  const parent = canvas.parentElement
  const taille = new ResizeObserver(() => {
    const { clientWidth: l, clientHeight: h } = parent
    renderer.setSize(l, h, false)
    camera.aspect = l / h
    camera.updateProjectionMatrix()
    reveiller(false)
  })
  taille.observe(parent)
  const visibilite = new IntersectionObserver(([v]) => { horsEcran = !v.isIntersecting; if (!horsEcran) reveiller() })
  visibilite.observe(canvas)

  // Regarder autour : glisser à la souris ou au doigt. Un clic sans glisser amène devant l'œuvre visée.
  let appui = null
  let glisse = false
  function presser (ev) {
    appui = { x: ev.clientX, y: ev.clientY, distance: 0 }
    canvas.setPointerCapture(ev.pointerId)
  }
  function bouge (ev) {
    if (!appui) return
    const dx = ev.clientX - appui.x
    const dy = ev.clientY - appui.y
    appui.x = ev.clientX; appui.y = ev.clientY
    appui.distance += Math.abs(dx) + Math.abs(dy)
    if (appui.distance < 5) return
    if (chemin.length) arreterGlisse()
    vise.cap = cam.cap += dx * 0.005
    vise.tangage = cam.tangage = Math.max(-0.5, Math.min(0.5, cam.tangage + dy * 0.004))
    cible.set(cam.x - Math.sin(cam.cap) * 3, 2, cam.z - Math.cos(cam.cap) * 3)
    glisse = true
    proche()
    reveiller()
  }
  function relacher () { setTimeout(() => { appui = null; glisse = false }) }
  const rayon = new Raycaster()
  function clic (ev) {
    if (appui && appui.distance >= 5) return
    const r = canvas.getBoundingClientRect()
    rayon.setFromCamera(new Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1), camera)
    const touche = rayon.intersectObjects(cliquables, false)[0]
    if (touche) surClic(touche.object.userData.etape)
  }
  canvas.addEventListener('pointerdown', presser)
  canvas.addEventListener('pointermove', bouge)
  canvas.addEventListener('pointerup', relacher)
  canvas.addEventListener('pointercancel', relacher)
  canvas.addEventListener('click', clic)

  function ecrireVitrine (texte) {
    if (!vitrine) return
    const g = vitrine.toile.getContext('2d')
    g.setTransform(vitrine.toile.width / 768, 0, 0, vitrine.toile.height / 768, 0, 0)
    g.clearRect(0, 0, 768, 768)
    g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, 768, 768)
    g.fillStyle = '#2f7a8c'; g.font = `600 56px ${SERIF}`
    ecrire(g, 'Vitrine des Nuitudiants', 56, 120, 656, 66)
    g.fillStyle = '#2a2620'; g.font = `${texte ? '600 ' : ''}48px ${SERIF}`
    ecrire(g, texte ? `« ${texte} »` : 'Cette place t’attend. Dépose ta réussite pour 2046 depuis le cartel de l’atrium.', 56, 300, 656, 64)
    if (texte) { g.fillStyle = '#8a6714'; g.font = `40px ${SERIF}`; g.fillText('Souvenir rapporté par toi, 2046', 56, 700) }
    vitrine.tex.needsUpdate = true
  }
  ecrireVitrine('')

  return {
    viser,
    /** Marche libre : `nom` parmi avant, arriere, gauche, droite, tourneG, tourneD ; `actif` tant que la touche est tenue. */
    pousser (nom, actif) {
      if (!(nom in touches)) return
      touches[nom] = actif ? 1 : 0
      if (actif) reveiller()
    },
    /** Failles consignées : leur plaque 3D reprend la bonne date et ne bouge plus. */
    reparer (trouvees) {
      for (const id of trouvees) {
        const p = plaques.get(id)
        if (!p || !(id in PLAQUES_3D || id in PLAQUES_INSTABLES) || p.restauree) continue
        const i = instables.findIndex(x => x.plaque === p.plaque)
        if (i >= 0) instables.splice(i, 1)
        p.plaque.material.map.dispose()
        p.plaque.material.map = textePlaque(String(p.o.annee), p.o.titre, p.o.futur)
        p.restauree = true
      }
      reveiller(false)
    },
    /** Gardien-Air de la salle r : { id, niveau, alerte, panne, astreinte, lignes } (3 lignes de mesures). */
    capteur (r, etat) {
      const c = capteurs[r]
      if (!c) return
      dessinerCapteur(c.ecran.getContext('2d'), 304, 184, etat)
      c.texEcran.needsUpdate = true
      const couleur = VOYANTS[etat.niveau] ?? VOYANTS.ok
      c.led.material.color.set(couleur); c.led.material.emissive.set(couleur); c.led.material.emissiveIntensity = 1.4
      c.alerte = etat.niveau === 'alerte'
      clignoter()
      // Action automatique : volets fermés (lumière baissée), climatisation (lumière froide).
      c.verriere.color.set(etat.alerte ? '#8fb8e8' : '#fff3d6')
      c.murs.color.copy(c.teinteMurs)
      if (etat.alerte) c.murs.color.lerp(new Color('#6f8fb0'), 0.45)
      reveiller(false)
    },
    /** Réussite proposée par le visiteur ; `montrer` amène la caméra devant la vitrine. */
    contribution (texte, montrer = false) {
      ecrireVitrine(texte)
      if (montrer && vitrine) {
        chemin = []
        if (ici >= 0) chemin.push(portes[ici])
        chemin.push(vitrine.pose)
        ici = -1
        if (calme) { prendre(vitrine.pose); Object.assign(cam, vise) } else prendre(chemin.shift())
      }
      reveiller()
    },
    /** Souvenirs lisibles (ravivés) : opacité pleine. `eclat` : id qui vient d'être ravivé. */
    memoire (lisible, eclat) {
      for (const [id, m] of medaillons) {
        m.cible = lisible(m.o) ? 1 : 0.28
        if (id === eclat) m.eclat = 1
      }
      reveiller()
    },
    detruire () {
      cancelAnimationFrame(boucle)
      clearInterval(clignotant)
      taille.disconnect(); visibilite.disconnect()
      for (const [type, f] of [['pointerdown', presser], ['pointermove', bouge], ['pointerup', relacher], ['pointercancel', relacher], ['click', clic]]) canvas.removeEventListener(type, f)
      scene.traverse(obj => {
        obj.geometry?.dispose()
        for (const m of [obj.material].flat().filter(Boolean)) { m.map?.dispose(); m.dispose() }
      })
      renderer.dispose()
    }
  }
}

export const webglDisponible = () => {
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}

/** Vrai si le navigateur dessine la 3D sans carte graphique (accélération matérielle coupée ou absente). */
export function renduLogiciel () {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const nom = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return /swiftshader|basic render|llvmpipe|software/i.test(nom)
  } catch { return false }
}

