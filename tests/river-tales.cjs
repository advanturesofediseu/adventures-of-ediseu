// Reuse the campaign test's asset loader and the actual chapter director.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const base=fs.readFileSync(__dirname+'/guardian.cjs','utf8')
const boot=base.slice(base.indexOf('process.chdir'),base.indexOf("const kinShots="))+
 "drawTree=a=>{assert(a.matrixWorld.elements.every(Number.isFinite),a.name)};\n"+
 base.slice(base.indexOf('frameWorld=(x,s,yaw)'),base.indexOf('opts.sound=opts.music=true;opts.dub=0;story(0)'))
const main=String.raw`
opts.sound=false;opts.music=false;story(0);finish();
const P=c.river.points;
const original={...save,region:1,camp:0,guardian:{v:1,step:'done',complete:true,met:true,ring:true,letter:true,seals:1,chains:0}}
const r=()=>player.guardian.river
const checkR=s=>assert.equal(r().step,s)
function finishScene(){
 let limit=80
 while(c.busy&&limit-->0){
  if(c.cueIndex!=null){c.frame(.18);c.frame(.94)}
  c.advance()
 }
 assert(limit>0)
}
function interact(to,p=c.goal()){
 go(p);E();finishScene();checkR(to)
}
function wait(predicate){
 for(let j=0;j<1350&&!predicate();j++){
  if(c.busy)finishScene();else update(.01,false)
  assert.equal(mode==='story'||mode==='play',true,mode)
 }
 assert(predicate())
}
function slash(){
 player.angle=0;player.struck=false;player.attack=.17;player.cutDuration=.49;player.combo=0;update(.016,false);player.attack=0;finishScene()
}

for(const ka of [0,1]){
 opts.ka=!!ka;opts.dub=ka;
 const ss=JSON.parse(JSON.stringify(original));
 ss.guardian.step='river';ss.guardian.river={step:'gate',pin:true,route:'ferry',boot:2,told:true,away:true,floats:0};
 start(ss);
 for(const [i,path] of riverTales.paths.slice(0,6).entries())for(const [n,st] of path.entries()){
  const {x,s}=st.p;
  if(!pointOpen(x,s,.39)||riverfolk.deck(x,s)==null)console.log("check point",i,n,x,s,pointOpen(x,s,.39),riverfolk.deck(x,s));
  go(st.p);E(); if(i===3&&n===1){for(const k of [1,2,0]){for(let k2=0;k2<k;k2++)c.choose(1);c.advance()}}
  if(i===3&&n===3&&ka)c.choose(1);
  finishScene();assert.equal(r().tales?.[i],n+1,'Tale '+i+' '+n);
  start(JSON.parse(JSON.stringify(save)));assert.equal(r().tales?.[i],n+1,'restored '+i+' '+n)
 }
 assert.equal(r().reader,ka?'captain':'elders');
 Object.assign(r(),{complete:true,step:'done',silent:true,copper:true,sword:true});player.guardian.step='done';camp=1;
 globalThis.timeManager={timeOfDay:7};
 for(let day=1;day<=7;day++){
  timeManager.timeOfDay=5.98;riverTales.elapsed(player,.1);timeManager.timeOfDay=6.02;riverTales.elapsed(player,.1);assert.equal(r().days,day)
  if([1,3,7].includes(day)){
    const op=riverTales.entries(r()).find(v=>v.day===day);assert(op);go(op.p);E();finishScene();if(day===7&&r().goodbye&&!r().visits[7]){E();finishScene()};assert(r().visits[day])
  }
 }
 for(const entry of riverTales.entries(r()).filter(v=>v.cross)){
  go(entry.p);E();finishScene();assert(distance(player,entry.cross)<.01);
 }
 delete globalThis.timeManager
}
console.log('Tales complete')
}
})()
`
eval(boot.replace('setAttribute(){},','click(){this.onclick?.()},setAttribute(){},')+main+'\x60,ctx).catch(e=>{console.error(e);process.exitCode=1})')
