## Exercice 1 — Lire un spectre de valeurs propres (guidé)

Une ACP sur six variables mesurées dans la même unité (non standardisées) donne les valeurs propres 6 ; 2 ; 1 ; 0,5 ; 0,3 ; 0,2 (classées par ordre décroissant).

1. Que vaut la variance totale du nuage ? À quelle autre somme est-elle égale ?
2. Calculez la part de variance expliquée cumulée. Combien de composantes faut-il pour 80 %, pour 90 % et pour 95 % ?
3. On garde $k$ composantes. L'erreur de reconstruction moyenne (la somme des carrés des écarts, moyennée sur les exemples) est égale à la somme des valeurs propres jetées. Que vaut-elle pour $k = 2$ et pour $k = 3$ ? Quelle fraction de la variance totale représente-t-elle ?

### Correction

1. La somme des valeurs propres : $6 + 2 + 1 + 0{,}5 + 0{,}3 + 0{,}2 = 10$. C'est aussi la somme des variances des six variables (la trace de la matrice de covariance) : changer de base orthonormée, comme le fait l'ACP, ne change pas la variance totale, il la répartit autrement. Si les variables avaient été standardisées, la variance totale vaudrait exactement 6, leur nombre.
2. Parts cumulées : 60 % ; 80 % ; 90 % ; 95 % ; 98 % ; 100 %. Il faut 2 composantes pour 80 %, 3 pour 90 % et 4 pour 95 %.
3. Avec $k = 2$, on jette $1 + 0{,}5 + 0{,}3 + 0{,}2 = 2$, soit 20 % de la variance totale ; avec $k = 3$, on jette 1, soit 10 %. La part de variance **non expliquée** est exactement la part d'erreur de reconstruction : c'est le lien, vu en semaine 6, entre maximiser la variance et minimiser l'erreur.

## Exercice 2 — L'ACP avant une régression logistique sur les vins (à compléter)

1. Complétez le code pour mesurer l'exactitude de validation croisée d'un pipeline « standardisation, ACP à $k$ composantes, régression logistique » sur les vins, pour $k = 1, 2, 3, 5, 8, 13$ :

```python
from sklearn.datasets import load_wine
from sklearn.decomposition import PCA
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

vins = load_wine()
for k in [1, 2, 3, 5, 8, 13]:
    modele = make_pipeline(StandardScaler(), PCA(n_components=...), LogisticRegression(max_iter=5000))
    print(k, round(cross_val_score(modele, vins.data, vins.target, cv=...).mean(), 3))
```

2. À partir de combien de composantes l'exactitude est-elle proche de celle obtenue avec les 13 variables ?
3. Retirez le `StandardScaler()` et gardez 2 composantes. Que se passe-t-il, et pourquoi ?

### Correction

1. `n_components=k` et `cv=5`.

| $k$        | 1     | 2     | 3     | 5     | 8     | 13    |
| ---------- | ----- | ----- | ----- | ----- | ----- | ----- |
| Exactitude | 0,849 | 0,955 | 0,961 | 0,978 | 0,978 | 0,983 |

2. Dès 2 composantes, on dépasse 95 %, et 5 composantes suffisent pour 97,8 %, à moins d'un vin près du modèle complet. Sur les vins, les directions de grande variance sont justement celles qui séparent les cépages (on l'a vu sur la carte de la semaine 6).
3. L'exactitude tombe à 0,697. Sans standardisation, la première composante est presque entièrement la proline (99,8 % de la variance) et la deuxième surtout le magnésium, la variable de plus grande variance après elle : l'ACP résume les unités de mesure, pas la structure des données.

## Exercice 3 — Combien de composantes pour débruiter ? (libre)

1. Ajoutez aux images de test des chiffres un bruit gaussien d'écart-type 4 (`np.random.default_rng(0)`). Pour $k$ = 2, 5, 10, 13, 16, 20, 30, 40 et 64, ajustez une ACP à $k$ composantes sur les images d'entraînement **propres**, débruitez les images de test et mesurez l'erreur par pixel par rapport aux images propres.
2. Tracez l'erreur en fonction de $k$. Quelle est sa forme ? Quel $k$ donne la plus petite erreur ?
3. Expliquez cette forme en termes de biais et de variance.

### Correction

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.model_selection import train_test_split

chiffres = load_digits()
X_tr, X_te, y_tr, y_te = train_test_split(
    chiffres.data, chiffres.target, test_size=0.25, random_state=0, stratify=chiffres.target
)
bruit = X_te + np.random.default_rng(0).normal(0, 4, X_te.shape)
for k in [2, 5, 10, 13, 16, 20, 30, 40, 64]:
    acp = PCA(n_components=k).fit(X_tr)
    debruite = acp.inverse_transform(acp.transform(bruit))
    print(k, round(np.sqrt(np.mean((debruite - X_te) ** 2)), 3))
```

2. L'erreur vaut 3,75 avec 2 composantes, descend à 2,65 avec 13 et à **2,63 avec 16** (le minimum), puis remonte : 2,66 avec 20, 2,89 avec 30, 3,19 avec 40, et 3,98 avec les 64 composantes, où l'on ne fait que recopier l'image bruitée. La courbe a une forme en U.
3. Avec trop peu de composantes, la reconstruction est trop grossière : elle perd une partie du chiffre lui-même (un biais). Avec trop de composantes, elle garde aussi le bruit, qui se répartit dans toutes les directions (de la variance). Le meilleur compromis garde les directions où le signal domine le bruit. C'est le même compromis biais-variance qu'en semaine 15, appliqué au choix de la dimension.
