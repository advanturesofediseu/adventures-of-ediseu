// Free-ranging animals. No quest ids, collision walls or persistent save keys.
// Coordinates are in metres. Like the horse, local +Z is forward and north is -Z.
const fieldWildlife=(()=>{
 const {sin,cos,abs,hypot,min,max,PI:pi,atan2,exp,floor}=Math,tau=pi*2;
 const sat=t=>min(1,max(0,t)),smooth=t=>(t=sat(t),t*t*(3-2*t));
 const palettes=new Map(),models=new Map();
 // One atlas per family. All parts on a pivot can be batched without losing
 // the painted fur, horn rings, wing markings or the black bars on the train.
 function coat(id){
  if(palettes.has(id))return palettes.get(id);
  const bird=id==='pheasant',goat=id==='tur',w=512,h=bird?512:256;
  const key='field-'+id,data=new Uint32Array(w*h);
  const colors=bird?
   [0x1c2838,0x9b4b31,0xeaa34f,0xffefce,0x82624a,0x482828,0x493627,0xd7c9a4,
    0x100f19,0xffac35,0xfff9df,0xb32025,0xe32c35,0x102849,0x116266,0x71503c]:
   goat?[0x48271c,0x75432d,0x975d39,0xe3c69b,0x4c2a21,0x341f1c,0x251d1c,0x8d6c50,
    0x181517,0xbb8542,0xffefd0,0x6d4436,0x43281e,0x634534,0xad8861,0x35211d]:
   [0x4b3024,0x94603e,0xb77a4b,0xf7e6cb,0x77472c,0x503429,0x2d2421,0xc49b6a,
    0x191419,0xbd7d33,0xfff5dd,0x7c3935,0x5f4535,0x493222,0xd8bb8c,0x734e36];
  let seed=3718;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const byte=n=>min(255,max(0,n))|0;
  function put(x,y,a,b,k,g){
   const f=1-k;
   data[y*w+x]=0xff000000|byte((a>>16)*f+(b>>16)*k+g)|
    byte((a>>8&255)*f+(b>>8&255)*k+g)<<8|byte((a&255)*f+(b&255)*k+g)<<16
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const grain=(random()-.5)*15;
   if(goat&&x>=256&&y>=192){
    const u=(x-260)/247,v=(y-196)/55;
    const ring=cos(tau*(15*u+.17*sin(v*tau)));
    put(x,y,0x412c27,0xc49e71,.4+.33*u+.17*ring-.18*max(0,-ring)**3,grain+4*sin(y*3.4+x*.16))
   }else if(x>=256&&y<256){
    const i=((y>>6)<<2)+((x-256)>>6);
    const color=colors[i];
    put(x,y,color,color,0,grain+3*sin(x*.63+y*.25));
   }else if(!bird){
    const line=y+5*sin(.1*x)+3*cos(x*.22)+grain*.56+5*sin(.034*x);
    const hair=grain+5*sin(.47*x+1.05*y)+3*sin(.91*x+1.63*y);
    const i=line<86?0:line<173?1:2;
    put(x,y,colors[i],colors[i+1],smooth((line-[2,95,181][i])/[95,95,49][i]),hair)
   }else if(x>=256){
    if(y<384){
     const u=x-256,v=y-320;
     const cross=(u+abs(v)*.26+2*cos(u*.19))%24;
     const bar=cross<3.4&&abs(v)>2;
     put(x,y,bar?0x2e1e20:abs(v)<2?0x583324:0xb2723a,0xf1c67a,bar?0:.56*(1-abs(v)/64),grain+5*sin(.93*u+abs(v)))
    }else{
     const n=y-384,col=n<42?0x122749:n<81?0x144e68:0x17423e;
     put(x,y,col,0x19918c,.38*(.5+.5*cos(x*.153+n*.077)),grain+5*cos(.27*x)*sin(.64*n))
    }
   }else{
    // Offset rows of scalloped mantle feathers with dark pen tips.
    const wing=y>=256,v=y%256,row=floor(v/22),u=(x+(row%2)*13)%26-13;
    const q=(v+u*u*.053)%22;
    const a=wing?0x673734:0x833127,b=wing?0xc07c49:0xee9848;
    const edge=q<3.1||q<7&&abs(u)<(7-q)*1.34;
    const tip=wing&&q>3.1&&q<4.6&&abs(u)>5;
    put(x,y,edge?0x231d2a:tip?0xf3cc97:a,b,edge||tip?0:.32+.31*sin(v*.016)+.17*q/22,grain+5*sin(abs(u)*1.7-q*.81))
   }
  }
  if(!bird)for(let n=0;n<6600;n++){
   const x=floor(random()*242),y=floor(random()*243),contrast=(random()-.49)*45;
   for(let i=0;i<11;i++){
    const index=(y+floor((10-i)*.48))*w+x+i,c=data[index],d=contrast*sin(i*pi/11);
    data[index]=0xff000000|byte((c&255)+d)|byte((c>>8&255)+d)<<8|byte((c>>16&255)+d)<<16
   }
  }
  atlasSize[key]=[w,h];textures[key]={w,h,data};
  const m={back:ink(key,3,4,252,251,bird?.12:0)};
  ['dark','main','light','cream','leg','sepia','foot','horn','black','iris','ivory','mouth','red','blue','green','tip'].forEach((k,i)=>{
   const x=256+i%4*64,y=(i>>2)*64;
   m[k]=ink(key,x+6,y+6,x+57,y+57)
  });
  if(goat)m.horn=ink(key,260,196,507,251);
  if(bird)Object.assign(m,{wing:ink(key,4,260,251,507),train:ink(key,260,260,507,380),neck:ink(key,260,388,507,507)});
  palettes.set(id,m);return m
 }
 // A curved, tapering keratin sheath. The ridges are both modelled and
 // shaded so the silhouette still reads when the ring count drops at range.
 function horn(head,m,side,swept,far){
  const n=far?16:60,k=far?6:11,bands=far?8:15;
  function center(t){
   const a=t*(swept?2.32:3.47);
   return swept?[.061+.206*t,.089+.426*sin(a)+.074*t,.012-.39*(1-cos(a))]:
    [.066+.475*sin(1.93*t)-.107*t**4,.091+.238*sin(a)+.035*t,.014-.374*t-.116*sin(pi*t)]
  }
  grid(head,'Ringed horn',m.horn,k,n,(u,t,i,j)=>{
   const p=center(t),a=new T.Vector3(...center(t+.001)).sub(new T.Vector3(...center(t-.001))).normalize();
   const b=new T.Vector3(0,0,1).cross(a).normalize(),c=a.clone().cross(b);
   const theta=tau*u,r=(swept?.06:.076)*(1-.76*t)*(1-.86*smooth((t-.915)/.085))*(1+.078*cos(tau*bands*t));
   const v=b.multiplyScalar(r*cos(theta)).addScaledVector(c,r*.86*sin(theta));
   return [side*(p[0]+v.x),p[1]+v.y,p[2]+v.z,t,u]
  },side>0,true)
 }
 function ungulate(kind,far){
  const tur=kind==='curl'||kind==='sweep',stag=kind==='stag';
  const m=coat(tur?'tur':'deer'),root=joint(null,tur?'Caucasian tur':stag?'Woodland stag':'Hind');
  const spine=joint(root,'Spine'),withers=joint(spine,'Withers',0,.087,.39);
  const head=joint(withers,'Skull',0,tur?.48:.604,0),tail=joint(spine,'Tail',0,.137,-.563);
  const r={root,spine,withers,head,tail,ears:[],legs:[],deer:true,tur,unantlered:!stag};
  riverAnimals.barrel(spine,'Saddle',m.back,[
   [-.639,.03,.038,.071],[-.594,.035,.146,.188],[-.46,.022,.226,.264],[-.31,.012,.216,.25],
   [-.128,.014,.202,.228],[.077,-.003,.222,.266],[.26,-.004,.237,.311],
   [.392,.016,.218,.295],[.525,.007,.158,.241],[.596,.038,.029,.088]
  ].map(([z,y,x,h])=>[z,y,x*(tur?1.13:1),h*(tur?1.11:1)]),20);
  const neck=tur?.48:.604;
  form(withers,'Nape',m.main,[
   [neck+.021,.085,.091],[neck*.85,.111,.138],[neck*.58,tur?.164:.129,.157],
   [neck*.31,tur?.199:.153,.193],[.018,.207,.224],[-.14,.162,.175]
  ],16);
  form(withers,'Bib',tur?m.leg:m.cream,[
   [neck*.94,.05,.029,.089],[neck*.8,.094,.045,.116],[neck*.55,.086,.045,.137],
   [neck*.31,.06,.036,.178],[.023,.022,.011,.211]
  ],12);
  oval3(spine,'Rump patch',m.cream,0,.007,-.564,.159,.184,.085,14,8);
  form(tail,'Flag',tur?m.sepia:m.cream,[[.052,.028,.028,0],[0,.067,.052,-.062],[-.11,.046,.032,-.101],[-.179,.001,.002,-.112]],10);
  if(!tur)form(tail,'Tail stripe',m.leg,[[.04,.023,.015,-.066],[-.024,.056,.023,-.099],[-.132,.002,.003,-.127]],8);
  for(const side of [-1,1]){
   riverAnimals.limb(r,m,side,true);riverAnimals.limb(r,m,side,false)
  }
  riverAnimals.face(r,m);
  if(tur){
   oval3(withers,'Mane',m.main,0,.237,-.045,.188,.283,.178,15,8);
   head.scale.set(1.07,1.08,.96);
   for(const side of [-1,1])horn(head,m,side,kind==='sweep',far);
   form(r.mandible,'Beard',m.sepia,[[-.036,.053,.047,.119],[-.085,.051,.043,.122],[-.146,.031,.036,.109],[-.23,.002,.002,.068]],10);
   tail.scale.setScalar(.79);
   for(const ear of r.ears)ear.scale.setScalar(.76)
  }
  // The eyes are rigid on the skull. Bake them in head space.
  for(const child of [...head.children])if(child.name==='Eye'||child.name==='Antler'){
   child.updateMatrix();
   for(const o of [...child.children]){o.applyMatrix4(child.matrix);head.add(o)}
   head.remove(child)
  }
  riverAnimals.finish(root,m.back,far);
  return r
 }
 // Tail and primary vanes have a raised shaft, camber, pointed tips and
 // their own orientation. A folded wing lies along the flank at rest.
 function feather(g,m,base,tip,width,far){
  const [x,y,z]=base,dx=tip[0]-x,dy=tip[1]-y,dz=tip[2]-z,len=hypot(dx,dz);
  grid(g,'Vane',m,far?2:4,far?4:8,(u,t)=>{
   const v=2*u-1,k=width*(.42+.58*sin(pi*t))*(1-.975*smooth((t-.78)/.22));
   return [x+t*dx+v*k*dz/len,y+t*dy+.008*sin(pi*t)-abs(v)*k*.18,z+t*dz-v*k*dx/len,t,u]
  },true)
 }
 function pheasant(ring,far){
  const m=coat('pheasant'),root=joint(null,ring?'Ring-necked pheasant':'Colchian pheasant');
  const body=joint(root,'Keel'),neck=joint(body,'Neck',0,.037,.116),head=joint(neck,'Head',0,.157,0);
  const tail=joint(body,'Train',0,.034,-.159);
  const r={root,body,neck,head,tail,wings:[],legs:[]};
  riverAnimals.barrel(body,'Breast',m.back,[
   [-.237,.027,.015,.02],[-.162,.011,.072,.064],[-.081,.007,.099,.093],[.034,0,.112,.116],
   [.112,.013,.099,.112],[.162,.033,.07,.076],[.186,.045,.016,.023]
  ],18);
  form(neck,'Hackles',m.neck,[[.177,.033,.039],[.139,.044,.049],[.1,.046,.052],[.067,.052,.061],[.017,.077,.077],[-.053,.083,.086]],14);
  if(ring)form(neck,'Ivory collar',m.cream,[[.103,.048,.054],[.083,.052,.061]],16);
  oval3(head,'Crown',m.neck,0,.018,.012,.055,.058,.066,16,10);
  riverAnimals.barrel(head,'Bill',m.horn,[[.058,.014,.026,.016],[.079,.012,.021,.014],[.104,.006,.011,.008],[.115,-.004,.001,.002]],10);
  riverAnimals.barrel(head,'Lower bill',m.leg,[[.057,.002,.019,.011],[.091,-.001,.014,.006],[.107,-.004,.002,.001]],8);
  for(const s of [-1,1]){
   oval3(head,'Scarlet mask',m.red,s*.043,.022,.026,.015,.036,.048,13,8);
   oval3(head,'Wattle',m.mouth,s*.045,-.006,.024,.012,.03,.023,11,7);
   oval3(head,'Lid',m.black,s*.056,.031,.038,.006,.013,.014,10,6);
   oval3(head,'Iris',m.iris,s*.061,.031,.038,.003,.0095,.01,10,6);
   oval3(head,'Pupil',m.black,s*.064,.031,.039,.002,.0058,.006,8,6);
   if(!far)oval3(head,'Spark',m.ivory,s*.066,.034,.041,.0015,.002,.002,6,4);
   rod(head,'Ear tuft',m.blue,[s*.032,.054,.008],[s*.054,.067,-.091],.013,.002,8);
   rod(head,'Crest',m.green,[s*.036,.059,.021],[s*.045,.077,-.054],.007,.001,7);
   const wing=joint(body,'Wing',s*.086,.051,.038);
   r.wings.push({wing,s});
   // Local span is along X. Two independent rotations sweep and flap it.
   riverAnimals.barrel(wing,'Coverts',m.wing,[[-.171,.003,.016,.004],[-.121,0,.086,.024],[-.055,.002,.109,.039],[.013,0,.083,.036],[.052,.002,.023,.008]],14);
   // Layered scapulars sit on the flanks while the primaries are tucked.
   const cover=oval3(body,'Scapulars',m.wing,s*.081,.028,-.05,.037,.066,.151,14,8,(p,a,j)=>{
    p[3]=.5+.46*cos(a);p[4]=j/8
   });
   cover.rotation.x=-.19;
   for(let i=0;i<=(far?4:8);i++){
    const f=i/(far?4:8);
    feather(wing,i<2?m.leg:m.wing,[s*.036,0,.014-.118*f],[s*(.347-.166*f*f),-.024-.022*f,.016-.263*f],far?.055:.032,far)
   }
   const thigh=joint(body,'Thigh',s*.047,-.047,.004),ankle=joint(thigh,'Hock',0,-.086,-.031);
   const foot=joint(ankle,'Toes',0,-.083,.025);
   form(thigh,'Breeches',m.main,[[.041,.048,.06],[-.025,.038,.048],[-.073,.019,.019,-.022],[-.09,.01,.011,-.032]],10);
   rod(ankle,'Shank',m.leg,[0,.01,-.004],[0,-.082,.025],.009,.005,7);
   rod(ankle,'Spur',m.horn,[0,-.04,.012],[s*.003,-.036,-.007],.004,.001,6);
   for(const i of [-1,0,1])rod(foot,'Toe',m.foot,[0,0,-.006],[i*.023,-.003,i?.041:.056],.005,.0018,6);
   rod(foot,'Heel',m.leg,[0,0,0],[0,-.002,-.026],.004,.002,5);
   r.legs.push({thigh,ankle,foot,s})
  }
  for(let i=-3;i<=3;i++){
   const f=abs(i)/3;
   feather(tail,m.train,[.006*i,0,0],[i*.023,-.046-.014*f,-.616+.29*f],.022,far)
  }
  riverAnimals.finish(root,m.back,far);
  return r
 }
 // Drive stance from distance covered. Alternating diagonals gather into a
 // bounding gait when startled. Solve each knee from the target hoof position.
 function grazerPose(a,r){
  const {tur,spine,head,tail,withers}=r,t=a.clock,p=a.step;
  const walk=sat(a.speed/1.05),run=smooth((a.speed-1.8)/2.8),eat=a.feed*(1-walk);
  const height=(tur?.724:.875)-eat*(tur?.094:.132)+.006*sin(2.9*t)+
   walk*(.018*abs(sin(p))+.06*run*max(0,cos(p)));
  spine.position.y=height;
  const pitch=.032*eat+walk*(.032*sin(p*2)+.114*run*sin(p));
  spine.rotation.set(pitch,0,.018*walk*sin(p));
  const nod=.029*sin(t*3.4)*eat,tilt=(tur?.78:.65)+.17*walk+eat*(tur?1.49:1.77)-.24*a.watch+nod;
  withers.rotation.set(tilt,.067*sin(t*.93),0);
  head.rotation.set((tur?.32:.23)-tilt+eat*.93+nod+.067*walk*sin(p),a.look+.08*sin(t*1.64),.024*cos(t*1.4));
  r.mandible.rotation.x=.016+eat*.058*(1+sin(t*8));
  tail.rotation.set(.18+(tur?.74:2.12)*run,.12*sin(t*2)+.32*max(0,sin(t*1.37))**12,0);
  for(let i=0;i<2;i++){
   const e=r.ears[i],s=i?1:-1;
   e.rotation.set(-.13-.48*walk+.16*cos(t*5+i)**16,s*(.24+.19*sin(t*1.27+i)), -s*(1.04-.26*a.watch+.11*sin(t*2+i)))
  }
  for(const {hip,knee,foot,rear,s,upper,lower} of r.legs){
   const phase=p+(s<0?pi-run*(pi-.49):0)+(rear?pi-.36:0);
   const up=max(0,-sin(phase))*walk;
   const dz=(rear?-.077:.014)+(.179+.139*run)*cos(phase)*walk+(rear?0:s*.28*eat);
   const out=s*(.016+(rear?.025:.13)*eat);
   const dy=height-.065-(.107+.106*run)*up-pitch*hip.position.z;
   const vertical=hypot(dy,out);
   const bend=Math.acos(clamp((vertical*vertical+dz*dz-upper*upper-lower*lower)/(2*upper*lower),-1,1));
   const flex=rear?bend:-bend,angle=atan2(-dz,vertical)-atan2(lower*sin(flex),upper+lower*cos(flex));
   hip.rotation.set(angle-pitch,0,atan2(out,dy),'ZXY');
   knee.rotation.x=flex;foot.rotation.x=-angle-flex+.51*up
  }
 }
 function birdPose(a,r){
  const t=a.clock,p=a.step,air=a.open,walk=sat(a.speed/.83)*(1-air);
  const peck=a.feed*(.5-.5*cos(6.35*t))**2*(1-walk)*(1-air);
  r.body.position.y=.219+.009*walk*abs(sin(p))-.026*peck+.002*sin(t*5.1);
  r.body.rotation.x=.17*peck+.044*walk*sin(p*2)-.11*air;
  const tilt=.34+.27*walk+1.89*peck+1.01*air-.17*a.watch;
  r.neck.rotation.set(tilt,.042*sin(t*1.8),0);
  r.head.rotation.set(.07-tilt+1.03*peck+.041*walk*cos(2*p),a.look+.18*sin(t*1.4),.069*cos(t*2.1));
  r.tail.rotation.set(-.055+.051*sin(t*2.58)+.086*walk*cos(p)-.135*air,.058*sin(t*2.7),0);
  for(const {wing,s} of r.wings){
   wing.rotation.set(-.06*(1-air),s*1.24*(1-air),s*(-.23*(1-air)+air*(.19+.99*sin(a.flap))),'XYZ')
  }
  for(const {thigh,ankle,foot,s} of r.legs){
   const phase=p+(s<0?pi:0),up=max(0,-sin(phase))*walk;
   thigh.rotation.x=.49*walk*cos(phase)+.51*air-.29*up-.46*peck;
   ankle.rotation.x=.67*up+.64*air+.91*peck;
   foot.rotation.x=-thigh.rotation.x-ankle.rotation.x+.46*up+1.34*air-.17*peck
  }
 }
 // Distinct groups at the edge of the road, outside settlements and crossings.
 // First three glades double as temporary visits. Local offsets face north.
 const sites=[
  ['tur',-142,849,['curl','sweep','curl']],
  ['pheasants',-207,114,['copper','ring']],
  ['deer',-12,241,['stag','hind','hind']],
  ['tur',-146,829,['sweep','curl']],
  ['tur',-78,902,['curl','sweep','curl']],
  ['tur',-48,754,['sweep','curl']],
  ['tur',-40.3,858,['curl','sweep']],
  ['tur',2192,495,['sweep','curl']],
  ['deer',-178,99,['hind','stag']],
  ['deer',9,138,['stag','hind','hind']],
  ['deer',-14,452,['stag','hind']],
  ['deer',-97,561,['hind','stag','hind']],
  ['deer',5,625,['stag','hind']],
  ['deer',529,487,['stag','hind']],
  ['deer',1585,425,['stag','hind','hind']],
  ['deer',2432,522,['hind','stag']],
  ['deer',2502,824,['stag','hind','hind']],
  ['pheasants',-116,165,['ring','copper']],
  ['pheasants',-2,92,['copper','ring']],
  ['pheasants',-5,270,['ring','copper']],
  ['pheasants',-8,370,['copper','copper']],
  ['pheasants',-5,563,['ring','copper']],
  ['pheasants',547,475,['copper','ring']],
  ['pheasants',1257,486,['copper','ring']],
  ['pheasants',1669,366,['ring','copper']],
  ['pheasants',2063,807,['copper','ring']],
  ['pheasants',2467,290,['ring','copper']],
  ['pheasants',2436,506,['copper','ring']]
 ];
 const groups=[],framePoint={};
 const visits={
  tur:{x:-142,s:844.5,heading:0,title:['Caucasian tur','კავკასიური ჯიხვი']},
  pheasants:{x:-207,s:112,heading:0,title:['Pheasants','ხოხბები']},
  deer:{x:-12,s:236.4,heading:0,title:['Red deer','კეთილშობილი ირემი']}
 };
 function overlooksTur(x,s,h){
  const eye=visits.tur;
  const ahead=clamp(s-eye.s,-.25,5.7),halfWidth=.45+.3*ahead;
  return hypot(max(0,abs(x-eye.x)-halfWidth),s-eye.s-ahead)<.29*h
 }
 function habitat(a,x,s){
  if(!pointOpen(x,s,a.bird?.27:.63)||inRoyalHall(x,s)||inAudience(x,s))return false;
  if(x<304&&(abs(x-riverX(s))<12||hypot((x+135)*.78,s-881)<14.2))return false;
  if(typeof wildlands!=='undefined'&&wildlands.wet(x,s))return false;
  if(typeof highroad!=='undefined'&&x>1200&&highroad.inside(x,s,1))return false;
  return true
 }
 function footing(a,x,s){
  if(!habitat(a,x,s))return false;
  const k=a.bird?.23:.53,y=floorLevel(x,s),drop=k*(a.tur?.68:.42);
  return abs(floorLevel(x+k,s)-y)<drop&&abs(floorLevel(x-k,s)-y)<drop&&
   abs(floorLevel(x,s+k)-y)<drop&&abs(floorLevel(x,s-k)-y)<drop
 }
 function spawn(g,kind,i){
  const bird=g.family==='pheasants',tur=g.family==='tur',phase=(g.id*2.8+i*2.31)%tau;
  const a={kind,bird,tur,group:g,phase,clock:phase,step:phase,angle:i%2?2.06:4.06,
   scale:(kind==='hind'?.883:bird?1.15:tur?1.02:1.08)*(1-.055*i+.024*sin(phase)),
   state:'feed',wait:3+i+cos(phase),speed:0,feed:i===1?.83:0,watch:0,look:0,
   open:0,flap:0,lift:0,path:[],cool:0,turn:phase};
  const spacing=bird?.94:2.9,baseX=g.x+[-.49,.55,1.17][i]*spacing,baseS=g.s+[0,.14,1.23][i]*spacing;
  for(let j=0;j<124;j++){
   const r=.62*Math.sqrt(j),x=baseX+r*cos(j*2.4),s=baseS+r*sin(j*2.4);
   if(!footing(a,x,s)||g.members.some(b=>hypot(b.x-x,b.s-s)<spacing*.83))continue;
   a.x=x;a.s=s;a.home={x,s};g.members.push(a);break
  }
 }
 function reset(){
  groups.length=0;
  for(const [family,x,s,kinds] of sites){
   const g={family,x,s,id:groups.length,members:[],sound:0};
   groups.push(g);
   kinds.forEach((kind,i)=>spawn(g,kind,i))
  }
 }
 // Sweep every candidate path for walls, trunks, water and abrupt changes
 // in grade. A running animal can take the longest safe part of a route.
 function route(a,theta,length,flee){
  const dx=-sin(theta),ds=cos(theta),n=Math.ceil(length/.48),inc=length/n;
  const reach=a.bird?(flee?.46:.24):.62,limit=a.bird?16:22;
  let x=a.x,s=a.s,h=floorLevel(x,s),last=null;
  const obs=obstaclesNear(x,s,length+1);
  for(let i=1;i<=n;i++){
   const d=inc*i,nx=a.x+d*dx,ns=a.s+d*ds;
   if(hypot(nx-a.home.x,ns-a.home.s)>limit||!clearPoint(nx,ns,reach,obs)||!habitat(a,nx,ns))break;
   const y=floorLevel(nx,ns);
   if(abs(y-h)>inc*(a.tur?.635:.395))break;
   if(!a.bird&&max(abs(floorLevel(nx+.41*ds,ns-.41*dx)-y),abs(floorLevel(nx-.41*ds,ns+.41*dx)-y))>(a.tur?.28:.2))break;
   if(a.group.members.some(b=>b!==a&&hypot(nx-b.x,ns-b.s)<(a.bird?.55:1.04)))break;
   x=nx;s=ns;h=y;
   if(d>(flee?1.7:.46)&&(!flee||i%3===0||i===n)&&footing(a,x,s))last={x,s,d}
  }
  return last
 }
 function travel(a,q,state){
  // If a returning herd is startled again, keep the unfinished leg of
  // its route. Every segment home must retrace already cleared ground.
  if(a.state==='return'&&a.target)a.path.push(a.target);
  a.from={x:a.x,s:a.s};
  if(state==='fly'){
   a.launch=floorLevel(a.x,a.s);a.landing=floorLevel(q.x,q.s)
  }
  a.target=q;a.state=state;a.speed=0;a.walked=0;
  a.length=hypot(q.x-a.x,q.s-a.s);a.yaw=atan2(a.x-q.x,q.s-a.s);
  if(state!=='return')a.path.push(a.from)
 }
 function escape(a,p){
  const theta=atan2(p.x-a.x,a.s-p.s),spread=sin(a.phase+.5)*.34;
  let best=null,score=0;
  for(const turn of [0,.53,-.53,1.06,-1.06,1.53,-1.53]){
   const rad=theta+turn+spread,q=route(a,rad,a.bird?10.6:a.tur?8.7:12.7,true);
   if(!q)continue;
   const gain=distance(p,q)-distance(p,a);
   if(gain<=.65)continue;
   const value=gain+.22*q.d-.42*abs(turn);
   if(value>score){best=q;score=value}
   if(score>8.8)break
  }
  a.cool=1.32;
  if(!best)return;
  travel(a,best,a.bird&&best.d>=3?'fly':'flee');
  if(a.state==='fly'&&a.group.sound<=0){
   a.group.sound=.68;wildlifeSound(a,'wings',.32,23,1.28)
  }
 }
 function stop(a){
  a.speed=a.lift=a.open=0;a.state='feed';a.target=null;
  a.turn+=2.399;a.wait=a.path.length>1?.55:3.6+1.74*cos(a.turn)
 }
 function advance(a,dt){
  const air=a.state==='fly',panic=air||a.state==='flee';
  const error=steerYaw(a,a.yaw,(panic?10:3.4)*dt);
  if(abs(error)>.17&&a.walked===0)return;
  const pace=panic?(air?8.8:a.bird?3.1:a.tur?4.75:6.05):
   a.state==='return'&&a.length>3?(a.bird?1.03:1.49):(a.bird?.68:a.tur?.86:1.08);
  const speed=min(pace,a.speed+dt*(panic?26:3.3),Math.sqrt((a.length-a.walked)*(panic?54:5)));
  const d=min(a.length-a.walked,dt*speed),t=(a.walked+=d)/a.length;
  a.speed=d/dt;a.x=a.from.x+(a.target.x-a.from.x)*t;a.s=a.from.s+(a.target.s-a.from.s)*t;
  a.step+=d*tau/(a.scale*(a.bird?.356:panic?2.85:1.16));
  if(air){
   a.open=smooth(t/.095)*smooth((1-t)/.145);a.flap+=dt*tau*(6.8-2.1*t);
   a.lift=4*t*(1-t)*min(2.68,.27*a.length)
  }
  if(t>=1-1e-6)stop(a)
 }
 function tick(dt){
  if(!(dt>0)||!player||player.tavern)return;
  const p=player,noise=p.mounted?1.56:p.attack||p.speed>4.5?1.36:1;
  for(const g of groups){
   if(abs(g.x-p.x)>101||abs(g.s-p.s)>101)continue;
   g.sound-=dt;
   const threat=g.members.some(a=>distance(p,a)<(a.bird?3.3:a.tur?4.6:6.35)*noise);
   for(const a of g.members){
    const d=distance(a,p);
    if(d>78)continue;
    a.clock+=dt;a.cool-=dt;
    const t=a.clock,alert=d<(a.bird?6:11)*noise||threat;
    const safeView=watching(g);
    const spooked=!safeView&&!p.eagle&&threat&&d<15*noise;
    const running=a.state==='fly'||a.state==='flee';
    if(spooked&&!running&&a.cool<=0&&a.path.length<5)escape(a,p);
    if(a.target)advance(a,dt);
    else if(!safeView&&!spooked&&(a.wait-=dt)<=0){
     if(a.path.length){
      const q=a.path.at(-1);
      if(distance(q,p)>(a.bird?3.7:6.6)*noise){
       a.path.pop();
       if(distance(a,q)>.02)travel(a,q,'return');else stop(a)
      }else a.wait=1.2
     }else{
      a.turn+=2.399;
      const q=route(a,a.turn,(a.bird?1.33:2.73)+.57*sin(t),false);
      if(q&&distance(p,q)>(a.bird?3.4:6.5)*noise)travel(a,q,'walk');else a.wait=1.1
     }
    }
    const notice=alert&&!safeView&&!a.target;
    const yaw=notice?atan2(a.x-p.x,p.s-a.s)-a.angle:0;
    const angle=atan2(sin(yaw),cos(yaw));
    const feeding=!notice&&!a.target&&sin(.75*t+a.phase)>(safeView?.45:-.24);
    a.watch+=(+notice-a.watch)*(1-exp(-dt*6));
    a.look+=((notice?clamp(angle,-.78,.78):.15*sin(.72*t))*(1-sat(a.speed/2))-a.look)*(1-exp(-dt*5));
    a.feed+=(+feeding-a.feed)*(1-exp(-dt*(spooked?7:2.6)))
   }
  }
 }
 // Both renderers consume transforms immediately. Repose a shared rig for
 // each animal, using a smaller set of vertices outside the near field.
 function model(kind,far=false){
  const key=kind+(far?'-far':'');
  if(!models.has(key))models.set(key,kind==='copper'||kind==='ring'?pheasant(kind==='ring',far):ungulate(kind,far));
  return models.get(key)
 }
 function pose(a,far=false){
  const r=model(a.kind,far),root=r.root;
  if(a.bird)birdPose(a,r);else grazerPose(a,r);
  const c=cos(a.angle),b=sin(a.angle),l=a.scale*(a.bird?.113:.414),w=a.scale*(a.bird?.054:.153);
  const at=(z,x)=>floorLevel(a.x-b*z-c*x,a.s+c*z-b*x);
  const front=at(l,0),back=at(-l,0),left=at(0,w),right=at(0,-w);
  let h=(front+back+left+right)*.25;
  if(a.open){
   const t=a.walked/a.length;
   h+=(a.launch+(a.landing-a.launch)*t-h)*a.open
  }
  const tilt=atan2(back-front,l*2)*(1-a.open),roll=atan2(left-right,w*2)*(1-a.open);
  root.scale.setScalar(a.scale);
  root.position.set(a.x,h+a.lift,-a.s);
  root.rotation.set(tilt,pi+a.angle,roll,'YXZ');
  root.updateMatrixWorld();
  return root
 }
 function draw(){
  if(player.tavern)return;
  const width=W/(2*F);
  for(const g of groups){
   if(abs(g.x-viewX)>104||abs(g.s-viewS)>104)continue;
   for(const a of g.members){
    const d2=actorRange2(a),range=a.bird?(gpu?47:31):(gpu?73:47);
    if(d2>range*range)continue;
    const v=locationOf(a,framePoint);
    if(v.s<-.95||abs(v.x)>v.s*width+1.8)continue;
    const root=pose(a,d2>(a.bird?(gpu?13:8):(gpu?23:13))**2);
    if(!gpu&&v.s>.6&&d2<24*24){
     const old=cam.y;
     // A shadow can fall on a slope above the camera. Project the contact
     // in screen space even there, and depth-test against the visible ground.
     const horizon=cam.hz,relative=old-root.position.y+a.lift;
     cam.y=max(.71,relative);
     cam.hz=horizon+(relative-cam.y)*F/v.s;
     shadow(v.x,v.s,a.bird?.26:.56,a.bird?.34:.74);
     cam.y=old;cam.hz=horizon
    }
    drawTree(root,true)
   }
  }
 }
 function watching(g){
  return g.id<3&&typeof wildlifeVisit!=='undefined'&&wildlifeVisit===visits[g.family]&&player.wildlifeView===1
 }
 // Use the normal field camera as soon as the visitor takes a step.
 function view(p,dt){
  if(!p.wildlifeView)return 0;
  if(p.wildlifeView<1||p.speed>.05||p.mounted||p.attack||p.dodge||combat||p.eagle||distance(p,wildlifeVisit)>.2)
   p.wildlifeView=max(0,p.wildlifeView-dt*1.85);
  return smooth(p.wildlifeView)
 }
 return {groups,visits,reset,tick,draw,pose,view,footing,overlooksTur}
})();
