## Exercice 1 — Un mot jamais vu (guidé)

Un filtre anti-spam estime, pour chaque mot, la probabilité qu'il apparaisse dans un e-mail normal. Sur 50 e-mails normaux d'entraînement, le mot « dividende » n'apparaît jamais.

1. Quelle est l'estimation du maximum de vraisemblance de cette probabilité ?
2. Quelle est l'estimation MAP avec l'a priori $p(1 - p)$ du cours ?
3. Pourquoi la première est-elle dangereuse pour un classifieur bayésien naïf, qui multiplie les probabilités des mots ?

### Correction

1. $\dfrac{0}{50} = 0$.
2. $\dfrac{0 + 1}{50 + 2} = \dfrac{1}{52} \approx 0{,}019$.
3. Avec une probabilité nulle, le produit des probabilités de la classe « normal » vaut 0 dès que le mot apparaît : un seul mot jamais vu suffit à classer l'e-mail comme spam, quels que soient tous les autres mots. Le lissage garde une petite probabilité pour les mots rares.

## Exercice 2 — D'où vient λ ? (à compléter)

On ajuste une régression avec un bruit normal d'écart-type $\sigma = 10$, et un a priori normal $\mathcal{N}(0, \tau^2)$ sur chaque coefficient, avec $\tau = 2$.

1. Complétez : le MAP minimise $\sum_i (y_i - \hat{y}_i)^2 + \lambda\|w\|^2$ avec $\lambda = \dfrac{\ldots}{\ldots} = \ldots$
2. Que devient $\lambda$ si l'on croit les coefficients encore plus petits ($\tau = 1$) ? Et si le bruit est plus faible ($\sigma = 5$, avec $\tau = 2$) ?
3. Avec deux fois plus de données, $\lambda$ change-t-il ? Le poids relatif de la pénalité change-t-il ?

### Correction

1. $\lambda = \dfrac{\sigma^2}{\tau^2} = \dfrac{100}{4} = 25$.
2. Avec $\tau = 1$ : $\lambda = 100$, on régularise plus. Avec $\sigma = 5$ : $\lambda = \dfrac{25}{4} = 6{,}25$, on régularise moins, car des données moins bruitées méritent plus de confiance.
3. $\lambda$ ne change pas, mais la somme des carrés des erreurs compte deux fois plus de termes : elle pèse deux fois plus lourd face à la pénalité. Avec beaucoup de données, la vraisemblance domine et le MAP se rapproche du maximum de vraisemblance.

## Exercice 3 — Dompter un polynôme de degré 9 (libre)

On tire 10 points $x$ au hasard entre 0 et 1, avec $y = \sin(2\pi x) + $ un bruit normal d'écart-type $0{,}2$ (graine 0). On ajuste un polynôme de degré 9 (`PolynomialFeatures(9, include_bias=False)` puis une régression).

1. Ajustez-le par moindres carrés. Calculez l'erreur sur les 10 points d'entraînement, l'erreur sur 200 points de test (la vraie courbe $\sin(2\pi x)$, sans bruit) et le plus grand coefficient en valeur absolue.
2. Recommencez avec `Ridge(alpha=1e-3)`, puis `Ridge(alpha=1)`.
3. Interprétez avec le compromis biais-variance du cours 1.

### Correction

1. Moindres carrés : erreur d'entraînement presque nulle ($0{,}0006$), erreur de test $0{,}19$, et des coefficients énormes (jusqu'à environ 17 000) : le polynôme passe par tous les points en oscillant violemment entre eux.
2. Avec $\alpha = 10^{-3}$ : erreur d'entraînement $0{,}011$, erreur de test $0{,}14$, coefficients inférieurs à 7. Avec $\alpha = 1$ : erreur d'entraînement $0{,}16$ et erreur de test $0{,}44$ ; le polynôme est devenu trop raide pour suivre la sinusoïde.
3. Sans régularisation, la variance est énorme : on apprend le bruit (sur-apprentissage). Une petite pénalité réduit la variance au prix d'un petit biais, et l'erreur de test baisse. Une pénalité trop forte crée un biais important (sous-apprentissage). Le bon $\lambda$ se choisit sur des données de validation, comme on le fera au bloc 2.
