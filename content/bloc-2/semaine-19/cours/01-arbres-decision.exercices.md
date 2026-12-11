## Exercice 1 — Construire un arbre à la main (guidé)

Une banque dispose de huit anciens crédits :

| Client              | 1   | 2   | 3   | 4   | 5   | 6   | 7   | 8   |
| ------------------- | --- | --- | --- | --- | --- | --- | --- | --- |
| Revenu mensuel (k€) | 1,2 | 1,5 | 1,8 | 2,0 | 2,2 | 2,5 | 3,0 | 3,5 |
| CDI                 | non | oui | non | oui | non | oui | oui | non |
| Défaut              | oui | oui | oui | non | oui | non | non | non |

1. Calculez l'indice de Gini de la racine.
2. Calculez le gain de deux questions candidates : « revenu ≤ 1,9 ? » et « CDI ? ». Laquelle choisit l'arbre ?
3. Un seul des deux groupes obtenus est impur. Proposez la question suivante pour ce groupe et calculez son gain.
4. Écrivez l'arbre final de profondeur 2 sous forme de règles.

### Correction

1. 4 défauts sur 8 : $G = 2 \times 0{,}5 \times 0{,}5 = 0{,}5$.
2. « Revenu ≤ 1,9 » : à gauche, les clients 1, 2, 3, tous en défaut ($G = 0$) ; à droite, les clients 4 à 8, dont un seul défaut ($G = 2 \times 0{,}2 \times 0{,}8 = 0{,}32$). Moyenne pondérée : $\tfrac{3}{8} \times 0 + \tfrac{5}{8} \times 0{,}32 = 0{,}2$, gain $0{,}5 - 0{,}2 = 0{,}3$. « CDI » : les CDI (2, 4, 6, 7) comptent un défaut sur 4 ($G = 0{,}375$), les autres (1, 3, 5, 8) trois sur 4 ($G = 0{,}375$). Gain : $0{,}5 - 0{,}375 = 0{,}125$. L'arbre choisit le revenu.
3. Le groupe de droite (clients 4 à 8) : « CDI ? » donne les clients 4, 6, 7 (aucun défaut, $G = 0$) et les clients 5, 8 (un défaut sur 2, $G = 0{,}5$). Moyenne pondérée : $\tfrac{2}{5} \times 0{,}5 = 0{,}2$, gain $0{,}32 - 0{,}2 = 0{,}12$. (« Revenu ≤ 2,35 » donne le même gain.)
4. Si revenu ≤ 1,9 k€ : défaut. Sinon, si CDI : pas de défaut. Sinon : feuille mixte (clients 5 et 8), où il faut trancher, par exemple en prédisant la classe la plus fréquente à la racine ou en donnant une probabilité de défaut de 0,5.

## Exercice 2 — Un arbre de régression en escalier (à compléter)

On reprend des données simulées : $y = \sin(x) + $ un bruit d'écart-type 0,3, pour 300 valeurs de $x$ entre 0 et 6.

1. Complétez le code pour mesurer la RMSE d'entraînement et de test selon la profondeur :

```python
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeRegressor

rng = np.random.default_rng(0)
x = np.sort(rng.uniform(0, 6, 300))
y = np.sin(x) + 0.3 * rng.normal(size=300)
X_tr, X_te, y_tr, y_te = train_test_split(x.reshape(-1, 1), y, test_size=0.3, random_state=0)

for profondeur in [1, 2, 3, 5, None]:
    arbre = DecisionTreeRegressor(max_depth=..., random_state=0).fit(X_tr, y_tr)
    rmse_tr = np.sqrt(np.mean((arbre.predict(X_tr) - y_tr) ** 2))
    rmse_te = np.sqrt(np.mean((arbre.predict(X_te) - y_te) ** 2))
    print(profondeur, round(rmse_tr, 3), round(rmse_te, 3), arbre.get_n_leaves())
```

2. Quelle profondeur donne la meilleure RMSE de test ? Comparez-la à l'écart-type du bruit.
3. Que vaut la RMSE d'entraînement de l'arbre sans limite ? Combien a-t-il de feuilles ? Expliquez.

### Correction

1. `max_depth=profondeur`.

| Profondeur          | 1     | 2     | 3     | 5     | illimitée |
| ------------------- | ----- | ----- | ----- | ----- | --------- |
| RMSE d'entraînement | 0,377 | 0,338 | 0,284 | 0,240 | 0,000     |
| RMSE de test        | 0,437 | 0,405 | 0,353 | 0,371 | 0,465     |
| Feuilles            | 2     | 4     | 8     | 31    | 210       |

2. La profondeur 3 (0,353), proche de l'erreur irréductible 0,3. Avec 8 marches, l'escalier approche bien la sinusoïde.
3. 0 : l'arbre a 210 feuilles pour 210 exemples d'entraînement, une par point. Il recopie chaque valeur, bruit compris, et sa RMSE de test (0,465) est la pire du tableau.

## Exercice 3 — Chercher le meilleur seuil (libre)

1. Écrivez une fonction `gini(y)` pour des étiquettes 0/1, puis une fonction `meilleur_seuil(x, y)` qui, pour une variable `x`, essaie tous les seuils situés au milieu de deux valeurs consécutives distinctes, et renvoie le meilleur gain et le seuil correspondant.
2. Appliquez-la à chacune des 30 variables des tumeurs du sein (entraînement du cours). Quelles sont les trois meilleures variables ? Retrouvez-vous la racine de l'arbre du cours ?
3. Combien de seuils votre fonction essaie-t-elle pour une variable, et quel est le coût total pour choisir une seule question ? Comment les bibliothèques modernes (cours 4) réduisent-elles ce coût ?

### Correction

```python
import numpy as np

def gini(y):
    if len(y) == 0:
        return 0.0
    p = y.mean()
    return 2 * p * (1 - p)

def meilleur_seuil(x, y):
    ordre = np.argsort(x)
    xs, ys = x[ordre], y[ordre]
    n, g0, meilleur = len(y), gini(y), (0.0, None)
    for i in range(1, n):
        if xs[i] == xs[i - 1]:
            continue
        gain = g0 - (i / n * gini(ys[:i]) + (n - i) / n * gini(ys[i:]))
        if gain > meilleur[0]:
            meilleur = (gain, (xs[i] + xs[i - 1]) / 2)
    return meilleur
```

2. Les trois meilleures : concavités moyennes (gain 0,330, seuil 0,0489), périmètre maximal (0,325, seuil 112,8) et rayon maximal (0,321, seuil 16,795). On retrouve exactement la racine du cours. Les trois gains sont très proches : c'est pourquoi un léger changement des données peut changer la racine, et tout l'arbre en dessous.
3. Jusqu'à $n - 1$ seuils par variable, soit environ $d \times n$ seuils pour une question (ici $30 \times 425$), chacun demandant de recalculer deux indices de Gini. En triant une fois et en mettant à jour les comptes de manière incrémentale, on obtient un coût de l'ordre de $d \times n \log n$. Les bibliothèques modernes (`HistGradientBoosting`, LightGBM, XGBoost) regroupent les valeurs de chaque variable en, au plus, 256 intervalles (des **histogrammes**) : elles n'essaient plus que 255 seuils par variable, quel que soit $n$.
