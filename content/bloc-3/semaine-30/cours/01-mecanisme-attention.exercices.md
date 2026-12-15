## Exercice 1 — Des poids d'attention à la main (guidé)

Une requête $q = (1 ;\ 1)$ et trois clés $k_1 = (1 ;\ 0)$, $k_2 = (0 ;\ 1)$, $k_3 = (1 ;\ 1)$, avec les valeurs $v_1 = 0$, $v_2 = 6$, $v_3 = 12$.

1. Calculez les scores $q \cdot k_t / \sqrt{2}$.
2. Calculez les poids par softmax.
3. Calculez la sortie $c = \sum_t \alpha_t v_t$.

### Correction

1. $1/1{,}414 \approx 0{,}71$ ; $0{,}71$ ; $2/1{,}414 \approx 1{,}41$.
2. $e^{0{,}71} \approx 2{,}03$ (deux fois), $e^{1{,}41} \approx 4{,}11$ ; somme $8{,}17$. Poids $\approx (0{,}25 ;\ 0{,}25 ;\ 0{,}50)$.
3. $c \approx 0{,}25 \times 0 + 0{,}25 \times 6 + 0{,}50 \times 12 = 7{,}5$.

## Exercice 2 — Une fonction d'attention (à compléter)

```python
import torch


def attention(q, K, V):
    """q : (d,), K : (T, d), V : (T, m). Renvoie la sortie (m,) et les poids (T,)."""
    scores = ...
    poids = ...
    return poids @ V, poids


q = torch.tensor([1.0, 0.0])
K = torch.tensor([[2.0, 0.0], [0.0, 2.0], [1.0, 1.0]])
V = torch.tensor([[10.0], [20.0], [30.0]])
print(attention(q, K, V))
```

1. Complétez les deux lignes.
2. Vérifiez que vous retrouvez l'exemple du cours (poids $\approx 0{,}58$ ; $0{,}14$ ; $0{,}28$, sortie $\approx 17{,}1$).
3. Multipliez la requête par 10. Que deviennent les poids ? Pourquoi ?

### Correction

1. `scores = K @ q / q.shape[0] ** 0.5` ; `poids = scores.softmax(dim=0)`.
2. On obtient `tensor([17.08])` et les poids `[0.576, 0.140, 0.284]`.
3. Les scores sont multipliés par 10 ($14{,}1$ ; $0$ ; $7{,}1$) : la softmax devient presque un « tout ou rien », avec un poids d'environ 0,999 sur la première position. Des scores grands rendent l'attention très tranchée (et ses gradients très petits) : c'est ce que la division par $\sqrt{d}$ limite.

## Exercice 3 — Lire une carte d'attention (libre)

Un modèle de traduction du français vers l'anglais traduit « la maison bleue » par « the blue house ». On affiche, pour chaque mot anglais produit, ses poids d'attention sur les mots français.

1. Où vous attendez-vous à voir les plus grands poids pour « blue » ? Pour « house » ?
2. Qu'est-ce que cette carte montre, que ne montrerait pas un réseau récurrent sans attention ?
3. Un étudiant conclut : « Le modèle traduit "blue" parce qu'il regarde "bleue". » Que lui répondez-vous ?

### Correction

1. « blue » regarde surtout « bleue », « house » surtout « maison » : l'attention a appris l'inversion de l'adjectif et du nom entre les deux langues.
2. Un alignement entre les mots des deux phrases, appris sans qu'on le lui ait jamais montré ; un réseau récurrent sans attention ne donne aucun moyen de voir quelle partie de l'entrée a servi.
3. C'est plausible, mais une carte d'attention montre où le modèle a pris l'information à cette étape, pas toute la raison de sa décision : d'autres couches, et l'état du décodeur, interviennent aussi. Pour conclure, il faudrait par exemple modifier « bleue » et observer si la traduction change.
