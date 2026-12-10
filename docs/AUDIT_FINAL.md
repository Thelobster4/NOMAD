# NOMAD — Audit final par rapport au barème

Cet audit vérifie la structure et les fonctionnalités déclarées dans le code livré. Il ne remplace pas un lancement propre sur un autre ordinateur ni une soutenance chronométrée.

| Critère du professeur | État du projet | À faire avant le rendu |
|---|---|---|
| Exigences techniques — 4 pts | Les 7 éléments sont présents dans les écrans et services. | Les démontrer explicitement pendant la démo. |
| Qualité du code — 2 pts | Écrans, composants, navigation, thème et stockage sont séparés. | Être capable d'expliquer un composant et un service au hasard. |
| Originalité — 4 pts | Découverte mondiale + budget de voyage + planification simple. | Expliquer le problème résolu et le public visé. |
| Ergonomie / design — 2 pts | Thème Desert Luxury, états vides/chargement/erreur, modales clavier-adaptées. | Retester les formulaires sur iPhone et Android si possible. |
| Présentation / démo / livrables — 2 pts | README et plan de démonstration inclus. | Ajouter 3 à 5 captures réelles et publier le dépôt Git. |
| Réponses aux questions — 6 pts | Les notions utilisées restent volontairement classiques. | Réviser `useState`, `useEffect`, `FlatList`, API, AsyncStorage et props. |

## Risques repérés et corrections

- La liste Discover utilise désormais un `renderItem` stable, un composant de carte mémorisé et des paramètres de rendu par lots.
- Le formulaire Wallet est devenu défilable lorsque le clavier est ouvert.
- Les appels Frankfurter ont un délai maximal de 10 secondes.
- Le README décrit maintenant les quatre modules, les API et les limites réelles du MVP.
- Les dépendances natives utilisées par les imports sont déclarées dans `package.json`.

## Limites assumées du MVP

- Le Wallet conserve un budget et des dépenses en EUR. Le panneau de devises affiche des taux de référence, il ne stocke pas de soldes multidevises.
- L'enrichissement live de Discover via REST Countries est facultatif et nécessite une clé; le catalogue intégré permet une utilisation hors ligne.
- Les voyages et profils sont stockés localement, sans synchronisation entre appareils.
- NOMAD n'exécute ni paiements ni réservations.

## Tests

Les tests manuels Wallet (6/6), Journey (6/6) et Profile ont été déclarés réussis par l'utilisateur dans la conversation. Après cette passe d'optimisation, rejouer la checklist du README avant de soumettre. Aucun score n'est garanti: la note dépend aussi de la démonstration et des réponses orales.
