## Exercice 1 — Série mélangée : la bonne mesure

Pour chaque situation, choisissez la mesure à rapporter et justifiez.

1. 77 intentions bancaires, de 3 à 21 phrases de test chacune.
2. Prévision mensuelle d'un prix (semaine 29).
3. Un modèle de langage par caractères (semaine 30).
4. Détection d'une maladie rare, 2 % de malades.

### Correction

1. Le F1 macro (avec l'exactitude) : chaque intention compte autant, y compris les rares.
2. L'erreur absolue moyenne (MAE), en unités du prix, comparée à la prévision naïve sur la même période.
3. L'entropie croisée par caractère sur une validation jamais vue (ou les bits par caractère), comparée à l'unigramme et au bigramme.
4. Le rappel, la précision et la PR-AUC ; l'exactitude serait trompeuse (98 % en déclarant tout le monde sain).

## Exercice 2 — Série mélangée : auditer des étiquettes

Un jeu de 10 000 phrases étiquetées est la réunion d'un jeu « propre » A (5 000 phrases, étiquettes vérifiées) et d'un jeu B (5 000 phrases). Un classifieur entraîné sur une partie de A retrouve 88 % des étiquettes sur le reste de A, mais seulement 50 % des étiquettes de B.

1. Estimez la part d'étiquettes fausses dans B, en supposant que le classifieur se trompe aussi souvent sur B que sur A, et que ses erreurs ne tombent presque jamais sur la mauvaise étiquette inscrite.
2. Quelles vérifications ajoutez-vous avant de conclure ?
3. Que faites-vous ensuite des données de B ?

### Correction

1. Si les étiquettes de B étaient justes, on attendrait 88 % d'accord. Si une part $f$ est fausse, l'accord vaut environ $0{,}88 \times (1 - f)$ ; donc $0{,}88(1 - f) = 0{,}50$ et $f \approx 1 - 0{,}50/0{,}88 \approx 0{,}43$, soit environ 2 150 étiquettes fausses.
2. Lire un échantillon de désaccords (étiquette ou modèle en faute ?) ; vérifier si les phrases de B sont plus difficiles (longueur, vocabulaire) ; chercher un décalage de lignes ou un mélange de colonnes ; comparer à la source d'origine des étiquettes.
3. Ne pas les utiliser telles quelles pour l'évaluation ; éventuellement les corriger (à la main, ou en gardant seulement celles où plusieurs modèles indépendants s'accordent avec l'étiquette, en le documentant), et signaler le problème aux auteurs.

## Exercice 3 — Série mélangée : pourquoi le Transformer perd

Sur WolBanking77 (4 000 phrases), un petit Transformer entraîné de zéro obtient 51,1 % de F1 macro en wolof, contre 74,5 % pour TF-IDF et régression logistique.

1. Donnez deux raisons de cet écart.
2. Proposez trois façons d'améliorer le réseau, de la moins chère à la plus chère.
3. Laquelle a le plus de chances de dépasser la référence, d'après le bloc ?

### Correction

1. Trop peu de données pour apprendre seul les embeddings, les positions et l'attention (185 000 paramètres pour 3 600 phrases d'entraînement) ; des phrases courtes et un vocabulaire où beaucoup de mots n'apparaissent qu'une fois (1 146 sur 2 430 en wolof), alors que les morceaux de caractères de TF-IDF partagent l'information entre formes voisines d'un même mot.
2. Découper en morceaux de mots ou de caractères plutôt qu'en mots ; un modèle plus petit avec plus de régularisation ; un modèle pré-entraîné adapté au wolof, affiné avec un petit taux (semaine 28).
3. Le modèle pré-entraîné : c'est le pré-entraînement sur de grands corpus qui rend les Transformers performants avec peu d'exemples étiquetés.

## Exercice 4 — Série mélangée : relire une fiche de modèle

Une fiche de modèle indique : « Usage : répondre automatiquement aux clients des banques sénégalaises. Performance : 75 %. »

1. Relevez trois problèmes.
2. Réécrivez ces deux lignes.

### Correction

1. L'usage prévu dépasse ce qui a été évalué (phrases traduites, pas de vrais messages ; pas de réponse, seulement une intention) ; « 75 % » ne dit ni la mesure, ni le test, ni la variabilité ; aucune limite ni usage déconseillé.
2. « Usage prévu : orienter une demande écrite en wolof vers l'une des 77 intentions de Banking77, avec relecture humaine ; démonstration pédagogique. Usages déconseillés : répondre ou agir sur un compte sans intervention humaine ; wolof oral ou de messagerie. Performance : F1 macro de 74,5 % (exactitude 75,5 %) sur le test du découpage 5K de WolBanking77 (1 000 phrases traduites), très variable selon l'intention (de 0 à 100 %). »
