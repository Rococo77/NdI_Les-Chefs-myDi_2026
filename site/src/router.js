import { createRouter, createWebHistory } from 'vue-router'
import { salleParId } from './data/salles.js'

// Chaque vue est chargée à la demande : la première page ne télécharge que ce qu'elle affiche.
const routes = [
  { path: '/', name: 'accueil', component: () => import('./views/AccueilView.vue'), meta: { titre: 'Accueil' } },
  {
    path: '/salles/:id',
    name: 'salle',
    component: () => import('./views/SalleView.vue'),
    beforeEnter: to => (salleParId(to.params.id) ? true : { name: 'introuvable', params: { chemin: to.path.slice(1).split('/') } })
  },
  { path: '/immersion', name: 'immersion', component: () => import('./views/ImmersionView.vue'), meta: { titre: 'Visite en 3D' } },
  { path: '/collection', name: 'collection', component: () => import('./views/CollectionView.vue'), meta: { titre: 'Collection complète' } },
  { path: '/visite', name: 'visite', component: () => import('./views/VisiteView.vue'), meta: { titre: 'Visite guidée' } },
  { path: '/labo', name: 'labo', component: () => import('./views/LaboView.vue'), meta: { titre: 'Laboratoire de conservation' } },
  { path: '/mentions', name: 'mentions', component: () => import('./views/MentionsView.vue'), meta: { titre: 'Mentions légales et accessibilité' } },
  { path: '/:chemin(.*)*', name: 'introuvable', component: () => import('./views/IntrouvableView.vue'), meta: { titre: 'Salle introuvable' } }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  // Ancre (ex. #escape) : on laisse le temps au composant asynchrone de s'afficher.
  scrollBehavior: to => to.hash
    ? new Promise(resolve => setTimeout(() => resolve({ el: to.hash, behavior: 'smooth' }), 300))
    : { top: 0 }
})

router.afterEach(to => {
  const salle = to.name === 'salle' ? salleParId(to.params.id) : null
  const titre = salle ? salle.nom : to.meta.titre
  document.title = `${titre} · Musée des réussites de l’Humanité`
})

export default router
