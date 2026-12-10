Seuil : 70

## Question 1

Type : numérique
Thème : Intervalles de confiance
Difficulté : facile
Réponse : 0,1
Tolérance : 0,001

Sur 36 visites, le temps de chargement moyen est de 2,4 s, avec un écart-type de 0,6 s. Quelle est l'erreur standard de la moyenne, en secondes ?

### Explication

$\text{ES} = \dfrac{s}{\sqrt{n}} = \dfrac{0{,}6}{6} = 0{,}1$ s.

## Question 2

Type : choix unique
Thème : Intervalles de confiance
Difficulté : moyen

Un intervalle de confiance à 95 % pour une moyenne vaut $[2{,}20 \,;\, 2{,}60]$. Quelle phrase est correcte ?

- [ ] Il y a 95 % de chances que la vraie moyenne soit entre 2,20 et 2,60.
- [ ] 95 % des données sont entre 2,20 et 2,60.
- [x] La méthode utilisée produit des intervalles qui contiennent la vraie moyenne 95 fois sur 100.
- [ ] La moyenne d'un nouvel échantillon tombera entre 2,20 et 2,60 avec 95 % de chances.

### Explication

La vraie moyenne est fixe ; c'est l'intervalle qui est aléatoire. « 95 % » qualifie la méthode de construction. La première phrase est l'interprétation d'un intervalle de crédibilité bayésien.

## Question 3

Type : choix unique
Thème : Intervalles de confiance
Difficulté : facile

Pour diviser par 2 la marge d'erreur d'un intervalle de confiance, il faut :

- [ ] deux fois plus de données
- [x] quatre fois plus de données
- [ ] huit fois plus de données
- [ ] baisser le niveau de confiance à 47,5 %

### Explication

La marge vaut $1{,}96\,\dfrac{s}{\sqrt{n}}$ : elle diminue comme $\dfrac{1}{\sqrt{n}}$.

## Question 4

Type : choix unique
Thème : Tests d'hypothèse et p-valeur
Difficulté : moyen

Que représente une p-valeur de 0,03 ?

- [ ] La probabilité que l'hypothèse nulle soit vraie.
- [x] La probabilité, si l'hypothèse nulle est vraie, d'obtenir un résultat au moins aussi extrême.
- [ ] La probabilité que le résultat soit reproduit.
- [ ] La taille de l'effet observé.

### Explication

La p-valeur se calcule en supposant $H_0$ vraie : elle ne peut pas donner la probabilité de $H_0$, ni mesurer l'importance de l'effet.

## Question 5

Type : vrai ou faux
Thème : Tests d'hypothèse et p-valeur
Difficulté : facile
Réponse : faux

Si la p-valeur est supérieure à 0,05, on a prouvé que l'hypothèse nulle est vraie.

### Explication

On ne rejette pas $H_0$, ce qui veut seulement dire que les données ne suffisent pas à la contredire. Un test peu puissant (petit échantillon) ne rejette souvent rien, même quand il y a un effet.

## Question 6

Type : numérique
Thème : Tests d'hypothèse et p-valeur
Difficulté : moyen
Réponse : 0,64
Tolérance : 0,01

On réalise 20 tests indépendants au seuil de 5 %, alors qu'aucun effet n'existe. Quelle est la probabilité d'obtenir au moins un résultat « significatif » ? (Arrondissez à deux décimales.)

### Explication

$1 - 0{,}95^{20} \approx 0{,}64$ : c'est le piège des comparaisons multiples.

## Question 7

Type : choix multiples
Thème : Le test A/B
Difficulté : moyen

Quelles pratiques sont recommandées pour un test A/B ?

- [x] Affecter les utilisateurs au hasard à chaque version.
- [x] Fixer la taille d'échantillon avant de commencer.
- [ ] Arrêter le test dès que la p-valeur passe sous 0,05.
- [x] Choisir la métrique principale à l'avance.
- [ ] Comparer la semaine avant et la semaine après le changement.

### Explication

La randomisation rend les groupes comparables ; fixer la taille et la métrique à l'avance évite les faux positifs. Arrêter au premier passage sous 0,05 multiplie les faux positifs, et une comparaison avant/après est faussée par tout ce qui change entre les deux périodes.

## Question 8

Type : choix unique
Thème : Le test A/B
Difficulté : difficile

Un test A/B prévu pour détecter un gain de 1 point demande 8 000 visiteurs par version. Combien en faut-il environ pour détecter un gain de 0,5 point, avec le même seuil et la même puissance ?

- [ ] 4 000
- [ ] 16 000
- [x] 32 000
- [ ] 64 000

### Explication

La taille nécessaire varie comme $\dfrac{1}{\delta^2}$ : un effet deux fois plus petit demande quatre fois plus de visiteurs.

## Question 9

Type : choix unique
Thème : Le bootstrap
Difficulté : facile

Comment construit-on un échantillon bootstrap à partir de $n$ données ?

- [ ] En tirant $n$ valeurs sans remise.
- [x] En tirant $n$ valeurs avec remise.
- [ ] En tirant $\dfrac{n}{2}$ valeurs avec remise.
- [ ] En simulant $n$ valeurs d'une loi normale de même moyenne et de même écart-type.

### Explication

Le tirage avec remise de $n$ valeurs imite un nouvel échantillon de la population, sans aucune hypothèse sur sa loi. Sans remise, on retrouverait toujours exactement les mêmes données.

## Question 10

Type : choix unique
Thème : Le bootstrap
Difficulté : moyen

Deux modèles sont évalués sur les mêmes 200 images de test. Pour obtenir l'intervalle de confiance de la différence de précision par bootstrap, on doit :

- [ ] rééchantillonner séparément les résultats de chaque modèle
- [x] rééchantillonner les images, et calculer la différence sur chaque échantillon
- [ ] rééchantillonner les pixels des images
- [ ] réentraîner les modèles sur chaque échantillon bootstrap

### Explication

C'est le bootstrap apparié : on rééchantillonne l'unité tirée au hasard, ici les images de test, en gardant les deux résultats de chaque image ensemble.

## Question 11

Type : numérique
Thème : L'inférence bayésienne
Difficulté : moyen
Réponse : 0,8
Tolérance : 0,001

Avec l'a priori $\text{Beta}(1, 1)$, on observe 3 clics sur 3 affichages. Quelle est la moyenne de la loi a posteriori ?

### Explication

L'a posteriori est $\text{Beta}(1 + 3, 1 + 0) = \text{Beta}(4, 1)$, de moyenne $\dfrac{4}{4 + 1} = 0{,}8$.

## Question 12

Type : choix unique
Thème : L'inférence bayésienne
Difficulté : moyen

Que se passe-t-il quand le nombre de données devient très grand ?

- [ ] L'a priori domine de plus en plus la loi a posteriori.
- [x] Les données dominent, et l'a posteriori dépend de moins en moins de l'a priori.
- [ ] La loi a posteriori devient uniforme.
- [ ] L'intervalle de crédibilité s'élargit.

### Explication

L'a priori équivaut à quelques observations imaginaires ; face à des milliers de vraies observations, il ne pèse presque plus rien, et l'a posteriori se resserre autour de la proportion observée.
