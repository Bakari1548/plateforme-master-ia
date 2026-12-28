# Mélanges gaussiens et algorithme EM

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Quelle est la densité de la loi normale $\mathcal{N}(\mu, \sigma^2)$ (semaine 10) ?
2. Pourquoi maximise-t-on la log-vraisemblance plutôt que la vraisemblance (semaine 11) ?
3. Que vaut la formule de Bayes, $P(A \mid B)$, en fonction de $P(B \mid A)$, $P(A)$ et $P(B)$ (semaine 9) ?

## Objectifs du cours

- Comprendre un **mélange gaussien** comme un modèle génératif avec une variable cachée : le groupe de chaque exemple.
- Dérouler l'**algorithme EM** : calculer des responsabilités, puis réestimer les paramètres.
- Comparer mélanges gaussiens et K-means : affectations souples, groupes elliptiques.
- Choisir le nombre de composantes avec le **BIC**, et utiliser le mélange pour estimer une densité et repérer des anomalies.

## Pourquoi c'est utile en IA

Le mélange gaussien est le modèle probabiliste le plus simple qui contient une **variable latente**, une quantité jamais observée qu'il faut deviner. L'algorithme EM, qui l'ajuste, est l'un des outils les plus réutilisés de l'apprentissage statistique : on le retrouvera pour les modèles de Markov cachés (semaine 33), et son idée, maximiser une borne de la vraisemblance, mène tout droit à l'inférence variationnelle et aux autoencodeurs variationnels (semaines 34 et 43). En pratique, les mélanges gaussiens servent à regrouper des données en tenant compte de l'incertitude, à estimer une densité, à détecter des anomalies, ou encore à modéliser des locuteurs en reconnaissance vocale.

## Le modèle

Un **mélange gaussien** à $K$ composantes décrit comment les données sont générées :

1. on tire le groupe caché $z \in \{1, \dots, K\}$ avec les probabilités $\pi_1, \dots, \pi_K$ (les **poids**, de somme 1) ;
2. on tire $\vec{x}$ selon la loi normale de ce groupe, $\mathcal{N}(\vec{\mu}_z, \Sigma_z)$.

La densité d'un exemple, groupe inconnu, est donc une moyenne pondérée de densités gaussiennes :

$$p(\vec{x}) = \sum_{k=1}^{K} \pi_k\, \mathcal{N}(\vec{x} \mid \vec{\mu}_k, \Sigma_k)$$

Les paramètres sont les poids, les moyennes et les matrices de covariance. On voudrait maximiser la log-vraisemblance des données :

$$\ell(\theta) = \sum_{i=1}^{n} \log \left( \sum_{k=1}^{K} \pi_k\, \mathcal{N}(\vec{x}_i \mid \vec{\mu}_k, \Sigma_k) \right)$$

Le logarithme d'une somme ne se simplifie pas : il n'y a pas de formule fermée. Pourtant, **si l'on connaissait le groupe de chaque exemple**, ce serait facile : chaque moyenne serait la moyenne de son groupe, chaque covariance la covariance de son groupe, chaque poids la proportion du groupe. C'est l'idée d'EM.

## Les responsabilités

À paramètres fixés, la formule de Bayes donne la probabilité que l'exemple $i$ vienne de la composante $k$, appelée **responsabilité** :

$$r_{ik} = P(z_i = k \mid \vec{x}_i) = \frac{\pi_k\, \mathcal{N}(\vec{x}_i \mid \vec{\mu}_k, \Sigma_k)}{\sum_{j=1}^{K} \pi_j\, \mathcal{N}(\vec{x}_i \mid \vec{\mu}_j, \Sigma_j)}$$

Pour chaque exemple, les responsabilités sont positives et de somme 1 : c'est une affectation **souple**. Un point au milieu de deux groupes peut appartenir à 50 % à chacun.

## L'algorithme EM

L'algorithme **EM** (_Expectation-Maximization_, Dempster, Laird et Rubin, 1977) part de paramètres initiaux et alterne :

- **Étape E** : calculer les responsabilités $r_{ik}$ avec les paramètres actuels.
- **Étape M** : réestimer les paramètres comme si les responsabilités étaient des affectations, chaque exemple comptant pour la fraction $r_{ik}$ dans le groupe $k$. Avec $N_k = \sum_i r_{ik}$, l'« effectif » du groupe :

$$\pi_k = \frac{N_k}{n}, \qquad \vec{\mu}_k = \frac{1}{N_k} \sum_{i} r_{ik}\, \vec{x}_i, \qquad \Sigma_k = \frac{1}{N_k} \sum_{i} r_{ik}\, (\vec{x}_i - \vec{\mu}_k)(\vec{x}_i - \vec{\mu}_k)^\top$$

On montre que chaque itération **fait monter la log-vraisemblance** (ou la laisse inchangée). L'algorithme converge donc, mais, comme les K-means, vers un **maximum local** qui dépend du départ. On le verra en semaine 33 : l'étape E construit une borne inférieure de la vraisemblance, l'étape M maximise cette borne.

**Exemple à la main.** Six points sur la droite : 1, 2, 3, 7, 8, 9. On part de $K = 2$ composantes de poids $\tfrac{1}{2}$, de moyennes 2,5 et 6,5 et d'écarts-types 2.

- Étape E : pour le point 3, le rapport des deux densités vaut $\exp\!\left(\tfrac{(3 - 6{,}5)^2 - (3 - 2{,}5)^2}{2 \times 4}\right) = e^{1{,}5} \approx 4{,}48$, d'où une responsabilité de la première composante $\tfrac{4{,}48}{5{,}48} \approx 0{,}818$. Pour les six points : 0,971 ; 0,924 ; 0,818 ; 0,076 ; 0,029 ; 0,011.
- Étape M : $N_1 \approx 2{,}83$, d'où $\pi_1 \approx 0{,}471$ ; $\mu_1 \approx 2{,}17$ et $\mu_2 \approx 7{,}53$ ; les écarts-types deviennent 1,36 et 1,77.

La log-vraisemblance passe de $-14{,}84$ à $-13{,}25$, puis $-11{,}61$ à l'itération suivante. Après trois itérations, les responsabilités valent presque exactement 1 et 0, et les paramètres se fixent à des poids de $\tfrac{1}{2}$, des moyennes 2 et 8, et des écarts-types de 0,82.

> **À vous (1).** À la convergence, chaque composante contient trois points. Vérifiez que l'écart-type de la composante de moyenne 2 vaut bien $\sqrt{2/3} \approx 0{,}82$.

## Mélanges gaussiens et K-means

Les K-means sont un cas limite d'EM : des covariances toutes égales à $\sigma^2 I$, des poids égaux, et $\sigma \to 0$. Les responsabilités deviennent alors 0 ou 1 (chaque point va entièrement au centre le plus proche) et l'étape M se réduit au calcul des moyennes. Le mélange gaussien apporte donc deux choses :

- des **affectations souples**, qui mesurent l'incertitude : sur les vins (projetés sur leurs 5 premières composantes principales), 8 vins sur 178 ont une responsabilité maximale inférieure à 0,9 ;
- des **groupes elliptiques**, orientés et de tailles différentes, grâce aux matrices de covariance.

**Exemple.** Deux groupes de 200 points, très allongés et parallèles, l'un au-dessus de l'autre. Les K-means les coupent en travers, en deux moitiés qui mélangent les deux nuages (indice de Rand ajusté de 0,00) : en distance euclidienne, les extrémités d'un même groupe sont plus loin l'une de l'autre que du groupe voisin. Un mélange gaussien à covariances complètes peut, lui, représenter deux ellipses allongées. Mais attention au départ : initialisé par les K-means (le choix par défaut), EM reste coincé dans la même mauvaise solution (log-vraisemblance $-1\,536$, ARI de 0,00). Avec 10 départs tirés au hasard parmi les données (`init_params="random_from_data"`, `n_init=10`), il trouve les deux ellipses : ARI de 0,98 et log-vraisemblance $-1\,356$, nettement plus haute. Comparer les log-vraisemblances permet de choisir entre plusieurs départs sans connaître les vrais groupes.

![Deux graphiques. À gauche, six points sur une droite et les deux densités gaussiennes du mélange à l'itération 0, 1 et 3 de l'algorithme EM : les courbes, d'abord larges et mal placées, se resserrent autour des deux groupes de points. À droite, deux nuages allongés et parallèles : les K-means les coupent en travers par une droite, alors que le mélange gaussien les décrit par deux ellipses allongées.](images/em-melange.svg 'L’algorithme EM resserre pas à pas les composantes autour des groupes ; avec des covariances complètes, un mélange gaussien décrit des groupes elliptiques que les K-means coupent mal.')

## Les formes de covariance

Une matrice de covariance complète en dimension $d$ compte $\tfrac{d(d+1)}{2}$ paramètres : 15 en dimension 5, 2 080 en dimension 64. Avec peu de données, on la contraint (`covariance_type`) :

- `"full"` : une covariance complète par composante (ellipses quelconques) ;
- `"diag"` : diagonale, des ellipses alignées sur les axes ;
- `"spherical"` : $\sigma_k^2 I$, des cercles de tailles différentes ;
- `"tied"` : la même covariance complète pour toutes les composantes.

Un autre piège guette : si une composante se resserre sur un seul point, sa variance tend vers 0 et la vraisemblance vers l'infini. scikit-learn ajoute une petite valeur à la diagonale (`reg_covar`) pour l'éviter.

## Choisir le nombre de composantes

La log-vraisemblance augmente toujours avec $K$ : plus de paramètres permettent toujours de mieux coller aux données. Comme avec l'AIC entrevu en semaine 11, on pénalise donc la complexité. Le **critère d'information bayésien** (BIC), à minimiser, vaut :

$$\text{BIC} = -2\,\ell(\hat{\theta}) + p \log n$$

où $p$ est le nombre de paramètres libres. Pour un mélange complet en dimension $d$ : $p = K\left(d + \tfrac{d(d+1)}{2}\right) + K - 1$.

**Exemple.** Sur les vins standardisés, projetés sur leurs 5 premières composantes principales (cours 3), avec des covariances complètes :

| $K$                      | 1     | 2     | 3         | 4     | 5     | 6     |
| ------------------------ | ----- | ----- | --------- | ----- | ----- | ----- |
| Nombre de paramètres $p$ | 20    | 41    | 62        | 83    | 104   | 125   |
| BIC                      | 3 090 | 2 966 | **2 915** | 2 934 | 2 929 | 3 014 |
| Rand ajusté (cépages)    | —     | 0,36  | **0,90**  | 0,68  | 0,79  | 0,54  |

Le BIC désigne trois composantes, qui retrouvent les cépages. Mais l'écart entre $K = 3$ et $K = 5$ est faible : le BIC guide le choix, il ne remplace pas l'examen des groupes.

> **À vous (2).** Combien de paramètres compte un mélange de 3 composantes à covariances complètes en dimension 64 (les images de chiffres) ? Pourquoi vaut-il mieux réduire la dimension avant, ou contraindre les covariances ?

## Estimer une densité, détecter des anomalies

Un mélange gaussien est un **modèle génératif** : il fournit une densité $p(\vec{x})$ pour tout point, et permet de tirer de nouveaux exemples (`sample`). La densité sert à repérer les **anomalies** : un point de très faible densité ne ressemble à aucun groupe. Sur les vins, les 2 % de vins de plus faible log-densité (moins de $-12{,}3$) sont 4 vins : trois ont une teneur en magnésium extrême (jusqu'à 4,4 écarts-types au-dessus de la moyenne), un a une couleur très intense. Ce sont des vins réels, mais atypiques : à vérifier avant toute analyse.

## En Python

```python
from sklearn.datasets import load_wine
from sklearn.decomposition import PCA
from sklearn.metrics import adjusted_rand_score
from sklearn.mixture import GaussianMixture
from sklearn.preprocessing import StandardScaler

vins = load_wine()
P = PCA(n_components=5).fit_transform(StandardScaler().fit_transform(vins.data))

for K in range(1, 7):
    gm = GaussianMixture(n_components=K, covariance_type="full", n_init=5, random_state=0).fit(P)
    print(K, round(gm.bic(P), 1))                                    # minimum en K = 3 : 2914.6

gm = GaussianMixture(n_components=3, n_init=5, random_state=0).fit(P)
print(round(adjusted_rand_score(vins.target, gm.predict(P)), 3))      # 0.895
responsabilites = gm.predict_proba(P)                                # affectations souples
print((responsabilites.max(axis=1) < 0.9).sum())                     # 8 vins incertains
log_densite = gm.score_samples(P)                                     # pour repérer les anomalies
```

## À retenir

- Un mélange gaussien génère chaque exemple en tirant un groupe caché, puis un point selon la loi normale de ce groupe.
- L'algorithme EM alterne l'étape E (responsabilités, par la formule de Bayes) et l'étape M (moyennes, covariances et poids pondérés) ; la log-vraisemblance monte à chaque itération, vers un maximum local.
- Les K-means sont un cas limite d'EM ; le mélange donne des affectations souples et des groupes elliptiques.
- On contraint les covariances quand les données manquent, on choisit $K$ avec le BIC, et on relance EM depuis plusieurs départs.
- La densité estimée sert à générer des exemples et à détecter des anomalies.

## Réponses

**Questions de rappel.**

1. $f(x) = \dfrac{1}{\sigma\sqrt{2\pi}} \exp\!\left(-\dfrac{(x - \mu)^2}{2\sigma^2}\right)$.
2. Parce que le logarithme transforme le produit des densités en somme, plus simple à dériver et numériquement stable (un produit de centaines de petites densités devient vite nul en machine), sans changer le maximum, puisque le logarithme est croissant.
3. $P(A \mid B) = \dfrac{P(B \mid A)\, P(A)}{P(B)}$.

**À vous (1).** La composante contient 1, 2 et 3, de moyenne 2. Sa variance (au sens du maximum de vraisemblance, en divisant par 3) vaut $\tfrac{1 + 0 + 1}{3} = \tfrac{2}{3}$, d'où un écart-type de $\sqrt{2/3} \approx 0{,}816$.

**À vous (2).** Chaque composante a 64 moyennes et $\tfrac{64 \times 65}{2} = 2\,080$ termes de covariance, soit 2 144 paramètres, plus 2 poids libres : $3 \times 2\,144 + 2 = 6\,434$ paramètres, pour 1 797 images. C'est bien trop : les covariances seraient très mal estimées, voire non inversibles. On projette d'abord sur quelques dizaines de composantes principales, ou l'on choisit des covariances diagonales ou sphériques.
