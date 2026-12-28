# Le test A/B

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Quelle est l'erreur standard d'une proportion $\hat{p}$ observée sur $n$ individus (cours 1) ?
2. Si $X$ et $Y$ sont indépendantes, que vaut $\text{Var}(Y - X)$ (semaine 9) ?
3. Que mesure la puissance d'un test (cours 2) ?

## Objectifs du cours

- Concevoir un **test A/B** : randomisation, métrique principale, durée.
- Comparer deux proportions avec le **test z** et donner l'intervalle de confiance de la différence.
- Calculer la **taille d'échantillon** nécessaire avant de lancer le test.
- Éviter les pièges classiques, en particulier **regarder les résultats en continu**.

## Pourquoi c'est utile en IA

Un nouveau modèle de recommandation a de meilleurs scores hors ligne que l'ancien. Mais les utilisateurs cliqueront-ils davantage ? La seule façon fiable de le savoir est de déployer les deux modèles en parallèle sur des utilisateurs tirés au hasard, et de comparer. C'est le test A/B : toutes les grandes plateformes en font des milliers par an, pour valider leurs modèles, leurs interfaces et leurs prix. C'est l'application la plus directe des tests d'hypothèse.

## Le principe : une expérience contrôlée

On veut savoir si un nouveau bouton « Acheter » (la version B) augmente le taux de conversion par rapport au bouton actuel (la version A).

1. **Randomiser.** Chaque visiteur est affecté **au hasard** à A ou à B. C'est le point essentiel : grâce au hasard, les deux groupes sont comparables en tout (âge, appareil, heure de visite…), sauf le bouton. Une différence nette entre les groupes ne peut donc venir que du bouton, ou de la chance.
2. **Fixer la métrique à l'avance.** Une seule métrique principale, par exemple le taux de conversion. En regarder vingt après coup mène aux comparaisons multiples du cours 2.
3. **Fixer la taille de l'échantillon à l'avance**, et ne conclure qu'une fois cette taille atteinte (voir plus bas).

Comparer « avant » et « après » un changement n'est pas un test A/B : la saison, une campagne publicitaire ou une panne peuvent expliquer la différence.

## Comparer deux proportions

Après une semaine, chaque version a reçu 4 000 visiteurs :

| Version      | Visiteurs | Achats | Taux   |
| ------------ | --------- | ------ | ------ |
| A (actuelle) | 4 000     | 200    | 5,00 % |
| B (nouvelle) | 4 000     | 250    | 6,25 % |

B fait mieux de 1,25 point. Est-ce significatif ?

**Le test z pour deux proportions.**

1. $H_0$ : les deux versions ont le même taux, $p_A = p_B$.
2. Sous $H_0$, on estime le taux commun en regroupant tout : $\hat{p} = \dfrac{200 + 250}{8\,000} = 0{,}05625$.
3. L'erreur standard de la différence vaut (la variance d'une différence est la somme des variances) :

$$
\text{ES} = \sqrt{\hat{p}(1 - \hat{p})\left(\frac{1}{n_A} + \frac{1}{n_B}\right)} = \sqrt{0{,}05625 \times 0{,}94375 \times \frac{2}{4\,000}} \approx 0{,}00515
$$

4. La statistique : $z = \dfrac{0{,}0625 - 0{,}05}{0{,}00515} \approx 2{,}43$.
5. La p-valeur bilatérale : $P(|Z| \geq 2{,}43) \approx 0{,}015$.

$0{,}015 < 0{,}05$ : la différence est statistiquement significative.

**L'intervalle de confiance de la différence.** La p-valeur dit seulement « il y a probablement un effet ». L'intervalle dit **combien** :

$$
(\hat{p}_B - \hat{p}_A) \pm 1{,}96\sqrt{\frac{\hat{p}_A(1 - \hat{p}_A)}{n_A} + \frac{\hat{p}_B(1 - \hat{p}_B)}{n_B}} \approx [0{,}24 \,;\, 2{,}26] \text{ points}
$$

Le gain réel est probablement positif, mais il peut aller de presque rien à plus de 2 points. C'est cet intervalle qu'il faut présenter à une équipe produit, pas seulement « $p = 0{,}015$ ».

![Deux courbes en cloche qui se chevauchent partiellement, représentant l'incertitude sur le taux de conversion : celle de A centrée sur 5 %, celle de B centrée sur 6,25 %, chacune large d'environ un point et demi.](images/ab-test.svg 'L’incertitude sur chaque taux : les deux cloches se chevauchent, mais la différence est assez grande, par rapport à sa propre incertitude, pour être significative.')

> **À vous (1).** Avec 1 000 visiteurs par version et les mêmes taux (50 achats contre 62,5), la différence serait-elle encore significative ? Calculez $z$.

## Combien de visiteurs faut-il ?

La question doit être posée **avant** le test. On choisit :

- le taux actuel, ici 5 % ;
- le **plus petit effet qui vaut la peine** d'être détecté, par exemple $+1$ point (de 5 % à 6 %) ;
- le seuil $\alpha = 5\,\%$ et la puissance voulue, en général 80 %.

Une règle simple, valable pour $\alpha = 5\,\%$ et une puissance de 80 %, donne le nombre de visiteurs **par groupe** :

$$
n \approx \frac{16\,\bar{p}(1 - \bar{p})}{\delta^2}
$$

où $\delta$ est l'effet visé et $\bar{p}$ le taux moyen. Ici : $n \approx \dfrac{16 \times 0{,}055 \times 0{,}945}{0{,}01^2} \approx 8\,300$ visiteurs par version (la formule exacte donne 8 160).

Notre test, avec 4 000 visiteurs par version, n'avait qu'environ **50 %** de chances de détecter un gain d'un point. Il a eu de la chance de détecter quelque chose ; s'il n'avait rien vu, il n'aurait rien prouvé. Retenez aussi l'ordre de grandeur : détecter un effet deux fois plus petit demande **quatre fois** plus de visiteurs.

## Le piège du coup d'œil

Il est tentant de regarder la p-valeur tous les jours, et d'arrêter dès qu'elle passe sous 0,05. C'est une erreur grave. La p-valeur fluctue au fil des données ; en la regardant souvent, on finit par la voir passer sous le seuil par hasard.

Une simulation le montre : on compare deux versions **identiques** (5 % chacune), en regardant le test tous les 500 visiteurs jusqu'à 10 000. Si l'on s'arrête dès que $p < 0{,}05$, on déclare un gagnant dans environ **23 %** des cas, au lieu des 5 % promis. Le taux de faux positifs est multiplié par plus de quatre.

Les remèdes : fixer la taille d'échantillon et ne regarder qu'à la fin ; ou utiliser des méthodes conçues pour le suivi en continu (tests séquentiels, approche bayésienne du cours 5).

## D'autres pièges

- **La durée.** Faites durer le test des semaines complètes : le comportement du lundi n'est pas celui du samedi.
- **L'effet de nouveauté.** Un changement attire l'œil au début, puis l'effet s'estompe.
- **La bonne unité.** Randomisez par utilisateur, pas par page vue : un même utilisateur ne doit pas voir alternativement A et B.
- **Les métriques de garde-fou.** Un gain de clics qui fait chuter le temps passé ou augmenter les désabonnements n'est pas un vrai gain.

> **À vous (2).** Le taux de conversion actuel est de 10 %. Combien de visiteurs par version faut-il pour détecter un gain de 2 points (de 10 % à 12 %) ?

## En Python

```python
import numpy as np
from scipy import stats

achats = np.array([200, 250])
visiteurs = np.array([4000, 4000])
taux = achats / visiteurs

p_commun = achats.sum() / visiteurs.sum()
es = np.sqrt(p_commun * (1 - p_commun) * (1 / visiteurs).sum())
z = (taux[1] - taux[0]) / es
p_valeur = 2 * stats.norm.sf(abs(z))
print(round(z, 2), round(p_valeur, 3))                  # 2.43 0.015

es_diff = np.sqrt((taux * (1 - taux) / visiteurs).sum())
diff = taux[1] - taux[0]
print(np.round([diff - 1.96 * es_diff, diff + 1.96 * es_diff], 4))   # [0.0024 0.0226]

# Le même test, sous forme de tableau de contingence (khi-deux)
tableau = [[250, 3750], [200, 3800]]
print(round(stats.chi2_contingency(tableau, correction=False).pvalue, 3))   # 0.015
```

Le test du khi-deux sur le tableau « achat ou non » × « version » donne exactement la même p-valeur que le test z : ce sont deux écritures du même test.

## À retenir

- Un test A/B affecte les utilisateurs **au hasard** : c'est ce qui permet d'attribuer la différence au changement.
- Pour deux proportions : test z (ou khi-deux), puis intervalle de confiance de la différence pour la taille de l'effet.
- On calcule la taille d'échantillon **avant** : environ $\dfrac{16\,\bar{p}(1 - \bar{p})}{\delta^2}$ par groupe, pour $\alpha = 5\,\%$ et 80 % de puissance.
- Ne pas arrêter le test dès que $p < 0{,}05$ : regarder en continu multiplie les faux positifs.
- Une seule métrique principale, des semaines complètes, et des métriques de garde-fou.

## Réponses

**Questions de rappel.**

1. $\sqrt{\dfrac{\hat{p}(1 - \hat{p})}{n}}$.
2. $\text{Var}(X) + \text{Var}(Y)$.
3. La probabilité de rejeter $H_0$ quand elle est fausse, c'est-à-dire de détecter un effet qui existe.

**À vous (1).** $\text{ES} = \sqrt{0{,}05625 \times 0{,}94375 \times \dfrac{2}{1\,000}} \approx 0{,}0103$, donc $z \approx \dfrac{0{,}0125}{0{,}0103} \approx 1{,}21$ et $p \approx 0{,}23$. Avec quatre fois moins de visiteurs, la même différence n'est plus significative : $z$ est divisé par 2.

**À vous (2).** $\bar{p} = 0{,}11$ : $n \approx \dfrac{16 \times 0{,}11 \times 0{,}89}{0{,}02^2} \approx 3\,900$ visiteurs par version.
