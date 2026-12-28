## TP — Régler un entraînement

**Objectif :** entraîner une régression logistique sur 30 variables avec votre propre descente de gradient, étudier l'effet du taux d'apprentissage et de la taille des lots, visualiser les trajectoires du momentum et d'Adam, puis comparer les optimiseurs sur un petit réseau de neurones.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-1/semaine-13.ipynb` dans votre dépôt.
2. **Le taux d'apprentissage.** Chargez `load_breast_cancer`, standardisez les 30 variables et ajoutez une colonne de 1. Écrivez la descente de gradient de la régression logistique (gradient : $\dfrac{1}{n}X^\top(\hat{p} - y)$). Pour $\eta \in \{0{,}01 \,;\, 0{,}1 \,;\, 1 \,;\, 5 \,;\, 10 \,;\, 20\}$, faites 200 étapes depuis des poids nuls et tracez les six courbes de perte sur un même graphique (échelle logarithmique). Calculez aussi la borne théorique $\dfrac{2}{L}$, où $L$ est la plus grande valeur propre de $\dfrac{1}{4n}X^\top X$. Prédisez à partir de quel taux la perte explose.
3. **La taille des lots.** Avec $\eta = 0{,}1$, entraînez le même modèle pendant 20 époques avec des lots de 1, de 32 et de 569 exemples (tout le jeu). Mélangez les exemples à chaque époque (graine `default_rng(0)`). Comparez les pertes finales et le nombre de pas effectués. Prédisez le classement.
4. **Les trajectoires.** Sur la fonction de Rosenbrock $(1 - x)^2 + 100(y - x^2)^2$, depuis $(-1{,}5 \,;\, 2)$, tracez sur les lignes de niveau les 2 000 premiers points de la descente simple ($\eta = 0{,}001$), du momentum ($\beta = 0{,}9$, $\eta = 0{,}0005$) et d'Adam ($\eta = 0{,}05$). Prédisez laquelle arrivera la première près de $(1, 1)$.
5. **Un petit réseau de neurones.** Générez `make_moons(1000, noise=0.2, random_state=0)`. Entraînez `MLPClassifier(hidden_layer_sizes=(16, 16), max_iter=200, random_state=0)` avec `solver="sgd"` (taux 0,01 puis 0,1, momentum 0,9) et `solver="adam"` (taux 0,001 puis 0,01). Tracez les `loss_curve_` et comparez les précisions. Prédisez quel réglage converge le plus vite.
6. Publiez le notebook dans votre dépôt.

### Résultat attendu

- La borne théorique vaut environ 0,60. Pourtant, aucun des taux essayés ne fait exploser la perte : après 200 étapes, elle vaut environ 0,187 pour $\eta = 0{,}01$, 0,085 pour 0,1, 0,055 pour 1, et environ 0,04 pour 5, 10 ou 20. La borne est **prudente** : la courbure $\hat{p}(1 - \hat{p})$ vaut au plus $0{,}25$, mais elle devient bien plus petite dès que le modèle fait des prédictions confiantes. Les données étant presque séparables, la perte continue de baisser lentement.
- Après 20 époques, la perte vaut environ 0,046 avec des lots de 1 (11 380 pas), 0,074 avec des lots de 32 (360 pas) et 0,18 avec le jeu complet (20 pas). À nombre d'époques égal, les petits lots font beaucoup plus de pas et vont beaucoup plus loin.
- La descente simple longe lentement le fond de la banane ; le momentum la parcourt plus vite, en dépassant un peu dans les virages ; Adam rejoint le fond de la vallée très rapidement, puis progresse régulièrement vers $(1, 1)$, qu'il atteint en premier (environ 1 090 étapes, contre environ 1 940 pour le momentum et 9 950 pour la descente simple).
- Le SGD avec momentum à 0,1 et Adam à 0,01 atteignent tous deux environ 96 % de précision et une perte proche de 0,095 en moins de 80 itérations. Adam au taux par défaut de 0,001 est encore loin du but après 200 itérations (perte de 0,17, précision de 93 %) : le taux par défaut n'est pas toujours le bon pour un petit problème.
