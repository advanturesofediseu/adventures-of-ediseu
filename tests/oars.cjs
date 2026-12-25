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
vm.runInNewContext(files.map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
snowVillage.build()
const base={region:2,camp:0,x:shoreX(325)+1,s:325,hp:100,mounted:false,heading:-pi/2,potions:4,found:[]}
const strokes=[]
// Track actual starts through the game's Web Audio path.
const noop=()=>{};noise=tone=noop
ac={state:'running',destination:{},createGain:()=>({gain:{},connect:noop,disconnect:noop}),
 createBufferSource:()=>({playbackRate:{},connect:noop,stop:noop,start(){
  assert(oarSamples.includes(this.buffer));assert(this.playbackRate.value>0)
  strokes.push({id:this.buffer,time:now})
  this.onended()
 }})}
for(const sample of oarSamples)effectCache.set(sample,sample)
begun=true;opts.sound=true
function exercise(hz,controls,crew=false,turtle=false){
 keys=controls
 const b={x:-465,s:353,yaw:-pi/2,turn:0,speed:0,stroke:0,pull:0,turtle}
 const v={boat:b,look:0,crew}
 strokes.length=0
 for(let i=0;i<hz*8;i++){
  now+=1/hz;rowSea(v,1/hz)
 }
 const count=strokes.length
 for(let i=1;i<count;i++){
  assert.notEqual(strokes[i].id,strokes[i-1].id)
  assert(strokes[i].time-strokes[i-1].time>.32)
 }
 keys={}
 for(let i=0;i<hz*2;i++){now+=1/hz;rowSea(v,1/hz)}
 assert.equal(strokes.length,count)
 return count
}
start({...base,camp:3})
const slow=exercise(60,{KeyW:true}),fast=exercise(60,{KeyW:true,ShiftLeft:true})
assert(slow>=6&&fast>slow)
assert.equal(exercise(240,{KeyW:true}),slow)
assert.equal(exercise(240,{KeyW:true,ShiftLeft:true}),fast)
assert(exercise(60,{KeyW:true,ShiftLeft:true},true)>=fast)
assert(exercise(60,{KeyS:true})>3)
assert.equal(exercise(60,{}),0)
assert.equal(exercise(60,{KeyW:true},false,true),0)
opts.sound=false;assert.equal(exercise(60,{KeyW:true}),0);opts.sound=true
console.info({slow,fast})
start(base);embark(0)
function run(n){for(let i=0;i<n;i++)update(1/60,false)}
run(120);assert.equal(strokes.length,0)
keys={KeyW:true};run(180);assert(strokes.length>=2)
const manual=strokes.length;keys={};run(90);assert.equal(strokes.length,manual)
landBoat(false)
start({...base,...riverTour.start,camp:5});action('KeyE');assert(voyage.tour&&voyage.crew)
strokes.length=0
// The wildlife bend adds a short slow pass before the five-second landing.
for(let i=0;i<4700&&voyage;i++)run(1)
assert.equal(riverTour.boat.state,'return')
const tourCount=strokes.length;assert(tourCount>35&&tourCount<50)
run(600);assert.equal(strokes.length,tourCount)
console.info('Manual canyon, tour, empty return, reverse, coasting, mute and turtle passed',manual,tourCount)
`,ctx)
