# Intervalles de confiance

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Quel est l'écart-type de la moyenne $\bar{X}$ de $n$ observations indépendantes d'écart-type $\sigma$ (semaine 10) ?
2. Pour une loi normale, quelle proportion des valeurs tombe à moins de deux écarts-types de la moyenne (semaine 9) ?
3. Pourquoi divise-t-on par $n - 1$ pour estimer une variance (semaine 11, cours 1) ?

## Objectifs du cours

- Comprendre qu'une estimation sans **marge d'erreur** est incomplète.
- Construire un **intervalle de confiance** à 95 % pour une moyenne et pour une proportion.
- Utiliser la **loi de Student** quand l'échantillon est petit.
- Interpréter correctement un intervalle de confiance, et éviter le contresens classique.

## Pourquoi c'est utile en IA

Votre modèle a 87 % de précision sur 200 exemples de test ; celui de votre collègue a 85 %. Le vôtre est-il vraiment meilleur ? Avec 200 exemples, la précision mesurée fluctue de plusieurs points d'un jeu de test à l'autre : sans marge d'erreur, impossible de conclure. Les intervalles de confiance sont l'outil de base pour comparer des modèles, rapporter un score, ou dimensionner un jeu de test. C'est l'objectif de la semaine : savoir si un résultat est significatif ou dû au hasard.

## Une estimation sans marge d'erreur ne dit pas grand-chose

Vous mesurez le temps de chargement d'une page sur 36 visites : la moyenne vaut $\bar{x} = 2{,}4$ secondes, avec un écart-type $s = 0{,}6$ seconde. La vraie moyenne $\mu$, sur toutes les visites possibles, n'est pas exactement 2,4 : avec 36 autres visites, vous auriez obtenu un autre nombre (semaine 11, cours 1).

De combien peut-on se tromper ? Le théorème central limite (semaine 10) répond : $\bar{X}$ suit approximativement une loi normale centrée sur $\mu$, d'écart-type

$$
\text{ES} = \frac{\sigma}{\sqrt{n}} \approx \frac{s}{\sqrt{n}} = \frac{0{,}6}{\sqrt{36}} = 0{,}1
$$

Cet écart-type de l'estimateur s'appelle l'**erreur standard** (ES), ou erreur type, comme à la semaine 10. Ne la confondez pas avec l'écart-type des données : $s = 0{,}6$ mesure la dispersion des temps de chargement, $\text{ES} = 0{,}1$ mesure l'incertitude sur leur **moyenne**.

## L'intervalle de confiance à 95 %

Pour une loi normale, 95 % des valeurs tombent à moins de $1{,}96$ écart-type de la moyenne. Donc, dans 95 % des échantillons, $\bar{X}$ tombe à moins de $1{,}96 \times \text{ES}$ de $\mu$. On retourne la phrase : l'intervalle

$$
\left[\, \bar{x} - 1{,}96\,\frac{s}{\sqrt{n}} \;;\; \bar{x} + 1{,}96\,\frac{s}{\sqrt{n}} \,\right]
$$

contient $\mu$ pour 95 % des échantillons. C'est l'**intervalle de confiance à 95 %**, déjà rencontré à la semaine 10 ; ce cours en précise le sens et les limites. La quantité $1{,}96 \times \text{ES}$ s'appelle la **marge d'erreur**.

**Exemple résolu : le temps de chargement.**

1. Erreur standard : $\text{ES} = \dfrac{0{,}6}{6} = 0{,}1$.
2. Marge d'erreur : $1{,}96 \times 0{,}1 = 0{,}196$.
3. Intervalle : $[2{,}4 - 0{,}196 \,;\, 2{,}4 + 0{,}196] \approx [2{,}20 \,;\, 2{,}60]$ secondes.

On écrit souvent le résultat sous la forme $2{,}4 \pm 0{,}2$ s.

> **À vous (1).** Sur 100 utilisateurs, la durée moyenne de session est de 12 minutes, avec un écart-type de 5 minutes. Donnez l'intervalle de confiance à 95 %.

## Ce que signifie « 95 % »

C'est le point le plus délicat du cours. La vraie moyenne $\mu$ est un nombre **fixe** ; c'est l'intervalle qui est aléatoire, car il dépend de l'échantillon. « 95 % » décrit la **méthode** : si l'on répétait l'expérience un grand nombre de fois, environ 95 % des intervalles construits contiendraient $\mu$.

![Cent intervalles de confiance à 95 %, calculés sur cent échantillons différents de 30 valeurs, empilés verticalement autour d'une ligne verticale orange qui marque la vraie moyenne 10. La plupart des segments, en bleu, traversent la ligne ; quelques-uns, en rouge, la manquent entièrement.](images/ic-simulation.svg 'Cent échantillons, cent intervalles : environ 95 contiennent la vraie moyenne, quelques-uns la manquent. On ne sait jamais si le sien fait partie des bons.')

Le contresens classique est de dire : « il y a 95 % de chances que $\mu$ soit entre 2,20 et 2,60 ». Une fois l'intervalle calculé, $\mu$ y est ou n'y est pas ; on ne le sait pas. La bonne phrase : « cet intervalle a été construit par une méthode qui capture la vraie valeur 95 fois sur 100 ». La nuance compte : la phrase « 95 % de chances que $\mu$ soit là » a un sens précis en statistique bayésienne, que vous verrez au cours 5.

## La largeur de l'intervalle

La marge d'erreur $1{,}96\,\dfrac{s}{\sqrt{n}}$ dépend de trois choses :

- **La dispersion des données** $s$ : des mesures plus bruitées donnent un intervalle plus large.
- **La taille de l'échantillon** $n$ : la largeur diminue comme $\dfrac{1}{\sqrt{n}}$. Pour diviser la marge par 2, il faut **quatre fois** plus de données.
- **Le niveau de confiance** : à 90 %, on remplace 1,96 par 1,645 (intervalle plus étroit, mais qui se trompe plus souvent) ; à 99 %, par 2,576.

On ne peut pas avoir à la fois un intervalle étroit et une confiance très élevée sans payer en données.

## Les petits échantillons : la loi de Student

Avec peu de données, $s$ est lui-même une estimation imprécise de $\sigma$, et l'intervalle calculé avec 1,96 est trop étroit : il capture $\mu$ moins de 95 fois sur 100. La correction, découverte en 1908 par William Gosset (qui publiait sous le pseudonyme « Student »), consiste à remplacer 1,96 par un quantile de la **loi de Student** à $n - 1$ degrés de liberté, notée $t_{n-1}$ :

$$
\bar{x} \pm t_{n-1}\, \frac{s}{\sqrt{n}}
$$

La loi de Student ressemble à la loi normale, avec des queues plus épaisses. Son quantile à 97,5 % vaut 2,26 pour $n = 10$, 2,05 pour $n = 30$, et tend vers 1,96 quand $n$ grandit. Il faut que les données soient à peu près normales si $n$ est très petit ; au-delà d'une trentaine de valeurs, le théorème central limite prend le relais.

**Exemple résolu : dix mesures de batterie.** Dix téléphones tiennent, en heures : 12,1 ; 11,4 ; 13,0 ; 12,6 ; 11,8 ; 12,9 ; 12,3 ; 11,6 ; 12,8 ; 12,5.

1. $\bar{x} = 12{,}3$ h et $s \approx 0{,}56$ h.
2. $\text{ES} = \dfrac{0{,}56}{\sqrt{10}} \approx 0{,}177$.
3. Avec $t_9 = 2{,}26$ : marge $\approx 0{,}40$, intervalle $[11{,}90 \,;\, 12{,}70]$ h. Avec 1,96, on aurait obtenu $[11{,}95 \,;\, 12{,}65]$ : trop optimiste.

## L'intervalle pour une proportion

Pour une proportion $\hat{p}$ observée sur $n$ individus (une précision, un taux de clic, un sondage), chaque observation est une variable de Bernoulli de variance $p(1 - p)$ (semaine 9). L'erreur standard vaut donc $\sqrt{\dfrac{\hat{p}(1 - \hat{p})}{n}}$, et l'intervalle à 95 % :

$$
\hat{p} \pm 1{,}96\,\sqrt{\frac{\hat{p}(1 - \hat{p})}{n}}
$$

**Exemple : un sondage.** Sur 1 000 personnes, 52 % préfèrent la nouvelle interface. Marge : $1{,}96\sqrt{\dfrac{0{,}52 \times 0{,}48}{1000}} \approx 0{,}031$. Intervalle : $[48{,}9 \,\% \,;\, 55{,}1 \,\%]$. On ne peut pas affirmer qu'une majorité préfère la nouvelle interface : 50 % est dans l'intervalle.

Cette formule suppose $n$ assez grand, avec au moins une dizaine de « oui » et de « non ». Pour une précision de 99 % sur 50 exemples, elle donne des résultats absurdes (une borne au-dessus de 100 %) : on utilise alors une méthode plus robuste, comme l'intervalle de Wilson, ou le bootstrap du cours 4.

> **À vous (2).** Un modèle classe correctement 174 images sur 200. Donnez l'intervalle de confiance à 95 % de sa précision.

## En Python

```python
import numpy as np
from scipy import stats

batterie = np.array([12.1, 11.4, 13.0, 12.6, 11.8, 12.9, 12.3, 11.6, 12.8, 12.5])
n = len(batterie)
m, s = batterie.mean(), batterie.std(ddof=1)
es = s / np.sqrt(n)

t = stats.t.ppf(0.975, df=n - 1)
print(round(t, 2))                                   # 2.26
print(round(m - t * es, 2), round(m + t * es, 2))    # 11.9 12.7

# La même chose en une ligne
bas, haut = stats.t.interval(0.95, df=n - 1, loc=m, scale=es)
print(round(bas, 2), round(haut, 2))                 # 11.9 12.7

# Vérifier le sens de « 95 % » par simulation
rng = np.random.default_rng(1)
capture = 0
for _ in range(10_000):
    x = rng.normal(10, 2, size=30)
    b, h = stats.t.interval(0.95, df=29, loc=x.mean(), scale=x.std(ddof=1) / np.sqrt(30))
    capture += b < 10 < h
print(capture / 10_000)                              # 0.9503
```

La simulation est la meilleure façon de se convaincre : sur 10 000 échantillons, la méthode capture la vraie moyenne dans 95,03 % des cas.

## À retenir

- L'erreur standard $\dfrac{s}{\sqrt{n}}$ mesure l'incertitude sur la moyenne, pas la dispersion des données.
- Intervalle à 95 % : $\bar{x} \pm 1{,}96\,\dfrac{s}{\sqrt{n}}$ ; pour une proportion, $\hat{p} \pm 1{,}96\sqrt{\dfrac{\hat{p}(1 - \hat{p})}{n}}$.
- « 95 % » qualifie la méthode : 95 intervalles sur 100 contiennent la vraie valeur.
- La largeur diminue comme $\dfrac{1}{\sqrt{n}}$ : quatre fois plus de données pour une marge deux fois plus petite.
- Pour un petit échantillon, on remplace 1,96 par le quantile de Student $t_{n-1}$.

## Réponses

**Questions de rappel.**

1. $\dfrac{\sigma}{\sqrt{n}}$.
2. Environ 95 % (exactement, 95 % des valeurs sont à moins de 1,96 écart-type).
3. Parce que les écarts à $\bar{x}$ sont en moyenne plus petits que les écarts à la vraie moyenne : diviser par $n$ sous-estime la variance.

**À vous (1).** $\text{ES} = \dfrac{5}{10} = 0{,}5$ ; marge $0{,}98$ ; intervalle $[11{,}02 \,;\, 12{,}98]$ minutes.

**À vous (2).** $\hat{p} = 0{,}87$ ; $\text{ES} = \sqrt{\dfrac{0{,}87 \times 0{,}13}{200}} \approx 0{,}0238$ ; marge $\approx 0{,}047$ ; intervalle $[82{,}3 \,\% \,;\, 91{,}7 \,\%]$. Un collègue à 85 % sur 200 exemples a un intervalle qui chevauche largement le vôtre : on ne peut pas conclure.
