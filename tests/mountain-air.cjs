const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
let state=2356
const seeded=Object.create(Math)
seeded.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
const elements=new Map(),handlers={};const ctx={handlers,addEventListener:(k,f)=>handlers[k]=f,gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math:seeded,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{constructor(src){this.src=src}play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(id){if(!elements.has(id))elements.set(id,{classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}});return elements.get(id)}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','campfire'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+read('campaign').slice(read('campaign').indexOf("for(const event of ['keydown'"),read('campaign').indexOf("document.addEventListener('pointerdown',listen)"))+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
const step=n=>{for(let t=0;t<n;t++)update(1/60,false)}
const base={region:2,camp:3,x:shoreX(325)+1,s:325,hp:100,mounted:false,heading:-pi/2,potions:4,found:[]}
function load(q={}){keys={};start({...base,...q})}
const log=console.info
const hearth=structures.filter(o=>o.g.name==='Ksani courtyard home'||o.g.name==='McLaren’s Pub')
assert.equal(hearth.length,9)
for(const b of hearth)assert(Math.abs(b.x+104)>27||b.s+4.6<89||b.s-4.6>107,"House overlaps palace or curtain wall")
for(const b of hearth){
 const size=new T.Box3().setFromObject(b.g).getSize(new T.Vector3())
 assert(size.y>8&&size.z>9&&size.x>8)
 assert(barriers.some(w=>w.x===b.x&&w.s===b.s&&w.w>6.6&&w.d>8))
}
load({x:-119.3,s:86,camp:5,hp:76})
assert.equal(player.hp,76);assert.equal(camp,5)
assert(clearPoint(player.x,player.s,.43,obstaclesNear(player.x,player.s,2)))
assert(distance(player,{x:-119.3,s:86})<2)
log('Checked two-storey footprints, old save recovery and matching obstacles')
landscape3()
assert.equal(terrainOcclusion(2,3,1,4,0,1),0,'tilted plane')
assert.equal(terrainOcclusion(3,2,2,2,2,1),0,'hill crest')
const poolAO=terrainOcclusion(0,1,1,1,1,1)
assert.ok(poolAO>0&&poolAO<.23)
for(const core of [false,true]){
 const tile=terrainPatch(core?0:704,core?0:1536,16,16,4,core)
 const {occlusion,position}=tile.geometry.attributes
 assert.equal(position.count,occlusion.count)
 assert.ok(occlusion.array.every(v=>v>=0&&v<=.23))
}
let samples=0
for(const o of scenery)if(o.j<=2){
 assert(Math.abs(rootLevel(o.x,o.s)-o.y)<.000001)
 samples++
}
assert(samples>1500)
for(const [x,s] of [[-36.2,406.8],[-125,96.3],[35.37,747.48]]){
 const u=(x+448)*.75,v=(s+96)*.75
 const c=terrainChunks[Math.floor(v/12)*51+Math.floor(u/12)];if(c.load)c.load()
 for(const mesh of [c.mesh,c.low]){
  const {position,occlusion}=mesh.geometry.attributes
  assert.equal(position.count,occlusion.count)
  assert.ok(occlusion.array.every(v=>v>=0&&v<=.23))
 }
 const a=c.mesh.geometry.attributes.position,pt=(12-Math.floor(v%12))*13+Math.floor(u%12)
 const r=u%1,t=v%1
 const expected=(1-Math.max(r,t))*a.getY(pt)+Math.min(r,t)*a.getY(pt-12)+Math.max(0,t-r)*a.getY(pt-13)+Math.max(0,r-t)*a.getY(pt+1)
 assert(Math.abs(expected-rootLevel(x,s))<1e-6)
}
log('Tree bases matched terrain triangles',samples)
load({x:0,s:4,camp:14,heading:0})
let frames=0,maxTree=0,farTile=0,masked=0
gpu={queue(o){
 const e=o.matrixWorld.elements
 if(o.userData.planted)maxTree=Math.max(maxTree,Math.hypot(e[12]-viewX,-e[14]-viewS))
 if(o.userData.blend)masked++
 if(o.name==='Terrain')farTile=Math.max(farTile,-o.geometry.attributes.position.getZ(0)-viewS)
 frames++
}}
opts.adaptive=false;viewX=0;viewS=292;U=1;V=0;W=1024;H=600;F=600;darkness=0
drawVillage(4,0)
log('View test',frames,maxTree,farTile,masked)
assert(maxTree>180&&farTile>460&&masked)
const priorGpu=gpu
for(const [x,s] of [[-580,117],[-842,516],[-573,821]]){
 const yaw=Math.atan2(-104-x,96-s),models=new Set()
 let lookout=false,towers=0,wood=0,triangles=0
 viewX=x;viewS=s;V=sin(yaw);U=cos(yaw)
 gpu={queue(o){
  if(o.userData.ink.source!=='vista')return
  const e=o.matrixWorld.elements,g=o.geometry
  assert(e.every(Number.isFinite))
  models.add(g.id);triangles+=g.index.count/3
  if(g===vistaModels.get(12))lookout=true
  if(g===vistaModels.get(8))towers++
  if(o.name==='Forest skyline'&&e[12]>-335)wood++
 }}
 drawVistas(false,false,.5*W/F,205)
 assert(lookout&&towers===4&&wood>100)
 assert(models.size<=17&&triangles<55000)
 log('Island skyline',x,s,wood,'trees',models.size,'batches',triangles,'triangles')
}
gpu=priorGpu
viewX=0;viewS=292;U=1;V=0
let air=0
for(let i=0;i<80;i++){
 const a=legTarget(pi*i/40,1,1),b=legTarget(pi*i/40+pi,1,1)
 if(a[1]>.03&&b[1]>.03)air++
}
assert(air>6)
log('Run cycle with flight frames',air)
begun=true;opts.sound=opts.music=true
step(899);assert(!concert);step(1)
assert.equal(concert.state,'IDLE_CAMPFIRE')
assert.equal($('campLine').textContent,'A good rest never hurt nobody');assert(!$('campLine').hidden)
const companion=[saba.x,saba.s,saba.angle],stand=[player.x,player.s,heading]
step(112);assert(concert.started&&fluteTrack.loop&&fluteTrack.volume>0)
assert.equal(fluteTrack.src,'audio/guardian/edi-svaneti.mp3')
opts.music=false;campAudio(concert,concert.time);assert.equal(fluteTrack.volume,0)
opts.music=true;campAudio(concert,concert.time);assert(fluteTrack.volume>0)
assert.equal(concert.wood,1);assert.equal(concert.fire,0)
step(95);assert(concert.archer.fireTask.strike>.99)
step(75);assert(concert.fire===1&&concert.archer.dance>0)
step(151);assert(!concert.people.length&&concert.time<birdLanding)
step(1);assert.equal(concert.people.length,15)
const hero=human('ediseu')
pose(hero,player,now);hero.body.updateMatrixWorld(true)
assert(hero.pipe.g.visible&&hero.pipe.bird.visible)
assert(Math.abs(hero.pipe.bird.position.x+.666)<.001)
hero.body.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
step(265)
assert.equal(concert.gather,1)
assert.equal(new Set(concert.people.filter(a=>a.civilian).map(a=>a.portrait)).size,14)
assert(concert.people.some(a=>a.queen)&&!player.spirit)
assert(concert.horses.length===2&&concert.horses.every(h=>distance(h,concert)>campRadius))
assert(distance(player,concert)>campRadius+1)
for(const a of concert.people){
 assert(Math.abs(distance(a,concert)-campRadius)<.001)
 assert(a.revel.dance===1)
}
checkpoint();assert(!('song' in save))
advanceCampfire(7200);assert.equal(concert.time,campEnd)
let blocked=false
handlers.keydown({code:'KeyW',stopImmediatePropagation(){blocked=true}})
assert(blocked&&!keys.KeyW&&concert.state==='IDLE_REWIND')
step(90);assert(concert.gather>0&&concert.gather<1)
step(45);assert(!concert.people.length&&!concert.horses.length&&concert.fire===1)
step(113);assert(concert.fire===0&&concert.wood===1&&concert.started)
step(100);assert(concert.time>0&&!concert.started&&!keys.KeyW)
step(1);assert(!concert&&keys.KeyW)
assert.deepEqual([saba.x,saba.s,saba.angle],companion)
assert.deepEqual([player.x,player.s,heading],stand)
delete keys.KeyW
for(const [name,frames] of [['pointermove',18],['pointerdown',95],['keydown',200],['wheel',382],['mousemove',577],['click',664]]){
 idleSeconds=14.99;step(1);step(frames)
 const t=concert.time,fire=concert.fire
 handlers[name]();assert(concert&&concert.time===t&&concert.state==='IDLE_REWIND')
 action('KeyJ');assert(!player.attack)
 step(1);assert(Math.abs(concert.time-t+1/30)<1e-6&&concert.fire<=fire)
 step(Math.ceil(frames/2)+1);assert(!concert&&player.song==null&&saba.dance==null&&fluteTrack.currentTime===0)
}
action('KeyJ');assert(player.attack>0)
log('15s idle, fire, perch, 14 dancers, Queen, two horses, bounded rewind, control handoff and partial interrupts passed')
load({x:0,s:4,camp:2});idleSeconds=15;step(2);assert(!saba&&concert&&!concert.partner)
wakePlayer();step(1);for(let i=0;i<149;i++)update(.048,false,.1);assert(!concert);update(.048,false,.1);assert(concert)
screen('pause');assert(!concert)
load({x:0,s:4,camp:14,sabaWait:true});idleSeconds=15;step(2);assert(!concert.partner&&!saba.dance)
load({x:0,s:4,camp:14,mounted:true});idleSeconds=15;step(2);assert(!concert)
log('Solo and wait states, mounted exclusion and pause passed')
load({x:0,s:4,camp:14,heading:0})
assert($('campLine').hidden)
for (const [i,[name]] of ksaniCast.entries()) {
 const a=castCitizen(actor('test'),i)
 assert.equal(a.gender,['Tina','Mariam'].includes(name)?'female':'male')
 const r=villagerRig(a);assert.equal(!!r.body.getObjectByName('Pleated dress'),a.female)
}
for(const restSide of [1,-1,0]){
 const h=mount(true),a={x:0,s:4,angle:0,size:1,restSide}
 for(let j=0;j<=60;j++){
 a.sleep=1-Math.abs(30-j)/30
 horsePose(h,0,0,1,a);pastureRest(h,a,1);h.g.updateMatrixWorld(true)
 assert(h.g.matrixWorld.elements.every(Number.isFinite))
 if(j===30)assert(restSide?Math.abs(h.g.matrixWorld.elements[5])<.12:h.g.matrixWorld.elements[5]>.85)
 }
 assert(Math.abs(h.g.position.y-h.plane.y)<.001)
}
for(const id of [0,3,2,1]){
 strike();assert.equal(player.combo,id)
 player.attack=.245;player.stow=0;pose(hero,player,now);hero.body.updateMatrixWorld(true)
 if(id===3){const matrix=hero.arms[0].sword.matrixWorld; const dir=new T.Vector3(0,-1,0).transformDirection(matrix); assert(dir.z>.87)}
 player.attack=0;now+=.59
}
now+=2;keys.KeyW=true;strike();assert.equal(player.combo,3);keys={}
log('Roster, side and tucked sleep, four attacks and W thrust passed')
load({x:shoreX(320)+1,s:320,camp:14})
openSea();player.x=shoreX(320)-48;player.s=320;player.angle=-pi/2;player.speed=0
offshore.buddy=null;joinSwim(offshore,player,0)
let reach=0,close=12
for(let i=0;i<1600;i++){
 now+=1/60;followSwimmer(offshore,1/60)
 const gap=distance(player,saba)
 assert(swimSpace(saba))
 reach=Math.max(reach,gap);if(reach>2.45)close=Math.min(close,gap)
}
assert(reach>2.45&&close<1.95)
player.x-=10
for(let i=0;i<155;i++){now+=1/60;followSwimmer(offshore,1/60)}
assert(distance(player,saba)<3.2)
log('Open-water excursions, return and catch-up passed',reach,close)
`,ctx)
