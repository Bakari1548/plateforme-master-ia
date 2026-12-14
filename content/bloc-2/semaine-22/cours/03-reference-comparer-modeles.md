# Établir une référence et comparer des modèles

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Pourquoi compare-t-on deux modèles sur les **mêmes** plis, et comment lit-on la différence (semaine 21) ?
2. Que fait `StratifiedGroupKFold`, et quand faut-il une validation croisée par groupes (semaine 15) ?
3. Quels hyperparamètres d'une forêt aléatoire et d'un gradient boosting limitent le surapprentissage (semaine 19) ?

## Objectifs du cours

- Établir des **références** honnêtes avant tout modèle complexe : le hasard, une règle métier simple.
- Comparer plusieurs modèles avec la métrique et le schéma d'évaluation choisis au cadrage.
- Constater que **le schéma d'évaluation peut changer le classement des modèles**, et comprendre pourquoi.
- Tester le modèle sur d'autres relevés, et choisir un modèle avec des arguments.

## Pourquoi c'est utile en IA

Un score n'a de sens que comparé à quelque chose. « 0,41 de PR-AUC », est-ce bien ? Sans référence, impossible de le dire. Et un classement de modèles n'a de sens que pour un usage donné : le « meilleur » modèle en validation aléatoire peut ne plus l'être là où il servira. Ce cours applique au projet des points d'eau ce que vous savez déjà sur l'évaluation (semaines 15, 17 et 21), et montre un renversement qui surprend souvent même des praticiens expérimentés.

## Les références

On part du jeu préparé au cours 2 : 18 014 points de l'inventaire de 2016, 27,2 % en panne, 10 variables numériques et 8 catégorielles.

- **Le hasard** : visiter des points tirés au sort. C'est ce que fait un service sans priorisation. Sa PR-AUC vaut la proportion de pannes (0,272), son rappel à 20 % vaut 20 %.
- **Le taux du district** : donner à chaque point la part de pannes observée dans son district, sur les données d'entraînement. C'est la règle qu'un responsable appliquerait à la main (« commençons par Kambia »). Un modèle complexe qui ne la bat pas nettement ne vaut pas sa complexité.

## Les modèles

Trois modèles, chacun dans un pipeline (semaine 21) :

- une **régression logistique** : imputation par la médiane avec indicateur de manquant, standardisation, one-hot des catégories en regroupant les modalités de moins de 20 points ;
- une **forêt aléatoire** de 300 arbres (au moins 5 points par feuille), catégories encodées par des entiers ;
- un **gradient boosting** à histogrammes, avec les catégories natives.

On les évalue avec les deux schémas prévus au cadrage, en validation croisée à 5 plis : **aléatoire** (`StratifiedKFold`) et **par chefferie** (`StratifiedGroupKFold`, tous les points d'une chefferie dans le même pli), le schéma qui imite l'usage retenu.

## Les résultats

Moyennes sur les 5 plis :

| Modèle            | PR-AUC aléatoire | PR-AUC par chefferie | Rappel à 20 % (chefferie) | Précision à 20 % (chefferie) |
| ----------------- | ---------------- | -------------------- | ------------------------- | ---------------------------- |
| Hasard            | 0,281            | 0,282                | 0,207                     | 0,282                        |
| Taux du district  | 0,337            | 0,324                | 0,252                     | 0,343                        |
| Logistique        | 0,484            | **0,409**            | **0,337**                 | **0,459**                    |
| Forêt aléatoire   | **0,603**        | 0,407                | 0,326                     | 0,443                        |
| Gradient boosting | 0,580            | 0,407                | 0,315                     | 0,428                        |

**En validation aléatoire**, la forêt l'emporte nettement : sa PR-AUC dépasse celle de la régression logistique de 0,119 en moyenne, et de 0,112 à 0,126 selon le pli. Une conclusion hâtive serait de choisir la forêt.

**En validation par chefferie**, les trois modèles se valent : 0,409, 0,407 et 0,407. L'écart entre forêt et logistique change de signe d'un pli à l'autre (de $-0{,}035$ à $+0{,}025$, moyenne $-0{,}002$). Et tous les scores baissent : la forêt perd 0,196 de PR-AUC.

Que s'est-il passé ? En validation aléatoire, chaque point du test a des **voisins** dans l'entraînement : des points de la même chefferie, parfois du même village, relevés par la même équipe le même jour, avec la même nappe et le même mécanicien. La forêt et le boosting exploitent la latitude, la longitude et la chefferie pour **reconnaître ces voisins** : ils mémorisent une géographie fine des pannes. C'est utile pour classer d'autres points des mêmes villages, inutile dans une chefferie nouvelle. La régression logistique, plus contrainte, mémorise moins et perd moins (0,075 seulement).

Les modèles battent quand même les références : par chefferie, la logistique trouve 33,7 % des pannes en visitant 20 % des points, contre 20,7 % au hasard et 25,2 % avec le taux du district. Sur 1 000 visites, cela fait environ 459 points en panne trouvés, contre 282 au hasard : **1,6 fois plus de réparations pour le même budget**.

![Deux graphiques en barres de la PR-AUC moyenne de cinq approches, avec une ligne horizontale pour la proportion de pannes (0,272). À gauche, en validation aléatoire, la forêt (0,60) et le boosting (0,58) dominent la logistique (0,48). À droite, en validation par chefferie, les trois modèles tombent autour de 0,41 et se valent ; le taux du district reste à 0,32.](images/comparaison-schemas.svg 'Le schéma d’évaluation renverse le classement : la forêt, première en validation aléatoire, ne fait pas mieux que la logistique dans des chefferies nouvelles.')

> **À vous (1).** Un collègue rapporte « forêt aléatoire, PR-AUC 0,60 » dans une présentation au ministère, pour un déploiement dans des districts qui n'ont pas servi à l'entraînement. Qu'est-ce qui ne va pas ?

## Le test externe

On entraîne les modèles sur tout l'inventaire de 2016, puis on les applique tels quels à deux autres relevés de statut connu :

| Relevé                    | Points | Pannes | Modèle     | PR-AUC | ROC-AUC | Précision à 20 % | Panne prédite en moyenne |
| ------------------------- | ------ | ------ | ---------- | ------ | ------- | ---------------- | ------------------------ |
| Inter Aide, Bombali, 2020 | 1 533  | 27,3 % | logistique | 0,494  | 0,651   | 0,472            | 23,9 %                   |
| Inter Aide, Bombali, 2020 | 1 533  | 27,3 % | boosting   | 0,525  | 0,676   | 0,502            | 28,9 %                   |
| GOAL, Kenema, 2010        | 952    | 79,1 % | logistique | 0,801  | 0,548   | 0,800            | 22,0 %                   |
| GOAL, Kenema, 2010        | 952    | 79,1 % | boosting   | 0,799  | 0,554   | 0,768            | 26,5 %                   |

Sur le relevé d'Inter Aide (2020, district de Bombali), les modèles classent encore utilement les points : PR-AUC de 0,49 à 0,53 pour une proportion de pannes de 0,273, des scores proches de ceux de la validation par chefferie. Sur le relevé de GOAL (2010, Kenema), ils ne font guère mieux que le hasard (une PR-AUC de 0,80 quand 79,1 % des points sont en panne), et ils prédisent en moyenne 22 à 27 % de pannes au lieu de 79 %. Ce relevé est plus ancien, d'une autre organisation, avec une définition du statut sans doute différente : c'est un **changement de distribution**, que le modèle ne peut pas corriger. Le rapport devra dire clairement dans quelles conditions le modèle a été validé.

## Choisir

Pour l'usage retenu (des chefferies nouvelles), les trois modèles font jeu égal. On choisit alors selon d'autres critères :

- la **simplicité** et la **lisibilité** : la régression logistique, dont on peut lire les coefficients ;
- la **calibration** : par chefferie, la logistique prédit en moyenne 28,8 % de pannes pour 27,2 % observées ; sur les 20 % de points qu'elle juge les plus à risque, elle prédit 50,7 % de pannes pour 43,2 % observées, une surestimation à signaler si l'on veut estimer un nombre de pannes ;
- la **robustesse** hors des conditions d'apprentissage : sur le relevé d'Inter Aide, le boosting fait un peu mieux, sur un seul relevé.

Une décision raisonnable : retenir la régression logistique comme modèle principal, garder le boosting comme alternative, et le dire avec ces chiffres. Le cours suivant (semaine 23) analysera les erreurs de ce modèle et ce qu'il a appris.

> **À vous (2).** Proposez une expérience pour savoir si la forêt pourrait mieux faire par chefferie avec d'autres hyperparamètres, sans tricher.

## En Python

```python
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, roc_auc_score
from sklearn.model_selection import StratifiedGroupKFold, StratifiedKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder, StandardScaler

donnees = pd.read_csv("points_eau_2016.csv")
numeriques = ["lat_deg", "lon_deg", "install_year", "local_population", "assigned_population",
              "distance_to_primary", "distance_to_secondary", "distance_to_tertiary",
              "distance_to_city", "distance_to_town"]
categorielles = ["water_source_clean", "water_tech_clean", "management_clean", "installer",
                 "clean_adm1", "clean_adm2", "clean_adm3", "is_urban"]
X = donnees[numeriques + categorielles].copy()
X[categorielles] = X[categorielles].astype(str)          # l'absence devient la modalité "nan"
y = donnees["en_panne"].to_numpy()

logistique = make_pipeline(
    ColumnTransformer([
        ("num", make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler()), numeriques),
        ("cat", OneHotEncoder(handle_unknown="infrequent_if_exist", min_frequency=20), categorielles),
    ]),
    LogisticRegression(max_iter=3000),
)
ordinal = ColumnTransformer([
    ("num", "passthrough", numeriques),
    ("cat", OrdinalEncoder(handle_unknown="use_encoded_value", unknown_value=-1), categorielles),
])
foret = make_pipeline(ordinal, SimpleImputer(strategy="median"),
                      RandomForestClassifier(n_estimators=300, min_samples_leaf=5, n_jobs=-1, random_state=0))
indices_cat = list(range(len(numeriques), len(numeriques) + len(categorielles)))
boosting = make_pipeline(ordinal, HistGradientBoostingClassifier(categorical_features=indices_cat, random_state=0))

def budget(y_vrai, score, part=0.2):
    k = int(round(part * len(y_vrai)))
    visites = np.argsort(-score, kind="stable")[:k]
    return y_vrai[visites].sum() / y_vrai.sum(), y_vrai[visites].mean()

def evaluer(decoupage, groupes=None):
    lignes = []
    for pli, (tr, te) in enumerate(decoupage.split(X, y, groupes)):
        taux = pd.Series(y[tr]).groupby(donnees["clean_adm2"].to_numpy()[tr]).mean()
        scores = {
            "hasard": np.random.default_rng(pli).random(len(te)),
            "taux du district": donnees["clean_adm2"].iloc[te].map(taux).fillna(y[tr].mean()).to_numpy(),
        }
        for nom, modele in [("logistique", logistique), ("forêt", foret), ("boosting", boosting)]:
            scores[nom] = modele.fit(X.iloc[tr], y[tr]).predict_proba(X.iloc[te])[:, 1]
        for nom, s in scores.items():
            rappel, precision = budget(y[te], s)
            lignes.append({"pli": pli, "modele": nom, "pr_auc": average_precision_score(y[te], s),
                           "roc_auc": roc_auc_score(y[te], s), "rappel_20": rappel, "precision_20": precision})
    return pd.DataFrame(lignes)

aleatoire = evaluer(StratifiedKFold(5, shuffle=True, random_state=0))
par_chefferie = evaluer(StratifiedGroupKFold(5, shuffle=True, random_state=0), donnees["clean_adm3"])
for nom, res in [("aléatoire", aleatoire), ("par chefferie", par_chefferie)]:
    print(nom)
    print(res.groupby("modele")[["pr_auc", "roc_auc", "rappel_20", "precision_20"]].mean().round(3))
```

## À retenir

- Commencez par des références : le hasard et une règle métier simple. Un modèle se juge à ce qu'il apporte par rapport à elles.
- Comparez les modèles sur les mêmes plis, avec la métrique et le schéma d'évaluation fixés au cadrage.
- Une validation aléatoire peut flatter les modèles qui mémorisent le voisinage ; le schéma qui imite l'usage peut renverser le classement.
- Un test externe sur d'autres relevés révèle les changements de distribution ; dites dans quelles conditions le modèle a été validé.
- À performances égales, préférez le modèle le plus simple, le mieux calibré et le plus lisible.

## Réponses

**Questions de rappel.**

1. Parce que la difficulté varie d'un pli à l'autre et touche les deux modèles de la même façon : en regardant la différence pli par pli, on retire cette variabilité commune. On rapporte la différence moyenne, sa dispersion, et combien de fois chaque modèle gagne.
2. Elle répartit les exemples en plis en gardant chaque groupe entier dans un seul pli, tout en équilibrant au mieux la proportion de chaque classe. On en a besoin quand les exemples d'un même groupe se ressemblent (patients, villages, appareils) et que le modèle servira sur des groupes nouveaux.
3. Pour une forêt : la taille minimale des feuilles, la profondeur maximale, le nombre de variables tirées à chaque nœud. Pour un gradient boosting : le taux d'apprentissage, la taille des arbres (feuilles ou profondeur), la taille minimale des feuilles, la régularisation L2 et l'arrêt précoce.

**À vous (1).** Ce score vient d'une validation aléatoire, qui ne correspond pas à l'usage annoncé : dans des districts nouveaux, la forêt ne fait pas mieux que la régression logistique, avec une PR-AUC autour de 0,41. Il faut présenter le score du schéma qui imite le déploiement (par chefferie, ou mieux par district), avec la référence du hasard (0,27) à côté.

**À vous (2).** Une recherche d'hyperparamètres (taille minimale des feuilles, nombre de variables par nœud, profondeur) dont la validation interne est elle aussi **par chefferie**, imbriquée dans la validation externe par chefferie (semaine 21). Régler les hyperparamètres en validation aléatoire favoriserait de nouveau les réglages qui mémorisent le voisinage. On peut aussi essayer de retirer la latitude, la longitude et la chefferie, qui servent surtout à mémoriser, et vérifier par chefferie si le score baisse ou non.
