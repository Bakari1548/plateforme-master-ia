# L'indépendance linéaire

Durée : 60 min

## Objectifs du cours

- Reconnaître une famille libre ou liée, avec l'intuition puis avec la définition.
- Vérifier l'indépendance à la main pour deux ou trois vecteurs.
- Utiliser le rang calculé par NumPy pour tester une famille plus grande.

## Pourquoi c'est utile en IA

Imaginez un jeu de données immobilier qui contient le prix d'un bien en euros **et** en francs CFA. La deuxième colonne vaut toujours la première multipliée par 655,957 : elle n'apporte aucune information nouvelle. Ces colonnes sont **linéairement dépendantes**, et cette redondance rend une régression linéaire instable (on parle de _multicolinéarité_, vous la rencontrerez au bloc 2). Savoir détecter des vecteurs dépendants, c'est savoir repérer une information en double.

## L'intuition : un vecteur de trop

Au cours 2, le vecteur $(2, 4)$ n'agrandissait pas l'espace engendré par $(1, 2)$, parce qu'il en était un multiple. Plus généralement, une famille de vecteurs est **liée** quand l'un d'eux est une combinaison linéaire des autres : il est « de trop », il n'apporte aucune direction nouvelle. Dans le cas contraire, la famille est **libre** : chaque vecteur apporte sa propre direction.

## La définition

Pour ne pas avoir à tester chaque vecteur un par un, on utilise une définition équivalente.

La famille $\vec{v}_1, \dots, \vec{v}_k$ est **libre** si la seule combinaison linéaire égale au vecteur nul est celle dont tous les coefficients sont nuls :

$$
a_1 \vec{v}_1 + \dots + a_k \vec{v}_k = \vec{0} \quad \Longrightarrow \quad a_1 = \dots = a_k = 0
$$

Sinon, elle est **liée** : il existe une combinaison nulle avec au moins un coefficient non nul.

Pourquoi est-ce la même chose ? Si, par exemple, $\vec{v}_3 = 2\vec{v}_1 - \vec{v}_2$, alors $2\vec{v}_1 - \vec{v}_2 - \vec{v}_3 = \vec{0}$ : une combinaison nulle avec des coefficients non nuls. Et inversement, à partir d'une combinaison nulle dont un coefficient n'est pas nul, on peut isoler le vecteur correspondant et l'écrire en fonction des autres.

## Exemples résolus

**Deux vecteurs.** Deux vecteurs forment une famille liée exactement quand ils sont **colinéaires** (l'un est un multiple de l'autre).

- $(1, 2)$ et $(2, 4)$ : liée, car $2 \cdot (1, 2) - (2, 4) = \vec{0}$.
- $(1, 1)$ et $(1, -1)$ : libre. Si $a(1, 1) + b(1, -1) = (0, 0)$, alors $a + b = 0$ et $a - b = 0$, donc $a = b = 0$.

**Trois vecteurs de $\mathbb{R}^3$.** Prenons $(1, 0, 1)$, $(0, 1, 1)$ et $(1, 1, 2)$. On remarque que $(1, 1, 2) = (1, 0, 1) + (0, 1, 1)$ : la famille est liée. Quand on ne voit pas de relation, on résout le système $a\vec{v}_1 + b\vec{v}_2 + c\vec{v}_3 = \vec{0}$ : la famille est libre si la seule solution est $a = b = c = 0$.

## Deux règles qui font gagner du temps

1. **Une famille qui contient le vecteur nul est toujours liée** : $1 \cdot \vec{0} = \vec{0}$ est une combinaison nulle dont le coefficient n'est pas nul.
2. **Dans $\mathbb{R}^n$, une famille de plus de $n$ vecteurs est toujours liée.** Trois vecteurs du plan sont forcément liés : le plan n'a que deux directions indépendantes. Vous verrez pourquoi au cours 4, avec la notion de dimension.

## Tester avec NumPy : le rang

Le **rang** d'une matrice est le nombre maximal de colonnes linéairement indépendantes qu'elle contient : le nombre de directions vraiment différentes. Vous l'étudierez en détail la semaine prochaine ; pour l'instant, retenez la règle :

> On range les vecteurs en colonnes dans une matrice $M$. La famille est libre si et seulement si le rang de $M$ est égal au nombre de vecteurs.

```python
import numpy as np

M = np.column_stack([[1, 0, 1], [0, 1, 1], [1, 1, 2]])
print(np.linalg.matrix_rank(M))   # 2 : seulement 2 directions pour 3 vecteurs, famille liée

N = np.column_stack([[1, 1], [1, -1]])
print(np.linalg.matrix_rank(N))   # 2 : 2 directions pour 2 vecteurs, famille libre
```

Sur ordinateur, les nombres à virgule ne sont jamais tout à fait exacts : un calcul peut donner $10^{-16}$ au lieu de 0. `matrix_rank` en tient compte avec une tolérance, ce qui en fait un test bien plus sûr que de chercher soi-même une combinaison « exactement nulle ».

## À retenir

- Famille liée : un des vecteurs est une combinaison linéaire des autres. Famille libre : chaque vecteur apporte une direction nouvelle.
- Définition : libre si $a_1\vec{v}_1 + \dots + a_k\vec{v}_k = \vec{0}$ impose $a_1 = \dots = a_k = 0$.
- Deux vecteurs sont liés si et seulement s'ils sont colinéaires ; une famille qui contient $\vec{0}$, ou plus de $n$ vecteurs de $\mathbb{R}^n$, est liée.
- En code : famille libre si et seulement si `np.linalg.matrix_rank(M)` égale le nombre de vecteurs.
