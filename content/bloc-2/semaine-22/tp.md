## TP — Projet du bloc, première partie : du cadrage à la comparaison des modèles

**Objectif :** démarrer le projet de fin de bloc sur les points d'eau de la Sierra Leone. À la fin de la semaine, votre dépôt contient la fiche de cadrage, un script de préparation sans fuite, et une comparaison des références et des modèles avec le schéma d'évaluation qui imite l'usage. La semaine 23 complétera le projet : analyse des erreurs, interprétation, rapport et présentation.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans le `README` ou dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. **Le dépôt.** Créez le dossier `bloc-2/projet/` avec la structure de la semaine 21 (`README.md`, `requirements.txt`, `data/raw/`, `src/`, `notebooks/`, `results/`). Ajoutez `data/raw/` à votre `.gitignore` si vous ne voulez pas versionner le fichier (la licence CC BY-SA permet de le faire, à condition de citer la source).
2. **Les données.** Sur HDX (data.humdata.org), ouvrez le jeu « Water Point Data Exchange (SLE) » et téléchargez `wpdx_enhanced.csv` dans `data/raw/`. Notez dans le `README` la date du téléchargement, la licence, la source, et l'empreinte SHA-256 du fichier. Prédisez : combien de points ont un statut connu ?
3. **La fiche de cadrage.** Rédigez-la dans le `README`, avec les dix rubriques du cours 1. Choisissez et justifiez votre schéma d'évaluation principal (par chefferie ou par district).
4. **L'exploration.** Dans un notebook, retrouvez les relevés, la part de pannes par relevé, les statuts `Unknown`. Lancez le dépistage colonne par colonne (cours 2, exercice 2) sur l'inventaire de 2016. Prédisez d'abord quelles colonnes vont dépasser 0,8 de ROC-AUC.
5. **La préparation.** Écrivez `src/preparer.py`, qui produit `data/processed/points_eau_2016.csv` à partir du fichier brut. Documentez dans le `README` chaque famille de colonnes écartées et la raison.
6. **Les références et les modèles.** Écrivez `src/comparer.py`, qui évalue le hasard, le taux du district, une régression logistique, une forêt aléatoire et un gradient boosting, en validation aléatoire **et** avec votre schéma principal, et qui enregistre les résultats pli par pli dans `results/comparaison.csv` et une ligne par modèle dans `results/journal.jsonl`. Prédisez le classement dans chaque schéma.
7. **Le test externe.** Appliquez le modèle retenu, entraîné sur tout l'inventaire de 2016, au relevé d'Inter Aide (Bombali, 2020). Prédisez si sa PR-AUC sera plus proche de la validation aléatoire ou de la validation par chefferie.
8. **Le point d'étape.** Résumez dans le `README`, en dix lignes au plus : le problème, les données, le schéma d'évaluation, le tableau de comparaison avec la référence du hasard, le modèle retenu et pourquoi.

**Variante sénégalaise.** Si vous préférez un sujet sénégalais, menez les mêmes étapes sur les prix alimentaires du Sénégal (« Senegal - Food Prices », PAM, licence CC BY-IGO) : prévision du prix du mil un mois à l'avance, avec la fiche de cadrage de l'exercice 3 du cours 1, une validation **temporelle**, la prévision naïve (le prix du mois courant) comme référence, puis une régression Ridge et un gradient boosting sur les prix passés. Les résultats attendus ci-dessous concernent le projet principal.

### Résultat attendu

- Le fichier compte 29 614 points ; 23 431 ont un statut connu, dont 18 014 dans l'inventaire de 2016 (4 906 en panne, 27,2 %). Les 6 183 statuts `Unknown` viennent surtout du relevé des écoles de 2019.
- Le dépistage révèle quatre colonnes au-dessus de 0,8 (`pay_clean` 0,993, `would_gain_access` 0,988, `subjective_quality` 0,951, `rehab_priority` 0,821), plus `status_clean` (0,947) : toutes notées pendant la visite ou calculées à partir du statut. Le jeu préparé compte 18 014 lignes et 20 colonnes.
- En validation aléatoire, la forêt domine (PR-AUC 0,603, contre 0,580 pour le boosting et 0,484 pour la logistique). Par chefferie, les trois modèles se valent (0,407 à 0,409), devant le taux du district (0,324) et le hasard (0,282). La logistique trouve 33,7 % des pannes en visitant 20 % des points, avec 45,9 % de visites utiles.
- Sur le relevé d'Inter Aide, la PR-AUC vaut 0,494 pour la logistique et 0,525 pour le boosting, pour une proportion de pannes de 0,273 : plus proche de la validation par chefferie que de la validation aléatoire.
- Le point d'étape retient un modèle simple (la logistique, ou le boosting sans les variables de position si vous avez fait l'exercice 3 du cours 3), cite la source et la licence, et donne les scores du schéma qui imite l'usage, jamais ceux de la validation aléatoire seuls.
