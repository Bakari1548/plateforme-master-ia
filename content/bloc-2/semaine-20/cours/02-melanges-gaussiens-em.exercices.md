## Exercice 1 — Une itération d'EM à la main (guidé)

On reprend les six points du cours, 1, 2, 3, 7, 8, 9, et le même départ : deux composantes de poids $\tfrac{1}{2}$, de moyennes $\mu_1 = 2{,}5$ et $\mu_2 = 6{,}5$, d'écart-type 2.

1. Pour le point 7, calculez le rapport $\dfrac{\mathcal{N}(7 \mid 6{,}5;\ 4)}{\mathcal{N}(7 \mid 2{,}5;\ 4)}$, puis la responsabilité $r_{7,1}$ de la première composante. Pourquoi les constantes $\tfrac{1}{\sigma\sqrt{2\pi}}$ disparaissent-elles ?
2. Les six responsabilités de la première composante valent 0,971 ; 0,924 ; 0,818 ; 0,076 ; 0,029 ; 0,011. Calculez $N_1$, $\pi_1$ et la nouvelle moyenne $\mu_1$.
3. Pourquoi $\mu_1$ diffère-t-elle de la moyenne simple de 1, 2 et 3 ?

### Correction

1. Le rapport vaut $\exp\!\left(\dfrac{(7 - 2{,}5)^2 - (7 - 6{,}5)^2}{8}\right) = \exp\!\left(\dfrac{20{,}25 - 0{,}25}{8}\right) = e^{2{,}5} \approx 12{,}2$. Les deux composantes ont le même poids, d'où $r_{7,1} = \dfrac{1}{1 + 12{,}2} \approx 0{,}076$. Les constantes sont les mêmes pour les deux composantes (même écart-type) et se simplifient dans le quotient ; avec des écarts-types différents, il faudrait les garder.
2. $N_1 = 0{,}971 + 0{,}924 + 0{,}818 + 0{,}076 + 0{,}029 + 0{,}011 = 2{,}829$, d'où $\pi_1 = \tfrac{2{,}829}{6} \approx 0{,}471$. $\mu_1 = \dfrac{0{,}971 \times 1 + 0{,}924 \times 2 + 0{,}818 \times 3 + 0{,}076 \times 7 + 0{,}029 \times 8 + 0{,}011 \times 9}{2{,}829} \approx \dfrac{6{,}136}{2{,}829} \approx 2{,}17$.
3. La moyenne simple vaut 2, et $\mu_1 \approx 2{,}17$ est plus grande, parce que les points 7, 8 et 9 comptent encore un peu (7,6 %, 2,9 % et 1,1 %) dans la première composante, et qu'ils tirent la moyenne vers la droite. Le point 3, qui ne compte qu'à 82 %, pèse moins que 1 et 2 et compense en partie. À l'itération suivante, ces petites responsabilités tombent presque à zéro, et $\mu_1$ redescend vers 2.

## Exercice 2 — Choisir la forme et le nombre de composantes (à compléter)

1. Complétez le code pour calculer le BIC des mélanges à 1, …, 6 composantes, avec des covariances sphériques puis complètes, sur les vins projetés en 5 dimensions :

```python
from sklearn.datasets import load_wine
from sklearn.decomposition import PCA
from sklearn.mixture import GaussianMixture
from sklearn.preprocessing import StandardScaler

vins = load_wine()
P = PCA(n_components=5).fit_transform(StandardScaler().fit_transform(vins.data))

for forme in ["spherical", "full"]:
    for K in range(1, 7):
        gm = GaussianMixture(n_components=K, covariance_type=..., n_init=5, random_state=0).fit(P)
        print(forme, K, round(gm....(P), 1))
```

2. Quel modèle a le plus petit BIC ? Combien de paramètres compte un mélange sphérique à 3 composantes en dimension 5 ?
3. Les mélanges sphériques à 3 et 4 composantes ont des BIC très proches. Que faire ?

### Correction

1. `covariance_type=forme` et `gm.bic(P)`.

| $K$       | 1     | 2     | 3     | 4         | 5     | 6     |
| --------- | ----- | ----- | ----- | --------- | ----- | ----- |
| Sphérique | 3 210 | 3 020 | 2 866 | **2 861** | 2 871 | 2 879 |
| Complète  | 3 090 | 2 966 | 2 915 | 2 934     | 2 929 | 3 014 |

2. Le mélange sphérique à 4 composantes (2 860,7), de justesse devant le sphérique à 3 (2 865,6). Les covariances sphériques coûtent bien moins de paramètres : chaque composante a 5 moyennes et une seule variance, soit $3 \times 6 + 2 = 20$ paramètres pour $K = 3$, contre 62 en covariances complètes. Les composantes principales étant déjà décorrélées, la forme sphérique perd peu.
3. Un écart de 5 points de BIC est faible : les deux modèles décrivent presque aussi bien les données. On regarde les groupes : la 4ᵉ composante coupe-t-elle un groupe en deux sous-groupes qui ont un sens ? On peut aussi vérifier la stabilité des groupes en relançant sur des échantillons bootstrap. Ici, on peut le vérifier avec les cépages : le mélange sphérique à 3 composantes obtient un ARI de 0,83, celui à 4 composantes 0,72. Le BIC est un guide, pas un verdict.

## Exercice 3 — Détecter des vins atypiques (libre)

1. Ajustez un mélange à 3 composantes complètes sur les vins projetés en 5 dimensions (`n_init=5`, `random_state=0`). Calculez la log-densité de chaque vin (`score_samples`).
2. Repérez les 2 % de vins de plus faible log-densité. Pour chacun, trouvez la variable standardisée la plus extrême.
3. Pourquoi cette méthode repère-t-elle des vins qu'un simple seuil sur chaque variable aurait pu manquer ? Quelle est sa limite ?

### Correction

À la suite du code de l'exercice 2 :

```python
import numpy as np
import pandas as pd

Z = StandardScaler().fit_transform(vins.data)
gm = GaussianMixture(n_components=3, n_init=5, random_state=0).fit(P)
log_densite = gm.score_samples(P)
atypiques = np.where(log_densite < np.quantile(log_densite, 0.02))[0]
Zdf = pd.DataFrame(Z, columns=vins.feature_names)
for i in atypiques:
    ligne = Zdf.iloc[i]
    print(i, round(log_densite[i], 2), ligne.abs().idxmax(), round(ligne[ligne.abs().idxmax()], 2))
```

2. Quatre vins, de log-densité comprise entre $-13{,}8$ et $-12{,}6$ : trois ont un magnésium extrême (2,4 ; 3,6 et 4,4 écarts-types au-dessus de la moyenne), le quatrième une intensité de couleur de 3,4 écarts-types au-dessus.
3. La densité du mélange tient compte de toutes les variables à la fois et de leurs corrélations, groupe par groupe : un vin peut être banal sur chaque variable prise seule, mais avoir une **combinaison** inhabituelle pour son groupe (par exemple beaucoup d'alcool avec peu de flavonoïdes), ce qu'un seuil par variable ne voit pas. Limites : le seuil de 2 % est arbitraire ; le modèle suppose des groupes gaussiens ; ici, on a travaillé sur 5 composantes principales, qui ne gardent qu'une partie de l'information, et un vin atypique sur une variable peu représentée dans ces composantes peut passer inaperçu. Enfin, un point atypique n'est pas forcément une erreur : il faut l'examiner avant de le retirer.
