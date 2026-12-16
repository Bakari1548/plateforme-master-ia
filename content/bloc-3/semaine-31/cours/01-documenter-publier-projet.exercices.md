## Exercice 1 — Lire un README (guidé)

Voici le résumé d'un README :

> « Notre modèle BERT reconnaît les intentions bancaires en wolof avec 92 % de précision. Code dans `main.ipynb`. »

1. Relevez quatre informations manquantes pour juger ce résultat.
2. Le mot « précision » est-il bien choisi ? Quelle mesure attendriez-vous ?
3. Réécrivez la phrase de résultat de façon vérifiable.

### Correction

1. Le découpage et le test utilisés (5K ou full, test officiel ?) ; les références sur le même test (TF-IDF) ; le nombre de graines et la dispersion ; le modèle exact (quel BERT, pré-entraîné sur quoi) ; comment reproduire (versions, commande) ; la source et la licence des données.
2. Non : en français courant, « précision » est ambigu, et en apprentissage automatique c'est une mesure précise (vrais positifs parmi les positifs prédits). Pour 77 intentions déséquilibrées, on attend le F1 macro, avec l'exactitude.
3. Par exemple : « Sur le test officiel du découpage 5K de WolBanking77 (1 000 phrases), AfroXLMR-base affiné obtient un F1 macro de [moyenne] % ± [écart-type] (3 graines), contre 74,5 % pour la référence TF-IDF de caractères. Reproduire : `python -m src.evaluer --modele afroxlmr`. » Les crochets sont à remplacer par vos propres mesures.

## Exercice 2 — Une fiche de données (à compléter)

Complétez la fiche de données de WolBanking77 (découpage 5K), à partir de l'audit du TP et de l'article.

```markdown
# Fiche de données — WolBanking77 (texte, découpage 5K)

**Origine.** Phrases anglaises de Banking77, traduites par ...
**Contenu.** ... phrases d'entraînement, ... de test ; ... intentions ; colonnes ...
**Répartition.** Entre ... et ... phrases d'entraînement par intention.
**Problèmes connus.** ...
**Licence.** ...
**Usages déconseillés.** ...
```

### Correction

```markdown
# Fiche de données — WolBanking77 (texte, découpage 5K)

**Origine.** Phrases anglaises de Banking77 (Casanueva et al., 2020), traduites à la main
en français et en wolof par des linguistes du Centre de Linguistique Appliquée de Dakar.
**Contenu.** 4 000 phrases d'entraînement, 1 000 de test ; 77 intentions ;
colonnes input (anglais), input_fr, input_wo, label.
**Répartition.** Entre 11 et 84 phrases d'entraînement par intention (3 à 21 en test).
**Problèmes connus.** Une phrase wolof en double dans chaque partie ; une phrase du test
présente dans l'entraînement ; orthographe wolof variable. Le découpage « full » a environ
1 950 étiquettes fausses : ne pas l'utiliser sans correction, et ne jamais mélanger
« full » et « 5K » (79 % du test 5K figure dans l'entraînement de « full »).
**Licence.** CC BY 4.0 : réutilisation permise, en citant les auteurs.
**Usages déconseillés.** Évaluer un modèle sur du wolof spontané (messageries, oral) :
les phrases sont des traductions, pas des demandes réelles de clients.
```

## Exercice 3 — Publier une démonstration (libre)

1. Entraînez la référence TF-IDF de caractères sur le wolof, enregistrez-la avec `joblib`, et écrivez l'application Gradio du cours.
2. Testez-la sur cinq phrases que vous écrivez vous-même (ou faites écrire par un locuteur du wolof), dont deux hors du domaine bancaire.
3. Que répond le modèle pour les phrases hors domaine ? Proposez une façon de lui permettre de dire « je ne sais pas ».

### Correction

1. `joblib.dump(modele, "modele_tfidf_wo.joblib")` après l'entraînement ; l'application du cours charge le fichier et affiche les trois intentions les plus probables.
2. et 3. À observer. Attendu : le modèle répond toujours l'une des 77 intentions, même pour « quel temps fera-t-il demain ? », car il n'a jamais vu d'exemple « hors domaine ». Pistes : un seuil sur la probabilité maximale (en dessous, répondre « je ne sais pas », seuil choisi sur la validation) ; ajouter une classe « hors domaine » avec des exemples ; et le dire dans la fiche de modèle.
