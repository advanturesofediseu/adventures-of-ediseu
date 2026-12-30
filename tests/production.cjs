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
const files=['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle','igloos','household','headwaters','treasure','steppe','river']
// Drive the shipped scheduler with real movement, collision and timers.
// Rendering is tested separately, so no display, audio or external request is needed.
const campaign=read('campaign')
const schedule=campaign.slice(campaign.indexOf('let fpsTime='),campaign.indexOf('let inspectLast='))
const setup=files.map(read).join('\n')+'\n'+campaign.split("$('leaveBoat').onclick")[0]+'\n'+schedule
ctx.requestAnimationFrame=()=>{}
ctx.frames=[60,75,90,120,144,165,200,240]
const buildings=vm.runInNewContext(setup+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions();snowVillage.build()
const base={region:2,camp:0,x:90,s:298,hp:47,potions:3,found:[],mounted:false}
const realUpdate=update
let totalTicks=0,paints=0
opts.sound=opts.music=false
update=(dt,paint,elapsed,frameDt)=>{
 assert.equal(dt,elapsed);assert.equal(dt,1/240);totalTicks++
 if(paint)paints++
 realUpdate(dt,false,elapsed,frameDt)
}
let reference
for(const hz of frames){
 now=0;last=1000;start({...base,found:[]});keys={KeyW:true};heading=0
 crows[0].clock=0;crows[0].mode="perch";crows[0].wait=crows[0].nextCall=100;
 last=1000;simulationDebt=0;fpsTime=fpsCount=0;totalTicks=paints=0;toastTime=5;autosave=999
 for(let j=1;j<=2*hz;j++)animate(1000+j*1000/hz)
 assert.equal(totalTicks,480);assert.equal(paints,hz*2)
 assert.equal(mode,'play');assert(player.s>301)
 assert(Math.abs(now-2)<1e-8&&Math.abs(toastTime-3)<1e-8)
 assert(Math.abs(crows[0].clock-2)<1e-8)
 const result=[crows[0].clock,player.x,player.s,player.stamina,player.hp,player.phase,toastTime]
 if(reference)assert.deepEqual(result,reference);else reference=result
}
console.info('Movement, health, stamina, gait and timer agree at',frames,reference)
for(let i=0;i<60;i++)sparksAt(player)
assert.equal(burst.length,224);assert.equal(new Set(burst).size,224)
const initial=new Set(burst)
advanceSparks(.25);sparksAt(player)
assert.equal(new Set(burst).size,burst.length)
assert(burst.every(o=>initial.has(o)))
advanceSparks(.5);assert.equal(burst.length,0)
const pool=treasure.all.slice(),old=treasure.snapshot()
Object.assign(player,old[0],{speed:0})
assert(treasure.open(player))
assert.equal(treasure.all[0],pool[0])
assert(distance(old[0],pool[0])>34)
assert.equal(treasure.all.length,15)
const testObs=[]
for(let frame=0;frame<350;frame++){
 const x=89+frame*.125,s=298+frame*.124,r=5.5+2*Math.cos(frame/22)
 const padded=cameraCandidates(x,s,r)
 const exact=obstaclesNear(x,s,r,testObs)
 for(const o of exact)assert(padded.includes(o),'camera cache lost a nearby obstacle')
}
let structuresChecked=0
for(const house of structures){
 for(const child of house.g.children){
  if(!child.userData.staticArchitecture)continue
  assert(child.matrixWorld.equals(new T.Matrix4()))
  assert(!child.geometry.userData.skeleton)
  structuresChecked++
 }
}
assert(structuresChecked>0)
for(const s of [72,103,294,310,603,985,1440]){
 for(const x of [-104,0,90,120]){
  for(const r of [1,2,5,9,12,13]){
   const result=obstaclesNear(x,s,r,testObs)
   const exact=barriers.filter(b=>Math.abs(b.x-x)<r+b.w/2&&Math.abs(b.s-s)<r+b.d/2)
   assert.deepEqual(result.slice(result.length-exact.length),exact)
  }
 }
}
console.info('Camera bins, spark and chest reuse, world-space meshes:',structuresChecked)
structures.flatMap(h=>h.g.children.filter(o=>o.userData.staticArchitecture))
`,ctx)

// Stress the actual submission paths over every full-detail static house
// at once. The fake GL sink counts calls and indices, never estimates FPS.
// Disable the per-object cull only in this synthetic all-world upload.
for(const child of buildings)child.userData.cullRigid=false
const expected=buildings.reduce((n,o)=>n+o.geometry.index.count,0)
for(const extension of [false,true]){
 let indices=0,calls=0,uploaded=0
 const multi={
  multiDrawElementsWEBGL(mode,counts,first,type,offsets,start,n){
   calls++
   for(let i=0;i<n;i++)indices+=counts[first+i]
  }
 }
 const gl=new Proxy({
  getExtension:n=>extension&&n==='WEBGL_multi_draw'?multi:null,
  bufferSubData(){uploaded++},
  drawElements(mode,n){indices+=n;calls++},
  drawElementsInstanced(mode,n,type,start,count){indices+=n*count;calls++}
 },{get:(o,k)=>o[k]??(k===k.toUpperCase()?k:()=>true)})
 const scene={
  console,document:{createElement:()=>({getContext:()=>gl,addEventListener(){}})},
  screenCanvas:{before(){},style:{}},ctx:{clearRect(){}},rootHeights:null,
  W:240,H:120,F:120,viewS:0,viewX:0,U:1,V:0,cam:{y:1,hz:60,fog:0},
  darkness:0,mireMix:0,now:0,stageFade:0,auroraStrength:()=>0,projectSkyBody:()=>null,
  meteors:()=>[],mode:'test',textures:new Proxy({},{get:()=>new Uint32Array(1)})
 }
 const renderer=vm.runInNewContext(read('gpu')+';initGPU();gpu',scene)
 for(let pass=0;pass<2;pass++){
  calls=indices=uploaded=0
  renderer.begin(0)
  for(const mesh of buildings)renderer.queue(mesh,false,0)
  renderer.flush()
  assert.equal(indices,expected)
  if(extension)assert(calls<buildings.length)
  if(pass)assert.equal(uploaded,0)
 }
 console.info({extension,meshes:buildings.length,calls,indices,uploaded})
}
