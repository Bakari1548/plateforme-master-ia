## Exercice 1 — Série mélangée : le bon découpage

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et des rappels du bloc 1.

Pour chaque projet, proposez un découpage entraînement / test adapté, et justifiez.

1. Prédire la consommation électrique d'une ville heure par heure, avec trois ans d'historique.
2. Détecter une maladie de peau sur des photos ; chaque patient a fourni entre 1 et 30 photos.
3. Classer des avis clients en positif ou négatif ; 8 % seulement des avis sont négatifs.
4. Prédire le prix de logements vendus, sans dimension temporelle marquée, avec 50 000 ventes.

### Correction

1. Un découpage **dans le temps** : par exemple les deux premières années pour l'entraînement, et la dernière pour le test (`TimeSeriesSplit` pour la validation croisée). Un découpage au hasard ferait prédire une heure à partir de ses voisines.
2. Un découpage **par patient** (`GroupShuffleSplit`, `GroupKFold`) : sinon le modèle pourrait reconnaître la peau d'un patient plutôt que la maladie.
3. Un découpage **stratifié** (`stratify=y`), pour garder 8 % d'avis négatifs dans chaque ensemble.
4. Un découpage au hasard suffit ; avec 50 000 ventes, même un test de 10 % (5 000 ventes) donne une estimation précise.

## Exercice 2 — Série mélangée : biais ou variance ?

Un modèle obtient, par validation croisée, une erreur d'entraînement de 2,1 et une erreur de validation de 2,3. L'erreur irréductible est estimée à 0,5.

1. Le modèle souffre-t-il surtout de biais ou de variance ?
2. Un collègue propose de doubler la quantité de données. Est-ce une bonne idée ?
3. Que proposeriez-vous ?
4. D'après la semaine 10, par combien la variance d'un modèle est-elle approximativement divisée quand on multiplie par 4 la taille de l'échantillon, si elle se comporte comme celle d'une moyenne ?

### Correction

1. Les deux erreurs sont proches (faible variance) mais très au-dessus de l'erreur irréductible : le **biais** domine. C'est du sous-apprentissage.
2. Non : plus de données réduit la variance, déjà faible, et ne change pas le biais.
3. Un modèle plus souple, de meilleures variables (interactions, transformations), ou moins de régularisation.
4. Par 4 : la variance d'une moyenne vaut $\dfrac{\sigma^2}{n}$.

## Exercice 3 — Série mélangée : où se cache la fuite ?

Voici un script :

```python
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.preprocessing import StandardScaler

X, y = load_breast_cancer(return_X_y=True)
X_std = StandardScaler().fit_transform(X)
print(cross_val_score(LogisticRegression(max_iter=1000), X_std, y, cv=5).mean())
```

1. Où se trouve la fuite ?
2. Réécrivez-le sans fuite.
3. Ici, les deux versions donnent des scores très proches. Pourquoi la fuite est-elle quand même à éviter ?

### Correction

1. Le `StandardScaler` est ajusté sur toutes les données avant la validation croisée : chaque pli de validation a contribué à la moyenne et à l'écart-type utilisés.
2. `cross_val_score(make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)), X, y, cv=5)`, avec `from sklearn.pipeline import make_pipeline`.
3. Une moyenne et un écart-type sur 569 exemples changent peu quand on retire un pli : l'effet est faible. Mais la même erreur avec une sélection de variables, un rééquilibrage des classes ou un remplissage plus complexe peut gonfler fortement le score (cours 4). Prendre l'habitude du pipeline protège dans tous les cas.

## Exercice 4 — Série mélangée : l'incertitude d'un score de test

Un modèle obtient 88 % de bonnes réponses sur un test de 250 exemples ; un autre, 85 % sur le même test.

1. Calculez l'intervalle de confiance à 95 % de la première précision (semaine 12).
2. Peut-on affirmer que le premier modèle est meilleur ?
3. Pourquoi une comparaison appariée (sur les mêmes exemples, par bootstrap apparié par exemple) serait-elle plus adaptée ?

### Correction

1. $\text{ES} = \sqrt{\dfrac{0{,}88 \times 0{,}12}{250}} \approx 0{,}0206$ ; intervalle $0{,}88 \pm 0{,}040$, soit environ $[84 \,\% \,;\, 92 \,\%]$.
2. Non : 85 % est dans l'intervalle, et les deux intervalles se chevauchent largement.
3. Les deux modèles se trompent souvent sur les mêmes exemples difficiles ; une comparaison appariée tient compte de cette corrélation et ne regarde que les exemples où ils diffèrent. Elle est plus précise qu'une comparaison de deux intervalles séparés (semaine 12, cours 4).
