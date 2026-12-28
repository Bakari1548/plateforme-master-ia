# Le compromis biais-variance

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Énoncez la décomposition de l'erreur quadratique moyenne d'un estimateur (semaine 11, cours 1).
2. Si $X$ a pour espérance $\mu$, que vaut $E[(X - \mu)^2]$ (semaine 9) ?
3. Que se passe-t-il pour l'erreur de test d'un polynôme quand son degré augmente (cours 2) ?

## Objectifs du cours

- Comprendre qu'un **modèle entraîné est aléatoire** : il dépend de l'échantillon d'entraînement.
- Décomposer l'erreur de prédiction en **biais²**, **variance** et **erreur irréductible**.
- Relier le sous-apprentissage au biais, et le surapprentissage à la variance.
- Connaître les leviers qui agissent sur l'un ou l'autre.

## Pourquoi c'est utile en IA

Le cours 2 a montré que l'erreur de test est minimale pour une complexité intermédiaire. Le compromis biais-variance explique **pourquoi** : un modèle trop simple se trompe de façon systématique, un modèle trop complexe se trompe de façon instable. Cette grille de lecture guide presque toutes les décisions pratiques : faut-il régulariser, ajouter des données, des variables, combiner plusieurs modèles ? Les forêts aléatoires et le boosting (semaine 19) sont nés directement de cette idée.

## Un modèle entraîné est une variable aléatoire

À la semaine 11, vous avez vu qu'un estimateur est aléatoire : avec un autre échantillon, on obtient une autre estimation. C'est exactement la même chose pour un modèle. Si l'on avait mesuré 30 autres points de la sinusoïde du cours 2, le polynôme ajusté aurait été différent.

Fixons un point $x$ et imaginons qu'on recommence l'expérience un grand nombre de fois : à chaque fois, on tire un nouvel échantillon d'entraînement, on ajuste le modèle, et l'on note sa prédiction $\hat{f}(x)$. On obtient une distribution de prédictions, qui a :

- une **moyenne** $E[\hat{f}(x)]$, la prédiction « typique » du modèle ;
- une **dispersion**, mesurée par la variance $\text{Var}(\hat{f}(x))$.

## La décomposition

On veut prédire $y = f(x) + \varepsilon$, où $f$ est la vraie relation et $\varepsilon$ un bruit de moyenne nulle et de variance $\sigma^2$, indépendant de l'échantillon d'entraînement. L'erreur quadratique moyenne de prédiction en $x$, en moyenne sur les échantillons d'entraînement et sur le bruit, se décompose en trois termes :

$$
E\big[(y - \hat{f}(x))^2\big] = \underbrace{\big(E[\hat{f}(x)] - f(x)\big)^2}_{\text{biais}^2} + \underbrace{\text{Var}\big(\hat{f}(x)\big)}_{\text{variance}} + \underbrace{\sigma^2}_{\text{erreur irréductible}}
$$

- Le **biais** est l'écart entre la prédiction typique et la vérité : une erreur **systématique**, qui ne disparaîtrait pas même avec une infinité d'échantillons d'entraînement.
- La **variance** mesure à quel point le modèle **change** d'un échantillon à l'autre : une erreur d'**instabilité**.
- L'**erreur irréductible** $\sigma^2$ vient du bruit des données : aucun modèle ne peut l'éliminer.

C'est la décomposition de la semaine 11, appliquée à la prédiction $\hat{f}(x)$ au lieu d'un paramètre, plus le bruit de la nouvelle observation. On fait ensuite la moyenne sur tous les points $x$.

## Retour aux polynômes

On simule 500 échantillons de 30 points de la sinusoïde, bruitée avec $\sigma = 0{,}3$ (donc $\sigma^2 = 0{,}09$), et l'on ajuste à chaque fois un polynôme. En moyenne sur $x$ :

| Degré | Biais² | Variance | Erreur totale ($+ 0{,}09$) |
| ----- | ------ | -------- | -------------------------- |
| 0     | 0,547  | 0,018    | 0,656                      |
| 1     | 0,151  | 0,020    | 0,261                      |
| 3     | 0,003  | 0,013    | 0,106                      |
| 6     | 0,001  | 0,348    | 0,439                      |
| 7     | 0,002  | 0,394    | 0,485                      |

- Les polynômes de degré 0 et 1 sont **stables** (variance faible) mais **systématiquement faux** : une droite ne peut pas épouser une sinusoïde, quel que soit l'échantillon. C'est le sous-apprentissage.
- À partir du degré 3, le biais est presque nul : en moyenne, le polynôme retrouve la bonne courbe.
- Au-delà, la variance explose : chaque polynôme suit le bruit de son propre échantillon, et les courbes obtenues diffèrent énormément. C'est le surapprentissage.

Le minimum de l'erreur totale est atteint au degré 3, là où la somme des deux termes est la plus petite.

![À gauche et au centre, vingt polynômes ajustés sur vingt échantillons différents, superposés, avec la vraie sinusoïde : pour le degré 1, vingt droites presque identiques, toutes loin de la courbe ; pour le degré 7, vingt courbes qui suivent la sinusoïde en moyenne mais partent dans tous les sens, surtout aux bords. À droite, le biais au carré, la variance et l'erreur totale en fonction du degré : le biais au carré chute, la variance monte, et l'erreur totale forme un U dont le creux est au degré 3.](images/biais-variance.svg 'Le biais diminue avec la complexité, la variance augmente : l’erreur totale est minimale entre les deux.')

> **À vous (1).** Un modèle a un biais² de 0,02, une variance de 0,15, et l'erreur irréductible vaut 0,05. Quelle est son erreur de prédiction attendue ? Quel terme faut-il réduire en priorité ?

## Le compromis

En général, augmenter la complexité d'un modèle **diminue le biais** et **augmente la variance**. On ne peut pas, avec un seul réglage, réduire les deux à la fois : c'est le **compromis biais-variance**. Le meilleur modèle n'a ni le plus petit biais, ni la plus petite variance, mais la plus petite **somme**.

Le compromis se retrouve pour tous les modèles :

| Modèle                   | Plus de biais, moins de variance | Moins de biais, plus de variance |
| ------------------------ | -------------------------------- | -------------------------------- |
| polynôme                 | degré faible                     | degré élevé                      |
| $k$ plus proches voisins | $k$ grand                        | $k$ petit                        |
| arbre de décision        | peu profond                      | très profond                     |
| régression régularisée   | $\lambda$ grand                  | $\lambda$ petit                  |

C'est exactement ce que vous avez vu à la semaine 11 avec l'estimateur rétréci $c\,\bar{x}$ : accepter un peu de biais pour réduire beaucoup la variance peut diminuer l'erreur totale. La régularisation (semaine 16) applique cette idée aux modèles.

## Les leviers

Le diagnostic biais-variance oriente l'action.

**Si le biais domine** (sous-apprentissage, erreurs d'entraînement et de test élevées) :

- prendre un modèle plus souple ;
- ajouter des variables utiles, ou en construire de nouvelles (par exemple des carrés, des interactions) ;
- réduire la régularisation.

**Si la variance domine** (surapprentissage, gros écart entre entraînement et test) :

- ajouter des données : la variance diminue avec la taille de l'échantillon, comme celle d'une moyenne (semaine 10) ;
- simplifier le modèle ou le régulariser ;
- **moyenner plusieurs modèles** : la moyenne de modèles instables est bien plus stable que chacun d'eux. C'est le principe du bagging et des forêts aléatoires (semaine 19).

Ajouter des données ne réduit pas le biais : une droite reste une droite, même entraînée sur un million de points.

> **À vous (2).** On moyenne les prédictions de 10 modèles ayant chacun une variance de 0,4, entraînés sur des échantillons indépendants. Quelle est la variance de la moyenne ? Le biais change-t-il ?

## Une remarque sur les grands réseaux

Les très grands réseaux de neurones semblent contredire le compromis : ils ont bien plus de paramètres que d'exemples, apprennent leurs données par cœur, et généralisent pourtant très bien. On a même observé que l'erreur de test peut redescendre au-delà du point où le modèle interpole les données (phénomène de « double descente »). Ce comportement, encore partiellement compris, tient à la façon dont ils sont entraînés (descente de gradient, régularisation implicite). Pour les modèles de ce bloc, le compromis classique reste un excellent guide.

## En Python

```python
import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import LinearRegression

f = lambda x: np.sin(2 * np.pi * x)
grille = np.linspace(0.05, 0.95, 100).reshape(-1, 1)

for degre in [1, 3, 7]:
    rng = np.random.default_rng(1)
    preds = []
    for _ in range(500):                                   # 500 échantillons d'entraînement
        x = rng.uniform(0, 1, 30)
        y = f(x) + rng.normal(0, 0.3, 30)
        modele = make_pipeline(PolynomialFeatures(degre), LinearRegression())
        preds.append(modele.fit(x.reshape(-1, 1), y).predict(grille))
    preds = np.array(preds)                                # 500 lignes, 100 points x
    biais2 = np.mean((preds.mean(axis=0) - f(grille.ravel())) ** 2)
    variance = np.mean(preds.var(axis=0))
    print(degre, round(biais2, 3), round(variance, 3), round(biais2 + variance + 0.09, 3))
# 1 0.151 0.02 0.261
# 3 0.003 0.013 0.106
# 7 0.002 0.394 0.485
```

## À retenir

- Un modèle entraîné dépend de son échantillon : ses prédictions ont une moyenne et une variance.
- Erreur de prédiction attendue = biais² + variance + erreur irréductible $\sigma^2$.
- Biais élevé = erreur systématique = sous-apprentissage ; variance élevée = instabilité = surapprentissage.
- Augmenter la complexité réduit le biais et augmente la variance : on cherche la plus petite somme.
- Plus de données et la moyenne de plusieurs modèles réduisent la variance, pas le biais.

## Réponses

**Questions de rappel.**

1. $\text{EQM} = \text{biais}^2 + \text{variance}$.
2. $\text{Var}(X)$.
3. Elle baisse, puis remonte (cours 2).

**À vous (1).** $0{,}02 + 0{,}15 + 0{,}05 = 0{,}22$. La variance domine : on cherche à la réduire (plus de données, régularisation, modèle plus simple, moyenne de modèles).

**À vous (2).** Pour des modèles indépendants, la variance de la moyenne vaut $\dfrac{0{,}4}{10} = 0{,}04$ (semaine 9). Le biais ne change pas : la moyenne de modèles également biaisés reste biaisée. En pratique, les modèles ne sont jamais totalement indépendants, et le gain est plus faible (semaine 19).
