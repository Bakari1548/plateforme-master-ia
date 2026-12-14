# nn.Module et optimiseurs

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Comment le momentum modifie-t-il la descente de gradient, et pourquoi aide-t-il (semaine 13) ?
2. Qu'apporte Adam par rapport à la descente de gradient simple (semaine 13) ?
3. Combien de paramètres compte le réseau $64 \to 32 \to 10$ de la semaine 24 ?

## Objectifs du cours

- Décrire un réseau avec `nn.Module`, `nn.Linear` et `nn.Sequential`, et compter ses paramètres.
- Utiliser une fonction de perte de `torch.nn` et un **optimiseur** de `torch.optim` (SGD, momentum, Adam).
- Écrire le **pas d'entraînement** en cinq lignes, et savoir à quoi sert chacune.
- Sauvegarder et recharger un modèle avec son `state_dict`.

## Pourquoi c'est utile en IA

Tous les modèles PyTorch, d'un classifieur de trois couches à un Transformer de plusieurs milliards de paramètres, sont des `nn.Module` : des objets qui rangent leurs paramètres et définissent leur propagation avant. Les optimiseurs, eux, appliquent les règles de mise à jour de la semaine 13 à des millions de paramètres sans que vous écriviez une seule boucle. Maîtriser ces deux briques, c'est savoir lire le code de presque n'importe quel modèle publié.

## La couche linéaire

`nn.Linear(64, 32)` crée une couche à 64 entrées et 32 sorties, avec des poids et des biais déjà initialisés et suivis par autograd :

```python
from torch import nn

couche = nn.Linear(64, 32)
print(couche.weight.shape, couche.bias.shape)   # torch.Size([32, 64]) torch.Size([32])
```

Attention : le poids est rangé sous la forme **(sorties, entrées)**, l'inverse de notre convention NumPy, et la couche calcule $y = xW^\top + b$. Le résultat est le même ; seul le rangement change. C'est un piège classique quand on copie des poids entre NumPy et PyTorch.

Son initialisation par défaut tire les poids uniformément dans $[-1/\sqrt{d} ;\ 1/\sqrt{d}]$, où $d$ est le nombre d'entrées, soit une variance de $1/(3d)$ : plus petite que celle de He ($2/d$). On peut la remplacer avec `nn.init.kaiming_normal_(couche.weight)`.

## nn.Sequential et nn.Module

Pour un réseau qui enchaîne des couches, `nn.Sequential` suffit :

```python
modele = nn.Sequential(
    nn.Linear(64, 32),
    nn.ReLU(),
    nn.Linear(32, 10),          # des logits : pas de softmax ici
)
print(sum(p.numel() for p in modele.parameters()))   # 2410
```

Pour tout le reste (plusieurs entrées, une branche, une condition), on écrit une classe qui hérite de `nn.Module`, avec deux méthodes :

```python
class MLP(nn.Module):
    def __init__(self, n_entrees=64, n_caches=32, n_classes=10):
        super().__init__()
        self.cachee = nn.Linear(n_entrees, n_caches)
        self.sortie = nn.Linear(n_caches, n_classes)

    def forward(self, x):
        return self.sortie(torch.relu(self.cachee(x)))

modele = MLP()
logits = modele(X_t)            # appelle forward ; (1257, 10)
```

- `__init__` crée les sous-modules ; tout `nn.Module` ou `nn.Parameter` rangé comme attribut est **enregistré** automatiquement : `modele.parameters()` le trouvera ;
- `forward` décrit la propagation avant ; on appelle le modèle comme une fonction, `modele(x)`, et jamais `modele.forward(x)` directement, pour que PyTorch exécute aussi ses mécanismes internes.

`modele.named_parameters()` liste les paramètres avec leur nom (`cachee.weight`, `cachee.bias`…), utile pour inspecter un modèle.

> **À vous (1).** Écrivez un `nn.Sequential` pour le réseau $64 \to 128 \to 64 \to 10$ avec ReLU, et vérifiez qu'il a $17\,226$ paramètres (semaine 24, cours 1).

## La perte

`nn.CrossEntropyLoss()` combine la log-softmax et l'entropie croisée. Elle attend :

- les **logits**, de forme (lot, classes), en float32, sans softmax ;
- les **classes**, de forme (lot,), en int64.

Mettre une softmax à la fin du modèle **et** utiliser `CrossEntropyLoss` applique deux softmax : le modèle apprend quand même, mais plus mal. Pour obtenir des probabilités en prédiction, on applique `torch.softmax(logits, dim=1)` à part.

Les autres pertes courantes : `nn.MSELoss()` pour une régression, `nn.BCEWithLogitsLoss()` pour une ou plusieurs étiquettes binaires (elle aussi prend des logits).

## Les optimiseurs

Un optimiseur reçoit la liste des paramètres et applique une règle de mise à jour à partir de leurs `.grad` :

```python
import torch

optimiseur = torch.optim.SGD(modele.parameters(), lr=0.1)
# ou : torch.optim.SGD(modele.parameters(), lr=0.01, momentum=0.9)
# ou : torch.optim.Adam(modele.parameters(), lr=1e-3)
```

Le **pas d'entraînement** tient alors en cinq lignes :

```python
perte_fn = nn.CrossEntropyLoss()

optimiseur.zero_grad()            # 1. remettre les gradients à zéro
logits = modele(X_lot)            # 2. propagation avant
perte = perte_fn(logits, y_lot)   # 3. perte
perte.backward()                  # 4. rétropropagation (autograd)
optimiseur.step()                 # 5. mise à jour des paramètres
```

Retenez l'ordre : remise à zéro, avant, perte, arrière, pas. Oublier `zero_grad` accumule les gradients (cours 2) ; oublier `step` laisse le modèle inchangé, sans erreur.

Sur nos chiffres, même réseau, même ordre des lots, 30 époques, exactitude de test :

| Optimiseur                             | Époque 1 | Époque 5 | Époque 10 | Époque 30 |
| -------------------------------------- | -------- | -------- | --------- | --------- |
| SGD, $\eta = 0{,}1$                    | 58,7 %   | 86,1 %   | 94,6 %    | 96,3 %    |
| SGD avec momentum 0,9, $\eta = 0{,}01$ | 42,8 %   | 90,9 %   | 94,3 %    | 96,5 %    |
| Adam, $\eta = 0{,}001$                 | 33,9 %   | 87,0 %   | 92,0 %    | 95,7 %    |
| Adam, $\eta = 0{,}01$                  | 75,2 %   | 94,8 %   | 96,9 %    | 96,7 %    |

Trois leçons :

- **le taux d'apprentissage compte plus que l'optimiseur** : Adam avec $\eta = 10^{-3}$, la valeur par défaut, est ici le plus lent ; avec $\eta = 10^{-2}$, c'est le plus rapide ;
- Adam est souvent le bon point de départ, car il est moins sensible au choix de $\eta$ ; SGD avec momentum, bien réglé, reste très utilisé pour les réseaux de vision ;
- comparé au réseau NumPy de la semaine 24 (63,3 % après une époque, 97,0 % après 30), le réseau PyTorch démarre plus lentement : son initialisation par défaut est plus petite que celle de He. Même architecture, même optimiseur, résultats différents : l'initialisation fait partie du modèle.

![Exactitude de test au fil des 30 époques pour quatre réglages d'optimisation du même réseau : SGD avec un taux de 0,1, SGD avec momentum, Adam avec un taux de 0,001, Adam avec un taux de 0,01. Adam à 0,01 dépasse 94 % dès la cinquième époque ; Adam à 0,001 est le plus lent. Toutes les courbes finissent entre 95,7 % et 96,7 %.](images/optimiseurs.svg 'Le même réseau avec quatre réglages d’optimisation : le taux d’apprentissage compte plus que le choix de l’optimiseur.')

> **À vous (2).** Un camarade obtient une perte qui ne baisse pas du tout. Son code appelle `optimiseur.step()`, puis `perte.backward()`, puis `optimiseur.zero_grad()`. Qu'est-ce qui ne va pas ?

## Sauvegarder et recharger

Le `state_dict` d'un modèle est un dictionnaire qui associe à chaque nom de paramètre son tenseur. On sauvegarde lui, plutôt que l'objet entier :

```python
torch.save(modele.state_dict(), "mlp_chiffres.pt")

modele2 = MLP()                                    # même architecture
modele2.load_state_dict(torch.load("mlp_chiffres.pt"))
modele2.eval()                                     # mode évaluation (cours 4)
```

L'optimiseur a aussi un `state_dict` (les moyennes d'Adam, par exemple) : sauvegardez-le si vous voulez reprendre un entraînement interrompu. Ne chargez jamais un fichier `.pt` d'origine inconnue avec `torch.load(..., weights_only=False)` : un tel fichier peut exécuter du code.

## À retenir

- Un modèle est un `nn.Module` : `__init__` crée les couches, `forward` décrit la propagation avant ; on l'appelle comme une fonction.
- `nn.Linear(d, m)` range ses poids sous la forme $(m, d)$ et calcule $xW^\top + b$ ; son initialisation par défaut n'est pas celle de He.
- `CrossEntropyLoss` prend des logits et des classes int64 : pas de softmax dans le modèle.
- Le pas d'entraînement : `zero_grad`, avant, perte, `backward`, `step`, dans cet ordre.
- Le taux d'apprentissage compte souvent plus que le choix entre SGD et Adam ; sauvegardez le `state_dict`.

## Réponses

**Questions de rappel.**

1. Il remplace le gradient par une moyenne mobile des gradients passés : la descente garde son élan dans les directions constantes et amortit les oscillations dans les directions qui changent de signe.
2. Adam combine le momentum et une adaptation du pas à chaque paramètre, en divisant par une moyenne mobile des carrés des gradients : les paramètres aux gradients petits avancent plus vite, ceux aux gradients grands plus prudemment.
3. $64 \times 32 + 32 + 32 \times 10 + 10 = 2\,410$.

**À vous (1).**

```python
grand = nn.Sequential(nn.Linear(64, 128), nn.ReLU(), nn.Linear(128, 64), nn.ReLU(), nn.Linear(64, 10))
print(sum(p.numel() for p in grand.parameters()))  # 17226
```

**À vous (2).** L'ordre est faux. `step()` utilise les gradients présents, puis `backward()` calcule de nouveaux gradients, aussitôt effacés par `zero_grad()` : au pas suivant, `step()` trouve des gradients nuls, et le modèle ne bouge pas. Il faut `zero_grad()`, propagation avant, `backward()`, puis `step()`.
