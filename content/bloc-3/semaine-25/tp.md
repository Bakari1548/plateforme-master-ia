## TP — Le réseau des chiffres en PyTorch

**Objectif :** réécrire en PyTorch le perceptron multicouche de la semaine 24, vérifier qu'il calcule les mêmes choses, puis construire une boucle d'entraînement réutilisable (validation, meilleur modèle, sauvegarde) que vous garderez pour tout le bloc 3.

Méthode **PRIMM** : avant chaque exécution, écrivez votre prédiction dans le notebook.

### Étapes

1. **Prédire.** Avant tout code : le nombre de paramètres de `nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 10))` ; la forme de son premier poids ; la perte initiale attendue.
2. **Exécuter : les tenseurs.** Chargez les chiffres (même découpage que la semaine 24), convertissez-les en tenseurs float32 et int64, et vérifiez types et formes avec des `assert`. Détectez l'appareil disponible.
3. **Investiguer : autograd contre NumPy.** Avec les poids initiaux de votre `mlp.py` (graine 1) et 20 exemples, comparez les gradients de votre `retropropagation` à ceux d'autograd, en float64 puis en float32. Notez les écarts maximaux.
4. **Exécuter : le module et l'optimiseur.** Écrivez la classe `MLP(nn.Module)`, puis entraînez-la 30 époques avec SGD ($\eta = 0{,}1$), lots de 32, graine 0, en mesurant l'exactitude de test à chaque époque (pour cette seule étape, à titre de comparaison avec la semaine 24).
5. **Investiguer : l'initialisation.** Refaites l'étape 4 avec l'initialisation de He (`nn.init.kaiming_normal_` sur les poids cachés, biais à zéro). Prédisez l'effet sur la première époque.
6. **Modifier : les optimiseurs.** Comparez SGD ($\eta = 0{,}1$), SGD avec momentum 0,9 ($\eta = 0{,}01$), Adam ($\eta = 10^{-3}$) et Adam ($\eta = 10^{-2}$). Tracez les quatre courbes d'exactitude.
7. **Créer : la boucle réutilisable.** Dans un fichier `entrainement.py`, écrivez deux fonctions : `entrainer_une_epoque(modele, chargeur, perte_fn, optimiseur, appareil)` et `evaluer(modele, chargeur, perte_fn, appareil)` (série mélangée, exercice 4). Puis une fonction `ajuster(...)` qui enchaîne les époques, garde le meilleur `state_dict` selon la perte de validation, et renvoie l'historique.
8. **Créer : l'expérience complète.** Prélevez 252 exemples de validation dans l'entraînement (`random_split`, graine 0), entraînez 50 époques avec Adam ($\eta = 10^{-2}$), tracez les deux pertes, rechargez le meilleur modèle, sauvegardez-le avec `torch.save`, rechargez-le dans un nouveau modèle et mesurez **une fois** l'exactitude de test.
9. **Créer : la robustesse.** Refaites l'étape 8 avec 5 graines. Donnez la moyenne et l'écart-type de l'exactitude de test et de l'époque retenue.

### Résultat attendu

- 2 410 paramètres ; le premier poids a la forme $(32, 64)$ ; la perte initiale vaut environ 2,3, proche de $\log 10$.
- Autograd et votre rétropropagation diffèrent d'environ $6 \times 10^{-17}$ en float64 et $3 \times 10^{-8}$ en float32.
- SGD ($\eta = 0{,}1$) avec l'initialisation par défaut : 58,7 % après une époque, 86,1 % après 5, 94,6 % après 10, 96,3 % après 30. La semaine 24, avec l'initialisation de He, donnait 63,3 % après une époque et 97,0 % après 30.
- Optimiseurs, exactitude après 5 et 30 époques : SGD avec momentum 90,9 % et 96,5 % ; Adam ($10^{-3}$) 87,0 % et 95,7 % ; Adam ($10^{-2}$) 94,8 % et 96,7 %.
- Avec validation (graine 0) : la perte de validation est minimale à l'époque 23 (0,143), puis remonte jusqu'à 0,167 à l'époque 50, alors que la perte d'entraînement tombe à 0,004. Le modèle de l'époque 23 atteint 96,5 % sur le test.
