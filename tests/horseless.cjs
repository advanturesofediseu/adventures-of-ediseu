// Exercise the actual multi-skin GLB, clock, renderer interfaces and game audio.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
process.chdir(path.resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const data=fs.readFileSync('Horseless-Knights.glb')
let downloads=0
const ctx={THREE:require(process.cwd()+'/three.js'),TextDecoder,Blob,assert,performance,console,
 document:{hidden:false},createImageBitmap:async()=>({width:16,height:16,close(){}}),
 fetch:async name=>{
  assert.equal(name,'Horseless-Knights.glb?v=aldren');downloads++
  return {ok:true,arrayBuffer:async()=>data.buffer.slice(data.byteOffset,data.byteOffset+data.length)}
 },downloadCount:()=>downloads}
for(let n=1;n<=4;n++)assert(fs.statSync('audio/fx/coconut-'+n+'.mp3').size>1000)
for(const name of ['knights-0','knights-aldren','knights-2'])assert(fs.statSync('audio/dialogue/en/'+name+'.mp3').size>1000)
const campaign=read('campaign')
const storyAPI=['gesture','filmActor','cinematicBars','silence','resume','nextScene'].map(name=>{
 const fragment=campaign.slice(campaign.indexOf('function '+name+'('))
 const end=fragment.split('\n')[0].endsWith('}')?fragment.indexOf('\n')-1:fragment.indexOf('\n}\n')+1
 return fragment.slice(0,end+1)
}).join('\n')
const setup=`
const OasisCraft={dye:()=>({})},ink=()=>({}),paint=()=>({})
const T=THREE,textures={},landmarks=[],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pi=Math.PI,sin=Math.sin,cos=Math.cos
const seaSmooth=v=>(v=clamp(v,0,1),v*v*(3-2*v)),sample=()=>({w:16,h:16,data:new Uint32Array(256)})
let mode='play',opts={sound:true,fxGain:1},begun=true,ac={},player={x:1882,s:514},stageFade=0,cam={y:54},
 gpu=true,viewX=1882,viewS=510,W=1200,F=750,concert=null,voyage=null,offshore=null,combat=false
const desertOccluders=new Float32Array(48),desertShadeAxes=new Float32Array(48)
function floorLevel(x,s){return s>=506?52:52-39*seaSmooth((506-s)/143)}
function locationOf(o,a){a.x=o.x-viewX;a.s=o.s-viewS;return a}
function joint(parent,name){const n=new T.Group();n.name=name;return n}
function shadow(){}
const heard=[],calls=[],warmed=[]
let clock=0
function localSound(at,name,vol,range){if(Math.hypot(at.x-player.x,at.s-player.s)<range)heard.push({at:at.name,name,clock})}
function warmEffect(key){warmed.push(key)}
function drawGeometry(o,actor){
 const m=o.geometry,skin=m.userData.skeleton;assert(skin.palette.length<=26*16)
 assert(skin.palette.every(Number.isFinite)&&o.matrixWorld.elements.every(Number.isFinite))
 assert(actor&&textures[o.userData.ink.source]||o.userData.ink.source==='solid')
 if(!gpu)assert(m.attributes.position.array.every(Number.isFinite))
 calls.push(o)
}
let now=0,last=0,sceneID=29,voice=null,encounter=null,film=null,descent=null,rideTransition=null
const touch=false,L=(en,ka)=>opts.ka?ka:en,said=[]
document.createElement=()=>({style:{},setAttribute(){},removeAttribute(){},replaceChildren(){},querySelector:()=>document.createElement()})
document.body={classList:{add(){}}}
const elements={},$=id=>elements[id]??=document.createElement()
function screen(m){mode=m}
function finishEncounter(){throw Error('fallthrough to a campaign encounter')}
function encounterFrame(){throw Error('unexpected story frame')}
function actor(name){return {name}}
function playLine(id,kind){assert.equal(kind,'travel');said.push(id);return voice={pause(){},ended:true}}
function frameWorld(x,s,yaw,zoom,side,height,horizon){
 assert([x,s,yaw,zoom,side,height,horizon].every(Number.isFinite))
 viewX=x-zoom*sin(yaw)+side*cos(yaw);viewS=s-zoom*cos(yaw)-side*sin(yaw)
}
function characterPass(cast){if(cast.length)assert(cast[0].beat&&cast[0].name==='ediseu')}
function paintWorld(){}
function tickEnvironment(){}function drawLife(){}function canopyShadows(){return 0}
`
const run=`
(async()=>{
 tickEnvironment(.05,{s:312,x:1824});assert.equal(downloadCount(),0)
 tickEnvironment(.05,{s:386,x:1840});const party=await horselessKnights.load()
 assert.equal(downloadCount(),1);assert.deepEqual(party.actors.map(a=>a.name).sort(),['Aldren','Bedevere','Lancelot','Patsy','Robin'])
 assert.equal(party.ride.getClip().duration,1);assert.equal(party.idle.getClip().duration,3)
 assert.equal(warmed.length,4)
 const gap=()=>{
  const hand=side=>party.patsy.bones.find(b=>b.node.name.endsWith('Hand.'+side)).node.matrixWorld.elements[12]
  return Math.abs(hand('L')-hand('R'))
 }
 for(const rate of [20,30,60,144]){
  player={x:1882,s:514};heard.length=0;clock=0
  let near=Infinity,far=0
  for(let i=1;i<=rate*4;i++){
   clock=i/rate
   tickEnvironment(1/rate,player)
   if(heard.at(-1)?.clock===clock){
    near=Math.min(near,gap())
    assert(gap()<.23,'each clop coincides with closed hands at '+rate+' FPS')
   }
   far=Math.max(far,gap())
  }
  assert(far-near>.14,'clapping hands move')
  assert.equal(heard.length,10)
  heard.forEach((e,i)=>{
   assert.equal(e.at,'Patsy');assert.equal(e.name,'coconut-'+(i%4+1))
   assert(Math.abs(e.clock-(.1+i*.5)/1.16)<=1/rate+1e-7)
  })
  assert.equal(canopyShadows(),5)
  for(const a of party.actors){assert(Math.abs(a.x-1882)<1.45);assert.equal(a.y,52);assert(a.s<529)}
  const t=party.ride.time;mode='pause';tickEnvironment(.05,player);assert.equal(party.ride.time,t)
  mode='play';opts.sound=false
  for(let i=0;i<rate;i++)tickEnvironment(1/rate,player)
  assert.equal(heard.length,10);opts.sound=true;opts.fxGain=0
  for(let i=0;i<rate;i++)tickEnvironment(1/rate,player)
  assert.equal(heard.length,10);opts.fxGain=1
  for(let i=0;i<rate;i++)tickEnvironment(1/rate,player)
  assert.equal(heard.length,13)
 }
 for(const hw of [true,false]){
  calls.length=0;gpu=hw;drawLife(.016)
  assert.equal(new Set(calls.map(m=>m.geometry.userData.skeleton.palette)).size,5)
  assert.equal(stageFade,0);assert.equal(cam.y,54)
 }
 // Remain on the bridge as the group goes by, then stay there long
 // enough to be certain the encounter cannot repeatedly retrigger.
 let closest=Infinity
 for(let i=0;i<2800;i++){
  tickEnvironment(.05,player)
  if(i<360)for(const a of party.actors){
   closest=Math.min(closest,Math.hypot(player.x-a.x,player.s-a.s))
   for(const b of party.actors)if(b!==a)assert(Math.hypot(b.x-a.x,b.s-a.s)>.65)
  }
 }
 assert(closest>.75&&closest<1.35,'give a stationary player room to pass')
 assert.equal(canopyShadows(),0);assert(party.patsy.s<420)
 player={x:1882,s:545};tickEnvironment(.05,player)
 assert(party.patsy.s<495)
 for(let i=0;i<1600;i++)tickEnvironment(.05,player)
 assert.equal(party.idle.weight,1)
 assert(party.patsy.s>561)
 player={x:1879,s:475};tickEnvironment(.016,player)
 const aldren=party.actors.find(a=>a.name==='Aldren')
 assert(aldren.s>492&&aldren.s<494)
 assert(party.actors.every(a=>Math.abs(a.y-floorLevel(a.x,a.s))<.04))
 player.s=308;tickEnvironment(1/60,player);calls.length=0;drawLife(.016);assert.equal(calls.length,0)
 assert.equal(canopyShadows(),0);assert.equal(downloadCount(),1)
 // The same nextScene used by touch, gamepad and keyboard must return to
 // gameplay without advancing a checkpoint, on either side of the bridge.
 const updateEncounter=encounterFrame,finishStory=finishEncounter;
 for(const [rate,ka,skip,approach,mounted] of [
   [60,false,0,514,false],[20,true,0,475,true],[5,false,0,545,false],
   [30,false,1.2,514,true],[30,true,9.8,514,false],[2,false,0,514,false]
 ]){
  opts.sound=rate!==20;opts.dub=ka?1:0;opts.ka=ka;opts.dialogueGain=1
  player={x:approach===475?1879:1881.8,s:approach,mounted,hp:100,angle:.35}
  const initial=JSON.stringify(player)
  gpu=true;F=750;W=ka?420:1100;said.length=0
  for(let i=0;i<1300&&mode==='play';i++)tickEnvironment(.05,player)
  assert.equal(mode,'story');assert.equal(encounter.hero.mounted,mounted)
  assert.equal(encounter.arms.length,6);assert.equal(encounter.time,0)
  document.hidden=true;encounterFrame(.5);assert.equal(encounter.time,0);document.hidden=false
  heard.length=0
  const captions=new Set()
  let total=0
  while(mode==='story'&&total++<rate*18){
   if(skip&&encounter.time>=skip){nextScene();break}
   calls.length=0
   const before=heard.length
   encounterFrame(1/rate)
   if(encounter&&encounter.words.textContent)captions.add(encounter.words.textContent)
   if(encounter?.line===1)assert.equal(encounter.speaker.textContent,ka?'სერ ალდრენი':'Sir Aldren')
   if(heard.length>before)assert(gap()<.21,'on-screen coconut contact at '+rate+' fps')
   assert.equal(F,750)
  }
  assert.equal(mode,'play');assert.equal(encounter,null)
  assert.equal(voice,null);assert.equal(sceneID,29)
  assert.equal(encounterFrame,updateEncounter);assert.equal(finishEncounter,finishStory)
  assert.equal(JSON.stringify(player),initial)
  if(!skip){
   assert(captions.has(ka?'თქვენ ვინ ხართ?':'Who are you people?'))
   assert(captions.has(ka?'სერ ალდრენი და მისი რაინდები. ცხენები უნდა დავასვენოთ.':'Sir Aldren and his knights. Our horses need a rest.'))
   assert(captions.has(ka?'რომელი ცხენები?':'What horses?'))
   assert(captions.has((ka?'თქა. ':'Clop. ').repeat(5).trim()))
   assert.equal(heard.length,opts.sound?5:0)
   assert.deepEqual(said,ka?[]:['knights-0','knights-aldren','knights-2'])
  }
  const before=aldren.s
  for(let i=0;i<320;i++)tickEnvironment(.05,player)
  assert.equal(mode,'play');assert(Math.abs(aldren.s-before)>8)
 }
 console.info('Exchange passed from road and both bridge approaches, mounted, on foot, skip, hidden, EN/KA and 2 to 60 FPS')
 console.info('Five rigs, road and bridge, lazy loading, walking, hand contacts, mute, pause, shadows and both drawing paths passed')
})()
`
vm.runInNewContext([setup,storyAPI,read('Highroad'),read('cast'),read('HorselessKnights'),run].join('\n;\n'),ctx).catch(e=>{console.error(e);process.exitCode=1})
