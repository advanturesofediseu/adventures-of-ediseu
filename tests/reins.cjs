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
vm.runInNewContext(setup+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions();snowVillage.build()
const base={region:2,camp:0,x:620,s:298,hp:100,potions:3,found:[],mounted:false}
const heard=[]
localSound=(a,name)=>heard.push(name)
opts.sound=opts.music=false
const ticks=n=>{for(let i=0;i<n;i++)update(1/240,false)}
function reset(data={}){
 keys={};stickX=stickY=0;start({...base,...data});autosave=999;heard.length=0
}
for(const [dx,dz] of [[1.14,0],[-1.14,0],[0,3],[0,-3],[2,1],[-3,1]]){
 reset()
 Object.assign(horseState,{x:base.x+dx,s:base.s+dz,angle:0})
 action('KeyE')
 assert.equal(rideTransition?.type,dz?'walk':'on')
 let steps=0
 while(rideTransition&&steps++<950){
  ticks(1)
  assert.equal(horseState.x,base.x+dx);assert.equal(horseState.s,base.s+dz)
  assert.equal(horseState.angle,0);assert(!player.whistle)
 }
 assert(player.mounted);assert(heard.includes('saddle'))
 action('KeyE');ticks(320);assert(!player.mounted)
 action('KeyE');assert.equal(rideTransition.type,'on')
 ticks(320);assert(player.mounted)
 assert(!heard.some(n=>n==='whistle'||n==='neigh'))
}
// An occupied stirrup must never pull the player through the horse.
reset()
Object.assign(horseState,{x:base.x+2.8,s:base.s,angle:0})
folk.push({x:base.x+1.66,s:base.s})
action('KeyE')
assert(!rideTransition&&!player.whistle&&!heard.includes('whistle'))
folk.pop()
action('KeyE');assert.equal(rideTransition.type,'walk')
keys={KeyW:true};ticks(750);assert(player.mounted)
reset({camp:3})
action('KeyE');ticks(1650)
assert(player.mounted&&saba.mounted)
action('KeyE');ticks(380);assert(!player.mounted&&!saba.mounted)
action('KeyE');ticks(780);assert(player.mounted&&saba.mounted)
assert(!heard.some(n=>n==='whistle'||n==='neigh'))
reset()
horseState.s-=9
action('KeyE');assert(player.whistle>0)
ticks(1600);assert(player.mounted)
assert.equal(heard.filter(n=>n==='whistle').length,1)
console.info('Direct, front, rear, both flanks, remount, partner and remote calls OK')
const sim=update
update=(dt,draw,elapsed,frameDt)=>sim(dt,false,elapsed,frameDt)
function stop(hz,buttons,stick=0){
 reset({mounted:true})
 now=0;last=1000;simulationDebt=0;fpsTime=fpsCount=0
 keys={KeyW:true,ShiftLeft:true}
 for(let i=1;i<=2*hz;i++)animate(1000+i*1000/hz)
 const startS=player.s,pace=player.speed,dir=player.angle
 assert(pace>12)
 let before=pace,halt=0
 keys=buttons;stickY=stick
 for(let i=1;i<=2*hz;i++){
  animate(3000+i*1000/hz)
  assert(player.speed<=before+1e-6)
  before=player.speed;assert.equal(player.angle,dir)
  if(!halt&&!before)halt=i/hz
 }
 assert(halt)
 return {pace,metres:player.s-startS,halt}
}
const coast=stop(60,{}),hard=stop(60,{KeyS:true,ShiftLeft:true}),partial=stop(60,{},-.54)
assert(hard.metres<partial.metres&&partial.metres<coast.metres)
assert(hard.halt>.35&&hard.halt<.65&&coast.halt>.8&&coast.halt<1.15)
for(const hz of frames){
 assert.equal(stop(hz,{ArrowDown:true}).metres,hard.metres)
 assert.equal(stop(hz,{}).metres,coast.metres)
}
assert.equal(stop(60,{},-1).metres,hard.metres)
stickY=0;keys={KeyW:true};ticks(300);assert(player.speed>5)
action('Space');assert(player.flight);ticks(310);assert(!player.flight)
console.info({coast,partial,hard,frames})
function amplitude(speed,mounted=true,flight=null){
 let peak=0
 for(let i=0;i<120;i++){
  const a={mounted,speed,flight,ridePhase:i*pi/60}
  const v=ridingCamera(a)
  peak=Math.max(peak,Math.abs(v.rise),Math.abs(v.sway),Math.abs(v.pitch))
 }
 return peak
}
assert.equal(amplitude(0),0);assert.equal(amplitude(6,false),0);assert.equal(amplitude(13,true,{}),0)
const peaks=[2.3,6.3,13.8].map(v=>amplitude(v))
assert(0<peaks[0]&&peaks[0]<peaks[1]&&peaks[1]<peaks[2]&&peaks[2]<.13)
console.info('Camera walk/trot/gallop peak metres',peaks)
`,ctx)
