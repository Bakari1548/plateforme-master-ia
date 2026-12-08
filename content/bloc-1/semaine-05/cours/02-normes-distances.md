# Normes L1, L2 et distances

Durée : 70 min

## Pour commencer : trois questions de rappel

1. Combien vaut le produit scalaire $(1, 2) \cdot (3, 4)$ (cours 1) ?
2. Quel lien y a-t-il entre $\vec{a} \cdot \vec{a}$ et la norme de $\vec{a}$ (cours 1) ?
3. Entre la moyenne et la médiane, laquelle est la plus sensible aux valeurs extrêmes (semaine 1, cours 8) ?

## Objectifs du cours

- Calculer trois normes d'un vecteur : L2 (euclidienne), L1 (Manhattan) et L∞ (maximum).
- Reconnaître leur « boule unité », et ce que chacune mesure.
- Calculer la distance entre deux points, et normaliser un vecteur.
- Comprendre pourquoi il faut mettre les données à la même échelle avant de calculer des distances.

## Pourquoi c'est utile en IA

Beaucoup d'algorithmes reposent sur une distance. La méthode des **plus proches voisins** classe un exemple d'après les exemples les plus proches ; l'algorithme des **k-moyennes** regroupe les points autour de centres ; un moteur de recherche renvoie les documents les plus proches d'une requête. Le choix de la norme change le résultat. Les normes servent aussi à mesurer l'erreur d'un modèle (erreur absolue moyenne, erreur quadratique moyenne) et à le **régulariser**, c'est-à-dire à l'empêcher d'avoir des poids trop grands : la régularisation L1 et la régularisation L2, que vous verrez au bloc 2, portent le nom de ces normes.

## Trois façons de mesurer une longueur

Une **norme** associe à chaque vecteur un nombre positif, sa « longueur ». Il en existe plusieurs, et chacune correspond à une façon de se déplacer.

| Norme            | Formule                                            | Pour $(3, 4)$       | Image                              |
| ---------------- | -------------------------------------------------- | ------------------- | ---------------------------------- |
| L2 (euclidienne) | $\sqrt{x_1^2 + \cdots + x_n^2}$                    | $\sqrt{9 + 16} = 5$ | à vol d'oiseau                     |
| L1 (Manhattan)   | $\lvert x_1\rvert + \cdots + \lvert x_n\rvert$     | $3 + 4 = 7$         | en taxi, dans une ville quadrillée |
| L∞ (maximum)     | $\max(\lvert x_1\rvert, \ldots, \lvert x_n\rvert)$ | $\max(3, 4) = 4$    | la plus grande composante          |

La **norme L2** est celle que vous connaissez : la longueur de la flèche, donnée par Pythagore. C'est la norme utilisée par défaut quand on écrit $\|\vec{x}\|$ sans précision, et c'est elle qui vérifie $\|\vec{x}\|^2 = \vec{x} \cdot \vec{x}$.

La **norme L1** additionne les valeurs absolues. Imaginez un taxi dans une ville aux rues à angle droit, comme les blocs du Plateau à Dakar : pour aller de 3 rues à l'est et 4 rues au nord, il roule $3 + 4 = 7$ blocs, quel que soit son trajet, alors que l'oiseau vole 5 blocs.

La **norme L∞** ne garde que la plus grande composante. C'est la distance pour un roi aux échecs, qui avance d'une case dans n'importe quelle direction, diagonales comprises : pour aller 3 cases à droite et 4 vers le haut, il lui faut 4 coups.

**Exemple résolu.** Pour $\vec{x} = (1, -2, 2)$ : $\|\vec{x}\|_2 = \sqrt{1 + 4 + 4} = 3$, $\|\vec{x}\|*1 = 1 + 2 + 2 = 5$, $\|\vec{x}\|*\infty = 2$. On a toujours $\|\vec{x}\|_\infty \leq \|\vec{x}\|_2 \leq \|\vec{x}\|_1$.

## Les boules unités : à quoi ressemble « une longueur de 1 » ?

L'ensemble des vecteurs de norme 1 dessine la forme d'une norme. Pour L2, c'est le cercle habituel. Pour L1, c'est un losange : $|x| + |y| = 1$. Pour L∞, c'est un carré : le plus grand de $|x|$ et $|y|$ vaut 1.

![À gauche, les trois boules unités dans le plan : un losange pour L1, un cercle pour L2, un carré pour L∞. À droite, un quadrillage de rues : le trajet en taxi de longueur 7 et le vol d'oiseau de longueur 5 entre les mêmes points.](images/normes.svg "Trois normes, trois formes : losange pour L1, cercle pour L2, carré pour L∞. En ville, le taxi parcourt 7 blocs là où l'oiseau en vole 5.")

La pointe du losange L1 sur les axes explique une propriété que vous retrouverez au bloc 2 : la régularisation L1 pousse beaucoup de poids d'un modèle à valoir exactement 0.

## Ce qu'une norme doit respecter

Toutes ces normes vérifient les mêmes règles, qui définissent ce qu'est une norme :

1. $\|\vec{x}\| \geq 0$, et $\|\vec{x}\| = 0$ seulement pour le vecteur nul ;
2. $\|k\vec{x}\| = |k|\,\|\vec{x}\|$ : doubler un vecteur double sa longueur ;
3. $\|\vec{x} + \vec{y}\| \leq \|\vec{x}\| + \|\vec{y}\|$ : l'**inégalité triangulaire**, « la ligne droite est le plus court chemin ».

## Distances et normalisation

La **distance** entre deux points est la norme de leur différence :

$$
d(\vec{a}, \vec{b}) = \|\vec{a} - \vec{b}\|
$$

**Exemple résolu.** $\vec{a} = (1, 2)$ et $\vec{b} = (4, 6)$. La différence vaut $(3, 4)$, donc la distance L2 vaut 5, la distance L1 vaut 7, et la distance L∞ vaut 4.

**Normaliser** un vecteur, c'est le diviser par sa norme pour obtenir un vecteur de longueur 1, de même direction : $\dfrac{\vec{x}}{\|\vec{x}\|}$. Pour $(3, 4)$, on obtient $(0{,}6;\ 0{,}8)$. Avec des vecteurs normalisés, la similarité cosinus du cours 1 devient un simple produit scalaire, ce qui accélère énormément les moteurs de recherche.

> **À vous (1).** Calculez les trois distances entre $(2, -1, 3)$ et $(0, 1, 2)$.

## L1 ou L2 pour mesurer une erreur ?

Un modèle fait des prédictions, et on mesure ses erreurs. Supposons quatre erreurs : $1$, $1$, $1$ et $10$.

- L'**erreur absolue moyenne** (MAE), version L1 : $\frac{1 + 1 + 1 + 10}{4} = 3{,}25$.
- La **racine de l'erreur quadratique moyenne** (RMSE), version L2 : $\sqrt{\frac{1 + 1 + 1 + 100}{4}} \approx 5{,}07$.

En élevant au carré, la version L2 donne beaucoup plus de poids à la grosse erreur. Comme la moyenne face à la médiane, **L2 est sensible aux valeurs extrêmes, L1 l'est beaucoup moins**. Selon qu'une grosse erreur est grave ou simplement accidentelle, on choisira l'une ou l'autre.

## Le piège des échelles

Trois clients sont décrits par leur âge (en années) et leur salaire mensuel (en francs CFA) :

| Client | Âge | Salaire |
| ------ | --- | ------- |
| A      | 25  | 300 000 |
| B      | 60  | 310 000 |
| C      | 26  | 400 000 |

Avec la distance L2, $d(A, B) \approx 10\,000$ et $d(A, C) \approx 100\,000$ : A serait dix fois plus proche de B, qui a 35 ans de plus, que de C, qui a presque son âge. Le salaire, exprimé en centaines de milliers, écrase complètement l'âge. Avant de calculer des distances, on met donc chaque colonne à la même échelle, par exemple en la **standardisant** (moyenne 0, écart-type 1), comme à la semaine 2.

> **À vous (2).** Si l'on exprimait le salaire en millions de francs CFA (0,3 ; 0,31 ; 0,4), quel client serait le plus proche de A ?

## En Python

```python
import numpy as np

x = np.array([3, 4])
print(np.linalg.norm(x))              # 5.0 : L2 par défaut
print(np.linalg.norm(x, ord=1))       # 7.0
print(np.linalg.norm(x, ord=np.inf))  # 4.0

a, b = np.array([1, 2]), np.array([4, 6])
print(np.linalg.norm(a - b))          # 5.0 : distance euclidienne

print(x / np.linalg.norm(x))          # [0.6 0.8] : vecteur normalisé

erreurs = np.array([1, 1, 1, 10])
print(np.abs(erreurs).mean())         # 3.25 : MAE
print(np.sqrt((erreurs**2).mean()))   # environ 5.07 : RMSE
```

## À retenir

- $\|\vec{x}\|_2 = \sqrt{\sum x_i^2}$ (vol d'oiseau), $\|\vec{x}\|_1 = \sum |x_i|$ (taxi), $\|\vec{x}\|_\infty = \max |x_i|$.
- Boules unités : cercle pour L2, losange pour L1, carré pour L∞.
- Distance : $d(\vec{a}, \vec{b}) = \|\vec{a} - \vec{b}\|$. Normaliser : diviser par la norme.
- L2 amplifie les grosses erreurs, L1 est plus robuste.
- Avant de calculer des distances, mettre les colonnes à la même échelle.

## Réponses

**Questions de rappel.**

1. $1 \times 3 + 2 \times 4 = 11$.
2. $\vec{a} \cdot \vec{a} = \|\vec{a}\|^2$.
3. La moyenne.

**À vous (1).** La différence vaut $(2, -2, 1)$. Distance L2 : $\sqrt{4 + 4 + 1} = 3$. Distance L1 : $2 + 2 + 1 = 5$. Distance L∞ : $2$.

**À vous (2).** Avec les salaires en millions, $d(A, B) = \sqrt{35^2 + 0{,}01^2} \approx 35$ et $d(A, C) = \sqrt{1^2 + 0{,}1^2} \approx 1{,}005$ : c'est maintenant C le plus proche, et c'est l'âge qui domine. Changer d'unité suffit à changer la réponse, d'où l'intérêt de standardiser.
