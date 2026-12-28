# Gradients de fonctions vectorielles

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Écrivez le produit scalaire $\vec{a} \cdot \vec{x}$ comme un produit de matrices, avec la transposée (semaine 5).
2. Quel est le gradient de l'erreur quadratique $\dfrac{1}{n}\|A\vec{\theta} - \vec{y}\|^2$ (semaine 7, cours 2) ?
3. Quelle est la jacobienne de $\vec{x} \mapsto W\vec{x}$ (cours 1) ?

## Objectifs du cours

- Calculer le gradient d'une fonction écrite avec des vecteurs et des matrices, **sans** passer par les coordonnées une à une.
- Connaître les formules de base : $\vec{a}^T\vec{x}$, $\|\vec{x}\|^2$, $\vec{x}^TA\vec{x}$, $\|A\vec{x} - \vec{b}\|^2$.
- Savoir qu'à travers une transformation linéaire, le gradient revient en étant multiplié par la **transposée**.
- Calculer le gradient d'une erreur par rapport à une **matrice** de poids.

## Pourquoi c'est utile en IA

Un réseau a des matrices de poids de milliers de lignes et de colonnes. Écrire une dérivée partielle par coefficient est impossible ; on calcule tout d'un coup, avec des produits de matrices. Les formules de ce cours sont celles qu'exécutent PyTorch ou TensorFlow pendant la rétropropagation : à la fin, vous saurez écrire vous-même la passe arrière d'une couche linéaire.

## La convention : le gradient a la forme de la variable

Dans tout ce cours, $L$ est un **nombre** (une erreur, un coût) qui dépend d'un vecteur ou d'une matrice. Le gradient de $L$ par rapport à une variable a **la même forme que cette variable** :

- par rapport à un vecteur $\vec{x}$ de taille $n$, c'est un vecteur de taille $n$ ;
- par rapport à une matrice $W$ de taille $m \times n$, c'est une matrice $m \times n$, notée $\dfrac{\partial L}{\partial W}$, dont l'élément $(i, j)$ est $\dfrac{\partial L}{\partial W_{ij}}$.

C'est logique : la descente de gradient fait $W \leftarrow W - \eta\,\dfrac{\partial L}{\partial W}$, et on ne peut soustraire que des objets de même forme. Cette remarque sert aussi de **vérification** : une formule qui donne une mauvaise forme est forcément fausse.

## Quatre formules de base

**1. Une fonction linéaire.** $f(\vec{x}) = \vec{a}^T\vec{x} = a_1x_1 + \cdots + a_nx_n$. La dérivée par rapport à $x_i$ vaut $a_i$, donc :

$$
\nabla(\vec{a}^T\vec{x}) = \vec{a}
$$

C'est l'équivalent de « la dérivée de $ax$ est $a$ ».

**2. La norme au carré.** $f(\vec{x}) = \|\vec{x}\|^2 = x_1^2 + \cdots + x_n^2$. La dérivée par rapport à $x_i$ vaut $2x_i$ :

$$
\nabla\|\vec{x}\|^2 = 2\vec{x}
$$

L'équivalent de « la dérivée de $x^2$ est $2x$ ». Le gradient pointe vers l'extérieur, en s'éloignant de l'origine, là où la norme augmente.

**3. Une forme quadratique.** $f(\vec{x}) = \vec{x}^TA\vec{x}$, avec $A$ carrée (semaine 6, cours 3). On montre que $\nabla(\vec{x}^TA\vec{x}) = (A + A^T)\vec{x}$. Quand $A$ est symétrique, ce qui est le cas en pratique :

$$
\nabla(\vec{x}^TA\vec{x}) = 2A\vec{x}
$$

L'équivalent de « la dérivée de $ax^2$ est $2ax$ ».

**Exemple résolu.** $A = \begin{pmatrix} 2 & 1 \\ 1 & 3 \end{pmatrix}$ et $\vec{x} = (1, 2)$.

1. $A\vec{x} = (4, 7)$, donc $f(\vec{x}) = \vec{x}^TA\vec{x} = 4 + 14 = 18$ et $\nabla f = 2A\vec{x} = (8, 14)$.
2. Vérification en coordonnées : $f = 2x^2 + 2xy + 3y^2$, donc $\nabla f = (4x + 2y,\ 2x + 6y) = (8, 14)$.

**4. Une fonction linéaire à valeurs vectorielles.** $\vec{f}(\vec{x}) = A\vec{x}$ renvoie un vecteur : ce n'est pas un gradient mais une jacobienne, et elle vaut $A$ (cours 1).

> **À vous (1).** Quel est le gradient de $f(\vec{x}) = \|\vec{x} - \vec{c}\|^2$, où $\vec{c}$ est un vecteur fixé ? Où s'annule-t-il ?

## La règle clé : le gradient revient par la transposée

Supposons que $L$ dépende de $\vec{x}$ à travers une étape intermédiaire $\vec{u} = \vec{g}(\vec{x})$, et qu'on connaisse déjà $\nabla_{\vec{u}}L$, le gradient par rapport à $\vec{u}$. La règle de la chaîne du cours 2 donne la jacobienne $J_L(\vec{x}) = J_L(\vec{u})\,J_{\vec{g}}$. Un gradient est une jacobienne d'une ligne, mise en colonne : on transpose les deux côtés.

$$
\nabla_{\vec{x}}L = J_{\vec{g}}^T\,\nabla_{\vec{u}}L
$$

Pour une étape linéaire $\vec{u} = W\vec{x}$, la jacobienne est $W$, d'où :

$$
\nabla_{\vec{x}}L = W^T\,\nabla_{\vec{u}}L
$$

**Dans la passe avant, on multiplie par $W$ ; dans la passe arrière, on multiplie par $W^T$.** Les tailles le confirment : $W$ envoie un vecteur de taille $n$ vers un vecteur de taille $m$ ; $W^T$ renvoie le gradient de taille $m$ vers la taille $n$.

**Application : l'erreur quadratique.** $L(\vec{\theta}) = \|A\vec{\theta} - \vec{y}\|^2$. On pose $\vec{r} = A\vec{\theta} - \vec{y}$ (les résidus), et $L = \|\vec{r}\|^2$.

1. Formule 2 : $\nabla_{\vec{r}}L = 2\vec{r}$.
2. L'étape $\vec{r} = A\vec{\theta} - \vec{y}$ a pour jacobienne $A$ (le vecteur $\vec{y}$ ne dépend pas de $\vec{\theta}$).
3. Règle de la transposée : $\nabla_{\vec{\theta}}L = A^T(2\vec{r}) = 2A^T(A\vec{\theta} - \vec{y})$.

C'est la formule de la semaine 7 (avec le facteur $\dfrac{1}{n}$ en plus pour la moyenne), trouvée en trois lignes et sans aucun indice. En l'annulant, on retrouve les équations normales $A^TA\vec{\theta} = A^T\vec{y}$ de la semaine 5.

## Le gradient par rapport à une matrice de poids

Une couche linéaire calcule $\vec{\hat{y}} = W\vec{x}$, et on mesure l'erreur $L = \|W\vec{x} - \vec{y}\|^2$. Cette fois, ce sont les **poids** $W$ qu'on veut ajuster.

Le coefficient $W_{ij}$ n'intervient que dans la sortie $i$ : $\hat{y}_i = \sum_j W_{ij}x_j$. Par la règle de la chaîne, en notant $\vec{r} = W\vec{x} - \vec{y}$ :

$$
\frac{\partial L}{\partial W_{ij}} = \frac{\partial L}{\partial \hat{y}_i}\,\frac{\partial \hat{y}_i}{\partial W_{ij}} = 2r_i \times x_j
$$

Le tableau de tous ces nombres $2r_i x_j$ est un **produit extérieur** : une colonne fois une ligne.

$$
\frac{\partial L}{\partial W} = 2\,\vec{r}\,\vec{x}^T
$$

Vérifions la forme : $\vec{r}$ est $m \times 1$, $\vec{x}^T$ est $1 \times n$, le produit est $m \times n$, comme $W$.

![Deux schémas de formes. En haut, la passe arrière vers les poids : la matrice ∂L/∂W, de taille 3 × 2, égale le produit d'une colonne r de taille 3 par une ligne xᵀ de taille 2. En bas, la passe arrière vers l'entrée : le vecteur ∇ₓL, de taille 2, égale le produit de Wᵀ, de taille 2 × 3, par la colonne 2r de taille 3.](images/formes-gradients.svg 'Les tailles guident les formules : le gradient par rapport à W a la forme de W, celui par rapport à x a la forme de x.')

**Exemple résolu.** $W = \begin{pmatrix} 1 & 0 \\ 0 & 1 \\ 1 & 1 \end{pmatrix}$, $\vec{x} = (1, 2)$ et $\vec{y} = (0, 1, 2)$.

1. $W\vec{x} = (1, 2, 3)$, donc $\vec{r} = (1, 1, 1)$ et $L = 3$.
2. $\dfrac{\partial L}{\partial W} = 2\begin{pmatrix} 1 \\ 1 \\ 1 \end{pmatrix}(1,\ 2) = \begin{pmatrix} 2 & 4 \\ 2 & 4 \\ 2 & 4 \end{pmatrix}$.
3. Et par rapport à l'entrée : $\nabla_{\vec{x}}L = W^T(2\vec{r}) = (4, 4)$.

Interprétation : toutes les sorties sont trop grandes de 1. Les poids reliés à l'entrée $x_2 = 2$ ont deux fois plus d'effet que ceux reliés à $x_1 = 1$, donc leur gradient est deux fois plus grand.

**Avec plusieurs exemples.** L'erreur totale est la somme des erreurs des exemples, et le gradient est la somme des gradients : $\dfrac{\partial L}{\partial W} = \sum_k 2\,\vec{r}_k\,\vec{x}_k^T$. En rangeant les exemples en lignes dans des matrices $X$ et $R$, cette somme s'écrit $2R^TX$ : un seul produit de matrices, que les cartes graphiques calculent très vite.

> **À vous (2).** Une couche a une matrice de poids $W$ de taille $128 \times 784$. Quelle est la taille de $\dfrac{\partial L}{\partial W}$ ? Et celle de $\nabla_{\vec{x}}L$ ?

## En Python

```python
import numpy as np

def gradient_numerique(f, a, h=1e-5):
    """Fonctionne pour un vecteur ou une matrice : le gradient a la forme de a."""
    a = np.asarray(a, dtype=float)
    grad = np.zeros_like(a)
    for i in np.ndindex(a.shape):
        e = np.zeros_like(a)
        e[i] = h
        grad[i] = (f(a + e) - f(a - e)) / (2 * h)
    return grad

# Forme quadratique : ∇(xᵀAx) = 2Ax pour A symétrique
A = np.array([[2.0, 1.0], [1.0, 3.0]])
x = np.array([1.0, 2.0])
print(2 * A @ x, gradient_numerique(lambda v: v @ A @ v, x).round(6))   # [ 8. 14.] deux fois

# Gradient par rapport à une matrice de poids : 2 r xᵀ
W = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
y = np.array([0.0, 1.0, 2.0])
L = lambda M: np.sum((M @ x - y) ** 2)
r = W @ x - y
print(2 * np.outer(r, x))                                # [[2. 4.] [2. 4.] [2. 4.]]
print(gradient_numerique(L, W).round(6))                 # la même matrice
print(2 * W.T @ r)                                       # [4. 4.] : gradient par rapport à x

# Plusieurs exemples : la somme des produits extérieurs vaut 2 Rᵀ X
X = np.array([[1.0, 2.0], [0.0, 1.0], [2.0, -1.0]])      # 3 exemples en lignes
Y = np.array([[0.0, 1.0, 2.0], [1.0, 0.0, 0.0], [1.0, 1.0, 1.0]])
R = X @ W.T - Y
somme = sum(2 * np.outer(R[k], X[k]) for k in range(3))
print(np.allclose(somme, 2 * R.T @ X))                   # True
```

La fonction `gradient_numerique` est celle de la semaine 7, adaptée pour accepter une matrice : `np.ndindex` parcourt toutes les positions $(i, j)$.

## À retenir

- Le gradient d'un nombre par rapport à une variable a la forme de cette variable : c'est aussi un moyen de vérifier une formule.
- $\nabla(\vec{a}^T\vec{x}) = \vec{a}$, $\nabla\|\vec{x}\|^2 = 2\vec{x}$, $\nabla(\vec{x}^TA\vec{x}) = 2A\vec{x}$ pour $A$ symétrique.
- À travers $\vec{u} = W\vec{x}$, le gradient revient multiplié par la transposée : $\nabla_{\vec{x}}L = W^T\nabla_{\vec{u}}L$. D'où $\nabla\|A\vec{\theta} - \vec{y}\|^2 = 2A^T(A\vec{\theta} - \vec{y})$.
- Par rapport à une matrice de poids : $\dfrac{\partial L}{\partial W} = 2\,\vec{r}\,\vec{x}^T$, un produit extérieur ; avec plusieurs exemples, $2R^TX$.

## Réponses

**Questions de rappel.**

1. $\vec{a} \cdot \vec{x} = \vec{a}^T\vec{x}$ : une ligne fois une colonne.
2. $\dfrac{2}{n}A^T(A\vec{\theta} - \vec{y})$.
3. La matrice $W$ elle-même.

**À vous (1).** En posant $\vec{u} = \vec{x} - \vec{c}$, de jacobienne l'identité : $\nabla f = 2(\vec{x} - \vec{c})$. Il s'annule en $\vec{x} = \vec{c}$, le point le plus proche de $\vec{c}$ (la distance y est nulle).

**À vous (2).** $\dfrac{\partial L}{\partial W}$ a la forme de $W$ : $128 \times 784$. $\nabla_{\vec{x}}L$ a la forme de $\vec{x}$ : un vecteur de taille 784.
