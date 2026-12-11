# Matrice de confusion, précision, rappel et F1

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Qu'est-ce qu'une erreur de première espèce, et une erreur de deuxième espèce (semaine 12) ?
2. Un test médical a une sensibilité de 99 % et la maladie touche 1 % de la population. Pourquoi un test positif ne signifie-t-il pas « 99 % de chances d'être malade » (semaine 9) ?
3. Comment un classifieur binaire passe-t-il d'une probabilité à une décision (cours 1) ?

## Objectifs du cours

- Construire et lire une **matrice de confusion**.
- Définir l'**exactitude**, la **précision**, le **rappel** et le **score F1**, et savoir ce que chacun mesure.
- Choisir la métrique adaptée au **coût des erreurs**.
- Étendre ces métriques au cas **multiclasse** (moyennes macro et pondérée).

## Pourquoi c'est utile en IA

Un modèle de dépistage qui annonce « 95 % de bonnes réponses » peut être totalement inutile : si 95 % des patients sont sains, il suffit de répondre « sain » à tout le monde pour atteindre ce score, sans détecter un seul malade. Les erreurs n'ont pas toutes le même coût : rater un cancer est bien plus grave qu'inquiéter à tort une personne saine ; bloquer un e-mail important est plus gênant que laisser passer un spam. Ce cours donne les métriques qui distinguent ces erreurs, et que vous verrez dans tous les rapports de modèles de classification.

## Vocabulaire : exactitude et précision

Jusqu'ici, nous avons parlé de « précision » au sens courant, la proportion de bonnes réponses. À partir de maintenant, ce taux s'appelle l'**exactitude** (en anglais _accuracy_), et le mot **précision** prend un sens technique précis, défini plus bas (en anglais _precision_). Attention à cette confusion, fréquente dans les textes en français.

## La matrice de confusion

Pour un problème binaire, on appelle **positive** la classe qu'on cherche à détecter (malade, fraude, spam) et **négative** l'autre. En croisant la vraie classe et la classe prédite, on obtient quatre cas :

|                      | Prédit négatif    | Prédit positif    |
| -------------------- | ----------------- | ----------------- |
| **Vraiment négatif** | vrai négatif (VN) | faux positif (FP) |
| **Vraiment positif** | faux négatif (FN) | vrai positif (VP) |

- Un **faux positif** est une fausse alerte : l'erreur de première espèce de la semaine 12.
- Un **faux négatif** est un cas manqué : l'erreur de deuxième espèce.

Ce tableau de comptages s'appelle la **matrice de confusion**. C'est la description complète des erreurs d'un classifieur ; toutes les métriques de ce cours se calculent à partir de lui. Dans scikit-learn, `confusion_matrix(y_vrai, y_predit)` le renvoie dans cet ordre : vraies classes en lignes, classes prédites en colonnes.

## Un exemple : le dépistage

On dépiste une maladie qui touche 50 personnes sur 1 000. Le modèle détecte 45 des 50 malades, et déclenche aussi 95 fausses alertes parmi les 950 personnes saines.

|            | Prédit sain | Prédit malade |
| ---------- | ----------- | ------------- |
| **Sain**   | VN = 855    | FP = 95       |
| **Malade** | FN = 5      | VP = 45       |

**L'exactitude** : la proportion de bonnes réponses.

$$
\text{exactitude} = \frac{\text{VP} + \text{VN}}{\text{total}} = \frac{45 + 855}{1\,000} = 0{,}90
$$

**Le rappel** (ou sensibilité) : parmi les vrais positifs, quelle part le modèle détecte-t-il ?

$$
\text{rappel} = \frac{\text{VP}}{\text{VP} + \text{FN}} = \frac{45}{50} = 0{,}90
$$

**La précision** : parmi les alertes du modèle, quelle part est justifiée ?

$$
\text{précision} = \frac{\text{VP}}{\text{VP} + \text{FP}} = \frac{45}{140} \approx 0{,}32
$$

Le modèle repère 90 % des malades, mais seulement une alerte sur trois correspond à un vrai malade. C'est exactement le phénomène de la semaine 9 : quand la maladie est rare, même un bon test produit beaucoup de faux positifs.

Comparons avec un modèle paresseux qui répond « sain » à tout le monde : exactitude $\dfrac{950}{1\,000} = 0{,}95$, **meilleure** que celle du vrai modèle, mais rappel nul. L'exactitude est trompeuse dès que les classes sont déséquilibrées (cours 5).

> **À vous (1).** Un filtre anti-spam examine 200 e-mails, dont 40 spams. Il en signale 36 comme spams, dont 30 en sont vraiment. Construisez la matrice de confusion et calculez l'exactitude, la précision et le rappel.

## Précision ou rappel ?

On ne peut en général pas maximiser les deux à la fois : un modèle qui signale tout a un rappel de 1 et une précision faible ; un modèle qui ne signale que les cas évidents a une bonne précision mais rate beaucoup de cas. Le choix dépend du **coût des erreurs** :

- **Le rappel compte le plus** quand rater un positif coûte cher : dépistage d'un cancer, détection de fraude, sécurité. On accepte des fausses alertes, qu'un examen complémentaire écartera.
- **La précision compte le plus** quand une fausse alerte coûte cher : un filtre anti-spam qui jetterait un e-mail important, une recommandation qui agace l'utilisateur, une accusation de fraude contre un client honnête.

Le cours 4 montre comment déplacer cet équilibre en changeant le seuil de décision.

## Le score F1

Pour résumer précision et rappel en un seul nombre, on utilise leur **moyenne harmonique**, le **score F1** :

$$
F_1 = \frac{2 \times \text{précision} \times \text{rappel}}{\text{précision} + \text{rappel}}
$$

Pour le dépistage : $F_1 = \dfrac{2 \times 0{,}321 \times 0{,}90}{0{,}321 + 0{,}90} \approx 0{,}47$.

La moyenne harmonique est dominée par la plus petite des deux valeurs : un F1 élevé exige une précision **et** un rappel élevés. Le modèle paresseux a un F1 nul. Quand l'un des deux compte davantage, on utilise le score $F_\beta$ (`fbeta_score`) : $\beta = 2$ donne plus de poids au rappel, $\beta = 0{,}5$ à la précision.

## Les tumeurs du sein

Sur le test des tumeurs (143 tumeurs, dont 53 malignes), la régression logistique standardisée à 30 variables donne :

|             | Prédit bénigne | Prédit maligne |
| ----------- | -------------- | -------------- |
| **Bénigne** | 90             | 0              |
| **Maligne** | 2              | 51             |

Exactitude 0,986 ; précision 1,000 (aucune fausse alerte) ; rappel 0,962 (2 tumeurs malignes manquées sur 53) ; F1 0,981. Pour un diagnostic, ce sont les 2 faux négatifs qui inquiètent : le cours 4 montre comment les réduire en abaissant le seuil.

`classification_report` affiche toutes ces métriques pour chaque classe, avec leurs moyennes.

![Deux matrices de confusion côte à côte, sous forme de tableaux colorés. À gauche, celle du dépistage : 855 vrais négatifs, 95 faux positifs, 5 faux négatifs, 45 vrais positifs. À droite, celle des tumeurs : 90, 0, 2 et 51. Sous chaque matrice, l'exactitude, la précision, le rappel et le F1.](images/matrices-confusion.svg 'Deux classifieurs : le dépistage détecte presque tous les malades mais déclenche beaucoup de fausses alertes ; le modèle des tumeurs n’a aucune fausse alerte et deux cas manqués.')

> **À vous (2).** Pourquoi le F1 du dépistage (0,47) est-il bien plus bas que son exactitude (0,90) ?

## Plusieurs classes

Avec $K$ classes, la matrice de confusion est un tableau $K \times K$ : la case (ligne $i$, colonne $j$) compte les exemples de vraie classe $i$ prédits $j$. La diagonale contient les bonnes réponses ; les cases hors diagonale montrent **quelles classes sont confondues**.

Sur les chiffres manuscrits (540 images de test), la confusion la plus fréquente est un 8 pris pour un 1 (3 fois). On calcule précision, rappel et F1 **classe par classe** (chaque classe jouant à son tour le rôle de positive), puis on les moyenne :

- **moyenne macro** : la moyenne simple des $K$ scores, chaque classe comptant autant ;
- **moyenne pondérée** : chaque classe pondérée par son effectif.

Ici, les classes sont équilibrées et les deux moyennes du F1 valent 0,972. Quand les classes sont déséquilibrées, la moyenne macro donne autant d'importance aux petites classes qu'aux grandes : c'est souvent la plus honnête. Le rappel des 8 (0,923) est le plus faible : c'est le chiffre que le modèle reconnaît le moins bien.

## En Python

```python
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (classification_report, confusion_matrix, f1_score,
                             precision_score, recall_score)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

donnees = load_breast_cancer(as_frame=True)
X, y = donnees.data, 1 - donnees.target                       # 1 = maligne
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
modele = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)
pred = modele.predict(X_te)

print(confusion_matrix(y_te, pred))                           # [[90  0] [ 2 51]]
print(round(precision_score(y_te, pred), 3),                  # 1.0
      round(recall_score(y_te, pred), 3),                     # 0.962
      round(f1_score(y_te, pred), 3))                         # 0.981
print(classification_report(y_te, pred, target_names=["bénigne", "maligne"], digits=3))
```

## À retenir

- La matrice de confusion compte les vrais et faux positifs et négatifs : elle décrit complètement les erreurs.
- Exactitude : la proportion de bonnes réponses ; trompeuse quand les classes sont déséquilibrées.
- Rappel = $\dfrac{\text{VP}}{\text{VP} + \text{FN}}$ (les positifs détectés) ; précision = $\dfrac{\text{VP}}{\text{VP} + \text{FP}}$ (les alertes justifiées).
- Le F1 est la moyenne harmonique de la précision et du rappel ; on choisit la métrique selon le coût des erreurs.
- En multiclasse : matrice $K \times K$, métriques par classe, moyennes macro et pondérée.

## Réponses

**Questions de rappel.**

1. Première espèce : rejeter $H_0$ à tort (un faux positif) ; deuxième espèce : ne pas rejeter $H_0$ alors qu'elle est fausse (un faux négatif).
2. Parce que la maladie est rare : la plupart des positifs viennent des 99 % de personnes saines, dont une petite fraction suffit à dépasser le nombre de vrais malades détectés.
3. Elle prédit la classe 1 si sa probabilité dépasse le seuil, 0,5 par défaut.

**À vous (1).** VP = 30, FP = 6, FN = 10, VN = 154. Exactitude $\dfrac{184}{200} = 0{,}92$ ; précision $\dfrac{30}{36} \approx 0{,}83$ ; rappel $\dfrac{30}{40} = 0{,}75$.

**À vous (2).** L'exactitude est portée par les 855 vrais négatifs, faciles à obtenir quand 95 % des personnes sont saines. Le F1 ne regarde que la classe positive, et il est tiré vers le bas par la précision médiocre (0,32).
