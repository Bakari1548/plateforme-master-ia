## TP — Un réseau convolutif pour les chiffres manuscrits

**Objectif :** construire, entraîner et analyser un réseau convolutif sur 5 000 images MNIST, le comparer à un perceptron multicouche, reproduire le problème de la dégradation et le résoudre avec des connexions résiduelles, puis mesurer l'effet de l'augmentation de données sur l'exactitude et la robustesse. Vous réutilisez la boucle d'entraînement de la semaine 25 et le journal de la semaine 26.

Méthode **PRIMM** : avant chaque exécution, écrivez votre prédiction dans le notebook.

### Étapes

1. **Les données.** `pip install mlxtend`, puis chargez les 5 000 images avec `mlxtend.data.mnist_data()`. Divisez les pixels par 255, découpez 30 % pour le test (`stratify`, `random_state=0`) et mettez les images sous la forme $(n, 1, 28, 28)$. Affichez une image de chaque chiffre.
2. **Prédire.** Pour le CNN du cours 2 : écrivez la forme de sortie de chaque couche et le nombre de paramètres. Vérifiez avec PyTorch.
3. **Exécuter : CNN contre perceptron.** Entraînez le perceptron multicouche $784 \to 128 \to 10$ et le CNN (Adam, $\eta = 10^{-3}$, lots de 64, 15 époques) sur 3 graines. Journalisez chaque entraînement.
4. **Investiguer : les décalages.** Mesurez l'exactitude des deux modèles sur le test décalé de 0 à 4 pixels. Tracez les courbes.
5. **Investiguer : les filtres.** Affichez les 16 filtres de la première couche du CNN entraîné et les cartes de caractéristiques d'une image de test.
6. **Modifier : la profondeur.** Sur 1 000 images d'entraînement (100 par chiffre), comparez des réseaux de 2 et 15 blocs de deux convolutions, simples puis résiduels, avec normalisation par lots (cours 3), 15 époques, 2 graines. Tracez la perte d'entraînement.
7. **Créer : l'augmentation.** Sur 500 images d'entraînement (50 par chiffre), entraînez le CNN 30 époques avec et sans augmentation (décalage de ±2 pixels, rotation de ±10°), sur 3 graines. Mesurez le test et le test décalé de 2 et 3 pixels.
8. **Créer : votre meilleur modèle.** Avec toutes les images d'entraînement, combinez ce qui a marché (architecture, augmentation, arrêt précoce sur une validation prélevée dans l'entraînement). Mesurez le test une seule fois, et rapportez aussi la robustesse aux décalages.

### Résultat attendu

- Le CNN a 105 866 paramètres, dont 100 416 dans la première couche dense ; le perceptron en a 101 770.
- Exactitude de test (moyenne de 3 graines) : 93,0 % pour le perceptron, 96,6 % pour le CNN (LeNet-5 : 96,2 %).
- Décalage de 3 pixels (graine 0) : 45,9 % pour le perceptron, 61,1 % pour le CNN, 72,3 % pour LeNet-5.
- Profondeur, sur 1 000 images : 15 blocs simples, perte d'entraînement finale de 0,8 à 1,0 (guère mieux que 2 blocs) et 66,6 % de test en moyenne ; 15 blocs résiduels, perte de 0,04 à 0,05 et 92,5 % ; 2 blocs, environ 85 % dans les deux versions.
- Augmentation, sur 500 images : test de 89,4 % ± 1,0 à 93,5 % ± 0,1 ; test décalé de 3 pixels de 49,3 % à 85,5 %. Avec toutes les images (graine 0) : 97,1 % sur le test et 93,9 % sur le test décalé de 3 pixels.
