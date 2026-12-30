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
const files=['world','raster','lines','figures','village','GonioPeople','Gonio','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle','igloos','household','headwaters','treasure','steppe','valleys','feline','cats','river-animals','river','OasisCraft','RiverHouse','RiverfolkRig','RiverfolkHollow','RiverfolkMap','KingPalace']
vm.runInNewContext(files.map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
{
const p=kingPalace;
p.build();
assert.equal(sector(p.X,p.S),3);
assert.equal(regionName(p.X,p.S),p.pin.en);
assert.equal(waypointName(p.pin),p.pin.en);
let vertices=0;
for(const o of p.parts)o.g.traverse(m=>{
 if(!m.isMesh)return;
 const g=m.geometry;
 for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
 assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
 vertices+=g.attributes.position.count;
});
const approach=pathRoute(p.at(10,208),p.pin);
assert.equal(approach.at(-1),p.pin);
let maxStep=0;
for(const [i,b] of [...approach,p.at(0,-25.3)].entries()){
 if(!i)continue;
 const a=approach[i-1];
 assert.ok(freeLine(a,b,.59),JSON.stringify({a,b}));
 let y=floorLevel(a.x,a.s);
 for(let n=1,m=Math.ceil(distance(a,b)/.1);n<=m;n++){
  const v=floorLevel(a.x+(b.x-a.x)*n/m,a.s+(b.s-a.s)*n/m);
  maxStep=Math.max(maxStep,Math.abs(y-v));y=v
 }
}
assert.ok(maxStep<.225,maxStep);
assert.equal(pointOpen(p.X+12.31,p.S-43,.4),false);
assert.equal(pointOpen(p.X+3.11,p.S,.4),false);
assert.equal(pointOpen(p.X,p.S-4,.4),true);
assert.ok(palaceGround(p.X,p.S));
assert.ok(!palaceGround(p.pin.x,p.pin.s));
assert.equal(floorLevel(p.X,p.S+26.72),p.Y+.72);
assert.equal(landmarks.filter(a=>a.id==='highCourt').length,1);
assert.equal(landmarks.find(a=>a.id==='gonio').x,-288);
console.log('Sector 3 · palace',vertices,'vertices. Maximum walking step',maxStep);
}
`,ctx)
