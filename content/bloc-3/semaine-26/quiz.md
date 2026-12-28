Seuil : 70

## Question 1

Type : choix unique
Thème : L’initialisation des poids
Difficulté : facile

Quelle initialisation convient à un réseau profond avec des activations ReLU ?

- [ ] Tous les poids à zéro.
- [x] He : variance $2/d$, où $d$ est le nombre d'entrées.
- [ ] Xavier : variance $2/(d + d')$.
- [ ] Une loi normale d'écart-type 1.

### Explication

He compense le fait que ReLU annule environ la moitié des valeurs ; Xavier est conçue pour tanh et la sigmoïde.

## Question 2

Type : numérique
Thème : L’initialisation des poids
Difficulté : moyen
Réponse : 0,0625
Tolérance : 0,001

Quel écart-type l'initialisation de He donne-t-elle aux poids d'une couche à 512 entrées ? Donnez quatre décimales.

### Explication

$\sqrt{2/512} = \sqrt{1/256} = 1/16 = 0{,}0625$.

## Question 3

Type : choix multiples
Thème : L’initialisation des poids
Difficulté : moyen

Dans le réseau de 10 couches du cours, avec l'initialisation par défaut de PyTorch, que constate-t-on ?

- [x] L'écart-type des activations diminue nettement au fil des couches.
- [x] Le gradient de la première couche est bien plus petit que celui de la sortie.
- [x] Le réseau reste au hasard après 20 époques.
- [ ] Le réseau apprend plus vite qu'avec He.

### Explication

La variance par défaut, $1/(3d)$, est six fois plus petite que celle de He : le signal et les gradients s'affaiblissent de couche en couche, et le réseau reste à 10,2 %.

## Question 4

Type : vrai ou faux
Thème : L’initialisation des poids
Difficulté : facile
Réponse : faux

Une initialisation qui fonctionne pour un réseau de 2 couches fonctionne forcément pour un réseau de 20 couches.

### Explication

Un petit écart d'échelle par couche se multiplie avec la profondeur : un facteur 0,7 par couche devient 0,03 après 10 couches.

## Question 5

Type : choix unique
Thème : Optimiseurs et planification du taux d’apprentissage
Difficulté : facile

Dans un test de plage, la perte lissée est minimale vers $\eta = 0{,}04$ et explose au-delà de $0{,}25$. Quel taux de départ choisir ?

- [ ] 0,25
- [ ] 0,04
- [x] Environ 0,02
- [ ] 0,0001

### Explication

On prend un taux un peu inférieur au minimum, environ dix fois sous la zone d'explosion ; 0,0001 serait beaucoup trop lent.

## Question 6

Type : numérique
Thème : Optimiseurs et planification du taux d’apprentissage
Difficulté : moyen
Réponse : 1600

Un `DataLoader` produit 40 lots par époque, et l'on entraîne 40 époques. Quelle valeur donner à `T_max` pour un `CosineAnnealingLR` appelé à chaque pas ?

### Explication

$40 \times 40 = 1\,600$ pas : `T_max` se compte dans l'unité des appels à `planif.step()`.

## Question 7

Type : choix unique
Thème : Optimiseurs et planification du taux d’apprentissage
Difficulté : moyen

Dans quel ordre appelle-t-on l'optimiseur et la planification, à chaque pas ?

- [ ] `planif.step()` puis `optimiseur.step()`
- [x] `optimiseur.step()` puis `planif.step()`
- [ ] Seulement `planif.step()`
- [ ] L'ordre n'a aucune importance

### Explication

La planification met à jour le taux pour le pas suivant, une fois le pas courant effectué ; l'ordre inverse décale la planification et déclenche un avertissement.

## Question 8

Type : choix multiples
Thème : Optimiseurs et planification du taux d’apprentissage
Difficulté : difficile

Sur le réseau de 6 couches, cinq graines par planification donnent : constant 97,6 % ± 0,2 ; cosinus 97,6 % ± 0,6 ; échauffement et cosinus 97,7 % ± 0,6. Quelles conclusions sont justes ?

- [ ] L'échauffement est clairement le meilleur réglage.
- [x] Les écarts entre moyennes sont plus petits que la variation entre graines.
- [x] Sur ce problème, la planification change peu l'exactitude.
- [ ] Les planifications ne servent jamais à rien.

### Explication

0,1 point d'écart avec des écarts-types de 0,2 à 0,6 ne permet pas de conclure. Les planifications comptent ailleurs : longs entraînements, grands taux, Transformers.

## Question 9

Type : choix unique
Thème : Normalisation, dropout et weight decay
Difficulté : facile

Que fait le dropout en évaluation (`modele.eval()`) ?

- [ ] Il éteint toujours la même proportion de neurones.
- [x] Rien : tous les neurones sont utilisés.
- [ ] Il éteint les neurones les moins actifs.
- [ ] Il divise les sorties par $1 - p$.

### Explication

Le dropout n'agit qu'à l'entraînement ; la mise à l'échelle par $1/(1 - p)$ est faite pendant l'entraînement pour que l'évaluation n'ait rien à corriger.

## Question 10

Type : choix unique
Thème : Normalisation, dropout et weight decay
Difficulté : moyen

Pourquoi utilise-t-on AdamW plutôt qu'Adam avec `weight_decay` ?

- [ ] AdamW est plus rapide.
- [x] Avec Adam, la pénalité passe par la division du gradient et n'agit pas de la même force sur tous les poids ; AdamW applique le rétrécissement à part.
- [ ] Adam ne permet pas de pénalité des poids.
- [ ] AdamW n'a pas de taux d'apprentissage.

### Explication

AdamW découple le rétrécissement des poids de l'adaptation du pas, et retrouve le comportement d'une pénalité Ridge.

## Question 11

Type : vrai ou faux
Thème : Normalisation, dropout et weight decay
Difficulté : moyen
Réponse : vrai

Dans le cours, un réseau de 10 couches à l'initialisation par défaut, qui restait au hasard, apprend jusqu'à environ 96 % quand on ajoute une normalisation par lots après chaque couche linéaire.

### Explication

La normalisation par lots garde les activations à une échelle raisonnable à chaque couche : son effet principal est de faciliter l'optimisation (96,3 % après 20 époques).

## Question 12

Type : choix multiples
Thème : Normalisation, dropout et weight decay
Difficulté : difficile

Sur 200 images d'entraînement, que montre l'expérience du cours ?

- [x] Le dropout et la pénalité des poids gagnent moins d'un point en moyenne.
- [x] Six fois plus d'images font gagner environ 5 points sans régularisation.
- [ ] La normalisation par lots est la meilleure régularisation.
- [x] Les régularisations améliorent davantage la perte de test que l'exactitude.

### Explication

93,2 % sans régularisation, 93,8 % au mieux, 98,3 % avec toutes les images. La normalisation par lots (92,7 %) n'est pas d'abord une régularisation.

## Question 13

Type : choix unique
Thème : Suivre ses expériences et fixer les graines
Difficulté : facile

Dix entraînements du même réseau, avec dix graines, donnent de 97,8 % à 98,7 %. Que faut-il rapporter ?

- [ ] Le meilleur résultat, 98,7 %.
- [x] La moyenne et l'écart-type sur les graines.
- [ ] Le résultat de la graine 0.
- [ ] Le résultat médian, sans autre information.

### Explication

La moyenne (98,35 %) et l'écart-type (0,31 point) décrivent la performance et son incertitude ; annoncer la meilleure graine surestime le modèle.

## Question 14

Type : numérique
Thème : Suivre ses expériences et fixer les graines
Difficulté : moyen
Réponse : 0,6
Tolérance : 0,01

Deux réglages A et B, sur les graines 0 à 4, donnent les différences appariées B − A suivantes, en points : 0,7 ; 0,5 ; 0,6 ; 0,6 ; 0,6. Quelle est la moyenne des différences ?

### Explication

$(0{,}7 + 0{,}5 + 0{,}6 + 0{,}6 + 0{,}6)/5 = 0{,}6$. Avec un écart-type d'environ 0,07, B est meilleur sur chaque graine, d'un écart régulier.

## Question 15

Type : choix multiples
Thème : Suivre ses expériences et fixer les graines
Difficulté : moyen

Que doit contenir une ligne du journal d'expériences ?

- [x] La configuration complète, graine comprise.
- [x] Le commit du code et les versions des bibliothèques.
- [x] L'historique par époque et le meilleur résultat de validation.
- [ ] Seulement les expériences réussies.

### Explication

On journalise tout, y compris les échecs : ils évitent de refaire les mêmes erreurs et permettent de comparer honnêtement.
