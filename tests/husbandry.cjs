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
const files=['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle','igloos','household','headwaters','treasure','steppe','valleys','feline','cats','river-animals','river','OasisCraft','RiverHouse','RiverfolkRig','RiverfolkHollow','RiverfolkMap','KingPalace','Highroad']
files.push('Husbandry','Emerald','Blackthorn','Chidaoba')
ctx.location={search:'?fields'}
ctx.document.createElement=name=>name==='canvas'?{getContext(){
 const data=new Uint8ClampedArray(this.width*this.height*4)
 return new Proxy({canvas:this,getImageData(){return {data}},createImageData(){return {data}},createLinearGradient(){return {addColorStop(){}}}},
 {get:(object,k)=>object[k]??(()=>{})})
}}:element()
vm.runInNewContext(files.map(read).join('\n')+'\n'+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;
createScenery();addRegions();atlasSize.current=[128,128];
kingPalace.build();riverfolk.build();highroad.build();
const A=husbandry;
A.build();A.build();A.residents();A.residents();
assert(fieldsVisit&&courtVisit);
storage.set('game',{visit:true});assert(!localStorage.getItem('ediseuChains2game'))
assert.equal(A.groups.length,18);assert.equal(A.plots.length,149);assert.equal(folk.length,46)
const bySector={}
for(const plot of A.plots){
 const n=sector(plot.x,plot.s);
 assert(plot.q.every(q=>sector(q.x,q.s)===n))
 bySector[n]=(bySector[n]||0)+plot.w*plot.h
}
console.log('Cultivated square metres',bySector)
assert.deepEqual(Object.keys(bySector),['1','2','3','6','8'])
for(const n of Object.keys(bySector)){
 assert(bySector[n]>7500);
 assert(folk.some(a=>sector(a.x,a.s)===+n))
}
for(let x=1656;x<=2019;x+=3)if(Math.abs(x-A.bridge.x)>4){
 assert(wildlands.wet(x,A.channel(x)),'Dry channel at '+x)
}
for(let j=-72;j<=72;j++){
 const {x,s}=A.bridge,t=s+j/4;
 assert(!wildlands.wet(x,t)&&pointOpen(x,t,.88));
 assert.equal(floorLevel(x,t),A.deck(x,t))
}

assert.equal(new Set(A.plots.map(p=>p.type)).size,7)
assert.equal(new Set(folk.map(a=>a.fieldJob.task)).size,4)
assert(pointOpen(A.visit.x,A.visit.s,.85))
const failures=[];
for(const p of A.plots){
 assert(A.contains(p.x,p.s));assert(!wildlands.wet(p.x,p.s))
 for(let i=0;i<=10;i++)for(let j=0;j<=10;j++){
  const {x,s}=A.at(p,i/10,j/10);
  if(wildlands.wet(x,s)||x>1500&&highroad.near(x,s,7))failures.push(['encroachment',x,s])
 }
}
assert(!highroad.trees.some(p=>A.contains(p.x,p.s)))
let samples=0
for(const p of A.lanes){
 for(let i=0;i<=Math.ceil(p.w*2);i++){
  const {x,s}=A.at(p,i/Math.ceil(p.w*2),.5);samples++;
  if(!pointOpen(x,s,.88))failures.push(['blocked horse path',x,s]);
 }
}
player=actor('ediseu');mode='play'
for(const a of folk){
 const j=a.fieldJob
 assert(a.en&&a.lineKa&&a.roleKa)
 Object.assign(player,{x:a.x+1,s:a.s})
 if(interlocutor()!==a)failures.push(['talk',j.id])
 a.talking=2;const x=a.x,s=a.s;A.tick(a,.2);assert.equal(a.x,x);assert.equal(a.s,s)
 Object.assign(player,{x:x+12,s})
 const rig=villagerRig(a)
 for(let tick=0;tick<420;tick++){
  now+=.05;A.tick(a,.05)
  if(tick%10)continue;
  pose(rig,a,now);rig.body.updateMatrixWorld(true);
  assert(rig.arms[0].hand.matrixWorld.elements.every(Number.isFinite));
  assert(j.progress>.15&&j.progress<.85);
  if(!pointOpen(a.x,a.s,.27))failures.push(['work',j.id,a.x,a.s])
 }
 assert(Math.hypot(a.x-x,a.s-s)>1)
}
W=1280;H=720;F=748;U=0;V=-1;
let seen=0;const drawn=new Set();
gpu={queue(o){
 if(drawn.has(o))return;drawn.add(o);
 const g=o.geometry;
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),o.name)
 seen+=g.index.count/3
}}
for(const area of A.groups){
 viewX=area.road.at(-1).x+28;viewS=area.road.at(-1).s;A.draw();A.water()
}
for(const p of A.plots){
 assert(p.ground,p.type)
 const a=p.ground.geometry.attributes.position;
 for(let i=0;i<a.count;i+=27)assert(Math.abs(a.getY(i)-.032-floorLevel(p.x+a.getX(i),p.s-a.getZ(i)))<.0001)
}
console.log(A.plots.length,'fields,',folk.length,'workers,',samples,'riding checks,',seen,'mesh triangles across 18 farms',failures.slice(0,8))
assert.equal(failures.length,0)
`,ctx)
