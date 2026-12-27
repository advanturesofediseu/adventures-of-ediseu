const viewKoxi0={};
// The map pin is the open side of the rack, clear of its collision footprint.
const woodYard=(()=>{
 const pin={id:'koxi',x:-320,s:326,en:'Koxi’s Wood Yard',ka:'კოქსის შეშის საწყობი'};
 landmarks.push(pin);
 const rack={x:-322.4,s:326},trees=[{x:-322,s:313,sign:-1},{x:-322,s:338,sign:1}];
 const a={name:'Koxi',portrait:9,role:'Woodcutter',woodcutter:true,tint:0x30716b};
 const heart=paint(0xe5ac62),ring=paint(0x9a5832),bark={...wood3,tint:0x98623f};
 let bundles,rig;
 function log(g,x,y,z,length,r){
  rod(g,'Bark',bark,[x-length,y,z],[x,y,z],r*.96,r,10);
  rod(g,'Split oak',heart,[x,y,z],[x+.012,y,z],r*.87,r*.87,10);
  rod(g,'Growth ring',ring,[x+.012,y,z],[x+.018,y,z],r*.47,r*.47,9);
  rod(g,'Heartwood',heart,[x+.018,y,z],[x+.022,y,z],r*.36,r*.36,9)
 }
 function build(){
  const shed=joint(null,'Koxi · timber store');
  for(const z of [-1.72,1.72]){
   for(const x of [-.93,.93]){
    rod(shed,'Pine post',wood3,[x,-1.25,z],[x,2.44,z],.115,.095,10);
    for(const y of [.32,2.1])rod(shed,'Iron strap',blackIron,[x,y,z],[x,y+.08,z],.122,.122,10);
    rod(shed,'Knee brace',wood3,[x,1.67,z],[x*.24,2.28,z],.065,.065,7)
   }
   block3(shed,'Tie beam',wood3,0,2.32,z,2.56,.16,.18)
  }
  for(let i=0;i<11;i++)block3(shed,'Weatherboard',bark,-.94,1,i*.306-1.53,.12,2.43,.3);
  for(let i=0;i<14;i++)block3(shed,'Skid',wood3,0,.23,i*.245-1.59,2.08,.18,.24);
  for(const side of [-1,1]){
   for(let i=0;i<14;i++)block3(shed,'Cedar shingle',i%3?wood3:bark,.68*side,2.65,.31*i-2.01,1.6,.11,.309).rotation.z=-side*.46
  }
  rod(shed,'Ridge',bark,[0,3,-2.24],[0,3,2.24],.114,.114);
  // Carved axe and two brass coins on the lintel.
  block3(shed,'Trade sign',bark,1,1.99,0,.11,.51,1.53);
  rod(shed,'Gilt axe',gold,[1.08,1.8,-.53],[1.08,2.16,-.14],.021,.023);
  block3(shed,'Axe blade',silver,1.084,2,-.1,.04,.21,.175).rotation.x=-.69;
  for(const z of [.22,.48])rod(shed,'Price',gold,[1.06,2,z],[1.1,2,z],.104,.104,14);
  putStructure(shed,rack.x,rack.s,0,null,7);
  boundary(rack.x,rack.s,2.1,3.65);barriers.at(-1).home=true;
  bundles=Array.from({length:6},(_,i)=>{
   const stack=joint(null,'Split logs');
   for(let j=0;j<4;j++)for(let k=0;k<2;k++)log(stack,.78-.09*sin(3*i+j*7+k),.44+.209*j+(i>2?.835:0),.982*(i%3-1)+.208*(k-.5),1.56,.112);
   const g=bakeScenery(stack);g.position.copy(shed.position);g.updateMatrixWorld();return g
  });
  for(const [i,b] of trees.entries()){
   b.y=floorLevel(b.x,b.s);
   const stump=joint(null,'Coppice stool');
   rod(stump,'Oak',bark,[0,-.35,0],[0,.42,0],.345,.24,11);
   rod(stump,'Fresh cut',heart,[0,.42,0],[0,.428,0],.209,.208,11);
   putStructure(stump,b.x,b.s,0,b.y,3);
   boundary(b.x,b.s,.54,.54);barriers.at(-1).home=true;
   const oak=tree3(1,1,2+i);
   for(const part of [...oak.children])if(part.name==='Buttress root')oak.remove(part);
   b.crown=bakeScenery(oak)
  }
 }
 function begin(mode){a.mode=mode;a.t=0}
 function reset(stock){
  api.stock=Number.isInteger(stock)?clamp(stock,0,6):3;
  for(const b of trees){b.age=60;b.fall=0}
  Object.assign(a,{x:pin.x,s:pin.s-1.4,angle:0,phase:0,step:0,index:1,load:false});
  begin('wait')
 }
 function walk(q,dt){
  const dx=q.x-a.x,ds=q.s-a.s,r=Math.hypot(dx,ds);
  if(r<.045)return true;
  const err=steerYaw(a,Math.atan2(-dx,ds),5*dt);
  const step=Math.min(r,dt*(a.load?1.69:3.45)*Math.max(0,cos(err)));
  a.x+=dx*step/r;a.s+=ds*step/r;a.phase+=step*2*pi/(a.load?1.53:2.13);
  a.step=step/dt;
  return false
 }
 function tick(dt){
  if(Math.abs(player.x-rack.x)>90||Math.abs(player.s-rack.s)>96)return;
  for(const b of trees)if(b.age<60)b.age+=dt;
  a.t+=dt;a.step=0;
  const ai=globalThis.npcWeather?.units.get(a);
  if(ai&&npcWeather.reacting(a)){
   const step=npcWeather.step(ai,dt);
   a.step=step/(dt||1);a.phase+=step*4;a.t=0;
   if(a.mode!=='shelter'){a.savedTask=a.mode;a.mode='shelter'}
   return
  }
  if(a.mode==='shelter'){
   if(a.savedTask==='fell'){trees[a.index].fall=1;trees[a.index].age=0}
   begin(a.load?'stack':'wait')
  }
  const b=trees[a.index];
  switch(a.mode){
   case 'wait':
    steerYaw(a,-pi/2,dt*3);
    if(a.t>2.5&&trees[1-a.index].age>12){
     a.index=1-a.index;
     a.lane=-320.3+Math.random()*1.5;
     begin('out')
    }
    break;
   case 'out':
    if(walk({x:a.lane,s:326+b.sign*(5+sin(a.lane))},dt))begin('run');
    break;
   case 'run':
    if(walk({x:b.x+.22*b.sign,s:b.s-b.sign*1.07},dt))begin('chop');
    break;
   case 'chop':
    steerYaw(a,b.sign===1?0:pi,dt*5);
    if(a.t>=4.68)begin('fell');
    break;
   case 'fell':
    b.fall=Math.min(1,a.t/1.27)**2;
    if(a.t>=1.62){b.age=0;b.fall=0;a.load=true;begin('back')}
    break;
   case 'back':
    if(walk({x:a.lane,s:326+b.sign*4},dt))begin('store');
    break;
   case 'store':
    if(walk({x:-320.57,s:326+b.sign*.94},dt))begin('stack');
    break;
   case 'stack':
    steerYaw(a,pi/2,dt*5);
    if(a.t>=1.38){api.stock=Math.min(6,api.stock+1);a.load=false;begin('wait')}
  }
 }
 function makeRig(){
  const r=villagerRig(a);
  r.body.scale.set(1.1,1.12,1.16);r.torso.scale.x=1.3;r.head.scale.x=.81;
  for(const arm of r.arms){arm.shoulder.scale.set(1.09,1.02,1.27);arm.hand.scale.set(.85,1,.86)}
  form(r.head,'Rust wool cap',paint(0x873728),[[.359,.008,.008,-.04],[.311,.102,.109,-.021],[.235,.111,.136,-.006]],17);
  form(r.head,'Leather band',leather,[[.252,.113,.138,-.006],[.221,.113,.137,-.006]],17);
  r.axe=joint(r.arms[0].hand,'Wood axe',0,-.03,0);
  rod(r.axe,'Haft',wood3,[0,0,-.17],[0,0,.576],.022,.019,9);
  form(r.axe,'Forged head',blackIron,[[.054,.049,.064,.488],[-.047,.038,.061,.49],[-.148,.021,.11,.5]],8);
  form(r.axe,'Edge',silver,[[-.145,.022,.11,.5],[-.182,.004,.122,.504]],8);
  r.logs=joint(r.torso,'Bundle',.238,.566,.07);r.logs.rotation.y=pi/2;
  log(r.logs,.57,0,0,1.14,.079);log(r.logs,.46,.128,0,.99,.067);
  return r
 }
 function draw(){
  if(!bundles||Math.abs(viewX-rack.x)>115||Math.abs(viewS-rack.s)>125)return;
  for(let i=0;i<api.stock;i++)drawTree(bundles[i]);
  for(const b of trees){
   const g=b.crown,grow=seaSmooth((b.age-4)/7),size=6.2*grow*(1-seaSmooth((b.fall-.88)/.12));
   if(size<.02)continue;
   g.position.set(b.x,b.y+.36,-b.s);g.scale.setScalar(size);
   g.rotation.x=-b.sign*b.fall*1.48;g.updateMatrixWorld();drawTree(g)
  }
  const v=locationOf(a,viewKoxi0);
  if(v.s<.25||v.s>48||Math.abs(v.x)>v.s*W/(2*F)+2)return;
  const r=rig??=makeRig(),run=Math.min(1,a.step/3),stride=sin(a.phase)*run;
  const chop=a.mode==='chop',beat=a.t%1,hit=chop?seaSmooth((beat-.43)/.24)*(1-seaSmooth((beat-.71)/.28)):0;
  const bend=a.mode==='stack'?sin(pi*a.t/1.38):a.mode==='fell'?seaSmooth((a.t-1.06)/.56):0;
  r.body.position.set(a.x,floorLevel(a.x,a.s)+.052*stride*stride,-a.s);r.body.rotation.y=pi+a.angle;
  r.torso.rotation.set(.14*run+.49*hit+.63*bend,-.14*stride+.26*hit,.02*sin(now*2));
  r.head.rotation.x=-.09*run+.13*hit;
  r.logs.visible=a.load;r.axe.rotation.x=chop?-.14+.72*hit:.54;
  for(let i=0;i<2;i++){
   const dir=i?1:-1,leg=r.legs[i],arm=r.arms[i];
   leg.hip.rotation.x=-.82*stride*dir-.16*run-.22*hit;
   leg.knee.rotation.x=.44*run+.36*stride*dir+.28*hit;
   leg.ankle.rotation.x=-leg.hip.rotation.x-leg.knee.rotation.x;
   arm.shoulder.rotation.set(chop?(i?-.4+.26*hit:-2.52+1.89*hit):i&&a.load?-1.62:.64*dir*stride-.14-bend,0,chop?(i?.24:.25):.16*dir);
   arm.elbow.rotation.x=chop?(i?-.85:-.53+.45*hit):i&&a.load?-1.32:-.28-.38*run
  }
  const ai=globalThis.npcWeather?.units.get(a);
  if(ai){
   npcWeather.poseRig(ai,r);r.axe.visible=ai.action!=='sleep';
   if(ai.state==='SLEEP_NIGHT')return;
   if(ai.state==='SHELTERED')r.arms[1].elbow.rotation.x+=.32*sin(now*4.4)
  }
  r.body.updateMatrixWorld();drawTree(r.body,true)
 }
 function near(p){return !combat&&!p.mounted&&!p.tavern&&!p.attack&&!p.dodge&&Math.hypot(Math.max(0,Math.abs(p.x-rack.x)-1.05),Math.max(0,Math.abs(p.s-rack.s)-1.825))<1.9}
 function greet(){
  if(distance(player,a)>3&&!near(player))return false;
  announce(L('Koxi · Firewood is two coins a bundle. Buy it at my rack.','კოქსი · ერთი შეკვრა შეშა ორი მონეტა ღირს. საწყობში იყიდე.'),4);return true
 }
 const api={isYard:true,build,reset,tick,draw,near,greet,pin,worker:a,trees,stock:3};
 return api
})();
