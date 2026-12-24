const fs=require('fs'), vm=require('vm'),assert=require('assert')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
let ctx={console,assert,Math,performance, matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'), Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{setProperty(){}},getContext(){},querySelector(){return {}}}}}}
vm.createContext(ctx)
let core=read('campaign').split("$('leaveBoat').onclick")[0];
vm.runInContext(read('world')+read('lines')+read('figures')+read('village')+read('regions')+read('realm')+read('life')+read('hunt')+read('winter')+core+`
let previousPlay=0;world=new T.Scene();
Object.assign(primitive,{sphere:new T.SphereGeometry(.5),body:new T.SphereGeometry(.5),head:new T.SphereGeometry(.5),tube:new T.CylinderGeometry(),taper:new T.CylinderGeometry(),cone:new T.ConeGeometry(),box:new T.BoxGeometry()})
sample=()=>({data:[]});surface=()=>[];ready=true
for(let i=0;i<9;i++)textures[i]={w:325,h:410}
createScenery();addRegions()
for(const s of fords){
 const x=riverX(s)
 for(const sign of [-1,1]){
  const a={x:x-sign*9,s},b={x:x+sign*9,s}
  assert.ok(freeLine(a,b,.65),'blocked crossing '+s)
  let last=floorLevel(a.x,s)
  for(let i=1;i<=90;i++){
   const q={x:a.x+sign*i*.2,s,angle:-sign*Math.PI/2}
   let y=floorLevel(q.x,s)
   assert.ok(Math.abs(y-last)<.18 && Math.abs(mountGrade(q).pitch)<.35,'deck '+s)
   last=y
  }
  assert.ok(!freeLine({x,s},{x,s:s+sign*4},.65))
 }
}
console.info('Three bridges, mounted lanes, grades and rail collisions passed')
landscape3()
assert.equal(terrainChunks.length,51*74)
assert(terrainChunks.every(c=>c.load&&!c.mesh));for(let c of terrainChunks)c.load()
function sameVertex(a,i,b,j){
 for(let key of ['position','normal','uv']){
  let m=a.geometry.attributes[key],n=b.geometry.attributes[key]
  for(let t=0;t<m.itemSize;t++){
   if(m.array[i*m.itemSize+t]!==n.array[j*n.itemSize+t])throw Error('Terrain edge '+key+' mismatch')
  }
 }
}
let tileEdges=0;
for(let j=0;j<74;j++)for(let i=0;i<51;i++){
 let id=j*51+i,tile=terrainChunks[id],a=tile.mesh
 for(let n=0;n<13;n++){
  if(i<50)sameVertex(a,13*n+12,terrainChunks[id+1].mesh,13*n)
  if(j<73)sameVertex(a,n,terrainChunks[id+51].mesh,156+n)
  if(n<12)for(let k=0;k<4;k++)sameVertex(tile.low,k*12+n,a,[n,12+13*n,168-n,156-13*n][k])
 }
 let geom=tile.low.geometry,v=geom.attributes.position,idx=geom.index.array,area=0
 for(let f=0;f<idx.length;f+=3){
  let a=idx[f],b=idx[f+1],c=idx[f+2]
  let size=((v.getZ(b)-v.getZ(a))*(v.getX(c)-v.getX(a))-(v.getX(b)-v.getX(a))*(v.getZ(c)-v.getZ(a)))*.5
  assert.ok(size>0);area+=size
 }
 assert.ok(Math.abs(area-256)<.001)
 tileEdges+=(i<50)+(j<73)
}
let edgeTests=0
function edge(x,s,dx,ds){
 for(let mounted of [true,false]){
  let p={x,s,mounted}
  move(p,dx,ds)
  assert.ok(p.x<=worldEdge.maxX&&p.x>=shoreX(p.s)+3.19&&p.s>=-48&&p.s<=worldEdge.maxS,'boundary at '+x+','+s)
  assert.ok(Number.isFinite(floorLevel(p.x,p.s)))
  edgeTests++
 }
}
for(let s=-48;s<=1040;s++){edge(worldEdge.maxX,s,.6,0);edge(shoreX(s)+3.25,s,-.6,0)}
for(let x=-314;x<=304;x++){edge(x,-48,0,-.6);edge(x,worldEdge.maxS,0,.6)}
console.info(tileEdges,'terrain seams, mixed detail edges and',edgeTests,'boundary samples passed')

assert.ok(structures.length>35);assert.ok(barriers.length>20);
for(let item of structures)item.g.traverse(o=>{if(o.isMesh){assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));assert.ok(o.geometry.index.array.every(i=>i<o.geometry.attributes.position.count))}})
start({region:2,camp:0,x:0,s:0,found:[],potions:3,hp:100,mounted:false})
assert.equal(traders.length,3);
console.info('Trading routes',traders.length);
for(let w of traders){let cart=merchantCart(w.kind);assert.equal(cart.wheels.length,4);for(let i=0;i<400;i++){let p=roadPoint(w,w.total*i/400);assert.ok(Number.isFinite(p.x+p.s))}}
assert.equal(folk.length,14);assert.equal(wild.length,62);assert.equal(wild.filter(a=>a.kind!==1).length,55);
assert.equal(folk.filter(a=>a.female).length,5);
// Check every assigned portrait, including homonyms and slot zero.
const expected='Ako Adesha Giorgi Zuki Saba Kupre Saba Fella Sabro Shurgha Tina Tina Semi Mariam'.split(' ');
const faces=new Set(),slots=new Set();
for(const a of [...folk.filter(a=>!a.royal),...visitors.filter(a=>a.model!=='Dali')]){
 assert.strictEqual(a.name,expected[a.portrait]);assert.ok(a.ka&&citizenReady(a))
 const rig=villagerRig(a),mesh=rig.head.getObjectByName('Sculpted NPC head');
 const ink=mesh.userData.ink
 assert.equal(ink.source,'ksani-cast')
 assert.equal(Math.floor(ink.l/384)+4*Math.floor(ink.t/448),a.portrait)
 slots.add(a.portrait);faces.add(Array.from(mesh.geometry.attributes.position.array).join(','))
 pose(rig,a,.15);rig.body.updateMatrixWorld();
 rig.body.traverse(o=>{
  if(!o.isMesh)return
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
  assert.ok(o.geometry.attributes.uv.array.every(v=>v>=0&&v<=1))
  assert.ok(o.matrixWorld.elements.every(Number.isFinite))
 })
}
assert.equal(slots.size,14);assert.equal(faces.size,14)
assert.deepStrictEqual(folk.filter(a=>a.gift).map(a=>a.giftKey).join(','),'Tamar,Mariam')
let entry={x:-104,s:86,mounted:false};for(let i=0;i<100;i++)move(entry,0,.1);assert.ok(inRoyalHall(entry.x,entry.s));assert.ok(entry.s>95);
console.info('Fourteen named portrait geometries, five women and walkable palace entrance passed');

// Move outside the direct-mount radius for the distant call.
horseState.s-=8;whistleHorse();assert.equal(horseState.state,'coming');
for(let j=0;j<500&&!player.mounted;j++)mountTick(.035)
assert.equal(player.mounted,true);assert.equal(save.mounted,true);
whistleHorse();for(let j=0;j<50;j++)mountTick(.035)
assert.equal(player.mounted,false);assert.equal(save.mounted,false);
let coast={x:-400,s:340};resolveBarriers(coast,-300,340);assert.ok(coast.x>=shoreX(340)+3);
console.info('Region meshes, wildlife, NPCs, horse approach and dismount passed')
start({camp:2,x:5,s:84,found:[0],potions:2,hp:71,mounted:false});
assert.equal(player.s,198);assert.equal(player.hp,71);assert.equal(save.region,2);
assert.equal(player.mounted,false);assert.equal(found[0],0);
start({...save});assert.equal(player.s,198);
console.info('Previous map checkpoint restored once')

// Verify every added chapter and checkpoint, independently of player combat skill.
for(let i=5;i<=13;i++){
 let pos=stages[i];start({region:2,camp:i,x:pos.x,s:pos.s,found:[0,1],potions:3,hp:100,mounted:false});
 update(.035,false);
 if([10,12].includes(i)){assert.equal(combat,true);for(let e of enemies)e.hp=0;update(.035,false)}
 assert.equal(camp,i+1);assert.equal(mode,'story');assert.equal(save.pendingScene,i+6);
 start(JSON.parse(JSON.stringify(save)));assert.equal(mode,'story');assert.equal(sceneID,i+6);
 if(i<13){nextScene();assert.equal(mode,'play')}
}
console.info('All nine new chapter triggers and pending-scene saves passed');
${read('navigation').split('function recalcRoute')[0]}
let route=pathRoute(stages[4],stages[5]);assert.ok(route.length>2);assert.ok(distance(route.at(-1),stages[5])<16);
assert.ok(route.every(p=>!isSea(p.x,p.s)));assert.ok(distance(route.at(-1),stages[5])<4);console.info('Post-Devi safe route to Ksani passed');
console.info('Update 9 tests');
function walkTo(p,x,s){
 let path=walkRoute(p,{x,s},.47);
 assert.ok(path,'No route to '+x+','+s+' from '+p.x+','+p.s);
 for(let t of path)for(let i=0;i<600;i++){
  let d=distance(p,t);if(d<.05)break;
  move(p,.059*(t.x-p.x)/d,.059*(t.s-p.s)/d);
 }
 assert.ok(distance(p,{x,s})<.2,'Collision on the way to '+x+','+s+' from '+p.x+','+p.s)
}
let hero={x:-104,s:85};walkTo(hero,-104,96);
for(let side of [-1,1]){
 let x=-104+side*19.36;
 walkTo(hero,x,96);assert.ok(inRoyalHall(hero.x,hero.s));assert.equal(Math.round(floorLevel(hero.x,hero.s)),side>0?11:13);
 for(let s of [92.5,99.5]){walkTo(hero,x,s);walkTo(hero,x,96)}
 walkTo(hero,-104,96)
}
walkTo(hero,-104,85);console.info('Both wings, four rooms, stairs, courtyard and return passed');
for (let x of [-123.36,-104,-84.64])for(let s of [92.5,96,99.5])for(let heading of [0,pi/2,pi,-pi/2]){
 let pos=safeSpot({x,s},.49,3);assert.ok(pos)
 start({...pos,region:2,camp:6,heading,found:[0,1,2],potions:3,hp:97,mounted:false});
 assert.ok(saba&&distance(saba,player)>1&&freeLine(player,saba,.44),'Unreachable Saba after loading a palace save')
}
console.info('36 companion spawn checks passed')
for(let i of [1,0]){
 let pos=landings[i];start({region:2,camp:6,x:pos.x,s:pos.s,found:[0,1,2],potions:3,hp:97,mounted:false});
 assert.ok(clearPoint(player.x,player.s,.52,obstaclesNear(player.x,player.s,5)))
 action('KeyT');assert.ok(voyage);skiff.g.traverse(o=>{if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))})
 for(let j=0;j<24;j++)update(.04,false)
 action('KeyT');assert.ok(!voyage);assert.equal(player.s,pos.s)
 action('KeyT');keys.KeyW=true;keys.KeyD=true;
 for(let j=0;j<300&&voyage;j++){
  update(.04,false)
  if(voyage){assert.ok(Math.abs(voyage.x-riverX(voyage.s))<3.4);assert.equal(player.s,pos.s);assert.equal(save.s,pos.s)}
 }
 assert.ok(!voyage);assert.equal(riverLanding(player),1-i);assert.equal(player.s,save.s)
}
console.info('Martvili skiff, abort, banks and two-way landing passed')
for(let sp of [0,1,2,10]){
 let trunk=scenery.find(o=>o.species===sp&&o.s>210&&o.s<615&&Math.abs(o.x)<46&&freeLine({x:o.x,s:o.s+o.hit+.49},{x:o.x,s:o.s+o.hit+2.5},.38));
 assert.ok(trunk);let p={x:trunk.x,s:trunk.s+trunk.hit+1.5};
 for(let mounted of [true,false]){
 p.mounted=mounted;for(let k=0;k<40;k++)move(p,0,-.09);
 assert.ok(distance(trunk,p)>=trunk.hit+(mounted?.60:.36));
 let [z]=cameraBoom(p,0,4.2,.2,.02);assert.ok(z<4.2);
 }
 for(let lod of [0,1,2]){
 let model=libraryMesh(sp,lod,1);
 assert.ok(model.children.length&&model.children.every(o=>!o.userData.ink.cut&&o.geometry.attributes.position.array.every(Number.isFinite)))
 }
}
console.info('Four tree profiles, all detail tiers, horse and player collision and camera passed');
for(let [x,s,hx,hs] of [[0,0,2,-4],[-104,78,-117,79],[-103.8,61,-103,48],[pathX(358),358,pathX(350),350],[-104,86,-104,59],[157,431,157,418],[shoreX(335)+13,335,shoreX(341)+11,341]]){
 start({region:2,camp:14,x,s,found:[0,1,2],potions:3,hp:100,mounted:false});
 let spawn=safeSpot({x:hx,s:hs},.75);assert.ok(spawn);Object.assign(horseState,spawn);
 whistleHorse();let spin=0;
 for(let j=0;j<840&&!player.mounted;j++){
 let angle=horseState.angle;mountTick(.033);let diff=Math.abs(angle-horseState.angle);assert.ok(diff<=.105);spin+=diff;
 }
 assert.ok(player.mounted,'mount '+x+','+s+' '+horseState.state+' '+JSON.stringify(horseState.dock));
 assert.ok(spin<Math.PI*3);whistleHorse();for(let j=0;j<45;j++)mountTick(.033);
 assert.ok(!player.mounted&&distance(player,horseState)>.95)
}
console.info('Road, market stall detour, gate, woods, palace, cave and coast mount tests passed')
for(let f of folk.filter(o=>!o.royal)){
 Object.assign(player,{x:f.homeX+11,s:f.homeS+3});
 f.path=null;let walk=0;
 for(let i=0;i<490;i++){now=i*.04;let {x,s,angle}=f;townStep(f,.04);let d=distance(f,{x,s});assert.ok(d<.13, f.name+' step '+d);assert.ok(Math.abs(angle-f.angle)<.15);walk+=d}
 assert.ok(walk>1,f.name+' walked '+walk)
}
console.info('NPC walking distance and angular continuity passed')

for(let a of visitors.slice(0,10)){
 Object.assign(player,{x:a.x+9,s:a.s+1});a.path=null;
 let sum=0;
 for(let i=0;i<350;i++){
  let x=a.x,s=a.s,yaw=a.angle;now=i*.04;townStep(a,.04)
  assert.ok(Math.abs(a.angle-yaw)<.15);sum+=Math.hypot(a.x-x,a.s-s)
 }
 assert.ok(sum>1,a.name+' blocked')
}
console.info('Ten new residents walked their routes')
assert.equal(visitors.length,11)
assert.equal(new Set(visitors.map(a=>a.model)).size,11)
let goddess=visitors[10]
start({region:2,camp:4,x:0,s:0,found:[],potions:3,hp:100,mounted:false})
assert.equal(present(goddess),false)
start({...save,camp:5})
assert.ok(present(goddess))
huntDialogue(goddess);assert.equal(save.hunt,1)
for(let s of fords){
 for(let step=-18;step<=18;step++){player.s=s;player.x=riverX(s)+step/2;huntTick(player)}
 let prev=player.hunt;start(save);assert.equal(player.hunt,prev)
}
assert.equal(player.hunt,15);huntDialogue(goddess);assert.equal(potions,6);start(save);huntDialogue(goddess);assert.equal(potions,6)
assert.equal(camp,5);assert.equal(player.hunt,31)
Object.assign(player,{x:0,s:0,guard:true,guardStart:now,immune:0,stamina:70})
let foe={x:1,s:0,cooldown:0};enemyHit(foe,1);assert.ok(foe.stunned>1.4&&player.stamina===80)
console.info('Hunt progress, reward once, old saves, timed parry passed')
start({region:2,camp:14,x:0,s:0,found:[],potions:3,hp:100,mounted:true,endurance:.1})
keys={KeyW:true,ShiftLeft:true}
for(let i=0;i<4;i++)update(.04,false)
assert.ok(player.tired);keys={}
for(let i=0;i<70;i++)update(.04,false)
assert.ok(!player.tired&&player.endurance>28);checkpoint();let stamina=player.endurance;start(save);assert.equal(player.endurance,stamina)
console.info('Horse stamina limit, recovery and checkpoint passed')
for(let difficulty of [0,1,2]){
opts.difficulty=difficulty;
start({camp:0,x:0,s:0,found:[],potions:3,hp:100})
for(let j=0;j<13000;j++){
assert.equal(Boolean(saba),camp>=3);if(camp<3)assert.equal(shot,null);
if(mode==='story')assert.ok(camp>=3||sceneID===watchScene||lines[sceneID][0]!=='Saba');
 if(mode==='story'){
 const interrupted=sceneID;
 assert.equal(save.pendingScene,interrupted);
 start(JSON.parse(JSON.stringify(save)));
 assert.equal(mode,'story');
 assert.equal(sceneID,interrupted);
 assert.equal(Boolean(saba),camp>=3);
 nextScene();
 // A retry starts just before the watchtower fight.
 if(mode==='play')assert.equal(save.pendingScene,combat&&interrupted===watchScene?watchScene:null);
 continue
 }
 if(mode!=='play')throw Error(mode)
 if(camp===5)break;
 if(combat){
 let t=nearest(); keys=t.wind>0&&t.wind<.40?{KeyK:true}:{KeyJ:true};
 if(player.hp<54)action('KeyR')
 }else{aim();keys={KeyW:true}}
 update(.035,false)
}
console.info('Difficulty',difficulty,'Reached',camp,player.hp,player.x,player.s)
assert.equal(camp,5)
assert.ok(saba)
for(let levelIndex of [5,4,3,2,1,0,3]){
 start({...save,camp:levelIndex,pendingScene:null});
 assert.equal(Boolean(saba),levelIndex>=3);
 assert.equal(shot,null)
}
story(0);assert.equal(saba,null);nextScene()
assert.equal(camp,0);assert.equal(saba,null);assert.equal(mode,'play')
console.info("Checkpoint recovery and new game passed")
}
`,ctx)
