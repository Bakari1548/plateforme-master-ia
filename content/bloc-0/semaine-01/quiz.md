Seuil : 70

## Question 1

Type : choix multiples
Thème : Organisation du parcours
Difficulté : facile

Quelles conditions faut-il réunir pour qu'une semaine soit **terminée** ?

- [x] Tous les cours de la semaine sont marqués comme terminés
- [x] Le quiz de la semaine est réussi à 70 % au moins
- [x] Le TP guidé est fait
- [ ] Tous les exercices corrigés ont été envoyés à la plateforme
- [ ] L'examen de bilan du bloc est réussi

### Explication

Une semaine est terminée quand tous ses cours sont marqués comme terminés, que le TP est fait **et** que le quiz est réussi (70 % par défaut). Les exercices corrigés servent à vous entraîner : ils ne sont pas notés. L'examen de bilan arrive seulement à la fin du bloc et ouvre le bloc suivant.

## Question 2

Type : vrai ou faux
Thème : Organisation du parcours
Difficulté : facile
Réponse : faux

Un mauvais score au test de diagnostic empêche de commencer le bloc 1.

### Explication

Faux. Le diagnostic sert seulement à savoir où vous en êtes. Le bloc 1 commence justement par les mathématiques pour que chacun puisse combler ses lacunes.

## Question 3

Type : choix unique
Thème : Test de diagnostic
Difficulté : facile

Dans un domaine du diagnostic, vous avez répondu juste à plus de la moitié des questions, mais pas à toutes. Quel classement obtenez-vous ?

- [ ] Maîtrisé
- [x] À revoir
- [ ] À apprendre

### Explication

« Maîtrisé » demande toutes les réponses justes, « à apprendre » correspond à moins de la moitié. Entre les deux, c'est « à revoir » : suivez les semaines correspondantes normalement.

## Question 4

Type : choix multiples
Thème : Test de diagnostic
Difficulté : facile

Lesquels de ces domaines font partie du test de diagnostic ?

- [x] Algèbre linéaire
- [x] Probabilités
- [ ] Programmation orientée objet
- [x] Fonctions de plusieurs variables
- [ ] Géométrie projective

### Explication

Le test couvre cinq domaines : analyse, fonctions de plusieurs variables, algèbre linéaire, probabilités et statistiques. La programmation n'y figure pas : vous savez déjà programmer.

## Question 5

Type : vrai ou faux
Thème : Environnement de travail
Difficulté : facile
Réponse : faux

Pour utiliser Google Colab, il faut d'abord installer Python et Jupyter sur sa machine.

### Explication

Faux. Colab fonctionne entièrement dans le navigateur : rien à installer. L'installation locale (venv, numpy, jupyter…) n'est utile que si vous préférez travailler sur votre machine.

## Question 6

Type : choix unique
Thème : Dérivées
Difficulté : moyen

Quelle est la dérivée de $f(x) = x^2 \sin x$ ?

- [ ] $2x \cos x$
- [x] $2x \sin x + x^2 \cos x$
- [ ] $2x \sin x - x^2 \cos x$
- [ ] $x^2 \cos x$

### Explication

Avec la règle du produit $(uv)' = u'v + uv'$, en posant $u = x^2$ et $v = \sin x$ : $u' = 2x$ et $v' = \cos x$, donc $f'(x) = 2x \sin x + x^2 \cos x$. La réponse $2x \cos x$ est l'erreur classique : elle dérive chaque facteur séparément.

## Question 7

Type : numérique
Thème : Dérivées
Difficulté : moyen
Réponse : 10

Soit $f(x) = (x^2 + 1)(x - 3)$. Calculez $f'(3)$.

### Explication

Règle du produit avec $u = x^2 + 1$ et $v = x - 3$ : $f'(x) = 2x(x - 3) + (x^2 + 1)$. En $x = 3$ : $f'(3) = 6 \times 0 + 10 = 10$. On peut vérifier en développant : $f(x) = x^3 - 3x^2 + x - 3$, donc $f'(x) = 3x^2 - 6x + 1$ et $f'(3) = 27 - 18 + 1 = 10$.

## Question 8

Type : numérique
Thème : Dérivées
Difficulté : moyen
Réponse : 1

Soit $g(x) = x \, e^x$. Calculez $g'(0)$.

### Explication

$g'(x) = 1 \cdot e^x + x \, e^x = (1 + x)\, e^x$. En $x = 0$ : $g'(0) = 1 \times e^0 = 1$.

## Question 9

Type : numérique
Thème : Matrices
Difficulté : moyen
Réponse : 4

Avec $A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$ et $B = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$, quel est le coefficient de la **ligne 2, colonne 1** du produit $AB$ ?

### Explication

Le coefficient $(AB)_{21}$ est le produit de la ligne 2 de $A$ par la colonne 1 de $B$ : $3 \times 0 + 4 \times 1 = 4$. Le produit complet vaut $AB = \begin{pmatrix} 2 & 1 \\ 4 & 3 \end{pmatrix}$, comme l'affiche `A @ B` dans le cours 1.

## Question 10

Type : vrai ou faux
Thème : Matrices
Difficulté : moyen
Réponse : faux

Pour deux matrices carrées de même taille, on a toujours $AB = BA$.

### Explication

Faux : le produit matriciel n'est pas commutatif. Avec $A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$ et $B = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$, on obtient $AB = \begin{pmatrix} 2 & 1 \\ 4 & 3 \end{pmatrix}$ mais $BA = \begin{pmatrix} 3 & 4 \\ 1 & 2 \end{pmatrix}$ : multiplier par $B$ à droite échange les colonnes, à gauche il échange les lignes.

## Question 11

Type : numérique
Thème : Fonctions de plusieurs variables
Difficulté : moyen
Réponse : 11

Soit $f(x, y) = x^3 + 2xy$. Calculez la dérivée partielle $\dfrac{\partial f}{\partial x}$ au point $(1, 4)$.

### Explication

On dérive par rapport à $x$ en traitant $y$ comme une constante : $\dfrac{\partial f}{\partial x} = 3x^2 + 2y$. Au point $(1, 4)$ : $3 \times 1 + 2 \times 4 = 11$.

## Question 12

Type : choix unique
Thème : Probabilités
Difficulté : facile

On lance deux fois un dé équilibré. Quelle est la probabilité d'obtenir deux 6 ?

- [x] $\dfrac{1}{36}$
- [ ] $\dfrac{1}{12}$
- [ ] $\dfrac{1}{6}$
- [ ] $\dfrac{1}{3}$

### Explication

Les deux lancers sont indépendants, donc on multiplie les probabilités : $\dfrac{1}{6} \times \dfrac{1}{6} = \dfrac{1}{36}$. Additionner ($\dfrac{1}{6} + \dfrac{1}{6} = \dfrac{1}{3}$) est l'erreur classique : l'addition sert pour « l'un ou l'autre », pas pour « l'un et l'autre ».

## Question 13

Type : vrai ou faux
Thème : Statistiques
Difficulté : facile
Réponse : faux

La médiane d'une série est plus sensible aux valeurs extrêmes que sa moyenne.

### Explication

Faux, c'est l'inverse. Pour les salaires 150, 180, 200, 220, 250 et 2 000 (en milliers de F CFA), la moyenne vaut 500 à cause du seul salaire très élevé, alors que la médiane vaut 210. En présence de valeurs aberrantes, la médiane décrit mieux la valeur typique.
