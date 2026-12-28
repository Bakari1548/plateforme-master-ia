# Descente de gradient et taux d'apprentissage

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Dans quelle direction le gradient d'une fonction pointe-t-il (semaine 7) ?
2. Quelle est la règle de mise à jour de la descente de gradient vue à la semaine 8 ?
3. Que vaut le gradient de $L(w) = \dfrac{1}{n}\|Xw - y\|^2$ (semaine 8) ?

## Objectifs du cours

- Appliquer la **descente de gradient** à la main et en Python.
- Comprendre le rôle du **taux d'apprentissage** : trop petit, trop grand, juste bien.
- Relier le taux maximal à la **courbure** de la fonction, et expliquer le **zigzag** dans une vallée allongée.
- Comprendre pourquoi il faut **standardiser** les variables avant d'entraîner un modèle.

## Pourquoi c'est utile en IA

La descente de gradient est l'algorithme qui entraîne presque tous les modèles modernes, des régressions aux réseaux de neurones de plusieurs milliards de paramètres. Son réglage le plus important est le **taux d'apprentissage** : c'est l'hyperparamètre qu'on ajuste en premier quand un entraînement échoue. Une perte qui explose, qui oscille ou qui stagne a presque toujours la même cause : un taux mal choisi, ou des variables à des échelles très différentes. Ce cours vous donne les moyens de diagnostiquer ces trois situations.

## L'algorithme

On cherche le minimum d'une fonction $f(w)$. Le gradient $\nabla f(w)$ indique la direction de plus forte montée ; on fait donc un petit pas dans la direction opposée :

$$
w_{t+1} = w_t - \eta\, \nabla f(w_t)
$$

Le nombre $\eta > 0$ (la lettre grecque « êta ») est le **taux d'apprentissage**, ou **pas**. On répète jusqu'à ce que le gradient soit presque nul, ou qu'un nombre d'étapes maximal soit atteint.

**Exemple résolu.** Pour $f(w) = w^2$, le gradient vaut $2w$. Avec $\eta = 0{,}1$ et $w_0 = 5$ :

- $w_1 = 5 - 0{,}1 \times 10 = 4$ ;
- $w_2 = 4 - 0{,}1 \times 8 = 3{,}2$ ;
- à chaque étape, $w_{t+1} = (1 - 2\eta)\,w_t = 0{,}8\,w_t$.

Après 20 étapes, $w_{20} = 5 \times 0{,}8^{20} \approx 0{,}058$ : on approche du minimum $w = 0$ de façon géométrique.

> **À vous (1).** Calculez $w_1$ et $w_2$ pour $f(w) = w^2$, avec $w_0 = 5$ et $\eta = 0{,}25$.

## Le taux d'apprentissage : trois régimes

Toujours pour $f(w) = w^2$, on a $w_{t+1} = (1 - 2\eta)\,w_t$. Tout dépend du facteur $1 - 2\eta$ :

| $\eta$ | Facteur $1 - 2\eta$ | Après 20 étapes depuis $w_0 = 5$ | Régime                    |
| ------ | ------------------- | -------------------------------- | ------------------------- |
| 0,01   | 0,98                | 3,34                             | trop petit : lent         |
| 0,1    | 0,8                 | 0,058                            | bon                       |
| 0,5    | 0                   | 0 (en une étape)                 | idéal pour cette fonction |
| 0,9    | $-0{,}8$            | 0,058 (en oscillant)             | oscille mais converge     |
| 1,0    | $-1$                | 5 (rebondit entre 5 et $-5$)     | limite                    |
| 1,1    | $-1{,}2$            | 192                              | diverge                   |

- **Trop petit** : la convergence est très lente ; on gaspille du calcul.
- **Trop grand** : on saute par-dessus le minimum, de plus en plus loin. La perte **explose**.
- **Bien choisi** : la perte diminue vite et régulièrement.

![À gauche, la parabole w² avec trois suites de points de descente : avec η = 0,01, partie de w = −5, de petits pas serrés qui avancent à peine ; avec η = 0,1, partie de w = 5, des pas réguliers qui approchent de 0 ; avec η = 1,1, partie de w = 2, des sauts de part et d'autre du creux qui s'éloignent de plus en plus. À droite, la perte en fonction du nombre d'étapes, en échelle logarithmique, pour ces trois taux et un départ en w = 5 : une droite lentement descendante, une droite rapidement descendante, et une droite qui monte.](images/taux-apprentissage.svg 'Trois taux d’apprentissage sur la même fonction : trop petit, la perte baisse à peine ; bien choisi, elle chute ; trop grand, elle explose.')

**La règle générale.** Pour une fonction dont la courbure maximale vaut $L$ (la plus grande dérivée seconde, ou la plus grande valeur propre de la hessienne), la descente converge si $\eta < \dfrac{2}{L}$. Pour $w^2$, $L = 2$ et la limite est $\eta < 1$. Plus la fonction est « pointue », plus le pas doit être petit.

## La vallée allongée et le zigzag

Prenons maintenant $f(x, y) = x^2 + 10y^2$. Ses lignes de niveau sont des ellipses très allongées (semaine 7). La courbure vaut 2 dans la direction $x$, et 20 dans la direction $y$.

- Le pas doit respecter la direction la plus pointue : $\eta < \dfrac{2}{20} = 0{,}1$.
- Mais avec un si petit pas, on avance lentement dans la direction $x$, très plate.
- Dans la direction $y$, avec un pas proche de la limite, on rebondit d'un bord à l'autre de la vallée : c'est le **zigzag** que vous avez vu à la semaine 8.

Depuis $(10, 1)$, le nombre d'étapes pour arriver à moins de $10^{-3}$ du minimum vaut 226 avec $\eta = 0{,}02$, 88 avec $\eta = 0{,}05$ et 47 avec $\eta = 0{,}09$ ; avec $\eta = 0{,}11$, la descente diverge.

Le rapport entre la plus grande et la plus petite courbure s'appelle le **conditionnement** ; ici, il vaut 10. Plus il est grand, plus la descente de gradient est lente. Le cours 4 présente des méthodes qui corrigent ce défaut.

## Standardiser les variables

Le conditionnement a une conséquence très concrète. On veut prédire le prix d'un logement (en milliers d'euros) à partir de sa surface, entre 20 et 200 m², par $\hat{y} = w_1 x + w_0$, avec 200 exemples.

- La perte est très pointue dans la direction de $w_1$ (multiplié par des surfaces de l'ordre de 100) et très plate dans celle de $w_0$ (multiplié par 1). La courbure maximale vaut environ 33 000 : le pas doit rester sous $6 \times 10^{-5}$.
- Avec $\eta = 5 \times 10^{-5}$, après **10 000** étapes, on obtient $w_0 \approx 8{,}5$ au lieu de la vraie valeur 52,3 : l'ordonnée à l'origine n'a presque pas bougé.

Si l'on **standardise** la surface ($z = \dfrac{x - \bar{x}}{s}$, de moyenne 0 et d'écart-type 1), les deux directions ont la même courbure. On peut prendre $\eta = 0{,}1$, et la descente atteint la solution exacte, à 1 % près, en **23** étapes.

C'est pourquoi on standardise presque toujours les variables avant d'entraîner un modèle par descente de gradient (`StandardScaler` dans scikit-learn) : sans cela, la variable de plus grande échelle impose un pas minuscule à toutes les autres.

> **À vous (2).** Une variable est un revenu annuel en euros (de l'ordre de 30 000), une autre un âge (de l'ordre de 40). Sans standardisation, laquelle impose sa courbure ? Que faire ?

## Quand s'arrêter, et comment diagnostiquer

On arrête la descente quand la norme du gradient passe sous un seuil, quand la perte ne baisse presque plus, ou après un nombre d'étapes fixé. Pour diagnostiquer un entraînement, on trace la **courbe de perte** en fonction des étapes :

- elle **explose** ou devient `nan` : taux trop grand ;
- elle **oscille** fortement : taux un peu trop grand ;
- elle **baisse très lentement** : taux trop petit, ou variables mal mises à l'échelle.

La recette pratique : essayer des taux espacés d'un facteur 10 ($10^{-4}$, $10^{-3}$, $10^{-2}$, $10^{-1}$), garder le plus grand qui donne une perte stable, puis affiner.

## En Python

```python
import numpy as np

rng = np.random.default_rng(0)
surface = rng.uniform(20, 200, 200)                 # m²
prix = 3 * surface + 50 + rng.normal(0, 30, 200)    # milliers d'euros

def descente(X, y, eta, etapes):
    w = np.zeros(X.shape[1])
    for _ in range(etapes):
        w -= eta * 2 / len(y) * X.T @ (X @ w - y)
    return w, np.mean((X @ w - y) ** 2)

X = np.c_[surface, np.ones(200)]
print(np.round(np.linalg.lstsq(X, prix, rcond=None)[0], 2))   # [ 2.96 52.26] : la solution exacte
w, perte = descente(X, prix, eta=5e-5, etapes=10_000)
print(np.round(w, 2), round(perte))                           # [3.27 8.48] 1276 : loin du compte

z = (surface - surface.mean()) / surface.std()
Z = np.c_[z, np.ones(200)]
w, perte = descente(Z, prix, eta=0.1, etapes=100)
print(np.round(w, 2), round(perte, 1))                        # [160.44 398.72] 937.9
# On revient aux unités d'origine : la même droite que la solution exacte
print(round(w[0] / surface.std(), 2), round(w[1] - w[0] * surface.mean() / surface.std(), 2))   # 2.96 52.26
```

## À retenir

- Descente de gradient : $w_{t+1} = w_t - \eta\,\nabla f(w_t)$.
- Taux trop petit : lent ; trop grand : oscillations puis divergence. Il faut $\eta < \dfrac{2}{L}$, où $L$ est la courbure maximale.
- Dans une vallée allongée (mauvais conditionnement), la descente zigzague et avance lentement.
- Standardiser les variables égalise les courbures : la descente devient beaucoup plus rapide.
- On diagnostique un entraînement en traçant la courbe de perte.

## Réponses

**Questions de rappel.**

1. Dans la direction de plus forte croissance de la fonction.
2. $w \leftarrow w - \eta\,\nabla f(w)$.
3. $\nabla L(w) = \dfrac{2}{n}X^\top(Xw - y)$.

**À vous (1).** Le facteur vaut $1 - 2 \times 0{,}25 = 0{,}5$ : $w_1 = 2{,}5$ et $w_2 = 1{,}25$.

**À vous (2).** Le revenu : ses valeurs, environ 1 000 fois plus grandes, rendent la perte des millions de fois plus pointue dans sa direction, et imposent un pas minuscule. Il faut standardiser les deux variables.
