# Fonctions d’activation et de perte

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Que vaut la dérivée de la sigmoïde, $\sigma'(z)$, exprimée avec $\sigma(z)$ (semaine 8) ?
2. Qu'est-ce que l'entropie croisée entre une loi $p$ et une loi $q$ (semaine 14) ?
3. Que produit la fonction softmax, et pourquoi l'utilise-t-on pour plusieurs classes (semaine 17) ?

## Objectifs du cours

- Connaître les principales **fonctions d'activation** (sigmoïde, tanh, ReLU et ses variantes), leurs dérivées et leurs défauts.
- Comprendre le problème de l'**évanouissement du gradient** et pourquoi ReLU l'atténue.
- Associer à chaque tâche sa **couche de sortie** et sa **fonction de perte**.
- Comprendre pourquoi l'**entropie croisée** l'emporte sur l'erreur quadratique pour la classification.

## Pourquoi c'est utile en IA

Le choix de l'activation et de la perte décide si un réseau apprend vite, lentement, ou pas du tout. Le passage de la sigmoïde à ReLU, vers 2010, est l'une des raisons pour lesquelles on a pu entraîner des réseaux profonds. Et une perte mal choisie peut ralentir l'apprentissage, ou optimiser autre chose que ce qu'on veut. Ces choix reviendront dans chaque architecture du bloc.

## Les fonctions d'activation

| Nom        | Formule                                | Valeurs                      | Dérivée                                        |
| ---------- | -------------------------------------- | ---------------------------- | ---------------------------------------------- |
| Sigmoïde   | $\sigma(z) = \dfrac{1}{1 + e^{-z}}$    | $]0, 1[$                     | $\sigma(z)\,(1 - \sigma(z))$, au plus $0{,}25$ |
| Tanh       | $\tanh(z)$                             | $]-1, 1[$                    | $1 - \tanh^2(z)$, au plus $1$                  |
| ReLU       | $\max(0, z)$                           | $[0, +\infty[$               | $1$ si $z > 0$, $0$ sinon                      |
| Leaky ReLU | $\max(\alpha z, z)$, $\alpha = 0{,}01$ | $\mathbb{R}$                 | $1$ si $z > 0$, $\alpha$ sinon                 |
| GELU       | $z\,\Phi(z)$                           | environ $[-0{,}17, +\infty[$ | lisse, proche de ReLU                          |

Ici $\Phi$ est la fonction de répartition de la loi normale centrée réduite (semaine 10). GELU est l'activation des Transformers, que vous verrez plus loin dans le bloc.

![Trois graphiques côte à côte. À gauche, les courbes de la sigmoïde, de tanh et de ReLU entre −4 et 4. Au milieu, leurs dérivées : celle de la sigmoïde ne dépasse pas 0,25, celle de tanh atteint 1 en 0, celle de ReLU vaut 0 puis 1. À droite, l'exactitude de test d'un même réseau sur les chiffres manuscrits au fil de 30 époques, pour chaque activation : ReLU et tanh dépassent 94 % dès la dixième époque, la sigmoïde reste à 82 %.](images/activations.svg 'Les activations, leurs dérivées, et leur effet sur la vitesse d’apprentissage d’un même réseau.')

## L'évanouissement du gradient

Au cours 4, on verra que le gradient d'une couche se calcule en multipliant les gradients des couches qui la suivent, chacun multiplié par la dérivée de l'activation. Or la dérivée de la sigmoïde vaut au plus $0{,}25$, et presque $0$ quand $|z|$ est grand (le neurone est **saturé**). Après dix couches sigmoïdes, le gradient est multiplié par au plus $0{,}25^{10} \approx 10^{-6}$ : les premières couches n'apprennent presque plus. C'est l'**évanouissement du gradient** (_vanishing gradient_).

ReLU a une dérivée égale à 1 pour toutes les entrées positives : le gradient traverse les couches sans s'atténuer. Ses défauts :

- elle n'est pas dérivable en 0 (on prend 0 ou 1 par convention ; cela ne gêne pas en pratique) ;
- un neurone dont l'entrée est toujours négative a une dérivée toujours nulle : il ne bouge plus, c'est un **neurone mort**. Leaky ReLU et GELU, qui gardent une petite pente à gauche, évitent ce problème.

Sur nos chiffres, le même réseau ($64 \to 32 \to 10$, même initialisation, même taux d'apprentissage 0,1, lots de 32), entraîné 30 époques, donne ces exactitudes de test :

| Activation cachée | Époque 1 | Époque 5 | Époque 10 | Époque 30 |
| ----------------- | -------- | -------- | --------- | --------- |
| ReLU              | 54,1 %   | 91,3 %   | 94,1 %    | 96,9 %    |
| Tanh              | 72,0 %   | 92,8 %   | 95,2 %    | 96,7 %    |
| Sigmoïde          | 25,2 %   | 65,0 %   | 82,2 %    | 93,9 %    |

Avec une seule couche cachée, l'évanouissement est limité ; la sigmoïde finit par apprendre, mais beaucoup plus lentement. Avec dix couches, l'écart serait bien plus grand.

> **À vous (1).** Que vaut la dérivée de la sigmoïde en $z = 0$ ? Et en $z = 5$ ? Commentez.

## La couche de sortie et la perte

La dernière couche et la perte vont ensemble ; elles dépendent de la tâche.

| Tâche                          | Sortie                 | Perte                                   |
| ------------------------------ | ---------------------- | --------------------------------------- |
| Régression                     | linéaire (identité)    | erreur quadratique moyenne              |
| Classification à deux classes  | un neurone sigmoïde    | entropie croisée binaire                |
| Classification à $k$ classes   | $k$ neurones, softmax  | entropie croisée                        |
| Plusieurs étiquettes à la fois | $k$ neurones sigmoïdes | entropie croisée binaire, par étiquette |

Pour $k$ classes, la softmax transforme les scores $z_1, \dots, z_k$ (les _logits_) en probabilités :

$$p_j = \frac{e^{z_j}}{\sum_{l=1}^{k} e^{z_l}},$$

et l'entropie croisée, pour un exemple de classe $y$, vaut $L = -\log p_y$ (semaine 14). On la moyenne sur les exemples.

**Un repère utile.** Au début de l'entraînement, les poids sont petits, les logits proches de 0, et la softmax donne environ $1/k$ à chaque classe. La perte initiale vaut donc environ $\log k$ : pour 10 classes, $\log 10 \approx 2{,}303$. Notre réseau démarre à 2,298. Si votre perte initiale en est très loin, l'initialisation ou le calcul de la perte a un problème.

## Pourquoi l'entropie croisée plutôt que l'erreur quadratique ?

On pourrait classer avec l'erreur quadratique entre les probabilités et le vecteur « un parmi $k$ ». C'est une mauvaise idée, pour deux raisons.

**Le gradient.** Avec la softmax et l'entropie croisée, le gradient de la perte par rapport aux logits est d'une simplicité remarquable :

$$\frac{\partial L}{\partial z_j} = p_j - \mathbf{1}[j = y].$$

Plus le modèle se trompe, plus ce gradient est grand : il apprend vite de ses erreurs. Avec l'erreur quadratique, le gradient passe par la dérivée de la softmax, qui est presque nulle quand le modèle est **très sûr de lui** ; un modèle sûr et faux apprend donc lentement.

**L'interprétation.** L'entropie croisée est la log-vraisemblance négative du modèle (semaine 11) : la minimiser, c'est faire du maximum de vraisemblance.

Sur nos chiffres, avec ReLU et la même initialisation, l'erreur quadratique n'atteint que 60,0 % d'exactitude à la cinquième époque, contre 91,3 % avec l'entropie croisée. Elle rattrape son retard après 30 époques (96,7 %), sur ce problème facile.

> **À vous (2).** Un exemple de classe 2 reçoit les probabilités $p = (0{,}1 ;\ 0{,}2 ;\ 0{,}7)$. Calculez la perte et le gradient par rapport aux trois logits.

## La stabilité numérique

Calculer $e^{z}$ pour $z = 1\,000$ dépasse la capacité des nombres flottants. On utilise deux astuces :

- **soustraire le maximum** des logits avant l'exponentielle : $\text{softmax}(z) = \text{softmax}(z - \max_j z_j)$, ce qui ne change pas le résultat ;
- calculer directement le **logarithme** de la softmax, $\log p_y = z_y - \log\sum_l e^{z_l}$, sans passer par $p_y$, qui peut être arrondi à 0.

C'est pourquoi, en PyTorch, la perte `CrossEntropyLoss` prend les **logits** et non les probabilités (semaine 25).

## En Python

```python
import numpy as np

def relu(z):
    return np.maximum(z, 0)

def sigmoide(z):
    return 1 / (1 + np.exp(-z))

def softmax(z):
    z = z - z.max(axis=1, keepdims=True)          # stabilité numérique
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)

def entropie_croisee(P, y):
    """P : probabilités (n, k) ; y : classes (n,) ; perte moyenne."""
    return -np.log(P[np.arange(len(y)), y]).mean()

z = np.array([[2.0, 1.0, 0.1]])
P = softmax(z)
print(P.round(3))                                 # [[0.659 0.242 0.099]]
print(round(entropie_croisee(P, np.array([0])), 3))  # 0.417
gradient = P.copy()
gradient[0, 0] -= 1                               # p - un parmi k
print(gradient.round(3))                          # [[-0.341  0.242  0.099]]
```

## À retenir

- L'activation donne au réseau sa non-linéarité ; ReLU est le choix par défaut des couches cachées, GELU celui des Transformers.
- La dérivée de la sigmoïde vaut au plus 0,25 : empilée, elle fait s'évanouir le gradient ; ReLU l'atténue, mais peut produire des neurones morts.
- La sortie et la perte vont avec la tâche : identité et erreur quadratique pour une régression, softmax et entropie croisée pour plusieurs classes.
- Avec softmax et entropie croisée, le gradient par rapport aux logits vaut $p - $ (un parmi $k$) : simple, et grand quand le modèle se trompe.
- La perte initiale d'un classifieur à $k$ classes vaut environ $\log k$ : un bon test de bon sens.

## Réponses

**Questions de rappel.**

1. $\sigma'(z) = \sigma(z)\,(1 - \sigma(z))$.
2. $H(p, q) = -\sum_x p(x)\log q(x)$ ; elle vaut l'entropie de $p$ plus la divergence de Kullback-Leibler de $p$ à $q$.
3. Elle transforme un vecteur de scores en probabilités positives de somme 1, en préservant l'ordre des scores ; c'est la généralisation de la sigmoïde à plusieurs classes.

**À vous (1).** En $0$ : $\sigma(0) = 0{,}5$, donc $\sigma'(0) = 0{,}25$, le maximum. En $5$ : $\sigma(5) \approx 0{,}9933$, donc $\sigma'(5) \approx 0{,}0066$. Un neurone saturé transmet presque aucun gradient : il apprend très lentement.

**À vous (2).** $L = -\log 0{,}7 \approx 0{,}357$. Gradient : $(0{,}1 ;\ 0{,}2 ;\ 0{,}7 - 1) = (0{,}1 ;\ 0{,}2 ;\ -0{,}3)$. Il pousse à monter le logit de la bonne classe et à baisser les autres, chacun en proportion de sa probabilité.
