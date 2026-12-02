Seuil : 70

## Question 1

Type : choix unique
Thème : NumPy
Difficulté : facile

Pourquoi un calcul NumPy sur un grand tableau est-il beaucoup plus rapide que la même boucle sur une liste Python ?

- [x] Les valeurs sont toutes du même type, rangées côte à côte, et l'opération s'exécute en C sur tout le tableau
- [ ] NumPy répartit automatiquement chaque calcul sur plusieurs ordinateurs
- [ ] NumPy arrondit les nombres pour aller plus vite
- [ ] Les listes Python sont copiées à chaque tour de boucle

### Explication

Un tableau NumPy stocke des valeurs d'un seul type, contiguës en mémoire, et ses opérations sont écrites en C : c'est la vectorisation. Il n'y a ni arrondi caché ni calcul distribué.

## Question 2

Type : numérique
Thème : NumPy
Difficulté : facile
Réponse : 12

Après `a = np.zeros((3, 4))`, que vaut `a.size`, le nombre total d'éléments ?

### Explication

La forme `(3, 4)` décrit 3 lignes et 4 colonnes, soit $3 \times 4 = 12$ éléments.

## Question 3

Type : choix unique
Thème : NumPy
Difficulté : moyen

Avec `notes = np.array([[12, 15, 9], [14, 11, 16]])` (une ligne par élève, une colonne par matière), quelle expression donne la moyenne **de chaque matière** ?

- [x] `notes.mean(axis=0)`
- [ ] `notes.mean(axis=1)`
- [ ] `notes.mean()`
- [ ] `notes.sum() / 3`

### Explication

`axis=0` agrège en descendant les lignes : on obtient une valeur par colonne, ici par matière (`[13. 13. 12.5]`). `axis=1` donnerait une moyenne par élève, et `mean()` sans axe une seule moyenne pour tout le tableau.

## Question 4

Type : vrai ou faux
Thème : NumPy
Difficulté : moyen
Réponse : vrai

Après `ligne = m[0]` puis `ligne[0] = 100`, le tableau `m` est lui aussi modifié.

### Explication

Vrai. Une tranche est une **vue** : elle partage les données du tableau d'origine. Pour travailler sur une copie indépendante, il faut écrire `m[0].copy()`.

## Question 5

Type : choix multiples
Thème : Broadcasting
Difficulté : moyen

Un tableau `X` a la forme `(5, 3)`. Avec quelles formes l'opération `X + b` est-elle possible ?

- [x] `b` de forme `(3,)`
- [x] `b` de forme `(5, 1)`
- [x] `b` de forme `(1, 3)`
- [ ] `b` de forme `(5,)`

### Explication

On compare les formes en partant de la droite : deux dimensions sont compatibles si elles sont égales ou si l'une vaut 1. `(3,)`, `(5, 1)` et `(1, 3)` conviennent. Avec `(5,)`, la dimension de droite oppose 3 à 5 : NumPy lève une erreur. Il faudrait écrire `b.reshape(-1, 1)`.

## Question 6

Type : choix unique
Thème : Broadcasting
Difficulté : moyen

Que fait `X - X.mean(axis=0)` pour un tableau `X` de forme `(n, d)` ?

- [x] Il soustrait à chaque colonne sa propre moyenne
- [ ] Il soustrait à chaque ligne sa propre moyenne
- [ ] Il soustrait la moyenne générale du tableau à chaque élément
- [ ] Il lève une erreur, car les formes sont différentes

### Explication

`X.mean(axis=0)` a la forme `(d,)` : une moyenne par colonne. Le broadcasting la répète sur chacune des `n` lignes, ce qui centre chaque colonne autour de 0. C'est l'étape de base de la standardisation.

## Question 7

Type : numérique
Thème : Algèbre linéaire avec NumPy
Difficulté : facile
Réponse : 13

Quelle est la norme du vecteur $\vec{v} = (5, 12)$ ?

### Explication

$\|\vec{v}\| = \sqrt{5^2 + 12^2} = \sqrt{25 + 144} = \sqrt{169} = 13$. En code : `np.linalg.norm(np.array([5, 12]))`.

## Question 8

Type : numérique
Thème : Algèbre linéaire avec NumPy
Difficulté : moyen
Réponse : 4

Que vaut le produit scalaire $\vec{u} \cdot \vec{v}$ pour $\vec{u} = (1, -2, 3)$ et $\vec{v} = (2, 2, 2)$ ?

### Explication

On multiplie les composantes deux à deux, puis on additionne : $1 \times 2 + (-2) \times 2 + 3 \times 2 = 2 - 4 + 6 = 4$. En code : `u @ v`.

## Question 9

Type : choix unique
Thème : Algèbre linéaire avec NumPy
Difficulté : moyen

Avec `A = np.array([[1, 2], [3, 4]])` et `x = np.array([5, 6])`, quelle expression calcule le produit de la matrice $A$ par le vecteur $\vec{x}$, c'est-à-dire `[17, 39]` ?

- [x] `A @ x`
- [ ] `A * x`
- [ ] `x * A`
- [ ] `A + x`

### Explication

`@` fait le produit matriciel : chaque ligne de $A$ est multipliée par $\vec{x}$ (produit scalaire), ce qui donne $1 \times 5 + 2 \times 6 = 17$ et $3 \times 5 + 4 \times 6 = 39$. `A * x` multiplie élément par élément grâce au broadcasting et donne `[[5, 12], [15, 24]]`, sans aucune erreur : c'est ce qui rend la confusion dangereuse.

## Question 10

Type : vrai ou faux
Thème : Algèbre linéaire avec NumPy
Difficulté : facile
Réponse : vrai

Deux vecteurs dont le produit scalaire est nul sont orthogonaux (perpendiculaires).

### Explication

Vrai : c'est la définition de l'orthogonalité. Par exemple, $(2, 1, -2) \cdot (1, 2, 2) = 2 + 2 - 4 = 0$.

## Question 11

Type : choix unique
Thème : Pandas
Difficulté : moyen

Comment remplacer par 0 la colonne `remise` des lignes dont le `montant` est inférieur à 1 000, en modifiant vraiment le DataFrame `df` ?

- [x] `df.loc[df["montant"] < 1000, "remise"] = 0`
- [ ] `df[df["montant"] < 1000]["remise"] = 0`
- [ ] `df.where(df["montant"] < 1000)["remise"] = 0`
- [ ] `df.groupby("montant")["remise"] = 0`

### Explication

`loc` sélectionne en une seule opération les lignes et la colonne à modifier, directement dans `df`. L'écriture en deux temps `df[...]["remise"] = 0` modifie une table temporaire : `df` ne change pas, et pandas affiche seulement un avertissement.

## Question 12

Type : choix unique
Thème : Visualisation
Difficulté : facile

Vous voulez savoir si la longueur des nageoires des manchots est liée à leur masse. Quel graphique choisir ?

- [x] Un nuage de points, la longueur en abscisse et la masse en ordonnée
- [ ] Un histogramme de la masse
- [ ] Une courbe de la masse en fonction du numéro de ligne
- [ ] Un diagramme circulaire des espèces

### Explication

Pour voir si deux variables numériques sont liées, on les place l'une en fonction de l'autre : c'est le rôle du nuage de points. Un histogramme montre la répartition d'une seule variable, et une courbe n'a de sens que pour une évolution, par exemple dans le temps.
