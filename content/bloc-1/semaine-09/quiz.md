Seuil : 70

## Question 1

Type : numérique
Thème : Probabilité conditionnelle et théorème de Bayes
Difficulté : moyen
Réponse : 0,27
Tolérance : 0,01

Une maladie touche 2 % de la population. Un test est positif chez 90 % des malades et chez 5 % des personnes saines. Un test est positif : quelle est la probabilité que la personne soit malade ?

### Explication

Sur 1 000 personnes : 18 malades positifs et 49 faux positifs. $P(M \mid +) = \dfrac{18}{67} \approx 0{,}27$.

## Question 2

Type : choix unique
Thème : Probabilité conditionnelle et théorème de Bayes
Difficulté : facile

Que dit la formule des probabilités totales ?

- [ ] $P(A) = P(A \mid B) \times P(B \mid A)$
- [x] $P(A) = \sum_i P(B_i)\,P(A \mid B_i)$, quand les $B_i$ couvrent tous les cas sans se chevaucher
- [ ] $P(A \mid B) = P(B \mid A)$
- [ ] $P(A) = 1 - P(A \mid B)$

### Explication

On découpe selon les cas $B_i$ et on additionne les chemins de l'arbre qui mènent à $A$.

## Question 3

Type : vrai ou faux
Thème : Probabilité conditionnelle et théorème de Bayes
Difficulté : moyen
Réponse : faux

Si un test détecte 99 % des malades, alors une personne testée positive a 99 % de chances d'être malade.

### Explication

C'est l'oubli de la fréquence de base : $P(+ \mid M)$ et $P(M \mid +)$ sont différents. Si la maladie est rare, la plupart des positifs peuvent être des faux positifs.

## Question 4

Type : numérique
Thème : Variables aléatoires discrètes
Difficulté : facile
Réponse : 0,1667
Tolérance : 0,002

On lance deux dés. Quelle est la probabilité que la somme soit au moins 10 ?

### Explication

Les sommes 10, 11 et 12 correspondent à $3 + 2 + 1 = 6$ cas sur 36, soit $\dfrac{1}{6} \approx 0{,}1667$.

## Question 5

Type : choix multiples
Thème : Variables aléatoires discrètes
Difficulté : moyen

Quelles affirmations sur la loi d'une variable aléatoire discrète sont vraies ?

- [x] La somme des probabilités de toutes les valeurs vaut 1
- [x] La fonction de répartition $F(x) = P(X \leq x)$ est un escalier qui monte de 0 à 1
- [ ] Deux variables sont indépendantes dès que leurs lois marginales sont égales
- [x] On obtient la loi marginale de $X$ en sommant chaque ligne de la loi jointe

### Explication

L'indépendance exige que la loi jointe soit le produit des marginales, pour toutes les valeurs ; avoir les mêmes marginales n'a rien à voir.

## Question 6

Type : choix unique
Thème : Lois de Bernoulli, binomiale et de Poisson
Difficulté : facile

On compte le nombre de clics parmi 50 visiteurs qui cliquent chacun avec probabilité 0,1, indépendamment. Quelle loi suit ce nombre ?

- [ ] La loi de Bernoulli de paramètre 0,1
- [x] La loi binomiale de paramètres 50 et 0,1
- [ ] La loi de Poisson de paramètre 0,1
- [ ] La loi uniforme sur 0, …, 50

### Explication

On compte les succès de 50 essais indépendants de même probabilité : c'est la loi binomiale $\mathcal{B}(50;\ 0{,}1)$.

## Question 7

Type : numérique
Thème : Lois de Bernoulli, binomiale et de Poisson
Difficulté : moyen
Réponse : 0,0498
Tolérance : 0,001

Un serveur reçoit en moyenne 3 requêtes par minute, selon une loi de Poisson. Quelle est la probabilité de n'en recevoir aucune pendant une minute ?

### Explication

$P(X = 0) = e^{-3} \approx 0{,}0498$.

## Question 8

Type : vrai ou faux
Thème : Lois de Bernoulli, binomiale et de Poisson
Difficulté : moyen
Réponse : vrai

Quand $n$ est grand et $p$ petit, la loi binomiale $\mathcal{B}(n, p)$ est très proche de la loi de Poisson de paramètre $np$.

### Explication

Par exemple, $\mathcal{B}(1\,000;\ 0{,}003)$ et la loi de Poisson de paramètre 3 diffèrent de moins de $0{,}001$ sur chaque probabilité.

## Question 9

Type : numérique
Thème : Espérance et variance
Difficulté : moyen
Réponse : 83,33
Tolérance : 0,5

On lance un dé : on gagne 3 000 francs sur un 6 et on perd 500 francs sinon. Quelle est l'espérance du gain, en francs ?

### Explication

$E[G] = 3\,000 \times \dfrac{1}{6} - 500 \times \dfrac{5}{6} = 500 - 416{,}67 \approx 83{,}33$.

## Question 10

Type : choix multiples
Thème : Espérance et variance
Difficulté : difficile

Quelles égalités sont vraies pour toutes variables aléatoires $X$ et $Y$, indépendantes ou non ?

- [x] $E[X + Y] = E[X] + E[Y]$
- [x] $E[3X + 2] = 3E[X] + 2$
- [ ] $\text{Var}(X + Y) = \text{Var}(X) + \text{Var}(Y)$
- [x] $\text{Var}(3X + 2) = 9\,\text{Var}(X)$

### Explication

L'additivité de la variance exige l'indépendance. Les autres règles sont toujours vraies : ajouter une constante ne change pas la variance, et multiplier par 3 la multiplie par 9.

## Question 11

Type : choix unique
Thème : Espérance et variance
Difficulté : moyen

Quelle est la variance d'une loi binomiale $\mathcal{B}(n, p)$ ?

- [ ] $np$
- [x] $np(1 - p)$
- [ ] $p(1 - p)$
- [ ] $n^2 p(1 - p)$

### Explication

C'est la somme des variances de $n$ variables de Bernoulli indépendantes, chacune de variance $p(1 - p)$.

## Question 12

Type : choix unique
Thème : La simulation de Monte-Carlo
Difficulté : moyen

On estime une probabilité par Monte-Carlo avec 10 000 tirages. Combien de tirages faut-il pour diviser la marge d'erreur par 10 ?

- [ ] 100 000
- [x] 1 000 000
- [ ] 20 000
- [ ] 10 000 000 000

### Explication

La marge varie comme $\dfrac{1}{\sqrt{N}}$ : pour la diviser par 10, il faut multiplier $N$ par 100.

## Question 13

Type : numérique
Thème : La simulation de Monte-Carlo
Difficulté : difficile
Réponse : 0,01
Tolérance : 0,001

Une simulation de 10 000 tirages donne une fréquence de 0,5. Que vaut la marge à deux écarts-types, $2\sqrt{\dfrac{p(1 - p)}{N}}$ ?

### Explication

$2\sqrt{\dfrac{0{,}5 \times 0{,}5}{10\,000}} = 2 \times \dfrac{0{,}5}{100} = 0{,}01$ : l'estimation est à environ un point de pourcentage près.
