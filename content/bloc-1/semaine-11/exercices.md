## Exercice 1 — Série mélangée : deux thermomètres

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et des rappels des semaines 5, 7, 8 et 9.

Deux thermomètres mesurent la même température $\theta$. Le thermomètre A est sans biais, avec un écart-type de 2 °C. Le thermomètre B indique en moyenne 0,5 °C de trop, avec un écart-type de 1 °C. Leurs erreurs sont indépendantes.

1. Calculez l'erreur quadratique moyenne de chaque thermomètre. Lequel préférer ?
2. On prend la moyenne des deux mesures. Calculez son biais, sa variance et son erreur quadratique moyenne.
3. Que conclure sur la recherche d'un estimateur « sans biais à tout prix » ?

### Correction

1. A : $0^2 + 2^2 = 4$. B : $0{,}5^2 + 1^2 = 1{,}25$. Le thermomètre B, pourtant biaisé, est trois fois plus précis.
2. Biais : $\dfrac{0 + 0{,}5}{2} = 0{,}25$. Variance : $\dfrac{4 + 1}{4} = 1{,}25$ (semaine 9). EQM : $0{,}0625 + 1{,}25 \approx 1{,}31$ : un peu moins bon que B seul, car A est trop bruité.
3. Ce qui compte, c'est l'erreur totale, $\text{biais}^2 + \text{variance}$. Un petit biais vaut mieux qu'une grande variance.

## Exercice 2 — Série mélangée : des appels par jour

Un standard a reçu, sur 7 jours, $3, 5, 2, 4, 6, 4, 4$ appels.

1. On modélise le nombre d'appels par une loi de Poisson. Donnez l'estimation du maximum de vraisemblance de $\lambda$.
2. Avec ce modèle, quelle est la probabilité d'un jour sans appel (semaine 9) ?
3. Pour une loi de Poisson, l'espérance et la variance sont égales. Calculez la variance corrigée des données. Le modèle semble-t-il adapté ?

### Correction

1. $\hat{\lambda} = \bar{x} = \dfrac{28}{7} = 4$.
2. $P(X = 0) = e^{-4} \approx 0{,}018$.
3. La variance corrigée vaut $\dfrac{10}{6} \approx 1{,}67$, bien moins que 4 : les appels sont plus réguliers qu'une loi de Poisson ne le prévoit. Avec seulement 7 jours, on ne peut pas trancher, mais c'est un signal à surveiller.

## Exercice 3 — Série mélangée : le gradient de l'entropie croisée

On reprend les dix étudiants du cours 3 (heures de révision $0{,}5$ à 5, réussites $0, 0, 0, 0, 1, 0, 1, 1, 1, 1$) et le modèle $\hat{p}_i = \sigma(w\,x_i + b)$, avec la perte d'entropie croisée totale.

1. Rappelez le gradient de cette perte par rapport à $w$ et à $b$ (semaine 7).
2. Calculez-le au point de départ $w = 0$, $b = 0$.
3. Dans quel sens un pas de descente de gradient fait-il bouger $w$ ? Est-ce cohérent ?

### Correction

1. $\dfrac{\partial L}{\partial w} = \sum_i (\hat{p}_i - y_i)\,x_i$ et $\dfrac{\partial L}{\partial b} = \sum_i (\hat{p}_i - y_i)$.
2. Avec $w = b = 0$, tous les $\hat{p}_i$ valent $0{,}5$. $\dfrac{\partial L}{\partial b} = 5 \times 0{,}5 - 5 \times 0{,}5 = 0$, et $\dfrac{\partial L}{\partial w} = 0{,}5 \times 27{,}5 - (2{,}5 + 3{,}5 + 4 + 4{,}5 + 5) = 13{,}75 - 19{,}5 = -5{,}75$.
3. Le gradient par rapport à $w$ est négatif : la descente **augmente** $w$. C'est cohérent : réviser davantage augmente les chances de réussite, et le modèle doit apprendre une pente positive (il trouvera $w \approx 2{,}6$).

## Exercice 4 — Série mélangée : la force de la régularisation

On reprend les salaires de la semaine 5 ($x = 1, 2, 3, 4$ ; $y = 2, 3, 5, 6$, matrice $A$ avec une colonne de 1 et une colonne de $x$). La régression ridge a pour solution $\vec{\theta} = (A^TA + \lambda I)^{-1}A^T\vec{y}$ (semaine 8).

1. Calculez $\vec{\theta}$ pour $\lambda = 10$, sachant que $A^TA = \begin{pmatrix} 4 & 10 \\ 10 & 30 \end{pmatrix}$ et $A^T\vec{y} = (16, 47)$.
2. Comparez avec $\lambda = 0$, qui donne $(0{,}5;\ 1{,}4)$, et $\lambda = 1$, qui donne environ $(0{,}47;\ 1{,}36)$.
3. Que devient $\vec{\theta}$ quand $\lambda$ devient très grand ? Quel a priori cela traduit-il ?

### Correction

1. On résout $\begin{pmatrix} 14 & 10 \\ 10 & 40 \end{pmatrix}\vec{\theta} = (16, 47)$ : le déterminant vaut 460, et $\vec{\theta} = \dfrac{1}{460}(40 \times 16 - 10 \times 47,\ -10 \times 16 + 14 \times 47) = \left(\dfrac{170}{460}, \dfrac{498}{460}\right) \approx (0{,}37;\ 1{,}08)$.
2. Plus $\lambda$ augmente, plus les deux coefficients rétrécissent vers 0 : la pente passe de $1{,}4$ à $1{,}36$, puis à $1{,}08$.
3. Quand $\lambda \to \infty$, $\vec{\theta} \to \vec{0}$ : la pénalité écrase tout. Cela correspond à un a priori normal d'écart-type $\tau$ minuscule ($\lambda = \sigma^2 / \tau^2$) : on serait certain que les coefficients sont nuls, et les données ne pourraient plus nous convaincre du contraire.
