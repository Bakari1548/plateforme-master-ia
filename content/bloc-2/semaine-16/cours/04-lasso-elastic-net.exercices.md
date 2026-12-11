## Exercice 1 — Le seuillage doux (guidé)

Avec une seule variable standardisée (de moyenne 0 et de variance 1) et une cible centrée, la solution du Lasso a une formule simple. Si $c$ est le coefficient des moindres carrés :

$$
w_{\text{Lasso}} = \begin{cases} c - \alpha & \text{si } c > \alpha \\ 0 & \text{si } |c| \leq \alpha \\ c + \alpha & \text{si } c < -\alpha \end{cases}
$$

C'est le **seuillage doux** : on rapproche $c$ de 0 d'une quantité $\alpha$, sans le dépasser.

1. Pour $c = 3$, calculez $w_{\text{Lasso}}$ pour $\alpha = 0{,}5$, $1$, $3$ et $5$.
2. Dans le même cadre, une pénalité de type Ridge écrite à la même échelle, $\dfrac{\alpha}{2}w^2$, donnerait $w = \dfrac{c}{1 + \alpha}$. Calculez-le pour les mêmes valeurs.
3. Comparez : quelle méthode peut produire un coefficient exactement nul ?

### Correction

1. $\alpha = 0{,}5$ : $2{,}5$ ; $\alpha = 1$ : $2$ ; $\alpha = 3$ : $0$ ; $\alpha = 5$ : $0$.
2. $\alpha = 0{,}5$ : $2$ ; $\alpha = 1$ : $1{,}5$ ; $\alpha = 3$ : $0{,}75$ ; $\alpha = 5$ : $0{,}5$.
3. Le Lasso : dès que $\alpha \geq |c|$, le coefficient vaut exactement 0. Ridge divise le coefficient, qui diminue mais ne s'annule jamais.

## Exercice 2 — Un polynôme creux pour le diabète (à compléter)

Au cours 2, le polynôme de degré 2 du diabète (65 colonnes) surapprenait ; au cours 3, Ridge le ramenait à un $R^2$ de 0,470.

1. Complétez le code, qui entraîne un `LassoCV` sur les 65 colonnes et affiche les termes gardés :

```python
from sklearn.datasets import load_diabetes
from sklearn.linear_model import LassoCV
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler

donnees = load_diabetes(as_frame=True)
X, y = donnees.data, donnees.target
modele = make_pipeline(PolynomialFeatures(2, include_bias=False), StandardScaler(),
                       LassoCV(cv=5, random_state=0, max_iter=50_000))
modele.fit(X, y)
noms = modele[0].get_feature_names_out(X.columns)
gardes = ...                                             # masque des coefficients non nuls
print(round(modele[-1].alpha_, 3), gardes.sum(), list(noms[gardes]))
print(round(cross_val_score(modele, X, y, cv=5, scoring="r2").mean(), 3))
```

2. Combien de termes sur 65 le Lasso garde-t-il ? Quel $R^2$ obtient-il ? Comparez avec Ridge et la régression linéaire simple.
3. Quels termes d'interaction ou de carré survivent ? Faut-il en conclure qu'ils ont un effet réel ?

### Correction

1. `gardes = modele[-1].coef_ != 0`.
2. $\alpha \approx 2{,}97$ et 16 termes gardés sur 65. Le $R^2$ de validation croisée vaut environ 0,482 : mieux que Ridge sur le même polynôme (0,470), et autant que la régression linéaire simple, avec un modèle qui n'utilise que 16 termes.
3. Survivent notamment `bmi`, `bp`, `s5`, `s3`, `sex`, `s6`, et quelques termes de degré 2 (`bmi^2`, `bmi bp`, `age sex`…). Leurs coefficients sont petits, et le $R^2$ ne progresse pas par rapport au modèle linéaire : ces termes captent peut-être un léger effet réel, peut-être du bruit. Une sélection par Lasso indique des variables **utiles à la prédiction** sur ces données, pas des causes ; pour conclure, il faudrait d'autres données.

## Exercice 3 — Trois variables jumelles (libre)

On simule 100 exemples avec trois variables presque identiques (corrélées à environ 0,99), qui ont chacune un effet de 1 sur la cible, et 7 variables de bruit (graine `default_rng(0)`, construction donnée dans le cours).

1. Entraînez un `LassoCV(cv=5, random_state=0)` et affichez les 10 coefficients.
2. Entraînez un `ElasticNetCV(l1_ratio=[0.1, 0.5, 0.9, 1], cv=5, random_state=0)`. Quel mélange choisit-il ? Affichez les coefficients.
3. Comparez les deux modèles : lequel décrit le mieux la réalité de la simulation ?

### Correction

```python
import numpy as np
from sklearn.linear_model import ElasticNetCV, LassoCV

rng = np.random.default_rng(0)
n = 100
z = rng.normal(size=n)
X = np.c_[z + rng.normal(0, 0.1, n), z + rng.normal(0, 0.1, n), z + rng.normal(0, 0.1, n),
          rng.normal(size=(n, 7))]
y = X[:, 0] + X[:, 1] + X[:, 2] + rng.normal(0, 1, n)
lasso = LassoCV(cv=5, random_state=0).fit(X, y)
enet = ElasticNetCV(l1_ratio=[0.1, 0.5, 0.9, 1], cv=5, random_state=0).fit(X, y)
print(np.round(lasso.coef_, 2))
print(enet.l1_ratio_, np.round(enet.coef_, 2))
```

1. Lasso : environ $(0{,}83 \,;\, 0{,}13 \,;\, 2{,}00)$ pour les trois jumelles, et des valeurs proches de 0 pour le bruit. La deuxième variable est presque éliminée, la troisième « prend » l'effet des autres.
2. Elastic Net choisit `l1_ratio = 0.5` et donne environ $(0{,}96 \,;\, 0{,}79 \,;\, 1{,}18)$, avec des coefficients de bruit petits ou nuls.
3. Elastic Net : dans la simulation, les trois variables ont le même effet, et il les garde ensemble avec des coefficients proches de 1. Le Lasso prédit presque aussi bien (la somme des coefficients est voisine), mais suggère à tort que la deuxième variable est inutile.
