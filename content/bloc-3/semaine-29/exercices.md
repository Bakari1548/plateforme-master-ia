## Exercice 1 — Série mélangée : la bonne validation

Pour chaque situation, dites comment découper les données entre entraînement, validation et test, et pourquoi.

1. Prévoir les ventes de pain d'une boulangerie de Thiès, jour par jour, à partir de trois ans d'historique.
2. Classer des phrases de cours par bloc, alors que chaque semaine du parcours contient des dizaines de phrases semblables.
3. Prévoir le prix du riz sur 20 marchés du Sénégal, avec un modèle commun à tous les marchés.

### Correction

1. Chronologiquement : entraînement sur le début, validation en avançant (`TimeSeriesSplit`), test sur les derniers mois. Les jours voisins se ressemblent ; mélanger ferait prédire le passé avec le futur.
2. Par groupes : des semaines entières en validation et en test (`GroupKFold` avec la semaine comme groupe), pour ne pas avoir de quasi-copies des deux côtés.
3. Chronologiquement, avec la même date de coupure pour tous les marchés : les prix des marchés évoluent ensemble (mêmes chocs), donc un marché en test au même moment qu'un autre en entraînement laisserait fuir l'information du futur.

## Exercice 2 — Série mélangée : calculs de prévision

Un prix mensuel vaut, de janvier à juin : 200, 220, 210, 240, 250, 230.

1. Calculez la prévision naïve de mai et juin, et leur erreur absolue moyenne.
2. Un AR(1) estimé donne $\hat{y}_t = 215 + 0{,}8\,(y_{t-1} - 215)$. Calculez ses prévisions pour mai et juin, et leur MAE.
3. Calculez la première différence de la série. Pourquoi l'utilise-t-on dans un ARIMA ?

### Correction

1. Prévisions : 240 (mai), 250 (juin). Erreurs : 10 et 20 ; MAE $= 15$.
2. Mai : $215 + 0{,}8 \times 25 = 235$ ; juin : $215 + 0{,}8 \times 35 = 243$. Erreurs : 15 et 13 ; MAE $= 14$.
3. $20,\ -10,\ 30,\ 10,\ -20$. Les prix ne sont pas stationnaires (le niveau change) ; les variations le sont souvent. Le « I » d'ARIMA (le $d$) indique combien de fois on différencie avant d'ajuster la partie ARMA.

## Exercice 3 — Série mélangée : compter les paramètres

1. Combien de paramètres a `nn.RNN(1, 16)` ? `nn.LSTM(1, 16)` ? `nn.GRU(1, 16)` ? (PyTorch utilise deux vecteurs de biais par porte.)
2. Combien de paramètres a `nn.Embedding(2703, 100)` ?
3. Un modèle de classification de phrases : embedding $2\,703 \times 100$, moyenne des vecteurs, `Linear(100, 4)`. Combien de paramètres au total ? Quelle part est dans l'embedding ?

### Correction

1. RNN : $16 \times 1 + 16 \times 16 + 16 + 16 = 304$. LSTM : 4 fois plus, car 4 blocs (trois portes et le candidat) : $4 \times 304 = 1\,216$. GRU : 3 blocs, $3 \times 304 = 912$.
2. $2\,703 \times 100 = 270\,300$.
3. $270\,300 + 100 \times 4 + 4 = 270\,704$ ; l'embedding représente 99,85 % des paramètres. C'est pourquoi on l'initialise souvent avec des vecteurs pré-entraînés, ou on le gèle quand les données sont rares.

## Exercice 4 — Série mélangée : juger un résultat

Une équipe annonce : « Notre LSTM prévoit le prix du mil avec une MAE de 9 FCFA/kg, deux fois mieux que la prévision naïve. » Leur validation : 80 % des fenêtres de 12 mois, tirées au hasard, pour l'entraînement ; les 20 % restantes pour le test.

1. Pourquoi ce résultat est-il suspect ?
2. Quelles vérifications demandez-vous ?
3. Si, après correction, le LSTM obtient 18,4 contre 18,1 pour la naïve, que concluez-vous ?

### Correction

1. Le découpage aléatoire des fenêtres met dans l'entraînement des fenêtres qui chevauchent celles du test et qui viennent après elles : le modèle a vu le futur. Une MAE moitié de celle de la naïve, sur une série presque aléatoire, est invraisemblable.
2. Un test sur la période la plus récente, des prévisions faites uniquement à partir du passé, des variables d'entrée connues au moment de la prévision, la comparaison à la naïve sur exactement les mêmes mois, et plusieurs graines.
3. Le LSTM ne fait pas mieux que la naïve (l'écart de 0,3 est dans le bruit) : pour cette série, on garde la naïve ou un AR(1), plus simples, plus rapides et plus faciles à expliquer.
