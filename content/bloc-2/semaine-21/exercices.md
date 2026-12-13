## Exercice 1 — Série mélangée : chasser les fuites

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et des rappels des semaines 15 à 20.

Un projet de prédiction du défaut de crédit enchaîne les étapes suivantes. Pour chacune, dites si elle crée une fuite, et comment la corriger.

1. On remplit les revenus manquants par la médiane calculée sur les 30 000 crédits, puis on découpe en entraînement et test.
2. On encode la variable « agence » (800 agences) par le taux de défaut moyen de chaque agence, calculé sur l'entraînement, puis on entraîne un gradient boosting sur l'entraînement.
3. On règle les hyperparamètres par validation croisée sur l'entraînement, puis on évalue une seule fois sur le test.
4. On essaie 15 modèles, on garde celui qui a la meilleure AUC **de test**, et on rapporte cette AUC.
5. On ajoute la variable « nombre de relances envoyées au client », qui est mise à jour après chaque impayé.

### Correction

1. Fuite légère : la médiane a vu le test. On place `SimpleImputer` dans le pipeline, ajusté sur l'entraînement seulement.
2. Fuite grave : chaque crédit d'entraînement contribue au taux de son agence, surtout pour les petites agences ; le modèle apprend à s'en servir et s'effondre sur le test (cours 1). On utilise `TargetEncoder`, qui procède par ajustement croisé.
3. Pas de fuite : c'est la bonne pratique (semaine 15, cours 2).
4. Fuite par sélection : le test a servi à choisir, et l'AUC rapportée est optimiste. On choisit par validation croisée (ou sur une validation), et l'on garde le test pour une seule évaluation finale ; ou l'on utilise une validation croisée imbriquée.
5. Fuite temporelle, et variable conséquence : les relances sont envoyées **parce que** le client est en défaut. Au moment de décider d'accorder le crédit, cette information n'existe pas. On n'utilise que des variables connues au moment de la prédiction (semaine 15).

## Exercice 2 — Série mélangée : prédire en logarithme

Un modèle prédit le logarithme du loyer. Pour une annonce, il prédit $\widehat{\log y} = 11{,}8$, et l'on suppose que l'erreur sur le logarithme suit une loi normale d'écart-type $\sigma = 0{,}18$ (semaine 10).

1. `TransformedTargetRegressor` renvoie $e^{11{,}8}$. Calculez cette valeur.
2. Si $\log y \sim \mathcal{N}(\mu, \sigma^2)$, la médiane de $y$ vaut $e^{\mu}$ et sa moyenne $e^{\mu + \sigma^2/2}$. Calculez la moyenne. De combien de pour cent dépasse-t-elle la médiane ?
3. Le modèle est évalué par l'erreur absolue moyenne. Faut-il prédire la médiane ou la moyenne ? Et pour l'erreur quadratique moyenne (semaine 16) ?

### Correction

1. $e^{11{,}8} \approx 133\,252$ FCFA.
2. $e^{11{,}8 + 0{,}0162} \approx 135\,429$ FCFA, soit $e^{0{,}0162} \approx 1{,}016$ : 1,6 % de plus que la médiane.
3. La médiane minimise l'erreur absolue moyenne ; la moyenne minimise l'erreur quadratique moyenne. Prédire $e^{\widehat{\log y}}$, c'est prédire la médiane : c'est exactement ce qu'il faut pour l'erreur absolue. Pour l'erreur quadratique, il faudrait multiplier par $e^{\sigma^2/2}$, ici une correction de 1,6 %, mais beaucoup plus forte quand $\sigma$ est grand ($\sigma = 1$ donne 65 %).

## Exercice 3 — Série mélangée : lire une explication additive

Un modèle de régression logistique prédit le risque de défaut d'un crédit. Pour un dossier, les contributions de Shapley, exprimées en **log-cote** (semaine 17), valent : valeur de base $-1{,}5$ ; durée $+0{,}8$ ; incidents passés $+0{,}6$ ; revenu $-0{,}3$ ; autres variables $+0{,}1$.

1. Calculez la log-cote prédite, puis la probabilité de défaut avec la fonction sigmoïde.
2. Quelle est la probabilité de défaut correspondant à la valeur de base ?
3. Le conseiller dit au client : « Si vous empruntiez sur une durée plus courte, votre risque baisserait. » Cette phrase découle-t-elle de l'explication ?

### Correction

1. $-1{,}5 + 0{,}8 + 0{,}6 - 0{,}3 + 0{,}1 = -0{,}3$, d'où $p = \dfrac{1}{1 + e^{0{,}3}} \approx 0{,}426$.
2. $\dfrac{1}{1 + e^{1{,}5}} \approx 0{,}182$, soit 18,2 %. Les contributions s'additionnent en log-cote, pas en probabilité : la durée n'ajoute pas un nombre fixe de points de pourcentage.
3. Pas directement. L'explication décrit comment **le modèle** passe de la valeur de base à sa prédiction ; elle ne dit pas ce qui arriverait au **risque réel** si le client changeait de durée. C'est vraisemblable ici (une durée plus courte réduit souvent le risque), mais cela relève d'une analyse causale (cours 3). Elle dit en revanche, sans ambiguïté, que le **score du modèle** baisserait avec une durée plus courte, ce qui peut suffire au conseiller.

## Exercice 4 — Série mélangée : l'importance d'une variable dupliquée

On entraîne une forêt aléatoire (semaine 19) sur les annonces, puis on ajoute une copie exacte de la colonne « surface », nommée « surface_bis », et l'on réentraîne.

1. Que devient l'importance par permutation de la surface ? Pourquoi ?
2. Que devient l'importance totale apportée par l'information « surface » ?
3. Quelle conclusion pratique en tirez-vous pour lire un tableau d'importances ?

### Correction

1. Elle baisse fortement : quand on mélange « surface », les arbres peuvent encore utiliser « surface_bis », qui porte la même information, et l'erreur augmente peu. Les deux copies se partagent l'importance, et chacune paraît moins importante que la surface seule.
2. L'information est toujours aussi utile : si l'on mélangeait **les deux** colonnes ensemble, on retrouverait à peu près l'importance d'origine. L'importance par permutation mesure ce que le modèle perd quand on retire une variable **en gardant les autres**.
3. Avant de lire un tableau d'importances, on repère les groupes de variables corrélées (surface et pièces, ou des mesures redondantes) ; on peut mesurer l'importance d'un groupe en mélangeant ses variables ensemble. Une faible importance ne prouve pas qu'une information est inutile.
