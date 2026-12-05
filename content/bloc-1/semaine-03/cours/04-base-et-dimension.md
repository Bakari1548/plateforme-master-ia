# Base, coordonnées et dimension

Durée : 60 min

## Objectifs du cours

- Reconnaître une base et calculer les coordonnées d'un vecteur dans cette base.
- Comprendre pourquoi ces coordonnées sont uniques.
- Savoir ce que mesure la dimension d'un espace.

## Pourquoi c'est utile en IA

La **dimension** d'un jeu de données est son nombre de caractéristiques : 784 pour une image de 28 × 28 pixels. Beaucoup d'algorithmes deviennent lents ou peu fiables quand elle est grande (on parle du « fléau de la dimension »). Une des idées les plus puissantes de l'apprentissage automatique est de **changer de base** : choisir de nouvelles directions dans lesquelles quelques coordonnées suffisent à décrire l'essentiel des données. C'est ce que fait l'analyse en composantes principales (ACP), que vous verrez à la semaine 6 puis au bloc 2.

## Qu'est-ce qu'une base ?

Une **base** d'un espace est une famille de vecteurs qui est à la fois :

1. **génératrice** : elle engendre tout l'espace (cours 2) ;
2. **libre** : aucun vecteur n'est de trop (cours 3).

Autrement dit, c'est une famille qui a juste assez de vecteurs pour tout atteindre, et pas un de plus.

La **base canonique** de $\mathbb{R}^2$ est $\vec{e}_1 = (1, 0)$, $\vec{e}_2 = (0, 1)$. Celle de $\mathbb{R}^n$ est formée des $n$ vecteurs qui ont un 1 à une position et des 0 partout ailleurs.

Mais ce n'est pas la seule : $\vec{u} = (1, 1)$ et $\vec{v} = (1, -1)$ forment aussi une base de $\mathbb{R}^2$. Ils sont libres (cours 3), et on peut atteindre n'importe quel vecteur avec eux (le système du cours 2 a toujours une solution).

## Les coordonnées dans une base

Si $(\vec{b}_1, \dots, \vec{b}_n)$ est une base, chaque vecteur $\vec{w}$ s'écrit **d'une seule façon** :

$$
\vec{w} = c_1 \vec{b}_1 + \dots + c_n \vec{b}_n
$$

Les nombres $c_1, \dots, c_n$ sont les **coordonnées** de $\vec{w}$ dans cette base.

**Exemple résolu.** Au cours 2, nous avons trouvé $(5, 4) = 4{,}5\,\vec{u} + 0{,}5\,\vec{v}$. Dans la base $(\vec{u}, \vec{v})$, le vecteur $(5, 4)$ a donc pour coordonnées $(4{,}5 ;\ 0{,}5)$. C'est le **même** vecteur, la même flèche ; seule la façon de la décrire change, un peu comme une distance qui vaut 5 km ou 5 000 m selon l'unité choisie.

![Grille inclinée formée par u = (1, 1) et v = (1, −1). Le point w = (5, 4) est atteint par 4,5 fois u puis 0,5 fois v.](images/changement-de-base.svg 'Dans la grille de la base (u, v), le même point w a pour coordonnées (4,5 ; 0,5).')

**Pourquoi une seule façon ?** Supposons deux écritures : $\vec{w} = c_1\vec{b}_1 + \dots + c_n\vec{b}_n = d_1\vec{b}_1 + \dots + d_n\vec{b}_n$. En soustrayant, $(c_1 - d_1)\vec{b}_1 + \dots + (c_n - d_n)\vec{b}_n = \vec{0}$. Comme la famille est libre, tous les coefficients sont nuls : $c_i = d_i$ pour tout $i$. L'indépendance garantit l'unicité, et le caractère générateur garantit l'existence.

## La dimension

Un résultat fondamental : **toutes les bases d'un même espace ont le même nombre de vecteurs**. Ce nombre s'appelle la **dimension** de l'espace.

- $\mathbb{R}^n$ est de dimension $n$ : sa base canonique a $n$ vecteurs.
- Une droite passant par l'origine est de dimension 1, un plan passant par l'origine de dimension 2.

La dimension, c'est le nombre de « directions indépendantes » dont on dispose. On en tire trois conséquences très pratiques, dans un espace de dimension $n$ :

1. une famille de plus de $n$ vecteurs est liée (la règle 2 du cours 3) ;
2. une famille de moins de $n$ vecteurs ne peut pas tout engendrer ;
3. une famille d'**exactement** $n$ vecteurs est une base dès qu'elle est libre : il suffit donc de vérifier l'indépendance.

## En code : changer de coordonnées

On range les vecteurs de la base en colonnes dans une matrice $P$. Les coordonnées $\vec{c}$ de $\vec{w}$ vérifient $P\vec{c} = \vec{w}$ (cours 2) :

```python
import numpy as np

P = np.column_stack([[1, 1], [1, -1]])   # la base (u, v) en colonnes
w = np.array([5, 4])
c = np.linalg.solve(P, w)                # coordonnées de w dans la base
print(c)                                 # [4.5 0.5]
print(P @ c)                             # [5. 4.] : retour aux coordonnées habituelles
```

Si les colonnes de $P$ ne forment pas une base, `np.linalg.solve` lève une erreur `LinAlgError` : la matrice est dite « singulière ». Vous verrez la semaine prochaine comment le prévoir avec le déterminant.

## À retenir

- Une base est une famille libre et génératrice ; dans une base, chaque vecteur a des coordonnées uniques.
- Changer de base ne change pas le vecteur, seulement ses coordonnées ; en code, $\vec{c}$ = `np.linalg.solve(P, w)`.
- Toutes les bases d'un espace ont le même nombre de vecteurs : la dimension. $\mathbb{R}^n$ est de dimension $n$.
- En dimension $n$, une famille de $n$ vecteurs libres est automatiquement une base.
