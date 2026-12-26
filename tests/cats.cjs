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
const files=['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle','igloos','household','headwaters','treasure','steppe','valleys','feline','cats','river-animals','river','campfire']
vm.runInNewContext(files.map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
snowVillage.build()
villageCats.build()
const calls=[]
wildlifeSound=(cat,clip)=>{calls.push(clip);return ()=>calls.push('fade')}
mode='play';heading=0
const kitties=villageCats.all
const spawn=kitties.map(k=>({...k}))
// Survey all spawn points independently of distant cats starting a climb.
for(const cat of kitties)cat.timer=Infinity
assert.equal(kitties.length,80)
assert.equal(kitties.filter(k=>k.friendly).length,40)
for(const cat of kitties){
 let reachable=false
 for(let n=0;n<16&&!reachable;n++){
  player=Object.assign(actor('ediseu'),{x:cat.x+1.12*sin(n*pi/8),s:cat.s-1.12*cos(n*pi/8),hp:100,mounted:false})
  if(!pointOpen(player.x,player.s,.42,3)||wildlands.wet(player.x,player.s)||polarPool(player.x,player.s))continue
  if(villageCats.target(player)!==cat)continue
  assert(villageCats.pet(player))
  for(let i=0;i<52;i++)villageCats.tick(1/60,player)
  reachable=player.petCat?.stroke>.25
  villageCats.reset()
 }
 assert(reachable,'cat '+cat.id+' at '+cat.x+', '+cat.s)
}
console.info('All 80 cats have a reachable place to pet them.')
kitties.forEach((k,i)=>Object.assign(k,spawn[i]))
const testCat=kitties.find(c=>c.id===7&&c.friendly)
const startX=testCat.x,startS=testCat.s
function setup(buddy=true){
 villageCats.reset()
 Object.assign(testCat,{x:startX,treeWait:Infinity,treeState:null,fork:null,s:startS,y:floorLevel(startX,startS),path:[],friendly:true})
 player=Object.assign(actor('ediseu'),{x:startX,s:startS-1.2,hp:100,mounted:false})
 saba=buddy?Object.assign(actor('saba'),{x:startX+3,s:startS+1,mounted:false}):null
 calls.length=0;keys={}
 assert.equal(villageCats.target(player),testCat)
 action('KeyE')
 assert(player.petCat)
}
function advance(t,h=1/60){
 for(let n=0;n<Math.round(t/h);n++)villageCats.tick(h,player)
}
setup(false);advance(.8);action('KeyE');advance(.5)
assert.equal(calls.filter(c=>c.startsWith('cat-meow')).length,1)
assert(calls.includes('cat-purr'))
const hero=human('ediseu')
pose(hero,player,1)
crouchForPet(hero,player,1,testCat.y+.53)
hero.root=joint(null,"test");hero.root.add(hero.body);hero.body.scale.set(1.042,standingScale,1.042)
hero.root.position.set(player.x,floorLevel(player.x,player.s),-player.s)
hero.root.rotation.y=pi+player.angle
hero.root.updateMatrixWorld()
villageCats.stroke(hero,player.petCat)
assert(hero.arms[1].hand.matrixWorld.elements.every(Number.isFinite))
keys.KeyW=true;advance(.04)
assert(!villageCats.active&&!player.petCat&&calls.includes('fade'))
player.mounted=true;assert(!villageCats.target(player))
setup(false);advance(3.35);assert.equal(villageCats.active.phase,'rub')
advance(1.96);assert.equal(villageCats.active.phase,'trail')
advance(7);assert(!villageCats.active)
function roll(seed,step){
 setup()
 advance(2.3,step)
 testCat.seed=seed
 advance(1,step)
}
roll(0,1/60) // next value of the private LCG is .236...
assert.equal(villageCats.active.phase,'rub')
for(const step of [1/30,1/60,1/120]){
 roll(2000,step) // .011...
 assert.equal(villageCats.active.phase,'approach')
 const states=new Set()
 let following=0,placed=false
 for(let i=0;i<Math.ceil(14/step)&&villageCats.active;i++){
  const v=villageCats.active;states.add(v.phase)
  if(v.served){placed=true;assert(!villageCats.prompt(player))}
  if(v.phase==='eat')assert(distance(v.a,v.dish)<.5)
  if(v.phase==='trail'){
   assert(!saba.catMeal)
   following+=step;saba.s+=step*.42
  }
  villageCats.tick(step,player)
 }
 assert(placed&&states.has('place')&&states.has('eat')&&states.has('trail'))
 assert(following>=3&&following<=5+step)
 assert.equal(calls.filter(c=>c==='cat-purr').length,2)
 assert(!villageCats.active&&!saba.catMeal&&!player.petCat)
 assert.equal(sector(testCat.x,testCat.s),testCat.region)
 advance(12,step);assert(!testCat.path?.length)
}
roll(2000,1/60);saba.mounted=true;advance(.1)
assert(!villageCats.active&&!saba.catMeal)
console.info('Cat petting, positional audio cues, interruption, rub, feeding, pursuit and return passed.')
`,ctx)
