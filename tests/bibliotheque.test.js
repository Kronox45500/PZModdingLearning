// Exécute chaque mod de la bibliothèque dans le simulateur et vérifie qu'aucune erreur ne survient,
// y compris après des actions simulées : clic droit sur chaque objet et chaque option, menus du monde,
// boutons propres au projet, zombies tués, temps qui passe, sauvegarde et rechargement.
const fs=require('fs'),path=require('path'),F=require('fengari');
const src=f=>fs.readFileSync(path.join(__dirname,'..','src',f),'utf8');
const {Engine}=require('../src/engine.js');
const {BIBLIO,assemblerProjet}=require('../src/bibliotheque.js');
global.LESSONS=[];
for(const f of ['lessons.js','more.js','modding.js','projets.js'])eval(src(f).replace('const LESSONS','global.LESSONS'));
const simu=['sim_noyau.lua','sim_monde.lua','sim_ui.lua'].map(f=>'do\n'+src(f)+'\nend').join('\n');
const E=Engine(F,simu);
let ko=0;
const ids=new Set();
for(const p of BIBLIO){
  const pb=[];
  if(ids.has(p.id))pb.push('id en double');ids.add(p.id);
  for(const k of ['t','niv','cat','d','h','essai'])if(!p[k])pb.push('champ manquant : '+k);
  if(!p.defis||p.defis.length!==3)pb.push('il faut 3 défis');
  for(const a of p.apprend||[])if(!LESSONS.some(l=>l.id===a))pb.push('leçon inconnue : '+a);
  const racine=p.files[0].chemin.split('/')[0];
  if(!p.files.some(f=>f.chemin===racine+'/42/mod.info'))pb.push('pas de '+racine+'/42/mod.info');
  for(const f of p.files){if(!f.chemin.startsWith(racine+'/'))pb.push('chemin hors du mod : '+f.chemin);if(f.chemin.includes('/media/')&&!/\/(common|42)\/media\//.test(f.chemin))pb.push('media hors de common/ ou 42/ : '+f.chemin)}
  const code=assemblerProjet(p);
  E.reset();E.start(code,60);
  const etape=(nom,fn)=>{const e0=E.errs;try{fn()}catch(e){E.out.push({k:'e',s:'['+nom+'] '+e.message});E.errs++}if(E.errs>e0)pb.push('erreur pendant : '+nom)};
  etape('menus inventaire',()=>{
    const et=E.json('__etat');
    for(const it of et.inv){const m=E.json('__menuInventaire',it.id);if(!m)continue;m.opts.forEach((o,k)=>{if(!o.na&&!o.sub&&!/^(Lâcher|Manger)$/.test(o.n)){E.call('__menuChoix',m.mid,k+1);E.exec('__avancer(6)','=Test')}})}
  });
  etape('menus monde',()=>{
    for(const [x,y] of [[10610,9613],[10604,9602],[10605,9610]]){const m=E.json('__menuMonde',x,y);if(!m)continue;m.opts.forEach((o,k)=>{if(o.na||/^Marcher/.test(o.n))return;if(o.sub)o.sub.forEach((s,j)=>{if(!s.na)E.call('__menuChoix',m.mid,k+1,j+1)});else E.call('__menuChoix',m.mid,k+1);E.exec('__avancer(5)','=Test')})}
  });
  for(const b of p.boutons||[])etape('bouton '+b.t,()=>{const e=E.exec(b.lua,'=Bouton');if(e)throw new Error(e);E.exec('__S.majUI()','=Test')});
  etape('recettes',()=>{const et=E.json('__etat');for(const r of et.rec)E.call('__fabriquer',r.nom)});
  etape('zombies et temps',()=>{for(const a of ['__tuerZombie()','__runAll(__clock()+60)','__tuerZombie()','__runAll(__clock()+120)']){const e=E.exec(a,'=Test');if(e)throw new Error(e)}});
  etape('sauver et recharger',()=>{E.sauverRecharger(code,30);for(const b of p.boutons||[])E.exec(b.lua,'=Bouton');E.exec('__runAll(__clock()+60) __S.majUI()','=Test')});
  const erreurs=E.out.filter(o=>o.k==='e'),avert=E.out.filter(o=>o.k==='w'),prints=E.out.filter(o=>o.k==='p'||o.k==='s');
  if(erreurs.length)pb.push(erreurs.length+' erreur(s)');
  if(avert.length)pb.push(avert.length+' avertissement(s)');
  console.log((pb.length?'ÉCHEC ':'ok    ')+p.niv.padEnd(10)+p.id.padEnd(22)+String(p.files.length).padStart(2)+' fichiers | '+prints.length+' messages | '+prints.slice(0,2).map(o=>o.s).join(' / '));
  if(pb.length){ko++;console.log('      '+pb.join('\n      '));for(const o of erreurs.concat(avert).slice(0,6))console.log('      '+o.k+' '+o.s)}
}
console.log(ko?`\n${ko} projet(s) en échec`:`\n${BIBLIO.length} projets valides.`);
process.exit(ko?1:0);
