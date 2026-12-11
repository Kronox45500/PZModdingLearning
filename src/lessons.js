const LESSONS=[
/* ═══════════════ LES BASES DU LUA ═══════════════ */
{id:'premier-script',mod:'Les bases du Lua',t:'Ton premier script',
h:`<p>Project Zomboid est écrit en Java, mais presque tout ce qu'on voit à l'écran (menus, fenêtres, actions, réglages) est piloté par des fichiers <b>Lua</b>. Le jeu les fait tourner avec <b>Kahlua</b>, un interpréteur de <b>Lua 5.1</b>. Un mod ajoute simplement ses propres fichiers Lua à ceux du jeu.</p>
<p>Un script est une liste d'instructions exécutées <b>de haut en bas</b>, une ligne après l'autre. La première à connaître est <code>print</code> : elle écrit un message dans la console du jeu, le fichier <b>console.txt</b> (à droite dans l'atelier). C'est ton meilleur outil pour comprendre ce que fait ton mod : en cas de doute, affiche la valeur !</p>
<pre>print("Salut !")   -- affiche : Salut !
print(2 + 3)       -- affiche : 5</pre>
<p>Tout ce qui suit <code>--</code> est un <b>commentaire</b> : Lua l'ignore, il sert à expliquer ton code. Pour écrire sur plusieurs lignes : <code>--[[ ... ]]</code>.</p>
<p>Le texte doit toujours être entre guillemets. Sans guillemets, Lua croit que c'est le nom d'une variable. Chaque ligne de la console commence par l'heure du jeu : la partie de l'atelier démarre le 9 juillet 1993 à 9 h, comme dans Project Zomboid.</p>`,
ex:`-- Mon premier script
print("Salut, survivant !")
print(10 * 4)   -- Lua sait calculer
-- print("Cette ligne est ignorée")`,
x:{c:`Affiche deux messages, dans cet ordre : <code>Bonjour Knox County !</code> puis <code>Je prépare mon premier mod</code>.`,
code:`-- Écris tes deux print ici
`,out:['Bonjour Knox County','premier mod'],ind:`Une ligne par message : <code>print("...")</code>. N'oublie pas les guillemets et les parenthèses.`,
sol:`print("Bonjour Knox County !")
print("Je prépare mon premier mod")`}},

{id:'variables',mod:'Les bases du Lua',t:'Variables et types',
h:`<p>Une <b>variable</b> est une boîte avec un nom, dans laquelle on range une valeur. On la crée avec <code>local</code>.</p>
<pre>local nom = "Kate"         -- string : du texte
local conserves = 3        -- number : un nombre
local blesse = false       -- boolean : true ou false
local arme = nil           -- nil : « rien du tout »</pre>
<p>On change la valeur à tout moment : <code>conserves = conserves - 1</code>. Attention, Lua 5.1 n'a <b>pas</b> de raccourci <code>-=</code> ou <code>+=</code> (ceux-là viennent du Luau de Roblox) : l'atelier, comme le jeu, refuse ce code.</p>
<p>Pour coller du texte, on utilise <code>..</code> (la concaténation) : <code>"Conserves : " .. conserves</code>. Les nombres se collent sans problème ; pour un booléen ou <code>nil</code>, passe par <code>tostring(valeur)</code>.</p>
<p>Un nom de variable contient des lettres sans accent, des chiffres et <code>_</code>, ne commence pas par un chiffre, et les majuscules comptent : <code>Faim</code> et <code>faim</code> sont deux variables différentes. <code>type(x)</code> te donne le type d'une valeur. En Lua 5.1, il n'y a qu'un seul type de nombre : <code>10 / 4</code> donne <code>2.5</code> et <code>10 / 2</code> donne <code>5</code>.</p>`,
ex:`local nom = "Kate"
local conserves = 3
local blesse = false

conserves = conserves - 1
print(nom .. " a " .. conserves .. " conserves")
print("Blessée : " .. tostring(blesse))
print(type(conserves), type(nom), type(blesse))
print(10 / 4, 10 / 2)`,
x:{c:`Kate a 3 conserves et en trouve 2 dans une cuisine. Ajoute 2 à <code>conserves</code>, puis affiche exactement <code>Kate a 5 conserves</code> en utilisant les variables.`,
code:`local nom = "Kate"
local conserves = 3

-- Ajoute 2 conserves ici

-- Affiche le message ici
`,out:['^Kate a 5 conserves$'],src:[['conserves\\s*=\\s*conserves\\s*\\+','Mets à jour la variable : conserves = conserves + 2'],['nom\\s*\\.\\.','Utilise la variable nom dans ton message (nom .. " a " ...)']],ind:`<code>conserves = conserves + 2</code>, puis <code>print(nom .. " a " .. conserves .. " conserves")</code>. Attention aux espaces dans les guillemets.`,
sol:`local nom = "Kate"
local conserves = 3

conserves = conserves + 2

print(nom .. " a " .. conserves .. " conserves")`}},

{id:'conditions',mod:'Les bases du Lua',t:'Conditions',
h:`<p>Un mod prend sans arrêt des décisions : le joueur a-t-il faim ? Porte-t-il un marteau ? Le zombie est-il mort ? C'est le rôle de <code>if</code>.</p>
<pre>if sante &lt;= 0 then
  print("Mort")
elseif sante &lt; 30 then
  print("Gravement blessé")
else
  print("Ça va")
end</pre>
<p>Les comparaisons : <code>==</code> égal, <code>~=</code> différent (pas <code>!=</code> !), <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code>, <code>&gt;=</code>. On combine avec <code>and</code>, <code>or</code> et <code>not</code>.</p>
<p>Piège classique : <code>=</code> range une valeur, <code>==</code> compare. Et en Lua, seules <code>false</code> et <code>nil</code> sont « fausses » : <code>0</code> et <code>""</code> comptent comme vrais.</p>
<p>Dans Project Zomboid, la faim, la soif et la fatigue sont des nombres entre <b>0</b> (tout va bien) et <b>1</b> (maximum). Tu vas souvent écrire des conditions sur ces valeurs.</p>`,
ex:`local faim = 0.35
local aDeLaNourriture = true

if faim >= 0.5 and aDeLaNourriture then
  print("Je mange quelque chose")
elseif faim >= 0.5 then
  print("Il faut trouver à manger")
else
  print("Pas faim pour l'instant")
end`,
x:{c:`Avec <code>faim = 0.6</code>, écris une condition : à partir de 0.8 affiche <code>Tu meurs de faim !</code>, à partir de 0.5 affiche <code>Tu as faim</code>, sinon <code>Rassasié</code>.`,
code:`local faim = 0.6

-- Ta condition ici
`,out:['^Tu as faim$'],src:[['elseif','Utilise if, elseif et else : un seul bloc de conditions']],ind:`Teste d'abord <code>faim &gt;= 0.8</code>, puis <code>elseif faim &gt;= 0.5</code>, puis <code>else</code>. Un seul <code>end</code> à la fin.`,
sol:`local faim = 0.6

if faim >= 0.8 then
  print("Tu meurs de faim !")
elseif faim >= 0.5 then
  print("Tu as faim")
else
  print("Rassasié")
end`}},

{id:'boucles',mod:'Les bases du Lua',t:'Boucles',
h:`<p>Une boucle répète du code. Indispensable pour donner 10 clous, parcourir un inventaire ou compter les zombies autour du joueur.</p>
<pre>for i = 1, 5 do        -- i vaut 1, 2, 3, 4, 5
  print(i)
end

for i = 10, 0, -2 do   -- de 10 à 0, par pas de -2
  print(i)
end</pre>
<p><code>while</code> répète tant qu'une condition est vraie ; <code>repeat ... until</code> teste à la fin. <code>break</code> sort immédiatement de la boucle. Lua 5.1 n'a <b>pas</b> de <code>continue</code> : pour sauter la fin d'un tour, entoure-la d'un <code>if ... end</code>.</p>
<pre>for i = 1, 10 do
  if i % 2 == 0 then   -- % : le reste de la division
    print(i .. " est pair")
  end
end</pre>
<p>Attention aux boucles infinies : dans Project Zomboid, une boucle <code>while true do</code> qui ne s'arrête jamais <b>fige tout le jeu</b>. Pour faire quelque chose « régulièrement », on utilise un événement du jeu (tu verras ça bientôt), jamais une boucle sans fin.</p>`,
ex:`for i = 1, 3 do
  print("Barricade n°" .. i .. " posée")
end

local planches = 5
while planches > 0 do
  print("Il reste " .. planches .. " planches")
  planches = planches - 2
end
print("Plus de planches")`,
x:{c:`La horde approche ! Fais un compte à rebours de 5 à 1 avec une boucle <code>for</code> (un nombre par ligne), puis affiche <code>La horde arrive !</code>.`,
code:`-- Compte à rebours de 5 à 1, puis "La horde arrive !"
`,out:['^5$','^4$','^3$','^2$','^1$','horde arrive'],src:[['\\bfor\\b','Utilise une boucle for']],ind:`Une boucle peut descendre : <code>for i = 5, 1, -1 do</code>. Le <code>print("La horde arrive !")</code> se place après le <code>end</code>.`,
sol:`for i = 5, 1, -1 do
  print(i)
end
print("La horde arrive !")`}},

{id:'fonctions',mod:'Les bases du Lua',t:'Fonctions',
h:`<p>Une <b>fonction</b> est un morceau de code avec un nom, que l'on peut réutiliser. Elle reçoit des <b>paramètres</b> et peut <b>renvoyer</b> un résultat avec <code>return</code>.</p>
<pre>local function soigner(sante, bonus)
  return sante + bonus
end

print(soigner(40, 25))   -- 65</pre>
<p>Dans un mod, presque tout passe par des fonctions : ce qui se passe au début de la partie, quand un zombie meurt, quand on clique sur une option du menu… On écrit la fonction, puis on la confie au jeu, qui l'appellera au bon moment.</p>
<p>Déclare tes fonctions <b>avant</b> de les appeler. <code>math.max(a, b)</code>, <code>math.min</code>, <code>math.floor</code> (arrondi vers le bas) et <code>math.random(1, 6)</code> sont toutes prêtes. Dans Project Zomboid, on préfère <code>ZombRand(n)</code> pour le hasard : il renvoie un nombre entier entre 0 et n − 1.</p>`,
ex:`local function saluer(nom)
  print("Bienvenue à Muldraugh, " .. nom .. " !")
end

local function poidsTotal(nombre, poidsUnitaire)
  return nombre * poidsUnitaire
end

saluer("Kate")
print("10 planches pèsent " .. poidsTotal(10, 2) .. " kg")
print("Dé : " .. (ZombRand(6) + 1))`,
x:{c:`Complète <code>degats(sante, coup)</code> : elle renvoie la santé restante après le coup, sans jamais descendre sous 0.`,
code:`local function degats(sante, coup)
  -- calcule la santé restante ici
end

print(degats(100, 30)) -- doit afficher 70
print(degats(20, 50))  -- doit afficher 0
`,out:['^70$','^0$'],ind:`<code>return math.max(sante - coup, 0)</code> renvoie le plus grand des deux nombres.`,
sol:`local function degats(sante, coup)
  return math.max(sante - coup, 0)
end

print(degats(100, 30))
print(degats(20, 50))`}},

{id:'tables',mod:'Les bases du Lua',t:'Tables',
h:`<p>La <b>table</b> est la seule structure de données de Lua. Elle sert de liste… ou de dictionnaire.</p>
<pre>local sac = {"Hache", "Bandage"}
print(sac[1])                -- Hache : on compte à partir de 1 !
print(#sac)                  -- 2 éléments
table.insert(sac, "Allumettes") -- ajoute à la fin
table.remove(sac, 1)         -- retire le premier</pre>
<p>Pour parcourir une liste dans l'ordre : <code>for i, objet in ipairs(liste) do</code>.</p>
<p>Un dictionnaire associe des clés à des valeurs : <code>local survivant = {nom = "Kate", jours = 4}</code>, puis <code>survivant.jours</code>. On le parcourt avec <code>pairs</code> (l'ordre n'est pas garanti).</p>
<p>Les tables Lua sont partout dans un mod : listes de butin, réglages, données sauvegardées. Mais attention, quand le jeu te donne une <b>liste Java</b> (l'inventaire, par exemple), elle se parcourt autrement : tu le verras dans la leçon sur l'inventaire.</p>`,
ex:`local butin = {"Planche", "Clous", "Marteau"}
print(butin[1])   -- Planche
print(#butin)     -- 3

local survivant = {nom = "Kate", jours = 4}
survivant.jours = survivant.jours + 1
for cle, valeur in pairs(survivant) do
  print(cle, valeur)
end`,
x:{c:`Ajoute <code>"Conserve"</code> au sac, affiche <code>3 objets</code>, puis chaque objet sous la forme <code>1 : Hache</code>.`,
code:`local sac = {"Hache", "Bandage"}

-- 1. Ajoute "Conserve"

-- 2. Affiche le nombre d'objets (ex : "3 objets")

-- 3. Affiche chaque objet : "1 : Hache"
`,out:['^3 objets$','^1 : Hache$','^2 : Bandage$','^3 : Conserve$'],ind:`<code>table.insert</code>, puis <code>#sac .. " objets"</code>, puis <code>for i, objet in ipairs(sac) do</code>.`,
sol:`local sac = {"Hache", "Bandage"}

table.insert(sac, "Conserve")

print(#sac .. " objets")

for i, objet in ipairs(sac) do
  print(i .. " : " .. objet)
end`}},

/* ═══════════════ MODDER PROJECT ZOMBOID ═══════════════ */
{id:'structure-mod',mod:'Modder Project Zomboid',t:"L'anatomie d'un mod",
h:`<p>Un mod est un <b>dossier</b> rangé dans <code>Zomboid/mods/</code>, dans ton dossier utilisateur (sous Windows : <code>C:\\Users\\Toi\\Zomboid\\mods</code>). Le jeu le détecte au démarrage, sans passer par Steam. Depuis la Build 42, il a cette forme :</p>
<pre>MonMod/
├── 42/
│   ├── mod.info          la carte d'identité du mod
│   └── poster.png        l'image de la liste des mods (256 × 256)
└── common/
    └── media/
        ├── lua/
        │   ├── shared/   chargé en premier, partout
        │   ├── client/   chargé ensuite : interface, menus, actions
        │   └── server/   chargé au lancement d'une partie
        ├── scripts/      objets et recettes (fichiers .txt)
        └── lua/shared/Translate/   les traductions</pre>
<p><code>mod.info</code> est un simple fichier texte de lignes <code>clé=valeur</code>. Seuls <code>name</code> et <code>id</code> sont obligatoires ; <code>id</code> doit être unique, sans espace, car les serveurs et les autres mods s'en servent.</p>
<pre>name=Mon premier mod
id=MonPremierMod
description=Ajoute un message dans la console.
poster=poster.png
versionMin=42.0</pre>
<p><b>Ordre de chargement</b> : tous les fichiers de <code>shared/</code>, puis ceux de <code>client/</code>, puis, au lancement d'une partie, ceux de <code>server/</code>. Dans un dossier, c'est l'ordre alphabétique. Un fichier de mod qui porte <b>le même chemin</b> qu'un fichier du jeu le remplace : préfixe toujours tes noms de fichiers (<code>MonMod_Menu.lua</code>).</p>
<p>Dans l'atelier, tu écris tout le mod dans l'éditeur : chaque fichier commence par une ligne <code>--!fichier chemin</code>. Sans ces lignes, ton code est traité comme un seul fichier <code>media/lua/client/atelier.lua</code>. L'onglet <b>Fichiers du mod</b> montre ce que l'atelier a chargé.</p>`,
ex:`--!fichier MonPremierMod/42/mod.info
name=Mon premier mod
id=MonPremierMod
description=Mon tout premier mod Project Zomboid.
poster=poster.png
versionMin=42.0
--!fichier MonPremierMod/common/media/lua/shared/MonPremierMod_Config.lua
print("[MonPremierMod] shared : chargé en premier")
--!fichier MonPremierMod/common/media/lua/client/MonPremierMod_Client.lua
print("[MonPremierMod] client : chargé ensuite")
--!fichier MonPremierMod/common/media/lua/server/MonPremierMod_Serveur.lua
print("[MonPremierMod] server : chargé au lancement de la partie")`,
x:{c:`Écris un mod complet avec deux fichiers : <code>SurvieKit/42/mod.info</code> (avec <code>id=SurvieKit</code> et un <code>name</code>), et un fichier client <code>SurvieKit/common/media/lua/client/SurvieKit_Main.lua</code> qui affiche <code>SurvieKit chargé</code>.`,
code:`--!fichier SurvieKit/42/mod.info
-- écris ici les lignes name=... et id=...

--!fichier SurvieKit/common/media/lua/client/SurvieKit_Main.lua
-- affiche "SurvieKit chargé"
`,out:['SurvieKit chargé'],src:[['--!fichier\\s+SurvieKit/42/mod\\.info','Le fichier mod.info doit être dans SurvieKit/42/'],['--!fichier\\s+SurvieKit/common/media/lua/client/SurvieKit_Main\\.lua','Le fichier Lua doit être SurvieKit/common/media/lua/client/SurvieKit_Main.lua'],['\\bname\\s*=','Il manque la ligne name=... dans mod.info']],
lua:`verifier(__S.MODINFO and __S.MODINFO.id == "SurvieKit", "mod.info doit contenir la ligne id=SurvieKit (sans espace)")`,
ind:`Dans mod.info, deux lignes sans guillemets : <code>name=Survie Kit</code> et <code>id=SurvieKit</code>. Les commentaires <code>--</code> n'existent pas dans mod.info : supprime-les. Dans le fichier Lua : <code>print("SurvieKit chargé")</code>.`,
sol:`--!fichier SurvieKit/42/mod.info
name=Survie Kit
id=SurvieKit
description=Mon kit de survie.
versionMin=42.0
--!fichier SurvieKit/common/media/lua/client/SurvieKit_Main.lua
print("SurvieKit chargé")`}},

{id:'b41-b42',mod:'Modder Project Zomboid',t:'Build 41 ou Build 42 ?',
h:`<p>Project Zomboid avance par « builds ». La <b>Build 42</b> est sortie en version instable en décembre 2024, puis est devenue la version <b>stable</b> avec la 42.20 le 29 juillet 2026 ; en décembre 2026, la version stable est la <b>42.22.2</b>. La Build 41 reste jouable pour les anciennes parties, mais ses mods ne se chargent pas en Build 42. Ce site enseigne la Build 42, et signale les différences.</p>
<ul>
<li><b>Dossiers</b> : en B41, <code>mod.info</code> et <code>media/</code> sont à la racine du mod. En B42, <code>mod.info</code> va dans <code>42/</code> et <code>media/</code> dans <code>common/</code> (ou <code>42/</code>). Un mod qui vise les deux garde les deux structures.</li>
<li><b>Traductions</b> : depuis 42.15, ce sont des fichiers <code>.json</code> sans code de langue (<code>UI.json</code>), et non plus des <code>.txt</code> au format Lua (<code>UI_EN.txt</code>).</li>
<li><b>Objets</b> : depuis 42.13, <code>ItemType = base:food</code> remplace <code>Type = Food</code> ; depuis 42.12, le nom affiché vient de <code>ItemName.json</code> et non plus de <code>DisplayName</code>.</li>
<li><b>Recettes</b> : les blocs <code>recipe</code> de la B41 sont remplacés par <code>craftRecipe</code>, avec des entrées et des sorties.</li>
<li><b>Traits, métiers et statistiques</b> (42.13) : les traits se déclarent dans <code>media/registries.lua</code> et des scripts ; on teste <code>player:hasTrait(CharacterTrait.ATHLETIC)</code> au lieu de <code>player:HasTrait("Athletic")</code>, et on lit <code>getStats():get(CharacterStat.HUNGER)</code> au lieu de <code>getStats():getHunger()</code>.</li>
<li><b>Créer un objet</b> : <code>instanceItem("Base.Apple")</code> au lieu de <code>InventoryItemFactory.CreateItem("Base.Apple")</code>.</li>
<li><b>Multijoueur</b> : revenu en Build 42 (test dès 42.13, stable avec 42.20), avec un serveur qui a plus d'autorité. Les commandes client ↔ serveur restent les mêmes.</li></ul>
<p>Dans l'atelier, les anciennes fonctions de la B41 marchent encore, mais affichent un avertissement orange avec l'équivalent Build 42.</p>`,
ex:`Events.OnGameStart.Add(function()
  local joueur = getPlayer()
  -- Build 41 (ancienne écriture, avertissement dans la console)
  print("B41 :", joueur:getStats():getHunger())
  -- Build 42 (écriture actuelle)
  print("B42 :", joueur:getStats():get(CharacterStat.HUNGER))
  print("Athlétique :", joueur:hasTrait(CharacterTrait.ATHLETIC))
end)`,
x:{c:`Ce code a été écrit pour la Build 41. Réécris-le pour la Build 42, sans <code>getHunger</code>, <code>HasTrait</code> ni <code>CreateItem</code>, en gardant les mêmes messages. La console ne doit plus afficher d'avertissement orange.`,
code:`Events.OnGameStart.Add(function()
  local joueur = getPlayer()
  print("Faim : " .. joueur:getStats():getHunger())
  if not joueur:HasTrait("Athletic") then
    print("Pas athlétique")
  end
  local pomme = InventoryItemFactory.CreateItem("Base.Apple")
  joueur:getInventory():AddItem(pomme)
  print("Pomme ajoutée")
end)
`,out:['^Faim : ','Pas athlétique','Pomme ajoutée'],src:[['CharacterStat\\.HUNGER','Lis la faim avec getStats():get(CharacterStat.HUNGER)'],['hasTrait\\(\\s*CharacterTrait\\.ATHLETIC\\s*\\)','Teste le trait avec hasTrait(CharacterTrait.ATHLETIC)'],['instanceItem\\(','Crée la pomme avec instanceItem("Base.Apple")'],['^(?![\\s\\S]*(getHunger|HasTrait|CreateItem))','Il reste une fonction de la Build 41 (getHunger, HasTrait ou CreateItem)']],
ind:`Trois remplacements : <code>getStats():get(CharacterStat.HUNGER)</code>, <code>hasTrait(CharacterTrait.ATHLETIC)</code> (h minuscule), <code>instanceItem("Base.Apple")</code>.`,
sol:`Events.OnGameStart.Add(function()
  local joueur = getPlayer()
  print("Faim : " .. joueur:getStats():get(CharacterStat.HUNGER))
  if not joueur:hasTrait(CharacterTrait.ATHLETIC) then
    print("Pas athlétique")
  end
  local pomme = instanceItem("Base.Apple")
  joueur:getInventory():AddItem(pomme)
  print("Pomme ajoutée")
end)`}},

{id:'evenements',mod:'Modder Project Zomboid',t:'Les événements du jeu',
h:`<p>Un mod ne tourne pas en boucle : il <b>attend</b> que le jeu le prévienne. Le jeu déclenche des <b>événements</b> (la partie commence, une minute passe, un zombie meurt…), et ton mod y branche ses fonctions avec <code>Events.NomDeLEvenement.Add(fonction)</code>.</p>
<pre>local function auDemarrage()
  print("La partie commence")
end
Events.OnGameStart.Add(auDemarrage)   -- sans parenthèses après auDemarrage !</pre>
<p>On passe la fonction elle-même, pas son résultat : <code>Add(auDemarrage())</code> l'appellerait tout de suite. On peut aussi écrire la fonction directement dans les parenthèses : <code>Events.OnGameStart.Add(function() ... end)</code>.</p>
<ul>
<li><code>OnGameBoot</code> : au lancement du jeu, avant le menu ; <code>OnGameStart</code> : quand la partie est chargée ;</li>
<li><code>OnCreatePlayer(numero, joueur)</code> : quand le personnage est créé ;</li>
<li><code>EveryOneMinute</code>, <code>EveryTenMinutes</code>, <code>EveryHours</code>, <code>EveryDays</code> : selon l'horloge du jeu ;</li>
<li><code>OnTick</code> et <code>OnPlayerUpdate(joueur)</code> : à chaque image, des dizaines de fois par seconde (dans l'atelier : une fois par minute de jeu) ;</li>
<li><code>OnZombieDead(zombie)</code> : quand un zombie meurt.</li></ul>
<p>Piège important : au moment où ton fichier est chargé, <b>la partie n'existe pas encore</b> : <code>getPlayer()</code> renvoie <code>nil</code>. Tout ce qui touche au joueur ou au monde se fait dans un événement. Dans l'atelier, chaque exécution joue <b>une heure de jeu</b> (de 9 h à 10 h) ; <b>+1 h</b> et <b>Temps réel</b> font avancer l'horloge, et <b>Tuer un zombie</b> déclenche <code>OnZombieDead</code>.</p>`,
ex:`print("Fichier chargé. Joueur :", getPlayer())   -- nil : trop tôt !

Events.OnGameStart.Add(function()
  print("Partie chargée. Joueur :", getPlayer():getUsername())
end)

local minutes = 0
Events.EveryOneMinute.Add(function()
  minutes = minutes + 1
end)

Events.EveryHours.Add(function()
  print("Une heure de plus. Minutes comptées : " .. minutes)
end)`,
x:{c:`Au début de la partie, affiche <code>La partie commence</code>. Toutes les 10 minutes de jeu, affiche <code>Ronde n°1</code>, <code>Ronde n°2</code>… Et quand un zombie meurt, affiche <code>Un zombie de moins</code> (essaie le bouton <b>Tuer un zombie</b>).`,
code:`-- 1. Au début de la partie

-- 2. Toutes les 10 minutes : "Ronde n°..."
local rondes = 0

-- 3. Quand un zombie meurt
`,out:['La partie commence','^Ronde n°1$','^Ronde n°6$'],lua:`verifier(__S.nbEcouteurs("OnZombieDead") > 0, "Aucune fonction n'est branchée sur Events.OnZombieDead")
verifier(__S.nbEcouteurs("EveryTenMinutes") > 0, "Aucune fonction n'est branchée sur Events.EveryTenMinutes")`,
ind:`Trois appels : <code>Events.OnGameStart.Add(function() ... end)</code>, <code>Events.EveryTenMinutes.Add(...)</code> où tu ajoutes 1 à <code>rondes</code> avant de l'afficher, et <code>Events.OnZombieDead.Add(...)</code>.`,
sol:`Events.OnGameStart.Add(function()
  print("La partie commence")
end)

local rondes = 0
Events.EveryTenMinutes.Add(function()
  rondes = rondes + 1
  print("Ronde n°" .. rondes)
end)

Events.OnZombieDead.Add(function(zombie)
  print("Un zombie de moins")
end)`}},

{id:'joueur',mod:'Modder Project Zomboid',t:'Le joueur : IsoPlayer',
h:`<p><code>getPlayer()</code> renvoie le personnage du joueur local, un objet Java de la classe <b>IsoPlayer</b>. En écran partagé, <code>getSpecificPlayer(0)</code>, <code>getSpecificPlayer(1)</code>… désignent chaque joueur.</p>
<p>On appelle les <b>méthodes</b> d'un objet Java avec <b>deux-points</b> : <code>joueur:getUsername()</code>. Avec un point (<code>joueur.getUsername()</code>), Lua oublie de passer l'objet et la méthode plante.</p>
<pre>local joueur = getPlayer()
print(joueur:getUsername())              -- nom du joueur
print(joueur:getX(), joueur:getY())      -- position dans le monde
joueur:Say("Il faut barricader !")       -- une bulle au-dessus de la tête
joueur:setHaloNote("+1 Moral", 80, 220, 80, 300)  -- texte flottant coloré (r, g, b, durée)

local stats = joueur:getStats()
print(stats:get(CharacterStat.HUNGER))   -- faim : de 0 à 1
stats:set(CharacterStat.THIRST, 0)       -- plus soif du tout
stats:add(CharacterStat.FATIGUE, 0.1)    -- un peu plus fatigué
print(joueur:getBodyDamage():getHealth()) -- santé : de 0 à 100</pre>
<p><code>CharacterStat</code> regroupe les statistiques : <code>HUNGER</code>, <code>THIRST</code>, <code>FATIGUE</code> et <code>STRESS</code> vont de 0 à 1 ; <code>PANIC</code>, <code>BOREDOM</code> et <code>UNHAPPINESS</code> vont de 0 à 100. Dans l'atelier, les barres en haut à gauche de la vue montrent ces valeurs, et un clic sur le joueur affiche ses propriétés.</p>
<p>On ne peut pas ajouter ses propres champs à un objet Java (<code>joueur.monScore = 3</code> est refusé) : pour ranger des données, on utilise <code>joueur:getModData()</code>, que tu verras plus loin.</p>`,
ex:`Events.OnGameStart.Add(function()
  local joueur = getPlayer()
  joueur:Say("Bonjour Muldraugh")
  print("Position : " .. joueur:getX() .. ", " .. joueur:getY())
  print("Santé : " .. joueur:getBodyDamage():getHealth())
  local stats = joueur:getStats()
  stats:set(CharacterStat.HUNGER, 0.6)
  print("Faim : " .. stats:get(CharacterStat.HUNGER))
end)`,
x:{c:`Au début de la partie, fais dire au joueur <code>Il faut trouver de l'eau</code>, puis mets sa soif à 0 et affiche <code>Soif : 0</code> en lisant la valeur avec <code>get</code>.`,
code:`Events.OnGameStart.Add(function()
  local joueur = getPlayer()
  -- 1. Le joueur parle

  -- 2. Soif à 0, puis affiche "Soif : ..."

end)
`,out:['^Soif : 0$'],src:[[':Say\\(','Fais parler le joueur avec joueur:Say("...")'],['CharacterStat\\.THIRST','Utilise CharacterStat.THIRST'],['get\\(\\s*CharacterStat\\.THIRST','Lis la soif avec getStats():get(CharacterStat.THIRST) pour l\'afficher']],
ind:`<code>joueur:Say("Il faut trouver de l'eau")</code>, puis <code>local stats = joueur:getStats()</code>, <code>stats:set(CharacterStat.THIRST, 0)</code> et <code>print("Soif : " .. stats:get(CharacterStat.THIRST))</code>.`,
sol:`Events.OnGameStart.Add(function()
  local joueur = getPlayer()
  joueur:Say("Il faut trouver de l'eau")

  local stats = joueur:getStats()
  stats:set(CharacterStat.THIRST, 0)
  print("Soif : " .. stats:get(CharacterStat.THIRST))
end)`}},

{id:'inventaire',mod:'Modder Project Zomboid',t:"L'inventaire et les objets",
h:`<p><code>joueur:getInventory()</code> renvoie un <b>ItemContainer</b>, le même type d'objet qu'un frigo ou une caisse. Chaque objet dedans est un <b>InventoryItem</b>.</p>
<pre>local inv = joueur:getInventory()
inv:AddItem("Base.Bandage")              -- ajoute un objet par son type complet
print(inv:contains("Bandage"))           -- true : le type court suffit
print(inv:getItemCount("Base.Bandage"))  -- combien ?
local b = inv:getItemFromType("Bandage") -- le premier trouvé (ou nil)
inv:Remove(b)                            -- le retire</pre>
<p>Un objet a un <b>type complet</b> « Module.Type » : <code>Base.Apple</code> pour le jeu, <code>MonMod.Ration</code> pour ton mod. Ses méthodes utiles : <code>getName()</code> (nom affiché), <code>getFullType()</code>, <code>getType()</code>, <code>getWeight()</code>, <code>getCondition()</code>, <code>getModData()</code>.</p>
<p><b>Piège majeur</b> : <code>inv:getItems()</code> renvoie une <b>liste Java</b> (ArrayList), pas une table Lua. <code>ipairs</code> et <code>#</code> ne marchent pas dessus, et elle commence à <b>0</b> :</p>
<pre>local items = inv:getItems()
for i = 0, items:size() - 1 do
  local objet = items:get(i)
  print(i, objet:getName())
end</pre>
<p>Dans l'atelier, le panneau <b>Inventaire</b> montre le contenu du joueur ; clique sur un conteneur de la vue (frigo, caisse, poubelle) pour voir ce qu'il contient.</p>`,
ex:`Events.OnGameStart.Add(function()
  local inv = getPlayer():getInventory()
  inv:AddItem("Base.Hammer")
  inv:AddItem("Base.Nails")
  inv:AddItem("Base.Nails")
  print("Clous : " .. inv:getItemCount("Nails"))

  local items = inv:getItems()
  print("Objets dans le sac : " .. items:size())
  for i = 0, items:size() - 1 do
    local objet = items:get(i)
    print(i .. " → " .. objet:getName() .. " (" .. objet:getFullType() .. ")")
  end
end)`,
x:{c:`Au début de la partie, ajoute 3 <code>Base.Bandage</code> à l'inventaire, affiche <code>Bandages : 3</code> avec <code>getItemCount</code>, puis affiche chaque objet de l'inventaire sous la forme <code>0 : Apple</code> en parcourant <code>getItems()</code>.`,
code:`Events.OnGameStart.Add(function()
  local inv = getPlayer():getInventory()
  -- 1. Ajoute 3 bandages

  -- 2. Affiche "Bandages : ..."

  -- 3. Parcours la liste Java getItems() (index de 0 à size() - 1)

end)
`,out:['^Bandages : 3$','^0 : Apple$','^1 : Kitchen Knife$','Bandage$'],src:[['getItemCount','Compte les bandages avec inv:getItemCount("Bandage")'],[':size\\(\\)','Parcours la liste avec items:size() et items:get(i)']],
lua:`verifier(getPlayer():getInventory():getItemCount("Bandage") == 3, "Il faut exactement 3 bandages dans l'inventaire")`,
ind:`Une boucle <code>for i = 1, 3 do inv:AddItem("Base.Bandage") end</code>. Puis <code>local items = inv:getItems()</code> et <code>for i = 0, items:size() - 1 do print(i .. " : " .. items:get(i):getName()) end</code>.`,
sol:`Events.OnGameStart.Add(function()
  local inv = getPlayer():getInventory()
  for i = 1, 3 do
    inv:AddItem("Base.Bandage")
  end

  print("Bandages : " .. inv:getItemCount("Bandage"))

  local items = inv:getItems()
  for i = 0, items:size() - 1 do
    print(i .. " : " .. items:get(i):getName())
  end
end)`}},

{id:'scripts-objets',mod:'Modder Project Zomboid',t:'Créer un objet : les scripts',
h:`<p>Les objets du jeu ne sont pas écrits en Lua mais dans des <b>scripts</b> : des fichiers <code>.txt</code> rangés dans <code>media/scripts/</code>. Chaque fichier contient un <code>module</code> (l'espace de noms de ton mod) et des blocs <code>item</code>.</p>
<pre>module MonMod
{
    imports { Base }

    item RationSurvie
    {
        DisplayCategory = Food,
        ItemType = base:food,
        Weight = 0.3,
        Icon = RationSurvie,
        HungerChange = -30,
        DaysFresh = 30,
        DaysTotallyRotten = 60,
    }
}</pre>
<p>Chaque propriété s'écrit <code>Nom = valeur,</code> avec une virgule. <code>ItemType</code> donne la famille de l'objet (<code>base:food</code>, <code>base:weapon</code>, <code>base:drainable</code>, <code>base:normal</code>…). <code>HungerChange = -30</code> retire 30 points de faim (0,30 sur l'échelle de 0 à 1). <code>Icon = RationSurvie</code> fait chercher l'image <code>media/textures/Item_RationSurvie.png</code>. L'objet complet s'appelle <code>MonMod.RationSurvie</code>.</p>
<p>En Build 42, le nom affiché ne s'écrit plus dans le script : il vient du fichier de traduction <code>media/lua/shared/Translate/EN/ItemName.json</code>, où la clé est le type complet. Ajoute aussi <code>FR/ItemName.json</code> pour les joueurs francophones ; l'atelier est réglé en français, avec l'anglais en secours, comme le jeu.</p>
<pre>{
  "MonMod.RationSurvie": "Survival Ration"
}</pre>`,
ex:`--!fichier MonMod/common/media/scripts/MonMod_Objets.txt
module MonMod
{
    imports { Base }

    item GourdeEnergie
    {
        DisplayCategory = Food,
        ItemType = base:food,
        Weight = 0.4,
        Icon = GourdeEnergie,
        HungerChange = -10,
        ThirstChange = -40,
    }
}
--!fichier MonMod/common/media/lua/shared/Translate/EN/ItemName.json
{
  "MonMod.GourdeEnergie": "Energy Flask"
}
--!fichier MonMod/common/media/lua/shared/Translate/FR/ItemName.json
{
  "MonMod.GourdeEnergie": "Gourde énergisante"
}
--!fichier MonMod/common/media/lua/client/MonMod_Test.lua
Events.OnGameStart.Add(function()
  local gourde = getPlayer():getInventory():AddItem("MonMod.GourdeEnergie")
  print(gourde:getName() .. " ajoutée (" .. gourde:getFullType() .. ")")
end)`,
x:{c:`Crée l'objet <code>MonMod.RationSurvie</code> (nourriture, poids 0.3, <code>HungerChange = -30</code>), son nom anglais <code>Survival Ration</code> et son nom français <code>Ration de survie</code>. Au début de la partie, donne-en une au joueur et affiche son nom.`,
code:`--!fichier MonMod/common/media/scripts/MonMod_Objets.txt
module MonMod
{
    imports { Base }

    -- écris le bloc item RationSurvie ici (et supprime cette ligne)
}
--!fichier MonMod/common/media/lua/shared/Translate/EN/ItemName.json
{
}
--!fichier MonMod/common/media/lua/shared/Translate/FR/ItemName.json
{
}
--!fichier MonMod/common/media/lua/client/MonMod_Test.lua
Events.OnGameStart.Add(function()
  -- donne une ration au joueur et affiche son nom
end)
`,out:['^Ration de survie$'],src:[['Survival Ration','Ajoute le nom anglais dans Translate/EN/ItemName.json']],
lua:`local d = __S.DEFS["MonMod.RationSurvie"]
verifier(d, "L'objet MonMod.RationSurvie n'existe pas : vérifie le bloc item dans le module MonMod")
verifier(d.ItemType == "base:food", "RationSurvie doit avoir ItemType = base:food")
verifier(d.HungerChange == -30, "RationSurvie doit avoir HungerChange = -30")
verifier(getPlayer():getInventory():contains("MonMod.RationSurvie"), "Le joueur doit avoir une ration dans son inventaire")`,
ind:`Le bloc : <code>item RationSurvie { DisplayCategory = Food, ItemType = base:food, Weight = 0.3, HungerChange = -30, }</code>, une propriété par ligne. Dans les JSON : <code>{ "MonMod.RationSurvie": "Ration de survie" }</code>. Les commentaires <code>--</code> ne sont pas permis dans un script : utilise <code>/* ... */</code> ou supprime-les.`,
sol:`--!fichier MonMod/common/media/scripts/MonMod_Objets.txt
module MonMod
{
    imports { Base }

    item RationSurvie
    {
        DisplayCategory = Food,
        ItemType = base:food,
        Weight = 0.3,
        Icon = RationSurvie,
        HungerChange = -30,
    }
}
--!fichier MonMod/common/media/lua/shared/Translate/EN/ItemName.json
{
  "MonMod.RationSurvie": "Survival Ration"
}
--!fichier MonMod/common/media/lua/shared/Translate/FR/ItemName.json
{
  "MonMod.RationSurvie": "Ration de survie"
}
--!fichier MonMod/common/media/lua/client/MonMod_Test.lua
Events.OnGameStart.Add(function()
  local ration = getPlayer():getInventory():AddItem("MonMod.RationSurvie")
  print(ration:getName())
end)`}},

{id:'recettes',mod:'Modder Project Zomboid',t:'Les recettes : craftRecipe',
h:`<p>En Build 42, une recette s'écrit dans un script avec un bloc <code>craftRecipe</code>. Elle dit ce qu'on consomme (<code>inputs</code>), ce qu'on obtient (<code>outputs</code>), combien de temps ça prend et où on peut la fabriquer.</p>
<pre>craftRecipe DechirerDrap
{
    timedAction = RipClothing,
    time = 60,
    Tags = InHandCraft,
    category = Survival,
    xpAward = Tailoring:3,
    inputs
    {
        item 1 [Base.Sheet],
        item 1 tags[base:sharpknife] mode:keep,
    }
    outputs
    {
        item 4 Base.RippedSheets,
    }
}</pre>
<ul><li><code>item 1 [Base.Sheet]</code> : un objet précis ; on peut en lister plusieurs : <code>[Base.Sheet;Base.Towel]</code>.</li>
<li><code>tags[base:sharpknife]</code> : n'importe quel objet qui porte ce tag (tous les couteaux) ; <code>mode:keep</code> le garde au lieu de le consommer, comme un outil.</li>
<li><code>Tags</code> (avec majuscule) dit <b>où</b> la recette apparaît : <code>InHandCraft</code> (dans les mains), <code>AnySurfaceCraft</code> (sur une surface)… Sans lui, la recette n'apparaît nulle part.</li>
<li><code>time</code> est la durée, <code>timedAction</code> l'animation, <code>xpAward</code> l'expérience gagnée.</li></ul>
<p>Le nom affiché de la recette vient de <code>Translate/XX/Recipes.json</code>, avec pour clé l'identifiant de la recette (<code>"DechirerDrap"</code>). Dans l'atelier, les recettes de ton mod apparaissent sous l'inventaire, avec un bouton <b>Fabriquer</b> actif quand le joueur a tout ce qu'il faut. Le joueur commence la partie avec un couteau de cuisine.</p>`,
ex:`--!fichier MonMod/common/media/scripts/MonMod_Recettes.txt
module MonMod
{
    imports { Base }

    craftRecipe TaillerPieux
    {
        timedAction = Making,
        time = 80,
        Tags = AnySurfaceCraft,
        category = Carpentry,
        xpAward = Woodwork:5,
        inputs
        {
            item 1 [Base.Plank],
            item 1 tags[base:sharpknife] mode:keep,
        }
        outputs
        {
            item 2 Base.Twine,
        }
    }
}
--!fichier MonMod/common/media/lua/shared/Translate/FR/Recipes.json
{
  "TaillerPieux": "Tailler une planche"
}
--!fichier MonMod/common/media/lua/client/MonMod_Test.lua
Events.OnGameStart.Add(function()
  getPlayer():getInventory():AddItem("Base.Plank")
  print("Une planche dans le sac : clique sur Fabriquer sous l'inventaire")
end)`,
x:{c:`Écris la recette <code>DechirerDrap</code> du module <code>MonMod</code> : elle consomme 1 <code>Base.Sheet</code>, garde un objet <code>tags[base:sharpknife]</code>, et donne 4 <code>Base.RippedSheets</code>. Ajoute son nom français <code>Déchirer un drap</code>. Donne un drap au joueur au début de la partie, puis essaie <b>Fabriquer</b>.`,
code:`--!fichier MonMod/common/media/scripts/MonMod_Recettes.txt
module MonMod
{
    imports { Base }

    craftRecipe DechirerDrap
    {
        timedAction = RipClothing,
        time = 60,
        Tags = InHandCraft,
        category = Survival,
        inputs
        {
        }
        outputs
        {
        }
    }
}
--!fichier MonMod/common/media/lua/shared/Translate/FR/Recipes.json
{
}
--!fichier MonMod/common/media/lua/client/MonMod_Test.lua
Events.OnGameStart.Add(function()
  -- donne un drap (Base.Sheet) au joueur
end)
`,lua:`local inv = getPlayer():getInventory()
verifier(__S.RECETTES.DechirerDrap, "La recette DechirerDrap n'existe pas")
verifier(__S.TRAD.DechirerDrap == "Déchirer un drap", "Ajoute \\"DechirerDrap\\": \\"Déchirer un drap\\" dans Translate/FR/Recipes.json")
verifier(inv:contains("Sheet"), "Le joueur doit avoir un drap (Base.Sheet) au début de la partie")
verifier(__fabriquer("DechirerDrap"), "La recette ne peut pas être fabriquée : vérifie les inputs")
verifier(inv:getItemCount("RippedSheets") == 4, "La recette doit donner 4 Base.RippedSheets (" .. inv:getItemCount("RippedSheets") .. " obtenus)")
verifier(not inv:contains("Sheet"), "Le drap doit être consommé")
verifier(inv:contains("KitchenKnife"), "Le couteau doit être gardé : ajoute mode:keep")`,
ind:`Dans <code>inputs</code> : <code>item 1 [Base.Sheet],</code> puis <code>item 1 tags[base:sharpknife] mode:keep,</code>. Dans <code>outputs</code> : <code>item 4 Base.RippedSheets,</code>. Le JSON : <code>{ "DechirerDrap": "Déchirer un drap" }</code>.`,
sol:`--!fichier MonMod/common/media/scripts/MonMod_Recettes.txt
module MonMod
{
    imports { Base }

    craftRecipe DechirerDrap
    {
        timedAction = RipClothing,
        time = 60,
        Tags = InHandCraft,
        category = Survival,
        inputs
        {
            item 1 [Base.Sheet],
            item 1 tags[base:sharpknife] mode:keep,
        }
        outputs
        {
            item 4 Base.RippedSheets,
        }
    }
}
--!fichier MonMod/common/media/lua/shared/Translate/FR/Recipes.json
{
  "DechirerDrap": "Déchirer un drap"
}
--!fichier MonMod/common/media/lua/client/MonMod_Test.lua
Events.OnGameStart.Add(function()
  getPlayer():getInventory():AddItem("Base.Sheet")
end)`}},

{id:'traductions',mod:'Modder Project Zomboid',t:'Traduire son mod',
h:`<p>Un bon mod n'écrit pas ses textes en dur dans le code : il utilise des <b>clés de traduction</b>, et le jeu choisit le texte dans la langue du joueur. Depuis la Build 42.15, les traductions sont des fichiers <b>JSON</b> rangés par langue :</p>
<pre>media/lua/shared/Translate/EN/IG_UI.json
media/lua/shared/Translate/FR/IG_UI.json</pre>
<p>Un fichier JSON est un objet entre accolades, avec des paires <code>"clé": "texte"</code> séparées par des virgules, des guillemets <b>doubles</b>, et pas de virgule après la dernière ligne.</p>
<pre>{
  "IGUI_MonMod_Bienvenue": "Bienvenue %1 !",
  "IGUI_MonMod_Jours": "Jours survécus : %1"
}</pre>
<p>Le nom du fichier compte, et chaque fichier attend son préfixe : <code>UI.json</code> (<code>UI_</code>), <code>IG_UI.json</code> (<code>IGUI_</code>, l'interface en jeu), <code>ContextMenu.json</code> (<code>ContextMenu_</code>), <code>Tooltip.json</code> (<code>Tooltip_</code>), <code>Sandbox.json</code> (<code>Sandbox_</code>), <code>Recipes.json</code> et <code>ItemName.json</code>. Mets toujours le nom de ton mod dans la clé pour éviter les collisions.</p>
<p>Dans le code, <code>getText("IGUI_MonMod_Bienvenue", nom)</code> renvoie le texte, où <code>%1</code>, <code>%2</code>… sont remplacés par les valeurs suivantes. Si la clé manque dans la langue du joueur, le jeu prend l'anglais ; si elle manque partout, il affiche la clé elle-même. Les traductions se chargent au démarrage du jeu : il faut le relancer pour voir un changement.</p>
<p>En Build 41, le format était un fichier <code>IG_UI_EN.txt</code> contenant <code>IGUI_EN = { IGUI_MonMod_Bienvenue = "Bienvenue %1 !", }</code>. L'atelier le lit encore, avec un avertissement.</p>`,
ex:`--!fichier MonMod/common/media/lua/shared/Translate/EN/IG_UI.json
{
  "IGUI_MonMod_Jours": "Days survived: %1",
  "IGUI_MonMod_Zombies": "%1 zombies around %2"
}
--!fichier MonMod/common/media/lua/shared/Translate/FR/IG_UI.json
{
  "IGUI_MonMod_Jours": "Jours survécus : %1"
}
--!fichier MonMod/common/media/lua/client/MonMod_Textes.lua
Events.OnGameStart.Add(function()
  local joueur = getPlayer()
  print(getText("IGUI_MonMod_Jours", 3))                         -- en français
  print(getText("IGUI_MonMod_Zombies", 12, joueur:getUsername())) -- repli anglais
  print(getText("IGUI_MonMod_Inconnue"))                         -- la clé elle-même
end)`,
x:{c:`Crée la clé <code>IGUI_MonMod_Bienvenue</code> dans <code>Translate/EN/IG_UI.json</code> (<code>Welcome %1!</code>) et <code>Translate/FR/IG_UI.json</code> (<code>Bienvenue %1 !</code>). Au début de la partie, affiche le texte avec le nom du joueur : <code>Bienvenue Joueur1 !</code>.`,
code:`--!fichier MonMod/common/media/lua/shared/Translate/EN/IG_UI.json
{
}
--!fichier MonMod/common/media/lua/shared/Translate/FR/IG_UI.json
{
}
--!fichier MonMod/common/media/lua/client/MonMod_Textes.lua
Events.OnGameStart.Add(function()
  -- affiche getText(...) avec le nom du joueur
end)
`,out:['^Bienvenue Joueur1 !$'],src:[['getText\\(\\s*"IGUI_MonMod_Bienvenue"','Utilise getText("IGUI_MonMod_Bienvenue", ...)'],['Welcome %1!','Ajoute aussi la version anglaise dans Translate/EN/IG_UI.json']],
ind:`Le fichier FR : <code>{ "IGUI_MonMod_Bienvenue": "Bienvenue %1 !" }</code>. Dans le Lua : <code>print(getText("IGUI_MonMod_Bienvenue", getPlayer():getUsername()))</code>.`,
sol:`--!fichier MonMod/common/media/lua/shared/Translate/EN/IG_UI.json
{
  "IGUI_MonMod_Bienvenue": "Welcome %1!"
}
--!fichier MonMod/common/media/lua/shared/Translate/FR/IG_UI.json
{
  "IGUI_MonMod_Bienvenue": "Bienvenue %1 !"
}
--!fichier MonMod/common/media/lua/client/MonMod_Textes.lua
Events.OnGameStart.Add(function()
  print(getText("IGUI_MonMod_Bienvenue", getPlayer():getUsername()))
end)`}},

{id:'bac-a-sable',mod:'Libre',t:'Bac à sable',
h:`<p>Ici, pas d'exercice : expérimente librement. Tout ce que tu as appris fonctionne : événements, joueur, inventaire, scripts d'objets et de recettes, traductions, ModData, options de bac à sable, menus clic droit, actions chronométrées, fenêtres ISUI et commandes multijoueur. Sépare tes fichiers avec des lignes <code>--!fichier chemin</code>.</p>
<p>Idées : une boisson qui calme la panique, un zombie qui laisse tomber un objet rare en mourant, un journal qui note chaque heure survécue, un raccourci clavier (touche <b>J</b>) qui ouvre une fenêtre. Clique dans la vue pour lui donner le clavier, et fais un clic droit sur une case ou un objet pour ouvrir son menu.</p>
<p>Ce qui est simulé : une petite zone de 16 × 16 cases autour d'une maison (frigo, comptoir, caisse, poubelle), le joueur et ses statistiques, des zombies qui errent et s'approchent, l'horloge du jeu et les événements, l'inventaire, les scripts d'objets et de recettes, les traductions, les options de bac à sable, les ModData et la sauvegarde, l'interface ISUI et les commandes client ↔ serveur. Ce qui ne l'est pas : les graphismes, les sons, la physique, le combat détaillé et la plupart des milliers de fonctions de l'API. Pour ça, direction le jeu en mode <code>-debug</code> !</p>`,
ex:`-- Une boisson qui calme : clic droit sur la gourde dans l'inventaire
Events.OnGameStart.Add(function()
  getPlayer():getInventory():AddItem("Base.Sugar")
end)

Events.OnFillInventoryObjectContextMenu.Add(function(numero, menu, objets)
  local objet = objets[1]
  if not instanceof(objet, "InventoryItem") then objet = objet.items[1] end
  if objet:getType() == "Sugar" then
    menu:addOption("Avaler une cuillère (calme)", objet, function(sucre)
      local joueur = getSpecificPlayer(numero)
      joueur:getStats():set(CharacterStat.PANIC, 0)
      joueur:setHaloNote("Calme", 120, 200, 255, 200)
    end)
  end
end)

Events.EveryHours.Add(function()
  print("Heure survécue : " .. getGameTime():getHour() .. " h")
end)`}
];
