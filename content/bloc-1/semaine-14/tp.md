## TP — Un classifieur de chiffres écrit à la main

**Objectif :** entraîner une régression softmax sur des images de chiffres manuscrits avec votre propre descente de gradient et votre propre entropie croisée, puis utiliser l'entropie pour repérer les erreurs, la température pour régler la confiance d'un modèle, et l'information mutuelle pour trouver les pixels utiles. Ce TP rassemble presque tout le bloc : matrices, gradient, probabilités, vraisemblance, optimisation et information.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-1/semaine-14.ipynb` dans votre dépôt.
2. **Les données.** Chargez `load_digits` (1 797 images de $8 \times 8$ pixels, chiffres de 0 à 9), divisez les pixels par 16 pour les ramener entre 0 et 1, puis séparez 30 % de test (`train_test_split(..., test_size=0.3, random_state=0, stratify=y)`). Affichez quelques images avec `plt.imshow`.
3. **La régression softmax.** Avec une matrice de poids $W$ ($64 \times 10$) et un biais $b$ (10 valeurs), tous nuls au départ, les scores sont $XW + b$ et les probabilités leur softmax (stabilisée en soustrayant le maximum de chaque ligne). Écrivez la perte d'entropie croisée moyenne et son gradient, $\dfrac{1}{n}X^\top(Q - Y)$ pour $W$, où $Y$ contient les étiquettes en one-hot. Faites 500 pas de descente avec $\eta = 0{,}5$ et tracez la courbe de perte. Prédisez la perte à l'étape 0.
4. **Évaluation.** Calculez la perte et la précision sur le test. Comparez avec `LogisticRegression(C=1e6, max_iter=5000)` de scikit-learn. Donnez l'intervalle de confiance à 95 % de votre précision (semaine 12).
5. **L'entropie des prédictions.** Calculez l'entropie (en bits) de chaque loi prédite sur le test. Comparez l'entropie moyenne des images bien classées et des images mal classées. Affichez les 8 images les plus incertaines avec leurs probabilités. Prédisez laquelle des deux moyennes sera la plus grande.
6. **La température.** Pour les scores $z = (3 \,;\, 1 \,;\, 0{,}2 \,;\, -1)$, calculez la softmax de $\dfrac{z}{T}$ pour $T \in \{0{,}5 \,;\, 1 \,;\, 2 \,;\, 5\}$, et l'entropie de chaque loi. Prédisez l'effet d'une température élevée.
7. **Les pixels utiles.** Calculez l'information mutuelle entre chacun des 64 pixels et le chiffre (`mutual_info_classif(X, y, random_state=0)`), et affichez-la comme une image $8 \times 8$. Prédisez où se trouvent les pixels inutiles.
8. Publiez le notebook dans votre dépôt.

### Résultat attendu

- À l'étape 0, tous les scores sont nuls, la loi prédite est uniforme, et la perte vaut $\ln 10 \approx 2{,}303$ : c'est la vérification classique d'un classifieur bien branché. Après 500 pas, la perte d'entraînement descend vers 0,17.
- Sur le test, la perte vaut environ 0,19 et la précision environ 96,1 % (scikit-learn : 96,3 %). Sur 540 images de test, l'intervalle de confiance vaut environ $[94{,}5 \,\% \,;\, 97{,}7 \,\%]$ : les deux modèles sont indiscernables.
- Les images bien classées ont une entropie moyenne d'environ 0,57 bit, les 21 images mal classées d'environ 1,73 bit : le modèle « sait » souvent qu'il hésite. Les images les plus incertaines sont des chiffres mal écrits, souvent des 1, des 8 ou des 9 ambigus.
- La température étale ou concentre la loi : avec $T = 0{,}5$, la loi vaut environ $(0{,}978 \,;\, 0{,}018 \,;\, 0{,}004 \,;\, 0)$ et son entropie 0,17 bit ; avec $T = 1$, 0,89 bit ; avec $T = 2$, 1,62 bit ; avec $T = 5$, 1,94 bit, proche du maximum $\log_2 4 = 2$. C'est le réglage de la créativité d'un modèle de langage : plus la température est haute, plus les choix sont variés.
- L'image de l'information mutuelle est sombre sur les bords, en particulier les colonnes de gauche et de droite, où les pixels sont presque toujours blancs : 9 pixels apportent moins de 0,01 nat. Les pixels les plus informatifs, au centre, atteignent environ 0,45 nat.
