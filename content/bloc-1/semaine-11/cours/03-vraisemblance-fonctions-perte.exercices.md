## Exercice 1 — Calculer une entropie croisée (guidé)

Un classifieur produit les probabilités suivantes pour quatre exemples :

| Exemple | Étiquette $y$ | Probabilité prédite $\hat{p}$ |
| ------- | ------------- | ----------------------------- |
| 1       | 1             | 0,8                           |
| 2       | 0             | 0,3                           |
| 3       | 1             | 0,6                           |
| 4       | 0             | 0,1                           |

1. Calculez la perte de chaque exemple.
2. Calculez l'entropie croisée moyenne.
3. Quel exemple coûte le plus cher ? Pourquoi ?

### Correction

1. Exemple 1 : $-\ln 0{,}8 \approx 0{,}223$. Exemple 2 : $-\ln 0{,}7 \approx 0{,}357$. Exemple 3 : $-\ln 0{,}6 \approx 0{,}511$. Exemple 4 : $-\ln 0{,}9 \approx 0{,}105$.
2. Moyenne : $\dfrac{1{,}196}{4} \approx 0{,}299$.
3. L'exemple 3 : c'est un positif, mais le modèle ne lui donne que 60 % de chances. Le modèle a raison sur les quatre exemples (au seuil de 0,5), mais l'entropie croisée mesure aussi la confiance de chaque réponse.

## Exercice 2 — Moyenne, médiane et valeur aberrante (à compléter)

On reprend les revenus $2, 3, 3, 4, 30$ et on résume ces données par une constante $c$.

1. Complétez : l'erreur absolue totale $\sum |x_i - c|$ vaut $\ldots$ pour $c = 3$ (la médiane) et $\ldots$ pour $c = 8{,}4$ (la moyenne).
2. Complétez : l'erreur quadratique moyenne vaut $\ldots$ pour $c = 8{,}4$ et $\ldots$ pour $c = 3$.
3. Quelle hypothèse sur le bruit justifie chaque choix ? Lequel préférer ici ?

### Correction

1. Pour $c = 3$ : $1 + 0 + 0 + 1 + 27 = 29$. Pour $c = 8{,}4$ : $6{,}4 + 5{,}4 + 5{,}4 + 4{,}4 + 21{,}6 = 43{,}2$.
2. Pour $c = 8{,}4$ : $117{,}04$. Pour $c = 3$ : $\dfrac{1 + 0 + 0 + 1 + 729}{5} = 146{,}2$.
3. La moyenne minimise l'erreur quadratique (bruit normal) ; la médiane minimise l'erreur absolue (bruit de Laplace, aux queues plus épaisses). Ici, avec une valeur très éloignée des autres, la médiane décrit mieux un revenu « typique ».

## Exercice 3 — Une régression robuste (libre)

On reprend les salaires de la semaine 5, en ajoutant un point aberrant : $x = 1, 2, 3, 4, 5$ et $y = 2, 3, 5, 6, 20$.

1. Ajustez une droite par moindres carrés (`np.polyfit`). Comparez avec la droite $y = 0{,}5 + 1{,}4x$ obtenue sans le point aberrant.
2. Ajustez une droite en minimisant l'erreur absolue totale, avec `scipy.optimize.minimize` et la méthode `Nelder-Mead`.
3. Quelle droite décrit le mieux les quatre premiers points ? Que se passerait-il si le point aberrant était une erreur de saisie ?

### Correction

1. Les moindres carrés donnent $y = -4{,}5 + 3{,}9x$ : un seul point a presque triplé la pente.
2. On trouve par exemple $y \approx 1{,}67x$, pour une erreur absolue totale de 13. Le minimum n'est pas unique : plusieurs droites passant par deux des quatre premiers points (par exemple $y = 0{,}5 + 1{,}5x$) atteignent aussi 13. Toutes ont une pente entre $1{,}5$ et $1{,}7$ environ.
3. La droite de l'erreur absolue reste proche des quatre points normaux et de la vraie tendance (pente $1{,}4$). Si le 20 est une erreur de saisie, les moindres carrés donnent une conclusion fausse, alors que la régression robuste le traite presque comme du bruit. En pratique, on commence toujours par examiner les points aberrants avant de choisir la perte.
