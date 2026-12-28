## Exercice 1 — Série mélangée : dimensionner un réseau

On veut classer des photos de feuilles de manioc de $128 \times 128$ pixels en couleur, en 5 classes.

1. Un perceptron multicouche avec une couche cachée de 256 neurones : combien de paramètres pour cette couche ?
2. Un CNN : `Conv2d(3, 32, 3, padding=1)`, `MaxPool2d(2)`, `Conv2d(32, 64, 3, padding=1)`, `MaxPool2d(2)`, `Conv2d(64, 128, 3, padding=1)`, `AdaptiveAvgPool2d(1)`, `Linear(128, 5)`. Donnez la forme après chaque couche pour une image, et le nombre total de paramètres.
3. Pourquoi le CNN est-il le meilleur choix de départ, au-delà du nombre de paramètres ?

### Correction

1. $128 \times 128 \times 3 = 49\,152$ entrées ; $49\,152 \times 256 + 256 = 12\,583\,168$ paramètres, pour une seule couche.
2. $(32, 128, 128) \to (32, 64, 64) \to (64, 64, 64) \to (64, 32, 32) \to (128, 32, 32) \to (128, 1, 1) \to 5$. Paramètres : $896 + 18\,496 + 73\,856 + 645 = 93\,893$.
3. Il exploite la structure de l'image (motifs locaux, mêmes motifs partout), il accepte d'autres tailles d'image grâce au pooling global, et l'on peut partir d'un réseau pré-entraîné sur des millions d'images (semaine 28), ce qui est essentiel quand on n'a que quelques milliers de photos.

## Exercice 2 — Série mélangée : ce qui change entre entraînement et évaluation

Le réseau suivant est utilisé en production : `Conv2d`, `BatchNorm2d`, `ReLU`, `MaxPool2d`, `Dropout(0.3)`, `Linear`. L'entraînement utilise une augmentation (décalages et rotations).

1. Quelles couches se comportent différemment entre `modele.train()` et `modele.eval()` ?
2. Que faut-il faire de l'augmentation en production ?
3. Un développeur prédit les images une par une en oubliant `modele.eval()`. Quels effets attendez-vous ?

### Correction

1. `BatchNorm2d` (statistiques du lot à l'entraînement, moyennes mobiles en évaluation) et `Dropout` (actif seulement à l'entraînement). Les autres couches ne changent pas.
2. Ne pas l'appliquer : en production, on prédit sur l'image réelle (sauf choix délibéré d'augmentation au moment du test, qui moyenne plusieurs variantes).
3. La normalisation calcule moyenne et variance sur une seule image, ce qui fausse complètement les activations, et le dropout éteint des neurones au hasard : les prédictions deviennent mauvaises et changent d'un appel à l'autre pour la même image.

## Exercice 3 — Série mélangée : lire une expérience

Une équipe annonce : « Notre ResNet de 50 couches atteint 99,1 % sur notre jeu de test, contre 98,7 % pour un ResNet de 18 couches. » Le jeu de test compte 1 000 images ; chaque modèle a été entraîné une fois.

1. Combien d'images de différence cela représente-t-il ?
2. Que manque-t-il pour conclure que le ResNet-50 est meilleur ?
3. Quelles autres informations attendez-vous dans le rapport avant de choisir entre les deux modèles ?

### Correction

1. $0{,}4\,\% \times 1\,000 = 4$ images.
2. Plusieurs graines pour chaque modèle (semaine 26), une comparaison appariée, et un intervalle de confiance : 4 images sur 1 000 sont très probablement dans la variation d'un entraînement à l'autre.
3. Le coût (temps de prédiction, mémoire, consommation), qui compte beaucoup en production ou sur téléphone ; les erreurs par classe ; la robustesse (images décalées, autres conditions de prise de vue) ; la façon dont le jeu de test a été constitué (même source que l'entraînement ou non).

## Exercice 4 — Série mélangée : du perceptron au CNN

Classez ces affirmations en vraies ou fausses, et justifiez.

1. Une couche convolutive est une couche linéaire.
2. Un CNN est invariant à toute translation de l'image.
3. Ajouter des couches à un réseau simple améliore toujours sa perte d'entraînement.
4. L'augmentation de données est une forme de régularisation.
5. Les filtres d'un CNN sont choisis à la main par le concepteur.

### Correction

1. Vrai : c'est une multiplication par une matrice creuse dont les coefficients sont répétés (cours 1, exercice 3) ; la non-linéarité vient de l'activation qui suit.
2. Faux : la convolution est équivariante, le pooling tolère les petits décalages, mais les couches denses finales dépendent de la position ; à 3 pixels, l'exactitude de notre CNN chutait de 96 % à 61 % (cours 2).
3. Faux : c'est le problème de la dégradation ; dans le cours, 31 couches simples n'apprenaient pas mieux que 5, et faisaient moins bien en test (cours 3).
4. Vrai : elle empêche le modèle d'apprendre par cœur les pixels exacts, et injecte une connaissance sur le problème (cours 4).
5. Faux : ils sont appris par rétropropagation ; on choisit seulement leur nombre et leur taille.
