## Exercice 1 — Série mélangée : attention ou réseau récurrent ?

Pour chaque situation, dites si vous choisiriez plutôt un réseau récurrent ou un Transformer, et pourquoi.

1. Classer des phrases de 20 mots en intentions bancaires, avec 8 000 exemples.
2. Traiter en continu, sur un petit capteur, un signal arrivant 100 fois par seconde pendant des heures.
3. Résumer des documents de 3 000 mots avec un modèle déjà pré-entraîné.

### Correction

1. Un Transformer (ou un modèle pré-entraîné de type BERT) : phrases courtes, coût quadratique négligeable, et la possibilité de partir d'un modèle multilingue pré-entraîné. Un réseau récurrent reste une référence raisonnable sur une tâche aussi petite.
2. Un réseau récurrent : il met à jour un état de taille fixe à chaque mesure, avec une mémoire et un calcul constants ; une self-attention sur des heures de signal serait beaucoup trop coûteuse.
3. Un Transformer pré-entraîné avec un contexte suffisant : c'est l'usage pour lequel ces modèles sont faits ; vérifier que 3 000 mots (environ 4 000 tokens) tiennent dans son contexte.

## Exercice 2 — Série mélangée : un calcul complet

Deux mots, en dimension 2 : $x_1 = (1 ;\ 0)$, $x_2 = (1 ;\ 1)$. On prend $W_Q = W_K = W_V = I$ (l'identité).

1. Calculez la matrice $QK^\top / \sqrt{2}$.
2. Calculez les poids, ligne par ligne, sans masque.
3. Calculez la sortie de chaque mot. Refaites le calcul avec le masque causal.

### Correction

1. $QK^\top = \begin{pmatrix} 1 & 1 \\ 1 & 2 \end{pmatrix}$, divisée par $\sqrt{2}$ : $\begin{pmatrix} 0{,}71 & 0{,}71 \\ 0{,}71 & 1{,}41 \end{pmatrix}$.
2. Ligne 1 : $(0{,}5 ;\ 0{,}5)$. Ligne 2 : $e^{0{,}71} \approx 2{,}03$ et $e^{1{,}41} \approx 4{,}11$, d'où $(0{,}33 ;\ 0{,}67)$.
3. Sans masque : $z_1 = 0{,}5 \times (1 ;\ 0) + 0{,}5 \times (1 ;\ 1) = (1 ;\ 0{,}5)$ ; $z_2 = 0{,}33 \times (1 ;\ 0) + 0{,}67 \times (1 ;\ 1) = (1 ;\ 0{,}67)$. Avec le masque, le premier mot ne voit que lui-même : $z_1 = (1 ;\ 0)$ ; le second ne change pas : $z_2 = (1 ;\ 0{,}67)$.

## Exercice 3 — Série mélangée : la taille d'un modèle

GPT-2 small a 12 blocs, $d = 768$, une couche cachée de $4d$, un vocabulaire de 50 257 tokens et un contexte de 1 024 positions (positions apprises).

1. Combien de paramètres ont les 12 blocs (cours 3 : 7 087 872 par bloc) ?
2. Combien ont les embeddings de tokens et de positions ?
3. Comparez le total aux 124 millions annoncés. D'où vient la petite différence possible ?

### Correction

1. $12 \times 7\,087\,872 = 85\,054\,464$.
2. Tokens : $50\,257 \times 768 = 38\,597\,376$. Positions : $1\,024 \times 768 = 786\,432$.
3. Total : $85\,054\,464 + 38\,597\,376 + 786\,432 = 124\,438\,272$, plus la LayerNorm finale ($2 \times 768 = 1\,536$) : $124\,439\,808$, soit bien environ 124 millions. La tête de sortie n'ajoute rien : dans GPT-2, elle **partage** ses poids avec l'embedding des tokens.

## Exercice 4 — Série mélangée : lire une courbe d'entraînement

Un camarade entraîne le mini-GPT du cours sur un petit corpus (200 000 caractères) et obtient : entraînement 0,45, validation 1,90 ; bigramme sur la validation : 2,40.

1. Le modèle a-t-il appris quelque chose d'utile ?
2. Que signifie l'écart entre entraînement et validation ?
3. Proposez trois corrections, et la façon de vérifier qu'elles marchent.

### Correction

1. Oui : 1,90 est nettement sous le bigramme (2,40) sur un texte jamais vu.
2. Un fort surapprentissage : le modèle mémorise le corpus d'entraînement (0,45) bien mieux qu'il ne généralise.
3. Par exemple : un modèle plus petit (moins de blocs ou une dimension plus petite) ; du dropout ou un weight decay plus fort ; l'arrêt précoce sur la validation ; plus de données. On vérifie chacune sur la même validation, en suivant les deux courbes, et l'on garde la version dont la perte de validation est la plus basse.
