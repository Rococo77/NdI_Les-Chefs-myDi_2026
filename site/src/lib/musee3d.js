// Musée en 3D (three.js) : un atrium central et quatre salles ouvertes sur ses quatre côtés.
// La visite fait le tour : chaque salle, puis retour par l'atrium. La caméra passe par les portes.
// Chargé uniquement sur /immersion. Rendu à la demande quand rien ne bouge, pixel ratio plafonné, pause hors écran.
import {
  ACESFilmicToneMapping, AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, CircleGeometry, Color,
  CylinderGeometry, Float32BufferAttribute, Fog, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  PerspectiveCamera, PlaneGeometry, PointLight, Points, PointsMaterial, Raycaster, Scene, SphereGeometry, SpotLight,
  SRGBColorSpace, TorusGeometry, Vector2, Vector3, WebGLRenderer
} from 'three'
import { PICTOS, WEBB } from '../data/pictos.js'
import { PLAQUES_3D } from './enquete.js'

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

function toile (l, h, dessiner) {
  const c = document.createElement('canvas')
  c.width = l; c.height = h
  dessiner(c.getContext('2d'), l, h)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  return t
}

// Les faces d'un cylindre ont leurs UV tournées d'un quart de tour : on redresse la gravure.
function redresser (t) {
  t.center.set(0.5, 0.5)
  t.rotation = Math.PI / 2
  return t
}

// Face du médaillon : argile claire, gravure en relief (ombre + reflet), comme sur le site.
function texteMedaillon (oeuvre, couleur) {
  return toile(512, 512, (g, l) => {
    const fond = g.createRadialGradient(l * 0.38, l * 0.32, 20, l / 2, l / 2, l / 2)
    fond.addColorStop(0, '#fffdf7'); fond.addColorStop(1, '#d9d1c0')
    g.fillStyle = fond; g.fillRect(0, 0, l, l)
    const webb = oeuvre === 'webb'
    const echelle = webb ? l / 100 * 0.62 : l / 64 * 0.6
    g.translate(l / 2, l / 2); g.scale(echelle, echelle)
    g.translate(webb ? -60 : -32, webb ? -50 : -32)
    const chemin = new Path2D(webb ? WEBB : PICTOS[oeuvre])
    g.lineCap = 'round'; g.lineJoin = 'round'
    if (webb) {
      g.fillStyle = '#c9a227'; g.strokeStyle = '#7a5f0e'; g.lineWidth = 1
      g.fill(chemin); g.stroke(chemin)
      return
    }
    g.lineWidth = 2.4
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.translate(-0.5, -0.5); g.stroke(chemin)
    g.strokeStyle = 'rgba(60,50,30,.35)'; g.translate(1.2, 1.2); g.stroke(chemin)
    g.strokeStyle = couleur; g.translate(-0.7, -0.7); g.stroke(chemin)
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

// Écran du boîtier Gardien-Air : trois mesures et un état.
function dessinerCapteur (g, l, h, { alerte = false, lignes = [] } = {}) {
  g.fillStyle = alerte ? '#3a1414' : '#10201c'; g.fillRect(0, 0, l, h)
  g.fillStyle = alerte ? '#ff9b8a' : '#8fe3c8'; g.font = `600 30px ${SERIF}`
  g.fillText('Gardien-Air', 22, 44)
  g.fillStyle = '#e8f3f1'; g.font = '28px system-ui, sans-serif'
  lignes.forEach((t, k) => g.fillText(t, 22, 100 + k * 44))
  g.fillStyle = alerte ? '#ff9b8a' : '#8fe3c8'; g.font = '600 24px system-ui, sans-serif'
  g.fillText(alerte ? 'ALERTE' : 'Conservation OK', 22, h - 26)
}

const halo = () => toile(256, 256, (g, l) => {
  const r = g.createRadialGradient(l / 2, l / 2, 0, l / 2, l / 2, l / 2)
  r.addColorStop(0, 'rgba(255,240,205,.85)'); r.addColorStop(1, 'rgba(255,240,205,0)')
  g.fillStyle = r; g.fillRect(0, 0, l, l)
})

// Lambert plutôt que PBR : rendu argile mat, bien moins de calcul par pixel.
const mat = (couleur, extra = {}) => new MeshLambertMaterial({ color: new Color(couleur), ...extra })

/** Crée la scène dans `canvas`. `etapes` : [{ type: 'porte'|'oeuvre', salle, oeuvre?, i }]. */
export function creerMusee (canvas, etapes, { calme = false, logiciel = false, surClic = () => {} } = {}) {
  // Performance : antialiasing seulement sur écran standard, résolution plafonnée puis adaptée à la machine.
  // Rendu logiciel (sans GPU) : définition réduite, pas d'antialiasing, pas d'ambiance animée.
  const renderer = new WebGLRenderer({ canvas, antialias: !logiciel && devicePixelRatio < 1.5, powerPreference: 'default' })
  let ratio = logiciel ? 0.6 : Math.min(devicePixelRatio, 1.25)
  renderer.setPixelRatio(ratio)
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

  function panneau (groupe) {
    const p = new Mesh(new BoxGeometry(1.9, 2.5, 0.08), mat('#f4efe4'))
    p.position.set(0, 2, 0.04)
    if (!logiciel) {
      const lumiere = new Mesh(new PlaneGeometry(3.6, 3.6), new MeshBasicMaterial({ map: textureHalo, transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0.5 }))
      lumiere.position.set(0, 2.5, 0.01)
      groupe.add(lumiere)
    }
    groupe.add(p)
    return p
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
    boite(aile, 2.4, 0.45, 0.6, mat('#6b5642'), 0, 0.225, zc + 0.4)

    // Gardien-Air : boîtier mural près de l'entrée, écran et voyant mis à jour en direct.
    const ecran = document.createElement('canvas')
    ecran.width = 256; ecran.height = 288
    const texEcran = new CanvasTexture(ecran)
    texEcran.colorSpace = SRGBColorSpace
    const boitier = new Group()
    boitier.position.set(-LARGEUR / 2, 0, -1.3)
    boitier.rotation.y = Math.PI / 2
    boite(boitier, 0.5, 0.62, 0.08, mat('#e6dfd0'), 0, 1.6, 0.04)
    plan(boitier, new PlaneGeometry(0.42, 0.47), new MeshBasicMaterial({ map: texEcran }), 0, 1.62, 0.085)
    const led = plan(boitier, new SphereGeometry(0.03, 16, 12), mat('#3ddc84', { emissive: new Color('#3ddc84'), emissiveIntensity: 1.4 }), 0.19, 1.86, 0.09)
    aile.add(boitier)
    capteurs[r] = { ecran, texEcran, led, murs, verriere, teinteMurs: murs.color.clone() }
    dessinerCapteur(ecran.getContext('2d'), 256, 288)

    if (r === 1) {
      // Vitrine des Nuitudiants : la réussite proposée par le visiteur, exposée dans l'atrium.
      const groupe = new Group()
      groupe.position.set(3.2, 0, EP / 2 + 0.01)
      panneau(groupe)
      const toileV = document.createElement('canvas')
      toileV.width = 768; toileV.height = 768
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

    // Emplacements dans le sens de la visite : mur gauche, fond, mur droit. Cartel de salle au fond, à gauche.
    const fond = -PROFONDEUR
    const oeuvres = etapes.filter(e => e.type === 'oeuvre' && e.salle === salle)
    const places = oeuvres.length > 5
      ? [{ mur: -1, z: -3.3 }, { mur: -1, z: -6.7 }, { x: -2.6, z: fond }, { x: 2.6, z: fond }, { mur: 1, z: -6.7 }, { mur: 1, z: -3.3 }]
      : [{ mur: -1, z: -3.3 }, { mur: -1, z: -6.7 }, { x: 0, z: fond }, { mur: 1, z: -6.7 }, { mur: 1, z: -3.3 }]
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
      const p = panneau(groupe)
      const faceM = mat('#ffffff', { map: redresser(texteMedaillon(o.illu === 'webb' ? 'webb' : o.picto, o.futur ? '#2f7a8c' : '#7a5c12')), transparent: true })
      const tranche = mat('#d9d1c0', { transparent: true })
      const disque = new Mesh(new CylinderGeometry(0.72, 0.72, 0.18, 72), [tranche, faceM, tranche])
      disque.rotation.x = Math.PI / 2
      disque.position.set(0, 2.25, 0.2)
      const plaque = new Mesh(new PlaneGeometry(1.5, 0.44), new MeshBasicMaterial({ map: textePlaque(PLAQUES_3D[o.id] ?? String(o.annee), o.titre, o.futur) }))
      plaque.position.set(0, 1.12, 0.09)
      groupe.add(disque, plaque)
      accrocher(groupe, place)
      cliquable(disque, e.i); cliquable(p, e.i)
      medaillons.set(o.id, { o, face: faceM, tranche, disque, opacite: 1, cible: 1, eclat: 0 })
      poses[e.i] = place.mur
        ? pose(place.mur * (LARGEUR / 2 - RECUL), place.z, -place.mur * Math.PI / 2, 0, [place.mur * LARGEUR / 2, 2, place.z])
        : pose(place.x * 0.5, place.z + RECUL, -Math.atan(place.x * 0.5 / RECUL), 0, [place.x, 2, place.z])
    })
    if (oeuvres.length <= 5) {
      const cartel = new Group()
      const texte = new Mesh(new PlaneGeometry(1.5, 1.5), new MeshBasicMaterial({ map: textePanneau(salle.nom, salle.accroche ?? '') }))
      texte.position.set(0, 1.9, 0.02)
      cartel.add(texte)
      accrocher(cartel, { x: -3.2, z: fond })
    }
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
  const souris = new Vector2()
  let chemin = []
  let ici = -1
  function prendre (p) {
    Object.assign(vise, { x: p.x, z: p.z, tangage: p.tangage, cap: cam.cap + angle(p.cap - cam.cap) })
    cible.copy(p.vise)
  }
  function viser (i) {
    const p = poses[i]
    if (!p) return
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
  function adapter (duree) {
    durees.push(duree)
    if (durees.length < 40) return
    const moyenne = durees.reduce((a, b) => a + b) / durees.length
    durees.length = 0
    if (moyenne > 25 && ratio > 0.6) {
      ratio = Math.max(0.6, ratio - 0.25)
      renderer.setPixelRatio(ratio)
    }
  }
  function image (t) {
    boucle = 0
    const ecart = t - t0
    const dt = Math.min(0.1, ecart / 1000); t0 = t
    const k = 1 - Math.exp(-dt * (chemin.length ? 3.6 : 2.4))
    for (const c of ['x', 'z', 'cap', 'tangage']) cam[c] += (vise[c] - cam[c]) * k
    if (chemin.length && Math.hypot(vise.x - cam.x, vise.z - cam.z) < 0.6 && Math.abs(vise.cap - cam.cap) < 0.35) prendre(chemin.shift())
    camera.position.set(cam.x, YEUX, cam.z)
    camera.rotation.y = cam.cap - souris.x * 0.12
    camera.rotation.x = cam.tangage + 0.03 - souris.y * 0.06
    projecteur.position.set(cam.x, HAUTEUR - 0.2, cam.z)
    projecteur.target.position.lerp(cible, Math.min(1, k * 2))
    lanterne.position.set(cam.x, HAUTEUR - 0.6, cam.z)

    const ambiance = !calme && !logiciel && t - activite < 20000
    let anime = chemin.length > 0 || ['x', 'z', 'cap', 'tangage'].some(c => Math.abs(vise[c] - cam[c]) > 0.002) || projecteur.target.position.distanceTo(cible) > 0.01
    for (const m of medaillons.values()) {
      m.opacite += (m.cible - m.opacite) * k
      const vacille = m.cible < 1 && ambiance ? 0.12 * Math.sin(t / 380 + m.disque.position.z) : 0
      m.face.opacity = m.tranche.opacity = Math.max(0.12, m.opacite + vacille)
      m.eclat = Math.max(0, m.eclat - dt * 0.8)
      m.face.emissive.setRGB(m.eclat * 0.5, m.eclat * 0.9, m.eclat)
      if (Math.abs(m.cible - m.opacite) > 0.002 || m.eclat > 0) anime = true
    }
    // Ambiance (poussière, sphère, souvenirs qui vacillent) : 30 images/s au plus,
    // et arrêt complet après 20 s sans interaction. Sobriété énergétique.
    const actif = anime && (chemin.length > 0 || ['x', 'z', 'cap'].some(c => Math.abs(vise[c] - cam[c]) > 0.002))
    if (ambiance) {
      temps.value = t / 1000
      sphere.position.y = 1.45 + Math.sin(t / 900) * 0.06
    }
    if (actif || t - dernierRendu > 32) {
      renderer.render(scene, camera)
      if (actif && dernierRendu) adapter(ecart)
      dernierRendu = t
    }
    if ((anime || ambiance) && !horsEcran) boucle = requestAnimationFrame(image)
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

  function bouge (ev) {
    if (calme) return
    const r = canvas.getBoundingClientRect()
    souris.set(((ev.clientX - r.left) / r.width) * 2 - 1, ((ev.clientY - r.top) / r.height) * 2 - 1)
    reveiller()
  }
  const rayon = new Raycaster()
  function clic (ev) {
    const r = canvas.getBoundingClientRect()
    rayon.setFromCamera(new Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1), camera)
    const touche = rayon.intersectObjects(cliquables, false)[0]
    if (touche) surClic(touche.object.userData.etape)
  }
  canvas.addEventListener('pointermove', bouge)
  canvas.addEventListener('click', clic)

  function ecrireVitrine (texte) {
    if (!vitrine) return
    const g = vitrine.toile.getContext('2d')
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
    /** Gardien-Air de la salle r : { alerte, lignes } (3 lignes de mesures). */
    capteur (r, etat) {
      const c = capteurs[r]
      if (!c) return
      dessinerCapteur(c.ecran.getContext('2d'), 256, 288, etat)
      c.texEcran.needsUpdate = true
      const couleur = etat.alerte ? '#ff5a4a' : '#3ddc84'
      c.led.material.color.set(couleur); c.led.material.emissive.set(couleur)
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
      taille.disconnect(); visibilite.disconnect()
      canvas.removeEventListener('pointermove', bouge); canvas.removeEventListener('click', clic)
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

