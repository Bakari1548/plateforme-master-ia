# Diagonalisation

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Quelles sont les valeurs propres de $\begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$ (cours 1) ?
2. Que représente le produit $AB$ en termes de transformations (semaine 4, cours 2) ?
3. Comment écrit-on l'inverse d'une matrice $2 \times 2$ (semaine 4, cours 4) ?

## Objectifs du cours

- Écrire une matrice sous la forme $A = PDP^{-1}$, avec $D$ diagonale.
- Comprendre ce que veut dire cette écriture : changer de base pour que la matrice ne fasse plus qu'étirer.
- Calculer facilement les puissances $A^k$, et prévoir le comportement à long terme d'un processus répété.
- Savoir qu'une matrice n'est pas toujours diagonalisable.

## Pourquoi c'est utile en IA

Beaucoup de phénomènes s'écrivent comme une même transformation appliquée encore et encore : une population qui migre chaque année, un internaute qui clique de page en page, un signal qui traverse les couches d'un réseau. Pour savoir où cela mène, il faut calculer $A^k$ pour $k$ grand, et la diagonalisation rend ce calcul immédiat. C'est le principe des **chaînes de Markov**, utilisées en traitement du langage et dans PageRank. C'est aussi ce qui explique pourquoi les gradients d'un réseau récurrent explosent quand une valeur propre dépasse 1, et s'éteignent quand elles sont toutes plus petites que 1.

## L'idée : dans la bonne base, la matrice ne fait qu'étirer

Reprenons $A = \begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$, de valeurs propres 5 et 2, et de vecteurs propres $\vec{v}_1 = (1, 1)$ et $\vec{v}_2 = (1, -2)$ (cours 1). Ces deux vecteurs forment une base du plan. Dans cette base, la matrice est très simple : elle multiplie la première coordonnée par 5, et la seconde par 2. C'est une matrice **diagonale** :

$$
D = \begin{pmatrix} 5 & 0 \\ 0 & 2 \end{pmatrix}
$$

Pour appliquer $A$ à un vecteur, on peut donc faire trois étapes :

1. passer dans la base des vecteurs propres ($P^{-1}$) ;
2. étirer chaque coordonnée ($D$) ;
3. revenir dans la base habituelle ($P$).

Ce qui s'écrit, en lisant le produit de droite à gauche comme à la semaine 4 :

$$
A = P\,D\,P^{-1}, \qquad P = \begin{pmatrix} 1 & 1 \\ 1 & -2 \end{pmatrix} \text{ (vecteurs propres en colonnes)}
$$

**Diagonaliser** une matrice, c'est trouver cette écriture.

## Diagonaliser pas à pas

**Exemple résolu.** $A = \begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$.

1. **Valeurs propres** : $5$ et $2$ (équation caractéristique, cours 1).
2. **Vecteurs propres** : $(1, 1)$ et $(1, -2)$, rangés en colonnes dans $P$, **dans le même ordre** que les valeurs propres dans $D$.
3. **Inverse de $P$** : $\det P = -2 - 1 = -3$, donc $P^{-1} = \dfrac{1}{-3}\begin{pmatrix} -2 & -1 \\ -1 & 1 \end{pmatrix} = \dfrac{1}{3}\begin{pmatrix} 2 & 1 \\ 1 & -1 \end{pmatrix}$.
4. **Vérification** : $PD = \begin{pmatrix} 5 & 2 \\ 5 & -4 \end{pmatrix}$, puis $PDP^{-1} = \dfrac{1}{3}\begin{pmatrix} 10 + 2 & 5 - 2 \\ 10 - 4 & 5 + 4 \end{pmatrix} = \begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$ ✓.

Une matrice $n \times n$ est **diagonalisable** quand elle possède $n$ vecteurs propres libres, c'est-à-dire une base de vecteurs propres. C'est toujours le cas si ses $n$ valeurs propres sont toutes différentes.

## Le grand avantage : les puissances

Appliquer $A$ trois fois, c'est $A^3 = (PDP^{-1})(PDP^{-1})(PDP^{-1})$. Les $P^{-1}P$ du milieu se simplifient, et il reste

$$
A^k = P\,D^k\,P^{-1}, \qquad D^k = \begin{pmatrix} 5^k & 0 \\ 0 & 2^k \end{pmatrix}
$$

Élever une matrice diagonale à une puissance, c'est élever chaque nombre de la diagonale. Pour $k = 3$ : $D^3 = \begin{pmatrix} 125 & 0 \\ 0 & 8 \end{pmatrix}$, et l'on trouve $A^3 = \begin{pmatrix} 86 & 39 \\ 78 & 47 \end{pmatrix}$, sans faire trois produits de matrices.

Surtout, on voit ce qui se passe quand $k$ grandit : $5^k$ écrase $2^k$. Après beaucoup d'étapes, presque tout vecteur finit aligné sur le vecteur propre de la plus grande valeur propre, ici $(1, 1)$. C'est la **direction dominante**.

> **À vous (1).** Sans calculer $A^{10}$, dites vers quoi tend la direction de $A^{10}\begin{pmatrix} 1 \\ 0 \end{pmatrix}$, et pourquoi.

## Une application : où vit la population dans 20 ans ?

Chaque année, 10 % des habitants des villes partent à la campagne, et 20 % des habitants de la campagne s'installent en ville. Si $\vec{x}_k = (\text{ville}, \text{campagne})$ est la répartition de la population l'année $k$, en proportions :

$$
\vec{x}_{k+1} = M\,\vec{x}_k, \qquad M = \begin{pmatrix} 0{,}9 & 0{,}2 \\ 0{,}1 & 0{,}8 \end{pmatrix}
$$

Chaque colonne de $M$ décrit d'où viennent et où vont les habitants, et somme à 1. C'est une **chaîne de Markov**. Partons de 20 % en ville : $\vec{x}_0 = (0{,}2;\ 0{,}8)$. Alors $\vec{x}_1 = (0{,}34;\ 0{,}66)$, $\vec{x}_2 = (0{,}438;\ 0{,}562)$… Où cela s'arrête-t-il ?

Diagonalisons. L'équation caractéristique donne $\lambda_1 = 1$ et $\lambda_2 = 0{,}7$, avec les vecteurs propres $(2, 1)$ et $(1, -1)$. En écrivant $\vec{x}_0$ dans cette base :

$$
\vec{x}_k = \begin{pmatrix} 2/3 \\ 1/3 \end{pmatrix} - 0{,}467 \times 0{,}7^k \begin{pmatrix} 1 \\ -1 \end{pmatrix}
$$

Comme $0{,}7^k$ tend vers 0, la population se stabilise à **deux tiers en ville et un tiers à la campagne**, quel que soit le point de départ. Cette répartition d'équilibre est le vecteur propre de valeur propre 1, divisé par la somme de ses composantes.

![Part de la population en ville au fil des années, pour trois points de départ différents (20 %, 50 % et 90 %) : les trois courbes se rapprochent de deux tiers.](images/chaine-markov.svg 'Quel que soit le point de départ, la part de la population en ville tend vers deux tiers : le vecteur propre de valeur propre 1.')

PageRank fonctionne de la même façon : un internaute imaginaire clique au hasard de page en page, et l'importance d'une page est la proportion du temps qu'il y passe à long terme, c'est-à-dire le vecteur propre de valeur propre 1 de la matrice des liens.

> **À vous (2).** Vérifiez que $(2, 1)$ est bien un vecteur propre de $M$ pour la valeur propre 1.

## Quand ça ne marche pas

Le cisaillement $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ n'a qu'une seule direction propre, l'axe des $x$ (exercice 3 du cours 1). Il n'existe pas de base de vecteurs propres : la matrice **n'est pas diagonalisable**. Et une rotation n'a même pas de vecteur propre réel. Les matrices symétriques, au contraire, sont toujours diagonalisables, et de la meilleure façon possible : c'est le sujet du cours 3.

## En Python

```python
import numpy as np

A = np.array([[4.0, 1.0], [2.0, 3.0]])
P = np.array([[1.0, 1.0], [1.0, -2.0]])
D = np.diag([5.0, 2.0])
print(np.allclose(P @ D @ np.linalg.inv(P), A))      # True

print(np.linalg.matrix_power(A, 3))                   # [[86. 39.] [78. 47.]]
print(P @ np.diag([5.0**3, 2.0**3]) @ np.linalg.inv(P))   # même résultat

M = np.array([[0.9, 0.2], [0.1, 0.8]])
x = np.array([0.2, 0.8])
for annee in range(20):
    x = M @ x
print(x.round(3))                                     # [0.666 0.334] : presque 2/3 et 1/3
```

## À retenir

- $A = PDP^{-1}$ : $P$ contient les vecteurs propres en colonnes, $D$ les valeurs propres sur sa diagonale, dans le même ordre.
- Dans la base des vecteurs propres, la matrice ne fait qu'étirer.
- $A^k = PD^kP^{-1}$ : on élève les valeurs propres à la puissance $k$. La plus grande finit par dominer.
- Une chaîne de Markov tend vers le vecteur propre de valeur propre 1.
- Diagonalisable ⟺ il existe une base de vecteurs propres ; ce n'est pas toujours le cas (cisaillement).

## Réponses

**Questions de rappel.**

1. 5 et 2.
2. Faire $B$, puis $A$.
3. $\begin{pmatrix} a & b \\ c & d \end{pmatrix}^{-1} = \dfrac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$.

**À vous (1).** Vers la direction de $(1, 1)$. En écrivant $(1, 0)$ dans la base des vecteurs propres, $A^{10}$ multiplie la composante selon $(1, 1)$ par $5^{10} \approx 9{,}8$ millions, et celle selon $(1, -2)$ par seulement $2^{10} = 1\,024$. La première écrase la seconde.

**À vous (2).** $M\begin{pmatrix} 2 \\ 1 \end{pmatrix} = \begin{pmatrix} 1{,}8 + 0{,}2 \\ 0{,}2 + 0{,}8 \end{pmatrix} = \begin{pmatrix} 2 \\ 1 \end{pmatrix}$ ✓ : ce vecteur est inchangé, valeur propre 1. Divisé par $2 + 1 = 3$, il donne la répartition d'équilibre $(2/3, 1/3)$.
