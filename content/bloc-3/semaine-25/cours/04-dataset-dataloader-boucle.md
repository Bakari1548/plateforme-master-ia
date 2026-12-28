# Dataset, DataLoader et boucle d’entraînement

Durée : 120 min

## Pour commencer : trois questions de rappel

1. Pourquoi faut-il un jeu de validation distinct du jeu de test (semaine 15) ?
2. Qu'est-ce que l'arrêt précoce, et quel problème évite-t-il (semaine 19) ?
3. Quelles sont les cinq lignes du pas d'entraînement en PyTorch, dans l'ordre (cours 3) ?

## Objectifs du cours

- Ranger des données dans un `Dataset` et les servir par lots avec un `DataLoader`.
- Écrire une **boucle d'entraînement** complète, avec une boucle de **validation**, les modes `train()` et `eval()`, et `torch.no_grad()`.
- Garder le **meilleur modèle** selon la perte de validation, et ne mesurer le test qu'à la fin.
- Rendre l'entraînement **reproductible** et le placer sur GPU quand il y en a un.

## Pourquoi c'est utile en IA

Une boucle d'entraînement PyTorch a toujours la même forme, qu'il s'agisse de classer des chiffres ou d'entraîner un modèle de langage : servir des lots, faire un pas, valider, garder le meilleur modèle. Les bibliothèques plus haut niveau (Lightning, la classe `Trainer` de Hugging Face) ne font qu'emballer cette boucle. L'écrire une fois vous-même, c'est comprendre ce qu'elles font, et savoir quoi regarder quand un entraînement se passe mal.

## Le Dataset

Un `Dataset` est un objet qui sait deux choses : combien il contient d'exemples (`__len__`), et renvoyer l'exemple numéro $i$ (`__getitem__`). Pour des données déjà en mémoire :

```python
import torch
from torch.utils.data import Dataset

class Chiffres(Dataset):
    def __init__(self, X, y):
        self.X = torch.tensor(X, dtype=torch.float32)
        self.y = torch.tensor(y)                      # int64

    def __len__(self):
        return len(self.y)

    def __getitem__(self, i):
        return self.X[i], self.y[i]

donnees = Chiffres(X_train, y_train)
print(len(donnees), donnees[0][0].shape, donnees[0][1])   # 1257 torch.Size([64]) tensor(6)
```

Pour de simples tableaux, `TensorDataset(X_t, y_t)` fait la même chose. L'intérêt d'écrire sa classe apparaît avec les vraies données : `__getitem__` peut lire une image sur le disque, la redimensionner, la transformer au hasard (augmentation de données, semaine 27). On ne charge ainsi en mémoire que le lot en cours, même pour un million d'images.

## Le DataLoader

Le `DataLoader` découpe un `Dataset` en lots, les mélange et les assemble en tenseurs :

```python
from torch.utils.data import DataLoader

chargeur = DataLoader(donnees, batch_size=32, shuffle=True)
print(len(chargeur))                          # 40 lots
x_lot, y_lot = next(iter(chargeur))
print(x_lot.shape, y_lot.shape)               # torch.Size([32, 64]) torch.Size([32])
```

1 257 exemples par lots de 32 donnent 39 lots complets et un dernier lot de 9 exemples : 40 lots par époque. Les principaux réglages :

| Paramètre     | Rôle                                                                                         |
| ------------- | -------------------------------------------------------------------------------------------- |
| `batch_size`  | la taille des lots ; plus grande, elle stabilise le gradient mais demande plus de mémoire    |
| `shuffle`     | mélanger à chaque époque : `True` pour l'entraînement, `False` pour la validation et le test |
| `drop_last`   | abandonner le dernier lot incomplet                                                          |
| `num_workers` | préparer les lots dans des processus parallèles, utile quand le chargement est lent          |
| `generator`   | un générateur à graine fixée, pour un mélange reproductible                                  |

## Découper : entraînement, validation, test

Le jeu de test ne sert qu'**une fois, à la fin** (semaine 15). Pour choisir le nombre d'époques ou le taux d'apprentissage, on prélève un jeu de **validation** dans l'entraînement. `random_split` le fait :

```python
from torch.utils.data import random_split

entrainement, validation = random_split(
    donnees, [1005, 252], generator=torch.Generator().manual_seed(0))
```

## La boucle complète

```python
import copy
from torch import nn

appareil = "cuda" if torch.cuda.is_available() else "cpu"
torch.manual_seed(0)
modele = nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 10)).to(appareil)
optimiseur = torch.optim.Adam(modele.parameters(), lr=1e-2)
perte_fn = nn.CrossEntropyLoss()
charge_entr = DataLoader(entrainement, batch_size=32, shuffle=True,
                         generator=torch.Generator().manual_seed(0))
charge_val = DataLoader(validation, batch_size=256)

meilleure_perte, meilleur_etat = float("inf"), None
for epoque in range(50):
    modele.train()                                   # mode entraînement
    for x, y in charge_entr:
        x, y = x.to(appareil), y.to(appareil)
        optimiseur.zero_grad()
        perte = perte_fn(modele(x), y)
        perte.backward()
        optimiseur.step()

    modele.eval()                                    # mode évaluation
    total, justes = 0.0, 0
    with torch.no_grad():                            # pas de graphe en validation
        for x, y in charge_val:
            x, y = x.to(appareil), y.to(appareil)
            logits = modele(x)
            total += perte_fn(logits, y).item() * len(y)
            justes += (logits.argmax(dim=1) == y).sum().item()
    perte_val = total / len(validation)
    if perte_val < meilleure_perte:                  # garder le meilleur modèle
        meilleure_perte = perte_val
        meilleur_etat = copy.deepcopy(modele.state_dict())

modele.load_state_dict(meilleur_etat)               # puis, une seule fois : le test
```

Quatre détails qui comptent :

- **`modele.train()` et `modele.eval()`** changent le comportement de certaines couches : le dropout et la normalisation par lots (semaine 26) agissent différemment à l'entraînement et en évaluation. Notre réseau n'en a pas, mais prenez l'habitude dès maintenant : l'oubli de `eval()` est une erreur silencieuse classique ;
- **`torch.no_grad()`** en validation : pas de graphe, donc moins de mémoire et plus de vitesse ;
- **`.item()`** convertit une perte en nombre Python ; additionner des tenseurs qui gardent leur graphe ferait grossir la mémoire à chaque lot ;
- la perte de validation est une **moyenne pondérée** par la taille des lots : le dernier lot, plus petit, ne doit pas compter autant que les autres.

## Lire l'entraînement

Avec Adam ($\eta = 10^{-2}$) et 50 époques sur les 1 005 exemples d'entraînement :

| Époque | Perte (entraînement) | Perte (validation) | Exactitude (validation) |
| ------ | -------------------- | ------------------ | ----------------------- |
| 1      | 1,652                | 0,830              | 77,0 %                  |
| 10     | 0,080                | 0,158              | 95,2 %                  |
| 20     | 0,035                | 0,147              | 94,8 %                  |
| 30     | 0,014                | 0,153              | 95,2 %                  |
| 50     | 0,004                | 0,167              | 94,4 %                  |

La perte d'entraînement tend vers 0 : le réseau finit par connaître par cœur les 1 005 exemples. La perte de validation atteint son minimum, 0,143, à l'**époque 23**, puis remonte : c'est le surapprentissage (semaine 15). La boucle garde le modèle de l'époque 23, ce qui revient à un **arrêt précoce** (semaine 19). Testé une seule fois, ce modèle atteint 96,5 % d'exactitude.

![Deux courbes au fil de 50 époques. La perte d'entraînement descend vers zéro. La perte de validation descend jusqu'à l'époque 23, où un point marque son minimum, puis remonte lentement. Une zone grisée après l'époque 23 est étiquetée surapprentissage.](images/boucle-validation.svg 'La perte de validation remonte après l’époque 23 : on garde le modèle de cette époque.')

> **À vous (1).** Pourquoi choisit-on le meilleur modèle selon la **perte** de validation plutôt que selon l'exactitude de validation ? Donnez un argument.

## La reproductibilité

Deux exécutions de la même boucle peuvent donner des résultats différents : initialisation des poids, ordre des lots, et, sur GPU, certains calculs non déterministes. Pour comparer honnêtement deux réglages :

- fixez les graines : `torch.manual_seed(0)` pour les poids, un `generator` à graine fixée pour le `DataLoader` (et `numpy`, `random` si vous les utilisez) ;
- notez la version de PyTorch et l'appareil ;
- surtout, **répétez avec plusieurs graines** et comparez les moyennes et les écarts (semaine 21) : un écart d'un demi-point entre deux réglages est souvent plus petit que la variation d'une graine à l'autre.

> **À vous (2).** Vous comparez deux réglages avec une seule graine et obtenez 96,5 % et 96,1 % sur la validation. Que faites-vous avant de conclure ?

## Du NumPy au PyTorch : le bilan

| Étape           | Semaine 24 (NumPy)                            | Semaine 25 (PyTorch)      |
| --------------- | --------------------------------------------- | ------------------------- |
| Données et lots | indices mélangés à la main                    | `Dataset` et `DataLoader` |
| Modèle          | dictionnaire de tableaux, `propagation_avant` | `nn.Module`               |
| Gradients       | `retropropagation`, écrite et vérifiée        | `perte.backward()`        |
| Mise à jour     | boucle sur les paramètres                     | `optimiseur.step()`       |
| GPU             | impossible                                    | `.to(appareil)`           |

Ce que PyTorch ne fait pas pour vous : choisir le schéma de validation, la métrique, la référence, et lire les courbes. Les leçons du bloc 2 restent entièrement valables.

## À retenir

- Un `Dataset` donne sa taille et l'exemple $i$ ; un `DataLoader` en fait des lots mélangés.
- La boucle : pour chaque époque, `train()` et les pas sur les lots, puis `eval()` et la validation sous `torch.no_grad()`.
- On garde le modèle de la meilleure perte de validation (arrêt précoce), et l'on ne mesure le test qu'une fois, à la fin.
- Déplacez modèle et lots sur le même appareil ; utilisez `.item()` pour accumuler les pertes.
- Fixez les graines, puis comparez sur plusieurs graines : une seule exécution ne suffit pas à conclure.

## Réponses

**Questions de rappel.**

1. Parce qu'on utilise la validation pour faire des choix (hyperparamètres, nombre d'époques) : la performance mesurée dessus devient optimiste. Le test, jamais utilisé pour choisir, donne une estimation honnête.
2. On arrête l'entraînement (ou l'on garde le modèle) au moment où l'erreur de validation est minimale, avant que le modèle n'apprenne le bruit de l'entraînement : il évite le surapprentissage.
3. `optimiseur.zero_grad()`, `logits = modele(x)`, `perte = perte_fn(logits, y)`, `perte.backward()`, `optimiseur.step()`.

**À vous (1).** La perte est plus fine : sur 252 exemples, l'exactitude ne bouge que par pas de 0,4 point et reste souvent identique d'une époque à l'autre, alors que la perte mesure aussi la **confiance** des prédictions. Un modèle qui reste juste mais devient sûr de ses erreurs voit sa perte monter avant que l'exactitude baisse. Selon l'usage, on peut aussi choisir sur la métrique de la décision (semaine 22).

**À vous (2).** Répéter avec plusieurs graines (par exemple 5), pour les deux réglages, et comparer les moyennes et les différences appariées (semaine 21). Un écart de 0,4 point, soit un exemple sur 252, est très probablement dans la variation d'une graine à l'autre.
