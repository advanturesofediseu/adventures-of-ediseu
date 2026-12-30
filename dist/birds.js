const viewBirds0={};
// Persistent territories, transient behaviour. Birds never become quest actors,
// consume a party slot, or enter a checkpoint.
const roosts=[],crows=[],penguins=[];
let crowCooldown=0,divingCrow=null,penguinCallDelay=0;

function caw(c){
 c.callTime=c.clock;
 c.call=1-(c.call||0);
 const pitch=1+(1.11-c.scale)+.045*sin(c.phase+c.clock);
 wildlifeSound(c,'caw'+c.call,.54,49,pitch);
 c.nextCall=c.clock+5.2+rand()*6.8
}
function penguinCall(b){
 const chick=b.variant===4;
 b.calledAt=now;
 wildlifeSound(b,chick?'peep':'bray',chick?.38:.32,chick?19:30,clamp(1.27-.32*b.height,.89,1.18));
 penguinCallDelay=3.5+rand()*5.5
}

function plantRoosts(place){
 roosts.length=0;
 // Each bird has its own cluster of trees. Append small stands in the open
 // fields, using the same collision, wind, horizon and detail passes as the woods.
 function stand(x,s,trees,snow=false){
  const grove=[];
  for(const [dx,ds,h] of trees){
   const o=place(0,x+dx,s+ds,h,h*.043,true);
   if(!o)continue;
   o.outer=x>368||s>1088;
   o.species=snow?13:grove.length%2?10:1;
   grove.push(o)
  }
  roosts.push({x,s,grove})
 }
 stand(3,13,[[-10,-5,8.5],[-13,8,9],[14,-2,11]]);
 for(const [x,s] of [[pathX(104),104],[-103,139],[pathX(253),253],[eastern(393),393],
                     [pathX(512),512],[coastalRoad(371),371],[-65,760],[-137,843]]){
  roosts.push({x,s})
 }
 for(const a of islands)roosts.push({x:a.x+7,s:a.s,island:a});
 for(let n=1;n<=9;n++){
  const x=304+639*((n%5)-1),s=n>=5?1040:-48;
  const sites=n===9&&typeof blackthorn!=='undefined'?[[2482,1304],[2651,1673]]:n===5?[[-57,1376],[29,1778]]:
    [[x+278+42*sin(n*4),s+212+83*cos(n*2)],[x+476+97*sin(n*3),s+774+140*sin(n*2)]];
  for(const [X,S] of sites){
   stand(X,S,[[7,-4,10],[-10,7,8],[-13,-9,12],[12,13,9],[16,10,6]],n===5)
  }
 }
}

function crowPerches(r){
 // Use only real trunks. On the islands use the fruit trees instead of palms.
 const candidates=[];
 const collect=o=>{
  if((r.island?o.kind===1:o.j<=2&&!o.drowned)&&distance(r,o)<48)candidates.push(o)
 };
 if(r.grove)r.grove.forEach(collect);
 else if(r.island)r.island.trees.forEach(collect);
 else nearby(r.x,r.s,48,collect);
 candidates.sort((a,b)=>distance(a,r)-distance(b,r));
 const perches=[];
 for(const tree of candidates){
  if(perches.some(q=>distance(q.tree,tree)<8))continue;
  const yaw=Math.atan2(r.x-tree.x,r.s-tree.s),long=tree.species===13||tree.species===10||tree.species===0;
  const reach=clamp(tree.h*(long?.255:.20),1.85,4.4);
  const x=tree.x+reach*sin(yaw),s=tree.s+reach*cos(yaw);
  const base=tree.y??floorLevel(tree.x,tree.s);
  const y=Math.max(base+clamp(tree.h*.245,2.35,5.4),floorLevel(x,s)+1.95);
  // The same socket positions the bird's toes and the tip of the fork.
  perches.push({tree,x,s,y,reach,yaw});
  if(perches.length===3)break
 }
 return perches
}
function landCrow(c){
 const q=c.perches[c.index];
 c.x=q.x;c.s=q.s;c.y=q.y;c.angle=q.yaw;c.bank=c.pitch=c.spread=c.clock=0;
 c.mode='perch';c.wait=9+rand()*16;c.nextCall=1.3+rand()*4.6;c.callTime=-1
}
function resetBirds(){
 crows.length=penguins.length=0;crowCooldown=1.25;divingCrow=null;penguinCallDelay=1.6;
 for(const r of roosts){
  const perches=r.perches??=crowPerches(r);
  if(perches.length<2)continue;
  const c={perches,index:0,phase:crows.length*2.4,scale:1.11+.12*cos(crows.length*5)};
  landCrow(c);c.wait=crows.length===0?3.6:1+rand()*16;
  if(!crows.length)c.nextCall=1.45;
  crows.push(c)
 }
 populatePenguins()
}
function flyToTree(c){
 const start={x:c.x,s:c.s,y:c.y};
 c.index=(c.index+1+(rand()<.35&&c.perches.length>2?1:0))%c.perches.length;
 const goal=c.perches[c.index],d=distance(start,goal);
 const curve=(rand()<.5?-1:1)*Math.min(4,d*.26);
 const dx=curve*(goal.s-start.s)/Math.max(1,d),ds=-curve*(goal.x-start.x)/Math.max(1,d);
 let lift=1.25+.055*d;
 // Check the terrain along the curved route, especially across the high pass.
 for(let i=1;i<10;i++){
  const t=i/10,w=4*t*(1-t),x=start.x+(goal.x-start.x)*t+dx*w,s=start.s+(goal.s-start.s)*t+ds*w;
  lift=Math.max(lift,(floorLevel(x,s)+1.85-start.y-(goal.y-start.y)*t)/w)
 }
 c.trip={start,goal,dx,ds,lift,span:.66+Math.hypot(d,goal.y-start.y)/10.2,opened:c.spread};
 c.mode='flight';c.clock=0;
 if(divingCrow===c)divingCrow=null
}
function crowTurn(c,angle,dt){
 const diff=Math.atan2(sin(angle-c.angle),cos(angle-c.angle));
 c.angle+=clamp(diff,-dt*8,dt*8);
 c.bank+=(clamp(diff,-.63,.63)-c.bank)*Math.min(1,dt*7)
}
function flightTickCrow(c,dt){
 const {start,goal,dx,ds,lift,span,opened}=c.trip;
 if(c.clock>=span){landCrow(c);return}
 const u=c.clock/span,t=.46*u+.54*seaSmooth(u),w=4*t*(1-t);
 const x=goal.x-start.x,s=goal.s-start.s;
 c.x=start.x+x*t+dx*w;c.s=start.s+s*t+ds*w;c.y=start.y+(goal.y-start.y)*t+lift*w;
 const approach=seaSmooth((u-.79)/.21);
 const vx=x+dx*(4-8*t),vs=s+ds*(4-8*t);
 crowTurn(c,approach>.42?goal.yaw:Math.atan2(vx,vs),dt);
 c.pitch=clamp(-Math.atan2(goal.y-start.y+lift*(4-8*t),Math.hypot(vx,vs)),-.45,.46)*(1-approach);
 c.spread=Math.max(opened,seaSmooth(c.clock/.22))*(1-seaSmooth((u-.91)/.09))
}
function ridingInOpen(p){
 return p.mounted&&p.speed>1.5&&p.hp>0&&!combat&&!rideTransition&&!p.flight&&!p.rear&&!p.launch&&
  !p.eagle&&!p.tavern&&!p.dodge&&!p.mireTime&&!offshore&&!voyage&&!inRoyalHall(p.x,p.s)&&!inAudience(p.x,p.s)
}
function swoop(c,p,dt){
 if(!ridingInOpen(p)||c.clock>4||distance(c,p)>36){flyToTree(c);return}
 // Close on a point off one shoulder first, then commit to a short dive.
 // Steering stays speed-limited so the rider can turn away or dismount.
 const fx=-sin(p.angle),fs=cos(p.angle),stage=c.mode==='pursue';
 const t=stage?0:seaSmooth(c.clock/.64);
 const behind=3.25-2.77*t,side=c.side*(1-t)*1.42;
 const dx=p.x-fx*behind+fs*side-c.x,ds=p.s-fs*behind-fx*side-c.s;
 const dy=floorLevel(p.x,p.s)+3.29-1.07*t-c.y;
 const gap=Math.hypot(dx,ds,dy),k=Math.min(1,dt*(stage?21:23)/Math.max(.001,gap));
 c.x+=dx*k;c.s+=ds*k;c.y=Math.max(c.y+dy*k,floorLevel(c.x,c.s)+1.2);
 c.spread=stage?seaSmooth(c.clock/.19):1;
 crowTurn(c,stage&&gap>2?Math.atan2(dx,ds):-p.angle,dt);
 c.pitch=stage?clamp(-dy/Math.max(1,gap),-.5,.5):.18+.37*sin(pi*t);
 if(stage){
  if(gap<1.26&&c.clock>.28){c.mode='dive';c.clock=0;wildlifeSound(c,'wings',.49,20,1.16)}
  return
 }
 if(c.clock<.64)return;
 const rear=(p.x-c.x)*fx+(p.s-c.s)*fs,lateral=(p.x-c.x)*fs-(p.s-c.s)*fx;
 if(rear>.2&&rear<.85&&Math.abs(lateral)<.33&&Math.abs(dy*(1-k))<.4&&!p.immune){
  p.hp-=Math.min(3,Math.max(0,p.hp-1));p.hurt=.23;p.immune=.65;shake=Math.max(shake,.048);
  announce(L('A crow struck your back!','ყვავმა ზურგში დაგკორტნა!'),1.35)
 }
 flyToTree(c)
}
// The flippers cross horizontal on the downstroke at pi. Let a few
// strokes pass between splashes, with a different cadence for each swimmer.
function flipperPhase(t){return 8*t+.5*sin(t)}
function paddleSound(b,p){
 const beat=Math.floor((flipperPhase(now+b.phase)+pi)/(2*pi));
 if(beat===b.lastBeat)return;
 const previous=b.lastBeat;b.lastBeat=beat;
 if(previous==null||beat<previous||beat<b.nextSplash||p.petPenguin?.bird===b||distance(p,b)>24)return;
 b.nextSplash=beat+3+Math.floor(3*rand());
 b.splash=1-(b.splash??+b.inlet);
 const quiet=p.petBear||p.petPenguin||p.fishing;
 wildlifeSound(b,'paddle'+b.splash,quiet?.17:.36,26,.9+.18*rand())
}
function birdTick(dt){
 const p=player;
 crowCooldown=Math.max(0,crowCooldown-dt);
 const watch=!divingCrow&&!crowCooldown&&ridingInOpen(p);
 let nearest=null,range=21**2;
 for(let i=0;i<crows.length;i++){
  const c=crows[i];c.clock+=dt;
  const a=globalThis.npcWeather?.units.get(c),hide=a?.action==='sleep'||a?.action==='perch';
  if(c.mode==='perch'&&hide){npcWeather.arrive(a);c.clock=0;continue}
  if(c.mode==='perch'){
   if(c.clock>=c.wait){
    wildlifeSound(c,'wings',.34,22,.98+.05*cos(c.phase));
    flyToTree(c)
   }else if(c.clock>=c.nextCall&&c.clock+.8<c.wait)caw(c)
  }else if(c.mode==='flight'){
   // Flights follow an analytic arc. Sample distant birds less often,
   // but land on time and switch back before a bird comes into view.
   const elapsed=(c.flightDebt||0)+dt;
   if((p.x-c.x)**2+(p.s-c.s)**2>115**2&&elapsed<.16&&c.clock<c.trip.span){
    c.flightDebt=elapsed;continue
   }
   c.flightDebt=0;flightTickCrow(c,elapsed)
  }
  else swoop(c,p,dt);
  if(watch&&!hide){
   const d=(p.x-c.x)**2+(p.s-c.s)**2;
   if(d<range&&Math.abs(c.y-floorLevel(p.x,p.s))<11){nearest=c;range=d}
  }
 }
 if(nearest){
  if(rand()<.37){
   if(nearest.mode==='perch')wildlifeSound(nearest,'wings',.33,23,1.08);
   divingCrow=nearest;nearest.mode='pursue';nearest.clock=0;nearest.side=rand()<.5?1:-1;
   crowCooldown=32+rand()*23
  }else crowCooldown=7+rand()*6
 }
 if(p.petPenguin)penguinPetTick(p,dt);
 if(p.s<935||p.x>=420||p.x<=-455)return;
 penguinCallDelay=Math.max(0,penguinCallDelay-dt);
 let caller,near=0;
 for(const b of penguins){
  const anchor=b.l||b.home||b.origin;
  if(Math.abs(p.s-anchor.s)>=145||Math.abs(p.x-anchor.x)>=145)continue;
  const group=b.home||b;
  const ai=globalThis.npcWeather?.units.get(b);
  if(ai?.action==='leeward'&&!p.petPenguin){
   const d=npcWeather.step(ai,dt);b.walk=d>0?.7:0;b.step=(b.step||0)+d*14;
   b.y=Math.max(b.l?.y??-Infinity,floorLevel(b.x,b.s));b.sheltering=true;continue
  }
  if(b.sheltering){
   const x=b.x,s=b.s,y=b.y;movePenguin(b,now-(group.pauseTime||0));
   const f=Math.min(1,dt*2/Math.max(.001,Math.hypot(b.x-x,b.s-s)));
   b.x=x+(b.x-x)*f;b.s=s+(b.s-s)*f;b.y=y+(b.y-y)*f;b.sheltering=f<1
  }else movePenguin(b,now-(group.pauseTime||0));
  if(b.mode==='swim')paddleSound(b,p);
  if(p.petPenguin){
   if((p.petPenguin.bird.home||p.petPenguin.bird)===group)b.walk=0
  }else if(!penguinCallDelay&&b.mode!=='sleep'&&distance(p,b)<(b.variant===4?16:26)){
   // Pick just one caller, even in a family of four.
   near++;if(rand()*near<1)caller=b
  }
 }
 if(caller)penguinCall(caller)
}

// The same phase drives a family along a short loop. Each bird keeps its
// own spot, gait, pattering feet and gaze, including during the rest stops.
function populatePenguins(){
 function add(mode,variant,height,props){
  const b={mode,variant,height,phase:penguins.length*2.4,...props};
  movePenguin(b,now);penguins.push(b)
 }
 function family(home,id,variant){
  const heading=id*2.4;
  for(const [i,across] of [-1.04,1.04,-.34,.34].entries()){
   const along=i<2?.38:-.23;
   const origin={x:home.x+cos(heading)*across+sin(heading)*along,s:home.s-sin(heading)*across+cos(heading)*along};
   const height=i<2?.93+.14*cos(id*9+i*2.2):.46+.078*sin(id*7+i*3);
   add('walk',i<2?variant:4,height,{origin,home,family:id,heading})
  }
 }
 for(const l of polarLakes){
  const i=l.i;
  // One bird ranges through the clear centre. The other follows the
  // ice-free fishing inlet so it can be seen swimming from the shore.
  add('swim',i%4,.89+.087*sin(i*9),{l,inlet:false});
  add('swim',(i+1)%4,.82+.094*cos(i*5),{l,inlet:true});
  const floe=lakeFloes(l).filter(f=>f.width>1.35&&lakeRadius(l,f.q.x,f.q.s)<.82)
   .sort((a,b)=>cos(b.a-l.bank)-cos(a.a-l.bank))[0];
  add('sleep',(i+2)%4,.82+.12*sin(i*3.38),{...floe.q,y:l.y+floe.h+.04,angle:-floe.a,l,floe});
  if([0,2,4,7].includes(i))family(lakePoint(l,l.bank+.33,1.182),i,i===7?3:i/2)
 }
 family({x:43,s:1073},8,1);
 family({x:216,s:1744},9,0);
 add('walk',3,.88,{origin:{x:-231,s:1515},heading:1.7});
 add('walk',2,.98,{origin:{x:-19,s:2118},heading:-.5})
}
function swimPoint(b,t){
 const l=b.l,a=t*(b.inlet?.24:.167)+b.phase;
 // A shallow circuit alongside Bibi's fishing ledge.
 if(l.i===5&&!b.inlet)return {x:l.x+27+5*cos(a),s:l.s+3.8*sin(a)};
 if(b.inlet)return lakePoint(l,l.bank+.32*sin(a),.664+.157*cos(a));
 return lakePoint(l,a,.36+.052*sin(2*a))
}
function movePenguin(b,t){
 if(b.mode==='sleep')return;
 if(b.mode==='swim'){
  const q=swimPoint(b,t),next=swimPoint(b,t+.04);
  b.x=q.x;b.s=q.s;b.y=b.l.y;
  b.angle=Math.atan2(next.x-q.x,next.s-q.s);
  return
 }
 const time=.34*t+b.heading,phase=time+.89*sin(time),speed=1+.89*cos(time);
 const dx=1.49*sin(phase),ds=.77*cos(phase),a=b.heading;
 b.x=b.origin.x+dx*cos(a)+ds*sin(a);b.s=b.origin.s-dx*sin(a)+ds*cos(a);
 b.y=floorLevel(b.x,b.s);b.angle=a+Math.atan2(1.49*cos(phase),-.77*sin(phase));
 b.walk=seaSmooth((speed-.24)/.85);
 b.step=phase*(b.variant===4?28:17)+b.phase
}

// A resting or swimming bird's head is forward of its centre of mass.
// Use the same interaction point for the hint, choice of animal and approach.
function penguinSpot(b){
 const reach=b.height*(b.mode==='walk'?0:b.mode==='sleep'?.35:.39);
 return {x:b.x+reach*sin(b.angle),s:b.s+reach*cos(b.angle)}
}
function penguinTarget(p){
 if(!p||p.s<1010||p.x>355||p.x< -350||p.petBear||p.roof||!petReady(p))return;
 const bear=petTarget(p);
 let best,range=bear?Math.min(1.82,distance(p,bear)):1.82;
 for(const b of penguins){
  if(Math.abs(p.x-b.x)>2.5||Math.abs(p.s-b.s)>2.5)continue;
  const d=distance(p,penguinSpot(b));
  if(d<range){best=b;range=d}
 }
 return best
}
function petPenguin(p){
 if(p.petPenguin)return true;
 const bird=penguinTarget(p);
 if(!bird)return false;
 p.petPenguin={bird,time:0,stroke:0};
 p.bladeRest=4;
 return true
}
function penguinPetTick(p,dt){
 const state=p.petPenguin,b=state.bird,spot=penguinSpot(b),d=distance(p,spot);
 state.time+=dt;
 if(!petReady(p)||d>2.12||keys.KeyJ||keys.KeyK||input().some(v=>Math.abs(v)>.12)||state.time>4.5){
  delete p.petPenguin;return
 }
 // Pause one shared route clock so the family waits, then resumes in formation.
 const group=b.home||b;
 group.pauseTime=(group.pauseTime||0)+dt;
 const dx=spot.x-p.x,ds=spot.s-p.s;
 const gap=d-(b.mode==='walk'?.74:.68);
 if(!state.stroke){
  const step=clamp(gap,-dt*1.62,dt*1.62);
  move(p,step*(d>.01?dx/d:-sin(p.angle)),step*(d>.01?ds/d:cos(p.angle)));
  face(p,spot.x-p.x,spot.s-p.s,dt);
  if(Math.abs(gap)>.035||state.time<.24)return
 }
 state.stroke+=dt;
 if(!state.responded&&state.stroke>=.61){
  state.responded=true;
  wildlifeSound(b,'chirrup',.45,13,b.variant===4?1.17:b.mode==='sleep'?.86:1);
  penguinCallDelay=4
 }
 if(state.stroke>=2.48)delete p.petPenguin
}
function crouchForPenguin(r,p){
 const state=p.petPenguin,b=state.bird,w=strokeMix(state.stroke);
 if(!w)return;
 // Size the squat to the crown of the bird, including the lake bed underfoot.
 const top=b.y+b.height*(b.mode==='walk'?1:b.mode==='swim'?.30:.38);
 crouchForPet(r,p,w,top)
}
function crouchForPet(r,p,w,top){
 const low=clamp(1-(top-ediseuHeight(p)),-.25,.76);
 const drop=(.295+.505*low)*w;
 r.body.position.y-=drop;
 r.body.position.z-=.052*w;
 r.torso.rotation.x+=(.62+.64*low)*w;
 r.head.rotation.x+=.14*w;
 r.weapon.sheath.rotation.x+=.47*w;
 for(const [i,leg] of r.legs.entries()){
  const side=i?1:-1;
  const [hip,knee]=jointAngles(.052*w,.806-drop,.414,.393);
  leg.hip.rotation.set(hip,-side*.14*w,side*(.07+.16*w));
  leg.knee.rotation.x=knee;
  leg.ankle.rotation.x=-hip-knee
 }
}
function strokePenguin(r,state){
 const w=strokeMix(state.stroke);
 if(!w)return;
 const b=state.bird;
 posePenguin(b);
 const head=penguinModels.get(b.variant).head;
 const point=head.localToWorld(petWorldPoint.set(0,.255,.018+.064*cos(6.7*state.stroke)));
 reachForPet(r,point,w)
}

// Meshes are shared. Both renderers copy the current transform on submission.
let crowLimb;
const crowModels=[],penguinModels=new Map();
function branchModel(){
 const branch=joint(null,'Roost fork'),bark={...bark3,tint:0x968578},tip={...bark3,tint:0xb2a180};
 sweepTree(branch,'Bough',bark,[[0,-.59,0],[.05,-.29,.3],[-.04,-.11,.6],[0,-.041,1],[.03,.01,1.19]],[.121,.094,.067,.044,.014],8);
 sweepTree(branch,'Broken fork',tip,[[-.035,-.112,.59],[-.25,-.03,.72],[-.45,.14,.81]],[.061,.031,.009],6);
 rod(branch,'Spur',bark,[.03,-.21,.38],[.29,-.11,.57],.05,.008,5);
 return bakeScenery(branch)
}
function crowRig(far){
 const root=joint(null,'Black crow'),body=joint(root,'Keel',0,.202,0),head=joint(body,'Neck',0,.057,.124);
 const soot=paint(0x10141d,.18),cape=paint(0x202939,.26),blue=paint(0x2c394e,.25);
 const feet=paint(0x25242a),horn=paint(0x171921,.25),rufous=paint(0x694735);
 const wings=[],legs=[],k=far?7:14;
 oval3(body,'Breast',soot,0,0,0,.096,.099,.194,k,k/2|0);
 oval3(body,'Mantle',cape,0,.037,-.035,.097,.076,.174,k,far?4:8);
 oval3(head,'Throat',soot,0,-.014,.013,.076,.082,.085,k,far?4:8);
 oval3(head,'Crown',cape,0,.042,.041,.079,.073,.09,k,far?4:8);
 // Broad wedge with a small downturn at the tip, distinct from the eagle hook.
 grid(head,'Bill',horn,k,4,(u,v,i,j)=>{
  const a=2*pi*u,r=[.039,.038,.029,.018,.001][j];
  return [r*cos(a),.036-.023*v*v+r*sin(a)*.75,.086+.162*v]
 },false,true);
 for(const side of [-1,1]){
  if(!far){
   rod(head,'Gape',soot,[side*.037,.029,.099],[side*.012,.022,.227],.004,.001,5);
   oval3(head,'Iris',rufous,side*.057,.054,.09,.012,.014,.014,9,6);
   oval3(head,'Pupil',paint(0x050509,.43),side*.062,.054,.094,.011,.011,.011,8,5);
   oval3(head,'Catchlight',paint(0xd7eeff),side*.069,.059,.101,.003,.003,.003,6,4)
  }
  const leg=joint(root,'Tarsus',side*.043,.165,.014);
  rod(leg,'Hock',feet,[0,0,0],[0,-.071,-.039],.015,.009,6);
  rod(leg,'Shank',feet,[0,-.071,-.039],[0,-.157,.004],.01,.007,6);
  if(!far)for(const i of [-1,0,1,2]){
   const x=i===2?0:i*.026,z=i===2?-.047:.052-.009*Math.abs(i);
   rod(leg,'Toe',feet,[0,-.155,.004],[x,-.167,z],.007,.004,5);
   rod(leg,'Claw',horn,[x,-.167,z],[x,-.192,z*.91],.005,.0005,5)
  }
  legs.push(leg);
  const folded=joint(body,'Folded coverts',side*.079,.023,.025);
  oval3(folded,'Shoulder',cape,0,0,-.078,.041,.072,.157,k,far?4:7);
  for(let j=0;j<(far?1:5);j++){
   const f=oval3(folded,'Folded primary',j%2?soot:blue,side*.018,.045-j*.018,-.165+j*.012,.014,.022,.151,7,4);
   f.rotation.x=.19-j*.056
  }
  const arm=joint(body,'Wing',side*.067,.046,.069),hand=joint(arm,'Carpal joint',side*.235,0,.021);
  oval3(arm,'Leading edge',cape,side*.123,0,-.041,.171,.039,.109,k,far?4:7);
  oval3(hand,'Wrist',blue,side*.081,0,-.039,.123,.028,.09,k,far?4:7);
  function quill(g,x,z,X,Z,w,m){
   const len=Math.hypot(X-x,Z-z),nx=(Z-z)/len,nz=(x-X)/len;
   grid(g,'Flight feather',m,far?2:4,far?3:6,(u,t)=>{
    const f=2*u-1,b=w*f*(.06+.94*Math.pow(Math.max(0,sin(pi*t**1.28)),.48));
    return [side*(x+(X-x)*t+b*nx),.009*sin(pi*t)-.025*t-.012*f*f,z+(Z-z)*t+b*nz]
   })
  }
  const count=far?5:9;
  for(let j=0;j<count;j++){
   const t=j/(count-1);
   quill(arm,.21*t,-.047,.018+.26*t,-.251+.032*t,far?.061:.035,j%2?soot:cape);
   quill(hand,.104*t,-.044+.041*t,.019+.286*sin(t*1.91),-.258+.256*t*t,far?.078:.047,j%2?soot:cape)
  }
  wings.push({arm,hand,folded,side})
 }
 const tail=joint(body,'Fan',0,.008,-.137);
 for(let i=-2;i<=2;i++){
  const f=oval3(tail,'Tail feather',i%2?cape:soot,i*.022,.004*Math.abs(i),-.112,.032,.012,.138-.008*Math.abs(i),7,4);
  f.rotation.y=-i*.114
 }
 return {root,body,head,tail,wings,legs}
}
function poseCrow(c,far=false){
 const rig=crowModels[+far]??=crowRig(far);
 const {root,body,head,tail,wings,legs}=rig;
 const f=c.spread,t=now+c.phase,glide=c.mode==='flight'?seaSmooth((sin(t*3.25)-.18)*2):0;
 const calling=c.mode==='perch'?sin(pi*clamp((c.clock-c.callTime)/.51,0,1)):0;
 const beat=t*28,stroke=sin(beat)*(1-glide),dive=c.mode==='dive';
 root.position.set(c.x,c.y+.026*f*stroke,-c.s);
 root.scale.setScalar(c.scale);
 root.rotation.set(0,pi-c.angle,c.bank*f,'YXZ');
 body.rotation.x=-.49*(1-f)+c.pitch*f;
 body.position.y=.202+.004*sin(t*3.7)*(1-f)+.018*calling;
 head.rotation.x=.49*(1-f)+.1+.099*cos(t*2.36)+(dive?.32:0)-.36*calling;
 head.rotation.y=(1-f)*.64*Math.tanh(2.1*sin(t*2.05));
 tail.rotation.x=f*.19+.085*sin(t*6.2);
 tail.scale.x=1+.49*f+(dive?.27:0);
 for(const {arm,hand,folded,side} of wings){
  folded.visible=f<.97;folded.scale.set(1,1-.8*f,1-.61*f);
  arm.visible=f>.015;arm.scale.set(f,1,.45+.55*f);
  arm.rotation.set(.18*stroke,side*(1-f)*1.13,side*(.16+.78*stroke),'YZX');
  hand.rotation.z=side*(-.21-.43*cos(beat)*(1-glide));
  hand.rotation.y=side*(.12+.2*glide)
 }
 for(const leg of legs)leg.rotation.x=f*(dive?.52:1.31);
 root.updateMatrixWorld(true);return root
}

// Emperor, gentoo, chinstrap, crested and downy chick. The bib follows
// the breast cross-sections so the white patch wraps around a continuous body.
function penguinRig(variant,far){
 const chick=variant===4,emperor=variant===0,gentoo=variant===1,masked=variant===2,crested=variant===3;
 const root=joint(null,'Penguin'),body=joint(root,'Breast',0,-.45,0),wings=[],feet=[],eyes=[];
 const back=paint([0x192335,0x202b33,0x364354,0x17212b,0x8995a1][variant],chick?.01:.11);
 const cap=paint(chick?0x313841:0x101924,.11),snow=paint(chick?0xe3e8ed:0xfff9e9);
 const bill=paint([0x262531,0xe7722b,0x1b1c24,0xd95a2a,0x303139][variant],.13);
 const gold=paint(0xffb42a,.1),toes=paint(gentoo||crested?0xdc793d:chick?0x424552:0x3c3337);
 const k=far?9:20;
 const shape=[[.877,.048,.056,.055],[.802,.116,.117,.05],[.726,.147,.139,.035],[.648,.173,.162,.03],
  [.552,.194,.187,.017],[.43,.21,.203,.004],[.312,.215,.207,-.008],[.212,.204,.199,-.022],
  [.127,.174,.177,-.038],[.073,.124,.128,-.048],[.057,.01,.012,-.06]];
 if(chick)for(const row of shape){row[1]*=1.21;row[2]*=1.16}
 form(body,'Back',back,shape,k);
 const widths=[.07,.76,1.03,1.15,1.23,1.24,1.17,1.08,.84,.05];
 grid(body,'White bib',snow,far?6:14,9,(u,v,i,j)=>{
  const [y,w,d,z]=shape[j+1],a=(2*u-1)*widths[j];
  return [(w+.003)*sin(a),y,z+(d+.004)*cos(a)]
 });
 if(emperor)for(const [j,colour] of [0xffb324,0xffcf55,0xffe79f].entries()){
  grid(body,'Amber collar',paint(colour),far?6:13,2,(u,v)=>{
   const a=(2*u-1)*.83,h=(j+v)/3,t=Math.min(1,h*(1-.77*Math.abs(2*u-1)));
   return [(.111+.044*t)*sin(a),.818-.109*t,.046+.14*cos(a)+.013*t-.018*(1-t)]
  })
 }
 const tail=oval3(body,'Tail fan',back,0,0,0,.108,.051,.135,far?6:11,5);
 tail.rotation.x=-.39;
 const head=joint(body,'Head pivot',0,.746,.047);
 if(chick)head.scale.setScalar(1.2);
 oval3(head,'Hood',cap,0,.104,.021,.145,.151,.148,k,far?6:12);
 const length=chick?.216:emperor?.334:.289;
 grid(head,'Bill',bill,far?7:12,5,(u,v,i,j)=>{
  const a=u*2*pi,r=[.054,.058,.046,.034,.019,.002][j];
  return [r*cos(a),.086+r*sin(a)*.77-.027*v*v,.116+(length-.116)*v]
 },false,true);
 if(emperor)rod(head,'Mandible',paint(0xf89550),[0,.062,.149],[0,.051,.311],.03,.004,7);
 if(gentoo){
  grid(head,'White bonnet',snow,far?9:18,3,(u,v)=>{
   const a=(2*u-1)*1.29,t=.45*(v-.42)+.54*u*(1-u);
   return [.149*sin(a)*cos(t),.104+.156*cos(a)*cos(t),.021+.154*sin(t)]
  })
 }
 for(const side of [-1,1]){
  if(emperor){
   form(head,'Golden ear',gold,[[.172,.004,.007,.002,side*.126],[.136,.019,.037,-.006,side*.134],
    [.071,.018,.053,-.008,side*.136],[.016,.013,.052,.017,side*.116],[-.037,.005,.008,.059,side*.098]],far?6:11)
  }
  if(masked||chick){
   oval3(head,'Cheek patch',snow,side*.071,.069,.059,.069,.078,.094,far?7:14,far?5:8);
   if(masked)sweepTree(head,'Chin stripe',cap,[[side*.14,.078,.069],[side*.136,.038,.065],
    [side*.114,.01,.05],[side*.074,-.015,.059],[0,-.03,.071]],[.006,.007,.007,.007,.005],5)
  }
  if(crested)for(let j=0;j<(far?2:6);j++){
   const q=j*.006;
   sweepTree(head,'Swept crest',j%2?gold:paint(0xf5d76a),
    [[side*.029,.191,.131],[side*.119,.212,.066],[side*(.184+q),.236-q,.001],[side*(.245+q),.162+q*2,-.098-q]],
    [.011,.016,.009,.001],far?3:5,j)
  }
  if(!far){
   const eye=joint(head,'Eye',side*.105,.126,.108);
   oval3(eye,'Orbital ring',paint(crested?0xaa4823:0x857459),0,0,0,.021,.021,.021,9,6);
   oval3(eye,'Iris',paint(0x090d12,.24),side*.005,.001,.005,.018,.018,.018,9,6);
   oval3(eye,'Glint',paint(0xeaf7ff),side*.013,.007,.019,.004,.004,.004,6,4);
   eyes.push(eye)
  }
  const arm=joint(body,'Flipper pivot',side*(chick?.186:.156),.654,.005);
  const rows=[[.032,.009,.012],[0,.032,.065],[-.084,.034,.089,-.007],[-.206,.027,.08,-.047],
   [-.312,.022,.054,-.103],[-.39,.012,.025,-.16],[-.417,.002,.002,-.183]];
  form(arm,'Flipper',back,rows,far?6:12);
  if(!far)form(arm,'Pale edging',snow,rows.map(([y,w,d,z=0])=>[y,w*.69,d*.29,z+d*.77]),8);
  const foot=joint(body,'Foot',side*.09,.083,0);
  oval3(foot,'Heel',toes,0,-.021,-.013,.059,.05,.065,far?6:10,5);
  grid(foot,'Webbed foot',toes,far?6:12,4,(u,v)=>{
   const w=2*u-1;
   return [w*(.04+.038*v),-.049-.022*v+.012*cos(2*pi*w)*v,.005+.158*v-.017*v*(1-cos(2*pi*w))]
  });
  if(!far)for(const i of [-1,0,1])rod(foot,'Toe',toes,[.022*i,-.035,.014],[i*.068,-.068,.169],.018,.005,6);
  wings.push({arm,side});feet.push({foot,side})
 }
 return {root,body,head,wings,feet,eyes,tail}
}
function posePenguin(b,far=false){
 const key=b.variant+5*(+far);
 if(!penguinModels.has(key))penguinModels.set(key,penguinRig(b.variant,far));
 const {root,body,head,wings,feet,eyes,tail}=penguinModels.get(key);
 const t=now+b.phase,sleep=b.mode==='sleep'||globalThis.npcWeather?.units.get(b)?.state==='HUDDLE',swim=b.mode==='swim'&&!b.sheltering,walk=b.walk||0;
 const pet=player?.petPenguin?.bird===b?player.petPenguin:null,w=pet?strokeMix(pet.stroke):0;
 const lift=walk*Math.abs(sin(b.step||0)),sway=walk*cos(b.step||0),stroke=sin(flipperPhase(t));
 const breath=sin(2.24*t),chick=b.variant===4;
 const calling=sin(pi*clamp((now-(b.calledAt??-2))/(chick?.38:.77),0,1));
 root.scale.setScalar(b.height);
 const h=sleep?.219+.004*breath:swim?.012+.037*sin(t*3.9):.45+.023*lift;
 root.position.set(b.x,b.y+b.height*h,-b.s);
 root.rotation.set(sleep?1.42:swim?1.28+.056*stroke:.06+.061*walk+.021*sin(t*2),
  pi-b.angle,sleep?.09:swim?.095*sin(4*t):.125*sway,'YXZ');
 if(w&&!sleep&&!swim){
  const turn=Math.atan2(player.x-b.x,player.s-b.s)-b.angle;
  root.rotation.y-=w*Math.atan2(sin(turn),cos(turn))
 }
 body.scale.y=1+.008*breath;
 tail.rotation.x=swim||sleep?-1.18:-.39;
 tail.position.set(0,swim||sleep?.084:.135,swim||sleep?-.101:-.193);
 head.position.set(sleep?.046:0,sleep?.715:.746,sleep?.129:.047);
 if(sleep)head.rotation.set(-1.11+.023*breath,1.29,-.22,'XYZ');
 else head.rotation.set(swim?-1.13+.1*sin(t*3):.104*sin(t*2.1)-(chick?.17:0),
  swim?.18*sin(t*1.5):.43*sin(t*1.13)+.1*sway,.05*sin(t*2.04),'YXZ');
 head.rotation.x-=.27*calling;
 if(w){
  head.rotation.x-=w*(.18+.09*sin(6.7*pet.stroke));
  head.rotation.z+=.16*w;
  head.rotation.y*=1-(sleep?.23:.83)*w
 }
 for(const eye of eyes)eye.scale.y=sleep?.085:1-.94*Math.max(w,seaSmooth((sin(t*1.57)-.986)/.014));
 for(const {arm,side} of wings){
  arm.rotation.z=side*(sleep?.23:swim?1.11+.47*stroke:.182+.092*walk+.056*sin(t*2));
  if(!swim&&!sleep)arm.rotation.z+=side*w*(.13+.087*sin(t*7));
  arm.rotation.x=swim?.5*cos(t*8):.31*side*sway
 }
 for(const {foot,side} of feet){
  const up=walk*Math.max(0,side*sin(b.step||0));
  foot.position.y=.083+.063*up;
  foot.position.z=side*sway*.092;
  foot.rotation.x=sleep||swim?1.78:-.23*up
 }
 root.updateMatrixWorld(true);
 return root
}

function nearbyBird(o,r){
 const dx=o.x-viewX,ds=o.s-viewS,d=dx*dx+ds*ds;
 if(d>r*r)return 0;
 const depth=ds*U+dx*V;
 if(depth<-.65||Math.abs(dx*U-ds*V)>Math.max(0,depth)*W/(2*F)+1.3)return 0;
 return d+.001
}
function drawBirds(){
 for(const c of crows){
  for(const q of c.perches){
   if(!nearbyBird(q,68))continue;
   const limb=crowLimb??=branchModel();
   limb.position.set(q.tree.x,q.y,-q.tree.s);limb.scale.z=q.reach;
   limb.rotation.y=pi-q.yaw;limb.updateMatrixWorld(true);drawTree(limb)
  }
  const d=nearbyBird(c,65);
  if(d&&globalThis.npcWeather?.units.get(c)?.state!=='SLEEP_NIGHT')drawTree(poseCrow(c,characterTier(c,d)!==0),true)
 }
 if(viewS<935||viewX>420||viewX< -455)return;
 for(const b of penguins){
  const d=nearbyBird(b,85);
  if(!d)continue;
  if(!gpu&&b.mode!=='swim'&&d<24**2&&cam.y>b.y){
   const q=locationOf(b,viewBirds0),eye=cam.y;
   if(q.s>.7){
    cam.y-=b.y;
    const size=b.height*(b.mode==='sleep'?.48:.36);
    shadow(q.x,q.s,size,size);
    cam.y=eye
   }
  }
  drawTree(posePenguin(b,characterTier(b,d)!==0),true);
  if(b.mode==='swim'&&d<52**2){
   const t=(now*1.38+b.phase)%1;
   drawWake(b.x-.36*sin(b.angle),b.y,b.s-.36*cos(b.angle),t,.48)
  }
 }
}
