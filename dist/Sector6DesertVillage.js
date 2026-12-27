/* A radial market, nine winding caravan lanes and satellite courtyards.
 * Uses Ediseu's figure primitives and its own deterministic layout seed.
 * Heights, actor anchors and lights use map coordinates (x,s); mesh z = -s.
 * Shared geometry is batched by the existing GPU instance collector. */
(function(root){
'use strict';
const C={x:724,s:1580},rx=181,rs=411,{sin,cos,PI,hypot}=Math;
function smooth(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
function grade(x,s,y){
 if(x<495||x>950||s<1118||s>2040)return y;
 const a=x-C.x,b=s-C.s,r=hypot(a/rx,b/rs),d=hypot(a,b);
 const w=1-smooth((r-1.015)/.16);
 if(!w)return y;
 // A shallow central saucer. Flat centres keep the rim and steps grounded.
 // Keep the entire 4 m terrain lattice underneath the coping, including
 // diagonal triangles. An apron spans the eased return to the sand.
 const bowl=28-1.55*(1-smooth((hypot(a,b*1.35)-13.4)/5.6));
 const ground=bowl+smooth((d-54)/70)*(.86*sin(b*.032)+1.3*cos(a*.026)+.4*sin(.04*a+.07*b));
 return y+w*(ground-y)
}
function buildDesertVillage(scene,terrainHeightFn,villageCenter=C){
 const cx=villageCenter.x,cs=villageCenter.s,H=terrainHeightFn;
 let state=294781;
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 const adobe=paint(0xd6a972),ochre=paint(0xc28d57),linen=paint(0xefe2c6),clay=paint(0xb35c3e),
  indigo=paint(0x3b4d6b),gold=paint(0xd99b26),wood=paint(0x5c4028),frond=paint(0x677c39),
  leaf=paint(0x90a353),shade=paint(0x826040),sand=paint(0xe2b676),water=paint(0x338b91,.51);
 const fabric=[gold,clay,indigo,linen].map(m=>({...m,windCloth:true}));
 const shadows=[],proto=new Map(),lots=[],shelters=[],market=[],horses=[],people=[],paths=[],towers=[];
 function cover(p,kind){
  const shelterPoint=npcWeather.registerShelter(p,kind);
  shelters.push(shelterPoint);return shelterPoint
 }
 const box=block3;
 // The world broad phase uses axis-aligned bounds. Keep the true wall axes
 // as well so an angled doorway or stall never blocks its own approach.
 function solid(p,w,d,h){
  const c=cos(p.a),v=sin(p.a);
  boundary(p.x,p.s,Math.abs(w*c)+Math.abs(d*v),Math.abs(d*c)+Math.abs(w*v),h);
  Object.assign(barriers.at(-1),{obb:true,c,v,halfW:w/2,halfD:d/2})
 }
 const bar=(g,a,b,r=.055,m=wood)=>rod(g,'Lashing',m,a,b,r,r,6);
 function put(g,x,s,angle=0,y=H(x,s),radius=10){
  g.position.set(x,y,-s);g.rotation.y=angle;g.updateMatrixWorld(true);
  if(scene.add)scene.add(g);else scene.push({g,x,s,r:radius,desert:true});
  return g
 }
 function prefab(key,make,x,s,angle=0,scale=1){
  let g=proto.get(key);
  if(!g){
   const a=joint(null,key);make(a);g=bakeScenery(a);proto.set(key,g)
  }
  const shade=key.startsWith('Alley shade');
  if(shade||key==='Palm'||key==='Date grove')shadows.push({x,s,h:shade?3.7:6.8,r:shade?4.53:3.31});
  // Object3D.clone copies userData, but geometry and GPU buffers remain shared.
  const b=g.clone();b.scale.setScalar(scale);
  if(key==='Palm'||key==='Date grove'){
   b.userData.trunkRadius=.44*scale;
   // A low foot obstacle keeps riders outside the bark. The lens uses
   // the continuous visibility mask instead of snapping its boom shorter.
   boundary(x,s,.68*scale,.68*scale,1.24);barriers.at(-1).hit=.34*scale
  }
  return put(b,x,s,angle)
 }
 function local(p,u,v){return {x:p.x+cos(p.a)*u+sin(p.a)*v,s:p.s+sin(p.a)*u-cos(p.a)*v}}
 function lamp(p,height,fire=false,base=H(p.x,p.s),hang=false){
  const tag={x:p.x,s:p.s,y:base+height};
  const light=fire?atmosphereLights.registerCampfire(tag,{sector:6}):atmosphereLights.registerLantern(tag,{sector:6,base:.88});
  if(fire){
   npcWeather.registerShelter(p,'fire');
   if(height<1)prefab('Coal brazier',g=>{
    form(g,'Forged iron',wood,[[.54,.37,.37],[.39,.354,.354],[.2,.132,.132],[-.19,.26,.26]],9);
    form(g,'Brass rim',ochre,[[.54,.38,.38],[.48,.38,.38]],9)
   },p.x,p.s)
  }else{const cage=prefab(hang?'Hanging lamp':'Oil lamp',g=>{
   const height=1.55;
   if(hang)bar(g,[0,height+.16,0],[0,2.78,0],.018);
   else bar(g,[0,-.31,0],[0,height-.08,0],.048);
   for(const v of [-.176,.176])box(g,'Finial',wood,0,height+v,0,.264,.068,.264);
   for(const i of [-1,1])for(const k of [-1,1])bar(g,[i*.109,height-.18,k*.109],[i*.109,height+.18,k*.109],.019)
  },p.x,p.s,0,height/1.55);
   cage.position.y=base;cage.updateMatrixWorld(true)
  }
  return light
 }
 // One profile for both the walk surface and visible sandstone. Shallow
 // bevels replace the old discontinuous 39 cm jumps at the three edges.
 const rim=[[0,0],[9.42,0],[10.23,.627],[10.95,.627],[11.49,1.049],
  [12.12,1.049],[12.69,1.578],[19.2,1.578],[20,1.55]];
 function shoreHeight(d){
  for(let i=1;i<rim.length;i++){
   const [b,h]=rim[i];if(d>b)continue;
   const [a,l]=rim[i-1];return l+(h-l)*(d-a)/(b-a)
  }
 }
 function basin(g){
  form(g,'Spring',water,[[.43,.001,.001],[.43,10.19,10.19/1.35]],80);
  for(let i=1;i<rim.length-1;i++){
   const [l,y]=rim[i],[r,h]=rim[i+1];
   form(g,i<6?'Sandstone coping':'Apron',i<6?(i%2?ochre:adobe):sand,
    [[y,l,l/1.35],[h,r,r/1.35]],80)
  }
  form(g,'Apron edge',sand,[[1.578,19.2,19.2/1.35],[.83,19.63,19.63/1.35]],80)
 }
 function palm(g){
  for(let j=0;j<15;j++){
   const h=j*.44,x=h<2?h*.03:h<5?.06+(h-2)*.193:.64+(h-5)*.38;
   form(g,'Palm bark',j%3?shade:wood,[[h+.11,.35-.02*h,.35-.02*h,0,x+.03],[h,.38-.02*h,.38-.02*h,0,x]],8)
  }
  form(g,'Leaning date palm',wood,[[7,.17,.18,0,1.4],[5,.24,.22,0,.64],[2,.33,.31,0,.06],[-.55,.49,.41]],8);
  for(let j=0;j<11;j++){
   const t=j*2.4;
   grid(g,'Pinnae',j%2?leaf:frond,2,17,(u,v)=>{
    const k=(u-.5)*1.55*sin(v*PI)*(.87+.13*cos(v*PI*16)),d=v*(3.4+j%3*.36);
    return [1.4+cos(t)*d+sin(t)*k,7+sin(v*PI)*1.28-v*v*(j%4+.4)*.5-.54*Math.abs(k),sin(t)*d-cos(t)*k]
   })
  }
  for(let i=0;i<3;i++)oval3(g,'Dates',ochre,1.4+.38*cos(i*2),6.52,.39*sin(i*2),.2,.42,.22,5,3)
 }
 function goods(g){
  box(g,'Crate',wood,-.69,.32,0,.89,.8,.78);
  oval3(g,'Sand skirt',sand,-1.06,-.085,.22,.73,.31,.59,7,3);
  for(const j of [-1,1])box(g,'Band',ochre,-.69+j*.3,.32,0,.065,.83,.82);
  for(let j=0;j<3;j++){
   const h=j===2?.73:0,x=.27+.54*j,z=.24*j;
   form(g,'Amphora',j===2?adobe:clay,[[h+.79,.09,.09,z,x],[h+.77,.16,.16,z,x],[h+.58,.095,.095,z,x],[h+.47,.26,.26,z,x],[h+.22,.23,.23,z,x],[h-.04,.12,.12,z,x]],8);
   if(j===2)box(g,'Plinth',wood,x,.31,z,.61,.79,.66)
  }
  form(g,'Reed basket',ochre,[[.49,.38,.38,.89,-.28],[-.03,.28,.27,.89,-.28]],9);
  for(let k=0;k<4;k++)form(g,'Weave',sand,[[.13*k+.075,.31+k*.025,.31+k*.025,.89,-.28],[.13*k+.038,.31+k*.025,.31+k*.025,.89,-.28]],9)
 }
 function rug(g,z,y,width,length){
  box(g,'Carpet',clay,0,y,z,width,.035,length);
  for(const side of [-1,1])for(let k=0;k<2;k++)
   box(g,'Woven border',k?linen:indigo,side*(width/2-.19-k*.17),y+.023,z,k?.052:.21,.016,length);
  for(let i=-2;i<=2;i++)box(g,'Diamond',gold,0,y+.028,z+i*length*.17,.38,.014,.38).rotation.y=PI/4
 }
 function tarp(g,m,w,d,h,peak=0){
  grid(g,'Tensioned canvas',m,8,5,(u,v)=>[(u-.5)*w,h+peak*(1-Math.abs(2*u-1))-.36*sin(PI*v)-.23*sin(PI*2*u)**2+.27*(u-.5),(v-.5)*d]);
  for(const i of [-1,1])for(const j of [-1,1])bar(g,[i*w/2,-.32,j*d/2],[i*w/2,h+.18,j*d/2],.082)
 }
 function flag(g,x,y,z,index){
  bar(g,[x,y-3,z],[x,y+.15,z],.08);
  grid(g,'Split pennant',fabric[index%4],6,3,(u,v)=>[x+.08+2.45*u,y-v*(1.36-(u>.95?.39*sin(PI*v):0))-.36*u,z+.22*sin(7*u)])
 }
 function tower(g){
  box(g,'Bastion',ochre,0,2.81,0,5.82,6.83,5.82,.72);
  box(g,'Platform',wood,0,6.29,0,5.3,.32,5.31);
  for(const i of [-1,1])for(const j of [-1,1]){
   bar(g,[2.2*i,5,2.2*j],[2.2*i,9.65,2.2*j],.134);
   bar(g,[2.2*i,7.38,2.2*j],[-2.2*i,7.38,2.2*j])
  }
  form(g,'Lookout',fabric[1],[[11,.12,.12],[9.31,4.06,4.06]],4,null,-PI*.75,PI*1.25);
  flag(g,0,13.5,0,2)
 }
 function cart(g){
  box(g,'Wagon bed',wood,0,.79,0,2.11,.22,3.04);
  for(const i of [-1,1]){
   box(g,'Rail',ochre,i,.98,0,.18,.6,3.04);
   bar(g,[i*.73,.75,1],[i*.74,.37,3.3],.08);
   for(const j of [-1,1]){
    const wheel=joint(g,'Spoked rim',i*1.24,.65,j*.97);wheel.rotation.z=PI/2;
    form(wheel,'Wheel',wood,[[.07,.69,.69],[-.07,.69,.69]],12);
    for(let k=0;k<4;k++)bar(wheel,[.68*sin(k*.785),0,.68*cos(k*.785)],[-.68*sin(k*.785),0,-.68*cos(k*.785)],.04)
   }
  }
  const b=joint(g,'Load',0,.92,0);goods(b)
 }
 // Each former trader consumed one layout draw. Retain that draw so
 // saved positions, homes, wells and roads have exactly their v90 sites.
 function reservePlot(){rand()}
 const kit=oasisArchitecture({adobe,ochre,clay,indigo,wood,linen,gold,sand,frond,leaf,bar,box,flag,
  rug,palm,goods,solid,cover,local,lamp,shadows,H,cx,cs,put});
 function site(x,s,a,n){
  const p=kit.spec(lots.length,x,s,a),stallLot=p.type==='stall';
  kit.place(p);lots.push(p);a=p.a;
  if(stallLot)market.push(p);
  if(!stallLot&&![7,16,17,19].includes(p.id)){
   // Accumulation on the side facing the prevailing west wind.
   const drift=local(p,-3.49*p.scale,-.87+1.4*sin(a));
   prefab('Drift',g=>oval3(g,'Drifting sand',sand,0,-.15,0,2.71,.67,1.53,9,4),drift.x,drift.s,PI/2+.29*sin(a))
  }
  if(n%2===0&&![7,13,16,17,19].includes(p.id)){const q=local(p,-2.89,3.3);prefab('Trade goods',goods,q.x,q.s,a)}
  return p
 }
 const bazaar=joint(null,'Oasis');basin(bazaar);put(bakeScenery(bazaar),cx,cs,0,H(cx,cs),17);
 for(let i=0;i<16;i++){
  const t=i*PI/8;
  if(i%4!==0)prefab('Palm',palm,cx+14*cos(t),cs+11*sin(t),t,.73+rand()*.48);
  prefab('Reeds',g=>{for(let j=0;j<11;j++)bar(g,[.12*j,-.34,0],[.13*j,.45+rand()*.56,.28*sin(j)],.043,frond)},cx+9.75*cos(t),cs+7*sin(t),t)
 }
 for(let i=0;i<20;i++){
  const t=i*PI/10+.14;if(i%5===0)continue;
  const x=cx+24*sin(t),s=cs-22*cos(t);
  const p=site(x,s,t+PI,i%4);
  // Span adjacent stalls, leaving the four cardinal lanes open.
  if(i%5===2||i%5===4){
   const prev=market.at(-2),mid={x:(x+prev.x)*.5,s:(s+prev.s)*.5};
   const a=Math.atan2(s-prev.s,x-prev.x);
   prefab('Silk bridge'+i%4,g=>{
    grid(g,'Striped fly',fabric[i%4],10,6,(u,v)=>[
     (u-.5)*8.64,3.89+.39*(v-.5)-.47*sin(u*PI)-.11*sin(v*PI),5.13*(v-.5)]);
    for(const k of [-1,1]){
     bar(g,[k*3.68,2.76,-2.26],[k*3.68,3.84,-2.26],.061);
     bar(g,[k*3.68,2.76,2.26],[k*3.68,4.14,2.26],.061)
    }
   },mid.x,mid.s,a);
   shadows.push({...mid,h:3.62,r:3.7});cover(mid,'awning')
  }
  if(i%2){const ember=local(p,2,4.86);lamp(ember,.55,true);reservePlot()}
 }
 // Grand reception tent, raised dais and individually walkable treads.
 const chief=joint(null,'Council hall'),north=cs+46;
 box(chief,'Dais',ochre,0,.42,0,17,1.16,13,.95);
 shadows.push({x:cx,s:north,h:5.5,r:7.51});
 box(chief,'Boardwalk',wood,0,.94,0,16.48,.16,12.81);
 const canopy=joint(chief,'Royal pavilion',0,1,0);
 kit.chief(canopy,cx,north);
 box(canopy,'Seat',wood,0,.37,-3.37,2.36,.68,1.43);
 box(canopy,'Chair back',wood,0,1.23,-3.94,2.36,2.42,.25,.88);
 box(canopy,'Seat pad',gold,0,.79,-3.31,2.25,.21,1.29);
 for(const i of [-1,1])bar(canopy,[i*1.1,0,-3.92],[i*1.1,2.66,-3.92],.107,gold);
 for(let i=0;i<5;i++){
  box(chief,'Stairs',adobe,0,.2*i,6.77+.68*(4-i),6,.4,.74);
  box(chief,'Runner',clay,0,.2*i+.21,6.77+.68*(4-i),3.7,.025,.71)
 }
 for(const j of [-1,1]){

  form(chief,'Bronze fire basket',wood,[[1.46,.76,.76,7,j*4],[.81,.26,.26,7,j*4],[0,.48,.48,7,j*4]],9);
  lamp({x:cx+4*j,s:north-7},1.66,true)
 }
 put(bakeScenery(chief),cx,north,0,H(cx,north),16);

 // Arc length rings are broken into asymmetrical neighbourhoods. Keep
 // caravan routes and the two older eastern-pass camps clear of building lots.
 function point(i,r){
  const t=i*2*PI/9+.15+.15*sin(7*r+i);
  return {x:cx+rx*r*sin(t),s:cs-rs*r*cos(t)}
 }
 for(let i=0;i<9;i++){
  const path=joint(null,'Ochre caravan trail');
  grid(path,'Road',paint(0xd1a468),2,160,(u,v)=>{
   const r=.059+.943*v,p=point(i,r),q=point(i,r+.001),a=Math.atan2(q.s-p.s,q.x-p.x);
   const x=p.x+sin(a)*(u-.5)*5,s=p.s-cos(a)*(u-.5)*5;
   return [x-cx,H(x,s)+.075,cs-s]
  });
  put(bakeScenery(path),cx,cs,0,0,439);paths.push(path.name);
  for(let j=0;j<10;j++){
   const r=.205+j*.077+rand()*.015,p=point(i,r),q=point(i,r+.001),a=Math.atan2(q.s-p.s,q.x-p.x);
   if(hypot(p.x-cx,p.s-cs)<45||hypot(p.x-cx,p.s-north)<20)continue;
   for(const sign of [-1,1]){
    if(rand()<.14)continue;
    const d=sign*(7.6+rand()*2.5),x=p.x+sin(a)*d,s=p.s-cos(a)*d;
    if(hypot(x-847,s-1732)<33||lots.some(l=>hypot(x-l.x,s-l.s)<12.1))continue;
    const n=Math.floor(rand()*4);reservePlot();
    const o=site(x,s,a+(sign>0?PI:0),n);
    if(j%4===1&&sign===1){
     const fire=local(o,2.17,5.78);lamp(fire,.68,true);reservePlot()
    }
   }
   if(j===3){
    prefab('Alley shade'+(i%4),g=>tarp(g,fabric[i%4],10.5,6.5,4.1,.57),p.x,p.s,a+PI/2);
    cover({x:p.x,s:p.s},'awning');
    prefab('Date grove',palm,p.x+5,p.s-4,a)
   }
  }
  if(i%3===0){
   const p=point(i,1),q=point(i,.999);
   // Offset the guard tower from the lane and orient the lookout toward the dunes.
   p.a=Math.atan2(p.x-q.x,q.s-p.s);p.x+=10*cos(p.a);p.s+=10*sin(p.a);
   towers.push(p);prefab('Watchtower',tower,p.x,p.s,p.a);solid(p,5.82,5.82,9)
  }
  const m=point(i,.967),q=point(i,.966),yaw=Math.atan2(m.x-q.x,q.s-m.s);
  m.x-=8*cos(yaw);m.s-=8*sin(yaw);
  prefab('Caravan',cart,m.x-4*cos(yaw),m.s-4*sin(yaw),yaw);
  prefab('Hitch',g=>{for(const j of [-1,1])bar(g,[j*2,-.5,0],[j*2,1.47,0],.12);bar(g,[-2,1.16,0],[2,1.16,0],.09)},m.x,m.s,yaw);
  const horse={x:m.x+sin(yaw)*1.66,s:m.s-cos(yaw)*1.66,angle:yaw+PI,phase:i,speed:0,state:'hitched'};
  horses.push(horse);npcWeather.register(horse,'horses')
 }
 OasisLife.populate({cx,cs,people,lots,horses,towers,local,cover,put,solid,H,shadows});
 const Hbase=H(cx,north),basinBase=H(cx,cs);
 return {center:{x:cx,s:cs},buildings:kit.sites,styles:kit.styles,radii:{x:rx,s:rs},shadows,lots,market,shelters,towers,horses,people,paths,
  deck(x,s){
   if(Math.abs(x-cx)>20||s<cs-15||s>north+7)return kit.deck(x,s);
   const edge=hypot(x-cx,1.35*(s-cs));
   if(edge<20)return basinBase+shoreHeight(edge);
   const d=Math.abs(x-cx),z=north-s;
   if(d<8.5&&Math.abs(z)<=6.5)return Hbase+1;
   if(d<3&&z>6.5&&z<9.87)return Hbase+.2*(5-Math.floor((z-6.5)/.68))
  }}
}
root.buildDesertVillage=buildDesertVillage;root.desertGrade=grade
})(globalThis);
