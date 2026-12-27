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
 const bowl=28-1.55*(1-smooth((hypot(a,b*1.35)-7)/6));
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
  const b=g.clone();b.scale.setScalar(scale);return put(b,x,s,angle)
 }
 function local(p,u,v){return {x:p.x+cos(p.a)*u+sin(p.a)*v,s:p.s+sin(p.a)*u-cos(p.a)*v}}
 function lamp(p,height,fire=false){
  const tag={x:p.x,s:p.s,y:H(p.x,p.s)+height};
  const light=fire?atmosphereLights.registerCampfire(tag,{sector:6}):atmosphereLights.registerLantern(tag,{sector:6,base:.88});
  if(fire){
   npcWeather.registerShelter(p,'fire');
   if(height<1)prefab('Coal brazier',g=>{
    form(g,'Forged iron',wood,[[.54,.37,.37],[.39,.354,.354],[.2,.132,.132],[-.19,.26,.26]],9);
    form(g,'Brass rim',ochre,[[.54,.38,.38],[.48,.38,.38]],9)
   },p.x,p.s)
  }else prefab('Oil lamp',g=>{
   bar(g,[0,-.31,0],[0,height-.08,0],.048);
   for(const v of [-.176,.176])box(g,'Finial',wood,0,height+v,0,.264,.068,.264);
   for(const i of [-1,1])for(const k of [-1,1])bar(g,[i*.109,height-.18,k*.109],[i*.109,height+.18,k*.109],.019)
  },p.x,p.s,0,height/1.55);
  return light
 }
 function basin(g){
  const waterY=H(cx,cs)+.43;
  form(g,'Spring',water,[[waterY-H(cx,cs),.01,.01],[.43,10.4,7.7]],40);
  for(let j=0;j<3;j++){
   const w=10.3+j*.98,h=.62+j*.39;
   form(g,'Sandstone coping',j===1?adobe:ochre,[[h,w+.96,(w+.96)*.74],[h,w,w*.74],[-.3,w,w*.74]],40)
  }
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
 function tent(g,n){
  const m=fabric[n%4];
  if(n%3===2){
   form(g,'Round pavilion',m,[[4.85,.12,.12],[3.05,2.25,2.25],[2.53,3.46,3.46],[2.18,3.31,3.31],[-.29,3.63,3.63]],16,null,.56,2*PI-.56);
   for(let i=0;i<6;i++)bar(g,[3.2*sin(i+1),-.19,3.2*cos(i+1)],[3.24*sin(i+1),2.61,3.24*cos(i+1)])
  }else{
   tarp(g,m,6.6,5.9,n%3?2.17:1.38,n%3?1.43:2.9);
   for(const j of [-1,1]){
    // A pair of forked uprights holds the front ridge clear for visitors.
    if(j===-1){
     bar(g,[0,-.24,-2.9],[0,4.28-(n%3)*.65,-2.9],.098);
     grid(g,'Back cloth',m,8,4,(u,v)=>[(u-.5)*6.6,(1-v)*(1.38+.79*(n%3)+(2.9-1.47*(n%3))*(1-Math.abs(2*u-1)))-v*.22,-2.94])
    }
    bar(g,[j*1.43,-.19,2.91],[j*1.43,2.95,2.91],.082);
    bar(g,[j*1.43,2.87,2.91],[0,4.28-(n%3)*.65,2.91],.068);
    grid(g,'Sloping side',m,4,2,(u,v)=>[j*(3.29+.44*v),(.1+1-v)*(n%3?2.15:1.42)-.17-.25*sin(PI*u),5.9*u-2.95]);
    grid(g,'Pulled flap',fabric[(n+3)%4],4,4,(u,v)=>[j*(3.3-u*(2.91-1.34*sin(v*PI))),(.985-v)*(1.38+.72*(n%3)+u*(2.9-1.45*(n%3))),2.91+.17*sin(u*7)])
   }
  }
  for(const j of [-1,1]){
   for(const k of [-1,1])bar(g,[3*j,1.75,2*k],[4.48*j,-.28,2.61*k],.023,linen);
   oval3(g,'Bolster',j>0?clay:indigo,j*1.52,.31,-.75,.69,.26,.43,8,4)
  }
  rug(g,.32,.145,4.52,4.17);
  bar(g,[1.61,0,2.32],[1.61,1.55,2.32]);box(g,'Brass cage',wood,1.61,1.52,2.32,.23,.28,.22)
 }
 function house(g,n){
  const h=3.6+n*.32;
  box(g,'Battered adobe',n%2?adobe:ochre,0,(h-.65)*.5,0,7.55,h+.65,6.7,.91);
  for(const j of [-1,1]){
   box(g,'Parapet',adobe,0,h+.24,2.92*j,6.91,.53,.38);
   box(g,'Parapet',adobe,3.26*j,h+.24,0,.38,.53,5.67);
   box(g,'Reveal',clay,j*.88,1,3.28,.29,2.42,.31);
   for(let i=-2;i<=2;i++)bar(g,[i*1.29,h-.38,2.84*j],[i*1.29,h-.38,3.76*j],.121)
  }
  for(let k=-3;k<=3;k++)box(g,'Cedar door',wood,k*.202,1.06+.29*Math.sqrt(1-k*k/12),3.36,.195,2.25+.58*Math.sqrt(1-k*k/12),.14);
  for(let j=0;j<11;j++){
   const t=j*PI/10;box(g,'Arch',adobe,.89*cos(t),2.13+.84*sin(t),3.41,.35,.31,.29).rotation.z=t
  }
  const top=joint(g,'Pergola',-.55,h,0);
  tarp(top,fabric[(n+1)%4],4.75,4.46,2.39);
  for(const j of [-1,1])bar(g,[j*1.8,-.18,4.9],[j*1.8,2.91,4.9]);
  grid(g,'Porch',fabric[n],4,3,(u,v)=>[3.91*u-1.95,3.16-.33*v-.25*sin(u*PI),3.19+1.76*v])
 }
 function stall(g,n){
  tarp(g,fabric[n%4],5.38,4.71,3.17,.41);
  for(const i of [-1,1]){
   bar(g,[i*2.61,2.84,-2.33],[i*2.61,2.84,2.33],.085);
   bar(g,[i*2.58,1.91,2.32],[i*1.64,2.91,2.32]);
   box(g,'Dye border',fabric[(n+2)%4],i*1.62,1.12,.61,.49,.031,1.71)
  }
  box(g,'Brocade',fabric[(n+1)%4],0,.71,1.022,4.52,.78,.041);
  for(let k=0;k<7;k++)box(g,'Coin stitch',gold,(k-3)*.61,.72,1.052,.25,.27,.027).rotation.z=PI/4;
  bar(g,[-2.69,3.04,2.31],[2.69,3.04,2.31],.068);
  for(let k=0;k<11;k++)box(g,'Scallop',fabric[(n+(k%2))%4],.48*(k-5),2.94,2.31,.47,.39+.17*cos(k*3),.065);
  box(g,'Counter',wood,0,.54,.42,4.52,1.13,1.16);
  for(let i=0;i<5;i++)oval3(g,'Spice',i%2?clay:gold,i*.83-1.6,1.14,.5,.4,.23,.41,6,3)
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
 function person(p,target,fire){
  const a={...p,angle:0,phase:rand()*6.28,portrait:[0,3,5,7,9,11][people.length%6],name:'Caravan trader',role:'Trader',tint:[0x804536,0xb77a32,0x37476a][people.length%3]};
  a.route=target;a.stand=p;people.push(a);
  npcWeather.register(a,'travelers',{homePoint:p,shelterPoint:target,firePoint:fire})
 }
 function site(x,s,a,type,n){
  const p={x,s,a,type};lots.push(p);
  shadows.push({x,s,h:type==='house'?4.1:3,r:type==='stall'?3.08:4.23});
  const houseLot=type==='house',stallLot=type==='stall';
  prefab(type+n,g=>(houseLot?house:stallLot?stall:tent)(g,n),x,s,a);
  if(houseLot)solid(p,7.5,6.7,3.6+.32*n);
  if(stallLot)solid({...local(p,0,.42),a},4.52,1.16,1.12);
  if(stallLot)market.push(p);
  const door=local(p,0,houseLot?4.17:stallLot?1.68:1.21);
  p.shelterPoint=cover(door,houseLot||stallLot?'awning':'tent');
  lamp(local(p,houseLot?1.18:stallLot?2.43:1.61,houseLot?3.55:stallLot?2.14:2.32),houseLot?2.1:1.55);
  if(!stallLot){
   // Accumulation on the side facing the prevailing west wind.
   const drift=local(p,-3.2*cos(a),-2.94*sin(a));
   prefab('Drift',g=>oval3(g,'Drifting sand',sand,0,-.15,0,2.71,.67,1.53,9,4),drift.x,drift.s,PI/2+.29*sin(a))
  }
  if(n%2===0){const q=local(p,-2.89,3.3);prefab('Trade goods',goods,q.x,q.s,a)}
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
  const p=site(x,s,t+PI,'stall',i%4);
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
  if(i%2){const ember=local(p,2,4.86);lamp(ember,.55,true);person(local(p,0,5.72),p.shelterPoint,local(p,1.11,4.41))}
 }
 // Grand reception tent, raised dais and individually walkable treads.
 const chief=joint(null,'Council hall'),north=cs+46;
 box(chief,'Dais',ochre,0,.42,0,17,1.16,13,.95);
 shadows.push({x:cx,s:north,h:5.5,r:7.51});
 const canopy=joint(chief,'Royal pavilion',0,1,0);tarp(canopy,fabric[2],15,11,4.31,3.4);
 rug(canopy,1,.04,6.1,10.65);
 // Enclose three sides with hanging dyed cloth. Gold-edged bays frame the seat.
 grid(canopy,'Embroidered back',fabric[1],24,6,(u,v)=>[(u-.5)*15,(1-v)*(4.16+3.44*(1-Math.abs(2*u-1))),-5.38+.13*cos(38*u)]);
 for(let i=-4;i<=4;i++){
  const top=4.16+3.44*(1-Math.abs(i)/4);
  box(canopy,'Hanging silk',fabric[i%2?2:3],i*1.59,top*.5+.21,-5.13,1.32,top-.58,.068);
  box(canopy,'Oasis star',gold,i*1.59,2.61,-5.03,.52,.52,.07).rotation.z=PI/4
 }
 for(const side of [-1,1]){
  for(let i=-2;i<=2;i++){
   const z=2.48*i;bar(canopy,[side*7.22,0,z],[side*7.22,4.61,z],.16);
   for(const h of [.32,3.3,3.94])bar(canopy,[side*7.22,h,z],[side*7.22,h+.16,z],.19,gold)
  }
  grid(canopy,'Curtain',fabric[3],24,5,(u,v)=>[side*(7.16+.12*cos(12*PI*u)),4.17-v*(2.1+1.99*cos(u*4*PI)**2),u*10.9-5.42]);
  for(let i=-1;i<=1;i++)oval3(canopy,'Saffron cushion',i?gold:clay,side*4.17,.34,i*2.16,1.04,.31,.84,10,4);
  const gifts=joint(canopy,'Tribute',side*5.45,0,3.6);goods(gifts);
  bar(canopy,[0,7.53,5.51],[side*7.52,4.2,5.51],.11,gold);
  bar(canopy,[side*7.45,4.19,5.45],[side*4.43,2.4,5.45],.075,linen);
  for(let i=0;i<11;i++){
   const x=.57+i*.636,y=7.6-x*.455;
   grid(canopy,'Pennant',fabric[i%2?1:0],2,2,(u,v)=>[side*(x+(u-.5)*.67*(1-v)),y-v*(i%2?.72:1.16),5.58+v*.12])
  }
 }
 box(canopy,'Seat',wood,0,.37,-3.37,2.36,.68,1.43);
 box(canopy,'Chair back',wood,0,1.23,-3.94,2.36,2.42,.25,.88);
 box(canopy,'Seat pad',gold,0,.79,-3.31,2.25,.21,1.29);
 for(const i of [-1,1])bar(canopy,[i*1.1,0,-3.92],[i*1.1,2.66,-3.92],.107,gold);
 for(let i=0;i<5;i++){
  box(chief,'Stairs',adobe,0,.2*i,6.77+.68*(4-i),6,.4,.74);
  box(chief,'Runner',clay,0,.2*i+.21,6.77+.68*(4-i),3.7,.025,.71)
 }
 for(const j of [-1,1]){
  flag(chief,j*7.52,7.54,5.46,j>0?1:0);
  form(chief,'Bronze fire basket',wood,[[1.46,.76,.76,7,j*4],[.81,.26,.26,7,j*4],[0,.48,.48,7,j*4]],9);
  lamp({x:cx+4*j,s:north-7},1.66,true)
 }
 put(bakeScenery(chief),cx,north,0,H(cx,north),16);
 cover({x:cx,s:north-2},'tent');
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
    const n=Math.floor(rand()*4),o=site(x,s,a+(sign>0?PI:0),rand()<.29?'house':'tent',n);
    if(j%4===1&&sign===1){
     const fire=local(o,2.17,5.78);lamp(fire,.68,true);person(local(o,0,6.25),o.shelterPoint,local(o,1.2,5.6))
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
 const Hbase=H(cx,north),basinBase=H(cx,cs);
 return {center:{x:cx,s:cs},radii:{x:rx,s:rs},shadows,lots,market,shelters,towers,horses,people,paths,
  deck(x,s){
   const edge=hypot(x-cx,1.35*(s-cs));
   if(edge>=10.3&&edge<13.22)return basinBase+.62+.39*Math.floor((edge-10.3)/.98);
   const d=Math.abs(x-cx),z=north-s;
   if(d<8.5&&Math.abs(z)<=6.5)return Hbase+1;
   if(d<3&&z>6.5&&z<9.87)return Hbase+.2*(5-Math.floor((z-6.5)/.68))
  }}
}
root.buildDesertVillage=buildDesertVillage;root.desertGrade=grade
})(globalThis);
