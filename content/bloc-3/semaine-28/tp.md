## TP — Réutiliser un réseau pré-entraîné quand les images manquent

**Objectif :** entraîner un réseau source sur MNIST, puis le réutiliser sur un autre jeu de chiffres (les chiffres $8 \times 8$ de scikit-learn) avec très peu d'images étiquetées : comparer l'entraînement de zéro, l'extraction de caractéristiques et le fine-tuning, sur plusieurs tirages, et conclure honnêtement. Vous réutilisez le CNN et la boucle d'entraînement de la semaine 27.

Méthode **PRIMM** : avant chaque exécution, écrivez votre prédiction dans le notebook.

### Étapes

1. **La source.** Chargez les 5 000 images MNIST de `mlxtend.data.mnist_data()` (30 % de test, `stratify`, `random_state=0`). Entraînez le CNN de la semaine 27 (15 époques, Adam, $\eta = 10^{-3}$, lots de 64, graine 0) et enregistrez ses poids avec `torch.save`.
2. **La cible.** Chargez `sklearn.datasets.load_digits`, divisez les pixels par 16, agrandissez les images en $20 \times 20$ (`F.interpolate`, bilinéaire) et centrez-les dans $28 \times 28$ (`F.pad`). Gardez 30 % pour le test (`stratify`, `random_state=0`). Affichez quelques images des deux jeux côte à côte.
3. **Prédire, puis exécuter : le modèle tel quel.** Quelle exactitude le modèle source obtiendra-t-il sur le test cible, sans aucun réentraînement ? Mesurez-la.
4. **Exécuter : de zéro contre extraction.** Pour 2, 5, 10, 25 et 100 images par chiffre, et 5 tirages des images d'entraînement, comparez un CNN entraîné de zéro et le corps gelé avec une nouvelle tête (300 pas d'Adam, lots de 32 ; 1 000 pas pour 100 images par chiffre). Ajoutez une régression logistique sur les caractéristiques gelées. Tracez les trois courbes en échelle logarithmique.
5. **Investiguer : où couper ?** Avec 10 images par chiffre, comparez des caractéristiques prises après la première convolution, après la seconde et après la couche dense de la source (régression logistique, 5 tirages).
6. **Modifier : le fine-tuning.** Avec 10 puis 100 images par chiffre, comparez trois fine-tunings : un seul taux de $10^{-3}$ ; $10^{-4}$ pour le corps et $10^{-3}$ pour la tête ; le dégel progressif (moitié des pas avec la tête seule, puis tout à $10^{-4}$). Calculez moyennes, écarts-types et différences appariées avec l'extraction.
7. **Créer : la recommandation.** Écrivez, en une demi-page, quelle méthode vous recommandez selon la quantité de données, avec vos chiffres. Indiquez ce qui pourrait changer avec une cible plus éloignée de la source (des photos, par exemple).
8. **Bonus : un vrai modèle pré-entraîné.** Si vous avez accès à Internet, chargez un ResNet-18 de torchvision (`weights="DEFAULT"`), appliquez son prétraitement et refaites l'extraction de caractéristiques sur les chiffres de scikit-learn convertis en trois canaux. Comparez au réseau source MNIST.

### Résultat attendu

- Le modèle source atteint environ 96 % sur le test MNIST ; appliqué tel quel aux chiffres de scikit-learn, il n'obtient que 59,6 %.
- Moyennes sur 5 tirages (de zéro / corps gelé et nouvelle tête / régression logistique) : 2 images par chiffre, 69,3 / 75,2 / 77,7 % ; 10 images, 85,9 / 90,0 / 91,1 % ; 100 images, 97,5 / 98,5 / 98,9 %.
- Fine-tuning avec 10 images par chiffre : 89,1 % (un seul taux), 89,7 % (taux discriminants), 89,3 % (dégel progressif), contre 90,0 % pour l'extraction ; avec 100 images : 97,6 % ± 1,7, 98,6 % et 98,5 %, contre 98,5 %.
- La conclusion attendue : l'extraction est la meilleure méthode quand les images manquent ; le fine-tuning à petit taux la rattrape quand elles augmentent ; un seul grand taux est le plus instable.
