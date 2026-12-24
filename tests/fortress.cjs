const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','lines','figures','village','regions','realm','life','hunt','winter','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;createScenery();addRegions();
const base={region:2,x:pathX(10),s:10,mounted:false,camp:14,hp:100,found:[],potions:3,heading:0}
const hero={x:-103.8,s:40,mounted:false};
const rooms=[
 [-103.8,55],[-104,85],[-104,96],[-123.36,96],[-123.36,92.5],[-123.36,99.5],
 [-123.36,106.27],[-115.2,105.39],[-106.26,105.66],[-123.36,106.21],
 [-123.36,96],[-104,96],[-84.64,96],[-84.64,92.5],[-84.64,99.5],
 [-84.64,96],[-104,96],[-104,85],[-103.8,43]
];
for(let [x,s] of rooms){
 const path=walkRoute(hero,{x,s},.45);
 assert(path,'No path from '+JSON.stringify(hero)+' to '+[x,s])
 for(let dest of path){
  for(let i=0;distance(hero,dest)>.06&&i<800;i++){
   const t=.058/distance(hero,dest),y=floorLevel(hero.x,hero.s);
   move(hero,(dest.x-hero.x)*t,(dest.s-hero.s)*t);
   assert(Math.abs(y-floorLevel(hero.x,hero.s))<.26,'Floor jump '+JSON.stringify(hero))
  }
  assert(distance(hero,dest)<.07,'Blocked '+JSON.stringify(hero))
 }
 console.info(x,s,regionName(x,s),floorLevel(x,s))
}
for(const [x,s] of rooms.slice(2,-2)){
 start({...base,x,s,camp:6,region:2})
 assert(distance(player,{x,s})<.12,'Save moved '+[x,s])
 assert(saba&&distance(saba,player)>.7&&freeLine(player,saba,.43))
}
assert(freeLine({x:-103.8,s:40},{x:-103.8,s:86},.7))
start({...base,x:-104,s:96.5,camp:6})
const ruler=folk.find(a=>a.royal)
assert.equal(ruler.s,royalSeat.s)
assert(Math.abs(floorLevel(ruler.x,ruler.s)-(13.4+royalSeat.top))<.01)
for(let i=0;i<80;i++){
 const y=floorLevel(player.x,player.s)
 move(player,0,.06)
 townStep(ruler,.016)
 assert(Math.abs(floorLevel(player.x,player.s)-y)<.21)
}
assert(player.s>99.3&&player.s<100.19,'Dais climb and throne collision '+player.s)
assert.equal(ruler.s,royalSeat.s)
assert.equal(ruler.angle,pi)
assert(interlocutor()===ruler,'King should be available for conversation on the dais')
console.info('Dais climb, throne collision and royal audience checked')
assert.equal(structures.filter(o=>o.g.name==='Ksani square tower').length,4)
for(const o of structures)if(o.palace||o.g.name.includes('Ksani')||o.g.name.includes('Golden Ram')){
 o.g.traverse(m=>{if(m.isMesh){
  assert(m.geometry.attributes.position.array.every(Number.isFinite));
  assert(m.geometry.attributes.uv.array.every(Number.isFinite))
 }})
}
console.info('Castle routes, elevation, followers, saves, meshes and mounted approach checked')
`,ctx)
