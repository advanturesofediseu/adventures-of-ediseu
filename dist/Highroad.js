// The royal high road. North is +s. The terrain, two renderers, maps,
// navigation, entrances and tree clearances share one survey in metres.
const highroad=(()=>{
 const {PI,sin,cos,hypot,abs,min,max,floor}=Math;
 const sat=t=>min(1,max(0,t)),ease=t=>(t=sat(t),t*t*(3-2*t));
 let seed=274310;
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const place=(p,u,z)=>({x:p.x+p.c*u+p.v*z,s:p.s+p.v*u-p.c*z});
 const frame=(x,s,y,yaw=0)=>({x,s,y,yaw,c:cos(yaw),v:sin(yaw)});
 const towns=[
  ['royalVillage','Royal Village','სამეფო სოფელი',1824,308,14,0,[-53,-35,-17,17,35,53],[-44,-24,15,32,50]],
  ['woodland','Woodland Hamlet','ტყის სოფელი',1664,416,18,0,[-34,-15,21],[-24,16,34]],
  ['mountain','Mountain Village','მთის სოფელი',2120,492,39,0,[-31,-14,16,34],[-22,15,32]],
  ['farming','Farming Hamlet','მიწათმოქმედთა სოფელი',2072,864,17,PI/2,[-26,0,26],[-16,14]]
 ].map(([id,en,ka,x,s,y,yaw,north,south],i)=>({
  ...frame(x,s,y,yaw),id,en,ka,i,north,south,span:[68,46,48,41][i]
 }));
 const exits=[{id:'eastRoad',en:'Eastern Pass · Sector 4',ka:'აღმოსავლეთის უღელტეხილი · სექტორი 4',x:2360,s:524},
  {id:'tradeRoad',en:'Caravan Road · Sector 8',ka:'ქარავნის გზა · სექტორი 8',x:2130,s:1627}];
 const ring={id:'chidaoba',x:1824,s:257,en:'Chidaoba',ka:'ჭიდაობა'};
 const pins=[...towns,...exits,ring];
 landmarks.push(...pins);
 const homes=[],roads=[],bins=new Map(),mask=new Uint8Array(2048*2048);
 const originX=1152,originS=96,scale=1.25;
 const key=(x,s)=>floor(x/32)+floor(s/32)*128;
 // Round bends without overshooting the surveyed elevations.
 function lane(width,points,mode='road',smooth=true){
  const pts=[],r=width/2;
  for(let i=0;i<points.length-1;i++){
   const a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(points.length-1,i+2)];
   const n=Math.ceil(hypot(c[0]-b[0],c[1]-b[1])/7);
   for(let j=0;j<n;j++){
    const t=j/n;
    const f=k=>b[k]+(c[k]-b[k])*t+(smooth?.5*t*(1-t)*((1-t)*(2*b[k]-a[k]-c[k])+t*(2*c[k]-b[k]-d[k])):0);
    pts.push({x:f(0),s:f(1),y:b[2]+(c[2]-b[2])*t})
   }
  }
  const [x,s,y]=points.at(-1);pts.push({x,s,y});
  // Cache the route bounds once instead of scanning all samples on both map passes.
  let x0=Infinity,s0=Infinity,x1=-Infinity,s1=-Infinity;
  for(const a of pts){x0=Math.min(x0,a.x);x1=Math.max(x1,a.x);s0=Math.min(s0,a.s);s1=Math.max(s1,a.s)}
  roads.push({pts,r,mode,x0,x1,s0,s1});
  return pts
 }
 const west=lane(6.3,[[1216,498,9],[1236,498,9],[1261,493,13],[1310,504,20],[1378,474,28],[1436,481,31],[1512,429,21],[1570,416,15],[1617,416,18],[1664,416,18],[1664,376,18],[1682,347,16],[1720,318,14],[1758,308,14],[1824,308,14]]);
 const east=lane(7,[[1824,308,14],[1894,308,14],[1936,327,16],[1964,340,18],[1992,340,18],[2020,340,18],[2056,352,23],[2106,386,31],[2120,438,39],[2120,492,39]]);
 const pass=lane(6,[[2120,492,39],[2174,492,39],[2224,476,32],[2267,480,24],[2320,515,17],[2360,524,16]]);
 const north=lane(6.6,[[2120,492,39],[2120,531,39],[2147,602,34],[2118,696,25],[2072,794,17],[2072,864,17],[2072,927,17],[2036,994,16],[2049,1045,20],[2098,1101,31],[2124,1158,27],[2129,1228,17],[2135,1310,18],[2157,1420,22],[2130,1525,16],[2130,1627,15]]);
 const royal=lane(8,[[1824,269,14],[1824,308,14],[1824,350,14],[1824,363,12.94],[1832.58,374,13.6]],'royal',false);
 const south=lane(3.7,[[1824,269,14],[1824,263,14],[1824,257,14]],'path',false);
 const ramp=[];
 for(let z=218;z>=86;z-=4)ramp.push([1882-58*((z-86)/143)**2,592-z,0]);
 const climb=lane(6.6,[...ramp,[1882,510,0],[1882,578,0],[1872,582,0]],'ramp',false);
 const bridges=[{x:1225,s:498,y:9,len:18,w:5},{x:1992,s:340,y:18,len:24,w:6.4}];
 for(const t of towns){
  const spur=(x,z)=>{const p=place(t,x,z);return [p.x,p.s,t.y]};
  if(t.i===1||t.i===2)lane(4.5,[spur(0,0),spur(t.i===1?43:-41,0)],'path');
  for(const side of [-1,1])for(const u of side<0?t.north:t.south){
   const z=side*(11.9+roll()*3.1),p=place(t,u,z);
   const h=frame(p.x,p.s,t.y,t.yaw+(side>0?PI:0)+(roll()-.5)*.29);
   h.t=t;h.style=(homes.length+t.i)%4;homes.push(h);
   const door=place(h,0,3.6),gate=place(h,0,7.2);
   lane(2.25,[[door.x,door.s,t.y],[gate.x,gate.s,t.y],spur(u+roll()*1.6-.8,z*.24),spur(u,0)],'path')
  }
 }
 function project(a,x,s){return sat(((x-a.x)*a.dx+(s-a.s)*a.ds)*a.inv)}
 function distance2(a,x,s,f){return (x-a.x-f*a.dx)**2+(s-a.s-f*a.ds)**2}
 function survey(){
  for(const {pts,r,mode} of roads)for(let i=1;i<pts.length;i++){
   const p=pts[i-1],q=pts[i],dx=q.x-p.x,ds=q.s-p.s;
   const a={...p,dx,ds,dy:q.y-p.y,inv:1/(dx*dx+ds*ds)};
   if(mode!=='path'&&mode!=='ramp'){
    for(let u=floor((p.x-42)/32);u<=floor((p.x+42)/32);u++)
     for(let v=floor((p.s-42)/32);v<=floor((p.s+42)/32);v++){
      const k=u+128*v;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(a)
     }
   }
   if(mode==='ramp'&&p.s>=510)continue;
   const mx=floor((p.x-originX)*scale),ms=floor((p.s-originS)*scale);
   for(let j=ms-16;j<=ms+16;j++)for(let k=mx-16;k<=mx+16;k++){
    const x=originX+(k+.5)/scale,s=originS+(j+.5)/scale;
    const d=Math.sqrt(distance2(a,x,s,project(a,x,s)));
    if(d>r+1.1)continue;
    const edge=r-d+.24*sin(x*2.4+s)+.18*cos(s*1.7-x*.56);
    const tread=mode==='path'?.84:.82+.16*ease((d-.25)/.96);
    const idx=k+j*2048;mask[idx]=max(mask[idx],floor(255*tread*ease((edge+.68)/1.22)))
   }
  }
 }
 survey();
 function near(x,s,d){
  if(abs(x-ring.x)<14+d&&hypot(x-ring.x,s-ring.s)<10+d)return true;
  const a=bins.get(key(x,s));
  return !!a&&a.some(p=>distance2(p,x,s,project(p,x,s))<d*d)
 }
 function lot(t,x,s){return max(abs((x-t.x)*t.c+(s-t.s)*t.v)-t.span,abs((x-t.x)*t.v-(s-t.s)*t.c)-27)}
 function grade(x,s,base){
  if(x<1227||x>2400||s<218||s>1665)return base;
  let y=base;
  const cells=bins.get(key(x,s));
  if(cells){
   let best=36**2,h=y;
   for(const a of cells){
    const f=project(a,x,s),d=distance2(a,x,s,f);
    if(d<best){h=a.y+f*a.dy;best=d}
   }
   const influence=ease((35-Math.sqrt(best))/27)*ease((x-1227)/8);
   y+=(h-y)*influence
  }
  if(x>1540&&x<2240&&s<1000){
   for(const t of towns){
    // Let the meadow stream keep its bed below the hamlet's west lip.
    const edge=t.id==='farming'&&typeof husbandry!=='undefined'?ease((x-2024)/16):1;
    y+=(t.y-y)*ease((48-lot(t,x,s))/43)*edge
   }
   if(abs(x-1992)<24&&abs(s-340)<74)y-=7.4*ease((12-abs(x-1992-4*sin((s-340)*.045)))/8)*ease((74-abs(s-340))/46)
  }
  if(abs(x-ring.x)<26&&abs(s-ring.s)<26)y+=(14-y)*ease((24-hypot(x-ring.x,s-ring.s))/13);
  return y
 }
 function deck(x,s){
  for(const b of bridges)if(abs(s-b.s)<=b.w/2&&abs(x-b.x)<=b.len/2)return b.y+.6*(1-((x-b.x)*2/b.len)**2);
  return null
 }
 function inside(x,s,pad=0){
  if(x<1590||s<260||x>2200||s>925)return null;
  for(const h of homes){
   const dx=x-h.x,ds=s-h.s;
   if(abs(dx*h.c+ds*h.v)<5.55+pad&&abs(dx*h.v-ds*h.c)<3.62+pad)return h
  }
  return null
 }
 const pieces=[],trees=[],cache=new Map(),sides=[-1,1];
 const timber=OasisCraft.dye(0x68432e,'oasisWood'),chestnut=OasisCraft.dye(0x926440,'oasisWood');
 chestnut.coat=timber.coat=1;
 const stone=ink('rubbleWall',-.5,-.5,511.5,511.5,.04,0xffedca);
 const foot={...stone,tint:0xb1a38b},clay=OasisCraft.dye(0xb85d35,'oasisClay');
 const glow={...paint(0xffbb61),candle:.7},soot=paint(0x201912),moss=paint(0x56672c);
 const box=(g,m,x,y,z,w,h,d,t=1)=>block3(g,'Joinery',m,x,y,z,w,h,d,t);
 const wall=(g,m,x,y,z,w,h,d)=>courses(g,'Fieldstone',x,y,z,w,h,d,1,m);
 const beam=(g,m,a,b,r=.075)=>rod(g,'Timber',m,a,b,r,r,7);
 function solid(p,u,z,w,d,h){
  const {c,v}=p;
  barriers.push({...place(p,u,z),w:w*abs(c)+d*abs(v),d:d*abs(c)+w*abs(v),h,obb:true,c,v,halfW:w/2,halfD:d/2,wildland:true,riverhouse:true})
 }
 function add(p,g,r,far=145,close=0){
  g.position.set(p.x,p.y,-p.s);g.rotation.y=p.yaw;g.updateMatrixWorld(true);
  pieces.push({x:p.x,s:p.s,r,g,far,close})
 }
 function model(p,name,fn,r,far,close){
  if(!cache.has(name)){
   const g=joint(null,name);fn(g);cache.set(name,OasisCraft.finish(g))
  }
  add(p,cache.get(name).clone(),r,far,close)
 }
 function shingles(){
  // Sun-bleached split shakes, offset joints and shadows under the laps.
  atlasSize.shakes=[512,512];
  const data=new Uint32Array(512*512);
  for(let j=0;j<16;j++)for(let i=0;i<32;i++){
   const tone=147+roll()*55,offset=(j%2)*8,phase=roll()*9;
   for(let v=0;v<32;v++)for(let u=0;u<16;u++){
    const y=v+.47*sin(phase+u*.5),x=u+.35*sin(v*.13+phase);
    const light=(.65+.35*ease(y/22))*(.46+.54*ease(min(x,16-x)/1.4))*(1-.68*ease((y-29)/2));
    const b=floor(light*(tone+21*roll()+12*sin(x*2+phase)+7*cos(5*x+.13*v)));
    data[(j*32+v)*512+((i*16+u+offset)&511)]=0xff000000|(b*.72<<16)|(b*.86<<8)|b
   }
  }
  textures.shakes={w:512,h:512,data}
 }
 function windowBay(g,x,y,z,color,shutters,lit){
  box(g,soot,x,y,z,.99,1.44,.092);
  box(g,lit?glow:paint(0x3c3932),x,y,z+.05,.74,1.14,.032);
  for(const k of sides){
   box(g,timber,x+k*.445,y,z+.095,.105,1.37,.17);
   box(g,foot,x,y+k*.71,z+.057,1.27,.14,.33);
   if(shutters){
    const f=joint(g,'Open shutter',x+k*.49,y,z+.1);f.rotation.y=-k*.29;
    for(let j=0;j<3;j++)box(f,color,k*(j+.5)*.162,0,0,.154,1.31,.075);
    for(const j of sides)box(f,timber,k*.24,j*.42,.05,.5,.082,.05)
   }
  }
  box(g,timber,x,y,z+.092,.048,1.21,.055);
  box(g,timber,x,y+.14,z+.092,.83,.062,.055)
 }
 function house(g,i,detail){
  const field={...stone,tint:[0xffe4b4,0xe8cca4,0xd2cfbe,0xffdea4][i]};
  const shutters=OasisCraft.dye([0x926f48,0x576147,0x735748,0x784131][i],'oasisWood');
  const roof=ink('shakes',0,0,511,511,0,[0xd3c5bd,0xad9e8d,0x9498a3,0xcfac88][i]);
  const rise=[2.7,2.93,3.32,2.5][i],top=3.74+rise;
  wall(g,field,0,1.82,-3.55,11.6,3.84,.5);
  for(const k of sides){
   wall(g,field,k*3.4,1.82,3.55,4.8,3.84,.5);
   wall(g,field,k*5.54,1.82,0,.52,3.84,6.6);
   const end=joint(g,'Gable',5.8*k,0,0);end.rotation.y=k*PI/2;
   for(const j of sides)grid(end,'Loft',field,1,1,(u,v)=>[j*3.8*u,3.74+rise*(1-u)*(1-v),0,u,1-(1-u)*(1-v)],j===-1);
   for(const j of sides){
    const span=4.42;
    grid(g,'Split chestnut shingles',roof,1,1,(u,v)=>[j*6.32*u,top-rise*span/3.8*v,k*span*v,u,v],j!==k);
   }
   box(g,timber,0,top-rise*4.42/3.8-.09,k*4.38,12.68,.19,.17);
   for(const j of sides)beam(g,timber,[k*6.28,top+.03,0],[k*6.28,top-rise*4.42/3.8,4.48*j],.12);
   wall(g,field,k*4.87,top-.68,0,.95,3.52,1.03);
   box(g,foot,k*4.87,top+.89,0,1.14,.25,1.24);
   box(g,soot,k*4.87,top+1.1,0,.65,.05,.7);
   if(!detail)continue;
   for(const j of sides){
    windowBay(end,j*1.16,1.94,.021,shutters,true,i===2&&j===1);
    windowBay(end,j*.9,4.37,.026,shutters,false,false);
    windowBay(g,k*(j<0?2.21:4.41),1.95,3.81,shutters,true,(k===1&&j===1)||i===1);
    const back=joint(g,'Rear window',3*k,0,-3.81);back.rotation.y=PI;
    if(j===1)windowBay(back,0,1.94,0,shutters,true,false);
    for(let n=0;n<9;n++){
     const w=n%2?.56:.34;
     box(g,n%3?field:foot,k*(5.86-w/2),.207+.411*n,j*(3.89-(.9-w)/2),w,.398,.9-w)
    }
   }
   wall(g,foot,k*3.44,.27,3.58,4.82,.62,.58);
   wall(g,foot,k*5.58,.27,0,.62,.62,7.29);
   box(g,timber,k*1.04,1.34,3.82,.21,2.71,.31);
   for(let n=0;n<13;n++)beam(g,timber,[n-6,top-rise*4.32/3.8-.145,k*4.32],[n-6,top-rise*3.51/3.8-.145,k*3.51],.078)
  }
  box(g,timber,0,3.2,3.55,2.06,1.07,.49);
  box(g,timber,0,top+.04,0,12.79,.17,.2);
  if(!detail)return;
  for(const side of sides){
   const verge=joint(g,'Herb border',3.94*side,0,5.13);
   for(let j=0;j<11;j++){
    const shrubbery=shrub(j%4?7:8,1,j%3);
    const r=.31+.39*(1+sin(i*234+j*4+side));
    shrubbery.scale.set(r,r*.74,r);
    shrubbery.position.set((j-5)*.43,.025,.31*sin(9*j+i)+.23);
    verge.add(shrubbery)
   }
   if(side>0||i===2){
    for(let j=-1;j<2;j++)box(verge,timber,1.95*j,.47,1.03,.12,1.03+.08*sin(j*2),.12);
    for(const h of [.29,.73])box(verge,chestnut,0,h,1.03,4.25,.11,.11)
   }
  }
  box(g,chestnut,0,2.72,3.82,2.63,.26,.42);
  // The door is hung open against the inside wall. The threshold is flush.
  for(let i=0;i<8;i++)box(g,chestnut,1.13+i*.226,1.29,3.21,.216,2.56,.1);
  for(const y of [.4,2.15])box(g,blackIron,1.93,y,3.14,1.77,.12,.08);
  for(let j=0;j<4;j++){
   const x=(i%2?1:-1)*(5.48-.16*j);
   for(let k=0;k<9-j;k++)oval3(g,'Detail',moss,x+.12*sin(k*2+j),3.54-k*.21,3.91+.023*j,.16,.154,.065,5,3)
  }
  // Logs stored under the overhang.
  for(let n=0;n<4;n++)for(let j=0;j<7-n;j++)rod(g,'Split logs',bark3,[-4.5+.24*j+n*.12,.14+.21*n,3.84],[-4.5+.24*j+n*.12,.14+.21*n,4.43+.09*sin(j)],.123,.115,7)
 }
 function interior(g,i){
  for(let n=-5;n<=5;n++)box(g,chestnut,n*.965,.009,0,.953,.06,6.72);
  for(let n=-3;n<=3;n++)box(g,timber,n*1.57,3.21,0,.19,.22,6.74);
  grid(g,'Ceiling',timber,1,1,(u,v)=>[(u-.5)*11.25,3.37,(v-.5)*7]);
  grid(g,'Woven runner',royalRug,1,1,(u,v)=>[(u-.5)*2.45,.052,(v-.5)*4.6]);
  box(g,foot,-4.76,1.6,0,1.13,3.2,2.27);
  box(g,soot,-4.15,.79,0,.12,1.45,1.65);
  for(const k of sides)box(g,stone,-4.03,.86,k*.96,.68,1.7,.36);
  box(g,timber,-4.06,1.71,0,1.02,.21,2.56);
  for(let n=-2;n<=2;n++)oval3(g,'Detail',glow,-3.98,.3,.26*n,.13,.16+.12*cos(n*4),.145,6,4);
  box(g,timber,3.28,.86,-.3,1.35,.16,2.31);
  for(const k of sides)for(const j of sides)box(g,timber,3.28+k*.52,.42,-.3+j*.91,.12,.83,.12);
  box(g,chestnut,2.12,.52,-.31,.51,.14,1.98);
  for(const k of sides)box(g,timber,2.12,.28,-.31+k*.8,.32,.5,.14);
  OasisCraft.amphora(g,clay,3.33,.94,-.99,.51,bronze);
  box(g,timber,-2.6,.34,-2.52,2.68,.6,1.22);
  box(g,OasisCraft.dye([0x803523,0x405448,0x454868,0xa77532][i],'oasisCloth'),-2.6,.68,-2.52,2.66,.19,1.25);
  oval3(g,'Detail',paint(0xe5cf9f),-3.54,.81,-2.52,.37,.16,.52,9,5);
  for(let j=0;j<3;j++)OasisCraft.amphora(g,clay,4.57,.03,1.12+.68*j,.74+.16*sin(j*3+i),bronze)
 }
 function installHome(h){
  model(h,'Stone cottage '+h.style,g=>house(g,h.style,true),10,86);
  model(h,'Distant cottage '+h.style,g=>house(g,h.style,false),10,305,86);
  model(h,'Hearth room '+h.style,g=>interior(g,h.style),9,23);
  for(const k of sides)if(k>0||h.style===2)solid(h,k*3.94,6.16,4.24,.16,.99);
  solid(h,0,-3.55,11.6,.5,5.5);
  for(const k of sides){
   solid(h,k*3.4,3.55,4.8,.5,4);solid(h,k*5.54,0,.52,6.7,5.5)
  }
  solid(h,2.97,-.31,2.07,2.32,1);solid(h,-4.6,0,1.63,2.39,3);
  solid(h,-2.6,-2.52,2.7,1.23,.78);solid(h,-3.8,4.13,1.66,.58,.88);
  if(typeof atmosphereLights!=='undefined'){
   atmosphereLights.registerCampfire({...place(h,-4.87,0),y:h.y+4.91+[2.7,2.93,3.32,2.5][h.style]},{sector:3,always:true,smokeOnly:true});
   atmosphereLights.registerLantern({...place(h,-3.4,0),y:h.y+1.2},{sector:3,always:true,base:1.3})
  }
 }
 function crossing(b){
  const p=frame(b.x,b.s,b.y),w=b.w,l=b.len;
  const g=joint(null,'Packhorse bridge');
  for(let i=0;i<24;i++){
   const x=l*((i+.5)/24-.5),y=.60*(1-(2*x/l)**2),h=.55+4.3*(2*x/l)**2;
   box(g,foot,x,y-h/2-.05,0,l/24+.008,h,w);
   if(b.x>1230||i>2)for(const k of sides){
    box(g,stone,x,y+.39,k*(w/2-.18),l/24-.013,.92,.42);
    box(g,foot,x,y+.91,k*(w/2-.18),l/24-.012,.15,.54)
   }
  }
  for(let i=0;i<6;i++)grid(g,'Deck',coping,4,1,(u,v)=>{
   const a=(i+u)/3-1;return [l*.5*a,.60*(1-a*a),w*(v-.5)]
  });
  const cut=b.x<1230?l/8:0;
  for(const k of sides)solid(p,cut/2,k*(w/2-.18),l-cut,.48,1.05);
  add(p,OasisCraft.finish(g),16,255)
 }
 function lantern(p,sign){
  model(p,sign?'Waypost':'Lantern',g=>{
   box(g,foot,0,.23,0,.48,.7,.46,.74);
   box(g,timber,0,1.68,0,.16,3.4,.16);
   box(g,chestnut,.33,3.15,0,1.21,.12,.14);
   beam(g,timber,[0,2.59,0],[.49,3.12,0],.056);
   box(g,blackIron,.72,2.95,0,.036,.31,.036);
   box(g,glow,.72,2.63,0,.25,.44,.25);
   for(const k of sides)box(g,blackIron,.72,2.63+k*.25,0,.38,.09,.38);
   if(sign)for(const k of sides){
    const y=1.94+.25*k;
    box(g,chestnut,.23*k,y,.14,1.67,.36,.13);
    box(g,bronze,.37*k,y,.22,.86,.036,.022);
    for(const j of sides)beam(g,bronze,[.78*k,y,.225],[.53*k,y+.11*j,.225],.025)
   }
  },4,116);
  solid(p,0,0,.36,.36,3.3);
  if(typeof atmosphereLights!=='undefined')atmosphereLights.registerLantern({...place(p,.72,0),y:p.y+2.63},{sector:sector(p.x,p.s),base:1.12})
 }
 function sheep(g){
  const wool=OasisCraft.dye(0xe0d2ad,'oasisCloth');
  for(const j of sides)for(const k of sides)beam(g,soot,[j*.19,.05,k*.31],[j*.23,.68,k*.31],.059);
  oval3(g,'Detail',wool,0,.72,0,.42,.44,.68,10,7);
  for(let i=0;i<10;i++)oval3(g,'Detail',wool,sin(i*2.4)*.24,.8+cos(i*2.4)*.19,-.41+.09*i,.225,.247,.24,7,4);
  oval3(g,'Detail',soot,0,.58,.64,.207,.304,.18,9,6);
  oval3(g,'Detail',wool,0,.84,.57,.23,.135,.21,7,5);
  for(const k of sides){
   oval3(g,'Detail',soot,.2*k,.73,.62,.147,.06,.092,7,4);
   oval3(g,'Detail',bronze,.139*k,.63,.779,.033,.035,.021,5,3)
  }
 }
 function yard(t,u,z,flock){
  const a=place(t,u,z),p=frame(a.x,a.s,t.y,t.yaw);
  model(p,flock?'Sheepfold':'Kitchen garden',g=>{
   for(const k of sides){
    for(let j=-3;j<=3;j++)box(g,timber,j*2,.56,k*3,.16,1.31,.16);
    for(let j=-1;j<=1;j++)box(g,timber,6*k,.56,j*1.5,.16,1.31,.16);
    for(const y of [.47,.96]){
     box(g,chestnut,0,y,k*3,12,.126,.091);
     box(g,chestnut,k*6,y,0,.091,.126,6)
    }
   }
   if(!flock){
    for(let j=-1;j<=1;j++){
     box(g,paint(0x593d2a),0,.08,1.61*j,10,.2,1.35,.95);
     for(let i=-6;i<=6;i++){
      for(const k of sides)oval3(g,'Detail',moss,.74*i+.12*k,.41,1.61*j,.219,.313,.196,6,4);
      oval3(g,'Detail',j?paint(0xa43b21):paint(0xc99b37),.74*i,.46,j*1.61+.145,.146,.14,.16,6,4)
     }
    }
   }
  },8,108);
  if(flock){
   for(let j=0;j<5;j++){
    const q=place(p,-4+j*1.91,1.51*sin(j*3.97));
    model(frame(q.x,q.s,t.y,roll()*6.28),'Grazing sheep',sheep,1.3,92)
   }
  }
  solid(p,0,0,12.19,6.19,1.15)
 }
 function square(t){
  const pos=(u,z)=>{const p=place(t,u,z);return frame(p.x,p.s,t.y,t.yaw)};
  const well=pos(-6.6,-6.1);
  model(well,'Well',g=>OasisCraft.well(g,foot,soot,timber,chestnut,clay),3,113);
  solid(well,0,0,2.51,2.51,2.49);
  lantern(pos(5.6,-5.3),true);
  for(const k of sides){
   lantern(pos((t.span-8)*k,5.7*k),false);
   yard(t,k*(t.span-14),k*23.7,k>0)
  }
  for(const k of sides){
   const q=pos(k*(t.span-3),-k*11);
   trees.push({...q,h:8.4+t.i*.94,v:t.i%3,j:t.i===2?10:1,rot:t.i});
   solid(q,0,0,.48,.48,7)
  }
  if(t.i===3)for(const k of sides)yard(t,k*8.5,-23.5,false);
  // Dry-stone boundary walls behind the eaves leave the lanes open.
  for(const k of sides)for(let j=0;j<(t.i?2:4);j++){
   const q=pos((14+j*11)*k,-k*21);
   model(q,'Croft wall',g=>{
    wall(g,foot,0,.36,0,10.8,.83,.56);
    for(let n=0;n<13;n++)box(g,stone,-4.98+n*.83,.82+.047*cos(n*4),0,.8,.2,.66)
   },6,117);
   solid(q,0,0,10.8,.62,.94)
  }
 }
 const stands=new Map();
 function canopy(p,lod){
  const key=p.j*12+p.v*3+lod;
  if(stands.has(key))return stands.get(key);
  const fir=p.j===10,g=joint(null,'Forest edge');
  const leaf=ink('grove',565,113,665,208,0,fir?0x526748:[0x879949,0x626f33,0x939446][p.v]);
  beam(g,bark3,[0,-.06,0],[.016,.9,0],.028);
  if(fir){
   for(let j=0;j<7;j++){
    const y=.22+j*.106,r=.193-j*.021;
    form(g,'Fir',leaf,[[y+.22,.009,.009],[y+.038,r,r],[y,r*.61,r*.61]],lod===2?7:12,(q,a,k)=>{
     const w=1+.13*sin(j*7+3*a)+.12*cos(5*a+p.v);
     q[0]=q[0]*w+.017*y;q[2]*=w;q[1]+=.016*k*sin(a*4+2*j)
    })
   }
  }else{
   for(let j=0;j<8;j++){
    const a=j*2.4+p.v,y=.49+j*.062,x=(.238-.016*j)*cos(a),z=(.24-.012*j)*sin(a);
    beam(g,bark3,[0,y-.21,0],[x,y,z],.012);
    oval3(g,'Oak',leaf,x,y,z,.204,.172,.193,lod===2?6:9,lod===2?4:6,(q,a,k)=>{
     const w=1+.13*sin(a*3+k*6+j)+.137*cos(a*4+j*7);
     q[0]=x+(q[0]-x)*w;q[2]=z+(q[2]-z)*w;q[1]=y+(q[1]-y)*(w+.11*sin(j*31))
    })
   }
  }
  const result=bakeScenery(g);stands.set(key,result);return result
 }
 function countryside(){
  for(const [x,s] of [[1557,410],[1738,308],[1818,354],[1914,310],[1975,335],[2009,345],[2126,451],[2226,481],[2141,605],[2078,785],[2042,989],[2059,1048]]){
   lantern(frame(x,s,floorLevel(x,s)),true)
  }
  for(const [x,s] of [[1608,433],[1934,310],[2179,518],[2095,950]]){
   const p=frame(x,s,floorLevel(x,s),roll()*2);
   model(p,'Old watch wall',g=>{
    for(let j=0;j<5;j++)wall(g,foot,j*1.22,1.87-.46*j,0,1.22,6.1-.97*j,1.4);
    wall(g,stone,0,1.32,2.84,1.48,4.79,4.31);
    for(let i=0;i<19;i++)box(g,foot,sin(i*31)*3,.15,3+2*sin(i*7),.81,.56,.62,.73).rotation.y=i
   },9,179);
   solid(p,2.39,0,6.1,1.4,4.9);solid(p,0,2.84,1.48,4.31,3.7)
  }
  // Tree lines break up the field edges, leaving views up the palace ramp.
  const first=trees.length;
  for(let i=0;i<2430;i++){
   const t=towns[i%4],a=roll()*PI*2,r=31+roll()*104;
   const x=i<800?t.x+cos(a)*r:1560+roll()*710,s=i<800?t.s+sin(a)*r:203+roll()*819;
   if(x<1582||s>1038||x>2221||near(x,s,6.8)||towns.some(t=>lot(t,x,s)<3))continue;
   if(x>1744&&x<2010&&s>348&&s<704||sin(.051*x+.02*s)+cos(.078*s-.021*x)<(x<1740?-.85:.17))continue;
   if(trees.some(p=>(x-p.x)**2+(s-p.s)**2<15))continue;
   const y=floorLevel(x,s);
   if(abs(y-floorLevel(x+1,s))>1.06||abs(y-floorLevel(x,s+1))>1.06)continue;
   const h=5.8+roll()*12,j=roll()<(x>2030&&s<755?.88:.23)?10:1;
   trees.push({x,s,y:y-.19,h,j,v:i%3,rot:roll()*6.28});
  }
  // Retain the distribution outside cultivated land when fields are added.
  if(typeof husbandry!=='undefined')husbandry.windbreaks(trees);
  for(let i=trees.length-1;i>=first;i--){
   const {x,s,h}=trees[i];
   if(typeof husbandry!=='undefined'&&husbandry.reserveTrees(x,s)){trees.splice(i,1);continue}
   barriers.push({x,s,w:h*.061,d:h*.061,h:h*.71,wildland:true})
  }
 }
 function build(){
  if(pieces.length)return;
  OasisCraft.load();shingles();
  bridges.forEach(crossing);homes.forEach(installHome);towns.forEach(square);countryside()
 }
 function draw(){
  if(viewX<875||viewX>2620||viewS< -74||viewS>1360)return;
  const fast=typeof gpu!=='undefined'&&gpu,fov=W/(2*F);
  function seen(p,r,far,close=0){
   const dx=p.x-viewX,ds=p.s-viewS,d=dx*V+ds*U,d2=dx*dx+ds*ds;
   return d> -r&&abs(dx*U-ds*V)<d*fov+r*(1+fov)&&d2<far*far&&d2>=close*close
  }
  for(const p of pieces)if(seen(p,p.r,fast?p.far:min(151,p.far),p.close))drawTree(p.g);
  for(const p of trees)if(seen(p,p.h,p.windbreak?263:fast?262:120)){
   const d=hypot(viewX-p.x,viewS-p.s);
   if(d<18&&typeof treeFoot==='function')treeFoot(p);
   const g=typeof emerald!=='undefined'&&d<(fast?65:30)?emerald.craft.groveModel(p,d<(fast?29:10)?0:1):canopy(p,d>(fast?60:36)?2:1);
   if(fast?.plant){submitGrove(g,p);continue}
   g.position.set(p.x,p.y,-p.s);g.rotation.set(0,p.rot,0);g.scale.setScalar(p.h);g.updateMatrixWorld();drawTree(g)
  }
 }
 function residents(){
  if(folk.some(a=>a.highroad))return;
  const chats=[
   ['Mason','ქვისმთლელი','My father set the first stones on the road to the palace.','სასახლის გზაზე პირველი ქვები მამაჩემმა დააწყო.'],
   ['Woodcutter','შეშისმჭრელი','West of the chestnuts, the stone bridge leads to Riverfolk Hollow.','წაბლნარის იქით ქვის ხიდია. გადახვალ და მდინარელთა სოფელში ხარ.'],
   ['Shepherd','მწყემსი','Follow the pines east to the pass. The flocks go up at dawn.','ფიჭვნარს აღმოსავლეთით გაჰყევი. ფარა უღელტეხილზე გამთენიისას აგვყავს.'],
   ['Farmer','მიწათმოქმედი','The caravans take our grain north to the two rivers.','ქარავნებს ჩვენი ხორბალი ჩრდილოეთით, ორ მდინარესთან მიაქვთ.'],
   ['Royal guard','სამეფო მცველი','The king holds court at the top of the long climb.','აღმართს აუყევი და მეფის სასახლეს მიადგები.'],
   ['Weaver','ფეიქარი','I trade wool for madder. It gives our rugs their deep red.','მატყლს ენდროზე ვცვლი. ხალიჩებს მუქ წითლად ვღებავ.']
  ];
  for(const t of towns)for(let i=0;i<(t.i?3:5);i++){
   const a=castCitizen(actor('Villager'),[1,10,3,13,5,7,11,8,0,9,2,4,12,6][t.i?2+3*t.i+i:i]);
   const [role,roleKa,en,lineKa]=chats[i===0?t.i:i%2?5:4],guard=i===2;
   const u=[-14,15,0,-37,37][i],z=[-4,4,2,4,-4][i],p=place(t,u,z);
   const tour=(guard?[-22,22]:[0,5,1,-4]).map(du=>[du*t.c,du*t.v]);
   folk.push(Object.assign(a,p,{homeX:p.x,homeS:p.s,highroad:true,civilian:true,placed:true,tour,index:0,variant:guard?3:i,role,roleKa,en,lineKa}))
  }
 }
 // Each junction has a single identity even when it belongs to three lanes.
 const nodes=new Map();
 function node(p){
  const k=p.x.toFixed(1)+'/'+p.s.toFixed(1);
  if(!nodes.has(k))nodes.set(k,{x:p.x,s:p.s,edges:[]});
  return nodes.get(k)
 }
 for(const path of [west,east,pass,north,royal,climb,south]){
  for(let i=1;i<path.length;i++){
   const a=node(path[i-1]),b=node(path[i]);a.edges.push(b);b.edges.push(a)
  }
 }
 function closest(p){
  let n,d=Infinity;
  for(const a of nodes.values()){
   const r=(a.x-p.x)**2+(a.s-p.s)**2;
   if(r<d){n=a;d=r}
  }
  return n
 }
 function route(from,to){
  const court=distance(to,kingPalace.pin)<3,hollow=distance(to,riverfolk.pin)<3;
  if(!pins.some(v=>distance(to,v)<3)&&!court&&!hollow)return null;
  if(hollow&&from.x<1216||court&&from.s>=374&&abs(from.x-1872)<72&&from.s<628)return null;
  if(distance(from,to)<9)return null;
  let lead=[from],start=from;
  const home=inside(from.x,from.s);
  if(home){
   start=place(home,0,6.1);
   lead.push(...(walkRoute(from,start,.41)||[place(home,0,0),start]))
  }else if(from.x<1198&&from.s<=1040){
   lead=pathRoute(from,riverfolk.pin);start=riverfolk.pin
  }else if(abs(from.x-1872)<24&&from.s>574&&from.s<626){
   start={x:1882,s:574};lead.push(...(walkRoute(from,start,.45)||[kingPalace.pin,start]))
  }
  const a=closest(start),b=closest(to),prev=new Map([[a,null]]),queue=[a];
  for(const v of queue){
   if(v===b)break;
   for(const n of v.edges)if(!prev.has(n)){prev.set(n,v);queue.push(n)}
  }
  if(!prev.has(b))return null;
  const path=[];
  for(let v=b;v;v=prev.get(v))path.push({x:v.x,s:v.s});
  return [...lead,...path.reverse(),to]
 }
 // Engrave groves and farms once on the existing parchment. Their actual
 // footprints replace the small roof clusters as the player zooms in.
 function parchment(c,{icon,wash,line,fir}){
  const px=x=>95+(x+1136)*1862/3996,py=s=>218+(2128-s)*1012/2176;
  c.save();c.beginPath();c.rect(px(1582),py(1040),639*1862/3996,1088*1012/2176);c.clip();
  let n=3879;
  const rnd=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<560;i++){
   const x=1582+639*rnd(),s=-48+1088*rnd();
   if(lot(towns[3],x,s)<42||near(x,s,18)||towns.some(t=>lot(t,x,s)<16)||hypot(x-1872,s-592)<182)continue;
   if(s<184||x<1710||x>2124||sin(.037*x+.024*s)+cos(.026*s)>.5){
    wash(px(x),py(s),10,5,'#213424a0');
    icon(px(x),py(s),.34+.48*rnd(),fir)
   }
  }
  for(const t of towns){
   const x=px(t.x),y=py(t.s);
   wash(x,y,44,24,'#ceed8875');
   if(t.i===3||!t.i)for(const k of sides)icon(x+19*k,y+6*k,.9,()=>{
    line('M-9 0L8 -6L15 3L-4 10Z','#554628',.9,'#ac8849');
    for(let i=0;i<5;i++)line('M'+(i*3.4-7)+' '+(-1.2*i)+'l6 9','#f4ce7e',.88)
   })
  }
  c.font='bold 52px Georgia,serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#42321c';c.fillStyle='#f6d797';
  c.strokeText('3',px(1901),py(118));c.fillText('3',px(1901),py(118));
  c.restore()
 }
 function hamlet(c){
  for(const [x,y] of [[-19,-7],[4,-15],[21,1],[-4,7]]){
   c.save();c.translate(x,y);c.lineWidth=2.1;c.strokeStyle='#38251d';
   c.fillStyle='#e9c285';c.fillRect(-10,-1,21,11);c.strokeRect(-10,-1,21,11);
   c.fillStyle='#a34b2a';c.beginPath();c.moveTo(-13,0);c.lineTo(-5,-9);c.lineTo(5,-9);c.lineTo(13,0);c.closePath();c.fill();c.stroke();
   c.fillStyle='#443023';c.fillRect(-3,3,5,7);c.fillRect(5,-13,3,7);c.restore()
  }
 }
 function map(c,zoom,p){
  const mini=!!p,detail=mini||zoom>=2.6;
  if(mini&&(p.x<1035||p.x>2535||p.s<90||p.s>1810))return;
  c.save();c.lineJoin=c.lineCap='round';
  for(const border of [true,false])for(const {pts,r,mode,x0,x1,s0,s1} of roads){
   if(!detail&&mode==='path')continue;
   if(mini&&(p.x<x0-172||p.x>x1+172||p.s<s0-172||p.s>s1+172))continue;
   c.strokeStyle=border?'#493324':mode==='path'?'#cba46c':mode==='royal'||mode==='ramp'?'#ebd7a4':'#e6b970';
   c.lineWidth=(mini?1:1/zoom)*(border?4:0)+max(r*1.59,mini?2:4/zoom);
   c.beginPath();for(const a of pts)c.lineTo(a.x,a.s);c.stroke()
  }
  for(const b of bridges){
   c.fillStyle='#402f2a';c.fillRect(b.x-b.len/2,b.s-5,b.len,10);
   c.fillStyle='#d2b999';c.fillRect(b.x-b.len/2,b.s-3,b.len,6)
  }
  if(detail)for(const h of homes){
   if(mini&&(abs(p.x-h.x)>172||abs(p.s-h.s)>172))continue;
   c.save();c.translate(h.x,h.s);c.rotate(h.yaw);
   c.fillStyle='#46291c';c.fillRect(-6.5,-4.6,13,9.2);
   c.fillStyle='#a65f37';c.fillRect(-5.8,-4,11.6,8);
   c.fillStyle='#dfae71';c.fillRect(-5.8,0,11.6,3.9);
   c.fillStyle='#f8d89c';c.fillRect(-1.1,-4.9,2.2,1.44);c.restore()
  }
  if(!mini||abs(p.x-ring.x)<174&&abs(p.s-ring.s)<174){
   c.strokeStyle='#402519';c.lineWidth=mini?2:3/zoom;c.fillStyle='#d78b55';
   c.beginPath();c.arc(ring.x,ring.s,mini?6.4:max(6,10/zoom),0,PI*2);c.fill();c.stroke()
  }
  if(!mini&&zoom>=1.65)for(const a of pins){
   if(a===ring&&zoom<2.6)continue;
   c.save();c.translate(a.x,a.s);c.scale(1/zoom,-1/zoom);
   const exit=exits.includes(a);
   if(!detail&&!exit)hamlet(c);
   if(exit){
    c.strokeStyle='#362317';c.lineWidth=3;c.fillStyle='#e7bb71';
    c.beginPath();c.moveTo(-15,11);c.lineTo(-15,-4);c.lineTo(0,-17);c.lineTo(15,-4);c.lineTo(15,11);c.closePath();c.fill();c.stroke();
    c.fillStyle='#49271b';c.fillRect(-4,0,8,11)
   }
   if(zoom>=1.6||!exit){
    const y=a===ring?62:detail?-(a.i===3?47:27)*zoom-9:a.i===1?-34:59;
    c.font='bold '+(zoom<1.6?34:36)+'px Kartuli,Georgia,serif';c.textAlign='center';c.lineWidth=5;
    c.strokeStyle='#2f2118';c.fillStyle='#ffdfa0';
    const name=L(a.en,a.ka);c.strokeText(name,0,y);c.fillText(name,0,y)
   }
   c.restore()
  }
  c.restore()
 }
 return {towns,pins,ring,homes,roads,pieces,trees,mask,build,draw,inside,place,grade,deck,near,map,parchment,residents,route}
})();
