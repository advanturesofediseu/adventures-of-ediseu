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
  linen:0xb89d7a,flax:0x9d8461,charcoal:0x483634,hem:0x814039,
  madder:0x792727,indigo:0x394765,moss:0x4c6347,earth:0xa65130,
  teal:0x24605b,plum:0x69324a,blue:0x325574,ocre:0xcc8d40,
  belt:0x60301d,strap:0x8e5132,wood:0x905837,iron:0x536067,
  bronze:0xd89c53,gilt:0xf4ca74,stone:0x45a49b,ruby:0xb63627,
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
     k+=.11-.21*(y/63)
    }else if(id>=12&&id<24){
     const row=Math.abs(v-40),dx=Math.abs(((u+16)%16)-8),diamond=row+.65*dx;
     if(id>=15&&(row===7||row===9||row===0&&dx===0||diamond>3.4&&diamond<4.9))
      color=id===15?0xf6d998:0xe5b779;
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
   const ear=joint(g,'Rounded ear',.139*k,.163,-.038);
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
    const end=[k*(.217-.008*i),y+.04-.021*i,.224+.009*i];
    grid(g,'thread',M.cream,1,3,(u,v)=>[x+(end[0]-x)*v,y+(end[1]-y)*v+.026*v*(1-v)+(u-.5)*.0034*(1-.9*v),z+(end[2]-z)*v+.087*v*(1-v)])
   }
   for(let i=0;i<3;i++)blob(g,M.umber,k*(.038+.013*i),.111+.005*(i%2),.258-.003*i,.0032,.0025,.0028,5,3)
  }
  blob(g,M.honey,0,.147,.185,.071,.038,.055);
  blob(g,M.nose,0,.132,.245,.039,.024,.024,12,7);
  for(let side of [-1,1])blob(g,M.eye,.018*side,.126,.264,.009,.004,.005,6,4);
  blob(g,M.sand,0,.148,.258,.012,.003,.004,6,3)
 }
 function eyes(g){
  for(const k of [-1,1]){
   const socket=joint(g,'Eye',.086*k,0,.159);
   socket.rotation.y=k*.61;
   blob(socket,M.umber,0,0,0,.035,.029,.022);
   blob(socket,M.iris,0,0,.01,.025,.024,.018);
   blob(socket,M.eye,-k*.003,.002,.018,.021,.021,.016,12,6);
   blob(socket,M.spark,-.008,.011,.031,.006,.006,.004,6,4)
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
  cloak(g,P);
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
 return {make,pose}
})();
