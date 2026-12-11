## Exercice 1 — Bootstrap et vote (guidé)

1. Avec $n$ exemples, quelle est la probabilité qu'un exemple donné ne figure pas dans un échantillon bootstrap ? Calculez-la pour $n = 5$, $n = 100$ et $n = 10\,000$.
2. Cinq classifieurs **indépendants** ont chacun 70 % d'exactitude. Quelle est l'exactitude de leur vote majoritaire ? Et avec 25 classifieurs ?
3. Pourquoi ce calcul est-il trop optimiste pour une vraie forêt ?

### Correction

1. À chaque tirage, l'exemple a une probabilité $1 - \tfrac{1}{n}$ de ne pas être choisi, et il y a $n$ tirages indépendants : $\left(1 - \tfrac{1}{n}\right)^n$. Pour $n = 5$ : $0{,}8^5 \approx 0{,}328$ ; pour $n = 100$ : 0,366 ; pour $n = 10\,000$ : 0,368, très proche de $e^{-1}$. Environ 37 % des exemples sont hors sac pour chaque arbre.
2. Le vote est juste si au moins 3 classifieurs sur 5 ont raison : $\sum_{k=3}^{5} \binom{5}{k} 0{,}7^k\, 0{,}3^{5-k} = 0{,}309 + 0{,}360 + 0{,}168 \approx 0{,}837$. Avec 25 classifieurs (au moins 13 justes), on obtient environ 0,983.
3. Les arbres d'une forêt apprennent sur les mêmes données : leurs erreurs sont corrélées (ils se trompent souvent sur les mêmes exemples difficiles). Le gain du vote est réel mais bien plus modeste : sur les tumeurs, des arbres à 91,8 % donnent une forêt à 95,8 %, pas à 100 %.

## Exercice 2 — Régler une forêt avec l'erreur hors sac (à compléter)

1. Complétez le code pour mesurer l'exactitude hors sac et de test selon `max_features` :

```python
from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split

donnees = load_breast_cancer()
X, y = donnees.data, 1 - donnees.target
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)

for m in [1, "sqrt", 0.5, None]:
    foret = RandomForestClassifier(n_estimators=200, max_features=m, oob_score=..., random_state=0)
    foret.fit(X_tr, y_tr)
    print(m, round(foret.oob_score_, 3), round(foret.score(X_te, y_te), 3))
```

2. À quoi correspond `max_features=None` ? Que constatez-vous sur l'erreur hors sac ?
3. Pourquoi peut-on utiliser l'erreur hors sac pour choisir `max_features`, sans validation croisée ni toucher au test ?

### Correction

1. `oob_score=True`.

| `max_features`      | 1     | `"sqrt"` (5) | 0,5 (15) | `None` (30) |
| ------------------- | ----- | ------------ | -------- | ----------- |
| Exactitude hors sac | 0,960 | 0,958        | 0,953    | 0,941       |
| Exactitude de test  | 0,958 | 0,958        | 0,965    | 0,965       |

2. Avec toutes les variables à chaque nœud, la forêt devient un simple bagging. L'erreur hors sac est la plus mauvaise (0,941) : les arbres, qui choisissent presque tous les mêmes variables, sont trop corrélés. Les petites valeurs de $m$ décorrèlent les arbres. Sur le test, les écarts (une ou deux tumeurs sur 143) ne sont pas significatifs.
3. Chaque exemple n'est évalué que par les arbres qui ne l'ont pas vu à l'entraînement : c'est une estimation honnête de la généralisation, comme une validation croisée, mais obtenue gratuitement pendant l'entraînement.

## Exercice 3 — Un bagging à la main (libre)

1. Sur les données simulées de l'exercice 2 du cours 1 ($y = \sin(x) + $ bruit), entraînez 100 arbres de régression **sans limite de profondeur**, chacun sur un échantillon bootstrap de l'entraînement (`rng = np.random.default_rng(1)`, `rng.integers(0, n, n)`).
2. Calculez la RMSE de test de la moyenne des $B$ premiers arbres, pour $B = 1$, 10 et 100, ainsi que la RMSE moyenne des arbres pris un par un.
3. Le bagging a-t-il atteint la RMSE de l'arbre de profondeur 3 (0,353) ? Expliquez avec le compromis biais-variance.

### Correction

```python
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeRegressor

rng = np.random.default_rng(0)
x = np.sort(rng.uniform(0, 6, 300))
y = np.sin(x) + 0.3 * rng.normal(size=300)
X_tr, X_te, y_tr, y_te = train_test_split(x.reshape(-1, 1), y, test_size=0.3, random_state=0)

rng = np.random.default_rng(1)
predictions = []
for _ in range(100):
    idx = rng.integers(0, len(y_tr), len(y_tr))
    predictions.append(DecisionTreeRegressor().fit(X_tr[idx], y_tr[idx]).predict(X_te))
predictions = np.array(predictions)

rmse = lambda p: np.sqrt(np.mean((p - y_te) ** 2))
for B in [1, 10, 100]:
    print(B, round(rmse(predictions[:B].mean(axis=0)), 3))           # 0.483, 0.409, 0.401
print(round(np.mean([rmse(p) for p in predictions]), 3))             # 0.452
```

2. Un arbre seul : 0,483 ; la moyenne de 10 arbres : 0,409 ; de 100 arbres : 0,401. Les arbres pris un par un ont une RMSE moyenne de 0,452. Le gain se fait surtout entre 1 et 10 arbres.
3. Non : 0,401 contre 0,353. Le bagging réduit la variance, mais chaque arbre sans limite apprend aussi le bruit de son échantillon, et les arbres restent corrélés, puisqu'ils partagent environ 63 % de leurs exemples. Sur un problème à une seule variable, la forêt ne peut pas décorréler les arbres en tirant des variables. Limiter un peu la taille des arbres améliore nettement le résultat : avec `min_samples_leaf=5`, le même bagging descend à 0,344, et à 0,330 avec `min_samples_leaf=10`, mieux que le meilleur arbre seul. Ensembles et réglage de complexité se complètent.
