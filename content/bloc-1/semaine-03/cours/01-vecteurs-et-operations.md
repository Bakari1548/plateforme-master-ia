# Les vecteurs et leurs opérations

Durée : 60 min

## Objectifs du cours

- Savoir ce que désigne $\mathbb{R}^n$ et lire un vecteur à $n$ composantes.
- Additionner des vecteurs et les multiplier par un nombre, par le calcul et par le dessin.
- Tracer des vecteurs avec Matplotlib.

## Pourquoi c'est utile en IA

Pour un modèle d'IA, tout est vecteur : un client décrit par son âge, son revenu et son nombre d'achats ; une image de 28 × 28 pixels ; un mot, représenté par quelques centaines de nombres qu'on appelle un **plongement** (_embedding_). Toutes les opérations de ce bloc, et presque tous les calculs d'un réseau de neurones, se ramènent aux deux opérations de ce cours : additionner des vecteurs et les multiplier par des nombres.

## Rappel : un vecteur, c'est une liste de nombres

Vous avez vu au cours 3 de la semaine 2 qu'un vecteur est une suite ordonnée de nombres, comme $\vec{v} = (3, 4)$, qu'on peut voir comme une flèche ou comme une fiche de données.

On note $\mathbb{R}^n$ l'ensemble de tous les vecteurs à $n$ composantes réelles :

- $\mathbb{R}^2$ est le plan : chaque vecteur $(x, y)$ est une flèche de l'origine au point $(x, y)$ ;
- $\mathbb{R}^3$ est l'espace qui nous entoure ;
- $\mathbb{R}^{784}$ est l'ensemble des images de 28 × 28 pixels. On ne peut plus le dessiner, mais tous les calculs restent les mêmes.

Les nombres seuls, comme 2 ou −0,5, s'appellent des **scalaires**, pour les distinguer des vecteurs.

## L'addition de deux vecteurs

On additionne deux vecteurs de même taille **composante par composante** :

$$
(2, 1) + (1, 3) = (2 + 1,\ 1 + 3) = (3, 4)
$$

**Sur un dessin**, on place la flèche de $\vec{v}$ au bout de celle de $\vec{u}$ : la somme $\vec{u} + \vec{v}$ va de l'origine jusqu'au bout de cette deuxième flèche. C'est aussi la diagonale du parallélogramme construit sur $\vec{u}$ et $\vec{v}$. Si $\vec{u}$ représente un déplacement de 2 pas vers l'est et 1 vers le nord, et $\vec{v}$ un déplacement de 1 vers l'est et 3 vers le nord, faire l'un puis l'autre revient au déplacement $(3, 4)$.

![À gauche, u = (2, 1) et v = (1, 3) mis bout à bout donnent u + v = (3, 4), diagonale du parallélogramme. À droite, 2u, 0,5u et −u restent sur la même droite que u.](images/operations.svg "Additionner, c'est mettre les flèches bout à bout ; multiplier par un nombre allonge, raccourcit ou retourne la flèche.")

## La multiplication par un scalaire

On multiplie un vecteur par un nombre $\lambda$ en multipliant **chaque composante** :

$$
2 \cdot (2, 1) = (4, 2), \qquad -1 \cdot (2, 1) = (-2, -1), \qquad 0 \cdot (2, 1) = (0, 0)
$$

Sur un dessin :

- $\lambda > 1$ allonge la flèche, $0 < \lambda < 1$ la raccourcit, sans changer sa direction ;
- $\lambda < 0$ la retourne : même direction, sens opposé ;
- $\lambda = 0$ donne le **vecteur nul** $\vec{0}$, la flèche de longueur nulle.

La **soustraction** s'en déduit : $\vec{u} - \vec{v} = \vec{u} + (-1)\,\vec{v}$. Géométriquement, $\vec{u} - \vec{v}$ est la flèche qui va du bout de $\vec{v}$ au bout de $\vec{u}$.

**Exemple résolu.** Avec $\vec{u} = (1, 2)$ et $\vec{v} = (3, -1)$ :

$$
2\vec{u} - \vec{v} = (2, 4) - (3, -1) = (2 - 3,\ 4 - (-1)) = (-1, 5)
$$

## Les règles de calcul

Ces deux opérations suivent les règles que vous connaissez pour les nombres : on peut changer l'ordre d'une somme ($\vec{u} + \vec{v} = \vec{v} + \vec{u}$), regrouper comme on veut, ajouter $\vec{0}$ ne change rien, et on peut développer : $\lambda(\vec{u} + \vec{v}) = \lambda\vec{u} + \lambda\vec{v}$.

Un ensemble où l'on peut additionner des éléments et les multiplier par des scalaires en respectant ces règles s'appelle un **espace vectoriel**. $\mathbb{R}^n$ en est l'exemple principal, et c'est celui dont nous nous servirons. Mais l'idée va plus loin : des signaux sonores, des images ou des polynômes s'additionnent et se multiplient de la même façon, donc tout ce que vous apprenez cette semaine s'applique aussi à eux.

## Un exemple en IA : l'arithmétique des mots

Dans un modèle de langue, chaque mot est un vecteur, et les directions de l'espace prennent un sens. Un résultat célèbre (modèle _word2vec_, 2013) : le vecteur $\vec{\text{roi}} - \vec{\text{homme}} + \vec{\text{femme}}$ tombe tout près de $\vec{\text{reine}}$. Soustraire puis ajouter des vecteurs revient ici à « changer le genre » d'un mot. Vous construirez ce genre de représentation au bloc 5.

## Avec NumPy et Matplotlib

```python
import numpy as np
import matplotlib.pyplot as plt

u = np.array([2, 1])
v = np.array([1, 3])
print(u + v, 2 * u, u - v)   # [3 4] [4 2] [ 1 -2]

fig, ax = plt.subplots()
for vecteur, couleur in [(u, "tab:blue"), (v, "tab:orange"), (u + v, "tab:green")]:
    ax.quiver(0, 0, vecteur[0], vecteur[1], color=couleur,
              angles="xy", scale_units="xy", scale=1)
ax.set_xlim(-1, 5); ax.set_ylim(-1, 5)
ax.set_aspect("equal"); ax.grid(True)
plt.show()
```

Les options `angles="xy", scale_units="xy", scale=1` demandent à `quiver` de dessiner les flèches à leur vraie longueur, dans les unités des axes. `set_aspect("equal")` garde la même échelle sur les deux axes, sans quoi les angles seraient déformés.

## À retenir

- $\mathbb{R}^n$ est l'ensemble des vecteurs à $n$ composantes ; les nombres seuls sont des scalaires.
- Addition et multiplication par un scalaire se font composante par composante.
- Sur un dessin : on met les flèches bout à bout pour les additionner ; multiplier par $\lambda$ allonge, raccourcit ou retourne la flèche.
- Un espace vectoriel est un ensemble muni de ces deux opérations et de leurs règles de calcul habituelles.
