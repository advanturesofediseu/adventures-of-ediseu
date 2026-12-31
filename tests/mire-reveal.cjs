const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
// Use the real cast importer and both files with the campaign simulation.
const files=['world','raster','lines','figures','village','regions','tkashmafa','MireQueen','realm','life','hunt','winter','navigation','cast'];
const setup=files.map(read).join('\n')+'\n'+read('campaign').split("$('leaveBoat').onclick")[0];
async function check(lite){
 const elements=new Map(),requests=[];
 function make(){return {hidden:false,getContext(){},classList:{add(){},toggle(){}},style:{setProperty(){}},querySelector(id){return this[id]??=make()}}}
 const env={...ctx,document:{body:make(),getElementById(id){if(!elements.has(id))elements.set(id,make());return elements.get(id)}},
  lite,requests,location:{search:lite?'?tkashmafa':''},
  createImageBitmap:async b=>{assert(b.size>800);return {width:4,height:4,close(){}}},
  fetch:async file=>{requests.push(file);return {ok:true,arrayBuffer:async()=>ctx.bytes(file.slice(0,-4))}}};
 await vm.runInNewContext(setup+`
;(async()=>{
 world=new T.Scene();ready=true;createScenery();addRegions()
 const before=memoSize()
 const base={region:2,gonio:1,camp:0,x:-207,s:344,hp:100,mounted:false,heading:0,potions:3,found:[]}
 let frames=0,painted=0,faces=0,seen=new Set()
 W=1280;H=720;F=660
 const overlay=new Proxy({createRadialGradient(){return overlay}},{get:(o,k)=>o[k]||(()=>overlay)})
 ctx=overlay
 canvas=(w,h)=>({canvas:{},createImageData(){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(){}})
 sample=()=>({w:4,h:4,data:new Uint32Array(16)})
 frameWorld=(x,s,bearing,dist,side,height,hz)=>{
  assert([x,s,bearing,dist,side,height,hz,F].every(Number.isFinite));assert(dist>1)
  V=sin(bearing);U=cos(bearing);viewX=x-dist*V;viewS=s-dist*U;cam={hz:H*hz,y:floorLevel(x,s)+height}
 }
 characterPass=(group,dt)=>{for(const a of group)animateFigure(a,dt);frames++}
 paintWorld=()=>painted++
 drawGeometry=o=>{
  const g=o.geometry,b=g.userData.skeleton
  if(!g.attributes.dye)return
  assert(o.matrixWorld.elements.every(Number.isFinite))
  assert(b.palette.length>0&&b.palette.length<=26*16&&b.palette.every(Number.isFinite))
  if(!seen.has(o)){
   seen.add(o);faces+=g.index.count/3
   assert(Math.max(...new Set(b.j))<b.palette.length/16)
   assert(g.attributes.dye.array.every(v=>v>=-1&&v<=0))
   if(!gpu)assert(g.attributes.position.array!==b.pos&&g.attributes.position.array.every(Number.isFinite))
  }
 }
 opts.adaptive=opts.sound=opts.music=false
 if(!lite)gpu={};opts.detail=2
 await mireQueen.warm();assert(mireQueen.ready)
 assert.equal(requests[0],lite?'Tkashmafa-Lite.glb':'Tkashmafa.glb')
 const enter=mounted=>{start({...base,mounted});player.s=498;update(1/240,false)}
 const step=n=>{for(let i=0;i<n&&mode==='play';i++)update(1/240,false)}
 enter(false);assert(encounter.mire&&mode==='story'&&player.spirit.immortal)
 const p=player,a=p.spirit,initialExposure=p.mireTime,hp=p.hp,saved=save
 document.hidden=true;encounterFrame(.23);assert.equal(encounter.time,0);document.hidden=false
 opts.ka=true;mireQueen.labels();assert.equal($('story').querySelector('p').textContent,'ტყაშმაფა')
 opts.ka=false;mireQueen.labels()
 let peak=0
 while(mode==='story'&&frames<90){
  encounterFrame(.1);peak=Math.max(peak,a.charge||0)
  assert.equal(F,660);assert.equal(a.elapsed,0);assert.equal(a.casts,0)
  assert.equal(p.hp,hp);assert.equal(p.mireTime,initialExposure);assert.equal(save,saved)
 }
 assert.equal(mode,'play');assert.equal(encounter,null);assert.equal(painted,1)
 assert(peak>.95&&p.mireSeen&&p.spirit===a&&a.bolts.length===0)
 assert.equal(faces,lite?30940:90512)
 assert.equal($('mireClock').textContent,'15')
 step(479);assert.equal(a.casts,0);const hand={...a.hand}
 step(1);assert.equal(a.casts,1);assert(distance(hand,a.bolts[0])<.05)
 assert(Math.abs(a.bolts[0].y-hand.y)<.05)
 step(230);assert.equal(p.hp,90)
 step(250);assert.equal(a.casts,2);assert.equal(a.bolts[0].from,1)
 p.s=344;step(1);assert(!p.spirit);checkpoint();assert(save.mireSeen)
 start(save);player.s=498;step(10);assert(player.spirit&&mode==='play')
 enter(true);assert(player.mounted&&encounter.mire)
 encounterFrame(.6);nextScene()
 assert(player.mounted&&mode==='play'&&!encounter&&player.mireSeen)
 assert.equal(player.spirit.elapsed,0);assert.equal(player.hp,100)
 step(480);assert.equal(player.spirit.casts,1)
 assert.equal(requests.length,1)
 if(lite)assert.equal(memoSize(),before)
 console.info(requests[0],faces,'triangles. Reveal, skip, re-entry, exposure, palm release and mounted play passed.')
})()`,{...env,memoSize:()=>memo.size})
}
check(true).then(()=>check(false)).catch(e=>{console.error(e);process.exitCode=1})
