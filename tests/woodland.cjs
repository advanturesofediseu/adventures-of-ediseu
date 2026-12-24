const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={scale3:1,gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
const elements=new Map()
function element(){
 const parts=new Map()
 return {style:{},dataset:{},classList:{toggle(){}},children:[],replaceChildren(){this.children=[]},append(el){this.children.push(el)},
   querySelector(key){if(!parts.has(key))parts.set(key,element());return parts.get(key)},
   setAttribute(){},showModal(){this.open=true},close(){this.open=false},getContext(){}}
}
Object.assign(ctx.document,{createElement:element,getElementById(id){
 if(!elements.has(id))elements.set(id,element())
 return elements.get(id)
}})
Object.assign(ctx,{clearTimeout(){},setTimeout(){}})
const files=['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle']
vm.runInNewContext(files.map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
const base={region:2,camp:0,x:0,s:0,hp:95,potions:3,found:[]}
{
start({...base,...woodYard.pin,mounted:false})
assert.equal(satchel.snapshot().coins,2)
assert(woodYard.near(player))
assert(clearPoint(player.x,player.s,.72,obstaclesNear(player.x,player.s,2)))
assert(!clearPoint(-322.4,326,.39,obstaclesNear(-322.4,326,2)))
action('KeyF')
assert.equal(save.inventory.counts.wood,1)
assert.equal(save.inventory.coins,0)
assert.equal(save.woodStock,2)
start(save);action('KeyF')
assert.equal(satchel.snapshot().coins,0)
assert.equal(satchel.snapshot().counts.wood,1)
const full=new Inventory()
for(let i=0;i<50;i++)full.add('pear')
assert.equal(full.buyWood(woodYard),'full');assert.equal(full.coins,2)
assert.equal(woodYard.stock,2)
const cuts=new Set(),a=woodYard.worker
const record=drawTree
let seen=0;const contacts=new Set()
drawTree=g=>{g.traverse(m=>{assert(m.matrixWorld.elements.every(Number.isFinite));if(m.name==='Wood axe'){
 seen++;
 if(a.mode==='chop'&&Math.abs(a.t-1.68)<.01){
  const pos=m.localToWorld(new T.Vector3(0,-.18,.5)),b=woodYard.trees[a.index]
  assert(Math.hypot(pos.x-b.x,pos.z+b.s)<.34&&pos.y>b.y+.35)
  contacts.add(a.index)
 }
}})}
viewX=-320;viewS=300;U=1;V=0
const obs=obstaclesNear(-322,326,20)
for(let i=0;i<60*60;i++){
 now+=1/60;woodYard.tick(1/60)
 if(i%12===0||Math.abs(a.t-1.68)<.01)woodYard.draw()
 if(a.mode==='fell')cuts.add(a.index)
 assert(clearPoint(a.x,a.s,.39,obs),[a.x,a.s,a.mode])
}
assert(seen>0);assert.equal(contacts.size,2);assert.equal(cuts.size,2);assert(woodYard.stock>=4)
drawTree=record
console.info('Koxi, both trees, deliveries, lumber rack collision, one-time coins, full inventory, purchase and reload passed')
}
{
 assert.equal(wild.filter(isForestFox).length,55)
 const crash=traders.find(w=>w.loose)
 assert(crash&&traders.filter(w=>!w.loose).length===2)
 const d=crash.driver
 start({...base,x:d.x-1,s:d.s-1,mounted:false})
 assert(fallenDriver(player))
 action('KeyE')
 assert.equal($('bark').textContent,"What am I going to tell my grandpa, he will kill me!")
 assert.equal(player.whistle||0,0)
 const pos={...crash.loose},render=drawTree
 drawTree=g=>g.traverse(m=>assert(m.matrixWorld.elements.every(Number.isFinite)))
 drawAccident(crash)
 assert(crash.mesh.root.rotation.z>1.2)
 assert.equal(d.name,'Kupre')
 assert(crash.mesh.root.getObjectByName('Broken wheel'))
 assert(!crash.mesh.horse.g.parent&&!crash.mesh.driver.body.parent)
 assert(!crash.mesh.horse.g.getObjectByName('Trace'))
 for(let i=0;i<360;i++)tradeTick(1/60)
 assert(distance(pos,crash.loose)>.3||crash.loose.stride>1)
 for(let i=0;i<12*60;i++)tradeTick(1/60)
 drawAccident(crash);assert.equal(crash.loose.sleep,1)
 const sleeping={...crash.loose}
 for(let i=0;i<5*60;i++)tradeTick(1/60)
 assert.equal(distance(sleeping,crash.loose),0)
 for(let i=0;i<16*60;i++)tradeTick(1/60)
 drawAccident(crash);assert.equal(crash.loose.sleep,0)
 assert(crash.loose.stride>sleeping.stride)
 assert(clearPoint(crash.center-11,109,.65,obstaclesNear(crash.center-11,109,2)))
 drawTree=render
 console.info('Bridge accident, driver dialogue and free horse passed')
 for(const f of wild.filter(isForestFox)){
  const reachable=Array.from({length:24},(_,i)=>i*pi/12).some(t=>{
   const p={...player,x:f.x+1.25*sin(t),s:f.s+1.25*cos(t),speed:0};
   return clearPoint(p.x,p.s,.42,obstaclesNear(p.x,p.s,2))&&foxTarget(p)===f
  })
  assert(reachable,'Fox should spawn within reach on foot')
 }
 const fox=wild[0],q=safeSpot(fox,.8,6)
 start({...base,...q,mounted:false})
 Object.assign(fox,{x:player.x,s:player.s+1.22,angle:pi})
 action('KeyE');assert(player.petFox)
 keys={}
 for(let i=0;i<78;i++)update(1/60,false)
 assert(player.petFox.stroke>.62);assert(fox.joy>0)
 const draw=drawTree;drawTree=()=>{};U=1;V=0;W=1366;H=768;F=820;viewX=player.x;viewS=player.s-4
 animateFigure(player,1/60)
 const glove=rigs.get(player).arms[1].hand.localToWorld(new T.Vector3(0,-.058,0))
 const top=fox.rig.head.localToWorld(new T.Vector3(0,.15,.016))
 console.info('Distance between hand and fox',glove.distanceTo(top))
 assert(glove.distanceTo(top)<.14)
 assert(fox.rig.lashes[0].visible&&!fox.rig.eyes[0].visible)
 assert(fox.rig.smile[0].rotation.x>0)
 const wag=fox.rig.tail.rotation.y
 for(let i=0;i<10;i++)update(1/60,false)
 poseFox(fox);assert(Math.abs(fox.rig.tail.rotation.y-wag)>.01)
 for(let i=0;i<125;i++)update(1/60,false)
 assert(!player.petFox&&fox.joy>0)
 action('KeyE');assert(player.petFox)
 keys={KeyW:true};update(1/60,false);assert(!player.petFox)
 fox.joy=0;poseFox(fox);assert(fox.rig.smile[0].rotation.x<0&&fox.rig.eyes[0].visible)
 drawTree=draw
 console.info('Fox pet, reach, wagging, smile, release and movement cancel passed')
}
{
 const w=bridgeTeam(),d=w.driver,bank={x:d.x-1,s:d.s-1};
 const go=q=>Object.assign(player,{x:q.x,s:q.s})
 const tick=n=>{for(let i=0;i<60*n;i++)tradeTick(1/60)}
 const render=drawTree
 drawTree=g=>g.traverse(m=>assert(m.matrixWorld.elements.every(Number.isFinite)))
 start({...base,...bank,mounted:false,inventory:{coins:0,slots:[]}})
 action('KeyE');assert.equal(save.kupre.phase,'wood')
 assert.equal(kupreTarget(player),woodYard.pin)
 assert.equal(satchel.coins,2)
 start(save);action('KeyE');assert.equal(satchel.coins,2)
 assert.equal(kupreAction(player),'talk')
 go(woodYard.pin);action('KeyF');assert.equal(satchel.coins,0)
 assert.equal(save.inventory.counts.wood,1)
 assert.equal(kupreTarget(player),d)
 start(save);go(bank)
 assert.equal(kupreAction(player),'repair');action('KeyE')
 assert.equal(save.kupre.phase,'horse')
 assert(!satchel.hasWood);assert.equal(satchel.coins,0)
 start(save);drawAccident(w)
 assert(w.fixedCart&&!w.fixedCart.root.getObjectByName('Broken wheel'))
 assert(!w.fixedCart.horse.g.visible)
 tick(18);assert(w.loose.sleep>.9)
 go({x:w.loose.x+.5,s:w.loose.s})
 action('KeyE');assert.equal(player.kupre,'lead')
 tick(2);assert.equal(w.loose.sleep,0)
 checkpoint();start(save);assert.equal(player.kupre,'lead')
 go({x:d.x-18,s:d.s});tick(1);assert.equal(player.kupre,'horse')
 go({x:w.loose.x+.45,s:w.loose.s})
 action('KeyE');assert.equal(player.kupre,'lead')
 const from={...player},prev={...w.loose}
 for(let i=1;i<=180;i++){
  go({x:from.x+(bank.x-from.x)*i/180,s:from.s+(bank.s-from.s)*i/180})
  tradeTick(1/60)
  assert(distance(prev,w.loose)<.13)
  Object.assign(prev,w.loose)
 }
 tick(7)
 assert.equal(player.kupre,'reward')
 assert(distance(w.loose,hitchPoint(w))<.01)
 drawAccident(w);assert(w.fixedCart.horse.g.visible)
 start(save);assert.equal(kupreAction(player),'reward')
 action('KeyE');assert.equal(save.inventory.coins,10)
 action('KeyE');assert.equal(satchel.coins,10)
 start(save);action('KeyE');assert.equal(satchel.coins,10)
 assert.equal(player.kupre,'done');assert(!kupreTarget(player))
 start({...base,...bank,mounted:false,inventory:{coins:0,slots:[null,'pear',null,'wood','wood']}})
 assert(!player.kupre);assert(!repaired(player));action('KeyE');action('KeyE')
 assert.equal(save.inventory.slots[1],'pear')
 assert.equal(save.inventory.slots[3],null);assert.equal(save.inventory.slots[4],'wood')
 assert.equal(satchel.coins,0);assert.equal(player.kupre,'horse')
 drawTree=render
 console.info('Kupre quest, Koxi purchase, waking and leading horse, reload, single payout and old saves passed')
}
`,ctx)
