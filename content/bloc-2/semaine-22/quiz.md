Seuil : 70

## Question 1

Type : choix unique
Thème : Cadrer un problème et choisir une métrique
Difficulté : facile

On veut choisir les 20 % de points d'eau à visiter en priorité pour trouver le plus de pannes. Quelle mesure reflète le mieux cette décision ?

- [ ] L'exactitude du modèle.
- [x] Le rappel et la précision quand on visite les 20 % de points jugés les plus à risque.
- [ ] Le coefficient de détermination $R^2$.
- [ ] Le nombre de variables du modèle.

### Explication

La décision est de visiter une part fixée des points : ce qui compte, c'est la part des pannes trouvées (rappel) et la part de visites utiles (précision) à ce budget. L'exactitude est trompeuse quand la classe d'intérêt est minoritaire.

## Question 2

Type : numérique
Thème : Cadrer un problème et choisir une métrique
Difficulté : facile
Réponse : 0,272
Tolérance : 0,001

Dans l'inventaire de 2016, 4 906 points sur 18 014 sont en panne. Quelle PR-AUC obtiendrait, en moyenne, un classement des points au hasard ? Donnez trois décimales.

### Explication

Au hasard, la précision reste égale à la proportion de positifs quel que soit le rappel : $4\,906 / 18\,014 \approx 0{,}272$. C'est la référence à laquelle on compare la PR-AUC d'un modèle.

## Question 3

Type : vrai ou faux
Thème : Cadrer un problème et choisir une métrique
Difficulté : moyen
Réponse : faux

Pour prédire la panne d'un point d'eau avant de le visiter, on peut utiliser toutes les colonnes de l'inventaire, y compris celles remplies pendant la visite, puisqu'elles sont dans le fichier.

### Explication

On n'utilise que l'information disponible au moment de la prédiction, c'est-à-dire avant la visite. Les colonnes remplies pendant la visite (mode de paiement, qualité de l'eau, état détaillé) n'existent pas encore : les utiliser est une fuite.

## Question 4

Type : choix unique
Thème : Cadrer un problème et choisir une métrique
Difficulté : moyen

Le modèle servira à prioriser les visites dans des chefferies qui n'ont pas servi à l'apprentissage. Quel schéma de validation imite cet usage ?

- [ ] Une validation croisée aléatoire à 5 plis.
- [x] Une validation croisée par groupes, avec tous les points d'une chefferie dans le même pli.
- [ ] Une évaluation sur les données d'entraînement.
- [ ] Une validation temporelle sur les mois du relevé.

### Explication

Seule une validation par chefferie évalue le modèle sur des chefferies qu'il n'a jamais vues. Une validation aléatoire place des voisins de part et d'autre et peut flatter le modèle.

## Question 5

Type : choix multiples
Thème : Explorer et préparer les données
Difficulté : moyen

Quels indices doivent faire soupçonner une fuite de cible dans une colonne ?

- [x] La colonne seule prédit la cible presque parfaitement.
- [x] Elle est manquante presque uniquement pour une des deux classes.
- [x] Elle est remplie pendant l'événement qu'on cherche à prédire, ou calculée à partir de la cible.
- [ ] Elle a beaucoup de modalités différentes.

### Explication

Une forte cardinalité pose des questions d'encodage, pas de fuite. Les trois autres indices sont des signaux d'alerte, à vérifier en se demandant si l'information est connue au moment de la prédiction.

## Question 6

Type : numérique
Thème : Explorer et préparer les données
Difficulté : moyen
Réponse : 99,5
Tolérance : 0,1

Parmi les 4 875 points où la colonne `pay_clean` manque, 4 853 sont en panne. Quelle est la part de points en panne parmi eux, en pourcentage (une décimale) ?

### Explication

$4\,853 / 4\,875 \approx 99{,}5$ %. La question du paiement n'était posée que si le point donnait de l'eau : l'absence de réponse révèle la panne. C'est une fuite par les valeurs manquantes.

## Question 7

Type : choix unique
Thème : Explorer et préparer les données
Difficulté : moyen

On joint un fichier d'une ligne par chefferie à 18 014 points d'eau, et l'on obtient 54 042 lignes. Que s'est-il passé ?

- [ ] La jointure a ajouté de nouveaux points d'eau.
- [x] Le fichier joint contient des doublons : chaque chefferie y apparaît plusieurs fois, et chaque point est dupliqué.
- [ ] Les chefferies manquantes ont été remplies par des zéros.
- [ ] Rien d'anormal : une jointure multiplie toujours les lignes.

### Explication

Une jointure sur une clé qui devrait être unique ne doit pas changer le nombre de lignes. Ici, 306 des 478 lignes du fichier sont des copies exactes : chaque point est triplé. On vérifie toujours le nombre de lignes avant et après une jointure.

## Question 8

Type : vrai ou faux
Thème : Explorer et préparer les données
Difficulté : difficile
Réponse : vrai

Joindre à chaque point d'eau la part de points en panne de sa chefferie, calculée sur l'inventaire même qu'on cherche à prédire, revient à faire un encodage par la cible sans ajustement croisé.

### Explication

Cette part est une moyenne de la cible par chefferie, qui inclut le point lui-même et ses voisins du test : c'est l'encodage par la cible fait à la main, que la semaine 21 a montré dangereux.

## Question 9

Type : choix unique
Thème : Établir une référence et comparer des modèles
Difficulté : facile

Pourquoi évaluer une règle simple, comme « donner à chaque point le taux de panne de son district », avant les modèles complexes ?

- [ ] Parce qu'elle est toujours meilleure qu'un modèle.
- [x] Pour savoir ce qu'un modèle complexe apporte réellement par rapport à une règle qu'un responsable appliquerait à la main.
- [ ] Parce que scikit-learn l'exige.
- [ ] Pour remplacer la validation croisée.

### Explication

Un score n'a de sens que comparé à une référence. Si un modèle complexe ne bat pas nettement une règle simple, il ne vaut pas sa complexité.

## Question 10

Type : choix unique
Thème : Établir une référence et comparer des modèles
Difficulté : moyen

En validation aléatoire, une forêt aléatoire obtient une PR-AUC de 0,60 et une régression logistique 0,48. Par chefferie, les deux obtiennent 0,41. Quelle est l'explication la plus probable ?

- [ ] La forêt surapprend les données de test.
- [x] En validation aléatoire, la forêt exploite les points voisins présents dans l'entraînement ; dans une chefferie nouvelle, cet avantage disparaît.
- [ ] La régression logistique est mal réglée.
- [ ] La validation par chefferie contient une fuite.

### Explication

Les points d'eau voisins se ressemblent. Avec la position et la chefferie, la forêt mémorise une géographie fine des pannes, utile pour d'autres points des mêmes villages, inutile ailleurs. Le schéma qui imite l'usage renverse le classement.

## Question 11

Type : numérique
Thème : Établir une référence et comparer des modèles
Difficulté : moyen
Réponse : 1,6
Tolérance : 0,05

En visitant 20 % des points, une visite au hasard tombe sur un point en panne dans 28,2 % des cas ; avec le modèle, dans 45,9 % des cas. Combien de fois plus de pannes trouve-t-on avec le modèle, pour le même nombre de visites ? Arrondissez au dixième.

### Explication

$0{,}459 / 0{,}282 \approx 1{,}6$ : pour le même budget de visites, le modèle permet de trouver, donc de réparer, environ 1,6 fois plus de points en panne.

## Question 12

Type : choix multiples
Thème : Établir une référence et comparer des modèles
Difficulté : difficile

Un modèle entraîné sur l'inventaire de 2016 est appliqué à un relevé de 2010 fait par une autre organisation, où 79 % des points sont en panne. Il y prédit en moyenne 22 % de pannes et sa PR-AUC vaut 0,80. Quelles conclusions sont justes ?

- [x] Sa PR-AUC est à peine supérieure à la référence du hasard (0,79) : il classe mal les points de ce relevé.
- [x] Ses probabilités sont très mal calibrées pour ce relevé.
- [x] Le relevé diffère de celui d'apprentissage (date, organisation, définition du statut) : c'est un changement de distribution.
- [ ] Une PR-AUC de 0,80 prouve que le modèle généralise très bien.

### Explication

Une PR-AUC se compare toujours à la proportion de positifs : 0,80 contre 0,79, c'est presque le hasard. Le rapport doit préciser dans quelles conditions le modèle a été validé, et ne pas promettre ses performances sur des relevés différents.
