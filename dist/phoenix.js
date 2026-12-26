// The firebird shares the eagle's open-ground checks, escort and grounded
// checkpoints. Its continuous flight dynamics are independent of the renderer.
const phoenix=(()=>{
 const tuning={cruise:26,boost:2.5,gravity:9.81,glide:5,lift:1.30,maxHeight:125,clearance:3.2,
  stroke:7.7,rollTime:.74,tipCount:12};
 const N=tuning.tipCount,blend=(rate,h)=>1-Math.exp(-rate*h);
 const arc=a=>Math.atan2(sin(a),cos(a));
 const vents=[];
 let bird=null;
 function prepare(e,p){
  Object.assign(e,{phoenix:true,yaw:heading,roll:0,rollT:0,rollDir:1,cool:0,forward:0,lateral:0,backing:false,
   climb:0,dive:0,pitch:0,burst:0,clap:0,brake:0,flare:0,shock:0,flap:1,thrust:0,
   thermal:0,clock:0,heat:0,jet:0,trailTime:0,previousTime:0,
   form:'Takeoff_Launch',seed:7401,particles:Array.from({length:246},()=>({life:0})),cursor:0,
   chains:[-1,0,1].map(side=>({side,nodes:Array.from({length:N+1},(_,i)=>({
    x:side*i*.085,y:-i*.084,z:-.68-i*.29,dx:0,dy:0,ax:side*.28,ay:-.32
   }))}))});
  vents.length=0;
  if(typeof headwaters!=='undefined')for(const spring of headwaters.springs)vents.push(spring);
  if(typeof household!=='undefined')vents.push(household.fire);
  if(typeof lamps!=='undefined')for(const lamp of lamps)if(lamp.bowl||lamp.hearth)vents.push(lamp);
  // Additional authored vents and volcanic drafts can use the same footprint.
  if(typeof wildlands!=='undefined'&&wildlands.vents)vents.push(...wildlands.vents);
  for(let i=0;i<18;i++)plumes(e,.016);
  noise(.7,.13,460);tone(230,.5,.065,'sine',895)
 }
 function column(p){
  for(let i=0;i<vents.length;i++){
   const q=vents[i],dx=p.x-q.x,ds=p.s-q.s,r=q.radius||Math.max(5,q.w||0);
   if(dx*dx+ds*ds<r*r)return 1
  }
  return 0
 }
 function roll(p){
  const e=p.eagle;
  if(!e?.phoenix||e.stage!=='soar'||e.cool>0||e.height<5)return;
  e.rollDir=keys.KeyA||keys.ArrowLeft||stickX<-.15||e.bank<-.15?-1:1;
  e.rollT=tuning.rollTime;e.cool=1.35;noise(.42,.1,1050)
 }
 function flare(e){
  e.flare=1;e.shock=1;e.diving=false;
  e.forward*=.78;e.climb=Math.max(2.1,-e.climb*.095);
  noise(.47,.16,260);tone(107,.36,.065,'sine',49)
 }
 function steer(p,e,h){
  const k=tuning,up=!!keys.Space,down=!!(keys.ControlLeft||keys.ControlRight||keys.KeyK);
  const x=clamp(+(keys.KeyD||keys.ArrowRight||0)-+(keys.KeyA||keys.ArrowLeft||0)+stickX,-1,1);
  const z=clamp(+(keys.KeyW||keys.ArrowUp||0)-+(keys.KeyS||keys.ArrowDown||0)+stickY,-1,1);
  // A pull back at speed brakes to a stop. Release and pull again
  // from hover to drift backwards without reversing a high-speed turn.
  if(z>=-.12||keys.KeyJ)e.backing=false;
  else if(e.forward<.25&&e.brake<.06)e.backing=true;
  const stop=z<-.12||!!keys.KeyJ,held=!!(keys.KeyX||keys.KeyR);
  if(!held)e.locked=false;
  const diving=held&&!stop&&!up&&!e.locked&&e.height>Math.max(5.5,-e.climb*.34+3.5);
  if(e.diving&&!diving){flare(e);e.locked=true}
  e.diving=diving;
  const burst=!diving&&!stop&&e.flare<.34&&sprintHeld();
  if(burst&&!e.thrust){
   e.clap=1;noise(.4,.16,460);tone(161,.22,.054,'triangle',46)
  }
  e.thrust=burst;
  const drive=burst||diving||z>.12,passive=!drive&&!stop&&e.forward>4.5;
  const hover=e.forward<5&&!drive;
  const mass=blend(stop?9:burst?5.6:3.85,h);
  e.thermal=column(p);
  e.brake+=((stop?1:0)-e.brake)*blend(9,h);
  e.burst+=((burst?1:0)-e.burst)*blend(burst?10:5,h);
  e.dive+=((diving?1:0)-e.dive)*blend(diving?6:8,h);
  e.cool=Math.max(0,e.cool-h);e.rollT=Math.max(0,e.rollT-h);
  e.roll=e.rollT?e.rollDir*2*pi*seaSmooth(1-e.rollT/k.rollTime):0;
  // At a hover the stick translates relative to the view. At speed, the
  // camera and nose follow the turn together. Orbit remains available.
  const yawInput=hover?0:x,course=arc(heading-e.yaw);
  const bank=clamp(yawInput*1.12+course*1.7,-1.20,1.20);
  e.bank+=(bank-e.bank)*blend(6.7,h);
  const omega=k.gravity*Math.tan(e.bank)/Math.max(8,e.forward);
  const yawStep=clamp(omega,-2.3,2.3)*h;
  e.yaw+=yawStep;
  if(Math.abs(yawInput)>.015)heading+=yawStep;
  if(hover)e.yaw+=arc(heading-e.yaw)*blend(5,h);
  p.angle=-e.yaw;
  if(diving){
   const pitch=(45+39*seaSmooth(e.dive))*pi/180;
   const v=Math.min(108,Math.max(18,Math.hypot(e.forward,e.climb))+
    (k.gravity*sin(pitch)-.00056*(e.climb*e.climb+e.forward*e.forward))*h);
   const tilt=lerpAngle(Math.atan2(-e.climb,e.forward||.001),pitch,blend(7.8,h));
   e.forward=v*cos(tilt);e.climb=-v*sin(tilt)
  }else{
   if(passive){
    const sink=e.forward/k.glide;
    // Convert a fraction of lost potential energy into forward momentum.
    e.forward=Math.sqrt(e.forward*e.forward+2*k.gravity*sink*.38*h)*Math.exp(-.061*h)
   }else{
    const target=burst?k.cruise*k.boost:stop?(e.backing?z*4:0):z>.12?k.cruise*z:0;
    e.forward+=(target-e.forward)*mass
   }
   e.forward*=Math.exp(-2.85*e.flare*h);
   const extra=e.thermal*(k.lift-1);
   const vz=up?15*(1+extra):down?-13:extra*15-(passive?e.forward/k.glide:0);
   if(passive&&!up&&!down&&!e.thermal&&e.flare<.02)e.climb=vz;
   else e.climb+=(vz-e.climb)*blend(8,h)
  }
  e.lateral+=((hover?x*5.4:0)-e.lateral)*blend(7,h);
  const dodge=e.rollT?e.rollDir*10*sin(pi*e.rollT/k.rollTime):0;
  const drift=e.lateral+dodge;
  e.vx=e.forward*sin(e.yaw)+drift*cos(e.yaw);
  e.vs=e.forward*cos(e.yaw)-drift*sin(e.yaw);
  const x1=clamp(p.x+e.vx*h,worldEdge.minX+1,worldEdge.maxX-1);
  const s1=clamp(p.s+e.vs*h,worldEdge.minS+1,worldEdge.maxS-1);
  const ground=eagleFloor(x1,s1);
  // Stop at near-vertical faces rather than teleporting up a cliff.
  if(ground>e.y-k.clearance+Math.max(.45,32*h)){
   e.forward*=Math.exp(-13*h);e.vx=e.vs=0;e.climb=Math.max(7,e.climb);
   if(e.diving){flare(e);e.locked=true}
  }else{
   e.vx=(x1-p.x)/h;e.vs=(s1-p.s)/h;p.x=x1;p.s=s1
  }
  const floor=eagleFloor(p.x,p.s);
  e.y=clamp(e.y+h*e.climb,floor+k.clearance,floor+k.maxHeight);
  e.height=e.y-floor;
  if(e.height<=k.clearance+.001&&e.climb<0){
   e.climb=0;
   if(passive)e.forward*=Math.exp(-1.65*h)
  }else if(e.height>=k.maxHeight-.001&&e.climb>0)e.climb=0;
  e.speed=Math.hypot(e.vx,e.vs,e.climb);
  e.form=e.rollT?'Elemental_Roll_Dodge':diving?'Dive_Swept':e.flare>.12||stop?'Air_Brake_Flare':
   burst?'Sprint_Boost_Flame':up?(hover?'Hover_Up':'Flap_Ascend'):down?'Hover_Down':
   hover?'Idle_Hover':Math.abs(e.bank)>.18?(e.bank<0?'Bank_Left':'Bank_Right'):'Cruise_Glide_Forward'
 }
 function lerpAngle(a,b,f){return a+arc(b-a)*f}
 function animate(e,h){
  const t=e.clock,land=e.stage==='land'||e.stage==='release';
  if(land){
   e.form=e.stage==='release'||e.height<2?'Landing_Perch':'Air_Brake_Flare';
   e.brake+=(1-e.brake)*blend(8,h);e.burst*=Math.exp(-7*h);e.dive*=Math.exp(-7*h)
  }else if(e.stage==='climb')e.form='Flap_Ascend';
  e.flare=Math.max(0,e.flare-h*1.32);e.clap=Math.max(0,e.clap-h*3.8);
  const fast=seaSmooth(e.speed/18),flap=e.stage==='soar'&&!e.diving&&e.climb<2&&!e.rollT?
   1-fast*.96*(1-seaSmooth((cos(t*1.73)-.57)/.36)):1;
  e.flap+=(flap-e.flap)*blend(9,h);
  e.jet=Math.max(e.burst,e.dive);
  e.heat=Math.max(e.jet,e.flare,.18);
  const aim=e.diving?clamp(Math.atan2(-e.climb,Math.max(1,e.forward)),.785,1.48):
    -.215+.282*fast-e.flare*.51-.13*e.brake-.017*Math.max(-12,e.climb);
  e.pitch+=((land?-.21:aim)-e.pitch)*blend(8,h);
  plumes(e,h)
 }
 // Spring-filter the tangents, then integrate fixed-length links. A sharply
 // turning bird shortens the inside ribbon and lifts the outside one.
 function plumes(e,h){
  const t=e.clock,press=Math.max(e.brake,e.flare),speed=seaSmooth(e.speed/20);
  const split=1-e.jet,turn=e.bank/1.2;
  for(const chain of e.chains){
   const side=chain.side,outer=side*turn;
   const points=chain.nodes,base=points[0];
   base.x=side*.13*split;base.y=-.04;
   const length=(3.75+(side?-.45:0)+.42*outer+1.7*e.jet)*(1-.43*(1-e.lift));
   for(let i=1;i<=N;i++){
    const n=points[i],prev=points[i-1],taper=i/N,wave=t*3.9-taper*5.5+side*2;
    const yaw=split*(side*(.36-.14*speed+.69*press+.25*Math.abs(turn))+
     .105*sin(wave)*(1-.49*speed)+turn*(.54-.36*outer)*taper)+.028*sin(wave*1.6);
    const pitch=split*(-.21-.19*(1-speed)+.18*cos(wave)+.37*outer*taper+.15*press)+.025*sin(wave);
    const stiff=260-92*taper;
    n.dx+=(stiff*(yaw-n.ax)-22*n.dx)*h;
    n.dy+=(stiff*(pitch-n.ay)-22*n.dy)*h;
    n.ax+=n.dx*h;n.ay+=n.dy*h;
    const step=length/N;
    n.x=prev.x+step*sin(n.ax)*cos(n.ay);
    n.y=prev.y+step*sin(n.ay);n.z=prev.z-step*cos(n.ax)*cos(n.ay)
   }
  }
 }
 function hud(e){
  const pad=typeof padState!=='undefined'&&padState.style;
  const line=touch?L('Slide up for Solar Burst','ასაჩქარებლად აწიე ჯოისტიკი'):pad?
   L('A / ✕  Up · LB  Down · LT  Dive · B / ○  Roll · ↑  Land','A / ✕  მაღლა · LB  დაბლა · LT  პიკირება · B / ○  ბრუნი · ↑  დაშვება'):
   L('Space / Ctrl  Rise / descend     Shift  Burst     X  Dive     S  Brake     E  Roll     Z  Land',
     'Space / Ctrl  მაღლა / დაბლა    Shift  აჩქარება    X  პიკირება    S  მუხრუჭი    E  ბრუნი    Z  დაშვება');
  $('hint').textContent=e.stage==='soar'?line:e.stage==='land'||e.stage==='release'?L('Landing','დაშვება'):L('Phoenix · Take flight','ფენიქსი · აფრენა');
  $('zone').textContent=(e.thermal?L('Thermal +30%','აღმავალი ჰაერი +30%'):e.thrust?L('Solar Burst','მზის აფეთქება'):L('Phoenix','ფენიქსი'))+'  ·  '+Math.round(e.height)+L(' m',' მ')
 }

 // Four strips of hand-shaped feather colour, from deep red coverts to
 // pale incandescent vanes. The same UVs work in both renderers.
 function plumage(){
  const w=512,h=256,data=new Uint32Array(w*h);
  const colors=[[0x521129,0x9f1a1c,0xe25221],[0x892124,0xd43213,0xffac32],
   [0x9c1d12,0xf56314,0xffed78],[0xcc2404,0xff9b16,0xfff4a0]];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const column=x>>7,v=y/255,u=(x%128)/127,d=Math.abs(2*u-1),a=colors[column];
   const q=clamp(v+.16*(1-d)-.06+.045*sin(v*42+d*13),0,1)*1.999;
   const i=Math.floor(q),k=q-i;
   const barbs=sin(y*1.13+d*52)+.72*cos(y*.77+d*34);
   const edge=column===3?.72+.5*(1-d)+.107*sin(v*49+d*8):1-.41*d*d*d+.048*barbs+(d<.04*(1-v)?.35:0);
   let packed=0xff000000;
   for(let j=0;j<3;j++){
    const lo=a[i]>>(16-j*8)&255,hi=a[i+1]>>(16-j*8)&255;
    packed|=clamp((lo+(hi-lo)*k)*edge,0,255)<<(8*j)
   }
   data[y*w+x]=packed
  }
  textures.solar={w,h,data};atlasSize.solar=[w,h];
  return colors.map((_,i)=>ink('solar',i*128+2,2,i*128+125,253,.39))
 }
 function rig(){
  const root=joint(null,'Three-tailed phoenix'),m=plumage(),wings=[],legs=[],tails=[];
  const gold=paint(0xffb532,.46),coal=paint(0x511219),light=paint(0xfff3a4,1);
  const body=joint(null,'Mantle'),head=joint(null,'Flame crown');
  function feather(g,a,b,width,color,camber=.07,curl=0){
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dz)||1;
   grid(g,'Vane',m[color],4,10,(u,v)=>{
    const r=u*2-1,s=sin(v*pi),w=width*r*(.03+.97*Math.pow(Math.max(0,sin(pi*v**.96)),.61));
    return [a[0]+dx*v-dz*w/len+curl*s*sin(v*6),a[1]+dy*v+camber*s-.26*width*r*r*s,a[2]+dz*v+dx*w/len]
   })
  }
  oval3(body,'Keel',m[0],0,0,.01,.52,.49,1.09,22,12);
  oval3(body,'Crop',m[1],0,.09,.59,.429,.484,.66,20,12);
  oval3(head,'Nape',m[1],0,.064,-.05,.344,.38,.53,16,12);
  oval3(head,'Brow',m[0],0,.153,.21,.305,.265,.37,18,10);
  form(head,'Hooked beak',gold,[[.21,.035,.06,.48],[.138,.16,.21,.54],[.052,.136,.208,.585],
   [-.026,.092,.086,.709],[-.134,.004,.006,.724]],12);
  for(let j=-3;j<=3;j++){
   const h=1-Math.abs(j)*.16;
   feather(head,[.05*j,.22,.19],[j*.165,.43+.57*h,-.26-.7*h],.133,2,.177,.096);
   feather(head,[.07*j,.25,-.04],[j*.136,.24+.46*h,-.66],.132,3,.16,-.073);
   for(let k=0;k<4;k++){
    const a=j*.36;
    feather(body,[.39*sin(a),.426*cos(a)-.024*k,.73-.35*k],
     [.57*sin(a),.51*cos(a)-.04*k,.014-.34*k],.12,k%2,.11)
   }
  }
  for(const side of [-1,1]){
   oval3(head,'Eye mask',coal,side*.23,.176,.405,.069,.111,.158);
   oval3(head,'Sun eye',light,side*.268,.191,.445,.05,.061,.089);
   for(let j=0;j<5;j++){
    feather(head,[side*.18,.236-.075*j,.43],[side*(.45-.02*j),.36-.132*j,-.42],.11,j?1:2,.057);
    rod(body,'Breast chevron',j<3?gold:light,[0,.15-.083*j,1.258-.009*j],
     [side*(.365-.042*j),.34-.074*j,1.021+.023*j],.045,.013)
   }
   const wing=joint(root,'Shoulder',side*.32,.184,.37),outer=joint(wing,'Wrist',side*1.75,.254,.21);
   const arm=joint(null,'Secondaries'),fan=joint(null,'Primaries');
   wings.push({wing,outer,side});
   rod(arm,'Leading edge',m[1],[0,0,0],[side*1.75,.256,.21],.228,.178);
   for(let j=0;j<12;j++){
    const v=j/11;
    feather(arm,[side*1.72*v,.235*v,.13+.21*v],[side*(.26+v*1.96),.12*v-.17,-1.08-.43*v],.224,1,.12);
    feather(arm,[side*1.67*v,.205*v+.16,.12+.21*v],[side*(.26+v*1.94),.205*v-.01,-.71-.32*v],.218,0,.127);
    feather(arm,[side*1.72*v,.26*v+.16,.19+.21*v],[side*(.29+v*1.89),.225*v+.13,-.36-.14*v],.207,1,.09)
   }
   for(let j=0;j<11;j++){
    const v=j/10,q=v*1.39;
    const tip=2.61-.83*v+.17*sin(pi*v);
    feather(fan,[side*.08,.017,.063-.25*v],[side*tip*cos(q),.55-.87*v,-.042-tip*sin(q)],.292-.062*v,2,.03);
    feather(fan,[0,.12,.046-.2*v],[side*1.56*cos(q),.33-.48*v,-.25-1.19*sin(q)],.235,1,.098);
    feather(fan,[-side*.11,.196,.12-.27*v],[side*.99*cos(q),.26-.265*v,-.054-.92*sin(q)],.202,0,.099)
   }
   wing.add(bakeScenery(arm));outer.add(bakeScenery(fan));
   const leg=joint(root,'Tucked leg',side*.19,-.24,-.22);legs.push(leg);
   oval3(leg,'Thigh',m[0],0,-.11,0,.176,.234,.18);
   rod(leg,'Tarsus',gold,[0,-.19,0],[0,-.64,.06],.078,.047);
   for(let i=-1;i<=1;i++){
    rod(leg,'Toe',gold,[0,-.64,.06],[.088*i,-.716,.25],.043,.03);
    rod(leg,'Claw',coal,[.088*i,-.716,.25],[.094*i,-.79,.23],.039,.004)
   }
  }
  const crown=bakeScenery(head);root.add(crown,bakeScenery(body));crown.position.set(0,.384,.89);
  for(let i=0;i<3;i++)tails.push(grid(root,'Solar ribbon',m[3],8,N*3,(u,v)=>[cos(u*2*pi),sin(u*2*pi),-v,.5+.483*cos(u*2*pi),v]));
  return {root,crown,wings,legs,tails,tip:new T.Vector3()}
 }
 function ribbon(mesh,chain,e){
  const a=mesh.geometry.attributes.position,points=chain.nodes;
  for(let j=0;j<=N*3;j++){
   const t=j/(N*3),k=Math.min(N-1,Math.floor(j/3)),f=j/3-k,n=points[k],next=points[k+1];
   const x=n.x+(next.x-n.x)*f,y=n.y+(next.y-n.y)*f,z=n.z+(next.z-n.z)*f;
   const vapor=.032*sin(j*1.23-e.clock*12+chain.side)*sin(pi*t);
   const width=(.066+.06*(1-t)+.19*Math.exp(-((t-.776)**2)/.013)+vapor)*(1-seaSmooth((t-.86)/.14))*(1+.64*e.jet);
   for(let i=0;i<=8;i++){
    const u=i*pi/4,px=width*cos(u),py=width*.54*sin(u);
    a.setXYZ(j*9+i,x+px*cos(n.ax),y+py*cos(n.ay),z+px*sin(n.ax)+py*sin(n.ay))
   }
  }
  a.needsUpdate=true
 }
 function visible(e){return e.stage==='approach'?e.time>.92:e.stage!=='release'||e.time<.44}
 function draw(p){
  const e=p.eagle;
  if(!visible(e))return;
  if(!bird)bird=rig();
  const {root,crown}=bird,phase=e.phase,beat=sin(phase),fold=e.jet,press=Math.max(e.brake,e.flare);
  const expansion=e.stage==='approach'?seaSmooth((e.time-.84)/.41):e.stage==='release'?1-seaSmooth(e.time/.52):1;
  root.scale.setScalar(.38+.62*expansion);
  root.position.set(p.x,e.y+1.08+.74*e.lift+.051*beat*e.flap,-p.s);
  // The model faces local +Z, while positive north is world -Z.
  root.rotation.set(e.pitch,pi+p.angle,e.bank+e.roll+.039*e.lateral,'YXZ');
  crown.rotation.set(-e.pitch*.48,-e.bank*.22,-e.bank*.29);
  for(const w of bird.wings){
   const side=w.side,stroke=e.flap*(1-fold)*(1-.83*press);
   w.wing.rotation.set(.11*stroke*cos(phase),side*(.04+fold*1.16-.32*e.clap),
    side*(.098+.805*beat*stroke+.37*press-.41*e.burst+.19*e.dive),'YZX');
   w.outer.rotation.set(.09*stroke,side*(.05+.39*fold),side*(-.22+.54*sin(phase-.94)*stroke+.18*fold));
   w.outer.scale.x=1-.46*e.burst
  }
  for(const l of bird.legs)l.rotation.x=e.lift*1.33;
  for(let i=0;i<3;i++)ribbon(bird.tails[i],e.chains[i],e);
  root.updateMatrixWorld(true);drawTree(root,true)
 }
 // Spark simulation uses world coordinates and a bounded pool, so hot
 // wake particles remain behind in turns instead of turning with the rig.
 function rand01(e){e.seed=Math.imul(1664525,e.seed)+1013904223>>>0;return e.seed/4294967296}
 function spark(e,pos,ring,vapor){
  const o=e.particles[e.cursor],a=rand01(e)*2*pi;
  e.cursor=(e.cursor+1)%e.particles.length;
  const r=ring?7+6*rand01(e):.16+1.08*rand01(e);
  o.x=pos.x;o.y=pos.y;o.s=-pos.z;
  o.vx=r*sin(a);o.vs=r*cos(a);o.vy=ring?.5+rand01(e):.61+rand01(e)*2.4;
  o.life=o.span=ring?.58:.27+.52*rand01(e);
  o.size=(vapor?.094:.021+rand01(e)*.047)*(1+.62*e.jet);
  o.vapor=vapor
 }
 function glow(x,y,s,r,col,a,distort=0){
  const dx=x-viewX,ds=s-viewS,d=dx*V+ds*U;
  if(d<.39)return;
  const f=F/d,X=.5*W+f*(dx*U-ds*V),Y=cam.hz+(cam.y-y)*f;
  if(distort){gpu?.shimmer?.(X,Y,r*f,d-.25,now,distort);return}
  fireGlow(gpu?.fireSprite,Math.max(.19,d-.14),X,Y,Math.max(1.3,r*f),col,a)
 }
 function effects(p){
  const e=p.eagle,dt=clamp(e.clock-e.previousTime,0,.05);
  e.previousTime=e.clock;
  if(e.stage==='approach'||e.stage==='release'){
   const f=Math.max(0,1-Math.abs(e.time-(e.stage==='approach'?.92:.44))/.43);
   if(f)glow(p.x,e.y+1.12,p.s,3.4,0xffc246,f)
  }
  if(!bird||!visible(e))return;
  const tip=bird.tip,root=bird.root.matrixWorld;
  if(e.heat>.25){
   tip.set(0,-.21,-3.1).applyMatrix4(root);
   glow(tip.x,tip.y,-tip.z,2.04,0,0,e.heat)
  }
  if(e.shock){
   tip.set(0,0,0).applyMatrix4(root);
   for(let i=0;i<68;i++)spark(e,tip,true,false);
   e.shock=0
  }
  glow(p.x,e.y+1.08+.74*e.lift,p.s,2.3+e.burst,0xff651b,.18+.58*e.burst+.28*e.flare);
  for(const tail of e.chains)for(let j=2;j<N;j+=2){
   const n=tail.nodes[j];tip.set(n.x,n.y,n.z).applyMatrix4(root);
   glow(tip.x,tip.y,-tip.z,.42+.26*e.jet+.23*(j>7),0xff7111,.36+.11*sin(e.clock*17+j))
  }
  e.trailTime+=dt*(31+46*seaSmooth(e.speed/22)+122*e.jet+82*(e.rollT>0));
  while(e.trailTime>=1){
   e.trailTime--;
   const wind=(e.rollT||e.forward>20)&&rand01(e)<.22;
   if(wind){
    const w=bird.wings[e.cursor%2];tip.set(2.48*w.side,.47,0).applyMatrix4(w.outer.matrixWorld)
   }else{
    const q=e.chains[Math.floor(rand01(e)*3)].nodes[3+Math.floor(rand01(e)*(N-2))];
    tip.set(q.x,q.y,q.z).applyMatrix4(root)
   }
   const lag=dt*rand01(e);tip.x-=lag*e.vx;tip.z+=lag*e.vs;tip.y-=lag*e.climb;
   spark(e,tip,false,wind&&!e.rollT)
  }
  for(const o of e.particles){
   if(o.life<=0)continue;
   o.life-=dt;o.x+=dt*o.vx;o.s+=dt*o.vs;o.y+=dt*o.vy;
   const t=o.life/o.span,smoke=t<.22;
   const col=o.vapor?0xffedcd:t>.85?0xfffbd5:t>.54?0xffbd29:smoke?0x736667:0xea3109;
   glow(o.x,o.y,o.s,o.size*(smoke?3.6:1+t),col,Math.max(0,t)*(o.vapor?.35:smoke?.55:1))
  }
 }
 function camera(p,dt,zoom,shoulder,height,hz){
  const e=p.eagle,u=e.mix,high=seaSmooth(e.height/22),oldF=F;
  F*=1-.091*e.burst;
  try{
   const pull=Math.max(10.9,14*F/W,9*F/H)+1.32*high+.017*e.speed;
   const crane=3.12+high*(2.47+e.dive*1.71)+fieldHeight*1.51;
   const eye=height+(crane-height)*u,horizon=.49-(crane-1.72)*F/(H*pull);
   const yaw=heading+.58*(1-high)*u*(e.stage==='soar'?0:1);
   frameWorld(p.x,p.s,yaw,zoom+(pull-zoom)*u,shoulder*(1-u),eye+e.y-floorLevel(p.x,p.s),hz+(horizon-hz)*u,.132+.868*shadeForest(p.s));
   frameCast.length=0;frameCast.push(p);if(saba)frameCast.push(saba);
   for(const npc of nearbyFolk())frameCast.push(npc);
   characterPass(frameCast,dt)
  }finally{F=oldF}
 }
 return {tuning,prepare,steer,animate,roll,hud,visible,draw,effects,camera}
})();
