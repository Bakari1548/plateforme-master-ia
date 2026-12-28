Seuil : 70

## Question 1

Type : choix unique
Thème : Estimateurs, biais et variance
Difficulté : facile

Comment se décompose l'erreur quadratique moyenne d'un estimateur ?

- [ ] Biais + variance
- [x] Biais au carré + variance
- [ ] Biais × variance
- [ ] Variance au carré + biais

### Explication

$\text{EQM} = E[(\hat{\theta} - \theta)^2] = \text{biais}^2 + \text{variance}$ : le terme croisé disparaît.

## Question 2

Type : vrai ou faux
Thème : Estimateurs, biais et variance
Difficulté : moyen
Réponse : faux

Un estimateur sans biais a toujours une erreur quadratique moyenne plus petite qu'un estimateur biaisé.

### Explication

Un estimateur biaisé peut avoir une variance bien plus petite, et donc une erreur totale plus faible : c'est le principe de la régularisation.

## Question 3

Type : numérique
Thème : Estimateurs, biais et variance
Difficulté : moyen
Réponse : 7
Tolérance : 0,01

Quelle est la variance corrigée (en divisant par $n - 1$) de l'échantillon $2, 4, 4, 6, 9$ ?

### Explication

La moyenne vaut 5, la somme des carrés des écarts vaut 28, et $\dfrac{28}{4} = 7$.

## Question 4

Type : numérique
Thème : Le maximum de vraisemblance
Difficulté : facile
Réponse : 0,35
Tolérance : 0,001

Sur 20 personnes, 7 cliquent sur une publicité. Quelle est l'estimation du maximum de vraisemblance de la probabilité de clic ?

### Explication

La log-vraisemblance $7\ln p + 13\ln(1 - p)$ est maximale pour $p = \dfrac{7}{20} = 0{,}35$.

## Question 5

Type : choix multiples
Thème : Le maximum de vraisemblance
Difficulté : moyen

Pourquoi maximise-t-on la log-vraisemblance plutôt que la vraisemblance ?

- [x] Elle a son maximum au même endroit
- [x] Elle transforme un produit en somme, plus facile à dériver
- [x] Elle évite que le produit de nombreuses probabilités devienne trop petit pour l'ordinateur
- [ ] Elle donne un estimateur toujours sans biais

### Explication

Le logarithme est croissant, ce qui conserve le maximum. Il ne change rien au biais : l'estimateur de la variance d'une loi normale reste biaisé.

## Question 6

Type : choix unique
Thème : Le maximum de vraisemblance
Difficulté : moyen

Pour une loi exponentielle, quel est l'estimateur du maximum de vraisemblance de $\lambda$ ?

- [ ] La moyenne $\bar{x}$
- [x] L'inverse de la moyenne $\dfrac{1}{\bar{x}}$
- [ ] La médiane
- [ ] La variance

### Explication

$\ell(\lambda) = n\ln\lambda - \lambda\sum x_i$, dont la dérivée s'annule pour $\lambda = \dfrac{n}{\sum x_i} = \dfrac{1}{\bar{x}}$.

## Question 7

Type : choix unique
Thème : Vraisemblance et fonctions de perte
Difficulté : moyen

Minimiser l'erreur quadratique moyenne revient à maximiser la vraisemblance sous quelle hypothèse ?

- [ ] Le bruit suit une loi de Laplace
- [x] Le bruit suit une loi normale de variance constante
- [ ] Les données suivent une loi de Poisson
- [ ] Les étiquettes suivent une loi de Bernoulli

### Explication

Avec $y_i \sim \mathcal{N}(\hat{y}_i, \sigma^2)$, la log-vraisemblance négative vaut $\dfrac{1}{2\sigma^2}\sum (y_i - \hat{y}_i)^2$ plus une constante.

## Question 8

Type : numérique
Thème : Vraisemblance et fonctions de perte
Difficulté : moyen
Réponse : 2,303
Tolérance : 0,01

Un classifieur donne une probabilité de $0{,}1$ à un exemple qui est en réalité positif. Quelle est sa perte d'entropie croisée ?

### Explication

$-\ln 0{,}1 \approx 2{,}303$ : une erreur confiante coûte très cher.

## Question 9

Type : vrai ou faux
Thème : Vraisemblance et fonctions de perte
Difficulté : moyen
Réponse : vrai

L'erreur absolue est plus robuste que l'erreur quadratique face aux valeurs aberrantes.

### Explication

L'erreur absolue punit un grand écart proportionnellement à sa taille, pas à son carré. Pour une constante, elle donne la médiane, peu sensible aux valeurs extrêmes, alors que l'erreur quadratique donne la moyenne.

## Question 10

Type : numérique
Thème : Estimation MAP et régularisation
Difficulté : moyen
Réponse : 0,8
Tolérance : 0,001

On obtient 3 « pile » sur 3 lancers. Quelle est l'estimation MAP de la probabilité de « pile », avec l'a priori $p(1 - p)$ qui donne $\dfrac{k + 1}{n + 2}$ ?

### Explication

$\dfrac{3 + 1}{3 + 2} = 0{,}8$, au lieu de 1 pour le maximum de vraisemblance.

## Question 11

Type : choix unique
Thème : Estimation MAP et régularisation
Difficulté : moyen

Quel a priori sur les coefficients donne la régularisation L2 (ridge) ?

- [x] Une loi normale centrée en 0
- [ ] Une loi de Laplace centrée en 0
- [ ] Une loi uniforme
- [ ] Une loi exponentielle

### Explication

$-\ln$ d'une densité normale centrée est proportionnel à $w^2$ : on obtient la pénalité $\lambda\|w\|^2$. La loi de Laplace donne la pénalité L1.

## Question 12

Type : choix multiples
Thème : Estimation MAP et régularisation
Difficulté : difficile

Quelles affirmations sur la régularisation sont vraies ?

- [x] Le lasso peut mettre des coefficients exactement à zéro
- [x] Avec beaucoup de données, l'estimation MAP se rapproche du maximum de vraisemblance
- [ ] Ridge supprime les variables inutiles en annulant leurs coefficients
- [x] Une régularisation trop forte crée un biais important

### Explication

Ridge rétrécit les coefficients sans les annuler ; c'est le lasso, avec les coins de son losange, qui en annule. Trop régulariser écrase les coefficients vers 0 : c'est du sous-apprentissage.
