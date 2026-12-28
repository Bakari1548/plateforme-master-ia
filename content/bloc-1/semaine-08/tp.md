## TP — Construire son mini-moteur de gradient et entraîner un réseau

**Objectif :** compléter le moteur de différentiation automatique du cours 5, le tester rigoureusement, puis l'utiliser pour entraîner un petit réseau de neurones à séparer deux classes, sans aucune bibliothèque d'apprentissage profond.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-1/semaine-08.ipynb` dans votre dépôt.
2. **Jacobiennes numériques.** Écrivez `jacobienne_numerique(f, a)` (cours 1) et testez-la sur les coordonnées polaires en $(2, \pi/6)$, puis sur une couche $\sigma(W\vec{x})$ avec une matrice $W$ de taille $3 \times 4$ tirée au hasard. Prédisez la taille de chaque jacobienne et le déterminant de la première.
3. **Le moteur.** Recopiez la classe `Valeur` du cours 5 dans un fichier `moteur.py`, puis ajoutez les méthodes `tanh`, `relu` et `log` (exercices du cours 5).
4. **Des tests automatiques.** Écrivez une fonction `controler(expression, valeurs)` qui calcule le gradient avec le moteur et avec un gradient numérique, et renvoie l'erreur relative (semaine 7, cours 5). Testez au moins cinq expressions qui utilisent toutes les opérations, dont une où une même variable sert plusieurs fois. Prédisez l'ordre de grandeur des erreurs relatives.
5. **Un neurone, une couche, un réseau.** Écrivez trois classes :
   - `Neurone(n)` : $n$ poids et un biais (des `Valeur` tirées au hasard entre −1 et 1, biais à 0), qui calcule $\tanh(\vec{w}^T\vec{x} + b)$ ;
   - `Couche(n, m)` : $m$ neurones à $n$ entrées ;
   - `MLP([2, 8, 8, 1])` : des couches enchaînées, la dernière sans activation.

   Chaque classe a une méthode `parametres()` qui renvoie la liste de ses `Valeur`. Prédisez le nombre de paramètres du réseau.

6. **Les données.** Générez deux classes en forme de lunes avec `sklearn.datasets.make_moons(n_samples=100, noise=0.1, random_state=0)`, et remplacez les étiquettes 0 et 1 par −1 et 1. Tracez les points.
7. **L'entraînement.** Écrivez la boucle : passe avant sur les 100 points, erreur quadratique moyenne, remise à zéro des gradients, `retropropager()`, pas de descente $\eta = 0{,}2$. Faites 300 étapes en affichant l'erreur et la précision (part des points dont le signe de la sortie est correct) toutes les 50 étapes. Prédisez la précision finale.
8. **La frontière.** Tracez la frontière de décision du réseau : évaluez-le sur une grille de points et coloriez selon le signe de la sortie (`plt.contourf`).
9. **Le piège de la remise à zéro.** Relancez l'entraînement en supprimant la remise à zéro des gradients. Prédisez puis observez ce qui se passe.
10. **Le coût.** Mesurez avec `time.perf_counter` la durée d'une passe arrière, puis celle d'un gradient numérique de tous les paramètres. Prédisez le rapport entre les deux.
11. Publiez le notebook et `moteur.py` dans votre dépôt.

### Résultat attendu

- La jacobienne polaire est $2 \times 2$, de déterminant $r = 2$ ; celle de la couche est $3 \times 4$ et vaut $\text{diag}(\sigma'(\vec{z}))\,W$.
- Toutes les erreurs relatives du contrôle sont inférieures à $10^{-7}$, en général autour de $10^{-10}$. Une erreur plus grande signale une faute dans une règle locale, souvent un `=` à la place d'un `+=`.
- Le réseau compte $2 \times 8 + 8 + 8 \times 8 + 8 + 8 + 1 = 105$ paramètres.
- L'erreur passe d'environ 3 à moins de $0{,}05$, et la précision atteint 100 % des points d'entraînement vers 250 étapes (les valeurs exactes dépendent du tirage des poids initiaux). La frontière de décision est une courbe qui épouse la forme des deux lunes : un modèle linéaire n'aurait pu tracer qu'une droite.
- Sans remise à zéro, les gradients s'accumulent d'une étape à l'autre : les pas deviennent de plus en plus grands, l'erreur oscille ou explose, et l'entraînement échoue.
- Une passe arrière coûte quelques fois une passe avant. Le gradient numérique demande $2 \times 105 = 210$ passes avant : il est des dizaines de fois plus lent, et l'écart grandirait avec la taille du réseau. C'est pour cela que tout l'apprentissage profond repose sur la différentiation automatique.
