# Produit scalaire et angle

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Quelle est la norme du vecteur $(3, 4)$ (semaine 2, cours 3) ?
2. Comment calcule-t-on une case du produit de deux matrices (semaine 1, cours 5) ?
3. Où la rotation de 90° envoie-t-elle le vecteur $(1, 0)$ (semaine 4, cours 1) ?

## Objectifs du cours

- Calculer le produit scalaire de deux vecteurs, et le relier à la norme.
- Comprendre sa version géométrique, $\vec{a} \cdot \vec{b} = \|\vec{a}\|\,\|\vec{b}\| \cos\theta$, et lire son **signe**.
- Calculer l'angle entre deux vecteurs, et reconnaître deux vecteurs perpendiculaires.
- Utiliser la **similarité cosinus** pour mesurer la ressemblance de deux vecteurs de données.

## Pourquoi c'est utile en IA

Le produit scalaire est sans doute l'opération la plus répétée en IA. Un neurone calcule le produit scalaire de ses poids avec ses entrées, puis ajoute un biais : $\vec{w} \cdot \vec{x} + b$. Un moteur de recherche ou de recommandation compare des documents, des produits ou des mots représentés par des vecteurs, et la mesure de ressemblance la plus utilisée est la **similarité cosinus**, construite sur le produit scalaire. Et le mécanisme d'attention des modèles de langage, comme ceux qui font fonctionner les assistants conversationnels, calcule des millions de produits scalaires pour décider quels mots regarder.

## La définition : multiplier deux à deux, puis additionner

Le **produit scalaire** de deux vecteurs de même taille est le nombre obtenu en multipliant leurs composantes deux à deux, puis en additionnant :

$$
\vec{a} \cdot \vec{b} = a_1 b_1 + a_2 b_2 + \cdots + a_n b_n
$$

Le résultat est **un nombre**, pas un vecteur : d'où le nom de produit _scalaire_.

**Exemples résolus.**

- $(1, 2, 3) \cdot (4, -5, 6) = 4 - 10 + 18 = 12$.
- $(2, 1) \cdot (1, 3) = 2 + 3 = 5$.
- $(3, 4) \cdot (4, -3) = 12 - 12 = 0$.

C'est exactement le calcul « ligne fois colonne » d'une case d'un produit de matrices : une case de $AB$ est le produit scalaire d'une ligne de $A$ et d'une colonne de $B$.

**Le lien avec la norme.** Le produit scalaire d'un vecteur avec lui-même donne le carré de sa longueur :

$$
\vec{a} \cdot \vec{a} = a_1^2 + a_2^2 + \cdots + a_n^2 = \|\vec{a}\|^2
$$

Par exemple $(3, 4) \cdot (3, 4) = 9 + 16 = 25 = 5^2$.

## La version géométrique : longueurs et angle

Le même nombre se calcule aussi à partir des longueurs des deux vecteurs et de l'angle $\theta$ qui les sépare :

$$
\vec{a} \cdot \vec{b} = \|\vec{a}\|\,\|\vec{b}\|\cos\theta
$$

Comme les longueurs sont positives, **le signe du produit scalaire est celui de $\cos\theta$**. Il dit si les deux vecteurs vont plutôt dans le même sens ou en sens contraires :

![Trois panneaux : deux vecteurs qui forment un angle aigu, produit scalaire positif ; deux vecteurs perpendiculaires, produit scalaire nul ; deux vecteurs qui forment un angle obtus, produit scalaire négatif.](images/produit-scalaire.svg "Le signe du produit scalaire suit l'angle : positif s'il est aigu, nul à 90°, négatif s'il est obtus.")

| Angle $\theta$             | $\cos\theta$ | $\vec{a} \cdot \vec{b}$ | En mots                            |
| -------------------------- | ------------ | ----------------------- | ---------------------------------- |
| $0°$                       | $1$          | maximal                 | même direction, même sens          |
| entre $0°$ et $90°$ (aigu) | positif      | positif                 | « vont plutôt dans le même sens »  |
| $90°$                      | $0$          | nul                     | **perpendiculaires** (orthogonaux) |
| entre $90°$ et $180°$      | négatif      | négatif                 | « vont plutôt en sens contraires » |
| $180°$                     | $-1$         | minimal                 | même direction, sens opposés       |

**Une intuition : l'ombre.** Éclairez $\vec{b}$ perpendiculairement à la droite qui porte $\vec{a}$ : son ombre sur cette droite a pour longueur $\|\vec{b}\| \cos\theta$. Le produit scalaire, c'est la longueur de $\vec{a}$ multipliée par la longueur de cette ombre, comptée négativement si l'ombre tombe du mauvais côté. Nous reprendrons cette idée de projection au cours 4.

## Calculer un angle

En isolant $\cos\theta$ dans la formule géométrique :

$$
\cos\theta = \frac{\vec{a} \cdot \vec{b}}{\|\vec{a}\|\,\|\vec{b}\|}
$$

**Exemple résolu 1.** $\vec{a} = (1, 0)$ et $\vec{b} = (1, 1)$.

1. Produit scalaire : $1 \times 1 + 0 \times 1 = 1$.
2. Normes : $\|\vec{a}\| = 1$ et $\|\vec{b}\| = \sqrt{1 + 1} = \sqrt{2}$.
3. $\cos\theta = \dfrac{1}{\sqrt{2}} \approx 0{,}707$, donc $\theta = 45°$.

On retrouve ce que montre un dessin : la diagonale du carré fait 45° avec le côté.

**Exemple résolu 2.** $\vec{a} = (3, 4)$ et $\vec{b} = (4, -3)$. Le produit scalaire vaut $12 - 12 = 0$, donc $\cos\theta = 0$ : les deux vecteurs sont **perpendiculaires**, sans qu'on ait besoin de calculer les normes. C'est le test le plus rapide pour reconnaître un angle droit.

> **À vous (1).** Calculez l'angle entre $(2, 1)$ et $(1, 3)$.

## Les règles de calcul

| Propriété                                                                           | Exemple ou interprétation            |
| ----------------------------------------------------------------------------------- | ------------------------------------ |
| $\vec{a} \cdot \vec{b} = \vec{b} \cdot \vec{a}$                                     | l'ordre ne compte pas                |
| $\vec{a} \cdot (\vec{b} + \vec{c}) = \vec{a} \cdot \vec{b} + \vec{a} \cdot \vec{c}$ | on développe comme avec des nombres  |
| $(k\vec{a}) \cdot \vec{b} = k\,(\vec{a} \cdot \vec{b})$                             | doubler un vecteur double le produit |
| $\vec{a} \cdot \vec{a} = \|\vec{a}\|^2 \geq 0$                                      | nul seulement pour le vecteur nul    |

Une conséquence utile, l'**inégalité de Cauchy-Schwarz** : comme $|\cos\theta| \leq 1$, on a toujours $|\vec{a} \cdot \vec{b}| \leq \|\vec{a}\|\,\|\vec{b}\|$. C'est elle qui garantit que le cosinus calculé est bien entre $-1$ et $1$.

## La similarité cosinus : deux vecteurs se ressemblent-ils ?

En IA, on compare souvent des vecteurs qui représentent des objets : des mots, des documents, des clients, des films. La **similarité cosinus** garde seulement l'angle, et oublie les longueurs :

$$
\text{sim}(\vec{a}, \vec{b}) = \cos\theta = \frac{\vec{a} \cdot \vec{b}}{\|\vec{a}\|\,\|\vec{b}\|}
$$

Elle vaut 1 pour deux vecteurs de même direction, 0 pour deux vecteurs sans rien en commun, et $-1$ pour deux vecteurs opposés. Pourquoi oublier la longueur ? Un document deux fois plus long contient à peu près deux fois plus de mots de chaque sorte : son vecteur est deux fois plus long, mais il parle du même sujet. L'angle, lui, ne change pas.

**Exemple résolu.** Voici trois mots représentés par des plongements imaginaires de 3 nombres (dans un vrai modèle, ils en ont plusieurs centaines) :

| Mot    | Vecteur                     |
| ------ | --------------------------- |
| roi    | $(0{,}9;\ 0{,}8;\ 0{,}1)$   |
| reine  | $(0{,}85;\ 0{,}75;\ 0{,}2)$ |
| banane | $(0{,}1;\ 0{,}2;\ 0{,}9)$   |

Pour roi et reine : $0{,}9 \times 0{,}85 + 0{,}8 \times 0{,}75 + 0{,}1 \times 0{,}2 = 1{,}385$, et les normes valent environ $1{,}208$ et $1{,}151$. La similarité vaut donc $1{,}385 / (1{,}208 \times 1{,}151) \approx 0{,}996$ : les deux mots sont très proches. Entre roi et banane, on trouve environ $0{,}303$ : ils ont peu en commun.

> **À vous (2).** Deux vecteurs ont une similarité cosinus égale à 1. Que peut-on dire de l'un par rapport à l'autre ?

## Un neurone, c'est un produit scalaire

Un neurone artificiel reçoit des entrées $\vec{x}$, les pondère par ses poids $\vec{w}$, et ajoute un biais $b$ :

$$
z = \vec{w} \cdot \vec{x} + b
$$

Le produit scalaire est grand quand l'entrée « ressemble » aux poids, c'est-à-dire quand elle pointe dans la même direction. On peut donc voir les poids d'un neurone comme le motif qu'il cherche à reconnaître. Vous construirez vos premiers neurones au bloc 3.

## En Python

```python
import numpy as np

a = np.array([1, 2, 3])
b = np.array([4, -5, 6])
print(np.dot(a, b), a @ b)      # 12 12 : deux écritures du produit scalaire


def similarite_cosinus(u, v):
    return u @ v / (np.linalg.norm(u) * np.linalg.norm(v))


roi = np.array([0.9, 0.8, 0.1])
reine = np.array([0.85, 0.75, 0.2])
banane = np.array([0.1, 0.2, 0.9])
print(round(similarite_cosinus(roi, reine), 3))    # 0.996
print(round(similarite_cosinus(roi, banane), 3))   # 0.303

# Angle en degrés ; np.clip protège des arrondis (un cosinus de 1.0000000002 ferait une erreur)
c = similarite_cosinus(np.array([2, 1]), np.array([1, 3]))
print(np.degrees(np.arccos(np.clip(c, -1, 1))))    # environ 45.0
```

Attention : `a * b` multiplie case par case et renvoie un **vecteur** ; c'est `a @ b` ou `np.dot(a, b)` qui donne le produit scalaire.

## À retenir

- $\vec{a} \cdot \vec{b} = a_1 b_1 + \cdots + a_n b_n$ : un nombre. Et $\vec{a} \cdot \vec{a} = \|\vec{a}\|^2$.
- $\vec{a} \cdot \vec{b} = \|\vec{a}\|\,\|\vec{b}\|\cos\theta$ : positif si l'angle est aigu, nul à 90°, négatif s'il est obtus.
- Deux vecteurs sont perpendiculaires exactement quand leur produit scalaire est nul.
- La similarité cosinus $\dfrac{\vec{a} \cdot \vec{b}}{\|\vec{a}\|\,\|\vec{b}\|}$ compare des directions, entre $-1$ et $1$.
- Un neurone calcule $\vec{w} \cdot \vec{x} + b$.

## Réponses

**Questions de rappel.**

1. $\sqrt{3^2 + 4^2} = \sqrt{25} = 5$.
2. On multiplie une ligne de la première matrice par une colonne de la seconde, nombre à nombre, puis on additionne.
3. Vers $(0, 1)$ : la première colonne de la matrice de rotation.

**À vous (1).** Produit scalaire : $2 + 3 = 5$. Normes : $\sqrt{5}$ et $\sqrt{10}$. Donc $\cos\theta = \dfrac{5}{\sqrt{50}} = \dfrac{5}{5\sqrt{2}} = \dfrac{1}{\sqrt{2}}$, et $\theta = 45°$.

**À vous (2).** L'angle entre eux est nul : ils ont la même direction et le même sens. L'un est un multiple positif de l'autre, $\vec{b} = k\vec{a}$ avec $k > 0$, même si leurs longueurs peuvent être différentes.
