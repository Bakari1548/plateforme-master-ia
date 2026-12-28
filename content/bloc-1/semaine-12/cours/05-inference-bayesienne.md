# L'inférence bayésienne

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Énoncez la formule de Bayes (semaine 9).
2. Qu'est-ce que l'estimation MAP, et quelle est sa différence avec le maximum de vraisemblance (semaine 11, cours 4) ?
3. Que signifie « 95 % » dans « intervalle de confiance à 95 % » (cours 1) ?

## Objectifs du cours

- Traiter un paramètre inconnu comme une **variable aléatoire**, décrite par une loi.
- Passer d'une loi **a priori** à une loi **a posteriori** avec la formule de Bayes.
- Utiliser le modèle **bêta-binomial** pour estimer une proportion.
- Calculer un **intervalle de crédibilité** et la probabilité qu'une version soit meilleure qu'une autre.

## Pourquoi c'est utile en IA

L'approche des cours 1 à 4, dite **fréquentiste**, répond à des questions indirectes : « si $H_0$ était vraie, ces données seraient-elles surprenantes ? ». L'approche **bayésienne** répond aux questions qu'on se pose vraiment : « quelle est la probabilité que la version B soit meilleure ? », « entre quelles valeurs le taux de clic se trouve-t-il probablement ? ». Elle permet aussi d'intégrer des connaissances préalables et de mettre à jour ses conclusions à chaque nouvelle donnée. Elle est au cœur des filtres anti-spam, de l'optimisation bayésienne des hyperparamètres, des algorithmes de recommandation qui explorent (bandits) et des modèles qui quantifient leur propre incertitude.

## Le paramètre comme variable aléatoire

En statistique fréquentiste, le taux de clic $p$ est un nombre fixe et inconnu ; seules les données sont aléatoires. En statistique bayésienne, on décrit ce qu'on **sait** de $p$ par une loi de probabilité : une valeur probable reçoit une forte densité, une valeur peu crédible une faible densité.

La méthode tient en trois étapes :

1. **L'a priori** $f(p)$ : ce qu'on croit avant de voir les données.
2. **La vraisemblance** $L(p) = P(\text{données} \mid p)$ : la même qu'à la semaine 11.
3. **L'a posteriori** $f(p \mid \text{données})$ : ce qu'on croit après, donné par la formule de Bayes.

$$
f(p \mid \text{données}) = \frac{P(\text{données} \mid p)\, f(p)}{P(\text{données})} \;\propto\; L(p) \times f(p)
$$

Le dénominateur ne dépend pas de $p$ : c'est une constante qui fait que l'aire sous la courbe vaut 1. En pratique, on retient : **a posteriori ∝ vraisemblance × a priori**.

## Le modèle bêta-binomial

Pour une proportion, l'a priori le plus pratique est la **loi bêta** $\text{Beta}(a, b)$, une loi sur $[0, 1]$ de densité proportionnelle à $p^{a - 1}(1 - p)^{b - 1}$. Sa moyenne vaut $\dfrac{a}{a + b}$.

- $\text{Beta}(1, 1)$ est la loi uniforme : on n'a aucune préférence.
- $\text{Beta}(2, 38)$ est concentrée autour de 5 % : c'est l'a priori de quelqu'un qui sait que les bannières font en général 5 % de clics.

Avec $k$ succès sur $n$ essais, la vraisemblance est proportionnelle à $p^k(1 - p)^{n - k}$. On multiplie, et les exposants s'additionnent :

$$
\text{Beta}(a, b) \;\xrightarrow{\;k \text{ succès}, \; n - k \text{ échecs}\;}\; \text{Beta}(a + k,\; b + n - k)
$$

L'a posteriori est encore une loi bêta : il suffit d'**ajouter les succès à $a$ et les échecs à $b$**. On peut lire $a$ et $b$ comme des succès et des échecs « imaginaires » vus avant l'expérience : c'est exactement le lissage de Laplace de la semaine 11, qui correspond à l'a priori $\text{Beta}(1, 1)$.

**Exemple résolu : les clics.** 7 clics sur 20 affichages.

1. A priori uniforme $\text{Beta}(1, 1)$ : a posteriori $\text{Beta}(8, 14)$, de moyenne $\dfrac{8}{22} \approx 0{,}364$. Son mode, $\dfrac{7}{20} = 0{,}35$, est l'estimation MAP, ici égale au maximum de vraisemblance.
2. A priori informé $\text{Beta}(2, 38)$ : a posteriori $\text{Beta}(9, 51)$, de moyenne $\dfrac{9}{60} = 0{,}15$. Avec seulement 20 affichages, l'expérience passée pèse lourd : 35 % de clics sur un si petit échantillon est probablement de la chance.

![Trois courbes de densité sur l'axe des proportions de 0 à 0,7. En gris pointillé, l'a priori Beta(2, 38), un pic étroit près de 0,05. En orange, la vraisemblance des 7 clics sur 20, une bosse centrée sur 0,35. En bleu, l'a posteriori Beta(9, 51), un pic centré sur 0,15, entre les deux.](images/beta-posterior.svg 'L’a posteriori combine l’a priori et les données : il se place entre les deux, plus près de celui qui apporte le plus d’information.')

Plus les données s'accumulent, plus elles dominent l'a priori. Avec le même a priori $\text{Beta}(2, 38)$ et la même proportion de clics : 70 clics sur 200 affichages donnent l'a posteriori $\text{Beta}(72, 168)$, de moyenne 30 % ; 700 clics sur 2 000 donnent $\text{Beta}(702, 1\,338)$, de moyenne 34,4 %, presque la proportion observée. L'a priori compte quand on a peu de données, et s'efface ensuite.

> **À vous (1).** On part de l'a priori $\text{Beta}(1, 1)$ et l'on observe 3 clics sur 3 affichages. Quelle est la loi a posteriori ? Sa moyenne ? Comparez avec le maximum de vraisemblance.

## L'intervalle de crédibilité

L'a posteriori décrit tout ce qu'on sait de $p$. On le résume par un **intervalle de crédibilité** : l'intervalle qui contient 95 % de la probabilité a posteriori, entre ses quantiles 2,5 % et 97,5 %.

Pour $\text{Beta}(8, 14)$ : $[0{,}18 \,;\, 0{,}57]$. Cette fois, la phrase interdite au cours 1 est correcte : **« il y a 95 % de chances que $p$ soit entre 0,18 et 0,57 »**, compte tenu de l'a priori et des données. C'est l'interprétation que la plupart des gens donnent spontanément à un intervalle de confiance.

Avec un a priori uniforme et beaucoup de données, intervalle de confiance et intervalle de crédibilité sont presque identiques numériquement ; seule leur interprétation diffère.

## Mettre à jour au fil des données

L'a posteriori d'aujourd'hui devient l'a priori de demain. Si l'on observe d'abord 7 clics sur 20, puis 5 sur 30, on passe de $\text{Beta}(1, 1)$ à $\text{Beta}(8, 14)$, puis à $\text{Beta}(13, 39)$ : exactement le résultat qu'on aurait obtenu avec 12 clics sur 50 en une seule fois. L'ordre et le découpage des données n'ont aucune importance. Cette propriété rend l'approche bayésienne naturelle pour les systèmes qui apprennent en continu.

## Le test A/B bayésien

Reprenons le test du cours 3 : A a 200 achats sur 4 000 visiteurs, B en a 250 sur 4 000. Avec des a priori uniformes :

- $p_A \sim \text{Beta}(201, 3\,801)$ et $p_B \sim \text{Beta}(251, 3\,751)$.

On tire 100 000 valeurs de chaque loi et on compte :

- $P(p_B > p_A) \approx 0{,}99$ : il y a 99 % de chances que B soit meilleur ;
- le gain moyen $p_B - p_A$ vaut environ 1,25 point.

C'est une réponse directe à la question de l'équipe produit. Comparez avec « $p = 0{,}015$ », qui dit seulement que des données aussi contrastées seraient rares si les deux versions étaient identiques. Attention : la version bayésienne ne protège pas magiquement contre tous les pièges du cours 3 ; décider à l'avance de la règle d'arrêt reste une bonne pratique.

> **À vous (2).** Si $P(p_B > p_A) = 0{,}5$, que peut-on dire des deux versions ?

## Le choix de l'a priori

C'est la critique principale de l'approche bayésienne : l'a priori est subjectif. Trois réponses :

- On peut choisir un a priori **peu informatif** (uniforme, ou très étalé) quand on ne sait rien.
- Un a priori fondé sur des données passées est souvent plus honnête que de faire comme si l'on ne savait rien.
- On peut vérifier que la conclusion ne change pas beaucoup avec des a priori raisonnables différents : c'est une **analyse de sensibilité**.

Pour la plupart des modèles, l'a posteriori n'a pas de formule. On l'approche alors par simulation (méthodes de Monte-Carlo par chaînes de Markov), avec des bibliothèques comme PyMC. Le modèle bêta-binomial est un cas idéal, où tout se calcule à la main.

## En Python

```python
import numpy as np
from scipy import stats

# Les clics : a priori uniforme, 7 clics sur 20
post = stats.beta(1 + 7, 1 + 13)
print(round(post.mean(), 3))                       # 0.364
print(np.round(post.ppf([0.025, 0.975]), 2))       # [0.18 0.57]

# A priori informé Beta(2, 38)
post_info = stats.beta(2 + 7, 38 + 13)
print(round(post_info.mean(), 3))                  # 0.15

# Le test A/B bayésien
rng = np.random.default_rng(0)
pa = rng.beta(1 + 200, 1 + 3800, size=100_000)
pb = rng.beta(1 + 250, 1 + 3750, size=100_000)
print(round(np.mean(pb > pa), 3))                  # 0.992
print(round(np.mean(pb - pa), 4))                  # 0.0125
```

## À retenir

- En bayésien, le paramètre a une loi : a posteriori ∝ vraisemblance × a priori.
- Modèle bêta-binomial : $\text{Beta}(a, b)$ devient $\text{Beta}(a + k, b + n - k)$ après $k$ succès sur $n$ essais.
- L'intervalle de crédibilité s'interprète directement : 95 % de chances que le paramètre y soit.
- On peut calculer $P(p_B > p_A)$, la question qu'on se pose vraiment dans un test A/B.
- L'a priori compte avec peu de données et s'efface avec beaucoup ; on vérifie la sensibilité de la conclusion à son choix.

## Réponses

**Questions de rappel.**

1. $P(A \mid B) = \dfrac{P(B \mid A)\,P(A)}{P(B)}$.
2. L'estimation MAP maximise la loi a posteriori, c'est-à-dire la vraisemblance multipliée par l'a priori ; le maximum de vraisemblance ignore l'a priori.
3. Que la méthode de construction capture la vraie valeur dans 95 % des échantillons.

**À vous (1).** $\text{Beta}(4, 1)$, de moyenne $\dfrac{4}{5} = 0{,}8$. Le maximum de vraisemblance donne 1 ; l'a posteriori, plus prudent, laisse de la place aux valeurs plus faibles.

**À vous (2).** Qu'on ne sait pas du tout laquelle est meilleure : chacune a une chance sur deux. Les données ne permettent pas de les départager.
