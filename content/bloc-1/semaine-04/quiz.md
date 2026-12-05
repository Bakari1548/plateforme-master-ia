Seuil : 70

## Question 1

Type : choix unique
Thème : Matrice et transformation
Difficulté : facile

Que représente la première colonne d'une matrice $A$ de taille $2 \times 2$ ?

- [x] L'image du vecteur $\vec{e}_1 = (1, 0)$ par $A$
- [ ] L'image du vecteur $(1, 1)$ par $A$
- [ ] Le déterminant de $A$
- [ ] La première ligne de $A^{-1}$

### Explication

$A\vec{e}_1$ sélectionne la première colonne : $\begin{pmatrix} a & b \\ c & d \end{pmatrix}\begin{pmatrix} 1 \\ 0 \end{pmatrix} = \begin{pmatrix} a \\ c \end{pmatrix}$. C'est pourquoi on construit une matrice en cherchant où vont $\vec{e}_1$ et $\vec{e}_2$.

## Question 2

Type : numérique
Thème : Matrice et transformation
Difficulté : facile
Réponse : -2

La rotation de 90° a pour matrice $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$. Quelle est la **première** composante de l'image du vecteur $(1, 2)$ ?

### Explication

$\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 1 \\ 2 \end{pmatrix} = \begin{pmatrix} 0 \times 1 - 1 \times 2 \\ 1 \times 1 + 0 \times 2 \end{pmatrix} = \begin{pmatrix} -2 \\ 1 \end{pmatrix}$.

## Question 3

Type : choix multiples
Thème : Matrice et transformation
Difficulté : moyen

Parmi ces transformations du plan, lesquelles sont **linéaires** ?

- [x] $T(x, y) = (2x - y,\ 3y)$
- [ ] $T(x, y) = (x + 1,\ y)$
- [x] $T(x, y) = (0,\ x)$
- [ ] $T(x, y) = (x^2,\ y)$

### Explication

Une transformation est linéaire quand chaque composante est une combinaison de $x$ et $y$, sans constante ni puissance. $(x + 1, y)$ déplace l'origine ; $(x^2, y)$ ne respecte pas la multiplication par un nombre.

## Question 4

Type : vrai ou faux
Thème : Produit et composition
Difficulté : facile
Réponse : faux

Pour toutes matrices carrées $A$ et $B$ de même taille, on a $AB = BA$.

### Explication

Faux. $AB$ signifie « appliquer $B$, puis $A$ », et l'ordre des transformations compte : tourner puis appliquer une symétrie ne donne pas le même résultat que l'inverse.

## Question 5

Type : choix unique
Thème : Produit et composition
Difficulté : moyen

Un lot $X$ de taille $64 \times 20$ passe par une couche de poids $W$ de taille $20 \times 8$. Quelle est la taille de $XW$ ?

- [x] $64 \times 8$
- [ ] $20 \times 8$
- [ ] $64 \times 20$
- [ ] Le produit est impossible

### Explication

$(64 \times 20)(20 \times 8)$ : les 20 du milieu se correspondent, et le résultat a 64 lignes (les exemples) et 8 colonnes (les sorties de la couche).

## Question 6

Type : choix unique
Thème : Systèmes linéaires
Difficulté : facile

Combien de solutions un système linéaire peut-il avoir ?

- [x] Aucune, une seule ou une infinité
- [ ] Toujours exactement une
- [ ] N'importe quel nombre, par exemple exactement deux
- [ ] Une ou deux

### Explication

Si un système linéaire a deux solutions différentes, tous les points de la droite qui les relie sont aussi solutions : il en a donc une infinité. Il n'a jamais exactement deux solutions.

## Question 7

Type : numérique
Thème : Systèmes linéaires
Difficulté : moyen
Réponse : 3

Résolvez $\begin{cases} x + y + z = 6 \\ 2x + y - z = 1 \\ x - y + 2z = 5 \end{cases}$. Que vaut $z$ ?

### Explication

Pivot de Gauss : $L_2 - 2L_1$ et $L_3 - L_1$ donnent $-y - 3z = -11$ et $-2y + z = -1$, puis $L_3 - 2L_2$ donne $7z = 21$, donc $z = 3$. En remontant : $y = 2$, $x = 1$.

## Question 8

Type : choix unique
Thème : Systèmes linéaires
Difficulté : moyen

Après le pivot de Gauss, la dernière ligne de la matrice augmentée est $(0 \;\; 0 \;\; 0 \mid 4)$. Que peut-on conclure ?

- [x] Le système n'a aucune solution
- [ ] Le système a une infinité de solutions
- [ ] $z = 4$
- [ ] Il faut échanger deux lignes et recommencer

### Explication

Cette ligne dit $0x + 0y + 0z = 4$, soit $0 = 4$ : c'est impossible, le système n'a aucune solution.

## Question 9

Type : numérique
Thème : Inverse et déterminant
Difficulté : facile
Réponse : 10

Calculez le déterminant de $\begin{pmatrix} 4 & 7 \\ 2 & 6 \end{pmatrix}$.

### Explication

$\det = ad - bc = 4 \times 6 - 7 \times 2 = 24 - 14 = 10$. La matrice multiplie les aires par 10 et elle est inversible.

## Question 10

Type : choix multiples
Thème : Inverse et déterminant
Difficulté : moyen

Pour une matrice carrée $A$ telle que $\det A = 0$, quelles affirmations sont vraies ?

- [x] $A$ n'est pas inversible
- [x] Les colonnes de $A$ forment une famille liée
- [ ] $A$ est la matrice nulle
- [x] $A$ écrase l'espace : les aires (ou volumes) deviennent nulles

### Explication

Un déterminant nul signifie que le carré unité est écrasé (aire nulle), donc que les colonnes sont liées et qu'on ne peut pas revenir en arrière. La matrice n'est pas forcément nulle : $\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$ a un déterminant nul.

## Question 11

Type : vrai ou faux
Thème : Inverse et déterminant
Difficulté : moyen
Réponse : vrai

Pour résoudre $A\vec{x} = \vec{b}$ sur ordinateur, `np.linalg.solve(A, b)` est préférable à `np.linalg.inv(A) @ b`.

### Explication

Vrai. `solve` applique directement le pivot de Gauss : c'est environ trois fois moins de calculs que de former l'inverse, et le résultat est plus précis.

## Question 12

Type : numérique
Thème : Rang et noyau
Difficulté : moyen
Réponse : 2

Une matrice de taille $3 \times 5$ a un rang égal à 3. Quelle est la dimension de son noyau ?

### Explication

Théorème du rang : rang + dimension du noyau = nombre de **colonnes**. Ici $3 + \dim\mathrm{Ker} = 5$, donc le noyau est de dimension 2.

## Question 13

Type : choix unique
Thème : Rang et noyau
Difficulté : difficile

Le système $A\vec{x} = \vec{b}$ a une solution $\vec{x}_0$, et le noyau de $A$ est une droite dirigée par $\vec{n}$. Quelles sont toutes les solutions ?

- [x] Les vecteurs $\vec{x}_0 + t\,\vec{n}$, pour tout nombre $t$
- [ ] Seulement $\vec{x}_0$
- [ ] Seulement $\vec{x}_0$ et $\vec{n}$
- [ ] Les vecteurs $t\,\vec{x}_0$, pour tout nombre $t$

### Explication

$A(\vec{x}_0 + t\vec{n}) = A\vec{x}_0 + t\,A\vec{n} = \vec{b} + \vec{0} = \vec{b}$ : ajouter un vecteur du noyau ne change pas le résultat. Toutes les solutions sont donc $\vec{x}_0$ plus un vecteur du noyau.
