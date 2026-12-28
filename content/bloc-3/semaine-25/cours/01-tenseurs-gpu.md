# Tenseurs et GPU

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Que fait le broadcasting de NumPy quand on ajoute un vecteur de forme $(32,)$ à une matrice de forme $(100, 32)$ (semaine 24) ?
2. Quelle est la forme de `X @ W` si `X` est $(32, 64)$ et `W` est $(64, 10)$ ?
3. Pourquoi a-t-on vectorisé la propagation avant, au lieu de boucler sur les exemples (semaine 24) ?

## Objectifs du cours

- Créer et manipuler des **tenseurs** PyTorch : forme, type, opérations, indexation, broadcasting.
- Passer de NumPy à PyTorch et inversement, en sachant quand la mémoire est **partagée**.
- Comprendre ce qu'est un **GPU**, pourquoi il accélère l'apprentissage profond, et comment y placer ses calculs.
- Éviter les erreurs les plus courantes : types incompatibles, tenseurs sur des appareils différents.

## Pourquoi c'est utile en IA

PyTorch est, avec JAX, le framework le plus utilisé en recherche, et il est très présent dans l'industrie : la plupart des modèles publiés (sur Hugging Face, par exemple) sont écrits avec lui. Son objet de base, le tenseur, est un tableau comme ceux de NumPy, avec deux pouvoirs de plus : il peut vivre sur un GPU, et il sait calculer ses propres gradients (cours 2). Cette semaine, on refait en PyTorch le réseau que vous avez codé en NumPy, pour voir exactement ce que le framework fait à votre place.

## Installer et vérifier

Sur votre machine, l'installation se fait avec `pip install torch` ; le site de PyTorch donne la commande exacte selon votre système et votre carte graphique. Sans GPU, la version pour processeur suffit pour tout ce bloc jusqu'aux réseaux convolutifs. Pour un GPU gratuit, Google Colab ou les notebooks de Kaggle en proposent, avec des quotas.

```python
import torch
print(torch.__version__)
print(torch.cuda.is_available())        # True si un GPU NVIDIA est utilisable
```

Les chiffres de cette semaine ont été obtenus avec PyTorch 2.10, sur processeur.

## Le tenseur

Un tenseur est un tableau à $n$ dimensions : un nombre (0 dimension), un vecteur (1), une matrice (2), un lot d'images en couleur (4 : lot, canaux, hauteur, largeur). On le crée comme un tableau NumPy :

```python
import torch

a = torch.tensor([[1.0, 2.0], [3.0, 4.0]])
print(a.shape, a.dtype, a.device)        # torch.Size([2, 2]) torch.float32 cpu

torch.zeros(3, 4)                         # que des zéros
torch.ones(2, 3)                          # que des uns
torch.randn(2, 3)                         # loi normale centrée réduite
torch.arange(0, 10, 2)                    # tensor([0, 2, 4, 6, 8])
```

![Quatre objets de gauche à droite : un nombre seul, de forme vide ; un vecteur de 64 pixels, de forme (64,) ; une matrice d'un lot de 32 images aplaties, de forme (32, 64) ; un bloc à quatre dimensions pour un lot de 32 images en couleur de 28 sur 28 pixels, de forme (32, 3, 28, 28).](images/tenseurs-dimensions.svg 'Un tenseur peut avoir 0, 1, 2, 4 dimensions ou plus ; sa forme se lit de l’extérieur vers l’intérieur.')

Presque tout ce que vous savez faire en NumPy existe, souvent sous le même nom : `a @ b`, `a.T`, `a.sum(dim=0)`, `a.mean()`, `a.reshape(4, 1)`, `a[:, 0]`, le broadcasting. Deux différences de vocabulaire : l'axe s'appelle `dim`, et l'on écrit souvent `a.view(...)`, proche de `reshape`, qui exige que les données soient contiguës en mémoire.

> **À vous (1).** Créez un tenseur `x` de forme $(5, 3)$ tiré d'une loi normale, puis calculez la moyenne de chaque colonne et soustrayez-la à `x`. Vérifiez que les nouvelles moyennes sont nulles, à l'arrondi près.

## Les types : la source d'erreur numéro un

| Type                              | Usage                                                        |
| --------------------------------- | ------------------------------------------------------------ |
| `torch.float32`                   | le défaut pour les données et les poids                      |
| `torch.float64`                   | le défaut de NumPy ; rarement utile en apprentissage profond |
| `torch.int64`                     | les étiquettes de classes (exigé par `CrossEntropyLoss`)     |
| `torch.float16`, `torch.bfloat16` | demi-précision, pour accélérer sur GPU                       |
| `torch.bool`                      | les masques                                                  |

Les réseaux travaillent en **float32** : deux fois moins de mémoire que float64 et bien plus rapide sur GPU, pour une précision largement suffisante. Or NumPy travaille en float64 par défaut, et un tenseur créé à partir d'un tableau NumPy garde son type :

```python
import numpy as np

print(torch.tensor(np.arange(3.0)).dtype)            # torch.float64
print(torch.zeros(2).dtype)                          # torch.float32
X_t = torch.tensor(X_train, dtype=torch.float32)     # conversion explicite
y_t = torch.tensor(y_train)                          # entiers : torch.int64
```

Multiplier un tenseur float64 par des poids float32 déclenche une erreur du type « expected m1 and m2 to have the same dtype, but got: double != float ». Prenez l'habitude de convertir explicitement vos données en float32 et vos classes en int64.

## NumPy et PyTorch : copie ou mémoire partagée ?

- `torch.tensor(a)` **copie** les données ;
- `torch.from_numpy(a)` **partage** la mémoire : modifier `a` modifie le tenseur ;
- `t.numpy()` partage aussi la mémoire, pour un tenseur sur processeur.

```python
a = np.arange(3.0)
t = torch.from_numpy(a)
a[0] = 100
print(t)                                  # tensor([100.,   1.,   2.], dtype=torch.float64)
```

Le partage évite des copies coûteuses sur de grands tableaux, mais peut surprendre. En cas de doute, copiez.

## Le GPU

Un processeur (CPU) a quelques cœurs puissants, conçus pour enchaîner des tâches variées. Une carte graphique (GPU) a des milliers de petits cœurs, conçus pour faire la **même opération sur beaucoup de nombres à la fois**, exactement ce que demande une multiplication de matrices. Pour un grand réseau, un GPU va souvent des dizaines de fois plus vite qu'un processeur. Sa mémoire est limitée (de quelques gigaoctets à 80 Go ou plus pour les plus grosses cartes) : c'est souvent elle qui fixe la taille des lots et des modèles.

En PyTorch, chaque tenseur vit sur un **appareil** (_device_). On choisit l'appareil une fois, puis on y déplace données et modèle :

```python
appareil = "cuda" if torch.cuda.is_available() else "cpu"
x = torch.randn(1000, 1000).to(appareil)
y = x @ x                                 # calculé sur le GPU s'il y en a un
print(y.device)
resultat = y.cpu().numpy()                # retour sur le processeur pour NumPy
```

(Sur un Mac récent, l'appareil `"mps"` utilise la puce graphique d'Apple.)

Deux règles :

- **tous les tenseurs d'une opération doivent être sur le même appareil** ; sinon : « Expected all tensors to be on the same device » ;
- les transferts entre processeur et GPU sont lents : déplacez le modèle une fois, les lots au fur et à mesure, et ne ramenez sur le processeur que ce dont vous avez besoin (une perte, des prédictions).

Pour notre petit réseau de 2 410 paramètres et des lots de 32 images, le GPU n'apporte rien : le coût du transfert dépasse le gain. Il devient indispensable à partir des réseaux convolutifs (semaine 27).

> **À vous (2).** Un camarade écrit `modele.to("cuda")` puis appelle `modele(X_t)` avec un tenseur `X_t` resté sur le processeur. Que se passe-t-il, et comment corriger ?

## En Python : le réseau de la semaine 24, sans gradients

Pour se convaincre que PyTorch fait les mêmes calculs que NumPy, refaisons la propagation avant de la semaine 24 avec des tenseurs :

```python
import torch

X_t = torch.tensor(X_train, dtype=torch.float32)     # (1257, 64)
y_t = torch.tensor(y_train)                          # (1257,), int64
torch.manual_seed(0)
W1 = torch.randn(64, 32) * (2 / 64) ** 0.5           # initialisation de He
b1 = torch.zeros(32)
W2 = torch.randn(32, 10) * (1 / 32) ** 0.5
b2 = torch.zeros(10)

H = torch.relu(X_t @ W1 + b1)                        # (1257, 32)
logits = H @ W2 + b2                                 # (1257, 10)
P = torch.softmax(logits, dim=1)
perte = -torch.log(P[torch.arange(len(y_t)), y_t]).mean()
print(round(perte.item(), 2))                        # environ 2,3, comme log 10
```

Le code est presque identique à celui de NumPy. La différence viendra au cours 2 : PyTorch saura calculer seul les gradients de `perte`.

## À retenir

- Un tenseur est un tableau à $n$ dimensions, avec une forme (`shape`), un type (`dtype`) et un appareil (`device`).
- Les réseaux travaillent en float32, les classes en int64 ; NumPy produit du float64 : convertissez explicitement.
- `torch.tensor` copie, `torch.from_numpy` et `.numpy()` partagent la mémoire.
- Un GPU accélère les opérations massivement parallèles ; tous les tenseurs d'une opération doivent être sur le même appareil, et les transferts coûtent cher.

## Réponses

**Questions de rappel.**

1. Le vecteur est ajouté à chacune des 100 lignes, sans copie explicite ; le résultat a la forme $(100, 32)$.
2. $(32, 10)$.
3. Une multiplication de matrices sur tout le lot est beaucoup plus rapide qu'une boucle Python : elle utilise des routines optimisées et le parallélisme du matériel.

**À vous (1).** `x = torch.randn(5, 3)`, puis `x_centre = x - x.mean(dim=0)` ; `x_centre.mean(dim=0)` donne trois valeurs de l'ordre de $10^{-8}$, des zéros à l'arrondi du float32 près.

**À vous (2).** Une erreur : « Expected all tensors to be on the same device ». Il faut déplacer les données sur le même appareil que le modèle, `modele(X_t.to("cuda"))`, ou mieux, définir `appareil` une fois et l'utiliser pour le modèle et pour chaque lot.
