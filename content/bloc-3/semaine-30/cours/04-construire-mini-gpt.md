# Construire un mini-GPT

Durée : 150 min

## Pour commencer : trois questions de rappel

1. À quoi sert le masque causal dans la self-attention (cours 2) ?
2. Que contient un bloc Transformer, dans l'ordre (cours 3) ?
3. Que mesure l'entropie croisée, et quelle est sa valeur pour une prédiction uniforme sur $V$ classes (semaine 24) ?

## Objectifs du cours

- Comprendre ce qu'est un **modèle de langage** : prédire le symbole suivant, puis générer en boucle.
- Assembler un **mini-GPT** dans PyTorch : embeddings, positions, blocs Transformer causaux, tête de sortie.
- L'entraîner sur les textes de ce parcours et le comparer à des références simples (unigramme, bigramme).
- Générer du texte, régler la **température**, et mesurer ce qui sépare ce mini-GPT des grands modèles.

## Pourquoi c'est utile en IA

GPT, Llama, Mistral, Claude et les autres grands modèles de langage reposent sur la même architecture que celle que vous allez écrire : une pile de blocs Transformer causaux, entraînée à prédire le symbole suivant. Ce qui change, c'est l'échelle (des milliards de paramètres, des milliers de milliards de mots) et ce qui vient après (affinage sur des instructions, alignement). Écrire un mini-GPT complet, c'est comprendre de l'intérieur ce que font ces modèles, et ce qu'ils ne font pas.

## Un modèle de langage

Un **modèle de langage** donne la probabilité du symbole suivant sachant les précédents : $P(x_{t+1} \mid x_1, \dots, x_t)$. On l'entraîne en lui montrant des textes et en minimisant l'entropie croisée de chaque symbole suivant. Une fois entraîné, il **génère** : il tire un symbole selon ces probabilités, l'ajoute au texte, et recommence.

Pour rester simple, nos symboles sont des **caractères**. Les grands modèles découpent le texte en morceaux de mots (des **tokens**, par exemple avec l'algorithme BPE), ce qui raccourcit les séquences ; le principe est le même.

**Les données.** Le texte des cours des semaines 1 à 27 sert à l'entraînement (1 012 882 caractères, sans le code, les formules centrées ni les images) ; celui des semaines 28 et 29, jamais vu, sert à la validation (58 688 caractères). On garde les 107 caractères qui apparaissent au moins 50 fois, plus un symbole pour les caractères rares : 108 symboles.

## L'architecture

```python
import torch
from torch import nn


class Bloc(nn.Module):
    """Un bloc Transformer causal (normalisation avant chaque sous-couche)."""

    def __init__(self, d, tetes):
        super().__init__()
        self.n1, self.n2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.attention = nn.MultiheadAttention(d, tetes, batch_first=True)
        self.ff = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d))

    def forward(self, x, masque):
        a = self.n1(x)
        x = x + self.attention(a, a, a, attn_mask=masque, need_weights=False)[0]
        return x + self.ff(self.n2(x))


class MiniGPT(nn.Module):
    def __init__(self, V, d=128, tetes=4, couches=4, contexte=128):
        super().__init__()
        self.contexte = contexte
        self.tok = nn.Embedding(V, d)                 # un vecteur par caractère
        self.pos = nn.Embedding(contexte, d)          # un vecteur par position (appris)
        self.blocs = nn.ModuleList([Bloc(d, tetes) for _ in range(couches)])
        self.norme = nn.LayerNorm(d)
        self.tete = nn.Linear(d, V)                   # un score par caractère suivant possible

    def forward(self, x):
        T = x.shape[1]
        masque = torch.triu(torch.ones(T, T, dtype=torch.bool), diagonal=1)   # pas d'avenir
        h = self.tok(x) + self.pos(torch.arange(T))
        for bloc in self.blocs:
            h = bloc(h, masque)
        return self.tete(self.norme(h))               # (lot, T, V)
```

Avec $d = 128$, 4 têtes, 4 blocs et un contexte de 128 caractères, le modèle a **837 484 paramètres**, dont environ 198 000 par bloc : très peu à côté des milliards des grands modèles.

**L'entraînement.** On tire au hasard des extraits de 129 caractères : les 128 premiers sont l'entrée, les 128 derniers (décalés d'un cran) la cible. Une seule passe calcule les 128 prédictions en parallèle, grâce au masque causal.

```python
optimiseur = torch.optim.AdamW(modele.parameters(), lr=3e-3, weight_decay=0.1)
planning = torch.optim.lr_scheduler.OneCycleLR(optimiseur, 3e-3, total_steps=4000, pct_start=0.05)
for pas in range(4000):
    x, y = extraits(texte_entrainement, lot=32, longueur=128)
    perte = nn.functional.cross_entropy(modele(x).reshape(-1, V), y.reshape(-1))
    optimiseur.zero_grad()
    perte.backward()
    nn.utils.clip_grad_norm_(modele.parameters(), 1.0)
    optimiseur.step()
    planning.step()
```

Sur un processeur ordinaire (2 cœurs), les 4 000 pas prennent environ 14 minutes ; sur un GPU, c'est beaucoup plus rapide.

## Les résultats

On mesure l'entropie croisée moyenne par caractère sur la validation (en nats ; plus c'est bas, mieux c'est), contre deux références :

| Modèle                                               | Entropie croisée (validation) | En bits par caractère |
| ---------------------------------------------------- | ----------------------------- | --------------------- |
| Hasard uniforme sur 108 symboles                     | 4,68                          | 6,75                  |
| Unigramme (fréquence de chaque caractère)            | 3,33                          | 4,80                  |
| Bigramme (le caractère suivant d'après le précédent) | 2,50                          | 3,60                  |
| Mini-GPT (contexte de 128 caractères), 4 000 pas     | **1,24**                      | **1,80**              |

Le mini-GPT divise par deux l'entropie croisée du bigramme : regarder 128 caractères en arrière aide beaucoup. Sur l'entraînement, il descend à 0,85 : l'écart avec la validation (1,24) montre qu'il commence à **mémoriser** les textes vus, et que les semaines 28 et 29 parlent de sujets nouveaux.

![Courbes d'entropie croisée du mini-GPT au fil des 4 000 pas, sur l'entraînement et sur la validation, avec deux lignes horizontales pour les références unigramme (3,33) et bigramme (2,50). Les deux courbes descendent sous le bigramme en moins de 250 pas ; la validation se stabilise vers 1,24, l'entraînement continue de descendre vers 0,85.](images/minigpt-courbe.svg 'Le mini-GPT passe vite sous les références, puis l’écart entre entraînement et validation se creuse.')

## Générer

Pour générer, on donne un début, on calcule les probabilités du caractère suivant, on en tire un, on l'ajoute, et l'on recommence (en ne gardant que les 128 derniers caractères). La **température** $\tau$ règle le hasard : on divise les scores par $\tau$ avant la softmax.

```python
@torch.no_grad()
def generer(modele, debut, n, temperature=0.8):
    x = encoder(debut).unsqueeze(0)
    for _ in range(n):
        scores = modele(x[:, -modele.contexte:])[0, -1] / temperature
        suivant = torch.multinomial(scores.softmax(0), 1)
        x = torch.cat([x, suivant.unsqueeze(0)], dim=1)
    return decoder(x[0])
```

Avec la température 0,8 et le début « Le gradient », notre modèle écrit :

```text
Le gradient est décroissant le rappel de l'espace engendré par un seul minimum par
les appris : il s'arrive par district ; il faudrait $\dfrac{3 + 1}{3} = -12{,}2$.
```

Le résultat imite très bien la **forme** des cours : orthographe presque correcte, ponctuation française, formules entre dollars, gras, titres. Mais il n'a **aucun sens**, et le calcul est faux. Le modèle a appris des régularités du texte, pas les mathématiques. Avec une température plus basse (0,3), il reprend surtout des tournures très fréquentes dans les cours (« Le gradient boosting (semaine 16) ? », « Que vaut le produit scalaire ») : plus sûr, moins varié. Plus haute (1,5), il invente des mots (« patien », « séley ») et mélange les symboles.

> **À vous (1).** Pourquoi une température qui tend vers 0 revient-elle à choisir toujours le caractère le plus probable ? Quel défaut cela peut-il causer ?

## Du mini-GPT aux grands modèles

| Ce qui change        | Mini-GPT                | Grand modèle actuel (ordre de grandeur)            |
| -------------------- | ----------------------- | -------------------------------------------------- |
| Symboles             | 108 caractères          | 30 000 à 200 000 tokens                            |
| Contexte             | 128 caractères          | des dizaines à des centaines de milliers de tokens |
| Paramètres           | 0,84 million            | des milliards à des centaines de milliards         |
| Données              | 1 million de caractères | des milliers de milliards de tokens                |
| Après l'entraînement | rien                    | affinage sur des instructions, alignement          |

Les lois d'échelle observées depuis 2020 montrent que la perte baisse régulièrement quand on augmente ensemble la taille du modèle, les données et le calcul. Mais l'architecture de base est celle que vous venez d'écrire.

> **À vous (2).** Notre modèle a été entraîné sur des textes en français. Que se passerait-il si on lui donnait un début en wolof ? Qu'en concluez-vous pour les langues peu présentes sur Internet ?

## À retenir

- Un modèle de langage prédit le symbole suivant ; on l'entraîne par entropie croisée et on génère en boucle.
- Un mini-GPT : embeddings de symboles et de positions, une pile de blocs Transformer **causaux**, une tête linéaire.
- Sur les cours de ce parcours, 837 484 paramètres et 4 000 pas suffisent pour passer de 2,50 (bigramme) à 1,24 nats par caractère en validation.
- Le texte généré a la forme du français des cours, pas le sens : le modèle imite des régularités.
- La température règle le compromis entre sûreté et variété.
- Les grands modèles ont la même architecture, à une échelle des millions de fois plus grande, avec un affinage en plus.

## Réponses

**Questions de rappel.**

1. Il empêche chaque position de regarder les positions suivantes, pour qu'en prédisant le symbole suivant, le modèle ne lise pas la réponse.
2. Une normalisation, la self-attention à plusieurs têtes, une connexion résiduelle ; puis une normalisation, un petit réseau dense appliqué à chaque position, une connexion résiduelle.
3. Le nombre moyen de nats (ou de bits) nécessaire pour coder la bonne réponse avec les probabilités du modèle ; pour une prédiction uniforme, $\ln V$ (4,68 pour $V = 108$).

**À vous (1).** Diviser les scores par une température très petite rend l'écart entre le plus grand score et les autres énorme : la softmax met presque tout le poids sur le plus probable. Le texte devient déterministe, souvent répétitif (le modèle tourne en boucle sur les mêmes phrases).

**À vous (2).** Il ne connaît ni les mots ni les régularités du wolof : il continuerait avec du français ou un mélange sans sens, et ses prédictions seraient mauvaises (entropie croisée élevée). Un modèle ne sait que ce que ses données contiennent : les langues peu présentes dans les données d'entraînement sont mal servies, d'où l'importance de corpus comme ceux de Masakhane ou de GalsenAI.
