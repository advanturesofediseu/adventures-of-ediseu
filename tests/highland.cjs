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
const files=['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle','igloos','household','headwaters','treasure','steppe','river-animals','river']
vm.runInNewContext(files.map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
snowVillage.build()
const base={region:2,camp:0,x:98,s:1000,hp:47,potions:3,found:[],mounted:false}
start(base)
assert.equal(treasure.all.length,15)
assert.equal(wild.filter(isForestFox).length,55)
for(const [x,s] of [[304,1600],[1582,1600],[888,1040],[1224,2128],[1900,1400],[840,990],[125,1450]]){
 assert.equal(altitude(x,s),originalAltitude(x,s))
}
assert(altitude(639,1600)>originalAltitude(639,1600)+15)
assert.equal(easternPass.dens.length,25)
for(const p of easternPass.dens){
 assert.equal(sector(p.x,p.s),7);easternPass.tick(.1,p);assert.equal(p.t,0)
 easternPass.tick(.75,p);assert(Math.abs(p.t-.75)<1e-8)
 easternPass.tick(.76,p);assert(p.t>=1.5)
}
console.info("Sector masks, steppe relief, all 25 burrows and 1.5 second cycles passed")
const original=treasure.snapshot()
const originalCoins=satchel.coins
const jump=q=>Object.assign(player,{x:q.x,s:q.s,speed:0})
const dt=1/60
const playback=drawTree
drawTree=g=>g.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
for(let i=0;i<15;i++){
 const c=original[i]
 assert.equal(!!isleAt(c.x,c.s),i<3)
 if(i>=6)assert.equal(sector(c.x,c.s),i-5)
 jump(c)
 viewX=c.x;viewS=c.s-2;U=1;V=0
 treasure.draw()
 action('KeyE')
 assert.equal(save.inventory.coins,originalCoins+(i+1)*15)
 assert(distance(c,treasure.all[i])>34)
 assert(!treasure.near(player))
 treasure.draw()
}
const positions=treasure.snapshot()
start(save);assert.equal(satchel.coins,227)
assert.deepEqual(treasure.snapshot(),positions)
console.info("All chests, new locations, gold and reload passed")
for(const a of snowVillage.people){
 jump({x:a.x-1,s:a.s});action('KeyE');assert($('bark').textContent.includes(a.name))
 viewX=player.x-2;viewS=a.s;U=0;V=1;snowVillage.draw()
}
assert.equal(snowVillage.homes.length,7)
console.info("Liza and Dachi greetings and render transforms passed")
for(const point of [player,...positions,...snowVillage.people]){
 const label=mapPosition(point)
 assert(Math.abs((parseFloat(label.lat)-42)*111320-point.s)<.056)
 assert(Math.abs((parseFloat(label.lon)-42)*82727-point.x)<.042)
}
showPosition(player)
assert($('mapPosition').querySelector('span:first-child').textContent.includes(mapPosition(player).lat))
console.info("Coordinates reproduce saved locations to within 6 cm per axis")
keys={};now=0;nightMix=0
const [liza,dachi]=snowVillage.people
jump({x:liza.x-.45,s:liza.s+.18})
player.hp=70;player.stamina=21;action('KeyF')
assert.equal(player.hp,80);assert.equal(player.stamina,36)
action('KeyF');assert.equal(player.hp,80)
jump({x:dachi.x-.4,s:dachi.s-.3});action('KeyF')
assert($('bark').textContent.includes('Dachi'))
jump({x:65,s:1448})
for(let j=0;j<880;j++){household.tick(.05)}
checkpoint();assert(Math.abs(save.polarFamily.seconds-44)<.01)
jump({x:10,s:200});household.tick(500);assert(!household.arrived)
start(save);jump({x:65,s:1448})
for(let j=0;j<919;j++)household.tick(.05)
assert(!household.arrived);household.tick(.05);assert(household.arrived)
viewX=59;viewS=1448;U=0;V=1
let rescueSeen=false,returned=false
const all=[...household.kids,liza,dachi]
// Deterministic scheduling keeps a shared story from interrupting the rescue test.
const oldRandom=Math.random
Math.random=()=>.02
for(let j=0;j<2300;j++){
 household.tick(.05)
 if(j%30===0){snowVillage.draw();household.draw()}
 for(const a of all)assert(distance(a,household.fire)>=1.139,a.name+' crossed the hearth')
 if(household.kids[0].escort)rescueSeen=true
 if(rescueSeen&&!household.kids[0].escort&&distance(household.kids[0],household.fire)<2.5)returned=true
}
assert(rescueSeen&&returned,'parent must retrieve Semi')
nightMix=.9
const passed=new Set()
for(let j=0;j<800;j++){
 household.tick(.05)
 for(const a of all){
  assert(distance(a,household.fire)>1.12)
  const r=snowVillage.rooms[1]
  if(Math.abs(r.v(a.x,a.s)-4)<.1&&Math.abs(r.u(a.x,a.s))<1)passed.add(a)
 }
}
assert.equal(passed.size,5)
for(const a of all)assert.equal(snowVillage.inside(a),snowVillage.rooms[1],a.name)
for(const k of household.kids){
 assert.equal(k.task,'sleep');assert(k.lift>.4);assert(distance(k,snowVillage.rooms[1].beds[k.index])<.05)
}
snowVillage.draw();household.draw()
nightMix=0
for(let j=0;j<320;j++)household.tick(.05)
for(const a of all)assert(!snowVillage.inside(a))
for(const r of snowVillage.rooms){
 const entry=r.point(0,5.5),dx=(r.x-entry.x)/100,ds=(r.s-entry.s)/100
 jump(entry)
 for(let i=0;i<100;i++)move(player,dx,ds)
 assert(distance(r,player)<.07,'door blocked '+r.x+' '+player.x+' '+player.s)
 for(let i=0;i<100;i++)move(player,-dx,-ds)
 assert(distance(entry,player)<.07)
}
jump({x:65,s:1448})
console.info('Seven entrances, family passage, three sleeping children and dawn exit passed')
checkpoint();start(save);assert(household.arrived)
nightMix=0;now=86
assert(household.snow()>.9)
for(let j=0;j<500;j++)household.tick(.05)
for(const a of all)assert(distance(a,household.fire)<2.6,a.name+' away in snow '+a.task)
console.info('F actions, return visit, 90s arrival, family animation, fire clearance, retrieval, night and reload passed')
Math.random=oldRandom;nightMix=0;now=0;household.reset()

const [bibi,marina,gates,megi]=snowVillage.neighbors
const [bay,court]=snowVillage.coves
assert.equal(mapPosition(bay).lat.slice(0,9),'42.015978')
assert.equal(mapPosition(court).lat.slice(0,9),'42.017549')
assert.equal(mapPosition(bay).lon.slice(0,9),'42.000179')
assert.equal(mapPosition(court).lon.slice(0,9),'42.002061')
jump({x:marina.x-.45,s:marina.s-.28})
const money=satchel.coins
action('KeyF')
assert.equal(satchel.coins,money-2);assert.equal(save.inventory.counts.smokedChar,1)
start(save)
const testBag=new Inventory()
testBag.restore(satchel.snapshot())
assert.equal(testBag.use('smokedChar',40,100).hp,60)
testBag.coins=1;assert.equal(testBag.buyFish(),'poor')
testBag.coins=2;while(testBag.add('pear')){}
assert.equal(testBag.buyFish(),'full');assert.equal(testBag.coins,2)
assert.equal(bibi.task,'fish')
const advance=seconds=>{
 for(let t=0;t<seconds*20;t++){
  now+=.05;for(const b of penguins)if(b.mode==='swim')movePenguin(b,now)
  household.tick(.05)
 }
}
advance(42)
assert.equal(bibi.task,'swim');assert.equal(bibi.swim,1)
assert.equal(polarPool(bibi.x,bibi.s),polarLakes[5])
assert(bibi.partner&&distance(bibi,bibi.partner)<3)
for(const a of snowVillage.neighbors){
 viewS=a.s;viewX=a.x-3;U=0;V=1;snowVillage.draw();household.draw()
}
nightMix=1;advance(42)
for(const a of snowVillage.neighbors){
 assert.equal(a.task,'sleep',a.name)
 assert.equal(snowVillage.inside(a),snowVillage.rooms[a.home])
 assert.equal(a.rest,1)
 viewS=a.s;viewX=a.x-2;snowVillage.draw()
}
assert.notEqual(gates.home,megi.home);assert.equal(bibi.home,marina.home)
nightMix=0;advance(16)
for(const a of snowVillage.neighbors)assert(!snowVillage.inside(a))
console.info('New households, pins, smoked char purchase and save, swim partner, night return and dawn passed')
now=0;household.reset()
viewX=118;viewS=981;U=1;V=0
headwaters.draw()
assert(sector(115,1061)===5)
assert(floorLevel(115,1061)>floorLevel(118,1002)+40)
jump(headwaters.pool)
keys={KeyW:true};heading=0
update(dt,false)
assert(player.freshWater?.depth>.9)
assert(player.speed>2)
keys.ShiftLeft=true
update(dt,false)
assert(player.speed>4)
assert(!offshore)
assert(headwaters.drawActor(player))
keys={}
for(const q of headwaters.springs){
 jump(q);player.hp=40;player.stamina=7;
 action("KeyE");assert(player.bathing)
 for(let i=0;i<60*9;i++)update(dt,false)
 assert.equal(player.hp,100);assert.equal(player.stamina,100)
 assert(headwaters.drawActor(player))
 action("KeyE");assert(!player.bathing)
}
console.info("Source, pool, strokes, both springs, rest pose and full recovery passed")
for(const f of wild.filter(isForestFox)){
 jump({x:f.x-8,s:f.s})
 let travelled=0
 for(let i=0;i<480;i++){
  const x=f.x,s=f.s
  now+=1/30
  foxTick(f,100,1/30)
  travelled+=Math.hypot(x-f.x,s-f.s)
  assert(clearPoint(f.x,f.s,.32,obstaclesNear(f.x,f.s,2)))
 }
 assert(travelled>2,'stuck '+f.x+' '+f.s+' '+travelled)
}
console.info("All 55 foxes travelled on clear paths")
{
const tour=riverTour,b=tour.boat
assert.deepEqual(mapPosition(tour.start),{lat:'42.008854° N',lon:'42.001392° E'})
assert.deepEqual(mapPosition(tour.exit),{lat:'42.002836° N',lon:'42.001509° E'})
for(const [x,s] of [[113.253263,980.61788],[116.727797,993.75364],[116.314162,985.182]]){
 assert(Math.abs(x-tour.center(s))<tour.width(s))
 assert(altitude(x,s)<tour.level(s)-.5)
}
for(const s of [603,310]){
 const x=riverX(s)
 assert(freeLine({x:x-9,s},{x:x+9,s},.65))
 for(let j=-9;j<9;j+=.1){
  const delta=Math.abs(floorLevel(x+j,s)-floorLevel(x+j+.1,s))
  assert(delta<.12,'uneven approach '+s+' '+j+' '+delta)
 }
}
start({...base,...tour.start,camp:5})
assert(saba)
const oldRandom=Math.random
Math.random=()=>.049999;action('KeyE');Math.random=oldRandom
assert(voyage.tour&&voyage.crew&&voyage.bank.hunt)
const submit=drawTree,visitors=new Map()
drawTree=g=>{visitors.set(g.name,g);submit(g)}
let biting=0

tour.draw();assert(b.rig.g.matrixWorld.elements.every(Number.isFinite))
assert(tour.deck(save.x,save.s)>12)
action('KeyT');action('KeyH');action('KeyE')
assert(voyage.tour&&!player.eagle)
let frames=0,under=false
while(b.state==='tour'&&frames++<5100){
 update(dt,false)
 assert.equal(player.s,b.s)
 assert.equal(saba.s,b.s)
 assert(Math.abs(b.trim)<.23)
 for(const a of [-1,0,1])assert(altitude(b.x+a,b.s)<b.level-.26,'bed '+b.s)
 if(Math.abs(b.s-603)<3){
  under=true
  assert(bridgeHeight(603)-.55>b.level+2.45)
  assert(Math.abs(b.x-riverX(603))<1)
  assert.equal(floorLevel(b.x,603),bridgeHeight(603))
 }
 if(b.s<569&&b.s>550&&frames%15===0){
  visitors.clear();tour.draw()
  const t=voyage.bank.time,deer=visitors.get('Caucasian red deer'),wolf=visitors.get('Grey wolf')
  if(t<0){assert(deer&&visitors.has('Red fox'));assert(!wolf)}
  if(t>1.5&&t<4.65){
   const at=o=>new T.Vector3().setFromMatrixPosition(o.matrixWorld)
   assert(at(deer.getObjectByName('Nape')).distanceTo(at(wolf.getObjectByName('Grip')))<.001)
   biting++
  }
  if(t>4.65)assert(!wolf&&!deer)
 }
 if(frames===800){checkpoint();assert(tour.deck(save.x,save.s)>12)}
}
assert(biting>9);drawTree=submit;assert(under);assert.equal(b.state,'landed')
assert(b.s-3.21>312.75)
action('KeyE')
assert(!voyage)
assert.equal(player.x,tour.exit.x);assert.equal(player.s,tour.exit.s)
assert.equal(save.x,player.x);assert.equal(save.s,player.s)
assert(floorLevel(player.x,player.s)>tour.level(player.s)+.6)
const approach={x:130,s:player.s},road={x:130,s:310}
for(const [from,to] of [[player,approach],[approach,road],[road,{x:118,s:310}]]){
 assert(freeLine(from,to,.48))
 let y=floorLevel(from.x,from.s)
 for(let j=1;j<=60;j++){
  const h=floorLevel(from.x+(to.x-from.x)*j/60,from.s+(to.s-from.s)*j/60)
  assert(Math.abs(h-y)<.19,'drop on path to road '+j+' '+(h-y));y=h
 }
}
keys={KeyW:true}
for(let i=0;i<50;i++)update(dt,false)
assert(player.x>tour.exit.x+1)
keys={}
assert.equal(b.state,'return')
for(let i=0;i<3200;i++)tour.advance(dt)
assert.equal(b.state,'ready');assert.equal(b.s,tour.start.s);assert.equal(b.x,tour.start.x)
start({...base,x:112,s:tour.start.s})
Math.random=()=>.05;action('KeyE');Math.random=oldRandom;assert(!voyage.crew&&!voyage.bank.hunt)
for(let i=0;i<4700&&voyage;i++){
 tour.tick(dt,false)
 if(Math.abs(b.s-557)<.03){
  visitors.clear();const prev=drawTree;drawTree=g=>{visitors.set(g.name,g);prev(g)}
  tour.draw();drawTree=prev
  assert(visitors.has('Caucasian red deer')&&visitors.has('Red fox')&&!visitors.has('Grey wolf'))
 }
}
assert(!voyage);assert.equal(b.state,'return')
start(save);assert.equal(player.x,tour.exit.x);assert.equal(b.state,'ready')
const trader=traders.find(w=>w.run)
orchardRoute(trader);trader.mesh=merchantCart(trader.kind)
for(let i=0;i<540*30&&trader.run.visits<2;i++){
 orchardTick(trader,1/30)
 if(i%12===0){
  assert(pointOpen(trader.x,trader.s,.93,2))
  orchardDriver(trader,mountGrade(trader))
 }
}
assert.equal(trader.run.visits,2);assert.equal(trader.run.fruit,0)
assert(distance(trader,{x:128.22,s:310.92})<.05)
for(const id of [2,4]){
 const e=martviliResidents.find(o=>o.household.a.i===id).household
 assert(e.gifts===2||e.gifts===3)
}
console.info('Two merchant harvests, gardens, return, drinking scene and wolf jaw contact passed')
console.info('Tour passed. Seating, clearance, landing, walk-off, empty return, solo, auto-exit and reload.',frames/60,'sec')
}

{
 keys={};start({...base,x:114,s:1026,mounted:true});
 assert(!headwaters.canDive(player));
 start({...base,x:114,s:1032});assert(!headwaters.canDive(player));
 for(const [x,s,rate] of [[109,1024.6,60],[114,1026,144],[119,1029,240]]){
  keys={};start({...base,x,s,heading:pi});assert(headwaters.canDive(player));
  action('Space');assert(player.dive);action('KeyH');action('KeyE');
  assert(!player.eagle&&!rideTransition);
  const takeoff=save;let prev=0,i=0;
  while(player.dive&&i++<rate*5){
   update(1/rate,false);
   if(!player.dive)break;
   const a=player.dive;
   assert(a.turn>=prev);prev=a.turn;
   if(i===rate){checkpoint();assert.equal(save,takeoff)}
   assert(a.y>=floorLevel(player.x,player.s)-.01,'clipped terrain at '+player.s+' '+a.y+' '+floorLevel(player.x,player.s))
  }
  assert.equal(prev,2*pi);assert(i/rate>3&&i/rate<4);
  assert(player.freshWater&&headwaters.wet(player));assert.equal(player.hp,base.hp);
  assert.equal(save.s,player.s);start(save);update(1/rate,false);assert(player.freshWater);
  const at=player.s;keys={KeyW:true};for(let i=0;i<rate;i++)update(1/rate,false);
  assert(player.s<at-.2);assert(!player.dive)
 }
 console.info('Highland Falls flip, clearance, landing and swimming passed at 60/144/240 Hz')
}

`,ctx)
