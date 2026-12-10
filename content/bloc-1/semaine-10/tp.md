## TP — Modéliser un vrai jeu de données

**Objectif :** confronter les lois et les théorèmes de la semaine à des données réelles : les 442 patients du jeu `diabetes` de scikit-learn (âge, indice de masse corporelle, tension, marqueurs sanguins, et progression de la maladie un an plus tard). Vous jugerez quand la loi normale est un bon modèle, mesurerez les dépendances entre variables, et verrez le théorème central limite à l'œuvre sur des données qui ne sont pas normales.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-1/semaine-10.ipynb` dans votre dépôt, et chargez les données avec `load_diabetes(scaled=False, as_frame=True).frame`.
2. **Explorer.** Tracez les histogrammes normalisés (`density=True`) de `age`, `bmi`, `bp` et `target`. Calculez pour chacune la moyenne, l'écart-type et le coefficient d'asymétrie (`scipy.stats.skew`, nul pour une loi symétrique). Prédisez laquelle ressemblera le plus à une cloche.
3. **Ajuster une loi normale.** Pour `bp` (la tension), superposez à l'histogramme la densité normale de même moyenne et de même écart-type. Faites aussi un diagramme quantile-quantile avec `scipy.stats.probplot(..., dist="norm", plot=plt)` : si les points suivent la droite, la loi normale convient. Recommencez avec `target`.
4. **Le modèle contre les données.** Avec la loi normale ajustée, calculez $P(\text{bp} > 120)$, puis comparez avec la proportion réelle de patients au-dessus de 120. Prédisez l'écart.
5. **Corrélations.** Affichez la matrice de corrélation sous forme de carte de chaleur. Tracez le nuage `bmi` contre `target`, avec la droite de pente $\dfrac{\text{Cov}}{\text{Var}}$ passant par le point moyen, et vérifiez qu'elle coïncide avec `np.polyfit(bmi, target, 1)`.
6. **Une loi normale à deux dimensions.** Estimez la moyenne et la matrice de covariance du couple (`bmi`, `bp`). Tracez le nuage et l'ellipse qui devrait contenir 95 % des points si le couple était normal : ce sont les points tels que $(\vec{x} - \vec{\mu})^T\Sigma^{-1}(\vec{x} - \vec{\mu}) \leq 5{,}99$ (le quantile à 95 % de la loi du khi-deux à 2 degrés de liberté, `scipy.stats.chi2.ppf(0.95, 2)`). Prédisez la proportion réelle de points dans l'ellipse.
7. **Le théorème central limite sur des données réelles.** Tirez 10 000 échantillons de 30 patients au hasard (avec remise, `rng.choice`), et calculez la moyenne de `target` dans chacun. Tracez l'histogramme de ces 10 000 moyennes, et superposez la densité $\mathcal{N}\!\left(\bar{x}, \dfrac{s^2}{30}\right)$. Prédisez son écart-type.
8. **La loi des grands nombres.** Mélangez les patients au hasard, puis tracez la moyenne courante de `target` en fonction du nombre de patients pris en compte, avec l'entonnoir $\bar{x} \pm 2\dfrac{s}{\sqrt{n}}$.
9. Publiez le notebook dans votre dépôt.

### Résultat attendu

- `age` est légèrement asymétrique vers la gauche (environ $-0{,}23$), `bp` presque symétrique (environ $0{,}29$), `bmi` et `target` asymétriques vers la droite (environ $0{,}6$ et $0{,}44$) : `target` ne peut pas descendre sous 25 mais monte jusqu'à 346.
- Pour `bp`, la densité normale suit bien l'histogramme et le diagramme quantile-quantile est presque droit. Pour `target`, les points s'écartent nettement de la droite aux extrémités : la loi normale est un modèle grossier.
- Le modèle normal donne $P(\text{bp} > 120) \approx 3{,}3\,\%$, contre $3{,}8\,\%$ dans les données (17 patients sur 442) : un modèle utile, mais pas parfait.
- La pente de la droite vaut environ $10{,}23$ (la progression augmente d'environ 10 points par unité d'indice de masse corporelle), exactement celle de `np.polyfit`. La corrélation entre `bmi` et `bp` vaut environ $0{,}40$.
- Environ 96 % des points sont dans l'ellipse à 95 % : malgré l'asymétrie de `bmi`, le modèle normal bivarié décrit correctement le cœur du nuage.
- L'histogramme des moyennes d'échantillons de 30 patients est presque une cloche symétrique (asymétrie d'environ $0{,}07$, contre $0{,}44$ pour les patients eux-mêmes), d'écart-type environ $14{,}2$, proche de $\dfrac{77{,}1}{\sqrt{30}} \approx 14{,}1$ : le théorème central limite fonctionne sur des données qui ne sont pas normales.
- La moyenne courante se stabilise autour de 152 et reste presque toujours dans l'entonnoir.
