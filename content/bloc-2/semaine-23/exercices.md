## Exercice 1 — Série mélangée : un score global qui cache un groupe

Un modèle de priorisation est évalué dans trois régions. On visite 20 % des points de tout le pays, choisis selon le score.

| Région | Points | Pannes | ROC-AUC dans la région | Part visitée |
| ------ | ------ | ------ | ---------------------- | ------------ |
| A      | 2 000  | 700    | 0,70                   | 35 %         |
| B      | 2 000  | 400    | 0,66                   | 15 %         |
| C      | 1 000  | 150    | 0,52                   | 5 %          |

1. Combien de points visite-t-on en tout ? Vérifiez avec la colonne « part visitée ».
2. Que dit la ROC-AUC de la région C ? Est-ce grave, sachant qu'on y visite peu de points ?
3. Proposez une phrase pour la section « Limites » du rapport.

### Correction

1. 20 % de 5 000, soit 1 000 points. Vérification : $0{,}35 \times 2\,000 + 0{,}15 \times 2\,000 + 0{,}05 \times 1\,000 = 700 + 300 + 50 = 1\,000$ ✓.
2. Dans la région C, le modèle ne classe pas mieux que le hasard (0,52). C'est grave à deux titres : les 50 visites y sont choisies presque au hasard, et la région est presque oubliée (5 % de ses points visités) parce que son taux de panne est bas, alors que 150 pannes y restent à trouver. Le score global du modèle ne montre ni l'un ni l'autre.
3. Par exemple : « Dans la région C, le modèle ne distingue pas les points en panne (ROC-AUC 0,52) et ne reçoit que 5 % des visites : nous recommandons d'y réserver une part fixe des visites, choisies avec les équipes locales. »

## Exercice 2 — Série mélangée : association, confusion et effet

Une organisation compare des villages équipés de forages entretenus par un artisan réparateur et des villages sans artisan. Dans les premiers, 18 % des forages sont en panne ; dans les seconds, 34 %. Les villages avec artisan sont aussi plus proches d'une route et plus peuplés.

1. Peut-on dire que l'artisan réduit les pannes de 16 points ? Pourquoi ?
2. Une régression logistique qui ajuste sur la distance à la route et la population donne un effet moyen de −6 points. Cet effet est-il causal ?
3. Quelle étude permettrait de mesurer l'effet de l'artisan de façon fiable ?

### Correction

1. Non. La différence brute mêle l'effet éventuel de l'artisan et celui des facteurs qui l'accompagnent : un village proche d'une route reçoit plus facilement des pièces et des visites, et un village peuplé a plus de moyens. Ce sont des facteurs de confusion, comme la richesse dans le jeu synthétique du cours 1, où la comparaison brute quadruplait l'effet vrai.
2. Seulement si **tous** les facteurs de confusion sont mesurés et correctement pris en compte, ce qui est une hypothèse. D'autres facteurs (l'implication du comité de l'eau, le type de sol) peuvent rester ; et la distance ou la population peuvent être mal mesurées, ce qui laisse une confusion résiduelle. −6 points est une estimation plus crédible que −16, pas une certitude.
3. Une expérience : choisir au hasard, parmi des villages comparables, ceux où l'on installe un artisan, puis comparer les taux de panne après un ou deux ans. Le tirage au sort rend les deux groupes comparables en moyenne sur **tous** les facteurs, mesurés ou non.

## Exercice 3 — Série mélangée : le bon schéma, la bonne métrique

Pour chaque projet, indiquez le schéma de validation et la métrique principale, en une ligne de justification.

1. Prévoir, la veille, la demande d'électricité de Dakar heure par heure.
2. Repérer, parmi les dossiers de crédit d'une microfinance, ceux à risque de défaut ; le modèle servira dans de nouvelles agences.
3. Classer automatiquement des photos de feuilles de manioc en quatre maladies, classes équilibrées ; les photos viennent de 300 champs.
4. Prédire la panne d'un point d'eau, pour visiter 20 % des points.

### Correction

1. Validation **temporelle** (entraîner sur le passé, tester sur la suite) ; erreur absolue moyenne ou erreur quadratique, comparées à la prévision naïve « même heure la veille ». Les données d'une série temporelle ne sont pas interchangeables.
2. Validation **groupée par agence**, qui imite le déploiement ; PR-AUC et rappel à budget fixé (ou coût attendu, si l'on connaît le coût d'un défaut et d'un refus), car les défauts sont rares.
3. Validation **groupée par champ** : des photos d'un même champ se ressemblent (lumière, appareil, variété) ; exactitude ou F1 macro, possibles ici car les classes sont équilibrées, avec la matrice de confusion pour voir quelles maladies sont confondues.
4. Validation **par chefferie** (ou par district), comme dans le projet ; rappel et précision quand on visite 20 % des points, et PR-AUC.

## Exercice 4 — Série mélangée : la boucle de rétroaction

Le ministère adopte le modèle des points d'eau et ne visite plus que les 20 % de points aux scores les plus élevés. Chaque année, le modèle est réentraîné sur les points visités.

1. Quel problème apparaît au bout de quelques années ?
2. Proposez deux mesures pour l'éviter.

### Correction

1. Seuls les points jugés à risque sont visités, donc seules leurs pannes sont observées. Le modèle, réentraîné sur ces points, n'apprend plus rien des points à score faible : leurs pannes ne sont jamais relevées, et ses performances mesurées deviennent trompeuses (on ne mesure plus le rappel, puisqu'on ignore combien de pannes il y a ailleurs). C'est une **boucle de rétroaction** : les décisions du modèle façonnent les données qui l'entraîneront.
2. Par exemple : réserver une part des visites (10 % par exemple) à des points tirés au hasard, qui donnent chaque année une mesure non biaisée du taux de panne et du rappel ; refaire périodiquement un inventaire complet ; entraîner le modèle en pondérant les points visités par l'inverse de leur probabilité d'être visités ; suivre dans le temps les performances sur l'échantillon aléatoire.
