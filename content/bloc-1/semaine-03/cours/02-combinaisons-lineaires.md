# Combinaisons linéaires et espace engendré

Durée : 60 min

## Objectifs du cours

- Écrire un vecteur comme combinaison linéaire d'autres vecteurs, en trouvant les coefficients.
- Faire le lien entre combinaison linéaire et produit matrice-vecteur.
- Décrire l'ensemble des vecteurs que l'on peut atteindre avec une famille donnée.

## Pourquoi c'est utile en IA

Un modèle linéaire, comme la régression linéaire, prédit en faisant une **combinaison linéaire** des caractéristiques : prix prédit $= w_1 \times \text{surface} + w_2 \times \text{nombre de pièces} + \dots$ Apprendre, c'est trouver les bons coefficients $w_i$. Et la question « quelles prédictions ce modèle peut-il faire ? » revient à décrire un espace engendré, la notion centrale de ce cours.

## Qu'est-ce qu'une combinaison linéaire ?

Une **combinaison linéaire** des vecteurs $\vec{v}_1, \dots, \vec{v}_k$ est un vecteur de la forme :

$$
a_1 \vec{v}_1 + a_2 \vec{v}_2 + \dots + a_k \vec{v}_k
$$

où $a_1, \dots, a_k$ sont des scalaires, appelés les **coefficients**. On ne fait que les deux opérations du cours 1 : multiplier par des nombres, puis additionner.

**Exemple.** Avec $\vec{u} = (1, 1)$ et $\vec{v} = (1, -1)$ : $3\vec{u} + 2\vec{v} = (3, 3) + (2, -2) = (5, 1)$.

**Le cas le plus simple.** Avec $\vec{e}_1 = (1, 0)$ et $\vec{e}_2 = (0, 1)$, tout vecteur du plan est une combinaison linéaire : $(x, y) = x\,\vec{e}_1 + y\,\vec{e}_2$. Les coordonnées d'un vecteur sont ses coefficients sur $\vec{e}_1$ et $\vec{e}_2$.

## Trouver les coefficients

La question inverse est plus intéressante : peut-on écrire $\vec{w} = (5, 4)$ comme combinaison de $\vec{u} = (1, 1)$ et $\vec{v} = (1, -1)$, et avec quels coefficients ?

On cherche $a$ et $b$ tels que $a(1, 1) + b(1, -1) = (5, 4)$. Composante par composante, cela donne un système :

$$
\begin{cases} a + b = 5 \\ a - b = 4 \end{cases}
$$

En additionnant les deux lignes : $2a = 9$, donc $a = 4{,}5$. Puis $b = 5 - a = 0{,}5$. Vérification : $4{,}5\,(1, 1) + 0{,}5\,(1, -1) = (4{,}5 + 0{,}5,\ 4{,}5 - 0{,}5) = (5, 4)$.

## Le lien avec les matrices

Rangeons $\vec{u}$ et $\vec{v}$ comme **colonnes** d'une matrice $M$. Le produit de $M$ par le vecteur des coefficients donne exactement la combinaison linéaire :

$$
\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix} \begin{pmatrix} a \\ b \end{pmatrix} = \begin{pmatrix} a + b \\ a - b \end{pmatrix} = a \begin{pmatrix} 1 \\ 1 \end{pmatrix} + b \begin{pmatrix} 1 \\ -1 \end{pmatrix}
$$

C'est l'idée la plus importante de la semaine : **un produit matrice-vecteur $M\vec{x}$ est une combinaison linéaire des colonnes de $M$**, avec les composantes de $\vec{x}$ comme coefficients. Trouver les coefficients revient donc à résoudre $M\vec{x} = \vec{w}$, ce que fait `np.linalg.solve` :

```python
import numpy as np

u = np.array([1, 1])
v = np.array([1, -1])
M = np.column_stack([u, v])          # u et v en colonnes
coefs = np.linalg.solve(M, np.array([5, 4]))
print(coefs)                          # [4.5 0.5]
print(M @ coefs)                      # [5. 4.] : on retrouve w
```

## L'espace engendré

L'**espace engendré** par une famille de vecteurs, noté $\mathrm{Vect}(\vec{v}_1, \dots, \vec{v}_k)$, est l'ensemble de **toutes** leurs combinaisons linéaires : tous les points que l'on peut atteindre en choisissant librement les coefficients.

Dans le plan, trois situations peuvent se produire :

| Famille                                                | Espace engendré                  |
| ------------------------------------------------------ | -------------------------------- |
| un seul vecteur non nul, comme $(1, 2)$                | une droite passant par l'origine |
| deux vecteurs non alignés, comme $(1, 1)$ et $(1, -1)$ | tout le plan $\mathbb{R}^2$      |
| deux vecteurs alignés, comme $(1, 2)$ et $(2, 4)$      | seulement une droite             |

Le troisième cas est le plus instructif. Comme $(2, 4) = 2 \cdot (1, 2)$, le deuxième vecteur n'apporte aucune direction nouvelle : toute combinaison $a(1, 2) + b(2, 4) = (a + 2b)(1, 2)$ reste sur la droite de direction $(1, 2)$. Le vecteur $(1, 0)$, par exemple, est **hors d'atteinte** : le système $a + 2b = 1$, $2a + 4b = 0$ n'a pas de solution, car la deuxième ligne vaut le double de la première côté gauche mais pas côté droit.

Dans l'espace $\mathbb{R}^3$, deux vecteurs non alignés engendrent un **plan** passant par l'origine, et il en faut trois, bien choisis, pour atteindre tout l'espace.

![À gauche, les combinaisons de (1, 1) et (1, −1) remplissent une zone du plan ; à droite, celles de (1, 2) et (2, 4) restent sur une droite.](images/espace-engendre.svg 'Deux vecteurs non alignés engendrent tout le plan ; deux vecteurs alignés, une seule droite.')

## Voir un espace engendré

On peut tirer des coefficients au hasard et dessiner les combinaisons obtenues :

```python
import matplotlib.pyplot as plt

rng = np.random.default_rng(0)
a, b = rng.uniform(-2, 2, size=(2, 2000))

for titre, u, v, position in [("non alignés", (1, 1), (1, -1), 1), ("alignés", (1, 2), (2, 4), 2)]:
    points = np.outer(a, u) + np.outer(b, v)   # 2000 combinaisons a·u + b·v
    plt.subplot(1, 2, position)
    plt.scatter(points[:, 0], points[:, 1], s=2)
    plt.title(titre); plt.axis("equal")
plt.show()
```

À gauche, les points remplissent une zone du plan, qui grandirait avec des coefficients plus grands ; à droite, ils restent tous sur une droite.

## À retenir

- Une combinaison linéaire de $\vec{v}_1, \dots, \vec{v}_k$ est $a_1\vec{v}_1 + \dots + a_k\vec{v}_k$ ; trouver les coefficients revient à résoudre un système.
- $M\vec{x}$ est la combinaison linéaire des colonnes de $M$ de coefficients $x_1, \dots, x_n$.
- $\mathrm{Vect}(\vec{v}_1, \dots, \vec{v}_k)$ est l'ensemble de toutes les combinaisons linéaires : une droite, un plan… toujours passant par l'origine.
- Un vecteur aligné sur les autres n'agrandit pas l'espace engendré.
