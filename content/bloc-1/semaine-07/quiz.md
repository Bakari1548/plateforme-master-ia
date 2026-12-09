Seuil : 70

## Question 1

Type : choix unique
Thème : Dérivées et développement de Taylor
Difficulté : facile

Quelle est la dérivée de $h(x) = (3x + 1)^2$ ?

- [ ] $2(3x + 1)$
- [x] $6(3x + 1)$
- [ ] $3(3x + 1)^2$
- [ ] $9x + 6$

### Explication

Règle de la chaîne : la dérivée de l'extérieur, $2(3x + 1)$, multipliée par la dérivée de l'intérieur, 3.

## Question 2

Type : numérique
Thème : Dérivées et développement de Taylor
Difficulté : moyen
Réponse : 2,025
Tolérance : 0,001

Avec l'approximation d'ordre 1 de $\sqrt{x}$ autour de 4, quelle valeur obtient-on pour $\sqrt{4{,}1}$ ?

### Explication

$\sqrt{4 + h} \approx 2 + \dfrac{h}{4}$, car la dérivée de $\sqrt{x}$ vaut $\dfrac{1}{2\sqrt{x}} = \dfrac{1}{4}$ en 4. Avec $h = 0{,}1$ : $2{,}025$ (la vraie valeur est $2{,}02485$).

## Question 3

Type : vrai ou faux
Thème : Dérivées et développement de Taylor
Difficulté : moyen
Réponse : vrai

Pour un pas $\eta$ assez petit, $f\big(x - \eta f'(x)\big)$ est plus petit que $f(x)$, dès que $f'(x) \neq 0$.

### Explication

À l'ordre 1, $f\big(x - \eta f'(x)\big) \approx f(x) - \eta\,f'(x)^2$, et $f'(x)^2 > 0$. C'est ce qui justifie la descente de gradient. Avec un pas trop grand, en revanche, la fonction peut remonter.

## Question 4

Type : choix unique
Thème : Dérivées partielles et gradient
Difficulté : facile

Quel est le gradient de $f(x, y) = x^3 + 2xy^2$ au point $(1, 2)$ ?

- [ ] $(3, 8)$
- [x] $(11, 8)$
- [ ] $(11, 4)$
- [ ] $(9, 8)$

### Explication

$\dfrac{\partial f}{\partial x} = 3x^2 + 2y^2 = 3 + 8 = 11$ et $\dfrac{\partial f}{\partial y} = 4xy = 8$.

## Question 5

Type : numérique
Thème : Dérivées partielles et gradient
Difficulté : moyen
Réponse : 6,2
Tolérance : 0,01

Une fonction vaut $f(1, 1) = 6$, avec $\nabla f(1, 1) = (-2, -4)$. Avec le plan tangent, quelle valeur prédit-on pour $f(1{,}1;\ 0{,}9)$ ?

### Explication

$f(\vec{a} + \vec{h}) \approx f(\vec{a}) + \nabla f(\vec{a}) \cdot \vec{h} = 6 + (-2)(0{,}1) + (-4)(-0{,}1) = 6{,}2$.

## Question 6

Type : choix multiples
Thème : Dérivées partielles et gradient
Difficulté : moyen

On considère l'erreur quadratique moyenne $L(m, c)$ d'une droite $y = c + m\,x$ sur des données. Quelles affirmations sont vraies ?

- [x] Les variables de $L$ sont les paramètres $m$ et $c$ ; les données sont des constantes
- [x] Le gradient de $L$ est nul à la solution des moindres carrés
- [ ] $\dfrac{\partial L}{\partial m} < 0$ signifie qu'il faut diminuer $m$ pour réduire l'erreur
- [x] $\nabla L$ a autant de composantes que le modèle a de paramètres

### Explication

Une dérivée partielle négative signifie que l'erreur baisse quand on **augmente** le paramètre. Les trois autres affirmations sont vraies : on dérive par rapport aux paramètres, il y a une composante par paramètre, et le gradient nul donne les équations normales.

## Question 7

Type : numérique
Thème : Dérivée directionnelle et lignes de niveau
Difficulté : moyen
Réponse : 6
Tolérance : 0,01

Le gradient d'une fonction vaut $(2, 6)$ en un point. Quelle est la pente dans la direction du vecteur unitaire $(0{,}6;\ 0{,}8)$ ?

### Explication

$D_{\vec{u}} f = \nabla f \cdot \vec{u} = 2 \times 0{,}6 + 6 \times 0{,}8 = 1{,}2 + 4{,}8 = 6$.

## Question 8

Type : choix unique
Thème : Dérivée directionnelle et lignes de niveau
Difficulté : facile

Dans quelle direction une fonction diminue-t-elle le plus vite ?

- [ ] Dans la direction du gradient
- [x] Dans la direction opposée au gradient
- [ ] Perpendiculairement au gradient
- [ ] Le long des axes des coordonnées

### Explication

La pente vaut $\|\nabla f\|\cos\theta$ : elle est la plus négative pour $\theta = 180°$, dans la direction $-\nabla f$. C'est la direction de la descente de gradient.

## Question 9

Type : vrai ou faux
Thème : Dérivée directionnelle et lignes de niveau
Difficulté : moyen
Réponse : vrai

En tout point où il n'est pas nul, le gradient est perpendiculaire à la ligne de niveau qui passe par ce point.

### Explication

Le long d'une ligne de niveau, la fonction ne change pas : la pente y est nulle. Or la pente est nulle exactement dans les directions perpendiculaires au gradient.

## Question 10

Type : choix unique
Thème : Points critiques
Difficulté : moyen

En un point critique, on trouve $f_{xx} = 2$, $f_{yy} = 2$ et $f_{xy} = 3$. De quel point s'agit-il ?

- [ ] Un minimum
- [ ] Un maximum
- [x] Un col
- [ ] On ne peut pas conclure

### Explication

$D = f_{xx}f_{yy} - f_{xy}^2 = 4 - 9 = -5 < 0$ : c'est un col. Le terme croisé, grand, l'emporte sur les courbures selon $x$ et selon $y$, pourtant positives.

## Question 11

Type : choix multiples
Thème : Points critiques
Difficulté : difficile

Quelles affirmations sur les fonctions d'erreur sont vraies ?

- [x] Une fonction convexe n'a qu'un minimum, et il est global
- [ ] La descente de gradient trouve toujours le minimum global
- [x] Dans les réseaux de grande dimension, la plupart des points critiques sont des cols
- [x] Un minimum local n'est pas forcément un minimum global

### Explication

La descente de gradient s'arrête au premier point critique où elle aboutit, qui dépend du point de départ : rien ne garantit qu'il soit global, sauf pour une fonction convexe.

## Question 12

Type : numérique
Thème : Le gradient numérique
Difficulté : moyen
Réponse : 12,01
Tolérance : 0,001

On estime la dérivée de $x^3$ en 2 par la différence centrée $\dfrac{f(2 + h) - f(2 - h)}{2h}$, avec $h = 0{,}1$. Quelle valeur obtient-on ?

### Explication

$\dfrac{2{,}1^3 - 1{,}9^3}{0{,}2} = \dfrac{9{,}261 - 6{,}859}{0{,}2} = 12{,}01$. L'erreur, $0{,}01$, vaut $\dfrac{f'''(2)}{6}h^2 = h^2$.

## Question 13

Type : choix unique
Thème : Le gradient numérique
Difficulté : moyen

Pourquoi n'entraîne-t-on pas les réseaux de neurones avec le gradient numérique ?

- [ ] Parce qu'il est toujours faux
- [x] Parce qu'il demande deux évaluations de la fonction d'erreur par paramètre, ce qui est beaucoup trop lent avec des millions de paramètres
- [ ] Parce qu'il ne marche qu'avec une seule variable
- [ ] Parce qu'il faut connaître la formule du gradient pour l'utiliser

### Explication

Il est juste (à environ $10^{-10}$ près avec la différence centrée), mais coûte $2n$ évaluations pour $n$ paramètres. On l'utilise pour **vérifier** un gradient, et on entraîne avec la rétropropagation (semaine 8).
