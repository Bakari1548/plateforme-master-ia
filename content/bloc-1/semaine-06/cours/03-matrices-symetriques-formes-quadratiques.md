# Matrices symétriques et formes quadratiques

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Qu'est-ce qu'une matrice orthogonale, et que vaut son inverse (semaine 5, cours 3) ?
2. Que veut dire diagonaliser une matrice (cours 2) ?
3. Qu'est-ce que la variance d'une série de nombres (semaine 1, cours 8) ?

## Objectifs du cours

- Connaître le **théorème spectral** : une matrice symétrique se diagonalise dans une base orthonormée, $S = Q\Lambda Q^T$.
- Comprendre ce qu'est une **forme quadratique** $\vec{x}^TS\vec{x}$, et dessiner ses lignes de niveau.
- Reconnaître une matrice **définie positive** grâce à ses valeurs propres, et ce que cela dit d'un minimum.
- Relier tout cela à la **matrice de covariance** des données.

## Pourquoi c'est utile en IA

Les matrices symétriques sont partout en apprentissage automatique. La **matrice de covariance** d'un jeu de données, qui dit comment les variables varient ensemble, est symétrique : ses vecteurs propres sont les directions de l'analyse en composantes principales (cours 5). La matrice $A^TA$ des moindres carrés (semaine 5) est symétrique. Et la **hessienne**, la matrice des dérivées secondes que vous verrez à la semaine 7, est symétrique : ses valeurs propres disent si l'on est au fond d'une vallée, au sommet d'une colline ou sur un col. Savoir lire une forme quadratique, c'est savoir lire la forme d'une fonction d'erreur.

## Les matrices symétriques ont les meilleures propriétés

Une matrice est **symétrique** quand elle est égale à sa transposée : $S^T = S$, c'est-à-dire que la case $(i, j)$ vaut la case $(j, i)$. Par exemple $S = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$.

**Le théorème spectral.** Une matrice symétrique réelle :

1. a toujours des valeurs propres **réelles** ;
2. a des vecteurs propres **orthogonaux** entre eux (pour des valeurs propres différentes) ;
3. se diagonalise donc dans une **base orthonormée** :

$$
S = Q\,\Lambda\,Q^T
$$

où $Q$ est une matrice orthogonale (vecteurs propres de norme 1 en colonnes) et $\Lambda$ la matrice diagonale des valeurs propres. Comme $Q^{-1} = Q^T$, plus besoin de calculer d'inverse.

**Exemple résolu.** $S = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$ a pour valeurs propres 3 et 1, avec les vecteurs propres $(1, 1)$ et $(1, -1)$ (cours 1). Ils sont bien orthogonaux : $1 - 1 = 0$. En les normalisant :

$$
Q = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}, \qquad \Lambda = \begin{pmatrix} 3 & 0 \\ 0 & 1 \end{pmatrix}, \qquad S = Q\Lambda Q^T
$$

Géométriquement : $S$ tourne le plan pour amener les axes propres sur les axes habituels ($Q^T$), étire de 3 et de 1, puis tourne en sens inverse ($Q$). Une matrice symétrique, c'est **un étirement selon des axes perpendiculaires**.

## Les formes quadratiques

À une matrice symétrique $S$, on associe la **forme quadratique** :

$$
q(\vec{x}) = \vec{x}^T S\,\vec{x}
$$

C'est un nombre. Pour $S = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$ et $\vec{x} = (x, y)$ :

$$
q(x, y) = 2x^2 + 2xy + 2y^2
$$

Les termes au carré viennent de la diagonale, et le terme croisé $2xy$ des deux cases hors diagonale ($1 + 1$). Par exemple $q(1, 1) = 6$ et $q(1, -1) = 2$.

**Dans la base des vecteurs propres, le terme croisé disparaît.** Avec les coordonnées $u$ et $v$ selon les axes propres, la forme devient simplement

$$
q = 3\,u^2 + 1\,v^2
$$

Les **lignes de niveau** $q = \text{constante}$ sont donc des **ellipses** dont les axes sont les vecteurs propres. L'ellipse est étroite dans la direction de la grande valeur propre (la fonction y monte vite), et allongée dans celle de la petite (elle y monte lentement).

![Lignes de niveau de q(x, y) = 2x² + 2xy + 2y² : des ellipses inclinées à 45°. Les axes propres sont tracés : la direction (1, 1), valeur propre 3, où la fonction monte vite, et la direction (1, −1), valeur propre 1, où elle monte lentement.](images/forme-quadratique.svg 'Les lignes de niveau sont des ellipses dont les axes sont les vecteurs propres : étroites selon la grande valeur propre, allongées selon la petite.')

> **À vous (1).** Écrivez la forme quadratique de $\begin{pmatrix} 3 & 2 \\ 2 & 1 \end{pmatrix}$, puis calculez sa valeur en $(1, -1)$.

## Défini positif : un bol, une selle

Le signe des valeurs propres décide de la forme de la surface $z = q(x, y)$ :

| Valeurs propres      | Nom                   | Forme de la surface | Le point $(0, 0)$ est…  |
| -------------------- | --------------------- | ------------------- | ----------------------- |
| toutes $> 0$         | **définie positive**  | un bol              | un minimum              |
| toutes $\geq 0$      | semi-définie positive | une gouttière       | un minimum (pas unique) |
| toutes $< 0$         | définie négative      | un dôme             | un maximum              |
| de signes différents | indéfinie             | une **selle** (col) | ni l'un ni l'autre      |

**Exemples.** $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$ a pour valeurs propres 3 et 1 : définie positive, $q > 0$ dès que $\vec{x} \neq \vec{0}$. En revanche $B = \begin{pmatrix} 1 & 2 \\ 2 & 1 \end{pmatrix}$ a pour valeurs propres 3 et $-1$ : indéfinie. On le vérifie : $q(1, 1) = 6 > 0$ mais $q(1, -1) = 1 - 4 + 1 = -2 < 0$. Dans une direction ça monte, dans l'autre ça descend : c'est un col.

À la semaine 7, quand une descente de gradient s'arrêtera sur un point plat, c'est ce test sur la hessienne qui dira si l'on est vraiment au fond d'une vallée.

> **À vous (2).** La matrice $\begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix}$ est-elle définie positive ? Utilisez la trace et le déterminant.

## La matrice de covariance

Pour des données à plusieurs variables, la **matrice de covariance** $C$ range les variances sur la diagonale et les **covariances** ailleurs. Avec des données centrées (moyenne retirée), rangées en lignes dans $X$ :

$$
C = \frac{1}{n - 1}\,X^TX
$$

Elle est symétrique, et semi-définie positive. Ses vecteurs propres sont les directions dans lesquelles les données s'étalent, et ses valeurs propres la variance dans chacune de ces directions. Pour cinq points dont la taille et le poids augmentent ensemble, la plus grande valeur propre l'emporte de très loin, et son vecteur propre pointe dans la diagonale : presque toute l'information tient dans une seule direction. C'est exactement l'idée de l'analyse en composantes principales du cours 5.

## En Python

```python
import numpy as np

S = np.array([[2.0, 1.0], [1.0, 2.0]])
valeurs, Q = np.linalg.eigh(S)       # eigh : pour les matrices symétriques
print(valeurs)                        # [1. 3.] : par ordre croissant
print(np.allclose(Q.T @ Q, np.eye(2)))                 # True : Q orthogonale
print(np.allclose(Q @ np.diag(valeurs) @ Q.T, S))      # True : S = Q Λ Qᵀ

x = np.array([1.0, -1.0])
print(x @ S @ x)                      # 2.0 : la forme quadratique en (1, -1)

B = np.array([[1.0, 2.0], [2.0, 1.0]])
print(np.linalg.eigvalsh(B))          # [-1.  3.] : indéfinie, un col
```

Pour une matrice symétrique, utilisez `np.linalg.eigh` plutôt que `eig` : c'est plus rapide, plus précis, les valeurs propres sont réelles et triées par ordre croissant, et les vecteurs propres sont garantis orthonormés.

## À retenir

- Symétrique : $S^T = S$. Théorème spectral : valeurs propres réelles, vecteurs propres orthogonaux, $S = Q\Lambda Q^T$.
- Forme quadratique $q(\vec{x}) = \vec{x}^TS\vec{x}$ ; dans les axes propres, $q = \lambda_1u^2 + \lambda_2v^2$ : des lignes de niveau elliptiques.
- Valeurs propres toutes positives : définie positive, un bol, un minimum. De signes différents : un col.
- La matrice de covariance est symétrique ; ses vecteurs propres sont les directions où les données s'étalent.
- En code : `np.linalg.eigh`.

## Réponses

**Questions de rappel.**

1. Une matrice dont les colonnes sont orthonormées : $Q^TQ = I$, donc $Q^{-1} = Q^T$.
2. L'écrire $A = PDP^{-1}$, avec $D$ diagonale : dans la base des vecteurs propres, la matrice ne fait qu'étirer.
3. La moyenne des carrés des écarts à la moyenne.

**À vous (1).** $q(x, y) = 3x^2 + 4xy + y^2$ (le terme croisé vaut $2 + 2 = 4$). En $(1, -1)$ : $3 - 4 + 1 = 0$.

**À vous (2).** La trace vaut 5 et le déterminant $4 - 4 = 0$. Les valeurs propres ont pour somme 5 et pour produit 0 : ce sont 5 et 0. La matrice est semi-définie positive, mais **pas** définie positive : dans la direction du vecteur propre de valeur propre 0, $(1, -2)$, la forme vaut 0. La surface est une gouttière.
