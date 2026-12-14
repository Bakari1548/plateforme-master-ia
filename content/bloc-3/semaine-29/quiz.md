Seuil : 70

## Question 1

Type : choix unique
Thème : Séries temporelles et validation dans le temps
Difficulté : facile

Pourquoi ne faut-il pas utiliser une validation croisée mélangée (`KFold` avec `shuffle=True`) pour évaluer une prévision ?

- [ ] Parce qu'elle est trop lente.
- [x] Parce qu'elle entraîne le modèle sur des dates postérieures à celles qu'il doit prévoir.
- [ ] Parce qu'elle ne fonctionne pas avec pandas.
- [ ] Parce qu'elle utilise trop peu de données.

### Explication

En prévision, on ne connaît jamais le futur. Une validation mélangée en utilise : elle est trop optimiste (15,2 contre 19,8 de MAE au test, dans le cours).

## Question 2

Type : numérique
Thème : Séries temporelles et validation dans le temps
Difficulté : facile
Réponse : 13,3
Tolérance : 0,1

Les prix observés sont 200, 210, 230, 220. On prévoit chacun des trois derniers mois par la prévision naïve (le prix du mois précédent). Quelle est l'erreur absolue moyenne ?

### Explication

Prévisions : 200, 210, 230 ; valeurs : 210, 230, 220. Erreurs : 10, 20, 10. MAE $= 40/3 \approx 13{,}3$.

## Question 3

Type : choix unique
Thème : Séries temporelles et validation dans le temps
Difficulté : moyen

Sur les 36 derniers mois du prix du mil, quelle référence a la plus petite erreur absolue moyenne ?

- [x] La prévision naïve (le dernier prix connu).
- [ ] La naïve saisonnière (le prix du même mois, un an plus tôt).
- [ ] La moyenne de tout le passé.
- [ ] La régression linéaire sur les 12 derniers prix.

### Explication

Naïve 18,1 ; régression 19,8 ; moyenne du passé 35,9 ; naïve saisonnière 67,6. Sur une série très persistante, le dernier prix est une excellente prévision.

## Question 4

Type : vrai ou faux
Thème : Séries temporelles et validation dans le temps
Difficulté : moyen
Réponse : vrai

Avec `TimeSeriesSplit`, chaque pli valide sur un bloc de dates qui suit immédiatement les dates d'entraînement.

### Explication

L'entraînement grandit d'un pli à l'autre, et la validation est toujours dans le futur de l'entraînement.

## Question 5

Type : choix unique
Thème : Modèles autorégressifs et ARIMA
Difficulté : facile

Que signifie le « I » (intégré) d'ARIMA ?

- [ ] Que le modèle intègre des variables extérieures.
- [x] Que l'on modélise la série après l'avoir différenciée $d$ fois.
- [ ] Que les erreurs sont intégrées au carré.
- [ ] Que la série est mensuelle.

### Explication

ARIMA($p$, $d$, $q$) : un ARMA($p$, $q$) sur la série différenciée $d$ fois ; on revient aux niveaux en « intégrant » (en cumulant) les variations.

## Question 6

Type : choix unique
Thème : Modèles autorégressifs et ARIMA
Difficulté : moyen

Le test ADF donne une p-valeur de 0,50 sur les prix et inférieure à 0,001 sur leurs variations. Qu'en conclut-on ?

- [x] Les prix ne sont pas stationnaires, leurs variations le sont : on différencie une fois ($d = 1$).
- [ ] Les prix sont stationnaires ; il ne faut pas différencier.
- [ ] Les deux séries sont stationnaires.
- [ ] Le test ne s'applique pas aux prix.

### Explication

L'hypothèse nulle du test ADF est « la série n'est pas stationnaire » : on ne la rejette pas pour les prix, on la rejette pour les variations.

## Question 7

Type : numérique
Thème : Modèles autorégressifs et ARIMA
Difficulté : moyen
Réponse : 116
Tolérance : 0,5

Un AR(1) s'écrit $\hat{y}_t = 100 + 0{,}8\,(y_{t-1} - 100)$. Le dernier prix vaut 125. Quelle est la prévision à deux mois ?

### Explication

À un mois : $100 + 0{,}8 \times 25 = 120$. À deux mois : $100 + 0{,}8 \times 20 = 116$.

## Question 8

Type : choix multiples
Thème : Modèles autorégressifs et ARIMA
Difficulté : difficile

Sur le prix du mil, en prévision glissante sur 36 mois, que montrent les résultats du cours ?

- [x] L'AR(1) fait à peine mieux que la naïve (17,9 contre 18,1).
- [x] Les modèles plus complexes (ARIMA(1,1,1), SARIMA) ne battent pas la naïve.
- [ ] Le SARIMA saisonnier divise l'erreur par deux.
- [x] Le coefficient de l'AR(1), 0,952, est proche de 1 : la série ressemble à une marche aléatoire.

### Explication

Une série proche d'une marche aléatoire contient peu d'information exploitable au-delà du dernier prix ; les modèles classiques ne font pas de miracle.

## Question 9

Type : vrai ou faux
Thème : Les embeddings de mots
Difficulté : facile
Réponse : vrai

Word2vec apprend les vecteurs des mots en prédisant les mots qui apparaissent autour de chaque mot.

### Explication

C'est l'hypothèse distributionnelle : des mots qui apparaissent dans les mêmes contextes ont des sens proches, et reçoivent des vecteurs proches.

## Question 10

Type : numérique
Thème : Les embeddings de mots
Difficulté : moyen
Réponse : 0
Tolérance : 0,001

Quelle est la similarité cosinus entre les vecteurs $(1 ;\ 2)$ et $(-2 ;\ 1)$ ?

### Explication

Produit scalaire : $1 \times (-2) + 2 \times 1 = 0$ ; les vecteurs sont orthogonaux, la similarité vaut 0.

## Question 11

Type : choix unique
Thème : Les embeddings de mots
Difficulté : moyen

Que contient `nn.Embedding(2703, 100)` ?

- [ ] Un réseau de 2 703 couches de 100 neurones.
- [x] Une table de 2 703 vecteurs de dimension 100, un par mot du vocabulaire.
- [ ] 100 phrases de 2 703 mots.
- [ ] Une matrice de similarité entre 2 703 mots.

### Explication

C'est une table apprise : l'indice d'un mot sélectionne sa ligne. Elle a $2\,703 \times 100 = 270\,300$ paramètres.

## Question 12

Type : choix multiples
Thème : Les embeddings de mots
Difficulté : difficile

Quelles sont des limites des embeddings word2vec du cours ?

- [x] Un mot vu moins de 5 fois n'a pas de vecteur (`min_count=5`).
- [x] Un mot a un seul vecteur, quel que soit son sens dans la phrase.
- [x] Sur un petit corpus, les voisins changent un peu d'une graine à l'autre.
- [ ] Les vecteurs ne peuvent pas être utilisés dans un réseau de neurones.

### Explication

Les embeddings statiques ignorent le contexte et sont bruités sur un petit corpus ; les modèles à sous-mots (fastText) et les Transformers (semaine 30) répondent à ces limites. Ils servent très bien de première couche d'un réseau.

## Question 13

Type : choix unique
Thème : Réseaux récurrents, LSTM et GRU
Difficulté : moyen

Pourquoi un RNN simple a-t-il du mal à apprendre des dépendances lointaines ?

- [ ] Parce qu'il n'a pas assez de paramètres.
- [x] Parce que le gradient qui remonte vers les premiers pas est multiplié à chaque pas et s'évanouit.
- [ ] Parce qu'il lit la séquence à l'envers.
- [ ] Parce qu'il ne peut pas utiliser de GPU.

### Explication

Dans le cours, le rapport entre le gradient du premier pas et celui du dernier vaut $4 \cdot 10^{-6}$ sur 20 pas, et $5 \cdot 10^{-27}$ sur 100 pas.

## Question 14

Type : numérique
Thème : Réseaux récurrents, LSTM et GRU
Difficulté : difficile
Réponse : 1216

Combien de paramètres a `nn.LSTM(1, 16)` dans PyTorch (deux vecteurs de biais par bloc) ?

### Explication

Quatre blocs (porte d'oubli, porte d'entrée, porte de sortie, candidat), chacun avec $16 \times 1 + 16 \times 16 + 16 + 16 = 304$ paramètres : $4 \times 304 = 1\,216$.

## Question 15

Type : choix multiples
Thème : Réseaux récurrents, LSTM et GRU
Difficulté : moyen

Sur le prix du mil, que retient-on de l'expérience LSTM et GRU du cours ?

- [x] Sans arrêt précoce, le LSTM surapprend et fait moins bien que la naïve.
- [x] Avec l'arrêt précoce, le LSTM et le GRU rejoignent la naïve, sans la battre.
- [ ] Le LSTM divise l'erreur de la naïve par deux.
- [x] Pour une série courte et persistante, un modèle simple est le bon choix.

### Explication

LSTM 26,1 sans arrêt précoce ; 18,4 (LSTM) et 18,5 (GRU) avec ; naïve 18,1. Un réseau récurrent devient intéressant avec beaucoup de séries ou des dépendances plus riches.
