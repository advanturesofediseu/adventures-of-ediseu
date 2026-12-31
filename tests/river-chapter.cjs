// Reuse the campaign test's asset loader and the actual chapter director.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const base=fs.readFileSync(__dirname+'/guardian.cjs','utf8')
const boot=base.slice(base.indexOf('process.chdir'),base.indexOf("const kinShots="))+
 "drawTree=a=>{assert(a.matrixWorld.elements.every(Number.isFinite),a.name)};\n"+
 base.slice(base.indexOf('let lens;'),base.indexOf('opts.sound=opts.music=true;opts.dub=0;story(0)'))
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
function restore(){start(JSON.parse(JSON.stringify(save)))}
function cross(kind){
 assert(c.river.traveling);assert.equal(c.river.journey.kind,kind);keys.KeyW=true;
 for(let j=0;j<780&&c.river.traveling;j++){
  if(j===10&&kind==='roof')action('Space');
  if(j===73&&kind==='roof')keys.KeyD=true;
  if(j===93&&kind==='roof'){
   keys.KeyD=false;
   assert(c.river.journey.side,'the roof fall has a walkable recovery');
   guardianFilm.travel(c.river.journey,.016)
  }
  if(j===14||j===140)guardianFilm.travel(c.river.journey,.02);
  update(.03,false)
 }
 keys={};assert(!c.river.traveling);finishScene()
}
// Launch the temporary Level 2 visit on horseback and skip the opening.
start({region:2,gonio:1,...P.bridge,mounted:true,camp:0,found:[],hp:100,potions:3,guardian:{...original.guardian,coastal:1,step:'river',river:{step:'bridge'}}});
assert(c.tick(.01));assert.equal(c.cueIndex,650);c.skip();checkR('ferry');
for(let i=300;i<=436;i++)for(const ka of [false,true]){
 opts.ka=ka;
 const ui={speech:{}};c.river.frame({i:i+200},ui);
 const text=riverLines[i][ka?2:1];assert(text);assert(ui.speech.textContent.endsWith('  ·  '+text))
}
for(const [from,to] of Object.entries({disc:'ferry',wheel:'choice',raise:'choice',battle:'choice',wax:'smith',return:'tow',align:'pool',done:'done'})){
 const q=JSON.parse(JSON.stringify(original));q.guardian.step=from==='done'?'done':'river';
 q.guardian.river={step:from,complete:from==='done',pin:true};if(from==='done')q.camp=1;
 start(q);checkR(to);assert(!r().pin)
}
for(const ka of [0,1]){
 opts.ka=!!ka;opts.dub=ka;
 start(JSON.parse(JSON.stringify(original)));assert.equal(level(),2);assert(saba);checkR('bridge');
 go();player.mounted=true;c.tick(.01);finishScene();checkR('ferry');assert(player.mounted);
 restore();assert(saba);interact('bank');
 if(ka){go(P.bank);c.tick(.01);finishScene()}else interact('mint',P.ferry)
 checkR('mint');assert.equal(r().route,ka?'bank':'ferry');interact('smith')
 // Take a local job across two real save/restore cycles during the main quest.
 const job=riverfolk.jobs[ka?5:0];
 Object.assign(player,job.start,{mounted:false});action('KeyE');
 assert.equal(save.hollow.active,job.bit);start(JSON.parse(JSON.stringify(save)));checkR('smith');
 Object.assign(player,job.goal);action('KeyE');assert.equal(save.hollow.taken,job.bit);
 start(JSON.parse(JSON.stringify(save)));Object.assign(player,job.start);action('KeyE');
 assert.equal(save.hollow.done,job.bit);checkR('smith');

 interact('choice');restore();go();E();if(ka)c.choose(1);c.advance();finishScene();
 const path=ka?'fish':'roof';checkR(path);restore();checkR(path);
 action('KeyE');checkR('choice');go();E();if(ka)c.choose(1);c.advance();finishScene();
 cross(path);assert(combat);assert(c.fighting);
 const battles=new Set();const phases=new Set();
 for(let j=0;j<600&&combat;j++){
  if(!battles.has(r().step)){
   const st=r().step;battles.add(st);console.log('Fight',st);restore();checkR(st);assert(combat);c.draw(.016)
  }
  let a=nearest();
  if(!a){update(.025,false);finishScene();continue}
  if(a.hound&&!phases.has(a.round)){
   phases.add(a.round);
   for(let k=0;k<79;k++){player.immune=2;update(.026,false);if(k%22===0)c.draw(.014)}
   if(a.round===2)assert.equal(a.saved,2)
  }
  Object.assign(player,{x:a.x,s:a.s-1.2,angle:0,immune:3,hp:100});
  slash();if(j===599)console.log('Stuck',a.name,a.hp,a.hurt,a.mode,player.hp,r().step)
 }
 assert.deepEqual([...phases],[1,2,3]);assert.deepEqual([...battles],[...ka?[]:['roofGuard'],'deck','crossing','yard']);
 checkR('tow');assert(r().rescued);restore();go();player.mounted=!!ka;E();cross('tow');checkR('pool');
 restore();interact('horses');interact('spring');assert(player.mounted);
 go();player.mounted=true;c.tick(.03);finishScene();checkR('done');
 assert.equal(camp,1);assert.equal(level(),3);assert.equal(player.guardian.seals,1);
 restore();assert(saba);checkR('done');go(stages[1]);update(.02,false);assert(combat)
}
console.log('Riverfolk passed both paths, checkpoint restores, migration, jobs, boss and exit')

}
})()
`
eval(boot.replace('setAttribute(){},','click(){this.onclick?.()},setAttribute(){},')+main+'\x60,ctx).catch(e=>{console.error(e);process.exitCode=1})')
