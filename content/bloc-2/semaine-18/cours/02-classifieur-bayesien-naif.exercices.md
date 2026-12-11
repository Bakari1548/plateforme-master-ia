## Exercice 1 — Grippe ou rhume ? (guidé)

Dans un cabinet médical, en hiver, 30 % des patients qui consultent pour un virus respiratoire ont la grippe et 70 % un rhume. On connaît :

|           | Grippe | Rhume |
| --------- | ------ | ----- |
| P(fièvre) | 0,9    | 0,2   |
| P(toux)   | 0,8    | 0,6   |

On suppose la fièvre et la toux indépendantes sachant la maladie.

1. Un patient a de la fièvre et tousse. Calculez $P(c) \times P(\text{fièvre} \mid c) \times P(\text{toux} \mid c)$ pour chaque maladie, puis la probabilité de grippe.
2. Même question pour un patient qui tousse mais n'a **pas** de fièvre.
3. En réalité, la fièvre et la toux sont un peu plus souvent associées chez les grippés que l'indépendance ne le prévoit. Quel effet cela a-t-il sur la probabilité calculée en 1 ?

### Correction

1. Grippe : $0{,}3 \times 0{,}9 \times 0{,}8 = 0{,}216$. Rhume : $0{,}7 \times 0{,}2 \times 0{,}6 = 0{,}084$. Probabilité de grippe : $\dfrac{0{,}216}{0{,}216 + 0{,}084} = 0{,}72$.
2. Grippe : $0{,}3 \times (1 - 0{,}9) \times 0{,}8 = 0{,}024$. Rhume : $0{,}7 \times (1 - 0{,}2) \times 0{,}6 = 0{,}336$. Probabilité de grippe : $\dfrac{0{,}024}{0{,}36} \approx 0{,}067$. L'absence de fièvre est un indice fort en faveur du rhume.
3. Le modèle multiplie les deux indices comme s'ils apportaient chacun une information nouvelle, alors qu'ils sont en partie redondants. Il compte deux fois une partie de la même preuve : la probabilité de 0,72 est probablement trop tranchée. La décision (grippe) reste sans doute la bonne.

## Exercice 2 — Choisir la bonne variante (à compléter)

Les chiffres manuscrits de `load_digits` sont des images de $8 \times 8$ pixels, dont chaque valeur est une intensité entière de 0 à 16.

1. Complétez le code pour comparer les trois variantes du classifieur bayésien naïf et une régression logistique :

```python
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import BernoulliNB, GaussianNB, MultinomialNB
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_digits(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)

modeles = {
    "gaussien": GaussianNB(),
    "multinomial": ...,
    "Bernoulli (pixel allumé si > 8)": BernoulliNB(binarize=8),
    "logistique": make_pipeline(StandardScaler(), LogisticRegression()),
}
for nom, modele in modeles.items():
    print(nom, round(modele.fit(X_tr, y_tr).score(X_te, y_te), 3))

proba_max = GaussianNB().fit(X_tr, y_tr).predict_proba(X_te).max(axis=1)
print(round((proba_max > 0.99).mean(), 3))
```

2. Classez les modèles. Pourquoi la variante gaussienne est-elle la moins bonne ?
3. Le modèle gaussien est sûr à plus de 99 % pour quelle part des images ? Comparez à son exactitude.

### Correction

1. `MultinomialNB()`.

| Modèle                | Exactitude |
| --------------------- | ---------- |
| Gaussien              | 0,848      |
| Multinomial           | 0,896      |
| Bernoulli             | 0,894      |
| Régression logistique | 0,972      |

2. La régression logistique est nettement devant ; parmi les bayésiens naïfs, multinomial et Bernoulli font mieux que le gaussien. Les intensités de pixels ne suivent pas du tout une loi normale : beaucoup de pixels valent presque toujours 0 (les bords), d'autres prennent surtout les valeurs extrêmes. Une loi de comptes ou une loi binaire décrit mieux ces données. Et les pixels voisins sont très corrélés, ce que toutes les variantes ignorent.
3. Le modèle gaussien est sûr à plus de 99 % pour 92,6 % des images, alors qu'il n'en classe correctement que 84,8 % : il se trompe souvent avec une confiance presque totale. Ses probabilités sont mal calibrées.

## Exercice 3 — Un bayésien naïf multinomial à la main (libre)

1. Écrivez une classe `BayesNaif` avec deux méthodes :
   - `fit(X, y, alpha=1.0)`, qui calcule, pour une matrice de comptes `X` (une ligne par document, une colonne par mot), le logarithme des probabilités a priori et le logarithme des probabilités lissées de chaque mot dans chaque classe ;
   - `predict_proba(X)`, qui calcule les scores en logarithmes, puis les probabilités normalisées.
2. Vérifiez qu'elle donne exactement les mêmes probabilités que `MultinomialNB` sur les SMS du cours.
3. Pourquoi soustrait-on le maximum des scores avant de prendre l'exponentielle ?

### Correction

```python
import numpy as np

class BayesNaif:
    def fit(self, X, y, alpha=1.0):
        X = np.asarray(X)
        self.classes = np.unique(y)
        self.log_prior = np.log([np.mean(y == c) for c in self.classes])
        comptes = np.array([X[y == c].sum(axis=0) for c in self.classes]) + alpha
        self.log_proba_mot = np.log(comptes / comptes.sum(axis=1, keepdims=True))
        return self

    def predict_proba(self, X):
        scores = np.asarray(X) @ self.log_proba_mot.T + self.log_prior   # log P(c) + somme des log P(mot | c)
        scores -= scores.max(axis=1, keepdims=True)
        p = np.exp(scores)
        return p / p.sum(axis=1, keepdims=True)
```

Avec le vectoriseur et les étiquettes du cours :

```python
X = vectoriseur.fit_transform(textes).toarray()
y = np.array(etiquettes)
test = vectoriseur.transform(["cliquez vite", "appelez vite pour votre cadeau"]).toarray()
print(np.round(BayesNaif().fit(X, y).predict_proba(test)[:, 1], 3))     # [0.845 0.854]
```

2. Les probabilités sont identiques à celles de `MultinomialNB` : le modèle n'est rien d'autre que ces deux tableaux de comptes.
3. Les scores sont des sommes de logarithmes très négatifs (de l'ordre de $-10$ par mot) : pour un long texte, $e^{\text{score}}$ vaudrait 0 en machine pour toutes les classes. Soustraire le maximum ne change pas les probabilités normalisées (on multiplie numérateur et dénominateur par la même constante), mais garantit que la plus grande exponentielle vaut 1.
