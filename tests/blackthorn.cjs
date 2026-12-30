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
const files=['world','raster','lines','figures','village','GonioPeople','Gonio','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle','igloos','household','headwaters','treasure','steppe','valleys','feline','cats','river-animals','river','OasisCraft','RiverHouse','RiverfolkRig','RiverfolkHollow','RiverfolkMap','KingPalace','Highroad','Emerald','Blackthorn']
vm.runInNewContext(files.map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions();
{
atlasSize.current=[128,128];kingPalace.build();riverfolk.build();highroad.build();highroad.residents();
emerald.build();emerald.residents();
const E=blackthorn,faults=[];E.build();
console.log('Built',E.groves.length,'trees',E.residents.length,'characters');
assert(E.crownParts.length>10&&E.pines.length>14);
for(const part of E.crownParts)part.g.traverse(o=>{
 if(!o.isMesh)return;
 assert(o.matrixWorld.elements.every(Number.isFinite));
 for(const attr of Object.values(o.geometry.attributes))assert(attr.array.every(Number.isFinite))
});
for(const [x,s] of [[-37,848],[-133.32,847.34],[2552.62,1422.21],[2724.35,1546.62]])assert(pointOpen(x,s,.68),x+','+s);
// Check the camera volume as well as the walking line at both winter entries.
for(const [x,s,angle] of [[-37,848,.024],[-133.32,847.34,.781]]){
 for(const zoom of [4.28,5.4,6.07,7.37]){
  const cx=x-zoom*Math.sin(angle)+.404*Math.cos(angle);
  const cs=s-zoom*Math.cos(angle)-.404*Math.sin(angle);
  for(const t of E.pines)assert(Math.hypot(t.x-cx,t.s-cs)>t.h*.34+.2,'fir at camera '+t.x+','+t.s)
 }
}
for(let i=1;i<crownTrail.length;i++){
 const [a,b]=crownTrail[i-1],[u,v]=crownTrail[i];
 for(let j=0;j<=55;j++){
  const x=a+(u-a)*j/55,s=b+(v-b)*j/55;
  assert(pointOpen(x,s,.72),'sledge track '+x+','+s)
 }
}
console.log('Highland approach clear,',E.crownParts.length,'landmark sections and',E.pines.length,'new firs');
for(const a of E.pins){
 assert.equal(waypointName(a),a.en);
 assert.equal(sector(a.x,a.s),9);
 assert(pointOpen(a.x,a.s,.78),a.en);
 for(const b of [highroad.pins[5],emerald.pins[0],...E.pins])if(b!==a){
  const route=pathRoute(b,a);
  if(!route.every((v,i)=>!i||distance(v,route[i-1])<13))console.log('gap',a.en,b.en,route.find((v,i)=>i&&distance(v,route[i-1])>=13));
  assert(distance(route.at(-1),a)<.1);
  assert.doesNotThrow(()=>JSON.stringify(route));
 }
}
let steep=0,samples=0,atMax;
for(const lane of E.roads){
 let prev=lane.pts[0],y=floorLevel(prev.x,prev.s),bad=false;
 for(const p of lane.pts.slice(1)){
  const n=Math.ceil(distance(p,prev)*4);
  for(let j=1;j<=n;j++){
   const x=prev.x+(p.x-prev.x)*j/n,s=prev.s+(p.s-prev.s)*j/n,h=floorLevel(x,s),q={x,s};
   assert(Number.isFinite(h));samples++;
   if(Math.abs(h-y)>steep){steep=Math.abs(h-y);atMax=q}

   if((!pointOpen(x,s,.72)||wildlands.wet(x,s)||Math.abs(y-h)>.24)){
    if(!faults.some(f=>Math.hypot(x-f.x,s-f.s)<4))faults.push({x,s,h,wet:wildlands.wet(x,s),rise:Math.abs(h-y),walls:obstaclesNear(x,s,2).filter(b=>!clearPoint(x,s,.72,[b])).slice(0,2)});bad=true
   }
   y=h;
  }
  prev=p
 }
}
for(const {g} of [...kingPalace.parts,...structures]){
 g.traverse(o=>{if(o.isMesh)assert(typeof o.userData.ink?.source==='string',g.name+' / '+o.name)})
}
assert(!pointOpen(-332,122.7,.35),'Gonio main doors');
for(const s of [-1,1])assert(!pointOpen(-332+s*9.5,137,.35),'gallery doors');
assert(pointOpen(-332,118,.63));
assert(closedGonio(-332,137));
assert.equal(sector(royalSeat.x,royalSeat.s),3);
assert.equal(sector(stages[5].x,stages[5].s),3);
assert(pointOpen(stages[5].x,stages[5].s,.61));
assert(freeLine({x:1872,s:583},stages[5],.52));
const palacePath=pathRoute({x:-332,s:118},stages[5]);
assert.equal(palacePath.at(-1),stages[5]);
assert(palacePath.some(a=>distance(a,kingPalace.pin)<3));
player=Object.assign(actor('ediseu'),{x:-332,s:118,hp:100});
resetLife();kingPalace.court();
const king=folk.find(a=>a.royal);
for(const p of [kingPalace.pin,{x:-332,s:121},E.pins[0]]){
 Object.assign(player,{x:p.x,s:p.s});kingPalace.court();
 assert.equal(folk.filter(a=>a.royal).length,1);
 assert(distance(king,royalSeat)<.01&&king.atHighCourt)
}
console.log('Verified solitary King, entrance, throne and route');
mode='play';camp=2;potions=4;found=[];player.stamina=80;
const before=camp;
let drawn=0;
drawTree=(g)=>{drawn++;g.traverse(o=>{
 if(!o.isMesh)return;
 assert(o.matrixWorld.elements.every(Number.isFinite),o.name);
 for(const attr of Object.values(o.geometry.attributes))assert(attr.array.every(Number.isFinite),o.name)
})};
animateFigure=()=>{};
for(const a of E.residents){
 viewX=a.x;viewS=a.s-4;U=1;V=0;F=W=600;
 E.pose(a,1/60)
}
assert(drawn>=11);
const msgs=[];
announce=t=>msgs.push(t);checkpoint=()=>{};aim=()=>{};soundMix=()=>{};tone=()=>{};bell=()=>{};
const jumpTo=(a)=>Object.assign(player,{x:a.x,s:a.s-2});
jumpTo(E.pins[5]);E.use();assert(!combat);
for(let i of [1,2,3,5,6,4]){
 if(i<=3||i===5){
  const a=E.residents[i===5?0:i-1];jumpTo(a);
  assert(E.nearby(player)===a);
  assert(E.use());assert.equal(E.goal().i,i)
 }
 jumpTo(E.pins[i]);
 assert(E.use());assert(combat);
 assert.equal(enemies[0].i,i);
 E.finish(enemies[0]);assert(!combat);assert.equal(camp,before)
}
assert.equal(player.thorns.cleared,63);assert.equal(E.goal(),null);assert.equal(potions,7);
console.log('Quest clear',drawn,'models');
console.log('Samples',samples,steep,atMax);
if(faults.length)console.log(JSON.stringify(faults).slice(0,1385));
assert.equal(faults.length,0);
}
`,ctx)
