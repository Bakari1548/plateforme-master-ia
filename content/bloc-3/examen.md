Seuil : 70
Durée : 60
Délai : 48
Tirage : Réseaux de neurones = 3
Tirage : PyTorch = 3
Tirage : Entraînement = 3
Tirage : Réseaux convolutifs = 3
Tirage : Transfer learning = 3
Tirage : Séquences = 3
Tirage : Attention et Transformers = 3
Tirage : Projet = 3

## Question 1

Type : choix unique
Thème : Réseaux de neurones
Difficulté : facile
Semaine : 24

Pourquoi un perceptron sans activation non linéaire, même à plusieurs couches, ne peut-il pas apprendre le XOR ?

- [ ] Parce qu'il a trop peu de paramètres.
- [x] Parce qu'empiler des couches linéaires donne encore une fonction linéaire.
- [ ] Parce que le XOR n'a que quatre exemples.
- [ ] Parce que la perte quadratique ne convient pas.

### Explication

Sans non-linéarité, la composition de couches linéaires reste une fonction linéaire : sa frontière de décision est une droite, qui ne sépare pas le XOR.

## Question 2

Type : numérique
Thème : Réseaux de neurones
Difficulté : moyen
Semaine : 24
Réponse : 2410

Combien de paramètres a un perceptron multicouche $64 \to 32 \to 10$ (couches denses avec biais) ?

### Explication

$64 \times 32 + 32 + 32 \times 10 + 10 = 2\,410$.

## Question 3

Type : numérique
Thème : Réseaux de neurones
Difficulté : moyen
Semaine : 24
Réponse : 2,30
Tolérance : 0,02

Quelle est la perte initiale attendue (entropie croisée, logarithme népérien) d'un classifieur à 10 classes dont les prédictions sont presque uniformes ?

### Explication

$\ln 10 \approx 2{,}30$ : un bon test de bon sens avant d'entraîner.

## Question 4

Type : choix unique
Thème : Réseaux de neurones
Difficulté : moyen
Semaine : 24

Pour une couche linéaire $Z = HW + b$, que vaut $\partial L / \partial H$ ?

- [ ] $H^\top \delta_Z$
- [x] $\delta_Z W^\top$
- [ ] $W \delta_Z$
- [ ] $\delta_Z \odot W$

### Explication

$\delta_H = \delta_Z W^\top$ ; c'est le seul produit qui donne la forme de $H$. Le gradient par rapport à $W$ est $H^\top \delta_Z$.

## Question 5

Type : vrai ou faux
Thème : Réseaux de neurones
Difficulté : facile
Semaine : 24
Réponse : vrai

La dérivée de la sigmoïde vaut au plus 0,25, ce qui fait s'évanouir le gradient quand on empile beaucoup de couches sigmoïdes.

### Explication

Le gradient est multiplié par au plus 0,25 à chaque couche : après 10 couches, par moins de $10^{-6}$.

## Question 6

Type : choix multiples
Thème : Réseaux de neurones
Difficulté : difficile
Semaine : 24

Avec une softmax et l'entropie croisée, le gradient par rapport aux logits vaut $p - y$ (en « un parmi $k$ »). Qu'en déduit-on ?

- [x] Il est d'autant plus grand que le modèle se trompe avec assurance.
- [x] La somme de ses composantes est nulle.
- [ ] Il est toujours positif.
- [x] Il est nul si le modèle donne une probabilité 1 à la bonne classe.

### Explication

Le gradient est grand quand le modèle se trompe avec assurance, nul quand il est parfait ; ses composantes somment à 0 car $\sum p = \sum y = 1$.

## Question 7

Type : choix unique
Thème : PyTorch
Difficulté : facile
Semaine : 25

Pourquoi appelle-t-on `optimiseur.zero_grad()` à chaque pas d'entraînement ?

- [ ] Pour réinitialiser les poids.
- [x] Parce que les gradients s'accumulent dans `.grad` d'un appel à l'autre.
- [ ] Pour libérer la mémoire du GPU.
- [ ] Pour changer le taux d'apprentissage.

### Explication

`backward()` ajoute les gradients à ceux déjà présents dans `.grad` ; sans remise à zéro, ils s'accumulent d'un pas à l'autre.

## Question 8

Type : choix unique
Thème : PyTorch
Difficulté : moyen
Semaine : 25

Quelle est la bonne entrée de `nn.CrossEntropyLoss` ?

- [ ] Les probabilités après softmax et les classes en float32.
- [x] Les logits (sans softmax) et les classes en int64.
- [ ] Les logits et les classes en « un parmi $k$ ».
- [ ] Les log-probabilités et les classes en float32.

### Explication

Elle applique elle-même la log-softmax : on lui donne les logits bruts et les classes en entiers int64.

## Question 9

Type : numérique
Thème : PyTorch
Difficulté : moyen
Semaine : 25
Réponse : 1290

Combien de paramètres a `nn.Linear(128, 10)` ?

### Explication

Poids de forme $(10, 128)$, soit $1\,280$, plus 10 biais : $1\,290$.

## Question 10

Type : vrai ou faux
Thème : PyTorch
Difficulté : facile
Semaine : 25
Réponse : vrai

`torch.from_numpy(a)` crée un tenseur qui partage la mémoire du tableau NumPy `a`.

### Explication

Modifier l'un modifie l'autre ; `torch.tensor(a)` fait une copie.

## Question 11

Type : choix multiples
Thème : PyTorch
Difficulté : moyen
Semaine : 25

Qu'est-ce qui doit se trouver dans la boucle de validation ?

- [x] `model.eval()`
- [x] `with torch.no_grad():`
- [ ] `optimiseur.step()`
- [ ] `perte.backward()`

### Explication

En évaluation : `model.eval()` (dropout et normalisation par lots en mode évaluation) et `torch.no_grad()` (pas de graphe) ; on ne fait pas de pas d'optimisation.

## Question 12

Type : choix unique
Thème : PyTorch
Difficulté : difficile
Semaine : 25

On mesure le test après chaque époque et l'on garde le modèle de la meilleure époque. Quel est le problème ?

- [ ] Aucun, c'est l'arrêt précoce.
- [x] Le test a servi à choisir le modèle : sa mesure devient optimiste.
- [ ] Cela ralentit trop l'entraînement.
- [ ] Le test doit être mesuré en mode `train()`.

### Explication

Le test a servi à choisir : il n'est plus une estimation honnête. On choisit sur la validation et l'on mesure le test une seule fois, à la fin.

## Question 13

Type : numérique
Thème : Entraînement
Difficulté : moyen
Semaine : 26
Réponse : 0,0625
Tolérance : 0,001

Avec l'initialisation de He, quel écart-type donne-t-on aux poids d'une couche ReLU à 512 entrées ?

### Explication

$\sqrt{2/512} = 0{,}0625$.

## Question 14

Type : choix unique
Thème : Entraînement
Difficulté : facile
Semaine : 26

Quel est en général l'hyperparamètre le plus important d'un entraînement ?

- [x] Le taux d'apprentissage.
- [ ] Le nombre de couches.
- [ ] La graine.
- [ ] La taille du jeu de test.

### Explication

Un taux trop grand fait diverger, trop petit fait stagner ; on le trouve vite avec un test de plage.

## Question 15

Type : choix multiples
Thème : Entraînement
Difficulté : moyen
Semaine : 26

Quelles sources de hasard faut-il fixer pour rendre un entraînement reproductible ?

- [x] L'initialisation des poids.
- [x] L'ordre des lots.
- [x] Le dropout.
- [ ] Le nombre de couches du réseau.

### Explication

L'initialisation, l'ordre des lots et le dropout tirent des nombres au hasard (comme le découpage des données et certains calculs GPU) ; le nombre de couches est un choix d'architecture, pas une source de hasard.

## Question 16

Type : vrai ou faux
Thème : Entraînement
Difficulté : moyen
Semaine : 26
Réponse : vrai

Avec Adam, il vaut mieux utiliser AdamW pour appliquer une pénalité des poids (weight decay).

### Explication

AdamW découple la pénalité de la mise à l'échelle d'Adam ; c'est le défaut des Transformers.

## Question 17

Type : choix unique
Thème : Entraînement
Difficulté : difficile
Semaine : 26

Un même réseau obtient de 97,8 % à 98,7 % de test selon la graine. Un collègue annonce 98,7 %. Qu'en pensez-vous ?

- [ ] C'est correct : c'est le meilleur résultat obtenu.
- [x] C'est trompeur : il faut la moyenne et la dispersion sur plusieurs graines.
- [ ] Il faut annoncer 97,8 %, par prudence.
- [ ] La graine n'a aucune influence sur un résultat de test.

### Explication

Annoncer la meilleure graine est trompeur ; on rapporte la moyenne et l'écart-type, et l'on compare avec des différences appariées.

## Question 18

Type : choix unique
Thème : Entraînement
Difficulté : moyen
Semaine : 26

Que fait la normalisation par lots en mode évaluation ?

- [ ] Elle calcule la moyenne et la variance du lot de test.
- [x] Elle utilise les moyennes et variances mobiles apprises à l'entraînement.
- [ ] Elle est désactivée et ne fait rien.
- [ ] Elle met à jour ses statistiques avec le test.

### Explication

Elle utilise les moyennes et variances mobiles accumulées à l'entraînement, d'où l'importance de `model.eval()`.

## Question 19

Type : numérique
Thème : Réseaux convolutifs
Difficulté : moyen
Semaine : 27
Réponse : 4640

Combien de paramètres a `nn.Conv2d(16, 32, 3)` ?

### Explication

$32 \times 16 \times 3 \times 3 + 32 = 4\,640$, quelle que soit la taille de l'image.

## Question 20

Type : numérique
Thème : Réseaux convolutifs
Difficulté : moyen
Semaine : 27
Réponse : 24

Une image de côté 28 passe dans une convolution $5 \times 5$ sans remplissage, de pas 1. Quel est le côté de la sortie ?

### Explication

$\lfloor (28 + 0 - 5)/1 \rfloor + 1 = 24$.

## Question 21

Type : choix multiples
Thème : Réseaux convolutifs
Difficulté : facile
Semaine : 27

Quelles propriétés font de la convolution l'outil naturel des images ?

- [x] Des connexions locales.
- [x] Des poids partagés entre positions.
- [x] L'équivariance par translation.
- [ ] L'invariance à toute rotation.

### Explication

Connexions locales, poids partagés et équivariance par translation ; elle n'est pas invariante à la rotation.

## Question 22

Type : choix unique
Thème : Réseaux convolutifs
Difficulté : moyen
Semaine : 27

Que fait une connexion résiduelle ?

- [ ] Elle supprime les couches inutiles.
- [x] Elle ajoute l'entrée d'un bloc à sa sortie.
- [ ] Elle divise le taux d'apprentissage par deux.
- [ ] Elle remplace la normalisation par lots.

### Explication

Elle ajoute l'entrée du bloc à sa sortie : apprendre « ne rien changer » devient facile, et le gradient passe par le raccourci.

## Question 23

Type : vrai ou faux
Thème : Réseaux convolutifs
Difficulté : difficile
Semaine : 27
Réponse : vrai

Dans l'expérience du cours, un réseau simple de 31 couches obtient un moins bon test qu'un réseau de 5 couches, même s'il a plus de paramètres.

### Explication

66,6 % contre 85,4 % : c'est la dégradation, un problème d'optimisation, que les connexions résiduelles corrigent (92,5 %).

## Question 24

Type : choix unique
Thème : Réseaux convolutifs
Difficulté : moyen
Semaine : 27

Quelle augmentation de données est interdite pour reconnaître des chiffres manuscrits ?

- [ ] Un décalage de 2 pixels.
- [ ] Une rotation de 10 degrés.
- [x] Une rotation de 180 degrés.
- [ ] Un léger bruit.

### Explication

Une grande rotation transforme un 6 en 9 : l'étiquette change. De petits décalages ou rotations sont permis.

## Question 25

Type : choix unique
Thème : Transfer learning
Difficulté : facile
Semaine : 28

Dans l'extraction de caractéristiques, quels paramètres entraîne-t-on ?

- [ ] Tous les paramètres du réseau.
- [x] Seulement ceux de la nouvelle tête.
- [ ] Seulement ceux des premières couches.
- [ ] Aucun : on utilise le modèle tel quel.

### Explication

Le corps pré-entraîné est gelé ; seule la nouvelle tête apprend.

## Question 26

Type : choix unique
Thème : Transfer learning
Difficulté : moyen
Semaine : 28

Pourquoi utilise-t-on un petit taux d'apprentissage pour le corps lors d'un fine-tuning ?

- [ ] Pour accélérer l'entraînement.
- [x] Pour ne pas détruire ce que le corps a appris.
- [ ] Parce que le corps a moins de paramètres.
- [ ] Parce qu'Adam l'exige.

### Explication

De grands pas, guidés au début par une tête aléatoire, abîmeraient les filtres pré-entraînés.

## Question 27

Type : vrai ou faux
Thème : Transfer learning
Difficulté : moyen
Semaine : 28
Réponse : vrai

Sur l'expérience du cours, avec 10 images par chiffre, l'extraction de caractéristiques fait au moins aussi bien que le fine-tuning.

### Explication

90,0 % pour l'extraction, 89,7 % pour le fine-tuning à taux discriminants : avec si peu de données, ajuster le corps n'apporte rien.

## Question 28

Type : numérique
Thème : Transfer learning
Difficulté : moyen
Semaine : 28
Réponse : 3591

On remplace la tête `Linear(512, 1000)` d'un ResNet-18 par une tête à 7 classes. Combien de paramètres a la nouvelle tête ?

### Explication

$512 \times 7 + 7 = 3\,591$.

## Question 29

Type : choix unique
Thème : Transfer learning
Difficulté : difficile
Semaine : 28

Vous avez beaucoup de données cibles, très différentes de la source. Quelle stratégie ?

- [ ] Extraction depuis la dernière couche.
- [x] Fine-tuning de tout le réseau à petit taux, comparé à l'extraction.
- [ ] Modèle source tel quel.
- [ ] Garder la tête de la source.

### Explication

Avec beaucoup de données, on peut ajuster tout le réseau sans surapprendre, et l'adaptation compte d'autant plus que la cible est éloignée.

## Question 30

Type : choix multiples
Thème : Transfer learning
Difficulté : moyen
Semaine : 28

Que faut-il vérifier avant d'utiliser un modèle pré-entraîné ?

- [x] Le prétraitement attendu.
- [x] La licence.
- [x] Les données d'entraînement et leurs biais.
- [ ] Que les classes soient les mêmes que celles de la cible.

### Explication

Le prétraitement attendu, la licence et les données d'origine (biais) ; les classes de la source peuvent différer, on remplace la tête.

## Question 31

Type : choix unique
Thème : Séquences
Difficulté : facile
Semaine : 29

Pourquoi ne pas valider une prévision avec une validation croisée mélangée ?

- [ ] Elle est trop lente.
- [x] Elle utilise des données du futur.
- [ ] Elle ne marche pas avec pandas.
- [ ] Elle donne des erreurs trop grandes.

### Explication

Elle entraîne sur des dates postérieures à celles qu'elle valide : elle utilise le futur et devient trop optimiste.

## Question 32

Type : numérique
Thème : Séquences
Difficulté : moyen
Semaine : 29
Réponse : 110

Un AR(1) s'écrit $\hat{y}_t = 100 + 0{,}5\,(y_{t-1} - 100)$. Le dernier prix vaut 140. Quelle est la prévision à deux mois ?

### Explication

À un mois : $100 + 0{,}5 \times 40 = 120$ ; à deux mois : $100 + 0{,}5 \times 20 = 110$.

## Question 33

Type : choix unique
Thème : Séquences
Difficulté : moyen
Semaine : 29

Sur le prix du mil, quel modèle bat nettement la prévision naïve dans le cours ?

- [ ] Le SARIMA saisonnier.
- [ ] Le LSTM.
- [ ] La régression sur 12 retards.
- [x] Aucun ne la bat nettement.

### Explication

Aucun : AR(1) 17,9, naïve 18,1, ARIMA et SARIMA moins bons, LSTM avec arrêt précoce 18,4. La série ressemble à une marche aléatoire.

## Question 34

Type : numérique
Thème : Séquences
Difficulté : moyen
Semaine : 29
Réponse : 912

Combien de paramètres a `nn.GRU(1, 16)` dans PyTorch (deux vecteurs de biais par bloc) ?

### Explication

Trois blocs de $16 \times 1 + 16 \times 16 + 16 + 16 = 304$ : $912$.

## Question 35

Type : vrai ou faux
Thème : Séquences
Difficulté : facile
Semaine : 29
Réponse : vrai

Dans un RNN simple, le gradient qui remonte vers les premiers pas d'une longue séquence a tendance à s'évanouir.

### Explication

Il est multiplié à chaque pas ; dans le cours, le rapport tombe à $5 \cdot 10^{-27}$ sur 100 pas.

## Question 36

Type : choix multiples
Thème : Séquences
Difficulté : difficile
Semaine : 29

Quelles affirmations sur les embeddings word2vec sont vraies ?

- [x] Des mots qui apparaissent dans des contextes semblables reçoivent des vecteurs proches.
- [x] Un mot a un seul vecteur, quel que soit son sens dans la phrase.
- [x] Un mot vu moins de `min_count` fois n'a pas de vecteur.
- [ ] Les vecteurs sont choisis à la main par des linguistes.

### Explication

Un vecteur par mot, appris du contexte ; un seul vecteur quel que soit le sens ; un mot trop rare n'a pas de vecteur.

## Question 37

Type : choix unique
Thème : Attention et Transformers
Difficulté : facile
Semaine : 30

Que rend le mécanisme d'attention ?

- [ ] La clé la plus proche de la requête.
- [x] Une moyenne des valeurs pondérée par les poids d'attention.
- [ ] La somme des scores.
- [ ] Le dernier état caché.

### Explication

Une moyenne des valeurs, pondérée par les poids obtenus par softmax des scores requête-clés.

## Question 38

Type : numérique
Thème : Attention et Transformers
Difficulté : moyen
Semaine : 30
Réponse : 262144

Combien de scores une self-attention calcule-t-elle pour une séquence de 512 positions (une tête) ?

### Explication

$512^2 = 262\,144$.

## Question 39

Type : vrai ou faux
Thème : Attention et Transformers
Difficulté : moyen
Semaine : 30
Réponse : vrai

Sans encodage positionnel, une self-attention traite la séquence comme un ensemble : elle ne peut pas savoir quel mot vient en premier.

### Explication

Elle est équivariante par permutation ; dans le cours, un Transformer sans positions reste au hasard (50,3 %) sur une tâche d'ordre.

## Question 40

Type : choix unique
Thème : Attention et Transformers
Difficulté : moyen
Semaine : 30

Pourquoi GPT utilise-t-il un masque causal ?

- [x] Pour qu'en prédisant la suite, aucune position ne regarde l'avenir.
- [ ] Pour réduire le nombre de paramètres.
- [ ] Pour remplacer l'encodage positionnel.
- [ ] Pour normaliser les poids.

### Explication

Il prédit le symbole suivant : pendant l'entraînement, chaque position ne doit pas voir la réponse.

## Question 41

Type : numérique
Thème : Attention et Transformers
Difficulté : difficile
Semaine : 30
Réponse : 66048

Combien de paramètres a une attention multi-têtes avec $d = 128$ et 8 têtes (projections $W_Q$, $W_K$, $W_V$, $W_O$ avec biais) ?

### Explication

$4 \times 128^2 + 4 \times 128 = 66\,048$, quel que soit le nombre de têtes.

## Question 42

Type : choix multiples
Thème : Attention et Transformers
Difficulté : moyen
Semaine : 30

Sur le mini-GPT entraîné sur les cours, qu'observe-t-on ?

- [x] Il passe nettement sous le bigramme en validation.
- [x] L'entraînement descend plus bas que la validation : début de mémorisation.
- [ ] Ses calculs générés sont justes.
- [x] Une température basse rend le texte plus sûr mais moins varié.

### Explication

1,24 en validation contre 2,50 pour le bigramme, 0,85 en entraînement ; le texte a la forme des cours sans le sens.

## Question 43

Type : choix unique
Thème : Projet
Difficulté : facile
Semaine : 31

Sur WolBanking77, pourquoi rapporter le F1 macro ?

- [ ] Parce qu'il est toujours plus élevé que l'exactitude.
- [x] Parce que les intentions sont déséquilibrées et qu'elles doivent compter autant.
- [ ] Parce que l'exactitude ne se calcule pas pour 77 classes.
- [ ] Parce que le jeu est binaire.

### Explication

Les intentions ont de 3 à 21 phrases de test : le F1 macro donne le même poids à chacune.

## Question 44

Type : vrai ou faux
Thème : Projet
Difficulté : moyen
Semaine : 31
Réponse : faux

Dans WolBanking77, on peut entraîner sur le découpage « full » et tester sur le test « 5K ».

### Explication

79 % des phrases du test 5K figurent dans l'entraînement de « full » : ce serait une fuite massive, sans parler des étiquettes fausses de « full ».

## Question 45

Type : choix unique
Thème : Projet
Difficulté : moyen
Semaine : 31

Sur 5K en wolof, quel modèle obtient le meilleur F1 macro dans le mini-projet ?

- [x] TF-IDF de morceaux de caractères et régression logistique.
- [ ] Le petit Transformer entraîné de zéro.
- [ ] Le sac d'embeddings.
- [ ] La réponse la plus fréquente.

### Explication

TF-IDF de caractères 74,5 %, contre 67,8 % (mots), 67,5 % (sac d'embeddings) et 51,1 % (Transformer de zéro).

## Question 46

Type : choix unique
Thème : Projet
Difficulté : difficile
Semaine : 31

Un classifieur retrouve 87,4 % des étiquettes d'un test propre, mais 51,8 % de celles d'un autre lot de phrases. Quelle démarche est la bonne ?

- [ ] Conclure que le second lot est plus difficile.
- [x] Lire un échantillon de désaccords pour savoir si l'étiquette ou le modèle est en faute.
- [ ] Ajouter le second lot à l'entraînement pour améliorer le modèle.
- [ ] Supprimer le classifieur.

### Explication

Lire les désaccords pour savoir qui a tort (modèle ou étiquette), vérifier les phrases communes, et seulement ensuite conclure.

## Question 47

Type : choix multiples
Thème : Projet
Difficulté : moyen
Semaine : 31

Que doit contenir la fiche de modèle du mini-projet ?

- [x] L'usage prévu et les usages déconseillés.
- [x] Les données utilisées et leur licence.
- [x] Les résultats, avec les références et les limites.
- [ ] Les identifiants de connexion au serveur.

### Explication

L'usage prévu, les usages déconseillés, les données, les résultats (avec références) et les limites ; les mots de passe n'ont rien à y faire.

## Question 48

Type : numérique
Thème : Projet
Difficulté : moyen
Semaine : 31
Réponse : 2,1
Tolérance : 0,1

Avec 1 000 phrases de test et 77 intentions, l'intention la plus fréquente en compte 21. Quelle exactitude (en %) a un modèle qui répond toujours cette intention ?

### Explication

$21 / 1\,000 = 2{,}1$ %.
