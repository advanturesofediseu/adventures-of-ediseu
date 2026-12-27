/* The Grand Bazaar cast. All measures are in rig metres. Head, sleeve,
 * stride and inseam proportions vary independently of world scale.
 * Costumes use the existing cast atlas and two brass / leather swatches. */
const OasisResidents=(()=>{
 const {sin,cos,PI,abs,min,max,hypot}=Math;
 const colors={linen:0xf2e2c3,flax:0xd8b887,white:0xfff3dc,sand:0xd4a875,
  saffron:0xe7a331,clay:0xb45638,coral:0xd76545,indigo:0x394a71,night:0x252840,
  lake:0x668ea4,sage:0x84975d,olive:0x64754d,teal:0x357b78,red:0x912e32,
  hide:0x69402a,reed:0xd8a858,wood:0x603921,braid:0x372120,iron:0x443d39,
  ash:0xa6a19a,brass:0xe6b558,copper:0xc97c46,silver:0xd7dee6,date:0x75372a};
 const M={};
 for(const k in colors)M[k]=paint(colors[k],/silver|brass|copper/.test(k)?.62:.017);
 // Reuse the town's woven, hand-dyed cloth on all four body families.
 for(const k of ['linen','flax','white','sand','saffron','clay','coral','indigo','night','lake','sage','olive','teal','red','reed'])
  M[k]=OasisCraft.surface(M[k],'oasisCloth');
 M.wood=OasisCraft.surface(M.wood,'oasisWood');
 const shapes={
  baseMale:{shoulder:1,waist:.746,jaw:1,cheek:1,hand:1,foot:1},
  baseFemale:{shoulder:.975,waist:.713,jaw:.915,cheek:1.012,hand:.938,foot:.944},
  baseBoy:{shoulder:.978,waist:.827,jaw:.878,cheek:1.068,hand:.938,foot:.957},
  baseGirl:{shoulder:.962,waist:.806,jaw:.852,cheek:1.075,hand:.915,foot:.924}
 };
 // job, in-world role, age, face, outer fabric, trim, headwear, hem, instrument
 const cast=[
 ['carrier','Oasis Water-Carrier',33,7,'linen','teal','band',.24,'yoke'],
 ['merchant','Spice & Elixir Merchant',45,1,'linen','saffron','turban',.46,'vial'],
 ['guard','Dune Sentinel',28,9,'flax','indigo','wrap',.26,'spear'],
 ['smith','Sun-Baked Blacksmith',43,2,'night','hide','band',.2,'hammer'],
 ['elder','Nomad Storyteller',69,9,'indigo','brass','turban',.79,'staff'],
 ['handler','Horse & Camel Handler',35,12,'sand','clay','straw',.28,'rope'],
 ['potter','Pottery & Clay Maker',39,0,'linen','clay','cap',.21,'bowls'],
 ['builder','Tent Carpenter',30,5,'flax','olive','band',.23,'mallet'],
 ['keeper','Brazier Keeper',47,1,'indigo','night','hood',.42,'torch'],
 ['scribe','Caravan Scribe',38,6,'linen','hide','turban',.7,'scroll'],
 ['weaver','Rug Artisan',42,10,'linen','red','kerchief',.77,'shuttle'],
 ['herbalist','Water-Bearer & Herbalist',35,13,'linen','teal','shawl',.75,'herbs'],
 ['vendor','Spice & Fruit Vendor',41,11,'indigo','saffron','turban',.8,'fruit'],
 ['scout','Caravan Scout',28,13,'linen','sand','hood',.23,'knife'],
 ['seer','Oasis Seer',58,10,'indigo','brass','veil',.81,'incense'],
 ['messenger','Nomad Messenger',19,11,'flax','clay','wrap',.39,'mail'],
 ['baker','Flatbread Tender',37,13,'clay','linen','kerchief',.75,'peel'],
 ['dyer','Dye-Vat Worker',24,10,'flax','indigo','band',.61,'paddle'],
 ['basket','Basket & Mat Maker',49,11,'sand','teal','kerchief',.62,'reeds'],
 ['healer','Oasis Healer',51,10,'linen','olive','shawl',.78,'pouches'],
 ['splash','Oasis Splasher',3,0,'linen','lake','cap',.33,'splash'],
 ['stick','Stick-Sword Toddler',4,7,'flax','red','crop',.37,'stick'],
 ['dates','Date-Snacker',6,5,'linen','clay','crop',.19,'date'],
 ['chase','Chicken Chaser',7,6,'flax','red','crop',.22,'hen'],
 ['pitcher','Apprentice Water-Boy',8,0,'linen','clay','band',.22,'pitcher'],
 ['runner','Kite Runner',10,5,'teal','saffron','band',.27,'ribbon'],
 ['bow','Scout in Training',11,8,'olive','sand','hood',.27,'bow'],
 ['stable','Stable Boy',12,7,'linen','hide','cap',.24,'brush'],
 ['hauler','Market Crate-Hauler',14,0,'linen','indigo','band',.17,'crate'],
 ['junior','Junior Dune Watch',16,6,'sand','linen','wrap',.34,'cane'],
 ['draw','Sand-Drawer',3,10,'coral','linen','crop',.49,'twig'],
 ['beads','Bead-Stringer',4,11,'linen','teal','braids',.59,'beads'],
 ['dance','Shawl-Dancer',5,13,'coral','saffron','braids',.52,'shawl'],
 ['gather','Herb Gatherer',7,10,'sage','linen','braids',.38,'basket'],
 ['helper','Weaver’s Helper',9,11,'linen','red','kerchief',.42,'spindle'],
 ['skip','Oasis Pebble-Skipper',10,13,'lake','sand','braids',.25,'stone'],
 ['sister','Messenger Sister',11,10,'linen','coral','band',.34,'sling'],
 ['jar','Water-Jar Apprentice',13,13,'flax','teal','shawl',.46,'jug'],
 ['fan','Market Stall Assistant',14,11,'saffron','clay','wrap',.75,'fan'],
 ['rider','Young Desert Guide',16,10,'linen','sand','hood',.21,'satchel']
 ].map(([job,role,age,portrait,cloth,trim,hat,hem,tool],i)=>{
  const group=['men','women','boys','girls'][i/10|0],female=i%20>=10,child=i>=20;
  const height=child?.93+(age-3)*.058-(female?.025:0):(female?1.62:1.76)+sin(i*4.3)*.07;
  const young=child?(17-age)/14:0;
  const base=['baseMale','baseFemale','baseBoy','baseGirl'][i/10|0];
  return {base,job,role,age,portrait,cloth,trim,hat,hem,tool,group,female,child,young,height,
   scale:height/(1.835-.1*young),build:job==='smith'?1.17:job==='elder'?.92:child?.87+.06*young:female?.91:1}
 });
 const ball=(g,m,x,y,z,w,h=w,d=w,n=8)=>oval3(g,'Detail',m,x,y,z,w,h,d,n===8&&w>.04?12:n,n>7?6:4);
 const stick=(g,m,a,b,w=.015,r=w)=>rod(g,'Binding',m,a,b,w,r,6);
 const panel=(g,m,x,y,z,w,h,d)=>block3(g,'Panel',m,x,y,z,w,h,d);
 const lathe=(g,m,rows,n=12)=>form(g,'Turned',m,rows,n);
 const band=(g,m,y,w,d,h)=>lathe(g,m,[[y,w,d],[y-h,w+.001,d+.001]]);
 const bead=(g,m,x,y,z,w)=>ball(g,m,x,y,z,w,w,.009,6);
 function loop(g,m,x,y,z,rx,ry,r=.011){
  return grid(g,'Cord',m,14,4,(u,v)=>{
   const t=2*PI*u,b=2*PI*v;
   return [x+(rx+r*cos(b))*sin(t),y+(ry+r*cos(b))*cos(t),z+r*sin(b)]
  },false,true)
 }
 function wrap(g,m,y,r,d,h,tilt){
  const a=band(g,m,y,r,d,h);a.rotation.z=tilt;a.position.x=y*sin(tilt)
 }
 // Bake only rigid subparts. No moving pivot is merged into its parent.
 function fixed(parent,make){
  const tmp=joint(null,'Cut pieces');make(tmp);
  tmp.traverse(o=>{if(o.isMesh)OasisCraft.tile(o)});
  if(tmp.children.length)parent.add(bakeScenery(tmp))
 }
 function face(g,a,flesh){
  const id=a.portrait,K=M.braid,young=a.young,hat=a.hat,t=M[a.trim];
  const hair=a.job==='elder'?M.ash:K;
  // The portrait occupies the forward half of a tapered skull. Child faces
  // have rounded cheeks, a shorter jaw and sculpted brows, eyes and nose.
  const mat=a.child?flesh:ink('ksani-cast',id%4*384+2,(id>>2)*448+2,id%4*384+381,(id>>2)*448+445,.02,0xffecd4);
  const shape=shapes[a.base];
  const rows=[[.298,.005,.007],[.274,.067,.081],[.228,.086,.1],[.185,.089,.102],[.161,.089,.099],[.143,.089,.1],[.13,.087,.101],[.111,.083,.097],[.098,.08,.096],[.081,.07,.094,.003],[.063,.05,.075,.019],[.051,.029,.046,.044],[.047,.01,.015,.058]];
  form(g,'Face',mat,rows,28,(p,b)=>{
   const q=Math.max(0,cos(b)),x=p[0],y=p[1],absA=abs(b)/(PI*.5);
   p[0]*=y<.114?shape.jaw:y<.19?shape.cheek:1;
   // Cheek plane, eye socket, brow ridge, muzzle and nose bridge.
   const profile=(x0,y0,w,h)=>Math.exp(-(((abs(x)-x0)/w)**2+((y-y0)/h)**2));
   p[2]+=q*(.007*profile(.047,.137,.025,.021)-.005*profile(.032,.165,.017,.015)
    +.006*profile(.037,.187,.028,.013)+.005*profile(0,.096,.032,.02));
   p[2]+=q*.023*Math.exp(-((x/.017)**2+((y-.14)/.03)**2));
   p[3]=.5+.5*Math.sign(b)*(absA<=1?.76*absA:.76+.24*(absA-1));p[4]=1-y/.3
  });
  lathe(g,flesh,[[.13,.06,.058],[.025,.056,.061],[-.056,.074,.072]],10);
  for(const k of [-1,1]){
   ball(g,flesh,k*.086,.15,0,.014,.031,.018);
   if(a.female)bead(g,M.copper,.093*k,.12,.022,.009);
   if(a.child){
    ball(g,K,k*.034,.167,.094,.012,.009,.006);
    bead(g,M.white,k*.031,.17,.096,.003);
    stick(g,K,[k*.021,.187,.1],[k*.052,.189,.083],.004,.0025);
    stick(g,M.date,[0,.103,.098],[k*.02,.107,.095],.003,.0018);
    ball(g,flesh,0,.14,.112,.012,.011,.013)
   }
   if(hat==='braids'||(a.female&&hat==='band'))for(let i=0;i<8;i++)
    ball(g,K,k*(.082+.005*sin(i*3)),.216-.037*i,-.056-.01*i,.022,.031,.024)
  }
  form(g,'Nape',hair,[[.294,.07,.087],[.225,.099,.117],[.116,.092,.118],[.066,.072,.09]],14,null,1.06,2*PI-1.06);
  ball(g,hair,0,.248,-.013,.098,.067,.114,12);
  if(hat==='crop'||hat==='braids'){
   for(let i=0;i<8;i++)ball(g,hair,.079*sin(i*.76),.243+.009*sin(4*i),.093*cos(i*.76),.036,.044,.032);
   if(hat==='braids')band(g,t,.245,.104,.126,.021)
  }else if(hat==='straw'){
   lathe(g,M.reed,[[.335,.048,.05],[.31,.103,.109],[.224,.123,.135],[.205,.251,.252],[.19,.256,.256]],16);
   band(g,M.clay,.265,.12,.129,.038)
  }else{
   const m=hat==='veil'?M.linen:t;
   if(hat!=='band')lathe(g,m,[[.333,.002,.002],[.31,.093,.105],[.27,.119,.133],[.219,.114,.135]],14);
   wrap(g,m,.25,.111,.13,.044,.071);
   if(hat==='turban'||hat==='wrap'){
    for(let i=0;i<4;i++){
     const dir=i%2?1:-1,y=.248+i*.022;
     form(g,'Turban folds',m,[[y+.024,.114,.137],[y+.017,.128,.15],[y,.131,.153],[y-.014,.122,.148]],22,
      (p,b)=>{p[1]+=.023*dir*sin(b+.5*i)+.005*cos(3*b)})
    }
    wrap(g,a.job==='elder'?M.indigo:M.linen,.29,.132,.154,.011,-.22)
   }
   if(['hood','shawl','veil','kerchief','wrap'].includes(hat)){
    form(g,'Headcloth',m,[[.276,.109,.134],[.211,.123,.14],[.124,.131,.15],[.044,.153,.161],[-.086,.212,.176,-.04]],26,(p,b,i)=>{p[2]+=(.004+i*.002)*sin(b*7);p[1]+=.006*i*cos(b*3)},hat==='hood'?.69:.94,2*PI-(hat==='hood'?.69:.94))
   }
   if(hat==='kerchief'||hat==='band')ball(g,m,.064,.22,-.101,.051,.031,.043)
  }
  if(a.job==='guard')lathe(g,t,[[.147,.094,.13],[.068,.11,.128],[-.02,.142,.156]]);
  if(a.job==='vendor')for(let i=-3;i<=3;i++)bead(g,M.brass,.086*sin(i*.34),.218+.005*i,.135*cos(i*.34),.011);
  if(a.job==='elder'){
   const silver=paint(0xb8a99a);
   form(g,'Grey beard',silver,[[.154,.09,.058,.014],[.121,.089,.077,.011],[.094,.083,.101,.008],
    [.061,.079,.097,.018],[.02,.068,.079,.029],[-.028,.05,.048,.068],[-.061,.012,.019,.095]],24,
    (p,t,i)=>{p[2]+=.005*sin(t*9+.43*i);p[1]+=.002*i*cos(t*7)},-1.77,1.77);
   for(const k of [-1,1])ball(g,M.ash,.031*k,.114,.104,.038,.012,.016,10).rotation.z=-.35*k
  }
 }
 function jug(g,m,x,y,z,r){
  const p=joint(g,'Coiled clay',x,y,z);p.scale.setScalar(r);
  lathe(p,OasisCraft.surface(m,'oasisClay'),[[.92,.156,.156],[1,.17,.17],[1.01,.238,.238],[.952,.259,.259],[.896,.228,.228],
   [.784,.19,.19],[.684,.218,.218],[.48,.465,.465],[.29,.538,.538],[.06,.54,.54],[-.32,.489,.489],[-.55,.39,.39],[-.76,.19,.19],[-.77,.01,.01]],16);
  lathe(p,M.braid,[[.925,.158,.158],[.918,.002,.002]],16);
  band(p,M.flax,.38,.53,.53,.095);
  for(const k of [-1,1])loop(p,m,k*.42,.55,0,.19,.32,.053)
 }
 function basket(g,herbs){
  lathe(g,M.reed,[[.12,.18,.16],[-.1,.13,.113],[-.11,.01,.01]],10);
  for(let i=0;i<4;i++)band(g,i%2?M.hide:M.sand,.104-.057*i,.18-.012*i,.16-.012*i,.019);
  loop(g,M.reed,0,.099,0,.168,.17,.012);
  if(herbs)for(let i=-3;i<=3;i++)ball(g,i%2?M.olive:M.sage,i*.034,.154+.032*sin(i*5),i%2*.043,.032,.135,.031).rotation.z=i*-.18
 }
 function clothes(g,a,w){
  const j=a.job,c=M[a.cloth],m=M[a.trim],hem=-a.hem;
  const skirt=a.hem>.44,waist=w*shapes[a.base].waist,belt=waist+.029;
  function fold(p,t,i,u){
   const ripple=sin(t*7+.32*i)+.38*cos(t*4-.24*i);
   p[0]*=1+.029*ripple;p[2]*=1+.032*ripple;p[3]=u
  }
  form(g,'Linen',c,[[.499,.087,.09],[.482,w*.65,.101],[.463,w*.882,.123],[.427,w*.985,.138],[.39,w,.149],
   [.312,w*.935,.153,.006],[.229,w*.856,.14,.005],[.159,waist+.014,.134],[.109,waist,.122],[.02,belt,.147],[-.064,.19,.149]],24,fold);
  const skirtW=skirt?.318:.244,skirtD=skirt?.278:.205;
  form(g,'Split tunic',c,[[.045,belt,.148],[-.099,.223,.183],[hem*.66,.172+skirtW*.33,.112+skirtD*.47],[hem+.04,skirtW,skirtD],[hem,skirtW,skirtD]],24,fold);
  const hemM=j==='dyer'||j==='vendor'?m:j==='elder'?M.brass:m;
  band(g,hemM,hem+.052,skirtW+.007,skirtD+.008,j==='dyer'||j==='vendor'?.13:.039);
  band(g,j==='dates'?M.hide:m,.135,belt,.153,.096);
  for(const k of [-1,1])form(g,'Folded sash',m,[[.119,belt+.009,.16],[.098,belt+.014,.165],[.067,belt+.01,.164]],22,
   (p,t)=>{p[1]+=.026*sin(t+.62*k)*k});
  if(!['smith','weaver','helper','baker','potter','stable'].includes(j)){
   ball(g,m,-belt*.72,.094,.129,.046,.043,.034);
   grid(g,'Sash ends',m,6,6,(u,v)=>[-belt*.72+.092*(u-.5)-v*.038,.095-.219*v+.018*sin(4*u),.144+.052*v+.016*sin(7*u+v)])
  }
  band(g,j==='stick'?M.reed:M.hide,.093,belt+.005,.157,.018);
  band(g,m,.505,.104,.103,.046);
  if(['merchant','chase','seer'].includes(j))
   form(g,'Split vest',m,[[.487,.14,.12],[.424,w+.018,.159],[.32,w+.014,.165],[.116,belt+.025,.148]],24,fold,.32,2*PI-.32);
  if(['guard','keeper','rider','scout','seer','herbalist','healer','bow','handler','dance'].includes(j)){
   const len=j==='keeper'?.64:j==='dance'?.26:j==='bow'?.36:.42;
   form(g,'Cape',m,[[.48,.19,.145],[.384,w+.068,.206],[.171,w+.076,.182,-.075],[-len,w+.111,.176,-.169]],16,fold,1.4,2*PI-1.4);
   form(g,'Shawl',m,[[.535,.105,.12],[.46,w,.167],[.37,w+.078,.173]],16,(p,t,i)=>{p[1]-=.09*max(0,cos(t))*i/2+(j==='handler'?.12:.035)*sin(t)});
   bead(g,M.brass,.144,.367,.163,.036)
  }
  if(['smith','weaver','helper','baker','potter','stable'].includes(j)){
   const l=j==='stable'?.53:j==='smith'?.91:.87;
   grid(g,'Work apron',m,6,6,(u,v)=>[(u-.5)*(.221+.17*v),.397-l*v,.166+.108*v-.084*(u-.5)**2]);
   for(const k of [-1,1])stick(g,m,[k*.088,.39,.159],[k*.14,.468,.045],.016);
   if(j==='weaver'||j==='helper'){
    for(let i=0;i<5;i++){
     panel(g,M.linen,0,.014-.085*i,.22+.011*i,.269,.012,.016);
     for(const k of [-1,1])panel(g,M.saffron,k*.08,-.027-.085*i,.224+.011*i,.035,.035,.019).rotation.z=.785
    }
    for(let i=0;i<3;i++)ball(g,[M.lake,M.red,M.saffron][i],.17,.16,.107-i*.061,.047,.056,.048)
   }else for(let i=0;i<7;i++)bead(g,j==='baker'?M.white:j==='smith'?M.iron:M.clay,.104*cos(i*7),.26-.089*i,.18+.011*i,.018+i*.002)
  }
  if(['scout','messenger','sister','scribe','rider','bow'].includes(j)){
   stick(g,M.hide,[-.16,.463,.136],[.22,.014,.184],.024);
   const size=j==='messenger'?1.27:j==='sister'?.76:1;
   const p=joint(g,'Dispatch pouch',.204,0,.126);p.scale.setScalar(size);
   panel(p,M.hide,0,0,0,.195,.218,.092);panel(p,M.date,0,.057,.053,.183,.105,.023);
   bead(p,M.brass,0,.029,.069,.018);
   if(j==='scribe'){
    for(let i=0;i<3;i++)stick(p,M.linen,[i*.057-.063,.078,0],[i*.087-.095,.176+.032*i,0],.024);
    jug(g,M.brass,-.192,.05,.133,.067)
   }
   if(j==='scout'){
    stick(g,M.brass,[-.174,.18,.135],[-.22,.008,.151],.019);
    stick(g,M.hide,[-.22,.01,.15],[-.248,-.14,.136],.028);
    stick(g,M.hide,[-.248,-.14,.136],[-.199,-.22,.146],.028,.004)
   }
   if(j==='bow'){
    stick(g,M.hide,[-.08,.078,-.164],[-.193,.515,-.17],.071);
    for(let i=0;i<4;i++)stick(g,M.reed,[-.189,.476,-.17],[-.31+.048*i,.693+.032*sin(i),-.18],.009)
   }
  }
  if(['merchant','healer','builder'].includes(j))
   for(let i=-2;i<=2;i++){
    const x=.088*i,z=.179-.016*i*i;
    ball(g,M.hide,x,.067,z,.042,.069,.044);bead(g,M.brass,x,.07,z+.042,.01);
    if(j==='builder')stick(g,M.reed,[x,.115,z],[x,.198+.023*cos(i),z],.015)
   }
  if(['seer','beads','elder'].includes(j))for(let i=-6;i<=6;i++)
   bead(g,j==='seer'?M.silver:j==='elder'?M.brass:[M.teal,M.red,M.reed][(6+i)%3],i*.025,.231+.0036*i*i,.192-.0011*i*i,i?.018:.039);
  if(j==='handler')for(let i=0;i<4;i++)loop(g,M.reed,-.091,.251,.177,.091+i*.009,.114+i*.009,.008);
  if(j==='guard')for(const k of [-1,1])for(let i=0;i<3;i++)ball(g,M.hide,k*(w+.033),.458-.051*i,0,.123-i*.007,.075,.176);
  if(j==='keeper'){
   panel(g,M.iron,.238,.031,.091,.113,.193,.117);
   panel(g,M.brass,.238,.036,.101,.121,.132,.128)
  }
 }
 // Hand props use the wrist frame. Rigid two-handed pieces use the chest frame.
 function equipment(g,a){
  const m=M.wood,b=M.brass,t=a.tool;
  switch(t){
   case 'spear': case 'staff': case 'cane': case 'torch':{
    const h=t==='cane'?.65:t==='staff'?.76:1.06;
    stick(g,m,[0,-.947,0],[0,h,0],.023,.019);
    if(t==='spear')lathe(g,M.silver,[[1.32,.001,.001],[1.12,.058,.026],[1.02,.021,.02]],6);
    if(t==='staff'){stick(g,m,[0,.66,0],[.07,.824,0],.041);ball(g,m,.071,.815,0,.054,.062,.057)}
    if(t==='torch'){lathe(g,M.iron,[[1.099,.067,.069],[.966,.033,.033],[.854,.027,.027]],7);band(g,b,1.055,.074,.074,.03)}
    break
   }
   case 'hammer':case 'mallet':
    stick(g,m,[0,-.15,0],[0,.36,0],.024);
    panel(g,t==='hammer'?M.iron:M.hide,0,.32,0,.111,.143,.239);
    break;
   case 'scroll':stick(g,M.white,[-.088,.034,0],[.087,-.043,.111],.032);break;
   case 'vial':jug(g,M.teal,0,.01,0,.086);break;
   case 'paddle':stick(g,m,[0,-.57,.22],[0,.65,-.078],.024);break;
   case 'stick':stick(g,m,[0,-.08,0],[0,.46,.013],.033);stick(g,m,[0,.46,.013],[0,.71,-.115],.03,.009);break;
   case 'bow':
    for(const k of [-1,1])stick(g,m,[0,0,.03],[0,.43*k,-.131],.026,.012);
    stick(g,M.linen,[0,.43,-.131],[0,-.43,-.131],.005);break;
   case 'twig':stick(g,m,[0,-.38,.19],[0,.133,-.066],.015,.008);break;
   case 'rope':for(let i=0;i<3;i++)loop(g,M.reed,0,-.165,.022*i,.112,.186);break;
   case 'basket': case 'herbs':{const p=joint(g,'Creel',0,-.246,0);basket(p,true);break}
   case 'date':case 'fruit':case 'stone':ball(g,t==='fruit'?M.coral:t==='date'?M.date:M.ash,0,.041,.02,t==='fruit'?.074:.043);break;
   case 'jug':case 'pitcher':jug(g,M.clay,0,0,0,t==='jug'?.217:.177);break;
   case 'bowls':for(let i=0;i<3;i++)lathe(g,i===1?M.clay:M.sand,[[.067*i+.09,.182,.182],[.067*i,.118,.118]],10);break;
   case 'crate':
    panel(g,m,0,0,0,.436,.245,.292);
    for(let k=-1;k<=1;k++)panel(g,M.reed,0,k*.094,.151,.45,.061,.018);
    for(let i=-2;i<=2;i++)ball(g,i%2?M.red:M.saffron,i*.079,.128,.046*sin(i*4),.052);break;
   case 'peel':
    stick(g,m,[0,0,-.26],[0,0,.64],.022);
    ball(g,M.hide,0,0,.74,.174,.021,.231);ball(g,M.reed,0,.035,.751,.154,.026,.166);break;
   case 'shuttle':case 'spindle':
    stick(g,m,[-.147,0,0],[.129,0,0],.017);
    ball(g,M.red,0,0,0,.101,.038,.037);break;
   case 'incense':
    for(const i of [-1,1])stick(g,b,[0,0,0],[i*.093,-.206,0],.004);
    lathe(g,b,[[-.2,.104,.104],[-.271,.062,.062],[-.28,.01,.01]]);break;
   case 'reeds':for(let i=-4;i<=4;i++)stick(g,M.reed,[-.26,i*.013,0],[.26,i*.016,.033*cos(i)],.008);break;
   case 'fan':for(let i=-5;i<=5;i++)stick(g,i%2?M.reed:M.sage,[0,0,0],[.264*sin(.157*i),.29*cos(.157*i),0],.009,.028);break;
   case 'brush':panel(g,m,0,.01,0,.126,.082,.13);panel(g,M.reed,0,0,.076,.146,.105,.052);break
  }
 }
 const carried=new Set(['pitcher','bowls','crate','jug','yoke']);
 const handsFree=new Set(['satchel','sling','mail','hen','shawl','beads','pouches','knife','ribbon','splash']);
 function rig(a,far=false){
  const body=joint(null,a.role),root=joint(body,'Pelvis'),torso=joint(root,'Spine',0,.056,0),head=joint(torso,'Gaze',0,.488,0);
  const shape=shapes[a.base],w=.217*a.build*shape.shoulder,L=.4-.07*a.young,j=a.job,m=M[a.trim],dyed=M[a.cloth];
  const skin=paint([0xb26f50,0xc27f59,0xd09570,0xaf6f4d,0xbd7955][a.index%5]);
  const arms=[],legs=[],r={body,root,torso,head,arms,legs,L,far,w};
  body.scale.setScalar(a.scale);head.scale.setScalar(1+.29*a.young);
  if(far){
   lathe(torso,dyed,[[.48,.109,.084],[.397,w,.136],[.09,w*.77,.13],[-a.hem,.243,.204]],7);
   band(torso,m,.136,w*.94,.168,.1);
   ball(head,skin,0,.175,0,.1,.139,.112,6);
   lathe(head,a.hat==='crop'?M.braid:m,[[.33,.028,.026],[.282,.122,.137],[.205,.105,.119]],7)
  }else{
   fixed(torso,g=>clothes(g,a,w));fixed(head,g=>face(g,a,skin))
  }
  for(const k of [-1,1]){
   const hip=joint(root,'Hip',.102*k,0,0),knee=joint(hip,'Knee',0,-L,0),ankle=joint(knee,'Ankle',0,-L,0);
   const shoulder=joint(torso,'Sleeve',k*w,.391,0),elbow=joint(shoulder,'Elbow',0,-.31,0),hand=joint(elbow,'Wrist',0,-.29,0);
   arms.push({shoulder,elbow,hand});legs.push({hip,knee,ankle});
   const bare=a.age<=7,rolled=bare||['potter','skip','builder','dyer','hauler'].includes(j);
   const short=['smith','carrier','baker','potter','builder','dyer','hauler','chase','herbalist'].includes(j);
   const pants=j==='dates'?m:j==='rider'||j==='scout'?M.flax:M.sand;
   // The elbow, wrist, ankle and IK targets stay at their old pivots.
   if(far){
    lathe(hip,pants,[[.04,.107,.123],[-.18,.103,.107],[-L,.082,.082]],6);
    lathe(knee,rolled?skin:M.flax,[[.027,.08,.084],[-.12,.078,.081],[-L-.028,.044,.053]],6);
    ball(ankle,bare?skin:M.hide,0,-.064,.049,.072,.061,.136,6);
    lathe(shoulder,short?skin:dyed,[[.065,.023,.03],[.012,.093,.091],[-.162,.075,.08],[-.32,.064,.066]],6);
    lathe(elbow,short||a.child?skin:dyed,[[.028,.067,.07],[-.093,.071,.072],[-.304,.041,.042]],6)
   }else{
    lathe(hip,pants,[[.048,.078,.103],[0,.109,.126],[-L*.38,.108,.115],[-L*.68,.094,.102],[-L+.034,.084,.088],[-L-.024,.078,.082]],14);
    lathe(knee,rolled?skin:M.flax,[[.034,.073,.079],[0,.081,.083],[-.087,.08,.085,-.009],[-L*.48,.069,.074,-.012],
     [-L*.82,.048,.055,-.005],[-L-.028,.044,.053]],14);
    const shoe=bare?skin:M.hide;
    fixed(ankle,g=>{
     const f=shape.foot;
     form(g,'Instep',shoe,[[.012,.043,.047],[0,.055,.063],[-.038,.063,.086,.02],[-.059,.069,.119,.042],
      [-.077,.072,.138,.054],[-.104,.07,.14,.056],[-.122,.058,.115,.049],[-.124,.001,.001,.05]],16,
      (p,t)=>{p[0]*=f*(.935+.085*cos(t));p[2]*=f});
     if(!bare)lathe(g,M.date,[[-.094,.073,.142,.054],[-.108,.073,.141,.054],[-.123,.061,.127,.054]],16)
    });
    lathe(shoulder,short?skin:dyed,[[.081,.017,.024],[.072,.052,.057],[.048,.079,.081],[.012,.093,.091],[-.063,.087,.089],
     [-.142,.079,.081,.006],[-.236,.067,.071],[-.316,.061,.065,-.003]],14);
    lathe(elbow,short||a.child?skin:dyed,[[.029,.058,.063],[.003,.069,.072],[-.05,.073,.077],[-.112,.065,.07],
     [-.192,.051,.058],[-.272,.038,.043],[-.295,.037,.042]],14);
    if(short&&j!=='carrier'&&j!=='hauler')band(shoulder,dyed,.027,.096,.098,.174);
    if(rolled&&j!=='dates')band(knee,pants,.03,.091,.092,.085);
    if(j==='builder'||j==='hauler')for(let i=0;i<3;i++)band(knee,M.linen,.036-i*.046,.086,.092,.032);
    if(j==='dyer')band(elbow,M.indigo,-.064,.07,.078,.125);
    if(j==='vendor'||j==='fan')for(let i=0;i<3;i++)band(elbow,M.copper,-.19-i*.032,.059,.061,.018);
    else if(!short&&a.age>6)band(elbow,m,-.193,.057,.066,.033);
    // Deltoid and forearm volumes taper to a separate palm, thumb and
    // grouped fingertips, with the held object still centred on the grip.
    fixed(hand,g=>{
     const h=shape.hand;
     lathe(g,skin,[[.028,.031*h,.038],[.001,.039*h,.046,.005],[-.033,.039*h,.051,.009],[-.059,.027*h,.042,.009]],12);
     ball(g,skin,-.037*k,-.018,.039,.018,.037,.021,8).rotation.z=-k*.45;
     for(let i=0;i<4;i++)ball(g,skin,-.007*k,-.059+.004*abs(i-1),.041-i*.021,.023*h,.032-.003*abs(i-1),.0125,7).rotation.z=-k*.34
    });
    if(!bare)band(ankle,M.hide,-.043,.062,.072,.044)
   }
  }
  if(far)return r;
  const piece=r.gear=joint(carried.has(a.tool)?torso:arms[1].hand,'Work kit');
  if(!handsFree.has(a.tool))fixed(piece,g=>equipment(g,a));
  if(j==='smith'){
   r.tongs=joint(arms[0].hand,'Tongs');
   for(const k of [-1,1])stick(r.tongs,M.iron,[k*.035,0,-.13],[-k*.014,0,.29],.013)
  }
  if(j==='carrier'){
   stick(piece,M.wood,[-.704,0,0],[.704,0,0],.036);
   r.pots=[-1,1].map(k=>{
    const pot=joint(piece,'Free-hanging amphora',.634*k,0,0);
    fixed(pot,g=>{
     for(const l of [-1,1])stick(g,M.reed,[0,0,0],[.115*l,-.433,0],.009);
     jug(g,M.clay,0,-.536,0,.212)
    });return pot
   })
  }
  if(j==='runner'||j==='dance'){
   r.train=[];let base=j==='dance'?torso:arms[0].hand;
   for(let i=0;i<7;i++){
    base=joint(base,'Streamers',i?0:-.081,i||j==='runner'?0:.413,i?-.163:-.113);
    grid(base,'Silk',i%3?M.saffron:M.clay,2,2,(u,v)=>[(u-.5)*.202,v*.009-.021*sin(u*pi),-.17*v]);r.train.push(base)
   }
  }
  // Rigid baked groups already carry local UVs. Only visit the loose
  // limb panels once, when their near rig is first allocated.
  body.traverse(o=>{if(o.isMesh&&o.geometry.userData.grid)OasisCraft.tile(o)});
  return r
 }
 // Solve two links in the vertical plane of the destination. Counter-rotate
 // the wrist so bowls stay level as the elbow bends or the shoulder sways.
 function reach(r,i,x,y,z){
  const {shoulder,elbow,hand}=r.arms[i],dx=x-(i?1:-1)*r.w,dy=.391-y,d=hypot(dx,z);
  const l=clamp(hypot(d,dy),.09,.5999),bend=Math.acos(clamp((l*l-.31*.31-.29*.29)/(.62*.29),-1,1));
  const yaw=Math.atan2(dx,z),angle=-Math.atan2(d,dy)+Math.atan2(.29*sin(bend),.31+.29*cos(bend));
  shoulder.rotation.set(angle,yaw,0,'YXZ');elbow.rotation.x=-bend;
  hand.rotation.set(bend-angle,-yaw,0,'XYZ')
 }
 function pose(a,r,state,w){
  const {body,torso,root,head,L,far}=r,j=a.job,t=a.clock,p=a.phase;
  const beat=sin(2.5*t+p),breath=sin(2*t+p),move=a.walk,work=a.work*(1-move);
  const sit=(j==='basket'||j==='helper'?work:0),rest=a.rest,run=a.run*move;
  const crouch=work*(j==='draw'?.89:j==='bow'?.42+.29*beat:j==='splash'?.53+.28*beat:j==='gather'?.33*(beat+1):0)+rest*.62;
  const lift=work*(j==='beads'?.177*max(0,sin(4.26*t))**3:0);
  const lean=(j==='elder'?.131:.023)+.133*run+.49*crouch+work*(j==='smith'?.16-.09*beat:j==='skip'?.176+.15*beat:j==='healer'||j==='stable'?.168:0);
  const swing=sin(a.stride),base=2*L+.125;
  const h=base+.009*breath-(.022+.026*run)*abs(swing)*move-.343*crouch-(base-.213)*sit+lift;
  body.position.set(a.x,floorLevel(a.x,a.s),-a.s);body.rotation.y=a.angle+(j==='dance'?a.spin:0);
  root.position.y=h;torso.rotation.set(lean+.27*a.shield,-.126*swing*move+.09*beat*work,.022*beat+.032*move*swing);
  head.rotation.set(-.57*lean+.045*breath+.56*crouch-.47*a.awe+.23*a.shield,.23*sin(t*.83+p),.039*beat);
  for(let i=0;i<2;i++){
   const {hip,knee,ankle}=r.legs[i],k=i?1:-1;
   const dz=k*swing*(.297+.121*run)*move+.101*crouch;
   const dy=h-.125-lift-max(0,k*cos(a.stride))*(.107+.08*run)*move;
   const angle=Math.acos(clamp(hypot(dy,dz)/(2*L),0,1));
   hip.rotation.set((-Math.atan2(dz,dy)-angle)*(1-sit)-1.45*sit,k*.7*sit,0,'YXZ');
   knee.rotation.set(2*angle*(1-sit),-k*2.16*sit,0,'YXZ');
   ankle.rotation.x=-(hip.rotation.x+knee.rotation.x)*(1-sit);
   const arm=r.arms[i];
   arm.shoulder.rotation.set(-.025+k*(.52+.19*run)*move*swing+.033*beat,0,k*.123);
   arm.elbow.rotation.x=-.22-.57*run;arm.hand.rotation.set(0,0,0);
   if(rest>.04)reach(r,i,k*.103,-.002,.32)
  }
  if(far){body.updateMatrixWorld(true);return}
  const kit=r.gear,cycle=sin(t*4+p),tap=sin(t*5+p),s=work;
  const busy=state.state==='IDLE_WORK'&&!state.pending;
  kit.visible=busy;kit.rotation.set(0,0,0);kit.position.set(0,0,0);
  if(r.tongs)r.tongs.visible=busy;
  if(busy)switch(a.tool){
   case 'yoke':
    kit.position.set(0,.493,-.014);kit.rotation.z=.05*swing*move;
    for(let i=0;i<2;i++){
     reach(r,i,(i?1:-1)*.435,.49,.024);
     r.pots[i].rotation.set(-lean+.173*move*sin(a.stride-.58+i*.58)+.034*beat,0,-kit.rotation.z)
    }break;
   case 'spear': case 'torch':case 'staff':case 'cane':
    reach(r,1,.321,.052+.034*move,.296+.082*move*swing);
    kit.rotation.x=-lean+.086*beat+(j==='keeper'?-.48*s*max(0,beat):0);
    if(j==='elder')reach(r,0,-.32,.205+.129*beat,.32);break;
   case 'scroll':case 'vial':case 'fruit':
    reach(r,1,.17,.126+.112*beat,.33);reach(r,0,-.218,.107+.054*cycle,.347);break;
   case 'pitcher':case 'bowls':case 'crate':case 'jug':{
    const jug=a.tool==='jug',cx=jug?.217:0,width=jug?.118:a.tool==='pitcher'?.101:.193;
    kit.position.set(cx,.068,.351);kit.rotation.x=-lean;
    for(let i=0;i<2;i++)reach(r,i,cx+(i?width:-width),a.tool==='bowls'?0:.066,.366);
    break
   }
   case 'hammer':case 'mallet':case 'stick':
    reach(r,1,.192,.132+.223*tap*s,.399-.108*tap*s);
    kit.rotation.x=.82-.93*tap*s;
    if(r.tongs)reach(r,0,-.129,-.015,.376);
    break;
   case 'knife':case 'satchel':case 'caneGuard':
    if(s>.3)reach(r,1,.095,.628,.191);break;
   case 'peel':reach(r,1,.15,.136+.041*beat,.33+.111*beat);kit.rotation.x=.056+.068*beat;break;
   case 'shuttle':case 'spindle':case 'reeds':
    for(let i=0;i<2;i++)reach(r,i,(i?.147:-.148)+.086*cycle,.078+.05*(i?beat:-beat),.339);break;
   case 'brush':reach(r,1,.135,.174+.159*tap,.391+.044*cycle);break;
   case 'fan':reach(r,1,.213,.244,.322);kit.rotation.x=.78*cycle;break;
   case 'stone':reach(r,1,.241,.216-.189*cycle,.26+.241*cycle);break;
   case 'twig':reach(r,1,.107+.17*cycle,-.094,.291);kit.rotation.x=.18;break;
   case 'date':reach(r,1,.084,.44+.113*beat,.223);break;
   case 'splash':case 'beads':case 'shawl':
    for(let i=0;i<2;i++)reach(r,i,(i?1:-1)*(j==='dance'?.663:.266),j==='splash'?-.11+.096*cycle:.251+.17*beat,.265);
    break;
   case 'bow':reach(r,1,.24,.078,.313);break;
   case 'incense':reach(r,1,.203,.192,.312);kit.rotation.x=.266*beat;break;
   case 'basket':case 'herbs':reach(r,1,.396,.167,.197);break;
   case 'paddle':
    reach(r,1,.142+.129*beat,.07,.363+.083*cycle);reach(r,0,.07+.129*beat,.353,.327+.083*cycle);break;
   case 'pouches':reach(r,0,-.112,.179+.147*beat,.392);break
  }
  if(r.train)for(let i=0;i<7;i++){
   const f=t*5.9-.77*i;
   r.train[i].rotation.set(.125*sin(f)-(i===0?.44*(1-move):.032),.125*cos(f)+w.windStrength*.083,.081*beat)
  }
  if(a.shield>.1||a.awe>.1)reach(r,0,.013,.414+.15*a.shield,.231);
  body.updateMatrixWorld(true)
 }
 return {cast,rig,pose,M,ball,stick,panel,lathe,loop,basket,jug}
})();
