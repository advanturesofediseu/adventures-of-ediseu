// Distances use world metres. The rig uses centimetres before breed scaling.
const catTuning = {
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
   neck:a.yaw,shoulders:a.yaw,hips:a.yaw,turn:0,breath:0,purr:0,
   lastX:a.x,lastS:a.s,lastYaw:a.yaw,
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
  const m=a.motion,t=a.time,dist=Math.hypot(a.x-m.lastX,a.s-m.lastS);
  const speed=dist/Math.max(dt,1e-5),going=speed>.01;
  const follow=v?.phase==='trail',pet=v?.phase==='stroke'||v?.phase==='rub';
  const rest=!going&&!v&&!a.left&&!a.path?.length;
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
  for(let i=0;i<4;i++)stepPaw(a,m,i,stride,duty);
  m.breath=sin(t*2.43);
  const calm=rest&&d<tune.purrDistance||pet||m.sit>.5;
  const intensity=calm?1:follow?.66*(1-.72*m.run):0;
  m.purr+=(intensity-m.purr)*ease(intensity?6:9,dt);
  tail(m,t,dt,pet||follow?1:0)
 }
 // Two-link leg IK. Rotate the pad back into the contact plane.
 function legs(m,r,bob,flex,shift){
  for(let i=0;i<4;i++){
   const p=m.paws[i],l=r.legs[i],fore=p.front;
   const rise=(fore?bob+shift*p.side:bob*.56-8.2*m.sit)+flex*(fore?-.44:.52)-3.5*m.prowl;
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
  const flex=m.run*cos(ph-.36),bob=g*(.52+.51*m.trot)*sin(ph*2-.3)+1.82*m.run*sin(ph);
  const vib=m.purr*.082*sin(tau*27*t),lean=clamp(m.turn*.026,-.175,.175);
  const front=clamp(wrap(m.shoulders-a.yaw),-.43,.43),hind=clamp(wrap(m.hips-a.yaw),-.69,.69);
  r.root.position.set(a.x,a.y,-a.s);r.root.rotation.y=a.yaw;
  r.back.position.set(shift+front*10,bob+.26*breath+vib-3.5*m.prowl,0);
  r.back.rotation.set(-.17*m.sit+.039*flex,front*.45,lean*.44);
  r.rump.position.set(-shift-hind*10,bob*.56-8.2*m.sit+.52*flex-3.5*m.prowl,0);
  r.rump.rotation.set(0,hind*.65,lean*.33);
  r.spine.scale.set(1+.012*breath,1+.016*breath+.054*flex,1-.087*flex);
  r.spine.position.y=25-.22*breath+1.42*flex-3.5*m.sit;
  r.chest.scale.set(1+.031*breath+vib*.06,1+.013*breath+vib*.038,1+.013*breath);
  r.chest.position.y=vib*1.45;
  r.head.position.set(.34*shift,40-bob*.81-.21*breath-2.1*m.sit,20-1.1*flex);
  r.head.rotation.set((a.watch?-.36:-.062)+.06*sin(t*1.4)-r.back.rotation.x*.7,
   a.look+clamp(wrap(m.neck-a.yaw)-front*.53,-.72,.72)+(1-g)*.13*sin(t*.92),-.42*lean+.028*sin(t*1.7));
  for(let i=0;i<2;i++)r.ears[i].rotation.set(.13-.22*m.alert,0,(i?1:-1)*(.18*m.alert-.05));
  r.gaze.scale.y=(.06+.94*seaSmooth(Math.abs(t%5-2.5)/.106))*(1-.53*m.purr);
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
 const all=[],models=[],coats=[];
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
 function caravan(id){
  return Array.from({length:10},(_,i)=>{
   const a=easternPass.camps[(i<5?0:2)+((i%5+id)%2)];
   return [a.x+(i%5-2)*2.7,a.s-3.5*id]
  })
 }
 const routes=[
  caravan(0),caravan(1),
  [[-65,939],[-31,769],[-187,783],[67,1449],[552,526]],
  [[68,1449],[75,1435],[22,1779],[171,1952],[57,1433]],
  [[-118,71],[-104,78],[147,307],[147,376],[0,51]],
  [[154,326],[-105,64],[748,785],[1826,1377],[1791,1362]],
  [[-303,341],[147,475],[-118,64],[1814,1378],[1832,1356]],
  [[559,527],[747,530],[748,786],[543,516],[741,541]]
 ];
 function random(cat){
  cat.seed=(Math.imul(cat.seed,1664525)+1013904223)>>>0;
  return cat.seed/4294967296
 }
 function clear(x,s,region){
  if(sector(x,s)!==region||!pointOpen(x,s,.34,3)||wildlands.wet(x,s)||polarPool(x,s))return false;
  if(region===0&&Math.abs(x-riverX(s))<13)return false;
  if(region===5&&Math.hypot(x-67.4,s-1448)<2)return false;
  const y=floorLevel(x,s);
  return Math.abs(floorLevel(x+.38,s)-y)<.2&&Math.abs(floorLevel(x,s+.38)-y)<.2
 }
 function build(){
  if(all.length)return;
  for(let id=0;id<designs.length;id++)for(let i=0;i<10;i++){
   const homes=routes[id],[x,s]=homes[i%homes.length],region=sector(x,s);
   const a={id,region,friendly:(i+id)%2===0,look:0,seed:7883+30803*id+i*87129,step:0,speed:0,left:0};
   for(let j=0;j<320;j++){
    const t=random(a)*Math.PI*2,r=2+Math.sqrt(j)*(j<100?1.4:2.5);
    const X=x+Math.sin(t)*r,S=s+Math.cos(t)*r;
    if(!clear(X,S,region)||all.some(b=>(b.x-X)**2+(b.s-S)**2<6))continue;
    a.homeX=a.x=X;a.homeS=a.s=S;a.y=floorLevel(X,S);
    a.yaw=t;a.timer=.3+random(a)*4;a.time=random(a)*78;
    a.restPose=i%2===0;catMotion.attach(a,designs[id][5]);all.push(a);break
   }
  }
 }
 function choose(a){
  for(let n=0;n<6;n++){
   const t=random(a)*2*pi,len=1.25+random(a)*4.3;
   const dx=sin(t),ds=-cos(t);
   if((a.x+dx*len-a.homeX)**2+(a.s+ds*len-a.homeS)**2>42)continue;
   let ok=true,y=a.y;
   for(let j=1,N=Math.ceil(len/.35);j<=N;j++){
    const x=a.x+dx*len*j/N,s=a.s+ds*len*j/N,h=floorLevel(x,s);
    if(!clear(x,s,a.region)||Math.abs(h-y)>.146){ok=false;break}
    y=h
   }
   if(!ok)continue;
   a.left=len;a.heading=t;a.dx=dx;a.ds=ds;const mood=random(a);
   a.prowling=mood<.14;a.restPose=mood>.48;
   a.pace=a.prowling?.39:mood>.92?4.3:mood>.7?1.9:.56+.72*mood;break
  }
  a.timer=2+random(a)*7
 }
 // Only the current interaction owns the petting hand and Saba's meal.
 // References to the actors stay here, outside their save data.
 let visit=null,pile=null;
 function target(p){
  if(!p||p.roof||p.bathing||p.petFox||p.petBear||p.petPenguin||p.freshWater||!petReady(p))return;
  let best,range=2.05;
  for(const a of all){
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
  a.left=a.speed=a.look=0;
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
   if(d>60*60){catAudio.outOfRange(a);continue}
   a.time+=dt;
   const v=visit?.a===a?visit:null;
   if(!v)wander(a,p,d,dt);
   if(d<46*46){
    catMotion.tick(a,p,v,dt,Math.sqrt(d));
    if(d<catTuning.purrDistance**2){
     listenerHeight??=floorLevel(p.x,p.s);
     catAudio.update(a,p,Math.hypot(a.x-p.x,a.s-p.s,a.y-listenerHeight))
    }else catAudio.outOfRange(a)
   }else{
    a.motion.lastX=a.x;a.motion.lastS=a.s;a.motion.lastYaw=a.yaw;
    catAudio.outOfRange(a)
   }
  }
 }
 function wander(a,p,d,dt){
   if(a.path?.length){homeward(a,dt);return}
   a.watch=d<7;
   const angle=a.watch?Math.atan2(p.x-a.x,a.s-p.s)-a.yaw:0;
   a.look+=(clamp(Math.atan2(sin(angle),cos(angle)),-.8,.8)-a.look)*Math.min(1,dt*6);
   if(a.left<=0){
    a.speed=0;
    if((a.timer-=dt)<=0)choose(a)
   }else{
    const diff=a.heading-a.yaw,angle=Math.atan2(sin(diff),cos(diff));
    a.yaw+=clamp(angle,-5*dt,5*dt);
    if(Math.abs(angle)>.14){a.speed=0;return}
    a.speed=Math.min(a.pace,a.speed+dt*(a.pace>3?11:4),.24+3.2*a.left);
    const q=Math.min(a.speed*dt,a.left);
    a.x+=q*a.dx;a.s+=q*a.ds;a.left-=q;
    a.y=floorLevel(a.x,a.s)
   }
 }
 // A small tile in flank coordinates avoids repetition on the shoulders.
 // Fur direction, rosettes and mackerel stripes are independent of mesh LOD.
 function coat(id){
  if(coats[id])return coats[id];
  const [,base,dark]=designs[id],key='catFlank'+id,data=new Uint32Array(128*128);
  for(let j=0;j<128;j++)for(let i=0;i<128;i++){
   const a=i/128,b=j/128,grain=sin(i*31.71+j*8.9+sin(i*.8))*5;
   const x=b*8+.19*sin(15*a+8*b),y=a*6+.15*cos(26*b);
   let k=0;
   if(id<2){
    const row=Math.floor(y),u=x+.45*row+.16*cos(13*row+x),v=y%1;
    const r=Math.hypot(u-Math.floor(u)-.5,v-.5)+.038*sin(x*11+y*17);
    k=r<.19?.3:r<.35?1:.02
   }else if(id===7)k=.28+.26*sin(13*b+cos(11*a))+.17*sin(22*a+7*b);
   else if(id===4)k=.06;
   else if(id===5)k=seaSmooth((b-.75)*4)*.24;
   else k=(id===6?.38:.84)*seaSmooth((sin(x*6.28+sin(14*a+3*b)*1.65)-.15)*1.8);
   k*=1-seaSmooth((a-.45)*2);
   const h=grain+19*a-9;
   let c=0;
   for(let q=0;q<3;q++){
    const n=q*8;
    c|=clamp((base>>n&255)*(1-k)+(dark>>n&255)*k+h,0,255)<<(16-n)
   }
   data[j*128+i]=0xff000000|c
  }
  atlasSize[key]=[128,128];textures[key]={w:128,h:128,data};
  return coats[id]=ink(key,1,1,126,126)
 }

 // Rig dimensions in centimetres. One poseable template per design/LOD,
 // with baked parts sharing instance buffers across all ten animals.
 function model(id,far){
  const slot=id+(far?8:0);
  if(models[slot])return models[slot];
  const [name,fur,stripe,bib,iris,scale]=designs[id];
  const long=id===2||id===3||id===5,bare=id===7,tack=id<2||id===3||id>5;
  const stout=id===4,tabby=id<4||id===6,wide=long?1.14:stout?1.22:bare?.85:1;
  const base=paint(fur),dark=paint(stripe),cream=paint(bib),pink=paint(bare?0xc57f79:0xda9784);
  const hide=paint(0x633b26),trim=paint(0x9d643c),coal=paint(0x211820),jade=paint(0x37e6eb,.7);
  const root=joint(null,name),back=joint(root,'Shoulders'),body=joint(null,'Coat');
  const ball=(g,m,x,y,z,w,h,d)=>oval3(g,'Fur',m,x,y,z,w,h,d,far?7:13,far?4:9);
  const line=(g,m,a,b,r,h=r)=>rod(g,'Detail',m,a,b,r,h,far?5:8);
  const rump=joint(root,'Pelvis'),chest=joint(back,'Breast'),spine=joint(back,'Spine');
  ball(rump,base,0,24,-14,7.6*wide,8.6,8.4);
  const flank=form(spine,'Flank',coat(id),[
   [23,.3,.4],[21,5,7],[16,8,10],[11,8.35,10.4],[2,8.1,10],[-7,7.6,8.5],[-14,8.2,9],[-19,7.2,7.9],[-23,4,5],[-24,.2,.4]
  ],far?9:20,(p,a)=>{p[3]=.5+.48*cos(a);p[0]*=wide;p[2]*=.82+.18*wide});
  flank.rotation.x=pi/2;spine.position.y=25;
  ball(chest,base,0,32,17,7.9*wide,10,8);
  ball(chest,cream,0,27,19,6.9*wide,long?12:8.5,5.5);
  if(long&&!far)for(let i=-4;i<=4;i++){
   const a=i*.35;
   line(chest,cream,[7*sin(a),33,18+4*cos(a)],[10*sin(a),17+Math.abs(i)*2,17+6*cos(a)],3.9,.06)
  }
  if(tack){
   const w=8.5*wide;
   line(body,hide,[0,25,2],[0,25,5],10,10.4);
   for(const side of [-1,1]){
    line(body,hide,[side*7,34,18],[side*2,22,24.5],1.55);
    block3(body,'Satchel',hide,side*w,29,-1,4.3,9,11,.94);
    if(!far){
     block3(body,'Flap',trim,side*(w+1.95),31,-1,1.4,4,11,.98);
     ball(body,gold,side*(w+2.85),29.7,-1,.54,.83,.83);
     line(body,hide,[side*7,33,17],[side*5,34,-5],1.25)
    }
   }
   if(id===3){
    line(body,cream,[-9,38,-4],[9,38,-4],3.7);
    for(const i of [-5,5])line(body,hide,[i-1,38,-4],[i+1,38,-4],3.95)
   }
  }
  if(id===1||bare){
   const cloth=paint(bare?0x9a3340:0x246e74);
   form(body,'Kerchief',cloth,[[36,8.9,8.6,17],[32,9.5,9.5,17],[30,7.8,9.1,17],[24,1,1,25]],12);
   line(body,cloth,[-6,34,13],[-11,36,6],2,.2)
  }else if(id!==2&&id!==5)line(body,hide,[0,32.3,17],[0,35.2,17],8.5,8.1);
  if(!far&&(tack||stout)){
   ball(body,gold,0,27,26,2.1,2.1,.72);
   if(stout){
    ball(body,gold,-3.7,27,25.6,2.3,1.2,.4);
    line(body,gold,[-5,27,25],[-6.8,27,25],.3,1.5)
   }else if(id>5)line(body,jade,[0,28,26.8],[0,23,26.8],1.7,.1);
   else{
    ball(body,cream,0,27,26.65,1.66,1.66,.29);
    line(body,coal,[-.72,26,27.04],[.72,28,27.04],.26,.1)
   }
  }
  back.add(bakeScenery(body));
  const face=joint(null,'Mask'),hw=stout?11.5:bare?8.4:long?10.6:9.45;
  ball(face,base,0,0,0,hw,8.8,8.5);
  if(id===5||bare)ball(face,dark,0,-.4,4.9,7.85,6.2,4);
  const ears=[],eyes=joint(null,'Eyes'),pupil=paint(iris,.56);
  for(const i of [-1,1]){
   const ear=bare||id===6?15:stout?10:id===3?14:12.4;
   const m=id===5?dark:base,tip=(ear-3)*.46+5.3;
   const pivot=joint(null,'Ear pivot',i*6,4,0),earMesh=joint(pivot,'Pinna',-i*6,-4,0);
   ears.push(pivot);
   form(earMesh,'Ear',m,[[ear,.25,.3,-1,i*tip],[ear-2,1.95,1.8,-1,i*(tip-1.15)],[5,4,3,0,i*6],[2,2.7,2,0,i*6]],far?5:10);
   if(!far){
    line(earMesh,pink,[i*6.65,5,2.33],[i*(tip-.33),ear-.95,-.05],2.6,.09);
    if(id===3)line(earMesh,dark,[i*tip,ear-1,-1],[i*(tip+1.3),ear+2.8,-2],.8,.01);
    if(bare)ball(earMesh,gold,i*(tip+.28),ear-3,.1,.68,.94,.8);
    if(long)for(let k=0;k<3;k++)line(face,k===2?cream:base,[i*7,1-2*k,.6],[i*(13-k),-2-2*k,-2],3,.04);
    if(tabby){
     for(let j=0;j<2;j++){
      line(face,dark,[i*(1+j*2),8.3,1],[i*(1.2+j*1.25),3.5,7.6-j*.35],.98,.19);
      line(face,dark,[i*6,-1-j*1.85,6],[i*hw,-.32-j*1.59,1.3],.41,.83)
     }
    }
    if(bare)for(let j=0;j<3;j++)line(face,dark,[0,4+j,7.7-j*.8],[i*3.5,4.3+j,7-j*.8],.16,.05);
    if(id===0){
     ball(face,hide,i*3.8,7.7,5,3.9,3.15,2.38);
     ball(face,bronze,i*3.8,8.3,6,3.56,3,1.95);
     ball(face,paint(0x38514d,.84),i*3.8,8.5,6.45,3.03,2.41,1.89)
    }
   }
   const ex=i*3.97,ez=id===5||bare?8:7.13,er=id>=6?2.43:2.18;
   ball(eyes,coal,ex,.05,ez,er+.32,er+.28,1.27);
   ball(eyes,pupil,ex,.03,ez+.44,er,er,1.16);
   ball(eyes,coal,ex,.05,ez+1.22,stout?1.54:.95,er*.9,.61);
   if(!far)ball(eyes,paint(0xffffed),ex-.66,.95,ez+1.77,.41,.46,.27);
   ball(face,cream,i*2.06,-3.15,7.42,3.02,2.42,2.9);
   if(!far&&!bare)for(let k=-1;k<=1;k++)line(face,cream,[i*3.1,-3+.55*k,9.49],[i*12,-3.5+k*2,9.8],.075,.026)
  }
  ball(face,cream,0,-5.72,6.05,3.33,1.64,2.35);
  line(face,coal,[0,-2,10.12],[0,-4,10.07],.14);
  line(face,stout?coal:paint(0x9f564d),[0,-1.62,10],[0,-3.09,10.6],1.26,.31);
  const head=bakeScenery(face),gaze=bakeScenery(eyes);
  head.add(gaze,...ears);back.add(head);head.position.set(0,40,20);
  const legs=[];
  for(const i of [-1,1])for(const f of [-1,1]){
   const hip=joint(root,'Leg',i*5.6*wide,24,f*14),upper=joint(null,'Haunch'),paw=joint(null,'Foot');
   const z=f===1?0:-4;
   ball(upper,base,0,-2,0,f===1?3.9:5.1,7.7,f===1?4.6:6.8);
   line(upper,base,[0,-3,0],[0,-12,z],4,2.26);
   line(paw,base,[0,.8,0],[0,-10,1],2.45,1.84);
   const pad=joint(null,'Paw pad',0,-10,0);
   ball(pad,long&&id!==2?cream:base,0,0,2.35,2.76,2.03,4.06);
   if(!far&&tabby)for(let j=0;j<3;j++)
    line(paw,dark,[0,-1-j*2.8,.16+j*.26],[0,-2-j*2.8,.25+j*.26],2.56-j*.15,2.52-j*.15);
   if((id===1||id===6)&&f===1)line(paw,id===1?cream:hide,[0,-5,.56],[0,-9,.9],2.4);
   hip.add(bakeScenery(upper));const foot=bakeScenery(paw);
   hip.add(foot);foot.position.set(0,-12,z);foot.add(pad);legs.push({hip,foot,pad,x:hip.position.x})
  }
  const tail=[];let parent=root;
  for(let i=0;i<6;i++){
   const t=joint(parent,'Tail',0,i?0:28,i?-5.75:-19);
   const r=bare?1.48-i*.13:long?3.75+2.2*sin(i*.53):2.4-.12*i;
   const color=id===5||tabby&&i%2===0?dark:base;
   line(t,color,[0,0,.4],[0,0,-6],r,i===5?r*.5:r);
   ball(t,color,0,0,-5.75,i===5?r*.58:r,i===5?r*.58:r,r*.64);
   parent=t;tail.push(t)
  }
  root.scale.setScalar(.011*scale);
  return models[slot]={root,back,rump,spine,chest,head,gaze,ears,tail,legs}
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
  r.root.updateMatrixWorld()
 }
 function draw(){
  if(visit?.served){
   const {dish:d,phase,time}=visit;
   bites(d.x,d.y,-d.s,phase==='eat'?1-seaSmooth(time/1.88):1)
  }
  const limit=gpu?42:23;
  for(const a of all){
   const x=a.x-viewX,s=a.s-viewS,d=x*V+s*U;
   if(d< -1||Math.abs(x*U-s*V)>d*W/(2*F)+1||x*x+s*s>limit*limit)continue;
   const r=model(a.id,d>(gpu?13:7));
   pose(a,r);drawTree(r.root)
  }
 }
 return {all,designs,build,tick,draw,model,pose,target,prompt,pet,reset,stroke,inHand,resumeAudio,get active(){return visit}}
})();
