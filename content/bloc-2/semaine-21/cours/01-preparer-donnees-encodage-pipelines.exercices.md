## Exercice 1 — Un encodage par la cible à la main (guidé)

On encode chaque quartier par une moyenne **lissée** vers la moyenne générale $\bar{y}$ :

$$\text{code}(q) = \frac{n_q\, \bar{y}_q + k\, \bar{y}}{n_q + k}$$

où $n_q$ est le nombre d'annonces du quartier, $\bar{y}_q$ leur loyer moyen, et $k$ un paramètre de lissage. On prend $k = 10$ et une moyenne générale de 150 000 FCFA.

1. Le quartier A a deux annonces, à 300 000 et 340 000 FCFA. Calculez son code, et comparez à sa moyenne brute.
2. Le quartier B a 50 annonces, de moyenne 200 000 FCFA. Calculez son code.
3. Pourquoi lisser ? Et pourquoi, même lissé, ce code calculé sur toutes les annonces d'entraînement reste-t-il une fuite si on l'utilise tel quel pour entraîner le modèle ?

### Correction

1. $\bar{y}_A = 320\,000$, d'où $\text{code}(A) = \dfrac{2 \times 320\,000 + 10 \times 150\,000}{12} = \dfrac{2\,140\,000}{12} \approx 178\,300$ FCFA, bien plus près de la moyenne générale que la moyenne brute : deux annonces ne suffisent pas à croire que le quartier est deux fois plus cher.
2. $\text{code}(B) = \dfrac{50 \times 200\,000 + 10 \times 150\,000}{60} = \dfrac{11\,500\,000}{60} \approx 191\,700$ FCFA : avec 50 annonces, le code reste proche de la moyenne du quartier.
3. Le lissage protège contre les moyennes de petits effectifs, très bruitées. Mais chaque annonce contribue encore à la moyenne de son propre quartier : son code contient un peu de sa propre réponse, d'autant plus que le quartier est petit. Le modèle apprend à s'en servir, et cette information n'existera pas pour une annonce nouvelle. `TargetEncoder` règle le problème par ajustement croisé : le code de chaque annonce d'entraînement est calculé sans le pli qui la contient. (Son lissage, `smooth="auto"`, choisit $k$ automatiquement à partir des variances.)

## Exercice 2 — Le mois sur un cercle (à compléter)

1. Calculez la distance entre décembre et janvier, d'abord avec le numéro du mois, puis avec les coordonnées $\left(\cos \tfrac{2\pi(m - 1)}{12}, \sin \tfrac{2\pi(m - 1)}{12}\right)$. Même question entre janvier et juillet.
2. Complétez le code pour comparer trois versions de la Ridge du cours (avec indicateur de manquant, quartier en one-hot, cible en logarithme) : sans le mois, avec le mois brut, avec le mois cyclique.

```python
import numpy as np
from sklearn.compose import ColumnTransformer, TransformedTargetRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import RidgeCV
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

X = annonces.drop(columns=["loyer", "annonceur"])
y = annonces["loyer"]
X["log_surface"] = np.log(X["surface"])
X["mois_cos"] = np.cos(2 * np.pi * (X["mois"] - 1) / 12)
X["mois_sin"] = ...

def erreur(colonnes):
    prep = ColumnTransformer([
        ("num", make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler()), colonnes),
        ("q", OneHotEncoder(handle_unknown="ignore"), ["quartier"]),
    ])
    modele = TransformedTargetRegressor(make_pipeline(prep, RidgeCV(alphas=np.logspace(-3, 3, 13))),
                                        func=np.log, inverse_func=np.exp)
    cv = KFold(5, shuffle=True, random_state=0)
    return round(-cross_val_score(modele, X, y, cv=cv, scoring=...).mean())

base = ["log_surface", "pieces", "etage", "ascenseur", "meuble", "climatisation", "distance_mer"]
print(erreur(base), erreur(base + ["mois"]), erreur(base + ...))
```

3. Interprétez les trois erreurs.

### Correction

1. Avec les numéros, décembre et janvier sont à distance 11, janvier et juillet à distance 6 : absurde. Sur le cercle, décembre et janvier sont à distance $2\sin\!\left(\tfrac{\pi}{12}\right) \approx 0{,}518$, janvier et juillet à distance 2, le diamètre : les mois voisins sont proches, les mois opposés sont éloignés.
2. `X["mois_sin"] = np.sin(2 * np.pi * (X["mois"] - 1) / 12)`, `scoring="neg_mean_absolute_error"` et `base + ["mois_cos", "mois_sin"]`. Les erreurs valent 27 122, 27 113 et 26 606 FCFA.
3. Le mois brut n'apporte presque rien (9 FCFA) : un modèle linéaire ne peut lui donner qu'une pente, alors que l'effet simulé monte en janvier et descend en juillet. Le mois cyclique capte cet effet saisonnier et fait gagner environ 500 FCFA. Un arbre, lui, pourrait découper le mois brut en intervalles, mais il ne saurait pas que décembre et janvier se ressemblent.

## Exercice 3 — Une variable métier (libre)

Les étages élevés sans ascenseur sont pénalisés : personne n'aime monter quatre étages à pied.

1. Construisez la variable `haut_sans_asc`, qui vaut 1 si l'étage est au moins 4 et qu'il n'y a pas d'ascenseur. Quelle part des annonces concerne-t-elle ?
2. Ajoutez-la à la meilleure Ridge du cours (avec le mois cyclique). L'erreur baisse-t-elle ?
3. Pourquoi la Ridge ne pouvait-elle pas trouver cet effet seule, alors qu'un arbre le peut ?

### Correction

```python
X["haut_sans_asc"] = ((X["etage"] >= 4) & (X["ascenseur"] == 0)).astype(int)
print(round(X["haut_sans_asc"].mean(), 3))                                   # 0.109
print(erreur(base + ["mois_cos", "mois_sin", "haut_sans_asc"]))              # 26343
```

1. 10,9 % des annonces.
2. L'erreur passe de 26 606 à 26 343 FCFA, le meilleur résultat de la Ridge. Le gradient boosting non réglé (25 999 FCFA, avec cible en logarithme) reste un peu devant, mais l'écart n'est plus que d'environ 1 %.
3. C'est une **interaction** : l'effet de l'étage dépend de la présence d'un ascenseur. Un modèle linéaire additionne des effets séparés (un effet de l'étage, un effet de l'ascenseur) et ne peut pas représenter « étage élevé **et** pas d'ascenseur » sans qu'on lui fournisse le produit des deux. Un arbre, en enchaînant une question sur l'étage puis une sur l'ascenseur, représente naturellement ce type d'interaction. Connaître le métier permet de donner au modèle simple ce qui lui manque.
