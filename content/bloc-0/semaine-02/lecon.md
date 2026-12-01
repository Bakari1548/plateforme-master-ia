## Objectifs de la semaine

- Créer, transformer et combiner des tableaux NumPy **sans écrire de boucle**.
- Comprendre le **broadcasting**, qui permet de calculer entre des tableaux de formes différentes.
- Découvrir les **vecteurs** et les **matrices** en vous appuyant sur le code : norme, produit scalaire, système d'équations.
- Charger, filtrer, regrouper et nettoyer un jeu de données avec **pandas**.
- Tracer les trois graphiques de base : courbe, histogramme, nuage de points.

## Pourquoi c'est utile en IA

Toutes les bibliothèques d'IA (scikit-learn, PyTorch, TensorFlow) parlent le langage de NumPy : un jeu de données y est un **tableau de nombres**, une ligne par exemple et une colonne par caractéristique. Et avant d'entraîner le moindre modèle, on passe beaucoup de temps à explorer et nettoyer les données avec pandas. Bien maîtriser ces deux outils, c'est gagner des heures sur chaque projet du parcours.

Vous savez déjà programmer en Python : cette semaine n'apprend pas le langage, elle apprend une **autre façon de calculer**, par tableaux entiers plutôt qu'élément par élément.

## 1. Pourquoi NumPy ?

Une liste Python peut contenir n'importe quoi, ce qui la rend souple mais lente pour le calcul. Un tableau NumPy (`ndarray`) contient des valeurs **toutes du même type**, rangées côte à côte en mémoire : les opérations s'exécutent en C, sur tout le tableau d'un coup. C'est ce qu'on appelle la **vectorisation**.

```python
import numpy as np

valeurs = list(range(1_000_000))
tableau = np.arange(1_000_000)

# Avec une liste : une boucle (même cachée dans une compréhension)
carres_liste = [v * v for v in valeurs]

# Avec NumPy : une seule opération sur tout le tableau
carres_tableau = tableau * tableau
```

Sur une machine ordinaire, la version NumPy est **50 à 100 fois plus rapide**. Mesurez-le vous-même dans un notebook avec `%timeit`.

> **Règle d'or de la semaine.** Si vous écrivez une boucle `for` sur les éléments d'un tableau NumPy, il existe presque toujours une façon vectorisée de faire la même chose.

## 2. Le tableau NumPy

### Créer un tableau

```python
np.array([1.5, 2.0, 3.5])        # à partir d'une liste
np.zeros((2, 3))                 # 2 lignes, 3 colonnes, remplies de 0
np.ones(4)                       # [1. 1. 1. 1.]
np.arange(0, 10, 2)              # [0 2 4 6 8] (comme range)
np.linspace(0, 1, 5)             # 5 valeurs régulières de 0 à 1 : [0. 0.25 0.5 0.75 1.]
rng = np.random.default_rng(42)  # générateur aléatoire, graine 42 pour des résultats reproductibles
rng.normal(size=(3, 2))          # 3 × 2 valeurs tirées au hasard
```

### Forme, dimensions, type

Trois attributs décrivent un tableau :

| Attribut | Signification                    | Exemple pour `np.zeros((2, 3))` |
| -------- | -------------------------------- | ------------------------------- |
| `shape`  | nombre d'éléments sur chaque axe | `(2, 3)`                        |
| `ndim`   | nombre d'axes (de dimensions)    | `2`                             |
| `dtype`  | type des éléments                | `float64`                       |

`reshape` change la forme sans changer les données, à condition de garder le même nombre d'éléments :

```python
a = np.arange(6)       # [0 1 2 3 4 5], forme (6,)
a.reshape(2, 3)        # [[0 1 2]
                       #  [3 4 5]]  forme (2, 3)
a.reshape(3, -1)       # -1 : « calcule cette dimension pour moi » → forme (3, 2)
```

### Les axes : la notion qui piège tout le monde

Dans un tableau à deux dimensions, l'**axe 0** parcourt les **lignes** (on descend), l'**axe 1** parcourt les **colonnes** (on va vers la droite). Une agrégation selon un axe **fait disparaître cet axe** :

```python
notes = np.array([[12, 15, 9],
                  [14, 11, 16]])   # 2 élèves (lignes), 3 matières (colonnes)

notes.mean()          # 12.83… : moyenne de tout le tableau
notes.mean(axis=0)    # [13. 13. 12.5] : moyenne par matière (on écrase les lignes)
notes.mean(axis=1)    # [12. 13.67] : moyenne par élève (on écrase les colonnes)
```

**Astuce mnémotechnique.** `axis=0` répond à la question « pour chaque colonne ? », `axis=1` à « pour chaque ligne ? ». En IA, les lignes sont les exemples : `X.mean(axis=0)` donne la moyenne de chaque caractéristique.

## 3. Sélectionner des éléments

### Indices et tranches

```python
m = np.arange(12).reshape(3, 4)
# [[ 0  1  2  3]
#  [ 4  5  6  7]
#  [ 8  9 10 11]]

m[1, 2]       # 6 : ligne 1, colonne 2 (on compte à partir de 0)
m[0]          # [0 1 2 3] : la première ligne
m[:, 1]       # [1 5 9] : la colonne 1 (« : » veut dire « tout »)
m[1:, :2]     # [[4 5] [8 9]] : lignes 1 et suivantes, deux premières colonnes
```

### Masques booléens

Une comparaison sur un tableau donne un tableau de `True` et `False`, qu'on peut utiliser pour **filtrer** :

```python
temperatures = np.array([31, 27, 35, 22, 38])
chaud = temperatures > 30          # [ True False  True False  True]
temperatures[chaud]                # [31 35 38]
chaud.sum()                        # 3 : True compte pour 1
temperatures[temperatures < 25] = 25   # remplace les valeurs sous 25 par 25
```

On combine les conditions avec `&` (et), `|` (ou), `~` (non), **et des parenthèses** : `(t > 25) & (t < 35)`.

### Vue ou copie ?

Une tranche (`m[0]`, `m[:, 1]`) est une **vue** : elle partage les données du tableau d'origine. La modifier modifie l'original.

```python
ligne = m[0]
ligne[0] = 100
print(m[0, 0])   # 100 : l'original a changé !
ligne = m[0].copy()   # une vraie copie, indépendante
```

Un filtrage par masque (`t[t > 30]`), lui, renvoie toujours une copie.

## 4. Calculer sur des tableaux entiers

Les opérations arithmétiques (`+`, `-`, `*`, `/`, `**`) et les fonctions mathématiques de NumPy (`np.sqrt`, `np.exp`, `np.log`, `np.abs`…) s'appliquent **élément par élément** :

```python
x = np.array([1.0, 4.0, 9.0])
np.sqrt(x)      # [1. 2. 3.]
x * 2 + 1       # [ 3.  9. 19.]
x * x           # [ 1. 16. 81.] : produit élément par élément, PAS un produit matriciel
```

Les agrégations résument un tableau : `sum`, `mean`, `std` (écart-type, une mesure de dispersion), `min`, `max`, `argmax` (la **position** du maximum).

```python
ventes = np.array([120, 340, 95, 410])
ventes.argmax()   # 3 : c'est la 4e valeur qui est la plus grande
```

## 5. Le broadcasting

Que se passe-t-il quand on additionne deux tableaux de formes différentes ? NumPy **étire** virtuellement le plus petit pour qu'il corresponde au plus grand, sans copier les données. C'est le broadcasting.

```python
x = np.array([[1, 2, 3],
              [4, 5, 6]])     # forme (2, 3)
x + 10                        # le nombre 10 est étiré à toute la grille
x + np.array([100, 200, 300]) # la ligne (3,) est répétée sur chaque ligne
# [[101 202 303]
#  [104 205 306]]
```

**La règle.** On compare les formes **en partant de la droite**. Deux dimensions sont compatibles si elles sont **égales** ou si l'une des deux vaut **1** (ou est absente). Sinon, NumPy lève une erreur.

| Forme A  | Forme B  | Résultat   | Pourquoi                             |
| -------- | -------- | ---------- | ------------------------------------ |
| `(2, 3)` | `(3,)`   | `(2, 3)`   | 3 = 3, et B n'a pas de 1re dimension |
| `(2, 3)` | `(2, 1)` | `(2, 3)`   | 3 contre 1 : la colonne est étirée   |
| `(2, 3)` | `(2,)`   | **erreur** | à droite, 3 contre 2 : incompatible  |

**Exemple résolu : centrer des données.** En IA, on soustrait souvent à chaque colonne sa moyenne, pour que chaque caractéristique soit centrée autour de 0.

```python
X = np.array([[170, 65],
              [180, 80],
              [160, 50]])      # 3 personnes : taille (cm), poids (kg)
moyennes = X.mean(axis=0)      # [170. 65.], forme (2,)
X_centre = X - moyennes        # (3, 2) - (2,) → broadcasting sur chaque ligne
# [[  0.   0.]
#  [ 10.  15.]
#  [-10. -15.]]
```

Une ligne, aucune boucle, et le code marche aussi bien pour 3 lignes que pour 3 millions.

## 6. Vos premiers pas en algèbre linéaire

Cette partie suppose que vous partez de zéro. Le bloc 1 reprendra tout en détail ; l'objectif ici est seulement de mettre des images sur les mots que vous croiserez partout.

### Un vecteur, c'est une liste de nombres

Un **vecteur** est une suite ordonnée de nombres, par exemple $\vec{v} = (3, 4)$. On peut le voir de deux façons :

- comme une **flèche** dans le plan, qui part de l'origine et va au point de coordonnées $(3, 4)$ ;
- comme une **fiche de données** : une personne décrite par sa taille et son poids est un vecteur à 2 composantes ; une image de 28 × 28 pixels est un vecteur à 784 composantes.

En NumPy, un vecteur est simplement un tableau à une dimension : `v = np.array([3, 4])`.

### La norme : la longueur d'un vecteur

La **norme** de $\vec{v} = (3, 4)$ est la longueur de la flèche. Par le théorème de Pythagore :

$$
\|\vec{v}\| = \sqrt{3^2 + 4^2} = \sqrt{25} = 5
$$

Plus généralement, pour un vecteur à $n$ composantes : $\|\vec{v}\| = \sqrt{v_1^2 + v_2^2 + \dots + v_n^2}$.

```python
v = np.array([3, 4])
np.sqrt((v ** 2).sum())   # 5.0 : la formule à la main
np.linalg.norm(v)         # 5.0 : la fonction toute prête
```

La norme de la différence de deux vecteurs mesure la **distance** entre deux points. C'est l'idée derrière l'algorithme des $k$ plus proches voisins, que vous coderez au bloc 2.

### Le produit scalaire

Le **produit scalaire** de deux vecteurs de même taille multiplie les composantes deux à deux, puis additionne le tout :

$$
\vec{u} \cdot \vec{v} = u_1 v_1 + u_2 v_2 + \dots + u_n v_n
$$

**Exemple résolu.** Pour $\vec{u} = (1, 2, 3)$ et $\vec{v} = (4, -5, 6)$ :

$$
\vec{u} \cdot \vec{v} = 1 \times 4 + 2 \times (-5) + 3 \times 6 = 4 - 10 + 18 = 12
$$

```python
u = np.array([1, 2, 3])
v = np.array([4, -5, 6])
(u * v).sum()   # 12
u @ v           # 12 : l'opérateur @ fait le produit scalaire entre deux vecteurs
```

Le résultat est un **nombre**, pas un vecteur. Il mesure à quel point deux vecteurs « vont dans la même direction » : grand et positif s'ils pointent dans le même sens, nul s'ils sont **perpendiculaires** (on dit **orthogonaux**), négatif s'ils sont opposés. Un neurone artificiel calcule précisément un produit scalaire entre ses entrées et ses poids.

### Une matrice, c'est un tableau de nombres

Une **matrice** est un tableau à deux dimensions : un jeu de données de 100 exemples et 3 caractéristiques est une matrice $100 \times 3$ (100 lignes, 3 colonnes). Le **produit d'une matrice par un vecteur** fait le produit scalaire de **chaque ligne** avec le vecteur :

$$
\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix} \begin{pmatrix} 5 \\ 6 \end{pmatrix} = \begin{pmatrix} 1 \times 5 + 2 \times 6 \\ 3 \times 5 + 4 \times 6 \end{pmatrix} = \begin{pmatrix} 17 \\ 39 \end{pmatrix}
$$

```python
A = np.array([[1, 2], [3, 4]])
x = np.array([5, 6])
A @ x   # [17 39]
A * x   # [[ 5 12] [15 24]] : attention, ceci est un produit élément par élément (broadcasting)
```

> **Piège classique.** `*` multiplie élément par élément ; `@` fait le produit matriciel. Les confondre ne provoque souvent aucune erreur, seulement un résultat faux.

### Résoudre un système d'équations

Un **système linéaire** est un ensemble d'équations à résoudre ensemble, par exemple :

$$
\begin{cases} 2x + y = 5 \\ x - y = 1 \end{cases}
$$

**À la main.** La deuxième équation donne $x = 1 + y$. On remplace dans la première : $2(1 + y) + y = 5$, donc $3y = 3$, soit $y = 1$, puis $x = 2$.

**Avec NumPy.** On écrit le système sous la forme $A\vec{x} = \vec{b}$, où $A$ contient les coefficients et $\vec{b}$ les seconds membres :

```python
A = np.array([[2, 1],
              [1, -1]])
b = np.array([5, 1])
np.linalg.solve(A, b)   # [2. 1.] : x = 2, y = 1
```

Entraîner une régression linéaire (bloc 2) revient, au fond, à résoudre un système de ce genre. Préférez toujours `np.linalg.solve` au calcul de l'inverse avec `np.linalg.inv` : c'est plus rapide et plus précis.

## 7. Explorer des données avec pandas

NumPy manipule des nombres ; **pandas** manipule des **tables** avec des colonnes nommées, de types différents, et des valeurs manquantes : exactement la forme des données réelles.

### DataFrame et Series

Un `DataFrame` est une table ; chacune de ses colonnes est une `Series`.

```python
import pandas as pd

df = pd.read_csv("ventes.csv")    # aussi : pd.read_excel, pd.read_json…
df.head()        # les 5 premières lignes
df.shape         # (nombre de lignes, nombre de colonnes)
df.info()        # type de chaque colonne et nombre de valeurs non manquantes
df.describe()    # moyenne, écart-type, minimum, quartiles, maximum des colonnes numériques
```

### Sélectionner

```python
df["ville"]                         # une colonne (une Series)
df[["ville", "montant"]]            # plusieurs colonnes (un DataFrame)
df[df["montant"] > 1000]            # les lignes qui vérifient une condition
df.loc[df["ville"] == "Dakar", "montant"]   # lignes ET colonnes par leur nom
df.iloc[0:3, 1]                     # lignes ET colonnes par leur position
```

### Créer une colonne et regrouper

```python
df["montant_ttc"] = df["montant"] * 1.18          # calcul vectorisé, comme en NumPy
df.groupby("ville")["montant"].mean()            # montant moyen par ville
df.groupby("ville").agg(total=("montant", "sum"),
                        nombre=("montant", "count"))
```

`groupby` suit toujours le même schéma : **découper** la table en groupes, **appliquer** un calcul à chaque groupe, **combiner** les résultats.

### Joindre deux tables

```python
clients = pd.DataFrame({"client_id": [1, 2, 3], "nom": ["Awa", "Moussa", "Fatou"]})
commandes = pd.DataFrame({"client_id": [1, 1, 3], "montant": [500, 200, 800]})
pd.merge(commandes, clients, on="client_id", how="left")
#    client_id  montant    nom
# 0          1      500    Awa
# 1          1      200    Awa
# 2          3      800  Fatou
```

`how` choisit les lignes gardées : `"inner"` (présentes des deux côtés), `"left"` (toutes celles de gauche), `"right"`, `"outer"` (toutes).

### Valeurs manquantes

Les données réelles ont des trous, notés `NaN` (« Not a Number ») :

```python
df.isna().sum()                          # nombre de valeurs manquantes par colonne
df.dropna(subset=["montant"])            # retire les lignes sans montant
df["ville"] = df["ville"].fillna("Inconnue")
df["age"] = df["age"].fillna(df["age"].median())   # remplace par la médiane
```

Ne supprimez pas les lignes incomplètes à l'aveugle : regardez d'abord **combien** il en manque et **pourquoi**. Retirer 40 % des données peut fausser toute l'analyse.

> **Piège classique.** Écrire `df[df["montant"] > 0]["note"] = 5` ne modifie pas `df` : la première sélection crée une table temporaire, et c'est elle qui est modifiée (pandas affiche un avertissement). Écrivez plutôt `df.loc[df["montant"] > 0, "note"] = 5`.

## 8. Représenter les données

Un bon graphique révèle en une seconde ce qu'un tableau de chiffres cache. Trois graphiques couvrent la plupart des besoins :

| Question                                    | Graphique       |
| ------------------------------------------- | --------------- |
| Comment une valeur évolue-t-elle ?          | Courbe          |
| Comment les valeurs se répartissent-elles ? | Histogramme     |
| Deux variables sont-elles liées ?           | Nuage de points |

```python
import matplotlib.pyplot as plt
import seaborn as sns

fig, axes = plt.subplots(1, 3, figsize=(15, 4))

x = np.linspace(0, 10, 100)
axes[0].plot(x, np.sin(x))
axes[0].set(title="Courbe", xlabel="x", ylabel="sin(x)")

manchots = sns.load_dataset("penguins")   # un jeu de données d'exemple fourni par seaborn
sns.histplot(data=manchots, x="body_mass_g", ax=axes[1])
axes[1].set(title="Histogramme", xlabel="Masse (g)")

sns.scatterplot(data=manchots, x="flipper_length_mm", y="body_mass_g",
                hue="species", ax=axes[2])
axes[2].set(title="Nuage de points", xlabel="Nageoire (mm)", ylabel="Masse (g)")

plt.tight_layout()
plt.show()
```

Chaque graphique a un **titre** et des **axes nommés avec leur unité**. Seaborn s'appuie sur matplotlib et accepte directement un DataFrame ; `hue` colore les points selon une colonne.

## 9. Travailler de façon reproductible

- Fixez la **graine** du hasard (`np.random.default_rng(42)`) : vos résultats seront les mêmes à chaque exécution.
- Avant de publier un notebook, faites **Exécuter tout** depuis le début : un notebook qui ne marche que dans un certain ordre de cellules est un piège pour vous-même dans trois mois.
- Notez les bibliothèques utilisées dans un fichier `requirements.txt` (`pip freeze > requirements.txt`).

## À retenir

- NumPy calcule sur des tableaux entiers (vectorisation) : pas de boucle sur les éléments.
- `shape` décrit la forme ; `axis=0` agrège « pour chaque colonne », `axis=1` « pour chaque ligne ».
- Une tranche est une vue (elle partage les données) ; un masque booléen renvoie une copie.
- Broadcasting : on compare les formes en partant de la droite ; deux dimensions sont compatibles si elles sont égales ou si l'une vaut 1.
- Norme : $\|\vec{v}\| = \sqrt{v_1^2 + \dots + v_n^2}$. Produit scalaire : $\vec{u} \cdot \vec{v} = u_1 v_1 + \dots + u_n v_n$, nul pour deux vecteurs orthogonaux.
- `*` multiplie élément par élément ; `@` fait le produit matriciel. `np.linalg.solve(A, b)` résout $A\vec{x} = \vec{b}$.
- pandas : `head`, `info`, `describe` pour découvrir ; `loc` pour sélectionner et modifier ; `groupby` pour regrouper ; `merge` pour joindre ; `isna`, `fillna`, `dropna` pour les valeurs manquantes.
- Courbe pour une évolution, histogramme pour une répartition, nuage de points pour une relation.
