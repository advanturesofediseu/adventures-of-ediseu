const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','lines','figures','village','regions','realm','life','hunt','winter','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;createScenery();addRegions();
const base={region:2,x:pathX(10),s:10,mounted:false,camp:14,hp:100,found:[],potions:3,heading:0}
const step=(n=1)=>{for(let i=0;i<n;i++)update(1/30,false)}
let sounds=[];effect=name=>sounds.push(name)
function reset(data={}){keys={};start({...base,...data});sounds=[]}
reset({mounted:true});keys={KeyW:true,ShiftLeft:true};step(35)
assert(player.speed>11);keys={};action('Space')
assert(player.flight&&player.flight.es-player.s>8,'forward release should preserve gallop momentum')
step(7);assert(player.flight&&saba.flight);sounds=[];step(7);assert.equal(sounds.filter(x=>x.startsWith('hp-')).length,0)
step(25);assert(!player.flight&&!saba.flight)
reset();action('KeyE');for(let j=0;j<120&&!player.mounted;j++)step();action('KeyL');step(180)
assert(player.mounted&&saba.wait&&!saba.mounted)
assert.equal(companionMount.state,'waiting');assert.equal(companionMount.speed,0)
action('KeyL');step(200);assert(saba.mounted)
reset({mounted:true});action('KeyL');action('Space');step(35);action('KeyL');step(2);assert(!saba.flight&&!saba.jumpCue,'delayed jump on resume')
reset();action('KeyE');keys={KeyW:true};step(140)
assert(player.mounted,'held W must not leave a horse frozen behind a walking player')
assert.equal(sounds.filter(x=>x==='whistle').length,0)
reset({mounted:true});player.angle=1.24;heading=-.2;checkpoint();start(save)
assert(Math.abs(player.angle-1.24)<.001,'mounted heading changed on reload')
reset({mounted:true});action('KeyE');step(45);action('KeyE');step(70)
assert(player.mounted&&saba.mounted)

for(let i=0;i<4;i++){action('KeyE');step(4);action('KeyE');step(90);assert(!player.mounted);action('KeyE');step(200);assert(player.mounted&&saba.mounted);assert(distance(player,saba)>1.2)}
console.info('Momentum, midair sound, wait/follow, held movement, reload, rapid mount cycles passed')
start({...base,mounted:true});keys={};step(15);
let old={x:saba.x,s:saba.s,angle:saba.angle}
keys={KeyC:true};step(100)
assert.equal(distance(saba,old),0);assert.equal(saba.angle,old.angle);
console.info('Turning the camera moved Saba by',distance(saba,old),'m and rotated him',saba.angle-old.angle)
start({...base,mounted:true});keys={KeyW:true,ShiftLeft:true}
let slide=0,turn=0,closest=100,maxGap=0
for(let j=0;j<120;j++){
 if(j===30||j===85)keys={KeyA:true,ShiftLeft:true}
 if(j===55||j===102)keys={KeyD:true,ShiftLeft:true}
 let a=saba,b=a.angle,x=a.x,s=a.s;step()
 turn=Math.max(turn,Math.abs(a.angle-b));let d=distance(player,a)
 closest=Math.min(closest,d);maxGap=Math.max(maxGap,d)
 if(a.speed>.5)slide=Math.max(slide,Math.abs((a.x-x)*cos(a.angle)+(a.s-s)*sin(a.angle))*30)
}
console.info('Max slide',slide,'largest turn',turn,'distance from player',closest,maxGap)

assert(closest>=1.45&&turn<.16&&slide<.01&&maxGap<7,'riding formation')
reset({mounted:true})
Object.assign(saba,{x:player.x,s:player.s+2,wait:true});action('Space');assert(!player.flight,'do not jump through a waiting horse')
reset({mounted:false});action('KeyE');step(12);action('KeyE');step(120)
assert.equal(sounds.filter(x=>x==='whistle').length,0)
assert(player.mounted&&saba.mounted)
for(let [x,s] of [[0,0],[-104,78],[-103.8,61],[pathX(358),358],[-104,86],[157,431],[shoreX(335)+13,335],[22,743],[-151,783],[-65,952],[pathX(10),10]]){
 let stats=[]
 for(let k=0;k<8;k++){
 start({...base,x,s,heading:k*pi/4});keys={};action('KeyE')
 let spin=0,spin2=0,min=1,i=0;while(i++<350&&(!player.mounted||!saba.mounted)){
  let h=horseState.angle,a=companionMount.angle;
  step();spin+=Math.abs(h-horseState.angle);spin2+=Math.abs(a-companionMount.angle)
  if(!rideTransition&&!player.mounted)min=Math.min(min,distance(horseState,player))
 }
 if(!player.mounted||!saba.mounted||spin>pi*1.5||spin2>pi*1.75||min<.45) stats.push([k,horseState.state,companionMount.state,...[spin,spin2,min].map(x=>x.toFixed(1))].join('/'))
 }
 assert.deepEqual(stats,[], 'mount at '+x+','+s+' '+stats.join(' '))
}
console.info('Both riders across 11 locations and 8 headings passed')
reset({mounted:true})
const rig=human('ediseu'),pivot=joint(null,'Slope');pivot.add(rig.body)
const neck=new T.Vector3(0,.52,-.15),hem=new T.Vector3()
for(let i=0;i<=60;i++){
 const u=i/60,pitch=-.225*sin(2*pi*u)
 player.speed=player.gait=13.8;player.flight={u};pivot.rotation.x=pitch
 pose(rig,player,i/60);rig.torso.rotation.x+=.39*sin(pi*u);rig.body.rotation.x=-pitch*.48
 settleRidingCloak(rig,player,pitch);pivot.updateMatrixWorld(true)
 let shoulder=neck.clone().applyMatrix4(rig.torso.matrixWorld)
 assert(neck.clone().applyMatrix4(rig.cloak.matrixWorld).distanceTo(shoulder)<1e-5)
 for(let j=0;j<39;j++){
  hem.fromBufferAttribute(rig.cloak.geometry.attributes.position,28*39+j).applyMatrix4(rig.cloak.matrixWorld)
  assert(hem.y<shoulder.y-.16,'cloak lifted above saddle at '+i)
 }
}
console.info('Cloak shoulder and hem passed through takeoff, crest and landing')
`,ctx)
