# Réviser la rétropropagation et l’attention

Durée : 150 min

## Pour commencer : trois questions de rappel

1. Que vaut le gradient de l'entropie croisée par rapport aux scores, avec une softmax en sortie (semaine 24) ?
2. Quelle est la formule de la self-attention (semaine 30) ?
3. Que fait `loss.backward()` dans PyTorch (semaine 25) ?

## Objectifs du cours

- Revoir, sur une seule page, les formules de la rétropropagation et les **refaire à la main**.
- Rétropropager à travers une **softmax** et une **attention**, avec la même méthode.
- Relier chaque idée du bloc (initialisation, normalisation, résiduelles, convolution, attention) au **gradient** qu'elle protège.
- Vérifier un calcul à la main avec autograd.

## Pourquoi c'est utile en IA

La rétropropagation et l'attention sont les deux idées que l'on vous demandera d'expliquer dans un entretien, un examen ou une soutenance : la première dit **comment** un réseau apprend, la seconde **ce qui** rend les Transformers si efficaces. Savoir les dérouler à la main, c'est aussi savoir déboguer un entraînement qui ne converge pas.

## Fiche 1 : la rétropropagation

On note $\delta_Z = \partial L / \partial Z$ : il a la **même forme** que $Z$. Trois règles suffisent (semaine 24) :

| Opération                      | Propagation avant         | Rétropropagation                                                                                     |
| ------------------------------ | ------------------------- | ---------------------------------------------------------------------------------------------------- |
| Couche linéaire                | $Z = HW + b$              | $\delta_W = H^\top\delta_Z$, $\delta_b = \sum_{\text{lignes}}\delta_Z$, $\delta_H = \delta_Z W^\top$ |
| Activation élément par élément | $H = f(Z)$                | $\delta_Z = \delta_H \odot f'(Z)$                                                                    |
| Softmax et entropie croisée    | $P = \mathrm{softmax}(Z)$ | $\delta_Z = (P - Y)/n$                                                                               |

La méthode : faire la propagation avant en **gardant** les valeurs intermédiaires ; partir de la perte ; appliquer les règles **de la fin vers le début** ; vérifier que chaque gradient a la forme de sa variable. La rétropropagation coûte à peu près autant qu'une propagation avant (semaine 24).

**Ce qui peut mal tourner**, et ce que le bloc a proposé :

| Symptôme                                  | Cause dans les gradients                                        | Remède vu dans le bloc                                           |
| ----------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------- |
| Rien n'apprend dans les premières couches | produit de nombreux facteurs plus petits que 1 (évanouissement) | initialisation He ou Xavier (S26), ReLU (S24), résiduelles (S27) |
| La perte devient `nan`                    | gradients qui explosent                                         | taux plus petit, écrêtage de la norme (S30), normalisation (S26) |
| Des neurones ReLU ne bougent plus         | $f'(Z) = 0$ partout pour eux                                    | initialisation, Leaky ReLU, taux plus petit (S24)                |
| Un réseau récurrent oublie le début       | gradient multiplié à chaque pas (S29)                           | LSTM, GRU, ou attention (S30)                                    |

## Fiche 2 : l'attention

$$\alpha_t = \frac{e^{s_t}}{\sum_u e^{s_u}}, \quad s_t = \frac{q \cdot k_t}{\sqrt{d}}, \quad c = \sum_t \alpha_t v_t \qquad\text{et, en matrices,}\qquad Z = \mathrm{softmax}\!\left(\frac{QK^\top}{\sqrt d}\right)V.$$

| Idée                 | À savoir dire en une phrase                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| Requête, clé, valeur | on compare ce que l'on cherche à des étiquettes, et l'on moyenne les informations                 |
| $\sqrt{d}$           | garde des scores d'écart-type 1, sinon la softmax sature (poids maximal 0,93 pour $d = 256$, S30) |
| Masque causal        | scores du futur à $-\infty$ : leurs poids sont nuls                                               |
| Multi-têtes          | $h$ attentions de dimension $d/h$ ; $4d^2 + 4d$ paramètres quel que soit $h$                      |
| Encodage positionnel | sans lui, la séquence est un ensemble (50,3 % sur une tâche d'ordre, S30)                         |
| Coût                 | $T^2$ scores par tête et par couche                                                               |

## Rétropropager à travers une attention

L'attention n'est qu'une suite d'opérations dérivables : produits scalaires, softmax, moyenne pondérée. On applique donc les mêmes règles. Le seul morceau nouveau est la **softmax seule** (sans entropie croisée) :

$$\frac{\partial \alpha_i}{\partial s_j} = \alpha_i\,(\mathbb{1}[i = j] - \alpha_j).$$

Pour la sortie $c = \sum_t \alpha_t v_t$, la règle de la chaîne donne alors une formule simple :

$$\frac{\partial c}{\partial s_j} = \sum_i v_i\, \alpha_i (\mathbb{1}[i = j] - \alpha_j) = \alpha_j\,(v_j - c).$$

Lecture : augmenter le score d'une position **tire la sortie vers sa valeur**, d'autant plus que cette position a déjà du poids et que sa valeur est loin de la sortie actuelle.

### Un exemple à la main

Deux positions, scores $s = (1 ;\ 0)$, valeurs (des nombres) $v = (4 ;\ 2)$.

1. Poids : $\alpha_1 = e/(e + 1) \approx 0{,}731$, $\alpha_2 \approx 0{,}269$.
2. Sortie : $c \approx 0{,}731 \times 4 + 0{,}269 \times 2 \approx 3{,}46$.
3. Gradients : $\partial c / \partial s_1 = \alpha_1 (v_1 - c) \approx 0{,}731 \times 0{,}54 \approx 0{,}39$ et $\partial c / \partial s_2 = \alpha_2 (v_2 - c) \approx 0{,}269 \times (-1{,}46) \approx -0{,}39$.

Les deux gradients sont opposés et de somme nulle : ajouter la même constante à tous les scores ne change pas la softmax. Si $\alpha_1$ était presque 1 (scores très grands, sans la division par $\sqrt d$), on aurait $c \approx v_1$, et les deux gradients seraient presque nuls : c'est la **saturation** que la division par $\sqrt{d}$ évite.

![À gauche, les deux poids d'attention en fonction de l'écart entre les scores, de −8 à 8 : des courbes en S qui se croisent à 0,5. À droite, le gradient de la sortie par rapport au premier score, avec les valeurs 4 et 2 : il est maximal près d'un écart nul et s'éteint des deux côtés ; deux points marquent les exemples du cours, 0,393 pour l'écart 1 et 0,013 pour l'écart 5.](images/softmax-saturation.svg 'Quand la softmax sature, le gradient des scores s’éteint.')

### Vérifier avec autograd

```python
import torch

s = torch.tensor([1.0, 0.0], requires_grad=True)
v = torch.tensor([4.0, 2.0])
c = (s.softmax(0) * v).sum()
c.backward()
print(round(c.item(), 3), s.grad)      # 3.462 tensor([ 0.3932, -0.3932])
```

> **À vous (1).** Reprenez l'exemple avec les scores $s = (5 ;\ 0)$. Calculez les poids, la sortie et les deux gradients. Que constatez-vous ?

## Un tableau de bord du bloc

Les résultats mesurés dans les cours, à connaître dans leurs grandes lignes (pas au chiffre près) :

| Semaine | Expérience                                               | Résultat                                       |
| ------- | -------------------------------------------------------- | ---------------------------------------------- |
| 27      | CNN contre perceptron multicouche de même taille (MNIST) | deux fois moins d'erreurs                      |
| 28      | transfert MNIST → chiffres 8 × 8, 10 images par chiffre  | 90,0 % contre 85,9 % de zéro                   |
| 29      | prix du mil : naïve, ARIMA, LSTM                         | personne ne bat vraiment la naïve (18,1)       |
| 30      | mémoire : GRU seul contre GRU avec attention (20 paires) | 20,6 % contre 100 %                            |
| 30      | mini-GPT par caractères sur les cours                    | 1,24 nats par caractère contre 2,50 (bigramme) |
| 31      | intentions bancaires en wolof (mini-projet)              | voir le TP de la semaine                       |

Une ligne commune : **une référence simple** à chaque fois, des **graines multiples**, et des conclusions qui disent ce que l'expérience ne montre pas.

> **À vous (2).** Pour chacune des quatre premières lignes, citez la référence à laquelle le modèle est comparé, et dites pourquoi elle est indispensable.

## À retenir

- Trois règles de rétropropagation (couche linéaire, activation, softmax avec entropie croisée), appliquées de la fin vers le début ; les formes doivent correspondre.
- La softmax seule a pour dérivée $\alpha_i(\mathbb{1}[i = j] - \alpha_j)$ ; à travers une attention, $\partial c / \partial s_j = \alpha_j(v_j - c)$.
- Une softmax saturée donne des gradients presque nuls : c'est ce qu'évite la division par $\sqrt d$.
- Initialisation, normalisation, résiduelles, LSTM et attention : chacune protège la circulation du gradient.
- Vérifiez toujours un calcul à la main avec autograd, et un modèle avec une référence simple.

## Réponses

**Questions de rappel.**

1. $(P - Y)/n$, avec $P$ les probabilités et $Y$ les classes en « un parmi $k$ ».
2. $Z = \mathrm{softmax}(QK^\top / \sqrt{d})\,V$.
3. Il calcule, par rétropropagation sur le graphe des opérations, le gradient de la perte par rapport à chaque tenseur créé avec `requires_grad=True`, et l'**ajoute** à son attribut `.grad`.

**À vous (1).** $\alpha_1 = e^5/(e^5 + 1) \approx 0{,}993$, $\alpha_2 \approx 0{,}007$ ; $c \approx 3{,}99$. Gradients : $0{,}993 \times 0{,}013 \approx 0{,}013$ et $0{,}007 \times (-1{,}99) \approx -0{,}013$. Ils sont trente fois plus petits qu'avec $s = (1 ;\ 0)$ : la softmax est presque saturée, et l'apprentissage de ces scores ralentit fortement.

**À vous (2).** CNN : un perceptron multicouche de même taille, pour attribuer le gain à la convolution et pas au nombre de paramètres. Transfert : le même réseau entraîné de zéro, pour mesurer ce qu'apporte la source. Mil : la prévision naïve, qui est la référence minimale de toute prévision ; sans elle, un modèle complexe aurait paru bon. Mémoire : le GRU seul, identique sauf l'attention, pour isoler son effet. Dans chaque cas, la référence sépare l'effet de l'idée étudiée de tout le reste.
