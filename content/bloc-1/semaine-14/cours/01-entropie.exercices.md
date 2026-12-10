## Exercice 1 — Deux dés (guidé)

On lance deux dés équilibrés.

1. Quelle est l'entropie du couple (premier dé, second dé) ? Utilisez l'additivité pour des variables indépendantes.
2. La loi de la **somme** des deux dés va de 2 à 12, avec les probabilités $\dfrac{1}{36}, \dfrac{2}{36}, \ldots, \dfrac{6}{36}, \ldots, \dfrac{1}{36}$. Calculez son entropie en Python.
3. Pourquoi la somme a-t-elle une entropie plus petite que le couple ?

### Correction

1. Chaque dé a une entropie de $\log_2 6 \approx 2{,}585$ bits ; pour deux dés indépendants, les entropies s'additionnent : $2\log_2 6 = \log_2 36 \approx 5{,}17$ bits.
2. Avec `p = np.array([1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]) / 36` et la fonction `H` du cours, on obtient environ 3,27 bits.
3. Connaître la somme ne permet pas de retrouver le couple : 7 peut venir de (1, 6), (2, 5), etc. On perd de l'information en passant du couple à la somme, donc l'incertitude sur la somme est plus faible. En général, appliquer une fonction à une variable ne peut que diminuer (ou garder) son entropie.

## Exercice 2 — L'entropie d'un texte (à compléter)

On considère le mot « abracadabra », et l'on traite ses lettres comme des tirages indépendants selon leur fréquence dans le mot.

1. Comptez les lettres et donnez leurs fréquences.
2. Complétez le code pour calculer l'entropie par lettre :

```python
from collections import Counter
import numpy as np

mot = "abracadabra"
comptes = Counter(mot)
p = ...                                  # tableau des fréquences
H = ...                                  # entropie en bits par lettre
print(comptes, round(H, 3), round(H * len(mot), 1))
```

3. Combien de bits faut-il au minimum, en moyenne, pour coder le mot entier avec un code adapté à ces fréquences ? Et avec un code de longueur fixe ?

### Correction

1. a : 5, b : 2, r : 2, c : 1, d : 1, sur 11 lettres.
2. `p = np.array(list(comptes.values())) / len(mot)` et `H = -np.sum(p * np.log2(p))`. On obtient environ 2,04 bits par lettre.
3. Environ $11 \times 2{,}04 \approx 22{,}4$ bits. Avec 5 lettres différentes, un code fixe demande 3 bits par lettre ($2^2 = 4 < 5 \leq 8 = 2^3$), soit 33 bits. Le code adapté, qui donne un code court au « a », économise un tiers.

## Exercice 3 — Repérer les prédictions incertaines (libre)

Un classifieur à trois classes renvoie, pour trois images, les probabilités $(0{,}98 \,;\, 0{,}01 \,;\, 0{,}01)$, $(0{,}34 \,;\, 0{,}33 \,;\, 0{,}33)$ et $(0{,}6 \,;\, 0{,}3 \,;\, 0{,}1)$.

1. Calculez l'entropie de chaque prédiction, en bits. Quelle est l'entropie maximale possible ?
2. On envoie à un humain les images dont l'entropie dépasse 1 bit. Lesquelles ?
3. Sur `load_digits` de scikit-learn, entraînez une régression logistique, calculez l'entropie des probabilités prédites sur le jeu de test (`predict_proba`), et comparez la précision sur les 10 % d'images les plus incertaines à la précision globale.

### Correction

1. Environ 0,16 bit, 1,585 bit et 1,30 bit. L'entropie maximale est $\log_2 3 \approx 1{,}585$ bit : la deuxième prédiction est presque uniforme.
2. La deuxième et la troisième.
3. Avec `train_test_split(X, y, test_size=0.3, random_state=0)` et `LogisticRegression(max_iter=5000)`, la précision globale vaut environ 95 %, mais seulement 67 % sur les 54 images les plus incertaines : l'entropie de la prédiction est un bon signal pour repérer les erreurs probables.
