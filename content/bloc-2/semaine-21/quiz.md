Seuil : 70

## Question 1

Type : choix unique
Thème : Préparer les données : encodage, variables et pipelines
Difficulté : facile

Pour une régression linéaire, quel encodage convient à une variable « quartier » sans ordre naturel, avec une quarantaine de modalités ?

- [x] Le one-hot (une colonne de 0 et de 1 par quartier).
- [ ] L'encodage ordinal (un entier par quartier, dans l'ordre alphabétique).
- [ ] Laisser le nom du quartier tel quel.
- [ ] Remplacer chaque quartier par sa longueur en caractères.

### Explication

L'encodage ordinal impose un ordre et des écarts arbitraires : un modèle linéaire en tirerait une pente absurde. Le one-hot donne à chaque quartier son propre coefficient. L'encodage par la cible (avec `TargetEncoder`) est une alternative, surtout quand les modalités sont très nombreuses.

## Question 2

Type : vrai ou faux
Thème : Préparer les données : encodage, variables et pipelines
Difficulté : moyen
Réponse : faux

Remplacer chaque modalité par la moyenne de la cible calculée sur toutes les données d'entraînement, puis entraîner le modèle sur ces données, est sans danger tant que le test n'a pas servi au calcul.

### Explication

Chaque exemple d'entraînement contribue à la moyenne de sa propre modalité : son code contient une partie de sa réponse, surtout pour les modalités rares. Le modèle s'en sert et généralise mal. `TargetEncoder` procède par ajustement croisé pour l'éviter.

## Question 3

Type : numérique
Thème : Préparer les données : encodage, variables et pipelines
Difficulté : moyen
Réponse : 1,73
Tolérance : 0,01

On code le mois $m$ par $\left(\cos \tfrac{2\pi(m - 1)}{12}, \sin \tfrac{2\pi(m - 1)}{12}\right)$. Quelle est la distance euclidienne entre janvier ($m = 1$) et mai ($m = 5$) ? Arrondissez au centième.

### Explication

Janvier est en $(1 ; 0)$, mai en $\left(\cos \tfrac{2\pi}{3}, \sin \tfrac{2\pi}{3}\right) \approx (-0{,}5 ; 0{,}866)$. La distance vaut $\sqrt{1{,}5^2 + 0{,}866^2} = \sqrt{3} \approx 1{,}73$. Deux mois opposés (janvier et juillet) sont à distance 2, deux mois voisins à environ 0,52.

## Question 4

Type : choix multiples
Thème : Préparer les données : encodage, variables et pipelines
Difficulté : moyen

Quelles affirmations sur les valeurs manquantes sont justes ?

- [x] Si une valeur manque plus souvent pour certains exemples, le fait de manquer peut être informatif.
- [x] `SimpleImputer(add_indicator=True)` ajoute une colonne qui signale les valeurs imputées.
- [x] `HistGradientBoostingRegressor` accepte directement les valeurs manquantes.
- [ ] Il faut toujours supprimer les exemples qui ont une valeur manquante.

### Explication

Supprimer les exemples incomplets perd des données et peut biaiser l'échantillon, surtout quand l'absence est liée à la cible. On impute dans le pipeline, avec un indicateur si l'absence est informative, ou l'on laisse les arbres à histogrammes gérer les manquants.

## Question 5

Type : choix unique
Thème : La recherche d’hyperparamètres
Difficulté : facile

Pourquoi la recherche aléatoire fait-elle souvent mieux que la recherche en grille, à nombre d'essais égal ?

- [ ] Parce qu'elle essaie toujours les meilleures valeurs en premier.
- [x] Parce qu'elle essaie plus de valeurs différentes de chaque hyperparamètre, alors que souvent un ou deux seulement comptent.
- [ ] Parce qu'elle n'utilise pas de validation croisée.
- [ ] Parce qu'elle explore moins l'espace de recherche.

### Explication

Avec 27 essais, une grille $3 \times 3 \times 3$ n'essaie que 3 valeurs de chaque hyperparamètre ; 27 tirages aléatoires en essaient 27. Quand un seul hyperparamètre compte vraiment, c'est un net avantage (Bergstra et Bengio, 2012).

## Question 6

Type : numérique
Thème : La recherche d’hyperparamètres
Difficulté : moyen
Réponse : 1 296
Tolérance : 0

Une grille comporte 6 valeurs pour chacun de 4 hyperparamètres. Combien de combinaisons faut-il évaluer ?

### Explication

$6^4 = 1\,296$ combinaisons, soit 6 480 entraînements avec une validation croisée à 5 plis. Le coût d'une grille croît exponentiellement avec le nombre d'hyperparamètres.

## Question 7

Type : choix unique
Thème : La recherche d’hyperparamètres
Difficulté : moyen

Comment tirer le taux d'apprentissage d'un gradient boosting dans une recherche aléatoire entre 0,001 et 1 ?

- [ ] Selon une loi uniforme sur $[0{,}001 ; 1]$.
- [x] Selon une loi log-uniforme sur $[0{,}001 ; 1]$.
- [ ] Toujours à la valeur par défaut, 0,1.
- [ ] Selon une loi normale centrée en 0,5.

### Explication

Le taux varie sur trois ordres de grandeur. Avec une loi uniforme, 90 % des tirages tomberaient entre 0,1 et 1, et l'on n'essaierait presque jamais de petits taux. La loi log-uniforme donne autant de chances à chaque ordre de grandeur.

## Question 8

Type : vrai ou faux
Thème : La recherche d’hyperparamètres
Difficulté : difficile
Réponse : vrai

Après avoir essayé 60 réglages, le meilleur score de validation croisée tend à surestimer la performance du modèle retenu sur des données nouvelles.

### Explication

Parmi 60 réglages, le meilleur est aussi celui qui a eu le plus de chance sur ces plis. Son score est biaisé favorablement. On estime honnêtement la performance avec un test jamais utilisé pour choisir, ou par validation croisée imbriquée.

## Question 9

Type : choix unique
Thème : Interpréter un modèle et se méfier des causes
Difficulté : facile

Que mesure l'importance par permutation d'une variable ?

- [x] La dégradation du score quand on mélange les valeurs de cette variable dans les données d'évaluation.
- [ ] L'effet causal de cette variable sur la cible.
- [ ] Le nombre de fois où la variable apparaît dans les arbres.
- [ ] La corrélation entre la variable et la cible.

### Explication

On casse le lien entre la variable et la cible en la mélangeant, et l'on mesure ce que le modèle y perd. C'est une mesure de ce que **le modèle utilise**, pas de l'effet de la variable dans le monde.

## Question 10

Type : choix unique
Thème : Interpréter un modèle et se méfier des causes
Difficulté : moyen

La surface et le nombre de pièces sont corrélés à 0,87. Dans un modèle qui utilise les deux, l'importance par permutation du nombre de pièces est faible. Que peut-on en conclure ?

- [ ] Le nombre de pièces n'a aucun lien avec le loyer.
- [x] Pas grand-chose : la surface porte presque la même information, et le modèle peut s'en passer tant qu'il a la surface.
- [ ] Il faut supprimer le nombre de pièces de toute analyse.
- [ ] Le modèle est mal entraîné.

### Explication

Les variables corrélées se partagent l'importance. Dans le cours, sans la surface, l'importance du nombre de pièces bondit de 4 885 à 33 832 FCFA. Une faible importance ne prouve pas qu'une information est inutile.

## Question 11

Type : choix multiples
Thème : Interpréter un modèle et se méfier des causes
Difficulté : moyen

Dans les données, les immeubles avec gardien ont des loyers 48 % plus élevés, mais à quartier égal, la différence disparaît. Quelles affirmations sont justes ?

- [x] Le quartier est un facteur de confusion.
- [x] Embaucher un gardien ne ferait pas monter le loyer de 48 %.
- [ ] Le gardien est la cause principale des loyers élevés.
- [x] Un modèle prédictif sans la variable quartier peut utiliser le gardien comme indice utile.

### Explication

Les quartiers chers ont plus souvent un gardien et des loyers plus élevés : l'association passe par le quartier. Le gardien reste un bon indice pour prédire quand le quartier manque, mais ce n'est pas un levier d'action.

## Question 12

Type : numérique
Thème : Interpréter un modèle et se méfier des causes
Difficulté : difficile
Réponse : 0,6
Tolérance : 0,005

Un modèle de régression a une valeur de base de 10 (la prédiction moyenne). Pour une annonce, les valeurs de Shapley valent $+3{,}2$ pour la surface, $-1{,}1$ pour l'étage et $+0{,}5$ pour le quartier, et la prédiction vaut 13,2. Que vaut la contribution de la seule variable restante, le mois ?

### Explication

Les valeurs de Shapley s'additionnent exactement : $10 + 3{,}2 - 1{,}1 + 0{,}5 + c = 13{,}2$, d'où $c = 0{,}6$.

## Question 13

Type : choix unique
Thème : Une expérience reproductible
Difficulté : facile

À quoi sert l'empreinte SHA-256 d'un fichier de données notée dans un journal d'expériences ?

- [ ] À compresser le fichier.
- [ ] À chiffrer les données personnelles.
- [x] À vérifier que les données utilisées sont exactement les mêmes : elle change dès qu'un seul octet change.
- [ ] À fixer la graine aléatoire.

### Explication

L'empreinte identifie le contenu exact du fichier. Deux expériences avec la même empreinte ont utilisé les mêmes données ; un fichier corrigé, même légèrement, en a une autre.

## Question 14

Type : choix multiples
Thème : Une expérience reproductible
Difficulté : moyen

Quelles pratiques rendent une expérience reproductible ?

- [x] Fixer `random_state` dans le découpage, la validation croisée et les modèles.
- [x] Figer les versions des bibliothèques dans un fichier versionné avec le code.
- [x] Rejouer le notebook de bout en bout avant de rapporter un résultat.
- [ ] Modifier les données brutes à la main pour corriger les erreurs repérées.

### Explication

Les données brutes ne se modifient jamais à la main : on écrit le nettoyage dans un script, pour qu'il soit refait à l'identique. Les trois autres pratiques maîtrisent le hasard, l'environnement et le code.

## Question 15

Type : choix unique
Thème : Une expérience reproductible
Difficulté : difficile

Deux modèles sont comparés sur les mêmes 10 découpages. Les erreurs de test varient d'une graine à l'autre avec un écart-type d'environ 1 100 FCFA, mais le modèle A bat le modèle B pour les 10 graines, de 1 600 FCFA en moyenne (écart-type des différences : 775). Que conclure ?

- [ ] Rien : la variabilité entre graines dépasse l'écart moyen.
- [x] A est meilleur : la comparaison appariée élimine la variabilité commune aux deux modèles.
- [ ] B est meilleur, car sa variabilité est plus grande.
- [ ] Il faut d'abord utiliser une seule graine pour trancher.

### Explication

La difficulté d'un découpage touche les deux modèles de la même façon ; elle s'annule dans la différence. L'erreur type de la différence moyenne vaut $775/\sqrt{10} \approx 245$ FCFA, et l'écart de 1 600 en vaut plus de six : la conclusion est solide, pour ces données.
