## Exercice 1 — Pulvériser des points (guidé)

On considère des points sur la droite réelle.

1. **Les seuils.** La classe des seuils prédit 1 si $x > t$, 0 sinon. Montrez qu'elle pulvérise un point, mais aucun couple de points $x_1 < x_2$. Quelle est sa dimension VC ?
2. **Les intervalles.** La classe des intervalles prédit 1 si $a < x < b$. Montrez qu'elle pulvérise deux points $x_1 < x_2$ : donnez un intervalle pour chacun des 4 étiquetages.
3. Montrez qu'elle ne pulvérise aucun triplet $x_1 < x_2 < x_3$. Quelle est sa dimension VC ?
4. Les intervalles ont deux paramètres ($a$ et $b$), les seuils un seul. Que remarquez-vous ?

### Correction

1. Pour un point $x_1$ : l'étiquette 1 s'obtient avec $t < x_1$, l'étiquette 0 avec $t > x_1$. Pour deux points, l'étiquetage ($x_1 \to 1$, $x_2 \to 0$) est impossible : si $x_1 > t$, alors $x_2 > x_1 > t$. Dimension VC : 1.
2. (0, 0) : un intervalle loin des deux points. (1, 0) : un petit intervalle autour de $x_1$. (0, 1) : autour de $x_2$. (1, 1) : un intervalle qui contient les deux.
3. L'étiquetage (1, 0, 1) est impossible : un intervalle qui contient $x_1$ et $x_3$ contient tout ce qui est entre eux, donc $x_2$. Dimension VC : 2.
4. Dans ces deux exemples, la dimension VC est égale au nombre de paramètres. C'est souvent le cas, mais pas toujours : la classe $x \mapsto \mathbf{1}[\sin(\omega x) > 0]$ n'a qu'un paramètre et une dimension VC infinie.

## Exercice 2 — Combien d'exemples ? (à compléter)

1. Complétez les deux fonctions de complexité d'échantillon du cours :

```python
import numpy as np

def n_agnostique(taille_H, eps, delta):
    """Écart d'au plus eps entre risque et risque empirique, pour tous les h, avec probabilité 1 - delta."""
    return int(np.ceil(np.log(2 * taille_H / delta) / (...)))

def n_realisable(taille_H, eps, delta):
    """Cas réalisable : un h de H ne fait aucune erreur ; on veut un risque d'au plus eps."""
    return int(np.ceil((np.log(taille_H) + np.log(1 / delta)) / ...))

print(n_agnostique(1000, 0.02, 0.05), n_realisable(1000, 0.02, 0.05))
```

2. Comparez les deux nombres. D'où vient une telle différence ?
3. Que deviennent-ils si l'on divise $\varepsilon$ par 2 ?

### Correction

1. `(2 * eps**2)` et `eps`. On obtient 13 246 et 496 exemples.
2. Dans le cas réalisable, il suffit d'éliminer les modèles dont le risque dépasse $\varepsilon$ : chacun survit à $n$ exemples avec une probabilité au plus $(1 - \varepsilon)^n \leq e^{-n\varepsilon}$, ce qui donne une dépendance en $1/\varepsilon$. Dans le cas général, il faut estimer précisément chaque risque, et Hoeffding donne une dépendance en $1/\varepsilon^2$. Le cas réalisable est rare en pratique : les données sont bruitées.
3. Le cas général demande 4 fois plus d'exemples (environ 53 000), le cas réalisable 2 fois plus (environ 990).

## Exercice 3 — Une borne pour des souches de décision (libre)

Une **souche** est un arbre de profondeur 1 : « prédire maligne si la variable $j$ est au-dessus (ou au-dessous) du seuil $t$ ». Sur les tumeurs du sein (426 tumeurs d'entraînement, même découpage que la semaine 17), on considère toutes les souches dont le seuil est au milieu de deux valeurs consécutives observées.

1. Comptez ces souches : c'est une classe finie $\mathcal{H}$.
2. Trouvez par recherche exhaustive celle qui a le plus petit risque empirique (ERM). Quelle est son erreur d'entraînement ? Son erreur de test ?
3. Calculez la borne du cours avec $\delta = 0{,}05$. L'erreur de test la respecte-t-elle ?
4. Pourquoi la borne n'est-elle pas tout à fait rigoureuse ici ?

### Correction

```python
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split

donnees = load_breast_cancer()
X, y = donnees.data, 1 - donnees.target
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)

taille_H, meilleure = 0, (1.0, None)
for j in range(X.shape[1]):
    valeurs = np.unique(X_tr[:, j])
    for t in (valeurs[1:] + valeurs[:-1]) / 2:
        for sens in (1, -1):
            taille_H += 1
            erreur = np.mean((sens * (X_tr[:, j] - t) > 0).astype(int) != y_tr)
            if erreur < meilleure[0]:
                meilleure = (erreur, (j, t, sens))

erreur, (j, t, sens) = meilleure
erreur_test = np.mean((sens * (X_te[:, j] - t) > 0).astype(int) != y_te)
borne = np.sqrt(np.log(2 * taille_H / 0.05) / (2 * len(y_tr)))
print(taille_H, donnees.feature_names[j], round(t, 4), round(erreur, 3), round(erreur_test, 3), round(borne, 3))
# 23510 mean concave points 0.0489 0.075 0.126 0.127
```

1. 23 510 souches.
2. La meilleure souche coupe les concavités moyennes à 0,0489 (on retrouvera ce seuil à la racine des arbres de la semaine 19) : 7,5 % d'erreurs d'entraînement, 12,6 % sur le test.
3. La borne garantit un risque réel d'au plus $0{,}075 + 0{,}127 \approx 0{,}20$, avec 95 % de confiance. L'erreur de test (0,126) est bien en dessous. La borne est valable, mais prudente : elle se protège contre les 23 510 modèles à la fois.
4. Les seuils candidats sont calculés à partir des données d'entraînement elles-mêmes : la classe $\mathcal{H}$ dépend de l'échantillon, alors que la borne suppose une classe fixée à l'avance. Pour être rigoureux, on utilise la dimension VC des souches (qui est petite, de l'ordre de $\ln d$ pour $d$ variables), ou une grille de seuils fixée avant de voir les données.
