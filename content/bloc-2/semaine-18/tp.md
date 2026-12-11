## TP — Comparer des classifieurs sur des chiffres manuscrits

**Objectif :** sur les chiffres manuscrits de scikit-learn, comparer honnêtement un modèle de référence, un bayésien naïf, des k plus proches voisins, une régression logistique et des SVM linéaire et à noyau ; découvrir un cas où la standardisation nuit ; régler les meilleurs modèles et analyser leurs dernières erreurs.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-2/semaine-18.ipynb` dans votre dépôt.
2. **Les données.** Chargez `X, y = load_digits(return_X_y=True)`. Affichez dix images ($8 \times 8$ pixels, intensités de 0 à 16) avec leur étiquette. Gardez 30 % pour le test (`train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)`). Prédisez l'exactitude d'un `DummyClassifier`.
3. **Le grand comparatif.** Avec une validation croisée `StratifiedKFold(5, shuffle=True, random_state=0)` sur l'entraînement, évaluez :
   - un `DummyClassifier` ;
   - un `MultinomialNB` ;
   - un 5-plus-proches-voisins standardisé ;
   - une régression logistique standardisée (`max_iter=2000`) ;
   - une SVM linéaire standardisée (`SVC(kernel="linear")`) ;
   - une SVM à noyau gaussien standardisée (`SVC()`).

   Avant d'exécuter, classez ces six modèles du moins bon au meilleur. Affichez la moyenne et l'écart-type des scores.

4. **Standardiser ou pas ?** Prédisez l'effet de la standardisation sur le 5-plus-proches-voisins et la SVM gaussienne, puis évaluez les deux modèles **sans** `StandardScaler`. Calculez l'écart-type de chaque pixel sur l'entraînement : combien de pixels ont un écart-type inférieur à 0,5 ? Expliquez le résultat.
5. **Régler.** Prédisez la meilleure valeur de $k$, puis cherchez-la par `GridSearchCV` parmi 1, 3, 5, 7 et 9 pour des k plus proches voisins non standardisés. Faites de même pour une SVM gaussienne non standardisée, avec $C \in \{1, 10, 100\}$ et $\gamma \in \{\text{"scale"}, 0{,}0003, 0{,}001, 0{,}003\}$.
6. **Le test, une fois.** Choisissez le meilleur modèle en validation croisée, entraînez-le sur tout l'entraînement et mesurez son exactitude sur le test. Prédisez d'abord le nombre d'erreurs sur les 540 images. Affichez la matrice de confusion et les images mal classées : sont-elles ambiguës pour vous aussi ?
7. **Le coût du modèle.** Combien de vecteurs de support la SVM utilise-t-elle ? Que doit garder en mémoire un 1-plus-proche-voisin ? Lequel des deux serait le plus rapide à prédire sur un million d'images, et pourquoi ?
8. Publiez le notebook dans votre dépôt.

### Résultat attendu

- Il y a 1 797 images : 1 257 pour l'entraînement, 540 pour le test. Les dix chiffres sont à peu près équilibrés : le `DummyClassifier` obtient environ 0,101.
- En validation croisée : bayésien naïf multinomial 0,898, régression logistique 0,967, 5-plus-proches-voisins standardisé 0,970, SVM linéaire 0,974, SVM gaussienne 0,977 (écarts-types de 0,002 à 0,012). Tous les modèles sauf le bayésien naïf sont très proches.
- Sans standardisation, le 5-plus-proches-voisins monte à 0,982 et la SVM gaussienne à 0,986. Les pixels ont tous la même unité et la même signification : la standardisation n'apporte rien, et elle nuit. Douze pixels, surtout sur les bords, ont un écart-type inférieur à 0,5 (quatre sont même constants) : la standardisation gonfle leurs minuscules variations au même niveau que les pixels du centre, qui portent l'information. Standardiser sert à mettre des unités différentes à égalité, pas à traiter des pixels.
- Le meilleur $k$ est 1 (0,984) : les chiffres d'un même scripteur se ressemblent beaucoup, et le voisin le plus proche suffit. La meilleure SVM gaussienne non standardisée utilise $C = 1$ et $\gamma = 0{,}001$ (0,986), très proche du $\gamma$ choisi par l'option `"scale"` (environ 0,00043).
- Sur le test, la SVM obtient **0,993** : 4 erreurs sur 540, dont deux 8 pris pour des 1. Le 1-plus-proche-voisin obtient 0,983. Les images mal classées sont souvent des chiffres mal formés ou coupés.
- La SVM garde 643 vecteurs de support, soit plus de la moitié des images d'entraînement : avec dix classes et le vote « un contre un », beaucoup de points se retrouvent près d'une des 45 frontières. Le 1-plus-proche-voisin garde les 1 257 images et calcule une distance à chacune pour chaque prédiction. Les deux deviennent lents sur de très gros volumes ; c'est l'une des raisons du succès des modèles paramétriques (régression logistique, réseaux de neurones), dont la taille ne dépend pas du nombre d'exemples.
