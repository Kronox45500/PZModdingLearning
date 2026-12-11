-- PZModdingLearning : simulateur Project Zomboid, partie 2 (monde, joueur, zombies, temps, actions)
local S = __S
local _type, _pairs, _ipairs, _error, _tostring = type, pairs, ipairs, error, tostring
local _rawset, _rawget, _setmt = rawset, rawget, setmetatable
local floor, tinsert, tremove, tconcat, unpack53, sfmt = math.floor, table.insert, table.remove, table.concat, __S.unpack, string.format
local classe, def, nouveau, est, liste, arr = S.classe, S.def, S.nouveau, S.est, S.liste, S.arr
local info, avert, appel, declencher = S.info, S.avert, S.appel, S.declencher

local X0, Y0, TAILLE = 10600, 9600, 16
S.X0, S.Y0, S.TAILLE = X0, Y0, TAILLE
local DEBUT = 9 * 60 -- la partie commence le 9 juillet 1993 à 09:00
local ACTION_PAR_MINUTE = 50 -- unités de temps d'action (maxTime) écoulées par minute de jeu dans l'atelier

----------------------------------------------------------------- classes du monde
local IsoObject = classe("IsoObject", nil, "zombie.iso.IsoObject")
local IsoMoving = classe("IsoMovingObject", IsoObject, "zombie.iso.IsoMovingObject")
local IsoGameCharacter = classe("IsoGameCharacter", IsoMoving, "zombie.characters.IsoGameCharacter")
local IsoPlayer = classe("IsoPlayer", IsoGameCharacter, "zombie.characters.IsoPlayer")
local IsoZombie = classe("IsoZombie", IsoGameCharacter, "zombie.characters.IsoZombie")
local IsoWIO = classe("IsoWorldInventoryObject", IsoObject, "zombie.iso.objects.IsoWorldInventoryObject")
local IsoGridSquare = classe("IsoGridSquare", nil, "zombie.iso.IsoGridSquare")
local IsoCell = classe("IsoCell", nil, "zombie.iso.IsoCell")
local IsoSprite = classe("IsoSprite", nil, "zombie.iso.sprite.IsoSprite")
local Stats = classe("Stats", nil, "zombie.characters.Stats")
local BodyDamage = classe("BodyDamage", nil, "zombie.characters.BodyDamage.BodyDamage")
local XP = classe("XP", nil, "zombie.characters.IsoGameCharacter$XP")
local Traits = classe("CharacterTraits", nil, "zombie.characters.traits.CharacterTraits")
local Desc = classe("SurvivorDesc", nil, "zombie.characters.SurvivorDesc")
local GameTime = classe("GameTime", nil, "zombie.GameTime")
local Core = classe("Core", nil, "zombie.core.Core")
local ScriptManager = classe("ScriptManager", nil, "zombie.scripting.ScriptManager")
local ScriptItem = classe("Item", nil, "zombie.scripting.objects.Item")
local IsoWorld = classe("IsoWorld", nil, "zombie.iso.IsoWorld")

local M = { cases = {}, objets = {}, zombies = {}, joueur = false, joueurs = {}, cell = false, bulles = {} }
S.M = M

local function caseIdx(x, y) return (y - Y0) * TAILLE + (x - X0) end
local function getCase(x, y, z)
  if (z or 0) ~= 0 then return nil end
  x, y = floor(x), floor(y)
  if x < X0 or y < Y0 or x >= X0 + TAILLE or y >= Y0 + TAILLE then return nil end
  return M.cases[caseIdx(x, y)]
end
S.getCase = getCase
local function borner(x, y)
  return math.max(X0, math.min(X0 + TAILLE - 1, floor(x))), math.max(Y0, math.min(Y0 + TAILLE - 1, floor(y)))
end

----------------------------------------------------------------- cases
def(IsoGridSquare, "getX", function(s) return s._x end)
def(IsoGridSquare, "getY", function(s) return s._y end)
def(IsoGridSquare, "getZ", function(s) return 0 end)
def(IsoGridSquare, "getModData", function(s) return s._modData end)
def(IsoGridSquare, "transmitModdata", function(s) end)
def(IsoGridSquare, "isOutside", function(s) return not s._dedans end)
def(IsoGridSquare, "getObjects", function(s) local t = {} for k, o in _ipairs(s._objets) do t[k] = o end return liste(t) end)
def(IsoGridSquare, "getWorldObjects", function(s) local t = {} for k, o in _ipairs(s._monde) do t[k] = o end return liste(t) end)
def(IsoGridSquare, "getMovingObjects", function(s)
  local t = {}
  for _, z in _ipairs(M.zombies) do if not z._mort and z._x == s._x and z._y == s._y then t[#t + 1] = z end end
  for _, p in _ipairs(M.joueurs) do if floor(p._x) == s._x and floor(p._y) == s._y then t[#t + 1] = p end end
  return liste(t)
end)
def(IsoGridSquare, "getFloor", function(s) return s._objets[1] end)
def(IsoGridSquare, "getCell", function(s) return M.cell end)
def(IsoGridSquare, "AddWorldInventoryItem", function(s, x, ox, oy, oz)
  local it = x
  if _type(x) == "string" then it = S.creerObjet(x) if not it then avert("AddWorldInventoryItem : objet inconnu « " .. x .. " »") return nil end end
  if it._cont then S.retirer(it._cont, it) end
  local w = nouveau(IsoWIO, { _sq = s, _item = it, _modData = {}, _sprite = false })
  s._monde[#s._monde + 1] = w
  return it
end)
def(IsoGridSquare, "getContainerItem", function(s, t)
  for _, o in _ipairs(s._objets) do if o._cont and o._cont._type == t then return o._cont end end
  return nil
end)

local SOLS = { herbe = "blends_natural_01_16", route = "blends_street_01_48", parquet = "floors_interior_tilesandwood_01_42", carrelage = "floors_interior_tilesandwood_01_0" }
local function creerCase(x, y)
  local s = nouveau(IsoGridSquare, { _x = x, _y = y, _sol = "herbe", _objets = {}, _monde = {}, _modData = {}, _dedans = false, _mur = false })
  M.cases[caseIdx(x, y)] = s
  return s
end
local function poserSols()
  for _, s in _pairs(M.cases) do
    local f = nouveau(IsoObject, { _sq = s, _nomObjet = "Floor", _sprite = nouveau(IsoSprite, { _nom = SOLS[s._sol] }), _modData = {}, _cont = false, _proc = false, _nomAffiche = "Sol" })
    tinsert(s._objets, 1, f)
  end
end

----------------------------------------------------------------- objets posés dans le monde
def(IsoSprite, "getName", function(s) return s._nom end)
def(IsoObject, "getSquare", function(o) return o._sq or nil end)
def(IsoObject, "getX", function(o) return o._sq._x end)
def(IsoObject, "getY", function(o) return o._sq._y end)
def(IsoObject, "getZ", function(o) return 0 end)
def(IsoObject, "getModData", function(o) return o._modData end)
def(IsoObject, "transmitModData", function(o) end)
def(IsoObject, "getContainer", function(o) return o._cont or nil end)
def(IsoObject, "getSprite", function(o) return o._sprite or nil end)
def(IsoObject, "getSpriteName", function(o) return o._sprite and o._sprite._nom or nil end)
def(IsoObject, "getObjectName", function(o) return o._nomObjet or "IsoObject" end)
def(IsoObject, "getName", function(o) return o._nomObjet or "" end)
def(IsoObject, "getTextureName", function(o) return o._sprite and o._sprite._nom or nil end)
def(IsoWIO, "getItem", function(o) return o._item end)
def(IsoWIO, "getObjectName", function(o) return "WorldInventoryItem" end)
def(IsoWIO, "removeFromWorld", function(o) local s = o._sq for k, w in _ipairs(s._monde) do if w == o then tremove(s._monde, k) end end end)

local function poserObjet(x, y, nom, sprite, typeCont, liste, nomAffiche)
  local s = getCase(x, y)
  local o = nouveau(IsoObject, { _sq = s, _nomObjet = nom, _sprite = nouveau(IsoSprite, { _nom = sprite }), _modData = {}, _cont = false,
    _proc = liste or false, _nomAffiche = nomAffiche or nom })
  if typeCont then _rawset(o, "_cont", S.conteneur(typeCont, o, 50)) end
  s._objets[#s._objets + 1] = o
  M.objets[#M.objets + 1] = o
  return o
end

----------------------------------------------------------------- personnages
local function stats0()
  return nouveau(Stats, { _v = { HUNGER = 0.05, THIRST = 0.05, FATIGUE = 0.1, ENDURANCE = 1, STRESS = 0, PANIC = 0, BOREDOM = 0,
    UNHAPPINESS = 0, PAIN = 0, SICKNESS = 0, ANGER = 0, INTOXICATION = 0 }, _visibles = 0 })
end
local function borne(nom, v) local b = S.BORNES[nom] or 1 if v ~= v then v = 0 end return math.max(0, math.min(b, v)) end
local function nomStat(s)
  if _type(s) ~= "table" or not s._nom then _error("attendu une statistique, par exemple CharacterStat.HUNGER", 3) end
  return s._nom
end
def(Stats, "get", function(st, s) return st._v[nomStat(s)] end)
def(Stats, "set", function(st, s, v) local n = nomStat(s) st._v[n] = borne(n, v) return true end)
def(Stats, "add", function(st, s, v) local n = nomStat(s) st._v[n] = borne(n, st._v[n] + v) return true end)
def(Stats, "remove", function(st, s, v) local n = nomStat(s) st._v[n] = borne(n, st._v[n] - v) return true end)
def(Stats, "reset", function(st, s) local n = nomStat(s) st._v[n] = n == "ENDURANCE" and 1 or 0 return true end)
def(Stats, "isAtMinimum", function(st, s) return st._v[nomStat(s)] <= 0 end)
def(Stats, "isAtMaximum", function(st, s) local n = nomStat(s) return st._v[n] >= (S.BORNES[n] or 1) end)
def(Stats, "getNumVisibleZombies", function(st) return st._visibles or 0 end)
-- anciennes méthodes (Build 41) : encore pratiques à connaître
for _, p in _ipairs({ { "Hunger", "HUNGER" }, { "Thirst", "THIRST" }, { "Fatigue", "FATIGUE" }, { "Panic", "PANIC" }, { "Stress", "STRESS" },
  { "Boredom", "BOREDOM" }, { "Endurance", "ENDURANCE" }, { "Pain", "PAIN" } }) do
  def(Stats, "get" .. p[1], function(st)
    S.avertUneFois("get" .. p[1], "[B41] getStats():get" .. p[1] .. "() : en Build 42, écris getStats():get(CharacterStat." .. p[2] .. ")")
    return st._v[p[2]]
  end)
  def(Stats, "set" .. p[1], function(st, v)
    S.avertUneFois("set" .. p[1], "[B41] getStats():set" .. p[1] .. "(v) : en Build 42, écris getStats():set(CharacterStat." .. p[2] .. ", v)")
    st._v[p[2]] = borne(p[2], v)
  end)
end

def(BodyDamage, "getHealth", function(b) return b._sante end)
def(BodyDamage, "getOverallBodyHealth", function(b) return b._sante end)
def(BodyDamage, "AddGeneralHealth", function(b, n) b._sante = math.min(100, b._sante + n) end)
def(BodyDamage, "ReduceGeneralHealth", function(b, n) b._sante = math.max(0, b._sante - n) if b._sante <= 0 and b._chr and b._chr._cls.nom == "IsoPlayer" then S.mourir(b._chr) end end)
def(BodyDamage, "RestoreToFullHealth", function(b) b._sante = 100 b._infecte = false b._saigne = 0 end)
def(BodyDamage, "isInfected", function(b) return b._infecte end)
def(BodyDamage, "setInfected", function(b, v) b._infecte = not not v end)
def(BodyDamage, "IsInfected", function(b) return b._infecte end)
def(BodyDamage, "getInfectionLevel", function(b) return b._infecte and 10 or 0 end)
def(BodyDamage, "getNumPartsBleeding", function(b) return b._saigne end)

local SEUILS = { 75, 150, 300, 750, 1500, 3000, 4500, 6000, 7500, 9000 }
def(XP, "AddXP", function(x, perk, n)
  if _type(perk) ~= "table" or not perk._nom then _error("AddXP attend une compétence, par exemple Perks.Cooking", 2) end
  local k = perk._nom
  x._pts[k] = (x._pts[k] or 0) + (n or 0)
  local niv = 0
  for i, s in _ipairs(SEUILS) do if x._pts[k] >= s then niv = i end end
  local chr = x._chr
  if niv > (chr._niv[k] or 0) then chr._niv[k] = niv info(chr._nom .. " passe au niveau " .. niv .. " en " .. perk._nomFr) end
end)
def(XP, "getXP", function(x, perk) return x._pts[perk._nom] or 0 end)

def(Traits, "add", function(t, tr) if _type(tr) ~= "table" or not tr._rid then _error("add attend un CharacterTrait", 2) end t._set[tr._rid] = true end)
def(Traits, "remove", function(t, tr) t._set[tr._rid] = nil end)
def(Traits, "get", function(t, tr) return t._set[tr._rid] == true end)
def(Traits, "getKnownTraits", function(t) local l = {} for k in _pairs(t._set) do l[#l + 1] = CharacterTrait._obj(k) end return liste(l) end)
def(Traits, "isSet", function(t, tr) return t._set[tr._rid] == true end)

def(Desc, "getForename", function(d) return d._prenom end)
def(Desc, "getSurname", function(d) return d._nomFamille end)
def(Desc, "getCharacterProfession", function(d) return d._metier and CharacterProfession._obj(d._metier) or nil end)
def(Desc, "getProfession", function(d)
  S.avertUneFois("getProfession", "[B41] getDescriptor():getProfession() : en Build 42, utilise getDescriptor():getCharacterProfession()")
  return d._metier and d._metier:gsub("^.*:", "") or "unemployed"
end)

-- méthodes communes aux personnages (joueur et zombies)
def(IsoMoving, "getX", function(c) return c._x + 0.5 end)
def(IsoMoving, "getY", function(c) return c._y + 0.5 end)
def(IsoMoving, "getZ", function(c) return 0 end)
def(IsoMoving, "setX", function(c, x) c._x = borner(x, c._y) end)
def(IsoMoving, "setY", function(c, y) local _, yy = borner(c._x, y) c._y = yy end)
def(IsoMoving, "getSquare", function(c) return getCase(c._x, c._y) end)
def(IsoMoving, "getCurrentSquare", function(c) return getCase(c._x, c._y) end)
def(IsoMoving, "getModData", function(c) return c._modData end)
def(IsoMoving, "DistTo", function(c, o) local dx, dy = c:getX() - o:getX(), c:getY() - o:getY() return math.sqrt(dx * dx + dy * dy) end)
def(IsoMoving, "getCell", function(c) return M.cell end)
def(IsoGameCharacter, "getInventory", function(c) return c._inv end)
def(IsoGameCharacter, "getStats", function(c) return c._stats end)
def(IsoGameCharacter, "getBodyDamage", function(c) return c._body end)
def(IsoGameCharacter, "getHealth", function(c) return c._body._sante / 100 end)
def(IsoGameCharacter, "setHealth", function(c, v) c._body._sante = math.max(0, math.min(100, v * 100)) end)
def(IsoGameCharacter, "isDead", function(c) return c._mort end)
def(IsoGameCharacter, "isAlive", function(c) return not c._mort end)
def(IsoGameCharacter, "Say", function(c, txt)
  txt = tostring(txt)
  M.bulles[#M.bulles + 1] = { qui = c._id, txt = txt, fin = __clock() + 3, halo = false }
  S.sortie("s", c._nom .. " : « " .. txt .. " »")
end)
def(IsoGameCharacter, "setHaloNote", function(c, txt, r, g, b, duree)
  txt = tostring(txt)
  local col = r and sfmt("%d,%d,%d", floor(r), floor(g or 255), floor(b or 255)) or "255,255,255"
  M.bulles[#M.bulles + 1] = { qui = c._id, txt = txt, fin = __clock() + 2, halo = col }
  S.sortie("s", "(halo) " .. txt)
end)
def(IsoGameCharacter, "addLineChatElement", function(c, txt) c:Say(txt) end)
def(IsoGameCharacter, "getPrimaryHandItem", function(c) return c._main or nil end)
def(IsoGameCharacter, "setPrimaryHandItem", function(c, it) c._main = it or false end)
def(IsoGameCharacter, "getSecondaryHandItem", function(c) return c._main2 or nil end)
def(IsoGameCharacter, "setSecondaryHandItem", function(c, it) c._main2 = it or false end)
def(IsoGameCharacter, "getXp", function(c) return c._xp end)
def(IsoGameCharacter, "getPerkLevel", function(c, perk)
  if _type(perk) ~= "table" or not perk._nom then _error("getPerkLevel attend une compétence, par exemple Perks.Woodwork", 2) end
  return c._niv[perk._nom] or 0
end)
def(IsoGameCharacter, "LevelPerk", function(c, perk) c._niv[perk._nom] = (c._niv[perk._nom] or 0) + 1 end)
def(IsoGameCharacter, "hasTrait", function(c, tr)
  if _type(tr) == "string" then _error("en Build 42, hasTrait attend un CharacterTrait (par exemple CharacterTrait.ATHLETIC), pas un texte", 2) end
  if _type(tr) ~= "table" or not tr._rid then _error("hasTrait : trait inconnu (nil) : vérifie son nom ou media/registries.lua", 2) end
  return c._traits._set[tr._rid] == true
end)
def(IsoGameCharacter, "HasTrait", function(c, nom)
  S.avertUneFois("HasTrait", "[B41] HasTrait(\"Nom\") : en Build 42, écris hasTrait(CharacterTrait.NOM)")
  for k in _pairs(c._traits._set) do if k:gsub("^.*:", ""):lower() == tostring(nom):lower() then return true end end
  return false
end)
def(IsoGameCharacter, "getCharacterTraits", function(c) return c._traits end)
def(IsoGameCharacter, "getDescriptor", function(c) return c._desc end)
def(IsoGameCharacter, "getFullName", function(c) return c._desc._prenom .. " " .. c._desc._nomFamille end)
def(IsoGameCharacter, "playSound", function(c, son) S.sortie("i", "♪ son : " .. tostring(son)) return 0 end)
def(IsoGameCharacter, "getEmitter", function(c) return { playSound = function() return 0 end, stopAll = function() end } end)
def(IsoGameCharacter, "setMetabolicTarget", function(c) end)
def(IsoGameCharacter, "faceThisObject", function(c) end)
def(IsoGameCharacter, "faceLocation", function(c) end)
def(IsoGameCharacter, "shouldBeTurning", function(c) return false end)
def(IsoGameCharacter, "isAsleep", function(c) return false end)
def(IsoGameCharacter, "getVehicle", function(c) return nil end)
def(IsoGameCharacter, "isOutside", function(c) local s = getCase(c._x, c._y) return s and not s._dedans end)
def(IsoGameCharacter, "getZombieKills", function(c) return c._kills end)
def(IsoGameCharacter, "setZombieKills", function(c, n) c._kills = n end)
def(IsoGameCharacter, "getHoursSurvived", function(c) return __clock() / 60 end)
def(IsoGameCharacter, "getNutrition", function(c) return { getCalories = function() return 800 end, getWeight = function() return 80 end } end)
def(IsoGameCharacter, "getMoodles", function(c) return nil end)
def(IsoGameCharacter, "getOnlineID", function(c) return c._numero end)
def(IsoGameCharacter, "Kill", function(c, tueur)
  if c._cls.nom == "IsoZombie" then S.tuerZombie(c, tueur) else S.mourir(c) end
end)
def(IsoPlayer, "getUsername", function(p) return p._nom end)
def(IsoPlayer, "getDisplayName", function(p) return p._nom end)
def(IsoPlayer, "getPlayerNum", function(p) return p._numero end)
def(IsoPlayer, "isLocalPlayer", function(p) return true end)
def(IsoPlayer, "isAccessLevel", function(p, n) return false end)
def(IsoPlayer, "getAccessLevel", function(p) return "None" end)
def(IsoPlayer, "getRole", function(p) return nil end)
def(IsoZombie, "getOutfitName", function(z) return z._tenue end)
def(IsoZombie, "isOnFloor", function(z) return z._mort end)
def(IsoZombie, "getTarget", function(z) return z._cible and M.joueur or nil end)
def(IsoZombie, "setTarget", function(z) end)
def(IsoZombie, "isUseless", function(z) return false end)

local function creerPersonnage(cls, nom, x, y, extra)
  local c = { _x = x, _y = y, _nom = nom, _modData = {}, _mort = false, _inv = false, _stats = stats0(), _body = false,
    _main = false, _main2 = false, _niv = {}, _xp = false, _traits = false, _desc = false, _kills = 0, _numero = 0, _cible = false, _tenue = false }
  for k, v in _pairs(extra or {}) do c[k] = v end
  c = nouveau(cls, c)
  _rawset(c, "_inv", S.conteneur("none", c, 30))
  _rawset(c, "_body", nouveau(BodyDamage, { _sante = 100, _infecte = false, _saigne = 0, _chr = c }))
  _rawset(c, "_xp", nouveau(XP, { _pts = {}, _chr = c }))
  _rawset(c, "_traits", nouveau(Traits, { _set = {} }))
  _rawset(c, "_desc", nouveau(Desc, { _prenom = "Kate", _nomFamille = "Baker", _metier = false }))
  return c
end

----------------------------------------------------------------- zombies
local function creerZombie(x, y, tenue)
  x, y = borner(x, y)
  local z = creerPersonnage(IsoZombie, "Zombie", x, y, { _tenue = tenue or "Generic01" })
  M.zombies[#M.zombies + 1] = z
  return z
end
S.creerZombie = creerZombie
function S.tuerZombie(z, tueur)
  if z._mort then return end
  z._mort = true
  z._body._sante = 0
  local j = M.joueur
  if j then j._kills = j._kills + 1 end
  info("Un zombie meurt en " .. (z._x) .. ", " .. (z._y))
  declencher("OnZombieDead", z)
end
function S.mourir(p)
  if p._mort then return end
  p._mort = true
  info(p._nom .. " est mort.")
  declencher("OnPlayerDeath", p)
  declencher("OnCharacterDeath", p)
end
local function distance(a, b) return math.max(math.abs(a._x - b._x), math.abs(a._y - b._y)) end
function addZombiesInOutfit(x, y, z, nb, tenue, femmes)
  local l = {}
  local cx, cy = borner(x, y)
  if cx ~= floor(x) or cy ~= floor(y) then info("addZombiesInOutfit : position hors de la zone affichée, zombies placés au bord") end
  for i = 1, nb or 1 do
    local ox, oy = ZombRand(-1, 2), ZombRand(-1, 2)
    l[#l + 1] = creerZombie(cx + ox, cy + oy, tenue)
  end
  return liste(l)
end
function createZombie(x, y, z) return creerZombie(x, y) end
function addSound(source, x, y, z, rayon, volume)
  local n = 0
  for _, zb in _ipairs(M.zombies) do
    if not zb._mort and math.max(math.abs(zb._x - x), math.abs(zb._y - y)) <= (rayon or 10) then
      zb._cible = { floor(x), floor(y), __clock() + 30 } n = n + 1
    end
  end
  info("Bruit en " .. floor(x) .. ", " .. floor(y) .. " (rayon " .. tostring(rayon) .. ") : " .. n .. " zombie(s) attiré(s)")
end
function getWorldSoundManager() return { addSound = function(_, src, x, y, z, r, v) addSound(src, x, y, z, r, v) end } end

----------------------------------------------------------------- monde et accès globaux
def(IsoCell, "getGridSquare", function(c, x, y, z) return getCase(x, y, z) end)
def(IsoCell, "getOrCreateGridSquare", function(c, x, y, z) return getCase(x, y, z) end)
def(IsoCell, "getZombieList", function(c) local t = {} for _, z in _ipairs(M.zombies) do if not z._mort then t[#t + 1] = z end end return liste(t) end)
def(IsoCell, "getObjectList", function(c) local t = {} for _, z in _ipairs(M.zombies) do if not z._mort then t[#t + 1] = z end end for _, p in _ipairs(M.joueurs) do t[#t + 1] = p end return liste(t) end)
function getCell() return M.cell or nil end
function getSquare(x, y, z) return getCase(x, y, z) end
def(IsoWorld, "getCell", function(w) return M.cell end)
def(IsoWorld, "getGameMode", function(w) return "Sandbox" end)
def(IsoWorld, "getWorld", function(w) return "Muldraugh, KY" end)
local MONDE = nouveau(IsoWorld, {})
function getWorld() return MONDE end
function getPlayer() return M.joueur or nil end
function getSpecificPlayer(n) return M.joueurs[(n or 0) + 1] end
function getNumActivePlayers() return #M.joueurs end
function getOnlinePlayers() local t = {} for k, p in _ipairs(M.joueurs) do t[k] = p end return liste(t) end
function getPlayerByOnlineID(id) for _, p in _ipairs(M.joueurs) do if p._numero == id then return p end end return nil end
_G.IsoPlayer = { getInstance = function() return M.joueur or nil end }
function isClient() return false end
function isServer() return false end
function isMultiplayer() return false end
function getDebug() return true end
function isDebugEnabled() return true end
function getTimestamp() return 1000000 + __clock() * 60 end
function getTimestampMs() return (1000000 + __clock() * 60) * 1000 end

def(GameTime, "getHour", function(g) return floor(((DEBUT + __clock()) % 1440) / 60) end)
def(GameTime, "getMinutes", function(g) return floor((DEBUT + __clock()) % 60) end)
def(GameTime, "getTimeOfDay", function(g) return ((DEBUT + __clock()) % 1440) / 60 end)
def(GameTime, "getDay", function(g) return 8 + floor((DEBUT + __clock()) / 1440) end)
def(GameTime, "getDayPlusOne", function(g) return 9 + floor((DEBUT + __clock()) / 1440) end)
def(GameTime, "getMonth", function(g) return 6 end)
def(GameTime, "getYear", function(g) return 1993 end)
def(GameTime, "getWorldAgeHours", function(g) return 9 + __clock() / 60 end)
def(GameTime, "getNightsSurvived", function(g) return floor((DEBUT + __clock()) / 1440) end)
def(GameTime, "getDaysSurvived", function(g) return __clock() / 1440 end)
def(GameTime, "getMinutesPerDay", function(g) return 60 end)
def(GameTime, "getModData", function(g) return S.MODDATA.__gametime or {} end)
local GT = nouveau(GameTime, {})
function getGameTime() return GT end
_G.GameTime = { getInstance = function() return GT end }

def(Core, "getScreenWidth", function() return 1280 end)
def(Core, "getScreenHeight", function() return 720 end)
def(Core, "getDebug", function() return true end)
def(Core, "getGameVersion", function() return "42.22.2" end)
def(Core, "getOptionLanguageName", function() return "FR" end)
local CORE = nouveau(Core, {})
function getCore() return CORE end
_G.Core = { getInstance = function() return CORE end }
function getSoundManager() return { playUISound = function(_, s) S.sortie("i", "♪ son : " .. tostring(s)) end } end

def(ScriptItem, "getDisplayName", function(i) return S.nomObjet(i._def) end)
def(ScriptItem, "getFullName", function(i) return i._def.fullType end)
def(ScriptItem, "getName", function(i) return i._def.type end)
def(ScriptItem, "getModuleName", function(i) return i._def.module end)
def(ScriptItem, "getActualWeight", function(i) return i._def.Weight or 0.1 end)
def(ScriptItem, "getDisplayCategory", function(i) return i._def.DisplayCategory end)
def(ScriptManager, "getItem", function(m, ft) local d = S.chercherDef(ft) return d and nouveau(ScriptItem, { _def = d }) or nil end)
def(ScriptManager, "FindItem", function(m, ft) return m:getItem(ft) end)
def(ScriptManager, "getCraftRecipe", function(m, nom) return S.RECETTES[nom] and { getName = function() return nom end } or nil end)
local SM = nouveau(ScriptManager, {})
function getScriptManager() return SM end
_G.ScriptManager = { instance = SM }

----------------------------------------------------------------- commandes client <-> serveur
local function copieSimple(v, chemin, vus)
  local t = _type(v)
  if t == "string" or t == "number" or t == "boolean" or t == "nil" then return v end
  if t == "table" then
    if _rawget(v, "_cls") then _error("les arguments d'une commande ne peuvent contenir que des nombres, textes, booléens et tables : « " .. chemin .. " » est un objet Java (" .. v._cls.nom .. ") ; envoie plutôt son identifiant ou ses coordonnées", 0) end
    if vus[v] then _error("table circulaire dans les arguments", 0) end
    vus[v] = true
    local c = {}
    for k, x in _pairs(v) do c[k] = copieSimple(x, chemin .. "." .. tostring(k), vus) end
    return c
  end
  _error("les arguments d'une commande ne peuvent pas contenir de " .. t .. " (« " .. chemin .. " »)", 0)
end
local function apercu(t)
  local o = {}
  for k, v in _pairs(t or {}) do o[#o + 1] = tostring(k) .. "=" .. (_type(v) == "string" and ('"' .. v .. '"') or tostring(v)) end
  table.sort(o)
  return "{" .. tconcat(o, ", ") .. "}"
end
local function argsCommande(a, b, c, d, nomFn)
  if _type(a) == "table" and _rawget(a, "_cls") then return a, b, c, d end
  return M.joueur, a, b, c
end
function sendClientCommand(a, b, c, d)
  local joueur, module, commande, args = argsCommande(a, b, c, d)
  if _type(module) ~= "string" or _type(commande) ~= "string" then _error("sendClientCommand(module, commande, args) : module et commande sont des textes", 2) end
  local ok, copie = pcall(copieSimple, args or {}, "args", {})
  if not ok then _error(copie, 2) end
  info("[réseau] client → serveur : " .. module .. "." .. commande .. " " .. apercu(copie))
  declencher("OnClientCommand", module, commande, joueur, copie)
end
function sendServerCommand(a, b, c, d)
  local joueur, module, commande, args
  if _type(a) == "table" and _rawget(a, "_cls") then joueur, module, commande, args = a, b, c, d else module, commande, args = a, b, c end
  if _type(module) ~= "string" or _type(commande) ~= "string" then _error("sendServerCommand(module, commande, args) : module et commande sont des textes", 2) end
  local ok, copie = pcall(copieSimple, args or {}, "args", {})
  if not ok then _error(copie, 2) end
  info("[réseau] serveur → " .. (joueur and joueur._nom or "tous les clients") .. " : " .. module .. "." .. commande .. " " .. apercu(copie))
  declencher("OnServerCommand", module, commande, copie)
end
-- commande envoyée par un autre client (pour tester la sécurité d'un mod)
function __commandeDe(nom, module, commande, args)
  local p = M.joueursFictifs[nom]
  if not p then
    p = creerPersonnage(IsoPlayer, nom, X0 + 1, Y0 + 1, { _numero = 7 })
    M.joueursFictifs[nom] = p
  end
  info("[réseau] client « " .. nom .. " » → serveur : " .. module .. "." .. commande .. " " .. apercu(args))
  declencher("OnClientCommand", module, commande, p, copieSimple(args or {}, "args", {}))
  return p
end

----------------------------------------------------------------- actions chronométrées
ISBaseObject = {}
ISBaseObject.Type = "ISBaseObject"
function ISBaseObject:derive(type)
  local o = {}
  setmetatable(o, self)
  self.__index = self
  o.Type = type
  return o
end
function ISBaseObject:new()
  local o = {}
  setmetatable(o, self)
  self.__index = self
  return o
end

ISBaseTimedAction = ISBaseObject:derive("ISBaseTimedAction")
function ISBaseTimedAction:new(character)
  local o = {}
  setmetatable(o, self)
  self.__index = self
  o.character = character
  o.stopOnWalk = true
  o.stopOnRun = true
  o.stopOnAim = true
  o.caloriesModifier = 1
  o.maxTime = -1
  o.useProgressBar = true
  o.currentTime = 0
  return o
end
function ISBaseTimedAction:isValid() return true end
function ISBaseTimedAction:isValidStart() return true end
function ISBaseTimedAction:waitToStart() return false end
function ISBaseTimedAction:update() end
function ISBaseTimedAction:start() end
function ISBaseTimedAction:stop() self._fini = true end
function ISBaseTimedAction:perform() self._fini = true self._performOk = true end
function ISBaseTimedAction:complete() return true end
function ISBaseTimedAction:getDuration() return self.maxTime end
function ISBaseTimedAction:adjustMaxTime(t) return t end
function ISBaseTimedAction:setActionAnim() end
function ISBaseTimedAction:setAnimVariable() end
function ISBaseTimedAction:setOverrideHandModels() end
function ISBaseTimedAction:setCurrentTime(t) self.currentTime = t end
function ISBaseTimedAction:getJobDelta() if self.maxTime <= 0 then return 0 end return math.min(1, self.currentTime / self.maxTime) end
function ISBaseTimedAction:resetJobDelta() self.currentTime = 0 end
function ISBaseTimedAction:forceComplete() self.currentTime = math.max(self.maxTime, 1) end
function ISBaseTimedAction:forceStop() self._forceStop = true end
function ISBaseTimedAction:create() end
function ISBaseTimedAction:begin() end
function ISBaseTimedAction:addAfter(a) return a end

ISTimedActionQueue = { queues = {} }
local function fileDe(chr)
  local f = ISTimedActionQueue.queues[chr]
  if not f then f = { queue = {}, character = chr } ISTimedActionQueue.queues[chr] = f end
  return f
end
function ISTimedActionQueue.add(action)
  if _type(action) ~= "table" or not action.character then
    _error("ISTimedActionQueue.add attend une action créée avec MonAction:new(personnage, ...) (as-tu oublié return o dans new ?)", 2)
  end
  if action.maxTime == nil or action.maxTime < 0 then
    if action.getDuration and action.getDuration ~= ISBaseTimedAction.getDuration then action.maxTime = action:getDuration() end
  end
  local f = fileDe(action.character)
  f.queue[#f.queue + 1] = action
  return f
end
function ISTimedActionQueue.addAfter(prev, action) return ISTimedActionQueue.add(action) end
function ISTimedActionQueue.clear(chr) local f = fileDe(chr) for _, a in _ipairs(f.queue) do if a._demarre then appel(a.stop, a) end end f.queue = {} end
function ISTimedActionQueue.isPlayerDoingAction(chr) local f = ISTimedActionQueue.queues[chr] return f ~= nil and #f.queue > 0 end
function ISTimedActionQueue.getTimedActionQueue(chr) return fileDe(chr) end
S.actionEnCours = function(chr)
  local f = ISTimedActionQueue.queues[chr]
  local a = f and f.queue[1]
  if not a then return nil end
  return { nom = a.Type or "action", p = a.maxTime and a.maxTime > 0 and math.min(1, a.currentTime / a.maxTime) or 0 }
end

local function avancerActions(budget)
  for chr, f in _pairs(ISTimedActionQueue.queues) do
    local reste = budget
    local garde = 0
    while reste > 0 and #f.queue > 0 and garde < 20 do
      garde = garde + 1
      local a = f.queue[1]
      local nom = a.Type or "action"
      if not a._demarre then
        local okv = appel(function() return a:isValidStart() and a:isValid() end)
        if not okv then
          info("Action « " .. nom .. " » annulée : isValid() a renvoyé false")
          tremove(f.queue, 1)
        else
          if _type(a.maxTime) ~= "number" or a.maxTime < 0 then
            avert("Action « " .. nom .. " » : maxTime n'est pas défini (règle o.maxTime dans new, ou écris getDuration)")
            a.maxTime = 1
          end
          a._demarre = true
          a.currentTime = a.currentTime or 0
          info("Action « " .. nom .. " » commence (durée " .. tostring(a.maxTime) .. ")")
          appel(a.start, a)
        end
      else
        if a._forceStop or not appel(function() return a:isValid() end) then
          info("Action « " .. nom .. " » interrompue")
          appel(a.stop, a)
          tremove(f.queue, 1)
        else
          local pas = math.min(reste, math.max(1, a.maxTime - a.currentTime))
          a.currentTime = a.currentTime + pas
          reste = reste - pas
          appel(a.update, a)
          if a.currentTime >= a.maxTime then
            appel(a.perform, a)
            if a.complete ~= ISBaseTimedAction.complete then appel(a.complete, a) end
            if not a._performOk then
              S.avertUneFois("perform" .. nom, "« " .. nom .. ":perform() » devrait finir par ISBaseTimedAction.perform(self) pour libérer la file d'actions")
            end
            info("Action « " .. nom .. " » terminée")
            if f.queue[1] == a then tremove(f.queue, 1) end
          end
        end
      end
    end
  end
end

luautils = {}
function luautils.walkAdj(chr, sq)
  if not sq then return false end
  local x, y = sq._x, sq._y + 1
  if not getCase(x, y) then y = sq._y - 1 end
  chr._x, chr._y = borner(x, y)
  return true
end
function luautils.stringStarts(s, d) return s:sub(1, #d) == d end
function luautils.stringEnds(s, f) return f == "" or s:sub(-#f) == f end
function luautils.round(n, d) local m = 10 ^ (d or 0) return floor(n * m + 0.5) / m end

ISInventoryTransferAction = ISBaseTimedAction:derive("ISInventoryTransferAction")
function ISInventoryTransferAction:new(chr, item, src, dest)
  local o = ISBaseTimedAction.new(self, chr)
  o.item, o.srcContainer, o.destContainer = item, src, dest
  o.maxTime = 20
  return o
end
function ISInventoryTransferAction:isValid() return self.srcContainer:contains(self.item) end
function ISInventoryTransferAction:perform() self.destContainer:AddItem(self.item) ISBaseTimedAction.perform(self) end

ISWalkToTimedAction = ISBaseTimedAction:derive("ISWalkToTimedAction")
function ISWalkToTimedAction:new(chr, sq) local o = ISBaseTimedAction.new(self, chr) o.square = sq o.maxTime = 25 return o end
function ISWalkToTimedAction:perform() luautils.walkAdj(self.character, self.square) ISBaseTimedAction.perform(self) end

----------------------------------------------------------------- création du monde
local function creerMonde()
  M.cases, M.objets, M.zombies, M.joueurs, M.bulles = {}, {}, {}, {}, {}
  M.joueursFictifs = {}
  ISTimedActionQueue.queues = {}
  M.cell = nouveau(IsoCell, {})
  for y = Y0, Y0 + TAILLE - 1 do for x = X0, X0 + TAILLE - 1 do creerCase(x, y) end end
  for x = X0, X0 + TAILLE - 1 do getCase(x, Y0 + 10)._sol = "route" getCase(x, Y0 + 11)._sol = "route" end
  for y = Y0 + 1, Y0 + 6 do for x = X0 + 2, X0 + 8 do
    local s = getCase(x, y) s._sol = "parquet" s._dedans = true
    if x == X0 + 2 or x == X0 + 8 or y == Y0 + 1 or y == Y0 + 6 then s._mur = true end
  end end
  getCase(X0 + 5, Y0 + 6)._mur = false -- la porte
  for x = X0 + 3, X0 + 4 do getCase(x, Y0 + 2)._sol = "carrelage" end
  poserSols()
  poserObjet(X0 + 3, Y0 + 2, "Fridge", "appliances_refrigeration_01_0", "fridge", "FridgeGeneric", "Réfrigérateur")
  poserObjet(X0 + 4, Y0 + 2, "Counter", "fixtures_counters_01_0", "counter", "KitchenCannedFood", "Comptoir")
  poserObjet(X0 + 7, Y0 + 4, "Table", "furniture_tables_low_01_0", nil, nil, "Table")
  poserObjet(X0 + 12, Y0 + 7, "Crate", "carpentry_01_16", "crate", "CrateTools", "Caisse en bois")
  poserObjet(X0 + 10, Y0 + 13, "TrashCan", "trashcontainers_01_0", "bin", "BinGeneric", "Poubelle")
  local j = creerPersonnage(IsoPlayer, "Joueur1", X0 + 5, Y0 + 8, { _numero = 0 })
  M.joueur = false
  M.enAttente = j
  creerZombie(X0 + 14, Y0 + 14)
  creerZombie(X0, Y0 + 15)
  creerZombie(X0 + 15, Y0 + 3)
end

local function remplirConteneurs()
  for _, o in _ipairs(M.objets) do
    if o._cont and o._proc then
      local d = ProceduralDistributions.list[o._proc]
      if d and d.items then
        for _ = 1, d.rolls or 1 do
          for k = 1, #d.items - 1, 2 do
            local t, poids = d.items[k], d.items[k + 1]
            if _type(t) == "string" and _type(poids) == "number" and math.random() * 100 < poids then
              local it = S.creerObjet(t)
              if it then S.ajouter(o._cont, it) end
            end
          end
        end
      end
    end
  end
end
S.remplirConteneurs = remplirConteneurs

----------------------------------------------------------------- le temps qui passe
local function deplacerVers(z, tx, ty)
  local dx, dy = tx - z._x, ty - z._y
  local sx = dx > 0 and 1 or dx < 0 and -1 or 0
  local sy = dy > 0 and 1 or dy < 0 and -1 or 0
  local nx, ny = z._x + sx, z._y + sy
  local j = M.joueur
  if j and nx == j._x and ny == j._y then return end
  local c = getCase(nx, ny)
  if c and not c._mur then z._x, z._y = nx, ny end
end
local tic = 0
local function etape()
  local m = __clock() + 1
  S.setMinute(m)
  tic = tic + 1
  local j = M.joueur
  if j and not j._mort then
    local st = j._stats._v
    st.HUNGER = borne("HUNGER", st.HUNGER + 0.0008)
    st.THIRST = borne("THIRST", st.THIRST + 0.0012)
    st.FATIGUE = borne("FATIGUE", st.FATIGUE + 0.0005)
    local proches = 0
    for _, z in _ipairs(M.zombies) do
      if not z._mort then
        local d = distance(z, j)
        if z._cible and z._cible[3] < m then z._cible = false end
        if z._cible then deplacerVers(z, z._cible[1], z._cible[2])
        elseif d <= 4 then deplacerVers(z, j._x, j._y)
        elseif ZombRand(4) == 0 then
          local c = getCase(z._x + ZombRand(-1, 2), z._y + ZombRand(-1, 2))
          if c and not c._mur then z._x, z._y = c._x, c._y end
        end
        d = distance(z, j)
        if d <= 3 then proches = proches + 1 end
        if d <= 1 and ZombRand(3) == 0 then j._body._sante = math.max(5, j._body._sante - 1) end
      end
    end
    j._stats._visibles = proches
    st.PANIC = borne("PANIC", proches > 0 and st.PANIC + 4 * proches or st.PANIC - 4)
  end
  for k = #M.bulles, 1, -1 do if M.bulles[k].fin < m then tremove(M.bulles, k) end end
  declencher("OnTick", tic)
  if j then declencher("OnPlayerUpdate", j) end
  declencher("EveryOneMinute")
  if m % 10 == 0 then declencher("EveryTenMinutes") end
  if (DEBUT + m) % 60 == 0 then declencher("EveryHours") end
  if (DEBUT + m) % 1440 == 0 then declencher("EveryDays") end
  avancerActions(ACTION_PAR_MINUTE)
  if S.majUI then S.majUI() end
end
function __runAll(limite)
  __stopped = false
  local debut = __errs
  while __clock() < limite do
    if __gele() then __stopped = true break end
    local ok, err = pcall(etape)
    if not ok then __errs = __errs + 1 S.sortie("e", tostring(err)) end
    if __errs - debut > 120 then
      avert("Simulation arrêtée : trop d'erreurs à la suite (une erreur dans un événement se répète à chaque minute)")
      __stopped = true
      break
    end
  end
  __now = __clock()
end
function __avancer(n) __runAll(__clock() + (n or 1)) end

----------------------------------------------------------------- données venues des fichiers du mod (analysés en JS)
S.RECETTES = {}
local function appliquerDefs(d)
  if not d then return end
  for _, it in _ipairs(d.items or {}) do
    it.fullType = it.module .. "." .. it.type
    if it.ItemType == nil and it.Type then
      avert("[B41] " .. it.fullType .. " : « Type = " .. it.Type .. " » est la syntaxe Build 41 ; en Build 42 écris ItemType = base:" .. it.Type:lower())
    end
    S.DEFS[it.fullType] = it
  end
  for k, v in _pairs(d.trad or {}) do S.TRAD[k] = v end
  for k, v in _pairs(d.noms or {}) do S.NOMS_OBJETS[k] = v end
  for _, r in _ipairs(d.recettes or {}) do S.RECETTES[r.nom] = r end
  for _, o in _ipairs(d.sandbox or {}) do
    local parts = {}
    for p in o.nom:gmatch("[^.]+") do parts[#parts + 1] = p end
    local t = SandboxVars
    for k = 1, #parts - 1 do t[parts[k]] = t[parts[k]] or {} t = t[parts[k]] end
    if t[parts[#parts]] == nil then t[parts[#parts]] = o.defaut end
    S.OPTIONS_SANDBOX[#S.OPTIONS_SANDBOX + 1] = o
  end
  for _, t in _ipairs(d.traits or {}) do S.TRAITS_DEF[t.id] = t end
  for _, t in _ipairs(d.metiers or {}) do S.METIERS_DEF[t.id] = t end
  if d.modinfo then S.MODINFO = d.modinfo end
end

local function chargerFichier(f)
  local cle = f.cle
  if S.CHARGES[cle] ~= nil then return end
  local fn, err = loadstring(f.src, "=" .. f.nom)
  if not fn then __errs = __errs + 1 S.sortie("e", err) S.CHARGES[cle] = false return end
  S.FICHIERS[cle].enCours = true
  local r = appel(fn)
  S.FICHIERS[cle].enCours = false
  if S.CHARGES[cle] == nil then S.CHARGES[cle] = r == nil and true or r end
end

local PERSO = { traits = {}, metier = false }
function __personnage(t) PERSO.traits = t.traits or {} PERSO.metier = t.metier or false end

function __start(fichiers, limite, sauvegarde, defs)
  creerMonde()
  appliquerDefs(defs)
  for _, f in _ipairs(fichiers) do S.FICHIERS[f.cle] = { src = f.src, nom = f.nom, enCours = false } end
  for _, f in _ipairs(fichiers) do if f.dossier ~= "server" then chargerFichier(f) end end
  for id, t in _pairs(S.TRAITS_DEF) do
    if not CharacterTrait._tous[id] then avert("character_trait_definition " .. id .. " : ce trait n'est pas enregistré dans media/registries.lua (CharacterTrait.register(\"" .. id .. "\"))") end
  end
  if S.MODINFO then info("Mod chargé : " .. tostring(S.MODINFO.name) .. " (id=" .. tostring(S.MODINFO.id) .. ")") end
  declencher("OnGameBoot")
  for _, f in _ipairs(fichiers) do if f.dossier == "server" then chargerFichier(f) end end
  declencher("OnInitWorld")
  local j = M.enAttente
  M.joueur = j
  M.joueurs = { j }
  for _, id in _ipairs(PERSO.traits) do
    j._traits._set[id] = true
    local def = S.TRAITS_DEF[id]
    if def and def.xp then for perk, n in _pairs(def.xp) do j._niv[perk] = (j._niv[perk] or 0) + n end end
  end
  if PERSO.metier then j._desc._metier = PERSO.metier end
  local nouvelle = true
  if sauvegarde then
    local fn = loadstring(sauvegarde, "=sauvegarde")
    if fn then appel(fn) nouvelle = false end
  end
  declencher("OnInitGlobalModData", nouvelle)
  if nouvelle then
    declencher("OnPreDistributionMerge")
    declencher("OnDistributionMerge")
    declencher("OnPostDistributionMerge")
    remplirConteneurs()
    j._inv:AddItem("Base.Apple")
    j._inv:AddItem("Base.KitchenKnife")
    declencher("OnNewGame", j, j:getSquare())
  end
  declencher("OnLoad")
  declencher("OnCreatePlayer", 0, j)
  declencher("OnGameStart")
  if S.majUI then S.majUI() end
  __runAll(__clock() + (limite or 60))
end

----------------------------------------------------------------- sauvegarde (ModData et monde)
local function ser(v, prof, chemin)
  local t = _type(v)
  if t == "string" then return sfmt("%q", v) end
  if t == "number" then return tostring(v) end
  if t == "boolean" then return tostring(v) end
  if t == "table" and not _rawget(v, "_cls") and prof < 20 then
    local o = {}
    for k, x in _pairs(v) do
      local tk = _type(k)
      if tk == "string" or tk == "number" then
        local s = ser(x, prof + 1, chemin .. "." .. tostring(k))
        if s then o[#o + 1] = "[" .. (tk == "string" and sfmt("%q", k) or tostring(k)) .. "]=" .. s end
      end
    end
    return "{" .. tconcat(o, ",") .. "}"
  end
  S.avertUneFois("ser" .. chemin, "Sauvegarde : « " .. chemin .. " » (" .. (t == "table" and "objet Java" or t) .. ") n'a pas été sauvegardé ; ModData ne garde que des nombres, textes, booléens et tables")
  return nil
end
local function serItems(c)
  local o = {}
  for _, it in _ipairs(c._items) do
    o[#o + 1] = "{" .. sfmt("%q", it._def.fullType) .. "," .. (ser(it._modData, 0, it._def.type .. ":getModData()") or "{}") .. "," .. tostring(it._cond) .. "," .. (it._nomPerso and sfmt("%q", it._nomPerso) or "false") .. "}"
  end
  return "{" .. tconcat(o, ",") .. "}"
end
function __sauver()
  local j = M.joueur
  local o = { "local S = __S" }
  o[#o + 1] = "S.setMinute(" .. __clock() .. ")"
  o[#o + 1] = "S.restaurer({x=" .. j._x .. ",y=" .. j._y .. ",stats=" .. ser(j._stats._v, 0, "stats") .. ",sante=" .. j._body._sante ..
    ",kills=" .. j._kills .. ",niv=" .. ser(j._niv, 0, "niv") .. ",traits=" .. ser(j._traits._set, 0, "traits") ..
    ",modData=" .. (ser(j._modData, 0, "joueur:getModData()") or "{}") .. ",inv=" .. serItems(j._inv) ..
    ",global=" .. (ser(S.MODDATA, 0, "ModData") or "{}") .. ",conts={"
  local cs = {}
  for k, ob in _ipairs(M.objets) do
    if ob._cont then cs[#cs + 1] = "[" .. k .. "]={items=" .. serItems(ob._cont) .. ",modData=" .. (ser(ob._modData, 0, ob._nomObjet .. ":getModData()") or "{}") .. "}" end
  end
  o[#o + 1] = tconcat(cs, ",") .. "},zombies={"
  local zs = {}
  for _, z in _ipairs(M.zombies) do if not z._mort then zs[#zs + 1] = "{" .. z._x .. "," .. z._y .. "}" end end
  o[#o + 1] = tconcat(zs, ",") .. "}})"
  return tconcat(o, "\n")
end
function S.restaurer(d)
  local j = M.enAttente
  j._x, j._y = d.x, d.y
  for k, v in _pairs(d.stats) do j._stats._v[k] = v end
  j._body._sante = d.sante
  j._kills = d.kills
  for k, v in _pairs(d.niv) do j._niv[k] = v end
  for k, v in _pairs(d.traits) do j._traits._set[k] = v end
  for k, v in _pairs(d.modData) do j._modData[k] = v end
  local function remettre(c, items)
    for _, t in _ipairs(items) do
      local it = S.creerObjet(t[1])
      if it then
        for k, v in _pairs(t[2]) do it._modData[k] = v end
        _rawset(it, "_cond", t[3])
        if t[4] then _rawset(it, "_nomPerso", t[4]) end
        S.ajouter(c, it)
      end
    end
  end
  remettre(j._inv, d.inv)
  for k, v in _pairs(d.global) do S.MODDATA[k] = v end
  for k, c in _pairs(d.conts) do
    local ob = M.objets[k]
    if ob and ob._cont then remettre(ob._cont, c.items) for a, b in _pairs(c.modData) do ob._modData[a] = b end end
  end
  M.zombies = {}
  for _, p in _ipairs(d.zombies) do creerZombie(p[1], p[2]) end
  info("Partie rechargée : les variables Lua sont reparties de zéro, les ModData sont restées.")
end

----------------------------------------------------------------- actions de l'interface (boutons de l'atelier)
function __tuerZombie()
  local j, best, bd = M.joueur, nil, 1e9
  for _, z in _ipairs(M.zombies) do if not z._mort then local d = distance(z, j) if d < bd then best, bd = z, d end end end
  if not best then info("Aucun zombie en vue") return nil end
  S.tuerZombie(best, j)
  return best
end
function __deplacer(x, y)
  local c = getCase(x, y)
  local j = M.joueur
  if not c or c._mur then info("Impossible d'aller là") return end
  j._x, j._y = c._x, c._y
  declencher("OnPlayerMove", j)
end
function __ajouterObjet(t) return M.joueur._inv:AddItem(t) end
function __touche(code)
  declencher("OnKeyStartPressed", code)
  declencher("OnKeyPressed", code)
end
function __manger(it)
  local j = M.joueur
  local st = j._stats._v
  st.HUNGER = borne("HUNGER", st.HUNGER + (it._def.HungerChange or 0) / 100)
  st.THIRST = borne("THIRST", st.THIRST + (it._def.ThirstChange or 0) / 100)
  if it._def.UnhappyChange then st.UNHAPPINESS = borne("UNHAPPINESS", st.UNHAPPINESS + it._def.UnhappyChange) end
  info(j._nom .. " mange : " .. it:getName())
  if it._cont then S.retirer(it._cont, it) end
  if it._def.ReplaceOnUse then j._inv:AddItem(it._def.ReplaceOnUse) end
end

-- fabrication (craftRecipe du mod)
local function correspond(it, entree)
  if entree.items then for _, ft in _ipairs(entree.items) do if it._def.fullType == ft or it._def.type == ft then return true end end end
  if entree.tags then for _, tg in _ipairs(entree.tags) do if it:hasTag(tg) then return true end end end
  return false
end
local function trouverEntrees(r, inv)
  local pris, choix = {}, {}
  for k, e in _ipairs(r.inputs or {}) do
    local trouves = {}
    for _, it in _ipairs(inv._items) do if not pris[it] and correspond(it, e) then trouves[#trouves + 1] = it if #trouves >= (e.n or 1) then break end end end
    if #trouves < (e.n or 1) then return nil end
    for _, it in _ipairs(trouves) do pris[it] = true end
    choix[k] = trouves
  end
  return choix
end
S.peutFabriquer = function(nom) local r = S.RECETTES[nom] return r and trouverEntrees(r, M.joueur._inv) ~= nil end
function __fabriquer(nom)
  local r = S.RECETTES[nom]
  if not r then avert("Recette inconnue : " .. tostring(nom)) return false end
  local j = M.joueur
  local choix = trouverEntrees(r, j._inv)
  if not choix then info("Fabrication impossible : il manque des ingrédients pour « " .. nom .. " »") return false end
  local consommes, crees = {}, {}
  for k, e in _ipairs(r.inputs) do
    for _, it in _ipairs(choix[k]) do
      if e.mode ~= "keep" then S.retirer(j._inv, it) consommes[#consommes + 1] = it end
    end
  end
  for _, o in _ipairs(r.outputs or {}) do
    for _ = 1, o.n or 1 do local it = j._inv:AddItem(o.item) if it then crees[#crees + 1] = it end end
  end
  info("Fabrication : " .. (S.TRAD["Recipe_" .. nom] or S.TRAD[nom] or nom) .. " (temps " .. tostring(r.time or 50) .. ")")
  if r.xp then for perk, n in _pairs(r.xp) do if Perks[perk] then j._xp:AddXP(Perks[perk], n) end end end
  if r.OnCreate then
    local f = _G
    for p in r.OnCreate:gmatch("[^.]+") do f = _type(f) == "table" and f[p] or nil end
    if _type(f) == "function" then
      appel(f, { getAllCreatedItems = function() return liste(crees) end, getAllConsumedItems = function() return liste(consommes) end,
        getFirstCreatedItem = function() return crees[1] end }, j)
    else avert("OnCreate = " .. r.OnCreate .. " : fonction Lua introuvable") end
  end
  return true
end
