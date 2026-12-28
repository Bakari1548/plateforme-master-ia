# La self-attention

Durée : 120 min

## Pour commencer : trois questions de rappel

1. Dans l'attention du cours 1, d'où viennent la requête, les clés et les valeurs ?
2. Quelle est la forme du produit de matrices $A B$ si $A$ est $T \times d$ et $B$ est $d \times T$ (semaine 3) ?
3. Pourquoi un réseau récurrent ne peut-il pas traiter tous les pas d'une séquence en même temps (semaine 29) ?

## Objectifs du cours

- Comprendre la **self-attention** : chaque position d'une séquence interroge toutes les autres.
- Écrire le calcul sous forme matricielle : $\mathrm{softmax}(QK^\top / \sqrt{d})\,V$, et le programmer en quelques lignes.
- Comprendre le rôle de la division par $\sqrt{d}$, et le **masque causal**.
- Connaître le coût de la self-attention : quadratique en la longueur de la séquence.

## Pourquoi c'est utile en IA

La self-attention est la brique de base de tous les Transformers : chaque couche de GPT, de BERT ou d'un Transformer de vision en contient. Elle permet à chaque mot de « regarder » tous les autres mots de la phrase pour préciser son sens (« la banque » d'une rivière ou d'un compte ?), et elle se calcule pour toutes les positions **en même temps**, ce qui l'a rendue bien plus rapide à entraîner sur GPU que les réseaux récurrents.

## L'attention d'une séquence sur elle-même

Au cours 1, une seule requête (venue du dernier état) interrogeait la séquence. Dans la **self-attention**, **chaque position** produit sa propre requête, sa clé et sa valeur, par trois projections apprises :

$$q_t = W_Q\, x_t, \qquad k_t = W_K\, x_t, \qquad v_t = W_V\, x_t.$$

Chaque position $t$ compare sa requête aux clés de toutes les positions, et reçoit une moyenne pondérée de leurs valeurs : un nouveau vecteur $z_t$, qui mélange l'information de toute la séquence, avec les poids que $t$ a choisis.

En rangeant les $T$ vecteurs en lignes dans des matrices $Q$, $K$, $V$ (de taille $T \times d$), tout se calcule d'un coup :

$$Z = \mathrm{softmax}\!\left(\frac{Q K^\top}{\sqrt{d}}\right) V.$$

La matrice $QK^\top$ est de taille $T \times T$ : sa case $(t, u)$ est le score de la position $t$ pour la position $u$. La softmax s'applique ligne par ligne, et chaque ligne de poids donne une ligne de $Z$.

```python
import torch


def self_attention(X, W_q, W_k, W_v, causal=False):
    Q, K, V = X @ W_q, X @ W_k, X @ W_v                   # (lot, T, d)
    scores = Q @ K.transpose(-2, -1) / Q.shape[-1] ** 0.5  # (lot, T, T)
    if causal:
        futur = torch.triu(torch.ones(scores.shape[-2:], dtype=torch.bool), diagonal=1)
        scores = scores.masked_fill(futur, float("-inf"))
    return scores.softmax(dim=-1) @ V                      # (lot, T, d)
```

Sur une séquence aléatoire (lot de 2, $T = 10$, $d = 16$), ce code donne **exactement** le même résultat que la fonction optimisée de PyTorch, `F.scaled_dot_product_attention` (écart maximal : 0, avec et sans masque).

### Un exemple à la main

Trois mots, en dimension 2, avec des projections égales à l'identité (donc $Q = K = V = X$) :

$$X = \begin{pmatrix} 1 & 0 \\ 0 & 1 \\ 1 & 1 \end{pmatrix}, \qquad \frac{XX^\top}{\sqrt{2}} \approx \begin{pmatrix} 0{,}71 & 0 & 0{,}71 \\ 0 & 0{,}71 & 0{,}71 \\ 0{,}71 & 0{,}71 & 1{,}41 \end{pmatrix}.$$

Après la softmax de chaque ligne, les poids valent, ligne par ligne, $(0{,}40 ;\ 0{,}20 ;\ 0{,}40)$, $(0{,}20 ;\ 0{,}40 ;\ 0{,}40)$ et $(0{,}25 ;\ 0{,}25 ;\ 0{,}50)$. Le premier mot regarde surtout lui-même et le troisième ; sa nouvelle représentation est $0{,}40 \times (1 ;\ 0) + 0{,}20 \times (0 ;\ 1) + 0{,}40 \times (1 ;\ 1) = (0{,}80 ;\ 0{,}60)$ : il a pris un peu de l'information des autres.

![À gauche, la matrice 3 × 3 des poids d'attention de l'exemple, chaque case colorée selon son poids et annotée de sa valeur. À droite, la même matrice avec le masque causal : les cases au-dessus de la diagonale sont à zéro, le premier mot ne regarde que lui-même, le deuxième les deux premiers, le troisième les trois.](images/self-attention-matrice.svg 'Les poids de self-attention de l’exemple, sans masque et avec le masque causal.')

> **À vous (1).** Vérifiez la troisième ligne de poids : calculez $e^{0{,}71}$, $e^{0{,}71}$, $e^{1{,}41}$, puis les poids, puis la nouvelle représentation du troisième mot.

## Pourquoi diviser par $\sqrt{d}$ ?

Si les coordonnées de $q$ et de $k$ sont indépendantes, de moyenne 0 et de variance 1, leur produit scalaire est une somme de $d$ termes : sa variance vaut $d$, et son écart-type $\sqrt{d}$. En grande dimension, les scores deviennent très grands, la softmax devient presque un « tout ou rien », et ses gradients presque nuls (semaine 24). Diviser par $\sqrt{d}$ ramène l'écart-type des scores à 1.

Mesure sur 10 000 requêtes aléatoires, chacune comparée à 10 clés aléatoires :

| Dimension $d$ | Écart-type des scores, sans division | Poids maximal moyen, sans | Poids maximal moyen, avec division |
| ------------- | ------------------------------------ | ------------------------- | ---------------------------------- |
| 4             | 2,0                                  | 0,50                      | 0,31                               |
| 16            | 4,0                                  | 0,73                      | 0,32                               |
| 64            | 8,0                                  | 0,86                      | 0,32                               |
| 256           | 16,0                                 | 0,93                      | 0,32                               |

Sans la division, plus la dimension grandit, plus une seule position écrase les autres dès le départ. Avec elle, le comportement ne dépend plus de $d$.

## Le masque causal

Pour **générer** un texte, un modèle prédit le mot suivant à partir des mots précédents. Pendant l'entraînement, on calcule toutes les positions en même temps ; il faut donc empêcher chaque position de regarder **l'avenir**, sinon le modèle « tricherait » en lisant la réponse. On met à $-\infty$ les scores au-dessus de la diagonale : après la softmax, leurs poids valent exactement 0. C'est le **masque causal**, utilisé par GPT (cours 4). BERT, qui lit toute la phrase pour la comprendre, n'en utilise pas.

## Le prix : un coût quadratique

La matrice des scores a $T \times T$ cases, pour chaque tête et chaque couche. En nombres flottants de 4 octets, pour une seule tête :

| Longueur $T$ | Taille de la matrice $T \times T$ |
| ------------ | --------------------------------- |
| 512          | 1 Mio                             |
| 2 048        | 16 Mio                            |
| 8 192        | 256 Mio                           |
| 32 768       | 4 096 Mio                         |

Doubler la longueur multiplie le coût par 4. C'est pourquoi les modèles ont une **longueur de contexte** limitée, et pourquoi on a inventé des calculs optimisés (comme FlashAttention, qui ne garde jamais toute la matrice en mémoire) et des variantes plus économes.

> **À vous (2).** Un réseau récurrent traite une séquence de longueur $T$ en $T$ pas successifs ; la self-attention en une seule opération, mais avec $T^2$ scores. Citez un avantage et un inconvénient de chaque approche.

## À retenir

- Dans la self-attention, chaque position produit une requête, une clé et une valeur ($W_Q$, $W_K$, $W_V$ appris), et reçoit une moyenne pondérée des valeurs de toute la séquence.
- Sous forme matricielle : $Z = \mathrm{softmax}(QK^\top / \sqrt{d})\,V$, quelques lignes de PyTorch, identiques à `F.scaled_dot_product_attention`.
- La division par $\sqrt{d}$ garde des scores d'écart-type 1 : sans elle, la softmax sature en grande dimension.
- Le masque causal interdit de regarder l'avenir ; il sert à la génération.
- Le coût est quadratique en la longueur : 16 Mio par tête pour 2 048 positions, 4 Gio pour 32 768.

## Réponses

**Questions de rappel.**

1. Des états du réseau récurrent : la requête du dernier état (projeté), les clés et les valeurs de tous les états $h_t$.
2. $T \times T$.
3. Chaque état $h_t$ dépend de $h_{t-1}$ : il faut avoir calculé le pas précédent pour calculer le suivant.

**À vous (1).** $e^{0{,}71} \approx 2{,}03$ (deux fois) et $e^{1{,}41} \approx 4{,}10$, de somme $8{,}16$. Poids : $\approx (0{,}25 ;\ 0{,}25 ;\ 0{,}50)$. Nouvelle représentation : $0{,}25 \times (1 ;\ 0) + 0{,}25 \times (0 ;\ 1) + 0{,}50 \times (1 ;\ 1) = (0{,}75 ;\ 0{,}75)$.

**À vous (2).** Réseau récurrent : coût linéaire en $T$ et mémoire constante pendant la génération, mais calcul séquentiel (lent à entraîner) et difficulté à relier des positions éloignées. Self-attention : toutes les positions en parallèle et un accès direct à chaque position, mais un coût en $T^2$ en calcul et en mémoire, qui limite la longueur du contexte.
