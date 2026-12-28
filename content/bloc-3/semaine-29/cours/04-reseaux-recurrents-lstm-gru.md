# Réseaux récurrents, LSTM et GRU

Durée : 120 min

## Pour commencer : trois questions de rappel

1. Pourquoi le gradient s'évanouit-il dans un réseau profond de couches sigmoïdes (semaine 24) ?
2. Comment une connexion résiduelle aide-t-elle le gradient à traverser un réseau profond (semaine 27) ?
3. Quelle était la meilleure prévision du prix du mil à un mois, et sa MAE (cours 1 et 2) ?

## Objectifs du cours

- Comprendre le principe d'un **réseau récurrent** (RNN) : un état caché mis à jour à chaque pas de la séquence.
- Comprendre pourquoi un RNN simple a du mal à se souvenir loin dans le passé, et mesurer l'**évanouissement du gradient** dans le temps.
- Comprendre les **portes** des LSTM et des GRU, et pourquoi elles aident.
- Entraîner un LSTM et un GRU en PyTorch sur le prix du mil, et les comparer honnêtement aux références.

## Pourquoi c'est utile en IA

Pendant une dizaine d'années, les LSTM ont été le modèle de référence pour le texte, la parole, la traduction automatique et les séries temporelles. Les Transformers les ont remplacés pour la plupart des grandes tâches de langage (semaine suivante), mais les réseaux récurrents restent utiles pour les séquences longues traitées en continu, sur de petits appareils, et leurs idées (un état mis à jour au fil du temps, des portes qui décident quoi garder) reviennent dans les modèles récents à états. Et comprendre leurs limites explique pourquoi l'attention a été inventée.

## Le réseau récurrent

Un réseau dense ou convolutif reçoit une entrée de taille fixe. Une séquence (une phrase, une série de prix) peut avoir n'importe quelle longueur, et l'ordre y compte. Un **réseau récurrent** la lit **pas à pas**, en gardant un **état caché** $h_t$ qui résume ce qu'il a vu :

$$h_t = \tanh(W_x x_t + W_h h_{t-1} + b), \qquad \hat{y} = W_o h_T + c.$$

Les **mêmes** poids $W_x$, $W_h$ sont utilisés à chaque pas (comme une convolution partage ses poids entre les positions d'une image). Pour prédire, on lit la séquence jusqu'au bout et l'on utilise le dernier état $h_T$ ; pour étiqueter chaque pas (chaque mot d'une phrase, par exemple), on utilise chaque $h_t$.

On l'entraîne par **rétropropagation dans le temps** : on « déplie » le réseau sur les $T$ pas, ce qui donne un réseau de $T$ couches partageant leurs poids, et l'on rétropropage comme d'habitude (semaine 24).

![À gauche, un réseau récurrent dessiné comme une seule cellule avec une boucle. À droite, le même réseau déplié sur quatre pas de temps : quatre copies de la cellule, chacune recevant une entrée x1 à x4 et l'état caché de la précédente, la dernière produisant la prédiction. Les quatre copies partagent les mêmes poids.](images/rnn-deplie.svg 'Un réseau récurrent déplié dans le temps : une même cellule, appliquée à chaque pas.')

## L'évanouissement du gradient dans le temps

Déplié sur 100 pas, un RNN est un réseau de 100 couches. Le gradient qui remonte du dernier pas vers le premier est multiplié 100 fois par $W_h$ et par la dérivée de tanh : comme en semaine 24, il s'évanouit (ou, plus rarement, explose). Le réseau a alors beaucoup de mal à relier la sortie à ce qui s'est passé longtemps avant.

On le mesure directement. Pour des séquences de longueur $T$, avec 16 neurones cachés et les poids de départ de PyTorch, on calcule à quel point la sortie dépend de la **première** entrée, comparée à la **dernière** (rapport des gradients, médiane sur 5 initialisations) :

| Longueur $T$ | RNN simple          | LSTM                | GRU                 |
| ------------ | ------------------- | ------------------- | ------------------- |
| 10           | $3 \times 10^{-3}$  | $6 \times 10^{-3}$  | $1 \times 10^{-2}$  |
| 20           | $4 \times 10^{-6}$  | $7 \times 10^{-5}$  | $7 \times 10^{-5}$  |
| 50           | $4 \times 10^{-14}$ | $2 \times 10^{-10}$ | $3 \times 10^{-10}$ |
| 100          | $5 \times 10^{-27}$ | $7 \times 10^{-20}$ | $1 \times 10^{-19}$ |

Après 50 pas, l'influence du premier pas est devenue minuscule pour tous, mais elle s'éteint des milliers de fois plus vite dans le RNN simple. C'est ce qui motive les réseaux à portes.

## Le LSTM

Le **LSTM** (_Long Short-Term Memory_, Hochreiter et Schmidhuber, 1997) ajoute à l'état caché une **cellule mémoire** $c_t$, mise à jour par **addition**, et trois **portes**, des vecteurs entre 0 et 1 calculés par des sigmoïdes à partir de $x_t$ et $h_{t-1}$ :

- la **porte d'oubli** $f_t$ décide quelle part de l'ancienne mémoire garder ;
- la **porte d'entrée** $i_t$ décide quelle part d'une nouvelle information $\tilde{c}_t$ écrire ;
- la **porte de sortie** $o_t$ décide quelle part de la mémoire montrer.

$$c_t = f_t \odot c_{t-1} + i_t \odot \tilde{c}_t, \qquad h_t = o_t \odot \tanh(c_t).$$

L'idée clé est la même que celle de ResNet (semaine 27) : la mémoire est mise à jour par une **somme**. Quand la porte d'oubli vaut presque 1, $c_t \approx c_{t-1} + \dots$ et le gradient traverse le temps presque intact.

On le vérifie en ouvrant la porte d'oubli au départ (en fixant son biais) :

| Longueur $T$ | Biais de la porte d'oubli : 0 | 1                  | 3    |
| ------------ | ----------------------------- | ------------------ | ---- |
| 20           | $9 \times 10^{-5}$            | $4 \times 10^{-2}$ | 0,95 |
| 50           | $5 \times 10^{-11}$           | $2 \times 10^{-4}$ | 1,06 |
| 100          | $9 \times 10^{-21}$           | $5 \times 10^{-8}$ | 0,65 |

Avec un biais de 3 (porte d'oubli proche de $\sigma(3) \approx 0{,}95$), la première entrée garde, après 100 pas, une influence comparable à celle de la dernière. Pendant l'entraînement, le LSTM **apprend** à ouvrir ou fermer ses portes selon ce qu'il doit retenir. Beaucoup de bibliothèques initialisent ce biais à 1 pour cette raison.

Le **GRU** (Cho et al., 2014) simplifie le LSTM : deux portes (mise à jour et réinitialisation), pas de cellule séparée, environ 25 % de paramètres en moins, des performances souvent proches.

> **À vous (1).** Une couche `nn.LSTM(1, 16)` a 1 216 poids et biais dans sa partie récurrente. Retrouvez ce nombre, sachant qu'il y a 4 blocs (trois portes et $\tilde{c}_t$), chacun avec ses poids pour l'entrée, pour l'état caché, et deux vecteurs de biais.

## Prévoir le prix du mil

On entraîne un LSTM et un GRU (8 neurones cachés) à prévoir la **variation** du logarithme du prix du mois suivant à partir des 12 dernières variations, sur les mois d'entraînement, et on les évalue en prévision sur les 36 derniers mois, sans jamais réentraîner sur le test (5 graines).

| Modèle                                                                  | MAE sur 36 mois (FCFA/kg) |
| ----------------------------------------------------------------------- | ------------------------- |
| Naïve (le mois précédent)                                               | **18,1**                  |
| AR(1) (cours 2)                                                         | 17,9                      |
| LSTM, 16 neurones, 150 époques sans arrêt précoce (3 graines)           | 26,1                      |
| GRU, 16 neurones, 150 époques sans arrêt précoce (3 graines)            | 33,0                      |
| LSTM, 8 neurones, arrêt précoce sur les 24 derniers mois d'entraînement | 18,4                      |
| GRU, 8 neurones, arrêt précoce                                          | 18,5                      |

Sans précaution, les réseaux récurrents **surapprennent** les 190 fenêtres d'entraînement et font nettement **moins bien** que la prévision naïve (26 et 33 FCFA/kg, avec de grands écarts d'une graine à l'autre). Avec un modèle plus petit et un arrêt précoce sur une validation **chronologique** (les 24 derniers mois de l'entraînement), ils rejoignent la référence (18,4 et 18,5), sans la battre. L'arrêt précoce retient très tôt le meilleur modèle (entre la 3<sup>e</sup> et la 17<sup>e</sup> époque) : il n'y a presque rien à apprendre au-delà de « comme le mois dernier ».

La leçon est la même qu'aux cours 1 et 2 : sur une **courte** série **persistante** (238 points), un réseau récurrent n'apporte rien et peut nuire. Les réseaux récurrents brillent quand les séquences sont **nombreuses** (des milliers de capteurs, de clients, de phrases) et qu'il y a des dépendances complexes à apprendre.

## En Python

```python
import torch
from torch import nn

class Prevision(nn.Module):
    def __init__(self, cachee=8, type_="LSTM"):
        super().__init__()
        cellule = nn.LSTM if type_ == "LSTM" else nn.GRU
        self.recurrent = cellule(input_size=1, hidden_size=cachee, batch_first=True)
        self.sortie = nn.Linear(cachee, 1)

    def forward(self, x):                      # x : (lot, 12 pas, 1 variable)
        etats, _ = self.recurrent(x)           # etats : (lot, 12, cachee)
        return self.sortie(etats[:, -1]).squeeze(-1)   # à partir du dernier état

modele = Prevision()
x = torch.randn(32, 12, 1)                     # 32 fenêtres de 12 variations
print(modele(x).shape)                          # torch.Size([32])
```

Avec `batch_first=True`, les tenseurs ont la forme (lot, longueur, variables). Pendant l'entraînement, ajoutez `nn.utils.clip_grad_norm_(modele.parameters(), 1.0)` avant `optimiseur.step()` : la **coupure du gradient** évite les explosions, fréquentes avec les réseaux récurrents.

## À retenir

- Un réseau récurrent lit une séquence pas à pas avec un état caché ; les mêmes poids servent à chaque pas ; on l'entraîne par rétropropagation dans le temps.
- Déplié dans le temps, c'est un réseau très profond : le gradient venant des premiers pas s'évanouit (ici, $5 \times 10^{-27}$ après 100 pas pour un RNN simple).
- Le LSTM met à jour sa mémoire par addition et la contrôle par des portes ; une porte d'oubli ouverte laisse passer le gradient sur 100 pas. Le GRU est une version plus légère.
- Sur le prix du mil, un LSTM sans précaution surapprend (26,1 FCFA/kg) ; avec arrêt précoce, il égale la prévision naïve (18,4 contre 18,1) sans la battre.
- Utilisez la coupure du gradient, une validation chronologique, et comparez toujours aux références.

## Réponses

**Questions de rappel.**

1. Le gradient est multiplié, à chaque couche, par la dérivée de la sigmoïde (au plus 0,25) et par les poids : à travers de nombreuses couches, ce produit devient minuscule.
2. Elle ajoute l'entrée à la sortie du bloc : la dérivée contient un terme 1, et le gradient traverse le raccourci sans être atténué.
3. La prévision naïve (le prix du mois précédent), avec une MAE de 18,1 FCFA/kg ; l'AR(1) fait 17,9.

**À vous (1).** Pour chacun des 4 blocs : $16 \times 1$ poids pour l'entrée, $16 \times 16$ pour l'état caché, et $2 \times 16$ biais, soit $16 + 256 + 32 = 304$. Au total : $4 \times 304 = 1\,216$. (La couche de sortie `Linear(16, 1)` en ajoute 17.)
