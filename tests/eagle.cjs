const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
let state=2356
const seeded=Object.create(Math)
seeded.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
const elements=new Map(),handlers={};const ctx={handlers,addEventListener:(k,f)=>handlers[k]=f,gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math:seeded,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(id){if(!elements.has(id))elements.set(id,{classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}});return elements.get(id)}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','campfire','eagle'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+read('campaign').slice(read('campaign').indexOf("for(const event of ['keydown'"),read('campaign').indexOf("document.addEventListener('pointerdown',listen)"))+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
const step=n=>{for(let t=0;t<n;t++)update(1/60,false)}
const base={region:2,camp:3,x:shoreX(325)+1,s:325,hp:100,mounted:false,heading:-pi/2,potions:4,found:[]}
function load(q={}){keys={};start({...base,...q})}
const open={x:850,s:500,camp:14,heading:0}
load(open)
const home={x:player.x,s:player.s}
assert(eagleGround(home.x,home.s));assert(!eagleGround(shoreX(300)-50,300))
action('KeyH')
assert.equal(player.eagle?.stage,'approach')
assert.equal(saba.eagle.stage,'approach')
assert.notEqual(saba.eagle,player.eagle)
const saved=JSON.stringify(save)
// Verify the feet stay attached through the fly-in and release.
const realDraw=drawTree
drawTree=()=>{}
const rig=human('ediseu')
rigs.set(player,rig)
function checkPose(){
 const e=player.eagle
 pose(rig,player,now);carriedPose(rig,e);
 rig.body.position.set(player.x,e.y,-player.s)
 rig.body.scale.set(1.042,standingScale,1.042);rig.body.rotation.y=pi+player.angle
 rig.body.updateMatrixWorld(true);drawEagle(player)
 for(const {leg,toes} of goldenEagle.feet){
  assert(leg.position.length()<.75,'foot detached from eagle')
  assert.equal(toes.length,4)
 }
 for(const {wrist} of goldenEagle.wings)assert(wrist.matrixWorld.elements.every(Number.isFinite))
}
for(let i=0;i<150;i++){step(1);checkPose()}
assert.equal(player.eagle.grip,1)
assert.equal(saba.eagle.grip,1)
assert(distance(saba,player)>7)
assert.equal(player.eagle.stage,'climb')
step(172)
assert.equal(player.eagle.stage,'soar')
{const saveMap=drawMap;drawMap=()=>{};hud(null);drawMap=saveMap}
assert(Math.abs(player.eagle.height-60)<.01)
action('Space');action('KeyE');action('KeyJ')
assert(!player.flight&&!player.mounted&&!player.attack&&!player.traverse)
assert.equal(saba.eagle.stage,'soar')
let gapMin=100,gapMax=0,moves=0,sideMin=99,sideMax=-99
for(let i=0;i<940;i++){
 const x=saba.x,s=saba.s
 step(1)
 moves+=Math.hypot(x-saba.x,s-saba.s)
 const gap=distance(saba,player)
 gapMin=Math.min(gapMin,gap);gapMax=Math.max(gapMax,gap)
 sideMin=Math.min(sideMin,saba.x-player.x);sideMax=Math.max(sideMax,saba.x-player.x)
 assert(saba.eagle.height<=60.0001)
}
console.info('Hover separation',gapMin,gapMax,'horizontal offset',sideMin,sideMax)
assert(gapMin>9&&gapMax<21&&moves>55&&sideMin< -7&&sideMax>7)
keys={KeyW:true};step(127)
assert(Math.abs(player.eagle.speed-3*13.8)<.02)
keys={KeyA:true,ShiftLeft:true};step(129)
assert(Math.abs(player.eagle.speed-6*13.8)<.02)
assert(distance(player,saba)<23)
assert(player.x<home.x-90&&player.s>home.s+70)
assert(player.eagle.height<=eagleCeiling+.001)
checkpoint();assert.equal(JSON.stringify(save),saved)
keys={}
const spot={x:player.x,s:player.s}
Object.assign(player,{x:shoreX(300)-50,s:300});action('KeyH');assert.equal(player.eagle.stage,'soar');assert.equal(saba.eagle.stage,'soar')
{const saveMap=drawMap;drawMap=()=>{};hud(null);drawMap=saveMap}
Object.assign(player,spot);action('KeyH');assert.equal(player.eagle.stage,'land')
for(let i=0;i<290;i++){step(1);if(player.eagle){checkPose();assert.equal(saba.eagle.stage,player.eagle.stage)}}
drawTree=realDraw
assert(!player.eagle&&!saba.eagle);assert(distance(player,spot)<.01)
assert(eagleGround(saba.x,saba.s)&&distance(saba,player)>2&&distance(saba,player)<13)
assert.equal(ediseuHeight(player),floorLevel(player.x,player.s))
console.info('Eagle approach, shoulder grip, height cap, steering, sprint, save, dry landing passed')
load(open);action('Space');step(28)
assert(player.traverse.arc>1&&!player.dodge);assert.equal(distance(player,home),0)
step(44);assert(!player.traverse)
keys={KeyW:true};step(22);const startS=player.s
action('Space');step(26);assert(player.traverse.arc>.9)
step(26);assert(!player.traverse&&player.s-startS<2&&player.s-startS>1.5)
console.info('Standing and walking jump passed')
load({...open,mounted:true});keys={KeyW:true,ShiftRight:true};step(65)
assert(player.speed>10)
action('KeyE');assert(player.launch&&player.mounted)
const lastSave=JSON.stringify(save)
step(44);assert(player.mounted&&player.launch.riding===1)
step(36);assert(!player.mounted&&player.launch.y>floorLevel(player.x,player.s)+3.5)
assert(horseState.speed>1);checkpoint();assert.equal(JSON.stringify(save),lastSave)
action('KeyE');action('KeyH');action('Space');assert(!player.eagle&&!player.traverse)
keys={};step(72);assert(!player.launch&&!player.mounted&&horseState.speed===0)
assert(distance(horseState,player)>2.5)
console.info('Galloping vault, moving mount, grounded recovery and save passed')
load({...open,mounted:true});action('KeyE');assert(!player.launch&&rideTransition)
step(80);assert(!rideTransition&&!player.mounted)
console.info('Ordinary dismount passed')
load(open);action('KeyL');const waiting={x:saba.x,s:saba.s}
action('KeyH');keys={KeyW:true};step(389);assert(!saba.eagle&&saba.wait)
keys={};action('KeyH');step(293);assert(!player.eagle&&distance(saba,waiting)<.001)
load({...open,camp:1});assert(!saba);action('KeyH');step(345)
assert.equal(player.eagle.stage,'soar');action('KeyH');step(290);assert(!saba&&!player.eagle)
console.info('Wait order and solo flight before level four passed')
load(open);action('KeyH');step(350)
let far=0,near=100
for(const code of ['KeyD','KeyA','KeyS','KeyD','KeyW','KeyS','KeyW']){
 keys={[code]:true,ShiftRight:true}
 for(let i=0;i<145;i++){
  step(1);const gap=distance(saba,player)
  far=Math.max(far,gap);near=Math.min(near,gap)
  assert(player.eagle.height<=60.0001&&saba.eagle.height<=60.0001)
 }
}
console.info('Boost reversal separation',near,far);assert(near>9&&far<26)
keys={};step(100);assert(distance(saba,player)<17)
action('KeyH');step(288);assert(!saba.eagle&&!player.eagle)
load({...open,x:worldEdge.maxX-80,s:worldEdge.maxS-80})
action('KeyH');step(350)
keys={KeyD:true,KeyW:true,ShiftLeft:true}
for(let i=0;i<840;i++){
 step(1)
 assert(saba.x<=worldEdge.maxX-1&&saba.s<=worldEdge.maxS-1)
 assert(distance(saba,player)<27)
}
keys={};step(110);assert(distance(saba,player)>9)
action('KeyH');step(291);assert(!saba.eagle&&!player.eagle)
console.info('World edge flight and paired landing passed')
`,ctx)
