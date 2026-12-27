/* Riverfolk Hollow · Sector 2
 * The survey is in metres relative to the landing. North is +s, Three uses
 * -Z. Grade, walkable surfaces, meshes and atlas symbols share this survey. */
const riverfolk=(()=>{
 const {sin,cos,hypot,abs,min,max,PI,atan2,exp}=Math;
 const X=1220,S=512,WATER=8.32,DECK=9,TAU=PI*2;
 const pin={id:'riverfolk',x:X-3.8,s:S-12,en:'Riverfolk Hollow',ka:'მდინარელთა სოფელი'};
 landmarks.push(pin);
 const ease=x=>(x=max(0,min(1,x)),x*x*(3-2*x));
 const mix=(a,b,t)=>a+(b-a)*t;
 let seed=77223;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 // x, north, sill, yaw. Houses step up two irregular benches on the north bank.
 const homes=[
  [9,4,9.16,-.88],[-9.6,18.3,9.3,.22],[10.4,18.5,9.28,-.32],
  [-10,31,13.12,.26],[8,30,13.12,-.23],[1,45.5,16.43,.13],
  [15.3,42,16.43,-.56],[-19,41.3,16.43,.57],[-20,-8.2,9.35,1.02]
 ];
 const shop=[-10.6,4.8,9.08,.93];
 function local(h,u,v){return [h[0]+cos(h[3])*u+sin(h[3])*v,h[1]+sin(h[3])*u-cos(h[3])*v]}
 const routes=[];
 function path(width,pts,kind='plank'){
  for(let i=1;i<pts.length;i++){
   const [x,s,y=DECK]=pts[i-1],[a,b,z=DECK]=pts[i],len=hypot(a-x,b-s);
   routes.push({x,s,y,a,b,z,len,w:width/2,ux:(a-x)/len,us:(b-s)/len,kind})
  }
 }
 const walk=[[-15,-18],[-8,-16],[-4,-14],[-3.25,-7],[-4.25,-1],[-3.4,4],[-1.4,8.5],[0,11.5],[0,16]];
 path(2.65,walk);
 path(2.05,[[-3.4,4],[1,3],[...local(homes[0],0,4.65),9.16]]);
 path(2.35,[[-3.4,4],[...local(shop,0,4.2),9.08]]);
 path(2.15,[[-4,-14],[-9,-11],[-14,-10.7,9.21],[...local(homes[8],0,4.4),9.35]]);
 path(2.85,[[0,16],[0,23.48,13]],'steps');
 path(2.85,[[0,23.48,13],[0,25,13]]);
 path(2.62,[[0,25,13],[-2.5,31,13],[-3.3,34,13]]);
 path(2.25,[[-3.3,34,13],[-2.32,38.56,16.43]],'steps');
 path(2.25,[[-2.32,38.56,16.43],[-2,40,16.43]]);
 for(const i of [1,2,3,4,5,6,7]){
  const h=homes[i],start=i<3?[0,12]:i<5?[0,25,13]:[-2,40,16.43];
  path(i<5?2.16:1.89,[start,[...local(h,0,4.35),h[2]]])
 }
 for(const h of [...homes,shop]){
  path(2.86,[-3.93,3.93].map(u=>[...local(h,u,4.02),h[2]]),'porch')
 }
 // A gentle road from the Elderspire shrine, ending on the west approach.
 function trail(x){return -18+(sin((x+15)*.044)*9+sin((x+15)*.021)*18)*ease((-x-15)/36)}
 function center(s){
  const south=2.1+4*sin(s*.047)+1.7*sin(s*.17)+ease((-s-18)/60)*(34*sin(s*.029)+17*sin(s*.061));
  return mix(south,-28-19*sin(s*.027)+9*cos(s*.064),ease((s-6)/12))
 }
 // The reach splits around the boathouse. Distances are signed, so bank
 // planting, wet footsteps and the shader agree on the same waterline.
 function bank(x,s){
  const c=center(s),w=6.2+2.7*ease((abs(s)-24)/50)+1.4*cos(.087*s);
  let edge=abs(x-c)-w;
  if(s>2&&s<26){
   // Cross-channel: a north-south height lattice alone would miss a tight bend.
   edge=min(edge,hypot(max(-44-x,x-1,0),s-10.2+.108*x)-4.4)
  }
  if(s>-45&&s<20){
   const ox=-9.5+.085*s+.015*min(0,s+10)**2;
   edge=min(edge,hypot(x-ox,max(-39-s,s-9,0))-3.65)
  }
  return edge+max(0,abs(s)-449)*1.65
 }
 function grade(wx,ws,base){
  const x=wx-X,s=ws-S;
  const blend=ease(min((wx-943)/64,(1582-wx)/85,(1040-ws)/57,(ws+48)/87));
  if(!blend)return base;
  const r=hypot(x,s*.8),slope=ease((r-36)/93);
  const hill=.62+.2*sin(x*.041+s*.036)+.13*cos(s*.073-x*.023)+.05*sin(x*.19+s*.11);
  const rise=4*ease((s-16)/10)+3.43*ease((s-34)/7);
  let y=8.98+rise+.17*sin(x*.34+s*.17)+.14*cos(s*.27)+ease((abs(x)-17)/18)*3.7;
  y=mix(y,base+3+hill*43*(.35+.65*ease((s+110)/208)),slope);
  if(x< -12&&x> -281){
   const road=ease((18-abs(s-trail(x)))/16)*ease((-x-12)/16);
   y=mix(y,9.36+sin(x*.028)*.38+ease((-x-25)/155)*6,road)
  }
  if(abs(x)<35&&s>-19&&s<54){
   for(const h of homes){
    const dx=x-h[0],ds=s-h[1],u=cos(h[3])*dx+sin(h[3])*ds,v=sin(h[3])*dx-cos(h[3])*ds;
    const box=ease(min((8-abs(u))/3,(8-abs(v))/3));
    y=mix(y,h[2]-.19+ease((-v-.25)/5)*2.6,box)
   }
   // Recess the stone risers and their approaches into the bank.
   for(const t of routes){
    const a=x-t.x,b=s-t.s,l=a*t.ux+b*t.us;
    if(l< -3||l>t.len+3||abs(a*t.us-b*t.ux)>t.w+2.95)continue;
    const target=mix(t.y,t.z,max(0,min(1,l/t.len)))-(t.kind==='steps'?.46:.235);
    y=min(y,target+max(0,abs(a*t.us-b*t.ux)-t.w-1.35,-l-1.4,l-t.len-1.4)*.55)
   }
  }
  if(abs(x)<120){
   const d=bank(x,s),waterBed=7.58+.15*sin(x*.64+s*.42);
   y=mix(waterBed,max(8.75,y),ease((d+3.5)/(6.6+12*slope)))
  }
  return mix(base,y,blend)
 }
 // Deck query includes a short overlap over every joint to cover skewed
 // changes of direction. A foot on the edge never samples the riverbed.
 function deck(wx,ws){
  const x=wx-X,s=ws-S;
  if(x< -26||x>23||s< -19||s>46)return null;
  let level=null;
  for(const t of routes){
   const a=x-t.x,b=s-t.s,l=a*t.ux+b*t.us;
   if(l<-.14||l>t.len+.14||abs(a*t.us-b*t.ux)>t.w+.05)continue;
   const y=mix(t.y,t.z,min(1,max(0,l/t.len)));
   if(t.kind==='steps'&&l>=0&&l<=t.len)return y;
   level=max(level||0,y)
  }
  return level
 }
 function wet(x,s){return x>X-110&&x<X+110&&abs(s-S)<470&&deck(x,s)==null&&terrainLevel(x,s)<WATER-.025}
 const residents=[],groves=[],water=[],details=[],lighting=[];
 const cells=new Map();
 const cell=(x,s)=>Math.floor(x/48)+Math.floor(s/48)*100;
 function indexForest(){
  for(const p of groves){
   const id=cell(p.x,p.s);
   if(!cells.has(id))cells.set(id,[]);
   cells.get(id).push(p)
  }
 }
 function block(x,s,w,d,h,yaw=0){
  const c=cos(yaw),v=sin(yaw);
  barriers.push({x:x+X,s:s+S,w:w*abs(c)+d*abs(v),d:d*abs(c)+w*abs(v),h,obb:true,c,v,halfW:w/2,halfD:d/2,wildland:true,riverhouse:true})
 }
 function light(x,s,y,kind='lamp'){
  const p={x:X+x,s:S+s,y}; lighting.push({...p,kind});
  if(typeof atmosphereLights==='undefined')return;
  const m=atmosphereLights;
  if(kind==='window')m.registerWindow(p,{sector:2});
  else if(kind==='smoke')m.registerCampfire(p,{sector:2,always:true,smokeOnly:true});
  else m.registerLantern(p,{sector:2,base:1.28,always:true})
 }
 // Bake by material inside each culling cell, never across the whole village.
 function install(g,x,s,y,rot,r,close=0){
  const baked=OasisCraft.finish(g);
  baked.position.set(X+x,y,-S-s);baked.rotation.y=rot;baked.updateMatrixWorld(true);
  if(close)details.push({g:baked,x:X+x,s:S+s,r,close});
  else structures.push({g:baked,x:X+x,s:S+s,r});
  return baked
 }
 const dye=(c,source='oasisWood')=>OasisCraft.dye(c,source);
 const planks=[0x956c4c,0x825b3d,0x76523c,0x8e674d,0x634734].map(c=>dye(c));
 const beam=dye(0x573b29),wetWood=dye(0x463529),twine=paint(0xb29360);
 const rocks=[0xd9ccae,0xb3ad96,0xd0c6ad,0x9c9986].map(c=>ink('colchis',635,641,1244,1240,0,c));
 const moss=ink('colchis',638,13,1238,617,0,0xa9bf88);
 const leaf=[0x496636,0x789442,0x889749,0x364f29,0x62833c].map(c=>paint(c));
 const candle={...paint(0xffbe5e),candle:.95};
 function lamp(g,x,y,z){
  rod(g,'Copper hood',bronze,[x,y+.13,z],[x,y+.25,z],.18,.065,8);
  rod(g,'Oil glass',candle,[x,y-.14,z],[x,y+.14,z],.106,.122,8);
  rod(g,'Lamp foot',blackIron,[x,y-.165,z],[x,y-.13,z],.135,.135,8);
  for(const i of [-.079,.079])rod(g,'Lamp ribs',blackIron,[x+i,y-.14,z+.08],[x+i,y+.13,z+.08],.013,.013,4)
 }
 function jointDeck(x,s,y,w){
  const g=joint(null,'Spliced planks');
  for(let j=-4;j<=4;j++){
   const breadth=w*Math.sqrt(1-(j/5)**2);
   block3(g,'Landing',planks[(4+j)%5],0,-.047,-j*w/9,breadth,.155,w/9-.008)
  }
  for(let k=0;k<4;k++)rod(g,'Pier',wetWood,[.93*sin(k*1.57),-2.2,.93*cos(k*1.57)],[.93*sin(k*1.57),-.12,.93*cos(k*1.57)],.143,.14,8);
  install(g,x,s,y,0,3)
 }
 function boards(t,id){
  const g=joint(null,'Chestnut causeway'),L=t.len,w=t.w,h=t.z-t.y,steps=t.kind==='steps',porch=t.kind==='porch';
  if(porch&&id!==routes.length-1)return; // Houses already have stone flagging.
  const count=Math.ceil(L/(steps?.36:.285)),length=L/count;
  if(steps){
   const fill=block3(g,'Masonry undercroft',rocks[1],0,h*.5-1.48,-L*.5,w*2+.33,2.1,hypot(L,h)+.24);
   fill.rotation.x=atan2(h,L)
  }
  for(let j=0;j<count;j++){
   const dist=(j+.5)*length,lift=h*dist/L;
   const m=steps?rocks[(j+id)%4]:planks[Math.floor(rand()*5)];
   const piece=block3(g,'Tread',m,0,lift-(steps?.245:.076)+.014*rand(),-dist,w*2+rand()*.127,steps?.49:.136,length+(steps?.041:-.009)+(j===0||j===count-1?.28:0));
   if(!steps){piece.rotation.x=atan2(h,L);piece.rotation.y=(rand()-.5)*.012}
  }
  for(const side of [-1,1]){
   const dx=side*(w-.11);
   rod(g,'Sill',steps?rocks[1]:wetWood,[dx,-.24,.09],[dx,h-.24,-L-.09],.15,.165,7);
   if(porch)continue;
   const n=Math.ceil(L/2.1);
   for(let i=0;i<=n;i++){
    const z=-L*i/n,dy=h*i/n;
    if(steps){
     block3(g,'Stone cheek',rocks[(i+id)%4],side*(w+.17),dy-.36,z,.43,1.35,L/n*1.02);
     block3(g,'Coping',moss,side*(w+.17),dy+.35,z,.54,.13,L/n*1.08);continue
    }
    if(i===0||i===n){
     rod(g,'Anchor',wetWood,[dx,-2.25,z],[dx,dy-.09,z],.131,.123,8);continue
    }
    const head=.31+.39*rand();
    rod(g,'Pile',wetWood,[dx,-2.1,z],[dx,dy+head,z],.123,.093,9);
    for(let k=0;k<3;k++)rod(g,'Hemp lashing',twine,[dx,dy+.18+.026*k,z],[dx,dy+.206+.026*k,z],.102,.102,8);
    if(side===1&&i===1&&[4,6,9,13].includes(id)){
     rod(g,'Lamp crook',beam,[dx,dy+.1,z],[dx,dy+1.3,z],.06,.05,8);
     lamp(g,dx,dy+1.5,z);
     light(t.x-t.us*dx-t.ux*z,t.s+t.ux*dx-t.us*z,t.y+dy+1.5)
    }
   }
  }
  install(g,t.x,t.s,t.y,atan2(-t.ux,t.us),L+2)
 }
 function houses(){
  homes.forEach((h,i)=>{
   const [x,s,y,a]=h,{root,lights}=RiverHouse.make(i);
   root.position.set(X+x,y,-S-s);root.rotation.y=a;root.updateMatrixWorld(true);
   structures.push({g:root,x:X+x,s:S+s,r:9});
   block(x,s,7.96,5.78,4.1,a);
   for(const q of lights)light(...local(h,q.x,q.z),y+q.y,q.kind);
   const g=joint(null,'River stone terrace');
   for(let j=0;j<5;j++)for(let k=0;k<11;k++){
    const u=(k-5)*.746+(j%2)*.19;
    const rock=block3(g,'Dry stone',rocks[(k+2*j)%4],u,-.229-j*.41,5.29+.07*rand(),.755,.423,.47+rand()*.17,.88+.1*rand());
    rock.rotation.z=(rand()-.5)*.065
   }
   // The foremost ledge is stone, with moss threaded through the coping.
   for(let k=0;k<10;k++){
    block3(g,'Flagstone',rocks[k%4],(k-4.5)*.79,-.039,4.09,.783,.135,2.85);
    if(k%3)oval3(g,'Velvet moss',moss,(k-4.5)*.79,-.077,5.51,.41,.082,.158,7,3)
   }
   const jar=dye(0xb65c39,'oasisClay');
   OasisCraft.amphora(g,jar,-2.25,0,3.65,.84,bronze);
   // Layered earth banks meet the two rear corners of each cottage.
   for(const side of [-1,1]){
    grid(g,'Turf return',moss,7,13,(u,v)=>{
     const p=v*10-5.5,dy=2.22*(1-ease((p+2.8)/6.3))-u*u*3.1;
     return [side*(3.83+u*3.44+.19*sin(v*12)),dy-.09+.11*sin(u*13+v*32)-1.6*ease((p-2)/2.5)-2.5*ease((-p-3.1)/2.4),p]
    },side<0);
    for(let k=0;k<6;k++){
     const r=.38+rand()*.4;
     oval3(g,'Heel stones',rocks[k%4],side*(4+.45*rand()),.12+.25*k,2.45-k*.87,r,r*.75,r*1.34,7,4)
    }
   }
   if(!i){
    const a=joint(g,'Empty wine jar',3.26,.3,3.82);a.rotation.set(1.44,-.14,.57);
    OasisCraft.amphora(a,jar,0,0,0,1.37,beam);
    // Angled willow seine leaning against the wall.
    const net=joint(g,'Seine',-3.43,.02,3.88);net.rotation.x=-.255;
    for(const side of [-1,1]){
     rod(net,'Rail',beam,[side*.55,0,0],[side*.15,2,0],.04);
     for(let k=0;k<12;k++){
      const start=k/12,end=min(1,start+.39);
      rod(net,'Net',twine,[-side*(.55-.4*start),2*start,0],[side*(.55-.4*end),2*end,0],.008,.008,3)
     }
    }
   }
   install(g,x,s,y,a,8)
  })
 }
 function workshop(){
  const [x,s,y,a]=shop,g=joint(null,'Open carver’s shed');
  for(let u=-3;u<=3;u+=.3)block3(g,'Deck',planks[~~(rand()*5)],u,-.12,1.45,.299,.25,6.08);
  for(const z of [-1,1.42,4.32])for(const u of [-2.97,2.97]){
   rod(g,'Timber',beam,[u,-2.45,z],[u,3.1-z*.11,z],.169,.142,9);
   rod(g,'Tie',beam,[u,1.8,z],[.64*u,2.65,z],.092)
  }
  for(let i=0;i<6;i++)block3(g,'Split wall',planks[i%4],0,.22+.41*i,-1,6.1,.409,.145);
  for(const u of [-3,-1.6,0,1.6,3])rod(g,'Rafters',beam,[u,3.2,-1.7],[u,2.54,4.9],.139,.131);
  for(let i=0;i<21;i++){
   const roof=block3(g,'Hand split shingle',planks[i%4],(i-10)*.335,3.01,1.6,.348,.155,6.68+rand()*.18);
   roof.rotation.x=.1
  }
  for(let i=0;i<52;i++)oval3(g,'Moss hummock',moss,rand()*6-3,3.35-i*.012,i*.12-1.43,.81,.175,.68,7,3);
  for(const u of [-.79,.79])for(const z of [2.39,2.89])block3(g,'Bench feet',beam,u,.4,z,.114,.8,.13);
  block3(g,'Carving bench',planks[0],0,.745,2.63,2.34,.119,.731);
  rod(g,'Fresh billet',dye(0xc39862),[-.71,.9,2.56],[.73,.9,2.56],.11,.087,10);
  for(let i=0;i<48;i++)block3(g,'Wood curls',paint(0xd7ad73),rand()*2-1,.02,3.1+rand()*.47,.094,.013,.04).rotation.y=rand()*PI;
  for(let k=0;k<7;k++)rod(g,'Timber stack',planks[k%4],[-2.6+.27*(k%3),.13+.25*~~(k/3),.48],[-2.6+.27*(k%3),.13+.25*~~(k/3),2.95],.13,.115);
  for(const u of [-2.68,2.68]){
   rod(g,'Chain',blackIron,[u,2.83,3.84],[u,1.9,3.84],.019);
   lamp(g,u,1.83,3.84);light(...local(shop,u,3.84),y+1.83)
  }
  install(g,x,s,y,a,8);
  block(...local(shop,0,.32),5.96,2.74,3.4,a);
  block(...local(shop,0,2.66),2.25,.62,.8,a);
  routes.push({x:local(shop,-3,1.4)[0],s:local(shop,-3,1.4)[1],ux:cos(a),us:sin(a),w:3.07,len:6,y,z:y,kind:'shed'})
 }
 function vineArbor(){
  const g=joint(null,'Grape arbor');
  for(const x of [-1.33,1.33])for(const z of [-2,0,2]){
   rod(g,'Post',beam,[x,-.67,z],[x,2.83,z],.092,.08);
   rod(g,'Knee',beam,[x,1.94,z],[x*.48,2.62,z],.062)
  }
  for(const x of [-1.33,1.33])rod(g,'Rafter',beam,[x,2.61,-2.45],[x,2.61,2.47],.1);
  for(let k=0;k<11;k++){
   const z=(k-5)*.425;
   rod(g,'Lath',beam,[-1.68,2.72,z],[1.64,2.72,z],.046,.035);
   for(let j=0;j<18;j++){
    const x=rand()*3.48-1.74,h=2.78+rand()*.27;
    oval3(g,'Vine',leaf[j%4],x,h,z,.27,.143,.31,6,3);
    if(j===1||j===5)for(let m=0;m<7;m++)oval3(g,'Grape',paint(0x4b334d),x+.063*sin(m*2.4),2.63-.042*m,z+.066*cos(m*2.4),.067,.081,.063,5,3)
   }
  }
  const t=routes.find(r=>r.x===0&&r.s===12&&r.a>0);
  install(g,t.x+t.ux*3.87,t.s+t.us*3.87,t.y+.14,atan2(-t.ux,t.us),6)
 }
 function workGear(){
  const g=joint(null,'Weir and creels');
  for(let j=0;j<16;j++){
   const a=j*TAU/16;
   rod(g,'Willow',twine,[.4*cos(a),-.28,.4*sin(a)],[.22*cos(a),.39,.22*sin(a)],.013,.011,4)
  }
  for(let j=0;j<9;j++){
   const r=.4-j*.022,h=-.28+j*.084;
   form(g,'Binding',beam,[[h+.023,r,r],[h,r,r]],14)
  }
  install(g,-2.2,5.73,9,0,2,48);
  const loom=joint(null,'Hand loom');
  for(const x of [-.54,.54])rod(loom,'Loom post',beam,[x,0,0],[x,1.66,0],.051);
  for(const y of [.25,1.52])rod(loom,'Beam',planks[0],[-.58,y,0],[.58,y,0],.053);
  for(let i=0;i<22;i++)rod(loom,'Warp',twine,[-.47+.044*i,.33,0],[-.47+.044*i,1.52,0],.009,.009,3);
  block3(loom,'Shawl',dye(0xbb5341,'oasisCloth'),0,.584,.012,.98,.696,.04);
  install(loom,...local(homes[3],1.94,3.65),homes[3][2],homes[3][3],3)
 }
 function reach(){
  const mat=ink('current',0,0,127,127);
  // Lay a single sheet under every wet grid cell, including the narrows.
  // The submerged guard row on each bank hides the edge even at a bend.
  for(let s=-464;s<464;s+=32){
   const g=joint(null,'Reed water');
   const lo=min(...Array.from({length:9},(_,i)=>center(s+4*i)),abs(s)<60?-46:Infinity)-22;
   const hi=max(...Array.from({length:9},(_,i)=>center(s+4*i)),abs(s)<60?13:-Infinity)+22;
   grid(g,'River',mat,Math.ceil((hi-lo)/3),16,(u,v)=>{
    const x=mix(lo,hi,u),n=s+32*v;
    return [X+x,WATER,-S-n,.5+.48*max(-1,min(1,(x-center(n))/8)),v]
   },true);
   g.updateMatrixWorld();water.push({g,x:X+(hi+lo)*.5,s:S+s+16,r:(hi-lo)*.5+20})
  }
 }
 function forest(){
  // Only small groups of stems are solid. A band either side of the trail
  // is always clear for a mounted approach, even on the inside of bends.
  for(let i=0;i<2270;i++){
   const x=i<720?rand()*280-140:rand()*586-254,s=i<720?rand()*219-92:rand()*1014-529;
   if(x>302||s>485||abs(s-trail(x))<4.75&&x< -12||bank(x,s)<2.9||abs(x)<25&&s>-22&&s<52)continue;
   const h=6+rand()*11;
   if(groves.some(p=>(p.x-X-x)**2+(p.s-S-s)**2<13))continue;
   groves.push({x:X+x,s:S+s,y:terrainLevel(X+x,S+s)-.12,h,v:i%3,rot:rand()*TAU,j:i%8?1:0});
   boundary(X+x,S+s,h*.062,h*.062,h*.8);barriers.at(-1).wildland=true
  }
  for(const [x,s,h] of [[-16,4,13],[14,11,8],[-17,22,14],[19,25,12],[-16,34,11],[6,38,8],[20,6,10],[-22,-2,18],[13,-9,14],[-12,26,8]]){
   groves.push({x:X+x,s:S+s,y:terrainLevel(X+x,S+s)-.09,h,v:1,rot:rand()*TAU,j:1})
  }
 }
 function chestnut(){
  const g=joint(null,'Flowering chestnut'),bark={...bark3,tint:0x91765b};
  sweepTree(g,'Bole',bark,[[0,-2,0],[0,.4,0],[-.18,1.4,.08],[.18,2.84,0],[.69,4,.28],[.29,6.2,.25],[-.5,8.85,.4]], [1.19,.93,.73,.61,.48,.33,.14],14);
  for(let i=0;i<10;i++){
   const a=i*2.4,dx=sin(a),dz=cos(a);
   sweepTree(g,'Roots',bark,[[0,1.05,0],[dx,.32,dz],[dx*1.5,-.11,dz*1.5],[dx*2,-.56,dz*2]],[.44,.31,.25,.06],8,i);
   const y=i?4.3+i*.39:3.95,ux=i?dx:1,uz=i?dz:0;
   sweepTree(g,'Limb',bark,[[.15,y-.56,.05],[1.84*ux,y,uz*1.56],[3.5*ux,y+.2,uz*3.5],[5.8*ux,y+1.21,uz*4.75]],[.37,.32,.201,.063],9,i);
   for(let j=0;j<5;j++){
    const b=2.31+j*.77,p=[ux*b,y+.12+j*.26,uz*b],q=[p[0]+sin(b*6)*.82,p[1]+.38+rand(),p[2]+cos(b*6)];
    rod(g,'Twigs',bark,p,q,.078,.024,6);
    for(let l=0;l<3;l++){
     const x=q[0]+rand()-.5,h=q[1]+rand()-.2,z=q[2]+rand()-.5;
     if(i)oval3(g,'Canopy',moss,x,h,z,1.34,.876,1.23,7,4);
     for(let k=0;k<9;k++){
      const a=2.4*k,dx=sin(a),dz=cos(a);
      grid(g,'Chestnut leaf',leaf[(j+k)%5],2,3,(u,v)=>[x+.69*dx*v+(u-.5)*dz*.26*sin(PI*v),h-.27*v*v+.08*sin(PI*u),z+.69*dz*v-(u-.5)*dx*.26*sin(PI*v)])
     }
     if(!i||j%3===0)for(let m=0;m<4;m++)oval3(g,'Blossom',paint(0xe8d8a5),x,h+.056*m,z,.088-.015*m,.08,.085-.016*m,5,3)
    }
   }
  }
  install(g,-7.95,-5.1,9,0,14);block(-7.95,-5.1,1.48,1.52,6)
 }
 function waterfront(){
  // Break up the edge between deep stone revetments and the reflective
  // surface. Leaf pairs arch down from the central stems of the ferns.
  const g=joint(null,'Chestnut roots and flag irises');
  const clumps=[[-7.86,-5,2.1],[-7.13,-2.1,1.1],[-7.31,-8,1.42],[-6.2,-12.71,1.32],
    [-13,1.5,1.2],[1.8,7.82,.88],[3.7,7.14,1.09],[6,-1.93,.9],[7.31,-2.9,1.31],
    [8.81,-3.23,1.85],[5,5.85,1.23],[1.94,-7.31,1.14],[-6.2,8,1.47],
    [2.95,-10.78,.83],[2.8,14.23,1.61],[-3.2,14.73,1.22],[-5.63,11.8,.88]];
  for(const [x,s,r] of clumps){
   for(let j=0;j<8;j++){
    const a=j*2.399,w=j===0?r:r*(.28+rand()*.38),u=x+(j?r*cos(a):0),v=-s+(j?r*sin(a):0);
    if(deck(X+u,S-v)!=null)continue;
    const y=terrainLevel(X+u,S-v),h=max(WATER-.14,y-.091);
    oval3(g,'Greenstone',rocks[j%4],u,h-.44,v,w,.39+.61*w,.89*w,8,5);
    const top=h-.095+.57*w;
    oval3(g,'Soft moss',moss,u,top-.1*w,v,w*.8,w*.22,.7*w,7,4);
    const ox=u+rand()*.16,oz=v+rand()*.16;
    const col=j%2?paint(0xd6a62a):paint(0xb180b8);
    for(let k=0;k<11;k++){
     const b=k*2.38+a,dx=sin(b),dz=cos(b),len=.4+rand()*.55;
     grid(g,'Yellow flag',leaf[k%5],2,4,(p,t)=>{
      const ww=(p-.5)*(.024+.081*sin(PI*t))*(1-t**4),bend=t*t*.44;
      return [ox+dx*bend+dz*ww,top-.08+len*t*(1.31-.58*t)-abs(ww)*.59,oz+dz*bend-dx*ww]
     })
    }
    if(j%3===0)for(let t=0;t<3;t++){
     const tx=ox+.18*sin(2*t),tz=oz+.14*cos(t*2),th=top+.52+.09*t;
     rod(g,'Iris',leaf[1],[ox,top,oz],[tx,th,tz],.012,.008,4);
     for(let k=0;k<3;k++)oval3(g,'Petals',col,tx+.038*cos(k*2),th,tz+.038*sin(k*2),.046,.064,.035,5,3)
    }
    if(j%2===0)for(let k=0;k<6;k++){
     const dx=cos(k),dz=sin(k),len=.6+.23*rand();
     for(let b=0;b<7;b++)for(const side of [-1,1]){
      const t=b/7;
      grid(g,'Pinnae',leaf[b%4],1,2,(p,v)=>{
       const q=t+.152*v+.082*p*(1-v),a=(.183-.11*t)*side*v;
       return [ox+len*q*dx+a*dz,top+.048+q*(1.28-q)-.07*v,oz+len*q*dz-a*dx]
      })
     }
    }
   }
  }
  install(g,0,0,0,0,19,60)
 }
 function wetland(){
  // Group rain lilies, reed fans and bank stones into 12 m cells. The
  // shallows use the visible triangle height, never the analytic hill.
  for(let i=-2;i<2;i++)for(let j=-2;j<4;j++){
   const ox=i*12+6,os=j*12+6,g=joint(null,'Marsh garden');
   for(let n=0;n<56;n++){
    const u=rand()*12-6,v=rand()*12-6,x=ox+u,s=os+v;
    if(deck(X+x,S+s)!=null||!pointOpen(X+x,S+s,.19))continue;
    const y=terrainLevel(X+x,S+s),d=y-WATER;
    if(d<-.25){
     if(rand()<.19){
      for(let z=0;z<4;z++)oval3(g,'Lily pad',leaf[z%3],u+.25*cos(z*2.4),WATER+.014+.005*z,-v+.25*sin(z*2.4),.152,.012,.116,7,2);
      oval3(g,'Water lily',paint(0xf7d9aa),u+.25,WATER+.051,-v,.059,.035,.06,6,3)
     }
     continue
    }
    if(rand()<.31){
     const w=.26+.71*rand();
     oval3(g,'River boulder',rocks[n%4],u,y-.124,-v,w,.61*w,.91*w,7,4);
     oval3(g,'Green mantle',moss,u,y-.09+.31*w,-v,.93*w,.35*w,.87*w,7,3)
    }
    if(s>21&&n%3)continue;
    const h=.24+.51*rand(),blades=d<.42?11:8;
    for(let k=0;k<blades;k++){
     const a=2.4*k,dx=sin(a),dz=cos(a),ht=h*(.71+rand()*.58),reach=d<.42?.34:.62;
     grid(g,'Sedge',leaf[k%5],1,3,(a,b)=>{
      const w=(a-.5)*(d<.42?.085:.19)*(1-b*b);
      return [u+w*dz+dx*reach*b*b,y-.1+ht*(b-(d<.42?.12:.61)*b*b),-v-w*dx+dz*reach*b*b]
     })
    }
    if(n%5===0&&d>.09){
     for(let k=0;k<3;k++){
      const c=k%2?0xe4b53d:0xaa86ba;
      const a=u+sin(2*k)*.19,b=-v+cos(2*k)*.19;
      rod(g,'Stalk',leaf[0],[u,y,-v],[a,y+h,b],.009,.007,3);
      for(let z=0;z<4;z++)oval3(g,'Bloom',paint(c),a+.027*cos(z*1.57),y+h,b+.027*sin(z*1.57),.026,.026,.032,4,2)
     }
    }
   }
   if(g.children.length)install(g,ox,os,0,0,12,58)
  }
 }
 // Residents work against actual sockets. Porters walk the boards, pause
 // at landings and turn towards the speaker without resetting their route.
 function people(){
  function citizen(job,point,yaw,name,ka,role,roleKa,en,lineKa,route){
   residents.push({x:X+point[0],s:S+point[1],yaw,homeYaw:yaw,name,ka,role,roleKa,en,lineKa,
    model:'Riverfolk',job,talking:0,look:0,travel:0,wait:8+rand()*10,walk:0,dir:1,next:1,route,phase:rand()*6})
  }
  citizen('grapes',[-4.09,-8.35],1.17,'Tsira','ცირა','Grape picker','მევენახე',
   'Try one from the bottom. Those grew out over the water, where the sun hits twice.',
   'ქვემოდან აიღე ერთი მტევანი. წყალზე გადმოკიდებულ ვაზს მზე ორჯერ ადგება.')
  citizen('herbalist',local(homes[0],1.9,3.56),homes[0][3]+PI,'Mzia','მზია','Herbalist','მკურნალი',
   'I hang mint over the threshold. When it starts to rustle, I know the rain is coming.',
   'ზღურბლთან პიტნას ვკიდებ. როგორც კი აშრიალდება, ვიცი, რომ გაწვიმდება.')
  citizen('carver',local(shop,0,2.1),shop[3],'Beka','ბექა','Woodcarver','ხეზე მჭრელი',
   'Chestnut for the piles and alder for the bowls. Hear that hollow note? This one’s ready.',
   'ხიმინჯად წაბლი ვარგა, ჯამად კი მურყანი. გესმის, როგორ ჟღერს? ეს უკვე მზადაა.')
  citizen('fisher',[-2.65,5.68],1.61,'Buta','ბუტა','Trap maker','მეთევზე',
   'The little ones slip through the willow. Come autumn they’ll be big enough to feed us both.',
   'წვრილი თევზი ტირიფის წნელებს შორის ძვრება. შემოდგომაზე ორივეს გვეყოფა.')
  citizen('trader',[-.24,10.7],.57,'Iria','ირია','Bread seller','მეპურე',
   'A warm loaf for the last house up the steps. They leave a lamp burning for me.',
   'ეს ცხელი პური კიბის თავში ბოლო სახლში მიმაქვს. იქ ჩემთვის სანათს ანთებენ.',
   [[-.24,10.7],[0,12],[0,16],[0,25],[-2.5,31],[-3.3,34],[-2,40],local(homes[5],0,4.21)])
  citizen('weaver',local(homes[3],1.94,4.09),homes[3][3]+PI,'Natia','ნათია','Weaver','ფეიქარი',
   'My mother counted the bends of the river and wove them into this border. I still use her pattern.',
   'დედამ მდინარის მოსახვევები დაითვალა და ამ არშიაში ჩააქსოვა. მეც მის ნაქარგს მივყვები.')
  citizen('keeper',[3.1,25.4],-.61,'Dachi','დაჩი','Bridge keeper','ხიდის მცველი',
   'If the mist rolls in, keep the lamps to your right on the way down. They lead to the west road.',
   'ნისლში რომ დაეშვები, სანათები მარჯვნივ დაიტოვე. დასავლეთის გზაზე გახვალ.',
   [[3.1,25.4],[0,25],local(homes[3],0,4.5)])
 }
 function nearby(p){
  if(!p||abs(p.x-X)>35||abs(p.s-S)>55||p.eagle)return null;
  let best=null,range=3.35;
  for(const a of residents){
   const d=distance(p,a);
   if(d>=range||abs(floorLevel(a.x,a.s)-floorLevel(p.x,p.s))>=1.52)continue;
   // The carver's bench blocks feet but sits below conversation height.
   const walls=localWalls(p.x,p.s);
   if(freeLine(p,a,.035,a.job==='carver'?walls.filter(w=>w.h>1):walls)){range=d;best=a}
  }
  return best
 }
 function tick(dt,p){
  if(!p||abs(p.x-X)>140||abs(p.s-S)>145)return;
  for(const a of residents){
   a.talking=max(0,a.talking-dt);
   const d=distance(p,a),speaking=a.talking>0&&d<5.3;
   let aim=a.homeYaw,moving=0;
   if(speaking)aim=atan2(p.x-a.x,a.s-p.s);
   else if(a.route&&d>1.25&&(a.wait-=dt)<=0){
    const target=a.route[a.next],dx=X+target[0]-a.x,ds=S+target[1]-a.s,len=hypot(dx,ds);
    aim=atan2(dx,-ds);
    const turn=cos(aim-a.yaw);
    if(len<.025){
     if(!a.next||a.next===a.route.length-1){a.dir*=-1;a.wait=5+rand()*9}
     a.next+=a.dir
    }else if(turn>.45){
     const step=min(len,dt*1.04*turn);
     a.x+=dx*step/len;a.s+=ds*step/len;a.travel+=step;moving=1
    }
   }
   a.walk+=(moving-a.walk)*(1-exp(-dt*8));
   a.look+=(Number(speaking)-a.look)*(1-exp(-dt*5));
   a.yaw+=atan2(sin(aim-a.yaw),cos(aim-a.yaw))*(1-exp(-dt*5.2))
  }
 }
 function draw(){
  if(abs(viewX-X)>672||abs(viewS-S)>913)return;
  const fast=typeof gpu!=='undefined'&&gpu,fov=W/(2*F);
  function visible(p,range){
   const dx=p.x-viewX,ds=p.s-viewS,d=dx*V+ds*U,r=p.r??p.h;
   return d> -r&&abs(dx*U-ds*V)<d*fov+r*(1+fov)&&dx*dx+ds*ds<range*range
  }
  const reach=fast?284:133;
  for(let i=Math.floor((viewX-reach)/48);i<=Math.floor((viewX+reach)/48);i++)
   for(let j=Math.floor((viewS-reach)/48);j<=Math.floor((viewS+reach)/48);j++){
    const bin=cells.get(i+j*100);if(!bin)continue;
    for(const p of bin){
     if(!visible(p,reach))continue;
     const d2=(viewX-p.x)**2+(viewS-p.s)**2;
     const tree=libraryMesh(p.j,d2>(fast?51:26)**2?2:d2>19*19?1:0,p.v);
     tree.position.set(p.x,p.y,-p.s);tree.scale.setScalar(p.h);tree.rotation.set(0,p.rot,0);
     tree.updateMatrixWorld();drawTree(tree)
    }
   }
  for(const p of details)if(visible(p,fast?p.close:32))drawTree(p.g);
 }
 function actors(){
  // Keep water and lantern reflections animated even when the
  // software renderer is reusing the stationary scenery buffer.
  if(abs(viewX-X)>690||abs(viewS-S)>1080)return;
  for(const p of water){
   const dx=p.x-viewX,ds=p.s-viewS;
   if(dx*V+ds*U> -p.r&&dx*dx+ds*ds<610*610)drawTree(p.g)
  }
  if(abs(viewX-X)>90||abs(viewS-S)>122)return;
  const prev=actorTier;
  for(const a of residents){
   const dx=a.x-viewX,ds=a.s-viewS,d=dx*V+ds*U;
   if(d<-.96||abs(dx*U-ds*V)>max(0,d)*W/(2*F)+1.5||dx*dx+ds*ds>(gpu?69:42)**2)continue;
   const rig=a.rig??=RiverfolkRig.make(a.job,residents.indexOf(a));
   actorTier=characterTier(a,dx*dx+ds*ds);
   rig.root.position.set(a.x,floorLevel(a.x,a.s)+.029,-a.s);rig.root.rotation.y=a.yaw;
   RiverfolkRig.pose(rig,now+a.phase,a.walk,a.look,a.travel);
   rig.root.updateMatrixWorld(true);drawTree(rig.root,true)
  }
  actorTier=prev
 }
 function build(){
  OasisCraft.load();houses();routes.forEach(boards);
  for(const pt of walk.slice(1,-1))jointDeck(...pt,9,3);
  jointDeck(0,12,9.014,3.24);jointDeck(0,25,13,3.3);jointDeck(-2,40,16.43,3.1);
  workshop();vineArbor();workGear();chestnut();waterfront();wetland();forest();indexForest();reach();people()
 }
 return {build,grade,tick,draw,actors,nearby,deck,wet,pin,routes,groves,homes,shop,lighting,water,residents,center,bank,trail,X,S,WATER}
})();
