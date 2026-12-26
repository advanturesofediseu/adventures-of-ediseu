const viewTreasure0={};
// One active cache in each expansion sector and on each island, plus three in the old kingdom.
// Persistent positions are per campaign slot. Rolling them never advances the scenery seed.
const treasure=(()=>{
 const zones=islands.map(a=>({island:a})).concat(
  [{x:-191,s:131,w:119,h:133},{x:4,s:416,w:197,h:131},{x:-67,s:744,w:181,h:138}]);
 for(let i=1;i<=9;i++){
  const col=i%5;
  zones.push({x:col?304+(col-.5)*639:-12,s:i<5?496:1584,w:263,h:432})
 }
 const chests=[],slots=zones.map(()=>({x:0,s:0})),openingChest={q:{x:0,s:0},time:0};
 let rig,burst=null;
 function canStand(q,z){
  if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.s))return false;
  const {x,s}=q;
  if(z.island?reef(z.island,x,s)<16:Math.abs(x-z.x)>z.w||Math.abs(s-z.s)>z.h||dryDistance(x,s)<18)return false;
  if((!sector(x,s)&&(Math.abs(x-riverX(s))<15||mireDepth(x,s)>0))||polarPool(x,s)||
     (typeof wildlands!=='undefined'&&wildlands.wet(x,s))||
     palaceGround(x,s)||inCottage(q,1)||!clearPoint(x,s,1.65,obstaclesNear(x,s,4)))return false;
  const y=floorLevel(x,s);
  return [[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>Math.abs(floorLevel(x+a,s+b)-y)<.36)
 }
 function place(z,old){
  const a=z.island;
  for(let j=0;j<200;j++){
   let q;
   if(a){
    const t=Math.random()*2*pi,r=a.r*(.24+.51*Math.random());
    q={x:a.x+r*cos(t),s:a.s+r*sin(t)}
   }else q={x:z.x+(2*Math.random()-1)*z.w,s:z.s+(2*Math.random()-1)*z.h};
   if(old&&distance(old,q)<(a?49:105))continue;
   if(chests.every(b=>distance(b,q)>35)&&canStand(q,z))return q
  }
  // Bounded deterministic fallback for a crowded patch or a repeated random source.
  const center=a||z;
  for(let j=1;j<=900;j++){
   const r=Math.sqrt(j/900),q={x:center.x+cos(2.4*j)*r*(a?.r||z.w),s:center.s+sin(2.4*j)*r*(a?.r||z.h)};
   if((!old||distance(old,q)>35)&&canStand(q,z))return q
  }
 }
 function reset(data){
  chests.length=0;burst=null;
  for(const [i,z] of zones.entries()){
   const q=data?.[i];
   const pos=canStand(q,z)&&chests.every(b=>distance(q,b)>30)?q:place(z);
   chests.push(Object.assign(slots[i],pos))
  }
  warmEffect('treasure')
 }
 function near(p){
  if(!p||combat||p.mounted||p.roof||p.flight||rideTransition||p.traverse||p.eagle||p.launch||p.attack||p.dodge||p.tavern||offshore||voyage)return;
  for(const q of chests)if(Math.abs(p.x-q.x)<2.4&&distance(p,q)<2.4&&freeLine(p,q,.15))return q
 }
 function open(p){
  const q=near(p);if(!q)return false;
  const next=place(zones[chests.indexOf(q)],q);
  if(!next)return false;
  burst=openingChest;burst.time=now;burst.q.x=q.x;burst.q.s=q.s;
  q.x=next.x;q.s=next.s;satchel.addCoins(15);checkpoint();
  effect('treasure',.14);
  announce(L('Treasure found · +15 gold','განძი · +15 ოქრო'),2.5);
  return true
 }
 function model(){
  const g=joint(null,'Walnut coffer'),lid=joint(null,'Lid');
  const wood={...wood3,tint:0xbe7942},iron=paint(0x362b27,.55),glint=paint(0xffdb67,1);
  for(let j=0;j<4;j++)regionSolid(g,'Plank',wood,0,.053+.109*j,0,1.01,.105,.64);
  for(const y of [.055,.426])regionSolid(g,'Brass rail',bronze,0,y,0,1.055,.058,.675);
  regionSolid(g,'Golden seam',glint,0,.465,0,1.045,.024,.671);
  for(let side of [-1,1])for(const x of [-.385,.385]){
   regionSolid(g,'Strap',iron,x,.24,side*.326,.088,.425,.043);
   for(const y of [.119,.36])oval3(g,'Stud',gold,x,y,side*.353,.023,.023,.017,5,3)
  }
  for(let k=-5;k<=5;k++){
   const t=k*.268;
   for(const x of [0,-.385,.385]){
    const slat=regionSolid(lid,'Curved lid',x?iron:wood,x,.21*cos(t),.325+.287*sin(t),x?.092:1.032,x?.133:.104,.096);
    slat.rotation.x=t
   }
  }
  for(const z of [-.363,.363]){
   regionSolid(g,'Lock plate',gold,0,.394,z,.169,.183,.05);
   regionSolid(g,'Keyhole',iron,0,.397,z*1.084,.035,.078,.015)
  }
  const box=bakeScenery(g),top=bakeScenery(lid);
  top.position.set(0,.46,-.325);box.add(top);
  return {box,lid:top,spark:oval3(joint(null,'Spark'),'Gold dust',glint,0,0,0,.022,.042,.022,5,3)}
 }

 function draw(){
  for(let i=0;i<=chests.length;i++){
   const opening=i===chests.length,age=opening&&burst?now-burst.time:0;
   if(opening&&(!burst||age>1.05))continue;
   const q=opening?burst.q:chests[i];
   if(Math.abs(q.x-viewX)>62||Math.abs(q.s-viewS)>62)continue;
   const v=locationOf(q,viewTreasure0);if(v.s<-.8||Math.abs(v.x)>v.s*W/(2*F)+2)continue;
   const {box,lid,spark}=rig??=model(),y=floorLevel(q.x,q.s);
   box.position.set(q.x,y-.032,-q.s);box.rotation.y=q.x*.3;
   box.scale.setScalar(opening?1-seaSmooth((age-.4)/.38):1);
   lid.rotation.x=opening?-1.61*seaSmooth(age/.34):0;
   if(!opening||age<.78){box.updateMatrixWorld(true);drawTree(box)}
   for(let j=0;j<(opening?16:7);j++){
    const t=opening?age:(now*.56+j/7)%1,a=j*2.4+now*.9,r=opening?.13+.55*t:.43;
    spark.position.set(q.x+r*cos(a),y+.52+(opening?3.8*t-3*t*t:t*.85),-q.s+r*sin(a));
    spark.scale.setScalar((.1+sin(pi*t))*(opening?2.1:1.15));spark.updateMatrixWorld();drawTree(spark)
   }
  }
 }
 function glow(){
  for(const q of chests){
   if(Math.abs(q.s-viewS)>56||Math.abs(q.x-viewX)>56)continue;
   const p=project(q,.56);
   if(p.d<1.6||p.d>56||p.x<0||p.x>W||p.y<0||p.y>H||!freeLine(player,q,.06))continue;
   const r=clamp(p.f*.93,9,H*.21);
   ctx.save();ctx.globalCompositeOperation='lighter';
   const light=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
   light.addColorStop(0,'rgba(255,194,60,.46)');light.addColorStop(.42,'rgba(255,161,22,.21)');light.addColorStop(1,'rgba(250,124,10,0)');
   ctx.globalAlpha=(.77+.18*sin(now*3.6))*(1-seaSmooth((p.d-39)/17));
   ctx.fillStyle=light;ctx.fillRect(p.x-r,p.y-r,2*r,2*r);ctx.restore()
  }
 }
 return {reset,near,open,draw,glow,snapshot:()=>chests.map(({x,s})=>({x,s})),get all(){return chests}}
})();
