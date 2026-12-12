# Théorie de l’apprentissage : ERM, PAC et dimension VC

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Énoncez l'inégalité de Hoeffding pour des variables à valeurs dans $[0, 1]$ (semaine 10, cours 6).
2. Que dit la borne de l'union pour $K$ événements (semaine 10, cours 6) ?
3. Qu'est-ce que l'écart de généralisation (cours 2) ?

## Objectifs du cours

- Formaliser l'apprentissage : **risque**, **risque empirique** et **minimisation du risque empirique** (ERM).
- Démontrer une **borne de généralisation** pour un ensemble fini de modèles, avec Hoeffding et la borne de l'union.
- Comprendre la définition de l'apprentissage **PAC** (« probablement approximativement correct »).
- Mesurer la capacité d'une famille infinie de modèles avec la **dimension VC**, et lire une borne VC.

## Pourquoi c'est utile en IA

Les cours précédents ont constaté, par l'expérience, qu'un modèle trop riche surapprend et qu'il faut d'autant plus de données que le modèle est complexe. La théorie de l'apprentissage statistique explique **pourquoi**, et dans quelle mesure. Elle répond à des questions précises : combien d'exemples faut-il pour qu'un modèle choisi sur les données d'entraînement se comporte bien sur de nouvelles données ? Comment mesurer la « richesse » d'une famille de modèles ? C'est le socle théorique de tous les masters en apprentissage automatique, et le langage dans lequel sont écrits de nombreux articles de recherche. Les bornes obtenues sont souvent trop prudentes pour être utilisées telles quelles, mais le raisonnement guide tous les choix pratiques.

## Risque et minimisation du risque empirique

Les exemples $(\vec{x}, y)$ sont tirés indépendamment d'une même loi inconnue $\mathcal{D}$. Pour un classifieur $h$, avec la perte 0-1 (1 en cas d'erreur, 0 sinon) :

- le **risque** (ou erreur de généralisation) est la probabilité d'erreur sur un nouvel exemple : $R(h) = P_{(\vec{x}, y) \sim \mathcal{D}}\big(h(\vec{x}) \neq y\big)$ ;
- le **risque empirique** est la proportion d'erreurs sur les $n$ exemples d'entraînement : $\hat{R}_n(h) = \dfrac{1}{n}\sum_i \mathbf{1}[h(\vec{x}_i) \neq y_i]$.

On choisit une **classe d'hypothèses** $\mathcal{H}$ (par exemple, tous les classifieurs linéaires, ou tous les arbres de profondeur 3), et l'algorithme d'apprentissage retient celui qui commet le moins d'erreurs sur l'entraînement :

$$\hat{h} = \arg\min_{h \in \mathcal{H}} \hat{R}_n(h)$$

C'est la **minimisation du risque empirique** (ERM). Les modèles des semaines 16 à 19 la pratiquent, avec une perte dérivable (quadratique, logistique) à la place de la perte 0-1, et souvent une pénalité.

La question centrale : $\hat{R}_n(\hat{h})$ est-il proche de $R(\hat{h})$ ? Pour un $h$ **fixé à l'avance**, oui : $\hat{R}_n(h)$ est une moyenne de $n$ variables indépendantes à valeurs dans $\{0, 1\}$, et Hoeffding s'applique. Mais $\hat{h}$ a été **choisi** en regardant les données, parmi tous les modèles de $\mathcal{H}$ : c'est la malédiction du vainqueur (semaine 10, exercice 3 du cours 6).

## Une borne pour une classe finie

Supposons $\mathcal{H}$ fini, de taille $|\mathcal{H}|$. Pour chaque $h$, Hoeffding donne $P\big(|R(h) - \hat{R}_n(h)| \geq \varepsilon\big) \leq 2e^{-2n\varepsilon^2}$. La borne de l'union contrôle tous les $h$ à la fois :

$$P\big(\exists h \in \mathcal{H} : |R(h) - \hat{R}_n(h)| \geq \varepsilon\big) \leq 2|\mathcal{H}|\,e^{-2n\varepsilon^2}$$

En fixant ce membre de droite à $\delta$ : **avec une probabilité d'au moins $1 - \delta$, pour tous les $h \in \mathcal{H}$ à la fois**,

$$R(h) \leq \hat{R}_n(h) + \sqrt{\frac{\ln(2|\mathcal{H}|/\delta)}{2n}}$$

C'est une **borne de généralisation**. Elle vaut en particulier pour $\hat{h}$, quel que soit le choix fait sur les données. On en déduit aussi que l'ERM est presque aussi bon que le meilleur modèle de la classe, $h^_$ : $R(\hat{h}) \leq R(h^_) + 2\varepsilon$ (car $R(\hat{h}) \leq \hat{R}_n(\hat{h}) + \varepsilon \leq \hat{R}_n(h^_) + \varepsilon \leq R(h^_) + 2\varepsilon$).

Trois leçons :

- l'écart décroît comme $1/\sqrt{n}$ : quatre fois plus de données divisent l'écart par deux ;
- la richesse de la classe n'intervient que par $\ln|\mathcal{H}|$ ;
- une classe plus riche peut contenir un meilleur $h^*$ (moins de **biais**), mais augmente l'écart (plus de **variance**) : c'est le compromis biais-variance (cours 3), écrit en formule.

**Exemple.** On choisit parmi $|\mathcal{H}| = 1\,000$ règles de décision avec $n = 5\,000$ exemples et $\delta = 0{,}05$ : l'écart vaut au plus $\sqrt{\ln(40\,000)/10\,000} \approx 0{,}033$. Une règle avec 8 % d'erreurs d'entraînement a, avec 95 % de confiance, au plus 11,3 % d'erreurs réelles.

**Une simulation.** On classe des points $x$ uniformes sur $[0, 1]$ par un seuil ($x > t$), parmi 101 seuils possibles. La vraie frontière est en 0,3, et 10 % des étiquettes sont inversées : le meilleur risque possible vaut 0,1. Sur 500 tirages des données :

| $n$    | Écart moyen $R(\hat{h}) - \hat{R}_n(\hat{h})$ | 95ᵉ centile de l'écart | Borne (δ = 0,05) |
| ------ | --------------------------------------------- | ---------------------- | ---------------- |
| 20     | 0,060                                         | 0,186                  | 0,456            |
| 100    | 0,010                                         | 0,066                  | 0,204            |
| 1 000  | 0,000                                         | 0,017                  | 0,064            |
| 10 000 | 0,000                                         | 0,006                  | 0,020            |

La borne est toujours respectée, et décroît bien comme $1/\sqrt{n}$, mais elle est environ trois fois trop prudente : elle se place dans le pire cas.

> **À vous (1).** Avec $|\mathcal{H}| = 10^6$ modèles, $n = 5\,000$ et $\delta = 0{,}05$, que vaut l'écart garanti ? Comparez avec $|\mathcal{H}| = 1\,000$.

## L'apprentissage PAC

Valiant (1984) a formalisé ces idées sous le nom d'apprentissage **PAC**, pour « probablement approximativement correct » : une classe $\mathcal{H}$ est apprenable s'il existe un algorithme qui, pour tous $\varepsilon, \delta > 0$, renvoie avec une probabilité d'au moins $1 - \delta$ (**probablement**) un modèle de risque au plus $\varepsilon$ au-dessus du meilleur (**approximativement correct**), à partir d'un nombre d'exemples $n(\varepsilon, \delta)$ qui ne dépend pas de la loi $\mathcal{D}$.

La borne précédente montre que toute classe finie est PAC-apprenable par l'ERM. Dans le cas « réalisable », où un modèle de $\mathcal{H}$ ne fait aucune erreur, on obtient même une **complexité d'échantillon** meilleure, en $1/\varepsilon$ au lieu de $1/\varepsilon^2$ :

$$n \geq \frac{\ln|\mathcal{H}| + \ln(1/\delta)}{\varepsilon}$$

Par exemple, 198 exemples suffisent pour choisir parmi 1 000 règles, avec une erreur d'au plus 5 % et 95 % de confiance.

## Les classes infinies : la dimension VC

Un classifieur linéaire du plan a des paramètres réels : la classe est infinie, et $\ln|\mathcal{H}|$ n'a plus de sens. Vapnik et Chervonenkis ont proposé une autre mesure de richesse.

Un ensemble de $m$ points est **pulvérisé** (_shattered_) par $\mathcal{H}$ si, pour chacun des $2^m$ étiquetages possibles de ces points, un modèle de $\mathcal{H}$ le réalise exactement. La **dimension VC** de $\mathcal{H}$ est la taille du plus grand ensemble de points qu'elle peut pulvériser.

- **Les seuils sur la droite** ($x > t$) : un point est pulvérisé, mais pas deux ($x_1 < x_2$ avec $x_1$ positif et $x_2$ négatif est impossible). Dimension VC : 1.
- **Les intervalles** ($a < x < b$) : deux points sont pulvérisés, pas trois (les deux extrémités positives et le milieu négatif est impossible). Dimension VC : 2.
- **Les classifieurs linéaires du plan** : trois points non alignés sont pulvérisés (les 8 étiquetages sont réalisables par une droite), mais aucun ensemble de quatre points ne l'est (pensez au « XOR » de la semaine 18). Dimension VC : 3. Plus généralement, dans $\mathbb{R}^d$ : $d + 1$, le nombre de paramètres.

![À gauche, trois points non alignés dans le plan, avec les huit façons de les colorier en deux classes, et pour chacune une droite qui les sépare. À droite, quatre points disposés en carré, colorés en diagonale, de sorte qu'aucune droite ne sépare les deux couleurs.](images/dimension-vc.svg 'Les droites du plan pulvérisent trois points (les huit étiquetages sont réalisables), mais jamais quatre : leur dimension VC vaut 3.')

Le **théorème de Vapnik-Chervonenkis** remplace $\ln|\mathcal{H}|$ par la dimension VC $d_{VC}$. Une forme classique : avec une probabilité d'au moins $1 - \delta$, pour tout $h \in \mathcal{H}$,

$$R(h) \leq \hat{R}_n(h) + \sqrt{\frac{8}{n}\left(d_{VC}\ln\frac{2en}{d_{VC}} + \ln\frac{4}{\delta}\right)}$$

L'écart se comporte comme $\sqrt{d_{VC}\ln n / n}$ : il faut un nombre d'exemples de l'ordre de quelques fois la dimension VC, divisé par $\varepsilon^2$. Pour un classifieur linéaire en dimension 10 ($d_{VC} = 11$) avec 10 000 exemples, cette borne garantit un écart d'au plus 0,28 ; avec 1 000 exemples, 0,76, ce qui ne dit presque rien. Les constantes sont prudentes ; c'est la **forme** de la dépendance qui compte. Et une classe de dimension VC infinie (comme les 1-plus-proches voisins) n'est pas PAC-apprenable sans hypothèse supplémentaire.

> **À vous (2).** Quelle est la dimension VC des classifieurs linéaires dans $\mathbb{R}^5$ ? Combien de paramètres ont-ils ?

## Ce que la théorie dit, et ce qu'elle ne dit pas

- Elle justifie la **validation sur des données neuves**, l'importance de la **taille de l'échantillon** et la méfiance envers les classes trop riches.
- Elle relie la **régularisation** à la capacité : contraindre la norme de $\vec{w}$ (Ridge, SVM) réduit la richesse effective de la classe, et des bornes fondées sur la marge (semaine 18) ne dépendent plus de la dimension.
- Elle ne suffit pas à expliquer le succès des grands réseaux de neurones : avec des millions de paramètres et parfois moins d'exemples, les bornes VC sont vides, et pourtant ces réseaux généralisent. Expliquer ce paradoxe (régularisation implicite de la descente de gradient, « double descente », bornes PAC-bayésiennes) est un sujet de recherche actif.

## En Python

```python
import numpy as np

rng = np.random.default_rng(0)
seuils = np.linspace(0, 1, 101)                      # classe finie : 101 seuils

def risque_reel(t, t0=0.3, bruit=0.1):
    return bruit + (1 - 2 * bruit) * abs(t - t0)

for n in [20, 100, 1000, 10000]:
    ecarts = []
    for _ in range(500):
        x = rng.uniform(size=n)
        y = (x > 0.3).astype(int)
        y = np.where(rng.random(n) < 0.1, 1 - y, y)  # 10 % d'étiquettes inversées
        risques_emp = np.array([np.mean((x > t).astype(int) != y) for t in seuils])
        k = np.argmin(risques_emp)                    # minimisation du risque empirique
        ecarts.append(risque_reel(seuils[k]) - risques_emp[k])
    borne = np.sqrt(np.log(2 * len(seuils) / 0.05) / (2 * n))
    print(n, round(np.quantile(np.abs(ecarts), 0.95), 3), round(borne, 3))
# 20 0.186 0.456 / 100 0.066 0.204 / 1000 0.017 0.064 / 10000 0.006 0.02
```

## À retenir

- Risque $R(h)$, risque empirique $\hat{R}_n(h)$, et ERM : choisir le modèle de risque empirique minimal dans une classe $\mathcal{H}$.
- Classe finie : avec probabilité $1 - \delta$, pour tout $h$, $R(h) \leq \hat{R}_n(h) + \sqrt{\ln(2|\mathcal{H}|/\delta)/(2n)}$ (Hoeffding et borne de l'union).
- PAC : avec probabilité $1 - \delta$, un risque à $\varepsilon$ près du meilleur, avec un nombre d'exemples indépendant de la loi.
- Dimension VC : taille du plus grand ensemble pulvérisé ; $d + 1$ pour les classifieurs linéaires de $\mathbb{R}^d$ ; l'écart de généralisation varie comme $\sqrt{d_{VC}\ln n / n}$.
- Les bornes sont prudentes ; leur forme explique le compromis biais-variance et le rôle de la régularisation.

## Réponses

**Questions de rappel.**

1. Pour $n$ variables indépendantes à valeurs dans $[0, 1]$ de moyenne $\mu$ : $P(|\bar{X}_n - \mu| \geq \varepsilon) \leq 2e^{-2n\varepsilon^2}$.
2. $P(A_1 \cup \dots \cup A_K) \leq P(A_1) + \dots + P(A_K)$.
3. La différence entre l'erreur de test (sur des données nouvelles) et l'erreur d'entraînement.

**À vous (1).** $\sqrt{\ln(2 \times 10^6 / 0{,}05)/10\,000} = \sqrt{\ln(4 \times 10^7)/10\,000} \approx \sqrt{17{,}5/10\,000} \approx 0{,}042$, contre 0,033 pour 1 000 modèles : mille fois plus de modèles n'augmentent l'écart que d'environ 30 %.

**À vous (2).** $5 + 1 = 6$, autant que de paramètres : 5 poids et un biais.
