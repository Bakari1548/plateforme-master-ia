Seuil : 70

## Question 1

Type : numérique
Thème : Produit scalaire et angle
Difficulté : facile
Réponse : 12

Que vaut le produit scalaire $(1, 2, 3) \cdot (4, -5, 6)$ ?

### Explication

On multiplie deux à deux puis on additionne : $1 \times 4 + 2 \times (-5) + 3 \times 6 = 4 - 10 + 18 = 12$.

## Question 2

Type : choix unique
Thème : Produit scalaire et angle
Difficulté : facile

Le produit scalaire de deux vecteurs non nuls est négatif. Que peut-on dire de l'angle qui les sépare ?

- [ ] Il est aigu
- [ ] Il vaut exactement 90°
- [x] Il est obtus
- [ ] On ne peut rien dire sans les normes

### Explication

$\vec{a} \cdot \vec{b} = \|\vec{a}\|\,\|\vec{b}\|\cos\theta$ et les normes sont positives : le signe du produit scalaire est celui de $\cos\theta$. Un cosinus négatif correspond à un angle entre 90° et 180°.

## Question 3

Type : numérique
Thème : Produit scalaire et angle
Difficulté : moyen
Réponse : 45
Tolérance : 0,5

Quel est l'angle, en degrés, entre les vecteurs $(2, 1)$ et $(1, 3)$ ?

### Explication

Produit scalaire $5$, normes $\sqrt{5}$ et $\sqrt{10}$, donc $\cos\theta = \dfrac{5}{\sqrt{50}} = \dfrac{1}{\sqrt{2}}$ et $\theta = 45°$.

## Question 4

Type : vrai ou faux
Thème : Produit scalaire et angle
Difficulté : moyen
Réponse : vrai

Un document et sa copie écrite deux fois de suite ont une similarité cosinus de 1.

### Explication

Vrai. Le vecteur de la copie est le double de celui du document : même direction, angle nul, cosinus égal à 1. La similarité cosinus ne dépend pas de la longueur des vecteurs.

## Question 5

Type : choix unique
Thème : Normes et distances
Difficulté : facile

Que vaut la norme L1 du vecteur $(3, -4)$ ?

- [ ] 5
- [x] 7
- [ ] 4
- [ ] −1

### Explication

La norme L1 additionne les valeurs absolues : $|3| + |-4| = 7$. La norme L2 vaudrait 5, et la norme L∞ vaudrait 4.

## Question 6

Type : choix unique
Thème : Normes et distances
Difficulté : moyen

Quelle forme dessine, dans le plan, l'ensemble des vecteurs de norme L1 égale à 1 ?

- [ ] Un cercle
- [x] Un losange dont les pointes sont sur les axes
- [ ] Un carré aux côtés parallèles aux axes
- [ ] Une droite

### Explication

$|x| + |y| = 1$ dessine un losange passant par $(1, 0)$, $(0, 1)$, $(-1, 0)$ et $(0, -1)$. Le cercle correspond à la norme L2, le carré à la norme L∞.

## Question 7

Type : choix multiples
Thème : Normes et distances
Difficulté : moyen

Des clients sont décrits par leur âge (en années) et leur salaire (en francs CFA). Quelles affirmations sont justes ?

- [x] Sans précaution, la distance euclidienne entre clients dépend presque uniquement du salaire
- [x] Standardiser chaque colonne avant de calculer des distances corrige ce déséquilibre
- [ ] Passer de la norme L2 à la norme L1 suffit à corriger ce déséquilibre
- [ ] Changer d'unité pour le salaire ne change jamais le plus proche voisin

### Explication

Les écarts de salaire se comptent en dizaines de milliers, ceux d'âge en dizaines : le salaire écrase l'âge, avec n'importe quelle norme. Il faut mettre les colonnes à la même échelle, par exemple en les standardisant. Changer d'unité peut changer le plus proche voisin, comme dans le cours.

## Question 8

Type : choix unique
Thème : Orthogonalité et bases orthonormées
Difficulté : facile

Dans une base orthonormée $(\vec{u}, \vec{v})$, comment obtient-on la première coordonnée d'un vecteur $\vec{x}$ ?

- [x] En calculant $\vec{x} \cdot \vec{u}$
- [ ] En résolvant obligatoirement un système
- [ ] En calculant $\|\vec{x}\|$
- [ ] En calculant $\vec{u} \cdot \vec{v}$

### Explication

Si $\vec{x} = a\vec{u} + b\vec{v}$, alors $\vec{x} \cdot \vec{u} = a\,(\vec{u} \cdot \vec{u}) + b\,(\vec{v} \cdot \vec{u}) = a$, car $\vec{u} \cdot \vec{u} = 1$ et $\vec{v} \cdot \vec{u} = 0$.

## Question 9

Type : vrai ou faux
Thème : Orthogonalité et bases orthonormées
Difficulté : moyen
Réponse : faux

La matrice $\begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}$ est une matrice orthogonale.

### Explication

Faux. Ses colonnes sont bien orthogonales, mais elles ont pour norme 2, pas 1 : $Q^TQ = 4I \neq I$. Elle double les longueurs, alors qu'une matrice orthogonale les conserve.

## Question 10

Type : choix unique
Thème : Projection orthogonale
Difficulté : moyen

Quelle est la projection orthogonale de $\vec{b} = (4, 2)$ sur la droite portée par $\vec{a} = (1, 1)$ ?

- [x] $(3, 3)$
- [ ] $(4, 4)$
- [ ] $(2, 2)$
- [ ] $(1, -1)$

### Explication

$\dfrac{\vec{a} \cdot \vec{b}}{\vec{a} \cdot \vec{a}}\,\vec{a} = \dfrac{6}{2}(1, 1) = (3, 3)$. Le reste $(1, -1)$ est bien perpendiculaire à $(1, 1)$.

## Question 11

Type : choix multiples
Thème : Projection orthogonale
Difficulté : difficile

$P$ est la matrice de la projection orthogonale sur une droite du plan. Quelles affirmations sont justes ?

- [x] $P^2 = P$
- [x] $P$ est symétrique
- [ ] $P$ est inversible
- [x] Le reste $\vec{b} - P\vec{b}$ est perpendiculaire à la droite pour tout $\vec{b}$

### Explication

Projeter deux fois revient à projeter une fois, et $P = \dfrac{\vec{a}\vec{a}^T}{\vec{a}^T\vec{a}}$ est symétrique. Mais $P$ écrase le plan sur une droite : son déterminant est nul, elle n'a pas d'inverse.

## Question 12

Type : choix unique
Thème : Les moindres carrés
Difficulté : moyen

Quelle équation donne les coefficients $\hat{x}$ de la régression linéaire par les moindres carrés ?

- [ ] $A\hat{x} = \vec{y}$
- [x] $A^TA\,\hat{x} = A^T\vec{y}$
- [ ] $\hat{x} = A\vec{y}$
- [ ] $AA^T\hat{x} = \vec{y}$

### Explication

$A\hat{x} = \vec{y}$ n'a en général pas de solution. On projette $\vec{y}$ sur l'image de $A$ : le reste doit être orthogonal aux colonnes de $A$, ce qui donne les équations normales $A^T(\vec{y} - A\hat{x}) = \vec{0}$.

## Question 13

Type : numérique
Thème : Les moindres carrés
Difficulté : difficile
Réponse : 1,4
Tolérance : 0,01

Quelle est la pente de la droite des moindres carrés passant au plus près des points $(1, 2)$, $(2, 3)$, $(3, 5)$ et $(4, 6)$ ?

### Explication

$A^TA = \begin{pmatrix} 4 & 10 \\ 10 & 30 \end{pmatrix}$ et $A^T\vec{y} = \begin{pmatrix} 16 \\ 47 \end{pmatrix}$. En résolvant, $c = 0{,}5$ et $m = \dfrac{4 \times 47 - 10 \times 16}{20} = 1{,}4$.
