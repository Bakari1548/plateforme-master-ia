# Examen blanc corrigé

Durée : 180 min

## Mode d'emploi

Ce cours est un **examen blanc** au format d'une épreuve écrite de mathématiques pour l'IA en première année de master : 3 heures, 5 problèmes, 20 points. L'examen de bilan du bloc sur la plateforme est un questionnaire chronométré ; cet examen blanc, lui, vous entraîne à **rédiger** des raisonnements complets, ce que demandent les épreuves écrites, les entretiens et les concours.

1. Réservez trois heures sans interruption, avec une feuille, un stylo et une calculatrice simple. Pas de cours, pas de Python.
2. Traitez les problèmes dans l'ordre qui vous convient. Justifiez chaque réponse : un résultat sans raisonnement ne rapporte pas de points.
3. Ensuite seulement, ouvrez les corrections, problème par problème, dans les exercices de ce cours. Notez-vous avec le barème indiqué, et notez dans votre fiche les points perdus et leur cause.
4. Visez au moins 12 sur 20. En dessous de 10, reprenez les semaines des problèmes les moins réussis avant l'examen du bloc.

Le sujet ci-dessous est le même que celui des exercices ; les corrections détaillées s'y trouvent.

## Problème 1 — Algèbre linéaire (5 points)

On cherche la droite $y = a + bx$ la plus proche, au sens des moindres carrés, des trois points $(0, 1)$, $(1, 3)$ et $(2, 4)$.

1. (1 pt) Écrivez le problème sous la forme $\min \|X\vec{\beta} - \vec{y}\|^2$, en précisant $X$, $\vec{\beta}$ et $\vec{y}$.
2. (1,5 pt) Écrivez les équations normales et résolvez-les.
3. (1 pt) Calculez le vecteur des résidus et vérifiez qu'il est orthogonal aux colonnes de $X$. Interprétez géométriquement.
4. (1,5 pt) Des données centrées ont pour matrice de covariance $S = \begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$. Donnez les valeurs propres et vecteurs propres unitaires de $S$, la première composante principale et la part de variance qu'elle explique.

## Problème 2 — Calcul différentiel (4 points)

Soit $f(x, y) = x^2 + xy + 2y^2 - 3x$.

1. (1 pt) Calculez le gradient et la hessienne de $f$.
2. (1,5 pt) Trouvez le point critique. Est-ce un minimum, un maximum ou un point selle ? Justifiez avec la hessienne.
3. (1 pt) Effectuez un pas de descente de gradient depuis $(0, 0)$ avec un taux d'apprentissage $\eta = 0{,}25$.
4. (0,5 pt) Avec quelle méthode atteindrait-on le minimum en un seul pas depuis n'importe quel point ? Pourquoi ?

## Problème 3 — Probabilités et estimation (5 points)

1. (1,5 pt) Un test de dépistage a une sensibilité de 95 % et une spécificité de 90 %. La maladie touche 2 % de la population. Quelle est la probabilité d'être malade sachant que le test est positif ?
2. (2 pts) Le nombre de pannes quotidiennes d'un serveur suit une loi de Poisson de paramètre $\lambda$. On observe 2, 0, 3, 1 et 4 pannes sur cinq jours. Écrivez la log-vraisemblance, puis l'estimateur du maximum de vraisemblance de $\lambda$ et sa valeur. Donnez un intervalle de confiance approché à 95 %, en utilisant le fait que la variance de cet estimateur vaut $\lambda/n$.
3. (1,5 pt) On veut estimer l'exactitude d'un classifieur à $\pm 0{,}05$ près, avec une probabilité d'au moins 95 %. Combien d'exemples de test l'inégalité de Hoeffding garantit-elle suffisants ?

## Problème 4 — Optimisation (3 points)

On minimise $f(x, y) = x^2 + y^2$ sous la contrainte $x + 2y \geq 5$.

1. (1,5 pt) Écrivez les conditions KKT et résolvez-les. Donnez le minimum et le multiplicateur.
2. (1 pt) Calculez la fonction duale $d(\lambda) = \min_{x, y}\mathcal{L}(x, y, \lambda)$ et son maximum. Commentez.
3. (0,5 pt) Pourquoi la perte d'entropie croisée de la régression logistique est-elle convexe, et pourquoi cela compte-t-il pour la descente de gradient ?

## Problème 5 — Théorie de l'information (3 points)

Une variable prend trois valeurs avec les probabilités $p = (\tfrac{1}{2}, \tfrac{1}{4}, \tfrac{1}{4})$. Un modèle prédit la loi uniforme $q = (\tfrac{1}{3}, \tfrac{1}{3}, \tfrac{1}{3})$.

1. (1 pt) Calculez l'entropie $H(p)$ en bits.
2. (1 pt) Calculez l'entropie croisée $H(p, q)$ et la divergence $D_{KL}(p \,\|\, q)$.
3. (1 pt) Expliquez pourquoi minimiser l'entropie croisée moyenne sur des données revient à maximiser la vraisemblance du modèle, et ce que mesure la divergence de Kullback-Leibler.

## À retenir

- Un examen écrit se prépare en rédigeant, sans aide, en temps limité : c'est très différent de relire un cours.
- Corrigez-vous honnêtement avec le barème, puis retravaillez les semaines où vous avez perdu le plus de points.
- Les cinq problèmes couvrent les cinq grands domaines du bloc : algèbre linéaire, calcul différentiel, probabilités et statistique, optimisation, théorie de l'information.
