# Rang, noyau et image

Durée : 60 min

## Pour commencer : trois questions de rappel

1. Qu'est-ce que l'espace engendré par une famille de vecteurs (semaine 3, cours 2) ?
2. Que mesure `np.linalg.matrix_rank` (semaine 3, cours 3) ?
3. Quel est le déterminant de $\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$, et qu'en conclut-on (cours 4) ?

## Objectifs du cours

- Définir l'**image** et le **noyau** d'une matrice, et les voir sur un dessin.
- Calculer le rang, une base de l'image et une base du noyau d'une petite matrice.
- Utiliser le **théorème du rang** pour vérifier ses calculs.
- Relier tout cela aux systèmes : quand ont-ils une solution, et combien ?

## Pourquoi c'est utile en IA

Le rang dit combien de directions **vraiment différentes** une matrice contient. Une matrice de données de rang faible contient des informations redondantes : c'est ce qu'exploitent la réduction de dimension (semaine 6) et la compression. Et une technique très utilisée pour adapter les grands modèles de langage, **LoRA** (bloc 5), consiste justement à ajouter à une énorme matrice de poids une correction de **rang très faible**, peu coûteuse à apprendre.

## L'image : tout ce que la matrice peut atteindre

L'**image** de $A$, notée $\mathrm{Im}(A)$, est l'ensemble de tous les vecteurs $A\vec{x}$ obtenus quand $\vec{x}$ parcourt tout l'espace.

Comme $A\vec{x}$ est une combinaison des colonnes de $A$ (cours 1), **l'image est l'espace engendré par les colonnes de $A$**. C'est un sous-espace (semaine 3, cours 5).

Le **rang** de $A$ est la dimension de son image : le nombre de colonnes **indépendantes**, c'est-à-dire le nombre de directions que la matrice peut atteindre.

## Le noyau : tout ce que la matrice écrase sur zéro

Le **noyau** de $A$, noté $\mathrm{Ker}(A)$ (de l'allemand _Kern_), est l'ensemble des vecteurs envoyés sur le vecteur nul :

$$
\mathrm{Ker}(A) = \{\vec{x} \ :\ A\vec{x} = \vec{0}\}
$$

C'est aussi un sous-espace : il contient toujours $\vec{0}$, et si $A\vec{u} = \vec{0}$ et $A\vec{v} = \vec{0}$, alors $A(\vec{u} + \vec{v}) = \vec{0}$. Le noyau mesure **ce que la matrice détruit** : toute direction du noyau est écrasée, et l'information qu'elle portait est perdue.

## Exemple résolu : une matrice qui écrase le plan

Reprenons $A = \begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$, de déterminant nul.

**L'image.** Les colonnes $(1, 2)$ et $(2, 4)$ sont colinéaires : elles n'engendrent qu'une droite, celle de direction $(1, 2)$, d'équation $y = 2x$. Le rang vaut 1.

**Le noyau.** On résout $A\vec{x} = \vec{0}$ :

$$
\begin{cases} x + 2y = 0 \\ 2x + 4y = 0 \end{cases}
$$

La deuxième équation est le double de la première. Il reste $x + 2y = 0$, soit $x = -2y$. En posant $y = t$ : les solutions sont $t\,(-2, 1)$. Le noyau est la droite de direction $(-2, 1)$, de dimension 1.

**Vérification.** $A\,(-2, 1) = (1 \times (-2) + 2 \times 1,\ 2 \times (-2) + 4 \times 1) = (0, 0)$ ✓.

![À gauche, le plan de départ avec la droite du noyau x + 2y = 0 et trois vecteurs u, v, w ; w est sur le noyau. À droite, l'arrivée : Au = (1, 2) et Av = (2, 4) tombent sur la droite y = 2x, et Aw tombe sur l'origine.](images/noyau-image.svg "A écrase la droite du noyau sur l'origine et envoie tout le plan sur une seule droite : son image.")

Sur le dessin, toute une droite du départ (le noyau) disparaît en un seul point, et tout le plan d'arrivée se réduit à une droite (l'image). On a perdu une dimension.

## Le théorème du rang

Pour une matrice à $n$ colonnes :

$$
\mathrm{rang}(A) + \dim \mathrm{Ker}(A) = n
$$

Il se lit comme un bilan : sur les $n$ dimensions de départ, certaines survivent (le rang, ce qui arrive dans l'image) et les autres sont écrasées (la dimension du noyau). Dans l'exemple : $1 + 1 = 2$ ✓.

**Exemple en dimension 3.** $A = \begin{pmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \\ 7 & 8 & 9 \end{pmatrix}$. Le pivot de Gauss donne deux lignes non nulles et une ligne nulle : le rang vaut 2. Le théorème annonce donc un noyau de dimension $3 - 2 = 1$, une droite. Elle est dirigée par $(1, -2, 1)$ : vérifiez que $1 - 4 + 3 = 0$, $4 - 10 + 6 = 0$ et $7 - 16 + 9 = 0$.

> **À vous (1).** Une matrice de taille $3 \times 5$ (3 lignes, 5 colonnes) a un rang égal à 3. Quelle est la dimension de son noyau ?

## Ce que cela dit des systèmes

Pour le système $A\vec{x} = \vec{b}$ :

1. **Existe-t-il une solution ?** Oui exactement quand $\vec{b}$ est dans l'image de $A$ : il faut pouvoir fabriquer $\vec{b}$ avec les colonnes.
2. **Combien ?** Si $\vec{x}_0$ est une solution, **toutes** les solutions s'écrivent $\vec{x}_0 + \vec{n}$, où $\vec{n}$ parcourt le noyau. En effet, $A(\vec{x}_0 + \vec{n}) = A\vec{x}_0 + A\vec{n} = \vec{b} + \vec{0} = \vec{b}$.

Donc la solution est **unique** exactement quand le noyau se réduit à $\{\vec{0}\}$.

**Exemple.** Avec $A = \begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$ et $\vec{b} = (3, 6)$ : $\vec{b}$ est sur la droite $y = 2x$, donc dans l'image. Une solution évidente est $\vec{x}_0 = (3, 0)$, et toutes les solutions sont $(3, 0) + t\,(-2, 1) = (3 - 2t,\ t)$. On retrouve l'infinité de solutions du cours 3.

## Le grand résumé pour une matrice carrée

Pour une matrice carrée $A$ de taille $n \times n$, toutes ces phrases sont équivalentes : si l'une est vraie, toutes le sont.

| Énoncé                               | Énoncé équivalent                                              |
| ------------------------------------ | -------------------------------------------------------------- |
| $A$ est inversible                   | $\det A \neq 0$                                                |
| $\mathrm{rang}(A) = n$               | $\mathrm{Ker}(A) = \{\vec{0}\}$                                |
| les colonnes de $A$ forment une base | $A\vec{x} = \vec{b}$ a une solution unique pour tout $\vec{b}$ |

C'est le fil qui relie toute la semaine 3 et toute la semaine 4.

## Avec NumPy

```python
import numpy as np

A = np.array([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
print(np.linalg.matrix_rank(A))    # 2
print(A @ np.array([1, -2, 1]))    # [0 0 0] : (1, -2, 1) est dans le noyau

# SciPy calcule directement une base du noyau (déjà installé sur Colab ; en local : pip install scipy)
from scipy.linalg import null_space
print(null_space(A).round(3).ravel())   # proportionnel à (1, -2, 1)
```

`null_space` renvoie un vecteur de longueur 1, donc proportionnel à $(1, -2, 1)$, et éventuellement de signe opposé : toute la droite est le noyau, n'importe quel vecteur non nul de cette droite en est une base.

## À retenir

- $\mathrm{Im}(A)$ = espace engendré par les colonnes ; $\mathrm{rang}(A)$ = sa dimension = nombre de colonnes indépendantes.
- $\mathrm{Ker}(A) = \{\vec{x} : A\vec{x} = \vec{0}\}$ : ce que la matrice écrase ; on le trouve avec le pivot de Gauss.
- Théorème du rang : $\mathrm{rang}(A) + \dim\mathrm{Ker}(A)$ = nombre de colonnes.
- $A\vec{x} = \vec{b}$ a une solution si $\vec{b} \in \mathrm{Im}(A)$ ; toutes les solutions sont $\vec{x}_0 + \mathrm{Ker}(A)$.
- Matrice carrée : inversible ⇔ $\det \neq 0$ ⇔ rang maximal ⇔ noyau réduit à $\{\vec{0}\}$.

## Réponses

**Questions de rappel.**

1. L'ensemble de toutes les combinaisons linéaires de ces vecteurs.
2. Le nombre maximal de colonnes linéairement indépendantes, c'est-à-dire le nombre de directions différentes.
3. $1 \times 4 - 2 \times 2 = 0$ : la matrice n'est pas inversible, elle écrase le plan sur une droite.

**À vous (1).** Le théorème du rang porte sur le nombre de **colonnes**, ici 5 : $3 + \dim\mathrm{Ker} = 5$, donc le noyau est de dimension 2.
