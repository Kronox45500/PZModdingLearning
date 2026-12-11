const EXPL={
'programmer':{
'-':`Imagine une recette de cuisine : chaque étape est une instruction, et si tu sautes une étape ou l'écris mal, le plat rate. Un programme est une recette pour l'ordinateur. Il la suit sans jamais improviser, et c'est pour ça qu'il faut écrire précisément.`,
'=':`Un mod Project Zomboid est un ensemble de fichiers Lua chargés par le jeu au démarrage. Chaque fichier s'exécute de haut en bas, puis le jeu appelle les fonctions que le mod a branchées sur ses événements.`,
'+':`Le moteur est en Java ; Lua sert de couche de script. Kahlua (interpréteur Lua 5.1 en Java) charge les fichiers des mods après ceux du jeu, dans le même état global, et expose une grande partie de l'API Java aux scripts.`},
'rappel-bases':{
'-':`Ce rappel regroupe tout ce qu'il faut savoir pour suivre la suite : les boîtes (variables), les décisions (if), les répétitions (boucles), les outils réutilisables (fonctions) et les listes (tables).`,
'=':`Typage dynamique, blocs fermés par end, tables comme unique structure de données (listes indexées à partir de 1 et dictionnaires), fonctions locales. Attention aux différences entre Lua 5.1 et les Lua plus récents.`,
'+':`Lua 5.1 : pas d'opérateurs composés, pas de //, de goto ni de bitops, unpack global, un seul type numérique (double). Les tables mêlent partie tableau et partie hachage ; # n'est fiable que sur une séquence sans trou.`},
'rappel-pz':{
'-':`Un mod, c'est un dossier rangé au bon endroit, avec une carte d'identité (mod.info), du code Lua qui attend que le jeu le prévienne (événements), et des fichiers texte pour les objets, les recettes et les traductions.`,
'=':`Arborescence 42/ + common/media, chargement shared → client → server, programmation événementielle via Events, objets Java manipulés par méthodes, données décrites en scripts et en JSON. Plus le Lua intermédiaire : tri, closures, motifs, modules.`,
'+':`Architecture « data-driven » : scripts .txt parsés côté Java, Lua pour la logique et l'UI. API Java exposée par Kahlua (listes 0-indexées, objets non extensibles), modules résolus par require relatif à media/lua/*, un seul _G partagé par tous les mods.`},
'premier-script':{
'-':`<code>print</code> est comme un talkie-walkie : tout ce que tu mets entre ses parenthèses est annoncé dans la console. Les guillemets disent à Lua « ceci est du texte, recopie-le tel quel ».`,
'=':`<code>print</code> est une fonction intégrée qui écrit dans la console (console.txt dans le jeu). Elle accepte plusieurs arguments séparés par des virgules. Les commentaires (<code>--</code>) servent à documenter ou à désactiver une ligne.`,
'+':`<code>print(...)</code> est variadique et appelle <code>tostring</code> sur chaque argument, séparés par une tabulation (un espace dans l'atelier). Pas de point-virgule obligatoire ni d'accolades : les blocs se ferment par <code>end</code>, et <code>--[[ ]]</code> sert de commentaire multiligne.`},
'variables':{
'-':`Une variable, c'est une boîte avec une étiquette. <code>local conserves = 3</code> veut dire : « prends une boîte, écris <i>conserves</i> dessus, et mets 3 dedans ». Tu peux ensuite regarder dans la boîte ou changer son contenu.`,
'=':`Une variable associe un nom à une valeur. En Lua, le type est porté par la valeur, pas par la variable (typage dynamique). Déclare toujours avec <code>local</code> pour limiter la portée au bloc courant.`,
'+':`Typage dynamique et fort : <code>number</code> (double 64 bits, un seul type en 5.1), <code>string</code> immuable, <code>boolean</code>, <code>nil</code>. Une globale non déclarée vaut <code>nil</code> sans erreur, donc <code>local</code> partout. Pas d'opérateurs composés en Lua 5.1, contrairement au Luau ou au C.`},
'conditions':{
'-':`Une condition, c'est un carrefour avec un panneau : « si la faim dépasse 0,8, va par là ; sinon, va par ici ». L'ordinateur pose la question, regarde la réponse (vrai ou faux) et prend un seul chemin.`,
'=':`<code>if</code> évalue une expression booléenne et exécute le premier bloc dont la condition est vraie. <code>elseif</code> enchaîne d'autres tests, <code>else</code> attrape tous les autres cas. Les opérateurs logiques court-circuitent.`,
'+':`Seuls <code>nil</code> et <code>false</code> sont falsy (0 et "" sont truthy). <code>and</code>/<code>or</code> renvoient un opérande, d'où l'idiome <code>x = x or defaut</code>. Pas d'opérateur ternaire : <code>a and b or c</code>, avec le piège quand b est falsy.`},
'boucles':{
'-':`Une boucle, c'est comme poser des planches sur une fenêtre : « recommence jusqu'à ce que ce soit fermé ». Au lieu d'écrire dix fois la même ligne, tu dis à l'ordinateur de la répéter.`,
'=':`<code>for</code> numérique pour un nombre de tours connu (bornes incluses), <code>while</code> pour répéter tant qu'une condition est vraie, <code>repeat ... until</code> pour tester à la fin. <code>break</code> interrompt la boucle.`,
'+':`Le <code>for</code> numérique évalue ses bornes une fois, et sa variable de contrôle est locale à la boucle. Pas de <code>continue</code> ni de <code>goto</code> en 5.1 : on imbrique un <code>if</code>. Dans un mod, une boucle infinie bloque le thread principal du jeu.`},
'fonctions':{
'-':`Une fonction, c'est une recette avec un nom. Tu l'écris une fois (« pour soigner : ajoute le bonus à la santé »), puis tu l'utilises autant de fois que tu veux en l'appelant par son nom.`,
'=':`Une fonction reçoit des paramètres, exécute son corps et peut renvoyer une valeur avec <code>return</code>. Les fonctions locales doivent être déclarées avant leur appel. Elles rendent le code lisible et testable.`,
'+':`Fonctions de première classe et closures lexicales. Les arguments manquants valent <code>nil</code>, les surnuméraires sont ignorés. <code>ZombRand(n)</code> est le générateur du jeu, renvoyant un entier dans [0, n[.`},
'tables':{
'-':`Une table, c'est un sac à dos à compartiments. Version liste : des compartiments numérotés (1, 2, 3…). Version dictionnaire : des compartiments avec des étiquettes (« nom », « jours »).`,
'=':`La table est un tableau associatif : clés numériques pour les listes (indexées à partir de 1), clés textuelles pour les enregistrements. <code>ipairs</code> parcourt une liste dans l'ordre, <code>pairs</code> parcourt toutes les clés.`,
'+':`Structure unique (hash + partie tableau). <code>#t</code> n'est fiable que sur une séquence sans trou. Passage par référence. Les listes Java renvoyées par le jeu (ArrayList) ne sont pas des tables : ni <code>#</code>, ni <code>ipairs</code>.`},
'structure-mod':{
'-':`Un mod, c'est une boîte que le jeu sait ouvrir : une étiquette dessus (mod.info, avec un nom et un identifiant), et dedans, des tiroirs rangés toujours au même endroit pour que le jeu trouve chaque chose.`,
'=':`Le jeu scanne <code>Zomboid/mods</code>, lit <code>42/mod.info</code> et monte le contenu de <code>common/</code> et de <code>42/</code> dans son système de fichiers virtuel. Les Lua se chargent par dossier (shared, client, server), puis par ordre alphabétique.`,
'+':`Système de fichiers en superposition : un chemin de mod identique à un chemin vanilla le remplace. <code>shared</code> et <code>client</code> se chargent au boot, <code>server</code> à l'initialisation d'une partie. L'<code>id</code> sert de clé aux dépendances (<code>require=</code>) et aux serveurs.`},
'b41-b42':{
'-':`Le jeu a changé de version, un peu comme une maison qu'on aurait réaménagée : les meubles sont presque les mêmes, mais beaucoup ont changé de pièce. Il faut savoir où ranger chaque chose dans la nouvelle maison.`,
'=':`La Build 42 a modifié la structure des mods, le format des traductions, les scripts d'objets et de recettes, et une partie de l'API Lua (traits, statistiques, création d'objets). Le code de la B41 doit être porté.`,
'+':`Refactors B42 : namespaced resources (ResourceLocation, registries) en 42.13, CharacterStat unifié, ItemType remplaçant Type, craftRecipe à entrées/sorties typées, traductions JSON en 42.15. Un mod double-build garde une racine B41 et un couple common/42.`},
'evenements':{
'-':`Ton mod est comme un veilleur qui attend des signaux. Il ne fait rien tout seul : quand le jeu crie « la partie commence ! » ou « un zombie est mort ! », il exécute la consigne qu'on lui a donnée pour ce signal.`,
'=':`Programmation événementielle : on enregistre des fonctions de rappel (callbacks) auprès du gestionnaire d'événements. Le jeu les appelle au bon moment avec des paramètres. On passe la référence de la fonction, pas son résultat.`,
'+':`Pattern observateur : <code>Events.X.Add(f)</code> enregistre un listener Lua dans le LuaEventManager Java ; <code>Remove</code> le retire. Les handlers d'<code>OnTick</code> et <code>OnPlayerUpdate</code> tournent à chaque frame : pas de travail lourd dedans.`},
'joueur':{
'-':`<code>getPlayer()</code> te donne une télécommande pour ton personnage. Chaque bouton est une méthode : <code>Say</code> le fait parler, <code>getStats</code> ouvre son carnet de santé (faim, soif, fatigue).`,
'=':`IsoPlayer est un objet Java exposé à Lua. On appelle ses méthodes avec deux-points (qui passent l'objet en premier argument). Les statistiques passent par l'objet Stats et l'énumération CharacterStat.`,
'+':`Proxy Java : méthodes résolues par réflexion, pas de champs Lua ajoutables. B42 : <code>Stats:get/set/add(CharacterStat)</code> remplace les getters par statistique. <code>getSpecificPlayer(i)</code> pour l'écran partagé.`},
'inventaire':{
'-':`L'inventaire est une caisse. Tu peux y mettre un objet (<code>AddItem</code>), demander s'il contient quelque chose (<code>contains</code>) ou compter. Mais pour faire le tour de la caisse objet par objet, on commence à compter à zéro.`,
'=':`ItemContainer gère une collection d'InventoryItem. <code>getItems()</code> renvoie une ArrayList Java : on la parcourt avec <code>size()</code> et <code>get(i)</code>, de 0 à size() − 1. Les objets se désignent par leur type complet « Module.Type ».`,
'+':`Les collections Java ne sont pas des tables Lua : indexation 0, pas de <code>#</code> ni d'<code>ipairs</code>, et on évite de les modifier pendant l'itération (copier d'abord dans une table). <code>contains</code> accepte le type court ou complet.`},
'scripts-objets':{
'-':`Un objet du jeu, c'est une fiche descriptive : son nom, son poids, s'il se mange… On ne l'écrit pas en Lua mais dans une fiche texte que le jeu lit au démarrage.`,
'=':`Les scripts sont des fichiers de données déclaratifs : un module (espace de noms) et des blocs item avec des propriétés clé = valeur. Le nom affiché est une traduction séparée, ce qui permet plusieurs langues.`,
'+':`DSL « zedscript » parsé en Java (ScriptManager). Séparation données/logique : les propriétés deviennent des champs de l'Item script, instancié en InventoryItem. B42 : <code>ItemType</code> enregistré dans un registre, noms via <code>ItemName.json</code>.`},
'recettes':{
'-':`Une recette, c'est un plan d'atelier : « prends un drap, garde ton couteau, et tu obtiens 4 bandes de tissu ». Le jeu affiche le plan dans le menu d'artisanat quand tu as tout ce qu'il faut.`,
'=':`craftRecipe décrit des entrées (consommées ou gardées), des sorties, une durée, une animation et un lieu de fabrication (Tags). Les entrées peuvent cibler un objet précis ou un tag partagé par plusieurs objets.`,
'+':`Graphe d'artisanat déclaratif : entrées typées (item, tags, fluides), modificateurs (<code>mode:keep</code>, <code>flags[...]</code>), callbacks Lua (OnCreate), XP par compétence. Les tags découplent les recettes des types d'objets.`},
'traductions':{
'-':`Au lieu d'écrire « Bienvenue » directement dans ton code, tu écris une étiquette (<code>IGUI_MonMod_Bienvenue</code>). Le jeu regarde dans le dictionnaire de la langue du joueur et remplace l'étiquette par le bon texte.`,
'=':`Internationalisation par clés : les textes sont externalisés dans des fichiers JSON par langue. <code>getText(cle, ...)</code> résout la clé, avec repli sur l'anglais, et remplace les paramètres <code>%1</code>, <code>%2</code>.`,
'+':`Fichiers JSON plats chargés au boot (non rechargés à chaud), nom de fichier et préfixe de clé imposés par type. Clé absente : repli EN, puis la clé brute. Pense aux collisions : clés préfixées par le nom du mod.`},
'tables-avancees':{
'-':`Une table peut contenir d'autres tables, comme une caisse qui contient des boîtes étiquetées. Et deux étiquettes peuvent désigner la même caisse : si tu changes ce qu'il y a dedans, les deux le voient.`,
'=':`Tables imbriquées pour structurer les données, tri avec une fonction de comparaison, concaténation de listes de chaînes, et sémantique de référence : l'affectation ne copie pas.`,
'+':`<code>table.sort</code> (non stable) attend un ordre strict ; <code>table.concat</code> est en O(n) contre O(n²) pour des <code>..</code> en boucle. Copie superficielle par <code>pairs</code> ; la copie profonde doit gérer les cycles.`},
'fonctions-avancees':{
'-':`Une fonction peut se souvenir de choses, comme un compteur de munitions qui garde son nombre entre deux tirs. Chaque compteur fabriqué a sa propre mémoire.`,
'=':`Les fonctions sont des valeurs de première classe. Les closures capturent les variables locales de leur portée. Les fonctions variadiques acceptent un nombre quelconque d'arguments via <code>...</code>.`,
'+':`Upvalues partagées entre closures d'une même portée. Retours multiples tronqués hors dernière position. En 5.1 : <code>unpack</code> global, <code>select('#', ...)</code>, pas de <code>table.pack</code>.`},
'chaines':{
'-':`Un texte est une suite de lettres. On peut le mettre en majuscules, en découper un morceau, chercher un mot dedans, ou remplacer un mot par un autre.`,
'=':`Les chaînes sont immuables et partagent une métatable : <code>s:upper()</code> appelle <code>string.upper(s)</code>. Les motifs Lua (classes <code>%d %a %s</code>, quantificateurs, captures) servent à chercher et à découper.`,
'+':`Motifs Lua : pas de regex complètes (ni alternance ni quantificateurs sur des groupes). <code>%</code> échappe les caractères magiques, <code>-</code> est le quantificateur paresseux. <code>find</code> avec <code>plain = true</code> pour une recherche littérale.`},
'modules':{
'-':`Plutôt que tout écrire sur une seule page, tu fais des fiches : une fiche « outils », une fiche « butin ». Quand tu as besoin d'une fiche, tu la demandes avec <code>require</code>, et le jeu te la prête.`,
'=':`Un module est un fichier qui renvoie une table. <code>require</code> l'exécute une seule fois et met le résultat en cache. On limite les globales à une table par mod pour éviter les conflits.`,
'+':`<code>require</code> résout un chemin relatif à media/lua/{shared,client,server}, mémoïse dans une table de modules, et permet de forcer l'ordre de chargement. Espace global unique pour tous les mods : namespacing obligatoire.`},
'metatables':{
'-':`Une métatable, c'est un mode d'emploi caché accroché à une table. Il dit quoi faire dans les cas spéciaux : quand on additionne deux tables, quand on cherche une case vide, quand on veut l'afficher.`,
'=':`La métatable définit des métaméthodes (<code>__index</code>, <code>__add</code>, <code>__tostring</code>…) qui personnalisent le comportement des opérateurs et des accès. C'est la base de l'héritage et des valeurs par défaut.`,
'+':`Équivalent de la surcharge d'opérateurs et des prototypes JavaScript. <code>__index</code> peut être une table (chaîne de prototypes) ou une fonction (accès calculé). <code>rawget</code>/<code>rawset</code> contournent les métaméthodes.`},
'poo':{
'-':`Une classe, c'est un moule. <code>Survivant:new("Kate")</code> fabrique un survivant à partir du moule. Une classe dérivée, c'est un moule modifié : un pompier est un survivant, avec quelque chose en plus.`,
'=':`Programmation orientée objet par prototypes : une table-classe sert de <code>__index</code> à ses instances. <code>derive</code> crée une sous-classe, <code>new</code> une instance, et on appelle la méthode du parent explicitement.`,
'+':`Héritage prototypal via chaîne de <code>__index</code>, sucre syntaxique <code>:</code> pour self. Pas de super : appel explicite <code>Parent.methode(self, ...)</code>. Toute l'UI et les actions du jeu suivent ce modèle (ISBaseObject).`},
'erreurs':{
'-':`Une erreur, c'est un panneau « route coupée » : le code s'arrête net. <code>pcall</code> est un filet de sécurité : il essaie, et s'il y a une erreur, il te le dit au lieu de tout arrêter.`,
'=':`<code>error</code> lève une erreur, <code>pcall</code> l'intercepte et renvoie un statut. Dans un mod, le jeu journalise l'erreur et continue, mais la fonction est interrompue : le code défensif (tester nil) évite les états incohérents.`,
'+':`Équivalent de try/catch : <code>pcall</code> renvoie (false, message) ; <code>error</code> peut lever n'importe quelle valeur, avec un niveau pour la position. Préfère la validation en amont : une exception dans un handler de frame se répète à chaque tick.`},
'lua51':{
'-':`Il existe plusieurs versions de Lua, comme plusieurs dialectes d'une même langue. Project Zomboid parle un Lua un peu ancien : certains mots modernes qu'on trouve en ligne, il ne les comprend pas.`,
'=':`Kahlua implémente Lua 5.1 : il manque les ajouts des versions suivantes (opérateurs, goto, bibliothèques). Les objets Java ont leurs propres règles : listes indexées à 0, méthodes avec deux-points, pas de nouveaux champs.`,
'+':`Lua 5.1 sur la JVM : un seul type numérique (double), pas d'entiers 64 bits ni de bitops, pas d'utf8 ni d'io, sandbox du système de fichiers. Interop Java par réflexion, avec égalité par identité.`},
'moddata':{
'-':`Quand tu quittes la partie, le jeu oublie tout ce que ton mod avait en tête. Les ModData sont un carnet que le jeu range dans la sauvegarde : ce que tu y écris, tu le retrouves au prochain chargement.`,
'=':`Les ModData sont des tables Lua sérialisées avec la sauvegarde, attachées à un objet (joueur, objet, case) ou globales. Elles n'acceptent que des valeurs simples. On les initialise paresseusement avec <code>or</code>.`,
'+':`Persistance par sérialisation de KahluaTable : types primitifs et tables uniquement, pas de références d'objets. Les ModData globales se synchronisent explicitement en MP (transmit/request, OnReceiveGlobalModData).`},
'sandbox':{
'-':`Les options de bac à sable sont les réglages qu'on choisit avant de commencer une partie. Ton mod peut ajouter ses propres curseurs et cases à cocher, et ton code lit ensuite ce que le joueur a choisi.`,
'=':`<code>sandbox-options.txt</code> déclare des options typées avec bornes et valeur par défaut ; le jeu les affiche, les sauvegarde par partie et les expose dans <code>SandboxVars</code>. Les libellés passent par Sandbox.json.`,
'+':`Configuration déclarative par monde, synchronisée du serveur vers les clients en MP. Les options sont lues à l'exécution via SandboxVars.Module.Nom ; une option enum stocke un index à partir de 1.`},
'menus-contextuels':{
'-':`Avant d'afficher un menu clic droit, le jeu demande aux mods : « vous voulez ajouter quelque chose ? ». Ton mod répond en ajoutant une ligne, et dit quoi faire quand le joueur clique dessus.`,
'=':`Les événements OnFill*ContextMenu passent le menu en construction ; <code>addOption</code> ajoute une entrée avec une cible, un callback et des paramètres. Les objets d'inventaire peuvent arriver seuls ou en piles.`,
'+':`Hook d'extension du menu : on reçoit le ISContextMenu et on l'enrichit. Callback invoqué avec (cible, params...). Gérer les deux formes (InventoryItem ou table de pile) et le paramètre <code>test</code> du menu monde.`},
'actions-chronometrees':{
'-':`Une action chronométrée, c'est une tâche avec un sablier : le personnage commence, la barre se remplit, et à la fin seulement le résultat arrive. Si on l'interrompt, rien ne se passe.`,
'=':`Une timed action est une classe dérivée d'ISBaseTimedAction avec un cycle de vie : isValid, start, update, stop, perform. Elle est placée dans la file d'actions du personnage, qui les exécute une par une.`,
'+':`Machine à états pilotée par Java (LuaTimedActionNew) qui appelle les hooks Lua. B42 : durée via getDuration, logique autoritaire dans complete() côté serveur, classe globale pour la résolution réseau.`},
'interface-isui':{
'-':`Une fenêtre, c'est un tableau d'affichage : tu y accroches des étiquettes et des boutons. Le jeu redessine le tableau sans arrêt, et ta fenêtre peut changer ses étiquettes à chaque fois.`,
'=':`ISUI est une bibliothèque de composants Lua (fenêtres, boutons, libellés, listes) basée sur le modèle derive/new. On crée les enfants dans createChildren, on met à jour dans update et on dessine dans render.`,
'+':`Arbre de composants en mode retenu, wrappers Lua d'UIElement Java. Cycle : initialise → instantiate/createChildren → update/prerender/render par frame. Callbacks de boutons en (target, button).`},
'multijoueur':{
'-':`En multijoueur, il y a un chef (le serveur) et des joueurs (les clients). Un joueur ne fait pas les choses importantes lui-même : il envoie une demande au chef, qui vérifie et décide.`,
'=':`Architecture client-serveur : le client envoie des commandes (module, commande, arguments), le serveur les traite dans OnClientCommand et répond. Le serveur fait autorité et revalide toutes les données reçues.`,
'+':`RPC par messages sérialisés (tables de primitives), dispatch par module. Modèle d'autorité serveur : zéro confiance dans le payload client, validation des types, bornes, ressources et fréquence (rate limiting).`},
'debogage':{
'-':`Déboguer, c'est jouer au détective : la console te donne des indices (le fichier, la ligne, le message). Tu ajoutes des <code>print</code> pour voir ce qui se passe, et tu corriges un problème à la fois.`,
'=':`Le mode -debug donne accès aux outils de développement, la console.txt aux traces et piles d'appels, et le rechargement Lua au cycle rapide modifier-tester. On lit la première erreur, puis on isole par journalisation.`,
'+':`Traces Kahlua (attempted index / tried to call nil) avec pile d'appels, rechargement à chaud limité (fichiers existants, handlers dupliqués), traductions non rechargées. Journalisation préfixée et conditionnelle.`},
'workshop':{
'-':`Publier un mod, c'est l'emballer pour l'offrir : on le range dans un carton (le dossier Workshop), on colle une étiquette (titre, image, description), et Steam s'occupe de le livrer aux autres joueurs.`,
'=':`La publication passe par l'outil Workshop du jeu, qui lit une structure Contents/mods et un preview.png, puis crée workshop.txt avec l'identifiant Steam. Le mod garde son propre id, distinct de l'identifiant Workshop.`,
'+':`Deux identifiants : Workshop ID (UGC Steam) pour WorkshopItems=, mod id pour Mods=. Versionnage via versionMin et notes de mise à jour ; tests sans autres mods pour isoler les conflits.`},
'projet-fouille':{
'-':`On assemble quatre pièces déjà vues : un clic droit sur la poubelle, une action qui prend du temps, un tirage au sort, et un petit mot laissé sur la poubelle pour se souvenir qu'on l'a fouillée.`,
'=':`Menu monde + action chronométrée + tirage pondéré + ModData d'objet. Le tirage pondéré parcourt une liste cumulative ; la ModData de l'IsoObject persiste l'état de la fouille.`,
'+':`Échantillonnage par poids cumulés en O(n). État porté par l'objet du monde plutôt que par le joueur, donc partagé entre joueurs en MP (avec transmitModData côté serveur).`},
'projet-horde':{
'-':`Le mod regarde l'horloge : toutes les deux heures, il fait apparaître des zombies pas loin et fait du bruit pour les attirer. Les réglages (combien, tous les combien) se choisissent avant la partie.`,
'=':`Événement horaire, compteur persistant en ModData globale, options sandbox pour la configuration, et fonctions du monde (apparition et bruit). Code côté serveur pour qu'il ne s'exécute qu'une fois en MP.`,
'+':`Planification sur événement d'horloge avec état persistant (modulo), autorité serveur pour la mutation du monde, paramètres exposés en sandbox pour l'équilibrage sans modifier le code.`},
'projet-quetes':{
'-':`Les quêtes sont écrites sur une liste fixe ; le carnet du joueur (ModData) note seulement où il en est. Quand une quête est finie, on coche la case pour ne jamais redonner la récompense.`,
'=':`Séparation données/état : définitions en table Lua, progression en ModData du joueur. Mise à jour sur événements, garde d'idempotence (flag fini) pour la récompense.`,
'+':`Modèle déclaratif + état sérialisé minimal (compatible avec l'évolution du mod), transitions idempotentes, extensibilité par type de quête (tuer, porter) via dispatch.`},
'projet-minuteur':{
'-':`Une petite fenêtre qui affiche depuis combien de temps tu survis. Le mod note l'heure de départ dans le carnet du joueur et calcule la différence à chaque fois.`,
'=':`Fenêtre ISUI dérivée avec libellé mis à jour dans update et liste de repères. Temps du monde via GameTime, conversion heures décimales vers heures et minutes, formatage avec string.format.`,
'+':`Rendu piloté par l'état (update par frame), horodatage en temps de jeu persistant, formatage <code>%02d</code>. Le composant liste expose ses éléments via <code>items</code>.`},
'projet-commande':{
'-':`Le joueur demande un échange au serveur, comme on demande au guichet. Le guichetier vérifie tout : la demande a-t-elle du sens ? As-tu vraiment ce que tu donnes ? N'es-tu pas déjà passé il y a deux minutes ?`,
'=':`Commande client-serveur avec validation complète côté serveur : type et bornes des arguments, ressources lues dans l'inventaire réel, délai par joueur en ModData, réponse systématique au client.`,
'+':`Défense en profondeur : validation de schéma, contrôle d'autorisation sur l'état serveur, rate limiting par horodatage en temps de jeu, réponses explicites. Le client n'est qu'une interface.`}
};
