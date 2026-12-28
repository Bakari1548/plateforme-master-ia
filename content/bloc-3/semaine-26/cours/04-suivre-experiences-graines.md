# Suivre ses expériences et fixer les graines

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Que faut-il enregistrer pour qu'une expérience soit reproductible (semaine 21) ?
2. Comment compare-t-on deux modèles évalués sur les mêmes plis de validation croisée (semaine 21) ?
3. Dans la boucle de la semaine 25, quelles sources de hasard influencent le résultat ?

## Objectifs du cours

- Identifier toutes les sources de hasard d'un entraînement, et les **fixer** avec des graines.
- Mesurer la **variabilité d'une graine à l'autre**, et l'utiliser pour juger si un écart est réel.
- **Journaliser** chaque expérience (configuration, métriques, version du code) dans un format simple, et la retrouver plus tard.
- Organiser une série d'expériences sans se perdre : une question, une variable changée à la fois.

## Pourquoi c'est utile en IA

L'apprentissage profond est une science expérimentale : on essaie des dizaines de réglages, souvent sur plusieurs jours. Sans journal, on ne sait plus quel modèle a donné quel chiffre, avec quel code. Et sans plusieurs graines, on prend pour un progrès ce qui n'est qu'une fluctuation : c'est une cause connue de résultats publiés qui ne se reproduisent pas. Les équipes de recherche et d'industrie utilisent toutes un outil de suivi d'expériences ; le principe est le même que celui que vous allez coder.

## Les sources de hasard

Dans notre boucle d'entraînement, le résultat dépend de :

1. l'**initialisation** des poids (`torch.manual_seed`) ;
2. l'**ordre des lots** (le `generator` du `DataLoader`, ou `torch.randperm`) ;
3. le **dropout**, et toute augmentation de données aléatoire ;
4. le **découpage** entraînement, validation et test (`random_state` de scikit-learn, `random_split`) ;
5. sur GPU, certains calculs **non déterministes** (des additions faites dans un ordre variable).

```python
import random
import numpy as np
import torch

def fixer_graines(graine):
    random.seed(graine)
    np.random.seed(graine)
    torch.manual_seed(graine)               # processeur et GPU
    # sur GPU, pour un déterminisme complet (plus lent) :
    # torch.use_deterministic_algorithms(True)
```

Avec la même graine, deux entraînements sur processeur donnent **exactement** les mêmes nombres : on l'a vérifié, la perte et l'exactitude après 5 époques sont identiques jusqu'à la dernière décimale. Si l'on garde la graine de l'initialisation mais qu'on change celle de l'ordre des lots, l'exactitude de test après 5 époques passe de 96,7 % à 97,0 % : chaque source de hasard compte.

## La variabilité d'une graine à l'autre

Fixer une graine rend une expérience **reproductible**, pas **représentative**. Entraînons dix fois le même réseau ($64 \to 256 \to 256 \to 10$, Adam, 50 époques, les 1 257 images), en ne changeant que la graine :

| Graine   | 0    | 1    | 2    | 3    | 4    | 5    | 6    | 7    | 8    | 9    |
| -------- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- |
| Test (%) | 98,5 | 98,1 | 98,3 | 98,7 | 97,8 | 98,0 | 98,7 | 98,5 | 98,3 | 98,5 |

Moyenne 98,35 %, écart-type 0,31 point, de 97,8 % à 98,7 %. Conséquences :

- un écart de 0,5 point entre deux réglages, mesuré sur **une** graine chacun, ne prouve rien : on l'obtient entre deux graines du même réglage ;
- choisir la meilleure graine et l'annoncer (98,7 %) surestime la performance : c'est une forme de sélection sur le test, comme régler ses hyperparamètres sur le test (semaine 15) ;
- on rapporte la **moyenne et l'écart-type** sur plusieurs graines (5 au minimum, 10 si l'écart attendu est petit), et l'on compare deux réglages avec des différences **appariées** : même graine, même découpage, une seule chose changée (semaine 21).

![À gauche, les exactitudes de test des dix graines, en points sur une ligne, entre 97,8 % et 98,7 %, avec la moyenne 98,35 % et une bande d'un écart-type. À droite, la comparaison des régularisations du cours 3 sur 200 images : pour chaque variante, cinq points, un par graine, et leur moyenne ; les nuages de points se chevauchent largement.](images/variabilite-graines.svg 'D’une graine à l’autre, le même réseau varie de près d’un point : les écarts plus petits ne se lisent pas sur une seule exécution.')

> **À vous (1).** Deux réglages A et B donnent, sur les graines 0 à 4, les exactitudes A : 93,2 ; 93,6 ; 92,9 ; 93,4 ; 93,0 et B : 93,9 ; 94,1 ; 93,5 ; 94,0 ; 93,6. Calculez les différences appariées, leur moyenne, et dites si B semble meilleur.

## Journaliser ses expériences

Chaque entraînement doit laisser une trace complète. Le minimum, en une ligne JSON par expérience (le format JSONL de la semaine 21) :

```python
import json
import subprocess
import time

def journaliser(chemin, config, historique, resultat):
    ligne = {
        "date": time.strftime("%Y-%m-%d %H:%M:%S"),
        "commit": subprocess.run(["git", "rev-parse", "--short", "HEAD"],
                                 capture_output=True, text=True).stdout.strip(),
        "torch": torch.__version__,
        "config": config,                   # graine, architecture, lr, époques, régularisation…
        "historique": historique,           # pertes et exactitudes par époque
        "resultat": resultat,               # meilleure époque, perte et exactitude de validation
    }
    with open(chemin, "a", encoding="utf-8") as f:
        f.write(json.dumps(ligne, ensure_ascii=False) + "\n")

config = {"graine": 0, "couches": [64, 256, 256, 10], "optimiseur": "Adam",
          "lr": 1e-3, "epoques": 50, "dropout": 0.0, "weight_decay": 0.0}
```

On relit ensuite le journal avec pandas (`pd.read_json("journal.jsonl", lines=True)`) pour comparer, filtrer, tracer. Trois règles :

- on enregistre **avant** de regarder le résultat, et l'on garde aussi les expériences ratées : elles évitent de refaire les mêmes erreurs ;
- on note le **commit** du code ; on ne lance pas d'expérience avec des modifications non validées ;
- on écrit, avant de lancer une série, la **question** qu'elle doit trancher (« le dropout améliore-t-il la validation de plus d'un écart-type ? »), comme une prédiction de la méthode PRIMM.

Des outils font la même chose avec une interface : TensorBoard (inclus avec PyTorch, `torch.utils.tensorboard`), MLflow, Weights & Biases. Ils ajoutent des courbes en direct et des comparaisons, mais le principe est celui de votre fichier JSONL.

## Organiser une série d'expériences

Une démarche qui évite de se perdre :

1. **une référence d'abord** : le réglage le plus simple, sur plusieurs graines ;
2. **une variable à la fois** : changer l'initialisation **et** l'optimiseur en même temps ne dit rien sur chacun ;
3. **des budgets égaux** : même nombre d'époques, même découpage, même graines pour tous les réglages comparés ;
4. **la validation pour choisir, le test une seule fois** : le meilleur réglage est choisi sur la validation ; le test n'est mesuré qu'à la fin, pour le réglage retenu ;
5. **des petites expériences avant les grandes** : tester sur un sous-ensemble des données et quelques époques, puis passer à l'échelle ce qui marche.

Un dernier réflexe, très utile : avant une grande série, vérifiez que votre réseau peut **surapprendre un tout petit lot** (par exemple 32 images, jusqu'à 100 % et une perte quasi nulle). S'il n'y arrive pas, le problème est dans le code (perte, étiquettes, taux d'apprentissage), pas dans la régularisation.

> **À vous (2).** Un camarade lance une série où il change, d'une expérience à l'autre, le taux d'apprentissage, le dropout et le nombre d'époques, une seule graine chacune, et garde la meilleure exactitude de test. Listez ce qui ne va pas.

## À retenir

- Initialisation, ordre des lots, dropout, découpage et calculs GPU sont des sources de hasard ; fixez-les toutes pour rendre une expérience reproductible.
- Reproductible ne veut pas dire représentatif : le même réseau varie ici de 97,8 % à 98,7 % selon la graine.
- Rapportez moyenne et écart-type sur plusieurs graines ; comparez avec des différences appariées ; n'annoncez pas la meilleure graine.
- Journalisez chaque expérience (date, commit, versions, configuration, historique, résultat), y compris les ratées.
- Une variable à la fois, des budgets égaux, la validation pour choisir, le test une fois ; et vérifiez d'abord que le réseau peut surapprendre un petit lot.

## Réponses

**Questions de rappel.**

1. La source et la version des données, le code (et sa version), les versions des bibliothèques, les graines, les paramètres, et les résultats.
2. Par les différences de score pli par pli : leur moyenne, leur écart-type, et la statistique $t$ de Student appliquée aux différences.
3. L'initialisation des poids et l'ordre des lots (et le découpage en validation, avec `random_split`).

**À vous (1).** Différences B − A : $0{,}7 ;\ 0{,}5 ;\ 0{,}6 ;\ 0{,}6 ;\ 0{,}6$. Moyenne $0{,}6$ point, écart-type environ $0{,}07$ : B est meilleur sur chaque graine, d'un écart très régulier ($t \approx 0{,}6 / (0{,}07 / \sqrt{5}) \approx 19$). Ici, l'appariement rend visible un gain que la seule comparaison des moyennes, avec des écarts-types d'environ 0,3 point, rendait moins net.

**À vous (2).** Plusieurs variables changent à la fois, donc on ne sait pas laquelle agit ; une seule graine par réglage, donc les écarts peuvent être du bruit ; des budgets différents (nombre d'époques), donc la comparaison n'est pas équitable ; le choix se fait sur le **test**, donc la performance retenue est optimiste. Il faut une référence, une variable à la fois, plusieurs graines, le même budget, le choix sur la validation et le test mesuré une fois.
