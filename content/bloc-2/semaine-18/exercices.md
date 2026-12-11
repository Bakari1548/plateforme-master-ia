## Exercice 1 — Série mélangée : quel classifieur choisir ?

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et des rappels des semaines 9, 13, 15 et 17.

Pour chaque situation, proposez un classifieur de la semaine (ou la régression logistique) et justifiez en une phrase.

1. Trier 2 000 courriels en « urgent » ou « non urgent », représentés par les comptes de 20 000 mots, avec un ordinateur modeste.
2. Classer 5 000 patients selon 12 mesures biologiques continues, avec une frontière dont on soupçonne qu'elle est très courbe.
3. Recommander des articles « semblables » à celui qu'un lecteur vient de lire, chaque article étant décrit par un vecteur de 50 nombres.
4. Prédire la défaillance de 3 millions de machines à partir de 20 capteurs, avec un modèle qu'on doit pouvoir expliquer à un régulateur.
5. Un jeu de 300 exemples, 8 variables continues, et l'on ne sait rien de la forme de la frontière.

### Correction

1. Le bayésien naïf multinomial : il s'entraîne en comptant, supporte des dizaines de milliers de variables et marche bien sur les textes, même avec peu d'exemples. Une régression logistique ou une SVM linéaire seraient aussi de bons candidats.
2. Une SVM à noyau gaussien, après standardisation : 5 000 exemples restent raisonnables, et le noyau capte une frontière courbe. On règle $C$ et $\gamma$ par validation croisée.
3. Les k plus proches voisins : « semblable » est exactement une question de distance, et 50 dimensions restent gérables (avec une recherche approchée si le catalogue est grand).
4. La régression logistique : elle passe à l'échelle de millions d'exemples et ses coefficients s'interprètent en rapports de cotes. Une SVM à noyau serait trop lente, et un k plus proches voisins inexplicable.
5. On compare plusieurs modèles par validation croisée stratifiée, en commençant par la régression logistique, puis des k plus proches voisins et une SVM gaussienne standardisés. Avec si peu d'exemples, on préfère, à score égal, le modèle le plus simple.

## Exercice 2 — Série mélangée : laisser un exemple de côté

On dispose de sept points sur une droite : $x = 1 ;\ 2{,}5 ;\ 3 ;\ 4{,}2 ;\ 6 ;\ 7{,}5 ;\ 8$, de classes respectives $0, 0, 1, 0, 1, 1, 1$.

La validation « en laissant un exemple de côté » (_leave-one-out_) est une validation croisée à 7 plis : on prédit chaque point à l'aide des six autres.

1. Pour $k = 1$, prédisez la classe de chaque point à partir de son plus proche voisin parmi les six autres. Combien d'erreurs ?
2. Même question pour $k = 3$.
3. Quelle valeur de $k$ retenir ? Quels points restent mal classés, et pourquoi ?

### Correction

1. Voisins : $1 \to 2{,}5$ (0, juste) ; $2{,}5 \to 3$ (1, faux) ; $3 \to 2{,}5$ (0, faux) ; $4{,}2 \to 3$ (1, faux) ; $6 \to 7{,}5$ (1, juste) ; $7{,}5 \to 8$ et $8 \to 7{,}5$ (justes). **3 erreurs** sur 7.
2. Pour $x = 3$ : voisins 2,5, 4,2 et 1, tous de classe 0, on prédit 0 (faux). Pour $x = 4{,}2$ : voisins 3, 2,5 et 6, deux voix pour la classe 1, on prédit 1 (faux). Les cinq autres points sont bien classés. **2 erreurs** sur 7.
3. $k = 3$ (exactitude estimée $\dfrac{5}{7} \approx 0{,}71$ contre $\dfrac{4}{7} \approx 0{,}57$). Les points 3 et 4,2 sont des exceptions dans une zone dominée par l'autre classe : aucun modèle fondé sur le voisinage ne peut les retrouver, ce sont peut-être des erreurs d'étiquetage ou du bruit.

## Exercice 3 — Série mélangée : la marge par Lagrange

En dimension 1, on a deux points : $x = 1$ de classe $-1$ et $x = 3$ de classe $+1$. La SVM à marge dure cherche $w$ et $b$ qui minimisent $\dfrac{1}{2}w^2$ sous les contraintes $-(w + b) \geq 1$ et $3w + b \geq 1$.

1. En supposant les deux contraintes actives (égalités), trouvez $w$ et $b$.
2. Où est la frontière ? Quelle est la largeur de la marge ?
3. Écrivez le lagrangien $\mathcal{L}(w, b, \lambda_1, \lambda_2)$ et retrouvez les multiplicateurs $\lambda_1$ et $\lambda_2$ à partir des conditions d'optimalité (semaine 13).

### Correction

1. $-w - b = 1$ et $3w + b = 1$. En additionnant : $2w = 2$, donc $w = 1$ et $b = -2$.
2. La frontière est $x - 2 = 0$, soit $x = 2$, à mi-chemin des deux points. Largeur de la marge : $\dfrac{2}{|w|} = 2$, la distance entre les deux points.
3. $\mathcal{L} = \dfrac{1}{2}w^2 - \lambda_1\big(-(w + b) - 1\big) - \lambda_2\big(3w + b - 1\big)$. Conditions : $\dfrac{\partial \mathcal{L}}{\partial w} = w + \lambda_1 - 3\lambda_2 = 0$ et $\dfrac{\partial \mathcal{L}}{\partial b} = \lambda_1 - \lambda_2 = 0$. Donc $\lambda_1 = \lambda_2 = \lambda$ et $1 + \lambda - 3\lambda = 0$, soit $\lambda = 0{,}5$. Les deux multiplicateurs sont strictement positifs : les deux points sont des vecteurs de support. On vérifie aussi $w = \sum_i \lambda_i y_i x_i = 0{,}5 \times (-1) \times 1 + 0{,}5 \times 1 \times 3 = 1$.

## Exercice 4 — Série mélangée : du bayésien naïf gaussien à la régression logistique

Une seule variable $x$. Dans la classe A, $x$ suit une loi normale de moyenne 0 et d'écart-type 1 ; dans la classe B, une loi normale de moyenne 2 et d'écart-type 1. Les deux classes sont également probables.

1. Calculez $P(B \mid x = 1{,}2)$ avec la formule de Bayes.
2. Montrez que, pour tout $x$, $P(B \mid x) = \dfrac{1}{1 + e^{-(2x - 2)}}$. Quelle forme reconnaissez-vous ?
3. Où est la frontière de décision ? Que deviendrait-elle si la classe B était trois fois plus fréquente que A ?

### Correction

1. Les densités valent $f_A(1{,}2) \propto e^{-1{,}2^2/2} = e^{-0{,}72}$ et $f_B(1{,}2) \propto e^{-0{,}8^2/2} = e^{-0{,}32}$ (même constante). $P(B \mid 1{,}2) = \dfrac{e^{-0{,}32}}{e^{-0{,}72} + e^{-0{,}32}} = \dfrac{1}{1 + e^{-0{,}4}} \approx 0{,}599$.
2. $\dfrac{f_A(x)}{f_B(x)} = \exp\left(-\dfrac{x^2}{2} + \dfrac{(x - 2)^2}{2}\right) = e^{-(2x - 2)}$, d'où $P(B \mid x) = \dfrac{1}{1 + e^{-(2x - 2)}} = \sigma(2x - 2)$ : c'est exactement une régression logistique (semaine 17), de coefficient 2 et d'ordonnée à l'origine $-2$. Avec des variances égales, le bayésien naïf gaussien produit une frontière linéaire.
3. La frontière est en $2x - 2 = 0$, soit $x = 1$, au milieu des deux moyennes. Avec $P(B) = 3 P(A)$, il faut ajouter $\ln 3$ au score : $P(B \mid x) = \sigma(2x - 2 + \ln 3)$, et la frontière recule en $x = 1 - \dfrac{\ln 3}{2} \approx 0{,}45$. La classe la plus fréquente gagne du terrain.
