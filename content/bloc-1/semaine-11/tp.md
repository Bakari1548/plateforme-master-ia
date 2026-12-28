## TP — De la vraisemblance à l'entraînement

**Objectif :** vérifier par simulation les propriétés des estimateurs, puis entraîner de vrais modèles en écrivant seulement leur vraisemblance : une régression logistique sur des données médicales, une régression robuste, et des régressions régularisées.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-1/semaine-11.ipynb` dans votre dépôt.
2. **Le biais de la variance.** Pour $n = 2, 3, \ldots, 30$, simulez 50 000 échantillons de taille $n$ d'une loi $\mathcal{N}(0, 1)$, et tracez en fonction de $n$ la moyenne de `var(ddof=0)` et celle de `var(ddof=1)`. Ajoutez la courbe $\dfrac{n - 1}{n}$. Prédisez la valeur de la première pour $n = 2$.
3. **La loi d'un estimateur.** Simulez 10 000 échantillons de taille 50 d'une loi exponentielle de paramètre $\lambda = 2$, et calculez pour chacun l'estimateur du maximum de vraisemblance $\dfrac{1}{\bar{x}}$. Tracez l'histogramme des 10 000 estimations. Calculez leur moyenne et leur écart-type. Prédisez la forme de l'histogramme.
4. **Une régression logistique écrite à la main.** Chargez `sklearn.datasets.load_breast_cancer` (569 tumeurs, étiquette 1 pour bénigne). Gardez une variable, le rayon moyen (`mean radius`), standardisée. Écrivez l'entropie croisée totale de $\hat{p} = \sigma(w z + b)$, minimisez-la avec `scipy.optimize.minimize`, puis comparez avec `LogisticRegression(C=np.inf)`. Calculez la précision avec le seuil $0{,}5$. Prédisez le signe de $w$.
5. **Quand les données mentent.** Générez 100 points $y = 2x + 1 + \varepsilon$, avec $x$ uniforme sur $[0, 10]$ et $\varepsilon$ normal d'écart-type 1, puis ajoutez 30 à 5 points tirés au hasard. Ajustez une droite par moindres carrés et une droite par erreur absolue (Nelder-Mead). Tracez les deux. Prédisez laquelle restera proche de la vraie droite.
6. **Le chemin de la régularisation.** Sur le jeu `diabetes` standardisé, tracez les 10 coefficients de `Ridge` puis de `Lasso` en fonction de la force de régularisation (`alpha` de $10^{-2}$ à $10^{3}$, en échelle logarithmique). Comptez les coefficients non nuls du lasso pour chaque valeur. Prédisez l'ordre dans lequel le lasso éliminera les variables.
7. Publiez le notebook dans votre dépôt.

### Résultat attendu

- La moyenne de `var(ddof=0)` suit exactement la courbe $\dfrac{n - 1}{n}$ : $0{,}5$ pour $n = 2$, $0{,}97$ pour $n = 30$. Celle de `var(ddof=1)` reste à 1 pour tout $n$.
- L'histogramme des estimations de $\lambda$ est une cloche légèrement dissymétrique, de moyenne environ $2{,}04$ (un petit biais vers le haut) et d'écart-type environ $0{,}30$, proche de $\dfrac{\lambda}{\sqrt{n}} \approx 0{,}28$ : le maximum de vraisemblance est approximativement normal autour de la vraie valeur.
- La régression logistique écrite à la main et scikit-learn trouvent les mêmes paramètres, $w \approx -3{,}64$ et $b \approx 0{,}64$ : plus le rayon est grand, plus la tumeur a de chances d'être maligne. L'entropie croisée moyenne vaut environ $0{,}29$, et la précision environ 88 % avec une seule variable.
- La droite des moindres carrés est tirée vers les points aberrants (environ $y = 2{,}28x + 1{,}14$) ; celle de l'erreur absolue reste proche de la vraie droite (environ $y = 2{,}05x + 0{,}79$).
- Les coefficients de ridge diminuent tous progressivement sans s'annuler. Ceux du lasso s'annulent les uns après les autres ; les derniers à résister sont `bmi` et `s5`, les deux variables les plus utiles pour prédire la progression de la maladie.
