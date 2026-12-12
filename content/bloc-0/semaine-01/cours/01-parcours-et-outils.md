# Le parcours et vos outils

Durée : 40 min

## Objectifs du cours

- Comprendre comment le parcours est organisé et comment avancer d'une semaine à l'autre.
- Installer un environnement de travail simple pour coder en Python.

## Pourquoi c'est utile en IA

Un modèle d'IA, c'est d'abord des mathématiques mises en code : des vecteurs et des matrices pour représenter les données, des dérivées pour apprendre, des probabilités pour gérer l'incertitude. Le parcours avance donc sur deux jambes, les mathématiques et la programmation, et chaque semaine vous fait pratiquer les deux.

## Comment fonctionne le parcours

Le parcours compte **50 semaines** réparties en **7 blocs**, soit environ 500 heures de travail. Ensemble, elles couvrent le socle de connaissances d'un M1 en intelligence artificielle, avec des ouvertures vers le M2 : mathématiques, apprentissage automatique, deep learning, modèles probabilistes, spécialités avancées, mise en production et projet de recherche appliquée. Chaque semaine suit la même structure :

1. **Les cours**, dans l'ordre conseillé : chacun traite une notion, avec une intuition, une définition, un exemple résolu et un court extrait de code. Chaque cours se termine par quelques **exercices corrigés** : cherchez-les sur papier avant d'ouvrir la correction. Quand vous avez compris le cours, marquez-le comme terminé.
2. **Le TP guidé** : un travail pratique en Python, à faire de préférence le week-end.
3. **Le quiz** : une dizaine de questions, réussi à partir de 70 %.

Une semaine est terminée quand tous ses cours sont marqués comme terminés, que le TP est fait et que le quiz est réussi.

À la fin de chaque bloc, un **examen de bilan** (et, pour certains blocs, un projet) ouvre le bloc suivant. Ce n'est pas une sanction : c'est la garantie que les bases sont solides avant d'aller plus loin. Seule exception : le bloc 1 s'ouvre dès que vous avez passé le test de diagnostic, quel que soit votre score.

> **Conseil de rythme.** Avec 10 à 12 heures par semaine, répartissez votre travail : les cours et leurs exercices en semaine (environ 1 h 30 par soir), et 3 à 4 heures le week-end pour le TP et le quiz.

Deux outils vous accompagnent tout au long du parcours :

- l'onglet **Ma fiche** de chaque semaine, pour écrire votre propre résumé : c'est la meilleure façon de retenir, et vos fiches se rassemblent bloc par bloc pour les révisions ;
- le lien **Signaler une erreur**, sous chaque cours, exercice et question, si quelque chose vous semble faux.

## Votre environnement de travail

Vous savez déjà programmer : l'enjeu est seulement d'avoir les bons outils pour le calcul scientifique.

**Option recommandée pour commencer : Google Colab.** Rien à installer, un notebook Python dans le navigateur, et un GPU gratuit pour le deep learning plus tard.

**Option locale**, si vous préférez travailler sur votre machine :

```bash
python3 -m venv .venv
source .venv/bin/activate        # sous Windows : .venv\Scripts\activate
pip install numpy pandas matplotlib jupyter
jupyter notebook
```

Vérifiez que tout fonctionne avec ce premier calcul. Ne vous inquiétez pas si vous ne comprenez pas encore le résultat : le cours 5 explique ce qu'est un produit de matrices.

```python
import numpy as np

A = np.array([[1, 2], [3, 4]])
B = np.array([[0, 1], [1, 0]])
print(A @ B)   # produit matriciel : [[2 1] [4 3]]
```

## À retenir

- Une semaine = des cours avec leurs exercices, un TP et un quiz. Elle est terminée quand les cours sont marqués comme terminés, le TP fait et le quiz réussi à 70 %.
- Un bloc s'ouvre après l'examen de bilan du bloc précédent (et son projet, s'il y en a un) ; le bloc 1 s'ouvre dès le test de diagnostic passé.
- Google Colab suffit pour commencer ; un environnement local se met en place en quatre commandes.
