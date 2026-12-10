## Exercice 1 — Une somme de nombres uniformes (guidé)

On additionne 48 nombres tirés indépendamment et uniformément entre 0 et 1.

1. Donnez l'espérance et la variance d'un nombre uniforme sur $[0, 1]$ (cours 2).
2. Déduisez-en l'espérance et l'écart-type de la somme.
3. Avec le théorème central limite, calculez la probabilité que la somme dépasse 27. Vérifiez par simulation.

### Correction

1. Espérance $\dfrac{1}{2}$, variance $\dfrac{1}{12}$.
2. Somme : espérance $48 \times \dfrac{1}{2} = 24$, variance $48 \times \dfrac{1}{12} = 4$, écart-type 2.
3. 27 est à $\dfrac{27 - 24}{2} = 1{,}5$ écart-type : $P(Z > 1{,}5) \approx 0{,}067$. La simulation `(rng.random((1_000_000, 48)).sum(axis=1) > 27).mean()` donne la même valeur, à $0{,}001$ près.

## Exercice 2 — Une marge d'erreur pour une précision (à compléter)

Un modèle classe correctement 870 images sur 1 000 images de test.

1. Complétez : la précision observée est $\hat{p} = \ldots$, et son erreur type vaut $\sqrt{\dfrac{\hat{p}(1 - \hat{p})}{n}} \approx \ldots$
2. Donnez l'intervalle de confiance à 95 % de la vraie précision.
3. Un autre modèle obtient 880 sur le même nombre d'images. Peut-on affirmer qu'il est meilleur ?

### Correction

1. $\hat{p} = 0{,}87$ et l'erreur type vaut $\sqrt{\dfrac{0{,}87 \times 0{,}13}{1\,000}} \approx 0{,}0106$.
2. $0{,}87 \pm 1{,}96 \times 0{,}0106$, soit environ $0{,}87 \pm 0{,}021$ : de 84,9 % à 89,1 %.
3. Non : 88 % est largement dans l'intervalle du premier modèle, et l'intervalle du second (environ de 86 % à 90 %) contient 87 %. L'écart d'un point peut venir du seul hasard du jeu de test. La semaine 12 donnera un test plus rigoureux pour comparer deux proportions.

## Exercice 3 — Quand la cloche tarde à venir (libre)

On considère une variable très dissymétrique : $X = 10$ avec probabilité $0{,}1$, et $X = 0$ sinon. Elle a pour espérance 1 et pour écart-type 3.

1. D'après le théorème central limite, la moyenne de $n$ copies tombe hors de $1 \pm 1{,}96 \times \dfrac{3}{\sqrt{n}}$ dans environ 5 % des cas. Vérifiez-le par simulation pour $n = 10$, $30$, $100$ et $1\,000$.
2. Les écarts tombent-ils autant au-dessus qu'en dessous de l'intervalle ?
3. Qu'en concluez-vous sur la règle « $n \geq 30$ » ?

### Correction

1. Avec 200 000 répétitions et la graine 0, on trouve environ 7 % pour $n = 10$, $2{,}6$ % pour $n = 30$, $6{,}3$ % pour $n = 100$ et 5 % pour $n = 1\,000$. Le code : `m = (rng.random((200_000, n)) < 0.1).mean(axis=1) * 10`, puis `(np.abs(m - 1) > 1.96 * 3 / np.sqrt(n)).mean()`.
2. Non, pas pour les petits $n$ : pour $n = 10$ et $n = 30$, tous les écarts sont au-dessus. La moyenne ne peut pas descendre sous 0, mais peut monter haut : la loi de la moyenne reste dissymétrique. Les irrégularités viennent aussi de ce que la moyenne ne prend qu'un petit nombre de valeurs.
3. « $n \geq 30$ » n'est qu'un ordre de grandeur. Pour une loi très dissymétrique, comme ici ou comme des événements rares, il faut un $n$ bien plus grand avant que l'approximation normale soit fiable. Vérifiez par simulation en cas de doute.
