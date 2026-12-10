# Soutenance NOMAD — aide-mémoire 10 minutes

## 0:00–2:00 — Présentation
« NOMAD est un compagnon de voyage qui réunit trois besoins simples : découvrir une destination, planifier un voyage et suivre son budget. Pour le MVP, les données personnelles sont conservées sur le téléphone. »

## 2:00–6:00 — Démonstration
1. Discover : rechercher Japan, ouvrir la fiche et ajouter aux favoris.
2. Journey : créer un voyage au Japon en choisissant le favori, saisir les dates et un budget.
3. Wallet : ajouter une dépense et montrer la mise à jour du solde.
4. Profile : afficher les statistiques et modifier un style de voyage.

## 6:00–9:00 — Visite du code
- `ExploreScreen.js` : `useState`, `useEffect`, `useMemo`, `FlatList`, filtres et API.
- `WalletScreen.js` : calcul de total/solde et chargement du taux.
- `currencyApi.js` : requête HTTP, vérification de réponse, délai maximal et erreurs.
- `walletStorage.js` / `journeyStorage.js` / `profileStorage.js` : lecture et écriture AsyncStorage.
- `AppNavigator.js` : quatre onglets et passage des écrans.

## 9:00–10:00 — Questions
Garder une minute pour les questions. Ne pas lancer une installation ou un téléchargement pendant la soutenance; démarrer Expo avant le passage et prévoir une courte vidéo de secours.

## Questions techniques à savoir expliquer

**À quoi sert `useState` ?**  
À conserver une valeur entre les rendus et à déclencher un nouvel affichage lorsqu'elle change.

**À quoi sert `useEffect` ?**  
À lancer un effet après un rendu, par exemple lire AsyncStorage au montage ou charger un taux lorsque la devise sélectionnée change. Le tableau de dépendances définit les changements qui relancent l'effet.

**Pourquoi `FlatList` plutôt qu'un `map` dans un `ScrollView` ?**  
FlatList virtualise les éléments et n'affiche pas toute une grande liste en une seule fois.

**Pourquoi `AsyncStorage` ?**  
Pour conserver les favoris, dépenses, voyages et préférences sur le téléphone. Ce n'est pas une base distante ni un système de compte.

**Que se passe-t-il sans Internet ?**  
Le catalogue local de destinations reste disponible. Les taux Frankfurter affichent un état d'erreur plutôt qu'une valeur inventée.

**Le taux affiché est-il un taux bancaire garanti ?**  
Non. C'est un taux de référence indicatif, pas une promesse de taux appliqué par une banque ou une carte.
