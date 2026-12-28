## Exercice 1 — Similarité cosinus à la main (guidé)

Trois mots ont les embeddings (en dimension 3) : « gradient » $= (2 ;\ 1 ;\ 0)$, « descente » $= (4 ;\ 2 ;\ 1)$, « image » $= (0 ;\ 1 ;\ 3)$.

1. Calculez la similarité cosinus entre « gradient » et « descente », puis entre « gradient » et « image ».
2. Lequel est le plus proche de « gradient » ? Le résultat dépendrait-il de la longueur des vecteurs ?
3. Combien de paramètres a une table `nn.Embedding(2703, 100)` ?

### Correction

1. $\|\text{gradient}\| = \sqrt{5}$, $\|\text{descente}\| = \sqrt{21}$, $\|\text{image}\| = \sqrt{10}$. Produits scalaires : 10 et 1. Cosinus : $10/\sqrt{105} \approx 0{,}976$ et $1/\sqrt{50} \approx 0{,}141$.
2. « Descente ». Non : le cosinus ne dépend que de la direction ; multiplier un vecteur par 2 ne change pas la similarité.
3. $2\,703 \times 100 = 270\,300$ paramètres : un vecteur de 100 valeurs par mot du vocabulaire.

## Exercice 2 — Entraîner ses embeddings (à compléter)

```python
from gensim.models import Word2Vec

# phrases : liste de listes de mots, préparée comme dans le cours
modele = Word2Vec(phrases, vector_size=..., window=..., min_count=..., sg=1, epochs=20, seed=0, workers=1)
print(len(modele.wv))
print(modele.wv.most_similar("gradient", topn=5))
print(modele.wv.similarity("ridge", "lasso"))
print(modele.wv.most_similar(positive=["colonne", "lignes"], negative=["ligne"], topn=3))
```

1. Complétez avec les réglages du cours.
2. Refaites l'entraînement avec `min_count=2`, puis avec `window=2`. Comment changent la taille du vocabulaire et les voisins de « gradient » ?
3. Refaites l'entraînement avec `seed=1`. Les voisins changent-ils ? Que faut-il en conclure ?

### Correction

1. `vector_size=100`, `window=5`, `min_count=5`.
2. À mesurer. Avec `min_count=2`, le vocabulaire grandit beaucoup (des mots rares, aux vecteurs peu fiables, apparaissent parmi les voisins). Avec une fenêtre plus petite, les voisins deviennent plus « syntaxiques » (des mots qui se remplacent dans la phrase), avec une plus grande, plus « thématiques ».
3. Les premiers voisins restent proches (dans le cours, « stochastique », « descente », « mini-lots », « numérique » restent en tête) mais l'ordre et les derniers voisins changent. Sur un petit corpus, les embeddings sont bruités : on ne tire pas de conclusion d'un seul voisin ni d'une seule exécution.

## Exercice 3 — Un classifieur de phrases (libre)

On veut deviner, à partir d'une phrase d'un cours, à quel bloc elle appartient (0, 1, 2 ou 3).

1. Construisez le jeu de données : chaque phrase du corpus, étiquetée par son bloc ; découpez par **semaine** (des semaines entières en test) plutôt que par phrase. Pourquoi ?
2. Entraînez le modèle « sac de vecteurs » du cours, d'abord avec des embeddings appris de zéro, puis avec la table initialisée par vos embeddings word2vec (gelée ou non).
3. Comparez à une référence : une régression logistique sur des comptes de mots (`CountVectorizer` de scikit-learn).

### Correction

1. Des phrases d'une même semaine se ressemblent beaucoup (mêmes exemples, mêmes notations) : un découpage par phrase mettrait des quasi-copies dans l'entraînement et le test, et l'exactitude mesurée serait optimiste. Découper par semaine imite l'usage (classer un cours nouveau).
2. et 3. À mesurer, sur plusieurs graines. Attendu : la régression logistique sur des comptes de mots est une référence forte pour une tâche thématique ; les embeddings pré-entraînés aident surtout quand on a peu de phrases étiquetées (c'est du transfer learning, comme en semaine 28).
