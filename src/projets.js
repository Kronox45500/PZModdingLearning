/* Projets guidés : des mods complets à terminer, qui assemblent les notions du parcours */
{
const avantBac=(...ls)=>LESSONS.splice(LESSONS.findIndex(l=>l.id==='bac-a-sable'),0,...ls);
avantBac(
{id:'projet-fouille',mod:'Projets guidés',t:'Projet : fouiller les poubelles',
h:`<p>Premier mod complet : un clic droit sur une poubelle propose <b>Fouiller la poubelle</b>. Le personnage s'approche, fouille pendant quelques secondes (une action chronométrée), puis trouve un objet tiré au hasard. Une poubelle déjà fouillée affiche l'option en gris, avec une info-bulle.</p>
<p>Le mod assemble quatre notions : le <b>menu du monde</b> (<code>OnFillWorldObjectContextMenu</code>), une <b>action chronométrée</b>, un <b>tirage pondéré</b> et la <b>ModData de l'objet</b>, qui se souvient de la fouille même après un rechargement.</p>
<p>Le tirage pondéré : chaque objet a un poids ; on tire un nombre entre 0 et la somme des poids, puis on avance dans la liste jusqu'à dépasser ce nombre. Un objet de poids 10 sort deux fois plus souvent qu'un objet de poids 5.</p>
<pre>local BUTIN = { {"Base.TinCanEmpty", 10}, {"Base.ScrapMetal", 5}, {"Base.Twine", 3} }</pre>
<p>Pour reconnaître une poubelle, on regarde le nom de son image : <code>obj:getSprite():getName()</code> contient <code>trashcontainers</code>. Dans l'atelier, la poubelle est en bas de la vue (case 10610, 9613) : fais un clic droit dessus.</p>`,
ex:`--!fichier FouillePoubelles/common/media/lua/client/FouillePoubelles_Action.lua
require "TimedActions/ISBaseTimedAction"

FouillePoubelles_Action = ISBaseTimedAction:derive("FouillePoubelles_Action")

function FouillePoubelles_Action:new(personnage, poubelle)
  local o = ISBaseTimedAction.new(self, personnage)
  o.poubelle = poubelle
  o.maxTime = o:getDuration()
  return o
end
function FouillePoubelles_Action:getDuration() return 150 end
function FouillePoubelles_Action:isValid() return not self.poubelle:getModData().FouillePoubelles_fait end
function FouillePoubelles_Action:start() self.character:Say("Voyons ce qu'il y a là-dedans...") end
function FouillePoubelles_Action:stop() ISBaseTimedAction.stop(self) end
function FouillePoubelles_Action:perform()
  self.poubelle:getModData().FouillePoubelles_fait = true
  local objet = self.character:getInventory():AddItem("Base.TinCanEmpty")
  self.character:setHaloNote("Trouvé : " .. objet:getName(), 220, 200, 120, 250)
  ISBaseTimedAction.perform(self)
end
--!fichier FouillePoubelles/common/media/lua/client/FouillePoubelles_Menu.lua
local function estPoubelle(obj)
  local sprite = obj:getSprite()
  return sprite and sprite:getName() and sprite:getName():find("trashcontainers", 1, true) ~= nil
end

Events.OnFillWorldObjectContextMenu.Add(function(numJoueur, menu, objetsMonde, test)
  local joueur = getSpecificPlayer(numJoueur)
  for _, obj in ipairs(objetsMonde) do
    if estPoubelle(obj) then
      local option = menu:addOption("Fouiller la poubelle", obj, function(poubelle)
        if luautils.walkAdj(joueur, poubelle:getSquare()) then
          ISTimedActionQueue.add(FouillePoubelles_Action:new(joueur, poubelle))
        end
      end)
      if obj:getModData().FouillePoubelles_fait then
        option.notAvailable = true
        local tip = ISInventoryPaneContextMenu.addToolTip()
        tip.description = "Déjà fouillée"
        option.toolTip = tip
      end
      return
    end
  end
end)`,
x:{c:`Le mod est presque fini : écris <code>tirerButin()</code>, qui choisit un type d'objet dans <code>BUTIN</code> selon les poids (avec <code>ZombRand</code>), et complète <code>perform</code> pour marquer la poubelle comme fouillée et donner l'objet tiré. Teste avec un clic droit sur la poubelle.`,
code:`--!fichier FouillePoubelles/common/media/lua/client/FouillePoubelles_Main.lua
require "TimedActions/ISBaseTimedAction"

local BUTIN = { {"Base.TinCanEmpty", 10}, {"Base.ScrapMetal", 5}, {"Base.Twine", 3} }

local function tirerButin()
  -- additionne les poids, tire un nombre avec ZombRand, puis parcours BUTIN
end

FouillePoubelles_Action = ISBaseTimedAction:derive("FouillePoubelles_Action")

function FouillePoubelles_Action:new(personnage, poubelle)
  local o = ISBaseTimedAction.new(self, personnage)
  o.poubelle = poubelle
  o.maxTime = o:getDuration()
  return o
end
function FouillePoubelles_Action:getDuration() return 150 end
function FouillePoubelles_Action:isValid() return not self.poubelle:getModData().FouillePoubelles_fait end
function FouillePoubelles_Action:stop() ISBaseTimedAction.stop(self) end
function FouillePoubelles_Action:perform()
  -- 1. marque la poubelle (ModData FouillePoubelles_fait)
  -- 2. donne l'objet tiré et affiche "Trouvé : <nom>"
  ISBaseTimedAction.perform(self)
end

local function estPoubelle(obj)
  local sprite = obj:getSprite()
  return sprite and sprite:getName() and sprite:getName():find("trashcontainers", 1, true) ~= nil
end

Events.OnFillWorldObjectContextMenu.Add(function(numJoueur, menu, objetsMonde, test)
  local joueur = getSpecificPlayer(numJoueur)
  for _, obj in ipairs(objetsMonde) do
    if estPoubelle(obj) then
      local option = menu:addOption("Fouiller la poubelle", obj, function(poubelle)
        if luautils.walkAdj(joueur, poubelle:getSquare()) then
          ISTimedActionQueue.add(FouillePoubelles_Action:new(joueur, poubelle))
        end
      end)
      if obj:getModData().FouillePoubelles_fait then
        option.notAvailable = true
      end
      return
    end
  end
end)
`,lua:`local function nb() return getPlayer():getInventory():getItems():size() end
local avant = nb()
local m = __clicDroitCase(10610, 9613)
verifier(__trouverOption(m, "Fouiller la poubelle"), "Le menu de la poubelle doit proposer « Fouiller la poubelle »")
__choisir(m, "Fouiller la poubelle")
__avancer(5)
verifier(nb() == avant + 1, "Après la fouille, le joueur doit avoir un objet de plus")
local inv = getPlayer():getInventory()
local ok = inv:contains("Base.TinCanEmpty") or inv:contains("Base.ScrapMetal") or inv:contains("Base.Twine")
verifier(ok, "L'objet trouvé doit venir de la liste BUTIN")
local poubelle
for _, o in ipairs(__S.M.objets) do if o:getObjectName() == "TrashCan" then poubelle = o end end
verifier(poubelle:getModData().FouillePoubelles_fait == true, "La poubelle doit être marquée : poubelle:getModData().FouillePoubelles_fait = true")
local o2 = __trouverOption(__clicDroitCase(10610, 9613), "Fouiller la poubelle")
verifier(o2 and o2.notAvailable, "Une poubelle déjà fouillée doit afficher l'option en gris")
local vus = {}
for i = 1, 30 do
  poubelle:getModData().FouillePoubelles_fait = nil
  local n0 = nb()
  __choisir(__clicDroitCase(10610, 9613), "Fouiller la poubelle")
  __avancer(4)
  verifier(nb() == n0 + 1, "Chaque fouille doit donner exactement un objet")
end
for _, t in ipairs({"TinCanEmpty", "ScrapMetal", "Twine"}) do if inv:getItemCount(t) > 0 then vus[t] = true end end
verifier(vus.TinCanEmpty and vus.ScrapMetal, "Sur 30 fouilles, plusieurs objets différents doivent sortir : utilise ZombRand et les poids")`,
ind:`Dans <code>tirerButin</code> : <code>local total = 0</code>, une boucle qui additionne <code>b[2]</code>, puis <code>local r = ZombRand(total)</code> et une seconde boucle : <code>if r &lt; b[2] then return b[1] end r = r - b[2]</code>. Dans <code>perform</code> : <code>self.poubelle:getModData().FouillePoubelles_fait = true</code> et <code>local objet = self.character:getInventory():AddItem(tirerButin())</code>.`,
sol:`--!fichier FouillePoubelles/common/media/lua/client/FouillePoubelles_Main.lua
require "TimedActions/ISBaseTimedAction"

local BUTIN = { {"Base.TinCanEmpty", 10}, {"Base.ScrapMetal", 5}, {"Base.Twine", 3} }

local function tirerButin()
  local total = 0
  for _, b in ipairs(BUTIN) do total = total + b[2] end
  local r = ZombRand(total)
  for _, b in ipairs(BUTIN) do
    if r < b[2] then return b[1] end
    r = r - b[2]
  end
  return BUTIN[1][1]
end

FouillePoubelles_Action = ISBaseTimedAction:derive("FouillePoubelles_Action")

function FouillePoubelles_Action:new(personnage, poubelle)
  local o = ISBaseTimedAction.new(self, personnage)
  o.poubelle = poubelle
  o.maxTime = o:getDuration()
  return o
end
function FouillePoubelles_Action:getDuration() return 150 end
function FouillePoubelles_Action:isValid() return not self.poubelle:getModData().FouillePoubelles_fait end
function FouillePoubelles_Action:stop() ISBaseTimedAction.stop(self) end
function FouillePoubelles_Action:perform()
  self.poubelle:getModData().FouillePoubelles_fait = true
  local objet = self.character:getInventory():AddItem(tirerButin())
  print("Trouvé : " .. objet:getName())
  ISBaseTimedAction.perform(self)
end

local function estPoubelle(obj)
  local sprite = obj:getSprite()
  return sprite and sprite:getName() and sprite:getName():find("trashcontainers", 1, true) ~= nil
end

Events.OnFillWorldObjectContextMenu.Add(function(numJoueur, menu, objetsMonde, test)
  local joueur = getSpecificPlayer(numJoueur)
  for _, obj in ipairs(objetsMonde) do
    if estPoubelle(obj) then
      local option = menu:addOption("Fouiller la poubelle", obj, function(poubelle)
        if luautils.walkAdj(joueur, poubelle:getSquare()) then
          ISTimedActionQueue.add(FouillePoubelles_Action:new(joueur, poubelle))
        end
      end)
      if obj:getModData().FouillePoubelles_fait then
        option.notAvailable = true
      end
      return
    end
  end
end)`}},

{id:'projet-horde',mod:'Projets guidés',t:'Projet : une horde à heure fixe',
h:`<p>Ce mod rend les nuits plus dangereuses : toutes les N heures de jeu, une horde apparaît à quelques cases du joueur, attirée par un bruit, et un message prévient le joueur. N et la taille de la horde sont des <b>options de bac à sable</b>, et le compteur d'heures est rangé dans les <b>ModData globales</b> pour survivre aux rechargements.</p>
<p>Deux fonctions du jeu font le travail :</p>
<ul><li><code>addZombiesInOutfit(x, y, z, nombre, tenue, chanceFemme)</code> fait apparaître des zombies (la tenue peut être <code>nil</code> pour une tenue au hasard) et renvoie une liste Java ;</li>
<li><code>addSound(source, x, y, z, rayon, volume)</code> fait un bruit qui attire les zombies dans le rayon.</li></ul>
<p>Ce genre de mod modifie le monde : il se range dans <code>server/</code>, pour qu'en multijoueur seul le serveur fasse apparaître les zombies (une fois, et pour tout le monde). En solo, les fichiers serveur tournent aussi.</p>`,
ex:`--!fichier HordeHoraire/common/media/sandbox-options.txt
VERSION = 1,

option HordeHoraire.Intervalle
{
    type = integer, min = 1, max = 48, default = 2,
    page = HordeHoraire, translation = HordeHoraire_Intervalle,
}

option HordeHoraire.Taille
{
    type = integer, min = 1, max = 50, default = 4,
    page = HordeHoraire, translation = HordeHoraire_Taille,
}
--!fichier HordeHoraire/common/media/lua/server/HordeHoraire_Serveur.lua
if isClient() then return end

local function lancerHorde(joueur)
  local x, y = joueur:getX() + 8, joueur:getY() + 8
  local n = SandboxVars.HordeHoraire.Taille
  addZombiesInOutfit(x, y, 0, n, nil, 50)
  addSound(nil, joueur:getX(), joueur:getY(), 0, 20, 100)
  joueur:setHaloNote("Une horde approche !", 220, 60, 50, 300)
end

Events.EveryHours.Add(function()
  local donnees = ModData.getOrCreate("HordeHoraire")
  donnees.heures = (donnees.heures or 0) + 1
  print("[HordeHoraire] heure " .. donnees.heures)
  if donnees.heures % SandboxVars.HordeHoraire.Intervalle == 0 then
    lancerHorde(getPlayer())
  end
end)
-- Clique deux fois sur « +1 h » pour voir la horde`,
x:{c:`Écris <code>lancerHorde(joueur)</code> : fais apparaître <code>SandboxVars.HordeHoraire.Taille</code> zombies à 8 cases du joueur (en x et en y), attire-les avec <code>addSound</code> (rayon 20) et affiche <code>Horde de 4 zombies</code>. Le reste du mod compte les heures et appelle ta fonction toutes les 2 heures.`,
code:`--!fichier HordeHoraire/common/media/sandbox-options.txt
VERSION = 1,

option HordeHoraire.Intervalle
{
    type = integer, min = 1, max = 48, default = 2,
    page = HordeHoraire, translation = HordeHoraire_Intervalle,
}

option HordeHoraire.Taille
{
    type = integer, min = 1, max = 50, default = 4,
    page = HordeHoraire, translation = HordeHoraire_Taille,
}
--!fichier HordeHoraire/common/media/lua/server/HordeHoraire_Serveur.lua
if isClient() then return end

local function lancerHorde(joueur)
  -- addZombiesInOutfit, addSound, puis print("Horde de N zombies")
end

Events.EveryHours.Add(function()
  local donnees = ModData.getOrCreate("HordeHoraire")
  donnees.heures = (donnees.heures or 0) + 1
  if donnees.heures % SandboxVars.HordeHoraire.Intervalle == 0 then
    lancerHorde(getPlayer())
  end
end)
`,src:[['addSound\\(','Attire les zombies avec addSound(...)']],
lua:`local avant = getCell():getZombieList():size()
__avancer(60)
local apres = getCell():getZombieList():size()
verifier(apres - avant >= 4, "Après 2 heures, il devrait y avoir 4 zombies de plus (" .. (apres - avant) .. " en plus)")
verifier(ModData.getOrCreate("HordeHoraire").heures == 2, "Le compteur d'heures doit valoir 2")`,
out:[],
ind:`<code>local n = SandboxVars.HordeHoraire.Taille</code>, <code>addZombiesInOutfit(joueur:getX() + 8, joueur:getY() + 8, 0, n, nil, 50)</code>, <code>addSound(nil, joueur:getX(), joueur:getY(), 0, 20, 100)</code>, puis <code>print("Horde de " .. n .. " zombies")</code>. La vérification avance l'horloge d'une heure de plus.`,
sol:`--!fichier HordeHoraire/common/media/sandbox-options.txt
VERSION = 1,

option HordeHoraire.Intervalle
{
    type = integer, min = 1, max = 48, default = 2,
    page = HordeHoraire, translation = HordeHoraire_Intervalle,
}

option HordeHoraire.Taille
{
    type = integer, min = 1, max = 50, default = 4,
    page = HordeHoraire, translation = HordeHoraire_Taille,
}
--!fichier HordeHoraire/common/media/lua/server/HordeHoraire_Serveur.lua
if isClient() then return end

local function lancerHorde(joueur)
  local n = SandboxVars.HordeHoraire.Taille
  addZombiesInOutfit(joueur:getX() + 8, joueur:getY() + 8, 0, n, nil, 50)
  addSound(nil, joueur:getX(), joueur:getY(), 0, 20, 100)
  print("Horde de " .. n .. " zombies")
end

Events.EveryHours.Add(function()
  local donnees = ModData.getOrCreate("HordeHoraire")
  donnees.heures = (donnees.heures or 0) + 1
  if donnees.heures % SandboxVars.HordeHoraire.Intervalle == 0 then
    lancerHorde(getPlayer())
  end
end)`}},

{id:'projet-quetes',mod:'Projets guidés',t:'Projet : un système de quêtes',
h:`<p>Un système de quêtes simple : une liste de quêtes décrites dans une table (« tuer 3 zombies », « porter 2 planches »), une progression enregistrée dans la <b>ModData du joueur</b>, et une récompense donnée <b>une seule fois</b>, même si le joueur recharge sa partie.</p>
<pre>local QUETES = {
  {id = "chasseur", titre = "Chasseur", type = "tuer", objectif = 3, recompense = "Base.Bandage"},
  {id = "bricoleur", titre = "Bricoleur", type = "porter", objet = "Base.Plank", objectif = 2, recompense = "Base.Nails"},
}</pre>
<p>La ModData garde, pour chaque quête, sa progression et si elle est terminée : <code>md.MonMod_quetes = { chasseur = {n = 1, fini = false} }</code>. Les données (la liste <code>QUETES</code>) restent dans le code ; seul l'<b>état</b> est sauvegardé. C'est la bonne séparation : on peut corriger le texte d'une quête dans une mise à jour du mod sans casser les sauvegardes.</p>
<p>Les quêtes « tuer » avancent avec <code>OnZombieDead</code> ; les quêtes « porter » sont vérifiées toutes les 10 minutes en comptant les objets de l'inventaire.</p>`,
ex:`local QUETES = {
  {id = "chasseur", titre = "Chasseur", type = "tuer", objectif = 2, recompense = "Base.Bandage"},
}

local function etat(joueur, id)
  local md = joueur:getModData()
  md.MonMod_quetes = md.MonMod_quetes or {}
  md.MonMod_quetes[id] = md.MonMod_quetes[id] or {n = 0, fini = false}
  return md.MonMod_quetes[id]
end

Events.OnZombieDead.Add(function(zombie)
  local joueur = getPlayer()
  for _, q in ipairs(QUETES) do
    local e = etat(joueur, q.id)
    if q.type == "tuer" and not e.fini then
      e.n = e.n + 1
      print(q.titre .. " : " .. e.n .. " / " .. q.objectif)
      if e.n >= q.objectif then
        e.fini = true
        joueur:getInventory():AddItem(q.recompense)
        joueur:setHaloNote("Quête terminée : " .. q.titre, 120, 220, 120, 300)
      end
    end
  end
end)
-- Clique deux fois sur « Tuer un zombie »`,
x:{c:`Écris <code>progresser(joueur, type, n)</code> : pour chaque quête de ce type pas encore finie, ajoute <code>n</code> à sa progression ; si l'objectif est atteint, marque-la finie, donne la récompense et affiche <code>Quête terminée : Chasseur</code>. La récompense ne doit jamais être donnée deux fois, même après un rechargement.`,
code:`local QUETES = {
  {id = "chasseur", titre = "Chasseur", type = "tuer", objectif = 3, recompense = "Base.Bandage"},
}

local function etat(joueur, id)
  local md = joueur:getModData()
  md.MonMod_quetes = md.MonMod_quetes or {}
  md.MonMod_quetes[id] = md.MonMod_quetes[id] or {n = 0, fini = false}
  return md.MonMod_quetes[id]
end

local function progresser(joueur, type, n)
  -- parcours QUETES, mets à jour etat(joueur, q.id), récompense une seule fois
end

Events.OnZombieDead.Add(function(zombie)
  progresser(getPlayer(), "tuer", 1)
end)
`,lua:`addZombiesInOutfit(10612, 9612, 0, 4, nil, 50)
for i = 1, 3 do __tuerZombie() end
local inv = getPlayer():getInventory()
verifier(inv:getItemCount("Bandage") == 1, "Après 3 zombies, la récompense (1 bandage) doit être donnée")
local e = getPlayer():getModData().MonMod_quetes.chasseur
verifier(e.fini == true, "La quête doit être marquée finie dans la ModData")
__tuerZombie()
verifier(inv:getItemCount("Bandage") == 1, "Un 4e zombie ne doit pas redonner la récompense")`,
apres:`addZombiesInOutfit(10612, 9612, 0, 1, nil, 50)
__tuerZombie()
verifier(getPlayer():getInventory():getItemCount("Bandage") == 1, "Après un rechargement, la quête doit rester finie (la récompense a été redonnée)")`,
out:[],
ind:`<code>for _, q in ipairs(QUETES) do local e = etat(joueur, q.id) if q.type == type and not e.fini then e.n = e.n + n if e.n &gt;= q.objectif then e.fini = true joueur:getInventory():AddItem(q.recompense) print("Quête terminée : " .. q.titre) end end end</code>.`,
sol:`local QUETES = {
  {id = "chasseur", titre = "Chasseur", type = "tuer", objectif = 3, recompense = "Base.Bandage"},
}

local function etat(joueur, id)
  local md = joueur:getModData()
  md.MonMod_quetes = md.MonMod_quetes or {}
  md.MonMod_quetes[id] = md.MonMod_quetes[id] or {n = 0, fini = false}
  return md.MonMod_quetes[id]
end

local function progresser(joueur, type, n)
  for _, q in ipairs(QUETES) do
    local e = etat(joueur, q.id)
    if q.type == type and not e.fini then
      e.n = e.n + n
      if e.n >= q.objectif then
        e.fini = true
        joueur:getInventory():AddItem(q.recompense)
        print("Quête terminée : " .. q.titre)
      end
    end
  end
end

Events.OnZombieDead.Add(function(zombie)
  progresser(getPlayer(), "tuer", 1)
end)`}},

{id:'projet-minuteur',mod:'Projets guidés',t:'Projet : un minuteur de survie',
h:`<p>Une petite fenêtre affiche depuis combien de temps le joueur survit, avec un bouton <b>Marquer</b> qui note le moment présent dans une liste. C'est le modèle de beaucoup d'interfaces de mods : une fenêtre dérivée de <code>ISCollapsableWindow</code>, des éléments créés dans <code>createChildren</code>, et un texte rafraîchi dans <code>update</code>.</p>
<p>Le temps de jeu se lit avec <code>getGameTime():getWorldAgeHours()</code> : le nombre d'heures écoulées depuis le début du monde. On mémorise l'heure de départ dans la ModData du joueur, et on affiche la différence.</p>
<pre>local heures = getGameTime():getWorldAgeHours() - depart
local h = math.floor(heures)
local min = math.floor((heures - h) * 60 + 0.5)
print(string.format("Survie : %d h %02d", h, min))</pre>
<p><code>ISScrollingListBox</code> affiche une liste : <code>liste:addItem(texte, donnee)</code> ajoute une ligne, <code>liste:clear()</code> la vide, <code>liste.items</code> contient les lignes.</p>`,
ex:`MinuteurSurvie = ISCollapsableWindow:derive("MinuteurSurvie")

function MinuteurSurvie:new(x, y)
  local o = ISCollapsableWindow.new(self, x, y, 230, 190)
  o.title = "Minuteur de survie"
  return o
end

function MinuteurSurvie:createChildren()
  ISCollapsableWindow.createChildren(self)
  self.texte = ISLabel:new(10, 24, 20, "", 0.85, 0.76, 0.48, 1, UIFont.Medium, true)
  self:addChild(self.texte)
  self.liste = ISScrollingListBox:new(10, 50, 210, 100)
  self:addChild(self.liste)
  self.bouton = ISButton:new(10, 158, 100, 24, "Marquer", self, MinuteurSurvie.onMarquer)
  self.bouton:initialise()
  self:addChild(self.bouton)
end

function MinuteurSurvie:onMarquer()
  self.liste:addItem("Repère à " .. getGameTime():getHour() .. " h " .. getGameTime():getMinutes(), nil)
end

function MinuteurSurvie:update()
  self.texte:setName("Il est " .. getGameTime():getHour() .. " h " .. getGameTime():getMinutes())
end

Events.OnGameStart.Add(function()
  local f = MinuteurSurvie:new(60, 60)
  f:initialise()
  f:addToUIManager()
end)`,
x:{c:`Complète le minuteur : <code>texteSurvie()</code> renvoie <code>Survie : 1 h 30</code> (heures et minutes depuis le départ mémorisé dans la ModData), <code>update</code> affiche ce texte, et le bouton <b>Marquer</b> ajoute une ligne <code>Repère 1 : Survie : 1 h 30</code> (numérotée) à la liste.`,
code:`MinuteurSurvie = ISCollapsableWindow:derive("MinuteurSurvie")

local function texteSurvie()
  local depart = getPlayer():getModData().MinuteurSurvie_depart
  -- calcule les heures et les minutes, renvoie "Survie : X h YY"
end

function MinuteurSurvie:new(x, y)
  local o = ISCollapsableWindow.new(self, x, y, 230, 190)
  o.title = "Minuteur de survie"
  return o
end

function MinuteurSurvie:createChildren()
  ISCollapsableWindow.createChildren(self)
  self.texte = ISLabel:new(10, 24, 20, "", 0.85, 0.76, 0.48, 1, UIFont.Medium, true)
  self:addChild(self.texte)
  self.liste = ISScrollingListBox:new(10, 50, 210, 100)
  self:addChild(self.liste)
  self.bouton = ISButton:new(10, 158, 100, 24, "Marquer", self, MinuteurSurvie.onMarquer)
  self.bouton:initialise()
  self:addChild(self.bouton)
end

function MinuteurSurvie:onMarquer()
  -- ajoute "Repère N : ..." à self.liste
end

function MinuteurSurvie:update()
  -- affiche texteSurvie()
end

Events.OnGameStart.Add(function()
  local md = getPlayer():getModData()
  md.MinuteurSurvie_depart = md.MinuteurSurvie_depart or getGameTime():getWorldAgeHours()
  local f = MinuteurSurvie:new(60, 60)
  f:initialise()
  f:addToUIManager()
end)
`,lua:`__avancer(30)
__S.majUI()
verifier(__texteUI():find("Survie : 1 h 30", 1, true), "Après 1 h 30 de jeu, la fenêtre doit afficher « Survie : 1 h 30 »")
__cliquerBouton("Marquer")
verifier(__texteUI():find("Repère 1 : Survie : 1 h 30", 1, true), "Le bouton Marquer doit ajouter « Repère 1 : Survie : 1 h 30 » à la liste")
__cliquerBouton("Marquer")
verifier(__texteUI():find("Repère 2", 1, true), "Les repères doivent être numérotés (Repère 2 au deuxième clic)")`,
out:[],
ind:`<code>local heures = getGameTime():getWorldAgeHours() - depart</code>, <code>local h = math.floor(heures)</code>, <code>local m = math.floor((heures - h) * 60 + 0.5)</code>, puis <code>return string.format("Survie : %d h %02d", h, m)</code>. Dans <code>onMarquer</code> : <code>self.liste:addItem("Repère " .. (#self.liste.items + 1) .. " : " .. texteSurvie(), nil)</code>.`,
sol:`MinuteurSurvie = ISCollapsableWindow:derive("MinuteurSurvie")

local function texteSurvie()
  local depart = getPlayer():getModData().MinuteurSurvie_depart
  local heures = getGameTime():getWorldAgeHours() - depart
  local h = math.floor(heures)
  local m = math.floor((heures - h) * 60 + 0.5)
  return string.format("Survie : %d h %02d", h, m)
end

function MinuteurSurvie:new(x, y)
  local o = ISCollapsableWindow.new(self, x, y, 230, 190)
  o.title = "Minuteur de survie"
  return o
end

function MinuteurSurvie:createChildren()
  ISCollapsableWindow.createChildren(self)
  self.texte = ISLabel:new(10, 24, 20, "", 0.85, 0.76, 0.48, 1, UIFont.Medium, true)
  self:addChild(self.texte)
  self.liste = ISScrollingListBox:new(10, 50, 210, 100)
  self:addChild(self.liste)
  self.bouton = ISButton:new(10, 158, 100, 24, "Marquer", self, MinuteurSurvie.onMarquer)
  self.bouton:initialise()
  self:addChild(self.bouton)
end

function MinuteurSurvie:onMarquer()
  self.liste:addItem("Repère " .. (#self.liste.items + 1) .. " : " .. texteSurvie(), nil)
end

function MinuteurSurvie:update()
  self.texte:setName(texteSurvie())
end

Events.OnGameStart.Add(function()
  local md = getPlayer():getModData()
  md.MinuteurSurvie_depart = md.MinuteurSurvie_depart or getGameTime():getWorldAgeHours()
  local f = MinuteurSurvie:new(60, 60)
  f:initialise()
  f:addToUIManager()
end)`}},

{id:'projet-commande',mod:'Projets guidés',t:'Projet : une commande multijoueur sécurisée',
h:`<p>Dernier projet : un échange au serveur. Le joueur donne 3 ferrailles (<code>Base.ScrapMetal</code>) et reçoit des clous. Côté client, une option de menu envoie la commande ; côté serveur, on <b>vérifie tout</b> avant d'agir, car un tricheur peut envoyer n'importe quelle commande avec n'importe quels arguments.</p>
<p>Les vérifications d'un serveur sérieux :</p>
<ul><li>le <b>type</b> des arguments : <code>type(args.quantite) == "number"</code>, entier, dans des bornes raisonnables ;</li>
<li>les <b>ressources</b> : le joueur a-t-il vraiment ce qu'il échange ? On regarde son inventaire côté serveur, jamais une valeur envoyée par le client ;</li>
<li>un <b>délai</b> (cooldown) par joueur, rangé dans sa ModData avec l'heure du jeu, contre les envois en rafale ;</li>
<li>une <b>réponse</b> claire au client, qu'il accepte ou refuse, avec <code>sendServerCommand(joueur, ...)</code>.</li></ul>
<p>Le serveur ne fait jamais confiance au client, mais le client garde le droit d'afficher des options grisées pour aider le joueur : ce sont deux rôles différents. Dans l'atelier, le bouton <b>Commande truquée</b> envoie une demande absurde au nom d'un tricheur.</p>`,
ex:`--!fichier TroqueFerraille/common/media/lua/client/TroqueFerraille_Client.lua
Events.OnFillInventoryObjectContextMenu.Add(function(numJoueur, menu, objets)
  local objet = objets[1]
  if not instanceof(objet, "InventoryItem") then objet = objet.items[1] end
  if objet:getType() == "ScrapMetal" then
    menu:addOption("Échanger 3 ferrailles contre des clous", nil, function()
      sendClientCommand("TroqueFerraille", "Echanger", { quantite = 1 })
    end)
  end
end)

Events.OnServerCommand.Add(function(module, commande, args)
  if module ~= "TroqueFerraille" then return end
  getPlayer():setHaloNote(args.message, 220, 200, 120, 250)
  print("[TroqueFerraille] " .. args.message)
end)

Events.OnGameStart.Add(function()
  local inv = getPlayer():getInventory()
  for i = 1, 4 do inv:AddItem("Base.ScrapMetal") end
end)
--!fichier TroqueFerraille/common/media/lua/server/TroqueFerraille_Serveur.lua
if isClient() then return end

Events.OnClientCommand.Add(function(module, commande, joueur, args)
  if module ~= "TroqueFerraille" or commande ~= "Echanger" then return end
  local inv = joueur:getInventory()
  if inv:getItemCount("Base.ScrapMetal") < 3 then
    sendServerCommand(joueur, "TroqueFerraille", "Resultat", { message = "Pas assez de ferraille" })
    return
  end
  for i = 1, 3 do inv:RemoveOneOf("Base.ScrapMetal") end
  inv:AddItem("Base.Nails")
  sendServerCommand(joueur, "TroqueFerraille", "Resultat", { message = "Échange réussi" })
end)`,
boutons:[{t:'Commande truquée',lua:'__commandeDe("Tricheur", "TroqueFerraille", "Echanger", { quantite = 999 })'}],
x:{c:`Écris <code>valider(joueur, args)</code> côté serveur : elle renvoie <code>false</code> et un message si <code>args.quantite</code> n'est pas un entier entre 1 et 5, si le joueur n'a pas <code>3 × quantite</code> ferrailles, ou si son dernier échange date de moins de 10 minutes de jeu (<code>MonMod_dernier</code> dans sa ModData, en minutes : <code>getGameTime():getWorldAgeHours() * 60</code>). Sinon elle renvoie <code>true</code>.`,
code:`--!fichier TroqueFerraille/common/media/lua/client/TroqueFerraille_Client.lua
Events.OnServerCommand.Add(function(module, commande, args)
  if module == "TroqueFerraille" then print(args.message) end
end)

Events.OnGameStart.Add(function()
  local inv = getPlayer():getInventory()
  for i = 1, 7 do inv:AddItem("Base.ScrapMetal") end
  sendClientCommand("TroqueFerraille", "Echanger", { quantite = 2 })
  sendClientCommand("TroqueFerraille", "Echanger", { quantite = 1 })
end)
--!fichier TroqueFerraille/common/media/lua/server/TroqueFerraille_Serveur.lua
if isClient() then return end

local function valider(joueur, args)
  -- 1. quantite : un nombre entier entre 1 et 5
  -- 2. assez de ferraille dans l'inventaire du joueur
  -- 3. délai de 10 minutes depuis MonMod_dernier
  return true
end

Events.OnClientCommand.Add(function(module, commande, joueur, args)
  if module ~= "TroqueFerraille" or commande ~= "Echanger" then return end
  local ok, message = valider(joueur, args)
  if not ok then
    sendServerCommand(joueur, "TroqueFerraille", "Resultat", { message = "Refusé : " .. message })
    return
  end
  local inv = joueur:getInventory()
  for i = 1, 3 * args.quantite do inv:RemoveOneOf("Base.ScrapMetal") end
  for i = 1, args.quantite do inv:AddItem("Base.Nails") end
  joueur:getModData().MonMod_dernier = getGameTime():getWorldAgeHours() * 60
  sendServerCommand(joueur, "TroqueFerraille", "Resultat", { message = "Échange réussi" })
end)
`,out:['^Échange réussi$','^Refusé'],
lua:`local inv = getPlayer():getInventory()
verifier(inv:getItemCount("Nails") == 2, "Le premier échange (quantité 2) doit donner 2 clous, et le second être refusé (délai)")
verifier(inv:getItemCount("ScrapMetal") == 1, "Il doit rester 1 ferraille après le premier échange")
local t = __commandeDe("Tricheur", "TroqueFerraille", "Echanger", { quantite = 999 })
verifier(not t:getInventory():contains("Nails"), "Une quantité de 999 doit être refusée")
local t2 = __commandeDe("Tricheur2", "TroqueFerraille", "Echanger", { quantite = "beaucoup" })
verifier(__errs == 0, "Le serveur ne doit pas planter si quantite n'est pas un nombre")
for i = 1, 6 do t2:getInventory():AddItem("Base.ScrapMetal") end
__commandeDe("Tricheur2", "TroqueFerraille", "Echanger", { quantite = 1.5 })
verifier(not t2:getInventory():contains("Nails"), "Une quantité non entière (1.5) doit être refusée")
__commandeDe("Tricheur2", "TroqueFerraille", "Echanger", { quantite = 3 })
verifier(not t2:getInventory():contains("Nails"), "Sans 9 ferrailles, un échange de 3 doit être refusé")
__avancer(11)
sendClientCommand("TroqueFerraille", "Echanger", { quantite = 1 })
verifier(inv:getItemCount("Nails") == 2, "Avec 1 seule ferraille, un nouvel échange doit être refusé")
inv:AddItem("Base.ScrapMetal") inv:AddItem("Base.ScrapMetal")
sendClientCommand("TroqueFerraille", "Echanger", { quantite = 1 })
verifier(inv:getItemCount("Nails") == 3, "Après 10 minutes et avec 3 ferrailles, l'échange doit de nouveau marcher")`,
ind:`<code>local q = args.quantite</code> ; refuse si <code>type(q) ~= "number" or q ~= math.floor(q) or q &lt; 1 or q &gt; 5</code>. Puis <code>joueur:getInventory():getItemCount("Base.ScrapMetal") &lt; 3 * q</code>. Enfin <code>local dernier = joueur:getModData().MonMod_dernier</code> et <code>local maintenant = getGameTime():getWorldAgeHours() * 60</code> : refuse si <code>dernier and maintenant - dernier &lt; 10</code>.`,
sol:`--!fichier TroqueFerraille/common/media/lua/client/TroqueFerraille_Client.lua
Events.OnServerCommand.Add(function(module, commande, args)
  if module == "TroqueFerraille" then print(args.message) end
end)

Events.OnGameStart.Add(function()
  local inv = getPlayer():getInventory()
  for i = 1, 7 do inv:AddItem("Base.ScrapMetal") end
  sendClientCommand("TroqueFerraille", "Echanger", { quantite = 2 })
  sendClientCommand("TroqueFerraille", "Echanger", { quantite = 1 })
end)
--!fichier TroqueFerraille/common/media/lua/server/TroqueFerraille_Serveur.lua
if isClient() then return end

local function valider(joueur, args)
  local q = args.quantite
  if type(q) ~= "number" or q ~= math.floor(q) or q < 1 or q > 5 then
    return false, "quantité invalide"
  end
  if joueur:getInventory():getItemCount("Base.ScrapMetal") < 3 * q then
    return false, "pas assez de ferraille"
  end
  local dernier = joueur:getModData().MonMod_dernier
  local maintenant = getGameTime():getWorldAgeHours() * 60
  if dernier and maintenant - dernier < 10 then
    return false, "attends un peu"
  end
  return true
end

Events.OnClientCommand.Add(function(module, commande, joueur, args)
  if module ~= "TroqueFerraille" or commande ~= "Echanger" then return end
  local ok, message = valider(joueur, args)
  if not ok then
    sendServerCommand(joueur, "TroqueFerraille", "Resultat", { message = "Refusé : " .. message })
    return
  end
  local inv = joueur:getInventory()
  for i = 1, 3 * args.quantite do inv:RemoveOneOf("Base.ScrapMetal") end
  for i = 1, args.quantite do inv:AddItem("Base.Nails") end
  joueur:getModData().MonMod_dernier = getGameTime():getWorldAgeHours() * 60
  sendServerCommand(joueur, "TroqueFerraille", "Resultat", { message = "Échange réussi" })
end)`}}
);
}
