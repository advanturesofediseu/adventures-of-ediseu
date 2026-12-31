// The stolen bridge. The middle path is continuous terrain. The two long
// underground reaches are traversed under a short fade at their thresholds.
const kajiPass=(()=>{
 const {sin,cos,PI,abs,hypot}=Math;
 atlasSize.kaji=[512,512];atlasSize.karst=[512,512];
 const routes=[
  {x:189,s:390.3,en:'Palace Road · Sector 3',ka:'სასახლის გზა · სექტორი 3',color:'#ffb059',lamp:0xffb346,rx:1814,rs:375},
  {x:173,s:390.3,en:'Kaji Crossing · Sector 9',ka:'ქაჯების გადასასვლელი · სექტორი 9',color:'#6fffe8',lamp:0x52ffe1,rx:2366,rs:1564}
 ];
 const pins=[{id:'kajis',x:181,s:386.4,en:'Cave of the Kajis · Martvili',ka:'ქაჯების მღვიმე · მარტვილი'}];
 const gates=[];
 for(const [i,r] of routes.entries()){
  const out={x:r.rx,s:r.rs-2,en:'Cave of the Kajis · Martvili',ka:'ქაჯების მღვიმე · მარტვილი',outside:true,tunnel:true};
  pins.push({id:'kaji'+(i?'Nine':'Three'),x:out.x,s:out.s,en:i?'Kaji Cave · Sector 9':'Kaji Cave · Sector 3',ka:'ქაჯების მღვიმე · სექტორი '+(i?9:3)});
  r.tunnel=true;r.exit=out;out.exit=r;gates.push(r,out)
 }
 landmarks.push(...pins);
 const cloth=ink('karst',1,1,254,254,.04,0x9b8177),wool=ink('karst',257,1,510,254,0,0x988e91);
 const slate=ink('karst',1,257,254,510,.14,0xcdcdd3),braid=ink('karst',257,257,510,510,.12,0xb88a62);
 const face=ink('kaji',2,1,509,510,.06),skin=ink('kaji',90,110,235,400,.04),bone=paint(0xd7c39b,.2);
 const yarn=paint(0x4f4137),pit=paint(0x040506);
 const hair=[0xebecef,0xadafb7,0x7a777a,0x777479,0xe2dde2].map(c=>ink('kaji',23,132,71,313,.14,c));
 const arc=(g,m,points,widths,k=6)=>{
  for(let i=1;i<points.length;i++)rod(g,'Carved wood',m,points[i-1],points[i],widths[i-1],widths[i],k)
 };
 function merge(node){
  const g=joint(null,'Layers');
  for(const child of node.children.slice())if(child.isMesh)g.add(child);else merge(child);
  if(g.children.length)node.add(bakeScenery(g))
 }
 function witch(id=0){
  const rowing=id===0, red=id===1, shawl=red?cloth:id===2?slate:wool;
  const body=joint(null,'Kaji · river witch'),spine=joint(body,'Bent back',0,rowing?.37:.86,0);
  const head=joint(spine,'Elder',0,.595,.279),arms=[],legs=[],grips=[];
  // The depth of the hooked nose, hollow sockets, cheekbones and chin
  // follow the landmarks of the painted head. Keep the UV seam at the nape.
  const rings=[[.155,.079,.095,0,0,0],[.12,.116,.132,.004,0,.095],[.064,.134,.142,.011,0,.245],
   [.041,.134,.145,.014,0,.313],[.021,.134,.128,.018,0,.35],[-.005,.137,.139,.021,0,.42],
   [-.035,.134,.138,.017,0,.51],[-.06,.12,.125,.022,0,.58],[-.086,.116,.122,.021,0,.653],
   [-.102,.11,.115,.023,0,.704],[-.12,.103,.108,.034,0,.768],[-.144,.087,.103,.031,0,.84],
   [-.176,.063,.081,.047,0,.933],[-.197,.035,.05,.046,0,.993],[-.189,.002,.003,.027,0,1]];
  form(head,'Face',face,rings,48,(p,a,j)=>{
   const c=cos(a),u=sin(a);
   if(c>0){
    const nose=[0,0,0,.003,.017,.029,.042,.062,.064,.04,.003,0,.012,.008,0][j];
    p[2]+=nose*Math.exp(-u*u*38)+.012*Math.exp(-90*(abs(u)-.58)**2-(j-5.8)**2);
    p[3]=.5+u*.49;
   }else p[3]=.08
  });
  oval3(head,'Silver crown',hair[2],0,.075,-.04,.153,.133,.158,16,8);
  // Irregular centre part, trailing locks and fine broken flyaways.
  for(let i=0;i<49;i++){
   const d=i%2?1:-1,t=(i>>1)/24,a=.94+t*2.2;
   const X=d*sin(a),Z=cos(a),len=.365+.31*sin(4.05*i+.6*id)**2+.1*t;
   const locks=[];
   for(let j=0;j<=8;j++){
    const v=j/8,f=Math.min(1,v*3.3),s=.013*sin(i+v*12),w=(i%4?.021:.008)*(1-.94*v);
    locks.push([.204-len*v*v-.07*v,w,w*.82,Z*(.092+.1*f)-.018-v*v*.119+s,
     X*(.016+.154*f+.09*v*v)+s+.048*v*v*sin(6*i+id)])
   }
   form(head,'Loose silver hair',hair[(i+id)%5],locks,5)
  }
  for(const d of [-1,1]){
   oval3(head,'Ear',skin,.126*d,-.021,.017,.023,.053,.028,7,5);
   oval3(head,'Amber drop',bronze,.145*d,-.09,.042,.013,.031,.012,7,4)
  }
  form(spine,'Bodice',wool,[[.55,.125,.125,.14],[.46,.252,.197,.066],[.318,.262,.22,.063],[.13,.193,.151,.04],[-.14,.235,.19]],18);
  rod(spine,'Neck',skin,[0,.385,.114],[0,.618,.281],.118,.084,10);
  const pleat=(p,a,j,u)=>{
   const r=.026*sin(a*10+.31*j)+.015*cos(7*a);
   p[0]+=r*sin(a);p[2]+=r*cos(a);p[3]=u;
   if(j===5)p[1]+=.037*sin(a*9+.37)+.018*cos(a*18)
  };
  form(spine,'Threadbare shawl',shawl,[[.56,.139,.123,.118],[.514,.237,.193,.069],[.458,.332,.234,.056],
   [.359,.384,.263,.061],[.26,.385,.277,.055],[.18,.405,.292,.031]],40,(p,a,j,u)=>{
    pleat(p,a,j,u);if(j>=3)p[1]-=(1-cos(a))*.028*(j-2)
   });
  form(spine,'Knotted sash',red?yarn:braid,[[.104,.226,.19,.027],[.013,.23,.182,.02]],20);
  if(!rowing){
   form(body,'Black skirts',wool,[[.938,.208,.182,.022],[.784,.254,.212],[.60,.26,.234,-.024],
    [.37,.303,.265,-.032],[.158,.346,.285,-.044],[.065,.403,.327,-.063]],48,pleat);
   for(const d of [-1,1]){
    const foot=joint(body,'Stride',d*.135,.69,0);legs.push(foot);
    oval3(foot,'Slipper',boot,0,-.623,.049,.086,.076,.159,9,5)
   }
  }else for(const d of [-1,1]){
   rod(body,'Folded knee',wool,[d*.173,.36,0],[d*.221,.43,.371],.153,.149);
   rod(body,'Skirt',wool,[d*.221,.459,.371],[d*.145,.038,.615],.163,.174)
  }
  const charms=[];
  for(let j=-7;j<=7;j++){
   const t=j/7,x=t*.184,y=.204+.279*t*t,z=.38-.151*t*t;
   charms.push([x,y,z]);
   if(j%2===0)rod(spine,'Tooth',bone,[x,y,z],[x-.018,y-.06-.07*cos(j*4)**2,z+.017],.022,.003,6)
  }
  arc(spine,yarn,charms,charms.map(()=>.009),4);
  const paddle=joint(spine,'Oarlock',0,.192,.52);
  for(const d of [-1,1]){
   const arm=joint(spine,'Sleeve',d*.271,.412,.089);arms.push(arm);
   const elbow=[.136*d,d<0?-.325:-.29,.16],hand=rowing?[d*.031,-.22-d*.176,.431]:
    d>0?[.139,-.185,.435]:[-.045,-.637,.176];
   rod(arm,'Sleeve',shawl,[0,0,0],elbow,.125,.15,10);
   rod(arm,'Wrist',skin,elbow,hand,.068,.043,9);
   rod(arm,'Frayed cuff',wool,elbow,elbow.map((a,i)=>a*.36+hand[i]*.64),.136,.083,10);
   const grip=joint(arm,'Grip',...hand);
   grips.push(grip);
   oval3(grip,'Knuckles',skin,0,0,0,.057,.062,.052,9,6);
   for(let i=0;i<4;i++){
    const y=.04-i*.024;
    rod(grip,'Finger',skin,[d*.044,y,.02],[-d*.022,y-.009,.057],.015,.012,5)
   }
   if(!rowing&&d>0){
    arc(grip,bark3,[[.091,-1.091,.05],[0,-.29,.004],[0,.25,0],[-.069,.433,.014],[.034,.572,.031],[.081,.481,.022],[.023,.448,0]],[.018,.037,.033,.051,.038,.023,.006]);
    for(let i=0;i<6;i++)rod(grip,'Lashing',braid,[0,.1+i*.019,0],[0,.115+i*.019,0],.039,.04)
   }
  }
  if(rowing){
   rod(paddle,'Shaft',wood3,[-.46,.269,0],[1.249,-.729,0],.035,.043,10);
   const blade=joint(paddle,'Blade',1.237,-.721,0);blade.rotation.z=1.042;
   form(blade,'Paddle',wood3,[[0,.038,.04],[-.16,.042,.139],[-.69,.022,.152],[-.74,.012,.084]],10)
  }
  merge(body);
  return {body,spine,head,legs,arms,paddle,grips,scale:[1.19,1.09,1.14,1.06][id]}
 }
 const scenery=[],ladies=[];
 let skiff;
 function batch(g,x,s,range){
  const b=bakeScenery(g);b.updateMatrixWorld(true);
  for(const child of b.children)child.userData.staticArchitecture=child.userData.cullRigid=true;
  scenery.push({g:b,x,s,range})
 }
 function lantern(g,x,y,z,light){
  rod(g,'Hanger',blackIron,[x,y+.25,z],[x,y+.83,z],.023);
  const flame=paint(light,1);
  oval3(g,'River light',flame,x,y,z,.154,.245,.154,8,6);
  for(const d of [-1,1])rod(g,'Lantern cap',bronze,[x,y+.19*d,z],[x,y+.28*d,z],.203,.085);
  for(let i=0;i<5;i++){
   const X=x+.139*sin(i*1.257),Z=z+.139*cos(i*1.257);
   rod(g,'Lantern cage',blackIron,[X,y-.192,Z],[X,y+.19,Z],.014,.014,4)
  }
 }
 function portal(x,s,light,outdoor,blind){
  const y=floorLevel(x,s),g=joint(null,'River vault',x,y,-s);
  if(!outdoor)g.rotation.y=PI;
  if(outdoor){
   for(let j=-4;j<=4;j++){
    const h=2.7+1.2*cos(j*2.1)+3*(1-abs(j)/4);
    oval3(g,'Limestone outcrop',rockFace,j*1.1,h*.25,-2.35,2.4,h*.72,1.93,8,6,(p,a,k,u)=>{
     p[0]+=.33*sin(a*4+k);p[1]+=.33*cos(k+a*5);p[3]=u*2;p[4]=p[1]*.36
    })
   }
   boundary(x,s+2.68,10.86,4.12,5.4);
   for(const d of [-1,1])boundary(x+d*2.98,s-.18,2.6,1.83,3.6)
  }
  if(blind)oval3(g,'Into the dark',pit,0,.89,0,1.97,2.67,.21,16,7);
  for(const d of [-1,1])for(let j=0;j<4;j++){
   const b=block3(g,'Foundation',slate,1.793*d,-.08+.596*j,.29,.71,.648,1.15);
   b.rotation.z=.046*sin(d+j*7)
  }
  for(let i=-6;i<=6;i++){
   const a=PI*i/13,r=1.78+.067*sin(i*4.7);
   const b=block3(g,'Wedge stone',i?slate:braid,r*sin(a),1.99+r*cos(a),.33,.54,i?.72:.88,i?1.15:1.29,.86);
   b.rotation.z=-a
  }
  for(const d of [-1,1]){
   lantern(g,d*1.29,2.14,1.02,light);
   for(let j=0;j<6;j++){
    const X=d*(1.47+j*.16);
    arc(g,bark3,[[X,3.97-.18*j,.03],[X+.074,3.23-.24*j,.89],[X-.15,1.79+sin(j*4),1.01]],[.093,.054,.005],5)
   }
  }
  batch(g,x,s,outdoor?124:42)
 }
 function boat(){
  const g=joint(null,'Hollowed alder');
  for(const d of [-1,1]){
   const side=(t,v)=>{
    const b=t*2-1;
    return [d*(.23+.39*v)*(1-.9*b*b),-.17+.56*v+.36*b**4,b*1.83]
   };
   for(let j=0;j<5;j++){
    grid(g,'Planking',j%2?wood3:bark3,18,2,(u,v)=>[...side(u,(j+v)*.2),u,v]);
    const points=Array.from({length:13},(_,k)=>side(k/12,(j+1)*.2));
    arc(g,j===4?wood3:yarn,points,points.map(()=>j===4?.047:.014),5)
   }
   for(let j=-2;j<=2;j++)rod(g,'Rib',wood3,side(.5+j*.18,0),side(.5+j*.18,1),.031)
  }
  for(let j=-6;j<=6;j++)block3(g,'Seat',wood3,0,j===0?.306:.015,j*.215,(j===0?.99:.72)*(1-.015*j*j),.059,.22);
  for(const d of [-1,1])rod(g,'Prow',bark3,[0,.15,d*1.77],[0,.89,d*1.94],.11,.063);
  return bakeScenery(g)
 }
 function build(bed){
  for(const r of routes){
   portal(r.rx,r.rs,r.lamp,true,true);
   portal(r.x,389.42,r.lamp,false,true);
   portal(r.x,396.84,r.lamp,false,false)
  }
  const g=joint(null,'Missing bridge');
  for(const d of [-1,1]){
   for(const z of [-1,1]){
    const x=181+5.54*d,s=401.5+z*1.42,y=bed(x,s);
    rod(g,'Stolen span',bark3,[x,y-.65,-s],[x+d*.24,22.52,-s],.23,.151,9);
    boundary(x,s,.48,.48,7.7);
    for(let j=0;j<5;j++)rod(g,'Hemp',yarn,[x+d*.21,20.8+j*.059,-s],[x+d*.21,20.85+j*.059,-s],.22);
    rod(g,'Brace',wood3,[x,y+2,-s],[x+d*2.97,20.74,-s],.132);
    rod(g,'Beam',bark3,[181+2.14*d,20.77,-s],[181+14*d,20.81,-s],.176);
    const rope=[];
    for(let i=0;i<=15;i++)rope.push([x-.13*d-i*d*.31,22.07-i*.117-1.59*sin(i*PI/16)-1.3*(i/15)**7,-s]);
    arc(g,yarn,rope,rope.map(()=>.044),5)
   }
   for(let i=0;i<20;i++){
    const p=block3(g,'Wet plank',wood3,181+d*(2.8+i*.564),20.96,-401.47,.53,.139,3.38);
    p.rotation.set(.038*sin(i),.065*sin(i*7),i<2?-.42*d:.023*cos(i*6))
   }
   for(const s of [418,388.4]){
    const x=181+d*1.61,y=bed(x,s);
    rod(g,'Landing post',wood3,[x,y-.45,-s],[x,y+2.78,-s],.15,.11);
    lantern(g,x-.31*d,y+1.75,-s,d>0?routes[0].lamp:routes[1].lamp);
    rod(g,'Lintel',bark3,[x,y+2.61,-s],[x-.66*d,y+2.61,-s],.081)
   }
  }
  batch(g,181,403,48);
  boundary(181,402,2.53,4.05,1.28);
  skiff=boat();
  ladies.push({x:181,s:402,id:0},{x:186.15,s:398.4,id:1},{x:175.57,s:398.4,id:3});
  for(const a of ladies)if(a.id)boundary(a.x,a.s,.52,.52,1.46)
 }
 // Both grips live in the chest frame, so a single rigid transform can
 // align the shaft with their centres through the entire rowing cycle.
 const A=new T.Vector3(),B=new T.Vector3(),axis=new T.Vector3(1.709,-.998,0).normalize();
 function row(r,t){
  const reach=.21*cos(t);
  for(let i=0;i<2;i++){
   const arm=r.arms[i];arm.rotation.set((i?1:-1)*reach*(i?.55:1.06),.063*sin(t),.041*sin(t+i));
   (i?B:A).copy(r.grips[i].position).applyQuaternion(arm.quaternion).add(arm.position)
  }
  r.paddle.position.lerpVectors(A,B,.5);
  r.paddle.quaternion.setFromUnitVectors(axis,B.sub(A).normalize())
 }
 function draw(){
  for(const b of scenery)if(abs(b.x-viewX)<b.range&&abs(b.s-viewS)<b.range)drawTree(b.g);
  if(!skiff||abs(viewX-181)>32||abs(viewS-402)>28||!caveMix)return;
  const t=now*1.6,bob=.03*sin(t),sway=-.14+.045*cos(t*.47);
  skiff.position.set(181,14.82+bob,-402);skiff.rotation.set(.014*cos(t),PI+sway,.029*sin(t),'YXZ');
  skiff.updateMatrixWorld(true);drawTree(skiff);
  for(const a of ladies){
   const r=a.rig??=witch(a.id),g=r.body,b=a.id===0,k=t+a.x;
   const aim=Math.atan2(player.x-a.x,a.s-player.s);
   g.position.set(a.x,b?14.856+bob:floorLevel(a.x,a.s),-a.s);
   g.rotation.y=b?PI+sway:aim;g.scale.setScalar(r.scale);
   r.spine.rotation.set(b?.124*sin(t):.038*sin(k),b?.13*cos(t):.047*cos(k),.022*sin(k));
   r.head.rotation.set(.05*sin(k)-.06,b?.53*sin(aim-g.rotation.y):.12*cos(k*.68),.05*cos(k));
   if(b)row(r,t);else r.arms[0].rotation.x=.12*sin(k);
   g.updateMatrixWorld(true);drawTree(g,true)
  }
 }
 function hall(p){return caverns.at(p.x,p.s)?.n===6}
 function near(p){
  if(!p||p.eagle||p.dive||p.launch||p.freshWater||p.roof||voyage||offshore||combat||p.bout)return null;
  for(const q of gates)if(abs(p.x-q.x)<1.58&&abs(p.s-q.s)<2.39&&(q.outside?p.s<=q.s+1.77:hall(p)))return q;
  return null
 }
 let transit=null;
 function use(p){
  const q=near(p);
  if(!q||p.mounted)return false;
  if(wakePlayer()||p.flight||p.attack||p.hurt||p.dodge||rideTransition||p.traverse||p.hp<=0||globalThis.guardianChapter?.busy)return true;
  if(!saba?.wait&&companionMount?.transition){announce(L('Wait for Saba to dismount','დაელოდე საბას ჩამოსვლას'));return true}
  const to=q.exit,dir=to.outside?-1:1;
  const x=to.x,s=to.s+dir*3.33;
  const spot=safeSpot({x,s},.53,1.3);
  if(!spot||!!to.outside===hall(spot)){announce(L('The path is blocked','გზა ჩაკეტილია'));return true}
  transit={age:0,q,dir,spot,p};idleSeconds=0;
  if(opts.sound&&ac){noise(1.2,.12,280);tone(92,.76,.038,'sine',46)}
  return true
 }
 function tick(dt,draw,frameDt){
  const tr=transit;
  if(!tr||tr.p!==player){transit=null;return}
  tr.age+=dt;
  if(tr.age>=.41&&!tr.arrived){
   tr.arrived=true;
   const {q,spot,dir,p}=tr;
   heading=dir>0?0:PI;
   Object.assign(p,spot,{speed:0,angle:-heading,cameraRatio:1,rally:null,guard:false,queueCut:0});
   if(horseState)haltCall(horseState);
   if(saba&&!saba.wait){
    const partner=safeSpot({x:p.x+.79,s:p.s-dir*1.47},.43,1.3);
    if(companionMount){
     if(companionMount.state==='ridden')companionMount.state='waiting';
     haltCall(companionMount)
    }
    Object.assign(saba,partner||spot,{speed:0,angle:p.angle,mounted:false,path:null,routeTime:0,stalled:0,roam:null,
     flight:null,traverse:null,freshWater:null,jumpCue:null,mountBlend:null})
   }
   navKey='';navRoute=[];lastHud=-100;idleSeconds=0;
   caverns.tick(p,.04);checkpoint();announce(L(q.en,q.ka),2.4)
  }
  if(draw){
   paintWorld(frameDt);
   const f=clamp(Math.min(tr.age,.94-tr.age)/.355,0,1);
   ctx.save();ctx.fillStyle='rgba(4,9,11,'+f+')';ctx.fillRect(0,0,W,H);ctx.restore()
  }
  if(tr.age>=.94)transit=null
 }
 function prompt(p){
  const a=near(p);
  if(a){
   const verb=p.mounted?L('Dismount','ჩამოდი ცხენიდან'):L('Travel','გადასვლა');
   $('hint').textContent=(touch?'':'E · ')+verb+'  ·  '+L(a.en,a.ka);
   if(touch)$('boatAction').textContent=verb
  }else if(hall(p)&&!combat){
   $('hint').textContent=p.s<396&&abs(p.x-181)<2?L('South · Martvili Canyon','სამხრეთი · მარტვილის კანიონი'):
    L('Amber · Sector 3     /     Turquoise · Sector 9','ქარვისფერი · სექტორი 3     /     ფირუზისფერი · სექტორი 9')
  }else if(!combat&&abs(p.x-181)<5&&p.s>416&&p.s<426){
   $('hint').textContent=L('Follow the two lanterns south to the Cave of the Kajis','გაჰყევი ორ ფარანს სამხრეთით ქაჯების მღვიმისკენ')
  }
  if(hall(p)&&!waypoint&&!combat)$('task').textContent=L('Choose a passage','აირჩიე გასასვლელი')
 }
 function guide(p){
  if(!hall(p)||combat||p.s>410||p.s<396)return;
  for(const r of routes){
   const q=project({x:r.x,s:396.8},3.82);
   if(q.d<2.1||q.x<W*.018||q.x>W*.982||q.y<H*.11||q.y>H*.79)continue;
   const text=L(r.en,r.ka);
   ctx.save();ctx.font='bold '+clamp(H*.021,12,21)+'px Kartuli,Georgia,serif';
   const width=ctx.measureText(text).width+22;
   q.x=clamp(q.x,width*.5+6,W-width*.5-6);
   ctx.fillStyle='rgba(8,13,16,.76)';ctx.fillRect(q.x-width*.5,q.y-16,width,25);
   ctx.fillStyle=r.color;ctx.textAlign='center';ctx.fillText(text,q.x,q.y+2);ctx.restore()
  }
 }
 // An optional opening shot for the isolated visit. Campaign controls and
 // the normal quest camera are untouched. Start moving to take over.
 let shotTime=-1,startTime=0;
 function intro(){
  shotTime=0;startTime=0;toastTime=0;
  $('hud').hidden=true;$('chart').style.visibility='hidden';
  if(opts.sound&&ac)noise(2,.09,480)
 }
 function skip(){
  if(shotTime<0)return false;
  shotTime=-1;$('chart').style.visibility='';$('hud').hidden=mode!=='play';lastHud=-100;toastTime=0;return true
 }
 function reveal(dt,draw){
  if(shotTime<0)return false;
  if(!hall(player)||shotTime>=5.1||keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD||stickX||stickY){
   skip();return false
  }
  if(!draw)return true;
  const clock=performance.now();
  if(!startTime)startTime=clock;
  const elapsed=Math.min(5.1,(clock-startTime)/1000);
  now+=elapsed-shotTime;shotTime=elapsed;
  const t=shotTime/5.1,u=t*t*(3-2*t);
  frameWorld(181,402,PI-.34+.54*u,2.32+1.89*u,0,16.02+.49*u-floorLevel(181,402),.46,.15);
  presentWorld('field');caverns.overlay();
  ctx.save();
  ctx.fillStyle='#05080b';ctx.fillRect(0,0,W,.09*H);ctx.fillRect(0,.91*H,W,.09*H);
  ctx.textAlign='center';ctx.fillStyle='#eedbb3';
  ctx.font=clamp(H*.028,15,28)+'px Kartuli,Georgia,serif';
  ctx.fillText(L('The bridge is gone. The river still knows the way.','ხიდი აღარ არის. მდინარეს გზა ისევ ახსოვს.'),W*.5,H*.963,W*.92);
  ctx.globalAlpha=clamp(Math.max(1-shotTime*2.7,(shotTime-4.76)*3),0,1);
  ctx.fillStyle='#02080a';ctx.fillRect(0,0,W,H);ctx.restore();
  return true
 }
 return {routes,pins,witch,row,build,draw,near,use,tick,hall,prompt,guide,intro,skip,reveal,get traveling(){return !!transit},reset(){transit=null;skip()}}
})();
