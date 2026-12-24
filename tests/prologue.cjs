const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={scale3:1,gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
const elements=new Map()
function element(){
 const parts=new Map()
 return {style:{setProperty(k,v){this[k]=v}},dataset:{},classList:{toggle(){}},children:[],replaceChildren(){this.children=[]},append(el){this.children.push(el)},
   querySelector(key){if(!parts.has(key))parts.set(key,element());return parts.get(key)},
   setAttribute(){},showModal(){this.open=true},close(){this.open=false},getContext(){}}
}
Object.assign(ctx.document,{createElement:element,getElementById(id){
 if(!elements.has(id))elements.set(id,element())
 return elements.get(id)
}})
Object.assign(ctx,{clearTimeout(){},setTimeout(){}})
const files=['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle','igloos','household','headwaters','treasure','steppe','river']
// Exercise the in-game prologue with real terrain, movement and collisions.
// Rendering is tested separately, so no display, audio or external request is needed.
const campaign=read('campaign')
const setup=files.map(read).join('\n')+'\n'+campaign.split("$('leaveBoat').onclick")[0]+'\n'
vm.runInNewContext(setup+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions();snowVillage.build()
opts.sound=opts.music=false;world=new T.Scene()
W=960;H=720;F=741.6
const calls=[]
localSound=(a,name)=>calls.push(name)
paintWorld=()=>{}
frameWorld=(x,s,yaw,zoom,side,eye,hz)=>{
 U=cos(yaw);V=sin(yaw);viewX=x-zoom*V+side*U;viewS=s-zoom*U-side*V;
 const rise=Math.max(0,floorLevel(viewX,viewS)+.81-eye-floorLevel(x,s))
 cam={y:eye+floorLevel(x,s)+rise,hz:H*hz-rise*F/zoom}
 const feet=project(player),head=project(player,player.mounted?2.8:2.1)
 assert(feet.y/H<.875&&head.y/H>.125)
 assert(feet.x/W>.1&&feet.x/W<.9)
}
characterPass=(a,dt)=>{assert.equal(a[0],player)}
for(const fps of [4,60,240]){
 story(0);assert.equal(mode,'story');assert(!player.mounted)
 const prev=save
 assert(floorLevel(horseState.x,horseState.s)>floorLevel(0,0)+15)
 const initial=horseState.s
 for(let i=0;descent&&i<fps*22;i++){
  const dt=1/fps;descentFrame(dt)
  if(descent){
   assert.equal(save,prev);assert.equal(mode,'story')
   if(descent.time>5.8)assert(player.mounted)
   if(descent.time<4.4)assert.equal(horseState.s,initial)
   assert(clearPoint(horseState.x,horseState.s,.72,obstaclesNear(horseState.x,horseState.s,4)))
  }
 }
 assert.equal(mode,'play');assert.equal(save.x,0);assert.equal(save.s,0);assert(save.mounted);assert(!rideTransition)
 assert(!calls.includes('whistle'))
 ridingLesson(player);assert.match($('hint').textContent,/Steer/)
 now+=5.01;ridingLesson(player);assert.match($('hint').textContent,/Brake/)
 now+=5.01;ridingLesson(player);assert.match($('hint').textContent,/Dismount/)
 now+=5.01;ridingLesson(player);assert.equal(player.rideLesson,undefined)
 start(save);assert.equal(mode,'play');assert.equal(player.rideLesson,undefined)
}
for(const skip of [.3,4.9,10,19]){
 story(0)
 for(let i=0;i<skip*60;i++)descentFrame(1/60)
 nextScene()
 assert.equal(mode,'play');assert(!descent&&!rideTransition);assert.equal(player.mountBlend,undefined)
 assert.equal(player.s,0);assert.equal(player.x,0);assert(player.mounted)
 assert.equal(horseState.state,'ridden')
}
console.info('New game, skip, mount, handoff and Continue passed')
`,ctx)
