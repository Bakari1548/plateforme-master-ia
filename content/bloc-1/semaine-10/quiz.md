Seuil : 70

## Question 1

Type : vrai ou faux
Thème : Densité et fonction de répartition
Difficulté : facile
Réponse : faux

La valeur $f(x)$ d'une densité est la probabilité que la variable soit égale à $x$, et elle ne peut donc pas dépasser 1.

### Explication

Pour une variable continue, $P(X = x) = 0$. La densité est une probabilité par unité de longueur et peut dépasser 1 : la loi uniforme sur $[0;\ 0{,}5]$ a une densité égale à 2.

## Question 2

Type : numérique
Thème : Densité et fonction de répartition
Difficulté : moyen
Réponse : 0,25
Tolérance : 0,001

Une variable a pour densité $f(x) = 2x$ sur $[0, 1]$. Que vaut $P(X \leq 0{,}5)$ ?

### Explication

$P(X \leq 0{,}5) = \displaystyle\int_0^{0{,}5} 2x\,dx = 0{,}5^2 = 0{,}25$.

## Question 3

Type : choix unique
Thème : Densité et fonction de répartition
Difficulté : moyen

Quel lien y a-t-il entre la densité $f$ et la fonction de répartition $F$ d'une variable continue ?

- [ ] $f$ est l'intégrale de $F$
- [x] $F$ est l'intégrale de $f$ jusqu'à $x$, et $F' = f$
- [ ] $F = 1 - f$
- [ ] Il n'y a pas de lien général

### Explication

$F(x) = \displaystyle\int_{-\infty}^{x} f(t)\,dt$ : l'aire sous la densité à gauche de $x$. En dérivant, on retrouve la densité.

## Question 4

Type : numérique
Thème : Lois uniforme, exponentielle et normale
Difficulté : moyen
Réponse : 0,223
Tolérance : 0,002

Des messages arrivent en moyenne 3 fois par heure. Quelle est la probabilité d'attendre plus d'une demi-heure le prochain message ?

### Explication

L'attente suit la loi exponentielle de paramètre $\lambda = 3$ par heure : $P(X > 0{,}5) = e^{-3 \times 0{,}5} = e^{-1{,}5} \approx 0{,}223$.

## Question 5

Type : choix unique
Thème : Lois uniforme, exponentielle et normale
Difficulté : facile

Pour une loi normale, quelle proportion des valeurs se trouve à moins de deux écarts-types de la moyenne ?

- [ ] Environ 68 %
- [x] Environ 95 %
- [ ] Environ 99,7 %
- [ ] Environ 50 %

### Explication

C'est la règle des 68-95-99,7 : 68 % à un écart-type, 95 % à deux, 99,7 % à trois.

## Question 6

Type : numérique
Thème : Lois uniforme, exponentielle et normale
Difficulté : moyen
Réponse : 1,43
Tolérance : 0,01

Les tailles suivent $\mathcal{N}(170, 7^2)$, en centimètres. Quel est le score $z$ d'une personne de 180 cm ?

### Explication

$z = \dfrac{180 - 170}{7} \approx 1{,}43$ : elle est à 1,43 écart-type au-dessus de la moyenne.

## Question 7

Type : choix multiples
Thème : Covariance, corrélation et loi normale multivariée
Difficulté : moyen

Quelles affirmations sur la corrélation sont vraies ?

- [x] Elle est toujours comprise entre −1 et 1
- [ ] Une corrélation nulle prouve que les deux variables sont indépendantes
- [x] Elle ne mesure que l'intensité d'une relation linéaire
- [ ] Une forte corrélation prouve que l'une des variables cause l'autre

### Explication

Une relation en U peut avoir une corrélation nulle, et une troisième variable peut créer une corrélation sans lien de cause à effet.

## Question 8

Type : numérique
Thème : Covariance, corrélation et loi normale multivariée
Difficulté : moyen
Réponse : 19
Tolérance : 0,01

On a $\text{Var}(X) = 4$, $\text{Var}(Y) = 9$ et $\text{Cov}(X, Y) = 3$. Que vaut $\text{Var}(X + Y)$ ?

### Explication

$\text{Var}(X + Y) = \text{Var}(X) + \text{Var}(Y) + 2\,\text{Cov}(X, Y) = 4 + 9 + 6 = 19$.

## Question 9

Type : choix unique
Thème : Covariance, corrélation et loi normale multivariée
Difficulté : difficile

Les lignes de niveau de la densité d'une loi normale multivariée $\mathcal{N}(\vec{\mu}, \Sigma)$ sont des ellipses. Que représentent leurs axes ?

- [ ] Les axes des coordonnées
- [ ] Les colonnes de $\Sigma$
- [x] Les vecteurs propres de $\Sigma$
- [ ] Le vecteur $\vec{\mu}$

### Explication

L'exposant de la densité est une forme quadratique de matrice $\Sigma^{-1}$ : ses axes sont les vecteurs propres de $\Sigma$, comme en ACP.

## Question 10

Type : choix unique
Thème : La loi des grands nombres
Difficulté : facile

Que dit la loi des grands nombres ?

- [ ] Après une série de « pile », « face » devient plus probable
- [x] La moyenne d'un grand nombre de variables indépendantes de même loi se rapproche de leur espérance
- [ ] Toute variable aléatoire suit une loi normale quand on a beaucoup de données
- [ ] Le nombre de « pile » et de « face » finit par être exactement égal

### Explication

Ce sont les proportions qui convergent, pas les effectifs, et le hasard ne compense pas : chaque lancer reste indépendant des précédents.

## Question 11

Type : numérique
Thème : La loi des grands nombres
Difficulté : moyen
Réponse : 0,25
Tolérance : 0,001

Une variable a pour variance 100. Avec l'inégalité de Bienaymé-Tchebychev, quelle borne obtient-on pour la probabilité qu'elle s'écarte de sa moyenne d'au moins 20 ?

### Explication

$P(|X - \mu| \geq 20) \leq \dfrac{100}{20^2} = 0{,}25$.

## Question 12

Type : choix multiples
Thème : Le théorème central limite
Difficulté : moyen

D'après le théorème central limite, que peut-on dire de la moyenne $\bar{X}_n$ de $n$ variables indépendantes de même loi, d'espérance $\mu$ et d'écart-type $\sigma$, pour $n$ grand ?

- [x] Elle suit approximativement une loi normale
- [ ] Seulement si les variables de départ sont normales
- [x] Son écart-type vaut $\dfrac{\sigma}{\sqrt{n}}$
- [x] Son espérance vaut $\mu$

### Explication

Le résultat vaut quelle que soit la loi de départ, pourvu que la variance soit finie. C'est ce qui rend la loi normale omniprésente.

## Question 13

Type : numérique
Thème : Le théorème central limite
Difficulté : difficile
Réponse : 2401
Tolérance : 5

Combien de personnes faut-il interroger, au minimum, pour estimer une proportion à ± 0,02 près avec 95 % de confiance, dans le pire cas $p = 0{,}5$ ?

### Explication

Il faut $1{,}96\sqrt{\dfrac{0{,}25}{n}} \leq 0{,}02$, soit $n \geq \left(\dfrac{1{,}96}{0{,}02}\right)^2 \times 0{,}25 = 2\,401$.

## Question 14

Type : numérique
Thème : Les inégalités de concentration
Difficulté : moyen
Réponse : 0,271
Tolérance : 0,005

On lance 100 fois une pièce équilibrée. Que vaut la borne de Hoeffding $2e^{-2n\varepsilon^2}$ sur la probabilité que la fréquence de pile s'écarte de 0,5 d'au moins $\varepsilon = 0{,}1$ ?

### Explication

$2e^{-2 \times 100 \times 0{,}01} = 2e^{-2} \approx 0{,}271$. La vraie probabilité vaut environ 0,057 : la borne est sûre, mais large pour un petit écart.

## Question 15

Type : choix unique
Thème : Les inégalités de concentration
Difficulté : difficile

Avec Hoeffding et la borne de l'union, combien d'exemples de test faut-il, en ordre de grandeur, pour estimer à la fois l'exactitude de $K$ modèles avec la même précision ?

- [ ] $K$ fois plus que pour un seul modèle.
- [ ] $\sqrt{K}$ fois plus.
- [x] Un nombre qui augmente seulement comme $\ln K$.
- [ ] Autant que pour un seul modèle.

### Explication

Il faut $n \geq \dfrac{\ln(2K/\delta)}{2\varepsilon^2}$ : le nombre de modèles n'intervient que par son logarithme.
