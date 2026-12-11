# XGBoost et LightGBM en pratique

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Dans le gradient boosting, à quoi chaque nouvel arbre est-il ajusté (cours 3) ?
2. Pourquoi faut-il un jeu de validation distinct du test pour l'arrêt précoce (semaine 15) ?
3. Qu'est-ce que la méthode de Newton ajoute à la descente de gradient (semaine 8) ?

## Objectifs du cours

- Savoir ce qu'apportent **XGBoost** et **LightGBM** par rapport au gradient boosting classique.
- Utiliser leur interface compatible avec scikit-learn, avec **arrêt précoce** sur un jeu de validation.
- Connaître les hyperparamètres essentiels et une démarche de réglage.
- Traiter des variables **catégorielles** et des **valeurs manquantes**, et lire l'importance des variables.

## Pourquoi c'est utile en IA

XGBoost (2014) et LightGBM (2016) ont transformé le gradient boosting en outil industriel : rapides sur des millions de lignes, robustes, faciles à régler. Ils sont devenus le choix par défaut pour les données tabulaires, de la détection de fraude au classement des résultats de recherche, et ont gagné une grande partie des compétitions de science des données sur ce type de données. Même à l'ère des réseaux de neurones, les études comparatives montrent qu'ils restent en général meilleurs sur des tableaux de taille petite ou moyenne. Savoir les utiliser correctement est une compétence attendue de tout praticien.

## Ce qu'ils ajoutent

Les deux bibliothèques implémentent le gradient boosting d'arbres du cours 3, avec plusieurs améliorations.

**Un pas de Newton et une régularisation explicite (XGBoost).** XGBoost minimise une perte régularisée :

$$\sum_i L(y_i, F(\vec{x}_i)) + \sum_{\text{arbres}} \left(\gamma\, T + \frac{\lambda}{2}\sum_{j=1}^{T} w_j^2\right)$$

où $T$ est le nombre de feuilles d'un arbre et $w_j$ la valeur de la feuille $j$. Il utilise le gradient $g_i$ et la dérivée seconde $h_i$ de la perte : la valeur optimale d'une feuille vaut $w_j = -\dfrac{\sum g_i}{\sum h_i + \lambda}$, un pas de Newton (semaine 8) amorti par $\lambda$. Un découpage n'est gardé que s'il réduit la perte d'au moins $\gamma$.

**Des histogrammes.** Au lieu d'essayer tous les seuils (cours 1, exercice 3), les valeurs de chaque variable sont regroupées en au plus 256 intervalles : on n'essaie plus que 255 seuils par variable, quelle que soit la taille des données. C'est ce qui rend ces bibliothèques si rapides (`tree_method="hist"` dans XGBoost ; c'est le fonctionnement par défaut de LightGBM et de `HistGradientBoosting` dans scikit-learn).

**Une croissance par feuille (LightGBM).** XGBoost fait pousser ses arbres niveau par niveau, jusqu'à `max_depth`. LightGBM développe à chaque étape **la feuille** qui réduit le plus la perte, jusqu'à `num_leaves` feuilles : les arbres sont asymétriques, plus efficaces, mais peuvent surapprendre plus vite sur de petits jeux de données.

**Les valeurs manquantes.** À chaque découpage, les exemples dont la valeur manque sont envoyés dans la branche qui réduit le plus la perte : pas besoin d'imputer.

**Les variables catégorielles.** Les deux bibliothèques peuvent découper directement sur une variable catégorielle, en regroupant ses modalités, sans encodage one-hot (colonnes de type `category` dans pandas). CatBoost, une troisième bibliothèque, s'est spécialisée dans ce cas.

**Le sous-échantillonnage et le calcul parallèle**, voire sur GPU.

## Un exemple complet : le défaut de crédit

On simule 30 000 crédits à la consommation, avec 8 variables : âge, revenu mensuel (non déclaré pour 6 % des clients), montant, durée, nombre d'incidents de paiement passés, ancienneté dans l'emploi, type de contrat (CDI, CDD, indépendant, sans emploi) et région. Le risque de défaut dépend de façon non linéaire du taux d'endettement (la mensualité divisée par le revenu), et des interactions comme « incidents passés et contrat précaire ». 18 % des crédits sont en défaut. On découpe : 6 000 crédits pour le test, puis, parmi les 24 000 restants, 4 800 pour la validation (arrêt précoce) et 19 200 pour l'entraînement. Comme la classe positive est minoritaire et que la banque veut **classer** les dossiers par risque, on mesure l'AUC (semaine 17).

| Modèle                                                       | AUC de test |
| ------------------------------------------------------------ | ----------- |
| Régression logistique (imputation, standardisation, one-hot) | 0,813       |
| Forêt aléatoire (300 arbres)                                 | 0,841       |
| `HistGradientBoostingClassifier`                             | 0,846       |
| XGBoost, arrêt précoce (122 arbres)                          | 0,847       |
| LightGBM, arrêt précoce (94 arbres)                          | 0,847       |

Les trois implémentations du boosting se valent, et battent nettement la régression logistique, qui ne capte ni le seuil d'endettement ni les interactions. La forêt est juste derrière, et environ dix fois plus lente à entraîner que LightGBM ou `HistGradientBoosting` sur ces données.

## L'arrêt précoce

On donne au modèle un grand nombre maximal d'arbres, et un jeu de validation à surveiller :

- XGBoost : `early_stopping_rounds=50` dans le constructeur, et `eval_set=[(X_val, y_val)]` dans `fit` ;
- LightGBM : `callbacks=[lgb.early_stopping(50)]` et `eval_set` dans `fit`.

L'entraînement s'arrête quand la métrique de validation ne s'est pas améliorée depuis 50 arbres, et le modèle garde le meilleur nombre d'arbres. Sans arrêt précoce, XGBoost avec 2 000 arbres atteint son meilleur AUC de validation (0,8745) après 77 arbres, puis redescend à 0,848 : il surapprend.

![À gauche, l'AUC d'entraînement et de validation de XGBoost en fonction du nombre d'arbres, en échelle logarithmique : l'AUC d'entraînement monte sans cesse vers 0,96, l'AUC de validation culmine vers 0,87 après 77 arbres, puis redescend. À droite, l'importance des variables par gain du modèle retenu : durée 29 %, incidents 19 %, montant 18 %, contrat 16 %, revenu 11 %, puis ancienneté, région et âge autour de 3 %.](images/xgb-arret-importance.svg 'L’arrêt précoce s’arrête au sommet de la courbe de validation ; l’importance par gain montre les variables qui font le plus baisser la perte.')

Deux remarques. L'AUC de **validation** (0,873 pour XGBoost) est plus élevée que l'AUC de test (0,847) : le jeu de validation a servi à choisir le nombre d'arbres, son score est optimiste. Seul le test, utilisé une fois, mesure la généralisation. Et après le réglage, on peut réentraîner le modèle sur entraînement plus validation, avec le nombre d'arbres trouvé (un peu augmenté, puisqu'il y a plus de données).

## Les hyperparamètres essentiels

| Rôle                                | XGBoost                        | LightGBM                       | Valeurs courantes               |
| ----------------------------------- | ------------------------------ | ------------------------------ | ------------------------------- |
| Taux d'apprentissage                | `learning_rate`                | `learning_rate`                | 0,01 à 0,1                      |
| Nombre d'arbres                     | `n_estimators` + arrêt précoce | idem                           | grand, arrêt précoce            |
| Taille des arbres                   | `max_depth`                    | `num_leaves` (et `max_depth`)  | 3 à 8 ; 15 à 127 feuilles       |
| Taille minimale d'une feuille       | `min_child_weight`             | `min_child_samples`            | à augmenter si surapprentissage |
| Sous-échantillonnage des lignes     | `subsample`                    | `subsample` + `subsample_freq` | 0,7 à 1                         |
| Sous-échantillonnage des colonnes   | `colsample_bytree`             | `colsample_bytree`             | 0,5 à 1                         |
| Régularisation L2 / L1 des feuilles | `reg_lambda` / `reg_alpha`     | `reg_lambda` / `reg_alpha`     | 0 à 10                          |

Une démarche simple :

1. fixer `learning_rate=0.05` (ou 0,1 pour aller vite) et un grand `n_estimators`, avec arrêt précoce ;
2. régler la taille des arbres (`max_depth` ou `num_leaves`) et `min_child_weight` / `min_child_samples`, par validation croisée ou sur le jeu de validation ;
3. ajouter du sous-échantillonnage (`subsample`, `colsample_bytree` autour de 0,8) ;
4. éventuellement baisser le taux d'apprentissage à la fin, pour gagner un peu, avec plus d'arbres.

Les gains de réglage sont souvent modestes comparés à ceux qu'apportent de **meilleures variables** et des données propres. Sur l'exemple, ajouter la variable « taux d'endettement » fait passer l'AUC de XGBoost de 0,847 à 0,850.

> **À vous (1).** Un modèle LightGBM obtient une perte d'entraînement presque nulle et une perte de validation qui remonte après 30 arbres. Citez trois réglages qui peuvent aider.

## Lire le modèle

XGBoost et LightGBM fournissent l'importance des variables, par nombre d'utilisations (`"weight"` ou `"split"`) ou par **gain** total apporté (`"gain"`, plus parlant). Pour le modèle XGBoost de l'exemple, le gain se répartit ainsi : durée 29 %, incidents 19 %, montant 18 %, contrat 16 %, revenu 11 %, puis ancienneté, région et âge, autour de 3 % chacune. La durée, le montant et le revenu sont les trois ingrédients du taux d'endettement : le modèle a reconstruit cette variable à partir de ses composantes.

Les mêmes précautions qu'au cours 2 s'appliquent : l'importance par permutation est plus fiable, et rien de tout cela n'est causal. Pour expliquer une **prédiction individuelle** (« pourquoi ce dossier est-il refusé ? »), on utilise les valeurs de Shapley (bibliothèque SHAP), que XGBoost et LightGBM calculent rapidement pour les arbres (`pred_contribs=True` dans XGBoost).

> **À vous (2).** Pourquoi l'AUC de validation de 0,873 ne doit-elle pas être annoncée comme la performance attendue du modèle ?

## En Python

```python
import lightgbm as lgb
import numpy as np
import pandas as pd
import xgboost as xgb
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split

# Simulation de 30 000 crédits
rng = np.random.default_rng(0)
n = 30000
age = rng.integers(20, 70, n)
contrat = rng.choice(["CDI", "CDD", "indépendant", "sans emploi"], n, p=[0.6, 0.2, 0.12, 0.08])
revenu = np.round(rng.lognormal(np.log(2200), 0.45, n) * np.where(contrat == "sans emploi", 0.45, 1.0))
montant = np.round(rng.lognormal(np.log(12000), 0.8, n), -2)
duree = rng.choice([12, 24, 36, 48, 60, 84], n)
incidents = rng.poisson(0.3, n)
anciennete = np.round(np.minimum(rng.exponential(6, n), age - 18), 1)
region = rng.choice([f"R{k}" for k in range(1, 9)], n)
endettement = montant / duree * 1.05 / revenu
z = (-3.2 + 6.0 * np.maximum(endettement - 0.33, 0) + 0.9 * incidents - 0.06 * np.minimum(anciennete, 10)
     + np.select([contrat == "CDD", contrat == "indépendant", contrat == "sans emploi"], [0.5, 0.4, 1.3], 0)
     + 0.02 * np.abs(age - 40) + 0.6 * (incidents > 0) * (contrat != "CDI") + 0.2 * (region == "R3"))
defaut = rng.binomial(1, 1 / (1 + np.exp(-z)))
credits = pd.DataFrame({"age": age, "revenu": revenu.astype(float), "montant": montant, "duree": duree,
                        "incidents": incidents, "anciennete": anciennete,
                        "contrat": pd.Categorical(contrat), "region": pd.Categorical(region)})
credits.loc[rng.random(n) < 0.06, "revenu"] = np.nan           # revenus non déclarés

X_tr, X_te, y_tr, y_te = train_test_split(credits, defaut, test_size=0.2, random_state=0, stratify=defaut)
X_fit, X_val, y_fit, y_val = train_test_split(X_tr, y_tr, test_size=0.2, random_state=0, stratify=y_tr)

modele_xgb = xgb.XGBClassifier(n_estimators=2000, learning_rate=0.05, max_depth=4, subsample=0.8,
                               colsample_bytree=0.8, tree_method="hist", enable_categorical=True,
                               early_stopping_rounds=50, eval_metric="auc", random_state=0)
modele_xgb.fit(X_fit, y_fit, eval_set=[(X_val, y_val)], verbose=False)
print(modele_xgb.best_iteration, round(roc_auc_score(y_te, modele_xgb.predict_proba(X_te)[:, 1]), 3))  # 122 0.847

modele_lgb = lgb.LGBMClassifier(n_estimators=2000, learning_rate=0.05, num_leaves=15, subsample=0.8,
                                subsample_freq=1, colsample_bytree=0.8, random_state=0, verbose=-1)
modele_lgb.fit(X_fit, y_fit, eval_set=[(X_val, y_val)], eval_metric="auc",
               callbacks=[lgb.early_stopping(50, verbose=False)])
print(modele_lgb.best_iteration_, round(roc_auc_score(y_te, modele_lgb.predict_proba(X_te)[:, 1]), 3))  # 94 0.847
```

Les deux bibliothèques s'installent avec `pip install xgboost lightgbm`. Elles acceptent directement les valeurs manquantes et les colonnes catégorielles de pandas.

## À retenir

- XGBoost et LightGBM sont des implémentations rapides et régularisées du gradient boosting : pas de Newton, histogrammes, valeurs manquantes et catégories gérées nativement.
- On les entraîne avec un grand nombre d'arbres et un arrêt précoce sur un jeu de validation, distinct du test.
- Réglages essentiels : taux d'apprentissage, taille des arbres, taille minimale des feuilles, sous-échantillonnage, régularisation.
- Sur données tabulaires, ils sont en général les meilleurs modèles ; de bonnes variables comptent souvent plus que le réglage.
- L'importance par gain aide à lire le modèle ; les valeurs de Shapley expliquent une prédiction individuelle.

## Réponses

**Questions de rappel.**

1. Aux pseudo-résidus, l'opposé du gradient de la perte par rapport aux prédictions actuelles (les résidus pour l'erreur quadratique).
2. Parce que l'arrêt précoce utilise ce jeu pour choisir le nombre d'arbres : son score devient optimiste. Le test doit rester intact pour mesurer la généralisation.
3. Elle utilise aussi la dérivée seconde (la courbure) : le pas est divisé par la courbure, ce qui l'adapte automatiquement à la forme de la fonction.

**À vous (1).** Réduire `num_leaves` (ou `max_depth`), augmenter `min_child_samples`, ajouter du sous-échantillonnage (`subsample`, `colsample_bytree`), augmenter `reg_lambda`, baisser le taux d'apprentissage, et de toute façon garder l'arrêt précoce, qui s'arrêtera vers 30 arbres.

**À vous (2).** Parce que le jeu de validation a servi à choisir le nombre d'arbres : le modèle retenu est, par construction, celui qui réussit le mieux sur ces données-là. Son score est biaisé vers le haut. L'AUC de test (0,847), mesurée une seule fois sur des données jamais utilisées, est l'estimation honnête.
