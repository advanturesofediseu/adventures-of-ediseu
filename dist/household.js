// Lakeside household. One regional clock, five independent schedules.
// Only the arrival milestone and elapsed polar time belong to the save.
const household=(()=>{
 const pos=(x,s)=>({x,s}),fire=pos(67.5,1447.8),adults=snowVillage.people;
 const cradles=[pos(66.46,1449.19),pos(67.13,1449.37),pos(67.78,1449.44)];
 const work={
  warm:[66,1447.7],cook:[68.78,1448.15],feed:[68.79,1447.52],
  hides:[69.68,1450.54],sweep:[70,1447.15],blocks:[69.87,1444.88],
  fish:[63.65,1447.4],wood:[69.37,1444.37],trap:[64.13,1439.72],
  patrol:[65.77,1455.36],watch:[64.57,1452.45],cradle:[68.4,1449.65]
 };
 const schedules=[
  {cook:4,hides:3,feed:3,warm:2,sweep:2,story:3,watch:1,blocks:1},
  {fish:6,wood:3,trap:3,patrol:3,watch:2,warm:2,story:2,blocks:2,sweep:1},
  {roam:8,chase:4,clap:2,tumble:3,nap:1},
  {follow:6,nap:7,clap:3,tumble:1,chase:1},
  {toss:7,tumble:4,chase:4,clap:3,nap:1}
 ];
 const kids=['Semi','Qami','Iapheti'].map((name,i)=>({name,ka:['სემი','ქამი','იაფეთი'][i],baby:true,index:i}));
 let elapsed=0,clock=0,arrived=false,shelter=false,broth=0,nextHum=0,nextLaugh=0,storyEnd=0,flute=false;
 // A short squall every two minutes, driven by the same clock as the flakes.
 const snow=()=>globalThis.weatherManager?.snow??seaSmooth((Math.cos(now*pi/60+1.75)-.48)/.3);
 const observing=p=>p.s>1740&&snowVillage.coves.some(c=>distance(p,c)<40)||Math.abs(p.s-fire.s)<23&&Math.abs(p.x-fire.x)<23&&distance(p,fire)<13;
 const obstacles=[[fire,1.14],[pos(69.75,1451.32),.74],[pos(69.96,1443.57),.75],[pos(64,1439),.36]];
 // The mapped courtyard is between the four entrance tunnels. Route around the
 // stove and racks on a visibility graph instead of steering into their centres.
 let corners,links;
 function safe(a,b){
  const x=b.x-a.x,s=b.s-a.s;
  for(const [o,r] of obstacles){
   const t=clamp(((o.x-a.x)*x+(o.s-a.s)*s)/(x*x+s*s||1),0,1);
   if((a.x+x*t-o.x)**2+(a.s+s*t-o.s)**2<r*r)return false
  }
  return true
 }
 function makePaths(){
 corners=obstacles.flatMap(([o,r])=>Array.from({length:12},(_,j)=>
  pos(o.x+(r+.19)*sin(j*pi/6),o.s+(r+.19)*cos(j*pi/6))))
  .filter(p=>p.x<70.08&&p.s>1439.4&&safe(p,p));
 links=corners.map(a=>corners.flatMap((b,i)=>a!==b&&safe(a,b)?[[i,distance(a,b)]]:[]));
 }
 function route(a,b){
  if(safe(a,b))return [b];
  const costs=corners.map(c=>safe(a,c)?distance(a,c):Infinity),prev=costs.map(()=>-1);
  const open=new Set(costs.keys());
  while(open.size){
   let n,best=Infinity;
   for(const i of open)if(costs[i]<best){best=costs[i];n=i}
   if(n===undefined)break;
   open.delete(n);
   for(const [j,d] of links[n])if(costs[j]>best+d){costs[j]=best+d;prev[j]=n}
  }
  let last=-1,min=Infinity;
  corners.forEach((v,i)=>{const d=costs[i]+distance(v,b);if(d<min&&safe(v,b)){min=d;last=i}});
  if(last<0)return [];
  const path=[b];
  for(;last>=0;last=prev[last])path.unshift(corners[last]);
  return path
 }
 function go(a,p){
  a.goal=pos(p.x,p.s);a.path=route(a,a.goal)
 }
 const aim=(a,b)=>Math.atan2(b.x-a.x,a.s-b.s);
 function assign(a,task,duration=15+Math.random()*20){
  a.task=task;a.left=duration;a.time=0;a.action=0;a.alerted=false;
  let target=work[task],look=fire;
  if(task==='story'){target=a.woman?[68.68,1448.82]:[66.7,1446.46];look=a.woman?pos(66.7,1446.46):pos(68.68,1448.82)}
  if(task==='fish')look=pos(62.38,1447.4);
  if(task==='hides')look=obstacles[1][0];
  if(task==='wood'||task==='blocks')look=obstacles[2][0];
  if(task==='trap')look=obstacles[3][0];
  if(task==='sweep')look=pos(72,1447);
  if(task==='patrol'||task==='watch')look=pos(45,1456);
  if(task==='cradle')look=cradles[1];
  a.look=look;
  if(a.baby){
   const i=a.index;
   if(task==='roam')target=[65.4,1440.64];
   if(task==='chase')target=[64.45+i*.61,1444.6];
   if(task==='tumble'||task==='toss')target=[64.5+i*.82,1451.3+.5*Math.random()];
   if(task==='follow')target=[68.4,1449.4];
   if(task==='nap')return go(a,cradles[i]);
   if(task==='clap')target=[[65.98,1448.51],[67.04,1449.12],[68.63,1446.7]][i]
  }
  go(a,pos(...target))
 }
 function choose(a){
  const weights={...schedules[a.slot]};
  if(a.woman&&arrived)weights.cradle=8;
  if(shelter){
   if(a.baby)return assign(a,flute||storyEnd>clock?'clap':'nap');
   Object.assign(weights,{patrol:0,watch:0,trap:0,fish:0,wood:0,sweep:0,blocks:0,hides:0,story:6})
  }
  // Keep one person at a time at a narrow work station.
  if(!a.baby)delete weights[adults[1-a.slot].task];
  delete weights[a.task];
  let v=Math.random()*Object.values(weights).reduce((b,c)=>b+c,0);
  for(const [k,w] of Object.entries(weights))if((v-=w)<0){
   if(k==='story')return tellStory();
   assign(a,k);
   if(a===kids[0]&&k!=='roam'&&!shelter&&clock-a.lastWalk>54)assign(a,'roam');
   if(a.task==='roam')a.lastWalk=clock;
   return
  }
 }
 function tellStory(){
  const span=15+Math.random()*20;storyEnd=clock+span;
  for(const a of adults)if(!a.rescue)assign(a,'story',span);
  if(arrived)for(const k of kids)if(!k.escort)assign(k,'clap',span)
 }
 function init(a,i,p){
  Object.assign(a,p,{slot:i,arcticAdult:i<2,phase:i,held:null,child:null,lift:0,left:0,action:0,walk:0,greet:0,
   time:0,task:'',rescue:null,escort:null,path:[],lastWalk:clock,y:floorLevel(p.x,p.s)})
 }
 function arrive(notify){
  arrived=true;
  kids.forEach((k,i)=>{init(k,i+2,cradles[i]);assign(k,shelter?'nap':['roam','follow','toss'][i]);k.angle=aim(k,fire)});
  assign(adults[0],'cradle');
  if(notify){
   announce(L('New Arrivals · Semi, Qami and Iapheti at Lakeside Igloos','ახალშობილები · სემი, ქამი და იაფეთი იგლუებთან'),6);
   if(!concert)checkpoint()
  }
 }
 function reset(save){
  elapsed=clamp(Number(save?.seconds)||0,0,90);clock=0;arrived=false;
  bedtime='';shelter=false;flute=false;broth=nextLaugh=nextHum=storyEnd=0;
  init(adults[0],0,pos(68.6,1449.5));init(adults[1],1,pos(68.8,1446.6));
  assign(adults[0],'cook');assign(adults[1],'fish');
  resetCoves();
  if(elapsed>=90)arrive(false)
 }
 function interact(a){
  if(a.home){a.greet=2;snowVillage.speak(a);return}
  if(a.woman&&broth>0){announce(L('The next pot is simmering…','ბულიონი ჯერ იხარშება…'),2);return}
  a.greet=a.rescue?0:2.6;
  if(a.woman){
   broth=18;player.hp=Math.min(100,player.hp+10);player.stamina=Math.min(100,player.stamina+15);
   checkpoint();announce(L('Liza · Warm broth · +10 health · +15 energy','ლიზა · ცხელი ბულიონი · +10 სიცოცხლე · +15 ენერგია'),3)
  }else{
   snowVillage.speak(a);localSound(a,'urge',.14,10,1.05)
  }
 }
 function rescue(k){
  if(k.escort||distance(k,fire)<=6)return;
  const parent=adults.filter(a=>!a.rescue).sort((a,b)=>distance(a,k)-distance(b,k))[0];
  if(!parent)return;
  parent.goalBefore=parent.goal;parent.rescue={k,back:false};k.escort=parent;k.path=[];parent.greet=0;go(parent,k)
 }
 function tend(a){
  const r=a.rescue,k=r.k;
  if(!r.back&&distance(a,k)<.68){
   r.back=true;
   // Walk together to the near side of the hearth instead of taking
   // separate paths on opposite sides of the fire.
   const home=pos(66.15,1446.45);
   go(a,home);go(k,pos(home.x+.45,home.s-.28))
  }
  if(r.back&&!a.path.length&&!k.path.length&&distance(k,fire)<2.4){
   k.escort=null;a.rescue=null;assign(k,shelter?'nap':'clap');
   if(shelter)assign(a,a.woman?'cradle':'warm');
   else go(a,a.goalBefore);
  }
 }
 function walk(a,dt){
  let b=a.path[0],moving=b&&a.greet<=0;
  const escort=a.escort||a.rescue;
  const speed=(globalThis.isNight?.81:1)*(a.home?1.28+1.14*a.swim:bedtime?(a.baby?1.03:1.34):escort?(a.rescue&&!a.rescue.back?1.98:.97):a.baby?.75:1.23);
  if(a.rescue?.back&&distance(a,a.rescue.k)>1.1&&a.rescue.k.path.length)moving=false;
  const face=moving?b:a.greet>0?player:a.escort||a.rescue?.k||a.look;
  if(face){
   const angle=aim(a,face)-a.angle;
   a.angle+=Math.atan2(sin(angle),cos(angle))*(1-Math.exp(-dt*8))
  }
  if(moving){
   const d=distance(a,b),step=Math.min(d,dt*speed);
   a.x+=(b.x-a.x)*step/(d||1);a.s+=(b.s-a.s)*step/(d||1);
   if(d<=step+.0001)a.path.shift();
   a.phase+=step*(a.baby?12:5.4);
   a.y=floorLevel(a.x,a.s)
  }
  a.walk+=((moving?1:0)-a.walk)*(1-Math.exp(-dt*8));
  a.action+=((moving||escort||a.greet>0?0:1)-a.action)*(1-Math.exp(-dt*6));
  if(!moving&&!escort&&a.greet<=0)a.time+=dt
 }
 function sound(a,fx,gain){
  if(distance(player,a)<15)localSound(a,fx,gain,15)
 }
 function act(a,dt){
  const before=a.time;
  a.greet=Math.max(0,a.greet-dt);
  if(a.rescue)tend(a);
  if(!a.rescue&&!a.escort&&a.greet<=0){
   a.left-=dt;
   if(a.left<=0){if(a.baby&&flute)assign(a,'clap');else choose(a)}
   if(a.task==='follow'){
    const mom=adults[0];
    if(distance(mom,a)>1.42&&distance(mom,fire)<5.12&&distance(mom,a.goal)>.51){
     const t=.82/distance(mom,a),p=pos(mom.x+(a.x-mom.x)*t,mom.s+(a.s-mom.s)*t);
     if(safe(p,p))go(a,p)
    }
    a.look=mom
   }
   if(a.task==='wood'&&a.time>2&&!a.alerted){a.alerted=true;go(a,pos(68.98,1447.16));a.look=fire}
  }
  walk(a,dt);
  if(a.baby)rescue(a);
  if(a.task==='roam'&&!a.escort&&a.walk>.4&&clock>=nextLaugh){
   sound(a,'giggle',.29);nextLaugh=clock+7
  }
  if(a.time<=before)return;
  if(a.task==='story'&&clock>=nextHum){nextHum=clock+9;sound(a,'hearth',.29)}
  if(a.baby&&['tumble','roam','toss','chase'].includes(a.task)&&clock>nextLaugh){
   nextLaugh=clock+5+Math.random()*4;sound(a,'giggle',a.index===0?.29:.16)
  }
  if(a.task==='fish'&&a.time%7.5>=4.3&&before%7.5<4.3)sound(a,'fish-splash',.28);
  if(a.task==='chase'&&before===0)sound(a,'caw0',.15)
 }
  // Escort the children through the west arch. The two adults carry the
 // youngest and the wanderer, with Iapheti following Liza into the middle.
 let bedtime='';
 function nightRoutine(dt,night){
  if(!arrived)return false;
  const r=snowVillage.rooms[1],door=r.point(0,5.54),hall=r.point(0,1.59);
  const family=[...adults,...kids];
  function plan(a,task,path,look){
   Object.assign(a,{task,path,look,goal:path.at(-1),left:30,time:0,greet:0,rescue:null,escort:null})
  }
  if(night&&!bedtime){
   bedtime='gather';storyEnd=0;flute=false;
   for(const k of kids)plan(k,'wait',[],adults[k.index===0?1:0]);
   for(const a of adults){
    const child=kids[a.woman?1:0];
    plan(a,'collect',route(a,child),child);
    a.child=child
   }
  }
  if(!bedtime)return false;
  if(bedtime==='gather'){
   for(const a of adults){
    if(a.task!=='collect'||a.path.length)continue;
    const k=a.child;
    plan(a,'carry',[...route(a,door),hall,r.point(k.index-1,-.36)],r.beds[k.index]);
    k.held=a;
    if(a.woman){
     const little=kids[2];
     plan(little,'bedtime',[...route(little,door),hall,r.point(.95,-.41),r.beds[2]],door)
    }
   }
   for(const a of adults){
    if(a.task==='carry'&&!a.path.length){
     const k=a.child;
     k.held=null;
     plan(k,'bedtime',[r.beds[k.index]],r.beds[k.index]);
     plan(a,'watchBed',[r.point(a.woman?.96:-.93,.61)],r.beds[k.index]);
     a.child=null
    }
   }
   for(const k of kids)if(k.task==='bedtime'&&!k.path.length){
    plan(k,'sleep',[],null);k.angle=r.a;k.action=0
   }
   if(kids.every(k=>k.task==='sleep')&&adults.every(a=>!a.path.length))bedtime='sleep'
  }
  if(!night&&bedtime==='sleep'){
   bedtime='morning';
   for(const a of family){
    const end=a.baby?cradles[a.index]:pos(68.93,a.woman?1449.49:1446.38);
    const lane=a.baby?[r.point(a.index-1,-.38)]:[];
    plan(a,'wake',[...lane,hall,door,...route(door,end)],fire);
    a.greet=a.baby?.7+a.index*.85:a.slot*.57
   }
  }
  for(const a of family){
   a.greet=Math.max(0,a.greet-dt);
   if(a.held){
    const p=a.held;
    a.x=p.x+.37*sin(p.angle);a.s=p.s-.37*cos(p.angle);
    // The parent's path clears the fire, but the child sits ahead of the
    // parent's feet. Draw them closer during a tight turn at the hearth.
    const gap=distance(a,fire),radius=obstacles[0][1];
    if(gap<radius){
     const scale=radius/gap;
     a.x=fire.x+(a.x-fire.x)*scale;a.s=fire.s+(a.s-fire.s)*scale
    }
    a.y=p.y;a.angle=p.angle+pi;a.walk=0;a.action=0
   }else walk(a,dt);
   if(a.baby){
    const v=r.v(a.x,a.s);
    const pillow=(a.task==='sleep'||a.task==='wake'||a.task==='bedtime')?seaSmooth((-v-.39)/.72)*.455*r.size:0;
    a.lift+=((a.held?.95:pillow)-a.lift)*(1-Math.exp(-dt*8))
   }
  }
  if(bedtime==='morning'&&family.every(a=>!a.path.length)){
   bedtime='';for(const a of adults)assign(a,a.woman?'cook':'warm');
   for(const k of kids)assign(k,shelter?'nap':'clap')
  }
  return true
 }

 // Shores have separate workspaces. Routes pass through each home's actual
 // entrance transform, including the west-facing double room.
 const visitors=snowVillage.neighbors;
 const shifts=[
  [['fish',-2.84,1779,-5,1779],['swim',-9,1779],['wood',4.4,1776,4.4,1775],['patrol',.3,1784,-4,1787],['watch',2,1778,-8,1779]],
  [['cook',4.7,1780.8,4.7,1781.7],['hides',5.95,1780.9,5.95,1781.8],['sweep',6.1,1778.4,7.2,1778.7],['warm',3.9,1781.16,4.7,1781.75],['story',3.1,1779,1,1779]],
  [['wood',166.4,1955,166.5,1956],['watch',162,1953.3,161,1948],['fish',165,1952.35,165,1949],['patrol',168.7,1954,175,1954],['sweep',164.2,1955.6,164,1957]],
  [['hides',174,1954.9,174,1956],['cook',172.8,1955,172.8,1956],['sweep',176.38,1955.4,176,1957],['story',171.7,1954,169,1954],['warm',172,1955.4,172.8,1956]]
 ];
 const shore=pos(-2.84,1779);
 function shift(a){
  const jobs=shifts[a.index],i=a.job=(a.job+1)%jobs.length;
  const [task,x,s,fx,fs]=jobs[i];
  a.task=task;a.time=0;a.left=task==='swim'?25:15+Math.random()*12;
  a.alerted=task==='wood';a.look=pos(fx??x,fs??s);
  a.path=[pos(x,s)];
  if(a.x< -3.1)a.path.unshift(shore);
  if(task==='swim'){
   a.partner=penguins.find(b=>b.mode==='swim'&&b.l===polarLakes[5]&&!b.inlet);
   a.follow=pos(-12,1779)
  }
 }
 function resetCoves(){
  visitors.forEach((a,index)=>{
   const [,x,s]=shifts[index][0];
   init(a,+!a.woman,pos(x,s));
   Object.assign(a,{index,lag:0,job:-1,angle:0,swim:0,rest:0,partner:null,follow:null});
   shift(a);a.angle=aim(a,a.look)
  })
 }
 function cottageRoute(a,room,inside){
  const u=room.beds.length>1?(a.woman?.76:-.76):0;
  const way=[room.point(.42*u,5.52),room.point(.42*u,1.35),room.point(u,-.43)];
  if(inside){
   if(a.x< -3.1)way.unshift(shore);
   a.task='home';a.look=room.point(u,.6)
  }else{
   way.reverse();a.task='leave'
  }
  a.path=way;a.time=0;a.alerted=false;a.greet=0
 }
 function moveNeighbor(a,dt,night){
  const room=snowVillage.rooms[a.home];
  if(!room)return;
  a.greet=Math.max(0,a.greet-dt);
  if(a.task==='sleep'){
   a.rest=clamp(a.rest+dt*(night?.8:-1.08),0,1);
   if(a.rest===0)cottageRoute(a,room,false);
   else return
  }
  if(night&&a.task!=='home'&&a.task!=='leave')cottageRoute(a,room,true);
  if(a.task==='swim'&&(!a.path.length||a.path[0]===a.follow)){
   const b=a.partner;
   // Keep a small gap rather than intersecting the swimming bird.
   a.follow.x=b?b.x+1.48:-15+4*cos(clock*.3);
   a.follow.s=b?b.s+.36:1779+3*sin(clock*.3);
   if(a.path.length||distance(a,a.follow)>.32)a.path[0]=a.follow;
   a.left-=dt;
   if(a.left<=0)shift(a)
  }
  walk(a,dt);
  if(!a.index)a.swim=seaSmooth((-a.x-4)/4.8);
  if(a.path.length)return;
  if(a.task==='home'){
   a.task='sleep';a.walk=0;a.angle=room.a;
  }else if(a.task==='leave'||(a.task!=='swim'&&a.time>=a.left))shift(a)
 }
 const outposts=[];
 function stalls(){
  for(const [x,s] of [[4.7,1781.83],[172.8,1956]]){
   const g=joint(null,'Fish smokehouse',x,floorLevel(x,s),-s);
   for(const k of [-1,1])rod(g,'Post',wood3,[k*.71,-.18,0],[k*.71,1.56,.02],.055,.039);
   rod(g,'Rail',wood3,[-.91,1.41,0],[1.93,1.41,0],.052);
   rod(g,'Post',wood3,[1.78,-.18,.02],[1.78,1.56,0],.047);
   grid(g,'Stretched hide',hide,9,6,(u,v)=>[.76+u-.06*sin(pi*v),1.37-v*(.96+.036*cos(15*u)),.05+.04*sin(u*12)]);
   for(let j=0;j<6;j++){
    const u=(j-2.5)*.21;
    rod(g,'Cord',fur,[u,1.43,0],[u,1.13,0],.006);
    oval3(g,'Smoked char',j%2?fish:hide,u,.94+.04*sin(j),.02,.068,.232,.045,9,5);
    rod(g,'Fin',red,[u,1.11,.02],[u,1.23,.02],.011,.062)
   }
   for(let j=0;j<7;j++)rod(g,'Embers',j%2?red:coal,[-.37,.085+.055*(j%2),.09*j-.25],[.39,.116,.09*j-.22],.058);
   rod(g,'Kettle',blackIron,[0,.22,0],[0,.49,0],.21,.243,14);
   rod(g,'Soup',paint(0xe79449),[0,.49,0],[0,.5,0],.218);
   boundary(x+.49,s,2.56,.56,1.53);
   outposts.push({x,s,g:bakeScenery(g)})
  }
  for(const [x,s] of [[4.4,1775],[166.5,1956.16]]){
   const g=joint(null,'Wood stack',x,floorLevel(x,s),-s);
   for(let i=0;i<3;i++)for(let j=0;j<4-i;j++){
    const y=.105+.193*i,z=(j-1.5+i*.5)*.214;
    rod(g,'Log',wood3,[-.67,y,z],[.64+.09*sin(j+i),y,z],.114,.101,9)
   }
   boundary(x,s,1.39,.86,.62);
   outposts.push({x,s,g:bakeScenery(g)})
  }
 }
 function tick(dt){
  if(!player||sector(player.x,player.s)!==5||player.hp<=0||offshore||voyage)return;
  for(const a of visitors){
   a.lag+=dt;
   if(a.lag>=.05||Math.abs(player.s-a.s)<55){
    const ai=globalThis.npcWeather?.units.get(a);
    moveNeighbor(a,a.lag,ai?ai.action==='hearth'||ai.action==='rescue':nightMix>.43);
    if(ai&&a.task==='sleep')npcWeather.arrive(ai);a.lag=0
   }
  }
  clock+=dt;broth=Math.max(0,broth-dt);
  const refuge=globalThis.npcWeather?.units.get(adults[0]);
  const indoors=refuge?refuge.action==='rescue'||refuge.action==='hearth':nightMix>.43;
  const gather=refuge?indoors:snow()>.03||nightMix>.43;
  if(gather!==shelter&&!bedtime){
   shelter=gather;
   if(gather)tellStory();
   else for(const a of adults)if(!a.rescue)choose(a)
  }
  if(!arrived){
   elapsed=Math.min(90,elapsed+dt);
   if(elapsed>89.99999){elapsed=90;arrive(true)}
  }
  if(distance(player,fire)>94&&!bedtime)return;
  if((bedtime||indoors)&&nightRoutine(dt,indoors)){
   if(refuge&&bedtime==='sleep'){
    for(const a of adults)npcWeather.arrive(npcWeather.units.get(a));
    for(const a of kids)npcWeather.arrive(npcWeather.units.get(a))
   }
   return
  }
  const music=!!concert?.started;
  if(music&&!flute&&arrived)for(const k of kids)if(!k.escort)assign(k,'clap');
  flute=music;
  for(const a of adults)act(a,dt);
  if(arrived)for(const k of kids)act(k,dt)
 }

 const fur=paint(0xf1dec2),hide=paint(0x93603d),coal=paint(0x362731),ice=paint(0xd0e5f4),red=paint(0xb74f43),fish=paint(0x79aec1);
 let stage,ball;
 function build(){
  makePaths();stalls();
  // Static camp props are batched once, separately from articulated actors.
  const g=joint(null,'Snow camp');
  function here({x,s},extra=0){return joint(g,'Station',x,floorLevel(x,s)+extra,-s)}
  const pit=here(fire);
  for(let j=0;j<14;j++){
   const t=j*pi/7;
   oval3(pit,'Hearth stone',paint(j%2?0x696278:0x524959),.61*sin(t),.073,.61*cos(t),.17,.155,.17,6,4)
  }
  for(let i=-2;i<=2;i++)rod(pit,'Embers',paint(0x9c4720),[-.4,.1,.142*i],[.4,.16,.142*i],.075);
  for(let k of [-1,1]){
   rod(pit,'Pot hanger',wood3,[k*.58,0,.26],[k*.54,1.22,.26],.032);
   rod(pit,'Bail',coal,[k*.235,.77,.26],[0,1.17,.26],.014)
  }
  rod(pit,'Crossbar',wood3,[-.6,1.19,.26],[.6,1.19,.26],.034);
  oval3(pit,'Kettle',coal,0,.63,.26,.274,.205,.27,12,6);
  rod(pit,'Broth',paint(0xefac50),[0,.81,.26],[0,.84,.26],.194,.208,12);
  const rack=here(obstacles[1][0]);
  for(let k of [-1,1])rod(rack,'Post',wood3,[k*.84,-.2,0],[k*.84,1.72,0],.053);
  rod(rack,'Drying pole',wood3,[-1,1.61,0],[1,1.61,0],.053);
  for(let k of [-1,1]){
   const m=k===1?hide:fur;
   grid(rack,'Hide',m,8,8,(u,v)=>[k*.4+(u-.5)*(.69+.076*sin(v*9)),1.63-v*(1.18+.051*sin(u*11)),.05*cos(11*u)*v+.025])
  }
  const logs=here(obstacles[2][0]);
  for(let j=0;j<4;j++)for(let i=0;i<5-j;i++){
   const x=(i-(4-j)*.5)*.219,y=.1+.191*j;
   rod(logs,'Timber',wood3,[x,y,-.42],[x,y,.42],.109);
   rod(logs,'Cut grain',fur,[x,y,-.424],[x,y,-.42],.086)
  }
  for(let i=0;i<5;i++)block3(logs,'Cut block',ice,-1.28+.46*(i%3),.14+.28*Math.floor(i/3),.06,.443,.267,.42);
  const trap=here(obstacles[3][0]);rod(trap,'Marker',wood3,[0,0,0],[0,1,0],.029);
  block3(trap,'Flag',red,.164,.89,0,.32,.166,.019);
  for(let j=0;j<5;j++)block3(trap,'Trap',wood3,.09,.047*j,-.16,.45,.028,.23);
  for(const [x,s] of [[67.11,1449.32],[66.7,1446.46],[68.68,1448.82]]){
   const rug=here(pos(x,s));oval3(rug,'Furs',hide,0,.028,0,x===67.11?1.28:.58,.095,.56,10,4);
   oval3(rug,'Soft lining',fur,0,.081,0,x===67.11?1.23:.53,.066,.52,10,4)
  }
  const hole=here(pos(62.38,1447.4));
  hole.position.y=Math.max(hole.position.y,polarLakes[2].y)+.045;
  oval3(hole,'Ice shelf',ice,0,0,0,.97,.061,.75,12,5);
  oval3(hole,'Fishing hole',paint(0x12364b),0,.052,0,.42,.045,.38,12,5);
  stage=bakeScenery(g);stage.updateMatrixWorld();
  ball=oval3(joint(null,'Snowball'),'Snowball',ice,0,0,0,.071,.071,.071,7,4);
  for(const [p,r] of obstacles.slice(0,3))boundary(p.x,p.s,r*1.24,r*1.23,p===fire?.82:1.42)
 }
 function gear(a){
  const rig=a.rig,hand=rig.limbs[+a.woman].grip;
  const bundle=joint(hand,'Firewood'),broom=joint(hand,'Brush'),pole=joint(hand,'Rod'),bowl=joint(hand,'Bowl'),brick=joint(hand,'Block');
  for(let i=0;i<3;i++)rod(bundle,'Kindling',wood3,[-.34,.08+i*.094,.05],[.27,.07+i*.094,.07],.059);
  rod(broom,'Handle',wood3,[0,-1.13,.44],[0,.19,-.08],.024);
  rod(broom,'Brush',hide,[0,-1.05,.42],[0,-1.32,.54],.045,.142);
  rod(pole,'Fishing rod',wood3,[0,0,0],[.38,.12,1.06],.024,.012);
  rod(pole,'Line',fur,[.38,.12,1.06],[.38,-.91,1.06],.006);
  const catchFish=oval3(pole,'Catch',fish,.38,-.73,1.06,.084,.19,.057,8,5);
  oval3(bowl,'Broth',hide,0,.095,.051,.135,.083,.13,9,4);
  rod(bowl,'Soup',paint(0xffad4d),[0,.141,.051],[0,.156,.051],.123);
  block3(brick,'Snow brick',ice,0,.15,.075,.345,.215,.213);
  return {bundle,broom,pole,bowl,brick,catchFish}
 }
 function pose(a){
  const r=a.rig,{body,face,coat,boots,limbs,spear}=r;
  const t=a.time,w=a.walk,q=a.action,k=a.task,s=sin(a.phase)*w;
  const props=r.props??=gear(a),cast=t%7.5,catching=k==='fish'&&cast>4.3&&cast<6.56;
  const working=q>.25,greeting=Math.min(1,a.greet*3);
  spear.visible=!a.woman&&['patrol','trap','watch'].includes(k)&&!a.rescue;
  props.pole.visible=k==='fish'&&working;props.catchFish.visible=catching;
  props.bundle.visible=k==='wood'&&a.alerted&&!a.rescue;
  props.broom.visible=k==='sweep'&&working;props.brick.visible=k==='blocks'&&working;
  props.bowl.visible=a.woman&&(greeting>0||working&&k==='cook');
  const sit=['watchBed','fish','story'].includes(k)?1:['warm','cradle','trap','feed'].includes(k)?.55:0;
  const low=sit*q;
  body.position.set(a.x,a.y-.409*low+.037*w*Math.abs(s),-a.s);
  body.rotation.set(.09*w+.08*low,a.angle,.04*s,'YXZ');
  face.rotation.x+=greeting*.17*sin(a.greet*7)+low*.11;
  coat.rotation.x=.064*low;
  for(const [i,{pivot,k:side}] of limbs.entries()){
   boots[i].rotation.x=side*s*.48-low*1.09;
   let lift=0,inward=0;
   if(k==='warm'){lift=-.97+.08*sin(8*t);inward=.49+.075*sin(t*12)}
   if(k==='story'){lift=-.72+.38*sin(3*t+side);inward=.1+.23*cos(t*3)}
   if(k==='watch'){lift=side===1?-2.14:0;inward=.13}
   if(k==='fish')lift=catching?-.71+.11*sin(t*10):side===-1?.063*sin(t*4.3):-.76;
   if(k==='hides'){lift=-1.23+.38*sin(t*3.6+side);inward=.14}
   if(k==='sweep'){lift=side===1?.06:-.83;inward=.31*sin(4*t)}
   if(k==='wood'||k==='blocks'||k==='cook'){lift=side===1&&a.woman?-.15:-.72;inward=.26}
   if(['cradle','trap','feed'].includes(k)){lift=-.48+.28*sin(t*3.5+side);inward=.18}
   if(a.rescue)lift=-.48;
   pivot.rotation.x=lift*(a.rescue?1:q)-side*s*(spear.visible?.09:.34)-greeting*(a.woman?.31:side===1?2.36:0);
   pivot.rotation.z=side*(-inward*q+.32*greeting*sin(a.greet*9));
   if(k==='carry'){pivot.rotation.x=-1.17+.044*sin(a.phase);pivot.rotation.z=-side*.39}
   if(props.bundle.visible&&i===0)pivot.rotation.x=-.11;
   const {bend,hold,grip}=limbs[i],flex=r.knees[i];
   const tool=hold&&(spear.visible||props.bowl.visible||props.pole.visible||props.broom.visible||props.bundle.visible);
   const elbow=(tool?-1.12:-.21-.26*w*Math.max(0,side*s))*(1-(a.rest||0))*(1-(a.swim||0));
   if(tool)pivot.rotation.x*=.64;
   bend.rotation.x=elbow;grip.rotation.x=-elbow-pivot.rotation.x;
   if(flex)flex.rotation.x=low*1.14+w*Math.max(0,-side*cos(a.phase))*.61;
   if(a.swim>0){
    const u=a.swim,stroke=clock*4.1+pi*i;
    pivot.rotation.x*=1-u;
    pivot.rotation.z=side*u*(1.45+1.3*sin(stroke));
    pivot.rotation.y=u*.53*cos(stroke)*side;
    boots[i].rotation.x=u*side*.22*sin(7.3*clock)
   }else pivot.rotation.y=0
  }
  if(a.swim>0){
   const u=a.swim,pitch=u*1.36,reach=1.46*sin(pitch);
   body.rotation.x=pitch;body.rotation.z=u*.16*sin(clock*4.1);
   body.position.set(a.x-sin(a.angle)*reach,a.y+(polarLakes[5].y-.306+.038*sin(8.2*clock)-a.y)*u,-a.s-cos(a.angle)*reach);
   face.rotation.x-=pitch*.8
  }else if(a.rest>0){
   const r=snowVillage.rooms[a.home],u=seaSmooth(a.rest),offset=(1.68*r.size-.91-.43*r.size)*u;
   body.rotation.x=-pi*.5*u;
   body.position.set(a.x-sin(r.a)*offset,a.y+u*(.45*r.size+.175+.008*sin(1.92*clock)),-a.s-cos(r.a)*offset);
   face.rotation.y*=1-u
  }
 }
 function infant(k){
  const body=joint(null,k.name),g=joint(null,'Bunting');
  const cloth=paint([0xa54d32,0x468583,0xbb7e38][k.index]),ink=paint(0x271e22);
  form(g,'Bunting',cloth,[[.48,.084,.081],[.422,.155,.136],[.316,.164,.141],[.206,.179,.145],[.129,.149,.117],[.101,.082,.069]],16);
  form(g,'Facing',hide,[[.237,.185,.148],[.209,.184,.149]],16);
  for(let i=0;i<4;i++)oval3(g,'Button',fur,.011,.396-.05*i,.141,.009,.01,.007,7,5);
  for(let side of [-1,1])rod(g,'Wrap',fur,[side*.166,.365,.079],[-side*.106,.19,.129],.025);
  oval3(g,'Hood',cloth,0,.544,-.049,.218,.215,.19,12,8);
  grid(g,'Hood lining',fur,36,7,(u,v,i)=>{
   const a=2*pi*u,r=.173+.042*cos(pi*v)+.006*cos(15*a);
   return [r*sin(a),.531+.99*r*cos(a),.025+.092*sin(pi*v)+.009*(i%2)]
  },false,true);
  oval3(g,'Face',paint(0xe6ac81),0,.53,.08,.158,.154,.125,12,8);
  for(const side of [-1,1]){
   oval3(g,'Cheek',paint(0xdf8a6e),side*.092,.491,.172,.033,.021,.011,7,4);
   oval3(g,'Fringe',ink,side*.07,.64,.147,.074,.034,.028,7,4)
  }
  oval3(g,'Nose',paint(0xe0a478),0,.507,.202,.019,.015,.014,10,6);
  for(const k of [-1,1]){
   rod(g,'Smile',hide,[0,.47,.195],[.028*k,.477,.193],.004,.002);
   rod(g,'Brow',hide,[k*.041,.577,.191],[k*.078,.574,.18],.004,.003)
  }
  body.add(bakeScenery(g));
  const limbs=[-1,1].map(side=>{
   const arm=joint(body,'Arm',side*.139,.363,0);
   rod(arm,'Sleeve',cloth,[0,0,0],[side*.059,-.126,.07],.067);
   oval3(arm,'Mitten',fur,side*.053,-.154,.093,.071,.075,.063,7,5);
   const eye=oval3(body,'Eye',ink,side*.061,.541,.194,.014,.018,.012,7,4);
   const boot=oval3(body,'Boot',hide,.098*side,.083,.025,.078,.083,.117,7,4);
   return {arm,eye,boot,side}
  });
  return {body,limbs}
 }
 const status={wait:['Getting ready','ემზადება'],bedtime:['Bedtime','ძილის დროა'],sleep:['Sleeping','სძინავს'],wake:['Waking up','იღვიძებს'],roam:['Exploring','სეირნობს'],chase:['Chasing a crow','ყვავს მისდევს'],tumble:['Tumbling','თამაშობს'],follow:['With Liza','ლიზასთან'],clap:['Clapping','ტაშს უკრავს'],nap:['Napping','სძინავს'],toss:['Snowballs','თოვლის გუნდები']};
 function drawKid(k){
  const {body,limbs}=k.rig??=infant(k),q=k.action,t=k.time,w=k.walk;
  const clap=k.task==='clap'?q:0,nap=k.task==='nap'||k.task==='sleep'?q:0,toss=k.task==='toss'?q:0;
  const roll=k.task==='tumble'?q*seaSmooth((t%4)/1.65):0;
  const trip=k.task==='chase'?q*Math.max(0,sin(t*2.4))**4:0;
  const beat=.5+.5*cos(((flute?concert.motion:clock)*pi/.72)),bounce=Math.abs(sin(k.phase));
  const angle=roll*2*pi+nap*1.37+.121*sin(k.phase)*w;
  const height=.36+.057*w*bounce+.023*q*sin(4*t)+.12*trip;
  body.rotation.set(1.07*trip-(k.task==='sleep'?1.42*nap:0),k.angle,k.task==='sleep'?.12*nap:angle,'YXZ');
  body.position.set(k.x,floorLevel(k.x,k.s)+k.lift+height-.36*cos(angle)*cos(trip*1.07)-.11*nap,-k.s-.36*sin(trip*1.07));
  body.scale.y=1+.018*sin(3*t+k.index)-.1*clap;
  for(const {arm,eye,boot,side} of limbs){
   arm.rotation.x=-1.06*clap-.69*toss*(1+cos(t*4))+.6*w*sin(k.phase)*side;
   arm.rotation.z=-side*(clap*(.32+.79*beat)+nap*.46);
   eye.scale.y=1-.85*nap;boot.position.z=.027+.115*side*w*sin(k.phase)+.097*clap+.08*sin(11*t)*roll;
  }
  body.updateMatrixWorld();drawTree(body,true);
  if(toss>.4){
   const u=(t%2)/2;
   ball.position.set(k.x+sin(k.angle)*u*1.31,k.y+.36+3.71*u*(1-u),-k.s+cos(k.angle)*u*1.31);
   ball.updateMatrixWorld();drawTree(ball)
  }
 }

 function draw(){
  if(viewS>1700){
   for(const p of outposts)if(Math.abs(viewS-p.s)<60&&Math.abs(viewX-p.x)<60)drawTree(p.g);
   const b=visitors[0];
   if(b.swim>.5&&distance(player,b)<35)drawWake(b.x,polarLakes[5].y,b.s,(clock%.94)/.94,.77)
  }
  if(!stage||Math.abs(viewS-fire.s)>69||Math.abs(viewX-fire.x)>69)return;
  drawTree(stage);
  if(!arrived||distance(player,fire)>46)return;
  for(const k of kids)drawKid(k);
  const chaser=kids.find(k=>k.task==='chase'&&!k.escort);
  if(chaser&&typeof poseCrow==='function'){
   const u=chaser.time%4,fly=Math.max(0,1-u*.92)+Math.max(0,u-3);
   const x=chaser.goal.x-.55+.52*sin(clock*2),s=chaser.goal.s-.81-.45*fly;
   drawTree(poseCrow({x,s,y:floorLevel(x,s)+1.43*fly,angle:1.3,spread:fly,scale:1,mode:fly?'flight':'perch',bank:0,pitch:0,phase:0,clock:u,callTime:1.5}),true)
  }
 }
 function overlay(){
  if(viewS>1750&&typeof hearthLight==='function'){
   const r=snowVillage.inside(player);
   if(r?.owner)hearthLight({...r.fire,time:8,fire:.6,motion:clock})
  }
  if(Math.abs(viewS-fire.s)>35||Math.abs(viewX-fire.x)>35)return;
  const room=snowVillage.inside(player);
  if(typeof hearthLight==='function'){
   if(!room)hearthLight({...fire,time:8,fire:.75,motion:clock});
   for(const r of snowVillage.rooms)if(distance(player,r.fire)<9)hearthLight({...r.fire,time:8,fire:.59,motion:clock})
  }
  ctx.save();
  for(const a of adults)if(a.task==='warm'&&a.action>.35){
   const t=(clock*.56)%1,p=project(a,(a.woman?1.36:1.5)+.34*t);
   if(p.d<.55||p.d>13)continue;
   ctx.fillStyle='white';ctx.globalAlpha=.42*(1-t);ctx.beginPath();
   ctx.arc(p.x+.12*t*p.f,p.y,p.f*(.036+.124*t),0,pi*2);ctx.fill()
  }
  if(arrived){
   const size=clamp(H*.018,10,23),labels=[];
   ctx.globalAlpha=.96;ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='600 '+size+'px Kartuli,Georgia,serif';
   for(const k of kids){
    if(distance(player,k)>8||snowVillage.inside(k)!==room&&!freeLine(player,k,.04))continue;
    const p=project(k,k.lift+(['nap','sleep'].includes(k.task)?.76:.97));
    if(p.d<.5||p.x<0||p.x>W||p.y<0||p.y>H)continue;
    const label=L(k.name,k.ka)+' · '+(k.escort?L('Heading home','სახლში ბრუნდება'):k.walk>.5?L('Walking','მიდის'):L(...status[k.task]));
    const w=ctx.measureText(label).width+size*1.34,h=size*1.79;
    const x=clamp(p.x,w/2,W-w/2);let y=p.y;
    while(labels.some(l=>Math.abs(x-l.x)<(l.w+w)*.5&&Math.abs(y-l.y)<h))y-=h+.12*size;
    labels.push({x,y,w});ctx.fillStyle='#101d29da';ctx.fillRect(x-w/2,y-h*.5,w,h);
    ctx.fillStyle='#ffebbc';ctx.fillText(label,x,y)
   }
  }
  ctx.restore()
 }
 return {fire,kids,adults,build,draw,pose,overlay,interact,observing,tick,reset,snow,
  snapshot:()=>({seconds:elapsed}),get arrived(){return arrived}}
})();
