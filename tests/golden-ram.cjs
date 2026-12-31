const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;createScenery();addRegions()
const step=n=>{for(let t=0;t<n;t++)update(1/60,false)}
const base={region:2,camp:3,x:shoreX(325)+1,s:325,hp:100,mounted:false,heading:-pi/2,potions:4,found:[]}
function load(q={}){keys={};start({...base,...q})}
const elements=new Map(),getElement=document.getElementById
document.getElementById=id=>{
 if(!elements.has(id))elements.set(id,getElement(id))
 return elements.get(id)
}
const inn=landmarks.find(q=>q.id==='ram')
assert(clearPoint(inn.x,inn.s,.62,obstaclesNear(inn.x,inn.s,3)))
load({x:inn.x,s:inn.s,camp:5,hp:72})
action('KeyE')
let t=player.tavern
assert(t&&atExit(t)&&!rideTransition)
keys.KeyW=true;step(165);keys={}
assert(atCounter(t)&&t.s<2)
const reference=save
assert.equal(innLines.length,5)
let previous=-1
for(let n=0;n<7;n++){
 opts.ka=!!(n%2)
 action('KeyE')
 assert(t.pour&&t.round!==previous)
 previous=t.round
 step(30);action('KeyE')
 assert(t.pour<2.1)
 step(95)
 assert(t.served&&$('bark').textContent.includes(innLines[t.round][+opts.ka]))
 step(30)
 assert(t.sip!=null);action('KeyE');assert.equal(t.pour,0)
 step(200);assert(t.sip==null&&t.empty&&!t.served)
}
checkpoint();assert.equal(reference,save);assert.equal(potions,4)
assert.equal(camp,5);assert.equal(player.hp,72)
assert(!innClear(-3.76,-2.61)&&!innClear(0,2.86))
assert.equal(pubInscription,'ႢႤႨႺႠႱ ႮႠႡႨ')
assert(!innClear(2.89,-.61)&&!innClear(4.24,3.23)&&innClear(0,-.61))
let draws=0
gpu={begin(){},flush(){},queue(o){draws++;assert(o.matrixWorld.elements.every(Number.isFinite))}}
ctx=new Proxy({},{get:()=>()=>ctx});W=800;H=480;F=490
// The offset camera would end behind a support without retraction.
const beforePost=[t.x,t.s,heading]
t.x=2.47;t.s=.84;heading=0;paintInn(t,.016)
assert(viewS>-.61&&Math.hypot(viewX-2.89,viewS+.61)>=.393)
assert.equal(cam.pub,false)
;[t.x,t.s,heading]=beforePost
action('KeyE');step(69);paintInn(t,.016);assert(draws>15)
step(81)
for(const time of [.42,.9,1.36,1.87,2.38,2.89]){
 t.sip=time;paintInn(t,.016);
 const rig=rigs.get(t),cup=innSet.tankard;
 const grip=new T.Vector3(.155,.115,0).applyMatrix4(cup.matrixWorld)
 assert(grip.distanceTo(rig.arms[0].hand.getWorldPosition(new T.Vector3()))<.01)
 if(time>=1.36&&time<=1.87){
  const lip=new T.Vector3(0,.093,.128).applyMatrix4(rig.head.matrixWorld)
  const rim=new T.Vector3(0,.215,.089).applyMatrix4(cup.matrixWorld)
  assert(lip.distanceTo(rim)<.01)
 }
}
assert(!innSet.foam.visible)
keys.KeyS=true;step(1);assert(t.sip==null&&!t.pour);step(171);keys={};assert(atExit(t));action('KeyE')
assert(!player.tavern&&!player.mounted&&atInn(player)&&!rideTransition)
assert.equal(save.x,inn.x)
// Each visit has its own indoor actors. A waiting or unrecruited Saba stays out.
for(const data of [{camp:2},{camp:3,sabaWait:true}]){
 load({x:inn.x,s:inn.s,...data});action('KeyE')
 t=player.tavern;assert(t&&!t.friend)
 assert(!pubBeat(t,hearthTable).active)
 action('KeyE')
}
load({x:inn.x,s:inn.s,camp:3})
const outdoor={x:saba.x,s:saba.s}
action('KeyE');t=player.tavern
assert(t.friend&&t.friend!==saba)
step(60);assert(t.friend.s>-4.68&&t.friend.speed>0&&!t.friend.seat)
Object.assign(t,{x:-1.49,s:-1.24})
step(150)
assert(t.friend.speed===0&&distance(t.friend,t)>.59)
Object.assign(t,{x:0,s:0});step(365)
assert.equal(t.friend.seat,1)
assert(distance(t.friend,{x:-3.04,s:1.45})<.01)
assert.equal(distance(saba,outdoor),0)
Object.assign(t,{x:-2.32,s:.65})
step(1);assert(!$('bark').hidden&&$('bark').textContent.includes('Giorgi'))
opts.ka=true;step(1);assert($('bark').textContent.includes('გიორგი'))
opts.ka=false;step(274);assert($('bark').textContent.includes('Saba'))
Object.assign(t,{x:0,s:1});step(1);assert($('bark').hidden)
assert.equal(innSet.regulars.length,7)
for(const guest of innSet.regulars){
 const names=pubPairs[guest.index].names[guest.side===1?1:0];
 assert.equal(names.join(','),ksaniCast[guest.r.portrait].slice(0,2).join(','));
 assert(guest.r.head.getObjectByName('Sculpted NPC head'))
}
const drinker=innSet.regulars[1]
viewX=0;viewS=-7;U=1;V=0
paintRegular(drinker,{elapsed:0})
const down=drinker.cup.getWorldPosition(new T.Vector3())
paintRegular(drinker,{elapsed:1.9})
assert(drinker.cup.getWorldPosition(new T.Vector3()).y>down.y+.3)
assert(drinker.cup.rotation.x<-.85)
Object.assign(t,{x:0,s:-4});action('KeyE')
assert(!player.tavern&&$('bark').hidden&&distance(saba,outdoor)===0)
console.info('Seated patrons, mug lift, localized chatter, Saba entry, yielding, seating and return passed')
load({x:-207,s:498})
step(70)
let q=player.spirit;q.s=player.s+14;q.x=player.x
let gait=[]
for(let j=0;j<55;j++){
 step(1)
 const [left,right]=q.rig.legs
 gait.push(left.foot.matrixWorld.elements[13]-right.foot.matrixWorld.elements[13])
}
assert(q.running>.91&&Math.min(...gait)<-.11&&Math.max(...gait)>.11)
console.info('Golden Ram entry, collisions, pouring, five jokes, localization, return, save and alternating stride passed')
`,ctx)

// Keep the real GLB, skin and clips. A one-pixel decoder stands in for
// browser image decoding, which is unavailable in this VM.
vm.runInNewContext(`
(async()=>{
 let requests=0,images=0;
 const readGLB=readCast;
 readCast=(key,data)=>readGLB(key,data,async blob=>{
  assert(blob.size>0);images++;
  return {w:1,h:1,data:new Uint32Array([0xffffffff])}
 });
 globalThis.fetch=async url=>{
  assert.equal(url,'Gates.glb');requests++;
  return {ok:true,arrayBuffer:()=>bytes('Gates')}
 };
 keeperPrefetched=false;
 const pending=prepareGates(true);
 assert.equal(pending,prepareGates());
 await pending;
 assert.equal(requests,1);assert(images>0);
 const keeper=castModels.Gates;
 assert(keeper&&keeper.bones.length<=26);
 assert(keeper.serve.duration>0&&keeper.duration>0);
 const jawIndex=keeper.bones.findIndex(b=>b.node.name==='Jaw');
 assert(jawIndex>0&&keeper.chunks.some(c=>c.j.some((j,i)=>j===jawIndex&&c.w[i]>.25)));
 const names=new Set();
 gpu.queue=o=>{
  assert(o.matrixWorld.elements.every(Number.isFinite));
  if(o.geometry.userData.skeleton?.palette===keeper.palette)names.add(o.name)
 };
 const room={tankard:innSet.tankard,stream:innSet.stream,foam:innSet.foam};
 const guest={x:-.17,s:1.92,elapsed:2};
 viewS=1.9;viewX=0;
 for(let frame=0;frame<=150;frame++){
  const f=frame/60;
  guest.pour=2.5-f;guest.served=f>=1.88;
  drawGates(room,guest);
  assert(keeper.palette.every(Number.isFinite));
  if(frame===72){
   const top=new T.Vector3(0,.5,0).applyMatrix4(room.stream.matrixWorld);
   const bottom=new T.Vector3(0,-.5,0).applyMatrix4(room.stream.matrixWorld);
   assert(top.y>bottom.y+.12&&bottom.distanceTo(pourEnd)<1e-5);
   assert(room.foam.visible)
  }
 }
 assert(names.has('Gates | Head')&&names.has('Gates | Tankard')&&!room.reserve);
 assert(Math.abs(room.tankard.position.z+2.43)<1e-5);
 globalThis.guardianChapter={inPub:true,cueIndex:145};
 guest.barman=1;guest.cleared=1;drawGates(room,guest);
 assert(keeper.keeper.jaw.rotation.x>.08);
 guardianChapter.cueIndex=146;guest.barman=0;drawGates(room,guest);
 assert(Math.abs(keeper.keeper.jaw.rotation.x)<1e-6&&room.tankard.position.x<-.8);
 viewS=-4;drawGates(room,guest);
 assert(keeper.tiers[0]&&keeper.tiers[1]);
 console.info('Gates GLB, cached loading, idle, serve, stream, handoff, speaking, ring reveal and distance tiers passed')
})()
`,ctx).catch(error=>{console.error(error);process.exitCode=1})
