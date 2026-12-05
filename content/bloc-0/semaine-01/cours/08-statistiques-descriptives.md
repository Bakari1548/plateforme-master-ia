# Rappel : résumer des données avec les statistiques

Durée : 50 min

## Objectifs du cours

- Résumer une série de nombres par sa moyenne et sa médiane, et savoir laquelle choisir.
- Mesurer la dispersion avec la variance et l'écart-type.
- Calculer ces indicateurs avec NumPy et pandas, sans tomber dans le piège du $n - 1$.

## Pourquoi c'est utile en IA

Avant d'entraîner un modèle, on regarde toujours ses données : quelle est la valeur typique de chaque colonne ? Les valeurs sont-elles groupées ou très étalées ? Y a-t-il des valeurs aberrantes ? Ces quelques indicateurs répondent à ces questions, et l'écart-type sert aussi à **standardiser** les données (semaine 2).

## La valeur centrale : moyenne et médiane

La **moyenne** d'une série $x_1, x_2, \dots, x_n$ est la somme des valeurs divisée par leur nombre :

$$
\bar{x} = \frac{x_1 + x_2 + \dots + x_n}{n}
$$

La **médiane** est la valeur du milieu quand on range les valeurs dans l'ordre : la moitié des valeurs est au-dessous, l'autre moitié au-dessus. Si le nombre de valeurs est pair, on prend la moyenne des deux valeurs du milieu.

**Exemple résolu.** Six salaires mensuels, en milliers de F CFA : 150, 180, 200, 220, 250, 2 000.

- Moyenne : $\dfrac{150 + 180 + 200 + 220 + 250 + 2000}{6} = \dfrac{3000}{6} = 500$.
- Médiane : les deux valeurs du milieu sont 200 et 220, donc la médiane vaut $\dfrac{200 + 220}{2} = 210$.

![Six salaires placés sur un axe : cinq groupés entre 150 et 250, un isolé à 2 000. La médiane est à 210, la moyenne à 500.](images/moyenne-mediane.svg 'Un seul salaire de 2 000 tire la moyenne à 500, loin des cinq autres ; la médiane reste à 210.')

Un seul salaire très élevé tire la moyenne vers le haut : 500, alors que cinq personnes sur six gagnent 250 ou moins. La médiane, elle, n'est presque pas touchée. **La moyenne est sensible aux valeurs extrêmes, la médiane beaucoup moins.** En présence de valeurs aberrantes, la médiane décrit mieux la valeur typique.

## La dispersion : variance et écart-type

Deux classes peuvent avoir la même moyenne et être très différentes :

- classe A : 8, 10, 12, 14, 16 ;
- classe B : 11, 12, 12, 12, 13.

Les deux ont une moyenne de 12, mais les notes de A sont bien plus étalées. Pour mesurer cet étalement, on regarde l'**écart** de chaque valeur à la moyenne.

La **variance** est la moyenne des carrés de ces écarts, et l'**écart-type** est sa racine carrée :

$$
\text{Var}(x) = \frac{(x_1 - \bar{x})^2 + \dots + (x_n - \bar{x})^2}{n}, \qquad \sigma = \sqrt{\text{Var}(x)}
$$

**Exemple résolu, classe A.** Les écarts à 12 sont $-4, -2, 0, 2, 4$ ; leurs carrés $16, 4, 0, 4, 16$ ont pour somme 40. La variance vaut $\dfrac{40}{5} = 8$, et l'écart-type $\sigma = \sqrt{8} \approx 2{,}83$.

Pour la classe B, les carrés des écarts sont $1, 0, 0, 0, 1$ : variance $\dfrac{2}{5} = 0{,}4$, écart-type $\approx 0{,}63$. Les notes de B sont bien plus resserrées autour de 12.

Pourquoi les carrés ? Sans eux, les écarts positifs et négatifs s'annuleraient : leur somme vaut toujours 0. L'écart-type, lui, s'exprime dans la même unité que les données (des points, des francs…), ce qui le rend facile à lire.

## Avec NumPy et pandas

```python
import numpy as np
import pandas as pd

notes = np.array([8, 10, 12, 14, 16])
print(notes.mean(), np.median(notes))   # 12.0 12.0
print(notes.var(), notes.std())         # 8.0 2.828…

s = pd.Series(notes)
print(s.std())                          # 3.162… : pas le même résultat !
```

> **Piège classique.** NumPy divise par $n$ ; pandas divise par $n - 1$ par défaut. Diviser par $n - 1$ donne une meilleure estimation quand les données ne sont qu'un **échantillon** d'une population plus grande (vous verrez pourquoi au bloc 1). Les deux sont corrects, mais il faut savoir lequel on calcule : `notes.std(ddof=1)` dans NumPy, ou `s.std(ddof=0)` dans pandas, pour aligner les deux.

## À retenir

- Moyenne : somme divisée par le nombre de valeurs. Médiane : la valeur du milieu une fois les valeurs rangées.
- La moyenne est sensible aux valeurs extrêmes ; la médiane l'est beaucoup moins.
- Variance : moyenne des carrés des écarts à la moyenne ; écart-type : sa racine carrée, dans l'unité des données.
- NumPy divise par $n$, pandas par $n - 1$ par défaut : précisez `ddof` pour savoir ce que vous calculez.
