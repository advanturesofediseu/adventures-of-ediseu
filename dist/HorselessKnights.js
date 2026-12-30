// An unmarked encounter on the Sector 3 high road. The five local skeletons
// share a clock, but each pair of boots follows its own patch of hillside.
const horselessKnights=(()=>{
 const lane=highroad.roads.find(r=>r.mode==='ramp').pts;
 const clops=['coconut-1','coconut-2','coconut-3','coconut-4'];
 const view={},matrix=new T.Matrix4();
 let party=null,pending=null,retryAt=0,visitor=null,run=null,primed=false;
 function roadX(s){
  // The survey ends by turning into the court. Stay on the climb and bridge.
  let lo=0,hi=lane.length-1;
  while(hi-lo>1){const m=(lo+hi)>>1;if(lane[m].s>s)hi=m;else lo=m}
  const a=lane[lo],b=lane[hi];
  return a.x+(b.x-a.x)*clamp((s-a.s)/(b.s-a.s),0,1)
 }
 // The regular cast reader expects one skin. Keep a separate palette per
 // character (18 or 20 joints) to fit the hardware renderer's 26-joint limit.
 async function unpack(bytes,decode=async blob=>{
  const im=await createImageBitmap(blob);
  try{
   const f=Math.min(1,1024/Math.max(im.width,im.height));
   return sample(im,0,0,im.width,im.height,Math.round(im.width*f),Math.round(im.height*f))
  }finally{im.close()}
 }){
  const header=new DataView(bytes),size=header.getUint32(12,true),start=28+size;
  if(header.getUint32(0,true)!==0x46546c67||header.getUint32(8,true)!==bytes.byteLength)throw Error('Incomplete knight asset');
  const g=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size)));
  const get=id=>{
   const a=g.accessors[id],v=g.bufferViews[a.bufferView];
   const Type=({5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType];
   return new Type(bytes,start+(v.byteOffset||0)+(a.byteOffset||0),a.count*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16})[a.type])
  };
  const nodes=g.nodes.map(n=>{
   const obj=joint(null,n.name);
   if(n.translation)obj.position.fromArray(n.translation);
   if(n.rotation)obj.quaternion.fromArray(n.rotation);
   if(n.scale)obj.scale.fromArray(n.scale);
   return obj
  });
  g.nodes.forEach((n,i)=>{for(const child of n.children||[])nodes[i].add(nodes[child])});
  const scene=new T.Group();
  for(const id of g.scenes[g.scene||0].nodes)scene.add(nodes[id]);
  const maps=new Map();
  function inkFor(id){
   const a=g.materials[id].pbrMetallicRoughness,t=a.baseColorTexture,c=a.baseColorFactor||[1,1,1];
   let source='solid',tint=0;
   if(t){
    const index=g.textures[t.index].source;source='cast/knights/'+index;maps.set(index,source)
   }
   for(let k=0;k<3;k++)tint=tint*256+Math.round(255*Math.pow(c[k],1/2.2));
   return {source,tint,shine:.52*(1-(a.roughnessFactor??.59))}
  }
  const actors=[];
  g.nodes.forEach((n,i)=>{
   if(n.skin==null)return;
   const skin=g.skins[n.skin],inv=get(skin.inverseBindMatrices),root=nodes[i].parent;
   const bones=skin.joints.map((j,k)=>({node:nodes[j],bind:new T.Matrix4().fromArray(inv,k*16)}));
   const chunks=g.meshes[n.mesh].primitives.map(p=>{
    const a=p.attributes;
    return {name:g.materials[p.material].name,info:inkFor(p.material),pos:get(a.POSITION),nor:get(a.NORMAL),
     uv:get(a.TEXCOORD_0),idx:get(p.indices),j:get(a.JOINTS_0),w:get(a.WEIGHTS_0)}
   });
   const feet=bones.filter(b=>b.node.name.includes('_Foot.'));
   actors.push({name:n.name,key:n.name,side:root.position.x,lag:-root.position.z,feet,bones,chunks,tiers:[],
    palette:new Float32Array(16*bones.length),pose:new T.Group(),x:0,y:0,s:0,avoid:0});
   root.position.set(0,0,0)
  });
  const patsy=actors.find(a=>a.name==='Patsy');
  if(!patsy||actors.length!==5||actors.some(a=>a.bones.length>26||a.feet.length!==2))throw Error('Unexpected high road cast');
  const mixer=new T.AnimationMixer(scene);
  function action(name){
   const clip=g.animations.find(a=>a.name===name);
   const tracks=clip.channels.map(({target,sampler})=>{
    const s=clip.samplers[sampler],q=target.path==='rotation',Track=q?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
    return new Track(nodes[target.node].uuid+'.'+(q?'quaternion':target.path==='translation'?'position':'scale'),
      get(s.input),get(s.output),s.interpolation==='STEP'?T.InterpolateDiscrete:T.InterpolateLinear)
   });
   const a=mixer.clipAction(new T.AnimationClip(name,-1,tracks)).play();
   a.paused=true;return a
  }
  const ride=action('HorselessRide'),idle=action('Idle');
  // Decode only surface colours. These are shared between all five costumes.
  const decoded=await Promise.all([...maps].map(async ([index,key])=>{
   const im=g.images[index],v=g.bufferViews[im.bufferView];
   const blob=new Blob([new Uint8Array(bytes,start+(v.byteOffset||0),v.byteLength)],{type:im.mimeType});
   return [key,{...await decode(blob),repeat:true}]
  }));
  for(const [k,tex] of decoded)textures[k]=tex;
  return {actors,patsy,scene,mixer,ride,idle}
 }
 function load(){
  if(party||pending||performance.now()<retryAt)return pending;
  pending=fetch('Horseless-Knights.glb'+'?v=aldren').then(r=>{
   if(!r.ok)throw Error('Knights '+r.status);return r.arrayBuffer()
  }).then(bytes=>unpack(bytes)).then(result=>party=result).catch(e=>{
   retryAt=performance.now()+15000;console.warn('Castle road procession unavailable',e)
  }).finally(()=>{pending=null});
  return pending
 }
 function place(a,dt,p){
  const {s,dir}=run,narrow=seaSmooth((s-492)/17);
  // Stagger into three ranks before the bridge posts, or when passing a
  // traveller on the climb, so the leader can step aside without clipping.
  const rank=Math.round(Math.abs(a.side)/.78);
  const extra=rank*.74*Math.max(narrow,seaSmooth((11-Math.abs(s-p.s))/7));
  const station=s-dir*(a.lag+extra);
  const slope=(roadX(station+1)-roadX(station-1))*.5,unit=1/Math.hypot(1,slope);
  const x=roadX(station),off=-dir*a.side*(1-.22*narrow);
  const playerSide=(p.x-x-(p.s-station)*slope)*unit;
  const room=seaSmooth((6-Math.abs(p.s-station))/4);
  const spread=off<playerSide?-1:1;
  const move=room*spread*Math.max(0,(p.mounted?1.02:.79)-Math.abs(off-playerSide));
  a.avoid+=(move-a.avoid)*(1-Math.exp(-dt*6));
  const gap=2.57-1.18*narrow;
  const lateral=clamp(off+a.avoid,-gap,gap)*unit;
  a.x=x+lateral;a.s=station-lateral*slope;
  a.y=floorLevel(a.x,a.s);
  if(a.s<510){
   // Follow the planted boot up and down the incline. Crossfade at toe-off.
   const left=a.feet[0].node.matrixWorld.elements,right=a.feet[1].node.matrixWorld.elements;
   const w=seaSmooth(.5+(right[13]-left[13])*6);
   const footX=(w*left[12]+(1-w)*right[12])*dir*unit;
   const footZ=(w*left[14]+(1-w)*right[14])*dir*unit;
   a.y=floorLevel(a.x-footX+slope*footZ,a.s+slope*footX+footZ)
  }
  a.pose.position.set(a.x,a.y,-a.s);
  a.pose.rotation.y=Math.atan2(dir*slope,-dir);
  a.pose.updateMatrixWorld(true)
 }
 function update(dt,p){
  if(visitor!==p){visitor=p;run=null}
  if(p.x<1770||p.x>1955||p.s<339||p.s>603){run=null;return}
  if(mode!=='play'||document.hidden||concert||p.tavern||p.eagle||voyage||offshore||combat)return;
  const lateral=Math.abs(p.x-roadX(p.s));
  if(lateral>43){run=null;return}
  if(!primed&&opts.sound&&begun&&ac){for(const k of clops)warmEffect(k);primed=true}
  warmLines();
  if(!party){load();return}
  if(!run){
   if(p.s<444||p.s>558||lateral>(p.s>509?2.7:5.4))return;
   // Meet the player head on, including when returning from the palace.
   const dir=p.s>532?1:-1;
   const lead=globalThis.location?.search==='?palace'?9.5:16;
   run={dir,s:dir>0?495:Math.max(493,Math.min(554,p.s+lead)),clock:0,rest:0,age:0};
   for(const a of party.actors)a.avoid=0
  }
  // Leaving the high road rearms the encounter. Staying on the bridge
  // should never cause a second party to appear as the first walks away.
  if(run.passed||Math.abs(run.s-p.s)>106){run.passed=true;return}
  const {scene,mixer,actors,ride,idle,patsy}=party;
  const old=run.clock;
  run.age+=dt;
  if(run.s<=389||run.s>=565)run.rest+=dt;
  else{
   const slope=(roadX(run.s+1)-roadX(run.s-1))*.5;
   const step=dt*1.16;
   run.clock+=step;
   run.s+=run.dir*.85*step/Math.hypot(1,slope)
  }
  const blend=seaSmooth(run.rest/.38);
  ride.time=run.clock%ride.getClip().duration;ride.weight=1-blend;
  idle.time=run.rest%idle.getClip().duration;idle.weight=blend;
  mixer.update(0);scene.updateMatrixWorld(true);
  for(const a of actors)place(a,dt,p);
  // The group GLB offsets Patsy's one-second clap cycle by 12 frames.
  // Cross the contacts at .10 and .60, even on a frame straddling the loop.
  const contact=t=>Math.floor((t+.4)*2+1e-8),hit=contact(run.clock);
  if(hit!==contact(old)&&opts.sound&&begun&&opts.fxGain!==0){
   localSound(patsy,clops[(hit-1)%4],.69,34)
  }
  if(!run.spoke&&p.hp>0&&!run.rest&&run.age>.6&&lateral<2.9&&
     (p.s-run.s)*run.dir>2.5&&Math.hypot(p.x-roadX(run.s),p.s-run.s)<(p.mounted?6.5:5.65)&&
     !p.attack&&!p.dodge&&!p.flight&&!p.traverse&&!p.launch&&!p.dive&&!p.swimming&&!p.guard&&
     !rideTransition&&!descent&&!encounter&&!film&&!globalThis.guardianChapter?.busy)beginExchange(p)
 }
 // This exchange runs on the existing story clock. No campaign ID, quest
 // transition, checkpoint, or changes to the player's mount and position.
 const lines=[
  [.78,2.57,'Ediseu','ედისეუ','Who are you people?','თქვენ ვინ ხართ?'],
  [2.74,7.02,'Sir Aldren','სერ ალდრენი','Sir Aldren and his knights. Our horses need a rest.','სერ ალდრენი და მისი რაინდები. ცხენები უნდა დავასვენოთ.'],
  [7.26,8.83,'Ediseu','ედისეუ','What horses?','რომელი ცხენები?']
 ];
 const answer=9.02,finish=12.52;
 const voiceKeys=['knights-0','knights-aldren','knights-2'],audioCache=[];
 function warmLines(){
  if(opts.sound&&opts.dub===0&&!audioCache.length&&typeof Audio!=='undefined'){
   for(const key of voiceKeys){
    const clip=new Audio('audio/dialogue/en/'+key+'.mp3');
    clip.preload='auto';audioCache.push(clip)
   }
  }
 }
 function beginExchange(p){
  run.spoke=true;
  const leader=party.actors.find(a=>a.name==='Aldren');
  const yaw=Math.atan2(leader.x-p.x,leader.s-p.s);
  const hero=filmActor(actor('ediseu'),p.x,p.s,-yaw);
  Object.assign(hero,{stow:.64,mounted:!!p.mounted,coat:p.coat});
  // Sample just the coconut-bearing arms from the actual riding action.
  const arms=[];
  for(const {node} of party.patsy.bones){
   if(!/_(UpperArm|Forearm|Hand)\./.test(node.name))continue;
   const track=party.ride.getClip().tracks.find(t=>t.name===node.uuid+'.quaternion');
   arms.push({node,at:track.createInterpolant()})
  }
  const q=encounter={time:0,yaw,leader,hero,arms,hits:0,line:-1,oldID:sceneID,
   frame:encounterFrame,end:finishEncounter,cast:[hero]};
  // Bind only during this encounter. The normal keyboard, controller and
  // touch skip paths all arrive at finishEncounter through nextScene.
  encounterFrame=exchangeFrame;finishEncounter=endExchange;sceneID=-34;
  silence();screen('story');document.body.classList.add('knight-scene');
  $('vow').hidden=$('royalPortrait').hidden=true;
  $('chapter').textContent=$('story').querySelector('h2').textContent='';
  $('backdrop').style.cssText='background:#030405';
  q.caption=$('story').querySelector('p');
  q.speaker=document.createElement('strong');q.words=document.createElement('span');
  q.caption.replaceChildren(q.speaker,q.words);q.caption.setAttribute('aria-live','polite');
  const key=typeof padState!=='undefined'&&padState.style?padHint('✕','A','Enter'):touch?'':'Enter';
  $('next').textContent=L('Skip','გამოტოვება')+(key?' · '+key:'');
  cinematicBars(1,0,0,0);last=performance.now()
 }
 function endExchange(){
  const q=encounter;
  encounter=null;sceneID=q.oldID;
  encounterFrame=q.frame;finishEncounter=q.end;
  q.caption.removeAttribute('aria-live');q.caption.replaceChildren();
  silence();resume()
 }
 function exchangePose(q,t){
  const {ride,idle,mixer,scene,actors,patsy}=party;
  const standing=gesture(t,0,.46,finish-.46,finish);
  ride.time=run.clock%ride.getClip().duration;ride.weight=1-standing;
  idle.time=t%idle.getClip().duration;idle.weight=standing;mixer.update(0);
  const line=lines[q.line],u=line?clamp((t-line[0])/(line[1]-line[0]),0,1):0;
  const speech=gesture(u,0,.05,.8,.94)*(.56+.32*sin(15*t)+.12*sin(26*t));
  const hero=q.hero.beat,question=q.line===2,look=gesture(t,7.08,7.53,8.1,8.95);
  hero.speech=question||q.line===0?speech:0;
  hero.turn=look*.28*cos((t-7.36)*4.8)+.2*gesture(t,8.91,9.49,11.92,12.28);
  hero.nod=.056*hero.speech+.13*look+.16*gesture(t,11.45,11.78,11.96,12.38);
  hero.lift=question?.8*gesture(u,0,.25,.56,.98):.32*gesture(t,.86,1.33,1.61,2.3);
  hero.lean=.068*hero.lift;
  // Keep additive head turns out of the mixer's cached idle transforms.
  const restore=[];
  function pose(node){restore.push([node,node.quaternion.clone()]);return node}
  const reveal=gesture(t,8.72,9.34,11.55,12.2),demo=t-answer;
  for(const a of actors){
   const head=a.bones.find(b=>b.node.name.endsWith('_Head')).node;
   const face=Math.atan2(player.x-a.x,a.s-player.s)-a.pose.rotation.y;
   const glance=clamp(Math.atan2(sin(face),cos(face)),-.42,.42);
   const leader=a===q.leader;
   pose(head).rotateY(standing*glance+reveal*(a===patsy?.05:-.47));
   if(leader){
    head.rotateX(.072*(q.line===1?speech:0)+.105*gesture(t,4.37,4.69,4.96,5.36));
    const arm=a.bones.find(b=>b.node.name.endsWith('_Forearm.R')).node;
    pose(arm).rotateX(-.32*gesture(t,3.36,4.05,4.84,5.62))
   }
   if(a===patsy)head.rotateX(.17*gesture(demo,0,.23,1.91,2.29)-.115*gesture(demo,2.23,2.44,2.89,3.22))
  }
  // Show a contact frame even when the display skips over the tiny
  // interval in which both shells touch. The next frame stays on time.
  const hits=clamp(Math.floor((demo*1.04+.16)*2),0,5),strike=hits>q.hits;
  const clap=strike?1:gesture(demo,0,.25,2.3,2.55);
  if(clap){
   const target=new T.Quaternion(),phase=strike?(hits%2?.1:.6):(demo*1.04+.76)%1;
   for(const arm of q.arms)pose(arm.node).quaternion.slerp(target.fromArray(arm.at.evaluate(phase)),clap)
  }
  scene.updateMatrixWorld(true);
  for(const [node,rotation] of restore)node.quaternion.copy(rotation);
  // Five hoofbeats. Each is at the same .10/.60 hand contact as the ride.
  if(strike){
   q.hits=hits;
   if(opts.sound&&begun&&opts.fxGain!==0)localSound(patsy,clops[(hits-1)%4],.82,34);
   q.speaker.textContent=L('Patsy','პეტსი');
   q.words.textContent=L('Clop. ','თქა. ').repeat(hits).trim()
  }
 }
 function exchangeFrame(dt){
  const q=encounter;
  if(dt<=0||document.hidden)return;
  if(q.time>=answer-.5&&q.time<answer+2.5)dt=Math.min(dt,.24);
  // A late voice may hold its shot briefly. Never let a stalled file
  // prevent the scene completing in subtitle-only or offline play.
  const prev=lines[q.line];
  if(prev&&q.time+dt>=prev[1]&&q.sample&&voice===q.sample&&!voice.ended&&!voice.error&&q.wait<.8){
   q.wait+=dt;dt=Math.max(0,prev[1]-.001-q.time)
  }
  now+=dt;const t=q.time+=dt;
  if(t>=finish){endExchange();paintWorld(Math.min(dt,.05));return}
  const i=lines.findIndex(([start,end])=>t>=start&&t<end);
  if(i!==q.line){
   q.line=i;q.wait=0;silence();q.sample=null;
   if(i>=0){
    const [, ,en,ka,words,translation]=lines[i];
    q.speaker.textContent=L(en,ka);q.words.textContent=L(words,translation);
    if(opts.dub===0&&opts.dialogueGain!==0)q.sample=playLine(voiceKeys[i],'travel')
   }else q.speaker.textContent=q.words.textContent=''
  }
  exchangePose(q,t);
  const line=lines[i],opacity=line?seaSmooth((t-line[0])/.09)*seaSmooth((line[1]-t)/.1):q.hits?1-seaSmooth((t-11.35)/.2):0;
  cinematicBars(1,Math.max(1-seaSmooth(t/.24),seaSmooth((t-finish+.23)/.23)),0,opacity);
  const focal=F,road=-q.leader.pose.rotation.y;
  F=Math.min(F,W*.88);
  try{
   // Stay to one side of the action axis for the reverse angles. Cut to
   // the shells before the first clop, then hold the silent reaction.
   const reverse=t>=.68&&t<2.65||t>=7.13&&t<answer||t>=11.57;
   if(reverse){
    const reaction=t>=11.57;
    frameWorld(q.hero.x,q.hero.s,q.yaw+pi-.28,reaction?1.49:1.94,-.14,
     (q.hero.mounted?2.21:1.61)+(reaction?.055:0),.48,.12)
   }else{
    if(t<.68)frameWorld(q.leader.x,q.leader.s,road,3.77,0,1.54,.41,.12);
    else if(t<answer)frameWorld(q.leader.x,q.leader.s,road+.14,2.42-.32*seaSmooth((t-2.65)/4),.13,1.54,.48,.12);
    else frameWorld(party.patsy.x,party.patsy.s,road+.13,1.82-.23*seaSmooth((t-answer)/2.4),.03,1.38,.48,.12);
    draw()
   }
   characterPass(reverse?q.cast:[],Math.min(dt,.1))
  }finally{F=focal}
 }
 function visible(){
  if(mode==='story')return !!encounter&&encounterFrame===exchangeFrame;
  return !!(run&&!run.passed&&mode==='play'&&visitor===player&&!player.tavern&&!player.eagle&&!voyage&&!offshore&&!concert&&!combat)
 }
 function shadows(){
  if(!visible())return 0;
  let n=0;
  for(const a of party.actors){
   const d=Math.hypot(a.x-viewX,a.s-viewS);
   if(d>=28)continue;
   const j=n++*4;
   desertOccluders[j]=a.x;desertOccluders[j+1]=-a.s;desertOccluders[j+2]=a.y+.58;desertOccluders[j+3]=.57;
   desertShadeAxes[j]=1;desertShadeAxes[j+1]=desertShadeAxes[j+2]=0;desertShadeAxes[j+3]=1-seaSmooth((d-20)/8)
  }
  return n
 }
 function draw(){
  if(!visible())return;
  const oldFade=stageFade,base=cam.y;
  try{
   for(const a of party.actors){
    const q=locationOf(a,view);
    if(q.s<-.5||Math.abs(q.x)>Math.max(0,q.s)*W/(2*F)+1)continue;
    const d=Math.hypot(q.x,q.s);
    if(d>71||d<.63)continue;
    stageFade=Math.max(oldFade,1-seaSmooth(run.age/.55),seaSmooth((d-56)/15),1-seaSmooth((d-.63)/.9));
    const tier=mode==='story'&&d<3?0:gpu?(d<14?0:d<32?1:2):(d<9?1:2);
    for(let j=0;j<a.bones.length;j++){
     const bone=a.bones[j];matrix.multiplyMatrices(bone.node.matrixWorld,bone.bind).toArray(a.palette,j*16)
    }
    if(!gpu&&q.s>.5&&base>a.y&&stageFade<.6){
     cam.y=base-a.y;shadow(q.x,q.s,.54,.64);cam.y=base
    }
    for(const part of castTier(a,tier)){
     if(!gpu)softwareSkin(part,a.palette);
     part.o.matrixWorld.copy(a.pose.matrixWorld);drawGeometry(part.o,true,0)
    }
   }
  }finally{stageFade=oldFade;cam.y=base}
 }
 return {update,shadows,draw,unpack,load}
})();

// Keep the signed Windows v126 resources intact. Install the encounter in the
// browser's existing play, dynamic actor and ground-shadow passes only.
{
 const advanceWorld=tickEnvironment,drawActors=drawLife,projectShadows=canopyShadows;
 tickEnvironment=function(dt,p){advanceWorld(dt,p);horselessKnights.update(dt,p)};
 drawLife=function(dt){drawActors(dt);horselessKnights.draw()};
 canopyShadows=function(x,s){return projectShadows(x,s)||horselessKnights.shadows()}
}
