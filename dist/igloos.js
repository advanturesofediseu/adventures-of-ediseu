const viewIgloos0={};
// The snow houses cluster on the east shelf of the third lake. The courtyard
// stays clear of the fishing ledge and the bear's approach on the south bank.
const snowVillage=(()=>{
 const pin={id:'igloos',x:67.4,s:1448,en:'Lakeside Igloos',ka:'იგლუები ტბასთან'};
 const coves=[
  {id:'bibi',x:14.808133,s:1778.67096,en:'Bibi & Marina',ka:'ბიბი და მარინა'},
  {id:'megi',x:170.500347,s:1953.55468,en:'Gates & Megi',ka:'გეიტსი და მეგი'}
 ];
 const [west,north]=coves;
 const homes=[[69,1435,1],[76,1447,1.08],[67,1461,.94],[54,1426,.91],
  [west.x,west.s,1.48,-Math.PI/2,'Bibi & Marina'],
  [north.x-5.9,north.s+8.5,1.08,0,'Gates'],
  [north.x+5.9,north.s+8.5,1.12,0,'Megi']];
 const people=[
  {name:'Liza',ka:'ლიზა',x:68.6,s:1449.5,angle:-.62,woman:true,
   words:['The lake freezes at the edges first. See those dark patches? That’s where the fish gather.','ტბა ჯერ ნაპირებთან იყინება. იმ მუქ ლაქებს ხედავ? იქ იკრიბებიან თევზები.']},
  {name:'Dachi',ka:'დაჩი',x:68.8,s:1446.6,angle:-2.24,woman:false,
   words:['Cold from the wind? Follow the river to the falls near Highland Castle. The springs there stay warm all winter.','ქარში შეგცივდა? მდინარეს მთის ციხესთან მდებარე ჩანჩქერამდე გაჰყევი. იქ წყაროები მთელი ზამთარი თბილია.']}
 ];
 const neighbors=[
  ['Bibi','ბიბი',false,4,'The penguins know the shoals better than I do. Follow me out to the open water.','პინგვინებმა ჩემზე უკეთ იციან, სადაა თევზი. ტბაში გამომყევი.'],
  ['Marina','მარინა',true,4,'I smoke the morning catch over alder. Two coins for a piece to take with you.','დილით დაჭერილ თევზს ვბოლავ. ერთი ნაჭერი ორი მონეტა ღირს.'],
  ['Gates','გეიტსი',false,5,'Mine is the western door. I keep dry wood by the lake for the long nights.','ჩემი კარი დასავლეთითაა. გრძელი ღამეებისთვის ტბასთან მშრალ შეშას ვინახავ.'],
  ['Megi','მეგი',true,6,'Look for the red stitching on the eastern door. Come in and warm yourself.','აღმოსავლეთის კარზე წითელ ნაქარგს დაინახავ. შემოდი და გათბი.']
 ].map(([name,ka,woman,home,en,ge],i)=>({name,ka,woman,home,words:[en,ge],variant:1+(i>>1),seller:i===1,arcticAdult:true}));
 const residents=people.concat(neighbors);
 const snow=[0xd1e5f2,0xdef0f9,0xf1fafc,0xe9f3ff,0xdbeaf8].map(t=>paint(t,.06));
 const seam=paint(0x90b2cd),shade=paint(0x263647),ivory=paint(0xecd2a0,.3);
 ivory.coat=1;
 // A shallow bevel around every block leaves packed blue snow between courses.
 // Both the bed routes and collision probes use the same doorway coordinates.
 const rooms=[];
 const nearRoom=(x,s)=>s>1419&&s<1468&&x>47&&x<83||s>1770&&s<1787&&x>6&&x<23||s>1955&&s<1968&&x>158&&x<183;
 function inside(p,pad=0){
  if(!p||!nearRoom(p.x,p.s)||p.eagle)return;
  return rooms.find(r=>r.contains(p.x,p.s,pad))
 }
 function level(x,s,ground){
  if(!nearRoom(x,s))return ground;
  for(const r of rooms){
   const u=r.u(x,s),v=r.v(x,s);
   if(u*u+v*v<10.6||Math.abs(u)<1.28&&v>0&&v<5.24)
    return ground+Math.max(0,r.y-ground)*seaSmooth((5.24-v)/2.31)
  }
  return ground
 }
 function roomFor(x,s,size,a,y,owner){
  const c=cos(a),d=sin(a);
  const r={x,s,size,y,a,owner,
   u:(X,S)=>((X-x)*c+(S-s)*d)/size,v:(X,S)=>((X-x)*d-(S-s)*c)/size,
   point:(u,v)=>({x:x+size*(u*c+v*d),s:s+size*(u*d-v*c)}),
   contains(X,S,pad=0){
    const u=this.u(X,S),v=this.v(X,S);
    return u*u+v*v<(3.12+pad)**2||Math.abs(u)<1.14+pad&&v>0&&v<4.88+pad
   }
  };
  r.fire=r.point(-1.96,.04);
  const bedU=owner?(size>1.3?[-.76,.76]:[0]):[-1,0,1];
  r.beds=bedU.map(u=>r.point(u,-1.23));
  const solid=(u,v,w,h=3,part='wall')=>{
   const p=r.point(u,v);
   boundary(p.x,p.s,w*size,w*size,h*size);
   Object.assign(barriers.at(-1),{home:true,part})
  };
  for(let i=0;i<=36;i++){
   const t=.458+(2*pi-.916)*i/36;
   solid(3.06*sin(t),3.06*cos(t),.5)
  }
  for(const side of [-1,1])for(let i=0;i<=4;i++)solid(1.32*side,2.54+i*.493,.5,2.49,'jamb');
  solid(-1.96,.04,1.05,1,'hearth');
  for(const u of bedU)for(const v of [-1.33,-2.03])solid(u,v,.76,.44,'bed');
  for(const v of [-.22,.52,1.26])solid(2.03,v,.67,.85,'table');
  return r
 }
 function furnishings(owner){
  const large=owner==='Bibi & Marina',east=owner==='Megi';
  const g=joint(null,'Sleeping chamber');
  const fur=paint(0xf3dabc),rust=paint(0x9d4837),umber=paint(0x58362b),golden=paint(0xe5ad5b);
  const timber=paint(0x784934),felt=paint(0x325362),coals=paint(0xff782d);
  timber.coat=1;
  rod(g,'Packed floor',paint(0xb2becc),[0,-.74,0],[0,-.012,0],3.27,3.24,36);
  oval3(g,'Hide rug',umber,0,.005,.35,1.66,.033,1.56,22,4);
  oval3(g,'Wool',rust,0,.025,.35,1.52,.029,1.4,22,4);
  for(let i=0;i<30;i++){
   const a=i*pi/15,p=joint(g,'Stitch',1.37*sin(a),.051,.35+1.24*cos(a));
   p.rotation.y=a+pi/4;block3(p,'Diamond',golden,0,0,0,.111,.014,.111)
  }
  if(owner){
   const textile=paint(east?0x973f34:large?0x386875:0x3a4962);
   // A suspended hide lining, embroidered edge, and a low shelf of supplies.
   for(let j=0;j<3;j++){
    const start=pi+(j-1)*.52;
    grid(g,'Quilted lining',j===1?textile:umber,22,8,(u,v)=>{
     const a=start+(u-.5)*.51,d=2.32+.38*v+.038*cos(u*31);
     return [d*sin(a),1.81-v*(1.13+.073*cos(6*u)),d*cos(a)]
    });
    for(let i=0;i<9;i++){
     const a=start+(i-4)*.051;
     const knot=joint(g,'Ivory inlay',2.48*sin(a),1.08,2.48*cos(a));
     knot.rotation.y=a;knot.rotation.z=pi/4;
     block3(knot,'Stitch',i%2?golden:fur,0,0,0,.087,.087,.02)
    }
   }
   for(const side of [-1,1]){
    const lamp=joint(g,'Oil lamp',side*1.63,1.38,-1.4);
    rod(lamp,'Cord',leather,[0,0,0],[0,1.05,0],.009);
    rod(lamp,'Dish',bronze,[0,-.08,0],[0,0,0],.065,.14,14);
    oval3(lamp,'Wick',golden,0,.05,0,.048,.098,.048)
   }
   if(large){
    for(let i=0;i<4;i++){
     const z=.77-i*.31;
     oval3(g,'Cured char',i%2?rust:golden,2.23,.763,z,.082,.038,.169,10,5);
    }
    for(let i=0;i<6;i++)rod(g,'Kindling',wood3,[-2.22,.12+.14*(i>>1),-.74-i%2*.17],[-1.62,.12+.14*(i>>1),-.74-i%2*.17],.087)
   }
  }
  for(const i of large?[-.76,.76]:owner?[0]:[-1,0,1]){
   const b=joint(g,'Fur bed',i,0,-1.64);
   block3(b,'Base',timber,0,.14,0,.94,.27,1.82);
   for(const k of [-1,1]){
    rod(b,'Bed rail',wood3,[k*.438,.25,-.94],[k*.438,.25,.94],.053);
    for(let j=0;j<10;j++)oval3(b,'Fleece',j%3?fur:ivory,.389*k,.34,-.78+j*.17,.115,.083+.017*cos(j*4),.124,6,4)
   }
   oval3(b,'Down',fur,0,.319,0,.491,.127,1,12,6);
   oval3(b,'Bolster',ivory,0,.43,-.56,.408,.113,.24,10,5);
   block3(b,'Woven cover',(east||i<0)?rust:felt,0,.408,.48,.946,.075,.718);
   for(const z of [.2,.283,.74])block3(b,'Trim',golden,0,.448,z,.948,.012,.034)
  }
  const stove=joint(g,'Stone fireplace',-1.96,0,.04);
  for(let i=0;i<12;i++){
   const a=i*pi/6;
   for(let j=0;j<(sin(a)<-.43?4:1);j++)oval3(stove,'Stone',i%2?stone3:shade,.51*sin(a),.108+.169*j,.51*cos(a),.189,.133,.17,7,4)
  }
  for(const k of [-1,1]){
   rod(stove,'Log',wood3,[k*.24,.167,-.27],[-k*.24,.19,.27],.089);
   rod(stove,'Trivet',blackIron,[0,0,k*.49],[0,.98,k*.49],.026)
  }
  rod(stove,'Iron bar',blackIron,[0,.98,-.58],[0,.98,.58],.028);
  rod(stove,'Hook',blackIron,[0,.69,0],[0,.99,0],.013);
  oval3(stove,'Pot',blackIron,0,.61,0,.245,.17,.245,10,6);
  oval3(stove,'Embers',coals,0,.197,0,.36,.047,.32,10,4);
  for(let i=0;i<7;i++)rod(stove,'Fire',i%2?coals:golden,[.19*sin(i),.19,.17*cos(i)],[.1*sin(i),.4+.13*sin(i*5),.13*cos(i)],.094,.003,6);
  const t=joint(g,'Supplies',2.03,0,.44);
  for(const k of [-1,1])for(const j of [-1,1])block3(t,'Leg',umber,k*.24,.33,j*.68,.091,.66,.09);
  block3(t,'Board',timber,0,.665,0,.75,.091,1.66);
  for(const z of [-.31,.12,.56]){
   rod(t,'Bowl',ivory,[-.12,.71,z],[-.12,.822,z],.083,.15,12);
   rod(t,'Stew',rust,[-.12,.819,z],[-.12,.827,z],.13)
  }
  oval3(t,'Jug',rust,.1,.91,-.565,.155,.218,.155,10,6);
  rod(t,'Rim',golden,[.1,1.04,-.565],[.1,1.17,-.565],.075,.097,10);
  block3(t,'Chest',wood3,0,.24,-1.41,.66,.49,.851);
  for(const z of [-1.69,-1.13])block3(t,'Band',bronze,0,.26,z,.675,.49,.066);
  return bakeScenery(g)
 }

 function dome(low){
  const g=joint(null,low?'Snow house silhouette':'Snow house');
  const n=low?16:36;
  const point=(a,b,dr=0)=>[(3.28+dr)*cos(b)*sin(a),.22+(3.02+dr)*sin(b),(3.28+dr)*cos(b)*cos(a)];
  // Leave the same opening in the outside and the inward-facing courses.
  for(let row=-2;row<9;row++){
   const b0=row*.174-.012,b1=row===8?pi/2:b0+.174;
   const cut=b=>row<5?Math.asin(1.17/(3.28*cos(b))):0;
   const arc=(u,b)=>cut(b)+(2*pi-2*cut(b))*u;
   const count=Math.max(6,Math.round(23*cos((b0+b1)/2)));
   for(const inner of [false,true]){
    if(low&&inner)continue;
    grid(g,'Mortar',low?snow[1]:inner?paint(0x8499ae):seam,n,2,(u,v)=>{
     const b=b1-v*(b1-b0);return point(arc(u,b),b,inner?-.15:-.012)
    },inner)
   }
   if(low)continue;
   for(let i=0;i<count;i++){
    const dr=.061+.01*sin(i*12.5+row*4);
    for(const inner of [false,true]){
     grid(g,'Cut snow',inner?[snow[2],snow[0],snow[1],snow[0],snow[4]][(i+row+5)%5]:snow[(row+3*i+5)%5],3,3,(u,v,k,j)=>{
      const b=b1-[0,.07,.93,1][j]*(b1-b0);
      const a=arc((i+[0,.045,.955,1][k])/count,b);
      return point(a,b,(inner?-.15:-.012)+(k&&j&&k<3&&j<3?(inner?-.042:dr):0))
     },inner)
    }
   }
  }
  if(!low){
   oval3(g,'Capstone',snow[2],0,3.19,0,.71,.121,.71,20,6);
   for(let i=0;i<12;i++){
    const a=i*2.4;if(cos(a)>.66)continue;
    oval3(g,'Wind drift',snow[1],3.13*sin(a),-.21,3.13*cos(a),.84,.44+.2*cos(i*13),.94,8,4)
   }
   rod(g,'Vent',shade,[0,3.28,0],[0,3.318,0],.17,.17,10)
  }
  const arch=joint(g,'Entrance',0,1.46,4.72);
  for(const k of [-1,1])for(let j=0;j<5;j++)
   block3(arch,'Side wall',snow[(j+1)%4],k*1.34,-1.21,-.311-j*.62,.44,2.44,.625);
  for(let j=0;j<5;j++)for(let i=0;i<11;i++){
   const a=(i-5)*pi/11,wedge=joint(arch,'Lintel');
   wedge.rotation.z=a;
   block3(wedge,'Snow block',snow[(i+j)%5],0,1.34,-.31-j*.62,.335,.455,.627,1.36);
   grid(wedge,'Soffit',snow[0],1,1,(u,v)=>[(u-.5)*.34,1.108,-.62*(v+j)])
  }
  if(!low)for(const k of [-1,1]){
   rod(g,'Rolled hide',leather,[k*1.05,-.82,4.69],[k*1.05,1.65,4.69],.087,.13);
   for(let i=0;i<3;i++)rod(g,'Bindings',gold,[k*1.05,.17+i*.53,4.69],[k*1.05,.21+i*.53,4.69],.131)
  }
  return bakeScenery(g)
 }
 let built=false;
 function build(){
  if(built)return;
  built=true;
  const detailed=dome(false),far=dome(true),decor=furnishings();
  for(const [x,s,size,bearing,owner] of homes){
   const angle=bearing??Math.atan2(pin.x-x,s-pin.s),y=terrainLevel(x,s)+(owner?.32:.49);
   const at=template=>{
    const g=template.clone();g.scale.setScalar(size);
    g.position.set(x,y,-s);g.rotation.y=angle;g.updateMatrixWorld();return g
   };
   const room=roomFor(x,s,size,angle,y,owner),floor=joint(null,'Threshold');
   grid(floor,'Packed snow ramp',snow[0],6,15,(u,v)=>{
    const a=(u-.5)*2.42,b=2.93+2.31*v,p=room.point(a,b);
    return [p.x,y+(floorLevel(p.x,p.s)-y)*seaSmooth((b-2.93)/2.31)+.009,-p.s]
   });
   if(owner){
    const banner=joint(floor,'Door binding',x,y,-s);banner.rotation.y=angle;banner.scale.setScalar(size);
    for(const k of [-1,1]){
     for(let j=0;j<4;j++)rod(banner,'Dyed hide',paint(owner==='Megi'?0xb54433:owner==='Gates'?0x30445e:0x267577),[k*1.05,.4+.31*j,4.69],[k*1.05,.54+.31*j,4.69],.133,.133,10);
     oval3(banner,'Whalebone finial',ivory,k*1.05,1.66,4.69,.1,.14,.1)
    }
   }
   rooms.push(room);
   structures.push({g:at(detailed),x,s,r:7*size,far:at(far),chamber:at(owner?furnishings(owner):decor),step:bakeScenery(floor)})
  }
  for(const a of people)a.y=floorLevel(a.x,a.s)
  if(typeof household!=='undefined')household.build()
 }
 // The two supplied paintings share a 1536 × 2048 reference space. Each
 // garment panel gets its own swatch, so sleeves and hair stay off the face.
 atlasSize.liza=atlasSize.dachi=[1536,2048];
 function head(female,cut,variant){
  const g=joint(null,'Head');
  const hair=cut(female?[707,207,795,250]:[731,177,841,212],.028);
  const tone=paint(female?0xe6b399:0xae7656);
  const face=cut(female?[713,222,883,453]:[693,226,878,464]);
  // Cross sections of the skull. Smooth relief follows the landmarks in
  // the portrait atlas, so the eyes recede and the nose reads in profile.
  const rows=[[.242,.043,.058],[.212,.081,.092],[.182,.093,.098],[.164,.097,.097],[.151,.097,.098],[.14,.096,.096],[.132,.096,.096],[.123,.095,.098],[.111,.094,.099],[.10,.093,.1],[.089,.091,.102],[.081,.088,.102],[.072,.086,.101],[.063,.083,.102],[.052,.078,.102],[.041,.073,.098],[.031,.065,.096],[.018,.051,.093],[.009,.035,.084],[.003,.013,.068],[0,.001,.044]];
  const bell=(d,w)=>Math.exp(-((d/w)**2));
  grid(g,'Portrait',face,36,rows.length-1,(u,v,i,j)=>{
   const [y,r,d]=rows[j],a=(u-.5)*pi,q=cos(a),x=r*sin(a),b=Math.abs(x);
   const cheek=.009*bell(b-.055,.026)*bell(y-.098,.023);
   const orbit=bell(b-.038,.024)*(.007*bell(y-.157,.012)-.01*bell(y-.137,.011));
   const mouth=bell(x,.03)*(.005*bell(y-.069,.005)+.005*bell(y-.056,.005));
   const nose=.018*bell(x,.012)*bell(y-.113,.041)+.026*bell(x,.015)*bell(y-.095,.012)+.012*bell(b-.016,.009)*bell(y-.089,.007);
   const jaw=variant===1?1+.105*bell(y-.054,.05):variant===2?.933:1;
   return [x*jaw,y,q*(d+cheek+orbit+mouth+nose*(female?.82:1)),.5+.493*sin(a)*Math.min(1,r/.076),1-y/.242]
  });
  form(g,'Nape',hair,rows.map(([h,r,d])=>[h,r+.003,d+.014]),18,null,pi*.5,1.5*pi);
  rod(g,'Neck',tone,[0,-.084,-.016],[0,.083,-.016],.077,.067);
  const cap=variant===2?paint(female?0x5e2d2c:0x423733):hair;
  // Swept hairline and tapered locks instead of solid ball curls.
  const part=variant===1?.5:-.24;
  grid(g,'Crown',cap,42,11,(u,v)=>{
   const a=u*2*pi+.46*(1-v),c=cos(a),front=seaSmooth((c-.44)/.42);
   const h=.177+.014*variant+.009*sin(4*a+part);
   const base=(female?.017:.103)*(1-front)+h*front;
   const r=(.112+.004*cos(17*a+v*6)+.009*(variant===2))*Math.sqrt(Math.max(.001,1-(1-Math.min(1,v*1.96))**2));
   return [r*sin(a),.303+.015*(variant===2)-(.303+.015*(variant===2)-base)*v,r*c*1.14-.014,u,v]
  },false,true);
  for(let i=0;i<24;i++){
   const a=2*pi*i/24,front=seaSmooth((cos(a)-.5)/.42);
   const end=(variant===2?.027:0)+(female?.015:.105)+(.172+(female?.018:0)-(female?.015:.105))*front+.013*sin(i*3.6);
   grid(g,'Lock',hair,4,6,(u,v)=>{
    const b=a+.25*(u-.5)*(1-v*v)+part*(1-v)*.68+.05*sin(6*v+i);
    const r=(.116+.007*sin(pi*u)+.003*sin(i*6))*(.73+.27*sin(v*2.4));
    return [r*sin(b),.259+(end-.259)*v,r*cos(b)*1.08-.012,u,v]
   })
  }
  if(!female&&variant!==2){
   for(let i=0;i<17;i++){
    const a=i*2.4,r=.023+.074*(i/17)**.56;
    oval3(g,'Waves',hair,r*sin(a),.282-.049*(i/17)+.006*sin(i),.012+r*cos(a),.033,.035,.039,8,5)
   }
  }
  if(variant===2){
   form(g,'Woven cap',cap,[[.327,.001,.001],[.313,.071,.083],[.265,.111,.126],[.192,.125,.136]],26);
   form(g,'Cap binding',cut([685,1267,772,1291]),[[.223,.123,.137],[.19,.126,.139]],26)
  }
  if(variant===1&&!female){
   form(g,'Beard',hair,[[.079,.091,.079],[.048,.086,.105],[.012,.07,.104],[-.024,.042,.085],[-.047,.006,.023,.044]],28,(p,a,j)=>{
    p[1]+=(j===0?.059:.024)*Math.abs(sin(a))-.006*cos(11*a);p[2]+=.006*cos(13*a)
   },-1.55,1.55)
  }
  for(let k of [-1,1]){
   oval3(g,'Ear',tone,k*.096,.128,.01,.015,.034,.018,9,5);
   oval3(g,'Stud',silver,k*.105,.102,.024,.007,.009,.007,8,5);
   if(female&&variant===1){
    for(let i=0;i<9;i++)oval3(g,'Plait',hair,k*(.113+.006*sin(i*2)),.13-.034*i,.028+.017*i,.022,.037,.024,8,5);
    rod(g,'Tie',bronze,[.112*k,-.153,.166],[.112*k,-.131,.165],.022)
   }
  }
  return bakeScenery(g)
 }
 function makeHunter(person){
  const f=person.woman,v=person.variant||0;
  const dye=v===1?(f?0x9fdeff:0xbce5ff):v===2?(f?0xff9686:0xb1cbaf):0xffffff;
  const cut=([l,t,r,b],shine=.018,color=0xffffff)=>ink(f?'liza':'dachi',l,t,r,b,shine,color);
  const parka=cut(f?[785,947,865,1192]:[739,994,879,1211],.023,dye);
  const sleeve=cut(f?[489,755,556,915]:[799,767,899,901],.015,dye);
  const pants=cut(f?[634,1390,711,1494]:[622,1412,707,1510]);
  const ruff=cut(f?[641,463,710,506]:[639,445,715,491]);
  const lining=cut(f?[504,524,601,574]:[525,512,607,567]);
  const braid=cut(f?[733,1296,856,1321]:[736,1262,864,1291]);
  const band=cut(f?[747,874,852,910]:[785,939,880,976]);
  const tab=cut(f?[752,585,866,737]:[772,606,871,726]);
  const mask=cut(f?[720,539,874,580]:[742,556,896,601]);
  const fur=cut(f?[685,1360,747,1374]:[633,1350,721,1381]);
  const soles=paint(0x3c2821);
  const cuffs=paint(0xdbc199);
  const trim=paint(0x743929);
  const leatherBoot=cut(f?[583,1674,668,1770]:[577,1672,605,1732]);
  const body=joint(null,person.name),limbs=[],boots=[],knees=[];
  for(const k of [-1,1]){
   const thigh=joint(null,'Thigh'),leg=joint(null,'Leg');
   form(thigh,'Trousers',pants,[[.96,.113,.119],[.74,.127,.13],[.591,.108,.111,.012],[.54,.116,.115,.019],[.51,.104,.114,.01],[.48,.117,.118,.017],[.42,.09,.091,.004]],14);
   form(leg,'Boot',leatherBoot,[[.47,.111,.116],[.335,.102,.109],[.189,.083,.101],[.125,.09,.119,.02],[.09,.094,.15,.05],[.064,.098,.164,.056],[.031,.102,.166,.054]],14);
   form(leg,'Sole',soles,[[.046,.097,.166,.057],[.024,.102,.168,.058],[-.01,.098,.16,.058]],16);
   form(leg,'Boot lining',ruff,[[.485,.095,.095],[.458,.137,.134],[.381,.112,.118]],16);
   form(leg,'Cuff',braid,[[.388,.116,.123],[.325,.109,.115]],16);
   for(const sign of [-1,1])rod(leg,'Boot tie',leather,[-.075*sign,.24,.076],[.078*sign,.13,.089],.009)
   const pivot=joint(body,'Hip',k*.114,.89,k*.016),boot=bakeScenery(leg);
   const knee=joint(pivot,'Knee',0,-.411,.015),pantsMesh=bakeScenery(thigh);
   oval3(knee,'Knee cap',pants,0,.004,-.01,.105,.106,.102,12,6);
   pantsMesh.position.y=-.89;pivot.add(pantsMesh);
   boot.position.set(0,-.479,-.015);knee.add(boot);knees.push(knee);
   pivot.rotation.y=k*.116;boots.push(pivot)
  }
  const g=joint(null,'Parka');
  const panel=(n,m,rows)=>form(g,n,m,rows,24,(p,a)=>{const t=seaSmooth((1.12-p[1])/.46),fold=sin(11*a+p[1]*3)*.018+.014*cos(a*8-p[1]*4);
   p[0]*=1+fold-.068*f;p[2]*=1+fold;p[1]-=t*(.051-.068*cos(a)+.013*sin(a*5))});
  panel('Hide parka',parka,[[1.59,.11,.124],[1.529,.207,.145],[1.461,.244,.165],[1.386,.247,.187],[1.31,.229,.177],[1.214,.211,.157],[1.167,.229,.167],[1.116,.207,.154],[1.024,.229,.168],[.92,.248,.177],[.801,.259,.188],[.643,.283,.193]]);
  panel('Leather belt',leather,[[1.15,.228,.17],[1.056,.239,.182]]);
  panel('Woven belt',band,[[1.133,.232,.176],[1.07,.242,.186]]);
  for(const [y,m,h,d] of [[.777,trim,.023,.29],[.754,braid,.057,.3],[.697,cuffs,.05,.307],[.647,trim,.017,.312],[.63,fur,.056,.319]]){
   panel('Embroidered hem',m,[[y,d*.91,d*.66],[y-h,d*.91+.006,d*.66+.006]])
  }
  for(const [name,m,y,w,h,z] of [['Placket',tab,1.386,.131,.17,.195],['Carved snow goggles',mask,1.481,.163,.051,.215]]){
   grid(g,name,m,12,4,(u,v)=>[(u-.5)*w,y+h*(.5-v),z-(u-.5)**2*.064])
  }
  for(let i=0;i<3;i++)rod(g,'Ivory toggle',ivory,[-.041,1.442-i*.044,.195],[.042,1.446-i*.044,.195],.009,.011);
  const hood=joint(g,'Hood',0,1.534,-.05);
  oval3(hood,'Hood back',parka,0,.036,-.091,.207,.167,.111,20,9);
  // Continuous folded fur with an uneven, feathered edge over the shoulders.
  for(const outer of [0,1]){
   grid(hood,'Fur',outer?lining:ruff,62,8,(u,v,i)=>{
    const a=u*2*pi,s=sin(a),c=cos(a),tuft=.007*sin(a*31+4*v)+.005*cos(a*17-v);
    const w=outer?.155+.184*v:.10+.121*sin(2.31*v);
    const d=outer?.127+.106*v:.107+.118*sin(2.35*v);
    const lip=outer?.078-.138*v+.042*sin(v*pi):.099+.06*sin(pi*v)-.077*v;
    return [(w+tuft)*s,lip-(outer?.035:.097)*c+tuft-.026*(i%2)*v**4,(d+tuft)*c,.5+.47*sin(6*a),v]
   },false,true)
  }
  for(const k of [-1,1]){
   const x=k*.147;
   rod(g,'Drawstring',leather,[x,1.547,.169],[x*.92,1.279,.166],.007);
   rod(g,'Bone toggle',ivory,[x*.92,1.294,.17],[x*.92,1.331,.172],.011);
   rod(g,'Tassel',leather,[x*.92,1.296,.166],[x,1.225,.17],.017,.003)
  }
  for(const k of [-1,1]){
   // Side seams and a lighter facing follow the folds from waist to hem.
   for(let i=0;i<5;i++){
    const edge=t=>[k*(.154+.008*t)*(1-.066*f),1.06-.066*t,.123+.002*t];
    rod(g,'Piping',trim,edge(i),edge(i+1),.009)
   }
  }
  const sign=f?1:-1;
  const pouch=joint(g,'Belt pouch',sign*.207,1.042,.12);
  oval3(pouch,'Pouch',parka,0,-.042,0,.083,.095,.066,12,7);
  oval3(pouch,'Flap',leather,0,.006,.022,.082,.05,.051,10,5);
  oval3(pouch,'Clasp',ivory,0,-.018,.072,.012,.012,.005,8,4);
  const scabbard=joint(g,'Belt knife',-sign*.15,1.096,.158);
  scabbard.rotation.z=-sign*.31;
  rod(scabbard,'Sheath',leather,[0,-.28,0],[0,.037,0],.012,.054,10);
  rod(scabbard,'Inlay',braid,[0,-.044,0],[0,.02,0],.045,.057,10);
  rod(scabbard,'Handle',ivory,[0,.031,0],[.007,.128,0],.027,.019,9);
  let spear;
  for(const k of [-1,1]){
   const limb=joint(null,'Sleeve');
   const hold=k===sign,elbow=[k*.306,1.192,.017],wrist=[k*.314,.964,.092];
   const upper=[k*.218,1.46,0],fore=joint(null,'Forearm');
   const tailoring=(p,a,j)=>{p[0]+=.004*cos(a*8+j);p[1]+=.009*sin(3*a+j)*sin(j*.6)};
   form(limb,'Shoulder',sleeve,[[1.54,.05,.071,0,k*.196],[1.485,.114,.122,0,k*.228],[1.404,.117,.118,0,k*.263],[1.302,.098,.103,0,k*.287],[1.25,.107,.105,.007,k*.294],[1.225,.096,.097,.01,k*.301],[1.186,.098,.098,.018,k*.306],[1.096,.08,.083,.027,k*.31]],15,tailoring);
   oval3(fore,'Elbow',sleeve,...elbow,.098,.096,.098,12,6);
   form(fore,'Glove sleeve',parka,[[1.217,.094,.096,.02,k*.306],[1.134,.101,.098,.036,k*.31],[1.089,.091,.094,.044,k*.313],[1.042,.09,.092,.061,k*.315],[.968,.094,.089,.075,k*.314]],14,tailoring);
   const along=t=>wrist.map((h,i)=>h*t+elbow[i]*(1-t));
   rod(fore,'Wrist trim',braid,along(.52),along(.74),.096,.098,14);
   rod(fore,'Wrist fur',ruff,along(.74),along(1.02),.104,.092,14);
   const palm=along(1.24);
   oval3(fore,'Mitten',leatherBoot,...palm,.058,.097,.063,12,8);
   oval3(fore,'Thumb',leatherBoot,palm[0]-.045*k,palm[1]+.025,palm[2]+.03,.038,.044,.036,9,6);
   const pivot=joint(body,'Shoulder',...upper),arm=bakeScenery(limb);
   arm.position.set(...upper.map(v=>-v));pivot.add(arm);
   const bend=joint(pivot,'Elbow',...elbow.map((v,i)=>v-upper[i])),sleeveMesh=bakeScenery(fore);
   sleeveMesh.position.set(...elbow.map(n=>-n));bend.add(sleeveMesh);
   const grip=joint(bend,'Grip',...palm.map((v,i)=>v-elbow[i]));
   limbs.push({k,pivot,grip,bend,hold});
   if(hold){
    const pole=joint(null,'Spear');

    const [x,y,z]=palm;
    rod(pole,'Hunting spear',wood3,[x+k*.08,-.034,z],[x,y,z],.019,.019,9);
    rod(pole,'Hunting spear',wood3,[x,y,z],[x-k*.033,1.72,z],.019,.015,9);
    rod(pole,'Point',ivory,[x-k*.033,1.71,z],[x-k*.047,1.922,z],.034,.001,7);
    for(let j=0;j<5;j++)rod(pole,'Binding',leather,[x-k*.03,1.647+j*.015,z],[x-k*.03,1.657+j*.015,z],.021,.022,8);
    for(let j=0;j<2;j++)rod(pole,'Barb',ivory,[x-k*.035,1.771+j*.048,z],[x-k*.067,1.711+j*.048,z],.017,.001,7);
    for(let j=0;j<9;j++){
     const point=i=>[x-k*.026+k*.061*sin(i*pi/9),1.646-.49*i/9,z+.02];
     rod(pole,'Lanyard',leather,point(j),point(j+1),.004,.004,5)
    }
    spear=bakeScenery(pole);spear.position.set(...palm.map(v=>-v));grip.add(spear)
   }
  }
  const coat=bakeScenery(g),face=head(f,cut,v);
  body.add(coat,face);const size=f?[.913,.95,.929][v]:[.984,.965,1.014][v];
  body.scale.set(size*(v===1?1.035:.96),size,size);
  body.position.set(person.x,person.y,-person.s);body.rotation.y=person.angle;
  return {body,coat,face,limbs,boots,knees,spear}
 }
 function draw(){
  if(viewS<1360||viewS>2040||viewX>264)return;
  for(const a of residents){
   if(!a.path||Math.abs(viewS-a.s)>72||Math.abs(viewX-a.x)>72)continue;
   const p=locationOf(a,viewIgloos0);
   if(p.s< -1||p.s>(gpu?65:32)||Math.abs(p.x)>Math.max(0,p.s)*W/(2*F)+1)continue;
   const {body,face,coat}=a.rig??=makeHunter(a);
   const t=now+(a.woman?2:0),breath=.006*sin(t*1.89);
   const to=Math.atan2(player.x-a.x,a.s-player.s)-a.angle;
   const turn=clamp(Math.atan2(sin(to),cos(to)),-.85,.85);
   const interest=1-seaSmooth((distance(player,a)-2.6)/3.2);
   face.position.set(0,1.586+breath,.036);
   face.rotation.set(.037*sin(2*t)+.06*interest,interest*turn+(1-interest)*.15*sin(.61*t),.021*cos(t));
   coat.scale.y=1+breath*.65;
   if(typeof household!=='undefined')household.pose(a);
   body.updateMatrixWorld();drawTree(body,true)
  }
 }
 function nearby(p){
  if(!p||p.s<1420||p.s>1975||p.x>200||combat||p.mounted||p.eagle||p.flight||p.launch||p.traverse||p.attack||p.dodge||rideTransition||p.tavern||offshore||voyage)return;
  let near,r=2.62;
  for(const a of residents){
   if(a.swim>.1||a.task==='sleep')continue;
   const d=distance(a,p);
   if(d<r&&freeLine(p,a,.12)){r=d;near=a}
  }
  return near
 }
 function speak(a){
  silence();$('bark').textContent=L(a.name,a.ka)+' · '+L(...a.words);
  $('bark').hidden=false;barkTime=6
 }
 return {pin,coves,neighbors,homes,rooms,inside,level,people,build,draw,nearby,speak}
})();
