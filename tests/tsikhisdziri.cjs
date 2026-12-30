const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','Gonio','regions','Tsikhisdziri','realm','life','hunt','winter','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
{
// The forest edge must leave a traversable strip between it and the
// surf. Check the two approaches without flattening the fortress rock.
for(const s of [42,70,152,184,200,236,242,305,340,381,415,489,585]){
 const x=shoreX(s)
 assert(Math.abs(altitude(x,s)-seaY)<.001)
 assert(altitude(x-1,s)<seaY)
 for(let q=1;q<=10;q++){
  const rise=altitude(x+q,s)-seaY
  assert(rise>0&&rise<1.23,'beach slope '+s+' '+q+' '+rise)
 }
}
for(const tree of scenery)if(tree.j<=2&&tree.s>=-48&&tree.s<649&&tree.x< -210&&!tree.outer){
 assert(tree.x-shoreX(tree.s)>strandWidth(tree.s),'tree on the beach')
}
const siteFort=tsikhisdziri,fort=structures.filter(o=>o.tsikhisdziri);
assert(fort.length>18);
let tris=[0,0];
for(let b of fort)for(const [index,g] of [b.g,b.far].entries())for(let m of g.children){
 assert(m.isMesh&&m.userData.staticArchitecture)
 for(let k of ['position','normal','uv','occlusion'])assert(m.geometry.attributes[k].array.every(Number.isFinite),g.name)
 const count=m.geometry.attributes.position.count;
 assert(m.geometry.index.array.every(i=>i<count));tris[index]+=m.geometry.index.count/3
}
assert(tris[1]<tris[0]*.45)
console.log(fort.length,'parts. Near and distant triangles',tris)
const road=s=>({s,x:coastalRoad(s)});
let steep=0,prev=road(211)
for(let s=211.1;s<=307;s+=.1){
 const q=road(s)
 assert(pointOpen(q.x,q.s,.83),'blocked at '+JSON.stringify(q))
 const y=floorLevel(q.x,q.s);
 steep=Math.max(steep,Math.abs(y-floorLevel(prev.x,prev.s))/distance(q,prev))
 prev=q
}
console.log('Maximum road grade',steep)
const startFort=(mounted=false,s=224.2)=>{keys={};start({region:2,gonio:1,camp:0,x:-304,s,hp:100,mounted,heading:0,potions:4,found:[]})}
for(const mounted of [false,true]){
 startFort(mounted)
 assert.equal(folk.filter(a=>a.tsikhisdziri).length,4)
 assert.equal(waypointName(siteFort.pin),siteFort.pin.en)
 assert.equal(regionName(-304,260),siteFort.pin.en)
 for(const a of folk.filter(o=>o.tsikhisdziri))assert(pointOpen(a.x,a.s,.4),a.role)
 keys={KeyW:true}
 for(let i=0;i<2550&&player.s<294;i++)update(1/60,false)
 keys={}
 console.log(mounted?'Horse':'Walker',player.x,player.s)
 assert(player.s>=294&&player.mounted===mounted&&!offshore)
}
for(const q of [mosiniPin,{x:-290,s:108},{x:-240,s:108}]){
 for(const [a,b] of [[q,siteFort.pin],[siteFort.pin,q]]){
  const route=pathRoute(a,b)
  assert(distance(route.at(-1),b)<.1)
  for(let i=1;i<route.length;i++){
   const p=route[i-1],next=route[i]
   if(p.s>=224&&p.s<=290&&Math.abs(p.x+304)<6)assert(freeLine(p,next,.7),'route '+JSON.stringify([p,next]))
  }
 }
}
assert(!pointOpen(-324,267,.36))
assert(!pointOpen(-308.82,239,.36))
assert(!pointOpen(-300.9,230,.36))
startFort(false,260);checkpoint();start(save)
assert.equal(player.s,260)
console.log('Both gates, map pin, bridge, barriers, townspeople and save passed')
}
`,ctx)
