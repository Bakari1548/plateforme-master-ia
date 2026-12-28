Seuil : 70
Durée : 60
Délai : 48
Tirage : Algèbre linéaire = 6
Tirage : Calcul différentiel = 4
Tirage : Probabilités = 4
Tirage : Statistique = 4
Tirage : Optimisation = 3
Tirage : Théorie de l'information = 3

## Question 1

Type : vrai ou faux
Thème : Algèbre linéaire
Difficulté : facile
Semaine : 3
Réponse : vrai

Une famille de 4 vecteurs de $\mathbb{R}^3$ est toujours liée.

### Explication

Dans un espace de dimension 3, une famille libre a au plus 3 vecteurs : au-delà, l'un d'eux est forcément une combinaison linéaire des autres.

## Question 2

Type : numérique
Thème : Algèbre linéaire
Difficulté : facile
Semaine : 4
Réponse : 10
Tolérance : 0

Que vaut le déterminant de $\begin{pmatrix} 3 & 1 \\ 2 & 4 \end{pmatrix}$ ?

### Explication

$ad - bc = 3 \times 4 - 1 \times 2 = 10$.

## Question 3

Type : choix unique
Thème : Algèbre linéaire
Difficulté : facile
Semaine : 4

$A$ est une matrice $2 \times 3$ et $B$ une matrice $3 \times 5$. Quelle est la taille de $AB$ ?

- [ ] $3 \times 3$
- [x] $2 \times 5$
- [ ] $5 \times 2$
- [ ] Le produit n'est pas défini.

### Explication

Le nombre de colonnes de $A$ (3) égale le nombre de lignes de $B$ : le produit existe, de taille « lignes de $A$ × colonnes de $B$ », soit $2 \times 5$.

## Question 4

Type : numérique
Thème : Algèbre linéaire
Difficulté : moyen
Semaine : 4
Réponse : 3
Tolérance : 0

Une matrice $4 \times 6$ est de rang 3. Quelle est la dimension de son noyau ?

### Explication

Théorème du rang : rang + dimension du noyau = nombre de colonnes, donc $6 - 3 = 3$.

## Question 5

Type : vrai ou faux
Thème : Algèbre linéaire
Difficulté : facile
Semaine : 4
Réponse : faux

Pour toutes matrices carrées $A$ et $B$ de même taille, $AB = BA$.

### Explication

Le produit matriciel n'est pas commutatif : appliquer $B$ puis $A$ n'est en général pas la même transformation qu'appliquer $A$ puis $B$.

## Question 6

Type : numérique
Thème : Algèbre linéaire
Difficulté : facile
Semaine : 5
Réponse : 1
Tolérance : 0

Que vaut le produit scalaire de $(1, 2, -1)$ et $(3, 0, 2)$ ?

### Explication

$1 \times 3 + 2 \times 0 + (-1) \times 2 = 1$.

## Question 7

Type : numérique
Thème : Algèbre linéaire
Difficulté : facile
Semaine : 5
Réponse : 7
Tolérance : 0

Que vaut la norme L1 du vecteur $(3, -4)$ ?

### Explication

$\|\vec{x}\|_1 = |3| + |-4| = 7$. Sa norme L2 vaudrait $\sqrt{9 + 16} = 5$.

## Question 8

Type : choix unique
Thème : Algèbre linéaire
Difficulté : moyen
Semaine : 5

Quelle est la projection orthogonale de $\vec{b} = (2, 3)$ sur la droite dirigée par $\vec{a} = (1, 1)$ ?

- [ ] $(2, 3)$
- [ ] $(2{,}5 \,;\, 3)$
- [x] $(2{,}5 \,;\, 2{,}5)$
- [ ] $(5, 5)$

### Explication

$\dfrac{\vec{a} \cdot \vec{b}}{\vec{a} \cdot \vec{a}}\,\vec{a} = \dfrac{5}{2}(1, 1) = (2{,}5 \,;\, 2{,}5)$. Le reste, $(-0{,}5 \,;\, 0{,}5)$, est bien perpendiculaire à $\vec{a}$.

## Question 9

Type : choix multiples
Thème : Algèbre linéaire
Difficulté : moyen
Semaine : 5

Pour la solution $\hat{x}$ des moindres carrés de $A\vec{x} \approx \vec{y}$, quelles affirmations sont vraies ?

- [x] $\hat{x}$ vérifie $A^\top A\hat{x} = A^\top\vec{y}$.
- [x] Les résidus $\vec{y} - A\hat{x}$ sont orthogonaux aux colonnes de $A$.
- [ ] Les résidus sont tous nuls.
- [x] $A\hat{x}$ est la projection de $\vec{y}$ sur l'image de $A$.

### Explication

Les équations normales donnent $\hat{x}$ ; $A\hat{x}$ est le point de l'image de $A$ le plus proche de $\vec{y}$, et le reste lui est orthogonal. Avec des données réelles, les résidus ne sont presque jamais nuls.

## Question 10

Type : numérique
Thème : Algèbre linéaire
Difficulté : moyen
Semaine : 6
Réponse : 5
Tolérance : 0,001

Quelle est la plus grande valeur propre de $\begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$ ?

### Explication

Trace 7, déterminant 10 : les valeurs propres sont les racines de $\lambda^2 - 7\lambda + 10 = 0$, soit 5 et 2.

## Question 11

Type : choix unique
Thème : Algèbre linéaire
Difficulté : moyen
Semaine : 6

Que garantit le théorème spectral pour une matrice symétrique réelle ?

- [ ] Qu'elle est inversible.
- [x] Que ses valeurs propres sont réelles et qu'elle a une base orthonormée de vecteurs propres.
- [ ] Que toutes ses valeurs propres sont positives.
- [ ] Qu'elle est égale à sa propre inverse.

### Explication

Une matrice symétrique s'écrit $S = Q\Lambda Q^\top$ : valeurs propres réelles, vecteurs propres orthogonaux. Elle peut avoir des valeurs propres nulles (non inversible) ou négatives.

## Question 12

Type : numérique
Thème : Algèbre linéaire
Difficulté : difficile
Semaine : 6
Réponse : 0,643
Tolérance : 0,005

Une matrice a pour valeurs singulières 3, 2 et 1. Quelle part de $\sum \sigma_i^2$ conserve son approximation de rang 1 ? (Donnez un nombre entre 0 et 1.)

### Explication

$\dfrac{\sigma_1^2}{\sum\sigma_i^2} = \dfrac{9}{9 + 4 + 1} = \dfrac{9}{14} \approx 0{,}643$.

## Question 13

Type : numérique
Thème : Calcul différentiel
Difficulté : facile
Semaine : 7
Réponse : 4
Tolérance : 0

Soit $f(x, y) = x^2 y + 3y$. Que vaut $\dfrac{\partial f}{\partial x}$ au point $(1, 2)$ ?

### Explication

On dérive en $x$ en traitant $y$ comme une constante : $\dfrac{\partial f}{\partial x} = 2xy$, qui vaut 4 en $(1, 2)$.

## Question 14

Type : choix unique
Thème : Calcul différentiel
Difficulté : facile
Semaine : 7

Dans quelle direction une fonction décroît-elle le plus vite à partir d'un point ?

- [ ] Dans la direction du gradient.
- [x] Dans la direction opposée au gradient.
- [ ] Perpendiculairement au gradient.
- [ ] Selon l'axe des abscisses.

### Explication

La pente dans la direction unitaire $\vec{u}$ vaut $\nabla f \cdot \vec{u}$, minimale pour $\vec{u}$ opposé au gradient : c'est le principe de la descente de gradient.

## Question 15

Type : vrai ou faux
Thème : Calcul différentiel
Difficulté : facile
Semaine : 7
Réponse : vrai

Le gradient d'une fonction en un point est perpendiculaire à la ligne de niveau qui passe par ce point.

### Explication

Le long d'une ligne de niveau, la fonction ne varie pas : la pente $\nabla f \cdot \vec{u}$ y est nulle, donc le gradient est perpendiculaire à la direction de la ligne.

## Question 16

Type : choix unique
Thème : Calcul différentiel
Difficulté : moyen
Semaine : 7

Quelle est la nature du point critique $(0, 0)$ de $f(x, y) = x^2 - y^2$ ?

- [ ] Un minimum.
- [ ] Un maximum.
- [x] Un col.
- [ ] Ce n'est pas un point critique.

### Explication

La hessienne est $\begin{pmatrix} 2 & 0 \\ 0 & -2 \end{pmatrix}$, de valeurs propres de signes opposés : la fonction monte selon $x$ et descend selon $y$.

## Question 17

Type : numérique
Thème : Calcul différentiel
Difficulté : moyen
Semaine : 8
Réponse : 1
Tolérance : 0

Soit $\vec{f}(x, y) = (xy, x + y)$. Que vaut le déterminant de sa jacobienne au point $(2, 3)$ ?

### Explication

$J = \begin{pmatrix} y & x \\ 1 & 1 \end{pmatrix} = \begin{pmatrix} 3 & 2 \\ 1 & 1 \end{pmatrix}$ en $(2, 3)$, de déterminant $3 - 2 = 1$.

## Question 18

Type : choix unique
Thème : Calcul différentiel
Difficulté : moyen
Semaine : 8

Avec $\sigma$ la sigmoïde, que vaut la dérivée de $g(w) = \sigma(wx)$ par rapport à $w$ ?

- [ ] $\sigma(wx)(1 - \sigma(wx))$
- [x] $\sigma(wx)(1 - \sigma(wx))\,x$
- [ ] $\sigma(x)$
- [ ] $\sigma'(w)\,\sigma'(x)$

### Explication

Règle de la chaîne : $\sigma'(wx) \times \dfrac{d(wx)}{dw} = \sigma(wx)(1 - \sigma(wx)) \times x$.

## Question 19

Type : numérique
Thème : Calcul différentiel
Difficulté : moyen
Semaine : 8
Réponse : -4
Tolérance : 0

Que vaut la deuxième composante du gradient de $\|\vec{x}\|^2$ au point $\vec{x} = (1, -2, 3)$ ?

### Explication

$\nabla\|\vec{x}\|^2 = 2\vec{x} = (2, -4, 6)$.

## Question 20

Type : choix unique
Thème : Calcul différentiel
Difficulté : moyen
Semaine : 8

Pourquoi la différentiation automatique en mode arrière (rétropropagation) est-elle adaptée à l'entraînement des réseaux ?

- [ ] Elle donne une approximation rapide du gradient.
- [x] Elle donne le gradient exact d'une perte par rapport à tous les paramètres en une seule passe arrière.
- [ ] Elle évite de calculer la perte.
- [ ] Elle calcule la hessienne à chaque pas.

### Explication

Une passe avant calcule et mémorise les valeurs, une passe arrière propage le gradient : le coût total est de l'ordre de deux à trois fois celui du calcul de la perte, quel que soit le nombre de paramètres.

## Question 21

Type : numérique
Thème : Probabilités
Difficulté : difficile
Semaine : 9
Réponse : 0,167
Tolérance : 0,005

Une maladie touche 1 % de la population. Un test détecte 99 % des malades, et donne un résultat positif chez 5 % des personnes saines. Quelle est la probabilité d'être malade sachant que le test est positif ?

### Explication

Bayes : $\dfrac{0{,}01 \times 0{,}99}{0{,}01 \times 0{,}99 + 0{,}99 \times 0{,}05} \approx 0{,}167$. La maladie étant rare, la plupart des positifs sont des faux positifs.

## Question 22

Type : numérique
Thème : Probabilités
Difficulté : facile
Semaine : 9
Réponse : 3,5
Tolérance : 0,001

Quelle est l'espérance du résultat d'un dé équilibré à six faces ?

### Explication

$\dfrac{1 + 2 + 3 + 4 + 5 + 6}{6} = 3{,}5$.

## Question 23

Type : numérique
Thème : Probabilités
Difficulté : moyen
Semaine : 9
Réponse : 16
Tolérance : 0,001

Quelle est la variance d'une loi binomiale $\mathcal{B}(100 \,;\, 0{,}2)$ ?

### Explication

$np(1 - p) = 100 \times 0{,}2 \times 0{,}8 = 16$.

## Question 24

Type : vrai ou faux
Thème : Probabilités
Difficulté : moyen
Semaine : 9
Réponse : vrai

Pour deux variables aléatoires quelconques, même dépendantes, $E[X + Y] = E[X] + E[Y]$.

### Explication

La linéarité de l'espérance ne demande aucune indépendance. C'est la variance de la somme qui fait intervenir la covariance.

## Question 25

Type : choix unique
Thème : Probabilités
Difficulté : facile
Semaine : 10

Pour une loi normale, quelle proportion des valeurs se trouve à moins de deux écarts-types de la moyenne ?

- [ ] Environ 68 %
- [x] Environ 95 %
- [ ] Environ 99,7 %
- [ ] Environ 50 %

### Explication

68 % à $\pm 1\sigma$, 95 % à $\pm 2\sigma$, 99,7 % à $\pm 3\sigma$.

## Question 26

Type : numérique
Thème : Probabilités
Difficulté : moyen
Semaine : 10
Réponse : 3
Tolérance : 0,001

Quelle est la variance d'une loi uniforme sur $[0, 6]$ ?

### Explication

$\dfrac{(b - a)^2}{12} = \dfrac{36}{12} = 3$.

## Question 27

Type : vrai ou faux
Thème : Probabilités
Difficulté : moyen
Semaine : 10
Réponse : faux

Deux variables dont la corrélation est nulle sont forcément indépendantes.

### Explication

La corrélation ne mesure que l'alignement linéaire : $X$ uniforme sur $[-1, 1]$ et $Y = X^2$ ont une corrélation nulle, mais $Y$ est entièrement déterminée par $X$.

## Question 28

Type : numérique
Thème : Probabilités
Difficulté : moyen
Semaine : 10
Réponse : 0,5
Tolérance : 0,001

Des mesures indépendantes ont un écart-type de 5. Quel est l'écart-type de la moyenne de 100 mesures ?

### Explication

$\dfrac{\sigma}{\sqrt{n}} = \dfrac{5}{10} = 0{,}5$.

## Question 29

Type : numérique
Thème : Statistique
Difficulté : facile
Semaine : 11
Réponse : 0,25
Tolérance : 0,001

Un estimateur a un biais de 0,3 et une variance de 0,16. Quelle est son erreur quadratique moyenne ?

### Explication

$\text{EQM} = \text{biais}^2 + \text{variance} = 0{,}09 + 0{,}16 = 0{,}25$.

## Question 30

Type : numérique
Thème : Statistique
Difficulté : moyen
Semaine : 11
Réponse : 3
Tolérance : 0,001

On modélise des nombres d'appels par heure par une loi de Poisson. On observe 2, 4, 3, 1, 5. Quelle est l'estimation du maximum de vraisemblance de $\lambda$ ?

### Explication

Pour une loi de Poisson, le maximum de vraisemblance est la moyenne observée : $\dfrac{15}{5} = 3$.

## Question 31

Type : choix unique
Thème : Statistique
Difficulté : moyen
Semaine : 11

Le maximum de vraisemblance avec un bruit de loi normale conduit à minimiser :

- [x] l'erreur quadratique
- [ ] l'erreur absolue
- [ ] l'entropie croisée
- [ ] le nombre d'erreurs

### Explication

La log-densité normale contient $-\dfrac{(y - \hat{y})^2}{2\sigma^2}$ : maximiser la vraisemblance revient à minimiser la somme des carrés des écarts.

## Question 32

Type : choix unique
Thème : Statistique
Difficulté : difficile
Semaine : 11

Quelle loi a priori sur les poids correspond à la pénalité ridge $\lambda\|w\|^2$ en estimation MAP ?

- [ ] Une loi uniforme.
- [x] Une loi normale centrée.
- [ ] Une loi de Laplace centrée.
- [ ] Une loi de Poisson.

### Explication

$-\ln$ d'une densité normale centrée est proportionnel à $w^2$ : on retrouve la pénalité ridge. Une loi de Laplace donne la pénalité lasso $\lambda\|w\|_1$.

## Question 33

Type : numérique
Thème : Statistique
Difficulté : moyen
Semaine : 12
Réponse : 0,98
Tolérance : 0,005

Sur 100 utilisateurs, la durée moyenne de session est de 12 minutes, avec un écart-type de 5 minutes. Quelle est la marge d'erreur de l'intervalle de confiance à 95 %, en minutes ?

### Explication

$1{,}96 \times \dfrac{5}{\sqrt{100}} = 1{,}96 \times 0{,}5 = 0{,}98$.

## Question 34

Type : choix unique
Thème : Statistique
Difficulté : moyen
Semaine : 12

Qu'est-ce qu'une p-valeur ?

- [ ] La probabilité que l'hypothèse nulle soit vraie.
- [x] La probabilité, si l'hypothèse nulle est vraie, d'obtenir un résultat au moins aussi extrême que celui observé.
- [ ] La probabilité que l'effet soit important.
- [ ] Le taux d'erreur du test.

### Explication

La p-valeur se calcule en supposant $H_0$ vraie : elle mesure la surprise des données sous $H_0$, pas la probabilité de $H_0$.

## Question 35

Type : numérique
Thème : Statistique
Difficulté : moyen
Semaine : 12
Réponse : 0,364
Tolérance : 0,005

Avec l'a priori $\text{Beta}(1, 1)$, on observe 7 clics sur 20 affichages. Quelle est la moyenne de la loi a posteriori ?

### Explication

L'a posteriori est $\text{Beta}(8, 14)$, de moyenne $\dfrac{8}{22} \approx 0{,}364$.

## Question 36

Type : choix unique
Thème : Statistique
Difficulté : facile
Semaine : 12

Comment construit-on un échantillon bootstrap à partir de $n$ données ?

- [ ] En tirant $n$ valeurs sans remise.
- [x] En tirant $n$ valeurs avec remise parmi les données.
- [ ] En ajoutant un bruit normal à chaque donnée.
- [ ] En gardant la moitié des données.

### Explication

Le tirage avec remise imite un nouvel échantillon de la population, sans hypothèse sur sa loi ; certaines valeurs reviennent plusieurs fois, d'autres manquent.

## Question 37

Type : numérique
Thème : Optimisation
Difficulté : facile
Semaine : 13
Réponse : 4
Tolérance : 0

On applique un pas de descente de gradient à $f(w) = w^2$, avec $\eta = 0{,}25$, depuis $w_0 = 8$. Que vaut $w_1$ ?

### Explication

$w_1 = w_0 - \eta \times 2w_0 = 8 - 0{,}25 \times 16 = 4$.

## Question 38

Type : choix unique
Thème : Optimisation
Difficulté : facile
Semaine : 13

La perte d'un entraînement augmente de plus en plus vite, puis devient `nan`. Quelle est la cause la plus probable ?

- [ ] Un taux d'apprentissage trop petit.
- [x] Un taux d'apprentissage trop grand.
- [ ] Une perte convexe.
- [ ] Des lots trop grands.

### Explication

Un pas trop grand fait sauter par-dessus le minimum, de plus en plus loin : la descente diverge.

## Question 39

Type : vrai ou faux
Thème : Optimisation
Difficulté : facile
Semaine : 13
Réponse : vrai

Pour une fonction convexe, tout minimum local est un minimum global.

### Explication

Une fonction convexe a la forme d'un bol : il n'y a pas de faux creux où un algorithme de descente pourrait se faire piéger.

## Question 40

Type : numérique
Thème : Optimisation
Difficulté : facile
Semaine : 13
Réponse : 200
Tolérance : 0

Un jeu de 10 000 exemples est parcouru par mini-lots de 50. Combien de pas de gradient compte une époque ?

### Explication

$\dfrac{10\,000}{50} = 200$ pas.

## Question 41

Type : choix unique
Thème : Optimisation
Difficulté : moyen
Semaine : 13

Quelles idées l'optimiseur Adam combine-t-il ?

- [ ] La descente de gradient et la méthode de Newton.
- [x] Le momentum et un pas adapté à chaque paramètre (moyenne des carrés des gradients).
- [ ] Le gradient exact et la recherche aléatoire.
- [ ] La régularisation ridge et le lasso.

### Explication

Adam garde une moyenne glissante des gradients (le momentum) et une moyenne glissante de leurs carrés, par laquelle il divise le pas de chaque paramètre.

## Question 42

Type : numérique
Thème : Optimisation
Difficulté : moyen
Semaine : 13
Réponse : 8
Tolérance : 0,001

Quelle est la valeur minimale de $x^2 + y^2$ sous la contrainte $x + y = 4$ ?

### Explication

Lagrange : $(2x, 2y) = \lambda(1, 1)$ donne $x = y$, donc $x = y = 2$ et $x^2 + y^2 = 8$.

## Question 43

Type : numérique
Thème : Théorie de l'information
Difficulté : facile
Semaine : 14
Réponse : 1
Tolérance : 0

Quelle est l'entropie, en bits, d'un lancer de pièce équilibrée ?

### Explication

$-2 \times \dfrac{1}{2}\log_2\dfrac{1}{2} = 1$ bit.

## Question 44

Type : numérique
Thème : Théorie de l'information
Difficulté : facile
Semaine : 14
Réponse : 0,693
Tolérance : 0,005

Un classifieur donne la probabilité 0,5 à la bonne classe d'une image. Quelle est la perte d'entropie croisée de cette image, en nats ?

### Explication

$-\ln 0{,}5 = \ln 2 \approx 0{,}693$.

## Question 45

Type : choix unique
Thème : Théorie de l'information
Difficulté : moyen
Semaine : 14

Pour deux lois $p$ et $q$ sur les mêmes issues, quelle relation est toujours vraie ?

- [ ] $H(p, q) \leq H(p)$
- [x] $H(p, q) \geq H(p)$, avec égalité si et seulement si $q = p$
- [ ] $H(p, q) = H(q, p)$
- [ ] $H(p, q) = 0$ si $q$ est uniforme

### Explication

C'est l'inégalité de Gibbs : coder des données de loi $p$ avec un autre modèle coûte toujours au moins l'entropie. L'écart est la divergence KL.

## Question 46

Type : vrai ou faux
Thème : Théorie de l'information
Difficulté : moyen
Semaine : 14
Réponse : faux

La divergence de Kullback-Leibler est symétrique : $D_{\text{KL}}(p \,\|\, q) = D_{\text{KL}}(q \,\|\, p)$ pour toutes lois $p$ et $q$.

### Explication

En général, les deux sens diffèrent : par exemple, pour des lois de Bernoulli, $D_{\text{KL}}(\mathcal{B}(0{,}5) \,\|\, \mathcal{B}(0{,}9)) \approx 0{,}51$ nat, mais $D_{\text{KL}}(\mathcal{B}(0{,}9) \,\|\, \mathcal{B}(0{,}5)) \approx 0{,}37$ nat.

## Question 47

Type : numérique
Thème : Théorie de l'information
Difficulté : difficile
Semaine : 14
Réponse : 0,208
Tolérance : 0,005

Calculez $D_{\text{KL}}(p \,\|\, q)$, en bits, pour $p = (0{,}5 \,;\, 0{,}5)$ et $q = (0{,}25 \,;\, 0{,}75)$.

### Explication

$0{,}5\log_2\dfrac{0{,}5}{0{,}25} + 0{,}5\log_2\dfrac{0{,}5}{0{,}75} \approx 0{,}5 - 0{,}292 = 0{,}208$ bit.

## Question 48

Type : choix unique
Thème : Théorie de l'information
Difficulté : moyen
Semaine : 14

Que signifie une information mutuelle nulle entre deux variables $X$ et $Y$ ?

- [ ] Qu'elles ont la même entropie.
- [ ] Que leur corrélation vaut 1.
- [x] Qu'elles sont indépendantes.
- [ ] Que $Y$ est une fonction de $X$.

### Explication

$I(X ; Y) = D_{\text{KL}}(p(x, y) \,\|\, p(x)p(y))$ est nulle si et seulement si la loi jointe est le produit des marginales, c'est-à-dire si les variables sont indépendantes.
