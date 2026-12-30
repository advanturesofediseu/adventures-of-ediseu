// Distances use world metres. The rig uses centimetres before breed scaling.
const catTuning = {
 roamRadius: 46,       // metres from the home anchor during free roaming
 strideSpeed: 1,       // cadence multiplier
 tailStiffness: 136,   // angular spring (s^-2)
 tailDamping: 20,      // angular damping (s^-1)
 purrVolume: .105,     // maximum gain per nearby voice
 purrDistance: 4.5     // inaudible beyond this distance in metres
};
const catMotion = (()=>{
 const tune=catTuning, tau=2*Math.PI;
 const lerp=(a,b,k)=>a+(b-a)*k, ease=(rate,dt)=>1-Math.exp(-rate*dt);
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const segmentCount=6;
 function attach(a,scale){
  const state=a.motion={
   unit:.011*scale,phase:0,stride:.47,moving:0,trot:0,run:0,sit:0,prowl:0,alert:0,
   focus:0,grip:0,rest:0,compression:0,flight:0,neck:a.yaw,shoulders:a.yaw,hips:a.yaw,turn:0,breath:0,purr:0,
   lastX:a.x,lastS:a.s,lastY:a.y,lastYaw:a.yaw,
   paws:Array.from({length:4},(_,i)=>({front:!!(i%2),side:i<2?-1:1,
     x:a.x,s:a.s,startX:a.x,startS:a.s,planted:false,valid:false,forward:0,up:0,sideways:0})),
   tail:Array.from({length:segmentCount},()=>({pitch:0,yaw:0,vp:0,vy:0}))
  };
  for(let i=0;i<segmentCount;i++)state.tail[i].pitch=i?0:-.61
 }
 // Fix the contact in world space during stance. At a walk the next
 // ipsilateral hind contact aims at the print left by the forepaw.
 function stepPaw(a,m,i,span,duty){
  const p=m.paws[i],side=p.side,fore=p.front;
  let offset=(side>0?.5:0)+(fore?0:.25+.25*m.trot);
  offset=lerp(offset, (side>0?.087:0)+(fore?0:.5),m.run);
  const cycle=(m.phase+offset)%1, swing=clamp((cycle-duty)/(1-duty),0,1);
  const k=sin(a.yaw),c=cos(a.yaw),u=m.unit;
  const lateral=side*5.6*u,along=(fore?14:-18)*u;
  const neutralX=a.x+c*lateral+k*along,neutralS=a.s+k*lateral-c*along;
  const reach=span*duty*.5;
  if(!p.valid||m.moving<.05){
   p.x=p.startX=neutralX;p.s=p.startS=neutralS;p.valid=true;p.planted=false;p.hasPrint=false
  }
  if(cycle<duty){
   if(!p.planted){
    p.x=neutralX+k*reach;p.s=neutralS-c*reach;
    if(!fore&&m.trot<.4&&m.moving>.3){
     const print=m.paws[i+1];
     if(print.hasPrint&&Math.hypot(print.printX-p.x,print.printS-p.s)<.095){
      p.x=print.printX;p.s=print.printS
     }
    }
    p.printX=p.x;p.printS=p.s;p.hasPrint=m.moving>.2;p.planted=true
   }
  }else{
   if(p.planted){p.startX=p.x;p.startS=p.s;p.planted=false}
   const blend=.5-.5*cos(pi*swing),lead=reach+span*(1-cycle);
   p.x=lerp(p.startX,neutralX+k*lead,blend);p.s=lerp(p.startS,neutralS-c*lead,blend)
  }
  const dx=p.x-neutralX,ds=p.s-neutralS;
  p.forward=clamp((dx*k-ds*c)/u,-16,16)*m.moving;
  p.sideways=clamp((dx*c+ds*k)/u,-3.5,3.5)*m.moving;
  const lift=sin(pi*swing);
  p.up=m.moving*(3.1+1.9*m.trot+4.2*m.run-1.3*m.prowl)*lift*lift
 }
 function tail(m,t,dt,happy){
  // Use absolute tangent targets, then convert to relative joint angles in pose().
  const high=Math.max(m.moving,happy)*(1-m.run)*(1-m.prowl);
  const idle=(1-m.moving)*(1-happy), twitch=Math.pow(Math.max(0,cos(1.3*t)),18)*sin(9*t);
  const lean=clamp(m.turn*.115,-.68,.68);
  const count=Math.max(1,Math.ceil(dt*120)),h=dt/count;
  for(let n=0;n<count;n++)for(let i=0;i<segmentCount;i++){
   const q=m.tail[i],f=i/(segmentCount-1),parent=m.tail[i-1];
   const upright=1.04+.55*sin(f*pi)-1.03*f**5;
   const low=-.73+.91*f*f+.055*sin(t*2-f*3);
   let pitch=idle*low+high*upright + m.prowl*(-.92*(1-f)**2+.08*sin(t*2-4*f)) - .09*m.run;
   let yaw=idle*(1.93*f+.17*sin(1.1*t-f)+twitch*f**5*.4)
     +high*(.29*sin(tau*m.phase-f*2-.93)+.18*sin(2*t)+.67*f**4)
     +m.prowl*.2*sin(t*1.76-3*f) +lean*(.55+.86*f)+.1*m.run*sin(tau*m.phase-2*f);
   if(m.rest){
    // Let the sleeping cat's tail slip down the side of the bough.
    pitch=lerp(pitch,-.22-1.14*seaSmooth((f-.14)*2.8)+.14*sin(t*1.2)*f,m.rest);
    yaw=lerp(yaw,1.06+.49*f+.17*sin(2*t)*f,m.rest)
   }
   pitch=lerp(pitch,.09+.1*sin(4*t-f*3),m.grip);
   pitch=lerp(pitch,-.29+.1*sin(7*t-3*f),m.flight);
   yaw=lerp(yaw,.21*sin(6*t-2*f),m.grip);
   if(parent){
    pitch=lerp(pitch,parent.pitch,.19);
    yaw=lerp(yaw,parent.yaw,.22)
   }
   const spring=tune.tailStiffness/(1+.63*f);
   q.vp+=(spring*(pitch-q.pitch)-tune.tailDamping*q.vp)*h;
   q.vy+=(spring*(yaw-q.yaw)-tune.tailDamping*q.vy)*h;
   q.pitch+=q.vp*h;q.yaw+=q.vy*h
  }
 }
 function tick(a,p,v,dt,d){
  const m=a.motion,t=a.time,dist=Math.hypot(a.x-m.lastX,a.s-m.lastS,a.treeState==='climb'?a.y-m.lastY:0);
  m.lastY=a.y;m.rest=a.rest||0;m.grip=a.grip||0;m.compression=a.spring||0;
  const jump=a.treeState==='leap'?clamp(a.treeTime/.87,0,1):0;
  m.flight=seaSmooth(jump/.18)*seaSmooth((1-jump)/.27);
  m.focus+=((a.watch?1:0)-m.focus)*ease(7,dt);
  const speed=(1-.8*m.grip)*dist/Math.max(dt,1e-5),going=speed>.01;
  const follow=v?.phase==='trail',pet=v?.phase==='stroke'||v?.phase==='rub';
  const rest=!a.treeState&&!going&&!v&&!a.left&&!a.path?.length;
  const watching=a.watch||pet||follow;
  m.moving+=((going?1:0)-m.moving)*ease(15,dt);
  m.trot+=(seaSmooth((speed-.93)/.83)-m.trot)*ease(10,dt);
  m.run+=(seaSmooth((speed-2.65)/1.36)-m.run)*ease(9,dt);
  m.prowl+=((a.prowling&&going&&!v?1:0)-m.prowl)*ease(8,dt);
  m.sit+=((rest&&a.timer>1&&a.restPose?1:0)-m.sit)*ease(6,dt);
  m.alert+=((watching||going?1:0)-m.alert)*ease(8,dt);
  const turn=wrap(a.yaw-m.lastYaw)/Math.max(dt,.001);
  m.turn+=(turn-m.turn)*ease(9,dt);
  m.neck+=wrap(a.yaw+clamp(m.turn*.067,-.45,.45)-m.neck)*ease(34,dt);
  m.shoulders+=wrap(a.yaw-m.shoulders)*ease(17,dt);
  m.hips+=wrap(m.shoulders-m.hips)*ease(10,dt);
  m.lastX=a.x;m.lastS=a.s;m.lastYaw=a.yaw;
  const stride=m.unit*(42.66+24*m.trot+64*m.run)/tune.strideSpeed;
  a.step+=dist/stride;m.stride=stride;m.phase=(m.phase+Math.min(.45,dist/stride))%1;
  const duty=.62-.17*m.trot-.18*m.run;
  for(let i=0;i<4;i++){
   stepPaw(a,m,i,stride,duty);
   const paw=m.paws[i];
   if(a.treeState){
    // Opposing paws reach and pull against the bark on each push.
    const reach=sin(tau*m.phase+.5*pi*(i%2)+pi*(i>1));
    paw.forward=lerp(paw.forward,reach*8+(paw.front?3:0),m.grip);
    paw.up=lerp(paw.up,3+2*cos(tau*m.phase+pi*(i>1)),m.grip);
    paw.forward+=m.rest*(paw.front?7:4.5);
    // In the air, stretch off the hind paws and reach down with
    // the forepaws. Tuck the rear legs for the last part of the drop.
    paw.forward=lerp(paw.forward,paw.front?12-6*jump:16*jump-13,m.flight);
    paw.up=lerp(paw.up,paw.front?5*(1-jump):2+6*jump,m.flight);
    paw.sideways*=(1-m.grip)*(1-m.flight)
   }
  }
  m.breath=sin(t*2.43);
  const calm=(rest||m.rest>.66)&&d<tune.purrDistance||pet||m.sit>.5;
  const intensity=calm?1:follow?.66*(1-.72*m.run):0;
  m.purr+=(intensity-m.purr)*ease(intensity?6:9,dt);
  tail(m,t,dt,pet||follow?1:0)
 }
 // Two-link leg IK. Rotate the pad back into the contact plane.
 function legs(m,r,bob,flex,shift){
  for(let i=0;i<4;i++){
   const p=m.paws[i],l=r.legs[i],fore=p.front;
   const rise=-m.rest*12-m.compression*6.4+(fore?bob+shift*p.side:bob*.56-8.2*m.sit)+flex*(fore?-.44:.52)-3.5*m.prowl;
   const hipZ=(fore?14:-14)*(1-.085*flex);
   const offset=fore?0:-4,forward=(fore?14:-14)+offset+p.forward-hipZ+(fore?0:6*m.sit);
   const down=22+rise-p.up,reach=Math.hypot(down,forward);
   const upper=Math.hypot(12,offset),lower=10,scale=Math.max(1,reach/(upper+lower));
   const d=clamp(reach/scale,3,upper+lower),axis=-Math.atan2(forward,down);
   const bend=fore?1:-1;
   const first=axis+bend*Math.acos(clamp((upper*upper+d*d-lower*lower)/(2*upper*d),-1,1));
   const second=axis-bend*Math.acos(clamp((lower*lower+d*d-upper*upper)/(2*lower*d),-1,1));
   const angle=first+Math.atan2(offset,12);
   const side=fore?r.back.position.x:r.rump.position.x;
   l.hip.position.set(l.x+side,24+rise,hipZ);
   l.hip.scale.setScalar(scale);
   l.hip.rotation.set(angle,0,Math.atan2(p.sideways-side,down),'ZXY');
   l.foot.rotation.x=second-angle;
   l.pad.rotation.x=-second;l.pad.scale.setScalar(1/scale)
  }
 }
 function pose(a,r){
  const m=a.motion,t=a.time,ph=tau*m.phase,g=m.moving;
  const shift=(1-g)*.39*sin(1.9*t)+g*.65*sin(ph),breath=m.breath;
  const flex=m.run*cos(ph-.36)*(1-m.flight)-.62*m.flight;
  const bob=(g*(.52+.51*m.trot)*sin(ph*2-.3)+1.82*m.run*sin(ph))*(1-m.flight);
  const vib=m.purr*.082*sin(tau*27*t),lean=clamp(m.turn*.026,-.175,.175);
  const front=clamp(wrap(m.shoulders-a.yaw),-.43,.43),hind=clamp(wrap(m.hips-a.yaw),-.69,.69);
  r.root.position.set(a.x,a.y,-a.s);r.root.rotation.set(a.pitch||0,a.yaw,0,'YXZ');
  r.back.position.set(shift+front*10,bob+.26*breath+vib-3.5*m.prowl,0);
  const low=m.rest*12+m.compression*6.4;
  r.back.position.y-=low;
  r.back.rotation.set(-.17*m.sit+.039*flex,front*.45,lean*.44);
  r.rump.position.set(-shift-hind*10,bob*.56-8.2*m.sit+.52*flex-3.5*m.prowl,0);
  r.rump.position.y-=low;
  r.rump.rotation.set(0,hind*.65,lean*.33);
  r.spine.scale.set(1+.012*breath,1+.016*breath+.054*flex,1-.087*flex);
  r.spine.position.y=25-.22*breath+1.42*flex-3.5*m.sit;
  r.chest.scale.set(1+.031*breath+vib*.06,1+.013*breath+vib*.038,1+.013*breath);
  r.chest.position.y=vib*1.45;
  r.head.position.set(.34*shift,40-bob*.81-.21*breath-2.1*m.sit-9*m.rest,20-1.1*flex+6*m.rest);
  r.head.rotation.set((-.06-.23*m.focus+.23*m.rest+.46*m.grip-.41*m.flight)+.06*sin(t*1.4)-r.back.rotation.x*.7,
   a.look+clamp(wrap(m.neck-a.yaw)-front*.53,-.72,.72)+(1-g)*.13*sin(t*.92),-.42*lean+.028*sin(t*1.7));
  for(let i=0;i<2;i++){
   const flick=.36*Math.pow(Math.max(0,sin(1.26*t+i*2.4)),27)*sin(19*t);
   r.ears[i].rotation.set(.13-.22*m.alert+.22*m.rest+flick,flick,(i?1:-1)*(.18*m.alert-.05))
  }
  r.gaze.scale.y=(.06+.94*seaSmooth(Math.abs(t%5-2.5)/.106))*(1-.53*m.purr)*(1-.97*m.rest);
  legs(m,r,bob,flex,shift);
  r.tail[0].position.y=28+r.rump.position.y;r.tail[0].position.x=r.rump.position.x;
  let lastP=0,lastY=0;
  for(let i=0;i<segmentCount;i++){
   const q=m.tail[i];r.tail[i].rotation.set(q.pitch-lastP,q.yaw-lastY,0,'YXZ');
   lastP=q.pitch;lastY=q.yaw
  }
 }
 return {attach,tick,pose}
})();

// One shared, seamless waveform. Only nearby purring cats own a mixer voice.
const catAudio = (()=>{
 let sample=null,context=null;
 const voices=new Map();
 function build(){
  context=ac;sample=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
  const data=sample.getChannelData(0);
  for(let i=0;i<data.length;i++){
   const phase=2*pi*i/data.length,w=32*phase+.19*sin(3*phase)+.052*sin(11*phase);
   data[i]=(.48*sin(w)+.28*sin(2*w+.21)+.18*sin(3*w)+.095*sin(5*w)+.048*sin(8*w))*(.87+.13*sin(phase*7))
  }
 }
 function stop(a,voice){
  const t=context.currentTime;
  voice.level.gain.setTargetAtTime(0,t,.049);
  voice.src.stop(t+.27);voices.delete(a)
 }
 function mute(){for(const [a,voice] of voices)stop(a,voice)}
 function update(a,p,d){
  const m=a.motion,tune=catTuning;
  let voice=voices.get(a);
  const k=m.purr*(1-seaSmooth(d/tune.purrDistance));
  if(k<.003||!begun||!opts.sound||mode!=='play'||document.hidden||p.eagle||p.tavern||!ac?.createBuffer){
   if(voice)stop(a,voice);
   return
  }
  if(!voice){
   if(context!==ac)build();
   const src=ac.createBufferSource(),level=ac.createGain(),pan=ac.createStereoPanner?.();
   src.buffer=sample;src.loop=true;src.playbackRate.value=.92+.018*a.id;
   level.gain.value=0;src.connect(level);level.connect(pan||mix);if(pan)pan.connect(mix);
   src.onended=()=>{src.disconnect();level.disconnect();pan?.disconnect()};
   src.start(0,a.time%1);voice={src,level,pan};voices.set(a,voice)
  }
  const lateral=(a.x-p.x)*cos(heading)-(a.s-p.s)*sin(heading);
  voice.pan?.pan.setTargetAtTime(clamp(lateral/Math.max(1,d),-.9,.9),ac.currentTime,.065);
  voice.level.gain.setTargetAtTime(tune.purrVolume*k*(.77+.23*m.breath),ac.currentTime,.052)
 }
 function outOfRange(a){const voice=voices.get(a);if(voice)stop(a,voice)}
 return {update,mute,outOfRange}
})();

// Village cats. Home positions and behaviour use their own random stream so
// the population doesn't change campaign, loot or wildlife random sequences.
const villageCats=(()=>{
 const all=[],slots=new Uint8Array(16);
 const designs=[
  ['Bengal · scout',0xd89243,0x432717,0xf3d7a4,0x83ca52,1],
  ['Bengal · courier',0xdd9c54,0x48271a,0xffdfae,0x98d868,.99],
  ['Siberian',0x947153,0x453629,0xffedcf,0xbac165,1.08],
  ['Maine Coon',0xb4824d,0x503119,0xffefd6,0xbed16c,1.22],
  ['British Shorthair',0x838896,0x555b6a,0xa5a4a3,0xf8ab34,.99],
  ['Ragdoll',0xedd3b4,0x684534,0xfff6e0,0x55b8ff,1.04],
  ['Devon Rex',0xe6b784,0xb4794b,0xffe3b7,0xf9ba40,.89],
  ['Sphynx',0xbb8980,0x715960,0xd9aba2,0xffbe53,.95]
 ];
 // One anchor per cat. Resolve the remote stands from the same groves as
 // the birds so these cats stay near real cover even in the open sectors.
 function homes(){
  function stand(n,i,dx=0,ds=0){
   const g=roosts.filter(q=>q.grove&&sector(q.x,q.s)===n)[i];
   return [g.x+dx,g.s+ds]
  }
  return [
   [[518,1359],[847,1732],stand(6,0),stand(6,1),[654,1550],
    [1023,1478],[1458,1544],stand(7,0),stand(7,1),[1223,1716]],
   [[491,1342],[864,1711],stand(6,0,-19,15),stand(6,1,19,17),[751,1151],
    [1046,1492],[1433,1529],stand(7,0,18,12),stand(7,1,-17,15),[1324,1190]],
   [[-65,939],[-31,769],[-187,783],[67,1408],[552,526],[-663,121],stand(2,0),stand(3,1),[1620,1455],[13,256]],
   [[68,1449],[83,1427],[22,1779],[171,1952],[53,1433],[-57,1376],[46,1794],[151,1935],[-14,1763],[-81,1359]],
   [[-346,99],[-332,116],[147,307],[147,376],[0,51],[-924,569],stand(4,0),stand(9,1),[1814,1331],[786,315]],
   [[154,326],[-105,55],[748,785],[1826,1377],[1791,1362],[-625,905],stand(2,1),stand(9,0),[-131,857],[-16,513]],
   [[-303,341],[147,475],[-118,124],[1814,1378],[1832,1356],[4,16],stand(3,0),stand(4,1),[386,281],[158,435]],
   [[559,527],[747,530],[773,786],[715,676],[827,361],[888,382],[750,139],[836,122],[858,485],[820,622]]
  ]
 }
 function random(cat){
  cat.seed=(Math.imul(cat.seed,1664525)+1013904223)>>>0;
  return cat.seed/4294967296
 }
 function dryStep(x,s,region){
  return sector(x,s)===region&&pointOpen(x,s,.34,3)&&!wildlands.wet(x,s)&&!polarPool(x,s)
 }
 function clear(x,s,region){
  if(!dryStep(x,s,region))return false;
  if(region===0&&Math.abs(x-riverX(s))<13)return false;
  if(region===5&&Math.hypot(x-67.4,s-1448)<2)return false;
  const y=floorLevel(x,s);
  return Math.abs(floorLevel(x+.38,s)-y)<.2&&Math.abs(floorLevel(x,s+.38)-y)<.2
 }
 function build(){
  if(all.length)return;
  const routes=homes();
  for(let id=0;id<designs.length;id++)for(let i=0;i<10;i++){
   const [x,s]=routes[id][i],region=sector(x,s);
   const a={id,region,friendly:(i+id)%2===0,look:0,seed:7883+30803*id+i*87129,step:0,speed:0,left:0};
   for(let j=0;j<320;j++){
    const t=random(a)*Math.PI*2,r=2+Math.sqrt(j)*(j<100?1.4:2.5);
    const X=x+Math.sin(t)*r,S=s+Math.cos(t)*r;
    if(!clear(X,S,region)||all.some(b=>(b.x-X)**2+(b.s-S)**2<81))continue;
    a.homeX=a.x=X;a.homeS=a.s=S;a.y=floorLevel(X,S);
    // Reject little pockets of level rock isolated by impassable slopes.
    let exits=0;
    for(let k=0;k<8&&exits<2;k++){
     const angle=k*pi/4;
     if(passable(a,X+sin(angle)*3.8,S+cos(angle)*3.8))exits++
    }
    if(exits<2)continue;
    a.yaw=t;a.timer=.3+random(a)*4;a.time=random(a)*78;
    a.trail=[];a.treeWait=5+random(a)*29;a.treeTime=0;a.treeState=null;
    a.pitch=a.spring=a.rest=a.grip=0;a.sleepClock=random(a)*.42;
    a.restPose=i%2===0;catMotion.attach(a,designs[id][5]);all.push(a);break
   }
  }
  findTrees()
 }
 // Only build forks on real, mature trees. A perch includes a clear
 // approach perpendicular to the limb and a separate, surveyed landing.
 const perches=[];
 let bough;
 function findTrees(){
  const used=new Set();
  for(const a of all){
   const trees=[];
   const consider=o=>{
    if(!used.has(o)&&o.h>=5.8&&o.h<=19&&distance(a,o)<34&&sector(o.x,o.s)===a.region)trees.push(o)
   };
   nearby(a.x,a.s,34,o=>{if(o.j<=2&&!o.drowned&&o.species!==2)consider(o)});
   for(const o of wildlands.plants)if(o.kind!==2)consider(o);
   for(const island of islands)for(const o of island.trees)if(o.kind===1)consider(o);
   trees.sort((u,v)=>distance(a,u)-distance(a,v));
   let count=0;
   for(const tree of trees){
    const {x,s,h}=tree,y=floorLevel(x,s),r=tree.hit||tree.r||.52;
    if(r>1.14||perches.some(q=>distance(q,tree)<4.8))continue;
    const t=Math.atan2(a.x-x,s-a.s);
    for(let i=0;i<10;i++){
     const yaw=t-pi/2+(i%2?-1:1)*Math.ceil(i/2)*pi/5;
     const u=sin(yaw),v=-cos(yaw),w=-v,z=u;
     const reach=r+1.23,ax=x+w*reach,as=s+z*reach;
     const bx=x+u*(reach+1.64),bs=s+v*(reach+1.64);
     if(!clear(ax,as,a.region)||!clear(bx,bs,a.region)||
       !clear(x+w*(r+.61),s+z*(r+.61),a.region)||
       !clear(x+u*reach,s+v*reach,a.region)||
       !clear(x+u*(reach+.87),s+v*(reach+.87),a.region))continue;
     const ay=floorLevel(ax,as),by=floorLevel(bx,bs);
     if(Math.abs(ay-y)>.52||Math.abs(by-y)>.57)continue;
     if(!passable({x:bx,s:bs,y:by,region:a.region},x+u*reach,s+v*reach))continue;
     const top=Math.max(y+clamp(h*.27,2.54,3.38),ay+2.43,by+2.42);
     perches.push({tree,x,s,y:top,ax,as,ay,bx,bs,by,u,v,w,z,yaw,reach,r,region:a.region,owner:null});
     count++;used.add(tree);break
    }
    if(count>=2)break
   }
  }
 }
 function drawBranches(){
  for(const q of perches){
   const x=q.x-viewX,s=q.s-viewS;
   if(x*x+s*s>65*65||x*V+s*U< -4)continue;
   if(!bough){
    const fork=joint(null,'Cat resting limb');
    sweepTree(fork,'Bough',bark3,[[0,-1.01,0],[.03,-.5,.34],[0,-.227,.63],[0,-.181,.82],
     [0,-.171,1.2],[.08,-.09,1.36],[.16,.11,1.57]],[.261,.237,.207,.186,.17,.114,.035],10);
    sweepTree(fork,'Twig',bark3,[[.02,-.16,1.26],[-.39,-.014,1.42],[-.65,.16,1.53]],[.102,.063,.016],6);
    rod(fork,'Spur',bark3,[0,-.42,.43],[-.5,-.14,.61],.096,.019,6);
    bough=bakeScenery(fork)
   }
   bough.position.set(q.x,q.y,-q.s);bough.rotation.y=q.yaw;bough.scale.z=q.reach;
   bough.updateMatrixWorld(true);drawTree(bough)
  }
 }

 function release(a){
  if(a.fork)a.fork.owner=null;
  a.fork=null;a.treeState=null;a.treeTime=0;
  a.treeWait=26+random(a)*44;
  a.rest=a.grip=a.spring=a.pitch=0
 }
 function phase(a,state){
  a.treeState=state;a.treeTime=0
 }
 function onTree(a,dt){
  const q=a.fork,t=a.treeTime+=dt;
  const blend=seaSmooth;
  let side=0,out=q.reach,height=q.y;
  a.watch=false;a.look*=Math.exp(-6*dt);a.speed=0;
  if(a.treeState==='gather'){
   turnCat(a,q.yaw-pi/2,dt*7);
   a.pitch*=Math.exp(-12*dt);
   a.spring=blend(t/.34);
   if(t>=.36&&cos(a.yaw-q.yaw+pi/2)>.999)phase(a,'climb');
   return
  }
  if(a.treeState==='climb'){
   const leap=blend(t/.46),mantle=blend((t-1.13)/.67);
   const crawl=clamp((t-.35)/.97,0,1);
   a.grip=leap*(1-mantle);
   a.spring=1-blend(t/.21);
   a.pitch=-1.49*a.grip;
   // Hind legs push off, paws find the bark, then pivot around the
   // outside of the trunk. The last part levels out over the branch.
   const radius=q.reach-(1.23+.07*q.r)*a.grip;
   side=radius*cos(mantle*pi*.5);out=radius*sin(mantle*pi*.5);
   height=q.ay+.83*leap+(q.y-q.ay-.83)*crawl+.034*sin(crawl*pi*6)+.23*sin(pi*mantle);
   turnCat(a,q.yaw-pi*.5*(1-mantle),dt*8);
   if(t>=1.8){phase(a,'nap');a.napTime=8+random(a)*17}
  }else if(a.treeState==='nap'){
   a.rest=blend(t/1.22)*blend((a.napTime-t)/.89);
   a.spring=blend((t-a.napTime+.37)/.37);
   if(t>=a.napTime)phase(a,'leap')
  }else{
   const k=clamp(t/.87,0,1);
   out+=1.64*k;
   height+=(q.by-q.y)*k+(1.58+q.y-q.by)*k*(1-k);
   a.pitch=(-.42+1.44*k)*blend(k/.23)*blend((1-k)/.28);
   a.spring=1-blend(k/.22)+blend((k-.84)/.16)*blend((1.14-t)/.27);
   if(t>=1.14){
    release(a);a.x=q.bx;a.s=q.bs;a.y=q.by;a.timer=.65;a.restPose=false;return
   }
  }
  a.x=q.x+q.w*side+q.u*out;a.s=q.s+q.z*side+q.v*out;a.y=height
 }

 // Survey long legs once, including each intermediate slope. Keep the
 // last few junctions to retrace a route around a wall or a river bend.
 function passable(a,x,s){
  const dx=x-a.x,ds=s-a.s,n=Math.ceil(Math.hypot(dx,ds)/.31);
  let y=a.y;
  for(let i=1;i<=n;i++){
   const X=a.x+dx*i/n,S=a.s+ds*i/n;
   if(!clear(X,S,a.region))return false;
   const h=floorLevel(X,S);if(Math.abs(h-y)>.131)return false;y=h
  }
  return true
 }
 function route(a,x,s,pace){
  const dx=x-a.x,ds=s-a.s,d=Math.hypot(dx,ds);
  a.left=d;a.dx=dx/(d||1);a.ds=ds/(d||1);a.heading=Math.atan2(dx,-ds);
  a.prowling=pace<.55;a.restPose=random(a)<.36;a.pace=pace;
  a.timer=random(a)<.43?.22+random(a)*.61:1.5+random(a)*5.7
 }
 function tryClimb(a){
  let best=null,limit=20;
  for(const q of perches){
   if(q.owner||q.region!==a.region||(a.homeX-q.x)**2+(a.homeS-q.s)**2>(catTuning.roamRadius-4)**2)continue;
   const d=Math.hypot(a.x-q.ax,a.s-q.as);
   if(d<limit&&passable(a,q.ax,q.as)){best=q;limit=d}
  }
  if(!best){a.treeWait=6+random(a)*9;return false}
  best.owner=a;a.fork=best;a.trail.length=0;
  route(a,best.ax,best.as,limit>8?2.83:1.39);
  return true
 }
 function choose(a){
  if(a.treeWait<=0&&tryClimb(a))return;
  const trail=a.trail;
  if(trail.length&&(a.returning||trail.length>=5||random(a)<.16)){
   const p=trail.pop();
   a.returning=!!trail.length;
   if(passable(a,p.x,p.s)){route(a,p.x,p.s,1.47+2.99*random(a));return}
   trail.length=0
  }
  const mood=random(a),pace=mood<.12?.44:mood>.76?4.55:mood>.52?1.94:.69+.64*mood;
  for(let n=0;n<10;n++){
   const far=Math.hypot(a.x-a.homeX,a.s-a.homeS)>catTuning.roamRadius*.62;
   const t=far&&n<4?Math.atan2(a.homeX-a.x,a.s-a.homeS)+(random(a)-.5)*1.7:random(a)*2*pi;
   const len=n<6?4+random(a)*(pace>1?14:7):1.4+random(a)*3.8;
   const x=a.x+sin(t)*len,s=a.s-cos(t)*len;
   if((x-a.homeX)**2+(s-a.homeS)**2>catTuning.roamRadius**2||!passable(a,x,s))continue;
   trail.push({x:a.x,s:a.s});a.returning=false;route(a,x,s,pace);return
  }
  a.timer=.9+random(a)*1.8;a.returning=true
 }

 // Only the current interaction owns the petting hand and Saba's meal.
 // References to the actors stay here, outside their save data.
 let visit=null,pile=null;
 function target(p){
  if(!p||p.roof||p.bathing||p.petFox||p.petBear||p.petPenguin||p.freshWater||!petReady(p))return;
  let best,range=2.05;
  for(const a of all){
   if(a.treeState)continue;
   const d=distance(a,p);
   if(d<range&&Math.abs(a.y-floorLevel(p.x,p.s))<.46&&freeLine(p,a,.14)){
    best=a;range=d
   }
  }
  return best
 }
 function reset(){
  if(!visit)return;
  const {p,a,helper,stop}=visit;
  stop?.();delete p.petCat;
  if(helper)delete helper.catMeal;
  a.speed=a.left=0;a.timer=1.6;
  // Let a roaming cat retrace safe steps to its original village.
  visit=null
 }
 function pet(p){
  if(p.petCat)return true;
  const a=target(p);
  if(!a)return false;
  if(visit?.a===a&&visit.phase!=='trail')return true;
  reset();
  if(a.fork)release(a);
  a.left=a.speed=a.look=a.pitch=0;
  p.bladeRest=4;
  p.petCat={cat:a,stroke:0};
  visit={p,a,phase:'stroke',time:0,side:random(a)<.5?1:-1};
  for(const clip of ['cat-meow0','cat-meow1','cat-purr'])warmEffect(clip);
  return true
 }
 function prompt(p){
  const nearest=target(p);
  return nearest&&(!visit||nearest!==visit.a||visit.phase==='trail')
 }
 function resumeAudio(){
  if(visit?.purring&&(visit.phase==='trail'||visit.phase==='stroke'||visit.phase==='rub'))purr(visit)
 }
 function change(v,phase){
  v.phase=phase;v.time=0
 }
 function purr(v){
  v.stop?.();
  // Use the recorded fallback only on devices without Web Audio.
  if(!ac?.createBuffer)v.stop=wildlifeSound(v.a,'cat-purr',catTuning.purrVolume*3,catTuning.purrDistance*2)
 }
 function canFeed(b){
  return b&&!b.mounted&&!b.wait&&!b.flight&&!b.eagle&&!b.traverse&&!b.drawing&&!b.innGuest&&
   !b.attack&&!b.hurt&&!b.beat&&!b.fireTask&&!b.row&&b.mountBlend==null&&!companionMount?.transition
 }
 function meeting(v,b){
  // Approach from the closest clear side without walking through Ediseu.
  const {a,p}=v,angle=Math.atan2(b.x-a.x,b.s-a.s);
  let best,cost=Infinity;
  for(let i=0;i<16;i++){
   const t=angle+i*pi/8,x=sin(t),s=cos(t);
   const point={x:a.x+1.78*x,s:a.s+1.78*s};
   const dish={x:a.x+1.17*x,s:a.s+1.17*s};
   const d=distance(point,b);
   if(d>=cost||distance(point,p)<1.08||distance(dish,p)<.77||
     !clear(point.x,point.s,a.region)||!clear(dish.x,dish.s,a.region)||
     !freeLine(b,point,.39)||!freeLine(a,point,.27))continue;
   dish.y=floorLevel(dish.x,dish.s);
   if(Math.abs(dish.y-floorLevel(point.x,point.s))>.13||Math.abs(dish.y-a.y)>.19)continue;
   const u=clamp(((p.x-b.x)*(point.x-b.x)+(p.s-b.s)*(point.s-b.s))/(d*d||1),0,1);
   if(Math.hypot(p.x-b.x-u*(point.x-b.x),p.s-b.s-u*(point.s-b.s))<.57)continue;
   cost=d;best={point,dish}
  }
  if(!best)return false;
  v.helper=b;v.point=best.point;v.dish=best.dish;
  // Keep the meal on the open side of the frame, clear of the cloak.
  v.pan=(best.point.x-p.x)*cos(p.angle)+(best.point.s-p.s)*sin(p.angle)<0?-1:1;
  b.catMeal={kneel:0,reach:0,pocket:0,hands:0,strike:0,grip:0};
  b.path=null;b.routeTime=0;
  change(v,'approach');return true
 }
 function walk(a,x,s,pace,dt){
  const dx=x-a.x,ds=s-a.s,d=Math.hypot(dx,ds);
  a.speed=0;
  if(d<.015)return;
  const angle=Math.atan2(dx,-ds);
  turnCat(a,angle,dt*9);
  if(cos(angle-a.yaw)<.4)return;
  const step=Math.min(pace*dt,d);
  x=a.x+dx*step/d;s=a.s+ds*step/d;
  if(!clear(x,s,a.region)||Math.abs(floorLevel(x,s)-a.y)>.14)return;
  const path=a.path??=[];
  const last=path[path.length-1];
  if(!last||distance(last,a)>.23)path.push({x:a.x,s:a.s});
  a.speed=step/dt;a.x=x;a.s=s;a.y=floorLevel(x,s)
 }
 function homeward(a,dt){
  a.speed=0;
  const path=a.path,dest=path[path.length-1];
  const d=distance(a,dest);
  if(d<.012){path.pop();a.speed=0;return}
  const angle=Math.atan2(dest.x-a.x,a.s-dest.s);
  turnCat(a,angle,dt*8);
  if(cos(angle-a.yaw)<.5)return;
  const step=Math.min(d,dt*1.32);
  a.speed=step/dt;
  a.x+=(dest.x-a.x)*step/d;a.s+=(dest.s-a.s)*step/d;a.y=floorLevel(a.x,a.s)
 }
 function affection(v){
  if(!v.a.friendly){reset();return}
  change(v,'rub');v.angle=v.p.angle;v.pan=v.side
 }
 function updateVisit(dt,p){
  const v=visit,{a,helper:b,phase}=v;
  const t=v.time+=dt;
  a.speed=0;a.watch=false;a.look=0;
  if(p!==v.p||p.hp<=0||p.mounted||p.eagle||p.tavern||p.launch||p.flight||p.traverse||p.attack||
     p.hurt||p.dodge||p.fishing||p.petFox||p.petPenguin||p.petBear||combat||rideTransition||voyage||
     offshore||concert||distance(p,a)>15||(b&&(b!==saba||!canFeed(b))))return reset();
  if(phase==='stroke'){
   const h=p.petCat,d=distance(a,p),dx=a.x-p.x,ds=a.s-p.s;
   if(!h||!petReady(p)||keys.KeyJ||keys.KeyK||input().some(n=>Math.abs(n)>.12)||d>2.4||t>4.5)return reset();
   face(p,dx,ds,dt);
   turnCat(a,Math.atan2(-dx,ds),dt*8);
   if(!h.stroke){
    const step=clamp(d-.91,-dt*1.7,dt*1.7);
    move(p,step*(d>.01?dx/d:-sin(p.angle)),step*(d>.01?ds/d:cos(p.angle)));
    if(t<.43||Math.abs(d-.91)>.055)return
   }
   h.stroke+=dt;
   if(!v.called&&h.stroke>=.27){
    v.called=true;
    wildlifeSound(a,random(a)<.5?'cat-meow0':'cat-meow1',.64,18,.94+.12*random(a))
   }
   if(!v.purring&&h.stroke>=.68){v.purring=true;purr(v)}
   if(h.stroke<2.48)return;
   delete p.petCat;
   // One draw per completed pet, independent of the simulation rate.
   if(canFeed(saba)&&distance(a,saba)<9&&random(a)<.2&&meeting(v,saba))return;
   return affection(v)
  }
  if(p.speed>.26)v.moved=true;
  if(phase==='rub'){
   const turn=seaSmooth((t-.24)/1.6)*2.39*v.side;
   const angle=v.angle-turn,r=.30+.61*(1-seaSmooth(t/.63));
   walk(a,p.x-r*sin(angle),p.s+r*cos(angle),1.29,dt);
   if(t>1.95||p.speed>.8){
    change(v,'trail');v.duration=4+2*random(a);purr(v)
   }
   return
  }
  if(phase==='trail'){
   const who=b||p,angle=who.angle,side=.51*v.side;
   const x=who.x+.86*sin(angle)+side*cos(angle),s=who.s-.86*cos(angle)+side*sin(angle);
   const d=Math.hypot(x-a.x,s-a.s);
   // If the owner turns back towards us, skirt the boots before falling in behind.
   const ahead=(a.s-who.s)*cos(angle)-(a.x-who.x)*sin(angle);
   if(ahead>-.12&&distance(a,who)<1.5){
    const flank=(a.x-who.x)*cos(angle)+(a.s-who.s)*sin(angle);
    const arc=flank<0?-.59:.59;
    walk(a,who.x+.18*sin(angle)+arc*cos(angle),who.s-.18*cos(angle)+arc*sin(angle),2.4,dt)
   }else if(d>.17)walk(a,x,s,Math.min(5.7,d*3.6),dt);
   else turnCat(a,Math.atan2(who.x-a.x,a.s-who.s),dt*4);
   if(t>=v.duration||distance(a,who)>10)reset();
   return
  }
  if(phase==='approach'){
   const d=distance(v.point,b),dx=v.point.x-b.x,ds=v.point.s-b.s;
   if(t>5){delete b.catMeal;v.helper=null;return affection(v)}
   const x=b.x,s=b.s;
   if(d>.045){
    face(b,dx,ds,dt);
    const f=Math.min(1,dt*Math.min(3.4,.48+d*3)/d);
    move(b,dx*f,ds*f)
   }else{
    face(b,a.x-b.x,a.s-b.s,dt);
    if((a.s-b.s)*cos(b.angle)-(a.x-b.x)*sin(b.angle)>.997*distance(a,b))change(v,'place')
   }
   b.speed=Math.hypot(b.x-x,b.s-s)/dt;advanceWalk(b,b.speed*dt,dt);
   turnCat(a,Math.atan2(b.x-a.x,a.s-b.s),dt*6);
   return
  }
  const food=v.dish;
  if(phase==='place'){
   const f=b.catMeal;
   face(b,a.x-b.x,a.s-b.s,dt);
   b.speed=0;advanceWalk(b,0,dt);
   f.kneel=seaSmooth((t-.5)/.76)*seaSmooth((2.34-t)/.74);
   f.reach=seaSmooth((t-.67)/.68)*seaSmooth((2.04-t)/.52);
   f.grip=seaSmooth(t/.36)*seaSmooth((1.95-t)/.46);
   f.pocket=f.grip*(1-f.reach);
   f.transfer=seaSmooth((t-.53)/.82);
   if(t>=1.38&&!v.served){v.served=true;v.stop?.();v.stop=null}
   if(t<1.48)return;
   if(t>=2.34)change(v,'sniff')
  }
  if(phase==='place'||phase==='sniff'){
   const d=distance(a,food),gap=.415*designs[a.id][5];
   if(d>gap+.018){
    const f=(d-gap)/d;
    walk(a,a.x+(food.x-a.x)*f,a.s+(food.s-a.s)*f,1.05,dt)
   }else{
    turnCat(a,Math.atan2(food.x-a.x,a.s-food.s),dt*6);
    if(v.phase==='sniff')change(v,'eat')
   }
   if(phase==='sniff'&&t>2.5)reset();
   return
  }
  if(phase==='eat'&&t>=2.05){
   delete b.catMeal;v.served=false;v.duration=3+2*random(a);
   change(v,'trail');purr(v)
  }
 }

 function turnCat(a,angle,limit){
  const delta=angle-a.yaw;
  a.yaw+=clamp(Math.atan2(sin(delta),cos(delta)),-limit,limit)
 }
 function stroke(r,state){
  const w=strokeMix(state.stroke);
  if(!w)return;
  const a=state.cat,cat=model(a.id,false);
  pose(a,cat);
  reachForPet(r,cat.head.localToWorld(petWorldPoint.set(0,8,1+4*cos(state.stroke*6.7))),w)
 }
 function bites(x,y,z,scale){
  if(!pile){
   const group=joint(null,'Fish morsels');
   for(let i=0;i<10;i++){
    const rad=.035*Math.sqrt(i);
    oval3(group,'Bite',paint([0xbb5333,0xffbd80,0xe88d53][i%3]),
     rad*cos(i*2.4),.02+.004*(9-i),rad*sin(i*2.4),.053,.037,.038,7,5)
   }
   pile=bakeScenery(group)
  }
  pile.position.set(x,y,z);pile.scale.setScalar(scale);pile.updateMatrixWorld();drawTree(pile)
 }
 function inHand(m,pose){
  if(!visit||visit.phase!=='place'||visit.time<.42||visit.served)return;
  const palm=m.root.getObjectByName('Hand.R');
  const point=petWorldPoint.set(0,.079,0).applyMatrix4(palm.matrixWorld).applyMatrix4(pose.matrixWorld);
  const drop=seaSmooth((visit.time-1.19)/.19),d=visit.dish;
  bites(point.x+(d.x-point.x)*drop,point.y+(d.y-point.y)*drop,point.z-(d.s+point.z)*drop,
   (.55+.45*drop)*seaSmooth((visit.time-.42)/.13))
 }

 function tick(dt,p){
  if(visit)updateVisit(dt,p);
  let listenerHeight;
  for(let i=0;i<all.length;i++){
   const a=all[i],d=(a.x-p.x)**2+(a.s-p.s)**2;
   const v=visit?.a===a?visit:null;
   // Farther cats advance along already tested paths on staggered ticks.
   // Keep the skeletal rig and all sound work local to the camera.
   a.time+=dt;
   if(!v&&d>60*60){
    catAudio.outOfRange(a);a.sleepClock+=dt;
    if(a.sleepClock<.45)continue;
    wander(a,p,d,a.sleepClock);a.sleepClock=0;
    a.motion.lastX=a.x;a.motion.lastS=a.s;a.motion.lastY=a.y;a.motion.lastYaw=a.yaw;
    continue
   }
   a.sleepClock=0;
   if(!v)wander(a,p,d,dt);
   if(d<46*46){
    catMotion.tick(a,p,v,dt,Math.sqrt(d));
    if(d<catTuning.purrDistance**2){
     listenerHeight??=floorLevel(p.x,p.s);
     catAudio.update(a,p,Math.hypot(a.x-p.x,a.s-p.s,a.y-listenerHeight))
    }else catAudio.outOfRange(a)
   }else{
    a.motion.lastX=a.x;a.motion.lastS=a.s;a.motion.lastY=a.y;a.motion.lastYaw=a.yaw;
    catAudio.outOfRange(a)
   }
  }
 }
 function wander(a,p,d,dt){
   if(a.treeState){onTree(a,dt);return}
   a.treeWait-=dt;
   if(a.path?.length){homeward(a,dt);return}
   a.watch=d<7;
   const angle=a.watch?Math.atan2(p.x-a.x,a.s-p.s)-a.yaw:0;
   a.look+=(clamp(Math.atan2(sin(angle),cos(angle)),-.8,.8)-a.look)*Math.min(1,dt*6);
   if(a.left<=0){
    a.speed=0;a.pitch*=Math.exp(-9*dt);
    if(a.fork){phase(a,'gather');return}
    if((a.timer-=dt)<=0)choose(a)
   }else{
    const diff=a.heading-a.yaw,angle=Math.atan2(sin(diff),cos(diff));
    a.yaw+=clamp(angle,-5*dt,5*dt);
    if(Math.abs(angle)>.14){a.speed=0;return}
    const force=a.pace>3?10:4;
    a.speed=Math.min(a.pace,a.speed+dt*force,Math.sqrt(2*force*a.left));
    const q=Math.min(a.speed*dt,a.left);
    // Route samples are 31 cm apart. Check the actual footfall as well,
    // since the edge of a boulder or a narrow bank can lie between them.
    const x=a.x+q*a.dx,s=a.s+q*a.ds;
    if(!dryStep(x,s,a.region)){
     if(a.fork)release(a);
     a.left=a.speed=0;a.timer=.16;a.returning=true;return
    }
    a.x=x;a.s=s;a.left-=q;
    const h=floorLevel(a.x,a.s);
    a.pitch+=(clamp(Math.atan2(a.y-h,q),-.36,.36)-a.pitch)*(1-Math.exp(-12*dt));
    a.y=h
   }
 }
 function model(id,far,slot=0){
  return felineRig.model(id,far,designs[id],slot)
 }
 function pose(a,r){
  catMotion.pose(a,r);
  const t=a.time;
  const v=visit?.a===a?visit:null;
  const stroke=v?.p.petCat?strokeMix(v.p.petCat.stroke):0;
  const eat=v?.phase==='eat'?seaSmooth(v.time/.34)*seaSmooth((2.05-v.time)/.38):0;
  const rub=v?.phase==='rub'?sin(pi*clamp(v.time/1.95,0,1))*v.side:0;
  r.back.rotation.x+=.39*eat;r.back.rotation.z+=.22*rub;
  r.head.position.y+=-(18+1.6*sin(t*12))*eat+2*stroke;
  r.head.rotation.x+=.89*eat-.48*stroke;
  r.head.rotation.z+=.3*rub+.12*stroke*cos(t*5);
  r.gaze.scale.y*=1-.86*stroke-.4*eat;
  felineRig.apply(r)
 }
 function draw(){
  if(visit?.served){
   const {dish:d,phase,time}=visit;
   bites(d.x,d.y,-d.s,phase==='eat'?1-seaSmooth(time/1.88):1)
  }
  drawBranches();
  const limit=gpu?50:26;slots.fill(0);
  for(const a of all){
   const x=a.x-viewX,s=a.s-viewS,d=x*V+s*U;
   if(d< -1||Math.abs(x*U-s*V)>d*W/(2*F)+1||x*x+s*s>limit*limit)continue;
   const far=characterTier(a,x*x+s*s)!==0;
   const r=model(a.id,far,slots[a.id+(far?8:0)]++);
   pose(a,r);drawTree(r.root)
  }
 }
 return {all,perches,designs,build,tick,draw,model,pose,target,prompt,pet,reset,stroke,inHand,resumeAudio,get active(){return visit}}
})();
