const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={failTest(){process.exitCode=1},scale3:1,gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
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
const files=['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle','igloos','household','headwaters','treasure','steppe','valleys','feline','cats','river-animals','river']
vm.createContext(ctx)
for(const f of files.concat(['weather','AudioWeatherEngine','WorldAtmosphereLights','NPCWeatherReactionSystem','OasisCraft','OasisResidents','OasisArchitecture','OasisLife','Sector6DesertVillage','environment']))vm.runInContext(read(f),ctx,{filename:f+'.js'})
vm.runInContext(read('campaign').split("$('leaveBoat').onclick")[0],ctx)
vm.runInContext(`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions();snowVillage.build();buildEnvironment()
const village=desertVillage;
console.info('Sector 6 sites',village.lots.length,'residents',village.people.length,'market',village.market.length,'lights',atmosphereLights.props.length)
assert.ok(village.lots.length>80)
assert.equal(village.paths.length,9)
assert.equal(village.horses.length,9)
assert.equal(village.market.length,16)
console.info('Distribution',village.styles.map((k,i)=>village.buildings.filter(a=>a.id===i).length).join(' '))
assert.equal(new Set(village.buildings.map(b=>b.style)).size,20)
assert.equal(village.buildings.filter(b=>b.style==='tent_chieftain_pavilion').length,1)
assert.ok(village.buildings.every(b=>b.scale>=.92&&b.scale<=1.08&&b.shelterPoint))
assert.ok(village.buildings.some(b=>b.zone==='rim'&&b.style==='house_watchtower'))
assert.equal(village.people.length,40)
for(const group of ['men','women','boys','girls'])assert.equal(village.people.filter(a=>a.group===group).length,10)
assert.equal(new Set(village.people.map(a=>a.job)).size,40)
const inspectMesh=n=>{
 if(!n.isMesh)return
 const m=n.userData.ink
 assert.ok(m&&m.source&&Number.isFinite(m.tint),n.parent.name+' '+n.name+' '+JSON.stringify(m))
 assert.ok(n.geometry.attributes.position.array.every(Number.isFinite),n.parent.name)
}
const maps=['oasisPlaster','oasisCloth','oasisWood','oasisSand','oasisClay']
const old=maps.map(k=>textures[k])
OasisCraft.load()
for(const [i,k] of maps.entries()){
 const map=textures[k]
 assert.equal(map,old[i],'map rebuilt '+k)
 assert.ok(map.repeat&&map.w===256&&map.h===256&&map.data.length===65536)
 const heights=new Set(),pigments=new Set()
 for(const pixel of map.data){heights.add(pixel>>>24);pigments.add(pixel&0xffffff)}
 assert.ok(heights.size>32&&pigments.size>32,k)
}
const observed=new Set(),materials=new Set(),batches=new Set()
let nearBudget=0,farBudget=0,skylineBudget=0,skylineCount=0
for(const o of structures)if(o.desert){
 function verify(root){
  let tris=0
  root.traverse(m=>{
   if(!m.isMesh)return
   const g=m.geometry
   tris+=g.index.count/3
   if(observed.has(g))return
   observed.add(g);inspectMesh(m)
   for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite),root.name)
   assert.ok(g.index.array.every(i=>i<g.attributes.position.count),root.name)
   const name=m.userData.ink.source
   if(maps.includes(name)){
    materials.add(name)
    assert.ok(g.attributes.occlusion.array.every(v=>v>=0&&v<=.55))
    assert.ok(g.attributes.uv.array.some(v=>v!==0))
   }
  })
  return tris
 }
 const triangles=verify(o.g)
 if(o.far){
  nearBudget+=triangles;farBudget+=verify(o.far)
  assert.ok(o.lod[0]<=o.lod[1]&&o.g.matrixWorld.equals(o.far.matrixWorld))
 }
 if(o.skyline){
  const tris=verify(o.skyline);
  assert.ok(tris>0&&tris<triangles,o.g.name)
  assert.ok(o.g.matrixWorld.equals(o.skyline.matrixWorld))
  assert.equal(desertRange(o,false),420);assert.equal(desertRange(o,true),236)
  skylineBudget+=tris;skylineCount++
 }
 if(o.g.name==='tent_bazaar_canopy')batches.add(o.g.children.find(m=>m.userData.ink.source==='oasisWood').geometry)
}
assert.ok(skylineCount>170&&skylineBudget<farBudget*.32)
console.info('Sector 6 skyline',skylineCount,'models,',skylineBudget,'triangles')
assert.equal(opts.ao,true)
opts.ao=false;persistOptions()
assert.equal(storage.get('options',{}).ao,false)
opts.ao=true;persistOptions()
assert.equal(storage.get('options',{}).ao,true)
assert.equal(batches.size,1,'stalls must reuse timber geometry')
assert.equal(materials.size,5)
assert.ok(farBudget<nearBudget*.4)
assert.ok(village.shadowTile.some(v=>v>97))
assert.ok(village.shadowTile.every(v=>v<=112),'overlaps must not accumulate')
assert.equal(canopyShadows(724,1580),12)
assert.ok(desertShadeAxes.every(Number.isFinite)&&desertOccluders.every(Number.isFinite))
for(let i=0;i<48;i+=4){
 assert.ok(Math.abs(Math.hypot(desertShadeAxes[i],desertShadeAxes[i+1])-1)<.001)
 assert.ok(desertShadeAxes[i+3]>=0&&desertShadeAxes[i+3]<=1)
}
const spot=village.market[3]
canopyShadows(spot.x,spot.s)
assert.ok(Math.hypot(desertOccluders[0]-spot.x,-desertOccluders[1]-spot.s)<1)
assert.equal(new Set(village.people.map(a=>a.base)).size,4)
console.info('Craft surfaces, shared geometry, shade, all actor presets and far triangle budget',nearBudget,farBudget)
const solids=barriers.filter(o=>o.obb);
for(const a of village.buildings){
 assert.ok(clearPoint(a.shelterPoint.x,a.shelterPoint.s,.39,solids,true),'blocked doorway '+JSON.stringify(a))
}
for(const a of village.people){
 const p=npcWeather.units.get(a).shelterPoint
 if(a.away){
  assert.ok(walkRoute(a,a.away,.245),'blocked work '+a.job)
  assert.ok(walkRoute(a.away,p,.245),'blocked shelter from route end '+a.job)
 }
 const r=a.rig=OasisResidents.rig(a)
 OasisResidents.pose(a,r,a.ai,weatherManager)
 assert.ok(r.gear&&r.arms.length===2&&r.legs.length===2)
 let portrait=false
 r.body.traverse(n=>{
  inspectMesh(n);assert.ok(n.matrixWorld.elements.every(Number.isFinite),a.job+' '+n.name)
  if(n.userData.ink?.source==='ksani-cast')portrait=true
 })
 if(!a.child)assert.ok(portrait,a.job)
 assert.ok(walkRoute(a,p,.245),'blocked shelter '+a.job)
}
for(const p of village.buildings){
 if(p.id!==17&&p.id!==19)continue
 const floor=(u,z)=>floorLevel(p.x+p.scale*(Math.cos(p.a)*u+Math.sin(p.a)*z),p.s+p.scale*(Math.sin(p.a)*u-Math.cos(p.a)*z))
 if(p.id===17){
  let h=floor(2.78,3.65)
  for(let i=1;i<16;i++){
   const next=floor(2.78,3.65-i*.39)
   assert.ok(next>h&&next-h<.24)
   h=next
  }
  assert.ok(Math.abs(h-floor(1,-2.2))<.001)
 }else assert.ok(floor(0,4.77)>floor(0,4.29)&&floor(0,4.29)>floor(0,3.81))
}
// Record the meshes actually submitted, including any reduced geometry
// temporarily substituted by drawTree. Keep the actor pose fixed for the sweep.
{
 const old={drawGeometry,gpu,viewX,viewS,U,V,W,F,mode,scale3}
 const counts=[0,0,0]
 mode='play';W=1280;F=700;U=1;V=0
 for(const a of village.people){
  const r=a.rig
  for(const accelerated of [true,false]){
   gpu=accelerated?{}:null
   let baseline
   for(const distance of [60,30,16,10,8,6,5,3,9,15]){
    if(!accelerated&&distance>49)continue
    viewS=a.s-distance;viewX=a.x
    scale3=distance===8?.43:1
    const ids=[]
    drawGeometry=o=>{ids.push(o.geometry.id)}
    OasisLife.draw({people:[a]})
    assert.equal(a.rig,r)
    assert.ok(ids.length>0,a.job)
    if(distance<=16){
     baseline??=ids
     assert.deepEqual(ids,baseline,a.job+' changed at '+distance)
    }
   }
  }
  for(actorTier=0;actorTier<3;actorTier++){
   drawGeometry=o=>{counts[actorTier]+=o.geometry.index.count/3}
   drawTree(r.body,true)
  }
  actorTier=0
 }
 assert.ok(counts[0]>counts[1]&&counts[1]>counts[2])
 console.info('Sector 6 full, medium and distant triangles for all 40 residents',counts)
 for(const accelerated of [true,false]){
  gpu=accelerated?{}:null
  const a={},near=gpu?24:17,far=gpu?52:36
  const at=d=>characterTier(a,d*d)
  assert.deepEqual([at(near),at(near+2),at(near+5),at(near+1),at(near)],[0,0,1,1,0])
  assert.deepEqual([at(far+1),at(far-1),at(far-7)],[2,2,1])
  assert.equal(at(100),2)
  mode='story';assert.equal(at(100),0);mode='play'
 }
 ;({drawGeometry,gpu,viewX,viewS,U,V,W,F,mode,scale3}=old)
}
const hero={x:718.07036,s:1573.5082}
const palms=structures.filter(o=>o.desert&&o.g.userData.trunkRadius)
const occluder=palms.find(o=>Math.hypot(o.x-718.64,o.s-1569.84)<.1)
assert.ok(occluder)
assert.equal(palmOcclusion(occluder,hero.x+.404,hero.s-4.28,hero),1)
assert.equal(palmOcclusion(occluder,hero.x+4.28,hero.s,hero),0)
for(const dir of [1,-1]){
 let last;
 for(let i=-80;i<=80;i++){
  const h=floorLevel(718.07036,1573.5082+i*dir*.05)
  if(last!==undefined)assert.ok(Math.abs(h-last)<.067)
  last=h
 }
}
assert.equal(village.deck(724,1619),floorLevel(724,1619))
assert.ok(floorLevel(724,1619)>floorLevel(724,1614))
console.info('Sites by use',Object.fromEntries(['house','tent','stall'].map(k=>[k,village.lots.filter(l=>l.type===k).length])))
assert.equal(village.towers.length,3)
assert.ok(village.lots.filter(o=>o.type==='tent').length>village.lots.filter(o=>o.type==='house').length)
for(const q of village.lots){
 assert.equal(sector(q.x,q.s),6);assert.ok(Number.isFinite(terrainLevel(q.x,q.s)))
}
player=Object.assign(actor('ediseu'),{x:724,s:1561,hp:100})
resetLife()
setTime(12);setBiome(6);setWeather('sandstorm')
for(let i=0;i<240;i++)tickEnvironment(.05,player)
assert.equal(currentWeather,'sandstorm')
assert.ok(weatherManager.dust>.95);assert.ok(atmosphereLights.count<=6&&atmosphereLights.count>0)
npcWeather.forceCheck()
for(const a of village.people){
 for(let n=0;n<600;n++)OasisLife.step(a,.05,weatherManager)
 assert.equal(a.ai.state,'SHELTERED',a.job)
 assert.ok(distance(a,a.shelterPoint)<.05,a.job)
}
setTime(10);setWeather('clear');tickEnvironment(.05,player);npcWeather.forceCheck()
for(const a of village.people){
 let back=false
 for(let n=0;n<600&&!back;n++){OasisLife.step(a,.05,weatherManager);back=distance(a,a.stand)<.05}
 assert.ok(back,'return to work '+a.job)
}
viewX=724;viewS=1561;U=1;V=0;W=1200;F=700;
{const original=drawTree;drawTree=()=>{};drawCaravans();drawTree=original}
setBiome(1);setWeather('rain');npcWeather.forceCheck()
for(let i=0;i<160;i++)tickEnvironment(.05,player)
assert.equal(weatherManager.rain,1)
setBiome(5);setWeather('blizzard');tickEnvironment(.05,player)
assert.equal(weatherManager.rain,0)
for(let i=0;i<150;i++)tickEnvironment(.05,player)
assert.equal(weatherManager.snow,1)
setTime(23);assert.ok(isNight)
player.x=67;player.s=1448;household.reset({seconds:90});npcWeather.refresh();npcWeather.forceCheck()
for(let i=0;i<910;i++){tickEnvironment(.05,player);household.tick(.05)}
assert.ok(household.kids.every(k=>k.task==='sleep'))
setTime(12);setWeather('clear')
for(let i=0;i<180;i++)tickEnvironment(.05,player)
assert.ok(atmosphereLights.props.filter(o=>!o.always).every(o=>o.level<.001))
for(const k of [1,5,6,7,8])for(const weather of Object.keys(weatherProfiles[k])){
 setBiome(k);setWeather(weather)
 for(let i=0;i<130;i++)tickEnvironment(.05,player)
 assert.equal(currentWeather,weather);assert.ok(weatherManager.sky.every(Number.isFinite))
}
console.info('All weather profiles, clock, lights, settlement and trader checks passed')

// Drive the campaign draw paths in the original area and every developed
// sector, including oblique views and the software renderer's adaptive scale.
;(async()=>{
 mode='play'
 const load=key=>readCast(key,bytes(castFiles[key]?.slice(0,-4)??'citizens/'+key),async()=>({}))
 castModels.saba=await load('saba');castModels.King=await load('King')
 localModels.set('Merchant',await load('Merchant'))
 const roles=[castCitizen({...actor('villager'),civilian:true,role:'Guide'},2),
  {...actor('Merchant'),model:'Merchant',variant:1},actor('saba'),{...actor('King'),royal:true},actor('raider'),player]
 const patron=villagerRig(roles[0])
 for(const accelerated of [false,true]){
  gpu=accelerated?{}:null
  for(const [area,x,s] of [[0,0,320],[1,642,415],[5,67,1448],[6,724,1561],[7,1210,1420],[8,1940,1530]]){
   assert.equal(sector(x,s),area)
   for(const a of roles){
    a.x=x;a.s=s;let baseline
    for(const [distance,yaw] of [[16,0],[10,.52],[8,0],[6,.44],[5,0],[3,0],[11,.64],[15,0]]){
     scale3=distance===6?.41:1
     viewX=x;viewS=s-distance;U=Math.cos(yaw);V=Math.sin(yaw)
     const ids=[];drawGeometry=o=>ids.push(o.geometry.id)
     animateFigure(a,0)
     assert.ok(ids.length,a.name)
     if(a===roles[0])drawPatron(patron,locationOf(a))
     baseline??=ids
     assert.deepEqual(ids,baseline,a.name+' in sector '+area+' at '+distance)
    }
   }
  }
 }
 console.info('Stable at 3–16 metres across original territory and sectors 1, 5, 6, 7 and 8')
})().catch(e=>{console.error(e);failTest()})
`,ctx)
