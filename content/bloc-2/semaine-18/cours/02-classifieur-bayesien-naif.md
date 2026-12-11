# Le classifieur bayésien naïf

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Énoncez la formule de Bayes pour $P(A \mid B)$ (semaine 9).
2. Si deux événements $A$ et $B$ sont indépendants, que vaut $P(A \cap B)$ ?
3. Quelle est la densité de la loi normale de moyenne $\mu$ et d'écart-type $\sigma$ (semaine 10) ?

## Objectifs du cours

- Comprendre le **classifieur bayésien naïf** : la formule de Bayes plus une hypothèse d'indépendance.
- Calculer à la main une prédiction pour un filtre antispam.
- Connaître le **lissage de Laplace** et les variantes gaussienne et multinomiale.
- Savoir quand ce modèle est un bon choix, et pourquoi ses probabilités sont souvent trop tranchées.

## Pourquoi c'est utile en IA

Le classifieur bayésien naïf est l'un des plus anciens algorithmes d'apprentissage, et il reste utile : les premiers filtres antispam efficaces, à la fin des années 1990, reposaient sur lui. Il s'entraîne en un seul passage sur les données (il suffit de compter), il prédit instantanément, il marche avec très peu d'exemples et des dizaines de milliers de variables, comme les mots d'un vocabulaire. C'est une excellente référence pour classer des textes, et une application directe de la formule de Bayes de la semaine 9 : le modèle est **génératif**, il décrit comment chaque classe produit ses données.

## L'idée

On veut la probabilité de chaque classe $c$ sachant les variables $x_1, \dots, x_d$. La formule de Bayes donne :

$$P(c \mid x_1, \dots, x_d) = \frac{P(c) \, P(x_1, \dots, x_d \mid c)}{P(x_1, \dots, x_d)}$$

- $P(c)$ est la probabilité **a priori** de la classe : sa fréquence dans l'entraînement.
- $P(x_1, \dots, x_d \mid c)$ est la **vraisemblance** : la probabilité d'observer ces variables dans la classe $c$.
- Le dénominateur est le même pour toutes les classes : pour comparer les classes, on peut l'ignorer, puis normaliser à la fin.

Estimer la vraisemblance jointe de $d$ variables est impossible dès que $d$ est grand : il faudrait observer chaque combinaison de valeurs. L'hypothèse **naïve** consiste à supposer les variables **indépendantes sachant la classe** :

$$P(x_1, \dots, x_d \mid c) = P(x_1 \mid c) \times P(x_2 \mid c) \times \dots \times P(x_d \mid c)$$

Il ne reste qu'à estimer chaque $P(x_j \mid c)$ séparément, ce qui se fait en comptant. La prédiction est la classe qui maximise $P(c) \prod_j P(x_j \mid c)$.

L'hypothèse est presque toujours fausse : dans un spam, « gagnez » et « gratuit » apparaissent souvent ensemble. Mais le classifieur n'a pas besoin de probabilités exactes, seulement de **classer** les classes dans le bon ordre, et il y parvient souvent malgré tout.

## Un filtre antispam à la main

On dispose de 12 SMS : 5 spams et 7 messages normaux. Après découpage en mots, le vocabulaire compte 49 mots ; les spams contiennent 30 mots au total, les messages normaux 40. Quelques comptes :

| Mot     | Dans les spams | Dans les messages normaux |
| ------- | -------------- | ------------------------- |
| cliquez | 3              | 0                         |
| gratuit | 2              | 0                         |
| vite    | 2              | 1                         |
| cadeau  | 1              | 1                         |
| soir    | 0              | 3                         |

On classe le message « cliquez vite ». Avec le modèle **multinomial** (pour des comptes de mots) et le **lissage de Laplace**, la probabilité d'un mot dans une classe est :

$$P(\text{mot} \mid c) = \frac{\text{nombre d'occurrences du mot dans } c + 1}{\text{nombre de mots dans } c + \text{taille du vocabulaire}}$$

- Spam : $P(\text{spam}) = \dfrac{5}{12}$, $P(\text{cliquez} \mid \text{spam}) = \dfrac{3 + 1}{30 + 49} = \dfrac{4}{79}$, $P(\text{vite} \mid \text{spam}) = \dfrac{3}{79}$. Produit : $\dfrac{5}{12} \times \dfrac{4}{79} \times \dfrac{3}{79} \approx 8{,}01 \times 10^{-4}$.
- Normal : $P(\text{normal}) = \dfrac{7}{12}$, $P(\text{cliquez} \mid \text{normal}) = \dfrac{0 + 1}{40 + 49} = \dfrac{1}{89}$, $P(\text{vite} \mid \text{normal}) = \dfrac{2}{89}$. Produit : $\approx 1{,}47 \times 10^{-4}$.

En normalisant : $P(\text{spam} \mid \text{cliquez vite}) = \dfrac{8{,}01}{8{,}01 + 1{,}47} \approx 0{,}845$. Le message est classé spam, avec la même probabilité que celle calculée par scikit-learn.

> **À vous (1).** Calculez de même la probabilité que le message « gratuit soir » soit un spam (le mot « ce » n'est pas compté ici).

## Le lissage de Laplace

Pourquoi ajouter 1 à chaque compte ? Sans lissage, « cliquez » n'apparaît jamais dans un message normal, donc $P(\text{cliquez} \mid \text{normal}) = 0$ : un seul mot suffirait à rendre la classe « normal » impossible, quels que soient les autres mots. Pire, le message « merci pour le pain gratuit » contient « merci », jamais vu dans un spam, et « gratuit », jamais vu dans un message normal : les deux produits valent 0, et le modèle ne peut plus rien dire.

Le lissage ajoute une occurrence fictive de chaque mot à chaque classe : aucune probabilité n'est nulle. C'est le paramètre `alpha` de scikit-learn (1 par défaut) ; on peut le régler par validation croisée. Avec le lissage, « merci pour le pain gratuit » est classé normal, avec une probabilité de 0,846.

En pratique, on additionne des **logarithmes** de probabilités plutôt que de multiplier des probabilités : un produit de milliers de petits nombres deviendrait trop petit pour être représenté en machine.

## Les variantes

Le choix de la loi $P(x_j \mid c)$ dépend du type des variables :

- **multinomiale** (`MultinomialNB`) : pour des comptes, typiquement le nombre d'occurrences de chaque mot ;
- **de Bernoulli** (`BernoulliNB`) : pour des variables binaires, par exemple « le mot est présent ou non » ;
- **gaussienne** (`GaussianNB`) : pour des variables continues ; dans chaque classe, chaque variable suit une loi normale dont on estime la moyenne et la variance.

**Exemple.** Sur les vins (13 mesures continues, même découpage qu'au cours 1), `GaussianNB` obtient 96,3 % d'exactitude sur le test, contre 100 % pour une régression logistique standardisée. Il n'a besoin d'aucune standardisation : chaque variable est modélisée séparément, dans sa propre unité.

![Les histogrammes du taux d'alcool des vins des trois cépages, superposés, avec pour chacun la courbe en cloche de la loi normale estimée par le modèle : le cépage 1 autour de 12,3 %, le cépage 2 autour de 13,2 %, le cépage 0 autour de 13,7 %. Les courbes se chevauchent beaucoup.](images/naif-gaussien.svg 'Pour chaque variable et chaque classe, le modèle gaussien estime une moyenne et une variance ; ici le taux d’alcool seul sépare mal les cépages, mais le produit des 13 variables les distingue.')

## Des probabilités trop sûres d'elles

Quand les variables sont fortement corrélées, l'hypothèse d'indépendance compte plusieurs fois la même information. Sur les tumeurs du sein, le rayon et le périmètre sont corrélés à 0,998 : le modèle les traite comme deux indices indépendants, et multiplie deux fois la même preuve. Résultat : `GaussianNB` obtient 91,6 % d'exactitude, mais **94 %** de ses probabilités sur le test sont inférieures à 0,01 ou supérieures à 0,99. Il est trop sûr de lui. On dit que ses probabilités sont mal **calibrées** : on peut se servir de son classement, mais pas de ses probabilités comme de vrais risques (par exemple pour choisir un seuil selon des coûts, semaine 17).

## Forces et faiblesses

| Forces                                                  | Faiblesses                                           |
| ------------------------------------------------------- | ---------------------------------------------------- |
| Entraînement et prédiction très rapides                 | Hypothèse d'indépendance rarement vraie              |
| Marche avec peu d'exemples                              | Probabilités mal calibrées                           |
| Supporte des dizaines de milliers de variables          | Souvent battu par un modèle discriminatif bien réglé |
| Simple, interprétable, référence solide pour les textes | Sensible à la façon de représenter les variables     |

La régression logistique, elle, est **discriminative** : elle modélise directement $P(c \mid x)$ sans décrire comment les données sont produites. Avec beaucoup de données, elle fait en général mieux ; avec peu de données, le classifieur bayésien naïf est souvent meilleur.

> **À vous (2).** Pourquoi le classifieur bayésien naïf gaussien n'a-t-il pas besoin de standardisation, contrairement aux k plus proches voisins ?

## En Python

```python
import numpy as np
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB

sms = [
    ("gagnez un iphone gratuit cliquez vite", 1), ("offre gratuite gagnez un bon d achat", 1),
    ("cliquez ici pour votre cadeau gratuit", 1), ("vous avez gagné un voyage appelez vite", 1),
    ("promo exclusive cliquez pour gagner", 1), ("on se retrouve à midi pour déjeuner", 0),
    ("peux tu m appeler ce soir", 0), ("merci pour le cadeau c était parfait", 0),
    ("le train a du retard j arrive vite", 0), ("tu viens au cinéma ce soir", 0),
    ("n oublie pas le pain pour ce soir", 0), ("réunion déplacée à demain midi", 0),
]
textes, etiquettes = zip(*sms)
vectoriseur = CountVectorizer()                        # compte les mots (de 2 lettres ou plus)
X = vectoriseur.fit_transform(textes)
print(len(vectoriseur.vocabulary_))                    # 49
modele = MultinomialNB(alpha=1.0).fit(X, np.array(etiquettes))

nouveaux = ["cliquez vite", "on déjeune ce soir", "appelez vite pour votre cadeau"]
print(np.round(modele.predict_proba(vectoriseur.transform(nouveaux))[:, 1], 3))   # [0.845 0.031 0.854]
```

## À retenir

- Le classifieur bayésien naïf applique la formule de Bayes en supposant les variables indépendantes sachant la classe : $P(c \mid x) \propto P(c) \prod_j P(x_j \mid c)$.
- Il s'entraîne en comptant, prédit instantanément et marche avec peu d'exemples et beaucoup de variables : idéal pour les textes.
- Le lissage de Laplace évite les probabilités nulles ; on calcule en logarithmes.
- Variantes : multinomiale (comptes), Bernoulli (binaire), gaussienne (continu).
- Ses probabilités sont souvent trop tranchées : fiez-vous à son classement plus qu'à ses probabilités.

## Réponses

**Questions de rappel.**

1. $P(A \mid B) = \dfrac{P(B \mid A)\,P(A)}{P(B)}$.
2. $P(A \cap B) = P(A) \times P(B)$.
3. $f(x) = \dfrac{1}{\sigma\sqrt{2\pi}} \exp\left(-\dfrac{(x - \mu)^2}{2\sigma^2}\right)$.

**À vous (1).** Spam : $\dfrac{5}{12} \times \dfrac{2 + 1}{79} \times \dfrac{0 + 1}{79} \approx 2{,}00 \times 10^{-4}$. Normal : $\dfrac{7}{12} \times \dfrac{0 + 1}{89} \times \dfrac{3 + 1}{89} \approx 2{,}95 \times 10^{-4}$. Probabilité de spam : $\dfrac{2{,}00}{2{,}00 + 2{,}95} \approx 0{,}40$. Le message est classé normal. (Avec « ce », qui apparaît trois fois dans les messages normaux, scikit-learn donne 0,161 pour « gratuit ce soir ».)

**À vous (2).** Parce que chaque variable est modélisée séparément, par sa propre loi normale dans sa propre unité : changer d'unité change la moyenne et l'écart-type estimés, mais pas les probabilités. Les variables ne sont jamais additionnées entre elles, alors qu'une distance additionne les écarts de toutes les variables.
