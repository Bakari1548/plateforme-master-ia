# Examen blanc corrigé

Durée : 180 min

## Mode d'emploi

Ce cours est un **examen blanc** au format d'une épreuve écrite d'apprentissage automatique en première année de master : 3 heures, 5 problèmes, 20 points. L'examen du bloc sur la plateforme est un questionnaire chronométré ; cet examen blanc, lui, vous entraîne à **rédiger** des raisonnements complets et à **justifier** des choix de méthode, ce que demandent les épreuves écrites, les entretiens techniques et la soutenance du projet.

1. Réservez trois heures sans interruption, avec une feuille, un stylo et une calculatrice simple. Pas de cours, pas de Python.
2. Traitez les problèmes dans l'ordre qui vous convient. Justifiez chaque réponse : un résultat sans raisonnement ne rapporte pas de points, et une réponse de méthode sans argument non plus.
3. Ensuite seulement, ouvrez les corrections, problème par problème, dans les exercices de ce cours. Notez-vous avec le barème, et notez dans votre fiche les points perdus et leur cause.
4. Visez au moins 12 sur 20. En dessous de 10, reprenez les semaines des problèmes les moins réussis avant l'examen du bloc.

Le sujet ci-dessous est le même que celui des exercices ; les corrections détaillées s'y trouvent.

## Problème 1 — Généralisation et régularisation (5 points)

1. (1 pt) On ajuste des régressions polynomiales de degrés 1, 3 et 9 sur les mêmes données. Erreurs quadratiques moyennes :

| Degré | Entraînement | Validation |
| ----- | ------------ | ---------- |
| 1     | 12,1         | 12,8       |
| 3     | 4,2          | 4,9        |
| 9     | 0,3          | 18,5       |

Pour chaque degré, dites s'il y a sous-apprentissage, surapprentissage ou un bon compromis, en termes de biais et de variance.

2. (1,5 pt) On dispose de trois observations centrées, $x = (-1, 0, 1)$ et $y = (-2, 1, 1)$, et d'un modèle sans constante $\hat{y} = \beta x$. Montrez que l'estimateur Ridge, qui minimise $\sum_i (y_i - \beta x_i)^2 + \lambda\beta^2$, vaut $\hat{\beta}_\lambda = \dfrac{\sum_i x_i y_i}{\sum_i x_i^2 + \lambda}$. Calculez-le pour $\lambda = 0$, $1$ et $4$. Commentez.
3. (1,5 pt) Pourquoi faut-il standardiser les variables avant une régression Ridge ou Lasso ? Quelle différence pratique y a-t-il entre Ridge et Lasso quand beaucoup de variables sont inutiles ?
4. (1 pt) On règle $\lambda$ parmi 6 valeurs par validation croisée à 5 plis, puis on réentraîne le meilleur modèle sur toutes les données d'entraînement. Combien de modèles ajuste-t-on en tout ? Sur quelles données mesure-t-on ensuite la performance annoncée ?

## Problème 2 — Classification et évaluation (5 points)

Un modèle de dépistage est évalué sur 1 000 patients, dont 50 malades. Au seuil 0,5, il produit 40 vrais positifs, 10 faux négatifs, 90 faux positifs et 860 vrais négatifs.

1. (1,5 pt) Calculez l'exactitude, la précision, le rappel et le score F1. Quelle exactitude obtiendrait un modèle qui déclare tout le monde sain ? Conclusion ?
2. (1,5 pt) Le modèle est une régression logistique : $P(\text{malade} \mid x) = \sigma(-2 + 0{,}5\,x_1 + 1{,}5\,x_2)$. Calculez la probabilité prédite pour $x = (2, 1)$ et la classe au seuil 0,5. De combien la cote est-elle multipliée quand $x_2$ augmente de 1, les autres variables restant fixes ?
3. (1 pt) Manquer un malade coûte 10 fois plus cher qu'un faux positif. Montrez qu'il faut déclarer « malade » dès que $p > \dfrac{1}{11}$, en supposant les probabilités bien calibrées.
4. (1 pt) Pourquoi la PR-AUC est-elle souvent plus informative que la ROC-AUC sur des données aussi déséquilibrées ? Quelle PR-AUC obtiendrait un classement au hasard ?

## Problème 3 — Arbres, ensembles et noyaux (4 points)

1. (1,5 pt) Un nœud contient 40 positifs et 60 négatifs. Une coupure le sépare en un nœud gauche (30 positifs, 10 négatifs) et un nœud droit (10 positifs, 50 négatifs). Calculez l'impureté de Gini du nœud parent, de chaque enfant, la moyenne pondérée des enfants et le gain.
2. (1 pt) Expliquez en quelques lignes pourquoi une forêt aléatoire réduit surtout la **variance** d'un arbre, et le boosting surtout son **biais**. À quoi sert le tirage aléatoire des variables à chaque coupure dans une forêt ?
3. (1,5 pt) Pour $x, x' \in \mathbb{R}^2$, on pose $k(x, x') = (x \cdot x')^2$. Trouvez une application $\varphi : \mathbb{R}^2 \to \mathbb{R}^3$ telle que $k(x, x') = \varphi(x) \cdot \varphi(x')$, et vérifiez-le pour $x = (1, 2)$ et $x' = (3, 1)$. Pourquoi cette « astuce du noyau » est-elle utile pour un SVM ?

## Problème 4 — Apprentissage non supervisé (3 points)

1. (1,5 pt) Appliquez l'algorithme des k-moyennes, avec $k = 2$, aux six nombres $1, 2, 3, 8, 9, 10$, en partant des centres $1$ et $4$. Donnez les affectations et les centres à chaque itération jusqu'à convergence, puis l'inertie finale (somme des carrés des distances aux centres).
2. (0,5 pt) Une ACP sur quatre variables centrées donne, pour la matrice de covariance, les valeurs propres $5$, $3$, $1$ et $1$. Quelle part de la variance les deux premières composantes expliquent-elles ?
3. (1 pt) Sur une carte t-SNE, deux groupes sont très éloignés et un troisième est très étalé. Que peut-on en conclure, et que ne peut-on pas en conclure ? Dans quel cas préférer un mélange gaussien aux k-moyennes ?

## Problème 5 — Méthodologie d'un projet (3 points)

Un ministère veut repérer, en début d'année, les élèves à risque de décrochage, pour les proposer à un tutorat. On dispose des dossiers de 40 écoles ; le modèle servira ensuite dans des **écoles nouvelles**.

1. (1 pt) En validation croisée aléatoire, la ROC-AUC vaut 0,80 ; en validation groupée par école, 0,66. Laquelle annoncer, et pourquoi ? Qu'explique probablement l'écart ?
2. (0,5 pt) Parmi les variables figure « nombre d'absences au troisième trimestre ». Pourquoi est-ce un problème ?
3. (0,5 pt) Deux modèles A et B sont comparés sur les mêmes 5 plis. Différences de ROC-AUC (A − B) : $0{,}02$ ; $-0{,}01$ ; $0{,}03$ ; $0{,}00$ ; $0{,}01$. Calculez la moyenne et l'écart-type des différences, puis la statistique $t$. Peut-on dire que A est meilleur ?
4. (1 pt) Dans le modèle final, le coefficient de la variable « a suivi un tutorat l'an dernier » est négatif. Un responsable conclut : « le tutorat réduit le décrochage, généralisons-le ». Que répondez-vous ? Comment pourrait-on mesurer l'effet du tutorat ?

## À retenir

- Un examen écrit se prépare en rédigeant, sans aide, en temps limité : reconnaître une méthode ne suffit pas, il faut savoir la justifier.
- Corrigez-vous honnêtement avec le barème, puis retravaillez les semaines où vous avez perdu le plus de points.
- Les cinq problèmes couvrent le bloc : généralisation et régularisation, classification et métriques, arbres et noyaux, non supervisé, méthodologie de projet.
