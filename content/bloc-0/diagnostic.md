## Question 1

Type : numérique
Thème : Analyse
Difficulté : facile
Réponse : 3

Calculez $\displaystyle \lim_{x \to 0} \frac{\sin(3x)}{x}$.

### Explication

On écrit $\dfrac{\sin(3x)}{x} = 3 \cdot \dfrac{\sin(3x)}{3x}$. Quand $x \to 0$, $3x \to 0$ et $\dfrac{\sin u}{u} \to 1$ : la limite vaut $3$.

## Question 2

Type : choix unique
Thème : Analyse
Difficulté : moyen

Quelle est la dérivée de $f(x) = e^{2x} \cos x$ ?

- [x] $e^{2x}(2\cos x - \sin x)$
- [ ] $e^{2x}(\cos x - 2\sin x)$
- [ ] $-2e^{2x} \sin x$
- [ ] $2e^{2x} \cos x$

### Explication

Règle du produit avec $u = e^{2x}$ (donc $u' = 2e^{2x}$, par la dérivation des fonctions composées) et $v = \cos x$ ($v' = -\sin x$) : $f'(x) = 2e^{2x}\cos x - e^{2x}\sin x = e^{2x}(2\cos x - \sin x)$.

## Question 3

Type : numérique
Thème : Analyse
Difficulté : moyen
Réponse : 1

Calculez $\displaystyle \int_0^1 x\, e^x \, dx$.

### Explication

Intégration par parties avec $u = x$ et $v' = e^x$ : $\displaystyle \int_0^1 x e^x dx = \big[x e^x\big]_0^1 - \int_0^1 e^x dx = e - (e - 1) = 1$.

## Question 4

Type : numérique
Thème : Analyse
Difficulté : facile
Réponse : 12

Soit $f(x) = (3x + 1)^4$. Calculez $f'(0)$.

### Explication

Dérivation d'une fonction composée : $f'(x) = 4(3x + 1)^3 \times 3 = 12(3x + 1)^3$, donc $f'(0) = 12$. C'est exactement la règle qu'utilise la rétropropagation dans les réseaux de neurones.

## Question 5

Type : numérique
Thème : Analyse
Difficulté : difficile
Réponse : -0,5

Dans le développement limité de $\ln(1 + x)$ au voisinage de $0$, quel est le coefficient de $x^2$ ?

### Explication

$\ln(1 + x) = x - \dfrac{x^2}{2} + \dfrac{x^3}{3} - \dots$ : le coefficient de $x^2$ vaut $-\dfrac{1}{2} = -0{,}5$. On l'obtient aussi par la formule de Taylor : $f''(0)/2!$ avec $f''(x) = -\dfrac{1}{(1 + x)^2}$, soit $f''(0) = -1$.

## Question 6

Type : choix unique
Thème : Fonctions de plusieurs variables
Difficulté : facile

Soit $f(x, y) = x^2 y + 3y$. Que vaut la dérivée partielle $\dfrac{\partial f}{\partial x}$ ?

- [x] $2xy$
- [ ] $2xy + 3$
- [ ] $x^2 + 3$
- [ ] $2x$

### Explication

On dérive par rapport à $x$ en traitant $y$ comme une constante : $x^2 y$ donne $2xy$, et $3y$ (qui ne dépend pas de $x$) donne $0$. Réponse : $2xy$. Le choix $x^2 + 3$ est la dérivée par rapport à $y$.

## Question 7

Type : choix unique
Thème : Fonctions de plusieurs variables
Difficulté : moyen

Quel est le gradient de $f(x, y) = x^2 + 3xy$ au point $(1, 2)$ ?

- [x] $(8, 3)$
- [ ] $(2, 3)$
- [ ] $(8, 6)$
- [ ] $(5, 3)$

### Explication

$\nabla f = \left(\dfrac{\partial f}{\partial x}, \dfrac{\partial f}{\partial y}\right) = (2x + 3y,\ 3x)$. Au point $(1, 2)$ : $(2 + 6,\ 3) = (8, 3)$.

## Question 8

Type : vrai ou faux
Thème : Fonctions de plusieurs variables
Difficulté : facile
Réponse : vrai

En un point où il n'est pas nul, le gradient d'une fonction indique la direction dans laquelle elle augmente le plus vite.

### Explication

Vrai. C'est pour cela que la descente de gradient, l'algorithme d'apprentissage de la plupart des modèles, avance dans la direction **opposée** au gradient : elle cherche à faire diminuer l'erreur le plus vite possible.

## Question 9

Type : numérique
Thème : Fonctions de plusieurs variables
Difficulté : moyen
Réponse : 4

Soit $f(x, y) = x^3 + x y^2$. Calculez la dérivée seconde croisée $\dfrac{\partial^2 f}{\partial x \, \partial y}$ au point $(1, 2)$.

### Explication

$\dfrac{\partial f}{\partial y} = 2xy$, puis $\dfrac{\partial}{\partial x}(2xy) = 2y$. Au point $(1, 2)$ : $2 \times 2 = 4$. Ces dérivées secondes forment la matrice hessienne, qui décrit la courbure d'une fonction.

## Question 10

Type : choix unique
Thème : Fonctions de plusieurs variables
Difficulté : moyen

En quel point la fonction $f(x, y) = x^2 + y^2 - 2x + 4y$ a-t-elle un point critique (gradient nul) ?

- [x] $(1, -2)$
- [ ] $(-1, 2)$
- [ ] $(2, -4)$
- [ ] $(0, 0)$

### Explication

$\nabla f = (2x - 2,\ 2y + 4)$. Il s'annule pour $x = 1$ et $y = -2$. On peut le voir aussi en écrivant $f(x, y) = (x - 1)^2 + (y + 2)^2 - 5$ : le minimum est atteint en $(1, -2)$.

## Question 11

Type : numérique
Thème : Algèbre linéaire
Difficulté : facile
Réponse : 1

Calculez le déterminant de la matrice $\begin{pmatrix} 2 & 1 \\ 5 & 3 \end{pmatrix}$.

### Explication

Pour une matrice $2 \times 2$, $\det \begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc$, ici $2 \times 3 - 1 \times 5 = 1$.

## Question 12

Type : choix unique
Thème : Algèbre linéaire
Difficulté : facile

Que vaut le produit $\begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix} \begin{pmatrix} 3 \\ 4 \end{pmatrix}$ ?

- [x] $\begin{pmatrix} 11 \\ 4 \end{pmatrix}$
- [ ] $\begin{pmatrix} 3 \\ 8 \end{pmatrix}$
- [ ] $\begin{pmatrix} 7 \\ 4 \end{pmatrix}$
- [ ] $\begin{pmatrix} 11 \\ 7 \end{pmatrix}$

### Explication

Chaque coefficient du résultat est le produit d'une ligne de la matrice par le vecteur : $1 \times 3 + 2 \times 4 = 11$ et $0 \times 3 + 1 \times 4 = 4$.

## Question 13

Type : numérique
Thème : Algèbre linéaire
Difficulté : facile
Réponse : 8

Calculez le produit scalaire des vecteurs $u = (1, 2, 3)$ et $v = (4, -1, 2)$.

### Explication

$u \cdot v = 1 \times 4 + 2 \times (-1) + 3 \times 2 = 4 - 2 + 6 = 8$.

## Question 14

Type : choix multiples
Thème : Algèbre linéaire
Difficulté : difficile

Soit $A = \begin{pmatrix} 2 & 1 \\ 0 & 3 \end{pmatrix}$. Lesquels de ces vecteurs sont des vecteurs propres de $A$ ?

- [x] $(1, 0)$
- [x] $(1, 1)$
- [ ] $(0, 1)$
- [ ] $(1, -1)$

### Explication

Un vecteur propre $v$ vérifie $Av = \lambda v$. On calcule : $A(1, 0) = (2, 0) = 2 \cdot (1, 0)$ et $A(1, 1) = (3, 3) = 3 \cdot (1, 1)$ : ce sont des vecteurs propres, de valeurs propres $2$ et $3$. En revanche $A(0, 1) = (1, 3)$ et $A(1, -1) = (1, -3)$ ne sont pas proportionnels aux vecteurs de départ.

## Question 15

Type : vrai ou faux
Thème : Algèbre linéaire
Difficulté : facile
Réponse : vrai

Une matrice carrée est inversible si et seulement si son déterminant est non nul.

### Explication

Vrai. Un déterminant nul signifie que les colonnes sont liées : la matrice « écrase » l'espace sur une dimension plus petite, et on ne peut pas revenir en arrière.

## Question 16

Type : numérique
Thème : Probabilités
Difficulté : facile
Réponse : 0,1667
Tolérance : 0,001

On lance deux dés équilibrés à six faces. Quelle est la probabilité que la somme fasse $7$ ? Donnez une valeur décimale, par exemple $0{,}25$.

### Explication

Il y a $36$ résultats équiprobables, dont $6$ donnent une somme de $7$ : $(1,6), (2,5), (3,4), (4,3), (5,2), (6,1)$. La probabilité vaut $\dfrac{6}{36} = \dfrac{1}{6} \approx 0{,}1667$.

## Question 17

Type : numérique
Thème : Probabilités
Difficulté : facile
Réponse : 0,2

Deux événements indépendants $A$ et $B$ ont pour probabilités $P(A) = 0{,}5$ et $P(B) = 0{,}4$. Que vaut $P(A \cap B)$ ?

### Explication

Pour des événements indépendants, $P(A \cap B) = P(A) \times P(B) = 0{,}5 \times 0{,}4 = 0{,}2$.

## Question 18

Type : choix unique
Thème : Probabilités
Difficulté : difficile

Une maladie touche $1\,\%$ de la population. Un test la détecte chez $99\,\%$ des malades, mais il est aussi positif chez $5\,\%$ des personnes saines. Une personne a un test positif : quelle est, à peu près, la probabilité qu'elle soit malade ?

- [x] Environ $17\,\%$
- [ ] Environ $50\,\%$
- [ ] Environ $95\,\%$
- [ ] Environ $99\,\%$

### Explication

Formule de Bayes : $P(M \mid +) = \dfrac{0{,}99 \times 0{,}01}{0{,}99 \times 0{,}01 + 0{,}05 \times 0{,}99} = \dfrac{0{,}0099}{0{,}0594} \approx 0{,}17$. Les malades sont si rares que la plupart des tests positifs viennent de personnes saines : c'est le piège classique de l'oubli de la probabilité a priori.

## Question 19

Type : numérique
Thème : Probabilités
Difficulté : facile
Réponse : 3,5

On lance un dé équilibré à six faces et on note $X$ le résultat. Que vaut l'espérance $E[X]$ ?

### Explication

$E[X] = \dfrac{1 + 2 + 3 + 4 + 5 + 6}{6} = \dfrac{21}{6} = 3{,}5$. L'espérance n'est pas forcément une valeur que $X$ peut prendre.

## Question 20

Type : numérique
Thème : Probabilités
Difficulté : moyen
Réponse : 0,21

$X$ suit une loi de Bernoulli de paramètre $p = 0{,}3$ (elle vaut $1$ avec probabilité $0{,}3$, sinon $0$). Que vaut sa variance ?

### Explication

Pour une loi de Bernoulli, $\operatorname{Var}(X) = p(1 - p) = 0{,}3 \times 0{,}7 = 0{,}21$. On le retrouve avec $E[X^2] - E[X]^2 = 0{,}3 - 0{,}09$.

## Question 21

Type : numérique
Thème : Statistiques
Difficulté : facile
Réponse : 5

Calculez la moyenne de la série $2, 4, 4, 4, 5, 5, 7, 9$.

### Explication

La somme vaut $40$ pour $8$ valeurs : la moyenne est $40 / 8 = 5$.

## Question 22

Type : numérique
Thème : Statistiques
Difficulté : moyen
Réponse : 2

Pour la même série $2, 4, 4, 4, 5, 5, 7, 9$, calculez l'écart-type, en divisant par le nombre de valeurs $n$.

### Explication

Les écarts à la moyenne $5$ sont $-3, -1, -1, -1, 0, 0, 2, 4$ ; leurs carrés font $9 + 1 + 1 + 1 + 0 + 0 + 4 + 16 = 32$. La variance vaut $32 / 8 = 4$ et l'écart-type $\sqrt{4} = 2$.

## Question 23

Type : numérique
Thème : Statistiques
Difficulté : facile
Réponse : 6

Quelle est la médiane de la série $3, 1, 7, 5, 9, 11$ ?

### Explication

Une fois triée, la série devient $1, 3, 5, 7, 9, 11$. Avec un nombre pair de valeurs, la médiane est la moyenne des deux valeurs centrales : $(5 + 7) / 2 = 6$.

## Question 24

Type : choix unique
Thème : Statistiques
Difficulté : moyen

Entre deux variables, on mesure un coefficient de corrélation linéaire $r = -0{,}9$. Que peut-on en conclure ?

- [x] Une forte relation linéaire : quand l'une augmente, l'autre a tendance à diminuer
- [ ] Il n'y a presque aucune relation entre les deux variables
- [ ] Une faible relation linéaire croissante
- [ ] L'une des variables est la cause des variations de l'autre

### Explication

$|r|$ proche de $1$ indique une relation linéaire forte, et le signe négatif indique qu'elle est décroissante. En revanche, une corrélation, même forte, ne prouve jamais une causalité.

## Question 25

Type : vrai ou faux
Thème : Statistiques
Difficulté : difficile
Réponse : faux

Une fois les données observées, un intervalle de confiance à $95\,\%$ contient la vraie valeur du paramètre avec une probabilité de $95\,\%$.

### Explication

Faux, dans le cadre statistique classique (fréquentiste). Le $95\,\%$ décrit la méthode : si l'on répétait l'expérience de nombreuses fois, $95\,\%$ des intervalles construits ainsi contiendraient la vraie valeur. Une fois les données observées, un intervalle donné la contient ou ne la contient pas.
