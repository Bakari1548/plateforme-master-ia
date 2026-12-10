## Exercice 1 — Une loi normale à la main (guidé)

On modélise les valeurs $10, 12, 9, 13$ par une loi normale $\mathcal{N}(\mu, \sigma^2)$.

1. Donnez les estimateurs du maximum de vraisemblance de $\mu$ et de $\sigma^2$, et calculez-les.
2. L'estimateur de $\sigma^2$ est-il sans biais ? Quelle valeur donnerait la variance corrigée ?

### Correction

1. $\hat{\mu} = \bar{x} = \dfrac{44}{4} = 11$. $\hat{\sigma}^2 = \dfrac{1}{n}\sum (x_i - \bar{x})^2 = \dfrac{1 + 1 + 4 + 4}{4} = 2{,}5$.
2. Non : il divise par $n$ et sous-estime $\sigma^2$ en moyenne (cours 1). La variance corrigée vaut $\dfrac{10}{3} \approx 3{,}33$.

## Exercice 2 — La loi exponentielle (à compléter)

Des durées $x_1, \ldots, x_n$ sont modélisées par une loi exponentielle, de densité $f(x; \lambda) = \lambda e^{-\lambda x}$.

1. Complétez : $\ln f(x; \lambda) = \ldots$, donc $\ell(\lambda) = n\ln\lambda - \lambda \ldots$
2. Annulez la dérivée et montrez que $\hat{\lambda} = \dfrac{1}{\bar{x}}$.
3. Calculez $\hat{\lambda}$ pour les durées $1{,}5$ ; $0{,}5$ ; $2$ ; $4$. Quelle est l'estimation de la durée moyenne ?

### Correction

1. $\ln f(x; \lambda) = \ln\lambda - \lambda x$, donc $\ell(\lambda) = n\ln\lambda - \lambda\sum_i x_i$.
2. $\ell'(\lambda) = \dfrac{n}{\lambda} - \sum x_i = 0$ donne $\lambda = \dfrac{n}{\sum x_i} = \dfrac{1}{\bar{x}}$. Et $\ell''(\lambda) = -\dfrac{n}{\lambda^2} < 0$ : c'est un maximum.
3. $\bar{x} = \dfrac{8}{4} = 2$, donc $\hat{\lambda} = 0{,}5$. Par invariance, la durée moyenne $\dfrac{1}{\lambda}$ s'estime par $\bar{x} = 2$.

## Exercice 3 — Comparer deux modèles par leur vraisemblance (libre)

La progression de la maladie (`target`) du jeu `diabetes` est asymétrique (semaine 10). On compare deux modèles :

- une loi normale, ajustée par maximum de vraisemblance ;
- une loi **log-normale** : $\ln Y$ suit une loi normale. Sa log-vraisemblance vaut $\sum_i \big[\ln f_{\mathcal{N}}(\ln y_i) - \ln y_i\big]$, où $f_{\mathcal{N}}$ est la densité normale ajustée aux $\ln y_i$.

1. Calculez la log-vraisemblance maximale de chaque modèle.
2. Lequel décrit le mieux les données ?
3. Pourquoi peut-on comparer directement les deux nombres ici ? Dans quel cas faudrait-il être plus prudent ?

### Correction

1. Normale : $\hat{\mu} \approx 152{,}1$, $\hat{\sigma} \approx 77{,}0$, log-vraisemblance $\approx -2\,547$. Log-normale : la moyenne et l'écart-type de $\ln y$ valent environ $4{,}88$ et $0{,}56$, log-vraisemblance $\approx -2\,527$.
2. La loi log-normale : sa log-vraisemblance est plus grande de 20, ce qui veut dire que les données sont environ $e^{20}$ fois plus probables sous ce modèle. Elle capte l'asymétrie que la loi normale ignore.
3. Les deux modèles ont le même nombre de paramètres (deux). Si l'un en avait beaucoup plus, il aurait un avantage injuste : plus de paramètres permettent toujours de mieux coller aux données. On corrige alors avec des critères comme l'AIC, ou en comparant les modèles sur des données de test (bloc 2).
