## Exercice 1 — Heures de révision et notes (guidé)

Cinq étudiants ont révisé $x = 1, 2, 3, 4, 5$ heures, et obtenu les notes $y = 8, 10, 9, 13, 15$.

1. Calculez les moyennes, puis les écarts à la moyenne de $x$ et de $y$.
2. Calculez $\text{Cov}(x, y)$, $\text{Var}(x)$ et $\text{Var}(y)$ (en divisant par $n$).
3. Calculez la corrélation, puis la pente de la droite des moindres carrés.

### Correction

1. $\bar{x} = 3$ et $\bar{y} = 11$. Écarts de $x$ : $-2, -1, 0, 1, 2$ ; écarts de $y$ : $-3, -1, -2, 2, 4$.
2. Produits : $6, 1, 0, 2, 8$, donc $\text{Cov} = \dfrac{17}{5} = 3{,}4$. $\text{Var}(x) = \dfrac{10}{5} = 2$ et $\text{Var}(y) = \dfrac{9 + 1 + 4 + 4 + 16}{5} = 6{,}8$.
3. $\rho = \dfrac{3{,}4}{\sqrt{2 \times 6{,}8}} \approx 0{,}92$ : forte relation linéaire positive. Pente : $\dfrac{3{,}4}{2} = 1{,}7$ point par heure de révision.

## Exercice 2 — Diversifier un placement (à compléter)

Deux placements ont des rendements annuels $X$ et $Y$, d'écarts-types $0{,}2$ et $0{,}3$, et de corrélation $-0{,}4$. On place la moitié de son argent dans chacun : le rendement total est $R = 0{,}5X + 0{,}5Y$.

1. Complétez : $\text{Cov}(X, Y) = -0{,}4 \times \ldots \times \ldots = \ldots$
2. Montrez que $\text{Var}(R) = 0{,}25\,\text{Var}(X) + 0{,}25\,\text{Var}(Y) + 2 \times 0{,}25\,\text{Cov}(X, Y)$, puis calculez l'écart-type de $R$.
3. Comparez avec les écarts-types de $X$ et de $Y$. Que se passerait-il avec une corrélation de $+1$ ?

### Correction

1. $\text{Cov}(X, Y) = -0{,}4 \times 0{,}2 \times 0{,}3 = -0{,}024$.
2. Par la formule de la variance d'une somme et $\text{Var}(aX) = a^2\text{Var}(X)$ : $\text{Var}(R) = 0{,}25 \times 0{,}04 + 0{,}25 \times 0{,}09 + 0{,}5 \times (-0{,}024) = 0{,}01 + 0{,}0225 - 0{,}012 = 0{,}0205$, et $\sigma_R \approx 0{,}143$.
3. Le risque du mélange est plus petit que celui de chacun des deux placements : leurs variations se compensent en partie. Avec $\rho = 1$, on aurait $\sigma_R = 0{,}5 \times 0{,}2 + 0{,}5 \times 0{,}3 = 0{,}25$, sans aucune réduction. Ceci n'est pas un conseil financier, mais l'illustration d'une formule.

## Exercice 3 — Explorer un vrai jeu de données (libre)

Chargez `load_diabetes(scaled=False, as_frame=True).frame` de scikit-learn.

1. Calculez la matrice de corrélation des 10 variables d'entrée (sans `target`) et affichez-la sous forme de carte de chaleur avec `plt.imshow`.
2. Quelle paire de variables est la plus corrélée ? Et la plus anticorrélée ?
3. Pourquoi deux variables très corrélées posent-elles problème à une régression linéaire ? Reliez votre réponse au conditionnement de la semaine 8.

### Correction

1. `corr = donnees.drop(columns="target").corr()`, puis `plt.imshow(corr, cmap="coolwarm", vmin=-1, vmax=1)` avec `plt.colorbar()`.
2. La paire la plus corrélée est `s1` et `s2` (deux mesures de cholestérol), avec $\rho \approx 0{,}90$. La plus anticorrélée est `s3` et `s4`, avec $\rho \approx -0{,}74$.
3. Deux colonnes presque proportionnelles rendent la matrice $A^TA$ presque singulière : une de ses valeurs propres est très petite, le conditionnement est très grand, et les coefficients deviennent instables (de petites variations des données les font beaucoup bouger). C'est la **colinéarité** ; la régression ridge (semaine 8) ou l'ACP (semaine 6) y remédient.
