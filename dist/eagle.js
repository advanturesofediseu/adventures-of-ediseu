// Golden eagle. The flight is temporary. Only grounded positions are saved.
const eagleCeiling=60,glideFactor=3,swiftFactor=6;
function eagleCry(){
 if(!ac||!opts.sound)return;
 // A breathy attack, two bending harmonics and a falling, trilled release.
 const start=ac.currentTime;
 for(const [harmonic,volume] of [[1,.116],[2.013,.036],[3.03,.012]]){
  const o=ac.createOscillator(),g=ac.createGain();
  for(const [t,hz,v] of [[0,820,0],[.066,1650,.76],[.14,1960,1],[.27,1750,.85],[.52,1400,.58],[.82,830,0],[.91,1170,0],[.97,1610,.66],[1.26,965,0]]){
   o.frequency.linearRampToValueAtTime(hz*harmonic,start+t);
   g.gain.linearRampToValueAtTime(volume*v,start+t)
  }
  const trill=ac.createOscillator(),depth=ac.createGain();
  trill.frequency.value=26;depth.gain.value=42*harmonic;
  trill.connect(depth);depth.connect(o.frequency);o.connect(g);g.connect(mix);
  trill.start();o.start();trill.stop(start+1.3);o.stop(start+1.3)
 }
 noise(.36,.082,3100)
}
const eagleFloor=(x,s)=>Math.max(seaY,floorLevel(x,s));
function eagleGround(x,s){
 if(typeof caverns!=='undefined'&&caverns.reserve(x,s))return false;
 if(x<worldEdge.minX+1||x>worldEdge.maxX-1||s<worldEdge.minS+1||s>worldEdge.maxS-1||
    polarPool(x,s)||(typeof wildlands!=='undefined'&&wildlands.wet(x,s))||palaceGround(x,s)||Math.abs(x-157)<8&&Math.abs(s-430)<23||mireDepth(x,s)>-1||
    !sector(x,s)&&Math.abs(x-riverX(s))<6.5&&crossings(s)>2.5)return false;
 if(!clearPoint(x,s,.67,obstaclesNear(x,s,2)))return false;
 const y=floorLevel(x,s);
 return [[.84,0],[-.84,0],[0,.84],[0,-.84]].every(([a,b])=>Math.abs(floorLevel(x+a,s+b)-y)<.83)
}
// Both touchdown spots must be usable before either bird begins its descent.
function wingLanding(lead,a){
 const dir=Math.atan2(a.x-lead.x,a.s-lead.s);
 for(const r of [9.8,11.5,8,6,4,2.6]){
  for(let j=0;j<16;j++){
   const angle=dir+Math.ceil(j/2)*(j%2?1:-1)*pi/8;
   const q={x:lead.x+r*sin(angle),s:lead.s+r*cos(angle)};
   if(eagleGround(q.x,q.s)&&freeLine(lead,q,.45)&&Math.abs(floorLevel(q.x,q.s)-floorLevel(lead.x,lead.s))<2.8&&
      ![horseState,companionMount].some(h=>h&&distance(h,q)<1.7))return q
  }
 }
}
function callWingmate(p,a){
 const dx=a.x-p.x,ds=a.s-p.s,r=Math.hypot(dx,ds),side=dx*cos(heading)-ds*sin(heading)<0?-1:1;
 // Walk to the clear side during the fly-in. Never cross a wall to stage the pickup.
 let start={x:a.x,s:a.s},run=start;
 if(r<8)for(const d of [9.7,8,6,4]){
  const yaw=r>1?Math.atan2(dx,ds):heading+side*1.22;
  const q={x:p.x+d*sin(yaw),s:p.s+d*cos(yaw)};
  if(d>r&&eagleGround(q.x,q.s)&&freeLine(a,q,.46)){run=q;break}
 }
 a.eagle={stage:'approach',clock:0,time:0,y:floorLevel(a.x,a.s),speed:0,side,run,start,
  phase:2.6,grip:0,lift:0,bank:0,bearing:-heading,vx:0,vs:0,sweep:0,heading,orbit:0};
 a.speed=a.gait=a.whistle=0;a.guard=false;a.attack=0;advanceWalk(a,0,0);
}
function wingTick(p,a,dt){
 const e=p.eagle,b=a.eagle,oldX=a.x,oldS=a.s;
 b.stage=e.stage;b.time=e.time;b.clock+=dt;
 b.phase+=dt*(b.stage==='climb'?8.4:6.07+.019*b.speed);
 const ease=1-Math.exp(-dt*4.4);
 if(e.stage==='approach'){
  const u=seaSmooth(e.time/1.92);
  a.x=b.start.x+(b.run.x-b.start.x)*u;a.s=b.start.s+(b.run.s-b.start.s)*u;
  a.speed=Math.hypot(a.x-oldX,a.s-oldS)/dt;
  steerYaw(a,a.speed>.35?Math.atan2(oldX-a.x,a.s-oldS):b.bearing,dt*5);
  b.y=floorLevel(a.x,a.s);b.grip=e.grip;
  b.orbit=Math.atan2(a.x-p.x,a.s-p.s);b.radius=distance(a,p);
  return
 }
 a.speed=0;
 if(e.stage==='climb'||e.stage==='soar'){
  const soar=e.stage==='soar',u=soar?1:seaSmooth(e.time/2.65);
  b.lift=seaSmooth(u*7);b.grip=1;
  // Cruise in crossing arcs ahead of the player. Wheel around a hovering
  // rider instead of holding a fixed spot. Turn rate limits sudden reversals.
  const moving=seaSmooth(e.speed/12);
  if(e.speed>1)b.heading+=clamp(Math.atan2(sin(-p.angle-b.heading),cos(-p.angle-b.heading)),-2.25*dt,2.25*dt);
  b.sweep+=dt*(.33+.065*sin(b.clock*.7))*moving;
  const wish=b.heading+b.side*(1.12*cos(b.sweep)+.24*sin(.92*b.clock));
  b.orbit+=dt*(moving*clamp(Math.atan2(sin(wish-b.orbit),cos(wish-b.orbit))*2.1,-1.7,1.7)+(1-moving)*b.side*.48)*u;
  b.radius+=(12.6+2.1*sin(b.clock*.72)-b.radius)*(1-Math.exp(-dt*1.8*u));
  // Turn the arcs inward near the four map edges.
  const {minX,maxX,minS,maxS}=worldEdge;
  const inward=(v,lo,hi)=>seaSmooth((lo+29-v)/27)-seaSmooth((v-hi+29)/27);
  const tx=sin(b.orbit)+1.6*inward(p.x,minX,maxX),ts=cos(b.orbit)+1.6*inward(p.s,minS,maxS);
  const scale=b.radius/Math.max(.3,Math.hypot(tx,ts));
  const targetX=p.x+scale*tx,targetS=p.s+scale*ts;
  // Velocity matching plus proportional catch-up. Ease out the lag when
  // separation grows so long boosts and tight turns cannot lose the escort.
  const gap=distance(a,p),catchup=seaSmooth((gap-13)/9);
  const response=1-Math.exp(-dt*(5+catchup*8));
  const gain=2.25+catchup*1.85;
  b.vx+=(e.vx+(targetX-a.x)*gain-b.vx)*response;
  b.vs+=(e.vs+(targetS-a.s)*gain-b.vs)*response;
  let x=a.x+b.vx*dt,s=a.s+b.vs*dt;
  const margin=10*seaSmooth((u-.14)/.72),d=Math.hypot(x-p.x,s-p.s);
  if(d<margin){
   const ang=d>.01?Math.atan2(x-p.x,s-p.s):b.orbit;
   x=p.x+margin*sin(ang);s=p.s+margin*cos(ang)
  }
  if(x<minX+1||x>maxX-1){x=clamp(x,minX+1,maxX-1);b.vx=0}
  if(s<minS+1||s>maxS-1){s=clamp(s,minS+1,maxS-1);b.vs=0}
  const ground=eagleFloor(x,s);
  // Keep a little headroom below the leader and ease into the local floor.
  const h=e.phoenix?clamp(e.height+2.4+sin(b.clock*.92),7,eagleCeiling)*u:(eagleCeiling-3.8+2.15*sin(b.clock*.92))*u;
  b.y=soar?clamp(b.y+(ground+h-b.y)*ease,ground+(e.phoenix?6:46),ground+eagleCeiling):ground+h;
  a.x=x;a.s=s
 }else if(e.stage==='land'){
  const u=seaSmooth(e.time/2.98),brake=seaSmooth(e.time/1.98);
  a.x=b.from.x+(b.spot.x-b.from.x)*brake;a.s=b.from.s+(b.spot.s-b.from.s)*brake;
  const ground=eagleFloor(a.x,a.s);
  b.y=clamp(b.from.y+(ground-b.from.y)*u,ground,ground+eagleCeiling);
  b.lift=e.lift;b.grip=e.grip
 }else{b.lift=b.grip=0}
 const dx=a.x-oldX,ds=a.s-oldS;
 b.speed=Math.hypot(dx,ds)/dt;
 const target=b.speed>.8?Math.atan2(-dx,ds):p.angle;
 const err=steerYaw(a,target,dt*3.2);
 b.bank+=(clamp(-err*.54,-.52,.52)-b.bank)*ease;
 b.height=b.y-eagleFloor(a.x,a.s)
}
function callEagle(p,firebird=false){
 if(!p.eagle&&typeof caverns!=='undefined'&&caverns.at(p.x,p.s))return;
 const e=p.eagle;
 if(e){
  if(e.stage!=='soar'||e.rollT)return;
  let spot;
  for(let j=0;j<61;j++){
   const a=j*2.4,r=.69*Math.sqrt(j),x=p.x+r*sin(a),s=p.s+r*cos(a);
   if(eagleGround(x,s)){spot={x,s};break}
  }
  if(!spot)return announce(L('Find open, dry ground to land','დასაშვებად მშრალი, ღია ადგილი იპოვე'));
  if(saba?.eagle){
   const b=saba.eagle,perch=wingLanding(spot,saba);
   if(!perch)return announce(L('Find room for both eagles to land','ორივე არწივისთვის ღია ადგილი იპოვე'));
   Object.assign(b,{from:{x:saba.x,s:saba.s,y:b.y},spot:perch})
  }
  Object.assign(e,{stage:'land',time:0,from:{x:p.x,s:p.s,y:e.y},spot});return
 }
 if(firebird&&p.mounted)return announce(L('Dismount first','ჯერ ცხენიდან ჩამოდი'));
 if(p.mounted)return announce(touch?L('Tap Ride to dismount first','ჯერ ცხენიდან ჩამოდი'):L('E · Dismount before calling the eagle','E · ჯერ ცხენიდან ჩამოდი'));
 if(combat||p.guard||p.attack||p.dodge||p.flight||rideTransition||p.hurt||p.rally||p.traverse||p.roof||offshore||voyage||p.mireTime||p.spirit||p.tavern||p.hp<=0||!eagleGround(p.x,p.s))
  return announce(firebird?L('Transform on open ground, out of combat','გარდაისახე ღია ადგილზე, ბრძოლის შემდეგ'):L('Call the eagle on open ground, out of combat','არწივი ღია ადგილზე, ბრძოლის შემდეგ მოიხმე'));
 checkpoint();haltCall(horseState);quietEffects();
 if(saba&&!saba.wait){stopPartnerRide();callWingmate(p,saba)}
 p.speed=p.gait=p.whistle=0;p.guard=false;p.stow=.64;delete p.swordBlend;
 p.eagle={stage:'approach',time:0,phase:0,y:floorLevel(p.x,p.s),height:0,vx:0,vs:0,
  speed:0,bank:0,grip:0,lift:0,mix:0,initial:p.angle,bearing:-heading};
 p.runDrive=p.driveRate=0;advanceWalk(p,0,0);
 if(firebird)phoenix.prepare(p.eagle,p);else eagleCry();lastHud=-100
}
function eagleTick(p,dt){
 const e=p.eagle,t=e.time+=dt;
 heading+=((keys.KeyC?1:0)-(keys.KeyQ?1:0))*dt*1.98;
 const prev=e.phase;
 e.clock=(e.clock||0)+dt;
 e.phase+=dt*(e.stage==='climb'?9.1:6.55+e.speed*.016);
 if((!e.phoenix||e.flap>.5&&e.jet<.25)&&Math.floor(prev/(2*pi))!==Math.floor(e.phase/(2*pi)))noise(.37,.11,430);
 if(e.phoenix&&e.stage==='soar'){
  phoenix.steer(p,e,dt)
 }else if(e.stage==='approach'){
  const turn=seaSmooth(t/1.4);
  p.angle=e.initial+turn*Math.atan2(sin(e.bearing-e.initial),cos(e.bearing-e.initial));
  e.mix=seaSmooth(t/1.85);e.grip=seaSmooth((t-2.08)/.36);
  if(t>=2.48){e.stage='climb';e.time=0}
 }else if(e.stage==='climb'||e.stage==='soar'){
  const flying=e.stage==='soar',u=flying?1:seaSmooth(t/2.65);
  e.lift=seaSmooth(u*9);
  const [dx,ds]=input(),pace=gallopSpeed*(sprintHeld()?swiftFactor:glideFactor);
  const accel=1-Math.exp(-dt*4.7),drive=e.phoenix?0:seaSmooth((u-.63)/.37);
  e.vx+=(dx*pace*drive-e.vx)*accel;e.vs+=(ds*pace*drive-e.vs)*accel;
  const x=clamp(p.x+e.vx*dt,worldEdge.minX+1,worldEdge.maxX-1),s=clamp(p.s+e.vs*dt,worldEdge.minS+1,worldEdge.maxS-1);
  if(Math.abs(x-p.x)<.00001)e.vx=0;
  if(Math.abs(s-p.s)<.00001)e.vs=0;
  p.x=x;p.s=s;e.speed=Math.hypot(e.vx,e.vs);
  const err=e.speed>1?steerYaw(p,Math.atan2(-e.vx,e.vs),dt*3.7):0;
  e.bank+=(clamp(-err*.42,-.49,.49)-e.bank)*accel;
  const ground=eagleFloor(x,s),top=ground+eagleCeiling;
  // Ease over small rises. Keep clear of steep faces, never above the local ceiling.
  e.y=flying?clamp(e.y+(top-e.y)*(1-Math.exp(-dt*5)),ground+eagleCeiling*.82,top):ground+u*(e.phoenix?27:eagleCeiling);
  if(u===1&&!flying){e.stage='soar';e.time=0}
 }else if(e.stage==='land'){
  const brake=seaSmooth(t/.95),u=seaSmooth(t/2.98);
  e.speed*=Math.exp(-dt*5);e.bank*=Math.exp(-dt*5);
  p.x=e.from.x+(e.spot.x-e.from.x)*brake;p.s=e.from.s+(e.spot.s-e.from.s)*brake;
  const ground=eagleFloor(p.x,p.s);
  e.y=clamp(e.from.y+(ground-e.from.y)*u,ground,ground+(e.phoenix?phoenix.tuning.maxHeight:eagleCeiling));
  e.lift=1-seaSmooth((u-.9)/.1);e.grip=1-seaSmooth((t-2.99)/.29);
  if(t>=3.3){e.stage='release';e.time=0;bootStep(p,.74)}
 }else{
  e.mix=1-seaSmooth(t/1.42);
  if(t>=1.42){
   delete p.eagle;p.speed=p.gait=0;p.bladeRest=3;
   if(saba?.eagle){
    delete saba.eagle;saba.speed=saba.gait=saba.stalled=saba.routeTime=0;saba.path=null
   }
   lastHud=-100;navKey='';checkpoint();return
  }
 }
 e.height=e.y-eagleFloor(p.x,p.s);
 if(e.phoenix)phoenix.animate(e,dt);
 if(saba?.eagle)wingTick(p,saba,dt)
}
function eagleHUD(e){
 if(e.phoenix)return phoenix.hud(e);
 const soaring=e.stage==='soar';
 $('hint').textContent=soaring?(touch?L('Slide up to accelerate','ასაჩქარებლად აწიე ჯოისტიკი'):L('WASD · Fly     Shift · Accelerate     H · Land','WASD · ფრენა     Shift · აჩქარება     H · დაშვება'))+'     '+Math.round(e.height)+L(' m',' მ'):
  e.stage==='approach'?(saba?.eagle?L('The eagles answer','არწივები გეხმიანებიან'):L('The eagle answers','არწივი გეხმიანება')):e.stage==='climb'?L('Taking flight','აფრენა'):L('Landing','დაშვება');
 $('zone').textContent=zone()
}

// Feather vanes use a shared texture with a pale shaft and alternating barbs.
// The inner wing carries the wrist so the primaries lag behind each power stroke.
let goldenEagle,escortEagle;
// Copy only joints and transforms. Both eagles share the feather buffers
// so WebGL can draw each pair as instances of the same geometry.
function secondRig(lead){
 const root=lead.root.clone(),joints=new Map();
 function link(a,b){
  joints.set(a,b);a.children.forEach((child,i)=>link(child,b.children[i]))
 }
 link(lead.root,root);
 root.scale.setScalar(.935);
 return {root,head:joints.get(lead.head),tail:joints.get(lead.tail),
  wings:lead.wings.map(w=>({s:w.s,wing:joints.get(w.wing),wrist:joints.get(w.wrist)})),
  feet:lead.feet.map(f=>({s:f.s,leg:joints.get(f.leg),toes:f.toes.map(t=>({toe:joints.get(t.toe),z:t.z}))}))}
}
function eagleRig(){
 const root=joint(null,'Golden eagle'),wings=[],feet=[],tail=joint(root,'Fan',0,.02,-.64);
 const umber=paint(0x473026),golden=paint(0xc18b47),amber=paint(0xefa936,.16),horn=paint(0x271d1a,.22);
 const w=128,h=256,data=new Uint32Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const t=y/h,d=Math.abs(x/w-.5)*2;
  const v=clamp(Math.round(197+26*cos(3*d)+8*sin(y*1.7+51*d)+5*cos(y*2.71+82*d)+15*cos(14*t+2*d)+
   (d<.022*(1-t)?51:0)+47*seaSmooth((t-.91)/.09)-29*d),0,255);
  data[y*w+x]=0xff000000|v*65793
 }
 textures.plumage={w,h,data};atlasSize.plumage=[w,h];
 const plume=c=>ink('plumage',1,1,126,253,.08,c);
 function feather(g,p,q,width,color,side=1,curve=.06){
  const dx=q[0]-p[0],dz=q[2]-p[2],len=Math.hypot(dx,dz);
  return grid(g,'Flight feather',plume(color),4,8,(u,t)=>{
   const r=2*u-1,b=width*r*(.08+.92*Math.pow(Math.max(0,sin(pi*t**1.31)),.43));
   return [p[0]+dx*t-b*dz/len,p[1]+(q[1]-p[1])*t+curve*sin(pi*t)-.039*r*r+side*b*.15,p[2]+dz*t+b*dx/len]
  })
 }
 oval3(root,'Keel',plume(0x51392a),0,0,.04,.47,.45,1.02,24,14);
 oval3(root,'Breast',plume(0x72482b),0,-.03,.52,.402,.426,.62,20,12);
 const head=joint(root,'Golden nape',0,.25,.85);
 oval3(head,'Hackles',plume(0xc08a45),0,-.042,-.02,.32,.334,.53,22,14);
 oval3(head,'Crown',plume(0xa56b32),0,.05,.27,.263,.259,.359,20,12);
 // Tawny neck hackles and shingled scapulars break up the smooth back.
 for(let i=-6;i<=6;i++){
  const a=i*.19;
  feather(head,[.25*sin(a),.056+.24*cos(a),.29],[.347*sin(a),.33*cos(a)-.079,-.55+.035*cos(i*4)],.063,
   [0xb9803b,0xe0ac5d,0xce9248][(i+6)%3],1,.106)
 }
 for(let j=0;j<4;j++)for(let i=-4;i<=4;i++){
  const a=.262*i+.053*(j%2),z=.65-.28*j;
  feather(root,[.413*sin(a),.424*cos(a),z],[.48*sin(a),(.482-.022*j*j)*cos(a),z-.69+.048*sin(i*7)],
   .103,[0x62402c,0x795336,0x553629][(j+i+6)%3],1,.066)
 }
 oval3(head,'Cere',amber,0,.004,.586,.144,.106,.21);
 form(head,'Hooked beak',paint(0x403b39,.23),[[.09,.06,.052,.655],[.049,.12,.124,.687],[-.035,.097,.086,.764],[-.113,.045,.048,.802],[-.17,.004,.007,.767]]);
 for(const s of [-1,1]){
  oval3(head,'Eye',amber,s*.196,.058,.456,.058,.052,.071);
  oval3(head,'Pupil',horn,s*.232,.056,.478,.031,.036,.042);
  rod(head,'Brow',umber,[s*.251,.143,.29],[s*.17,.104,.563],.061,.034);
  oval3(head,'Catchlight',paint(0xffedbe),s*.255,.073,.49,.013,.012,.014,6,4);
  const wing=joint(root,'Wing',s*.32,.15,.16),wrist=joint(wing,'Wrist',s*1.72,.015,.22);
  wings.push({wing,wrist,s});
  // Continuous cambered leading edges with layered coverts and split tips.
  oval3(wing,'Shoulder',plume(0x785032),s*.77,.01,-.065,1.145,.206,.56,22,10,(v)=>{v[2]+=.16*s*v[0]});
  oval3(wrist,'Wing hand',plume(0x63412b),s*.48,0,-.114,.816,.12,.44,18,8);
  for(let i=0;i<12;i++){
   const t=i/11;
   feather(wing,[s*(.07+t*1.54),.093,.225],[s*(.15+t*1.98),-.116,-1.50+.31*t+.065*cos(t*5)],.224,[0x4a3429,0x583a2c,0x50352b][i%3],s);
   feather(wing,[s*t*1.65,.155,.28],[s*(.21+t*1.82),.066,-1.03+.4*t],.19,i%2?0x7e5637:0x65442d,s,.105)
  }
  // Separated, swept primaries. The middle fingers are longest.
  const tips=[[.12,-1.56],[.47,-1.49],[.78,-1.41],[1.13,-1.29],[1.52,-1.21],
   [1.95,-1.11],[2.34,-.94],[2.59,-.69],[2.68,-.39],[2.52,-.094],[2.08,.17]];
  for(let i=0;i<11;i++){
   const t=i/10,[span,sweep]=tips[i];
   feather(wrist,[s*(.02+.59*t),.048,-.18+.29*t],[s*span,.29*t*t-.14,sweep],.237-.10*t, i%2?0x352923:0x453229,s);
   feather(wrist,[s*.45*t,.109,.165],[s*(.32+1.06*t),.042,-.85+.96*t],.195,i%2?0x74503a:0x60412f,s)
  }
  for(let i=0;i<16;i++){
   const u=i/15;
   feather(wing,[s*1.62*u,.158,.19+.19*u],[s*(.20+1.84*u),.18,-.66+.32*u+.045*cos(i*5)],.135,i%2?0x98693f:0x795234,s,.093)
  }
  const leg=joint(root,'Leg',s*.255,-.2,-.11),toes=[];
  oval3(leg,'Leg plumage',plume(0x704c32),0,-.157,-.055,.152,.29,.161);
  rod(leg,'Shank',amber,[0,-.308,-.087],[0,-.614,.105],.068,.045);
  for(const i of [-1,0,1,2]){
   const rear=i===2,z=rear?-1:1,x=rear?0:i*.062;
   const toe=joint(leg,'Toe',x*.48,-.599,.105);
   rod(toe,'Scaled toe',amber,[0,0,0],[x,-.055,z*.134],.034,.022);
   rod(toe,'Claw',horn,[x,-.055,z*.134],[x,-.123,z*.143],.026,.015);
   rod(toe,'Hook',horn,[x,-.123,z*.143],[x,-.155,z*.112],.015,.002);
   toes.push({toe,z})
  }
  feet.push({leg,toes,s})
 }
 for(let i=-6;i<=6;i++){
  const u=i/6;
  feather(tail,[.22*u,0,0],[.88*u,.04*u*u,-1.43+.31*u*u],.179,Math.abs(i)%2?0x75513b:0x533a2e)
 }
 for(const part of [root,head,tail,...wings.flatMap(w=>[w.wing,w.wrist])]){
  const layer=joint(null,'Plumage');
  for(const mesh of [...part.children])if(mesh.isMesh)layer.add(mesh);
  part.add(bakeScenery(layer))
 }
 return {root,head,wings,tail,feet}
}
function carriedPose(r,e){
 const t=e.phase,f=e.lift,rush=Math.min(1,e.speed/55);
 r.torso.rotation.z+=e.bank*.42;r.torso.rotation.x+=f*(.08+.16*rush);
 r.head.rotation.x+=f*(.11-.18*rush);
 for(let i=0;i<2;i++){
  const s=i?1:-1,leg=r.legs[i],arm=r.arms[i];
  arm.shoulder.rotation.z+=s*f*(.24+.083*sin(t*.45+s));
  arm.shoulder.rotation.x+=f*(.38*rush+.092*cos(t*.7+s));
  arm.elbow.rotation.x-=.41*f;
  leg.hip.rotation.x+=f*(.36*rush-.13+s*.139*cos(t*.49));
  leg.knee.rotation.x+=f*(.38+.16*rush+s*.11*sin(t*.51));
  leg.ankle.rotation.x+=.29*f
 }
}
// Drive the visible wing stroke and the airflow on the passenger together.
function eagleFlap(e,escort){
 const glide=e.stage==='soar'?seaSmooth((.33+cos((e.clock||0)*1.24+(escort?1.9:0)))/.66):0;
 const rush=Math.min(1,e.speed/(gallopSpeed*swiftFactor));
 const incoming=e.stage==='approach'?1-seaSmooth(e.time/2.18):0;
 return (1-.36*rush)*(1-.44*incoming)*(1-.91*glide)
}
const clawTarget=new T.Vector3(),clawOffset=new T.Vector3(0,-.65,.105);
function drawEagle(p){
 if(p.eagle.phoenix)return phoenix.draw(p);
 const e=p.eagle,escort=p===saba;
 goldenEagle??=eagleRig();
 const {root,head,wings,tail,feet}=escort?(escortEagle??=secondRig(goldenEagle)):goldenEagle;
 const t=e.phase,rush=Math.min(1,e.speed/(gallopSpeed*swiftFactor)),landing=e.stage==='land';
 const incoming=e.stage==='approach'?1-seaSmooth(e.time/2.18):0,leaving=e.stage==='release'?seaSmooth(e.time/1.65):0;
 const approach=escort?e.side:-(saba?.eagle?.side||1);
 const dir=e.stage==='release'?-p.angle:-e.bearing;
 // Approach from ahead and to one side, flare and turn into the carry.
 const side=approach*(11*incoming+12*leaving),front=17*incoming+22*leaving;
 root.position.set(p.x+cos(dir)*side+sin(dir)*front,e.y+(escort?2.21:2.68)+incoming*(3+(escort?10:8)*incoming)+leaving*16,
  -p.s+sin(dir)*side-cos(dir)*front);
 root.rotation.set(-.15*incoming+.14*rush-.28*leaving,pi+p.angle+approach*2.51*seaSmooth(incoming*2.2)-approach*.48*leaving,e.bank*.68-.56*approach*sin(pi*incoming),'YXZ');
 const flap=eagleFlap(e,escort);
 const stroke=sin(t+.21*cos(t)),recover=Math.max(0,cos(t));
 for(const {wing,wrist,s} of wings){
  wing.rotation.z=s*(.124+.68*flap*stroke-s*.17*e.bank);
  wing.rotation.y=s*(.035+.11*rush+.12*flap*recover);
  wrist.rotation.z=s*(-.065+.49*flap*sin(t-1.06));
  wrist.rotation.y=s*(.026+.13*rush+.30*flap*recover);
  wrist.rotation.x=.14*cos(t-.42)*flap
 }
 tail.rotation.x=-.035+.14*flap*sin(t-.85)+.12*rush-.17*landing;
 tail.rotation.y=.44*e.bank;
 head.rotation.z=-.51*e.bank;
 tail.scale.x=1.1-.45*rush+.2*landing;
 head.rotation.y=.088*sin(.46*t)-e.bank*.58;head.rotation.x=.15+.08*sin(t-.25);
 root.updateMatrixWorld(true);
 const model=escort?castModels.saba:null;
 // A wingtip may still be visible when the renderer has culled its rider.
 // In that case leave the feet tucked under the bird, never use stale bones.
 const track=!escort||!!(model?.pose&&e.poseReady);
 const torso=escort?null:rigs.get(p).torso;
 if(escort&&track)model.talonAnchors??=['Arm.R','Arm.L'].map(name=>model.bones.find(b=>b.node.name===name).node);
 for(const {leg,toes,s} of feet){
  // Lock the toe base to the wool on each shoulder while turning or banking.
  const anchor=!track?clawTarget.set(0,0,0):escort?
   clawTarget.set(s*.028,.045,0).applyMatrix4(model.talonAnchors[s>0?1:0].matrixWorld).applyMatrix4(model.pose.matrixWorld):
   clawTarget.set(s*.246,.57,0).applyMatrix4(torso.matrixWorld);
  root.worldToLocal(anchor);
  const reach=track?e.grip:0;
  leg.rotation.x=.86*(1-reach);
  leg.position.set(s*.255,-.2,-.11).lerp(anchor.sub(clawOffset),reach);
  for(const {toe,z} of toes)toe.rotation.x=z*(e.grip*.27-.32*(1-e.grip))
 }
 root.updateMatrixWorld(true);drawTree(root,true)
}
function paintFlight(p,dt,zoom,shoulder,height,hz){
 if(p.eagle.phoenix)return phoenix.camera(p,dt,zoom,shoulder,height,hz);
 const e=p.eagle,f=e.mix,high=seaSmooth(e.height/21);
 const pair=!!saba?.eagle;
 const pull=Math.max(9.6,11.8*F/W,7.8*F/H,pair?23*F/W:0)+high*1.45+e.speed*.016;
 const crane=2.57+high*3.65+fieldHeight*1.6;
 const eye=height+(crane-height)*f;
 const horizon=.5-(crane-2.04)*F/(H*pull);
 const orbit=(pair?.21:.68)*f*(1-high);
 frameWorld(p.x,p.s,heading+orbit,zoom+(pull-zoom)*f,shoulder*(1-f),eye+e.y-floorLevel(p.x,p.s),hz+(horizon-hz)*f,.132+.868*shadeForest(p.s));
 characterPass([p,...(saba?[saba]:[]),...nearbyFolk()],dt)
}
