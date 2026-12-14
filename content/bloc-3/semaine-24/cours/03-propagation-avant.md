# La propagation avant

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Si $A$ est une matrice $n \times d$ et $B$ une matrice $d \times m$, quelle est la taille de $AB$ (semaine 4) ?
2. Que vaut la variance de $aX$ quand $X$ a une variance $\sigma^2$ (semaine 9) ?
3. Que vaut ReLU de $(-1 ;\ 0{,}5 ;\ 2)$ ?

## Objectifs du cours

- Calculer à la main la **propagation avant** d'un petit réseau, de l'entrée à la perte.
- Écrire la propagation avant sous forme **matricielle**, pour un lot d'exemples, et suivre les **dimensions** de chaque tableau.
- Comprendre pourquoi l'**initialisation** des poids compte, et connaître les initialisations de He et de Xavier.
- Coder la propagation avant en NumPy et vérifier la perte initiale.

## Pourquoi c'est utile en IA

La propagation avant, c'est ce que fait un réseau chaque fois qu'il prédit, du classement d'une photo à la génération d'un mot par un modèle de langage. Savoir suivre les dimensions des tableaux couche après couche est la compétence la plus utile pour déboguer un réseau : la plupart des erreurs de code en apprentissage profond sont des erreurs de forme. Et une mauvaise initialisation suffit à empêcher un réseau d'apprendre.

## Un calcul à la main

Prenons un réseau à 2 entrées, 2 neurones cachés ReLU et 3 sorties softmax. On range les poids dans des matrices de forme (entrées, sorties), comme dans le code :

$$W_1 = \begin{pmatrix} 1 & -1 \\ 0{,}5 & 1 \end{pmatrix}, \quad b_1 = (0 ;\ -1), \qquad W_2 = \begin{pmatrix} 1 & 0 & -1 \\ 0 & 1 & 1 \end{pmatrix}, \quad b_2 = (0 ;\ 0 ;\ 0{,}5).$$

Pour l'entrée $x = (1 ;\ 2)$ de classe 0 :

1. **Couche cachée, partie linéaire** : $z_1 = xW_1 + b_1 = (1 \times 1 + 2 \times 0{,}5 ;\ 1 \times (-1) + 2 \times 1) + (0 ;\ -1) = (2 ;\ 0)$.
2. **Activation** : $h = \text{ReLU}(z_1) = (2 ;\ 0)$.
3. **Couche de sortie** : $z_2 = hW_2 + b_2 = (2 ;\ 0 ;\ -2) + (0 ;\ 0 ;\ 0{,}5) = (2 ;\ 0 ;\ -1{,}5)$.
4. **Softmax** : $e^{2} \approx 7{,}389$, $e^{0} = 1$, $e^{-1{,}5} \approx 0{,}223$, de somme $8{,}612$ ; d'où $p \approx (0{,}858 ;\ 0{,}116 ;\ 0{,}026)$.
5. **Perte** : $L = -\log 0{,}858 \approx 0{,}153$.

Le réseau donne 86 % à la bonne classe : la perte est faible. Le second neurone caché est « éteint » pour cet exemple ($z = 0$) : il ne contribue pas à la sortie, et, on le verra au cours 4, ses poids d'entrée ne recevront aucun gradient de cet exemple.

> **À vous (1).** Refaites le calcul pour $x = (0 ;\ 1)$, de classe 2. Le réseau a-t-il raison ?

## La forme matricielle, pour un lot

On ne traite jamais les exemples un par un : on les empile en un **lot** (_batch_) de $n$ lignes, et une seule multiplication de matrices traite tout le lot. Pour notre réseau des chiffres ($64 \to 32 \to 10$) et un lot de $n = 32$ images :

| Étape                    | Calcul                                     | Forme               |
| ------------------------ | ------------------------------------------ | ------------------- |
| Entrée                   | $X$                                        | $(32, 64)$          |
| Poids et biais cachés    | $W_1$, $b_1$                               | $(64, 32)$, $(32,)$ |
| Partie linéaire cachée   | $Z_1 = XW_1 + b_1$                         | $(32, 32)$          |
| Activation               | $H = \text{ReLU}(Z_1)$                     | $(32, 32)$          |
| Poids et biais de sortie | $W_2$, $b_2$                               | $(32, 10)$, $(10,)$ |
| Logits                   | $Z_2 = HW_2 + b_2$                         | $(32, 10)$          |
| Probabilités             | $P = \text{softmax}(Z_2)$, ligne par ligne | $(32, 10)$          |
| Perte                    | moyenne des $-\log P_{i, y_i}$             | un nombre           |

Deux détails de NumPy :

- l'addition du biais $b_1$, de forme $(32,)$, à une matrice $(32, 32)$ utilise le **broadcasting** : le même biais est ajouté à chaque ligne ;
- la softmax se calcule **ligne par ligne** (`axis=1`) : chaque exemple a sa propre loi sur les 10 classes.

Une règle de débogage : avant d'exécuter, écrivez la forme attendue de chaque tableau, puis vérifiez-la avec `.shape`. Une multiplication de formes $(32, 64)$ et $(32, 32)$ échoue avec un message clair ; une erreur d'**axe** dans la softmax, elle, ne produit aucune erreur, seulement un modèle qui n'apprend pas.

![Schéma du réseau des chiffres de gauche à droite : une image de 8 sur 8 pixels aplatie en 64 entrées, une couche de 32 neurones ReLU, une couche de 10 sorties softmax, puis la perte. Sous chaque flèche, la forme du tableau pour un lot de 32 images : (32, 64), (32, 32), (32, 10), puis un nombre.](images/propagation-avant.svg 'La propagation avant d’un lot de 32 images, avec la forme de chaque tableau.')

> **À vous (2).** Pour un lot de 100 images et un réseau $64 \to 128 \to 64 \to 10$, donnez la forme de chaque matrice de poids et de chaque sortie de couche.

## L'initialisation des poids

Avant d'entraîner, il faut donner une valeur aux poids. Trois idées fausses :

- **tous à zéro** : tous les neurones cachés calculent la même chose et reçoivent le même gradient ; ils restent identiques pour toujours. Il faut **briser la symétrie** avec des valeurs aléatoires ;
- **très petits** : le signal rétrécit à chaque couche ;
- **trop grands** : il explose.

On le voit en propageant 1 000 vecteurs aléatoires dans 10 couches ReLU de 256 neurones. L'écart-type des activations à la sortie vaut :

| Écart-type des poids                | Écart-type à la sortie |
| ----------------------------------- | ---------------------- |
| 0,01                                | $3 \times 10^{-10}$    |
| $\sqrt{2/256} \approx 0{,}088$ (He) | 0,77                   |
| 1                                   | $3 \times 10^{10}$     |

L'explication tient en une ligne de la semaine 9 : la variance d'une somme de $d$ termes indépendants $w_jx_j$ vaut $d\,\text{Var}(w)\,\text{Var}(x)$. Pour qu'elle ne change pas d'une couche à l'autre, il faut $\text{Var}(w) \approx 1/d$. ReLU annule la moitié des valeurs, d'où un facteur 2 :

- **initialisation de He** (ou de Kaiming), pour ReLU : $w \sim \mathcal{N}(0,\ 2/d)$ ;
- **initialisation de Xavier** (ou de Glorot), pour tanh et la sigmoïde : $w \sim \mathcal{N}(0,\ 1/d)$, ou une variante qui moyenne entrées et sorties.

Ici $d$ est le nombre d'entrées de la couche (_fan-in_). Les biais commencent à zéro.

## En Python

```python
import numpy as np

def initialiser(n_entrees, n_caches, n_sorties, graine=0):
    rng = np.random.default_rng(graine)
    return {
        "W1": rng.normal(0, np.sqrt(2 / n_entrees), (n_entrees, n_caches)),   # He, pour ReLU
        "b1": np.zeros(n_caches),
        "W2": rng.normal(0, np.sqrt(1 / n_caches), (n_caches, n_sorties)),    # Xavier, avant la softmax
        "b2": np.zeros(n_sorties),
    }

def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)

def propagation_avant(params, X):
    Z1 = X @ params["W1"] + params["b1"]            # (n, 32)
    H = np.maximum(Z1, 0)                           # (n, 32)
    Z2 = H @ params["W2"] + params["b2"]            # (n, 10)
    P = softmax(Z2)                                 # (n, 10)
    cache = (X, Z1, H)                              # gardé pour la rétropropagation
    return P, cache

def perte(P, y):
    return -np.log(P[np.arange(len(y)), y]).mean()

# X_train, y_train : comme au cours 1
params = initialiser(64, 32, 10)
P, cache = propagation_avant(params, X_train)
print(P.shape, round(perte(P, y_train), 3))         # (1257, 10) 2.298
print(round(np.log(10), 3))                         # 2.303
```

La perte initiale, 2,298, est proche de $\log 10$ : le réseau non entraîné hésite entre les dix classes, comme prévu. La fonction renvoie aussi un **cache** : les valeurs intermédiaires dont la rétropropagation aura besoin.

## À retenir

- La propagation avant enchaîne, couche après couche, une multiplication par les poids, l'ajout du biais et l'activation, jusqu'à la perte.
- Pour un lot de $n$ exemples, chaque couche est une seule multiplication de matrices ; suivez la forme de chaque tableau.
- La softmax se calcule ligne par ligne ; une erreur d'axe ne déclenche pas d'erreur, mais empêche l'apprentissage.
- Les poids doivent être aléatoires (briser la symétrie) et de bonne échelle : He pour ReLU ($\text{Var} = 2/d$), Xavier pour tanh ($\text{Var} = 1/d$).
- On garde en mémoire les valeurs intermédiaires : la rétropropagation en a besoin.

## Réponses

**Questions de rappel.**

1. $n \times m$.
2. $a^2\sigma^2$.
3. $(0 ;\ 0{,}5 ;\ 2)$.

**À vous (1).** $z_1 = (0{,}5 ;\ 1) + (0 ;\ -1) = (0{,}5 ;\ 0)$, $h = (0{,}5 ;\ 0)$. $z_2 = (0{,}5 ;\ 0 ;\ -0{,}5) + (0 ;\ 0 ;\ 0{,}5) = (0{,}5 ;\ 0 ;\ 0)$. Softmax : $e^{0{,}5} \approx 1{,}649$, de somme $3{,}649$ ; $p \approx (0{,}452 ;\ 0{,}274 ;\ 0{,}274)$. Le réseau prédit la classe 0 : il se trompe. La perte vaut $-\log 0{,}274 \approx 1{,}29$.

**À vous (2).** $W_1$ : $(64, 128)$, sortie $(100, 128)$ ; $W_2$ : $(128, 64)$, sortie $(100, 64)$ ; $W_3$ : $(64, 10)$, sortie $(100, 10)$. Les biais ont pour forme $(128,)$, $(64,)$ et $(10,)$.
