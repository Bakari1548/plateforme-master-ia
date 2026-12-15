# Examen blanc corrigé

Durée : 180 min

## Mode d'emploi

Ce cours est un **examen blanc** au format d'une épreuve écrite de deep learning en première année de master : 3 heures, 5 problèmes, 20 points. L'examen du bloc sur la plateforme est un questionnaire chronométré ; cet examen blanc, lui, vous entraîne à **dérouler des calculs** (gradients, formes de tenseurs, poids d'attention) et à **justifier des choix** de méthode, ce que demandent les épreuves écrites, les entretiens techniques et la soutenance du mini-projet.

1. Réservez trois heures sans interruption, avec une feuille, un stylo et une calculatrice simple. Pas de cours, pas de Python.
2. Traitez les problèmes dans l'ordre qui vous convient. Justifiez chaque réponse : un résultat sans raisonnement ne rapporte pas de points.
3. Ensuite seulement, ouvrez les corrections, problème par problème, dans les exercices de ce cours. Notez-vous avec le barème, et notez dans votre fiche les points perdus et leur cause.
4. Visez au moins 12 sur 20. En dessous de 10, reprenez les semaines des problèmes les moins réussis avant l'examen du bloc.

Le sujet ci-dessous est le même que celui des exercices ; les corrections détaillées s'y trouvent.

## Problème 1 — Rétropropagation (5 points)

Un petit réseau de régression : entrée $x = (1 ;\ 2)$, couche cachée $z = xW_1$ avec $W_1 = \begin{pmatrix} 1 & -1 \\ 0 & 1 \end{pmatrix}$ (sans biais), activation $h = \mathrm{ReLU}(z)$, sortie $\hat{y} = h \cdot w_2 + b_2$ avec $w_2 = (2 ;\ -1)$ et $b_2 = 0$. Perte : $L = \frac{1}{2}(\hat{y} - y)^2$, avec $y = 3$.

1. (1 pt) Faites la propagation avant : $z$, $h$, $\hat{y}$ et $L$.
2. (2 pts) Calculez $\partial L / \partial \hat{y}$, puis $\partial L / \partial w_2$, $\partial L / \partial b_2$, $\partial L / \partial h$, $\partial L / \partial z$ et $\partial L / \partial W_1$.
3. (1 pt) Faites un pas de descente de gradient de taux $0{,}1$ sur $w_2$ et $b_2$ seulement. La nouvelle prédiction se rapproche-t-elle de $y$ ?
4. (1 pt) On remplace $x$ par $(1 ;\ 0)$. Quel neurone caché est éteint ? Que valent alors les gradients des poids qui y mènent, et quel risque cela représente-t-il si cela arrive pour tous les exemples ?

## Problème 2 — Construire et entraîner un réseau (4 points)

1. (1 pt) Un perceptron multicouche $784 \to 256 \to 128 \to 10$ (couches denses avec biais). Combien a-t-il de paramètres ?
2. (1 pt) Avec l'initialisation de He, quel écart-type donne-t-on aux poids de la deuxième couche (256 entrées, ReLU) ? Pourquoi ne pas tout initialiser à 0 ?
3. (1 pt) Pendant l'entraînement, la perte d'entraînement descend jusqu'à 0,05 ; la perte de validation descend jusqu'à l'époque 8, puis remonte. Diagnostic, et trois remèdes vus dans le bloc.
4. (1 pt) Un dropout de probabilité $p = 0{,}5$ est placé après la première couche cachée. Que fait-il en mode `train()` ? en mode `eval()` ? Que se passe-t-il si l'on oublie `model.eval()` avant de mesurer la validation ?

## Problème 3 — Convolution et transfert (4 points)

Une image couleur de $3 \times 32 \times 32$ passe dans : une convolution de 16 filtres $3 \times 3$ (remplissage 1, pas 1), ReLU, max pooling $2 \times 2$ ; une convolution de 32 filtres $3 \times 3$ (remplissage 1), ReLU, max pooling $2 \times 2$ ; un aplatissement ; une couche dense vers 10 classes.

1. (1,5 pt) Donnez la forme du tenseur après chaque étape, et le nombre de paramètres de chaque couche. Où sont la plupart des paramètres ?
2. (1 pt) Pourquoi une convolution a-t-elle beaucoup moins de paramètres qu'une couche dense sur la même image ? Citez deux propriétés qui en découlent.
3. (1,5 pt) Vous avez 300 photos de feuilles de manioc en 5 classes et un ResNet-18 pré-entraîné sur ImageNet. Décrivez votre démarche (méthodes, ordre, réglages clés) et la référence à laquelle vous comparerez.

## Problème 4 — Séquences et attention (4 points)

1. (1 pt) Un prix mensuel vaut 200, 210, 205, 225, 230. Calculez la MAE de la prévision naïve sur les quatre derniers mois. Pourquoi faut-il comparer tout modèle de prévision à cette référence ?
2. (1,5 pt) Une requête donne, avec trois clés, les scores (déjà divisés par $\sqrt{d}$) $s = (2 ;\ 0 ;\ 0)$. Les valeurs sont $v = (10 ;\ 0 ;\ 5)$. Calculez les poids d'attention et la sortie.
3. (0,5 pt) Pour une séquence de 3 positions avec masque causal, quels poids sont forcés à 0 ?
4. (1 pt) Un modèle passe d'un contexte de 4 096 à 8 192 tokens. Par combien est multiplié le nombre de scores d'attention ? Pourquoi un Transformer sans encodage positionnel ne peut-il pas distinguer « le chien mord l'homme » de « l'homme mord le chien » ?

## Problème 5 — Le mini-projet (3 points)

1. (1 pt) Dans WolBanking77, les 77 intentions ont entre 3 et 21 phrases de test. Pourquoi rapporter le F1 macro plutôt que l'exactitude seule ? Que vaudrait l'exactitude d'un modèle qui répond toujours l'intention la plus fréquente ?
2. (1 pt) Un classifieur entraîné sur le découpage « 5K » retrouve l'intention de 87,4 % des phrases anglaises du test 5K, mais seulement de 51,8 % des phrases présentes uniquement dans le découpage « full ». Quelles hypothèses envisagez-vous ? Comment les départager ?
3. (1 pt) Deux modèles sont comparés sur 5 graines ; différences de F1 macro (en points) : $0{,}8$ ; $-0{,}3$ ; $1{,}1$ ; $0{,}4$ ; $0{,}5$. Calculez la moyenne, l'écart-type et la statistique $t$. Peut-on conclure au seuil de 5 % (valeur critique 2,78 pour 4 degrés de liberté) ?
