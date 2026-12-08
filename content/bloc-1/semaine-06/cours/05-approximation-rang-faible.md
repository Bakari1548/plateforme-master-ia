# Approximation de rang faible

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Comment s'écrit une matrice comme somme de couches de rang 1 grâce à la SVD (cours 4) ?
2. Que représentent les vecteurs propres d'une matrice de covariance (cours 3) ?
3. Pourquoi standardise-t-on des colonnes exprimées dans des unités différentes (semaine 5, cours 2) ?

## Objectifs du cours

- Approcher une matrice par une matrice de **rang faible** en ne gardant que les plus grandes valeurs singulières.
- Mesurer ce qu'on garde et ce qu'on perd : erreur, part d'« énergie », place mémoire.
- Compresser une image avec la SVD.
- Réaliser une **analyse en composantes principales** (ACP) pour réduire la dimension de données, et choisir le nombre de composantes.

## Pourquoi c'est utile en IA

C'est l'aboutissement du bloc 1 : comprendre la **compression** et la **réduction de dimension**. Une image de 1 000 × 1 000 pixels, un tableau de millions de notes de films ou un jeu de données à 784 colonnes contiennent souvent beaucoup moins d'information qu'il n'y paraît. Ne garder que l'essentiel permet de stocker moins, de calculer plus vite, d'enlever du bruit et de **visualiser** des données de grande dimension sur un écran en deux dimensions. L'ACP est l'une des premières étapes de nombreux projets de données, et l'idée de rang faible revient jusque dans l'adaptation des grands modèles de langage (LoRA, semaine 4).

## Garder les couches les plus importantes

La SVD écrit une matrice comme une somme de couches de rang 1, de la plus importante à la moins importante (cours 4) :

$$
A = \sigma_1\vec{u}_1\vec{v}_1^T + \sigma_2\vec{u}_2\vec{v}_2^T + \cdots + \sigma_r\vec{u}_r\vec{v}_r^T
$$

L'idée de l'**approximation de rang faible** est simple : on garde les $k$ premières couches, et on jette les autres.

$$
A_k = \sigma_1\vec{u}_1\vec{v}_1^T + \cdots + \sigma_k\vec{u}_k\vec{v}_k^T
$$

$A_k$ est une matrice de rang $k$. Et ce n'est pas n'importe laquelle : le **théorème d'Eckart-Young** affirme que c'est **la meilleure** approximation de rang $k$ de $A$, celle qui rend l'erreur la plus petite possible. L'erreur commise dépend uniquement des valeurs singulières jetées :

$$
\|A - A_k\| = \sqrt{\sigma_{k+1}^2 + \cdots + \sigma_r^2}
$$

(la norme utilisée ici, dite de Frobenius, est la racine de la somme des carrés de tous les coefficients). Si les valeurs singulières décroissent vite, quelques couches suffisent.

**Ce qu'on garde.** On mesure souvent la part d'« énergie » conservée, c'est-à-dire la part de la somme des carrés :

$$
\text{part conservée} = \frac{\sigma_1^2 + \cdots + \sigma_k^2}{\sigma_1^2 + \cdots + \sigma_r^2}
$$

**La place mémoire.** Une matrice $m \times n$ demande $m \times n$ nombres. Son approximation de rang $k$ n'en demande que $k(m + n + 1)$ : $k$ vecteurs $\vec{u}_i$ de taille $m$, $k$ vecteurs $\vec{v}_i$ de taille $n$, et $k$ valeurs singulières.

## Compresser une image

Une image en niveaux de gris est une matrice : un nombre entre 0 (noir) et 1 (blanc) par pixel. Prenons une image de $120 \times 120$ pixels, un paysage avec un ciel, un soleil et des collines : $14\,400$ nombres. Ses premières valeurs singulières décroissent très vite : $45{,}0$ ; $10{,}5$ ; $4{,}1$ ; $3{,}0$ ; $2{,}8$…

| Rang $k$ | Nombres stockés | Place mémoire | Énergie conservée | Erreur relative |
| -------- | --------------- | ------------- | ----------------- | --------------- |
| 1        | 241             | 1,7 %         | 92,5 %            | 27,4 %          |
| 5        | 1 205           | 8,4 %         | 99,1 %            | 9,4 %           |
| 20       | 4 820           | 33,5 %        | 99,9 %            | 3,0 %           |

![L'image originale du paysage et ses approximations de rang 1, 5 et 20, puis la courbe des valeurs singulières qui décroît très vite.](images/compression.svg "Avec le rang 1, on ne voit que le dégradé du ciel ; au rang 5, le soleil et les collines apparaissent ; au rang 20, l'image est presque parfaite pour un tiers de la place.")

Au rang 1, on ne voit qu'un dégradé : la couche la plus importante capture l'éclairage général. Au rang 5, le soleil et les collines sont reconnaissables pour moins d'un dixième de la place. Au rang 20, l'œil ne fait presque plus la différence. Les vraies photos se compressent moins bien que cette image simple, mais le principe est le même.

> **À vous (1).** Pour une image de $1\,000 \times 800$ pixels, combien de nombres faut-il stocker au rang 50 ? Quelle part de la place d'origine cela représente-t-il ?

## L'analyse en composantes principales

L'ACP applique la même idée à un tableau de données : $n$ individus en lignes, $p$ variables en colonnes. On cherche les quelques directions qui résument le mieux les données.

**La méthode, en quatre étapes.**

1. **Centrer** chaque colonne (retirer sa moyenne) ; et la **standardiser** si les unités diffèrent (semaine 5).
2. Calculer la SVD de la matrice centrée : $X_c = U\Sigma V^T$.
3. Les **composantes principales** sont les lignes de $V^T$ : les directions où les données s'étalent le plus, de la plus importante à la moins importante. Ce sont aussi les vecteurs propres de la matrice de covariance (cours 3).
4. La variance dans chaque direction vaut $\sigma_i^2 / (n - 1)$. Pour réduire la dimension, on garde les $k$ premières composantes et l'on projette les données dessus : les nouvelles coordonnées sont $X_c\,\vec{v}_1, \ldots, X_c\,\vec{v}_k$ (une projection, semaine 5).

**Exemple résolu.** Cinq points à deux variables : $(1, 2)$, $(2, 3)$, $(3, 3)$, $(4, 5)$, $(5, 6)$.

1. Moyennes : $(3;\ 3{,}8)$. Données centrées : $(-2;\ -1{,}8)$, $(-1;\ -0{,}8)$, $(0;\ -0{,}8)$, $(1;\ 1{,}2)$, $(2;\ 2{,}2)$.
2. La SVD donne $\sigma_1 \approx 4{,}52$ et $\sigma_2 \approx 0{,}63$.
3. Première composante : $\vec{v}_1 \approx (0{,}69;\ 0{,}72)$, presque la diagonale : les deux variables augmentent ensemble.
4. Part de la variance expliquée par la première composante : $\dfrac{4{,}52^2}{4{,}52^2 + 0{,}63^2} \approx 98\,\%$. On peut donc remplacer les deux variables par une seule coordonnée, $X_c\,\vec{v}_1 \approx (-2{,}68;\ -1{,}27;\ -0{,}58;\ 1{,}56;\ 2{,}97)$, en perdant seulement 2 % de la variance.

**Combien de composantes garder ?** On trace la part de variance expliquée cumulée, et l'on garde assez de composantes pour atteindre un seuil, souvent 90 % ou 95 %. Pour visualiser, on garde 2 composantes, quitte à perdre davantage.

> **À vous (2).** Un jeu de données à 10 variables a des valeurs singulières dont les carrés valent 50, 30, 10, 4, 2, 1, 1, 1, 0,5 et 0,5. Combien de composantes faut-il pour expliquer au moins 90 % de la variance ?

## En Python

```python
import numpy as np

# Compression d'une matrice : rang k
def approximation(A, k):
    U, s, Vt = np.linalg.svd(A, full_matrices=False)
    return U[:, :k] @ np.diag(s[:k]) @ Vt[:k]

# ACP à la main
X = np.array([[1, 2], [2, 3], [3, 3], [4, 5], [5, 6]], dtype=float)
Xc = X - X.mean(axis=0)                      # 1. centrer
U, s, Vt = np.linalg.svd(Xc, full_matrices=False)
print(Vt[0].round(3))                        # environ [0.693 0.721] : 1re composante (au signe près)
print((s**2 / (s**2).sum()).round(3))        # [0.981 0.019] : variance expliquée
print((Xc @ Vt[0]).round(2))                 # coordonnées sur la 1re composante (au signe près)

A1 = approximation(Xc, 1)
print(np.linalg.matrix_rank(A1))             # 1
```

Au bloc 2, vous utiliserez `PCA` de scikit-learn, qui fait exactement ces étapes : `PCA(n_components=2).fit_transform(X)`, avec `explained_variance_ratio_` pour la part de variance expliquée.

## À retenir

- $A_k = \sum_{i \leq k}\sigma_i\vec{u}_i\vec{v}_i^T$ est la meilleure approximation de rang $k$ (Eckart-Young) ; l'erreur ne dépend que des valeurs singulières jetées.
- Part conservée : $\sum_{i \leq k}\sigma_i^2 \big/ \sum \sigma_i^2$ ; place : $k(m + n + 1)$ nombres au lieu de $mn$.
- ACP : centrer (et standardiser), SVD, composantes = lignes de $V^T$, variance $\sigma_i^2 / (n - 1)$, projeter sur les premières composantes.
- On choisit $k$ pour expliquer 90 % ou 95 % de la variance, ou $k = 2$ pour visualiser.

## Réponses

**Questions de rappel.**

1. $A = \sigma_1\vec{u}_1\vec{v}_1^T + \cdots + \sigma_r\vec{u}_r\vec{v}_r^T$.
2. Les directions dans lesquelles les données s'étalent ; les valeurs propres donnent la variance dans chaque direction.
3. Sinon, la colonne aux plus grands nombres écrase les autres dans les distances et les variances.

**À vous (1).** $50 \times (1\,000 + 800 + 1) = 90\,050$ nombres, contre $800\,000$ à l'origine : environ 11 % de la place.

**À vous (2).** Le total vaut 100. Cumul : 50, puis 80, puis 90. Il faut **3** composantes pour atteindre 90 %.
