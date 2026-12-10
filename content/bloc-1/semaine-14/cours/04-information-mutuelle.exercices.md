## Exercice 1 — Ce qu'un test médical apprend (guidé)

Une maladie touche 10 % d'une population. Un test est positif chez 90 % des malades et chez 20 % des personnes saines. On note $X$ l'état (malade ou sain) et $Y$ le résultat du test.

1. Construisez la loi jointe de $(X, Y)$ et les deux lois marginales.
2. Calculez $H(X)$.
3. Calculez $I(X ; Y)$ avec la formule $\sum p(x, y)\log_2\dfrac{p(x, y)}{p(x)p(y)}$. Quelle fraction de l'incertitude sur l'état le test élimine-t-il ?

### Correction

1. Malade et positif : $0{,}1 \times 0{,}9 = 0{,}09$ ; malade et négatif : $0{,}01$ ; sain et positif : $0{,}9 \times 0{,}2 = 0{,}18$ ; sain et négatif : $0{,}72$. Marginales : $X$ : $(0{,}1 \,;\, 0{,}9)$ ; $Y$ : $(0{,}27 \,;\, 0{,}73)$.
2. $H(X) = H(0{,}1 \,;\, 0{,}9) \approx 0{,}469$ bit.
3. $I(X ; Y) \approx 0{,}145$ bit, soit environ 31 % de l'incertitude de départ. Le test est utile, mais loin d'être décisif : avec 20 % de faux positifs, un test positif ne donne qu'une probabilité de maladie de $\dfrac{0{,}09}{0{,}27} = \dfrac{1}{3}$ (semaine 9).

## Exercice 2 — Le premier dé et la somme (à compléter)

On lance deux dés équilibrés. $X$ est le résultat du premier dé, $S$ la somme des deux.

1. Si l'on connaît $X$, quelle est la loi de $S$ ? Déduisez-en $H(S \mid X)$.
2. Avec $H(S) \approx 3{,}274$ bits (cours 1, exercice 1), calculez $I(X ; S)$.
3. Complétez le code, qui construit la loi jointe et calcule l'information mutuelle :

```python
import numpy as np

J = np.zeros((6, 11))                      # lignes : premier dé ; colonnes : somme de 2 à 12
for a in range(1, 7):
    for b in range(1, 7):
        J[a - 1, a + b - 2] += 1 / 36
px, ps = J.sum(axis=1), J.sum(axis=0)
masque = J > 0
I = ...                                    # somme de J log2(J / (px ps)) sur les cases non nulles
print(round(I, 3))
```

### Correction

1. Connaissant $X = a$, la somme est $a + B$, uniforme sur 6 valeurs : $H(S \mid X) = \log_2 6 \approx 2{,}585$ bits.
2. $I(X ; S) = H(S) - H(S \mid X) \approx 3{,}274 - 2{,}585 = 0{,}689$ bit.
3. `I = np.sum(J[masque] * np.log2(J[masque] / np.outer(px, ps)[masque]))` affiche 0,689.

## Exercice 3 — Sélectionner des variables (libre)

1. Sur `load_breast_cancer`, calculez l'information mutuelle de chaque variable avec la cible (`mutual_info_classif(..., random_state=0)`) et la valeur absolue de la corrélation de chaque variable avec la cible. Les deux classements se ressemblent-ils ?
2. Entraînez une régression logistique (avec standardisation) en ne gardant que les 5 meilleures variables selon l'information mutuelle, puis 5 variables tirées au hasard. Comparez les précisions en validation croisée à 5 plis.
3. Pourquoi les 5 meilleures variables ne forment-elles pas forcément le meilleur groupe de 5 ?

### Correction

1. Les deux classements se ressemblent beaucoup sur ces données : les variables de taille (`worst perimeter`, `worst area`, `worst radius`, `worst concave points`, `mean concave points`…) sont en tête dans les deux cas. Ici, les relations sont presque monotones, donc la corrélation les voit aussi.
2. Les 5 meilleures variables selon l'information mutuelle donnent environ 94,9 % de précision. Avec 5 variables au hasard (graine `default_rng(0)`), on obtient selon le tirage entre 82 % et 95 % : certains tirages font aussi bien, d'autres bien moins. L'information mutuelle donne un bon groupe sans chercher au hasard, mais pas forcément le meilleur.
3. Parce que l'information mutuelle juge chaque variable seule : le pire périmètre, la pire aire et le pire rayon disent presque la même chose. Un groupe de variables **complémentaires** (une de taille, une de forme, une de texture) peut faire mieux qu'un groupe de variables redondantes.
