## Exercice 1 — Une rétropropagation complète (guidé)

Un réseau à une entrée : $z = w_1 x$, $h = \tanh(z)$, $\hat{y} = w_2 h$, perte $L = \frac{1}{2}(\hat{y} - y)^2$. Avec $x = 1$, $w_1 = 0{,}5$, $w_2 = 2$, $y = 0$.

1. Faites la propagation avant.
2. Calculez $\partial L / \partial w_2$ et $\partial L / \partial w_1$ (rappel : $\tanh'(z) = 1 - \tanh^2(z)$).
3. Vérifiez avec autograd.

### Correction

1. $z = 0{,}5$ ; $h = \tanh(0{,}5) \approx 0{,}462$ ; $\hat{y} \approx 0{,}924$ ; $L \approx 0{,}427$.
2. $\partial L / \partial \hat{y} = \hat{y} - y \approx 0{,}924$ ; $\partial L / \partial w_2 = 0{,}924 \times h \approx 0{,}427$. $\partial L / \partial h = 0{,}924 \times w_2 \approx 1{,}848$ ; $\partial L / \partial z = 1{,}848 \times (1 - 0{,}462^2) \approx 1{,}848 \times 0{,}786 \approx 1{,}454$ ; $\partial L / \partial w_1 = 1{,}454 \times x \approx 1{,}454$.
3. ```python
   import torch

   w1 = torch.tensor(0.5, requires_grad=True)
   w2 = torch.tensor(2.0, requires_grad=True)
   perte = 0.5 * (w2 * torch.tanh(w1 * 1.0) - 0.0) ** 2
   perte.backward()
   print(w1.grad, w2.grad)   # environ 1.454 et 0.427
   ```

## Exercice 2 — La dérivée de la softmax (à compléter)

On veut vérifier numériquement la formule $\partial c / \partial s_j = \alpha_j (v_j - c)$ pour trois positions.

```python
import torch

s = torch.tensor([0.5, -1.0, 2.0], requires_grad=True)
v = torch.tensor([1.0, 3.0, -2.0])
alpha = s.softmax(0)
c = (alpha * v).sum()
c.backward()
formule = ...
print(s.grad, formule)
```

1. Complétez la ligne `formule`.
2. Vérifiez que les deux résultats coïncident et que leur somme est nulle.
3. Expliquez pourquoi la somme des gradients est toujours nulle.

### Correction

1. `formule = alpha.detach() * (v - c.detach())`.
2. Les deux vecteurs sont égaux (aux arrondis près) et leur somme vaut 0.
3. $\sum_j \alpha_j (v_j - c) = \sum_j \alpha_j v_j - c \sum_j \alpha_j = c - c = 0$. Autre façon de le voir : ajouter la même constante à tous les scores ne change pas la softmax, donc la sortie ne bouge pas dans cette direction.

## Exercice 3 — Diagnostiquer un entraînement (libre)

Pour chaque observation, proposez une cause, une mesure qui la confirme et un remède.

1. Un perceptron de 12 couches avec sigmoïdes : la perte ne bouge pas, et les gradients des premières couches sont de l'ordre de $10^{-9}$.
2. Un Transformer : la perte devient `nan` au bout de 300 pas.
3. Un CNN : 99 % d'exactitude à l'entraînement, 70 % en validation.
4. Un modèle d'attention : les poids d'attention sont presque tous égaux à $1/T$, quelle que soit l'entrée.

### Correction

1. Gradient qui s'évanouit (dérivée de la sigmoïde au plus 0,25, multipliée 12 fois). Mesure : norme des gradients couche par couche. Remède : ReLU, initialisation de He, normalisation, connexions résiduelles.
2. Gradients qui explosent ou taux trop grand. Mesure : norme des gradients au fil des pas, valeur maximale des scores. Remède : taux plus petit avec échauffement, écrêtage de la norme (`clip_grad_norm_`), normalisation avant chaque sous-couche, vérifier la division par $\sqrt{d}$ et le masque (des $-\infty$ partout sur une ligne donnent `nan`).
3. Surapprentissage. Mesure : courbes d'entraînement et de validation. Remède : augmentation de données, dropout, weight decay, arrêt précoce, transfert depuis un modèle pré-entraîné.
4. Des scores presque constants : requêtes et clés presque nulles (projection mal initialisée ou mal apprise), ou attention qui n'est pas utile à la tâche. Mesure : écart-type des scores, comparaison avec et sans attention. Remède : vérifier le code (forme des tenseurs, masque), le taux d'apprentissage, et la tâche elle-même.
