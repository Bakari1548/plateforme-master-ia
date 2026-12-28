## Exercice 1 — Diagonaliser une matrice symétrique (guidé)

Soit $S = \begin{pmatrix} 5 & 2 \\ 2 & 2 \end{pmatrix}$.

1. Vérifiez que $S$ est symétrique. Ses valeurs propres sont 6 et 1 (exercice 1 du cours 1) : donnez des vecteurs propres de norme 1.
2. Écrivez $Q$ et $\Lambda$, puis vérifiez que $Q^TQ = I$.
3. Vérifiez que $Q\Lambda Q^T = S$ avec NumPy.
4. $S$ est-elle définie positive ?

### Correction

1. La case $(1, 2)$ et la case $(2, 1)$ valent toutes deux 2. Vecteurs propres : $(2, 1)$ pour 6 et $(1, -2)$ pour 1 ; normalisés, $\tfrac{1}{\sqrt{5}}(2, 1)$ et $\tfrac{1}{\sqrt{5}}(1, -2)$.
2. $Q = \dfrac{1}{\sqrt{5}}\begin{pmatrix} 2 & 1 \\ 1 & -2 \end{pmatrix}$ et $\Lambda = \begin{pmatrix} 6 & 0 \\ 0 & 1 \end{pmatrix}$. $Q^TQ = \tfrac{1}{5}\begin{pmatrix} 4 + 1 & 2 - 2 \\ 2 - 2 & 1 + 4 \end{pmatrix} = I$ ✓.
3. `np.allclose(Q @ L @ Q.T, S)` renvoie `True`.
4. Oui : ses deux valeurs propres, 6 et 1, sont strictement positives.

## Exercice 2 — Lire une forme quadratique (à compléter)

Soit $q(x, y) = x^2 + 6xy + y^2$.

1. Complétez la matrice symétrique associée : $S = \begin{pmatrix} 1 & \ldots \\ \ldots & 1 \end{pmatrix}$.
2. Calculez ses valeurs propres.
3. Que vaut $q$ en $(1, 1)$ ? En $(1, -1)$ ? Concluez sur la nature du point $(0, 0)$.

### Correction

1. Le terme croisé $6xy$ se partage en deux : $S = \begin{pmatrix} 1 & 3 \\ 3 & 1 \end{pmatrix}$.
2. $(1 - \lambda)^2 - 9 = 0$, donc $1 - \lambda = \pm 3$ : $\lambda = 4$ ou $\lambda = -2$.
3. $q(1, 1) = 1 + 6 + 1 = 8 > 0$ et $q(1, -1) = 1 - 6 + 1 = -4 < 0$. Valeurs propres de signes différents : $S$ est indéfinie, et $(0, 0)$ est un col (une selle), ni un minimum ni un maximum.

## Exercice 3 — La covariance de vraies mesures (libre)

On mesure la taille (en cm) et la masse (en kg) de six élèves :

| Taille | 150 | 155 | 160 | 165 | 170 | 175 |
| ------ | --- | --- | --- | --- | --- | --- |
| Masse  | 45  | 50  | 52  | 58  | 61  | 66  |

1. Calculez la matrice de covariance avec `np.cov(taille, masse)`. Vérifiez qu'elle est symétrique.
2. Calculez ses valeurs et vecteurs propres avec `np.linalg.eigh`. Quelle part de la variance totale porte la plus grande valeur propre ?
3. Interprétez le vecteur propre principal.

### Correction

1. `np.cov` donne environ $\begin{pmatrix} 87{,}5 & 72 \\ 72 & 59{,}9 \end{pmatrix}$ : les cases hors diagonale sont égales.
2. Les valeurs propres valent environ $0{,}37$ et $147{,}0$. La plus grande porte $147{,}0 / (147{,}0 + 0{,}37) \approx 99{,}7\,\%$ de la variance totale.
3. Le vecteur propre principal vaut environ $(0{,}77;\ 0{,}64)$ : taille et masse augmentent ensemble. Presque toute l'information des deux mesures tient dans une seule direction, « la corpulence ». C'est ce que l'ACP exploitera au cours 5.
