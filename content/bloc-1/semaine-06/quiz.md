Seuil : 70

## Question 1

Type : choix unique
Thème : Valeurs et vecteurs propres
Difficulté : facile

Que signifie $A\vec{v} = 3\vec{v}$, pour un vecteur $\vec{v}$ non nul ?

- [ ] La matrice fait tourner $\vec{v}$ de 3 degrés
- [x] La matrice étire la direction de $\vec{v}$ d'un facteur 3, sans la faire tourner
- [ ] Le vecteur $\vec{v}$ est dans le noyau de $A$
- [ ] Le déterminant de $A$ vaut 3

### Explication

$\vec{v}$ est un vecteur propre de valeur propre 3 : son image reste sur la même droite, trois fois plus longue.

## Question 2

Type : choix unique
Thème : Valeurs et vecteurs propres
Difficulté : moyen

Quelles sont les valeurs propres de $\begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$ ?

- [x] 5 et 2
- [ ] 4 et 3
- [ ] 7 et 10
- [ ] 1 et 2

### Explication

$\det(A - \lambda I) = (4 - \lambda)(3 - \lambda) - 2 = \lambda^2 - 7\lambda + 10 = (\lambda - 5)(\lambda - 2)$. On vérifie : somme 7 = trace, produit 10 = déterminant.

## Question 3

Type : numérique
Thème : Valeurs et vecteurs propres
Difficulté : moyen
Réponse : 4

Une matrice $2 \times 2$ a pour trace 6 et pour déterminant 8. Quelle est sa plus grande valeur propre ?

### Explication

Deux nombres de somme 6 et de produit 8 : 4 et 2. La plus grande vaut 4.

## Question 4

Type : vrai ou faux
Thème : Valeurs et vecteurs propres
Difficulté : moyen
Réponse : faux

Toute matrice réelle $2 \times 2$ possède au moins un vecteur propre réel.

### Explication

Faux. Une rotation d'un quart de tour fait tourner tous les vecteurs : son équation caractéristique $\lambda^2 + 1 = 0$ n'a pas de solution réelle.

## Question 5

Type : choix unique
Thème : Diagonalisation
Difficulté : moyen

Si $A = PDP^{-1}$ avec $D = \begin{pmatrix} 5 & 0 \\ 0 & 2 \end{pmatrix}$, que vaut $A^3$ ?

- [ ] $P^3D^3P^{-3}$
- [x] $PD^3P^{-1}$, avec $D^3 = \begin{pmatrix} 125 & 0 \\ 0 & 8 \end{pmatrix}$
- [ ] $3PDP^{-1}$
- [ ] $P^{-1}D^3P$

### Explication

Dans $(PDP^{-1})(PDP^{-1})(PDP^{-1})$, les $P^{-1}P$ du milieu se simplifient. Il reste $PD^3P^{-1}$, et l'on élève simplement chaque nombre de la diagonale au cube.

## Question 6

Type : choix unique
Thème : Diagonalisation
Difficulté : difficile

Une chaîne de Markov a pour matrice de transition $\begin{pmatrix} 0{,}9 & 0{,}2 \\ 0{,}1 & 0{,}8 \end{pmatrix}$. Vers quelle répartition tend-elle, quel que soit le point de départ ?

- [ ] $(0{,}5;\ 0{,}5)$
- [x] $(2/3;\ 1/3)$
- [ ] $(0{,}9;\ 0{,}1)$
- [ ] Elle ne se stabilise pas

### Explication

Elle tend vers le vecteur propre de valeur propre 1, $(2, 1)$, divisé par la somme de ses composantes. L'autre valeur propre, 0,7, donne un terme en $0{,}7^k$ qui disparaît.

## Question 7

Type : choix multiples
Thème : Matrices symétriques et formes quadratiques
Difficulté : moyen

Que garantit le théorème spectral pour une matrice symétrique réelle ?

- [x] Ses valeurs propres sont réelles
- [x] Elle s'écrit $Q\Lambda Q^T$ avec $Q$ orthogonale
- [x] Ses vecteurs propres associés à des valeurs propres différentes sont orthogonaux
- [ ] Ses valeurs propres sont toutes positives

### Explication

Les trois premières affirmations sont le théorème spectral. Les valeurs propres peuvent être négatives : $\begin{pmatrix} 1 & 2 \\ 2 & 1 \end{pmatrix}$ est symétrique et a pour valeurs propres 3 et $-1$.

## Question 8

Type : choix unique
Thème : Matrices symétriques et formes quadratiques
Difficulté : moyen

La matrice symétrique d'une fonction d'erreur a pour valeurs propres 3 et $-1$. Qu'est le point $(0, 0)$ pour la forme quadratique associée ?

- [ ] Un minimum
- [ ] Un maximum
- [x] Un col (une selle)
- [ ] On ne peut pas savoir

### Explication

Valeurs propres de signes différents : la forme monte dans une direction et descend dans l'autre. Ce n'est ni un minimum ni un maximum.

## Question 9

Type : numérique
Thème : Matrices symétriques et formes quadratiques
Difficulté : facile
Réponse : 2

Que vaut la forme quadratique $q(x, y) = 2x^2 + 2xy + 2y^2$ au point $(1, -1)$ ?

### Explication

$2 \times 1 + 2 \times 1 \times (-1) + 2 \times 1 = 2 - 2 + 2 = 2$.

## Question 10

Type : choix unique
Thème : La décomposition en valeurs singulières
Difficulté : moyen

Que deviennent les vecteurs du cercle unité quand on leur applique une matrice $2 \times 2$ inversible ?

- [ ] Un cercle plus grand
- [x] Une ellipse dont les demi-axes sont les valeurs singulières
- [ ] Un carré
- [ ] Une droite

### Explication

$A = U\Sigma V^T$ : une rotation, un étirement de $\sigma_1$ et $\sigma_2$ selon les axes, une rotation. Le cercle devient une ellipse de demi-axes $\sigma_1$ et $\sigma_2$. Une droite n'apparaît que si une valeur singulière est nulle.

## Question 11

Type : numérique
Thème : La décomposition en valeurs singulières
Difficulté : difficile
Réponse : 3

$A^TA$ a pour valeurs propres 9 et 4. Quelle est la plus grande valeur singulière de $A$ ?

### Explication

Les valeurs propres de $A^TA$ sont les carrés des valeurs singulières : $\sigma_1 = \sqrt{9} = 3$ et $\sigma_2 = \sqrt{4} = 2$.

## Question 12

Type : choix multiples
Thème : Approximation de rang faible
Difficulté : moyen

On garde les $k$ premières couches de la SVD d'une matrice $m \times n$. Quelles affirmations sont justes ?

- [x] On obtient la meilleure approximation de rang $k$ de la matrice
- [x] L'erreur ne dépend que des valeurs singulières qu'on a jetées
- [x] Il faut stocker $k(m + n + 1)$ nombres
- [ ] L'erreur est toujours nulle dès que $k \geq 1$

### Explication

C'est le théorème d'Eckart-Young : l'erreur vaut $\sqrt{\sigma_{k+1}^2 + \cdots + \sigma_r^2}$, nulle seulement si l'on garde toutes les valeurs singulières non nulles.

## Question 13

Type : choix unique
Thème : Approximation de rang faible
Difficulté : difficile

Les carrés des valeurs singulières d'un jeu de données centré valent 50, 30, 10, 5, 3 et 2. Combien de composantes principales faut-il pour expliquer au moins 90 % de la variance ?

- [ ] 2
- [x] 3
- [ ] 4
- [ ] 6

### Explication

Le total vaut 100. Les parts cumulées valent 50 %, 80 %, puis 90 % avec la troisième composante.

## Question 14

Type : numérique
Thème : De la SVD à l’ACP
Difficulté : moyen
Réponse : 5
Tolérance : 0

Une matrice de covariance $2 \times 2$ a pour valeurs propres 8 et 2. On projette les données sur la direction unitaire $\vec{v} = \tfrac{1}{\sqrt{2}}(\vec{e}_1 + \vec{e}_2)$, où $\vec{e}_1$ et $\vec{e}_2$ sont ses vecteurs propres. Quelle est la variance des projections ?

### Explication

$\vec{v}^T S\vec{v} = \sum_i \lambda_i c_i^2 = \tfrac{1}{2} \times 8 + \tfrac{1}{2} \times 2 = 5$, entre la plus petite et la plus grande valeur propre.

## Question 15

Type : choix unique
Thème : De la SVD à l’ACP
Difficulté : moyen

On garde les 3 premières composantes d'une ACP dont les valeurs propres valent 6, 3, 2, 1 et 0,5. Que vaut l'erreur de reconstruction moyenne ?

- [ ] 0
- [ ] 0,5
- [x] 1,5
- [ ] 11

### Explication

L'erreur de reconstruction est la somme des valeurs propres jetées : $1 + 0{,}5 = 1{,}5$. Maximiser la variance conservée et minimiser l'erreur sont le même problème.
