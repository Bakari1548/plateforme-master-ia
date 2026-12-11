## Exercice 1 — Deux étapes de boosting à la main (guidé)

Quatre exemples : $x = 1, 2, 3, 4$ et $y = 1, 2, 6, 7$. On utilise des souches (arbres à une seule question) et un taux d'apprentissage $\eta = 0{,}5$.

1. Que vaut la prédiction de départ $F_0$ ? Calculez les résidus et l'erreur quadratique moyenne.
2. La première souche choisit la question « $x \leq 2{,}5$ » et prédit, dans chaque feuille, la moyenne des résidus. Que prédit-elle ? Calculez $F_1$, les nouveaux résidus et l'erreur quadratique moyenne.
3. Vérifiez que la deuxième souche choisit encore « $x \leq 2{,}5$ » (comparez avec « $x \leq 1{,}5$ » en somme des carrés des écarts), puis calculez $F_2$ et son erreur.
4. Vers quelle erreur ce boosting de souches tend-il si l'on continue avec la même question ? Que faudrait-il pour faire mieux ?

### Correction

1. $F_0 = \dfrac{1 + 2 + 6 + 7}{4} = 4$. Résidus : $-3, -2, 2, 3$. Erreur quadratique moyenne : $\dfrac{9 + 4 + 4 + 9}{4} = 6{,}5$.
2. La souche prédit $-2{,}5$ pour $x \leq 2{,}5$ et $+2{,}5$ sinon. $F_1 = 4 \pm 0{,}5 \times 2{,}5$, soit $(2{,}75 ;\ 2{,}75 ;\ 5{,}25 ;\ 5{,}25)$. Résidus : $-1{,}75 ;\ -0{,}75 ;\ 0{,}75 ;\ 1{,}75$. Erreur : $\dfrac{3{,}0625 + 0{,}5625 + 0{,}5625 + 3{,}0625}{4} \approx 1{,}81$.
3. Avec « $x \leq 2{,}5$ » : moyennes $-1{,}25$ et $+1{,}25$, somme des carrés des écarts $4 \times 0{,}25 = 1$. Avec « $x \leq 1{,}5$ » : à gauche $-1{,}75$ seul, à droite la moyenne de $(-0{,}75 ;\ 0{,}75 ;\ 1{,}75)$ vaut environ 0,583, et la somme des carrés des écarts vaut environ 3,17. On garde $x \leq 2{,}5$. $F_2 = (2{,}125 ;\ 2{,}125 ;\ 5{,}875 ;\ 5{,}875)$, résidus $\pm 1{,}125$ et $\pm 0{,}125$, erreur $\approx 0{,}64$.
4. Vers les moyennes de chaque groupe, 1,5 et 6,5 : résidus $\pm 0{,}5$, erreur 0,25. Des souches qui posent toujours la même question ne peuvent pas distinguer $x = 1$ de $x = 2$. Le boosting finit par choisir d'autres questions quand elles réduisent davantage l'erreur ; des arbres plus profonds captent plus de détails à chaque étape.

## Exercice 2 — La profondeur des arbres de boosting (à compléter)

1. Complétez le code pour mesurer, sur les données $\sin(x) + $ bruit du cours, la meilleure RMSE de test et le nombre d'arbres correspondant, selon la profondeur des arbres :

```python
import numpy as np
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(0)
x = np.sort(rng.uniform(0, 6, 300))
y = np.sin(x) + 0.3 * rng.normal(size=300)
X_tr, X_te, y_tr, y_te = train_test_split(x.reshape(-1, 1), y, test_size=0.3, random_state=0)

for profondeur in [1, 2, 4, 8]:
    gb = GradientBoostingRegressor(learning_rate=0.1, n_estimators=500, max_depth=profondeur, random_state=0)
    gb.fit(X_tr, y_tr)
    erreurs = [np.sqrt(np.mean((y_te - p) ** 2)) for p in gb.staged_predict(...)]
    print(profondeur, round(min(erreurs), 3), int(np.argmin(erreurs)) + 1, round(erreurs[-1], 3))
```

2. Comment évoluent le meilleur nombre d'arbres et la RMSE finale (après 500 arbres) avec la profondeur ?
3. Quelle profondeur conseilleriez-vous ici, et pourquoi ?

### Correction

1. `gb.staged_predict(X_te)`.

| Profondeur             | 1          | 2     | 4     | 8     |
| ---------------------- | ---------- | ----- | ----- | ----- |
| Meilleure RMSE de test | 0,333      | 0,335 | 0,348 | 0,403 |
| Atteinte après         | 192 arbres | 47    | 21    | 17    |
| RMSE après 500 arbres  | 0,339      | 0,415 | 0,456 | 0,465 |

2. Plus les arbres sont profonds, plus chaque arbre apprend vite : le meilleur moment arrive plus tôt, puis le surapprentissage est rapide et fort. Avec des souches, 500 arbres restent presque au niveau du meilleur.
3. Des arbres de profondeur 1 ou 2 : le problème n'a qu'une variable, donc aucune interaction à capter, et les petits arbres sont bien plus tolérants à un mauvais choix du nombre d'arbres. Sur des données réelles avec des interactions, une profondeur de 3 à 6 est courante ; on la choisit par validation croisée, avec arrêt précoce.

## Exercice 3 — Un gradient boosting pour la classification (libre)

Pour la classification binaire avec l'entropie croisée, le modèle prédit un score $F$, la probabilité est $\hat{p} = \sigma(F)$, et les pseudo-résidus valent $y_i - \hat{p}_i$.

1. Programmez un gradient boosting à la main sur les tumeurs du sein (30 variables, même découpage que le cours) : $F_0 = \ln\dfrac{\bar{y}}{1 - \bar{y}}$, puis 200 arbres de régression de profondeur 2 ajustés aux pseudo-résidus, avec un pas de 0,5.
2. Affichez l'entropie croisée d'entraînement et de test, et l'exactitude de test, après 1, 10, 50, 100 et 200 arbres.
3. Comparez avec `GradientBoostingClassifier` par défaut. D'où vient la différence ?

### Correction

```python
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.metrics import accuracy_score, log_loss
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeRegressor

donnees = load_breast_cancer()
X, y = donnees.data, 1 - donnees.target
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)

sigmoide = lambda z: 1 / (1 + np.exp(-z))
F_tr = np.full(len(y_tr), np.log(y_tr.mean() / (1 - y_tr.mean())))
F_te = np.full(len(y_te), F_tr[0])
for m in range(1, 201):
    arbre = DecisionTreeRegressor(max_depth=2, random_state=0).fit(X_tr, y_tr - sigmoide(F_tr))
    F_tr += 0.5 * arbre.predict(X_tr)
    F_te += 0.5 * arbre.predict(X_te)
    if m in (1, 10, 50, 100, 200):
        print(m, round(log_loss(y_tr, sigmoide(F_tr)), 3), round(log_loss(y_te, sigmoide(F_te)), 3),
              round(accuracy_score(y_te, (F_te > 0).astype(int)), 3))
```

2.

| Arbres                          | 1     | 10    | 50    | 100   | 200   |
| ------------------------------- | ----- | ----- | ----- | ----- | ----- |
| Entropie croisée d'entraînement | 0,570 | 0,246 | 0,080 | 0,047 | 0,027 |
| Entropie croisée de test        | 0,573 | 0,270 | 0,139 | 0,125 | 0,120 |
| Exactitude de test              | 0,629 | 0,965 | 0,958 | 0,951 | 0,951 |

Après un arbre, le score est encore négatif partout : toutes les tumeurs sont prédites bénignes (0,629, la proportion de bénignes). Dès 10 arbres, l'exactitude dépasse 96 %.

3. `GradientBoostingClassifier` obtient une entropie croisée de test de 0,096 et une exactitude de 0,972, un peu mieux. Notre version utilise comme valeur de chaque feuille la moyenne des pseudo-résidus, mesurés en probabilités, avec un pas fixe. scikit-learn (comme XGBoost) calcule la valeur de chaque feuille par un pas de **Newton**, qui divise la somme des gradients par la somme des dérivées secondes $\hat{p}_i(1 - \hat{p}_i)$ : les pas sont adaptés à chaque feuille, plus grands là où le modèle est déjà sûr de lui.
