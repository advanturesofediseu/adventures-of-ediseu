// Exercise the actual scene generator, rider controls, polar geometry and bird rigs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
process.chdir(require('node:path').resolve(__dirname,'../dist'))
const read=name=>fs.readFileSync(name+'.js','utf8')
const elements=new Map(),saved=new Map()
let seed=9915,override
const math=Object.create(Math)
math.random=()=>override??((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const ctx={roll:value=>{override=value},console,assert,Math:math,performance,gpu:null,scale3:1,THREE:require(process.cwd()+'/three.js'),
 matchMedia:()=>({matches:false}),window:{addEventListener(){}},Image:class{},Audio:class{pause(){}play(){return Promise.resolve()}},
 document:{body:{},getElementById(id){
  if(!elements.has(id))elements.set(id,{classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}})
  return elements.get(id)
 }},
 localStorage:{setItem:(k,v)=>saved.set(k,v),getItem:k=>saved.get(k)}}
const files=['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','polar','birds','eagle','navigation','cast']
vm.runInNewContext(files.map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions();
const base={region:2,camp:0,hp:100,potions:3,x:0,s:0,found:[],mounted:true};
start(base);
assert.equal(crows.length,30);
assert.equal(new Set(crows.map(c=>sector(c.x,c.s))).size,10);
assert(islands.every(a=>crows.some(c=>isleAt(c.x,c.s)===a)));
assert.equal(new Set(crows.flatMap(c=>c.perches.map(q=>q.tree))).size,90);
const launched=new Set(),landed=new Set();
for(let i=0;i<840;i++){
 birdTick(.05);
 for(const c of crows){
  if(c.mode==='flight')launched.add(c);
  if(c.mode==='perch'&&c.index!==0){
   landed.add(c);
   const q=c.perches[c.index];assert.equal(distance(c,q),0);assert.equal(c.y,q.y)
  }
 }
}
assert.equal(launched.size,30);assert.equal(landed.size,30);assert.equal(player.hp,100);
console.info('30 crows, 90 unique trees, all sectors and islands, 30 successful flights')
const swimmers=penguins.filter(b=>b.mode==='swim'),sleepers=penguins.filter(b=>b.mode==='sleep');
assert.equal(penguins.length,50);assert.equal(sleepers.length,8);assert.equal(swimmers.length,16);
assert.equal(new Set(penguins.map(b=>b.variant)).size,5);
assert.equal(new Set(penguins.map(b=>b.height)).size,50);
const families=[...new Set(penguins.filter(b=>b.family!=null).map(b=>b.family))].map(id=>penguins.filter(b=>b.family===id));
assert.equal(families.length,6);
for(const g of families){
 assert.equal(g.length,4);assert.equal(g.filter(b=>b.variant===4).length,2)
}
for(const l of polarLakes){
 assert.equal(swimmers.filter(b=>b.l===l).length,2);
 const b=sleepers.find(b=>b.l===l);assert.equal(distance(b,b.floe.q),0);
 assert.equal(b.y,l.y+b.floe.h+.04)
}
for(let i=0;i<200;i++){
 for(const b of penguins){
  movePenguin(b,i*.25);
  assert.equal(sector(b.x,b.s),5);
  if(b.mode==='swim'){
   assert.equal(polarPool(b.x,b.s),b.l);
   assert(lakeFloes(b.l).every(f=>distance(b,f.q)>f.width+.51));
   assert.equal(b.y,b.l.y)
  }else if(b.mode==='walk'){
   assert(!polarPool(b.x,b.s));assert.equal(b.y,floorLevel(b.x,b.s))
  }else assert.equal(distance(b,b.floe.q),0)
 }
 for(const family of families)for(const a of family)for(const b of family){
  if(a===b)continue;
  assert(distance(a,b)<2.2&&distance(a,b)>.57)
 }
}
console.info('50 penguins, 6 coherent families, dry walking routes, swimmers and sleepers at all 8 lakes')
for(const far of [true,false]){
 const seen=new Set();
 for(const root of [poseCrow(crows[0],far),...penguins.map(b=>posePenguin(b,far)),branchModel()]){
  root.traverse(o=>{
   assert(o.matrixWorld.elements.every(Number.isFinite));
   if(!o.isMesh||seen.has(o.geometry))return;
   seen.add(o.geometry);
   for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite));
   assert(o.geometry.index.array.every(i=>i<o.geometry.attributes.position.count))
  })
 }
}
function ride(heading,sprint,abort=false){
 start({...base,heading});
 const c=crows[0],q=c.perches[0];
 // Start just behind the roost. Force a successful chance roll only at take-off.
 player.x=q.x-9*sin(heading);player.s=q.s-9*cos(heading);
 player.speed=sprint?13.8:6.3;crowCooldown=0;
 roll(.1);
 birdTick(.02);roll();
 assert.equal(divingCrow,c);
 let reached=false;
 for(let i=0;i<180&&divingCrow;i++){
  now+=.033;
  player.x+=sin(heading)*player.speed*.033;player.s+=cos(heading)*player.speed*.033;
  if(c.mode==='dive'){
   reached=true;
   if(abort)player.mounted=false
  }
  birdTick(.033)
 }
 assert(reached);assert(!divingCrow);assert(crowCooldown>20);
 if(abort)assert.equal(player.hp,100);
 else{
  assert.equal(player.hp,97);assert(c.mode==='flight');
  assert((player.x-c.x)*sin(heading)+(player.s-c.s)*cos(heading)>.2,'only behind the rider')
 }
}
for(const angle of [0,pi/2,pi,-pi/2]){
 ride(angle,false);ride(angle,true);ride(angle,true,true)
}
start({...base,mounted:false});player.speed=5;
for(let i=0;i<1200;i++)birdTick(.04);
assert(!divingCrow);assert.equal(player.hp,100);
start(base);keys={KeyW:true};
for(let i=0;i<135;i++)update(1/60,false);
assert(player.mounted&&player.s>8);checkpoint();start(save);
assert.equal(crows.length,30);assert.equal(penguins.length,50);
assert(!divingCrow&&crows.every(c=>c.mode==='perch'));
console.info('Valid near/far models, rear attacks at trot and gallop, dismount cancellation, walking safety, restart')
const audioEvents=[];
const playEffect=effect;
begun=true;effect=(name,level,rate=1,pan=0)=>audioEvents.push({name,level,rate,pan,t:now});
function ticks(n){for(let i=0;i<n;i++)update(1/60,false)}
function numSounds(name){return audioEvents.filter(q=>q.name===name).length}
start({...base,mounted:false,heading:0});
const perch=crows[0];
perch.wait=24;
for(let i=0;i<520;i++){now+=.05;birdTick(.05)}
const calls=audioEvents.filter(e=>e.name.startsWith('caw'));
assert(calls.length>=2&&calls.every(e=>e.t<now-2));
assert(calls[0].name!==calls[1].name&&calls[0].pan<0);
assert(numSounds('wings')>=1);
const count=audioEvents.length;
player.x=5000;
for(let i=0;i<300;i++){now+=.05;birdTick(.05)}
assert.equal(audioEvents.length,count);
console.info('Spaced perched caws, stereo direction, wingbeats and distance attenuation passed');
start({...base,mounted:false,heading:0});
const unit=penguins.filter(b=>b.family===8);
const chick=unit[2],parent=unit[0];
keys={};
function placeNear(b,dx=0,ds=-.83){
 const q=penguinSpot(b);
 Object.assign(player,{x:q.x+dx,s:q.s+ds,speed:0,angle:0});
 assert.equal(penguinTarget(player),b)
}
function nearFamily(b){
 const x=b.origin.x-b.home.x,s=b.origin.s-b.home.s;
 placeNear(b,.74*x/Math.hypot(x,s),.74*s/Math.hypot(x,s))
}
nearFamily(chick);
penguinCallDelay=.1;
ticks(12);assert(numSounds('peep')+numSounds('bray')>=1);
nearFamily(chick);
const initial=unit.map(b=>({x:b.x,s:b.s}));
const state=horseState.state;
action('KeyE');assert.equal(player.petPenguin.bird,chick);
action('KeyE');assert.equal(horseState.state,state);
ticks(70);
assert(player.petPenguin.stroke>.65);
assert.equal(numSounds('chirrup'),1);
assert(unit.every((b,i)=>distance(b,initial[i])<1e-6&&b.walk===0));
drawTree=()=>{};U=1;V=0;W=1366;H=768;F=820;
function checkReach(b){
 viewX=player.x;viewS=player.s-4;
 animateFigure(player,1/60);
 const r=rigs.get(player),glove=r.arms[1].hand.localToWorld(new T.Vector3(0,-.058,0));
 const crown=penguinModels.get(b.variant).head.localToWorld(new T.Vector3(0,.255,.018));
 const delta=glove.distanceTo(crown);
 console.info('Hand distance',b.mode,b.variant,delta);
 assert(delta<.14)
}
checkReach(chick);ticks(112);
assert(!player.petPenguin);assert.equal(numSounds('chirrup'),1);
assert(unit.every((b,i)=>distance(b,initial[i])<.4));
nearFamily(parent);action('KeyE');ticks(67);checkReach(parent);
keys.KeyW=true;ticks(1);assert(!player.petPenguin);keys={};
for(const kind of ['sleep','swim']){
 const b=penguins.find(b=>b.mode===kind);
 placeNear(b);action('KeyE');ticks(68);assert(player.petPenguin?.responded);
 checkReach(b);ticks(120);assert(!player.petPenguin);assert.equal(b.mode,kind)
}
nearFamily(chick);
player.mounted=true;assert(!penguinTarget(player));player.mounted=false;
player.fishing={};assert(!penguinTarget(player));delete player.fishing;
const floe=penguins.find(b=>b.mode==='sleep');
placeNear(floe);
const bear=polarBears[0];Object.assign(bear,{x:player.x-1.6,s:player.s,mode:'sniff'});
assert.equal(penguinTarget(player),floe);
bear.x=player.x-.4;
assert.equal(penguinTarget(player),undefined);
action('KeyE');assert.equal(player.petBear,bear);assert(!player.petPenguin);
console.info('E priority, family pause and resume, petting poses and cancellation passed');
audioEvents.length=0;
start({...base,heading:0});keys={ShiftLeft:true};ticks(12);
assert.equal(numSounds('urge'),0);
keys.KeyW=true;ticks(145);
assert.equal(numSounds('urge'),1);assert.equal(numSounds('gallop'),0);
assert(audioEvents.filter(e=>e.name.startsWith('hp-')).length>10);
keys.ShiftLeft=false;ticks(12);keys.ShiftRight=true;ticks(5);assert.equal(numSounds('urge'),2);
keys.ShiftRight=false;ticks(5);keys.ShiftRight=true;ticks(122);assert.equal(numSounds('urge'),2);
opts.dub=2;keys.ShiftRight=false;ticks(1);keys.ShiftLeft=true;ticks(14);assert.equal(numSounds('urge'),2);
opts.dub=0;opts.sound=false;keys.ShiftLeft=false;ticks(1);keys.ShiftLeft=true;ticks(9);assert.equal(numSounds('urge'),2);
opts.sound=true;
start({...base,mounted:false});keys={KeyW:true,ShiftLeft:true};ticks(20);assert.equal(numSounds('urge'),2);
console.info('One cue per gallop, both Shift keys, cooldown, voice mute and no cue on foot passed');
start({...base,mounted:false,heading:0});
keys={};audioEvents.length=0;
for(const b of polarBears){
 Object.assign(player,{x:b.x+14,s:b.s,speed:0});
 b.growlWait=.06;
 const before=audioEvents.length;
 for(let j=0;j<120;j++)polarTick(1/60);
 const calls=audioEvents.slice(before).filter(e=>e.name==='bear-growl'||e.name==='bear-grumble');
 assert.equal(calls.length,1);
 assert(calls[0].pan<0&&calls[0].level>.04&&calls[0].level<.56);
 assert(b.growlWait>9);
 Object.assign(player,{x:b.x,s:b.s+1.94});
 b.angle=0;
 assert(petBear(player));assert.equal(player.petBear,b);
 const count=numSounds('bear-pleased');
 for(let j=0;j<31;j++)polarTick(1/60);
 assert.equal(numSounds('bear-pleased'),count);
 for(let j=0;j<135;j++)polarTick(1/60);
 assert.equal(numSounds('bear-pleased'),count+1);assert(!player.petBear)
}
assert.equal(numSounds('bear-pleased'),8);
start({...base,mounted:false});
const bearPet=polarBears[0];
Object.assign(player,{x:bearPet.x,s:bearPet.s+1.94});
bearPet.angle=0;assert(petBear(player));
keys.KeyW=true;polarTick(.03);keys={};
assert(!player.petBear);
for(let j=0;j<30;j++)polarTick(1/60);
assert.equal(numSounds('bear-pleased'),8);
console.info('All eight bears growl in range and hum once on contact. Early cancellation stays quiet.');
audioEvents.length=0;
for(const b of penguins.filter(b=>b.mode==='swim')){
 const start=audioEvents.length;
 for(let i=0;i<270;i++){
  now+=1/60;movePenguin(b,now);player.x=b.x+2;player.s=b.s;
  paddleSound(b,player)
 }
 const sounds=audioEvents.slice(start);
 assert(sounds.length>=1&&sounds.length<=3);
 assert(sounds.every(e=>e.name.startsWith('paddle')&&e.level>0&&e.pan<0));
 if(sounds.length>1)assert(sounds[0].name!==sounds[1].name)
}
player.x=1000;const beforeFar=audioEvents.length;
for(let j=0;j<600;j++){now+=1/60;birdTick(1/60)}
assert.equal(audioEvents.length,beforeFar);
console.info('Sixteen swimmers, varied splashes timed to strokes, silent at distance');
effect=playEffect;
let played=0,stopped=0,balance;
ac={state:'running',destination:{},createGain:()=>({gain:{},connect(){},disconnect(){}}),
 createStereoPanner:()=>({pan:{set value(v){balance=v}},connect(){},disconnect(){}}),
 createBufferSource:()=>({playbackRate:{},connect(){},start(){played++},stop(){stopped++;this.onended()}})};
effectCache.set('caw0',{});
wildlifeSound({x:player.x+3,s:player.s},'caw0',.5,30);
assert(played===1&&balance>0&&playingEffects.size===1);
opts.sound=false;soundMix();assert.equal(stopped,1);assert.equal(playingEffects.size,0);
effect('caw0');assert.equal(played,1);
console.info('Decoded playback, stereo pan and master mute passed');

`,ctx)
