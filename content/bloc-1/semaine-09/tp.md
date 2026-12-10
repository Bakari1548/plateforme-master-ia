## TP — Un laboratoire de simulation

**Objectif :** écrire une petite boîte à outils de simulation, puis l'utiliser pour vérifier les calculs de la semaine, explorer le comportement des lois usuelles et mesurer la précision de la méthode de Monte-Carlo elle-même.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-1/semaine-09.ipynb` dans votre dépôt.
2. **L'outil.** Écrivez une fonction `estimer(valeurs)` qui reçoit un tableau de résultats simulés (des 0 et des 1 pour une probabilité, des nombres pour une espérance) et renvoie l'estimation et sa marge à deux écarts-types, $2\dfrac{\sigma}{\sqrt{N}}$. Testez-la sur la probabilité qu'un dé tombe sur 6.
3. **Bayes et la fréquence de base.** Pour le test du cours 1 (sensibilité 90 %, 5 % de faux positifs), tracez $P(\text{malade} \mid +)$ en fonction de la proportion de malades, de 0,1 % à 50 %, en calculant avec la formule de Bayes, puis ajoutez quelques points obtenus par simulation. Prédisez la valeur pour une maladie qui touche une personne sur mille.
4. **La somme de plusieurs dés.** Simulez 100 000 fois la somme de $n$ dés, pour $n = 1, 2, 5$ et $20$, et tracez les quatre histogrammes. Vérifiez que l'espérance et la variance observées valent $3{,}5\,n$ et $\dfrac{35}{12}\,n$. Prédisez la forme de l'histogramme pour $n = 20$.
5. **Binomiale ou Poisson ?** Comparez les lois $\mathcal{B}(20;\ 0{,}15)$ et $\mathcal{B}(1\,000;\ 0{,}003)$ à la loi de Poisson de même moyenne, 3, en traçant les bâtons côte à côte. Mesurez l'écart avec la **distance en variation totale**, $\dfrac{1}{2}\sum_k \left|P_1(k) - P_2(k)\right|$. Prédisez laquelle des deux binomiales est la plus proche.
6. **La marge est-elle honnête ?** Répétez 1 000 fois l'estimation de $\pi$ avec $N = 10\,000$ fléchettes. Quelle proportion des 1 000 estimations tombe à moins de deux écarts-types de la vraie valeur ? Prédisez ce nombre avant de lancer le calcul.
7. **Un problème libre : l'album d'autocollants.** Un album compte 50 autocollants différents, vendus un par un au hasard. Estimez par simulation le nombre moyen d'achats pour compléter l'album, avec sa marge. Comparez avec la formule $50\left(1 + \dfrac{1}{2} + \cdots + \dfrac{1}{50}\right)$. Puis tracez l'histogramme du nombre d'achats : est-il symétrique ?
8. Publiez le notebook dans votre dépôt.

### Résultat attendu

- Pour un dé, `estimer` donne environ $0{,}167 \pm 0{,}002$ avec 100 000 lancers.
- La courbe de Bayes monte très vite : $P(\text{malade} \mid +)$ vaut environ 1,8 % pour une maladie à 0,1 %, 15 % à 1 %, 67 % à 10 %, et 95 % à 50 %. Le même test peut être presque inutile ou très fiable selon la fréquence de la maladie.
- La somme d'un dé est plate ; celle de deux dés est un triangle ; à partir de 5 dés, l'histogramme prend une forme de cloche, de plus en plus nette pour 20 dés. C'est un premier aperçu du théorème central limite de la semaine 10.
- La distance en variation totale vaut environ $0{,}04$ pour $\mathcal{B}(20;\ 0{,}15)$, et seulement $0{,}0008$ pour $\mathcal{B}(1\,000;\ 0{,}003)$ : l'approximation de Poisson est excellente quand $n$ est grand et $p$ petit.
- Environ 95 % des estimations de $\pi$ (par exemple 955 sur 1 000) tombent dans la marge à deux écarts-types : la marge annoncée tient sa promesse.
- Il faut en moyenne environ 225 achats pour compléter l'album, soit 4,5 fois le nombre d'autocollants. L'histogramme est dissymétrique, avec une longue queue à droite : certains collectionneurs malchanceux dépassent 400 achats.
