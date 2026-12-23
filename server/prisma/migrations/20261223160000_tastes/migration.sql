-- Goûts de chaque personne, pour les recommandations.
ALTER TABLE "User" ADD COLUMN "tastes" TEXT NOT NULL DEFAULT '{}';
