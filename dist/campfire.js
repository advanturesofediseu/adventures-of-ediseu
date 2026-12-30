// The blocking clock has a fixed end. The music clock can run indefinitely.
// All arrivals and poses are sampled, so interrupting any beat needs no reset animation.
const campEnd=11.62, campRadius=3.48;
const cue=(t,a,b)=>seaSmooth((t-a)/(b-a));
const turnTo=(a,b,u)=>a+Math.atan2(sin(b-a),cos(b-a))*u;
function radial(c,yaw,r){return {x:c.x+r*sin(yaw),s:c.s+r*cos(yaw)}}
function clearing(p,partner){
 const obstacles=obstaclesNear(p.x,p.s,22),base=floorLevel(p.x,p.s);
 let best,low=Infinity;
 // Rate the ground, the dance floor, the archer's approach and both shot directions.
 for(let k=0;k<16;k++){
  const yaw=-p.angle+k*pi/8,c=radial(p,yaw,4.95),ground=floorLevel(c.x,c.s);
  let cost=2*(1-cos(yaw+p.angle))+4*Math.abs(base-ground);
  if(!clearPoint(c.x,c.s,1.2,obstacles)||isSea(c.x,c.s)||mireDepth(c.x,c.s)>0)cost+=100;
  for(let i=0;i<16;i++){
   const q=radial(c,yaw+(i+.5)*pi/8,campRadius);
   cost+=Math.abs(ground-floorLevel(q.x,q.s));
   if(!clearPoint(q.x,q.s,.53,obstacles)||isSea(q.x,q.s))cost+=6
  }
  for(const sign of [-1,1]){
   const look=yaw+sign*1.32,place=yaw+sign*2.25,q=radial(c,place,.87);
   let score=cost+1-cos(look-heading);
   if(partner)score+=2.4*distance(saba,q)+(freeLine(saba,q,.3,obstacles)?0:5);
   for(let i=1;i<=7;i++){
    const v=radial(c,look,-1.93*i);
    if(!clearPoint(v.x,v.s,1,obstacles,true))score+=3;
    score+=Math.max(0,floorLevel(v.x,v.s)-ground-i*.39)*3
   }
   if(score<low){low=score;best={...c,yaw,look,place,sign,ground}}
  }
 }
 return best
}
function beginCampfire(p,t){
 const partner=!!(saba&&!saba.wait&&!saba.mounted&&!saba.flight);
 const c=concert={...clearing(p,partner),state:'IDLE_CAMPFIRE',time:0,motion:0,held:new Set(),
  partner,archer:partner?{...saba}:null,started:false,people:[],horses:[],yaw0:p.angle};
 c.seat=radial(c,c.place,.87);
 drag=null;
 $("campLine").textContent=L("A good rest never hurt nobody","კარგ დასვენებას ჯერ არავისთვის უვნია");$("campLine").hidden=false;
 advanceCampfire(t)
}
function finishCampfire(){
 if(!concert)return;
 const {held,pause}=concert;
 if(fluteTrack){fluteTrack.pause();fluteTrack.currentTime=0}
 delete player.song;
 const r=rigs.get(player);if(r?.pipe)r.pipe.g.visible=false;
 for(const id of ['hud','chart'])$(id).style.opacity='';
 concert=null;idleSeconds=0;
 $("campLine").hidden=true;
 if(!pause)for(const key of held)keys[key]=true;
 if(begun)soundMix()
}
function campAudio(c,previous){
 const t=c.time;
 if(t>1.8&&!c.started){
  c.started=true;
  if(begun&&opts.sound&&opts.music){
   fluteTrack??=new Audio('audio/guardian/edi-svaneti.mp3');
   fluteTrack.loop=true;fluteTrack.volume=0;fluteTrack.currentTime=0;
   soundMix();fluteTrack.play().catch(()=>{})
  }
 }
 if(fluteTrack&&c.started)fluteTrack.volume=opts.sound&&opts.music ? .26*opts.musicGain*cue(t,1.8,2.27) : 0;
 if(t<=1.8&&c.started){
  c.started=false;fluteTrack?.pause();if(begun)soundMix()
 }
 for(const strike of [2.82,3.45])if(previous<strike&&t>=strike){
  noise(.047,.27,4300);tone(1890,.074,.075,'triangle',740)
 }
 if(c.fire&&Math.floor(c.motion*7)!==c.crackle){
  c.crackle=Math.floor(c.motion*7);
  const pop=sin(c.crackle*72.14);
  noise(.29,.083*c.fire,480+130*pop);
  if(pop>.32)noise(.045,.11*pop*c.fire,2100+810*pop)
 }
}
function advanceCampfire(dt){
 const c=concert,back=c.state==='IDLE_REWIND',previous=c.time;
 c.time=clamp(previous+(back?-2:1)*dt,0,campEnd);
 c.motion+=dt*(back?-2:1);
 if(back&&c.time<=1e-7){
  finishCampfire();if(c.pause)menu('pause');return
 }
 const t=player.song=c.time;
 c.mix=cue(t,0,5.65);
 $("campLine").style.opacity=cue(t,0,.65);
 c.wood=cue(t,.59,1.43);c.fire=cue(t,3.56,4.58);
 c.gather=cue(t,birdLanding,campEnd);
 for(const id of ['hud','chart'])$(id).style.opacity=1-cue(t,0,.85);
 campAudio(c,previous);
 if(c.archer)stageArcher(c);
 if(t>=birdLanding)stageGuests(c);
 else {c.people.length=0;c.horses.length=0}
}
function stageArcher(c){
 const t=c.time,a=c.archer,arrive=cue(t,0,1.18),out=cue(t,4.14,6.22);
 const beat=c.motion-4.27,dance=cue(t,4.27,5.14);
 // Travel along the inner arc before the rest of the ring closes.
 const bearing=c.place-c.sign*1.68*cue(t,4.4,7.42)+.16*dance*sin(beat*2.18);
 const q=radial(c,bearing,.87+out*(campRadius-.87));
 a.x=saba.x+(q.x-saba.x)*arrive;a.s=saba.s+(q.s-saba.s)*arrive;
 const walk=Math.atan2(saba.x-c.seat.x,c.seat.s-saba.s);
 a.angle=turnTo(turnTo(saba.angle,walk,cue(t,0,.37)),pi-bearing,cue(t,.68,1.24));
 a.speed=Math.min(3.5,distance(c.seat,saba)*1.24)*sin(pi*arrive);
 const strike=Math.max(0,1-Math.abs(t-2.82)/.29,1-Math.abs(t-3.45)/.32);
 a.fireTask={clock:now+Math.min(t,4.27)+dance*sin(beat),phase:saba.phase+distance(c.seat,saba)*arrive*4,
  kneel:cue(t,.71,1.6)*(1-cue(t,3.61,4.36)),reach:cue(t,.38,1.32)*(1-cue(t,1.55,2.07)),
  pocket:cue(t,1.61,2.05)*(1-cue(t,2.08,2.55)),hands:cue(t,2,2.56)*(1-cue(t,3.6,4.1)),
  strike:seaSmooth(strike),dance};
 a.dance=t>4.27?beat:null
}
function kindlePose(b,f,side){
 const {kneel:k,reach:r,pocket:p,hands:h,strike:s}=f;
 if(b.name.startsWith('Thigh.')){b.rotateX(-1.12*k);b.rotateZ(.24*side*k)}
 if(b.name.startsWith('Shin.'))b.rotateX(2.01*k);
 if(b.name==='Chest')b.rotateX(.29*k+.44*r+.11*s);
 if(b.name==='Head')b.rotateX(.22*k-.17*r);
 if(b.name==='Train')b.rotateX(-.88*k);
 if(b.name.startsWith('Arm.')){
  b.rotateX(-.43*r+.24*p-.76*h-.19*s*side);
  b.rotateZ(side*(.09*p+.16*h+.27*s))
 }
 if(b.name.startsWith('Forearm.')){
  b.rotateX(-.36*r-.95*p-.95*h+.34*s);
  b.rotateZ(-side*(-.33*h-.29*s))
 }
}
let festivalCast;
const festivalSteeds=[];
function stageGuests(c){
 // Keep these rigs across performances. Never borrow quest positions or combat AI.
 festivalCast??=ksaniCast.map((_,i)=>castCitizen(Object.assign(actor('guest'),{civilian:true,
  role:['Trader','Smith','Guide','Shepherd','Hunter','Baker','Fisher'][i%7]}),i))
  .concat(Object.assign(actor('tkashmafa'),{queen:true,appearance:2,casts:0}));
 const t=c.time,u=(t-birdLanding)/(campEnd-birdLanding),beat=(c.motion-birdLanding)*pi/.72;
 c.people=festivalCast.slice();
 // Saba occupies the gap at .57 radians, with the musician beyond the perimeter.
 for(const [i,a] of c.people.entries()){
  const slot=i===14?8:i>=7?i+2:i+1;
  const progress=cue(u,0,.925+.075*sin(i*1.6)**2),dance=cue(progress,.82,1);
  const arc=c.yaw+c.sign*(.57+slot*pi/8)+.16*dance*sin((c.motion-4.27)*pi/1.44);
  const travel=7.8+1.52*cos(i*5.14),r=campRadius+travel*(1-progress);
  Object.assign(a,radial(c,arc,r));
  a.angle=pi-arc+.26*dance*sin(beat+i*2);
  a.speed=travel*1.45/4.4*sin(pi*Math.sqrt(progress)*.87)*(1-dance);
  a.campFade=1-cue(u,0,.20);
  a.revel={phase:progress*travel*4.09,clock:c.motion+i,beat:beat+i*.11,dance,i};
  if(a.queen){a.elapsed=c.motion;a.running=Math.min(1,a.speed*.5);a.stride=progress*travel/1.94}
 }
 for(let i=0;i<2;i++){
  const h=c.horses[i]??={};
  const arc=c.look+(i?-.92:.81),step=cue(u,0,i?.96:1);
  Object.assign(h,radial(c,arc,5.85+(1-step)*7.6));
  h.angle=pi-arc+(i?1:-1)*1.07*cue(step,.71,1);
  h.speed=2.64*sin(pi*u);h.phase=step*7.6*2*pi/2.05;h.graze=cue(u,.8,1)*(.4+.29*sin(c.motion+i*3))
 }
}
function revelPose(r,f,queen=false){
 const {beat:b,dance:d,i}=f,step=sin(b),wave=cos(b*.5+i);
 const body=queen?r.root:r.body;
 body.position.y+=d*(.075*step**2-.016);
 r.torso.rotation.z+=.15*d*step;r.torso.rotation.y+=.29*d*wave;r.head.rotation.y-=.18*d*wave;
 for(let j=0;j<2;j++){
  const side=j?1:-1,arm=r.arms[j],leg=r.legs[j],lift=Math.max(0,step*side);
  const shoulder=arm.upper||arm.shoulder,hip=leg.thigh||leg.hip,knee=leg.shin||leg.knee;
  shoulder.rotation.z+=side*d*(1.07+.55*side*wave+.32*cos(i)+.23*sin(2*b+i));
  shoulder.rotation.x-=d*(.31+.27*step*side);
  arm.elbow.rotation.x-=d*(.82+.54*cos(b+i));
  arm.elbow.rotation.z+=side*d*(.35+.42*sin(b+side*i));
  hip.rotation.x-=d*(.14+.49*lift);knee.rotation.x+=d*(.18+.72*lift);
  hip.rotation.z=side*d*(.07+.1*lift)
 }
}

function paintCampfire(p,c,dt,zoom,shoulder,height,hz){
 const f=c.mix,pan=cue(c.time,.13,4.94),x=p.x+(c.x-p.x)*pan,s=p.s+(c.s-p.s)*pan;
 const yaw=turnTo(heading,c.look,pan);
 const pull=Math.max(11.6,12.95*F/W,10.75*F/H);
 const aim=ediseuHeight(p)+height;
 // Keep the near dancers below the hearth in screen space as the lens widens.
 const crane=.62*pull;
 const y=aim+(c.ground+crane-aim)*f;
 const horizon=.53-(crane-.70)*F/(pull*H);
 frameWorld(x,s,yaw,zoom+(pull-zoom)*f,shoulder*(1-pan),y-floorLevel(x,s),
  hz+(horizon-hz)*f,.132+.868*shadeForest(p.s));
 const actors=[p,...enemies];
 if(saba)actors.push(c.archer||saba);
 actors.push(...nearbyFolk(),...c.people);
 p.angle=turnTo(c.yaw0,-c.yaw,cue(c.time,0,1.02));
 try{characterPass(actors,dt,c)}finally{p.angle=c.yaw0;stageFade=0}
 hearthLight(c)
}
let fireKit;
function makeFireKit(){
 const wood=joint(null,'Beech firewood');
 for(let i=0;i<9;i++){
  const layer=Math.floor(i/3),k=(i%3-1)*.17;
  const point=(x,y)=>layer===1?[k,y,x]:[x,y,k];
  rod(wood,'Split log',paint([0x5b321d,0x6c3921,0x482618][i%3]),point(-.41,.067+.127*layer),point(.43,.084+.122*layer),.085,.073,9);
  for(let side of [-1,1])rod(wood,'End grain',paint(0xc3844a),point(side*.404,.076+.125*layer),point(side*.44,.076+.125*layer),.065,.064)
 }
 const stones=[-1,1].map(side=>{
  const g=joint(null,'Flint');
  oval3(g,'Flint edge',paint(0x989b9a,.72),0,0,0,.065,.043,.084,7,5);return g
 });
 return {wood,stones}
}
const sparkMid=new T.Vector3();
const flintPoints=Array.from({length:7},()=>new T.Vector3());
const flintRotations=Array.from({length:5},()=>new T.Quaternion());
function drawCampProps(c){
 const t=c.time;
 if(t<.59)return;
 const {wood,stones}=fireKit??=makeFireKit();
 const lower=cue(t,1.03,1.62),a=c.archer;
 const from=a?radial(a,-a.angle,.42):c;
 wood.position.set(c.x+(from.x-c.x)*(1-lower),c.ground+(1-lower)*(a?floorLevel(a.x,a.s)-c.ground+.86:.37),-c.s+(c.s-from.s)*(1-lower));
 wood.scale.setScalar(Math.max(.001,c.wood));wood.rotation.set(.18*(1-lower),-c.place+.09,0);
 wood.updateMatrixWorld();drawTree(wood,true);
 if(a&&t>2&&t<4.06){
  const m=castModels.saba;
  if(m?.pose){
   const mid=sparkMid.set(0,0,0);
   for(const [i,stone] of stones.entries()){
    const hand=m.bones.find(b=>b.node.name===(i?'Hand.L':'Hand.R'))?.node;
    if(!hand)continue;
    stone.position.set(0,-.011,.016).applyMatrix4(hand.matrixWorld).applyMatrix4(m.pose.matrixWorld);
    mid.add(stone.position);
    stone.rotation.y=t*4;stone.scale.setScalar(Math.max(.001,cue(t,2,2.24)*(1-cue(t,3.66,4.06))));
    stone.updateMatrixWorld();drawTree(stone,true)
   }
   c.impact={x:mid.x*.5,s:-mid.z*.5,y:mid.y*.5}
  }
 }
 for(const [i,h] of c.horses.entries()){
  stageFade=c.people[0].campFade;
  const rig=festivalSteeds[i]??=ridingHorse(true,true,i?0xc38354:0xffe1bd);
  horsePose(rig,h.phase,h.speed,c.motion+i,h);
  rig.neck.rotation.x+=h.graze;rig.head.rotation.x-=.42*h.graze;
  const plane=rig.plane||mountGrade(h);
  rig.g.position.set(h.x,plane.y,-h.s);rig.g.rotation.set(plane.pitch,pi+h.angle,plane.roll,'YXZ');
  rig.g.updateMatrixWorld();drawSteed(rig,2);drawTree(rig.g,true)
 }
 stageFade=0
}
function hearthLight(c){
 const t=c.time,m=c.motion,fire=c.fire;
 if(t<2.82)return;
 const p=project(c,.26);
 if(p.d<.6)return;
 ctx.save();
 ctx.globalCompositeOperation='lighter';
 function halo(x,y,r,alpha,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'rgba(128,37,3,0)');
  ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 for(const strike of [2.82,3.45]){
  const u=(t-strike)/.36;
  if(u<0||u>1)continue;
  const h=c.impact,q=h?project(h,h.y-floorLevel(h.x,h.s)):project(c,.79);
  fireLayer(q,p.f*.52,(d,sprite)=>{
   if(sprite)sprite(q.x,q.y,p.f*.52,p.f*.52,d,0xffde87,1-u);
   else halo(q.x,q.y,p.f*.52,1-u,'#ffde87')
  });
  const center={x:q.x+(p.x-q.x)*u,y:q.y+(p.y-q.y)*u,d:q.d+(p.d-q.d)*u};
  fireLayer(center,p.f*.49+3,(d,sprite)=>{
   for(let i=0;i<22;i++){
    const x=center.x+.48*p.f*u*sin(i*19),y=center.y-.32*p.f*sin(pi*u)*cos(i*2);
    if(sprite)sprite(x,y,.8,1.2,d,0xffd58b,1-u,3);
    else{ctx.globalAlpha=1-u;ctx.fillStyle='#ffd58b';ctx.fillRect(x,y,1.6,2.4)}
   }
  })
 }
 if(fire){
  const f=p.f*fire;
  fireLayer(p,3.1*f,(d,sprite)=>{
   const intensity=.34+.055*sin(m*13);
   if(sprite){
    sprite(p.x,p.y-.42*f,2.55*f,2.55*f,d,0xff7620,intensity);
    sprite(p.x,p.y+.235*f,3.1*f,.868*f,d,0xff7b20,.42)
   }else{
    ctx.translate(p.x,p.y);ctx.scale(f,f);
    halo(0,-.42,2.55,intensity,'#ff7620');
    ctx.save();ctx.scale(1,.28);halo(0,.84,3.1,.42,'#ff7b20');ctx.restore()
   }
   for(let i=0;i<14;i++){
    const x=.31*sin(45*i),swirl=.17*sin(m*7+i*3)+.085*sin(m*17+i),h=(1.17+.29*sin(m*9+i*3))*(1-1.8*Math.abs(x));
    if(sprite){sprite(p.x+x*f,p.y-.58*h*f,.37*f,.58*h*f,d,0xfff4a0,.49,2,swirl*1.54);continue}
    const g=ctx.createLinearGradient(0,0,0,-h);
    g.addColorStop(0,'#fff4a0');g.addColorStop(.46,'#ff6e0a');g.addColorStop(1,'rgba(204,32,0,0)');
    ctx.fillStyle=g;ctx.globalAlpha=.49;
    ctx.beginPath();ctx.moveTo(x-.14,0);
    ctx.bezierCurveTo(x-.21,-h*.42,x+swirl,-h*.59,x+swirl*.57,-h*1.16);
    ctx.bezierCurveTo(x+swirl+.04,-h*.67,x+.22,-h*.35,x+.15,0);ctx.fill()
   }
   for(let i=0;i<35;i++){
    const u=(m*(.47+.1*cos(i))+i*.619)%1;
    const x=.34*cos(i*38)+.2*sin(i+u*6)+u*u*.34;
    const y=-u*(2.31+.54*sin(i));
    if(sprite)sprite(p.x+x*f,p.y+y*f,.0105*f,.0225*f,d,i%3?0xff9228:0xfff082,.98*(1-u),3);
    else{
     ctx.globalAlpha=.98*(1-u);ctx.fillStyle=i%3?'#ff9228':'#fff082';
     ctx.fillRect(x,y,.021,.045)
    }
   }
  })
 }
 if(gpu)gpu.flushFire?.(true);
 ctx.restore()
}

// Solve in the imported skeleton's model space. Keep elbows out of the tunic
// and put both flints at the same contact point even as the chest turns.
function flintGrips(m,f,feeding=false){
 const mix=feeding?f.grip:Math.max(f.hands,f.reach);
 if(!mix)return;
 for(const side of [-1,1]){
  if(feeding&&side>0)continue;
  const suffix=side>0?'.L':'.R';
  const [arm,elbow,hand]=['Arm','Forearm','Hand'].map(n=>m.root.getObjectByName(n+suffix));
  if(!arm||!elbow||!hand)continue;
  const position=(b,i)=>flintPoints[i].setFromMatrixPosition(b.matrixWorld);
  const origin=position(arm,0),from=position(elbow,1),end=position(hand,2);
  // Model-space target follows the hip pocket, then reaches below the kneeling torso.
  const target=feeding?flintPoints[3].set(-.28+.18*f.transfer,.91-.32*f.transfer,.025+.56*f.transfer):
   f.reach>f.hands?flintPoints[3].set(side*.21,.98,.41):
   flintPoints[3].set(side*(.21-.157*f.strike),1.16+side*.12*(1-f.strike),.451);
  const line=target.sub(origin),upper=from.distanceTo(origin),lower=end.distanceTo(from);
  const d=clamp(line.length(),.03,upper+lower-.0001);
  line.normalize();
  const u=(d*d+upper*upper-lower*lower)/(2*d);
  const bend=flintPoints[4].set(side*.72,-1,-.22);
  bend.addScaledVector(line,-bend.dot(line)).normalize().multiplyScalar(Math.sqrt(Math.max(0,upper*upper-u*u)));
  const joint=bend.addScaledVector(line,u).add(origin);
  function aim(b,child,goal){
   const center=position(b,5),source=position(child,6).sub(center).normalize();
   const q=flintRotations[0].setFromUnitVectors(source,goal.sub(center).normalize());
   const parent=b.parent.getWorldQuaternion(flintRotations[1]);
   b.quaternion.premultiply(flintRotations[2].copy(parent).invert().multiply(q).multiply(parent));
   b.updateMatrixWorld(true)
  }
  const start=flintRotations[3].copy(arm.quaternion),hinge=flintRotations[4].copy(elbow.quaternion);
  aim(arm,elbow,joint);aim(elbow,hand,line.multiplyScalar(d).add(origin));
  arm.quaternion.slerp(start,1-mix);elbow.quaternion.slerp(hinge,1-mix);
  arm.updateMatrixWorld(true)
 }
}
