## Exercice 1 — Problème 1 : rétropropagation (5 points)

Un petit réseau de régression : entrée $x = (1 ;\ 2)$, couche cachée $z = xW_1$ avec $W_1 = \begin{pmatrix} 1 & -1 \\ 0 & 1 \end{pmatrix}$ (sans biais), activation $h = \mathrm{ReLU}(z)$, sortie $\hat{y} = h \cdot w_2 + b_2$ avec $w_2 = (2 ;\ -1)$ et $b_2 = 0$. Perte : $L = \frac{1}{2}(\hat{y} - y)^2$, avec $y = 3$.

1. (1 pt) Faites la propagation avant : $z$, $h$, $\hat{y}$ et $L$.
2. (2 pts) Calculez $\partial L / \partial \hat{y}$, puis $\partial L / \partial w_2$, $\partial L / \partial b_2$, $\partial L / \partial h$, $\partial L / \partial z$ et $\partial L / \partial W_1$.
3. (1 pt) Faites un pas de descente de gradient de taux $0{,}1$ sur $w_2$ et $b_2$ seulement. La nouvelle prédiction se rapproche-t-elle de $y$ ?
4. (1 pt) On remplace $x$ par $(1 ;\ 0)$. Quel neurone caché est éteint ? Que valent alors les gradients des poids qui y mènent, et quel risque cela représente-t-il si cela arrive pour tous les exemples ?

### Correction

1. $z = xW_1 = (1 \times 1 + 2 \times 0 ;\ 1 \times (-1) + 2 \times 1) = (1 ;\ 1)$ ; $h = (1 ;\ 1)$ ; $\hat{y} = 2 - 1 = 1$ ; $L = \frac{1}{2}(1 - 3)^2 = 2$.
2. $\partial L / \partial \hat{y} = \hat{y} - y = -2$. $\partial L / \partial w_2 = h \times (-2) = (-2 ;\ -2)$ ; $\partial L / \partial b_2 = -2$. $\partial L / \partial h = -2 \times w_2 = (-4 ;\ 2)$. $\partial L / \partial z = (-4 ;\ 2) \odot (1 ;\ 1) = (-4 ;\ 2)$ (les deux neurones sont actifs). $\partial L / \partial W_1 = x^\top (\partial L / \partial z) = \begin{pmatrix} -4 & 2 \\ -8 & 4 \end{pmatrix}$. Barème : 0,5 pt pour les gradients de sortie, 0,5 pt pour $\partial L / \partial h$, 0,5 pt pour la ReLU, 0,5 pt pour $W_1$ (forme $2 \times 2$ correcte).
3. $w_2 \leftarrow (2 ;\ -1) - 0{,}1 \times (-2 ;\ -2) = (2{,}2 ;\ -0{,}8)$ ; $b_2 \leftarrow 0{,}2$. Nouvelle prédiction : $2{,}2 - 0{,}8 + 0{,}2 = 1{,}6$, plus proche de 3 (la perte passe de 2 à $0{,}98$).
4. $z = (1 ;\ -1)$ : le second neurone est éteint ($h_2 = 0$). La dérivée de ReLU y vaut 0 : la colonne de $W_1$ qui y mène reçoit un gradient nul, et $\partial L / \partial w_{2,2} = h_2 \times (\dots) = 0$. Si cela arrive pour tous les exemples, le neurone est « mort » : il n'apprendra plus jamais (remèdes : initialisation, taux plus petit, Leaky ReLU).

## Exercice 2 — Problème 2 : construire et entraîner un réseau (4 points)

1. (1 pt) Un perceptron multicouche $784 \to 256 \to 128 \to 10$ (couches denses avec biais). Combien a-t-il de paramètres ?
2. (1 pt) Avec l'initialisation de He, quel écart-type donne-t-on aux poids de la deuxième couche (256 entrées, ReLU) ? Pourquoi ne pas tout initialiser à 0 ?
3. (1 pt) Pendant l'entraînement, la perte d'entraînement descend jusqu'à 0,05 ; la perte de validation descend jusqu'à l'époque 8, puis remonte. Diagnostic, et trois remèdes vus dans le bloc.
4. (1 pt) Un dropout de probabilité $p = 0{,}5$ est placé après la première couche cachée. Que fait-il en mode `train()` ? en mode `eval()` ? Que se passe-t-il si l'on oublie `model.eval()` avant de mesurer la validation ?

### Correction

1. $784 \times 256 + 256 = 200\,960$ ; $256 \times 128 + 128 = 32\,896$ ; $128 \times 10 + 10 = 1\,290$ ; total $235\,146$.
2. $\sqrt{2/256} \approx 0{,}088$. Tout à 0 : tous les neurones d'une couche calculent la même chose et reçoivent le même gradient ; ils restent identiques (symétrie jamais brisée), et avec ReLU les gradients sont même nuls.
3. Surapprentissage à partir de l'époque 8 : le réseau mémorise l'entraînement. Remèdes : arrêt précoce (garder les poids de l'époque 8), dropout, weight decay, augmentation de données, plus de données, réseau plus petit (trois suffisent).
4. En `train()`, chaque neurone est mis à 0 avec probabilité 0,5 et les autres sont multipliés par 2, pour garder la même moyenne. En `eval()`, le dropout ne fait rien. Sans `model.eval()`, la validation est mesurée avec des neurones éteints au hasard : elle est bruitée et en général moins bonne qu'en réalité (même effet faussé pour la normalisation par lots).

## Exercice 3 — Problème 3 : convolution et transfert (4 points)

Une image couleur de $3 \times 32 \times 32$ passe dans : une convolution de 16 filtres $3 \times 3$ (remplissage 1, pas 1), ReLU, max pooling $2 \times 2$ ; une convolution de 32 filtres $3 \times 3$ (remplissage 1), ReLU, max pooling $2 \times 2$ ; un aplatissement ; une couche dense vers 10 classes.

1. (1,5 pt) Donnez la forme du tenseur après chaque étape, et le nombre de paramètres de chaque couche. Où sont la plupart des paramètres ?
2. (1 pt) Pourquoi une convolution a-t-elle beaucoup moins de paramètres qu'une couche dense sur la même image ? Citez deux propriétés qui en découlent.
3. (1,5 pt) Vous avez 300 photos de feuilles de manioc en 5 classes et un ResNet-18 pré-entraîné sur ImageNet. Décrivez votre démarche (méthodes, ordre, réglages clés) et la référence à laquelle vous comparerez.

### Correction

1. Convolution 1 : $16 \times 32 \times 32$, $16 \times 3 \times 9 + 16 = 448$ paramètres ; pooling : $16 \times 16 \times 16$. Convolution 2 : $32 \times 16 \times 16$, $32 \times 16 \times 9 + 32 = 4\,640$ ; pooling : $32 \times 8 \times 8$ ; aplatissement : $2\,048$ ; dense : $2\,048 \times 10 + 10 = 20\,490$. Total $25\,578$, dont 80 % dans la couche dense.
2. Un filtre de $3 \times 3$ est **partagé** par toutes les positions de l'image et ne regarde qu'un **voisinage local** ; une couche dense relie chaque pixel à chaque neurone. Conséquences : un motif est détecté où qu'il soit (équivariance par translation), et le modèle a besoin de beaucoup moins de données pour apprendre.
3. Prétraitement d'ImageNet (taille, normalisation) ; découpage entraînement, validation et test, par plante ou par champ si possible ; augmentation de données. Référence : un petit CNN entraîné de zéro. Puis extraction de caractéristiques (corps gelé, nouvelle tête à 5 sorties, ou régression logistique) ; puis fine-tuning avec un petit taux pour le corps ($10^{-4}$) et un taux plus grand pour la tête ($10^{-3}$), arrêt précoce. Avec 300 images, on s'attend à ce que l'extraction soit déjà très bonne ; comparer sur plusieurs graines avant de conclure.

## Exercice 4 — Problème 4 : séquences et attention (4 points)

1. (1 pt) Un prix mensuel vaut 200, 210, 205, 225, 230. Calculez la MAE de la prévision naïve sur les quatre derniers mois. Pourquoi faut-il comparer tout modèle de prévision à cette référence ?
2. (1,5 pt) Une requête donne, avec trois clés, les scores (déjà divisés par $\sqrt{d}$) $s = (2 ;\ 0 ;\ 0)$. Les valeurs sont $v = (10 ;\ 0 ;\ 5)$. Calculez les poids d'attention et la sortie.
3. (0,5 pt) Pour une séquence de 3 positions avec masque causal, quels poids sont forcés à 0 ?
4. (1 pt) Un modèle passe d'un contexte de 4 096 à 8 192 tokens. Par combien est multiplié le nombre de scores d'attention ? Pourquoi un Transformer sans encodage positionnel ne peut-il pas distinguer « le chien mord l'homme » de « l'homme mord le chien » ?

### Correction

1. Erreurs : 10, 5, 20, 5 ; MAE $= 10$. La naïve ne coûte rien et est souvent très difficile à battre sur une série persistante (sur le mil, ARIMA et LSTM ne la battaient pas) : un modèle qui ne fait pas mieux n'apporte rien.
2. $\alpha_1 = e^2/(e^2 + 2) \approx 0{,}787$, $\alpha_2 = \alpha_3 \approx 0{,}107$. Sortie : $0{,}787 \times 10 + 0{,}107 \times 0 + 0{,}107 \times 5 \approx 8{,}40$.
3. Les poids au-dessus de la diagonale : la position 1 ne regarde pas 2 ni 3, la position 2 ne regarde pas 3. Trois poids sur neuf sont nuls.
4. Par 4 ($T^2$). Sans encodage positionnel, la self-attention est équivariante par permutation : les deux phrases ont les mêmes mots, donc les mêmes représentations à l'ordre près, et un résumé (moyenne, ou le vecteur d'un même mot) est identique.

## Exercice 5 — Problème 5 : le mini-projet (3 points)

1. (1 pt) Dans WolBanking77, les 77 intentions ont entre 3 et 21 phrases de test. Pourquoi rapporter le F1 macro plutôt que l'exactitude seule ? Que vaudrait l'exactitude d'un modèle qui répond toujours l'intention la plus fréquente ?
2. (1 pt) Un classifieur entraîné sur le découpage « 5K » retrouve l'intention de 87,4 % des phrases anglaises du test 5K, mais seulement de 51,8 % des phrases présentes uniquement dans le découpage « full ». Quelles hypothèses envisagez-vous ? Comment les départager ?
3. (1 pt) Deux modèles sont comparés sur 5 graines ; différences de F1 macro (en points) : $0{,}8$ ; $-0{,}3$ ; $1{,}1$ ; $0{,}4$ ; $0{,}5$. Calculez la moyenne, l'écart-type et la statistique $t$. Peut-on conclure au seuil de 5 % (valeur critique 2,78 pour 4 degrés de liberté) ?

### Correction

1. Avec des classes de tailles inégales, l'exactitude est dominée par les grandes intentions ; le F1 macro donne le même poids à chacune, y compris les rares, qu'un client peut pourtant formuler. Toujours répondre l'intention la plus fréquente donne environ 2 % d'exactitude (21 phrases sur 1 000) : ici, le piège n'est pas la majorité mais les petites classes mal servies.
2. Soit ces phrases sont plus difficiles (formulations nouvelles), soit leurs étiquettes sont fausses. Pour départager : lire les désaccords (des phrases comme « Where in the app do I go to verify my identity? » étiquetées « failed transfer » montrent des étiquettes fausses), vérifier les phrases communes aux deux découpages (étiquettes identiques), chercher un décalage de lignes, et comparer si possible aux étiquettes du jeu d'origine (Banking77). Conclusion du TP : environ 1 950 étiquettes fausses dans « full » ; on travaille sur « 5K ».
3. Moyenne $0{,}50$ ; écart-type $\approx 0{,}52$ ; $t = 0{,}50 / (0{,}52/\sqrt{5}) \approx 2{,}13 < 2{,}78$. On ne peut pas conclure au seuil de 5 % : il faudrait plus de graines, et l'écart (un demi-point) est de toute façon faible devant la variabilité.
