# Covariance, corrélation et loi normale multivariée

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Que vaut $\text{Var}(X + Y)$ quand $X$ et $Y$ sont indépendantes (semaine 9, cours 4) ?
2. Quelle est la pente de la droite des moindres carrés pour les salaires ($x = 1, 2, 3, 4$ ; $y = 2, 3, 5, 6$) (semaine 5, cours 5) ?
3. Que représentent les vecteurs propres de la matrice de covariance dans l'ACP (semaine 6, cours 5) ?

## Objectifs du cours

- Mesurer comment deux variables varient ensemble avec la **covariance**, puis la **corrélation**.
- Savoir ce qu'une corrélation dit, et surtout ce qu'elle ne dit pas.
- Ranger toutes les covariances d'un vecteur aléatoire dans la **matrice de covariance**.
- Décrire un nuage de points en forme d'ellipse avec la **loi normale multivariée**.

## Pourquoi c'est utile en IA

Les données réelles ont plusieurs colonnes, et ces colonnes ne sont pas indépendantes : l'indice de masse corporelle d'un patient est lié à sa tension, le prix d'un logement à sa surface. La corrélation est le premier outil pour explorer un jeu de données et choisir les variables utiles. La matrice de covariance est au cœur de l'ACP (semaine 6), de la régression linéaire et des modèles génératifs. Et la loi normale multivariée est le modèle de base de nombreux algorithmes, des mélanges gaussiens aux filtres de Kalman.

## La covariance

La **covariance** de deux variables $X$ et $Y$, de moyennes $\mu_X$ et $\mu_Y$, est :

$$
\text{Cov}(X, Y) = E\big[(X - \mu_X)(Y - \mu_Y)\big] = E[XY] - \mu_X\,\mu_Y
$$

Son signe se lit facilement. Quand $X$ est au-dessus de sa moyenne et $Y$ aussi, le produit des écarts est positif ; quand l'un est au-dessus et l'autre en dessous, il est négatif. Donc :

- $\text{Cov}(X, Y) > 0$ : les deux variables ont tendance à monter ensemble ;
- $\text{Cov}(X, Y) < 0$ : quand l'une monte, l'autre a tendance à descendre ;
- $\text{Cov}(X, X) = \text{Var}(X)$.

**Exemple résolu.** Les salaires de la semaine 5 : $x = 1, 2, 3, 4$ et $y = 2, 3, 5, 6$, de moyennes $2{,}5$ et $4$.

1. Les écarts de $x$ : $-1{,}5$ ; $-0{,}5$ ; $0{,}5$ ; $1{,}5$. Ceux de $y$ : $-2$ ; $-1$ ; $1$ ; $2$.
2. Les produits : $3$ ; $0{,}5$ ; $0{,}5$ ; $3$, de moyenne $\text{Cov}(x, y) = \dfrac{7}{4} = 1{,}75$.
3. $\text{Var}(x) = \dfrac{2{,}25 + 0{,}25 + 0{,}25 + 2{,}25}{4} = 1{,}25$.

Remarque : $\dfrac{\text{Cov}(x, y)}{\text{Var}(x)} = \dfrac{1{,}75}{1{,}25} = 1{,}4$, c'est exactement la pente des moindres carrés de la semaine 5. Ce n'est pas un hasard : la pente de la régression simple vaut toujours $\dfrac{\text{Cov}(x, y)}{\text{Var}(x)}$.

**La variance d'une somme, en général.** Sans hypothèse d'indépendance :

$$
\text{Var}(X + Y) = \text{Var}(X) + \text{Var}(Y) + 2\,\text{Cov}(X, Y)
$$

Des variables indépendantes ont une covariance nulle, et l'on retrouve la règle de la semaine 9. C'est cette formule qui explique l'exercice des cinq modèles de la semaine 9 : avec des erreurs de corrélation $0{,}5$, la variance de la moyenne ne descend qu'à $2{,}4$ au lieu de $0{,}8$.

## La corrélation

La covariance dépend des unités : en centimètres plutôt qu'en mètres, elle est multipliée par 100. Pour obtenir un nombre sans unité, on la divise par les deux écarts-types. C'est le **coefficient de corrélation** :

$$
\rho(X, Y) = \frac{\text{Cov}(X, Y)}{\sigma_X\,\sigma_Y}
$$

Il est toujours compris entre $-1$ et $1$ (c'est l'inégalité de Cauchy-Schwarz, cousine du cosinus de la semaine 5).

- $\rho = 1$ ou $\rho = -1$ : les points sont exactement alignés sur une droite.
- $\rho$ proche de 0 : aucune relation **linéaire**.
- Pour les salaires, $\rho = \dfrac{1{,}75}{\sqrt{1{,}25 \times 2{,}5}} \approx 0{,}99$ : presque alignés.

**Ce que la corrélation ne dit pas.**

1. **Elle ne mesure que les relations linéaires.** Si $X$ est normale centrée et $Y = X^2$, $Y$ est entièrement déterminée par $X$, et pourtant $\rho \approx 0$ : la relation est en U, pas en ligne droite. Une corrélation nulle ne veut donc pas dire indépendance.
2. **Corrélation n'est pas causalité.** Les ventes de glaces et les noyades sont corrélées, parce que les deux augmentent quand il fait chaud ; les glaces ne causent pas les noyades. Une troisième variable, ici la température, peut créer une corrélation entre deux autres.

![Cinq nuages de 150 points. Les quatre premiers ont des corrélations de −0,8, 0, 0,5 et 0,95 : de plus en plus étirés le long d'une droite, descendante pour −0,8. Le cinquième dessine une parabole y = x², très structurée, avec pourtant une corrélation proche de 0.](images/correlations.svg 'La corrélation mesure l’alignement le long d’une droite : la parabole, pourtant parfaitement prévisible, a une corrélation proche de 0.')

> **À vous (1).** On donne $\text{Var}(X) = 4$, $\text{Var}(Y) = 9$ et $\rho(X, Y) = 0{,}5$. Calculez $\text{Cov}(X, Y)$ et $\text{Var}(X + Y)$.

## La matrice de covariance

Pour un vecteur aléatoire $\vec{X} = (X_1, \ldots, X_d)$, on range toutes les covariances dans la **matrice de covariance** $\Sigma$ (la lettre grecque sigma majuscule) :

$$
\Sigma_{ij} = \text{Cov}(X_i, X_j)
$$

Sur la diagonale, on trouve les variances. La matrice est **symétrique**, et ses valeurs propres sont positives ou nulles. Pour un jeu de données centré, rangé en lignes dans une matrice $X_c$ à $n$ lignes, on la calcule par $\Sigma = \dfrac{1}{n}X_c^TX_c$. C'est la matrice dont l'ACP de la semaine 6 cherche les vecteurs propres : les directions où les données varient le plus.

**Un exemple réel.** Dans le jeu de données `diabetes` de scikit-learn (442 patients), l'indice de masse corporelle a une corrélation d'environ $0{,}59$ avec la progression de la maladie un an plus tard, et la tension artérielle d'environ $0{,}44$. Une variable, `s3` (un marqueur sanguin), a une corrélation négative d'environ $-0{,}39$. Une première lecture de la matrice de corrélation suggère déjà quelles variables seront utiles pour prédire.

## La loi normale multivariée

Un vecteur $\vec{X}$ de taille $d$ suit la **loi normale multivariée** $\mathcal{N}(\vec{\mu}, \Sigma)$ si sa densité est :

$$
f(\vec{x}) = \frac{1}{(2\pi)^{d/2}\sqrt{\det\Sigma}}\,\exp\!\left(-\frac{1}{2}(\vec{x} - \vec{\mu})^T\Sigma^{-1}(\vec{x} - \vec{\mu})\right)
$$

Pas besoin de retenir la formule ; il faut comprendre sa forme. L'exposant est une **forme quadratique** (semaine 6) : les lignes de niveau de la densité sont des **ellipses**, centrées en $\vec{\mu}$. Leurs axes sont les **vecteurs propres** de $\Sigma$, et leurs demi-longueurs sont proportionnelles aux racines carrées des **valeurs propres**.

**Exemple.** La taille et le poids d'adultes : moyennes 170 cm et 70 kg, écarts-types 7 et 10, corrélation $0{,}7$. La covariance vaut $0{,}7 \times 7 \times 10 = 49$, d'où :

$$
\vec{\mu} = \begin{pmatrix} 170 \\ 70 \end{pmatrix}, \qquad \Sigma = \begin{pmatrix} 49 & 49 \\ 49 & 100 \end{pmatrix}
$$

Les valeurs propres de $\Sigma$ sont environ $129{,}7$ et $19{,}3$ : le nuage est étiré le long du premier vecteur propre, environ $(0{,}52;\ 0{,}85)$, la direction « grand et lourd ».

![Un nuage de 400 points (taille, poids) tirés selon la loi normale multivariée, avec trois ellipses de niveau de la densité. Deux flèches partent du centre (170, 70) le long des vecteurs propres de Σ : la plus longue, inclinée vers le haut à droite, suit l'axe principal du nuage.](images/normale-bivariee.svg 'Les lignes de niveau de la loi normale multivariée sont des ellipses, dont les axes sont les vecteurs propres de la matrice de covariance.')

**Deux propriétés utiles.** Chaque composante d'un vecteur normal est normale : ici, la taille seule suit $\mathcal{N}(170, 7^2)$. Et pour un vecteur normal, et seulement dans ce cas, une corrélation nulle équivaut à l'indépendance.

> **À vous (2).** Écrivez la matrice de covariance d'un couple normal de variances 4 et 1 et de corrélation $-0{,}5$.

## En Python

```python
import numpy as np

x = np.array([1, 2, 3, 4])
y = np.array([2, 3, 5, 6])
print(np.cov(x, y, ddof=0))              # [[1.25 1.75] [1.75 2.5 ]]
print(np.corrcoef(x, y)[0, 1].round(3))  # 0.99
# Attention : np.cov divise par n − 1 par défaut ; ddof=0 divise par n.

# Une corrélation nulle n'est pas l'indépendance
rng = np.random.default_rng(0)
z = rng.normal(size=100_000)
print(np.corrcoef(z, z ** 2)[0, 1].round(2))   # ≈ 0.0

# Tirer selon une loi normale multivariée
mu = np.array([170, 70])
Sigma = np.array([[49, 49], [49, 100]])
points = rng.multivariate_normal(mu, Sigma, size=100_000)
print(points.mean(axis=0).round(1))            # ≈ [170.  70.]
print(np.corrcoef(points.T)[0, 1].round(2))    # ≈ 0.7
valeurs, vecteurs = np.linalg.eigh(Sigma)
print(valeurs.round(1), vecteurs[:, 1].round(2))   # [ 19.3 129.7] [0.52 0.85]

# Un jeu de données réel
from sklearn.datasets import load_diabetes
donnees = load_diabetes(scaled=False, as_frame=True).frame
print(donnees.corr()["target"].round(2)[["bmi", "bp", "s3"]])   # 0.59 0.44 -0.39
```

## À retenir

- $\text{Cov}(X, Y) = E[XY] - \mu_X\mu_Y$ : positive si les variables montent ensemble ; $\text{Var}(X + Y) = \text{Var}(X) + \text{Var}(Y) + 2\,\text{Cov}(X, Y)$.
- La corrélation $\rho = \dfrac{\text{Cov}}{\sigma_X\sigma_Y}$ est entre $-1$ et $1$ et mesure l'alignement **linéaire**. Corrélation nulle n'est pas indépendance ; corrélation n'est pas causalité.
- La matrice de covariance $\Sigma$ est symétrique, avec les variances sur la diagonale ; ses vecteurs propres sont les axes de l'ACP.
- La loi normale multivariée $\mathcal{N}(\vec{\mu}, \Sigma)$ a des lignes de niveau en ellipses, dont les axes sont les vecteurs propres de $\Sigma$.

## Réponses

**Questions de rappel.**

1. $\text{Var}(X) + \text{Var}(Y)$.
2. $1{,}4$.
3. Les directions dans lesquelles les données varient le plus ; la plus grande valeur propre donne la variance le long de la première composante.

**À vous (1).** $\text{Cov}(X, Y) = 0{,}5 \times 2 \times 3 = 3$, et $\text{Var}(X + Y) = 4 + 9 + 2 \times 3 = 19$.

**À vous (2).** La covariance vaut $-0{,}5 \times 2 \times 1 = -1$ : $\Sigma = \begin{pmatrix} 4 & -1 \\ -1 & 1 \end{pmatrix}$.
