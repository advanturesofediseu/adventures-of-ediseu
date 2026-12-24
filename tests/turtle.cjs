const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','realm','life','hunt','winter','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;createScenery();addRegions()
const step=n=>{for(let t=0;t<n;t++)update(1/60,false)}
const base={region:2,camp:3,x:shoreX(325)+1,s:325,hp:100,mounted:false,heading:-pi/2,potions:4,found:[]}
function load(q={}){keys={};start({...base,...q})}
;(async()=>{
 castModels.saba=await readCast('saba',bytes('Saba-Archer(1)'),async()=>({}))
 W=960;H=540;F=556
 for(const [n,o] of scenery.entries()){o.y=altitude(o.x,o.s);o.rot=n*2.399;o.v=n%3}
 // Exercise the complete camera, crew, draw queue and HUD path without a browser.
 const canvas=new Proxy({width:330,height:330},{get:(o,k)=>o[k]||(()=>{})})
 const getEl=document.getElementById
 document.getElementById=id=>{let o=getEl(id);o.getContext=()=>canvas;return o}
 ctx=canvas;depth=new Float32Array(W*H)
 weather=()=>{}
 let drawn=0
 gpu={begin(){},queue(o){
  assert(o.matrixWorld.elements.every(Number.isFinite))
  drawn++
 },flush(){}}
 load()
 assert(meteorWait>=600&&meteorWait<=900)
 meteorTick(meteorWait-.5);assert(!shower)
 checkpoint();start(save);assert(Math.abs(meteorWait-.5)<1e-6)
 meteorTick(.51);assert(shower);cam={hz:170}
 meteorTick(.53)
 const first=meteors(0)[0]
 assert(first&&first.head[1]>first.tail[1]&&first.light>0)
 assert(meteors(.1)[0].head[0]<first.head[0])
 const times=new Set()
 for(let n=0;n<30;n++){
  times.add(meteorWait);assert(meteorWait>=600&&meteorWait<=900)
  meteorTick(9);assert.equal(shower,null)
  meteorTick(meteorWait+.01);assert(shower)
 }
 assert(times.size>1)
 console.info('Timed meteor showers, world projection and save persistence passed')
 for(const level of [3,4]){
  load({camp:level-1})
  action('KeyE');step(60);assert.equal(offshore.boat,fleet[0])
  keys={KeyW:true,ShiftLeft:true};step(540);const top=offshore.boat.speed;keys={}
  action('Space');step(48);assert(nearSkiff(player,true))
  heading=-pi/2;keys={KeyW:true};step(242);keys={}
  assert(!nearSkiff(player,true))
  action('KeyE');assert(offshore.motion.b.turtle)
  const b=offshore.motion.b
  action('KeyE');assert.equal(offshore.motion.b,b)
  let bottom,high
  for(let j=0;j<16;j++){
   step(9);update(1/60,true)
   if(j===0)bottom=b.rig.g.position.y
   if(j===9)high=b.rig.g.position.y
  }
  assert(high-bottom>1.8)
  assert.equal(offshore.boat,b);assert.equal(!!offshore.crew,level===4)
  assert.equal(b.rig.flippers.length,4)
  assert.equal(b.rig.reins.length,2)
  if(level===4){
   const span=coastalModels.root.position.distanceTo(offshore.sabaBase.position)
   assert(span>1&&span<1.35)
   assert(kinDirection(coastalModels.root).dot(kinDirection(offshore.sabaBase))>.99)
   assert.equal(distance(player,saba),0)
  }
  function kinDirection(root){return new T.Vector3(0,0,1).transformDirection(root.matrixWorld)}
  keys={KeyW:true};step(540)
  console.info('Level',level,'fast rowing',top,'turtle',b.speed)
  assert(Math.abs(b.speed-top*2)<.001)
  const tips=[]
  for(let j=0;j<24;j++){
   step(3);update(1/60,true)
   const f=b.rig.flippers[0].mesh
   tips.push(new T.Vector3().fromBufferAttribute(f.geometry.attributes.position,323).applyMatrix4(f.matrixWorld).y)
  }
  assert(Math.min(...tips)<seaY-.3&&Math.max(...tips)>seaY+.4)
  keys={KeyD:true};step(50);keys={}
  assert(b.yaw>-.89);checkpoint()
  start(JSON.parse(JSON.stringify(save)))
  assert(offshore.boat.turtle&&distance(b,player)<.001&&Math.abs(offshore.boat.yaw-b.yaw)<1e-6)
  assert.equal(!!offshore.crew,level===4)
  action('KeyE');step(44);update(1/60,true)
  assert(offshore.diving&&!offshore.boat&&swimSpace(player))
  assert.equal(!!offshore.buddy,level===4)
  step(113);assert(!offshore.diving)
  action('KeyE');step(155);assert(offshore.boat.turtle)
  action('Space');step(46);assert(!offshore.boat)
 }
 load({x:shoreX(309)+.5,s:309});openSea()
 Object.assign(player,{x:shoreX(309)-16,s:309});heading=pi/2
 action('KeyE');step(155);assert(offshore.boat.turtle)
 keys={KeyW:true};step(176);keys={}
 assert(landingAt(offshore.boat));action('KeyE');step(54)
 assert(!offshore&&dryDistance(player.x,player.s)>0)
 assert(drawn>0)
 console.info('Seating, strokes, steering, dive, resurfacing and shore exit passed')
})()
`,ctx)
