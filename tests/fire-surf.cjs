const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=n=>fs.readFileSync(require('node:path').join(__dirname,'../dist/'+n+'.js'),'utf8')
const region=read('regions'),life=read('life'),realm=read('realm')
const env={ambientKind:'',worldAmbience:null,opts:{sound:true},begun:true,player:{s:150},
 voyage:null,winterMix:()=>0,inRoyalHall:()=>false,shadeForest:()=>0,soundMix(){},
 Audio:class{paused=true;play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}},
 clamp:(x,a,b)=>Math.min(b,Math.max(a,x)),sin:Math.sin,cos:Math.cos}
const {shoreX,islands,reef,updateAmbient}=vm.runInNewContext(region.split('// Sector 5.')[0]+
 region.match(/function seaSmooth.*$/m)[0]+'\n'+life.slice(life.indexOf('function stopAmbient('),life.indexOf('function resetLife('))+
 ';({shoreX,islands,reef,updateAmbient})',env)
function surf(x,s=150){
 Object.assign(env.player,{x,s});updateAmbient()
 return env.ambientKind==='surf'?env.worldAmbience.volume:0
}
const x=shoreX(150)
assert.equal(surf(x-10),.32)
const loop=env.worldAmbience
assert.equal(surf(x),.32)
assert.equal(surf(x+10.5),.16)
assert.equal(env.worldAmbience,loop)
assert.equal(surf(x+21),0)
assert(loop.paused)
assert.equal(surf(x+35),0)
for(const a of islands){
 assert.equal(surf(a.x,a.s),0)
 const beach=a.x+reef(a,a.x,a.s)
 assert.equal(surf(beach+1,a.s),.32)
 assert(Math.abs(surf(beach-10.5,a.s)-.16)<1e-8)
 assert.equal(surf(beach-22,a.s),0)
}
console.info('Passed 21m mainland and island surf fade, loop continuity and cutoff')
const W=12,H=10,depth=new Float32Array(W*H),seen=new Set()
let clipped=false,drawn=false
const ctx={save(){},restore(){},beginPath(){seen.clear()},clip(){clipped=true},
 rect(x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)seen.add(j*W+i)}}
const layer=vm.runInNewContext(realm.slice(realm.indexOf('function fireLayer('),realm.indexOf('function fireGlow('))+';fireLayer',{ctx,W,H,depth})
for(const d of [6,3]){
 for(const block of ['none','center','edge','all']){
  clipped=drawn=false
  for(let i=0;i<W*H;i++)depth[i]=block==='all'||block==='center'&&Math.abs(i%W-6)<3||block==='edge'&&i%W<3?.25:0
  layer({x:6,y:5,d},20,()=>{drawn=true})
  for(let i=0;i<W*H;i++)assert.equal(drawn&&(!clipped||seen.has(i)),depth[i]<=1/d)
 }
}
console.info('Passed full, partial and clear fire occlusion in front of and behind actors')

env.riverX=()=>100
function water(x,s=370){
 Object.assign(env.player,{x,s});updateAmbient()
 return env.ambientKind==='stream'?env.worldAmbience.volume:0
}
assert.equal(water(110),.44)
const fallsLoop=env.worldAmbience
assert.equal(water(124),.22)
assert.equal(env.worldAmbience,fallsLoop)
assert.equal(water(138),0)
assert(fallsLoop.paused)
assert.equal(water(100,420),.12)
assert.equal(water(112,420),.06)
assert.equal(water(118,420),0)
Object.assign(env,{player:{x:0,s:0},heading:0,document:{hidden:false},now:0,ac:null})
const audio=vm.runInNewContext(life.slice(life.indexOf('const soundPool'),life.indexOf('function stopAmbient('))+
 ';({localSound,wildlifeSound,updateVoices,soundPool})',env)
const horse={x:13,s:0}
audio.localSound(horse,'hoof',.6,12)
assert(!audio.soundPool.hoof)
horse.x=6;audio.localSound(horse,'hoof',.6,12)
const hoof=audio.soundPool.hoof[0]
assert.equal(hoof.volume,.3)
horse.x=0;audio.updateVoices();assert.equal(hoof.volume,.6)
horse.x=18;audio.updateVoices();assert.equal(hoof.volume,0)
audio.wildlifeSound(horse,'bray',.5,30)
assert(!audio.soundPool.bray)
horse.x=7.5;audio.wildlifeSound(horse,'bray',.5,30)
assert.equal(audio.soundPool.bray[0].volume,.25)
env.player.eagle={height:55};audio.updateVoices()
assert.equal(audio.soundPool.bray[0].volume,0)
console.info('Passed stream, waterfall, moving horse, animal and altitude falloff')
