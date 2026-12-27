/* Placement and choreography are separate from costume geometry. An actor
 * has a work mark, a possible second mark, and a dedicated refuge. Nav paths
 * are computed on assignment / interruption, never on an animation frame. */
const OasisLife=(()=>{
 const {sin,cos,PI,hypot,abs,min,max}=Math;
 const {M,ball,stick,panel,lathe,loop,basket,jug}=OasisResidents;
 function station(job,g){
  const wood=M.wood,iron=M.iron;
  switch(job){
   case 'smith':
    lathe(g,wood,[[.59,.24,.25],[-.15,.284,.273]],9);
    panel(g,iron,0,.63,0,.38,.14,.31);panel(g,iron,0,.754,0,.231,.161,.176);
    panel(g,iron,0,.887,0,.57,.14,.23);stick(g,iron,[-.21,.872,0],[-.487,.878,0],.095,.012);
    for(let i=0;i<3;i++)stick(g,iron,[.22,.03,.27+i*.063],[.73,.06,.31+i*.06],.036);
    break;
   case 'baker':
    ball(g,M.clay,0,.55,0,.793,.81,.728,12);
    ball(g,M.iron,0,.752,-.59,.406,.379,.142);
    panel(g,M.sand,0,.533,-.615,1.06,.159,.78);
    lathe(g,M.clay,[[1.58,.157,.151],[1.27,.206,.211]]);
    for(let i=0;i<5;i++)ball(g,M.reed,-.89,.354+i*.065,-.29,.26,.067,.246);
    panel(g,wood,-.89,.123,-.28,.54,.38,.54);break;
   case 'dyer':
    lathe(g,M.clay,[[.828,.438,.429],[.109,.386,.389],[-.15,.309,.301]],12);
    lathe(g,M.indigo,[[.753,.002,.002],[.753,.43,.428]]);
    for(const k of [.22,.68,.812])lathe(g,M.hide,[[k,.454,.451],[k-.053,.451,.449]]);
    break;
   case 'builder':
    for(let k=0;k<4;k++)stick(g,k%2?M.hide:wood,[-.81,.1+.21*k,0],[.81,.1+.21*k,0],.134);
    for(let i=0;i<2;i++)panel(g,M.reed,.336-i*.67,.371,0,.04,.894,.262);
    break;
   case 'weaver':
    for(const k of [-1,1]){
     stick(g,wood,[.663*k,-.16,0],[.663*k,1.72,0],.052);
     stick(g,M.hide,[-.74,.963+.57*k,0],[.74,.963+.57*k,0],.051)
    }
    for(let i=-8;i<=8;i++)stick(g,M.linen,[i*.068,.395,0],[i*.068,1.545,0],.009);
    for(let i=0;i<9;i++)panel(g,[M.red,M.saffron,M.linen,M.teal][i%4],0,.427+i*.063,-.021,1.18,.065,.023);
    break;
   case 'basket':case 'helper':
    basket(g,false);g.children.forEach(o=>o.position.y+=.114);
    for(let i=-2;i<=2;i++)stick(g,M.reed,[.057,.044,.059*i],[.74,.106,.061*i],.018);break;
   case 'potter':
    lathe(g,wood,[[.631,.23,.23],[-.131,.29,.29]]);
    lathe(g,M.sand,[[.68,.41,.41],[.631,.41,.41]]);
    jug(g,M.clay,0,.802,0,.166);break;
   case 'gather':
    for(let i=-4;i<=4;i++)ball(g,i%2?M.olive:M.sage,i*.061,.118,.061*sin(2*i),.047,.22,.056).rotation.z=-.11*i;
    break;
   case 'draw':
    for(let i=0;i<15;i++){
     let b=i*PI/8;
     stick(g,M.hide,[.155*sin(b),.013,.138*cos(b)],[.155*sin(b+.4),.013,.138*cos(b+.4)],.009)
    }
  }
 }
 function populate(v){
  const {cx,cs,people,lots,horses,towers,local,cover,put,solid,H}=v;
  const point=(x,s,a=0)=>({x:cx+x,s:cs+s,a});
  const at=(l,u,z,d=0)=>({...local(l,u,z),a:l.a+d});
  const mark=(id,u,z,d=0)=>at(lots[id],u,z,d);
  const berth=(i,u=0)=>mark(i,u*lots[i].scale,lots[i].doorZ);
  function shade(p){
   const g=joint(null,'Caravan awning');
   for(const k of [-1,1])for(const l of [-1,1])stick(g,M.wood,[1.44*k,-.39,1.37*l],[1.44*k,2.61+.16*k,1.37*l],.054);
   grid(g,'Hide shade',{...M.clay,windCloth:true},12,8,(x,y)=>[3*x-1.5,2.61+.32*(x-.5)-.23*OasisCraft.sag(x)-.14*OasisCraft.sag(y),2.84*y-1.42]);
   put(OasisCraft.finish(g),p.x,p.s,p.a);
   v.shadows.push({x:p.x,s:p.s,h:2.53,r:1.72});
   return cover(p,'awning')
  }
  const schedule={};
  function work(job,post,roof,end=null,pace=1.04,hold=3,fire=null){
   if(!post||!roof||schedule[job])throw Error('Missing or duplicate post '+job);
   schedule[job]={post,roof,end,pace,hold,fire}
  }
  // Behind the counters, with a clear entrance at each end. Front-side
  // shelter marks are reserved for visitors so no one crosses a counter.
  for(const [key,i,u] of [['merchant',0,-.74],['fan',0,.78],['vendor',2,.4],['scribe',15,-.63]]){
   const p=mark(i,u,-.687);
   work(key,p,mark(i,u,-1.39),null,0)
  }
  // Stepped basin. Each play area has its own route up to the closest fly.
  work('carrier',point(-12.35,-1,1.57),berth(12,-1),point(-18.6,-5.2,-.87),1.02,2.2);
  work('herbalist',point(10.99,2.45,-1.82),berth(4),point(17.48,6.17,1.8),1.1);
  work('pitcher',point(9,-5.93,-.99),berth(2),point(16.8,-8.09,1.08),.89,2.2);
  work('jar',point(-9.5,5.6,2.18),berth(10,1),point(-16.1,8.26,-2.1),1,2.5);
  work('splash',point(-.33,-7.98,3.09),berth(15,1.26));
  work('skip',point(3.84,7.47,-.46),berth(7,-1.6));
  work('gather',point(-5.88,9.07,1.74),berth(8,1));
  work('dates',mark(1,1.29,3.55,-.61),berth(1,1.28));
  work('elder',point(1.49,30.9,-.73),point(1.3,43.7),null,0,4,point(3.4,37.63));
  work('seer',point(-2.19,44.9,.26),point(-2.9,47));
  work('keeper',point(-3.16,38.26,-2.29),point(-1.57,42.5),point(3.14,38.26,2.32),1.15,3.6);
  work('healer',point(-1.97,30.18,.54),berth(8,-1.12),point(-9.33,25.9,.89),.88,5);
  work('draw',point(.25,29.6,-.22),berth(7,1.47));
  work('beads',point(2.75,28.73,-2.2),berth(7,.03));
  work('dance',point(-2.14,27.71,1.2),point(-.48,42.18));
  work('stick',point(5.87,29.51,.52),point(2.45,42.48));
  // Household crafts and apprentices. Keep stations facing their artisan.
  const stations={smith:.778,builder:.748,dyer:.72,weaver:.64,basket:.59,baker:1.46,
   potter:.799,helper:.51,gather:.39,draw:.31};
  for(const [key,i,u] of [['smith',50,-1.12],['builder',33,-.52],['dyer',64,.4],['baker',115,-.8],['potter',128,.66],['weaver',116,.16],['basket',116,-1.8],['helper',116,1.69]]){
   const p=mark(i,u,i===116?3.35:5.67);
   work(key,p,berth(i,u),null,0)
  }
  work('messenger',mark(33,1.11,4.85),berth(33,1.24),mark(34,.26,4.85),2.25,1.46);
  work('sister',mark(64,-1.52,4.36),berth(64,-1.52),mark(65,.71,4.94),1.86,2.26);
  work('runner',point(-19,-34,-1.66),berth(128,-1.52),point(-4.38,-33.5,1.63),2.72,.63);
  work('chase',point(5.3,-30.15,.47),berth(0,1.38),point(16.67,-27.8,1.52),2.35,.75);
  work('hauler',point(29.5,-7.24,.26),berth(3,-1.38),point(28.83,.34,2.37),1.12,2.54);
  work('bow',mark(52,1.09,4.8),berth(52,1.17));
  work('scout',mark(63,-1.32,5.63),berth(63,-1.29),mark(63,2.5,7.95),1.24,4);
  work('junior',mark(126,-1.28,6.5),berth(126,-1.15),mark(126,2.55,7.37),.92,5);
  const tower=towers[0];
  work('guard',at(tower,-4.7,4.62),shade(at(tower,-5.34,-1.21)),at(tower,5.2,4.63),1.45,2.43);
  for(const [key,i] of [['handler',2],['stable',3],['rider',6]]){
   const horse=horses[i],h={x:horse.x,s:horse.s,a:horse.angle+PI};
   horse.restAngle=horse.angle;
   work(key,at(h,key==='stable'?.82:1.17,.14,-PI/2),shade(at(h,4.46,-.49)),key==='stable'?null:at(h,1.46,-1.57,-PI/2),.81,5)
  }
  for(const [key,reach] of Object.entries(stations)){
   const pos=at(schedule[key].post,0,reach),g=joint(null,key+' workshop');
   station(key,g);put(OasisCraft.finish(g),pos.x,pos.s,pos.a);
   if(['baker','smith','dyer','builder','weaver','potter'].includes(key))solid(pos,key==='builder'?1.68:key==='weaver'?1.38:.74,key==='weaver'?.125:key==='baker'?1.4:.53,1.05);
   if(key==='smith'||key==='baker'){
    const fire=key==='smith'?at(pos,-1.45,0):pos;
    if(key==='smith'){
     const pit=joint(null,'Clay forge');
     lathe(pit,M.clay,[[.68,.51,.49],[.51,.44,.43],[-.213,.47,.43]]);
     put(OasisCraft.finish(pit),fire.x,fire.s,fire.a)
    }
    atmosphereLights.registerCampfire({...fire,y:H(fire.x,fire.s)+(key==='smith'?.78:1.67)},{sector:6,always:true,smokeOnly:key==='baker'})
   }
  }
  for(const def of OasisResidents.cast){
   const {post,roof,end,pace,hold,fire}=schedule[def.job],i=people.length,phase=(i*2.39996)%(2*PI);
   const a={...def,index:i,name:def.role,x:post.x,s:post.s,angle:post.a,phase,clock:phase,stand:post,
    away:end,goal:null,pace,hold,wait:hold*(.2+.7*abs(sin(phase))),next:end,path:null,part:0,
    stride:0,speed:0,walk:0,work:1,rest:0,spin:0,shield:0,awe:0,run:clamp((pace-1.38)/1.14,0,1)};
   a.shelterPoint=roof;a.homePoint=roof;
   const state=npcWeather.register(a,'travelers',{homePoint:roof,shelterPoint:roof,firePoint:fire,
    nightShift:a.job==='keeper'||a.job==='guard',localLife:true,shadeBreak:!!end&&!a.child});
   if(a.job==='keeper')a.lamp=atmosphereLights.registerLantern({x:a.x,s:a.s,y:H(a.x,a.s)+1},{sector:6,base:.8});
   a.ai=state;people.push(a)
  }
 }
 function route(a,to){
  a.goal=to;a.part=0;
  a.path=walkRoute(a,to,.245);
  if(!a.path)a.wait=2
 }
 function step(a,dt,w){
  const q=a.ai,busy=q.state==='IDLE_WORK'&&!q.pending;
  const effect=busy?'job':q.pending?'wait':q.action;
  if(effect!==a.effect){
   if(a.effect!==undefined&&busy){
    a.next=a.away;route(a,a.stand)
   }else if(!busy){
    a.goal=null;a.path=null;
    if(!q.pending&&q.goal)route(a,q.goal)
   }
   a.effect=effect
  }
  const awe=effect==='awe'&&npcWeather.clock-q.since<1.85;
  const safe=q.state==='SHELTERED'||q.state==='HUDDLE'||q.state==='SLEEP_NIGHT';
  a.clock+=dt;
  if(!a.path&&!q.pending&&!safe&&(a.wait-=dt)<=0){
   if(a.goal)route(a,a.goal);
   else if(busy&&a.next){
    route(a,a.next);a.next=a.next===a.stand?a.away:a.stand
   }
  }
  let travel=0;
  if(a.path&&!awe&&!safe){
   const goal=a.path[a.part],x=goal.x-a.x,s=goal.s-a.s,d=hypot(x,s);
   if(d<.032){
    if(++a.part>=a.path.length){
     a.path=null;a.facing=a.goal.a??a.angle;a.goal=null;a.wait=a.hold;
     if(!busy)npcWeather.arrive(q)
    }
   }else{
    const e=steerYaw(a,Math.atan2(x,-s),5.6*dt);
    const pace=busy?a.pace||1:effect==='awe'?.89:q.state==='FLEE_STORM'?2.32:1.44;
    travel=min(d,dt*pace*max(.016,cos(e))*(a.age<6?.83:1));
    a.x+=x*travel/d;a.s+=s*travel/d;
    a.stride+=travel*4.67/(a.scale*(1+.42*a.run))
   }
  }else if(a.facing!=null)steerYaw(a,a.facing,dt*3);
  a.speed=dt?travel/dt:0;
  const mix=1-Math.exp(-dt*9);
  a.walk+=(min(1,a.speed/1.08)-a.walk)*mix;
  a.work+=(+busy-a.work)*mix;
  a.rest+=(+safe-a.rest)*mix;
  a.shield+=(+(effect==='shield')-a.shield)*mix;
  a.awe+=(+(awe||effect==='wait')-a.awe)*mix;
  if(a.job==='dance')a.spin=(a.spin+dt*a.work*(1.03+.44*w.windStrength))%(2*PI);
  if(a.lamp){
   const l=a.lamp;l.x=a.x+.24*cos(a.angle)+.09*sin(a.angle);l.s=a.s+.24*sin(a.angle)-.09*cos(a.angle);
   l.y=floorLevel(a.x,a.s)+a.scale*(1.02-.23*a.rest)
  }
 }
 function animate(town,dt,p,w){
  for(const a of town.people)if((a.x-p.x)**2+(a.s-p.s)**2<93*93)step(a,dt,w);
  for(const h of town.horses){
   h.restAngle??=h.angle;
   steerYaw(h,w.currentWeather==='sandstorm'?Math.atan2(w.windDirection.x,-w.windDirection.s):h.restAngle,dt*1.4)
  }
 }
 function effects(a){
  const g=joint(null,'Oasis detail');
  if(a.job==='chase'){
   ball(g,M.linen,0,.236,0,.128,.139,.212);
   ball(g,M.clay,0,.338,.124,.089,.138,.076);
   ball(g,M.red,0,.469,.156,.029,.044,.075);
   stick(g,M.reed,[0,.36,.161],[0,.339,.264],.045,.004);
   for(const k of [-1,1]){
    stick(g,M.night,[0,.278,-.143],[k*.091,.421,-.274],.068,.023);
    ball(g,M.braid,.069*k,.377,.161,.013);
    stick(g,M.reed,[k*.05,0,.025],[k*.05,.153,-.023],.012)
   }
   return bakeScenery(g)
  }
  for(let i=0;i<7;i++)ball(g,i%2?M.lake:M.white,0,0,0,.024,.046,.022,5);
  return g
 }
 function play(a){
  if(a.work<.65)return;
  const t=a.clock;
  if(a.job==='chase'){
   const bird=a.effectRig??=effects(a);
   const dx=1.11*sin(a.angle)+.33*cos(a.angle),ds=-1.11*cos(a.angle)+.33*sin(a.angle);
   const x=a.x+dx,s=a.s+ds;
   bird.position.set(x,floorLevel(x,s)+.059*abs(sin(t*12))*a.walk,-s);
   bird.rotation.set(.19*sin(8*t),a.angle,.09*cos(t*13),'YXZ');bird.updateMatrixWorld();drawTree(bird,true)
  }
  if(a.job!=='skip'&&a.job!=='splash')return;
  const skip=a.job==='skip',g=a.effectRig??=effects(a);
  const u=skip?((t*4+a.phase-1.57)/(2*PI)+1)%1:((t*2.5+a.phase)/(2*PI)+.1)%1;
  if(u>.5)return;
  const f=skip?1.46+4.3*u:.71;
  g.position.set(a.x+f*sin(a.angle),26.904,-a.s+f*cos(a.angle));
  const phase=skip?(u*6)%1:u*2;
  for(let i=0;i<7;i++){
   const d=.387*phase;
   g.children[i].position.set(d*sin(4*i),(.18+.03*i)*4*phase*(1-phase),d*cos(4*i))
  }
  g.updateMatrixWorld();drawTree(g,true)
 }
 function draw(town){
  const prior=actorTier;
  const range=gpu?88:49;
  // Start on the far side of the draw boundary, including behind the
  // camera. Prioritize visible arrivals after a fast travel or save load.
  let next,score=Infinity;
  for(const a of town.people){
   if(a.rig)continue;
   const d=actorRange2(a);
   if(d>(range+18)**2)continue;
   const q=locationOf(a,viewLife0);
   const priority=d+(q.s<.16||abs(q.x)>q.s*W/(2*F)+1.6?range*range:0);
   if(priority<score){next=a;score=priority}
  }
  if(next)next.rig=OasisResidents.rig(next);
  for(const a of town.people){
   const d=actorRange2(a);
   if(d>range*range)continue;
   const q=locationOf(a,viewLife0);
   if(q.s<.16||abs(q.x)>q.s*W/(2*F)+1.6)continue;
   const tier=characterTier(a,d);
   if(!a.rig&&tier!==0)continue;
   const r=a.rig??=OasisResidents.rig(a);
   actorTier=tier;
   OasisResidents.pose(a,r,a.ai,weatherManager);drawTree(r.body,true);
   if(d<18*18)play(a)
  }
  actorTier=prior
 }
 return {populate,animate,draw,step}
})();
