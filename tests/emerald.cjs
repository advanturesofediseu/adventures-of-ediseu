const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
assert(fs.statSync('emerald-materials.webp').size>10000);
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
const files=['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle','igloos','household','headwaters','treasure','steppe','valleys','feline','cats','river-animals','river','OasisCraft','RiverHouse','RiverfolkRig','RiverfolkHollow','RiverfolkMap','KingPalace','Highroad','Emerald']
vm.runInNewContext(files.map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions();
{
atlasSize.current=[128,128];kingPalace.build();riverfolk.build();highroad.build();highroad.residents();
emerald.build();emerald.residents();
const E=emerald;
assert.equal(E.homes.length,27);
assert(E.homes.filter(h=>Math.hypot(h.x-2492,h.s-524)<49).length>=6);
assert.equal(E.pieces.filter(p=>p.g.name.startsWith('Kitchen garden')).length,E.homes.length)
assert(E.pieces.some(p=>p.g.name==='Market green'))
for(let x=2489;x<=2522;x+=.5)assert(pointOpen(x,524,.88),'Bridge to market '+x);
assert(E.trees.length>500);
assert(E.shade.some(v=>v>100));
for(const name of ['valleyOak','valleyRock','valleyStone','meadow4','lacquer']){
 assert(textures[name]?.repeat);
 assert.equal(textures[name].data.length,512*512);
}
const closeUp=E.pieces.find(p=>p.g.name==='Turf dwelling 0').g;
const materials=closeUp.children.map(o=>o.userData.ink);
assert(materials.some(m=>m.source==='lacquer'&&m.coat===1));
assert(materials.some(m=>m.coat===2));
assert(materials.some(m=>m.source==='valleyStone'&&!m.coat));
assert(materials.some(m=>m.source==='valleyBlades'&&m.cut));
assert.equal(folk.filter(a=>a.emerald).length,18);
const faults=[],seen=new Set();
let triangles=0;
for(const p of E.pieces)p.g.traverse(o=>{
 if(!o.isMesh||seen.has(o.geometry))return;
 seen.add(o.geometry);
 for(const attr of Object.values(o.geometry.attributes))assert(attr.array.every(Number.isFinite),p.g.name);
 assert(o.geometry.index.array.every(i=>i<o.geometry.attributes.position.count));
 triangles+=o.geometry.index.count/3
});
for(const a of E.pins){
 assert.equal(waypointName(a),a.en);
 assert.equal(sector(a.x,a.s),4);
 assert(pointOpen(a.x,a.s,.78),a.en);
 for(const b of [highroad.pins[4],highroad.towns[2],...E.pins])if(b!==a){
  const route=pathRoute(b,a);
  assert(distance(route.at(-1),a)<.1&&route.every((v,i)=>!i||distance(v,route[i-1])<13),a.en+' from '+b.en);
  assert.doesNotThrow(()=>JSON.stringify(route));
 }
}
let steep=0,samples=0,atMax;
for(const lane of [...E.roads,highroad.roads[2]]){
 let prev=lane.pts[0],y=floorLevel(prev.x,prev.s),bad=false;
 for(const p of lane.pts.slice(1)){
  const n=Math.ceil(distance(p,prev)*4);
  for(let j=1;j<=n;j++){
   const x=prev.x+(p.x-prev.x)*j/n,s=prev.s+(p.s-prev.s)*j/n,h=floorLevel(x,s),q={x,s};
   assert(Number.isFinite(h));samples++;
   if(Math.abs(h-y)>steep){steep=Math.abs(h-y);atMax=q}

   if(!bad&&(!pointOpen(x,s,.72)||wildlands.wet(x,s)||Math.abs(y-h)>.24)){
    faults.push({x,s,h,wet:wildlands.wet(x,s),rise:Math.abs(h-y),walls:obstaclesNear(x,s,2).filter(b=>!clearPoint(x,s,.72,[b])).slice(0,2)});bad=true
   }
   y=h;
  }
  prev=p
 }
}
for(const a of E.homes){
 assert(!pointOpen(a.x,a.s,.7));
 const t=E.at(a,0,1.65);assert(pointOpen(t.x,t.s,.72));
 assert(Math.abs(floorLevel(t.x,t.s)-a.y)<.16,'threshold '+a.i)
}
for(const b of E.bridges){
 assert(!E.wet(b.x,b.s));assert(E.wet(b.x,b.s+9));assert.equal(floorLevel(b.x,b.s),b.y+b.rise)
}
for(const a of folk.filter(a=>a.emerald))assert(pointOpen(a.x,a.s,.4),a.name);
for(const [x,s] of [[2556.9,531.8],[2509,524],[2506,847]]){
 assert(pointOpen(x,s,.7));assert(pointOpen(x-3.7,s-1.2,.68))
}
console.log({homes:E.homes.length,trees:E.trees.length,pieces:E.pieces.length,triangles,samples,steep,atMax});
if(faults.length)console.log(JSON.stringify(faults));
assert.equal(faults.length,0);
// Ride across cell boundaries in each direction. The same spot must have the
// same plants on the return trip, even if the cell was evicted in between.
{
 const counts=new Map(),batches=new Set();
 let plants,triCount,grass,trees,partial,paired;
 gpu={queue(){},plant(g,m,fade,outer){
  assert(outer&&m[5]>0&&Number.isFinite(fade));
  if(!counts.has(g))counts.set(g,g.children.reduce((a,o)=>a+o.geometry.index.count/3,0));
  const d=Math.hypot(m[12]-viewX,-m[14]-viewS);
  triCount+=counts.get(g);
  batches.add(g);
  if(g.name.startsWith('Meadow')){
   const growth=m[5]/Math.hypot(m[0],m[2]);
   if(d>32)grass++;
   if(growth<.98&&growth>.05)partial++;
   assert(d<79.01&&growth<=1.001);
   plants.push([m[12],m[14],m[5]])
  }else{
   if(d>330&&g.name==='Distant silver fir'){
    assert(counts.get(g)<=140);
    trees++;
   }
   if(fade<0)paired++;
   if(d>473)assert(fade>0&&d<590.01);
  }
 }};
 W=1280;H=720;F=755;U=cos(1.35);V=sin(1.35);viewS=520;
 darkness=.04;
 function ride(x){
  plants=[];triCount=grass=trees=partial=paired=0;
  viewX=x;setHaze();E.draw();
  assert(landFog[450]<85);
  return JSON.stringify(plants)
 }
 const first=ride(2432);
 console.log('Valley approach',{grass,partial,trees,paired,triCount});
 assert(grass>10&&partial>10&&trees>0&&paired>0);
 assert(triCount<125000);
 for(let x=2433;x<=2528;x+=5)ride(x);
 assert.equal(ride(2432),first);
 assert(batches.size<=24);
 gpu=null;
}

}
`,ctx)
