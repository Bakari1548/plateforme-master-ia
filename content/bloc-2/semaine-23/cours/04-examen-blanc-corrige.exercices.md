## Exercice 1 — Problème 1 : généralisation et régularisation (5 points)

1. (1 pt) Erreurs quadratiques moyennes d'entraînement et de validation : degré 1 : 12,1 et 12,8 ; degré 3 : 4,2 et 4,9 ; degré 9 : 0,3 et 18,5. Diagnostiquez chaque degré en termes de biais et de variance.
2. (1,5 pt) Avec $x = (-1, 0, 1)$, $y = (-2, 1, 1)$ et $\hat{y} = \beta x$, établissez $\hat{\beta}_\lambda = \dfrac{\sum x_i y_i}{\sum x_i^2 + \lambda}$ et calculez-le pour $\lambda = 0, 1, 4$.
3. (1,5 pt) Pourquoi standardiser avant Ridge ou Lasso ? Ridge ou Lasso quand beaucoup de variables sont inutiles ?
4. (1 pt) Combien de modèles ajuste-t-on pour 6 valeurs de $\lambda$, 5 plis et un réentraînement final ? Où mesurer la performance annoncée ?

### Correction

1. Degré 1 : erreurs élevées et proches l'une de l'autre, **sous-apprentissage** (biais fort, variance faible). Degré 3 : erreurs basses et proches, **bon compromis**. Degré 9 : erreur d'entraînement quasi nulle mais erreur de validation très élevée, **surapprentissage** (biais faible, variance forte) (semaine 15). (1 pt : 0,25 par diagnostic, 0,25 pour le vocabulaire biais-variance.)
2. La dérivée de $J(\beta) = \sum (y_i - \beta x_i)^2 + \lambda\beta^2$ vaut $-2\sum x_i(y_i - \beta x_i) + 2\lambda\beta$. Elle s'annule pour $\beta\left(\sum x_i^2 + \lambda\right) = \sum x_i y_i$, d'où la formule ; $J$ est convexe (dérivée seconde $2\sum x_i^2 + 2\lambda > 0$), c'est donc bien un minimum. Ici $\sum x_i y_i = 2 + 0 + 1 = 3$ et $\sum x_i^2 = 2$ : $\hat{\beta}_0 = 1{,}5$ (moindres carrés), $\hat{\beta}_1 = 1$, $\hat{\beta}_4 = 0{,}5$. Plus $\lambda$ est grand, plus le coefficient est **rétréci** vers 0 : on accepte un peu de biais pour réduire la variance (semaine 16). (0,75 dérivation, 0,5 calculs, 0,25 commentaire.)
3. La pénalité $\lambda\sum\beta_j^2$ (ou $\lambda\sum|\beta_j|$) traite tous les coefficients de la même façon ; or la taille d'un coefficient dépend de l'unité de sa variable (un revenu en francs CFA ou en milliers de francs). Sans standardisation, on pénalise davantage les variables mesurées en petites unités, pour une raison arbitraire. Ridge rétrécit tous les coefficients sans les annuler ; Lasso en met exactement à zéro, ce qui fait une **sélection de variables** : il est préférable quand beaucoup de variables sont inutiles, et produit un modèle plus lisible. (0,75 + 0,75.)
4. $6 \times 5 = 30$ ajustements pour la validation croisée, plus 1 réentraînement : **31 modèles**. La performance annoncée se mesure sur un **jeu de test** mis de côté dès le départ et jamais utilisé pour le réglage ; le score de validation croisée du meilleur $\lambda$ est légèrement optimiste, puisqu'on l'a choisi parce qu'il était le meilleur (semaines 15 et 21). (0,5 + 0,5.)

## Exercice 2 — Problème 2 : classification et évaluation (5 points)

Sur 1 000 patients dont 50 malades : 40 vrais positifs, 10 faux négatifs, 90 faux positifs, 860 vrais négatifs.

1. (1,5 pt) Exactitude, précision, rappel, F1 ; exactitude du modèle « tout le monde sain ».
2. (1,5 pt) $P = \sigma(-2 + 0{,}5\,x_1 + 1{,}5\,x_2)$ pour $x = (2, 1)$ ; classe au seuil 0,5 ; effet de $x_2 + 1$ sur la cote.
3. (1 pt) Un faux négatif coûte 10 fois un faux positif : montrez que le seuil optimal est $1/11$.
4. (1 pt) PR-AUC ou ROC-AUC ? PR-AUC d'un classement au hasard ?

### Correction

1. Exactitude $= (40 + 860)/1\,000 = 0{,}90$. Précision $= 40/(40 + 90) \approx 0{,}308$. Rappel $= 40/50 = 0{,}80$. $F_1 = 2\,\text{VP}/(2\,\text{VP} + \text{FP} + \text{FN}) = 80/180 \approx 0{,}444$. Le modèle « tout le monde sain » a une exactitude de $950/1\,000 = 0{,}95$, **meilleure** que celle du modèle, avec un rappel nul. L'exactitude est inadaptée aux classes déséquilibrées ; le modèle trouve 80 % des malades, au prix de 7 faux positifs sur 10 alertes (semaine 17). (1 pt pour les quatre mesures, 0,5 pour la comparaison et la conclusion.)
2. $z = -2 + 0{,}5 \times 2 + 1{,}5 \times 1 = 0{,}5$, $\sigma(0{,}5) = 1/(1 + e^{-0{,}5}) \approx 0{,}622$ : classe « malade » au seuil 0,5. Le logarithme de la cote est linéaire en $x$ : augmenter $x_2$ de 1 ajoute 1,5 au logarithme de la cote, donc **multiplie la cote** par $e^{1{,}5} \approx 4{,}48$ (semaine 17). (0,5 + 0,25 + 0,75.)
3. Si l'on déclare « malade », le coût attendu est $(1 - p)\,C_{\text{FP}}$ (le patient est sain avec probabilité $1 - p$) ; si l'on déclare « sain », il vaut $p\,C_{\text{FN}} = 10\,p\,C_{\text{FP}}$. On déclare « malade » quand $(1 - p) < 10\,p$, c'est-à-dire $p > 1/11 \approx 0{,}091$. Ce calcul suppose des probabilités **calibrées** : sinon, on choisit le seuil sur un jeu de validation (semaine 17). (0,75 raisonnement, 0,25 remarque.)
4. La ROC-AUC fait intervenir le taux de faux positifs, $\text{FP}/(\text{FP} + \text{VN})$ : avec 950 négatifs, 90 faux positifs ne font qu'un taux de 9,5 %, et la courbe paraît bonne. La PR-AUC regarde la précision, directement sensible au nombre de faux positifs parmi les alertes : elle montre ce que coûtera l'usage. Un classement au hasard a une PR-AUC égale à la proportion de positifs, ici **0,05** (contre 0,5 en ROC-AUC). (0,75 + 0,25.)

## Exercice 3 — Problème 3 : arbres, ensembles et noyaux (4 points)

1. (1,5 pt) Gini du parent (40 positifs, 60 négatifs), des enfants (30/10 et 10/50), moyenne pondérée, gain.
2. (1 pt) Forêt et variance, boosting et biais, rôle du tirage des variables.
3. (1,5 pt) Une application $\varphi$ pour $k(x, x') = (x \cdot x')^2$, vérification sur $x = (1, 2)$, $x' = (3, 1)$, intérêt pour un SVM.

### Correction

1. Gini $= 1 - \sum_k p_k^2$. Parent : $1 - (0{,}4^2 + 0{,}6^2) = 0{,}48$. Gauche (40 exemples, $p = 0{,}75$) : $1 - (0{,}5625 + 0{,}0625) = 0{,}375$. Droit (60 exemples, $p = 1/6$) : $1 - (1/36 + 25/36) = 10/36 \approx 0{,}278$. Moyenne pondérée : $0{,}4 \times 0{,}375 + 0{,}6 \times 0{,}278 \approx 0{,}317$. Gain : $0{,}48 - 0{,}317 \approx 0{,}163$ (semaine 19). (0,25 parent, 0,5 enfants, 0,5 moyenne, 0,25 gain.)
2. Une forêt **moyenne** de nombreux arbres profonds, chacun entraîné sur un échantillon bootstrap : chaque arbre a un biais faible et une variance forte, et la moyenne réduit la variance, d'autant plus que les arbres sont peu corrélés. Le **tirage aléatoire des variables** à chaque coupure sert justement à décorréler les arbres (sans lui, ils commenceraient tous par la même variable forte). Le boosting ajoute **séquentiellement** des arbres peu profonds (biais fort), chacun corrigeant les erreurs des précédents : il réduit le biais, et l'on contrôle la variance par le taux d'apprentissage et l'arrêt précoce (semaine 19). (0,4 forêt, 0,3 tirage, 0,3 boosting.)
3. $(x \cdot x')^2 = (x_1x_1' + x_2x_2')^2 = x_1^2x_1'^2 + 2\,x_1x_2\,x_1'x_2' + x_2^2x_2'^2 = \varphi(x) \cdot \varphi(x')$ avec $\varphi(x) = (x_1^2,\ \sqrt{2}\,x_1x_2,\ x_2^2)$. Vérification : $x \cdot x' = 3 + 2 = 5$, $k = 25$ ; $\varphi(x) = (1,\ 2\sqrt{2},\ 4)$, $\varphi(x') = (9,\ 3\sqrt{2},\ 1)$, produit scalaire $9 + 12 + 4 = 25$ ✓. Un SVM ne fait intervenir les données que par des produits scalaires : remplacer $x \cdot x'$ par $k(x, x')$ revient à travailler dans l'espace de $\varphi$, où une frontière linéaire correspond à une frontière quadratique dans l'espace d'origine, **sans jamais calculer $\varphi$**. C'est essentiel pour des noyaux dont l'espace est de très grande dimension, voire infinie, comme le noyau gaussien (semaine 18). (0,5 $\varphi$, 0,5 vérification, 0,5 intérêt.)

## Exercice 4 — Problème 4 : apprentissage non supervisé (3 points)

1. (1,5 pt) k-moyennes ($k = 2$) sur $1, 2, 3, 8, 9, 10$, centres initiaux $1$ et $4$ : itérations, convergence, inertie.
2. (0,5 pt) Valeurs propres $5, 3, 1, 1$ : part de variance des deux premières composantes.
3. (1 pt) Lecture d'une carte t-SNE ; mélange gaussien ou k-moyennes ?

### Correction

1. Itération 1 : $1$ et $2$ vont au centre $1$ ($|2 - 1| = 1 < |2 - 4| = 2$) ; $3, 8, 9, 10$ vont au centre $4$. Nouveaux centres : $1{,}5$ et $(3 + 8 + 9 + 10)/4 = 7{,}5$. Itération 2 : $3$ passe au premier groupe ($|3 - 1{,}5| = 1{,}5 < 4{,}5$). Groupes $\{1, 2, 3\}$ et $\{8, 9, 10\}$, centres $2$ et $9$. Itération 3 : aucune affectation ne change, l'algorithme a convergé. Inertie : $(1 + 0 + 1) + (1 + 0 + 1) = 4$ (semaine 20). (0,5 par itération correcte, 0,25 convergence, 0,25 inertie.)
2. La variance totale est la somme des valeurs propres, $10$ ; les deux premières composantes en expliquent $(5 + 3)/10 = 80\,\%$ (semaine 20). Remarque : si les variables avaient été standardisées, les valeurs propres auraient pour somme le nombre de variables, 4. (0,5.)
3. On peut conclure que les points de chaque groupe sont proches de leurs voisins dans l'espace d'origine : t-SNE préserve les **voisinages**. On ne peut pas conclure que les deux groupes sont « très différents », ni que le groupe étalé est plus « varié » : les distances entre groupes et la taille des groupes d'une carte t-SNE ne sont pas fiables, et dépendent de la perplexité. On vérifie sur les données d'origine. Un mélange gaussien est préférable quand les groupes sont allongés ou de tailles et de dispersions différentes, ou quand on veut une **probabilité d'appartenance** plutôt qu'une affectation stricte (semaine 20). (0,4 + 0,3 + 0,3.)

## Exercice 5 — Problème 5 : méthodologie d'un projet (3 points)

1. (1 pt) ROC-AUC de 0,80 (aléatoire) ou 0,66 (par école) ?
2. (0,5 pt) La variable « absences au troisième trimestre ».
3. (0,5 pt) Différences appariées $0{,}02 ; -0{,}01 ; 0{,}03 ; 0{,}00 ; 0{,}01$ : moyenne, écart-type, $t$, conclusion.
4. (1 pt) Le coefficient négatif du tutorat.

### Correction

1. On annonce **0,66** : le modèle servira dans des écoles nouvelles, et la validation par école imite cet usage. L'écart vient probablement de ce que le modèle **reconnaît les écoles** (leur identifiant, ou des variables propres à chaque école) : en validation aléatoire, des élèves de la même école sont dans l'entraînement et le test, et le modèle profite de ce qu'il a appris sur l'école (semaine 22). (0,5 choix et justification, 0,5 explication de l'écart.)
2. C'est une **fuite** : l'information n'existe pas au moment de la décision (le début de l'année), et elle est en partie une conséquence du décrochage. Elle gonfle les performances mesurées et rend le modèle inutilisable en pratique. On la retire (semaines 15 et 22). (0,5.)
3. Moyenne $\bar{d} = 0{,}05/5 = 0{,}01$. Écarts à la moyenne : $0{,}01 ; -0{,}02 ; 0{,}02 ; -0{,}01 ; 0$, somme des carrés $0{,}001$, écart-type $s = \sqrt{0{,}001/4} \approx 0{,}0158$. $t = \bar{d}/(s/\sqrt{5}) \approx 0{,}01/0{,}00707 \approx 1{,}41$, bien en dessous du seuil d'environ 2,78 (loi de Student à 4 degrés de liberté, 5 % bilatéral). Les différences changent de signe : on ne peut **pas** dire que A est meilleur ; on choisit le plus simple des deux (semaines 12 et 21). (0,25 calculs, 0,25 conclusion.)
4. Ce coefficient est une **association**, pas un effet. Les élèves qui ont suivi un tutorat ne sont pas comparables aux autres : ils ont peut-être été choisis parce qu'ils étaient motivés, ou parce que leur école était mieux dotée. Ces facteurs de confusion peuvent expliquer tout ou partie du coefficient, voire en inverser le signe (semaine 21, et le jeu synthétique du cours 1 de cette semaine). Pour mesurer l'effet, le mieux est une **expérience** : proposer le tutorat à des élèves tirés au sort parmi les élèves à risque, et comparer le décrochage des deux groupes. À défaut, une étude observationnelle qui ajuste sur les facteurs de confusion mesurés, en sachant qu'elle reste fragile. (0,5 réponse, 0,5 méthode.)
