Seuil : 70

## Question 1

Type : choix unique
Thème : La jacobienne
Difficulté : facile

Une fonction va de $\mathbb{R}^5$ dans $\mathbb{R}^3$. Quelle est la taille de sa jacobienne ?

- [x] $3 \times 5$
- [ ] $5 \times 3$
- [ ] $3 \times 3$
- [ ] $5 \times 5$

### Explication

Une ligne par sortie (3) et une colonne par entrée (5) : $J_{ij} = \dfrac{\partial f_i}{\partial x_j}$.

## Question 2

Type : choix unique
Thème : La jacobienne
Difficulté : moyen

Quelle est la jacobienne de $\vec{f}(x, y) = (x^2 y,\ x + 3y)$ au point $(2, 1)$ ?

- [ ] $\begin{pmatrix} 4 & 1 \\ 4 & 3 \end{pmatrix}$
- [x] $\begin{pmatrix} 4 & 4 \\ 1 & 3 \end{pmatrix}$
- [ ] $\begin{pmatrix} 2 & 4 \\ 1 & 3 \end{pmatrix}$
- [ ] $\begin{pmatrix} 4 & 4 \\ 3 & 1 \end{pmatrix}$

### Explication

Première ligne : $(2xy,\ x^2) = (4, 4)$ ; deuxième ligne : $(1, 3)$.

## Question 3

Type : vrai ou faux
Thème : La jacobienne
Difficulté : moyen
Réponse : vrai

La jacobienne d'une activation appliquée séparément à chaque composante, comme la sigmoïde dans une couche, est une matrice diagonale.

### Explication

La sortie $a_i = \sigma(z_i)$ ne dépend que de $z_i$ : toutes les dérivées croisées $\dfrac{\partial a_i}{\partial z_j}$ avec $i \neq j$ sont nulles.

## Question 4

Type : numérique
Thème : La règle de la chaîne à plusieurs variables
Difficulté : moyen
Réponse : 4
Tolérance : 0,01

La température vaut $T(x, y) = x^2 y$, et une fourmi suit le chemin $x = t$, $y = t^2$. Que vaut $\dfrac{dT}{dt}$ en $t = 1$ ?

### Explication

$\dfrac{dT}{dt} = \dfrac{\partial T}{\partial x}\dfrac{dx}{dt} + \dfrac{\partial T}{\partial y}\dfrac{dy}{dt} = 2xy \times 1 + x^2 \times 2t = 2 + 2 = 4$ en $(1, 1)$. Vérification : $T = t^4$, de dérivée $4t^3$.

## Question 5

Type : choix unique
Thème : La règle de la chaîne à plusieurs variables
Difficulté : moyen

Comment s'écrit la jacobienne de la composée $\vec{f} \circ \vec{g}$ au point $\vec{x}$ ?

- [ ] $J_{\vec{g}}(\vec{x}) \times J_{\vec{f}}(\vec{x})$
- [x] $J_{\vec{f}}\big(\vec{g}(\vec{x})\big) \times J_{\vec{g}}(\vec{x})$
- [ ] $J_{\vec{f}}(\vec{x}) + J_{\vec{g}}(\vec{x})$
- [ ] $J_{\vec{f}}(\vec{x}) \times J_{\vec{g}}(\vec{x})$

### Explication

On dérive l'extérieur au point $\vec{g}(\vec{x})$, puis on multiplie par la jacobienne de l'intérieur. L'ordre compte : les tailles $(m \times k)(k \times n)$ doivent s'accorder.

## Question 6

Type : choix multiples
Thème : La règle de la chaîne à plusieurs variables
Difficulté : difficile

Quelles affirmations sur la rétropropagation sont vraies ?

- [x] La passe avant calcule les valeurs de chaque nœud et les garde en mémoire
- [x] Chaque nœud multiplie le gradient qu'il reçoit par sa dérivée locale
- [ ] La passe arrière parcourt le graphe de l'entrée vers la sortie
- [x] Avec 10 sigmoïdes à la suite, le gradient de la première couche est multiplié par au plus $0{,}25^{10}$

### Explication

La passe arrière part de la sortie et remonte vers les entrées. La dérivée de la sigmoïde ne dépasse pas $0{,}25$, d'où l'évanouissement du gradient dans les réseaux profonds.

## Question 7

Type : choix unique
Thème : Gradients de fonctions vectorielles
Difficulté : moyen

Quel est le gradient de $f(\vec{x}) = \vec{x}^TA\vec{x}$ quand $A$ est symétrique ?

- [ ] $A\vec{x}$
- [x] $2A\vec{x}$
- [ ] $\vec{x}^TA$
- [ ] $2A$

### Explication

En général, $\nabla(\vec{x}^TA\vec{x}) = (A + A^T)\vec{x}$, qui vaut $2A\vec{x}$ quand $A = A^T$. C'est l'équivalent de « la dérivée de $ax^2$ est $2ax$ ».

## Question 8

Type : choix unique
Thème : Gradients de fonctions vectorielles
Difficulté : moyen

Une couche linéaire calcule $\vec{u} = W\vec{x}$. On connaît $\nabla_{\vec{u}}L$. Que vaut $\nabla_{\vec{x}}L$ ?

- [ ] $W\,\nabla_{\vec{u}}L$
- [x] $W^T\,\nabla_{\vec{u}}L$
- [ ] $\nabla_{\vec{u}}L\,\vec{x}^T$
- [ ] $W^{-1}\,\nabla_{\vec{u}}L$

### Explication

Dans la passe avant, on multiplie par $W$ ; dans la passe arrière, le gradient revient multiplié par la transposée $W^T$. Les tailles le confirment.

## Question 9

Type : vrai ou faux
Thème : Gradients de fonctions vectorielles
Difficulté : moyen
Réponse : vrai

Pour $L = \|W\vec{x} - \vec{y}\|^2$, la matrice $\dfrac{\partial L}{\partial W}$ a la même taille que $W$ et vaut $2(W\vec{x} - \vec{y})\,\vec{x}^T$.

### Explication

Le gradient a toujours la forme de la variable. Le produit extérieur d'une colonne de taille $m$ par une ligne de taille $n$ donne bien une matrice $m \times n$.

## Question 10

Type : choix unique
Thème : La hessienne
Difficulté : moyen

En un point critique, la hessienne a pour valeurs propres $3$, $1$ et $-2$. De quel point s'agit-il ?

- [ ] Un minimum
- [ ] Un maximum
- [x] Un col
- [ ] On ne peut pas conclure

### Explication

Des valeurs propres de signes différents : la fonction remonte dans deux directions et descend dans une troisième. C'est un col.

## Question 11

Type : numérique
Thème : La hessienne
Difficulté : moyen
Réponse : 0,1
Tolérance : 0,001

Pour $f(x, y) = x^2 + 10y^2$, la hessienne vaut $\text{diag}(2, 20)$. En dessous de quelle valeur doit rester le pas $\eta$ pour que la descente de gradient converge ?

### Explication

Il faut $\eta < \dfrac{2}{\lambda_{\max}} = \dfrac{2}{20} = 0{,}1$. C'est la direction la plus courbée qui impose la limite.

## Question 12

Type : choix multiples
Thème : La différentiation automatique
Difficulté : moyen

Quelles affirmations sur la différentiation automatique en mode arrière sont vraies ?

- [x] Elle donne le gradient par rapport à tous les paramètres en une seule passe arrière
- [ ] Elle donne une approximation du gradient, comme les petites différences
- [x] Quand une valeur sert plusieurs fois, les gradients des différents chemins s'additionnent
- [x] Il faut remettre les gradients à zéro entre deux passes arrière

### Explication

Le résultat est exact, aux arrondis près : on applique la règle de la chaîne sur des nombres, sans approximation. Les gradients sont accumulés avec `+=`, d'où l'addition des chemins et la nécessité de la remise à zéro.

## Question 13

Type : numérique
Thème : La différentiation automatique
Difficulté : moyen
Réponse : 7
Tolérance : 0,01

Pour $f(x, y) = (x + y) \times x$ en $x = 2$, $y = 3$, que vaut le gradient de $f$ par rapport à $x$ calculé par la passe arrière ?

### Explication

La multiplication envoie $a = 5$ vers $x$ ; l'addition renvoie $\bar{a} = x = 2$ vers $x$. Les deux chemins s'additionnent : $5 + 2 = 7$. Vérification : $f = x^2 + xy$, donc $\dfrac{\partial f}{\partial x} = 2x + y = 7$.
