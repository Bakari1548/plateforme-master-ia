## Exercice 1 — Prédire puis vérifier (guidé)

Pour chaque bloc, prédisez la valeur affichée, puis exécutez.

```python
import torch

# Bloc A
x = torch.tensor(3.0, requires_grad=True)
y = x ** 2 + 4 * x
y.backward()
print(x.grad)

# Bloc B
a = torch.tensor([1.0, 2.0, 3.0], requires_grad=True)
s = (a ** 2).sum()
s.backward()
print(a.grad)

# Bloc C
w = torch.tensor(1.0, requires_grad=True)
for _ in range(3):
    perte = (2 * w - 5) ** 2
    perte.backward()
print(w.grad)

# Bloc D
z = torch.tensor(-1.0, requires_grad=True)
torch.relu(z).backward()
print(z.grad)
```

### Correction

- A : $y' = 2x + 4 = 10$, donc `tensor(10.)`.
- B : $\partial s/\partial a_i = 2a_i$, donc `tensor([2., 4., 6.])`.
- C : à chaque appel, $\partial L/\partial w = 2(2w - 5) \times 2 = -12$ (car $w$ ne change pas) ; les gradients s'accumulent : $-36$.
- D : ReLU est plate pour $z < 0$ : `tensor(0.)`.

## Exercice 2 — Une régression linéaire avec autograd (à compléter)

On ajuste $\hat{y} = ax + b$ sur des données simulées, par descente de gradient, sans aucune formule de gradient.

```python
import torch

torch.manual_seed(0)
x = torch.linspace(0, 1, 100)
y = 3 * x + 1 + 0.1 * torch.randn(100)

a = torch.zeros(1, requires_grad=True)
b = torch.zeros(1, requires_grad=True)
for etape in range(500):
    perte = ...                         # erreur quadratique moyenne
    perte.backward()
    with torch.no_grad():
        a -= 0.5 * a.grad
        b -= 0.5 * b.grad
        ...                             # remettre les gradients à zéro
print(a.item(), b.item(), perte.item())
```

1. Complétez les deux trous.
2. Quelles valeurs de $a$ et $b$ attendez-vous ? Vérifiez.
3. Que se passe-t-il si l'on oublie la remise à zéro ? Et si l'on écrit la mise à jour hors du bloc `no_grad` ?

### Correction

1. `perte = ((a * x + b - y) ** 2).mean()`, puis `a.grad = None` et `b.grad = None` (ou `a.grad.zero_()` et `b.grad.zero_()`).
2. Environ $a \approx 3$ et $b \approx 1$, les valeurs qui ont servi à simuler, à l'effet du bruit près ; la perte finale est proche de la variance du bruit, $0{,}01$.
3. Sans remise à zéro, chaque gradient est la somme de tous les gradients passés : les pas grossissent, la descente oscille et peut diverger. Hors de `no_grad`, PyTorch refuse de modifier en place une feuille qui demande un gradient (« a leaf Variable that requires grad is being used in an in-place operation »).

## Exercice 3 — Autograd contre votre rétropropagation (libre)

1. Reprenez votre module `mlp.py` de la semaine 24. Pour les mêmes poids initiaux et les mêmes 20 exemples, calculez les quatre gradients avec votre fonction `retropropagation`, puis avec autograd (en créant des tenseurs float64 à partir de vos tableaux, avec `requires_grad=True`). Comparez l'écart maximal.
2. Faites la même comparaison en float32. L'écart change-t-il ? Pourquoi ?
3. Ajoutez au réseau une seconde couche cachée **uniquement dans la version PyTorch**. Combien de lignes de code avez-vous dû ajouter pour les gradients ?

### Correction

1. L'écart est de l'ordre de $10^{-17}$ à $10^{-16}$ : autograd calcule les mêmes gradients exacts, aux arrondis du float64 près (nous obtenons $6 \times 10^{-17}$ sur $W_1$ et $W_2$).
2. En float32, l'écart monte à environ $3 \times 10^{-8}$ : la précision du float32 est d'environ 7 chiffres significatifs. C'est sans conséquence pour l'entraînement.
3. Aucune : on ajoute la couche dans la propagation avant, et `backward()` calcule les gradients de tous les paramètres. En NumPy, il fallait écrire et vérifier les formules de la nouvelle couche.
