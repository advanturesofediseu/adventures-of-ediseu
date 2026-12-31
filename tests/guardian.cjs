const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={scale3:1,gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{
 constructor(src){assert(!['audio/guardian/coal.mp3','audio/fx/mountain-air.mp3'].includes(src),src);this.src=src;this.currentTime=0;this.paused=true;ctx.clips.push(this)}
 play(){this.paused=false;return Promise.resolve()}
 pause(){this.paused=true}
},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
const elements=new Map()
function element(){
 const parts=new Map()
 return {style:{},dataset:{},classList:{toggle(){}},children:[],replaceChildren(){this.children=[]},append(el){this.children.push(el)},
   querySelector(key){if(!parts.has(key))parts.set(key,element());return parts.get(key)},
   setAttribute(){},showModal(){this.open=true},close(){this.open=false},getContext(){}}
}
Object.assign(ctx.document,{createElement:element,getElementById(id){
 if(!elements.has(id))elements.set(id,element())
 return elements.get(id)
}})
Object.assign(ctx,{clearTimeout(){},setTimeout(){}})
const files=['world','raster','lines','figures','village','GonioPeople','Gonio','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle','igloos','household','headwaters','treasure','steppe','valleys','feline','cats','river-animals','river','OasisCraft','RiverHouse','RiverfolkRig','RiverfolkHollow','RiverfolkMap']
files.push('weather','guardian-lines','guardian-voice','guardian-art','Amirani','guardian-film','guardian-devi','river-lines','river-voice','river-art','river-chapter','guardian')
ctx.clips=[];ctx.innerWidth=1280;ctx.innerHeight=720;
const el=element
element=function(){
 let a=el();a.style.setProperty=(k,v)=>a.style[k]=v;a.classList.remove=a.classList.add=()=>{};a.click=()=>a.onclick?.();
 a.querySelector=function(sel){
  a.parts??={};if(sel==='button')return a.children[0]
  if(!a.parts[sel]){let b=a.parts[sel]=element();if(sel==='.keys')b.children=[element(),element(),element()]}
  return a.parts[sel]
 }
 Object.defineProperty(a,'innerHTML',{set(s){this.children=[]}})
 return a
}
ctx.document.createElement=element;ctx.document.body=element()
const nav=element()
ctx.document.querySelector=()=>nav
ctx.document.getElementById('menu').querySelectorAll=()=>nav.children
vm.runInNewContext(files.map(read).join('\n')+'\n'+read('campaign').split("$('leaveBoat').onclick")[0]+`
;(async()=>{
const clock112=new TimeOfDayManager(),climate112=new WeatherManager(clock112,()=>.5)
climate112.resumeAt(null,true)
assert.equal(clock112.timeOfDay,17.75)
assert.equal(climate112.currentWeather,'clear')
clock112.update(60);climate112.update(60,3)
const sky112=climate112.snapshot()
climate112.resumeAt(null,true);climate112.resumeAt(sky112)
assert.equal(climate112.currentSector,3)
assert.equal(clock112.timeOfDay,sky112.hour)

for(const key of ['badri','usupi']){
 castModels[key]=await readCast(key,bytes(castFiles[key].slice(0,-4)),async()=>({w:1,h:1,data:new Uint32Array(1)}))
}
castModels.Amirani=await readCast('Amirani',bytes('Amirani'),async()=>({w:1,h:1,data:new Uint32Array(1)}))
{
 const m=castModels.Amirani;
 assert(m.bones.length<=26);
 for(const {j,w} of m.parts){
  assert(j.every(n=>n<m.bones.length));
  for(let k=0;k<w.length;k+=4)assert(Math.abs(w[k]+w[k+1]+w[k+2]+w[k+3]-1)<1e-5)
 }
 const act=(i,u,mouth=0)=>amiraniStage.pose(m,{i,u,total:3+u*5,mouth,duration:11});
 for(const [i,u,seals] of [[0,.28,3],[1,.34,0],[2,.5,0],[3,.75,0],[5,.5,0],[8,1,0],[9,.1,0],[9,.23,1],[9,.58,2],[9,.85,3],[165,.1,3],[176,.5,3]]){
  assert.equal(act(i,u),seals);
  assert(m.palette.every(Number.isFinite));
  for(const {o} of m.parts)if(o.visible){
   assert(o.geometry.attributes.position.array.every(Number.isFinite),o.name);
   if(i>=1&&i<=3)assert(o.userData.section<7||o.userData.section===8||o.userData.section===9);
  }
 }
 act(7,.4);const jaw=m.jaw.rotation.x;act(7,.4,.95);assert(m.jaw.rotation.x>jaw)
 act(0,.1);const pos=m.neck.matrixWorld.clone();act(0,.85);assert(!pos.equals(m.neck.matrixWorld))
}
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
{
riverfolk.build();snowVillage.build()
opts.sound=opts.music=false;W=960;H=720;F=741.6
const c=guardianChapter
cam={hz:340,y:1.7,fog:0};viewX=0;viewS=-4;U=1;V=0;
pixels=new Uint32Array(W*H);depth=new Float32Array(W*H)
ctx={putImageData(pixels){assert.strictEqual(pixels,frame)},fillRect(){}};frame={};setHaze=()=>{}
const kinShots=new Set(),keeperShots=new Set();let checkedPass=false,perchTop;
const wakeFrames=new Set(),wakePhases=new Set(),loftFrames=new Set()
let checkedRug=false
let contact=0,hearth=0,reprise=0,young=0,elder=0,woodenHilt=0
const checkedRooms=new Set(),archRooms=new Set()
function checkArch(room){
 // Verify the firebox is closed from both sides of the room.
 // The archive previously occupied the wall between the hearth and casement.
 const wall=new T.Raycaster(new T.Vector3(-2.35,2.1,-1.95),new T.Vector3(0,0,-1))
 const back=wall.intersectObject(room,true)[0]
 assert(back&&back.point.z< -2.85&&back.point.z> -3.6,'Expected uninterrupted stone wall behind the mantel')
 const origin=new T.Vector3(-2.65,1.21,.3)
 for(const angle of [-.32,0,.32])for(const y of [1.16,1.23,1.27]){
  const point=new T.Vector3(-2.65,y,-1.24)
  origin.x=point.x+angle*1.54
  const ray=new T.Raycaster(origin,point.clone().sub(origin).normalize())
  const first=ray.intersectObject(room,true)[0]
  assert(first&&first.point.z>-1.82&&first.point.z< -1.2,'Unexpected obstruction or gap at fireplace arch')
 }
 archRooms.add(room.name)
}
assert.equal(guardianLines[40][2],badriLetter.join('\\n'))
assert(badriLetter[2].endsWith('________'))
const prisonShots=new Set(),escapePath=[],printShots=new Set()
assert.deepEqual([guardianLines[11][0],guardianLines[12][0],guardianLines[168][0]],['GENERAL','GENERAL','GENERAL'])
assert(!JSON.stringify([guardianLines,guardianDocs]).match(/my brother|the brother he|Usupi went east|father’s eyes|ძმაო/i))

drawTree=(a)=>{
 if((c.cueIndex===79||c.cueIndex===84)&&a.name==='Giant track'){
  const bounds=new T.Box3().setFromObject(a),size=bounds.getSize(new T.Vector3())
  assert(size.x>.83&&size.x<1.08&&size.z<.74,'Devi print should match the giant foot')
  const hoofX=pathX(377)-2.22+.61*sin(.17)-.226*cos(.17)
  const hoofS=377-.4-.61*cos(.17)-.226*sin(.17)
  assert(hoofX>bounds.min.x&&hoofX<bounds.max.x&&-hoofS>bounds.min.z&&-hoofS<bounds.max.z)
  assert(-bounds.min.z<377-.4,'The footprint should stay behind the horse')
  printShots.add(c.cueIndex)
 }
 if((c.cueIndex>=170&&c.cueIndex<=173)||(c.cueIndex>=190&&c.cueIndex<=192)){
  assert(!['Tower chamber','Pass','Arched entrance'].includes(a.name),'Svaneti props in Gonio')
  if(a.name==='Gonio · the net loft'){
   assert(a.children.some(m=>m.userData.ink?.alpine===7),'Missing candle flames')
   assert(a.children.some(m=>m.userData.ink?.source==='Gonio dawn water'),'Missing sea view')
   loftFrames.add(c.cueIndex)
  }
 }
 if(a.name==='Eyrie')perchTop=a.matrixWorld.elements[13];
 if(a.name==='Keeper of the chains'){
  const closed=c.cueIndex>=10,parts=new Set();
  a.traverse(o=>{
   if(!o.isMesh)return;
   parts.add(o.userData.ink.source)
   if(!keeperShots.has(c.cueIndex)){
    const g=o.geometry
    for(const p of [g.attributes.position,g.attributes.normal])assert(p.array.every(Number.isFinite))
   }
  });
  assert(parts.has('Keeper buff tips')&&parts.has('Keeper lancets')&&parts.has('Keeper quill'));
  const feet=a.children.filter(o=>o.name==='Feathered tarsus')
  assert.equal(feet.length,2)
  if(closed){
   for(const f of feet)assert(Math.abs(f.matrixWorld.elements[13]-perchTop)<.005,'Foot floating off its perch');
   const b=new T.Box3().setFromObject(a)
   assert(b.max.z-b.min.z<2.1,'Wings must rest against the body after touchdown')
  }
  keeperShots.add(c.cueIndex)
 }
 if(c.cueIndex===38&&a.name==='Abandoned chamber'){
  for(const x of [1.94,2.4,2.88])for(const y of [.81,1.4,1.88]){
   const through=new T.Raycaster(new T.Vector3(x,y,-2),new T.Vector3(0,0,-1),0,2.1);
   assert(!through.intersectObject(a,true).length,'Masonry or false backing blocks the open doorway')
  }
 }
 if(c.cueIndex===38&&a.name==='Beyond the oak door'){
  const hill=new T.Raycaster(new T.Vector3(2.28,5,-9),new T.Vector3(0,-1,0))
  assert(hill.intersectObject(a,true).length,'Missing terrain below home')
  checkedPass=true
 }
 if((c.cueIndex===35||c.cueIndex===37)&&['Tower chamber','Abandoned chamber'].includes(a.name)&&!archRooms.has(a.name))checkArch(a)
 if(c.cueIndex===36)assert.notEqual(a.name,'Branch')
 if(c.cueIndex>=37&&c.cueIndex<=41){
  assert.equal(guardianFilm.stage,5)
  assert(!['Door','Threshold','Branch','Sparks','Banked coal'].includes(a.name))
  if(a.name==='Abandoned chamber'||a.name==='Hearth'){
   assert(!a.children.some(v=>v.userData.ink?.alpine===7),'Lit wick in abandoned house')
   checkedRooms.add(c.cueIndex)
  }
  if(a.name==='Arched entrance')assert(a.position.x>3&&a.position.z< -2.5)
 }
 if(a.name==='Shackle chain'){
  assert([14,167,168].includes(c.cueIndex));prisonShots.add(c.cueIndex)
  const rig=castModels.badri.actorRig;
  const id=a.position.x>0?'Hand.L':'Hand.R'
  assert(a.position.distanceTo(new T.Vector3().setFromMatrixPosition(rig.bones[id].matrixWorld).applyMatrix4(rig.stage.matrixWorld))<.001)
 }
 if(a.name==='usupi'){
  assert(c.cueIndex>=10&&c.cueIndex<=13)
  if(c.cueIndex===13)escapePath.push(a.position.clone())
 }
 if(a.name==='badri'||a.name==='usupi'){
  assert(c.cueIndex>=10&&c.cueIndex<36||c.cueIndex===167||c.cueIndex===168)
  const m=castModels[a.name]
  assert(m.palette.every(Number.isFinite))
  assert(a.getObjectByName('01 | Head'))
  kinShots.add(a.name+':'+c.cueIndex)
  if(a.name==='badri'){
   const token=a.getObjectByName('11 | Ram')
   if(c.cueIndex===16){
    assert(token.visible)
    const rig=m.actorRig
    for(const d of ['.L','.R'])assert(rig.bones['Hand'+d].matrixWorld.elements[13]<1.7,'Restraints leaked into the memory')
   }
   if(c.cueIndex===30)assert(!token.visible)
  }
 }
 if(c.cueIndex>=170&&c.cueIndex<=173&&a.name==='ediseu'){
  const at=name=>a.getObjectByName(name)
  assert.equal(a.rotation.z,0,'Wake-up must not roll around the feet')
  const y=at('Head').getWorldPosition(new T.Vector3()).y
  const hip=at('Thigh.R').getWorldPosition(new T.Vector3())
  const floor=o=>new T.Box3().setFromObject(o,true).min.y
  if(c.cueIndex===170||c.cueIndex===171&&a.position.z<-.039){
   assert(Math.abs(hip.x+.055)<.01&&Math.abs(hip.y-.750)<.012,'Pelvis left the mattress')
   assert(Math.abs(floor(at('Upper arm.R').getObjectByName('Glove'))-.551)<.034,'Hand missed the bed')
   for(const side of ['Thigh.R','Thigh.L']){
    assert(Math.abs(floor(at(side).getObjectByName('Leather boot'))-.551)<.035,'Heel missed the bed')
   }
   if(!wakeFrames.size)assert(y<1.04,'Head must start on the pillow')
   wakePhases.add('pillow')
  }
  if(c.cueIndex>=172){
   assert(y>1.30,'Ediseu should be sitting upright')
   if(hip.y<.76&&a.position.z>.48)wakePhases.add('seated')
  }
  if(c.cueIndex===173){
   for(const side of ['Thigh.R','Thigh.L']){
    const thigh=at(side),ankle=thigh.getObjectByName('Ankle').getWorldPosition(new T.Vector3())
    assert(Math.abs(floor(thigh.getObjectByName('Sole'))-.014)<.008,'Boot left the rug')
    assert(Math.abs(ankle.z-.855)<.01,'Boot slid while standing up')
   }
   if(y>1.78&&hip.y>1.02)wakePhases.add('standing')
  }
  wakeFrames.add(c.cueIndex)
 }
 if(c.cueIndex===3)assert.notEqual(a.name,'ediseu','Adult Ediseu duplicated in the village')
 if(c.cueIndex>=4&&c.cueIndex<=9&&a.name==='raider')assert(Math.abs(a.matrixWorld.elements[13]-1.093)<.04,'Smith moved off the ledge')
 assert(a.matrixWorld.elements.every(Number.isFinite),a.name)
 if(a.name==='child'||a.name==='grandmother'){
  const child=a.name==='child',face=a.getObjectByName(child?'Ediseu as a boy':'Grandmother')
  assert(face&&face.userData.ink.source==='kinship')
  assert(face.geometry.attributes.position.array.every(Number.isFinite))
  const uv=face.geometry.attributes.uv
  for(let i=0;i<uv.count;i++)assert(child?uv.getX(i)<.5:uv.getX(i)>.5)
  const toy=a.getObjectByName('Carved wooden sword')
  if(toy?.visible){
   assert(toy.parent.closed.visible&&!toy.parent.resting.visible)
   assert(toy.getObjectByName('Hilt'))
   woodenHilt++
  }
  if(child)young++
  else elder++
 }
 if(c.cueIndex===-1&&a.name==='Tower chamber'&&!checkedRug){
  // The stone ring reaches z=.43+.094. Check the baked weave and tassels.
  const weave=a.children.find(o=>o.userData.ink.source==='Madder and wool')
  const fringe=a.children.find(o=>o.userData.ink.tint===0xb79a77)
  assert(weave&&fringe)
  for(const part of [weave,fringe]){
   part.geometry.computeBoundingBox()
   const bounds=part.geometry.boundingBox
   assert(bounds.min.z>.43+.094+.3,'Leave bare stone beyond the fire ring')
   assert(bounds.max.x<.77-.45*.29,'Keep the rug clear of the clay jars')
  }
  checkedRug=true
 }
 if(c.cueIndex===-1||c.cueIndex===41){
  assert(!a.getObjectByName('Ash rake')&&!a.getObjectByName('Rake grip'))
  if(a.name==='Last coal'){if(c.cueIndex===41)reprise++;else hearth++}
  if(a.name==='child'||a.name==='grandmother'){
   const arms=a.getObjectByName('Spine').children.filter(x=>x.name==='Arm')
   assert.equal(arms.length,2)
   for(const arm of arms)assert(arm.getObjectByName('Elbow').getObjectByName('Hand'))
  }
 }
 if(c.cueIndex===66&&a.name==='ediseu'&&a.getObjectByName('Spine')){
  const base=a.getObjectByName('Spine')
  const reach=['Upper arm.R','Upper arm.L'].map(k=>base.worldToLocal(base.getObjectByName(k).getObjectByName('Hand').getWorldPosition(new T.Vector3())))
  if(reach.every(v=>v.z>.39&&v.y<.34&&v.y>.13))contact++
 }
}
let lens;
frameWorld=(x,s,yaw,z,offset,e,hz)=>{
 U=cos(yaw);V=sin(yaw);viewX=x-V*4;viewS=s-U*4;
 if(c.cueIndex>=111&&c.cueIndex<=117){
  const X=x-V*z,S=s-U*z,b=floorLevel(x,s)+e,r=Math.max(0,floorLevel(X,S)+.81-b);
  lens={eye:new T.Vector3(X,b+r,-S),hz:hz-r*F/(z*H)}
 }
}
const finalShots=new Set(),jumpBeats=new Set();
characterPass=(cast,dt)=>{
 const i=c.cueIndex;
 if(i>=59&&i<=65){
  const hero=cast.find(a=>a.stageRole==='hero')
  if(hero)assert(i<64?hero.storyHood===1:i===65?hero.storyHood===0:hero.storyHood>=0&&hero.storyHood<=1)
 }
 if(i===62){
  const archer=cast.find(a=>a.stageRole==='archer'),p=guardianArt.pinePerch;
  const j=archer.pineJump,ground=floorLevel(pathX(377)+p.x,377+p.s);
  assert(archer.drawing);
  assert(Math.abs(floorLevel(archer.x,archer.s)+archer.stageY-ground-j.height)<1e-6);
  if(j.f===0)jumpBeats.add('perch');
  if(j.gather>.8)jumpBeats.add('flight');
  if(j.absorb>.8)jumpBeats.add('landing');
  if(j.land>.7)jumpBeats.add('recovered');
  if(j.land>=0)assert.equal(archer.stageY,0);
 }
 if(i===63)assert.equal(cast.find(a=>a.stageRole==='archer').pineJump,null);
 if(i>=111&&i<=117&&cast.length===1){
  assert.equal(cast[0].stageRole,i===112||i===116?'hero':'devi');
  finalShots.add(i)
 }
 if(i===115&&cast.length===0){assert(lens&&lens.eye.y>=floorLevel(lens.eye.x,-lens.eye.z)+.8);return}
 if(i>=112&&i<=117)assert.equal(cast.length,1,'Clear the other actors from the portrait');
 if(i===179||i===180)assert.equal(cast.length,3,'Keep the reunion in the wide shot');
 c.draw(dt);for(const a of cast)animateFigure(a,dt)
 const a=cast[0];
 if(i>=111&&i<=117&&cast.length===1&&a.keeper&&lens){
  const rig=rigs.get(a);
  const head=rig.torso.getObjectByName('Head '+(a.chorus?0:a.head));
  const targets=head.children.filter(o=>o.name==='Eyelids');
  assert.equal(targets.length,2);
  for(const target of targets){
   const dir=target.getWorldPosition(new T.Vector3()).sub(lens.eye),depth=dir.x*V-dir.z*U;
   const h=lens.hz-dir.y*F/(H*depth);
   assert(h>.15&&h<.84&&Math.abs((dir.x*U+dir.z*V)*F/(W*depth))<.4,'Frame '+i+' eye at '+h);
   const ray=new T.Raycaster(lens.eye,dir.clone().normalize(),0,dir.length()-.04);
   for(const arm of rig.arms)assert(!ray.intersectObject(arm.shoulder,true).length,'Bracer masks head in '+i)
  }
 }
}
paintInn=(t,dt)=>guardianFilm.counter(t,dt); paintWorld=()=>{};localSound=()=>{}

let catsDrawn=0;
const roam=villageCats.draw;
villageCats.draw=()=>catsDrawn++;
const visited=new Set();const origCue=guardianFilm.cue;guardianFilm.cue=a=>{visited.add(a.i);origCue(a)}
function end(){
 let n=0
 while(c.busy&&++n<900){
   if(c.cueIndex!==null){c.frame(.7);continue}
   c.pause();c.pause();
   c.frame(.05);c.frame(.8);if(n%3===1)c.frame(1)
   if(c.busy)nextScene()
 }
 assert(n<900)
}
function go(o=c.goal()){assert(o);Object.assign(player,{x:o.x,s:o.s,mounted:false,speed:0,angle:0});move(player,0,0);
 console.log(player.guardian.step,o.x.toFixed(1),o.s.toFixed(1),'collision',distance(player,o).toFixed(1));assert(distance(player,o)<2.2);c.draw(.016)}
function E(){action('KeyE')}
function check(s){assert.equal(player.guardian.step,s)}
function finish(){while(c.busy)c.skip()}
opts.sound=opts.music=true;opts.dub=0;story(0)
drawMovingScenery(false);assert.equal(catsDrawn,0)
const sounding=()=>clips.filter(v=>!v.paused)
const intro=clips.find(v=>v.src?.includes('guardian/open'))
assert(intro&&!intro.paused);intro.currentTime=1;c.frame(.1)
c.keyboard({code:'KeyP'});assert.equal(sounding().length,0)
c.frame(35);assert.equal(c.cueIndex,-1)
c.pause();assert(!intro.paused)
document.hidden=true;c.syncVoice();assert.equal(sounding().length,0)
document.hidden=false;c.syncVoice();assert(!intro.paused)
c.advance();assert(intro.paused);finish();assert(!sounding().some(v=>v.src?.includes('guardian/')))
drawMovingScenery(false);assert.equal(catsDrawn,1);villageCats.draw=roam;
// The ridge is a single wide shot in the actual valley. Exercise both
// silent and voiced playback, including a jump in the media clock.
{
 const pass=characterPass,worldView=frameWorld;
 characterPass=()=>{};
 for(const [rate,dub] of [[15,0],[60,1],[60,0]]){
  opts.dub=dub;opts.sound=rate===60;
  story(0);c.skip();assert.equal(c.cueIndex,42);
  let elapsed=0,draws=0,bearing=null;
  const lines=new Set();
  frameWorld=(x,s,yaw,zoom,side,eye,hz)=>{
   assert.equal(x,horseState.x);assert.equal(s,horseState.s)
   assert(zoom>5&&eye>1.9)
   if(!draws)assert(Math.abs(yaw-.045)<.001&&Math.abs(zoom-8.1)<.002)
   if(bearing!==null)assert(Math.abs(yaw-bearing)<.07)
   bearing=yaw;draws++
  };
  c.pause();c.frame(3);c.pause();assert.equal(descent.time,0)
  while(c.busy&&elapsed<24){
   const dt=1/rate,prior=descent.time;
   const clip=sounding().find(v=>v.src.endsWith('/'+c.cueIndex+'.mp3'));
   if(clip){
    lines.add(c.cueIndex)
    clip.currentTime+=c.cueIndex===43&&clip.currentTime===0?1.4:dt
    assert.equal(clip.src.includes('/ka/'),dub===1);
    if(clip.currentTime>=(dub?guardianKaTracks:guardianTracks)[c.cueIndex][0]){
     clip.ended=true;clip.pause();clip.onended()
    }
   }
   c.frame(dt);elapsed+=dt;
   if(!descent)break;
   assert(descent.time-prior<=dt+.00001,'ride sped up between voice lines')
   if(descent.time>5.8)assert(player.mounted);
   if(descent.time<6.1)assert.equal(horseState.s,ridgeStart)
  }
  assert(draws>rate*20&&elapsed>20.8&&elapsed<21.6);
  if(opts.sound)assert.deepEqual(Array.from(lines),[43,44,46]);
  assert(!descent&&!rideTransition&&player.mounted&&save.mounted);
  assert.equal(player.x,0);assert.equal(player.s,0);check('road');
 }
 opts.sound=opts.music=false;
 for(const mark of [1,5,12,19]){
  frameWorld=worldView;story(0);c.skip();
  while(descent.time<mark)c.frame(.05);
  c.skip();assert(!descent&&!rideTransition&&player.mounted&&save.mounted);
  assert.equal(player.x,0);assert.equal(player.s,0);check('road');
 }
 characterPass=pass;frameWorld=worldView;
 console.log('Original Svaneti camera, real-time descent, voice clock, pause and skip passed')
}
{
 opts.sound=opts.music=true;opts.dub=2;
 const from=clips.length,score=name=>clips.slice(from).filter(v=>v.src?.endsWith(name+'.mp3'));
 story(0);
 const main=score('edi-backstory')[0];assert(main&&!main.paused);
 for(let i=0;i<14;i++)c.advance();
 assert.equal(c.cueIndex,13)
 c.pause();c.frame(15);assert.equal(c.cueIndex,13);c.pause();
 c.advance();assert.equal(c.cueIndex,14)
 const dungeon=score('guardian/rumble').at(-1);assert(!dungeon.paused)
 c.advance();assert(dungeon.paused)
 assert.equal(c.cueIndex,15);
 const fire=score('fx/hearth').at(-1);assert(fire&&!fire.paused)
 c.pause();assert(fire.paused);c.pause();assert(!fire.paused)
 for(let i=0;i<21;i++)c.advance();
 assert.equal(c.cueIndex,36);
 c.frame(8.1);assert.equal(c.cueIndex,37);
 assert(score('fx/hearth').every(v=>v.paused));
 for(let i=0;i<4;i++)c.advance();
 assert(score('fx/hearth').every(v=>v.paused));
 assert.equal(c.cueIndex,41);assert(main.paused);
 const arrival=score('edi-svaneti')[0];assert(arrival&&!arrival.paused);
 c.advance();assert.equal(c.cueIndex,178);
 c.pause();assert(arrival.paused);c.pause();assert(!arrival.paused);
 const film=document.body.children.find(el=>el.id==='chronicle');
 const opacity=()=>film.querySelector('.slate').style.opacity;
 c.frame(6.7);assert.equal(opacity(),'0');assert(viewS < -12);
 c.frame(4.4);assert.equal(opacity(),'1');assert.equal(film.style['--veil'],'0');
 c.frame(5);assert.equal(opacity(),'0');assert.equal(film.style['--veil'],'1');
 c.frame(.5);assert.equal(c.cueIndex,42);assert.equal(film.style['--veil'],'1');
 assert(!arrival.paused);assert.equal(score('edi-svaneti').length,1);
 assert.equal(score('edi-backstory').length,1);
 assert(!score('coal').length&&!score('mountain-air').length);
 c.skip();assert(arrival.paused);opts.dub=0;
 console.log('Snow crossing, score continuity, pause and exit passed')
}
opts.sound=opts.music=false;
story(0);c.frame(.01);for(let k=0;k<28;k++)c.frame(1);end();assert(player.guardian.letter);check('road');assert(player.mounted);assert(young&&elder&&woodenHilt);assert.deepEqual(Array.from(checkedRooms),[37,38,39,40,41]);
for(const k of ['badri:10','usupi:10','usupi:13','badri:14','badri:16','badri:30','badri:35'])assert(kinShots.has(k),k)
assert(escapePath.length>=15&&escapePath.at(-1).x-escapePath[0].x>39)
assert(escapePath.some(p=>p.y>.1)&&escapePath.at(-1).y< -3)
assert(prisonShots.has(14))
assert(checkedRug)
assert.equal(archRooms.size,2)
assert(checkedPass&&keeperShots.has(0)&&keeperShots.has(9)&&!keeperShots.has(10)&&!kinShots.has('usupi:14'))
console.log('Guardian flight, perch and open doorway passed')
assert(visited.has(178)&&visited.has(42)&&!visited.has(175),'Snow crossing must lead straight to the ridge')
console.log('3D prologue, sealed fireplace, aged chamber and family models passed')
{
 const rig=human('ediseu'),priorWeather=globalThis.weatherManager
 // A clear sky must not uncover a wanted man before Saba recognises him.
 globalThis.weatherManager={rain:0}
 rainMantle(rig,player,1/60)
 assert.equal(rig.hood.lift,1)
 player.guardian.met=true
 for(let n=0;n<100;n++)rainMantle(rig,player,1/60)
 assert.equal(rig.hood.g.visible,false)
 globalThis.weatherManager={rain:1}
 for(let n=0;n<100;n++)rainMantle(rig,player,1/60)
 assert.equal(rig.hood.g.parent,rig.head)
 assert.equal(rig.hood.lift,1)
 globalThis.weatherManager.rain=.12
 rainMantle(rig,player,1/60)
 assert.equal(rig.hood.lift,1)
 globalThis.weatherManager.rain=0
 for(let n=0;n<100;n++)rainMantle(rig,player,1/60)
 assert.equal(rig.hood.g.visible,false)
 player.guardian.met=false;globalThis.weatherManager=priorWeather
 console.log('Rain hood and checkpoint weather passed')
}
go({x:pathX(36)-3.1,s:36});E();end();assert(player.guardian.shepherd)
// The bridge still signals the eagle, but the Svaneti road is safe at
// gallop and on foot, including the former ambush spot beside the path.
{
 const hp=player.hp,priorEffect=effect,priorDraw=drawTree;
 const sounds=[],props=new Set();
 effect=name=>sounds.push(name);
 drawTree=a=>props.add(a.name);
 try{
  Object.assign(player,{x:pathX(58),s:58,mounted:true,speed:11,immune:0,hurt:0,attack:0});
  c.tick(.016);c.draw(.016);
  assert(player.guardian.bridge);
  assert(props.has('Crossing')&&props.has('Eagle passing overhead'));
  for(const mounted of [true,false]){
   for(let i=0;i<180;i++){
    const s=mounted?60+i/6:71;
    Object.assign(player,{x:pathX(s)+(mounted?0:3.3),s,mounted,speed:mounted?10:0});
    c.tick(1/60);
    if(i%30===0)c.draw(1/60);
    assert.equal(player.hp,hp);
    assert.equal(player.hurt,0);
    assert.equal(player.immune,0);
   }
  }
  assert(!sounds.some(name=>name.startsWith('bear-')));
  assert(!props.has('Polar bear'));
  assert(props.has('Fallen trunk'));
  assert(!c.busy&&!combat);check('road');
 }finally{effect=priorEffect;drawTree=priorDraw}
 console.log('Svaneti bridge, gallop and roadside stop passed')
}
go(stages[0]);c.tick(.01);go({x:pathX(349),s:349});c.tick(.02);assert(!c.busy)
start({...save,guardian:{...save.guardian,step:'shrine',bowls:2}});check('road');assert(!('bowls' in player.guardian))
const residents=folk.filter(a=>a.gonioId!=null);
assert.equal(residents.length,3)
for(const citizen of residents){
 assert(citizen.gonioId!==1||citizen.scale<.75);
 const priorKa=opts.ka;player.mounted=false;
 const spot=safeSpot({x:citizen.x,s:citizen.s-.9},.48,2);
 go(spot);assert.equal(interlocutor()?.name,citizen.name)
 for(const lang of [false,true]){
  opts.ka=lang;talk();assert.equal($('bark').textContent,lang?citizen.lineKa:citizen.en);
  townStep(citizen,.016);animateFigure(citizen,.016)
 }
 opts.ka=priorKa
}

go();player.mounted=true;c.tick(.02);assert(c.busy);end();assert(!player.mounted);assert(player.guardian.key);assert(saba);assert(hearth&&reprise);assert(contact>0);check('fight');assert(combat)
assert(visited.has(59)&&visited.has(94)&&!visited.has(87))
assert.equal(jumpBeats.size,4,'Saba must push off, tuck, land and recover even at low frame rates')
assert(printShots.has(79)&&printShots.has(84),'Check both close-ups in the reunion')
const beforeBattle=JSON.parse(JSON.stringify(save))
start({...beforeBattle,guardian:{...beforeBattle.guardian,step:'fight',met:false}});check('hollow');assert(saba);
start(beforeBattle);check('hollow');E();check('fight');assert(combat)
Object.assign(player,{s:480});update(.016,false);check('hollow');assert(!combat)
go();E();check('fight');let g=enemies[0]
const waitFor=(cond,limit=1200)=>{for(let j=0;j<limit&&!cond()&&mode==='play';j++){update(.01,false);if(j%30===0)c.draw(.016)}assert(cond(),player.guardian.step+' '+g.hp+' '+mode+' '+g.phaseNo)}
const prior=JSON.stringify(save)
player.hp=1;waitFor(()=>mode==='dead');start(JSON.parse(prior));check('hollow');E();check('fight');g=enemies[0]
const swing=()=>{action('KeyJ');for(let j=0;j<58&&combat;j++)update(.01,false)}
waitFor(()=>g.wind>0&&g.wind<.19);keys.KeyK=true;waitFor(()=>g.stunned>0);keys={};update(.01,false);swing();assert(g.hp<450)
for(let j=0;j<4;j++)c.hit(g,1000);assert(g.hp>=135)
// Simulate cover between Saba's initial perch and the keeper.
const visible=freeLine;freeLine=(a,b,...rest)=>a===saba&&b===g&&!g.relocated?false:visible(a,b,...rest)
player.immune=40
waitFor(()=>g.shift);assert(g.relocated);freeLine=visible;
waitFor(()=>g.open>0);assert.equal(saba.stageY,0);c.draw(.01)
// Isolate missed-shot timers from damage. Death and retry were exercised above.
player.immune=40
for(let j=1;j<=2;j++){
 waitFor(()=>g.miss===j)
 player.x=g.x;player.s=g.s-2.6
 waitFor(()=>g.open>0)
}
player.immune=0
c.hit(g,1000);assert.equal(g.hp,135);c.hit(g,1000);assert.equal(g.hp,1);waitFor(()=>g.pinned);c.draw(.02)
player.x=g.x;player.s=g.s-2.5;player.angle=0;swing();end();check('seal');assert(!combat);assert.deepEqual([...finalShots],[111,112,113,114,115,116,117])
c.won();check('seal');start(save);go();E();end();check('coast');assert(player.guardian.body);go();c.tick(.02);end();check('gate');go();c.tick(.02);end();check('pub');assert(visited.has(194));assert.equal(player.guardian.seals,1);assert.equal(found.length,0)
go();E();assert(player.tavern);player.tavern.s=1;E();end();check('exit');assert(save.guardian.ring)
player.tavern.s=-4;E();end();check('river');assert(saba);assert(c.active)
assert.deepEqual([...prisonShots],[14,167,168])
assert.deepEqual([...wakeFrames],[170,171,172,173])
assert.deepEqual([...loftFrames],[170,171,172,173,190,191,192])
assert.deepEqual([...wakePhases],['pillow','seated','standing'])
start(save);check('river');assert.equal(level(),2);assert.equal(player.guardian.seals,1);assert.equal(player.guardian.chains,0);assert.equal(camp,0);go(stages[0]);player.mounted=true;update(.01,false);assert(c.busy);finish();assert.equal(camp,0);assert.equal(player.guardian.river.step,'ferry')
const old={...save,camp:5,pendingScene:null};delete old.guardian;start(old);assert(!c.active);assert.equal(level(),6)
story(0);finish();assert(player.mounted);check('road');console.log('Guardian chapter passed')
}
})()
`,ctx).catch(e=>{console.error(e);process.exitCode=1})
