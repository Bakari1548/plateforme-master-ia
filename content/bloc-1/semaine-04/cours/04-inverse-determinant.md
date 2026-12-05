# Inverse et déterminant

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Que fait la projection $\begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$ au plan (cours 1) ?
2. Que représente le produit $AB$ en termes de transformations (cours 2) ?
3. Deux vecteurs du plan forment-ils une famille libre quand ils sont colinéaires (semaine 3, cours 3) ?

## Objectifs du cours

- Comprendre l'inverse d'une matrice comme la transformation qui **défait** ce qu'elle a fait.
- Calculer le déterminant d'une matrice $2 \times 2$ et $3 \times 3$, et l'interpréter comme un **facteur d'aire** (ou de volume).
- Savoir qu'une matrice est inversible exactement quand son déterminant n'est pas nul.
- Calculer l'inverse d'une matrice $2 \times 2$ avec la formule, et savoir pourquoi on utilise `solve` plutôt que `inv` en pratique.

## Pourquoi c'est utile en IA

Le déterminant dit si une transformation **perd de l'information** : quand il vaut 0, plusieurs entrées différentes donnent la même sortie, et on ne peut plus revenir en arrière. Cette idée revient partout : une matrice de caractéristiques redondantes rend la régression instable (semaine 5) ; la loi normale multivariée utilise le déterminant d'une matrice de covariance (semaine 10) ; certains modèles génératifs, les _normalizing flows_, reposent sur des transformations inversibles et sur leur déterminant.

## L'inverse : défaire une transformation

L'**inverse** d'une matrice carrée $A$, notée $A^{-1}$, est la matrice qui annule l'effet de $A$ :

$$
A^{-1}A = AA^{-1} = I
$$

Appliquer $A$ puis $A^{-1}$ ramène chaque vecteur à sa place.

| Transformation         | Inverse                                        | Existe ? |
| ---------------------- | ---------------------------------------------- | -------- |
| Rotation de $\theta$   | rotation de $-\theta$                          | oui      |
| Étirement ×2 en x      | étirement ×0,5 en x                            | oui      |
| Symétrie               | la même symétrie (la refaire ramène au départ) | oui      |
| Projection sur l'axe x | aucune                                         | **non**  |

Pourquoi la projection n'a-t-elle pas d'inverse ? Elle envoie $(1, 2)$ et $(1, 5)$ sur le même point $(1, 0)$. En voyant $(1, 0)$, impossible de savoir d'où l'on venait : l'information sur $y$ est perdue. **Une matrice est inversible quand elle n'écrase pas l'espace.**

Une matrice qui n'a pas d'inverse est dite **singulière** (ou non inversible).

## Le déterminant : de combien les aires sont-elles multipliées ?

Une matrice transforme le carré unité, d'aire 1, en un parallélogramme construit sur ses deux colonnes. Le **déterminant** de $A$ mesure l'aire de ce parallélogramme, avec un signe :

$$
\det \begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc
$$

Et comme la transformation est linéaire, **toutes** les aires sont multipliées par le même facteur $|\det A|$ : un disque d'aire 3 devient une forme d'aire $3\,|\det A|$.

![Trois panneaux : le carré unité d'aire 1 ; son image par la matrice A, un parallélogramme d'aire 5 ; son image par la matrice B, écrasée sur une droite, d'aire 0.](images/determinant.svg "Le déterminant est l'aire de l'image du carré unité : 5 pour A, 0 pour B, dont les colonnes sont alignées.")

**Exemples résolus.**

- $A = \begin{pmatrix} 3 & 1 \\ 1 & 2 \end{pmatrix}$ : $\det A = 3 \times 2 - 1 \times 1 = 5$. Toutes les aires sont multipliées par 5.
- $B = \begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$ : $\det B = 1 \times 4 - 2 \times 2 = 0$. Les colonnes $(1, 2)$ et $(2, 4)$ sont alignées : le carré est écrasé sur une droite, d'aire nulle.
- La rotation de 90° : $\det = 0 \times 0 - (-1) \times 1 = 1$. Une rotation ne change pas les aires.

**Que veut dire un déterminant négatif ?** La symétrie $\begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$ a pour déterminant $-1$ : elle garde les aires, mais **retourne** le plan, comme un miroir (une main droite devient une main gauche). Le signe indique l'orientation, la valeur absolue le facteur d'aire.

## Le lien fondamental

Les trois phrases suivantes disent la même chose, pour une matrice carrée $A$ :

1. $\det A \neq 0$ ;
2. $A$ est inversible ;
3. les colonnes de $A$ forment une famille libre (semaine 3).

Et quand $\det A = 0$ : l'espace est écrasé, $A$ n'a pas d'inverse, et ses colonnes sont liées.

> **À vous (1).** Pour quelle valeur de $k$ la matrice $\begin{pmatrix} 1 & k \\ 3 & 6 \end{pmatrix}$ n'est-elle pas inversible ? Que remarquez-vous alors sur ses colonnes ?

## La formule de l'inverse en dimension 2

Si $\det A = ad - bc \neq 0$ :

$$
A^{-1} = \frac{1}{ad - bc} \begin{pmatrix} d & -b \\ -c & a \end{pmatrix}
$$

Pour s'en souvenir : on **échange** les deux coefficients de la diagonale, on **change le signe** des deux autres, et on **divise** par le déterminant. On voit aussi pourquoi un déterminant nul empêche l'inverse : on ne peut pas diviser par 0.

**Exemple résolu.** $A = \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix}$ (la matrice du cours 1). $\det A = 2 - 1 = 1$, donc :

$$
A^{-1} = \begin{pmatrix} 1 & -1 \\ -1 & 2 \end{pmatrix}
$$

Vérification : $A^{-1}A = \begin{pmatrix} 1 \times 2 + (-1) \times 1 & 1 \times 1 + (-1) \times 1 \\ -1 \times 2 + 2 \times 1 & -1 \times 1 + 2 \times 1 \end{pmatrix} = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$ ✓.

## Le déterminant en dimension 3

En dimension 3, le déterminant mesure le **volume** du parallélépipède construit sur les trois colonnes. On le calcule en développant selon la première ligne :

$$
\det \begin{pmatrix} a & b & c \\ d & e & f \\ g & h & i \end{pmatrix} = a(ei - fh) - b(di - fg) + c(dh - eg)
$$

Chaque terme multiplie un coefficient de la première ligne par le déterminant $2 \times 2$ qui reste quand on barre sa ligne et sa colonne. Attention aux signes : $+$, $-$, $+$.

**Exemple résolu.**

$$
\det \begin{pmatrix} 2 & 0 & 1 \\ 1 & 3 & 2 \\ 1 & 1 & 2 \end{pmatrix} = 2(3 \times 2 - 2 \times 1) - 0 \times (\ldots) + 1(1 \times 1 - 3 \times 1) = 2 \times 4 + (-2) = 6
$$

Le 0 de la première ligne évite un calcul : on développe de préférence selon une ligne qui contient des zéros.

## Propriétés utiles

| Propriété                         | Interprétation                                                 |
| --------------------------------- | -------------------------------------------------------------- |
| $\det(AB) = \det A \times \det B$ | enchaîner deux transformations multiplie leurs facteurs d'aire |
| $\det(A^{-1}) = 1 / \det A$       | défaire un agrandissement par 5, c'est réduire par 5           |
| $(AB)^{-1} = B^{-1}A^{-1}$        | pour défaire « $B$ puis $A$ », on défait $A$ d'abord           |
| $\det I = 1$                      | l'identité ne change rien                                      |

## Résoudre avec l'inverse ? En théorie oui, en pratique non

Si $A$ est inversible, la solution de $A\vec{x} = \vec{b}$ est $\vec{x} = A^{-1}\vec{b}$ : il suffit de multiplier les deux membres par $A^{-1}$. C'est très utile **pour raisonner**. Mais pour **calculer**, on ne forme presque jamais $A^{-1}$ : `np.linalg.solve` applique directement le pivot de Gauss, ce qui demande environ trois fois moins de calculs et donne un résultat plus précis.

```python
import numpy as np

print(np.linalg.det(np.array([[3, 1], [1, 2]])))   # 5.000000000000001 : une infime erreur d'arrondi

A = np.array([[2, 1], [1, 1]])
print(np.linalg.inv(A))        # [[ 1. -1.] [-1.  2.]]

B = np.array([[1, 2], [2, 4]])
print(np.linalg.det(B))        # 0.0 : matrice singulière
# np.linalg.inv(B)             # erreur : LinAlgError: Singular matrix

b = np.array([3, 2])
print(np.linalg.solve(A, b))   # [1. 1.] : à préférer à inv(A) @ b
```

Notez le `5.000000000000001` au lieu de 5 : les nombres à virgule ne sont pas exacts sur ordinateur. Pour tester si un déterminant est nul, on compare donc sa valeur absolue à un petit seuil plutôt qu'à 0 exactement, ou on utilise le rang (cours 5).

## À retenir

- $A^{-1}$ défait $A$ : $A^{-1}A = I$. Une matrice qui écrase l'espace n'a pas d'inverse.
- $\det \begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc$ : facteur d'aire, avec un signe qui indique si le plan est retourné.
- $\det A \neq 0$ ⇔ $A$ inversible ⇔ colonnes libres.
- $A^{-1} = \frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$ ; $\det(AB) = \det A \det B$ ; $(AB)^{-1} = B^{-1}A^{-1}$.
- Pour résoudre un système, `np.linalg.solve` plutôt que `np.linalg.inv`.

## Réponses

**Questions de rappel.**

1. Elle écrase tout le plan sur l'axe x : chaque point $(x, y)$ va en $(x, 0)$.
2. « Appliquer $B$, puis $A$ ».
3. Non : deux vecteurs colinéaires forment une famille liée.

**À vous (1).** $\det = 1 \times 6 - k \times 3 = 6 - 3k$, qui s'annule pour $k = 2$. Les colonnes sont alors $(1, 3)$ et $(2, 6) = 2 \times (1, 3)$ : elles sont colinéaires, la matrice écrase le plan sur une droite.
