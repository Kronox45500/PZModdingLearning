/* Moteur de l'atelier : pont avec Fengari, contrôle de la syntaxe Lua 5.1 (Kahlua) et chargement d'un mod
   (plusieurs fichiers séparés par des lignes « --!fichier chemin »). */

// Kahlua n'a qu'un type de nombre : 10 / 2 doit s'afficher 5 (et non 5.0 comme en Lua 5.3).
// Fengari ajoute « .0 » aux nombres à virgule entiers après ce test : on le neutralise, lui seul.
(function(){const t=RegExp.prototype.test;if(t.__pz)return;const f=function(s){if(this.source==='^[-0123456789]+$')return false;return t.call(this,s)};f.__pz=true;RegExp.prototype.test=f})();

/* ---------- Lexique Lua ---------- */
function lexer(src){
  const toks=[];let i=0,line=1;const n=src.length;
  const longBracket=p=>{const m=src.slice(p).match(/^\[(=*)\[/);return m?m[1].length:-1};
  while(i<n){
    const c=src[i];
    if(c==='\n'){line++;i++;continue}
    if(c===' '||c==='\t'||c==='\r'){i++;continue}
    if(c==='-'&&src[i+1]==='-'){
      const lb=src[i+2]==='['?longBracket(i+2):-1;
      if(lb>=0){const end=src.indexOf(']'+'='.repeat(lb)+']',i);const stop=end<0?n:end+lb+2;for(let k=i;k<stop;k++)if(src[k]==='\n')line++;i=stop;continue}
      while(i<n&&src[i]!=='\n')i++;continue}
    if(c==='"'||c==="'"){
      const l0=line;let k=i+1,txt='';
      while(k<n&&src[k]!==c&&src[k]!=='\n'){if(src[k]==='\\'){txt+=src[k]+(src[k+1]||'');if(src[k+1]==='\n')line++;k+=2;continue}txt+=src[k];k++}
      toks.push({t:'str',v:txt,line:l0});i=k+1;continue}
    if(c==='['){const lb=longBracket(i);if(lb>=0){const end=src.indexOf(']'+'='.repeat(lb)+']',i);const stop=end<0?n:end+lb+2;const l0=line;for(let k=i;k<stop;k++)if(src[k]==='\n')line++;toks.push({t:'str',v:'',line:l0,long:true});i=stop;continue}}
    if(/[A-Za-z_]/.test(c)){const m=src.slice(i).match(/^[A-Za-z_]\w*/)[0];toks.push({t:'name',v:m,line});i+=m.length;continue}
    if(/[0-9]/.test(c)||(c==='.'&&/[0-9]/.test(src[i+1]))){const m=src.slice(i).match(/^(0[xX][0-9a-fA-F_]*|0[bB][01_]*|[0-9][0-9_]*\.?[0-9_]*([eE][+-]?[0-9]+)?|\.[0-9]+([eE][+-]?[0-9]+)?)/)[0];toks.push({t:'num',v:m,line});i+=m.length;continue}
    const ops=['...','..=','..','==','~=','<=','>=','!=','&&','||','//','<<','>>','::','+=','-=','*=','/=','%=','^='];
    const o=ops.find(x=>src.startsWith(x,i));
    if(o){toks.push({t:'op',v:o,line});i+=o.length;continue}
    toks.push({t:'op',v:c,line});i++;
  }
  return toks;
}
const KW=new Set(['and','break','do','else','elseif','end','false','for','function','if','in','local','nil','not','or','repeat','return','then','true','until','while']);
function verifier51(src){
  const T=lexer(src),err=(tok,msg)=>({ligne:tok.line,msg});
  for(let k=0;k<T.length;k++){
    const a=T[k],p=T[k-1],nx=T[k+1];
    if(a.t==='op'){
      const v=a.v;
      if(['+=','-=','*=','/=','%=','^=','..='].includes(v)){
        let cible=p?p.v:'x';let j=k-1;
        if(p&&p.v===']'){let d=0;for(;j>=0;j--){if(T[j].v===']')d++;else if(T[j].v==='['){d--;if(d===0)break}}j--;}
        while(j>0&&T[j-1].v==='.'&&T[j-2]&&T[j-2].t==='name')j-=2;
        if(j>=0&&j<k)cible=T.slice(j,k).map(x=>x.t==='str'?JSON.stringify(x.v):x.v).join('');
        const opv=v.slice(0,-1);const droite=[];
        for(let q=k+1;q<T.length&&T[q].line===a.line&&!['end','else','elseif','then','do'].includes(T[q].v)&&T[q].v!==';';q++)droite.push(T[q].t==='str'?JSON.stringify(T[q].v):T[q].v);
        let expr=droite.join(' ').replace(/ ?([.:(\[]) ?/g,'$1').replace(/ ([)\],])/g,'$1').replace(/,(?! )/g,', ')||'...';
        if(droite.length>1&&(opv==='-'||opv==='*'||opv==='/'||opv==='^'))expr='('+expr+')';
        return err(a,`« ${v} » n'existe pas en Lua 5.1 (Kahlua) : c'est un raccourci du Luau de Roblox. Écris ${cible} = ${cible} ${opv} ${expr}`)}
      if(v==='!=')return err(a,`« != » n'existe pas en Lua : « différent de » s'écrit ~=`);
      if(v==='&&')return err(a,`« && » n'existe pas en Lua : écris and`);
      if(v==='||')return err(a,`« || » n'existe pas en Lua : écris or`);
      if(v==='!')return err(a,`« ! » n'existe pas en Lua : pour « non », écris not`);
      if(v==='//')return err(a,`Lua 5.1 (Kahlua) n'a pas de division entière « // » : écris math.floor(a / b)`);
      if(v==='&'||v==='|'||v==='<<'||v==='>>'||(v==='~'&&!(nx&&nx.v==='=')))return err(a,`Les opérateurs bit à bit (& | ~ << >>) n'existent pas en Lua 5.1 (Kahlua) : utilise des calculs (* 2, math.floor(x / 2), % 2)`);
      if(v==='`')return err(a,"Les accents graves (`texte {x}`) sont l'interpolation du Luau de Roblox. En Lua 5.1, colle les morceaux avec .. : \"texte \" .. x, ou utilise string.format(\"texte %s\", x)");
      if(v==='::')return err(a,`Les étiquettes ::nom:: (et goto) n'existent pas en Lua 5.1 (Kahlua) : utilise une condition if ... end ou une fonction`);
      if(v==='?'||v==='$'||v==='@')return err(a,`Caractère « ${v} » inattendu : il n'a pas de sens en Lua`);
    }
    if(a.t==='name'){
      if(a.v==='goto'&&nx&&nx.t==='name')return err(a,`goto n'existe pas en Lua 5.1 (Kahlua) : pour sauter la fin d'un tour de boucle, entoure la suite d'un if ... end`);
      if(a.v==='continue'&&(!nx||['end','else','elseif','until'].includes(nx.v)||nx.line>a.line||nx.v===';')&&!(nx&&nx.v==='='))return err(a,`continue n'existe pas en Lua 5.1 (Kahlua) : entoure la suite de la boucle d'un if ... end (ou utilise une fonction et return)`);
      if((a.v==='type'||a.v==='export')&&(!p||p.line<a.line)&&nx&&nx.t==='name'&&(a.v==='export'?nx.v==='type':(T[k+2]&&(T[k+2].v==='='||T[k+2].v==='<'))))return err(a,`Les déclarations de type (type X = ...) sont du Luau de Roblox : Lua 5.1 n'a pas de types à déclarer`);
      if(a.v==='local'){
        let j=k+1;if(T[j]&&T[j].v==='function')continue;
        while(T[j]&&T[j].t==='name'){if(T[j+1]&&T[j+1].v===':')return err(T[j+1],`Annotation de type Luau (local ${T[j].v}: ...) : en Lua 5.1, écris simplement local ${T[j].v} = ...`);if(T[j+1]&&T[j+1].v==='<')break;if(T[j+1]&&T[j+1].v===','){j+=2;continue}break}
      }
      if(a.v==='function'){
        let j=k+1;while(T[j]&&(T[j].t==='name'||T[j].v==='.'||T[j].v===':'))j++;
        if(T[j]&&T[j].v==='<')return err(T[j],`Les fonctions génériques (function f<T>) sont du Luau : Lua 5.1 n'a pas de types`);
        if(T[j]&&T[j].v==='('){let d=0;for(;j<T.length;j++){if(T[j].v==='(')d++;else if(T[j].v===')'){d--;if(d===0)break}else if(d===1&&T[j].v===':')return err(T[j],`Annotation de type Luau dans les paramètres : en Lua 5.1, écris seulement les noms des paramètres`)}
          if(T[j+1]&&T[j+1].v===':'&&T[j+1].line===T[j].line&&T[j+2]&&T[j+2].t==='name')return err(T[j+1],`Type de retour Luau (function f(): type) : Lua 5.1 n'a pas d'annotations de type`)}
      }
      if(a.v==='in'){
        let j=k+1;if(T[j]&&T[j].t==='name'&&!KW.has(T[j].v)){j++;while(T[j]&&T[j].v==='.'&&T[j+1]&&T[j+1].t==='name')j+=2;
          if(T[j]&&T[j].v==='do'){const nom=T.slice(k+1,j).map(x=>x.v).join('');return err(a,`En Lua 5.1, on ne parcourt pas une table directement (« in ${nom} do ») : écris in pairs(${nom}) do, ou in ipairs(${nom}) do pour une liste`)}}
      }
    }
    if(a.t==='num'){
      if(/^0[bB]/.test(a.v))return err(a,`Les nombres binaires (${a.v}) sont du Luau : en Lua 5.1, écris le nombre en décimal ou en hexadécimal (0x...)`);
      if(a.v.includes('_'))return err(a,`Le séparateur _ dans les nombres (${a.v}) est du Luau : en Lua 5.1, écris ${a.v.replace(/_/g,'')}`);
    }
    if(a.t==='str'&&/\\u\{/.test(a.v))return err(a,`L'échappement \\u{...} n'existe pas en Lua 5.1 : écris le caractère directement dans le texte`);
  }
  return null;
}

/* ---------- Fichiers d'un mod ---------- */
function decouper(code){
  const re=/^--!fichier[ \t]+(\S+)[ \t]*$/gm;const parts=[];let m,last=0,head=null,cur=null;
  while((m=re.exec(code))){
    const lignesAvant=code.slice(0,m.index).split('\n').length;
    if(cur)cur.text=code.slice(last,m.index);else head=code.slice(0,m.index);
    cur={chemin:m[1],ligne0:lignesAvant};parts.push(cur);last=m.index+m[0].length+1;
  }
  if(!cur)return{head:null,fichiers:[{chemin:'media/lua/client/atelier.lua',text:code,ligne0:0,seul:true}]};
  cur.text=code.slice(last);
  return{head:head&&head.trim()?head:null,fichiers:parts};
}
function classer(chemin){
  const c=chemin.replace(/\\/g,'/');const base=c.split('/').pop();
  if(/(^|\/)mod\.info$/.test(c))return{k:'modinfo'};
  if(/(^|\/)workshop\.txt$/.test(c))return{k:'workshop'};
  const i=c.indexOf('media/');if(i<0)return{k:'inconnu'};
  const rel=c.slice(i);const avant=c.slice(0,i).replace(/\/$/,'').split('/').pop()||'';
  const o={avant,rel};
  let m;
  if(rel==='media/registries.lua')return{...o,k:'lua',dossier:'registries',cle:'registries'};
  if((m=rel.match(/^media\/lua\/shared\/Translate\/([A-Z]{2,4})\/(.+)$/)))return{...o,k:'trad',langue:m[1],fichier:m[2]};
  if((m=rel.match(/^media\/lua\/(shared|client|server)\/(.+)\.lua$/)))return{...o,k:'lua',dossier:m[1],cle:m[2]};
  if(/^media\/lua\/[^/]+\.lua$/.test(rel))return{...o,k:'lua-mal'};
  if(rel==='media/sandbox-options.txt')return{...o,k:'sandbox'};
  if(/^media\/scripts\/.+\.txt$/.test(rel))return{...o,k:'script'};
  return{...o,k:'autre',base};
}

/* ---------- Scripts (media/scripts/*.txt, sandbox-options.txt) ---------- */
function parseZed(text){
  const src=text.replace(/\/\*[\s\S]*?\*\//g,m=>m.replace(/[^\n]/g,' '));
  let i=0;const n=src.length;const erreurs=[];
  const ligneDe=p=>src.slice(0,p).split('\n').length;
  function corps(ouvre){
    const b={props:{},lignes:[],blocs:[]};
    for(;;){
      while(i<n&&/[\s,]/.test(src[i]))i++;
      if(i>=n){if(ouvre!=null)erreurs.push({ligne:ligneDe(ouvre),msg:"accolade { ouverte ici mais jamais fermée"});return b}
      if(src[i]==='}'){if(ouvre==null){erreurs.push({ligne:ligneDe(i),msg:"accolade } en trop"});i++;continue}i++;return b}
      const d=i;while(i<n&&!'{}=,\n'.includes(src[i]))i++;
      let tete=src.slice(d,i).trim();let s=src[i];
      if(s==='\n'&&tete){let k=i;while(k<n&&/\s/.test(src[k]))k++;if(src[k]==='{'){i=k;s='{'}}
      if(s==='='){i++;const v0=i;while(i<n&&!',\n}'.includes(src[i]))i++;b.props[tete]=src.slice(v0,i).trim();if(!tete)erreurs.push({ligne:ligneDe(d),msg:"« = » sans nom de propriété devant"});continue}
      if(s==='{'){const o=i;i++;const [type,...reste]=tete.split(/\s+/);const c=corps(o);c.type=type;c.id=reste.join(' ');c.ligne=ligneDe(d);b.blocs.push(c);continue}
      if(tete)b.lignes.push({t:tete,ligne:ligneDe(d)});
      if(s===',')i++;
    }
  }
  const racine=corps(null);
  return{racine,erreurs};
}
const prop=(p,nom)=>{for(const k in p)if(k.toLowerCase()===nom.toLowerCase())return p[k];return undefined};
const num=v=>v==null||v===''||isNaN(+v)?v:+v;
function lireScripts(text,chemin,defs,notes){
  const {racine,erreurs}=parseZed(text);
  for(const e of erreurs)notes.push(['e',`${chemin}:${e.ligne}: ${e.msg}`]);
  const modules=racine.blocs.filter(b=>b.type==='module');
  if(!modules.length&&racine.blocs.length)notes.push(['w',`${chemin} : les blocs doivent être rangés dans un « module NomDuMod { ... } »`]);
  for(const mod of modules){
    const nomMod=mod.id;if(!/^\w+$/.test(nomMod))notes.push(['w',`${chemin}:${mod.ligne}: nom de module « ${nomMod} » invalide`]);
    for(const b of mod.blocs){
      if(b.type==='imports')continue;
      if(b.type==='item'){
        const it={module:nomMod,type:b.id};
        for(const [k,v] of Object.entries(b.props)){const cle=['ItemType','DisplayCategory','Weight','Icon','Tags','DisplayName','Type','HungerChange','ThirstChange','UnhappyChange','BoredomChange','Calories','ConditionMax','Tooltip','ReplaceOnUse','MaxDamage','MinDamage','DaysFresh','DaysTotallyRotten','UseDelta','StressChange','FatigueChange','EnduranceChange'].find(x=>x.toLowerCase()===k.toLowerCase())||k;it[cle]=num(v)}
        if(it.ItemType==null&&it.Type==null)notes.push(['w',`${chemin}:${b.ligne}: l'objet ${nomMod}.${b.id} n'a pas d'ItemType (exemple : ItemType = base:food)`]);
        if(it.DisplayName!=null)notes.push(['w',`${chemin}:${b.ligne}: DisplayName n'est plus lu depuis Build 42.12 : le nom de ${nomMod}.${b.id} vient de Translate/XX/ItemName.json`]);
        if(it.Weight==null)it.Weight=0.1;
        defs.items.push(it);continue}
      if(b.type==='craftRecipe'){
        const r={nom:b.id,time:num(prop(b.props,'time'))||50,category:prop(b.props,'category')||'',timedAction:prop(b.props,'timedAction')||'',Tags:prop(b.props,'Tags')||'',inputs:[],outputs:[]};
        const oc=prop(b.props,'OnCreate');if(oc)r.OnCreate=oc;
        const xp=prop(b.props,'xpAward');if(xp){r.xp={};for(const x of String(xp).split(';')){const [p,v]=x.split(':');if(p&&v)r.xp[p.trim()]=+v}}
        if(!r.Tags)notes.push(['w',`${chemin}:${b.ligne}: craftRecipe ${b.id} n'a pas de Tags (par exemple Tags = AnySurfaceCraft) : la recette n'apparaîtra dans aucun établi`]);
        for(const sb of b.blocs){
          if(!['inputs','outputs'].includes(sb.type))continue;
          for(const l of sb.lignes){
            const m=l.t.match(/^item\s+(\d+)\s+(.*)$/);if(!m){if(!/^-?fluid/.test(l.t))notes.push(['w',`${chemin}:${l.ligne}: ligne non comprise dans ${sb.type} : « ${l.t} »`]);continue}
            const e={n:+m[1]};let reste=m[2];
            const li=reste.match(/^\[([^\]]*)\]/);if(li){e.items=li[1].split(';').map(s=>s.trim()).filter(Boolean);reste=reste.slice(li[0].length)}
            const tg=reste.match(/tags\[([^\]]*)\]/);if(tg)e.tags=tg[1].split(';').map(s=>s.trim()).filter(Boolean);
            const md=reste.match(/mode:(\w+)/);if(md)e.mode=md[1].toLowerCase();
            if(sb.type==='outputs'){const it=(li?e.items[0]:reste.trim().split(/\s+/)[0]);e.item=it;if(!it)notes.push(['w',`${chemin}:${l.ligne}: sortie sans objet`]);r.outputs.push(e)}
            else{if(!e.items&&!e.tags){const one=reste.trim().split(/\s+/)[0];if(one)e.items=[one]}r.inputs.push(e)}
          }
        }
        if(!r.inputs.length)notes.push(['w',`${chemin}:${b.ligne}: craftRecipe ${b.id} n'a pas d'inputs`]);
        if(!r.outputs.length)notes.push(['w',`${chemin}:${b.ligne}: craftRecipe ${b.id} n'a pas d'outputs`]);
        defs.recettes.push(r);continue}
      if(b.type==='recipe'){notes.push(['w',`${chemin}:${b.ligne}: [B41] « recipe ${b.id} » : en Build 42, les recettes s'écrivent avec un bloc craftRecipe (inputs / outputs)`]);continue}
      if(b.type==='character_trait_definition'||b.type==='character_profession_definition'){
        const t={id:b.id,cout:num(prop(b.props,'Cost')),nom:prop(b.props,'UIName'),desc:prop(b.props,'UIDescription'),profession:String(prop(b.props,'IsProfessionTrait')).toLowerCase()==='true'};
        const xb=prop(b.props,'XPBoosts');if(xb){t.xp={};for(const x of String(xb).split(';')){const [p,v]=x.split('=');if(p&&v)t.xp[p.trim()]=+v}}
        if(!/^[a-z0-9_]+:[a-z0-9_]+$/.test(b.id))notes.push(['w',`${chemin}:${b.ligne}: identifiant « ${b.id} » : écris-le « espace:nom » en minuscules, comme dans registries.lua`]);
        (b.type==='character_trait_definition'?defs.traits:defs.metiers).push(t);continue}
      if(['model','sound','fluid','entity','evolvedrecipe','timedAction','vehicle','template'].includes(b.type))continue;
      notes.push(['w',`${chemin}:${b.ligne}: bloc « ${b.type} » non simulé par l'atelier (ignoré)`]);
    }
  }
}
function lireSandbox(text,chemin,defs,notes){
  const {racine,erreurs}=parseZed(text);
  for(const e of erreurs)notes.push(['e',`${chemin}:${e.ligne}: ${e.msg}`]);
  if(prop(racine.props,'VERSION')==null)notes.push(['w',`${chemin} : il manque la ligne « VERSION = 1, » en tête du fichier`]);
  for(const b of racine.blocs){
    if(b.type!=='option'){notes.push(['w',`${chemin}:${b.ligne}: seuls les blocs « option Mod.Nom { ... } » sont attendus`]);continue}
    const type=String(prop(b.props,'type')||'').toLowerCase();let def=prop(b.props,'default');
    if(!b.id.includes('.'))notes.push(['w',`${chemin}:${b.ligne}: nomme l'option « MonMod.${b.id} » pour éviter les conflits entre mods`]);
    if(!type)notes.push(['w',`${chemin}:${b.ligne}: option ${b.id} sans type (boolean, integer, double, string ou enum)`]);
    if(def==null)notes.push(['w',`${chemin}:${b.ligne}: option ${b.id} sans valeur par défaut (default = ...)`]);
    if(type==='boolean')def=String(def).toLowerCase()==='true';else if(['integer','double','enum'].includes(type))def=+def;
    const mn=num(prop(b.props,'min')),mx=num(prop(b.props,'max'));
    if(typeof def==='number'&&mn!=null&&mx!=null&&(def<mn||def>mx))notes.push(['w',`${chemin}:${b.ligne}: la valeur par défaut de ${b.id} (${def}) est hors de [${mn}, ${mx}]`]);
    defs.sandbox.push({nom:b.id,type,defaut:def,min:mn,max:mx,page:prop(b.props,'page'),trad:prop(b.props,'translation')});
  }
}
const FICHIERS_TRAD=['ItemName','UI','IG_UI','ContextMenu','Tooltip','Sandbox','Recipes','Moodles','Fluids','EvolvedRecipeName','Farming','Challenge','MultiStageBuild','Stash','SurvivalGuide','Entity','Attributes','DynamicRadio','Print','Recorded_Media'];
const PREFIXES={UI:'UI_',IG_UI:'IGUI_',ContextMenu:'ContextMenu_',Tooltip:'Tooltip_',Sandbox:'Sandbox_',Moodles:'Moodles_'};
function lireTrad(text,c,chemin,defs,notes,langues){
  let m;
  if((m=c.fichier.match(/^(\w+?)_([A-Z]{2,4})\.txt$/))){
    notes.push(['w',`${chemin} : [B41] format .txt — depuis Build 42.15, les traductions sont des fichiers .json sans code de langue (${m[1]}.json)`]);
    const ent={};for(const x of text.matchAll(/([\w.\-:]+)\s*=\s*"((?:[^"\\]|\\.)*)"/g))ent[x[1]]=x[2];
    langues.push({langue:c.langue,base:m[1],ent,b41:true});return}
  if(!(m=c.fichier.match(/^(\w+)\.json$/))){notes.push(['w',`${chemin} : fichier de traduction ignoré (attendu : Nom.json, par exemple UI.json)`]);return}
  const baseNom=m[1];
  if(baseNom.endsWith('_'+c.langue))notes.push(['w',`${chemin} : depuis 42.15, le nom du fichier ne contient plus la langue : écris ${baseNom.slice(0,-c.langue.length-1)}.json`]);
  if(!FICHIERS_TRAD.includes(baseNom))notes.push(['w',`${chemin} : le jeu ne lit que certains noms de fichiers (ItemName, UI, IG_UI, ContextMenu, Tooltip, Sandbox, Recipes...)`]);
  let ent;try{ent=JSON.parse(text)}catch(e){notes.push(['e',`${chemin} : JSON invalide (${e.message.replace(/^JSON\.parse: /,'')}) — vérifie les guillemets doubles et les virgules (pas de virgule après la dernière ligne)`]);return}
  if(!ent||typeof ent!=='object'||Array.isArray(ent)){notes.push(['e',`${chemin} : le fichier doit contenir un objet { "clé": "texte" }`]);return}
  const pre=PREFIXES[baseNom];
  for(const [k,v] of Object.entries(ent)){
    if(k==='$schema')continue;
    if(typeof v!=='string')notes.push(['w',`${chemin} : la valeur de « ${k} » doit être un texte`]);
    if(pre&&!k.startsWith(pre))notes.push(['w',`${chemin} : la clé « ${k} » devrait commencer par ${pre}`]);
    if(baseNom==='ItemName'&&!k.includes('.'))notes.push(['w',`${chemin} : clé « ${k} » : dans ItemName.json, la clé est le type complet de l'objet (Module.Objet)`]);
  }
  langues.push({langue:c.langue,base:baseNom,ent});
}
function lireModInfo(text,chemin,notes,c){
  const o={};for(const l of text.split('\n')){const m=l.match(/^\s*([\w]+)\s*=\s*(.*?)\s*$/);if(m)o[m[1]]=o[m[1]]&&m[1]==='description'?o[m[1]]+' '+m[2]:m[2]}
  if(!o.id)notes.push(['e',`${chemin} : il manque la ligne id=... (l'identifiant unique du mod)`]);
  else if(/\s/.test(o.id))notes.push(['w',`${chemin} : l'id « ${o.id} » ne doit pas contenir d'espace`]);
  if(!o.name)notes.push(['w',`${chemin} : il manque la ligne name=... (le nom affiché dans la liste des mods)`]);
  if(!/(^|\/)42(\.\d+)*\/mod\.info$/.test(chemin)&&chemin.includes('/'))notes.push(['w',`${chemin} : en Build 42, mod.info se range dans le dossier 42/ du mod (MonMod/42/mod.info)`]);
  return o;
}
function preparerMod(code){
  const {head,fichiers}=decouper(code);
  const defs={items:[],recettes:[],sandbox:[],traits:[],metiers:[],trad:{},noms:{},modinfo:null};
  const notes=[],lua=[],arbre=[],langues=[];
  if(head)lua.push({cle:'__atelier',nom:'atelier (mise en place)',src:head,dossier:'atelier',ligne0:0});
  let b41=false;
  for(const f of fichiers){
    const c=classer(f.chemin),court=f.seul?'atelier.lua':f.chemin.split('/').slice(-1)[0];
    arbre.push({chemin:f.chemin,k:c.k,seul:!!f.seul});
    if(c.avant&&!/^(common|42(\.\d+)*)$/.test(c.avant)&&f.chemin.indexOf('media/')>0)b41=true;
    if(c.k==='lua'){
      const v=verifier51(f.text);
      if(v){notes.push(['e',`${court}:${v.ligne}: ${v.msg}`]);arbre[arbre.length-1].ko=true;continue}
      lua.push({cle:c.cle,nom:court,src:f.text,dossier:c.dossier,chemin:f.chemin});
    }else if(c.k==='lua-mal')notes.push(['w',`${f.chemin} : un fichier .lua doit être dans media/lua/shared, media/lua/client ou media/lua/server (sinon le jeu l'ignore)`]);
    else if(c.k==='script')lireScripts(f.text,court,defs,notes);
    else if(c.k==='sandbox')lireSandbox(f.text,court,defs,notes);
    else if(c.k==='trad')lireTrad(f.text,c,c.rel.replace('media/lua/shared/',''),defs,notes,langues);
    else if(c.k==='modinfo')defs.modinfo=lireModInfo(f.text,f.chemin,notes,c);
    else if(c.k==='workshop'){}
    else if(c.k==='inconnu')notes.push(['w',`${f.chemin} : emplacement inconnu (un mod range ses fichiers dans media/, et mod.info dans 42/)`]);
  }
  if(b41)notes.push(['w',`Structure Build 41 : en Build 42, le dossier media/ se range dans common/ (ou 42/), à côté de 42/mod.info`]);
  // langue de l'atelier : français, avec l'anglais (EN) en repli, comme le jeu
  const ordre=l=>l.langue==='EN'?0:l.langue==='FR'?1:2;
  for(const l of langues.sort((a,b)=>ordre(a)-ordre(b))){
    if(ordre(l)>1)continue;
    for(const [k,v] of Object.entries(l.ent)){
      if(k==='$schema')continue;
      if(l.base==='ItemName'){defs.noms[l.b41?k.replace(/^ItemName_/,''):k]=String(v)}
      else defs.trad[k]=String(v);
    }
  }
  const rang={registries:0,atelier:1,shared:2,client:3,server:4};
  lua.sort((a,b)=>rang[a.dossier]-rang[b.dossier]||(a.dossier==='atelier'?0:a.cle.toLowerCase()<b.cle.toLowerCase()?-1:1));
  return{lua,defs,notes,arbre};
}

/* ---------- Pont Fengari ---------- */
function Engine(F,simu){
  const {lua,lauxlib,lualib}=F,S=F.to_luastring;
  let L=null,budget=0,gel=false;
  const api={out:[],errs:0,onOut:null,arbre:[]};
  const str=i=>lua.lua_type(L,i)===lua.LUA_TSTRING?lua.lua_tojsstring(L,i):'(erreur sans message)';
  function push(k,t,s){api.out.push({k,t,s});if(k==='e')api.errs++;if(api.onOut)api.onOut(k,t,s)}
  function pushJS(v){
    if(v==null)lua.lua_pushnil(L);
    else if(typeof v==='string')lua.lua_pushstring(L,S(v));
    else if(typeof v==='number')lua.lua_pushnumber(L,v);
    else if(typeof v==='boolean')lua.lua_pushboolean(L,v);
    else if(Array.isArray(v)){lua.lua_createtable(L,v.length,0);v.forEach((x,i)=>{pushJS(x);lua.lua_rawseti(L,-2,i+1)})}
    else{lua.lua_createtable(L,0,0);for(const [k,x] of Object.entries(v)){if(x===undefined)continue;pushJS(x);lua.lua_setfield(L,-2,S(k))}}
  }
  function exec(src,name){
    budget=0;const b=S(src);
    if(lauxlib.luaL_loadbuffer(L,b,b.length,S(name))!==lua.LUA_OK){const m=str(-1);lua.lua_settop(L,0);return m}
    if(lua.lua_pcall(L,0,0,0)!==lua.LUA_OK){const m=str(-1);lua.lua_settop(L,0);return m}
    return null;
  }
  api.exec=exec;
  api.call=(fn,...args)=>{
    if(!L)return null;
    budget=0;lua.lua_settop(L,0);lua.lua_getglobal(L,S(fn));
    for(const a of args)pushJS(a);
    if(lua.lua_pcall(L,args.length,1,0)!==lua.LUA_OK){const m=str(-1);lua.lua_settop(L,0);push('e',api.get('__now')||0,m);return null}
    const t=lua.lua_type(L,-1);
    const v=t===lua.LUA_TSTRING?lua.lua_tojsstring(L,-1):t===lua.LUA_TNUMBER?lua.lua_tonumber(L,-1):t===lua.LUA_TBOOLEAN?lua.lua_toboolean(L,-1):null;
    lua.lua_settop(L,0);return v;
  };
  api.json=(fn,...args)=>{const s=api.call(fn,...args);try{return s?JSON.parse(s):null}catch(e){return null}};
  api.reset=()=>{
    L=lauxlib.luaL_newstate();lualib.luaL_openlibs(L);
    api.out=[];api.errs=0;gel=false;
    lua.lua_register(L,S('__jsout'),L=>{push(lua.lua_tojsstring(L,1),lua.lua_tonumber(L,2),lua.lua_type(L,3)===lua.LUA_TSTRING?lua.lua_tojsstring(L,3):'');return 0});
    lua.lua_register(L,S('__gele'),L=>{lua.lua_pushboolean(L,gel);return 1});
    lua.lua_sethook(L,L2=>{if(++budget>3000){budget=0;gel=true;lauxlib.luaL_error(L2,S("Project Zomboid est figé : une boucle ne s'arrête jamais (boucle infinie ?). Dans le vrai jeu, il faudrait le fermer de force."))}},lua.LUA_MASKCOUNT,1000);
    const e=exec(simu,'=simulateur');if(e)throw new Error(e);
  };
  api.gele=()=>gel;
  api.start=(code,limit,sauvegarde)=>{
    const mod=preparerMod(code);api.arbre=mod.arbre;api.mod=mod;
    for(const [k,s] of mod.notes)push(k,0,s);
    lua.lua_settop(L,0);lua.lua_getglobal(L,S('__start'));
    pushJS(mod.lua.map(f=>({cle:f.cle,nom:f.nom,src:f.src,dossier:f.dossier})));
    lua.lua_pushnumber(L,limit==null?60:limit);
    pushJS(sauvegarde||null);
    pushJS(mod.defs);
    budget=0;
    if(lua.lua_pcall(L,4,0,0)!==lua.LUA_OK){push('e',0,str(-1));lua.lua_settop(L,0);return false}
    return true;
  };
  api.sauverRecharger=(code,limit)=>{
    const s=api.call('__sauver');const out=api.out;
    api.reset();api.out=out;
    return api.start(code,limit==null?0:limit,s);
  };
  api.get=n=>{lua.lua_getglobal(L,S(n));const t=lua.lua_type(L,-1);const v=t===lua.LUA_TSTRING?lua.lua_tojsstring(L,-1):t===lua.LUA_TBOOLEAN?lua.lua_toboolean(L,-1):t===lua.LUA_TNUMBER?lua.lua_tonumber(L,-1):null;lua.lua_pop(L,1);return v};
  api.ready=()=>!!L;
  return api;
}
if(typeof module!=='undefined')module.exports={Engine,verifier51,preparerMod,lexer};
