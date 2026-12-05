# Systèmes linéaires et pivot de Gauss

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Comment s'écrit le système $\begin{cases} 2x + y = 5 \\ x - y = 1 \end{cases}$ sous la forme $A\vec{x} = \vec{b}$ ?
2. Que signifie « $\vec{b}$ appartient à l'espace engendré par les colonnes de $A$ » (semaine 3, cours 2) ?
3. Quelle fonction NumPy résout $A\vec{x} = \vec{b}$ (semaine 2, cours 3) ?

## Objectifs du cours

- Voir un système linéaire de trois façons : des équations, des droites qui se croisent, une combinaison de colonnes.
- Savoir qu'un système a **une**, **aucune** ou **une infinité** de solutions, et reconnaître chaque cas.
- Résoudre un système à la main par le **pivot de Gauss**, étape par étape.
- Coder le pivot de Gauss et le comparer à `np.linalg.solve`.

## Pourquoi c'est utile en IA

La régression linéaire, première méthode d'apprentissage que vous coderez (semaine 5), revient à résoudre un système linéaire. Plus largement, résoudre $A\vec{x} = \vec{b}$ est l'opération de base du calcul scientifique, et le pivot de Gauss est l'algorithme qui se cache derrière `np.linalg.solve`. Le coder une fois vous fera comprendre ce que la bibliothèque fait pour vous, et quand elle peut échouer.

## Trois façons de voir le même système

Prenons le système :

$$
\begin{cases} x + y = 2 \\ x - y = 0 \end{cases}
$$

1. **Les équations** : on cherche les nombres $x$ et $y$ qui vérifient les deux égalités à la fois.
2. **Les droites** : chaque équation est une droite du plan. Les solutions sont les points communs aux deux droites. Ici, elles se croisent au point $(1, 1)$.
3. **Les colonnes** : le système s'écrit $x \begin{pmatrix} 1 \\ 1 \end{pmatrix} + y \begin{pmatrix} 1 \\ -1 \end{pmatrix} = \begin{pmatrix} 2 \\ 0 \end{pmatrix}$. Résoudre, c'est trouver les coefficients qui fabriquent $\vec{b}$ avec les colonnes de $A$ (semaine 3, cours 2). Ici, $1 \cdot (1, 1) + 1 \cdot (1, -1) = (2, 0)$.

Ces trois regards disent la même chose, et chacun aide à sa manière : les équations pour calculer, les droites pour voir, les colonnes pour comprendre quand une solution existe.

## Une, aucune ou une infinité de solutions

Avec deux équations à deux inconnues, deux droites du plan peuvent :

- **se couper en un point** : une seule solution ;
- **être parallèles et distinctes** : aucune solution ;
- **être confondues** : une infinité de solutions, tous les points de la droite.

![Trois panneaux : deux droites qui se coupent au point (1, 1) ; deux droites parallèles x + y = 2 et 2x + 2y = 5 qui ne se rencontrent jamais ; deux équations x + y = 2 et 3x + 3y = 6 qui décrivent la même droite.](images/trois-cas.svg 'Un système de deux équations à deux inconnues : une solution, aucune, ou une infinité.')

Regardez le système $\begin{cases} x + y = 2 \\ 2x + 2y = 5 \end{cases}$. En divisant la deuxième équation par 2, on obtient $x + y = 2{,}5$ : impossible d'avoir à la fois $x + y = 2$ et $x + y = 2{,}5$. Les droites sont parallèles. Avec $3x + 3y = 6$, au contraire, la deuxième équation est la première multipliée par 3 : elle n'apporte rien de nouveau.

Il n'existe pas d'autre possibilité : un système linéaire n'a **jamais exactement deux solutions**. S'il en a deux, il en a une infinité (tout le segment qui les relie, et au-delà).

## Le pivot de Gauss

Avec trois inconnues ou plus, dessiner ne suffit plus. Le **pivot de Gauss** est une méthode systématique, qui marche quelle que soit la taille du système.

**Les trois opérations autorisées.** Elles transforment le système sans changer ses solutions :

1. échanger deux lignes ;
2. multiplier une ligne par un nombre **non nul** ;
3. ajouter à une ligne un multiple d'une autre ligne.

**Le but.** Obtenir un système **en escalier**, où chaque ligne a une inconnue de moins que la précédente. On le résout ensuite en **remontant**, de la dernière ligne à la première.

Pour aller vite, on écrit seulement les coefficients, dans une **matrice augmentée** : la matrice $A$, une barre, puis le second membre $\vec{b}$.

**Exemple résolu.** Résolvons :

$$
\begin{cases} x + y + z = 6 \\ 2x + y - z = 1 \\ x - y + 2z = 5 \end{cases}
\qquad \longrightarrow \qquad
\left(\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 2 & 1 & -1 & 1 \\ 1 & -1 & 2 & 5 \end{array}\right)
$$

**Étape 1 : éliminer $x$ des lignes 2 et 3.** Le **pivot** est le 1 en haut à gauche. On fait $L_2 \leftarrow L_2 - 2L_1$ (pour annuler le 2) et $L_3 \leftarrow L_3 - L_1$ (pour annuler le 1) :

$$
\left(\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 0 & -1 & -3 & -11 \\ 0 & -2 & 1 & -1 \end{array}\right)
$$

Détail du calcul de la nouvelle ligne 2 : $(2, 1, -1 \mid 1) - 2 \times (1, 1, 1 \mid 6) = (0, -1, -3 \mid -11)$.

**Étape 2 : éliminer $y$ de la ligne 3.** Le nouveau pivot est le $-1$ de la ligne 2. On fait $L_3 \leftarrow L_3 - 2L_2$ :

$$
\left(\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 0 & -1 & -3 & -11 \\ 0 & 0 & 7 & 21 \end{array}\right)
$$

Détail : $(0, -2, 1 \mid -1) - 2 \times (0, -1, -3 \mid -11) = (0, 0, 7 \mid 21)$. Le système est en escalier.

**Étape 3 : remonter.**

- Ligne 3 : $7z = 21$, donc $z = 3$.
- Ligne 2 : $-y - 3z = -11$, soit $-y - 9 = -11$, donc $y = 2$.
- Ligne 1 : $x + y + z = 6$, soit $x + 2 + 3 = 6$, donc $x = 1$.

**Vérification** dans le système de départ : $1 + 2 + 3 = 6$ ✓, $2 + 2 - 3 = 1$ ✓, $1 - 2 + 6 = 5$ ✓. Vérifier n'est jamais du temps perdu : une erreur de signe arrive vite.

**Et si un pivot est nul ?** Si la case du pivot vaut 0, on échange la ligne avec une ligne plus bas dont le coefficient n'est pas nul. Sur ordinateur, on choisit même systématiquement le coefficient **le plus grand en valeur absolue** (le _pivot partiel_) : diviser par un nombre minuscule amplifie les erreurs d'arrondi.

> **À vous (1).** Résolvez par le pivot de Gauss $\begin{cases} 2x + y = 5 \\ x - y = 1 \end{cases}$. Commencez par échanger les deux lignes pour avoir un pivot égal à 1.

## Reconnaître les cas « aucune » et « une infinité » dans l'escalier

Le pivot de Gauss détecte aussi les cas particuliers. Regardez la dernière ligne de l'escalier :

- une ligne $(0 \;\; 0 \;\; \ldots \;\; 0 \mid c)$ avec $c \neq 0$ dit $0 = c$ : c'est impossible, il n'y a **aucune solution** ;
- une ligne entièrement nulle $(0 \;\; \ldots \;\; 0 \mid 0)$ dit $0 = 0$ : elle n'apporte rien. Il reste alors moins d'équations utiles que d'inconnues, et une inconnue au moins est **libre** : **une infinité de solutions**.

**Exemple.** $\begin{cases} x + 2y = 3 \\ 2x + 4y = 6 \end{cases}$ : $L_2 \leftarrow L_2 - 2L_1$ donne $(0 \;\; 0 \mid 0)$. Il reste $x + 2y = 3$ : on choisit $y = t$ librement, et $x = 3 - 2t$. Les solutions sont tous les points $(3 - 2t,\ t)$. Avec $2x + 4y = 7$ à la place, on aurait obtenu $(0 \;\; 0 \mid 1)$ : aucune solution.

## Coder le pivot de Gauss

```python
import numpy as np

def gauss(A, b):
    """Résout Ax = b par le pivot de Gauss (A carrée et inversible)."""
    M = np.column_stack([A, b]).astype(float)   # matrice augmentée
    n = len(b)
    for k in range(n):
        p = k + np.argmax(np.abs(M[k:, k]))    # pivot partiel : le plus grand en valeur absolue
        M[[k, p]] = M[[p, k]]                  # échange des lignes k et p
        for i in range(k + 1, n):
            M[i] -= M[i, k] / M[k, k] * M[k]   # annule le coefficient sous le pivot
    x = np.zeros(n)
    for i in range(n - 1, -1, -1):             # remontée
        x[i] = (M[i, -1] - M[i, i + 1:n] @ x[i + 1:]) / M[i, i]
    return x

A = np.array([[1, 1, 1], [2, 1, -1], [1, -1, 2]])
b = np.array([6, 1, 5])
print(gauss(A, b))              # [1. 2. 3.]
print(np.linalg.solve(A, b))    # [1. 2. 3.]
```

Ligne par ligne : la boucle sur `k` descend l'escalier, la boucle intérieure annule les coefficients sous chaque pivot, puis la dernière boucle remonte en calculant les inconnues de la dernière à la première.

## À retenir

- Un système linéaire s'écrit $A\vec{x} = \vec{b}$ ; il a une, aucune ou une infinité de solutions, jamais exactement deux.
- Pivot de Gauss : échanger des lignes, multiplier une ligne par un nombre non nul, ajouter un multiple d'une ligne à une autre, jusqu'à un escalier ; puis remonter.
- Dans l'escalier, une ligne $(0 \ldots 0 \mid c \neq 0)$ signale aucune solution, une ligne nulle une inconnue libre.
- Toujours vérifier la solution dans le système de départ ; sur ordinateur, utiliser `np.linalg.solve`.

## Réponses

**Questions de rappel.**

1. $A = \begin{pmatrix} 2 & 1 \\ 1 & -1 \end{pmatrix}$, $\vec{x} = \begin{pmatrix} x \\ y \end{pmatrix}$, $\vec{b} = \begin{pmatrix} 5 \\ 1 \end{pmatrix}$.
2. $\vec{b}$ s'écrit comme combinaison linéaire des colonnes de $A$ : c'est exactement dire que le système $A\vec{x} = \vec{b}$ a une solution.
3. `np.linalg.solve(A, b)`.

**À vous (1).** Après échange : $\left(\begin{array}{cc|c} 1 & -1 & 1 \\ 2 & 1 & 5 \end{array}\right)$. $L_2 \leftarrow L_2 - 2L_1$ donne $(0 \;\; 3 \mid 3)$, donc $y = 1$, puis $x - 1 = 1$, donc $x = 2$. Vérification : $2 \times 2 + 1 = 5$ ✓ et $2 - 1 = 1$ ✓.
