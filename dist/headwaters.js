// Highland headwaters. Shared by the terrain sampler, water meshes and actor poses.
const headwaters=(()=>{
 const pool={x:118,s:1002,w:18,h:17,y:12},springs=[
  {x:92,s:1001,w:4.9,h:4.5,y:14.2,hot:true},
  {x:85,s:1012,w:4.4,h:4.2,y:16.4,hot:true}
 ];
 const pin={id:'cascade',x:98,s:1000,en:'Highland Falls',ka:'მთის ჩანჩქერი'};
 const source=s=>114+4*sin((s-1025)*.084);
 const radius=(q,x,s)=>Math.hypot((x-q.x)/q.w,(s-q.s)/q.h);
 const runY=s=>typeof riverTour!=="undefined"?riverTour.level(s):waterLevel(s)+(12-waterLevel(s))*seaSmooth((s-965)/22);
 function grade(x,s,y){
  if(s<961||s>1112||x<64||x>162)return y;
  const out=Math.abs(x-riverX(s)),channel=Math.abs(x-source(s));
  const slope=seaSmooth((s-1016)/10),upper=56+.063*(s-1026);
  const wave=sin(x*.64+s*.37)+.48*cos(x*.31-s*.78);
  const apron=seaSmooth((s-964)/24)*(1-seaSmooth((s-1076)/34))*
    seaSmooth((x-65)/17)*seaSmooth((161-x)/20);
  // Low outflow, stone beach, near-vertical scarp and a snow-covered upper shelf.
  const bed=runY(s)+1.15+.028*Math.max(0,110-x)+wave*.22;
  const cliff=bed+(upper+1.25+.41*wave-bed)*slope;
  const crags=seaSmooth((Math.abs(x-114)-5)/9)*slope*(1-slope)*12*wave;
  y+=(cliff+crags-y)*apron;
  if(s<1002){
   const flow=seaSmooth((s-962)/5)*seaSmooth((1001-s)/11);
   const gorge=runY(s)-.56+1.46*seaSmooth((out-3)/3.7);
   y+=(gorge-y)*flow*seaSmooth((10-out)/4)
  }
  const d=radius(pool,x,s);
  if(d<1.34&&s<1021){
   const lake=12-2.85+3.99*seaSmooth((d-.57+.012*wave)/.55);
   y+=(lake-y)*seaSmooth((1.33-d)/.34)*seaSmooth((1020-s)/4)
  }
  for(const q of springs){
   const r=radius(q,x,s);
   if(r<1.68)y+=(q.y-.84+1.36*seaSmooth((r-.53)/.59)-y)*seaSmooth((1.68-r)/.59)
  }
  if(s>1021){
   const trough=upper-.65+1.77*seaSmooth((channel-3.2)/4.4);
   y+=(trough-y)*seaSmooth((s-1021)/4)*seaSmooth((10-channel)/4)*seaSmooth((1075-s)/9)
  }
  return y
 }
 function at(p){
  if(p&&p.s>390&&p.s<486&&typeof caverns!=='undefined')return caverns.water(p);
  if(!p||p.s<984||p.s>1020||p.x<79||p.x>137)return;
  return springs.find(q=>radius(q,p.x,p.s)<.96)||(radius(pool,p.x,p.s)<1.01?pool:null)
 }
 function wet(p){
  if(!p||p.mounted||p.flight||p.eagle||p.traverse||p.launch||p.dive||p.tavern||combat||rideTransition)return;
  const q=at(p);
  if(q&&!q.hot&&floorLevel(p.x,p.s)<q.y-.55)return q
 }
 // Only take over a normal jump on the upper shelf, directly above deep water.
 const landing={x:116,s:1005},windup=.28,gravity=12,lift=6;
 function canDive(p){
  return p&&p.s>=1024.6&&p.s<=1029&&Math.abs(p.x-114)<=5.3&&
   !p.dive&&!p.mounted&&!p.eagle&&!p.traverse&&!p.flight&&!p.roof&&!p.launch&&
   !p.petFox&&!p.petBear&&!p.petPenguin&&!p.tavern&&!p.attack&&!p.dodge&&!p.hurt&&!p.fishing&&!p.reeling&&
   !combat&&!rideTransition&&!voyage&&!offshore&&!encounter&&!descent&&!film&&!concert
 }
 function dive(p){
  if(!canDive(p))return false;
  const y=floorLevel(p.x,p.s),target=Math.atan2(landing.x-p.x,landing.s-p.s);
  const duration=(lift+Math.sqrt(lift*lift+2*gravity*(y-pool.y+1.09)))/gravity;
  p.dive={x:p.x,s:p.s,y0:y,y,time:0,duration,target,angle:p.angle,yaw:heading,turn:0,u:0};
  p.guard=false;p.speed=p.walkSpeed=p.gait=0;p.stow=.64;p.bladeRest=4;
  return true
 }
 const arc=angle=>Math.atan2(sin(angle),cos(angle));
 function advanceDive(p,dt){
  const a=p.dive;a.time+=dt;
  const t=clamp(a.time-windup,0,a.duration),u=a.u=t/a.duration;
  p.angle=a.angle+arc(-a.target-a.angle)*seaSmooth(a.time/windup);
  // A little extra travel off the lip keeps the tuck clear of the falling sheet.
  const f=u*(1+.28*(1-u));
  p.x=a.x+(landing.x-a.x)*f;p.s=a.s+(landing.s-a.s)*f;
  a.y=a.y0+t*(lift-.5*gravity*t);
  a.turn=2*pi*seaSmooth((u-.04)/.69);
  const side=sin(a.yaw)<0?-1.12:1.12;
  heading=a.yaw+arc(side-a.yaw)*seaSmooth(a.time/1.14)+arc(a.target-side)*seaSmooth((u-.63)/.37);
  if(u<1)return;
  delete p.dive;
  p.freshWater={level:pool.y,depth:1,speed:0,swim:0,phase:0,splash:now};
  noise(.49,.30,1200);checkpoint()
 }
 function canRest(p){
  const q=at(p);
  if(q?.hot&&!combat&&!p.mounted&&!p.eagle&&!p.traverse&&!p.launch&&!p.flight&&!rideTransition&&!p.attack&&!p.dodge)return q
 }
 function toggle(p){
  const q=canRest(p);if(!q)return false;
  if(p.bathing){delete p.bathing;checkpoint();return true}
  p.bathing={q,time:0,x:p.x,s:p.s};
  p.speed=0;p.stow=.64;p.bladeRest=4;
  announce(L('Hot spring · Restoring health and energy','ცხელი წყარო · ჯანმრთელობა და ენერგია აღდგება'),3);
  return true
 }
 function tick(p,dt){
  const b=p.bathing;
  if(b){
   if(!canRest(p)||input().some(v=>Math.abs(v)>.05)||p.guard||p.hurt||keys.KeyJ){delete p.bathing;checkpoint()}
   else{
    b.time+=dt;const t=seaSmooth(b.time/1.3);
    p.x=b.x+(b.q.x-b.x)*t;p.s=b.s+(b.q.s-b.s)*t;p.speed=0;
    p.hp=Math.min(100,p.hp+dt*8);p.stamina=Math.min(100,p.stamina+dt*17);
    if((b.time>=1.3&&b.time-dt<1.3)||(!b.recovered&&p.hp===100&&p.stamina===100)){b.recovered=p.hp===100&&p.stamina===100;checkpoint()}
   }
  }
  for(const a of [p,saba]){
   if(!a)continue;
   const q=wet(a);
   if(!q){a.freshWater=null;continue}
   const v=a.freshWater??={phase:0,swim:0,level:q.y};
   v.speed=a.speed;v.depth=seaSmooth((q.y-floorLevel(a.x,a.s)-.55)/.9);
   v.swim+=((a.speed>3?1:0)-v.swim)*(1-Math.exp(-dt*6));
   v.phase+=dt*(1.37+Math.min(1,a.speed/2.1)*(3.27-.36*v.swim))
  }
 }
 function drawActor(a){
  if(mode!=='play'||concert||offshore||voyage)return false;
  if(a===player&&a.bathing){
   const b=a.bathing;
   b.pose??={swim:0,phase:0,level:b.q.y,depth:0};
   b.pose.soak=seaSmooth(b.time/1.2);
   seaHero(b.pose,null);return true
  }
  if(!a.freshWater||!wet(a))return false;
  if(a===player){seaHero(a.freshWater,null);swimRipples(a.freshWater,a);return true}
  if(a===saba&&castModels.saba){
   const v=a.freshWater;
   seaArcher(null,0,{buddy:v});return true
  }
  return false
 }
 let fixed,spray,steam;
 function build(){
  iceTextures();
  const g=joint(null,'Highland Falls');
  const water=ink('polarWater',0,0,255,255,.18,0x94f9e6),
   ribbon=ink('falling',0,0,127,127,0,0xe0ffff),
   ice=paint(0xd9e8eb,.13),rock={...rockFace,tint:0x758897};
  function sheet(q,mat){
   grid(g,'Spring',mat,56,9,(u,v)=>[q.x+q.w*1.11*v*sin(2*pi*u),q.y,-q.s-q.h*1.11*v*cos(2*pi*u),u,v],true,true)
  }
  if(typeof riverTour==="undefined")sheet(pool,water);
  for(const q of springs){
   sheet(q,ink('polarWater',0,0,255,255,.14,0x78ffcb));
   for(let i=0;i<26;i++){
    const t=i*2*pi/26,x=q.x+q.w*cos(t),s=q.s+q.h*sin(t);
    if(cos(t)>.7||sin(t)<-.84)continue;
    oval3(g,'Mineral rim',rock,x,q.y+.11,-s,.7,.22+.19*cos(i*3.1),.66,7,4)
   }
  }
  if(typeof riverTour==='undefined')grid(g,'River outlet',water,12,40,(u,v)=>{
   const s=964+31*v;return [riverX(s)+(u-.5)*11,runY(s),-s,u,v]
  },true);
  const lip=1025.3,lipY=56+.063*(lip-1026);
  grid(g,'Meltwater feed',water,12,48,(u,v)=>{
   const s=lip+(1075-lip)*v;return [source(s)+(u-.5)*12,56+.063*(s-1026),-s,u,v]
  },true);
  // Share edge positions across strips and with the feed. Independent
  // offsets exposed slivers of bare rock when seen from the side.
  for(let j=0;j<5;j++){
   grid(g,'Meltwater veil',ribbon,8,36,(u,v)=>{
    const t=v*v,lane=j+u,x=source(lip)+(lane-2.5)*(2.4+.03*t);
    const s=lip-9.7*v-seaSmooth(v*8)*(.27*cos(x*2.1)+.1*sin(v*33+lane));
    return [x+.18*sin(lane*4+17*v)*v,lipY-45.1*t,-s,u,t]
   })
  }
  for(let i=0;i<62;i++){
   const side=i%2?1:-1,k=i>>1,x=114+side*(6.5+(k%6)*2.37+.36*sin(i*9)),s=1018+Math.floor(k/6)*1.43;
   const y=grade(x,s,50);
   oval3(g,'Basalt shelf',rock,x,y-1.06,-s,1.6+sin(i)*.59,3+2.3*cos(i*6),2.05,8,5);
   if(k>=24)oval3(g,'Snow cap',ice,x,y+1.56+2.3*cos(i*6),-s,1.56,.62,2,8,4)
  }
  for(let i=0;i<39;i++){
   const x=107+i*.36,y=12+.13*sin(i*6.7);
   oval3(g,'Churn',ice,x,y,-1015.9+sin(i*2),.94,.13+.14*cos(i)**2,.91,7,4)
  }
  fixed=bakeScenery(g);fixed.updateMatrixWorld();
  spray=oval3(joint(null,'Spray'),'Droplet',ice,0,0,0,.072,.14,.075,5,3);
  steam=oval3(joint(null,'Steam'),'Steam',paint(0xc3f5f4),0,0,0,.038,.057,.043,5,3)
 }
 function draw(){
  if(Math.abs(viewX-113)>315||Math.abs(viewS-1020)>330)return;
  if(!fixed)build();
  drawTree(fixed);
  if(Math.hypot(viewX-114,viewS-1016)<69){
   const impact=player?.freshWater?.splash;
   if(impact!=null&&now-impact<.64){
    const t=(now-impact)/.64;
    for(let j=0;j<34;j++){
     const r=.23+t*(1.1+1.2*sin(j*4)**2);
     spray.position.set(landing.x+r*sin(j*2.4),pool.y+t*(1-t)*(3+4*cos(j)**2),-landing.s+r*cos(j*2.4));
     spray.scale.setScalar((.19+.39*sin(8*j)**2)*(1-t));spray.updateMatrixWorld();drawTree(spray)
    }
   }
   for(let j=0;j<53;j++){
    const t=(now*(.63+.48*cos(j)**2)+j*.618)%1;
    spray.position.set(114+6.46*sin(j*8)+.78*t*cos(j*5),12+8.5*t*(1-t),-1016+3.1*t+cos(j));
    spray.scale.setScalar(.44+1.25*(1-t));spray.updateMatrixWorld();drawTree(spray)
   }
  }
  for(const q of springs)if(Math.hypot(viewX-q.x,viewS-q.s)<32){
   for(let j=0;j<26;j++){
    const t=(now*.42+.618*j)%1;
    steam.position.set(q.x+3.48*sin(j*3.4)+.48*t*t,q.y+.065+1.42*t,-q.s+2.91*cos(5*j)+.09*sin(j+now));
    steam.scale.setScalar(.08+.49*sin(pi*t));steam.updateMatrixWorld();drawTree(steam)
   }
  }
 }
 return {pin,springs,pool,grade,at,wet,canDive,dive,advanceDive,canRest,toggle,tick,draw,drawActor}
})();
landmarks.push(headwaters.pin,snowVillage.pin,...snowVillage.coves);
