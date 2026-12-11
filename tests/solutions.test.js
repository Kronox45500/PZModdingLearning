// Vérifie chaque leçon : la solution réussit, le code de départ échoue, l'exemple tourne sans erreur.
// Contrôle aussi que chaque leçon a son explication et son vocabulaire aux trois niveaux (−, =, +).
const fs=require('fs'),path=require('path'),F=require('fengari');
const src=f=>fs.readFileSync(path.join(__dirname,'..','src',f),'utf8');
const {Engine}=require('../src/engine.js');
global.LESSONS=[];
for(const f of ['lessons.js','more.js','modding.js','projets.js'])if(fs.existsSync(path.join(__dirname,'..','src',f)))eval(src(f).replace('const LESSONS','global.LESSONS'));
global.EXPL={};global.VOC={};
if(fs.existsSync(path.join(__dirname,'..','src','expl.js')))eval(src('expl.js').replace('const EXPL','global.EXPL'));
if(fs.existsSync(path.join(__dirname,'..','src','voc.js')))eval(src('voc.js').replace('const VOC','global.VOC'));
const simu=['sim_noyau.lua','sim_monde.lua','sim_ui.lua'].map(f=>'do\n'+src(f)+'\nend').join('\n');
const E=Engine(F,simu);
const seul=process.argv[2];
let ko=0;
function check(code,x){
  E.reset();const ok=E.start(code,60);
  if(!x)return{out:E.out};
  if(!ok||E.errs)return{fail:'errs',out:E.out};
  const lines=E.out.filter(o=>o.k==='p').map(o=>o.s);let pos=0;
  for(const r of x.out||[]){const re=new RegExp(r,'i');let f=-1;for(let i=pos;i<lines.length;i++)if(re.test(lines[i])){f=i;break}if(f<0)return{fail:'out '+r,out:E.out};pos=f+1}
  for(const [re,m] of x.src||[])if(!new RegExp(re).test(code))return{fail:'src '+m,out:E.out};
  if(x.lua){const e=E.exec(x.lua,'=Verif');if(e)return{fail:e,out:E.out}}
  if(E.errs)return{fail:'errs after',out:E.out};
  if(x.apres){E.sauverRecharger(code,0);const e=E.exec(x.apres,'=Verif');if(e)return{fail:'après rechargement : '+e,out:E.out};if(E.errs)return{fail:'errs après rechargement',out:E.out}}
  return{ok:true};
}
const montrer=o=>o.filter(l=>l.k!=='i').slice(0,14).map(l=>'      '+l.k+' '+l.s).join('\n');
for(const l of LESSONS){
  if(seul&&l.id!==seul)continue;
  const manque=[];
  if(l.x){for(const v of ['-','=','+']){if(!(EXPL[l.id]&&EXPL[l.id][v]))manque.push('EXPL'+v);if(!(VOC[l.id]&&VOC[l.id][v]&&VOC[l.id][v].length))manque.push('VOC'+v)}}
  let ligne=l.id.padEnd(24);
  if(l.x){
    const a=check(l.x.sol,l.x),b=check(l.x.code,l.x);
    ligne+=' solution '+(a.ok?'ok':'ÉCHEC ('+a.fail+')')+' | départ '+(b.ok?'RÉUSSIT (à corriger)':'échoue');
    if(!a.ok||b.ok)ko++;
    if(!a.ok)ligne+='\n'+montrer(a.out);
  }
  const ex=check(l.ex);const errs=ex.out.filter(o=>o.k==='e');
  ligne+=' | exemple '+(errs.length?'ERREUR':'ok');
  if(errs.length){ko++;ligne+='\n'+errs.slice(0,3).map(e=>'      '+e.s).join('\n')}
  if(manque.length){ko++;ligne+=' | manque '+manque.join(',')}
  console.log(ligne);
}
console.log(ko?`\n${ko} problème(s)`:'\nToutes les leçons sont valides.');
process.exit(ko?1:0);
