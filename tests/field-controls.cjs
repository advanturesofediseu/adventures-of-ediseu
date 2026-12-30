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
const right={button:2,target:{closest:()=>null}}, foe={x:player.x,s:player.s+1,cooldown:0};
pressGuard(right);releaseGuard(right);step(1);
assert(player.guard);enemyHit(foe,1);assert.equal(player.hp,100);assert(foe.stunned>0);
step(60);assert(!player.guard);enemyHit(foe,1);assert(player.hp<100)
load(open);pressGuard(right);step(45);assert(player.guard);enemyHit(foe,1);assert.equal(player.hp,100);
releaseGuard(right);step(1);assert(!player.guard)
console.info('Tap parry, expired guard and held guard passed')
for(const h of [.96,1.39,1.4,3,undefined]){
 load(open);barriers.push({x:850,s:502,w:4,d:.3,h});wallCount=-1;
 keys={KeyW:true,ShiftLeft:true};action('Space');
 const crossing=h<1.4;
 assert.equal(!!player.traverse.cross,crossing)
 step(29);if(crossing)assert(player.traverse.arc>h);
 step(23);assert(!player.traverse)
 if(crossing)assert(player.s>503);else assert(player.s<501.6)
 barriers.pop();wallCount=-1
}
load(open);const rock={j:6,x:850,s:502,hit:.63,h:1.25},cell=bin(850,502)
buckets.set(cell,[...(buckets.get(cell)||[]),rock])
keys={KeyW:true,ShiftLeft:true};action('Space');step(52);assert(player.s>503);buckets.get(cell).pop()
console.info('Running jump over rails and rock, torso cutoff and unknown solids passed')
load({...open,camp:0});player.eagle={height:60};lastHud=now;
let marks=0;W=1280;H=720;viewX=850;viewS=500;cam={y:66,hz:360};F=750;
const turns=[];
ctx={save(){},restore(){},translate(x,y){assert(x>0&&x<W&&y>0&&y<H)},
 rotate(a){turns.push(a)},scale(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},stroke(){},
 fill(){if(this.fillStyle==='#fff1bc')marks++}}
drawMap=()=>{};
for(const sign of [1,-1]){U=sign;V=0;hud(null)}
assert.equal(marks,2)
turns.length=0;U=1;V=0;
for(const x of [850,760,940])drawGoalMarker({x,s:510})
assert.deepEqual(turns,[pi/2,-pi/2])
assert.equal(marks,5)
console.info('Gold mission marker at max altitude in both directions passed')
mode='map';globalThis.requestAnimationFrame=cb=>cb();
const atlas=$('atlas');atlas.getBoundingClientRect=()=>({left:10,top:20,width:500,height:390});atlas.setPointerCapture=()=>{}
for(const wide of [true,false]){
 toggleAtlas(wide)
 const e={clientX:320,clientY:240,button:0,buttons:1,pointerId:1,deltaY:-100,preventDefault(){this.stopped=true}};
 const before=atlasPoint(e);zoomAtlas(e);assert(e.stopped);assert(atlasView.zoom>1);assert(distance(before,atlasPoint(e))<1e-7)
 for(let i=0;i<16;i++)zoomAtlas(e);assert.equal(atlasView.zoom,8)
 atlas.onpointerdown(e);e.clientX+=20;atlas.onpointermove(e);assert(distance(before,atlasPoint(e))<1e-6)
 atlas.onclick(e);assert.equal(waypoint,null)
 e.deltaY=100;for(let i=0;i<18;i++)zoomAtlas(e);assert.equal(atlasView.zoom,1)
}
console.info('Both maps, cursor anchor, zoom limits, drag without pin passed')
assert.equal(martviliLots.length,10)
drawTree=body=>body.traverse(m=>assert(m.matrixWorld.elements.every(Number.isFinite)))
let gardeners=0,watchers=0;
for(const o of structures.filter(o=>o.household)){
 if(o.household.watch)watchers++;else gardeners++;
 for(let j=0;j<12;j++){now=j*.5;drawHousehold(o.household)}
}
assert(watchers>=2&&gardeners>=2)
for(const a of martviliLots){
 const {x,s,w,d}=a;
 load({...open,x,s});assert(clearPoint(player.x,player.s,.4,obstaclesNear(player.x,player.s,2)),'save inside '+a.i)
 for(const b of barriers)if(b.martvili&&b.x!==x)assert(Math.abs(b.x-x)>(b.w+d)/2||Math.abs(b.s-s)>(b.d+w)/2)

 assert(a.h>=10&&a.h<=13.4)
 for(const k of [-1,1])for(const l of [-1,1]){
  const ground=altitude(a.x+k*a.d/2,a.s+l*a.w/2);
  assert(Math.abs(ground-a.y)<.18,[a.i,ground,a.y].join(','))
 }
 for(let z=a.s-a.w/2;z<=a.s+a.w/2;z+=.25)assert(Math.abs(eastern(z)-a.x)>a.d/2+1.1,'road '+a.i)
}
console.info('All lot corners and road clearances passed',watchers,'window residents',gardeners,'gardeners')

let rooms=0
for(const a of martviliLots){
 const front=a.d/2
 const door=cottagePoint(a,0,front+1.21)
 load({...open,...door,heading:-a.dir*pi/2})
 keys={KeyW:true};step(140);keys={}
 const depth=()=>front-a.dir*(player.x-a.x)
 if(!a.open){assert(depth()<0,'closed door '+a.i);continue}
 assert(depth()>1.45,'entrance '+a.i+' depth '+depth())
 const room=structures.find(o=>o.x===a.x&&o.s===a.s&&o.room).room
 drawCottage(room)
 rooms++
 assert.equal(inCottage(player),a)
 action('KeyE');action('KeyH');assert(!player.eagle&&!player.whistle)
 const q={x:player.x,s:player.s}
 load({...open,...q});assert(distance(q,player)<.001,'interior save')
 assert(!inCottage(horseState),'horse indoors after load')
 if(saba)assert(!inCottage(partnerHorse()),'companion horse indoors')
 for(let j=0;j<8;j++){
  let [zoom,side]=cameraBoom(player,j*pi/4,3.18,.24,.016)
  assert(zoom>0&&Number.isFinite(side))
 }
 const wallPoint={...player,...cottagePoint(a,.819-a.w/2,0),cameraRatio:1}
 const [wallZoom]=cameraBoom(wallPoint,a.dir===1?0:pi,4.24,0,.016)
 assert(wallZoom<.38,'lens crosses plaster '+a.i)
 heading=a.dir*pi/2;keys={KeyW:true};step(153);keys={}
 assert(depth()<0,'exit '+a.i)
 load({...open,...door,mounted:true})
 for(let j=0;j<55;j++)move(player,-.06*a.dir,0)
 assert(depth()<0,'mounted entry '+a.i)
 const obs=obstaclesNear(a.x,a.s,8)
 for(const part of ['bed','hearth','table','bench','chest']){
  const b=obs.find(v=>v.part===part)
  assert(b&&!clearPoint(b.x,b.s,.39,obs),'collision '+part)
 }
}
assert.equal(rooms,7)
for(const {household:o} of martviliResidents){
 const {home,a,watch}=o
 Object.assign(o,home,{goal:null,wait:0,work:true,talk:0})
 load({...open,x:home.x+(watch?1.7:0)*a.dir,s:home.s-(watch?0:1.15)*a.dir})
 assert.equal(nearbyElder(player),o,'talk '+a.i)
 action('KeyE');assert($('bark').textContent.includes(o.name[0]))
 assert(!player.whistle)
 for(let t=0;t<120;t++)villageTick(1/60,player)
 assert.equal(distance(o,home),0)
 let range=0,back=false
 for(let t=0;t<1800;t++){
  villageTick(1/60,a)
  if(t%60===0)drawHousehold(o)
  range=Math.max(range,distance(o,home))
  if(range>1&&o.work){back=true;break}
 }
 assert(back,'walk and return '+a.i+' distance '+range)
}
console.info('Passed all seven room entrances, exits, saves, furniture contacts, mounted exclusions, three shut doors and nine resident interactions and routines')


`,ctx)
