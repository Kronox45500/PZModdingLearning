-- PZModdingLearning : simulateur Project Zomboid, partie 3 (interface ISUI, menus contextuels, état pour l'affichage)
local S = __S
local M = S.M
local _type, _pairs, _ipairs, _error, _setmt, _getmt, _rawget = type, pairs, ipairs, error, setmetatable, getmetatable, rawget
local floor, tinsert, tremove, tconcat, sfmt = math.floor, table.insert, table.remove, table.concat, string.format
local arr, json, appel, declencher, info = S.arr, S.json, S.appel, S.declencher, S.info

UIFont = { Small = "Small", Medium = "Medium", Large = "Large", Massive = "Massive", Code = "Code", NewSmall = "Small", NewMedium = "Medium", NewLarge = "Large" }

----------------------------------------------------------------- éléments d'interface (ISUI)
local RACINES = {}
local ELEMENTS = {}
local uid = 0
S.RACINES = RACINES
local function couleur(c, d) c = c or d return { r = c.r or 0, g = c.g or 0, b = c.b or 0, a = c.a == nil and 1 or c.a } end

ISUIElement = ISBaseObject:derive("ISUIElement")
function ISUIElement:new(x, y, width, height)
  local o = {}
  setmetatable(o, self)
  self.__index = self
  uid = uid + 1
  o._uid = uid
  o.x, o.y, o.width, o.height = x or 0, y or 0, width or 100, height or 100
  o.children = {}
  o.visible = true
  o.anchorLeft, o.anchorRight, o.anchorTop, o.anchorBottom = true, false, true, false
  o._kind = "element"
  ELEMENTS[uid] = o
  return o
end
function ISUIElement:initialise() self._init = true end
function ISUIElement:instantiate()
  if self._inst then return end
  self._inst = true
  if self.createChildren then appel(self.createChildren, self) end
end
function ISUIElement:createChildren() end
function ISUIElement:addChild(c)
  if _type(c) ~= "table" or not c._uid then _error("addChild attend un élément d'interface (ISButton:new(...), ISLabel:new(...)...)", 2) end
  c.parent = self
  tinsert(self.children, c)
  c:instantiate()
end
function ISUIElement:removeChild(c) for k, x in _ipairs(self.children) do if x == c then tremove(self.children, k) break end end end
function ISUIElement:clearChildren() self.children = {} end
function ISUIElement:addToUIManager()
  self:instantiate()
  for _, r in _ipairs(RACINES) do if r == self then return end end
  tinsert(RACINES, self)
end
function ISUIElement:removeFromUIManager() for k, r in _ipairs(RACINES) do if r == self then tremove(RACINES, k) break end end end
function ISUIElement:setVisible(v) self.visible = not not v end
function ISUIElement:isVisible() return self.visible end
function ISUIElement:getIsVisible() return self.visible end
function ISUIElement:isReallyVisible() return self.visible end
function ISUIElement:bringToTop() self:removeFromUIManager() tinsert(RACINES, self) end
function ISUIElement:getX() return self.x end
function ISUIElement:getY() return self.y end
function ISUIElement:getWidth() return self.width end
function ISUIElement:getHeight() return self.height end
function ISUIElement:setX(v) self.x = v end
function ISUIElement:setY(v) self.y = v end
function ISUIElement:setWidth(v) self.width = v end
function ISUIElement:setHeight(v) self.height = v end
function ISUIElement:getRight() return self.x + self.width end
function ISUIElement:getBottom() return self.y + self.height end
function ISUIElement:setAnchorLeft(v) self.anchorLeft = v end
function ISUIElement:setAnchorRight(v) self.anchorRight = v end
function ISUIElement:setAnchorTop(v) self.anchorTop = v end
function ISUIElement:setAnchorBottom(v) self.anchorBottom = v end
function ISUIElement:setCapture() end
function ISUIElement:setAlwaysOnTop() end
function ISUIElement:setWantKeyEvents() end
function ISUIElement:ignoreWidthChange() end
function ISUIElement:ignoreHeightChange() end
function ISUIElement:update() end
function ISUIElement:prerender() end
function ISUIElement:render() end
function ISUIElement:close() self:setVisible(false) self:removeFromUIManager() end
local OPS = nil
local function op(t) if OPS then OPS[#OPS + 1] = t end end
local function rgb(r, g, b) return floor((r or 1) * 255) .. "," .. floor((g or 1) * 255) .. "," .. floor((b or 1) * 255) end
function ISUIElement:drawText(txt, x, y, r, g, b, a, font) op({ t = "txt", s = tostring(txt), x = x, y = y, c = rgb(r, g, b), a = a or 1, f = font or "Small" }) end
function ISUIElement:drawTextCentre(txt, x, y, r, g, b, a, font) op({ t = "txt", s = tostring(txt), x = x, y = y, c = rgb(r, g, b), a = a or 1, f = font or "Small", al = "c" }) end
function ISUIElement:drawTextRight(txt, x, y, r, g, b, a, font) op({ t = "txt", s = tostring(txt), x = x, y = y, c = rgb(r, g, b), a = a or 1, f = font or "Small", al = "r" }) end
function ISUIElement:drawRect(x, y, w, h, a, r, g, b) op({ t = "rect", x = x, y = y, w = w, h = h, c = rgb(r, g, b), a = a or 1 }) end
function ISUIElement:drawRectBorder(x, y, w, h, a, r, g, b) op({ t = "bord", x = x, y = y, w = w, h = h, c = rgb(r, g, b), a = a or 1 }) end
function ISUIElement:drawTexture() end
function ISUIElement:drawTextureScaled() end
function ISUIElement:drawProgressBar(x, y, w, h, f, c) op({ t = "rect", x = x, y = y, w = w * math.max(0, math.min(1, f or 0)), h = h, c = rgb(c and c.r, c and c.g, c and c.b), a = 1 }) end
function getTextManager() return { MeasureStringX = function(_, f, s) return #tostring(s) * 7 end, getFontHeight = function(_, f) return f == "Large" and 22 or f == "Medium" and 18 or 15 end } end

ISPanel = ISUIElement:derive("ISPanel")
function ISPanel:new(x, y, width, height)
  local o = ISUIElement.new(self, x, y, width, height)
  o.backgroundColor = { r = 0, g = 0, b = 0, a = 0.5 }
  o.borderColor = { r = 0.4, g = 0.4, b = 0.4, a = 1 }
  o.moveWithMouse = false
  o._kind = "panel"
  return o
end
function ISPanel:noBackground() self.background = false end

ISCollapsableWindow = ISPanel:derive("ISCollapsableWindow")
function ISCollapsableWindow:new(x, y, width, height)
  local o = ISPanel.new(self, x, y, width, height)
  o.title = ""
  o.resizable = true
  o.backgroundColor = { r = 0, g = 0, b = 0, a = 0.8 }
  o._kind = "window"
  return o
end
function ISCollapsableWindow:setTitle(t) self.title = t end
function ISCollapsableWindow:getTitle() return self.title end
function ISCollapsableWindow:titleBarHeight() return 16 end
function ISCollapsableWindow:setResizable(v) self.resizable = v end
function ISCollapsableWindow:close() self:setVisible(false) self:removeFromUIManager() end

ISButton = ISPanel:derive("ISButton")
function ISButton:new(x, y, width, height, title, clicktarget, onclick, onmousedown)
  local o = ISPanel.new(self, x, y, width, height)
  o.title = title or ""
  o.target = clicktarget
  o.onclick = onclick
  o.onmousedown = onmousedown
  o.enable = true
  o.backgroundColor = { r = 0, g = 0, b = 0, a = 1 }
  o.backgroundColorMouseOver = { r = 0.3, g = 0.3, b = 0.3, a = 1 }
  o.borderColor = { r = 0.7, g = 0.7, b = 0.7, a = 1 }
  o._kind = "button"
  return o
end
function ISButton:setTitle(t) self.title = t end
function ISButton:getTitle() return self.title end
function ISButton:setEnable(v) self.enable = not not v end
function ISButton:isEnabled() return self.enable end
function ISButton:setOnClick(f, ...) self.onclick = f self.onClickArgs = { ... } end
function ISButton:setTooltip(t) self.tooltip = t end
function ISButton:setImage() end
function ISButton:forceClick()
  if not self.enable or not self.onclick then return end
  local a = self.onClickArgs or {}
  appel(self.onclick, self.target, self, a[1], a[2], a[3], a[4])
end

ISLabel = ISUIElement:derive("ISLabel")
function ISLabel:new(x, y, height, name, r, g, b, a, font, bLeft)
  local o = ISUIElement.new(self, x, y, 0, height)
  o.name = name or ""
  o.r, o.g, o.b, o.a = r or 1, g or 1, b or 1, a or 1
  o.font = font or UIFont.Small
  o.left = bLeft
  o._kind = "label"
  return o
end
function ISLabel:setName(n) self.name = n end
function ISLabel:getName() return self.name end
function ISLabel:setColor(r, g, b) self.r, self.g, self.b = r, g, b end

ISRichTextPanel = ISPanel:derive("ISRichTextPanel")
function ISRichTextPanel:new(x, y, width, height)
  local o = ISPanel.new(self, x, y, width, height)
  o.text = ""
  o._kind = "rich"
  return o
end
function ISRichTextPanel:setText(t) self.text = t end
function ISRichTextPanel:paginate() end
function ISRichTextPanel:setMargins() end

ISTextEntryBox = ISPanel:derive("ISTextEntryBox")
function ISTextEntryBox:new(title, x, y, width, height)
  local o = ISPanel.new(self, x, y, width, height)
  o.title = title or ""
  o._texte = title or ""
  o._kind = "entry"
  return o
end
function ISTextEntryBox:getText() return self._texte end
function ISTextEntryBox:setText(t) self._texte = tostring(t) end
function ISTextEntryBox:getInternalText() return self._texte end
function ISTextEntryBox:setOnlyNumbers(v) self.onlyNumbers = v end
function ISTextEntryBox:focus() end
function ISTextEntryBox:setEditable() end

ISScrollingListBox = ISPanel:derive("ISScrollingListBox")
function ISScrollingListBox:new(x, y, width, height)
  local o = ISPanel.new(self, x, y, width, height)
  o.items = {}
  o.selected = 1
  o.itemheight = 22
  o._kind = "list"
  return o
end
function ISScrollingListBox:addItem(name, item)
  local i = { text = tostring(name), item = item, index = #self.items + 1, height = self.itemheight }
  tinsert(self.items, i)
  return i
end
function ISScrollingListBox:clear() self.items = {} self.selected = 1 end
function ISScrollingListBox:size() return #self.items end
function ISScrollingListBox:setOnMouseDownFunction(target, f) self.onmousedown = f self.target = target end
function ISScrollingListBox:removeItemByIndex(i) tremove(self.items, i) end

ISTickBox = ISPanel:derive("ISTickBox")
function ISTickBox:new(x, y, width, height, name, target, onclick)
  local o = ISPanel.new(self, x, y, width, height)
  o.options, o.selected = {}, {}
  o.target, o.changeOptionMethod = target, onclick
  o._kind = "tick"
  return o
end
function ISTickBox:addOption(nom) tinsert(self.options, nom) return #self.options end
function ISTickBox:isSelected(i) return self.selected[i] == true end
function ISTickBox:setSelected(i, v) self.selected[i] = v end

ISToolTip = ISBaseObject:derive("ISToolTip")
function ISToolTip:new() local o = ISBaseObject.new(self) o.description = "" o.name = "" return o end
function ISToolTip:setName(n) self.name = n end
function ISToolTip:setTexture() end
function ISToolTip:initialise() end
function ISToolTip:setVisible() end
ISInventoryPaneContextMenu = { addToolTip = function() return ISToolTip:new() end }

-- appels de l'interface
local function estAffiche(e)
  while e do if not e.visible then return false end e = e.parent end
  return true
end
function S.majUI()
  local function maj(e) if e.visible then appel(e.update, e) for _, c in _ipairs(e.children) do maj(c) end end end
  local copie = {} for k, r in _ipairs(RACINES) do copie[k] = r end
  for _, r in _ipairs(copie) do maj(r) end
end
local function dumpElement(e, prof)
  if prof > 6 then return nil end
  local d = { id = e._uid, k = e._kind, x = e.x or 0, y = e.y or 0, w = e.width or 0, h = e.height or 0, v = e.visible ~= false }
  if e._kind == "window" then d.titre = tostring(e.title or "") end
  if e._kind == "button" then d.titre = tostring(e.title or "") d.on = e.enable ~= false end
  if e._kind == "label" then d.txt = tostring(e.name or "") d.c = rgb(e.r, e.g, e.b) d.f = e.font end
  if e._kind == "entry" then d.txt = e._texte end
  if e._kind == "rich" then d.txt = tostring(e.text or ""):gsub("<LINE>", "\n"):gsub("<[^>]+>", "") end
  if e._kind == "list" then d.items = arr() for k, it in _ipairs(e.items) do d.items[k] = it.text end d.sel = e.selected end
  if e._kind == "tick" then d.items = arr() for k, it in _ipairs(e.options) do d.items[k] = { t = tostring(it), s = e.selected[k] == true } end end
  if e.backgroundColor and e.background ~= false then local c = couleur(e.backgroundColor) d.bg = { rgb(c.r, c.g, c.b), c.a } end
  if e.borderColor then local c = couleur(e.borderColor) d.bd = { rgb(c.r, c.g, c.b), c.a } end
  OPS = arr()
  local pre, ren = e.prerender, e.render
  if pre ~= ISUIElement.prerender then appel(pre, e) end
  if ren ~= ISUIElement.render then appel(ren, e) end
  d.ops = OPS
  OPS = nil
  d.enfants = arr()
  for _, c in _ipairs(e.children) do if c.visible ~= false then local x = dumpElement(c, prof + 1) if x then d.enfants[#d.enfants + 1] = x end end end
  return d
end
S.dumpUI = function()
  S.majUI() -- dans le jeu, update() est appelée à chaque image
  local t = arr()
  for _, r in _ipairs(RACINES) do if r.visible ~= false then t[#t + 1] = dumpElement(r, 0) end end
  return t
end
function __uiClic(id)
  local e = ELEMENTS[id]
  if not e or not estAffiche(e) then return end
  if e._kind == "button" then e:forceClick() end
end
function __uiFermer(id) local e = ELEMENTS[id] if e then appel(e.close, e) end end
function __uiSaisie(id, txt) local e = ELEMENTS[id] if e then e._texte = txt if e.onTextChange then appel(e.onTextChange, e) end end end
function __uiListe(id, k)
  local e = ELEMENTS[id]
  if not e or not e.items[k] then return end
  e.selected = k
  if e.onmousedown then appel(e.onmousedown, e.target, e.items[k].item) end
end
function __uiCoche(id, k) local e = ELEMENTS[id] if e then e.selected[k] = not e.selected[k] if e.changeOptionMethod then appel(e.changeOptionMethod, e.target, k, e.selected[k]) end end end
function __uiDeplacer(id, x, y) local e = ELEMENTS[id] if e then e.x, e.y = x, y end end
function __fenetresVisibles() local n = 0 for _, r in _ipairs(RACINES) do if r.visible then n = n + 1 end end return n end
function __trouverBouton(titre)
  local function f(e) if e._kind == "button" and e.title == titre and estAffiche(e) then return e end for _, c in _ipairs(e.children) do local x = f(c) if x then return x end end end
  for _, r in _ipairs(RACINES) do local x = f(r) if x then return x end end
  return nil
end
function __cliquerBouton(titre) local b = __trouverBouton(titre) if not b then _error("aucun bouton « " .. titre .. " » visible", 0) end b:forceClick() end
function __texteUI()
  local o = {}
  local function f(e)
    if not e.visible then return end
    if e.title then o[#o + 1] = tostring(e.title) end
    if e.name then o[#o + 1] = tostring(e.name) end
    if e._texte then o[#o + 1] = e._texte end
    if e.text then o[#o + 1] = tostring(e.text) end
    if e.items then for _, it in _ipairs(e.items) do o[#o + 1] = it.text end end
    OPS = {}
    if e.prerender ~= ISUIElement.prerender then appel(e.prerender, e) end
    if e.render ~= ISUIElement.render then appel(e.render, e) end
    for _, x in _ipairs(OPS) do if x.s then o[#o + 1] = x.s end end
    OPS = nil
    for _, c in _ipairs(e.children) do f(c) end
  end
  for _, r in _ipairs(RACINES) do f(r) end
  return tconcat(o, "\n")
end

----------------------------------------------------------------- menus contextuels
local MENUS = {}
local mid = 0
ISContextMenu = ISBaseObject:derive("ISContextMenu")
function ISContextMenu:new()
  local o = ISBaseObject.new(self)
  mid = mid + 1
  o._mid = mid
  o.options = {}
  o.numOptions = 1
  MENUS[mid] = o
  return o
end
function ISContextMenu.get(player, x, y) return ISContextMenu:new() end
function ISContextMenu:getNew(parent) return ISContextMenu:new() end
local function option(menu, name, target, onSelect, ...)
  if _type(name) ~= "string" then name = tostring(name) end
  local o = { name = name, target = target, onSelect = onSelect, notAvailable = false, toolTip = nil, subOption = nil }
  local p = { ... }
  for k = 1, 10 do o["param" .. k] = p[k] end
  return o
end
function ISContextMenu:addOption(name, target, onSelect, ...)
  local o = option(self, name, target, onSelect, ...)
  tinsert(self.options, o)
  o.id = #self.options
  self.numOptions = #self.options + 1
  return o
end
function ISContextMenu:addOptionOnTop(name, target, onSelect, ...)
  local o = option(self, name, target, onSelect, ...)
  tinsert(self.options, 1, o)
  self.numOptions = #self.options + 1
  return o
end
function ISContextMenu:addSubMenu(opt, menu) opt.subOption = menu._mid end
function ISContextMenu:removeOptionByName(name) for k = #self.options, 1, -1 do if self.options[k].name == name then tremove(self.options, k) end end self.numOptions = #self.options + 1 end
function ISContextMenu:getOptionFromName(name) for _, o in _ipairs(self.options) do if o.name == name then return o end end return nil end
function ISContextMenu:isEmpty() return #self.options == 0 end
function ISContextMenu:setVisible() end
function ISContextMenu:addDebugOption(name, target, onSelect, ...) return self:addOption(name, target, onSelect, ...) end

local function menuJSON(m, prof)
  local t = arr()
  for k, o in _ipairs(m.options) do
    local x = { n = o.name, na = o.notAvailable == true }
    if _type(o.toolTip) == "table" and o.toolTip.description and o.toolTip.description ~= "" then x.tip = tostring(o.toolTip.description):gsub(" <LINE> ", "\n"):gsub("<[^>]+>", "") end
    if o.subOption and MENUS[o.subOption] and prof < 4 then x.sub = menuJSON(MENUS[o.subOption], prof + 1) end
    t[k] = x
  end
  return t
end
local function lancer(o)
  if not o or o.notAvailable then return false end
  if _type(o.onSelect) == "function" then
    appel(o.onSelect, o.target, o.param1, o.param2, o.param3, o.param4, o.param5, o.param6, o.param7, o.param8, o.param9, o.param10)
    return true
  end
  return false
end
function __menuChoix(menuId, a, b, c)
  local m = MENUS[menuId]
  local o = m and m.options[a]
  for _, k in _ipairs({ b, c }) do if o and o.subOption and k then m = MENUS[o.subOption] o = m and m.options[k] end end
  lancer(o)
end
local function objetsDe(c) local t = {} for _, it in _ipairs(c._items) do t[#t + 1] = it end return t end
local function menuInventaire(it)
  local j = M.joueur
  local ctx = ISContextMenu:new()
  if it._cont and it._cont ~= j._inv then
    ctx:addOption("Prendre", it, function(item) S.ajouter(j._inv, item) info(j._nom .. " prend : " .. item:getName()) end)
  end
  if it._cls.nom == "Food" and it._cont == j._inv then ctx:addOption("Manger", it, function(item) __manger(item) end) end
  if it._cont == j._inv then
    ctx:addOption("Lâcher", it, function(item) j:getSquare():AddWorldInventoryItem(item, 0.5, 0.5, 0) info(j._nom .. " lâche : " .. item:getName()) end)
  end
  local memes = {}
  if it._cont then for _, x in _ipairs(it._cont._items) do if x._def == it._def then memes[#memes + 1] = x end end end
  local items
  if #memes >= 2 then
    local pile = { it }
    for _, x in _ipairs(memes) do pile[#pile + 1] = x end
    items = { { items = pile, count = #pile, name = it:getName() } }
  else
    items = { it }
  end
  declencher("OnFillInventoryObjectContextMenu", 0, ctx, items)
  return ctx
end
local function menuMonde(x, y)
  local s = S.getCase(x, y)
  if not s then return nil end
  local j = M.joueur
  local ctx = ISContextMenu:new()
  local worldobjects = {}
  for _, o in _ipairs(s._objets) do worldobjects[#worldobjects + 1] = o end
  for _, o in _ipairs(s._monde) do worldobjects[#worldobjects + 1] = o end
  if not s._mur then ctx:addOption("Marcher jusqu'ici", s, function(sq) __deplacer(sq._x, sq._y) end) end
  for _, o in _ipairs(s._objets) do
    if o._cont then ctx:addOption("Ouvrir : " .. o._nomAffiche, o, function(ob) M.ouvert = ob._id end) end
  end
  for _, w in _ipairs(s._monde) do
    ctx:addOption("Ramasser : " .. w._item:getName(), w, function(wo) wo:removeFromWorld() S.ajouter(j._inv, wo._item) info(j._nom .. " ramasse : " .. wo._item:getName()) end)
  end
  declencher("OnFillWorldObjectContextMenu", 0, ctx, worldobjects, false)
  return ctx
end
function __menuInventaire(id)
  local it = S.OBJETS[id]
  if not it then return "null" end
  local m = menuInventaire(it)
  return json({ mid = m._mid, opts = menuJSON(m, 0) })
end
function __menuMonde(x, y)
  local m = menuMonde(x, y)
  if not m then return "null" end
  return json({ mid = m._mid, opts = menuJSON(m, 0) })
end
-- pour les vérifications des exercices
function __clicDroitObjet(type)
  local it = M.joueur._inv:getItemFromType(type)
  if not it then for _, o in _ipairs(M.objets) do if o._cont then it = o._cont:getItemFromType(type) if it then break end end end end
  verifier(it, "aucun objet « " .. tostring(type) .. " » dans l'inventaire pour faire un clic droit")
  return menuInventaire(it)
end
function __clicDroitCase(x, y) return menuMonde(x, y) end
function __options(menu) local t = {} for _, o in _ipairs(menu.options) do t[#t + 1] = o.name end return t end
function __choisir(menu, nom)
  for _, o in _ipairs(menu.options) do
    if o.name == nom or (nom and o.name:find(nom, 1, true)) then
      if o.subOption then return MENUS[o.subOption] end
      lancer(o) return o
    end
  end
  _error("aucune option « " .. tostring(nom) .. " » dans le menu (options : " .. tconcat(__options(menu), ", ") .. ")", 0)
end
function __trouverOption(menu, nom) for _, o in _ipairs(menu.options) do if o.name == nom or o.name:find(nom, 1, true) then return o end end return nil end

----------------------------------------------------------------- état pour l'affichage
local CAT = { Food = "Nourriture", ToolWeapon = "Outil / arme", Tool = "Outil", Weapon = "Arme", Material = "Matériau", FirstAid = "Soins",
  Junk = "Déchet", Literature = "Lecture", LightSource = "Lumière", Electronics = "Électronique", Container = "Contenant" }
local function grouper(c)
  local g, ordre = {}, {}
  for _, it in _ipairs(c._items) do
    local k = it._def.fullType .. "|" .. it:getName()
    if not g[k] then g[k] = { id = it._id, ft = it._def.fullType, nom = it:getName(), cat = CAT[it._def.DisplayCategory] or it._def.DisplayCategory or "Objet", n = 0, p = 0 } ordre[#ordre + 1] = g[k] end
    g[k].n = g[k].n + 1
    g[k].p = g[k].p + (it._def.Weight or 0.1)
  end
  for _, x in _ipairs(ordre) do x.p = floor(x.p * 100 + 0.5) / 100 end
  return arr(ordre)
end
function __carte()
  local t = { x0 = S.X0, y0 = S.Y0, n = S.TAILLE, sol = arr(), mur = arr() }
  for y = S.Y0, S.Y0 + S.TAILLE - 1 do for x = S.X0, S.X0 + S.TAILLE - 1 do
    local s = S.getCase(x, y)
    t.sol[#t.sol + 1] = s._sol
    t.mur[#t.mur + 1] = s._mur and 1 or 0
  end end
  return json(t)
end
function __etat()
  local j = M.joueur
  if not j then return "null" end
  local v = j._stats._v
  local e = { t = __clock(), j = { id = j._id, x = j._x, y = j._y, nom = j._nom, mort = j._mort, faim = v.HUNGER, soif = v.THIRST, fatigue = v.FATIGUE,
    panique = v.PANIC / 100, sante = j._body._sante / 100, act = S.actionEnCours(j), kills = j._kills },
    z = arr(), o = arr(), sol = arr(), bulles = arr(), inv = grouper(j._inv), poids = j._inv:getCapacityWeight(), rec = arr() }
  for _, z in _ipairs(M.zombies) do e.z[#e.z + 1] = { id = z._id, x = z._x, y = z._y, m = z._mort } end
  for _, o in _ipairs(M.objets) do e.o[#e.o + 1] = { id = o._id, x = o._sq._x, y = o._sq._y, n = o._nomAffiche, k = o._nomObjet, c = o._cont and #o._cont._items or -1 } end
  for _, s in _pairs(M.cases) do for _, w in _ipairs(s._monde) do e.sol[#e.sol + 1] = { id = w._item._id, x = s._x, y = s._y, n = w._item:getName() } end end
  for _, b in _ipairs(M.bulles) do e.bulles[#e.bulles + 1] = { qui = b.qui, txt = b.txt, halo = b.halo } end
  if M.ouvert then
    for _, o in _ipairs(M.objets) do if o._id == M.ouvert and o._cont then e.cont = { id = o._id, nom = o._nomAffiche, items = grouper(o._cont) } end end
  end
  local noms = {}
  for nom in _pairs(S.RECETTES) do noms[#noms + 1] = nom end
  table.sort(noms)
  for _, nom in _ipairs(noms) do e.rec[#e.rec + 1] = { nom = nom, label = S.TRAD["Recipe_" .. nom] or S.TRAD[nom] or nom, ok = S.peutFabriquer(nom) } end
  e.ui = S.dumpUI()
  return json(e)
end
function __fermerConteneur() M.ouvert = false end
function __ouvrir(id) M.ouvert = id end

local function lignes(t, cle, v) t[#t + 1] = arr({ cle, tostring(v) }) end
local function modDataLignes(t, md, prefixe)
  local cles = {}
  for k in _pairs(md) do cles[#cles + 1] = tostring(k) end
  table.sort(cles)
  for _, k in _ipairs(cles) do
    local v = md[k] if v == nil then v = md[tonumber(k)] end
    if _type(v) == "table" then
      local n = 0 for _ in _pairs(v) do n = n + 1 end
      lignes(t, prefixe .. k, "table (" .. n .. " entrée" .. (n > 1 and "s" or "") .. ")")
      if #prefixe < 8 then modDataLignes(t, v, prefixe .. k .. ".") end
    else lignes(t, prefixe .. k, v) end
  end
end
function __proprietes(id)
  local t = arr()
  local j = M.joueur
  local o = nil
  if j._id == id then o = j end
  for _, z in _ipairs(M.zombies) do if z._id == id then o = z end end
  for _, x in _ipairs(M.objets) do if x._id == id then o = x end end
  if not o and S.OBJETS[id] then o = S.OBJETS[id] end
  if not o then return "[]" end
  local cl = o._cls
  lignes(t, "Classe Java", cl.java)
  if cl.nom == "IsoPlayer" or cl.nom == "IsoZombie" then
    lignes(t, "getX(), getY()", o:getX() .. ", " .. o:getY())
    lignes(t, "Santé", floor(o._body._sante) .. " / 100")
    if cl.nom == "IsoPlayer" then
      lignes(t, "getUsername()", o._nom)
      for _, s in _ipairs({ "HUNGER", "THIRST", "FATIGUE", "PANIC" }) do
        lignes(t, "CharacterStat." .. s, sfmt("%.3g", o._stats._v[s]))
      end
      local tr = {} for k in _pairs(o._traits._set) do tr[#tr + 1] = k end
      if #tr > 0 then lignes(t, "Traits", tconcat(tr, ", ")) end
      if o._desc._metier then lignes(t, "Métier", o._desc._metier) end
      lignes(t, "Zombies tués", o._kills)
    else
      lignes(t, "isDead()", o._mort)
      lignes(t, "Tenue", o._tenue)
    end
  elseif cl.nom == "IsoObject" then
    lignes(t, "getObjectName()", o._nomObjet)
    lignes(t, "getSprite():getName()", o._sprite._nom)
    lignes(t, "Case", o._sq._x .. ", " .. o._sq._y)
    if o._cont then lignes(t, "getContainer():getType()", o._cont._type) lignes(t, "Objets dedans", #o._cont._items) end
    if o._proc then lignes(t, "Liste de butin", o._proc) end
  else
    lignes(t, "getFullType()", o._def.fullType)
    lignes(t, "getName()", o:getName())
    lignes(t, "getCategory()", o:getCategory())
    lignes(t, "ItemType", o._def.ItemType or "?")
    lignes(t, "getWeight()", o._def.Weight or 0.1)
    lignes(t, "getCondition()", o._cond .. " / " .. (o._def.ConditionMax or 10))
    if o._cls.nom == "Food" then lignes(t, "getHungerChange()", (o._def.HungerChange or 0) / 100) end
  end
  modDataLignes(t, o._modData, "getModData().")
  return json(t)
end
