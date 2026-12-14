Seuil : 70

## Question 1

Type : numérique
Thème : La convolution
Difficulté : facile
Réponse : 24

Quel est le côté de la sortie d'une convolution $5 \times 5$, sans remplissage et avec un pas de 1, sur une image de $28 \times 28$ ?

### Explication

$(28 + 0 - 5)/1 + 1 = 24$.

## Question 2

Type : numérique
Thème : La convolution
Difficulté : moyen
Réponse : 448

Combien de paramètres (poids et biais) a `nn.Conv2d(3, 16, 3)` ?

### Explication

$16 \times 3 \times 3 \times 3 = 432$ poids, plus 16 biais : 448. Ce nombre ne dépend pas de la taille de l'image.

## Question 3

Type : choix multiples
Thème : La convolution
Difficulté : moyen

Pourquoi la convolution convient-elle aux images ?

- [x] Chaque sortie ne dépend que d'une petite zone de l'image.
- [x] Le même filtre est appliqué à toutes les positions.
- [ ] Elle a autant de paramètres qu'une couche dense.
- [x] Un motif décalé dans l'image produit une réponse décalée de la même façon.

### Explication

Connexions locales, poids partagés et équivariance par translation ; la convolution a beaucoup moins de paramètres qu'une couche dense.

## Question 4

Type : vrai ou faux
Thème : La convolution
Difficulté : facile
Réponse : faux

Dans un réseau convolutif, le concepteur choisit à la main les valeurs des filtres, comme le détecteur de bords du cours.

### Explication

Les filtres sont appris par rétropropagation ; le concepteur choisit seulement leur nombre, leur taille, le remplissage et le pas.

## Question 5

Type : choix unique
Thème : Pooling et architecture d’un CNN
Difficulté : facile

Que produit un max pooling $2 \times 2$ appliqué à une carte de forme $(32, 14, 14)$ ?

- [ ] (16, 14, 14)
- [x] (32, 7, 7)
- [ ] (32, 28, 28)
- [ ] (64, 7, 7)

### Explication

Le pooling divise la hauteur et la largeur par deux et garde le nombre de canaux ; il n'a pas de paramètre.

## Question 6

Type : numérique
Thème : Pooling et architecture d’un CNN
Difficulté : moyen
Réponse : 1568

Après deux blocs convolution et max pooling $2 \times 2$, un CNN produit 32 cartes à partir d'une image de $28 \times 28$ (les convolutions gardent la taille). Combien de valeurs contient le vecteur aplati ?

### Explication

$28 \to 14 \to 7$ : $32 \times 7 \times 7 = 1\,568$ valeurs.

## Question 7

Type : choix unique
Thème : Pooling et architecture d’un CNN
Difficulté : moyen

Dans le CNN du cours (105 866 paramètres), où se trouve la plus grande partie des paramètres ?

- [ ] Dans la première convolution.
- [ ] Dans les couches de pooling.
- [x] Dans la première couche dense, qui reçoit le vecteur aplati.
- [ ] Dans la couche de sortie.

### Explication

La couche dense $1\,568 \to 64$ compte 100 416 paramètres, 95 % du total ; d'où le pooling moyen global des architectures modernes.

## Question 8

Type : choix multiples
Thème : Pooling et architecture d’un CNN
Difficulté : difficile

Sur les images de test décalées de 3 pixels, le CNN du cours passe de 96,1 % à 61,1 %. Quelles affirmations sont justes ?

- [x] Le CNN n'est pas invariant aux translations.
- [ ] Le perceptron multicouche résiste mieux que le CNN.
- [x] Les couches denses finales dépendent de la position.
- [x] Les images d'entraînement, centrées, ne montraient pas de chiffres décalés.

### Explication

Le perceptron tombe à 45,9 %, plus bas encore. Le CNN tolère les petits décalages mais n'a pas appris les grands ; l'augmentation de données y remédie.

## Question 9

Type : choix unique
Thème : De LeNet à ResNet
Difficulté : facile

Quelle est l'idée principale de ResNet ?

- [ ] Utiliser des filtres de très grande taille.
- [x] Ajouter l'entrée d'un bloc à sa sortie (connexion résiduelle).
- [ ] Supprimer les fonctions d'activation.
- [ ] Entraîner chaque couche séparément.

### Explication

Le bloc calcule $\mathrm{ReLU}(F(x) + x)$ : apprendre « ne rien changer » devient facile, et le gradient traverse le raccourci.

## Question 10

Type : vrai ou faux
Thème : De LeNet à ResNet
Difficulté : moyen
Réponse : vrai

Sans connexions résiduelles, un réseau convolutif plus profond peut avoir une perte d'entraînement plus élevée qu'un réseau moins profond.

### Explication

C'est la dégradation, observée par les auteurs de ResNet sur ImageNet : un problème d'optimisation, pas de surapprentissage. Dans notre petite expérience, 31 couches simples n'apprennent pas mieux que 5 (perte de 0,8 à 1,0) et font 66,6 % en test, contre 92,5 % avec des connexions résiduelles.

## Question 11

Type : numérique
Thème : De LeNet à ResNet
Difficulté : moyen
Réponse : 1

Pour un bloc $y = F(x) + x$ à une seule variable, quelle valeur s'ajoute toujours à $F'(x)$ dans la dérivée $dy/dx$ ?

### Explication

$dy/dx = F'(x) + 1$ : le terme 1 transmet le gradient même quand $F'(x)$ est très petit.

## Question 12

Type : choix unique
Thème : De LeNet à ResNet
Difficulté : difficile

Deux convolutions $3 \times 3$ successives, de 64 canaux vers 64 canaux, remplacent une convolution $5 \times 5$. Quel est l'effet sur le nombre de poids ?

- [ ] Il augmente d'environ 44 %.
- [x] Il baisse d'environ 28 %, pour le même champ récepteur.
- [ ] Il ne change pas.
- [ ] Il est divisé par quatre.

### Explication

$2 \times 9 = 18$ poids par paire de canaux contre 25 : $73\,728$ contre $102\,400$, soit 28 % de moins, avec une non-linéarité de plus. C'est l'idée de VGG.

## Question 13

Type : choix unique
Thème : L’augmentation de données
Difficulté : facile

Laquelle de ces transformations est une mauvaise augmentation pour des chiffres manuscrits ?

- [ ] Un décalage de 2 pixels.
- [ ] Une rotation de 10 degrés.
- [x] Une rotation de 180 degrés.
- [ ] Un léger effacement d'un petit rectangle.

### Explication

Tourné de 180 degrés, un 6 devient un 9 : l'étiquette change. Une augmentation ne doit jamais changer la classe.

## Question 14

Type : choix multiples
Thème : L’augmentation de données
Difficulté : moyen

Avec 500 images d'entraînement, l'augmentation (décalage de ±2 pixels, rotation de ±10°) fait passer le test de 89,4 % à 93,5 %. Que peut-on dire ?

- [x] Elle améliore aussi fortement la robustesse aux décalages.
- [ ] La perte d'entraînement est plus basse avec augmentation.
- [x] Les résultats sont plus stables d'une graine à l'autre.
- [ ] Elle doit aussi être appliquée au test pour être juste.

### Explication

À 3 pixels, l'exactitude passe de 49,3 % à 85,5 %, et l'écart-type de 1,0 à 0,1 point. La perte d'entraînement reste plus haute (le modèle n'apprend plus par cœur), et l'on n'augmente jamais le test.

## Question 15

Type : vrai ou faux
Thème : L’augmentation de données
Difficulté : facile
Réponse : vrai

Une symétrie horizontale est une augmentation raisonnable pour reconnaître des maladies sur des photos de feuilles de manioc.

### Explication

Une feuille vue dans l'autre sens garde les mêmes symptômes, et de telles images peuvent se présenter à l'usage ; ce ne serait pas le cas pour du texte ou des chiffres.
