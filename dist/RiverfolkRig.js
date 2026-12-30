/* Sector 2 · riverfolk. Upright river otters, measured in metres, facing +Z.
 * The renderer gets one atlas, shared between WebGL and the software path.
 * Each articulation is a single draw, including its clothing and jewellery. */
const RiverfolkRig=(()=>{
 const {sin,cos,PI,abs,max,min,sqrt,acos,atan2,hypot}=Math,tau=PI*2;
 const clamp01=x=>min(1,max(0,x));
 const dyes={
  bark:0x68412e,otter:0x65402f,umber:0x563327,honey:0x855739,
  sand:0xb3835e,silk:0xcdab85,cream:0xe2c49e,ear:0x925345,
  nose:0x2c1a17,eye:0x170e0c,iris:0x925123,spark:0xfff3cc,
  linen:0x988569,flax:0x867762,charcoal:0x3a3536,hem:0x6b4338,
  madder:0x612e27,indigo:0x404353,moss:0x505541,earth:0x78503c,
  teal:0x35504b,plum:0x58404a,blue:0x364c55,ocre:0x907047,
  belt:0x60301d,strap:0x8e5132,wood:0x905837,iron:0x536067,
  bronze:0x977044,gilt:0xb49361,stone:0x547b72,ruby:0xb63627,
  wicker:0x956538,rim:0xbc8849,grape:0x513367,bloom:0x796094,
  vine:0x789040,leaf:0xb0ae48,bread:0xd3954e,amber:0xffb34f
 };
 const M={},key='riverfolkFibre',tex=ink(key,0,0,511,511,.04);
 function atlas(){
  if(M.otter)return;
  const pixels=new Uint32Array(512*512),byte=x=>min(255,max(0,x+.5))|0;
  let seed=16183,id=0;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)-.5;
  for(const name in dyes){
   const x0=64*(id%8),y0=64*(id>>3);
   M[name]=ink(key,x0+7,y0+7,x0+56,y0+56);
   for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const u=x-7,v=y-7,noise=rnd(),thread=((x^y)&1?1:-1);
    let color=dyes[name],k=1+noise*.07;
    if(id<8){
     const strand=x+.072*y+.97*sin(.15*y+.31*x)+.49*cos(.25*y);
     k+=.09*sin(2.1*strand)+.07*sin(5.8*strand+.09*y)+.09*noise+.044*sin(x*.46+y*.073);
     const lock=strand+.51*sin(.32*x-.074*y)+.06*y;
     k+=.14-.32*(y/63)+.185*sin(2.71*lock)+.19*max(0,cos(lock*1.72))**8
    }else if(id>=12&&id<24){
     const row=Math.abs(v-40),dx=Math.abs(((u+16)%16)-8),diamond=row+.65*dx;
     if(id>=15&&(row===7||row===9||row===0&&dx===0||diamond>3.4&&diamond<4.9))
      k+=.21+.21*noise;
     k-=.22*(y/64)**3+.093*cos(.23*x-.37*y)*sin(.36*x+.04*y);
     if(id>=15&&row<7&&diamond>5)k-=.26;
     k+=thread*.055+.04*sin(x*1.74)+.045*sin(y*2.8)+noise*.09;
    }else if(name==='wicker'){
     const r=y%4,a=PI*(x+((y>>2)&1)*4)/4;
     k+=.11*cos(a)+.11*sin(PI*r/2)-(r===3?.23:0)-.14*max(0,sin(a))**6
    }else if(name==='wood'||name==='rim')k+=.11*sin(x*2.6+y*.29)+noise*.18;
    else if(id>=28&&id<32)k+=.15*sin(.48*x+.33*y);
    pixels[(y0+y)*512+x0+x]=byte((color>>16)*k)|byte((color>>8&255)*k)<<8|byte((color&255)*k)<<16|0xff000000
   }
   id++
  }
  atlasSize[key]=[512,512];textures[key]={w:512,h:512,data:pixels}
 }
 // Source meshes already encode their swatches in UV. Merge by atlas,
 // retaining only a second, lower-density geometry for distant crowds.
 const cache=new Map();
 function part(g,id,build){
  if(cache.has(id)){g.add(cache.get(id).clone());return}
  const tmp=joint(null,id);build(tmp);
  tmp.traverse(o=>{if(o.isMesh)o.userData.ink=tex});
  const mesh=bakeScenery(tmp).children[0];
  mesh.name=id;
  const remove=[];
  tmp.traverse(o=>{
   if(!o.isMesh)return;
   if(o.name==='thread')remove.push(o);
   else o.geometry=simplifyFigure(o,2)||o.geometry
  });
  for(const o of remove)o.removeFromParent();
  const far=bakeScenery(tmp).children[0];
  if(far&&far.geometry.index.count<mesh.geometry.index.count)mesh.userData.distantGeometry=far.geometry;
  mesh.removeFromParent();
  // Three's clone serialises userData, so keep BufferGeometry references
  // out of the source object's userData when cloning.
  const template=mesh;cache.set(id,{clone(){
   const p=new T.Mesh(template.geometry,template.material);p.name=id;
   p.userData={...template.userData};return p
  }});
  g.add(mesh)
 }
 const blob=(g,m,x,y,z,w,h=w,d=w,n=9,r=5)=>oval3(g,'detail',m,x,y,z,w,h,d,n,r);
 const bar=(g,m,a,b,r,R=r,k=6)=>rod(g,'binding',m,a,b,r,R,k);
 // Delicate hair, hems and tendrils use only two faces per section.
 function tuft(g,m,a,b,w,curve=0){
  return grid(g,'thread',m,1,2,(u,v)=>{
   const width=(u-.5)*(1-v)*w;
   return [a[0]+(b[0]-a[0])*v+width,a[1]+(b[1]-a[1])*v+curve*v*(1-v),a[2]+(b[2]-a[2])*v]
  })
 }
 function skull(g,P){
  const {fur,light}=P;
  form(g,'Crown',fur,[[.262,.008,.01,.005],[.248,.08,.093,.013],[.211,.129,.143,.025],
   [.157,.145,.173,.038],[.115,.14,.177,.047],[.068,.119,.144,.052],[.025,.094,.12,.03],[-.067,.111,.106],[-.16,.123,.116]],22);
  form(g,'Nape',fur,[[.207,.065,.073,-.027],[.16,.127,.103,-.029],[.085,.132,.108,-.035],[.008,.122,.093,-.041],[-.069,.103,.083,-.047],[-.143,.098,.065,-.016]],18);
  form(g,'Throat',light,[[.123,.059,.041,.155],[.076,.107,.081,.134],[.034,.11,.085,.082],
   [-.05,.078,.066,.063],[-.164,.064,.055,.05]],16);
  for(const k of [-1,1]){
   blob(g,light,.078*k,.085,.124,.051,.041,.084,11,6);
   blob(g,M.silk,.044*k,.102,.202,.062,.046,.057,12,6);
   blob(g,M.cream,.038*k,.087,.229,.046,.026,.031,9);
   // Dark tear line, pale split cheek, and the three small river
   // markings beneath the eyes are shared by each of the families.
   blob(g,M.umber,.086*k,.159,.157,.041,.035,.026,10,5);
   for(let j=0;j<10;j++){
    const y=.159-.006*j;
    tuft(g,j<2?M.umber:j%3?light:M.cream,[.069*k,y,.204+j*.004],[k*(.145+.009*sin(j)),y-.045-.007*sin(j),.104+.005*j],.026,.017)
   }
   for(let j=0;j<3;j++)blob(g,M.cream,k*(.098+.011*j),.15-.004*j,.186-.011*j,.004,.005,.003,5,3);
   const ear=joint(g,'Rounded ear',.137*k,.198,-.017);
   ear.rotation.y=.91*k;
   blob(ear,fur,0,0,0,.04,.046,.02);
   blob(ear,M.honey,0,0,.011,.031,.036,.014);
   blob(ear,M.umber,0,0,.019,.022,.026,.01);
   blob(ear,M.ear,-k*.005,-.008,.025,.012,.016,.006);
   // Fine sweeps of guard fur overlap the nape and cheek, behind the pinna.
   for(let i=0;i<9;i++){
    const y=.216-i*.023,rad=.083+.049*sin((i+.36)*PI/9);
    grid(g,'thread',i%4===0?M.bark:fur,3,4,(u,v)=>{
     const spread=(u-.5)*.054*(1-v*v);
     return [k*(rad+.007*sin(v*PI)-.023*v*v+.007*sin(PI*u)),
      y+spread-.014*v-.072*v*v,-.01-.141*v+.014*sin(i*4)*v]
    },k>0);
    tuft(g,i%3?fur:M.honey,[rad*k,y,-.042],[(rad-.008)*k,y-.081,-.153],.017,.02);
    tuft(g,light,[.075*k,.061-.009*i,.179-.008*i],[.111*k,-.034-.009*i,.105-.009*i],.021,.026)
   }
   const brow=blob(g,M.honey,.078*k,.193,.145,.042,.013,.022,9);
   brow.geometry.translate(-k*.078,-.193,-.145);brow.position.set(k*.078,.193,.145);brow.rotation.set(0,.54*k,.16*k);
   for(let i=0;i<5;i++){
    const y=.112-i*.005,x=.075*k,z=.235-.002*i;
    const end=[k*(.254-.008*i),y+.04-.021*i,.224+.009*i];
    grid(g,'thread',M.cream,1,3,(u,v)=>[x+(end[0]-x)*v,y+(end[1]-y)*v+.026*v*(1-v)+(u-.5)*.0034*(1-.9*v),z+(end[2]-z)*v+.087*v*(1-v)])
   }
   for(let i=0;i<3;i++)blob(g,M.umber,k*(.038+.013*i),.111+.005*(i%2),.258-.003*i,.0032,.0025,.0028,5,3)
  }
  blob(g,M.honey,0,.147,.185,.071,.038,.055);
  blob(g,M.nose,0,.132,.245,.046,.028,.027,12,7);
  for(let side of [-1,1])blob(g,M.eye,.022*side,.126,.268,.009,.004,.005,6,4);
  blob(g,M.sand,0,.148,.258,.012,.003,.004,6,3)
 }
 function eyes(g){
  for(const k of [-1,1]){
   const socket=joint(g,'Eye',.085*k,0,.171);
   socket.rotation.y=k*.61;
   blob(socket,M.umber,0,0,0,.035,.029,.022);
   blob(socket,M.iris,0,0,.01,.027,.026,.02);
   blob(socket,M.eye,-k*.003,.002,.018,.021,.021,.016,12,6);
   blob(socket,M.spark,-.008,.011,.033,.006,.006,.004,6,4)
  }
 }
 function cloak(g,P){
  const {cloth}=P;
  // Split front and asymmetrical shoulders leave the hands free.
  function drape(u,v){
   const angle=(2*u-1)*(PI-.077-.5*v);
   const pleat=.011*sin(11*angle+.6*v)+.007*sin(7*angle-v);
   const spread=sin(min(1,v*2.3)*PI*.5);
   const r=.147+.15*spread+pleat+.02*v;
   let y=.511-.19*spread-v*(.178+.16*abs(sin(angle))-.083*cos(angle)+.084*sin(angle));
   return [sin(angle)*r,y,-cos(angle)*(.171+.055*spread+pleat+.043*v)+.015]
  }
  grid(g,'folded mantle',cloth,36,8,(u,v)=>[...drape(u,v),u,v],true);
  grid(g,'Embroidered shoulder seam',M.ocre,36,2,(u,v)=>{
   const p=drape(u,.229+.028*v+.02*sin(u*14));
   return [p[0]*1.016,p[1]+.002,p[2]*1.016,u,.01+.2*v]
  },true);
  for(let i=0;i<35;i++){
   const p=drape((i+.52)/35,1);
   tuft(g,i%3?M.flax:cloth,p,[p[0]+.012*sin(i*2),p[1]-.042-.024*cos(i),p[2]],.011)
  }
  // Gathered collar and brooch.
  form(g,'Wool',cloth,[[.542,.104,.11,.012],[.51,.135,.142,.015],[.468,.188,.179,.009],[.414,.209,.202,.02],[.364,.178,.184,.047]],22,
   (p,a)=>{p[1]+=.016*sin(3*a)-.03*cos(a);p[3]=.5+a/tau});
  blob(g,M.bronze,-.064,.358,.224,.048,.05,.016,14,6);
  blob(g,M.gilt,-.064,.358,.233,.04,.041,.014,12,6);
  blob(g,M.umber,-.064,.358,.242,.031,.032,.011);
  blob(g,M.stone,-.064,.358,.252,.019,.02,.009);
  for(let i=0;i<8;i++)blob(g,M.gilt,-.064+.026*cos(i*PI*.25),.358+.026*sin(i*PI*.25),.251,.0045,.005,.004,5,3)
 }
 function skirt(g,P){
  // Undyed flax under the wrap, gathered into a leather and woven belt.
  form(g,'Linen',P.linen,[[.132,.175,.162,.02],[.09,.2,.185,.022],[0,.222,.203,.016],
   [-.15,.24,.251,.037],[-.264,.253,.29,.042]],28,(p,a,j,u)=>{
    const fold=.014*cos(14*a+.74*p[1])+.009*sin(7*a+1.5*p[1]);
    p[0]+=fold*sin(a);p[2]+=fold*cos(a);p[3]=u;
    if(j===4)p[1]+=.013*sin(a*6)+.023*cos(a)
   });
  for(let i=0;i<49;i++){
   const a=tau*i/49,x=.25*sin(a),z=.042+.29*cos(a),y=-.259+.013*sin(a*6)+.023*cos(a);
   tuft(g,i%3?P.linen:M.flax,[x,y+.017,z],[x*1.036,y-.022+.011*cos(i*2),z*1.04],.018)
  }
  for(let k of [-1,1]){
   grid(g,'Sash ends',P.sash,5,6,(u,v)=>[.047*k+.082*(u-.5)+v*.053*k,.136-v*(k===1?.344:.301),.22+.118*v+.008*sin(v*10+u*3)]);
  }
 }
 function tunic(g,P,role){
  form(g,'Tunic',P.linen,[[.465,.121,.11],[.419,.206,.136],[.326,.214,.178,.018],
   [.201,.184,.169,.021],[.159,.173,.159,.019],[.085,.184,.178,.025]],22);
  form(g,'Belt',M.belt,[[.194,.201,.183,.019],[.162,.194,.181,.019],[.122,.205,.193,.02]],20);
  form(g,'Braid',P.sash,[[.174,.201,.187,.021],[.129,.21,.194,.022]],24,(p,a,j,u)=>{p[3]=u;p[4]=.64+.33*j});
  blob(g,M.bronze,0,.153,.226,.041,.036,.011);
  blob(g,P.cloth,0,.153,.234,.029,.024,.009);
  if(['herbalist','grapes','keeper','fisher'].includes(role))cloak(g,P);
  else form(g,'Soft cowl',P.cloth,[[.544,.112,.127],[.488,.22,.163],[.406,.261,.192],[.359,.237,.193]],16);
  workwear(g,role,P.cloth,P.sash,true,true);
  if(role==='grapes'){
   hamper(g,true);
   for(let k of [-1,1]){
    const loop=[[.179*k,.144,-.301],[.24*k,.14,.01],[.128*k,.275,.214],[.115*k,.407,.195],[.148*k,.481,.023],[.17*k,.412,-.324]];
    for(let j=1;j<loop.length;j++)bar(g,M.strap,loop[j-1],loop[j],.021)
   }
  }else if(role==='trader')hamper(g,false);
 }
 function hamper(g,pack){
  const b=joint(g,'Split willow',0,pack?.421:.222,pack?-.405:.411);
  if(pack)b.rotation.x=-.11;
  else b.scale.set(.84,.49,.77);
  form(b,'Basket',M.wicker,[[0,.21,.171],[-.12,.204,.164],[-.359,.164,.132],[-.406,.13,.101],[-.41,.002,.002]],24,
   (p,a,j,u)=>{p[3]=u});
  for(let i=0;i<12;i++){
   const a=tau*i/12;
   bar(b,M.wicker,[.157*sin(a),-.368,.129*cos(a)],[.209*sin(a),0,.17*cos(a)],.007,.006,5)
  }
  for(let y of [0,-.044,-.375]){
   const w=y<-.3?.162:.21;
   form(b,'Braiding',M.rim,[[y+.008,w-.013,w*.8-.012],[y,w+.009,w*.81+.009],[y-.014,w,w*.81]],24)
  }
  blob(b,M.vine,0,-.009,0,.204,.044,.168,16,5);
  for(let i=0;i<5;i++){
   const a=i*2.4,r=.069*sqrt(i),x=r*sin(a),z=.79*r*cos(a);
   if(pack){
    for(let j=0;j<9;j++){
     const p=j*2.4,d=.018*sqrt(j);
     blob(b,j%3?M.grape:M.bloom,x+d*sin(p),.105-.007*j-.3*r,z+d*cos(p),.028,.032,.028,6,4)
    }
   }else blob(b,i%2?M.bread:M.ruby,x,.042,z,.063,.106,.057);
   const tip=[x*1.53,.166+.05*sin(2*i),z*1.4];
   bar(b,M.wood,[x,.015,z],tip,.006,.004,5);
   for(let k of [-1,1])grid(b,'Leaves',i%2?M.vine:M.leaf,2,4,(u,v)=>[
    tip[0]+.062*sin(PI*v)*(2*u-1)*cos(a)+k*.096*v*sin(a),
    tip[1]-.097*v*v+.032*sin(PI*v)*(1-abs(u-.5)),
    tip[2]-.062*sin(PI*v)*(2*u-1)*sin(a)+k*.096*v*cos(a)])
  }
 }
 function paw(g,fur,hand){
  const p=joint(g,'Paw',0,hand?-.224:0,0);
  if(hand){p.rotation.x=1.57;p.scale.set(.79,.91,.64)}
  blob(p,fur,0,-.01,.026,.056,.043,.083,10,5);
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.027,z=.114-.016*abs(i-1.5);
   blob(p,M.umber,x,-.031,z,.019,.024,.043,7,4);
   bar(p,M.nose,[x,-.032,z+.03],[x,-.042,z+.059],.009,.001,5)
  }
 }
 function tool(g,role){
  const a=joint(g,'Craft',0,-.266,0);
  switch(role){
   case 'herbalist':
    for(let i=0;i<10;i++){
     const q=i*2.39,d=.013*sqrt(i),x=d*sin(q),z=d*cos(q);
     bar(a,M.vine,[0,0,.045],[x,.009,-.157],.003,.002,4);
     for(let j=1;j<4;j++)tuft(a,i%3?M.leaf:M.vine,[x*j/4,0,-j*.033],[x*2,.044*cos(q*j),-.102-j*.033],.031,.023);
     if(i%3===0)blob(a,M.bloom,x,0,-.145,.012,.011,.041,6,4)
    }
    break;
   case 'carver':
    bar(a,M.wood,[0,0,.151],[0,0,-.03],.021,.017);
    bar(a,M.iron,[0,0,-.03],[0,-.026,-.11],.014,.021,4);
    break;
   case 'weaver':
    bar(a,M.wood,[0,0,.108],[0,0,-.176],.01,.004);
    blob(a,M.madder,0,0,-.049,.032,.032,.071);
    blob(a,M.bronze,0,0,-.117,.047,.047,.012);
    break;
   case 'keeper':
    bar(a,M.wood,[0,0,-.12],[0,0,.232],.016,.012);
    blob(a,M.bronze,0,0,.216,.024,.024,.015);
    blob(a,M.amber,0,0,.251,.034,.034,.051);
    for(let k of [-1,1])bar(a,M.bronze,[0,0,.217],[k*.048,0,.307],.014,.002);
    break;
   case 'fisher':
    for(let i=0;i<3;i++){
     grid(a,'Creel line',M.wicker,14,5,(u,v)=>[(.077+.007*sin(tau*v))*sin(tau*u),i*.014+.008*cos(tau*v),.125*(cos(tau*u)-1)+.007*sin(tau*v)*cos(tau*u)])
    }
  }
 }
 const patterns={
  grapes:['madder','indigo','otter','linen'],herbalist:['indigo','madder','bark','linen'],
  carver:['moss','hem','umber','flax'],fisher:['hem','teal','otter','flax'],
  trader:['plum','ocre','honey','linen'],weaver:['teal','earth','otter','linen'],
  keeper:['blue','ocre','umber','flax']
 };
 function make(role='keeper',index=0){
  atlas();
  const [cloth,sash,coat,linen]=patterns[role]||patterns.keeper;
  const fur=M[coat],P={cloth:M[cloth],sash:M[sash],light:coat==='umber'?M.sand:M.silk,fur,linen:M[linen]};
  const root=joint(null,'Riverfolk · '+role),hip=joint(root,'Pelvis',0,.622),chest=joint(hip,'Spine');
  const head=joint(chest,'Head',0,.556,.031),blink=joint(head,'Lids',0,.166),jaw=joint(head,'Jaw',0,.072,.162);
  const limbs=[],tail=[],skirtNode=joint(hip,'Skirt pivot');
  part(skirtNode,'Skirt · '+sash+linen,g=>skirt(g,P));
  part(chest,'Mantle · '+role,g=>tunic(g,P,role));
  part(head,'Mask · '+coat,g=>skull(g,P));
  part(blink,'Eyes',eyes);
  part(jaw,'Jaw',g=>{
   blob(g,M.nose,0,-.001,.044,.067,.016,.042);
   blob(g,M.silk,0,-.016,.034,.071,.028,.056)
  });
  for(const k of [-1,1]){
   const arm=joint(chest,'Shoulder',k*.218,.398,.041),elbow=joint(arm,'Elbow',0,-.271);
   const thigh=joint(hip,'Thigh',k*.091,0),shin=joint(thigh,'Knee',0,-.292),foot=joint(shin,'Ankle',0,-.292);
   part(arm,'Sleeve · '+linen,g=>{
    form(g,'Sleeve',P.linen,[[.057,.026,.034],[.031,.074,.071],[-.091,.087,.089],[-.21,.075,.073],[-.227,.083,.079],[-.249,.062,.064]],14);
    form(g,'Woven cuff',M.hem,[[-.216,.084,.082],[-.247,.078,.079],[-.264,.072,.07]],14)
   });
   const occupation=k>0?role:'free';
   part(elbow,'Forearm · '+coat+' · '+occupation,g=>{
    form(g,'Forearm',fur,[[.061,.043,.044],[0,.069,.066],[-.068,.068,.062],[-.18,.047,.049],[-.245,.038,.036]],14);
    form(g,'Bangle',M.bronze,[[-.174,.052,.053],[-.191,.051,.052]],12);
    paw(g,fur,true);if(k>0)tool(g,role)
   });
   part(thigh,'Breeches',g=>blob(g,M.charcoal,0,-.139,0,.094,.199,.096,12,7));
   part(shin,'Shank · '+coat,g=>{
    form(g,'Shank',fur,[[.062,.047,.064],[.02,.087,.085],[-.109,.075,.073,-.03],[-.202,.049,.061,-.02],[-.304,.042,.044]],12);
    for(let j=0;j<11;j++){
     const a=tau*j/11;
     tuft(g,j%2?fur:M.honey,[.066*sin(a),-.101,.068*cos(a)-.027],[.076*sin(a),-.161-.015*cos(a*4),.08*cos(a)-.031],.017)
    }
   });
   part(foot,'Foot · '+coat,g=>paw(g,fur,false));
   limbs.push({k,arm,elbow,thigh,shin,foot})
  }
  // Short overlapping sections let the tail bend without exposing a seam.
  const widths=[.107,.097,.074,.053,.026,.001];
  for(let j=0;j<5;j++){
   const p=joint(j?tail[j-1]:hip,'Tail',0,j?0:-.094,j?-.222:-.133);
   part(p,'Tail · '+coat+j,g=>{
    const w=widths[j],d=widths[j+1];
    const t=form(g,'Tail',fur,[[.063,.001,.001],[.003,w,w*.93],[-.125,(w+d)*.51,(w+d)*.45],[-.239,d,d*.91]],12);
    t.rotation.x=PI/2
   });
   tail.push(p)
  }
  const r={role,root,hip,chest,skirtNode,head,blink,jaw,limbs,tail,phase:index*2.39996};
  pose(r,0,0,0,0);
  return r
 }
 // Distance drives the gait, so locomotion survives throttled updates.
 // Idle work is animated in seconds. Dialogue softens the work and lifts
 // the face; an NPC's heading and placement remain the caller's concern.
 function pose(r,time,walkWeight=0,talkingWeight=0,travelMetres=0){
  const {role,hip,chest,head,jaw,blink,limbs,tail,phase}=r;
  const walk=clamp01(walkWeight),talk=clamp01(talkingWeight),work=(1-walk)*(1-talk);
  const rhythm=time+phase,breath=sin(2.26*rhythm),step=travelMetres/.84+phase/tau;
  const s=sin(step*tau),c=cos(step*tau),cycle=sin(2.6*rhythm),stroke=sin(4.86*rhythm);
  const reach=.5+.5*sin(1.64*rhythm);
  let lean=0,gaze=0;
  switch(role){
   case 'carver':lean=.272+.038*stroke;gaze=.41;break;
   case 'fisher':lean=.63+.122*cycle;gaze=.39;break;
   case 'herbalist':lean=.08*reach;gaze=-.18-.32*reach;break;
   case 'weaver':lean=.112;gaze=.27;break;
   case 'trader':gaze=.105;break
  }
  const packing=role==='grapes';
  hip.position.y=.619+.002*breath-walk*(.011+.013*cos(step*tau*2))-(role==='fisher'?.094*work:0);
  hip.position.x=.016*s*walk+.006*sin(rhythm)*work;
  hip.rotation.y=-.094*c*walk;
  chest.rotation.set(.013*breath+.064*walk+.099*Number(packing)+work*lean,.195*c*walk+.043*cycle*work,.036*s*walk+.016*sin(.9*rhythm));
  r.skirtNode.rotation.x=.035*walk*c-.047*work;
  r.skirtNode.rotation.y=.043*cycle*work+.06*c*walk;
  head.rotation.set(-chest.rotation.x*.73+work*gaze-.062*talk*sin(5.73*rhythm)-.058,
   .208*sin(.91*rhythm)*(1-.65*talk)-.102*c*walk,.051*sin(1.3*rhythm)-chest.rotation.z*.7);
  jaw.rotation.x=.024+.268*talk*(.51+.34*sin(17*rhythm)+.15*sin(31*rhythm));
  blink.scale.y=1-.947*clamp01((.093-abs((rhythm+.2)%4.15-2.4))/.065);
  for(const limb of limbs){
   const {k,arm,elbow,thigh,shin,foot}=limb;
   // Solve two equal bones in the sagittal plane. During stance the paw
   // moves back the same distance as the villager advances on the planks.
   const offset=step+(k===1?.5:0),u=offset-Math.floor(offset);
   const z=walk*(u<.5?.21-.84*u:-.21*cos((u-.5)*tau))+.026*k*(1-walk);
   const lift=u<.5?0:walk*.085*sin((u-.5)*tau);
   const dy=hip.position.y-.055-lift,bend=acos(clamp01(hypot(z,dy)/.584));
   thigh.rotation.x=-atan2(z,dy)-bend;
   shin.rotation.x=bend*2;
   foot.rotation.set(-thigh.rotation.x-shin.rotation.x+lift*1.03,.121*k,0);
   let reachAngle=.07,bendAngle=.34,inward=0,wide=.21;
   switch(role){
    case 'grapes':reachAngle=.34;bendAngle=2.43;inward=.45;wide=.04;break;
    case 'herbalist':
     reachAngle=k>0?1.36+.94*reach:1.09+.89*reach;
     bendAngle=k>0?.65-.24*reach:.84-.32*reach;
     inward=.32;wide=.065;break;
    case 'carver':
     reachAngle=k>0?1.21+.125*stroke:1.165;
     bendAngle=k>0?.856-.243*stroke:.657;
     inward=.397;wide=.013;break;
    case 'fisher':
     reachAngle=1.439+.133*cycle+.039*k; bendAngle=.455-.184*cycle;
     inward=.212;wide=.04;break;
    case 'trader':reachAngle=.537;bendAngle=1.14;inward=.21;wide=.12;break;
    case 'weaver':
     reachAngle=.633+.162*k*cycle;bendAngle=1.55-.261*cycle;
     inward=.38;wide=.02;break;
    case 'keeper':if(k>0){reachAngle=.36;bendAngle=1.22;inward=.09}
   }
   const carry=packing||role==='trader'||role==='keeper'&&k>0;
   const action=carry?1:work;
   const speaking=talk*(1-walk)*(carry?0:1);
   const swing=walk*k*c*.61;
   arm.rotation.set(-.084+(.084-reachAngle)*action+swing*(1-.91*action)-.31*speaking+.019*breath,
    -k*(inward*action+.13*speaking),k*(.2+(wide-.2)*action+.033*cycle*speaking));
   elbow.rotation.x=-.33+(.33-bendAngle)*action-.91*speaking-.23*speaking*sin(4.01*rhythm+k)
  }
  // Distribute the drop across the chain to keep the tip near the local floor. Slight turn
  // offsets travel along the chain, with the tip following the hips last.
  const drop=hip.position.y-.094;
  let lastPitch=0;
  for(let i=0;i<tail.length;i++){
   const bend=i===0?.343:i===1?.299:i===2?.205:i===3?.109:.044;
   const fall=(drop-.031)*bend;
   const pitch=-Math.asin(min(.97,fall/.222));
   const yaw=.042*sin(1.87*rhythm-.47*i)+walk*.062*sin(step*tau-.67*i);
   tail[i].rotation.set(pitch-lastPitch,yaw,0);
   lastPitch=pitch
  }
 }
 // Background residents use a small library of rigid pieces. Every swatch
 // comes from the original fibre atlas, so cuffs, furs and tools batch with
 // the clothing. Keep the geometry shared even when many actors are moving.
 const pieces=new Map();
 function piece(parent,id,draw,x=0,y=0,z=0){
  let model=pieces.get(id);
  if(!model){
   const g=joint(null,id);draw(g);
   g.traverse(o=>{if(o.isMesh)o.userData.ink=tex});
   model=bakeScenery(g).children[0];
   model.removeFromParent();pieces.set(id,model)
  }
  const mesh=new T.Mesh(model.geometry,model.material);
  mesh.userData.ink=tex;mesh.name=id;mesh.position.set(x,y,z);
  parent.add(mesh);return mesh
 }
 // Forehead, muzzle length, ears, tail and build vary by species.
 const breeds=[
  ['otter','otter',.151,.212,.046,1,1],
  ['beaver','bark',.173,.173,.042,1.16,.96],
  ['vole','honey',.155,.155,.076,.94,.852],
  ['muskrat','umber',.143,.199,.057,.945,.94]
 ];
 const coats=['teal','plum','madder','blue','moss','earth','indigo','ocre'];
 const shawls=['ocre','moss','indigo','hem','earth','teal','madder','blue'];
 function residentFace(g,b,hat,elder,near,paintEyes){
  const [,coat,w,z,r]=breeds[b],fur=elder?M.flax:M[coat],n=near?10:7;
  form(g,'Mask',fur,[[.275,.003,.004],[.226,w*.76,.132],[.159,w,.165,.024],
   [.083,w*.92,.14,.032],[.018,w*.68,.112,.029],[-.086,.09,.081]],n);
  const face=elder?M.cream:M.silk;
  for(let k of [-1,1]){
   const x=k*w*.96;
   blob(g,fur,x,.19,-.024,r*.88,r,.03,near?7:5,near?4:3);
   if(near)blob(g,M.ear,x,.19,-.002,r*.61,r*.7,.015,6,3);
   blob(g,face,k*.046,.089,z-.012,.071,.048,.066,near?8:5,near?4:3);
   if(paintEyes){
    blob(g,M.eye,.54*k*w,.166,.16,.025,.026,.022,near?6:4,3);
    if(near)blob(g,M.spark,.54*k*w-.006,.174,.181,.008,.008,.006,4,3)
   }
   if(near){
    bar(g,elder?M.cream:M.honey,[.38*k*w,.193,.168],[.8*k*w,.205,.122],.011,.005,4);
    for(let j=-1;j<=1;j++)grid(g,'Vibrissae',M.silk,1,2,(u,v)=>
     [k*(.088+.134*v),.099+j*(.009+.032*v)+(u-.5)*.0035-.012*v*v,z+.02+.014*sin(v*PI)])
   }
   if(near&&b===0){
    blob(g,M.umber,x,.198,.013,.024,.028,.013,6,4);
    blob(g,M.cream,k*.045,.086,z+.022,.054,.032,.039,8,4);
    blob(g,M.sand,k*.081,.141,.15,.044,.012,.027,7,3);
    for(let j=0;j<5;j++){
     tuft(g,j%2?M.silk:M.sand,[k*.07,.139-j*.009,.187],[k*.147,.069-j*.007,.085],.024,.021);
     blob(g,M.bark,k*(.041+j*.006),.108-.005*(j%2),z+.058-.003*j,.003,.003,.003,4,3)
    }
    blob(g,M.eye,k*.019,.119,z+.071,.009,.005,.006,6,3);
    for(let j of [-1,1])grid(g,'Long whisker',M.cream,1,3,(u,v)=>[k*(.068+v*.172),.104+j*.052*v-.011*v*v+.003*u,z+.041-.036*v*v])
   }
   if(b===1)block3(g,'Incisor',M.cream,k*.014,.041,z+.026,.025,.048,.016)
  }
  blob(g,b===2?M.ear:M.nose,0,.122,z+.05,.036,.022,.025,near?7:5,near?4:3);
  if(hat){
   const brim=hat==='reed'?.223:.172,cloth=hat==='reed'?M.wicker:hat==='helm'?M.iron:M.hem;
   form(g,'Cap',cloth,[[.346,.005,.005,-.046],[.318,.101,.091,-.029],
    [.253,.146,.139],[.24,brim,brim],[.218,brim,brim],[.226,.12,.127]],n);
   if(near)form(g,'Band',M.bronze,[[.274,.141,.138,-.006],[.25,.156,.15]],n)
  }
 }
 // Build clothes once into each cached torso. Buckles and stitches
 // drop away with the close model, while each silhouette is retained.
 function workwear(g,job,cloth,trim,near,named=false){
  const n=near?12:7;
  if(job==='guard'||job==='keeper'){
   for(const k of [-1,1]){
    for(let i=0;i<(near?3:1);i++)blob(g,i===1?M.charcoal:M.iron,k*(.218+i*.025),.394-i*.045,0,.102,.08,.166,n,4);
    if(near)for(let j=0;j<3;j++)blob(g,M.bronze,k*(.2+.031*j),.394,.151,.012,.012,.009,5,3)
   }
   if(!named)for(let j=0;j<4;j++)form(g,'Iron lames',j%2?M.iron:M.charcoal,[[.398-j*.067,.225,.173],[.318-j*.067,.232,.19]],n);
  }else if(job==='fisher'||job==='traveler'||job==='elder'){
   form(g,'Rain hood',job==='elder'?M.flax:cloth,[[.712,.057,.074,-.156],[.654,.16,.111,-.137],[.523,.22,.194,-.076],[.362,.288,.241,-.039],[job==='elder'?-.237:.239,.264,.224,-.049]],n);
   if(near)for(let j=0;j<3;j++)form(g,'Dock rope',M.flax,[[.161+.019*j,.212,.215,.021],[.146+.019*j,.218,.217,.021]],12)
  }else if(['carver','smith','weaver','herbalist','trader'].includes(job)){
   const hide=job==='carver'||job==='smith',bib=hide?M.belt:job==='herbalist'?M.moss:M.flax;
   const apron=(u,v)=>[(u-.5)*(.246+.126*v),.365-v*(hide?.563:.628)+.015*sin(u*16)*v,(named?.264:.215)+(named?.093:.027)*v*v+.012*cos(u*17)*v];
   grid(g,'Cut apron',bib,near?8:4,4,apron);
   if(near){
    grid(g,'Patch pocket',trim,4,2,(u,v)=>{const a=apron(.48+.366*u,.46+.227*v);a[2]+=.017;return a});
    for(let j=0;j<5;j++){
     const [x,y,z]=apron(.49+j*.084,.48);
     bar(g,M.linen,[x,y,z+.02],[x+.014,y,z+.021],.0028,.0028,4)
    }
    for(let k of [-1,1])bar(g,M.strap,[.138*k,.46,.122],apron(k<0?0:1,0),.017,.017,5)
   }
  }else{
   grid(g,'Crossed wrap',trim,4,5,(u,v)=>[(u-.5)*.093+.345*v-.176,.436-.412*v,.214-.068*(v*2-1)**2]);
   if(near)blob(g,M.belt,.181,.037,.109,.071,.093,.065,7,4)
  }
 }
 function residentCoat(g,d,pack,near,job){
  const coat=M[coats[d]],mantle=M[shawls[d]],n=near?10:6;
  form(g,'Tunic',coat,[[.519,.09,.091],[.428,.234,.159],[.153,.179,.143],
   [.014,.204,.155],[-.202,.256,.214],[-.207,.04,.021]],n);
  form(g,'Collar',mantle,[[.555,.118,.112,.016],[.519,.173,.151],
   [.414,.257,.187],[.38,.24,.183]],n);
  form(g,'Belt',M.belt,[[.136,.194,.155],[.056,.208,.164]],n);
  if(near){
   block3(g,'Clasp',M.bronze,0,.096,.158,.083,.051,.016);
   blob(g,M.gilt,0,.412,.19,.038,.038,.012,6,3);
   blob(g,M.stone,0,.412,.2,.022,.022,.01,5,3);
   for(let k of [-1,1])bar(g,M.strap,[k*.124,.505,.109],[0,.406,.183],.015,.011,4)
  }
  workwear(g,job,coat,mantle,near);
  if(pack==='hamper'||pack==='roll'){
   for(let k of [-1,1])bar(g,M.strap,[k*.15,.497,.123],[k*.145,.089,.122],.023,.022,4);
   if(pack==='hamper'){
    form(g,'Creel',M.wicker,[[.491,.01,.01,-.286],[.478,.233,.173,-.286],[.111,.183,.109,-.263],[.09,.01,.01,-.266]],n);
    form(g,'Rim',M.rim,[[.483,.239,.18,-.286],[.437,.235,.177,-.285]],n);
    for(let k=-1;k<=1;k++)blob(g,k?M.leaf:M.vine,.109*k,.485,-.277,.072,.081,.078,5,3)
   }else{
    block3(g,'Satchel',M.belt,0,.249,-.224,.309,.249,.18);
    bar(g,M.flax,[-.242,.439,-.226],[.242,.439,-.226],.109,.109,7);
    for(let k of [-1,1])bar(g,M.strap,[k*.14,.44,-.226],[k*.177,.44,-.226],.113,.113,7)
   }
  }
 }
 function riverTail(g,b){
  const m=M[breeds[b][1]];
  if(b===1){
   form(g,'Paddle',M.charcoal,[[0,.066,.054],[-.185,.129,.113,-.163],
    [-.38,.158,.161,-.352],[-.489,.11,.146,-.53],[-.533,.008,.008,-.64]],7)
  }else{
   const r=b===0?.095:.044,d=b===2?.48:.81;
   bar(g,m,[0,0,0],[0,-.352,-d*.39],r,r*.68,6);
   bar(g,m,[0,-.352,-d*.39],[0,-.536,-d],r*.7,.009,5)
  }
 }
 // Socket is centred in the closed paw. Pitch is independent of the
 // elbow so the loaded basket, broom and pole stay upright during motion.
 function equipment(g,kind){
  const shaft=(lo,hi)=>bar(g,M.wood,[0,lo,0],[0,hi,0],.019,.014,5);
  switch(kind){
   case 'guard':
    shaft(-.74,.878);
    form(g,'Spear',M.iron,[[1.111,.001,.001],[.949,.071,.033],[.86,.019,.017]],4);
    bar(g,M.bronze,[0,.792,0],[0,.875,0],.026,.028,5);
    tuft(g,M.madder,[0,.821,0],[.106,.616,-.036],.058);break;
   case 'fish':
    bar(g,M.rim,[0,-.186,0],[0,1.403,0],.019,.006,5);
    for(let i=0;i<4;i++)bar(g,M.belt,[0,i*.319,0],[0,i*.319+.03,0],.023-i*.004,.023-i*.004,4);
    break;
   case 'sweep':
    shaft(-.578,.451);
    form(g,'Rushes',M.ocre,[[-.516,.027,.036],[-.74,.116,.056],[-.748,.005,.005]],6);
    bar(g,M.belt,[0,-.59,0],[0,-.556,0],.048,.042,5);break;
   case 'hammer':
    shaft(-.125,.231);
    block3(g,'Mallet',M.iron,0,.215,0,.078,.09,.234);
    block3(g,'Socket',M.bronze,0,.215,0,.089,.101,.059);break;
   case 'eat':blob(g,M.bread,0,.053,0,.067,.092,.067,7,4);break;
   case 'weaver':
    shaft(-.118,.174);blob(g,M.madder,0,.09,0,.052,.069,.049,7,4);break;
   case 'herbalist':
    for(let i=-1;i<=1;i++){
     bar(g,M.vine,[0,-.046,0],[i*.062,.159,0],.007,.008,4);
     blob(g,i?M.bloom:M.cream,i*.062,.169-.035*abs(i),0,.033,.058,.031,5,3)
    }break;
   case 'trader':
    blob(g,M.belt,0,-.092,0,.066,.082,.064,6,4);
    bar(g,M.gilt,[0,-.038,0],[0,-.008,0],.038,.033,5)
  }
 }
 function deckSeat(g){
  form(g,'Stool',M.wood,[[.348,.006,.006],[.346,.23,.224],[.276,.225,.222],
   [.26,.141,.148],[.016,.155,.151]],8);
  form(g,'Hoop',M.iron,[[.11,.157,.157],[.074,.16,.16]],8)
 }
 function residentFoot(g,near){
  if(near){
   form(g,'Waders',M.charcoal,[[0,.098,.09],[-.334,.077,.068,.026],[-.498,.062,.072]],6);
   form(g,'Boot',M.belt,[[-.36,.094,.083,.024],[-.48,.079,.074],[-.55,.082,.148,.057],
    [-.609,.084,.158,.059],[-.617,.01,.014,.07]],7);
   form(g,'Cuff',M.strap,[[-.36,.099,.091,.025],[-.41,.096,.09,.018]],7)
  }else form(g,'Boot',M.charcoal,[[-.094,.089,.086],[-.476,.073,.079],[-.618,.098,.146,.058]],5)
 }
 function distantResident(g,d,cap,sit,pack){
  const floor=sit?.418:.622;
  form(g,'Tunic',M[coats[d]],[[floor+.519,.114,.123],[floor+.41,.28,.184],
   [floor+.09,.238,.176],[floor-.195,.259,.206]],6);
  form(g,'Shawl',M[shawls[d]],[[floor+.527,.128,.139],[floor+.347,.291,.195]],6);
  form(g,'Face',M.bark,[[floor+.835,.012,.011],[floor+.731,.17,.19,.044],
   [floor+.507,.113,.112]],6);
  blob(g,M.silk,0,floor+.651,.203,.104,.056,.079,4,3);
  if(cap)form(g,'Cap',M[cap==='reed'?'wicker':cap==='helm'?'iron':'hem'],
   [[floor+.906,.013,.019],[floor+.758,.191,.177]],6);
  for(const k of [-1,1])form(g,'Boot',M.charcoal,[[floor-.094,.092,.093,.045,k*.106],
   [.003,.093,.113,sit?.299:.046,k*.108]],4);
  for(const k of [-1,1]){
   form(g,'Ears',M.bark,[[floor+.793,.012,.022,0,k*.153],[floor+.714,.063,.051,0,k*.146]],4);
   form(g,'Sleeves',M[coats[d]],[[floor+.394,.087,.071,0,k*.206],
    [floor+.085,.076,.059,.115,k*.274],[floor-.041,.047,.044,.166,k*.243]],4)
  }
  bar(g,M.bark,[0,floor,-.106],[0,.086,-.72],.086,.017,3);
  if(pack)block3(g,'Pack',M.wicker,0,floor+.26,-.24,.372,.341,.244);
  if(sit)deckSeat(g)
 }
 function citizen(index,job='local',tier=0){
  atlas();
  const child=job==='child',elder=job==='elder',guard=job==='guard';
  const b=(index*3+Math.floor(index/4))%4,[species,,w,,,width,height]=breeds[b];
  const d=guard?6:job==='smith'?2:(index*5+Math.floor(index/8))%8;
  const hat=guard?'helm':job==='fisher'?'reed':!child&&!elder&&index%5===2?'cap':'';
  const pack=job==='porter'||job==='herbalist'?'hamper':job==='traveler'?'roll':job==='smith'?'apron':'';
  const scale=(child?.696:elder?.954:1)*(.938+.016*(index%9));
  const root=joint(null,'Hollow · '+job+' '+index+' · '+species);
  const body=joint(root,'Frame');
  body.scale.set(width*scale,height*scale,width*scale);
  const r={index,job,tier,root,body,phase:index*2.39996,child,elder,scale:height*scale,legs:[],arms:[]};
  const cargo=pack==='hamper'||pack==='roll';
  if(tier===2){
   r.shell=piece(body,(elder?'Seated ':'Far ')+d+hat+cargo,g=>distantResident(g,d,hat,elder,cargo));
   return r
  }
  const near=tier===0,n=near?8:5;
  const hip=r.hip=joint(body,'Stride',0,.622);
  const chest=r.chest=joint(hip,'Spine');
  const pole=!near&&(guard||job==='fisher')?job:'';
  piece(chest,'Coat '+tier+d+pack+pole+job,g=>{
   residentCoat(g,d,pack,near,job);
   if(!near){
    for(const k of [-1,1]){
     const grip=k>0&&pole,y=grip?.214:.003,z=grip?.357:.179;
     form(g,'Sleeve',M[coats[d]],
      [[.414,.078,.077,0,k*.216],[.172,.077,.077,.097,k*.263],[y,.051,.05,z,k*.246]],n);
     blob(g,M.bark,k*.246,y,z,.056,.071,.058,4,3)
    }
    if(pole){
     const tip=guard?[.25,1.1,.36]:[.25,1.1,1.41];
     bar(g,M.wood,guard?[.25,-.569,.36]:[.25,.136,.265],tip,.019,.011,4);
     if(guard)blob(g,M.iron,.25,1.125,.36,.048,.156,.051,4,3)
    }
    bar(g,M.bark,[0,.01,-.133],[0,-.484,-.748],.088,.028,4)
   }
  });
  // Baked eyes leave one articulation free for work tools and their sockets.
  const blink=near&&(child||elder||job==='porter');
  r.head=piece(chest,'Profile '+tier+b+hat+elder+blink,g=>residentFace(g,b,hat,elder,near,!blink),0,.547,.025);
  if(child)r.head.scale.setScalar(1.13);
  if(near){
   if(blink)r.eyes=piece(r.head,'Eyes '+b,g=>{
    for(const k of [-1,1]){
     const x=k*w*.54;
     blob(g,M.eye,x,0,.16,.025,.027,.022,7,4);
     blob(g,M.iris,x,-.007,.179,.015,.01,.006,6,3);
     blob(g,M.spark,x-.006,.008,.181,.007,.007,.005,4,3)
    }
   },0,.166);
   r.tail=piece(hip,'Tail '+b,g=>riverTail(g,b),0,0,-.112);
   const toolName={guard:'guard',smith:'hammer',fisher:'fish',herbalist:'herbalist',weaver:'weaver',
    trader:'trader',local:'sweep',traveler:'eat'}[job];
   r.toolName=toolName
  }
  for(const k of [-1,1]){
   if(!elder)r.legs.push(piece(hip,'Boots '+tier,g=>residentFoot(g,near),k*.103));
   if(!near)continue;
   const upper=piece(chest,'Sleeves '+d,g=>{
    form(g,'Upper',M[coats[d]],[[.06,.015,.012],[.012,.088,.088],[-.226,.078,.081],[-.3,.043,.036]],n);
    form(g,'Hem',M[shawls[d]],[[-.205,.086,.088],[-.266,.084,.082]],n)
   },k*.222,.409,.026);
   const fore=piece(upper,'Gauntlet',g=>{
    form(g,'Lower',M.belt,[[.027,.06,.063],[-.167,.051,.046],[-.231,.033,.041]],7);
    form(g,'Hem',M.bronze,[[-.151,.054,.052],[-.176,.052,.051]],7);
    blob(g,M.bark,0,-.227,0,.059,.084,.058,6,4);
    blob(g,M.honey,0,-.211,.048,.028,.048,.027,5,3)
   },0,-.259);
   r.arms.push({upper,fore});
   if(k>0&&r.toolName)r.tool=piece(fore,'Tool '+r.toolName,g=>equipment(g,r.toolName),0,-.227)
  }
  // Elders remain on the stool during conversations. The legs and
  // seat are a single rigid group and never intersect the boardwalk.
  if(elder)piece(body,'Stool '+tier,g=>{
   deckSeat(g);
   for(const k of [-1,1]){
    const leg=joint(g,'Bent knee',k*.097,.44,.082);
    form(leg,'Waders',M.charcoal,[[.057,.084,.138,.095],[-.094,.087,.134,.164],
     [-.331,.068,.076,.23],[-.431,.081,.152,.289]],near?7:5)
   }
  })
  return r
 }
 function animate(r,time,walkWeight=0,talkingWeight=0,travelMetres=0,action='idle',rain=0){
  const t=time+r.phase,walk=clamp01(walkWeight),still=1-walk;
  const talk=clamp01(max(talkingWeight,action==='talk'?.82:0));
  const wet=clamp01(rain),sit=r.elder;
  const beat=travelMetres*tau/(.86*r.scale)+r.phase;
  const step=sin(beat),lift=cos(beat),breath=sin(2.3*t);
  const play=action==='play',flee=action==='flee',chat=action==='trade'||talk>.15;
  const work=action==='hammer'||action==='repair',down=work?.5+.5*sin(4.7*t):0;
  const rise=.002*breath+.006*walk*cos(2*beat);
  if(r.tier===2){
   if(sit)return;
   r.shell.position.y=rise;
   r.shell.rotation.z=.036*walk*step+.009*breath;
   r.shell.rotation.x=.046*wet+.08*down;
   return
  }
  const {hip,chest,head}=r;
  const sweep=action==='sweep',fish=action==='fish',carry=action==='carry';
  const wave=action==='wave',eat=action==='eat',reach=.5+.5*sin(2.6*t);
  const pitch=.011*breath+.082*wet+.033*walk+(flee?.178:0)+(r.elder?.118:0)+
   (carry?.064:0)+(fish?.119:0)+(sweep?.11:0)+(work?.069+.154*down:0);
  hip.position.set(.013*walk*step,sit?.418:.616+rise,0);
  hip.rotation.y=.089*walk*lift;
  chest.rotation.set(pitch,sweep?.32*sin(2.96*t):-.165*walk*lift+.044*still*sin(1.47*t),
   .018*step*walk+.013*breath);
  const speak=talk*(.5*sin(8.9*t)+.5*sin(13.5*t));
  const look=fish||sweep||work?.28:chat?-.14:0;
  head.rotation.set(look+.052*speak+.036*breath-.48*pitch+.11*wet,
   .25*still*(1-talk)*sin(.91*t)+.072*sin(2.04*t),.031*sin(1.94*t)+.056*talk*breath);
  if(r.eyes){
   // Each resident has their own blink rate, keyed independently of frame rate.
   const blink=t%(3.43+.117*(r.index%11));
   r.eyes.scale.y=max(.032,clamp01(abs(blink-.102)*12));
  }
  if(r.tail){
   r.tail.rotation.set(sit?.42:.016*breath,.122*breath+.17*walk*step,0)
  }
  for(let i=0;i<2;i++){
   const k=i*2-1,leg=r.legs[i],swing=k*step*walk;
   // Toe clearance along the return stroke, keeping the planted heel on deck.
   if(leg){
    const angle=-.355*swing;
    leg.rotation.x=angle;
    const toe=angle>0?(r.tier===0?.206:.192):-.096;
    leg.scale.y=(.616-.086*max(0,k*lift)*walk-toe*sin(angle))/(.617*cos(angle))
   }
   if(r.tier!==0)continue;
   const {upper,fore}=r.arms[i];
   let a=.061+.38*swing+.024*breath,e=-.4-.22*walk,spread=.17+.032*breath;
   if(carry||sit){a=-.32;e=-.98;spread=.104}
   if(flee||play){a=.647*swing-.08;e=-1.06;spread=.32+.18*reach}
   if(fish){a=i?-.75:-.43;e=-.55-.164*reach;spread=i?.071:-.153}
   if(sweep){a=-.75-.083*sin(2.96*t);e=-.687;spread=i?.15:-.45}
   if(work){
    a=i?-1.29+.973*down:-.686;
    e=i?-.983+.46*down:-.317;spread=.084
   }
   if(eat&&i){
    const bite=reach*reach;
    a=-.48-.38*bite;e=-1.026-1.66*bite;spread=.066-.361*bite
   }
   if((chat||wave)&&!i){
    a=wave?-1.98:-.34-.426*reach;e=-.919-.307*sin(4.21*t);
    spread=wave?1.07+.244*sin(6.21*t):.38+.157*sin(3.2*t)
   }
   if(r.job==='guard'&&i){a=-.416;e=-1.128;spread=.196}
   upper.rotation.set(a,0,k*spread);
   fore.rotation.x=e;
   if(i&&r.tool){
    const prop=r.toolName;
    r.tool.visible=prop==='sweep'?sweep:prop==='eat'?eat:prop!=='hammer'||work;
    if(r.tool.visible){
     const tilt=prop==='fish'?.89+.11*sin(1.71*t):prop==='hammer'?-.11+1.584*down:prop==='sweep'?-.32:.01;
     r.tool.rotation.set(tilt-e-a-pitch,0,-spread);
     if(prop==='sweep'||prop==='guard'){
      const y=hip.position.y+.409-.259*cos(a+pitch)-.227*cos(a+e+pitch);
      r.tool.scale.y=y/(.769*cos(tilt))
     }
    }
   }
  }
 }
 return {make,pose,citizen,animate}
})();
