const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
let state=2356
const seeded=Object.create(Math)
seeded.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
const elements=new Map(),handlers={};const ctx={handlers,addEventListener:(k,f)=>handlers[k]=f,gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math:seeded,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(id){if(!elements.has(id))elements.set(id,{classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}});return elements.get(id)}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+read('campaign').slice(read('campaign').indexOf("for(const event of ['keydown'"),read('campaign').indexOf("document.addEventListener('pointerdown',listen)"))+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
const step=n=>{for(let t=0;t<n;t++)update(1/60,false)}
const base={region:2,camp:3,x:shoreX(325)+1,s:325,hp:100,mounted:false,heading:-pi/2,potions:4,found:[]}
function load(q={}){keys={};start({...base,...q})}
const log=console.info
load()
log('Adults',pastures.map(a=>[Math.floor(a.x),Math.floor(a.s)]))
let slept=false,moved=false,grazed=false
for(let i=0;i<5000;i++){
 pastureTick(.1)
 assert(pastures.length+2+traders.length<=15)
 for(let a of pastures){
  if(a.sleep>.91)slept=true
  if(a.mode==='graze')grazed=true
  if(distance(a,a.home)>4)moved=true
 }
}
assert(slept&&grazed&&moved)
log('Foals',pastures.filter(o=>o.mother).length)
assert.equal(pastures.filter(o=>o.mother).length,2)
const count=pastures.length
checkpoint();start(save);assert.equal(pastures.length,count)
for(let i=1;i<=9;i++){
 const x=-15+639*(i%5),s=i>4?1584:496
 assert.equal(sector(x,s),i)
 load({x,s});move(player,1,1);assert.equal(player.x,x+1);assert.equal(player.s,s+1)
 checkpoint();start(save);assert.equal(player.x,x+1)
 assert.equal(sector(player.x,player.s),i)
 assert.equal(winterMix(x,s),i===5?1:0)
}
for(let [x,s] of [[303,30],[163,1039],[2799,2100]]){
 load({x,s,mounted:true})
 for(let i=0;i<80;i++)move(player,.25,.25)
 assert.equal(player.x,x+20);assert.equal(player.s,s+20)
}
log('All sectors, crossings and checkpoints passed')
load({x:shoreX(312)+1,s:312});heading=-pi/2;keys={KeyW:true,ShiftLeft:true};step(14300);keys={};
log("Sea edge",player.x,player.s);assert(offshore&&!offshore.boat&&shoreX(player.s)-player.x>775);log('Swam to',shoreX(player.s)-player.x)
checkpoint();start(save);assert(offshore&&player.x<=worldEdge.minX+.15)
for(const a of islands){
 let area=0
 for(let x=-140;x<140;x+=2)for(let s=-140;s<140;s+=2)if(dryDistance(a.x+x,a.s+s)>0)area+=4
 assert(area>35000&&area<44000);log(a.en,area,a.trees.length,a.fruit.length)
 const q=islandBeach(a.x+100,a.s,-3)
 load();openSea();Object.assign(player,q);heading=-pi/2;keys={KeyW:true};step(110);keys={}
 assert(!offshore&&dryDistance(player.x,player.s)>.1&&distance(player,saba)<6)
 checkpoint();start(save);assert.equal(isleAt(player.x,player.s),a)
 heading=pi/2;keys={KeyW:true};step(160);keys={};assert(offshore&&!offshore.boat)
 const b=fleet[0];Object.assign(b,islandBeach(a.x+100,a.s,-3),{yaw:0})
 assert(hullClear(b,b.x,b.s,b.yaw));assert(landingAt(b))
 offshore.boat=b;seaPosition(player,b);action('KeyE');step(55)
 assert(!offshore&&isleAt(player.x,player.s)===a)
 action('KeyE');step(56);assert(offshore?.boat===b)
 const fruit=a.fruit[0];load({x:fruit.x,s:fruit.s,hp:72});action('KeyE');assert.equal(player.hp,84)
 assert(!eatFruit(player))
}
log('Island arrivals, walking, swimming, fruit, boat landing and reboarding passed')
for(let i=0;i<4;i++)for(let j=0;j<2;j++){
 const m=islandPlant(i,j);m.traverse(o=>{if(o.isMesh)assert(o.geometry.attributes.position.array.every(Number.isFinite))})
}
for(let [x,s,a] of [[368,32,null],[32,1088,null],[-663,121,islands[0]]]){
 const m=outerTile(x,s,a);assert(m.geometry.attributes.position.array.every(Number.isFinite))
}
log('Terrain and island meshes passed')
`,ctx)
