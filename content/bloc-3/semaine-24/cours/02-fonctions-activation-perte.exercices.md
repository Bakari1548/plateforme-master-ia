## Exercice 1 — Softmax et entropie croisée à la main (guidé)

Un réseau produit les logits $z = (1 ;\ 3 ;\ 0)$ pour un exemple de classe 1 (les classes sont numérotées 0, 1, 2).

1. Calculez les probabilités softmax.
2. Calculez la perte d'entropie croisée.
3. Calculez le gradient de la perte par rapport aux logits. Dans quel sens chaque logit va-t-il bouger lors du pas de descente ?
4. Ajoutez 100 à chaque logit. Que deviennent les probabilités ? Pourquoi est-ce utile en pratique ?

### Correction

1. $e^1 \approx 2{,}718$, $e^3 \approx 20{,}086$, $e^0 = 1$, de somme $23{,}804$ : $p \approx (0{,}114 ;\ 0{,}844 ;\ 0{,}042)$.
2. $L = -\log 0{,}844 \approx 0{,}170$.
3. $\nabla_z L = p - (0 ;\ 1 ;\ 0) = (0{,}114 ;\ -0{,}156 ;\ 0{,}042)$. Le pas $z \leftarrow z - \eta\nabla_z L$ augmente le logit de la bonne classe et diminue les deux autres.
4. Elles ne changent pas : $e^{z_j + c}/\sum e^{z_l + c} = e^{z_j}/\sum e^{z_l}$. C'est ce qui permet de soustraire le maximum des logits avant l'exponentielle, pour éviter les débordements.

## Exercice 2 — L'évanouissement du gradient (à compléter)

On simule le gradient qui traverse $L$ couches. À chaque couche, il est multiplié par la dérivée de l'activation en un point $z$ tiré selon une loi normale centrée réduite (les poids sont supposés de norme 1).

```python
import numpy as np

rng = np.random.default_rng(0)
def facteur_moyen(derivee, couches, essais=10_000):
    z = rng.normal(size=(essais, couches))
    return np.prod(derivee(z), axis=1).mean()

sig = lambda z: 1 / (1 + np.exp(-z))
d_sigmoide = lambda z: ...
d_tanh = lambda z: ...
d_relu = lambda z: ...

for couches in [1, 5, 10]:
    print(couches, facteur_moyen(d_sigmoide, couches), facteur_moyen(d_tanh, couches),
          facteur_moyen(d_relu, couches))
```

1. Complétez les trois dérivées.
2. Exécutez. Que devient le facteur moyen avec le nombre de couches, pour chaque activation ?
3. Pour ReLU, le facteur moyen baisse aussi. Pourquoi ? Pourquoi l'initialisation de He compense-t-elle cette baisse ?

### Correction

1. `d_sigmoide = lambda z: sig(z) * (1 - sig(z))`, `d_tanh = lambda z: 1 - np.tanh(z) ** 2`, `d_relu = lambda z: (z > 0).astype(float)`.
2. Pour la sigmoïde, le facteur est d'environ 0,21 pour une couche et s'effondre ensuite (de l'ordre de $10^{-7}$ pour 10 couches). Pour tanh, il vaut environ 0,6 pour une couche et baisse aussi, moins vite. Pour ReLU, il vaut la probabilité que tous les $z$ soient positifs, soit $0{,}5^{L}$ : 0,5, puis environ 0,03, puis environ 0,001.
3. ReLU annule le gradient pour la moitié des entrées : en moyenne, la moitié du signal disparaît à chaque couche. Mais quand il passe, il passe entier (dérivée 1). L'initialisation de He double la variance des poids ($2/d$ au lieu de $1/d$) pour compenser exactement cette moitié perdue, dans la propagation avant comme dans la rétropropagation. Avec la sigmoïde, aucune échelle de poids ne compense une dérivée qui ne dépasse jamais 0,25 et qui s'annule quand le neurone sature.

## Exercice 3 — Choisir la sortie et la perte (libre)

Pour chaque tâche, donnez l'activation de la couche de sortie, le nombre de neurones de sortie et la perte, et dites ce qui se passerait avec un mauvais choix.

1. Prédire le prix d'un logement en francs CFA.
2. Dire si une radiographie montre une pneumonie.
3. Reconnaître la langue d'un texte parmi le wolof, le pulaar, le sérère et le français.
4. Indiquer, pour une photo de rue, quels objets elle contient parmi « voiture », « moto », « piéton », « charrette » (plusieurs à la fois).

### Correction

1. Un neurone, sortie linéaire, erreur quadratique (ou erreur absolue, plus robuste aux prix extrêmes ; souvent sur le logarithme du prix). Une sigmoïde bornerait la sortie entre 0 et 1.
2. Un neurone sigmoïde et l'entropie croisée binaire (ou deux sorties softmax et l'entropie croisée, ce qui revient au même). Avec l'erreur quadratique, l'apprentissage serait plus lent quand le modèle se trompe avec assurance.
3. Quatre neurones, softmax et entropie croisée : les classes s'excluent. Quatre sigmoïdes indépendantes pourraient donner une somme différente de 1.
4. Quatre neurones sigmoïdes indépendants et l'entropie croisée binaire pour chacun. Une softmax forcerait les probabilités à sommer à 1, alors qu'une photo peut contenir une voiture **et** un piéton.
