# Normalisation, dropout et weight decay

Durée : 120 min

## Pour commencer : trois questions de rappel

1. Comment reconnaît-on le surapprentissage sur des courbes d'apprentissage (semaine 15) ?
2. Que fait la pénalité Ridge sur les coefficients d'une régression, et pourquoi réduit-elle la variance (semaine 16) ?
3. Pourquoi une forêt aléatoire, qui moyenne de nombreux arbres, généralise-t-elle mieux qu'un arbre seul (semaine 19) ?

## Objectifs du cours

- Comprendre la **normalisation par lots** (_batch normalization_) et la **normalisation de couche** (_layer normalization_), et ce qu'elles changent à l'entraînement.
- Utiliser le **dropout** et savoir pourquoi il se comporte différemment à l'entraînement et en évaluation.
- Appliquer une **pénalité des poids** (_weight decay_) et comprendre la différence entre Adam et AdamW.
- Mesurer ce que ces techniques apportent réellement, et les comparer à la solution la plus efficace : plus de données.

## Pourquoi c'est utile en IA

Presque tous les réseaux modernes contiennent une couche de normalisation : la normalisation par lots dans les réseaux convolutifs, la normalisation de couche dans les Transformers. Le dropout et la pénalité des poids sont les régularisations les plus courantes des réseaux de neurones, présentes dans les réglages par défaut de nombreux modèles. Savoir ce qu'elles font, et ce qu'elles ne font pas, évite de les empiler au hasard.

## La normalisation par lots

Une couche de **normalisation par lots** (Ioffe et Szegedy, 2015), placée après une couche linéaire, normalise chaque neurone sur le lot en cours :

$$\hat{z} = \frac{z - \mu_{\text{lot}}}{\sqrt{\sigma^2_{\text{lot}} + \varepsilon}}, \qquad \text{sortie} = \gamma\,\hat{z} + \beta,$$

où $\mu_{\text{lot}}$ et $\sigma^2_{\text{lot}}$ sont la moyenne et la variance du neurone sur les exemples du lot, et $\gamma$, $\beta$ deux paramètres appris (pour que le réseau puisse retrouver n'importe quelle échelle s'il en a besoin).

Son effet principal est sur l'**optimisation** : les activations restent à une échelle raisonnable à chaque couche, quelle que soit l'initialisation. On le voit sur le réseau de 10 couches du cours 1 : avec l'initialisation par défaut de PyTorch, il restait à 10,2 % après 20 époques ; avec une normalisation par lots après chaque couche linéaire, **sans rien changer d'autre**, il atteint 68,7 % après une époque et 96,3 % après 20.

Trois précautions :

- **en évaluation**, il n'y a pas de « lot » significatif (on peut prédire un seul exemple) : la couche utilise alors des moyennes **mobiles** de $\mu$ et $\sigma^2$, accumulées pendant l'entraînement. D'où l'importance de `modele.eval()` (semaine 25) : sans lui, les prédictions dépendent des autres exemples du lot ;
- elle fonctionne mal avec de **très petits lots** (2 ou 4 exemples), dont la moyenne est trop bruitée ;
- la **normalisation de couche** (`nn.LayerNorm`) normalise sur les neurones d'un même exemple au lieu des exemples d'un lot : elle ne dépend pas du lot, se comporte pareil à l'entraînement et en évaluation, et c'est celle des Transformers.

## Le dropout

Le **dropout** (Srivastava et al., 2014) éteint au hasard, à chaque pas d'entraînement, une proportion $p$ des neurones d'une couche (on met leur sortie à 0), et multiplie les autres par $1/(1 - p)$ pour garder la même moyenne. En évaluation, il ne fait rien.

L'intuition : aucun neurone ne peut compter sur la présence d'un autre, ce qui empêche des combinaisons trop spécialisées de se former. On peut aussi voir l'entraînement avec dropout comme celui d'un très grand nombre de sous-réseaux qui partagent leurs poids, et l'évaluation comme une moyenne de ces sous-réseaux, un peu comme le bagging (semaine 19).

```python
from torch import nn

modele = nn.Sequential(
    nn.Linear(64, 256), nn.ReLU(), nn.Dropout(0.5),
    nn.Linear(256, 256), nn.ReLU(), nn.Dropout(0.5),
    nn.Linear(256, 10),
)
```

Valeurs courantes : $p = 0{,}5$ pour de grandes couches denses, $0{,}1$ à $0{,}2$ dans les Transformers. Le dropout rend l'entraînement plus bruité : la perte d'entraînement baisse moins vite, et il faut souvent plus d'époques.

> **À vous (1).** Une couche produit $(2 ;\ 4 ;\ 6 ;\ 8)$ et le dropout ($p = 0{,}5$) éteint les neurones 2 et 3. Quelle est la sortie à l'entraînement ? Et en évaluation ?

## La pénalité des poids

La **pénalité des poids** (_weight decay_) rétrécit les poids vers zéro à chaque pas, comme la pénalité Ridge de la semaine 16 : avec une descente de gradient simple, ajouter $\frac{\lambda}{2}\|w\|^2$ à la perte revient à faire $w \leftarrow (1 - \eta\lambda)\,w - \eta\nabla L$.

Avec Adam, ce n'est plus équivalent : Adam divise chaque gradient par sa propre échelle, ce qui affaiblit la pénalité justement pour les poids aux gradients les plus grands. **AdamW** (Loshchilov et Hutter, 2019) corrige cela en appliquant le rétrécissement **séparément** du gradient. C'est pourquoi on écrit `torch.optim.AdamW(params, lr=1e-3, weight_decay=0.01)` plutôt qu'`Adam(..., weight_decay=...)`.

On n'applique en général pas la pénalité aux biais ni aux paramètres $\gamma$, $\beta$ des normalisations ; les bibliothèques de Transformers les excluent par défaut.

## Une expérience honnête

Pour voir ces techniques à l'œuvre, il faut un cas de surapprentissage net. On ne garde que **200 images** d'entraînement (une vingtaine par chiffre), avec un réseau bien trop grand pour elles : $64 \to 256 \to 256 \to 10$ (environ 85 000 paramètres), entraîné 300 époques avec Adam ($\eta = 10^{-3}$). On mesure l'exactitude sur les 540 images de test, sur **5 graines** :

| Régularisation                                 | Exactitude de test (moyenne ± écart-type) | Perte de test (moyenne) |
| ---------------------------------------------- | ----------------------------------------- | ----------------------- |
| Aucune                                         | 93,2 % ± 0,4                              | 0,322                   |
| Dropout 0,5                                    | 93,6 % ± 0,9                              | 0,322                   |
| Weight decay 0,1 (AdamW)                       | 93,4 % ± 0,7                              | 0,299                   |
| Weight decay 1 (AdamW)                         | 93,0 % ± 0,7                              | —                       |
| Normalisation par lots                         | 92,7 % ± 0,6                              | 0,292                   |
| Dropout 0,5 + weight decay 0,1                 | 93,8 % ± 1,1                              | 0,278                   |
| **Aucune, mais les 1 257 images** (50 époques) | **98,3 % ± 0,4**                          | —                       |

![Deux graphiques au fil de 300 époques, graine 0, entraînement sur 200 images. À gauche, la perte d'entraînement, sur une échelle logarithmique : elle descend sous 0,001 pour toutes les variantes, plus lentement avec le dropout. À droite, la perte de test : pour toutes les variantes, elle atteint son minimum, vers 0,21 à 0,23, avant l'époque 100, puis remonte lentement jusqu'à 0,28 à 0,32 ; les courbes restent proches les unes des autres.](images/regularisation.svg 'Sur 200 images, toutes les variantes surapprennent ; les régularisations changent peu la perte de test.')

Ce tableau mérite d'être lu attentivement :

- **les régularisations aident peu ici** : au mieux $+0{,}6$ point en moyenne (dropout et pénalité ensemble), un écart du même ordre que la variation d'une graine à l'autre. Elles améliorent plus nettement la **perte** de test, c'est-à-dire la confiance des prédictions, que l'exactitude ;
- **la normalisation par lots n'est pas d'abord une régularisation** : son grand effet est d'aider l'optimisation des réseaux profonds (cours 1, ci-dessus) ;
- **plus de données bat toutes les régularisations** : avec 6 fois plus d'images, le même réseau sans régularisation gagne 5 points. Quand c'est possible, collecter ou augmenter les données (semaine 27) passe avant le réglage du dropout ;
- l'**arrêt précoce** reste la régularisation la plus simple : sans rien d'autre, la perte de test est minimale vers l'époque 27 (0,233) ; s'arrêter là coûte moins cher que 300 époques.

> **À vous (2).** Pourquoi la perte de test peut-elle baisser alors que l'exactitude de test ne change pas ?

## Où les placer ?

Un ordre courant dans un bloc dense : `Linear` → `BatchNorm1d` → `ReLU` → `Dropout`. Dans un réseau convolutif : convolution → normalisation par lots → ReLU, et le dropout surtout avant les couches denses finales. Dans un Transformer : normalisation de couche, dropout après l'attention et après la couche dense. Retenez surtout qu'il faut **mesurer** : une régularisation qui n'améliore pas la validation se retire.

## À retenir

- La normalisation par lots normalise chaque neurone sur le lot ; son effet principal est de faciliter l'optimisation : elle fait apprendre un réseau de 10 couches mal initialisé. En évaluation, elle utilise des moyennes mobiles : `modele.eval()` est indispensable.
- La normalisation de couche normalise sur les neurones d'un exemple ; c'est celle des Transformers.
- Le dropout éteint des neurones au hasard à l'entraînement seulement ; il agit comme une moyenne de sous-réseaux.
- La pénalité des poids rétrécit les poids ; avec Adam, utilisez AdamW.
- Sur un petit jeu, ces régularisations gagnent peu ; plus de données et l'arrêt précoce gagnent souvent davantage. Mesurez sur plusieurs graines.

## Réponses

**Questions de rappel.**

1. La perte d'entraînement continue de baisser alors que la perte de validation remonte : l'écart entre les deux se creuse.
2. Elle ajoute $\lambda\sum\beta_j^2$ à la perte, ce qui rétrécit les coefficients vers 0 : le modèle dépend moins des particularités de l'échantillon, au prix d'un peu de biais.
3. Chaque arbre a une variance forte ; leur moyenne la réduit, d'autant plus que les arbres sont peu corrélés.

**À vous (1).** À l'entraînement : les neurones éteints valent 0, les autres sont multipliés par $1/(1 - 0{,}5) = 2$ : $(4 ;\ 0 ;\ 0 ;\ 16)$. En évaluation : $(2 ;\ 4 ;\ 6 ;\ 8)$, sans changement.

**À vous (2).** L'exactitude ne regarde que la classe la plus probable ; la perte regarde aussi la probabilité donnée à la bonne classe. Un modèle peut garder les mêmes réponses tout en devenant moins sûr de ses erreurs, et plus sûr de ses bonnes réponses : sa perte baisse, son exactitude ne bouge pas. Une perte plus basse signale des probabilités plus fiables, utiles quand on s'en sert pour décider (semaine 17).
