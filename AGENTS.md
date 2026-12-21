# AGENTS.md — Naruto Roguelike

## 1. Stack & Règles projet
- Jeu web en HTML / CSS / JavaScript vanilla (aucun bundler ni étape de build).
- Ne casse jamais les clés existantes dans `js/i18n.js` ; ajoute les nouvelles clés dans toutes les langues présentes.
- Avant de modifier un mode de jeu précis, consulte uniquement le fichier `*-NOTES.md` correspondant.

## 2. Économie de tokens (STRICT)
- Ne lis JAMAIS en entier ces gros fichiers :
  - `js/roguelike.js` (~162 Ko)
  - `js/game.js` (~148 Ko)
  - `js/i18n.js` (~97 Ko)
  - `ui-overhaul.css` (~94 Ko)
  - `style.css` (~57 Ko)
- Cherche d'abord la fonction, classe CSS ou clé exacte avec `rg`, puis lis uniquement la plage de lignes utile.
- Ne liste et ne scanne jamais le dossier `assets/` (~70 Mo), sauf demande explicite liée à un fichier média.

## 3. Carte rapide du projet
- Cœur combat & cartes : `js/game.js`, `js/combat_hooks.js`, `js/cards.js`, `js/jutsu_flow.js`, `js/tactics.js`, `js/second_wind.js`
- Boucle roguelike & modes : `js/roguelike.js`, `js/roguelike_fallbacks.js`, `js/forest.js`, `js/mini_run.js`, `js/arc4.js`, `js/events.js`, `js/summon_ally.js`
- Progression & tutoriel : `js/progression.js`, `js/meta_progression.js`, `js/tutorial.js`
- Interface & styles : `index.html`, `style.css`, `ui-overhaul.css`, `duo-arena.css`, `js/ui_overhaul.js`
- Textes & traductions : `js/i18n.js`
- Specs par mode : `ART-NOTES.md`, `EXAM-NOTES.md`, `FOREST-NOTES.md`, `KONOHA-NOTES.md`, `TUTORIAL-NOTES.md`

## 4. Tests & Vérification
- Après chaque modification, lance uniquement le test Node ciblé correspondant au module touché :
  - Combat / Duel / Mizuki : `node tests/duel.cjs`, `node tests/mizuki.cjs`
  - Ouverture roguelike / Mini-run : `node tests/roguelike-opening.cjs`, `node tests/mini-run.cjs`
  - Forêt / Konoha / Examens : `node tests/forest.cjs`, `node tests/konoha.cjs`, `node tests/exams.cjs`, `node tests/exam-playthrough.cjs`
  - Menu / Art : `node tests/menu.cjs`, `node tests/art.cjs`
- Lance `node tests/integration.cjs` uniquement en validation finale sur les changements transverses.

## 5. Mémoire & Maintenance
- Si `tasks/lessons.md` existe, lis-le au début de la session. Dès que je corrige un bug récurrent ou un mauvais choix, ajoute la règle en 1 ligne dans `tasks/lessons.md`.
- Si une tâche change l'architecture (nouveau gros fichier, déplacement de dossier, nouveau test), ne modifie pas `AGENTS.md` tout seul : préviens-moi à la fin de ta réponse avec les 1 à 3 lignes exactes à mettre à jour.