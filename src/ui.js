{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const L_=id=>LESSONS.find(l=>l.id===id);
const ids=m=>LESSONS.filter(l=>l.mod===m).map(l=>l.id);
const BASES=ids('Les bases du Lua'),PZ=ids('Modder Project Zomboid'),INTER=ids('Lua intermédiaire'),AVANCE=ids('Lua avancé'),MODAV=ids('Modding avancé'),PROJETS=ids('Projets guidés');
const LEVELS=[
 {id:'deb-',g:'deb',s:'−',v:'-',t:'Débutant −',d:"Je n'ai jamais programmé de ma vie."},
 {id:'deb=',g:'deb',s:'=',v:'=',t:'Débutant =',d:"Je connais quelques notions de programmation ou j'ai déjà un peu codé, mais je ne connais rien au Lua."},
 {id:'deb+',g:'deb',s:'+',v:'+',t:'Débutant +',d:"Je connais déjà un langage de programmation ou plus, mais je ne connais rien au Lua."},
 {id:'int-',g:'int',s:'−',v:'-',t:'Intermédiaire −',d:"Je connais un peu le Lua, mais peu la programmation en général."},
 {id:'int=',g:'int',s:'=',v:'=',t:'Intermédiaire =',d:"Je connais un peu le Lua et quelques bases de programmation."},
 {id:'int+',g:'int',s:'+',v:'+',t:'Intermédiaire +',d:"Je connais un peu le Lua et au moins un autre langage de programmation."},
 {id:'avance',g:'adv',s:'A',v:'=',t:'Avancé',d:"Je connais déjà bien le Lua."},
 {id:'expert',g:'adv',s:'E',v:'+',t:'Expert',d:"Je connais bien le Lua et au moins un autre langage de programmation."}];
const GROUPS={deb:['Débutant',"Toutes les bases du Lua pas à pas, puis le modding de Project Zomboid, le Lua intermédiaire et avancé, le modding avancé et les projets guidés."],int:['Intermédiaire',"Un rappel rapide des bases, puis le modding de Project Zomboid, le Lua intermédiaire et avancé, le modding avancé et les projets guidés."],adv:['Avancé et expert',"Un rappel rapide de tout le reste, puis les concepts avancés du Lua, le modding avancé et les projets guidés."]};
const ETITLE={'-':'En clair','=':"L'essentiel",'+':'En bref'};
const VTITLE={'-':'Vocabulaire et rappels','=':'Vocabulaire du programmeur','+':'Pour les développeurs'};
const VDESC={'-':'Vocabulaire de base de la programmation, avec des rappels à chaque leçon.','=':'Vocabulaire de programmation plus poussé, et quelques rappels.','+':'Vocabulaire avancé et comparaisons avec les autres langages.'};
function pathOf(lv){
  if(!lv)return[];
  if(lv.g==='deb')return(lv.v==='-'?['programmer']:[]).concat(BASES,PZ,INTER,AVANCE,MODAV,PROJETS);
  if(lv.g==='int')return['rappel-bases'].concat(PZ,INTER,AVANCE,MODAV,PROJETS);
  return['rappel-bases','rappel-pz'].concat(AVANCE,MODAV,PROJETS);
}
const KEY='atelierSurvivant.v1'; // clé gardée pour conserver la progression déjà enregistrée
let st={done:{},drafts:{},level:null,last:null};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s==='object')st={done:s.done||{},drafts:s.drafts||{},level:s.level||null,last:s.last||null}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const level=()=>LEVELS.find(l=>l.id===st.level)||null;
let cur=null,E=null,ran=false;
const ed=$('#code'),gut=$('#gut'),out=$('#out'),app=$('.app');
try{E=Engine(window.fengari,$('#simu').textContent)}catch(e){E=null}

const KAHLUA=" (Dans console.txt, Kahlua l'écrit : « attempted index: … of non-table: null ».)";
const HINTS=[
 [/attempt to index a nil value(?: \((\w+) '([^']+)'\))?/,m=>`« ${m[2]||'cette valeur'} » vaut nil : l'objet n'existe pas (encore), ou son nom est mal écrit. Au chargement d'un fichier, getPlayer() renvoie nil : attends Events.OnGameStart.`+KAHLUA],
 [/attempt to call a nil value \(method '([^']+)'\)/,m=>`La méthode « ${m[1]} » n'existe pas sur cet objet : vérifie l'orthographe et les majuscules (getInventory, getStats...). (Kahlua : « Object tried to call nil ».)`],
 [/attempt to call a nil value(?: \((\w+) '([^']+)'\))?/,m=>`« ${m[2]||'cette fonction'} » n'existe pas : vérifie l'orthographe et les majuscules, et que le fichier qui la définit est chargé avant. (Kahlua : « Object tried to call nil ».)`],
 [/attempt to call a table value/,()=>`Tu appelles une table comme une fonction : il lui faudrait une métaméthode __call.`],
 [/attempt to perform arithmetic on a (\w+) value/,m=>`Calcul impossible avec une valeur de type ${m[1]}${m[1]==='nil'?' : la variable existe-t-elle ? (valeur par défaut : x = x or 0)':m[1]==='table'?' (il manque peut-être une métaméthode comme __add)':''}.`],
 [/attempt to concatenate a (\w+) value/,m=>`Impossible de coller (..) une valeur ${m[1]}${m[1]==='nil'?' : la variable existe-t-elle ?':' : transforme-la avec tostring(...)'}.`],
 [/attempt to compare/,()=>`Comparaison impossible entre ces deux types (un nombre et un texte, par exemple) : utilise tonumber(...).`],
 [/number has no integer representation/,()=>`Kahlua accepterait ce nombre à virgule ; ici, arrondis-le avec math.floor(x).`],
 [/'end' expected/,()=>`Il manque un « end » pour fermer un if, une boucle ou une fonction.`],
 [/'then' expected/,()=>`Après la condition d'un if, il faut écrire « then ».`],
 [/'do' expected/,()=>`Après un for ou un while, il faut écrire « do ».`],
 [/'\)' expected/,()=>`Il manque une parenthèse fermante.`],
 [/unfinished string/,()=>`Un texte n'est pas fermé : il manque un guillemet.`],
 [/'=' expected/,()=>`Lua attendait un « = » : cette ligne n'est pas une instruction valide.`],
 [/est figé/,()=>`Une boucle while sans fin bloque tout le jeu : dans un mod, on répète une action avec un événement (EveryOneMinute, OnTick), jamais avec while true.`],
 [/unexpected symbol|syntax error/,()=>`Erreur de syntaxe : un caractère est en trop ou manquant (guillemet, parenthèse, virgule…).`]];
const DEBUT=9*60;
const fmtT=t=>{if(t==null)return'';const m=DEBUT+Math.floor(t),j=Math.floor(m/1440)+1,h=Math.floor(m%1440/60),mi=m%60;return`J${j} ${String(h).padStart(2,'0')}:${String(mi).padStart(2,'0')}`};
let nLines=0;
function line(k,t,s){
  if(nLines===0)out.innerHTML='';
  if(++nLines>600){if(nLines===601)line2('w','','Sortie limitée à 600 lignes.');return}
  line2(k,fmtT(t),s);
  if(k==='e'){for(const [re,f] of HINTS){const m=s.match(re);if(m){line2('h','','→ '+f(m));break}}}
}
function line2(k,t,s){const d=document.createElement('div');d.className=k==='p'?'':k;const i=document.createElement('i');i.textContent=t;const sp=document.createElement('span');sp.textContent=s;d.append(i,sp);out.append(d);out.scrollTop=out.scrollHeight}
function clearOut(msg){nLines=0;out.innerHTML=`<div class="empty">${msg||'Clique sur Exécuter pour lancer ton mod.'}</div>`}
if(E)E.onOut=line;

function syncGut(){const n=ed.value.split('\n').length;let s='';for(let i=1;i<=n;i++)s+=i+'\n';gut.textContent=s;gut.scrollTop=ed.scrollTop}
ed.addEventListener('scroll',()=>{gut.scrollTop=ed.scrollTop});
ed.addEventListener('input',()=>{syncGut();if(cur){st.drafts[cur.id]=ed.value;save()}});
ed.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run(!!(cur&&cur.x));return}
  if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();document.execCommand('insertText',false,'  ')||ins('  ')}
  if(e.key==='Enter'&&!e.ctrlKey&&!e.metaKey&&!e.isComposing){const b=ed.value.slice(0,ed.selectionStart);const ln=b.slice(b.lastIndexOf('\n')+1);let ind=ln.match(/^\s*/)[0];if(/^\s*(if|for|while|local function|function|elseif|else|repeat)\b.*$|(\bthen|\bdo|function\s*\([^)]*\)|\{)\s*$/.test(ln)&&!/\bend\s*\)?\s*$/.test(ln))ind+='  ';e.preventDefault();document.execCommand('insertText',false,'\n'+ind)||ins('\n'+ind)}
});
function ins(t){const a=ed.selectionStart,b=ed.selectionEnd;ed.value=ed.value.slice(0,a)+t+ed.value.slice(b);ed.selectionStart=ed.selectionEnd=a+t.length;ed.dispatchEvent(new Event('input'))}
function setCode(c){ed.value=c;syncGut();if(cur){st.drafts[cur.id]=c;save()}}

function renderTop(){
  const lv=level(),path=pathOf(lv).map(L_).filter(l=>l&&l.x);
  const n=path.filter(l=>st.done[l.id]).length;
  $('#lvl').textContent=lv?`Niveau : ${lv.t} · changer`:'Choisir mon niveau';
  $('#prog').textContent=lv?`${n} / ${path.length} leçons`:'';
  $('#studs').innerHTML=path.map(l=>`<li class="${st.done[l.id]?'on':''}" title="${esc(l.t)}"></li>`).join('');
  const p=pathOf(lv);
  let mod='',h='';
  p.forEach((id,i)=>{const l=L_(id);if(l.mod!==mod)h+=`<h3>${esc(mod=l.mod)}</h3>`;h+=item(l,i+1,'')});
  const rest=LESSONS.filter(l=>!p.includes(l.id)&&l.x);
  if(lv&&rest.length)h+=`<details${rest.includes(cur)?' open':''}><summary>Autres leçons (facultatives)</summary>${rest.map(l=>item(l,'•','opt')).join('')}</details>`;
  h+=`<h3>Outils</h3><button data-id="projets" ${cur==='projets'||(cur&&cur.proj)?'aria-current="page"':''}><span class="n">★</span>Bibliothèque de mods</button>`+item(L_('bac-a-sable'),'∞','')+`<button data-id="lexique" ${cur==='lexique'?'aria-current="page"':''}><span class="n">Az</span>Lexique</button><button data-id="niveau" ${cur==='niveau'?'aria-current="page"':''}><span class="n">⚙</span>Changer de niveau</button>`;
  $('#toc').innerHTML=h;
}
const item=(l,n,cls)=>`<button data-id="${l.id}" class="${st.done[l.id]?'done ':''}${cls}" ${l===cur?'aria-current="page"':''}><span class="n">${n}</span>${esc(l.t)}</button>`;
const LEGAL=`<p class="legal">Site d'apprentissage non officiel, sans lien avec The Indie Stone. Project Zomboid est une marque de The Indie Stone. Les noms de fonctions, d'événements et de fichiers cités sont ceux du jeu (Build 42.22, version stable en décembre 2026).</p>`;

function resetBench(){
  setRealtime(false);$('.bench').classList.remove('big');app.classList.remove('bigview');$('#vBig').textContent='Agrandir';
  clearOut();ran=false;simOn(false);etat=null;carte=null;sel=null;cam.z=null;cam.x=0;cam.y=0;fermerMenu();
  $('#tree').innerHTML='<em>L\'inventaire s\'affiche après l\'exécution.</em>';showProps();draw();$('#clock').textContent='';
  $('#hud').hidden=true;$('#horloge').hidden=true;$('#ecran').innerHTML='';
  const bt=(cur&&(cur.boutons||(cur.proj&&cur.proj.boutons)))||[];
  $('#xtra').innerHTML=bt.map((b,i)=>`<button class="btn sm sim xb" data-k="${i}" disabled>${esc(b.t)}</button>`).join('');
}
function setHash(h){if(location.hash.slice(1)!==h)history.replaceState(null,'','#'+h)}

function showLevels(){
  cur='niveau';app.classList.add('solo');
  const lv=level();
  $('#lesson').innerHTML=`<p class="mod">Ton parcours</p><h2>Quel est ton niveau ?</h2>
  <p>Choisis la description qui te ressemble le plus. Ton niveau décide des leçons de ton parcours et du vocabulaire qui les accompagne. Tu peux en changer à tout moment, et tes exercices réussis sont conservés.</p>
  <div class="groups">${Object.entries(GROUPS).map(([g,[t,d]])=>`<section class="group"><h3>${t}</h3><p>${d}</p><div class="cards">${LEVELS.filter(l=>l.g===g).map(l=>{const p=pathOf(l);return`<button class="card" data-level="${l.id}" aria-pressed="${lv&&lv.id===l.id}"><b><span class="sig">${l.s}</span>${esc(l.t)}</b><span class="sub">${esc(l.d)}</span><span class="plan">${p.length} leçons · ${esc(VTITLE[l.v].toLowerCase())}</span></button>`}).join('')}</div></section>`).join('')}</div>
  <div class="voc" style="margin-top:28px"><h3>Comment lire les niveaux</h3><dl><dt>− , = , +</dt><dd>Ton expérience de la programmation en général. ${esc(VDESC['-'])} ${esc(VDESC['='])} ${esc(VDESC['+'])}</dd><dt>Débutant, Intermédiaire, Avancé</dt><dd>Ta connaissance du Lua : toutes les bases en détail, les bases en rappel express, ou tout le reste en rappel express. Tous les parcours mènent aux mêmes notions de modding et aux mêmes projets guidés. La bibliothèque de mods est ouverte à tous.</dd><dt>Même contenu, expliqué autrement</dt><dd>Chaque leçon commence par une explication adaptée à ton niveau (« En clair », « L'essentiel » ou « En bref ») et se termine par son vocabulaire. Les leçons hors de ton parcours restent ouvertes dans « Autres leçons ».</dd><dt>Le simulateur</dt><dd>Ton code tourne dans un Lua 5.1 qui se comporte comme Kahlua, l'interpréteur de Project Zomboid, avec une version simplifiée de l'API du jeu : événements, joueur, inventaire, ModData, menus clic droit, actions chronométrées, fenêtres ISUI et commandes multijoueur. Pour tout le reste, direction le vrai jeu en mode -debug.</dd></dl></div>${LEGAL}`;
  renderTop();setHash('niveau');window.scrollTo({top:0});
}
function showLexique(){
  cur='lexique';app.classList.add('solo');
  const lv=level()||LEVELS[1],v=lv.v,seen=new Set(),rows=[];
  const order=pathOf(lv).concat(LESSONS.map(l=>l.id).filter(id=>!pathOf(lv).includes(id)));
  for(const id of order){const tier=VOC[id]&&VOC[id][v];if(!tier)continue;for(const [t,d] of tier){if(t.startsWith('Rappel')||seen.has(t.toLowerCase()))continue;seen.add(t.toLowerCase());rows.push({t,d,l:L_(id),inPath:pathOf(lv).includes(id)})}}
  rows.sort((a,b)=>a.t.localeCompare(b.t,'fr',{sensitivity:'base'}));
  $('#lesson').innerHTML=`<p class="mod">Outils · ${esc(lv.t)}</p><h2>Lexique</h2><p>Tous les mots du parcours ${esc(lv.t)}, de A à Z, au niveau « ${esc(VTITLE[v])} ». Les mots des leçons facultatives sont marqués d'un rond.</p>
  <dl class="lex">${rows.map(r=>`<div><dt>${esc(r.t)}${r.inPath?'':' ◦'}</dt><dd>${esc(r.d)} <small>— <a href="#${r.l.id}">${esc(r.l.t)}</a></small></dd></div>`).join('')}</dl>${LEGAL}`;
  renderTop();setHash('lexique');window.scrollTo({top:0});
}
const NIVCLS={Facile:'f',Moyen:'m',Difficile:'d',Expert:'x'};
function kindOf(ch){
  if(/mod\.info$/.test(ch))return['info','mod.info'];
  if(/registries\.lua$/.test(ch))return['reg','Registre'];
  if(/\/lua\/client\//.test(ch))return['client','Lua client'];
  if(/\/lua\/server\//.test(ch))return['server','Lua serveur'];
  if(/\/Translate\//.test(ch))return['trad','Traduction'];
  if(/\/lua\/shared\//.test(ch))return['shared','Lua partagé'];
  if(/sandbox-options\.txt$/.test(ch))return['script','Options'];
  if(/\/scripts\//.test(ch))return['script','Script'];
  return['info','Fichier'];
}
function arbreTexte(files,racine){
  const tree={};for(const f of files){let n=tree;for(const p of f.chemin.split('/')){n[p]=n[p]||{};n=n[p]}}
  const lignes=[];const walk=(n,pre)=>{const ks=Object.keys(n);ks.forEach((k,i)=>{const last=i===ks.length-1;const kids=Object.keys(n[k]).length;lignes.push(pre+(last?'└── ':'├── ')+k+(kids?'/':''));if(kids)walk(n[k],pre+(last?'    ':'│   '))})};
  walk(tree,'');return`Zomboid/mods/\n`+lignes.join('\n');
}
function showBiblio(){
  cur='projets';app.classList.add('solo');
  const cats=[...new Set(BIBLIO.map(p=>p.cat))];
  const liste=BIBLIO.filter(p=>(filtre==='Tous'||p.niv===filtre)&&(filtreCat==='Toutes'||p.cat===filtreCat));
  $('#lesson').innerHTML=`<p class="mod">Outils</p><h2>Bibliothèque de mods</h2>
  <p>Des mods complets, du plus simple au plus complexe, à installer tels quels ou à utiliser comme base pour t'entraîner. Chaque projet donne tous ses fichiers avec leur chemin exact dans le dossier du mod (structure Build 42), se teste directement dans l'atelier, et propose des défis pour aller plus loin.</p>
  <div class="filtres" role="group" aria-label="Filtrer par difficulté">${['Tous'].concat(NIVEAUX_PROJET).map(n=>`<button class="btn sm" data-filtre="${n}" aria-pressed="${filtre===n}">${n}${n==='Tous'?'':' ('+BIBLIO.filter(p=>p.niv===n).length+')'}</button>`).join('')}</div>
  <div class="filtres" role="group" aria-label="Filtrer par catégorie">${['Toutes'].concat(cats).map(c=>`<button class="btn sm" data-cat="${esc(c)}" aria-pressed="${filtreCat===c}">${esc(c)}${c==='Toutes'?'':' ('+BIBLIO.filter(p=>p.cat===c).length+')'}</button>`).join('')}</div>
  ${liste.length?'':'<p>Aucun projet pour ces filtres.</p>'}
  ${NIVEAUX_PROJET.filter(n=>liste.some(p=>p.niv===n)).map(n=>`<section class="group"><h3><span class="badge ${NIVCLS[n]}">${n}</span></h3><div class="cards">${liste.filter(p=>p.niv===n).map(p=>{const nb=p.files.length;return`<button class="card" data-id="proj-${p.id}"><b>${esc(p.t)}</b><span class="sub">${esc(p.d)}</span><span class="plan">${esc(p.cat)} · ${nb} fichier${nb>1?'s':''} · ${p.defis.length} défis</span></button>`}).join('')}</div></section>`).join('')}${LEGAL}`;
  renderTop();setHash('projets');
}
function showProjet(pid,scroll){
  const p=BIBLIO.find(x=>x.id===pid),i=BIBLIO.indexOf(p),prev=BIBLIO[i-1],next=BIBLIO[i+1];
  app.classList.remove('solo');
  cur={id:'proj-'+p.id,proj:p,ex:assemblerProjet(p)};
  $('#lesson').innerHTML=`<p class="mod"><a href="#projets">Bibliothèque de mods</a> · ${esc(p.cat)}</p><h2>${esc(p.t)}</h2>
  <p class="chips"><span class="badge ${NIVCLS[p.niv]}">${p.niv}</span>${p.apprend.map(id=>L_(id)).filter(Boolean).map(l=>`<a class="chip" href="#${l.id}">${esc(l.t)}</a>`).join('')}</p>
  <p class="lead">${esc(p.d)}</p>${p.h}
  <h3 class="sec">Les fichiers du mod</h3>
  <p>Crée ce dossier dans <code>Zomboid/mods/</code> (dans ton dossier utilisateur), avec exactement ces noms, puis colle le code de chaque fichier. Ajoute une image <code>poster.png</code> (256 × 256 pixels) à côté de <code>mod.info</code>.</p>
  <div class="arbre">${esc(arbreTexte(p.files))}</div>
  ${p.files.map((f,k)=>{const [kc,kl]=kindOf(f.chemin);return`<div class="ex file"><div class="hd"><span><span class="kind ${kc}">${kl}</span> <span class="chemin">${esc(f.chemin)}</span></span><button class="btn sm" data-copy="${k}">Copier</button></div><pre>${esc(f.code)}</pre></div>`}).join('')}
  <h3 class="sec">Essayer dans l'atelier</h3>
  <p>L'éditeur contient tout le mod : chaque fichier commence par une ligne <code>--!fichier chemin</code>, que l'atelier utilise pour le ranger au bon endroit${p.setup?', avec en tête une petite mise en place propre à l\'atelier':''}. Clique sur <b>Exécuter</b>, puis : ${p.essai}</p>
  <p><button class="btn" id="reset">Recharger le projet dans l'éditeur</button></p>
  <h3 class="sec">Pour t'entraîner</h3>
  <ol class="defis">${p.defis.map(d=>`<li>${d}</li>`).join('')}</ol>
  <div class="pager">${prev?`<button class="btn" data-id="proj-${prev.id}">← ${esc(prev.t)}</button>`:'<span></span>'}${next?`<button class="btn go" data-id="proj-${next.id}">${esc(next.t)} →</button>`:''}</div>${LEGAL}`;
  ed.value=st.drafts[cur.id]??cur.ex;syncGut();
  resetBench();renderTop();setHash(cur.id);
  if(scroll)window.scrollTo({top:0});
}
function copier(b){
  const f=cur&&cur.proj&&cur.proj.files[+b.dataset.copy];if(!f)return;
  const pre=b.closest('.ex').querySelector('pre');
  const ok=()=>{b.textContent='Copié !';setTimeout(()=>b.textContent='Copier',1600)};
  const repli=()=>{try{getSelection().selectAllChildren(pre)}catch(e){}b.textContent='Sélectionné : Ctrl + C'};
  try{navigator.clipboard.writeText(f.code).then(ok,repli)}catch(e){repli()}
}
function show(id,scroll){
  if(id==='niveau')return showLevels();
  if(id==='lexique')return showLexique();
  if(id==='projets')return showBiblio();
  if(id&&id.startsWith('proj-')&&BIBLIO.some(p=>'proj-'+p.id===id))return showProjet(id.slice(5),scroll);
  app.classList.remove('solo');
  cur=L_(id)||L_(pathOf(level())[0])||LESSONS[0];
  st.last=cur.id;save();
  const lv=level(),path=pathOf(lv),pi=path.indexOf(cur.id);
  const seq=pi>=0?path:LESSONS.map(l=>l.id);const si=seq.indexOf(cur.id);
  const prev=L_(seq[si-1]),next=L_(seq[si+1]);
  const x=cur.x,v=(lv||LEVELS[1]).v,vt=VOC[cur.id]&&VOC[cur.id][v];
  const ex1=EXPL[cur.id]&&EXPL[cur.id][v];
  $('#lesson').innerHTML=`<p class="mod">${esc(cur.mod)}${pi>=0?' · leçon '+(pi+1)+' sur '+path.length:x?' · leçon facultative':''}</p><h2>${esc(cur.t)}</h2>
  ${ex1?`<aside class="idee"><b>${ETITLE[v]}</b><p>${ex1}</p></aside>`:''}${cur.h}
  ${vt?`<aside class="voc"><h3>${VTITLE[v]}</h3><dl>${vt.map(([t,d])=>`<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl></aside>`:''}
  <div class="ex"><div class="hd">Exemple<button class="btn sm" id="loadEx">Charger dans l'éditeur</button></div><pre>${esc(cur.ex)}</pre></div>
  ${x?`<div class="exo"><h3>À toi de jouer</h3><p>${x.c}</p>
   <div class="row"><button class="btn go" id="check">Vérifier mon code</button><button class="btn" id="hint">Indice</button><button class="btn" id="showSol">Solution</button></div>
   <div class="tip" id="tipBox" hidden>${x.ind}</div>
   <div id="solBox" hidden><div class="ex"><div class="hd">Solution<button class="btn sm" id="loadSol">Mettre dans l'éditeur</button></div><pre>${esc(x.sol)}</pre></div></div>
   <div class="res" id="res" role="status"></div></div>`:''}
  <div class="pager">${prev?`<button class="btn" data-id="${prev.id}">← ${esc(prev.t)}</button>`:'<span></span>'}${next?`<button class="btn go" data-id="${next.id}">${esc(next.t)} →</button>`:''}</div>${LEGAL}`;
  ed.value=st.drafts[cur.id]??(x?x.code:cur.ex);syncGut();
  resetBench();renderTop();setHash(cur.id);
  if(scroll)window.scrollTo({top:0});
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!e.target.closest('#menu'))fermerMenu();
  if(!b)return;
  if(b.closest('#menu')||b.closest('#ecran'))return;
  if(b.dataset.level){st.level=b.dataset.level;save();const p=pathOf(level());show(p.find(id=>!st.done[id])||p[0],true);return}
  if(b.dataset.id){show(b.dataset.id,true);return}
  if(b.dataset.filtre){filtre=b.dataset.filtre;showBiblio();return}
  if(b.dataset.cat){filtreCat=b.dataset.cat;showBiblio();return}
  if(b.dataset.copy!=null){copier(b);return}
  if(b.dataset.fab){if(E&&ran){E.call('__fabriquer',b.dataset.fab);refreshWorld()}return}
  switch(b.id){
    case 'loadEx':setCode(cur.ex);ed.focus();break;
    case 'loadSol':setCode(cur.x.sol);break;
    case 'hint':$('#tipBox').hidden=!$('#tipBox').hidden;break;
    case 'showSol':$('#solBox').hidden=!$('#solBox').hidden;break;
    case 'check':run(true);break;
    case 'run':run(false);break;
    case 'reset':if(cur&&cur.id)setCode(cur.x?cur.x.code:cur.ex);break;
    case 'clear':clearOut(' ');break;
    case 'reload':if(E&&ran){const was=!!rtTimer;setRealtime(false);E.sauverRecharger(ed.value,0);refreshWorld(false,true);if(was)setRealtime(true)}break;
    case 'tInv':onglet='inv';refreshSide();break;
    case 'tFic':onglet='fic';refreshSide();break;
  }
  if(b.classList.contains('xb')&&E&&ran){const bt=(cur.boutons||(cur.proj&&cur.proj.boutons))[+b.dataset.k];const err=E.exec(bt.lua,'=Partie');if(err)line('e',E.get('__now'),err);refreshWorld();return}
  if(b.dataset.sim&&E&&ran){E.exec(b.dataset.sim,'=Partie');refreshWorld()}
});
addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(id&&id!==(cur&&cur.id||cur))show(id,true)});
let filtre='Tous',filtreCat='Toutes',onglet='inv';
function simOn(v){document.querySelectorAll('.sim').forEach(b=>b.disabled=!v)}

function run(check){
  if(!cur||!cur.id)return;
  if(!E){clearOut();line2('e','',"L'interpréteur Lua n'a pas pu se charger. Vérifie ta connexion puis recharge la page.");return}
  nLines=0;out.innerHTML='';fermerMenu();
  const live=!!rtTimer||$('#vPlay').getAttribute('aria-pressed')==='true';
  if(rtTimer){clearInterval(rtTimer);rtTimer=null}
  let ok=false;sel=null;
  try{E.reset();ok=E.start(ed.value,live&&!check?0:60)}catch(err){line2('e','',String(err&&err.message||err))}
  ran=true;simOn(true);carte=E.json('__carte');
  if(live&&!check){refreshWorld(false,true);setRealtime(true);return}
  if(E.get('__stopped')&&E.gele())line2('w',fmtT(E.get('__now')),'La partie est figée : corrige la boucle puis exécute à nouveau.');
  if(!out.children.length)line2('empty','','(aucun message)');
  refreshWorld(false,true);
  if(!check||!cur.x)return;
  const r=$('#res'),x=cur.x;
  const fail=m=>{r.className='res ko';r.textContent=m};
  if(!ok||E.errs)return fail('Ton mod produit une erreur : lis le message rouge dans console.txt et corrige-la.');
  const lines=E.out.filter(o=>o.k==='p').map(o=>o.s);let pos=0;
  for(const s of x.out||[]){const re=new RegExp(s,'i');let f=-1;for(let i=pos;i<lines.length;i++)if(re.test(lines[i])){f=i;break}
    if(f<0)return fail(`Il manque un message attendu dans console.txt${s.length>2?' ('+s.replace(/[\^$\\]/g,'')+')':''}, ou les messages ne sont pas dans le bon ordre.`);pos=f+1}
  for(const [re,msg] of x.src||[])if(!new RegExp(re).test(ed.value))return fail(msg);
  if(x.lua){const e=E.exec(x.lua,'=Vérification');refreshWorld();if(e)return fail(e.replace(/^Vérification:\d+: /,''));if(E.errs)return fail('Une erreur est apparue pendant le test : regarde console.txt.')}
  if(x.apres){E.sauverRecharger(ed.value,0);const e=E.exec(x.apres,'=Vérification');refreshWorld(false,true);if(e)return fail(e.replace(/^Vérification:\d+: /,''));if(E.errs)return fail('Une erreur est apparue après le rechargement : regarde console.txt.')}
  const first=!st.done[cur.id];st.done[cur.id]=true;save();renderTop();
  r.className='res ok';
  const p=pathOf(level()),i=p.indexOf(cur.id),nx=L_(i>=0?p[i+1]:null);
  r.innerHTML=(first?'Bravo, exercice réussi ! ':'Toujours réussi ! ')+(nx?`<button class="btn sm go" data-id="${nx.id}" style="margin-left:8px">Leçon suivante →</button>`:i===p.length-1?' C\'était la dernière leçon de ton parcours.':'');
}

/* ---------- Vue isométrique de la partie ---------- */
let etat=null,carte=null,sel=null,rtTimer=null,hits=[];
const cam={z:null,x:0,y:0};
const cv=$('#scene'),cx=cv.getContext('2d'),fig=$('#fig');
const SOLC={herbe:['#3f4a2a','#46512f'],route:['#3a3a37','#41413d'],parquet:['#6b5134','#735838'],carrelage:['#8d8c80','#9a998c']};
let geo=null;
function geom(){
  const W=cv.clientWidth,H=cv.clientHeight,n=carte?carte.n:16;
  const z=cam.z==null?(W<720?1.7:1.2):cam.z;
  const tw=Math.min(W/(n+1),(H-30)/(n/2+2.2))*z,th=tw/2;
  // la vue suit le joueur, comme la caméra du jeu
  const ti=etat?etat.j.x-carte.x0+0.5:n/2,tj=etat?etat.j.y-carte.y0+0.5:n/2;
  const ox=W/2-(ti-tj)*tw/2+cam.x,oy=H/2-(ti+tj)*th/2+cam.y+th*0.6;
  return{W,H,n,tw,th,ox,oy,iso:(i,j)=>[ox+(i-j)*tw/2,oy+(i+j)*th/2]};
}
function losange(x,y,tw,th){cx.beginPath();cx.moveTo(x,y);cx.lineTo(x+tw/2,y+th/2);cx.lineTo(x,y+th);cx.lineTo(x-tw/2,y+th/2);cx.closePath()}
function boite(x,y,tw,th,h,top,l,r,s){ // un bloc posé sur la case (x,y = sommet du losange)
  const w=tw*s/2,hh=th*s/2,cy=y+th/2;
  cx.fillStyle=l;cx.beginPath();cx.moveTo(x-w,cy);cx.lineTo(x,cy+hh);cx.lineTo(x,cy+hh-h);cx.lineTo(x-w,cy-h);cx.closePath();cx.fill();
  cx.fillStyle=r;cx.beginPath();cx.moveTo(x+w,cy);cx.lineTo(x,cy+hh);cx.lineTo(x,cy+hh-h);cx.lineTo(x+w,cy-h);cx.closePath();cx.fill();
  cx.fillStyle=top;cx.beginPath();cx.moveTo(x,cy-hh-h);cx.lineTo(x+w,cy-h);cx.lineTo(x,cy+hh-h);cx.lineTo(x-w,cy-h);cx.closePath();cx.fill();
}
function perso(x,y,g,joueur,mort,id){
  const s=g.th/24,cy=y+g.th/2;
  if(mort){cx.fillStyle='rgba(120,12,10,.75)';cx.beginPath();cx.ellipse(x,cy,10*s*1.6,5*s*1.4,0,0,7);cx.fill();cx.fillStyle='#4d5a3a';cx.beginPath();cx.ellipse(x-2*s,cy-2*s,11*s,3.6*s,-.35,0,7);cx.fill();cx.fillStyle='#8a8f6a';cx.beginPath();cx.arc(x+8*s,cy-5*s,3.4*s,0,7);cx.fill();hits.push({id,x0:x-12*s,x1:x+12*s,y0:cy-9*s,y1:cy+5*s});return}
  cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(x,cy,7*s,3.5*s,0,0,7);cx.fill();
  const corps=joueur?'#7b7448':'#4a5536',jambes=joueur?'#2f3d57':'#3a3529',peau=joueur?'#d8b48c':'#93a07a';
  cx.fillStyle=jambes;cx.fillRect(x-4*s,cy-14*s,3.4*s,14*s);cx.fillRect(x+0.6*s,cy-14*s,3.4*s,14*s);
  cx.fillStyle=corps;cx.beginPath();cx.roundRect(x-6*s,cy-28*s,12*s,15*s,3*s);cx.fill();
  if(!joueur){cx.fillStyle='rgba(140,16,14,.85)';cx.beginPath();cx.ellipse(x+1.5*s,cy-21*s,3.2*s,4.5*s,.4,0,7);cx.fill()}
  cx.fillStyle=peau;cx.beginPath();cx.arc(x,cy-32*s,4.6*s,0,7);cx.fill();
  if(joueur){cx.fillStyle='#3a2a1a';cx.beginPath();cx.arc(x,cy-34*s,4.8*s,Math.PI,0);cx.fill()}
  hits.push({id,x0:x-7*s,x1:x+7*s,y0:cy-38*s,y1:cy+3*s});
}
const COULOBJ={Fridge:['#d9d8cf','#a9a89f','#c2c1b8',1.45,.8],Counter:['#8a6a45','#5e472c','#735838',.7,.95],Table:['#7a5c3a','#523e27','#644b30',.45,.85],Crate:['#9c7a48','#6a512d','#836539',.6,.75],TrashCan:['#5f6b52','#3c4434','#4d5843',.62,.55]};
function draw(){
  const dpr=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);hits=[];
  if(!carte||!etat){cx.fillStyle='#8b886f';cx.font='600 14px "IBM Plex Sans",sans-serif';cx.textAlign='center';cx.fillText('Exécute ton mod pour voir la partie',W/2,H/2);return}
  const g=geo=geom(),n=g.n,{tw,th}=g;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const [x,y]=g.iso(i,j);const s=carte.sol[j*n+i];const c=SOLC[s]||SOLC.herbe;losange(x,y,tw,th);cx.fillStyle=c[(i+j)%2];cx.fill();cx.strokeStyle='rgba(0,0,0,.14)';cx.lineWidth=1;cx.stroke()}
  // sélection de case
  const ents=[];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(carte.mur[j*n+i])ents.push({k:'mur',i,j});
  for(const o of etat.o)ents.push({k:'obj',i:o.x-carte.x0,j:o.y-carte.y0,o});
  for(const w of etat.sol)ents.push({k:'sol',i:w.x-carte.x0,j:w.y-carte.y0,w});
  for(const z of etat.z)ents.push({k:'z',i:z.x-carte.x0,j:z.y-carte.y0,z,d:z.m?-0.2:0.1});
  ents.push({k:'j',i:etat.j.x-carte.x0,j:etat.j.y-carte.y0,d:0.15});
  ents.sort((a,b)=>(a.i+a.j+(a.d||0))-(b.i+b.j+(b.d||0)));
  const pos={};
  for(const e of ents){
    const [x,y]=g.iso(e.i,e.j);
    if(e.k==='mur'){const pj=etat.j,dev=(e.i+e.j)>(pj.x-carte.x0+pj.y-carte.y0)&&Math.abs(e.i-(pj.x-carte.x0))<4&&Math.abs(e.j-(pj.y-carte.y0))<4;cx.globalAlpha=dev?.35:1;boite(x,y,tw,th,th*1.1,'#7d7466','#4f493f','#655d51',1);cx.globalAlpha=1}
    else if(e.k==='obj'){const c=COULOBJ[e.o.k]||['#888','#555','#666',.6,.7];boite(x,y,tw,th,th*c[3],c[0],c[1],c[2],c[4]);hits.push({id:e.o.id,cont:e.o.c>=0,x0:x-tw*c[4]/2,x1:x+tw*c[4]/2,y0:y+th/2-th*c[3]-th*c[4]/2,y1:y+th/2+th*c[4]/2});if(e.o.c>0){cx.fillStyle='#d9c27a';cx.beginPath();cx.arc(x+tw*.22,y+th/2-th*c[3]-2,3,0,7);cx.fill()}}
    else if(e.k==='sol'){cx.fillStyle='#d9c27a';cx.strokeStyle='#4a3b12';cx.lineWidth=1;cx.beginPath();cx.rect(x-th*.25,y+th*.4,th*.5,th*.3);cx.fill();cx.stroke();hits.push({id:e.w.id,x0:x-th*.3,x1:x+th*.3,y0:y+th*.3,y1:y+th*.8})}
    else if(e.k==='z'){perso(x,y,g,false,e.z.m,e.z.id);pos[e.z.id]=[x,y]}
    else{perso(x,y,g,true,etat.j.mort,etat.j.id);pos[etat.j.id]=[x,y]}
  }
  if(sel!=null){const h=hits.find(h=>h.id===sel);if(h){cx.strokeStyle='#e7d58a';cx.lineWidth=2;cx.setLineDash([4,3]);cx.strokeRect(h.x0-2,h.y0-2,h.x1-h.x0+4,h.y1-h.y0+4);cx.setLineDash([])}}
  const s=th/24;
  if(etat.j.act&&pos[etat.j.id]){const [x,y]=pos[etat.j.id];const w=34*s*1.6,yy=y+th/2-44*s;cx.fillStyle='rgba(0,0,0,.7)';cx.fillRect(x-w/2-1,yy-1,w+2,7);cx.fillStyle='#d9c27a';cx.fillRect(x-w/2,yy,w*etat.j.act.p,5)}
  cx.font='600 12px "IBM Plex Sans",sans-serif';cx.textAlign='center';
  const pile={};
  for(const b of etat.bulles){const p=pos[b.qui];if(!p)continue;const k=pile[b.qui]=(pile[b.qui]||0)+1;const [x,y]=p;const yy=y+th/2-48*s-(k-1)*20-(etat.j.act?10:0);const t=b.txt.length>48?b.txt.slice(0,46)+'…':b.txt;const w=cx.measureText(t).width+12;
    if(b.halo){cx.fillStyle='rgba(0,0,0,.55)';cx.fillRect(x-w/2,yy-13,w,17);cx.fillStyle=`rgb(${b.halo})`;cx.fillText(t,x,yy)}
    else{cx.fillStyle='rgba(240,236,220,.95)';cx.beginPath();cx.roundRect(x-w/2,yy-14,w,19,5);cx.fill();cx.fillStyle='#1a1a14';cx.fillText(t,x,yy)}}
}
let raf=0;const need=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw();placerEcran()})};
new ResizeObserver(need).observe(cv);
function caseSous(mx,my){if(!geo||!carte)return null;const a=(mx-geo.ox)/(geo.tw/2),b=(my-geo.oy)/(geo.th/2);const i=Math.floor((a+b)/2),j=Math.floor((b-a)/2);if(i<0||j<0||i>=carte.n||j>=carte.n)return null;return{x:carte.x0+i,y:carte.y0+j}}
function pick(mx,my){for(let k=hits.length-1;k>=0;k--){const h=hits[k];if(mx>=h.x0&&mx<=h.x1&&my>=h.y0&&my<=h.y1)return h}return null}
let drag=null;
fig.addEventListener('pointerdown',e=>{if(e.target.closest('.vtools,.ui')||e.button===2)return;fig.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,m:0}});
fig.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.m+=Math.abs(dx)+Math.abs(dy);if(drag.m>4){cam.x+=dx;cam.y+=dy;need()}});
fig.addEventListener('pointerup',e=>{if(!drag)return;const m=drag.m;drag=null;if(m<5){const b=cv.getBoundingClientRect();const h=pick(e.clientX-b.left,e.clientY-b.top);select(h?h.id:null);if(h&&h.cont&&E&&ran){E.call('__ouvrir',h.id);onglet='inv';refreshWorld()}fig.focus({preventScroll:true})}});
fig.addEventListener('pointercancel',()=>{drag=null});
const zoom=()=>cam.z==null?(cv.clientWidth<720?1.7:1.2):cam.z;
fig.addEventListener('wheel',e=>{e.preventDefault();cam.z=Math.max(.6,Math.min(3.5,zoom()*Math.exp(-e.deltaY*0.0012)));need()},{passive:false});
fig.addEventListener('contextmenu',e=>{
  e.preventDefault();if(!E||!ran||e.target.closest('.ui'))return;
  const b=cv.getBoundingClientRect();const c=caseSous(e.clientX-b.left,e.clientY-b.top);if(!c)return;
  ouvrirMenu(E.json('__menuMonde',c.x,c.y),e.clientX,e.clientY);
});
const TOUCHES={Escape:1,Enter:28,' ':57,ArrowUp:200,ArrowLeft:203,ArrowRight:205,ArrowDown:208};
fig.addEventListener('keydown',e=>{
  if(!E||!ran||e.target.closest('input'))return;
  let k=TOUCHES[e.key];const ch=e.key.length===1?e.key.toUpperCase():'';
  if(!k&&/^[A-Z]$/.test(ch))k={Q:16,W:17,E:18,R:19,T:20,Y:21,U:22,I:23,O:24,P:25,A:30,S:31,D:32,F:33,G:34,H:35,J:36,K:37,L:38,Z:44,X:45,C:46,V:47,B:48,N:49,M:50}[ch];
  if(!k&&/^[0-9]$/.test(ch))k=ch==='0'?11:+ch+1;
  if(!k&&/^F([1-9]|1[0-2])$/.test(e.key)){const f=+e.key.slice(1);k=f<=10?58+f:f===11?87:88}
  if(!k)return;e.preventDefault();E.call('__touche',k);refreshWorld();
});
$('#vRun').onclick=()=>run(false);
$('#vFit').onclick=()=>{cam.z=null;cam.x=0;cam.y=0;need()};
$('#vIn').onclick=()=>{cam.z=Math.min(3.5,zoom()*1.25);need()};
$('#vOut').onclick=()=>{cam.z=Math.max(.6,zoom()/1.25);need()};
$('#vBig').onclick=()=>{const b=$('.bench').classList.toggle('big');app.classList.toggle('bigview',b);if(b)window.scrollTo({top:0});$('#vBig').textContent=b?'Réduire':'Agrandir';need()};
$('#vPlay').onclick=()=>{setRealtime(!rtTimer)};
function setRealtime(on){
  if(rtTimer){clearInterval(rtTimer);rtTimer=null}
  $('#vPlay').setAttribute('aria-pressed',on);$('#vPlay').textContent=on?'⏸ Pause':'▶ Temps réel';
  if(!on||!E)return;
  if(!ran){run(false);return}
  rtTimer=setInterval(()=>{if(!E||!ran)return;if(E.gele()){setRealtime(false);return}E.exec('__runAll(__clock()+1)','=Partie');refreshWorld(true)},400);
}
function select(id){sel=id;need();refreshSide();showProps()}
function showProps(){
  const box=$('#props');
  if(sel==null||!E||!ran){box.innerHTML='<em>Clique sur le joueur, un zombie, un conteneur ou un objet pour voir ses propriétés.</em>';return}
  const t=E.json('__proprietes',sel)||[];
  if(!t.length){sel=null;box.innerHTML='<em>Cet objet n\'existe plus.</em>';return}
  box.innerHTML=`<h4>Propriétés</h4><table>${t.map(([k,v])=>`<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table>`;
}
function ligneItem(x,ou){return`<div class="it${x.id===sel?' sel':''}" data-item="${x.id}" data-ou="${ou}"><span class="dot ${esc(x.cat.split(' ')[0])}"></span><span>${esc(x.nom)}${x.n>1?' ×'+x.n:''}</span><span class="q">${x.p} kg</span><button class="mn" data-menu="${x.id}" aria-label="Menu de ${esc(x.nom)}" title="Menu clic droit">⋮</button></div>`}
function refreshSide(){
  $('#tInv').setAttribute('aria-selected',onglet==='inv');$('#tFic').setAttribute('aria-selected',onglet==='fic');
  const tr=$('#tree');
  if(onglet==='fic'){
    const a=E&&E.arbre||[];
    tr.innerHTML=a.length?`<h5>Fichiers chargés par l'atelier</h5>`+a.map(f=>`<div class="fic${f.ko?' ko':''}" title="${esc(f.chemin)}">${f.ko?'✗':'✓'} ${esc(f.seul?'media/lua/client/atelier.lua':f.chemin)}</div>`).join('')+`<p style="margin:8px 4px;color:var(--cmut);font-size:12px">Pour écrire plusieurs fichiers, sépare-les par une ligne « --!fichier chemin ».</p>`:'<em>Exécute ton mod pour voir ses fichiers.</em>';
    return}
  if(!etat){tr.innerHTML='<em>L\'inventaire s\'affiche après l\'exécution.</em>';return}
  let h=`<h5>${esc(etat.j.nom)} · ${etat.poids} kg</h5>`+(etat.inv.length?etat.inv.map(x=>ligneItem(x,'j')).join(''):'<em style="padding:4px">Inventaire vide</em>');
  if(etat.cont)h+=`<h5>${esc(etat.cont.nom)} <button class="mn" id="fermerCont" style="border:0;background:none;color:var(--cmut)">fermer</button></h5>`+(etat.cont.items.length?etat.cont.items.map(x=>ligneItem(x,'c')).join(''):'<em style="padding:4px">Vide</em>');
  if(etat.rec.length)h+=`<h5>Recettes du mod</h5>`+etat.rec.map(r=>`<div class="rec"><span>${esc(r.label)}</span><button data-fab="${esc(r.nom)}" ${r.ok?'':'disabled'} title="${r.ok?'Fabriquer':'Il manque des ingrédients'}">Fabriquer</button></div>`).join('');
  tr.innerHTML=h;
}
$('#tree').addEventListener('click',e=>{
  if(e.target.id==='fermerCont'){E.call('__fermerConteneur');refreshWorld();return}
  const m=e.target.closest('[data-menu]');if(m){const r=m.getBoundingClientRect();ouvrirMenu(E.json('__menuInventaire',+m.dataset.menu),r.left,r.bottom);e.stopPropagation();return}
  const d=e.target.closest('[data-item]');if(d)select(+d.dataset.item);
});
$('#tree').addEventListener('contextmenu',e=>{const d=e.target.closest('[data-item]');if(!d||!E||!ran)return;e.preventDefault();ouvrirMenu(E.json('__menuInventaire',+d.dataset.item),e.clientX,e.clientY)});
/* menus contextuels */
const menu=$('#menu');let menuCtx=null;
function ouvrirMenu(m,x,y,chemin){
  if(!m||!m.opts){return}
  menuCtx={m,chemin:chemin||[]};
  let opts=m.opts;for(const k of menuCtx.chemin)opts=opts[k-1].sub;
  if(!opts.length){menu.hidden=true;return}
  menu.innerHTML=(menuCtx.chemin.length?`<button data-back="1">← Retour</button>`:'')+opts.map((o,k)=>`<button role="menuitem" data-opt="${k+1}" ${o.na?'disabled':''}><span>${esc(o.n)}</span>${o.sub?'<span>›</span>':''}</button>${o.tip?`<div class="tipm">${esc(o.tip)}</div>`:''}`).join('');
  menu.hidden=false;
  const r=menu.getBoundingClientRect();menu.style.left=Math.max(4,Math.min(x,innerWidth-r.width-6))+'px';menu.style.top=Math.max(4,Math.min(y,innerHeight-r.height-6))+'px';
  const b=menu.querySelector('button:not([disabled])');if(b)b.focus({preventScroll:true});
}
function fermerMenu(){menu.hidden=true;menuCtx=null}
menu.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!menuCtx)return;e.stopPropagation();
  const r=menu.getBoundingClientRect();
  if(b.dataset.back){ouvrirMenu(menuCtx.m,r.left,r.top,menuCtx.chemin.slice(0,-1));return}
  const k=+b.dataset.opt;let opts=menuCtx.m.opts;for(const c of menuCtx.chemin)opts=opts[c-1].sub;
  if(opts[k-1].sub){ouvrirMenu(menuCtx.m,r.left,r.top,menuCtx.chemin.concat(k));return}
  const ch=menuCtx.chemin.concat(k),mid=menuCtx.m.mid;fermerMenu();
  E.call('__menuChoix',mid,...ch);refreshWorld();
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)fermerMenu()});
/* fenêtres ISUI */
const ecran=$('#ecran');let echelle=1;
function placerEcran(){const W=fig.clientWidth;echelle=Math.max(.8,Math.min(1.3,W/1000));ecran.style.transform=`scale(${echelle})`}
const FONT={Small:12,Medium:15,Large:19,Massive:26,Code:12};
const rgba=(c,a)=>`rgba(${c},${a})`;
function uiHTML(e,ox,oy){
  const x=ox+e.x,y=oy+e.y;let h='';
  const base=`left:${x}px;top:${y}px;width:${e.w}px;height:${e.h}px`;
  const ops=(e.ops||[]).map(o=>o.t==='txt'?`<div class="txt" style="left:${x+o.x}px;top:${y+o.y}px;color:${rgba(o.c,o.a)};font-size:${FONT[o.f]||12}px;${o.al==='c'?'transform:translateX(-50%)':o.al==='r'?'transform:translateX(-100%)':''}">${esc(o.s)}</div>`:o.t==='rect'?`<div class="rect" style="left:${x+o.x}px;top:${y+o.y}px;width:${o.w}px;height:${o.h}px;background:${rgba(o.c,o.a)}"></div>`:`<div class="rect" style="left:${x+o.x}px;top:${y+o.y}px;width:${o.w}px;height:${o.h}px;border:1px solid ${rgba(o.c,o.a)}"></div>`).join('');
  const bg=e.bg?`background:${rgba(e.bg[0],e.bg[1])};`:'',bd=e.bd&&e.k!=='label'?`border:1px solid ${rgba(e.bd[0],e.bd[1])};`:'';
  if(e.k==='window')h+=`<div class="ui win" data-ui="${e.id}" style="${base};${bg}"><div class="tb" data-drag="${e.id}">${esc(e.titre)}<button data-close="${e.id}" aria-label="Fermer">✕</button></div></div>`;
  else if(e.k==='button')h+=`<button class="ui b" data-ui="${e.id}" style="${base}" ${e.on?'':'disabled'}>${esc(e.titre)}</button>`;
  else if(e.k==='label')h+=`<div class="ui lbl" style="left:${x}px;top:${y}px;color:rgb(${e.c});font-size:${FONT[e.f]||12}px">${esc(e.txt)}</div>`;
  else if(e.k==='entry')h+=`<input class="ui" data-entry="${e.id}" style="${base}" value="${esc(e.txt)}">`;
  else if(e.k==='list')h+=`<div class="ui lst" style="${base}">${(e.items||[]).map((t,k)=>`<div data-liste="${e.id}" data-k="${k+1}" class="${e.sel===k+1?'on':''}">${esc(t)}</div>`).join('')}</div>`;
  else if(e.k==='tick')h+=`<div class="ui lst" style="${base}">${(e.items||[]).map((t,k)=>`<div data-coche="${e.id}" data-k="${k+1}">${t.s?'☑':'☐'} ${esc(t.t)}</div>`).join('')}</div>`;
  else if(e.k==='rich')h+=`<div class="ui rich" style="${base};${bg}">${esc(e.txt)}</div>`;
  else h+=`<div class="ui" style="${base};${bg}${bd}"></div>`;
  h+=ops;
  for(const c of e.enfants||[])h+=uiHTML(c,x,y);
  return h;
}
function refreshUI(force){
  const actif=document.activeElement;
  if(!force&&actif&&actif.closest&&actif.closest('#ecran input'))return;
  ecran.innerHTML=(etat&&etat.ui||[]).map(e=>uiHTML(e,0,0)).join('');placerEcran();
}
ecran.addEventListener('click',e=>{
  if(!E||!ran)return;const t=e.target;
  if(t.dataset.close){E.call('__uiFermer',+t.dataset.close);refreshWorld();return}
  if(t.dataset.ui&&t.tagName==='BUTTON'){E.call('__uiClic',+t.dataset.ui);refreshWorld();return}
  const l=t.closest('[data-liste]');if(l){E.call('__uiListe',+l.dataset.liste,+l.dataset.k);refreshWorld();return}
  const c=t.closest('[data-coche]');if(c){E.call('__uiCoche',+c.dataset.coche,+c.dataset.k);refreshWorld()}
});
ecran.addEventListener('input',e=>{const t=e.target;if(t.dataset.entry&&E)E.call('__uiSaisie',+t.dataset.entry,t.value)});
let dragUI=null;
ecran.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-drag]');if(!t||e.target.dataset.close)return;const w=t.parentElement;dragUI={id:+t.dataset.drag,w,x0:e.clientX,y0:e.clientY,l:parseFloat(w.style.left),t:parseFloat(w.style.top)};t.setPointerCapture(e.pointerId);e.stopPropagation()});
ecran.addEventListener('pointermove',e=>{if(!dragUI)return;const nx=dragUI.l+(e.clientX-dragUI.x0)/echelle,ny=dragUI.t+(e.clientY-dragUI.y0)/echelle;E.call('__uiDeplacer',dragUI.id,Math.round(nx),Math.round(ny));refreshUI(true)});
ecran.addEventListener('pointerup',()=>{dragUI=null});
function hud(){
  const j=etat.j,b=(n,v,c)=>`<div>${n}<span><i style="width:${Math.round(Math.max(0,Math.min(1,v))*100)}%;background:${c}"></i></span></div>`;
  $('#hud').hidden=false;$('#hud').innerHTML=b('Santé',j.sante,'#8cc16a')+b('Faim',j.faim,'#d9c27a')+b('Soif',j.soif,'#7fb0d6')+b('Fatigue',j.fatigue,'#b49ad8')+b('Panique',j.panique,'#e05a50');
  $('#horloge').hidden=false;$('#horloge').textContent=fmtT(etat.t)+' · '+j.kills+' zombie'+(j.kills>1?'s':'')+' tué'+(j.kills>1?'s':'');
}
function refreshWorld(leger,force){
  if(!E||!ran)return;
  etat=E.json('__etat');if(!etat)return;
  $('#clock').textContent='heure du jeu : '+fmtT(etat.t);
  hud();need();refreshUI(force);
  if(!leger||onglet==='inv')refreshSide();
  if(!leger&&sel!=null)showProps();
}

if(!E){clearOut();line2('e','',"L'interpréteur Lua n'a pas pu se charger. Vérifie ta connexion puis recharge la page.")}
const h0=location.hash.slice(1);
if(!level()&&!L_(h0)&&h0!=='lexique'&&h0!=='projets'&&!h0.startsWith('proj-'))showLevels();
else show(h0||st.last||pathOf(level())[0]);
}
