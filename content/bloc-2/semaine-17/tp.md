## TP — Détecter des fraudes à la carte bancaire

**Objectif :** sur des transactions simulées, construire un détecteur de fraude par régression logistique ; constater que l'exactitude trompe ; évaluer avec la matrice de confusion, l'AUC et la précision moyenne ; choisir un seuil qui minimise le coût réel des erreurs ; améliorer le modèle par de meilleures variables.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-2/semaine-17.ipynb` dans votre dépôt.
2. **Les données.** Simulez 12 000 transactions avec ce code, puis gardez 25 % pour le test (`train_test_split(tx, fraude, test_size=0.25, random_state=0, stratify=fraude)`) :

   ```python
   import numpy as np
   import pandas as pd

   rng = np.random.default_rng(7)
   n = 12000
   tx = pd.DataFrame({
       "montant": np.round(rng.lognormal(3.5, 1.0, n), 2),        # euros
       "heure": rng.integers(0, 24, n),
       "distance_domicile": np.round(rng.exponential(15, n), 1),   # km
       "etranger": rng.binomial(1, 0.08, n),
       "nb_achats_24h": rng.poisson(2, n),
   })
   nuit = (tx["heure"] < 6).astype(int)
   z = (-8.3 + 0.9 * np.log(tx["montant"]) + 1.3 * nuit + 0.03 * tx["distance_domicile"]
        + 1.4 * tx["etranger"] + 0.25 * tx["nb_achats_24h"])
   fraude = rng.binomial(1, 1 / (1 + np.exp(-z)))
   ```

   Prédisez la proportion de fraudes, puis vérifiez. Lisez la formule : quelles variables augmentent le risque ? Sous quelle forme l'heure et le montant interviennent-ils ?

3. **Le piège de l'exactitude.** Prédisez l'exactitude d'un `DummyClassifier` et celle d'une régression logistique standardisée. Mesurez-les par validation croisée stratifiée à 5 plis (`StratifiedKFold(5, shuffle=True, random_state=0)`) sur l'entraînement.
4. **Ce que fait vraiment le modèle.** Obtenez les probabilités de validation croisée de la régression logistique (`cross_val_predict(..., method="predict_proba")`). Avec le seuil 0,5, affichez la matrice de confusion, le rappel et la précision. Prédisez d'abord combien de fraudes sur 404 seront détectées. Calculez aussi l'AUC ROC et la précision moyenne.
5. **Pondérer les classes.** Recommencez avec `class_weight="balanced"`. Prédisez l'effet sur le rappel, la précision, l'AUC et la précision moyenne.
6. **Le coût des erreurs.** Une fraude manquée coûte son montant à la banque ; une fausse alerte coûte 5 € (un appel au client). Écrivez une fonction `cout(p, y, montants, seuil)`. Prédisez si le seuil optimal sera au-dessus ou en dessous de 0,5, puis cherchez-le parmi les seuils de 0,01 à 0,90 (pas de 0,01), sur les probabilités de validation croisée du modèle non pondéré. Comparez au coût du seuil 0,5 et au coût d'un système sans aucune alerte.
7. **Le test, une fois.** Entraînez le modèle sur tout l'entraînement, appliquez le seuil choisi au test, et comparez le coût avec celui du seuil 0,5 et de l'absence d'alerte.
8. **De meilleures variables.** Remplacez `heure` par une variable `nuit` (1 si l'heure est avant 6 h) et `montant` par son logarithme. Prédisez l'effet sur l'AUC et sur le coût. Refaites les étapes 6 et 7 avec ces variables.
9. Publiez le notebook dans votre dépôt.

### Résultat attendu

- Il y a 539 fraudes (4,5 %) : 404 dans l'entraînement, 135 dans le test. Le risque augmente avec le montant (par son logarithme), la nuit, la distance au domicile, un achat à l'étranger et le nombre d'achats récents. L'heure n'agit que par un seuil (avant 6 h), ce qu'un modèle linéaire en l'heure ne peut pas représenter.
- Le `DummyClassifier` obtient une exactitude de 0,955 ; la régression logistique, 0,954 : un peu moins que le modèle idiot !
- Au seuil 0,5, la régression logistique ne détecte que 11 fraudes sur 404 (rappel 0,027, précision 0,379). Pourtant son AUC vaut 0,777 et sa précision moyenne 0,193, quatre fois la proportion de fraudes : le modèle **classe** assez bien les transactions, c'est le seuil 0,5 qui est inadapté.
- Avec `class_weight="balanced"`, le rappel monte à 0,681 (275 fraudes détectées) et la précision tombe à 0,117 (2 076 fausses alertes). L'AUC (0,790) et la précision moyenne (0,190) changent peu.
- Le seuil qui minimise le coût est **0,05**, bien en dessous de 0,5 : une fraude manquée coûte en moyenne bien plus que 5 €. Sur l'entraînement, le coût passe de 44 390 € sans alerte et 39 913 € au seuil 0,5, à 18 752 € au seuil 0,05.
- Sur le test : 14 630 € sans alerte, 13 229 € au seuil 0,5 (3 fraudes détectées), **5 737 €** au seuil 0,05 (100 fraudes sur 135 détectées, 680 fausses alertes). Le coût est divisé par 2,5 sans changer le modèle.
- Avec les variables `nuit` et `log_montant`, l'AUC de validation croisée passe à 0,816 et la précision moyenne à 0,232. Le seuil choisi vaut 0,07. Sur le test, le coût descend à **5 207 €** (90 fraudes détectées, 444 fausses alertes), avec une AUC de 0,828. De meilleures variables réduisent surtout le nombre de fausses alertes.
