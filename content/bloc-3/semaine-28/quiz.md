Seuil : 70

## Question 1

Type : choix unique
Thème : Les modèles pré-entraînés
Difficulté : facile

Qu'est-ce que le transfer learning ?

- [ ] Entraîner plusieurs modèles et faire voter leurs prédictions.
- [x] Réutiliser un modèle entraîné sur une tâche source pour une tâche cible, souvent avec peu de données.
- [ ] Transférer les données d'un serveur à un autre avant l'entraînement.
- [ ] Réduire la taille d'un modèle en supprimant des couches.

### Explication

On part d'un réseau qui a déjà appris des représentations utiles (bords, textures, formes) sur une grande tâche, et on l'adapte à la tâche cible.

## Question 2

Type : vrai ou faux
Thème : Les modèles pré-entraînés
Difficulté : facile
Réponse : vrai

Les premières couches d'un réseau de vision apprennent des motifs généraux (bords, couleurs, textures), utiles pour beaucoup de tâches.

### Explication

Plus on avance dans le réseau, plus les représentations deviennent spécifiques à la tâche source ; les premières couches sont les plus transférables.

## Question 3

Type : choix multiples
Thème : Les modèles pré-entraînés
Difficulté : moyen

Que faut-il vérifier avant d'utiliser un modèle pré-entraîné ?

- [x] Le prétraitement attendu (taille, normalisation des pixels).
- [x] La licence, qui peut interdire certains usages.
- [x] Les données d'entraînement, et les biais qu'elles peuvent transmettre.
- [ ] Que le modèle ait été entraîné exactement sur les mêmes classes que la cible.

### Explication

Les classes de la source n'ont pas besoin d'être les mêmes : on remplace la tête. En revanche, un mauvais prétraitement, une licence incompatible ou des biais hérités peuvent ruiner le projet.

## Question 4

Type : numérique
Thème : Les modèles pré-entraînés
Difficulté : moyen
Réponse : 5130

Un ResNet-18 se termine par `Linear(512, 1000)`. Combien de paramètres a la nouvelle tête `Linear(512, 10)` ?

### Explication

$512 \times 10 = 5\,120$ poids, plus 10 biais : 5 130.

## Question 5

Type : choix unique
Thème : Les modèles pré-entraînés
Difficulté : moyen

Dans l'expérience du cours, le modèle source (96 % sur MNIST), appliqué tel quel aux chiffres de scikit-learn, obtient 59,6 %. Pourquoi ?

- [ ] Les classes ne sont pas les mêmes.
- [x] Les images cibles sont différentes (plus floues, plus épaisses, d'une autre résolution) : la distribution a changé.
- [ ] Le modèle a oublié MNIST.
- [ ] Le test cible est trop petit pour mesurer quoi que ce soit.

### Explication

Les classes sont les mêmes (0 à 9), mais les images ne se ressemblent pas : c'est un changement de distribution. Il faut adapter le modèle avec quelques exemples cibles.

## Question 6

Type : vrai ou faux
Thème : L’extraction de caractéristiques
Difficulté : facile
Réponse : vrai

Dans l'extraction de caractéristiques, les poids du corps pré-entraîné restent fixes ; seule la nouvelle tête est entraînée.

### Explication

On gèle le corps (`requires_grad_(False)`) et l'on ne passe à l'optimiseur que les paramètres de la tête.

## Question 7

Type : choix unique
Thème : L’extraction de caractéristiques
Difficulté : moyen

Pourquoi peut-on calculer les caractéristiques une seule fois, avant d'entraîner le classifieur ?

- [x] Parce que le corps est gelé : la même image donne toujours le même vecteur.
- [ ] Parce que les caractéristiques ne dépendent pas des images.
- [ ] Parce que la tête n'a pas de paramètres.
- [ ] Parce que PyTorch le fait automatiquement.

### Explication

Le corps est une fonction fixe ; on peut stocker ses sorties et entraîner n'importe quel modèle dessus, ce qui est beaucoup plus rapide.

## Question 8

Type : numérique
Thème : L’extraction de caractéristiques
Difficulté : moyen
Réponse : 1568

Le corps du cours se termine par 32 cartes de $7 \times 7$, aplaties. Combien de caractéristiques produit-il par image ?

### Explication

$32 \times 7 \times 7 = 1\,568$.

## Question 9

Type : choix multiples
Thème : L’extraction de caractéristiques
Difficulté : moyen

Sur l'expérience du cours, que montrent les résultats de l'extraction ?

- [x] Elle bat nettement l'entraînement de zéro quand les images sont rares.
- [x] Une régression logistique sur les caractéristiques gelées fait aussi bien ou mieux qu'une tête neuronale.
- [ ] Son avantage augmente quand on dispose de plus d'images.
- [ ] Elle donne 100 % de test dès 10 images par chiffre.

### Explication

De 4 à 7 points de gain jusqu'à 10 images par chiffre, 1 point avec 100 : l'avantage diminue avec les données. Avec 10 images, l'extraction atteint 90 %, et la régression logistique 91,1 %.

## Question 10

Type : choix unique
Thème : L’extraction de caractéristiques
Difficulté : difficile

La cible est très différente de la source (des spectrogrammes pour un modèle entraîné sur des photos). Où vaut-il mieux couper le réseau ?

- [x] Plus tôt, pour garder des caractéristiques générales.
- [ ] Le plus tard possible, juste avant la sortie de la source.
- [ ] Peu importe, toutes les couches sont équivalentes.
- [ ] Il faut garder la tête de la source.

### Explication

Les dernières couches sont spécialisées pour la tâche source ; quand la cible en est éloignée, les caractéristiques plus précoces, plus générales, transfèrent mieux. On le vérifie sur une validation.

## Question 11

Type : vrai ou faux
Thème : Le fine-tuning
Difficulté : facile
Réponse : faux

Pour un fine-tuning, il faut un taux d'apprentissage plus grand que pour un entraînement de zéro, car le réseau a déjà beaucoup appris.

### Explication

C'est l'inverse : on utilise un petit taux (souvent $10^{-4}$ pour le corps) pour ne pas détruire les bons filtres pré-entraînés.

## Question 12

Type : choix unique
Thème : Le fine-tuning
Difficulté : moyen

Qu'est-ce que le dégel progressif ?

- [ ] Augmenter le taux d'apprentissage à chaque époque.
- [x] Entraîner d'abord la nouvelle tête seule, corps gelé, puis dégeler le corps et continuer avec un petit taux.
- [ ] Supprimer progressivement les couches du réseau.
- [ ] Ajouter des images au jeu d'entraînement au fil des époques.

### Explication

Au début, la tête est aléatoire et ses gradients pourraient abîmer le corps ; on attend qu'elle soit raisonnable avant d'ajuster le corps.

## Question 13

Type : choix unique
Thème : Le fine-tuning
Difficulté : moyen

Sur l'expérience du cours, avec 10 images par chiffre, quelle méthode est en tête ?

- [ ] Le fine-tuning avec un seul taux de $10^{-3}$.
- [ ] Le réseau entraîné de zéro.
- [x] L'extraction de caractéristiques (corps gelé).
- [ ] Le dégel progressif, avec une grande avance.

### Explication

Extraction 90,0 %, taux discriminants 89,7 %, dégel progressif 89,3 %, un seul taux 89,1 %, de zéro 85,9 % : avec si peu d'images, ajuster le corps n'apporte rien.

## Question 14

Type : choix multiples
Thème : Le fine-tuning
Difficulté : difficile

Avec 100 images par chiffre, le fine-tuning à taux discriminants obtient 98,6 % ± 0,4 et l'extraction 98,5 % ± 0,4 (5 tirages). Que peut-on en conclure ?

- [ ] Le fine-tuning est nettement meilleur.
- [x] L'écart est bien plus petit que la variation d'un tirage à l'autre : les deux méthodes sont à égalité sur ce problème.
- [x] Sur ce problème, l'extraction, plus simple, est un choix raisonnable.
- [ ] Il faut toujours choisir la méthode qui a la plus grande moyenne.

### Explication

0,1 point d'écart contre 0,4 point d'écart-type : rien ne permet de départager les méthodes. À égalité, on préfère la plus simple et la moins coûteuse.

## Question 15

Type : choix unique
Thème : Le fine-tuning
Difficulté : difficile

Vous avez beaucoup de données cibles, très différentes de la source. Quelle stratégie est la plus indiquée ?

- [ ] Extraction depuis la dernière couche, corps gelé.
- [x] Fine-tuning de tout le réseau, avec un petit taux, comparé à l'extraction sur la validation.
- [ ] Appliquer le modèle source tel quel.
- [ ] Ne garder que la tête de la source.

### Explication

Avec beaucoup de données, on peut ajuster tout le corps sans surapprendre, et l'adaptation compte d'autant plus que la cible est éloignée. L'extraction reste la référence à battre.
