# Préparer les données : encodage, variables et pipelines

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Que fait `ColumnTransformer`, et pourquoi le placer dans un pipeline (semaine 15) ?
2. Pourquoi ne faut-il jamais calculer une statistique de préparation (une moyenne, un écart-type) sur toutes les données avant de les découper (semaine 15) ?
3. Que mesure l'erreur absolue moyenne (MAE), et dans quelle unité s'exprime-t-elle (semaine 16) ?

## Objectifs du cours

- Choisir un **encodage** pour une variable catégorielle : one-hot, ordinal, encodage par la cible, ou catégories natives.
- Traiter les **valeurs manquantes** en se demandant pourquoi elles manquent.
- **Construire des variables** utiles : logarithmes, cible transformée, variables cycliques.
- Tout assembler dans un **pipeline** sans fuite, et mesurer ce que chaque choix rapporte.

## Pourquoi c'est utile en IA

Dans un projet réel, la préparation des données prend plus de temps que le choix du modèle, et pèse souvent davantage sur le résultat. Un bon encodage des catégories, une transformation bien choisie ou une variable construite avec bon sens peuvent rapporter plus qu'un modèle plus puissant. Mais c'est aussi là que se cachent les fuites les plus sournoises. En semaine 15, on a vu les bases : `Pipeline`, `ColumnTransformer`, `OneHotEncoder`, `SimpleImputer`. Ce cours va plus loin, sur un exemple complet, en mesurant chaque étape.

## Les données : des annonces de location

On simule 3 000 annonces de location d'appartements dans une ville côtière découpée en 40 quartiers (notés Q01 à Q40), avec le loyer mensuel en FCFA. Les données sont simulées : on connaît donc la vraie relation, ce qui permettra de vérifier ce que trouvent les modèles. Le loyer (en logarithme) dépend du quartier, de la surface, du fait que l'appartement soit meublé ou climatisé, de la distance à la mer, d'une pénalité pour les étages élevés sans ascenseur, et un peu du mois de l'annonce (plus cher en janvier). La surface manque dans 12,4 % des annonces, plus souvent dans les petites annonces bon marché. Chaque annonce porte aussi l'identifiant de son annonceur, parmi 1 500 agences et particuliers.

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(21)
n = 3000
quartiers = [f"Q{k:02d}" for k in range(1, 41)]
niveau = dict(zip(quartiers, rng.normal(0, 0.35, 40)))           # effet du quartier (log)
mer = dict(zip(quartiers, rng.uniform(0.2, 12, 40)))             # distance à la mer (km)
poids = rng.dirichlet(np.full(40, 0.8))
q = rng.choice(quartiers, n, p=poids)
pieces = rng.choice([1, 2, 3, 4, 5, 6], n, p=[0.15, 0.3, 0.27, 0.16, 0.08, 0.04])
surface = np.round(pieces * rng.normal(22, 5, n) + rng.normal(10, 6, n)).clip(15, 400)
etage = rng.choice([0, 1, 2, 3, 4, 5, 6, 7, 8], n, p=[0.25, 0.2, 0.17, 0.13, 0.1, 0.06, 0.04, 0.03, 0.02])
ascenseur = np.where(etage >= 3, rng.random(n) < 0.6, rng.random(n) < 0.1).astype(int)
meuble = (rng.random(n) < 0.25).astype(int)
clim = (rng.random(n) < 0.45).astype(int)
mois = rng.integers(1, 13, n)
dist = np.array([mer[k] for k in q]) + rng.normal(0, 0.3, n).clip(-0.15, None)
log_loyer = (11.7 + np.array([niveau[k] for k in q]) + 0.85 * np.log(surface / 60)
             + 0.25 * meuble + 0.08 * clim - 0.025 * dist
             + np.where(etage >= 4, np.where(ascenseur == 1, 0.06, -0.12), 0)
             + 0.05 * np.cos(2 * np.pi * (mois - 1) / 12)          # annonces plus chères en janvier
             + rng.normal(0, 0.18, n))
annonces = pd.DataFrame({
    "quartier": q, "surface": surface, "pieces": pieces, "etage": etage, "ascenseur": ascenseur,
    "meuble": meuble, "climatisation": clim, "distance_mer": dist.round(2), "mois": mois,
    "loyer": np.round(np.exp(log_loyer), -3),
})
# la surface manque plus souvent dans les petites annonces bon marché
p_manque = np.where(annonces["loyer"] < annonces["loyer"].quantile(0.3), 0.3, 0.06)
annonces.loc[rng.random(n) < p_manque, "surface"] = np.nan
annonces["annonceur"] = [f"A{k:04d}" for k in rng.integers(0, 1500, n)]   # identifiant de l'agence ou du particulier
```

Le loyer médian vaut 132 000 FCFA. Les quartiers sont très inégalement représentés : 38 apparaissent, dont 5 avec moins de 10 annonces (le plus rare, une seule).

On évalue chaque version du modèle par l'**erreur absolue moyenne** en validation croisée à 5 plis (`KFold(5, shuffle=True, random_state=0)`), en FCFA. Prédire toujours le loyer médian donne une erreur de 68 988 FCFA : c'est le point de départ.

## Encoder les catégories

Le quartier est la variable la plus importante, mais c'est une chaîne de caractères. Quatre façons de la donner à un modèle :

- **one-hot** (`OneHotEncoder`) : une colonne de 0 et de 1 par quartier. C'est le choix sûr pour un modèle linéaire. Avec des milliers de modalités, le nombre de colonnes explose ;
- **ordinal** (`OrdinalEncoder`) : un entier par quartier (Q01 → 0, Q02 → 1…). L'ordre est arbitraire : un modèle linéaire en déduirait que le loyer croît avec le numéro du quartier, ce qui n'a aucun sens. Les arbres, eux, peuvent découper ces entiers en morceaux, mais maladroitement ;
- **encodage par la cible** (`TargetEncoder`) : on remplace chaque quartier par le loyer moyen observé dans ce quartier, rapproché de la moyenne générale quand le quartier a peu d'annonces. Une seule colonne, quelle que soit la cardinalité ;
- **catégories natives** : `HistGradientBoostingRegressor(categorical_features=...)` (comme LightGBM, semaine 19) traite directement les catégories, en cherchant les meilleurs regroupements de modalités à chaque nœud.

**Exemple.** Erreur absolue moyenne (validation croisée à 5 plis, en FCFA), avec une régression Ridge (imputation par la médiane, standardisation) ou un gradient boosting à histogrammes :

| Quartier              | Ridge  | Gradient boosting |
| --------------------- | ------ | ----------------- |
| ignoré                | 48 854 | 41 189            |
| ordinal               | 47 391 | 28 440            |
| one-hot               | 32 502 | 28 180            |
| encodage par la cible | 32 504 | 27 181            |
| catégories natives    | —      | **26 279**        |

Pour la Ridge, l'encodage ordinal ne sert presque à rien, alors que le one-hot et l'encodage par la cible font baisser l'erreur d'un tiers. Le boosting tire parti de tous les encodages, mais mieux des encodages qui regroupent les quartiers par niveau de loyer (encodage par la cible, catégories natives).

> **À vous (1).** Une variable « taille du logement » prend les valeurs studio, T2, T3, T4. L'encodage ordinal (studio → 0, T2 → 1…) est-il aussi absurde ici que pour le quartier ?

## Le piège de l'encodage par la cible

L'encodage par la cible utilise… la cible. Mal fait, c'est une **fuite**. Prenons l'identifiant de l'annonceur : 1 500 valeurs, moins de deux annonces chacune en moyenne à l'entraînement, et aucun lien avec le loyer. Si l'on remplace naïvement chaque annonceur par le loyer moyen de **ses** annonces d'entraînement, cette colonne contient en partie la réponse : pour un annonceur d'une seule annonce, c'est exactement son loyer. Le modèle s'en sert, et s'effondre sur des données nouvelles.

| Annonceur (75 % entraînement, 25 % test)   | MAE entraînement | MAE test   |
| ------------------------------------------ | ---------------- | ---------- |
| ignoré                                     | 19 743           | 26 730     |
| encodage naïf (moyenne sur l'entraînement) | **16 822**       | **36 722** |
| `TargetEncoder` (ajustement croisé)        | 20 292           | 26 638     |

L'encodage naïf semble améliorer le modèle à l'entraînement, et dégrade le test de plus d'un tiers. `TargetEncoder` évite ce piège par l'**ajustement croisé** (_cross fitting_) : lors de `fit_transform`, il découpe l'entraînement en plis et encode chaque exemple avec des moyennes calculées **sans** son propre pli. Il lisse aussi les moyennes des modalités rares vers la moyenne générale. Résultat : une variable inutile reste inutile. Utilisez toujours `TargetEncoder` dans un pipeline, jamais une moyenne faite à la main. Pour que ses plis soient reproductibles, on lui passe un découpage explicite : `TargetEncoder(cv=KFold(5, shuffle=True, random_state=0))`.

## Les valeurs manquantes

Avant d'imputer, demandez-vous **pourquoi** une valeur manque. Si elle manque au hasard, l'imputer par la médiane suffit. Mais ici, la surface manque surtout dans les petites annonces bon marché : le loyer moyen vaut 110 449 FCFA quand la surface manque, contre 161 534 sinon. Le fait de manquer est **informatif**. `SimpleImputer(add_indicator=True)` ajoute une colonne de 0 et de 1 qui signale les valeurs imputées : la Ridge (avec one-hot) passe de 32 502 à 32 177 FCFA d'erreur.

Les arbres de `HistGradientBoosting` acceptent directement les valeurs manquantes : à chaque nœud, ils apprennent de quel côté les envoyer. Pas besoin d'imputer.

## Construire des variables

Un modèle linéaire ne voit que des relations linéaires. Aidez-le :

- **transformer la cible** : le loyer varie en pourcentage (un étage de plus, un meuble en plus font gagner un certain pourcentage, pas un montant fixe). On modélise donc $\log(\text{loyer})$, puis on repasse à l'exponentielle pour prédire : `TransformedTargetRegressor(regressor, func=np.log, inverse_func=np.exp)`. L'erreur de la Ridge descend à 29 792 FCFA ;
- **transformer les variables** : en log, le loyer est proportionnel au logarithme de la surface ; la variable $\log(\text{surface})$ est plus utile que la surface ;
- **les variables cycliques** : le mois 12 est voisin du mois 1, mais pas en tant que nombre. On le remplace par $\cos\!\left(\tfrac{2\pi(\text{mois} - 1)}{12}\right)$ et $\sin\!\left(\tfrac{2\pi(\text{mois} - 1)}{12}\right)$, deux coordonnées sur un cercle ;
- **des rapports et des interactions** dictés par le métier : un taux d'endettement (semaine 19), un prix au mètre carré, un étage élevé sans ascenseur.

Avec ces deux transformations ($\log(\text{surface})$, mois cyclique), la Ridge atteint **26 606 FCFA**, presque le niveau du meilleur gradient boosting (25 999 avec encodage par la cible et cible en log). Avec de bonnes variables, un modèle linéaire, simple et lisible, rivalise avec un modèle bien plus complexe.

![Graphique en barres horizontales : erreur absolue moyenne de validation croisée pour chaque version du modèle. La prédiction constante est à 69 000 FCFA ; la Ridge sans quartier à 49 000 ; avec le quartier en one-hot, 32 500 ; avec l'indicateur de valeur manquante, 32 200 ; avec la cible en logarithme, 29 800 ; avec le logarithme de la surface et le mois cyclique, 26 600. Le gradient boosting avec encodage par la cible et cible en logarithme atteint 26 000.](images/preparation-gains.svg 'Chaque choix de préparation fait baisser l’erreur ; bien préparée, une régression Ridge rejoint presque le gradient boosting.')

## Tout dans un pipeline

Toutes ces étapes vont **dans** le pipeline, pour être ajustées sur les seules données d'entraînement de chaque pli et appliquées à l'identique en production. Les transformations sans paramètre appris (un logarithme, des sinus et cosinus) peuvent se faire avant, ou dans un `FunctionTransformer`.

> **À vous (2).** Un collègue standardise toutes les colonnes et calcule l'encodage par la cible sur les 3 000 annonces, puis lance une validation croisée sur le résultat. Quelles étapes posent problème, et laquelle est la plus grave ?

## En Python

```python
import numpy as np
from sklearn.compose import ColumnTransformer, TransformedTargetRegressor
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import RidgeCV
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler, TargetEncoder

X = annonces.drop(columns=["loyer", "annonceur"])
y = annonces["loyer"]
X["log_surface"] = np.log(X["surface"])
X["mois_cos"] = np.cos(2 * np.pi * (X["mois"] - 1) / 12)
X["mois_sin"] = np.sin(2 * np.pi * (X["mois"] - 1) / 12)
numeriques = ["log_surface", "pieces", "etage", "ascenseur", "meuble", "climatisation", "distance_mer", "mois_cos", "mois_sin"]

preparation = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler()), numeriques),
    ("quartier", OneHotEncoder(handle_unknown="ignore"), ["quartier"]),
])
ridge = TransformedTargetRegressor(
    make_pipeline(preparation, RidgeCV(alphas=np.logspace(-3, 3, 13))), func=np.log, inverse_func=np.exp
)
cv = KFold(5, shuffle=True, random_state=0)
print(round(-cross_val_score(ridge, X, y, cv=cv, scoring="neg_mean_absolute_error").mean()))   # 26606

colonnes = ["surface", "pieces", "etage", "ascenseur", "meuble", "climatisation", "distance_mer", "mois"]
boosting = TransformedTargetRegressor(
    make_pipeline(
        ColumnTransformer([("num", "passthrough", colonnes), ("quartier", TargetEncoder(cv=KFold(5, shuffle=True, random_state=0)), ["quartier"])]),
        HistGradientBoostingRegressor(random_state=0),
    ),
    func=np.log, inverse_func=np.exp,
)
print(round(-cross_val_score(boosting, X, y, cv=cv, scoring="neg_mean_absolute_error").mean()))   # 25999
```

## À retenir

- One-hot pour les modèles linéaires et les catégories peu nombreuses ; encodage par la cible ou catégories natives pour les arbres et les catégories nombreuses ; ordinal seulement s'il existe un vrai ordre.
- L'encodage par la cible fait à la main fuit : utilisez `TargetEncoder`, qui procède par ajustement croisé.
- Demandez-vous pourquoi une valeur manque ; un indicateur de manquant capte l'information que porte l'absence.
- Transformer la cible (logarithme), les variables (logarithme, variables cycliques) et construire des variables métier peut rapporter plus qu'un modèle plus complexe.
- Toute étape qui apprend quelque chose des données va dans le pipeline.

## Réponses

**Questions de rappel.**

1. Il applique à chaque groupe de colonnes sa propre préparation (imputation et standardisation pour les nombres, one-hot pour les catégories) et colle les résultats. Dans un pipeline, ces préparations sont ajustées sur les seules données d'entraînement, à chaque pli de validation croisée, sans fuite.
2. Parce que la statistique contiendrait de l'information sur les données de test ou de validation : le score mesuré serait trop optimiste par rapport à des données vraiment nouvelles.
3. La moyenne des écarts absolus entre prédictions et vraies valeurs, $\tfrac{1}{n}\sum_i |y_i - \hat{y}_i|$, dans l'unité de la cible : ici, des FCFA.

**À vous (1).** Non : il existe un vrai ordre de taille, et le loyer croît à peu près avec lui. L'encodage ordinal est ici raisonnable, surtout pour un arbre ; pour un modèle linéaire, il impose en plus des écarts égaux entre deux tailles successives, ce qui peut être trop rigide : le one-hot reste une option à comparer.

**À vous (2).** Les deux étapes sont calculées sur toutes les données, avant le découpage : chaque pli de validation a contribué aux statistiques. Pour la standardisation, la fuite est minime (une moyenne et un écart-type sur 3 000 annonces). L'encodage par la cible est beaucoup plus grave : il injecte la cible des annonces de validation dans leurs propres variables, surtout pour les modalités rares. Il faut placer les deux dans le pipeline, et utiliser `TargetEncoder`.
