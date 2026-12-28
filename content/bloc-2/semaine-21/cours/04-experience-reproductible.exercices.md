## Exercice 1 — Comparer deux modèles sur cinq graines (guidé)

Deux modèles A et B sont évalués sur les mêmes cinq découpages (graines 0 à 4). Erreurs de test, en milliers de FCFA :

| Graine | 0    | 1    | 2    | 3    | 4    |
| ------ | ---- | ---- | ---- | ---- | ---- |
| A      | 24,7 | 26,4 | 26,0 | 25,6 | 24,8 |
| B      | 25,8 | 26,8 | 28,2 | 27,7 | 27,5 |

1. Calculez la moyenne et l'écart-type (avec $n - 1$) des erreurs de chaque modèle. Les intervalles « moyenne ± écart-type » se chevauchent-ils ?
2. Calculez les différences $B - A$ graine par graine, leur moyenne et leur écart-type.
3. Calculez la statistique $t = \dfrac{\bar{d}}{s_d / \sqrt{n}}$ du test de Student pour une moyenne (semaine 12), appliqué aux différences : c'est le test de Student **apparié**. Avec 4 degrés de liberté, le seuil bilatéral à 5 % vaut 2,78. Que concluez-vous ? Pourquoi la comparaison appariée est-elle plus nette que la comparaison des moyennes ?

### Correction

1. A : moyenne 25,5, écart-type 0,74. B : moyenne 27,2, écart-type 0,93. Les intervalles $[24{,}76 ; 26{,}24]$ et $[26{,}27 ; 28{,}13]$ se touchent presque : en regardant les deux modèles séparément, la différence paraît fragile.
2. Différences : 1,1 ; 0,4 ; 2,2 ; 2,1 ; 2,7. Moyenne 1,7, écart-type 0,93. Elles sont toutes positives.
3. $t = \dfrac{1{,}7}{0{,}93 / \sqrt{5}} \approx 4{,}09 > 2{,}78$ : la différence est significative au seuil de 5 %, A est meilleur. Une partie de la variabilité vient du découpage (certaines graines donnent des tests plus difficiles), et elle touche les deux modèles de la même façon : la graine 2 est mauvaise pour A comme pour B. La différence appariée l'élimine. Une précaution : les découpages se chevauchent (les mêmes annonces reviennent dans plusieurs tests), ce qui rend ce test un peu optimiste ; il reste un bon garde-fou.

## Exercice 2 — Un journal d'expériences (à compléter)

1. Complétez la fonction pour qu'elle ajoute une ligne au journal, avec la date, le nom, la configuration, les résultats, l'empreinte des données (12 premiers caractères du SHA-256) et la version de scikit-learn :

```python
import hashlib
import json
from datetime import datetime

import sklearn

def journaliser(nom, config, resultats, chemin_donnees, fichier="journal.jsonl"):
    with open(chemin_donnees, "rb") as f:
        empreinte = hashlib.sha256(f.read()).hexdigest()[...]
    entree = {
        "date": datetime.now().isoformat(timespec="seconds"),
        "nom": nom,
        "config": config,
        "resultats": resultats,
        "donnees_sha256": ...,
        "scikit-learn": ...,
    }
    with open(fichier, "a", encoding="utf-8") as f:
        f.write(json.dumps(entree, ensure_ascii=False) + "\n")
```

2. Enregistrez les annonces dans `annonces.csv` (`annonces.to_csv("annonces.csv", index=False)`), journalisez deux expériences, puis modifiez un seul loyer dans le fichier et journalisez une troisième expérience. Que devient l'empreinte ?
3. Relisez le journal avec `pd.read_json("journal.jsonl", lines=True)`. Quelle information manque encore pour reproduire exactement une expérience ?

### Correction

1. `hexdigest()[:12]`, `"donnees_sha256": empreinte` et `"scikit-learn": sklearn.__version__`.
2. Les deux premières lignes portent la même empreinte. Après la modification d'un seul loyer, l'empreinte change entièrement : elle signale que les données ne sont plus les mêmes, même si le changement est minuscule. (Le résultat de l'expérience, lui, ne bougerait presque pas : sans empreinte, on ne s'en apercevrait jamais.)
3. Le code : il faut le **commit Git** (`git rev-parse HEAD`), et l'assurance que le dépôt n'avait pas de modifications non enregistrées (`git status`). Il manque aussi les versions des autres bibliothèques (NumPy, pandas) et de Python ; le plus simple est de garder un `requirements.txt` figé, versionné avec le code.

## Exercice 3 — La graine de la validation croisée (libre)

1. Sur les 2 250 annonces d'entraînement (découpage avec `random_state=0`), évaluez le gradient boosting réglé par validation croisée à 5 plis mélangés, avec 10 graines de mélange différentes (`KFold(5, shuffle=True, random_state=k)`, $k$ de 0 à 9).
2. Quelle est la dispersion des 10 scores ? Comparez-la à celle des erreurs de test sur 10 découpages entraînement-test (écart-type 1 096 FCFA, cours).
3. Expliquez la différence. Que faut-il rapporter dans un rapport de projet ?

### Correction

```python
scores = [
    -cross_val_score(modele, X_tr, y_tr, cv=KFold(5, shuffle=True, random_state=k),
                     scoring="neg_mean_absolute_error").mean()
    for k in range(10)
]
print(np.round(scores), round(np.mean(scores)), round(np.std(scores, ddof=1)))
```

1. Les scores vont de 25 286 à 25 878 FCFA, avec une moyenne de 25 587.
2. Leur écart-type vaut 205 FCFA, cinq fois moins que celui des erreurs de test sur 10 découpages (1 096).
3. Un score de validation croisée est déjà une moyenne sur 5 plis qui couvrent toutes les annonces d'entraînement : changer le mélange ne change que la façon de les répartir. Une erreur de test, elle, porte sur 750 annonces seulement, différentes à chaque graine, et le modèle est entraîné sur des données différentes : elle est bien plus variable. Dans un rapport, on indique la procédure exacte (découpage, nombre de plis, graines), la moyenne **et** la variabilité (écart-type entre plis ou entre graines), et l'on compare les modèles sur les mêmes plis.
