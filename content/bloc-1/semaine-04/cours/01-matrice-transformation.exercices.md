## Exercice 1 — Images de vecteurs (guidé)

Soit $A = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}$.

1. Lisez, sans calculer, les images de $\vec{e}_1$ et $\vec{e}_2$.
2. Calculez l'image de $\vec{x} = (3, 1)$ de deux façons : avec le produit ligne par colonne, puis comme combinaison $3\,A\vec{e}_1 + 1\,A\vec{e}_2$.
3. Quelle est l'image du carré unité ? Comment appelle-t-on cette transformation ?

### Correction

1. Ce sont les colonnes : $A\vec{e}_1 = (1, 0)$ et $A\vec{e}_2 = (2, 1)$.
2. Produit : $A\vec{x} = (1 \times 3 + 2 \times 1,\ 0 \times 3 + 1 \times 1) = (5, 1)$. Combinaison : $3\,(1, 0) + 1\,(2, 1) = (3 + 2,\ 0 + 1) = (5, 1)$. Les deux méthodes donnent bien le même résultat.
3. Les sommets $(0, 0)$, $(1, 0)$, $(1, 1)$, $(0, 1)$ deviennent $(0, 0)$, $(1, 0)$, $(3, 1)$, $(2, 1)$. Le carré est penché vers la droite, la base reste sur l'axe x : c'est un **cisaillement**, plus fort que celui du cours (le haut glisse de 2 au lieu de 1).

## Exercice 2 — Construire une matrice (à compléter)

On cherche la matrice $S$ de la symétrie par rapport à la droite $y = x$ (le « miroir » diagonal).

1. Le miroir échange les deux axes. Complétez : $S\vec{e}_1 = (\ldots, \ldots)$ et $S\vec{e}_2 = (\ldots, \ldots)$.
2. Déduisez-en $S$.
3. Vérifiez sur $(4, 1)$ : son image doit être son reflet dans le miroir.
4. Que vaut $S(S\vec{x})$ ? Expliquez avec une phrase, sans calcul.

### Correction

1. $\vec{e}_1 = (1, 0)$ est envoyé sur $(0, 1)$, et $\vec{e}_2 = (0, 1)$ sur $(1, 0)$.
2. Les colonnes de $S$ sont ces images : $S = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$.
3. $S\,(4, 1) = (0 \times 4 + 1 \times 1,\ 1 \times 4 + 0 \times 1) = (1, 4)$ : les deux coordonnées sont échangées, c'est bien le reflet par rapport à $y = x$.
4. Se regarder deux fois dans un miroir ramène au point de départ : $S(S\vec{x}) = \vec{x}$. Le cours 2 l'écrira $S^2 = I$.

## Exercice 3 — Linéaire ou pas ? (libre)

Pour chaque transformation du plan, dites si elle est linéaire. Si oui, donnez sa matrice ; sinon, donnez un contre-exemple chiffré.

1. $T_1(x, y) = (x + y,\ 2x)$
2. $T_2(x, y) = (x + 1,\ y)$
3. $T_3(x, y) = (xy,\ y)$
4. $T_4(x, y) = (3y,\ 0)$

### Correction

1. **Linéaire.** $T_1(\vec{e}_1) = (1, 2)$ et $T_1(\vec{e}_2) = (1, 0)$, donc la matrice est $\begin{pmatrix} 1 & 1 \\ 2 & 0 \end{pmatrix}$.
2. **Pas linéaire** : $T_2(0, 0) = (1, 0) \neq (0, 0)$, l'origine bouge. C'est une translation.
3. **Pas linéaire** : $T_3(2, 2) = (4, 2)$, alors que $2\,T_3(1, 1) = 2\,(1, 1) = (2, 2)$. Le produit $xy$ n'est pas une combinaison linéaire de $x$ et $y$.
4. **Linéaire.** $T_4(\vec{e}_1) = (0, 0)$ et $T_4(\vec{e}_2) = (3, 0)$, donc la matrice est $\begin{pmatrix} 0 & 3 \\ 0 & 0 \end{pmatrix}$. Elle écrase tout le plan sur l'axe x.

**Méthode à retenir :** une transformation est linéaire quand chaque composante du résultat est une combinaison de $x$ et $y$, sans constante ajoutée, sans produit ni puissance.
