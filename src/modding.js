/* Modding avancé : ModData, options de bac à sable, menus, actions chronométrées, interface, multijoueur, débogage, Workshop */
{
const avantBac=(...ls)=>LESSONS.splice(LESSONS.findIndex(l=>l.id==='bac-a-sable'),0,...ls);
avantBac(
{id:'moddata',mod:'Modding avancé',t:'ModData et sauvegarde',
h:`<p>Quand le joueur quitte et recharge sa partie, Project Zomboid relance tout le Lua de zéro : <b>toutes tes variables sont perdues</b>. Pour garder une information d'une session à l'autre, on la range dans les <b>ModData</b>, une table Lua que le jeu enregistre avec la sauvegarde.</p>
<pre>local md = joueur:getModData()         -- liée au joueur
md.MonMod_jours = (md.MonMod_jours or 0) + 1
local mdObjet = item:getModData()      -- liée à un objet (suit l'objet partout)
local mdCase = case:getModData()       -- liée à une case du monde
local global = ModData.getOrCreate("MonMod")  -- liée à la partie entière</pre>
<p>Les ModData ne gardent que des <b>nombres</b>, des <b>textes</b>, des <b>booléens</b> et des <b>tables</b> de ces valeurs : pas de fonction, pas d'objet Java (garde l'identifiant ou les coordonnées à la place). Préfixe tes clés par le nom du mod, car tous les mods partagent la même table du joueur.</p>
<p>Le geste à retenir pour lire une valeur qui n'existe peut-être pas encore : <code>md.cle = md.cle or valeurParDefaut</code>. Pour les ModData globales, on les prépare dans <code>Events.OnInitGlobalModData</code>, appelé à chaque chargement de partie. En multijoueur, celles du serveur ne sont envoyées aux clients que si on appelle <code>ModData.transmit("MonMod")</code>.</p>
<p>Dans l'atelier, le bouton <b>Sauver et recharger</b> fait exactement ce que fait le jeu : il sauvegarde, relance tout le Lua de ton mod, puis recharge la partie. Compare une variable locale et une ModData !</p>`,
ex:`local visitesLocales = 0

Events.OnGameStart.Add(function()
  local md = getPlayer():getModData()
  md.MonMod_visites = (md.MonMod_visites or 0) + 1
  visitesLocales = visitesLocales + 1
  print("ModData : " .. md.MonMod_visites .. " visite(s)")
  print("Variable locale : " .. visitesLocales .. " visite(s)")
end)

Events.OnInitGlobalModData.Add(function(nouvellePartie)
  local g = ModData.getOrCreate("MonMod")
  g.chargements = (g.chargements or 0) + 1
  print("Partie chargée " .. g.chargements .. " fois (nouvelle : " .. tostring(nouvellePartie) .. ")")
end)
-- Clique sur « Sauver et recharger » plusieurs fois`,
x:{c:`Compte les zombies tués par le joueur dans sa ModData (clé <code>MonMod_tues</code>), et affiche <code>Zombies tués : N</code> à chaque mort. Le compteur doit survivre à un <b>Sauver et recharger</b>. Teste avec <b>Tuer un zombie</b>.`,
code:`local tues = 0

Events.OnZombieDead.Add(function(zombie)
  tues = tues + 1
  print("Zombies tués : " .. tues)
end)
`,lua:`__tuerZombie()
__tuerZombie()
local md = getPlayer():getModData()
verifier(md.MonMod_tues == 2, "Après 2 zombies tués, getPlayer():getModData().MonMod_tues devrait valoir 2 (vaut " .. tostring(md.MonMod_tues) .. ")")`,
apres:`__tuerZombie()
local md = getPlayer():getModData()
verifier(md.MonMod_tues == 3, "Après un rechargement et un 3e zombie, le compteur devrait valoir 3 (vaut " .. tostring(md.MonMod_tues) .. ") : une variable locale repart de zéro")`,
ind:`Dans la fonction : <code>local md = getPlayer():getModData()</code>, puis <code>md.MonMod_tues = (md.MonMod_tues or 0) + 1</code> et <code>print("Zombies tués : " .. md.MonMod_tues)</code>.`,
sol:`Events.OnZombieDead.Add(function(zombie)
  local md = getPlayer():getModData()
  md.MonMod_tues = (md.MonMod_tues or 0) + 1
  print("Zombies tués : " .. md.MonMod_tues)
end)`}},

{id:'sandbox',mod:'Modding avancé',t:'Options de bac à sable',
h:`<p>Les <b>options de bac à sable</b> (sandbox) sont les réglages qu'on choisit en créant une partie ou un serveur. Un mod peut ajouter les siennes dans <code>media/sandbox-options.txt</code> : elles apparaissent dans une page à son nom, et chaque partie garde ses propres valeurs.</p>
<pre>VERSION = 1,

option MonMod.RationsDepart
{
    type = integer, min = 0, max = 10, default = 2,
    page = MonMod, translation = MonMod_RationsDepart,
}

option MonMod.Difficile
{
    type = boolean, default = false,
    page = MonMod, translation = MonMod_Difficile,
}</pre>
<p>Les types : <code>boolean</code>, <code>integer</code> et <code>double</code> (avec <code>min</code> et <code>max</code>), <code>string</code>, et <code>enum</code> (une liste de choix, avec <code>numValues</code> et <code>valueTranslation</code>). Nomme toujours l'option <code>MonMod.Nom</code> : le code la lit avec <code>SandboxVars.MonMod.RationsDepart</code>.</p>
<p>Les textes vont dans <code>Translate/XX/Sandbox.json</code> : <code>Sandbox_MonMod</code> pour le titre de la page, <code>Sandbox_MonMod_RationsDepart</code> pour l'option et <code>Sandbox_MonMod_RationsDepart_tooltip</code> pour l'info-bulle. Dans l'atelier, les options prennent leur valeur par défaut, et l'événement <code>OnNewGame(joueur, case)</code> n'est appelé qu'au tout début d'une nouvelle partie (pas après un rechargement).</p>`,
ex:`--!fichier MonMod/common/media/sandbox-options.txt
VERSION = 1,

option MonMod.BonusFaim
{
    type = double, min = 0.0, max = 1.0, default = 0.25,
    page = MonMod, translation = MonMod_BonusFaim,
}
--!fichier MonMod/common/media/lua/shared/Translate/FR/Sandbox.json
{
  "Sandbox_MonMod": "Mon mod",
  "Sandbox_MonMod_BonusFaim": "Faim retirée au réveil",
  "Sandbox_MonMod_BonusFaim_tooltip": "Entre 0 et 1."
}
--!fichier MonMod/common/media/lua/server/MonMod_Depart.lua
Events.OnGameStart.Add(function()
  local bonus = SandboxVars.MonMod.BonusFaim
  print("Option BonusFaim : " .. bonus)
  getPlayer():getStats():remove(CharacterStat.HUNGER, bonus)
end)`,
x:{c:`Crée l'option <code>MonMod.RationsDepart</code> (entier de 0 à 10, 2 par défaut) avec son texte français <code>Rations au départ</code>. Au début d'une nouvelle partie (<code>OnNewGame</code>), donne au joueur autant de <code>Base.Bread</code> que la valeur de l'option, et affiche <code>Rations données : 2</code>.`,
code:`--!fichier MonMod/common/media/sandbox-options.txt
VERSION = 1,

--!fichier MonMod/common/media/lua/shared/Translate/FR/Sandbox.json
{
}
--!fichier MonMod/common/media/lua/server/MonMod_Depart.lua
Events.OnNewGame.Add(function(joueur, case)
  -- donne les rations selon SandboxVars.MonMod.RationsDepart
end)
`,out:['^Rations données : 2$'],src:[['Sandbox_MonMod_RationsDepart"\\s*:\\s*"Rations au départ','Ajoute "Sandbox_MonMod_RationsDepart": "Rations au départ" dans Translate/FR/Sandbox.json'],['SandboxVars\\.MonMod\\.RationsDepart','Lis la valeur avec SandboxVars.MonMod.RationsDepart']],
lua:`verifier(SandboxVars.MonMod and SandboxVars.MonMod.RationsDepart == 2, "L'option MonMod.RationsDepart doit exister avec default = 2")
verifier(getPlayer():getInventory():getItemCount("Bread") == 2, "Le joueur doit recevoir 2 pains (Base.Bread)")`,
ind:`Le bloc : <code>option MonMod.RationsDepart { type = integer, min = 0, max = 10, default = 2, page = MonMod, translation = MonMod_RationsDepart, }</code>. Dans le Lua : <code>local n = SandboxVars.MonMod.RationsDepart</code>, une boucle <code>for i = 1, n do joueur:getInventory():AddItem("Base.Bread") end</code>, puis le <code>print</code>.`,
sol:`--!fichier MonMod/common/media/sandbox-options.txt
VERSION = 1,

option MonMod.RationsDepart
{
    type = integer, min = 0, max = 10, default = 2,
    page = MonMod, translation = MonMod_RationsDepart,
}
--!fichier MonMod/common/media/lua/shared/Translate/FR/Sandbox.json
{
  "Sandbox_MonMod": "Mon mod",
  "Sandbox_MonMod_RationsDepart": "Rations au départ"
}
--!fichier MonMod/common/media/lua/server/MonMod_Depart.lua
Events.OnNewGame.Add(function(joueur, case)
  local n = SandboxVars.MonMod.RationsDepart
  for i = 1, n do
    joueur:getInventory():AddItem("Base.Bread")
  end
  print("Rations données : " .. n)
end)`}},

{id:'menus-contextuels',mod:'Modding avancé',t:'Menus clic droit',
h:`<p>Le clic droit est le cœur de l'interface de Project Zomboid. Juste avant d'afficher un menu, le jeu déclenche un événement : ton mod peut y <b>ajouter ses options</b>.</p>
<pre>local function menuInventaire(numJoueur, menu, objets)
  local joueur = getSpecificPlayer(numJoueur)
  for _, v in ipairs(objets) do
    local objet = v
    if not instanceof(v, "InventoryItem") then objet = v.items[1] end
    if objet:getType() == "Bandage" then
      menu:addOption("Vérifier le bandage", objet, MonMod.verifier, joueur)
    end
  end
end
Events.OnFillInventoryObjectContextMenu.Add(menuInventaire)</pre>
<p><code>objets</code> est une table Lua : chaque élément est soit un objet, soit une <b>pile</b> (quand plusieurs objets identiques sont regroupés), une table dont le champ <code>items</code> liste les objets. D'où la ligne avec <code>instanceof</code>, que tu retrouveras dans presque tous les mods.</p>
<p><code>menu:addOption(texte, cible, fonction, param1, param2...)</code> ajoute une ligne ; au clic, le jeu appelle <code>fonction(cible, param1, param2...)</code>. L'option renvoyée se règle : <code>option.notAvailable = true</code> la grise, et <code>option.toolTip</code> reçoit une info-bulle (<code>ISInventoryPaneContextMenu.addToolTip()</code>, puis <code>.description</code>). Pour un sous-menu : <code>local sous = ISContextMenu:getNew(menu)</code> puis <code>menu:addSubMenu(option, sous)</code>.</p>
<p>Pour le clic droit sur le monde : <code>Events.OnFillWorldObjectContextMenu.Add(function(numJoueur, menu, objetsMonde, test) ... end)</code>, où <code>objetsMonde</code> liste les objets de la case cliquée (sol, meubles, conteneurs). Dans l'atelier, fais un clic droit dans l'inventaire (ou le bouton ⋮) et sur les cases de la vue.</p>`,
ex:`local function lire(objet, joueur)
  joueur:Say("C'est un " .. objet:getName() .. ", " .. objet:getWeight() .. " kg")
end

Events.OnFillInventoryObjectContextMenu.Add(function(numJoueur, menu, objets)
  local joueur = getSpecificPlayer(numJoueur)
  local objet = objets[1]
  if not instanceof(objet, "InventoryItem") then objet = objet.items[1] end
  local option = menu:addOption("Examiner", objet, lire, joueur)
  if objet:getWeight() > 1 then
    option.notAvailable = true
    local tip = ISInventoryPaneContextMenu.addToolTip()
    tip.description = "Trop lourd pour l'examiner d'une main"
    option.toolTip = tip
  end
end)

Events.OnFillWorldObjectContextMenu.Add(function(numJoueur, menu, objetsMonde, test)
  for _, obj in ipairs(objetsMonde) do
    if obj:getContainer() then
      menu:addOption("Compter le contenu", obj, function(o)
        print(o:getObjectName() .. " : " .. o:getContainer():getItems():size() .. " objet(s)")
      end)
    end
  end
end)`,
x:{c:`Ajoute l'option <code>Inspecter</code> au menu des objets de <b>nourriture</b> seulement (<code>instanceof(objet, "Food")</code>). Au clic, le joueur dit <code>Ça se mange</code>. L'option ne doit pas apparaître sur le couteau.`,
code:`Events.OnFillInventoryObjectContextMenu.Add(function(numJoueur, menu, objets)
  local joueur = getSpecificPlayer(numJoueur)
  -- récupère l'objet (attention aux piles), puis ajoute l'option si c'est de la nourriture
end)
`,src:[['addOption\\(\\s*"Inspecter"','Ajoute l\'option avec menu:addOption("Inspecter", ...)']],
lua:`local m = __clicDroitObjet("Apple")
verifier(__trouverOption(m, "Inspecter"), "L'option « Inspecter » doit apparaître sur la pomme")
__choisir(m, "Inspecter")
local dit = false
for _, b in ipairs(__S.M.bulles) do if b.txt == "Ça se mange" then dit = true end end
verifier(dit, "Au clic, le joueur doit dire « Ça se mange » avec joueur:Say(...)")
verifier(not __trouverOption(__clicDroitObjet("KitchenKnife"), "Inspecter"), "Le couteau n'est pas de la nourriture : l'option ne doit pas y apparaître")
getPlayer():getInventory():AddItem("Base.Apple")
verifier(__trouverOption(__clicDroitObjet("Apple"), "Inspecter"), "Avec deux pommes, le jeu envoie une pile : utilise objet.items[1] quand ce n'est pas un InventoryItem")`,
ind:`<code>local objet = objets[1]</code>, puis <code>if not instanceof(objet, "InventoryItem") then objet = objet.items[1] end</code>. Ensuite <code>if instanceof(objet, "Food") then menu:addOption("Inspecter", objet, function() joueur:Say("Ça se mange") end) end</code>.`,
sol:`Events.OnFillInventoryObjectContextMenu.Add(function(numJoueur, menu, objets)
  local joueur = getSpecificPlayer(numJoueur)
  local objet = objets[1]
  if not instanceof(objet, "InventoryItem") then
    objet = objet.items[1]
  end
  if instanceof(objet, "Food") then
    menu:addOption("Inspecter", objet, function(cible)
      joueur:Say("Ça se mange")
    end)
  end
end)`}},

{id:'actions-chronometrees',mod:'Modding avancé',t:'Actions chronométrées',
h:`<p>Fouiller, réparer, lire, coudre : dans Project Zomboid, presque tout prend du temps, avec une barre de progression. Ce sont des <b>actions chronométrées</b> (timed actions), des classes dérivées de <code>ISBaseTimedAction</code> qu'on place dans la <b>file d'actions</b> du personnage.</p>
<pre>require "TimedActions/ISBaseTimedAction"
MonMod_Reparer = ISBaseTimedAction:derive("MonMod_Reparer")

function MonMod_Reparer:new(personnage, objet)
  local o = ISBaseTimedAction.new(self, personnage)
  o.objet = objet
  o.maxTime = o:getDuration()
  return o
end
function MonMod_Reparer:getDuration() return 150 end
function MonMod_Reparer:isValid()                 -- encore possible ?
  return self.character:getInventory():contains(self.objet)
end
function MonMod_Reparer:start() end               -- au début (animation, son)
function MonMod_Reparer:update() end              -- pendant
function MonMod_Reparer:stop() ISBaseTimedAction.stop(self) end   -- si interrompue
function MonMod_Reparer:perform()                 -- à la fin, réussie
  self.objet:setCondition(self.objet:getConditionMax())
  ISBaseTimedAction.perform(self)                 -- libère la file : obligatoire
end

ISTimedActionQueue.add(MonMod_Reparer:new(joueur, marteau))</pre>
<p><code>maxTime</code> est la durée (en unités du jeu, environ 50 par minute de jeu dans l'atelier) ; en Build 42, on la calcule dans <code>getDuration()</code>. <code>isValid()</code> est vérifiée avant et pendant : si elle renvoie <code>false</code>, l'action s'arrête. Pour aller jusqu'à un objet avant d'agir : <code>luautils.walkAdj(joueur, case)</code>, puis ajoute ton action.</p>
<p>En multijoueur Build 42, le serveur vérifie les actions : le travail qui modifie le monde va dans une méthode <code>complete()</code>, exécutée côté serveur (en solo, juste après <code>perform()</code>), et la classe doit être une variable globale pour que le serveur la retrouve.</p>`,
ex:`require "TimedActions/ISBaseTimedAction"

MonMod_Lire = ISBaseTimedAction:derive("MonMod_Lire")

function MonMod_Lire:new(personnage)
  local o = ISBaseTimedAction.new(self, personnage)
  o.maxTime = o:getDuration()
  return o
end
function MonMod_Lire:getDuration() return 120 end
function MonMod_Lire:isValid() return true end
function MonMod_Lire:start() self.character:Say("Voyons ce carnet...") end
function MonMod_Lire:stop() ISBaseTimedAction.stop(self) end
function MonMod_Lire:perform()
  self.character:getStats():set(CharacterStat.BOREDOM, 0)
  self.character:Say("Passionnant !")
  ISBaseTimedAction.perform(self)
end

Events.OnGameStart.Add(function()
  ISTimedActionQueue.add(MonMod_Lire:new(getPlayer()))
end)`,
x:{c:`Termine l'action <code>MonMod_Fouiller</code> : durée 100 dans <code>getDuration()</code>, et à la fin (<code>perform</code>) elle ajoute un <code>Base.ScrapMetal</code> à l'inventaire, affiche <code>Fouille terminée</code>, puis libère la file. Lance-la au début de la partie.`,
code:`require "TimedActions/ISBaseTimedAction"

MonMod_Fouiller = ISBaseTimedAction:derive("MonMod_Fouiller")

function MonMod_Fouiller:new(personnage)
  local o = ISBaseTimedAction.new(self, personnage)
  o.maxTime = o:getDuration()
  return o
end

function MonMod_Fouiller:getDuration()
  -- renvoie la durée
end

function MonMod_Fouiller:isValid() return true end

function MonMod_Fouiller:perform()
  -- ajoute le butin, affiche le message, libère la file
end

Events.OnGameStart.Add(function()
  -- ajoute l'action dans la file du joueur
end)
`,out:['^Fouille terminée$'],src:[['ISBaseTimedAction\\.perform\\(\\s*self\\s*\\)','perform() doit finir par ISBaseTimedAction.perform(self)'],['ISTimedActionQueue\\.add','Lance l\'action avec ISTimedActionQueue.add(...)']],
lua:`verifier(getPlayer():getInventory():contains("ScrapMetal"), "Le joueur doit avoir reçu Base.ScrapMetal")
verifier(MonMod_Fouiller:getDuration() == 100, "getDuration() doit renvoyer 100")
verifier(not ISTimedActionQueue.isPlayerDoingAction(getPlayer()), "La file d'actions doit être vide à la fin")`,
ind:`<code>return 100</code> dans <code>getDuration</code>. Dans <code>perform</code> : <code>self.character:getInventory():AddItem("Base.ScrapMetal")</code>, <code>print("Fouille terminée")</code>, <code>ISBaseTimedAction.perform(self)</code>. Au départ : <code>ISTimedActionQueue.add(MonMod_Fouiller:new(getPlayer()))</code>.`,
sol:`require "TimedActions/ISBaseTimedAction"

MonMod_Fouiller = ISBaseTimedAction:derive("MonMod_Fouiller")

function MonMod_Fouiller:new(personnage)
  local o = ISBaseTimedAction.new(self, personnage)
  o.maxTime = o:getDuration()
  return o
end

function MonMod_Fouiller:getDuration()
  return 100
end

function MonMod_Fouiller:isValid() return true end

function MonMod_Fouiller:perform()
  self.character:getInventory():AddItem("Base.ScrapMetal")
  print("Fouille terminée")
  ISBaseTimedAction.perform(self)
end

Events.OnGameStart.Add(function()
  ISTimedActionQueue.add(MonMod_Fouiller:new(getPlayer()))
end)`}},

{id:'interface-isui',mod:'Modding avancé',t:"Fenêtres d'interface (ISUI)",
h:`<p>Les fenêtres de Project Zomboid sont écrites en Lua avec la bibliothèque <b>ISUI</b> : <code>ISPanel</code> (un cadre), <code>ISCollapsableWindow</code> (une fenêtre avec barre de titre et croix), <code>ISButton</code>, <code>ISLabel</code>, <code>ISTextEntryBox</code>, <code>ISScrollingListBox</code>… On crée sa fenêtre en dérivant l'une d'elles.</p>
<pre>MonMod_Carnet = ISCollapsableWindow:derive("MonMod_Carnet")

function MonMod_Carnet:new(x, y, largeur, hauteur)
  local o = ISCollapsableWindow.new(self, x, y, largeur, hauteur)
  o.title = "Carnet"
  return o
end

function MonMod_Carnet:createChildren()
  ISCollapsableWindow.createChildren(self)       -- barre de titre du parent
  self.texte = ISLabel:new(10, 25, 20, "Jour 1", 1, 1, 1, 1, UIFont.Small, true)
  self:addChild(self.texte)
  self.bouton = ISButton:new(10, 55, 90, 25, "Fermer", self, MonMod_Carnet.onFermer)
  self.bouton:initialise()
  self:addChild(self.bouton)
end

function MonMod_Carnet:onFermer(bouton) self:close() end
function MonMod_Carnet:update() self.texte:setName("Heure : " .. getGameTime():getHour()) end

local fenetre = MonMod_Carnet:new(100, 100, 240, 110)
fenetre:initialise()
fenetre:addToUIManager()</pre>
<p>Les coordonnées sont en pixels depuis le coin haut-gauche de l'écran, puis de la fenêtre pour ses enfants. <code>createChildren</code> crée les éléments une fois ; <code>update</code> est appelée à chaque image (une fois par minute dans l'atelier) pour mettre à jour les textes ; <code>render</code> permet de dessiner avec <code>self:drawText(texte, x, y, r, g, b, a, police)</code> et <code>self:drawRect(...)</code>. Un bouton appelle <code>onclick(cible, bouton)</code>.</p>
<p>Pour ouvrir la fenêtre avec une touche : <code>Events.OnKeyPressed.Add(function(touche) if touche == Keyboard.KEY_J then ... end end)</code>. Dans l'atelier, clique dans la vue pour lui donner le clavier ; les fenêtres s'y affichent et se déplacent par leur barre de titre.</p>`,
ex:`MonMod_Horloge = ISCollapsableWindow:derive("MonMod_Horloge")

function MonMod_Horloge:new(x, y, w, h)
  local o = ISCollapsableWindow.new(self, x, y, w, h)
  o.title = "Horloge de survie"
  return o
end

function MonMod_Horloge:createChildren()
  ISCollapsableWindow.createChildren(self)
  self.bouton = ISButton:new(10, 70, 100, 25, "Dire l'heure", self, MonMod_Horloge.onDire)
  self.bouton:initialise()
  self:addChild(self.bouton)
end

function MonMod_Horloge:onDire()
  getPlayer():Say("Il est " .. getGameTime():getHour() .. " h")
end

function MonMod_Horloge:render()
  local t = getGameTime()
  self:drawText(string.format("%02d:%02d", t:getHour(), t:getMinutes()), 12, 28, 0.85, 0.76, 0.48, 1, UIFont.Large)
end

local fenetre = nil
Events.OnKeyPressed.Add(function(touche)
  if touche ~= Keyboard.KEY_J then return end
  if fenetre and fenetre:isVisible() then fenetre:close() return end
  fenetre = MonMod_Horloge:new(60, 60, 220, 110)
  fenetre:initialise()
  fenetre:addToUIManager()
end)
print("Clique dans la vue, puis appuie sur J")`,
x:{c:`Termine la fenêtre <code>MonMod_Compteur</code> : un <code>ISLabel</code> qui affiche <code>Zombies : N</code> (mis à jour dans <code>update</code> avec <code>getPlayer():getZombieKills()</code>) et un bouton <code>Fermer</code> qui ferme la fenêtre. Ouvre-la au début de la partie.`,
code:`MonMod_Compteur = ISCollapsableWindow:derive("MonMod_Compteur")

function MonMod_Compteur:new(x, y, w, h)
  local o = ISCollapsableWindow.new(self, x, y, w, h)
  o.title = "Compteur"
  return o
end

function MonMod_Compteur:createChildren()
  ISCollapsableWindow.createChildren(self)
  -- un ISLabel (self.texte) et un ISButton "Fermer"
end

function MonMod_Compteur:update()
  -- self.texte:setName(...)
end

Events.OnGameStart.Add(function()
  -- crée la fenêtre, initialise-la et ajoute-la à l'écran
end)
`,src:[['ISButton:new\\(','Crée un bouton avec ISButton:new(...)'],['ISLabel:new\\(','Crée un texte avec ISLabel:new(...)']],
lua:`verifier(__fenetresVisibles() >= 1, "La fenêtre doit être affichée (initialise() puis addToUIManager())")
__tuerZombie()
__S.majUI()
verifier(__texteUI():find("Zombies : 1", 1, true), "Après un zombie tué, la fenêtre doit afficher « Zombies : 1 » (mets à jour le texte dans update)")
__cliquerBouton("Fermer")
verifier(__fenetresVisibles() == 0, "Le bouton Fermer doit fermer la fenêtre (self:close())")`,
ind:`Dans <code>createChildren</code> : <code>self.texte = ISLabel:new(10, 25, 20, "Zombies : 0", 1, 1, 1, 1, UIFont.Small, true)</code> et <code>self:addChild(self.texte)</code> ; puis <code>ISButton:new(10, 55, 80, 25, "Fermer", self, function(fenetre) fenetre:close() end)</code>, <code>initialise()</code> et <code>addChild</code>. Dans <code>update</code> : <code>self.texte:setName("Zombies : " .. getPlayer():getZombieKills())</code>.`,
sol:`MonMod_Compteur = ISCollapsableWindow:derive("MonMod_Compteur")

function MonMod_Compteur:new(x, y, w, h)
  local o = ISCollapsableWindow.new(self, x, y, w, h)
  o.title = "Compteur"
  return o
end

function MonMod_Compteur:createChildren()
  ISCollapsableWindow.createChildren(self)
  self.texte = ISLabel:new(10, 25, 20, "Zombies : 0", 1, 1, 1, 1, UIFont.Small, true)
  self:addChild(self.texte)
  self.bouton = ISButton:new(10, 55, 80, 25, "Fermer", self, MonMod_Compteur.onFermer)
  self.bouton:initialise()
  self:addChild(self.bouton)
end

function MonMod_Compteur:onFermer(bouton)
  self:close()
end

function MonMod_Compteur:update()
  self.texte:setName("Zombies : " .. getPlayer():getZombieKills())
end

Events.OnGameStart.Add(function()
  local fenetre = MonMod_Compteur:new(80, 80, 200, 95)
  fenetre:initialise()
  fenetre:addToUIManager()
end)`}},

{id:'multijoueur',mod:'Modding avancé',t:'Multijoueur : client et serveur',
h:`<p>En multijoueur, le code tourne à deux endroits : sur le <b>serveur</b>, qui fait autorité sur le monde, et sur chaque <b>client</b>, qui affiche le jeu à un joueur. Les fichiers de <code>client/</code> tournent chez les joueurs, ceux de <code>server/</code> sur le serveur, ceux de <code>shared/</code> partout. <code>isClient()</code> et <code>isServer()</code> disent où l'on est ; en solo, les deux renvoient <code>false</code>.</p>
<p>Pour demander quelque chose au serveur, le client envoie une <b>commande</b> ; le serveur peut répondre de la même façon :</p>
<pre>-- client
sendClientCommand("MonMod", "Soigner", { partie = "main" })

-- serveur
Events.OnClientCommand.Add(function(module, commande, joueur, args)
  if module ~= "MonMod" then return end      -- tous les mods partagent cet événement
  if commande == "Soigner" then
    -- ... vérifier, agir ...
    sendServerCommand(joueur, "MonMod", "Soigne", { ok = true })   -- réponse à un joueur
  end
end)

-- client
Events.OnServerCommand.Add(function(module, commande, args)
  if module == "MonMod" and commande == "Soigne" then print("Soigné !") end
end)</pre>
<p>Les arguments sont <b>copiés</b> sur le réseau : seulement des nombres, textes, booléens et tables, jamais d'objet Java (envoie un identifiant ou des coordonnées). Le serveur reçoit le vrai joueur en paramètre : ne fais <b>jamais confiance</b> aux arguments du client, car un tricheur peut envoyer n'importe quoi. Le serveur revérifie tout (objets possédés, distances, délais).</p>
<p>En solo, <code>sendClientCommand</code> appelle directement <code>OnClientCommand</code> : le même mod marche partout. L'atelier affiche chaque message réseau dans la console, et la fonction de test <code>__commandeDe(nom, module, commande, args)</code> simule un autre client.</p>`,
ex:`--!fichier MonMod/common/media/lua/client/MonMod_Client.lua
Events.OnGameStart.Add(function()
  sendClientCommand("MonMod", "Bonjour", { message = "Salut le serveur" })
end)

Events.OnServerCommand.Add(function(module, commande, args)
  if module ~= "MonMod" then return end
  if commande == "Reponse" then
    print("Le serveur répond : " .. args.texte)
  end
end)
--!fichier MonMod/common/media/lua/server/MonMod_Serveur.lua
if isClient() then return end   -- ce fichier ne sert qu'au serveur (et au solo)

Events.OnClientCommand.Add(function(module, commande, joueur, args)
  if module ~= "MonMod" then return end
  if commande == "Bonjour" then
    print(joueur:getUsername() .. " dit : " .. tostring(args.message))
    sendServerCommand(joueur, "MonMod", "Reponse", { texte = "Bienvenue " .. joueur:getUsername() })
  end
end)`,
x:{c:`Côté serveur, réponds à la commande <code>Soigner</code> : seulement si le joueur possède un <code>Base.Bandage</code>, retire-le, remets sa santé à 100 (<code>getBodyDamage():RestoreToFullHealth()</code>) et renvoie la commande <code>Soigne</code> au joueur. Côté client, affiche <code>Soigné !</code> à la réception. Un client sans bandage (un tricheur) ne doit rien obtenir.`,
code:`--!fichier MonMod/common/media/lua/client/MonMod_Client.lua
Events.OnGameStart.Add(function()
  getPlayer():getInventory():AddItem("Base.Bandage")
  sendClientCommand("MonMod", "Soigner", {})
end)

Events.OnServerCommand.Add(function(module, commande, args)
  -- affiche "Soigné !" quand le serveur envoie Soigne
end)
--!fichier MonMod/common/media/lua/server/MonMod_Serveur.lua
Events.OnClientCommand.Add(function(module, commande, joueur, args)
  if module ~= "MonMod" then return end
  -- traite la commande Soigner
end)
`,out:['^Soigné !$'],src:[['sendServerCommand\\(','Réponds au joueur avec sendServerCommand(joueur, "MonMod", "Soigne", {})']],
lua:`verifier(not getPlayer():getInventory():contains("Bandage"), "Le serveur doit retirer le bandage utilisé")
local tricheur = __commandeDe("Tricheur", "MonMod", "Soigner", {})
verifier(__errs == 0, "Ton serveur plante quand un joueur sans bandage envoie la commande")
verifier(not tricheur:getInventory():contains("Bandage"), "Le tricheur n'a pas de bandage")`,
ind:`Serveur : <code>if commande == "Soigner" then local inv = joueur:getInventory() local b = inv:getItemFromType("Base.Bandage") if not b then return end inv:Remove(b) joueur:getBodyDamage():RestoreToFullHealth() sendServerCommand(joueur, "MonMod", "Soigne", {}) end</code>. Client : <code>if module == "MonMod" and commande == "Soigne" then print("Soigné !") end</code>.`,
sol:`--!fichier MonMod/common/media/lua/client/MonMod_Client.lua
Events.OnGameStart.Add(function()
  getPlayer():getInventory():AddItem("Base.Bandage")
  sendClientCommand("MonMod", "Soigner", {})
end)

Events.OnServerCommand.Add(function(module, commande, args)
  if module == "MonMod" and commande == "Soigne" then
    print("Soigné !")
  end
end)
--!fichier MonMod/common/media/lua/server/MonMod_Serveur.lua
Events.OnClientCommand.Add(function(module, commande, joueur, args)
  if module ~= "MonMod" then return end
  if commande == "Soigner" then
    local inv = joueur:getInventory()
    local bandage = inv:getItemFromType("Base.Bandage")
    if not bandage then return end
    inv:Remove(bandage)
    joueur:getBodyDamage():RestoreToFullHealth()
    sendServerCommand(joueur, "MonMod", "Soigne", {})
  end
end)`}},

{id:'debogage',mod:'Modding avancé',t:'Déboguer son mod',
h:`<p>Pour développer un mod, lance le jeu en <b>mode debug</b> : dans Steam, clic droit sur Project Zomboid, <b>Propriétés</b>, puis ajoute <code>-debug</code> dans <b>Options de lancement</b>. Une icône d'insecte apparaît en jeu : elle ouvre les outils (créer des objets, se téléporter, la console Lua…). Les succès sont désactivés pour la partie.</p>
<p>Tout ce que tes <code>print</code> écrivent, et toutes les erreurs, vont dans <code>console.txt</code>, dans le dossier <code>Zomboid</code> de ton profil (à côté de <code>mods</code>). Préfixe tes messages (<code>print("[MonMod] ...")</code>) pour les retrouver. Une erreur Kahlua ressemble à <code>attempted index: getInventory of non-table: null</code> (tu as utilisé une valeur <code>nil</code>) ou <code>Object tried to call nil in ...</code> (fonction inexistante), suivie de la pile d'appels avec le fichier et la ligne.</p>
<p><b>Recharger sans relancer</b> : en debug, l'outil de rechargement Lua (touche <b>F11</b>) recharge un fichier modifié. Il ne voit pas les fichiers créés après le lancement, ne recharge pas les traductions, et un événement ajouté deux fois s'exécute deux fois : en cas de doute, relance la partie.</p>
<p>La méthode : reproduire le bug, lire la <b>première</b> erreur (les suivantes en découlent souvent), afficher les valeurs suspectes avec <code>print</code>, corriger une chose à la fois. Les pièges les plus fréquents : une majuscule oubliée (<code>getplayer</code>), un point au lieu de deux-points, une valeur <code>nil</code> (joueur pas encore créé, objet absent), un <code>end</code> manquant.</p>`,
ex:`local DEBUG = true
local function log(...)
  if DEBUG then print("[MonMod]", ...) end
end

Events.OnGameStart.Add(function()
  local joueur = getPlayer()
  log("joueur", joueur, "en", joueur:getX(), joueur:getY())
  local marteau = joueur:getInventory():getItemFromType("Base.Hammer")
  log("marteau trouvé ?", marteau)   -- nil : il n'en a pas
  if marteau then
    log("état", marteau:getCondition())
  end
end)`,
x:{c:`Ce mod contient trois bugs. Lis la console, corrige-les un par un, jusqu'à ce qu'il affiche <code>Kate porte 2 objets</code> puis <code>Diagnostic terminé</code>.`,
code:`Events.OnGameStart.Add(function()
  local joueur = getplayer()
  local inv = joueur.getInventory()
  local n = inv:getItems():size()
  print("Kate porte " .. n .. " objets")
  if n > 0 then
    print("Diagnostic terminé")
end)
`,out:['^Kate porte 2 objets$','^Diagnostic terminé$'],
ind:`Un <code>end</code> manque pour fermer le <code>if</code> ; <code>getPlayer</code> prend un P majuscule ; et une méthode Java s'appelle avec deux-points : <code>joueur:getInventory()</code>.`,
sol:`Events.OnGameStart.Add(function()
  local joueur = getPlayer()
  local inv = joueur:getInventory()
  local n = inv:getItems():size()
  print("Kate porte " .. n .. " objets")
  if n > 0 then
    print("Diagnostic terminé")
  end
end)`}},

{id:'workshop',mod:'Modding avancé',t:'Publier sur le Steam Workshop',
h:`<p>Pour partager ton mod, tu le publies sur le <b>Steam Workshop</b> depuis le jeu. Il faut d'abord ranger le mod dans le dossier <code>Zomboid/Workshop</code> (et non plus <code>Zomboid/mods</code>), avec cette structure :</p>
<pre>Zomboid/Workshop/
└── MonMod/                    le projet de publication
    ├── preview.png            l'image du Workshop (256 × 256)
    ├── workshop.txt           créé par le jeu à la première publication
    └── Contents/
        └── mods/
            └── MonMod/        ton mod, tel quel
                ├── 42/mod.info
                ├── 42/poster.png
                └── common/media/...</pre>
<p>Ensuite, dans le menu principal, ouvre <b>Workshop</b>, choisis <b>Créer et mettre à jour des objets</b>, sélectionne ton projet et suis les étapes : titre, description, étiquettes (dont <b>Build 42</b>), visibilité. Le jeu crée alors <code>workshop.txt</code> avec l'identifiant Workshop, qu'il réutilise pour les mises à jour.</p>
<pre>version=1
id=3456789012
title=Mon Mod de Survie
description=Ajoute des rations et un carnet de survie.
tags=Build 42;Items;Interface
visibility=public</pre>
<p>Ne confonds pas deux identifiants : l'<b>identifiant Workshop</b> (le nombre de l'adresse de la page) et l'<b>id du mod</b> (dans <code>mod.info</code>). Un serveur a besoin des deux : <code>WorkshopItems=3456789012</code> et <code>Mods=MonMod</code> dans son fichier <code>.ini</code>. Avant de publier : teste en mode debug sans autres mods, vérifie que <code>console.txt</code> n'a pas d'erreur, indique <code>versionMin=42.0</code>, et écris une note de version à chaque mise à jour.</p>
<p>Dans l'atelier, <code>workshop.txt</code> n'est pas exécuté, mais tu peux écrire toute la structure avec des lignes <code>--!fichier</code> : le code du mod se lance comme d'habitude.</p>`,
ex:`--!fichier Workshop/AbriPlus/workshop.txt
version=1
title=Abri Plus
description=Des rations de survie et un carnet de bord.
tags=Build 42;Items
visibility=public
--!fichier Workshop/AbriPlus/Contents/mods/AbriPlus/42/mod.info
name=Abri Plus
id=AbriPlus
description=Des rations de survie et un carnet de bord.
poster=poster.png
versionMin=42.0
--!fichier Workshop/AbriPlus/Contents/mods/AbriPlus/common/media/lua/client/AbriPlus_Main.lua
print("[AbriPlus] chargé")`,
x:{c:`Prépare la publication du mod <code>CarnetDeBord</code> : un <code>workshop.txt</code> (titre <code>Carnet de bord</code>, étiquette <code>Build 42</code>), un <code>mod.info</code> avec <code>id=CarnetDeBord</code> et <code>versionMin=42.0</code>, et un fichier client qui affiche <code>[CarnetDeBord] chargé</code>. Respecte les chemins du dossier <code>Workshop/CarnetDeBord/Contents/mods/...</code>.`,
code:`--!fichier Workshop/CarnetDeBord/workshop.txt

--!fichier Workshop/CarnetDeBord/mod.info

--!fichier Workshop/CarnetDeBord/CarnetDeBord_Main.lua
print("[CarnetDeBord] chargé")
`,out:['^\\[CarnetDeBord\\] chargé$'],src:[['--!fichier\\s+Workshop/CarnetDeBord/workshop\\.txt[\\s\\S]*title=Carnet de bord','workshop.txt doit contenir title=Carnet de bord'],['tags=[^\\n]*Build 42','workshop.txt doit contenir l\'étiquette Build 42 (tags=Build 42)'],['--!fichier\\s+Workshop/CarnetDeBord/Contents/mods/CarnetDeBord/42/mod\\.info','mod.info doit être dans Workshop/CarnetDeBord/Contents/mods/CarnetDeBord/42/'],['--!fichier\\s+Workshop/CarnetDeBord/Contents/mods/CarnetDeBord/common/media/lua/client/\\S+\\.lua','Le fichier Lua doit être dans Contents/mods/CarnetDeBord/common/media/lua/client/'],['versionMin=42','Ajoute versionMin=42.0 dans mod.info']],
lua:`verifier(__S.MODINFO and __S.MODINFO.id == "CarnetDeBord", "mod.info doit contenir id=CarnetDeBord")`,
ind:`Les trois chemins : <code>Workshop/CarnetDeBord/workshop.txt</code>, <code>Workshop/CarnetDeBord/Contents/mods/CarnetDeBord/42/mod.info</code> et <code>Workshop/CarnetDeBord/Contents/mods/CarnetDeBord/common/media/lua/client/CarnetDeBord_Main.lua</code>. Dans workshop.txt : <code>version=1</code>, <code>title=Carnet de bord</code>, <code>tags=Build 42</code>, <code>visibility=public</code>.`,
sol:`--!fichier Workshop/CarnetDeBord/workshop.txt
version=1
title=Carnet de bord
description=Un carnet pour noter sa survie.
tags=Build 42;Interface
visibility=public
--!fichier Workshop/CarnetDeBord/Contents/mods/CarnetDeBord/42/mod.info
name=Carnet de bord
id=CarnetDeBord
description=Un carnet pour noter sa survie.
poster=poster.png
versionMin=42.0
--!fichier Workshop/CarnetDeBord/Contents/mods/CarnetDeBord/common/media/lua/client/CarnetDeBord_Main.lua
print("[CarnetDeBord] chargé")`}}
);
}
