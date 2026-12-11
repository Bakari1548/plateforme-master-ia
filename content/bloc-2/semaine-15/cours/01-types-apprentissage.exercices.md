## Exercice 1 — Reconnaître le type de problème (guidé)

Pour chaque situation, dites s'il s'agit d'apprentissage supervisé (régression ou classification), non supervisé, auto-supervisé ou par renforcement. Précisez ce que seraient $X$ et $y$ quand il y en a.

1. Prédire la quantité de pluie (en mm) qui tombera demain à partir des mesures météo des sept derniers jours.
2. Regrouper les articles d'un site d'information en grands thèmes, sans liste de thèmes préalable.
3. Apprendre à un robot aspirateur à nettoyer une pièce le plus vite possible.
4. Reconnaître le chiffre écrit sur une image de $28 \times 28$ pixels, à partir de 60 000 images annotées.
5. Apprendre des représentations d'images en masquant une partie de chaque image et en demandant de la reconstituer.

### Correction

1. Supervisé, **régression** : $X$ contient les mesures des sept derniers jours, $y$ la pluie du lendemain (un nombre).
2. **Non supervisé** (partitionnement) : $X$ décrit les articles (par exemple leurs mots), il n'y a pas de $y$.
3. **Par renforcement** : le robot agit, et reçoit une récompense liée à la surface nettoyée et au temps passé.
4. Supervisé, **classification** à 10 classes : $X$ contient les 784 pixels, $y$ le chiffre de 0 à 9.
5. **Auto-supervisé** : la « réponse » (la partie masquée) vient de l'image elle-même ; aucune annotation n'est nécessaire.

## Exercice 2 — Deux modèles sur les vins (à compléter)

Le jeu de données `load_wine` décrit 178 vins italiens par 13 mesures chimiques, et leur cépage d'origine (3 classes).

1. Combien de lignes et de colonnes a $X$ ? Combien de vins dans chaque classe ?
2. Complétez le code, qui entraîne deux modèles différents avec la même interface et mesure la proportion de bonnes réponses **sur les données d'entraînement** :

```python
import numpy as np
from sklearn.datasets import load_wine
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier

X, y = load_wine(return_X_y=True)
print(X.shape, np.bincount(y))
for modele in [KNeighborsClassifier(n_neighbors=5), DecisionTreeClassifier(random_state=0)]:
    ...                                          # entraîner le modèle
    print(type(modele).__name__, modele.score(X, y))
```

3. L'arbre de décision obtient 100 %. Peut-on en conclure qu'il classera parfaitement de nouveaux vins ?

### Correction

1. $X$ a 178 lignes et 13 colonnes ; les classes comptent 59, 71 et 48 vins.
2. `modele.fit(X, y)`. On obtient environ 0,787 pour les 5 plus proches voisins et 1,0 pour l'arbre.
3. Non. Le score est mesuré sur les vins qui ont servi à l'entraînement : un arbre assez profond peut les apprendre par cœur. Il faut évaluer le modèle sur des vins qu'il n'a jamais vus (cours 2 et 4). Le score modeste des voisins vient aussi de variables à des échelles très différentes, qu'il faudrait standardiser (cours 5).

## Exercice 3 — Combien de groupes ? (libre)

Sur les 150 iris, sans utiliser les espèces :

1. Appliquez `KMeans(n_clusters=k, n_init=10, random_state=0)` pour $k = 2, 3, 4$ et affichez l'**inertie** (`inertia_`), la somme des carrés des distances de chaque point au centre de son groupe.
2. Pourquoi l'inertie diminue-t-elle toujours quand $k$ augmente ? Peut-on choisir $k$ en minimisant l'inertie ?
3. Affichez les centres des 3 groupes. Lequel correspond aux setosa ? À quoi le reconnaissez-vous ?

### Correction

1. Environ 152,3, 78,9 et 57,2.
2. Avec plus de groupes, chaque point peut être plus proche d'un centre ; avec $k = 150$, l'inertie serait nulle. Minimiser l'inertie n'a donc pas de sens : on cherche plutôt un « coude », où l'inertie cesse de baisser fortement (ici, entre 2 et 3), ou d'autres critères vus à la semaine 20. C'est une difficulté générale du non supervisé : sans étiquettes, il n'y a pas de score évident.
3. Le centre $(5{,}01 \,;\, 3{,}43 \,;\, 1{,}46 \,;\, 0{,}25)$ : de très petits pétales (1,46 cm de long, 0,25 cm de large), caractéristiques des setosa.
