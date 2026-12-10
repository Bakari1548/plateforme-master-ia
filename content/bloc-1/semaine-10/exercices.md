## Exercice 1 — Série mélangée : retrouver le paramètre d'une attente

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et des rappels des semaines 6, 8 et 9.

Dans une file d'attente, on constate que 30 % des clients attendent plus de 10 minutes. On suppose que le temps d'attente suit une loi exponentielle.

1. Trouvez le paramètre $\lambda$, sachant que $P(X > 10) = e^{-10\lambda}$.
2. Quel est le temps d'attente moyen ? Et le temps médian ?
3. Combien de clients arrivent en moyenne au guichet par heure, si les arrivées suivent une loi de Poisson de même paramètre (semaine 9) ?

### Correction

1. $e^{-10\lambda} = 0{,}3$ donne $\lambda = -\dfrac{\ln 0{,}3}{10} \approx 0{,}120$ par minute.
2. Moyenne : $\dfrac{1}{\lambda} \approx 8{,}3$ minutes. Médiane : $\dfrac{\ln 2}{\lambda} \approx 5{,}8$ minutes.
3. $0{,}120 \times 60 \approx 7{,}2$ clients par heure en moyenne.

## Exercice 2 — Série mélangée : Bayes avec des densités

Une analyse sanguine donne une valeur qui suit $\mathcal{N}(130, 10^2)$ chez les malades et $\mathcal{N}(100, 15^2)$ chez les personnes saines. 10 % des personnes testées sont malades. Un patient obtient la valeur 120.

1. Calculez la densité de chaque loi en 120 (`norm.pdf`).
2. Appliquez le théorème de Bayes de la semaine 9, en remplaçant les probabilités de l'indice par ces densités : quelle est la probabilité que le patient soit malade ?
3. Sans calcul : la probabilité augmenterait-elle ou diminuerait-elle pour une valeur de 135 ?

### Correction

1. $f_M(120) \approx 0{,}0242$ et $f_S(120) \approx 0{,}0109$.
2. $P(M \mid 120) = \dfrac{0{,}1 \times 0{,}0242}{0{,}1 \times 0{,}0242 + 0{,}9 \times 0{,}0109} \approx \dfrac{0{,}00242}{0{,}01226} \approx 0{,}20$. Bien que 120 soit plus proche de la moyenne des malades, la rareté de la maladie maintient la probabilité à 20 %.
3. Elle augmenterait nettement : à 135, la densité des malades est plus forte et celle des personnes saines beaucoup plus faible. Ce raisonnement est celui du classifieur bayésien naïf gaussien et de l'analyse discriminante (bloc 2).

## Exercice 3 — Série mélangée : la covariance et ses axes

Un couple de variables a pour matrice de covariance $\Sigma = \begin{pmatrix} 4 & 2 \\ 2 & 3 \end{pmatrix}$.

1. Donnez les écarts-types et la corrélation des deux variables.
2. Calculez les valeurs propres de $\Sigma$ (semaine 6) et le vecteur propre associé à la plus grande.
3. Quelle part de la variance totale la première composante principale explique-t-elle ?

### Correction

1. Écarts-types : $\sqrt{4} = 2$ et $\sqrt{3} \approx 1{,}73$. Corrélation : $\dfrac{2}{2 \times 1{,}73} \approx 0{,}58$.
2. $(4 - \lambda)(3 - \lambda) - 4 = 0$, soit $\lambda^2 - 7\lambda + 8 = 0$ : $\lambda = \dfrac{7 \pm \sqrt{17}}{2}$, environ $5{,}56$ et $1{,}44$. Le vecteur propre de $5{,}56$ est environ $(0{,}79;\ 0{,}62)$ (au signe près).
3. $\dfrac{5{,}56}{5{,}56 + 1{,}44} \approx 0{,}79$ : 79 % de la variance totale, qui vaut la trace $4 + 3 = 7$.

## Exercice 4 — Série mélangée : le bruit d'un mini-lot

En descente de gradient stochastique, on estime le gradient par la moyenne des gradients de $B$ exemples tirés au hasard (un **mini-lot**). Supposons que, pour un paramètre, le gradient d'un exemple a pour espérance 1 et pour écart-type 2.

1. Quelle est l'espérance du gradient d'un mini-lot de taille $B$ ? Pourquoi est-ce rassurant ?
2. Quel est son écart-type pour $B = 64$ ? Quelle loi suit-il approximativement ?
3. Par combien faut-il multiplier $B$ pour diviser ce bruit par deux ? Vérifiez par simulation.

### Correction

1. Par linéarité, l'espérance vaut 1, le vrai gradient : le mini-lot ne se trompe pas en moyenne (loi des grands nombres).
2. $\dfrac{2}{\sqrt{64}} = 0{,}25$, et par le théorème central limite le gradient du mini-lot suit approximativement $\mathcal{N}(1;\ 0{,}25^2)$.
3. Il faut multiplier $B$ par 4. La simulation `rng.normal(1, 2, size=(100_000, 64)).mean(axis=1).std()` donne environ $0{,}25$, et environ $0{,}125$ avec 256 exemples. Augmenter la taille des lots réduit le bruit, mais coûte plus de calcul par pas : c'est un compromis qu'on règle en pratique (bloc 3).
