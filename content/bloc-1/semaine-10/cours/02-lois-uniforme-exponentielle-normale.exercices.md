## Exercice 1 — La tension artérielle (guidé)

Dans un groupe de patients, la tension artérielle moyenne suit approximativement la loi normale de moyenne 95 et d'écart-type 14 (en millimètres de mercure).

1. Quel est le score $z$ d'un patient à 120 ?
2. Quelle proportion des patients dépasse 120 ?
3. Entre quelles valeurs se trouvent 95 % des patients, de façon symétrique autour de la moyenne ?

### Correction

1. $z = \dfrac{120 - 95}{14} \approx 1{,}79$.
2. $P(Z > 1{,}79) \approx 0{,}037$, soit environ 3,7 % des patients (`norm.sf(120, 95, 14)`).
3. $95 \pm 1{,}96 \times 14$, soit de 67,6 à 122,4 environ.

## Exercice 2 — La durée de vie d'un composant (à compléter)

Un composant électronique tombe en panne au hasard, sans usure, avec une durée de vie moyenne de 1 000 heures. On modélise sa durée de vie par une loi exponentielle.

1. Complétez : $\lambda = \ldots$ par heure.
2. Calculez la probabilité qu'il tombe en panne avant 500 heures.
3. Calculez la médiane de sa durée de vie. Est-elle plus petite ou plus grande que la moyenne ?
4. Le composant fonctionne depuis 2 000 heures. Quelle est la probabilité qu'il tienne encore 1 000 heures ?

### Correction

1. $\lambda = \dfrac{1}{1\,000} = 0{,}001$ par heure.
2. $P(X < 500) = 1 - e^{-0{,}5} \approx 0{,}393$.
3. $1 - e^{-\lambda m} = 0{,}5$ donne $m = \dfrac{\ln 2}{\lambda} \approx 693$ heures : plus petite que la moyenne, car quelques composants vivent très longtemps et tirent la moyenne vers le haut.
4. Par l'absence de mémoire : $P(X > 3\,000 \mid X > 2\,000) = P(X > 1\,000) = e^{-1} \approx 0{,}368$, comme pour un composant neuf.

## Exercice 3 — Comparer avec les scores z (libre)

Awa a obtenu 14/20 à un examen où la moyenne de la classe est 11 et l'écart-type 2. Moussa a obtenu 16/20 à un autre examen, de moyenne 14 et d'écart-type 3. On suppose les notes de chaque examen à peu près normales.

1. Calculez le score $z$ de chacun. Qui a la meilleure performance relative ?
2. Quelle proportion de sa classe chacun dépasse-t-il ?
3. En IA, on **standardise** souvent chaque variable d'entrée avant l'entraînement (`StandardScaler` de scikit-learn) : chaque colonne devient $\dfrac{x - \bar{x}}{s}$. Pourquoi est-ce utile, d'après ce que vous avez vu en semaine 8 ?

### Correction

1. Awa : $z = \dfrac{14 - 11}{2} = 1{,}5$. Moussa : $z = \dfrac{16 - 14}{3} \approx 0{,}67$. Awa a la meilleure performance relative, malgré une note plus basse.
2. $\Phi(1{,}5) \approx 0{,}93$ : Awa dépasse environ 93 % de sa classe. $\Phi(0{,}67) \approx 0{,}75$ : Moussa en dépasse environ 75 %.
3. Après standardisation, toutes les variables ont la même échelle. La hessienne de l'erreur est mieux conditionnée, la vallée moins étroite, et la descente de gradient converge beaucoup plus vite (semaine 8, cours 4).
