# La régression Ridge

Durée : 80 min

## Pour commencer : trois questions de rappel

1. À quelle loi a priori correspond la pénalité $\lambda\|w\|^2$ en estimation MAP (semaine 11) ?
2. Qu'est-ce que la colinéarité, et quel effet a-t-elle sur les coefficients (cours 1) ?
3. Pourquoi le polynôme de degré 2 complet faisait-il moins bien que la régression linéaire sur le diabète (cours 2) ?

## Objectifs du cours

- Écrire la perte de la **régression Ridge** et comprendre l'effet de la pénalité sur les coefficients.
- Savoir pourquoi il faut **standardiser** les variables avant de régulariser.
- Lire un **chemin de régularisation**, et voir comment Ridge stabilise des variables colinéaires.
- Choisir la force de régularisation $\alpha$ par validation croisée (`RidgeCV`).

## Pourquoi c'est utile en IA

Quand les variables sont nombreuses, corrélées, ou qu'on a ajouté des puissances et des interactions, la régression linéaire surapprend : ses coefficients deviennent énormes et instables. La régularisation est le remède le plus général à ce problème, et l'un des outils les plus utilisés de l'apprentissage automatique. Ridge en est la forme la plus simple. Le même principe, pénaliser la taille des poids, s'appelle **weight decay** dans les réseaux de neurones (bloc 3) : c'est la même idée, avec un autre nom.

## La perte de Ridge

La régression Ridge ajoute à l'erreur quadratique une **pénalité** sur la taille des coefficients :

$$
L(\vec{w}) = \sum_{i=1}^{n}(y_i - \hat{y}_i)^2 + \alpha \sum_{j=1}^{d} w_j^2
$$

- Le premier terme pousse le modèle à bien coller aux données.
- Le second, la **pénalité L2**, pousse les coefficients vers 0.
- L'hyperparamètre $\alpha \geq 0$ (noté $\lambda$ à la semaine 11 ; scikit-learn l'appelle `alpha`) règle l'équilibre entre les deux.

L'ordonnée à l'origine $w_0$ n'est **pas** pénalisée : la pénaliser rendrait le modèle dépendant du choix de l'origine de $y$.

Les deux cas extrêmes :

- $\alpha = 0$ : on retrouve la régression linéaire ordinaire ;
- $\alpha \to +\infty$ : tous les coefficients tendent vers 0, et le modèle prédit une constante (la moyenne de $y$).

Entre les deux, Ridge accepte un peu de **biais** (des coefficients rétrécis, donc légèrement faux en moyenne) pour réduire beaucoup la **variance** (des coefficients bien plus stables d'un échantillon à l'autre). C'est le compromis de la semaine 15, et l'estimateur rétréci de la semaine 11.

## La solution

En dérivant la perte et en annulant le gradient (semaine 8), avec des variables centrées pour se débarrasser de $w_0$, on obtient une formule exacte :

$$
\vec{w}_{\text{Ridge}} = (X^\top X + \alpha I)^{-1} X^\top \vec{y}
$$

C'est la formule des moindres carrés, avec $\alpha$ ajouté sur la diagonale. Conséquence importante : même quand $X^\top X$ n'est pas inversible (variables parfaitement colinéaires, ou plus de variables que d'exemples), $X^\top X + \alpha I$ l'est toujours pour $\alpha > 0$, car ses valeurs propres sont augmentées de $\alpha$ (semaine 6). Ridge a toujours une solution unique, et sa perte est strictement convexe (semaine 13).

> **À vous (1).** Avec une seule variable centrée, la formule devient $w = \dfrac{\sum x_i y_i}{\sum x_i^2 + \alpha}$. Si $\sum x_i y_i = 60$ et $\sum x_i^2 = 20$, que vaut $w$ pour $\alpha = 0$, $\alpha = 10$ et $\alpha = 100$ ?

## Standardiser d'abord

La pénalité traite tous les coefficients de la même façon. Or la taille d'un coefficient dépend de l'unité de sa variable (cours 1) : une surface en m² a un coefficient de 3, en cm² de 0,0003. Sans standardisation, Ridge pénaliserait beaucoup plus la variable en m² que celle en cm², pour la même information : le résultat dépendrait d'un choix d'unité arbitraire.

On standardise donc toujours les variables avant Ridge, dans un pipeline : `make_pipeline(StandardScaler(), Ridge(alpha=...))`. Les coefficients obtenus s'interprètent alors pour une variation d'**un écart-type** de chaque variable.

## Le chemin de régularisation

Sur le diabète (10 variables standardisées), observons quelques coefficients quand $\alpha$ augmente :

| $\alpha$ | `bmi` | `s1`      | `s2`     | `s5` | Norme de $\vec{w}$ |
| -------- | ----- | --------- | -------- | ---- | ------------------ |
| 0        | 24,7  | $-37{,}7$ | 22,7     | 35,7 | 65,5               |
| 1        | 24,8  | $-30{,}1$ | 16,7     | 32,8 | 57,5               |
| 10       | 24,6  | $-11{,}3$ | 1,8      | 25,3 | 42,6               |
| 100      | 21,4  | $-2{,}1$  | $-3{,}7$ | 18,7 | 34,8               |
| 1 000    | 9,9   | 1,1       | 0,0      | 8,7  | 17,4               |

Deux phénomènes :

- **La norme des coefficients diminue** régulièrement : la pénalité rétrécit le modèle.
- **Les coefficients colinéaires se calment** : `s1` et `s2` (deux mesures de cholestérol, corrélées à 0,90) passent de $-37{,}7$ et $+22{,}7$, qui se compensaient, à des valeurs petites. Ridge préfère répartir l'effet entre variables corrélées plutôt que de les opposer. Les variables vraiment utiles (`bmi`, `s5`) diminuent beaucoup plus lentement.

Avec $\alpha$ très grand, tous les coefficients finissent par s'écraser vers 0 : c'est le sous-apprentissage.

![Le chemin de régularisation du diabète : les 10 coefficients en fonction de alpha, sur une échelle logarithmique de 0,01 à 10 000. À gauche, les coefficients sont dispersés, certains très positifs, d'autres très négatifs, dont s1 vers −38 ; quand alpha augmente, tous se resserrent vers 0, les plus instables d'abord, jusqu'à se confondre avec l'axe à droite.](images/chemin-ridge.svg 'Quand alpha augmente, Ridge rétrécit tous les coefficients vers 0 ; les coefficients instables des variables colinéaires se calment en premier.')

## Choisir alpha

$\alpha$ est un hyperparamètre : on le choisit par validation croisée, sur une grille **logarithmique** (0,01 ; 0,1 ; 1 ; 10…), car son effet est multiplicatif. `RidgeCV(alphas=...)` le fait directement, très rapidement, et `GridSearchCV` convient aussi.

**Exemple : le polynôme du diabète.** Au cours 2, le polynôme de degré 2 (65 colonnes) faisait moins bien que la régression linéaire : $R^2$ de 0,392 contre 0,482. Avec Ridge :

| $\alpha$       | 0,01  | 1     | 10    | 30    | 100       | 1 000 | 10 000 |
| -------------- | ----- | ----- | ----- | ----- | --------- | ----- | ------ |
| $R^2$ (5 plis) | 0,391 | 0,418 | 0,450 | 0,463 | **0,470** | 0,353 | 0,075  |

La courbe a la forme d'une cloche inversée de l'erreur : trop peu de régularisation, le modèle surapprend ; trop, il sous-apprend. Avec $\alpha = 100$, Ridge sauve le polynôme : de 0,392 à 0,470. Mais le modèle linéaire simple (0,482) reste un peu meilleur : sur ce jeu, les interactions n'apportent pas d'information. La régularisation ne crée pas d'information ; elle évite de se perdre dans le bruit.

> **À vous (2).** Un modèle Ridge obtient un score d'entraînement de 0,62 et un score de validation de 0,41. Faut-il augmenter ou diminuer $\alpha$ ?

## En Python

```python
import numpy as np
from sklearn.datasets import load_diabetes
from sklearn.linear_model import Ridge, RidgeCV
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler

X, y = load_diabetes(return_X_y=True)

# Le chemin de régularisation de quelques coefficients
X_std = StandardScaler().fit_transform(X)
for alpha in [1, 10, 100, 1000]:
    print(alpha, np.round(Ridge(alpha=alpha).fit(X_std, y).coef_[[2, 4, 5, 8]], 1))
# 1 [ 24.8 -30.1  16.7  32.8]
# 10 [ 24.6 -11.3   1.8  25.3]
# 100 [21.4 -2.1 -3.7 18.7]
# 1000 [9.9 1.1 0.  8.7]

# Choisir alpha par validation croisée pour le polynôme de degré 2
alphas = np.logspace(-2, 4, 25)
modele = make_pipeline(PolynomialFeatures(2, include_bias=False), StandardScaler(), RidgeCV(alphas=alphas))
modele.fit(X, y)
print(modele[-1].alpha_)                                                      # 100.0
choisi = make_pipeline(PolynomialFeatures(2, include_bias=False), StandardScaler(), Ridge(alpha=100))
print(round(cross_val_score(choisi, X, y, cv=5, scoring="r2").mean(), 3))     # 0.47
```

## À retenir

- Ridge minimise l'erreur quadratique plus $\alpha\sum w_j^2$ : la pénalité L2 rétrécit les coefficients vers 0 (l'ordonnée à l'origine n'est pas pénalisée).
- Solution exacte : $(X^\top X + \alpha I)^{-1}X^\top\vec{y}$, toujours unique pour $\alpha > 0$.
- On standardise les variables avant, sinon la pénalité dépend des unités.
- Ridge stabilise les variables colinéaires et réduit la variance, au prix d'un peu de biais.
- $\alpha$ se choisit par validation croisée sur une grille logarithmique (`RidgeCV`).

## Réponses

**Questions de rappel.**

1. Une loi normale centrée sur les coefficients.
2. Deux variables fortement corrélées ; leurs coefficients deviennent instables, grands et de signes parfois opposés, car le modèle peine à séparer leurs effets.
3. Avec 65 colonnes pour environ 350 patients par pli, le modèle surapprenait.

**À vous (1).** $\alpha = 0$ : $w = \dfrac{60}{20} = 3$ ; $\alpha = 10$ : $w = \dfrac{60}{30} = 2$ ; $\alpha = 100$ : $w = \dfrac{60}{120} = 0{,}5$. Le coefficient est rétréci vers 0 quand $\alpha$ augmente.

**À vous (2).** L'écart entre entraînement et validation signale du surapprentissage : il faut **augmenter** $\alpha$ pour régulariser davantage, puis vérifier par validation croisée.
