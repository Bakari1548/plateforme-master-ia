Seuil : 70

## Question 1

Type : numérique
Thème : Vecteurs et opérations
Difficulté : facile
Réponse : -11

Soit $\vec{u} = (2, -1)$ et $\vec{v} = (1, 4)$. Quelle est la **deuxième** composante de $3\vec{u} - 2\vec{v}$ ?

### Explication

$3\vec{u} = (6, -3)$ et $2\vec{v} = (2, 8)$, donc $3\vec{u} - 2\vec{v} = (4, -11)$. La deuxième composante vaut $-3 - 8 = -11$.

## Question 2

Type : choix unique
Thème : Vecteurs et opérations
Difficulté : facile

Que fait la multiplication d'un vecteur non nul par $-2$ ?

- [x] Elle garde sa direction, inverse son sens et double sa longueur
- [ ] Elle garde son sens et divise sa longueur par 2
- [ ] Elle le fait tourner d'un quart de tour
- [ ] Elle donne toujours le vecteur nul

### Explication

Multiplier par un scalaire négatif retourne la flèche (sens opposé, même direction), et la valeur absolue du scalaire, ici 2, multiplie sa longueur.

## Question 3

Type : numérique
Thème : Combinaisons linéaires
Difficulté : moyen
Réponse : 2

On écrit $(5, 5) = a\,(2, 1) + b\,(1, 3)$. Que vaut $a$ ?

### Explication

Le système $2a + b = 5$, $a + 3b = 5$ donne $b = 5 - 2a$, puis $a + 15 - 6a = 5$, donc $a = 2$ et $b = 1$. Vérification : $(4, 2) + (1, 3) = (5, 5)$.

## Question 4

Type : choix unique
Thème : Combinaisons linéaires
Difficulté : moyen

Que vaut $\mathrm{Vect}\big((1, 2), (2, 4)\big)$ dans $\mathbb{R}^2$ ?

- [x] Une droite passant par l'origine
- [ ] Le plan $\mathbb{R}^2$ tout entier
- [ ] Le seul vecteur nul
- [ ] Une droite qui ne passe pas par l'origine

### Explication

$(2, 4) = 2 \cdot (1, 2)$ : les deux vecteurs sont alignés et n'apportent qu'une seule direction. Toutes leurs combinaisons sont des multiples de $(1, 2)$, sur la droite $y = 2x$. Un espace engendré passe toujours par l'origine (coefficients nuls).

## Question 5

Type : vrai ou faux
Thème : Indépendance linéaire
Difficulté : facile
Réponse : vrai

Trois vecteurs de $\mathbb{R}^2$ forment toujours une famille liée.

### Explication

Vrai. $\mathbb{R}^2$ est de dimension 2 : une famille de plus de 2 vecteurs y est toujours liée. L'un des trois est forcément une combinaison linéaire des deux autres.

## Question 6

Type : choix multiples
Thème : Indépendance linéaire
Difficulté : moyen

Parmi ces familles de $\mathbb{R}^2$, lesquelles sont **libres** ?

- [x] $(1, 0)$ et $(0, 1)$
- [ ] $(1, 2)$ et $(-2, -4)$
- [x] $(1, 1)$ et $(1, -1)$
- [ ] $(0, 0)$ et $(1, 3)$

### Explication

Deux vecteurs sont libres s'ils ne sont pas colinéaires. $(-2, -4) = -2 \cdot (1, 2)$ : famille liée. Une famille qui contient le vecteur nul est toujours liée. Les deux autres familles sont libres : ce sont même des bases de $\mathbb{R}^2$.

## Question 7

Type : choix unique
Thème : Indépendance linéaire
Difficulté : moyen

On range trois vecteurs de $\mathbb{R}^3$ en colonnes dans une matrice `M`. La famille est libre si et seulement si `np.linalg.matrix_rank(M)` vaut :

- [x] 3
- [ ] 1
- [ ] 0
- [ ] 9

### Explication

Le rang est le nombre maximal de colonnes indépendantes. La famille est libre quand ce nombre égale le nombre de vecteurs, ici 3. Un rang de 2 signifierait qu'un des vecteurs est une combinaison des deux autres.

## Question 8

Type : numérique
Thème : Base et dimension
Difficulté : moyen
Réponse : 2

Quelle est la dimension du sous-espace $\{(x, y, z) \in \mathbb{R}^3 : x + y + z = 0\}$ ?

### Explication

L'équation donne $z = -x - y$, avec $x$ et $y$ libres : $(x, y, -x - y) = x(1, 0, -1) + y(0, 1, -1)$. Ces deux vecteurs forment une base, donc la dimension vaut 2. C'est un plan passant par l'origine.

## Question 9

Type : vrai ou faux
Thème : Base et dimension
Difficulté : facile
Réponse : faux

Un vecteur a les mêmes coordonnées dans toutes les bases.

### Explication

Faux. Le vecteur ne change pas, mais ses coordonnées dépendent de la base. Par exemple, $(5, 4)$ a pour coordonnées $(5, 4)$ dans la base canonique, mais $(4{,}5 ;\ 0{,}5)$ dans la base $\big((1, 1), (1, -1)\big)$.

## Question 10

Type : numérique
Thème : Base et dimension
Difficulté : moyen
Réponse : 2

Dans la base $\big((1, 0, 0), (1, 1, 0), (1, 1, 1)\big)$, le vecteur $(4, 3, 1)$ a pour coordonnées $(a, b, c)$. Que vaut $b$ ?

### Explication

$a(1, 0, 0) + b(1, 1, 0) + c(1, 1, 1) = (a + b + c,\ b + c,\ c)$. En partant de la fin : $c = 1$, puis $b = 3 - 1 = 2$, puis $a = 4 - 2 - 1 = 1$. Vérification : $(1 + 2 + 1,\ 2 + 1,\ 1) = (4, 3, 1)$.

## Question 11

Type : choix multiples
Thème : Sous-espaces vectoriels
Difficulté : moyen

Parmi ces parties de $\mathbb{R}^2$, lesquelles sont des **sous-espaces vectoriels** ?

- [x] La droite d'équation $y = 3x$
- [ ] La droite d'équation $y = 3x + 2$
- [x] L'ensemble $\{(0, 0)\}$
- [ ] Le disque $x^2 + y^2 \le 1$

### Explication

La droite $y = 3x$ passe par l'origine et reste stable par addition et multiplication. $\{(0, 0)\}$ est le plus petit sous-espace. La droite $y = 3x + 2$ ne contient pas $(0, 0)$. Le disque n'est pas stable par multiplication : $(1, 0)$ y est, mais pas $(2, 0)$.

## Question 12

Type : choix unique
Thème : Sous-espaces vectoriels
Difficulté : facile

Quelle est la raison la plus simple pour laquelle la droite d'équation $y = x + 1$ n'est pas un sous-espace vectoriel de $\mathbb{R}^2$ ?

- [x] Elle ne contient pas le vecteur nul
- [ ] Elle n'est pas de longueur infinie
- [ ] Elle est de dimension 2
- [ ] Une droite n'est jamais un sous-espace vectoriel

### Explication

Pour $x = 0$, la droite passe par $(0, 1)$, pas par $(0, 0)$ : elle ne contient pas le vecteur nul, première condition d'un sous-espace. Les droites qui passent par l'origine, elles, sont bien des sous-espaces de dimension 1.
