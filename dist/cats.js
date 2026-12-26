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
    all.push(a);break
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
   a.left=len;a.heading=t;a.dx=dx;a.ds=ds;a.pace=.58+.73*random(a);break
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
  v.stop=wildlifeSound(v.a,'cat-purr',.48,15)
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
  a.speed=step/dt;a.step+=step*12.4;a.x=x;a.s=s;a.y=floorLevel(x,s)
 }
 function homeward(a,dt){
  const path=a.path,dest=path[path.length-1];
  const d=distance(a,dest);
  if(d<.012){path.pop();a.speed=0;return}
  const angle=Math.atan2(dest.x-a.x,a.s-dest.s);
  turnCat(a,angle,dt*8);
  if(cos(angle-a.yaw)<.5)return;
  const step=Math.min(d,dt*1.32);
  a.speed=step/dt;a.step+=step*12.4;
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
  for(let i=0;i<all.length;i++){
   const a=all[i],d=(a.x-p.x)**2+(a.s-p.s)**2;
   if(d>60*60)continue;
   a.time+=dt;
   if(visit?.a===a)continue;
   if(a.path?.length){homeward(a,dt);continue}
   a.watch=d<7;
   const angle=a.watch?Math.atan2(p.x-a.x,a.s-p.s)-a.yaw:0;
   a.look+=(clamp(Math.atan2(sin(angle),cos(angle)),-.8,.8)-a.look)*Math.min(1,dt*6);
   if(a.left<=0){
    a.speed=0;
    if((a.timer-=dt)<=0)choose(a)
   }else{
    const diff=a.heading-a.yaw,angle=Math.atan2(sin(diff),cos(diff));
    a.yaw+=clamp(angle,-5*dt,5*dt);
    if(Math.abs(angle)>.14)continue;
    a.speed=Math.min(a.pace,a.speed+dt*3,.24+2.6*a.left);
    const q=Math.min(a.speed*dt,a.left);
    a.x+=q*a.dx;a.s+=q*a.ds;a.left-=q;
    a.y=floorLevel(a.x,a.s);a.step+=q*12.4
   }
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
  const flank=form(body,'Flank',coat(id),[
   [23,.3,.4],[21,5,7],[16,8,10],[11,8.35,10.4],[2,8.1,10],[-7,7.6,8.5],[-14,8.2,9],[-19,7.2,7.9],[-23,4,5],[-24,.2,.4]
  ],far?9:20,(p,a)=>{p[3]=.5+.48*cos(a);p[0]*=wide;p[2]*=.82+.18*wide});
  flank.rotation.x=pi/2;flank.position.y=25;
  ball(body,base,0,32,17,7.9*wide,10,8);
  ball(body,cream,0,27,19,6.9*wide,long?12:8.5,5.5);
  if(long&&!far)for(let i=-4;i<=4;i++){
   const a=i*.35;
   line(body,cream,[7*sin(a),33,18+4*cos(a)],[10*sin(a),17+Math.abs(i)*2,17+6*cos(a)],3.9,.06)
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
  const eyes=joint(null,'Eyes'),pupil=paint(iris,.56);
  for(const i of [-1,1]){
   const ear=bare||id===6?15:stout?10:id===3?14:12.4;
   const m=id===5?dark:base,tip=(ear-3)*.46+5.3;
   form(face,'Ear',m,[[ear,.25,.3,-1,i*tip],[ear-2,1.95,1.8,-1,i*(tip-1.15)],[5,4,3,0,i*6],[2,2.7,2,0,i*6]],far?5:10);
   if(!far){
    line(face,pink,[i*6.65,5,2.33],[i*(tip-.33),ear-.95,-.05],2.6,.09);
    if(id===3)line(face,dark,[i*tip,ear-1,-1],[i*(tip+1.3),ear+2.8,-2],.8,.01);
    if(bare)ball(face,gold,i*(tip+.28),ear-3,.1,.68,.94,.8);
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
  head.add(gaze);back.add(head);head.position.set(0,40,20);
  const legs=[];
  for(const i of [-1,1])for(const f of [-1,1]){
   const hip=joint(root,'Leg',i*5.6*wide,24,f*14),upper=joint(null,'Haunch'),paw=joint(null,'Foot');
   const z=f===1?0:-4;
   ball(upper,base,0,-2,0,f===1?3.9:5.1,7.7,f===1?4.6:6.8);
   line(upper,base,[0,-3,0],[0,-12,z],4,2.26);
   line(paw,base,[0,.8,0],[0,-10,1],2.45,1.84);
   ball(paw,long&&id!==2?cream:base,0,-10,2.35,2.76,2.03,4.06);
   if(!far&&tabby)for(let j=0;j<3;j++)
    line(paw,dark,[0,-1-j*2.8,.16+j*.26],[0,-2-j*2.8,.25+j*.26],2.56-j*.15,2.52-j*.15);
   if((id===1||id===6)&&f===1)line(paw,id===1?cream:hide,[0,-5,.56],[0,-9,.9],2.4);
   hip.add(bakeScenery(upper));const foot=bakeScenery(paw);
   hip.add(foot);foot.position.set(0,-12,z);legs.push({hip,foot,offset:(i===1?pi:0)+(f===1?2.25:0)})
  }
  const tail=[];let parent=root;
  for(let i=0;i<7;i++){
   const t=joint(parent,'Tail',0,i?0:28,i?-5:-19);
   const r=bare?1.48-i*.13:long?3.75+2.2*sin(i*.53):2.4-.12*i;
   const color=id===5||tabby&&i%2===0?dark:base;
   line(t,color,[0,0,.4],[0,0,-5.4],r,i===6?r*.5:r);
   ball(t,color,0,0,-4.92,i===6?r*.58:r,i===6?r*.58:r,r*.64);
   parent=t;tail.push(t)
  }
  root.scale.setScalar(.011*scale);
  return models[slot]={root,back,head,gaze,tail,legs}
 }

 function pose(a,r){
  const t=a.time,walk=Math.min(1,a.speed*1.8);
  r.root.position.set(a.x,a.y,-a.s);r.root.rotation.y=a.yaw;
  r.back.position.y=.24*sin(t*3)+walk*.47*sin(2*a.step);
  r.head.rotation.set((a.watch?-.38:-.08)+.1*sin(t*1.4),a.look+.25*sin(t*.9)+.11*cos(t*1.85),.06*sin(t*1.7));
  r.gaze.scale.y=.07+.93*seaSmooth(Math.abs(t%5-2.5)/.106);
  const v=visit?.a===a?visit:null;
  const stroke=v?.p.petCat?strokeMix(v.p.petCat.stroke):0;
  const eat=v?.phase==='eat'?seaSmooth(v.time/.34)*seaSmooth((2.05-v.time)/.38):0;
  const rub=v?.phase==='rub'?sin(pi*clamp(v.time/1.95,0,1))*v.side:0;
  r.back.rotation.set(.39*eat,0,.22*rub);
  r.head.position.y=40-(18+1.6*sin(t*12))*eat+2*stroke;
  r.head.rotation.x+=.89*eat-.48*stroke;
  r.head.rotation.z+=.3*rub+.12*stroke*cos(t*5);
  r.gaze.scale.y*=1-.86*stroke-.4*eat;
  for(const leg of r.legs){
   const q=a.step+leg.offset,lift=walk*Math.max(0,cos(q));
   leg.hip.rotation.x=.35*walk*sin(q);
   leg.hip.position.y=24+1.46*lift;
   leg.foot.rotation.x=.35*lift-.14*walk*sin(q)
  }
  for(let i=0;i<7;i++){
   const part=r.tail[i];
   part.rotation.y=.13*sin(t*2.36-i*.47)+.18*rub;
   part.rotation.x=i===0?-.49+.32*sin(.7*t):.33+.11*cos(.97*t-i*.33)
  }
  if(v)r.tail[0].rotation.x+=.98*(v.phase==='stroke'?stroke:1-eat);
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
