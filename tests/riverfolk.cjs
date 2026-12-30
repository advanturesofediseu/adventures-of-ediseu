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
const files=['world','raster','lines','figures','village','GonioPeople','Gonio','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle','igloos','household','headwaters','treasure','steppe','valleys','feline','cats','river-animals','river','OasisCraft','RiverHouse','RiverfolkRig','RiverfolkHollow','RiverfolkMap']
vm.runInNewContext(files.map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
{
const rf=riverfolk;
rf.build();
assert.equal(rf.homes.length,9);
assert.equal(rf.residents.length,7);
assert.ok(rf.lighting.filter(q=>q.kind==='smoke').length>=16);
assert.ok(rf.lighting.filter(q=>q.kind==='lamp').length>=11);
assert.equal(waypointName(rf.pin),rf.pin.en);
assert.equal(regionName(rf.pin.x,rf.pin.s),rf.pin.en);
assert.equal(landmarks.filter(p=>p===rf.pin).length,1);
assert.equal(sector(rf.pin.x,rf.pin.s),2);
assert.equal(floorLevel(rf.pin.x,rf.pin.s),9);
assert.equal(rf.wet(rf.X,rf.S),true);
const road=pathRoute({x:915,s:488},rf.pin);
assert.ok(road.length>38);
assert.equal(road.at(-1),rf.pin);
const xyz=(x,s)=>({x:x+rf.X,s:s+rf.S});
function ground(x,s){
 const X=Math.floor(x/4)*4,Z=Math.floor(s/4)*4,u=(x-X)/4,v=(s-Z)/4;
 return altitude(X,Z)*(1-Math.max(u,v))+altitude(X+4,Z+4)*Math.min(u,v)+Math.abs(u-v)*altitude(u>v?X+4:X,u>v?Z:Z+4)
}
for(let x=948;x<1205;x+=.54){
 const s=rf.S+rf.trail(x-rf.X);
 assert(pointOpen(x,s,.63),'Riding lane blocked at '+x);
 assert(!rf.wet(x,s),'Wet approach at '+x)
}
let maximum=0,peak=-99;
for(const t of rf.routes){
 if(t.kind==='shed')continue;
 let prev=t.y;
 for(let i=0;i<=90;i++){
  const x=rf.X+t.x+(t.a-t.x)*i/90,s=rf.S+t.s+(t.b-t.s)*i/90,h=t.y+(t.z-t.y)*i/90;
  const y=floorLevel(x,s);
  maximum=Math.max(maximum,Math.abs(y-prev));prev=y;
  peak=Math.max(peak,ground(x,s)-h);
  assert(!rf.wet(x,s)&&Math.abs(y-h)<.13&&pointOpen(x,s,.39),'Deck conflict at '+[x,s,y,h])
 }
}
assert(maximum<.11&&peak<.04,[maximum,peak].join(' '));
for(const [x,s] of rf.homes)assert(!pointOpen(rf.X+x,rf.S+s,.39));
for(const [x,s] of [[943,512],[1582,512],[1220,1040],[1220,-48]])assert.equal(altitude(x,s),regionalHeight(x,s));
for(const a of rf.residents){
 assert.ok(a.en&&a.lineKa&&a.ka&&a.roleKa);
 assert(pointOpen(a.x,a.s,.185),a.job);
 const rig=RiverfolkRig.make(a.job,rf.residents.indexOf(a));
 RiverfolkRig.pose(rig,1,.2,.72,1);rig.root.updateMatrixWorld(true);
 rig.root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
 // It must be possible to reach and talk to each resident from a board.
 let talk=false;
 for(let n=0;n<36;n++){
  const x=a.x+1.71*Math.cos(n),s=a.s+1.71*Math.sin(n);
  if(rf.deck(x,s)!=null&&pointOpen(x,s,.39)&&rf.nearby({x,s})===a){talk=true;break}
 }
 assert(talk,'No conversation approach for '+a.job)
}
// Update 133. Survey the expansion against the real ground lattice.
assert.equal(rf.population.length,86);
assert.equal(rf.buildings.length,16);
for(const a of rf.crowd){
 if(!a.stall)assert(pointOpen(a.x,a.s,.19),'blocked NPC '+a.hollowId);
 assert(rf.deck(a.x,a.s)!=null,'off deck '+a.hollowId);assert(a.ka&&a.lineKa&&a.roleKa);
}
for(const j of rf.jobs)for(const a of [j.start,j.goal]){
 assert(pointOpen(a.x,a.s,.4)&&rf.deck(a.x,a.s)!=null,j.en);
}
for(const [l,b,r,t] of rf.terraces){
 let peak=-1,pos=[];
 for(let x=l;x<=r;x+=.4)for(let s=b;s<=t;s+=.4){
  const a=xyz(x,s),h=ground(a.x,a.s)-floorLevel(a.x,a.s);
  if(h>peak){peak=h;pos=[x,s]}
 }
 assert(peak<=.05,'exposed terrain '+[peak,...pos])
}
for(let x=-18;x<-4;x+=.15)assert(pointOpen(rf.X+x,rf.S-1.85,.4),'bridge conflict '+x)
opts.sound=false;
player=Object.assign(actor('ediseu'),xyz(-31,3),{hp:100,stamina:100});mode='play';
const oldCheckpoint=checkpoint;checkpoint=()=>{};
for(const j of rf.jobs){
 for(const a of [j.start,j.goal,j.start]){
  Object.assign(player,a);assert(rf.use(player),j.en)
 }
}
assert.equal(player.hollow.done,255);assert(!rf.use(player));
checkpoint=oldCheckpoint;
for(let i=0;i<5;i++){opts.crowd=i+1;assert.equal(rf.budget()[1],[18,24,35,50,65][i])}
globalThis.timeManager={timeOfDay:12};
const originalDraw=drawTree;let draws=0;drawTree=o=>{draws++;assert(o.matrixWorld.elements.every(Number.isFinite))};
W=960;H=540;F=530;
for(const [x,s,angle] of [[-40,2,1.55],[-17,3,-1.6],[-24,6,0],[-32,-13,0],[0,5,-1.67]]){
 viewX=rf.X+x;viewS=rf.S+s;V=Math.sin(angle);U=Math.cos(angle);now+=1;
 rf.actors()
}
assert(draws>90);
drawTree=originalDraw;
for(let j=0;j<300;j++)rf.tick(.05,player);
assert.equal(rf.crowd.filter(a=>!a.hidden).length,79)
timeManager.timeOfDay=23;
for(let j=0;j<220;j++)rf.tick(.05,player);
assert(rf.crowd.filter(a=>!a.hidden).length<40)
timeManager.timeOfDay=12;
delete globalThis.timeManager;
for(let j=0;j<3100;j++){
 rf.tick(.05,xyz(-35,-43));
 for(const a of rf.residents)if(a.route){
  assert(Number.isFinite(a.yaw));
  assert(rf.deck(a.x,a.s)!=null&&pointOpen(a.x,a.s,.21),a.job+' left the walk at '+[a.x,a.s])
 }
}
for(const a of rf.residents)if(a.route)assert(a.travel>15);
for(const obj of structures.filter(o=>o.x>1168&&o.x<1250&&o.s>480&&o.s<570)){
 obj.g.traverse(o=>{
  if(!o.isMesh)return;
  for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite));
  assert(o.geometry.index.array.every(i=>i<o.geometry.attributes.position.count))
 })
}
console.info('Sector 2 verified',rf.routes.length,'segments, peak terrain intrusion',peak,'maximum height delta',maximum);
}
`,ctx)
