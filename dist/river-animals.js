// Bank wildlife. Metres, +Z forward. The body, head, ears, jaw and each leg
// segment are separate pivots. Painted parts on the same bone share one draw.
const riverAnimals=(()=>{
 const palette=new Map();
 function coat(deer){
  const key=deer?'riverStag':'riverWolf';
  if(palette.has(key))return palette.get(key);
  const w=512,h=256,data=new Uint32Array(w*h);
  atlasSize[key]=[w,h];
  const colors=deer?
   [0x66371d,0xb9642f,0xd68b49,0xffe4b7,0x874327,0x4b2a20,0x241d19,0xd8b68a]:
   [0x373638,0x777675,0xb0aca4,0xede7d9,0x8c8078,0x494642,0x282829,0xd0b899];
  colors.push(0x1b1717,0xb97237,0xffffed,0x995249);
  let seed=deer?1847:373;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // Left half wraps from spine to belly. Right half holds 12 coordinated
  // swatches, with gutters for mip filtering at a distance.
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let a,b,f=0,grain=0;
   if(x<256){
    const t=y+4*sin(.091*x)+2*sin(.34*x)+9*sin(.025*x)+random()*9;
    const i=t<95?0:t<169?1:2;
    a=colors[i];b=colors[i+1];
    f=clamp((t-[12,95,178][i])/[83,74,35][i],0,1);
    grain=deer?6:15
   }else{
    const i=Math.min(3,(x-256)>>6)+4*Math.floor(y*3/h);
    a=b=colors[i];grain=i<6?(deer?8:13):2
   }
   const g=(random()-.5)*grain*2+grain*.29*sin(x*.29+y*.22);
   let p=0xff000000;
   for(let k=0;k<24;k+=8)p|=clamp(Math.round((a>>k&255)*(1-f)+(b>>k&255)*f+g),0,255)<<(16-k);
   data[y*w+x]=p
  }
  // Directional guard hairs with shorter, darker streaks along the saddle.
  for(let i=0;i<5100;i++){
   const x=Math.floor(random()*245),y=Math.floor(random()*244);
   const d=(deer?18:35)*(random()-.4);
   for(let j=0;j<9;j++){
    const k=x+j+(y+Math.floor((9-j)*.5))*w,v=data[k];
    let p=0xff000000;
    for(let n=0;n<24;n+=8)p|=clamp((v>>n&255)+d*sin(j*pi/9),0,255)<<n;
    data[k]=p
   }
  }
  textures[key]={w,h,data};
  const swatch=colors.map((_,i)=>{
   const x=256+(i%4)*64,y=Math.floor(i/4)*85;
   return ink(key,x+8,y+9,x+55,y+75)
  });
  const m={back:ink(key,5,5,249,249),dark:swatch[0],main:swatch[1],light:swatch[2],cream:swatch[3],
   leg:swatch[4],sepia:swatch[5],foot:swatch[6],horn:swatch[7],black:swatch[8],iris:swatch[9],ivory:swatch[10],mouth:swatch[11]};
  palette.set(key,m);return m
 }
 // Merge only local mesh children, never the joints that animate them.
 function finish(g,material,far=false){
  const chunk=joint(null,g.name);
  for(let i=g.children.length-1;i>=0;i--){
   const c=g.children[i];
   if(c.isMesh){
    if(far)c.geometry=simplifyFigure(c,2)||c.geometry;
    c.userData.ink=material;chunk.add(c)
   }
   else finish(c,material,far)
  }
  if(!chunk.children.length)return;
  if(chunk.children.length===1){g.add(chunk.children[0]);return}
  const batch=bakeScenery(chunk);g.add(batch.children[0]);
  for(const c of chunk.children){c.geometry.dispose();c.material.dispose()}
 }
 // Cross sections run from rump to nose. Texture coordinates mirror at the belly.
 function barrel(g,name,mat,rows,n=18){
  grid(g,name,mat,n,rows.length-1,(u,v,i,j)=>{
   const [z,y,w,h]=rows[j],a=2*pi*u;
   return [w*sin(a),y+h*cos(a),z,v,1-Math.abs(2*u-1)]
  },false,true)
 }
 function rack(head,m,side){
  const base=joint(head,'Antler',side*.065,.071,-.025);
  function branch(...points){
   for(let i=1;i<points.length;i++){
    const [x,y,z,r]=points[i-1],[X,Y,Z,R]=points[i];
    rod(base,'Beam',i===points.length-1?m.cream:m.horn,[x*side,y,z],[X*side,Y,Z],r,R,7)
   }
  }
  const brow=[.054,.112,-.055,.021],mid=[.168,.25,-.163,.016],fork=[.246,.399,-.193,.012];
  branch([0,0,0,.026],brow,[.111,.19,-.123,.018],mid,[.217,.33,-.195,.015],fork,[.236,.522,-.236,.008],[.218,.579,-.25,.001]);
  branch(brow,[.066,.18,.024,.013],[.05,.24,.076,.001]);
  branch(mid,[.152,.363,-.113,.012],[.127,.446,-.109,.001]);
  branch(fork,[.27,.475,-.114,.009],[.262,.536,-.077,.001]);
  branch([.216,.329,-.195,.012],[.278,.37,-.25,.008],[.309,.432,-.273,.001])
 }
 function face(r,m){
  const {deer,head}=r;
  barrel(head,'Skull',m.back,deer?
   [[-.129,.017,.029,.039],[-.076,.013,.104,.104],[.014,.01,.126,.131],[.089,-.009,.103,.102],[.159,-.018,.074,.081],[.241,-.04,.058,.056],[.286,-.044,.047,.044],[.301,-.048,.014,.019]]:
   [[-.143,.028,.051,.053],[-.083,.018,.139,.13],[.006,.014,.144,.136],[.085,.007,.118,.104],[.135,-.007,.08,.068],[.223,-.036,.066,.049],[.255,-.04,.044,.036]],16);
  const tip=deer?.293:.25;
  oval3(head,'Nose',m.black,0,-.042,tip,.052,.038,.035,12,6);
  r.mandible=joint(head,'Lower jaw',0,-.069,.075);
  barrel(r.mandible,'Chin',m.cream,[[0,-.016,.066,.04],[.078,-.03,.056,.029],[tip-.102,-.034,.05,.022],[tip-.074,-.023,.031,.015]],10);
  oval3(r.mandible,'Lip',m.black,0,-.012,.092,.056,.009,tip-.166,10,5);
  r.jaw=joint(head,'Grip',0,-.085,tip-.039);
  r.nose=joint(head,'Muzzle tip',0,-.04,tip+.034);
  for(const s of [-1,1]){
   const eye=joint(head,'Eye',s*(deer?.096:.083),deer?.025:.017,deer?.078:.107);
   eye.rotation.y=s*(deer?.96:.54);
   oval3(eye,'Eye rim',deer?m.cream:m.dark,0,0,0,.037,.022,.011,10,6);
   oval3(eye,'Lid',m.black,0,0,.007,.026,.018,.012,10,6);
   oval3(eye,'Amber',m.iris,0,0,.016,.014,.013,.005,8,5);
   oval3(eye,'Pupil',m.black,0,0,.019,deer?.013:.008,.009,.004,8,5);
   oval3(eye,'Glint',m.ivory,.005,.005,.022,.003,.003,.002,5,3);
   rod(eye,'Brow',deer?m.leg:m.light,[-s*.019,.02,.004],[s*.039,.033,-.012],.013,.007,7);
   const ear=joint(head,'Ear',s*.08,.081,-.055);
   r.ears.push(ear);
   form(ear,'Outer ear',m.sepia,[[.185,.002,.003,-.023],[.15,.036,.02,-.01],[.081,.06,.03,0],[.012,.043,.034,0],[-.026,.027,.02,0]],9);
   form(ear,'Inner ear',m.cream,[[.163,.002,.002,.005],[.105,.035,.013,.018],[.051,.042,.017,.018],[.019,.019,.005,.022]],8);
   form(ear,'Ear hollow',m.leg,[[.127,.003,.002,.025],[.058,.021,.006,.032],[.034,.006,.004,.033]],6);
   if(deer){if(!r.unantlered)rack(head,m,s);continue}
   form(head,'Cheek ruff',m.cream,[[.015,.039,.067,.026,s*.116],[-.039,.06,.085,.003,s*.128],[-.105,.037,.043,-.024,s*.124],[-.155,.002,.003,-.064,s*.14]],9);
   rod(head,'Canine',m.ivory,[.046*s,-.066,.198],[s*.044,-.112,.19],.011,.002,7);
   rod(r.mandible,'Lower canine',m.ivory,[.041*s,-.026,.148],[s*.042,.01,.145],.009,.002,6)
  }
 }
 function limb(r,m,s,rear){
  const d=r.deer,upper=r.tur?(rear?.355:.32):d?(rear?.423:.39):(rear?.301:.27);
  const lower=r.tur?(rear?.38:.36):d?(rear?.46:.444):(rear?.31:.294);
  const hip=joint(r.spine,rear?'Haunch':'Shoulder',s*(d?.136:.122),0,rear?(d?-.413:-.336):(d?.387:.303));
  const knee=joint(hip,'Knee',0,-upper,0),foot=joint(knee,'Ankle',0,-lower,0);
  const w=d?.037:.044,L=upper;
  form(hip,'Upper leg',m.main,[
   [L*.53,.035,.053,0],[L*.36,.088,rear?.148:.112,-.025],[0,.106,rear?.179:.129,-.036],
   [-.44*L,.09,rear?.142:.1,-.038],[-.78*L,.064,.075,-.013],[-L,w*1.25,w*1.33,0],[-L-.041,.022,.024,0]],12);
  const heel=rear?(d?-.101:-.083):.011;
  form(knee,'Hock',m.leg,[
   [.04,w,w,0],[0,w*1.34,w*1.35,0],[-lower*.23,w*1.12,rear?.067:.048,heel*.51],
   [-lower*.46,w*.99,w*1.34,heel],[-lower*.61,w*.79,w*.95,heel*.79],[-lower*.87,w*.71,w*.77,heel*.28],
   [-lower,w*.94,w,0],[-lower-.027,w*.7,w*.72,.014]],9);
  if(d){
   for(const toe of [-1,1])form(foot,'Split hoof',m.foot,[[.018,.013,.017,0,toe*.011],[-.021,.022,.043,.018,toe*.018],
    [-.058,.022,.057,.031,toe*.023],[-.065,.018,.051,.035,toe*.023]],8)
  }else{
   oval3(foot,'Paw',m.light,0,-.012,.016,.058,.043,.064,9,5);
   for(let i=-1;i<=1;i++)oval3(foot,'Toe',m.cream,i*.031,-.033,.069-.01*Math.abs(i),.023,.024,.038,7,4)
  }
  r.legs.push({hip,knee,foot,upper,lower,s,rear})
 }
 function make(kind){
  const deer=kind==='deer',m=coat(deer),root=joint(null,deer?'Caucasian red deer':'Grey wolf');
  const spine=joint(root,'Spine'),withers=joint(spine,'Withers',0,deer?.09:.055,deer?.406:.299);
  const head=joint(withers,'Skull',0,deer?.603:.385,0);
  const tail=joint(spine,'Tail',0,deer?.128:.117,deer?-.568:-.447);
  const r={root,spine,withers,head,tail,deer,legs:[],ears:[],neck:joint(withers,'Nape',0,deer?.345:.213,-.064)};
  barrel(spine,'Saddle',m.back,deer?
   [[-.645,.047,.044,.097],[-.571,.035,.161,.203],[-.442,.025,.215,.254],[-.283,.015,.212,.234],[-.07,.005,.211,.245],[.124,-.016,.224,.286],[.315,.003,.221,.306],[.445,.018,.199,.272],[.552,.016,.132,.218],[.583,.041,.034,.084]]:
   [[-.516,.038,.041,.053],[-.425,.022,.148,.179],[-.306,.023,.187,.194],[-.13,.032,.153,.152],[.035,-.002,.174,.202],[.216,-.013,.19,.238],[.365,.018,.178,.243],[.443,.032,.113,.174],[.472,.025,.042,.115]],20);
  form(withers,'Neck',deer?m.leg:m.main,deer?
   [[.62,.082,.071],[.532,.102,.114],[.381,.12,.145],[.204,.15,.173],[.018,.2,.222],[-.15,.154,.16]]:
   [[.394,.112,.128],[.328,.144,.148],[.191,.194,.221],[.02,.208,.234],[-.129,.166,.161]],16);
  form(withers,'Throat',deer?m.light:m.cream,deer?
   [[.572,.051,.041,.073],[.474,.077,.048,.094],[.251,.085,.052,.127],[.065,.079,.032,.179],[-.071,.033,.016,.181]]:
   [[.402,.077,.049,.08],[.292,.126,.073,.108],[.176,.144,.08,.157],[.044,.092,.057,.193],[-.101,.017,.015,.234]],12);
  if(!deer){
   for(let i=0;i<11;i++){
    const a=2*pi*i/11,x=sin(a),z=cos(a);
    form(withers,'Neck ruff',z>.67?m.cream:z<-.58?m.sepia:z<.18?m.main:m.light,[
     [.323,.041,.04,z*.116,x*.114],[.221,.069,.071,z*.169,x*.16],[.124,.05,.048,z*.211,x*.195],
     [.014+.034*sin(i*9),.002,.003,z*.251,x*.229]],7)
   }
   barrel(tail,'Brush',m.main,[[-.603,-.116,.005,.004],[-.482,-.112,.082,.073],[-.33,-.093,.104,.11],[-.178,-.052,.094,.096],[0,0,.044,.051]],12);
   barrel(tail,'Tail tip',m.dark,[[-.644,-.113,.004,.005],[-.58,-.116,.043,.036],[-.492,-.111,.085,.076]],10)
  }else{
   oval3(spine,'Rump patch',m.cream,0,.018,-.568,.159,.176,.084,14,8);
   form(tail,'White flag',m.cream,[[.07,.028,.028,0],[0,.065,.048,-.064],[-.103,.048,.033,-.101],[-.144,.002,.002,-.132]],9)
  }
  for(const s of [-1,1]){limb(r,m,s,true);limb(r,m,s,false)}
  face(r,m);
  finish(root,m.back);
  pose(r,0,0,0,0,0);return r
 }
 // A two-link solve plants the feet through the weight shift into a drink.
 function pose(r,phase,stride=0,drink=0,limp=0,bite=0){
  const d=r.deer,pace=stride*(1-limp),lap=drink*(1-limp),hold=bite*(1-limp),idle=1-Math.max(lap,pace,hold,limp);
  // A wolf charges in a bounding gait. While backing up with its catch it
  // plants alternating diagonal pairs, keeping the jaw level.
  const bound=d?0:pace*(1-hold);
  const step=sin(phase),bob=pace*((1-bound)*.028*Math.abs(step)+bound*(.024+.067*cos(phase)))*(1-.79*hold);
  const h=(d?.875:.601)+bob+.007*sin(phase*.52)*idle-(d?.139:.075)*lap-.015*hold;
  const roll=limp*1.57;
  r.spine.position.y=h+((d?.219:.185)-h)*limp;
  const pitchBody=(.052+.05*bound)*step*pace*(1-.9*hold)+.036*lap;
  r.spine.rotation.set(pitchBody,0,roll+.021*step*pace);
  const nod=.017*lap*sin(phase*2.15);
  const lift=(d?.64:1.01)+idle*.041*sin(.6*phase)+pace*(d?.24:.36)*(1-hold)+lap*(d?1.81:1.39)+hold*1.13+limp*.68+nod;
  r.withers.rotation.set(lift,.06*idle*sin(phase*.68),-.025*lap);
  r.head.rotation.set((d?.24:.07)-lift+lap*(d?.88:1.05)+hold*.8+.056*pace*step*(1-hold)+nod*1.4,.077*idle*sin(phase*.61),-.82*limp);
  r.mandible.rotation.x=(d?.009:.077)+.06*lap*(1+sin(phase*3.1))+.19*pace*(1-hold)-.06*hold;
  r.tail.rotation.set((d?.11:-.59)+pace*(d?-.83:.48)+limp*.31,(.08+.13*pace)*sin(phase*1.43)*(1-limp),0);
  for(let i=0;i<2;i++){
   const e=r.ears[i],s=i?1:-1;
   e.rotation.z=-s*((d?.97:.29)+.15*lap+.055*sin(phase*1.81+i)+.44*hold);
   e.rotation.y=s*(.29+.1*sin(phase*.48+i));
   e.rotation.x=-.12-.49*pace-.4*hold
  }
  for(const leg of r.legs){
   const {hip,knee,foot,upper,lower,s,rear}=leg;
   const cycle=phase+(s<0?pi-bound*(pi-.42):0)+(rear?pi-.28:0),swing=Math.max(0,-sin(cycle));
   const dz=(rear?-.085:.018)+(d?.223:.195+.179*bound)*pace*cos(cycle)+(rear?0:s*(d?.36:.215)*lap);
   const out=s*(.022+(rear?.031:.19)*lap)*(1-limp);
   hip.position.x=s*((d?.136:.122)-.03*limp);
   const dy=h-(d?.065:.056)-pace*(d?.128:.109)*swing-pitchBody*hip.position.z;
   const vertical=Math.hypot(dy,out),reach=Math.min(upper+lower,Math.hypot(vertical,dz));
   const flex=Math.acos(clamp((reach*reach-upper*upper-lower*lower)/(2*upper*lower),-1,1));
   const bend=Math.atan2(lower*sin(flex),upper+lower*cos(flex));
   const pitch=Math.atan2(-dz,vertical)+(rear?-bend:bend);
   hip.rotation.set(pitch-pitchBody+limp*(rear?-.48:.31),0,Math.atan2(out,dy)+.03*limp,'ZXY');
   knee.rotation.x=(rear?flex:-flex)+.31*limp;
   foot.rotation.x=-pitch+(rear?-flex:flex)+.36*swing*pace+.29*limp
  }
 }
 // The free-roaming ungulates share the same split hooves and facial anatomy.
 return {make,pose,barrel,limb,face,finish}
})();
