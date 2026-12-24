const viewIgloos0={};
// The snow houses cluster on the east shelf of the third lake. The courtyard
// stays clear of the fishing ledge and the bear's approach on the south bank.
const snowVillage=(()=>{
 const pin={id:'igloos',x:67.4,s:1448,en:'Lakeside Igloos',ka:'იგლუები ტბასთან'};
 const homes=[[69,1435,1],[76,1447,1.08],[67,1461,.94],[54,1426,.91]];
 const people=[
  {name:'Liza',ka:'ლიზა',x:68.6,s:1449.5,angle:-.62,woman:true,
   words:['The lake freezes at the edges first. See those dark patches? That’s where the fish gather.','ტბა ჯერ ნაპირებთან იყინება. იმ მუქ ლაქებს ხედავ? იქ იკრიბებიან თევზები.']},
  {name:'Dachi',ka:'დაჩი',x:68.8,s:1446.6,angle:-2.24,woman:false,
   words:['Cold from the wind? Follow the river to the falls near Highland Castle. The springs there stay warm all winter.','ქარში შეგცივდა? მდინარეს მთის ციხესთან მდებარე ჩანჩქერამდე გაჰყევი. იქ წყაროები მთელი ზამთარი თბილია.']}
 ];
 const snow=[0xd1e5f2,0xdef0f9,0xf1fafc,0xe9f3ff,0xdbeaf8].map(t=>paint(t,.06));
 const seam=paint(0x90b2cd),shade=paint(0x263647),ivory=paint(0xecd2a0,.3);
 // A shallow bevel around every block leaves packed blue snow between courses.
 // Both the bed routes and collision probes use the same doorway coordinates.
 const rooms=[];
 function inside(p,pad=0){
  if(!p||p.s<1419||p.s>1468||p.x<47||p.x>83||p.eagle)return;
  return rooms.find(r=>r.contains(p.x,p.s,pad))
 }
 function level(x,s,ground){
  if(s<1419||s>1468||x<47||x>83)return ground;
  for(const r of rooms){
   const u=r.u(x,s),v=r.v(x,s);
   if(u*u+v*v<10.6||Math.abs(u)<1.28&&v>0&&v<5.24)
    return ground+Math.max(0,r.y-ground)*seaSmooth((5.24-v)/2.21)
  }
  return ground
 }
 function roomFor(x,s,size,a,y){
  const c=cos(a),d=sin(a);
  const r={x,s,size,y,a,
   u:(X,S)=>((X-x)*c+(S-s)*d)/size,v:(X,S)=>((X-x)*d-(S-s)*c)/size,
   point:(u,v)=>({x:x+size*(u*c+v*d),s:s+size*(u*d-v*c)}),
   contains(X,S,pad=0){
    const u=this.u(X,S),v=this.v(X,S);
    return u*u+v*v<(3.12+pad)**2||Math.abs(u)<1.14+pad&&v>0&&v<4.88+pad
   }
  };
  r.fire=r.point(-1.96,.04);
  r.beds=[-1,0,1].map(u=>r.point(u,-1.23));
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
  for(const u of [-1,0,1])for(const v of [-1.33,-2.03])solid(u,v,.76,.44,'bed');
  for(const v of [-.22,.52,1.26])solid(2.03,v,.67,.85,'table');
  return r
 }
 function furnishings(){
  const g=joint(null,'Sleeping chamber');
  const fur=paint(0xf3dabc),rust=paint(0x9d4837),umber=paint(0x58362b),golden=paint(0xe5ad5b);
  const timber=paint(0x784934),felt=paint(0x325362),coals=paint(0xff782d);
  rod(g,'Packed floor',paint(0xb2becc),[0,-.74,0],[0,-.012,0],3.27,3.24,36);
  oval3(g,'Hide rug',umber,0,.005,.35,1.66,.033,1.56,22,4);
  oval3(g,'Wool',rust,0,.025,.35,1.52,.029,1.4,22,4);
  for(let i=0;i<30;i++){
   const a=i*pi/15,p=joint(g,'Stitch',1.37*sin(a),.051,.35+1.24*cos(a));
   p.rotation.y=a+pi/4;block3(p,'Diamond',golden,0,0,0,.111,.014,.111)
  }
  for(let i=-1;i<=1;i++){
   const b=joint(g,'Fur bed',i,0,-1.64);
   block3(b,'Base',timber,0,.14,0,.94,.27,1.82);
   for(const k of [-1,1]){
    rod(b,'Bed rail',wood3,[k*.438,.25,-.94],[k*.438,.25,.94],.053);
    for(let j=0;j<10;j++)oval3(b,'Fleece',j%3?fur:ivory,.389*k,.34,-.78+j*.17,.115,.083+.017*cos(j*4),.124,6,4)
   }
   oval3(b,'Down',fur,0,.319,0,.491,.127,1,12,6);
   oval3(b,'Bolster',ivory,0,.43,-.56,.408,.113,.24,10,5);
   block3(b,'Woven cover',i?felt:rust,0,.408,.48,.946,.075,.718);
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
  for(const [x,s,size] of homes){
   const angle=Math.atan2(pin.x-x,s-pin.s),y=floorLevel(x,s)+.49;
   const at=template=>{
    const g=template.clone();g.scale.setScalar(size);
    g.position.set(x,y,-s);g.rotation.y=angle;g.updateMatrixWorld();return g
   };
   const room=roomFor(x,s,size,angle,y),floor=joint(null,'Threshold');
   grid(floor,'Packed snow ramp',snow[0],6,15,(u,v)=>{
    const a=(u-.5)*2.42,b=2.93+2.31*v,p=room.point(a,b);
    return [p.x,y+(floorLevel(p.x,p.s)-y)*seaSmooth((b-2.21)/3.03)+.009,-p.s]
   });
   rooms.push(room);
   structures.push({g:at(detailed),x,s,r:7,far:at(far),chamber:at(decor),step:bakeScenery(floor)})
  }
  for(const a of people)a.y=floorLevel(a.x,a.s)
  if(typeof household!=='undefined')household.build()
 }
 // The two supplied paintings share a 1536 × 2048 reference space. Each
 // garment panel gets its own swatch, so sleeves and hair stay off the face.
 atlasSize.liza=atlasSize.dachi=[1536,2048];
 function head(female,cut){
  const g=joint(null,'Head');
  const hair=cut(female?[752,181,833,220]:[777,136,867,186],.04);
  const tone=paint(female?0xe6b399:0xae7656);
  const face=cut(female?[706,207,910,452]:[688,212,879,462]);
  const rows=[[.261,.014,.031],[.234,.074,.083],[.204,.092,.102],[.177,.098,.1],[.157,.097,.094],[.139,.096,.099],[.111,.091,.1],[.094,.089,.097],[.082,.084,.103],[.063,.076,.099],[.04,.064,.088],[.019,.044,.075],[.007,.022,.058],[.004,.002,.046]];
  grid(g,'Portrait',face,32,rows.length-1,(u,v,i,j)=>{
   const [y,r,d]=rows[j],a=(u-.5)*pi,q=cos(a),x=r*sin(a);
   const bell=(x,s)=>Math.exp(-((x/s)**2));
   const relief=.015*bell(x,.014)*bell(y-.121,.034)+.018*bell(x,.017)*bell(y-.101,.011)-.007*bell(Math.abs(x)-.04,.017)*bell(y-.149,.01);
   return [x,y,q*(d+relief),.5+.485*sin(a)*Math.min(1,r/.071),1-y/.26]
  });
  form(g,'Nape',hair,rows.map(([h,r,d])=>[h,r+.003,d+.011]),18,null,pi*.5,1.5*pi);
  rod(g,'Neck',tone,[0,-.058,-.016],[0,.087,-.016],.07,.067);
  oval3(g,'Crown',hair,0,.222,-.016,.119,.106,.138,18,9);
  for(let i=0;i<20;i++){
   const a=2*pi*i/20,c=cos(a),front=c>.67;
   if(female){
    const length=front?.042:.139;
    oval3(g,'Tress',hair,.098*sin(a),front?.239+.008*sin(i*7):.11,c*.11-.015,.025,length,.031,8,6).rotation.z=-.09+.12*sin(i)
   }else{
    for(let j=0;j<2;j++){
     const y=(front?.234:.19)+j*.054+.015*sin(i*2.21+j);
     oval3(g,'Curl',hair,(.103-j*.029)*sin(a),y,(.109-j*.03)*c-.006,.032,.035+.008*cos(i*7),.037,7,5)
    }
   }
  }
  for(let k of [-1,1]){
   oval3(g,'Ear',tone,k*.096,.128,.01,.015,.034,.018,9,5);
   oval3(g,'Stud',silver,k*.105,.102,.024,.007,.009,.007,8,5)
  }
  return bakeScenery(g)
 }
 function makeHunter(person){
  const f=person.woman;
  const cut=([l,t,r,b],shine=.018)=>ink(f?'liza':'dachi',l,t,r,b,shine);
  const parka=cut(f?[754,741,893,928]:[805,739,920,893]);
  const sleeve=cut(f?[552,687,625,843]:[916,728,972,843]);
  const pants=cut(f?[634,1390,711,1494]:[622,1412,707,1510]);
  const ruff=cut(f?[624,451,718,508]:[666,465,746,530]);
  const lining=cut(f?[588,554,673,609]:[603,551,696,615]);
  const braid=cut(f?[654,1274,851,1307]:[667,1258,844,1290]);
  const band=cut(f?[645,938,768,969]:[765,952,883,988]);
  const tab=cut(f?[752,585,866,737]:[772,606,871,726]);
  const mask=cut(f?[720,539,874,580]:[742,556,896,601]);
  const fur=cut(f?[685,1360,747,1374]:[633,1350,721,1381]);
  const soles=paint(0x3c2821);
  const cuffs=paint(0xdbc199);
  const trim=paint(0x743929);
  const leatherBoot=cut(f?[652,1650,701,1704]:[640,1702,690,1775]);
  const body=joint(null,person.name),limbs=[],boots=[];
  for(const k of [-1,1]){
   const leg=joint(null,'Leg');
   form(leg,'Trousers',pants,[[.96,.113,.119],[.74,.127,.13],[.591,.114,.118,.012],[.5,.135,.12,.019],[.413,.102,.114,.007]],14);
   form(leg,'Boot',leatherBoot,[[.47,.111,.116],[.335,.102,.109],[.189,.083,.101],[.125,.09,.119,.02],[.085,.103,.166,.052],[.039,.11,.171,.058]],14);
   form(leg,'Sole',soles,[[.047,.111,.172,.058],[-.023,.115,.173,.058]],16);
   form(leg,'Boot lining',ruff,[[.485,.095,.095],[.458,.137,.134],[.381,.112,.118]],16);
   form(leg,'Cuff',braid,[[.388,.116,.123],[.325,.109,.115]],16);
   for(const sign of [-1,1])rod(leg,'Boot tie',leather,[-.075*sign,.24,.076],[.078*sign,.13,.089],.009)
   const pivot=joint(body,'Hip',k*.135,.89,k*.037),boot=bakeScenery(leg);
   boot.position.y=-.89;pivot.add(boot);pivot.rotation.y=k*.16;boots.push(pivot)
  }
  const g=joint(null,'Parka');
  const panel=(n,m,rows)=>form(g,n,m,rows,24,(p,a)=>{p[0]*=1+.019*sin(a*11);p[2]*=1+.014*cos(a*9)});
  panel('Hide parka',parka,[[1.59,.11,.124],[1.534,.252,.168],[1.434,.27,.182],[1.26,.238,.169],[1.111,.217,.161],[1.024,.232,.178],[.82,.275,.197],[.643,.307,.216]]);
  panel('Leather belt',leather,[[1.15,.228,.17],[1.056,.239,.182]]);
  panel('Woven belt',band,[[1.133,.232,.176],[1.07,.242,.186]]);
  for(const [y,m,h,d] of [[.777,trim,.023,.29],[.754,braid,.057,.3],[.697,cuffs,.05,.307],[.647,trim,.017,.312],[.63,fur,.056,.319]]){
   panel('Embroidered hem',m,[[y,d,d*.72],[y-h,d+.006,d*.72+.006]])
  }
  for(const [name,m,y,w,h,z] of [['Placket',tab,1.403,.13,.151,.19],['Carved snow goggles',mask,1.491,.163,.051,.211]]){
   grid(g,name,m,12,4,(u,v)=>[(u-.5)*w,y+h*(.5-v),z-(u-.5)**2*.064])
  }
  for(let i=0;i<3;i++)rod(g,'Ivory toggle',ivory,[-.041,1.442-i*.044,.195],[.042,1.446-i*.044,.195],.009,.011);
  const hood=joint(g,'Hood',0,1.59,-.078);
  oval3(hood,'Raised hood',parka,0,.052,-.062,.242,.181,.135,18,9);
  for(let j=0;j<22;j++){
   const a=2*pi*j/22,t=cos(a),r=.057+.009*sin(j*8);
   oval3(hood,'Ruff',ruff,.187*sin(a),.024-.105*t,.231*t,r,.065,.074,8,5);
   oval3(hood,'Mantle',lining,.265*sin(a),-.036-.067*t,.207*t,.059,.071,.066,8,5)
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
   const hold=k===sign,elbow=[k*.339,1.222,.073],wrist=hold?[k*.431,1.214,.27]:[k*.312,.968,.127];
   const upper=[k*.229,1.47,.006];
   rod(limb,'Sleeve',sleeve,upper,elbow,.13,.107,13);
   oval3(limb,'Bent elbow',sleeve,...elbow,.113,.117,.116,12,8);
   rod(limb,'Sleeve',parka,elbow,wrist,.1,.105,12);
   const along=t=>wrist.map((h,i)=>h*t+elbow[i]*(1-t));
   rod(limb,'Wrist trim',braid,along(.49),along(.74),.111,.113,12);
   rod(limb,'Wrist fur',ruff,along(.74),along(.98),.126,.101,14);
   const palm=along(1.24);
   oval3(limb,'Mitten',leatherBoot,...palm,.072,.091,.067,12,8);
   oval3(limb,'Thumb',leatherBoot,palm[0]-.045*k,palm[1]+.025,palm[2]+.03,.038,.044,.036,9,6);
   const pivot=joint(body,'Shoulder',...upper),arm=bakeScenery(limb);
   arm.position.set(...upper.map(v=>-v));pivot.add(arm);
   const grip=joint(pivot,'Grip',...palm.map((v,i)=>v-upper[i]));
   limbs.push({k,pivot,grip});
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
  const coat=bakeScenery(g),face=head(f,cut);
  body.add(coat,face);body.scale.set(f?.89:1,f?.909:1,f?.965:1);
  body.position.set(person.x,person.y,-person.s);body.rotation.y=person.angle;
  return {body,coat,face,limbs,boots,spear}
 }
 function draw(){
  if(Math.abs(viewS-pin.s)>82||Math.abs(viewX-pin.x)>82)return;
  for(const a of people){
   const p=locationOf(a,viewIgloos0);
   if(p.s< -1||p.s>(gpu?65:32)||Math.abs(p.x)>Math.max(0,p.s)*W/(2*F)+1)continue;
   const {body,face,coat}=a.rig??=makeHunter(a);
   const t=now+(a.woman?2:0),breath=.006*sin(t*1.89);
   const to=Math.atan2(player.x-a.x,a.s-player.s)-a.angle;
   const turn=clamp(Math.atan2(sin(to),cos(to)),-.85,.85);
   const interest=1-seaSmooth((distance(player,a)-2.6)/3.2);
   face.position.set(0,1.604+breath,.03);
   face.rotation.set(.037*sin(2*t)+.06*interest,interest*turn+(1-interest)*.15*sin(.61*t),.021*cos(t));
   coat.scale.y=1+breath*.65;
   if(typeof household!=='undefined')household.pose(a);
   body.updateMatrixWorld();drawTree(body,true)
  }
 }
 function nearby(p){
  if(!p||Math.abs(p.s-pin.s)>17||Math.abs(p.x-pin.x)>16||combat||p.mounted||p.eagle||p.flight||p.launch||p.traverse||p.attack||p.dodge||rideTransition||p.tavern||offshore||voyage)return;
  let near,r=2.62;
  for(const a of people){
   const d=distance(a,p);
   if(d<r&&freeLine(p,a,.12)){r=d;near=a}
  }
  return near
 }
 function speak(a){
  silence();$('bark').textContent=L(a.name,a.ka)+' · '+L(...a.words);
  $('bark').hidden=false;barkTime=6
 }
 return {pin,homes,rooms,inside,level,people,build,draw,nearby,speak}
})();
