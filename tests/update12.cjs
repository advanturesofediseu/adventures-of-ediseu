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
reset({mounted:true})
function measure(){
 const out=[]
 for(let trial=0;trial<5;trial++){
  const start=performance.now()
  for(let i=0;i<300;i++)step()
  out.push(performance.now()-start)
 }
 console.info('300 stationary mounted simulation steps, median ms',Math.round(out.sort((a,b)=>a-b)[2]),'barriers',barriers.length)
}
measure()
// A world-space landmark at the same bearing must stay under the disc at all yaws.
for(let aspect of [9/16,4/3,16/9,21/9]){
 H=720;W=H*aspect;F=Math.min(H*1.03,W*1.18);cam={hz:H*.42}
 for(let phase of [0,.44,1.1,pi,pi+.3,pi-.86]){
  let clock=phase/.0046;
  let bearing=.42+Math.atan2(sin(phase)*Math.sign(cos(phase)),Math.abs(cos(phase))*cos(.254));
  const middle=projectSkyBody(clock,bearing)
  assert(middle&&Math.abs(middle.x-W/2)<1e-5);assert.equal(middle.moon,cos(phase)<0)
  for(let k=-180;k<=180;k++){
   const yaw=bearing+k*pi/180,body=projectSkyBody(clock,yaw)
   if(Math.abs(k)>=90)assert.equal(body,null)
   if(!body)continue
   viewX=0;viewS=0;U=cos(yaw);V=sin(yaw)
   const landmark=locationOf({x:1000*sin(bearing),s:1000*cos(bearing)})
   assert(Math.abs(W*.5+F*landmark.x/landmark.s-body.x)<1e-4)
   const wrap=projectSkyBody(clock,yaw+2*pi);assert(Math.abs(wrap.x-body.x)<1e-4)
  }
  cam.hz+=28;assert(Math.abs(projectSkyBody(clock,bearing).y-middle.y-28)<1e-5);cam.hz-=28
 }
}
console.info('World-space sun and moon, 8664 angles, four aspect ratios, horizon and full turns passed')
for(const [x,s] of [[-104,87],[-65,953]]){
 reset({x,s,mounted:true});for(let i=0;i<70;i++)move(player,0,.1);
 assert(!palaceGround(player.x,player.s))
 reset({x,s:s+5,mounted:true});assert(!player.mounted&&!saba.mounted)
 assert(!palaceGround(horseState.x,horseState.s))
}
reset({mounted:true});const waitSpot={x:saba.x,s:saba.s};action("KeyL");assert(save.sabaWait);player.s+=5;checkpoint();start(save);assert(saba.wait);assert(distance(waitSpot,saba)<.01)
action('KeyL');assert(!saba.wait&&!save.sabaWait)
let rail=barriers.find(b=>b.rail)
Object.assign(saba,{x:rail.x,s:rail.s-2,angle:0});Object.assign(player,{x:rail.x,s:rail.s+5})
assert(autoClearRail(saba,player));assert(saba.flight.es>rail.s)
while(saba.flight)flightTick(saba,1/60)
assert(saba.s>rail.s&&distance(saba,player)>1.5)
console.info('Two palaces, legacy indoor saves, wait command and autonomous rail jump passed')
for(const speed of [2.3,6.3,13.8]){
 const a={x:player.x,s:player.s};sounds=[]
 for(let j=0;j<240;j++){now+=1/60;gaitSound(a,speed,1/60)}
 const feet=sounds.filter(x=>x.startsWith('hp-'))
 const expected=4*speed/horseStride(speed)*(speed===6.3?2:4);
 assert(Math.abs(feet.length-expected)<2,'hoof strikes follow leg contacts at '+speed);
 assert(!sounds.includes('gallop'),'no second gallop track over hoof contacts');
 assert(feet.every((name,i)=>!i||name!==feet[i-1]))
 console.info(speed,feet.length,'hoof events in four seconds')
}
reset({mounted:true})
const rig=human('ediseu'),steed=mount(false),root=joint(null,'Horse test')
root.add(rig.body,steed.g)
for(let i=0;i<64;i++){
 let t=i/60;player.phase=t*14;player.speed=player.gait=13;
 pose(rig,player,t);horsePose(steed,player.phase,player.speed,t,player)
 root.updateMatrixWorld(true);reinGrip(steed,rig.arms[1].hand.matrixWorld,13,t)
 for(let r of steed.reins)assert(r.links.at(-1).userData.end.distanceTo(steed.grip)<.016)
}
console.info('Both reins meet the glove through gallop poses')
for(let ka of [true,false]){
 opts.ka=ka;reset({mounted:true});player.speed=saba.speed=4;saba.travelTime=22;trailConversation(.1)
 assert(saba.answerAt&&saba.reply[+ka]);now+=5;barkTime=0;trailConversation(.1);assert(!saba.answerAt)
}
console.info('Companion travel dialogue in both languages passed')
`,ctx)
