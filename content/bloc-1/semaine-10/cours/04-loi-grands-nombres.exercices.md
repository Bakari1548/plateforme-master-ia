## Exercice 1 — Une majoration sans rien savoir de la loi (guidé)

Une boutique vend en moyenne 50 articles par jour, avec un écart-type de 10. On ne connaît pas la loi des ventes.

1. Avec Bienaymé-Tchebychev, majorez la probabilité que les ventes d'un jour s'écartent de 50 d'au moins 20 articles.
2. Si l'on savait que les ventes suivent une loi normale, quelle serait cette probabilité ?
3. Pourquoi la borne est-elle si différente ?

### Correction

1. $P(|X - 50| \geq 20) \leq \dfrac{10^2}{20^2} = 0{,}25$.
2. 20 articles font 2 écarts-types : la probabilité vaut environ $0{,}046$ (`2 * norm.sf(2)`).
3. Bienaymé-Tchebychev est valable pour **toutes** les lois de variance 100, y compris des lois très étranges qui placent beaucoup de probabilité loin de la moyenne. Elle ne peut donc pas être aussi précise qu'un calcul qui utilise la forme de la loi.

## Exercice 2 — Combien de clients interroger ? (à compléter)

Une entreprise veut estimer la proportion $p$ de clients satisfaits par la fréquence observée sur $n$ clients tirés au hasard. Elle veut que l'erreur dépasse $0{,}02$ avec une probabilité d'au plus 5 %.

1. Complétez : la fréquence a pour variance $\dfrac{p(1 - p)}{n}$, et $p(1 - p) \leq \ldots$ pour tout $p$ (semaine 9).
2. Avec Bienaymé-Tchebychev, quel $n$ suffit ?
3. Le théorème central limite (cours 5) donnera $n \approx 2\,400$. Lequel des deux nombres faut-il utiliser en pratique ?

### Correction

1. $p(1 - p) \leq 0{,}25$ (maximum en $p = 0{,}5$).
2. Il suffit que $\dfrac{0{,}25}{n \times 0{,}02^2} \leq 0{,}05$, soit $n \geq 12\,500$.
3. Les deux garantissent le résultat, mais Bienaymé-Tchebychev est très prudent. En pratique, on utilise l'approximation normale, cinq fois moins coûteuse, qui est très bonne pour ces tailles d'échantillon.

## Exercice 3 — La taille d'un jeu de test (libre)

Un classifieur a une vraie erreur de 10 %. On veut que l'erreur mesurée sur un jeu de test soit à moins d'un point de pourcentage de la vraie, avec une probabilité d'au moins 95 %.

1. Avec Bienaymé-Tchebychev, combien d'exemples de test faut-il ?
2. Simulez un million de jeux de test de cette taille (le nombre d'erreurs suit une loi binomiale) : quelle proportion des erreurs mesurées s'écarte de 10 % d'au moins un point ?
3. Qu'en concluez-vous sur la borne ?

### Correction

1. Il faut $\dfrac{0{,}1 \times 0{,}9}{n \times 0{,}01^2} \leq 0{,}05$, soit $n \geq 18\,000$.
2. Avec `rng.binomial(18_000, 0.1, size=1_000_000) / 18_000`, la proportion d'écarts d'au moins $0{,}01$ est d'environ $0{,}00001$, soit 1 sur 100 000, très loin des 5 % autorisés.
3. La borne garantit le résultat, mais elle surestime largement le nombre d'exemples nécessaire. Le théorème central limite permet un calcul beaucoup plus juste ; la loi des grands nombres, elle, garantit surtout que l'erreur mesurée **finit** par être précise.
