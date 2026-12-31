// The Price of a Crossing. All moving rigs share the campaign depth buffer.
const riverArt=(()=>{
 const {box,link,seal,render,lamp}=guardianArt;
 const red=paint(0xb22f21),foam=paint(0xf2ffff),pitch=paint(0x19282b),rope=paint(0xbe9860),green=paint(0x557438),verdigris=paint(0x47665e);
 const patina=ink('guards',1356,57,1439,92,.21,0xa27b40);
 const root=n=>joint(null,n),post=(g,x,z,h=1.36)=>{
  rod(g,'Wet pile',wood3,[x,-1.6,z],[x,h,z],.16,.145,8);
  for(let i=0;i<3;i++)rod(g,'Bound hemp',rope,[x,h-.15-i*.055,z],[x,h-.11-i*.055,z],.163,.163,9)
 };
 function boots(g,x,y,z,two){
  for(let i=0;i<(two?2:1);i++){
   const u=x+i*.23;rod(g,'Boot',leather,[u,y+.05,z],[u,y+.33,z],.087,.11,8);
   oval3(g,'Toe',leather,u,y+.061,z+.085,.1,.066,.18,9,5);
   for(let k=0;k<4;k++)box(g,green,u-.04+k*.023,y+.25,z+.104,.011,.027,.011)
  }
 }
 // Bake the rigid pieces in each joint's own space. The parent remains
 // live for animation, including the individual floorboards during a wave.
 function consolidate(node,moving=[]){
  const local=root(node.name);
  for(const child of node.children.slice())if(!moving.includes(child))local.add(child);
  if(local.children.length)node.add(bakeScenery(local))
 }
 // A royal hunting dog. Fur, iris, bone and the collar share one atlas, so
 // each joint of the moving rig costs one draw in both renderers.
 let houndSwatches;
 const houndTemplates=[];
 function houndSkin(){
  if(houndSwatches)return houndSwatches;
  const key='royalHound',pixels=new Uint32Array(256*256),M={},byte=n=>clamp(Math.round(n),0,255);
  const colors={grey:0x969999,smoke:0x50525c,cream:0xe1d6be,sable:0x343339,
   silver:0xb7b6a9,tan:0xb9936c,velvet:0x764644,black:0x15131a,
   ivory:0xf1e0bc,iris:0xe38929,spark:0xfff8d3,iron:0x252231,
   brass:0xb86e24,gilt:0xffce65,wool:0xa33529,scar:0xff5f23};
  let seed=23497,id=0;
  for(const [name,color] of Object.entries(colors)){
   const l=(id%4)*64,t=(id>>2)*64;
   M[name]=ink(key,l+4,t+4,l+59,t+59);
   for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/4294967296-.5;
    let v=1+.062*noise;
    if(id<6){
     const grain=x+.6*sin(y*.178+x*.44)+.09*y;
     v+=.088-.216*y/64+.136*noise+.092*sin(2.61*grain)+.083*sin(4.72*grain+.2*y)+.046*cos(.68*x+.084*y)
    }else if(id>=11&&id<=13)v+=.29*sin(.46*y+.04*x)+.13*noise;
    else if(id===14)v+=.1*((x^y)&1)+noise*.16+(((y+1)%12)<2?.42:0);
    pixels[(t+y)*256+l+x]=byte((color>>16)*v)|byte((color>>8&255)*v)<<8|byte((color&255)*v)<<16|0xff000000
   }
   id++
  }
  atlasSize[key]=[256,256];textures[key]={w:256,h:256,data:pixels};
  M.sheet=ink(key,0,0,255,255,.07);houndSwatches=M;
  return M
 }
 function hound(shadow=false){
  const M=houndSkin(),o=joint(null,shadow?'Loose shadow':'King’s Hound'),bones=[],legs=[],ears=[],tail=[];
  const skin=shadow?M.iron:M.grey,dusk=shadow?M.black:M.smoke,pale=shadow?M.sable:M.cream,
   rim=shadow?M.black:M.sable,salt=shadow?M.iron:M.silver,mask=shadow?M.sable:M.tan;
  const pool=houndTemplates[+shadow]??=[];
  function part(parent,name,x,y,z,make){
   const b=joint(parent,name,x,y,z),index=bones.length;
   bones.push(b);
   if(pool[index])b.add(pool[index].clone());
   else{
    const g=joint(null,name);make(g);
    g.traverse(k=>{if(k.isMesh)k.userData.ink=M.sheet});
    const mesh=bakeScenery(g).children[0];
    mesh.name=name;pool[index]=mesh;b.add(mesh)
   }
   return b
  }
  const orb=(g,m,x,y,z,w,h,d,k=9,r=5)=>oval3(g,'Hide',m,x,y,z,w,h,d,shadow?6:k,shadow?4:r);
  const taper=(g,m,a,b,w,r=.002,n=6)=>rod(g,'Tip',m,a,b,w,r,n);
  // Horizontal cross sections [distance along spine, height, width, depth].
  function loft(g,m,rows,n=14,start=-pi,end=pi){
   grid(g,'Coat',m,shadow?Math.ceil(n*.66):n,rows.length-1,(u,v,i,j)=>{
    const [z,y,w,h]=rows[j],a=start+u*(end-start);
    return [w*sin(a),y+h*cos(a),z,.5+.48*cos(a),1-v]
   },false,end-start>6.28)
  }
  const body=part(o,'Deep chest',0,1.15,0,g=>{
   const ribs=[[-1.075,.036,.005,.008],[-1.03,.03,.168,.186],[-.9,.025,.267,.296],
    [-.68,.03,.346,.339],[-.49,.044,.312,.303],[-.25,.048,.273,.254],
    [-.07,.008,.314,.301],[.25,-.045,.363,.396],[.52,-.05,.391,.457],
    [.72,-.042,.368,.433],[.89,-.052,.279,.358],[1.027,-.046,.153,.199],[1.06,-.068,.005,.004]];
   loft(g,skin,ribs,20);
   if(!shadow){
    loft(g,dusk,ribs.map(([z,y,w,h])=>[z,y+.006,w*1.014,h]),12,-1.11,1.11);
    loft(g,pale,ribs.slice(5).map(([z,y,w,h])=>[z+.004,y-.009,w*1.03,h]),10,2.3,3.98);
    for(const d of [-1,1])for(let i=0;i<8;i++){
     const [z,y,w,h]=ribs[i+3];
     taper(g,i<6?dusk:skin,[w*.89*d,y+.48*h,z],[w*.947*d,y+.36*h,z-.135-.023*cos(i)],.027)
    }
   }
   for(const d of [-1,1]){
    orb(g,skin,d*.248,.047,.57,.189,.335,.26);
    orb(g,dusk,d*.214,.083,-.688,.189,.266,.291);
    for(let i=0;i<4;i++)taper(g,i<2?salt:pale,[d*(.15-.024*i),.08-.094*i,.844],[d*(.175-.03*i),-.18-.094*i,1.001-.038*i],.105)
   }
  });
  // The neck is built along +Y, tipped forward at the shoulder. Counter-
  // rotate the head so the muzzle stays level while the dog runs.
  const neck=part(body,'Raised hackles',0,.028,.531,g=>{
   form(g,'Ruff',skin,[[.82,.17,.179],[.66,.242,.252],[.42,.302,.316],[.25,.36,.373],[0,.347,.319],[-.13,.281,.217]],16);
   for(const d of [-1,1]){
    for(let i=0;i<4;i++)taper(g,i%2?dusk:skin,[d*.17,.59-i*.092,-.12],[d*(.31+.016*i),.33-.103*i,-.286],.093);
    taper(g,pale,[d*.067,.54,.191],[d*.095,-.069,.444],.13,.026)
   }
  });
  const collar=shadow?null:part(neck,'Iron and gilt',0,.42,0,g=>{
   form(g,'Collar',M.iron,[[.145,.263,.27],[.145,.334,.343],[.11,.344,.351],[-.113,.377,.395],[-.148,.364,.396],[-.148,.295,.296]],20);
   for(const d of [-1,1]){
    const y=d*.116,w=.37-.019*d;
    form(g,'Lip',M.gilt,[[y+.024,w-.005,w+.011],[y+.014,w,w+.014],[y-.016,w,w+.016],[y-.023,w-.008,w+.01]],20)
   }
   for(let i=0;i<12;i++){
    const a=i*pi/6,p=joint(g,'Gilt plate');p.rotation.y=a;
    orb(p,M.brass,0,0,.369,.081,.092,.02,6,4).rotation.x=-.17;
    orb(p,M.gilt,0,0,.389,.043,.049,.016,6,4);
    if(i%3===0)orb(p,M.scar,0,.004,.404,.027,.029,.017,6,4)
   }
   for(const d of [-1,1]){
    const p=joint(g,'Fissure');p.rotation.y=d*1.29;
    const path=[[.03,.14,.368],[-.018,.033,.391],[.019,-.016,.392],[-.03,-.117,.414]];
    for(let j=1;j<path.length;j++)taper(p,M.scar,path[j-1],path[j],.011,.008,4)
   }
  });
  const head=part(neck,'Hound’s mask',0,.795,0,g=>{
   loft(g,skin,[[-.225,.027,.02,.054],[-.143,.043,.202,.223],[-.055,.029,.264,.265],[.11,.012,.273,.252],[.205,-.009,.226,.206],[.312,-.02,.147,.122],[.434,-.032,.132,.098],[.56,-.043,.116,.08],[.593,-.04,.06,.052]],18);
   loft(g,salt,[[.05,.24,.041,.051],[.177,.185,.078,.05],[.286,.084,.052,.037],[.435,.049,.069,.027],[.531,.024,.034,.02]],8);
   for(const d of [-1,1]){
    orb(g,salt,d*.172,-.059,.091,.106,.154,.194);
    orb(g,pale,d*.095,-.084,.398,.083,.092,.178,11,7);
    orb(g,rim,d*.123,-.127,.349,.069,.054,.177);
    orb(g,dusk,d*.167,.057,.168,.106,.095,.107);
    const brow=joint(g,'Brow',d*.164,.113,.211);brow.rotation.z=d*.26;
    orb(brow,dusk,0,.013,.012,.106,.028,.048);
    orb(g,M.black,d*.166,.067,.249,.065,.04,.036);
    orb(g,shadow?M.scar:M.iris,d*.176,.068,.276,.028,.021,.014);
    if(!shadow){
     for(let j=0;j<4;j++)taper(g,j===0?salt:skin,[d*.229,-.011-.031*j,.063],[d*(.306-.009*j),-.103-.043*j,-.075],.045);
     taper(g,dusk,[d*.17,.016,.226],[d*.198,-.073,.336],.045,.016);
     taper(g,mask,[d*.158,.108,.259],[d*.234,.149,.14],.024,.017);
     orb(g,M.black,d*.172,.068,.287,.012,.018,.008,7,4);
     orb(g,M.spark,d*.177,.08,.294,.008,.008,.008,6,4);
     for(let i=0;i<3;i++)orb(g,rim,d*(.176-.006*i),-.074-.019*(i%2),.414+i*.04,.008,.009,.009,5,3);
     taper(g,M.ivory,[d*.105,-.142,.444],[d*.094,-.254,.426],.038,.006,7)
    }
   }
   orb(g,M.black,0,.001,.573,.131,.081,.078,12,7);
   for(const d of [-1,1])orb(g,rim,d*.065,.007,.633,.042,.023,.021,7,4);
   orb(g,M.black,0,-.111,.189,.148,.147,.133);
   orb(g,M.black,0,-.121,.334,.148,.046,.21);
   if(!shadow)orb(g,dusk,0,.046,.635,.038,.01,.013,6,3)
  });
  const jaw=part(head,'Jaw',0,-.103,.137,g=>{
   loft(g,salt,[[-.085,-.039,.176,.117],[.044,-.069,.16,.084],[.272,-.093,.121,.062],[.367,-.09,.105,.049],[.392,-.084,.068,.047],[.405,-.086,.001,.009]],12);
   orb(g,M.black,0,-.031,.212,.122,.032,.17);
   if(!shadow){
    orb(g,M.velvet,0,-.013,.221,.077,.026,.132);
    for(const d of [-1,1])taper(g,M.ivory,[d*.081,-.059,.32],[d*.088,.016,.331],.024,.005)
   }
  });
  for(const d of [-1,1])ears.push(part(head,'Folded ear',d*.225,.174,-.059,g=>{
   form(g,'Ear',dusk,[[.049,.053,.082,0],[-.004,.104,.135,0,.028*d],[-.104,.076,.138,-.021,.079*d],[-.286,.045,.107,-.057,.1*d],[-.396,.029,.053,-.102,.077*d],[-.419,.009,.009,-.102,.066*d]],9);
   taper(g,rim,[.035*d,.004,.078],[d*.118,-.286,.037],.042)
  }));
  for(let j=0;j<3;j++)tail.push(part(tail[j-1]||body,'Brush',0,j?-.36:.19,j?0:-.915,g=>{
   form(g,'Tail fur',j===2?salt:dusk,[[.085,.043,.039],[0,.101,.108],[-.183,.109,.122],[-.333,.083,.084],[-.437,j===2?.004:.04,j===2?.006:.041]],9)
  }));
  for(const front of [true,false])for(const d of [-1,1]){
   const a=front?.456:.489,b=front?.494:.506,c=front?.166:.314;
   const upper=part(o,front?'Shoulder blade':'Haunch',d*.264,0,0,g=>{
    form(g,'Muscle',skin,[[.24,.039,.057],[.144,.149,.221],[.028,.171,.239],[-.18,.139,.214],[-a+.12,.105,.153],[-a,.083,.104],[-a-.075,.025,.024]],10);
    if(!shadow)orb(g,skin,d*.085,-.013,.064,.085,.21,.13)
   });
   const lower=part(upper,front?'Elbow':'Stifle',0,-a,0,g=>{
    form(g,'Calf',front?salt:skin,[[.105,.025,.037],[0,.107,.128],[-.133,.092,.107],[-b+.143,.064,.076],[-b,.084,.091],[-b-.05,.041,.064]],9)
   });
   const heel=part(lower,front?'Wrist':'Hock',0,-b,0,g=>{
    form(g,'Pastern',front?pale:salt,[[.058,.052,.053],[0,.073,.086],[-c,.065,.075],[-c-.037,.021,.028]],8);
    if(!shadow&&!front&&d===1){
     form(g,'Blanket',M.wool,[[-.039,.096,.116],[-.096,.115,.121],[-.175,.099,.108]],9);
     for(let i=0;i<3;i++)taper(g,M.wool,[.083,-.113,-.034],[.143+i*.032,-.18-i*.039,-.068-.044*i],.051,.012)
    }
   });
   const paw=part(heel,'Paw',0,-c,0,g=>{
    orb(g,pale,0,0,.042,.122,.102,.152);
    if(!shadow)for(let j=-1;j<=1;j++){
     const z=.166-.034*Math.abs(j);
     orb(g,salt,.071*j,-.036,z,.052,.063,.083,7,4);
     taper(g,M.black,[.07*j,-.046,z+.053],[.073*j,-.08,z+.105],.024,.003,5)
    }
   });
   legs.push({d,front,a,b,c,upper,lower,heel,paw})
  }
  const rig={o,body,neck,collar,head,jaw,ears,tail,legs,phase:0};
  poseHound(rig,0);
  return rig
 }
 function poseHound(rig,time,run=0,attack=0,rest=0,broken=0){
  const {o,body,neck,head,jaw,ears,tail,legs,collar}=rig;
  const low=clamp(rest,0,1),pace=clamp(run,0,1)*(1-low),bite=clamp(attack,0,1)*(1-low);
  const dt=time-(rig.previous??time);
  rig.phase=(dt>=0&&dt<.22?rig.phase+dt*(7+8*pace):time*(7+8*pace))%(2*pi);
  rig.previous=time;
  const phase=rig.phase,bob=-.037*pace*cos(phase*2)-.019*pace,breath=.012*sin(time*2.91);
  const y=1.15-.606*low-.104*bite+bob+breath;
  body.position.set(0,y,bite*.215);
  body.rotation.x=.113*bite+.049*pace*cos(phase)+.023*low;
  body.rotation.z=.024*pace*sin(phase);
  neck.rotation.x=.974+.801*low+.446*bite+.09*pace+.032*cos(time*2.6);
  neck.rotation.y=.067*(1-pace)*sin(time*1.37);
  head.rotation.x=-neck.rotation.x+.023+.053*low-.101*bite+.039*sin(time*2.37);
  head.rotation.y=.087*(1-pace)*sin(time*1.46);
  jaw.rotation.x=.04+.158*pace+.037*sin(time*6.07)+.538*bite;
  if(collar){collar.visible=broken<.99;collar.position.y=.42-.24*broken;collar.scale.setScalar(1+.38*broken)}
  for(let i=0;i<2;i++)ears[i].rotation.x=.062+.47*pace+.22*bite+.112*pace*sin(2*phase+i*.66)-.61*low;
  for(let j=0;j<3;j++){
   tail[j].rotation.x=(j===0?.807+.348*pace+.425*low:j===1?-.325+.21*pace+.148*low:-.337+.41*low)+.126*sin(time*3.5-j*.93);
   tail[j].rotation.z=(.227+.17*broken)*sin(time*3.81-j*.71)+.315*low
  }
  // Plant diagonally opposite paws. Solve elbow and stifle in opposite
  // directions from the wrist/hock, then level the pad against the ground.
  for(const {d,front,a,b,c,upper,lower,heel,paw} of legs){
   const p=phase+((d===1)===front?0:pi);
   const up=Math.max(0,sin(p))*pace,step=-.401*pace*cos(p);
   const base=front?.679:-.668;
   const hip=y+(front?-.049:.044)-body.rotation.x*base;
   const toe=.102+.25*up;
   const pastern=front?.22+.98*low-.42*up:.268+1.094*low+.29*up;
   const dz=(front?.071:-.121)+step+(front?.927:.238)*low+(front?.224:-.292)*bite;
   const x=dz-c*sin(pastern),h=hip-toe-c*cos(pastern),D=Math.max(.001,Math.hypot(x,h));
   const phi=Math.atan2(x,h),side=front?-1:1;
   const A=phi+side*Math.acos(clamp((D*D+a*a-b*b)/(2*D*a),-1,1));
   const B=phi-side*Math.acos(clamp((D*D+b*b-a*a)/(2*D*b),-1,1));
   upper.position.set(d*(.257+.071*low),hip,base+body.position.z);
   upper.rotation.x=-A;lower.rotation.x=A-B;heel.rotation.x=B-pastern;paw.rotation.x=pastern+.21*up;
  }
  return o
 }
 // The barge travels bow first (+Z). Deck boards are flush with the actor
 // plane. Leave the two waist openings and the stern ladder unobstructed.
 function barge(){
  const o=root('The levy barge'),tar={...wood3,tint:0x726464},sail=paint(0xc5ac7e,.066);
  const plank={...oak,tint:0xb59774},redWool={...cloth,tint:0xcb8872},grey=paint(0x50433f);
  // Keel, tarred waterline, copper-clenched strakes, rubbed gunwale.
  const sections=[[-8,2.94],[-6.7,3.65],[-5.1,3.98],[4.72,3.98],[6.35,3.61],[7.46,2.72],[8,1.76]];
  const beam=z=>{
   const i=Math.max(1,sections.findIndex(r=>r[0]>=z)),[a,w]=sections[i-1],[b,v]=sections[i];
   return w+(v-w)*(z-a)/(b-a)
  };
  const ribs=[[-1.28,.79],[-.76,.91],[-.68,.93],[-.45,.957],[-.24,.978],[0,1]];
  for(let i=0;i<ribs.length-1;i++){
   const mat=[tar,blackIron,wood3,plank,tar][i];
   for(const d of [-1,1]){
    grid(o,'Strake',mat,sections.length-1,1,(u,v,k,j)=>{
     const [z,w]=sections[k],[y,r]=ribs[i+j];return [d*w*r,y,z]
    },d<0);
    const [z,w]=sections[d<0?0:sections.length-1];
    grid(o,'Transom',mat,1,1,(u,v,k,j)=>{
     const [y,r]=ribs[i+j];return [(2*u-1)*w*r,y,z]
    },d>0)
   }
  }
  // Broad individual planks and tarred seams, including the tapered ends.
  for(let i=0;i<48;i++){
   const z=-8+i/3,brk=beam(z+.15)*(.56*sin(i*7.69));
   for(const k of [0,1])grid(o,'Deck',i%7===k?wood3:plank,1,1,(u,v)=>{
    const s=z+.005+.324*v,x0=k?brk+.009:-beam(s),x1=k?beam(s):brk-.009;
    return [x0+u*(x1-x0),0,s]
   })
  }
  grid(o,'Caulking',tar,1,sections.length-1,(u,v,k,j)=>[(u*2-1)*sections[j][1],-.018,sections[j][0]]);
  function cable(name,m,pieces,path,r,facets=5){
   let last=path(0);
   for(let i=1;i<=pieces;i++){const p=path(i/pieces);rod(o,name,m,last,p,r,r,facets);last=p}
  }
  for(const d of [-1,1]){
   for(const z of [-7.53,-6.05,-4.48,-1.99,1.99,4.48,6.15,7.55]){
    const x=d*(beam(z)-.13);
    box(o,wood3,x,.005,z,.195,1.54,.23);
    for(const y of [.64,-.24])box(o,blackIron,x,y,z,.222,.11,.249);
    box(o,bronze,x+d*.118,.64,z,.041,.059,.059)
   }
   for(const direction of [-1,1]){
    const stops=direction>0?[1.99,4.48,6.15,7.55]:[-1.99,-4.48,-6.05,-7.53];
    for(let k=0;k<3;k++){
     const a=stops[k],b=stops[k+1],x=d*(beam(a)-.13),u=d*(beam(b)-.13);
     const rail=box(o,oak,(x+u)/2,.365,(a+b)/2,.12,.197,Math.hypot(x-u,b-a));
     rail.rotation.y=Math.atan2(u-x,b-a);
     cable('Hemp',rope,4,t=>[x+(u-x)*t,.708-.108*sin(pi*t),a+(b-a)*t],.033)
    }
    // A single heavy staple and a length of chain by each landing.
    const x=3.61*d,z=2.22*direction;
    for(let i=0;i<4;i++){
     const a=joint(o,'Mooring ring',x-i*.048*d,.098+(i===0?.15:0),z+.148*i*direction);
     a.rotation.x=i%2?0:1.24;
     grid(a,'Iron shackle',blackIron,9,5,(u,v)=>{
      const r=.092+.023*cos(v*2*pi);return [.75*r*cos(u*2*pi),.023*sin(v*2*pi),1.19*r*sin(u*2*pi)]
     },false,true)
    }
   }
   // Flat stacks at the four corners leave open sight lines across the waist.
   for(const end of [-1,1])for(let j=0;j<5;j++){
    const x=d*(j<3?3.31:3.16),y=j<3?.29:.78,z=end*(3.1+(j<3?j:j-2.5)*.94);
    const a=joint(o,'Levy grain',x,y,z);a.rotation.y=sin(19*j+d)*.19;
    form(a,'Hessian',sail,[[.289,.004,.004],[.261,.31,.22],[.166,.452,.406],[.01,.521,.435],[-.184,.468,.413],[-.279,.339,.295],[-.282,.001,.001]],10,(p,t,k)=>{
     p[2]*=1+.043*cos(t*5);p[1]+=.024*sin(t*3);p[0]+=.058*d*(1-k/4)
    });
    rod(a,'Tied end',sail,[0,.03,0],[-.64*d,.11,0],.026,.099,6);
    rod(a,'Twine',rope,[-.52*d,.082,0],[-.556*d,.096,0],.085,.081,6);
    for(const h of [-1,1])grid(a,'Dyed weave',grey,16,1,(u,v)=>[(v-.5)*.036+h*.057,.303*cos(u*2*pi),.446*sin(u*2*pi)*(1+.55*cos(u*2*pi)**2)])
   }
   for(const z of [-5.8,5.8]){
    const x=d*2.93;
    rod(o,'Bitt',wood3,[x,0,z],[x,.73,z],.129,.126);
    rod(o,'Cross pin',blackIron,[x-.27,.57,z],[x+.27,.57,z],.045);
    cable('Turns',rope,18,t=>[x+.148*sin(t*6*pi),.175+.198*t,z+.148*cos(t*6*pi)],.037)
   }
   rod(o,'Bow braces',tar,[d*2.62,.31,7.36],[d*.14,.494,7.84],.117,.117,6)
  }
  rod(o,'Prow',oak,[0,-.84,7.42],[0,1.04,7.85],.2,.111,7);
  rod(o,'Bow cap',bronze,[0,.935,7.8],[0,1.06,7.85],.141,.113);
  cable('Towline',rope,14,t=>[-.13-t*2.79,.52-.35*sin(pi*t)-.2*t,7.77-1.97*t],.043);
  cable('Coil',rope,30,t=>{const r=.48-.316*t;return [-1.38+r*cos(t*6*pi),.044,6.65+r*sin(t*6*pi)]},.038);
  // The tiller stands opposite a striped peg with an empty, worn coat.
  rod(o,'Rudder stock',tar,[-1.31,-.94,-7.92],[-1.31,1.09,-7.68],.147,.119);
  rod(o,'Tiller',oak,[-1.31,.96,-7.68],[-.51,.89,-5.94],.115,.058,8);
  rod(o,'Grip',leather,[-.68,.905,-6.31],[-.51,.89,-5.94],.077,.069);
  for(const y of [.57,.83,1.02])rod(o,'Band',bronze,[-1.31,y,-7.81+.12*y],[-1.31,y+.057,-7.81+.12*y],.14,.14);
  box(o,wood3,1.18,.975,-6.95,.163,1.95,.161);
  for(const y of [1.03,1.18,1.82])box(o,redWool,1.18,y,-6.95,.178,.076,.174);
  rod(o,'Coat peg',blackIron,[1.18,1.76,-6.95],[1.18,1.85,-6.56],.045);
  const coat=o.coat=joint(o,'The missing man',1.18,1.8,-6.68);
  form(coat,'Wool',grey,[[0,.048,.049],[-.08,.18,.1],[-.207,.285,.132],[-.613,.237,.125],[-.9,.27,.147],[-1.36,.338,.174]],16,(p,a,j)=>{
   p[2]+=.025*cos(a*7);if(j===5)p[1]+=.054*sin(4*a)
  });
  form(coat,'Fur collar',leather,[[-.024,.116,.13],[-.09,.19,.163],[-.213,.307,.155]],12);
  for(const d of [-1,1]){
   rod(coat,'Slack sleeve',grey,[d*.219,-.174,0],[d*.39,-.878,.051],.093,.071,7);
   rod(coat,'Cuff',leather,[d*.38,-.81,.045],[d*.391,-.89,.052],.081,.077,7);
   rod(coat,'Seam',leather,[d*.029,-.185,.158],[d*.072,-1.324,.197],.021,.026,5)
  }
  for(let i=0;i<3;i++)rod(coat,'Clasp',bronze,[-.066,-.29-i*.139,.171],[.066,-.29-i*.139,.171],.014,.014,5);
  consolidate(coat);consolidate(o,[coat]);
  return o
 }
 // Sturgeon, head toward local +Z. The stations follow the lateral line.
 // Each station gives z, half-beam, dorsal height and depth of the belly.
 function sturgeon(){
  const o=root('White Sturgeon'),body=joint(o,'Scutes and fins'),fins=[],barbels=[];
  const back=paint(0xb4c9c6,.24),belly=paint(0xe1dfc5,.22),pearl=paint(0xfff2ce,.44),
   edge=paint(0x588681,.26),membrane=paint(0x91b0ae,.245),iris=paint(0xe4b467,.45);
  const ribs=[[2.94,.027,.027,.038],[2.84,.159,.078,.093],[2.48,.306,.178,.174],[2.19,.38,.265,.237],
   [1.94,.419,.341,.273],[1.66,.466,.385,.312],[1.32,.522,.46,.405],[.86,.558,.523,.493],
   [.47,.55,.54,.51],[0,.518,.517,.486],[-.54,.439,.461,.447],[-1.07,.324,.36,.336],
   [-1.58,.232,.253,.213],[-1.91,.163,.19,.152],[-2.24,.099,.15,.12],[-2.46,.055,.164,.071],[-2.67,.017,.147,-.09]];
  function profile(z){
   const j=Math.max(1,ribs.findIndex(a=>a[0]<=z)),p=ribs[j-1],q=ribs[j],t=(p[0]-z)/(p[0]-q[0]);
   return p.map((v,k)=>v+(q[k]-v)*t)
  }
  function skin(p,a){
   const [z,w,h,d]=p;
   return [w*sin(a),.5*(h-d+(h+d)*cos(a)),z]
  }
  for(const [a,b,m,k] of [[-.52,.52,back,5],[.52,1.79,membrane,6],[-1.79,-.52,membrane,6],[1.79,2*pi-1.79,belly,10]]){
   grid(body,'Skin',m,k,ribs.length-1,(u,v,i,j)=>skin(ribs[j],a+(b-a)*u),true)
  }
  // Five bony scute rows. Each shield rises to a backward-pointing keel.
  function scute(z,a,h,l,width){
   const point=skin(profile(z),a),x=point[0],y=point[1];
   const q=joint(body,'Ivory scute',x,y,z);q.rotation.z=-a;
   grid(q,'Keel',pearl,4,3,(u,v,i,j)=>{
    const t=[.44,.13,-.27,-.66][j],w=[.04,.91,1,.01][j],r=[.015,.39,1,.24][j];
    return [width*(2*u-1)*w,h*r*(1-Math.abs(2*u-1))-.018,l*t]
   },true)
  }
  for(let j=0;j<12;j++)scute(1.37-j*.287,0,.049+.045*sin(pi*j/12),.306,.121-.004*j);
  for(const d of [-1,1]){
   for(let j=0;j<27;j++)scute(1.26-j*.127,d*1.49,.046-.0007*j,.158,.073-.0017*j);
   for(let j=0;j<13;j++)scute(.79-j*.185,d*2.21,.038,.183,.064-.001*j);
   // Gill folds, paired nostrils and recessed bronze-ringed eyes.
   for(let j=0;j<2;j++)grid(body,'Gill seam',j?edge:pearl,1,11,(u,v)=>{
    const a=.58+v*2.1,z=1.53-.205*sin(v*pi)+.041*j+u*(j?.034:.046);
    const p=skin(profile(z),d*a);p[0]+=d*.016;return p
   },d<0);
   const eye=joint(body,'Eye',d*.392,.131,1.956);eye.rotation.y=-d*.24;eye.rotation.z=.32*d;
   oval3(eye,'Lid',edge,0,0,0,.051,.123,.149,10,6);
   oval3(eye,'Iris',iris,d*.031,.001,.009,.044,.09,.092,10,6);
   oval3(eye,'Pupil',pitch,d*.059,0,.016,.043,.069,.068,10,6);
   oval3(eye,'Catchlight',foam,d*.095,.027,.046,.012,.022,.018,6,4);
   for(let j=0;j<2;j++)oval3(body,'Naris',edge,d*(.253+.037*j),.092,2.5-.111*j,.034,.024,.041,6,4);
   // Healed scrapes fan out behind one eye.
   if(d===1)for(let j=0;j<3;j++)grid(body,'Scar',belly,1,6,(u,v)=>{
    const z=.84+j*.127-.41*v+(u-.5)*.041*sin(v*pi),p=skin(profile(z),.385+.78*v);p[0]+=.009;p[1]+=.005;return p
   },true)
  }
  // Fan fins use a curved trailing edge, with narrow rays set into the web.
  function fan(node,tip,base,side){
   const n=tip.length-1;
   grid(node,'Fin membrane',edge,n,3,(u,v,i)=>{
    const b=[base[0]*u,base[1]*u,base[2]*u],f=tip[i];
    return [b[0]+(f[0]-b[0])*v,b[1]+(f[1]-b[1])*v+.026*sin(pi*v),b[2]+(f[2]-b[2])*v]
   },side<0);
   for(let i=0;i<n;i++){
    const k=i/n;
    rod(node,'Rays',i===0?pearl:back,base.map(r=>r*k),tip[i],i?.016:.039,.006,4)
   }
  }
  for(const d of [-1,1]){
   const fin=joint(o,'Pectoral fin',d*.413,-.192,1.14);
   fins.push({d,fin});
   fan(fin,[[d*.882,-.063,-.57],[d*.942,-.088,-.724],[d*.786,-.115,-.779],[d*.617,-.117,-.791],[d*.42,-.096,-.776],[d*.207,-.056,-.736],[0,-.03,-.641]],[0,-.022,-.61],d);
   fan(joint(body,'Pelvic fin',d*.221,-.221,-.908),[[d*.305,-.175,-.398],[d*.366,-.206,-.548],[d*.207,-.143,-.499],[0,0,-.344]],[0,.015,-.32],d)
  }
  fan(joint(body,'Dorsal fin',0,.308,-1.07),[[0,.254,-.515],[0,.319,-.733],[0,.18,-.697],[0,.038,-.727],[0,-.12,-.806]],[0,-.174,-.808],1);
  fan(joint(body,'Anal fin',0,-.207,-1.46),[[0,-.137,-.414],[0,-.187,-.552],[0,-.066,-.487],[0,.071,-.542]],[0,.075,-.51],-1);
  // The upper lobe continues the spine, longer than the ventral lobe.
  const tail=joint(body,'Forked tail',0,.112,-2.241);
  fan(tail,[[0,.522,-.944],[0,.663,-1.224],[0,.497,-1.153],[0,.263,-.969],[0,.062,-.775],[0,-.121,-.584],
   [0,-.283,-.627],[0,-.47,-.716],[0,-.578,-.742],[0,-.539,-.554],[0,-.378,-.257],[0,-.212,-.068]],[0,-.219,-.015],1);
  // A sturgeon's mouth opens beneath the rostrum, behind the barbels.
  const jaw=joint(o,'Lower lip',0,-.254,1.767);
  oval3(o,'Mouth',pitch,0,-.246,2.01,.245,.066,.223,14,6);
  oval3(jaw,'Lip',belly,0,-.034,.192,.253,.071,.23,14,6);
  for(let i=0;i<4;i++){
   const d=i<2?-1:1,k=i===0||i===3?1:.576;
   const w=joint(o,'Barbel',d*.205*k,-.164,2.343+.075*k);barbels.push({d,k,w});
   const path=t=>[d*(.044+.864*k*t*t),-.571*t+.19*t*t+.067*sin(2*pi*t),-.34*t*t+.156*t];
   for(let j=0;j<7;j++)rod(w,'Whisker',pearl,path(j/7),path((j+1)/7),.029-.0036*j,.0254-.0036*j,5);
   consolidate(w)
  }
  for(const {fin} of fins)consolidate(fin);
  consolidate(jaw);consolidate(body);consolidate(o,[jaw,body,...fins.map(f=>f.fin),...barbels.map(f=>f.w)]);
  // Bake the spine wave coefficients once. Rest positions and normals remain
  // immutable, so skinning stays continuous across cuts and slow frames.
  const skinning=[];
  body.traverse(m=>{
   if(!m.isMesh)return;
   const {position:p,normal:n}=m.geometry.attributes,src=p.array.slice(),nr=n.array.slice(),wave=new Float32Array(p.count*4);
   for(let i=0;i<p.count;i++){
    const t=Math.max(0,(1.18-src[3*i+2])/4.65),a=t*4.1,c=cos(a),s=sin(a);
    wave.set([t*t*c,t*t*s,-(2*t*c-4.1*t*t*s)/4.65,-(2*t*s+4.1*t*t*c)/4.65],4*i)
   }
   skinning.push({p,n,src,nr,wave})
  });
  return {o,body,fins,barbels,jaw,skinning}
 }
 function poseFish(rig,time,swim=0,talk=0){
  const strength=.13+.69*swim,sa=strength*sin(time*4.1),ca=strength*cos(time*4.1);
  for(const {p,n,src,nr,wave} of rig.skinning){
   for(let i=0,j=0;i<src.length;i+=3,j+=4){
    const dx=sa*wave[j]-ca*wave[j+1],slope=sa*wave[j+2]-ca*wave[j+3],c=1/Math.sqrt(1+slope*slope),s=c*slope;
    p.array[i]=src[i]*c+dx;p.array[i+2]=src[i+2]-s*src[i];
    n.array[i]=nr[i]*c+nr[i+2]*s;n.array[i+2]=nr[i+2]*c-nr[i]*s
   }
   p.needsUpdate=n.needsUpdate=true
  }
  for(const {d,fin} of rig.fins){
   fin.rotation.z=d*(.08+.136*sin(time*2.57+d*.41)-.23*swim);
   fin.rotation.y=d*(.083*sin(time*2.83)+.18*swim)
  }
  for(const {d,k,w} of rig.barbels){
   w.rotation.x=.69*swim+.09*cos(time*2.2+d*k);
   w.rotation.z=d*(.075*sin(time*2.64+k*3)-.167*swim)
  }
  rig.jaw.rotation.x=.059+.036*sin(time*2.3)+.36*talk
 }

 function place(o,x,y,s){o.position.set(x,y,-s);render(o)}
 const piles=[[9,-1.3],[16,.8],[25,-1],[32,1.35],[40,-1.1]];
 function planks(o,w,len){
  const count=Math.ceil(len/.43);
  for(let i=0;i<count;i++)box(o,i%4?wood3:oak,0,-.13,-len*.5+(i+.5)*len/count,w,.26,len/count-.008);
  for(const d of [-1,1])for(let i=0;i<len;i+=3.3)post(o,d*(w/2-.14),-len/2+i,.67)
 }
 function yard(){
  const o=root('Timber yard');planks(o,14.8,16);
  for(const d of [-1,1]){
   for(let i=0;i<7;i++){
    const x=d*(6.87-.31*(i%3)),y=.21+.39*Math.floor(i/3);
    rod(o,'Stripped log',i%3?oak:wood3,[x,y,-4],[x,y,4],.21,.197,9)
   }
   lamp(o,d*6.88,2.46,5.48);
   for(const j of [-1,1])box(o,oak,d*6.89,1.22,5.46+j*.14,.128,2.44,.168)
  }
  for(let i=0;i<6;i++)box(o,wood3,-4.33+i*.38,1,-7.74,.37,2,.093);
  const wagon=joint(o,"Cart",-5,0,5);cart(wagon);consolidate(o);return o
 }
 function spring(c,p){
  const o=c.spring??=root('Watchtower seep');
  if(!o.children.length){
   for(let j=0;j<10;j++){
    const a=j*pi/9;
    oval3(o,'Stones',stone3,2.1*cos(a),.34+sin(a)*1.49,-.44,.69,.68,.64,8,5)
   }
   oval3(o,'Source',pitch,0,.37,-.44,1.98,1.37,.28);
   for(let j=0;j<6;j++)rod(o,'Pool',j%2?verdigris:pitch,[0,.108,.22+j*.19],[0,.12,.23+j*.19],1.28-j*.11,1.18-j*.11);
   consolidate(o)
  }
  const y=floorLevel(p.x,p.s);
  place(o,p.x+3.1,y,p.s);
  const fry=c.fry??=root('White fry');
  if(!fry.children.length)oval3(fry,'Silver',foam,0,0,0,.033,.035,.12,6,4);
  for(let i=0;i<9;i++)place(fry,p.x+3.1+.53*sin(now*2+i),y+.18+.12*sin(now*3+i)**2,p.s-.38-(now+i*.39)%1.1)
 }
 function field(c,p,r,g,dt){
  const near=a=>distance(a,player)<(touch?37:58);
  if(near(p.yard))place(c.yard??=yard(),p.yard.x,9,p.yard.s);
  if(near(p.deck)&&!r.rescued){
   const o=c.ship??=barge();o.coat.rotation.z=.05*sin(now*2);place(o,p.deck.x,9.07,p.deck.s);
   if(r.step==='crossing'){
    o.coat.rotation.z=.14*sin(now*2.3);
    const eddy=c.eddy??=root('Current');
    if(!eddy.children.length){
     for(let j=0;j<27;j++)box(eddy,j%4?foam:verdigris,4.44+.6*sin(j*5),0,j*.53-7,.15,.044,.51);
     consolidate(eddy)
    }
    place(eddy,p.deck.x,8.39,p.deck.s-(now*2%1.5));
    const d=c.pilot??=RiverfolkRig.citizen(5,'keeper');
    RiverfolkRig.animate(d,now,.2,0,now,'carry',0);d.root.rotation.y=pi;place(d.root,p.deck.x-1.25,9.07,p.deck.s+6.07)
   }
   if(r.step==='roofGuard'){
    if(!c.roof){const g=c.roof=root('Loading platform');planks(g,8,16);consolidate(g)}
    place(c.roof,p.deck.x,13.7,p.deck.s)
   }
  }
  if(near(p.pool)&&r.rescued){
   const f=c.fish??=sturgeon();poseFish(f,now,.14,0);f.o.rotation.y=-pi/2;f.o.rotation.x=-.14;place(f.o,p.pool.x+3.9,8.16+.06*sin(now),p.pool.s)
  }
  if(near(p.ferry)){
   const f=c.ferryWoman??=RiverfolkRig.citizen(3,'porter');RiverfolkRig.animate(f,now,0,0,0,'idle');f.root.rotation.y=1.7;place(f.root,p.ferry.x-.51,9,p.ferry.s+.77)
  }
  if(g||r.rescued&&near(p.yard)){
   const dog=c.dog??=hound(),m=g?.mode;
   const run=m==='charge'?1:0,attack=m==='charge'||m==='sweep'||m==='bite'?Math.sin(pi*Math.min(1,g.clock/.69)):0;
   poseHound(dog,now,run,attack,!g?1:m==='crouch'?.38:0,!g?1:0);
   dog.o.rotation.y=pi+(g?.angle||0)+(m==='sweep'?sin(pi*g.clock/.68)*1.3:0);
   place(dog.o,g?.x??p.yard.x-4.7,9,g?.s??p.yard.s-4.7);
   if(g?.round===1){
    const pool=c.poolShade??=root('Cast shadow');
    if(!pool.children.length)oval3(pool,'Second shadow',pitch,0,0,0,.59,.036,1.54);
    pool.rotation.y=g.angle;place(pool,g.x-1.25*sin(g.angle),9.03,g.s+1.25*cos(g.angle))
   }
   if(g?.shade){
    const a=g.shade,b=c.shade??=hound(true);poseHound(b,now,.95,0,0,0);
    b.o.rotation.y=pi+a.angle;b.o.scale.set(1,.64,1);place(b.o,a.x,9.02,a.s)
   }
   if(g?.sun){
    const sunlight=c.sun??=root('Light through the fence');
    if(!sunlight.children.length)for(let i=-2;i<=2;i++)box(sunlight,paint(0xedd99f),i*.32,.014,0,.25,.022,11);
    sunlight.rotation.y=.58;place(sunlight,p.yard.x,9.033,p.yard.s)
   }
   if(g?.wash){
    const z=c.wash??=root('River wash');
    if(!z.children.length){for(let i=0;i<30;i++)box(z,i%4?verdigris:foam,sin(i*2)*5,.018,i*.35-5,1.6,.026,.15);consolidate(z)}
    place(z,p.yard.x,9.04,p.yard.s+1.6*sin(now*2))
   }
  }
  if(!combat||!enemies.some(a=>a.levy))return;
  for(const a of enemies)if(a.hp>0&&a.levy){
   const height=floorLevel(a.x,a.s);
   if(a.shield){
    const z=c.shield??=root('Royal shield');
    if(!z.children.length){rod(z,'Hide',oak,[.31,1,.29],[.31,1,.38],.461);rod(z,'Boss',bronze,[.31,1,.38],[.31,1,.5],.14,.12)}
    z.rotation.y=pi+a.angle;place(z,a.x,height,a.s)
   }
   if(a.archer){
    const z=c.bow??=root('Watch bow');
    if(!z.children.length){
     for(let i=0;i<8;i++)rod(z,'Yew',oak,[-.32,.5+.16*i,.32+.29*sin(i*pi/8)],[-.32,.66+.16*i,.32+.29*sin((i+1)*pi/8)],.022);
     rod(z,'String',rope,[-.32,.5,.32],[-.32,1.78,.32],.007)
    }
    z.rotation.y=pi+a.angle;place(z,a.x,height,a.s);
    if(a.fly>0){
     const k=1-a.fly/.44,v=c.bolt??=root('Arrow');if(!v.children.length)rod(v,'Shaft',foam,[0,0,-.37],[0,0,.37],.027);
     v.rotation.y=pi+a.angle;place(v,a.x+(a.aim.x-a.x)*k,height+1.3-.4*k,a.s+(a.aim.s-a.s)*k)
    }
   }
  }
 }
 function oven(o){
  const fire=paint(0xe77635);
  for(let j=0;j<3;j++)rod(o,'Stone hearth',stone3,[0,.14*j,0],[0,.14*j+.14,0],.68-j*.02,.66-j*.02,12);
  oval3(o,'Shared bread oven',stone3,0,.39,0,.63,.59,.61,14,7);
  rod(o,'Blackened vent',stone3,[0,.74,-.17],[0,1.63,-.17],.23,.164,8);
  oval3(o,'Soot',pitch,0,.43,.54,.36,.275,.094);
  box(o,wood3,0,.19,.65,.79,.082,.33);
  for(let j=-2;j<=2;j++)rod(o,'Coal',fire,[j*.097,.28,.63],[j*.07,.4+.083*cos(j*3),.62],.066,.01,6);
  for(let j=0;j<4;j++)oval3(o,'Queue token',stone3,-.29+j*.18,.26,.73,.058,.04,.04)
 }
 function cart(o){
  box(o,wood3,0,.37,0,1.43,.21,.67);
  for(const d of [-1,1]){
   rod(o,'Wheel',oak,[0,.26,d*.37],[0,.26,d*.46],.26,.26,12);
   rod(o,'Handle',wood3,[-1.56,.53,d*.27],[.65,.37,d*.27],.046)
  }
  for(let i=-1;i<=1;i++)oval3(o,'Sack',rope,i*.36,.631,0,.19,.22,.32)
 }
 function toy(o){
  oval3(o,'Chestnut hull',oak,0,.075,0,.27,.08,.114);
  rod(o,'Mast',wood3,[0,.084,0],[0,.486,0],.018,.012,5);
  for(let j=0;j<5;j++)box(o,paint(0xc6d3c4),.096-.016*j,.19+j*.047,0,.184-j*.032,.047,.026)
 }
 function village(c,r,done,phase){
  const blue=paint(0x417aa2),clay=paint(0x924f38),flax=paint(0xae9a70);
  function object(key,x,s,build,dy=0,water=false){
   const a=1220+x,b=512+s;
   if(Math.hypot(player.x-a,player.s-b)>(touch?22:34))return;
   let o=c[key];
   if(!o){o=root(key);build(o);consolidate(o);c[key]=o}
   place(o,a,(water?8.32:floorLevel(a,b))+dy,b)
  }
  object('One hearth',.95,12.54,oven);
  object('Cooking pots',1.07,11.8,o=>{
   for(let i=0;i<3;i++){
    oval3(o,'Patchwork pot',i===1?blue:clay,0,.19,i*.52,.23,.195,.23);
    rod(o,'Lid',wood3,[0,.362,i*.52],[0,.4,i*.52],.21)
   }
  });
  if(r.rescued&&!done(r,7))object('Cart',-5.17,-18.7,cart);
  if(!r.metGoga)return;
  const skiff=(o)=>{
   for(const d of [-1,1])box(o,wood3,0,.29,d*.71,4.12,.52,.101);
   for(let j=-6;j<=6;j++)box(o,j%2?oak:wood3,j*.314,.12,0,.301,.139,1.411)
  };
  object('Freight',-31.86,-20.82,skiff,.025*sin(now),true);
  if(!phase(r,5))object('Stored wood',-32,-20.82,o=>{
   for(let j=0;j<12;j++)rod(o,'Split log',j%3?wood3:oak,[-1.51,.3+.182*(j>>2),-.37+.21*(j%4)],[1.31,.3+.182*(j>>2),-.37+.21*(j%4)],.104)
  },.025*sin(now),true);
  if(done(r,0))object('Nursery trap',-17.41,10.75,o=>{
   for(let k=0;k<17;k++)rod(o,'Wicker',rope,[.08*k,0,0],[.08*k,.43,.13*sin(k)],.03,.024,5)
  },-.04,true);
  if(done(r,1))object('Bowls',-6.82,28.24,o=>{
   for(let k=0;k<3;k++)rod(o,'Empty bowl',clay,[k*.54,.01,0],[k*.54,.18,0],.108,.21,7);
   for(let k=-4;k<=4;k++)box(o,wood3,k*.494,2.29,.17,.484,.104,1.43).rotation.x=.41
  });
  if(done(r,2))object('Place at the oven',-.95,11.65,o=>{
   box(o,oak,0,.44,0,.41,.075,.41);
   for(const j of [-1,1])box(o,wood3,j*.171,.212,0,.05,.424,.39);
   rod(o,'Bowl',clay,[0,.49,0],[0,.61,0],.091,.165,9)
  });
  if(done(r,3))object('Dispatch',r.reader==='elders'?-41.4:-32,r.reader==='elders'?37:-14,o=>{
   box(o,wood3,0,.65,0,.17,1.3,.139);
   box(o,flax,0,1,.079,.38,.46,.015);
   for(let i=0;i<7;i++)box(o,blackIron,0,1.115-i*.047,.089,.24-.09*sin(i),.017,.012);
   box(o,red,.113,.831,.097,.066,.061,.02)
  });
  if(phase(r,4))for(let i=1;i<=3;i++){
   const a=riverTales.paths[4][i].p;
   if(i===3&&done(r,4)||!done(r,4)&&phase(r,4)===i)object('Blue pennant'+i,a.x-1220,a.s-512,o=>{
    box(o,oak,0,.64,0,.053,1.28,.05);
    for(let k=0;k<5;k++)box(o,blue,.032+k*.065,1.076,.055*sin(k),.072,.244-k*.037,.043)
   })
  }
  if(phase(r,4)===3||done(r,4)&&r.silent)object('Boat',done(r,4)?-25+sin(now*.47): -8,done(r,4)?15:-3.12,toy,.019*sin(3*now),true);
  if(r.silent){
   for(let i=0;i<6;i++)object('Shoal',-10+.48*sin(now+i),-30.1-((now+i)%6),o=>oval3(o,'Fry',steel,0,0,0,.042,.037,.116,5,3),.011,true)
  }
  if(r.visits?.[7])for(const x of [-31,-36])object('Spring harvest'+x,x,-2.69,o=>{
   for(let j=0;j<9;j++)oval3(o,'Apple',j%2?red:green,(j-4)*.195,1.07,.044*cos(j),.1,.11,.089,6,3)
  })
 }
 return {field,boots,village,oven,toy,cart,barge,sturgeon,poseFish,hound,poseHound,yard,planks,consolidate,piles,spring}
})();
