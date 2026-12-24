const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','realm','life','hunt','winter','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;createScenery();addRegions()
// Exercise both arms throughout the cycle, including partial blends during
// speed changes. A disappearing wrist or elbow flip must fail the test.
for(const side of [-1,1])for(const speed of [1.05,2.32,3.6])for(const fly of [0,.25,.5,.75,1]){
 let prior
 for(let j=0;j<=120;j++){
  const c=swimCycle({phase:j*pi/60,swim:fly},speed)
  const arm=strokeLimb(c,side)
  if(prior){
   assert(arm.shoulder.angleTo(prior.shoulder)<.3)
   assert(arm.elbow.angleTo(prior.elbow)<.3)
  }
  const flexion=swimDown.angleTo(swimDown.clone().applyQuaternion(arm.elbow))
  assert(flexion<2.4&&flexion>0)
  prior=arm
 }
}
const step=n=>{for(let t=0;t<n;t++)update(1/60,false)}
const base={region:2,camp:3,x:shoreX(325)+1,s:325,hp:100,mounted:false,heading:-pi/2,potions:4,found:[]}
function load(q={}){keys={};start({...base,...q})}
load()
console.info('Black Sea fleet',fleet.map(b=>[b.x,b.s,hullClear(b,b.x,b.s,b.yaw)]))
for(const b of fleet)assert(hullClear(b,b.x,b.s,b.yaw))
assert.equal(fleet.length,3)
for(let id=0;id<3;id++){
 const b=fleet[id]
 if(id)load({x:jettyX-4.5,s:343+Math.sign(b.s-343)})
 else load()
 assert.equal(nearSkiff(player)?.id,id)
 action('KeyE');step(55)
 assert.equal(offshore?.boat?.id,id);assert.equal(offshore.crew,b)
 const x=player.x
 keys={KeyW:true};step(160);keys={}
 console.info('Rowed boat',id,x-player.x)
 assert(player.x<x-10)
 action('Space');step(43)
 assert(offshore&&!offshore.boat);assert(nearSkiff(player,true)===b)
 assert.equal(b.speed,0)
 assert(offshore.buddy&&swimSpace(saba)&&distance(player,saba)>.62)
 const partner={x:saba.x,s:saba.s}
 const anchor={x:b.x,s:b.s}
 checkpoint();let afloat=JSON.parse(JSON.stringify(save));start(afloat)
 assert(offshore&&!offshore.boat&&offshore.crew===b)
 assert(distance(b,anchor)<1e-7)
 assert(offshore.buddy&&distance(partner,saba)<1e-6)
 delete afloat.coastTrip.partner
 start(afloat)
 assert(offshore.buddy&&swimSpace(saba),'prior sea saves restore a nearby partner')
 action('KeyE');step(58)
 assert.equal(offshore?.boat,b)
 keys={KeyA:true};step(42);keys={};step(32);assert(Math.abs(b.yaw+pi/2)>.45)
 checkpoint();start(JSON.parse(JSON.stringify(save)))
 assert.equal(offshore.boat,b);assert.equal(offshore.crew,b)
 action('Space');step(41)
 heading=pi/2;keys={KeyW:true,ShiftLeft:true}
 for(let t=0;t<780&&offshore;t++)step(1)
 assert(!offshore,'swim to shore '+id)
 assert(!player.mounted&&saba&&!saba.mounted)
}
load({camp:2});assert(!saba);action('KeyE');step(60);assert(!offshore.crew);action('KeyE');step(55);assert(!offshore);assert(!saba)
load({s:306,x:shoreX(306)+5});keys={KeyW:true};step(190)
assert(offshore&&!offshore.boat);keys={};let d=player.x;step(50);assert.equal(player.x,d)
keys={KeyS:true};step(220);keys={};assert(!offshore)
load({x:jettyX-5,s:342});action('KeyE');step(60);action('KeyE');step(60)
assert(!offshore&&onJetty(player.x,player.s))
load({mounted:true,s:325,x:shoreX(325)+5});keys={KeyW:true};step(100);assert(player.mounted&&!offshore)
load({sabaWait:true})
action('KeyE');step(55);assert(offshore.boat&&!offshore.crew&&saba.wait)
keys={KeyW:true,ShiftLeft:true};step(790);assert(player.x<LIMITS.minX&&offshore.boat.speed>0);step(5800);assert(player.x>=worldEdge.minX&&player.x<worldEdge.minX+6&&offshore.boat.speed===0)
keys={KeyS:true};step(100);assert(offshore.boat.speed<0)
load({x:shoreX(325)+1});action('KeyE');step(55);action('Space');step(48)
assert(offshore&&!offshore.boat&&nearSkiff(player,true))
load({x:landings[0].x,s:landings[0].s});action('KeyT');assert(voyage&&!offshore)
action('KeyT');assert(!voyage&&!offshore)
console.info('All three boats, both save states, Saba gating, swimming, deck and horse boundary passed')
;(async()=>{
 castModels.saba=await readCast('saba',bytes('Saba-Archer(1)'),async()=>({}))
 W=960;H=540;F=556
 for(const [n,o] of scenery.entries()){o.y=altitude(o.x,o.s);o.rot=n*2.399;o.v=n%3}
 // Exercise the complete camera, crew, draw queue and HUD path without a browser.
 const canvas=new Proxy({width:330,height:330},{get:(o,k)=>o[k]||(()=>{})})
 const getEl=document.getElementById
 document.getElementById=id=>{let o=getEl(id);o.getContext=()=>canvas;return o}
 ctx=canvas;depth=new Float32Array(W*H)
 weather=()=>{}
 let drawn=0
 gpu={begin(){},queue(o){
  assert(o.matrixWorld.elements.every(Number.isFinite))
  drawn++
 },flush(){}}
 load();action('KeyE')
 for(let i=0;i<5;i++){step(10);update(1/60,true)}
 assert(offshore.boat)
 const b=offshore.boat,low=[Infinity,Infinity,Infinity,Infinity],high=low.map(()=>-Infinity)
 keys={KeyW:true,ShiftLeft:true};step(135)
 for(let i=0;i<19;i++){
  step(2);update(1/60,true)
  b.rig.oars.forEach((o,j)=>{
   const tip=new T.Vector3(0,2.45,0).applyMatrix4(o.matrixWorld)
   low[j]=Math.min(low[j],tip.y-seaY);high[j]=Math.max(high[j],tip.y-seaY)
  })
 }
 console.info('Oar travel vs water',low,high,drawn)
 for(let i=0;i<4;i++)assert(low[i]<-.05&&high[i]>.03,'oar must submerge and recover '+i)
 assert(drawn>0)
 const facing=o=>new T.Vector3(0,0,1).transformDirection(o.matrixWorld)
 const ed=coastalModels.root,archer=offshore.sabaBase
 const toward=new T.Vector3().setFromMatrixPosition(archer.matrixWorld).sub(ed.position).normalize()
 assert(facing(ed).dot(toward)>.94&&facing(archer).dot(toward)<-.94,'crew face each other')
 keys={};action('Space')
 for(let i=0;i<9;i++){step(4);update(1/60,true)}
 assert(offshore.buddy&&distance(saba,b)>1.18)
 assert(!offshore.boat)
 heading=b.yaw+pi/2;keys={KeyW:true};step(100);keys={}
 assert(!nearSkiff(player,true))
 const v=offshore
 assert(distance(player,saba)<2.55&&swimSpace(saba))
 const hands=()=>coastalModels.hero.arms.map(a=>a.hand.matrixWorld.elements[13]-seaY)
 let left=false,right=false
 keys={KeyW:true}
 for(let i=0;i<25;i++){
  step(2);update(1/60,true)
  const [l,r]=hands()
  left||=l>.1&&r<-.1;right||=r>.1&&l<-.1
 }
 assert(left&&right,'front crawl alternates reach and pull')
 keys.ShiftLeft=true;step(56)
 let dip=false,breath=false,sweep=false
 for(let i=0;i<32;i++){
  step(2);update(1/60,true)
  const [l,r]=hands(),head=coastalModels.hero.head.matrixWorld.elements[13]-seaY
  dip||=head<-.2;breath||=head>.1;sweep||=l>.03&&r>.03
  assert(v.swim>.98&&distance(player,saba)<2.9&&swimSpace(saba))
 }
 assert(dip&&breath&&sweep,'butterfly includes a dive, breath and two-arm recovery')
 keys={};action('Tab');keys={KeyW:true}
 for(let i=0;i<700&&!nearSkiff(player,true);i++)step(1)
 assert(nearSkiff(player,true)===b);keys={}
 action('KeyE')
 for(let i=0;i<10;i++){step(5);update(1/60,true)}
 assert(offshore.boat&&!offshore.buddy&&distance(saba,offshore.boat)<.01)
 keys={KeyW:true};step(114);keys={};action('Space');step(54)
 let max=0
for(let [x,s] of [[-4,2.2],[-4,-2.1],[4,-2.1],[4,2.1],[0,2.1],[-12,11]]){
 keys={KeyW:true,ShiftLeft:true}
 for(let t=0;t<360;t++){
  heading=Math.atan2(b.x+x-player.x,b.s+s-player.s)
  if(Math.hypot(b.x+x-player.x,b.s+s-player.s)<.1)break
  step(1)
  max=Math.max(max,distance(player,saba));assert(swimSpace(saba))
 }
 assert(Math.hypot(b.x+x-player.x,b.s+s-player.s)<.11)
}
 assert(max<3.2,'partner should follow around the hull')
 console.info('Opposing seats, swim strokes, diving, partner and reboarding passed')
})()
`,ctx)
