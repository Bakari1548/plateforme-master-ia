# La jacobienne

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Quel est le gradient de $f(x, y) = x^2 y$ (semaine 7, cours 2) ?
2. Que vaut le produit de la matrice $\begin{pmatrix} 4 & 4 \\ 1 & 3 \end{pmatrix}$ par le vecteur $(0{,}1;\ -0{,}1)$ (semaine 4) ?
3. Que mesure la valeur absolue du déterminant d'une matrice $2 \times 2$ (semaine 4) ?

## Objectifs du cours

- Dériver une fonction qui renvoie **plusieurs** nombres, et ranger ses dérivées dans une matrice : la **jacobienne**.
- Utiliser la jacobienne pour approcher une fonction vectorielle près d'un point.
- Interpréter la jacobienne comme la transformation linéaire qui, localement, imite la fonction.
- Calculer la jacobienne d'une couche de réseau de neurones.

## Pourquoi c'est utile en IA

Une couche de réseau de neurones prend un vecteur et renvoie un vecteur : 784 pixels en entrée, 128 nombres en sortie, par exemple. Le gradient de la semaine 7 ne suffit plus, car il concerne une fonction qui renvoie **un seul** nombre. La jacobienne est l'outil qui décrit comment chaque sortie réagit à chaque entrée. La rétropropagation, que nous construisons cette semaine, n'est rien d'autre qu'un enchaînement de produits de jacobiennes.

## Des fonctions qui renvoient des vecteurs

Jusqu'ici, nos fonctions de plusieurs variables renvoyaient un nombre : une altitude, une erreur. Une **fonction vectorielle** renvoie plusieurs nombres :

$$
\vec{f} : \mathbb{R}^n \to \mathbb{R}^m, \qquad \vec{f}(\vec{x}) = \big(f_1(\vec{x}),\ f_2(\vec{x}),\ \ldots,\ f_m(\vec{x})\big)
$$

Chaque $f_i$ est une fonction ordinaire de $n$ variables : on l'appelle une **composante** de $\vec{f}$. Quelques exemples :

- les coordonnées polaires : $(r, \theta) \mapsto (r\cos\theta,\ r\sin\theta)$ transforme une distance et un angle en un point du plan ($n = m = 2$) ;
- une couche de neurones : $\vec{x} \mapsto W\vec{x} + \vec{b}$, de $\mathbb{R}^{784}$ vers $\mathbb{R}^{128}$ ;
- la fonction $\vec{f}(x, y) = (x^2 y,\ x + 3y)$, qui nous servira d'exemple.

## La matrice jacobienne

Chaque composante $f_i$ a un gradient, avec $n$ dérivées partielles. On empile ces gradients en lignes : on obtient une matrice à $m$ lignes et $n$ colonnes, la **matrice jacobienne** de $\vec{f}$ :

$$
J = \begin{pmatrix}
\dfrac{\partial f_1}{\partial x_1} & \cdots & \dfrac{\partial f_1}{\partial x_n} \\
\vdots & & \vdots \\
\dfrac{\partial f_m}{\partial x_1} & \cdots & \dfrac{\partial f_m}{\partial x_n}
\end{pmatrix}
\qquad
J_{ij} = \frac{\partial f_i}{\partial x_j}
$$

Pour s'en souvenir : **une ligne par sortie, une colonne par entrée.** L'élément $J_{ij}$ dit de combien la sortie $i$ change quand on pousse un peu l'entrée $j$. Quand $m = 1$, la jacobienne n'a qu'une ligne : c'est le gradient, écrit en ligne.

**Exemple résolu.** $\vec{f}(x, y) = (x^2 y,\ x + 3y)$ au point $(2, 1)$.

1. Première ligne, la composante $f_1 = x^2 y$ : $\dfrac{\partial f_1}{\partial x} = 2xy$ et $\dfrac{\partial f_1}{\partial y} = x^2$.
2. Deuxième ligne, la composante $f_2 = x + 3y$ : $\dfrac{\partial f_2}{\partial x} = 1$ et $\dfrac{\partial f_2}{\partial y} = 3$.
3. Au point $(2, 1)$ :

$$
J(2, 1) = \begin{pmatrix} 2xy & x^2 \\ 1 & 3 \end{pmatrix} = \begin{pmatrix} 4 & 4 \\ 1 & 3 \end{pmatrix}
$$

> **À vous (1).** Calculez la jacobienne de $\vec{g}(x, y, z) = (xy,\ y + z^2)$. Quelle est sa taille ?

## La jacobienne prédit la fonction

Au cours 2 de la semaine 7, le gradient donnait $f(\vec{a} + \vec{h}) \approx f(\vec{a}) + \nabla f \cdot \vec{h}$. Pour une fonction vectorielle, on fait la même chose sur chaque composante, et les produits scalaires se rassemblent en un produit matrice-vecteur :

$$
\vec{f}(\vec{a} + \vec{h}) \approx \vec{f}(\vec{a}) + J(\vec{a})\,\vec{h}
$$

**Exemple résolu.** On part de $(2, 1)$, où $\vec{f}(2, 1) = (4, 5)$, et on fait le pas $\vec{h} = (0{,}1;\ -0{,}1)$.

1. $J\vec{h} = \begin{pmatrix} 4 & 4 \\ 1 & 3 \end{pmatrix}\begin{pmatrix} 0{,}1 \\ -0{,}1 \end{pmatrix} = \begin{pmatrix} 0 \\ -0{,}2 \end{pmatrix}$.
2. Prédiction : $\vec{f}(2{,}1;\ 0{,}9) \approx (4;\ 4{,}8)$.
3. Valeur exacte : $(4{,}41 \times 0{,}9;\ 2{,}1 + 2{,}7) = (3{,}969;\ 4{,}8)$.

La deuxième composante est exacte (elle est linéaire) ; la première est à $0{,}03$ près.

## Ce que la jacobienne représente

Vous avez vu en semaine 4 qu'une matrice est une transformation linéaire : elle étire, tourne, cisaille le plan. La formule $\vec{f}(\vec{a} + \vec{h}) \approx \vec{f}(\vec{a}) + J\vec{h}$ dit que, **vue de très près**, une fonction quelconque se comporte comme la transformation linéaire $J$. Une fonction courbe tous les traits d'une grille ; mais si l'on zoome sur un petit carré, son image est presque un parallélogramme, celui que dessine $J$.

**Exemple : les coordonnées polaires.** $\vec{f}(r, \theta) = (r\cos\theta,\ r\sin\theta)$.

$$
J = \begin{pmatrix} \cos\theta & -r\sin\theta \\ \sin\theta & r\cos\theta \end{pmatrix}, \qquad \det J = r\cos^2\theta + r\sin^2\theta = r
$$

Le déterminant mesure de combien les aires sont multipliées (semaine 4). Ici, il vaut $r$ : un petit rectangle de côtés $dr$ et $d\theta$ devient un morceau de couronne d'aire environ $r\,dr\,d\theta$. Loin du centre, le même écart d'angle couvre davantage de terrain.

![À gauche, une grille régulière dans le plan (r, θ), avec un petit carré colorié. À droite, son image par les coordonnées polaires : les droites deviennent des cercles et des rayons, et le petit carré devient un morceau de couronne presque égal au parallélogramme dessiné par la jacobienne.](images/jacobienne-polaire.svg 'Vu de près, le petit carré se transforme presque en parallélogramme : celui de la jacobienne. Loin du centre, il s’agrandit, car det J = r.')

## La jacobienne d'une couche de neurones

**La partie linéaire.** Une couche calcule $\vec{z} = W\vec{x} + \vec{b}$. La sortie $z_i = \sum_j W_{ij}x_j + b_i$ a pour dérivée par rapport à $x_j$ le coefficient $W_{ij}$. Donc :

$$
J = W
$$

La jacobienne d'une fonction linéaire est sa propre matrice, partout : son approximation linéaire est exacte.

**L'activation.** Ensuite, la couche applique une fonction, par exemple la sigmoïde, à **chaque** composante séparément : $a_i = \sigma(z_i)$. La sortie $a_i$ ne dépend que de $z_i$ : toutes les dérivées croisées sont nulles, et la jacobienne est **diagonale** :

$$
J = \begin{pmatrix} \sigma'(z_1) & & 0 \\ & \ddots & \\ 0 & & \sigma'(z_m) \end{pmatrix}
$$

**Exemple résolu.** $W = \begin{pmatrix} 1 & -1 & 2 \\ 0 & 3 & 1 \end{pmatrix}$, $\vec{b} = \vec{0}$ et $\vec{x} = (1, 1, 0)$.

1. $\vec{z} = W\vec{x} = (0, 3)$ : la jacobienne de la partie linéaire est $W$, de taille $2 \times 3$ (2 sorties, 3 entrées).
2. Activation : $\sigma(0) = 0{,}5$, de dérivée $0{,}25$ ; $\sigma(3) \approx 0{,}953$, de dérivée $0{,}953 \times 0{,}047 \approx 0{,}045$. La jacobienne de l'activation est $\begin{pmatrix} 0{,}25 & 0 \\ 0 & 0{,}045 \end{pmatrix}$.

Le deuxième neurone est **saturé** : sa sortie est proche de 1, et elle ne réagit presque plus aux entrées. Nous verrons au cours 2 comment combiner ces deux jacobiennes.

> **À vous (2).** Une couche transforme 784 pixels en 128 nombres. Quelle est la taille de la jacobienne de sa partie linéaire ?

## En Python

```python
import numpy as np

def f(p):
    x, y = p
    return np.array([x**2 * y, x + 3 * y])

def jacobienne(p):
    x, y = p
    return np.array([[2 * x * y, x**2], [1, 3]])

def jacobienne_numerique(f, a, h=1e-5):
    a = np.asarray(a, dtype=float)
    colonnes = []
    for j in range(a.size):            # une colonne par entrée
        e = np.zeros_like(a)
        e[j] = h
        colonnes.append((f(a + e) - f(a - e)) / (2 * h))
    return np.column_stack(colonnes)

a = np.array([2.0, 1.0])
print(jacobienne(a))                               # [[4. 4.] [1. 3.]]
print(jacobienne_numerique(f, a).round(6))         # la même chose
print(f(a) + jacobienne(a) @ [0.1, -0.1], f(a + [0.1, -0.1]))   # [4.  4.8] [3.969 4.8  ]

# Coordonnées polaires : le déterminant vaut r
polaire = lambda p: np.array([p[0] * np.cos(p[1]), p[0] * np.sin(p[1])])
print(np.linalg.det(jacobienne_numerique(polaire, [2.0, np.pi / 6])).round(6))   # 2.0

# Une couche : la jacobienne de σ(Wx) vaut diag(σ'(z)) @ W
W = np.array([[1, -1, 2], [0, 3, 1]])
sigma = lambda z: 1 / (1 + np.exp(-z))
couche = lambda x: sigma(W @ x)
x = np.array([1.0, 1.0, 0.0])
z = W @ x
print((np.diag(sigma(z) * (1 - sigma(z))) @ W).round(3))
print(jacobienne_numerique(couche, x).round(3))    # identique
```

La dernière ligne compare la jacobienne de toute la couche, calculée numériquement, au produit $\text{diag}(\sigma'(\vec{z}))\,W$ : c'est un avant-goût de la règle de la chaîne du cours 2.

## À retenir

- Pour $\vec{f} : \mathbb{R}^n \to \mathbb{R}^m$, la jacobienne est la matrice $m \times n$ des $\dfrac{\partial f_i}{\partial x_j}$ : une ligne par sortie, une colonne par entrée.
- Près d'un point : $\vec{f}(\vec{a} + \vec{h}) \approx \vec{f}(\vec{a}) + J\vec{h}$. Vue de près, la fonction est la transformation linéaire $J$ ; $|\det J|$ dit comment elle multiplie les aires.
- Pour $m = 1$, la jacobienne est le gradient écrit en ligne.
- Couche de neurones : la jacobienne de $W\vec{x} + \vec{b}$ est $W$ ; celle d'une activation appliquée composante par composante est diagonale.

## Réponses

**Questions de rappel.**

1. $\nabla f = (2xy,\ x^2)$.
2. $(4 \times 0{,}1 + 4 \times (-0{,}1);\ 1 \times 0{,}1 + 3 \times (-0{,}1)) = (0;\ -0{,}2)$.
3. Le facteur par lequel la transformation multiplie les aires.

**À vous (1).** $J = \begin{pmatrix} y & x & 0 \\ 0 & 1 & 2z \end{pmatrix}$ : 2 lignes (2 sorties) et 3 colonnes (3 entrées), donc une matrice $2 \times 3$.

**À vous (2).** 128 sorties et 784 entrées : $128 \times 784$, soit $100\,352$ dérivées partielles. C'est la taille de la matrice $W$.
