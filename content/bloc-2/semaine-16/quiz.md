Seuil : 70

## Question 1

Type : numérique
Thème : La régression linéaire
Difficulté : facile
Réponse : 247
Tolérance : 1

Un modèle prédit le prix d'un logement (en k€) par $50 + 3 \times \text{surface} - 4 \times \text{distance} + 2{,}5 \times \text{étage}$. Quel prix prédit-il pour 70 m², à 5 km du centre, au 3ᵉ étage ?

### Explication

$50 + 210 - 20 + 7{,}5 = 247{,}5$, soit environ 247 k€.

## Question 2

Type : choix unique
Thème : La régression linéaire
Difficulté : moyen

Un modèle obtient un $R^2$ de 0 sur le test. Cela signifie que :

- [ ] ses prédictions sont parfaites
- [x] il ne fait pas mieux que prédire toujours la moyenne de la cible
- [ ] il se trompe toujours
- [ ] sa RMSE est nulle

### Explication

Le $R^2$ compare l'erreur du modèle à celle d'une prédiction constante égale à la moyenne : 0 signifie qu'il ne fait pas mieux.

## Question 3

Type : vrai ou faux
Thème : La régression linéaire
Difficulté : moyen
Réponse : faux

Si le coefficient d'une variable est positif dans une régression linéaire, augmenter cette variable dans la réalité augmentera forcément la cible.

### Explication

Un coefficient décrit une association dans les données, à autres variables fixées ; il ne mesure pas l'effet d'une intervention. Une variable cachée peut expliquer la relation.

## Question 4

Type : choix unique
Thème : La régression linéaire
Difficulté : moyen

Les résidus d'une régression forment une courbe en U en fonction d'une variable. Que faut-il faire ?

- [ ] Rien, c'est normal.
- [x] Ajouter une transformation non linéaire de cette variable (par exemple son carré).
- [ ] Supprimer cette variable.
- [ ] Augmenter la taille du test.

### Explication

Des résidus structurés signalent une relation non linéaire que le modèle manque : une variable au carré, ou un autre modèle, peut la capturer.

## Question 5

Type : vrai ou faux
Thème : La régression polynomiale
Difficulté : moyen
Réponse : vrai

Une régression polynomiale de degré 3 reste un modèle linéaire en ses paramètres, qu'on peut ajuster avec `LinearRegression`.

### Explication

Le modèle $w_0 + w_1 x + w_2 x^2 + w_3 x^3$ est une combinaison linéaire des colonnes $x$, $x^2$, $x^3$ : c'est une régression linéaire sur des variables transformées.

## Question 6

Type : numérique
Thème : La régression polynomiale
Difficulté : moyen
Réponse : 9
Tolérance : 0

Avec 3 variables, combien de colonnes `PolynomialFeatures(2, include_bias=False)` produit-il ?

### Explication

3 variables, 3 carrés et 3 produits deux à deux : 9 colonnes, soit $\binom{5}{2} - 1$.

## Question 7

Type : choix unique
Thème : La régression polynomiale
Difficulté : moyen

Pourquoi faut-il se méfier des prédictions d'un polynôme de degré élevé hors de la zone des données d'entraînement ?

- [ ] Parce que les polynômes ne sont pas dérivables.
- [x] Parce que les termes de haut degré dominent et font partir le polynôme vers des valeurs extrêmes.
- [ ] Parce que le test ne contient pas de valeurs extrêmes, ce qui fausse le $R^2$.
- [ ] Parce que les polynômes sont toujours croissants.

### Explication

Loin des données, les puissances élevées l'emportent : deux polynômes aussi bons sur les données peuvent donner des prédictions très différentes, et souvent absurdes.

## Question 8

Type : choix unique
Thème : La régression Ridge
Difficulté : facile

Que se passe-t-il quand l'hyperparamètre $\alpha$ de Ridge tend vers l'infini ?

- [ ] On retrouve la régression linéaire ordinaire.
- [x] Tous les coefficients tendent vers 0 et le modèle prédit une constante.
- [ ] Les coefficients deviennent infinis.
- [ ] Le modèle interpole parfaitement les données.

### Explication

La pénalité domine : les coefficients sont écrasés vers 0, et il ne reste que l'ordonnée à l'origine, non pénalisée, égale à la moyenne de la cible.

## Question 9

Type : choix unique
Thème : La régression Ridge
Difficulté : moyen

Pourquoi standardise-t-on les variables avant d'appliquer Ridge ?

- [ ] Pour accélérer le calcul de l'inverse.
- [x] Pour que la pénalité ne dépende pas des unités des variables.
- [ ] Pour que les coefficients soient positifs.
- [ ] Parce que Ridge refuse les variables non standardisées.

### Explication

La taille d'un coefficient dépend de l'unité de sa variable ; sans standardisation, la pénalité frapperait plus ou moins fort une même information selon l'unité choisie.

## Question 10

Type : choix unique
Thème : Lasso et Elastic Net
Difficulté : moyen

Quelle propriété distingue le Lasso de Ridge ?

- [ ] Il a toujours une formule exacte.
- [x] Il peut mettre des coefficients exactement à zéro.
- [ ] Il ne nécessite pas de standardisation.
- [ ] Il ne pénalise que l'ordonnée à l'origine.

### Explication

La pénalité L1, de pente constante, pousse les coefficients peu utiles jusqu'à zéro : le Lasso sélectionne des variables.

## Question 11

Type : choix unique
Thème : Lasso et Elastic Net
Difficulté : difficile

Sur 100 variables, 5 seulement ont un effet sur la cible, et l'on n'a que 40 exemples. Quel modèle a les meilleures chances de bien généraliser ?

- [ ] La régression linéaire ordinaire.
- [ ] Ridge.
- [x] Lasso.
- [ ] Un polynôme de degré 2.

### Explication

Le Lasso peut éliminer les 95 variables inutiles et retrouver le modèle creux. Ridge garde toutes les variables et répartit l'effet sur le bruit ; la régression ordinaire et le polynôme surapprennent.

## Question 12

Type : choix unique
Thème : Lasso et Elastic Net
Difficulté : moyen

Pourquoi préférer Elastic Net au Lasso pour des groupes de variables très corrélées ?

- [ ] Parce qu'il est plus rapide.
- [ ] Parce qu'il ne met jamais de coefficient à zéro.
- [x] Parce que sa partie L2 répartit l'effet entre variables corrélées au lieu d'en choisir une au hasard.
- [ ] Parce qu'il n'a pas d'hyperparamètre.

### Explication

Le Lasso garde souvent une seule variable d'un groupe corrélé, de façon instable ; Elastic Net, grâce à sa partie L2, garde le groupe ensemble tout en restant creux.
