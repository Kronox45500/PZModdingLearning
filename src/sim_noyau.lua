-- PZModdingLearning : simulateur Project Zomboid, partie 1 (noyau)
-- Project Zomboid exécute ses mods avec Kahlua, un interpréteur Lua 5.1 écrit en Java.
-- L'atelier tourne sur Fengari (Lua 5.3) : on retire ici tout ce que Lua 5.1 n'a pas,
-- puis on simule l'API Java exposée à Lua (événements, joueur, inventaire, ModData...).

local _type, _pairs, _ipairs, _next, _select = type, pairs, ipairs, next, select
local _tostring, _tonumber, _error, _pcall = tostring, tonumber, error, pcall
local _setmt, _getmt, _rawget, _rawset = setmetatable, getmetatable, rawget, rawset
local mtype, floor, sfmt = math.type, math.floor, string.format
local unpack53, tinsert, tremove, tconcat, tsort = table.unpack, table.insert, table.remove, table.concat, table.sort
local _load = load

__errs = 0
__now = 0
__stopped = false
local minute = 0
function __clock() return minute end
local function setMinute(m) minute = m __now = m end
__S = { setMinute = setMinute, unpack = unpack53 }   -- partage interne entre les fichiers du simulateur

----------------------------------------------------------------- Lua 5.1 (Kahlua)
local function absent(nom, conseil)
  return function()
    _error(nom .. " n'existe pas en Lua 5.1 (Kahlua)" .. (conseil and (" : " .. conseil) or ""), 2)
  end
end
unpack = unpack53
function loadstring(s, nom)
  if _type(s) ~= "string" then _error("loadstring attend du texte", 2) end
  return _load(s, nom or "=(loadstring)", "t")
end
function load(f, nom)
  if _type(f) == "string" then _error("en Lua 5.1, load attend une fonction : pour du texte, utilise loadstring(code)", 2) end
  local morceaux = {}
  while true do local p = f() if p == nil or p == "" then break end morceaux[#morceaux + 1] = p end
  return _load(tconcat(morceaux), nom or "=(load)", "t")
end
table.getn = function(t) return #t end
table.setn = absent("table.setn")
table.unpack = absent("table.unpack", "utilise unpack(t)")
table.pack = absent("table.pack", "utilise {...} et select('#', ...)")
table.move = absent("table.move", "copie avec une boucle for")
math.type = absent("math.type", "en Lua 5.1 tous les nombres sont des « number » (type(x))")
math.tointeger = absent("math.tointeger", "utilise math.floor(x)")
math.ult = absent("math.ult")
math.maxinteger, math.mininteger = nil, nil
math.pow = function(a, b) return a ^ b end
math.mod = math.fmod
math.ldexp = function(m, e) return m * 2 ^ e end
string.pack, string.unpack, string.packsize = absent("string.pack"), absent("string.unpack"), absent("string.packsize")
string.gfind = string.gmatch
utf8 = nil
io = nil
debug = nil
package = nil
require = nil -- redéfini plus bas, façon Project Zomboid
dofile, loadfile = absent("dofile"), absent("loadfile")
coroutine.isyieldable = nil
os = { time = os.time, date = os.date, clock = os.clock, difftime = os.difftime }
getfenv = function() return _G end
setfenv = function(f) return f end

-- Kahlua n'a qu'un type de nombre (double) : 10 / 2 s'affiche 5, pas 5.0
local _ts = tostring
function tostring(v)
  if mtype(v) == "float" then
    if v ~= v then return "NaN" end
    if v == math.huge then return "Infinity" end
    if v == -math.huge then return "-Infinity" end
    return sfmt("%.14g", v)
  end
  return _ts(v)
end
local function joindre(...)
  local n, t = _select("#", ...), {}
  for i = 1, n do t[i] = tostring((_select(i, ...))) end
  return tconcat(t, " ")
end
local function sortie(k, s) __jsout(k, minute, s) end
__S.sortie = sortie
function print(...) sortie("p", joindre(...)) end
local function info(s) sortie("i", s) end
local function avert(s) sortie("w", s) end
__S.info, __S.avert = info, avert
local dejaDit = {}
local function avertUneFois(cle, s) if not dejaDit[cle] then dejaDit[cle] = true avert(s) end end
__S.avertUneFois = avertUneFois

-- appel protégé d'une fonction du mod : comme Project Zomboid, une erreur est notée dans la console
-- (console.txt) et le jeu continue.
local function appel(f, ...)
  local r = { _pcall(f, ...) }
  if not r[1] then
    __errs = __errs + 1
    sortie("e", tostring(r[2]))
    return nil
  end
  return _select(2, unpack53(r))
end
__S.appel = appel

----------------------------------------------------------------- JSON (échanges avec l'interface)
local ARR = {}
local function arr(t) return _setmt(t or {}, ARR) end
__S.arr = arr
local function jstr(s)
  return '"' .. s:gsub('[%c"\\]', function(c)
    if c == '"' then return '\\"' elseif c == "\\" then return "\\\\" elseif c == "\n" then return "\\n" elseif c == "\t" then return "\\t" elseif c == "\r" then return "" end
    return sfmt("\\u%04x", c:byte())
  end) .. '"'
end
local function json(v, prof)
  prof = prof or 0
  local t = _type(v)
  if t == "string" then return jstr(v) end
  if t == "number" then if v ~= v or v == math.huge or v == -math.huge then return "null" end return sfmt("%.6g", v) end
  if t == "boolean" then return v and "true" or "false" end
  if t ~= "table" or prof > 12 then return "null" end
  if _getmt(v) == ARR or (v[1] ~= nil) then
    local o = {}
    for i = 1, #v do o[i] = json(v[i], prof + 1) end
    return "[" .. tconcat(o, ",") .. "]"
  end
  local o = {}
  for k, x in _pairs(v) do if _type(k) == "string" then o[#o + 1] = jstr(k) .. ":" .. json(x, prof + 1) end end
  return "{" .. tconcat(o, ",") .. "}"
end
__S.json = json

----------------------------------------------------------------- objets « Java »
local nextId = 0
local function nouvelId() nextId = nextId + 1 return nextId end
__S.nouvelId = nouvelId
local CLASSES = {}
local function classe(nom, parent, java)
  local c = { nom = nom, parent = parent, java = java or nom, M = {} }
  if parent then _setmt(c.M, { __index = parent.M }) end
  c.mt = {
    __index = c.M,
    __tostring = function(o) return c.java .. "@" .. sfmt("%x", 0x1a2b00 + (_rawget(o, "_id") or 0)) end,
    __newindex = function(o, k, v)
      _error("on ne peut pas ajouter le champ « " .. tostring(k) .. " » à un objet Java (" .. nom .. ") : range tes données dans objet:getModData()", 2)
    end,
  }
  CLASSES[nom] = c
  return c
end
local function est(o, c)
  local mt = _getmt(o)
  if _type(o) ~= "table" or not mt then return false end
  local cl = _rawget(o, "_cls")
  while cl do if cl == c then return true end cl = cl.parent end
  return false
end
local function def(c, nom, f)
  c.M[nom] = function(self, ...)
    if not est(self, c) then
      _error("« " .. nom .. " » est une méthode : appelle-la avec deux-points, objet:" .. nom .. "(...)", 2)
    end
    return f(self, ...)
  end
end
local function nouveau(c, champs)
  champs._cls = c
  champs._id = champs._id or nouvelId()
  return _setmt(champs, c.mt)
end
__S.classe, __S.def, __S.nouveau, __S.est, __S.CLASSES = classe, def, nouveau, est, CLASSES

function instanceof(o, nom)
  if _type(o) ~= "table" then return false end
  local cl = _rawget(o, "_cls")
  while cl do
    if cl.nom == nom or cl.java:match("[^.]+$") == nom then return true end
    cl = cl.parent
  end
  return false
end

-- java.util.ArrayList : les index commencent à 0 !
local AL = classe("ArrayList", nil, "java.util.ArrayList")
local function liste(t) return nouveau(AL, { _t = t or {} }) end
__S.liste = liste
def(AL, "size", function(l) return #l._t end)
def(AL, "isEmpty", function(l) return #l._t == 0 end)
def(AL, "get", function(l, i)
  if _type(i) ~= "number" or i < 0 or i >= #l._t or i ~= floor(i) then
    _error("IndexOutOfBoundsException : index " .. tostring(i) .. " hors limites (taille " .. #l._t .. "). Une liste Java commence à 0 et finit à size() - 1", 2)
  end
  return l._t[i + 1]
end)
def(AL, "add", function(l, v) l._t[#l._t + 1] = v return true end)
def(AL, "contains", function(l, v) for _, x in _ipairs(l._t) do if x == v then return true end end return false end)
def(AL, "indexOf", function(l, v) for i, x in _ipairs(l._t) do if x == v then return i - 1 end end return -1 end)
def(AL, "remove", function(l, v)
  if _type(v) == "number" and v >= 0 and v < #l._t and v == floor(v) then return tremove(l._t, v + 1) end
  for i, x in _ipairs(l._t) do if x == v then tremove(l._t, i) return true end end
  return false
end)
def(AL, "clear", function(l) l._t = {} end)
AL.mt.__tostring = function(l) local o = {} for i, x in _ipairs(l._t) do o[i] = tostring(x) end return "[" .. tconcat(o, ", ") .. "]" end
AL.mt.__len = function(l) return 0 end
ArrayList = { new = function() return liste() end }

----------------------------------------------------------------- événements
local NOMS_EVENEMENTS = {
  "OnGameBoot", "OnMainMenuEnter", "OnInitWorld", "OnNewGame", "OnLoad", "OnGameStart", "OnGameTimeLoaded",
  "OnCreatePlayer", "OnCreateUI", "OnPlayerUpdate", "OnPlayerMove", "OnPlayerDeath", "OnCharacterDeath",
  "OnTick", "OnTickEvenPaused", "OnRenderTick", "EveryOneMinute", "EveryTenMinutes", "EveryHours", "EveryDays",
  "OnZombieDead", "OnZombieUpdate", "OnHitZombie", "OnWeaponHitCharacter", "OnWeaponSwing", "OnEquipPrimary",
  "OnEquipSecondary", "OnClothingUpdated", "OnContainerUpdate", "OnFillInventoryObjectContextMenu",
  "OnFillWorldObjectContextMenu", "OnClientCommand", "OnServerCommand", "OnInitGlobalModData",
  "OnReceiveGlobalModData", "OnKeyPressed", "OnKeyStartPressed", "OnPreDistributionMerge", "OnDistributionMerge",
  "OnPostDistributionMerge", "OnSave", "OnConnected", "OnDisconnect", "OnServerStarted", "OnInitSeasons",
}
local handlers = {}
Events = {}
local function creerEvenement(nom)
  local l = {}
  handlers[nom] = l
  Events[nom] = {
    Add = function(f, g)
      if f == Events[nom] then
        _error("écris Events." .. nom .. ".Add(maFonction) avec un point, pas deux-points", 2)
      end
      if _type(f) ~= "function" then
        _error("Events." .. nom .. ".Add attend une fonction, reçu " .. _type(f) .. " (n'écris pas Add(maFonction()) avec des parenthèses : tu passerais son résultat)", 2)
      end
      l[#l + 1] = f
    end,
    Remove = function(f) for i = #l, 1, -1 do if l[i] == f then tremove(l, i) end end end,
  }
end
for _, n in _ipairs(NOMS_EVENEMENTS) do creerEvenement(n) end
local function declencher(nom, ...)
  local l = handlers[nom]
  if not l or #l == 0 then return end
  local copie = { unpack53(l) }
  for i = 1, #copie do appel(copie[i], ...) end
end
__S.declencher = declencher
__S.nbEcouteurs = function(nom) return handlers[nom] and #handlers[nom] or 0 end
LuaEventManager = { AddEvent = function(nom) if not Events[nom] then creerEvenement(nom) end end }
function triggerEvent(nom, ...)
  if not Events[nom] then _error("événement inconnu : " .. tostring(nom) .. " (crée-le avec LuaEventManager.AddEvent)", 2) end
  declencher(nom, ...)
end

----------------------------------------------------------------- hasard
function ZombRand(a, b)
  if b == nil then
    if _type(a) ~= "number" or a < 1 then return 0 end
    return math.random(0, floor(a) - 1)
  end
  if b <= a then return floor(a) end
  return math.random(floor(a), floor(b) - 1)
end
function ZombRandFloat(a, b) return a + (b - a) * math.random() end
function ZombRandBetween(a, b) return math.random(floor(a), floor(b)) end
math.randomseed(os.time())

----------------------------------------------------------------- traductions
local TRAD = {}       -- clé -> texte (langue de l'atelier : FR, repli EN)
local NOMS_OBJETS = {} -- "Module.Objet" -> nom affiché (ItemName.json)
__S.TRAD, __S.NOMS_OBJETS = TRAD, NOMS_OBJETS
function getText(cle, ...)
  if _type(cle) ~= "string" then _error("getText attend une clé (texte)", 2) end
  local s = TRAD[cle]
  if not s then return cle end
  local args = { ... }
  return (s:gsub("%%(%d)", function(i) local v = args[_tonumber(i)] return v ~= nil and tostring(v) or "%" .. i end))
end
function getTextOrNull(cle) if TRAD[cle] then return getText(cle) end return nil end
function getItemNameFromFullType(ft) return NOMS_OBJETS[ft] or ft end

----------------------------------------------------------------- objets (scripts)
-- Petit catalogue d'objets du jeu de base (module Base). Les noms sont ceux du jeu (anglais).
local DEFS = {}
__S.DEFS = DEFS
local function base(type, nom, cat, poids, extra)
  local d = { module = "Base", type = type, fullType = "Base." .. type, nom = nom, DisplayCategory = cat, Weight = poids }
  for k, v in _pairs(extra or {}) do d[k] = v end
  d.ItemType = d.ItemType or "base:normal"
  DEFS[d.fullType] = d
  NOMS_OBJETS[d.fullType] = nom
end
base("Apple", "Apple", "Food", 0.2, { ItemType = "base:food", HungerChange = -10, ThirstChange = -5 })
base("Banana", "Banana", "Food", 0.2, { ItemType = "base:food", HungerChange = -15 })
base("Bread", "Bread", "Food", 0.6, { ItemType = "base:food", HungerChange = -40 })
base("Crisps", "Chips", "Food", 0.1, { ItemType = "base:food", HungerChange = -15, ThirstChange = 10 })
base("Chocolate", "Chocolate", "Food", 0.2, { ItemType = "base:food", HungerChange = -10 })
base("Sugar", "Sugar", "Food", 0.5, { ItemType = "base:food", HungerChange = -5 })
base("TinCanEmpty", "Empty Tin Can", "Junk", 0.1)
base("Hammer", "Claw Hammer", "ToolWeapon", 1.0, { ItemType = "base:weapon", Tags = "base:hammer" })
base("Saw", "Saw", "Tool", 1.0, { Tags = "base:saw" })
base("Screwdriver", "Screwdriver", "Tool", 0.3, { ItemType = "base:weapon", Tags = "base:screwdriver" })
base("KitchenKnife", "Kitchen Knife", "ToolWeapon", 0.4, { ItemType = "base:weapon", Tags = "base:sharpknife" })
base("Axe", "Axe", "ToolWeapon", 2.5, { ItemType = "base:weapon" })
base("BaseballBat", "Baseball Bat", "Weapon", 1.5, { ItemType = "base:weapon" })
base("Nails", "Nails", "Material", 0.01)
base("Plank", "Plank", "Material", 2.0)
base("Log", "Log", "Material", 4.0)
base("ScrapMetal", "Scrap Metal", "Material", 0.2)
base("DuctTape", "Duct Tape", "Material", 0.1, { ItemType = "base:drainable" })
base("Twine", "Twine", "Material", 0.1)
base("Rope", "Rope", "Material", 0.5)
base("Sheet", "Sheet", "Material", 1.0)
base("RippedSheets", "Ripped Sheets", "FirstAid", 0.1)
base("Bandage", "Bandage", "FirstAid", 0.1)
base("Pills", "Painkillers", "FirstAid", 0.1, { ItemType = "base:drainable" })
base("Thread", "Thread", "Material", 0.1, { ItemType = "base:drainable" })
base("Needle", "Needle", "Tool", 0.1)
base("Matches", "Matches", "LightSource", 0.1)
base("Battery", "Battery", "Electronics", 0.1, { ItemType = "base:drainable" })
base("Pencil", "Pencil", "Literature", 0.1)
base("Notebook", "Notebook", "Literature", 0.3, { ItemType = "base:literature" })
base("Garbagebag", "Garbage Bag", "Container", 0.2)

local CLASSE_PAR_TYPE = { ["base:food"] = "Food", ["base:weapon"] = "HandWeapon", ["base:drainable"] = "DrainableComboItem",
  ["base:literature"] = "Literature", ["base:clothing"] = "Clothing", ["base:normal"] = "ComboItem" }
local CLASSE_B41 = { Food = "Food", Weapon = "HandWeapon", Drainable = "DrainableComboItem", Literature = "Literature", Clothing = "Clothing", Normal = "ComboItem" }

local function nomObjet(d)
  return NOMS_OBJETS[d.fullType] or d.DisplayName or d.type
end
__S.nomObjet = nomObjet

local function chercherDef(ft)
  if _type(ft) ~= "string" then return nil end
  if DEFS[ft] then return DEFS[ft] end
  if not ft:find("%.") then
    if DEFS["Base." .. ft] then return DEFS["Base." .. ft] end
    for k, d in _pairs(DEFS) do if d.type == ft then return d end end
  end
  return nil
end
__S.chercherDef = chercherDef
local function memeType(item, t)
  if _type(t) ~= "string" then return false end
  local d = item._def
  if t:find("%.") then return d.fullType == t end
  return d.type == t
end

----------------------------------------------------------------- InventoryItem
local II = classe("InventoryItem", nil, "zombie.inventory.InventoryItem")
local SOUS = {
  Food = classe("Food", II, "zombie.inventory.types.Food"),
  HandWeapon = classe("HandWeapon", II, "zombie.inventory.types.HandWeapon"),
  DrainableComboItem = classe("DrainableComboItem", II, "zombie.inventory.types.DrainableComboItem"),
  Literature = classe("Literature", II, "zombie.inventory.types.Literature"),
  Clothing = classe("Clothing", II, "zombie.inventory.types.Clothing"),
  ComboItem = classe("ComboItem", II, "zombie.inventory.types.ComboItem"),
}
local OBJETS = {} -- id -> objet (pour l'interface)
__S.OBJETS = OBJETS
local function creerObjet(ft)
  local d = chercherDef(ft)
  if not d then return nil end
  local cname = CLASSE_PAR_TYPE[d.ItemType] or CLASSE_B41[d.Type or ""] or "ComboItem"
  local it = nouveau(SOUS[cname], { _def = d, _modData = {}, _cond = d.ConditionMax or 10, _cont = false, _nomPerso = false,
    _usages = d.ItemType == "base:drainable" and 1 or false })
  OBJETS[it._id] = it
  return it
end
__S.creerObjet = creerObjet
function instanceItem(ft)
  if _type(ft) ~= "string" then _error("instanceItem attend un type complet, par exemple \"Base.Apple\"", 2) end
  local it = creerObjet(ft)
  if not it then avert("instanceItem : objet inconnu « " .. ft .. " » (vérifie le module et le nom dans media/scripts)") end
  return it
end
InventoryItemFactory = { CreateItem = function(ft)
  avertUneFois("CreateItem", "[B41] InventoryItemFactory.CreateItem : en Build 42, utilise instanceItem(\"Module.Objet\")")
  return instanceItem(ft)
end }

def(II, "getType", function(i) return i._def.type end)
def(II, "getFullType", function(i) return i._def.fullType end)
def(II, "getModule", function(i) return i._def.module end)
def(II, "getName", function(i) return i._nomPerso or nomObjet(i._def) end)
def(II, "getDisplayName", function(i) return i._nomPerso or nomObjet(i._def) end)
def(II, "setName", function(i, n) i._nomPerso = tostring(n) end)
def(II, "getWeight", function(i) return i._def.Weight or 0.1 end)
def(II, "getActualWeight", function(i) return i._def.Weight or 0.1 end)
def(II, "getModData", function(i) return i._modData end)
def(II, "getCondition", function(i) return i._cond end)
def(II, "setCondition", function(i, c) i._cond = math.max(0, math.min(c, i._def.ConditionMax or 10)) end)
def(II, "getConditionMax", function(i) return i._def.ConditionMax or 10 end)
def(II, "isBroken", function(i) return i._cond <= 0 end)
def(II, "getContainer", function(i) return i._cont or nil end)
def(II, "getID", function(i) return i._id end)
def(II, "getCategory", function(i) local c = i._cls.nom return c == "HandWeapon" and "Weapon" or c == "ComboItem" and "Item" or c == "DrainableComboItem" and "Drainable" or c end)
def(II, "getDisplayCategory", function(i) return i._def.DisplayCategory end)
def(II, "getItemType", function(i) return i._def.ItemType end)
def(II, "getTooltip", function(i) return i._def.Tooltip end)
def(II, "hasTag", function(i, tag)
  local t = i._def.Tags or ""
  local nom = tostring(tag):lower():gsub("^.*:", "")
  for x in t:gmatch("[^;]+") do if x:lower():gsub("^.*:", "") == nom then return true end end
  return false
end)
def(II, "IsFood", function(i) return i._cls.nom == "Food" end)
def(II, "IsWeapon", function(i) return i._cls.nom == "HandWeapon" end)
def(II, "getCurrentUsesFloat", function(i) return i._usages or 1 end)
def(II, "Use", function(i) if i._usages then i._usages = math.max(0, i._usages - 0.1) if i._usages <= 0 and i._cont then i._cont:DoRemoveItem(i) end end end)
local F = SOUS.Food
def(F, "getHungerChange", function(i) return (i._def.HungerChange or 0) / 100 end)
def(F, "getHungChange", function(i) return (i._def.HungerChange or 0) / 100 end)
def(F, "getThirstChange", function(i) return (i._def.ThirstChange or 0) / 100 end)
def(F, "getCalories", function(i) return i._def.Calories or 0 end)
def(F, "isRotten", function(i) return false end)
def(F, "isCooked", function(i) return false end)
def(F, "getUnhappyChange", function(i) return i._def.UnhappyChange or 0 end)
def(SOUS.HandWeapon, "getMaxDamage", function(i) return i._def.MaxDamage or 1 end)
def(SOUS.HandWeapon, "getMinDamage", function(i) return i._def.MinDamage or 0.5 end)

----------------------------------------------------------------- ItemContainer
local IC = classe("ItemContainer", nil, "zombie.inventory.ItemContainer")
local CONTENEURS = {}
__S.CONTENEURS = CONTENEURS
local function conteneur(type, parent, capacite)
  local c = nouveau(IC, { _items = {}, _type = type, _parent = parent or false, _cap = capacite or 50 })
  CONTENEURS[c._id] = c
  return c
end
__S.conteneur = conteneur
local function retirer(c, it)
  for k, x in _ipairs(c._items) do if x == it then tremove(c._items, k) _rawset(it, "_cont", false) return true end end
  return false
end
local function ajouter(c, it)
  if it._cont then retirer(it._cont, it) end
  c._items[#c._items + 1] = it
  _rawset(it, "_cont", c)
  return it
end
__S.ajouter, __S.retirer = ajouter, retirer
def(IC, "AddItem", function(c, x)
  if _type(x) == "string" then
    local it = creerObjet(x)
    if not it then avert("AddItem : objet inconnu « " .. x .. " »") return nil end
    return ajouter(c, it)
  end
  if est(x, II) then return ajouter(c, x) end
  _error("AddItem attend un type (\"Base.Apple\") ou un objet InventoryItem", 2)
end)
def(IC, "AddItems", function(c, t, n)
  local l = {}
  for _ = 1, n or 1 do local it = c:AddItem(t) if it then l[#l + 1] = it end end
  return liste(l)
end)
def(IC, "addItem", function(c, x) return c:AddItem(x) end)
def(IC, "contains", function(c, x)
  for _, it in _ipairs(c._items) do if it == x or memeType(it, x) then return true end end
  return false
end)
def(IC, "containsType", function(c, t) return c:contains(t) end)
def(IC, "containsTypeRecurse", function(c, t) return c:contains(t) end)
def(IC, "getItemFromType", function(c, t) for _, it in _ipairs(c._items) do if memeType(it, t) then return it end end return nil end)
def(IC, "getFirstType", function(c, t) return c:getItemFromType(t) end)
def(IC, "getFirstTypeRecurse", function(c, t) return c:getItemFromType(t) end)
def(IC, "FindAndReturn", function(c, t) return c:getItemFromType(t) end)
def(IC, "getItemCount", function(c, t) local n = 0 for _, it in _ipairs(c._items) do if memeType(it, t) then n = n + 1 end end return n end)
def(IC, "getCountType", function(c, t) return c:getItemCount(t) end)
def(IC, "getNumberOfItem", function(c, t) return c:getItemCount(t) end)
def(IC, "getItems", function(c) local t = {} for k, it in _ipairs(c._items) do t[k] = it end return liste(t) end)
def(IC, "getItemsFromType", function(c, ty) local t = {} for _, it in _ipairs(c._items) do if memeType(it, ty) then t[#t + 1] = it end end return liste(t) end)
def(IC, "Remove", function(c, x)
  if _type(x) == "string" then local it = c:getItemFromType(x) if it then retirer(c, it) end return end
  retirer(c, x)
end)
def(IC, "RemoveOneOf", function(c, t) local it = c:getItemFromType(t) if it then retirer(c, it) return true end return false end)
def(IC, "DoRemoveItem", function(c, it) retirer(c, it) end)
def(IC, "removeItemOnServer", function(c, it) end)
def(IC, "addItemOnServer", function(c, it) end)
def(IC, "isEmpty", function(c) return #c._items == 0 end)
def(IC, "getType", function(c) return c._type end)
def(IC, "getParent", function(c) return c._parent or nil end)
def(IC, "getCapacity", function(c) return c._cap end)
def(IC, "getCapacityWeight", function(c) local p = 0 for _, it in _ipairs(c._items) do p = p + (it._def.Weight or 0.1) end return floor(p * 100 + 0.5) / 100 end)
def(IC, "getContentsWeight", function(c) return c:getCapacityWeight() end)
def(IC, "hasRoomFor", function(c, chr, it) return c:getCapacityWeight() + (est(it, II) and (it._def.Weight or 0.1) or 0) <= c._cap end)
def(IC, "getAllEvalRecurse", function(c, f) local t = {} for _, it in _ipairs(c._items) do if f(it) then t[#t + 1] = it end end return liste(t) end)

----------------------------------------------------------------- ModData global
local MODDATA = {}
__S.MODDATA = MODDATA
ModData = {
  getOrCreate = function(cle)
    if _type(cle) ~= "string" then _error("ModData.getOrCreate attend une clé (texte)", 2) end
    MODDATA[cle] = MODDATA[cle] or {}
    return MODDATA[cle]
  end,
  get = function(cle) return MODDATA[cle] end,
  exists = function(cle) return MODDATA[cle] ~= nil end,
  add = function(cle, t) MODDATA[cle] = t end,
  remove = function(cle) MODDATA[cle] = nil end,
  getTableNames = function() local t = {} for k in _pairs(MODDATA) do t[#t + 1] = k end tsort(t) return liste(t) end,
  transmit = function(cle) info("[réseau] ModData.transmit(\"" .. tostring(cle) .. "\") : en solo, rien à envoyer") end,
  request = function(cle) info("[réseau] ModData.request(\"" .. tostring(cle) .. "\") : en solo, les données sont déjà là") end,
}

----------------------------------------------------------------- options de bac à sable
SandboxVars = { Zombies = 4, Distribution = 1, DayLength = 3, StartMonth = 7, StartDay = 9, StartTime = 2,
  WaterShut = 2, ElecShut = 2, LootRespawn = 1, XpMultiplier = 1.0, ZombieLore = { Speed = 2, Strength = 2, Toughness = 2, Transmission = 1 } }
local OPTIONS_SANDBOX = {}
__S.OPTIONS_SANDBOX = OPTIONS_SANDBOX
local SO = classe("SandboxOptions", nil, "zombie.SandboxOptions")
local SOpt = classe("SandboxOption", nil, "zombie.SandboxOptions$SandboxOption")
local function valeurSandbox(nom)
  local t = SandboxVars
  for part in nom:gmatch("[^.]+") do if _type(t) ~= "table" then return nil end t = t[part] end
  return t
end
def(SOpt, "getValue", function(o) return valeurSandbox(o._nom) end)
def(SOpt, "setValue", function(o, v)
  local parts = {} for p in o._nom:gmatch("[^.]+") do parts[#parts + 1] = p end
  local t = SandboxVars for k = 1, #parts - 1 do t[parts[k]] = t[parts[k]] or {} t = t[parts[k]] end
  t[parts[#parts]] = v
end)
def(SOpt, "getName", function(o) return o._nom end)
local SANDBOX = nouveau(SO, {})
def(SO, "getOptionByName", function(s, nom) if valeurSandbox(nom) == nil then return nil end return nouveau(SOpt, { _nom = nom }) end)
def(SO, "getNumOptions", function(s) return #OPTIONS_SANDBOX end)
function getSandboxOptions() return SANDBOX end

----------------------------------------------------------------- distributions (butin)
ProceduralDistributions = { list = {
  FridgeGeneric = { rolls = 4, items = { "Apple", 8, "Banana", 8, "Bread", 6, "Chocolate", 4 }, junk = { rolls = 1, items = {} } },
  KitchenCannedFood = { rolls = 4, items = { "Crisps", 10, "Sugar", 6, "TinCanEmpty", 4 }, junk = { rolls = 1, items = {} } },
  CrateTools = { rolls = 4, items = { "Hammer", 10, "Saw", 8, "Screwdriver", 10, "Nails", 20, "DuctTape", 6 }, junk = { rolls = 1, items = {} } },
  BinGeneric = { rolls = 2, items = { "TinCanEmpty", 20, "Garbagebag", 10, "ScrapMetal", 4 }, junk = { rolls = 1, items = {} } },
  CrateCarpentry = { rolls = 4, items = { "Plank", 20, "Nails", 20, "Log", 6 }, junk = { rolls = 1, items = {} } },
  MedicalClinicDrugs = { rolls = 4, items = { "Pills", 10, "Bandage", 10 }, junk = { rolls = 1, items = {} } },
} }
SuburbsDistributions = { all = { fridge = { procedural = true, procList = { { name = "FridgeGeneric", min = 0, max = 99 } } } } }
Distributions = { SuburbsDistributions }
function ItemPickerJava_Parse() end
ItemPickerJava = { Parse = function() end }

----------------------------------------------------------------- registres (Build 42.13+)
local function registre(nomClasse, java)
  local c = classe(nomClasse, nil, java)
  local tous = {}
  local R = {}
  local function obj(id)
    local o = nouveau(c, { _rid = id })
    return o
  end
  c.mt.__tostring = function(o) return o._rid end
  def(c, "getName", function(o) return o._rid end)
  def(c, "toString", function(o) return o._rid end)
  R.register = function(id)
    if _type(id) ~= "string" or not id:match("^[%w_]+:[%w_]+$") then
      _error(nomClasse .. ".register attend un identifiant « espace:nom » en minuscules, par exemple \"monmod:mon_trait\"", 2)
    end
    if tous[id] then _error(nomClasse .. " « " .. id .. " » est déjà enregistré", 2) end
    tous[id] = obj(id)
    return tous[id]
  end
  R.get = function(id) if _type(id) == "table" and id._rl then id = id._rl end return tous[tostring(id)] end
  R._tous = tous
  R._obj = function(id) tous[id] = tous[id] or obj(id) return tous[id] end
  return R
end
ResourceLocation = { of = function(s) return { _rl = s } end }
CharacterTrait = registre("CharacterTrait", "zombie.characters.traits.CharacterTrait")
CharacterProfession = registre("CharacterProfession", "zombie.characters.professions.CharacterProfession")
ItemTag = registre("ItemTag", "zombie.scripting.objects.ItemTag")
ItemType = registre("ItemType", "zombie.scripting.objects.ItemType")
MoodleType = registre("MoodleType", "zombie.characters.Moodles.MoodleType")
for _, t in _ipairs({ "athletic", "strong", "brave", "cowardly", "insomniac", "lucky", "unlucky", "fastlearner", "outdoorsman", "smoker" }) do
  CharacterTrait[t:upper()] = CharacterTrait._obj("base:" .. t)
end
for _, p in _ipairs({ "unemployed", "carpenter", "chef", "doctor", "firefighter", "lumberjack", "nurse", "policeofficer" }) do
  CharacterProfession[p:upper()] = CharacterProfession._obj("base:" .. p)
end
__S.TRAITS_DEF, __S.METIERS_DEF = {}, {}

-- statistiques (Build 42.13+ : CharacterStat)
local CS = classe("CharacterStat", nil, "zombie.characters.CharacterStat")
CS.mt.__tostring = function(o) return o._nom end
CharacterStat = {}
__S.BORNES = {}
for _, s in _ipairs({ { "HUNGER", 1 }, { "THIRST", 1 }, { "FATIGUE", 1 }, { "ENDURANCE", 1 }, { "STRESS", 1 }, { "PANIC", 100 },
  { "BOREDOM", 100 }, { "UNHAPPINESS", 100 }, { "PAIN", 100 }, { "SICKNESS", 1 }, { "ANGER", 1 }, { "INTOXICATION", 100 } }) do
  CharacterStat[s[1]] = nouveau(CS, { _nom = s[1] })
  __S.BORNES[s[1]] = s[2]
end

-- compétences
local PK = classe("Perk", nil, "zombie.characters.skills.PerkFactory$Perk")
PK.mt.__tostring = function(o) return o._nom end
def(PK, "getName", function(o) return o._nomFr end)
def(PK, "getId", function(o) return o._nom end)
Perks = {}
for _, p in _ipairs({ { "Woodwork", "Menuiserie" }, { "Cooking", "Cuisine" }, { "Farming", "Agriculture" }, { "Doctor", "Premiers soins" },
  { "Electricity", "Électricité" }, { "MetalWelding", "Soudure" }, { "Mechanics", "Mécanique" }, { "Tailoring", "Couture" },
  { "Aiming", "Visée" }, { "Reloading", "Rechargement" }, { "Fishing", "Pêche" }, { "Trapping", "Piégeage" },
  { "PlantScavenging", "Fouille" }, { "Sneak", "Discrétion" }, { "Nimble", "Agilité" }, { "Lightfoot", "Pas léger" },
  { "Sprinting", "Course" }, { "Strength", "Force" }, { "Fitness", "Forme" }, { "Axe", "Hache" }, { "Blunt", "Arme contondante" },
  { "SmallBlade", "Petite lame" }, { "LongBlade", "Lame longue" }, { "Maintenance", "Entretien" }, { "Carving", "Sculpture" } }) do
  Perks[p[1]] = nouveau(PK, { _nom = p[1], _nomFr = p[2] })
end
PerkFactory = { getPerk = function(p) return p end, getPerkFromName = function(n) return Perks[n] end }

-- clavier (codes LWJGL utilisés par Project Zomboid)
Keyboard = { KEY_ESCAPE = 1, KEY_1 = 2, KEY_2 = 3, KEY_3 = 4, KEY_4 = 5, KEY_5 = 6, KEY_6 = 7, KEY_7 = 8, KEY_8 = 9, KEY_9 = 10, KEY_0 = 11,
  KEY_Q = 16, KEY_W = 17, KEY_E = 18, KEY_R = 19, KEY_T = 20, KEY_Y = 21, KEY_U = 22, KEY_I = 23, KEY_O = 24, KEY_P = 25,
  KEY_RETURN = 28, KEY_A = 30, KEY_S = 31, KEY_D = 32, KEY_F = 33, KEY_G = 34, KEY_H = 35, KEY_J = 36, KEY_K = 37, KEY_L = 38,
  KEY_Z = 44, KEY_X = 45, KEY_C = 46, KEY_V = 47, KEY_B = 48, KEY_N = 49, KEY_M = 50, KEY_SPACE = 57,
  KEY_F1 = 59, KEY_F2 = 60, KEY_F3 = 61, KEY_F4 = 62, KEY_F5 = 63, KEY_F6 = 64, KEY_F7 = 65, KEY_F8 = 66, KEY_F9 = 67, KEY_F10 = 68,
  KEY_F11 = 87, KEY_F12 = 88, KEY_UP = 200, KEY_LEFT = 203, KEY_RIGHT = 205, KEY_DOWN = 208 }

----------------------------------------------------------------- require façon Project Zomboid
-- require "Dossier/Fichier" charge un fichier .lua de media/lua/(shared|client|server), sans l'extension.
local FICHIERS = {}      -- chemin court -> { src, nom }
local CHARGES = {}       -- chemin court -> valeur renvoyée
local VANILLE = { ["TimedActions/ISBaseTimedAction"] = true, ["TimedActions/ISTimedActionQueue"] = true, ["ISUI/ISPanel"] = true,
  ["ISUI/ISButton"] = true, ["ISUI/ISCollapsableWindow"] = true, ["ISUI/ISLabel"] = true, ["ISUI/ISContextMenu"] = true,
  ["ISUI/ISUIElement"] = true, ["ISUI/ISScrollingListBox"] = true, ["ISUI/ISTextEntryBox"] = true, ["ISBaseObject"] = true,
  ["Items/ProceduralDistributions"] = true, ["Items/SuburbsDistributions"] = true, ["Items/Distributions"] = true,
  ["luautils"] = true, ["ISUI/ISToolTip"] = true, ["TimedActions/ISInventoryTransferAction"] = true }
__S.FICHIERS, __S.CHARGES = FICHIERS, CHARGES
function require(nom)
  if _type(nom) ~= "string" then _error("require attend un chemin (texte), par exemple require \"MonMod/Outils\"", 2) end
  local cle = nom:gsub("%.lua$", ""):gsub("\\", "/")
  if CHARGES[cle] ~= nil then return CHARGES[cle] end
  if VANILLE[cle] then return true end
  local f = FICHIERS[cle]
  if not f then
    _error("require : fichier introuvable « " .. nom .. " » (chemin relatif à media/lua/shared, client ou server, sans .lua)", 2)
  end
  if f.enCours then _error("require circulaire sur « " .. nom .. " »", 2) end
  f.enCours = true
  local fn, err = _load(f.src, "=" .. f.nom, "t")
  if not fn then f.enCours = false _error(err, 0) end
  local r = fn()
  f.enCours = false
  CHARGES[cle] = r == nil and true or r
  return CHARGES[cle]
end

function verifier(c, msg) if not c then _error(msg, 0) end end
