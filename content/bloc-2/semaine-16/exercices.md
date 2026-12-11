## Exercice 1 — Série mélangée : lire une régression

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et des rappels des semaines 11, 13 et 15.

Un modèle prédit le temps de livraison (en minutes) : $\widehat{\text{temps}} = 12 + 2{,}5 \times \text{distance (km)} + 0{,}8 \times \text{colis} - 4 \times \text{livreur expérimenté}$, où la dernière variable vaut 1 ou 0.

1. Quel temps prédit-on pour 6 km, 5 colis, avec un livreur débutant ? Avec un livreur expérimenté ?
2. Interprétez le coefficient $-4$.
3. Peut-on en conclure que former un livreur débutant réduira ses temps de 4 minutes ?
4. Sur le test, la RMSE vaut 6 minutes et l'écart-type des temps 15 minutes. Que vaut environ le $R^2$ ?

### Correction

1. Débutant : $12 + 15 + 4 - 0 = 31$ minutes ; expérimenté : $27$ minutes.
2. À distance et nombre de colis égaux, les livreurs expérimentés livrent en moyenne 4 minutes plus vite.
3. Non : c'est une association, pas un effet causal. Les livreurs expérimentés ont peut-être aussi des tournées plus faciles ; seule une expérience contrôlée (semaine 12) pourrait mesurer l'effet d'une formation.
4. $R^2 \approx 1 - \dfrac{6^2}{15^2} = 1 - 0{,}16 = 0{,}84$.

## Exercice 2 — Série mélangée : Ridge ou Lasso ?

Pour chaque situation, dites si vous essaieriez d'abord Ridge, Lasso ou Elastic Net, et pourquoi.

1. Prédire le rendement d'une culture à partir de 8 mesures agronomiques, toutes plausiblement utiles.
2. Prédire une maladie à partir de 20 000 gènes, dont on pense que quelques dizaines seulement jouent un rôle.
3. Prédire la consommation d'un moteur à partir de 50 capteurs, regroupés par paquets de capteurs voisins très corrélés.
4. Obtenir un modèle qui n'utilise que quelques variables, pour réduire le coût des mesures.

### Correction

1. Ridge (ou même la régression linéaire simple) : peu de variables, toutes utiles.
2. Lasso (ou Elastic Net) : on cherche un modèle creux parmi un très grand nombre de variables.
3. Elastic Net : creux, mais stable face aux groupes de capteurs corrélés.
4. Lasso ou Elastic Net avec une forte part L1 : seules les variables de coefficient non nul seront à mesurer.

## Exercice 3 — Série mélangée : le gradient de Ridge

La perte Ridge (sans ordonnée à l'origine) vaut $L(\vec{w}) = \|X\vec{w} - \vec{y}\|^2 + \alpha\|\vec{w}\|^2$.

1. Calculez son gradient (semaine 8).
2. Annulez-le et retrouvez la formule $(X^\top X + \alpha I)^{-1}X^\top\vec{y}$.
3. Pourquoi la hessienne $2(X^\top X + \alpha I)$ garantit-elle un minimum unique pour $\alpha > 0$ (semaine 13) ?

### Correction

1. $\nabla L = 2X^\top(X\vec{w} - \vec{y}) + 2\alpha\vec{w}$.
2. $X^\top X\vec{w} - X^\top\vec{y} + \alpha\vec{w} = \vec{0}$, soit $(X^\top X + \alpha I)\vec{w} = X^\top\vec{y}$, d'où la formule.
3. Les valeurs propres de $X^\top X$ sont positives ou nulles ; celles de $X^\top X + \alpha I$ sont augmentées de $\alpha > 0$, donc strictement positives. La perte est strictement convexe : elle a un unique minimum.

## Exercice 4 — Série mélangée : le bon protocole

Un collègue procède ainsi : il ajoute toutes les interactions de degré 2 à ses 30 variables, sélectionne les 20 colonnes les plus corrélées à la cible sur toutes les données, puis entraîne une régression linéaire et rapporte son score de validation croisée.

1. Combien de colonnes `PolynomialFeatures(2, include_bias=False)` produit-il à partir de 30 variables ?
2. Quelle erreur de protocole commet-il (semaine 15) ?
3. Proposez une méthode plus sûre pour obtenir un modèle creux.

### Correction

1. $\dbinom{32}{2} - 1 = 495$ colonnes.
2. Une fuite : la sélection des 20 colonnes a été faite sur toutes les données, avant la validation croisée. Parmi 495 colonnes, certaines sont corrélées à la cible par hasard, y compris sur les plis de validation ; le score est optimiste.
3. Un pipeline `PolynomialFeatures`, `StandardScaler`, `LassoCV` (ou `ElasticNetCV`), évalué par validation croisée : la sélection se fait par le Lasso, à l'intérieur de chaque pli, sans fuite.
