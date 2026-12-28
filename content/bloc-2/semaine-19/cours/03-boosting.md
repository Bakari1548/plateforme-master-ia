# Le boosting

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Dans la descente de gradient, dans quelle direction fait-on un pas, et que règle le taux d'apprentissage (semaine 13) ?
2. Que vaut la dérivée de $\dfrac{1}{2}(y - f)^2$ par rapport à $f$ ?
3. Les forêts aléatoires réduisent-elles surtout le biais ou la variance (cours 2) ?

## Objectifs du cours

- Comprendre l'idée du **boosting** : des modèles faibles entraînés **les uns après les autres**, chacun corrigeant les erreurs des précédents.
- Connaître **AdaBoost** et surtout le **gradient boosting**, qui ajuste les résidus.
- Comprendre le rôle du **taux d'apprentissage**, du nombre d'arbres et de l'**arrêt précoce**.
- Comparer bagging et boosting.

## Pourquoi c'est utile en IA

Le gradient boosting d'arbres est, aujourd'hui encore, la méthode la plus performante sur la plupart des données tabulaires : tableaux de clients, de transactions, de capteurs, de résultats médicaux. Ses implémentations (XGBoost, LightGBM, CatBoost, que l'on pratiquera au cours 4) ont gagné une grande partie des compétitions Kaggle sur ce type de données, et elles font tourner d'innombrables systèmes de scoring, de tarification et de recommandation. Son principe est aussi une belle réutilisation de la descente de gradient de la semaine 13, appliquée non plus à des paramètres, mais à des fonctions.

## L'idée

Le bagging et les forêts entraînent des arbres **indépendants** et profonds, puis les moyennent : ils réduisent la **variance**. Le boosting fait l'inverse : il entraîne des arbres **petits** (souvent 2 à 6 niveaux, des modèles « faibles », à fort biais), **l'un après l'autre**, chaque nouvel arbre se concentrant sur ce que les précédents ont mal prédit. Il réduit surtout le **biais**.

Le modèle final est une somme :

$$F_M(\vec{x}) = F_0 + \eta\, h_1(\vec{x}) + \eta\, h_2(\vec{x}) + \dots + \eta\, h_M(\vec{x})$$

où $F_0$ est une prédiction de départ (la moyenne de la cible), chaque $h_m$ est un petit arbre, et $\eta$ est le **taux d'apprentissage**.

## AdaBoost

Historiquement, le premier algorithme de boosting efficace est **AdaBoost** (Freund et Schapire, 1995), pour la classification. Il entraîne un petit arbre, puis **augmente le poids** des exemples mal classés et diminue celui des exemples bien classés : l'arbre suivant, entraîné sur les données repondérées, se concentre sur les cas difficiles. Chaque arbre reçoit enfin un poids dans le vote, d'autant plus grand qu'il s'est peu trompé. Sur les tumeurs du sein, AdaBoost obtient 0,962 en validation croisée.

## Le gradient boosting

Le **gradient boosting** (Friedman, 1999) généralise cette idée à n'importe quelle perte dérivable. Commençons par la régression avec l'erreur quadratique.

1. On part de $F_0$, la moyenne des $y_i$.
2. On calcule les **résidus** $r_i = y_i - F_{m-1}(\vec{x}_i)$ : ce que le modèle actuel n'explique pas.
3. On entraîne un petit arbre $h_m$ à **prédire ces résidus**.
4. On met à jour : $F_m = F_{m-1} + \eta\, h_m$.
5. On recommence à l'étape 2.

Pourquoi « gradient » ? Pour la perte $L = \tfrac{1}{2}(y_i - F(\vec{x}_i))^2$, la dérivée par rapport à la prédiction vaut $-(y_i - F(\vec{x}_i)) = -r_i$ : le résidu est **l'opposé du gradient**. Ajuster un arbre aux résidus, puis faire un petit pas dans sa direction, c'est faire une **descente de gradient**, où l'on déplace les prédictions plutôt que des paramètres. Pour une autre perte (la perte logistique en classification, une perte robuste aux valeurs aberrantes), on remplace simplement les résidus par l'opposé du gradient de cette perte : on parle de **pseudo-résidus**.

**Exemple.** 300 points $y = \sin(x) + $ un bruit d'écart-type 0,3, avec des arbres de profondeur 2 et $\eta = 0{,}1$ :

| Nombre d'arbres     | 0     | 1     | 10    | 50    | 100   | 200   |
| ------------------- | ----- | ----- | ----- | ----- | ----- | ----- |
| RMSE d'entraînement | 0,755 | 0,696 | 0,394 | 0,244 | 0,224 | 0,185 |
| RMSE de test        | 0,764 | 0,707 | 0,431 | 0,338 | 0,349 | 0,374 |

L'erreur d'entraînement baisse sans fin, l'erreur de test atteint son minimum (0,335) vers **47 arbres**, puis remonte : au-delà, les arbres ajoutés apprennent le bruit. **Contrairement aux forêts, le boosting surapprend quand on ajoute trop d'arbres.**

![À gauche, les points bruités autour d'une sinusoïde, avec la prédiction du gradient boosting après 1, 10 et 100 arbres : une marche presque plate, puis un escalier qui suit grossièrement la sinusoïde, puis une courbe en escalier fine qui la suit bien. À droite, les courbes de RMSE d'entraînement et de test en fonction du nombre d'arbres : l'entraînement décroît toujours, le test passe par un minimum vers 47 arbres puis remonte.](images/boosting-etapes.svg 'Chaque arbre corrige les résidus des précédents : l’erreur d’entraînement baisse toujours, l’erreur de test passe par un minimum.')

> **À vous (1).** Le modèle actuel prédit 3 pour un exemple dont la vraie valeur est 5. Le nouvel arbre prédit exactement le résidu, et $\eta = 0{,}1$. Que devient la prédiction ? Combien d'arbres « parfaits » faudrait-il pour réduire le résidu de moitié ?

## Taux d'apprentissage et nombre d'arbres

Le taux d'apprentissage $\eta$ (`learning_rate`) et le nombre d'arbres $M$ (`n_estimators`) sont liés :

| $\eta$ | Meilleure RMSE de test | Atteinte après | RMSE de test finale  |
| ------ | ---------------------- | -------------- | -------------------- |
| 1      | 0,333                  | 5 arbres       | 0,457 (100 arbres)   |
| 0,1    | 0,335                  | 47 arbres      | 0,349 (100 arbres)   |
| 0,01   | 0,335                  | 317 arbres     | 0,347 (1 000 arbres) |

Un petit $\eta$ demande plus d'arbres mais rend l'apprentissage plus progressif, donc le choix du bon moment pour s'arrêter moins critique. Avec $\eta = 1$, le modèle surapprend en quelques arbres : 100 arbres ramènent l'erreur d'entraînement à 0,04 et dégradent fortement le test. En pratique, on fixe $\eta$ entre 0,01 et 0,1, et l'on choisit le nombre d'arbres par **arrêt précoce** : on surveille la perte sur un jeu de validation, et l'on s'arrête quand elle ne s'améliore plus depuis un certain nombre d'arbres (`n_iter_no_change`, ou `early_stopping_rounds` dans XGBoost).

Les autres hyperparamètres importants :

- la **profondeur** des arbres (`max_depth`, ou le nombre de feuilles) : elle fixe l'ordre des interactions que le modèle peut capter (profondeur 2 : interactions entre deux variables) ;
- le **sous-échantillonnage** (`subsample`) : chaque arbre n'est entraîné que sur une fraction des exemples, ce qui régularise et accélère (_stochastic gradient boosting_) ;
- la **régularisation** des feuilles, au cours 4 avec XGBoost.

## En classification

Pour la classification binaire, le modèle prédit un **score** $F(\vec{x})$, transformé en probabilité par la sigmoïde (comme la régression logistique, semaine 17), et la perte est l'entropie croisée. Les pseudo-résidus valent $y_i - \hat{p}_i$ : l'écart entre la classe et la probabilité prédite.

**Exemple.** Sur les tumeurs du sein :

| Modèle                           | Validation croisée | Test  |
| -------------------------------- | ------------------ | ----- |
| Forêt aléatoire (200 arbres)     | 0,958              | 0,958 |
| AdaBoost (200 arbres)            | 0,962              | 0,979 |
| `GradientBoostingClassifier`     | 0,951              | 0,972 |
| `HistGradientBoostingClassifier` | 0,960              | 0,979 |

Tous ces modèles sont excellents sur ce petit jeu de données ; les écarts ne sont pas significatifs. L'avantage du boosting apparaît surtout sur de grands tableaux, avec des interactions complexes (cours 4 et TP).

`HistGradientBoostingClassifier` est la version moderne de scikit-learn, inspirée de LightGBM : elle regroupe les valeurs en histogrammes, ce qui la rend beaucoup plus rapide sur de gros volumes, et elle gère directement les valeurs manquantes.

## Bagging ou boosting ?

|                     | Bagging et forêts        | Boosting                               |
| ------------------- | ------------------------ | -------------------------------------- |
| Arbres              | profonds, forte variance | petits, fort biais                     |
| Entraînement        | indépendant, parallèle   | séquentiel                             |
| Réduit surtout      | la variance              | le biais                               |
| Trop d'arbres       | sans danger              | surapprentissage                       |
| Réglage             | peu sensible             | plus délicat (taux, profondeur, arrêt) |
| Performance typique | très bonne               | souvent la meilleure                   |

On commence souvent par une forêt, robuste et sans réglage, puis l'on passe au boosting quand on veut gagner les derniers points.

> **À vous (2).** Pourquoi les arbres du boosting sont-ils petits, alors que ceux d'une forêt sont profonds ?

## En Python

```python
import numpy as np
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeRegressor

rng = np.random.default_rng(0)
x = np.sort(rng.uniform(0, 6, 300))
y = np.sin(x) + 0.3 * rng.normal(size=300)
X_tr, X_te, y_tr, y_te = train_test_split(x.reshape(-1, 1), y, test_size=0.3, random_state=0)

# Le gradient boosting à la main : chaque arbre prédit les résidus
F_tr, F_te, eta = np.full(len(y_tr), y_tr.mean()), np.full(len(y_te), y_tr.mean()), 0.1
for m in range(50):
    arbre = DecisionTreeRegressor(max_depth=2).fit(X_tr, y_tr - F_tr)
    F_tr += eta * arbre.predict(X_tr)
    F_te += eta * arbre.predict(X_te)
print(round(np.sqrt(np.mean((y_te - F_te) ** 2)), 3))                     # 0.338

# La version de scikit-learn, et l'erreur de test après chaque arbre
gb = GradientBoostingRegressor(learning_rate=0.1, n_estimators=200, max_depth=2, random_state=0).fit(X_tr, y_tr)
erreurs = [np.sqrt(np.mean((y_te - p) ** 2)) for p in gb.staged_predict(X_te)]
print(int(np.argmin(erreurs)) + 1, round(min(erreurs), 3))               # 47 0.335
```

## À retenir

- Le boosting entraîne de petits arbres l'un après l'autre ; chacun corrige les erreurs des précédents. Il réduit surtout le biais.
- Le gradient boosting ajuste chaque arbre aux pseudo-résidus, l'opposé du gradient de la perte : c'est une descente de gradient sur les prédictions.
- Le taux d'apprentissage et le nombre d'arbres vont ensemble : petit taux, plus d'arbres. On choisit le nombre d'arbres par arrêt précoce.
- Contrairement aux forêts, le boosting surapprend avec trop d'arbres. Bien réglé, il est souvent le meilleur modèle sur données tabulaires.

## Réponses

**Questions de rappel.**

1. Dans la direction opposée au gradient, celle de la plus forte baisse de la fonction ; le taux d'apprentissage règle la taille du pas.
2. $-(y - f)$.
3. La variance : elles moyennent des arbres profonds, de faible biais mais de forte variance.

**À vous (1).** Le résidu vaut 2 ; la prédiction devient $3 + 0{,}1 \times 2 = 3{,}2$, et le résidu $1{,}8 = 0{,}9 \times 2$. Chaque arbre parfait multiplie le résidu par 0,9 : il en faut $n$ tel que $0{,}9^n \leq 0{,}5$, soit $n = 7$ ($0{,}9^7 \approx 0{,}48$). En réalité, les arbres ne prédisent pas parfaitement les résidus, et l'on n'en a pas besoin : la lenteur voulue est ce qui protège du surapprentissage.

**À vous (2).** Une forêt moyenne des arbres indépendants : chacun doit être de faible biais (profond), la moyenne se chargeant de réduire la variance. Le boosting additionne des arbres qui se corrigent : le biais diminue au fil des arbres, chaque arbre peut donc rester simple. Des arbres profonds en boosting apprendraient le bruit dès les premières étapes.
