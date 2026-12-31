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
  if(s>5&&s<23)edge=min(edge,hypot(max(-49-x,x+18,0),s-14)-5);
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
  // The lower Hollow opens into flood meadows south of the wooded trail.
  if(typeof husbandry!=='undefined'&&ws<480&&ws>194){
   const soft=ease(min((wx-955)/36,(1518-wx)/45,(ws-194)/55,(480-ws)/31,(abs(x)-42)/26));
   y=mix(y,15.2+2.01*sin(.022*wx+.013*ws)+1.32*cos(.032*ws-.019*wx)+.024*abs(x),soft)
  }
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
  if(x< -13&&x> -60&&s> -26&&s<59){
   const shoulder= ease(min((x+60)/10,(-12-x-9*ease((s-32)/4))/3,(s+26)/6,(59-s)/8));
   y=mix(y,min(y,9.06-.25*ease((-s-13)/5)),shoulder)
  }
  return mix(base,y,blend)
 }
 // Deck query includes a short overlap over every joint to cover skewed
 // changes of direction. A foot on the edge never samples the riverbed.
 function deck(wx,ws){
  const x=wx-X,s=ws-S;
  const r=player?.guardian?.river;
  if(r){
   if(abs(x+10)<=7.4&&abs(s+24)<=8.04)return DECK;
   if(!r.rescued&&abs(x)<=3.96&&abs(s+36)<=8)return r.step==='roofGuard'?13.7:9.07
  }
  const added=platform(x,s);
  if(added!=null)return added;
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
 let flues=0;
 function light(x,s,y,kind='lamp'){
  const p={x:X+x,s:S+s,y}; lighting.push({...p,kind});
  if(typeof atmosphereLights==='undefined')return;
  const m=atmosphereLights;
  if(kind==='window')m.registerWindow(p,{sector:2});
  else if(kind==='smoke'){if(flues++%6===0)m.registerCampfire(p,{sector:2,always:true,smokeOnly:true})}
  else m.registerLantern(p,{sector:2,base:.68,always:true})
 }
 // Bake by material inside each culling cell, never across the whole village.
 // These are unique, already tiled meshes. Keep UVs and baked shading,
 // but put the final rigid placement into the shared world-space pages.
 function positionStatic(group,x,s,y,rot){
  const worldMatrix=new T.Matrix4().makeRotationY(rot).setPosition(X+x,y,-S-s);
  for(const child of group.children){
   child.geometry.applyMatrix4(worldMatrix);
   child.userData.staticArchitecture=child.userData.cullRigid=true
  }
  group.updateMatrixWorld(true)
 }
 function install(g,x,s,y,rot,r,close=0){
  const baked=OasisCraft.finish(g);
  positionStatic(baked,x,s,y,rot);
  if(close)details.push({g:baked,x:X+x,s:S+s,r,close});
  else structures.push({g:baked,x:X+x,s:S+s,r});
  return baked
 }
 const dye=(c,source='oasisWood')=>OasisCraft.dye(c,source);
 const planks=[0x685e51,0x564f44,0x635349,0x726451,0x473f35].map(c=>dye(c));
 const beam=dye(0x573b29),wetWood=dye(0x463529),twine=paint(0xb29360);
 const rocks=[0xd9ccae,0xb3ad96,0xd0c6ad,0x9c9986].map(c=>ink('colchis',635,641,1244,1240,0,c));
 const moss=ink('colchis',638,13,1238,617,0,0x87704d);
 const leaf=[0x496636,0x789442,0x889749,0x364f29,0x62833c].map(c=>paint(c));
 const candle={...paint(0xffbe5e),candle:.28};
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
   positionStatic(root,x,s,y,a);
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
   if(x>302||s>485||abs(s-trail(x))<4.75&&x< -12||bank(x,s)<2.9||x>-20&&x<6&&s>-47&&s<-16||abs(x)<25&&s>-22&&s<52)continue;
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
 // West bank. Rectangles are shared by feet, the atlas and the piles.
 const terraces=[
  [-48,-14,-39,49],[-39,-4,-16,9],[-39,11,-17,14],
  [-39,9,-36,11],[-28,9,-24,11],[-39,14,-36,16],[-28,14,-24,16],
  [-39,16,-17,32],[-39,32,-24,49],[-39,-14,-25,-4],
  [-35,-20,-29,-14,8.99],[-16,-2.88,-4.28,-.88,9,'rope']
 ];
 function platform(x,s){
  if(x< -48||x> -4.28||s< -20||s>49)return null;
  for(const [l,b,r,t,h,kind] of terraces)if(x>=l&&x<=r&&s>=b&&s<=t)
   return !h?9.45:kind?mix(9.45,h,(x-l)/(r-l)):mix(h,9.45,(s-b)/(t-b));
  return null
 }
 function buildWharves(){
  for(const [l,b,r,t,height,kind] of terraces){
   const x=(l+r)/2,s=(b+t)/2,w=r-l,d=t-b,g=joint(null,'Alder piles');
   const h=(height??9.45)-9.45,span=kind?w:d,n=Math.ceil(span/.47);
   for(let i=0;i<n;i++){
    const u=(i+.5)/n,z=(.5-u)*span;
    const plank=block3(g,'Split board',planks[(i*3+Math.floor(i/4))%5],kind?-z:0,h*(kind?u:1-u)-.098,kind?0:z,kind?span/n-.031:w,.196,kind?d:span/n-.031);
    if(!kind&&!h){
     const shift=sin(x*17+s*3+i*23);
     plank.position.y+=.014*shift;plank.position.x+=.085*shift;
     if(i%5===2){
      const u=shift*(w/2-.86);
      block3(g,'Scab plank',planks[(i+2)%5],u,.018,z,1.36,.053,.32).rotation.y=shift*.15;
      for(const j of [-1,1])block3(g,'Peg',wetWood,u+j*.52,.048,z-shift*.07*j,.048,.013,.05)
     }
    }
    if(kind)plank.rotation.z=atan2(h,w);else plank.rotation.x=atan2(-h,d)
   }
   for(let a=.28;a<w;a+=max(.7,(w-.56)/Math.ceil(w/4))){
    const girder=block3(g,'Crossbeam',wetWood,a-w/2,-.27+(kind?h*a/w:h/2),0,.22,.24,d);
    if(!kind)girder.rotation.x=atan2(-h,d);
    for(let j of [-1,1])block3(g,'Piling',beam,a-w/2,-1.61,j*(d/2-.25),.24,2.65,.24)
   }
   if(kind)for(const side of [-1,1]){
    let prev;
    for(let i=0;i<=16;i++){
     const u=i/16,dx=(u-.5)*w,y=h*u,z=.95*side,rope=[dx,y+1.23-.39*sin(PI*u),z];
     if(prev)rod(g,'Hawser',twine,prev,rope,.044,.044,5);
     rod(g,'Stay',twine,[dx,y,z],rope,.019,.019,4);
     if(!(i%8))block3(g,'Bollard',beam,dx,y+.5,z,.13,1.51,.13);
     prev=rope
    }
   }
   install(g,x,s,9.45,0,hypot(w,d)/2+2)
  }
 }
 // West bank. Each plot has a cheap, complete silhouette and a separately
 // culled layer of small props. The wheels and hulls alone move every frame.
 function makeDistrict(){
  const y=9.45,E=PI/2,buildings=[],moving=[],sides=[-1,1];
  const plaster=[0x89785f,0x6f6755,0x817159,0x695a48].map(c=>dye(c,'oasisPlaster'));
  const fabric=[0x61463a,0x9c8661,0x63664f,0x797160,0x4c555a,0x73523f,0x948973,0x40534d].map(c=>dye(c,'oasisCloth'));
  const deep=dye(0x372921),clay=dye(0xb76546,'oasisClay'),lit={...paint(0xffbf69),candle:.16};
  const fern={...ink('grove',421,859,821,1242,0,0xb3bc8a),cut:true};
  const box=(g,m,...args)=>block3(g,'Joinery',m,...args);
  const face=(g,m,x,h,z,w,d)=>grid(g,'Relief',m,1,1,(u,v)=>[x+w*(u-.5),h+d*(.5-v),z]);
  function bar(g,m,x1,y1,x2,y2,z,w){
   const len=hypot(x2-x1,y2-y1),a=w*(y2-y1)/len,b=w*(x1-x2)/len;
   grid(g,'Inlay',m,1,1,(u,v)=>[mix(x1,x2,u)+a*(v-.5),mix(y1,y2,u)+b*(v-.5),z])
  }
  function cord(g,p,q,r=.018,m=twine){
   const [x,h,z]=p,[a,b,c]=q;
   const o=box(g,m,(x+a)/2,(h+b)/2,(z+c)/2,r,hypot(a-x,b-h,c-z),r);
   o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(a-x,b-h,c-z).normalize())
  }
  function lantern(g,x,h,z){
   box(g,candle,x,h,z,.19,.29,.19);
   box(g,bronze,x,h+.19,z,.32,.12,.32,.38);
   box(g,blackIron,x,h-.16,z,.235,.052,.235)
  }
  function jars(g,x,h,z,k,m=clay){
   form(g,'Thrown jar',m,[[.65,.13],[.58,.11],[.36,.235],[.23,.24],[0,.14]].map(([a,b])=>[h+k*a,k*b,k*b,z,x]),7);
   form(g,'Jar mouth',deep,[[h+.64*k,0,0,z,x],[h+.649*k,.127*k,.127*k,z,x]],7)
  }
  function herbs(g,x,h,z,k,color){
   for(let i=0;i<3;i++){
    const a=i*PI/3;
    grid(g,'Leaves',fern,1,1,(u,v)=>[x+(u-.5)*k*cos(a),h+(.88-v)*k*.78,z+(u-.5)*k*sin(a)])
   }
   if(color)for(const a of sides)oval3(g,'Bloom',color,x+a*k*.16,h+k*(.41+.09*a),z+.04,k*.09,k*.071,k*.095,4,2)
  }
  function crate(g,x,h,z,k){
   box(g,planks[0],x,h+k*.5,z,k,k,k);
   for(const d of sides){
    box(g,beam,x,h+k*(.5+.43*d),z,k*1.05,.08,k*1.04);
    bar(g,beam,x-.46*k,h+k*.08,x+.46*k,h+.91*k,z+d*.51*k,.087)
   }
  }
  // Gold-on-painted-wood emblems remain legible across both text languages.
  const badges=[
   [[-.25,.15,.14,.15,.16],[-.08,.09,-.08,-.25,.056]],
   [[-.15,.14,-.15,-.2,.044],[-.15,-.19,.09,-.19,.046],[.09,-.19,.09,.14,.047],[.1,.08,.21,.08,.044],[.21,.1,.21,-.09,.041],[.22,-.09,.1,-.09,.041],[-.18,.15,.12,.15,.068]],
   [[-.18,-.22,.18,.22,.034],[-.06,-.08,-.19,.1,.092],[0,.01,.19,.045,.075],[.045,.04,.038,.23,.069]],
   [[-.18,0,.09,0,.14],[-.17,0,-.26,.12,.062],[-.17,0,-.26,-.12,.062],[.07,0,.19,0,.08]],
   [[-.23,0,0,.2,.064],[0,.2,.23,0,.064],[0,.1,0,-.2,.06],[-.19,-.2,.19,-.2,.06]],
   [[0,-.22,0,.23,.081],[-.2,.055,.2,.055,.072]],
   [[-.2,.17,-.14,-.14,.067],[-.14,-.14,.14,-.14,.078],[.14,-.14,.2,.17,.067],[0,-.14,0,.21,.062]],
   [[0,.24,0,-.24,.066],[-.17,-.07,.17,-.07,.055]],
   [[-.24,.06,-.15,-.1,.058],[-.15,-.1,.15,-.1,.092],[.15,-.1,.24,.06,.058],[0,.21,0,-.07,.047]],
   [[-.16,.17,.16,.17,.044],[-.16,-.17,.16,-.17,.044],[-.16,.17,-.16,-.17,.044],[.16,.17,.16,-.17,.044],[-.16,.17,.16,-.17,.044]]
  ];
  function sign(g,i){
   box(g,deep,0,2.58,2.49,.89,.73,.122);
   face(g,fabric[i%8===1||i===6?7:i%8],0,2.58,2.56,.81,.65);
   for(const [x,h,a,b,w] of badges[i])bar(g,gold,x,2.58+h,a,2.58+b,2.573,w);
   for(const u of sides)face(g,gold,u*.349,2.58,2.58,.042,.043)
  }
  function lattice(g,x,h,z,k){
   face(g,deep,x,h,z,1.04*k,1.22*k);
   if((buildings.length+Number(x>0)+Number(h>2))%4!==1){
    for(let j=-1;j<=1;j++)box(g,planks[(buildings.length+j+1)%5],x,h+.324*j*k,z+.044,1.083*k,.283*k,.065).rotation.z=.12*sin(j*3+buildings.length);
    bar(g,beam,x-.47*k,h-.54*k,x+.41*k,h+.48*k,z+.094,.09)
   }else face(g,lit,x,h,z+.015,.83*k,1.04*k);
   face(g,beam,x,h,z+.026,.067*k,1.08*k);
   face(g,beam,x,h+.14*k,z+.031,.86*k,.072*k);
   box(g,wetWood,x,h-.59*k,z,1.19*k,.11,.26)
  }
  function house(x,s,a,title){
   const i=buildings.length,p=[x,s,y,a];buildings.push(p);
   const g=joint(null,title),q=joint(null,'Close · '+title);
   const hall=i===4||i===6,tower=i===7,tall=hall||tower||[1,9].includes(i);
   const wall=tower?7.4:tall?4.83:2.61+.21*sin(i*4),rise=tower?2.71:1.29+.36*sin(i*2.1),ridge=wall+rise;
   const board=planks[(i+3)%5],wallMat=tower||i===5?rocks[2]:plaster[i%4];
   box(g,wetWood,0,-.13,0,6.22,.31,4.86);
   box(g,wallMat,0,wall/2,0,6,wall,4.55);
   for(const u of sides){
    for(const v of sides){
     box(g,beam,u*2.933,wall/2-1.13,v*2.203,.256,wall+2.27,.26);
     cord(q,[u*2.91,.48,v*2.328],[u*2.26,.08,v*2.328],.117,beam)
    }
    box(g,beam,0,wall-.069,u*2.3,6.13,.18,.17);
    box(g,beam,0,.17,u*2.3,6.13,.29,.15);
    // Boarded gable, eaves and sod with a ragged cut edge.
    grid(g,'Gable',board,2,1,(b,c)=>[(b-.5)*6.02,wall+(1-c)*(1-abs(b*2-1))*rise,u*2.27],u<0);
    const z=2.78,drop=rise*1.1;
    const roof=box(g,deep,u*1.65,ridge-drop/2,0,hypot(3.3,drop)+.062,.175,z*2);
    roof.rotation.z=-u*atan2(drop,3.3);
    grid(roof,'Soffit',beam,1,1,(b,c)=>[(b-.5)*(hypot(3.3,drop)+.06),-.086,(.5-c)*z*2]);
    const turf=(b,c)=>[u*b*3.31,ridge-b*drop+.222+.047*sin(b*11)*cos(c*15+i),(c-.5)*5.69];
    // A bowed reed roof with uneven ends. A section of salvaged
    // boat sail is tied across the holes in every third dwelling.
    for(let j=0;j<14;j++){
     const end=1+.061*sin(13*j+4*i+u);
     grid(g,'Reed bundles',j%4?moss:planks[(i+j)%4],5,2,(b,c)=>{
      const [x,h,z]=turf(b*end,(j+c)/14);
      return [x,h-.19*(1-b)*sin(PI*(j+c)/14)+.043*sin(PI*c),z]
     },u<0)
    }
    if((i+u)%3===0)grid(g,'Sail repair',fabric[i%8],6,6,(b,c)=>{
     const v=.12+.38*c,w=.29+.62*b;
     const [x,h,z]=turf(w,v);
     return [x,h+.099-.19*(1-w)*sin(PI*v),z]
    },u<0);
    grid(g,'Sod edge',moss,5,1,(b,c)=>{const p=turf(1,b);p[1]-=.16*c;return p},u>0);
    for(const v of sides)box(g,board,u*1.65,ridge-drop/2+.02,v*z,hypot(3.3,drop)+.08,.343,.167).rotation.z=roof.rotation.z;
    const side=joint(g,'Side wall',u*3.012,0,0);
    side.rotation.y=u*E;
    if(!tower&&i!==5){
     for(let j=0;j<9;j++){
      const X=u*(.953+.217*j),top=wall*(.85+.137*sin(i*8+j*6.73));
      if((i+j)%6)box(g,planks[(j+i)%5],X,top*.5,2.281,.202,top,.053);
      box(side,planks[(i+2*j)%5],0,.166+.25*j,.004,4.36,.218,.057).rotation.z=.019*cos(i+j)
     }
     bar(g,beam,u*.86,.19,u*2.84,.82+.14*cos(i),2.37,.147);
     bar(side,beam,-1.93,.24,1.86,2.21,.09,.15);
     if(i%2)bar(g,wetWood,u*2.74,.17,u*2.27,wall-.17,2.4,.12)
    }
    lattice(side,0,1.55,0,.83);
    if(tall)lattice(side,0,wall-1.24,0,.83);
    lattice(g,u*1.87,1.51,2.29,.94);
    for(const v of sides)face(q,board,u*1.87+v*.667,1.51,2.306,.29,1.09);
    box(q,beam,u*.701,1.11,2.303,.143,2.22,.185);
    face(q,beam,u*.892,wall+rise*.295,2.29,.127,rise*.59)
   }
   box(g,deep,0,1.1,2.304,1.52,2.2,.166);
   face(g,board,0,1.031,2.398,1.218,2.063);
   for(const h of [.38,1.68])face(q,blackIron,0,h,2.412,1.239,.081);
   for(let j=-2;j<=2;j++)face(q,wetWood,j*.209,1.025,2.409,.015,2.05);
   grid(q,'Door ring',bronze,9,1,(u,v)=>[.414+sin(u*TAU)*(.106-v*.027),.927+cos(u*TAU)*(.106-v*.027),2.43]);
   // Place a real light only where a lantern or smoking chimney is visible.
   if(i%4===0){lantern(g,-.931,1.944,2.55);
   box(g,beam,-.931,2.24,2.478,.073,.118,.585);
   light(...local(p,-.931,2.55),y+1.944)}
   if((i+2)%4===1)light(...local(p,1.87,2.315),y+1.5,'window');
   if(i===0||i===2||i===5)sign(q,i);
   if(tall){
    const upper=wall-1.26;
    box(g,beam,0,upper-.71,0,6.18,.195,4.79);
    for(const u of [-1,0,1])lattice(g,1.83*u,upper,2.291,.92);
    const b=tower?wall-2.33:2.99;
    box(g,board,0,b,2.76,5.46,.165,1.03);
    for(const h of [b+.264,b+.832])box(g,beam,0,h,3.214,5.46,.123,.121);
    for(let j=-5;j<=5;j++)box(q,j%5?board:beam,j*.534,b+.436,3.214,.111,.872,.111);
    for(const d of sides){
     cord(g,[d*2.56,b-.644,2.31],[d*2.56,b,3.19],.13,beam);
     box(g,beam,d*2.66,(b+wall)/2,3.2,.123,wall-b,.138);
     box(g,beam,d*2.66,wall-.053,2.78,.163,.148,1.241)
    }
    grid(g,'Balcony cover',board,1,1,(u,v)=>[(u-.5)*5.62,wall+.235-v*.343,2.28+1.15*v]);
    if(!hall&&!tower){
     // A sagging line with pinned wraps instead of free-standing cloth.
     const rope=u=>wall-.18-.27*sin(PI*u);
     grid(q,'Clothesline',twine,8,1,(u,v)=>[(u-.5)*5.37,rope(u)-v*.029,3.216]);
     for(let j=0;j<4;j++){
      const k=.17+j*.185;
      grid(q,'Laundry',fabric[(i+j*3)%8],4,2,(u,v)=>{
       const d=k+u*.128;
       return [(d-.5)*5.37,rope(d)-(.59+.08*j)*v,3.229+v*.16+.039*sin(u*10)]
      });
      if((j+i)%2)grid(q,'Mended cloth',fabric[(i+j*3+3)%8],2,1,(u,v)=>{
       const t=.46+u*.27,d=k+t*.128,w=.43+v*.23;
       return [(d-.5)*5.37,rope(d)-(.59+.08*j)*w,3.28+w*.16+.039*sin(t*10)]
      })
     }
    }else{
     for(const d of [1])grid(g,'Reused sacking',fabric[2],4,3,(u,v)=>[d*1.98+.57*(u-.5),b+.9-v*(1.38+.26*sin(u*PI)),3.31+.046*sin(u*10)])
    }
    if(tower){
     box(g,beam,0,3.06,0,6.21,.21,4.77);
     for(const d of sides)lattice(g,d*1.87,4.16,2.29,.71);
     rod(g,'Beacon mast',beam,[0,ridge,0],[0,ridge+2.16,0],.081,.044,5);
     grid(g,'Long pennant',fabric[0],6,2,(u,v)=>[2.43*u,ridge+2-.17*u-v*(.88-.7*u),.25*sin(u*8)])
    }
   }
   if(!tower&&i!==5&&i!==8){
    const u=(i%2?1:-1)*1.27,h=ridge+.67;
    box(g,rocks[1],u,h-1.11,-1.34,.762,2.22,.714,.812);
    box(g,deep,u,h,-1.34,.637,.186,.585);
    box(g,rocks[0],u,h+.181,-1.34,.781,.172,.772);
    if(i===0||i===1||i%3===0)light(...local(p,u,-1.34),y+h+.28,'smoke')
   }
   if(i===5){
    // A copper-capped shrine belfry at the bend of the walkway.
    for(const u of sides)box(g,rocks[1],u*.55,ridge+.48,0,.28,1.77,1.19);
    box(g,rocks[0],0,ridge+1.316,0,1.79,.22,1.58);
    box(g,bronze,0,ridge+1.876,0,1.837,.96,1.69,.05);
    form(g,'Bronze bell',bronze,[[ridge+1.29,.097,.097],[ridge+1.05,.219,.219],[ridge+.636,.319,.319],[ridge+.57,.39,.39]],9)
   }
   if(i===0){
    // Forge and stacked wood stay entirely within the footprint.
    box(q,rocks[1],1.85,.451,2.33,1.6,.89,.463,.916);
    box(q,blackIron,1.85,.554,2.552,1.101,.498,.088);
    for(let j=-3;j<=3;j++)oval3(q,'Coals',j%2?lit:candle,1.85+j*.14,.389,2.593,.103,.124+.08*cos(j*5),.092,5,2);
    light(...local(p,1.85,2.57),y+.493,'smoke')
   }
   if([0,3,9,12,15].includes(i)){
    for(let j=0;j<7;j++){
     const u=-2.265+.245*(j%4)+.119*(j>=4),h=j<4?.147:.353;
     rod(q,'Firewood',planks[j%4],[u,h,2.218],[u,h,2.545+.06*sin(j)],.123,.115,5)
    }
   }else{
    box(q,board,-1.87,.876,2.435,1.317,.23,.316,1.076);
    for(let j=-1;j<=1;j++)herbs(q,-1.87+j*.361,.992,2.478,.478,null)
   }
   if(i===4){
    box(q,beam,1.87,1.483,2.399,1.64,1.37,.116);
    for(let j=0;j<5;j++){
     const u=1.38+.456*(j%3)+.213*(j>=3),h=j<3?1.79:1.19;
     face(q,plaster[j%4],u,h,2.47,.333,.483);
     face(q,blackIron,u,h+.204,2.484,.047,.047);
     for(let k=0;k<4;k++)face(q,board,u,h+.119-k*.056,2.481,k===3?.12:.245,.017)
    }
   }
   install(g,x,s,y,a,6);install(q,x,s,y,a,5,31);
   block(x,s,6.08,4.7,ridge,a)
  }
  const names=['River forge','Reed tavern','Herbalist','Fishing guild','Communal hall','Old river shrine','Elders’ council','Watchtower'];
  names.forEach((name,i)=>house(-45,-11+8*i,E,name));
  for(const s of [19,28,37,46]){
   house(-29,s,E,s===19?'Ferry station':'Weaver’s lodge');
   house(s<37?-21:-37,s<37?s:s-9,-E,s===19?'Storehouse':'Fisher’s lodge')
  }
  // Reused net frames. Only a few have enough sailcloth for an intact roof.
  // Keep the counter and blocking extents fixed for the people and tasks.
  function market(x,s,a,i){
   const stall=['Ration bowls','Bread board','Drying herbs','Mending bench','Last catch','Clay repairs','Sleeping shelf','Net shelter'][i];
   const g=joint(null,stall),q=joint(null,'Goods · '+stall);
   const salvage=[fabric[5],fabric[2],fabric[1],fabric[3],fabric[7],fabric[0],fabric[6],fabric[4]];
   const height=[2.13,2.39,2.09,2.22,2.28,2.09,2.4,2.12][i];
   const broken=i===2||i===5,lean=i%2?.16:-.12;
   const roof=(u,v)=>height+.29*(1-v)+lean*(u-.5)-(.23+.045*(i%3))*sin(PI*u)*(.63+.37*v)+.043*cos(17*u+i)*v;
   for(const d of sides){
    const X=d*1.59;
    for(const k of sides){
     const Y=roof((d+1)/2,(k+1)/2),stub=broken&&k>0&&d<0;
     cord(g,[X-.066*d,-.09,k*.87],[X,stub?1.31:Y+.13,k*.93],.092+(.024*(d===1)),beam);
     if(!stub)for(let j=0;j<3;j++)box(q,twine,X,Y-.045+j*.045,k*.931,.15,.027,.156)
    }
    if(!broken||d===1)cord(g,[X,roof((d+1)/2,0),-.93],[X,roof((d+1)/2,1),.93],.084,wetWood);
    box(g,wetWood,d*1.39,.39,.69,.13,.82,.43);
    cord(g,[X,.07,-.89],[X*.46,1.29,-.94],.082,boardAt(i+d))
   }
   function boardAt(j){return planks[(i+j+5)%5]}
   cord(g,[-1.59,roof(0,0),-.93],[1.59,roof(1,0),-.93],.092,beam);
   // Curved hems with gaps, torn panels and stitched reinforcement.
   const sail=(u,v)=>[3.59*(u-.5),roof(u,v),v*2.14-1.07];
   const width=broken?.39:1;
   for(let j=0;j<11;j++){
    const short=(j===3||j===4||j===9)&&i%3!==1;
    const end=short?.86+.07*sin(i+j):1;
    const point=(u,v)=>sail((u+j)/11,v*end*width);
    grid(g,'Flax shelter',salvage[i],2,4,point);
    grid(g,'Torn selvage',salvage[i],3,1,(u,v)=>{
     const [x,h,z]=point(u,1);
     return [x,h-v*(.065+.1*(1+sin(j*45+i))+.057*cos(8*u+j)),z+.04*v]
    });
    if(!broken&&(j+i)%4===0)grid(q,'Frayed thread',twine,1,1,(u,v)=>{
     const [x,h,z]=point(.6,1);return [x+u*.014+.054*v,h-v*.36,z+.03]
    })
   }
   if(!broken){
    for(let j=0;j<2;j++){
     const left=.15+.46*j,back=.29+.21*((i+j)%3);
     grid(g,'Sewn patch',fabric[(i+j+1)%8],3,2,(u,v)=>{
      const [x,h,z]=sail(left+u*.19+v*.013,back+.23*v-.028*u);
      return [x,h+.022,z]
     })
    }
    if(i===1||i===6){
     cord(g,[1.56,roof(1,1),.9],[1.56,1.76,.9],.022);
     lantern(g,1.56,1.61,.9);light(...local([x,s,y,a],1.56,.9),y+1.61)
    }
   }
   // Different trades have inherited the shells of closed shops.
   if(i===0||i===3||i===7){
    for(let j=0;j<9;j++){
     const X=(j-4)*.37;
     if(j===3||j===7)continue;
     box(g,boardAt(j),X,.91,-.92,.348,1.78+.34*sin(i+3*j),.065).rotation.z=.043*sin(j)
    }
    cord(g,[-1.56,.4,-.84],[1.27,1.47,-.84],.133,boardAt(1))
   }else{
    for(let d of sides)for(let k=0;k<10;k++){
     const u=k/10,t=k*.31-1.55,r=min(.88,1.55-t);
     if((k+i)%6)cord(q,[d*t,1.72-.16*sin(u*PI),-.907],[d*(t+r),1.72-r*1.18,-.9],.014)
    }
   }
   for(let j=0;j<3;j++)box(g,boardAt(j),.05*sin(i+j*8),.842,.519+j*.204,3.21+.13*cos(j),.118,.196);
   box(g,beam,0,.294,.65,2.81,.115,.118);
   for(let j=0;j<6;j++)if((j+i)%4!==1)box(g,boardAt(j),j*.268-1.28,.411,.945,.245,.787-.06*cos(i+j),.053).rotation.z=.038*sin(j);
   if(i===6||i===7){
    box(g,fabric[i],-.25,.958,.751,1.77,.11,.47);
    oval3(g,'Sack pillow',twine,.76,1.04,.75,.28,.119,.19);
    grid(g,'Hanging blanket',fabric[i],8,2,(u,v)=>[1.72*u-1.09,.997-.68*v+.047*sin(u*11),1.014+.041*sin(18*u)]);
    face(q,fabric[0],-.74,.567,1.064,.27,.19)
   }else if(i===4){
    oval3(g,'One trout',silver,-.21,.985,.75,.32,.092,.105,7,3);
    grid(g,'Tail',steel,1,1,(a,b)=>[-.42-.17*a,.98+.03*a,.75+(b-.5)*a*.24]);
    oval3(q,'Eye',blackIron,-.042,1.037,.818,.025,.021,.028,4,2)
   }else if(i===1){
    oval3(g,'Heel of bread',twine,-.37,1.003,.736,.252,.119,.152,6,3);
    box(q,boardAt(0),-.36,.926,.731,.78,.05,.431)
   }else if(i===3){
    box(g,fabric[3],.52,.97,.75,.68,.14,.417);
    grid(g,'Mending',fabric[0],6,1,(u,v)=>[.69*u-.81,.907-.52*v,1.017+sin(10*u)*.039]);
    face(q,fabric[6],-.5,.62,1.057,.22,.19)
   }else if(i===2){
    for(let k=0;k<3;k++){const X=.4*k+.56;cord(q,[X,2.25,-.91],[X,1.93,-.91],.028);herbs(q,X,1.59,-.9,.49)}
    jars(g,.39,.9,.72,.58)
   }else if(i===5){
    jars(g,.77,.9,.77,.87);crate(q,-1.13,0,.14,.47)
   }else{
    for(let j=0;j<3;j++){
     const X=j*.47-.65;
     form(g,'Empty ration bowl',clay,[[1.07,.156,.156,.72,X],[.915,.071,.071,.72,X]],9);
     form(g,'Hollow',deep,[[1.064,.149,.149,.72,X],[.922,.006,.006,.72,X]],9)
    }
   }
   install(g,x,s,y,a,3);install(q,x,s,y,a,3,24);block(x,s,3.44,2,2.72,a)
  }
  for(let i=0;i<8;i++)market(-36+5*(i%4),i<4?-2:7,i<4?PI:0,i);
  function movingPart(g,x,s,h,wheel=false){
   const root=OasisCraft.finish(g);
   root.position.set(X+x,h,-S-s);
   moving.push({root,x:X+x,s:S+s,h,wheel})
  }
  function skiff(x,s,index){
   const g=joint(null,'River skiff');
   // Both strakes taper and lift at the ends. A separate dark interior
   // keeps the water plane below the thwarts at the lowest point of a bob.
   const hull=(u,v,k)=>{
    const b=2*u-1;
    return [b*(2.18-.35*v),.461+.319*b**4-v*.629,k*.658*(1-b**4)*(1-.6*v)]
   };
   for(const k of sides){
    grid(g,'Strake',planks[1],8,1,(u,v)=>hull(u,v,k),k<0);
    grid(g,'Gunwale',twine,8,1,(u,v)=>hull(u,v*.117,k).map((v,i)=>i===2?v*1.012:v),k<0);
    grid(g,'Inside',deep,8,1,(u,v)=>{
     const p=hull(u,v*.50,k);p[2]*=1-v;return p
    },k>0)
   }
   for(const u of [-1,0,1])box(g,planks[3],u,.389,0,.283,.101,1.139-.07*abs(u));
   cord(g,[-1.79,.61,.21],[1.492,.551,-.278],.057,twine);
   box(g,planks[0],1.38,.551,-.266,.704,.081,.176,.9).rotation.y=.146;
   if(index)crate(g,-.605,.221,0,.52);
   else jars(g,.562,.203,0,.896);
   movingPart(g,x,s,WATER)
  }
  function wheel(){
   const g=joint(null,'Undershot wheel');
   const radius=1.89;
   for(let i=0;i<12;i++){
    const a=TAU*i/12;
    const paddle=box(g,planks[i%2],0,radius*sin(a),radius*cos(a),1.05,.145,.433);
    paddle.rotation.x=-a;
    if(i%2===0)cord(g,[0,0,0],[0,radius*sin(a),radius*cos(a)],.139,beam);
    for(const k of sides)cord(g,[k*.41,radius*sin(a),radius*cos(a)],[k*.41,radius*sin(a+PI/6),radius*cos(a+PI/6)],.114,beam)
   }
   rod(g,'Axle',wetWood,[-.749,0,0],[1.029,0,0],.218,.218,8);
   movingPart(g,-48.12,13,WATER+1.76,true)
  }
  function pier(){
   const g=joint(null,'Ferry crane');
   box(g,rocks[0],0,.263,0,.814,.544,.814,.89);
   box(g,beam,0,1.98,0,.34,3.53,.34,.83);
   box(g,planks[1],0,3.57,-1.014,.235,.241,3.29);
   cord(g,[0,1.94,0],[0,3.49,-1.91],.17,beam);
   rod(g,'Pulley',bronze,[-.169,3.46,-2.507],[.169,3.46,-2.507],.168,.168,8);
   cord(g,[0,1.58,-2.57],[0,3.471,-2.57],.042);
   for(const d of sides)cord(g,[0,1.61,-2.57],[d*.37,1.16,-2.57],.037);
   crate(g,0,.454,-2.57,.72);
   lantern(g,0,2.11,.253);light(-32,13.25,y+2.11);
   install(g,-32,13.5,y,0,5);
   block(-32,13.5,.8,.8,3.75);
   const q=joint(null,'Dockside cargo');
   for(const d of sides)crate(q,d*.352,0,0,.69);
   crate(q,.27,.699,0,.581);
   jars(q,-.473,.71,.031,.753);
   box(q,beam,0,.979,-.34,1.64,.079,.085);
   for(const d of sides)box(q,beam,d*.77,.79,-.343,.109,1.58,.111);
   // Diamond mesh hung from two stakes at the edge, with leaded hem.
   for(const d of sides)for(let i=0;i<10;i++){
    const a=i*.15-.75,k=min(.59,.75-a);
    bar(q,twine,d*a,1.476,d*(a+k),1.476-k*1.84,-.412,.018);
    if(i<4)bar(q,twine,-d*.75,1.476-i*.276,-d*(.75-.59+.15*i),.39,-.415,.018)
   }
   install(q,-18.1,13.4,y,0,3);block(-18.1,13.4,1.6,1,1.6);
   skiff(-30.6,15.05,0);skiff(-21,15.05,1);wheel()
  }
  pier();
  function draw(t,night,storm,danger){
   const reach=gpu?68:34,fov=W/(2*F);
   for(const p of moving){
    const dx=p.x-viewX,ds=p.s-viewS,d=dx*V+ds*U;
    if(dx*dx+ds*ds>reach*reach||d< -3||abs(dx*U-ds*V)>max(0,d)*fov+3*(1+fov))continue;
    const root=p.root;
    if(p.wheel){
      if(player?.guardian?.river){
       const fixed=(player.hollow?.done|player.hollow?.taken)&8;
       root.rotation.x=fixed?(player.guardian.river.silent?t*.314:PI/6):0
      }else if(!((player?.hollow?.active||0)&8)||player?.hollow?.taken&8)root.rotation.x=t*.314
     }
    else{
     const wave=storm?.076:.037;
     root.position.y=p.h+wave*sin(t*1.73+p.x);
     root.rotation.x=wave*.81*cos(t*1.27+p.x);
     root.rotation.z=.023*sin(t*1.56+p.s+p.x)
    }
    root.updateMatrixWorld(true);drawTree(root)
   }
  }
  return {draw,buildings}
 }

 const crowd=[],population=[],seen=[],bands=[[6,18],[8,24],[12,35],[18,50],[24,65]];
 let district,workBeat=0,rain=0,night=false,danger=false,evening=false,clock=0;
 const roles={
  child:['Child','ბავშვი','I can cross every bridge without looking down!','ყველა ხიდზე ისე გადავალ, რომ დაბლა არც დავიხედავ!'],
  guard:['Watchman','გუშაგი','Keep the landing clear. The ferry needs room to turn.','ნავმისადგომთან გზა დატოვე. ბორანს მოსაბრუნებლად ადგილი სჭირდება.'],
  fisher:['Fisher','მეთევზე','Watch the reeds. When they bend upstream, pull the line.','ლერწამს შეხედე. დინების საწინააღმდეგოდ რომ გადაიხრება, ძუა ამოქაჩე.'],
  porter:['Porter','მზიდავი','Two trips left before the tide turns.','სანამ წყალი დაიწევს, ორი გზა კიდევ უნდა გავიარო.'],
  trader:['Merchant','ვაჭარი','A little meal for a handful of nails. My roof went last night.','ერთ მუჭა ლურსმანში ცოტა ფქვილს მოგცემ. წუხელ სახურავი ჩამომენგრა.'],
  smith:['Smith','მჭედელი','A good rivet can save a boat.','კარგ მოქლონს ნავის გადარჩენა შეუძლია.'],
  weaver:['Weaver','ფეიქარი','This was a sail. I can still get two coats out of it.','ეს იალქანი იყო. კიდევ ორ მოსასხამს შევკერავ.'],
  herbalist:['Herbalist','მკურნალი','Pick mint before the sun dries the dew.','პიტნა მანამდე დაკრიფე, სანამ მზე ცვარს შეაშრობს.'],
  traveler:['Traveler','მგზავრი','Is the road to the palace still open?','სასახლისკენ მიმავალი გზა ისევ ღიაა?'],
  elder:['Elder','უხუცესი','A salt boat used to come on Fridays. We still go down to look.','პარასკეობით მარილი მოჰქონდათ ნავით. ახლაც ჩავდივართ ხოლმე ნაპირზე.'],
  local:['Riverfolk','მდინარელი','My door faces the river. I wake with the first oar.','ჩემი კარი მდინარეს გაჰყურებს. ნიჩბის პირველ მოსმაზე მეღვიძება.']
 };
 function speak(a){
  if(rain>.42)return L('Under the awning, quick!','ჩქარა, გადახურულში!');
  if(player?.guardian?.river?.silent&&a.hollowId%3===0)return L('Everyone came home. We saved them a place.','ყველა შინ დაბრუნდა. ყველასთვის შევინახეთ ადგილი.');
  if(evening&&a.job==='traveler')return L('The last table is by the fire.','ბოლო მაგიდა კერასთანაა.');
  return L(a.en,a.lineKa)
 }
 function populate(){
  const names='Nana ნანა Koba კობა Tuta თუთა Luka ლუკა Rati რატი Nino ნინო Elene ელენე Sandro სანდრო Ia ია Giga გიგა Lali ლალი Gela გელა Maia მაია Niko ნიკო Tea თეა Vazha ვაჟა Sopo სოფო Bacho ბაჩო'.split(' ');
  function add(job,action,path,yaw=0,stall=false){
   const i=crowd.length+7,j=(i*7%18)*2,[x,s]=path[0],[role,roleKa,en,lineKa]=roles[job];
   crowd.push({hollowId:i,model:'Riverfolk',job,role,roleKa,name:names[j],ka:names[j+1],en,lineKa,
    x:X+x,s:S+s,base:action,path,next:1,dir:1,homeYaw:yaw,yaw,stall,wait:(i%7)*.47,walk:0,look:0,
    talking:0,travel:0,elapsed:0,hidden:false,retire:0,action,rigs:[],phase:i*2.399})
  }
  for(let i=0;i<8;i++){
   const x=i<4?-40.4:-25,s=19+i%4*6.6;
   add('child','play',[[x,s],[x+.57,s+3],[x-.39,s+4.1]])
  }
  for(const path of [[[-33,-17],[-33,-5]],[[-41,-8],[-41,8]],[[-39,4],[-18,4]],[[-40,45],[-40,27]],[[-24.7,18],[-24.7,30]],[[0,25],[-2.5,31],[-3.3,34]]])add('guard','idle',path);
  for(const x of [-35,-33.5,-28.6,-26.6,-23.5,-20])add('fisher','fish',[[x,13.72],[x,11.5]],PI);
  for(let i=0;i<4;i++){
   const s=11.41+i*.43;
   add('porter','carry',[[-38+i*5,s],[-20,s],[-38,s]])
  }
  for(let i=0;i<8;i++)add(i===2?'herbalist':i===3?'weaver':'trader',[3,5,7].includes(i)?'repair':i===6?'idle':'trade',[[-36+i%4*5,i<4?-1.83:6.83]],i<4?PI:0,true);
  for(const [s,job,pose] of [[-11,'smith','hammer'],[-3,'trader','trade'],[5,'herbalist','trade'],[13,'weaver','repair']])add(job,pose,[[-42.18,s]],PI/2);
  for(let i=0;i<8;i++){
   const x=-37+i*1.56;
   add('traveler','eat',[[x,-8-i%3*2],[x,-4.64],[-40.25,-4.64],[-40.25,-2+i*.39]])
  }
  for(const s of [19.7,23,28.8,36.2,43.5])add('elder','sit',[[-42.12,s]],PI/2);
  for(let i=0;i<10;i++){
   const x=-38+i*2.13,s=.05+i%3*1.38;
   add('local',i%3?'talk':'wave',[[x,s],[x,5.24],[x,.14]])
  }
  for(let i=0;i<10;i++){
   const x=i%2?-25.84:-41.18,s=17.15+Math.floor(i/2)*6.32;
   add('local',i%2?'sweep':'wave',[[x,s],[x,s+3.5]],i%2?PI/2:-PI/2)
  }
  for(const path of [[[-34,-13],[-34,-5]],[[-37,-6],[-37,-12]],[[-30,-4.8],[-30,-13]],[[-23,12],[-34,12]],
    [[-14,-1.85],[-5,-1.85]],[[-3.4,4],[-4.25,-1]],[[0,15],[0,11.5]],[[-2,40],[-2.32,38.56],[-3.3,34]],
    [[-2.5,31],[0,25]],[[-4,-14],[-3.25,-7]]])add('local','talk',path);
  population.push(...residents,...crowd)
 }
 function clockState(p){
  const hour=globalThis.timeManager?.timeOfDay??12;
  night=hour>=22||hour<5;evening=hour>=17&&hour<22;
  rain=globalThis.weatherManager?.rain||0;
  const river=p?.guardian?.river;
  danger=!!(river?.evacuated&&!river.silent)||river?.step==='battle'||!!(typeof combat!=='undefined'&&combat&&abs(p.x-X)<58&&abs(p.s-S)<62)
 }
 function moveCrowd(dt,p){
  clockState(p);clock+=dt;
  if(abs(p.x-X)>105||abs(p.s-S)>106)return;
  for(const a of crowd){
   const id=a.hollowId,dx=a.x-p.x,ds=a.s-p.s,d2=dx*dx+ds*ds;
   a.elapsed+=dt;
   if(a.elapsed<(d2<100?0:d2<625?.12:.48))continue;
   const step=min(a.elapsed,.55);a.elapsed=0;
   const guard=a.job==='guard',fish=a.job==='fisher',leave=!guard&&(danger||night&&id%6!==0||evening&&(fish||a.stall||id%5===1)||rain>.51&&!a.stall&&id%4!==0);
   const end=a.path.length-1,inn=evening&&a.job==='traveler';
   if(!leave){
    if(a.hidden&&d2<20)continue;
    a.hidden=false;a.retire=0
   }
   if(a.hidden)continue;
   a.talking=max(0,a.talking-step);
   const talking=a.talking>0&&d2<28;
   let moving=0,aim=a.homeYaw;
   a.action=danger&&!guard?'flee':talking?'talk':a.base;
   if(a.job==='traveler'&&!evening&&!talking&&!leave)a.action='idle';
   if(talking)aim=atan2(-dx,ds);
   else if(!a.stall&&end){
    if(leave||inn){
     if(a.dir<0){a.next=min(end,a.next+1);a.dir=1}
    }
    else if(fish){a.next=0;a.dir=1}
    const target=a.path[a.next],tx=X+target[0]-a.x,ts=S+target[1]-a.s,len=hypot(tx,ts);
    let vx=0,vs=0;
    if((a.wait-=step)<=0||leave||inn){
     if(len<.095){
      if((leave||inn)&&a.next<end)a.next++;
      else if(!leave&&!inn&&!fish){
       if(!a.next||a.next===end){a.dir=a.next?-1:1;a.wait=1.25+id%5}
       a.next+=a.dir
      }
     }else{
      const dist=min(len,step*(danger?2.25:a.job==='child'?1.46:.76+(id%6)*.074));
      vx=tx*dist/len;vs=ts*dist/len
     }
    }
    // Sidestep instead of resolving crowd collisions against the player.
    if(!fish){
     const other=d2<(p.mounted?6.25:1.7)?p:typeof saba!=='undefined'&&saba&&distance(a,saba)<1.16?saba:null;
     if(other){
      const f=min(.35,step*1.52)/max(.05,distance(a,other));
      vx=(a.x-other.x)*f;vs=(a.s-other.s)*f
     }
    }
    // Only resolve neighbours inside the busy lanes. Give priority to
    // the earlier traveller and stop a shoulder-width short of the next.
    if(!fish&&d2<361&&(vx||vs)){
     for(const b of crowd){
      if(b===a)break;
      if(b.hidden||abs(a.x-b.x)>1||abs(a.s-b.s)>1)continue;
      const ex=a.x+vx-b.x,es=a.s+vs-b.s,sep=hypot(ex,es);
      if(sep<.67){
       const f=min(step*.98,.67-sep)/max(sep,.01);
       vx+=ex*f;vs+=es*f
      }
     }
    }
    if(vx||vs){
     const x=a.x+vx,s=a.s+vs;
     if(deck(x,s)!=null&&pointOpen(x,s,.18)){
      a.x=x;a.s=s;a.travel+=hypot(vx,vs);moving=1;aim=atan2(vx,-vs)
     }else if(!leave){a.dir*=-1;a.next=a.dir>0?end:0}
    }
    if(!moving&&a.action==='talk'&&!talking)aim+=sin(clock*.58+id)*.74
   }
   if(!leave&&evening&&a.job==='traveler'&&!moving)a.action='eat';
   if(!leave&&p.guardian?.river?.silent&&a.job==='guard'&&!moving)a.action='wave';
   if(leave&&!talking){
    a.retire+=step;
    if(a.retire>(danger?2:5)+id%5&&d2>16&&
       (!end||d2>576||hypot(a.x-X-a.path[end][0],a.s-S-a.path[end][1])<.3))a.hidden=true
   }
   a.walk+=(moving-a.walk)*(1-exp(-step*7));a.look+=(Number(talking)-a.look)*(1-exp(-step*6));
   a.yaw+=atan2(sin(aim-a.yaw),cos(aim-a.yaw))*(1-exp(-step*6))
  }
  if((workBeat-=dt)<=0&&typeof effect==='function'&&opts.sound&&!danger&&!night&&mode==='play'&&!globalThis.guardianChapter?.speaking){
   workBeat=2.8+1.8*abs(sin(clock));
   const a=crowd.filter(a=>!a.hidden&&distance(a,p)<12&&['fish','carry','hammer','repair','sweep'].includes(a.action));
   if(a.length){
    const src=a[Math.floor(clock)%a.length],vol=(opts.crowdSound??3)*.052;
    if(vol)localSound(src,src.action==='fish'?'fish-splash':src.action==='carry'?'paddle0':'hp-wood0',vol,14,.88+.13*sin(clock))
   }
  }
 }
 function budget(){
  const level=opts.detail===6?4:opts.detail===3?3:sceneDetail();
  return bands[opts.crowd?opts.crowd-1:level]||bands[1]
 }
 function drawCrowd(count=0,film=false,focusX=0,focusS=0){
  const [full,cap]=budget(),old=actorTier,fov=W/(2*F);
  const software=!gpu,near2=software?64:144,mid2=software?196:506;
  seen.length=0;
  for(const a of crowd){
   if(a.hidden||a.hollowId===8&&(player?.hollow?.active&4)&&!(player.hollow.taken&4))continue;
   const dx=a.x-viewX,ds=a.s-viewS,d=dx*V+ds*U,d2=dx*dx+ds*ds;
   if(d<-.55||abs(dx*U-ds*V)>max(0,d)*fov+1||d2>(gpu?76:39)**2||film&&(d2<25||(focusX-a.x)**2+(focusS-a.s)**2<12||d<(focusX-viewX)*V+(focusS-viewS)*U+1))continue;
   a.depth2=d2;seen.push(a)
  }
  seen.sort((a,b)=>a.depth2-b.depth2);
  for(let j=0;j<min(seen.length,cap-count);j++){
   const a=seen[j],tier=j+count<full&&a.depth2<near2?0:a.depth2<mid2&&j<full*2?1:2;
   const rig=a.rigs[tier]??=RiverfolkRig.citizen(a.hollowId,a.job,tier);
   const stamp=Math.floor(now*(tier===2?6:tier?13:60)+a.phase);
   actorTier=tier;
   if(stamp!==rig.stamp){
    rig.stamp=stamp;
    rig.root.position.set(a.x,floorLevel(a.x,a.s)+.019,-a.s);rig.root.rotation.y=a.yaw;
    RiverfolkRig.animate(rig,now+a.phase,a.walk,a.look,a.travel,a.action,rain);
    rig.root.updateMatrixWorld(true)
   }
   drawTree(rig.root,true)
  }
  actorTier=old
 }

 // Eight independent jobs. Only the two bit masks and selected pin persist.
 const jobs=[
  ["Fisherman's Debt","მეთევზის ვალი",[-34,12],[-30.6,13.75],"Tie up the loose skiff","მიაბი ნავი ნაპირს"],
  ["A Basket of Trouble","დაკარგული კალათა",[-36,-.32],[-19.4,12.63],"Recover the dockside basket","იპოვე კალათა ნავმისადგომთან"],
  ["The Missing Child","დაკარგული ბავშვი",[-42,21],[-37.4,15.3],"Find the child behind the pier","იპოვე ბავშვი ნავმისადგომის უკან"],
  ["The Broken Wheel","გატეხილი ბორბალი",[-42,-11],[-42,13],"Replace the mill’s broken pin","გამოცვალე წისქვილის სოლი"],
  ["Something Beneath the Dock","რაღაც ნავმისადგომის ქვეშ",[-32,12.4],[-17.35,11.5],"Free the tangled net","გაათავისუფლე ჩახლართული ბადე"],
  ["A Mother’s Remedy","დედის წამალი",[-42,29],[-26,-.57],"Collect the mint poultice","აიღე პიტნის საფენი"],
  ["The Last Lantern","უკანასკნელი ფარანი",[-42,45],[-15.7,-1.65],"Light the bridge lantern","აანთე ხიდის ფარანი"],
  ["The Old Ferryman","მოხუცი მებორნე",[-26.25,19],[-42,37],"Deliver the ferryman’s token","მიიტანე მებორნის ნიშანი"]
 ].map(([en,ka,start,goal,verb,verbKa],i)=>({en,ka,start:{x:X+start[0],s:S+start[1]},goal:{x:X+goal[0],s:S+goal[1]},verb,verbKa,bit:1<<i}));
 const requests=[
  ['My skiff broke loose by the crane. Pull her line tight.','ნავი ამწესთან ამეშვა. თოკი მოუჭირე.'],
  ['I left our winter stores beside the crates.','ზამთრის მარაგი ყუთებთან დამრჩა.'],
  ['My boy went to watch the boats. Have you seen him?','ჩემი ბიჭი ნავების სანახავად წავიდა. ხომ არ გინახავს?'],
  ['A pin snapped. Fit this spare at the fishing guild.','სოლი გატყდა. ეს სათადარიგო მეთევზეთა სახლთან ჩაარჭე.'],
  ['The net is pulling something under. Cut it free.','ბადე რაღაცას წყალში ითრევს. გაჭერი და გაათავისუფლე.'],
  ['The herb seller put aside a poultice for my mother.','მკურნალმა დედაჩემისთვის საფენი გადაინახა.'],
  ['The last lamp on the rope bridge has gone dark.','თოკის ხიდზე ბოლო ფარანი ჩაქრა.'],
  ['Take my token to the elders. I’m ready to come home.','ჩემი ნიშანი უხუცესებს მიუტანე. დროა შინ დავბრუნდე.']
 ];
 const errandProps=[];
 function jobProps(){
  for(const j of jobs){
   const o=joint(null,'River notice');
   block3(o,'Peg',beam,0,.53,0,.065,1.06,.065);
   block3(o,'Notice',paint(0xe9c58a),0,.93,0,.31,.32,.031);
   for(const side of [-1,1])block3(o,'Copper seal',paint(0xaf4027),0,.86,side*.02,.094,.088,.01);
   for(let k=0;k<4;k++)block3(o,'Handwriting',beam,0,1.058-.032*k,0,.23-.026*(k%3),.01,.036);
   const b=OasisCraft.finish(o);
   b.position.set(j.start.x,9.45,-j.start.s);b.rotation.y=j.start.x<X-41?PI/2:0;
   b.updateMatrixWorld(true);errandProps.push(b)
  }
  const o=joint(null,'Bridge light');lamp(o,0,0,0);
  const l=OasisCraft.finish(o);l.position.set(X-16,10.85,-S+2.83);l.updateMatrixWorld(true);errandProps.push(l);
  for(const [id,make] of [
   [0,g=>rod(g,'Tow line',twine,[0,.07,0],[0,-.31,-1.36],.034,.034,5)],
   [1,g=>{for(let j=0;j<8;j++)rod(g,'Wicker',j%2?twine:beam,[0,j*.05,0],[0,j*.05+.051,0],.18+j*.016,.2+j*.016,9);
    for(let j=0;j<8;j++)oval3(g,'Apples',paint(j%2?0xb44022:0x9ba643),.18*sin(j),.418,-.18*cos(j),.083,.075,.083,6,3)}],
   [4,g=>{for(let j=0;j<6;j++)for(const k of [-1,1])rod(g,'Net',twine,[-.93+.11*j*k,.058,.32],[-.93+.11*(j-2)*k,-.81,.9],.019,.019,4)}],
   [5,g=>{block3(g,'Linen',paint(0xc4cba4),0,.098,0,.37,.18,.31);block3(g,'Mint cord',leaf[2],0,.099,0,.07,.194,.32)}],
   [7,g=>rod(g,'Token',bronze,[0,0,0],[0,.054,0],.122,.122,10)]
  ]){
   const g=joint(null,'Errand cargo');make(g);
   const m=OasisCraft.finish(g),p=jobs[id].goal;
   m.position.set(p.x,9.46,-p.s);m.updateMatrixWorld(true);jobs[id].object=m
  }
 }
 function renderJobs(){
  const q=player?.hollow;
  for(let i=0;i<jobs.length;i++){
   const j=jobs[i];
   if(j.object&&((q?.active&j.bit)&&!(q?.taken&j.bit)&&i!==0||(i===0||i===7)&&((q?.taken|q?.done)&j.bit)))drawTree(j.object);
   if(!(q?.done&j.bit)&&hypot(viewX-j.start.x,viewS-j.start.s)<33)drawTree(errandProps[i])
  }
  if((q?.taken|q?.done)&64)drawTree(errandProps[8]);
  if(q?.active&4&&!(q.taken&4)){
   const child=errandProps[9]??=RiverfolkRig.citizen(8,'child',0);
   child.root.position.set(jobs[2].goal.x,9.46,-jobs[2].goal.s);
   RiverfolkRig.animate(child,now,0,0,0,'wave',rain);child.root.updateMatrixWorld(true);drawTree(child.root,true)
  }
 }
 function jobPoint(q,j){return q?.active&j.bit&&!(q.taken&j.bit)?j.goal:j.start}
 function labelFor(q,j){
  return !(q?.active&j.bit)?L(j.en,j.ka):q.taken&j.bit?L('Return','დაბრუნდი')+' · '+L(j.en,j.ka):L(j.verb,j.verbKa)
 }
 function jobNear(p){
  if(!p||p.spirit||typeof rideTransition!=='undefined'&&rideTransition||abs(p.x-X)>52||abs(p.s-S)>50||combat||p.eagle||p.traverse||p.dive||p.freshWater||p.tavern||p.flight||typeof voyage!=='undefined'&&voyage)return;
  let nearest,range=1.87;
  for(const j of jobs){
   if(p.hollow?.done&j.bit)continue;
   const point=jobPoint(p.hollow,j),d=distance(p,point);
   if(d<range&&abs(floorLevel(p.x,p.s)-floorLevel(point.x,point.s))<1.3&&freeLine(p,point,.04)){nearest=j;range=d}
  }
  return nearest
 }
 function use(p){
  const j=jobNear(p);if(!j)return false;
  const q=p.hollow??={done:0,active:0,taken:0},b=j.bit;
  if(q.taken&b){
   if((satchel?.freeSlots??1)<1){announce(L('Inventory full','ჩანთა სავსეა'));return true}
   q.done|=b;q.active&=~b;q.taken&=~b;potions++;q.pin=q.active&-q.active;
   announce('✓ '+L(j.en,j.ka)+L(' · Remedy +1',' · წამალი +1')+(q.done===255?L(' · Two seats at the shared meal',' · ორი ადგილი საერთო სუფრასთან'):''),4)
  }else{
   if(q.active&b)q.taken|=b;else q.active|=b;
   const id=jobs.indexOf(j),response=[[245],[247],[249,250,251],[253],[255],[257,258],[260],[262]][id];
   const answer=q.taken&b&&typeof riverLines!=='undefined'&&riverLines[245]&&response.map(n=>L(riverLines[n][1],riverLines[n][2])).join(' ');
   q.pin=b;announce(answer||(q.taken&b?labelFor(q,j):L(...requests[id])),answer?7:4)
  }
  checkpoint();return true
 }
 function journal(){
  const q=player?.hollow;
  return q?jobs.filter(j=>(q.active|q.done)&j.bit).map(j=>q.done&j.bit?'✓ '+L(j.en,j.ka):'◇ '+labelFor(q,j)).join('\n'):''
 }
 function hud(p){
  if(!p||abs(p.x-X)>65||abs(p.s-S)>67||combat||p.eagle)return;
  const q=p.hollow,j=jobNear(p),current=q&&jobs.find(v=>v.bit===q.pin);
  if(current){
   const goal=jobPoint(q,current),pos=project(goal,1.72);
   if(pos.d>.1){
    ctx.save();ctx.fillStyle='#bfffee';ctx.strokeStyle='#122b2a';ctx.font='bold '+max(16,H*.036)+'px Georgia';ctx.textAlign='center';
    ctx.strokeText('◇',pos.x,pos.y);ctx.fillText('◇',pos.x,pos.y);ctx.restore()
   }
   if(!j&&distance(goal,p)>2&&!nearby(p))$('hint').textContent=labelFor(q,current)+' · '+Math.ceil(distance(goal,p))+' m'
  }
  if(j){
   $('hint').textContent=(touch?'':'E · ')+labelFor(q,j);
   if(touch)$('boatAction').textContent=L('Help','დახმარება')
  }
 }

 // The original seven actors retain their conversation and quest sockets.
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
  if(!p||abs(p.x-X)>55||abs(p.s-S)>55||p.eagle)return null;
  let best=null,range=3.35;
  for(const a of residents){
   const d=distance(p,a);
   if(d>=range||abs(floorLevel(a.x,a.s)-floorLevel(p.x,p.s))>=1.52)continue;
   // The carver's bench blocks feet but sits below conversation height.
   const walls=localWalls(p.x,p.s);
   if(freeLine(p,a,.035,a.job==='carver'?walls.filter(w=>w.h>1):walls)){range=d;best=a}
  }
  if(!best&&!danger)for(const a of crowd){
   if(a.hidden||a.hollowId===8&&(p.hollow?.active&4)&&!(p.hollow.taken&4))continue;
   const d=distance(a,p);
   if(d<min(2.05,range)&&abs(floorLevel(a.x,a.s)-floorLevel(p.x,p.s))<1.4&&
     (a.stall?abs(p.x-a.x)<1.8&&(p.s-a.s)*cos(a.homeYaw)<0:freeLine(p,a,.035))){best=a;range=d}
  }
  return best
 }
 function tick(dt,p){
  if(typeof riverTales!=='undefined')riverTales.elapsed(p,dt);
  if(!p||abs(p.x-X)>109||abs(p.s-S)>110)return;
  moveCrowd(dt,p);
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
  const quality=fast?sceneBudget('plants'):0;
  const stressed=opts.detail===5||!fast&&opts.adaptive&&typeof scale3!=='undefined'&&scale3<.56;
  const reach=fast?[182,232,284,304][quality]:stressed?97:133,near2=fast?[10,14,19,23][quality]**2:stressed?6*6:19*19;
  const far2=fast?[26,38,51,60][quality]**2:stressed?14*14:26*26;
  for(let i=Math.floor((viewX-reach)/48);i<=Math.floor((viewX+reach)/48);i++)
   for(let j=Math.floor((viewS-reach)/48);j<=Math.floor((viewS+reach)/48);j++){
    const bin=cells.get(i+j*100);if(!bin)continue;
    for(const p of bin){
     if(!visible(p,reach))continue;
     const d2=(viewX-p.x)**2+(viewS-p.s)**2;
     const tree=libraryMesh(p.j,d2>far2?2:d2>near2?1:0,p.v);
     if(fast?.plant){submitGrove(tree,p);continue}
     tree.position.set(p.x,p.y,-p.s);tree.scale.setScalar(p.h);tree.rotation.set(0,p.rot,0);
     tree.updateMatrixWorld();drawTree(tree)
    }
   }
  for(const p of details)if(visible(p,fast?p.close*(.66+.17*quality):stressed?17:27))drawTree(p.g);
 }
 function cinematic(x,s,dt,market=false){
  if(!district)return;
  // The river camera runs on the dialogue clock while play is paused.
  if(player&&dt>0)moveCrowd(min(.05,dt),player);
  district.draw(now,night,rain,false);
  drawCrowd(market?0:3,!market,x,s)
 }
 function actors(){
  const film=globalThis.guardianChapter?.cueIndex>=200;
  // Keep water and lantern reflections animated even when the
  // software renderer is reusing the stationary scenery buffer.
  if(abs(viewX-X)>690||abs(viewS-S)>1080)return;
  for(const p of water){
   const dx=p.x-viewX,ds=p.s-viewS;
   if(dx*V+ds*U> -p.r&&abs(dx*U-ds*V)<(dx*V+ds*U)*W/(2*F)+p.r*(1+W/(2*F))&&dx*dx+ds*ds<610*610)drawTree(p.g)
  }
  if(film||abs(viewX-X)>90||abs(viewS-S)>122)return;
  district?.draw(now,night,rain,danger);
  let count=0;
  const prev=actorTier;
  for(const a of residents){
   const dx=a.x-viewX,ds=a.s-viewS,d=dx*V+ds*U;
   if(d<-.96||abs(dx*U-ds*V)>max(0,d)*W/(2*F)+1.5||dx*dx+ds*ds>(gpu?69:42)**2)continue;
   count++;const rig=a.rig??=RiverfolkRig.make(a.job,residents.indexOf(a));
   actorTier=characterTier(a,dx*dx+ds*ds);
   rig.root.position.set(a.x,floorLevel(a.x,a.s)+.029,-a.s);rig.root.rotation.y=a.yaw;
   RiverfolkRig.pose(rig,now+a.phase,a.walk,a.look,a.travel);
   rig.root.updateMatrixWorld(true);drawTree(rig.root,true)
  }
  actorTier=prev;drawCrowd(count);renderJobs()
 }
 function build(){
  OasisCraft.load();houses();routes.forEach(boards);
  for(const pt of walk.slice(1,-1))jointDeck(...pt,9,3);
  jointDeck(0,12,9.014,3.24);jointDeck(0,25,13,3.3);jointDeck(-2,40,16.43,3.1);
  workshop();vineArbor();workGear();chestnut();waterfront();wetland();forest();
  if(typeof highroad!=='undefined'){
   // Prune after scattering so unrelated groves keep the original seed.
   const cut=new Set();
   for(let i=groves.length-1;i>=0;i--){
    const p=groves[i];if(p.x>1224&&highroad.near(p.x,p.s,5.2)){cut.add(p.x);groves.splice(i,1)}
   }
   for(let i=barriers.length-1;i>=0;i--)if(cut.has(barriers[i].x)&&!barriers[i].obb)barriers.splice(i,1)
  }
  const removed=new Set();
  for(let i=groves.length-1;i>=0;i--){
   const a=groves[i];
   if(a.x>=X-52&&a.x<X-14&&a.s>S-20&&a.s<S+52||typeof husbandry!=='undefined'&&husbandry.contains(a.x,a.s,2.9)){removed.add(a.x);groves.splice(i,1)}
  }
  for(let i=barriers.length-1;i>=0;i--)if(removed.has(barriers[i].x)&&!barriers[i].obb)barriers.splice(i,1);
  indexForest();reach();people();buildWharves();district=makeDistrict();populate();jobProps()
 }
 return {jobs,use,journal,hud,cinematic,population,crowd,budget,speak,terraces,get buildings(){return district?.buildings||[]},build,grade,tick,draw,actors,nearby,deck,wet,pin,routes,groves,homes,shop,lighting,water,residents,center,bank,trail,X,S,WATER}
})();
