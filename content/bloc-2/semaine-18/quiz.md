Seuil : 70

## Question 1

Type : choix unique
Thème : Les k plus proches voisins
Difficulté : facile

Que fait la méthode `fit` d'un `KNeighborsClassifier` ?

- [ ] Elle apprend un coefficient par variable.
- [x] Elle mémorise les exemples d'entraînement (éventuellement dans une structure de recherche).
- [ ] Elle calcule les vecteurs de support.
- [ ] Elle estime la moyenne et la variance de chaque variable dans chaque classe.

### Explication

Les k plus proches voisins n'ont pas de paramètres à apprendre : tout le travail se fait à la prédiction, en cherchant les exemples les plus proches.

## Question 2

Type : choix unique
Thème : Les k plus proches voisins
Difficulté : moyen

Un 1-plus-proche-voisin obtient 100 % sur l'entraînement et 92 % en validation croisée. Que faut-il essayer ?

- [ ] Diminuer $k$.
- [x] Augmenter $k$.
- [ ] Évaluer sur l'entraînement plutôt qu'en validation croisée.
- [ ] Ajouter des variables de bruit.

### Explication

Avec $k = 1$, le modèle a une forte variance : il recopie chaque point, bruit compris. Augmenter $k$ lisse la frontière ; on choisit la valeur par validation croisée.

## Question 3

Type : vrai ou faux
Thème : Les k plus proches voisins
Difficulté : moyen
Réponse : vrai

Si une variable est mesurée en grammes et une autre en kilogrammes, les k plus proches voisins sans standardisation sont presque uniquement guidés par la variable en grammes.

### Explication

La distance additionne les écarts de toutes les variables : celle qui a les plus grandes valeurs numériques domine. On standardise les variables d'unités différentes.

## Question 4

Type : choix unique
Thème : Le classifieur bayésien naïf
Difficulté : facile

Quelle hypothèse fait le classifieur bayésien naïf ?

- [ ] Les classes sont également probables.
- [ ] Les variables suivent toutes une loi normale.
- [x] Les variables sont indépendantes sachant la classe.
- [ ] Les classes sont linéairement séparables.

### Explication

Il suppose $P(x_1, \dots, x_d \mid c) = \prod_j P(x_j \mid c)$ : il suffit alors d'estimer chaque loi séparément, en comptant.

## Question 5

Type : numérique
Thème : Le classifieur bayésien naïf
Difficulté : moyen
Réponse : 0,6
Tolérance : 0,01

Deux classes également probables. Un mot a une probabilité de 0,03 dans les spams et de 0,02 dans les messages normaux. Un message ne contient que ce mot. Quelle est la probabilité qu'il soit un spam ?

### Explication

$\dfrac{0{,}5 \times 0{,}03}{0{,}5 \times 0{,}03 + 0{,}5 \times 0{,}02} = \dfrac{0{,}03}{0{,}05} = 0{,}6$.

## Question 6

Type : choix unique
Thème : Le classifieur bayésien naïf
Difficulté : moyen

À quoi sert le lissage de Laplace ?

- [ ] À accélérer l'entraînement.
- [x] À éviter qu'un mot jamais vu dans une classe rende cette classe impossible.
- [ ] À rendre les variables indépendantes.
- [ ] À standardiser les comptes de mots.

### Explication

Sans lissage, un mot absent d'une classe à l'entraînement a une probabilité nulle, et le produit entier s'annule. Ajouter une occurrence fictive à chaque mot évite les zéros.

## Question 7

Type : choix unique
Thème : SVM et marge maximale
Difficulté : facile

Que sont les vecteurs de support d'une SVM ?

- [ ] Les coefficients du vecteur $\vec{w}$.
- [x] Les points d'entraînement sur le bord de la marge, dans la marge ou mal classés.
- [ ] Tous les points d'entraînement.
- [ ] Les points les plus éloignés de la frontière.

### Explication

La solution ne dépend que de ces points : on pourrait supprimer tous les autres sans changer la frontière.

## Question 8

Type : numérique
Thème : SVM et marge maximale
Difficulté : moyen
Réponse : 0,4
Tolérance : 0,01

Une SVM linéaire a pour vecteur $\vec{w} = (3, 4)$. Quelle est la largeur de sa marge, $\dfrac{2}{\|\vec{w}\|}$ ?

### Explication

$\|\vec{w}\| = \sqrt{9 + 16} = 5$, donc la largeur de la bande vaut $\dfrac{2}{5} = 0{,}4$.

## Question 9

Type : choix unique
Thème : SVM et marge maximale
Difficulté : moyen

Dans une SVM à marge souple, que se passe-t-il quand on augmente fortement $C$ ?

- [ ] La marge s'élargit et le nombre de vecteurs de support augmente.
- [x] La marge se resserre pour classer correctement presque tous les points d'entraînement, au risque de surapprendre.
- [ ] Le modèle devient non linéaire.
- [ ] Les probabilités deviennent mieux calibrées.

### Explication

$C$ pénalise les violations de la marge : un grand $C$ les rend très coûteuses. C'est l'inverse d'une force de régularisation.

## Question 10

Type : choix unique
Thème : L’astuce du noyau
Difficulté : moyen

Qu'est-ce que l'astuce du noyau ?

- [ ] Ajouter explicitement toutes les variables polynomiales avant d'entraîner.
- [x] Remplacer chaque produit scalaire par une fonction $K(\vec{x}, \vec{z})$ égale à un produit scalaire dans un espace plus grand, sans construire cet espace.
- [ ] Sélectionner les variables les plus utiles.
- [ ] Réduire la dimension des données.

### Explication

La SVM n'utilise les données qu'à travers des produits scalaires : un noyau les calcule directement dans l'espace transformé, même de dimension infinie.

## Question 11

Type : numérique
Thème : L’astuce du noyau
Difficulté : moyen
Réponse : 16
Tolérance : 0

Que vaut le noyau polynomial $K(\vec{x}, \vec{z}) = (\vec{x} \cdot \vec{z} + 1)^2$ pour $\vec{x} = (1, 1)$ et $\vec{z} = (2, 1)$ ?

### Explication

$\vec{x} \cdot \vec{z} = 2 + 1 = 3$, donc $K = (3 + 1)^2 = 16$.

## Question 12

Type : choix unique
Thème : L’astuce du noyau
Difficulté : difficile

Une SVM à noyau gaussien a 100 % d'exactitude sur l'entraînement, 80 % en validation croisée, et presque tous les points sont des vecteurs de support. Que faut-il faire ?

- [x] Diminuer $\gamma$ (et éventuellement $C$).
- [ ] Augmenter $\gamma$.
- [ ] Passer à un noyau polynomial de degré 10.
- [ ] Ajouter des variables.

### Explication

Un grand $\gamma$ rend l'influence de chaque point très locale : le modèle encercle chaque exemple et surapprend. Diminuer $\gamma$ lisse la frontière ; on règle $\gamma$ et $C$ ensemble par validation croisée.

## Question 13

Type : choix unique
Thème : Noyaux, RKHS et théorème du représentant
Difficulté : moyen

Que garantit le théorème du représentant pour un problème « perte sur les données + $\lambda\|f\|^2$ » dans un RKHS ?

- [ ] Que la solution est une fonction linéaire.
- [x] Que la solution est une combinaison des $K(\vec{x}_i, \cdot)$ centrées sur les exemples d'entraînement.
- [ ] Que la solution passe exactement par tous les points.
- [ ] Que le problème n'a pas de solution en dimension infinie.

### Explication

La solution s'écrit $f^* = \sum_i \alpha_i K(\vec{x}_i, \cdot)$ : un problème en dimension infinie devient un problème à $n$ inconnues.

## Question 14

Type : vrai ou faux
Thème : Noyaux, RKHS et théorème du représentant
Difficulté : moyen
Réponse : faux

La fonction $K(x, z) = -(x - z)^2$ est un noyau défini positif.

### Explication

Sa matrice de Gram a des valeurs propres négatives (par exemple pour les points 0, 1 et 2) : elle n'est pas semi-définie positive, donc ce n'est pas un noyau.
