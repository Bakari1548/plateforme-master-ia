# Une expérience reproductible

Durée : 70 min

## Pour commencer : trois questions de rappel

1. À quoi sert le paramètre `random_state` dans `train_test_split` (semaine 15) ?
2. Qu'est-ce qu'un intervalle de confiance, et pourquoi un score mesuré sur un seul test est-il incertain (semaine 12) ?
3. À quoi sert Git, et qu'est-ce qu'un commit (semaine 1) ?

## Objectifs du cours

- Identifier les sources de non-reproductibilité : hasard, données, code, environnement.
- Fixer les graines, figer les versions, identifier les données par leur empreinte.
- **Rapporter la variabilité** d'un résultat et comparer deux modèles honnêtement.
- Tenir un journal d'expériences et sauvegarder un modèle avec ce qu'il faut pour le réutiliser.

## Pourquoi c'est utile en IA

« Ça marchait hier » est la phrase la plus coûteuse d'un projet de machine learning. Un résultat qu'on ne sait pas reproduire ne peut être ni corrigé, ni amélioré, ni cru. Les revues scientifiques et les conférences d'IA demandent désormais le code et les détails nécessaires pour reproduire les résultats ; en entreprise, un modèle mis en production doit pouvoir être reconstruit et audité. La reproductibilité n'est pas une contrainte administrative : c'est ce qui permet de savoir si une amélioration est réelle. On reviendra sur les outils de suivi d'expériences en deep learning (semaine 26) et sur le MLOps (semaine 45) ; ce cours pose les bases.

## Quatre sources de variation

Relancer une expérience peut donner un autre résultat pour quatre raisons.

**1. Le hasard.** Le découpage entraînement-test, le mélange des plis de validation croisée, les tirages du bootstrap d'une forêt, l'ajustement croisé de `TargetEncoder`, les tirages d'une recherche aléatoire, l'initialisation d'un réseau de neurones : tout cela dépend d'un générateur aléatoire. On fixe la **graine** de chacun avec `random_state`, et l'on crée ses propres tirages avec `np.random.default_rng(graine)`, plutôt qu'avec l'état global de `np.random`, qu'un appel caché à une bibliothèque peut modifier.

**2. Les données.** Un fichier corrigé, une ligne ajoutée, un export refait : les données changent sans prévenir. On ne modifie jamais les données brutes ; on écrit le nettoyage dans un script. Et l'on identifie chaque version par son **empreinte** (_hash_) : une suite de caractères calculée à partir du contenu, qui change dès qu'un seul octet change.

```python
import hashlib

empreinte = hashlib.sha256(open("annonces.csv", "rb").read()).hexdigest()
print(empreinte[:12])     # 12 premiers caractères, à noter dans le journal
```

**3. Le code.** Un notebook exécuté dans le désordre, une cellule modifiée puis oubliée : le résultat affiché ne correspond plus au code visible. Avant de rapporter un résultat, on **redémarre le noyau et on exécute tout** (`Restart & Run All`). Pour un projet qui dure, on déplace le code stable dans des fichiers `.py` et l'on note le **commit Git** qui a produit chaque résultat.

**4. L'environnement.** Une nouvelle version d'une bibliothèque peut changer un réglage par défaut, un algorithme ou un arrondi. Exemple réel : dans scikit-learn 1.9, l'écriture `TargetEncoder(random_state=0)` affiche un avertissement (`FutureWarning`) et disparaîtra en version 1.11 ; il faut désormais passer un découpage, `TargetEncoder(cv=KFold(5, shuffle=True, random_state=0))`, et selon le cas les résultats ne sont pas exactement les mêmes. On travaille dans un **environnement virtuel** propre au projet, et l'on fige les versions exactes dans un fichier : `pip freeze > requirements.txt`, ou mieux un fichier de verrouillage (`uv lock`, `poetry.lock`). On note aussi la version de Python.

Restent des sources plus subtiles, surtout en deep learning : certains calculs parallèles additionnent les nombres dans un ordre variable, et l'addition des nombres à virgule flottante n'est pas associative. On y reviendra en semaine 26.

> **À vous (1).** Un collègue vous envoie son notebook et son fichier de données. Vous obtenez une erreur de test de 26 100 FCFA au lieu de ses 24 700. Listez, dans l'ordre où vous les vérifieriez, quatre causes possibles.

## Rapporter la variabilité

Même parfaitement reproductible, un résultat dépend de choix arbitraires, comme la graine du découpage. Un seul nombre ne suffit pas.

**Exemple.** Sur les annonces de location, on compare le gradient boosting réglé (cours 2) et la meilleure Ridge du cours 1 (indicateur de manquant, quartier en one-hot, $\log(\text{surface})$, mois cyclique, cible en logarithme). On répète le découpage entraînement-test avec 10 graines différentes (0 à 9).

| Erreur de test (FCFA) | Moyenne | Écart-type | Minimum | Maximum |
| --------------------- | ------- | ---------- | ------- | ------- |
| Gradient boosting     | 24 903  | 1 096      | 22 810  | 26 413  |
| Ridge                 | 26 510  | 1 396      | 23 934  | 28 234  |

Selon la graine, l'erreur du gradient boosting varie de 22 810 à 26 413 FCFA, un écart plus grand que la différence moyenne entre les deux modèles. Avec une seule graine, on pourrait conclure n'importe quoi : avec la graine 8, la Ridge (23 934) bat le gradient boosting obtenu avec la graine 1 (26 413).

La bonne comparaison est **appariée** : pour chaque graine, les deux modèles voient exactement les mêmes données, et l'on regarde la **différence**. Ici, la Ridge fait moins bien que le gradient boosting pour **les 10 graines**, de 1 608 FCFA en moyenne (écart-type 775). La variabilité due aux données touche les deux modèles de la même façon et s'annule en grande partie dans la différence. Avec 10 différences appariées, l'erreur type de la moyenne vaut $775/\sqrt{10} \approx 245$ FCFA : l'écart de 1 608 en vaut plus de six. La conclusion est solide, pour ces données.

Pour une forêt aléatoire, la graine du **modèle** compte aussi : avec le même découpage, 5 graines donnent des erreurs de 26 914 à 27 420 FCFA. Le gradient boosting à histogrammes, sans sous-échantillonnage ni arrêt précoce, est déterministe : deux entraînements donnent exactement les mêmes prédictions.

![Graphique en pentes : pour chacune des 10 graines de découpage, un segment relie l'erreur de test du gradient boosting (à gauche) à celle de la Ridge (à droite). Les erreurs varient beaucoup d'une graine à l'autre, de 22 800 à 28 200 FCFA, mais tous les segments montent : la Ridge fait moins bien que le gradient boosting pour chaque graine.](images/graines-appariees.svg 'D’une graine à l’autre, l’erreur varie plus que l’écart entre les modèles ; la comparaison appariée montre pourtant que le gradient boosting gagne à chaque fois.')

## Tenir un journal d'expériences

Chaque expérience laisse une trace : quoi, sur quelles données, avec quel code, dans quel environnement, pour quel résultat. Un simple fichier, une ligne JSON par expérience, suffit au début :

```python
import json
import platform
from datetime import datetime

import sklearn

def journaliser(nom, config, resultats, chemin_donnees, fichier="journal.jsonl"):
    entree = {
        "date": datetime.now().isoformat(timespec="seconds"),
        "nom": nom,
        "config": config,                       # hyperparamètres, graines, variables utilisées
        "resultats": resultats,                 # scores, avec leur variabilité
        "donnees_sha256": hashlib.sha256(open(chemin_donnees, "rb").read()).hexdigest()[:12],
        "python": platform.python_version(),
        "scikit-learn": sklearn.__version__,
    }
    with open(fichier, "a", encoding="utf-8") as f:
        f.write(json.dumps(entree, ensure_ascii=False) + "\n")

journaliser("boosting_regle", {"learning_rate": 0.165, "max_leaf_nodes": 4, "graines": list(range(10))},
            {"mae_moyenne": 24903, "mae_ecart_type": 1096}, "annonces.csv")
```

On y ajoute le commit Git (`git rev-parse HEAD`). Des outils comme MLflow automatisent ce journal ; on les verra en semaine 26.

## Sauvegarder un modèle

On sauvegarde le **pipeline complet**, préparation comprise, jamais le seul modèle final : sinon, il faudrait refaire à l'identique l'encodage et l'imputation. `joblib.dump(modele, "modele.joblib")` l'écrit sur disque, `joblib.load` le relit, et les prédictions sont identiques. Deux précautions :

- un modèle sauvegardé avec une version de scikit-learn ne se recharge de façon fiable qu'avec la même version : notez-la à côté du fichier ;
- `joblib.load` peut exécuter du code arbitraire : ne chargez jamais un fichier reçu d'une source dont vous n'êtes pas sûr. Le format `skops` permet d'inspecter un modèle avant de le charger.

## Organiser un projet

Une structure simple et constante évite la plupart des erreurs :

```text
projet/
├── README.md            ce que fait le projet, comment reproduire les résultats
├── requirements.txt     versions exactes des bibliothèques
├── data/raw/            données brutes, jamais modifiées
├── data/processed/      données préparées, régénérées par un script
├── src/                 code réutilisable (préparation, modèles)
├── notebooks/           exploration, rejouée de bout en bout
└── results/             journal.jsonl, figures, modèles sauvegardés
```

Le `README` doit permettre à quelqu'un d'autre (ou à vous dans six mois) de reproduire les résultats principaux en quelques commandes.

> **À vous (2).** Dans un rapport, un étudiant écrit : « Mon modèle obtient une erreur de 24 726 FCFA, contre 25 818 pour la Ridge : il est meilleur. » Que manque-t-il pour que cette conclusion soit crédible ?

## À retenir

- Fixez toutes les graines (`random_state`, `np.random.default_rng`), identifiez les données par leur empreinte, notez le commit et les versions des bibliothèques.
- Rejouez un notebook de bout en bout avant d'en rapporter un résultat.
- Rapportez une moyenne et une variabilité sur plusieurs graines ou plusieurs plis, pas un seul nombre.
- Comparez deux modèles de façon appariée, sur les mêmes découpages, en regardant la différence.
- Tenez un journal d'expériences et sauvegardez le pipeline complet, avec la version de scikit-learn.

## Réponses

**Questions de rappel.**

1. À fixer la graine du générateur aléatoire qui mélange les exemples avant le découpage : la même graine donne toujours le même découpage, ce qui rend l'expérience reproductible.
2. Un intervalle qui contient la vraie valeur d'un paramètre avec une probabilité fixée (par exemple 95 %), sur des échantillons répétés. Un score de test est une moyenne sur un échantillon fini de données : avec un autre échantillon, on aurait obtenu un autre score ; son incertitude diminue comme $1/\sqrt{n}$.
3. Git enregistre l'historique des versions d'un projet. Un commit est une photographie de l'état des fichiers à un instant, identifiée par une empreinte unique, avec un message qui décrit les changements.

**À vous (1).** Un ordre raisonnable, du plus probable au plus subtil : (1) les données : comparez l'empreinte des fichiers ; (2) le hasard : le découpage et les modèles ont-ils tous un `random_state` fixé, et les mêmes ? (3) le code : le notebook a-t-il été rejoué de bout en bout chez lui, dans l'ordre ? (4) l'environnement : mêmes versions de Python, de scikit-learn, de NumPy ? Un écart de 1 400 FCFA est d'ailleurs du même ordre que la variabilité entre graines de découpage (écart-type d'environ 1 100) : une graine différente suffit à l'expliquer.

**À vous (2).** Les deux nombres viennent sans doute d'un seul découpage : on ne sait pas si l'écart de 1 092 FCFA dépasse la variabilité due au découpage (écart-type d'environ 1 100 FCFA ici). Il faudrait répéter la comparaison sur plusieurs graines (ou par validation croisée), de façon appariée, et rapporter la différence moyenne et sa variabilité. Il faudrait aussi préciser les réglages, les données et les versions, pour que le lecteur puisse reproduire le résultat.
