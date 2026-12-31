const viewWinter0={};
// Northern Svaneti. All coordinates use the same continuous valley terrain.
const snowRoad=[[45,692],[39,718],[22,743],[-4,756],[-31,769],[-55,764],[-79,754],[-103,761],[-126,777],[-145,783],[-187,783],[-211,788]];
const winterGoals=[2,4,6,8,10].map(i=>({x:snowRoad[i][0],s:snowRoad[i][1]}));
const snowFires=[{x:-31,s:772.4},{x:-126,s:780.4},{x:-190,s:783}];
const snowCap=paint(0xdceaf4,.09),frost=paint(0x99b6d0,.08),litGlass=paint(0xffb45d,.63);
function winterRoad(x,s){
 if(s<672||x>65||x< -231)return 999;
 let d=999;
 for(let i=1;i<snowRoad.length;i++){
  let [x1,s1]=snowRoad[i-1],[x2,s2]=snowRoad[i];
  if(x>x1+20||x<x2-20)continue;
  let dx=x2-x1,ds=s2-s1,t=clamp(((x-x1)*dx+(s-s1)*ds)/(dx*dx+ds*ds),0,1);
  d=Math.min(d,(x-x1-dx*t)**2+(s-s1-ds*t)**2)
 }
 return Math.sqrt(d)
}
function winterMix(x,s){
 if(s<=605||x>=515)return 0;
 const polar=s>991?polarMix(x,s):0;
 if(s>=1280||polar===1)return polar;
 const coast=seaSmooth((-x-105)/95);
 const flurries=14*sin(x*.044+s*.018)+6*cos(x*.182-s*.091)+coast*(21+14*sin(x*.084+s*.028));
 return Math.max(polar,seaSmooth((s-658+flurries)/99)*seaSmooth((x-shoreX(s)-16+46*seaSmooth((s-836+flurries)/181))/61)
  *(1-seaSmooth(Math.max((x-248)/267,(s-1020)/260))))
}
// Both renderers use the same snow and exposed stone weights. Wind scours
// steep faces and leaves irregular drifts running down sheltered gullies.
function alpine(x,s,h,slope){
 const band=sin(x*.087+s*.127)+.55*cos(x*.226-s*.163)+.34*sin(x*.38+s*.41);
 const cold=winterMix(x,s);
 const snowLine=seaSmooth((h-83+band*10)/50);
 const ice=Math.max(snowLine,clamp(cold+band*.27*cold*(1-cold)*3,0,1));
 const stone=seaSmooth((slope-.42+.11*band)/.95);
 const snow=ice*(1-.974*seaSmooth((slope-.47+.17*band)/1.16));
 // Snow catches on upper ledges, with narrow fingers in the gullies.
 if(x>1360&&x<1820&&s>540&&s<1040&&typeof husbandry!=='undefined'){
  const rim=seaSmooth(Math.min(x-1360,1820-x,s-540,1040-s)/66);
  const cover=seaSmooth((h-94+15*band)/35)*(1-.83*seaSmooth((slope-1.18+.32*band)/1.82));
  return [Math.max(snow,rim*cover),Math.max(stone,seaSmooth((h-58+band*8)/55))]
 }
 return [snow,Math.max(stone,seaSmooth((h-58+band*8)/55))]
}
function snowHeight(x,s,base){
 if(s<=693||x>92||x< -284)return base;
 let k=clamp((s-693)/36,0,1)*clamp((89-x)/34,0,1)*clamp((x+284)/60,0,1);
 let q=clamp((winterRoad(x,s)-3)/17,0,1),off=q*q*(3-2*q);
 let town=clamp(Math.max(x+137,-221-x,755-s,s-813,0)/26,0,1);
 let drifts=.24*sin(x*.19+s*.12)+.21*cos(s*.253-x*.084)+.069*sin(x*.64+s*.32);
 let slope=26+clamp((30-x)*.129,0,21)+drifts+off*(2.73*sin(x*.083+s*.043)+2.25*cos(s*.17)+.62*sin(x*.28+s*.22));
 slope+=Math.max(0,s-799)**1.34*.165;
 return base+(47+(slope-47)*town-base)*k*k*(3-2*k)
}
function winterTrees(place){
 let seed=4519;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<1450;i++){
  let x=r()*483-310,s=721+r()*121;
  if(s>797&&highRoad(x,s)<6||x<shoreX(s)+12||Math.abs(x-riverX(s))<9||winterRoad(x,s)<5.4||x< -129&&x> -227&&s>750&&s<820||Math.hypot(x+79,s-754)<17||Math.hypot(x+31,s-769)<10||Math.abs(x-4)<14&&s>757&&s<778)continue;
  let tree=r()<.62,h=tree?5+11*r():.42+2*r()**3;
  if(s>818&&(pilgrimDistance(x,s)<4.7||Math.hypot(x+189,s-849)<7))continue;
  let o=place(tree?0:6,x,s,h,tree?.038*h:h>1.3?.53*h:0);if(o)o.species=tree?13:14
 }
}
function snowyMesh(j,lod,v){
 if(j===14){
  let g=shrub(6,lod,v);
  oval3(g,'Drift',snowCap,0,.64,0,.64,.26,.55,9,5,(p,a,i)=>{p[1]+=.072*sin(3*a+v+i)});
  return g
 }
 return conifer(v===1,lod,v,true)
}
const roofs=[];
function snowHouse(id,x,s,w,d,h,kind='house'){
 const g=joint(null,id),y=altitude(x,s);
 const pane=typeof windowInk==='function'&&h>3.1?windowInk({x,s:s-d/2-.21},y+h-1.38,5):litGlass;
 const wall=kind==='tower'?ink('grove',128,525,210,825,.03,0xbeb8b4):ink('colchis',649,648,1230,1230,.04,0xa6a3a1);
 const piece=(m,a,b,c,W,H,D,t=1)=>block3(g,id,m,a,b,c,W,H,D,t);
 let vault=kind==='rail',tower=kind==='tower';
 const nx=Math.ceil(w/7),nz=Math.ceil(d/7);
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  piece(vault?wood3:wall,w*((i+.5)/nx-.5),(h-1.4)/2,d*((j+.5)/nz-.5),w/nx,h+1.1,d/nz);
 }
 if(id.startsWith('Gallery')){
  // The crimson runners mark the safe traverse. Their ends hang below the lip.
  piece(cloth,0,h+.016,0,w+.02,.028,1.4);
  piece(cloth,w/2+.1,h-.48,0,.046,1,1.4);
  for(let sign of [-1,1]){
   piece(gold,0,h+.035,.6*sign,w,.014,.047);
   piece(gold,w/2+.13,h-.48,.6*sign,.035,1,.049);
  }
  piece(gold,w/2+.14,h-.53,0,.036,.62,.09);piece(gold,w/2+.14,h-.49,0,.036,.09,.62)
 }
 piece(wood3,0,h-.23,0,w+.15,.21,d+.15);
 piece(snowCap,0,h-.068,0,w+.16,.136,d+.16);
 if(!vault){
  for(let sign of [-1,1]){
   piece(wood3,.5*w*sign,.5*h,0,.19,h,.23);
   for(let dir of [-1,1])piece(wood3,.49*w*sign,.5*h,.49*d*dir,.24,h,.24)
  }
  piece(wood3,0,1.03,d/2+.04,1.3,2.12,.13);
  piece(blackIron,0,1.04,d/2+.119,.099,2.1,.04);
  for(let k=0;k<4;k++){
   let f=joint(g,'Carved gallery');f.rotation.y=k*pi/2;
   let len=k%2?d:w,z=(k%2?w:d)*.5;
   for(let i=-1;i<=1;i++){
    let u=len*.29*i;
    if(h>3.1){
     block3(f,'Shutter',blackIron,u,h-1.44,z+.04,.67,1.23,.12);
     block3(f,'Amber window',pane,u,h-1.38,z+.11,.45,.85,.05);
     block3(f,'Mullion',wood3,u,h-1.4,z+.15,.073,.92,.043);
     block3(f,'Sill',snowCap,u,h-1.95,z+.09,.8,.13,.31)
    }
    if(tower)block3(f,'Corbel',masonry,u,h-.51,z+.12,.42,.53,.43,.9);
   }
  }
  for(let i=0;i<8;i++){
   let t=.32+.61*(.5+.5*sin(i*73+x));
   rod(g,'Icicle',frost,[(i-3.5)*w/9,h-.1,d*.5+.07],[(i-3.5)*w/9,h-.1-t,d*.5+.07],.067,.002,5)
  }
  if(h>=2)for(let k=.51;k<h-.3;k+=.63)piece(wood3,w*.5+.06,k,0,.18,.11,1.29)
 }
 if(tower){
  piece(stone3,0,h+.27,0,w+.51,.6,d+.51);
  piece(roofDark,0,h+.7,0,w+.95,.38,d+.95);
  piece(snowCap,0,h+1.4,0,w+1.06,1.15,d+1.06,.1);
  rod(g,'Standard',wood3,[0,h+1.8,0],[0,h+4,0],.07,.055,7);
  piece(cloth,.79,h+3.3,0,1.56,1.02,.05);
  piece(gold,.76,h+3.3,.04,.13,.83,.035);piece(gold,.76,h+3.39,.04,.72,.11,.035)
 }
 putStructure(g,x,s,0,y,Math.max(w,d,h)+4);boundary(x,s,w,d);
 // Keep the precise outline when small details would be subpixel.
 const far=joint(null,'Snow silhouette');
 block3(far,'Facade',wall,0,h/2-.64,0,w,h+1.18,d);
 block3(far,'Roof',snowCap,0,h+(tower?1.07:0),0,w+.3,tower?1.65:.22,d+.3,tower?.17:1);
 far.position.copy(g.position);far.updateMatrixWorld();structures.at(-1).far=bakeScenery(far);
 structures.at(-1).far.updateMatrixWorld();
 if(!vault&&h>2)structures.at(-1).outline=[w,h,d,tower?11:10];
 if(!tower){
  let roof={id,x,s,w,d,top:y+h,kind};roofs.push(roof);barriers.at(-1).roof=roof
 }
}
function buildWinter(){
 snowHouse('Pass watch',4,770,5,5,12,'tower');
 snowHouse('Winter shelter',-4,768,7,6,3.6);
 snowHouse('Snow porch',-4,763,5,2,1.5);
 snowHouse('East tower',-23,780,5,5,15,'tower');
 snowHouse('West tower',-36,781,5.2,5.2,11,'tower');
 snowHouse('Lookout',-110,771,4,4,10,'tower');
 const bellFrame=joint(null,'Enguri bell');
 for(let k of [-1,1])block3(bellFrame,'Cedar',wood3,0,2,k*1.55,.4,4.3,.4);
 block3(bellFrame,'Yoke',wood3,0,4,0,1,.48,4.4);
 block3(bellFrame,'Snow',snowCap,0,4.29,0,1.18,.18,4.6);
 form(bellFrame,'Bell',bronze,[[3.85,.16,.16],[3.54,.61,.61],[2.5,.77,.77],[2.23,1,1],[2.16,1.02,1.02]],20);
 oval3(bellFrame,'Clapper',gold,0,2.12,0,.19,.24,.19);
 putStructure(bellFrame,-187,783);for(let k of [-1,1])boundary(-187,783+k*1.55,.4,.4);
 // The old road and western gate stay clear for riders.
 for(const s of [775,791])snowHouse('Enguri gatehouse '+s,-142,s,5.3,5,12,'tower');
 let gate=joint(null,'Enguri lintel');
 block3(gate,'Carved lintel',wood3,0,5.1,0,3.8,1.45,11.5);
 block3(gate,'Snow cornice',snowCap,0,5.97,0,4,.28,11.9);
 block3(gate,'Banner',cloth,2,5.07,0,.1,1.73,3.3);
 block3(gate,'Sun cross',gold,2.09,5.1,0,.1,1.45,.23);
 block3(gate,'Sun cross',gold,2.1,5.1,0,.1,.24,1.44);
 putStructure(gate,-142,783);
 for(let k of [-1,1]){
  snowHouse('Gate wall '+k,-142,783+18*k,3,16,5.9);
  if(k===1){
   snowHouse('North wall west',-187,809,66,2.8,6.2);
   snowHouse('North wall east',-145,809,6,2.8,6.2)
  }else snowHouse('Rampart '+k,-181,783+26*k,78,2.8,6.2);
  for(let x of [-144,-182,-217])snowHouse('Crown tower '+x+k,x,783+26*k,5.9,5.9,12+(x===-182?6:1),'tower');
  snowHouse('Keep '+k,-204,783+9*k,6,6,16,'tower');
  snowHouse('Watch '+k,-192,783+16*k,4.8,4.8,11,'tower')
 }
 snowHouse('Western wall',-218,783,3.5,50,6);
 snowHouse('Great hall',-205,783,12,11,8.1);
 for(let i=0;i<4;i++)snowHouse('Longhouse '+i,-154-i*10,769,7,8,3.8+(i%3)*1.23);
 // Ascending traverse with a choice of hands-on wall climbs or momentum jumps.
 snowHouse('Hurdle',-153,793,.68,5,.97,'rail');
 for(let [i,h] of [2.35,3.7,5.1,5.1,6.7].entries())snowHouse('Gallery '+i,-158-i*8.2,793,5.85,5.6,h);
 for(let i=0;i<3;i++){
  let {x,s}=snowFires[i],g=joint(null,'Signal brazier');
  form(g,'Stone plinth',masonry,[[1.18,.56,.56],[.9,.38,.38],[.28,.45,.45],[0,.72,.72],[-.4,.72,.72]],10);
  form(g,'Bronze bowl',bronze,[[1.65,.92,.92],[1.53,.96,.96],[1.22,.48,.48]],16);
  for(let k=0;k<7;k++)rod(g,'Birch logs',wood3,[.57*sin(k),1.48,.57*cos(k)],[-.42*sin(k),1.94,-.45*cos(k)],.096,.082,7);
  putStructure(g,x,s);boundary(x,s,1.42,1.42)
 }
 for(let [x,s] of [[-139,779],[-139,787],[-157,779],[-177,787],[-197,787],[12,751],[-49,769],[-100,756]])lamps.push({x,s})
}
function winterWeather(){
 let f=winterMix(viewX,viewS);if(f<=.001)return;
 ctx.save();
 // Layers move at different speeds with the wind and camera yaw.
 if(viewS>956&&viewS<974&&Math.abs(viewX+65)<8.5||viewX> -42&&viewX< -8&&Math.abs(viewS-950)<3){ctx.restore();return}
 ctx.globalCompositeOperation='screen';ctx.globalAlpha=1;
 for(let i=0;i<snowFires.length;i++){
  if((player?.winter||0)<[2,4,5][i])continue;
  let p=project(snowFires[i],2.31);
  if(p.d<.6||p.d>125)continue;
  const r=p.f;
  fireLayer(p,2.8*r,(d,sprite)=>{
   fireGlow(sprite,d,p.x,p.y,2.8*r,0xff6b24,.69);
   for(let j=0;j<9;j++){
    const t=(j*.312+now*1.23)%1;
    fireGlow(sprite,d,p.x+(.42*sin(j*7)+t*.34)*r,p.y+(.46-t*1.37)*r,r*(.63-t*.38),0xff9528,1-t*.66)
   }
  })
 }
 ctx.restore()
}

// Rooftop traversal uses the same building footprints as street collisions.
const onRoof=(b,x,s,pad=0)=>Math.abs(x-b.x)<=b.w/2-pad&&Math.abs(s-b.s)<=b.d/2-pad;
function ediseuHeight(p){return p.dive?.y??p.launch?.y??p.eagle?.y??p.flight?.y??p.traverse?.y??p.roof?.top??floorLevel(p.x,p.s)}
function restoreRoof(p,id){
 let b=roofs.find(r=>r.id===id&&onRoof(r,p.x,p.s));
 if(b&&!p.mounted)p.roof=b
}
function beginLeap(p,dx,ds,auto=false,obstaclesOnly=false){
 if(combat||rideTransition||p.mounted||p.traverse||p.dodge>0||p.attack>.08||p.s<730)return false;
 let n=Math.hypot(dx,ds);
 if(n<.1){dx=sin(heading);ds=cos(heading)}else{dx/=n;ds/=n}
 let y=ediseuHeight(p),run=auto||sprintHeld()||p.speed>3.5;
 let x=p.x,s=p.s,b=p.roof,reach=run?4.75:3.43,ob=obstaclesNear(x,s,reach+3),left=!b;
 function launch(kind,d,to,h,time,arc,edge){
  let tx=x+d*dx,ts=s+d*ds;
  if(!clearPoint(tx,ts,.39,ob.filter(o=>!o.roof||o.roof!==to)))return false;
  p.traverse={kind,x,s,tx,ts,y,y0:y,h,time,t:0,arc,edge,from:b,to};
  p.angle=Math.atan2(-dx,ds);p.attack=p.dodge=0;p.guard=false;p.speed=0;
  bootStep(p,.7);return true
 }
 for(let d=.05;d<=reach;d+=.1){
  let X=x+dx*d,S=s+ds*d;
  if(!left&&onRoof(b,X,S))continue;
  left=true;
  if(!clearPoint(X,S,.27,ob.filter(o=>!o.roof)))break;
  let next=roofs.find(o=>o!==b&&onRoof(o,X,S));
  if(next){
   let rise=next.top-y;
   if(next.kind==='rail'&&rise<1.35&&d<1.45){
    let l=d;while(l<3.55&&onRoof(next,x+dx*l,s+ds*l,-.6))l+=.1;
    if(l>=3.55)return false;
    const ok=launch('vault',l,null,floorLevel(x+dx*l,s+ds*l),.62,Math.max(.66,rise-.19),d);
    if(ok)p.traverse.railY=next.top;
    return ok
   }
   if(!b&&d>1.62||rise>8.5||rise>3&&d>1.65)break;
   if(next.kind==='rail')break;
   let len=d+.83;
   if(!onRoof(next,x+dx*len,s+ds*len,.24))return false;
   let climb=rise>1.07&&d<1.65;
   return launch(climb?'climb':'jump',len,next,next.top,climb?.66+.31*rise:.54+.057*d,climb?0:1.04,d)
  }
  if(b&&d>3.85&&auto)break;
 }
 if(auto||obstaclesOnly)return false;
 let l=run||b?3.75:2.26;
 if(b&&onRoof(b,x+dx*l,s+ds*l,.28))return launch('jump',l,b,y,.63,.87,0);
 if(!left||!freeLine(p,{x:x+dx*l,s:s+ds*l},.29,ob.filter(o=>!b||o.roof!==b)))return false;
 let H0=floorLevel(x+dx*l,s+ds*l);
 return launch(b?'drop':'jump',l,null,H0,.62+Math.max(0,y-H0)*.052,b?.58:.86,0)
}
function traverseTick(p,dt){
 let q=p.traverse;
 if(q.kind==='ladder'){ladderTick(p,q,dt);return}
 if(q.hang){ledgeTick(p,q,dt);return}
 let u=q.t=Math.min(1,q.t+dt/q.time);
 if(q.kind==='climb'&&u<.18&&keys.KeyG)q.grip=true;
 if(q.kind==='climb'&&!q.pulled&&q.grip&&u>=.65){q.hang=true;q.t=u=.65}
 let k=u,v=u,smooth=t=>t*t*(3-2*t);
 if(q.kind==='climb'){
  let hold=clamp((q.edge-.4)/(q.edge+.83),0,.6);
  k=hold*smooth(clamp(u/.21,0,1))+(1-hold)*smooth(clamp((u-.69)/.31,0,1));
  const stop=Math.max(0,1-1.83/(q.h-q.y0));
  const catchAt=Math.max(stop,.06);
  v=u<.65?catchAt*smooth(u/.65):catchAt+(1-catchAt)*smooth((u-.65)/.35)
 }else if(q.kind==='drop')v=u*u;
 p.x=q.x+(q.tx-q.x)*k;p.s=q.s+(q.ts-q.s)*k;
 q.y=q.y0+(q.h-q.y0)*v+4*q.arc*u*(1-u);
 if(u>=1){
  p.roof=q.to;p.traverse=null;p.land=.22;bootStep(p,1.35);
  if(q.to?.id==='Gallery 4'&&!p.runner){
   p.runner=true;potions+=2;bell(987);announce(L('Roof of Enguri · 2 remedies','ენგურის სახურავი · 2 წამალი'),4);checkpoint()
  }
 }
}
// Test the swept footprint once on takeoff. Unknown solids stay impassable.
// Only commit to a crossing with a clear landing beyond the obstacle.
const torsoClearance=1.4;
function runningCrossing(p,dx,ds){
 const speed=Math.hypot(dx,ds);
 if(!speed||p.roof||p.stamina<=2||!(sprintHeld()||p.speed>3.5))return null;
 dx/=speed;ds/=speed;
 const obs=obstaclesNear(p.x,p.s,6),base=floorLevel(p.x,p.s);
 if(!obs.length)return null;
 let last=0,top=base,landing=null;
 for(let i=1;i<=68;i++){
  const d=.08*i,x=p.x+dx*d,s=p.s+ds*d,h=floorLevel(x,s);
  if(x<worldEdge.minX||!clearPoint(x,s,.38,emptyWalls)||Math.abs(h-base)>1.12)break;
  let blocked=false;
  for(const b of obs){
   const a=Math.abs(x-b.x),c=Math.abs(s-b.s);
   if(b.hit?a*a+c*c>=(.38+b.hit)**2:a>=b.w/2+.40||c>=b.d/2+.40)continue;
   const ground=floorLevel(b.x,b.s);
   const high=b.hit?(b.j===6?b.h*.87:Infinity):b.rail||b.ice?b.top-ground:b.roof?.kind==='rail'?b.roof.top-ground:b.h;
   if(!(high<torsoClearance)||ground+high>base+1.87)return landing;
   blocked=true;last=d;top=Math.max(top,ground+high);
  }
  if(last&&!blocked&&d-last>=.56){
   landing={x:p.x,s:p.s,dx:dx*d,ds:ds*d,base,end:h,height:Math.max(1.38,top-Math.min(base,h)+.38)};
   if(d>=4.6)break
  }
 }
 return landing
}
function footJump(p,dx=0,ds=0){
 p.traverse={kind:'hop',t:0,y:ediseuHeight(p),vx:0,vz:0,arc:0,cross:runningCrossing(p,dx,ds)};
 if(p.traverse.cross)p.angle=Math.atan2(-dx,ds);
}
function roofMotion(p,x,z,dt,dash){
 if(typeof caverns!=='undefined'&&p.x>237&&p.x<240&&caverns.climb(p,x,z))return true;
 if(p.traverse?.kind==='hop'){
  const q=p.traverse,t=q.t=Math.min(1,q.t+dt/.84);
  const u=clamp((t-.14)/.86,0,1),drive=t<.17?1:1-Math.exp(-dt*3.8);
  if(q.cross){
   const a=q.cross,k=clamp((u-.17)/.66,0,1);
   p.x=a.x+k*a.dx;p.s=a.s+k*a.ds;
   q.arc=a.height*Math.pow(4*u*(1-u),.63);q.y=a.base+(a.end-a.base)*k+q.arc
  }else{
   q.vx+=(x-q.vx)*drive;q.vz+=(z-q.vz)*drive;
   if(!p.roof)move(p,q.vx*dt,q.vz*dt);
   q.arc=4.22*u*(1-u);q.y=(p.roof?.top??floorLevel(p.x,p.s))+q.arc;
  }
  if(!q.up&&u>0){q.up=true;bootStep(p,.68)}
  if(t>=1){p.traverse=null;p.land=.22;bootStep(p,1.32)}
  return true
 }
 if(p.traverse){traverseTick(p,dt);return true}
 p.land=Math.max(0,(p.land||0)-dt);
 if((p.s<730&&p.roof?.kind!=='mosini')||combat||p.mounted)return false;
 if(dash&&Math.hypot(x,z)>.2){
  let step=1.02/Math.hypot(x,z);
  let edge=p.roof?!onRoof(p.roof,p.x+step*x,p.s+step*z):roofs.some(b=>onRoof(b,p.x+step*x,p.s+step*z,-.05));
  if(edge&&beginLeap(p,x,z,true))return true
 }
 if(!p.roof)return false;
 let b=p.roof;p.x=clamp(p.x+x*dt,b.x-b.w/2+.17,b.x+b.w/2-.17);p.s=clamp(p.s+z*dt,b.s-b.d/2+.17,b.s+b.d/2-.17);
 return true
}
// The footholds alternate in distance space. During the loaded half of
// each step the hand stays at one world height as the body rises past it.
function climbReach(r,p,q){
 const ladder=q.kind==='ladder',u=ladder?(q.down?1-q.t:q.t):q.t;
 const height=ladder?q.deck.top:q.h,base=ladder?q.ground:q.y0;
 const spacing=ladder?(height-base)/Math.max(1,Math.round((height-base)/.335)):.36;
 const travel=(q.y-base)/spacing;
 const ledge=ladder?0:seaSmooth((u-.46)/.17);
 const over=ladder?seaSmooth((u-.82)/.15):seaSmooth((u-.65)/.32);
 const grip=seaSmooth(u/(ladder?.136:.18))*(1-seaSmooth((u-.84)/.16));
 const push=sin(pi*over),sway=sin(pi*travel);
 const shimmy=q.shimmy||0,swing=sin(shimmy*8);
 const near=ladder?.485:clamp(q.edge,.17,.4);
 r.body.position.set(.043*sway*grip*(1-ledge),-.20*push,.04*push);
 r.torso.rotation.set((.116+.68*push)*grip,.106*sway*(1-ledge)*grip+.085*swing*ledge,.04*sway*grip);
 r.head.rotation.set(-.26*grip-.35*push,.3*(q.slide||0),0);
 for(let i=0;i<2;i++){
  const side=i?1:-1,leg=r.legs[i];
  const t=(travel*.5+.5*i)%1,free=seaSmooth((t-.47)/.53);
  const swingHand=sin(pi*free),level=base+spacing*(Math.floor(travel*.5+.5*i)*2-i+5+2*free);
  const top=height+(ladder?.43:.03);
  const y=Math.min(top,level)*(1-ledge)+top*ledge;
  const sideLift=ledge*Math.max(0,side*swing)*Math.abs(q.slide||0);
  const x=side*(.266+.075*swingHand)+ledge*.102*swing;
  const forward=near+(ladder?.112*(y-q.y):0)-.091*swingHand*(1-ledge)-.10*sideLift;
  reachPalm(r,i,x,(y-q.y-r.body.position.y)/standingScale-.07*sideLift,forward/1.042,grip,-.76,-1,.74);
  const knee=(.5-.5*side*cos(pi*travel))*(1-ledge)+ledge*(i?.22:.67);
  const step=push*(i?1:.26);
  leg.hip.rotation.set(-grip*(.38+.75*knee+.94*step),-.10*side,side*(.06+.17*grip));
  leg.knee.rotation.set(grip*(.53+1.01*knee+.36*step),0,0);
  leg.ankle.rotation.set(grip*(-.22-.32*knee+.49*step),0,0)
 }
}
function vaultPose(r,p){
 const q=p.traverse;
 for(const arm of r.arms)if(arm.sword)arm.sword.visible=!q&&!p.bout;
 if(!q){
  if(p.land>0&&!p.attack&&!p.dodge&&!p.mounted){
   const t=1-p.land/.22,f=sin(pi*Math.sqrt(clamp(t,0,1)));
   r.body.position.y-=.184*f;r.torso.rotation.x+=.42*f;r.head.rotation.x-=.24*f;
   for(let i=0;i<2;i++){
    const leg=r.legs[i],arm=r.arms[i];
    leg.hip.rotation.x-=.69*f;leg.knee.rotation.x+=1.27*f;leg.ankle.rotation.x-=.58*f;
    arm.shoulder.rotation.z+=(i?1:-1)*.63*f;arm.shoulder.rotation.x-=.37*f
   }
  }
  return
 }
 if(q.kind==='ladder'||q.kind==='climb'){climbReach(r,p,q);return}
 const hop=q.kind==='hop',vault=q.kind==='vault',drop=q.kind==='drop',cross=!!q.cross;
 const u=hop?clamp((q.t-.14)/.86,0,1):q.t;
 const load=hop?sin(pi*clamp(q.t/.19,0,1)):0;
 const air=sin(pi*u),drive=sin(pi*Math.sqrt(u)),tuck=air*air;
 const weight=seaSmooth(q.t/.10)*(1-seaSmooth((q.t-.90)/.1));
 // Sweep both legs to the free side and plant the near hand on the rail.
 const lean=vault?1.13*tuck:cross?.49*tuck:drop?.15*air:.30*air;
 r.body.position.y=r.body.position.y*(1-weight)-.162*load-(vault?.435:cross?.21:.065)*tuck;
 r.body.position.x=vault?.19*tuck:.038*drive;
 r.torso.rotation.set(.36*load+lean,-.21*drive+(vault?.57*tuck:0),vault?.73*tuck:cross?-.29*tuck:.09*air);
 r.head.rotation.set(-.64*lean,-.21*air,0);
 for(let i=0;i<2;i++){
  const side=i?1:-1,arm=r.arms[i],leg=r.legs[i];
  const pull=(vault?1.45:cross?1.33:drop?.57:.91)*air+side*.51*drive;
  leg.hip.rotation.set(leg.hip.rotation.x*(1-weight)-.69*load-pull,0,side*.093+(vault?.92:cross?-.36:0)*tuck,'ZXY');
  leg.knee.rotation.set(leg.knee.rotation.x*(1-weight)+1.24*load+(vault?1.64:1.19)*air+.36*side*drive,0,0);
  leg.ankle.rotation.set(-.58*load+.37*air,0,0);
  arm.shoulder.rotation.set(.85*load-.52*drive-side*.98*air,0,side*(.19+air*(drop?1.33:.72)));
  arm.elbow.rotation.set(-.21-.72*drive,0,0)
 }
 if(vault){
  const hand=seaSmooth((u-.12)/.23)*(1-seaSmooth((u-.57)/.23));
  const along=q.edge+.22-u*Math.hypot(q.tx-q.x,q.ts-q.s);
  reachPalm(r,0,-.33,((q.railY??q.y0+.97)-q.y-r.body.position.y+.066)/standingScale,along/1.042,hand,.13,-1,1)
 }
}
// The chapter can run after any ending, or from its own independent checkpoint.
let winterSlot=false,winterSave=null;
function winterStart(){
 if(!ready){
  const request=++launchRequest;
  $('subtitle').textContent=L('Loading the pass…','უღელტეხილი იტვირთება…');
  worldReady.then(()=>{if(ready){labels();if(request===launchRequest)winterStart()}});
  return
 }
 winterSlot=true;
 const a=winterSave||{region:2,camp:14,ending:save?.ending||'guest',winter:1,pendingScene:20,x:22,s:743,heading:-1.1,mounted:false,hp:100,potions:4,found:[]};
 start(a)
}
function winterActive(){return camp===14&&!!player?.ending}
function winterGoal(){return winterActive()?winterGoals[player.winter]:null}
const winterTasks=[
 ['Reach the snow line','მიაღწიე თოვლის ზოლს'],['Light the eastern beacon','აანთე აღმოსავლეთის კოცონი'],
 ['Clear the mountain pass','გაწმინდე უღელტეხილი'],['Light the western beacon','აანთე დასავლეთის კოცონი'],
 ['Ring the bell at Enguri','დარეკე ენგურის ზარი'],['Explore the mountain kingdom','გამოიკვლიე მთის სამეფო']
];
function winterText(i){
 let first=({guardian:['The chains held. Then the mountain shook.','ჯაჭვებმა გაუძლო. მერე მთა შეირყა.'],liberator:['When Amirani rose, the snow came down.','ამირანი წამოდგა და ზვავი ჩამოწვა.'],sacrifice:['Your power is gone, but the bell still calls.','ძალა დაკარგე, მაგრამ ზარი ისევ გიხმობს.']})[player.ending]||['An avalanche buried the road to Ushguli.','ზვავმა უშგულის გზა ჩახერგა.'];
 return [
 [L('Saba','საბა'),L(...first)+' '+L('Three families are still on the pass. Light the eastern fire. I’ll look for their tracks.','უღელტეხილზე სამი ოჯახი დარჩა. აღმოსავლეთის კოცონი აანთე. კვალს მე მოვძებნი.')],
 [L('Ediseu','ედისეუ'),L('Those are children’s footprints. Someone rode across them to hide the trail. Saba, watch the ridge.','ბავშვების ნაკვალევია. მის დასაფარად ვიღაცამ აქ ცხენი გაატარა. საბა, ქედს დააკვირდი.')],
 [L('Saba','საბა'),L('I found them under a ledge. They can see this fire, but the next tower is dark. Get to the western beacon.','კლდის ქვეშ ვიპოვე. ამ ცეცხლს ხედავენ, მაგრამ მეორე კოშკი ბნელია. დასავლეთის კოცონი აანთე.')],
 [L('Ediseu','ედისეუ'),L('There! A lantern moving below the gate. Ring the bell in the courtyard so they can follow the sound.','ხედავ? კარიბჭის ქვემოთ ფარანი მოძრაობს. ეზოში ზარი დარეკე, ხმას გამოჰყვებიან.')],
 [L('Saba','საბა'),L('I counted twelve coming through the gate. All twelve. Listen, Ediseu. That’s the youngest one ringing back.','კარიბჭეში თორმეტივე შემოვიდა. ყური დაუგდე, ედისეუ. ზარს ყველაზე პატარა გვპასუხობს.')]
 ][i]
}
function advanceWinter(){
 let n=player.winter++;bell(n===4?392:587);
 if(n===4){
  tone(196,3.8,.31);tone(496,2.7,.13);tone(784,2,.2);
  if(ac&&opts.sound){
   // A quieter answering bell, one ridge away.
   for(let hz of [784,1176,1960]){
    let t=ac.currentTime+1.45,o=ac.createOscillator(),g=ac.createGain();
    o.frequency.value=hz;g.gain.setValueAtTime(.095,t);g.gain.exponentialRampToValueAtTime(.0001,t+2.86);
    o.connect(g);g.connect(mix);o.start(t);o.stop(t+2.9)
   }
  }
  player.hp=100;potions++
 }
 story(20+n)
}
function inReachOfSignal(){
 let i=[1,3,4].indexOf(player.winter);
 return i>=0&&winterGoal()&&(distance(winterGoal(),player)<=4.8||distance(snowFires[i],player)<3.6)
}
function winterAction(){
 let o=winterGoal();if(!o||combat||player.traverse||player.roof||rideTransition||!inReachOfSignal())return false;
 if(waitForSaba(o)){player.rally.signal=true;return true}
 advanceWinter();return true
}
function winterTrigger(){
 if(player.rally?.signal&&inReachOfSignal()&&!waitForSaba(winterGoal())){advanceWinter();return true}
 let o=winterGoal();if(!o||player.traverse||player.roof||rideTransition)return false;
 if(player.winter===0&&distance(o,player)<6&&!waitForSaba(o)){advanceWinter();return true}
 if(player.winter===2&&distance(o,player)<8.2&&!waitForSaba(o)){engage();return true}
 return false
}
function winterHint(){
 const p=player,o=winterGoal(),jump=touch?L('Dodge','არიდება'):'Space';
 if(o&&!p.roof&&inReachOfSignal())return touch?'':'T · '+L(...winterTasks[p.winter]);
 if(p.s>730&&!p.mounted&&roofs.some(b=>Math.abs(p.x-b.x)<b.w*.5+5&&Math.abs(p.s-b.s)<b.d*.5+5)){
  if(touch)return L('Slide up to the runner to free-run','სირბილისთვის აწიე ჯოისტიკი მორბენლის ნიშნამდე');
  return jump+L(' · Climb / leap    ·    Hold run to free-run',' · აცოცება / ნახტომი    ·    გეჭიროს სირბილი');
 }
 if(p.x< -138&&p.x> -157&&p.s>779&&p.s<790&&!p.runner)return L('North of the gate · Run west across five rooftops','კარიბჭის ჩრდილოეთით · გადაურბინე ხუთ სახურავს დასავლეთით');
 if(winterActive()&&p.winter<5)return L('Signal fires','კოცონები')+'  '+(p.winter>=4?2:p.winter>=2?1:0)+' / 2';
 return ''
}

// The high road from Enguri to a fictional stronghold beyond the pass.
const ridgeWay=[[-151,783],[-151,809],[-151,825],[-132,849],[-105,871],[-84,888],[-65,907],[-65,940],[-65,950],[-65,962],[-65,950],[-39,950],[6,950],[32,950]];
const crownTrail=[[-84,888],[-70,872],[-56,849],[-44,844],[-37,848],[-33,856],[-35,869],[-42,883],[-56,894],[-65,907]];
const crownRoads=[ridgeWay,crownTrail];
// A side loop from White Pass. Keep the authored high road independent
// of its grade so the gates, lake shore and encounter never move.
const pilgrimWay=[[-151,825],[-168,838],[-190,842],[-196,848],[-196,900],[-185,905],[-171,904],[-166,887],[-166,866],[-151,856],[-132,849]];
const pilgrimPin={id:'snowChapel',x:-185,s:910,en:'Chapel of the Pass',ka:'უღელტეხილის სამლოცველო'};
landmarks.push(pilgrimPin);
function pilgrimDistance(x,s){
 if(x< -220||x> -130||s<817||s>936)return 999;
 let best=999;
 for(let i=1;i<pilgrimWay.length;i++){
  const a=pilgrimWay[i-1],b=pilgrimWay[i],u=x-a[0],v=s-a[1],dx=b[0]-a[0],ds=b[1]-a[1];
  const t=clamp((u*dx+v*ds)/(dx*dx+ds*ds),0,1);
  best=Math.min(best,(u-dx*t)**2+(v-ds*t)**2)
 }
 return Math.sqrt(best)
}
function pilgrimBench(x,s){
 const ascent=clamp((s-882)/18,0,1)*seaSmooth((-x-167)/13);
 return 47+clamp((s-813)*.28,0,12)+ascent*4.5+4.5*seaSmooth((s-884)/23)*(1-seaSmooth((-x-167)/13))
}
function pilgrimDeck(x,s){
 if(Math.abs(x+196)>1.86)return null;
 if(s>=860&&s<=876)return 59.09;
 if(s>=882&&s<900)return 59.12+.125*Math.floor((s-882)*2);
 return null
}
// Broken bedding and arêtes. The weathered crest flattens toward the
// cirque floor. Domain warp shifts the drainage lines along the ridge.
function highSpine(x,s){
 const t=.036*x+.019*s+.33*sin(.053*s-.028*x);
 const r=.029*s-.014*x+.27*cos(.041*x+.024*s);
 const comb=1-Math.abs(sin(t)),peak=1-Math.abs(cos(r));
 const blade=1-Math.abs(sin(3.34*t-1.73*r+.36*sin(.127*s)));
 const rib=1-Math.abs(sin(.38*x+.19*s+blade*1.4));
 return 16+comb*(24+98*peak)+blade*blade*(12+24*comb)+rib*(4+7*comb)
}
function highRoad(x,s){
 let best=1e6;
 for(const road of crownRoads)for(let i=1;i<road.length;i++){
  let [a,b]=road[i-1],[u,v]=road[i];if(s<Math.min(b,v)-81||s>Math.max(b,v)+81||x<Math.min(a,u)-81||x>Math.max(a,u)+81)continue;
  let dx=u-a,dz=v-b,t=clamp(((x-a)*dx+(s-b)*dz)/(dx*dx+dz*dz),0,1);
  best=Math.min(best,(x-a-t*dx)**2+(s-b-t*dz)**2)
 }
 return Math.sqrt(best)
}
function highLand(x,s,land){
 let k=clamp((s-812)/21,0,1)*clamp((x+290)/70,0,1)*clamp((80-x)/31,0,1);
 let low=s<834?land+(snowHeight(x,s,land)-land)*(1-seaSmooth((s-812)/22)):land;
 if(!k)return low;
 let height=47+clamp((s-813)*.28,0,12)+clamp((s-889)*.28,0,9);
 const road=highRoad(x,s),side=clamp((road-4)/27,0,1);
 let ledge=clamp(Math.max(-110-x,x-47,914-s,s-989)/16,0,1);
 let lake=clamp((Math.hypot((x+135)*.78,s-881)-14)/8,0,1);
 let peak=3.4*sin(.15*x+.04*s)+2.5*cos(.25*s)+.59*sin(.48*x+.3*s);
 let crags=seaSmooth((road-17)/54);
 height+=ledge*lake*(side*side*(peak+mountainRise*crags*highSpine(x,s))+.095*sin(.46*x+.7*s));
 if(x< -135&&s<936&&road>7){
  const branch=pilgrimDistance(x,s);
  const terrace=Math.min(branch,Math.max(0,Math.hypot(x+185,s-911)-7),Math.max(0,Math.hypot(x+189,s-849)-4));
  const weight=(1-seaSmooth((terrace-3.4)/12))*seaSmooth((road-7)/7);
  const gorge=seaSmooth((6.9-Math.abs(s-868))/3.7)*seaSmooth((16-Math.abs(x+196))/10);
  const saddle=seaSmooth((x+202)/23)*seaSmooth((-x-141)/17)*seaSmooth((s-850)/28)*seaSmooth((944-s)/32);
  height+=(pilgrimBench(x,s)-height)*Math.max(weight,.73*saddle)-8.7*gorge;
 }
 // Soften the last steep crags before they meet the northern foothills.
 const end=seaSmooth((s-994)/46);
 const fold=1-Math.abs(sin(.035*x+.018*(s-1040)+.57*sin(x*.051-.021*(s-1040))));
 height+=(68+mountainRise*(10+39*fold+.64*highSpine(x,s))-height)*end;
 height+=mountainRise*Math.max(0,s-992)*.58;
 return low+(height-low)*k*k*(3-2*k)
}
function highTrees(place){
 let seed=1912;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<1490;i++){
  let x=-270+333*r(),s=842+194*r();
  if(s<907&&s>842&&Math.abs(x+37)<4.1+(s-842)*.81)continue;
  if(highRoad(x,s)<6.4||x>-117&&s>904&&s<997||Math.hypot((x+135)*.78,s-881)<18||Math.hypot(x+105,s-871)<19)continue;
  let tree=r()<.66,h=tree?4+11*r():.7+3*r()**3;
  if(pilgrimDistance(x,s)<6||Math.hypot(x+185,s-911)<13||Math.hypot(x+189,s-849)<10)continue;
  const y=altitude(x,s);
  if(tree){
   const line=101+8*sin(x*.086+s*.107);
   if(y>line||Math.abs(altitude(x+1,s)-y)>.87||Math.abs(altitude(x,s+1)-y)>.87)continue;
   h*=1-.51*seaSmooth((y-line+26)/26)
  }
  let a=place(tree?0:6,x,s,h,tree?.046*h:.47*h);if(a)a.species=tree?13:14
 }
}
function inAudience(x,s){return s>955.52&&s<974&&Math.abs(x+65)<8.6}
function buildCrown(){
 highDetails();
 const blue=paint(0x194358),ice=paint(0x97cbdd,.75),deep=paint(0x54889c,.44),ash=ink('rubbleWall',-.5,-.5,511.5,511.5,.02,0xb9c5d5);
 ice.coat=1;
 // Pair of pylons and a lintel high enough to ride through.
 for(let [x,s] of [[-151,809],[-65,919]]){
  let g=joint(null,'Gate of the tur');
  for(let side of [-1,1]){
   block3(g,'Pier',ash,3.61*side,3,0,1.3,7,3);
   block3(g,'Gilt capital',gold,3.61*side,5.67,0,1.53,.22,3.2);
   block3(g,'Pennant',blue,side*3.61,4,1.54,1.1,2.9,.09);
   block3(g,'Sun',gold,side*3.61,4.42,1.62,.57,.57,.06).rotation.z=pi/4;
   boundary(x+3.61*side,s,1.3,3);lamps.push({x:x+side*3.4,s:s-2})
  }
  for(let y of [5.8,6.5,7.2])block3(g,'Overgate',ash,0,y,0,8.6,.75,3.3);
  block3(g,'Snow',snowCap,0,7.68,0,8.9,.27,3.6);
  for(let n=-3;n<=3;n++)block3(g,'Carved diamond',bronze,n,6.47,1.71,.59,.59,.13).rotation.z=pi/4;
  putStructure(g,x,s)
 }
 for(let [i,x,s] of [[1,-118,874],[2,-108,882],[3,-95,866],[4,-95,873],[5,-104,859]]){
  snowHouse('Lost village '+i,x,s,5,5,i===2?11:2.2+.48*i,i===2?'tower':'house')
 }
 // A pool of glacier ice with radial veins beneath a frozen cascade.
 let lake=joint(null,'Lake of the tur');
 grid(lake,'Blue ice',deep,42,6,(u,v)=>[16*v*cos(u*2*pi),.045+.017*sin(7*u*pi)*v,12*v*sin(u*2*pi)]);
 for(let i=0;i<26;i++){
  let x=13*sin(i*7.4),z=7*cos(i*2.34);
  rod(lake,'Fissure',ice,[x,.08,z],[x+2*cos(i),.08,z+1.7*sin(2*i)],.036,.005,4)
 }
 for(let j=-7;j<=7;j++){
  let h=10+3*sin(j*1.73);
  rod(lake,'Frozen cascade',j%3?ice:frost,[j*.81,.02,-10],[j*.83,h,-13],.67,.46,8);
  rod(lake,'Cliff',rockFace,[j*.85,-1,-13],[j*.96,h+2,-15],2.2,1.4,7)
 }
 putStructure(lake,-135,881,0,59,24);boundary(-135,893,15,4);
 // Defences, barracks and a continuous roof run along the west curtain.
 for(let k of [-1,1]){
  snowHouse('Outer curtain '+k,-65+20*k,919,32,3.2,6.6);
  snowHouse('Upper curtain '+k,-65+20*k,980,41,3.2,7);
  for(let s of [919,938,961,980])snowHouse('High watch '+k+s,-65+38*k,s,6.4,6.4,15+3*cos(s),'tower');
  for(let s of [931,968])snowHouse('Cross wall '+k+s,-65+38*k,s,3,24,6.6);
  snowHouse('Guard wing '+k,-65+14*k,932,7,11,4.7);
  snowHouse('Great tower '+k,-65+12*k,966,5.6,6,18,'tower')
 }
 snowHouse('Crown west',-103,950,3.2,16,6.4);
 for(let i=0;i<6;i++)snowHouse('Gallery Crown '+i,-94,926+i*8,6,5.67,2.05+1.04*i);
 let court=joint(null,'Queen Tamaris · audience chamber');
 function box(m,x,y,z,w,h,d,solid=false){
  let b=block3(court,'Audience chamber',m,x,y,z,w,h,d);
  if(solid)boundary(-65+x,965-z,w,d);
  return b
 }
 box(ash,0,4,-9,18,9,.9,true);box(ash,0,8.7,0,19,.6,19);box(snowCap,0,9.15,0,19.4,.31,19.4);
 const walnut={...wood3,tint:0x9b6c4d},oak={...wood3,tint:0xc59970};
 for(let k=-9;k<=9;k++)box(k%2?walnut:oak,0,-.103,k*.95,17.9,.24,.96);
 box(walnut,0,.67,-8.38,18,1.36,.45);
 box(bronze,0,1.39,-8.31,18,.09,.51);
 box(cloth,0,.055,1,4.5,.065,16);
 for(let k of [-1,1]){
  box(walnut,k*8.45,.67,0,.51,1.36,17.3);
  box(bronze,k*8.39,1.39,0,.51,.09,17.3);
  for(let i=0;i<9;i++)box(bronze,k*1.84,.095,-6.6+i*1.82,.21,.021,.21).rotation.y=pi/4;
  if(k>0)for(let i=0;i<4;i++)box(wood3,0,7.92,-6+i*4,17.5,.42,.51)
 }
 for(let k of [-1,1]){
  box(ash,k*9,4,0,.83,9,18,true);box(ash,k*6,4,9,6,9,.9,true);
  box(gold,k*2.05,.085,1,.087,.025,16);
  box(blue,k*5,5,-8.31,2,6,.16);
  for(let n=0;n<4;n++)box(gold,k*5,3.1+n*1.21,-8.15,.82,.82,.14).rotation.z=pi/4;
  for(let z of [-5,0,5]){
   rod(court,'Cedar column',wood3,[k*6,0,z],[k*6,8.6,z],.39,.31,12);
   for(let y of [.45,6.86,7.8])box(bronze,6*k,y,z,.94,.32,.94);
   boundary(-65+k*6,965-z,.88,.88);lamps.push({x:-65+k*5,s:965-z})
  }
 }
 box(wood3,0,6.9,9,6.2,3.3,1);
 box(wood3,0,.51,-6.1,2,1,1.5,true);box(gold,0,2,-6.8,2.4,3,.24);
 box(cloth,0,2,-6.63,1.97,2.7,.12);
 for(let i=0;i<12;i++){
  let a=i*pi/6;rod(court,'Sun wheel',gold,[.55*cos(a),5.32+.55*sin(a),-8.1],[1.93*cos(a+.32),5.32+1.93*sin(a+.32),-8.1],.18,.035,7)
 }
 putStructure(court,-65,965,0,68,22);
 // Icicles, ribs and a mine cage form a passage through the eastern cliff.
 for(let n=0;n<7;n++){
  let x=-40+n*5,g=joint(null,'The hollow road');
  for(let k of [-1,1]){
   rod(g,'Limestone',rockFace,[0,-1,6*k],[0,10+sin(n*3),6.8*k],3.01,3.65,9);
   boundary(x,950+6*k,5,5.8);
   for(let i=0;i<4;i++){
    let z=k*(1.7+i*.53);
    rod(g,'Icicle',ice,[2*sin(i*2+n),8,z],[2*sin(i*2+n),5.6+1.23*sin(n+i),z],.51,.018,6)
   }
  }
  block3(g,'Vault',rockFace,0,9.67,0,5.4,4.5,12);
  putStructure(g,x,950,0,68,13)
 }
 for(let i=0;i<17;i++){
  let a=.46+i*.34,x=6+18*cos(a),s=950+18*sin(a);if(Math.abs(s-950)<6)continue;
  let g=joint(null,'Petrified watchers');
  rod(g,'Frozen stone',rockFace,[0,-.7,0],[1,5+2*sin(i),0],2.6,1.26,8);
  rod(g,'Glacier',ice,[0,1,1],[0,7+2*sin(i),1],1.4,.04,7);
  putStructure(g,x,s);boundary(x,s,4,4)
 }
 let altar=joint(null,'Amirani’s chain');
 for(let k of [-1,1]){
  rod(altar,'Menhir',rockFace,[0,-1,k*3.6],[0,6,k*3.6],1.28,.73,8);
  boundary(34,950+k*3.6,2,2);
  for(let i=0;i<8;i++){
   let ring=new T.Mesh(new T.TorusGeometry(.42,.079,6,16));ring.name='Broken chain';ring.userData.ink=bronze;ring.position.set(0,5.1-i*.46,k*(3.6-i*.37));ring.rotation.y=pi*.5*(i%2);altar.add(ring)
  }
 }
 putStructure(altar,34,950);lamps.push({x:33,s:951},{x:-151,s:802},{x:-65,s:951},{x:-84,s:889})
}

let crownSlot=false,crownSave=null,crownPeople=[],tur=null;
const frostChapters=[
 ['The Broken Golden Seal','გატეხილი ოქროს ბეჭედი','Find the messenger at the north gate','იპოვე მაცნე ჩრდილოეთის კარიბჭესთან',-151,802],
 ['Beyond the White Pass','თეთრი უღელტეხილის მიღმა','Cross the White Pass','გადაიარე თეთრი უღელტეხილი',-132,849],
 ['The Abandoned Village','მიტოვებული სოფელი','Search the cold hearth','გამოიკვლიე ჩამქრალი კერა',-105,871],
 ['Dali’s Warning','დალის გაფრთხილება','Follow the golden horns to Dali','გაჰყევი ოქროს რქებს დალიმდე',-84,888],
 ['The Kingdom Above the Clouds','სამეფო ღრუბლებს ზემოთ','Seek the queen beyond the cedar gates','იპოვე დედოფალი კედრის კარიბჭის მიღმა',-65,965],
 ['Beneath the Frozen Fortress','გაყინული ციხის ქვეშ','Open the ice vault with the seal','ბეჭდით გააღე ყინულის საცავი',-39,950],
 ['The Frost Devi','ყინულის დევი','Confront the Frost Devi','შეებრძოლე ყინულის დევს',6,950],
 ['The Chains Beneath the Mountain','ჯაჭვები მთის ქვეშ','Carry the last link to the shrine','ბოლო რგოლი სალოცავში მიიტანე',32,950]
];
const frostGoals=frostChapters.map(t=>({x:t[4],s:t[5]}));
function inCrown(){return winterActive()&&player.winter===5}
function crownGoal(){return inCrown()?frostGoals[player.crown]:null}
function stageGoal(){return crownGoal()||winterGoal()||stages[camp]}
function crownStart(){
 crownSlot=true;winterSlot=false;
 start(crownSave||{region:2,x:-151,s:795,camp:14,winter:5,crown:0,hp:100,found:[],potions:5,heading:0,mounted:false,ending:winterSave?.ending||save?.ending||'guest'})
}
function crownText(n){
 let mercy=player.vow==='river';
 return [
  [L('Ioseb','იოსები'),L('The queen sent me with half her seal. My daughter kept the other half. She was still in the village when the pass fell.','დედოფალმა თავისი ბეჭდის ნახევარი გამომატანა. მეორე ნახევარი ჩემს ქალიშვილს დარჩა. ზვავის დროს ის ჯერ კიდევ სოფელში იყო.')],
  [L('Saba','საბა'),L('Wait. That red thread on the thorn is wool. Someone tied it there, just above the snow. There’s another by the houses.','მოიცადე. ეკალზე წითელი შალის ძაფია. ვიღაცამ თოვლის ზემოთ შეაბა. სახლებთან კიდევ ერთია.')],
  [L('Ediseu','ედისეუ'),L('The two pieces fit. She pressed a hoofprint into the ashes beside the seal. Saba, where does a tur go when the lake freezes?','ორივე ნაწილი ერთმანეთს ერგება. ბეჭდის გვერდით ნაცარში ჩლიქის კვალია. საბა, სად მიდის ჯიხვი, როცა ტბა იყინება?')],
  [L('Dali','დალი'),L('The girl came here barefoot. I lent her my golden horns and carried her to the queen. Ask who chained the spring beneath her throne.','გოგონა აქ ფეხშიშველი მოვიდა. ჩემი ოქროს რქებით დედოფალთან მივიყვანე. ჰკითხე, ვინ შებოჭა წყარო მისი ტახტის ქვეშ.')],
  [L('Queen Tamaris','დედოფალი თამარისი'),L('I bound the spring to keep the Devi asleep. The girl lives. Her village will not survive another frost. Will you open the spring or keep the watch?','დევისთვის ძილი რომ არ დამეფრთხო, წყარო შევკარი. გოგონა ცოცხალია. მისი სოფელი კიდევ ერთ ყინვას ვერ გადაიტანს. წყაროს გახსნი თუ ყარაულად დარჩები?')],
  [L('Saba','საბა'),mercy?L('I can hear water! The chain is lifting. When the ice turns white, roll through the shock. I’ll cover you.','წყლის ხმა მესმის! ჯაჭვი იწევა. ყინული რომ გათეთრდება, გადაგორდი. მე დაგიცავ.'):L('I wedged the gate shut. We can bind the chain to the rock once the Devi lets go. Guard when his club rises.','კარიბჭე ჩავრაზე. როცა დევი ჯაჭვს გაუშვებს, კლდეზე დავამაგრებთ. კომბალს რომ ასწევს, თავი დაიცავი.')],
  [L('Ediseu','ედისეუ'),L('The last link is warm. Amirani hammered it from the inside. Bring me the seal, Saba.','ბოლო რგოლი თბილია. ამირანი შიგნიდან უროს ურტყამდა. ბეჭედი მომიტანე, საბა.')],
  [L('Saba','საბა'),mercy?L('Ioseb’s daughter is standing in the river, boots in her hands. You should see her father trying to catch her.','იოსების ქალიშვილი მდინარეში დგას, ჩექმები ხელში უჭირავს. ნეტა ნახო, მამამისი როგორ ცდილობს მის დაჭერას.'):L('The first watch belongs to us. At dawn the queen herself will take my place. Look, the girl has lit the village hearth.','პირველი მორიგეობა ჩვენია. გამთენიისას თავად დედოფალი შემცვლის. შეხედე, გოგონამ სოფელში კერა გააჩაღა.')]
 ][n]
}
function frostAdvance(){
 let n=player.crown++;
 if(n===2){potions++;player.hp=100}
 if(n===5){player.hp=100;potions+=2}
 if(n===7)player.hp=100;
 story(25+n)
}
function availableCrownGoal(){
 const goal=crownGoal(),p=player;
 if(!goal||combat||p.traverse||p.roof||rideTransition||p.crown===6||distance(p,goal)>4.6||!freeLine(p,goal,.16))return null;
 return goal
}
function crownAction(){
 const goal=availableCrownGoal(),p=player;
 if(!goal)return false;
 if(p.crown===4&&p.mounted){announce(L('Dismount to greet the queen','ჩამოქვეითდი დედოფალთან შესახვედრად'));return true}
 if(waitForSaba(goal)){p.rally.signal=true;return true}
 frostAdvance();return true
}
function frostTrigger(){
 if(player.traverse||player.roof)return false;
 let o=crownGoal();if(!o)return false;
 if(player.rally?.signal&&distance(player,o)<4.6&&!waitForSaba(o)){frostAdvance();return true}
 if(player.crown===1&&distance(player,o)<6&&!waitForSaba(o)){frostAdvance();return true}
 if(player.crown===6&&distance(player,o)<10.5&&!waitForSaba(o)){engage();return true}
 return false
}
function frostHint(){
 let p=player,o=crownGoal();
 if(!o)return '';
 if(!combat&&distance(p,o)>4.6){
  if(rideTransition||horseState?.state==='coming'||horseState?.state==='aligning')return '';
  if(interlocutor())return ''
 }
 if(combat&&enemies[0]?.frost)return L('Roll as the ice flashes · Guard the club','ყინულის ნათებისას გადაგორდი · მოიგერიე დარტყმა');
 if(distance(p,o)<4.6&&p.crown!==6)return p.crown===4&&p.mounted?L('E · Dismount','E · ჩამოქვეითება'):touch?'':'T · '+L(frostChapters[p.crown][2],frostChapters[p.crown][3]);
 return L('The Frozen Kingdom','გაყინული სამეფო')+'   ·   '+(p.crown+1)+' / 8   ·   '+L(frostChapters[p.crown][0],frostChapters[p.crown][1])
}
function iceBeast(){
 let r=beast();
 r.body.traverse(o=>{if(o.isMesh&&o.userData.ink.source==='monster')o.userData.ink={...o.userData.ink,tint:0x87bced,shine:.47}});
 for(let b of r.torso.children.slice())if(b.name.startsWith('Head ')){
  for(let k of [-1,1]){
   rod(b,'Crown of rime',frost,[k*.14,.12,0],[k*.21,.35,-.1],.068,.006,8);
   oval3(b,'Winter eye',snowCap,k*.059,.038,.18,.025,.013,.023,7,4)
  }
 }
 for(let k=-5;k<=5;k++)rod(r.torso,'Serrated ice',frost,[k*.09,.33,-.13],[k*.12,.59+.12*cos(k),-.34],.063,.003,7);
 return r
}
function frostAttack(a,dt){
 if(!a.frost)return;
 a.pulse=(a.pulse??4.4)-dt;
 if(!a.warning&&a.pulse<1.38){
  a.warning={x:player.x,s:player.s};effect('breath',.46,.65)
 }
 if(a.pulse<=0){
  if(distance(a.warning,player)<2.96&&player.immune<=0){
   if(player.guard&&player.stamina>=8){
    player.stamina-=8;bell(1250);sparksAt(player);announce(L('Frost blocked','ყინული მოგერიებულია'),.8)
   }else{
    player.hp=Math.max(0,player.hp-(player.vow==='watch'?9:14));player.hurt=.34
   }
   player.immune=.5;
   if(!player.hp){menu('dead');return}
  }
  a.warning=null;shake=.15;noise(.51,.31,370);a.pulse=a.hp<a.max*.5?4.35:6.4
 }
}
function crownReset(){
 crownPeople=[];tur=null;
 for(let [name,ka,model,x,s,role,roleKa] of [
  ['Ioseb','იოსები','Shepherd',-152,803,'Messenger','მაცნე'],
  ['Dali','დალი','Dali',-85,889,'Goddess of the hunt','ნადირობის ქალღმერთი'],
  ['Tamaris','თამარისი','Priestess',-65,968,'Highland queen','დედოფალი'],
  ['Beka','ბექა','Palace-Guard',-68,925,'Gate guard','კარიბჭის მცველი'],
  ['Tina','თინა','Merchant',-56,941,'Wool trader','შალის ვაჭარი'],
  ['Nika','ნიკა','Blacksmith',-89,962,'Smith','მჭედელი']
 ]){
  let a=Object.assign(actor(name),{ka,model,x,s,highlander:true,homeX:x,homeS:s,role,roleKa,angle:pi,variant:crownPeople.length,civilian:true,royal:false});
  if(model!=='Dali')castCitizen(a,[12,null,10,2,11,1][a.variant],a.variant<3);
  crownPeople.push(a)
 }
}
function crownTick(dt,crowd){
 if(player.s<746)return;
 for(let a of crownPeople){
  if(distance(a,player)>53)continue;
  streamVisitor(a);
  if(a.variant>=3)townStep(a,dt,crowd);
  else{
   a.talking=Math.max(0,(a.talking||0)-dt);
   steerYaw(a,Math.atan2(a.x-player.x,player.s-a.s),dt*1.7)
  }
 }
}
function drawCrown(dt){
 if(player.s<753)return;
 for(let a of crownPeople)if(distance(player,a)<28&&citizenReady(a))animateFigure(a,dt);
 if(distance(player,{x:-84,s:888})<26){
  if(!tur){tur=mountainIbex();tur.g.traverse(o=>{if(o.name==='Ridged horn')o.userData.ink=gold})}
  tur.g.position.set(-82,altitude(-82,889),-889);tur.g.rotation.y=-.72;tur.head.rotation.y=.29*sin(now*1.27);tur.g.updateMatrixWorld();drawTree(tur.g,true)
 }
}

// While holding G on a climb, move along the face and choose a landing.
function ledgeTick(p,q,dt){
 const b=q.to,dx=q.tx-q.x,ds=q.ts-q.s;
 const normalX=Math.abs((q.x-b.x)/b.w)>Math.abs((q.s-b.s)/b.d);
 const axis=normalX?'s':'x',end='t'+axis;
 let edge=normalX?b.d:b.w,dir=normalX?-Math.sign(dx):Math.sign(ds);
 let shift=dir*clamp((keys.KeyD?1:0)-(keys.KeyA?1:0)+stickX,-1,1)*dt*1.57;
 let d=clamp(q[end]+shift,b[axis]-edge*.5+.48,b[axis]+edge*.5-.48)-q[end];
 let out={x:p.x,s:p.s};out[axis]+=d;
 if(clearPoint(out.x,out.s,.24,obstaclesNear(p.x,p.s,2).filter(o=>o.roof!==b))){
  q[axis]+=d;q[end]+=d;p[axis]+=d;
  q.shimmy=(q.shimmy||0)+d;q.slide=(q.slide||0)*.6+.4*clamp(shift/(dt*1.57||1),-1,1)
 }
 if(keys.KeyS||stickY<-.5){
  let ground=safeSpot(p,.44,1.75);if(!ground)return;
  p.traverse={kind:'drop',x:p.x,s:p.s,tx:ground.x,ts:ground.s,y:q.y,y0:q.y,h:floorLevel(ground.x,ground.s),t:0,time:.63,arc:.12,to:null}
 }
}
function crownWeather(){
 if(mode!=='play')return;
 let p=player,snow=winterMix(p.x,p.s)>.5;
 ctx.save();
 if(snow)for(let a of [player,saba]){
  if(!a?.mounted||distance(a,p)>14)continue;
  let v=project({x:a.x-1.54*sin(a.angle),s:a.s+1.54*cos(a.angle)},1.61+(a.flight?.y-floorLevel(a.x,a.s)||0));
  if(v.d<1.2)continue;
  for(let i=0;i<4;i++){
   let u=((now*.53+.08*i)%1)*1.9;
   if(u<=1)halo(v.x+v.f*.32*u,v.y-v.f*u*.26,v.f*(.055+.24*u),'#def8ff',.24*sin(u*pi))
  }
 }
 const a=enemies.find(o=>o.warning&&o.hp>0);
 if(combat&&a){
  ctx.globalAlpha=.85;ctx.strokeStyle=a.pulse<.35?'#ffffff':'#f2ac65';ctx.lineWidth=3;ctx.beginPath();
  for(let i=0;i<=44;i++){
   let q=project({x:a.warning.x+2.96*sin(i*pi/22),s:a.warning.s+2.96*cos(i*pi/22)},.08);
   if(q.d>.2)ctx.lineTo(q.x,q.y)
  }
  ctx.stroke();ctx.globalAlpha=.9;ctx.font='bold '+Math.max(14,H*.029)+'px Cinzel,Kartuli';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.shadowColor='#192538';ctx.shadowBlur=5;
  ctx.fillText(L('Ice break · Dodge','ყინული ტყდება · გადაგორდი'),W/2,H*.26)
 }
 ctx.restore()
}
const snowTracks=[];
let trackIndex=0,trackStamp=null;
function leaveTracks(a){
 if(!a||polarPool(a.x,a.s)||inAudience(a.x,a.s)||a.flight||a.roof||a.traverse||a.speed<.25)return;
 if(pilgrimDeck(a.x,a.s)!=null)return;
 if(a.s<690&&roadDistance(a.x,a.s)>2.8){
  const shore=a.x-shoreX(a.s);
  if(shore<1||shore>strandWidth(a.s)||a.s>=649||gonioDeck(a.x,a.s))return
 }
 const step=a.mounted?.78:.57;
 if(a.strideAt!=null&&a.odometer-a.strideAt<step)return;
 a.strideAt=a.odometer||0;
 let side=a.trackSide=-(a.trackSide||1),gap=side*(a.mounted?.193:.123);
 let x=a.x+gap*cos(a.angle),s=a.s+gap*sin(a.angle);
 const idx=trackIndex++%84,o=snowTracks[idx]??={};
 o.x=x;o.s=s;o.angle=a.angle;o.time=now;o.mounted=a.mounted;o.y=floorLevel(x,s)+.035;
 o.sand=x>304&&x<2221&&s>1040||s<649&&x>shoreX(s)&&x<shoreX(s)+strandWidth(s)&&!gonioDeck(x,s);
 o.snow=!o.sand&&winterMix(x,s)>.5
}
function drawTracks(){
 if(!trackStamp){
  trackStamp=joint(null,'Trail');
  oval3(trackStamp,'Print',paint(0x778996),0,0,0,.085,.013,.14,7,4);
  oval3(trackStamp,'Sand',paint(0xa47643),0,0,0,.079,.011,.134,7,4);
  oval3(trackStamp,'Mud',paint(0x57412d),0,0,0,.085,.012,.14,7,4)
 }
 for(let o of snowTracks){
  if(now-o.time>28||distance(player,o)>18||locationOf(o,viewWinter0).s<.3)continue;
  const fade=o.sand?1-seaSmooth((now-o.time)/9):o.snow?1-seaSmooth((now-o.time-18)/10):1;if(fade<=.005)continue;
  trackStamp.children[0].visible=o.snow;trackStamp.children[1].visible=o.sand;trackStamp.children[2].visible=!o.snow&&!o.sand;
  trackStamp.scale.set((o.mounted?1.23:.8)*fade,1,(o.mounted?.71:1)*fade);
  trackStamp.position.set(o.x,o.y,-o.s);trackStamp.rotation.y=o.angle;
  trackStamp.updateMatrixWorld();drawTree(trackStamp)
 }
}

function highDetails(){
 buildPilgrimWay();
 // Trails of crimson wool, then a hearth with the broken bronze seal.
 for(let [x,s] of [[-148,825],[-141,834],[-135,848],[-121,855],[-114,860]]){
  let g=joint(null,'Path of wool');
  rod(g,'Hazel',wood3,[0,-.5,0],[.21,2.88,0],.09,.035);
  for(let k=0;k<2;k++)rod(g,'Wool',cloth,[.16,2.3,0],[.75+k*.45,1.7+k*.24,.31*k],.092,.048);
  putStructure(g,x,s)
 }
 let hearth=joint(null,'Broken seal');
 for(let i=0;i<14;i++){
  let a=pi*i/7;oval3(hearth,'Ash',stone3,.78*sin(a),.11,.78*cos(a),.24,.18,.19,7,4)
 }
 oval3(hearth,'Royal seal',gold,0,.29,0,.34,.071,.34,14,4);
 for(let k of [-1,1])rod(hearth,'Embers',wood3,[-.65,.11,.41*k],[.6,.2,-.35*k],.124,.11);
 putStructure(hearth,-106,871);
 for(let [x,s] of [[12,5],[-146,787],[-54,944]]){
  let g=joint(null,'Remount station');
  for(let k of [-1,1])for(let z of [-1.3,1.3]){
   block3(g,'Post',wood3,k*2.22,1.32,z,.23,3.4,.24);
   block3(g,'Band',bronze,k*2.22,1.47,z,.27,.19,.27);
   boundary(x+k*2.22,s-z,.23,.24)
  }
  for(let i=0;i<5;i++)block3(g,'Planks',wood3,0,.25+i*.36,-1.4,4.49,.33,.14);
  boundary(x,s+1.4,4.52,.14);
  block3(g,'Shingles',roofDark,0,3,0,5.29,.36,3.77);
  if(s>700)block3(g,'Snow',snowCap,0,3.23,0,5.44,.21,3.94);
  for(let i=-1;i<=1;i++){
   block3(g,'Straw',paint(0xaa8247),i*1.12,.43,-.52,1.04,.86,.87);
   block3(g,'Rope',leather,i*1.12,.43,-.52,.12,.91,.91)
  }
  for(let i=0;i<10;i++){
   let a=pi*i/9;rod(g,'Horseshoe',gold,[.49*cos(a),2.64-.49*sin(a),1.86],[.49*cos(a+.35),2.64-.49*sin(a+.35),1.86],.065,.065,6)
  }
  putStructure(g,x,s)
 }
 // A pair of booths inside the curtain, with a plank roof and woven awning.
 for(let [x,s] of [[-54,936],[-86,965]]){
  let g=joint(null,'High market');
  block3(g,'Counter',wood3,0,.51,0,4,1,.97);
  boundary(x,s,4,1);
  for(let i=0;i<9;i++){
   block3(g,'Awning',i%2?cloth:paint(0xe2cc99),-2+.5*i,2.9,0,.51,.15,2.45).rotation.x=.2;
   oval3(g,'Apples',i%2?paint(0xbc5731):paint(0xaf9b58),1.66*sin(i*8),1.14,.17*cos(i),.16,.15,.14,7,4)
  }
  for(let k of [-1,1])block3(g,'Cedar',wood3,k*1.95,1.56,0,.18,3.2,.2);
  putStructure(g,x,s)
 }
}
function exchangeLine(a){
 if(!a.highlander)return null;
 return L(...[
  ['My daughter tied bits of red wool to the branches. Follow them.','ჩემმა გოგომ ტოტებზე წითელი ძაფები შეაბა. გაჰყევი მათ.'],
  ['Look at the water beneath the ice. It remembers its way home.','ყინულის ქვეშ წყალს დახედე. სახლის გზა ახსოვს.'],
  ['My grandfather built this hall over a spring. I can feel it through the floor.','პაპაჩემმა ეს დარბაზი წყაროზე ააგო. იატაკის ქვეშ მის დინებას ვგრძნობ.'],
  ['The east gate leads to the vault. Take a torch.','აღმოსავლეთის კარიბჭე საცავში მიდის. ჩირაღდანი წაიღე.'],
  ['The stable is behind my stall. You can change horses there.','საჯინიბო ჩემი დახლის უკანაა. იქ ცხენს გამოცვლი.'],
  ['The chain was still hot when they brought it out of the snow.','თოვლიდან რომ ამოიღეს, ჯაჭვი ისევ ცხელი იყო.']
 ][a.variant])
}

// West of White Pass, the old pilgrims' circuit is optional and rideable.
// Deck collision and the trail cut are in metres, like the rest of the pass.
function buildPilgrimWay(){
 const lime=fieldMaterial('rubbleWall',0xe4dabf),slate=fieldMaterial('quarry',0x828a98);
 const cedar={...wood3,tint:0xad8460};
 const bridge=joint(null,'Rope bridge · White Pass');
 for(let k of [-1,1]){
  const x=k*1.79;
  block3(bridge,'Stringer',cedar,x,-.18,0,.22,.29,16.4);
  boundary(-196+x,868,.18,15.6,1.1);
  for(let i=-4;i<=4;i++){
   const y=.83+.25*(i/4)**2,z=i*1.94;
   rod(bridge,'Post',cedar,[x,-.28,z],[x,y+.14,z],.077,.063,6);
   if(i<4)rod(bridge,'Hemp',leather,[x,y,z],[x,.83+.25*((i+1)/4)**2,z+1.94],.037,.037,5);
   if(i%2===0)oval3(bridge,'Frost',snowCap,x,y+.14,z,.105,.06,.11,6,3)
  }
 }
 for(let n=0;n<40;n++){
  const z=7.8-.4*n;
  block3(bridge,'Split pine',cedar,.037*sin(n*8),.017,z,3.72+.11*sin(n*3),.143,.389);
  if(n%3===0)block3(bridge,'Drift',snowCap,(n%2?1:-1)*1.43,.097,z,.52,.04,.36)
 }
 putStructure(bridge,-196,868,0,59);
 const stair=joint(null,'Pilgrim steps');
 for(let i=0;i<36;i++){
  block3(stair,'Schist',slate,0,-.19+i*.125,8.75-i*.5,3.72+.18*cos(i*7),.62,.513);
  if(i%5===1)block3(stair,'Remnant',lime,(i%2?1:-1)*2.12,.13+i*.125,8.75-i*.5,.47,1.06,.85)
 }
 putStructure(stair,-196,891,0,59);
 const ice=paint(0x92bdce,.35);ice.coat=1;
 // Small, overlapping skewed plates break up the mouth of the through-cave.
 const arch=joint(null,'Ice throat');
 for(let k of [-1,1]){
  boundary(-166+4.14*k,875,3.1,12,8);
  for(let j=-3;j<=3;j++){
   const z=1.8*j,h=7+1.1*cos(j*7.44+k);
   rod(arch,'Buttress',rockFace,[5*k,-3,z],[4.76*k,h,z-.33],2.53,2.22,7);
   const slab=block3(arch,'Overhang',slate,2*k,h-.48,z,5.25,2.4,2.63);
   slab.rotation.z=.23*k;
   oval3(arch,'Cornice',snowCap,2*k,h+.87,z,3.4,.48,1.73,8,4);
   if(j%2)rod(arch,'Ice tooth',ice,[2.29*k,6,z],[2.14*k,4.04+.57*sin(j),z],.22,.012,6)
  }
 }
 block3(arch,'Capstone',rockFace,0,7.66,0,6.8,2.22,11.7).rotation.x=.069;
 oval3(arch,'Wind slab',snowCap,0,8.64,0,4.34,.83,6.14,11,4);
 putStructure(arch,-166,875,0,59);
 // Plank lean-to on the sheltered side below the bridge.
 const hut=joint(null,'Shepherd’s rest');
 for(let k of [-1,1]){
  for(let z of [-1.8,1.8])rod(hut,'Cedar',cedar,[k*2.47,-1.3,z],[k*2.47,2.76,z],.13,.1,7);
  for(let j=0;j<5;j++)block3(hut,'Wall',cedar,k*2.48,.21+j*.46,0,.18,.45,3.7);
  boundary(-189+2.48*k,849,.21,3.7,2.65);
  for(let layer of [0,1])block3(hut,'Gable',layer?snowCap:cedar,k*1.46,3.15+.16*layer,0,3.41,.18,4.73).rotation.z=-k*.41
 }
 boundary(-189,850.86,4.9,.21,2.7);
 for(let j=0;j<7;j++)block3(hut,'Split logs',cedar,0,-.45+.48*j,-1.86,5.15,.47,.23);
 for(let i=0;i<6;i++)rod(hut,'Firewood',bark3,[1.65,.13+i*.17,.8],[1.65,.13+i*.17,-1.3],.14,.125,6);
 putStructure(hut,-189,849);
 const ruin=joint(null,'Chapel of the Pass');
 for(let k of [-1,1]){
  for(let z of [-2.9,2.9]){
   block3(ruin,'Ashlar',lime,k*3,1.65,z,1.15,6.5,1.17,.89);
   block3(ruin,'Capital',lime,k*3,4.82,z,1.39,.32,1.45);
   boundary(-185+k*3,911-z,1.15,1.17,5);
   for(let j=0;j<6;j++){
    const a=(j+.5)*pi/12;
    block3(ruin,'Vault',lime,k*3*cos(a),4.93+3*sin(a),z,.88,.789,1.14).rotation.z=a*k;
    block3(ruin,'Crust',snowCap,k*3.45*cos(a),4.93+3.45*sin(a),z,.17,.914,1.18).rotation.z=a*k
   }
  }
  block3(ruin,'Crumbling nave',lime,k*3,.46,0,1,3.1,4.9);
  boundary(-185+k*3,911,1,4.9,2)
 }
 // Cross with splayed ends and a dark chiseled Georgian inscription, „ცა“.
 for(let j=0;j<7;j++){
  block3(ruin,'Paving',lime,0,-.19,j-3,5.17,.51,.992);
 }
 block3(ruin,'Stele',lime,0,1.44,-3.6,2.77,3.3,.65,.94);
 boundary(-185,914.6,2.77,.65,3.1);
 for(let k of [-1,1]){
  block3(ruin,'Cross',slate,.35*k,2.09,-3.24,.72,.17,.09);
  block3(ruin,'Cross',slate,0,2.09+.39*k,-3.24,.16,.79,.09);
  block3(ruin,'Terminal',slate,.71*k,2.09,-3.24,.13,.35,.09)
 }
 for(const path of [[[-.66,1.21],[-.66,.53],[-.56,.4],[-.3,.4],[-.18,.53],[-.18,.76],[-.28,.86],[-.56,.86]],[[.29,1.04],[.51,.82],[.56,.62],[.47,.44],[.24,.4],[.11,.52],[.12,.7]]]){
  for(let j=1;j<path.length;j++)rod(ruin,'Incision',slate,[...path[j-1],-3.256],[...path[j],-3.256],.041,.041,5)
 }
 putStructure(ruin,-185,911,0,63.5);
 const watch=joint(null,'West beacon');
 block3(watch,'Tower',lime,0,4,0,4.84,15.4,4.84,.78);
 boundary(-191,914,4.84,4.84,12);
 for(let i=0;i<4;i++){
  const wall=joint(watch,'Battlement');wall.rotation.y=i*pi*.5;
  block3(wall,'Ledge',lime,0,11.45,1.95,4.42,.63,.77);
  for(let j=-1;j<=1;j++){
   const h=.97+.35*sin(i*7+j*3);
   block3(wall,'Merlon',lime,j*1.67,11.64+h/2,1.94,.88,h,.62);
   block3(wall,'Frost',snowCap,j*1.67,11.65+h,1.94,.96,.13,.69)
  }
  for(let j=0;j<3;j++)block3(wall,'Arrow slit',dark,0,4.21+j*2.47,2.18-j*.092,.24,.97,.09)
 }
 putStructure(watch,-191,914,0,63.5);
 // Outcrops stay off the trails, including the landing at the lake village.
 for(const [x,s,sign] of [[-207,854,1],[-210,887,1],[-211,901,1],[-181,874,-1],[-183,888,-1],[-174,923,1],[-226,921,-1]]){
  const group=joint(null,'Fractured schist'),base=altitude(x,s);
  for(let i=0;i<7;i++){
   const a=sin(i*8.31)*2.4,z=i*1.61-4.8,h=4.4+2.98*cos(s*.36+i*.73);
   const y=altitude(x+a,s-z)-base;
   rod(group,'Blade',i%3?rockFace:slate,[a,y-3.7,z],[a+sign*.91,y+h,z-.41],1.92,1.07,6);
   oval3(group,'Snow lip',snowCap,a+sign*.91,y+h,z-.41,1.09,.26,1.06,7,3);
   boundary(x+a,s-z,2.94,2.06,h);
   for(let j=0;j<3;j++){
    const X=a+sign*(2+.7*j),Z=z+sin(8*i+j),r=.52-.124*j;
    oval3(group,'Scree',slate,X,altitude(x+X,s-Z)-base,Z,r*1.37,r*.89,r,6,3)
   }
  }
  putStructure(group,x,s)
 }
}

function drawPassMap(c,zoom){
 c.save();
 if(zoom>=2.6){
  // Ridgelines and lee hatching from the playable relief, anchored to the
  // terrain grid. Leave the road and the lake's ice sheet unobscured.
  for(let x=-244;x<=36;x+=8){
   for(let s=840;s<=1016;s+=8){
    const y=rootHeights?rootLevel(x,s):altitude(x,s);
    if(y<81||x> -115&&s<994)continue;
    const h=Math.min(10,2+(y-81)*.18);
    c.beginPath();c.moveTo(x-4,s);c.lineTo(x,s+h);c.lineTo(x+4,s);
    c.fillStyle='#2c364781';c.fill();c.strokeStyle='#39281b9c';c.lineWidth=.67;c.stroke();
    c.beginPath();c.moveTo(x-3.6,s+.26);c.lineTo(x,s+h);c.lineTo(x-.4,s+1);
    c.fillStyle='#f1e9c4b0';c.fill()
   }
  }
 }
 c.beginPath();c.moveTo(...pilgrimWay[0]);
 for(const a of pilgrimWay)c.lineTo(...a);
 c.moveTo(-185,905);c.lineTo(-185,910);
 c.strokeStyle='#33221e';c.lineWidth=zoom?2.4:1.8;c.stroke();
 c.strokeStyle='#ffc881';c.lineWidth=zoom?1.3:.94;c.stroke();
 c.fillStyle='#4a2a1e';c.fillRect(-199,860,6,16);
 c.fillStyle='#ffcf86';for(let j=0;j<7;j++)c.fillRect(-198.4,861+j*2.1,4.8,1.36);
 if(zoom>=3){
  c.translate(-185,910);c.scale(1/zoom,-1/zoom);
  c.fillStyle='#301c1a';c.fillRect(-5,-30,10,30);c.fillRect(-13,-23,26,8);
  c.fillStyle='#ffe197';c.fillRect(-2,-28,4,24);c.fillRect(-10,-21,20,4);
  const caption=L(pilgrimPin.en,pilgrimPin.ka);
  c.font='bold 24px Kartuli,Georgia,serif';c.textAlign='center';
  c.strokeStyle='#312027';c.lineWidth=5;c.strokeText(caption,0,-38);c.fillText(caption,0,-38)
 }
 c.restore()
}

const screeSource={x:-204,s:889};
let passEagle,shoreGull,passWolf,screeTick=-1,fallStone;
function passBird(gull){
 const plume=paint(gull?0xd3d5c8:0x3a291f),tip=paint(gull?0x444952:0x211c1b);
 const body=joint(null,gull?'Black Sea gull':'Ridge eagle'),wings=[];
 oval3(body,'Body',plume,0,0,0,.112,.106,.38,8,4);
 oval3(body,'Head',plume,0,.036,.35,.081,.09,.12,7,4);
 rod(body,'Bill',paint(0xc99642),[0,.023,.418],[0,-.009,.53],.053,.008,5);
 for(const side of [-1,1]){
  const wing=joint(body,'Wing',.06*side,0,.053);wings.push(wing);
  grid(wing,'Coverts',plume,6,2,(u,v)=>[side*u*(gull?.87:1.23),.13*sin(u*pi)+.052*sin(v*pi),.13-.46*v+u*(.2*v-.15)]);
  for(let j=0;j<6;j++){
   const y=.094-.023*j;
   grid(wing,'Flight feather',tip,1,1,(u,v)=>[side*((gull?.72:1.018)+u*(.36-.016*j)),y-u*.115,-j*.062+v*.081-u*(.081+j*.019)])
  }
 }
 return {body,wings}
}
function drawPassWildlife(){
 const north=viewX> -304&&viewX<57&&viewS>736&&viewS<1060;
 const coast=viewX< -228&&viewS<655&&Math.abs(viewX-shoreX(viewS))<75;
 if(!north&&!coast)return;
 const shoreBand=Math.floor(viewS/110);
 for(let i=0;i<(north?2:6);i++){
  const q=now*(north?.134:.31)+i*2.73;
  const s=north?875+i*55+27*sin(q):110*(shoreBand+Math.floor(i/2)-1)+48+16*sin(q);
  const x=north?-165+i*112+42*cos(q):shoreX(s)-12+12*cos(q);
  const dx=x-viewX,ds=s-viewS,z=dx*V+ds*U;
  if(z<1||z>(north?165:79)||Math.abs(dx*U-ds*V)>z*W/(2*F)+2)continue;
  const rig=north?(passEagle??=passBird(false)):(shoreGull??=passBird(true));
  const t=now*(north?4.17:7.6)+i*5,beat=.13+.59*Math.max(0,cos(t*.16))*sin(t);
  rig.wings[0].rotation.z=-beat;rig.wings[1].rotation.z=beat;
  rig.body.position.set(x,(north?Math.max(116,altitude(x,s)+9):5)+2*cos(q*2)+.18*sin(t),-s);
  rig.body.rotation.set(.04*cos(t),Math.atan2(-sin(q),-cos(q)),.29*sin(q),'YXZ');
  rig.body.updateMatrixWorld();drawTree(rig.body)
 }
 if(!north||viewX> -119||viewS<822||viewS>954)return;
 // A shy, non-combat animal. Avoid the campsite and bound along the
 // clear bank rather than running a second navigation simulation.
 const t=now*.24,wx=-175+4.6*sin(t),ws=902+2*cos(t),d=Math.hypot(viewX-wx,viewS-ws);
 if(d<40&&typeof riverAnimals!=='undefined'&&(wx-viewX)*V+(ws-viewS)*U>0){
  passWolf??=riverAnimals.make('wolf');
  riverAnimals.pose(passWolf,now*4.8,.31);
  passWolf.root.position.set(wx,floorLevel(wx,ws),-ws);
  passWolf.root.rotation.y=Math.atan2(4.6*cos(t),2*sin(t));
  passWolf.root.updateMatrixWorld(true);drawTree(passWolf.root,true)
 }
 const ledge=screeSource,r=Math.hypot(viewX-ledge.x,viewS-ledge.s);
 if(r<41){
  const beat=Math.floor(now/18),f=now-18*beat;
  if(f<1.63){
   fallStone??=oval3(joint(null,'Fall'),'Fragment',rockFace,0,0,0,.18,.13,.225,6,4);
   const x=ledge.x+f*2.61,y=floorLevel(x,ledge.s);
   fallStone.position.set(x,y+Math.max(0,5.2-5*f*f)+Math.abs(sin((f-1)*10))*Math.max(0,1.63-f),-ledge.s);
   fallStone.rotation.z=-8*f;fallStone.updateMatrixWorld();drawTree(fallStone);
   if(f>1&&screeTick!==beat){
    screeTick=beat;localSound(ledge,'hp-gravel3',.31,39,.59);
    localSound(ledge,'hp-stone2',.23,31,.77)
   }
  }
 }
}
