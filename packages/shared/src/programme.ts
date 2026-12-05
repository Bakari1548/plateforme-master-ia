/**
 * Plan de référence du parcours : 7 blocs, 50 semaines, les cours de chaque semaine et leur objectif.
 *
 * C'est la source unique du programme : le site vitrine l'affiche (page « Programme »), et chaque
 * semaine rédigée dans content/ doit en suivre le titre et la liste des cours (un test le vérifie).
 * Modifier le plan, c'est modifier ce fichier.
 */

export interface ProgrammeWeek {
  number: number;
  title: string;
  /** Ce que la semaine apporte dans le but global : apprendre l'IA. */
  objective: string;
  /** Titres des cours, dans l'ordre conseillé. */
  lessons: readonly string[];
}

export interface ProgrammeBlock {
  number: number;
  title: string;
  objective: string;
  /** Comment le bloc est validé. */
  validation: string;
  hasProject: boolean;
  weeks: readonly ProgrammeWeek[];
}

export const PROGRAMME: readonly ProgrammeBlock[] = [
  {
    number: 0,
    title: 'Diagnostic et Python scientifique',
    objective:
      'Savoir où vous en êtes en maths et être opérationnel avec les outils Python de l’IA.',
    validation: 'Test de diagnostic',
    hasProject: false,
    weeks: [
      {
        number: 1,
        title: 'Bien démarrer et faire le point en maths',
        objective:
          'Savoir précisément où l’on en est, et réactiver les bases des cinq domaines du test.',
        lessons: [
          'Le parcours et vos outils',
          'Le test de diagnostic',
          'Rappel : dériver une fonction',
          'Rappel : intégrer une fonction',
          'Premiers pas avec les matrices',
          'Rappel : fonctions de plusieurs variables',
          'Rappel : les bases des probabilités',
          'Rappel : résumer des données avec les statistiques',
        ],
      },
      {
        number: 2,
        title: 'Python scientifique pour développeur',
        objective: 'Être opérationnel avec les outils de calcul et d’analyse de données de l’IA.',
        lessons: [
          'Le tableau NumPy',
          'Calcul vectorisé et broadcasting',
          'Vecteurs, matrices et systèmes avec NumPy',
          'Explorer des données avec pandas',
          'Représenter les données et travailler proprement',
        ],
      },
    ],
  },
  {
    number: 1,
    title: 'Mathématiques pour l’IA',
    objective:
      'Maîtriser algèbre linéaire, analyse, probabilités et statistiques, optimisation, en codant chaque notion.',
    validation: 'Examen de bilan',
    hasProject: false,
    weeks: [
      {
        number: 3,
        title: 'Vecteurs et espaces vectoriels',
        objective:
          'Penser les données comme des vecteurs et comprendre les notions de direction et de dimension.',
        lessons: [
          'Les vecteurs et leurs opérations',
          'Combinaisons linéaires et espace engendré',
          'L’indépendance linéaire',
          'Base, coordonnées et dimension',
          'Les sous-espaces vectoriels',
        ],
      },
      {
        number: 4,
        title: 'Matrices et systèmes linéaires',
        objective:
          'Lire une couche de réseau comme une transformation linéaire et résoudre un système.',
        lessons: [
          'La matrice comme transformation',
          'Produit de matrices et composition',
          'Systèmes linéaires et pivot de Gauss',
          'Inverse et déterminant',
          'Rang, noyau et image',
        ],
      },
      {
        number: 5,
        title: 'Produit scalaire, normes et projections',
        objective: 'Mesurer similarités et distances, et obtenir la première régression linéaire.',
        lessons: [
          'Produit scalaire et angle',
          'Normes L1, L2 et distances',
          'Orthogonalité et bases orthonormées',
          'Projection orthogonale',
          'Les moindres carrés',
        ],
      },
      {
        number: 6,
        title: 'Valeurs propres et SVD',
        objective: 'Comprendre la compression et la réduction de dimension (ACP).',
        lessons: [
          'Valeurs et vecteurs propres',
          'Diagonalisation',
          'Matrices symétriques et formes quadratiques',
          'La décomposition en valeurs singulières',
          'Approximation de rang faible',
        ],
      },
      {
        number: 7,
        title: 'Fonctions de plusieurs variables',
        objective: 'Savoir dans quelle direction une erreur diminue.',
        lessons: [
          'Dérivées et développement de Taylor',
          'Dérivées partielles et gradient',
          'Dérivée directionnelle et lignes de niveau',
          'Points critiques',
          'Le gradient numérique',
        ],
      },
      {
        number: 8,
        title: 'Calcul matriciel',
        objective: 'Préparer la rétropropagation et coder un mini-moteur de gradient.',
        lessons: [
          'La jacobienne',
          'La règle de la chaîne à plusieurs variables',
          'Gradients de fonctions vectorielles',
          'La hessienne',
          'La différentiation automatique',
        ],
      },
      {
        number: 9,
        title: 'Probabilités discrètes',
        objective: 'Raisonner sur l’incertitude et vérifier ses calculs par simulation.',
        lessons: [
          'Probabilité conditionnelle et théorème de Bayes',
          'Variables aléatoires discrètes',
          'Lois de Bernoulli, binomiale et de Poisson',
          'Espérance et variance',
          'La simulation de Monte-Carlo',
        ],
      },
      {
        number: 10,
        title: 'Variables continues et théorèmes limites',
        objective:
          'Modéliser des données réelles et comprendre pourquoi la loi normale est partout.',
        lessons: [
          'Densité et fonction de répartition',
          'Lois uniforme, exponentielle et normale',
          'Covariance, corrélation et loi normale multivariée',
          'La loi des grands nombres',
          'Le théorème central limite',
        ],
      },
      {
        number: 11,
        title: 'Estimation',
        objective: 'Comprendre d’où viennent les fonctions de perte des modèles.',
        lessons: [
          'Estimateurs, biais et variance',
          'Le maximum de vraisemblance',
          'Vraisemblance et fonctions de perte',
          'Estimation MAP et régularisation',
        ],
      },
      {
        number: 12,
        title: 'Tests et approche bayésienne',
        objective: 'Savoir si un résultat est significatif ou dû au hasard.',
        lessons: [
          'Intervalles de confiance',
          'Tests d’hypothèse et p-valeur',
          'Le test A/B',
          'Le bootstrap',
          'L’inférence bayésienne',
        ],
      },
      {
        number: 13,
        title: 'Optimisation',
        objective:
          'Comprendre comment un modèle apprend, et pourquoi l’entraînement échoue parfois.',
        lessons: [
          'Extremums et convexité',
          'Descente de gradient et taux d’apprentissage',
          'Gradient stochastique et mini-lots',
          'Momentum et Adam',
          'Contraintes et multiplicateurs de Lagrange',
        ],
      },
      {
        number: 14,
        title: 'Théorie de l’information et bilan du bloc',
        objective: 'Relier les maths aux pertes de classification, puis valider le bloc.',
        lessons: [
          'L’entropie',
          'L’entropie croisée',
          'La divergence de Kullback-Leibler',
          'L’information mutuelle',
          'Préparer l’examen du bloc',
        ],
      },
    ],
  },
  {
    number: 2,
    title: 'Apprentissage automatique',
    objective: 'Comprendre, coder et utiliser correctement les algorithmes classiques.',
    validation: 'Examen de bilan et projet corrigé',
    hasProject: true,
    weeks: [
      {
        number: 15,
        title: 'Fondamentaux de l’apprentissage',
        objective: 'Savoir évaluer honnêtement un modèle avant d’en construire.',
        lessons: [
          'Les types d’apprentissage',
          'Généralisation, sur- et sous-apprentissage',
          'Le compromis biais-variance',
          'Découper les données et éviter les fuites',
          'Validation croisée et flux scikit-learn',
        ],
      },
      {
        number: 16,
        title: 'Régression et régularisation',
        objective: 'Prédire une valeur et maîtriser le surapprentissage.',
        lessons: [
          'La régression linéaire',
          'La régression polynomiale',
          'La régression Ridge',
          'Lasso et Elastic Net',
        ],
      },
      {
        number: 17,
        title: 'Classification et évaluation',
        objective: 'Classer et choisir la bonne métrique selon le coût des erreurs.',
        lessons: [
          'La régression logistique',
          'Softmax et plusieurs classes',
          'Matrice de confusion, précision, rappel et F1',
          'Courbe ROC, AUC et choix du seuil',
          'Les données déséquilibrées',
        ],
      },
      {
        number: 18,
        title: 'SVM, noyaux et autres classifieurs',
        objective: 'Connaître les alternatives et traiter les frontières non linéaires.',
        lessons: [
          'Les k plus proches voisins',
          'Le classifieur bayésien naïf',
          'SVM et marge maximale',
          'L’astuce du noyau',
        ],
      },
      {
        number: 19,
        title: 'Arbres et méthodes d’ensemble',
        objective: 'Maîtriser les modèles les plus performants sur données tabulaires.',
        lessons: [
          'Les arbres de décision',
          'Bagging et forêts aléatoires',
          'Le boosting',
          'XGBoost et LightGBM en pratique',
        ],
      },
      {
        number: 20,
        title: 'Apprentissage non supervisé',
        objective: 'Trouver une structure dans des données sans étiquettes.',
        lessons: [
          'K-means',
          'Clustering hiérarchique et DBSCAN',
          'Mélanges gaussiens et algorithme EM',
          'L’ACP en pratique',
          't-SNE et UMAP',
        ],
      },
      {
        number: 21,
        title: 'Préparation, réglage et interprétabilité',
        objective: 'Passer d’un modèle qui marche à un modèle propre, réglé et explicable.',
        lessons: [
          'Encodage et normalisation',
          'Créer et sélectionner des variables',
          'Les pipelines',
          'La recherche d’hyperparamètres',
          'Interpréter un modèle avec SHAP',
        ],
      },
      {
        number: 22,
        title: 'Projet ML (1/2)',
        objective: 'Mener un projet réel, idéalement sur des données africaines (Zindi).',
        lessons: [
          'Cadrer un problème et choisir une métrique',
          'Explorer et préparer les données',
          'Établir une référence et comparer des modèles',
        ],
      },
      {
        number: 23,
        title: 'Projet ML (2/2) et bilan du bloc',
        objective: 'Livrer le projet du bloc et le défendre sans notes.',
        lessons: [
          'Analyser les erreurs et interpréter',
          'Rédiger un rapport technique',
          'Préparer l’examen et la présentation',
        ],
      },
    ],
  },
  {
    number: 3,
    title: 'Deep learning',
    objective:
      'Comprendre les réseaux de neurones jusqu’aux Transformers et les entraîner avec PyTorch.',
    validation: 'Examen de bilan et mini-projet corrigé',
    hasProject: true,
    weeks: [
      {
        number: 24,
        title: 'Réseaux de neurones et rétropropagation',
        objective: 'Coder un réseau complet en NumPy et comprendre comment il apprend.',
        lessons: [
          'Du neurone au perceptron multicouche',
          'Les fonctions d’activation',
          'Les fonctions de perte',
          'La propagation avant',
          'La rétropropagation',
        ],
      },
      {
        number: 25,
        title: 'PyTorch',
        objective: 'Passer au framework utilisé en recherche et en industrie.',
        lessons: [
          'Tenseurs et GPU',
          'Autograd',
          'nn.Module et optimiseurs',
          'Dataset, DataLoader et boucle d’entraînement',
        ],
      },
      {
        number: 26,
        title: 'Bien entraîner un réseau',
        objective: 'Diagnostiquer et réussir un entraînement.',
        lessons: [
          'L’initialisation des poids',
          'Optimiseurs et planification du taux d’apprentissage',
          'La normalisation par lot',
          'Dropout, weight decay et arrêt précoce',
          'Suivre ses expériences',
        ],
      },
      {
        number: 27,
        title: 'Réseaux convolutifs',
        objective: 'Traiter des images.',
        lessons: [
          'La convolution',
          'Pooling et architecture d’un CNN',
          'De LeNet à ResNet',
          'L’augmentation de données',
        ],
      },
      {
        number: 28,
        title: 'Transfer learning',
        objective: 'Obtenir un bon modèle avec peu de données.',
        lessons: [
          'Les modèles pré-entraînés',
          'L’extraction de caractéristiques',
          'Le fine-tuning',
        ],
      },
      {
        number: 29,
        title: 'Données séquentielles',
        objective: 'Traiter du texte et des séries.',
        lessons: [
          'Les embeddings de mots',
          'Les réseaux récurrents',
          'LSTM et GRU',
          'Classer des séquences',
        ],
      },
      {
        number: 30,
        title: 'Attention et Transformers',
        objective: 'Comprendre l’architecture de tous les grands modèles actuels.',
        lessons: [
          'Le mécanisme d’attention',
          'La self-attention',
          'Attention multi-têtes et encodage positionnel',
          'Le bloc Transformer',
          'Construire un mini-GPT',
        ],
      },
      {
        number: 31,
        title: 'Mini-projet et bilan du bloc',
        objective: 'Livrer un projet visible et valider le bloc.',
        lessons: [
          'Documenter et publier un projet de deep learning',
          'Réviser la rétropropagation et l’attention',
        ],
      },
    ],
  },
  {
    number: 4,
    title: 'IA symbolique',
    objective:
      'Connaître la recherche, les jeux, les contraintes, la logique et les réseaux bayésiens.',
    validation: 'Examen de bilan',
    hasProject: false,
    weeks: [
      {
        number: 32,
        title: 'Recherche dans un espace d’états',
        objective: 'Résoudre des problèmes de planification et d’optimisation combinatoire.',
        lessons: [
          'Agents et espaces d’états',
          'La recherche non informée',
          'A* et heuristiques admissibles',
          'La recherche locale',
        ],
      },
      {
        number: 33,
        title: 'Jeux et satisfaction de contraintes',
        objective: 'Programmer des adversaires et des solveurs.',
        lessons: [
          'Minimax',
          'L’élagage alpha-bêta',
          'La recherche arborescente Monte-Carlo',
          'Contraintes et backtracking',
        ],
      },
      {
        number: 34,
        title: 'Logique et raisonnement incertain',
        objective: 'Savoir quand une méthode symbolique bat un modèle appris, et valider le bloc.',
        lessons: [
          'La logique propositionnelle',
          'Logique du premier ordre et inférence',
          'Systèmes à règles et planification',
          'Les réseaux bayésiens',
          'Symbolique ou appris : choisir',
        ],
      },
    ],
  },
  {
    number: 5,
    title: 'Modules avancés',
    objective:
      'Découvrir NLP et LLM, vision, apprentissage par renforcement et modèles génératifs, puis choisir sa spécialité.',
    validation: 'Examen de bilan et choix de spécialité',
    hasProject: false,
    weeks: [
      {
        number: 35,
        title: 'NLP moderne',
        objective: 'Adapter un modèle pré-entraîné à des textes en français.',
        lessons: [
          'La tokenisation',
          'Les embeddings contextuels',
          'Modèles de type BERT et GPT',
          'Fine-tuner avec Hugging Face',
        ],
      },
      {
        number: 36,
        title: 'Grands modèles de langage',
        objective: 'Comprendre et adapter un LLM open source.',
        lessons: [
          'Le pré-entraînement',
          'Fine-tuning par instructions et alignement',
          'LoRA',
          'Évaluer un LLM',
          'Hallucinations et limites',
        ],
      },
      {
        number: 37,
        title: 'RAG et agents',
        objective: 'Construire un assistant qui répond sur ses propres documents.',
        lessons: [
          'La recherche par embeddings',
          'La génération augmentée par la recherche',
          'L’appel d’outils',
          'Agents et évaluation',
        ],
      },
      {
        number: 38,
        title: 'Détection et segmentation',
        objective: 'Localiser des objets dans une image.',
        lessons: [
          'Les tâches de la vision',
          'La détection d’objets',
          'La segmentation',
          'Métriques et annotation',
        ],
      },
      {
        number: 39,
        title: 'Vision Transformers et multimodal',
        objective: 'Relier images et texte.',
        lessons: [
          'Le Vision Transformer',
          'CLIP et apprentissage contrastif',
          'Rechercher des images par le texte',
        ],
      },
      {
        number: 40,
        title: 'Bases du renforcement',
        objective: 'Formaliser un agent qui apprend par récompense.',
        lessons: [
          'Le processus de décision markovien',
          'Politique et fonction de valeur',
          'Les équations de Bellman',
          'La programmation dynamique',
        ],
      },
      {
        number: 41,
        title: 'Apprendre par l’expérience',
        objective: 'Apprendre sans connaître le modèle de l’environnement.',
        lessons: [
          'Les méthodes de Monte-Carlo',
          'Les différences temporelles',
          'Q-learning et SARSA',
          'Exploration et exploitation',
        ],
      },
      {
        number: 42,
        title: 'Renforcement profond',
        objective: 'Entraîner un agent sur un environnement réel.',
        lessons: [
          'Deep Q-Network',
          'Le gradient de politique',
          'Acteur-critique et PPO',
          'Stable-Baselines3 en pratique',
        ],
      },
      {
        number: 43,
        title: 'Autoencodeurs variationnels et GAN',
        objective: 'Générer de nouvelles données.',
        lessons: [
          'Les autoencodeurs',
          'Les autoencodeurs variationnels',
          'Les réseaux antagonistes génératifs',
          'Évaluer un modèle génératif',
        ],
      },
      {
        number: 44,
        title: 'Modèles de diffusion et bilan du bloc',
        objective:
          'Comprendre la génération d’images actuelle et choisir le sujet du projet final.',
        lessons: [
          'Le principe de la diffusion',
          'La génération guidée par le texte',
          'Choisir sa spécialité',
        ],
      },
    ],
  },
  {
    number: 6,
    title: 'MLOps, éthique et projet final',
    objective:
      'Mettre un modèle en production de façon responsable et réaliser un projet de type mémoire.',
    validation: 'Mémoire et soutenance',
    hasProject: true,
    weeks: [
      {
        number: 45,
        title: 'MLOps',
        objective: 'Mettre un modèle en production et le maintenir.',
        lessons: [
          'Suivre ses expériences avec MLflow',
          'Versionner les données avec DVC',
          'Une API de prédiction avec FastAPI',
          'Docker et intégration continue',
          'Surveillance et dérive des données',
        ],
      },
      {
        number: 46,
        title: 'IA responsable',
        objective: 'Concevoir des systèmes justes, explicables et conformes.',
        lessons: [
          'Biais et équité',
          'L’explicabilité',
          'Les données personnelles',
          'Le cadre réglementaire',
          'L’impact environnemental',
        ],
      },
      {
        number: 47,
        title: 'Projet final : cadrage et état de l’art',
        objective: 'Poser un sujet de recherche appliquée.',
        lessons: [
          'Définir une problématique et un critère de réussite',
          'Trouver et lire des articles',
          'Rédiger un état de l’art',
        ],
      },
      {
        number: 48,
        title: 'Projet final : expérimentations',
        objective: 'Expérimenter de façon rigoureuse et reproductible.',
        lessons: ['Modèle de référence et protocole', 'Mener et suivre les expériences'],
      },
      {
        number: 49,
        title: 'Projet final : amélioration et démonstration',
        objective: 'Améliorer et rendre le travail visible.',
        lessons: ['Analyser les erreurs', 'Publier une démonstration'],
      },
      {
        number: 50,
        title: 'Projet final : mémoire et soutenance',
        objective: 'Livrer un travail de niveau master et un portfolio pour candidater.',
        lessons: ['Rédiger le mémoire', 'Préparer la soutenance et le portfolio'],
      },
    ],
  },
];

/** Principes pédagogiques du parcours, affichés sur le site vitrine. */
export const PEDAGOGY_PRINCIPLES: readonly { title: string; text: string }[] = [
  {
    title: 'Un cours, une notion',
    text: 'Chaque semaine est découpée en cours courts : une intuition, une définition, un exemple résolu, une illustration et du code.',
  },
  {
    title: 'Se tester plutôt que relire',
    text: 'Des exercices corrigés à chercher avant d’ouvrir la correction, et un quiz chaque semaine : se tester est la technique d’apprentissage la mieux évaluée par la recherche.',
  },
  {
    title: 'Les maths, toujours codées',
    text: 'Chaque notion mathématique est aussitôt calculée en Python : le calcul ne reste jamais abstrait.',
  },
  {
    title: 'Avancer quand c’est acquis',
    text: 'Une semaine s’ouvre quand la précédente est terminée, un bloc après son examen : les bases sont solides avant d’aller plus loin.',
  },
  {
    title: 'Des projets réels',
    text: 'Trois projets corrigés, idéalement sur des données africaines, et un mémoire final : de quoi constituer un vrai portfolio.',
  },
];

/** Totaux affichés sur le site : nombre de semaines et de cours. */
export function programmeTotals() {
  const weeks = PROGRAMME.flatMap((block) => block.weeks);
  return {
    blocks: PROGRAMME.length,
    weeks: weeks.length,
    lessons: weeks.reduce((total, week) => total + week.lessons.length, 0),
  };
}
