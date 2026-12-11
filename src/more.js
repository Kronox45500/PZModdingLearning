/* Introduction, rappels express, Lua intermédiaire et Lua avancé */
LESSONS.unshift(
{id:'programmer',mod:'Premiers pas',t:"C'est quoi, programmer ?",
h:`<p>Un ordinateur est très rapide, mais il ne devine rien : il suit des <b>instructions</b>, exactement comme elles sont écrites, une par une, dans l'ordre. Une liste d'instructions s'appelle un <b>programme</b>. Programmer, c'est écrire ces instructions dans une langue que l'ordinateur comprend : un <b>langage de programmation</b>.</p>
<p>Dans Project Zomboid, le monde, les zombies et les graphismes sont gérés par le jeu. Mais presque tout ce qui <b>se passe</b> autour du joueur (les menus clic droit, les actions qui prennent du temps, les fenêtres) est écrit dans des fichiers en langage <b>Lua</b>. Un <b>mod</b>, c'est un dossier qui ajoute tes propres fichiers à ceux du jeu.</p>
<p>Pour modder, trois outils comptent, et l'atelier les reproduit à droite :</p>
<ul><li><b>Script</b> : là où tu écris ton code ;</li><li><b>console.txt</b> : là où le jeu écrit ses messages et ses erreurs ;</li><li><b>la partie</b> : là où tu vois l'effet de ton mod sur le personnage, les zombies et les objets.</li></ul>
<p>Tu vas faire des erreurs, et c'est normal : tous les programmeurs en font chaque jour. Une erreur dans un programme s'appelle un <b>bug</b>. Le message rouge de la console t'indique le fichier et le numéro de la ligne et, dans l'atelier, une explication en français.</p>
<p>Chaque leçon suit la même méthode : lis l'explication, charge l'exemple dans l'éditeur et clique sur <b>Exécuter</b>, puis fais l'exercice et clique sur <b>Vérifier mon code</b>.</p>`,
ex:`-- Les lignes qui commencent par -- sont des notes pour les humains.
-- L'ordinateur les ignore.

print("Bonjour !")
print("Je suis un programme.")
print("Je m'exécute de haut en bas.")`,
x:{c:`Écris un programme de trois lignes qui affiche : ton pseudo, le nom de la ville où tu commencerais une partie (Muldraugh, West Point, Riverside…), puis <code>J'apprends le Lua</code>.`,
code:`-- Modifie les messages entre les guillemets
print("Mon pseudo")
`,out:['.','.',"apprends le Lua"],ind:`Il faut trois lignes <code>print("...")</code>. La dernière doit afficher <code>J'apprends le Lua</code>.`,
sol:`print("Survivant42")
print("Je commence à Riverside")
print("J'apprends le Lua")`}},

{id:'rappel-bases',mod:'Rappels express',t:'Rappel express : les bases du Lua 5.1',
h:`<p>Un tour rapide de l'essentiel avant de passer à la suite. Project Zomboid utilise <b>Lua 5.1</b> (avec Kahlua) : si tu viens de Roblox (Luau) ou d'un Lua plus récent, lis bien les pièges en bas. Si une notion te paraît floue, ouvre la leçon détaillée dans <b>Autres leçons</b>, en bas du sommaire.</p>
<pre>-- Variables et types
local nom = "Kate"          -- string
local sante = 100           -- number (un seul type de nombre)
local blesse = false        -- boolean
local arme = nil            -- nil = rien
sante = sante - 10          -- pas de -= en Lua 5.1
print(nom .. " : " .. sante) -- concaténation

-- Conditions : seuls false et nil sont « faux »
if sante &lt;= 0 then
  print("mort")
elseif sante &lt; 50 and not blesse then
  print("attention")
else
  print("ok")
end
-- comparaisons : ==  ~=  &lt;  &gt;  &lt;=  &gt;=     logique : and  or  not

-- Boucles (pas de continue en Lua 5.1)
for i = 1, 10 do end          -- bornes incluses
for i = 10, 1, -1 do end      -- avec un pas
while sante &gt; 0 do sante = sante - 30 end
repeat sante = sante + 1 until sante &gt;= 10

-- Fonctions
local function soigner(s, n)
  return math.min(s + n, 100)
end

-- Tables : listes (index à partir de 1) et dictionnaires
local sac = {"Hache", "Bandage"}
table.insert(sac, "Allumettes")
print(#sac, sac[1])
for i, objet in ipairs(sac) do end
local survivant = {nom = "Kate", jours = 4}
for cle, valeur in pairs(survivant) do end</pre>
<p>Pièges de Lua 5.1 : pas de <code>+=</code>, de <code>//</code>, de <code>continue</code> ni de <code>goto</code> ; « différent » s'écrit <code>~=</code> ; les listes commencent à <b>1</b> ; <code>unpack(t)</code> et non <code>table.unpack</code> ; et une variable jamais déclarée vaut <code>nil</code> sans erreur, donc une faute de frappe passe inaperçue jusqu'au plantage.</p>`,
ex:`local sac = {"Hache", "Bandage", "Allumettes"}
local poids = {Hache = 2.5, Bandage = 0.1, Allumettes = 0.1}

for i, objet in ipairs(sac) do
  print(i, objet)
end

local total = 0
for nom, p in pairs(poids) do
  total = total + p
end
print("Poids total : " .. total .. " kg")`,
x:{c:`Écris la fonction <code>aRamasser(objets, poidsMax)</code> : elle renvoie une liste des noms dont le poids est inférieur ou égal à <code>poidsMax</code>. Le script affiche alors <code>3 objets à ramasser</code>.`,
code:`local objets = {Hache = 2.5, Bandage = 0.1, Marteau = 1, Planche = 2}

-- Écris aRamasser(objets, poidsMax) ici


local liste = aRamasser(objets, 2)
print(#liste .. " objets à ramasser")
`,out:['^3 objets à ramasser$'],ind:`Crée une liste vide, parcours <code>objets</code> avec <code>pairs</code>, ajoute le nom avec <code>table.insert</code> si <code>poids &lt;= poidsMax</code>, puis <code>return</code> la liste.`,
sol:`local objets = {Hache = 2.5, Bandage = 0.1, Marteau = 1, Planche = 2}

local function aRamasser(objets, poidsMax)
  local resultat = {}
  for nom, poids in pairs(objets) do
    if poids <= poidsMax then
      table.insert(resultat, nom)
    end
  end
  return resultat
end

local liste = aRamasser(objets, 2)
print(#liste .. " objets à ramasser")`}},

{id:'rappel-pz',mod:'Rappels express',t:'Rappel express : modder Project Zomboid',
h:`<p>L'essentiel du modding en Build 42, et du Lua intermédiaire, en une page.</p>
<pre>MonMod/42/mod.info                       name=..., id=..., versionMin=42.0
MonMod/common/media/lua/shared|client|server/MonMod_*.lua
MonMod/common/media/scripts/MonMod_Objets.txt    item, craftRecipe
MonMod/common/media/lua/shared/Translate/FR/IG_UI.json</pre>
<pre>-- Événements : on passe la fonction, sans parenthèses
Events.OnGameStart.Add(function()
  local joueur = getPlayer()             -- nil pendant le chargement du fichier
  joueur:Say("Salut")                    -- méthodes Java : deux-points
  local st = joueur:getStats()
  st:set(CharacterStat.HUNGER, 0)        -- B42 : CharacterStat
  local inv = joueur:getInventory()      -- ItemContainer
  inv:AddItem("Base.Bandage")
  local items = inv:getItems()           -- liste Java : de 0 à size() - 1
  for i = 0, items:size() - 1 do print(items:get(i):getName()) end
  print(getText("IGUI_MonMod_Salut", joueur:getUsername()))
end)
Events.EveryTenMinutes.Add(maFonction)   -- aussi EveryOneMinute, EveryHours, EveryDays, OnTick
Events.OnZombieDead.Add(function(zombie) end)

-- Lua intermédiaire
table.sort(liste, function(a, b) return a.poids &gt; b.poids end)
local function compteur() local n = 0 return function() n = n + 1 return n end end
local module, nom = ("Base.Apple"):match("^(.-)%.(.+)$")
local Outils = require "MonMod/Outils"   -- media/lua/shared/MonMod/Outils.lua
MonMod = MonMod or {}                    -- une seule table globale par mod</pre>
<p>Script d'objet : <code>item Nom { DisplayCategory = Food, ItemType = base:food, Weight = 0.3, HungerChange = -30, }</code> dans un <code>module MonMod { imports { Base } ... }</code>. Le nom affiché vient de <code>ItemName.json</code> (clé <code>"MonMod.Nom"</code>). Recette : <code>craftRecipe Nom { time = 50, Tags = InHandCraft, inputs { item 1 [Base.Sheet], } outputs { item 4 Base.RippedSheets, } }</code>.</p>`,
ex:`local MonMod = {}

local function trierParPoids(objets)
  table.sort(objets, function(a, b) return a.poids > b.poids end)
  return objets
end

Events.OnGameStart.Add(function()
  local inv = getPlayer():getInventory()
  inv:AddItem("Base.Hammer")
  inv:AddItem("Base.Plank")
  local liste = {}
  local items = inv:getItems()
  for i = 0, items:size() - 1 do
    local it = items:get(i)
    table.insert(liste, {nom = it:getName(), poids = it:getWeight()})
  end
  for _, o in ipairs(trierParPoids(liste)) do
    print(o.nom, o.poids)
  end
end)`,
x:{c:`Au début de la partie, ajoute 2 <code>Base.Nails</code> et 1 <code>Base.Plank</code> à l'inventaire. Puis, toutes les heures, affiche <code>Objets : N</code> où N est le nombre d'objets dans l'inventaire (compté avec la liste Java <code>getItems()</code>).`,
code:`Events.OnGameStart.Add(function()
  -- ajoute les objets
end)

-- toutes les heures : "Objets : N"
`,out:['^Objets : 5$'],src:[['EveryHours','Utilise Events.EveryHours'],['size\\(\\)','Compte avec getItems():size()']],
ind:`<code>local inv = getPlayer():getInventory()</code> puis trois <code>AddItem</code>. Dans <code>Events.EveryHours.Add(function() ... end)</code> : <code>print("Objets : " .. getPlayer():getInventory():getItems():size())</code>. Le joueur commence avec une pomme et un couteau.`,
sol:`Events.OnGameStart.Add(function()
  local inv = getPlayer():getInventory()
  inv:AddItem("Base.Nails")
  inv:AddItem("Base.Nails")
  inv:AddItem("Base.Plank")
end)

Events.EveryHours.Add(function()
  local n = getPlayer():getInventory():getItems():size()
  print("Objets : " .. n)
end)`}}
);

{
const avantBac=(...ls)=>LESSONS.splice(LESSONS.findIndex(l=>l.id==='bac-a-sable'),0,...ls);
avantBac(
/* ═══════════════ LUA INTERMÉDIAIRE ═══════════════ */
{id:'tables-avancees',mod:'Lua intermédiaire',t:'Tables avancées',
h:`<p>Les tables peuvent contenir d'autres tables : c'est ainsi qu'on décrit une liste de butin, des quêtes ou des réglages.</p>
<pre>local butin = {
  {nom = "Hache", poids = 2.5, rarete = 3},
  {nom = "Bandage", poids = 0.1, rarete = 1},
}
print(butin[1].nom)   -- Hache</pre>
<p><code>table.sort(liste, comparer)</code> trie une liste sur place ; la fonction <code>comparer(a, b)</code> renvoie <code>true</code> si <code>a</code> doit passer avant <code>b</code>. <code>table.concat(liste, ", ")</code> colle une liste de textes.</p>
<p>Une variable ne <b>contient</b> pas une table, elle la <b>désigne</b> : <code>local b = a</code> ne copie rien, <code>a</code> et <code>b</code> sont la même table. Pour copier, on recopie chaque clé dans une nouvelle table.</p>
<p>Attention à <code>#</code> : il compte les éléments d'une liste <b>sans trou</b>. Si tu mets <code>liste[2] = nil</code> au milieu, le résultat devient imprévisible : utilise <code>table.remove(liste, 2)</code>, qui décale les suivants.</p>`,
ex:`local butin = {
  {nom = "Hache", poids = 2.5},
  {nom = "Bandage", poids = 0.1},
  {nom = "Marteau", poids = 1},
}

table.sort(butin, function(a, b) return a.poids < b.poids end)

local noms = {}
for _, objet in ipairs(butin) do
  table.insert(noms, objet.nom)
end
print("Du plus léger au plus lourd : " .. table.concat(noms, ", "))

local copie = {}
for k, v in pairs(butin[1]) do copie[k] = v end
copie.nom = "Bandage sale"
print(butin[1].nom, copie.nom)`,
x:{c:`Trie le butin du plus lourd au plus léger, puis affiche <code>Plus lourd : Hache</code> et <code>Ordre : Hache, Marteau, Clous</code>.`,
code:`local butin = {
  {nom = "Clous", poids = 0.01},
  {nom = "Hache", poids = 2.5},
  {nom = "Marteau", poids = 1},
}

-- 1. Trie du plus lourd au plus léger

-- 2. Affiche "Plus lourd : ..."

-- 3. Affiche "Ordre : ..." avec table.concat
`,out:['^Plus lourd : Hache$','^Ordre : Hache, Marteau, Clous$'],src:[['table\\.sort','Trie avec table.sort'],['table\\.concat','Assemble les noms avec table.concat']],
ind:`<code>table.sort(butin, function(a, b) return a.poids &gt; b.poids end)</code>, puis <code>butin[1].nom</code>. Pour l'ordre, remplis une liste de noms et utilise <code>table.concat(noms, ", ")</code>.`,
sol:`local butin = {
  {nom = "Clous", poids = 0.01},
  {nom = "Hache", poids = 2.5},
  {nom = "Marteau", poids = 1},
}

table.sort(butin, function(a, b) return a.poids > b.poids end)

print("Plus lourd : " .. butin[1].nom)

local noms = {}
for _, objet in ipairs(butin) do
  table.insert(noms, objet.nom)
end
print("Ordre : " .. table.concat(noms, ", "))`}},

{id:'fonctions-avancees',mod:'Lua intermédiaire',t:'Fonctions avancées et closures',
h:`<p>En Lua, une fonction est une <b>valeur</b> comme une autre : on peut la ranger dans une variable, la mettre dans une table ou la passer à une autre fonction. C'est exactement ce que tu fais avec <code>Events.OnGameStart.Add(maFonction)</code>.</p>
<p>Une fonction peut renvoyer <b>plusieurs valeurs</b> : <code>return a, b</code>, récupérées avec <code>local x, y = f()</code>.</p>
<p>Une <b>closure</b> est une fonction qui se souvient des variables locales qui existaient autour d'elle quand elle a été créée, même après la fin de la fonction qui l'a fabriquée :</p>
<pre>local function creerCompteur()
  local n = 0
  return function()
    n = n + 1
    return n
  end
end
local suivant = creerCompteur()
print(suivant(), suivant())   -- 1   2</pre>
<p>Les <b>fonctions variadiques</b> reçoivent un nombre quelconque d'arguments avec <code>...</code> : <code>select("#", ...)</code> les compte, <code>{...}</code> les range dans une table, et en Lua 5.1 <code>unpack(t)</code> (et non <code>table.unpack</code>) les ressort.</p>`,
ex:`local function minMax(liste)
  local mini, maxi = liste[1], liste[1]
  for _, v in ipairs(liste) do
    mini = math.min(mini, v)
    maxi = math.max(maxi, v)
  end
  return mini, maxi
end
local a, b = minMax({4, 9, 2, 7})
print("min " .. a .. ", max " .. b)

local function journal(prefixe, ...)
  local morceaux = {...}
  print(prefixe .. " (" .. select("#", ...) .. " valeurs) : " .. table.concat(morceaux, " "))
end
journal("[MonMod]", "zombie", "repéré", "au", "nord")

local valeurs = {3, 8, 1}
print(math.max(unpack(valeurs)))`,
x:{c:`Écris <code>creerReserve(depart)</code> : elle renvoie une fonction <code>prendre(n)</code> qui retire <code>n</code> à la réserve (sans descendre sous 0) et renvoie ce qu'il reste. Le script affiche <code>7</code>, <code>2</code> puis <code>0</code>.`,
code:`-- Écris creerReserve ici


local eau = creerReserve(10)
print(eau(3))
print(eau(5))
print(eau(4))
`,out:['^7$','^2$','^0$'],ind:`Dans <code>creerReserve</code>, une variable <code>local reste = depart</code>, puis <code>return function(n) reste = math.max(reste - n, 0) return reste end</code>.`,
sol:`local function creerReserve(depart)
  local reste = depart
  return function(n)
    reste = math.max(reste - n, 0)
    return reste
  end
end

local eau = creerReserve(10)
print(eau(3))
print(eau(5))
print(eau(4))`}},

{id:'chaines',mod:'Lua intermédiaire',t:'Chaînes de caractères',
h:`<p>Les textes ont leurs propres fonctions, qu'on appelle avec deux-points : <code>("Hache"):upper()</code> ou <code>nom:lower()</code>.</p>
<ul><li><code>s:len()</code> ou <code>#s</code> : la longueur ; <code>s:sub(1, 4)</code> : un morceau ;</li>
<li><code>s:find("zombie", 1, true)</code> : la position d'un mot (le <code>true</code> cherche le texte tel quel) ;</li>
<li><code>s:gsub("a", "b")</code> : remplace ; <code>s:rep(3)</code> : répète ;</li>
<li><code>string.format("%.1f kg", 2.456)</code> : met en forme (<code>%d</code> entier, <code>%s</code> texte, <code>%.1f</code> un chiffre après la virgule).</li></ul>
<p>Les <b>motifs</b> (patterns) de Lua ressemblent aux expressions régulières, en plus simple : <code>%d</code> un chiffre, <code>%a</code> une lettre, <code>%s</code> un espace, <code>.</code> n'importe quel caractère, <code>+</code> un ou plusieurs, <code>-</code> le moins possible, <code>%.</code> un vrai point. <code>s:match(motif)</code> renvoie les morceaux entre parenthèses.</p>
<pre>local module, nom = ("Base.Apple"):match("^(.-)%.(.+)$")
print(module, nom)   -- Base   Apple</pre>
<p>C'est très utile dans un mod : un type complet « Module.Type » se découpe ainsi, et <code>s:gmatch("[^;]+")</code> parcourt une liste écrite <code>"a;b;c"</code>, comme dans les scripts du jeu.</p>`,
ex:`local message = "Horde repérée à 12 cases au nord"
print(message:upper())
print(message:find("Horde", 1, true))
print(message:match("(%d+) cases"))

for tag in ("base:hammer;base:tool"):gmatch("[^;]+") do
  print("tag : " .. tag)
end

print(string.format("Poids : %.1f kg, %d objets, %s", 2.456, 3, "ok"))`,
x:{c:`Écris <code>decouper(typeComplet)</code> qui renvoie le module et le nom d'un type d'objet. Le script doit afficher <code>Base / Apple</code> puis <code>MonMod / RationSurvie</code>.`,
code:`-- Écris decouper ici


local m, n = decouper("Base.Apple")
print(m .. " / " .. n)
m, n = decouper("MonMod.RationSurvie")
print(m .. " / " .. n)
`,out:['^Base / Apple$','^MonMod / RationSurvie$'],ind:`<code>return typeComplet:match("^(.-)%.(.+)$")</code> : le <code>%.</code> désigne un vrai point, et chaque paire de parenthèses capture un morceau.`,
sol:`local function decouper(typeComplet)
  return typeComplet:match("^(.-)%.(.+)$")
end

local m, n = decouper("Base.Apple")
print(m .. " / " .. n)
m, n = decouper("MonMod.RationSurvie")
print(m .. " / " .. n)`}},

{id:'modules',mod:'Lua intermédiaire',t:'Modules, require et espaces de noms',
h:`<p>Un vrai mod se découpe en plusieurs fichiers. Un fichier peut servir de <b>module</b> : il crée une table, y range ses fonctions, et la <b>renvoie</b> à la fin.</p>
<pre>-- media/lua/shared/MonMod/Outils.lua
local Outils = {}
function Outils.arrondir(x) return math.floor(x + 0.5) end
return Outils</pre>
<p>Un autre fichier le récupère avec <code>require "MonMod/Outils"</code> : le chemin part de <code>media/lua/shared/</code>, <code>client/</code> ou <code>server/</code>, sans l'extension <code>.lua</code>. Un fichier n'est exécuté qu'<b>une fois</b> : les <code>require</code> suivants renvoient la même table. On s'en sert aussi pour charger un fichier du jeu avant de l'utiliser, comme <code>require "TimedActions/ISBaseTimedAction"</code>.</p>
<p>Tous les mods partagent les mêmes <b>variables globales</b>. Une globale nommée <code>config</code> ou <code>Utils</code> risque d'écraser celle d'un autre mod. La règle : des <code>local</code> partout, et au plus <b>une</b> table globale au nom de ton mod.</p>
<pre>MonMod = MonMod or {}   -- crée la table, ou reprend celle d'un autre fichier du mod
MonMod.version = "1.0"</pre>
<p>Rappel : les fichiers sont chargés dans l'ordre <code>shared</code>, <code>client</code>, <code>server</code>, puis alphabétique. Un <code>require</code> force le chargement d'un fichier au bon moment, quel que soit son nom.</p>`,
ex:`--!fichier MonMod/common/media/lua/shared/MonMod/Outils.lua
local Outils = {}

function Outils.pourcentage(valeur)
  return math.floor(valeur * 100 + 0.5) .. " %"
end

print("[MonMod] Outils chargé")
return Outils
--!fichier MonMod/common/media/lua/client/MonMod_Client.lua
local Outils = require "MonMod/Outils"
local Outils2 = require "MonMod/Outils"
print("Même table ? " .. tostring(Outils == Outils2))

MonMod = MonMod or {}
MonMod.version = "1.0"

Events.OnGameStart.Add(function()
  local faim = getPlayer():getStats():get(CharacterStat.HUNGER)
  print("Faim : " .. Outils.pourcentage(faim))
end)`,
x:{c:`Crée le module <code>MonMod/Butin</code> dans <code>shared</code> : il renvoie une table avec une fonction <code>Butin.tirer()</code> qui renvoie toujours <code>"Base.Nails"</code> pour l'instant. Dans le fichier client, récupère-le avec <code>require</code> et, au début de la partie, ajoute l'objet tiré à l'inventaire et affiche <code>Butin : Nails</code>.`,
code:`--!fichier MonMod/common/media/lua/shared/MonMod/Butin.lua
-- crée la table Butin, sa fonction tirer(), puis renvoie la table

--!fichier MonMod/common/media/lua/client/MonMod_Client.lua
-- récupère le module avec require, puis utilise-le au début de la partie
`,out:['^Butin : Nails$'],src:[['require\\s*\\(?\\s*"MonMod/Butin"','Charge le module avec require "MonMod/Butin"'],['return\\s+Butin','Le module doit se terminer par return Butin']],
lua:`verifier(getPlayer():getInventory():contains("Base.Nails"), "Ajoute l'objet tiré à l'inventaire du joueur")`,
ind:`Le module : <code>local Butin = {}</code>, <code>function Butin.tirer() return "Base.Nails" end</code>, <code>return Butin</code>. Le client : <code>local Butin = require "MonMod/Butin"</code>, puis dans l'événement : <code>local objet = getPlayer():getInventory():AddItem(Butin.tirer())</code> et <code>print("Butin : " .. objet:getType())</code>.`,
sol:`--!fichier MonMod/common/media/lua/shared/MonMod/Butin.lua
local Butin = {}

function Butin.tirer()
  return "Base.Nails"
end

return Butin
--!fichier MonMod/common/media/lua/client/MonMod_Client.lua
local Butin = require "MonMod/Butin"

Events.OnGameStart.Add(function()
  local objet = getPlayer():getInventory():AddItem(Butin.tirer())
  print("Butin : " .. objet:getType())
end)`}},

/* ═══════════════ LUA AVANCÉ ═══════════════ */
{id:'metatables',mod:'Lua avancé',t:'Métatables',
h:`<p>Une <b>métatable</b> change le comportement d'une table. On l'attache avec <code>setmetatable(t, mt)</code>, et elle contient des <b>métaméthodes</b>, des fonctions aux noms réservés :</p>
<ul><li><code>__index</code> : appelée quand on lit une clé absente (ou une table où chercher) : c'est la base des valeurs par défaut et de l'héritage ;</li>
<li><code>__newindex</code> : quand on écrit une clé absente ;</li>
<li><code>__add</code>, <code>__sub</code>, <code>__eq</code>, <code>__lt</code> : les opérateurs <code>+ - == &lt;</code> ;</li>
<li><code>__tostring</code> : ce qu'affiche <code>print</code> ; <code>__call</code> : appeler la table comme une fonction.</li></ul>
<pre>local defauts = {sante = 100, faim = 0}
local survivant = setmetatable({nom = "Kate"}, {__index = defauts})
print(survivant.sante)   -- 100 : trouvé dans defauts</pre>
<p><code>rawget(t, k)</code> et <code>rawset(t, k, v)</code> lisent et écrivent sans passer par les métaméthodes. Dans Project Zomboid, toutes les classes Lua du jeu (fenêtres, actions…) reposent sur <code>__index</code>. C'est aussi grâce à une métatable que l'atelier refuse <code>joueur.monChamp = 1</code> sur un objet Java.</p>`,
ex:`local Case = {}
Case.__index = Case
Case.__add = function(a, b) return Case.nouvelle(a.x + b.x, a.y + b.y) end
Case.__eq = function(a, b) return a.x == b.x and a.y == b.y end
Case.__tostring = function(c) return "case " .. c.x .. ", " .. c.y end

function Case.nouvelle(x, y)
  return setmetatable({x = x, y = y}, Case)
end

local maison = Case.nouvelle(10605, 9603)
local decalage = Case.nouvelle(2, -1)
print(maison + decalage)
print(maison == Case.nouvelle(10605, 9603))

local journal = setmetatable({}, {__newindex = function(t, k, v)
  print("Nouvelle entrée : " .. k)
  rawset(t, k, v)
end})
journal.jour1 = "Arrivée à Muldraugh"`,
x:{c:`Complète <code>Reserve</code> : <code>Reserve.__add</code> additionne les rations de deux réserves, et <code>Reserve.__tostring</code> affiche <code>Réserve : 7 rations</code>. Le script affiche alors <code>Réserve : 7 rations</code>.`,
code:`local Reserve = {}
Reserve.__index = Reserve

function Reserve.nouvelle(rations)
  return setmetatable({rations = rations}, Reserve)
end

-- Écris Reserve.__add et Reserve.__tostring ici


local cuisine = Reserve.nouvelle(3)
local cave = Reserve.nouvelle(4)
print(cuisine + cave)
`,out:['^Réserve : 7 rations$'],ind:`<code>Reserve.__add = function(a, b) return Reserve.nouvelle(a.rations + b.rations) end</code> et <code>Reserve.__tostring = function(r) return "Réserve : " .. r.rations .. " rations" end</code>.`,
sol:`local Reserve = {}
Reserve.__index = Reserve

function Reserve.nouvelle(rations)
  return setmetatable({rations = rations}, Reserve)
end

Reserve.__add = function(a, b)
  return Reserve.nouvelle(a.rations + b.rations)
end

Reserve.__tostring = function(r)
  return "Réserve : " .. r.rations .. " rations"
end

local cuisine = Reserve.nouvelle(3)
local cave = Reserve.nouvelle(4)
print(cuisine + cave)`}},

{id:'poo',mod:'Lua avancé',t:'Classes et héritage : le modèle du jeu',
h:`<p>Lua n'a pas de mot-clé <code>class</code>, mais les métatables suffisent pour faire de la programmation orientée objet. Project Zomboid utilise partout le même modèle, défini dans <code>ISBaseObject</code> : une méthode <code>derive</code> pour créer une sous-classe, et une méthode <code>new</code> pour créer un objet.</p>
<pre>ISBaseObject = {}
function ISBaseObject:derive(type)
  local o = {}
  setmetatable(o, self)
  self.__index = self
  o.Type = type
  return o
end</pre>
<p>Les deux-points sont un raccourci : <code>function Classe:methode(x)</code> équivaut à <code>function Classe.methode(self, x)</code>, et <code>objet:methode(x)</code> à <code>objet.methode(objet, x)</code>. <code>self</code> est l'objet sur lequel on appelle la méthode.</p>
<p>Pour appeler la version du <b>parent</b> d'une méthode qu'on a redéfinie, on écrit son nom complet avec un point et on passe <code>self</code> : <code>ISBaseTimedAction.perform(self)</code>, <code>ISCollapsableWindow.createChildren(self)</code>. Tu retrouveras ce geste dans toutes les actions et fenêtres du jeu.</p>`,
ex:`local Survivant = ISBaseObject:derive("Survivant")

function Survivant:new(nom)
  local o = {}
  setmetatable(o, self)
  self.__index = self
  o.nom = nom
  o.sante = 100
  return o
end

function Survivant:blesser(n)
  self.sante = math.max(0, self.sante - n)
  print(self.nom .. " : " .. self.sante .. " PV")
end

local Pompier = Survivant:derive("Pompier")
function Pompier:blesser(n)
  print(self.nom .. " encaisse mieux")
  Survivant.blesser(self, math.floor(n / 2))   -- appel du parent
end

Survivant:new("Kate"):blesser(30)
Pompier:new("Bob"):blesser(30)
print(Pompier.Type)`,
x:{c:`Crée la classe <code>Medecin</code> dérivée de <code>Survivant</code>, avec une méthode <code>soigner(cible)</code> qui remet la santé de la cible à 100 et affiche <code>Bob soigne Kate</code>. Le script affiche ensuite <code>Kate : 100 PV</code>.`,
code:`local Survivant = ISBaseObject:derive("Survivant")
function Survivant:new(nom)
  local o = {}
  setmetatable(o, self)
  self.__index = self
  o.nom = nom
  o.sante = 100
  return o
end

-- Crée la classe Medecin et sa méthode soigner


local kate = Survivant:new("Kate")
kate.sante = 35
local bob = Medecin:new("Bob")
bob:soigner(kate)
print(kate.nom .. " : " .. kate.sante .. " PV")
`,out:['^Bob soigne Kate$','^Kate : 100 PV$'],src:[['Survivant:derive\\(','Crée Medecin avec Survivant:derive("Medecin")']],
ind:`<code>Medecin = Survivant:derive("Medecin")</code> (sans local, ou avec), puis <code>function Medecin:soigner(cible) cible.sante = 100 print(self.nom .. " soigne " .. cible.nom) end</code>. <code>Medecin:new</code> est hérité de <code>Survivant</code>.`,
sol:`local Survivant = ISBaseObject:derive("Survivant")
function Survivant:new(nom)
  local o = {}
  setmetatable(o, self)
  self.__index = self
  o.nom = nom
  o.sante = 100
  return o
end

local Medecin = Survivant:derive("Medecin")
function Medecin:soigner(cible)
  cible.sante = 100
  print(self.nom .. " soigne " .. cible.nom)
end

local kate = Survivant:new("Kate")
kate.sante = 35
local bob = Medecin:new("Bob")
bob:soigner(kate)
print(kate.nom .. " : " .. kate.sante .. " PV")`}},

{id:'erreurs',mod:'Lua avancé',t:'Erreurs, pcall et code défensif',
h:`<p>Quand une fonction de ton mod plante pendant un événement, Project Zomboid écrit l'erreur dans <code>console.txt</code> (et en mode debug, affiche un compteur rouge) puis continue. Mais la fonction s'est arrêtée au milieu : le joueur a peut-être perdu un objet sans recevoir l'autre. Et une erreur dans <code>OnTick</code> se répète à chaque image.</p>
<p><code>error("message")</code> déclenche une erreur. <code>pcall(f, ...)</code> appelle <code>f</code> en « mode protégé » : il renvoie <code>true</code> et les résultats si tout va bien, ou <code>false</code> et le message d'erreur.</p>
<pre>local ok, err = pcall(function() error("plus de piles") end)
print(ok, err)   -- false   ...plus de piles</pre>
<p><code>assert(valeur, "message")</code> déclenche une erreur si la valeur est fausse. Mais dans un mod, le plus efficace reste le <b>code défensif</b> : vérifier qu'une valeur existe avant de s'en servir.</p>
<pre>local item = inv:getItemFromType("Base.Battery")
if not item then return end          -- pas de pile : on s'arrête calmement
local n = tonumber(texte) or 0       -- texte non numérique : 0</pre>
<p>Garde <code>pcall</code> pour ce qui peut vraiment échouer (lire une donnée externe, appeler un autre mod) : il ne sert pas à cacher ses propres bugs.</p>`,
ex:`local function lirePiles(texte)
  local n = tonumber(texte)
  if not n then
    error("« " .. tostring(texte) .. " » n'est pas un nombre")
  end
  return n
end

for _, essai in ipairs({"4", "beaucoup"}) do
  local ok, resultat = pcall(lirePiles, essai)
  if ok then
    print("Piles : " .. resultat)
  else
    print("Erreur attrapée : " .. resultat)
  end
end

Events.OnGameStart.Add(function()
  local pile = getPlayer():getInventory():getItemFromType("Base.Battery")
  if not pile then
    print("Pas de pile : on s'arrête sans planter")
    return
  end
  print("Pile trouvée")
end)`,
x:{c:`<code>retirerRation(inv)</code> plante quand il n'y a pas de pain. Rends-la défensive : si l'inventaire ne contient pas de <code>Base.Bread</code>, elle affiche <code>Aucune ration</code> et renvoie <code>false</code> ; sinon elle retire le pain, affiche <code>Ration mangée</code> et renvoie <code>true</code>. La console ne doit plus montrer d'erreur.`,
code:`local function retirerRation(inv)
  local pain = inv:getItemFromType("Base.Bread")
  inv:Remove(pain)
  print("Ration mangée : " .. pain:getName())
  return true
end

Events.OnGameStart.Add(function()
  local inv = getPlayer():getInventory()
  inv:AddItem("Base.Bread")
  retirerRation(inv)
  retirerRation(inv)
end)
`,out:['^Ration mangée','^Aucune ration$'],
ind:`Juste après <code>getItemFromType</code> : <code>if not pain then print("Aucune ration") return false end</code>. Le nom du pain doit être lu <b>avant</b> de le retirer, ou simplement affiche <code>Ration mangée</code>.`,
sol:`local function retirerRation(inv)
  local pain = inv:getItemFromType("Base.Bread")
  if not pain then
    print("Aucune ration")
    return false
  end
  inv:Remove(pain)
  print("Ration mangée : " .. pain:getName())
  return true
end

Events.OnGameStart.Add(function()
  local inv = getPlayer():getInventory()
  inv:AddItem("Base.Bread")
  retirerRation(inv)
  retirerRation(inv)
end)`}},

{id:'lua51',mod:'Lua avancé',t:'Lua 5.1 et Kahlua : les particularités',
h:`<p>Kahlua est un interpréteur Lua 5.1 écrit en Java. La plupart du Lua que tu trouves en ligne marche, mais beaucoup d'exemples visent Lua 5.3, 5.4 ou le Luau de Roblox. Voici ce qui change.</p>
<ul><li><b>Syntaxe absente</b> : <code>+=</code> et compagnie, <code>//</code> (écris <code>math.floor(a / b)</code>), <code>goto</code> et <code>::étiquette::</code>, <code>continue</code>, les opérateurs bit à bit <code>&amp; | ~ &lt;&lt; &gt;&gt;</code>, l'interpolation <code>\`texte {x}\`</code> et les annotations de type.</li>
<li><b>Bibliothèque</b> : <code>unpack</code> est global (pas <code>table.unpack</code>), pas de <code>table.pack</code> ni de <code>table.move</code>, pas de <code>utf8</code>, pas de <code>io</code> ni de <code>os.remove</code> (le jeu fournit <code>getFileWriter</code> et <code>getFileReader</code> pour son dossier). <code>loadstring</code>, retiré pour raisons de sécurité, est revenu en 42.21.</li>
<li><b>Un seul type de nombre</b> (double) : <code>10 / 2</code> vaut <code>5</code>, il n'y a pas d'entiers séparés ni de <code>math.type</code>.</li>
<li><b>Objets Java</b> : leurs listes commencent à 0 (<code>size()</code>, <code>get(i)</code>), on appelle leurs méthodes avec deux-points, on ne peut pas leur ajouter de champ, et <code>==</code> compare l'objet, pas son contenu.</li></ul>
<p>Le simulateur de l'atelier refuse la syntaxe des Lua plus récents avec un message qui donne l'équivalent Lua 5.1, et les fonctions absentes provoquent une erreur claire.</p>`,
ex:`local valeurs = {4, 9, 2}
print(math.max(unpack(valeurs)))     -- unpack global
print(7 / 2, math.floor(7 / 2))      -- 3.5   3
print(10 / 2)                        -- 5 (un seul type de nombre)

-- sauter des éléments sans continue
for i = 1, 6 do
  if i % 3 ~= 0 then
    print("Case " .. i .. " fouillée")
  end
end

local ok, err = pcall(function() return table.unpack(valeurs) end)
print(err)`,
x:{c:`Ce code vient d'un tutoriel Roblox. Corrige-le pour Lua 5.1 : il doit afficher <code>Total : 12</code>, <code>Paquets : 3</code> et <code>Plus grand : 6</code>.`,
code:`local stocks = {2, 4, 6}
local total = 0
for _, n in stocks do
  if n == 0 then continue end
  total += n
end
print("Total : " .. total)
print("Paquets : " .. total // 4)
print("Plus grand : " .. math.max(table.unpack(stocks)))
`,out:['^Total : 12$','^Paquets : 3$','^Plus grand : 6$'],
ind:`Quatre corrections : <code>ipairs(stocks)</code>, un <code>if n ~= 0 then ... end</code> au lieu de <code>continue</code>, <code>total = total + n</code>, <code>math.floor(total / 4)</code> et <code>unpack(stocks)</code>.`,
sol:`local stocks = {2, 4, 6}
local total = 0
for _, n in ipairs(stocks) do
  if n ~= 0 then
    total = total + n
  end
end
print("Total : " .. total)
print("Paquets : " .. math.floor(total / 4))
print("Plus grand : " .. math.max(unpack(stocks)))`}}
);
}
