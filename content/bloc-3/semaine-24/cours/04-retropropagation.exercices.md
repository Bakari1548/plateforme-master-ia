## Exercice 1 — Rétropropager à la main (guidé)

Un réseau à une entrée, un neurone caché ReLU et une sortie linéaire calcule $z = wx + b$, $h = \text{ReLU}(z)$, $\hat{y} = vh + c$, avec la perte $L = \tfrac{1}{2}(\hat{y} - y)^2$. On prend $w = 2$, $b = -1$, $v = 3$, $c = 0$, et l'exemple $x = 1$, $y = 1$.

1. Calculez la propagation avant : $z$, $h$, $\hat{y}$ et $L$.
2. Calculez $\partial L/\partial \hat{y}$, puis les gradients par rapport à $v$, $c$, $h$, $z$, $w$ et $b$.
3. Faites un pas de descente avec $\eta = 0{,}1$. La perte a-t-elle baissé ?
4. Refaites la question 2 pour $x = 0$. Que se passe-t-il ?

### Correction

1. $z = 2 - 1 = 1$, $h = 1$, $\hat{y} = 3$, $L = \tfrac{1}{2}(3 - 1)^2 = 2$.
2. $\partial L/\partial \hat{y} = \hat{y} - y = 2$. $\partial L/\partial v = 2h = 2$ ; $\partial L/\partial c = 2$ ; $\partial L/\partial h = 2v = 6$ ; $\partial L/\partial z = 6 \times \mathbf{1}[z > 0] = 6$ ; $\partial L/\partial w = 6x = 6$ ; $\partial L/\partial b = 6$.
3. $w = 2 - 0{,}6 = 1{,}4$ ; $b = -1 - 0{,}6 = -1{,}6$ ; $v = 3 - 0{,}2 = 2{,}8$ ; $c = -0{,}2$. Nouvelle propagation : $z = 1{,}4 - 1{,}6 = -0{,}2$, $h = 0$, $\hat{y} = -0{,}2$, $L = \tfrac{1}{2}(1{,}2)^2 = 0{,}72$. La perte a baissé, mais le neurone caché s'est éteint pour cet exemple : un pas trop grand peut tuer un neurone ReLU.
4. $z = -1$, $h = 0$, $\hat{y} = 0$, $\partial L/\partial \hat{y} = -1$. $\partial L/\partial c = -1$, $\partial L/\partial v = -1 \times h = 0$, et $\partial L/\partial z = 0$ (ReLU éteint) : $w$ et $b$ ne reçoivent aucun gradient. Seul le biais de sortie apprend de cet exemple.

## Exercice 2 — Vérifier les gradients (à compléter)

Complétez la fonction de vérification par différences finies, puis appliquez-la à votre fonction `retropropagation` (cours 4) sur 20 exemples.

```python
import numpy as np

def verifier(params, X, y, nb_essais=5, eps=1e-5, graine=0):
    rng = np.random.default_rng(graine)
    P, cache = propagation_avant(params, X)
    grads = retropropagation(params, P, cache, y)
    pire = 0.0
    for nom in params:
        for _ in range(nb_essais):
            idx = tuple(rng.integers(0, s) for s in params[nom].shape)
            ancien = params[nom][idx]
            params[nom][idx] = ancien + eps
            l_plus = ...
            params[nom][idx] = ancien - eps
            l_moins = ...
            params[nom][idx] = ancien
            num = ...
            ana = grads[nom][idx]
            pire = max(pire, abs(num - ana) / max(1e-12, abs(num) + abs(ana)))
    return pire

print(verifier(initialiser(64, 32, 10, graine=1), X_train[:20], y_train[:20]))
```

1. Complétez les trois lignes.
2. Quelle valeur obtenez-vous ? Est-ce satisfaisant ?
3. Introduisez volontairement une erreur : oubliez la division par $n$ dans `dZ2`. Que donne la vérification ?

### Correction

1. `l_plus = perte(propagation_avant(params, X)[0], y)`, idem pour `l_moins`, puis `num = (l_plus - l_moins) / (2 * eps)`.
2. Une erreur relative maximale de l'ordre de $10^{-8}$ (nous obtenons $6{,}7 \times 10^{-9}$) : les gradients sont justes.
3. Tous les gradients analytiques sont multipliés par $n = 20$ : l'erreur relative vaut $19/21 \approx 0{,}9$, ce qui signale l'erreur immédiatement. Sans vérification, le réseau aurait simplement appris avec un taux d'apprentissage 20 fois trop grand, sans message d'erreur.

## Exercice 3 — Ajouter une couche cachée (libre)

Étendez `propagation_avant` et `retropropagation` à deux couches cachées ReLU ($64 \to 64 \to 32 \to 10$).

1. Écrivez les formules des gradients de la nouvelle couche, en suivant le schéma du cours.
2. Vérifiez vos gradients par différences finies.
3. Entraînez le réseau 30 époques avec $\eta = 0{,}1$ et comparez l'exactitude de test à celle du réseau à une couche cachée (97,0 %) et à la régression logistique (97,0 %). Conclusion ?

### Correction

1. Avec $H_1 = \text{ReLU}(XW_1 + b_1)$, $H_2 = \text{ReLU}(H_1W_2 + b_2)$, $Z_3 = H_2W_3 + b_3$ : $\delta_{Z_3} = (P - Y)/n$ ; $\delta_{W_3} = H_2^\top\delta_{Z_3}$ ; $\delta_{Z_2} = (\delta_{Z_3}W_3^\top) \odot \mathbf{1}[Z_2 > 0]$ ; $\delta_{W_2} = H_1^\top\delta_{Z_2}$ ; $\delta_{Z_1} = (\delta_{Z_2}W_2^\top) \odot \mathbf{1}[Z_1 > 0]$ ; $\delta_{W_1} = X^\top\delta_{Z_1}$. Les biais reçoivent la somme des lignes du $\delta_Z$ de leur couche.
2. L'erreur relative doit rester de l'ordre de $10^{-7}$ ou moins.
3. L'exactitude reste autour de 97 %, à un demi-point près selon la graine. Sur ces petites images presque linéairement séparables, la profondeur n'apporte rien de mesurable : il faudrait plusieurs graines et des différences appariées pour conclure (semaine 21). La profondeur paiera sur des images plus riches.
