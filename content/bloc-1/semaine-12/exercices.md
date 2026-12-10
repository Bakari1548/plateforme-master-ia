## Exercice 1 — Série mélangée : un score sur un jeu de test

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et des rappels des semaines 9, 10 et 11.

Un modèle classe correctement 460 exemples sur 500.

1. Donnez sa précision et l'intervalle de confiance à 95 %.
2. Un article annonce 94 % pour ce même modèle. Vos résultats le contredisent-ils ?
3. Combien d'exemples faudrait-il pour réduire la marge d'erreur à $\pm 1$ point ?
4. Quel théorème de la semaine 10 justifie l'usage de 1,96 ?

### Correction

1. $\hat{p} = 0{,}92$ ; $\text{ES} = \sqrt{\dfrac{0{,}92 \times 0{,}08}{500}} \approx 0{,}0121$ ; intervalle $[89{,}6 \,\% \,;\, 94{,}4 \,\%]$.
2. Non : 94 % est dans l'intervalle. On ne peut pas rejeter, au seuil de 5 %, l'hypothèse que la vraie précision soit 94 %.
3. $n = 0{,}92 \times 0{,}08 \times \left(\dfrac{1{,}96}{0{,}01}\right)^2 \approx 2\,828$ exemples.
4. Le théorème central limite : la proportion observée, moyenne de 500 variables de Bernoulli, suit approximativement une loi normale.

## Exercice 2 — Série mélangée : des incidents inhabituels

Un service connaît en moyenne 4 incidents par semaine. Cette semaine, il y en a eu 9.

1. Quelle loi modélise le nombre d'incidents par semaine (semaine 9) ? Formulez $H_0$.
2. Calculez la p-valeur unilatérale $P(X \geq 9)$ sous $H_0$.
3. L'équipe surveille 30 services chaque semaine et déclenche une alerte dès qu'une p-valeur passe sous 5 %. Combien de fausses alertes attend-on par semaine ? Que proposez-vous ?

### Correction

1. Une loi de Poisson. $H_0$ : le taux n'a pas changé, $\lambda = 4$.
2. `stats.poisson.sf(8, 4)` donne environ 0,021 : une semaine aussi chargée arrive environ une fois sur 47 par hasard. Au seuil de 5 %, c'est significatif.
3. Environ $30 \times 0{,}05 = 1{,}5$ fausses alertes par semaine, même si rien ne change. Il faut corriger le seuil (Bonferroni : $\dfrac{0{,}05}{30} \approx 0{,}0017$), ou accepter des alertes fréquentes et les traiter comme de simples signaux.

## Exercice 3 — Série mélangée : de la vraisemblance à l'a posteriori

On reprend les 7 clics sur 20 affichages, avec l'a priori $\text{Beta}(2, 38)$.

1. Rappelez l'estimation du maximum de vraisemblance (semaine 11).
2. Donnez la loi a posteriori et sa moyenne.
3. Le mode d'une loi $\text{Beta}(a, b)$ vaut $\dfrac{a - 1}{a + b - 2}$. Calculez l'estimation MAP. Quel lien avec la semaine 11 ?
4. Classez les trois estimations et expliquez l'écart.

### Correction

1. $\hat{p}_{\text{MV}} = \dfrac{7}{20} = 0{,}35$.
2. $\text{Beta}(9, 51)$, de moyenne $\dfrac{9}{60} = 0{,}15$.
3. $\hat{p}_{\text{MAP}} = \dfrac{8}{58} \approx 0{,}138$. C'est l'estimation MAP de la semaine 11, cours 4 : le mode de l'a posteriori, c'est-à-dire le maximum de la vraisemblance multipliée par l'a priori.
4. MAP (0,138) < moyenne a posteriori (0,15) < maximum de vraisemblance (0,35). L'a priori, qui équivaut à 40 affichages à 5 %, tire fortement les deux estimations bayésiennes vers le bas, car il y a peu de données.

## Exercice 4 — Série mélangée : trois méthodes, une médiane

On veut un intervalle de confiance pour le temps de réponse médian d'un serveur, à partir de 200 mesures très dissymétriques (quelques temps énormes).

1. Pourquoi la formule $\bar{x} \pm 1{,}96\,\dfrac{s}{\sqrt{n}}$ ne convient-elle pas ?
2. Décrivez précisément l'algorithme du bootstrap pour obtenir l'intervalle de la médiane.
3. Les 200 mesures viennent en fait de 20 utilisateurs, 10 mesures chacun. Que changez-vous dans l'algorithme ?
4. Un collègue propose de passer au logarithme des temps avant de calculer une moyenne. Quelle propriété du logarithme (semaine 7) rend cette idée intéressante pour des données dissymétriques ?

### Correction

1. Elle porte sur la moyenne, pas sur la médiane. De plus, la moyenne de données très dissymétriques est tirée par les valeurs extrêmes.
2. Tirer 200 mesures avec remise parmi les 200, calculer la médiane, recommencer 10 000 fois, puis prendre les percentiles 2,5 et 97,5 des 10 000 médianes.
3. On rééchantillonne les 20 **utilisateurs** avec remise, en gardant à chaque fois leurs 10 mesures : ce sont les utilisateurs qui sont indépendants, pas les mesures.
4. Le logarithme écrase les grandes valeurs bien plus que les petites : il rend la distribution plus symétrique, et la moyenne des logarithmes est beaucoup moins sensible aux temps énormes.
