Seuil : 70

## Question 1

Type : choix multiples
Thème : Documenter et publier un projet de deep learning
Difficulté : facile

Que doit contenir le dépôt d'un projet de deep learning publié ?

- [x] Le code qui produit tous les chiffres annoncés.
- [x] Les versions des bibliothèques et les graines utilisées.
- [x] Un lien vers les données et leur licence.
- [ ] Les données elles-mêmes, quelle que soit leur licence.

### Explication

On ne redistribue pas des données sans en vérifier la licence ; un lien et un script de vérification suffisent. Le reste rend le projet reproductible.

## Question 2

Type : choix unique
Thème : Documenter et publier un projet de deep learning
Difficulté : facile

À quoi sert une fiche de modèle (_model card_) ?

- [ ] À décrire l'architecture couche par couche.
- [x] À dire l'usage prévu, les usages déconseillés, les données, les résultats et les limites du modèle.
- [ ] À remplacer le README du dépôt.
- [ ] À stocker les poids du modèle.

### Explication

Proposée par Mitchell et al. (2019), elle évite qu'un modèle soit utilisé là où il n'a pas été évalué.

## Question 3

Type : choix unique
Thème : Documenter et publier un projet de deep learning
Difficulté : moyen

Sur WolBanking77 (découpage 5K, wolof), quel modèle obtient le meilleur F1 macro dans le mini-projet, sans pré-entraînement ?

- [ ] Le petit Transformer entraîné de zéro.
- [ ] Le sac d'embeddings de mots.
- [x] TF-IDF de morceaux de caractères et régression logistique.
- [ ] TF-IDF de mots et régression logistique.

### Explication

74,5 % contre 67,8 % (TF-IDF de mots), 67,5 % (sac d'embeddings) et 51,1 % (Transformer de zéro). Avec 4 000 phrases, la référence classique gagne.

## Question 4

Type : vrai ou faux
Thème : Documenter et publier un projet de deep learning
Difficulté : moyen
Réponse : faux

Dans WolBanking77, le découpage « full » est préférable au découpage « 5K », car il contient plus de phrases.

### Explication

L'audit du mini-projet montre environ 1 950 étiquettes fausses parmi les phrases propres à « full » : on travaille sur « 5K », sans jamais mêler les deux découpages.

## Question 5

Type : numérique
Thème : Documenter et publier un projet de deep learning
Difficulté : moyen
Réponse : 2,1
Tolérance : 0,1

Le test de 5K contient 1 000 phrases ; l'intention la plus fréquente en a 21. Quelle exactitude (en %) obtient un modèle qui répond toujours cette intention ?

### Explication

$21 / 1\,000 = 2{,}1$ %. Avec 77 intentions, la réponse « majoritaire » est inutile ; son F1 macro est presque nul (0,1 %).

## Question 6

Type : choix multiples
Thème : Documenter et publier un projet de deep learning
Difficulté : difficile

En wolof, la référence TF-IDF obtient 74,5 % de F1 macro ; en français, sur les mêmes phrases, 87,6 %. Quelles affirmations sont justifiées par le mini-projet ?

- [x] L'écart ne s'explique pas par les mots inconnus : 2,1 % des mots du test wolof sont absents de l'entraînement, contre 1,6 % en français.
- [x] Une orthographe et des traductions plus variables en wolof sont une piste plausible, à vérifier.
- [ ] Le wolof est une langue intrinsèquement plus ambiguë que le français.
- [x] Un modèle pré-entraîné adapté au wolof est la piste la plus prometteuse pour réduire l'écart.

### Explication

Une expérience ne permet pas de conclure sur une langue en général : on propose des explications vérifiables, sans généraliser.

## Question 7

Type : choix unique
Thème : Documenter et publier un projet de deep learning
Difficulté : moyen

Pourquoi une démonstration doit-elle afficher plusieurs intentions avec leurs probabilités, plutôt qu'une seule réponse ?

- [ ] Pour aller plus vite.
- [x] Pour que l'utilisateur voie quand le modèle hésite.
- [ ] Parce que Gradio l'impose.
- [ ] Pour augmenter l'exactitude du modèle.

### Explication

Une seule réponse cache l'incertitude ; les trois intentions les plus probables, avec leurs probabilités, la rendent visible.

## Question 8

Type : choix unique
Thème : Réviser la rétropropagation et l’attention
Difficulté : facile

Pour une couche linéaire $Z = HW + b$, que vaut $\partial L / \partial W$ ?

- [x] $H^\top \delta_Z$
- [ ] $\delta_Z W^\top$
- [ ] $\delta_Z H$
- [ ] $W^\top \delta_Z$

### Explication

C'est le seul produit qui donne la forme de $W$ ; $\delta_Z W^\top$ est le gradient par rapport à $H$.

## Question 9

Type : numérique
Thème : Réviser la rétropropagation et l’attention
Difficulté : moyen
Réponse : 0,39
Tolérance : 0,01

Deux positions ont les scores $s = (1 ;\ 0)$ et les valeurs $v = (4 ;\ 2)$. Que vaut $\partial c / \partial s_1 = \alpha_1 (v_1 - c)$, où $c$ est la sortie de l'attention ?

### Explication

$\alpha_1 \approx 0{,}731$ ; $c \approx 3{,}46$ ; $0{,}731 \times 0{,}54 \approx 0{,}39$.

## Question 10

Type : vrai ou faux
Thème : Réviser la rétropropagation et l’attention
Difficulté : moyen
Réponse : vrai

Quand une softmax est saturée (un poids proche de 1), les gradients par rapport aux scores sont presque nuls.

### Explication

Avec $s = (5 ;\ 0)$, le gradient tombe à 0,013, trente fois moins qu'avec $s = (1 ;\ 0)$ : c'est ce qu'évite la division par $\sqrt{d}$.

## Question 11

Type : choix multiples
Thème : Réviser la rétropropagation et l’attention
Difficulté : moyen

Quelles techniques du bloc protègent la circulation du gradient dans un réseau profond ?

- [x] L'initialisation de He ou de Xavier.
- [x] Les connexions résiduelles.
- [x] La normalisation (par lots ou par couche).
- [ ] L'augmentation du nombre de couches denses.

### Explication

Ajouter des couches rend le problème plus difficile ; les trois autres maintiennent l'échelle des activations et des gradients.

## Question 12

Type : choix unique
Thème : Réviser la rétropropagation et l’attention
Difficulté : difficile

Que vaut $\sum_j \partial c / \partial s_j$ pour une attention $c = \sum_t \alpha_t v_t$ ?

- [x] 0
- [ ] 1
- [ ] $c$
- [ ] $\sum_t v_t$

### Explication

$\sum_j \alpha_j (v_j - c) = c - c = 0$ : ajouter la même constante à tous les scores ne change pas la softmax.

## Question 13

Type : numérique
Thème : Examen blanc corrigé
Difficulté : moyen
Réponse : 448

Combien de paramètres a une convolution de 16 filtres $3 \times 3$ sur une image à 3 canaux (avec biais) ?

### Explication

$16 \times 3 \times 3 \times 3 + 16 = 448$.

## Question 14

Type : numérique
Thème : Examen blanc corrigé
Difficulté : moyen
Réponse : 8,4
Tolérance : 0,05

Des scores (déjà divisés par $\sqrt{d}$) $s = (2 ;\ 0 ;\ 0)$ et des valeurs $v = (10 ;\ 0 ;\ 5)$. Que vaut la sortie de l'attention ?

### Explication

Poids $\approx (0{,}787 ;\ 0{,}107 ;\ 0{,}107)$ ; sortie $\approx 7{,}87 + 0 + 0{,}53 \approx 8{,}40$.

## Question 15

Type : choix unique
Thème : Examen blanc corrigé
Difficulté : difficile

Deux modèles comparés sur 5 graines donnent des différences de F1 de moyenne 0,50 point et d'écart-type 0,52 ; $t \approx 2{,}13$, pour une valeur critique de 2,78. Que conclure ?

- [ ] Le premier modèle est significativement meilleur.
- [x] On ne peut pas conclure au seuil de 5 % ; il faudrait plus de graines, et l'écart est faible.
- [ ] Le second modèle est meilleur.
- [ ] Le test ne s'applique pas à des différences appariées.

### Explication

$t$ est inférieur à la valeur critique : l'écart observé peut venir du hasard des graines.
