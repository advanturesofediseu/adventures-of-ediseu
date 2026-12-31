// Real-time scenes. The same articulated cast, renderer and depth buffer as free play.
const guardianFilm=(()=>{
 const stone3=ink('colchis',635,641,1244,1240,.05,0x98999d);
 const {box,arch,seal,link,lamp,render,sword}=guardianArt;
 let items={},actors={},shot;
 let winterSet=null,lastWarm=0;
 // Do one set at a time while the preceding scene plays. Abandoned
 // idle jobs check the active scene before touching its cache.
 function warmSets(a){
  if(a.i===-1&&typeof document.fonts?.load==='function')
   document.fonts.load('650 40px Kartuli',badriLetter[0]).catch(()=>{});
  if(typeof requestIdleCallback!=='function'||a.kind!=='myth')return;
  const job=++lastWarm;
  const jobs=a.i===-1?[()=>keep('chamber',()=>room(false,true)),()=>keep('wall',()=>room(false)),()=>keep('village',mountain),()=>keep('cliffBird',cliffGuardian)]:
   a.i===0?[()=>keep('village',()=>mountain('pine'))]:
   a.i===8?[()=>keep('cliffBird',cliffGuardian)]:
   a.i===9?[()=>keep('northCut',northCut)]:
   a.i===13?[()=>keep('face',cliffGaol),()=>keep('gaol',vault)]:
   a.i===14?[()=>keep('gaol',vault),()=>keep('shackle1',suspension),()=>keep('shackle-1',suspension)]:
   a.i===15?[()=>keep('outside',()=>mountain('gold'))]:
   a.i===36?[()=>keep('oldHouse',()=>room(false,false,true))]:
   a.i===41?[()=>keep('snowRoad',snowRoad),()=>keep('ledHorse',()=>ridingHorse())]:
   a.i===178?[()=>keep('longPass',()=>snowRoad(true))]:[];
  function batch(){
   if(!jobs.length||job!==lastWarm||shot!==a)return;
   jobs.shift()();
   if(jobs.length)requestIdleCallback(batch,{timeout:3800})
  }
  if(jobs.length)requestIdleCallback(batch,{timeout:3100})
 }
 const keep=(name,make)=>items[name]??=make();
 const smooth=x=>seaSmooth(clamp(x,0,1));
 const mix=(a,b,v)=>a+(b-a)*v;
 function clear(){
  actors={};items={};shot=null;alpineCache.clear();winterSet=null
 }
 function cue(a){
  shot=a;warmSets(a);
  const i=a.i;
  if(i===178)actors={};
  if([-1,0,1,4,10,14,15,36,38,41,165,167,169,170,176,177].includes(i)){
   // Carry the guardian over both cuts from the window to the cliff.
   const retain=i===10?['northCut']:i===14?['face','gaol']:[0,1,4].includes(i)?['cliffBird']:[];
   items=Object.fromEntries(retain.filter(k=>items[k]).map(k=>[k,items[k]]));
   actors={}
  }
  if([0,4,36,151,165].includes(i))noise(2,.11,390);
  if([44,158].includes(i)&&opts.sound)eagleCry();
  if([9,118,165].includes(i)){noise(.41,.35,730);bell(274)}
  if([35,38,109,136,146,169].includes(i))noise(.23,.18,690);
  if(i===35)effect('hp-stone0',.34,.94);
  if(i===45)effect('snort',.64)
 }
 function camera(x,s,y,d,a,hz=.43,dim=.18){
  const drift=shot?.total||0;
  a+=.0037*sin(drift*.91);
  y+=.004*sin(drift*1.39);
  U=cos(a);V=sin(a);viewX=x-d*V;viewS=s-d*U;
  darkness=dim;cam={x:0,s:0,y,hz:H*hz,fog:0x8d7765};dayLight=.37;skyClock=now;
  if(gpu)gpu.begin(a);
  else{
   depth.fill(0);setHaze();
   for(let row=0;row<H;row++){
    const b=clamp((cam.hz-row)/F*2.12,0,1);
    const m=1-Math.abs(b-.29)*2.4,lit=Math.max(0,m)**2;
    pixels.fill(0xff000000|(176-107*b+46*lit)|((191-49*b+18*lit)<<8)|((204-18*b+7*lit)<<16),row*W,(row+1)*W)
   }
  }
 }
 let stage=0,flash=0;
 const footprints=[{},{}];
 let planted=0;
 function contact(index){return planted>index?footprints[index]:null}
 const fires=[];
 function flush(){
  presentWorld(shot?.i);
  for(const f of fires)plume(1,...f);
  fires.length=0;
  if(shot?.i>=1&&shot.i<=3||shot?.i===-1&&shot.time>=25.5||shot?.i===35&&shot.u>.58){
   for(const [x,s,k,a] of dwellings.slice(0,5)){
    smoke(x+k*(1.32*cos(a)-.76*sin(a)),hill(x,s)-.21+(5.71+.32*(dwellings.findIndex(d=>d[0]===x)%3))*k,-s-k*(1.32*sin(a)+.76*cos(a)),2.7,.24)
   }
  }
 }
 function person(key,x,s,angle=pi,scale=1,name='ediseu',indoor=true){
  if(planted<2&&key!=='archer'&&key!=='stranger'&&!key.startsWith('villager:')){
   const p=footprints[planted++];p.x=x;p.s=s;p.y=indoor?(stage===3&&(shot.i<10||shot.i>=165)?1.093:0):floorLevel(x,s)
  }
  const a=actors[key]??=Object.assign(actor(name),{stageRole:key.split(':')[0],stow:.65,seat:0});
  delete a.mountBlend;delete a.stirrup;delete a.swordBlend;delete a.rideHeight;delete a.gettingOff;delete a.mountSide;
  const portrait=a.stageRole==='villager'?(key.endsWith('0')?4:7):{badri:1,usupi:2,child:8,grandmother:10,mother:10,shepherd:9,messenger:12}[a.stageRole];
  if(portrait!=null){
   Object.assign(a,{civilian:true,portrait,name:a.stageRole,highlander:a.stageRole!=='child',variant:portrait,tint:({badri:0x685143,child:0x436776,grandmother:0x862f2c,mother:0x445770,usupi:0x475342,shepherd:0x696041,messenger:0x694b36})[a.stageRole]})
  }
  Object.assign(a,{x,s,angle,scale,innGuest:indoor,stageY:0,mounted:false,packToy:false,reunion:0,embrace:false,drawing:false,shot:0,kneel:0,bound:false,sit:0,speed:0,fall:0,token:key==='hero',torch:false,toy:false});
  a.beat={nod:.045*cos(now*1.9),lean:.022,turn:.11*sin(now*1.3),reach:0,lift:0,bend:0,club:0,speech:0};
  a.captive=a.restrained=false;a.escape=null;
  a.pineJump=null;a.wake=null;a.worry=0;a.tend=0;a.warm=0;a.soothe=0;a.rainScene=false;a.storyHood=null;
  if(a.stageRole==='villager'){a.name=key;a.tint=a.portrait===4?0x44666a:0x9c774e;a.highlander=a.portrait===4}
  return a
 }
 function talk(a,on=true,k=1){
  const voice=shot?.mouth||0,u=shot?.u||0,t=shot?.time||0;
  const emphasis=sin(pi*u),pause=sin(pi*smooth((u-.47)*2.1)),breath=sin(now*1.81+a.s);
  const stress=sin(pi*smooth((u-.16)*3.1));
  if(on)Object.assign(a.beat,{
   speech:voice,lift:k*(.065+.245*emphasis+.15*stress+.087*voice),
   lean:k*(.016+.071*stress+.025*pause+.01*breath),
   nod:.028*breath+.075*stress-.046*pause+.041*voice,
   turn:emphasis*(.134*sin(t*1.53)-.046*pause)
  });
  else {
   const follow=sin(pi*smooth((u-.56)*2.86));
   a.beat.turn+=.061*follow-.039*stress;
   a.beat.nod+=.084*follow-.045*stress;
   a.beat.lean+=.021*emphasis
  }
 }
 function put(o,x,y,s){o.position.set(x,y,-s);render(o);return o}
 // The cliff guardian is smaller than the rideable eagle. Local +Z points
 // along the bill. The origin is the contact plane under the pads.
 function cliffGuardian(){
  const root=joint(null,'Keeper of the chains'),body=joint(root,'Breast',0,.57,0);
  const head=joint(body,'Golden mantle',0,.454,.487),wings=[],legs=[],eyes=[];
  const tail=joint(body,'Rectrices',0,-.025,-.445);
  const dark=paint(0x201819),horn=paint(0x181517,.12),ochre=paint(0xd39850),talon=paint(0x1c1916,.17);
  // A quill with two unequal vanes. The buff terminal band is broadest on
  // the small coverts and nearly absent on the outer flight feathers.
  function vane(name,edge,stripe){
   return swatch(name,128,256,(u,t,x,y)=>{
    const r=2*u-1,d=abs(r),grain=hash(x,y)-.5;
    const barb=135*t-48*d-8*d*d+3*sin(t*6+r);
    const lines=sin(barb*3.1)+.62*sin(4.81*barb)+.35*sin(barb*7.01);
    const shaft=1-smooth((d-.016+.013*t)*36);
    const ochre=edge*smooth((t-.579-.091*d+.038*lines)*11)*(1-.49*smooth((t-.97)*31));
    const streak=stripe*max(0,1-d*1.93)*smooth(t*4);
    const l=118+32*t+19*lines+grain*26-62*d*d+65*shaft+8*sin(r*9)+streak;
    return rgb(l+ochre,l+.81*ochre,l+.52*ochre)
   })
  }
  const quill=vane('Keeper quill',8,4),tip=vane('Keeper buff tips',157,21),mane=vane('Keeper lancets',23,88);
  const dye=(m,tint)=>({...m,tint});
  const plumage=swatch('Keeper down',384,256,(u,v,x,y)=>{
   const a=u*79+1.5*sin(v*4.6+u*19)+1.9*v*v;
   const g=noise2(a,4*v)*91+noise2(a*2.7,8*v)*67+hash(x,y)*33;
   return rgb(80+g,72+g,67+g)
  });
  const pelt=(g,n,c,rows)=>form(g,n,dye(plumage,c),rows,28,(p,a,j,u)=>{p[3]=u});
  pelt(body,'Keel',0x946741,[[.59,.08,.13,.4],[.49,.19,.29,.36],[.34,.29,.5,.185],[.19,.344,.704,.012],
   [.03,.351,.76,-.035],[-.154,.317,.64,-.028],[-.27,.252,.472,.027],[-.344,.127,.294,.041],[-.35,.01,.01,.04]]);
  pelt(head,'Crown',0xf1cc8b,[[.345,.022,.049,.139],[.332,.094,.139,.126],[.291,.154,.203,.128],
   [.232,.18,.246,.121],[.159,.184,.273,.096],[.077,.182,.273,.052],[-.028,.209,.276,-.008],
   [-.12,.23,.293,-.061],[-.24,.21,.26,-.11],[-.31,.14,.18,-.153]]);
  // Tapered nape and breast feathers follow the contour of the neck.
  function lance(g,m,p,q,w,a){
   grid(g,'Hackle',m,4,6,(u,t)=>{
    const r=2*u-1,b=w*r*(.013+.987*sin(pi*t**.62)**.69);
    const arch=.016*sin(pi*t)-.008*r*r;
    return [mix(p[0],q[0],t)+b*cos(a)+arch*sin(a),mix(p[1],q[1],t),
     mix(p[2],q[2],t)-b*sin(a)+arch*cos(a)]
   })
  }
  for(let j=0;j<3;j++)for(let k=0;k<28;k++){
   const a=(k+j*.43)*pi/14,c=cos(a),d=sin(a),h=hash(k,j);
   const y=[.105,-.012,-.132],z=[.068,-.008,-.07];
   const m=dye(mane,[0xffd598,0xe9b471,0xae7944,0x89572f][min(3,j+(h<.44?1:0))]);
   lance(head,m,[d*(.178+.024*j),y[j]+.03*h,z[j]+(.246+.017*j)*c],
    [d*(.24+.032*j)+.023*sin(k),y[j]-.227-.137*h+.057*min(c,0),z[j]-.137-.056*j+(.365+.045*j)*c],
    .049+.011*h,a)
  }
  for(let j=0;j<3;j++)for(let k=-7;k<=7;k++){
   const a=(k+.44*(j%2))*.177,c=cos(a),d=sin(a),h=hash(j,k);
   lance(body,dye(mane,h<.47?0xbd905a:0x966839),[.31*d,.33-.129*j,.129+.577*c],
    [.341*d,.059-.124*j-.083*h,.017+(.747-.059*j)*c],.066,a)
  }
  // Flattened brow, recessed iris, cere, cutting edge and a down-curved tip.
  form(head,'Lower bill',paint(0x594633),[[.108,.094,.128,.346],[.068,.079,.093,.367],[.064,.027,.052,.366]]);
  form(head,'Cere',ochre,[[.234,.014,.028,.323],[.208,.082,.078,.327],[.14,.103,.112,.324],[.105,.095,.102,.323]]);
  form(head,'Hook',horn,[[.216,.015,.018,.389],[.202,.074,.061,.399],[.163,.084,.087,.417],
   [.115,.078,.079,.451],[.101,.062,.054,.478],[.063,.038,.029,.501],[.016,.015,.019,.501],[-.01,.003,.002,.485]]);
  for(const s of [-1,1]){
   const socket=joint(head,'Eye socket',s*.163,.194,.214);
   socket.rotation.y=s*1.15;
   oval3(socket,'Orbit',dark,0,0,0,.062,.044,.017);
   const eye=joint(socket,'Amber eye');eyes.push(eye);
   oval3(eye,'Iris',paint(0x98602d,.09),0,-.002,.012,.035,.034,.013);
   oval3(eye,'Pupil',paint(0x0b0907),.001,0,.024,.026,.028,.008);
   oval3(eye,'Glint',paint(0xfff8e4),-.011,.011,.031,.006,.006,.004,6,4);
   rod(head,'Brow shadow',dark,[s*.165,.246,.136],[s*.125,.212,.314],.019,.014);
   rod(head,'Brow ridge',dye(plumage,0xffd78c),[s*.172,.264,.092],[s*.121,.226,.315],.035,.021);
   oval3(head,'Nostril',dark,s*.086,.168,.363,.013,.014,.025,8,5);
   rod(head,'Gape',dark,[s*.162,.096,.198],[s*.092,.105,.417],.009,.006);
   rod(head,'Lip',ochre,[s*.159,.087,.211],[s*.087,.094,.413],.009,.004);
   for(let j=0;j<10;j++){
    const f=j/9;
    lance(head,dye(mane,j%3?0xebc587:0xffe8b6),[s*(.139+.045*sin(f*pi)),.269-.18*f,.12+.139*f],
     [s*(.154+.065*f),.18-.289*f,-.126-.077*f],.02,s*1.41)
   }
   const leg=joint(root,'Feathered tarsus',s*.157,0,s*.041);
   legs.push(leg);
   pelt(leg,'Breeches',0xbf925d,[[.59,.109,.129,.058],[.369,.121,.152,-.025],
    [.237,.091,.091,-.017],[.108,.054,.063,.034],[.081,.043,.046,.042]]);
   for(let j=0;j<11;j++){
    const a=j*2*pi/11,d=sin(a),c=cos(a);
    lance(leg,dye(mane,0xc29663),[.105*d,.326,.125*c-.019],[.066*d,.093+hash(j,4)*.047,.03+.076*c],.029,a)
   }
   oval3(leg,'Pad',ochre,0,.064,.056,.068,.041,.081);
   for(const toe of [-1,0,1,2]){
    const back=toe===2,dir=back?-1:1,x=back?s*.018:toe*.116,z=back?-.101:toe?.212:.273;
    const end=[x,.034,z],joint1=[x*.49,.047,.037+.47*(z-.037)];
    rod(leg,'Toe',ochre,[0,.074,.044],joint1,.031,.026);
    rod(leg,'Toe',ochre,joint1,end,.029,.021);
    oval3(leg,'Knuckle',paint(0xd1ab74),...end,.024,.023,.027,8,5);
    for(let k=0;k<4;k++){
     const t=k*.25;
     rod(leg,'Scute',paint(0x805632),[x*(.5+t*.5),.05-.012*t,mix(joint1[2],z,t)],[x*(.5+t*.5),.05-.012*t,mix(joint1[2],z,t)+dir*.006],.025,.024,7)
    }
    const tip=[x*1.13,.046,z+.042*dir],curve=[x*1.19,.028,z+.07*dir];
    rod(leg,'Claw',talon,end,tip,.022,.016);rod(leg,'Hook',talon,tip,curve,.017,.011);
    rod(leg,'Point',talon,curve,[x*1.21,-.003,z+.078*dir],.011,.001)
   }
  }
  function flightFeather(g,m,a,b,w,s){
   const angle=Math.atan2(b[0]-a[0],a[2]-b[2]);
   grid(g,'Remex',m,4,8,(u,t)=>{
    const q=2*u-1,r=q*w*(.022+.978*sin(pi*t**1.34)**.42);
    return [mix(a[0],b[0],t)+r*cos(angle),mix(a[1],b[1],t)+.024*sin(pi*t)-.013*q*q+s*r*.067,
     mix(a[2],b[2],t)+r*sin(angle)]
   },true)
  }
  for(let i=-5;i<=5;i++)flightFeather(tail,dye(quill,i%2?0x584133:0x463126),
   [.028*i,0,.067],[.066*i,.002*i*i,-1.176+.004*i*i],.076,1);
  // Each remex is anchored at both ends of its travel. The shoulder
  // closes first, then the long primaries slide under the coverts.
  function panel(side,folded){
   const g=joint(null,'Wing plumage');
   for(let j=0;j<5;j++){
    const count=[11,10,12,13,11][j];
    for(let k=0;k<count;k++){
     const t=k/(count-1),h=hash(k,31+j),f=j===0;
     const m=dye(f?quill:tip,(f?[0x392b24,0x46342c]:j===1?[0x97694d,0x755138]:
      j===2?[0xe8ad73,0xcb9147]:[0xfaca87,0xc08957])[+(h<.54)]);
     // Top to bottom across the folded wing, inner to outer across the span.
     const reach=f?1.3+(.92+.18*t)*sin(t*2.14):.2+(2.11-.121*j)*t;
     const aft=f?-.972+.976*t*t:-1.007+.271*j+.069*h+.13*t;
     const start=[side*(f?.99+.55*t:.11+t*(1.55-.103*j)),.123+.036*j,.24+.082*t];
     const end=[side*reach,.018+.054*j-.076*(1-t)+.16*f*t*t,aft];
     const x=.126+.133*sin(pi*t),y=-.193+.46*t;
     const a=[side*(x+.012*j),y+.038+.031*j,-.124+j*.149];
     const b=[side*(x-.099+.059*j+.03*sin(pi*t)),y+.01*j+.048*h+(f?.195*(1-t):0),-1.171+.291*j+.041*t+.137*h-.14*(1-t)];
     if(folded){
      // Outermost feathers stream behind the back, close over the tail.
      grid(g,'Remex',m,4,8,(u,v)=>{
       const q=2*u-1,r=q*(.001+.059*sin(pi*v**1.24)**.46);
       const arch=sin(pi*v);
       return [mix(a[0],b[0],v)+side*(.104*arch-.014*q*q+.001*q)-side*.86*r*(2*t-1),
        mix(a[1],b[1],v)+r+.045*arch+.136*v*(t-.48)+.043*(1-t)*(j-2),mix(a[2],b[2],v)+.027*q]
      },side<0)
     }else flightFeather(g,m,start,end,f?.137:.154,side)
    }
   }
   return bakeScenery(g)
  }
  for(const side of [-1,1]){
   const fan=panel(side,false),rest=panel(side,true);
   const wing=joint(body,'Folding wing',side*.142,.037,-.027);
   wing.add(fan);
   const strips=fan.children.map((m,k)=>{
    const pos=m.geometry.attributes.position;
    return {geo:m.geometry,pos,spread:pos.array.slice(),shut:rest.children[k].geometry.attributes.position.array}
   });
   wings.push({wing,side,strips})
  }
  for(const part of [head,body,tail,...legs,...eyes]){
   const skin=joint(null,'Plumage');
   for(const child of [...part.children])if(child.isMesh)skin.add(child);
   part.add(bakeScenery(skin))
  }
  return {root,body,head,wings,tail,legs,eyes}
 }
 const spur={x:3.41,s:3.61,y:3.72,size:.92};
 function sentinel(a){
  const {root,body,head,wings,tail,legs,eyes}=keep('cliffBird',cliffGuardian);
  const {i,time:t,u,total}=a;
  const flight=i===0||i===-1,approach=i===9,age=approach?t-9.04:1.96+t;
  const land=flight?0:smooth((age+.73)/.73),fold=flight?0:smooth((age-.035)/.61);
  const beat=flight?4.9*t:age*7.45+.79,brake=flight?0:smooth((age+1.05)/1.06);
  const reach=flight?0:smooth((age+.98)/.75);
  const scan=flight?0:smooth((age-.74)/.26)-.63*smooth((age-1.45)/.27);
  const pulse=sin(total*2.05),squat=flight?0:.097*exp(-(((age-.136)/.12)**2));
  body.position.y=.57+.079*land-squat+.007*pulse;
  body.rotation.x=-.06-.214*brake+.012*pulse;
  head.rotation.set(.061+.227*brake+.14*scan+.026*sin(total*2.6),.09*sin(total*1.82)+.32*scan,-.076*scan);
  const blink=1-.96*smooth(1-abs(total%3.85-1.2)/.086);
  for(const eye of eyes)eye.scale.y=blink;
  tail.scale.x=.89+.58*brake-.78*fold;
  tail.rotation.set(.046+.25*brake-.512*fold,.03*sin(total*3.6),0);
  for(const leg of legs){
   leg.position.y=(1-reach)*.35;
   leg.rotation.x=.8*(1-reach)
  }
  for(const {wing,side,strips} of wings){
   const flap=(flight?.29+.19*cos(t*2):.49)*sin(beat);
   wing.rotation.z=side*((.15+flap+.38*brake)*(1-fold)+.014*pulse);
   wing.rotation.y=side*.23*brake*(1-fold);
   if(wing.userData.fold===fold&&fold===1)continue;
   wing.userData.fold=fold;
   for(const {geo,pos,spread,shut} of strips){
    const p=pos.array;
    for(let k=0;k<p.length;k+=3){
     const hand=smooth((abs(spread[k])-.82)/1.42);
     const v=fold-.72*hand*fold*(1-fold);
     p[k]=mix(spread[k],shut[k],v);
     p[k+1]=mix(spread[k+1]+hand*(.27*sin(beat-1.45)+.16*brake),shut[k+1],v);
     p[k+2]=mix(spread[k+2],shut[k+2],v)
    }
    pos.needsUpdate=true;geo.computeVertexNormals()
   }
  }
  if(flight){
   const near=i===0,v=near?smooth(u):(t-20.7)/4.8;
   root.rotation.set(.028*sin(beat),near?-1.41+.64*u:1.35+v*.58,.29*sin(v*5));
   root.scale.setScalar(near?.74:.306);
   put(root,near?5.21-8.54*v:-4.3+8.5*v,(near?3.65:3.28)+.38*sin(6*v),near?3.24-1.47*u:15);
   return
  }
  const glide=approach?max(0,-age):0;
  root.rotation.set(0,-1.225+.431*(1-land),.14*(1-land)*sin(beat));
  root.scale.setScalar(spur.size);
  put(root,spur.x+glide*glide*1.74,spur.y+.73*glide*glide+.244*glide,spur.s+.89*glide*glide)
 }
 function eyrie(){
  const g=joint(null,'Eyrie');
  form(g,'Shale',rockFace,[[.009,.48,.45],[0,.71,.58],[-.142,.769,.593],[-.25,.52,.54],[-.88,.637,.559,0,.136],
   [-1.17,.89,.61,-.12,.14],[-2.96,1.18,1.12,-.28,.26]],15,(p,a,j,u)=>{
   p[3]=u;p[4]=[0,.11,.28,.41,.58,.71,1][j];
   p[0]+=.076*sin(7*a);p[2]+=.064*cos(9*a);if(j>1)p[1]+=.048*sin(4*a+j)
  });
  for(let k=0;k<19;k++){
   const a=k*.324;
   oval3(g,'Rime',snowPaint,.589*sin(a),-.025,.514*cos(a),.067+.091*hash(4,k),.019+.03*hash(k,4),.09,8,4)
  }
  oval3(g,'Contact',paint(0x2e2925),0,.012,0,.267,.003,.194,16,3);
  return bakeScenery(g)
 }
 function eagle(x,s,y,size,flap,angle=0){
  const e=keep('eagle',()=>{
   const e=eagleRig();
   for(const f of e.feet)for(let j=0;j<6;j++)link(f.leg,0,-.14*j,0,.091,j%2?bronze:blackIron).rotation.y=j%2*1.18;
   e.root.traverse(m=>{if(m.userData.ink?.source==='solid')m.userData.ink={...m.userData.ink,tint:0x392e29}});return e
  });
  e.root.scale.setScalar(size);e.root.rotation.set(.09+.035*cos(now*2),angle,.21*sin(now*.74));
  for(const w of e.wings){w.wing.rotation.z=w.s*(.21+flap*.69*sin(now*6));w.wrist.rotation.z=w.s*.45*flap*sin(now*6-1)}
  e.head.rotation.y=.22*sin(now*1.2);put(e.root,x,y,s)
 }
 function storm(t,snow=true,x=0,s=0,{awningY=null,windowShot=false}={}){
  const flurry=keep(snow?'snow':'rain',()=>{
   const o=joint(null,'Storm');
   const count=Math.round((stage===3?219:132)*[.46,.77,1,1.24][sceneBudget('particles')]);
   // Share a single mesh across every flake to let the renderer instance it.
   const drop=joint(null,'Drop');
   rod(drop,snow?'Ice':'Rain',paint(snow?0xe7eced:0x899297),[0,0,0],[snow?.012:-.014,snow?.034:.128,0],snow?.007:.003);
   for(let j=0;j<count;j++){
    o.add(drop.clone())
   }return o
  });
  if(snow){
   flurry.children.forEach((v,j)=>v.position.set(x+((17+j*7.459+t*(stage===3?2.28:.58))%13)-6.5,7-((j*4.29+t*1.22)%7),-s+4-j*3.173%11));
  }else{
   // Keep the rain beyond the open wall of the tower and outside the
   // awning at Gonio. Work in the shot's coordinates, not the player's.
   const market=awningY!==null;
   const base=awningY??0;
   flurry.children.forEach((v,j)=>{
    const fall=(hash(j,31)+t*(1.02+.37*hash(j,12)))%1;
    const X=x+13*(hash(j,4)-.5)+.62*(fall-.5);
    const S=s+(windowShot?-2.6:-4)+(windowShot?9:11)*hash(j,17);
    const h=(1-fall)*7,depth=(X-viewX)*V+(S-viewS)*U;
    const covered=market&&Math.abs(X-x)<2.38&&Math.abs(S-s-.35)<1.34&&h<3.15;
    v.visible=!covered&&depth>1.55;
    v.position.set(X,base+h,-S)
   })
  }
  render(flurry)
 }
 function fire(x,s,y,k=1){
  if(k>.01)fires.push([x,y-.17*k,-s,k])
 }
 // Timber dwellings follow a rising mule track. Keep the central fire square
 // level so the original actors, torch contact and mounted exit stay grounded.
 const timber=ink('soils',649,675,1209,1216,.06,0x795e50);
 const snowPaint=paint(0xccdae0),driftPaint=paint(0xaebfc8);

 const dwellings=[
  [-5.47,3.86,.945,.61],[6.07,4.96,1.13,-.49],
  [-4.86,10.1,.93,.25],[4.69,11.74,.82,-.72],
  [-6.1,16.26,1.06,.37],[3.26,18.3,.77,-.2],[-1.31,23,.81,.04],
  [-10.44,7.9,1.23,.52],[10.82,10.06,1.22,-.42]
 ];
 const lane=s=>.61*sin((s-5)*.38);
 function hill(x,s){
  const slope=Math.max(0,s-3.2),edge=smooth((Math.abs(x-lane(s))-1.18)/2.45);
  return slope*.264+edge*(.183+.56*sin(x*.7+s*.42)+.66*noise2(x*.52,s*.37)+.075*Math.abs(x))*smooth((Math.hypot(x,s)-3.22)*.49);
 }
 function pine(g,x,y,z,h,n){
  const needle=paint(n%2?0x1a3436:0x23383c);
  rod(g,'Fir trunk',timber,[x,y-.45,z],[x,y+.76*h,z],h*.027,h*.012,5);
  for(let i=0;i<5;i++){
   const Y=y+h*(.15+i*.141),r=h*(.188-.029*i)*(.72+hash(n,i)*.4);
   const wave=(p,a,k)=>{const f=1+.14*cos(a*5+i+n);p[0]=x+(p[0]-x)*f;p[2]=z+(p[2]-z)*f;p[1]+=.24*r*sin(a*5+n)};
   form(g,'Boughs',needle,[[Y+.31*h,.005,.005,z,x],[Y+.055*h,.8*r,.8*r,z,x],[Y,r,r,z,x],[Y-.03*h,.07*r,.07*r,z,x]],8,wave);
   if(i>1||n%3)form(g,'Snow on fir',driftPaint,[[Y+.32*h,.004,.004,z,x],[Y+.084*h,.78*r,.78*r,z,x]],8,wave)
  }
 }
 function casement(g,x,y,z,w,h){
  box(g,blackIron,x,y,z,w+.115,h+.15,.093);
  const pane=swatch('Horn panes',48,48,(u,v,i,j)=>{
   const light=.79-1.57*((u-.54)**2+(v-.58)**2)+.18*noise2(11*u,3*v)+.06*hash(i,j);
   return rgb(115+157*light,51+145*light,17+71*light)
  },5);
  box(g,pane,x,y,z+.054,w,h,.025);
  box(g,timber,x,y+h*.19,z+.099,w+.063,.044,.069);
  for(const d of [-1,1]){
   box(g,oak,x+d*w*.761,y,z+.075,w*.371,h+.03,.073);
   for(const v of [-1,1])box(g,blackIron,x+d*w*.746,y+v*h*.309,z+.127,w*.36,.049,.027)
  }
  for(const d of [-1,0,1])box(g,timber,x+d*w*.46,y,z+.085,.042,h+.095,.067);
  for(const d of [-1,1])box(g,timber,x,y+d*h*.5,z+.095,w+.14,.057,.134);
  box(g,driftPaint,x,y-.476*h,z+.124,w+.2,.054,.136)
 }
 function chalet(g,n){
  const near=n<4,h=3.04+.32*(n%3),width=4.42,stone=ink('colchis',662,665,1232,1237,.04,0x949999);
  box(g,stone,0,.36,0,width,3.39,3.71);
  box(g,timber,0,h*.5+1,0,width,h-1.94,3.72);
  for(let i=0;i<10;i++)box(g,i%2?oak:timber,(i-4.5)*.425,(h+2.03)/2,1.879,.415,h-2,.109);
  for(let i=0;i<11;i++)box(g,timber,0,h+.093+i*.177,0,4.27-.389*i,.183,3.8);
  const ridge=h+2.3;
  for(const side of [-1,1]){
   const roof=joint(g,'Pitch',side*1.35,h+.92,0);roof.rotation.z=-side*.794;
   box(roof,timber,0,0,0,3.96,.19,4.77);
   box(roof,snowPaint,0,.193,0,4.03,.23,4.85);
   box(roof,oak,0,-.051,2.4,4.02,.21,.16);
   if(near)for(let k=0;k<9;k++)
    oval3(roof,'Overhanging snow',snowPaint,-1.75+.432*k,.19,2.388,.37,.067+.081*hash(n,k),.14+.047*sin(k*4),8,4);
   if(n%2===1)rod(g,'Cross brace',oak,[side*.47,h-.18,1.966],[side*1.88,2.14,1.966],.065,.073,6);
   box(g,timber,side*2.11,1.53,1.955,.18,3.13,.18);
   if(near){
    for(let j=0;j<10;j++){
     const xx=side*(1.13+j*.163),yy=ridge-Math.abs(xx)*1.02;
     rod(g,'Ice',driftPaint,[xx,yy,2.37],[xx,yy-.14-.34*hash(j,n),2.37],.038,.001,5)
    }
    const flank=joint(g,'Gable light',side*2.224,0,0);
    flank.rotation.y=side*pi/2;casement(flank,0,1.25,0,.64,.86)
   }
  }
  box(g,oak,0,h-.04,1.973,4.77,.18,.24);
  box(g,stone,1.32,h+.88,-.76,.55,3.48,.57);
  box(g,blackIron,1.32,h+2.59,-.76,.71,.112,.73);
  box(g,snowPaint,1.32,h+2.683,-.76,.68,.084,.76);
  casement(g,0,h+.46,1.936,.69,.741);
  casement(g,1.19,1.264,1.912,.51,.67);
  box(g,blackIron,-.74,1,1.91,1.27,2,.135);
  for(let i=0;i<6;i++)box(g,i%2?timber:oak,-1.19+i*.18,.963,1.996,.174,1.88,.079);
  link(g,-.408,1.022,2.074,.077,bronze);
  box(g,timber,0,2.162,2.24,4.55,.186,1.32);
  box(g,snowPaint,0,2.282,2.64,4.58,.098,.52);
  if(n%3!==1){
   for(let j=0;j<15;j++)box(g,timber,-2.1+.3*j,2.59,2.801,.068,.73,.065)
  }else for(let j=-2;j<2;j++){
   for(const d of [-1,1])rod(g,'Lattice',oak,[j*1.07+.52+d*.52,2.21,2.81],[j*1.07+.52-d*.52,2.91,2.81],.043,.05,5)
  }
  if(n===0||n===3){
   for(let j=0;j<3;j++){
    const x=-1.71+j*.19;
    rod(g,'Dried herbs',leather,[x,2.07,2.69],[x,.99+.19*j,2.69],.012);
    for(let k=0;k<5;k++)oval3(g,'Rosehips',paint(0x8e3828),x+.042*sin(5*k),1.05+.19*j+.072*k,2.695,.047,.081,.05,6,3)
   }
  }
  box(g,oak,0,2.96,2.799,4.35,.09,.119);
  for(let d of [-1,1]){
   box(g,timber,d*1.92,.894,2.74,.15,2.48,.18);
   rod(g,'Carved brace',oak,[1.92*d,1.51,2.74],[1.32*d,2.11,2.74],.079,.078,6)
  }
  if(near){
   for(let i=0;i<5;i++)box(g,stone,-.74,-.09-i*.139,2.34+.246*i,1.48,.227,.64);
   for(let j=0;j<13;j++){
    const y=.113+.18*Math.floor(j/4),x=.73+.21*(j%4);
    rod(g,'Split logs',bark3,[x,y,2.01],[x,y,2.48+.082*sin(j*7)],.109,.103,8)
   }
  }
 }
 function mountain(style='pine'){
  const root=joint(null,'Svaneti'),set=joint(null,'Winter street');
  highlands(root,style);
  if(winterSet){root.add(winterSet.clone());return root}
  const snow=swatch('Snow crust',256,256,(u,v,x,y)=>{
   const b=175+42*noise2(u*17,v*23)+21*hash(x,y)+12*sin(7*u+v*18);return rgb(b-17,b-5,b+6)
  });
  grid(set,'Hillside',snow,84,80,(u,v)=>{
   const x=46*u-23,s=v*44-12;
   return [x,hill(x,s)-.016,-s,u*6%1,v*6%1]
  });
  for(let n=0;n<dwellings.length;n++){
   const [x,s,k,a]=dwellings[n],g=joint(set,'Family house',x,hill(x,s)-.21,-s);
   g.scale.setScalar(k);g.rotation.y=a;chalet(g,n)
  }
  for(const [x,s,h] of [[-8.7,13.4,10.48],[8.26,18.9,8.84],[-4.29,26.8,6.7]]){
   const g=joint(set,'Svan tower',x,hill(x,s)-1,-s);
   block3(g,'Keep',stone3,0,h/2,0,2.83,h,2.81,.81);
   for(let j=0;j<3;j++){
    const wall=joint(g,'Battlement');wall.rotation.y=(j-1)*pi/2;
    for(const d of [-1,0,1]){
     box(wall,blackIron,.68*d,h-.63,1.187,.266,.553,.09);
     box(wall,stone3,.68*d,h-.91,1.32,.453,.204,.357)
    }
    box(wall,blackIron,0,h*.59,1.339,.148,.57,.069)
   }
   block3(g,'Cap',driftPaint,0,h+.33,0,3.13,.77,3.13,.16)
  }
  for(let j=0;j<67;j++){
   const s=3.29+j*.341,x=lane(s),y=hill(x,s)+.04;
   box(set,j%4?stone3:timber,x,y,-s,1.51+.23*hash(j,1),.19,.37).rotation.y=.068*sin(s);
   if(j%4!==1)box(set,driftPaint,x-.41+.69*hash(j,2),y+.104,-s-.056,.5+.7*hash(j,0),.03,.15);
   for(const d of [-1,1]){
    const X=x+d*(1+hash(j,d)*.95);
    oval3(set,'Scree',j%3?rockFace:driftPaint,X,hill(X,s)-.09,-s,.19+.13*hash(j,d),.218,.184,6,3)
   }
  }
  for(let j=0;j<78;j++){
   const s=hash(j,7)*25+3,x=(j%2?1:-1)*(s>20?2:9)+(j%2?1:-1)*hash(j,5)*10;
   pine(set,x,hill(x,s)-.61,-s,3.31+6.79*hash(j,9),j)
  }
  for(let d of [-1,1])for(let j=0;j<8;j++){
   const s=5+j*1.51,x=lane(s)+d*1.51,X=lane(s+1.51)+d*1.51;
   const y=hill(x,s),Y=hill(X,s+1.51);
   box(set,timber,x,y+.3,-s,.118,1.12,.118);
   for(let k=0;k<2;k++)rod(set,'Railing',timber,[x,y+.32+k*.44,-s],[X,Y+.32+k*.44,-s-1.51],.056,.067,5)
  }
  for(let i=0;i<31;i++){
   const s=3.44+.677*i,x=lane(s)+(i%2?.19:-.12),y=hill(x,s)+.149;
   oval3(set,'Boot print',paint(0x6e7c86),x,y,-s,.076,.009,.137,7,3).rotation.y=.12*sin(3*i)
  }
  for(let j=0;j<29;j++){
   const f=j/29;
   oval3(set,'Footprint',paint(0x889bab),2.31-1.39*f+.117*(j%2),-.013,-3.05+2.71*f,.073,.005,.126,7,3)
  }
  for(let j=0;j<12;j++)oval3(set,'Hearth',rockFace,.61*sin(j*.524),.12,.61*cos(j*.524),.197,.157,.201,7,4);
  for(let k=-1;k<2;k++)rod(set,'Log',bark3,[-.4,.16+k*.08,.24*k],[.39,.16-k*.08,-.24*k],.079);
  winterSet=bakeScenery(set);root.add(winterSet);return root
 }
 function vessel(g,x,y,z,h){
  const clay=ink('soils',642,664,1176,1209,.03,0xb46339);
  const rows=[[1,.27],[.94,.31],[.91,.22],[.8,.22],[.56,.43],[.33,.45],[.03,.24],[0,.22]];
  form(g,'Clay jar',clay,rows.map(([t,r])=>[y+t*h,r*h,r*h,z,x]),13);
  rod(g,'Opening',paint(0x26130c),[x,y+.98*h,z],[x,y+.995*h,z],h*.24);
  for(const level of [.5,.56])rod(g,'Glaze',paint(0xc69858),[x,y+h*level,z],[x,y+h*(level+.03),z],.449*h,.449*h,14)
 }
 const mortar=ink('colchis',673,662,1197,1217,.05,0x968a7b);
 const flag=ink('soils',51,652,568,1177,.02,0xc7b59c);
 const chestnut=ink('soils',655,663,1197,1192,.15,0x653728);
 const inkwood=ink('soils',650,679,1218,1192,.13,0x4d3026);
 const gilt=paint(0xb9904c,.56);
 function vault(g,x,y,z,r,depth,mat){
  for(let d of [-1,1])for(let j=0;j<6;j++)
   box(g,j%3===1?flag:mat,x+d*r,(j+.5)*y/6,z,.232+.047*hash(j,d),y/6+.006,depth+.038*hash(j,2));
  const count=17;
  for(let j=0;j<count;j++){
   const a=(j+.5)*pi/count;
   box(g,j%4===1?flag:mat,x+cos(a)*r,y+sin(a)*r,z,.286+.051*hash(j,1),.216*r,depth+.052*hash(3,j)).rotation.z=a
  }
 }
 function carpet(g,x,y,z,w,h){
  const kilim=swatch('Madder and wool',384,240,(u,v,i,j)=>{
   const knot=(a,b)=>Math.abs(a-Math.round(a))+Math.abs(b-Math.round(b));
   let edge=Math.min(i,383-i,j,239-j),x=Math.abs(i-192),z=Math.abs(j-120);
   let c=[105,31,32];
   if(edge<3||edge===7||edge===28||edge===31)c=[189,128,66];
   else if(edge<28){
    const d=knot((x-3)/18,(z-3)/18);
    c=d<.11?[183,93,49]:d<.23?[215,157,89]:d<.42?[106,42,38]:[35,34,43]
   }else{
    let r=Math.abs(x-86*Math.round(x/86))+z*.75;
    if(r<37)c=r<7?[201,134,63]:r<14?[107,34,34]:r<23?[162,76,47]:r<30?[31,37,44]:[173,106,55];
    else if(knot(x/20,z/20)<.22)c=[147,62,38];
    if(z>58&&Math.abs(x%22-11)+Math.abs(z-70)<8)c=[48,34,38]
   }
   let f=.74+hash(i,j)*.24+.08*(i%2)+.16*(j%2);return rgb(c[0]*f,c[1]*f,c[2]*f)
  });
  grid(g,'Woven rug',kilim,22,14,(u,v)=>[x+w*(u-.5),y+.002*sin(48*u+10*v),z+h*(v-.5)]);
  for(let d of [-1,1])for(let j=0;j<62;j++)box(g,paint(0xb79a77),x+d*(w/2+.043),y-.003,z-h/2+h*(j+.5)/62,.112+.034*sin(9*j),.005,.012)
 }
 function candle(g,x,y,z,h,cold=false){
  if(cold){
   const wax=paint(0xbeb39b),end=y+.076+.053*hash(101*x,917*z);
   rod(g,'Tarnished saucer',paint(0x70614a,.16),[x,y,z],[x,y+.047,z],.06,.104,10);
   oval3(g,'Pooled wax',wax,x,y+.048,z,.081,.009,.064,9,4);
   rod(g,'Spent taper',wax,[x,y+.044,z],[x,end,z],.046,.039,10);
   for(let n=0;n<3;n++)oval3(g,'Drip',wax,x+.037*cos(n*2),end-.021,z+.037*sin(n*2),.009,.027,.01,6,4);
   rod(g,'Burnt wick',paint(0x251f19),[x,end,z],[x-.007,end+.019,z],.004,.002,5);
   return
  }
  rod(g,'Brass saucer',gilt,[x,y,z],[x,y+.047,z],.06,.104,10);
  rod(g,'Wax',paint(0xffdda2),[x,y+.04,z],[x,y+h,z],.043,.035,10);
  rod(g,'Wick',{...paint(0xffcb78),alpine:7},[x,y+h,z],[x+.014,y+h+.079,z],.023,.001,7)
 }
 function entrance(door){
  for(let j=-5;j<=5;j++){
   const h=1.568+Math.sqrt(.694-(.145*j)**2);
   box(door,j%2?chestnut:inkwood,.145*j,h*.5,.014,.147,h,.147);
  }
  for(let d of [-1,1]){
   box(door,blackIron,0,.93+d*.578,.12,1.51,.094,.074);
   for(let j=-3;j<=3;j++)button3(door,'Rivet',gilt,j*.207,.93+d*.578,.162,.023)
  }
  link(door,-.49,1.07,.164,.098,gilt);
 }
 // Put the pin at the right jamb. Only the planks, straps and ring swing.
 function homeDoor(i,time,opening){
  const door=keep('homeDoor',()=>{
   const pin=joint(null,'Arched entrance'),leaf=joint(pin,'Leaf',-.8,0,0);
   entrance(leaf);return bakeScenery(pin)
  });
  const open=opening??(i<38?0:i>38?1:smooth((time-1.24)/1.96));
  door.rotation.y=1.414*open;
  put(door,3.227,.338,2.546)
 }
 // Snow below the doorstep falls away into the same pass seen from the window.
 function lowerPass(){
  const g=joint(null,'Beyond the oak door');
  const height=(x,s)=>-.83-.113*(s-5)+.84*sin(x*.52+s*.13)+.66*noise2(x*.44,s*.32);
  grid(g,'Snow shelf',driftPaint,40,24,(u,v)=>{
   const x=-6+19*u,s=4.55+v*14;
   return [x,height(x,s)-.67*smooth((7-s)/2),-s]
  },true);
  for(let j=0;j<38;j++){
   const x=2.23+(j%2?1:-1)*(1.9+hash(j,13)*5),s=7+hash(j,12)*10;
   pine(g,x,height(x,s)-.28,-s,1.54+hash(j,6)*3.08,j)
  }
  for(const [x,s,h] of [[.28,14,3.65],[-1.17,15,3.1]]){
   const y=height(x,s)-.5;
   block3(g,'Sentinel',stone3,x,y+h/2,-s,1.17,h,1.17,.83);
   box(g,timber,x,y+h,-s,1.19,.31,1.19);
   block3(g,'Snow',driftPaint,x,y+h+.22,-s,1.27,.26,1.27,.16);
   for(const d of [-1,0,1])box(g,d?blackIron:paint(0xffbc63),x+d*.325,y+h,-s+.61,.12,.18,.046)
  }
  return bakeScenery(g)
 }
 function abandoned(g){
  // Grey dust collects on the still surfaces, thin near the edges and on the fold.
  const powder=swatch('Limestone dust',192,96,(u,v,i,j)=>{
   const drift=noise2(9*u,9*v)*.48+noise2(31*u,22*v)*.27+.25*hash(i,j);
   const d=(.67+.33*cos(19*u+11*v))*drift,grain=hash(j,i)*18;
   return rgb(68+86*d+grain,54+99*d+grain,44+108*d+grain)
  });
  const dustSurface=(x,y,z,w,d)=>grid(g,'Settled dust',powder,8,4,(u,v)=>
   [x+w*(u-.5),y+.0006*cos(u*15+v*16),z+d*(v-.5)]);
  dustSurface(0,.918,-.88,1.788,.851);
  dustSurface(0,1.067,-3,2.29,.64);
  dustSurface(-2.65,1.64,-1.47,1.97,.578);
  // Fine irregular cobwebs stay in the corners, clear of the window.
  function web(x,y,z,w,h){
   const thread=paint(0x938d81);
   function point(j,v){
    const a=j*pi/12;
    return [x+w*v*sin(a),y-h*v*cos(a)-.037*sin(v*pi),z+.014*sin(a*3+v)]
   }
   for(let j=0;j<7;j++){
    rod(g,'Spoke',thread,point(j,0),point(j,1),.0017,.0011,3);
    if(j===6)break;
    for(const v of [.24,.45,.67,.86]){
     if(hash(v*200,j)<.19)continue;
     const a=point(j,v),b=point(j+1,v),m=point(j+.5,v);m[1]-=.02*v;
     rod(g,'Web',thread,a,m,.0016,.0014,3);rod(g,'Web',thread,m,b,.0014,.0016,3)
    }
   }
  }
  web(-1.095,2.937,-2.94,-.54,.53);web(1.65,2.53,-2.29,.434,.42);
  web(-1.81,1.506,-1.252,-.43,.302);
  for(let j=0;j<24;j++){
   const x=-1.14+.093*j;
   oval3(g,'Plaster',j%2?flag:stone3,x,1.076,-2.74-.24*hash(7,j),.011+.024*hash(j,21),.011,.018,5,3)
  }
  for(let j=0;j<17;j++){
   const x=-2.65+.53*cos(j*2.15),z=-.94+.163*sin(j*1.68);
   oval3(g,'Cold ash',paint(j%2?0x393534:0x68615b),x,.258+.048*hash(2,j),z,.127,.051,.072,7,4)
  }
 }
 function furnish(g,bed,cold,inn=false){
  const light=(...args)=>candle(...args,cold);
  for(let j=0;j<10;j++)for(let k=0;k<12;k++){
   const x=-4.42+j+.51*(k%2),z=-3.14+.796*k;
   box(g,flag,x,-.097-.004*hash(j,k),z,.991,.18,.784)
  }
  for(let j=0;j<9;j++)for(const s of [-1,1]){
   const xo=1.14+.59*(j%2);
   // The rear courses end at the jambs in the return scene.
   if(cold&&s>0)continue;
   for(let k=0;k<2;k++){
    const x=s*(2.16+1.34*k),y=j*.415;
    box(g,mortar,x,y+.204,-3.34+.023*sin(j+k),1.35,.425,.45);
    oval3(g,'Rough stone',flag,s*(xo+.67*k),y+.19,-3.09,.38,.217,.105,6,3)
   }
  }
  for(let d of [-1,1]){
   if(cold&&d>0)box(g,mortar,1.262,1.835,-3.292,.646,3.745,.397);
   else box(g,mortar,d*1.307,1.835,-3.292,.736,3.745,.397);
   box(g,chestnut,d*.985,1.85,-2.996,.173,3.697,.332);
   rod(g,'Knee brace',inkwood,[d*3.63,2.16,-2.62],[d*2.1,3.49,-2.62],.13,.146,7);
   const x=d*1.206;
   box(g,blackIron,x,2.04,-2.729,.137,.35,.089);
   rod(g,'Sconce',blackIron,[x,1.934,-2.66],[x,2.005,-2.453],.037);
   light(g,x,1.999,-2.455,.226);
   box(g,mortar,d*3.84,1.84,.15,.53,4.1,9.5);
   for(let n=cold&&d>0?1:0;n<5;n++)box(g,inkwood,d*3.5,1.79,-2.89+n*2.03,.237,3.67,.196)
  }
  box(g,mortar,0,.45,-3.29,2,.98,.511);box(g,oak,0,.987,-3,2.31,.154,.66);
  box(g,mortar,0,3.466,-3.302,2.04,.657,.365);
  box(g,inkwood,0,3.086,-3,8.01,.31,.439);
  box(g,timber,0,3.885,0,8.1,.391,13);
  for(let j=0;j<6;j++){
   box(g,inkwood,0,3.537,-2.96+j*1.56,8.1,.352,.244);
   for(const d of [-1,1])rod(g,'Rafter',timber,[d*3.62,2.56,-2.96+j*1.56],[d*2.35,3.53,-2.96+j*1.56],.121,.14,6)
  }
  const door=joint(g,'Raised entrance',2.427,.302,-2.56);
  if(!cold&&!inn)box(door,inkwood,0,1.09,-.119,1.68,2.14,.157);
  vault(door,0,1.58,.02,.92,.41,flag);
  if(inn){
   box(door,timber,0,1.164,-.489,1.688,2.46,.136);
   for(let j=-2;j<=2;j++)box(door,inkwood,j*.334,1.15,-.397,.031,2.35,.056);
   const dawn=paint(0xffdea0);
   for(let j=-3;j<=3;j++)box(door,dawn,j*.142,1.47,-.355,.116,.83,.031);
   box(door,chestnut,0,1.44,-.326,1.084,.064,.047);
   box(door,flag,0,.01,-.22,1.65,.042,.63)
  }else if(!cold)entrance(door);
  else{
   // Through-vault. The intrados runs the entire depth of the masonry.
   for(const d of [-1,1])box(door,mortar,d*.997,1.85,-.57,.362,4.28,.943);
   // Continuous stone soffit and spandrels match the round head of the frame.
   const arc=u=>[.816*cos(u*pi),1.58+.816*sin(u*pi)];
   grid(door,'Vault lining',mortar,32,1,(u,v)=>[...arc(u),-.09-.968*v]);
   for(const z of [-.104,-1.053])grid(door,'Spandrel',mortar,32,1,(u,v)=>{
    const [x,b]=arc(u);return [x,mix(b,3.5,v),z]
   },z>-.2);
   box(door,chestnut,0,.015,-.45,1.69,.03,1.38);
   box(door,flag,0,-.121,-1.46,2.62,.272,1.08);
   box(door,driftPaint,0,.014,-1.51,2.63,.038,1.02);
   for(const d of [-1,1])box(door,flag,d*1.18,.086,-1.44,.25,.209,.92)
  }
  for(let j=0;j<3;j++)box(door,flag,.034,-.062-.103*j,.428+.283*j,2.014+.094*j,.127,.692);
  for(let d of [-1,1]){
   const x=d*1.076;
   rod(door,'Banister',chestnut,[x,.727,.25],[x,.487,1.415],.066,.079,10);
   for(let j=0;j<4;j++){
    const y=.723-.077*j,z=.27+.381*j;
    rod(door,'Spindle',inkwood,[x,y-.8,z],[x,y,z],.048,.056,8);
    if(j===3)oval3(door,'Finial',gilt,x,y+.069,z,.087,.12,.087)
   }
  }
  const chest=joint(g,'Dower chest',3.01,.01,.118);
  chest.rotation.y=-1.24;box(chest,chestnut,0,.32,0,1.53,.581,.59);
  box(chest,inkwood,0,.642,0,1.604,.09,.649);
  for(let j=-1;j<=1;j++){
   box(chest,blackIron,j*.61,.38,.311,.059,.592,.03);box(chest,gilt,j*.61,.42,.337,.18,.157,.031).rotation.z=.785
  }
  vessel(chest,.41,.694,0,.457);vessel(chest,.09,.694,0,.24);
  light(chest,-.53,.688,0,.21);
  const mantel=joint(g,'Hearth arch',-2.65,.018,-1.496);
  vault(mantel,0,.703,.059,.704,.312,flag);
  // Back the entire arch up to the lintel, including oblique views from the rug.
  const soot=ink('colchis',649,656,1218,1213,.01,0x433935);
  box(mantel,soot,0,.735,-.174,1.59,1.55,.242);
  for(const side of [-1,1])box(mantel,soot,.695*side,.732,-.02,.163,1.54,.305);
  // Stagger the firebrick joints. The continuous back behind the joints
  // keeps the firebox enclosed at every camera angle.
  for(let row=0;row<9;row++){
   const count=row%2?5:4;
   for(let k=0;k<count;k++){
    const x=(k-(count-1)/2)*.354;
    box(mantel,soot,x,.083+row*.167,-.034-.007*hash(k,row),.347,.159,.073)
   }
  }
  box(mantel,flag,0,.048,.396,1.74,.13,1.144);
  box(mantel,inkwood,0,1.556,.026,1.99,.161,.611);
  const charred=ink('soils',644,648,1222,1196,.025,0x513d35);
  for(let j=0;j<3;j++){
   const z=.262+.246*j;
   rod(mantel,'Charred oak',charred,[-.49,.2,z-.035],[.51,.202,z+.041],.088,.09,9)
  }
  if(!cold)for(let j=0;j<2;j++){
   const side=j?1:-1;
   rod(mantel,'Split oak',bark3,[-.45,.327,.51+side*.269],[.43,.34,.52+side*.116],.073,.074,9)
  }
  vessel(mantel,-.57,1.64,0,.36);light(mantel,.51,1.645,0,.29);
  if(!bed)for(let x of [-.71,.68])light(g,x,.918,-1.11,.201)
 }
 function dust(t,cold=false){
  if(cold){
   const cloud=keep('silt',()=>{
    const o=joint(null,'Window dust');
    const speck=joint(null,'Grain');oval3(speck,'Dust',paint(0xd5d8cd),0,0,0,.004,.004,.004,4,3);
    for(let j=0;j<104;j++)o.add(speck.clone());
    return o
   });
   cloud.children.forEach((m,j)=>{
    const a=j*2.39+t*.26,v=(j*.618+t*.048)%1;
    m.position.set(.12+cos(a*.7)*1.46-.74*v,.52+v*2.19,-1.72+.99*sin(a)+.21*cos(j*.41));
    m.scale.setScalar((.35+.96*hash(j,7))*sin(v*pi))
   });
   render(cloud);return
  }
  const flecks=keep('air',()=>{const g=joint(null,'Firelit dust');for(let j=0;j<52;j++)oval3(g,'Mote',paint(j%2?0x96765c:0xa4987d),0,0,0,.002,.002,.002,4,3);return g});
  flecks.children.forEach((m,j)=>{const v=(j*.61+t*.063)%1;
   m.position.set(2.22*cos(j*4)+.32*sin(t*.45+j),v*2.93,-.98+1.33*sin(j*7));m.scale.setScalar(sin(v*pi))});
  render(flecks)
 }
 function room(bed,hearth=false,cold=false){
  const g=joint(null,cold?'Abandoned chamber':'Tower chamber');
  // The childhood fire ring sits at the origin. Keep the fringe clear of
  // the jars on the right and leave bare flagstones around the coals.
  if(hearth)carpet(g,-1.22,.014,1.77,3.26,1.84);
  else carpet(g,0,.014,.59,3.93,2.21);
  furnish(g,bed||hearth,cold,bed&&!hearth);
  if(cold)abandoned(g);
  if(hearth)return bakeScenery(g);
  if(bed){
   box(g,wood3,0,.203,0,3.7,.414,1.26)
  }else{
   for(let v of [-1,1])for(let w of [-1,1])box(g,oak,v*.73,.42,w*.31-.88,.105,.84,.11);
   box(g,wood3,0,.85,-.88,1.8,.13,.86);
   box(g,paint(0xd5ae72),0,.932,-.87,.84,.018,.61);
   for(let j=-1;j<=1;j++)link(g,.26*j,.949,-.87,.089,blackIron).rotation.x=pi/2;
  }
  return bakeScenery(g)
 }
 // Procedural strata and rime on five separate 3D ridgelines. Coordinates
 // stay in mountain space as the camera moves through the shutters.
 const {abs,floor,imul,max,exp,min}=Math;
 const bound=(x,a,b)=>min(b,max(a,x));
 const ease=x=>{x=bound(x,0,1);return x*x*(3-2*x)};
 function hash(x,y){
  let n=imul(x,374761393)+imul(y,668265263)|0;
  n=imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295
 }
 function noise2(x,y){
  const a=floor(x),b=floor(y),u=x-a,v=y-b;
  return mix(mix(hash(a,b),hash(a+1,b),u),mix(hash(a,b+1),hash(a+1,b+1),u),v)
 }
 function rgb(r,g,b){return 0xff000000|bound(r,0,255)|bound(g,0,255)<<8|bound(b,0,255)<<16}
 function atmosphere(){
  const i=shot.i;
  if(i===-1&&shot.time<25.5||i>=15&&i<=34||i>=36&&i<=41||i>=170&&i<=173)return 'dawn';
  if(i===35)return 'gold';
  if(i===-1||i>=1&&i<=3)return 'pine';
  return 'storm'
 }
 function swatch(key,w,h,shade,alpine=0){
  if(!textures[key]){
   const data=new Uint32Array(w*h);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++)data[x+w*y]=shade(x/(w-1),y/(h-1),x,y);
   atlasSize[key]=[w,h];textures[key]={w,h,data}
  }
  return {...ink(key,0,0,w-1,h-1),alpine}
 }
 const alpineCache=new Map();
 function highlands(root,style=atmosphere()){
  const stormy=style==='storm',warm=style==='gold',misty=style==='pine';
  if(alpineCache.has(style)){root.add(alpineCache.get(style).clone());return}
  const hills=joint(null,'The Greater Caucasus');
  const sky=swatch('vault-'+style,1024,192,(u,v,x,y)=>{
   const a=(u-.5)*2*pi,e=1-v;
   const X=a*3,Y=e*7;
   const f=noise2(X,Y)*.53+noise2(X*2,Y*2)*.24+noise2(X*4,Y*4)*.13+noise2(X*9,Y*10)*.065+.035*noise2(X*22,Y*19);
   const edge=ease((f-.32)*4.8),light=exp(-4*abs(a+.41)-7*abs(e-.32));
   const fog=stormy?edge*.82:misty?.29+.48*edge:.29*edge,grain=(hash(x,y)-.5)*3;
   let lo=warm?[255,186,114]:stormy?[202,213,202]:misty?[151,176,178]:[212,229,235];
   let hi=warm?[62,76,106]:stormy?[51,73,96]:misty?[42,68,81]:[45,112,149];
   const distance=warm?Math.hypot(a-.32,e-.265):1;
   const glint=warm?86*exp(-distance*9)+174*(1-ease((distance-.021)*114)):0;
   const c=k=>glint*(1-.26*k)+mix(mix(lo[k],hi[k],ease(e*1.28)),(stormy?157:misty?163:268)-f*(stormy?175:misty?98:65)+k*11,fog)+light*(warm?98:stormy?50:18)+grain;
   return rgb(c(0),c(1),c(2))
  },6);
  grid(hills,'Cloud vault',sky,118,8,(u,v)=>[160*sin((u-.5)*2*pi),169-181*v,-160*cos((u-.5)*2*pi)]);
  const haze=misty?[111,140,147]:stormy?[135,158,176]:warm?[222,175,139]:[164,197,216];
  const bell=(x,w)=>exp(-((x/w)**2));
  for(let l=0;l<5;l++){
   const d=[21,32,49,73,103][l],near=l<2,main=l===3;
   const angle=u=>{const q=2*u-1;return q*(1.19+1.956*q*q)};
   const summit=stormy?-.045:.054;
   const profile=new Map();
   function ridge(a){
    let height=profile.get(a);
    if(height===undefined){height=contour(a);profile.set(a,height)}
    return height
   }
   function contour(a){
    let z=a+l*7.42;
    if(near)return .046+.061*cos(z*6.5)+.028*sin(z*12.7)+.019*sin(z*23)-.137*bell(a+(l?-.07:.11),.26)+.023*noise2(52*z,l);
    const jag=.056*(noise2(z*24,1)-.5)+.032*(noise2(z*65,2)-.5)+.012*(noise2(z*177,9)-.5);
    if(!main)return (l===2?.046:.126)+.05*sin(z*7)+.079*noise2(z*9,l)+jag-.075*bell(a-.19,.32);
    const p=a-summit;
    let h=.099+.056*sin(9*a)+.051*sin(13*a)+.038*sin(21*a);
    for(const [x,y,s,t] of [[0,.374,.69,.97],[-.098,.338,1.31,.81],[.12,.276,.89,1.27],[-.35,.247,1.32,.81],[.46,.263,.92,1.33],[.64,.258,1.2,.54],[-.71,.292,.89,.72],[.94,.31,.69,1.11]]){
     h=max(h,y-(stormy?1.83:1)*(p<x?s:t)*abs(p-x))
    }
    return h+jag*(stormy?1.16:.54)+.014*sin(38*a)
   }
   function terrain(a,v){
    const bend=.025*sin(14*a+v*5)+.012*sin(39*a-7*v);
    const w=a+v*(.24*sin(11*a+l)+bend)+.012*v*sin(41*a+v*26);
    const rock=.16*(noise2(w*15,l+v*1.8)-.5)+.072*(noise2(w*44,v*3)-.5)+.024*(noise2(w*119,v*7)-.5);
    const r=1-.32*v+(near?.31:1)*rock+.035*cos(12*a+v*5);
    const y=ridge(a)*(1-v*.83)-v*(near?.54:.77)+v*(1-v)*rock*(near?.41:1.8);
    return [r,y]
   }
   const mat=swatch('pass-'+style+l,main?1536:768,main?320:160,(u,v,x,y)=>{
    const a=angle(u),[r,z]=terrain(a,v),h=z/r;
    const slope=near?0:(terrain(a+.009,v)[0]-r)/.023;
    const strata=noise2(a*17,98*h+2.1*sin(a*15)+.4*sin(a*53));
    const outcrop=noise2(a*138+4*v+strata,h*17)+.35*noise2(a*226,h*78);
    const fissure=noise2(a*98+h*49+noise2(a*63,h*28)*2,h*78+a*8);
    const shelf=noise2(a*41,210*h+3*sin(a*16)+.6*sin(a*85));
    const light=bound(.44-.105*slope+.49*(strata-.48)+.42*(fissure-.5),.06,1);
    const chill=(hash(x,y)-.5)*(near?20:13);
    const frost=near?0:ease((h+.057*strata+.115*(outcrop-.68)+.03*light-.024*abs(slope)-.261+.153*(fissure-.54)+.112*(shelf-.5)-.06*bell(h-.225,.073))*35);
    const s=.079+.81*light*(.44+.44*strata+.34*shelf);
    let R=near?17+s*33:mix(28+76*s,132+127*s,frost);
    let G=near?39+s*46:mix(44+73*s,157+105*s,frost);
    let B=near?49+s*38:mix(61+73*s,183+79*s,frost);
    const cloud=bell(h-.007-.029*sin(14*a+l)-.033*noise2(a*25,h*15),.028+.044*noise2(a*7,h*11));
    const bank=cloud*(.18+.69*noise2(a*8+14*l,h*43))+.38*bell(h+.111,.056);
    const air=bound((main?.047:l===4?.53:l===2?.27:.09+l*.07)+bank+.61*v+(misty?.24:0),0,.95);
    const tone=(p,k)=>mix(p*(stormy?.75:1)+chill,haze[k]+bank*(misty?29:47),air)+(warm&&k<2?frost*29:0);
    return rgb(tone(R,0),tone(G,1),tone(B,2))
   },l+1);
   const w=main?450:226;
   const mesh=grid(hills,'Snowline',mat,w,main?34:16,(u,v)=>{
    const a=angle(u),[r,y]=terrain(a,v);
    return [d*r*sin(a),1.26+d*y,-d*r*cos(a)]
   });
   if(near){
    const pos=mesh.geometry.attributes.position;
    for(let j=0;j<w;j++){
     const p=new T.Vector3().fromBufferAttribute(pos,j),q=new T.Vector3().fromBufferAttribute(pos,j+1);
     if(p.z>0)continue;
     for(let k=0;k<5;k++){
      const o=p.clone().lerp(q,(k+.4)/5),r=.016+.061*hash(j,k)+.044*sin(j*.6)**2;
      rod(hills,'Treeline',paint(l?0x445962:0x243f44),[o.x,o.y-.17,o.z],[o.x,o.y+3*r,o.z],r,.001,4)
     }
    }
   }
  }
  const range=bakeScenery(hills);alpineCache.set(style,range);root.add(range)
 }
 function vista(){
  render(keep('pass',()=>{const o=joint(null,'Pass');highlands(o);return o}))
 }
 function overlook(){
  const g=joint(null,'The high prison'),rock=ink('soils',16,649,612,1215,.06,0x827973);
  const mountains=joint(null,'Summits');highlands(mountains);
  for(let j=0;j<43;j++){
   const a=j*2.4,x=4.45*sin(a),z=1.6*cos(a)-1.9;
   oval3(g,'Shelf',j%4?rock:rockFace,x,-.81+.15*sin(j),z,1.9,1.65,1.82,7,5)
  }
  box(g,rockFace,0,.638,-1.32,7.7,.872,5.34);
  for(let j=0;j<25;j++){
   const x=3.79*sin(j*2.4),z=1.22-.37*cos(j*2.4);
   oval3(g,'Basalt',rock,x,-.19,z,.74,1.19+.08*sin(j),.63,8,5)
  }
  for(let j=0;j<18;j++){
   const x=-7+1.44*(j%8),h=j===7?4.39:1.8+2.11*(j%4)+.93*cos(j*31);
   const z=-5+.64*sin(j)+.27*Math.max(0,-x-2);
   if(x>-.9)continue;
   const tip=x-.72+.62*sin(j*7),ridge=(p,a,l,u)=>{p[3]=u;
    p[0]+=.18*cos(5*a+j);p[1]+=.26*sin(4*a+j);p[2]+=.116*sin(j+7*a+l*.2)};
   form(g,'Crag',j%3?rock:rockFace,[[h,.32,.41,z-.4,tip],[h*.81,.83,1.17,z-.35,tip],[h*.45,1.31,1.18,z-.16,x-.45],[h*.38,1.43,1.23,z-.18,x-.43],[-1,1.74,1.5,z,x]],13,ridge);
   form(g,'Cornice',paint(0xb8c3c4),[[h+.21,.02,.02,z-.4,tip],[h+.08,.41,.47,z-.4,tip],[h*.91,.64,.89,z-.39,tip]],13,ridge)
  }
  for(let i=0;i<28;i++){
   const x=-3.38+(i%7)*1.12,z=-3.19+Math.floor(i/7)*1.2;
   box(g,i%2?stone3:rock,x,1.07,z,1.115,.042,1.195)
  }
  for(let j=0;j<19;j++){
   const x=3.55*sin(j*8),z=-3.49+.19*sin(j);
   oval3(g,'Drift',paint(0xbcc9d1),x,1.088,z,.57,.107+.045*cos(j),.46,9,5)
  }
  for(let j=0;j<8;j++)link(g,-2.78+.19*j,1.133,-.24+.08*sin(j),.135,blackIron).rotation.set(1.41,0,1.36+j%2*.48);
  const f=joint(g,'Forge',-2.52,1.09,-1.04);
  for(let k of [-1,1])for(let d of [-1,1])box(f,blackIron,k*.42,.35,d*.3,.069,.72,.068);
  box(f,blackIron,0,.73,0,1.04,.106,.8);
  for(let j=0;j<27;j++)oval3(f,'Coals',j%4?blackIron:paint(0xff7225),.414*cos(j*3.37),.8+.035*sin(j),.32*sin(j),.082,.059,.088,6,4);
  for(let j=0;j<7;j++)rod(f,'Log',bark3,[.13,.06+.05*j,.51],[.72,.07+.048*j,.44],.066);
  rod(f,'Handle',wood3,[.46,.058,.28],[1.17,.052,.33],.051);
  box(f,steel,1.12,.084,.32,.152,.159,.34);
  mountains.add(bakeScenery(g));return mountains
 }
 function sealBlows(a,{hits,seals}){
  while(a.mark<seals){
   guardianChapter.impact('hammer',.61);bell(179+a.mark*41);noise(.34,.34,570);a.mark++
  }
  if(!seals)return;
  const age=(a.u*3.8-(seals-1)-.57)*3.1;
  if(age<0||age>=1)return;
  const at=hits[seals-1];
  const spray=keep('spray',()=>{const g=joint(null,'Hot iron');for(let j=0;j<29;j++)oval3(g,'Spark',paint(j%3?0xffaa46:0xffe9ae),0,0,0,.014,.045,.013,5,3);return g});
  const limit=[11,18,25,29][sceneBudget('particles')];
  spray.children.forEach((m,j)=>{
   m.visible=j<limit;if(!m.visible)return;
   const speed=.47+.77*abs(cos(j*3.7)),vx=speed*sin(j*7),vy=.49+speed*cos(2*j);
   m.position.set(vx*age+.22*age*age,vy*age-1.35*age*age,.1+age*(j%6)*.15);
   m.rotation.z=Math.atan2(-vx-.44*age,vy-2.7*age);m.scale.setScalar(1-age*age)
  });
  put(spray,at.x,at.y,-at.z)
 }
 // The pass has a known lip. Camera, pursuers and jump all use the
 // same path and the same scene clock, including on a resumed frame.
 const lip=43,launch=10.27,startX=2.48,pace=(lip-startX)/launch;
 function northCut(){
  const g=joint(null,'North pass');
  const basalt=ink('colchis',635,641,1244,1240,.05,0x776f68);
  const peak=(x,z,h,w,j)=>{
   const top=x+w*(hash(j,14)-.5);
   const chips=(p,a,k)=>{const f=.07*w*sin(a*5+j)*sin(k*2.5);p[0]+=f;p[2]+=.78*f};
   form(g,'Spur',rockFace,[[h,.18,.2,z,top],[h*.7,w*.35,.46*w,z+.6,top],[h*.43,w*.61,w*.64,z,x],[h*.11,w*.86,w*.86,z,x-.5],[-23,w,1.09*w,z,x]],10,chips);
   if(h>2)form(g,'Snow line',driftPaint,[[h+.09,.086,.08,z,top],[h*.88,.2*w,.24*w,z+.28,top],[h*.69,.37*w,.485*w,z+.61,top]],10,(p,a,k)=>{if(k===2)p[1]+=h*(.09*sin(a*4+j)+.07*cos(a*3))})
  };
  // A bank of cloud in the gully, below the ridgeline and behind
  // Usup's trajectory. Its top edge is irregular even at low detail.
  const cloud=swatch('Glacial hollow',512,144,(u,v,x,y)=>{
   const curl=noise2(u*12+v*.52,v*4)+.31*noise2(u*37,v*12);
   const k=120+44*curl-75*v+hash(x,y)*3;
   return rgb(k-27,k-9,k+2)
  },3);
  grid(g,'Cloud bank',cloud,86,8,(u,v)=>[138*u-42,-3.2-33*v+1.22*sin(32*u)+1.09*noise2(57*u,3),-26-2.4*cos(u*14)]);
  for(let j=0;j<9;j++)peak(-11+5*j,-16-5*hash(7,j),1+4*hash(4,j),5,j+13);
  const path=swatch('Crushed ice',384,176,(u,v,x,y)=>{
   const k=147+48*noise2(42*u,28*v)+11*sin(41*v+6*noise2(52*u,20*v))+23*hash(x,y);
   return rgb(k-21,k-7,k)
  });
  grid(g,'Scuffed track',path,112,22,(u,v)=>[56*u-13,.004+.039*Math.abs(2*v-1)**4,6*v-3,.5-.5*cos(9*pi*u),v]);
  // A broken parapet leads the eye across the shelf and stops at the drop.
  box(g,rockFace,15,-5,0,56,9.85,6.2);
  box(g,driftPaint,15,-.09,0,56,.18,6);
  for(let j=0;j<23;j++){
   const x=-11+2.36*j;
   const height=.24+.58*hash(j,18);
   box(g,basalt,x,height*.5,-2.12,2.29,height,.67);
   box(g,snowPaint,x,height,-2.1,2.33,.083,.71);
   if(j%3===0){
    box(g,basalt,x-.72,.65,-2,.75,1.3,.84);
    box(g,stone3,x-.72,1.26,-2,.91,.24,.96);
    box(g,snowPaint,x-.72,1.42,-2,.89,.12,.92)
   }
   if(j%4===2){
    rod(g,'Pike',oak,[x,0,-2.3],[x,4.61,-2.3],.06);
    rod(g,'Spear point',bronze,[x,4.55,-2.3],[x,4.97,-2.3],.11,.002);
    grid(g,'Standard',paint(0x781526),7,8,(u,v)=>[x+.78*u-.06*v,4.44-v*(1.8+.56*Math.abs(2*u-1)),-2.25+.11*sin(u*7+v*4)]);
    for(let d of [-1,1])rod(g,'Saltire',bronze,[x+.39-.26*d,4.26,-2.1],[x+.39+.26*d,3.18,-2.1],.022)
   }
   for(let k=0;k<4;k++){
    const a=hash(j,k),X=x+k*.56;
    oval3(g,'Stone',k===2?driftPaint:rockFace,X,-.09,k%2?-1.52-.28*a:1.71+a,.16+.32*a,.13+.29*a,.44,6,3);
    oval3(g,'Wind scoured snow',snowPaint,X,.004,.73*sin(j+k),.19+.44*a,.009,.13*a+.03,6,3)
   }
   oval3(g,'Exposed rock',rockFace,x,-3.7,2.83,1.74,3.72,.53,7,4)
  }
  for(const side of [-1,1]){
   const group=joint(g,'Watch tower',side<0?-6:14,-3,-6.5);
   rod(group,'Tower',stone3,[0,0,0],[0,9,0],2,1.44,8);
   rod(group,'Gallery',basalt,[0,8.72,0],[0,9.28,0],1.47,1.78,8);
   for(let j=0;j<8;j++){
    const a=pi*j/4;
    box(group,basalt,1.48*sin(a),9.54,1.48*cos(a),.77,.6,.49).rotation.y=a;
    box(group,blackIron,1.565*sin(a),6.55,1.565*cos(a),.11,1,.23).rotation.y=a
   }
  }
  return bakeScenery(g)
 }
 function knight(key,x,s,yaw,dt,action={}){
  const a=person(key,x,s,yaw,key==='general'?1.13:1.048,'raider');
  a.speed=action.speed||0;a.stageY=action.y||0;
  a.seize=action.seize||0;
  a.command=action.command||0;
  if(action.speak)talk(a,true,.57);
  a.beat.turn+=action.turn||0;
  animateFigure(a,dt)
 }
 function passArrest(a,dt){
  const {i,u,time:t}=a;
  const run=i===13,air=run?Math.max(0,t-launch):0;
  const x=startX+(run?pace*t:0),y=air*(3.12-4.905*air);
  const angle=i===12?smooth((u-.47)/.5):run?1:0;
  const stride=run?Math.min(t,launch):0;
  const s=.37-.34*angle+.19*sin(stride*1.48);
  const aspect=Math.max(1,H*1.32/W);
  if(i===10)camera(.68,.05,1.23,aspect*(7.21-2.4*smooth(u)),-.06+.29*u,.47,.16);
  if(i===11)camera(-1.69,-.65,1.74,aspect*(2.35-.4*u),-.68+.17*u,.48,.14);
  if(i===12)camera(2.35,.32,1.74-.3*angle,aspect*(1.84+2.36*angle),.42-.52*angle,.47,.13);
  if(run){
   const reveal=smooth((t-6.88)/4.7),drop=smooth(air/1.62);
   camera(x+.41-.88*reveal,s,1.28+.1*sin(t*.94)-.13*reveal-1.34*drop,
    aspect*(4.2+1.17*sin(t*.53)**2+5.84*reveal),-.1+.29*sin(t*.54)-.18*reveal,.459,.152)
  }
  // Reuse the storm sky and distant ridges from the legend, with a
  // separate world origin so the mountains remain distant during the run.
  const sky=keep('passSky',()=>{
   const root=joint(null,'Horizon');highlands(root,'storm');
   // Only the far ridges belong behind the drop. Near hills would cross
   // the moving lens when it swings down past the lip of the cliff.
   const range=root.children[0];
   for(const m of range.children)m.visible=m.userData.ink?.alpine>=3;
   return root
  });
  put(sky,x,-1.6,s);
  render(keep('northCut',northCut));
  if(!run||t<2.4){
   const b=person('badri',0,0,pi-.22);
   b.restrained=true;b.beat.nod=.18-.31*smooth((a.total-2)*.51);
   b.beat.turn=i===10?-.57*smooth(u):i===11?-.53:.72;
   b.beat.lean=.105;animateFigure(b,dt);
   for(const d of [-1,1])knight('escort:'+d,d*.76,.17,pi-d*.72,dt,{seize:d});
   knight('general',-1.83,-.68,-2.06+.28*angle,dt,{speak:i===11||i===12,command:i===11?.76*sin(pi*u):i===12?1:0,turn:.31*angle})
  }
  const runner=person('usupi',x,s,pi-.68+(pi/2+.68)*angle);
  runner.speed=run?pace:0;runner.stageY=y;
  runner.escape=run?{stride,air}:null;
  runner.beat.nod=.07+.1*angle;runner.beat.lean=.045+.25*angle;
  runner.beat.turn=-.57*(1-angle)+.37*sin(stride*1.2);
  animateFigure(runner,dt);
  for(let j=0;j<2;j++){
   const begin=.21+j*.19,base=1.24+j*2.41,cap=lip-2.1+j*1.27;
   const p=run?Math.min(cap,base+(pace-.245-.03*j)*Math.max(0,t-begin)):base;
   const sprint=run&&p<cap&&t>begin;
   const catchup=run?smooth((t-begin)/1.8):0;
   knight('pursuit:'+j,p,1.28-.25*j-(.43+.55*j)*catchup,pi+pi*.5*angle,dt,{speed:sprint?pace-.245-.03*j:0})
  }
  storm(a.total,true,x,s);flush()
 }
 function cliffGaol(){
  const g=joint(null,'Cliff prison');
  for(let j=-9;j<=9;j++){
   const x=j*3.21,z=Math.abs(j)<3?-8:2+2.3*cos(j*3.17),h=16+8*sin(j*4);
   form(g,'Cliff face',rockFace,[[h,1.2,2,z-3,x-2],[7,2.53,4,z,x],[-4,2.34,3.6,z,x-.8],[-11,2.65,4,z+1,x+.82],[-35,3.46,5,z,x]],9,
    (p,a,k)=>{p[1]+=.93*sin(k+j+a*3);p[0]+=.37*cos(5*a+j)})
  }
  box(g,stone3,0,-5,-3.42,16,30,4.4);
  for(let j=-1;j<=1;j++){
   const x=j*4.25;
   box(g,blackIron,x,-1,-1.17,3.6,7,.56);
   arch(g,x,-.95,-.41,1.98);
   if(j!==0)for(let k=-4;k<=4;k++)box(g,steel,x+.36*k,-.14,-.61,.117,5.8,.17);
   for(let k=0;k<3;k++){
    box(g,stone3,x,4.05+2.16*k,-1,4.23,.28,1.7);
    box(g,blackIron,x,5.14+2.16*k,-1.32,.39,1.47,1)
   }
  }
  for(let d of [-1,1]){
   for(let j=0;j<4;j++){
    if(j<2)box(g,stone3,d*(2.15+4.29*j),-7.2,-.6,1.11,17.9,2.9);
    box(g,stone3,d*(1.58+j*1.26),9.84,-1.04,.86,1.25,1.18)
   }
   lamp(g,d*1.77,.04,.95);
   rod(g,'Bridge chain',blackIron,[d*1.73,2.68,.39],[d*1.73,-1.94,9],.086)
  }
  box(g,stone3,0,-2.35,0,14,.63,3.27);
  box(g,wood3,0,-2.35,12,3.6,.47,24);
  for(let j=0;j<6;j++)for(let d of [-1,1]){
   box(g,oak,d*1.74,-1.97,3.4*j+2,.22,2,.22);
   box(g,oak,d*1.74,-1.22,3.4*j+3.7,.15,.17,3.45)
  }
  return bakeScenery(g)
 }
 function vault(){
  const g=joint(null,'The lower dungeon');
  const ash=ink('colchis',635,641,1244,1240,.05,0x70747e),night=paint(0x0c111b);
  // Leave a cutaway on the camera side. Five courses of cells descend
  // into the ravine, with staggered lit windows to indicate the scale.
  for(let j=-5;j<=5;j++){
   const a=j*pi/8,v=joint(g,'Galleries',11.8*sin(a),0,-11.8*cos(a));v.rotation.y=-a;
   box(v,ash,0,0,-.67,5,31,1.2);
   box(v,stone3,-2.27,0,.13,.56,31,1.03);
   for(let k=-2;k<=2;k++){
    const y=k*5.23-2;
    box(v,night,0,y+1.76,.05,3.55,3.83,.25);
    box(v,ash,0,y-.18,.81,4.97,.51,2.45);
    for(let d of [-1,1]){
     box(v,stone3,1.86*d,y+1.53,.37,.36,2.99,.52);
     box(v,stone3,1.53*d,y+3.4,.37,.38,1.52,.52).rotation.z=d*.61;
     box(v,stone3,.62*d,y+4.14,.37,.39,1.48,.52).rotation.z=d*1.21
    }
    for(let m=-3;m<=3;m++)box(v,steel,m*.447,y+1.89,.27,.085,3.8,.11);
    box(v,blackIron,0,y+1.39,.68,4.49,.16,.19);
    if((j+k*2)%3===0){
     lamp(v,1.87,y+1.74,1.01);
     box(v,bronze,1.87,y+1.32,.7,.22,.115,.84)
    }
   }
   if(j%2===0){
    box(v,wood3,0,8.38,5.86,.47,.64,11.86);
    for(const d of [-1,1])rod(v,'Stay',steel,[d*.16,8.31,4.54],[d*.22,3.23,.36],.096);
    rod(v,'Well chain',blackIron,[0,8.2,3.61],[0,-17,3.61],.075)
   }
  }
  for(let d of [-1,1]){
   box(g,stone3,d*6.63,-1.72,.1,3.77,.78,17.74);
   box(g,wood3,d*5.01,-.31,0,.142,.13,17.24);
   for(let j=-3;j<=3;j++)box(g,steel,d*5.04,-.8,j*2.69,.143,1.39,.14);
   lamp(g,4.83*d,.65,-1.7);
   rod(g,'Hoist cable',steel,[d*4.58,7.08,0],[d*4.58,8.3,0],.128);
   rod(g,'Pulley',bronze,[d*4.58,7.22,-.17],[d*4.58,7.22,.17],.41,.41,12)
  }
  box(g,wood3,0,7.82,0,19,.73,.66);
  box(g,stone3,0,-4.74,10.55,16,.7,4);
  box(g,night,0,-16,0,40,1,41);
  return bakeScenery(g)
 }
 function suspension(){
  const g=joint(null,'Shackle chain');
  rod(g,'Manacle',blackIron,[0,-.12,0],[0,.004,0],.083,.081,10);
  for(const y of [-.107,-.015])rod(g,'Cuff',steel,[0,y-.01,0],[0,y+.01,0],.084,.084,10);
  for(let j=0;j<33;j++)link(g,0,.09+.188*j,0,.114,j%2?steel:blackIron).rotation.y=j%2?1.24:-.31;
  return bakeScenery(g)
 }
 function fetters(b){
  const rig=castModels.badri?.actorRig;
  for(const d of [-1,1]){
   const cuff=keep('shackle'+d,suspension);
   // Follow the posed hand, including the breathing and head-lift beats.
   const at=rig?new T.Vector3().setFromMatrixPosition(rig.bones[d===1?'Hand.L':'Hand.R'].matrixWorld).applyMatrix4(rig.stage.matrixWorld):new T.Vector3(d*.78+b.x,1.67,0);
   const delta=new T.Vector3(4.58*d,7.19,0).sub(at);
   cuff.scale.y=delta.length()/6.21;cuff.position.copy(at);
   cuff.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());render(cuff)
  }
 }
 function prison(a,dt){
  const {i,u,time:t}=a,first=i===14;
  const aspect=Math.max(1,H*1.22/W);
  if(first&&t<4.47){
   const v=smooth(t/4.54);
   camera(-.66+v*.66,0,1.57-2*v,(24-17.51*v)*aspect,-.38+.38*v,.45,.236);
   render(keep('face',cliffGaol));
   const gate=keep('portcullis',()=>{
    const g=joint(null,'Portcullis');
    for(let j=-4;j<=4;j++){
     box(g,blackIron,.37*j,2.65,0,.139,5.24,.19);
     rod(g,'Spike',steel,[.37*j,0,0],[.37*j,.47,0],.006,.126,6)
    }
    for(let j=0;j<4;j++)box(g,steel,0,.72+1.11*j,0,3.39,.157,.16);
    return bakeScenery(g)
   });
   put(gate,0,-2.01+3.82*(1-smooth((t-3.46)/.75)),.28);
   for(let d of [-1,1]){
    knight('bridge:'+d,2.67*d,-1.01,pi-d*.23,dt,{y:-2.03});
    fire(d*1.77,-.95,.1,.76)
   }
   storm(a.total,true);flush();return
  }
  if(first){
   const pull=smooth((t-5.7)/7.2);
   camera(0,0,1.52-.52*pull,aspect*(1.83+13.31*pull),-.38+.59*pull,.49-.054*pull,.28)
  }else if(i===167)camera(0,0,1.47,aspect*(1.88-.52*smooth(u)),.24-.34*u,.463,.18);
  else camera(5.65,1.12,.36,aspect*(2.54+.91*u),.54+.14*u,.46,.23);
  render(keep('gaol',vault));
  for(const d of [-1,1]){
   fire(d*4.83,1.7,.76,.68);
   knight(d>0?'general':'guard',d*5.65,1.12,d>0?1.93:-1.91,dt,{y:-1.33,speak:d>0&&i===168})
  }
  const b=person('badri',.048*sin(a.total*1.82),0,pi);
  b.captive=true;b.stageY=-.48+.018*cos(a.total*1.82);
  talk(b,i===167,.52);
  b.beat.lean=.26;b.beat.nod=first?.33-.44*smooth((t-4.7)/2.44):-.53+.59*smooth((a.total-2.39)/3);
  b.beat.turn=first?-.1:.61;
  animateFigure(b,dt);fetters(b);flush()
 }
 function ledge(a,dt){
  const {i,u}=a,intro=i===0;
  const seated=i>=10;
  if(intro){
   if(u<.61)camera(.41,2.2,2.52,5.85-1.28*smooth(u/.61),.69-.25*u,.47,.12);
   else camera(-.02,2.17,3.24,1.61-.32*u,.54-.21*u,.46,.12)
   }else if(i===9&&u<.255)camera(-1.02,2.18,2.39,1.81-.68*u,-.12,.47,.13);
  else if(i===9&&u<.52)camera(.93,2.02,2.37,2.13-.95*u,.08,.47,.14);
  else if(i===9&&u<.75)camera(0,2.02,2.67,2.42-.5*u,-.19,.5,.15);
  else if(i===176)camera(.11,1.66,2.76+.58*smooth(u),7.3+4.84*smooth(u),-.34+.51*smooth(u),.55,.156);
  else if(i===9&&a.time>=9.62){
   const drift=smooth((a.time-9.62)/1.38);
   camera(spur.x-.03,spur.s,spur.y+.744,3.54-.30*drift,2.42-.123*drift,.464,.064)
  }
  else if(i===9)camera(.04,1.5,2.71,8.67-.77*u,-.19,.5,.18);
  else if([5,7,165,166].includes(i))camera(-.035,seated?2.16:1.47,seated?3.27:3.96,1.58-.19*u,i===7?-.34:.42,.445,.12);
  else camera(0,1.48,2.43,7.09-.56*smooth(u),i===6?.36:-.27,.51,.21);
  if(i===9&&u<.82){
   const impact=u*3.8-.57,age=impact-floor(impact);
   if(impact>=0&&age<.19)cam.hz+=H*.009*sin(age*44)*(1-age/.19)**2
  }
  render(keep('prison',overlook));
  const titan=amiraniStage.draw(a);
  if(i===9)sealBlows(a,titan);
  if(i===0||i===165){
   const weight=sin(pi*smooth((u-.14)/.56));
   if(weight>.6&&!a.mark){a.mark=1;guardianChapter.impact('chain',.45);noise(.5,.164,89)}
  }
  fire(-2.52,1.04,1.91,1.08);
  if(i>=4&&i<=9){
   for(let j=0;j<3;j++){
    const b=person('smith:'+j,[-1.57,1.75,-2.47][j],[1.64,1.68,.04][j],[-.79,.91,.04][j],.93+j*.027,'raider');
    b.stageY=1.093;b.mask=j;
    if(i===9){
     const work=sin(pi*clamp((u*3.8-j)/.88,0,1));
     b.angle+=(j===0?.214:-.174)*work;b.beat.lean+=.057*work
    }
    const cycle=i===9?u*3.8-j:.5+.26*sin(a.total*2+j);
    b.hammer=smooth((cycle+.11)*2.05)*(1-smooth((cycle-.42)*6));
    talk(b,i===4+j*2);b.beat.lean+=.15*(1-b.hammer);b.beat.nod+=j===2?.31:.11;
    if(i===9){
     const recoil=clamp((cycle-.57)*4,0,1);
     b.beat.lean-=.15*sin(pi*recoil);b.beat.turn+=.23*smooth(recoil)
    }
    animateFigure(b,dt)
   }
  }
  if(i===0||i===9||i===165||i===176){
   const strength=i===9?.67:1;
   const shale=keep('scree',()=>{const g=joint(null,'Loose rock');for(let j=0;j<21;j++)oval3(g,'Flint',rockFace,0,0,0,.091,.06,.073,5,3);return g});
   shale.children.forEach((o,j)=>{
    const f=(a.total*.46+hash(j,1))%1;
    o.position.set((j%2?1:-1)*(1.67+1.17*hash(4,j)+f),4.91-6.86*f*f,-3.29+2.41*f);
    o.rotation.set(8*f,j,4*f);o.scale.setScalar(strength*(.19+.77*hash(j,7))*sin(pi*f))
   });render(shale)
  }
  put(keep('eyrie',eyrie),spur.x,spur.y,spur.s);
  if(intro||i>=10||i===9&&a.time>7.23)sentinel(a);
  storm(a.total);flush()
 }
 function bankedFire(cold=false){
  const g=joint(null,'Hearth'),ash=paint(0x58504a),char=ink('soils',644,648,1222,1196,.025,0x4e3934);
  box(g,flag,0,-.12,0,8,.225,6);
  const soot=ink('colchis',649,656,1218,1213,.02,0x514541);
  box(g,soot,0,1.51,-1.08,4.7,4,.39);
  vault(g,0,.966,-.392,1.126,.295,flag);
  for(const d of [-1,1]){
   const x=d*1.736;
   box(g,chestnut,x,.676,-.089,.733,1.382,.52);
   box(g,inkwood,x,1.385,-.09,.811,.086,.596);
   candle(g,x,1.43,-.116,.234,cold);vessel(g,x-.214*d,1.43,-.162,.339);
   for(let j=0;j<3;j++)box(g,oak,x,.246+.39*j,.198,.665,.334,.082)
  }
  for(let n=0;n<3;n++)vessel(g,.77+n*.269,0,.43+.22*n,.29+.164*n);
  box(g,chestnut,0,1.98,-.461,3.13,.153,.513);
  for(const d of [-1,1])candle(g,.87*d,2.06,-.369,.229,cold);
  seal(g,0,2.397,-.811,2.33);
  for(let k=0;k<8;k++)for(let j=-5;j<=5;j++){
   const x=(j+.5*(k%2))*.392;
   box(g,Math.abs(x)<.82?soot:stone3,x,k*.19+.09,-.63+.012*sin(j+7*k),.39,.187,.227)
  }
  for(let v of [-1,1])for(let n=0;n<5;n++)box(g,stone3,v*1.06,.098+n*.192,-.416,.286,.188,.29);
  box(g,inkwood,0,1.03,-.29,2.36,.18,.51);
  oval3(g,'Bed',ash,0,.008,0,.54,.083,.39,25,7);
  for(let j=0;j<19;j++){
   const a=2*pi*j/19;
   oval3(g,'Hearthstone',j%2?stone3:soot,.58*cos(a),.029,.43*sin(a),.127,.091+.019*sin(j*2),.094,9,6,(p,a,n)=>{p[1]+=.009*sin(a*3+n*1.7+j);p[0]+=.015*cos(a*3+j)})
  }
  const ember=cold?[0x433e39,0x685f54,0x766e66,0x463f3f,0x362d2a,0x514a48,0x625d5a,0x36322f].map(t=>paint(t)):[0x483331,0x39282a,0x625454,0x923823,0xd8450f,0xe63a0b,0xff9225,0x1e191a].map(t=>paint(t));
  for(let j=0;j<175;j++){
   const r=Math.sqrt((j+.4)/175),x=.48*r*cos(2.4*j),z=.34*r*sin(2.4*j);
   const y=.068+.062*(1-r)+.009*sin(j*7),l=.023+.014*cos(4*j);
   oval3(g,'Cinder',ember[r>.74?j%3:j%8],x,y,z,l*1.37,.014+l*.36,.023+.007*cos(j),7,4,(p,a,n)=>{p[0]+=.006*cos(5*a+n+j);p[1]+=.006*sin(3*a+j)})
  }
  for(const [x,y,z,yaw,roll,len,r] of [[0,.143,.153,-.12,-.04,.76,.055],[-.026,.16,-.11,.17,.084,.78,.069],[.208,.199,.015,-.95,.13,.42,.046]]){
   const log=joint(g,'Split oak',x,y,z);log.rotation.set(0,yaw,roll);
   rod(log,'Core',cold?char:paint(0xa22e08),[-len*.482,0,0],[len*.482,0,0],r*.985,r*.981,17);
   for(let k=0;k<13;k++){
    const a=k*.483;
    const count=2+k%3,edge=i=>len*(i/count-.5+(i>0&&i<count?.103*sin(i*7.7+k*3):0));
    for(let n=0;n<count;n++){
     const x1=edge(n),x2=edge(n+1)-.003;
     grid(log,'Burnt bark',k%4?char:soot,5,12,(u,v)=>{
      const x=mix(x1,x2,v)+.009*sin(4*u+k)*cos(u*6);
      const b=a+u*.478+.084*sin(x*42+k*.51)+.025*cos(x*105+k),q=r*(1.045+.046*sin(k*4+n+u*6+v*11));
      return [x,q*cos(b),q*sin(b),u,v]
     })
    }
   }
   for(const d of [-1,1])rod(log,'End grain',char,[d*len*.47,0,0],[d*len*.515,0,0],r,r*.98,13)
  }
  form(g,'Clay bowl',paint(0x994733),[[.194,.138,.138,0,.81],[.207,.153,.153,0,.81],[.19,.158,.158,0,.81],[.055,.085,.085,0,.81],[.014,.071,.071,0,.81]],22);
  return bakeScenery(g)
 }
 function embers(fuel){
  if(shot.i===41){
   const remains=keep('extinct',()=>{
    const g=joint(null,'Last coal');
    for(let j=0;j<47;j++){
     const r=.193*Math.sqrt(j/46);
     oval3(g,'Dust',paint([0x413d39,0x594f4b,0x796e64][j%3]),r*cos(j*2.4),.169+.028*hash(j,9),r*.61*sin(j*2.4),.032,.019,.021,7,4)
    }
    oval3(g,'Cold cinder',paint(0x272124),.07,.222,.074,.043,.024,.029,10,6);
    return bakeScenery(g)
   });
   render(remains);return
  }
  const o=keep('heart',()=>{
   const g=joint(null,'Banked coal');
   for(let j=0;j<26;j++){
    const r=.164*Math.sqrt(j/26);
    oval3(g,'Coal',paint([0xf9620b,0x771d0e,0xffbb44,0x3a2723,0xff4e12][j%5]),r*sin(2.4*j),.169+.02*cos(j*7),.6*r*cos(2.4*j),.041,.029,.033,7,4,
     (p,a,n)=>{p[0]+=.008*cos(4*a+j);p[1]+=.006*sin(5*a+n+j)})
   }
   return bakeScenery(g)
  });
  render(o);
  const ash=keep('raked ash',()=>{
   const g=joint(null,'Ash blanket');
   for(let j=0;j<49;j++)oval3(g,'Ash',paint([0x584744,0x383035,0x675c59,0x302322][j%4]),-.26+.52*(j%7)/6,.178+.017*sin(j*6.8),-.088+.026*(j%11),.049,.026,.041,7,4);
   return bakeScenery(g)
  });
  put(ash,-.12*fuel,.018-.101*fuel,0);
  const coal=keep('last coal',()=>{
   const g=joint(null,'Last coal');
   oval3(g,'Cinder',paint(0xb83b0d),0,0,0,.041,.021,.027,10,6);
   oval3(g,'Glow',paint(0xff901c),.005,.007,.008,.023,.014,.019,8,5);
   return bakeScenery(g)
  });
  put(coal,.07,.222-.08*fuel,-.074);
  const sparks=keep('flecks',()=>{const o=joint(null,'Sparks');for(let j=0;j<22;j++)oval3(o,'Spark',paint(j%3?0xff963e:0xffe397),0,0,0,.0018,.005,.002,5,3);return o});
  sparks.children.forEach((m,j)=>{const v=(now*(.52+.105*(j%3))+.618*j)%1;
   m.position.set(.19*sin(j*3)+.047*sin(j+9*v)+.114*v,.18+(.28+.31*fuel)*v,.11*cos(7*j+v));
   m.scale.setScalar((.21+fuel)*sin(pi*v));m.rotation.z=.38*sin(v*11+j)
  });render(sparks)
 }
 function smoke(x,y,z,k,alpha){
  if(!gpu&&!ctx.createRadialGradient)return;
  for(let j=0;j<9;j++){
   const v=(now*.24+j/9)%1;
   const X=x-viewX+k*(v*v*.48+.09*sin(v*9+now*2)),S=-z-viewS+k*.061*cos(j+v*13);
   const d=X*V+S*U;if(d<.28)continue;
   const f=F/d,r=k*f*(.086+.25*v),px=W*.5+f*(X*U-S*V),py=cam.hz+f*(cam.y-y-v*k*1.06);
   fireLayer({x:px,y:py,d},r,(dist,draw)=>fireGlow(draw,dist,px,py,r,0xc3bfba,alpha*sin(pi*v)))
  }
  gpu?.flushFire?.(false,false,true)
 }
 function plume(fuel,ox=0,oy=0,oz=0,k=1){
  if(!gpu&&!ctx.createRadialGradient)return;
  const t=now,flicker=.94+.04*sin(t*12)+.06*cos(17*t);
  const screen=(x,y,z)=>{
   x=ox+k*x;y=oy+k*y;z=oz+k*z;
   const d=(x-viewX)*V+(-z-viewS)*U,f=F/d;
   return {x:W*.5+f*((x-viewX)*U-(-z-viewS)*V),y:cam.hz+f*(cam.y-y),d,f:f*k}
  };
  const p=screen(.024,.22,.06);
  if(p.d<.2||p.x<-.8*p.f||p.x>W+.8*p.f)return;
  if(gpu?.shimmer&&fuel>.2)gpu.shimmer(p.x,p.y-p.f*.21,p.f*.221,p.d,t,.56*fuel);
  if(!gpu){ctx.save();ctx.globalCompositeOperation='lighter'}
  fireLayer(p,.7*p.f,(d,draw)=>{
   fireGlow(draw,d,p.x,p.y,.61*p.f,0xff5718,(.15+.31*fuel)*flicker);
   fireGlow(draw,d,p.x,p.y,.245*p.f,0xff6f0c,.42*flicker)
  });
  for(let i=0;i<7;i++){
   const x=.03+.061*(i-3),z=.084*cos(i*2.26),q=screen(x,.163+.014*cos(i*4),z),f=q.f;
   if(q.d<.15)continue;
   const amount=Math.pow(fuel,.83)*(.84-.16*Math.abs(i-3));
   const h=(.047+(.394+.074*cos(t*8.2+i*3)+.049*sin(t*13.3+i*5))*amount)*f,w=f*(.016+.088*amount);
   fireLayer(q,Math.max(h*1.1,w*2),(d,draw)=>{
    if(draw){
     draw(q.x,q.y-h*.49,w,.54*h,d,0xffd282,.89,5,t+i*1.514);
     draw(q.x,q.y,.121*f,.065*f,d,0xff6a0a,.52*flicker)
    }else{
     ctx.translate(q.x,q.y);
     for(let l=0;l<3;l++){
      const scale=1-.275*l,grad=ctx.createLinearGradient(0,0,0,-h*scale);
      grad.addColorStop(0,l?'#fff5b0':'#ffd069');grad.addColorStop(.34,l?'#ffb332':'#fa6811');grad.addColorStop(1,'rgba(235,50,0,0)');
      ctx.globalAlpha=.63;ctx.fillStyle=grad;ctx.beginPath();
      for(const side of [-1,1])for(let j=0;j<=18;j++){
       const v=side===1?j/18:1-j/18,drift=sin(7*t+i*4-9*v+l*.4)*.28*v+v*v*.29;
       ctx.lineTo(w*(drift+side*.52*scale*(1-v)*(.97+.2*sin(v*14+t*9+i))),-h*v*scale)
      }
      ctx.fill()
     }
    }
   })
  }
  if(!gpu)ctx.restore();else gpu.flushFire?.();
  if(k>=1&&fuel>.13)smoke(ox,oy+.39*k,oz,k,.095)

 }
 // Match the two fires on the last bright coal. Keep all arms on the actors.
 function coalShot(u){
  const v=smooth(u);
  camera(.015+.043*v,0,.452-.084*v,1.04-.27*v,.12-.29*v,.3,.29)
 }
 function memoryScene(a,dt){
  const t=a.time,fuel=1-.66*smooth((t-7.3)/3.1)-.34*smooth((t-11)/4.4);
  if(t<20.7){
   if(t<4.4)camera(.02,0,.343,.81+.097*t,.18,.39,.33);
   else if(t<8.65){
    const v=smooth((t-4.4)/4.25);
    camera(-.51,-.31,.84-.14*v,3.21-.67*v,-.55+.127*v,.45,.31)
   }
   else if(t<12.4)coalShot((t-8.65)/3.75);
   else if(t<14.22)camera(-.47,-.24,.81,3.43-.057*(t-12),-.64+.022*(t-12),.45,.34);
   else if(t<16.93)camera(-.61,-.71,1.019,.88-.047*(t-14.22),.47,.465,.17);
   else camera(-.973,-.53,1.31,.978-.041*(t-16.93),-.93,.454,.15);
   render(keep('hearth',bankedFire));embers(fuel);
   if((t>=4.4&&t<8.65)||t>=12.4){
    render(keep('chamber',()=>room(false,true)));
    vista();dust(t);
    const m=person('grandmother',-1.18,-.54,-1.22,.94),k=person('child',-.56,-.74,-.29,.6);
    const look=smooth((t-12.86)/1.69),answer=smooth((t-16.42)/1.27);
    m.kneel=.98;m.stageY=.118;m.beat.lean=.22;m.beat.reach=.39;m.beat.nod=.22+.052*answer;
    m.beat.turn=-.62*answer+.06*sin(2*t);
    m.worry=answer*.72;k.worry=.62*look;
    m.tend=sin(pi*smooth((t-4.9)/3.8));m.soothe=smooth((t-12.63)/2.78);
    m.beat.lean+=.167*m.tend;m.beat.turn+=.31*m.soothe;
    k.warm=1-look;k.beat.lean+=.089*k.warm;
    k.beat.lift+=.12*sin(3*t)*k.warm;
    k.beat.lean+=.07*(1-look);
    // The quotation ends before the narrator resumes with 'she said'.
    const syllable=(centre,duration)=>Math.exp(-(((t-centre)/duration)**2));
    m.beat.speech=.64*syllable(17.63,.12)+.57*syllable(17.84,.085)+.42*syllable(18.02,.085)+.71*syllable(18.23,.12);
    k.kneel=.58;k.stageY=.087;k.angle=mix(4.69,2.06,look);k.beat.nod=.23-.62*look;k.beat.turn=.22*look+.41*smooth((t-19.5)*.94);
    k.beat.speech=(.42+.22*sin(16*t))*smooth((t-13.41)*6)*(1-smooth((t-15.36)*4));
    animateFigure(m,dt);animateFigure(k,dt)
   }
  }else if(t<25.5){
   camera(0,3.1,1.82,2.64-1.29*smooth((t-20.7)/4.8),.035,.559+.018*smooth((t-20.7)/4.8),.17);
   render(keep('wall',()=>room(false)));
   vista();
   const flight=(t-20.7)/4.8;
   if(flight>.31)sentinel(a);
   for(let d of [-1,1]){
    const shutter=keep('shutter'+d,()=>{const g=joint(null,'Shutter');for(let j=0;j<5;j++)box(g,oak,d*(j+.5)*.171,0,0,.167,1.82,.085);
     for(let y of [-.64,.64]){
      box(g,wood3,.43*d,y,.056,.86,.104,.08);
      box(g,blackIron,.199*d,y,.101,.395,.06,.014);
      for(let k=0;k<3;k++)oval3(g,'Stud',bronze,d*(.081+.106*k),y,.116,.013,.012,.012,6,4)
     }
     return bakeScenery(g)});
    shutter.rotation.y=d*1.76*smooth((t-20.82)*.65);put(shutter,-d*.86,1.95,3.12)
   }
  }else{
   camera(.16,6.48,2.28,14.51-1.18*(t-25.5),.052-.022*(t-25.5),.609,.238);
   render(keep('village',()=>mountain()));
   winterLife(t,dt);storm(t)
  }
  flush();if(t<20.7)plume(fuel)
 }
 function winterLife(t,dt){
  for(let j=0;j<2;j++){
   const s=4.7+1.26*j+(t-25.5)*.56,x=lane(s)+.44*(j?1:-1);
   const a=person('villager:wood'+j,x,s,.085,.91+.05*j);
   a.stageY=hill(x,s)+.143;a.speed=.64;a.beat.lean=.186;
   a.beat.turn=.27*sin((t-25.5)*1.7+j*2.5);a.beat.nod=.09+.045*sin(t*4+j);animateFigure(a,dt)
  }
 }
 // Reveal the same towers from above, with the bird crossing in front of the peak.
 function origin(a,dt){
  const {i,u,time:t}=a,lit=i===3;
  if(i<0)return memoryScene(a,dt);
  if(i===0||i>=4)return ledge(a,dt);
  {
   if(i===1||i===2)camera(1.24,1.4,i===1?.56:1.83,i===1?5.7-u:3.8+.66*u,-.52+.27*u,i===1?.66:.43,.17);
   if(i===3)camera(.01,0,1.32,5.72+.79*smooth(u),.26-.19*smooth(u),.468,.19);
   render(keep('village',()=>mountain()));
   const m=person('mother',-1.26,.08,-2.06,.95),kid=person('child',-.59,.28,-2.63,.62);
   m.beat.lean=.29;m.beat.reach=.83;m.beat.nod=.36;kid.beat.lift=.78;kid.beat.lean=.13;kid.beat.nod=.3;
   animateFigure(m,dt);animateFigure(kid,dt);
   if(i){
    const {hand}=amiraniStage.draw(a);
    if(i>=2){
     const taper=keep('taper',()=>{
      const g=joint(null,'Stolen fire');
      rod(g,'Shaft',oak,[0,-.18,0],[0,.47,0],.034,.045);
      rod(g,'Pitch',blackIron,[0,.36,0],[0,.51,0],.056,.069);
      guardianArt.flame(g,0,.5,0,.65);return g
     });
     // Keep his grip on the wood as he touches the flame to the hearth.
     const drop=lit?smooth(u*2.75):0;
     const tip=new T.Vector3(-hand.x,.28-hand.y,-hand.z);
     const axis=new T.Vector3(0,1,0);
     const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),.24);
     taper.quaternion.copy(tilt).slerp(new T.Quaternion().setFromUnitVectors(axis,tip.clone().normalize()),drop);
     taper.scale.y=mix(1.45,tip.length()/.52,drop);
     put(taper,hand.x,hand.y,-hand.z)
    }
    const brazier=keep('brazier',()=>{const g=joint(null,'Golden brazier');rod(g,'Base',bronze,[0,0,0],[0,1.21,0],.41,.16);rod(g,'Bowl',gold,[0,1,0],[0,1.43,0],.16,.58);return g});
    put(brazier,1.09,0,2.06);fire(1.09,2.06,1.41,1.44)
   }
   if(lit){
    for(let j=0;j<2;j++){
     const v=smooth((u-.23-.18*j)*2),n=person('villager:'+j,-.32+j*.96-2.74*v,1.6+j*.85+.57*v,1.89-.51*v,.91+.065*j);
     n.speed=v>0&&v<1?1.9:0;n.beat.lift=.71;animateFigure(n,dt);
    }
    fire(0,0,.21,1.8*smooth((u-.28)*4.4));}
  }
  storm(a.total);flush()
 }
 function warning(){
  const g=joint(null,'A warning'),fold=joint(g,'Fold');
  // Lettering is a material on two hinged leaves in the room.
  const paper=paint(0xcdab73);
  if(!textures.badri){
   const c=document.createElement('canvas');c.width=1024;c.height=640;
   const pen=c.getContext('2d');
   if(pen?.fillText){
    pen.fillStyle='#e4bf83';pen.fillRect(0,0,1024,640);
    for(let j=0;j<3900;j++){pen.fillStyle='rgba(106,58,31,.08)';pen.fillRect(512+511*sin(13*j),320+319*cos(j*7),j%18,1+j%3)}
    pen.fillStyle='rgba(121,68,39,.13)';pen.fillRect(0,318,1024,4);
    pen.fillStyle='#2e1e15';pen.font='650 40px Kartuli, Georgia, serif';
    // Keep the text clear of the fold and the bronze seal.
    badriLetter.forEach((line,j)=>pen.fillText(line,j===4?516:51,[102,196,289,413,531][j],920));
    textures.badri={w:1024,h:640,data:new Uint32Array(pen.getImageData(0,0,1024,640).data.buffer)};atlasSize.badri=[1024,640]
   }
  }
  const mat=textures.badri?ink('badri',0,0,1023,639):paper;
  for(let j=0;j<2;j++)grid(j?g:fold,'Paper',mat,14,4,(u,v)=>[(u-.5)*.29,.002+.003*cos(8*u)*(v+j)*.5,(j+v-1)*.0925,u,(v+j)*.5]);
  oval3(g,'Wax',paint(0x732b1c),.109,.008,.066,.021,.006,.022);
  link(g,.109,.014,.066,.014,bronze).rotation.x=pi/2;
  // The counterfeit seal has a broken tine. Keep the signature intact.
  const trace=joint(g,'Countermark',.109,.016,.066);
  for(const d of [-1,1])rod(trace,'Impression',blackIron,[0,0,.009],[d*.007,0,d<0?-.003:-.009],.0017,.0017,5);
  rod(trace,'Impression',blackIron,[0,0,.008],[0,0,-.009],.0015,.0015,5);
  return g
 }
 // The last stretch on foot. The pass has its own ground and weather so
 // the golden-hour ridge and the player's horse never move during this shot.
 function snowRoad(wide=false){
  const g=joint(null,'Snow pass'),land=joint(null,'Moraine');
  highlands(g,'pine');
  const snow=swatch('Powder',384,384,(u,v,x,y)=>{
   const b=190+37*noise2(22*u,42*v)+7*hash(x,y)+9*sin(37*u+9*v+3*noise2(20*u,10*v));
   return rgb(b-10,b,b+10)
  });
  // Keep the two walking lines level, then drop the far lip into the valley.
  const height=(x,s)=>wide?
   .015+smooth((abs(x)-1.34)/3)*(.29+.68*noise2(x*.43,s*.32))
    +smooth((abs(x)-4)/11)*(1.65+2.9*noise2(x*.18,s*.15)+1.31*sin(s*.26+x*.12))
    -4.1*smooth((s-16)/13):
   .015+smooth((abs(x)-1.12)/2.4)*(.15+noise2(x*.47,s*.32)*.47)
    +smooth((abs(x)-3)/6)*(.8+1.55*noise2(x*.25,s*.21))+2.1*smooth((s-7)/12);
  grid(land,'Windblown snow',snow,96,140,(u,v)=>{
   const x=wide?u*54-27:u*32-16,s=wide?v*52-21:v*40-16;
   return [x,height(x,s),-s,u,v]
  },true);
  for(let j=0;j<64;j++){
   const d=j%2?1:-1,s=-12+hash(j,47)*34;
   const x=wide?d*(5.2+hash(j,32)*13)+(s<1?-2:0):d*((d<0&&s<5?6.2:3.9)+hash(j,32)*9.3);
   if(wide&&s>11&&x>-11&&x<19)continue;
   const base=height(x,s)-.46,h=(3.1+hash(j,17)*5.9)*(wide?.8-.45*smooth((s-2)/19):1);
   pine(land,x,base,-s,h,j);
   // Break the outline of each tier with drooping, snow-loaded tips.
   if(Math.abs(x)<10)for(let k=0;k<19;k++){
    const a=k*2.4+j,r=h*(.19-.007*k)*(.83+.37*hash(k,j));
    const X=x+sin(a)*r,Z=-s+cos(a)*r,Y=base+h*(.17+.033*k);
    const root=[x,Y+.13*h,-s],end=[X,Y-.034*h,Z];
    rod(land,'Fir spray',paint(k%2?0x1a3436:0x23383c),root,end,r*.53,.012,5);
    if(k%4)rod(land,'Rime',driftPaint,[x,Y+.165*h,-s],[X,Y-.011*h,Z],r*.45,.008,5)
   }
  }
  for(let j=0;j<76;j++){
   const s=-11+23*hash(j,72),d=j%2?1:-1;
   if(d<0&&s<3)continue;
   const x=d*(1.73+4.5*hash(j,56)),y=height(x,s),r=.12+.71*hash(j,67);
   oval3(land,'Slaty outcrop',rockFace,x,y-.29*r,-s,r,.75*r,r*1.4,8,4);
   oval3(land,'Snow cap',snowPaint,x-.06*r,y+.18*r,-s,.99*r,.39*r,1.36*r,9,4)
  }
  // A pair of foothill towers flank the saddle in the last reverse angle.
  const towers=wide?[[14.4,18,5.9,1.94],[17.4,19,4.55,1.55]]:[[-3.6,16,6.4,2.13],[3.6,20,5,1.87]];
  for(const [x,s,h,w] of towers){
   const y=height(x,s)-1;
   const tower=joint(land,'Watchtower',x,y,-s);
   tower.rotation.y=x*.056;
   block3(tower,'Masonry',stone3,0,h/2,0,w,h,w,.84);
   box(tower,timber,0,h-.31,0,w,.55,w);
   block3(tower,'Snow roof',snowPaint,0,h+.2,0,w*1.18,.54,w*1.18,.18);
   for(const d of [-1,0,1])box(tower,blackIron,d*w*.31,h-.31,w*.501,.2,.39,.04);
   for(const d of [-1,1])box(tower,d<0?blackIron:{...paint(0xffc06a),alpine:7},0,h*.62+d*.94,w*.49,.14,.42,.12)
  }
  if(!wide)for(const [x,s] of [[-6,12],[1.6,17],[6.4,15]]){
   const house=joint(land,'Roof',x,height(x,s)-.45,-s);
   house.rotation.y=.23*x;house.scale.setScalar(.63);chalet(house,5)
  }
  for(let j=0;j<8;j++){
   const s=2*j-1,x=2.12+.18*sin(j),y=height(x,s);
   box(land,timber,x,y+.29,-s,.14,1.05,.14);
   box(land,snowPaint,x,y+.84,-s,.18,.07,.18);
   if(j===7)break;
   const X=2.12+.18*sin(j+1);
   rod(land,'Way rail',oak,[x,y+.59,-s],[X,height(X,s+2)+.59,-s-2],.055,.062,6)
  }
  g.add(bakeScenery(land));return g
 }
 // Project world-space snow through the same lens as both actors. The
 // depth-tested sprite pass batches the flakes, spindrift and visible breath.
 function squall(t,gust,rig,h){
  if(!gpu&&!ctx.createRadialGradient)return;
  if(!gpu)ctx.save();
  const budget=sceneBudget('particles'),n=(gpu?[1300,2200,3100,4000]:[390,520,660,800])[budget];
  function puff(x,y,s,size,alpha,flake=false){
   const dx=x-viewX,ds=s-viewS,d=dx*V+ds*U;
   if(d<.42)return;
   const f=F/d,r=clamp(size*f,1.1,flake?H*.021:H*.64);
   const px=W*.5+f*(dx*U-ds*V),py=cam.hz+f*(cam.y-y);
   if(px< -r||px>W+r||py< -r||py>H+r)return;
   if(gpu)gpu.fireSprite(px,py,r,flake?r*1.18:r,d,0xe4f3ff,alpha,flake&&d>1.5?4:0,t);
   else if(flake){
    if(depth[(py|0)*W+(px|0)]>1/d)return;
    ctx.globalAlpha=alpha;ctx.fillStyle='#e4f3ff';
    if(r<1.6)ctx.fillRect(px,py,r,r);
    else{
     if(d<1.5){
      const blur=ctx.createRadialGradient(px,py,0,px,py,r);
      blur.addColorStop(0,'#e4f3ff');blur.addColorStop(1,'#e4f3ff00');
      ctx.fillStyle=blur;ctx.fillRect(px-r,py-r,2*r,2*r)
     }else{
      ctx.beginPath();ctx.ellipse(px,py,r*.44,r*.68,-.54,0,2*pi);ctx.fill()
     }
    }
   }else fireLayer({x:px,y:py,d},r,(z,draw)=>fireGlow(draw,z,px,py,r,0xd9ebfc,alpha))
  }
  for(let j=0;j<24;j++){
   const age=(j*.618+t*.17)%1;
   puff(10-age*20,.33+.51*hash(j,5),hash(j,8)*14+1,1.9+2.5*age,(.18+.19*gust)*sin(pi*age))
  }
  for(const head of [h.head,rig.head]){
   const muzzle=head===h.head,p=new T.Vector3(0,muzzle?-.47:.074,muzzle?.165:.185).applyMatrix4(head.matrixWorld);
   for(let j=0;j<7;j++){
    const v=(t+(muzzle?.12:1.65)-j*.072+3)%3;
    if(v<1)puff(p.x-.36*v,p.y+.28*v,-p.z+.02+.36*v,.057+.31*v,.22*sin(pi*v))
   }
  }
  for(let j=0;j<n;j++){
   const drift=t*(1.82+hash(j,7))-.53*cos(2.14*t)+.17*sin(j+4*t);
   const x=(hash(j,1)*16+48-drift)%16-8;
   const y=5.7-(6*hash(j,2)+t*(1.08+hash(j,3)))%6;
   const s=hash(j,4)*20-10+.35*sin(t+j)-t*.35;
   puff(x,y,s,.007+.021*hash(j,5),.43+.46*hash(j,6),true)
  }
  // Near-camera snow crosses the lens even on the low, tightly framed insert.
  const close=(gpu?[104,162,216,260]:[57,76,94,110])[budget]*(t<5.9?1:.27);
  for(let j=0;j<close;j++){
   const d=.69+hash(j,14)*(t<2.05?1.48:3.55);
   const k=.58+hash(j,15)*.57;
   const across=(hash(j,16)+32-k*((.46*U+.21*V)*t-.045*cos(2.14*t))+.022*sin(j+t*3))%1;
   const down=(hash(j,17)+t*k*.68)%1;
   const lateral=1.14*W*(across-.5)*d/F;
   const y=cam.y+(cam.hz-H*(down*1.14-.07))*d/F;
   if(y<.04)continue;
   puff(viewX+V*d+U*lateral,y,viewS+U*d-V*lateral,
    (.0029+.008*hash(j,23))*(d<1.5?1.6:1),.33+.54*hash(j,24),true)
  }
  if(gpu)gpu.flushFire(false,false,true);else ctx.restore()
 }
 function crossing(a,dt){
  const t=a.time,pace=1.19,s=-6+t*pace,x=-.52,hx=.59,hs=s-1.91;
  const gust=.71+.26*sin(2.14*t)+.17*sin(4.8*t);
  const aspect=max(1,1.32*H/W);
  // Boot and hoof insert, lateral tracking shot, then a widening view uphill.
  if(t<2.05)camera(.03,s-.67,.32,2.32*aspect,1.69-.12*t,.54,.13);
  else if(t<5.9){
   const v=(t-2.05)/3.85;
   camera(.07,s-1.04,1.06+.24*v,4.65*aspect,1.79-.36*smooth(v),.5,.15)
  }else{
   // The actors keep walking on the same clock through the reverse cut.
   const v=smooth((t-5.9)/10.5);
   camera(.38,s-.86,4.15+2.04*v,(17.6+6.6*v)*aspect,.215-.16*v,.44-.026*v,.12)
  }
  render(t<5.9?keep('snowRoad',snowRoad):keep('longPass',()=>snowRoad(true)));
  const hero=person('hero',x,s,0),h=keep('ledHorse',()=>ridingHorse());
  const length=walkStride(walkerBuild.ediseu,pace),step=t*pace/length;
  const cycle=t*pace/(horseStride(pace)*pace/1.95);
  Object.assign(hero,{speed:pace,walkSpeed:pace,gait:pace,walkPhase:step*2*pi,rainScene:true,passWind:gust});
  Object.assign(hero.beat,{lean:.094+.071*gust,nod:.15+.038*cos(step*4*pi)-.26*smooth((t-4.4)/1.4),
   turn:-.48*sin(pi*smooth((t-2.55)/1.93))});
  Object.assign(footprints[planted++],{x:hx,s:hs,y:0});
  horsePose(h,2*pi*cycle,pace,t);
  h.g.rotation.y=pi;h.g.position.set(hx,0,-hs);
  animateFigure(hero,dt);
  const rig=rigs.get(hero);
  h.g.updateMatrixWorld(true);
  reinGrip(h,rig.arms[0].hand.matrixWorld,pace,t);
  drawTree(h.g,true);drawSteed(h);
  // Impressions stay fixed in the road behind each landing.
  const tracks=keep('prints',()=>{
   const g=joint(null,'Trail'),shade=paint(0xa8bac7);
   for(let i=-14;i<38;i++){
    const side=i%2?1:-1;
    const boot=oval3(g,'Boot',shade,x+.132*side,.018,6-length*(i*.5+.24),.077,.005,.151,8,3);
    boot.userData.landing=i*length/(2*pace);
    for(let front of [-1,1]){
     const phase=i*.5+(front>0?.25:0),span=horseStride(pace)*pace/1.95;
     const foot=oval3(g,'Hoof',shade,hx-side*.226,.019,7.91-span*(phase+.285)-front*.598,.082,.006,.091,7,3);
     foot.userData.landing=phase*span/pace
    }
   }
   return g
  });
  for(const o of tracks.children)o.visible=t>=o.userData.landing;
  render(tracks);
  const proximity=t<5.9?1:.32*(1-smooth((t-13)/2.8));
  if(a.bootBeat!==floor(step*2)){
   a.bootBeat=floor(step*2);effect('hp-snow'+a.bootBeat%5,.26*proximity,.85+.06*sin(step*6),-.26)
  }
  if(a.hoofBeat!==floor(cycle*4)){
   a.hoofBeat=floor(cycle*4);effect('hp-snow'+(a.hoofBeat+2)%5,.115*proximity,.62+.04*sin(cycle*3),.28)
  }
  if(t>3.1&&!a.mark){a.mark=1;effect('snort',.34,.91)}
  flush();squall(t,gust,rig,h)
 }
 // The bedding settles under his weight and springs back as he gets up.
 function bedding(){
   const g=joint(null,'Inn bedding');
   box(g,leather,0,.72,0,3.56,.16,1.23);
   // Wool below the armour, with a compressed pillow under the nape.
   box(g,cloth,-.12,.805,-.044,2.49,.016,.907);
   for(const z of [-.462,.373])box(g,trim,-.12,.816,z,2.49,.007,.017);
   oval3(g,'Pillow',paint(0xb4a181),-1,.855,-.04,.424,.136,.405);
   seal(g,1.16,.822,.49).rotation.x=-pi/2;link(g,.94,.817,.49,.06,gold).rotation.x=-pi/2
   return bakeScenery(g)
 }
 // Keep the heel contacts on the mattress through the first lift. As the
 // hips turn, clear the rail, then plant each boot on the rug independently.
 function wakePose(r,a){
  const {t,rise,alert,pivot,look,wipe,press,stand,clasp,bedY}=a.wake;
  const breath=.008*sin(now*2.16),sy=r.body.scale.y;
  const lean=-1.51+1.19*rise+.43*pivot+.10*wipe+.38*press-.13*stand+breath;
  r.body.position.set(0,-.954*sy,0);
  r.body.rotation.set(0,0,0);
  r.torso.position.set(0,.954+.136*cos(lean),.136*sin(lean));
  r.torso.rotation.set(lean,.27*look,.04*clasp);
  r.head.rotation.set(.065+.30*alert-.21*rise-.14*pivot+.19*wipe-.19*press+.035*a.beat.speech,
    -.13-.28*alert+.38*pivot+.86*look,-.04+.063*look,'YXZ');
  r.head.glance(now,.54*look,Math.max(1-alert,wipe));
  r.cloak.visible=rise>.68;r.weapon.mount.visible=false;
  // Unfold the hem across the mattress instead of hanging through it.
  if(r.cloak.visible){
   const geo=r.cloak.geometry,pos=geo.attributes.position;
   const floorY=(bedY-a.stageY)/sy+.954;
   const c=cos(lean),s=sin(lean);
   for(let n=0;n<pos.count;n++){
    const h=r.torso.position.y+pos.getY(n)*c-pos.getZ(n)*s;
    const fold=Math.max(0,floorY-h);
    pos.setY(n,pos.getY(n)+fold*(1-.74*s)/c);
    pos.setZ(n,pos.getZ(n)-.74*fold);
    pos.setX(n,pos.getX(n)*(1+.12*clasp))
   }
   pos.needsUpdate=true;geo.computeVertexNormals()
  }
  for(let j=0;j<2;j++){
   const leg=r.legs[j],bend=(j?.24:.19)+(j?.61:.18)*rise;
   const swing=sin(pi*pivot),drop=smooth((t-1.89-.085*j)/.49);
   const extra=(.019+.125*j+.153*j*rise)*rise;
   // Sagittal offsets of the skinned shin and thigh contribute to
   // both the link lengths and the ankle correction for a level sole.
   const [hip,knee]=jointAngles((.855+a.s)/r.body.scale.z,(a.stageY-.168)/sy,.41431,.39321);
   leg.hip.rotation.set(mix(-pi/2-bend-.27*swing,hip+.03863,drop),0,0);
   leg.knee.rotation.set(mix(2*bend+.23+extra,knee-.0717,drop),0,0);
   leg.ankle.rotation.set(mix(-bend-.144-extra,-hip-knee+.03307,drop),(j?.14:-.14)*(1-drop),0)
  }
  // Solve both arms in hip coordinates, then move the shoulder rotation
  // back into chest space. The near hand bears weight throughout the push.
  for(const [j,{shoulder,elbow,hand}] of r.arms.entries()){
   const q=r.torso.quaternion;
   const origin=shoulder.position.clone().applyQuaternion(q).add(r.torso.position);
   const target=j?new T.Vector3(.13,.954+.278+.15*rise,.054+.29*rise):
     new T.Vector3(-.346,.954+(bedY+.053-a.stageY)/sy,-.164+.122*pivot);
   if(j){
    target.lerp(new T.Vector3(.23,1.03,.38),pivot);
    const cheek=new T.Vector3(.057+.039*sin(17*t),.11+.038*cos(18*t),.181)
     .applyQuaternion(r.head.quaternion).add(r.head.position).applyQuaternion(q).add(r.torso.position);
    target.lerp(cheek,wipe)
   }
   target.lerp(new T.Vector3(j?.35:-.35,.90,.064),smooth((t-3.13)/.43));
   if(j)target.lerp(new T.Vector3(.144,.455,.199).applyQuaternion(q).add(r.torso.position),clasp);
   const line=target.sub(origin),l=elbow.position.length(),m=hand.position.length();
   const d=clamp(line.length(),abs(l-m)+.001,l+m-.001),along=(l*l-m*m+d*d)/(2*d);
   line.normalize();
   const pole=j?new T.Vector3(.85,.14-1.32*wipe-.47*clasp,-.58+.89*wipe+.57*clasp):new T.Vector3(-.32,.32,-1);
   const upper=pole.addScaledVector(line,-line.dot(pole)).normalize()
    .multiplyScalar(Math.sqrt(max(0,l*l-along*along))).addScaledVector(line,along);
   const lower=line.multiplyScalar(d).sub(upper);
   const armQ=new T.Quaternion().setFromUnitVectors(elbow.position.clone().normalize(),upper.normalize());
   shoulder.quaternion.copy(q).invert().multiply(armQ);
   elbow.quaternion.setFromUnitVectors(hand.position.clone().normalize(),lower.applyQuaternion(armQ.clone().invert()).normalize());
   hand.quaternion.copy(armQ.multiply(elbow.quaternion)).invert()
    .multiply(new T.Quaternion().setFromEuler(new T.Euler(j?-.52-2.36*wipe-1.64*clasp:-pi/2+.87*rise**3+.70*stand,0,j?-.8+.52*wipe:0)))
  }
 }
 // Upstairs at McLaren’s, looking west over Gonio's sea wall. This set
 // shares only the mattress contact surface with the original animation.
 const loftWax=[
  [-2.33,1.06,-.73,.33],[-2.61,1.06,-.88,.19],[-2.58,1.06,-.48,.24],
  [1.17,1.37,-2.85,.34],[.95,1.37,-2.83,.19],
  [-1.43,1.015,-2.96,.27],[2.55,.92,.12,.28],[2.78,.92,.27,.18]
 ];
 function gonioLoft(){
  const g=joint(null,'Gonio · the net loft');
  const boards=ink('mosini',8,32,1010,203,.06,0xf1d6af),straw=ink('mosini',12,386,1010,742,.02,0xddb067);
  const rock=ink('colchis-stone',6,6,622,622,.03,0xb4aca4),brass=paint(0xc89a4b,.57);
  const blue=ink('mantle',161,296,380,493,.02,0x49788d),flax=paint(0xb69b6c),flint=paint(0x2b241e);
  const pole=(a,b,r=.068,m=chestnut)=>rod(g,'Oak',m,a,b,r,r,8);
  // Long boards, a knee wall and a high roof on visible tied trusses.
  for(let i=0;i<26;i++)box(g,i%4?boards:oak,0,-.088,-3.32+.352*i,8.52,.168,.347);
  for(const side of [-1,1]){
   const x=side*4.03;
   box(g,rock,x,.56,.9,.34,1.15,8.43);
   for(let j=0;j<7;j++)box(g,j%2?boards:oak,x,1.32+j*.35,.9,.19,.343,8.58);
   for(let k=0;k<10;k++)box(g,k%3?boards:chestnut,side*(3.91-k*.41),3.52+k*.19,.9,.49,.13,8.73).rotation.z=-side*.43;
   for(let j=0;j<5;j++){
    const z=-3.19+j*2.02;
    box(g,inkwood,side*3.81,1.72,z,.28,3.54,.269);
    pole([side*3.88,3.29,z],[0,5.11,z],.161,inkwood);
    pole([side*3.8,2.03,z],[side*2.53,3.51,z],.107,inkwood)
   }
  }
  for(let j=0;j<5;j++)box(g,inkwood,0,3.39,-3.19+j*2.02,8.04,.26,.24);
  // The square stair door is east of a broad pair of shuttered windows.
  for(const [a,b] of [[-4.12,-2.87],[.38,1.55],[3.21,4.11]]){
   const w=b-a,x=(a+b)/2;
   box(g,rock,x,.63,-3.32,w,1.28,.31);
   for(let i=0;i<8;i++)box(g,i%3?boards:oak,x,1.435+i*.296,-3.32,w,.293,.22)
  }
  box(g,rock,-1.245,.44,-3.32,3.28,.88,.39);
  box(g,chestnut,-1.245,.939,-3.14,3.67,.151,.53);
  box(g,inkwood,-1.245,2.86,-3.16,3.67,.2,.32);
  for(const x of [-2.96,-1.21,.47])box(g,inkwood,x,1.94,-3.129,.143,2.16,.211);
  for(const side of [-1,1]){
   const shutter=joint(g,'Shutter',-1.245+side*1.635,1.896,-3.33);
   shutter.rotation.y=side*1.06;
   for(let i=0;i<4;i++)box(shutter,boards,-side*(.09+i*.18),0,0,.178,1.73,.077);
   for(const y of [-.61,.61])box(shutter,inkwood,-side*.36,y,.052,.76,.081,.074)
  }
  for(let j=0;j<5;j++)box(g,boards,-1.15,3.002+.292*j,-3.32,3.58,.295,.215);
  // Close the triangular gable between the tie beam and the ridge.
  for(let i=0;i<7;i++)box(g,boards,0,3.562+.279*i,-3.48,8.2-i*1.179,.29,.173);
  box(g,oak,2.37,3.39,-3.33,1.74,1.59,.21);
  box(g,inkwood,2.37,2.79,-3,2.27,.29,.43);
  for(const x of [1.521,3.247])box(g,chestnut,x,1.41,-2.995,.198,2.82,.42);
  for(let i=0;i<3;i++)box(g,boards,2.382,.052+i*.101,-1.776-i*.39,1.94,.103,.42);
  box(g,boards,2.39,.214,-3.81,2.68,.18,2.31);
  box(g,rock,2.39,1.54,-5.07,2.85,3.1,.24);
  for(let j=0;j<6;j++)box(g,inkwood,1.11+.47*j,1.66,-4.885,.139,3.1,.19);
  box(g,chestnut,1.11,1.29,-2.986,.82,.16,.58);
  for(const x of [.849,1.35])pole([x,1.014,-3.15],[x,1.245,-2.786],.038,inkwood);
  // The lookout, sea, sail and merlons are separate geometry behind the shutters.
  const sea=swatch('Gonio dawn water',256,128,(u,v,i,j)=>{
   const crest=sin(83*v+1.87*sin(12*u)+3*hash(floor(i/9),j))*.5+.5;
   const glint=76*crest**5*exp(-41*(u-.421)**2);
   return rgb(54+glint+crest*31,103+glint+crest*38,119+glint+crest*34)
  });
  grid(g,'Black Sea',sea,2,1,(u,v)=>[(u-.5)*160,-3.77,-117+v*114]);
  box(g,rock,0,-2.12,-14,39,4.32,1.81);
  box(g,flag,0,.029,-14,39,.22,1.91);
  for(let j=-10;j<=10;j++)box(g,rock,j*1.77,.61,-13.9,.955,1.15,1.38);
  const watch=joint(g,'Sea tower',-6.18,0,-16.22);
  grid(watch,'Coastal stone',rock,24,2,(u,v)=>[2.02*sin(2*pi*u),3.8-8.8*v,2.02*cos(2*pi*u)]);
  for(let i=0;i<9;i++){
   const t=2*pi*i/9;
   box(watch,rock,1.76*sin(t),4.196,1.76*cos(t),.791,.83,.57).rotation.y=t
  }
  const beacon=ink('colchis-stone',632,5,1248,619,.17);
  grid(watch,'Stag standard',beacon,10,6,(u,v)=>[1.32*(u-.5),3.71-2.33*v,2.084+.064*sin(u*16+v)]);
  const sail=paint(0xffdb9c);
  pole([-13,-3.72,-48],[-13,2.64,-48],.065,oak);
  grid(g,'Distant linen sail',sail,10,4,(u,v)=>[-13+(.5-u)*(1.69+2.72*v),2.4-4.74*v,-48+.81*sin(u*pi)]);
  // Carved rails under the settling mattress and a hay-stuffed headboard.
  for(const side of [-1,1]){
   for(const k of [-1,1]){
    const x=side*1.825,z=k*.607,h=side<0?.96:.595;
    box(g,chestnut,x,h/2,z,.121,h,.115);
    button3(g,'Brass finial',brass,x,h+.037,z,.077)
   }
   box(g,boards,0,.316,side*.578,3.64,.207,.127);
   for(let j=-5;j<=5;j++)button3(g,'Bed stud',brass,j*.313,.321,side*.65,.023)
  }
  box(g,oak,-1.816,.591,0,.109,.48,1.21);
  box(g,straw,0,.35,0,3.55,.097,1.163);
  for(const [x,y,z] of [[-2.51,1.06,-.76],[2.71,.92,.141]]){
   box(g,boards,x,y-.067,z,.968,.133,.89);
   for(const i of [-1,1])for(const k of [-1,1])box(g,oak,x+i*.368,(y-.13)/2,z+k*.34,.09,y-.13,.09)
  }
  // Stacked bales, a coil of line and a fishing net tie the room to the port.
  for(let j=0;j<3;j++){
   const x=-3.29+.079*j,y=.297+j*.572,z=-2.213-.097*j;
   box(g,straw,x,y,z,1.24,.573,.97);
   for(const d of [-.36,.36])box(g,flax,x+d,y,z,.052,.595,.985)
  }
  pole([-3.14,2.52,-3.17],[-3.14,2.52,-2.34],.048,inkwood);
  for(let j=0;j<5;j++)link(g,-3.14+.018*j,2.24,-2.83+.042*j,.29+.014*sin(j),flax);
  for(let i=0;i<=9;i++)for(const dir of [-1,1]){
   const pt=k=>[-3.64+.10*sin(k*.4),3.13-.24*k-.24*sin(i*.31),-.9+i*.194+dir*.09*k];
   for(let k=0;k<7;k++)pole(pt(k),pt(k+1),.009,flax)
  }
  vessel(g,-2.25,1.017,-3.11,.429);vessel(g,3.28,0,-1.09,.85);
  box(g,blue,.991,2.297,-3.121,.786,1.173,.033);
  grid(g,'Ram of the garrison',ink('colchis-stone',631,632,1249,1249,.28),1,1,(u,v)=>[.991+(u-.5)*.73,2.606-v*.734,-3.099]);
  for(const [x,y,z,h] of loftWax)candle(g,x,y,z,h);
  return bakeScenery(g)
 }
 function lightLoft(open,total){
  render(keep('gonioLoft',gonioLoft));
  const door=keep('loftDoor',()=>{
   const g=joint(null,'Gonio · landing door');
   for(let j=0;j<8;j++)box(g,j%2?chestnut:oak,-.101-.206*j,1.18,0,.204,2.35,.099);
   for(const y of [.239,1.176,2.11]){
    box(g,inkwood,-.811,y,.067,1.65,.137,.094);
    for(let i=0;i<6;i++)button3(g,'Nail',gilt,-.113-i*.28,y,.116,.029)
   }
   rod(g,'Brace',chestnut,[-1.54,.29,.107],[-.122,2.06,.107],.078,.078,4);
   link(g,-1.342,1.138,.14,.089,gilt);
   return bakeScenery(g)
  });
  door.rotation.y=1.49*open;put(door,3.204,.312,2.704);
  for(const [x,y,z,h] of loftWax)fire(x,-z,y+h+.034,.189+.018*sin(total*8+x));
  dust(total,true)
 }
 function morningBeat(i,u){
  const t=i-170+u,phase=(start,duration)=>smooth((t-start)/duration);
  const stand=phase(3.25,.46),pivot=phase(1.37,.80);
  return {t,stand,pivot,alert:phase(.39,.30),rise:phase(.69,.96),
   wipe:phase(2.35,.25)-phase(2.77,.23),look:phase(2.87,.26)-.57*phase(3.22,.35),
   press:phase(3.03,.28)-phase(3.31,.36),clasp:phase(3.56,.19)-phase(3.84,.16),
   bedY:.577-.026*(1-stand)-.009*sin(pi*pivot),hipZ:-.04+.53*pivot+.365*phase(3.11,.46)}
 }
 function morningLight(){
  if(!gpu&&!ctx.createRadialGradient)return;
  // Soft, depth-tested shaft from the high window across the dust.
  for(let j=0;j<10;j++){
   const v=j/9,x=-1.24+.55*v-viewX,s=2.65-2.71*v-viewS;
   const d=x*V+s*U,f=F/d,r=f*(.39+.23*v);
   const px=W*.5+f*(x*U-s*V),py=cam.hz+f*(cam.y-2.4+1.74*v);
   fireLayer({x:px,y:py,d},r,(z,draw)=>fireGlow(draw,z,px,py,r,0xffde9d,.102-.062*v))
  }
  gpu?.flushFire?.(false,false,true)
 }
 function tower(a,dt){
  const {i,u,total}=a,bed=i>=170&&i<=173;
  const morning=bed?morningBeat(i,u):null;
  if(i===35&&u>.58){
   const v=(u-.58)*2.38;
   camera(0,.26,1.72,7.9-.52*v,.22,.49,.19);render(keep('outside',()=>mountain('gold')));
   const rider=person('badri',0,-1.6+4*v,0);rider.speed=2;
   rider.beat.turn=-.92*sin(pi*v);rider.beat.nod=.09;rider.mounted=true;rider.saddleSpeed=2;rider.packToy=true;
   animateFigure(rider,dt);storm(total,false);flush();return
  }
  const adult=i>=37,wide=[15,19,22,27,28,29,34,35,36,37,41].includes(i);
  const boy=guardianLines[i][0]==='YOUNG EDISEU';
  if(i===41){
   // Match the childhood fire with a cold bed of ash.
   coalShot(u);
   render(keep('hearth',()=>bankedFire(true)));embers(0);flush();return
  }
  if(i===38&&a.mark<3&&a.time>a.mark*.39){noise(.17,.24,102);a.mark++}
  if(i===40)camera(-.64,.75,1.196,.393-.025*smooth(u),.016-.033*u,.011,.1);
  else if(i===39)camera(-.98,.57,1.55,2.55-.16*u,-.32,.485,.16);
  else if(i===35)camera(-.12,.16,1.255,2.66-.49*smooth(1.65*u),-.23+.28*u,.45,.21);
  else if(i===34)camera(-.98,.21,1.14,1.24-.17*smooth(u),-.86,.446,.175);
  else if(i===31)camera(-.88,.21,1.16,1.69-.14*smooth(u),-.96,.455,.16);
  else if(i===32)camera(.04,.12,1.459,1.81-.24*smooth(u),1.02,.456,.161);
  else if(bed){
   const {t,rise,pivot,stand,hipZ}=morning;
   // Cut in once both feet land, then match the forward lean into the wide.
   if(t>=2.48&&t<3.23)camera(.081,-hipZ,1.53,1.34+.21*(t-2.48),-.52,.45,.12);
   else camera(-.33+.30*rise,-hipZ,1.53-.21*rise,2.88-.37*rise+.65*pivot+.44*stand,
    -.26-.15*rise+.29*pivot,.293+.145*rise-.045*pivot+.049*stand,.12)
  }
  else if(i===23||i===24)camera(0,.89,1.31,1.6,-.21,.24,.24);
  else if(i===36||i===37)camera(0,2,1.66,3.59,.03,.45,.24-.16*u);
  else if(i===38){
   const v=smooth(u);
   camera(1.773,.983,1.19-.5*v,3.78-.94*v,-.13-.175*v,.43+.063*v,.205)
  }else if(adult)camera(-.16,.21,1.26,4.42,.17*sin(total*.4),.42,.18);
  else if(boy&&!wide)camera(-1.035,.19,1.132,1.09-.089*smooth(u),-.82,.45,.19);
  else camera(wide?0:i>=28?.05:1.01,.26,wide?1.49:i>=28?1.42:1.887,wide?4.55-.34*u:2.13+.28*u,boy?-.51:.53+.09*sin(total*.12),.446,.22);
  const cold=i>=37&&i<=40;
  if(bed)lightLoft(0,total);
  else render(keep(cold?'oldHouse':'room',()=>room(false,false,cold)));
  if(cold){
   homeDoor(i,a.time);
   if(i!==40)render(keep('lowerPass',lowerPass))
  }
  if(!bed)dust(total,cold);
  if(!cold&&!bed){
   for(const side of [-1,1])fire(side*1.206,2.455,2.242,.176);
   for(let x of [-.71,.68])fire(x,1.11,1.125,.167);
  }
  if(bed){
   const beat=morning,mattress=keep('bedding',bedding);
   mattress.position.y=beat.bedY-.813;render(mattress);
   if(i===171&&u>.37&&!a.mark){a.mark++;effect('axle',.12,1.12)}
   if(i===172&&a.mark<2&&u>.38+.085*a.mark)effect('hp-wood'+(1+a.mark++),.15,.84);
   const ed=person('hero:morning',-.055,-beat.hipZ,-pi/2*(1+beat.pivot));
   ed.wake=beat;ed.token=true;ed.stageY=mix(beat.bedY+.199,1.04,beat.stand);
   talk(ed,i===171||i===173);animateFigure(ed,dt);
   flush();morningLight();return
  }
  if(!cold)fire(-2.645,.954,.289,1.31);
  vista();
  storm(total,i===36&&u>.22&&u<.65,0,7.28,{windowShot:true});
  if(cold){
   const rack=keep('rack',()=>{const g=joint(null,'Scabbard');
    box(g,wood3,1.38,.76,0,.22,1.52,.16);
    box(g,steel,1.38,.75,.12,.087,1.32,.033);
    box(g,bronze,1.38,1.41,.12,.34,.053,.058);
    rod(g,'Grip',leather,[1.38,1.41,.12],[1.38,1.71,.12],.033);
    oval3(g,'Pommel',bronze,1.38,1.72,.12,.054,.056,.053);return bakeScenery(g)});
   put(rack,0,0,2.67);
   if(i===37){const e=person('hero',0,2.33,0);e.storyHood=1;e.beat.turn=.27*smooth((u-.58)*2.62);animateFigure(e,dt);flush();return}
  }
  if(!adult){
   const tap=i===27?smooth(u):i===28?1-smooth(u):0;
   const k=person('child',-1.04+tap*.45,.19,-1.86,.656);
   k.worry=i>=30?.84:i===19?.59:.19;
   k.toy=i<35;k.token=i>29||i===29&&u>.61;k.beat.lift=.68;talk(k,boy);k.beat.reach=tap;k.beat.nod=(i<28?-.28:-.16)+.042*cos(total*2);
   k.beat.turn=.207+.064*sin(total*1.48);
   if(i>=28&&i<=34){
    k.beat.nod+=.18*(i===28?smooth(u):1)+.08*sin(pi*u);
    k.worry+=.105*sin(pi*u);
    if(i>=30)k.beat.lift-=.32*smooth(i===30?u:1)
   }
   if(i===23||i===24)k.beat.nod=.25;
   if(i===27)k.beat.lift+=.32*sin(pi*u);
   if(i===35){k.speed=1.16*sin(pi*smooth(u*4.4));k.x+=.656*smooth(u*4.4);k.beat.reach=.77;k.embrace=u>.17;k.angle=-1.67;k.s=.214}
   if(i===36){k.x=0;k.s=2.58;k.angle=0;k.scale=.67+.25*u}
   animateFigure(k,dt);
   if(i<36){
    const cross=i===28?smooth(u*1.8):i>28?1:0;
    const f=person('badri',1.06-1.01*cross,.16,2.1-.31*cross);
    f.speed=i===28?1.24*sin(pi*cross):0;
    f.kneel=i>=28?smooth(i===28?(u-.29)/.71:1):0;talk(f,!boy&&i!==32);
    f.beat.turn=-.288+.062*sin(total*1.6);f.beat.nod+=.19-.083*f.kneel;
    if(i>=29&&i<35){f.beat.lean+=.112;f.beat.turn+=.13;f.beat.nod+=.043*sin(pi*u)}
    if(i===35){f.beat.nod+=.154*sin(pi*u);f.beat.lean+=.1}
    f.beat.reach=i===29?.93*smooth(u*2.7)*(1-smooth((u-.69)/.31)):i===22?.85*sin(pi*u):0;f.token=i<29||i===29&&u<=.61;if(i===32){f.beat.lift=0;f.beat.turn+=.19*sin(2*pi*u);f.beat.nod+=.185*smooth(u)}f.packToy=i===35;f.embrace=i===35&&u>.18;if(i===35){f.angle=1.64;f.beat.nod=.34;f.beat.lean=.1;f.s=.084};animateFigure(f,dt);

   }
  }else{
   const reading=i===39||i===40;
   const e=reading?person('hero',-1.28,.46,-1.94):person('hero',1.297,.384,-1.045);e.storyHood=1;
   if(i===38){
    const bend=smooth((u-.13)/.42);
    e.beat.turn=.55*(1-smooth(u*2));e.beat.nod=.17+.38*bend;
    e.beat.lean=.48*bend;e.beat.reach=.235*bend
   }
   e.kneel=i===38?.94*smooth((u-.16)/.41):0;if(reading){e.beat.nod=.47;e.beat.lean=.16}
   if(i!==40){talk(e,i===39);if(i===39){e.beat.nod=.14+.41*smooth(u*1.4);e.beat.lean=.16*smooth(u*1.6)}animateFigure(e,dt)}

   if(i>=38){
    const scrap=keep('cloth',()=>{const c=joint(null,'Family cloth');box(c,cloth,0,0,0,.34,.018,.23);
     for(let j=0;j<7;j++)box(c,gold,.04*j-.13,.015,.086+.012*(j===4),.021,.01,.013).rotation.y=j===4?.68:0;
     for(let j=0;j<3;j++)oval3(c,'Blood',paint(0x411519),-.128+.018*j,.01,-.061+.014*j,.036,.004,.019);
     for(let v of [-1,1])rod(c,'Knot',cloth,[.1,.016,.068],[.18,v*.017+.034,v*.043+.04],.016,.029);return c});
    // Cut from the doorstep to the oak table. Anchor the fold on the cloth.
    const x=reading?-.64:1.84,y=reading?.927:.035,z=reading?.755:.78;
    put(scrap,x,y,z);
    const note=keep('letter',warning);
    note.children[0].rotation.x=3.06*(1-smooth(i===38?0:i===39?(u-.45)*2:1));
    note.rotation.x=.78*smooth((i===38?0:i===39?u:1)*1.4);
    // The stamp pulses once as the warning is read.
    const glint=i===40?sin(pi*smooth((u-.58)/.21)):0;
    note.getObjectByName('Countermark').scale.setScalar(1+.24*glint);
    put(note,x,y+.018+.0925*sin(note.rotation.x),z)

   }
  }
  flush()
 }
 function counter(t,dt){
  if(shot?.kind!=='pub')return;
  const i=shot.i;
  const beer=keep('second cup',()=>mug(null,0,0,0,true));put(beer,.84,1.2,2.71);
  if(i>=136){
   const rag=keep('rag',()=>{const g=joint(null,'Stitched wool');box(g,cloth,0,0,0,.52,.021,.32);
    for(let j=0;j<9;j++)box(g,gold,-.215+j*.049,.015,.13,.029,.008,.021);return g});
   put(rag,-.46,1.24,2.56)
  }
  if(i>=146){
   const ring=keep('ring',()=>{const c=joint(null,'Signet');
    const band=link(c,0,0,0,.046,bronze);band.scale.x=.059;
    rod(c,'Bezel',gold,[0,.037,0],[0,.043,.011],.028,.028,14);
    rod(c,'Garnet',paint(0x872a1a),[0,.044,.01],[0,.05,.017],.02,.018,14);
    for(const d of [-1,1])rod(c,'Engraving',gold,[0,.041,.022],[d*.012,.059,.012],.0023);
    return c});
   const roll=i===146?shot.u:1,settle=smooth((roll-.66)*3);
   ring.rotation.z=roll*6.28;ring.rotation.x=-1.39*settle;
   put(ring,.43-.53*(1-(1-roll)**2),1.296-.039*settle,2.59)
  }
 }
 function pub(a,dt){
  const t=player.tavern,i=a.i;
  t.elapsed+=dt;t.pour=i===135?Math.max(.05,2.5*(1-a.u)):0;t.served=i===136;t.round=0;
  t.x=-.17;t.s=1.92;t.angle=0;t.speed=0;t.empty=i>136;
  t.cleared=i>=138?1:0;
  const old=t.sip;t.sip=i===136?sipLength*a.u:null;
  if(t.sip!=null){t.focus=0;drinkSounds(old??0,t.sip)}
  const focus=i===135||i===146?1:i!==136&&guardianLines[i][0]==='GATES'?1:0;
  t.focus=(t.focus||0)+(focus-(t.focus||0))*Math.min(1,dt*2.81);
  walkToStool(t,dt);
  const who=guardianLines[i][0],friend=t.friend;
  const face=speaking=>({lean:.02,turn:.09*sin(a.total),nod:.04*cos(a.total*3),speech:speaking?a.mouth:0,lift:0,reach:0});
  t.beat=face(who==='EDISEU');if(friend)friend.beat=face(who==='SABA');
  t.barman=who==='GATES'?a.mouth:0;
  try{paintInn(t,dt)}finally{delete t.beat;delete t.barman;if(friend)delete friend.beat}
 }
 function localPerson(role,x,s,angle,name){return person(role,x,s,angle,1,name,false)}
 // During cinematic stirrup work the horse is its own actor. Terrain for
 // both ends of the slide comes from this shot, never a parked world mount.
 function stirrupShot(r,h,v,off,side){
  const slide=smooth((v-.34)/.49),blend=smooth((v-.18)/.69);
  r.angle=h.angle;
  r.x=h.x+1.14*side*cos(h.angle)*(1-slide);
  r.s=h.s+1.14*side*sin(h.angle)*(1-slide);
  Object.assign(r,{stirrup:v,mountSide:side,mountBlend:blend,swordBlend:v,gettingOff:off,
   rideHeight:mix(floorLevel(r.x,r.s),mountGrade(h).y,blend)});
 }
 function warningArrow(a,x,s){
  const fly=a.i===59?clamp((a.time-6.18)/.175,0,1):1;
  if(!fly)return;
  const ar=keep('arrow',()=>{
   const g=joint(null,'Warning arrow');
   rod(g,'Shaft',oak,[0,0,0],[.44,.84,-.052],.012);
   rod(g,'Head',steel,[-.038,-.077,.005],[.024,.046,-.003],.002,.036);
   for(const d of [-1,1]){
    rod(g,'Fletching',paint(0xe7d9bd),[.329,.627,-.039],[.427+d*.032,.813,-.05],.012,.029,5);
    rod(g,'Binding',cloth,[.3,.573,-.035],[.32,.611,-.038],.015)
   }
   return g
  });
  const age=(a.i===59?a.time-6.355:a.i===60?a.time+.645:4);
  ar.rotation.z=age>0?.126*sin(71*age)*Math.exp(-4*age):0;
  put(ar,x+.087+1.58*(1-fly),floorLevel(x,s)+.098+3.07*(1-fly),s+.216*(1-fly));
 }
 // Seconds from the reveal, independent of subtitle length and dub.
 function pineJump(t,height){
  const launch=.36,up=1.12,g=9.81;
  const flight=(up+Math.sqrt(up*up+2*g*height))/g;
  const air=clamp(t-launch,0,flight),f=air/flight,land=t-launch-flight;
  const load=smooth(t/.21),push=smooth((t-.21)/(launch-.21));
  const gather=smooth(f/.41)*(1-smooth((f-.50)/.50));
  const recover=smooth((land-.145)/.46);
  const absorb=(1-(1-clamp(land/.145,0,1))**3)*(1-recover);
  const brace=smooth((f-.71)/.29)*(1-recover);
  const crouch=.11*(1-push)+.17*(load-push)+.054*brace+.29*absorb;
  const heightNow=land>=0?0:height+up*air-.5*g*air*air;
  return {f,land,height:heightNow,crouch,gather,absorb,perched:1-push,
   follow:smooth((t-launch-.14)/flight),balance:push*(1-recover),
   trail:smooth(f/.26)*(1-smooth((f-.42)/.58))}
 }
 function pineFork(a,dt,area,q){
  const {i,time:t,u}=a,{x,s}=area.cross,who=guardianLines[i]?.[0];
  const solitary=!(a.hasHorse||a.mounted);
  const otherTalk=who==='SABA'||who==='UNKNOWN ARCHER',opening=i===59;
  const walk=opening?smooth(t/(a.mounted?2.93:4.89)):1;
  const startS=s-2.72*(1-walk),velocity=(a.mounted?1.86:1.11)*sin(pi*walk);
  const settle=opening?smooth((t-5.19)/.89):1;
  const h=keep('forest horse',()=>({phase:0,speed:0,angle:0,rig:personalSteed(player)}));
  Object.assign(h,{x:x-1.98-.24*settle,s:startS-.4*settle,speed:velocity+.57*sin(pi*settle),angle:.17*settle});
  const turn=opening?.16*settle:i===60?.16+1.88*smooth((t-.29)/1.04):2.04;
  const hero=localPerson('hero',x-.84,startS,-turn),cast=[hero];
  hero.coat=player.coat;
  hero.storyHood=i<64?1:i===64?1-smooth((u-.06)/.73):0;
  if(opening){
   if(a.mounted&&t<3){
    Object.assign(hero,{x:h.x,s:h.s,angle:0,mounted:true,speed:velocity,saddleSpeed:velocity});
    h.phase=hero.phase;
   }else if(a.mounted&&t<5.82){
    stirrupShot(hero,h,1-(t-3)/2.82,true,1);
   }else hero.speed=velocity;
   if(a.mounted&&t>=3.21&&a.mark<1){a.mark=1;effect('saddle',.41,.9)}
   if(t>=5.25&&a.mark<2){a.mark=2;effect('hp-forest1',.4,.87)}
   if(t>=6.14&&a.mark<3){a.mark=3;effect('sword-cut',.46,1.79,.72)}
   if(t>=6.36&&a.mark<4){
    a.mark=4;effect('sword-point',.51,.87);effect('hp-wood1',.31,.75);
    if(!solitary){effect('snort',.41,1.03,-.45);h.alarmed=now+.73}
   }
   hero.beat.nod=.21*settle+.28*smooth((t-6.33)/.28);
   hero.beat.turn=-.26*settle;
  }else talk(hero,who==='EDISEU');
  const p=guardianArt.pinePerch,jump=i===62?pineJump(t,p.height):null;
  const back=jump?1-jump.f:0;
  const other=localPerson('archer',x+p.x+p.dx*back,s+p.s+p.ds*back,p.yaw,'saba');
  if(i>=62)cast.push(other);
  other.drawing=i<=63||i===64&&u<.56;other.shot=i===64?.13+.55*smooth(u*1.85):.13;
  talk(other,otherTalk);
  if(i===60||i===61||jump){
   const look=i===60?smooth((t-.57)/.78):jump?clamp(jump.height/p.height,0,1):1;
   hero.beat.nod+=(i===60?.46*(1-smooth(t/.56)):0)-.63*look+.14*(jump?.absorb||0);
   hero.beat.turn-=.16*look;
   if(jump){
    other.pineJump=jump;
    other.stageY=jump.height+floorLevel(x+p.x,s+p.s)-floorLevel(other.x,other.s);
    other.beat.lift*=1-jump.balance;
    other.beat.lean+=.14*look+.23*jump.gather+.75*jump.crouch;
    other.beat.nod+=.35*look-.18*jump.absorb;
    if(jump.land>=0&&!a.mark){a.mark=1;effect('hp-forest2',.42,.82);noise(.23,.125,134)}
   }
  }
  if(i===64||i===65){
   const relief=i===64?smooth(u):1;
   hero.beat.reach=.16*relief;other.beat.nod=.16*relief;
   if(i===65)other.beat.nod-=.44*sin(pi*smooth(u*1.6));
   other.angle=2.12-.33*relief;hero.angle=-2.04+.26*relief
  }
  if(i===66){
   const step=smooth((u-.12)/.28)-smooth((u-.7)/.3);
   const hug=smooth((u-.23)/.18)-smooth((u-.69)/.17);
   hero.reunion=other.reunion=hug;
   hero.x+=.697*step;other.x-=.738*step;
   hero.s-=.023*step;other.s+=.036*step;
   hero.angle=mix(-1.78,-1.53,step);other.angle=mix(1.79,1.52,step);
   hero.speed=other.speed=1.03*(sin(pi*clamp((u-.12)/.28,0,1))+sin(pi*clamp((u-.7)/.3,0,1)));
   hero.stageY=step*(floorLevel(x,s)-floorLevel(hero.x,hero.s));
   other.stageY=step*(floorLevel(x,s)-floorLevel(other.x,other.s));
   hero.beat.lean=.022+.212*hug;hero.beat.nod=.12+.15*hug;hero.beat.turn=-.42*hug;
   other.beat.lean=.03+.08*hug;other.beat.turn=-.38*hug;other.beat.nod=-.155+.22*hug;
   other.beat.lift*=1-hug;
   const release=smooth((u-.69)/.3);
   other.beat.nod+=.073*sin(release*pi);hero.beat.nod-=.038*sin(release*pi)
  }
  if(i>=73){
   if(solitary){
    const leanIn=i===73?smooth(u):1;
    hero.x+=.403*leanIn;other.x-=.436*leanIn;
    if(i===73)hero.speed=other.speed=.62*sin(pi*leanIn)
   }
   hero.beat.prop='map';hero.beat.lift=.75;
   if(i<=77){other.beat.nod+=.33;hero.beat.nod+=.28;other.beat.lean+=.14}
   if(i===78||i===79||i===80||i===84)other.beat.nod+=.41;
   if(i===83){
    const rise=smooth(u*1.6);
    hero.angle=-2.04+2*rise;other.angle=2.12-1.78*rise;
    hero.beat.nod-=.29*rise;other.beat.nod-=.31*rise;
    if(!a.mark){noise(1.81,.19,119);a.mark=1}
   }
  }
  const wide=[62,66,67,70,77,83].includes(i);
  const focus=otherTalk?other:hero;
  let cx=wide?x:focus.x,cs=wide?s:focus.s,y=wide?1.36:otherTalk?1.51:1.63;
  let zoom=wide?4.63:2.32-.12*smooth(u),yaw=wide?.19:otherTalk?.84:-.92,hz=.447;
  if(opening){
   const gather=smooth((t-.13)/2.75),turn=smooth((t-3)/2.69);
   const tilt=smooth((t-6.12)/.25);
   cx=mix(hero.x,hero.x+.11,tilt);cs=hero.s+.14*tilt;
   y=mix(.83+(a.mounted?1.22:.54)*gather-(a.mounted?.91:.22)*turn,.28,tilt);
   zoom=3.47+.79*gather-.51*turn-2.22*tilt;yaw=-1.45-.87*gather-1.39*turn-.19*tilt;hz=.53-.089*tilt;
  }
  if(i===60){
   const tilt=smooth(t/1.08);
   cx=hero.x+.11*(1-tilt);cs=s+.14*(1-tilt);y=mix(.28,1.69,tilt);
   zoom=1.53+.44*tilt-.51*smooth((t-1.11)/1.81);yaw=-3.9+3.14*tilt;hz=.441+.027*tilt
  }
  if(i===61){yaw=-.76;zoom=2.21+.82*smooth(u);hz=.49+.32*smooth((u-.68)/.32)}
  if(i===62){
   const follow=jump.follow,impact=max(0,jump.land);
   const shake=Math.exp(-impact*13)*sin(impact*35);
   cx=x+.38*(1-follow);y=1.96-.59*follow-.047*shake;yaw=-.105+.008*shake;
   zoom=6.44-.94*follow-.32*u;hz=.529-.043*follow
  }
  if(i===66){zoom=4.68-1.82*hero.reunion;y=1.44+.177*hero.reunion;yaw=-.42+.77*smooth(u);hz=.51}
  if(i===83){cx=x;cs=s+smooth(u);zoom=4.25;y=1.41;hz=.52;yaw=-.32+.51*smooth(u)}
  if(i===79||i===84){
   const track=guardianArt.deviTrack(area.cross,solitary);
   cx=track.x;cs=track.s;
   // Hold the full print in frame with a rear hoof or both boots for scale.
   const progress=(smooth(u)+(i===84?1:0))*.5;
   zoom=(3.32+.43*progress)*max(.78,F/(H*.985));y=zoom*(solitary?.86:1.01);
   yaw=solitary?.18-.15*progress:.36-.18*progress;
   hz=.485-F/H*y/zoom
  }else zoom*=max(1,1.28*H/W);
  frameWorld(cx,cs,yaw,zoom,0,y,hz,.21);
  guardianArt.field({...area,q,reunion:true,onFoot:{alone:solitary}},dt);
  if(!hero.mounted&&!solitary){
   h.phase+=dt*h.speed*2*pi/horseStride(h.speed);
   if(i===83)h.alarmed=now+.36;
   drawParkedHorse(h)
  }
  warningArrow(a,x-.62,s+.28);
  if(i===62||i===61&&u>.72){
   const shower=keep('pine needles',()=>{
    const g=joint(null,'Fallen needles');
    for(let j=0;j<23;j++)rod(g,'Needles',paint(j%3?0x626432:0xa3914d),[0,0,0],[.012,.109,.009],.009,.002,4);
    return g
   });
   shower.children.forEach((v,j)=>{
    const age=clamp((i===61?(u-.72):.28+t*.6)-.39*hash(7,j),0,1);
    v.position.set(.36*cos(j*8)+.51*age*cos(j),p.height*(1-age**1.3),.36*sin(j*26));
    v.rotation.set(age*8,j,age*8+j);v.visible=age>0&&age<1
   });
   put(shower,x+p.x+p.dx,floorLevel(x+p.x,s+p.s),s+p.s+p.ds)
  }
  characterPass(cast,dt)
 }
 function keeperScene(a,dt,area,q){
  const {i,u,time:t}=a,who=guardianLines[i]?.[0]||'';
  const falling=i>=111&&i<=117||i===179||i===180;
  const home=falling||i>=118?q.body||q.pickup||area.hollow:area.hollow;
  const {x,s}=home,first=i===111,sealTime=!falling&&i>=118;
  const down=first?clamp((t-.23)/2.41,0,1):falling?1:0;
  const drop=first?smooth((t-.11)/.82):falling?1:0;
  const hero=localPerson('hero',x-1.3,s-3.75,-.31),other=localPerson('archer',x+1.04,s-3.48,.36,'saba');
  const cast=[hero,other];
  if(!sealTime){
   const g=localPerson('devi',x,s,pi,'devi');
   const bend=falling?0:i<97?1:i===97?1-smooth(u):0;
   const closed=falling?(i===117?smooth((u-.68)/.27):i>117?1:0):i===94?1-smooth((u-.11)/.34):0;
   Object.assign(g,{keeper:true,cut:drop>.08,sleep:i<97,closed,down,drop,
    head:['FIRST HEAD','SECOND HEAD','THIRD HEAD'].indexOf(who)-1,chorus:who.startsWith('DEVI')});
   g.beat.bend=bend;g.beat.lean=.19*bend;
   talk(g,g.head>=-1||g.chorus,.37);
   cast.push(g)
  }
  talk(hero,who==='EDISEU');talk(other,who==='SABA');
  if(i<=97){
   hero.beat.prop='map';hero.beat.lift=.66;
   hero.beat.nod-=.28
  }
  if(i>=98&&i<=104){
   hero.beat.nod-=.32;other.beat.nod-=.25;
   other.drawing=i>=102;other.shot=.36-.18*sin(pi*u);
   if(i===104){other.x+=2.25*smooth(u);other.s+=3.26*smooth(u);other.speed=2.1}
  }
  const target=q.pickup||{x:x-1.35,s:s-1.4};
  if(falling||sealTime){
   const kneel=first?smooth((t-2.24)/1.01):sealTime?(i===118?1-smooth(u*1.82):0):1;
   hero.x=x-1.34;hero.s=s-2.39;hero.angle=0;hero.kneel=.89*kneel;
   other.x=x+.38;other.s=s-2.65;other.angle=.52;other.drawing=first&&t<2.37;other.shot=.22;
   hero.beat.nod+=.25*kneel;other.beat.nod+=.36;
   if(i===179||i===180){other.angle=1.49;hero.angle=-1.31;hero.beat.nod-=.46}
   if(sealTime){
    hero.angle=-2.14;other.angle=2.26;
    if(i<=120){hero.beat.prop='seal';hero.beat.lift=.8;hero.beat.nod=.34}
   }
  }
  let cx=x,cs=s-1.13,y=1.61,hz=.56,yaw=-.42,zoom=7.9;
  const side=['FIRST HEAD','SECOND HEAD','THIRD HEAD'].indexOf(who)-1;
  if(side>=-1||who.startsWith('DEVI')){
   const head=side>=-1?side:0;
   cx=x+.51*head;cs=s;zoom=side>=-1?2.77:4.19;y=i<=97?2.34:3.17;hz=.48;yaw=.31*head;
   if(i===102)zoom+=1.45*smooth(u);
   if(i===104&&u>.51){
    cx=hero.x;cs=hero.s;y=1.99;hz=.48;zoom=3.36+.83*smooth(u);yaw=.31
   }
  }else if(who==='EDISEU'&&i!==95){
   cx=hero.x;cs=hero.s;zoom=2.11;y=1.61;yaw=2.37;hz=.51
  }
  if(i===94){
   const reveal=smooth((u-.22)/.73);
   cx=x-.54+.54*reveal;cs=s-.24;zoom=1.34+4.31*reveal;y=2.31-1.28*reveal;hz=.49+.184*reveal;yaw=-.29+.34*reveal
  }
  if(i===95){zoom=9.3-.87*u;cx=x;cs=s-2.7;y=1.46;hz=.48;yaw=.14}
  if(i===97){
   const rise=smooth(u),land=Math.exp(-Math.abs(u-.73)*12);
   y=.87+.43*rise+.095*land*sin(t*27);hz=.69;zoom=6.72-.76*rise;yaw=.34-.41*rise;
   if(u>.69&&!a.mark){a.mark=1;noise(.69,.29,81);guardianChapter.impact('debris',.31)}
  }
  // The last blow can land anywhere in the hollow. Stage the singles relative
  // to the fallen keeper, leaving both companions on their marks for the wide.
  const single=falling&&i<=117&&(!first||t>=2.88);
  const speakingHead=side>=-1||who==='DEVI';
  const sealInsert=i===115&&u<.48;
  if(falling){
   const face=speakingHead,end=i===179||i===180;
   const focus=who==='SABA'?other:hero;
   if(face){
    // Match the roll in keeperRest. Keep the lens on the open side of
    // the jaws, ahead of Saba's shoulder and the dropped club.
    const k=side>=-1?side:0;
    const slope=clamp(Math.atan2(floorLevel(x+1.7,s)-floorLevel(x-1.7,s),3.4),-.47,.47);
    const angle=1.36+slope,dx=.28*k-.092,dy=.51+(k===0?.084:0)+.057*k;
    cx=x+2.04*(dx*cos(angle)-dy*sin(angle));
    cs=s-.42;
    y=floorLevel(x,s)-floorLevel(cx,cs)+2.04*(.566+dx*sin(angle)+dy*cos(angle))+.08;
    hz=.472;zoom=(i===117?3.09:2.23)-.12*smooth(u);yaw=-.07-.09*k
   }else{
    cx=focus.x;cs=focus.s;y=1.26;hz=.477;zoom=2.13-.105*smooth(u);yaw=2.72
   }
   if(first&&t<2.88){
    const hit=Math.exp(-Math.abs(t-2.19)*9);
    cx=x-.32;cs=s-.89;y=1.58-.46*down+hit*.134*sin(t*33);
    yaw=-.41+.21*down+hit*.013*cos(t*44);hz=.512;zoom=7.69-.74*down;
   }
   if(first&&a.mark<1&&t>.83){effect('hp-wood0',.65,.6);a.mark=1}
   if(first&&a.mark<2&&t>2.09){guardianChapter.impact('debris',.57);noise(.82,.31,91);a.mark=2}
   if(end){cx=x-.53;cs=s-1.81;y=1.12;zoom=4.67;yaw=-.23+.27*u;hz=.48}
   if(i===179&&u>.45&&!a.mark){effect('breath',.77,.61);noise(.89,.23,177);a.mark=1}
   if(sealInsert){cx=target.x;cs=target.s;zoom=1.46;y=.72;hz=.286;yaw=.36}
  }
  // One continuous lens move through four independently timed lines.
  // The final call from Saba is still off-screen. Reset on his next breath.
  const vision=sealTime&&i<=121;
  if(vision){
   const stops=[0,.29,.5,.86,1],j=i-118,p=mix(stops[j],stops[j+1],u);
   const lift=smooth(p/.21),sky=smooth((p-.084)/.358),push=smooth(p);
   const throb=Math.exp(-Math.abs(p-.075)*50)+.71*Math.exp(-Math.abs(p-.562)*47);
   const shake=(.004*sin(pi*p)+.038*throb);
   hero.kneel=.89*(1-lift);hero.beat.nod=.29-.95*sky+.022*sin(a.total*2);
   hero.beat.turn=.035*sin(a.total*1.53);hero.beat.lean=.11-.18*sky;
   hero.beat.prop='seal';hero.beat.lift=.82-.27*sky;
   // No cutaways through Saba's shoulder or the sleeping giant.
   cast.length=1;
   cx=hero.x;cs=hero.s;
   zoom=2.86-1.57*push;
   yaw=-.86+2*pi*push+shake*.34*sin(a.total*34);
   y=1.11+.39*lift-.22*sky+.303*push+shake*cos(a.total*39);
   hz=.49+.106*sky-.054*push;
   frameWorld(cx,cs,yaw,zoom*max(1,1.22*H/W),shake*sin(29*a.total+.74),y,hz,.32);
  }else{
   if(sealTime){
    other.angle=2.09;other.beat.nod=.075;hero.angle=-1.88;
    if(i===122){
     hero.beat.nod-=.56*(1-smooth(u*3.7));hero.beat.turn=-.21*smooth(u*3);
     other.beat.reach=.52*sin(pi*smooth(u*1.45));
     cx=x-.42;cs=s-2.27;zoom=3.77-.36*smooth(u);yaw=-.17;y=1.42;hz=.49
    }else{
     const focus=who==='SABA'?other:hero;
     cx=focus.x;cs=focus.s;y=1.53;zoom=2.02;
     yaw=(focus===hero?-.58:.55)+.12*sin(a.total*.44);hz=.48
    }
   }
   frameWorld(cx,cs,yaw+.005*sin(a.total),zoom*max(1,1.28*H/W),0,y,hz,.21);
   guardianArt.field({...area,q,falling,reunion:i<=104},dt)
  }
  if(i===95&&(a.hasHorse||a.mounted)){
   const horse=keep('forest horse',()=>({phase:0,rig:personalSteed(player)}));
   Object.assign(horse,{x:x-3.28-.72*u,s:s-4.19-4.61*u,angle:pi-.18,speed:1.88});
   horse.phase+=dt*2*pi*horse.speed/horseStride(horse.speed);drawParkedHorse(horse)
  }
  if(i===97||first||i===179){
   const age=first?clamp((t-2.04)/.98,0,1):i===97?smooth((u-.69)/.31):smooth((u-.45)/.55);
   if(age>0&&age<1){
    const exhale=i===179;
    const spray=keep('dust'+i,()=>{const g=joint(null,'Impact');for(let n=0;n<42;n++)
     oval3(g,'Earth',n%2?oak:stone3,0,0,0,.045,exhale?.009:.026,exhale?.127:.031,5,3);return g});
    for(let n=0;n<spray.children.length;n++){
     const m=spray.children[n],r=1.55*(.36+age*(.93+hash(n,4)));
     const X=x+(exhale?-.42+sin(7*n)*.73:r*sin(7*n)),S=s+(exhale?-1.23-r*.76:r*cos(7*n));
     m.position.set(X,floorLevel(X,S)+.023+age*(1-age)*3*hash(1,n),-S);
     m.rotation.set(n+age*11,n,8*age+n);m.scale.setScalar(1.31*(1-age))
    }
    render(spray)
   }
  }
  if(falling&&i>=114){
   const slip=i===114?smooth((u-.43)/.56):1;
   const token=keep('released seal',()=>seal(null,0,0,0,2.8));
   token.rotation.set(-.51*(1-slip),mix(.12,now*.87%6.28,slip),.21*(1-slip));
   put(token,target.x+.1*(1-slip),floorLevel(target.x,target.s)+.37+.46*(1-slip)+.044*sin(now*2),target.s+.51*(1-slip))
  }
  if(vision){
   const pulse=keep('vision',()=>{const g=joint(null,'Breath of iron');
    for(let j=0;j<27;j++)oval3(g,'Frost',paint(j%2?0x95dce0:0xd9f1ff),0,0,0,.008,.017,.008,5,4);return g});
   pulse.children.forEach((m,j)=>{const v=(a.total*.26+j*.618)%1,angle=5*j+v*4;
    m.position.set((.2+.54*v)*cos(angle),.77+1.42*v,.35+(.14+.31*v)*sin(angle));m.scale.setScalar(sin(pi*v))});
   put(pulse,hero.x,floorLevel(hero.x,hero.s),hero.s)
  }
  // A portrait lens can intersect a cape or quiver on either side of
  // the cut, particularly on a narrow screen. Keep the wide cast intact.
  characterPass(sealInsert?[]:single?[speakingHead?cast[2]:hero]:cast,dt)
 }
 // The arch, horse route and sea gate all share the live court. Frame down
 // the street toward the open western arch for the entire eagle pass.
 function morningRoom(a,dt){
  const {i,u,total}=a;
  const open=i===190?smooth(u*3.5):1,v=i===190?smooth((u-.23)*1.46):1,ed=person('hero:morning',-.055,-.855,-.92-.42*u);
  const saba=person('archer',2.11-.19*v,2.14-1.21*v,2.37,1,'saba');
  saba.stageY=.303*(1-v);saba.speed=1.12*sin(pi*v);
  talk(saba,i!==191);talk(ed,i===191);
  ed.beat.nod=.13-.22*smooth(u);ed.beat.turn=-.13-.19*u;
  if(i===191)camera(ed.x,ed.s,1.63,2.19-.37*u,-1.97,.48,.12);
  else if(i===190)camera(.94,.43,1.49,4.13-.34*u,-.46,.52,.14);
  else camera(saba.x,saba.s,1.51,2.01-.34*u,.63,.454,.12);
  lightLoft(open,total);
  if(open>0){
   const shaft=keep('daybreak',()=>{
    const g=joint(null,'Light from the landing');
    grid(g,'Sunbeam',paint(0xc39c68),1,1,(u,v)=>[(u-.5)*(.142+.22*v)-v*.69,.029,v*1.243]);
    return g
   });
   shaft.scale.x=open;put(shaft,1.985,0,1.307)
  }
  if(i===190&&u>.073&&!a.mark){a.mark=1;effect('axle',.13,1.03)}
  const beddingSet=keep('bedding',bedding);beddingSet.position.y=.577-.813;render(beddingSet);
  animateFigure(ed,dt);if(open>.51)animateFigure(saba,dt);flush();morningLight()
 }
 function morningRide(a,dt){
  const t=a.time,exit=a.i===177;
  const x=-300,s=108,y=floorLevel(x,s),mount=exit?1:smooth(t/2.53);
  const v=exit?1:clamp((t-2.62)/3.38,0,1),road=exit?12.4+22.6*a.u:v*v*12.4;
  const horse=keep('yard horse',()=>({phase:0,angle:-pi/2,speed:0,x,s,rig:personalSteed(player)}));
  const p=localPerson('hero',x+road,s,-pi/2),b=localPerson('archer',x+.94+road,s+2.17,-pi/2,'saba');
  b.mounted=true;b.speed=b.saddleSpeed=v*7.35;
  if(mount<1){
   stirrupShot(p,horse,mount,false,1);
   if(t>1&&!a.mark){a.mark++;effect('saddle',.44,1.05)}
  }else{p.mounted=true;p.coat=player.coat;p.speed=p.saddleSpeed=b.speed}
  talk(p,!exit&&a.mouth>0);
  if(exit){
   const pull=smooth(a.u);
   frameWorld(x+road,s+1.04,-pi/2+.12*pull,9+4.6*pull,0,2.27+3.74*pull,.461-.132*pull,.137)
  }else if(t<2.75)frameWorld(x+.37,s+.63,-.27-.42*mount,5.77,.11,1.38+.23*mount,.55,.15);
  else frameWorld(x+road,s+1.12,pi/2+.13*(1-v),6.72+2*v,0,2.35,.454,.15);
  if(!p.mounted)drawParkedHorse(horse);
  const tracks=keep('wet tracks',()=>{
   const g=joint(null,'Wet boot tracks'),wet=paint(0x483827,.27);
   for(let j=0;j<34;j++)oval3(g,'Tread',wet,j*.53,.013,j%2?.14:-.14,.144,.018,.056,7,3);
   return bakeScenery(g)
  });
  put(tracks,x-3,y,s+.74);
  if(v>0&&a.hoof!==floor(road*1.53)){
   a.hoof=floor(road*1.53);effect('hp-stone'+a.hoof%5,.26,1.13)
  }
  characterPass([p,b],dt)
 }
 function shoreScene(a,dt){
  const {i,u,time:t,total}=a,who=guardianLines[i]?.[0],arrival=i===169;
  const x=arrival?-297:-346.21,s=arrival?108:106.43,y=floorLevel(x,s);
  if(arrival){
   const slip=smooth((u-.12)/.64);
   const courier=localPerson('messenger',x-.22+1.05*(1-slip),s,1.53,'stranger');
   const captain=localPerson('captain',x-.91,s+.15,-1.72,'raider');
   captain.beat.reach=.97;captain.beat.lean=.23+.22*slip;captain.kneel=.87*slip;
   courier.speed=.93*(1-slip);courier.kneel=.96*slip;
   talk(courier,true);courier.beat.lean+=.18+.35*slip;courier.beat.lift=.37;
   frameWorld(x-.1,s,-.16+.41*u,4.29-1.87*slip,0,1.52-.56*slip,.46,.18);
   if(u>.69&&!a.mark){effect('hp-stone2',.58,.69);a.mark=1}
   characterPass([courier,captain],dt);return
  }
  const ed=localPerson('hero',x-.88,s,-1.95),b=localPerson('archer',x+.96,s+.19,2.24,'saba');
  const heroLine=who==='EDISEU',focus=heroLine?ed:b;
  talk(ed,heroLine);talk(b,!heroLine);
  const wide=[151,152,157,158,160,163,164].includes(i);
  let yaw=wide?.16:heroLine?-.69:.79,zoom=wide?4.72:2.28,yc=wide?1.36:heroLine?1.61:1.49,hz=.46;
  if(i>=158){
   ed.angle=1.79;b.angle=1.38;
   ed.beat.nod-=.23;b.beat.nod-=.28;
   b.drawing=i>=160&&i<164&&(i<163||u<.29);b.shot=.16;
   if(i===159){ed.beat.prop='seal';ed.beat.lift=.83}
  }
  if(i===163){yaw=-1.34+.51*smooth((u-.45)*2);zoom=6.16-1.21*u;yc=1.12;hz=.65}
  if(i===164){ed.kneel=.86;b.angle=2.38;b.beat.lift=.67;b.beat.lean=.26;yc=1.28;zoom=4.1}
  frameWorld(wide?x:focus.x,wide?s+.66:focus.s,yaw+.038*u,zoom,0,yc,hz,.21);
  const supports=keep('awning frame',()=>{
   const g=joint(null,'Trestles');
   for(const d of [-1,1]){
    rod(g,'Upright',wood3,[d*2.17,0,-1.16],[d*2.17,2.99,-1.16],.067,.061);
    rod(g,'Brace',wood3,[d*2.17,2.24,-1.16],[d*2.17,2.94,.026],.044);
    rod(g,'Rail',wood3,[d*2.17,2.94,-1.16],[d*2.17,2.94,1.166],.052)
   }
   return bakeScenery(g)
  });
  put(supports,x,y,s+.35);
  const clothRoof=keep('awning',()=>{
   const g=joint(null,'Market awning'),golden=ink('mantle',200,441,377,525,.04,0x806655);
   grid(g,'Market awning',golden,27,9,(v,w)=>[(v-.5)*4.47,.107*cos(v*11*pi)-.25*sin(pi*w),w*2.34-1.17]);
   for(let j=-5;j<=5;j++){
    rod(g,'Trim',trim,[j*.416-.18,.01,1.16],[j*.416,-.23,1.17],.178,.009,6)
   }
   return bakeScenery(g)
  });
  const fail=i===163?smooth((u-.67)/.28):i===164?1:0;
  clothRoof.rotation.z=.18*fail;clothRoof.rotation.x=-.047+.057*sin(total*3)-.43*fail;
  put(clothRoof,x,y+2.96-1.47*fail,s+.35-.36*fail);
  const beer=keep('spilled cup',()=>mug(null,0,0,0,true));put(beer,x-.48,y+.017,s-.78);
  if(i>=158&&i<=163){
   const v=i===163?u:0,hit=smooth((v-.5)*2);
   const ex=-377+31.13*smooth(v*1.85)+18.72*hit,es=108-1.26*hit;
   const ey=y+4.84-2.41*sin(v*pi)+12.32*hit;
   eagle(ex,es,ey,1.05,1,-1.57+hit*.68);
   if(v>.27&&v<.54){
    if(!a.mark){a.mark=1;effect('sword-cut',.54,1.67)}
    const k=smooth((v-.27)/.27);
    const arrow=keep('mist-bolt',()=>{const g=joint(null,'Mist arrow');
     rod(g,'Flight',paint(0xcafaff),[0,0,0],[0,0,.88],.032,.009);
     for(let j=0;j<7;j++)oval3(g,'Mist',paint(0x77cfdf),0,0,j*.094,.044,.045,.09,6,4);return g});
    arrow.rotation.set(.29,1.12,0);put(arrow,mix(b.x,-346.11,k),mix(y+1.52,y+2.48,k),mix(b.s+.38,108,k))
   }
   if(v>=.5&&v<.79){
    if(a.mark<2){a.mark=2;bell(974);if(opts.sound)eagleCry()}
    const ring=keep('mist-ring',()=>{const g=joint(null,'Mist impact');link(g,0,0,0,1,paint(0xb4f5ff));return g});
    ring.scale.setScalar(.1+(v-.5)*7);put(ring,-346.11,y+2.48,108)
   }
   if(v>.88&&a.mark<3){a.mark=3;effect('hp-wood0',.43,.71);noise(.26,.24,210)}
  }
  characterPass([ed,b],dt)
 }
 function field(a,dt,area,q){
  const {i,u}=a;
  if(i>=59&&i<=84)return pineFork(a,dt,area,q);
  if(i>=94&&i<=124||i===179||i===180)return keeperScene(a,dt,area,q);
  if(i>=190&&i<=192)return morningRoom(a,dt);
  if(i===174||i===177)return morningRide(a,dt);
  if(i>=151&&i<=164||i===169)return shoreScene(a,dt);
  const sx=player.x,ss=player.s;
  const hero=localPerson('hero',sx-.84,ss,-2.04);
  const other=localPerson('shepherd',sx+.92,ss+.16,2.17);
  const wide=i===a.first||i===50||i===56,leader=guardianLines[i]?.[0]==='SHEPHERD';
  talk(hero,!leader);talk(other,leader);
  const focus=leader?other:hero;
  frameWorld(wide?sx:focus.x,wide?ss:focus.s,wide?.19:leader?.54:-.55,(wide?4.63:2.46)-.13*smooth(u),0,wide?1.36:1.59,.447,.21);
  guardianArt.field({...area,q},dt);
  characterPass([hero,other],dt)
 }
 // The river sequence uses the live settlement for its geography and small
 // three-dimensional sets for camera positions below the water and inside.
 // Staged traversals share the film camera and all the game's skinned actors.
 function travel(b,dt){
  const old=F;F=Math.min(F,W*.745,H*.985);stage=0;planted=0;
  shot={i:667,time:b.t,total:b.t,u:b.d/b.len,mouth:0};
  try{
   const roof=b.kind==='roof',fish=b.kind==='fish',tow=b.kind==='tow',moving=Math.abs(b.speed);
   const y=roof?3.5:fish?-.5:0,z=b.d;
   const climb=b.loft?clamp((b.loft+3-z)/5,0,1)*2.1:0;
   const arc=b.jump?1.28*Math.sin(pi*b.jump/.68):0;
   const pull=tow?smooth((z-21)/15):0;
   camera(b.x*.69+(tow?1+pull*2.63:0),z,y+(fish?2.19:tow?2.8+pull*1.34:2.39)-climb*.56,fish?5.55:tow?6.77+pull*4.71:4.91,tow?-.27-.064*pull:0,.364,.13);
   const reach=keep('towpath'+b.kind,()=>{
    const g=joint(null,'Mill reach');
    box(g,paint(0x315b61),0,-.82,-20,60,.17,100);
    for(let i=0;i<180;i++)box(g,paint(i%4?0x416971:0xa7b8ac),8*sin(i*29),-.722,-i*.32,.23+.7*sin(i)**2,.023,.048);
    for(let j=0;j<10;j++)for(const d of [-1,1]){
     const x=(fish?8:roof?8:d===1?16:7)*d,s=j*6;
     box(g,stone3,x,-.71,-s,5,1.54,5.8);
     const h=3+.76*Math.sin(j*16+d);
     box(g,wood3,x,h/2,-s,4,h,5.13);
     for(let k=-1;k<=1;k++)box(g,oak,x-2.06*d,h*.48,-s+k*2.19,.25,h+.04,.19);
     for(const l of [-1,1])box(g,paint(0xa07849),x-2.04*d,1.36,-s+l*.87,.14,.85,.76);
     for(const l of [-1,1])box(g,roof3,x+l*1.28,h+.42,-s,3.22,.18,5.8).rotation.z=-l*.57;
     const treex=x+3*d,ht=7.7+2.29*sin(4*j+d);
     rod(g,'Trunk',oak,[treex,0,-s],[treex,ht*.68,-s],.23,.1);
     for(let k=0;k<4;k++)rod(g,'Bough',paint(k%2?0x23382c:0x344638),[treex,ht*(.22+k*.166),-s],[treex,ht*(.55+k*.165),-s],2.52-k*.47,.12,7)
    }
    for(let j=-14;j<=14;j++){
     const x=j*3;
     rod(g,'Ridge',stone3,[x,-1,-62],[x+3.24*cos(j),5+8*sin(j*7.4)**2,-66],7.3,.79,6);
     oval3(g,'Pines',paint(0x233c31),x,.5,-55,4.31,2.7+1.31*sin(j*4),3.9,7,4)
    }
    if(fish){
     for(const [s,x] of riverArt.piles){
      rod(g,'Mill pile',oak,[x,-1.8,-s],[x,2.3,-s],.48,.4);
      for(let j=0;j<4;j++)rod(g,'Rope',bronze,[x,.4+j*.09,-s],[x,.49+j*.09,-s],.49);
      if(s===16||s===32)rod(g,'Submerged wheel',wood3,[x,.24,-s],[x+.25,.24,-s],.98,.97)
     }
     for(let j=0;j<6;j++){
      box(g,wood3,0,4.54,-4-j*8,13,.42,2.88);
      for(const d of [-1,1])box(g,oak,d*4.17,1.91,-4-j*8,.52,5.34,.62)
     }
    }else{
     for(let j=-5;j<49;j++){
      if(roof&&!(j>=8&&j<=11||j>=21&&j<=24)){
       box(g,wood3,0,1,-j,4,2.3,1.01);
       for(const d of [-1,1])box(g,roof3,d*1.82,2.86,-j,4.06,.18,.996).rotation.z=-d*.3
      }
      const plank=roof&&((j>=8&&j<=11)||(j>=21&&j<=24));
      box(g,j%3?wood3:oak,0,y-.11,-j,plank?1.78:roof?4.25:7.5,.21,.98);
      if(j%4===0)for(const d of [-1,1])box(g,oak,d*(roof?2.15:3.8),y+.34,-j,.14,1.06,.14)
     }
    }
    riverArt.consolidate(g);return g
   });
   put(reach,0,0,0);
   const h=person('hero',b.x,z,0);h.coat=player.coat;h.storyHood=1;h.speed=moving;h.stageY=y+arc-climb;h.angle=climb?b.side*.64:0;
   if(fish){
    const f=keep('rideFish',riverArt.sturgeon);riverArt.poseFish(f,now,.24+.76*Math.min(1,moving/5),0);
    f.o.rotation.y=pi;put(f.o,b.x+.71,-1.1,z+.22);h.beat.lean=.82;h.beat.reach=.98;h.stageY=-1.71;h.speed=0;
    const ripples=keep('Wake',()=>{const g=joint(null,'Ripples');for(const d of [-1,1])for(let j=0;j<12;j++)oval3(g,'Foam',steel,d*(1+j*.06),0,j*.29,.13,.045,.23,6,4);return g});
    put(ripples,b.x+.71,-.7+.04*sin(now*5),z)
   }else if(roof){
    const m=keep('guide',()=>RiverfolkRig.make('herbalist',1));RiverfolkRig.pose(m,now,moving*.22,0,z);
    m.root.rotation.y=pi;m.root.position.set(-.9+.4*sin(z*.52),y,-z-4.8);render(m.root);
    if(b.jump){h.beat.lean=.21;h.beat.lift=.85;h.speed=1.45}
    if(climb){
     const steps=keep('loft'+b.side,()=>{const g=joint(null,'Sail loft');
      for(let i=0;i<13;i++)box(g,wood3,b.side*(4.68-.31*i),-2.18+i*.175,-i*.417,1.87,.16,.445);
      return g});
     put(steps,0,y,b.loft-2)
    }
   }else{
    h.mounted=b.horse;h.beat.lean=.21;h.beat.reach=.81;
    const hull=keep('towBoat',riverArt.barge);hull.rotation.y=pi;put(hull,8,.04*sin(now),z+.75);
    const cable=keep('towLine',()=>{const g=joint(null,'Towline');rod(g,'Hemp',oak,[0,0,0],[1,0,0],.04);return g});
    cable.scale.x=5.32-b.x;put(cable,b.x,b.horse?1.46:.99,z);
    for(let j=0;j<Math.min(11,1+z*.3);j++){
     const m=keep('towing'+j,()=>RiverfolkRig.citizen(j+4,j%2?'fisher':'porter'));
     RiverfolkRig.animate(m,now,moving*.29,0,z,'carry',0);m.root.rotation.y=pi;put(m.root,j%2?-1.58:2.24,0,z+2+Math.floor(j/2)*1.55)
    }
   }
   animateFigure(h,dt);
   if(!tow){const ship=keep('destination',riverArt.barge);put(ship,0,0,b.len+8)}
   flush()
  }finally{F=old;stage=0;planted=0}
 }
 function riverFilm(a,dt,q){
  const n=a.i-200,t=a.time,u=smooth(a.u),v=a.total,r=q.river;
  const voice=riverLines[n]?.[0],heroLine=voice==='EDISEU',P=guardianChapter.river.points;
  const root=k=>joint(null,k),red=paint(0xa13524),wet=paint(0x355763),foam=paint(0xa9d6d9),pine=paint(0x203935);
  function figure(k,x,s,angle=-2.17,name='ediseu',local=true){
   const b=person(k,x,s,angle,1,name,local);
   talk(b,k==='hero'?heroLine:k==='archer'?voice==='SABA':k==='shepherd'?voice==='GOGA':k==='guard'?voice==='CAPTAIN':k==='messenger'?voice==='MESSENGER':voice?.startsWith('BADRI'));
   return b
  }
  function resident(job,x,s,y,speaking,walk=0,heading=-.96){
   const b=keep('folk'+job,()=>RiverfolkRig.make(job,job==='herbalist'?1:job==='fisher'?3:4));
   const listen=sin(pi*u)*(speaking?.036:.12);
   b.root.position.set(x,y+.008*listen,-s);b.root.rotation.y=heading+.05*sin(now)+listen;
   b.root.rotation.x=(speaking?.028:-.014)*sin(pi*u)+.026*sin(t*4)*a.mouth*Number(speaking);
   RiverfolkRig.pose(b,now,walk,speaking?a.mouth:0,v*1.29);
   b.root.updateMatrixWorld(true);drawTree(b.root,true)
  }
  function neighbor(id,index,job,x,y,s,angle,act='talk',walk=0){
   const b=keep('bank'+id,()=>RiverfolkRig.citizen(index,job));
   b.root.position.set(x,y,-s);b.root.rotation.y=angle;
   RiverfolkRig.animate(b,now,walk,voice===id?a.mouth:0,v*walk,voice===id?act:walk?'carry':'idle',0);
   b.root.updateMatrixWorld(true);drawTree(b.root,true)
  }
  function steed(x,y,s,speed=0){
   const h=keep('travelHorse',()=>personalSteed(player));horsePose(h,now*4,speed,now);
   h.g.rotation.y=-1.13;h.g.position.set(x,y,-s);h.g.updateMatrixWorld(true);drawTree(h.g,true);drawSteed(h)
  }
  function prop(k,build,x,y,s){
   const o=keep('prop'+k,()=>{const g=root(k);build(g);return g});return put(o,x,y,s)
  }
  function firBank(g,x,z,h,j){
   const y=-.18;
   rod(g,'Trunk',oak,[x,y,z],[x,y+h*.74,z],.14,.08,6);
   for(let k=0;k<4;k++){
    const a=y+h*(.15+k*.186),w=h*(.22-k*.034);
    rod(g,'Branches',paint([0x31483c,0x364435,0x3a5340,0x4d6543][(j+k+40)%4]),[x,a,z],[x+.13*cos(j),a+h*.335,z],w,.051,8)
   }
  }
  function basin(){
   prop('Channel',o=>{
    box(o,wet,0,-.77,0,65,.075,58);
    for(let j=-12;j<=12;j++){
     const z=-9-.47*cos(4*j);
     firBank(o,j*1.21,z,3.1+2.55*sin(j*31)**2,j);
     if(!(j%2))rod(o,'Ridge',stone3,[j*2,-1.5,-17],[j*2+2,6+5.4*sin(j*21)**2,-19],5.8,.37,6);
     oval3(o,'Bank',stone3,j,-.38,z,1.52,.83,1.43,7,4)
    }
    for(let j=0;j<83;j++)box(o,j%4?paint(0x527780):foam,7*sin(57*j),-.717,5*cos(j*31),.29+.3*sin(j)**2,.009,.024)
   },.17*sin(now),0,0)
  }
  // Compose the story on local sets, independent of the player's mount, terrain and streamed houses.
  if(n>=300){
   const hero=(x=-.81,s=.03,angle=-2.19)=>{
    const h=figure('hero',x,s,angle);h.coat=player.coat;
    h.storyHood=n<=340||n>=363&&n<=406||n===450||n===451||n===452?1:n===453?1-u:0;
    return h
   };
   const archer=(x=.91,s=.21,angle=2.1)=>figure('archer',x,s,angle,'saba');
   const animate=(...actors)=>{for(const man of actors)animateFigure(man,dt)};
   const npc=(key,x,s,angle=-1.08,walk=0,y=0)=>{
    const [i,job]=({MZIA:[1,'herbalist'],GOGA:[16,'smith'],FERRYWOMAN:[3,'porter'],KOTE:[2,'fisher'],BUTA:[4,'fisher'],NATIA:[6,'weaver'],IRIA:[7,'trader'],DACHI:[5,'keeper'],LILE:[8,'child']})[key]||[10,'porter'];
    if(key==='MZIA')resident('herbalist',x,s,y,voice===key,walk,angle);
    else neighbor(key,i,job,x,y,s,angle,'talk',walk)
   };
   const dog=(x,z,ang,run=0,attack=0,rest=0,free=0)=>{
    const b=keep('King’s Hound',()=>riverArt.hound());riverArt.poseHound(b,now,run,attack,rest,free);b.o.rotation.y=ang;put(b.o,x,0,z)
   };
   const fish=(x,s,angle=-1.22,rise=1)=>{
    const f=keep('Sturgeon',riverArt.sturgeon);riverArt.poseFish(f,now,.21,voice==='WHITE STURGEON'?a.mouth:0);
    f.o.rotation.set(-.18*rise,angle,.034*sin(now));put(f.o,x,-1.21+.83*rise+.034*sin(2*now),s)
   };
   const sets=[];
   function placeSet(key,build){
    const o=keep(key,()=>{const g=root(key);build(g);riverArt.consolidate(g);return g});sets.push(()=>put(o,0,0,0))
   }
   function quay(){
    sets.push(basin);
    placeSet('Wharf',g=>{
     for(let i=0;i<26;i++)box(g,i%3?wood3:oak,-2.25,-.087,3-i*.34,7,.17,.331);
     for(let j=0;j<6;j++){
      const x=-4+j*2,s=-4.45+.39*cos(j);
      box(g,wood3,x,.91,s,1.98,2.7,1.77);
      for(const d of [-1,1])box(g,roof3,x+d*.52,2.51,s,1.58,.18,2.4).rotation.z=-d*.58;
      box(g,oak,x,1.16,s+.92,.66,.93,.062);box(g,paint(0xe9b172),x,1.15,s+.96,.48,.74,.041);
      box(g,blackIron,x,1.14,s+.99,.053,.8,.053)
     }
     for(const z of [-2.71,2.54]){box(g,oak,1,.18,z,.19,1.84,.19);lamp(g,1,1.51,z)}
    })
   }
   function roomSet(type){
    placeSet(type,g=>{
     const royal=type==='Royal chamber',bake=type==='Common oven';
     box(g,stone3,0,-.12,0,13,.23,12);box(g,stone3,0,1.88,-2.31,11,4.65,.22);
     for(const side of [-1,1]){
      box(g,wood3,side*3.94,1.78,0,.28,4.9,7.3);
      for(let j=1;j<=3;j++)box(g,oak,side*j*1.14,1.95,-2.09,.17,4.15,.18);
      box(g,wood3,0,3.35,-1.84,8.4,.28,.38);lamp(g,side*1.49,1.76,-1.77);
      if(royal){
       box(g,red,side*1.4,1.64,-1.93,1.12,3.58,.066);
       for(const d of [-1,1])box(g,gold,side*1.4+d*.5,1.6,-1.87,.042,3.57,.042);
       link(g,side*1.4,2.18,-1.85,.22,gold)
      }
     }
     if(royal){
      box(g,wood3,0,1,-.78,1.24,2.08,.31);box(g,red,0,1.17,-.56,1.03,1.69,.19);
      for(const d of [-1,1])rod(g,'Throne',gold,[d*.61,0,-.63],[d*.61,2.5,-.63],.075);
      box(g,oak,0,.76,.88,3.86,.14,1.07);oval3(g,'Salt dish',gold,.6,.86,.59,.22,.067,.18);
      oval3(g,'Salt',foam,.6,.91,.59,.19,.03,.14);
     }else{
      box(g,wood3,.11,.74,-1.28,4,.17,1.34);
      for(const d of [-1,1])box(g,oak,d*1.66,.37,-1.26,.18,.82,1.21);
      for(let i=0;i<6;i++)box(g,oak,-2.44,.14+i*.31,-1.43,1.65,.26,1.21);
      if(bake){
       const stove=joint(g,'Hearth',0,.87,-1.4);riverArt.oven(stove);
       for(let j=0;j<11;j++)rod(g,'Mint',paint(0x6f8440),[.86,2.51,-1.49],[.86+.17*sin(4*j),2+.19*cos(j),-1.41+.08*cos(j)],.014,.059);
       for(let i=0;i<3;i++)oval3(g,'Bread',paint(0xad7338),-1.39+i*.26,.88,-.92,.15,.089,.21)
      }else{
       for(const d of [-1,1])box(g,red,d*.38,1.87,-1.82,.68,1.61,.13);
       for(let j=0;j<9;j++)link(g,-1.67,2.81-j*.177,-1.08,.1,blackIron);
       box(g,blackIron,.06,1,-.94,.94,.31,.43);
       for(let j=0;j<5;j++)oval3(g,'Coals',paint(0xef7a25),.99+j*.14,.86,-1.1,.115,.082,.11)
      }
     }
    })
   }
   const pair=(wide=false,height=1.28,other=.78)=>{
    const h=heroLine?-.74:other,pan=wide?-.16+.21*u:heroLine?-.39+.11*u:.36-.13*u;
    camera(wide?0:h,0,wide?1.28:heroLine?1.54:height,wide?3.87-.37*u:2.04-.18*u,pan,.455,.21)
   };
   function ship(s=0,x=0){
    sets.push(basin);const o=keep('Barge',riverArt.barge);o.coat.rotation.z=.11*sin(now*3);
    sets.push(()=>put(o,x,.037*sin(now*1.91),s))
   }
   if(n===450||n<=313){
    const carried=n===450||n<=303,slide=n===450?-3.3+2.43*u:n===300?-.87+.37*u:n===301?-.5+.19*u:n===302?-.31+.17*u:n===303?-.14+.14*u:0;
    const close=n>=304&&n<312;
    if(n===450)camera(-.68,slide*.47,1.32,7.6-2.44*u,-.22+.16*u,.45,.13);
    else if(n===312)camera(1.96,0,1.6,2.54,.22,.43,.13);
    else camera(close?(heroLine?-.88:-.06):0,slide,close?1.01:1.27,close?1.87+.19*u:4.18-.35*u,heroLine?-.21:.17,.44,.17);
    basin();
    placeSet('Old crossing',g=>{
     riverArt.planks(g,5.6,15);
     for(const d of [-1,1]){
      box(g,wood3,d*2.79,.87,0,.16,.21,15);box(g,stone3,d*3.28,.23,-6.3,1.46,3.8,1.64);
      lamp(g,d*2.5,1.77,-4)
     }
    });
    const board=n===303?.87-.34*u:carried?.87:.53;
    prop('Door',o=>{
     for(let j=-2;j<=2;j++)box(o,oak,0,0,j*.176,2.18,.09,.173);
     for(const x of [-.87,.87])box(o,blackIron,x,.052,0,.09,.023,.88)
    },.22,board,slide);
    const h=hero(-.88,.49);h.kneel=carried?0:1;h.beat.reach=carried?0:.73;
    if(n===450&&r?.rodeIn){
     const horse=keep('Bridge steed',()=>personalSteed(player));
     const mountAt={x:-2.02,s:.49,angle:0};
     const phase=clamp(1-(t-.28)/2.8,0,1);
     stirrupShot(h,mountAt,phase,true,1);h.rideHeight=0;h.angle=-2.19*smooth((t-3.08)/1.18);
     horsePose(horse,0,0,now);horse.g.rotation.y=pi;horse.g.position.set(-2.02,0,-.49);
     horse.g.updateMatrixWorld(true);drawTree(horse.g,true);drawSteed(horse)
    }
    animate(h);
    const m=keep('River messenger',()=>RiverfolkRig.make('fisher',4));
    RiverfolkRig.pose(m,now,0,voice==='MESSENGER'?a.mouth:0,0);
    // Let the courier rest on the litter instead of replaying the fisher's work cycle.
    m.hip.position.y=.61;m.chest.rotation.x=.066+.026*sin(now*3);m.head.rotation.x=.13;
    m.head.rotation.y=-.124;
    for(const limb of m.limbs){
     limb.arm.rotation.x=-.13;limb.elbow.rotation.x=n===309&&limb.k>0?-1.84:-.34;
     limb.thigh.rotation.x=-.092;limb.shin.rotation.x=.14
    }
    m.root.rotation.set(-1.49,0,pi/2,'YXZ');put(m.root,1.055,board+.229,slide-.035);
    if(carried){
     const helper=figure('escort',-.98,slide,0,'raider');
     helper.speed=.83;helper.beat.reach=.74;animate(helper)
    }
    const c=figure('guard',1.53,slide+.26,1.91,'stranger');c.kneel=carried?0:.59;c.speed=carried?1:0;animate(c,archer(2.03,1.42));
    prop('Crown arrow',g=>{
     rod(g,'Shaft',oak,[0,0,0],[-.24,.44,-.3],.016);
     rod(g,'Flight',red,[-.21,.38,-.26],[-.28,.51,-.35],.044,.024)
    },.22,board+.37,slide+.09);
    prop('Dry boots',o=>riverArt.boots(o,0,0,0,true),.92,board+.06,slide-.24);
    if(n===312||n===313)prop('Cloak',g=>oval3(g,'Wool',cloth,0,0,0,.79,.23,.35),.06,board+.32,slide+.04)
   }else if(n<=318||n===451||n===466||n===467||n>=429&&n<=432){
    const end=n===466||n===467||n>=429&&n<=432,away=n===467;
    if(n===314&&a.rideStart==null)a.rideStart=v;
    const s=away?u*11:n===451?u*3:n>=314&&n<=318?-4+(v-(a.rideStart??0))*.87:0;
    if(away)camera(0,4,2.4,10+u*2,-.06,.47,.17);
    else if(n===466)camera(.36,3,2.35,10.46-2*u,.075-.178*u,.54,.16);
    else if(n>=314&&n<=318)camera(0,s,2.28,5.66,.085*sin(v*.29),.43,.14);
    else camera(n===451?0:heroLine?-.91:.94,s,2.13,n===451?6.2:3.17-.31*u,.11*sin(v*.31),.46,.15);
    placeSet('River road',g=>{
     box(g,n===451?wet:stone3,0,-.14,-5,72,.27,65);
     for(let j=-6;j<=10;j++)for(const d of [-1,1]){
      if(end&&j<6)continue;
      const x=d*(6.9+1.28*sin(j));
      firBank(g,x,-j*2.6,5.87+1.58*sin(j*8),j);
      oval3(g,'Bank',stone3,x,-.12,-j*2.6,2.22,1.23,2.61)
     }
     if(end){
      box(g,stone3,5,1.64,-10,6.42,4.6,13.17);box(g,stone3,-3.3,4.24,-14,5.1,9.87,4.6);
      for(let j=-3;j<=3;j++)box(g,stone3,-3.36+.82*j,9.51,-12,.42,1,.67);
      box(g,wood3,0,4.4,-8.8,11,.55,2.61);
      for(const x of [-2.24,2.24])box(g,oak,x,2.2,-8.8,.36,4.4,.4);
      oval3(g,'Spring',wet,-3.54,.03,-4,2.41,.105,2.01);
      oval3(g,'Mouth',blackIron,-3.48,.78,-11.65,1.12,1.65,.59);
      for(let d of [-1,1])for(let j=0;j<6;j++)firBank(g,d*(8.7+1.17*sin(j)),3-j*3.72,7+2.7*sin(j*7),j);
      for(let k=0;k<3;k++)box(g,blackIron,-3.46,3.2+2.24*k,-11.67,.38,1.07,.19);
      for(let j=0;j<9;j++)box(g,wood3,-4+j,5.04,-8.26,.14,1.06,.15);
      box(g,oak,0,5.57,-8.26,8.46,.12,.12)
     }
    });
    const back=away||n===466||n>=314&&n<=318;
    const h=hero(-.98,s,back?0:pi),b=archer(1.01,s,back?0:pi);
    h.mounted=b.mounted=true;h.speed=b.speed=h.saddleSpeed=b.saddleSpeed=away?3.4:n===451||n<=318?2:0;
    h.storyHood=n<=318||n===451?1:0;h.beat.lift=n===429?.83:.15;animate(h,b);
    if(end){
     const white=keep('Pale horse',()=>mount(true));
     horsePose(white,now*.25,0,now);white.g.rotation.y=-.85;put(white.g,4.82,3.94,8.19);
     const f=figure('badri',3.13,7.4,2.81);f.stageY=3.94;f.beat.lift=1;f.beat.reach=.44;animate(f);
     for(let j=0;j<7;j++)prop('Fry'+j,g=>oval3(g,'Fry',steel,0,0,0,.056,.052,.19),-2.35+.39*sin(j+now),.16,3.25+.18*j)
    }
   }else if(n<=324||n>=424&&n<=428||n>=434&&n<=436){
    const leave=n>=424&&n<=428,guard=n>=434;
    quay();
    const wide=leave||guard||n===319||n===322;
    pair(wide);steed(-2.58,0,2.12);
    const h=hero(leave?-.39:-.8);h.kneel=leave&&n<=426?.75:n<=322?.64:0;
    h.beat.reach=n===427?.78:0;animate(h);
    npc('FERRYWOMAN',leave?-1.55:.73,.07,leave?.82:-1.08);
    if(guard)animate(figure('guard',.1,1.09,pi,'stranger'));
    else{
     const b=archer(-1.77,.78,-2.71);b.beat.reach=n===428?.85:0;animate(b);
     if(leave){
      npc('MZIA',.41,.14);
      prop('Loaf',g=>oval3(g,'Bread',paint(0xb37a39),0,0,0,.18,.12,.24),-1.52,1.19-(n===428?.3*u:0),.53-(n===428?.34*u:0));
      prop('Wrapped bread',g=>{box(g,cloth,0,0,0,.55,.06,.4);oval3(g,'Bread',oak,0,.06,0,.21,.13,.16)},0,.94,-.13)
     }
    }
   }else if(n===452||n===453||n===343||n===344||n===454){
    const focus=n===343||n===344;
    if(n!==454)ship();
    if(n===452){
     camera(-1.43+u*2.88,0,1.39,5.43,-.12,.42,.21);
     for(let j=0;j<5;j++)neighbor('Prisoner'+j,j+4,j%2?'fisher':'porter',-2+j,0,0,.27);
     animate(figure('guard',1.6,1.5,pi,'stranger'))
    }else if(n===454){
     quay();
     camera(-.65,0,.75,4.44-1.12*u,-.52+u*.72,.48,.28);
     dog(.28-u*1.73,.38-.56*u,-1,.6);
     const stool=prop('Stool',g=>{
      box(g,oak,0,.43,0,.57,.12,.51);for(const x of [-.19,.19])box(g,wood3,x,.2,0,.12,.45,.38)
     },-2.12,.19*u,.14);stool.rotation.z=smooth((u-.63)/.23)*1.4
    }else if(focus){
     camera(0,0,1.52,2.61-.81*u,.21-.15*u,.43,.24);
     const f=figure('badri',0,0,pi);f.beat.lift=.73;f.beat.reach=.49;animate(f)
    }else{
     camera(0,-2,1.64,4.4-u*.67,.26-.14*u,.44,.18);
     const h=hero(-.9,-3,0);h.beat.lift=.92-u*.77;animate(h,figure('badri',0,1.03,pi))
    }
   }else if(n<=340||n>=401&&n<=406||n===464){
    const back=n===464||n>=401;
    roomSet('Common oven');
    if(n===464)camera(.19,-.43,.73,2.46-1.02*u,.1,.41,.24);
    else pair([325,326,332,334,340,401,406].includes(n));
    const h=hero();h.kneel=back?.69:0;h.beat.reach=n===326||n===340?.61:0;
    animate(h);npc('MZIA',.78,.07);
    if(!back)animate(archer(-1.74,.32,-2.42));
    prop('Bench',g=>{box(g,wood3,0,0,0,1.12,.12,.76);for(const d of [-1,1])box(g,oak,d*.42,-.23,0,.11,.46,.69)},0,.49,-.54);
    prop('Messenger boots',g=>riverArt.boots(g,0,0,0,true),.06,.56,-.56);
    if(!back&&n>=331){
     for(const d of [-1,1])prop('Writ'+d,g=>{
      box(g,cloth,0,0,0,.154,.43,.021);
      for(let j=0;j<4;j++)box(g,oak,0,.11-j*.063,.012,.117,.014,.01)
     },.4+d*(.08+.09*(n===340?u:0)),.92,-.27)
    }
   }else if(n<=347||n>=419&&n<=423){
    quay();const evening=n>=419;pair(n===341||n===347||n===423,evening?1.3:1.54);
    const h=hero(),b=archer(.78);
    if(evening){h.kneel=b.kneel=.72;h.storyHood=0}
    else if(n<=342){h.angle=-2.63;b.angle=2.96}
    animate(h,b)
   }else if(n<=355||n>=395&&n<=398){
    quay();pair(n===351||n===355||n>=395);
    animate(hero(),archer(-1.8,.67,-2.42));npc('MZIA',.78,0)
   }else if(n<=367){
    roomSet('Forge');
    const mz=n>=364;
    pair(![358,359,360,361,362,365].includes(n));
    const h=hero();h.beat.turn=n===356?-.55:.17;
    animate(h,archer(-1.87,.25,-2.45));npc('GOGA',mz?1.75:.73,.1);
    if(mz)npc('MZIA',.74,.02);
    if(n<=358){
     const pup=keep('Smith dog',()=>riverArt.hound());pup.o.scale.setScalar(.91);
     riverArt.poseHound(pup,now,0,0,n===356?u:1,0);pup.o.rotation.y=-1.22;put(pup.o,.69,0,-.95)
    }
   }else if(n===455||n===368||n===369||n===458){
    quay();const jump=n===458;
    camera(-.41,0,1.28,jump?6.43:4.4-.61*u,-.21+.31*u,.44,.17);
    prop('Roof',g=>{for(const d of [-1,1])box(g,roof3,d*1.64,0,0,3.76,.23,6.7).rotation.z=-d*.41},-.74,-.33,.13);
    if(jump)ship(0,5.62);
    const h=hero(jump?-1.36+3.7*u:-1.86,.24,-1.57);
    h.speed=jump?3:0;h.stageY=jump?1.54*sin(pi*u):0;h.beat.lift=jump?.74:.21;
    animate(h);npc('MZIA',-.4,.09,.94);if(!jump)npc('NATIA',.69,0)
   }else if(n===456||n<=373||n>=407&&n<=418||n===433){
    const intro=n<=373||n===456,kid=n===407||n===408||n===433;
    const face=voice==='WHITE STURGEON'||n===456;
    quay();
    camera(face?1.28:.36,.08,face?.43:.74,face?3.92-.42*u:4.67-.37*u,face?-.36:-.04,.415,.21);
    fish(3.64,0,-1.26,n===456?u:1);
    if(n!==456){
     const h=hero(.22,.01,-1.97);h.kneel=.92;animate(h);
     if(intro){npc('BUTA',.83,.31);animate(archer(-1.76,.31,-2.79))}
     else if(kid)npc('LILE',.65,.24,.96);
     if(!intro)prop('Skiff',riverArt.toy,1.63,-.67+.041*sin(now*4),-.98+u*.77)
    }
   }else if(n===457||n===459||n<=384){
    ship();
    if(n===459){
     camera(1.18,6.24,1.11,3.32-u*.94,.38,.4,.21);
     for(let j=0;j<5;j++)prop('Broken chain'+j,g=>link(g,0,0,0,.11,blackIron),.67+j*.18,.14,5.79)
    }else if(n===383){
     camera(.21,.13,1.4,2.82-.59*u,-.32,.43,.21);
     const w=figure('guard',0,.04,pi,'stranger');talk(w,true);w.beat.lift=.81;animate(w);
     prop('Horn',g=>rod(g,'Horn',bronze,[0,0,0],[.38,.27,.38],.04,.19),.08,1.51,-.21)
    }else{
     pair([374,375,380,382,384,457].includes(n));
     const h=hero();h.beat.reach=.42;
     if(n===457){
      h.speed=3;h.s=-1.71+1.91*u;h.stageY=.55*sin(pi*u);h.beat.reach=.99;
      const fall=smooth((u-.33)*1.62);
      for(const d of [-1,1]){
       const m=figure('spearman'+d,.48+d*(.39+1.32*fall),.46+.93*fall,pi,'raider');m.fall=-d*fall;animate(m);
       prop('Guard shield'+d,g=>rod(g,'Shield',oak,[0,0,0],[0,0,.095],.37),m.x,.86-.72*fall,m.s-.38)
      }
     }
     else{
      npc(n<=375?'MZIA':'DACHI',.78,.07);
      animate(archer(-1.74,.64,-2.39));
      for(let j=0;j<5;j++)neighbor('Safe'+j,j+4,'fisher',-2+j,0,2.13,.38)
     }
     if(n===374||n===375){
      prop('Cutters',g=>{for(const d of [-1,1])rod(g,'Shears',blackIron,[0,-.23*d,0],[-.55,.11*d,0],.034)},.75,.9,-.35)
     }
     animate(h)
    }
   }else if(n===460||n===461||n===462||n===468||n<=391){
    const cart=n===468||n===389||n===462,leap=n===460;
    placeSet('Lumber',g=>{
     box(g,stone3,0,-.19,0,32,.38,32);
     for(let j=0;j<6;j++){
      box(g,wood3,-10+j*4,1.41,-6,3.82,3.05,.66);
      for(let i=0;i<5;i++)rod(g,'Logs',oak,[-8+i*3.5,.31+i*.49,-4],[-5+i*3.5,.31+i*.49,-4],.29)
     }
    });
    if(cart){
     camera(0,.09,.87,4.57-.43*u,-.23+.37*u,.45,.26);
     const cart=keep('Goga cart',()=>{const o=root('Cart');riverArt.cart(o);o.scale.setScalar(1.52);return o});
     cart.rotation.z=n===462?1.38:0;put(cart,1.69,n===462?.7:0,1.12);
     npc('GOGA',-1.06,.07,.97);
     dog(.41,.25,-.77,0,0,n===468?u:1,n===462?u:0);
     if(n===462)prop('Broken collar',g=>link(g,0,0,0,.29,bronze),-.43,.12+.74*(1-u),-.82)
    }else if(n===390){
     camera(0,.1,1.53,2.32-.28*u,.1,.47,.23);const w=figure('guard',0,0,pi,'stranger');talk(w,true);animate(w)
    }else{
     camera(0,0,n===461?.92:1.43,n===461?4.1-u:5.73-.68*u,-.51+.67*u,.47,.21);
     const h=hero(-1.02,leap?2-2.19*u:0);if(leap){h.stageY=1.24*sin(pi*u);h.speed=3}
     if(n!==461)animate(h,archer(-2.16,1,-2.42));
     if(n===385||n===386)npc('MZIA',.46,.13);
     else if(n!==391)dog(n===461?0:1.33,leap?2.84-u*3:0,-.52,leap?1:0,n===461?.91:0);
     if(n===387)for(const d of [-1,1])prop('Shade'+d,g=>oval3(g,'Shade',blackIron,0,0,0,.6,.021,1.2),1.33+d*.78,.023,.21)
    }
   }else if(n===392){
    camera(-.27,-.56,.6,2.63-.37*u,.24,.51,.27);
    prop('Cold iron',g=>{
     box(g,stone3,0,-.16,0,14,.32,14);box(g,wood3,0,1,-3,12,2,.33);
     for(let j=0;j<9;j++){
      const a=j*.59;
      rod(g,'Broken ring',blackIron,[-.22+.28*cos(a),.04,.72+.28*sin(a)],[-.22+.28*cos(a+.59),.04,.72+.28*sin(a+.59)],.037)
     }
    },0,0,0);
    const h=hero(.47,-.18,2.48);h.kneel=1;h.beat.reach=.92;animate(h)
   }else if(n===463||n<=394){
    roomSet('Royal chamber');
    camera(.13,0,1.23,2.49-u*.68,n===463?.46-.51*u:-.15,.49,.29);
    const k=person('king',0,0,pi,1,'King');k.royal=true;talk(k,true);k.beat.reach=.66;k.beat.turn=-.27;animate(k);
    const spread=n===392?0:n===463?u:1;
    for(let j=0;j<5;j++)prop('Vein'+j,g=>rod(g,'Ink',blackIron,[0,0,0],[.34,.34,.01],.026),.37+.036*j,.84+spread*j*.083,-.51)
   }else if(n===399||n===400){
    quay();camera(-.23,.1,1.17,3.87-u*.32,.21,.45,.13);
    npc('KOTE',-.93,.17,1.31,.42);npc('DACHI',.73,.05,-1.15,.34);
    prop('Tow rope',g=>rod(g,'Line',oak,[-3,0,0],[5,0,0],.03),0,.74,-.17)
   }
   for(const draw of sets)draw();
   flush();return
  }
  if(n===113||n===138){
   const m=n===113?u:0,x=-1.95+3.9*m,z=m*1.24;
   camera(x+.2,z,n===138?.37:1.09,4+1.84*m,-.49+.5*m,n===138?.46:.48,.18);basin();
   prop('Ferry',o=>{
    for(let j=0;j<15;j++)box(o,j%3?oak:wood3,-2.45+j*.35,-.129,0,.342,.26,2.64);
    for(const d of [-1,1]){
     box(o,oak,0,-.25,d*1.31,5.63,.57,.18);
     for(const end of [-1,1])box(o,wood3,d*2.49,.12,end*1.15,.18,1.34,.18)
    }
   },x,-.15+.028*sin(3*now),z);
   const swell=.028*sin(3*now);
   steed(x-1.49,-.127+swell,z+.13,n===138?1.1:0);
   if(n===113){
    const spare=keep('Second mount',()=>ridingHorse(true));horsePose(spare,now*.42,0,now);
    spare.g.rotation.y=-.57;spare.g.position.set(x-.52,-.127+swell,-z-.29);render(spare.g);drawSteed(spare);
    const b=figure('archer',x+1.32,z-.48,1.58,'saba');b.stageY=-.13+swell;animateFigure(b,dt)
   }
   neighbor('FERRYWOMAN',3,'porter',x+2,-.12+swell,z,-1.28);
   if(n===138){
    prop('Catch',o=>{
     for(let i=0;i<7;i++)rod(o,'Osier',oak,[0,i*.045,0],[0,.045+i*.045,0],.23+i*.016,.248+i*.016,9)
    },x+.43,-.14+swell,z-.93);
    prop('Minnow',o=>oval3(o,'Silver scales',steel,0,0,0,.21,.074,.058,9,5),x+.48+u*1.6,-.13+.53*sin(pi*u)-.61*u,z-.96-.73*u)
   }
   if(n===113)for(const side of [-1,1]){
    const wake=prop('Wake'+side,o=>{
     for(let i=0;i<16;i++)oval3(o,'Wake',foam,-i*.16,0,side*(1.26+.019*i+.043*sin(7*i)),.126,.015,.053,5,3)
    },x-1.44+.1*sin(now*2),-.69+swell,z);
    wake.scale.x=.32+sin(pi*u)
   }
   const h=figure('hero',x+.44,z-.49,.1);h.beat.turn+=.31*sin(pi*u);h.beat.lean+=.015*sin(now*3);h.stageY=-.13+swell;animateFigure(h,dt);flush();return
  }

  if(n===274){
   const x=1214.4,s=494.4,y=floorLevel(x,s);
   const distance=1.47*smooth((u-.28)/.72),bob=.046*sin(u*21),cx=x+distance;
   frameWorld(x+distance*.65,s,-.21+.39*u,3.83,.13,1.12,.46,.17);
   riverfolk.cinematic(x,s,dt);
   prop('Tongue wagon',riverArt.cart,cx,y+bob*.26,s);
   const h=figure('hero',cx-1.84,s,-pi/2,'ediseu',false);
   h.speed=.73+distance*.12;h.beat.lean=.46+bob;h.beat.reach=.89;h.beat.nod=.21;
   animateFigure(h,dt);
   neighbor('DACHI',5,'porter',cx-.72,y,s+.69,-1.61,'carry',.76);
   neighbor('FERRYWOMAN',3,'porter',cx-.67,y,s-.69,-1.54,'carry',.76);
   flush();return
  }
  if(n>=159&&n<=161){
   const x=1216.55,s=504,y=floorLevel(x,s);
   frameWorld(x,s,-.15+.12*u,3.78-.21*u,0,1.27,.46,.16);
   riverfolk.cinematic(x,s,dt);
   resident('grapes',x+.77,s,y,voice==='TSIRA');
   animateFigure(figure('hero',x-.65,s,-2.08,'ediseu',false),dt);
   flush();return
  }
  if(n>=212&&n<=243||n>=263&&n<=270){
   const oven=n===226,x=oven?1220:player.x,s=oven?524:player.s;
   const y=floorLevel(x,s);
   frameWorld(x,s,-.36+.25*u,oven?3.4+.4*u:3.35,0,oven?.94:1.17,.42,.14);
   riverfolk.cinematic(x,s,dt);
   const citizen=(id,i,job,a,b,angle)=>neighbor(id,i,job,x+a,y,s+b,angle);
   if(oven){
    resident('trader',x-.59,s-.1,y,voice==='IRIA',0,1.17);
    citizen('CHILD',5,'child',.63,-.17,-1.16);
    prop('Shared oven',riverArt.oven,x+.92,y,s+.54);
    prop('Blue pot',o=>{oval3(o,'Blue pot',paint(0x395e85),0,.19,0,.21,.18,.2);rod(o,'Lid',steel,[0,.32,0],[0,.35,0],.19)},x+.18,y,s-.37)
   }else{
    const id=n>=263&&n<=266?'GIRL':n===270?'MZIA':n<=217?'BUTA':n===221?'BEKA':n<=222?'NATIA':n<=225?'IRIA':n===227?'FATHER':n<=232?'DACHI':n<=238?'LILE':'FERRYWOMAN';
    const named={MZIA:'herbalist',DACHI:'keeper',BUTA:'fisher',NATIA:'weaver',BEKA:'carver',IRIA:'trader'}[id];
    if(named)resident(named,x+.66,s,y,voice===id,0,-1.08);
    else citizen(id,id==='FERRYWOMAN'?3:0,({GIRL:'child',GUARD:'guard',LILE:'child',FERRYWOMAN:'porter'})[id]||'local',.6,0,-1.28);
    if(n>=263&&n<=266)resident('fisher',x-.54,s+.1,y,voice==='BUTA',0,1.23);
    else if(n<=217&&!heroLine)citizen('KOTE',16,'elder',-.54,.1,1.23);
    else if(n===227)resident('trader',x-.73,s+.15,y,false,0,1.15);
    else animateFigure(figure('hero',x-.62,s,-1.89,'ediseu',false),dt);
    if(n>=236&&n<=238)prop('Little boat',riverArt.toy,x,y+.03,s-.53)
   }
   flush();return
  }
  throw new Error('Unknown Riverfolk shot '+n)
 }
 function renderFrame(a,dt,area,q){
  planted=0;
  const old=F;F=Math.min(F,W*.745,H*.985);
  const outside=a.i===-1&&a.time>=25.5||a.i>=1&&a.i<=3||a.i===35&&a.u>.58;
  const summit=a.i===0||a.i>=4&&a.i<=9||a.i===165||a.i===166||a.i===176;
  const roomShot=a.i===-1&&a.time<20.7||a.i>=15&&a.i<=40||a.i>=170&&a.i<=173||a.i>=190&&a.i<=192;
  const pulse=a.i===9?a.u*3.8-.57:a.i===0?a.u-.35:a.i===165?a.u-.49:2;
  const offset=a.i===9?pulse-Math.min(2,Math.max(0,Math.round(pulse))):pulse;
  flash=summit?Math.exp(-Math.abs(offset)*(a.i===9?24:55))*.62:0;
  stage=(a.i===14&&a.time>=4.47)||a.i===167||a.i===168?6:a.i===178||a.i>=10&&a.i<=14?3:a.i>=37&&a.i<=41?5:outside?(a.i===35?4:2):summit?3:roomShot?1:0;
  try{
   const i=a.i;
   if(a.kind==='gate'||a.kind==='coast')return guardianChapter.gateFrame(a,dt,{put,keep,person,localPerson,camera,render,talk,box,arch,link,lamp,smooth,mix,storm,flush});
   if(a.kind==="river")riverFilm(a,dt,q);
   else if(i===178)crossing(a,dt);
   else if(i>=10&&i<=13)passArrest(a,dt);
   else if(i===14||i===167||i===168)prison(a,dt);
   else if(i<=9||i===165||i===166||i===176)origin(a,dt);
   else if(i<=41||i>=170&&i<=173)tower(a,dt);
   else if(a.kind==='pub')pub(a,dt);
   else field(a,dt,area,q)
  }finally{F=old;stage=0;flash=0;planted=0}
 }
 return {travel,wakePose,get stage(){return stage},get flash(){return flash},contact,cue,frame:renderFrame,clear,counter}
})();
