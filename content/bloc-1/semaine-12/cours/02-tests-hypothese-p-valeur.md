# Tests d'hypothèse et p-valeur

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Une pièce équilibrée est lancée 100 fois. Quelle est l'espérance et l'écart-type du nombre de faces (semaine 9) ?
2. Pour une loi normale centrée réduite, que vaut $P(|Z| > 1{,}96)$ ?
3. Quelle est la marge d'erreur à 95 % d'une moyenne de 36 valeurs d'écart-type 6 (cours 1) ?

## Objectifs du cours

- Formuler une **hypothèse nulle** et une **hypothèse alternative**.
- Calculer et interpréter une **p-valeur**, et la comparer à un seuil $\alpha$.
- Distinguer les erreurs de **première** et de **deuxième espèce**, et définir la **puissance** d'un test.
- Reconnaître les pièges : comparaisons multiples, confusion entre « significatif » et « important ».

## Pourquoi c'est utile en IA

Une nouvelle architecture gagne 0,4 point de précision : progrès réel ou chance ? Une variable semble prédire le départ des clients : vraie relation ou coïncidence ? Les tests d'hypothèse donnent une méthode commune pour répondre, utilisée partout : dans les articles de recherche, les tests A/B des produits (cours 3), la sélection de variables. Savoir lire une p-valeur, et surtout savoir ce qu'elle ne dit **pas**, évite des conclusions fausses très coûteuses.

## Le raisonnement : supposer que rien ne se passe

Un ami prétend que sa pièce est truquée. Vous la lancez 100 fois : 60 faces. Est-ce la preuve d'une pièce truquée, ou une pièce normale peut-elle produire ce résultat par hasard ?

Le test d'hypothèse raisonne comme un procès : on suppose l'innocence, et on regarde si les preuves sont assez fortes pour la rejeter.

1. **L'hypothèse nulle** $H_0$ : « il ne se passe rien ». Ici, la pièce est équilibrée : $p = 0{,}5$.
2. **L'hypothèse alternative** $H_1$ : ce que l'on cherche à montrer. Ici, $p \neq 0{,}5$.
3. On calcule à quel point les données observées seraient **surprenantes si $H_0$ était vraie**.

Sous $H_0$, le nombre de faces suit une loi binomiale $\mathcal{B}(100 \,;\, 0{,}5)$, d'espérance 50 et d'écart-type $\sqrt{100 \times 0{,}5 \times 0{,}5} = 5$. Avoir 60 faces, c'est être à deux écarts-types de l'attendu.

## La p-valeur

La **p-valeur** est la probabilité, **si $H_0$ est vraie**, d'obtenir un résultat au moins aussi extrême que celui observé.

Pour la pièce, « au moins aussi extrême » signifie 60 faces ou plus, ou 40 faces ou moins (on cherche un écart dans les deux sens). Avec la loi binomiale :

$$
p\text{-valeur} = P(X \geq 60) + P(X \leq 40) \approx 0{,}057
$$

Si la pièce était équilibrée, on observerait un écart aussi grand environ une fois sur 17,5. C'est inhabituel, mais pas extraordinaire.

![La loi binomiale du nombre de faces sur 100 lancers d'une pièce équilibrée : des barres en cloche centrées sur 50. Les barres de 0 à 40 et de 60 à 100, aux deux extrémités, sont colorées en rouge ; leur surface totale vaut 0,057.](images/p-valeur.svg 'La p-valeur est la surface des queues : la probabilité, si la pièce est équilibrée, d’un écart au moins aussi grand que celui observé.')

**La règle de décision.** On fixe à l'avance un seuil $\alpha$, le plus souvent 5 %.

- Si $p\text{-valeur} < \alpha$ : on **rejette** $H_0$. Le résultat est dit **statistiquement significatif**.
- Sinon : on **ne rejette pas** $H_0$.

Ici, $0{,}057 > 0{,}05$ : on ne rejette pas l'hypothèse d'une pièce équilibrée. Attention au vocabulaire : on n'a **pas prouvé** que la pièce est équilibrée. On a seulement constaté que les données ne suffisent pas à montrer le contraire. Comme au tribunal, « non coupable » ne veut pas dire « innocent ».

> **À vous (1).** Avec la même pièce, vous obtenez 65 faces sur 100. Sans calcul exact, à combien d'écarts-types de 50 êtes-vous ? La p-valeur sera-t-elle plus grande ou plus petite que 5 % ?

## Le test de Student pour une moyenne

Pour une moyenne, on utilise la même logique avec la statistique

$$
t = \frac{\bar{x} - \mu_0}{s / \sqrt{n}}
$$

qui mesure l'écart à la valeur supposée $\mu_0$, en nombre d'erreurs standards (cours 1). Sous $H_0$, elle suit une loi de Student à $n - 1$ degrés de liberté.

**Exemple résolu : le temps de réaction.** Un éditeur affirme que le temps de réaction moyen dans son jeu est de 250 ms. Vous mesurez 12 joueurs : $\bar{x} = 254{,}5$ ms, $s \approx 9{,}28$ ms.

1. $H_0 : \mu = 250$ ; $H_1 : \mu \neq 250$.
2. $t = \dfrac{254{,}5 - 250}{9{,}28 / \sqrt{12}} \approx 1{,}68$.
3. Pour une loi de Student à 11 degrés de liberté, $P(|T| \geq 1{,}68) \approx 0{,}12$.
4. $0{,}12 > 0{,}05$ : rien ne permet de contredire l'éditeur.

Il y a un lien direct avec le cours 1 : on rejette $H_0 : \mu = \mu_0$ au seuil de 5 % exactement quand $\mu_0$ est **en dehors** de l'intervalle de confiance à 95 %. Ici, l'intervalle vaut environ $[248{,}6 \,;\, 260{,}4]$ et contient 250.

## Deux façons de se tromper

|                         | $H_0$ vraie                                  | $H_0$ fausse                                 |
| ----------------------- | -------------------------------------------- | -------------------------------------------- |
| On rejette $H_0$        | **Erreur de première espèce** (faux positif) | Bonne décision                               |
| On ne rejette pas $H_0$ | Bonne décision                               | **Erreur de deuxième espèce** (faux négatif) |

- La probabilité d'une erreur de première espèce est exactement $\alpha$ : avec $\alpha = 5\,\%$, on déclare « significatif » un effet inexistant une fois sur 20.
- La **puissance** est la probabilité de détecter un effet qui existe vraiment, c'est-à-dire de rejeter $H_0$ quand elle est fausse. Elle augmente avec la taille de l'effet et avec $n$. Un test sur un petit échantillon a souvent une puissance faible : il « ne voit rien », même quand il y a quelque chose.

Baisser $\alpha$ réduit les faux positifs, mais augmente les faux négatifs : c'est le même compromis que pour le seuil d'un classifieur (précision et rappel).

## Ce qu'une p-valeur ne dit pas

Une p-valeur de 0,03 ne signifie **pas** :

- « Il y a 3 % de chances que $H_0$ soit vraie. » La p-valeur se calcule **en supposant** $H_0$ vraie ; elle ne peut pas donner la probabilité de $H_0$. C'est l'erreur de la semaine 9 : $P(\text{données} \mid H_0) \neq P(H_0 \mid \text{données})$. Le cours 5 montre comment calculer la seconde.
- « L'effet est grand. » Avec un million d'utilisateurs, un gain de 0,01 point devient significatif, sans intérêt pratique. Un résultat **significatif** n'est pas forcément **important** : regardez toujours la taille de l'effet et son intervalle de confiance.
- « Le résultat sera reproduit. » Une p-valeur juste sous 0,05 reste fragile.

## Le piège des comparaisons multiples

Si vous testez 20 hypothèses toutes fausses au seuil de 5 %, la probabilité d'obtenir au moins un résultat « significatif » vaut

$$
1 - 0{,}95^{20} \approx 0{,}64
$$

Tester des dizaines de variantes, de sous-groupes ou d'hyperparamètres, puis ne rapporter que celui qui « marche », produit presque à coup sûr un faux positif. C'est le **p-hacking**. Les remèdes : fixer ses hypothèses à l'avance, corriger le seuil (la **correction de Bonferroni** utilise $\dfrac{\alpha}{m}$ pour $m$ tests), et confirmer sur de nouvelles données, comme un jeu de test qu'on n'a pas regardé.

> **À vous (2).** Vous comparez votre modèle à 10 concurrents, avec un test au seuil de 5 % pour chacun. Quel seuil utiliser avec la correction de Bonferroni ?

## En Python

```python
import numpy as np
from scipy import stats

# La pièce : test binomial exact
print(round(stats.binomtest(60, n=100, p=0.5).pvalue, 3))   # 0.057

# Le temps de réaction : test de Student
temps = np.array([248, 262, 239, 255, 270, 244, 251, 266, 258, 247, 253, 261])
res = stats.ttest_1samp(temps, popmean=250)
print(round(res.statistic, 2), round(res.pvalue, 3))       # 1.68 0.121

# Comparaisons multiples : 20 tests sur des données sans aucun effet
rng = np.random.default_rng(0)
au_moins_un = 0
for _ in range(2_000):
    p_valeurs = [stats.ttest_1samp(rng.normal(0, 1, 30), 0).pvalue for _ in range(20)]
    au_moins_un += min(p_valeurs) < 0.05
print(au_moins_un / 2_000)                                 # 0.6235 (la théorie donne 0.64)
```

## À retenir

- On suppose $H_0$ (« rien ne se passe ») et on mesure à quel point les données seraient surprenantes.
- La p-valeur est la probabilité, sous $H_0$, d'un résultat au moins aussi extrême. Si elle est sous $\alpha$ (souvent 5 %), on rejette $H_0$.
- Ne pas rejeter $H_0$ ne prouve pas qu'elle est vraie.
- $\alpha$ est le taux de faux positifs ; la puissance est la probabilité de détecter un vrai effet.
- Une p-valeur n'est ni la probabilité de $H_0$, ni une mesure de l'importance de l'effet. Multiplier les tests multiplie les faux positifs.

## Réponses

**Questions de rappel.**

1. Espérance $100 \times 0{,}5 = 50$ ; écart-type $\sqrt{100 \times 0{,}25} = 5$.
2. Environ 0,05.
3. $1{,}96 \times \dfrac{6}{6} = 1{,}96$.

**À vous (1).** $\dfrac{65 - 50}{5} = 3$ écarts-types. La p-valeur est bien plus petite que 5 % (environ 0,004) : on rejette l'hypothèse d'une pièce équilibrée.

**À vous (2).** $\dfrac{0{,}05}{10} = 0{,}005$.
