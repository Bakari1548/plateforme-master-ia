## Exercice 1 — Une droite par les équations normales (guidé)

Un agriculteur relève la dose d'engrais $x$ (en sacs par hectare) et le rendement $y$ (en tonnes par hectare) sur quatre parcelles : $(0, 2)$, $(1, 3)$, $(2, 3)$, $(3, 4)$.

1. Écrivez la matrice $A$ et le vecteur $\vec{y}$.
2. Calculez $A^TA$ et $A^T\vec{y}$.
3. Résolvez les équations normales pour trouver $c$ et $m$.
4. Quel rendement le modèle prédit-il pour 4 sacs par hectare ?

### Correction

1. $A = \begin{pmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \\ 1 & 3 \end{pmatrix}$ et $\vec{y} = (2, 3, 3, 4)$.
2. $A^TA = \begin{pmatrix} 4 & 6 \\ 6 & 14 \end{pmatrix}$ et $A^T\vec{y} = \begin{pmatrix} 12 \\ 0 + 3 + 6 + 12 \end{pmatrix} = \begin{pmatrix} 12 \\ 21 \end{pmatrix}$.
3. Déterminant : $4 \times 14 - 6 \times 6 = 20$. Donc $c = \dfrac{14 \times 12 - 6 \times 21}{20} = \dfrac{42}{20} = 2{,}1$ et $m = \dfrac{4 \times 21 - 6 \times 12}{20} = \dfrac{12}{20} = 0{,}6$. La droite est $y = 2{,}1 + 0{,}6\,x$.
4. $2{,}1 + 0{,}6 \times 4 = 4{,}5$ tonnes par hectare. Prudence toutefois : 4 sacs est en dehors des doses observées, et le rendement ne grimpe pas indéfiniment.

## Exercice 2 — Vérifier une régression (à compléter)

On reprend l'exercice 1 et sa droite $y = 2{,}1 + 0{,}6\,x$.

1. Complétez les prédictions : $\hat{y} = (2{,}1;\ \ldots;\ \ldots;\ \ldots)$, puis les résidus $\vec{r} = \vec{y} - \hat{y}$.
2. Vérifiez que la somme des résidus est nulle, et que $\sum_i x_i r_i = 0$.
3. Calculez la somme des carrés des résidus.
4. Comparez avec la droite $y = 2 + 0{,}7\,x$ : sa somme des carrés est-elle plus grande ou plus petite ?

### Correction

1. $\hat{y} = (2{,}1;\ 2{,}7;\ 3{,}3;\ 3{,}9)$ et $\vec{r} = (-0{,}1;\ 0{,}3;\ -0{,}3;\ 0{,}1)$.
2. $-0{,}1 + 0{,}3 - 0{,}3 + 0{,}1 = 0$ ✓ et $0 \times (-0{,}1) + 1 \times 0{,}3 + 2 \times (-0{,}3) + 3 \times 0{,}1 = 0{,}3 - 0{,}6 + 0{,}3 = 0$ ✓. Ce sont les deux équations normales : les résidus sont orthogonaux aux deux colonnes de $A$.
3. $0{,}01 + 0{,}09 + 0{,}09 + 0{,}01 = 0{,}2$.
4. Prédictions $(2;\ 2{,}7;\ 3{,}4;\ 4{,}1)$, résidus $(0;\ 0{,}3;\ -0{,}4;\ -0{,}1)$, somme des carrés $0 + 0{,}09 + 0{,}16 + 0{,}01 = 0{,}26$ : plus grande. Aucune droite ne fait mieux que celle des moindres carrés.

## Exercice 3 — Deux caractéristiques (libre)

On veut prédire le prix $y$ d'un logement (en millions de francs CFA) à partir de sa surface $x_1$ (en dizaines de m²) et de son nombre de pièces $x_2$ :

| $x_1$ | 5   | 7   | 8   | 10  | 12  |
| ----- | --- | --- | --- | --- | --- |
| $x_2$ | 2   | 3   | 3   | 4   | 5   |
| $y$   | 20  | 27  | 30  | 37  | 45  |

1. Écrivez la matrice $A$ (trois colonnes) et résolvez le problème avec `np.linalg.lstsq`.
2. Interprétez les coefficients obtenus.
3. Que donnerait la régression si l'on ajoutait une colonne « surface en m² », égale à $10\,x_1$ ? Testez avec `np.linalg.lstsq` et regardez le rang renvoyé.

### Correction

1. `A = np.column_stack([np.ones(5), x1, x2])` puis `np.linalg.lstsq(A, y, rcond=None)` donne environ $c \approx 2{,}27$, $m_1 \approx 2{,}73$ et $m_2 \approx 1{,}93$.
2. À nombre de pièces égal, 10 m² de plus ajoutent environ 2,7 millions ; à surface égale, une pièce de plus ajoute environ 1,9 million ; le terme constant n'a pas de sens physique (un logement de surface nulle), il sert seulement à bien placer le plan.
3. La nouvelle colonne est un multiple de $x_1$ : les colonnes de $A$ sont liées, $A^TA$ n'est plus inversible, et le rang renvoyé par `lstsq` vaut 3 au lieu de 4. NumPy renvoie quand même une solution (celle de plus petite norme), mais la répartition entre les deux colonnes de surface n'a plus de sens : l'information est en double.
