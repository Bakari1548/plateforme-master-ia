Seuil : 70

## Question 1

Type : numérique
Thème : L'entropie
Difficulté : facile
Réponse : 3
Tolérance : 0,001

Quelle est l'entropie, en bits, d'une loi uniforme sur 8 issues ?

### Explication

Pour une loi uniforme sur $k$ issues, $H = \log_2 k$, donc $\log_2 8 = 3$ bits.

## Question 2

Type : choix unique
Thème : L'entropie
Difficulté : facile

Parmi ces lois sur deux issues, laquelle a la plus grande entropie ?

- [ ] $(0{,}9 \,;\, 0{,}1)$
- [ ] $(1 \,;\, 0)$
- [x] $(0{,}5 \,;\, 0{,}5)$
- [ ] $(0{,}7 \,;\, 0{,}3)$

### Explication

L'entropie est maximale pour la loi uniforme, ici $(0{,}5 \,;\, 0{,}5)$, qui vaut 1 bit. Une issue certaine donne une entropie nulle.

## Question 3

Type : numérique
Thème : L'entropie
Difficulté : moyen
Réponse : 1,75
Tolérance : 0,001

Quelle est l'entropie, en bits, de la loi $\left(\dfrac{1}{2}, \dfrac{1}{4}, \dfrac{1}{8}, \dfrac{1}{8}\right)$ ?

### Explication

$H = \dfrac{1}{2} \times 1 + \dfrac{1}{4} \times 2 + 2 \times \dfrac{1}{8} \times 3 = 1{,}75$ bit : c'est aussi la longueur moyenne du meilleur code.

## Question 4

Type : numérique
Thème : L'entropie croisée
Difficulté : moyen
Réponse : 2,303
Tolérance : 0,01

Un classifieur à 10 classes donne la loi uniforme pour chaque image. Que vaut son entropie croisée moyenne, en nats ?

### Explication

La bonne classe reçoit toujours la probabilité $0{,}1$ : la perte vaut $-\ln 0{,}1 = \ln 10 \approx 2{,}303$. C'est la perte attendue d'un réseau au début de l'entraînement.

## Question 5

Type : choix unique
Thème : L'entropie croisée
Difficulté : moyen

Pour une image dont la vraie classe est « chat », lequel de ces modèles a la plus grande perte d'entropie croisée ?

- [ ] Celui qui donne 0,7 à « chat ».
- [ ] Celui qui donne 0,4 à « chat ».
- [x] Celui qui donne 0,01 à « chat » et 0,98 à « chien ».
- [ ] Celui qui donne la loi uniforme sur 3 classes.

### Explication

La perte vaut $-\ln q_{\text{chat}}$ : environ 0,36, 0,92, 4,61 et 1,10. L'entropie croisée punit très sévèrement les erreurs commises avec assurance.

## Question 6

Type : vrai ou faux
Thème : L'entropie croisée
Difficulté : moyen
Réponse : vrai

Minimiser l'entropie croisée moyenne d'un classifieur revient à maximiser la vraisemblance de ses étiquettes.

### Explication

La perte moyenne est $-\dfrac{1}{n}\sum\ln q_\theta(y_i \mid x_i)$, l'opposé de la log-vraisemblance moyenne.

## Question 7

Type : choix unique
Thème : L'entropie croisée
Difficulté : difficile

Pour une sortie softmax de probabilités $q$ et une étiquette one-hot $p$, que vaut le gradient de l'entropie croisée par rapport aux scores ?

- [ ] $p - q$
- [x] $q - p$
- [ ] $-\ln q$
- [ ] $q(1 - q)$

### Explication

$\dfrac{\partial L}{\partial z_k} = q_k - p_k$ : probabilités prédites moins vraie loi. La descente de gradient augmente le score de la bonne classe et diminue les autres.

## Question 8

Type : choix multiples
Thème : La divergence de Kullback-Leibler
Difficulté : moyen

Quelles affirmations sur la divergence $D_{\text{KL}}(p \,\|\, q)$ sont vraies ?

- [x] Elle est toujours positive ou nulle.
- [ ] Elle est symétrique : $D_{\text{KL}}(p \,\|\, q) = D_{\text{KL}}(q \,\|\, p)$.
- [x] Elle est nulle si et seulement si $p = q$.
- [x] Elle vaut $H(p, q) - H(p)$.

### Explication

La divergence KL est positive, nulle seulement pour $p = q$, et c'est le coût en trop de l'entropie croisée. Mais elle n'est pas symétrique : ce n'est pas une distance.

## Question 9

Type : numérique
Thème : La divergence de Kullback-Leibler
Difficulté : moyen
Réponse : 0,25
Tolérance : 0,001

Quelle est la divergence $D_{\text{KL}}(p \,\|\, q)$, en bits, entre $p = \left(\dfrac{1}{2}, \dfrac{1}{4}, \dfrac{1}{8}, \dfrac{1}{8}\right)$ et la loi uniforme $q$ sur 4 issues ?

### Explication

$H(p, q) = 2$ bits et $H(p) = 1{,}75$ bit, donc $D_{\text{KL}} = 0{,}25$ bit.

## Question 10

Type : choix unique
Thème : La divergence de Kullback-Leibler
Difficulté : difficile

Que se passe-t-il si un modèle $q$ donne une probabilité nulle à un événement qui a une probabilité positive selon $p$ ?

- [ ] La divergence $D_{\text{KL}}(p \,\|\, q)$ vaut 0.
- [ ] La divergence $D_{\text{KL}}(p \,\|\, q)$ devient négative.
- [x] La divergence $D_{\text{KL}}(p \,\|\, q)$ est infinie.
- [ ] Rien : les événements de probabilité nulle sont ignorés.

### Explication

Le terme $p(x)\log\dfrac{p(x)}{0}$ est infini. Un modèle ne doit jamais déclarer impossible ce qui peut arriver ; le lissage évite ce problème.

## Question 11

Type : choix unique
Thème : L'information mutuelle
Difficulté : moyen

Que signifie $I(X ; Y) = 0$ ?

- [ ] $X$ et $Y$ ont la même loi.
- [x] $X$ et $Y$ sont indépendantes.
- [ ] $X$ et $Y$ ont une corrélation égale à 1.
- [ ] $X$ détermine entièrement $Y$.

### Explication

$I(X ; Y) = D_{\text{KL}}(p(x, y) \,\|\, p(x)p(y))$ : elle est nulle si et seulement si la loi jointe est le produit des marginales, c'est-à-dire si les variables sont indépendantes.

## Question 12

Type : vrai ou faux
Thème : L'information mutuelle
Difficulté : moyen
Réponse : vrai

L'information mutuelle peut détecter une dépendance entre deux variables dont la corrélation est nulle.

### Explication

La corrélation ne mesure que l'alignement linéaire. Pour $Y = X^2$ avec $X$ symétrique autour de 0, la corrélation est nulle, mais l'information mutuelle est grande.

## Question 13

Type : choix unique
Thème : Préparer l'examen du bloc
Difficulté : facile

Selon la recherche sur l'apprentissage, quelle méthode de révision est la plus efficace ?

- [ ] Relire ses notes plusieurs fois.
- [ ] Surligner les passages importants.
- [x] Se tester sans regarder le cours, puis se corriger.
- [ ] Réviser tout en une seule longue séance la veille.

### Explication

Chercher à retrouver une notion de mémoire la fixe bien mieux que la relire. Espacer les séances et mélanger les exercices renforcent encore cet effet.
