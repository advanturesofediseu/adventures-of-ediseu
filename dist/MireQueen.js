// The mire has a single immortal spirit. Keep her cutscene and gameplay on
// the same model, even when coming back across the causeway on horseback.
const mireQueen=(()=>{
 const key='Tkashmafa',duration=6.8,placement=new T.Group(),palm=new T.Vector3();
 let model=null,loading=null,retryAt=0,sound=null;
 // The field renderer has room for 26 joint matrices per draw. Keep every
 // finger and tress by addressing only the bones used by each piece. Split
 // at triangle boundaries if a piece (the two hands) needs another palette.
 function partition(part){
  const {idx,j,w}=part,parts=[];
  let map=new Map(),first=0;
  function submit(end){
   const joints=[...map.keys()],ids=new Uint8Array(j.length);
   for(let k=0;k<j.length;k++)if(w[k])ids[k]=map.get(j[k])??0;
   parts.push({...part,j:ids,idx:idx.subarray(first,end),joints});
   first=end;map.clear()
  }
  for(let i=0;i<idx.length;i+=3){
   const before=map.size;
   for(let k=i;k<i+3;k++){
    const offset=idx[k]*4;
    for(let h=offset;h<offset+4;h++)if(w[h]&&!map.has(j[h]))map.set(j[h],map.size)
   }
   if(map.size<=26)continue;
   for(const [id,slot] of map)if(slot>=before)map.delete(id);
   submit(i);i-=3
  }
  submit(idx.length);
  return parts
 }
 function prepare(m){
  m.chunks=m.chunks.flatMap(partition);
  const parts=castTier(m,0);
  for(let i=0;i<parts.length;i++){
   const part=parts[i],g=part.o.geometry,c=m.chunks[i];
   part.bones=c.joints.map(j=>m.bones[j]);
   part.palette=g.userData.skeleton.palette=new Float32Array(part.bones.length*16);
   if(c.dye){
    // Store the constant colour in the material for the software renderer,
    // and the variation about it per vertex for the hardware renderer.
    const rgb=new Float32Array(c.pos.length),peak=[1,1,1];
    for(let j=0;j<c.dye.length;j+=4)for(let k=0;k<3;k++)peak[k]=Math.max(peak[k],c.dye[j+k]);
    part.o.userData.ink.tint=peak.reduce((t,v)=>t*256+Math.round(255*Math.pow(v/65535,1/2.2)),0);
    for(let j=0;j<rgb.length;j+=3)for(let k=0;k<3;k++)
     rgb[j+k]=Math.pow(c.dye[j/3*4+k]/peak[k],1/2.2)-1;
    g.setAttribute('dye',new T.BufferAttribute(rgb,3))
   }
  }
  m.hands=['Hand.L','Hand.R'].map(name=>m.root.getObjectByName(name));
  if(!m.hands.every(Boolean)||!m.spell||m.spell.duration!==2)throw Error('Missing mire animation');
  m.parts=parts;return m
 }
 function warm(){
  if(model||loading||performance.now()<retryAt)return loading;
  if(!sound&&typeof Audio!=='undefined'){
   sound=new Audio('audio/fx/mire-rise.mp3');sound.preload='auto'
  }
  const lite=!gpu||touch||sceneDetail()<2;
  const read=async low=>{
   const res=await fetch(low?'Tkashmafa-Lite.glb':'Tkashmafa.glb');
   if(!res.ok)throw Error('Mire model '+res.status);
   return prepare(await readCast(key,await res.arrayBuffer()))
  };
  loading=read(lite).catch(err=>{if(lite)throw err;return read(true)})
   .then(m=>{model=m}).catch(err=>{
    retryAt=performance.now()+20000;console.warn('Using resident swamp spirit',err)
   }).finally(()=>{loading=null});
  return loading
 }
 // Release is at frame 24 of 48. The first second is an idle hover.
 // At the exact release event the old cast count still identifies the
 // firing hand. The next simulation tick starts the other hand's recovery.
 function pose(a){
  const intro=a.revealTime!=null,t=intro?a.revealTime:a.elapsed;
  const casting=intro?t>=4.7:t>=1;
  const phase=intro?t-4.7:(t-1)%2;
  sampleCastClip(model,casting?model.spell:model,casting?phase:t);
  const lift=seaSmooth((a.appearance-.24)/.79);
  const glide=a.running||0;
  const size=1.22*(.91+.09*lift);
  placement.scale.setScalar(size);
  placement.position.set(a.x,queenGround(a)+.19+.049*sin(2.6*t)+.08*glide-2.84*(1-lift),-a.s);
  placement.rotation.set(.065*glide,pi+a.angle,.022*glide*sin(3*t),'YXZ');
  placement.updateMatrixWorld(true);
  model.root.updateMatrixWorld(true);
  const hand=model.hands[a.casts%2];
  palm.set(0,.069,.012).applyMatrix4(hand.matrixWorld).applyMatrix4(placement.matrixWorld);
  const h=a.hand??={};h.x=palm.x;h.s=-palm.z;h.y=palm.y;
  a.charge=intro?gesture(t,4.77,5.68,5.74,6.15):seaSmooth((t-2*a.casts-1.08)/.85)
 }
 function draw(a){
  pose(a);
  for(const part of model.parts){
   for(let i=0;i<part.bones.length;i++){
    const {node,bind}=part.bones[i];
    castMatrix.multiplyMatrices(node.matrixWorld,bind).toArray(part.palette,i*16)
   }
   if(!gpu)softwareSkin(part,part.palette);
   part.o.matrixWorld.copy(placement.matrixWorld);
   drawGeometry(part.o,true,a.hurt||0)
  }
 }
 function labels(){
  $('story').querySelector('p').textContent=L('Tkashmafa','ტყაშმაფა');
  const key=typeof padState!=='undefined'&&padState.style?padHint('✕','A','Enter'):touch?'':'Enter';
  $('next').textContent=L('Skip','გამოტოვება')+(key?' · '+key:'')
 }
 function audio(q){
  if(!sound||!q.started)return;
  if(!begun||!opts.sound||document.hidden||opts.fxGain===0){sound.pause();return}
  sound.volume=.86*(opts.fxGain??1);
  if(sound.paused&&q.time<duration-.12){
   sound.currentTime=q.time;
   sound.play().catch(()=>{})
  }
 }
 function begin(p){
  if(p.mireSeen||p.flight||p.traverse||p.dive||p.launch||rideTransition||encounter||
    film||descent||combat||globalThis.guardianChapter?.busy||mode!=='play')return false;
  const a=p.spirit;
  // A jump may cross the boundary. Never interrupt a spell already in flight.
  if(a.elapsed>.8||a.bolts.length)return false;
  const yaw=Math.atan2(a.x-p.x,a.s-p.s);
  encounter={mire:true,oldID:sceneID,queen:a,cast:[a],yaw,time:0,wait:0,started:false};
  sceneID=-35;
  silence();screen('story');document.body.classList.add('mire-reveal');
  $('vow').hidden=$('royalPortrait').hidden=true;
  $('chapter').textContent=$('story').querySelector('h2').textContent='';
  $('backdrop').style.cssText='background:#030405';
  labels();cinematicBars(1,1,0,0);last=performance.now();
  return true
 }
 function finish(q){
  if(encounter!==q)return;
  sound?.pause();
  const a=q.queen;
  delete a.revealTime;
  a.appearance=2;a.charge=0;
  player.mireSeen=true;
  encounter=null;sceneID=q.oldID;lastDraw=now;lastHud=-100;
  resume();mireWarning(player);
  announce(L('Tkashmafa is immortal · Escape the mist','ტყაშმაფა უკვდავია · დატოვე ნისლი'),2.65)
 }
 function frame(q,dt){
  if(dt<=0||document.hidden)return;
  // A cold-load visit gets a brief hold before the rising mist. A missing
  // download still leaves the resident mesh, a skippable scene and combat.
  if(!q.started){
   if(!model&&loading&&(q.wait+=dt)<1.55)return;
   q.started=true;audio(q)
  }
  const t=q.time+=dt,a=q.queen;now+=dt;
  if(t>=duration){finish(q);paintWorld(Math.min(.05,dt));return}
  a.revealTime=t;
  a.appearance=t*.73;
  const floor=queenGround(a)-floorLevel(a.x,a.s);
  const original=F;
  try{
   // Frame relative to the Queen and the actual pool surface. No travel
   // or story actors are teleported for the reverse or the close shot.
   const ratio=Math.min(1,W/H/1.24);
   const wide=seaSmooth(t/2.85),close=seaSmooth((t-2.85)/1.85),reach=seaSmooth((t-4.7)/1.65);
   let bearing=q.yaw,dist,eye;
   if(t<2.85){
    F=H*.97*ratio;dist=4.85-.86*wide;
    eye=.95+.49*wide;bearing+=.075-.085*wide
   }else if(t<4.7){
    F=H*1.59*ratio;dist=1.91-.25*close;
    eye=2.28+.045*close;bearing+=-.28+.22*close
   }else{
    F=H*1.18*ratio;dist=2.45+.93*reach;
    eye=1.98-.17*reach;bearing+=.38-.23*reach
   }
   // Her first appearance can be anywhere in the marsh. Keep moving
   // shots clear of tree trunks, tightening the lens to retain framing.
   const obs=cameraCandidates(a.x,a.s,dist+1);
   const end={};
   const open=()=>{
    end.x=a.x-dist*sin(bearing);end.s=a.s-dist*cos(bearing);
    return freeLine(a,end,.14,obs)
   };
   if(!open()){
    bearing=q.yaw;
    const reach=dist;
    while(dist>1.5&&!open())dist-=.16;
    F*=dist/reach
   }
   frameWorld(a.x,a.s,bearing,dist,0,eye+floor,.5,.98);
   characterPass(q.cast,Math.min(.05,dt));queenGlow(a);
   const pulse=gesture(t,5.62,5.8,5.83,6.47);
   if(pulse&&a.hand){
    const pt=locationOf(a.hand,viewTkashmafa0),scale=F/Math.max(.3,pt.s);
    ctx.save();ctx.globalCompositeOperation='screen';
    halo(W*.5+pt.x*scale,cam.hz+(cam.y-a.hand.y)*scale,scale*(.6+2*(t-5.62)),'#94ffb3',.61*pulse);
    ctx.restore()
   }
   cinematicBars(1,Math.max(1-seaSmooth(t/.36),seaSmooth((t-6.39)/.41)),0,gesture(t,1.6,2.24,5.84,6.28))
  }finally{F=original}
 }
 return {warm,begin,frame,finish,labels,audio,pose,draw,get ready(){return !!model}}
})();
