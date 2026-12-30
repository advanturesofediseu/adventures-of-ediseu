// The riverbank houses share an 8 x 5.8 m sill, local +Z facing the boardwalk.
// Door threshold and lamp coordinates are measured from finished floor level.
const RiverHouse=(()=>{
 const {sin,cos,PI,hypot,abs}=Math, tau=PI*2;
 const signs=[-1,1];
 function make(index=0){
  const hero=index===0, side=index%3===1?-1:1;
  let seed=37591+index*311;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const g=joint(null,'Colchian river house '+index),lights=[];
  const {dye}=OasisCraft;
  const stone=ink('colchis',635,641,1244,1240,0,0xd7d4cc);
  const ledge=ink('colchis',7,644,618,953);
  const moss=ink('colchis',638,13,1238,617,0,0x947349);
  const leaf=ink('grove',563,135,657,214,0,0xb0be87);
  const fern={...ink('grove',421,859,821,1242,0,0xb3bc8a),cut:true};
  const wood=dye([0x674435,0x584231,0x674a37][index%3],'oasisWood'),board=dye([0x8f6040,0x795032,0x7d5942][index%3],'oasisWood');
  const dark=dye(0x38271f,'oasisWood'),reed=dye(0xb0915e,'oasisWood');
  const daub=dye([0x8f806c,0x746253,0x928474,0x70614e][index%4],'oasisPlaster');
  const metal={...paint(0xc79049,.65),coat:2},iron={...paint(0x40352f,.36),coat:2};
  const glow={...paint(0xffdc86),candle:.26},berry=paint(0x573b56);
  const clay=dye(0xac543a,'oasisClay');
  board.coat=clay.coat=dark.coat=1;stone.cutStone=ledge.cutStone=true;
  // Preserve the long grain on lintels and sloping barges. The normal
  // OasisCraft projection follows vertical posts, so turn the UVs only on
  // the two long faces of each horizontal beam before batching.
  function box(mat,x,y,z,w,h,d,top){
   const b=block3(g,'Joinery',mat,x,y,z,w,h,d,top);
   if(b.children.length>=4&&mat.source==='oasisWood'&&Math.max(w,d)>h*2){
    for(const k of w>d?[0,2]:[1,3]){
     const geo=b.children[k].geometry,uv=geo.attributes.uv;
     for(let j=0;j<4;j++)uv.setXY(j,uv.getY(j)*h/.55,uv.getX(j)*Math.max(w,d)/1.67);
     // Custom UVs are finished. Skip automatic tiling on these faces.
     delete geo.userData.grid
    }
   }
   return b
  }
  const cane=(mat,p,r,k=4)=>sweepTree(g,'Binding',mat,p,p.map(()=>r),k);
  const sheet=(mat,x,y,z,w,h)=>grid(g,'Inlay',mat,1,1,(u,v)=>[x+w*(u-.5),y+h*(.5-v),z]);
  // Sculpted reliefs use narrow strips, preserving the silhouette without
  // baking tiny round rods into the permanent geometry at every house.
  function rib(mat,pts,r,z){
   grid(g,'Chased metal',mat,1,pts.length-1,(u,v,i,j)=>{
    const [x,y,w=r]=pts[j],a=pts[Math.max(j-1,0)],b=pts[Math.min(j+1,pts.length-1)];
    const dx=b[0]-a[0],dy=b[1]-a[1],q=(2*u-1)*w/(hypot(dx,dy)||1);
    return [x-dy*q,y+dx*q,z]
   })
  }
  function ring(mat,x,y,z,r,w,k=16){
   grid(g,'Ring',mat,k,1,(u,v)=>[x+sin(tau*u)*(r-v*w),y+cos(tau*u)*(r-v*w),z])
  }
  const ridge=hero?3.79:3.29+random()*.55, height=hero?2.35:2.19+random()*.32;
  const pitch=(ridge-height)/4, rise=x=>ridge-pitch*abs(x);
  // A buried fieldstone skirt, projecting capstones and rough courses at
  // each door disappear into the terraces wherever the bank rises.
  box(stone,0,-1.125,0,8,2.25,5.8,.986);
  for(const s of signs){
   for(let j=0;j<3;j++)grid(g,'Rubble',stone,1,1,(u,v)=>[
    s*((j+u)*8/3-4),-.09-v*2.16,s*(2.88+.034*v)]);
   for(let j=0;j<12;j++){
    box(ledge,(j-5.5)*.666,-.115,s*2.82,.662,.227,.36+random()*.08,.97)
   }
   box(ledge,s*3.94,-.111,0,.28,.22,5.55)
  }
  for(const s of signs){
   grid(g,'River plaster',daub,s>0?18:8,s>0?8:4,(u,v)=>{
    const x=s*(u-.5)*7.9;
    return [x,(1-v)*rise(x),s*(2.845+.007*sin(u*19)*sin(v*17))]
   });
   grid(g,'Side plaster',daub,8,4,(u,v)=>[s*3.95,(1-v)*(height+.028),s*(.5-u)*5.69]);
   box(wood,0,height-.05,s*2.87,7.96,.18,.19);
   box(wood,0,(height+ridge)/2,s*2.863,.177,ridge-height,.17);
   box(wood,s*3.94,height-.035,0,.2,.21,6.78);
   for(const z of [-2.83,0,2.83])box(wood,s*3.94,height*.49,z,.209,height*1.023,.22,.93);
   box(wood,s*3.96,.17,0,.145,.32,5.6);
   box(wood,s*2.414,.144,2.846,3.19,.282,.168)
  }
  // Split willow wattle exposed where rain has fretted away the clay.
  for(const s of signs){
   const x=s*2.53;
   const wear=u=>.461+.137*sin(u*7+index+s*2)+.058*cos(23*u);
   grid(g,'Wattle backing',dark,12,1,(u,v)=>[x+(u-.5)*2.55,.24+wear(u)*(1-v),2.854]);
   for(let j=0;j<10;j++){
    const h=wear(.045+.101*j)+.024+random()*.1;
    box(wood,x+(j-4.5)*.26,.24+h*.5,2.869,.041,h,.043)
   }
   for(let j=0;j<10;j++)grid(g,'Willow weave',j%3?reed:board,12,1,(u,v,i)=>[
    x+(u-.5)*2.61,.249+Math.min(.063*j+.044*v+.012*sin(i*2+j),wear(u)),
    2.896+.032*cos((i+j)*PI)],true)
  }
  // Individual load-bearing purlins project through the gable. Both turf
  // slopes meet at the same height and have their own exposed root edge.
  box(wood,0,ridge-.16,0,.224,.254,7.46);
  for(const s of signs){
   const width=4.32, drop=pitch*width, len=hypot(width,drop);
   for(const x of [1.37,2.64,3.82])box(wood,s*x,rise(x)-.178,0,.157,.187,7.35);
   const deck=box(dark,s*width/2,ridge-drop/2,0,len+.055,.166,7.01);
   deck.rotation.z=-s*Math.atan(pitch);
   grid(deck,'Soffit',wood,1,1,(u,v)=>[(u-.5)*len,-.083,(.5-v)*7.01]);
   for(const e of signs){
    box(wood,s*width/2,ridge-drop/2,3.478*e,len+.043,.234,.145).rotation.z=deck.rotation.z;
    box(board,s*width/2,ridge-drop/2+.112,3.48*e,len+.043,.036,.162).rotation.z=deck.rotation.z;
   }
   const w=hero?15:10,h=hero?16:10;
   function turf(u,v){
    const x=u*(width+.066+.057*sin(16*v)), z=(v-.5)*7.11+.063*sin(u*17);
    const tuft=.066*sin(x*3.7+z*1.2)*sin(z*5-x*3)+.044*cos(x*13+z*7);
    return [s*x,rise(x)+.279+tuft,z,u,v]
   }
   grid(g,'Old thatch',moss,w,h,turf,s<0);
   for(let j=0;j<11;j++){
    const v=j/11;
    grid(g,'Ragged eave',j%3?board:wood,4,2,(a,b)=>{
     const [x,y,z]=turf(.68+a*(.33+.048*sin(index+j*3.89)),v+b/11);
     return [x,y+.054+.021*cos(b*PI*2),z]
    },s<0)
   }
   if(index%2===0)grid(g,'Oilcloth',dark,6,5,(a,b)=>{
    const [x,y,z]=turf(.19+a*.48,.38+b*.35);return [x,y+.096,z]
   },s<0);
   for(let j=0;j<6;j++)box(j%2?board:wood,s*(3.12+.128*j),1.16,2.87,.114,2.32+.2*sin(index+j),.081);
   box(dark,s*2.81,.62,2.97,2.15,.14,.121).rotation.z=s*.34;
   for(const e of [0,1])grid(g,'Root mat',moss,w,1,(u,v)=>{
    const [x,y,z]=turf(u,e);
    return [x,v?rise(x)+.014:y,z+(1-2*e)*v*.065,u,.65+v*.14]
   },s*(e*2-1)<0);
   grid(g,'Turf lip',moss,h,1,(u,v)=>{
    const [x,y,z]=turf(1,u);
    return [x-s*.12*v,v?rise(x)+.01:y,z,u,.5+v*.18]
   },s>0);
   // Tufts at the roof line are cut from the project's woodland atlas.
   for(let j=0;j<(hero?40:23);j++){
    const u=.09+random()*.9,v=j<13?.995:random(),a=random()*PI;
    const [x,y,z]=turf(u,v),w=.51+random()*.72;
    grid(g,'Maidenhair',fern,1,1,(t,b)=>[x+(t-.5)*w*cos(a),y-.14+w*.39*(1-b),z+(t-.5)*w*sin(a)])
   }
  }
  const cx=side*(1.52+.68*random()),cz=-.65-random(),cy=ridge+.74;
  box(stone,cx,cy-.947,cz,.757,1.89,.716,.86);
  box(ledge,cx,cy-.045,cz,.761,.135,.73);
  box(dark,cx,cy+.085,cz,.54,.16,.53);
  for(const s of signs)for(const e of signs)box(ledge,cx+s*.265,cy+.084,cz+e*.254,.127,.186,.125);
  box(ledge,cx,cy+.225,cz,.823,.133,.788,.98);
  lights.push({x:cx,y:cy+.26,z:cz,kind:'smoke'});
  // Oak shutters opened against the wall, a recessed frame and glowing
  // panes. Side-window centres are transformed into local light sockets.
  function windowAt(x,z,a){
   const y=1.356,p=joint(g,'Shuttered light',x,y,z);
   p.rotation.y=a;
   const trim=(m,x,y,z,w,h,d)=>block3(p,'Shutter',m,x,y,z,w,h,d);
   trim(dark,0,0,0,.919,.952,.129);
   const warm=a===0&&index%3!==1;
   if(warm)trim(glow,0,0,.065,.693,.804,.025);
   else {
    for(let j=-1;j<=1;j++)trim(j?board:wood,j*.23,0,.129,.21,.89,.071).rotation.z=.041*sin(index+j);
    trim(dark,0,0,.19,1.09,.117,.067).rotation.z=.43*side
   }
   for(const s of signs){
    trim(wood,s*.392,0,.09,.101,1.012,.144);
    trim(wood,0,s*.474,.131,.987,.105,.197);
    trim(dark,s*.616,0,.067,.34,.87,.07);
    for(let j=0;j<5;j++)trim(j%2?board:wood,s*.62,(j-2)*.164,.108,.326,.153,.036);
    trim(wood,s*.782,0,.124,.057,.93,.053)
   }
   trim(wood,0,0,.088,.042,.81,.032);
   for(let i=-2;i<=2;i++)trim(dark,0,i*.146,.099,.72,.037,.048);
   if(warm)lights.push({x:x+.22*sin(a),y,z:z+.22*cos(a),kind:'window'})
  }
  windowAt(-side*2.227,2.843,0);
  for(const s of signs)windowAt(s*3.95,1.422,s*PI/2);
  if(index%3===2)windowAt(-side*3.95,-1.385,-side*PI/2);
  // Some households have plank-clad lofts or a glazed gable vent instead
  // of the plastered central brace. Leave the herb rail free on all lots.
  if(index%3===2){
   for(let j=-8;j<=8;j++){
    const h=rise(j*.322)-height-.103;
    if(h>.06)box(j%3?wood:board,j*.322,height+h/2+.074,2.892,.313,h,.084)
   }
  }
  if(!hero&&ridge>3.57&&height<2.46){
   const y=2.886;
   box(dark,0,y,2.994,.694,.512,.108);
   box(glow,0,y,3.057,.568,.395,.024);
   for(const s of signs)box(wood,.095*s,y,3.082,.039,.399,.036);
   box(wood,0,y-.244,3.085,.759,.089,.162);
   lights.push({x:0,y,z:3.16,kind:'window'})
  }
  // Tall plank door in a very slightly tapered chestnut frame, with
  // two riveted bronze strap hinges and a loose ring pull.
  box(dark,0,1.077,2.853,1.53,2.154,.076);
  for(let i=-3;i<=3;i++)box(i%3?board:wood,i*.18,1.056,2.898,.172,2.06,.038+random()*.009);
  for(const s of signs){
   box(dark,.614*s,1.055,2.954,.051,2.11,.052);
   box(wood,.746*s,1.275,2.94,.228,2.55,.217,.938).rotation.z=s*.012;
   box(board,.641*s,1.075,3.025,.044,2.15,.098);
   const y=1.08+s*.562;
   rib(iron,[[-.604,y,.095],[-.472,y,.093],[-.377,y,.047],[.028,y,.042],[.102,y,.067],[.16,y,.012]],.04,2.934);
   for(const j of [-.519,-.31,.08])ring(metal,j,y,2.945,.024,.024,6)
  }
  sheet(iron,.479,1.27,2.937,.099,.138);
  ring(metal,.479,1.274,2.94,.032,.032,7);
  ring(metal,.479,1.189,2.965,.119,.021);
  box(dark,0,2.069,2.938,1.281,.066,.09);
  box(wood,0,2.298,2.94,1.536,.393,.271);
  for(const y of [2.126,2.467])box(board,0,y,3.073,1.414,.029,.039);
  if(hero){
  ring(dark,0,2.3,3.081,.202,.201);
  ring(metal,0,2.3,3.087,.071,.021);
  for(let j=0;j<14;j++){
   const a=tau*j/14;
   rib(metal,[[.078*sin(a),2.3+.078*cos(a),.009],[.174*sin(a),2.3+.174*cos(a),.016]],.012,3.088)
  }
  // Braided bands around a sun wheel. The foremost dwelling has twin
  // embossed ibex plaques with swept-back horns on the door uprights.
  for(const s of signs){
   for(const q of signs)grid(g,'Carved braid',reed,24,1,(u,v)=>[
    s*(.215+u*.453),2.3+q*.086*sin(u*PI*3)+.024*(v-.5),3.086+.004*q*cos(u*PI*3)],s>0);
   if(hero){
    const ibex=(p,w)=>rib(metal,p.map(([u,v,r])=>[s*(.746+u*.78),1.924+v,r]),w,3.082);
    ibex([[-.148,.028,.006],[-.1,.004,.04],[.045,0,.035],[.081,.091,.024],[.125,.095,.004]]);
    ibex([[.076,.089],[.109,.142],[.082,.171],[.023,.17],[-.008,.131],[.01,.105]],.008);
    for(const p of [-.079,.052])ibex([[p,0],[p-.024,-.051],[p+.016,-.114],[p+.035,-.114]],.009)
   }
  }
  }
  if(index%3===0){
  // Forged hanging lamp. Geometry emits even in the absence of point lights.
  const lx=side*.994,ly=1.9,lz=3.228;
  cane(iron,[[lx,2.217,2.823],[lx,2.28,3.22],[lx,2.12,lz]],.018);
  form(g,'Pierced bronze cap',iron,[[2.157,.018,.018,lz,lx],[2.08,.054,.054,lz,lx],[2.046,.165,.165,lz,lx],[2.015,.159,.159,lz,lx]],8);
  form(g,'Flame',glow,[[2.028,.098,.098,lz,lx],[1.836,.134,.134,lz,lx],[1.764,.122,.122,lz,lx]],8);
  form(g,'Oil bowl',iron,[[1.787,.15,.15,lz,lx],[1.737,.152,.152,lz,lx],[1.691,.01,.01,lz,lx]],8);
  for(let j=0;j<6;j++){
   const a=tau*j/6;
   for(const s of signs)grid(g,'Lamp lattice',metal,1,3,(u,v)=>{
    const b=a+s*1.38*v+.102*(u-.5),r=.124+.029*v;
    return [lx+sin(b)*r,2.039-.274*v,lz+cos(b)*r]
   })
  }
  lights.push({x:lx,y:ly,z:lz,kind:'lamp'});}
  // Fragrant herbs hung from the projecting pole to dry. Keep the work
  // area underneath unoccupied for the riverfolk's interactions.
  cane(wood,[[side*1.23,2.13,2.8],[side*1.23,2.13,3.13],[side*2.825,2.067,3.13],[side*2.825,2.067,2.8]],.031,6);
  for(let j=0;j<(hero?5:3);j++){
   const x=side*(1.379+.317*j),y=2.105-j*.011;
   cane(reed,[[x,y+.057,3.094],[x,y,3.17],[x,y-.153,3.128]],.014);
   const len=.31+random()*.27;
   for(let i=0;i<9;i++){
    const a=tau*i/9,dx=cos(a)*.154,dz=sin(a)*.146,h=len*(random()*.25+.85);
    grid(g,'Bundle',i%4?leaf:reed,1,2,(u,v)=>[
     x+dx*v+(u-.5)*(.017+.063*sin(PI*v)),y-.135-v*h,3.13+dz*v*v]);
    if(j===2&&i%2===0)oval3(g,'Lavender',berry,x+dx,y-.135-h,3.13+dz,.025,.048,.026,4,2)
   }
  }
  function amphora(x,h,z){
   const rings=[[1,.09],[1,.152],[.969,.149],[.953,.115],[.826,.124],[.724,.218],[.548,.241],[.133,.153],[.003,.133]];
   form(g,'Clay wine jar',clay,rings.map(([v,r])=>[h*v,r*h,r*h,z,x]),hero?12:8);
   form(g,'Mouth',dark,[[h,.094*h,.094*h,z,x],[h*.955,.001,.001,z,x]],8);
   for(const s of signs)cane(clay,[[.112,.921],[.207,.91],[.259,.846],[.237,.745],[.201,.689]].map(([u,v])=>[x+s*u*h,v*h,z]),h*.025,5)
  }
  amphora(-side*1.249,.93,3.135);
  if(index%3!==1)amphora(-side*1.694,.67,3.175);
  // Ivy and wild grape vines fall from the root mat. Broad folded leaves
  // and tapered clusters are real geometry so they also read in profile.
  function vine(x,len,bunches){
   const y=rise(x)+.252;
   const at=t=>[x+.128*sin(t*6)-.109*t,y-len*t,3.58+.086*sin(4*t)];
   cane(wood,Array.from({length:8},(_,j)=>at(j/7)),.015);
   for(let j=0;j<10;j++){
    const [a,b,c]=at(j*.107),q=j%2?1:-1,size=.153+random()*.132;
    grid(g,'Grape leaf',j%3?leaf:moss,2,3,(u,v,i,k)=>{
     const w=(u-.5)*size*[.06,1.11,.74,.01][k];
     return [a+q*v*size+.61*w,b-v*size*.94+q*.66*w,c+(.43*sin(v*PI)+v*.27)*size-abs(w)*.4]
    })
   }
   for(let j=0;j<bunches;j++){
    const [a,b,c]=at(.29+j*.455);
    cane(board,[[a,b,c],[a+.04,b-.053,c+.13]],.009);
    for(let i=0;i<9;i++){
     const r=.084-i*.008;
     oval3(g,'Isabella grape',berry,a+.04+cos(i*2.39)*r,b-.082-.032*i,c+.143+sin(i*2.39)*r,.045,.053,.045,4,2)
    }
   }
  }
  vine(side*(hero?2.99:2.628+random()),hero?1.23:.892,hero?2:1);
  if(hero||index%2===1)vine(-side*3.721,1.357,0);
  if(hero)vine(-1.667,.566,1);
  // finish tiles existing materials in metres, calls bakeScenery, then
  // applies the project's vertex occlusion. No new textures or runtime rig.
  const root=OasisCraft.finish(g);
  // Project the daub in continuous metres across the varying gable. The
  // occlusion attribute keeps the eaves in shade in both render paths.
  for(const mesh of root.children){
   const mat=mesh.userData.ink;
   if(mat!==daub)continue;
   const {position:p,occlusion:ao,uv}=mesh.geometry.attributes;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),front=abs(z)>2.836;
    const sideGap=front?3.95-abs(x):2.845-abs(z);
    const roofGap=front?rise(x)-y:height-y;
    let shadow=.42*Math.max(0,1-roofGap/1.27)+.18*Math.max(0,1-sideGap/.59);
    if(z>2.836){
     const door=Math.max(0,1-abs(abs(x)-.77)/.48);
     shadow+=.24*door*Math.min(1,Math.max(0,(2.8-y)/.45));
    }
    ao.setX(i,Math.min(.64,ao.getX(i)+shadow));
    uv.setXY(i,(front?x:z)/2.65,-y/2.65)
   }
  }
  return {root,lights}
 }
 return {make}
})();
