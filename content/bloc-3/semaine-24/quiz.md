Seuil : 70

## Question 1

Type : choix unique
Thème : Du neurone au perceptron multicouche
Difficulté : facile

Un neurone à activation sigmoïde, entraîné avec l'entropie croisée, est équivalent à :

- [ ] Un arbre de décision de profondeur 1.
- [x] Une régression logistique.
- [ ] Un SVM à noyau gaussien.
- [ ] Une régression linéaire.

### Explication

Il calcule $\sigma(w \cdot x + b)$, exactement la probabilité d'une régression logistique ; sa frontière de décision est un hyperplan.

## Question 2

Type : vrai ou faux
Thème : Du neurone au perceptron multicouche
Difficulté : facile
Réponse : faux

Un réseau à deux couches linéaires, sans fonction d'activation, peut apprendre le XOR.

### Explication

Sans activation, $W_2(W_1x + b_1) + b_2 = (W_2W_1)x + (W_2b_1 + b_2)$ : c'est une seule couche linéaire, dont la frontière est une droite.

## Question 3

Type : numérique
Thème : Du neurone au perceptron multicouche
Difficulté : moyen
Réponse : 1120

Combien de paramètres (poids et biais) a un perceptron multicouche $100 \to 10 \to 10$ ?

### Explication

$100 \times 10 + 10 = 1\,010$ pour la couche cachée, $10 \times 10 + 10 = 110$ pour la sortie : $1\,120$ au total.

## Question 4

Type : choix multiples
Thème : Du neurone au perceptron multicouche
Difficulté : moyen

Que dit le théorème d'approximation universelle ?

- [x] Un réseau à une couche cachée assez large peut approcher toute fonction continue sur un domaine borné.
- [ ] La descente de gradient trouve toujours ce réseau.
- [x] Le nombre de neurones nécessaires peut être très grand.
- [ ] Un réseau qui représente bien une fonction généralise forcément bien.

### Explication

Le théorème garantit l'existence d'un réseau, pas qu'on saura l'apprendre, ni combien de neurones il faut, ni qu'il généralisera.

## Question 5

Type : choix unique
Thème : Fonctions d’activation et de perte
Difficulté : facile

Quelle est la valeur maximale de la dérivée de la sigmoïde ?

- [ ] 1
- [ ] 0,5
- [x] 0,25
- [ ] Elle n'est pas bornée.

### Explication

$\sigma'(z) = \sigma(z)(1 - \sigma(z))$ est maximale en $z = 0$, où elle vaut $0{,}5 \times 0{,}5 = 0{,}25$. Empilée sur plusieurs couches, elle fait s'évanouir le gradient.

## Question 6

Type : numérique
Thème : Fonctions d’activation et de perte
Difficulté : moyen
Réponse : 2,303
Tolérance : 0,01

Au début de l'entraînement, un classifieur à 10 classes prédit environ $1/10$ pour chaque classe. Quelle perte d'entropie croisée attend-on ? Donnez trois décimales.

### Explication

$-\log(1/10) = \log 10 \approx 2{,}303$. Une perte initiale très différente signale un problème d'initialisation ou de calcul.

## Question 7

Type : choix unique
Thème : Fonctions d’activation et de perte
Difficulté : moyen

Avec une sortie softmax et l'entropie croisée, que vaut le gradient de la perte par rapport aux logits, pour un exemple ?

- [x] $p - y$, où $y$ est le vecteur « un parmi $k$ » de la bonne classe.
- [ ] $p(1 - p)$.
- [ ] $-\log p_y$.
- [ ] $y - p$, multiplié par la dérivée de la softmax.

### Explication

La softmax et l'entropie croisée se simplifient ensemble : $\partial L/\partial z = p - y$. Le gradient est grand quand le modèle se trompe.

## Question 8

Type : choix multiples
Thème : Fonctions d’activation et de perte
Difficulté : moyen

Pour indiquer quels objets (voiture, moto, piéton) apparaissent dans une photo, plusieurs pouvant être présents à la fois, quels choix conviennent ?

- [x] Trois neurones de sortie sigmoïdes indépendants.
- [x] Une entropie croisée binaire pour chaque objet.
- [ ] Une softmax sur les trois objets.
- [ ] Une erreur quadratique sur l'indice de l'objet.

### Explication

Les étiquettes ne s'excluent pas : la softmax forcerait la somme des probabilités à 1. On utilise une sigmoïde et une entropie croisée binaire par étiquette.

## Question 9

Type : numérique
Thème : La propagation avant
Difficulté : facile
Réponse : 0

Un neurone caché ReLU a pour poids $(1 ;\ -2)$ et pour biais $0{,}5$. Quelle est sa sortie pour l'entrée $(1 ;\ 1)$ ?

### Explication

$z = 1 - 2 + 0{,}5 = -0{,}5$, et $\text{ReLU}(-0{,}5) = 0$ : le neurone est éteint pour cet exemple.

## Question 10

Type : choix unique
Thème : La propagation avant
Difficulté : moyen

Pour un lot de 50 exemples à 20 variables et une couche cachée de 30 neurones, quelle est la forme de $Z_1 = XW_1 + b_1$ ?

- [ ] (20, 30)
- [x] (50, 30)
- [ ] (30, 50)
- [ ] (50, 20)

### Explication

$X$ est $(50, 20)$, $W_1$ est $(20, 30)$ : le produit est $(50, 30)$, une ligne par exemple, une colonne par neurone caché.

## Question 11

Type : choix unique
Thème : La propagation avant
Difficulté : moyen

Que se passe-t-il si l'on initialise tous les poids d'un réseau à zéro ?

- [ ] Le réseau apprend plus lentement, mais finit par converger.
- [x] Tous les neurones d'une couche restent identiques : la symétrie n'est jamais brisée.
- [ ] Les gradients explosent.
- [ ] Rien : les biais suffisent à différencier les neurones.

### Explication

Des neurones aux poids identiques calculent la même chose et reçoivent le même gradient ; ils restent des copies. Il faut une initialisation aléatoire.

## Question 12

Type : vrai ou faux
Thème : La propagation avant
Difficulté : moyen
Réponse : vrai

L'initialisation de He tire les poids d'une couche avec une variance $2/d$, où $d$ est le nombre d'entrées de la couche, pour compenser le fait que ReLU annule environ la moitié des valeurs.

### Explication

Pour garder la variance des activations constante, il faut $d\,\text{Var}(w) \approx 1$ ; ReLU divise la variance par deux, d'où $\text{Var}(w) = 2/d$.

## Question 13

Type : choix unique
Thème : La rétropropagation
Difficulté : facile

Pour une couche linéaire $Z = HW + b$, quel est le gradient de la perte par rapport à $W$ ?

- [ ] $\delta_Z W^\top$
- [x] $H^\top \delta_Z$
- [ ] $\delta_Z H^\top$
- [ ] $W^\top \delta_Z$

### Explication

Le gradient a la forme de $W$, (entrées, sorties) ; le seul produit de $H$, (n, entrées), et de $\delta_Z$, (n, sorties), qui la donne est $H^\top\delta_Z$.

## Question 14

Type : numérique
Thème : La rétropropagation
Difficulté : moyen
Réponse : 0

Un neurone caché ReLU a reçu $z = -1{,}2$ pour un exemple. Quel gradient ses poids d'entrée reçoivent-ils de cet exemple ?

### Explication

La dérivée de ReLU est nulle pour $z < 0$ : $\delta_z = \delta_h \times 0 = 0$, et les poids d'entrée de ce neurone ne reçoivent rien de cet exemple.

## Question 15

Type : choix multiples
Thème : La rétropropagation
Difficulté : difficile

Vous vérifiez vos gradients par différences finies centrées et obtenez une erreur relative de $0{,}9$ sur tous les poids. Quelles causes sont plausibles ?

- [x] Vous avez oublié de diviser le gradient de sortie par la taille du lot.
- [ ] Votre $\varepsilon$ vaut $10^{-5}$ au lieu de $10^{-4}$.
- [x] Votre rétropropagation a un facteur multiplicatif erroné.
- [ ] Les gradients sont justes : 0,9 est une erreur normale.

### Explication

Une erreur relative proche de 1 sur tous les poids indique un facteur d'échelle erroné : avec un gradient multiplié par 20, l'erreur relative vaut $19/21 \approx 0{,}9$. Une erreur correcte est de l'ordre de $10^{-7}$ ou moins.
