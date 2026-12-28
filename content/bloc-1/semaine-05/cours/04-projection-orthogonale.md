# Projection orthogonale

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Comment reconnaît-on deux vecteurs orthogonaux (cours 3) ?
2. Dans le procédé de Gram-Schmidt, que retire-t-on au deuxième vecteur (cours 3) ?
3. Qu'est-ce que l'image d'une matrice (semaine 4, cours 5) ?

## Objectifs du cours

- Projeter un vecteur sur une droite, avec la formule $\dfrac{\vec{a} \cdot \vec{b}}{\vec{a} \cdot \vec{a}}\,\vec{a}$.
- Comprendre que la projection est **le point le plus proche**, et que l'erreur restante est perpendiculaire.
- Écrire la matrice d'une projection et reconnaître ses propriétés.
- Projeter sur un sous-espace engendré par plusieurs vecteurs, grâce à l'équation $A^TA\hat{x} = A^T\vec{b}$.

## Pourquoi c'est utile en IA

Projeter, c'est remplacer un vecteur par sa meilleure approximation dans un espace plus petit. C'est exactement ce que fait la **régression linéaire** du cours 5 : elle projette les valeurs observées sur l'ensemble des prédictions qu'un modèle linéaire peut produire. C'est aussi ce que fait l'analyse en composantes principales (semaine 6), qui projette des données de grande dimension sur quelques directions bien choisies, pour les compresser ou les visualiser. Comprendre la projection, c'est comprendre la géométrie cachée derrière ces méthodes.

## Projeter sur une droite : l'ombre à midi

Imaginez le soleil exactement au-dessus d'une route droite, portée par le vecteur $\vec{a}$. L'ombre d'un bâton $\vec{b}$ planté à l'origine tombe à la verticale sur la route : c'est la **projection orthogonale** de $\vec{b}$ sur la droite de $\vec{a}$. On la note $\text{proj}_{\vec{a}}(\vec{b})$.

Elle est sur la droite, donc de la forme $t\,\vec{a}$. Et ce qui reste, $\vec{r} = \vec{b} - t\vec{a}$, doit tomber à la verticale, c'est-à-dire être perpendiculaire à $\vec{a}$ :

$$
\vec{a} \cdot (\vec{b} - t\vec{a}) = 0 \quad\Longrightarrow\quad t = \frac{\vec{a} \cdot \vec{b}}{\vec{a} \cdot \vec{a}}
\qquad\text{donc}\qquad
\text{proj}_{\vec{a}}(\vec{b}) = \frac{\vec{a} \cdot \vec{b}}{\vec{a} \cdot \vec{a}}\,\vec{a}
$$

Si $\vec{a}$ est de norme 1, la formule se simplifie : $\text{proj}_{\vec{a}}(\vec{b}) = (\vec{a} \cdot \vec{b})\,\vec{a}$. C'est ce que faisaient les coordonnées dans une base orthonormée (cours 3), et l'étape 2 de Gram-Schmidt.

**Exemple résolu.** $\vec{a} = (2, 1)$ et $\vec{b} = (1, 3)$.

1. $\vec{a} \cdot \vec{b} = 2 + 3 = 5$ et $\vec{a} \cdot \vec{a} = 4 + 1 = 5$, donc $t = 1$.
2. $\text{proj}_{\vec{a}}(\vec{b}) = 1 \times (2, 1) = (2, 1)$.
3. Le reste : $\vec{r} = (1, 3) - (2, 1) = (-1, 2)$.
4. Vérification : $\vec{r} \cdot \vec{a} = -2 + 2 = 0$ ✓, le reste est bien perpendiculaire à la droite.

![Le vecteur b = (1, 3), la droite portée par a = (2, 1), la projection p = (2, 1) au pied de la perpendiculaire, et le reste r = (−1, 2) qui fait un angle droit avec la droite.](images/projection.svg 'La projection p est le pied de la perpendiculaire abaissée de b. Le reste r = b − p est perpendiculaire à la droite.')

## La projection est le point le plus proche

Parmi tous les points de la droite, la projection est le plus proche de $\vec{b}$. Pour n'importe quel autre point $\vec{q}$ de la droite, le triangle formé par $\vec{b}$, la projection $\vec{p}$ et $\vec{q}$ est rectangle en $\vec{p}$. Par Pythagore :

$$
\|\vec{b} - \vec{q}\|^2 = \|\vec{b} - \vec{p}\|^2 + \|\vec{p} - \vec{q}\|^2 \;\geq\; \|\vec{b} - \vec{p}\|^2
$$

La **distance d'un point à une droite** est donc la longueur du reste. Dans l'exemple, la distance de $(1, 3)$ à la droite portée par $(2, 1)$ vaut $\|(-1, 2)\| = \sqrt{5} \approx 2{,}24$.

Retenez cette idée, elle est au cœur du cours 5 : **meilleure approximation = projection orthogonale = erreur perpendiculaire**.

> **À vous (1).** Projetez $\vec{b} = (4, 2)$ sur la droite portée par $\vec{a} = (1, 1)$, puis calculez la distance de $\vec{b}$ à cette droite.

## La matrice d'une projection

La projection sur une droite est une transformation linéaire : elle a donc une matrice. En réécrivant $\dfrac{\vec{a} \cdot \vec{b}}{\vec{a} \cdot \vec{a}}\,\vec{a}$ avec des produits de matrices ($\vec{a}$ en colonne), on obtient

$$
P = \frac{\vec{a}\,\vec{a}^T}{\vec{a}^T\vec{a}}
$$

Pour $\vec{a} = (2, 1)$ : $P = \dfrac{1}{5}\begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix}$, et l'on vérifie que $P\begin{pmatrix} 1 \\ 3 \end{pmatrix} = \dfrac{1}{5}\begin{pmatrix} 10 \\ 5 \end{pmatrix} = \begin{pmatrix} 2 \\ 1 \end{pmatrix}$ ✓.

Toute matrice de projection orthogonale a deux propriétés :

| Propriété | Pourquoi                                                                      |
| --------- | ----------------------------------------------------------------------------- |
| $P^2 = P$ | projeter une deuxième fois ne change rien : l'ombre de l'ombre, c'est l'ombre |
| $P^T = P$ | elle est symétrique                                                           |

Elle écrase le plan sur une droite : son rang vaut 1, son déterminant 0, et elle n'a pas d'inverse. Son noyau est la droite perpendiculaire à $\vec{a}$ : tous les vecteurs qui y vivent ont une ombre nulle.

## Projeter sur un plan, ou un sous-espace

On veut maintenant projeter $\vec{b}$ sur le sous-espace engendré par plusieurs vecteurs, rangés en colonnes d'une matrice $A$. Ce sous-espace est l'**image** de $A$ : ses vecteurs s'écrivent $A\hat{x}$. On cherche le $\hat{x}$ tel que le reste $\vec{b} - A\hat{x}$ soit perpendiculaire à **toutes** les colonnes de $A$, ce qui s'écrit en une ligne :

$$
A^T(\vec{b} - A\hat{x}) = \vec{0} \quad\Longleftrightarrow\quad A^TA\,\hat{x} = A^T\vec{b}
$$

Ce sont les **équations normales**. On résout ce système pour $\hat{x}$, puis la projection vaut $\vec{p} = A\hat{x}$.

**Exemple résolu.** Projetons $\vec{b} = (1, 1, 3)$ sur le plan engendré par $(1, 0, 1)$ et $(0, 1, 1)$.

1. $A = \begin{pmatrix} 1 & 0 \\ 0 & 1 \\ 1 & 1 \end{pmatrix}$, $A^TA = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$ et $A^T\vec{b} = \begin{pmatrix} 1 + 3 \\ 1 + 3 \end{pmatrix} = \begin{pmatrix} 4 \\ 4 \end{pmatrix}$.
2. On résout $2\hat{x}_1 + \hat{x}_2 = 4$ et $\hat{x}_1 + 2\hat{x}_2 = 4$ : $\hat{x} = (\tfrac{4}{3}, \tfrac{4}{3})$.
3. Projection : $\vec{p} = \tfrac{4}{3}(1, 0, 1) + \tfrac{4}{3}(0, 1, 1) = (\tfrac{4}{3}, \tfrac{4}{3}, \tfrac{8}{3})$.
4. Reste : $\vec{r} = \vec{b} - \vec{p} = (-\tfrac{1}{3}, -\tfrac{1}{3}, \tfrac{1}{3})$. Il est bien orthogonal aux deux colonnes : $-\tfrac{1}{3} + \tfrac{1}{3} = 0$ dans les deux cas ✓.

Si les colonnes de $A$ forment une base orthonormée, $A^TA = I$ et tout se simplifie : $\hat{x} = A^T\vec{b}$, c'est-à-dire les produits scalaires du cours 3.

> **À vous (2).** Projetez $\vec{b} = (3, -1, 5)$ sur le plan horizontal, engendré par $(1, 0, 0)$ et $(0, 1, 0)$. Retrouvez le résultat avec les équations normales.

## En Python

```python
import numpy as np

a, b = np.array([2.0, 1.0]), np.array([1.0, 3.0])
p = (a @ b) / (a @ a) * a
print(p, b - p)                  # [2. 1.] [-1.  2.]
print(np.linalg.norm(b - p))     # environ 2.236 : distance de b à la droite

P = np.outer(a, a) / (a @ a)     # matrice de projection
print(np.allclose(P @ P, P))     # True : projeter deux fois ne change rien

A = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
b3 = np.array([1.0, 1.0, 3.0])
x_hat = np.linalg.solve(A.T @ A, A.T @ b3)   # équations normales
print(x_hat, A @ x_hat)          # environ [1.333 1.333] et [1.333 1.333 2.667]
print(A.T @ (b3 - A @ x_hat))    # [0. 0.] (aux arrondis près) : reste orthogonal
```

## À retenir

- Projection sur une droite : $\text{proj}_{\vec{a}}(\vec{b}) = \dfrac{\vec{a} \cdot \vec{b}}{\vec{a} \cdot \vec{a}}\,\vec{a}$. Le reste $\vec{b} - \text{proj}$ est perpendiculaire à $\vec{a}$.
- La projection est le point le plus proche ; la distance au sous-espace est la longueur du reste.
- Matrice de projection : $P = \dfrac{\vec{a}\vec{a}^T}{\vec{a}^T\vec{a}}$, avec $P^2 = P$ et $P^T = P$.
- Projection sur l'image de $A$ : résoudre $A^TA\hat{x} = A^T\vec{b}$, puis $\vec{p} = A\hat{x}$.

## Réponses

**Questions de rappel.**

1. Leur produit scalaire est nul.
2. Sa partie dans la direction du premier vecteur, $(\vec{a}_2 \cdot \vec{q}_1)\,\vec{q}_1$.
3. L'ensemble de tous les vecteurs $A\vec{x}$ que la matrice peut produire : l'espace engendré par ses colonnes.

**À vous (1).** $\vec{a} \cdot \vec{b} = 6$ et $\vec{a} \cdot \vec{a} = 2$, donc $\text{proj} = 3\,(1, 1) = (3, 3)$. Reste : $(4, 2) - (3, 3) = (1, -1)$, bien perpendiculaire à $(1, 1)$. Distance : $\|(1, -1)\| = \sqrt{2} \approx 1{,}41$.

**À vous (2).** L'ombre sur le plan horizontal efface la hauteur : $\vec{p} = (3, -1, 0)$. Avec les équations normales : $A = \begin{pmatrix} 1 & 0 \\ 0 & 1 \\ 0 & 0 \end{pmatrix}$, $A^TA = I$ et $A^T\vec{b} = (3, -1)$, donc $\hat{x} = (3, -1)$ et $\vec{p} = A\hat{x} = (3, -1, 0)$ ✓. Le reste $(0, 0, 5)$ est vertical, perpendiculaire au plan.
