## TP — Transformer le plan et résoudre des systèmes

**Objectif :** voir les matrices agir sur le plan, coder le pivot de Gauss, et vérifier par le calcul le lien entre déterminant et aire.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-1/semaine-04.ipynb` dans votre dépôt.
2. **Transformer le plan.** Écrivez une fonction `dessiner(A, titre)` qui trace, côte à côte, le quadrillage et le carré unité avant et après la transformation `A` (cours 1). Prédisez d'abord ce que font, puis vérifiez sur le dessin :
   $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$, $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$, $\begin{pmatrix} 2 & 0 \\ 0 & -1 \end{pmatrix}$ et $\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$.
3. **L'ordre compte.** Appliquez à une petite forme asymétrique (une lettre F, par exemple) la rotation de 90° puis la symétrie par rapport à l'axe x, puis l'inverse (cours 2). Affichez les deux résultats et expliquez la différence en une phrase.
4. **Le pivot de Gauss.** Reprenez la fonction `gauss` du cours 3 et testez-la sur 100 systèmes $5 \times 5$ tirés au hasard (`rng.normal(size=(5, 5))`). Vérifiez avec `np.allclose` que vous trouvez toujours la même solution que `np.linalg.solve`.
5. **Déterminant et aire.** Pour 5 matrices $2 \times 2$ au hasard, calculez l'aire du parallélogramme image du carré unité avec la formule du lacet (_shoelace_) : pour des sommets $(x_1, y_1), \ldots, (x_4, y_4)$ pris dans l'ordre, l'aire vaut $\frac{1}{2}\left|\sum_i (x_i y_{i+1} - x_{i+1} y_i)\right|$. Comparez avec `abs(np.linalg.det(A))`.
6. **Rang et noyau.** Pour la matrice $\begin{pmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \\ 7 & 8 & 9 \end{pmatrix}$, calculez le rang et une base du noyau (`scipy.linalg.null_space`). Vérifiez le théorème du rang et que le vecteur trouvé est bien envoyé sur $\vec{0}$.
7. Publiez le notebook dans votre dépôt.

### Résultat attendu

- Les quatre dessins correspondent à vos prédictions : rotation, cisaillement, symétrie avec étirement, et écrasement sur une droite pour la dernière matrice.
- `gauss` donne les mêmes solutions que `np.linalg.solve` sur les 100 systèmes.
- Pour chaque matrice, l'aire calculée par la formule du lacet égale $|\det A|$ aux erreurs d'arrondi près.
- Le rang vaut 2, le noyau est dirigé par un vecteur proportionnel à $(1, -2, 1)$, et $2 + 1 = 3$.
