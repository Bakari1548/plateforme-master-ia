## Exercice 1 — Série mélangée : un code pour quatre symboles

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et des rappels des semaines 9, 11 et 13.

Une source émet quatre symboles A, B, C, D avec les probabilités $0{,}4 \,;\, 0{,}3 \,;\, 0{,}2 \,;\, 0{,}1$.

1. Calculez l'entropie de la source, en bits.
2. On propose le code A = 0, B = 10, C = 110, D = 111. Calculez sa longueur moyenne. Est-il proche de l'optimum ?
3. Le code a été conçu comme si la loi était $q = \left(\dfrac{1}{2}, \dfrac{1}{4}, \dfrac{1}{8}, \dfrac{1}{8}\right)$ (chaque longueur vaut $-\log_2 q$). Vérifiez que la longueur moyenne est l'entropie croisée $H(p, q)$, et déduisez-en $D_{\text{KL}}(p \,\|\, q)$.

### Correction

1. $H = -(0{,}4\log_2 0{,}4 + 0{,}3\log_2 0{,}3 + 0{,}2\log_2 0{,}2 + 0{,}1\log_2 0{,}1) \approx 1{,}846$ bit.
2. $0{,}4 \times 1 + 0{,}3 \times 2 + 0{,}2 \times 3 + 0{,}1 \times 3 = 1{,}9$ bit : seulement 0,054 bit au-dessus de l'entropie.
3. $H(p, q) = -\sum p\log_2 q = 0{,}4 \times 1 + 0{,}3 \times 2 + 0{,}2 \times 3 + 0{,}1 \times 3 = 1{,}9$ bit : c'est bien la longueur moyenne. Donc $D_{\text{KL}}(p \,\|\, q) = 1{,}9 - 1{,}846 \approx 0{,}054$ bit.

## Exercice 2 — Série mélangée : la perte d'un réseau qui démarre

Un réseau classe des images en 100 catégories. Ses poids sont initialisés au hasard, de sorte que ses scores de départ sont presque tous égaux.

1. Quelle loi prédit-il au départ ? Quelle perte d'entropie croisée moyenne attend-on à la première étape ?
2. À la première étape, un collègue observe une perte de 45. Que soupçonnez-vous ?
3. Après entraînement, la perte de validation vaut 0,9. Quelle probabilité moyenne (au sens de la moyenne géométrique) le modèle donne-t-il à la bonne classe ?
4. Pourquoi peut-on dire que l'entraînement a maximisé la vraisemblance des étiquettes (semaine 11) ?

### Correction

1. La loi uniforme : $\dfrac{1}{100}$ par classe. Perte : $-\ln 0{,}01 = \ln 100 \approx 4{,}61$.
2. Une perte de 45 correspond à une probabilité de $e^{-45}$ donnée à la bonne classe : le réseau est extrêmement confiant et se trompe. Les scores de départ sont probablement beaucoup trop grands (mauvaise initialisation), ou la perte est mal calculée (par exemple, des probabilités passées à une fonction qui attend des scores).
3. $e^{-0{,}9} \approx 0{,}41$ : en moyenne géométrique, le modèle donne environ 41 % à la bonne classe.
4. La perte d'entropie croisée moyenne est $-\dfrac{1}{n}\sum\ln q_{\theta}(y_i \mid x_i)$, l'opposé de la log-vraisemblance moyenne. La minimiser, c'est maximiser la vraisemblance.

## Exercice 3 — Série mélangée : ajuster une loi de Bernoulli

On observe 30 succès sur 100 essais. On veut choisir la loi de Bernoulli $\mathcal{B}(q)$ la plus proche de la loi empirique $p = (0{,}3 \,;\, 0{,}7)$.

1. Écrivez $D_{\text{KL}}(p \,\|\, \mathcal{B}(q))$ en fonction de $q$ (en nats).
2. Dérivez par rapport à $q$ et trouvez le minimum. Quel estimateur de la semaine 11 retrouvez-vous ?
3. Vérifiez numériquement avec `scipy.optimize.minimize_scalar`.

### Correction

1. $D(q) = 0{,}3\ln\dfrac{0{,}3}{q} + 0{,}7\ln\dfrac{0{,}7}{1 - q}$.
2. $D'(q) = -\dfrac{0{,}3}{q} + \dfrac{0{,}7}{1 - q} = 0$ donne $0{,}3(1 - q) = 0{,}7q$, soit $q = 0{,}3$ : la fréquence observée, c'est-à-dire l'estimateur du maximum de vraisemblance.
3. `minimize_scalar(lambda q: 0.3 * np.log(0.3 / q) + 0.7 * np.log(0.7 / (1 - q)), bounds=(0.01, 0.99), method="bounded").x` donne environ 0,3, et la divergence y vaut 0.

## Exercice 4 — Série mélangée : corrélation ou information ?

Pour chaque situation, dites si la corrélation, l'information mutuelle, ou les deux détectent la dépendance.

1. $Y = 3X + 2$, avec $X$ normale.
2. $Y = X^2$, avec $X$ uniforme sur $[-1, 1]$.
3. $Y = \cos(2\pi X)$, avec $X$ uniforme sur $[0, 1]$.
4. $X$ et $Y$ indépendantes.

### Correction

1. Les deux : la relation est linéaire, la corrélation vaut 1, et l'information mutuelle est grande (infinie en théorie pour une relation exacte entre variables continues ; l'estimation est simplement très élevée).
2. L'information mutuelle seule : la corrélation est nulle par symétrie (semaine 10).
3. L'information mutuelle seule : la relation n'est pas monotone, la corrélation est (presque) nulle.
4. Aucune : la corrélation et l'information mutuelle sont nulles. Seule l'information mutuelle garantit la réciproque : $I = 0$ implique l'indépendance, alors qu'une corrélation nulle ne l'implique pas.
