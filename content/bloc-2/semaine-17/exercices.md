## Exercice 1 — Série mélangée : lire une régression logistique

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et des rappels des semaines 8, 10 et 15.

Un modèle estime la probabilité qu'un client résilie son abonnement : $z = -3 + 0{,}8 \times \text{réclamations} + 1{,}5 \times \text{sans engagement}$, puis $\hat{p} = \sigma(z)$, où « sans engagement » vaut 1 ou 0.

1. Quelle probabilité de résiliation prédit-on pour un client sans engagement qui a fait 2 réclamations ?
2. Interprétez le coefficient 1,5 en termes de cote.
3. Avec le seuil 0,5, à partir de combien de réclamations un client avec engagement est-il prédit « résilie » ?
4. L'équipe commerciale ne peut appeler que 200 clients par mois, parmi 10 000. Faut-il garder le seuil 0,5 ?

### Correction

1. $z = -3 + 1{,}6 + 1{,}5 = 0{,}1$, donc $\hat{p} = \sigma(0{,}1) = \dfrac{1}{1 + e^{-0{,}1}} \approx 0{,}525$.
2. À nombre de réclamations égal, ne pas être engagé multiplie la cote de résiliation par $e^{1{,}5} \approx 4{,}48$.
3. Il faut $z \geq 0$, soit $-3 + 0{,}8 \times r \geq 0$, donc $r \geq 3{,}75$ : à partir de 4 réclamations.
4. Non : la contrainte est un nombre d'appels. On classe les clients par probabilité décroissante et l'on appelle les 200 premiers. Le seuil devient la probabilité du 200ᵉ client ; c'est la qualité du classement (l'AUC, la précision moyenne) qui compte ici.

## Exercice 2 — Série mélangée : la précision et le taux de base

Un test détecte une maladie qui touche 1 % de la population. Il a un rappel de 90 % et un taux de fausses alertes de 5 %.

1. Sur 10 000 personnes testées, construisez la matrice de confusion attendue.
2. Calculez la précision du test. Retrouvez-la avec la formule de Bayes (semaine 10).
3. Que deviendrait la précision dans un service hospitalier où 20 % des patients sont malades ?
4. Quelle courbe permet de voir ce phénomène, la courbe ROC ou la courbe précision-rappel ?

### Correction

1. 100 malades et 9 900 personnes saines. VP = 90, FN = 10, FP = 495, VN = 9 405.
2. Précision $\dfrac{90}{90 + 495} \approx 0{,}154$. Par Bayes : $P(\text{malade} \mid +) = \dfrac{0{,}9 \times 0{,}01}{0{,}9 \times 0{,}01 + 0{,}05 \times 0{,}99} = \dfrac{0{,}009}{0{,}0585} \approx 0{,}154$. Seule une alerte sur six et demie est justifiée.
3. $\dfrac{0{,}9 \times 0{,}2}{0{,}9 \times 0{,}2 + 0{,}05 \times 0{,}8} = \dfrac{0{,}18}{0{,}22} \approx 0{,}818$. Le même test, avec le même rappel et le même taux de fausses alertes, a une précision très différente selon la proportion de malades.
4. La courbe précision-rappel. La courbe ROC n'utilise que le rappel et le taux de fausses alertes, qui ne dépendent pas de la proportion de malades : elle serait identique dans les deux populations.

## Exercice 3 — Série mélangée : un pas de descente de gradient

Pour un exemple $(\vec{x}, y)$, la perte logistique vaut $L = -y \ln \hat{p} - (1 - y) \ln(1 - \hat{p})$, avec $\hat{p} = \sigma(\vec{w} \cdot \vec{x})$.

1. En utilisant $\sigma'(z) = \sigma(z)(1 - \sigma(z))$, montrez que $\dfrac{\partial L}{\partial \vec{w}} = (\hat{p} - y)\,\vec{x}$.
2. On part de $\vec{w} = (0, 0)$, avec l'exemple $\vec{x} = (1, 2)$, $y = 1$, et un pas d'apprentissage de 0,5. Effectuez un pas de descente de gradient (semaine 8).
3. La probabilité prédite pour cet exemple a-t-elle augmenté ?

### Correction

1. $\dfrac{\partial L}{\partial \hat{p}} = -\dfrac{y}{\hat{p}} + \dfrac{1 - y}{1 - \hat{p}} = \dfrac{\hat{p} - y}{\hat{p}(1 - \hat{p})}$ et $\dfrac{\partial \hat{p}}{\partial \vec{w}} = \hat{p}(1 - \hat{p})\,\vec{x}$. Le produit se simplifie en $(\hat{p} - y)\,\vec{x}$.
2. $\hat{p} = \sigma(0) = 0{,}5$, donc le gradient vaut $(0{,}5 - 1)(1, 2) = (-0{,}5 ; -1)$. Nouveau vecteur : $\vec{w} = (0, 0) - 0{,}5 \times (-0{,}5 ; -1) = (0{,}25 ; 0{,}5)$.
3. Oui : $\vec{w} \cdot \vec{x} = 0{,}25 + 1 = 1{,}25$ et $\sigma(1{,}25) \approx 0{,}777$, contre 0,5 avant. Le pas a rapproché la prédiction de la vraie classe.

## Exercice 4 — Série mélangée : quelle métrique, quel remède ?

Pour chaque situation, dites quelle métrique vous suivriez et, s'il y a lieu, quel réglage vous feriez.

1. Un filtre antispam, où un vrai message classé en spam est très gênant.
2. Le dépistage d'une maladie grave, suivi d'un examen de confirmation peu coûteux.
3. Comparer deux modèles de détection de fraude avant de connaître le coût exact des erreurs, avec 0,3 % de fraudes.
4. Reconnaître les 10 chiffres manuscrits, à peu près équilibrés.
5. Un collègue annonce 99,7 % d'exactitude pour son détecteur de fraude du point 3.

### Correction

1. La précision de la classe « spam » : on relève le seuil pour ne filtrer que les messages très probablement indésirables.
2. Le rappel de la classe « malade » : on abaisse le seuil, quitte à multiplier les examens de confirmation.
3. La précision moyenne (aire sous la courbe précision-rappel), qui ne dépend pas du seuil et reste informative quand les positifs sont très rares. L'AUC ROC serait trop flatteuse.
4. L'exactitude convient, complétée par la matrice de confusion pour repérer les chiffres confondus, et le F1 macro.
5. C'est exactement l'exactitude du modèle qui ne détecte aucune fraude : il faut demander la matrice de confusion, le rappel et la précision.
