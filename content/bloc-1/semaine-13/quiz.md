Seuil : 70

## Question 1

Type : choix unique
Thème : Extremums et convexité
Difficulté : facile

Quelle propriété rend les fonctions convexes si agréables à optimiser ?

- [ ] Elles n'ont pas de minimum.
- [x] Tout minimum local est un minimum global.
- [ ] Leur gradient ne s'annule jamais.
- [ ] Elles ont toujours exactement deux minimums.

### Explication

Une fonction convexe a la forme d'un bol : il n'y a pas de faux creux, donc un algorithme qui descend la pente ne peut pas se faire piéger.

## Question 2

Type : choix multiples
Thème : Extremums et convexité
Difficulté : moyen

Quelles pertes sont convexes en les paramètres du modèle ?

- [x] L'erreur quadratique de la régression linéaire
- [x] L'entropie croisée de la régression logistique
- [ ] L'entropie croisée d'un réseau de neurones à deux couches cachées
- [x] L'erreur quadratique plus une pénalité ridge

### Explication

Les modèles linéaires avec ces pertes sont convexes, et ajouter une pénalité ridge (convexe) le reste. Un réseau de neurones compose des fonctions non linéaires : sa perte n'est pas convexe.

## Question 3

Type : vrai ou faux
Thème : Extremums et convexité
Difficulté : moyen
Réponse : vrai

En un point critique, si la hessienne a des valeurs propres de signes différents, il s'agit d'un point col.

### Explication

La fonction monte dans les directions de valeur propre positive et descend dans celles de valeur propre négative : ce n'est ni un minimum ni un maximum.

## Question 4

Type : numérique
Thème : Descente de gradient et taux d'apprentissage
Difficulté : facile
Réponse : 3,2
Tolérance : 0,001

On applique la descente de gradient à $f(w) = w^2$ avec $\eta = 0{,}1$ et $w_0 = 5$. Que vaut $w_2$ ?

### Explication

$w_{t+1} = (1 - 2\eta)\,w_t = 0{,}8\,w_t$ : $w_1 = 4$, puis $w_2 = 3{,}2$.

## Question 5

Type : choix unique
Thème : Descente de gradient et taux d'apprentissage
Difficulté : moyen

La perte d'un entraînement augmente à chaque étape, puis devient `nan`. Quelle est la cause la plus probable ?

- [ ] Le taux d'apprentissage est trop petit.
- [x] Le taux d'apprentissage est trop grand.
- [ ] Le jeu de données est trop grand.
- [ ] La fonction de perte est convexe.

### Explication

Un pas trop grand fait sauter par-dessus le minimum, de plus en plus loin : la perte explose.

## Question 6

Type : choix unique
Thème : Descente de gradient et taux d'apprentissage
Difficulté : moyen

Pourquoi standardise-t-on les variables avant une descente de gradient ?

- [ ] Pour rendre la perte convexe.
- [ ] Pour réduire le nombre d'exemples.
- [x] Pour que les courbures soient comparables dans toutes les directions, ce qui permet un pas plus grand.
- [ ] Pour que le gradient soit toujours nul.

### Explication

Une variable de grande échelle rend la perte très pointue dans sa direction et impose un pas minuscule à toutes les autres. Standardiser égalise les courbures.

## Question 7

Type : numérique
Thème : Gradient stochastique et mini-lots
Difficulté : facile
Réponse : 500
Tolérance : 0

Un jeu de 64 000 exemples est découpé en lots de 128. Combien de pas de gradient compte une époque ?

### Explication

$\dfrac{64\,000}{128} = 500$ pas.

## Question 8

Type : choix unique
Thème : Gradient stochastique et mini-lots
Difficulté : moyen

On multiplie la taille des lots par 4. Comment évolue l'erreur typique du gradient estimé ?

- [ ] Elle est multipliée par 4.
- [ ] Elle est divisée par 4.
- [x] Elle est divisée par 2.
- [ ] Elle ne change pas.

### Explication

Le gradient d'un lot est une moyenne de $B$ gradients : son écart-type varie comme $\dfrac{1}{\sqrt{B}}$, ici divisé par $\sqrt{4} = 2$.

## Question 9

Type : vrai ou faux
Thème : Gradient stochastique et mini-lots
Difficulté : moyen
Réponse : faux

Avec un taux d'apprentissage constant, le gradient stochastique finit par s'arrêter exactement au minimum.

### Explication

Près du minimum, le vrai gradient devient petit, mais le bruit des mini-lots reste : les paramètres tremblent autour du minimum. On fait décroître le taux pour s'y poser.

## Question 10

Type : choix unique
Thème : Momentum et Adam
Difficulté : moyen

Comment le momentum réduit-il le zigzag dans une vallée allongée ?

- [ ] En augmentant le taux d'apprentissage à chaque étape.
- [x] En accumulant les gradients passés : les composantes qui changent de signe se compensent, celles qui gardent le même sens s'additionnent.
- [ ] En calculant le gradient exact sur tout le jeu de données.
- [ ] En supprimant la direction la plus pentue.

### Explication

La vitesse $v \leftarrow \beta v + g$ est une moyenne des gradients récents : les oscillations s'amortissent et l'élan s'accumule dans la direction constante.

## Question 11

Type : choix unique
Thème : Momentum et Adam
Difficulté : difficile

À la toute première étape d'Adam, de combien bouge chaque paramètre (en négligeant $\varepsilon$) ?

- [ ] De $\eta$ fois son gradient.
- [x] D'exactement $\eta$, dans le sens opposé à son gradient.
- [ ] De $0{,}1\,\eta$, à cause de $\beta_1 = 0{,}9$.
- [ ] Il ne bouge pas.

### Explication

Après correction de biais, $\hat{m}_1 = g_1$ et $\hat{s}_1 = g_1^2$ : le rapport $\dfrac{\hat{m}_1}{\sqrt{\hat{s}_1}}$ vaut $\pm 1$, quelle que soit l'échelle du gradient.

## Question 12

Type : numérique
Thème : Contraintes et multiplicateurs de Lagrange
Difficulté : moyen
Réponse : 25
Tolérance : 0,01

Parmi les rectangles de périmètre 20, quelle est l'aire maximale ?

### Explication

La méthode de Lagrange donne $x = y = 5$ : le carré de côté 5, d'aire 25.

## Question 13

Type : choix unique
Thème : Contraintes et multiplicateurs de Lagrange
Difficulté : moyen

Au point optimal d'un problème sous la contrainte $g(x, y) = 0$ :

- [ ] le gradient de $f$ est nul
- [x] le gradient de $f$ est parallèle au gradient de $g$
- [ ] le gradient de $f$ est perpendiculaire au gradient de $g$
- [ ] la contrainte coupe la ligne de niveau de $f$ en deux points

### Explication

Au point optimal, la contrainte est tangente à une ligne de niveau de $f$ ; les deux gradients, perpendiculaires à la même courbe, sont parallèles : $\nabla f = \lambda\,\nabla g$.

## Question 14

Type : choix unique
Thème : Dualité et conditions KKT
Difficulté : moyen

À l'optimum d'un problème sous contraintes, une contrainte d'inégalité est inactive (strictement respectée). Que vaut son multiplicateur ?

- [x] 0
- [ ] 1
- [ ] Il est strictement positif.
- [ ] On ne peut rien dire.

### Explication

C'est la complémentarité : $\lambda_i\,g_i(\vec{x}^_) = 0$. Si $g_i(\vec{x}^_) < 0$, alors $\lambda_i = 0$ : desserrer une contrainte qui ne gêne pas ne change rien à l'optimum.

## Question 15

Type : vrai ou faux
Thème : Dualité et conditions KKT
Difficulté : moyen
Réponse : vrai

Pour tout $\lambda \geq 0$, la valeur de la fonction duale $d(\lambda)$ est inférieure ou égale à la valeur optimale du problème de minimisation de départ.

### Explication

C'est la dualité faible : pour un point admissible, $\lambda_i g_i \leq 0$, donc le lagrangien est sous $f$, et son minimum aussi. Pour un problème convexe, la meilleure borne est atteinte : c'est la dualité forte.
