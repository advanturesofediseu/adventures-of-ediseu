const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
let state=2356
const seeded=Object.create(Math)
seeded.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
const elements=new Map(),handlers={};const ctx={handlers,addEventListener:(k,f)=>handlers[k]=f,gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math:seeded,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(id){if(!elements.has(id))elements.set(id,{classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}});return elements.get(id)}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','GonioPeople','Gonio','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','campfire','eagle','KingPalace'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+read('campaign').slice(read('campaign').indexOf("for(const event of ['keydown'"),read('campaign').indexOf("document.addEventListener('pointerdown',listen)"))+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
kingPalace.build();
const base={region:2,x:pathX(10),s:10,mounted:false,camp:14,hp:100,found:[],potions:3,heading:0}
const hero={x:-240,s:108,mounted:false};
const rooms=[[-288,108],[-332,108],[-332,118],[-332,108],[-288,108]];
const oldRooms=[
 [-288,108],[-332,108],[-332,126],[-332.0,137.0],[-351.36,137.0],[-351.36,133.5],[-351.36,140.5],
 [-351.36,147.26999999999998],[-343.2,146.39],[-334.26,146.66],[-351.36,147.20999999999998],
 [-351.36,137.0],[-332.0,137.0],[-312.64,137.0],[-312.64,133.5],[-312.64,140.5],
 [-312.64,137.0],[-332.0,137.0],[-332,126],[-332,108],[-288,108]
];
for(let [x,s] of rooms){
 const path=walkRoute(hero,{x,s},.45);
 assert(path,'No path from '+JSON.stringify(hero)+' to '+[x,s])
 for(let dest of path){
  for(let i=0;distance(hero,dest)>.06&&i<1800;i++){
   const t=.058/distance(hero,dest),y=floorLevel(hero.x,hero.s);
   move(hero,(dest.x-hero.x)*t,(dest.s-hero.s)*t);
   assert(Math.abs(y-floorLevel(hero.x,hero.s))<.26,'Floor jump '+JSON.stringify(hero))
  }
  assert(distance(hero,dest)<.07,'Blocked '+JSON.stringify(hero))
 }
 console.info(x,s,regionName(x,s),floorLevel(x,s))
}
for(const [x,s] of oldRooms.slice(2,-2)){
 start({...base,x,s,camp:6,region:2})
 assert(distance(player,{x:-332,s:118})<.12,'Old save not moved to courtyard '+[x,s])
 assert(saba&&distance(saba,player)>.7&&freeLine(player,saba,.43))
}
assert(freeLine({x:-240,s:108},{x:-332,s:108},.7))
start({...base,x:-332,s:137.5,camp:6})
const ruler=folk.find(a=>a.royal)
assert.equal(folk.filter(a=>a.royal).length,1)
assert.equal(sector(ruler.x,ruler.s),3)
assert.equal(ruler.x,kingPalace.X)
for(let i=0;i<130;i++)move(player,0,.055);
assert(player.s<122,'Locked gate collision')
assert(!freeLine({x:-332,s:118},{x:-332,s:126},.4))
assert.equal(interlocutor()===ruler,false)
start({...base,x:1872,s:614.5,camp:6})
assert.equal(folk.filter(a=>a.royal).length,1)
assert.equal(ruler.s,royalSeat.s)
assert(Math.abs(floorLevel(ruler.x,ruler.s)-(kingPalace.Y+royalSeat.top-.08))<.01)
for(let i=0;i<80;i++){
 const y=floorLevel(player.x,player.s)
 move(player,0,.06)
 townStep(ruler,.016)
 assert(Math.abs(floorLevel(player.x,player.s)-y)<.21)
}
assert(player.s>617.3&&player.s<618.19,'Dais climb and throne collision '+player.s)
assert.equal(ruler.s,royalSeat.s)
assert.equal(ruler.angle,pi)
assert(interlocutor()===ruler,'King should be available for conversation on the dais')
console.info('Dais climb, throne collision and royal audience checked')
assert.equal(structures.filter(o=>o.g.name==='Gonio · Tide bridge').length,1)
for(const o of structures)if(o.palace||o.g.name.includes('Gonio')||o.g.name.includes('Golden Ram')){
 o.g.traverse(m=>{if(m.isMesh){
  assert(m.geometry.attributes.position.array.every(Number.isFinite));
  assert(m.geometry.attributes.uv.array.every(Number.isFinite))
 }})
}
console.info('Castle routes, elevation, followers, saves, meshes and mounted approach checked')
`,ctx)
