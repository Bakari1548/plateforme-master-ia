## Exercice 1 — Formes et types (guidé)

Pour chaque ligne, donnez la forme et le type du résultat, ou dites pourquoi elle échoue.

```python
import numpy as np
import torch

a = torch.ones(4, 3)                       # 1
b = torch.arange(3)                        # 2
c = a + b                                  # 3
d = a @ a                                  # 4
e = a @ a.T                                # 5
f = torch.tensor(np.zeros((2, 2)))         # 6
g = f @ torch.ones(2, 2)                   # 7
h = a.sum(dim=1)                           # 8
```

### Correction

1. $(4, 3)$, float32.
2. $(3,)$, int64 (`arange` d'entiers).
3. $(4, 3)$, float32 : broadcasting du vecteur sur chaque ligne, et l'entier est promu en flottant.
4. Erreur : on ne peut pas multiplier $(4, 3)$ par $(4, 3)$, les dimensions intérieures (3 et 4) diffèrent.
5. $(4, 4)$, float32.
6. $(2, 2)$, **float64** : le type de NumPy est conservé.
7. Erreur de type : multiplication de matrices entre float64 et float32 (PyTorch 2.10 affiche « expected m1 and m2 to have the same dtype, but got: double != float »). Il faut convertir : `f.float()`.
8. $(4,)$, float32 : la somme de chaque ligne.

## Exercice 2 — Préparer les données pour un réseau (à compléter)

On part des tableaux NumPy de la semaine 24. Complétez le code pour obtenir des tenseurs prêts pour PyTorch, puis vérifiez-les.

```python
import torch

appareil = ...                                     # "cuda" si disponible, sinon "cpu"
X_t = torch.tensor(X_train, dtype=...).to(appareil)
y_t = torch.tensor(y_train, dtype=...).to(appareil)

assert X_t.dtype == torch.float32 and y_t.dtype == torch.int64
assert X_t.shape == (1257, 64) and y_t.shape == (1257,)
moyennes = X_t.mean(dim=...)                       # moyenne de chaque pixel, forme (64,)
print(moyennes.shape, X_t.device)
```

1. Complétez les quatre trous.
2. Que se passerait-il avec `torch.from_numpy(X_train)` à la place de `torch.tensor(...)`, puis une modification de `X_train` ?
3. Pourquoi le type des étiquettes doit-il être int64 et non float32 ?

### Correction

1. `appareil = "cuda" if torch.cuda.is_available() else "cpu"` ; `dtype=torch.float32` ; `dtype=torch.int64` ; `dim=0`.
2. `from_numpy` partage la mémoire : le tenseur serait modifié en même temps que le tableau (tant qu'il reste sur le processeur ; `.to("cuda")` en ferait une copie). Il serait aussi en float64.
3. Les étiquettes sont des **indices** de classes : `CrossEntropyLoss` les utilise pour choisir le logit de la bonne classe, et exige des entiers int64. Des flottants sont interprétés autrement (comme des probabilités par classe), ce qui produit une erreur de forme ou un résultat faux.

## Exercice 3 — Mesurer avant de croire (libre)

1. Mesurez le temps d'une multiplication de deux matrices $n \times n$ en float32 avec NumPy et avec PyTorch sur processeur, pour $n = 100$, $1\,000$ et $3\,000$ (utilisez `time.perf_counter` et répétez chaque mesure 5 fois). Que constatez-vous ?
2. Si vous avez accès à un GPU (Colab, Kaggle), refaites la mesure sur GPU. Attention : les opérations sur GPU sont **asynchrones** ; appelez `torch.cuda.synchronize()` avant d'arrêter le chronomètre. Pourquoi ?
3. Mesurez aussi le temps de transfert d'une matrice $3\,000 \times 3\,000$ du processeur vers le GPU. Qu'en concluez-vous pour un petit réseau comme celui des chiffres ?

### Correction

1. Sur processeur, NumPy et PyTorch utilisent des bibliothèques d'algèbre linéaire optimisées et donnent des temps du même ordre ; le temps croît environ comme $n^3$ (multiplier $n$ par 10 multiplie le temps par environ 1 000, une fois passés les petits $n$ où les coûts fixes dominent).
2. L'appel sur GPU rend la main avant la fin du calcul : sans synchronisation, on mesure seulement le temps de lancer l'opération. Sur un GPU courant, les grandes multiplications vont typiquement des dizaines de fois plus vite que sur processeur ; pour $n = 100$, le gain est nul ou négatif.
3. Le transfert de 36 millions de nombres prend un temps non négligeable, comparable à celui de la multiplication sur GPU. Pour un réseau de 2 410 paramètres et des lots de 32 images, les transferts et les coûts fixes l'emportent : le processeur suffit. Le GPU devient indispensable quand chaque lot demande beaucoup de calcul (réseaux convolutifs, Transformers).
