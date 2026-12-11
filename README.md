# PZModdingLearning

Application web pour apprendre le **Lua** afin de créer des **mods Project Zomboid** (Build 42). On choisit son niveau, on lit la leçon, on écrit le code d'un mod dans l'éditeur et on l'exécute directement dans le navigateur, dans un simulateur du jeu : console (`console.txt`), vue isométrique de la partie, inventaire, menus clic droit, fenêtres d'interface.

Site d'apprentissage non officiel, sans lien avec The Indie Stone. Project Zomboid est une marque de The Indie Stone.

## Les 8 parcours

| Niveau | Contenu |
|---|---|
| Débutant − / = / + | Toutes les bases du Lua en détail, modder Project Zomboid, Lua intermédiaire, Lua avancé, modding avancé, projets guidés (+ « C'est quoi, programmer ? » pour Débutant −) |
| Intermédiaire − / = / + | Rappel express des bases, modder Project Zomboid, Lua intermédiaire, Lua avancé, modding avancé, projets guidés |
| Avancé / Expert | Rappels express (bases, modding et Lua intermédiaire), Lua avancé, modding avancé, projets guidés |

Tous les parcours mènent aux mêmes notions et aux mêmes projets ; seule la manière d'expliquer change. Le signe (−, =, +) règle le vocabulaire : bases et rappels, vocabulaire plus poussé, ou vocabulaire avancé avec comparaisons avec d'autres langages. Avancé utilise le niveau « = », Expert le niveau « + ». Chaque leçon s'ouvre sur une explication adaptée (« En clair », « L'essentiel », « En bref »), se termine par son vocabulaire, et propose un exemple et un exercice corrigé automatiquement (messages attendus dans la console, vérifications du code source, test en Lua dans le simulateur, et pour les ModData un test après sauvegarde et rechargement). Un lexique regroupe tous les termes du parcours.

38 leçons avec exercice :

- **Les bases du Lua** : premier script, variables, conditions, boucles, fonctions, tables (en Lua 5.1).
- **Modder Project Zomboid** : anatomie d'un mod (`mod.info`, `42/`, `common/`, ordre de chargement), Build 41 ou Build 42, événements, le joueur (IsoPlayer, `CharacterStat`), l'inventaire (listes Java indexées à 0), scripts d'objets, recettes `craftRecipe`, traductions JSON.
- **Lua intermédiaire** : tables avancées, closures, chaînes et motifs, modules et `require`.
- **Lua avancé** : métatables, classes (`ISBaseObject:derive`), erreurs et code défensif, particularités de Lua 5.1 et Kahlua.
- **Modding avancé** : ModData et sauvegarde, options de bac à sable, menus clic droit, actions chronométrées, fenêtres ISUI, multijoueur (commandes client ↔ serveur), débogage, publication sur le Steam Workshop.
- **Projets guidés** : fouille des poubelles, horde à heure fixe, système de quêtes, minuteur de survie, commande multijoueur sécurisée.

## Bibliothèque de mods

12 mods complets, chacun avec tous ses fichiers (chemin exact dans le dossier du mod, bouton Copier), une version exécutable dans l'atelier et trois défis :

| Difficulté | Mods |
|---|---|
| Facile | Ration de survie, kit de réparation (craftRecipe), menu clic droit « Examiner » |
| Moyen | Réparer avec du ruban adhésif (action chronométrée), trait Noctambule (registres B42), départ équipé (options de bac à sable), distribution de butin, minuteur de survie avec record |
| Difficile | Journal de survie (fenêtre ISUI + ModData), horde nocturne (serveur → clients) |
| Expert | Système de quêtes, réserve commune multijoueur sécurisée |

## Le simulateur

Project Zomboid exécute ses mods avec **Kahlua**, un interpréteur **Lua 5.1** en Java. L'atelier utilise [Fengari](https://fengari.io) (Lua 5.3 en JavaScript, chargé depuis jsDelivr) et le ramène à Lua 5.1 :

- la syntaxe des Lua plus récents et du Luau de Roblox est refusée avant l'exécution, avec l'équivalent Lua 5.1 : `+=` et compagnie, `//`, `goto` et `::étiquette::`, `continue`, opérateurs bit à bit, interpolation avec accents graves, annotations de type, `for k, v in t do`, `!=`, `&&`, `||` ;
- les fonctions absentes de Lua 5.1 provoquent une erreur claire (`table.unpack`, `table.pack`, `math.type`…), `unpack` et `loadstring` sont globaux, et les nombres s'affichent comme dans Kahlua (`10 / 2` donne `5`).

Le simulateur (`src/sim_*.lua`) reproduit une version simplifiée de l'API du jeu : `Events` (OnGameBoot, OnGameStart, OnCreatePlayer, OnPlayerUpdate, OnTick, EveryOneMinute, EveryTenMinutes, EveryHours, EveryDays, OnZombieDead, OnNewGame, OnFill…ContextMenu, OnClientCommand, OnServerCommand, OnKeyPressed, distributions…), `getPlayer`, `IsoPlayer` (inventaire, `Say`, `setHaloNote`, `getStats():get(CharacterStat.X)`, `getBodyDamage`, `getModData`, traits, compétences), `ItemContainer` et `InventoryItem`, `ArrayList`, `ModData`, `SandboxVars`, `ZombRand`, `getText`, `getGameTime`, `isClient`/`isServer`, `sendClientCommand`/`sendServerCommand`, `ISBaseTimedAction` et `ISTimedActionQueue`, `ISContextMenu`, une interface ISUI (ISPanel, ISCollapsableWindow, ISButton, ISLabel, ISTextEntryBox, ISScrollingListBox, ISRichTextPanel, ISTickBox), `addZombiesInOutfit`, `addSound`, `ProceduralDistributions`, les registres de la Build 42 (`CharacterTrait.register`…).

Un mod s'écrit en plusieurs fichiers séparés par des lignes `--!fichier chemin`. Le moteur (`src/engine.js`) les range comme le jeu : `media/registries.lua`, puis `shared`, `client`, `server` (ordre alphabétique), les scripts de `media/scripts` (objets, `craftRecipe`, `character_trait_definition`), `media/sandbox-options.txt`, les traductions `media/lua/shared/Translate/XX/*.json` et `42/mod.info`, avec des avertissements pour les erreurs de structure ou les formats de la Build 41.

La vue isométrique montre une zone de 16 × 16 cases : une maison (frigo, comptoir), une caisse, une poubelle, le joueur et des zombies qui errent. Clic : propriétés ; clic droit : menu du monde ; panneau Inventaire : contenu, conteneur ouvert, recettes du mod (bouton Fabriquer) et menu clic droit de chaque objet. Barre de statistiques (santé, faim, soif, fatigue, panique), bulles `Say` et `setHaloNote`, fenêtres ISUI affichées et cliquables, touches du clavier transmises à `OnKeyPressed`, mode Temps réel, bouton **Sauver et recharger** (le Lua repart de zéro, les ModData restent) et vue agrandie.

Limites : pas de graphismes du jeu, de son ni de physique ; une minute de jeu par pas de simulation (OnTick et OnPlayerUpdate une fois par minute) ; en solo, `isClient()` et `isServer()` renvoient `false` et les commandes réseau sont livrées directement, comme dans le jeu.

## Utilisation

Ouvrir `index.html` dans un navigateur. Il charge l'interpréteur depuis jsDelivr et fonctionne tel quel sur GitHub Pages. La progression est enregistrée dans le navigateur (localStorage).

## Structure

```
index.html          page générée (ne pas modifier à la main)
build.py            assemble index.html (et local.html) à partir de src/
src/
  index.src.html    gabarit HTML + CSS
  sim_noyau.lua     simulateur : Lua 5.1, événements, objets Java, inventaire, ModData, sandbox, registres
  sim_monde.lua     simulateur : monde, joueur, zombies, temps, actions chronométrées, réseau, sauvegarde
  sim_ui.lua        simulateur : interface ISUI, menus contextuels, état affiché par la page
  engine.js         pont Fengari, contrôle de la syntaxe Lua 5.1, chargement des fichiers d'un mod
  lessons.js        bases du Lua et modding Project Zomboid
  more.js           introduction, rappels express, Lua intermédiaire et avancé
  modding.js        modding avancé
  projets.js        projets guidés
  expl.js           explication d'introduction par leçon et par niveau (−, =, +)
  voc.js            vocabulaire par leçon et par niveau (−, =, +)
  bibliotheque.js   bibliothèque de mods (fichiers, mise en place, défis)
  ui.js             interface : niveaux, sommaire, exercices, vue isométrique, inventaire, menus, lexique
tests/
  solutions.test.js    chaque solution réussit, chaque code de départ échoue, chaque exemple tourne, textes aux 3 niveaux
  bibliotheque.test.js exécute chaque mod avec des actions simulées (menus, boutons, recettes, zombies, temps, rechargement)
  ui_check.py          parcourt l'interface dans Chromium : 8 niveaux, encadrés, lexique, 38 exercices, menus, ISUI, 12 mods, mobile
```

## Développement

```bash
npm install                 # fengari pour les tests, fengari-web pour local.html
python3 build.py            # régénère index.html et local.html
npm test                    # solutions, codes de départ, exemples et mods de la bibliothèque
python3 tests/ui_check.py   # test de l'interface (Playwright + Chromium)
```

## Sources

Le contenu suit l'état du modding en décembre 2026 (Build 42 stable, version 42.22.2) : notes de version officielles de The Indie Stone, PZwiki (registres, traductions, scripts, création de traits), documentation des scripts (craftRecipe) et de l'API Java de Project Zomboid, et guides de la communauté.
