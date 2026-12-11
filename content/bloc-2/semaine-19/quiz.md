Seuil : 70

## Question 1

Type : numérique
Thème : Les arbres de décision
Difficulté : facile
Réponse : 0,32
Tolérance : 0,005

Un nœud contient 10 exemples : 8 de la classe A et 2 de la classe B. Que vaut son indice de Gini, $1 - \sum_k p_k^2$ ?

### Explication

$1 - 0{,}8^2 - 0{,}2^2 = 1 - 0{,}64 - 0{,}04 = 0{,}32$.

## Question 2

Type : vrai ou faux
Thème : Les arbres de décision
Difficulté : moyen
Réponse : faux

Il faut standardiser les variables avant d'entraîner un arbre de décision.

### Explication

Chaque question ne porte que sur une variable, sous la forme « $x_j \leq s$ ? » : changer d'unité déplace le seuil sans changer les groupes obtenus. Les arbres n'ont pas besoin de standardisation.

## Question 3

Type : choix unique
Thème : Les arbres de décision
Difficulté : moyen

Un arbre sans limite de profondeur obtient 100 % sur l'entraînement et 85 % en validation croisée. Quel réglage essayer en premier ?

- [ ] Augmenter la profondeur.
- [x] Limiter la profondeur ou imposer un nombre minimal d'exemples par feuille.
- [ ] Standardiser les variables.
- [ ] Ajouter des variables de bruit.

### Explication

L'arbre surapprend (forte variance) : on réduit sa complexité avec `max_depth`, `min_samples_leaf` ou l'élagage `ccp_alpha`, choisis par validation croisée.

## Question 4

Type : choix unique
Thème : Bagging et forêts aléatoires
Difficulté : facile

Qu'est-ce qui distingue une forêt aléatoire d'un simple bagging d'arbres ?

- [ ] Les arbres sont entraînés les uns après les autres.
- [x] À chaque nœud, seul un sous-ensemble aléatoire de variables est considéré.
- [ ] Les arbres sont des souches.
- [ ] Les exemples mal classés reçoivent plus de poids.

### Explication

Le tirage des variables à chaque nœud décorrèle les arbres, ce qui rend leur moyenne plus efficace. L'entraînement séquentiel et la repondération des exemples mal classés caractérisent le boosting.

## Question 5

Type : numérique
Thème : Bagging et forêts aléatoires
Difficulté : moyen
Réponse : 0,37
Tolérance : 0,01

Pour un grand nombre d'exemples, quelle proportion des exemples reste hors d'un échantillon bootstrap (exemples « hors sac ») ? Donnez la valeur avec deux décimales.

### Explication

La probabilité qu'un exemple ne soit jamais tiré vaut $\left(1 - \tfrac{1}{n}\right)^n$, qui tend vers $e^{-1} \approx 0{,}37$.

## Question 6

Type : vrai ou faux
Thème : Bagging et forêts aléatoires
Difficulté : moyen
Réponse : faux

Augmenter le nombre d'arbres d'une forêt aléatoire finit par la faire surapprendre.

### Explication

Les arbres sont indépendants et moyennés : en ajouter rend la moyenne plus stable sans rendre le modèle plus complexe. Le gain s'arrête vite, mais il n'y a pas de surapprentissage.

## Question 7

Type : choix unique
Thème : Le boosting
Difficulté : facile

Dans le gradient boosting avec l'erreur quadratique, sur quoi chaque nouvel arbre est-il entraîné ?

- [ ] Sur un échantillon bootstrap des données.
- [x] Sur les résidus du modèle actuel.
- [ ] Sur les exemples bien classés.
- [ ] Sur un sous-ensemble aléatoire de variables uniquement.

### Explication

Les résidus $y_i - F(\vec{x}_i)$ sont l'opposé du gradient de l'erreur quadratique : chaque arbre corrige ce que les précédents n'expliquent pas.

## Question 8

Type : choix unique
Thème : Le boosting
Difficulté : moyen

On divise le taux d'apprentissage d'un gradient boosting par 10. Que faut-il faire du nombre d'arbres ?

- [ ] Le diviser par 10.
- [ ] Le garder identique.
- [x] L'augmenter, de l'ordre d'un facteur 10, et le choisir par arrêt précoce.
- [ ] Le fixer à 1.

### Explication

Chaque arbre ne fait plus qu'un pas dix fois plus petit : il en faut beaucoup plus pour atteindre la même qualité. L'arrêt précoce trouve le bon nombre.

## Question 9

Type : choix unique
Thème : Le boosting
Difficulté : difficile

Pourquoi utilise-t-on des arbres peu profonds dans le boosting ?

- [ ] Parce que les arbres profonds sont impossibles à entraîner séquentiellement.
- [x] Parce que le boosting réduit le biais au fil des arbres : chaque arbre peut rester simple, et des arbres profonds surapprendraient très vite.
- [ ] Parce que les arbres peu profonds ont une forte variance.
- [ ] Parce que le boosting ne fonctionne qu'avec des souches.

### Explication

Le boosting additionne des corrections successives : des arbres faibles, de fort biais, suffisent, et ils rendent l'apprentissage progressif. La profondeur fixe l'ordre des interactions captées.

## Question 10

Type : choix unique
Thème : XGBoost et LightGBM en pratique
Difficulté : moyen

À quoi sert le paramètre `early_stopping_rounds` de XGBoost, utilisé avec `eval_set` ?

- [ ] À limiter la profondeur des arbres.
- [x] À arrêter l'ajout d'arbres quand la métrique de validation ne s'améliore plus depuis un certain nombre d'arbres.
- [ ] À sous-échantillonner les exemples.
- [ ] À accélérer le calcul des histogrammes.

### Explication

On fixe un grand nombre maximal d'arbres ; l'entraînement s'arrête dès que la validation stagne, et le modèle garde le meilleur nombre d'arbres.

## Question 11

Type : vrai ou faux
Thème : XGBoost et LightGBM en pratique
Difficulté : moyen
Réponse : vrai

XGBoost et LightGBM peuvent être entraînés sur des données contenant des valeurs manquantes, sans imputation préalable.

### Explication

À chaque découpage, les exemples dont la valeur manque sont envoyés dans la branche qui réduit le plus la perte.

## Question 12

Type : choix unique
Thème : XGBoost et LightGBM en pratique
Difficulté : difficile

Un modèle LightGBM réglé par arrêt précoce obtient une AUC de 0,90 sur le jeu de validation et de 0,87 sur le test. Que faut-il annoncer ?

- [ ] 0,90, car c'est le meilleur score.
- [ ] La moyenne des deux, 0,885.
- [x] 0,87 : le jeu de validation a servi à choisir le modèle, son score est optimiste.
- [ ] Ni l'un ni l'autre : seule l'exactitude d'entraînement compte.

### Explication

Le jeu de validation a servi à fixer le nombre d'arbres (et souvent d'autres réglages) : c'est un score de sélection. Seul le test, utilisé une fois, estime la performance future.

## Question 13

Type : choix unique
Thème : XGBoost et LightGBM en pratique
Difficulté : moyen

Dans LightGBM, quel paramètre contrôle principalement la taille de chaque arbre ?

- [ ] `learning_rate`
- [x] `num_leaves`
- [ ] `n_estimators`
- [ ] `subsample`

### Explication

LightGBM fait pousser ses arbres feuille par feuille, jusqu'à `num_leaves` feuilles. Trop de feuilles sur un petit jeu de données conduit au surapprentissage.
