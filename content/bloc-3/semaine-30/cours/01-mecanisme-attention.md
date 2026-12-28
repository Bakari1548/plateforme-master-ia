# Le mécanisme d’attention

Durée : 120 min

## Pour commencer : trois questions de rappel

1. Que contient le dernier état caché $h_T$ d'un réseau récurrent (semaine 29) ?
2. Que calcule la fonction softmax, et quelle est la somme de ses sorties (semaine 24) ?
3. Comment mesure-t-on la proximité de deux vecteurs avec un produit scalaire (semaine 29, cours 3) ?

## Objectifs du cours

- Comprendre le problème du **goulot d'étranglement** : résumer toute une séquence dans un seul vecteur.
- Comprendre l'**attention** comme une **recherche douce** : une requête, des clés, des valeurs, et une moyenne pondérée.
- Calculer des poids d'attention à la main et les programmer dans PyTorch.
- Mesurer ce que l'attention apporte sur une tâche de mémoire, et lire les poids qu'elle apprend.

## Pourquoi c'est utile en IA

L'attention est l'idée qui a mené aux Transformers, donc à GPT, à BERT, aux modèles de traduction et aux grands modèles de langage actuels. Elle est née en 2014 en traduction automatique (Bahdanau, Cho et Bengio) pour corriger un défaut précis des réseaux récurrents, que nous allons mesurer. Elle sert aussi bien pour le texte que pour les images, la parole ou les séries temporelles.

## Le goulot d'étranglement

En semaine 29, un réseau récurrent lisait une séquence et gardait son dernier état $h_T$ pour prédire. Tout ce qui compte dans la séquence doit donc tenir dans ce seul vecteur, quelle que soit sa longueur. Pour traduire une longue phrase, c'est beaucoup demander : au moment de produire chaque mot, le traducteur humain, lui, **regarde à nouveau** la partie de la phrase d'origine qui l'intéresse.

L'attention donne cette possibilité au réseau : au lieu de ne garder que $h_T$, il garde **tous** les états $h_1, \dots, h_T$, et il va chercher, à chaque fois, ceux qui sont utiles.

## Une recherche douce

On peut voir l'attention comme une recherche dans un dictionnaire, mais « douce ».

- Une **requête** $q$ : ce que l'on cherche.
- Des **clés** $k_1, \dots, k_T$ : une étiquette par position, à comparer à la requête.
- Des **valeurs** $v_1, \dots, v_T$ : l'information rangée à chaque position.

Un dictionnaire ordinaire rendrait la valeur de la clé **exactement** égale à la requête. L'attention compare la requête à **toutes** les clés, transforme les scores en poids positifs de somme 1, et rend une **moyenne pondérée** des valeurs :

$$s_t = \frac{q \cdot k_t}{\sqrt{d}}, \qquad \alpha_t = \frac{e^{s_t}}{\sum_{u} e^{s_u}}, \qquad c = \sum_{t=1}^{T} \alpha_t\, v_t.$$

Le score $s_t$ est un produit scalaire : il est grand quand la clé « ressemble » à la requête. On le divise par $\sqrt{d}$, la racine de la dimension des vecteurs (on verra pourquoi au cours 2). Les poids $\alpha_t$ disent **où le réseau regarde**. Comme tout est dérivable, ces poids s'apprennent par rétropropagation, sans qu'on dise jamais au réseau où regarder.

### Un exemple à la main

Trois positions, en dimension 2 : la requête $q = (1 ;\ 0)$, les clés $k_1 = (2 ;\ 0)$, $k_2 = (0 ;\ 2)$, $k_3 = (1 ;\ 1)$, et les valeurs $v_1 = 10$, $v_2 = 20$, $v_3 = 30$.

- Scores : $q \cdot k_t / \sqrt{2}$ donne $2/1{,}414 \approx 1{,}41$ ; $0$ ; $1/1{,}414 \approx 0{,}71$.
- Exponentielles : $e^{1{,}41} \approx 4{,}11$ ; $e^0 = 1$ ; $e^{0{,}71} \approx 2{,}03$ ; somme $7{,}14$.
- Poids : $\alpha \approx (0{,}58 ;\ 0{,}14 ;\ 0{,}28)$.
- Sortie : $c \approx 0{,}58 \times 10 + 0{,}14 \times 20 + 0{,}28 \times 30 \approx 17{,}1$.

La sortie est surtout tirée par la première position, dont la clé ressemble le plus à la requête, sans ignorer complètement les autres.

> **À vous (1).** Reprenez l'exemple avec la requête $q = (0 ;\ 1)$. Quelle position reçoit le plus grand poids ? La sortie augmente-t-elle ou diminue-t-elle ?

## En PyTorch

Dans le modèle de Bahdanau, l'encodeur est un réseau récurrent : ses états $h_t$ servent à la fois de clés et de valeurs, et la requête vient de l'état du décodeur. Voici une version pour la classification, où la requête est tirée du dernier état :

```python
import torch
from torch import nn


class GRUAttention(nn.Module):
    def __init__(self, vocabulaire, d=64, classes=10):
        super().__init__()
        self.emb = nn.Embedding(vocabulaire, d)
        self.gru = nn.GRU(d, d, batch_first=True)
        self.requete = nn.Linear(d, d)
        self.sortie = nn.Linear(2 * d, classes)

    def forward(self, x):
        h, _ = self.gru(self.emb(x))                     # (lot, T, d) : tous les états
        q = self.requete(h[:, -1])                       # (lot, d)    : la requête, tirée du dernier état
        cles = h[:, :-1]                                 # les états des positions précédentes
        scores = (cles @ q.unsqueeze(2)).squeeze(2) / h.shape[-1] ** 0.5   # (lot, T - 1)
        poids = scores.softmax(dim=1)                    # où regarder
        contexte = (poids.unsqueeze(2) * cles).sum(dim=1)   # moyenne pondérée des états
        return self.sortie(torch.cat([contexte, h[:, -1]], dim=1))
```

Le modèle sans attention est le même, avec `self.sortie(h[:, -1])` : il ne voit que le dernier état.

## L'expérience : retrouver une valeur

Une tâche qui demande de la mémoire : la séquence contient $K$ paires (une lettre, un chiffre), puis une lettre de la question. Il faut répondre le chiffre associé à cette lettre. Par exemple, avec $K = 3$ :

```text
c 7   a 2   f 9   ?a   →   2
```

Il y a 20 lettres possibles et 10 chiffres : répondre au hasard donne 10 %. On entraîne les deux modèles (64 neurones, Adam, $10^{-3}$, lots de 64) pendant **3 000 pas**, avec des séquences tirées au hasard à chaque pas, et l'on mesure l'exactitude sur 2 000 séquences nouvelles (moyenne sur 3 graines) :

| Paires $K$ | Longueur de la séquence | GRU seul | GRU avec attention |
| ---------- | ----------------------- | -------- | ------------------ |
| 5          | 11                      | 36,9 %   | 100,0 %            |
| 10         | 21                      | 25,8 %   | 100,0 %            |
| 20         | 41                      | 20,6 %   | 100,0 %            |

Avec ce budget d'entraînement, le GRU seul reste loin du but, et de plus en plus quand la séquence s'allonge : il doit tout ranger dans son dernier état. Avec l'attention, la tâche devient facile : il suffit que la requête « ressemble » à l'état qui suit la bonne lettre. Et ce n'est pas qu'une question de budget : avec quatre fois plus d'entraînement (12 000 pas, $K = 10$), le GRU seul reste à 25,2 %. L'attention lui donne un **raccourci** direct vers chaque position.

![À gauche, l'exactitude de test en fonction du nombre de paires, pour le GRU seul (de 37 % à 21 %) et pour le GRU avec attention (100 % partout), avec la ligne du hasard à 10 %. À droite, les poids d'attention sur une séquence de dix paires : presque tout le poids est sur la position qui suit la lettre demandée.](images/attention-rappel.svg 'L’attention résout la tâche de mémoire, et l’on peut lire où elle regarde.')

## Lire les poids

Un avantage de l'attention : on peut **regarder** les poids $\alpha_t$. Sur la tâche ci-dessus, presque tout le poids se concentre sur la position qui suit la lettre demandée, alors que personne ne l'a indiqué au réseau. Ces cartes d'attention sont utiles pour comprendre un modèle, mais à lire avec prudence : un poids élevé dit **où** le modèle a pris l'information, pas toujours **pourquoi** il décide.

> **À vous (2).** Pourquoi les poids d'attention sont-ils toujours positifs et de somme 1 ? Que se passerait-il si on utilisait les scores bruts, sans softmax ?

## À retenir

- Un réseau récurrent résume toute la séquence dans son dernier état : c'est un goulot d'étranglement.
- L'attention compare une **requête** à des **clés** (produit scalaire divisé par $\sqrt{d}$), en tire des poids par softmax, et rend la **moyenne pondérée des valeurs**.
- Tout est dérivable : le réseau apprend seul où regarder.
- Sur la tâche de mémoire, avec 3 000 pas, le GRU seul passe de 37 % à 21 % quand la séquence s'allonge ; avec l'attention, 100 % quelle que soit la longueur.
- Les poids d'attention se lisent, mais une carte d'attention n'est pas une explication complète.

## Réponses

**Questions de rappel.**

1. Un résumé de toute la séquence lue, mis à jour à chaque pas ; c'est le seul vecteur utilisé pour prédire.
2. Elle transforme des scores quelconques en nombres positifs, d'autant plus grands que le score est grand, et dont la somme vaut 1.
3. Plus le produit scalaire (ou le cosinus, s'ils sont normalisés) est grand, plus les vecteurs pointent dans la même direction.

**À vous (1).** Scores : $0$ ; $2/1{,}414 \approx 1{,}41$ ; $0{,}71$. Poids : $\approx (0{,}14 ;\ 0{,}58 ;\ 0{,}28)$. La deuxième position domine, et la sortie augmente : $\approx 0{,}14 \times 10 + 0{,}58 \times 20 + 0{,}28 \times 30 \approx 21{,}4$.

**À vous (2).** La softmax rend des poids positifs de somme 1 : la sortie est une vraie moyenne des valeurs, qui reste à la même échelle quelle que soit la longueur. Avec les scores bruts, la sortie pourrait grandir sans limite avec la longueur de la séquence, changer de signe de façon arbitraire, et l'idée de « où regarder » disparaîtrait.
