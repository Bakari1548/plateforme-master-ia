# La matrice comme transformation

Durée : 75 min

## Pour commencer : trois questions de rappel

Répondez de tête avant de lire la suite. Les réponses sont à la fin du cours.

1. Que donne le produit $M\vec{x}$ quand on regarde les colonnes de $M$ (semaine 3, cours 2) ?
2. Quelle est la taille du produit d'une matrice $2 \times 2$ par un vecteur colonne $2 \times 1$ ?
3. Écrivez $(3, -1)$ comme combinaison de $\vec{e}_1 = (1, 0)$ et $\vec{e}_2 = (0, 1)$.

## Objectifs du cours

- Voir une matrice comme une **machine** qui transforme chaque vecteur en un autre vecteur.
- Savoir lire, sans calcul, ce que fait une matrice : les colonnes sont les images de $\vec{e}_1$ et $\vec{e}_2$.
- Construire la matrice d'une transformation (étirement, rotation, symétrie, cisaillement, projection).
- Reconnaître une transformation **linéaire**, et savoir dire pourquoi une autre ne l'est pas.

## Pourquoi c'est utile en IA

Une couche d'un réseau de neurones calcule $\vec{y} = W\vec{x} + \vec{b}$ : elle multiplie le vecteur d'entrée par une matrice de poids $W$. Comprendre ce que fait une matrice, c'est comprendre ce que fait une couche : elle **déforme l'espace des données** pour rendre les classes plus faciles à séparer. Cette image géométrique vous servira jusqu'aux Transformers.

## Une matrice est une machine à transformer des vecteurs

Jusqu'ici, une matrice était un tableau de nombres. Changeons de regard : une matrice $A$ de taille $2 \times 2$ définit une **fonction** qui prend un vecteur $\vec{x}$ du plan et renvoie le vecteur $A\vec{x}$, lui aussi dans le plan.

**Exemple.** Avec $A = \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix}$ et $\vec{x} = \begin{pmatrix} 1 \\ 2 \end{pmatrix}$ :

$$
A\vec{x} = \begin{pmatrix} 2 \times 1 + 1 \times 2 \\ 1 \times 1 + 1 \times 2 \end{pmatrix} = \begin{pmatrix} 4 \\ 3 \end{pmatrix}
$$

La machine $A$ a envoyé le point $(1, 2)$ sur le point $(4, 3)$. On dit que $(4, 3)$ est l'**image** de $(1, 2)$ par $A$.

Appliquée à **tous** les points du plan à la fois, la matrice déplace, étire et tourne l'espace entier. C'est cette vision d'ensemble qui rend les matrices faciles à comprendre.

## L'idée clé : les colonnes sont les images de $\vec{e}_1$ et $\vec{e}_2$

Calculons l'image des deux vecteurs de la base canonique par $A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$ :

$$
A\vec{e}_1 = \begin{pmatrix} a & b \\ c & d \end{pmatrix} \begin{pmatrix} 1 \\ 0 \end{pmatrix} = \begin{pmatrix} a \\ c \end{pmatrix}, \qquad
A\vec{e}_2 = \begin{pmatrix} a & b \\ c & d \end{pmatrix} \begin{pmatrix} 0 \\ 1 \end{pmatrix} = \begin{pmatrix} b \\ d \end{pmatrix}
$$

**La première colonne de $A$ est l'image de $\vec{e}\_1$, la deuxième colonne est l'image de $\vec{e}\_2$.** C'est la phrase la plus utile de la semaine.

Pourquoi cela suffit-il à connaître l'image de **tous** les vecteurs ? Parce que tout vecteur s'écrit $\vec{x} = x\,\vec{e}_1 + y\,\vec{e}_2$, et qu'une matrice respecte les combinaisons linéaires :

$$
A\vec{x} = x\,A\vec{e}_1 + y\,A\vec{e}_2
$$

Autrement dit, $A\vec{x}$ s'obtient en refaisant, **dans la nouvelle grille**, le même trajet que $\vec{x}$ dans l'ancienne : $x$ pas le long de $A\vec{e}_1$, puis $y$ pas le long de $A\vec{e}_2$. Vérifions avec l'exemple : $1 \cdot (2, 1) + 2 \cdot (1, 1) = (4, 3)$. C'est bien le résultat trouvé plus haut.

![À gauche, le quadrillage habituel, le carré unité et les vecteurs e1 et e2. À droite, le quadrillage déformé par A : e1 devient (2, 1), e2 devient (1, 1), et le carré unité devient un parallélogramme de sommet opposé (3, 2).](images/colonnes-images.svg 'La matrice A envoie e₁ sur sa première colonne (2, 1) et e₂ sur sa deuxième colonne (1, 1) ; tout le quadrillage suit.')

**Exemple résolu : l'image du carré unité.** Le carré de sommets $(0, 0)$, $(1, 0)$, $(1, 1)$, $(0, 1)$ devient le parallélogramme de sommets :

- $A(0, 0) = (0, 0)$ : l'origine ne bouge jamais ;
- $A(1, 0) = (2, 1)$, la première colonne ;
- $A(0, 1) = (1, 1)$, la deuxième colonne ;
- $A(1, 1) = (2, 1) + (1, 1) = (3, 2)$, la somme des deux colonnes.

## Ce que fait une transformation linéaire

Une transformation $T$ est dite **linéaire** quand elle respecte les deux opérations sur les vecteurs :

$$
T(\vec{u} + \vec{v}) = T(\vec{u}) + T(\vec{v}) \qquad \text{et} \qquad T(\lambda\vec{u}) = \lambda\,T(\vec{u})
$$

Toute matrice définit une transformation linéaire, et inversement, toute transformation linéaire du plan s'écrit avec une matrice : celle dont les colonnes sont $T(\vec{e}_1)$ et $T(\vec{e}_2)$.

Géométriquement, une transformation linéaire :

- **laisse l'origine en place** : $T(\vec{0}) = \vec{0}$ ;
- **envoie les droites sur des droites** (ou sur un point) ;
- **garde les lignes du quadrillage parallèles et régulièrement espacées**.

**Deux contre-exemples.**

- La translation $T(\vec{x}) = \vec{x} + (1, 0)$ n'est **pas** linéaire : elle déplace l'origine, puisque $T(\vec{0}) = (1, 0)$. C'est pourquoi une couche de réseau s'écrit $W\vec{x} + \vec{b}$ : la partie $W\vec{x}$ est linéaire, et le biais $\vec{b}$ ajoute la translation.
- $T(x, y) = (x^2, y)$ n'est pas linéaire : $T(2, 0) = (4, 0)$, alors que $2\,T(1, 0) = (2, 0)$.

> **À vous (1).** La transformation $T(x, y) = (3y, x - y)$ est-elle linéaire ? Si oui, écrivez sa matrice.

## Une galerie de transformations

Pour construire la matrice d'une transformation, on se demande seulement **où vont $\vec{e}\_1$ et $\vec{e}\_2$**, et on range les réponses en colonnes.

| Transformation                 | Image de $\vec{e}_1$ | Image de $\vec{e}_2$ | Matrice                                            |
| ------------------------------ | -------------------- | -------------------- | -------------------------------------------------- |
| Étirement (×2 en x, ×0,5 en y) | $(2, 0)$             | $(0; 0{,}5)$         | $\begin{pmatrix} 2 & 0 \\ 0 & 0{,}5 \end{pmatrix}$ |
| Rotation de 90°                | $(0, 1)$             | $(-1, 0)$            | $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$    |
| Symétrie par rapport à l'axe x | $(1, 0)$             | $(0, -1)$            | $\begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$    |
| Cisaillement                   | $(1, 0)$             | $(1, 1)$             | $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$     |
| Projection sur l'axe x         | $(1, 0)$             | $(0, 0)$             | $\begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$     |

![Quatre panneaux montrant le quadrillage et le carré unité transformés : étirement horizontal, rotation de 90 degrés, cisaillement qui penche le carré, et projection qui l'écrase sur l'axe x.](images/transformations.svg "Quatre transformations : les flèches orange et rouge sont les images de e₁ et e₂, c'est-à-dire les colonnes de la matrice.")

**La rotation d'un angle quelconque $\theta$.** En tournant de $\theta$, $\vec{e}_1 = (1, 0)$ arrive en $(\cos\theta, \sin\theta)$ et $\vec{e}_2 = (0, 1)$ arrive en $(-\sin\theta, \cos\theta)$. D'où :

$$
R_\theta = \begin{pmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{pmatrix}
$$

Pour $\theta = 90°$, $\cos\theta = 0$ et $\sin\theta = 1$ : on retrouve la matrice du tableau.

Remarquez la projection : elle **écrase** le plan sur une droite. Deux points différents, comme $(1, 2)$ et $(1, 5)$, ont la même image $(1, 0)$ : on ne peut plus revenir en arrière. Nous verrons au cours 4 que c'est exactement ce que détecte le déterminant.

> **À vous (2).** Quelle est l'image de $(1, 2)$ par la rotation de 90° ? Faites le calcul, puis vérifiez sur un dessin.

## Avec NumPy et Matplotlib

On applique une matrice à de nombreux points d'un coup en les rangeant **en colonnes** dans un tableau $2 \times n$ : le produit `A @ points` transforme toutes les colonnes à la fois.

```python
import numpy as np
import matplotlib.pyplot as plt

A = np.array([[2, 1],
              [1, 1]])
carre = np.array([[0, 1, 1, 0, 0],      # abscisses des sommets (on revient au départ)
                  [0, 0, 1, 1, 0]])     # ordonnées
image = A @ carre                        # chaque colonne est transformée
print(image)
# [[0 2 3 1 0]
#  [0 1 2 1 0]]

plt.plot(carre[0], carre[1], label="carré unité")
plt.plot(image[0], image[1], label="image par A")
plt.axis("equal"); plt.grid(True); plt.legend()
plt.show()
```

## À retenir

- Une matrice $A$ transforme chaque vecteur $\vec{x}$ en $A\vec{x}$ ; appliquée à tout le plan, elle le déforme.
- **Les colonnes de $A$ sont les images de $\vec{e}\_1$ et $\vec{e}\_2$** : pour construire une matrice, on cherche où vont ces deux vecteurs.
- Une transformation linéaire garde l'origine fixe et le quadrillage parallèle et régulier ; une translation n'est pas linéaire.
- Rotation d'angle $\theta$ : $\begin{pmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{pmatrix}$.

## Réponses

**Questions de rappel.**

1. $M\vec{x}$ est la combinaison linéaire des colonnes de $M$, avec les composantes de $\vec{x}$ comme coefficients.
2. $(2 \times 2)(2 \times 1)$ donne un vecteur colonne $2 \times 1$.
3. $(3, -1) = 3\,\vec{e}_1 - \vec{e}_2$.

**À vous (1).** Oui : chaque composante est une combinaison de $x$ et $y$, sans constante ni carré. $T(\vec{e}_1) = T(1, 0) = (0, 1)$ et $T(\vec{e}_2) = T(0, 1) = (3, -1)$, donc $T$ a pour matrice $\begin{pmatrix} 0 & 3 \\ 1 & -1 \end{pmatrix}$.

**À vous (2).** $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 1 \\ 2 \end{pmatrix} = \begin{pmatrix} -2 \\ 1 \end{pmatrix}$. Sur le dessin, la flèche $(1, 2)$ a tourné d'un quart de tour vers la gauche.
