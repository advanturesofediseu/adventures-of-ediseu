const viewTkashmafa0={}, viewTkashmafa1={}, viewTkashmafa2={};
// Tkashmafa. Local +Z faces Ediseu. The mesh uses the turnaround's units
// (pixels) until the single uniform scale at the root. Keep the simulation
// pivots independent of graphics initialization, frame skipping and LOD.
const queenScale=.00164;
atlasSize.tkashmafa=[1600,1900];
function queenJoints(){
 const root=joint(null,'Tkashmafa'),torso=joint(root,'Spine',0,977,0),head=joint(torso,'Head',0,343,0);
 const sash=joint(root,'Sash',0,922,0),hair=joint(head,'Silver train',0,114,-48),skirt=joint(root,'Hem',0,922,0);
 const arms=[-1,1].map(side=>{
  const upper=joint(torso,'Shoulder',side*161,240,0);
  const elbow=joint(upper,'Elbow',side*97,-201,5);
  const wrist=joint(elbow,'Wrist',side*67,-171,5);
  const palm=joint(wrist,'Spell origin',side*25,-72,62);
  return {upper,elbow,wrist,palm,side}
 });
 const legs=[-1,1].map(side=>{
  const thigh=joint(root,'Hip',side*81,884,32);
  const shin=joint(thigh,'Knee',0,-432,0);
  const foot=joint(shin,'Ankle',0,-400,0);
  return {thigh,shin,foot,side}
 });
 return {root,torso,head,hair,skirt,arms,legs,sash}
}
// A manifestation belongs to one visit, never to the chapter's kill list.
// Choose a visible patch of swamp in the direction of travel, even at the
// two edges of the causeway. Prefer clear ground over a fixed spawn marker.
function apparitionSpot(p){
 const obs=obstaclesNear(p.x,p.s,15),range=p.mounted?11:6;
 const y=floorLevel(p.x,p.s);
 let best,score=-Infinity;
 for(const r of [range,range*.72,3.5,2]){
  for(let i=0;i<24;i++){
   const turn=Math.ceil(i/2)*(i%2?-1:1)*pi/12,dir=heading+turn;
   const q={x:p.x+r*sin(dir),s:p.s+r*cos(dir)};
   const depth=mireDepth(q.x,q.s);
   if(depth<=0||!clearPoint(q.x,q.s,.52,obs))continue;
   const h=floorLevel(q.x,q.s);
   const sight=freeLine(p,q,.15,obs)&&floorLevel((p.x+q.x)/2,(p.s+q.s)/2)<(y+h)/2+1.2;
   const weight=cos(turn)*5+Math.min(depth,4)*.24+r/range*2-(sight?0:9)-Math.abs(y-h)*.38;
   if(weight>score){score=weight;best=q}
   if(!i&&r===range&&sight&&depth>1&&Math.abs(y-h)<2)return q
  }
 }
 return best||{x:p.x,s:p.s}
}
function materialize(a,p){
 Object.assign(a,apparitionSpot(p));
 a.angle=Math.atan2(a.x-p.x,p.s-a.s);
 a.appearance=0;
 noise(1.32,.16,510);tone(248,1.55,.1,'sine',57)
}
function wakeQueen(p){
 const a=p.spirit=Object.assign(actor('tkashmafa'),{queen:true,immortal:true,hp:Infinity,
  rig:queenJoints(),stride:0,running:0,elapsed:0,casts:0,bolts:[],effects:[]});
 materialize(a,p);
 announce(L('Tkashmafa · The Immortal Queen','ტყაშმაფა · უკვდავი დედოფალი'),2.35)
}
function queenGround(a){
 const y=floorLevel(a.x,a.s);
 return mireDepth(a.x,a.s)>16?Math.max(marshLevel,y):y
}
function queenPose(a){
 if(!a.revel&&typeof mireQueen!=='undefined'&&mireQueen.ready)return mireQueen.pose(a);
 const {root,torso,head,hair,skirt,arms}=a.rig,t=a.elapsed;
 const run=a.running,phase=a.stride*2*pi;
 const rise=seaSmooth((a.appearance-.24)/.79),pulse=sin(2.6*t),active=a.casts%2;
 const charge=a.revel?0:seaSmooth((t-2*a.casts-1.08)/.85);
 const fire=a.casts>0?1-seaSmooth((t-2*a.casts)/.5):0;
 root.scale.setScalar(queenScale*(.91+.09*rise));
 root.position.set(a.x,queenGround(a)+(.055+.056*pulse)*(1-run)-2.99*(1-rise),-a.s);
 root.rotation.set(0,pi+a.angle,0);
 torso.rotation.set(-.034+.031*pulse-.084*charge+.14*fire-.17*a.hurt,
   (active?1:-1)*(.21*charge-.21*fire),.034*sin(t*2.1));
 head.rotation.set(.105-.125*charge+.35*(1-rise),-torso.rotation.y,.057*cos(t*2));
 hair.rotation.set(.08+.055*sin(t*2.9),0,.062*sin(t*2.3));
 skirt.rotation.set(.034*sin(t*2),.06*sin(t*1.4),-.036*sin(t*2.1));
 for(let [i,arm] of arms.entries()){
  const k=i===active?charge:fire,s=arm.side;
  // Draw the palm up, uncurl the elbow, then reach through the release.
  const reach=i===active?seaSmooth((charge-.48)/.52):fire;
  arm.upper.rotation.set(-.15-.52*k-.76*reach+.07*sin(t*2+s),-s*.28*k,s*(.105+.08*cos(t*1.9+s)+.36*k-.4*reach));
  arm.elbow.rotation.set(-.18-.95*k+.91*reach,-s*.33*k,-s*(.063+.15*reach));
  arm.wrist.rotation.set(-.12-.62*k+.72*reach,s*.25*k,-s*.18*k)
 }
 // The stance foot travels back at ground speed. During recovery the
 // heel lifts first, then the bent knee leads the foot into its next plant.
 const bounce=run*(-38-33*cos(phase*2-2.06));
 root.position.y+=bounce*queenScale;
 for(const {side,thigh,shin,foot} of a.rig.legs){
  const u=(a.stride+(side>0?.5:0))%1,v=clamp((u-.36)/.64,0,1);
  const lift=sin(pi*v)**2;
  const z=run*(u<.36?329-1829*u:-329+658*seaSmooth(v)-173*sin(2*pi*v));
  const y=831+bounce-run*(lift*(231-124*sin(2*pi*(v-.53)))+48*Math.max(0,cos(phase*2+1.06)));
  const d=clamp(Math.hypot(z,y),120,831.98);
  const flex=Math.acos((d*d-432*432-400*400)/(2*432*400));
  thigh.rotation.x=-Math.atan2(z,y)-Math.atan2(400*sin(flex),432+400*cos(flex));
  shin.rotation.x=flex;
  foot.rotation.x=-flex-thigh.rotation.x+run*(.78*lift-.14*cos(2*pi*u))
 }
 torso.rotation.x+=run*.19;torso.rotation.y+=run*.15*sin(phase);
 torso.rotation.z+=run*.045*cos(phase);head.rotation.x-=run*.135;
 a.rig.sash.rotation.x=-.055-.14*run-.045*run*cos(phase*2);
 a.rig.sash.rotation.z=.026*sin(phase)*run;
 skirt.rotation.x+=.26*run;skirt.rotation.z+=.065*run*sin(phase-.55);
 hair.rotation.x+=run*(.21+.065*cos(phase*2-.75));
 for(let [i,arm] of arms.entries()){
  const weight=run*(1-(i===active?charge:fire));
  arm.upper.rotation.x+=weight*.52*arm.side*cos(phase-1.1);
  arm.elbow.rotation.x-=weight*.62
 }
 if(a.revel)revelPose(a.rig,a.revel,true);
 root.updateMatrixWorld(true);
 const point=arms[active].palm.matrixWorld.elements;
 const hand=a.hand??={};hand.x=point[12];hand.y=point[13];hand.s=-point[14];a.charge=charge
}
// Only one Queen is active. Bolts expire after 2.6 s at a 2 s cadence.
const spellPool=Array.from({length:4},()=>({})),impactPool=Array.from({length:16},()=>({}));
const thornTarget={},queenStep={};
function recycleSpell(list,pool,i){
 const removed=list[i],last=list.pop();
 if(i<list.length){list[i]=pool[i]=last;pool[list.length]=removed}
}
function spellImpact(a,location,y){
 const q=impactPool[a.effects.length];
 if(!q)return;
 q.x=location.x;q.s=location.s;q.y=y;q.age=0;a.effects.push(q)
}
function releaseThorn(a){
 const p=player,hand=a.hand,dx=p.x-hand.x,dz=p.s-hand.s;
 const dist=Math.max(.1,Math.hypot(dx,dz)),speed=9.4;
 const b=spellPool[a.bolts.length];
 if(!b)return;
 b.x=hand.x;b.s=hand.s;b.y=hand.y;b.vx=speed*dx/dist;b.vs=speed*dz/dist;
 b.vy=speed*(ediseuHeight(p)+(p.mounted?1.64:1.16)-hand.y)/dist;b.age=0;b.from=a.casts%2;
 a.bolts.push(b);
 a.casts++;noise(.29,.14,1410);tone(1010,.32,.09,'sine',156)
}
function advanceThorns(a,dt){
 const p=player;
 for(let j=a.effects.length-1;j>=0;j--)if((a.effects[j].age+=dt)>.39)recycleSpell(a.effects,impactPool,j);
 for(let j=a.bolts.length-1;j>=0;j--){
  const b=a.bolts[j],dx=p.x-b.x,dz=p.s-b.s;
  const u=clamp((dx*b.vx+dz*b.vs)/(b.vx*b.vx+b.vs*b.vs||1),0,dt);
  const h=b.y+u*b.vy-ediseuHeight(p);
  const hit=h>-.06&&h<(p.mounted?2.7:2.15)&&Math.hypot(dx-u*b.vx,dz-u*b.vs)<.56;
  const step=hit?u:dt;
  const to=thornTarget;to.x=b.x+step*b.vx;to.s=b.s+step*b.vs;
  const blocked=!freeLine(b,to,.105)||b.y+step*b.vy<floorLevel(to.x,to.s)+.035;
  b.x=to.x;b.s=to.s;b.y+=step*b.vy;b.age+=dt;
  if(!blocked&&!hit&&b.age<2.6)continue;
  recycleSpell(a.bolts,spellPool,j);
  spellImpact(a,b,b.y);
  if(blocked||!hit||p.dodge>0||p.immune>0)continue;
  if(p.guard&&p.stamina>=8){
   p.stamina-=8;bell(1620);announce(L('Spell deflected','შელოცვა მოგერიებულია'),.8);continue
  }
  // Fixed damage on every difficulty, separate from poison exposure.
  p.hp=Math.max(0,p.hp-10);p.hurt=.41;shake=.095;
  noise(.29,.21,532);tone(144,.33,.15,'triangle',43);
  if(!p.hp){menu('dead');tone(123,.93,.3,'triangle',48);return}
 }
}
function queenTick(a,dt){
 const p=player,d=distance(a,p);
 a.appearance+=dt;
 // She can be outrun, but remains in the mire. Re-form in a new cloud
 // between casts without restarting the two-second clock or the poison.
 if(d>19&&a.appearance>1.65&&a.elapsed-2*a.casts<.8)materialize(a,p);
 let covered=0;
 if(a.appearance>1.05&&d>6.25){
  const v=Math.min(d-6.25,dt*2.68)/d;
  const q=queenStep;q.x=a.x+(p.x-a.x)*v;q.s=a.s+(p.s-a.s)*v;
  if(mireDepth(q.x,q.s)>0&&freeLine(a,q,.36)){covered=distance(a,q);a.x=q.x;a.s=q.s}
 }
 a.running+=((covered>0?1:0)-a.running)*(1-Math.exp(-dt*9));
 a.stride=(a.stride+covered/3)%1;
 face(a,p.x-a.x,p.s-a.s,dt);
 if(a.appearance>1&&d<(p.unarmed?1.8:2.96)&&bladeBeat(p)&&freeLine(p,a,.03)){
  p.struck=true;bell(1240);if(!p.unarmed)sparksAt(a);
  spellImpact(a,a,queenGround(a)+1.52);
  announce(p.unarmed?L('Your fist passes through her','მუშტი მას ვერ ვნებს'):L('Your blade passes through her','შენი ხმალი მას ვერ ვნებს'),1.1)
 }
 const next=(a.casts+1)*2,stop=a.elapsed+dt;
 if(a.elapsed<next-.83&&stop>=next-.83)tone(285,.79,.041,'sine',794,.38);
 // Split the step at release so the travel time and hand position are
 // independent of frame rate. Aim once, allowing a sidestep after launch.
 if(stop+1e-9>=next){
  advanceThorns(a,Math.max(0,next-a.elapsed));if(mode!=='play')return;
  a.elapsed=next;queenPose(a);releaseThorn(a);
  advanceThorns(a,Math.max(0,stop-next))
 }else advanceThorns(a,dt);
 a.elapsed=stop;queenPose(a)
}

// Section profiles are in the coordinates of the supplied turnaround.
// Front and rear have separate seams. The profile views set the depths,
// hair sweep, facial relief and the trailing silhouette of the dress.
function dressQueen(r){
 const atlas=ink('tkashmafa',0,0,1599,1899,.09),ivory=paint(0xdbd7cc,.18),pearl=paint(0xf4f3eb,.14),
  pale=paint(0xc9b7b4),bark=paint(0x493827,.23),moss=paint(0x61702f),jade=paint(0x37472a);
 const pieces=new Map();
 function part(bone,x,y,z=0){
  const g=joint(null,bone.name);pieces.set(bone,g);
  return {g,x,y,z}
 }
 const spine=part(r.torso,0,923),face=part(r.head,0,580),hair=part(r.hair,0,466,-48),
  skirt=part(r.skirt,0,978);
 // [height in drawing, radius X, radius Z, centre Z, centre X, UV radius]
 function shell(p,name,rows,res=12,edit=null,rear=false){
  for(let back of [0,1]){const mesh=grid(p.g,name,atlas,res,rows.length-1,(u,v,i,j)=>{
   let [y,w,d,z=0,x=0,tw=w*.954]=rows[j],a=(u-.5+back)*pi;
   let pt=[x+w*sin(a),y,z+d*cos(a)],tx=x+tw*sin(a);
   // Keep the UV seams inside the illustrated plates, including the
   // gaps where the back view is partially covered by the hair.
   if(name==='Shoulder mantle')tx=Math.sign(x)*Math.min(Math.abs(tx),y<645?179:y<705?198:209);
   if(name==='Vine vambrace'||name==='Upper arm'){
    const center=y<840?201+(y-740)*.45:y<1016?246+(y-840)*.4:319+(y-1016)*.28;
    tx=Math.sign(x)*center+tw*.71*sin(a);
    if(y>=925)tx=Math.sign(x)*(center-4)+tw*.62*sin(a)
   }
   if(name==='Moss train'&&j>=10)tx*=.84;
   if(name==='Moss train'&&!back&&j>=4)tx=Math.sign(tx)*Math.min(325,Math.max(147,Math.abs(tx)));
   // Keep the reverse seam within the edge of the tattered hem.
   if(name==='Moss train'&&back&&j===11)tx*=.94;
   if(edit)edit(pt,a,j,back);
   return [pt[0]-p.x,p.y-pt[1],pt[2]-p.z,((back||rear)?1200-tx:400+tx)/1599,(y-80)/1899]
  });
  if(name==='Moss train'&&!back){
   // Cut real vents between the side panels and the separate front sash.
   const idx=mesh.geometry.index.array,keep=[];
   for(let i=0;i<idx.length;i+=3){
    const v=idx[i],row=Math.floor(v/(res+1)),col=v%(res+1);
    if(row<3||Math.abs(col+.5-res/2)>Math.min(10,4+row))keep.push(idx[i],idx[i+1],idx[i+2])
   }
   mesh.geometry.setIndex(keep)
  }}
 }
 shell(face,'Cheekbones',[[347,5,6,-17],[354,39,45,-15],[370,61,64,-12],[393,75,78,-8],
  [417,79,86,-6],[448,76,89,-4],[469,71,87,-2],[486,68,87,0],[502,62,85,0],[509,60,81,2],
  [521,54,74,7],[533,45,66,13],[546,34,50,24],[557,20,32,36],[562,6,16,42]],28,(p,a)=>{
   const x=p[0],y=p[1];if(cos(a)>0)p[2]+=Math.exp(-((x/12)**2))*(18*Math.exp(-(((y-501)/11)**2))+7*Math.exp(-(((y-485)/21)**2)))-5*Math.exp(-(((Math.abs(x)-29)/18)**2)-((y-470)/11)**2)
  });
 shell(spine,'Leaf cuirass',[[510,43,42],[554,48,47],[578,54,52],[599,100,69],[627,150,87],
 [676,158,98],[705,142,101],[750,134,114,6],[796,117,93],[836,99,82],[888,92,74],[930,112,84],[978,141,100],[1003,148,101]],23,(p,a)=>{
  if(cos(a)>0)p[2]+=19*Math.exp(-(((Math.abs(p[0])-59)/46)**2)-((p[1]-751)/49)**2)
 });
 shell(hair,'Waterfall of hair',[[359,30,37,-31],[388,67,61,-38],[450,79,70,-52],
 [520,93,68,-71],[601,129,64,-92,0,106],[692,141,59,-113,0,113],[780,146,60,-130,0,119],
 [878,141,54,-136,0,118],[942,127,45,-137,0,105],[989,97,37,-149],[1050,54,25,-166],[1119,4,4,-192]],19,(p,a,j)=>{
  p[2]+=j*1.28*sin(9*a+j*.82);p[0]+=6*sin(j*1.38)
 },true);
 shell(skirt,'Moss train',[[928,108,87],[978,142,103],[1035,162,112],[1092,173,119],[1172,184,126],
 [1260,188,133,-6],[1362,200,145,-17],[1490,224,160,-25],[1630,249,183,-46],[1720,275,208,-70],
 [1794,307,240,-103,0,294],[1851,377,296,-141,0,335]],34,(p,a,j)=>{
  const fold=sin(13*a+.14*j)+.5*sin(22*a-.23*j),hem=Math.max(0,j-8)/3;
  p[2]+=j*.92*fold*cos(a);p[0]+=j*.92*fold*sin(a);
  p[1]+=hem*(22*fold-33*cos(a)-9);p[2]-=hem*61;
  if(cos(a)>0&&j>3)p[2]-=Math.min(50,7*(j-3))*Math.exp(-(((Math.abs(p[0])-89)/57)**2))
 });
 shell(part(r.sash,0,978),'Gilt central panel',[[955,42,8,96],[1020,65,13,102],[1120,51,14,113],[1270,30,12,129],
 [1410,22,10,136],[1590,17,8,146],[1740,13,6,154],[1872,1,1,170]],8);
 for(const {side:s,upper,elbow,wrist} of r.arms){
  const arm=part(upper,161*s,683),fore=part(elbow,258*s,884,5),hand=part(wrist,325*s,1055,10);
  function path(p,m,pts,radii,k=7){
   let line=pts.map(([x,y,z])=>[s*x-p.x,p.y-y,z-p.z]);
   if(m===pearl||m===ivory){
    const curve=new T.CatmullRomCurve3(line.map(v=>new T.Vector3(...v)));
    line=curve.getPoints(3*(pts.length-1)).map(v=>v.toArray());
    const r=radii;
    radii=line.map((_,i)=>r[Math.floor(i/3)]*(1-i%3/3)+r[Math.ceil(i/3)]*(i%3/3))
   }
   sweepTree(p.g,'Filigree',m,line,radii,k)
  }
  function bead(p,m,x,y,z,w,h=w,d=w){
   oval3(p.g,'Detail',m,x*s-p.x,p.y-y,z-p.z,w,h,d,8,5)
  }
  path(face,pale,[[57,497,1],[82,476,-7],[119,426,-32]],[19,21,.6]);
  path(face,paint(0x866862),[[68,487,18],[86,467,11],[111,437,-18]],[6,10,.3]);
  bead(face,paint(0xbcfeff,1),29,471,77,8,3.5,3);
  // The tines arc away from the temples, splitting above the crown.
  path(face,bark,[[52,405,-14],[94,366,-30],[133,352,-43],[187,359,-67],[233,345,-90],[268,304,-95],[270,255,-86]],[23,21,18,14,12,7,.6],10);
  path(face,bark,[[128,356,-43],[175,316,-63],[188,267,-69],[175,211,-66],[146,163,-55],[112,134,-44]],[15,19,15,12,7,.6],9);
  for(const pts of [[[187,267,-69],[210,239,-61],[215,204,-46],[199,171,-33]],[[177,235,-63],[147,227,-53],[117,197,-34]],
   [[231,343,-89],[277,321,-107],[297,290,-115]],[[197,357,-70],[239,374,-95],[278,357,-104]],
   [[96,370,-28],[78,327,-27],[86,289,-14]],[[77,387,-25],[128,409,-32],[181,388,-56]]])
   path(face,bark,pts,pts.map((_,i)=>9.8*(1-i/(pts.length-1))+.5));
  for(let [x,y,z] of [[195,352,-64],[162,204,-60],[150,340,-34],[87,374,-11],[218,351,-76],[178,296,-50]]){
   bead(face,moss,x,y,z,5,11,4);bead(face,moss,x+8,y+5,z+5,7,4,5)
  }
  for(let [x,y,z,X,Y,Z,drop] of [[107,393,-36,184,352,-60,41],[180,352,-61,254,321,-93,47],[224,355,-77,224,442,-77,0]]){
   const chain=Array.from({length:13},(_,i)=>{let v=i/12;return [x+(X-x)*v,y+(Y-y)*v+sin(v*pi)*drop,z+(Z-z)*v]});
   path(face,gold,chain,chain.map(()=>1.95),5)
  }
  bead(face,gold,224,449,-77,7,17,7);
  path(face,gold,[[224,450,-77],[224,483,-77]],[7,.4]);
  for(let i=0;i<3;i++){
   const x=i*9;
   path(face,i===1?pearl:ivory,[[20+x,389,65],[47+x,415,71],[59+x,468,66],[77+x,520,58],[104+x,558,79],
   [93+x,612,108],[77+x,657,125],[92+x,703,129],[99+x,766,123],[85+x,821,116],[108+x,895-i*33,119]],
   [6,10,10,12,11,10,9,8,7,4,.35]);
   path(hair,i===2?pearl:ivory,[[51+x,454,-80],[67+x,535,-100],[80+x,604,-137],[120+x,709,-144],
    [108+x,775,-159],[122+x,858,-172],[136+x,917,-182],[104+x,1006-i*17,-186]],[8,11,13,14,11,8,5,.3])
  }
  shell(spine,'Shoulder mantle',[[581,14,22,0,137*s],[620,63,83,0,160*s],[651,90,97,0,170*s,73],
    [674,72,91,0,175*s],[693,83,86,0,187*s,63],[719,57,73,0,196*s],[738,59,65,0,207*s,44],[777,32,46,0,212*s]],13);
  path(spine,bark,[[138,649,0],[183,608,-10],[244,596,-20],[279,564,-34],[295,525,-43]],[21,16,10,6,.35]);
  path(spine,bark,[[200,607,-12],[219,570,-18],[208,531,-21],[227,503,-20]],[12,8,5,.4]);
  path(spine,bark,[[238,598,-22],[289,609,-32],[327,581,-40]],[9,6,.3]);
  path(spine,bark,[[268,570,-30],[307,562,-52],[320,540,-62]],[7,4,.3]);
  shell(arm,'Upper arm',[[675,47,49,0,s*162],[743,50,50,0,s*196,37],[789,39,44,2,s*221,36],[840,34,36,4,s*247,30],[889,30,32,5,s*258,24],[909,20,21,5,s*265]],10);
  shell(fore,'Vine vambrace',[[858,22,23,5,s*252,16],[886,35,35,5,s*258,25],[925,44,44,6,s*277,37],[968,43,43,7,s*299,36],[1016,33,32,9,s*312,28],[1043,38,39,10,s*324,27],[1065,26,23,10,s*327,18]],11);
  path(fore,bronze,[[288,960,5],[310,909,7],[305,847,8]],[15,13,1]);
  path(fore,gold,[[302,1031,29],[324,1045,42],[351,1045,20]],[4,4,3]);
  bead(hand,pale,336,1091,14,30,55,19);
  for(let j=0;j<4;j++)path(hand,pale,[[318+j*12,1114,15],[322+j*14,1152,26],[318+j*14,1188+10*sin(j),43]],[8,7,2]);
  path(hand,pale,[[318,1083,16],[305,1118,26],[309,1149,46]],[11,10,4]);
  const leg=r.legs.find(l=>l.side===s),feet=part(leg.foot,s*81,1848,79);
  // Separate leaf tassets ride the thighs instead of floating with the hem.
  form(leg.thigh,'Leaf tasset',ink('tkashmafa',233,925,325,1130,.14),[[32,79,98],[0,83,100],[-96,85,97],[-188,75,84],[-224,71,79]],16,(p,a,j)=>{if(j===4)p[1]-=33*cos(3*a)});
  const legMat=ink('tkashmafa',s<0?289:462,1225,s<0?331:503,1705,.035);
  form(leg.thigh,'Thigh',legMat,[[55,68,78],[0,72,80],[-230,59,61],[-398,42,45],[-454,33,33]],14);
  form(leg.shin,'Calf',legMat,[[28,36,40],[-24,43,46],[-122,45,51,-8],[-277,28,32],[-408,26,28]],14);
  path(feet,pale,[[81,1815,79],[81,1857,94],[84,1873,136]],[24,30,22]);
  bead(feet,pale,83,1865,113,36,31,79);
  for(let i=0;i<5;i++)bead(feet,pale,59+13*i,1880,181-i*4,8,10,25-i*2);
  path(skirt,jade,[[157,1086,42],[199,1232,71],[202,1335,86],[177,1436,96],[206,1519,64],[284,1622,19],[304,1745,11]],[6,5,5,4,4,3,1]);
  for(let [x,y,z] of [[208,1270,73],[191,1391,90],[174,1450,95],[245,1567,45],[306,1715,11]])bead(skirt,moss,x,y,z,7,16,4)
 }
 for(const [bone,g] of pieces)bone.add(bakeScenery(g))
}
let queenMesh;
function drawQueen(a){
 if(a.appearance<.27)return;
 if(!a.revel&&typeof mireQueen!=='undefined'&&mireQueen.ready)return mireQueen.draw(a);
 // Exactly one queen can be visible. Reuse the assembled meshes across retreats.
 if(!queenMesh){queenMesh=queenJoints();dressQueen(queenMesh)}
 a.rig=queenMesh;queenPose(a);drawTree(queenMesh.root,true,a.hurt)
}

let thornCore;
function drawThorns(a){

 if(!thornCore){
  thornCore=joint(null,'Mire flame');
  oval3(thornCore,'Seed',paint(0x9cff47,.82),0,0,0,.112,.112,.112)
 }
 function core(p,size){
  thornCore.position.set(p.x,p.y,-p.s);thornCore.scale.setScalar(size);
  thornCore.updateMatrixWorld(true);drawTree(thornCore,true)
 }
 if(a.charge>.05)core(a.hand,.87*a.charge);
 for(const bolt of a.bolts)core(bolt,1)
}
function queenGlow(a){
 if(a.appearance<1.95)queenSmoke(a);

 ctx.save();ctx.globalCompositeOperation='screen';
 const time=a.elapsed;
 function flame(p,k,trail=0){
  const q=locationOf(p,viewTkashmafa0);if(q.s<.35)return;
  const f=F/q.s,x=W*.5+q.x*f,y=cam.hz+(cam.y-p.y)*f,r=f*k;
  halo(x,y,.69*r,'#30ed42',.5);halo(x,y,.27*r,'#65ff26',.88);
  halo(x,y,.135*r,'#efff9a',1);
  if(trail)return;
  ctx.strokeStyle='#d3ff8e';ctx.lineWidth=Math.max(1,r*.012);
  for(let i=0;i<3;i++){
   ctx.beginPath();ctx.ellipse(x,y,.19*r,.065*r,time*4+i*pi/3,time*8+i,time*8+i+3.6);ctx.stroke()
  }
  for(let i=0;i<13;i++){
   const ang=i*2.4+time*3,ring=.17+.22*((time*1.75+i*.315)%1);
   halo(x+cos(ang)*r*ring,y+r*ring*sin(ang),.035*r,'#ceff52',.92)
  }
 }
 if(a.charge>.025)flame(a.hand,a.charge*(.96+.06*sin(24*time)));
 for(let p of a.bolts){
  for(let i=10;i>0;i--){
   const t=.013*i;if(t>p.age)continue;
   flame({x:p.x-p.vx*t+.067*sin(time*19+i),s:p.s-p.vs*t,y:p.y-p.vy*t+.068*cos(time*19+i)},.62-.052*i,1)
  }
  flame(p,1)
 }
 for(const p of a.effects){
  const t=p.age/.39,q=locationOf(p,viewTkashmafa1);if(q.s<.35)continue;
  const f=F/q.s,x=W*.5+q.x*f,y=cam.hz+(cam.y-p.y)*f;
  halo(x,y,f*(.4+t),'#70ff30',.79*(1-t));
  for(let i=0;i<23;i++){
   const r=f*Math.sqrt(t)*(.42+i%5*.125);
   halo(x+cos(i*2.4)*r,y+sin(i*2.4)*r+f*t*t*.45,f*.066,'#c6ff6d',1-t)
  }
 }
 ctx.restore()
}

// One cached billow made of five layers of smooth noise. Rotating and
// stretching copies keeps the edges moving as the central smoke parts.
let bogVapor;
function smokeBillow(){
 const n=112,c=canvas(n,n),img=c.createImageData(n,n),v=img.data;
 const field=Float32Array.from({length:4096},(_,i)=>.5+.5*sin(7235*sin(i*37.3+.22)));
 function sample(x,y){
  const ix=Math.floor(x),iy=Math.floor(y);
  const u=seaSmooth(x-ix),w=seaSmooth(y-iy),j=ix+64*iy;
  return (1-w)*((1-u)*field[j]+u*field[j+1])+w*((1-u)*field[j+64]+u*field[j+65])
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n,w=y/n,i=4*(x+y*n);
  let f=0;
  for(let j=0,k=3;j<5;j++,k*=2)f+=sample(u*k+2,w*k+5)*(.45*.56**j);
  const rim=1-2*Math.hypot(u-.5,w-.5);
  const light=clamp((f-.25)*1.75+.19-w*.34,0,1);
  v[i]=13+light*116;v[i+1]=31+light*173;v[i+2]=30+light*103;
  v[i+3]=255*seaSmooth(rim*1.55)*seaSmooth((f+.32*rim-.22)*2.55)
 }
 c.putImageData(img,0,0);return c.canvas
}
function queenSmoke(a){
 const t=a.appearance,q=locationOf(a,viewTkashmafa2);
 if(q.s<.6)return;
 const f=F/q.s,x=W*.5+q.x*f,y=cam.hz+(cam.y-queenGround(a))*f;
 if(x< -3*f||x>W+3*f)return;
 const sheet=bogVapor??=smokeBillow();
 const bloom=seaSmooth(t/.38),split=seaSmooth((t-.48)/1.08),fade=1-seaSmooth((t-.58)/1.35);
 ctx.save();
 ctx.globalCompositeOperation='source-over';
 for(let j=0;j<26;j++){
  const phase=j*2.4,k=(j%13)/12,side=j%2?1:-1;
  const curl=phase+t*(1.5+k),rise=seaSmooth((t-k*.17)/.56);
  const dx=side*(.18+split*(.67+.7*k))+.34*cos(curl);
  const dy=.13+rise*(k*2.34+.2*sin(curl))+.54*split;
  const r=f*(.5+.63*rise+.31*sin(phase)+.52*split);
  ctx.save();ctx.globalAlpha=fade*bloom*(.9-.36*split);
  ctx.translate(x+f*dx,y-f*dy);ctx.rotate(phase+side*t*.64);
  ctx.drawImage(sheet,-r,-r*.87,r*2,r*1.74);ctx.restore()
 }
 ctx.globalCompositeOperation='screen';
 halo(x,y-f*bloom*1.37,f*1.64,'#92ffc3',.58*bloom*(1-split));
 for(let j=0;j<31;j++){
  const a=j*2.4+t*3,h=(j*.618%1)*2.9*bloom+t*.54;
  halo(x+f*(.34+.29*h)*cos(a),y-f*h,f*(.023+.025*sin(j)**2),'#c7ff85',fade*bloom)
 }
 ctx.restore()
}
