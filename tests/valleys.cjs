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
const files=['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle','igloos','household','headwaters','treasure','steppe','valleys','feline','cats','river-animals','river']
vm.runInNewContext(files.map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
const land=wildlands;
// Field reports. Test the physical ground, the actual hidden ribbon edges
// and the interpolated terrain the renderer draws, including the last bend.
const inlet=land.melt
for(const [lat,lon] of [[42.018064,42.005740],[42.018465,42.005219],[42.018980,42.005074]]){
 const x=(lon-42)*82727,s=(lat-42)*111320
 assert.ok(!land.wet(x,s)&&Math.abs(x-land.riverXAt(inlet,s))>10)
}
assert.ok(land.wet((42.004888-42)*82727,(42.019111-42)*111320))
function floorTriangle(x,s){
 const X=Math.floor(x/4)*4,S=Math.floor(s/4)*4,u=(x-X)/4,v=(s-S)/4
 return (1-Math.max(u,v))*terrainHeight(X,S)+Math.min(u,v)*terrainHeight(X+4,S+4)+Math.abs(v-u)*terrainHeight(u>v?X+4:X,v>u?S+4:S)
}
const reaches=land.waters.filter(w=>w.headwater)
assert.equal(reaches.length,21)
let edgeS=1104
for(const w of reaches){
 const mesh=w.mesh.children[0],g=mesh.geometry
 assert.equal(mesh.userData.ink.source,'current')
 assert.equal(g.index.count,8*32*6)
 const q=g.attributes.position
 assert.equal(-q.getZ(0),edgeS)
 for(let row=0;row<33;row++){
  const i=9*row,s=edgeS+row*2
  assert.ok(Math.abs(q.getX(i+4)-land.riverXAt(inlet,s))<.001)
  assert.ok(Math.abs(q.getY(i)-land.surface(q.getX(i),s,false))<.001)
  for(const j of [i,i+8])assert.ok(floorTriangle(q.getX(j),s)>q.getY(j)+.05)
 }
 edgeS=-q.getZ(q.count-1)
}
assert.equal(edgeS,2448)
let margin=1e6
for(let s=1104;s<=2448;s+=.5){
 const c=land.riverXAt(inlet,s),level=land.surface(c,s,false)
 if(s<=2360)assert.ok(floorTriangle(c,s)<level,'dam at '+s)
 for(const k of [-1,1]){
  const gap=floorTriangle(c+10*k,s)-level
  margin=Math.min(gap,margin)
  assert.ok(gap>.05,'exposed bank at '+s)
 }
}
assert.ok(floorTriangle(land.riverXAt(inlet,inlet.hi),inlet.hi)>land.surface(430,inlet.hi,false))
console.info('North reach minimum concealed edge',margin)
for(const [x,s] of [[304,800],[943,500],[1582,1584],[2221,1890],[1180,460],[2300,1800],[920,1040],[2000,1040],[542,-48],[1760,2128]])
 assert.equal(altitude(x,s),originalAltitude(x,s))
for(const hot of [false,true]){
 const min=hot?1582:304,bottom=hot?1040:-48;
 let low=Infinity,peak=-Infinity,wet=0
 for(let x=min+4;x<min+639;x+=8)for(let s=bottom+4;s<bottom+1088;s+=8){
  const y=floorLevel(x,s);assert(Number.isFinite(y));peak=Math.max(peak,y);low=Math.min(low,y)
  if(land.wet(x,s))wet++
 }
 console.info({hot,low,peak,wet,trees:land.plants.filter(p=>p.x>min&&p.x<min+639).length})
 assert(peak-low>(hot?49:95)&&wet>245)
}
assert(land.waters.length>=25)
assert.equal(land.names.length,8)
assert.equal(new Set(land.names.map(o=>o.id)).size,8)
assert(land.plants.some(p=>p.kind===3)&&land.plants.some(p=>p.kind===4))
assert(land.wet(698,948)&&land.wet(697,940))
assert(altitude(698,948)-altitude(697,940)>25)
assert(land.wet(644,1066))
for(let s=1420;s<=1445;s++)assert(Math.abs(floorLevel(1605,s+1)-floorLevel(1605,s))<.4)
for(let i=-21;i<=21;i++){
 const x=land.upperX+i
 assert.equal(floorLevel(x,land.upperS),land.deck(x,land.upperS))
 assert(pointOpen(x,land.upperS,.72)&&!land.wet(x,land.upperS))
}
for(let i=-7;i<=7;i++){
 const x=land.fordX+i*1.5,s=land.fordS+.26*sin(1.7*i)
 assert.equal(floorLevel(x,s),land.level(land.fordS)+.18)
 assert(!land.wet(x,s)&&pointOpen(x,s,.42))
}
for(const a of land.names){
 console.info(a.en,a.x,a.s,pointOpen(a.x,a.s,1),land.wet(a.x,a.s))
 assert(pointOpen(a.x,a.s,.7)&&!land.wet(a.x,a.s))
}
for(let i=-21;i<=21;i++){
 const x=land.bridgeX+i
 assert.equal(floorLevel(x,land.bridgeS),land.deck(x,land.bridgeS))
 assert(!land.wet(x,land.bridgeS))
}
assert(land.wet(land.bridgeX,land.bridgeS+4))
assert(land.wet(2084,1500))
assert(land.wet(2077,1904))
assert(land.riverTile(2032,1856,128,128))
for(const a of [{x:748,s:818},{x:1815,s:1369},{x:2062,s:1252}]){
 assert(localWalls(a.x,a.s).some(b=>b.wildland))
 const safe=safeSpot(a,.72,24)
 assert(safe&&pointOpen(safe.x,safe.s,.72))
}
assert(land.plants.every(t=>!land.wet(t.x,t.s)))
for(const w of land.waters)for(const child of w.mesh.children)
 assert(child.geometry.attributes.position.array.every(Number.isFinite))
// Swept horse clearance and grade, sampled along the curve in both worlds.
assert.equal(land.passes.length,4)
assert.deepEqual(land.passes.map(a=>a.rise).join(","),"11,12,13.5,14.5")
// The old eastern crest above Martvili measured 215.49 m with a 17 m valley floor.
assert(Math.abs(altitude(371,578)-116.35)<.1)
for(const a of land.passes){
 let max=0
 assert.equal(waypointName(a.pin),a.pin.en)
 for(let x=a.x0;x<=a.x1;x+=.5){
  const s=land.lane(a,x)
  max=Math.max(max,2*Math.abs(floorLevel(x+.5,land.lane(a,x+.5))-floorLevel(x,s)))
  assert(pointOpen(x,s,1.3,5)&&!land.wet(x,s))
 }
 for(const sign of [-1,1])for(const mounted of [false,true]){
  const start=sign===1?a.x0:a.x1
  const who={x:start,s:land.lane(a,start),mounted}
  for(let x=start;x>=a.x0&&x<=a.x1;x+=.35*sign){
   const s=land.lane(a,x)
   who.angle=Math.atan2(who.x-x,s-who.s)
   move(who,x-who.x,s-who.s)
   assert(Math.hypot(who.x-x,who.s-s)<.04)
  }
 }
 assert(max<.4)
 const path=pathRoute({x:a.x0,s:a.start},a.pin)
 assert(path.length>8&&distance(path.at(-1),a.pin)<.1)
 console.info(a.pin.en,'clear, maximum grade',max)
}
for(const a of land.west.concat(land.east)){
 for(let t=a.lo;t<=a.hi;t++){
  const q=land.riverXAt(a,t),x=a.across?t:q,s=a.across?q:t
  if(s< -28||s>2108||x>2201||x>1582&&s<1060||land.deck(x,s)!=null||s>944&&s<948&&x>680&&x<715)continue
  assert(land.wet(x,s),'dry channel '+x+', '+s)
 }
}
snowVillage.build()
villageCats.build()
const cats=villageCats.all
assert.equal(cats.length,80)
for(let i=0;i<8;i++){
 const group=cats.filter(a=>a.id===i)
 assert.equal(group.length,10)
 if(i<2)for(const n of [6,7])assert.equal(group.filter(a=>a.region===n).length,5)
 if(i===3||i===7)assert(group.every(a=>a.region===(i===3?5:1)))
 for(const far of [false,true]){
  const model=villageCats.model(i,far)
  villageCats.pose(group[0],model)
  model.root.traverse(part=>{
   assert(part.matrixWorld.elements.every(Number.isFinite))
   if(part.isMesh)assert(part.geometry.attributes.position.array.every(Number.isFinite))
  })
 }
}
for(const a of cats){
 const observer={x:a.x,s:a.s}
 for(let j=0;j<400||(j<790&&!a.step);j++){
  villageCats.tick(.05,observer)
  if(j%6)continue
  assert.equal(sector(a.x,a.s),a.region)
  if(!a.treeState)assert(pointOpen(a.x,a.s,.34,3)&&!land.wet(a.x,a.s)&&!polarPool(a.x,a.s))
  assert(Math.hypot(a.x-a.homeX,a.s-a.homeS)<=catTuning.roamRadius+.001)
 }
 assert(a.step>0,JSON.stringify([a.id,a.x,a.s,a.treeState,a.timer]))
}
console.info('All 80 cats moved on dry terrain, eight designs, ten per design')
console.info('River beds, fords, bridge, waypoints and seam checks passed')
`,ctx)
