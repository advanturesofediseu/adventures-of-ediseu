const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
let state=2356
const seeded=Object.create(Math)
seeded.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
const elements=new Map();const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math:seeded,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(id){if(!elements.has(id))elements.set(id,{classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}});return elements.get(id)}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+read('campaign').slice(read('campaign').indexOf('function orbitPointer'),read('campaign').indexOf("addEventListener('pointermove'"))+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
const step=n=>{for(let t=0;t<n;t++)update(1/60,false)}
const base={region:2,camp:3,x:shoreX(325)+1,s:325,hp:100,mounted:false,heading:-pi/2,potions:4,found:[]}
function load(q={}){keys={};start({...base,...q})}
load({x:-103.8,s:49,camp:5,heading:0})
let initial=fieldHeight
orbitPointer({pointerType:'mouse',pointerId:7,movementX:50,movementY:15})
assert(heading>.25&&fieldHeight>initial)
const before=heading
orbitPointer({pointerType:'touch',pointerId:2,movementX:40})
assert.equal(heading,before)
mode='map'
orbitPointer({pointerType:'mouse',pointerId:7,movementX:50})
assert.equal(heading,before)
console.info('Mouse hover, touch separation and map pause passed')
const pen=new Proxy({},{get:()=>()=>{}})
for(const [id,width,height] of [['atlas',570,720],['radar',330,330]]){
 Object.assign($(id),{width,height,getContext:()=>pen,getBoundingClientRect:()=>({left:50,top:33,width:width/2,height:height/2})})
}
function pinAt(x,s,dx=0,dy=0){$('atlas').onclick({clientX:50+(285+(x+56)*.61+dx)/2,clientY:33+(360+(496-s)*.61+dy)/2})}
pinAt(0,0);assert(waypoint&&distance(waypoint,{x:0,s:0})<2)
pinAt(pubDoor.x,pubDoor.s,-115,-3)
assert(distance(waypoint,pubDoor)<.1)
assert.equal(waypointName(waypoint),'McLaren’s Pub')
assert.equal(storage.get('waypoint').s,71)
assert(navRoute.length>=3)
mode='play';heading=0;lastHud=now
let builds=0,blits=0
document.createElement=()=>({getContext(){builds++;return pen}})
$('radar').getContext=()=>new Proxy({},{get:(o,k)=>k==='drawImage'?()=>blits++:()=>{}})
for(let i=0;i<60;i++){heading=i*.01;drawMap(false)}
assert.equal(builds,1);assert.equal(blits,60)
heading=0;drawMap(false)
assert($('task').textContent.includes('Straight ahead'))
keys={KeyW:true}
for(let i=0;i<260&&distance(player,pubDoor)>1.4;i++){
 recalcRoute();let q=routePoint();heading=Math.atan2(q.x-player.x,q.s-player.s);step(6)
}
assert(atInn(player),'route ended at '+player.x+','+player.s)
keys={};setWaypoint(null);action('KeyE')
assert(player.tavern&&atExit(player.tavern))
assert.equal(buildInn().guests.length,2)
action('KeyE');assert(!player.tavern)
console.info('Custom map point, clickable pub, directions, gate to bar entrance, patrons and exit passed')
load({x:pathX(10),s:10,camp:4,heading:0})
W=750;H=432;F=445;U=1;V=0;viewX=player.x;viewS=player.s-4;gpu={queue(){}}
animateFigure(player,1/60);assert.equal(rigs.get(player).body.scale.y,1.095)
let origin={...saba};step(420)
assert(distance(saba,origin)>1,'idle exploration')
assert(distance(saba,player)<7)
Object.assign(saba,{x:player.x,s:player.s-10,routeTime:0,path:null})
step(110);assert(distance(player,saba)<5)
action('KeyL');origin={...saba};step(310);assert(distance(origin,saba)<.01);action('KeyL')
console.info('Height, independent walks, catch-up and wait command passed')
assert(innClear(6.6,0)&&innClear(-6.35,-1.38))
assert(!innClear(7.99,0)&&!innClear(-7.35,-.62))
assert(innTables.length===7)
for(const [x,s] of innTables)assert(!innClear(x,s))
load({x:pathX(46),s:46,heading:0,camp:14,mounted:true})
const rest={...saba}
let excursion=0
for(let i=0;i<12*60;i++){
 step(1);excursion=Math.max(excursion,distance(rest,saba))
 assert(distance(player,saba)<6.5)
}
assert(excursion>1.2,'horse stayed fixed at rest')
action('KeyL');origin={...saba};step(360);assert(distance(origin,saba)<.01)
console.info('Expanded floor, furniture, mounted exploration and hold passed',excursion)
load({x:pathX(4),s:4,heading:0,camp:14,mounted:true})
keys={KeyW:true,ShiftLeft:true}
let gallop=0,offset=0,maxDistance=0
for(let i=0;i<2100&&!player.tired;i++){
 heading=Math.atan2(pathX(player.s+6)-player.x,6)
 step(1)
 if(player.speed>7)gallop++
 offset=Math.max(offset,Math.abs(saba.roam?.offset||0))
 maxDistance=Math.max(maxDistance,distance(player,saba))
}
console.info('Seconds galloping',gallop/60,'horse lateral variation',offset,'max separation',maxDistance)
assert(player.tired&&gallop/60>29&&gallop/60<30)
assert(offset>.1)
assert(maxDistance<15)
load({x:stages[4].x,s:stages[4].s-5.25,heading:0,camp:4})
Object.assign(saba,{x:player.x,s:player.s-8})
keys={KeyW:true};begun=true;step(12)
assert(player.rally);assert.equal($('bark').textContent,'Ediseu · სანამდე გელოდო ბლიად')
assert(voice);keys={}
for(let i=0;i<390&&mode==='play';i++)step(1)
assert.equal(mode,'story');assert.equal(camp,5);assert(!player.rally)
console.info('Late Saba triggers Ediseu line and resumes story')
`,ctx)
assert(fs.statSync('audio/ediseu-wait.mp3').size>3000)
