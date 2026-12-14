## Exercice 1 — Série mélangée : de NumPy à PyTorch

Traduisez chaque ligne NumPy de la semaine 24 en PyTorch, en une ligne.

1. `Z1 = X @ W1 + b1`
2. `H = np.maximum(Z1, 0)`
3. `P = softmax(Z2)` (ligne par ligne)
4. `perte = -np.log(P[np.arange(n), y]).mean()`
5. `ordre = rng.permutation(n)`
6. `W1 -= eta * gW1` (pour tous les paramètres, avec un optimiseur)

### Correction

1. `Z1 = X @ W1 + b1` (identique avec des tenseurs ; avec `nn.Linear`, `Z1 = couche(X)`).
2. `H = torch.relu(Z1)`.
3. `P = torch.softmax(Z2, dim=1)`.
4. `perte = F.cross_entropy(Z2, y)` : directement à partir des logits, plus stable (avec `import torch.nn.functional as F`).
5. `ordre = torch.randperm(n)`, ou un `DataLoader` avec `shuffle=True`.
6. `optimiseur.step()`, après `perte.backward()`.

## Exercice 2 — Série mélangée : pourquoi ce réseau n'apprend-il pas ?

Pour chaque symptôme, donnez la cause la plus probable.

1. La perte reste exactement constante d'une époque à l'autre.
2. La perte baisse, puis augmente rapidement jusqu'à « nan » ; le code n'appelle jamais `zero_grad`.
3. L'erreur « Expected all tensors to be on the same device ».
4. L'erreur « expected scalar type Long but found Float » au calcul de la perte.
5. Le modèle a 99 % d'exactitude en entraînement et 70 % en validation dès la dixième époque.
6. L'exactitude de validation change d'une exécution à l'autre de près d'un point, sans rien modifier au code.

### Correction

1. `optimiseur.step()` n'est pas appelé, ou l'optimiseur a reçu les paramètres d'un autre modèle, ou les gradients sont nuls (taux d'apprentissage nul, neurones morts).
2. Les gradients s'accumulent sans remise à zéro : les pas grossissent jusqu'à faire diverger l'entraînement.
3. Le modèle et les données ne sont pas sur le même appareil : déplacer chaque lot avec `.to(appareil)`.
4. Les étiquettes sont en float : `CrossEntropyLoss` attend des classes int64.
5. Surapprentissage (semaine 15) : garder le meilleur modèle en validation, régulariser (semaine 26), réduire le modèle ou augmenter les données.
6. Graines non fixées (initialisation, mélange des lots) : fixer les graines, et surtout comparer sur plusieurs graines.

## Exercice 3 — Série mélangée : compter et prévoir

Un modèle `nn.Sequential(nn.Linear(784, 256), nn.ReLU(), nn.Linear(256, 10))` est entraîné sur 60 000 images, par lots de 128, pendant 10 époques, avec Adam.

1. Combien de paramètres ?
2. Combien de pas d'optimisation ?
3. Adam garde, pour chaque paramètre, deux moyennes mobiles. Combien de nombres l'optimiseur garde-t-il en mémoire, en plus des paramètres et de leurs gradients ?
4. En float32, combien de mégaoctets occupent les paramètres, les gradients et l'état d'Adam réunis ?

### Correction

1. $784 \times 256 + 256 + 256 \times 10 + 10 = 203\,530$.
2. $60\,000 = 468 \times 128 + 96$ : 469 lots par époque, soit $4\,690$ pas.
3. $2 \times 203\,530 = 407\,060$ nombres.
4. Paramètres, gradients et deux moyennes : $4 \times 203\,530 = 814\,120$ nombres de 4 octets, environ 3,3 Mo. Pour un modèle de 7 milliards de paramètres, le même calcul donne 112 Go en float32 : c'est pourquoi les grands modèles s'entraînent en précision réduite et sur plusieurs GPU.

## Exercice 4 — Série mélangée : évaluer correctement

Un camarade évalue son modèle ainsi :

```python
justes = 0
for x, y in charge_val:
    justes += (modele(x).argmax(dim=1) == y).sum()
print(justes / len(charge_val))
```

1. Trouvez les trois problèmes.
2. Réécrivez la fonction d'évaluation correctement, en renvoyant la perte moyenne et l'exactitude.

### Correction

1. Pas de `modele.eval()` (le dropout et la normalisation par lots resteraient en mode entraînement) ; pas de `torch.no_grad()` (un graphe inutile est construit) ; la division par `len(charge_val)`, le **nombre de lots**, au lieu du nombre d'exemples. (Et `justes` est un tenseur : utiliser `.item()`.)
2. ```python
   def evaluer(modele, chargeur, perte_fn, appareil):
       modele.eval()
       total, justes, n = 0.0, 0, 0
       with torch.no_grad():
           for x, y in chargeur:
               x, y = x.to(appareil), y.to(appareil)
               logits = modele(x)
               total += perte_fn(logits, y).item() * len(y)
               justes += (logits.argmax(dim=1) == y).sum().item()
               n += len(y)
       return total / n, justes / n
   ```
