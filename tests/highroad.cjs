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
vm.runInNewContext(files.map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions();
{
atlasSize.current=[128,128];kingPalace.build();riverfolk.build();highroad.build();highroad.residents();
const H=highroad;
assert.equal(H.homes.length,29);
assert.equal(folk.filter(a=>a.highroad).length,14);
const visited=new Set();
for(const a of H.pieces)a.g.traverse(o=>{
 if(!o.isMesh||visited.has(o.geometry))return;
 visited.add(o.geometry);
 for(const attr of Object.values(o.geometry.attributes))assert(attr.array.every(Number.isFinite),a.g.name);
 assert(o.geometry.index.array.every(i=>i<o.geometry.attributes.position.count))
});
for(const h of H.homes){
 assert.equal(H.inside(h.x,h.s),h);
 assert(freeLine(h,H.place(h,0,7.2),.48),'door at '+h.x+'/'+h.s);
 assert(palaceGround(h.x,h.s));
 assert.ok(Math.abs(floorLevel(h.x,h.s)-h.y)<.02);
 const horse={};assert(hitchOutside(horse,h,1));assert(!H.inside(horse.x,horse.s))
}
const stops=[...H.pins,riverfolk.pin,kingPalace.pin];
let pairs=0;
for(const t of stops){
 assert(pointOpen(t.x,t.s,.75),t.en);assert.equal(waypointName(t),t.en);
 if(H.towns.includes(t)){
  assert.equal(sector(t.x,t.s),3);
  assert.equal(regionName(t.x,t.s),t.en)
 }
 for(const q of stops)if(t!==q){
  const path=pathRoute(t,q);pairs++;
  assert(path.length>=4&&path.every((a,i)=>!i||distance(a,path[i-1])<14),t.en+' → '+q.en);
  assert(distance(path.at(-1),q)<.5)
 }
}
assert.equal(sector(stops[4].x,stops[4].s),4);
assert.equal(sector(stops[5].x,stops[5].s),8);
let steep=0,samples=0;
for(const a of H.roads){
 for(let i=1;i<a.pts.length;i++){
  const p=a.pts[i-1],q=a.pts[i],n=Math.ceil(distance(p,q)*4);
  let y=floorLevel(p.x,p.s);
  for(let j=1;j<=n;j++){
   let x=p.x+(q.x-p.x)*j/n,s=p.s+(q.s-p.s)*j/n;
   const z=floorLevel(x,s);
   steep=Math.max(steep,Math.abs(z-y));samples++;
   assert(pointOpen(x,s,a.mode==='path'?.44:.8)&&!wildlands.wet(x,s),'blocked '+x+'/'+s);
   if(a.mode!=='ramp')assert(H.mask[Math.floor((x-1152)*1.25)+2048*Math.floor((s-96)*1.25)]>0);
   y=z
  }
 }
}
assert(steep<.22);
console.log(H.homes.length,'open doors,',pairs,'routes,',samples,'clear road samples. Maximum quarter-metre rise',steep)
}
`,ctx)
