const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
for(const key of ['outdoors','atlas'])assert(fs.statSync(key+'.webp').size>10000);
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
world=new T.Scene();ready=true;seed=2141995312;
{
 // Exercise the near-camera path, which needs loaded texture maps and
 // therefore isn't covered by the normal headless world generation.
 const checkMesh=g=>{
  let triangles=0;
  g.traverse(o=>{
   if(!o.isMesh)return;
   const a=o.geometry.attributes;
   for(const ch of ['position','uv','normal'])assert(a[ch].array.every(Number.isFinite),o.name+' '+ch);
   triangles+=o.geometry.index.count/3
  });
  assert(triangles>0);return triangles
 };
 const originalSample=sample;
 sample=()=>({w:512,h:512,data:Uint32Array.from({length:512*512},(_,i)=>0xff000000|i*3983&0xffffff)});
 prepareSurfaces({width:1536,height:1536});sample=originalSample;
 for(const n of ['oakRelief','quarry','rubbleWall','bladeBed']){
  const a=textures[n].data;
  assert(a.every(v=>v>>>24));
  for(let i=0;i<512;i++){
   assert.equal(a[i],a[i+511*512]);assert.equal(a[512*i],a[512*i+511])
  }
 }
 for(const name of ['silverFir','walnutLeaves','valleyBlades','valleyRock']){
  atlasSize[name]=[512,512];textures[name]=textures.bladeBed
 }
 for(const mat of [stone3,wood3,bronze]){
  const model=block3(null,'test',mat,0,0,0,3,1,.3,.92);
  assert(checkMesh(model)>28);
  assert.equal(model.children[0].geometry,block3(null,'test',mat,0,0,0,3,1,.3,.92).children[0].geometry)
 }
 for(const m of [tree3(1,0,1),tree3(2,0,0),conifer(true,0,0),conifer(false,1,2,true),
  shrub(7,0,0),shrub(6,0,1),islandPlant(0,false),islandPlant(1,false)])checkMesh(m);
 let draws=0;
 gpu={plant:(m,t)=>{assert(t.every(Number.isFinite));assert(m.children.length>0);draws++}};
 W=1100;F=650;U=1;V=0;
 assert.equal(localCover.biome(pathX(194),194),-1);
 for(let i=0;i<10;i++){
  for(let j=0;j<3;j++)for(const stone of [true,false])checkMesh(localCover.specimen(i,j,stone));
  const x=i%5?304+639*((i%5)-1):0,s=i<5?212:1170;
  let start=draws;
  for(let k=0;k<9&&draws===start;k++){
   viewX=x+71+57*k;viewS=s+33*k;
   if(localCover.biome(viewX,viewS)!==i)continue;
   localCover.draw(2,false,false);
   const n=draws;
   localCover.draw(2,false,false);
   assert.equal(draws-n,n-start)
  }
  assert(draws>start,'missing vegetation and outcrops for sector '+i);
  console.log('sector',i,'instances', (draws-start)/2)
 }
}
` ,ctx)
