Seuil : 70

## Question 1

Type : choix unique
Thème : Le mécanisme d’attention
Difficulté : facile

Quel problème des réseaux récurrents l'attention a-t-elle d'abord cherché à résoudre ?

- [ ] Leur nombre trop élevé de paramètres.
- [x] Le fait de devoir résumer toute la séquence dans un seul vecteur, le dernier état.
- [ ] Leur incapacité à utiliser un GPU.
- [ ] L'absence de fonction d'activation.

### Explication

Le dernier état est un goulot d'étranglement : l'attention permet de revenir chercher l'information à chaque position.

## Question 2

Type : choix multiples
Thème : Le mécanisme d’attention
Difficulté : moyen

Quelles affirmations sur les poids d'attention $\alpha_t$ sont vraies ?

- [x] Ils sont positifs et de somme 1.
- [x] Ils sont calculés par une softmax des scores entre la requête et les clés.
- [x] Ils sont appris par rétropropagation, sans qu'on indique au réseau où regarder.
- [ ] Ils prouvent à eux seuls pourquoi le modèle a pris sa décision.

### Explication

Une carte d'attention montre où le modèle a pris l'information à une étape, pas toute la raison de sa décision.

## Question 3

Type : numérique
Thème : Le mécanisme d’attention
Difficulté : moyen
Réponse : 0,5
Tolérance : 0,01

Deux clés ont exactement le même score pour une requête. Quel poids reçoit chacune ?

### Explication

$e^s / (e^s + e^s) = 1/2$.

## Question 4

Type : choix unique
Thème : Le mécanisme d’attention
Difficulté : moyen

Sur la tâche de mémoire du cours (20 paires), quels résultats obtient-on après 3 000 pas ?

- [ ] Les deux modèles atteignent 100 %.
- [x] Le GRU seul 20,6 %, le GRU avec attention 100 %.
- [ ] Le GRU seul 100 %, le GRU avec attention 20,6 %.
- [ ] Les deux restent au hasard (10 %).

### Explication

Le GRU seul doit tout ranger dans son dernier état ; l'attention accède directement à chaque position.

## Question 5

Type : vrai ou faux
Thème : La self-attention
Difficulté : facile
Réponse : vrai

Dans la self-attention, chaque position produit sa propre requête, sa clé et sa valeur.

### Explication

$Q = XW_Q$, $K = XW_K$, $V = XW_V$ : chaque ligne de $X$ donne une ligne de chaque matrice.

## Question 6

Type : choix unique
Thème : La self-attention
Difficulté : moyen

Pourquoi divise-t-on les scores par $\sqrt{d}$ ?

- [ ] Pour que les poids soient de somme 1.
- [x] Pour garder des scores d'écart-type proche de 1, sinon la softmax sature en grande dimension.
- [ ] Pour réduire le nombre de paramètres.
- [ ] Pour empêcher de regarder l'avenir.

### Explication

Le produit scalaire de deux vecteurs aléatoires de dimension $d$ a un écart-type $\sqrt{d}$. Sans la division, avec $d = 256$, le poids maximal moyen monte à 0,93 dans notre mesure, contre 0,32 avec.

## Question 7

Type : numérique
Thème : La self-attention
Difficulté : moyen
Réponse : 16

Une séquence passe de 1 024 à 4 096 positions. Par combien est multiplié le nombre de scores d'une self-attention ?

### Explication

Le nombre de scores est $T^2$ : $(4\,096 / 1\,024)^2 = 4^2 = 16$.

## Question 8

Type : choix unique
Thème : La self-attention
Difficulté : moyen

À quoi sert le masque causal ?

- [x] À empêcher chaque position de regarder les positions suivantes, pour prédire le mot suivant sans tricher.
- [ ] À ignorer les mots rares.
- [ ] À accélérer le calcul en supprimant la moitié des têtes.
- [ ] À normaliser les poids d'attention.

### Explication

On met les scores du futur à $-\infty$ : leurs poids deviennent exactement 0. Les modèles génératifs comme GPT l'utilisent.

## Question 9

Type : numérique
Thème : Multi-têtes, encodage positionnel et bloc Transformer
Difficulté : moyen
Réponse : 16640

Combien de paramètres a une attention multi-têtes avec $d = 64$ et 4 têtes (projections $W_Q$, $W_K$, $W_V$, $W_O$ avec biais) ?

### Explication

$4 \times 64^2 + 4 \times 64 = 16\,640$, quel que soit le nombre de têtes.

## Question 10

Type : vrai ou faux
Thème : Multi-têtes, encodage positionnel et bloc Transformer
Difficulté : moyen
Réponse : vrai

Sans encodage positionnel, une self-attention donne les mêmes représentations à une phrase et à la même phrase dont on a mélangé les mots (simplement réordonnées).

### Explication

La self-attention est équivariante par permutation : elle traite la séquence comme un ensemble.

## Question 11

Type : choix unique
Thème : Multi-têtes, encodage positionnel et bloc Transformer
Difficulté : difficile

Dans l'expérience du cours, sans encodage positionnel, un Transformer obtient 100 % sur « compter » et 50,3 % sur « comparer le premier et le dernier chiffre ». Pourquoi ?

- [ ] Le modèle est trop petit pour la deuxième tâche.
- [x] Compter ne dépend pas de l'ordre ; comparer le premier et le dernier, si, et sans positions le modèle ne sait pas qui est premier.
- [ ] La deuxième tâche a des classes déséquilibrées.
- [ ] Il faudrait plus de têtes.

### Explication

Avec l'encodage positionnel, le même modèle atteint 83,8 % sur la deuxième tâche.

## Question 12

Type : choix multiples
Thème : Multi-têtes, encodage positionnel et bloc Transformer
Difficulté : moyen

Que contient un bloc Transformer ?

- [x] Une attention multi-têtes.
- [x] Un réseau dense appliqué à chaque position.
- [x] Des connexions résiduelles et des normalisations par couche.
- [ ] Une couche récurrente LSTM.

### Explication

Normalisation, attention, résiduelle ; normalisation, réseau dense, résiduelle. Aucune récurrence.

## Question 13

Type : choix unique
Thème : Construire un mini-GPT
Difficulté : facile

Sur quelle tâche un GPT est-il pré-entraîné ?

- [ ] Classer des phrases en catégories.
- [x] Prédire le symbole (caractère ou token) suivant d'un texte.
- [ ] Traduire de l'anglais vers le français.
- [ ] Retrouver les mots masqués au milieu d'une phrase.

### Explication

C'est un modèle de langage causal. Retrouver des mots masqués est la tâche de BERT.

## Question 14

Type : numérique
Thème : Construire un mini-GPT
Difficulté : difficile
Réponse : 4,68
Tolérance : 0,01

Quelle est l'entropie croisée (en nats) d'un modèle qui donne la même probabilité à chacun des 108 symboles ?

### Explication

$-\ln(1/108) = \ln 108 \approx 4{,}68$. Le mini-GPT du cours descend à 1,24 en validation.

## Question 15

Type : choix multiples
Thème : Construire un mini-GPT
Difficulté : moyen

Que retient-on du mini-GPT entraîné sur les cours ?

- [x] Il passe nettement sous le bigramme en validation (1,24 contre 2,50).
- [x] L'écart entre entraînement (0,85) et validation (1,24) montre un début de mémorisation.
- [x] Son texte imite la forme des cours sans en avoir le sens.
- [ ] Il résout correctement les calculs qu'il écrit.

### Explication

Il a appris des régularités du texte (orthographe, ponctuation, formules), pas les mathématiques : un calcul généré comme $\frac{3+1}{3} = -12{,}2$ est faux.
