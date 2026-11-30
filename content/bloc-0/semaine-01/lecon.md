## Objectifs de la semaine

- Comprendre comment le parcours est organisé et comment avancer d'une semaine à l'autre.
- Installer un environnement de travail simple pour coder en Python.
- Passer le test de diagnostic et en tirer votre plan de révision pour le bloc 1.

## Pourquoi c'est utile en IA

Un modèle d'IA, c'est d'abord des mathématiques mises en code : des vecteurs et des matrices pour représenter les données, des dérivées pour apprendre, des probabilités pour gérer l'incertitude. Savoir dès maintenant ce que vous maîtrisez déjà vous évite deux pièges : survoler une notion qui vous manque, ou perdre du temps à revoir ce que vous savez.

## 1. Comment fonctionne le parcours

Le parcours compte **50 semaines** réparties en **7 blocs**. Chaque semaine suit la même structure :

1. **La leçon** (cette page) : les notions, avec pour chacune une intuition, une définition, un exemple résolu et un court extrait de code.
2. **Les exercices corrigés** : faites-les sur papier avant d'ouvrir la correction.
3. **Le TP guidé** : un travail pratique en Python, à faire de préférence le week-end.
4. **Le quiz** : une dizaine de questions. Une semaine est terminée quand le quiz est réussi à 70 % et que le TP est fait.

À la fin de chaque bloc, un **examen de bilan** (et, pour certains blocs, un projet) ouvre le bloc suivant. Ce n'est pas une sanction : c'est la garantie que les bases sont solides avant d'aller plus loin. Seule exception : le bloc 1 s'ouvre dès que vous avez passé le test de diagnostic, quel que soit votre score.

> **Conseil de rythme.** Avec 10 à 12 heures par semaine, répartissez votre travail : trois soirs de théorie (1 h 30), deux soirs d'exercices (1 h), et 4 à 5 heures le week-end pour le TP.

## 2. Votre environnement de travail

Vous savez déjà programmer : l'enjeu est seulement d'avoir les bons outils pour le calcul scientifique.

**Option recommandée pour commencer : Google Colab.** Rien à installer, un notebook Python dans le navigateur, et un GPU gratuit pour le deep learning plus tard.

**Option locale**, si vous préférez travailler sur votre machine :

```bash
python3 -m venv .venv
source .venv/bin/activate        # sous Windows : .venv\Scripts\activate
pip install numpy pandas matplotlib jupyter
jupyter notebook
```

Vérifiez que tout fonctionne avec ce premier calcul :

```python
import numpy as np

A = np.array([[1, 2], [3, 4]])
B = np.array([[0, 1], [1, 0]])
print(A @ B)   # produit matriciel : [[2 1] [4 3]]
```

## 3. Le test de diagnostic

Le test couvre cinq domaines : **analyse**, **fonctions de plusieurs variables**, **algèbre linéaire**, **probabilités** et **statistiques**, avec 5 questions par domaine. Il se passe sans aide et sans limite de temps (comptez environ 1 h 30), et **une seule fois** : vos réponses sont enregistrées au fur et à mesure, vous pouvez donc l'interrompre et le reprendre plus tard.

Pour chaque domaine, la plateforme vous classe :

| Résultat dans le domaine   | Classement  | Ce que ça veut dire pour le bloc 1                   |
| -------------------------- | ----------- | ---------------------------------------------------- |
| Toutes les réponses justes | Maîtrisé    | Vous pouvez survoler les semaines correspondantes    |
| Au moins la moitié         | À revoir    | Suivez les semaines normalement                      |
| Moins de la moitié         | À apprendre | Prévoyez plus de temps, et faites tous les exercices |

**Un mauvais score n'est pas un échec.** Le parcours commence justement par les mathématiques pour que chacun puisse combler ses lacunes. Ce qui compte, c'est d'être honnête avec vous-même : répondez seul, sans chercher les réponses.

## 4. Un rappel pour s'échauffer : la dérivée d'un produit

Beaucoup de calculs du parcours reposent sur la règle de dérivation d'un produit :

$$
(u \cdot v)' = u' \cdot v + u \cdot v'
$$

**Exemple résolu.** Dérivons $f(x) = x^2 \sin x$. On pose $u = x^2$ et $v = \sin x$, donc $u' = 2x$ et $v' = \cos x$ :

$$
f'(x) = 2x \sin x + x^2 \cos x
$$

En IA, cette règle (et sa cousine, la dérivation des fonctions composées) est au cœur de la **rétropropagation**, l'algorithme qui permet aux réseaux de neurones d'apprendre. Vous la retrouverez au bloc 3.

## À retenir

- Une semaine = leçon, exercices corrigés, TP, quiz. Terminée quand le quiz est réussi à 70 % et le TP fait.
- Un bloc s'ouvre après l'examen de bilan du bloc précédent (et son projet, s'il y en a un) ; le bloc 1 s'ouvre dès le test de diagnostic passé.
- Google Colab suffit pour commencer ; un environnement local se met en place en quatre commandes.
- Le test de diagnostic classe chaque domaine en « maîtrisé », « à revoir » ou « à apprendre ».
- Règle du produit : $(uv)' = u'v + uv'$.
