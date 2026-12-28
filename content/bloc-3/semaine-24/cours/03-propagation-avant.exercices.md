## Exercice 1 — Suivre les formes (guidé)

Un réseau reçoit des lots de 16 exemples à 20 variables. Il a deux couches cachées de 50 et 30 neurones ReLU et une sortie de 4 classes.

1. Donnez la forme de $W_1$, $b_1$, $W_2$, $b_2$, $W_3$, $b_3$.
2. Donnez la forme de $Z_1$, $H_1$, $Z_2$, $H_2$, $Z_3$ et $P$.
3. Un camarade écrit `softmax` avec `axis=0` au lieu de `axis=1`. Le code s'exécute-t-il ? Que calcule-t-il ?

### Correction

1. $W_1$ : $(20, 50)$, $b_1$ : $(50,)$ ; $W_2$ : $(50, 30)$, $b_2$ : $(30,)$ ; $W_3$ : $(30, 4)$, $b_3$ : $(4,)$.
2. $Z_1$ et $H_1$ : $(16, 50)$ ; $Z_2$ et $H_2$ : $(16, 30)$ ; $Z_3$ et $P$ : $(16, 4)$.
3. Oui, sans erreur. Mais il normalise chaque **colonne** : pour chaque classe, une loi sur les 16 exemples du lot. Les lignes ne somment plus à 1, la perte ne mesure plus rien de sensé, et la prédiction d'un exemple dépend des autres exemples du lot. C'est le type d'erreur silencieuse qu'on attrape en vérifiant que `P.sum(axis=1)` vaut 1.

## Exercice 2 — Coder la propagation avant (à compléter)

Généralisez la propagation avant à un nombre quelconque de couches cachées. Les paramètres sont une liste de couples `(W, b)`.

```python
import numpy as np

def initialiser(largeurs, graine=0):
    rng = np.random.default_rng(graine)
    return [(rng.normal(0, np.sqrt(2 / n_in), (n_in, n_out)), np.zeros(n_out))
            for n_in, n_out in zip(largeurs[:-1], largeurs[1:])]

def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)

def propagation_avant(params, X):
    H = X
    for W, b in params[:-1]:
        H = ...                    # couche cachée ReLU
    W, b = params[-1]
    return ...                     # probabilités

params = initialiser([64, 128, 64, 10])
P = propagation_avant(params, X_train)   # X_train : cours 1
print(P.shape, P.sum(axis=1)[:3])
```

1. Complétez les deux lignes.
2. Calculez la perte initiale sur l'entraînement. Est-elle proche de $\log 10$ ?
3. Remplacez l'écart-type $\sqrt{2/n_{\text{in}}}$ par $1$. Que devient la perte initiale ? Pourquoi est-ce un mauvais départ ?

### Correction

1. `H = np.maximum(H @ W + b, 0)` puis `return softmax(H @ W + b)`.
2. Elle est de l'ordre de 2 à 3, proche de $\log 10 \approx 2{,}30$ : le réseau hésite entre les classes. (Avec la sortie initialisée en He plutôt qu'en Xavier, les logits sont un peu plus dispersés et la perte un peu plus haute.)
3. Les activations grandissent d'un facteur de l'ordre de $\sqrt{n_{\text{in}}/2}$ à chaque couche ; les logits deviennent énormes, la softmax donne presque 1 à une classe au hasard, et la perte devient énorme (environ 330 dans notre essai). Le réseau part avec des certitudes fausses, et les gradients sont démesurés.

## Exercice 3 — Pourquoi pas zéro ? (libre)

On initialise tous les poids et biais d'un réseau $2 \to 3 \to 1$ à zéro, sauf ceux de la sortie, mis à 1.

1. Calculez les trois activations cachées pour une entrée quelconque. Que remarquez-vous ?
2. Montrez que les trois neurones cachés reçoivent le même gradient, et restent donc identiques après chaque pas.
3. Combien de neurones cachés « distincts » ce réseau a-t-il en réalité ? Que faut-il faire ?

### Correction

1. Avec des poids d'entrée nuls, $z = 0$ pour les trois neurones, donc trois activations égales (0 avec ReLU, 0,5 avec la sigmoïde).
2. Les trois neurones ont les mêmes poids d'entrée et le même poids de sortie : la règle de la chaîne donne pour chacun exactement le même gradient. Après le pas, ils ont encore les mêmes poids, et ainsi de suite. (Avec ReLU, c'est pire : $z = 0$ donne une dérivée nulle, et les poids cachés ne bougent pas du tout.)
3. Un seul : les trois neurones sont des copies. Il faut des poids initiaux **aléatoires**, différents pour chaque neurone, pour briser la symétrie ; les biais, eux, peuvent commencer à zéro.
