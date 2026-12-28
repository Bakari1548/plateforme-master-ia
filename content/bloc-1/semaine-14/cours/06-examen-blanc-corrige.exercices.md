## Exercice 1 — Problème 1 : algèbre linéaire (5 points)

On cherche la droite $y = a + bx$ la plus proche, au sens des moindres carrés, des trois points $(0, 1)$, $(1, 3)$ et $(2, 4)$.

1. (1 pt) Écrivez le problème sous la forme $\min \|X\vec{\beta} - \vec{y}\|^2$.
2. (1,5 pt) Écrivez les équations normales et résolvez-les.
3. (1 pt) Calculez le vecteur des résidus et vérifiez qu'il est orthogonal aux colonnes de $X$. Interprétez.
4. (1,5 pt) Des données centrées ont pour covariance $S = \begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$. Donnez ses valeurs propres et vecteurs propres unitaires, la première composante principale et la part de variance qu'elle explique.

### Correction

1. $X = \begin{pmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{pmatrix}$, $\vec{\beta} = \begin{pmatrix} a \\ b \end{pmatrix}$, $\vec{y} = \begin{pmatrix} 1 \\ 3 \\ 4 \end{pmatrix}$. (1 pt : 0,5 pour la colonne de 1, 0,5 pour le reste.)
2. Équations normales $X^TX\vec{\beta} = X^T\vec{y}$, avec $X^TX = \begin{pmatrix} 3 & 3 \\ 3 & 5 \end{pmatrix}$ et $X^T\vec{y} = \begin{pmatrix} 8 \\ 11 \end{pmatrix}$. Le déterminant vaut $15 - 9 = 6$, d'où $a = \dfrac{5 \times 8 - 3 \times 11}{6} = \dfrac{7}{6} \approx 1{,}167$ et $b = \dfrac{3 \times 11 - 3 \times 8}{6} = \dfrac{3}{2}$. (0,5 pour les équations, 1 pour la résolution.)
3. Prédictions $(7/6 ;\ 8/3 ;\ 25/6)$, résidus $\vec{r} = \vec{y} - X\vec{\beta} = (-\tfrac{1}{6} ;\ \tfrac{1}{3} ;\ -\tfrac{1}{6})$. Produits scalaires avec les colonnes : $-\tfrac{1}{6} + \tfrac{1}{3} - \tfrac{1}{6} = 0$ et $0 + \tfrac{1}{3} - \tfrac{1}{3} = 0$ ✓. Le vecteur $X\vec{\beta}$ est la **projection orthogonale** de $\vec{y}$ sur l'espace engendré par les colonnes de $X$ : le résidu est orthogonal à cet espace (semaine 5). (0,5 calcul, 0,5 interprétation.)
4. $\det(S - \lambda I) = (3 - \lambda)^2 - 1$ : $\lambda_1 = 4$, $\lambda_2 = 2$. Vecteurs propres unitaires $\vec{v}_1 = \tfrac{1}{\sqrt{2}}(1, 1)$ et $\vec{v}_2 = \tfrac{1}{\sqrt{2}}(1, -1)$. La première composante est $\vec{v}_1$ : les deux variables varient ensemble. Elle explique $\tfrac{4}{4 + 2} \approx 66{,}7\,\%$ de la variance. (0,5 valeurs propres, 0,5 vecteurs, 0,5 part de variance.)

## Exercice 2 — Problème 2 : calcul différentiel (4 points)

Soit $f(x, y) = x^2 + xy + 2y^2 - 3x$.

1. (1 pt) Calculez le gradient et la hessienne de $f$.
2. (1,5 pt) Trouvez le point critique et sa nature.
3. (1 pt) Effectuez un pas de descente de gradient depuis $(0, 0)$ avec $\eta = 0{,}25$.
4. (0,5 pt) Quelle méthode atteindrait le minimum en un seul pas depuis n'importe quel point ? Pourquoi ?

### Correction

1. $\nabla f = (2x + y - 3 ;\ x + 4y)$ et $H = \begin{pmatrix} 2 & 1 \\ 1 & 4 \end{pmatrix}$. (0,5 + 0,5.)
2. $x + 4y = 0$ donne $x = -4y$ ; puis $-8y + y = 3$, donc $y = -\tfrac{3}{7}$ et $x = \tfrac{12}{7}$. La hessienne a pour trace 6 et pour déterminant 7, tous deux positifs : ses valeurs propres ($3 \pm \sqrt{2}$, soit environ 1,59 et 4,41) sont positives, la hessienne est définie positive. C'est un **minimum**, global puisque $f$ est convexe. Valeur : $f = -\tfrac{18}{7} \approx -2{,}571$. (0,5 point critique, 0,5 nature justifiée, 0,5 valeur ou caractère global.)
3. $\nabla f(0, 0) = (-3, 0)$, donc $(x, y) \leftarrow (0, 0) - 0{,}25 \times (-3, 0) = (0{,}75 ;\ 0)$. On vérifie que $f$ a baissé : $f(0{,}75 ; 0) = 0{,}5625 - 2{,}25 = -1{,}6875 < 0$. (1 pt.)
4. La méthode de Newton : $\vec{x} \leftarrow \vec{x} - H^{-1}\nabla f$. La fonction est quadratique, donc égale à son développement de Taylor à l'ordre 2 : Newton en trouve le minimum exact en un pas (semaine 8). (0,5 pt.)

## Exercice 3 — Problème 3 : probabilités et estimation (5 points)

1. (1,5 pt) Sensibilité 95 %, spécificité 90 %, prévalence 2 %. Quelle est la probabilité d'être malade sachant que le test est positif ?
2. (2 pts) Pannes quotidiennes de loi de Poisson de paramètre $\lambda$ ; on observe 2, 0, 3, 1 et 4. Log-vraisemblance, estimateur du maximum de vraisemblance, valeur, intervalle de confiance approché à 95 % (variance de l'estimateur : $\lambda/n$).
3. (1,5 pt) Combien d'exemples de test faut-il, d'après Hoeffding, pour estimer une exactitude à $\pm 0{,}05$ près avec une probabilité d'au moins 95 % ?

### Correction

1. Formule de Bayes : $P(M \mid +) = \dfrac{0{,}95 \times 0{,}02}{0{,}95 \times 0{,}02 + 0{,}10 \times 0{,}98} = \dfrac{0{,}019}{0{,}117} \approx 0{,}162$. Seulement 16 % des positifs sont malades : la maladie est rare, et les faux positifs, nombreux en valeur absolue, dominent. (1 pt calcul, 0,5 interprétation.)
2. $\ell(\lambda) = \sum_i \big(x_i\ln\lambda - \lambda - \ln x_i!\big) = \left(\sum_i x_i\right)\ln\lambda - n\lambda + \text{constante}$. La dérivée $\dfrac{\sum x_i}{\lambda} - n$ s'annule en $\hat{\lambda} = \bar{x} = \dfrac{10}{5} = 2$ (et la dérivée seconde est négative : c'est un maximum). Variance estimée $\hat{\lambda}/n = 0{,}4$, d'où l'intervalle $2 \pm 1{,}96\sqrt{0{,}4} \approx 2 \pm 1{,}24$, soit environ $[0{,}76 ;\ 3{,}24]$. Avec cinq observations, l'approximation normale est grossière : on le signale. (0,5 log-vraisemblance, 0,5 dérivation, 0,5 valeur, 0,5 intervalle.)
3. On veut $2e^{-2n\varepsilon^2} \leq 0{,}05$, soit $n \geq \dfrac{\ln 40}{2 \times 0{,}0025} \approx 737{,}8$ : **738 exemples** suffisent. (0,5 inégalité, 0,5 inversion, 0,5 valeur.)

## Exercice 4 — Problème 4 : optimisation (3 points)

On minimise $f(x, y) = x^2 + y^2$ sous $x + 2y \geq 5$.

1. (1,5 pt) Conditions KKT, minimum et multiplicateur.
2. (1 pt) Fonction duale et son maximum.
3. (0,5 pt) Pourquoi l'entropie croisée de la régression logistique est-elle convexe, et pourquoi cela compte-t-il ?

### Correction

1. Contrainte $g = 5 - x - 2y \leq 0$, lagrangien $\mathcal{L} = x^2 + y^2 + \lambda(5 - x - 2y)$. Stationnarité : $2x = \lambda$ et $2y = 2\lambda$. Le minimum libre $(0, 0)$ viole la contrainte, donc elle est active : $x + 2y = 5$, soit $\tfrac{\lambda}{2} + 2\lambda = 5$, d'où $\lambda = 2 \geq 0$, $x = 1$, $y = 2$. Minimum $f = 5$ : c'est le point de la droite le plus proche de l'origine. (0,5 conditions, 0,5 résolution, 0,5 vérification de $\lambda \geq 0$.)
2. Pour $\lambda$ fixé, $\mathcal{L}$ est minimal en $x = \lambda/2$, $y = \lambda$ : $d(\lambda) = \dfrac{\lambda^2}{4} + \lambda^2 + \lambda\left(5 - \dfrac{\lambda}{2} - 2\lambda\right) = 5\lambda - \dfrac{5}{4}\lambda^2$. Maximum en $\lambda = 2$, où $d = 5$ : égal au minimum primal. C'est la dualité forte, attendue pour un problème convexe avec un point strictement admissible. (0,5 + 0,5.)
3. Sa hessienne vaut $X^TDX$, avec $D$ diagonale de termes $\hat{p}_i(1 - \hat{p}_i) \geq 0$ : elle est semi-définie positive, la perte est convexe. Tout minimum local est global, et la descente de gradient, avec un taux adapté, ne peut pas rester bloquée dans un mauvais minimum. (0,5 pt.)

## Exercice 5 — Problème 5 : théorie de l'information (3 points)

$p = (\tfrac{1}{2}, \tfrac{1}{4}, \tfrac{1}{4})$, $q = (\tfrac{1}{3}, \tfrac{1}{3}, \tfrac{1}{3})$.

1. (1 pt) Entropie $H(p)$ en bits.
2. (1 pt) Entropie croisée $H(p, q)$ et divergence $D_{KL}(p \,\|\, q)$.
3. (1 pt) Lien entre entropie croisée et maximum de vraisemblance ; sens de la divergence.

### Correction

1. $H(p) = \tfrac{1}{2}\log_2 2 + 2 \times \tfrac{1}{4}\log_2 4 = 0{,}5 + 1 = 1{,}5$ bit. (1 pt.)
2. $H(p, q) = -\sum_i p_i\log_2 q_i = \log_2 3 \approx 1{,}585$ bit, et $D_{KL}(p \,\|\, q) = H(p, q) - H(p) \approx 0{,}085$ bit. (0,5 + 0,5.)
3. Sur $n$ exemples, l'entropie croisée moyenne entre les étiquettes observées et les probabilités du modèle vaut $-\tfrac{1}{n}\sum_i \log q(y_i)$ : c'est l'opposé de la log-vraisemblance moyenne. La minimiser revient donc à maximiser la vraisemblance. La divergence de Kullback-Leibler mesure le nombre moyen de bits perdus en codant des données de loi $p$ avec un code optimisé pour $q$ ; elle est positive, nulle seulement si $p = q$, et n'est pas symétrique. (0,5 + 0,5.)
