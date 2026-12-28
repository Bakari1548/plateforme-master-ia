## Exercice 1 — Une ACP en dimension 2 (guidé)

Des données centrées à deux variables ont pour matrice de covariance $S = \begin{pmatrix} 5 & 2 \\ 2 & 2 \end{pmatrix}$.

1. Calculez les valeurs propres de $S$.
2. Trouvez un vecteur propre unitaire $\vec{v}_1$ associé à la plus grande.
3. Quelle part de la variance totale la première composante explique-t-elle ?
4. Si l'on remplace chaque individu par sa projection sur $\vec{v}_1$, quelle erreur de reconstruction moyenne commet-on ?
5. Vérifiez sur la direction $\vec{e}_1 = (1, 0)$ que la variance des projections est inférieure à $\lambda_1$.

### Correction

1. $\det(S - \lambda I) = (5 - \lambda)(2 - \lambda) - 4 = \lambda^2 - 7\lambda + 6 = (\lambda - 6)(\lambda - 1)$ : $\lambda_1 = 6$ et $\lambda_2 = 1$.
2. $(S - 6I)\vec{v} = \vec{0}$ donne $-v_1 + 2v_2 = 0$, soit $\vec{v} = (2, 1)$, et $\vec{v}_1 = \tfrac{1}{\sqrt{5}}(2, 1) \approx (0{,}894 ;\ 0{,}447)$.
3. $\dfrac{6}{6 + 1} \approx 85{,}7\,\%$. (La variance totale, $5 + 2 = 7$, est aussi la trace de $S$.)
4. La somme des valeurs propres jetées : $\lambda_2 = 1$.
5. $\vec{e}_1^T S \vec{e}_1 = 5 < 6$ : la première variable seule porte déjà beaucoup de variance, mais la direction $(2, 1)$, qui mélange les deux variables, en porte davantage.

## Exercice 2 — Combien de composantes ? (à compléter)

1. Complétez le code pour trouver, sur les vins standardisés, le nombre de composantes nécessaire pour expliquer au moins 80 %, puis 90 % de la variance :

```python
import numpy as np
from sklearn.datasets import load_wine
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler

Z = StandardScaler().fit_transform(load_wine().data)
acp = PCA().fit(Z)
cumul = np.cumsum(acp.explained_variance_ratio_)
for seuil in [0.8, 0.9]:
    print(seuil, int(np.argmax(cumul >= ...)) + 1)
print(cumul[:2].round(3))
```

2. Combien de dimensions gagne-t-on par rapport aux 13 variables pour garder 90 % de l'information ?
3. Pourquoi visualise-t-on quand même les vins avec 2 composantes seulement ? Que perd-on ?

### Correction

1. `cumul >= seuil`. Il faut 5 composantes pour 80 % et 8 pour 90 %. Les deux premières expliquent 36,2 % puis 55,4 % cumulés.
2. On passe de 13 à 8 dimensions : 5 de moins. Le gain est modeste, car les 13 mesures chimiques sont assez peu redondantes.
3. Un écran n'a que deux dimensions. Avec 55 % de la variance, la carte montre la structure principale (les trois cépages se séparent bien), mais 45 % de l'information manque : deux vins proches sur la carte peuvent différer nettement sur les composantes suivantes.

## Exercice 3 — Compresser des chiffres manuscrits (libre)

Les images de `load_digits` ont 64 pixels, d'intensité 0 à 16. Ici, toutes les variables ont la même unité : on ne standardise pas.

1. Combien de composantes faut-il pour expliquer 50 %, 80 %, 90 % et 95 % de la variance ?
2. Pour $k = 2$, 10 et 21 composantes, reconstruisez les images avec `inverse_transform` et calculez l'erreur quadratique moyenne par pixel (sa racine). Affichez quelques images reconstruites.
3. Pourquoi ne standardise-t-on pas ici ? Combien de pixels sont constants ?

### Correction

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA

X, y = load_digits(return_X_y=True)
cumul = np.cumsum(PCA().fit(X).explained_variance_ratio_)
print([int(np.argmax(cumul >= t)) + 1 for t in (0.5, 0.8, 0.9, 0.95)])     # [5, 13, 21, 29]

for k in [2, 10, 21]:
    acp = PCA(n_components=k).fit(X)
    X_rec = acp.inverse_transform(acp.transform(X))
    print(k, round(np.sqrt(((X - X_rec) ** 2).mean()), 2))                 # 3.66, 2.22, 1.35
```

1. 5, 13, 21 et 29 composantes. Avec 21 nombres au lieu de 64, on garde 90 % de la variance.
2. Erreur par pixel : 3,66 avec 2 composantes (on ne devine qu'une forme floue), 2,22 avec 10, 1,35 avec 21 (les chiffres sont nettement reconnaissables), sur une échelle de 0 à 16.
3. Tous les pixels ont la même unité et la même signification. Standardiser donnerait autant d'importance aux pixels des bords, presque toujours éteints, qu'aux pixels du centre qui portent l'information. Trois pixels sont même constants (écart-type nul).
