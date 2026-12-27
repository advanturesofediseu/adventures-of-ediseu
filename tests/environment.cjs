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
const files=['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle','igloos','household','headwaters','treasure','steppe','valleys','feline','cats','river-animals','river']
vm.createContext(ctx)
for(const f of files.concat(['weather','AudioWeatherEngine','WorldAtmosphereLights','NPCWeatherReactionSystem','Sector6DesertVillage','environment']))vm.runInContext(read(f),ctx,{filename:f+'.js'})
vm.runInContext(read('campaign').split("$('leaveBoat').onclick")[0],ctx)
vm.runInContext(`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions();snowVillage.build();buildEnvironment()
const village=desertVillage;
console.info('Sector 6 sites',village.lots.length,'residents',village.people.length,'market',village.market.length,'lights',atmosphereLights.props.length)
assert.ok(village.lots.length>80)
assert.equal(village.paths.length,9)
assert.equal(village.horses.length,9)
assert.equal(village.market.length,16)
const solids=barriers.filter(o=>o.obb);
for(const a of village.lots){
 assert.ok(clearPoint(a.shelterPoint.x,a.shelterPoint.s,.39,solids,true),'blocked doorway '+JSON.stringify(a))
}
for(const a of village.people){
 const p=npcWeather.units.get(a).shelterPoint
 assert.ok(freeLine(a,p,.39,solids),'blocked route '+JSON.stringify(p))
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
assert.ok(village.people.some(a=>npcWeather.units.get(a).state==='SHELTERED'))
viewX=724;viewS=1561;U=1;V=0;drawTree=()=>{};drawCaravans()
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
`,ctx)
