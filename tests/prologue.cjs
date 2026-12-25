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
   focus(){},setAttribute(){},showModal(){this.open=true},close(){this.open=false},getContext(){}}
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
// Both directions into the watchtower share the same checkpoint and live combatants.
frameWorld=()=>{};characterPass=()=>{}
const towerData={region:2,found:[],camp:1,x:pathX(188),s:188,heading:roadBearing(188),potions:3,hp:100}
for(const mounted of [true,false])for(const skipAt of [0,1.15,10]){
 start({...towerData,mounted});player.speed=mounted?12:0;
 story(watchScene);assert.equal(save.pendingScene,watchScene)
 const prev=save,actors=encounter.raiders;
 let off=false
 for(let i=0;encounter&&i<400;i++){
  assert.equal(save,prev);assert(!combat)
  if(rideTransition)off=true
  if(encounter.time>=skipAt)nextScene()
  else encounterFrame(1/60)
 }
 assert(!encounter&&combat&&!rideTransition&&!player.mounted)
 assert.equal(enemies,actors);assert.equal(player.hp,100)
 if(skipAt>0)assert.equal(off,mounted)
 if(mounted){
  assert(distance(player,horseState)<2)
  assert.equal(horseState.state,'waiting')
  assert(horseState.s>towerData.s)
 }
}
for(const dub of [0,1]){
 opts.dub=dub
 start({...towerData,s:54,x:pathX(54),mounted:true});story(1)
 let mouth=0,nod=0
 for(let i=0;encounter&&i<700;i++){
  encounterFrame(1/60);mouth=Math.max(mouth,stranger.speech);nod=Math.max(nod,studioHero.listenBeat)
 }
 assert(mouth>.45&&nod>.85);assert.equal(mode,'play');assert.equal(save.pendingScene,null)
}
start({...towerData,mounted:false})
const sounds=[]
effect=name=>sounds.push(name)
for(const [key,id] of [['KeyW',3],['KeyA',4],['KeyD',5],['',0]]){
 now+=2;keys=key?{[key]:true}:{};player.attack=0;strike()
 assert.equal(player.combo,id);assert(!bladeBeat(player))
 player.attack=.12;assert(bladeBeat(player));strike(true);assert(player.queueCut>now)
}
assert.deepEqual(sounds,['sword-point','sword-cut','sword-cut','sword-cut'])
const attacker=actor('raider')
Object.assign(attacker,{s:player.s+1,x:player.x,hp:90})
player.attack=0;player.guard=true;player.guardStart=now;player.immune=0
enemyHit(attacker,1);assert.equal(sounds.at(-1),'sword-parry')
player.guard=false;keys={};strike();assert.equal(player.combo,6)
player.angle=0;hit(attacker,1);assert.equal(sounds.at(-1),'sword-mail')
console.info('Level 2 arrivals, skips, both language timelines, directional attacks and riposte passed')
frameWorld=(...args)=>assert(args.every(Number.isFinite))
characterPass=(cast,dt)=>{
 for(const a of cast)if(a.root.visible){
  assert([a.x,a.s,a.angle,a.speed].every(Number.isFinite))
  for(const value of Object.values(a.beat))if(typeof value==='number')assert(Number.isFinite(value))
 }
}
const trail={...towerData,camp:3,x:pathX(511),s:511,heading:roadBearing(511)}
for(const mounted of [true,false]){
 let ref
 for(const skip of [0,1.2,Infinity]){
  start({...trail,mounted});player.speed=mounted?12:0;story(6)
  const guardian=film.boss
  while(film&&film.time<skip)filmFrame(1/60)
  if(film)nextScene()
  assert.equal(enemies[0],guardian);assert(!film&&combat&&!player.mounted&&!saba.mounted&&!rideTransition)
  assert(!player.beat&&!guardian.beat);assert.equal(save.pendingScene,null);assert.equal(player.hp,100)
  const positions=[player.x,player.s,guardian.x,guardian.s,saba.x,saba.s]
  if(ref)positions.forEach((v,i)=>assert(Math.abs(v-ref[i])<.015))
  ref=positions
 }
}
for(const dub of [0,1]){
 opts.dub=dub;opts.ka=!!dub
 for(let i=2;i<=32;i++){
  if([4,5,6,9,10].includes(i))continue
  start({...trail,mounted:false});story(i)
  const pending=save.pendingScene
  assert.equal(pending,i);const before=F
  filmFrame(.21);checkpoint();assert.equal(save.pendingScene,pending)
  let reacted=false
  for(let k=0;k<200&&film;k++){
   filmFrame(.2);assert.equal(F,before)
   if(i===7&&film)assert(Math.abs(film.hero.beat.lift)<=.131,'left arm accumulates rotation')
   if(film?.speaker.beat.speech>.1)reacted=true
  }
  if(i===29){assert.equal(mode,'story');assert(film);nextScene(dub?'watch':'river');assert.equal(player.vow,dub?'watch':'river')}
  if(i===3)assert.equal(sceneID,5)
  if([2,3,7,8,11,12,14,17,21,29].includes(i))assert(reacted)
  assert(!film);assert.equal(mode,i===19?'panel':'play');assert.equal(player.hp,100)
 }
}
console.info('Campaign shots, Devi mounted/foot entry, skip parity, both dubs, and both choice screens passed')
`,ctx)
