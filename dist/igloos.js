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
 function dome(low){
  const g=joint(null,low?'Snow house silhouette':'Snow house');
  const n=low?16:36;
  const point=(a,b,dr=0)=>[(3.28+dr)*cos(b)*sin(a),.22+(3.02+dr)*sin(b),(3.28+dr)*cos(b)*cos(a)];
  grid(g,'Packed snow',low?snow[1]:seam,n,10,(u,v)=>point(2*pi*u,pi/2-v*1.96,-.01),false,true);
  if(!low){
   for(let row=0;row<8;row++){
    const b0=row*.174-.012,b1=b0+.174;
    const count=Math.max(6,Math.round(24*cos((b0+b1)*.5)));
    for(let i=0;i<count;i++){
     const a0=(i+.5*(row%2))*2*pi/count;
     const dr=.068+.011*sin(i*12.5+row*4);
     grid(g,'Cut snow',snow[(row+3*i)%5],4,3,(u,v,k,j)=>{
      const b=b1-[0,.08,.92,1][j]*(b1-b0);
      const a=a0+[0,.047,.5,.953,1][k]*2*pi/count;
      return point(a,b,k&&j&&k<4&&j<3?dr:-.012)
     })
    }
   }
   rod(g,'Lower course',snow[1],[0,-.62,0],[0,.175,0],3.45,3.336,36);
   oval3(g,'Capstone',snow[2],0,3.19,0,.71,.121,.71,20,6);
   for(let i=0;i<12;i++){
    const a=i*2.4;
    oval3(g,'Wind drift',snow[1],3.13*sin(a),-.21,3.13*cos(a),.84,.44+.2*cos(i*13),.94,8,4)
   }
   rod(g,'Vent',shade,[0,3.28,0],[0,3.318,0],.17,.17,10)
  }
  // A recessed passage with curved block lintels and a hide at the inner end.
  const arch=joint(g,'Entrance',0,.77,4.72);
  for(const k of [-1,1])for(let j=0;j<3;j++)
   block3(arch,'Side wall',snow[(j+1)%4],k*.894,-.68,-.395-j*.8,.43,1.38,.791);
  for(let j=0;j<(low?1:3);j++){
   const span=low?2.4:.80;
   for(let i=0;i<9;i++){
    const a=(i-4)*pi/9;
    const wedge=joint(arch,'Lintel');
    wedge.rotation.z=a;
    block3(wedge,'Snow block',snow[(i+j)%5],0,.9,-span*(.5+j),.231,.446,span-.009,1.71)
   }
  }
  const hide=paint(0x594034);
  grid(arch,'Hide screen',hide,16,1,(u,v)=>[.69*cos(pi*u),v?-1.42:.72*sin(pi*u),-.57+.03*cos(6*pi*u)],true);
  if(!low){
   rod(arch,'Seam',leather,[0,-.8,-.52],[0,.68,-.52],.018);
   for(let k of [-1,1])for(let j=0;j<3;j++)
    rod(arch,'Bindings',ivory,[k*.13,.36-j*.33,-.51],[0,.26-j*.33,-.51],.009);
   for(let i=0;i<5;i++){
    const a=(i-2)*.27;
    rod(arch,'Icicle',snow[3],[.71*sin(a),.72*cos(a),.03],[.71*sin(a),.58*cos(a)+sin(i*7)*.09,.03],.042,.003)
   }
  }
  return bakeScenery(g)
 }
 let built=false;
 function build(){
  if(built)return;
  built=true;
  const detailed=dome(false),far=dome(true);
  for(const [x,s,size] of homes){
   const angle=Math.atan2(pin.x-x,s-pin.s),y=floorLevel(x,s)-.04;
   const at=template=>{
    const g=template.clone();g.scale.setScalar(size);
    g.position.set(x,y,-s);g.rotation.y=angle;g.updateMatrixWorld();return g
   };
   const g=at(detailed);
   structures.push({g,x,s,r:7,far:at(far)});
   for(const [w,d] of [[6.54,2.7],[5.22,5.22],[2.7,6.54]]){
    boundary(x,s,w*size,d*size,3.35*size);barriers.at(-1).home=true
   }
   for(const z of [3.25,3.9,4.49]){
    boundary(x+size*z*sin(angle),s-size*z*cos(angle),1.94*size,1.94*size,1.83*size);
    barriers.at(-1).home=true
   }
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
   const p=locationOf(a);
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
 return {pin,homes,people,build,draw,nearby,speak}
})();
