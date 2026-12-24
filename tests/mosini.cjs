const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','realm','life','hunt','winter','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
const buildings=structures.filter(o=>o.mosini)
assert.equal(buildings.length,6)
assert.equal(new Set(buildings.map(o=>o.mosini)).size,4)
for(let b of buildings){
 assert(b.g.children.length<=10,'atlas material batching')
 assert(!clearPoint(b.x,b.s,.3,localWalls(b.x,b.s)))
 for(let g of [b.g,b.far])for(let m of g.children){
  assert(m.isMesh)
  assert(m.matrixWorld.elements.every(Number.isFinite))
  for(let k of ['position','normal','uv'])assert(m.geometry.attributes[k].array.every(Number.isFinite))
 }
}
for(let s=303;s<373;s+=.25)assert(clearPoint(coastalRoad(s),s,.75,obstaclesNear(coastalRoad(s),s,2)))
for(let a of [stages[8],mosiniPin,{x:shoreX(326)+24,s:326},{x:shoreX(344)+17,s:344}])
 assert(clearPoint(a.x,a.s,.71,obstaclesNear(a.x,a.s,2)))
assert(mosiniLadder(mosiniPin))
const tick=n=>{for(let i=0;i<n;i++)update(1/60,false)}
const decks=roofs.filter(o=>o.kind==='mosini')
assert.equal(decks.length,2)
for(const b of decks){
 const state={region:2,camp:3,x:b.x,s:b.s-4.4,hp:100,mounted:false,heading:3.14,potions:4,found:[]}
 keys={};start(state);assert(!player.roof)
 action('Space');assert.equal(player.traverse?.kind,'ladder')
 tick(130);assert(ediseuHeight(player)>b.top-5&&ediseuHeight(player)<b.top-2)
 tick(150);assert.equal(player.roof,b);assert.equal(ediseuHeight(player),b.top)
 keys={KeyW:true,ShiftLeft:true};tick(85);keys={}
 assert(onRoof(b,player.x,player.s));checkpoint()
 assert.equal(save.roof,b.id)
 start(save);assert.equal(player.roof,b)
 action('Space');tick(282);assert(!player.roof&&!player.traverse)
 assert(clearPoint(player.x,player.s,.38,obstaclesNear(player.x,player.s,3)))
 assert.equal(mosiniLadder(player),b)
 start({...state,x:b.x,s:b.s});assert(clearPoint(player.x,player.s,.39,obstaclesNear(player.x,player.s,2)))
}
console.info('Coastal houses, road and quest clearance, gallery access, save/restore, descent and old checkpoints passed')
`,ctx)
