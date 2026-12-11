# Validation croisée et flux scikit-learn

Durée : 90 min

## Pour commencer : trois questions de rappel

1. À quoi servent respectivement les ensembles de validation et de test (cours 4) ?
2. Pourquoi faut-il ajuster un `StandardScaler` sur l'entraînement seulement (cours 4) ?
3. Comment calcule-t-on un intervalle de confiance pour une moyenne de $n$ valeurs (semaine 12) ?

## Objectifs du cours

- Comprendre la **validation croisée à $k$ plis**, et pourquoi elle est plus fiable qu'un seul ensemble de validation.
- Enchaîner préparation et modèle dans un **pipeline**, qui empêche les fuites.
- Préparer des données **mixtes** (nombres et catégories, valeurs manquantes) avec `ColumnTransformer`.
- Régler des hyperparamètres avec **`GridSearchCV`**, et organiser un flux de travail complet.

## Pourquoi c'est utile en IA

Ce cours rassemble la semaine en une méthode que vous appliquerez à chaque projet : découper, préparer, entraîner, valider, régler, puis tester une seule fois. Les outils de scikit-learn présentés ici (`Pipeline`, `ColumnTransformer`, `cross_val_score`, `GridSearchCV`) sont ceux qu'utilisent les praticiens au quotidien. Ils rendent le code plus court, mais surtout plus **sûr** : bien utilisés, ils rendent les fuites du cours 4 presque impossibles.

## La validation croisée à k plis

Un seul ensemble de validation pose deux problèmes. D'abord, il « gaspille » des données qui pourraient servir à l'entraînement. Ensuite, son score dépend du hasard du découpage : avec 114 exemples, une précision de 95 % a une marge d'erreur d'environ $\pm 4$ points (semaine 12).

La **validation croisée à $k$ plis** utilise toutes les données pour valider, tour à tour :

1. on découpe les données d'entraînement en $k$ parts égales, les **plis** (souvent $k = 5$ ou $10$) ;
2. pour chaque pli : on entraîne le modèle sur les $k - 1$ autres plis, et on le valide sur celui-ci ;
3. on obtient $k$ scores ; on rapporte leur **moyenne** et leur **écart-type**.

Chaque exemple sert une fois à valider et $k - 1$ fois à entraîner. Le coût : entraîner $k$ fois le modèle.

![Cinq lignes représentent les cinq tours de la validation croisée. Chaque ligne est une barre découpée en cinq blocs : un bloc orange, la validation, et quatre blocs bleus, l'entraînement. Le bloc orange se décale d'une position à chaque ligne, si bien que chaque bloc sert une fois à valider. À droite de chaque ligne, le score obtenu, et en bas leur moyenne. Une sixième barre grise, à part, représente l'ensemble de test, jamais utilisé pendant la validation croisée.](images/validation-croisee.svg 'Validation croisée à 5 plis : chaque pli sert une fois à valider ; le test reste à part jusqu’à la fin.')

**Exemple résolu.** Sur les tumeurs du sein, on met 20 % de côté pour le test, puis on évalue une régression logistique (avec standardisation) par validation croisée à 5 plis sur les 455 tumeurs restantes. Les cinq scores valent 0,956 ; 0,967 ; 0,989 ; 0,956 ; 0,978. Moyenne : 0,969, écart-type : 0,013. On rapporte « 96,9 % ± 1,3 % » : la dispersion montre combien le score dépend du découpage.

En classification, scikit-learn utilise par défaut des plis **stratifiés** (`StratifiedKFold`). Pour des données temporelles ou groupées, on passe `cv=TimeSeriesSplit(5)` ou `cv=GroupKFold(5)` (cours 4).

> **À vous (1).** Avec 1 000 exemples et une validation croisée à 10 plis, combien d'exemples chaque modèle voit-il à l'entraînement ? Combien de modèles entraîne-t-on ?

## Le pipeline : préparer sans fuite

La préparation des données (standardisation, remplissage des valeurs manquantes, sélection de variables) fait partie du modèle : elle doit s'apprendre sur l'entraînement **de chaque pli**, et seulement sur lui. Le faire à la main dans une boucle est fastidieux et source d'erreurs.

Un **pipeline** enchaîne des étapes de préparation et un modèle final en un seul objet, qui se comporte comme un modèle :

- `pipeline.fit(X, y)` ajuste chaque étape à son tour sur les données d'entraînement (`fit_transform` pour les préparations, `fit` pour le modèle) ;
- `pipeline.predict(X_nouveau)` applique les préparations **déjà apprises** (`transform`), puis le modèle.

Passé à `cross_val_score`, le pipeline entier est réentraîné sur chaque pli : la préparation ne voit jamais le pli de validation. C'est ce qui ramenait l'exemple des 5 000 variables de bruit de 85 % à 48 % au cours 4.

`make_pipeline(StandardScaler(), LogisticRegression())` crée un pipeline dont les étapes sont nommées automatiquement d'après leur classe, en minuscules : `standardscaler` et `logisticregression`.

## Des données mixtes : ColumnTransformer

Les données réelles mélangent des colonnes numériques, des catégories et des valeurs manquantes. Chaque type demande sa préparation :

- **les nombres** : remplir les manquants (`SimpleImputer`, par la médiane par exemple), puis standardiser ;
- **les catégories** : les transformer en colonnes de 0 et de 1, une par modalité (`OneHotEncoder`). Une variable « contrat » à trois modalités (mensuel, annuel, biennal) devient trois colonnes.

`ColumnTransformer` applique à chaque groupe de colonnes sa propre préparation, puis colle les résultats.

**Exemple : prédire la résiliation.** Un opérateur dispose, pour 600 clients, de l'ancienneté (en mois), de la facture mensuelle (avec 40 valeurs manquantes), du type de contrat et de la région, et sait qui a résilié (42 % des clients).

```python
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

# Des clients simulés
rng = np.random.default_rng(0)
n = 600
clients = pd.DataFrame({
    "anciennete": rng.integers(1, 72, n),                       # mois
    "facture": rng.normal(60, 20, n).round(2),                  # euros par mois
    "contrat": rng.choice(["mensuel", "annuel", "biennal"], n, p=[0.5, 0.3, 0.2]),
    "region": rng.choice(["nord", "sud", "est", "ouest"], n),
})
clients.loc[rng.choice(n, 40, replace=False), "facture"] = np.nan    # 40 factures manquantes
score = -0.04 * clients["anciennete"] + 0.02 * clients["facture"].fillna(60) + 1.5 * (clients["contrat"] == "mensuel") - 1
resilie = (rng.random(n) < 1 / (1 + np.exp(-score))).astype(int)

# Une préparation par type de colonne, puis le modèle
preparation = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), ["anciennete", "facture"]),
    ("cat", OneHotEncoder(handle_unknown="ignore"), ["contrat", "region"]),
])
modele = make_pipeline(preparation, LogisticRegression())
print(round(cross_val_score(modele, clients, resilie, cv=5).mean(), 3))      # 0.703

modele.fit(clients, resilie)
print(modele[:-1].get_feature_names_out())
print(np.round(modele[-1].coef_, 2))
# [[-0.9   0.49 -0.45 -0.44  0.89  0.18  0.11 -0.22 -0.07]]
```

Par validation croisée à 5 plis, ce modèle obtient 70,3 % de bonnes réponses, contre 57,7 % pour une prédiction constante (« personne ne résilie »). Les coefficients appris montrent qu'une forte ancienneté réduit le risque ($-0{,}90$) et qu'un contrat mensuel l'augmente ($+0{,}89$), alors que la région ne joue presque aucun rôle : c'est bien ainsi que les données ont été simulées.

L'option `handle_unknown="ignore"` évite une erreur si une nouvelle modalité (une région inconnue) apparaît en production.

## Régler des hyperparamètres : GridSearchCV

Pour choisir un hyperparamètre, on évalue chaque valeur candidate par validation croisée, et on garde la meilleure. `GridSearchCV` automatise cette boucle : il teste toutes les combinaisons d'une **grille**, puis réentraîne le meilleur modèle sur toutes les données d'entraînement.

**Exemple.** La régression logistique a un hyperparamètre `C`, l'inverse de la force de régularisation (semaine 16). Sur les tumeurs du sein :

| `C`                  | 0,01  | 0,1       | 1     | 10    | 100   |
| -------------------- | ----- | --------- | ----- | ----- | ----- |
| Score moyen (5 plis) | 0,947 | **0,971** | 0,969 | 0,956 | 0,952 |

Le meilleur réglage est `C = 0,1`. Une fois ce choix fait, on évalue **une seule fois** le modèle sur le test : 96,5 %. C'est ce dernier nombre qu'on rapporte comme estimation de la performance.

Dans une grille, on désigne un hyperparamètre d'une étape du pipeline par le nom de l'étape, deux tirets bas, puis le nom de l'hyperparamètre : `logisticregression__C`.

> **À vous (2).** Pourquoi le meilleur score de validation croisée (0,971) est-il légèrement optimiste ? Pourquoi le score de test (0,965) ne l'est-il pas ?

## Le flux de travail complet

1. **Découper** : mettre le test de côté (stratifié, ou dans le temps, ou par groupe).
2. **Construire un pipeline** : préparation et modèle.
3. **Comparer et régler** par validation croisée sur l'entraînement (`cross_val_score`, `GridSearchCV`).
4. **Réentraîner** le modèle retenu sur tout l'entraînement (`GridSearchCV` le fait automatiquement).
5. **Tester une seule fois** et rapporter ce score, avec son incertitude.

Pour estimer sans biais la performance de toute la procédure, réglage compris, on peut emboîter deux validations croisées (une pour régler, une pour évaluer) : c'est la **validation croisée imbriquée**, utile quand on a trop peu de données pour un test séparé.

## En Python

```python
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GridSearchCV, cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_breast_cancer(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=0, stratify=y)

modele = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
scores = cross_val_score(modele, X_tr, y_tr, cv=5)
print(np.round(scores, 3), round(scores.mean(), 3), round(scores.std(), 3))
# [0.956 0.967 0.989 0.956 0.978] 0.969 0.013

grille = {"logisticregression__C": [0.01, 0.1, 1, 10, 100]}
recherche = GridSearchCV(modele, grille, cv=5).fit(X_tr, y_tr)
print(recherche.best_params_, round(recherche.best_score_, 3))   # {'logisticregression__C': 0.1} 0.971
print(round(recherche.score(X_te, y_te), 3))                     # 0.965 : le test, une seule fois
```

## À retenir

- La validation croisée à $k$ plis entraîne $k$ modèles, valide chacun sur un pli différent, et rapporte la moyenne et l'écart-type des scores.
- Un pipeline enchaîne préparation et modèle : la préparation est réapprise sur chaque pli, sans fuite.
- `ColumnTransformer` prépare chaque type de colonne (imputation et standardisation des nombres, encodage des catégories).
- `GridSearchCV` choisit les hyperparamètres par validation croisée, puis réentraîne le meilleur modèle.
- Le flux : découper, pipeline, valider et régler, réentraîner, tester une seule fois.

## Réponses

**Questions de rappel.**

1. La validation sert à comparer des modèles et régler leurs hyperparamètres ; le test sert à estimer, une seule fois, la performance du modèle retenu.
2. Sinon la moyenne et l'écart-type utilisés contiennent de l'information sur le test : c'est une fuite.
3. $\bar{x} \pm 1{,}96\,\dfrac{s}{\sqrt{n}}$ (ou avec le quantile de Student pour un petit $n$).

**À vous (1).** Chaque modèle s'entraîne sur 9 plis, soit 900 exemples ; on entraîne 10 modèles.

**À vous (2).** Le meilleur score de validation croisée est le maximum de cinq scores estimés : on a choisi `C` précisément parce que son score était le plus haut, ce qui inclut un peu de chance. Le test n'a servi à aucun choix : son score est une estimation honnête (mais incertaine, à environ $\pm 3{,}4$ points sur 114 exemples).
