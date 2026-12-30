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
for(const ka of [false,true])for(const dub of [0,1,2]){
 opts.ka=ka;opts.dub=dub;
 for(let n=24;n<=37;n++){
  const ui={speech:{}};
  c.river.frame({i:n+200},ui);
  const expected=riverLines[n][ka?2:1];
  assert.equal(c.river.subtitle(n),expected);
  assert(ui.speech.textContent.endsWith('  ·  '+expected));
  if(!ka)assert(ui.speech.textContent.startsWith(riverLines[n][0]+'  ·  '));
 }
}
for(const ka of [0,1]){
 opts.ka=!!ka;opts.dub=ka;
 start(JSON.parse(JSON.stringify(original)));assert.equal(level(),2);assert(saba);checkR('bridge');
 go();player.mounted=true;c.tick(.01);finishScene();checkR('disc');assert(player.mounted);
 interact('fit');interact('fork');interact('ferry');assert(!saba);
 start(save);assert(!saba);interact('bank');
 if(ka){go(P.bank);c.tick(.01);finishScene()}else interact('mint',P.ferry)
 checkR('mint');assert.equal(r().route,ka?'bank':'ferry');interact('smith')
 // Take a local job across two real save/restore cycles during the main quest.
 const job=riverfolk.jobs[ka?5:0];
 Object.assign(player,job.start,{mounted:false});action('KeyE');
 assert.equal(save.hollow.active,job.bit);start(JSON.parse(JSON.stringify(save)));checkR('smith');
 Object.assign(player,job.goal);action('KeyE');assert.equal(save.hollow.taken,job.bit);
 start(JSON.parse(JSON.stringify(save)));Object.assign(player,job.start);action('KeyE');
 assert.equal(save.hollow.done,job.bit);checkR('smith');
 if(!ka){interact('smith',P.net);interact('smith',P.mint);assert.equal(r().boot,2)}
 interact('wax');interact('gate');assert(r().pin);
 interact('wheel');if(ka)interact('wheel',P.dachi);
 interact('grate');interact('rope');assert(saba);start(save);assert(saba);
 interact('cut');go();slash();checkR('lock');interact('floats')
 interact('floats',ka?P.west:P.east);interact('raise',ka?P.east:P.west);assert.equal(r().floats,3);
 start(save);checkR('raise');interact('raise');assert(combat);assert(c.fighting);
 Object.assign(player,P.bank);update(.01,false);assert(!combat);checkR('raise');
 interact('raise');const fightSave=JSON.parse(JSON.stringify(save));start(fightSave);assert(!combat);assert(saba);
 interact('raise');let enemy=enemies[0];assert(enemy?.bellBoss)
 for(let i=4;i>0;i--){
  assert.equal(enemy.hp,i);
  if(i===2){wait(()=>enemy.clock>1.21);E();assert(enemy.miss)}
  Object.assign(player,P.west,{angle:0,hp:100,immune:50});
  wait(()=>enemy.ready);go(P.bell);E();assert(enemy.mist);c.draw(.01);
  if(i===1){
   wait(()=>!enemy.mist);wait(()=>enemy.ready);E();assert(enemy.mist)
   go(P.wheel);E();E();assert(enemy.pinned);go(P.bell)
  }
  slash()
 }
 assert(!combat);checkR('copper');assert(r().silent);assert.equal(player.guardian.seals,1)
 interact('return');interact('horses')
 if(ka){interact('horses',P.net);interact('horses',P.mint)}
 interact('horses',P.mint);interact('align');interact('done')
 assert.equal(camp,1);assert.equal(level(),3);assert(saba);assert.equal(r().boot,2);assert(r().sword);assert(r().map)
 start(save);assert.equal(camp,1);assert(saba);assert.equal(objective().s,198);assert.equal(player.guardian.chains,0)
 go(stages[1]);update(.02,false);assert(combat)
}
for(let i=0;i<107;i++){
 for(const d of [0,1]){assert(riverTracks[d][i][0]>.25);assert(riverLines[i][1+d])}
 if(![77,83].includes(i))assert(visited.has(200+i),'Missing shot '+i)
}
console.log('Riverfolk passed both routes, reloads, optional quest, boss, missed signals, exit')
}
})()
`
eval(boot.replace('setAttribute(){},','click(){this.onclick?.()},setAttribute(){},')+main+'\x60,ctx).catch(e=>{console.error(e);process.exitCode=1})')
