## TP — Un projet de prédiction propre, réglé, expliqué et reproductible

**Objectif :** transformer les annonces de location de la semaine en un petit projet complet, que n'importe qui peut cloner et rejouer : un pipeline sans fuite, un réglage d'hyperparamètres, une comparaison honnête de trois modèles sur plusieurs graines, une explication du modèle retenu, un journal d'expériences et un `README` qui conclut prudemment.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans le `README` ou dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. **Le dépôt.** Créez un dossier `bloc-2/semaine-21/` dans votre dépôt, avec la structure du cours 4 : `README.md`, `requirements.txt`, `data/raw/`, `src/`, `notebooks/`, `results/`. Créez un environnement virtuel, installez `scikit-learn`, `pandas`, `scipy`, `shap` et `joblib`, puis figez les versions avec `pip freeze > requirements.txt`.
2. **Les données.** Écrivez `src/donnees.py`, qui contient le code de simulation du cours 1 et enregistre `data/raw/annonces.csv`. Exécutez-le, puis calculez l'empreinte SHA-256 du fichier. Prédisez : si vous relancez le script, l'empreinte changera-t-elle ? Et si vous changez la graine 21 en 22 ?
3. **Les modèles.** Écrivez `src/modeles.py`, avec trois fonctions qui renvoient chacune un pipeline complet, cible en logarithme comprise :
   - `ridge()` : indicateur de manquant, $\log(\text{surface})$, mois cyclique, variable `haut_sans_asc`, quartier en one-hot, `RidgeCV` ;
   - `boosting_defaut()` : quartier encodé par la cible (`TargetEncoder(cv=KFold(5, shuffle=True, random_state=0))`), `HistGradientBoostingRegressor(max_iter=300, random_state=0)` ;
   - `boosting_regle(**reglages)` : le même, avec des hyperparamètres passés en argument.
4. **Le réglage.** Sur le découpage de graine 0 (25 % de test), lancez une recherche aléatoire de 30 essais (lois du cours 2, validation croisée à 5 plis, `random_state=0`) sur `boosting_regle`. Prédisez la taille d'arbres qu'elle choisira. Notez les réglages retenus dans le journal.
5. **La comparaison.** Écrivez `src/comparer.py`, qui évalue les trois modèles sur 5 découpages (graines 0 à 4) et écrit une ligne par modèle dans `results/journal.jsonl` (moyenne, écart-type, erreurs par graine, empreinte des données, versions). Prédisez le classement des trois modèles, puis calculez les différences **appariées** avec le meilleur.
6. **L'explication.** Pour le modèle retenu, sur le découpage de graine 0 : importance par permutation sur le test, dépendance partielle de la surface et de la distance à la mer, valeurs de Shapley d'une annonce de votre choix. Prédisez d'abord ce que montrera la courbe de la distance à la mer.
7. **La sauvegarde.** Entraînez le modèle retenu sur toutes les annonces et sauvegardez-le dans `results/modele.joblib`, avec un fichier texte qui donne la version de scikit-learn et l'empreinte des données.
8. **Le `README`.** Rédigez-le : ce que fait le projet, comment reproduire les résultats en trois commandes, le tableau de comparaison avec la variabilité, ce que le modèle utilise, et **ce qu'on ne peut pas conclure**. Vérifiez la reproductibilité : clonez le dépôt dans un autre dossier, suivez votre `README` à la lettre, et comparez le journal obtenu.

### Résultat attendu

- L'empreinte ne change pas d'une exécution à l'autre : le générateur, initialisé par la graine 21, produit toujours les mêmes données. Avec la graine 22, toutes les annonces changent, et l'empreinte aussi.
- La recherche aléatoire retient de petits arbres (4 feuilles, taux d'environ 0,165, au moins 40 annonces par feuille), avec une erreur de validation croisée d'environ 25 300 FCFA : la relation simulée est presque additive.
- Sur les 5 graines, les erreurs de test moyennes valent environ **25 511 FCFA** pour le boosting réglé (écart-type 755), 26 976 pour la Ridge (862) et 27 157 pour le boosting par défaut (687). Le boosting réglé gagne pour chaque graine : de 1 465 FCFA en moyenne contre la Ridge (de 430 à 2 499 selon la graine), et de 1 646 FCFA contre le boosting par défaut, avec une grande régularité (écart-type 145). Une précaution à écrire dans le `README` : les réglages ont été choisis sur l'entraînement de la graine 0, qui recoupe les tests des autres graines ; la comparaison avantage un peu le boosting réglé.
- L'importance par permutation place le quartier (environ 40 600 FCFA) et la surface (35 200) loin devant ; la dépendance partielle retrouve la croissance avec la surface, mais **monte** légèrement avec la distance à la mer, alors que la vraie relation simulée descend : la distance est presque entièrement portée par le quartier (cours 3).
- Le modèle rechargé depuis `modele.joblib` donne exactement les mêmes prédictions.
- Le `README` distingue ce que le modèle utilise (des associations) de ce qu'une intervention changerait (des causes), et ne promet aucun effet causal.
