## TP — Prévoir la demande de vélos en libre-service

**Objectif :** sur deux ans de locations horaires simulées, prévoir le nombre de vélos loués chaque heure ; comparer des références simples, une régression linéaire, un arbre, une forêt aléatoire et le gradient boosting (scikit-learn, XGBoost, LightGBM) ; utiliser l'arrêt précoce avec un découpage temporel ; lire l'importance des variables.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-2/semaine-19.ipynb` dans votre dépôt.
2. **Les données.** Simulez les locations avec ce code :

   ```python
   import numpy as np
   import pandas as pd

   rng = np.random.default_rng(42)
   dates = pd.date_range("2024-01-01", "2025-12-31 23:00", freq="h")
   n = len(dates)
   heure, jour, mois = dates.hour.to_numpy(), dates.dayofweek.to_numpy(), dates.month.to_numpy()
   feries = pd.to_datetime(["2024-01-01", "2024-04-01", "2024-05-01", "2024-05-08", "2024-05-09", "2024-05-20",
                            "2024-07-14", "2024-08-15", "2024-11-01", "2024-11-11", "2024-12-25", "2025-01-01",
                            "2025-04-21", "2025-05-01", "2025-05-08", "2025-05-29", "2025-06-09", "2025-07-14",
                            "2025-08-15", "2025-11-01", "2025-11-11", "2025-12-25"])
   ferie = dates.normalize().isin(feries).astype(int)
   travail = ((jour < 5) & (ferie == 0)).astype(int)
   jour_an = dates.dayofyear.to_numpy()
   temperature = (12 - 9 * np.cos(2 * np.pi * (jour_an - 15) / 365) - 4 * np.cos(2 * np.pi * (heure - 4) / 24)
                  + rng.normal(0, 2.5, n))
   humidite = np.clip(70 + 10 * np.cos(2 * np.pi * (heure - 4) / 24) + rng.normal(0, 10, n), 20, 100)
   vent = np.round(rng.gamma(2, 7, n), 1)
   pluie = np.round(np.where(rng.random(n) < 0.08, rng.exponential(1.5, n), 0), 1)
   profil_travail = (20 + 380 * np.exp(-((heure - 8) ** 2) / 1.5) + 450 * np.exp(-((heure - 18) ** 2) / 2.5)
                     + 90 * np.exp(-((heure - 13) ** 2) / 3))
   profil_repos = 15 + 230 * np.exp(-((heure - 15) ** 2) / 10)
   profil = np.where(travail == 1, profil_travail, profil_repos)
   profil = np.where(heure < 6, profil * 0.3, profil)
   meteo = (np.exp(-((temperature - 24) ** 2) / 200) * np.exp(-0.6 * pluie)
            * np.exp(-0.01 * np.maximum(vent - 20, 0)) * (1 - 0.004 * np.maximum(humidite - 80, 0)))
   croissance = np.where(dates.year == 2025, 1.25, 1.0)
   velos = pd.DataFrame({"date": dates, "heure": heure, "jour_semaine": jour, "mois": mois, "ferie": ferie,
                         "temperature": np.round(temperature, 1), "humidite": np.round(humidite), "vent": vent,
                         "pluie": pluie, "locations": rng.poisson(profil * meteo * croissance)})
   velos["annee"] = velos["date"].dt.year
   ```

   Lisez la formule. Prédisez l'allure de la demande moyenne selon l'heure, un jour de travail et un week-end, puis tracez-la. Quelles variables interagissent ?

3. **Le découpage temporel.** Gardez les six derniers mois (à partir du 1ᵉʳ juillet 2025) pour le test. Dans l'entraînement, les deux derniers mois (mai et juin 2025) serviront de validation pour les choix de réglage. Les variables sont `heure`, `jour_semaine`, `mois`, `ferie`, `temperature`, `humidite`, `vent`, `pluie` et `annee`. Pourquoi ne pas tirer le test au hasard (semaine 15) ?
4. **Les références.** Prédisez le classement de trois références, puis mesurez leur RMSE de test : la moyenne de l'entraînement pour chaque heure ; pour chaque couple (heure, jour de la semaine) ; une régression linéaire avec un encodage one-hot de `heure`, `jour_semaine` et `mois`. Comparez à l'écart-type des locations du test.
5. **Un arbre.** Choisissez la profondeur d'un arbre (`min_samples_leaf=5`) parmi 4, 8, 12 et illimitée, en l'entraînant jusqu'à fin avril et en le mesurant sur la validation. Prédisez d'abord la meilleure profondeur. Réentraînez l'arbre retenu sur tout l'entraînement et mesurez sa RMSE de test.
6. **Une forêt.** Prédisez le gain d'une forêt aléatoire (300 arbres, `min_samples_leaf=3`) sur l'arbre, puis mesurez-la sur le test.
7. **Le boosting avec arrêt précoce.** Entraînez XGBoost (`learning_rate=0.05`, `max_depth=6`, `subsample=0.8`, `colsample_bytree=0.8`, `early_stopping_rounds=100`) jusqu'à fin avril, avec la validation comme `eval_set`. Notez le nombre d'arbres retenu et la RMSE de test. Prédisez ensuite l'effet de réentraîner le modèle sur **tout** l'entraînement, avec 10 % d'arbres en plus, puis vérifiez. Faites de même avec LightGBM (`num_leaves=31`), puis avec LightGBM et `objective="poisson"`, une perte adaptée aux comptages. Comparez avec `HistGradientBoostingRegressor` (arrêt précoce interne).
8. **Lire le modèle.** Affichez l'importance par gain du modèle XGBoost. Quelles sont les trois premières variables ? Retirez `annee` et mesurez l'effet sur la RMSE de test (modèle entraîné jusqu'à fin avril). Expliquez.
9. Publiez le notebook dans votre dépôt.

### Résultat attendu

- Il y a 17 544 heures : 13 128 pour l'entraînement (dont 1 464 de validation), 4 416 pour le test. La demande moyenne vaut environ 60 vélos par heure, avec deux pics les jours de travail (8 h et 18 h, les trajets domicile-travail) et une bosse l'après-midi le week-end. L'heure interagit avec le type de jour, et la météo multiplie l'ensemble.
- Un test tiré au hasard mélangerait des heures voisines entre entraînement et test : le modèle « verrait l'avenir », et le score serait trop optimiste.
- L'écart-type des locations du test vaut 111. La moyenne par heure donne une RMSE de 83, la moyenne par (heure, jour) 70, la régression linéaire 71 : elle ne capte ni l'interaction heure × type de jour ni l'effet multiplicatif de la météo.
- Sur la validation, l'arbre obtient 91 avec une profondeur de 4, 49 avec 8, 40 avec 12 et 39 sans limite. Avec une profondeur de 12, réentraîné sur tout l'entraînement, il obtient **23** sur le test : il capte naturellement les interactions.
- La forêt descend à **17**.
- XGBoost entraîné jusqu'à fin avril s'arrête après environ 3 170 arbres et obtient 20 sur le test. Réentraîné sur tout l'entraînement (environ 3 490 arbres), il descend à **14** : il voit alors mai et juin 2025, et surtout davantage de données de l'année 2025, dont la demande est 25 % plus forte. LightGBM réentraîné obtient 13,9, et LightGBM avec la perte de Poisson **12,3**, le meilleur résultat. `HistGradientBoostingRegressor` obtient 13,1. Pour comparaison, le bruit de Poisson seul a un écart-type d'environ 9 vélos.
- L'importance par gain place en tête l'heure (30 %), le jour férié (19 %) et le jour de la semaine (18 %), puis la pluie (13 %) et la température (11 %). L'humidité et le vent comptent très peu. Sans `annee`, la RMSE de test passe de 20 à 31 : la croissance de 25 % de la demande en 2025 n'est visible qu'à travers cette variable, et les arbres ne savent pas extrapoler une tendance qu'on ne leur donne pas.
