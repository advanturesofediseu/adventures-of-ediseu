const viewRiver0={};
// Highland Falls to the Martvili bridge. Distances are metres east/north
// of 42°E / 42°N. The pier is just upstream of the downstream bridge rail.
const riverTour=(()=>{
 const start={x:115.155984,s:985.62728},exit={x:124.835043,s:315.70352};
 const end=exit.s+.98,berth=121.72;
 const docks=[
  {x:109.4,s:start.s,w:8.8,y:12.64},
  {x:126.38,s:exit.s,w:6.72,y:waterLevel(exit.s)+.74}
 ];
 const mix=(a,b,t)=>a+(b-a)*seaSmooth(t);
 function level(s){
  return mix(waterLevel(s),12,(s-855)/125)
 }
 function center(s){
  let x=riverX(s);
  if(s>965)return mix(mix(x,start.x,(s-965)/15),118,(s-start.s)/10);
  if(s<337)return mix(x,berth,(337-s)/16*seaSmooth((s-307)/8));
  return mix(riverX(603),x,(Math.abs(s-603)-4)/12)
 }
 function width(s){
  if(s>983)return Math.max(s<1000?6:0,20*Math.sqrt(Math.max(0,1-((s-1002)/19)**2)));
  return 6+4*canyonWeight(s)
 }
 // Carve after the lake and snow shelf, including both banks of the throat.
 // The surface ends *inside* the bank to avoid bright vertical seams.
 function grade(x,s,y){
  const d=Math.abs(x-center(s)),w=width(s),h=level(s);
  if(s<306&&d<w+3){
   // Keep the lower Ksani reach under the same moving surface as the tour.
   const bed=h-.46+.86*seaSmooth((d-3.35)/2.35);
   y=mix(bed,y,(d-w)/3);
   if(s<=300)return y
  }
  if(s>994){
   const k=seaSmooth((1018-s)/3);
   return mix(y,Math.min(y,h-1.25),k*seaSmooth((w-d-1)/4))
  }
  const towpath=s<323&&x>126&&x<143;
  if(!towpath&&d>w+10)return y;
  const channel=h-.82+.052*sin(x*1.1+s*.7);
  let bank=mix(channel,h+.59,(d-w+2.6)/2.1);
  if(s>983)bank=mix(bank,Math.min(bank,y),seaSmooth((s-983)/8)*seaSmooth((w-1-d)/3));
  let result=mix(bank,y,(d-w+.36)/(s>851?7:3));
  if(s<316&&d>w-1){
   const b=Math.abs(x-riverX(310));
   result=mix(result,y,seaSmooth((b-5)/2)*seaSmooth((6-Math.abs(s-310))/3))
  }
  if(Math.abs(s-603)<10){
   const b=Math.abs(x-riverX(603));
   result=mix(result,waterLevel(603)+3.67,seaSmooth((b-4.3)/2.7)*seaSmooth((10-Math.abs(s-603))/7)*seaSmooth((15-b)/6))
  }
  if(s>981&&x<114)result=mix(result,Math.min(result,12.53),seaSmooth((s-981)/3)*seaSmooth((990-s)/3));
  // A level apron merges into the existing bridge abutment. Ease back
  // into the village terrace rather than cutting a vertical wall at its foot.
  if(s<323&&x>122){
   const ramp=docks[1].y-.09+.8*seaSmooth((315-s)/3)+.24*Math.max(0,x-130);
   const k=seaSmooth((x-125)/2.4)*seaSmooth((143-x)/10)*seaSmooth((s-310)/2)*seaSmooth((323-s)/5);
   result=mix(result,ramp,k);
   if(x<131)result=mix(result,Math.min(result,docks[1].y-.09),seaSmooth((s-312)/2)*seaSmooth((321-s)/4)*seaSmooth((131-x)/1.5))
  }
  return mix(y,result,(s-300)/6)
 }
 function deck(x,s){
  for(const p of docks)if(Math.abs(p.s-s)<=1.52&&Math.abs(p.x-x)<=p.w/2)return p.y
 }
 const channels=[];
 function build(){
  channels.length=0;
  atlasSize.current=[128,128];textures.current={w:128,h:128,data:new Uint32Array(128*128).fill(0xff90813b)};
  const water=ink('current',0,0,127,127);
  for(let a=-52;a<1021;a+=32){
   const length=Math.min(32,1021-a),g=joint(null,'Highland current');
   grid(g,'Meltwater',water,4,length*2,(u,v)=>{
    const s=a+v*length;
    return [center(s)+(2*u-1)*width(s),level(s),-s,u,v]
   },true);
   g.updateMatrixWorld();channels.push({g,s:a+length/2,x:center(a+length/2)})
  }
  for(const p of docks){
   const g=joint(null,'River landing'),n=Math.ceil(p.w/.39),pitch=p.w/n;
   for(let i=0;i<n;i++){
    regionSolid(g,'Oak plank',wood3,(i+.5)*pitch-p.w/2,-.085,0,pitch-.009,.17,3.06);
   }
   for(const side of [-1,1]){
    regionSolid(g,'Stringer',wood3,0,-.28,side*1.17,p.w,.29,.25);
    for(let k=-1;k<=1;k++){
     const x=k*(p.w/2-.19),z=side*1.38;
     rod(g,'Mooring post',wood3,[x,-2.3,z],[x,.62,z],.121,.113,9);
     for(let j=0;j<3;j++)rod(g,'Hawser',paint(0xccac76),[x,.32+j*.066,z],[x,.375+j*.066,z],.136,.136,9);
     rod(g,'Cap',bronze,[x,.61,z],[x,.67,z],.12,.12,9)
    }
   }
   putStructure(g,p.x,p.s,0,p.y,8)
  }
 }
 function water(){
  if(viewS< -110||viewS>1380||Math.abs(viewX-100)>415)return;
  for(const a of channels){
   const q=locationOf(a,viewRiver0);
   if(q.s>=-32&&q.s<(gpu?365:203)&&Math.abs(q.x)<Math.max(0,q.s)*W/(2*F)+42)drawTree(a.g)
  }
 }
 const boat={id:1};
 function reset(){
  Object.assign(boat,start,{yaw:Math.PI,turn:0,pull:0,stroke:0,speed:0,level:12,trim:0,state:'ready',timer:0})
 }
 reset();
 function near(p){
  return p&&!combat&&!voyage&&!offshore&&!rideTransition&&!p.mounted&&!p.flight&&!p.bathing&&!p.attack&&!p.dodge&&!p.roof&&!p.launch&&!p.eagle&&!p.traverse&&!p.tavern&&distance(p,start)<4.4
 }
 function interact(){
  if(voyage?.tour){
   if(boat.state==='landed')disembark();
   return true
  }
  if(!near(player))return false;
  if(boat.state!=='ready'){announce(L('Boat returning','ნავი ბრუნდება'));return true}
  haltCall(horseState);player.whistle=0;
  if(companionMount)haltCall(companionMount);
  const crew=!!saba&&!saba.wait;
  if(crew)stopPartnerRide();
  for(const p of crew?[player,saba]:[player]){
   Object.assign(p,start,{speed:0,freshWater:null,guard:false,mounted:false,angle:-pi});
   delete p.rally
  }
  voyage={tour:true,bank:{hunt:Math.random()<.05,time:-1},boat,crew,look:0,phase:0,swim:0,depth:0,...start};
  keys={};boat.state='tour';idleSeconds=0;
  $('hud').classList.toggle('boating',true);$('leaveBoat').style.display='none';
  $('bark').hidden=true;$('toast').textContent='';$('damage').style.opacity=0;
  checkpoint();return true
 }
 function saveLocation(data){
  if(voyage?.tour)Object.assign(data,{x:112,s:start.s,heading:pi/2,mounted:false})
 }
 function disembark(){
  if(!voyage?.tour||boat.state!=='landed')return;
  const crew=voyage.crew;
  voyage=null;keys={};heading=pi/2;
  Object.assign(player,exit,{speed:0,angle:-heading});
  if(crew&&saba)Object.assign(saba,{x:exit.x-1.19,s:exit.s+.52,angle:-heading,speed:0});
  $('hud').classList.toggle('boating',false);$('leaveBoat').style.display='';
  boat.state='return';boat.timer=0;
  lastHud=-100;lastDraw=now;stillKey='';idleSeconds=0;
  hitchOutside(horseState,player,-1);
  if(crew)hitchOutside(partnerHorse(),player,1);
  stopAmbient();checkpoint();
  announce(L('Martvili bridge · River landing','მარტვილის ხიდი · ნავმისადგომი'))
 }
 // One encounter per crossing. Its clock advances even when a frame is skipped.
 const bend=555,hold=new T.Vector3(),grip=new T.Vector3();
 let stag,wolf,thicket;
 const fox={kind:0,phase:2,s:bend+2.15,angle:-Math.PI/2};
 function bankCamera(b,yaw,zoom,rise,horizon){
  const a=b.s-bend,k=seaSmooth((39-a)/21)*seaSmooth((a+14)/9);
  if(!k){frameWorld(b.x,b.s,yaw,zoom,0,b.level+rise-floorLevel(b.x,b.s),horizon,0);return}
  const t=voyage.bank.time,reach=seaSmooth((a-15)/18)*8+seaSmooth((t-1.83)/2.82)*9;
  const x=center(bend)-5.5-reach;
  // Keep the eye over water while tracking the bank independently of the hull.
  const angle=yaw-.24*k,arm=zoom-4*k;
  const cx=b.x-arm*sin(angle),cs=b.s-arm*cos(angle);
  const aim=Math.atan2(x-cx,bend-cs)+voyage.look;
  const pan=k*Math.atan2(sin(aim-angle),cos(aim-angle));
  const distance=Math.hypot(x-cx,bend-cs);
  const height=mix(rise,2.23,k);
  frameWorld(b.x,b.s,angle+pan,arm*cos(pan),arm*sin(pan),b.level+height-floorLevel(b.x,b.s),
   mix(horizon,.48-(height-.84)*F/(H*distance),k),0)
 }
 function drawBank(){
  const a=boat.s-bend;
  if(a>39||a< -14||typeof riverAnimals==='undefined')return;
  const t=voyage.bank.time;
  const cover=t<0?(globalThis.npcWeather?.cover||0):0;
  const inwards=Math.max(cover,seaSmooth((a-15)/18)),retreat=seaSmooth((-a-1)/12);
  const x=center(bend)-5.02,drink=(1-cover)*seaSmooth((18-a)/4)*(1-seaSmooth(-a/3));
  const drag=seaSmooth((t-1.83)/2.82),fall=seaSmooth((t-1.26)/.57);
  if(!thicket){
   const stand=joint(null,'Riverside firs');
   for(const [i,s] of [553.7,555.3,557.3,558.6].entries()){
    const fir=conifer(true,1,i);
    fir.scale.setScalar(5.4+.86*i);fir.position.set(x-8,floorLevel(x-8,s)-.42,-s);stand.add(fir)
   }
   thicket=bakeScenery(stand);thicket.updateMatrixWorld(true)
  }
  drawTree(thicket);
  if(t<4.65&&retreat<1){
   stag??=riverAnimals.make('deer');
   const dx=x-10*inwards-10*retreat;
   const walking=clamp((inwards+retreat)*7,0,1)*(1-inwards);
   riverAnimals.pose(stag,now*2+dx*3,walking,drink*(1-fall),fall,0);
   const tilt=.42*drink*(1-fall);
   stag.root.rotation.set(tilt,pi/2+pi*seaSmooth(-a/2)*(t<0?1:0),0,'YXZ');
   stag.root.position.set(dx,floorLevel(dx,bend),-bend);stag.root.scale.y=1-.22*cover;
   stag.root.updateMatrixWorld(true);
   if(drink>0&&fall===0){
    const muzzle=hold.setFromMatrixPosition(stag.nose.matrixWorld);
    stag.root.position.y+=(level(bend)+.025+.012*sin(now*7)-muzzle.y)*drink;
    stag.root.updateMatrixWorld(true)
   }
   if(t>=0){
    wolf??=riverAnimals.make('wolf');
    const run=seaSmooth(t/1.38),bite=seaSmooth((t-1.07)/.33);
    const wx=x-11*(1-run)-10*drag;
    riverAnimals.pose(wolf,now*2+wx*4,clamp((1-run+drag)*9,0,1),0,0,bite);
    wolf.root.rotation.y=pi/2+.53*sin(run*pi);
    wolf.root.position.set(wx,floorLevel(wx,bend),-bend+.24+1.48*sin(run*pi));
    wolf.root.updateMatrixWorld(true);
    // Attach at the actual jaw and scruff so limb motion cannot break contact.
    grip.setFromMatrixPosition(wolf.jaw.matrixWorld);
    hold.setFromMatrixPosition(stag.neck.matrixWorld);
    stag.root.position.addScaledVector(grip.sub(hold),bite);
    stag.root.updateMatrixWorld(true);drawTree(wolf.root,true)
   }
   drawTree(stag.root,true)
  }
  const flee=t<0?seaSmooth((1-a)/13):seaSmooth((t-.55)/2);
  if(flee<1){
   fox.x=center(fox.s)-4.82-10*(inwards+flee);
   fox.stride=fox.x*6;fox.speed=clamp((inwards+flee)*20,0,3);
   fox.angle=-pi/2+pi*seaSmooth(flee*8);
   const f=poseFox(fox),sip=drink*(1-seaSmooth(flee*12));
   f.g.scale.setScalar(1.16);f.g.rotation.x=T.MathUtils.lerp(f.g.rotation.x,.53,sip);
   f.head.rotation.x+=1.02*sip;f.g.position.y=T.MathUtils.lerp(f.g.position.y,level(fox.s)-.115+.013*sin(6*now),sip);
   f.g.updateMatrixWorld(true);drawTree(f.g,true)
  }
 }
 function advance(dt){
  const b=boat,back=b.state==='return';
  if(!back&&b.state!=='tour')return;
  b.timer+=dt;
  const distanceLeft=back?start.s-b.s:b.s-end;
  // Retrace the channel stern first so the long hull never swings into a pier.
  const slope=(center(b.s+1)-center(b.s-1))*.5;
  b.speed=Math.min(back?17:12,b.timer*4,Math.sqrt(6*distanceLeft));
  if(!back){
   const a=b.s-bend,bank=voyage.bank;
   b.speed=Math.min(b.speed,3.1+8.9*seaSmooth(Math.max((a-13)/16,(-4-a)/13)));
   if(bank.hunt&&a<=11)bank.time=bank.time<0?0:bank.time+dt
  }
  b.s=clamp(b.s+(back?1:-1)*dt*b.speed/Math.hypot(1,slope),end,start.s);
  b.x=center(b.s);b.level=level(b.s);
  b.yaw=pi+Math.atan((center(b.s+2)-center(b.s-2))*.25);
  b.trim=Math.atan((level(b.s-1)-level(b.s+1))*.5/Math.hypot(1,slope));
  const prior=b.stroke;
  b.stroke+=dt*(1.7+.23*b.speed);b.pull=back?0:Math.min(1,b.speed/3);
  if(back){if(b.s>=start.s)reset();return}
  Object.assign(voyage,{s:b.s,x:b.x});heading=b.yaw;
  seaPosition(player,b);
  if(voyage.crew&&saba)seaPosition(saba,b);
  if(b.s<=end){
   b.state='landed';b.speed=b.pull=b.timer=0;
   $('leaveBoat').style.display='';$('leaveBoat').textContent=touch?L('Step ashore','ნაპირზე გადასვლა'):L('E · Step ashore','E · ნაპირზე გადასვლა')
  }else oarSound(b,prior,voyage.crew)
 }
 function draw(){
  const b=boat,v=voyage;
  if(!v?.tour&&Math.hypot(b.x-viewX,b.s-viewS)>118)return;
  if(v?.tour)drawBank();
  seaHull(b,true);
  if(v?.tour){
   if(v.crew&&saba)seaArcher(b,b.pull,v);
   seaHero(v,b)
  }
  drawTree(b.rig.g);
  if(b.speed>1){
   const w=b.rig.wake;
   w.position.set(b.x,b.level+.046,-b.s);
   w.rotation.set(b.state==='return'?-b.trim:b.trim,-b.yaw+(b.state==='return'?pi:0),0,'YXZ');
   w.scale.set(1,1,Math.min(1,b.speed/6)*(.91+.09*sin(now*5)));w.updateMatrixWorld(true);drawTree(w)
  }
 }
 function tick(dt,render){
  const b=boat;
  if(b.state==='landed'){
   b.timer+=dt;
   if(b.timer>=5){disembark();return}
  }else advance(dt);
  if(!render)return;
  updateAmbient();
  const under=seaSmooth((20-Math.abs(b.s-599))/9);
  const zoom=8.9-2.2*under,angle=(.24+voyage.look)*(1-under);
  // Ease the camera into the straight underpass before the bow gets there.
  const yaw=mix(b.yaw+angle,pi,under*seaSmooth((14-Math.abs(b.s-603))/10));
  const rise=3.76-1.26*under+Math.max(0,-b.trim)*zoom;
  bankCamera(b,yaw,zoom,rise,.245+.105*under);
  headwaters.draw();draw();
  if(gpu)gpu.flush();else ctx.putImageData(frame,0,0);
  weather();
  $('zone').textContent=L('Highland Falls · River tour','მთის ჩანჩქერი · მდინარის ტური');
  $('task').textContent=L('Martvili bridge','მარტვილის ხიდი')+' · '+Math.ceil(b.s-end)+L(' m',' მ');
  $('hint').textContent=b.state==='landed'?L('The boat will return upstream','ნავი უკან დაბრუნდება'):L('Look around · The boat follows the river','მიმოიხედე · ნავი მდინარეს მიუყვება')
 }
 return {start,exit,end,level,center,width,grade,deck,build,water,boat,reset,near,interact,saveLocation,advance,draw,tick}
})();
