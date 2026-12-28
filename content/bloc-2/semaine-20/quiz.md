Seuil : 70

## Question 1

Type : numérique
Thème : K-means, clustering hiérarchique et DBSCAN
Difficulté : facile
Réponse : 5
Tolérance : 0

Sur la droite, un groupe des K-means contient les points 2, 4 et 9. Où se place son centre après l'étape de mise à jour ?

### Explication

Le centre devient la moyenne des points du groupe : $\tfrac{2 + 4 + 9}{3} = 5$.

## Question 2

Type : vrai ou faux
Thème : K-means, clustering hiérarchique et DBSCAN
Difficulté : moyen
Réponse : faux

Pour choisir le nombre de groupes $K$ des K-means, il suffit de prendre la valeur de $K$ qui donne la plus petite inertie intra-groupe.

### Explication

L'inertie baisse toujours quand $K$ augmente (elle est nulle avec un groupe par point). On cherche plutôt le coude de la courbe d'inertie, ou le maximum de la silhouette moyenne.

## Question 3

Type : choix unique
Thème : K-means, clustering hiérarchique et DBSCAN
Difficulté : moyen

Deux croissants imbriqués, avec quelques points isolés tout autour. Quelle méthode a le plus de chances de retrouver les deux croissants ?

- [ ] Les K-means avec $K = 2$.
- [ ] Le clustering hiérarchique avec le critère de Ward.
- [x] DBSCAN, avec un rayon $\varepsilon$ bien choisi.
- [ ] Les K-means avec $K = 2$ sur les données standardisées.

### Explication

Les K-means et Ward cherchent des groupes ronds et coupent les croissants en travers. DBSCAN définit les groupes par la densité : il suit les formes allongées et classe les points isolés comme du bruit.

## Question 4

Type : numérique
Thème : K-means, clustering hiérarchique et DBSCAN
Difficulté : difficile
Réponse : 0,6
Tolérance : 0,005

Un point est à une distance moyenne $a = 2$ des autres points de son groupe et $b = 5$ des points du groupe voisin le plus proche. Que vaut sa silhouette $s = \dfrac{b - a}{\max(a, b)}$ ?

### Explication

$s = \dfrac{5 - 2}{5} = 0{,}6$ : le point est nettement plus proche de son groupe que du groupe voisin.

## Question 5

Type : choix unique
Thème : Mélanges gaussiens et algorithme EM
Difficulté : facile

Que calcule l'étape E de l'algorithme EM pour un mélange gaussien ?

- [ ] Les nouvelles moyennes et covariances des composantes.
- [x] Pour chaque exemple, la probabilité qu'il vienne de chaque composante (les responsabilités).
- [ ] Le nombre de composantes optimal.
- [ ] Le centre le plus proche de chaque exemple, sans probabilité.

### Explication

L'étape E calcule les responsabilités $r_{ik}$ avec la formule de Bayes, à paramètres fixés. C'est l'étape M qui réestime les poids, les moyennes et les covariances.

## Question 6

Type : numérique
Thème : Mélanges gaussiens et algorithme EM
Difficulté : moyen
Réponse : 0,8
Tolérance : 0,005

En un point $x$, deux composantes de poids $\pi_1 = 0{,}4$ et $\pi_2 = 0{,}6$ ont pour densités $\mathcal{N}_1(x) = 0{,}3$ et $\mathcal{N}_2(x) = 0{,}05$. Que vaut la responsabilité $r_1$ de la première composante ?

### Explication

$r_1 = \dfrac{0{,}4 \times 0{,}3}{0{,}4 \times 0{,}3 + 0{,}6 \times 0{,}05} = \dfrac{0{,}12}{0{,}15} = 0{,}8$.

## Question 7

Type : choix multiples
Thème : Mélanges gaussiens et algorithme EM
Difficulté : moyen

Qu'apporte un mélange gaussien à covariances complètes par rapport aux K-means ?

- [x] Des affectations souples, qui mesurent l'incertitude.
- [x] Des groupes elliptiques, orientés et de tailles différentes.
- [x] Une densité, utilisable pour repérer des anomalies ou générer des exemples.
- [ ] La garantie de trouver le maximum global de la vraisemblance.

### Explication

Comme les K-means, EM converge vers un optimum local qui dépend du départ : on le relance plusieurs fois et l'on garde la plus grande vraisemblance. Les trois autres points sont les vrais avantages du mélange.

## Question 8

Type : vrai ou faux
Thème : Mélanges gaussiens et algorithme EM
Difficulté : moyen
Réponse : vrai

À chaque itération de l'algorithme EM, la log-vraisemblance des données augmente ou reste inchangée.

### Explication

C'est la propriété fondamentale d'EM : l'étape E construit une borne inférieure de la log-vraisemblance qui la touche aux paramètres actuels, l'étape M maximise cette borne. La vraisemblance ne peut donc pas baisser, mais l'algorithme peut s'arrêter à un maximum local.

## Question 9

Type : choix unique
Thème : L’ACP en pratique
Difficulté : facile

Avant une ACP, faut-il standardiser des données décrivant des vins par leur teneur en alcool (en %), en magnésium (en mg/L) et en proline (en mg/L, autour de 1 000) ?

- [x] Oui : sinon, la variable de plus grande variance, la proline, capte presque toute la variance.
- [ ] Non : l'ACP ne dépend pas des unités.
- [ ] Non : la standardisation détruit les corrélations entre variables.
- [ ] Oui, mais seulement si l'on garde toutes les composantes.

### Explication

L'ACP maximise la variance : une variable mesurée avec de grands nombres attire la première composante (sur les vins, la proline en capte 99,8 %). On standardise les variables d'unités différentes ; pas, en général, des variables de même échelle comme des pixels.

## Question 10

Type : numérique
Thème : L’ACP en pratique
Difficulté : moyen
Réponse : 3
Tolérance : 0

Les valeurs propres d'une ACP valent 5 ; 2,5 ; 1,5 ; 0,6 ; 0,4. Combien de composantes faut-il garder pour expliquer au moins 90 % de la variance ?

### Explication

La variance totale vaut 10. Parts cumulées : 50 %, 75 %, 90 %, 96 %, 100 %. Trois composantes atteignent 90 %.

## Question 11

Type : choix unique
Thème : L’ACP en pratique
Difficulté : difficile

Dans un pipeline « standardisation, ACP à 10 composantes, régression logistique » sur les chiffres manuscrits, l'exactitude de validation croisée tombe à 0,88, contre 0,97 sans ACP. Quelle est l'explication la plus probable ?

- [ ] L'ACP a été ajustée sur les données de test.
- [x] L'ACP ne regarde pas les étiquettes : elle a jeté des directions de faible variance pourtant utiles pour distinguer les chiffres.
- [ ] La régression logistique ne fonctionne qu'avec 64 variables.
- [ ] L'ACP a ajouté du bruit aux données.

### Explication

L'ACP garde les directions de grande variance, sans savoir lesquelles servent à prédire. Avec plus de composantes (40), l'exactitude remonte à 0,966. Le bon nombre de composantes se choisit par validation croisée du pipeline complet.

## Question 12

Type : choix unique
Thème : t-SNE et UMAP
Difficulté : facile

Que cherchent à préserver t-SNE et UMAP quand ils construisent une carte en deux dimensions ?

- [ ] Toutes les distances entre les points.
- [ ] La variance totale des données.
- [x] Les voisinages : chaque point doit garder ses voisins proches.
- [ ] Les étiquettes des exemples.

### Explication

Ils renoncent à préserver les grandes distances pour que les voisins proches dans les données restent proches dans la carte. C'est aussi pourquoi les distances entre groupes éloignés n'y sont pas fiables.

## Question 13

Type : vrai ou faux
Thème : t-SNE et UMAP
Difficulté : moyen
Réponse : faux

Sur une carte t-SNE, un groupe deux fois plus étendu qu'un autre correspond à des données deux fois plus dispersées.

### Explication

t-SNE adapte la largeur de ses gaussiennes à la densité locale : il dilate les groupes denses et contracte les groupes diffus. Dans l'exemple du cours, un groupe dix fois plus dispersé que les autres avait la même taille qu'eux sur la carte.

## Question 14

Type : choix multiples
Thème : t-SNE et UMAP
Difficulté : moyen

Quelles pratiques sont recommandées avec t-SNE et UMAP ?

- [x] Essayer plusieurs perplexités (ou nombres de voisins) et plusieurs graines.
- [x] Réduire d'abord à quelques dizaines de composantes avec une ACP quand la dimension est très grande.
- [ ] Conclure que deux groupes éloignés sur la carte n'ont rien en commun.
- [x] Vérifier dans l'espace d'origine tout groupe aperçu sur la carte.

### Explication

Les réglages et la graine changent la carte : on vérifie que les conclusions tiennent. L'ACP préalable accélère et débruite. Les distances entre groupes ne sont pas préservées, et des îlots peuvent apparaître dans du bruit : un groupe vu sur une carte se vérifie dans les données.

## Question 15

Type : numérique
Thème : t-SNE et UMAP
Difficulté : difficile
Réponse : 5
Tolérance : 0,01

Dans une carte t-SNE, la similarité non normalisée de deux points à distance $d$ vaut $(1 + d^2)^{-1}$. Combien de fois la similarité de deux points à distance 1 est-elle plus grande que celle de deux points à distance 3 ?

### Explication

$\dfrac{(1 + 1)^{-1}}{(1 + 9)^{-1}} = \dfrac{10}{2} = 5$. Avec une gaussienne $e^{-d^2}$, le rapport serait $e^{8} \approx 2\,981$ : les queues lourdes de la loi de Student laissent de la place aux points modérément éloignés.
