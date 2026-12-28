# Les embeddings de mots

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Qu'est-ce que l'encodage « un parmi $k$ » (one-hot) d'une variable catégorielle, et quel est son défaut quand il y a beaucoup de modalités (semaine 21) ?
2. Que mesure la similarité cosinus entre deux vecteurs (semaine 5) ?
3. Qu'est-ce qu'une représentation apprise par un réseau (semaine 24) ?

## Objectifs du cours

- Comprendre pourquoi on représente les mots par des **vecteurs denses** (embeddings) plutôt que par des vecteurs « un parmi $k$ ».
- Connaître l'**hypothèse distributionnelle** et le principe de **word2vec** (skip-gram).
- Entraîner des embeddings sur un vrai corpus français, et les explorer : voisins, similarités, analogies.
- Utiliser une couche `nn.Embedding` en PyTorch, et connaître les limites des embeddings (sens multiples, biais).

## Pourquoi c'est utile en IA

Un ordinateur ne manipule pas des mots mais des nombres. Toute l'IA du langage, de la classification de messages aux grands modèles de langage, commence par transformer chaque mot (ou morceau de mot) en vecteur. Les embeddings de mots, popularisés par word2vec en 2013, ont montré qu'on pouvait apprendre ces vecteurs sans étiquettes, à partir de textes bruts, et qu'ils capturaient une partie du sens. La première couche de chaque Transformer est une table d'embeddings.

## Du « un parmi $k$ » aux vecteurs denses

Avec un vocabulaire de $V$ mots, l'encodage « un parmi $k$ » représente chaque mot par un vecteur de taille $V$ rempli de zéros, avec un 1 à la position du mot. Deux défauts :

- les vecteurs sont **énormes** ($V$ vaut des dizaines de milliers) et presque vides ;
- tous les mots sont **à la même distance** les uns des autres : « matrice » est aussi éloigné de « matrices » que de « banane ». La représentation ne dit rien du sens.

Un **embedding** représente chaque mot par un vecteur **dense** de petite dimension (50 à 300 valeurs), appris pour que les mots de sens voisin aient des vecteurs proches. On mesure la proximité par la **similarité cosinus** : $\cos(u, v) = \dfrac{u \cdot v}{\|u\|\,\|v\|}$, entre $-1$ et $1$.

## L'hypothèse distributionnelle

« On connaît un mot à ses fréquentations » (J. R. Firth, 1957). Des mots qui apparaissent dans les mêmes contextes ont souvent des sens proches : « précision » et « rappel » apparaissent tous deux près de « positifs », « seuil », « classe » ; « Ridge » et « Lasso », près de « pénalité », « coefficients », « régularisation ».

**Word2vec** (Mikolov et al., 2013) transforme cette idée en tâche d'apprentissage. Dans la variante **skip-gram**, on parcourt le texte et, pour chaque mot, on apprend à prédire les mots de son voisinage (ici, jusqu'à 5 mots avant et après). Le réseau est minuscule : une table d'embeddings pour le mot central, une autre pour les mots de contexte, et l'on ajuste les vecteurs pour que le produit scalaire soit grand pour les vrais couples (mot, voisin) et petit pour des couples tirés au hasard (**échantillonnage négatif**). Une fois l'entraînement fini, on ne garde que la table des mots centraux : ce sont les embeddings. Personne n'a étiqueté de données : le texte suffit.

## Un corpus à nous : les cours de ce parcours

Pour l'expérience, on prend un corpus en français qu'on connaît bien et dont on a les droits : **les cours des semaines 1 à 27 de ce parcours**. On retire les blocs de code, les formules et les liens, on met tout en minuscules, et l'on découpe en phrases et en mots. On obtient 261 fichiers, 16 926 phrases et **169 749 mots**. On garde les mots qui apparaissent au moins 5 fois : un vocabulaire de **2 703 mots**. On entraîne un skip-gram (`gensim`, vecteurs de dimension 100, fenêtre de 5, 20 passes).

C'est un **petit** corpus : les embeddings publiés sont entraînés sur des milliards de mots. Les résultats n'en sont que plus parlants.

| Mot              | Ses 5 plus proches voisins (similarité cosinus)                                           |
| ---------------- | ----------------------------------------------------------------------------------------- |
| gradient         | stochastique (0,62), descente (0,59), mini-lots (0,58), numérique (0,56), diverge (0,55)  |
| matrice          | rotation (0,61), gram (0,61), carrée (0,56), jacobienne (0,55), orthogonale (0,55)        |
| vraisemblance    | map (0,76), maximum (0,73), log-vraisemblance (0,70), maximiser (0,70), estimateur (0,64) |
| surapprentissage | sous-apprentissage (0,82), légèrement (0,64), gros (0,64), élevée (0,63), domine (0,62)   |
| convolution      | normalisation (0,73), résiduel (0,71), canaux (0,71), pooling (0,70), convolutions (0,70) |

Sans aucune étiquette, le modèle a regroupé le vocabulaire par **thème** : l'optimisation, l'algèbre linéaire, l'estimation, la vision. Remarquez aussi ses travers : « surapprentissage » est très proche de son contraire, « sous-apprentissage », parce que les deux mots apparaissent dans les mêmes phrases ; et des mots vides de sens précis (« légèrement », « gros ») s'invitent parmi les voisins. Les embeddings capturent des **associations d'usage**, pas des définitions.

Quelques similarités : « Ridge » et « Lasso », 0,76 ; « précision » et « rappel », 0,65 ; « ligne » et « colonne », 0,70 ; « gradient » et « image », 0,25 ; « matrice » et « chat », 0,25.

![Carte en deux dimensions de 40 mots du vocabulaire, obtenue par une analyse en composantes principales de leurs embeddings. Les mots se regroupent par thème : un groupe sur l'optimisation (gradient, descente, stochastique, taux), un groupe sur l'algèbre linéaire (matrice, vecteur, valeurs propres), un groupe sur les probabilités et l'estimation (probabilité, vraisemblance, estimateur), un groupe sur les réseaux de vision (convolution, pooling, canaux).](images/embeddings-carte.svg 'Entraînés sur nos propres cours, les embeddings regroupent le vocabulaire par thème.')

## Les analogies

Les embeddings ont une propriété célèbre : certaines relations entre mots deviennent des **directions** dans l'espace. L'exemple classique, sur de grands corpus anglais : $\vec{\text{roi}} - \vec{\text{homme}} + \vec{\text{femme}} \approx \vec{\text{reine}}$. Sur notre petit corpus, la relation singulier-pluriel fonctionne : le mot le plus proche de $\vec{\text{colonne}} - \vec{\text{ligne}} + \vec{\text{lignes}}$ est « **colonnes** » (similarité 0,54). Avec 170 000 mots seulement, la plupart des analogies échouent : il faut beaucoup de texte pour que ces régularités émergent.

> **À vous (1).** Pourquoi le mot « dakar », qui apparaît dans le parcours, n'a-t-il pas d'embedding dans ce modèle ? Que faudrait-il changer pour en obtenir un, et avec quel risque ?

## Les embeddings dans un réseau

En PyTorch, une couche `nn.Embedding(V, d)` est une table de $V$ vecteurs de dimension $d$, apprise comme les autres poids : on lui donne des **indices** de mots, elle renvoie leurs vecteurs. On peut l'initialiser au hasard et l'apprendre avec la tâche, ou y charger des embeddings pré-entraînés (transfer learning, semaine 28).

```python
import torch
from torch import nn

vocabulaire = {"<inconnu>": 0, "le": 1, "gradient": 2, "descend": 3}
embedding = nn.Embedding(num_embeddings=len(vocabulaire), embedding_dim=8)
phrase = torch.tensor([[1, 2, 3]])                  # « le gradient descend », lot de 1
print(embedding(phrase).shape)                      # torch.Size([1, 3, 8]) : un vecteur par mot

# un classifieur de phrases très simple : moyenne des embeddings, puis une couche linéaire
class SacDeVecteurs(nn.Module):
    def __init__(self, V, d, n_classes):
        super().__init__()
        self.embedding = nn.Embedding(V, d)
        self.sortie = nn.Linear(d, n_classes)

    def forward(self, indices):                     # indices : (lot, longueur)
        return self.sortie(self.embedding(indices).mean(dim=1))
```

Ce modèle « sac de vecteurs » ignore l'ordre des mots : « le chien mord l'homme » et « l'homme mord le chien » ont la même représentation. Les réseaux récurrents (cours 4) et les Transformers tiennent compte de l'ordre.

## Limites

- **Un vecteur par mot, quel que soit le sens** : « rappel » (la métrique) et « rappel » (le rappel de cours) partagent le même vecteur. Les modèles de langage modernes produisent des embeddings **contextuels**, qui dépendent de la phrase.
- **Les mots inconnus** : un mot absent du vocabulaire n'a pas de vecteur. FastText (Facebook, 2016) découpe les mots en morceaux de caractères, ce qui aide pour les mots rares et les langues à morphologie riche ; les Transformers utilisent des sous-mots.
- **Les biais** : les embeddings reproduisent les associations des textes d'entraînement, y compris les stéréotypes (métiers et genre, origines). Ils doivent être évalués avant d'être utilisés dans une décision.
- **Les langues peu dotées** : pour le wolof, le pulaar ou le sérère, il y a beaucoup moins de textes numérisés qu'en français, ce qui limite la qualité des embeddings ; c'est un domaine de recherche actif.

> **À vous (2).** Un recruteur veut trier des CV avec un modèle qui utilise des embeddings entraînés sur des articles de presse. Quel risque voyez-vous ? Comment le vérifier ?

## À retenir

- Un embedding représente un mot par un vecteur dense de petite dimension, appris pour que les mots de sens voisin soient proches ; on compare les vecteurs par similarité cosinus.
- L'hypothèse distributionnelle : des mots aux contextes semblables ont des sens proches ; word2vec (skip-gram) apprend à prédire les voisins d'un mot, sans étiquettes.
- Sur nos propres cours (170 000 mots), les embeddings regroupent déjà le vocabulaire par thème, mais confondent un mot et son contraire, et peu d'analogies fonctionnent.
- En PyTorch, `nn.Embedding` est une table de vecteurs apprise avec le reste du réseau, ou chargée depuis un modèle pré-entraîné.
- Un vecteur par mot ignore le contexte ; les embeddings héritent des biais de leurs textes.

## Réponses

**Questions de rappel.**

1. Chaque modalité devient une colonne contenant 1 pour cette modalité et 0 sinon ; avec beaucoup de modalités, on obtient des milliers de colonnes presque vides, et aucune notion de proximité entre modalités.
2. Le cosinus de l'angle entre les deux vecteurs : 1 s'ils pointent dans la même direction, 0 s'ils sont orthogonaux, −1 s'ils sont opposés ; il ne dépend pas de leur norme.
3. Une transformation des entrées en vecteurs, apprise par les couches d'un réseau, dans laquelle la tâche devient plus facile.

**À vous (1).** Il apparaît moins de 5 fois dans le corpus, le seuil retenu (`min_count=5`). On pourrait abaisser le seuil, mais un mot vu une ou deux fois aurait un vecteur appris sur presque rien, donc peu fiable. Mieux vaut plus de texte, ou un modèle à sous-mots comme fastText.

**À vous (2).** Les embeddings peuvent associer certains métiers à un genre ou à une origine, et le modèle risque de reproduire ces associations dans le tri. Il faut mesurer les décisions par sous-groupes (semaine 23), tester des CV identiques ne différant que par un prénom ou une origine, et, en cas de doute, ne pas utiliser le modèle pour décider. Dans beaucoup de pays, ce type d'usage est aussi encadré par le droit.
