const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
let state=2356
const seeded=Object.create(Math)
seeded.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
const elements=new Map(),handlers={};const ctx={handlers,addEventListener:(k,f)=>handlers[k]=f,gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math:seeded,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(id){if(!elements.has(id))elements.set(id,{classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}});return elements.get(id)}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','polar','eagle','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+read('campaign').slice(read('campaign').indexOf("for(const event of ['keydown'"),read('campaign').indexOf("document.addEventListener('pointerdown',listen)"))+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
const step=n=>{for(let t=0;t<n;t++)update(1/60,false)}
const base={region:2,camp:3,x:shoreX(325)+1,s:325,hp:100,mounted:false,heading:-pi/2,potions:4,found:[]}
function load(q={}){keys={};start({...base,...q})}
const log=console.info
for(let s=1041;s<=2128;s+=14)for(let x=shoreX(s);x<=304;x+=13){
 assert(winterMix(x,s)>.999);assert(Number.isFinite(floorLevel(x,s)))
}
assert.equal(winterMix(500,1500),0)
assert.equal(winterMix(0,453),0)
iceTextures()
assert.equal(textures.bearScarf.w,128);
assert.equal(textures.bearScarf.h,128);
const visual=bearRig();
let triangles=0,scarfMeshes=0;
visual.root.traverse(o=>{
 if(!o.isMesh)return;
 const g=o.geometry;
 for(const attr of ['position','normal','uv'])assert(g.attributes[attr].array.every(Number.isFinite));
 assert(g.index.array.every(i=>i<g.attributes.position.count));
 triangles+=g.index.count/3;
 if(o.userData.ink.source==='bearScarf')scarfMeshes++;
});
assert(triangles<10500,'Keep the bear within the former rig triangle budget');
assert(scarfMeshes>=2);
assert.equal(visual.scarfEnds.parent.name,'Blue wool scarf');
for(const l of polarLakes){
 const q=lakePoint(l,l.bank,1.116)
 load({...q,s:q.s-13,camp:14})
 assert.equal(polarBears.length,8)
 const b=polarBears[l.i],hp=player.hp;
 assert.equal(polarPool(l.x,l.s),l);assert(!eagleGround(l.x,l.s))
 assert.equal(terrainSound(l),'water')
 assert(!polarPool(q.x,q.s))
 const startFish=b.school.map(f=>({...f}))
 step(61)
 assert(b.school.every((f,i)=>distance(f,startFish[i])>.03))
 assert.equal(b.mode,'wander')
 Object.assign(player,{x:b.x+8,s:b.s})
 let seen=[],dipped=false,caught=false;
 for(let i=0;i<1200;i++){
  step(1)
  if(seen.at(-1)!==b.mode)seen.push(b.mode);
  if(b.mode==='sniff')assert(distance(player,b)<2.05)
  if(b.mode==='dip')dipped=!!polarPool(b.x,b.s)
  if(b.mode==='eat'){
   assert(b.school.some(f=>f.hidden>0))
   caught=true
  }
  if(i%8===0){
   const rig=posePolar(b)
   assert(rig.neck.matrixWorld.elements.every(Number.isFinite));
   assert(rig.scarfEnds.matrixWorld.elements.every(Number.isFinite));
   assert(rig.jaw.matrixWorld.elements.every(Number.isFinite));
   assert(rig.legs.every(({leg,shin,paw})=>[leg,shin,paw].every(o=>o.matrixWorld.elements.every(Number.isFinite))))
  }
  assert.equal(player.hp,hp);assert(!combat)
  if(b.mode==='home')break
 }
 log(l.i+1,seen.join(' '),dipped,caught)
 assert.deepEqual(seen,['approach','sniff','wade','dip','eat','home'])
 assert(caught&&dipped)
 for(let i=0;i<1700;i++)polarTick(1/60)
 assert(b.school.every(f=>!f.hidden))
 const mesh=lakeMesh(l)
 mesh.traverse(o=>{if(o.isMesh)assert(o.geometry.attributes.position.array.every(Number.isFinite))})
 checkpoint();start(save);assert.equal(sector(player.x,player.s),5)
}
const l=polarLakes[0],home=lakePoint(l,l.bank,1.116)
load({...home,camp:14})
step(170)
assert.equal(polarBears[0].mode,'sniff')
assert(distance(player,polarBears[0])>1.6)
const curious=polarBears[0]
assert.equal(petTarget(player),curious)
action('KeyE')
assert.equal(curious.mode,'pet')
assert.equal(player.petBear,curious)
step(80)
assert(curious.stroke>.3)
assert(!player.mounted)
step(118)
assert(!player.petBear)
assert(['wade','dip','eat'].includes(curious.mode))
load({...home,camp:14})
step(170);action('KeyE');step(33)
assert(player.petBear)
keys.KeyW=true;step(3);delete keys.KeyW
assert(!player.petBear)
const obstacle=l.rocks[9];assert(!eagleGround(obstacle.x,obstacle.s))
load({...home,camp:14,x:home.x+9.4})
player.eagle={};for(let j=0;j<100;j++)polarTick(1/60)
assert.equal(polarBears[0].mode,'wander')
const marks=[]
const brush=new Proxy({}, {get:(t,k)=>k==='arc'?(...args)=>marks.push(args):()=>{}})
polarMap(brush,true,player);assert.equal(marks.length,8)
log('All eight peaceful encounters, respawns, map, lake surfaces, saves and climate passed')
`,ctx)
