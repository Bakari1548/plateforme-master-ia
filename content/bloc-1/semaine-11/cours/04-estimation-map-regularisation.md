# Estimation MAP et régularisation

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Écrivez le théorème de Bayes pour $P(H \mid E)$ (semaine 9, cours 1).
2. Quel est l'estimateur du maximum de vraisemblance d'une proportion, avec $k$ succès sur $n$ essais (cours 2) ?
3. Quelle perte la régression ridge minimise-t-elle (semaine 8, cours 3, exercice 2) ?

## Objectifs du cours

- Combiner la vraisemblance et une **croyance a priori** sur les paramètres, avec le théorème de Bayes.
- Calculer l'estimation **MAP** (maximum a posteriori), et la comparer au maximum de vraisemblance.
- Montrer qu'un a priori normal donne la régularisation **L2** (ridge), et un a priori de Laplace la régularisation **L1** (lasso).
- Comprendre pourquoi la régularisation L1 met des coefficients exactement à zéro.

## Pourquoi c'est utile en IA

Avec peu de données, le maximum de vraisemblance surréagit : trois « pile » sur trois lancers, et il annonce une pièce qui tombe toujours sur pile ; un modèle à beaucoup de paramètres colle au bruit de l'échantillon. La **régularisation**, qui consiste à ajouter une pénalité sur la taille des paramètres, est le remède le plus utilisé en apprentissage automatique. Ce cours montre qu'elle n'est pas une astuce : c'est le maximum a posteriori, quand on croit au départ que les paramètres sont plutôt petits. C'est aussi le principe de l'estimateur rétréci du cours 1 : accepter un peu de biais pour réduire beaucoup la variance.

## Le problème : trop croire aux données

On lance une pièce 3 fois : 3 « pile ». Le maximum de vraisemblance donne $\hat{p} = \dfrac{3}{3} = 1$ : la pièce tomberait **toujours** sur pile. Personne n'y croit, car on sait que la plupart des pièces sont à peu près équilibrées. Cette connaissance préalable n'apparaît nulle part dans la vraisemblance.

Même chose pour un classifieur de spams : si le mot « dividende » n'est jamais apparu dans les e-mails normaux de l'entraînement, le maximum de vraisemblance estime sa probabilité à 0 dans cette classe, et le premier e-mail normal qui contient ce mot sera classé spam avec une certitude absolue.

## L'idée : Bayes appliqué aux paramètres

On traite le paramètre $\theta$ lui-même comme incertain, avec une loi **a priori** $p(\theta)$ qui résume ce qu'on croit avant de voir les données. Le théorème de Bayes donne la loi **a posteriori**, après les données :

$$
p(\theta \mid \text{données}) = \frac{L(\theta)\,p(\theta)}{p(\text{données})} \;\propto\; L(\theta) \times p(\theta)
$$

Le symbole $\propto$ se lit « proportionnel à » : le dénominateur ne dépend pas de $\theta$. L'**estimation MAP** est la valeur de $\theta$ qui rend l'a posteriori le plus grand. En passant au logarithme :

$$
\hat{\theta}_{\text{MAP}} = \arg\max_\theta \big[\,\ell(\theta) + \ln p(\theta)\,\big]
$$

C'est la log-vraisemblance, **plus un terme qui ne dépend que du paramètre**. Le cours 12 ira plus loin, en gardant toute la loi a posteriori plutôt que son seul maximum.

## Exemple : lisser une proportion

On choisit pour $p$ l'a priori $p(p) \propto p(1 - p)$ : il favorise les valeurs centrales et rend les extrêmes 0 et 1 impossibles. C'est la loi bêta de paramètres (2, 2).

Avec $k$ succès sur $n$ essais, l'a posteriori est proportionnel à $p^k(1 - p)^{n-k} \times p(1 - p) = p^{k+1}(1 - p)^{n-k+1}$. C'est la même forme qu'une vraisemblance avec **un succès et un échec de plus**, d'où :

$$
\hat{p}_{\text{MAP}} = \frac{k + 1}{n + 2}
$$

Pour les 3 « pile » sur 3 lancers : $\dfrac{4}{5} = 0{,}8$ au lieu de 1. C'est le **lissage de Laplace**, l'estimateur de l'exercice 2 du cours 1, qui avait une erreur plus petite sur les petits échantillons. Le classifieur bayésien naïf l'utilise pour qu'aucun mot ne reçoive une probabilité nulle.

**L'effet de la quantité de données.** Avec 300 « pile » sur 300 lancers, le MAP vaut $\dfrac{301}{302} \approx 0{,}997$ : l'a priori ne pèse presque plus. Plus on a de données, plus le MAP se rapproche du maximum de vraisemblance. L'a priori compte surtout quand les données sont rares.

> **À vous (1).** On observe 2 clics sur 2 affichages. Comparez l'estimation du maximum de vraisemblance et l'estimation MAP avec cet a priori.

## A priori normal : la régularisation L2 (ridge)

Pour une régression, on suppose un bruit normal de variance $\sigma^2$ (cours 3), et on ajoute un a priori : chaque coefficient $w_j$ suit $\mathcal{N}(0, \tau^2)$. On croit au départ que les coefficients sont plutôt petits, autour de 0, avec une dispersion $\tau$.

$-\ln p(w) = \dfrac{1}{2\tau^2}\sum_j w_j^2 + \text{constante}$. Avec la log-vraisemblance du cours 3, le MAP minimise :

$$
\frac{1}{2\sigma^2}\sum_i (y_i - \hat{y}_i)^2 + \frac{1}{2\tau^2}\sum_j w_j^2
$$

En multipliant par $2\sigma^2$, c'est la **régression ridge** de la semaine 8 :

$$
\sum_i (y_i - \hat{y}_i)^2 + \lambda\,\|w\|^2, \qquad \lambda = \frac{\sigma^2}{\tau^2}
$$

La force de la régularisation $\lambda$ a donc un sens : plus le bruit est fort ($\sigma$ grand) ou plus on croit les coefficients petits ($\tau$ petit), plus on régularise. La pénalité **rétrécit** tous les coefficients vers 0, sans les annuler.

## A priori de Laplace : la régularisation L1 (lasso)

Si l'on choisit pour chaque $w_j$ une loi de Laplace, de densité proportionnelle à $e^{-|w_j|/b}$, on obtient $-\ln p(w) = \dfrac{1}{b}\sum_j |w_j|$, et le MAP minimise :

$$
\sum_i (y_i - \hat{y}_i)^2 + \lambda\,\|w\|_1, \qquad \|w\|_1 = \sum_j |w_j|
$$

C'est le **lasso**. La loi de Laplace est pointue en 0 : elle exprime la croyance que beaucoup de coefficients sont **exactement nuls**. Et c'est ce qui se passe : le lasso met des coefficients à zéro, ce qui revient à **sélectionner** les variables utiles.

**Pourquoi des zéros ?** On peut voir la pénalité comme une contrainte : $\|w\|^2 \leq t$ (un disque) pour ridge, $\|w\|_1 \leq t$ (un losange) pour le lasso. La solution est le premier point de la contrainte touché par les lignes de niveau de l'erreur, des ellipses (semaine 7). Le losange a des **coins sur les axes**, où l'un des coefficients vaut 0 : les ellipses le touchent très souvent par un coin. Le disque, lui, n'a pas de coin.

![Deux schémas côte à côte, dans le plan des deux coefficients w₁ et w₂. Les mêmes ellipses de niveau de l'erreur sont centrées sur la solution des moindres carrés, en haut à droite. À gauche, elles touchent un disque centré à l'origine en un point où les deux coefficients sont non nuls. À droite, elles touchent un losange exactement en son coin situé sur l'axe vertical, où w₁ = 0.](images/l1-l2.svg 'Le disque de ridge rétrécit les coefficients ; le losange du lasso, avec ses coins sur les axes, en annule certains.')

> **À vous (2).** Quelle est la différence entre ridge et lasso, en une phrase chacun, du point de vue de l'a priori ?

## Sur des données réelles

Sur le jeu `diabetes`, avec les 10 variables standardisées (semaine 10) :

- sans régularisation, certains coefficients sont grands et de signes opposés, comme ceux de `s1` (−37,7) et de `s2` (+22,7), deux mesures de cholestérol très corrélées qui se compensent ;
- avec ridge ($\lambda = 100$), ces deux coefficients rétrécissent fortement (−2,1 et −3,7), les autres beaucoup moins ;
- avec le lasso ($\alpha = 10$ dans scikit-learn), 6 coefficients sur 10 deviennent exactement nuls ; il reste l'indice de masse corporelle, la tension, `s3` et `s5`.

Le lasso répond ainsi à une question pratique : quelles variables suffisent pour prédire ?

## En Python

```python
import numpy as np
from sklearn.datasets import load_diabetes
from sklearn.linear_model import Lasso, LinearRegression, Ridge
from sklearn.preprocessing import StandardScaler

# Lissage de Laplace : MAP avec l'a priori p(1 − p)
for k, n in [(3, 3), (300, 300), (7, 20)]:
    print(k, n, round(k / n, 3), round((k + 1) / (n + 2), 3))
# 3 3 1.0 0.8          peu de données : l'a priori compte
# 300 300 1.0 0.997    beaucoup de données : MAP ≈ maximum de vraisemblance
# 7 20 0.35 0.364

donnees = load_diabetes(scaled=False, as_frame=True).frame
X = StandardScaler().fit_transform(donnees.drop(columns="target"))
y = donnees["target"].to_numpy()
noms = donnees.columns[:-1]

print(LinearRegression().fit(X, y).coef_.round(1))
print(Ridge(alpha=100).fit(X, y).coef_.round(1))
lasso = Lasso(alpha=10).fit(X, y)
print(lasso.coef_.round(1))
print(list(noms[lasso.coef_ != 0]))     # ['bmi', 'bp', 's3', 's5']
```

Attention aux noms : scikit-learn appelle `alpha` la force de régularisation, notée $\lambda$ dans ce cours, et pour le lasso il divise l'erreur par $2n$, ce qui change l'échelle de `alpha`. Comparez toujours les valeurs **à l'intérieur** d'un même modèle.

## À retenir

- MAP : maximiser $\ell(\theta) + \ln p(\theta)$, la log-vraisemblance plus le logarithme de l'a priori.
- Avec peu de données, l'a priori évite les estimations extrêmes ; avec beaucoup de données, le MAP rejoint le maximum de vraisemblance.
- A priori $p(1 - p)$ sur une proportion → lissage de Laplace $\dfrac{k + 1}{n + 2}$.
- A priori normal sur les coefficients → pénalité L2 (ridge), qui rétrécit ; a priori de Laplace → pénalité L1 (lasso), qui annule des coefficients et sélectionne des variables.
- La régularisation, c'est accepter un peu de biais pour réduire la variance (cours 1).

## Réponses

**Questions de rappel.**

1. $P(H \mid E) = \dfrac{P(H)\,P(E \mid H)}{P(E)}$.
2. $\hat{p} = \dfrac{k}{n}$.
3. L'erreur quadratique plus $\lambda$ fois la somme des carrés des coefficients : $\|A\vec{\theta} - \vec{y}\|^2 + \lambda\|\vec{\theta}\|^2$.

**À vous (1).** Maximum de vraisemblance : $\dfrac{2}{2} = 1$. MAP : $\dfrac{3}{4} = 0{,}75$.

**À vous (2).** Ridge suppose que les coefficients sont plutôt petits, répartis en cloche autour de 0 : il les rétrécit tous. Le lasso suppose que beaucoup de coefficients sont exactement nuls : il en annule une partie.
