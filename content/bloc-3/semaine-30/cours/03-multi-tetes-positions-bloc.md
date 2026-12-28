# Multi-têtes, encodage positionnel et bloc Transformer

Durée : 120 min

## Pour commencer : trois questions de rappel

1. Quelle est la formule de la self-attention sous forme matricielle (cours 2) ?
2. À quoi sert une connexion résiduelle (semaine 27) ?
3. Que fait la normalisation par couche (_LayerNorm_), et en quoi diffère-t-elle de la normalisation par lots (semaine 26) ?

## Objectifs du cours

- Comprendre l'**attention multi-têtes** : plusieurs attentions en parallèle, chacune sur une partie de la dimension.
- Comprendre pourquoi la self-attention **ignore l'ordre**, et comment l'**encodage positionnel** le lui rend ; le mesurer.
- Assembler un **bloc Transformer** : attention, réseau dense, connexions résiduelles et normalisations.
- Compter les paramètres d'un bloc, et utiliser `nn.TransformerEncoderLayer`.

## Pourquoi c'est utile en IA

Le bloc Transformer (Vaswani et al., 2017, « Attention Is All You Need ») est empilé des dizaines de fois dans tous les grands modèles : BERT, GPT, les Transformers de vision, Whisper pour la parole. Comprendre ses pièces, c'est savoir lire n'importe quelle architecture récente, et savoir pourquoi un modèle a besoin de savoir **où** se trouve chaque mot.

## L'attention multi-têtes

Une seule attention calcule une seule façon de mélanger les positions. Or un mot peut avoir besoin de regarder plusieurs choses à la fois : le sujet de son verbe, le mot précédent, un nom repris plus loin. L'**attention multi-têtes** fait $h$ attentions en parallèle, chacune avec ses propres projections, sur des vecteurs de dimension $d/h$ :

$$\mathrm{tête}_i = \mathrm{Attention}(X W_Q^{(i)},\ X W_K^{(i)},\ X W_V^{(i)}), \qquad \mathrm{MultiTête}(X) = [\mathrm{tête}_1, \dots, \mathrm{tête}_h]\, W_O.$$

On concatène les $h$ sorties (ce qui redonne la dimension $d$), puis une projection $W_O$ les mélange. Comme chaque tête travaille en dimension $d/h$, le nombre de paramètres ne dépend pas de $h$ : $W_Q$, $W_K$, $W_V$ et $W_O$ font chacune $d \times d$, soit $4d^2 + 4d$ paramètres avec les biais. Pour $d = 64$ : $16\,640$.

```python
from torch import nn

attention = nn.MultiheadAttention(embed_dim=64, num_heads=4, batch_first=True)
sortie, poids = attention(X, X, X)          # self-attention : requêtes, clés et valeurs viennent de X
print(sum(p.numel() for p in attention.parameters()))   # 16640
```

## La self-attention ne voit pas l'ordre

Mélangez les mots d'une phrase : chaque mot a les mêmes scores avec les mêmes autres mots, donc reçoit la même nouvelle représentation, simplement à une autre place. La self-attention est **équivariante par permutation** : elle traite la séquence comme un **ensemble**. « Le chien mord l'homme » et « l'homme mord le chien » auraient les mêmes représentations, dans un autre ordre.

Il faut donc ajouter à chaque vecteur une information sur sa **position**. L'article original utilise des sinus et des cosinus de fréquences différentes :

$$PE_{(p,\,2i)} = \sin\!\left(\frac{p}{10\,000^{2i/d}}\right), \qquad PE_{(p,\,2i+1)} = \cos\!\left(\frac{p}{10\,000^{2i/d}}\right).$$

Chaque position $p$ reçoit ainsi un vecteur unique, que l'on **ajoute** à l'embedding du mot. GPT-2 apprend plutôt ces vecteurs (`nn.Embedding(contexte, d)`, cours 4) ; des modèles récents codent la position directement dans le calcul des scores (par exemple les rotations RoPE). L'idée reste la même : rendre l'ordre visible.

## L'expérience : avec et sans positions

Des séquences de 12 chiffres, et deux tâches de classification (réponse oui ou non, 50 % au hasard) :

- **compter** : le 7 apparaît-il plus souvent que le 3 ? (l'ordre n'a aucune importance) ;
- **comparer** : le premier chiffre est-il plus grand que le dernier ? (il faut savoir qui est premier et qui est dernier).

Le modèle : embeddings de dimension 64, 2 blocs Transformer à 4 têtes, moyenne des positions, couche de sortie (67 714 paramètres). Entraînement : 1 500 pas d'Adam à $10^{-3}$, lots de 64 ; exactitude sur 2 000 séquences nouvelles, moyenne sur 3 graines.

| Tâche                                   | Sans encodage positionnel | Avec encodage sinusoïdal |
| --------------------------------------- | ------------------------- | ------------------------ |
| Compter (le 7 plus fréquent que le 3 ?) | 100,0 %                   | 100,0 %                  |
| Comparer le premier et le dernier       | 50,3 %                    | 83,8 %                   |

Sans positions, le modèle résout parfaitement la tâche où l'ordre ne compte pas, et reste **exactement au hasard** sur celle où il compte : il ne peut pas savoir quel chiffre est le premier. Avec l'encodage positionnel, il apprend la tâche (83,8 % avec ce budget, pas encore parfait).

> **À vous (1).** Sans encodage positionnel, pourquoi le modèle obtient-il exactement le même résultat sur une séquence et sur la même séquence renversée ?

## Le bloc Transformer

Un **bloc** assemble quatre idées déjà vues :

1. l'**attention multi-têtes**, qui mélange l'information **entre** positions ;
2. un **réseau dense** à deux couches (souvent $d \to 4d \to d$, activation GELU ou ReLU), appliqué à **chaque position** séparément, qui transforme l'information **à l'intérieur** de chaque vecteur ;
3. des **connexions résiduelles** autour de chacune des deux sous-couches (semaine 27), pour que le gradient traverse des dizaines de blocs ;
4. des **normalisations par couche** (_LayerNorm_), qui normalisent chaque vecteur sur ses $d$ coordonnées (semaine 26).

$$x \leftarrow x + \mathrm{MultiTête}(\mathrm{LN}(x)), \qquad x \leftarrow x + \mathrm{Dense}(\mathrm{LN}(x)).$$

Cette version, la normalisation **avant** chaque sous-couche, est celle de GPT-2 et de la plupart des modèles récents (c'est aussi celle du mini-GPT du cours 4) ; l'article original la plaçait après, ce qui rend l'entraînement de réseaux profonds plus délicat. Avec seulement deux blocs, les deux versions marchent : l'expérience ci-dessus utilise le réglage par défaut de PyTorch, la normalisation après.

![Schéma d'un bloc Transformer, de bas en haut : l'entrée x passe par une normalisation, puis l'attention multi-têtes ; une flèche de contournement ajoute x au résultat. Puis une deuxième normalisation, un réseau dense à deux couches, et un deuxième contournement. Le bloc est répété N fois.](images/bloc-transformer.svg 'Un bloc Transformer : attention et réseau dense, chacun entouré d’une connexion résiduelle.')

**Les paramètres.** Pour $d = 64$ et une couche cachée de 128 neurones (le modèle de l'expérience) :

| Pièce                 | Calcul                                     | Paramètres |
| --------------------- | ------------------------------------------ | ---------- |
| Attention multi-têtes | $4 \times 64^2 + 4 \times 64$              | 16 640     |
| Réseau dense          | $64 \times 128 + 128 + 128 \times 64 + 64$ | 16 576     |
| Deux LayerNorm        | $2 \times 2 \times 64$                     | 256        |
| **Un bloc**           |                                            | **33 472** |

Deux blocs, l'embedding des 10 chiffres ($10 \times 64 = 640$) et la couche de sortie ($64 \times 2 + 2 = 130$) donnent bien les 67 714 paramètres. PyTorch fournit le bloc tout fait :

```python
couche = nn.TransformerEncoderLayer(d_model=64, nhead=4, dim_feedforward=128,
                                    dropout=0.0, batch_first=True)   # norm_first=True : version GPT-2
encodeur = nn.TransformerEncoder(couche, num_layers=2)
```

> **À vous (2).** Combien de paramètres a un bloc avec $d = 768$ et une couche cachée de $4d$ (la taille de BERT-base et de GPT-2 small) ?

## À retenir

- L'attention multi-têtes fait $h$ attentions en parallèle sur des sous-espaces de dimension $d/h$, puis les recombine : $4d^2 + 4d$ paramètres, quel que soit $h$.
- La self-attention ignore l'ordre ; l'encodage positionnel (sinusoïdal, appris ou par rotation) le lui rend.
- Sans positions, notre modèle reste à 50,3 % (le hasard) sur une tâche d'ordre, contre 83,8 % avec ; sur une tâche de comptage, 100 % dans les deux cas.
- Un bloc Transformer : normalisation, attention, résiduelle ; normalisation, réseau dense par position, résiduelle.
- On empile $N$ blocs : c'est toute l'architecture des Transformers.

## Réponses

**Questions de rappel.**

1. $Z = \mathrm{softmax}(QK^\top / \sqrt{d})\,V$, avec $Q = XW_Q$, $K = XW_K$, $V = XW_V$.
2. Elle ajoute l'entrée d'une couche à sa sortie : la couche n'apprend qu'une correction, et le gradient traverse le réseau par ce raccourci.
3. Elle centre et réduit chaque vecteur sur ses propres coordonnées, indépendamment des autres exemples du lot ; la normalisation par lots normalise chaque coordonnée sur les exemples du lot, ce qui dépend de la taille du lot et marche mal pour des séquences de longueurs variables.

**À vous (1).** Sans positions, chaque bloc renvoie les mêmes vecteurs, simplement réordonnés ; la moyenne finale ne dépend donc pas de l'ordre. Une séquence et son renversement donnent la même moyenne, donc la même prédiction, alors que la bonne réponse s'inverse (si le premier est plus grand que le dernier, ce n'est plus vrai une fois renversé) : le modèle ne peut pas faire mieux que le hasard.

**À vous (2).** Attention : $4 \times 768^2 + 4 \times 768 = 2\,362\,368$. Réseau dense : $768 \times 3\,072 + 3\,072 + 3\,072 \times 768 + 768 = 4\,722\,432$. LayerNorm : $2 \times 2 \times 768 = 3\,072$. Total : $7\,087\,872$, environ 7,1 millions par bloc ; avec 12 blocs, environ 85 millions, l'essentiel des 110 millions de BERT-base et des 124 millions de GPT-2 small (le reste vient des embeddings).
