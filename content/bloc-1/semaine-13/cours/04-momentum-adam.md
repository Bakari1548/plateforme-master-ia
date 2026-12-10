# Momentum et Adam

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Pourquoi la descente de gradient zigzague-t-elle dans une vallée allongée (cours 2) ?
2. Qu'est-ce que le conditionnement d'une fonction quadratique (cours 2) ?
3. Comment le bruit du gradient d'un mini-lot varie-t-il avec la taille du lot (cours 3) ?

## Objectifs du cours

- Comprendre le **momentum** : accumuler les gradients passés pour lisser la trajectoire et accélérer.
- Comprendre l'idée d'un **taux adaptatif par paramètre** (RMSProp).
- Connaître l'algorithme **Adam**, ses réglages par défaut et sa correction de biais.
- Choisir un optimiseur en pratique.

## Pourquoi c'est utile en IA

La descente de gradient simple est rarement utilisée seule pour entraîner un réseau de neurones. Les optimiseurs modernes, comme **Adam**, la remplacent presque partout : c'est le choix par défaut dans PyTorch, Keras et la plupart des articles de recherche, y compris pour les grands modèles de langage (sous la variante AdamW). Ils corrigent les deux défauts vus aux cours 2 et 3 : le zigzag dans les vallées allongées et le bruit des mini-lots. Comprendre leurs deux ou trois lignes de formules vous permettra de régler leurs hyperparamètres en connaissance de cause.

## Le problème : avancer dans une vallée allongée

Reprenons une vallée allongée, $f(x, y) = x^2 + 50y^2$, de conditionnement 50. Les courbures valent 2 et 100 : le pas doit rester sous $\dfrac{2}{100} = 0{,}02$. Avec le meilleur pas possible, $\eta = 0{,}019$, la descente de gradient a besoin de **238** étapes pour passer de $(10, 1)$ à $f < 10^{-6}$. Elle rebondit d'un bord à l'autre dans la direction $y$, et avance à petits pas dans la direction $x$.

On voudrait **amortir** les oscillations en $y$, qui changent de signe à chaque étape, et **accumuler** la progression en $x$, toujours dans le même sens.

## Le momentum : une bille qui roule

Imaginez une bille lâchée dans la vallée. Elle ne suit pas la pente instant par instant : elle a de l'**élan**. Dans la direction où la pente est constante, elle accélère ; dans celle où la pente change de sens, les poussées successives se compensent.

Le **momentum** traduit cette idée. On garde une « vitesse » $v$, moyenne des gradients récents :

$$
v_{t+1} = \beta\, v_t + \nabla f(w_t), \qquad w_{t+1} = w_t - \eta\, v_{t+1}
$$

avec $\beta$ entre 0 et 1, le plus souvent $\beta = 0{,}9$.

- Si le gradient garde la même direction, $v$ s'accumule jusqu'à environ $\dfrac{1}{1 - \beta} = 10$ fois le gradient : on avance 10 fois plus vite.
- Si le gradient change de signe à chaque étape, les termes successifs se compensent : les oscillations sont amorties.

Sur la vallée $x^2 + 50y^2$, avec $\beta = 0{,}9$ et $\eta = 0{,}01$, le momentum atteint la cible en **153** étapes au lieu de 238. Il est aussi robuste : il fait entre 150 et 165 étapes pour tout $\eta$ entre 0,005 et 0,03.

![Lignes de niveau elliptiques très allongées de x² + 50y², avec les 60 premières étapes de deux méthodes parties de (10, 1). La descente de gradient simple zigzague verticalement d'un bord à l'autre de la vallée, avec des rebonds de moins en moins amples, et n'a parcouru que neuf dixièmes du chemin horizontal. Le momentum fait de grands mouvements au début, dépasse le centre puis revient, et tourne déjà tout près du centre.](images/momentum.svg 'Dans une vallée allongée, la descente simple avance lentement en zigzaguant ; le momentum prend de l’élan, dépasse un peu le but, mais l’atteint bien plus tôt.')

> **À vous (1).** Avec $\beta = 0{,}9$ et un gradient constant égal à 1, calculez $v_1$, $v_2$, $v_3$ (avec $v_0 = 0$). Vers quelle valeur $v_t$ tend-il ?

## Un pas adapté à chaque paramètre

Le zigzag vient d'un pas unique pour toutes les directions, alors que la courbure y est très différente. Une autre idée consiste à donner à chaque paramètre **son propre pas**, plus petit là où les gradients sont grands.

**RMSProp** garde une moyenne glissante des **carrés** des gradients, paramètre par paramètre :

$$
s_{t+1} = \beta_2\, s_t + (1 - \beta_2)\, g_t^2, \qquad w_{t+1} = w_t - \eta\, \frac{g_t}{\sqrt{s_{t+1}} + \varepsilon}
$$

(toutes les opérations se font composante par composante, et $\varepsilon \approx 10^{-8}$ évite de diviser par 0). Diviser par $\sqrt{s}$, l'ordre de grandeur des gradients récents, **normalise** le pas : un paramètre aux gradients énormes et un paramètre aux gradients minuscules avancent à la même vitesse. C'est une sorte de standardisation automatique.

## Adam : momentum et pas adaptatif

**Adam** (pour _adaptive moment estimation_, 2014) combine les deux idées. Pour chaque paramètre, avec le gradient $g_t$ :

1. moyenne glissante des gradients (le momentum) : $m_t = \beta_1 m_{t-1} + (1 - \beta_1)\, g_t$ ;
2. moyenne glissante des carrés (RMSProp) : $s_t = \beta_2 s_{t-1} + (1 - \beta_2)\, g_t^2$ ;
3. **correction de biais** : $\hat{m}_t = \dfrac{m_t}{1 - \beta_1^t}$ et $\hat{s}_t = \dfrac{s_t}{1 - \beta_2^t}$ ;
4. mise à jour : $w_t = w_{t-1} - \eta\, \dfrac{\hat{m}_t}{\sqrt{\hat{s}_t} + \varepsilon}$.

Les réglages par défaut, qui marchent très souvent : $\eta = 0{,}001$, $\beta_1 = 0{,}9$, $\beta_2 = 0{,}999$, $\varepsilon = 10^{-8}$.

**Pourquoi la correction de biais ?** Les moyennes $m$ et $s$ partent de 0. Aux premières étapes, elles sont donc beaucoup trop petites : après une étape, $m_1 = 0{,}1\, g_1$ au lieu de $g_1$. Diviser par $1 - \beta_1^t$ (ici $1 - 0{,}9 = 0{,}1$) corrige exactement ce retard. L'effet disparaît après quelques dizaines d'étapes.

**Une propriété utile.** Le rapport $\dfrac{\hat{m}}{\sqrt{\hat{s}}}$ est de l'ordre de 1 quand les gradients sont réguliers : chaque paramètre bouge d'environ $\eta$ par étape, quelle que soit l'échelle de son gradient. Le taux d'apprentissage d'Adam s'interprète donc directement comme une **taille de pas** dans l'espace des paramètres.

Sur notre vallée, Adam atteint la cible en 152 étapes avec $\eta = 0{,}5$, et en 310 avec $\eta = 0{,}1$. Avec $\eta = 0{,}01$, il lui en faut 3 122 : partir de $(10, 1)$ à des pas de 0,01 prend du temps. Le bon taux dépend de l'échelle du problème : le défaut $0{,}001$ convient aux réseaux de neurones, dont les poids sont petits.

> **À vous (2).** À la première étape d'Adam, que vaut $\dfrac{\hat{m}_1}{\sqrt{\hat{s}_1}}$ (en négligeant $\varepsilon$) ? De combien bouge chaque paramètre ?

## Quel optimiseur choisir ?

- **Adam** (ou **AdamW**, qui applique la pénalité ridge de façon séparée et mieux réglée) : le choix par défaut pour les réseaux de neurones. Il demande peu de réglages et converge vite.
- **SGD avec momentum** : souvent utilisé en vision par ordinateur ; bien réglé, avec un calendrier de taux, il généralise parfois un peu mieux qu'Adam.
- Dans tous les cas, on règle d'abord le **taux d'apprentissage**, et l'on garde un calendrier de décroissance (cours 3).

Pour les modèles convexes de taille modeste (régression linéaire ou logistique), scikit-learn utilise des méthodes plus sophistiquées encore (comme L-BFGS, qui estime la courbure), car tout le jeu de données tient en mémoire.

## En Python

```python
import numpy as np

grad = lambda p: np.array([2 * p[0], 100 * p[1]])    # f = x² + 50y²
f = lambda p: p[0] ** 2 + 50 * p[1] ** 2

def optimiser(methode, eta, b1=0.9, b2=0.999):
    p, v, m, s = np.array([10.0, 1.0]), np.zeros(2), np.zeros(2), np.zeros(2)
    for t in range(1, 10_001):
        g = grad(p)
        if methode == "descente":
            p = p - eta * g
        elif methode == "momentum":
            v = b1 * v + g
            p = p - eta * v
        else:                                          # Adam
            m = b1 * m + (1 - b1) * g
            s = b2 * s + (1 - b2) * g ** 2
            m_hat, s_hat = m / (1 - b1 ** t), s / (1 - b2 ** t)
            p = p - eta * m_hat / (np.sqrt(s_hat) + 1e-8)
        if f(p) < 1e-6:
            return t
    return None

print(optimiser("descente", 0.019))    # 238
print(optimiser("momentum", 0.01))     # 153
print(optimiser("adam", 0.5))          # 152
```

Dans PyTorch, ces optimiseurs s'écrivent en une ligne : `torch.optim.SGD(modele.parameters(), lr=0.01, momentum=0.9)` ou `torch.optim.Adam(modele.parameters(), lr=1e-3)`.

## À retenir

- Le momentum accumule les gradients passés ($v \leftarrow \beta v + g$) : il amortit les oscillations et accélère dans les directions constantes.
- RMSProp divise chaque composante du gradient par la racine de la moyenne de ses carrés : un pas adapté à chaque paramètre.
- Adam combine les deux, avec une correction de biais au démarrage ; défauts : $\eta = 0{,}001$, $\beta_1 = 0{,}9$, $\beta_2 = 0{,}999$.
- Avec Adam, chaque paramètre bouge d'environ $\eta$ par étape, quelle que soit l'échelle de son gradient.
- Adam (ou AdamW) est l'optimiseur par défaut des réseaux de neurones ; on règle d'abord son taux d'apprentissage.

## Réponses

**Questions de rappel.**

1. Le pas, limité par la direction la plus pointue, est trop grand pour elle (on rebondit) et trop petit pour la direction plate (on avance lentement).
2. Le rapport entre la plus grande et la plus petite courbure (valeurs propres de la hessienne).
3. Il diminue comme $\dfrac{1}{\sqrt{B}}$.

**À vous (1).** $v_1 = 1$, $v_2 = 1{,}9$, $v_3 = 2{,}71$ ; $v_t$ tend vers $\dfrac{1}{1 - 0{,}9} = 10$.

**À vous (2).** $\hat{m}_1 = g_1$ et $\hat{s}_1 = g_1^2$, donc $\dfrac{\hat{m}_1}{\sqrt{\hat{s}_1}} = \pm 1$ : chaque paramètre bouge d'exactement $\eta$, dans le sens opposé à son gradient, quelle que soit la taille de celui-ci.
