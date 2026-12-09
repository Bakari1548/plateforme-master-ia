## TP — Explorer un paysage d'erreur et le descendre

**Objectif :** visualiser des fonctions de deux variables, calculer et vérifier leurs gradients, trouver leurs points critiques, puis écrire une descente de gradient et l'appliquer à une vraie régression.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-1/semaine-07.ipynb` dans votre dépôt.
2. **Taylor en images.** Tracez $\cos x$ sur $[-6, 6]$ avec ses approximations de Taylor autour de 0 d'ordre 2, 4 et 6 : $1 - \dfrac{x^2}{2} + \dfrac{x^4}{24} - \dfrac{x^6}{720}$. Prédisez jusqu'où chacune suit la courbe.
3. **Le bon pas.** Écrivez `gradient_numerique(f, a, h)` (cours 5). Sur $f(x) = \sin x$ en $a = 1$, tracez en échelle log-log l'erreur des différences avant et centrée pour $h$ allant de $10^{-1}$ à $10^{-15}$. Prédisez les deux valeurs de $h$ les plus précises.
4. **Un paysage à plusieurs creux.** La fonction de Himmelblau, $f(x, y) = (x^2 + y - 11)^2 + (x + y^2 - 7)^2$, sert à tester les algorithmes d'optimisation. Tracez ses lignes de niveau sur $[-5, 5]^2$ (`plt.contour`, avec des niveaux espacés de façon logarithmique), puis ajoutez le champ de gradients avec `plt.quiver`. Prédisez combien de minima vous allez voir.
5. **Gradient à la main.** Calculez les dérivées partielles de la fonction de Himmelblau (règle de la chaîne), codez-les, et faites un contrôle de gradient en 5 points au hasard. L'erreur relative doit être inférieure à $10^{-7}$.
6. **Plusieurs départs.** Écrivez une descente de gradient (pas $\eta = 0{,}01$, 2 000 pas) et lancez-la depuis 20 points de départ au hasard. Tracez les chemins sur la carte. Prédisez : arriveront-ils tous au même endroit ? Pour chaque point d'arrivée, vérifiez que le gradient est presque nul et calculez les valeurs propres de la hessienne (avec un gradient numérique du gradient, ou à la main).
7. **Le pas d'apprentissage.** Sur $f(x, y) = x^2 + 10y^2$, depuis $(-5;\ 1{,}5)$, comparez les chemins pour $\eta = 0{,}01$ ; $0{,}05$ ; $0{,}09$ et $0{,}11$ (cours 3). Prédisez lequel est le plus rapide et lequel diverge.
8. **Une vraie régression.** Chargez `sklearn.datasets.load_diabetes(scaled=False)` et gardez une seule variable, l'indice de masse corporelle (`bmi`), pour prédire la progression de la maladie (`target`). Ajustez une droite par descente de gradient sur l'erreur quadratique moyenne, d'abord sur les données brutes, puis après les avoir **standardisées** (moyenne 0, écart-type 1). Comparez le nombre de pas nécessaires et le résultat de `np.linalg.lstsq`.
9. Publiez le notebook dans votre dépôt.

### Résultat attendu

- L'approximation d'ordre 2 de $\cos x$ décroche vers $|x| \approx 1$, celle d'ordre 6 tient jusque vers $|x| \approx 3$ ; toutes finissent par partir à l'infini.
- Les erreurs forment deux V : la différence avant est la plus précise vers $h \approx 10^{-8}$, la différence centrée vers $h \approx 10^{-5}$.
- La fonction de Himmelblau a **quatre minima**, tous à la valeur 0 : $(3, 2)$, $(-2{,}805;\ 3{,}131)$, $(-3{,}779;\ -3{,}283)$ et $(3{,}584;\ -1{,}848)$. Elle a aussi un maximum local vers $(-0{,}271;\ -0{,}923)$ et quatre cols. Les flèches du gradient sont perpendiculaires aux lignes de niveau et s'éloignent des minima.
- Selon leur point de départ, les descentes aboutissent à l'un ou l'autre des quatre minima : chaque minimum a son « bassin ». En chacun, la hessienne a deux valeurs propres positives.
- Sur la vallée étroite, $\eta = 0{,}09$ est le plus rapide (avec un zigzag), $\eta = 0{,}01$ avance très lentement, et $\eta = 0{,}11$ diverge, puisque $|1 - 20 \times 0{,}11| > 1$.
- Sur les données brutes de diabète, l'indice de masse corporelle vaut environ 26 en moyenne : la vallée de l'erreur est très étroite, il faut un pas inférieur à $0{,}0014$ et environ cent mille étapes pour approcher la droite de `lstsq` ($y \approx -117{,}8 + 10{,}23\,x$). Après standardisation, une centaine de pas avec $\eta = 0{,}1$ suffisent. C'est pour cela qu'on standardise les données avant d'entraîner un modèle.
