# Préparer l'examen du bloc

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Citez, sans regarder vos notes, trois notions du bloc qui servent directement à entraîner un modèle.
2. Quelle semaine du bloc vous a semblé la plus difficile ? Pourquoi ?
3. Que vaut la perte d'entropie croisée d'un modèle qui donne la probabilité 0,5 à la bonne classe (cours 2) ?

## Objectifs du cours

- Avoir une vue d'ensemble des douze semaines du bloc 1 et de leurs liens.
- Connaître le déroulement de l'**examen du bloc**.
- Organiser ses révisions avec des méthodes qui marchent : **se tester**, **espacer**, **mélanger**.
- Repérer ses points faibles et les retravailler avant l'examen.

## Pourquoi c'est utile en IA

Les blocs suivants (apprentissage automatique, réseaux de neurones, modèles de langage) s'appuient en permanence sur ce bloc : un produit matriciel à chaque couche, un gradient à chaque étape, une entropie croisée dans chaque perte, une incertitude dans chaque évaluation. Un trou en algèbre linéaire ou en probabilités se paie plus tard, quand tout s'empile. L'examen sert à vérifier que les fondations tiennent ; ce cours vous aide à le préparer efficacement.

## Le bloc en une page

Le bloc 1 forme une chaîne : chaque partie sert la suivante, et toutes convergent vers une même idée, **entraîner un modèle, c'est minimiser une perte calculée sur des données incertaines**.

| Semaines | Thème               | Ce qu'il faut savoir faire                                                                                                                                         | À quoi ça sert                                                            |
| -------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| 3 à 6    | Algèbre linéaire    | combinaisons linéaires, base et rang ; produit matriciel, inverse, déterminant ; produit scalaire, normes, projection, moindres carrés ; valeurs propres, SVD, ACP | représenter les données et les couches d'un réseau ; réduire la dimension |
| 7 et 8   | Calcul différentiel | dérivées partielles, gradient, lignes de niveau ; jacobienne, règle de la chaîne, hessienne, rétropropagation                                                      | calculer comment la perte change quand les poids changent                 |
| 9 et 10  | Probabilités        | Bayes, lois discrètes et continues, espérance, variance, covariance ; loi des grands nombres, théorème central limite                                              | modéliser l'incertitude des données                                       |
| 11 et 12 | Statistique         | biais et variance, maximum de vraisemblance, MAP ; intervalles de confiance, tests, A/B, bootstrap, bayésien                                                       | construire les pertes ; savoir si un résultat est réel                    |
| 13       | Optimisation        | convexité, descente de gradient, mini-lots, momentum, Adam, Lagrange                                                                                               | minimiser la perte                                                        |
| 14       | Information         | entropie, entropie croisée, divergence KL, information mutuelle                                                                                                    | comprendre les pertes de classification                                   |

Un fil rouge relie tout : pour une régression logistique, les données sont une **matrice** (semaines 3 à 6), le modèle produit une **probabilité** (semaine 9), la perte est l'**entropie croisée** (semaine 14), qui vient du **maximum de vraisemblance** (semaine 11) ; on la minimise par **descente de gradient** (semaine 13), avec un gradient calculé par la **règle de la chaîne** (semaine 8) ; on rapporte la précision avec un **intervalle de confiance** (semaine 12).

> **À vous (1).** Faites le même exercice pour la régression linéaire par moindres carrés : quelle semaine donne la solution exacte, laquelle justifie l'erreur quadratique, laquelle permet d'entraîner le modèle sans formule ?

## L'examen du bloc

L'examen du bloc 1 se passe sur la plateforme, comme les quiz, mais avec quelques différences :

- **24 questions**, tirées au hasard dans une banque, réparties par thème : 6 en algèbre linéaire, 4 en calcul différentiel, 4 en probabilités, 4 en statistique, 3 en optimisation et 3 en théorie de l'information. Deux tentatives n'ont donc pas les mêmes questions.
- **60 minutes**, en une seule fois.
- **Seuil de réussite : 70 %**, soit au moins 17 bonnes réponses sur 24.
- En cas d'échec, vous pouvez le **repasser après 48 heures**. La plateforme vous indique les **semaines à revoir**, d'après les questions manquées.
- Le **bloc 2 s'ouvre** quand l'examen du bloc 1 est réussi.

Les questions ressemblent à celles des quiz hebdomadaires : choix unique, choix multiples, vrai ou faux, réponses numériques. Elles portent sur la compréhension et sur de petits calculs faisables à la main, sans code. Gardez une feuille et un crayon à portée de main ; une calculatrice simple suffit.

## Réviser efficacement

La recherche en sciences de l'apprentissage est très claire sur ce qui marche, et sur ce qui ne marche pas.

**Ce qui marche peu** : relire ses notes, surligner, regarder à nouveau les vidéos. Ces activités donnent une impression de maîtrise (« je reconnais tout ça »), mais reconnaître n'est pas savoir retrouver.

**Ce qui marche** :

1. **Se tester** (la pratique de récupération). Chercher à retrouver une notion de mémoire, même en échouant, la fixe bien mieux que la relire. Refaites les quiz, les « À vous » et les séries mélangées **sans regarder** le cours, puis corrigez-vous.
2. **Espacer**. Trois séances de 30 minutes réparties sur la semaine valent mieux qu'une séance de 90 minutes la veille. L'oubli entre deux séances oblige à un effort de récupération, et c'est cet effort qui consolide.
3. **Mélanger**. Alterner des exercices de semaines différentes oblige à reconnaître **quelle** méthode utiliser, comme à l'examen. C'est le principe des séries mélangées de chaque semaine.
4. **Expliquer**. Expliquer une notion à voix haute, ou par écrit, à quelqu'un qui ne la connaît pas, révèle immédiatement ce qu'on ne comprend pas vraiment.

## Un plan de révision sur une semaine

| Jour | Activité                                                                                                   | Durée  |
| ---- | ---------------------------------------------------------------------------------------------------------- | ------ |
| 1    | Refaire les quiz des semaines 3 à 6 sans notes ; noter les questions manquées                              | 1 h    |
| 2    | Refaire les quiz des semaines 7 à 10 ; noter les questions manquées                                        | 1 h    |
| 3    | Refaire les quiz des semaines 11 à 14 ; noter les questions manquées                                       | 1 h    |
| 4    | Retravailler les notions manquées : relire la section du cours, puis refaire les « À vous » correspondants | 1 h 30 |
| 5    | Construire sa fiche de synthèse (voir ci-dessous), de mémoire, puis la compléter avec les cours            | 1 h    |
| 6    | Faire l'examen blanc corrigé (cours suivant) en 3 heures, sans notes, puis se corriger avec le barème      | 3 h 30 |
| 7    | Repos léger, puis l'examen                                                                                 | 1 h    |

Adaptez ce plan à votre rythme, mais gardez ses principes : commencer par se tester, consacrer son temps aux points faibles, finir par du mélangé. Les séries mélangées des semaines 9 à 14 et les exercices de ce cours restent un bon entraînement complémentaire.

## Construire sa fiche de synthèse

Une fiche de synthèse d'une ou deux pages, écrite à la main, est l'un des meilleurs outils de révision, à condition de l'écrire **de mémoire d'abord**, puis de la compléter. Pour chaque thème, notez :

- les **définitions** clés (base, rang, valeur propre, gradient, espérance, vraisemblance, entropie…) ;
- les **formules** à connaître par cœur, par exemple :
  - $\det\begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc$ ; $\vec{a} \cdot \vec{b} = \|\vec{a}\|\,\|\vec{b}\|\cos\theta$ ; $A^\top A\hat{x} = A^\top\vec{y}$ ;
  - $\nabla\|A\vec{\theta} - \vec{y}\|^2 = 2A^\top(A\vec{\theta} - \vec{y})$ ; $\sigma' = \sigma(1 - \sigma)$ ;
  - $P(H \mid E) = \dfrac{P(H)P(E \mid H)}{P(E)}$ ; $\text{Var}(aX + b) = a^2\text{Var}(X)$ ; $\bar{X}_n \approx \mathcal{N}\!\left(\mu, \dfrac{\sigma^2}{n}\right)$ ;
  - $\text{EQM} = \text{biais}^2 + \text{variance}$ ; $\bar{x} \pm 1{,}96\,\dfrac{s}{\sqrt{n}}$ ;
  - $w \leftarrow w - \eta\nabla f(w)$, avec $\eta < \dfrac{2}{L}$ ; $\nabla f = \lambda\nabla g$ ;
  - $H = -\sum p\log p$ ; $H(p, q) = H(p) + D_{\text{KL}}(p \,\|\, q)$ ;
- un **exemple** type par notion, que vous savez refaire ;
- les **pièges** classiques (ci-dessous).

## Les pièges classiques

- $AB \neq BA$ ; l'ordre d'une composition se lit de droite à gauche (semaine 4).
- Une corrélation nulle n'implique pas l'indépendance (semaine 10).
- $P(E \mid H) \neq P(H \mid E)$ : pensez à la rareté de l'hypothèse (semaine 9).
- $E[g(X)] \neq g(E[X])$ en général, mais $E[X + Y] = E[X] + E[Y]$ toujours (semaine 9).
- Les variances s'additionnent pour des variables **indépendantes** ; l'écart-type d'une moyenne est divisé par $\sqrt{n}$, pas par $n$ (semaine 10).
- Une p-valeur n'est pas la probabilité que $H_0$ soit vraie (semaine 12).
- Un taux d'apprentissage trop grand fait diverger la descente ; des variables non standardisées la ralentissent (semaine 13).
- La divergence KL n'est pas symétrique (semaine 14).

> **À vous (2).** Pour chacun de ces pièges, écrivez un exemple chiffré qui montre l'erreur. Si vous n'y arrivez pas pour l'un d'eux, c'est une notion à retravailler.

## Le jour de l'examen

- Lisez chaque énoncé jusqu'au bout, en particulier les unités et les mots « toujours », « jamais », « en général ».
- Pour un calcul, posez-le sur papier : les erreurs viennent souvent de calculs faits de tête.
- Ne restez pas bloqué : avec 60 minutes pour 24 questions, vous avez 2 min 30 par question en moyenne. Passez et revenez.
- Pour un choix multiple, jugez chaque proposition séparément, comme un vrai ou faux.
- Si l'examen n'est pas réussi du premier coup, ce n'est pas grave : utilisez la liste des semaines à revoir, retravaillez-les pendant les 48 heures, et repassez-le.

## À retenir

- Le bloc 1 converge vers une idée : entraîner un modèle, c'est minimiser une perte calculée sur des données incertaines.
- L'examen : 24 questions tirées par thème, 60 minutes, seuil de 70 %, nouvelle tentative possible après 48 heures ; sa réussite ouvre le bloc 2.
- Réviser, c'est surtout **se tester**, **espacer** et **mélanger**, pas relire.
- Une fiche de synthèse écrite de mémoire, puis complétée, révèle ce qu'il reste à apprendre.
- Connaître les pièges classiques évite la plupart des erreurs.

## Réponses

**Questions de rappel.**

1. Par exemple : le produit matriciel (une couche), le gradient et la règle de la chaîne (la rétropropagation), la descente de gradient (l'entraînement), l'entropie croisée (la perte).
2. La réponse est personnelle : notez cette semaine en priorité dans votre plan de révision.
3. $-\ln 0{,}5 \approx 0{,}693$.

**À vous (1).** La solution exacte vient des équations normales $A^\top A\hat{x} = A^\top\vec{y}$ (semaine 5) ; l'erreur quadratique est justifiée par le maximum de vraisemblance avec un bruit normal (semaine 11) ; sans formule, on l'entraîne par descente de gradient (semaine 13), avec le gradient $\dfrac{2}{n}A^\top(A\vec{\theta} - \vec{y})$ (semaines 7 et 8).

**À vous (2).** Par exemple : $A = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$ et $B = \begin{pmatrix} 0 & 0 \\ 1 & 0 \end{pmatrix}$ donnent $AB \neq BA$ ; $X$ uniforme sur $\{-1, 0, 1\}$ et $Y = X^2$ ont une covariance nulle sans être indépendantes ; $X$ uniforme sur $\{0, 2\}$ donne $E[X^2] = 2 \neq E[X]^2 = 1$.
