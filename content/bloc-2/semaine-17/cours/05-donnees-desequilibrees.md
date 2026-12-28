# Les données déséquilibrées

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Un modèle qui prédit toujours « négatif » sur des données à 2 % de positifs : quelle est son exactitude (cours 3) ?
2. Que fait l'option `stratify=y` de `train_test_split` (semaine 15) ?
3. Pourquoi la courbe précision-rappel convient-elle mieux que la courbe ROC quand les positifs sont rares (cours 4) ?

## Objectifs du cours

- Reconnaître un problème **déséquilibré** et les pièges qu'il tend.
- Choisir des **métriques** adaptées : rappel, précision, F1, exactitude équilibrée, précision moyenne.
- Connaître les trois remèdes : **pondérer les classes**, **rééchantillonner**, **déplacer le seuil**.
- Éviter la **fuite** propre au rééchantillonnage.

## Pourquoi c'est utile en IA

Les problèmes les plus utiles sont souvent les plus déséquilibrés : fraudes bancaires (moins de 1 % des transactions), pannes de machines, maladies rares, spams dans certaines boîtes, clics sur une publicité. Le cas intéressant est justement le cas rare. Un modèle entraîné naïvement apprend alors que « tout est normal » est la réponse la plus sûre, et il affiche une exactitude superbe tout en étant inutile. Savoir détecter et corriger ce travers fait partie du métier de base.

## Le piège

On simule un problème de détection de fraude : 20 000 transactions, 10 variables, dont **443 fraudes** (2,2 %). On découpe 25 % en test, avec stratification : le test contient 111 fraudes sur 5 000 transactions.

| Modèle                                  | VN    | FP  | FN  | VP  | Exactitude | Rappel | Précision |
| --------------------------------------- | ----- | --- | --- | --- | ---------- | ------ | --------- |
| Toujours « normal » (`DummyClassifier`) | 4 889 | 0   | 111 | 0   | 0,978      | 0      | —         |
| Régression logistique                   | 4 868 | 21  | 60  | 51  | 0,984      | 0,459  | 0,708     |

La régression logistique ne fait guère mieux que le modèle idiot en exactitude (98,4 % contre 97,8 %), et elle laisse passer **60 fraudes sur 111**. Pendant l'entraînement, les fraudes ne pèsent que 2 % de la perte : se tromper sur elles coûte peu, alors le modèle les sacrifie.

Avec des classes déséquilibrées, l'exactitude n'est donc pas la bonne métrique. On regarde plutôt :

- le **rappel** et la **précision** de la classe rare, et leur **F1** ;
- l'**exactitude équilibrée** (`balanced_accuracy_score`), la moyenne des rappels de chaque classe : elle vaut 0,5 pour le modèle idiot, 0,728 pour la régression logistique ;
- la **précision moyenne** (aire sous la courbe précision-rappel), plutôt que l'AUC ROC. Ici, l'AUC ROC vaut 0,950, ce qui paraît excellent ; la précision moyenne vaut 0,567, ce qui montre qu'il reste du travail. Le modèle au hasard aurait une précision moyenne de 0,022, la proportion de fraudes.

> **À vous (1).** Calculez l'exactitude équilibrée de la régression logistique à partir du tableau : la moyenne du rappel des fraudes et du rappel des transactions normales.

## Stratifier, toujours

Avec 2 % de positifs, le hasard du découpage peut beaucoup changer le nombre de positifs dans chaque morceau. Sur l'entraînement (332 fraudes), une validation croisée en 5 plis **sans** stratification donne des plis de 75, 64, 64, 67 et 62 fraudes ; avec `StratifiedKFold`, des plis de 66, 66, 66, 67 et 67. Sur des jeux plus petits, un pli peut même ne contenir aucun positif, et le rappel n'y est plus défini. On stratifie donc le découpage (`stratify=y`) et la validation croisée (`StratifiedKFold`, ce que scikit-learn fait d'ailleurs par défaut pour un classifieur quand on écrit `cv=5`).

## Remède 1 : pondérer les classes

L'idée : faire compter davantage les erreurs sur la classe rare dans la perte. Avec `class_weight="balanced"`, chaque exemple reçoit un poids inversement proportionnel à la fréquence de sa classe :

$$w_k = \frac{n}{K \times n_k}$$

où $n$ est le nombre d'exemples, $K$ le nombre de classes et $n_k$ le nombre d'exemples de la classe $k$. Ici, une fraude pèse environ 22,6 et une transaction normale environ 0,51 : les deux classes pèsent autant au total.

| Modèle              | VN    | FP  | FN  | VP  | Rappel | Précision | F1    |
| ------------------- | ----- | --- | --- | --- | ------ | --------- | ----- |
| Logistique          | 4 868 | 21  | 60  | 51  | 0,459  | 0,708     | 0,557 |
| Logistique pondérée | 4 546 | 343 | 11  | 100 | 0,901  | 0,226     | 0,361 |

Le rappel passe de 46 % à 90 % : seules 11 fraudes passent encore. En échange, il y a 343 fausses alertes au lieu de 21. La pondération ne crée pas d'information : elle déplace le compromis vers la classe rare. L'AUC ROC (0,950) et la précision moyenne (0,542) changent à peine, car le **classement** des transactions est presque le même. La pondération agit surtout comme un déplacement du seuil.

> **À vous (2).** Avec $n = 15\,000$ exemples d'entraînement, dont 332 fraudes, vérifiez les poids 22,6 et 0,51.

## Remède 2 : rééchantillonner

Au lieu de pondérer, on peut modifier l'entraînement lui-même :

- **suréchantillonner** la classe rare : dupliquer des fraudes tirées au hasard jusqu'à équilibrer les classes ;
- **sous-échantillonner** la classe majoritaire : ne garder qu'une partie des transactions normales (on perd de l'information, mais l'entraînement est plus rapide) ;
- **SMOTE** : créer des fraudes **synthétiques** en interpolant entre une fraude et l'une de ses voisines. La bibliothèque `imbalanced-learn` le propose.

Sur notre exemple, suréchantillonner les fraudes jusqu'à 50 % donne presque exactement le même résultat que la pondération (100 fraudes détectées, 344 fausses alertes) : pour un modèle linéaire, dupliquer un exemple 44 fois ou lui donner un poids 44 fois plus fort revient au même.

**La fuite à éviter.** On ne rééchantillonne **que l'entraînement**, après le découpage. Si l'on duplique les fraudes **avant** de découper, des copies de la même fraude se retrouvent à la fois dans l'entraînement et dans le test : le modèle les reconnaît par cœur. Avec une forêt aléatoire (semaine 19), le rappel mesuré monte alors à **100 %** ; correctement mesuré, il vaut 82,9 %. En validation croisée, il faut même rééchantillonner à l'intérieur de chaque pli : c'est ce que font les pipelines d'`imbalanced-learn`.

## Remède 3 : déplacer le seuil

Le plus simple est souvent de garder le modèle tel quel et d'abaisser le seuil de décision (cours 4). Avec `TunedThresholdClassifierCV` et le F1 comme objectif, le seuil retenu pour la régression logistique est 0,212 :

| Modèle                  | VN    | FP  | FN  | VP  | Rappel | Précision | F1    |
| ----------------------- | ----- | --- | --- | --- | ------ | --------- | ----- |
| Logistique, seuil 0,5   | 4 868 | 21  | 60  | 51  | 0,459  | 0,708     | 0,557 |
| Logistique, seuil 0,212 | 4 827 | 62  | 24  | 87  | 0,784  | 0,584     | 0,669 |

Le F1 passe de 0,557 à 0,669, sans changer l'entraînement. Le seuil, comme la pondération, se choisit selon le coût des erreurs.

![Diagramme en barres horizontales : pour quatre modèles, le rappel des fraudes en orange et la précision en bleu. Toujours « normal » : 0 et 0. Logistique au seuil 0,5 : rappel 0,46, précision 0,71. Seuil abaissé à 0,212 : rappel 0,78, précision 0,58. Classes pondérées : rappel 0,90, précision 0,23.](images/desequilibre.svg 'Chaque remède échange de la précision contre du rappel : abaisser le seuil ou pondérer les classes fait détecter plus de fraudes, au prix de fausses alertes.')

## Une démarche

1. Mesurer le déséquilibre (`y.value_counts(normalize=True)`) et stratifier tous les découpages.
2. Comparer au modèle idiot (`DummyClassifier`) et oublier l'exactitude.
3. Évaluer le classement avec la précision moyenne, puis la décision avec la précision, le rappel et le F1 de la classe rare.
4. Choisir un remède : seuil, pondération ou rééchantillonnage, sans fuite.
5. Si les résultats restent faibles, le problème n'est souvent pas le déséquilibre mais le manque d'information : il faut de meilleures variables ou plus d'exemples rares.

## En Python

```python
from sklearn.datasets import make_classification
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, balanced_accuracy_score, confusion_matrix
from sklearn.model_selection import TunedThresholdClassifierCV, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = make_classification(n_samples=20000, n_features=10, n_informative=4, weights=[0.98],
                           flip_y=0.005, class_sep=2.0, random_state=1)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)

modeles = {
    "idiot": DummyClassifier(),
    "logistique": make_pipeline(StandardScaler(), LogisticRegression()),
    "pondérée": make_pipeline(StandardScaler(), LogisticRegression(class_weight="balanced")),
    "seuil réglé": TunedThresholdClassifierCV(make_pipeline(StandardScaler(), LogisticRegression()), scoring="f1", cv=5),
}
for nom, modele in modeles.items():
    modele.fit(X_tr, y_tr)
    pred = modele.predict(X_te)
    pm = round(average_precision_score(y_te, modele.predict_proba(X_te)[:, 1]), 3)
    print(nom, confusion_matrix(y_te, pred).ravel(), round(balanced_accuracy_score(y_te, pred), 3), pm)
```

## À retenir

- Avec des classes déséquilibrées, l'exactitude trompe : comparez toujours au modèle idiot.
- Mesurez la classe rare : rappel, précision, F1, exactitude équilibrée et précision moyenne.
- Stratifiez le découpage et la validation croisée.
- Trois remèdes : pondérer les classes (`class_weight="balanced"`), rééchantillonner, déplacer le seuil. Tous déplacent le compromis précision-rappel.
- Ne rééchantillonnez que l'entraînement, après le découpage.

## Réponses

**Questions de rappel.**

1. 98 % : il a raison sur tous les négatifs, qui sont 98 % des exemples.
2. Elle conserve la même proportion de chaque classe dans l'entraînement et dans le test.
3. Le taux de fausses alertes est divisé par le très grand nombre de négatifs : il reste petit même avec beaucoup de fausses alertes. La précision, elle, les fait apparaître.

**À vous (1).** Rappel des fraudes : $\dfrac{51}{111} \approx 0{,}459$. Rappel des transactions normales : $\dfrac{4\,868}{4\,889} \approx 0{,}996$. Moyenne : environ 0,728.

**À vous (2).** Fraudes : $\dfrac{15\,000}{2 \times 332} \approx 22{,}6$. Normales : $\dfrac{15\,000}{2 \times 14\,668} \approx 0{,}51$.
