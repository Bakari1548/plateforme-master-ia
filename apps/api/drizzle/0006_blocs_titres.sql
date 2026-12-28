-- Plan révisé (audit du programme, décembre 2026) : nouveaux intitulés des blocs 4 et 5
-- et nouvelle présentation de la formation. Les bases déjà en service sont mises à jour ;
-- une base neuve reçoit directement ces valeurs par le seed.
UPDATE "blocks" SET "title" = 'Raisonnement et modèles probabilistes', "objective" = 'Résoudre des problèmes par la recherche et la logique, puis raisonner sous incertitude avec les modèles probabilistes.' WHERE "number" = 4 AND "title" = 'IA symbolique';--> statement-breakpoint
UPDATE "blocks" SET "objective" = 'Découvrir NLP et LLM, vision, graphes, apprentissage par renforcement et modèles génératifs.' WHERE "number" = 5 AND "objective" = 'Découvrir NLP et LLM, vision, apprentissage par renforcement et modèles génératifs.';--> statement-breakpoint
UPDATE "courses" SET "description" = '50 semaines, environ 500 heures, pour acquérir le socle d’un M1 en IA, avec des ouvertures vers le M2.' WHERE "slug" = 'parcours-master-ia' AND "description" = '50 semaines pour couvrir l’essentiel d’un master en IA, en commençant par les mathématiques.';
