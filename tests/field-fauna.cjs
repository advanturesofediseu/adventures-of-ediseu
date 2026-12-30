const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))

const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={memo,location:{search:"?tur"},scale3:1,gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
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
const files=['world','raster','lines','figures','village','GonioPeople','Gonio','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle','igloos','household','headwaters','treasure','steppe','valleys','feline','cats','river-animals','field-fauna','river','OasisCraft','RiverHouse','RiverfolkRig','RiverfolkHollow','RiverfolkMap','KingPalace','Highroad','Emerald','Blackthorn']
vm.runInNewContext(files.map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions();
{
atlasSize.current=[128,128];kingPalace.build();riverfolk.build();highroad.build();highroad.residents();
emerald.build();emerald.residents();blackthorn.build();snowVillage.build();
const base={region:2,gonio:1,x:-142,s:844.5,mounted:false,camp:0,found:[],hp:100,potions:3};
assert(courtVisit&&wildlifeVisit===fieldWildlife.visits.tur);
start(base);
assert.equal(memo.size,0,'temporary visits must not save');
const api=fieldWildlife, groups=api.groups,animals=groups.flatMap(g=>g.members);
console.log('Spawned',groups.length,'groups',animals.length,'animals');
assert.equal(groups.length,28);
assert.equal(animals.length,63);
assert(blackthorn.pines.length>14);
for(const t of blackthorn.pines)assert(!api.overlooksTur(t.x,t.s,t.h),'Fir obscures the White Pass view');
assert.equal(wild.filter(isForestFox).length,55);
for(const g of groups){
 assert(g.members.length>=2,'Missing group '+g.id);
 for(const a of g.members)assert(api.footing(a,a.x,a.s));
}
for(const visit of Object.values(api.visits)){
 assert(pointOpen(visit.x,visit.s,.5));
}
const checked=new Set();
for(const a of animals){
 if(checked.has(a.kind))continue;
 checked.add(a.kind);
 let full;
 for(const far of [false,true]){
  const root=api.pose(a,far);
  let tris=0;
  root.traverse(o=>{
   assert(o.matrixWorld.elements.every(Number.isFinite));
   if(o.isMesh){
    const geo=o.geometry,tex=textures[o.userData.ink.source];
    assert(tex&&tex.data.length===tex.w*tex.h);
    for(const key of ['position','normal','uv'])assert(geo.attributes[key].array.every(Number.isFinite));
    assert(geo.attributes.uv.array.every(u=>u>=0&&u<=1));
    tris+=geo.index.count/3
   }
  });
  console.log(a.kind,far?'far':'near',tris,'triangles');
  if(far)assert(tris<full);else full=tris
 }
}
assert.equal(checked.size,6);
player.wildlifeView=1;
for(let i=0;i<300;i++)api.tick(1/60);
assert(groups[0].members.every(a=>!a.speed&&distance(a,a.home)===0));
player.speed=1;
for(let i=0;i<40;i++)api.view(player,1/60);
assert.equal(player.wildlifeView,0);
player.speed=0;
let flyers=0,runners=0;
const failures=[];
for(const g of groups){
 const p=g.members[0];player.x=p.x;player.s=p.s-1;player.mounted=g.id%2===0;
 const actions=new Set();
 for(let i=0;i<130;i++){
  api.tick(1/30);
  for(const a of g.members){
   if(a.lift>0)actions.add('fly');
   if(a.speed>1.1)actions.add('run');
   assert(Number.isFinite(a.x+a.s+a.lift+a.angle));
   assert(a.lift>=0&&a.open>=0&&a.open<=1);
   assert(distance(a,a.home)<=22.001);
   if(i%5===0){
    assert(pointOpen(a.x,a.s,a.bird?.22:.54),'blocked '+g.id);
    assert(!wildlands.wet(a.x,a.s))
   }
  }
 }
 if(actions.has('run'))runners++;
 if(actions.has('fly'))flyers++;
 if(!actions.has(g.family==='pheasants'?'fly':'run'))failures.push(g.id);
 player.s=g.s-40;
 for(let i=0;i<1200;i++)api.tick(1/30);
 for(const a of g.members){
  assert.equal(a.lift,0);
  if(distance(a,a.home)>=4)failures.push(['return',g.id,a.kind,distance(a,a.home),a.state,a.path.length]);
 }
}
console.log(runners,'groups fled,',flyers,'flew. No clear escape:',failures);
assert(!failures.length);
api.reset();assert.equal(groups.flatMap(g=>g.members).length,animals.length);
assert.equal(memo.size,0);
console.log('Wildlife, terrain, animation and temporary storage passed');
}
`,ctx)
