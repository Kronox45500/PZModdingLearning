const NIVEAUX_PROJET=['Facile','Moyen','Difficile','Expert'];
const MODINFO=(id,nom,desc)=>`name=${nom}
id=${id}
description=${desc}
poster=poster.png
versionMin=42.0`;
const BIBLIO=[
/* ───────────── FACILE ───────────── */
{id:'ration-survie',t:'Ration de survie',niv:'Facile',cat:'Objets et recettes',
d:"Un nouvel objet de nourriture, avec son nom en anglais et en français, son info-bulle, et une ration offerte au début de chaque nouvelle partie.",
apprend:['scripts-objets','traductions','evenements'],
h:`<p>Le plus petit mod utile : un objet défini dans un script, traduit dans deux langues, et donné au joueur par quelques lignes de Lua. C'est la base de tous les mods d'objets.</p>
<p>Le script donne les propriétés de nourriture (<code>HungerChange</code>, <code>DaysFresh</code> pour la fraîcheur) ; le nom et l'info-bulle viennent des traductions. Le fichier Lua est rangé dans <code>server/</code> : en multijoueur, c'est le serveur qui donne les objets.</p>
<p>Pour l'icône, crée une image <code>common/media/textures/Item_RationSurvie.png</code> (32 × 32 pixels, fond transparent) : <code>Icon = RationSurvie</code> la trouve grâce au préfixe <code>Item_</code> ajouté par le jeu.</p>`,
files:[
{chemin:'RationSurvie/42/mod.info',code:MODINFO('RationSurvie','Ration de survie',"Ajoute une ration de survie militaire.")},
{chemin:'RationSurvie/common/media/scripts/RationSurvie_Objets.txt',code:`module RationSurvie
{
    imports { Base }

    item Ration
    {
        DisplayCategory = Food,
        ItemType = base:food,
        Weight = 0.3,
        Icon = RationSurvie,
        HungerChange = -40,
        ThirstChange = 10,
        UnhappyChange = 5,
        DaysFresh = 365,
        DaysTotallyRotten = 730,
        Tooltip = Tooltip_RationSurvie_Ration,
    }
}`},
{chemin:'RationSurvie/common/media/lua/shared/Translate/EN/ItemName.json',code:`{
  "RationSurvie.Ration": "Survival Ration"
}`},
{chemin:'RationSurvie/common/media/lua/shared/Translate/FR/ItemName.json',code:`{
  "RationSurvie.Ration": "Ration de survie"
}`},
{chemin:'RationSurvie/common/media/lua/shared/Translate/EN/Tooltip.json',code:`{
  "Tooltip_RationSurvie_Ration": "Dense, dry and filling. Makes you thirsty."
}`},
{chemin:'RationSurvie/common/media/lua/shared/Translate/FR/Tooltip.json',code:`{
  "Tooltip_RationSurvie_Ration": "Dense, sèche et nourrissante. Donne soif."
}`},
{chemin:'RationSurvie/common/media/lua/server/RationSurvie_Depart.lua',code:`-- Une ration offerte au début de chaque nouvelle partie
local function auDebut(joueur, case)
  local ration = joueur:getInventory():AddItem("RationSurvie.Ration")
  print("[RationSurvie] " .. ration:getName() .. " offerte à " .. joueur:getUsername())
end

Events.OnNewGame.Add(auDebut)`}],
essai:`regarde l'inventaire : la ration y est, avec son nom français. Fais un clic droit dessus (ou ⋮) et choisis <b>Manger</b> : la barre de faim baisse et la soif monte.`,
defis:["Ajoute une deuxième nourriture, <code>RationSurvie.BiscuitSec</code>, plus légère et moins nourrissante, avec ses traductions.","Donne entre 1 et 3 rations au hasard avec <code>ZombRand(1, 4)</code>.","Ajoute la ration à une liste de butin dans <code>OnPostDistributionMerge</code> (regarde le projet « Distribution de butin »)."]},

{id:'kit-reparation',t:'Kit de réparation',niv:'Facile',cat:'Objets et recettes',
d:"Un objet fabricable (un kit de réparation) avec sa recette craftRecipe, son nom de recette traduit et l'expérience gagnée en entretien.",
apprend:['recettes','scripts-objets','traductions'],
h:`<p>Ce mod ajoute un objet et la recette pour le fabriquer : du ruban adhésif, de la ferraille et de la ficelle, avec un tournevis gardé comme outil. La recette apparaît dans le menu d'artisanat (touche <b>B</b> en jeu) quand on a les ingrédients.</p>
<p>Le tournevis est désigné par son <b>tag</b> (<code>tags[base:screwdriver]</code>) : n'importe quel tournevis convient, même celui d'un autre mod. <code>mode:keep</code> le garde dans l'inventaire.</p>
<p>Le nom de la recette vient de <code>Recipes.json</code>, avec pour clé l'identifiant de la recette. L'atelier ajoute les ingrédients au début de la partie pour que tu puisses essayer tout de suite (cette mise en place ne fait pas partie du mod).</p>`,
setup:`Events.OnGameStart.Add(function()
  local inv = getPlayer():getInventory()
  for _, t in ipairs({"Base.DuctTape", "Base.ScrapMetal", "Base.ScrapMetal", "Base.Twine", "Base.Screwdriver"}) do inv:AddItem(t) end
end)`,
files:[
{chemin:'KitReparation/42/mod.info',code:MODINFO('KitReparation','Kit de réparation',"Fabrique un kit de réparation avec de la ferraille.")},
{chemin:'KitReparation/common/media/scripts/KitReparation_Objets.txt',code:`module KitReparation
{
    imports { Base }

    item Kit
    {
        DisplayCategory = Tool,
        ItemType = base:normal,
        Weight = 0.8,
        Icon = KitReparation,
        Tooltip = Tooltip_KitReparation_Kit,
    }
}`},
{chemin:'KitReparation/common/media/scripts/KitReparation_Recettes.txt',code:`module KitReparation
{
    imports { Base }

    craftRecipe AssemblerKit
    {
        timedAction = Making,
        time = 120,
        Tags = AnySurfaceCraft,
        category = Miscellaneous,
        xpAward = Maintenance:10,
        inputs
        {
            item 1 [Base.DuctTape],
            item 2 [Base.ScrapMetal],
            item 1 [Base.Twine;Base.Rope],
            item 1 tags[base:screwdriver] mode:keep,
        }
        outputs
        {
            item 1 KitReparation.Kit,
        }
    }
}`},
{chemin:'KitReparation/common/media/lua/shared/Translate/EN/ItemName.json',code:`{
  "KitReparation.Kit": "Repair Kit"
}`},
{chemin:'KitReparation/common/media/lua/shared/Translate/FR/ItemName.json',code:`{
  "KitReparation.Kit": "Kit de réparation"
}`},
{chemin:'KitReparation/common/media/lua/shared/Translate/EN/Recipes.json',code:`{
  "AssemblerKit": "Assemble Repair Kit"
}`},
{chemin:'KitReparation/common/media/lua/shared/Translate/FR/Recipes.json',code:`{
  "AssemblerKit": "Assembler un kit de réparation"
}`},
{chemin:'KitReparation/common/media/lua/shared/Translate/FR/Tooltip.json',code:`{
  "Tooltip_KitReparation_Kit": "De quoi rafistoler un outil ou une arme."
}`}],
essai:`sous l'inventaire, la recette <b>Assembler un kit de réparation</b> a son bouton <b>Fabriquer</b> actif. Clique : la ferraille, le ruban et la ficelle disparaissent, le tournevis reste, et le kit apparaît. La console note l'expérience gagnée.`,
defis:["Ajoute une deuxième recette qui démonte le kit en 1 ferraille (<code>DemonterKit</code>), avec sa traduction.","Rends le ruban adhésif facultatif en le remplaçant par une liste <code>[Base.DuctTape;Base.Glue]</code>.","Écris une fonction <code>OnCreate</code> en Lua qui renomme le kit avec le nom du joueur (<code>item:setName(...)</code>)."]},

{id:'menu-examiner',t:'Menu clic droit : examiner',niv:'Facile',cat:'Interface',
d:"Une option « Examiner » sur chaque objet de l'inventaire, qui fait commenter son poids, son état ou sa valeur nutritive par le personnage.",
apprend:['menus-contextuels','traductions','joueur'],
h:`<p>Un mod de confort : un clic droit sur un objet propose <b>Examiner</b>. Le personnage commente l'objet : son poids, son état s'il est abîmé, et ce qu'il apporte si c'est de la nourriture. L'option est grisée, avec une info-bulle, sur un objet cassé.</p>
<p>Le code gère les deux formes que prend chaque élément de la liste <code>objets</code> (objet seul ou pile), et n'ajoute l'option qu'une fois même si plusieurs objets sont sélectionnés. Tous les textes passent par <code>getText</code> et <code>ContextMenu.json</code>.</p>`,
files:[
{chemin:'ExamenRapide/42/mod.info',code:MODINFO('ExamenRapide','Examen rapide',"Ajoute une option Examiner sur les objets.")},
{chemin:'ExamenRapide/common/media/lua/client/ExamenRapide_Menu.lua',code:`ExamenRapide = ExamenRapide or {}

local function premierObjet(objets)
  local v = objets[1]
  if not v then return nil end
  if instanceof(v, "InventoryItem") then return v end
  return v.items and v.items[1]
end

function ExamenRapide.examiner(objet, joueur)
  local phrase = getText("ContextMenu_ExamenRapide_Poids", objet:getName(), objet:getWeight())
  if objet:getCondition() < objet:getConditionMax() then
    phrase = phrase .. " " .. getText("ContextMenu_ExamenRapide_Etat", objet:getCondition(), objet:getConditionMax())
  end
  if instanceof(objet, "Food") then
    local faim = math.floor(-objet:getHungerChange() * 100 + 0.5)
    phrase = phrase .. " " .. getText("ContextMenu_ExamenRapide_Faim", faim)
  end
  joueur:Say(phrase)
end

local function remplirMenu(numJoueur, menu, objets)
  local objet = premierObjet(objets)
  if not objet then return end
  local joueur = getSpecificPlayer(numJoueur)
  local option = menu:addOption(getText("ContextMenu_ExamenRapide_Examiner"), objet, ExamenRapide.examiner, joueur)
  if objet:isBroken() then
    option.notAvailable = true
    local tip = ISInventoryPaneContextMenu.addToolTip()
    tip.description = getText("ContextMenu_ExamenRapide_Casse")
    option.toolTip = tip
  end
end

Events.OnFillInventoryObjectContextMenu.Add(remplirMenu)`},
{chemin:'ExamenRapide/common/media/lua/shared/Translate/EN/ContextMenu.json',code:`{
  "ContextMenu_ExamenRapide_Examiner": "Examine",
  "ContextMenu_ExamenRapide_Poids": "%1, %2 kg.",
  "ContextMenu_ExamenRapide_Etat": "Condition %1/%2.",
  "ContextMenu_ExamenRapide_Faim": "Worth %1 hunger.",
  "ContextMenu_ExamenRapide_Casse": "It's broken, nothing to see."
}`},
{chemin:'ExamenRapide/common/media/lua/shared/Translate/FR/ContextMenu.json',code:`{
  "ContextMenu_ExamenRapide_Examiner": "Examiner",
  "ContextMenu_ExamenRapide_Poids": "%1, %2 kg.",
  "ContextMenu_ExamenRapide_Etat": "État %1/%2.",
  "ContextMenu_ExamenRapide_Faim": "Ça cale %1 points de faim.",
  "ContextMenu_ExamenRapide_Casse": "C'est cassé, rien à voir."
}`}],
essai:`fais un clic droit (ou ⋮) sur la pomme puis sur le couteau dans l'inventaire, et choisis <b>Examiner</b> : le personnage parle au-dessus de sa tête et la console note sa phrase.`,
defis:["Ajoute un sous-menu <b>Examiner</b> › <b>À voix haute</b> / <b>En silence</b> (le second écrit seulement dans la console).","N'affiche l'option que si le joueur n'est pas en panique (<code>CharacterStat.PANIC</code> inférieure à 50).","Ajoute une option sur les conteneurs du monde (<code>OnFillWorldObjectContextMenu</code>) qui compte leurs objets."]},

/* ───────────── MOYEN ───────────── */
{id:'ruban-reparation',t:'Réparer avec du ruban adhésif',niv:'Moyen',cat:'Gameplay',
d:"Une action chronométrée qui répare une arme ou un outil abîmé avec du ruban adhésif, lancée depuis le menu clic droit.",
apprend:['actions-chronometrees','menus-contextuels','inventaire'],
h:`<p>Un mod typique de gameplay : sur une arme abîmée, le clic droit propose <b>Réparer avec du ruban adhésif</b> si le joueur en a. L'action dure quelques secondes, consomme un peu de ruban, et rend 3 points d'état à l'objet.</p>
<p>La classe d'action est <b>globale</b> et rangée dans <code>client/TimedActions/</code>, comme celles du jeu. <code>isValid</code> vérifie à chaque instant que l'objet et le ruban sont toujours là : si le joueur lâche le ruban pendant la réparation, l'action s'arrête sans rien réparer.</p>
<p>L'atelier abîme le couteau de départ et donne du ruban adhésif au début de la partie pour que tu puisses essayer.</p>`,
setup:`Events.OnGameStart.Add(function()
  local inv = getPlayer():getInventory()
  inv:getItemFromType("Base.KitchenKnife"):setCondition(4)
  inv:AddItem("Base.DuctTape")
end)`,
files:[
{chemin:'RubanReparation/42/mod.info',code:MODINFO('RubanReparation','Réparer avec du ruban',"Répare armes et outils avec du ruban adhésif.")},
{chemin:'RubanReparation/common/media/lua/client/TimedActions/RubanReparation_Action.lua',code:`require "TimedActions/ISBaseTimedAction"

RubanReparation_Action = ISBaseTimedAction:derive("RubanReparation_Action")

function RubanReparation_Action:new(personnage, objet, ruban)
  local o = ISBaseTimedAction.new(self, personnage)
  o.objet = objet
  o.ruban = ruban
  o.maxTime = o:getDuration()
  return o
end

function RubanReparation_Action:getDuration()
  return 200
end

function RubanReparation_Action:isValid()
  local inv = self.character:getInventory()
  return inv:contains(self.objet) and inv:contains(self.ruban)
end

function RubanReparation_Action:start()
  self:setActionAnim("Craft")
end

function RubanReparation_Action:stop()
  ISBaseTimedAction.stop(self)
end

function RubanReparation_Action:perform()
  local etat = math.min(self.objet:getCondition() + 3, self.objet:getConditionMax())
  self.objet:setCondition(etat)
  self.ruban:Use()
  self.character:setHaloNote(getText("IGUI_RubanReparation_Repare", etat, self.objet:getConditionMax()), 140, 210, 120, 250)
  print("[RubanReparation] " .. self.objet:getName() .. " : " .. etat)
  ISBaseTimedAction.perform(self)
end`},
{chemin:'RubanReparation/common/media/lua/client/RubanReparation_Menu.lua',code:`require "TimedActions/RubanReparation_Action"

local function premierObjet(objets)
  local v = objets[1]
  if v and not instanceof(v, "InventoryItem") then v = v.items[1] end
  return v
end

local function reparer(objet, joueur)
  local ruban = joueur:getInventory():getItemFromType("Base.DuctTape")
  if not ruban then return end
  ISTimedActionQueue.add(RubanReparation_Action:new(joueur, objet, ruban))
end

Events.OnFillInventoryObjectContextMenu.Add(function(numJoueur, menu, objets)
  local objet = premierObjet(objets)
  if not objet or not instanceof(objet, "HandWeapon") then return end
  if objet:getCondition() >= objet:getConditionMax() then return end
  local joueur = getSpecificPlayer(numJoueur)
  local option = menu:addOption(getText("ContextMenu_RubanReparation_Reparer"), objet, reparer, joueur)
  if not joueur:getInventory():contains("Base.DuctTape") then
    option.notAvailable = true
    local tip = ISInventoryPaneContextMenu.addToolTip()
    tip.description = getText("ContextMenu_RubanReparation_PasDeRuban")
    option.toolTip = tip
  end
end)`},
{chemin:'RubanReparation/common/media/lua/shared/Translate/EN/ContextMenu.json',code:`{
  "ContextMenu_RubanReparation_Reparer": "Repair with duct tape",
  "ContextMenu_RubanReparation_PasDeRuban": "You need duct tape."
}`},
{chemin:'RubanReparation/common/media/lua/shared/Translate/FR/ContextMenu.json',code:`{
  "ContextMenu_RubanReparation_Reparer": "Réparer avec du ruban adhésif",
  "ContextMenu_RubanReparation_PasDeRuban": "Il te faut du ruban adhésif."
}`},
{chemin:'RubanReparation/common/media/lua/shared/Translate/FR/IG_UI.json',code:`{
  "IGUI_RubanReparation_Repare": "Réparé : %1/%2"
}`}],
essai:`fais un clic droit (ou ⋮) sur le couteau, choisis <b>Réparer avec du ruban adhésif</b>, puis clique sur <b>+1 h</b> : la barre de progression s'affiche au-dessus du personnage et l'état du couteau remonte (clique sur le couteau pour voir ses propriétés).`,
defis:["Fais gagner de l'expérience en entretien : <code>self.character:getXp():AddXP(Perks.Maintenance, 5)</code>.","Rends la réparation moins efficace à chaque fois en comptant les réparations dans la ModData de l'objet.","Fais marcher le joueur jusqu'à un établi (un meuble <code>Table</code>) avant de réparer, avec <code>luautils.walkAdj</code>."]},

{id:'trait-noctambule',t:'Trait personnalisé : Noctambule',niv:'Moyen',cat:'Personnage',
d:"Un nouveau trait de personnage (Build 42) déclaré dans le registre et un script, avec son effet en Lua : moins de fatigue la nuit, un peu plus le jour.",
apprend:['b41-b42','evenements','joueur'],
h:`<p>Depuis la Build 42.13, un trait se déclare en trois endroits :</p>
<ul><li><code>media/registries.lua</code>, chargé avant tout le reste, enregistre l'identifiant avec <code>CharacterTrait.register("noctambule:noctambule")</code> ;</li>
<li>un script <code>character_trait_definition</code> donne son coût, son nom et sa description (des clés de traduction de <code>UI.json</code>) ;</li>
<li>le Lua donne son <b>effet</b> : les traits du jeu ont des effets codés en Java, ceux d'un mod doivent être programmés.</li></ul>
<p>Un coût positif rend le trait payant (positif), un coût négatif le rend « gratuit » en rapportant des points (négatif). Dans le Lua, on teste le trait avec <code>joueur:hasTrait(Noctambule.TRAIT)</code>. L'atelier crée le personnage avec ce trait (mise en place) ; avance l'horloge avec <b>+1 h</b> pour voir l'effet de jour, puis de nuit.</p>`,
setup:`__personnage{ traits = {"noctambule:noctambule"} }`,
files:[
{chemin:'Noctambule/42/mod.info',code:MODINFO('Noctambule','Trait Noctambule',"Un trait pour les survivants qui vivent la nuit.")},
{chemin:'Noctambule/common/media/registries.lua',code:`Noctambule = Noctambule or {}
Noctambule.TRAIT = CharacterTrait.register("noctambule:noctambule")`},
{chemin:'Noctambule/common/media/scripts/Noctambule_Traits.txt',code:`module Noctambule
{
    character_trait_definition noctambule:noctambule
    {
        CharacterTrait = noctambule:noctambule,
        UIName = UI_trait_Noctambule,
        UIDescription = UI_trait_NoctambuleDesc,
        Cost = 2,
        IsProfessionTrait = false,
        DisabledInMultiplayer = false,
        MutuallyExclusiveTraits = base:insomniac,
    }
}`},
{chemin:'Noctambule/common/media/lua/shared/Translate/EN/UI.json',code:`{
  "UI_trait_Noctambule": "Night Owl",
  "UI_trait_NoctambuleDesc": "Less tired at night, a bit more during the day."
}`},
{chemin:'Noctambule/common/media/lua/shared/Translate/FR/UI.json',code:`{
  "UI_trait_Noctambule": "Noctambule",
  "UI_trait_NoctambuleDesc": "Moins fatigué la nuit, un peu plus le jour."
}`},
{chemin:'Noctambule/common/media/lua/shared/Noctambule_Effet.lua',code:`Noctambule = Noctambule or {}

local function estLaNuit()
  local h = getGameTime():getHour()
  return h >= 20 or h < 6
end

function Noctambule.appliquer(joueur)
  if not joueur or not joueur:hasTrait(Noctambule.TRAIT) then return end
  local stats = joueur:getStats()
  if estLaNuit() then
    stats:remove(CharacterStat.FATIGUE, 0.01)
  else
    stats:add(CharacterStat.FATIGUE, 0.003)
  end
end

Events.EveryTenMinutes.Add(function()
  for i = 0, getNumActivePlayers() - 1 do
    Noctambule.appliquer(getSpecificPlayer(i))
  end
end)

Events.OnGameStart.Add(function()
  local joueur = getPlayer()
  if joueur:hasTrait(Noctambule.TRAIT) then
    print("[Noctambule] " .. getText("UI_trait_Noctambule") .. " : " .. getText("UI_trait_NoctambuleDesc"))
  end
end)`}],
essai:`la console affiche le trait au départ. Clique sur le joueur pour voir ses traits et sa fatigue, puis enchaîne les <b>+1 h</b> : la fatigue monte un peu plus vite le jour, et baisse à partir de 20 h.`,
defis:["Ajoute un trait négatif <code>noctambule:leve_tot</code> (coût -2), exclusif avec Noctambule, qui fait l'inverse.","Donne un bonus de discrétion la nuit : <code>XPBoosts = Sneak=1</code> dans la définition, et vérifie le niveau avec <code>getPerkLevel(Perks.Sneak)</code>.","Crée un métier <code>character_profession_definition</code> qui accorde ce trait (<code>GrantedTraits</code>)."]},

{id:'depart-equipe',t:'Options de bac à sable : départ équipé',niv:'Moyen',cat:'Gameplay',
d:"Des options de bac à sable (liste de choix, case à cocher, nombre) qui décident du kit de départ du survivant.",
apprend:['sandbox','traductions','inventaire'],
h:`<p>Ce mod montre les trois types d'options les plus utiles : un <b>enum</b> (une liste de choix : aucun kit, outils, soins), un <b>boolean</b> (ajouter une ration) et un <b>integer</b> (nombre de clous). Toutes apparaissent dans une page « Départ équipé » des options de bac à sable.</p>
<p>Une option <code>enum</code> déclare son nombre de choix (<code>numValues</code>) et une clé de traduction par valeur (<code>valueTranslation</code>, suivie de <code>_option1</code>, <code>_option2</code>… dans Sandbox.json). Sa valeur dans <code>SandboxVars</code> est le <b>numéro</b> du choix, à partir de 1.</p>
<p>Les kits sont décrits par une table Lua indexée par ce numéro : ajouter un kit, c'est ajouter une ligne dans la table et augmenter <code>numValues</code>.</p>`,
files:[
{chemin:'DepartEquipe/42/mod.info',code:MODINFO('DepartEquipe','Départ équipé',"Choisis le kit de départ dans les options de bac à sable.")},
{chemin:'DepartEquipe/common/media/sandbox-options.txt',code:`VERSION = 1,

option DepartEquipe.Kit
{
    type = enum, numValues = 3, default = 2,
    page = DepartEquipe, translation = DepartEquipe_Kit,
    valueTranslation = DepartEquipe_Kits,
}

option DepartEquipe.Ration
{
    type = boolean, default = true,
    page = DepartEquipe, translation = DepartEquipe_Ration,
}

option DepartEquipe.Clous
{
    type = integer, min = 0, max = 50, default = 10,
    page = DepartEquipe, translation = DepartEquipe_Clous,
}`},
{chemin:'DepartEquipe/common/media/lua/shared/Translate/EN/Sandbox.json',code:`{
  "Sandbox_DepartEquipe": "Equipped Start",
  "Sandbox_DepartEquipe_Kit": "Starting kit",
  "Sandbox_DepartEquipe_Kits_option1": "None",
  "Sandbox_DepartEquipe_Kits_option2": "Tools",
  "Sandbox_DepartEquipe_Kits_option3": "First aid",
  "Sandbox_DepartEquipe_Ration": "Add a ration",
  "Sandbox_DepartEquipe_Clous": "Nails",
  "Sandbox_DepartEquipe_Clous_tooltip": "Between 0 and 50."
}`},
{chemin:'DepartEquipe/common/media/lua/shared/Translate/FR/Sandbox.json',code:`{
  "Sandbox_DepartEquipe": "Départ équipé",
  "Sandbox_DepartEquipe_Kit": "Kit de départ",
  "Sandbox_DepartEquipe_Kits_option1": "Aucun",
  "Sandbox_DepartEquipe_Kits_option2": "Outils",
  "Sandbox_DepartEquipe_Kits_option3": "Premiers soins",
  "Sandbox_DepartEquipe_Ration": "Ajouter une ration",
  "Sandbox_DepartEquipe_Clous": "Clous",
  "Sandbox_DepartEquipe_Clous_tooltip": "Entre 0 et 50."
}`},
{chemin:'DepartEquipe/common/media/lua/server/DepartEquipe_Serveur.lua',code:`local KITS = {
  [1] = {},
  [2] = {"Base.Hammer", "Base.Saw", "Base.Screwdriver"},
  [3] = {"Base.Bandage", "Base.Bandage", "Base.Pills"},
}

local function equiper(joueur, case)
  local options = SandboxVars.DepartEquipe
  local inv = joueur:getInventory()
  for _, typeObjet in ipairs(KITS[options.Kit] or {}) do
    inv:AddItem(typeObjet)
  end
  if options.Ration then
    inv:AddItem("Base.Bread")
  end
  for i = 1, options.Clous do
    inv:AddItem("Base.Nails")
  end
  print("[DepartEquipe] kit " .. options.Kit .. ", ration " .. tostring(options.Ration) .. ", " .. options.Clous .. " clous")
end

Events.OnNewGame.Add(equiper)`}],
essai:`l'inventaire contient le kit « Outils » (choix n° 2 par défaut), un pain et dix clous. Change les valeurs par défaut dans <code>sandbox-options.txt</code>, puis exécute à nouveau.`,
defis:["Ajoute un 4e kit « Survie » (allumettes, ficelle, couteau) et passe <code>numValues</code> à 4.","Ajoute une option <code>double</code> qui fixe la faim de départ, appliquée avec <code>getStats():set(CharacterStat.HUNGER, ...)</code>.","Affiche un message différent avec <code>setHaloNote</code> selon le kit choisi, traduit dans IG_UI.json."]},

{id:'distribution-butin',t:'Distribution de butin',niv:'Moyen',cat:'Monde',
d:"Un nouvel objet ajouté aux listes de butin du jeu, pour qu'on le trouve dans les cuisines et les frigos du monde.",
apprend:['scripts-objets','tables-avancees','evenements'],
h:`<p>Créer un objet ne suffit pas : pour qu'on le trouve en jouant, il faut l'ajouter aux <b>listes de butin</b>. Le jeu les décrit dans <code>ProceduralDistributions.list</code> : chaque liste (<code>KitchenCannedFood</code>, <code>FridgeGeneric</code>…) a un nombre de tirages (<code>rolls</code>) et une liste <code>items</code> qui alterne type d'objet et poids.</p>
<pre>table.insert(liste.items, "RaviolisMaison.Boite")
table.insert(liste.items, 4)   -- son poids</pre>
<p>On fait cet ajout dans <code>Events.OnPostDistributionMerge</code>, quand le jeu a fusionné toutes les distributions (celles du jeu et des autres mods), et on vérifie toujours que la liste existe : un autre mod ou une mise à jour du jeu peut l'avoir renommée. Les conteneurs se remplissent ensuite la première fois qu'un joueur les voit.</p>
<p>Dans l'atelier, le poids est élevé pour que tu voies l'objet tout de suite : clique sur le comptoir et le frigo de la maison. Dans un vrai mod, garde des poids proches de ceux du jeu (entre 1 et 10).</p>`,
files:[
{chemin:'RaviolisMaison/42/mod.info',code:MODINFO('RaviolisMaison','Raviolis maison',"Des boîtes de raviolis à trouver dans les cuisines.")},
{chemin:'RaviolisMaison/common/media/scripts/RaviolisMaison_Objets.txt',code:`module RaviolisMaison
{
    imports { Base }

    item Boite
    {
        DisplayCategory = Food,
        ItemType = base:food,
        Weight = 0.6,
        Icon = RaviolisBoite,
        HungerChange = -35,
        UnhappyChange = -5,
    }
}`},
{chemin:'RaviolisMaison/common/media/lua/shared/Translate/EN/ItemName.json',code:`{
  "RaviolisMaison.Boite": "Can of Homemade Ravioli"
}`},
{chemin:'RaviolisMaison/common/media/lua/shared/Translate/FR/ItemName.json',code:`{
  "RaviolisMaison.Boite": "Boîte de raviolis maison"
}`},
{chemin:'RaviolisMaison/common/media/lua/server/RaviolisMaison_Butin.lua',code:`require "Items/ProceduralDistributions"

local AJOUTS = {
  {liste = "KitchenCannedFood", poids = 60},
  {liste = "FridgeGeneric", poids = 30},
}

local function ajouterAuButin()
  for _, a in ipairs(AJOUTS) do
    local liste = ProceduralDistributions.list[a.liste]
    if liste and liste.items then
      table.insert(liste.items, "RaviolisMaison.Boite")
      table.insert(liste.items, a.poids)
      print("[RaviolisMaison] ajouté à " .. a.liste)
    else
      print("[RaviolisMaison] liste introuvable : " .. a.liste)
    end
  end
end

Events.OnPostDistributionMerge.Add(ajouterAuButin)`}],
essai:`clique sur le <b>comptoir</b> (au fond de la maison, à côté du frigo) : sa liste s'ouvre sous l'inventaire, avec très probablement des boîtes de raviolis. Fais un clic droit sur une boîte pour la <b>Prendre</b>. Exécute à nouveau pour un nouveau tirage.`,
defis:["Ajoute la boîte à une troisième liste de ton choix, et affiche un avertissement si elle n'existe pas.","Rends le poids réglable par une option de bac à sable.","Ajoute une recette qui ouvre la boîte avec un couteau (<code>tags[base:sharpknife] mode:keep</code>) et donne une boîte vide (<code>Base.TinCanEmpty</code>)."]},

{id:'minuteur-survie',t:'Minuteur de survie avec record',niv:'Moyen',cat:'Interface',
d:"Une fenêtre qui affiche le temps survécu, se met en pause, se remet à zéro et garde le meilleur temps dans la ModData du joueur.",
apprend:['interface-isui','moddata','projet-minuteur'],
h:`<p>Une version complète du minuteur des projets guidés : la fenêtre s'ouvre avec la touche <b>K</b>, affiche le temps écoulé depuis le dernier départ, et propose trois boutons : <b>Pause</b>, <b>Zéro</b> et <b>Fermer</b>. Le meilleur temps est enregistré dans la ModData du joueur, donc il survit aux rechargements.</p>
<p>Tout l'état (départ, temps accumulé avant la pause, record) vit dans la ModData ; la fenêtre ne fait que l'afficher. On peut donc la fermer et la rouvrir sans rien perdre. Le titre du bouton Pause change selon l'état (<code>bouton:setTitle(...)</code>).</p>`,
files:[
{chemin:'MinuteurSurvie/42/mod.info',code:MODINFO('MinuteurSurvie','Minuteur de survie',"Un chronomètre de survie avec record.")},
{chemin:'MinuteurSurvie/common/media/lua/client/MinuteurSurvie_Fenetre.lua',code:`MinuteurSurvie = MinuteurSurvie or {}
MinuteurSurvie_Fenetre = ISCollapsableWindow:derive("MinuteurSurvie_Fenetre")

local function donnees(joueur)
  local md = joueur:getModData()
  md.MinuteurSurvie = md.MinuteurSurvie or { depart = getGameTime():getWorldAgeHours(), cumul = 0, pause = false, record = 0 }
  return md.MinuteurSurvie
end

function MinuteurSurvie.ecoule(joueur)
  local d = donnees(joueur)
  if d.pause then return d.cumul end
  return d.cumul + getGameTime():getWorldAgeHours() - d.depart
end

local function formater(heures)
  local h = math.floor(heures)
  return string.format("%d h %02d", h, math.floor((heures - h) * 60 + 0.5))
end

function MinuteurSurvie_Fenetre:new(x, y)
  local o = ISCollapsableWindow.new(self, x, y, 240, 130)
  o.title = getText("IGUI_MinuteurSurvie_Titre")
  return o
end

function MinuteurSurvie_Fenetre:createChildren()
  ISCollapsableWindow.createChildren(self)
  self.temps = ISLabel:new(12, 24, 24, "", 0.85, 0.76, 0.48, 1, UIFont.Large, true)
  self:addChild(self.temps)
  self.record = ISLabel:new(12, 54, 18, "", 0.8, 0.8, 0.8, 1, UIFont.Small, true)
  self:addChild(self.record)
  self.bPause = ISButton:new(10, 94, 70, 24, "", self, MinuteurSurvie_Fenetre.onPause)
  self.bPause:initialise()
  self:addChild(self.bPause)
  self.bZero = ISButton:new(86, 94, 70, 24, getText("IGUI_MinuteurSurvie_Zero"), self, MinuteurSurvie_Fenetre.onZero)
  self.bZero:initialise()
  self:addChild(self.bZero)
  self.bFermer = ISButton:new(162, 94, 70, 24, getText("IGUI_MinuteurSurvie_Fermer"), self, MinuteurSurvie_Fenetre.close)
  self.bFermer:initialise()
  self:addChild(self.bFermer)
end

function MinuteurSurvie_Fenetre:update()
  local joueur = getPlayer()
  local d = donnees(joueur)
  local e = MinuteurSurvie.ecoule(joueur)
  if e > d.record then d.record = e end
  self.temps:setName(formater(e))
  self.record:setName(getText("IGUI_MinuteurSurvie_Record", formater(d.record)))
  self.bPause:setTitle(getText(d.pause and "IGUI_MinuteurSurvie_Reprendre" or "IGUI_MinuteurSurvie_Pause"))
end

function MinuteurSurvie_Fenetre:onPause()
  local d = donnees(getPlayer())
  local maintenant = getGameTime():getWorldAgeHours()
  if d.pause then
    d.depart = maintenant
    d.pause = false
  else
    d.cumul = d.cumul + maintenant - d.depart
    d.pause = true
  end
end

function MinuteurSurvie_Fenetre:onZero()
  local d = donnees(getPlayer())
  d.depart, d.cumul, d.pause = getGameTime():getWorldAgeHours(), 0, false
end`},
{chemin:'MinuteurSurvie/common/media/lua/client/MinuteurSurvie_Touche.lua',code:`require "MinuteurSurvie_Fenetre"

local fenetre = nil

local function basculer()
  if fenetre and fenetre:isVisible() then
    fenetre:close()
    return
  end
  fenetre = MinuteurSurvie_Fenetre:new(70, 70)
  fenetre:initialise()
  fenetre:addToUIManager()
end

Events.OnKeyPressed.Add(function(touche)
  if touche == Keyboard.KEY_K then basculer() end
end)

Events.OnGameStart.Add(function()
  print("[MinuteurSurvie] touche K pour ouvrir le minuteur")
end)`},
{chemin:'MinuteurSurvie/common/media/lua/shared/Translate/EN/IG_UI.json',code:`{
  "IGUI_MinuteurSurvie_Titre": "Survival timer",
  "IGUI_MinuteurSurvie_Record": "Best: %1",
  "IGUI_MinuteurSurvie_Pause": "Pause",
  "IGUI_MinuteurSurvie_Reprendre": "Resume",
  "IGUI_MinuteurSurvie_Zero": "Reset",
  "IGUI_MinuteurSurvie_Fermer": "Close"
}`},
{chemin:'MinuteurSurvie/common/media/lua/shared/Translate/FR/IG_UI.json',code:`{
  "IGUI_MinuteurSurvie_Titre": "Minuteur de survie",
  "IGUI_MinuteurSurvie_Record": "Record : %1",
  "IGUI_MinuteurSurvie_Pause": "Pause",
  "IGUI_MinuteurSurvie_Reprendre": "Reprendre",
  "IGUI_MinuteurSurvie_Zero": "Zéro",
  "IGUI_MinuteurSurvie_Fermer": "Fermer"
}`}],
boutons:[{t:'Touche K',lua:'__touche(Keyboard.KEY_K)'}],
essai:`clique sur <b>Touche K</b> (ou clique dans la vue puis appuie sur K) : la fenêtre s'ouvre. Active <b>Temps réel</b> pour voir le temps défiler, essaie <b>Pause</b> et <b>Zéro</b>, puis <b>Sauver et recharger</b> : le record est conservé.`,
defis:["Ajoute un bouton « Copier dans la console » qui écrit le temps et le record avec <code>print</code>.","Remets le minuteur à zéro automatiquement à la mort du joueur (<code>Events.OnPlayerDeath</code>).","Mémorise la position de la fenêtre dans la ModData pour la rouvrir au même endroit."]},

/* ───────────── DIFFICILE ───────────── */
{id:'journal-survie',t:'Journal de survie',niv:'Difficile',cat:'Interface',
d:"Une fenêtre de journal (touche J) où le joueur écrit ses notes, enrichie automatiquement à chaque zombie tué, et sauvegardée dans la ModData.",
apprend:['interface-isui','moddata','modules'],
h:`<p>Un mod d'interface complet en trois fichiers : un <b>module</b> partagé qui gère les données du journal (ajouter une entrée, lister, limiter la taille), une <b>fenêtre</b> avec un champ de saisie, un bouton et une liste, et un fichier de <b>raccourcis</b> (touche J, entrées automatiques).</p>
<p>Le module ne connaît rien de l'interface : la fenêtre l'appelle pour lire et écrire. C'est ce découpage qui permet d'ajouter une entrée depuis n'importe où (un événement, un autre mod) sans toucher à la fenêtre. Chaque entrée est une petite table <code>{jour, heure, texte}</code>, rangée dans <code>joueur:getModData().JournalSurvie</code>.</p>
<p>La liste est reconstruite seulement quand le journal change (on compare le nombre d'entrées), pas à chaque image : c'est une bonne habitude dans <code>update</code>.</p>`,
files:[
{chemin:'JournalSurvie/42/mod.info',code:MODINFO('JournalSurvie','Journal de survie',"Un journal de bord pour noter sa survie (touche J).")},
{chemin:'JournalSurvie/common/media/lua/shared/JournalSurvie/Donnees.lua',code:`local Donnees = {}
local MAX = 50

local function journal(joueur)
  local md = joueur:getModData()
  md.JournalSurvie = md.JournalSurvie or {}
  return md.JournalSurvie
end

function Donnees.ajouter(joueur, texte)
  if type(texte) ~= "string" or texte == "" then return false end
  local j = journal(joueur)
  local t = getGameTime()
  table.insert(j, { jour = t:getNightsSurvived() + 1, heure = string.format("%02d:%02d", t:getHour(), t:getMinutes()), texte = texte })
  while #j > MAX do table.remove(j, 1) end
  return true
end

function Donnees.entrees(joueur)
  return journal(joueur)
end

function Donnees.formater(e)
  return getText("IGUI_JournalSurvie_Entree", e.jour, e.heure, e.texte)
end

return Donnees`},
{chemin:'JournalSurvie/common/media/lua/client/JournalSurvie_Fenetre.lua',code:`local Donnees = require "JournalSurvie/Donnees"

JournalSurvie_Fenetre = ISCollapsableWindow:derive("JournalSurvie_Fenetre")

function JournalSurvie_Fenetre:new(x, y)
  local o = ISCollapsableWindow.new(self, x, y, 320, 260)
  o.title = getText("IGUI_JournalSurvie_Titre")
  o.nbAffiche = -1
  return o
end

function JournalSurvie_Fenetre:createChildren()
  ISCollapsableWindow.createChildren(self)
  self.liste = ISScrollingListBox:new(10, 24, 300, 170)
  self:addChild(self.liste)
  self.saisie = ISTextEntryBox:new("", 10, 202, 220, 24)
  self.saisie:initialise()
  self:addChild(self.saisie)
  self.bAjouter = ISButton:new(236, 202, 74, 24, getText("IGUI_JournalSurvie_Ajouter"), self, JournalSurvie_Fenetre.onAjouter)
  self.bAjouter:initialise()
  self:addChild(self.bAjouter)
  self.total = ISLabel:new(10, 232, 18, "", 0.7, 0.7, 0.7, 1, UIFont.Small, true)
  self:addChild(self.total)
end

function JournalSurvie_Fenetre:onAjouter()
  if Donnees.ajouter(getPlayer(), self.saisie:getText()) then
    self.saisie:setText("")
  end
end

function JournalSurvie_Fenetre:update()
  local entrees = Donnees.entrees(getPlayer())
  if #entrees ~= self.nbAffiche then
    self.liste:clear()
    for i = #entrees, 1, -1 do
      self.liste:addItem(Donnees.formater(entrees[i]), entrees[i])
    end
    self.nbAffiche = #entrees
    self.total:setName(getText("IGUI_JournalSurvie_Total", #entrees))
  end
end`},
{chemin:'JournalSurvie/common/media/lua/client/JournalSurvie_Raccourcis.lua',code:`local Donnees = require "JournalSurvie/Donnees"
require "JournalSurvie_Fenetre"

local fenetre = nil

local function basculer()
  if fenetre and fenetre:isVisible() then
    fenetre:close()
    return
  end
  fenetre = JournalSurvie_Fenetre:new(60, 50)
  fenetre:initialise()
  fenetre:addToUIManager()
end

Events.OnKeyPressed.Add(function(touche)
  if touche == Keyboard.KEY_J then basculer() end
end)

Events.OnZombieDead.Add(function(zombie)
  local joueur = getPlayer()
  if joueur then
    Donnees.ajouter(joueur, getText("IGUI_JournalSurvie_Zombie", joueur:getZombieKills()))
  end
end)

Events.OnNewGame.Add(function(joueur, case)
  Donnees.ajouter(joueur, getText("IGUI_JournalSurvie_Debut"))
end)`},
{chemin:'JournalSurvie/common/media/lua/shared/Translate/EN/IG_UI.json',code:`{
  "IGUI_JournalSurvie_Titre": "Survival journal",
  "IGUI_JournalSurvie_Ajouter": "Add",
  "IGUI_JournalSurvie_Total": "Entries: %1",
  "IGUI_JournalSurvie_Entree": "Day %1, %2 - %3",
  "IGUI_JournalSurvie_Zombie": "Killed a zombie (%1 in total).",
  "IGUI_JournalSurvie_Debut": "Arrived in Knox County."
}`},
{chemin:'JournalSurvie/common/media/lua/shared/Translate/FR/IG_UI.json',code:`{
  "IGUI_JournalSurvie_Titre": "Journal de survie",
  "IGUI_JournalSurvie_Ajouter": "Ajouter",
  "IGUI_JournalSurvie_Total": "Entrées : %1",
  "IGUI_JournalSurvie_Entree": "Jour %1, %2 - %3",
  "IGUI_JournalSurvie_Zombie": "Un zombie de moins (%1 au total).",
  "IGUI_JournalSurvie_Debut": "Arrivée dans le comté de Knox."
}`}],
boutons:[{t:'Touche J',lua:'__touche(Keyboard.KEY_J)'}],
essai:`clique sur <b>Touche J</b> : le journal s'ouvre avec l'entrée d'arrivée. Écris une note dans le champ et clique sur <b>Ajouter</b>, puis sur <b>Tuer un zombie</b> : une entrée s'ajoute toute seule. <b>Sauver et recharger</b> garde tout le journal.`,
defis:["Ajoute un bouton « Effacer » qui vide le journal après une seconde confirmation (le bouton change de titre au premier clic).","Ajoute une entrée automatique chaque matin à 8 h avec l'état de faim et de soif.","Permets de choisir une entrée dans la liste (<code>setOnMouseDownFunction</code>) et de la supprimer."]},

{id:'horde-nocturne',t:'Horde nocturne',niv:'Difficile',cat:'Monde',
d:"Chaque nuit à l'heure choisie, une horde apparaît à distance du joueur, attirée par un bruit ; serveur et clients se parlent pour afficher l'alerte.",
apprend:['multijoueur','sandbox','moddata','projet-horde'],
h:`<p>Une version multijoueur et configurable du projet guidé : l'heure, la taille de la horde, la distance et la probabilité sont des options de bac à sable. Le <b>serveur</b> décide (une fois pour tout le monde) et fait apparaître les zombies autour de chaque joueur en ligne ; il envoie ensuite une commande aux <b>clients</b>, qui affichent l'alerte dans leur propre langue.</p>
<p>La date de la dernière horde est gardée dans les ModData globales : si le serveur redémarre la même nuit, la horde ne revient pas. La direction d'arrivée est tirée au hasard parmi huit et envoyée au client, qui l'affiche avec la bonne traduction.</p>
<p>Dans l'atelier, l'heure par défaut est réglée sur 10 h pour que tu voies la horde dès la première exécution.</p>`,
files:[
{chemin:'HordeNocturne/42/mod.info',code:MODINFO('HordeNocturne','Horde nocturne',"Une horde attaque chaque nuit à l'heure choisie.")},
{chemin:'HordeNocturne/common/media/sandbox-options.txt',code:`VERSION = 1,

option HordeNocturne.Heure
{
    type = integer, min = 0, max = 23, default = 10,
    page = HordeNocturne, translation = HordeNocturne_Heure,
}

option HordeNocturne.Taille
{
    type = integer, min = 1, max = 100, default = 6,
    page = HordeNocturne, translation = HordeNocturne_Taille,
}

option HordeNocturne.Distance
{
    type = integer, min = 5, max = 60, default = 7,
    page = HordeNocturne, translation = HordeNocturne_Distance,
}

option HordeNocturne.Chance
{
    type = integer, min = 0, max = 100, default = 100,
    page = HordeNocturne, translation = HordeNocturne_Chance,
}`},
{chemin:'HordeNocturne/common/media/lua/server/HordeNocturne_Serveur.lua',code:`if isClient() then return end

local DIRECTIONS = { {0, -1}, {1, -1}, {1, 0}, {1, 1}, {0, 1}, {-1, 1}, {-1, 0}, {-1, -1} }

local function joueursEnLigne()
  local liste = {}
  if isServer() then
    local l = getOnlinePlayers()
    for i = 0, l:size() - 1 do table.insert(liste, l:get(i)) end
  else
    table.insert(liste, getPlayer())
  end
  return liste
end

local function lancer(joueur, options)
  local d = ZombRand(#DIRECTIONS) + 1
  local dir = DIRECTIONS[d]
  local x = joueur:getX() + dir[1] * options.Distance
  local y = joueur:getY() + dir[2] * options.Distance
  addZombiesInOutfit(x, y, 0, options.Taille, nil, 50)
  addSound(nil, joueur:getX(), joueur:getY(), 0, options.Distance * 2, 100)
  sendServerCommand(joueur, "HordeNocturne", "Alerte", { direction = d, taille = options.Taille })
end

Events.EveryHours.Add(function()
  local options = SandboxVars.HordeNocturne
  local temps = getGameTime()
  if temps:getHour() ~= options.Heure then return end
  local donnees = ModData.getOrCreate("HordeNocturne")
  local jour = temps:getNightsSurvived()
  if donnees.dernierJour == jour then return end
  donnees.dernierJour = jour
  if ZombRand(100) >= options.Chance then return end
  for _, joueur in ipairs(joueursEnLigne()) do
    lancer(joueur, options)
  end
end)`},
{chemin:'HordeNocturne/common/media/lua/client/HordeNocturne_Client.lua',code:`Events.OnServerCommand.Add(function(module, commande, args)
  if module ~= "HordeNocturne" or commande ~= "Alerte" then return end
  local direction = getText("IGUI_HordeNocturne_Dir" .. args.direction)
  local message = getText("IGUI_HordeNocturne_Alerte", args.taille, direction)
  getPlayer():setHaloNote(message, 230, 70, 60, 400)
  print("[HordeNocturne] " .. message)
end)`},
{chemin:'HordeNocturne/common/media/lua/shared/Translate/FR/IG_UI.json',code:`{
  "IGUI_HordeNocturne_Alerte": "Une horde de %1 zombies arrive par %2 !",
  "IGUI_HordeNocturne_Dir1": "le nord",
  "IGUI_HordeNocturne_Dir2": "le nord-est",
  "IGUI_HordeNocturne_Dir3": "l'est",
  "IGUI_HordeNocturne_Dir4": "le sud-est",
  "IGUI_HordeNocturne_Dir5": "le sud",
  "IGUI_HordeNocturne_Dir6": "le sud-ouest",
  "IGUI_HordeNocturne_Dir7": "l'ouest",
  "IGUI_HordeNocturne_Dir8": "le nord-ouest"
}`},
{chemin:'HordeNocturne/common/media/lua/shared/Translate/EN/IG_UI.json',code:`{
  "IGUI_HordeNocturne_Alerte": "A horde of %1 zombies is coming from the %2!",
  "IGUI_HordeNocturne_Dir1": "north",
  "IGUI_HordeNocturne_Dir2": "north-east",
  "IGUI_HordeNocturne_Dir3": "east",
  "IGUI_HordeNocturne_Dir4": "south-east",
  "IGUI_HordeNocturne_Dir5": "south",
  "IGUI_HordeNocturne_Dir6": "south-west",
  "IGUI_HordeNocturne_Dir7": "west",
  "IGUI_HordeNocturne_Dir8": "north-west"
}`},
{chemin:'HordeNocturne/common/media/lua/shared/Translate/FR/Sandbox.json',code:`{
  "Sandbox_HordeNocturne": "Horde nocturne",
  "Sandbox_HordeNocturne_Heure": "Heure de la horde",
  "Sandbox_HordeNocturne_Taille": "Nombre de zombies",
  "Sandbox_HordeNocturne_Distance": "Distance d'apparition (cases)",
  "Sandbox_HordeNocturne_Chance": "Probabilité chaque nuit (%)"
}`}],
essai:`à 10 h, la console montre la commande serveur → client et l'alerte traduite ; de nouveaux zombies apparaissent au bord de la zone et convergent vers le joueur. Clique sur <b>+1 h</b> : aucune nouvelle horde avant le lendemain.`,
defis:["Ajoute une option <code>boolean</code> qui réserve la horde aux nuits de pleine lune (une nuit sur 28 avec <code>getNightsSurvived()</code>).","Envoie l'alerte cinq minutes avant l'arrivée, avec un second message à l'apparition.","Fais varier la tenue des zombies (<code>\"Police\"</code>, <code>\"Doctor\"</code>…) selon la direction."]},

/* ───────────── EXPERT ───────────── */
{id:'systeme-quetes',t:'Système de quêtes',niv:'Expert',cat:'Gameplay',
d:"Un système de quêtes extensible (tuer, porter, survivre), avec définitions dans un module, progression en ModData, récompenses uniques et fenêtre de suivi.",
apprend:['projet-quetes','modules','poo','interface-isui'],
h:`<p>Le système complet, découpé comme un vrai projet : un module de <b>définitions</b> (les quêtes, en données), un module <b>moteur</b> (progression, récompenses, sauvegarde) et une <b>fenêtre</b> de suivi (touche Q). Ajouter une quête, c'est ajouter une ligne aux définitions.</p>
<p>Le moteur associe à chaque type de quête une fonction de <b>mesure</b> : <code>tuer</code> compte les zombies via l'événement, <code>porter</code> regarde l'inventaire, <code>survivre</code> lit l'âge du monde. Une table de fonctions évite une longue cascade de <code>if</code> : c'est le motif du <b>dispatch</b>.</p>
<p>Seuls la progression et les drapeaux « terminée » sont sauvegardés. Les quêtes s'enchaînent avec un champ <code>apres</code> (une quête n'est active que si la précédente est finie), et chaque récompense passe par une seule fonction, qui vérifie le drapeau avant de donner.</p>`,
files:[
{chemin:'QuetesSurvie/42/mod.info',code:MODINFO('QuetesSurvie','Quêtes de survie',"Des objectifs de survie avec récompenses (touche Q).")},
{chemin:'QuetesSurvie/common/media/lua/shared/QuetesSurvie/Definitions.lua',code:`return {
  { id = "premier_sang", type = "tuer", objectif = 1, recompense = { "Base.Bandage" } },
  { id = "chasseur", type = "tuer", objectif = 3, apres = "premier_sang", recompense = { "Base.Bandage", "Base.Pills" } },
  { id = "bricoleur", type = "porter", objet = "Base.Plank", objectif = 2, recompense = { "Base.Nails", "Base.Nails" } },
  { id = "endurant", type = "survivre", objectif = 2, recompense = { "Base.Chocolate" } },
}`},
{chemin:'QuetesSurvie/common/media/lua/shared/QuetesSurvie/Moteur.lua',code:`local DEFINITIONS = require "QuetesSurvie/Definitions"
local Moteur = {}

local function etat(joueur)
  local md = joueur:getModData()
  md.QuetesSurvie = md.QuetesSurvie or { tues = 0, debut = getGameTime():getWorldAgeHours(), quetes = {} }
  return md.QuetesSurvie
end

local MESURES = {
  tuer = function(joueur, q, e) return e.tues end,
  porter = function(joueur, q, e) return joueur:getInventory():getItemCount(q.objet) end,
  survivre = function(joueur, q, e) return math.floor(getGameTime():getWorldAgeHours() - e.debut) end,
}

local function active(e, q)
  local s = e.quetes[q.id]
  if s and s.fini then return false end
  return not q.apres or (e.quetes[q.apres] and e.quetes[q.apres].fini)
end

local function recompenser(joueur, e, q)
  e.quetes[q.id] = e.quetes[q.id] or {}
  if e.quetes[q.id].fini then return end
  e.quetes[q.id].fini = true
  for _, t in ipairs(q.recompense) do joueur:getInventory():AddItem(t) end
  local titre = getText("IGUI_QuetesSurvie_" .. q.id)
  joueur:setHaloNote(getText("IGUI_QuetesSurvie_Finie", titre), 120, 220, 120, 300)
  print("[QuetesSurvie] terminée : " .. titre)
end

function Moteur.verifier(joueur)
  local e = etat(joueur)
  for _, q in ipairs(DEFINITIONS) do
    if active(e, q) and MESURES[q.type](joueur, q, e) >= q.objectif then
      recompenser(joueur, e, q)
    end
  end
end

function Moteur.zombieTue(joueur)
  etat(joueur).tues = etat(joueur).tues + 1
  Moteur.verifier(joueur)
end

function Moteur.lignes(joueur)
  local e, t = etat(joueur), {}
  for _, q in ipairs(DEFINITIONS) do
    local titre = getText("IGUI_QuetesSurvie_" .. q.id)
    if e.quetes[q.id] and e.quetes[q.id].fini then
      table.insert(t, getText("IGUI_QuetesSurvie_LigneFinie", titre))
    elseif active(e, q) then
      local n = math.min(MESURES[q.type](joueur, q, e), q.objectif)
      table.insert(t, getText("IGUI_QuetesSurvie_Ligne", titre, n, q.objectif))
    end
  end
  return t
end

return Moteur`},
{chemin:'QuetesSurvie/common/media/lua/client/QuetesSurvie_Client.lua',code:`local Moteur = require "QuetesSurvie/Moteur"

QuetesSurvie_Fenetre = ISCollapsableWindow:derive("QuetesSurvie_Fenetre")

function QuetesSurvie_Fenetre:new(x, y)
  local o = ISCollapsableWindow.new(self, x, y, 300, 160)
  o.title = getText("IGUI_QuetesSurvie_Titre")
  return o
end

function QuetesSurvie_Fenetre:createChildren()
  ISCollapsableWindow.createChildren(self)
  self.liste = ISScrollingListBox:new(10, 24, 280, 126)
  self:addChild(self.liste)
end

function QuetesSurvie_Fenetre:update()
  self.liste:clear()
  for _, ligne in ipairs(Moteur.lignes(getPlayer())) do
    self.liste:addItem(ligne, nil)
  end
end

local fenetre = nil
Events.OnKeyPressed.Add(function(touche)
  if touche ~= Keyboard.KEY_Q then return end
  if fenetre and fenetre:isVisible() then fenetre:close() return end
  fenetre = QuetesSurvie_Fenetre:new(70, 60)
  fenetre:initialise()
  fenetre:addToUIManager()
end)

Events.OnZombieDead.Add(function(zombie)
  Moteur.zombieTue(getPlayer())
end)

Events.EveryTenMinutes.Add(function()
  Moteur.verifier(getPlayer())
end)`},
{chemin:'QuetesSurvie/common/media/lua/shared/Translate/FR/IG_UI.json',code:`{
  "IGUI_QuetesSurvie_Titre": "Quêtes de survie",
  "IGUI_QuetesSurvie_Ligne": "%1 : %2 / %3",
  "IGUI_QuetesSurvie_LigneFinie": "%1 : terminée",
  "IGUI_QuetesSurvie_Finie": "Quête terminée : %1",
  "IGUI_QuetesSurvie_premier_sang": "Premier sang",
  "IGUI_QuetesSurvie_chasseur": "Chasseur",
  "IGUI_QuetesSurvie_bricoleur": "Bricoleur",
  "IGUI_QuetesSurvie_endurant": "Endurant"
}`},
{chemin:'QuetesSurvie/common/media/lua/shared/Translate/EN/IG_UI.json',code:`{
  "IGUI_QuetesSurvie_Titre": "Survival quests",
  "IGUI_QuetesSurvie_Ligne": "%1: %2 / %3",
  "IGUI_QuetesSurvie_LigneFinie": "%1: done",
  "IGUI_QuetesSurvie_Finie": "Quest complete: %1",
  "IGUI_QuetesSurvie_premier_sang": "First blood",
  "IGUI_QuetesSurvie_chasseur": "Hunter",
  "IGUI_QuetesSurvie_bricoleur": "Handyman",
  "IGUI_QuetesSurvie_endurant": "Enduring"
}`}],
boutons:[{t:'Touche Q',lua:'__touche(Keyboard.KEY_Q)'},{t:'+2 planches',lua:'getPlayer():getInventory():AddItem("Base.Plank") getPlayer():getInventory():AddItem("Base.Plank")'}],
essai:`clique sur <b>Touche Q</b> pour ouvrir le suivi, puis sur <b>Tuer un zombie</b> : « Premier sang » se termine et « Chasseur » apparaît. <b>+2 planches</b> puis <b>+1 h</b> terminent « Bricoleur » ; « Endurant » se termine après 2 heures de jeu. <b>Sauver et recharger</b> : rien n'est redonné.`,
defis:["Ajoute un type de quête <code>visiter</code> (atteindre une case donnée) avec sa fonction de mesure.","Ajoute une récompense d'expérience (<code>xp = {Perks.Woodwork, 50}</code>) gérée dans <code>recompenser</code>.","Déplace la vérification côté serveur et envoie les lignes au client avec <code>sendServerCommand</code>, pour le multijoueur."]},

{id:'reserve-commune',t:'Réserve commune (multijoueur sécurisé)',niv:'Expert',cat:'Multijoueur',
d:"Une réserve de nourriture partagée par tout le camp : dépôts et retraits par commandes client → serveur, entièrement validés, avec limite quotidienne et synchronisation des ModData globales.",
apprend:['multijoueur','moddata','projet-commande','menus-contextuels'],
h:`<p>Le stock du camp est une table des ModData <b>globales</b>, gérée uniquement par le serveur. Les joueurs déposent de la nourriture depuis le clic droit de l'inventaire, et retirent une ration par une option du menu du monde. Chaque demande passe par une commande, que le serveur valide entièrement :</p>
<ul><li>la commande et ses arguments ont le bon type (le type d'objet est un texte de la liste autorisée) ;</li>
<li>pour un dépôt, l'objet est <b>vraiment</b> dans l'inventaire du joueur (le serveur le cherche lui-même) ;</li>
<li>pour un retrait, le stock n'est pas vide et le joueur n'a pas dépassé sa limite du jour, comptée par nom d'utilisateur.</li></ul>
<p>Après chaque changement, le serveur appelle <code>ModData.transmit("ReserveCommune")</code> : en multijoueur, les clients reçoivent la table dans <code>OnReceiveGlobalModData</code> et mettent leur affichage à jour. Le bouton <b>Commande truquée</b> envoie un dépôt d'objet que le tricheur n'a pas, et un retrait d'un type interdit : le serveur refuse les deux sans planter.</p>`,
files:[
{chemin:'ReserveCommune/42/mod.info',code:MODINFO('ReserveCommune','Réserve commune',"Une réserve de nourriture partagée par tout le camp.")},
{chemin:'ReserveCommune/common/media/lua/shared/ReserveCommune_Config.lua',code:`ReserveCommune = ReserveCommune or {}
ReserveCommune.MODULE = "ReserveCommune"
ReserveCommune.AUTORISES = { ["Base.Bread"] = true, ["Base.Apple"] = true, ["Base.Banana"] = true, ["Base.Crisps"] = true, ["Base.Chocolate"] = true }
ReserveCommune.LIMITE_JOUR = 2`},
{chemin:'ReserveCommune/common/media/lua/server/ReserveCommune_Serveur.lua',code:`if isClient() then return end
require "ReserveCommune_Config"

local R = ReserveCommune

local function donnees()
  local d = ModData.getOrCreate(R.MODULE)
  d.stock = d.stock or {}
  d.retraits = d.retraits or {}
  return d
end

local function repondre(joueur, ok, cle, valeur)
  sendServerCommand(joueur, R.MODULE, "Resultat", { ok = ok, cle = cle, valeur = valeur })
end

local function deposer(joueur, args)
  local t = args.type
  if type(t) ~= "string" or not R.AUTORISES[t] then return repondre(joueur, false, "IGUI_ReserveCommune_Interdit") end
  local inv = joueur:getInventory()
  local objet = inv:getItemFromType(t)
  if not objet then return repondre(joueur, false, "IGUI_ReserveCommune_PasObjet") end
  inv:Remove(objet)
  local d = donnees()
  d.stock[t] = (d.stock[t] or 0) + 1
  ModData.transmit(R.MODULE)
  repondre(joueur, true, "IGUI_ReserveCommune_Depose", d.stock[t])
end

local function retirer(joueur, args)
  local t = args.type
  if type(t) ~= "string" or not R.AUTORISES[t] then return repondre(joueur, false, "IGUI_ReserveCommune_Interdit") end
  local d = donnees()
  if (d.stock[t] or 0) <= 0 then return repondre(joueur, false, "IGUI_ReserveCommune_Vide") end
  local jour = getGameTime():getNightsSurvived()
  local nom = joueur:getUsername()
  local r = d.retraits[nom]
  if not r or r.jour ~= jour then r = { jour = jour, n = 0 } d.retraits[nom] = r end
  if r.n >= R.LIMITE_JOUR then return repondre(joueur, false, "IGUI_ReserveCommune_Limite") end
  r.n = r.n + 1
  d.stock[t] = d.stock[t] - 1
  joueur:getInventory():AddItem(t)
  ModData.transmit(R.MODULE)
  repondre(joueur, true, "IGUI_ReserveCommune_Retire", d.stock[t])
end

local ACTIONS = { Deposer = deposer, Retirer = retirer }

Events.OnClientCommand.Add(function(module, commande, joueur, args)
  if module ~= R.MODULE then return end
  local action = ACTIONS[commande]
  if not action or type(args) ~= "table" then return end
  action(joueur, args)
end)`},
{chemin:'ReserveCommune/common/media/lua/client/ReserveCommune_Client.lua',code:`require "ReserveCommune_Config"
local R = ReserveCommune

local function premierObjet(objets)
  local v = objets[1]
  if v and not instanceof(v, "InventoryItem") then v = v.items[1] end
  return v
end

Events.OnFillInventoryObjectContextMenu.Add(function(numJoueur, menu, objets)
  local objet = premierObjet(objets)
  if not objet or not R.AUTORISES[objet:getFullType()] then return end
  menu:addOption(getText("ContextMenu_ReserveCommune_Deposer"), objet, function(o)
    sendClientCommand(getSpecificPlayer(numJoueur), R.MODULE, "Deposer", { type = o:getFullType() })
  end)
end)

Events.OnFillWorldObjectContextMenu.Add(function(numJoueur, menu, objetsMonde, test)
  local stock = (ModData.get(R.MODULE) or {}).stock or {}
  local sous = nil
  for t, n in pairs(stock) do
    if n > 0 then
      if not sous then
        local option = menu:addOption(getText("ContextMenu_ReserveCommune_Retirer"))
        sous = ISContextMenu:getNew(menu)
        menu:addSubMenu(option, sous)
      end
      sous:addOption(getItemNameFromFullType(t) .. " (" .. n .. ")", t, function(typeObjet)
        sendClientCommand(getSpecificPlayer(numJoueur), R.MODULE, "Retirer", { type = typeObjet })
      end)
    end
  end
end)

Events.OnServerCommand.Add(function(module, commande, args)
  if module ~= R.MODULE or commande ~= "Resultat" then return end
  local message = getText(args.cle, args.valeur)
  getPlayer():setHaloNote(message, args.ok and 140 or 230, args.ok and 210 or 90, args.ok and 120 or 80, 250)
  print("[ReserveCommune] " .. message)
end)

Events.OnReceiveGlobalModData.Add(function(cle, donnees)
  if cle == R.MODULE and type(donnees) == "table" then ModData.add(cle, donnees) end
end)`},
{chemin:'ReserveCommune/common/media/lua/shared/Translate/FR/ContextMenu.json',code:`{
  "ContextMenu_ReserveCommune_Deposer": "Déposer dans la réserve commune",
  "ContextMenu_ReserveCommune_Retirer": "Réserve commune"
}`},
{chemin:'ReserveCommune/common/media/lua/shared/Translate/FR/IG_UI.json',code:`{
  "IGUI_ReserveCommune_Depose": "Déposé. Stock : %1",
  "IGUI_ReserveCommune_Retire": "Retiré. Stock restant : %1",
  "IGUI_ReserveCommune_Interdit": "Cet objet n'est pas accepté.",
  "IGUI_ReserveCommune_PasObjet": "Tu n'as pas cet objet.",
  "IGUI_ReserveCommune_Vide": "La réserve est vide.",
  "IGUI_ReserveCommune_Limite": "Limite du jour atteinte."
}`},
{chemin:'ReserveCommune/common/media/lua/shared/Translate/EN/ContextMenu.json',code:`{
  "ContextMenu_ReserveCommune_Deposer": "Put in the shared stash",
  "ContextMenu_ReserveCommune_Retirer": "Shared stash"
}`},
{chemin:'ReserveCommune/common/media/lua/shared/Translate/EN/IG_UI.json',code:`{
  "IGUI_ReserveCommune_Depose": "Stored. Stock: %1",
  "IGUI_ReserveCommune_Retire": "Taken. Stock left: %1",
  "IGUI_ReserveCommune_Interdit": "This item is not accepted.",
  "IGUI_ReserveCommune_PasObjet": "You don't have this item.",
  "IGUI_ReserveCommune_Vide": "The stash is empty.",
  "IGUI_ReserveCommune_Limite": "Daily limit reached."
}`}],
setup:`Events.OnGameStart.Add(function()
  local inv = getPlayer():getInventory()
  inv:AddItem("Base.Bread") inv:AddItem("Base.Bread") inv:AddItem("Base.Banana")
end)`,
boutons:[{t:'Commande truquée',lua:'__commandeDe("Tricheur", "ReserveCommune", "Deposer", { type = "Base.Bread" }) __commandeDe("Tricheur", "ReserveCommune", "Retirer", { type = "Base.Axe" })'}],
essai:`fais un clic droit (ou ⋮) sur un pain et choisis <b>Déposer dans la réserve commune</b> : la console montre la commande, la réponse et le stock. Fais ensuite un clic droit sur une case de la vue : le menu <b>Réserve commune</b> propose de retirer. Au troisième retrait de la journée, le serveur refuse. Essaie <b>Commande truquée</b>.`,
defis:["Ajoute une commande <code>Inventaire</code> qui renvoie au client tout le stock, affiché dans une fenêtre ISUI.","Réserve les retraits aux joueurs qui ont déjà déposé au moins une fois (compteur par nom dans les ModData globales).","Journalise chaque mouvement côté serveur avec <code>writeLog(\"ReserveCommune\", ...)</code> et un horodatage du jeu."]}
];
function assemblerProjet(p){
  const out=[];
  if(p.setup)out.push("-- Mise en place propre à l'atelier (ne fait pas partie du mod) :",p.setup);
  for(const f of p.files)out.push('--!fichier '+f.chemin,f.code);
  return out.join('\n')+'\n';
}
if(typeof module!=='undefined')module.exports={BIBLIO,assemblerProjet,NIVEAUX_PROJET};
