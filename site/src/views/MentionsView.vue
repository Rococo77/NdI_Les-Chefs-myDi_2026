<template>
  <h1>Mentions légales, confidentialité et accessibilité</h1>

  <section class="panneau">
    <h2>Éditeur</h2>
    <p>Site réalisé par l’équipe « Les Chefs myDi** » pour la Nuit de l’Info 2026. Projet étudiant, non commercial.</p>
  </section>

  <section class="panneau">
    <h2>Données personnelles et traceurs</h2>
    <p>
      Ce site ne collecte aucune donnée personnelle et ne dépose aucun cookie ni traceur. Il ne charge aucune ressource
      tierce : pas de police externe, pas de vidéo intégrée, pas de mesure d’audience.
    </p>
    <p>
      Vos réglages (niveau de bavardage de Mnémo, progression de l’escape game, carnet de souvenirs, journal du contrôle des places) sont
      enregistrés uniquement dans votre navigateur (<code>localStorage</code>). Ils ne sont jamais transmis. Vous pouvez
      les effacer à tout moment depuis les paramètres de votre navigateur.
    </p>
    <p>
      <strong>Questions posées à Mnémo.</strong> Seulement si vous utilisez le champ « Pose-moi une question », le texte
      de votre question et le titre de la page sont envoyés, via notre serveur, au service OpenRouter, qui le transmet à
      un modèle de langage pour générer la réponse. Rien n’est conservé par le musée. N’y écrivez aucune information
      personnelle. Les réponses sont produites par une IA et peuvent contenir des erreurs. Sans ce champ, rien ne quitte
      votre navigateur.
    </p>
  </section>

  <section class="panneau">
    <h2>Déclaration d’accessibilité</h2>
    <p>
      Ce site vise la conformité au RGAA 4.1 (niveau WCAG 2.1 AA). Un audit interne réalisé le 3 décembre 2026 sur toutes les
      pages n’a relevé aucune non-conformité restante, avec une dérogation : l’année affichée en pied de page change
      d’elle-même. Elle ne porte aucune information utile et reste figée si vous avez demandé la réduction des animations.
    </p>
    <ul>
      <li>Navigation complète au clavier, lien d’évitement, focus visible.</li>
      <li>Raccourcis à une touche désactivables dans les réglages de Mnémo.</li>
      <li>Mesures du laboratoire mises en pause à la demande.</li>
      <li>Thème clair ou sombre selon votre système, contrastes conformes dans les deux.</li>
      <li>Aucune information transmise uniquement par le son ou la couleur.</li>
    </ul>
    <p>Un obstacle ? Signalez-le à l’équipe via le dépôt du projet pour qu’il soit corrigé.</p>
  </section>

  <section class="panneau">
    <h2>Sobriété numérique</h2>
    <p>
      Aucune image matricielle, polices système, pages chargées à la demande, fichiers compressés et mis en cache.
      Les pages sont des fichiers statiques ; le seul code exécuté côté serveur est la courte fonction qui relaie les
      questions posées à Mnémo, appelée uniquement quand vous en posez une.
    </p>
  </section>
</template>
