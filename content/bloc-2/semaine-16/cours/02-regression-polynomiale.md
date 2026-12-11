# La régression polynomiale

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Où une parabole $y = a x^2 + b x + c$ (avec $a > 0$) atteint-elle son minimum (semaine 7) ?
2. Que signifient des résidus qui forment une courbe (cours 1) ?
3. Comment choisit-on un hyperparamètre sans toucher au test (semaine 15) ?

## Objectifs du cours

- Capturer une relation **non linéaire** avec un modèle **linéaire en ses paramètres**, grâce à de nouvelles variables.
- Utiliser `PolynomialFeatures`, et comprendre les **termes d'interaction**.
- Choisir le **degré** par validation croisée, et mesurer l'explosion du nombre de variables.
- Connaître le danger de l'**extrapolation**.

## Pourquoi c'est utile en IA

Beaucoup de relations réelles ne sont pas des droites : la consommation d'une voiture est minimale à vitesse moyenne, l'effet d'un engrais plafonne, le prix au mètre carré dépend du quartier. La régression polynomiale montre une idée qui traverse tout l'apprentissage automatique : on peut garder un modèle simple, linéaire, et le rendre puissant en lui donnant de **meilleures variables**. Cette idée de « transformer les entrées » mène directement aux noyaux des SVM (semaine 18) et aux couches des réseaux de neurones (bloc 3). Elle permet aussi d'observer très concrètement le surapprentissage.

## L'idée : de nouvelles colonnes

On veut prédire la consommation d'une voiture (en L/100 km) à partir de sa vitesse (en km/h). Sur 200 trajets, la consommation est minimale vers 70 km/h, et augmente de part et d'autre : la relation a la forme d'un U.

Une droite $\hat{y} = w_0 + w_1 x$ ne peut pas suivre un U. Mais rien n'empêche d'ajouter une **nouvelle variable**, le carré de la vitesse :

$$
\hat{y} = w_0 + w_1 x + w_2 x^2
$$

Ce modèle est une parabole en $x$, mais il reste **linéaire en ses paramètres** $w_0, w_1, w_2$ : c'est une régression linéaire ordinaire, dont la matrice de données a deux colonnes, $x$ et $x^2$. Les équations normales et `LinearRegression` s'appliquent telles quelles.

Plus généralement, une régression polynomiale de degré $k$ ajoute les colonnes $x^2, x^3, \ldots, x^k$. Dans scikit-learn, `PolynomialFeatures(degree=k)` fabrique ces colonnes, et on l'enchaîne avec la régression dans un pipeline.

## Un exemple : la consommation

On met 25 % des trajets de côté pour le test, et l'on compare les degrés :

| Degré      | $R^2$ de test | RMSE de test (L/100 km) |
| ---------- | ------------- | ----------------------- |
| 1 (droite) | 0,367         | 1,069                   |
| 2          | 0,887         | 0,452                   |
| 3          | 0,889         | 0,449                   |
| 6          | 0,890         | 0,445                   |
| 10         | 0,891         | 0,444                   |

La droite explique à peine plus d'un tiers de la variance. Le degré 2 fait un bond spectaculaire ; au-delà, le gain est minuscule. Le modèle de degré 2 appris vaut :

$$
\widehat{\text{conso}} = 9{,}692 - 0{,}16131\,x + 0{,}00115\,x^2
$$

Son minimum est en $x = \dfrac{0{,}16131}{2 \times 0{,}00115} \approx 70{,}3$ km/h : la vitesse la plus économe, retrouvée à partir des données (la simulation utilisait 70 km/h).

![Les 200 trajets en nuage de points, consommation en fonction de la vitesse entre 30 et 130 km/h, en forme de U. La droite de régression, presque horizontale, traverse le nuage sans en suivre la forme. La parabole de degré 2 suit le U, avec un minimum vers 70 km/h.](images/regression-polynomiale.svg 'Une droite ne peut pas suivre une relation en U ; en ajoutant la colonne x², la même régression linéaire le peut.')

> **À vous (1).** D'après le modèle de degré 2, quelle consommation prédit-on à 100 km/h ?

## Choisir le degré

Le degré règle la complexité du modèle (semaine 15) : trop faible, il sous-apprend ; trop élevé, il surapprend. On le choisit par **validation croisée**, avec `GridSearchCV` sur l'hyperparamètre `polynomialfeatures__degree`.

Sur les trajets d'entraînement, la RMSE de validation croisée vaut 1,019 pour le degré 1, puis 0,396 pour le degré 2, et reste entre 0,397 et 0,402 jusqu'au degré 10. Le degré 2 est retenu : à performance égale, on préfère le modèle le plus simple. Ici, les degrés élevés surapprennent peu, parce que les données sont nombreuses (150 trajets d'entraînement) et la courbe très simple ; avec 15 points, on a vu à la semaine 15 qu'un polynôme de degré 9 s'effondrait.

Deux précautions pratiques :

- **Standardiser** après `PolynomialFeatures` : avec des vitesses de l'ordre de 100, $x^{10}$ vaut $10^{20}$, ce qui pose des problèmes numériques (et la régularisation du cours 3 exige des variables à la même échelle).
- Au-delà du degré 3 ou 4, les polynômes deviennent capricieux ; pour des courbes plus souples, on préfère les **splines** (`SplineTransformer`), des morceaux de polynômes raccordés.

## Plusieurs variables : les interactions

Avec plusieurs variables, `PolynomialFeatures(2)` ajoute les carrés de chaque variable, mais aussi tous les **produits** de deux variables. Pour deux variables $x_1$ et $x_2$ :

$$
\hat{y} = w_0 + w_1 x_1 + w_2 x_2 + w_3 x_1^2 + w_4 x_1 x_2 + w_5 x_2^2
$$

Le terme $x_1 x_2$ est une **interaction** : l'effet de $x_1$ dépend de la valeur de $x_2$. Par exemple, l'effet d'un mètre carré supplémentaire sur le prix est plus fort au centre-ville qu'en périphérie : un modèle sans interaction, où chaque mètre carré vaut le même prix partout, ne peut pas le représenter. Avec l'interaction surface × distance, le prix d'un mètre carré vaut $w_1 + w_4 \times \text{distance}$ : il varie avec la distance.

**Le revers : l'explosion du nombre de variables.** Avec $d$ variables, le degré $k$ produit $\dbinom{d + k}{k} - 1$ colonnes :

| Variables $d$ | Degré 2 | Degré 3 |
| ------------- | ------- | ------- |
| 10            | 65      | 285     |
| 100           | 5 150   | 176 850 |

Avec 10 variables et le degré 3, on a déjà 285 colonnes : sur un jeu de 400 exemples, c'est la porte ouverte au surapprentissage, comme au TP de la semaine 15 sur le diabète. D'où le besoin de régularisation (cours 3 et 4). L'option `interaction_only=True` garde les produits sans les puissances.

> **À vous (2).** Avec 3 variables, combien de colonnes `PolynomialFeatures(2)` produit-il (sans compter la colonne constante) ? Listez-les.

## Le danger de l'extrapolation

Un polynôme est fiable dans la zone couverte par les données d'entraînement, et seulement là. Au-delà, ses termes de haut degré dominent et il part à l'infini.

Les trajets d'entraînement vont de 30 à 130 km/h. À 200 km/h, la vraie consommation de la simulation vaut 24,3 L/100 km. Le modèle de degré 2 prédit 23,3, raisonnable ; celui de degré 6, pourtant aussi bon sur le test, prédit **56,6**. Les deux modèles sont indiscernables sur les données, mais très différents au-delà : aucune métrique de test ne peut le révéler, puisque le test ne contient pas de vitesses si élevées.

La règle vaut pour tous les modèles, mais elle est particulièrement brutale pour les polynômes : **ne pas prédire loin des données d'entraînement**.

## En Python

```python
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler

rng = np.random.default_rng(0)
vitesse = rng.uniform(30, 130, 200)                                   # km/h
conso = 4 + 0.0012 * (vitesse - 70) ** 2 + rng.normal(0, 0.4, 200)    # L/100 km
X_tr, X_te, y_tr, y_te = train_test_split(vitesse.reshape(-1, 1), conso, test_size=0.25, random_state=0)

for degre in [1, 2, 6]:
    modele = make_pipeline(PolynomialFeatures(degre), StandardScaler(), LinearRegression()).fit(X_tr, y_tr)
    print(degre, round(r2_score(y_te, modele.predict(X_te)), 3), np.round(modele.predict([[200]]), 1))
# 1 0.367 [8.3]
# 2 0.887 [23.3]
# 6 0.89 [56.6]

grille = {"polynomialfeatures__degree": list(range(1, 11))}
modele = make_pipeline(PolynomialFeatures(), StandardScaler(), LinearRegression())
recherche = GridSearchCV(modele, grille, cv=5, scoring="neg_root_mean_squared_error").fit(X_tr, y_tr)
print(recherche.best_params_)                                         # {'polynomialfeatures__degree': 2}
```

## À retenir

- On capture une relation non linéaire en ajoutant des colonnes $x^2, \ldots, x^k$ : le modèle reste linéaire en ses paramètres.
- `PolynomialFeatures` fabrique les puissances et les **interactions** ; une interaction permet à l'effet d'une variable de dépendre d'une autre.
- Le degré est un hyperparamètre, choisi par validation croisée ; on standardise après la transformation.
- Le nombre de colonnes explose avec le nombre de variables et le degré : il faut alors régulariser.
- Un polynôme n'est fiable que dans la zone des données d'entraînement : ne pas extrapoler.

## Réponses

**Questions de rappel.**

1. En $x = -\dfrac{b}{2a}$, où la dérivée $2ax + b$ s'annule.
2. Que le modèle manque une relation non linéaire.
3. Par validation croisée sur l'ensemble d'entraînement (par exemple avec `GridSearchCV`).

**À vous (1).** $9{,}692 - 0{,}16131 \times 100 + 0{,}00115 \times 10\,000 \approx 9{,}692 - 16{,}131 + 11{,}5 \approx 5{,}06$ L/100 km (le modèle exact, avec tous les chiffres, donne environ 5,04 ; la vraie valeur de la simulation est $4 + 0{,}0012 \times 30^2 = 5{,}08$).

**À vous (2).** 9 colonnes : $x_1, x_2, x_3, x_1^2, x_2^2, x_3^2, x_1x_2, x_1x_3, x_2x_3$. La formule donne bien $\dbinom{5}{2} - 1 = 9$.
