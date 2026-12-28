## Exercice 1 — Série mélangée : un PageRank miniature

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et un rappel de la semaine 5.

Trois pages web se citent : A pointe vers B et vers C, B pointe vers C, et C pointe vers A. Un internaute clique au hasard sur l'un des liens de la page où il se trouve.

1. Écrivez la matrice de transition $M$ (la colonne $j$ donne les probabilités de partir de la page $j$ vers chaque page).
2. Vérifiez que 1 est valeur propre de $M$, et trouvez le vecteur propre associé dont les composantes somment à 1.
3. Classez les trois pages par importance. Le résultat vous surprend-il ?

### Correction

1. Depuis A, l'internaute va en B ou en C avec une chance sur deux ; depuis B, toujours en C ; depuis C, toujours en A :
   $$M = \begin{pmatrix} 0 & 0 & 1 \\ 0{,}5 & 0 & 0 \\ 0{,}5 & 1 & 0 \end{pmatrix}$$
2. On cherche $M\vec{x} = \vec{x}$ : $x_A = x_C$, $x_B = 0{,}5\,x_A$ et $x_C = 0{,}5\,x_A + x_B$. Avec $x_A = 2$ : $x_B = 1$ et $x_C = 2$ (la troisième équation est bien vérifiée). En divisant par 5 : $(0{,}4;\ 0{,}2;\ 0{,}4)$. `np.linalg.eig` le confirme, tout comme 100 étapes de `x = M @ x`.
3. A et C sont à égalité (40 % du temps chacune), devant B (20 %). C reçoit deux liens, mais A, qui n'en reçoit qu'un, est tout aussi importante : son unique lien vient de C, une page importante. C'est l'idée de PageRank : un lien compte d'autant plus qu'il vient d'une page importante.

## Exercice 2 — Série mélangée : les lapins de Fibonacci

La suite de Fibonacci $1, 1, 2, 3, 5, 8, \ldots$ vérifie $F_{k+1} = F_k + F_{k-1}$, ce qui s'écrit

$$
\begin{pmatrix} F_{k+1} \\ F_k \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} F_k \\ F_{k-1} \end{pmatrix}
$$

1. Calculez les valeurs propres de cette matrice $F$.
2. Que vaut $F^{10}$ ? Repérez-y des nombres de Fibonacci.
3. Vers quoi tend le rapport $F_{k+1} / F_k$ ? Expliquez avec la diagonalisation.

### Correction

1. $\lambda^2 - \lambda - 1 = 0$, donc $\lambda = \dfrac{1 \pm \sqrt{5}}{2}$ : $\varphi \approx 1{,}618$ (le nombre d'or) et $\approx -0{,}618$.
2. $F^{10} = \begin{pmatrix} 89 & 55 \\ 55 & 34 \end{pmatrix}$ : ce sont $F_{11}$, $F_{10}$ et $F_9$.
3. Vers $\varphi \approx 1{,}618$. En diagonalisant, $F^k$ fait intervenir $\varphi^k$ et $(-0{,}618)^k$ ; le second tend vers 0, et le vecteur $(F_{k+1}, F_k)$ s'aligne sur le vecteur propre de $\varphi$, qui vaut $(\varphi, 1)$. Le rapport de ses composantes vaut $\varphi$.

## Exercice 3 — Série mélangée : la forme d'une fonction d'erreur

Une fonction d'erreur, près de son point le plus bas, ressemble à $E(x, y) = 5x^2 + 4xy + 2y^2$.

1. Écrivez la matrice symétrique associée, et calculez ses valeurs propres.
2. Le point $(0, 0)$ est-il un minimum ? Justifiez.
3. Dans quelle direction l'erreur augmente-t-elle le plus vite ? Le plus lentement ? Pourquoi une descente de gradient risque-t-elle de « zigzaguer » ?

### Correction

1. $S = \begin{pmatrix} 5 & 2 \\ 2 & 2 \end{pmatrix}$, de valeurs propres 6 et 1 (cours 1).
2. Oui : les deux valeurs propres sont strictement positives, $S$ est définie positive, la surface est un bol et $(0, 0)$ est son point le plus bas.
3. Le plus vite selon le vecteur propre de 6, $(2, 1)$ ; le plus lentement selon celui de 1, $(1, -2)$. Les lignes de niveau sont des ellipses très allongées (rapport des valeurs propres : 6). La pente est forte dans une direction et faible dans l'autre : un pas adapté à la direction raide est trop petit pour l'autre, et un pas plus grand fait rebondir d'un bord à l'autre de la vallée. Vous retrouverez ce problème à la semaine 7.

## Exercice 4 — Série mélangée : régression ou ACP ?

On reprend les cinq points du cours 5 : $(1, 2)$, $(2, 3)$, $(3, 3)$, $(4, 5)$, $(5, 6)$.

1. Calculez la droite des moindres carrés $y = c + m\,x$ (semaine 5) avec `np.polyfit`.
2. La première composante principale vaut environ $(0{,}693;\ 0{,}721)$, et la droite de l'ACP passe par le point moyen $(3;\ 3{,}8)$. Quelle est sa pente ?
3. Les deux pentes diffèrent. Expliquez pourquoi, en pensant aux distances que chaque méthode rend petites.

### Correction

1. `np.polyfit(x, y, 1)` donne une pente $m = 1$ et une ordonnée $c = 0{,}8$ : $y = 0{,}8 + x$.
2. $0{,}721 / 0{,}693 \approx 1{,}04$.
3. La régression rend petites les distances **verticales** entre les points et la droite : elle cherche à prédire $y$ à partir de $x$, et les deux variables n'ont pas le même rôle. L'ACP rend petites les distances **perpendiculaires** à la droite (une projection orthogonale) : elle traite les deux variables de la même façon, pour résumer les données. Deux questions différentes, deux droites légèrement différentes.
