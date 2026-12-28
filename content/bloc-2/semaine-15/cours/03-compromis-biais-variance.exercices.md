## Exercice 1 — Biais et variance à la main (guidé)

En un point $x$ où la vraie valeur est $f(x) = 2$, on entraîne deux modèles sur cinq échantillons différents. Leurs prédictions sont :

- modèle A : $2{,}5 \,;\, 1{,}5 \,;\, 3{,}0 \,;\, 1{,}0 \,;\, 2{,}0$ ;
- modèle B : $2{,}9 \,;\, 3{,}1 \,;\, 3{,}0 \,;\, 2{,}8 \,;\, 3{,}2$.

1. Calculez la prédiction moyenne, le biais² et la variance (en divisant par 5) de chaque modèle.
2. L'erreur irréductible vaut 0,1. Quelle est l'erreur de prédiction attendue de chaque modèle ?
3. Lequel sous-apprend, lequel surapprend ? Proposez un remède pour chacun.

### Correction

1. A : moyenne 2,0, biais² $= 0$, variance $= \dfrac{0{,}25 + 0{,}25 + 1 + 1 + 0}{5} = 0{,}5$. B : moyenne 3,0, biais² $= (3 - 2)^2 = 1$, variance $= \dfrac{0{,}01 + 0{,}01 + 0 + 0{,}04 + 0{,}04}{5} = 0{,}02$.
2. A : $0 + 0{,}5 + 0{,}1 = 0{,}6$. B : $1 + 0{,}02 + 0{,}1 = 1{,}12$.
3. B est stable mais systématiquement faux : il sous-apprend (biais) ; il lui faut un modèle plus souple ou de meilleures variables. A est juste en moyenne mais très instable : il surapprend (variance) ; il faut plus de données, de la régularisation, ou moyenner plusieurs modèles.

## Exercice 2 — Les plus proches voisins en régression (à compléter)

Un régresseur des $k$ plus proches voisins prédit la moyenne des $y$ des $k$ points d'entraînement les plus proches.

1. Prédisez : quand $k$ augmente, le biais augmente-t-il ou diminue-t-il ? Et la variance ?
2. Complétez le code, qui estime biais² et variance pour $k = 1, 5, 15, 50$, avec 500 échantillons de 60 points de la sinusoïde bruitée ($\sigma = 0{,}3$) :

```python
import numpy as np
from sklearn.neighbors import KNeighborsRegressor

f = lambda x: np.sin(2 * np.pi * x)
grille = np.linspace(0.05, 0.95, 100).reshape(-1, 1)
for k in [1, 5, 15, 50]:
    rng = np.random.default_rng(1)
    preds = []
    for _ in range(500):
        x = rng.uniform(0, 1, 60)
        y = f(x) + rng.normal(0, 0.3, 60)
        preds.append(...)                # prédictions sur la grille d'un modèle à k voisins
    preds = np.array(preds)
    biais2 = np.mean((preds.mean(axis=0) - f(grille.ravel())) ** 2)
    variance = np.mean(preds.var(axis=0))
    print(k, round(biais2, 3), round(variance, 3))
```

3. Pour $k = 1$, la variance vaut presque exactement 0,09. Pourquoi ?

### Correction

1. Quand $k$ augmente, on moyenne plus de points, parfois éloignés : le biais **augmente** et la variance **diminue**.
2. `KNeighborsRegressor(n_neighbors=k).fit(x.reshape(-1, 1), y).predict(grille)`. On obtient biais² ≈ 0 / 0 / 0,012 / 0,425 et variance ≈ 0,091 / 0,021 / 0,013 / 0,014. L'erreur totale ($+ 0{,}09$) est minimale vers $k = 5$ (0,111). Avec $k = 50$ sur 60 points, presque tous les points votent : la prédiction est presque constante, le biais est énorme.
3. Avec un seul voisin, la prédiction est la valeur $y$ d'un seul point, qui contient tout son bruit : sa variance est celle du bruit, $\sigma^2 = 0{,}3^2 = 0{,}09$. Avec $k$ voisins, on moyenne $k$ bruits, et la variance est environ divisée par $k$.

## Exercice 3 — Moyenner des arbres (libre)

Un arbre de décision sans limite de profondeur a un biais faible et une variance élevée.

1. Estimez par simulation (300 échantillons de 60 points de la sinusoïde bruitée) le biais² et la variance d'un `DecisionTreeRegressor()`.
2. Recommencez en remplaçant l'arbre unique par la moyenne de 25 arbres, chacun entraîné sur un échantillon bootstrap des 60 points (semaine 12). Comparez.
3. Pourquoi la variance n'est-elle pas divisée par 25 ?

### Correction

```python
import numpy as np
from sklearn.tree import DecisionTreeRegressor

f = lambda x: np.sin(2 * np.pi * x)
grille = np.linspace(0.05, 0.95, 100).reshape(-1, 1)
for nom, nb_arbres in [("un arbre", 1), ("moyenne de 25 arbres", 25)]:
    rng = np.random.default_rng(1)
    preds = []
    for _ in range(300):
        x = rng.uniform(0, 1, 60)
        y = f(x) + rng.normal(0, 0.3, 60)
        p = []
        for _ in range(nb_arbres):
            i = rng.integers(0, 60, 60) if nb_arbres > 1 else np.arange(60)
            p.append(DecisionTreeRegressor().fit(x[i].reshape(-1, 1), y[i]).predict(grille))
        preds.append(np.mean(p, axis=0))
    preds = np.array(preds)
    biais2 = np.mean((preds.mean(axis=0) - f(grille.ravel())) ** 2)
    print(nom, round(biais2, 3), round(np.mean(preds.var(axis=0)), 3))
```

1. et 2. Un arbre : biais² ≈ 0, variance ≈ 0,092. Moyenne de 25 arbres : biais² ≈ 0, variance ≈ 0,047. La moyenne garde le faible biais et divise presque la variance par deux. C'est le **bagging** (semaine 19).
2. Les 25 arbres sont entraînés sur des rééchantillonnages des **mêmes** 60 points : ils se ressemblent, leurs erreurs sont corrélées. La variance d'une moyenne de variables corrélées diminue beaucoup moins que $\dfrac{1}{25}$. Les forêts aléatoires ajoutent du hasard dans la construction des arbres pour les décorréler davantage.
