// Story props use the same textured geometry and skinned actors as the valley.
const guardianArt=(()=>{
 const cache=new Map(),stone3=ink('colchis',635,641,1244,1240,.05,0xa5a398);
 let man,distant;
 const box=(g,m,x,y,z,w,h,d)=>block3(g,'Joinery',m,x,y,z,w,h,d);
 function lamp(g,x,y,z,lit=true){
  rod(g,'Post',wood3,[x,y-.9,z],[x,y,z],.066);
  rod(g,'Basket',blackIron,[x,y-.16,z],[x,y+.04,z],.08,.233);
  if(lit)for(let j=0;j<6;j++)rod(g,'Flames',paint(j%2?0xff9035:0xffdf85),[x,y,z],[x+.14*sin(j*5),y+.28+.13*sin(j*4),z+.13*cos(j*5)],.118,.008)
 }
 function arch(g,x,y,z,r){
  for(let side of [-1,1])for(let j=0;j<5;j++)box(g,stone3,x+side*r,y+.25+j*.48,z,.56,.467,.72);
  for(let i=0;i<13;i++){
   const a=i*pi/12;
   box(g,stone3,x+cos(a)*r,y+2.52+sin(a)*r,z,.57,r*.256,.73).rotation.z=a
  }
 }
 // The near hind hoof rests in the heel. On foot the two
 // travellers approach opposite ends of the same print to read the letter.
 function deviTrack(cross,alone){
  return alone?{x:cross.x+.055,s:cross.s+.046,angle:.075}:
   {x:cross.x-2.636,s:cross.s-1.027,angle:pi+.18}
 }
 function stampTrack(g,o){
  // Match Devi's model at 2.04 scale, about a metre from heel to toe.
  // Use the visible ground triangles even where the path curves underfoot.
  const c=cos(o.angle),s=sin(o.angle),surface=rootHeights?rootLevel:floorLevel;
  const soil=tint=>ink('soils',148,191,326,370,.05,tint);
  const pressed=soil(0x53463c),lip=soil(0x947657),edge=soil(0xe1c6a1);
  function point(x,z,h){
   const dx=c*x-s*z,dz=-s*x-c*z;
   return [dx,surface(o.x+dx,o.s-dz)-g.position.y+h,dz,.5+x*.91,.5+z*1.41]
  }
  // The lip rises only a few centimetres around the heel, arch and pad.
  function pad(name,x,z,length,width,sole=false){
   function sample(u){
    const a=2*pi*u,dx=cos(a),dz=sin(a);
    const arch=sole?Math.exp(-((dx+.24)**2)*7):0;
    const w=1+.035*sin(7*a+x*13)+.019*cos(13*a);
    return [length*dx*w,width*dz*w*(sole?1+.29*dx-.31*arch:1)+.058*arch]
   }
   const n=sole?40:16;
   grid(g,name,pressed,n,sole?8:3,(u,v)=>{
    const [dx,dz]=sample(u);
    return point(x+dx*v,z+dz*v,.007+.003*v*v)
   },false,true);
   const rim=sole?.018:.005;
   for(const outer of [false,true])grid(g,'Disturbed soil',outer?edge:lip,n,1,(u,v)=>{
    const [dx,dz]=sample(u),b=v+(outer?1:0);
    const h=b===1?(sole?.024:.014)*(.91+.12*sin(u*12*pi+x*11)):(b===0?.01:.001);
    return point(x+dx*(1+b*rim/length),z+dz*(1+b*rim/width),h)
   },false,true)
  }
  pad('Impression',-.109,0,.358,.285,true);
  for(let n=0;n<5;n++){
   const r=.062-.005*n;
   pad('Toe print',.396-.007*n*n,.218-.113*n,r*1.18,r*.79)
  }
 }
 // Landing mark, offset back to the fork, and height of the bearing surface.
 const pinePerch={x:.96,s:.14,dx:.78,ds:.99,height:2.43,yaw:2.12};
 let bridgeShade;
 function field(a,dt){
  const {q}=a;
  if(player.s>148&&player.s<285)return;
  function prop(id,o,make,range=52){
   if(distance(o,player)>range)return;
   let mesh=cache.get(id);
   if(!mesh){
    const g=joint(null,id);g.position.set(o.x,floorLevel(o.x,o.s),-o.s);make(g);
    mesh=bakeScenery(g);mesh.updateMatrixWorld(true);cache.set(id,mesh)
   }
   drawTree(mesh)
  }
  if(distance(player,a.bridge)<90){
   prop('Crossing',a.bridge,g=>{
    for(let i=-14;i<=14;i++){
     const s=58+i*.38,x=pathX(s),y=floorLevel(x,s)-g.position.y;
     box(g,i%2?oak:wood3,x-a.bridge.x,y-.035,58-s,4.3,.146,.374);
     if(i%7===0)for(const side of [-1,1]){
      const X=x-a.bridge.x+side*2;
      box(g,wood3,X,y+.34,58-s,.19,1.65,.19);
      if(Math.abs(i)===14)lamp(g,X,y+1.37,58-s)
     }
    }
   });
   if(q.bridge&&player.s>=46&&player.s<70){
    const u=clamp((player.s-46)/24,0,1);
    const shadow=bridgeShade??=joint(null,'Eagle passing overhead');
    if(!shadow.children.length){
     const shade=paint(0x251c18);
     oval3(shadow,'Body',shade,0,0,0,.215,.009,.57,11,5);
     for(const d of [-1,1]){
      oval3(shadow,'Wing',shade,d*.8,0,0,.79,.009,.24,10,4);
      for(let j=0;j<5;j++)oval3(shadow,'Quill',shade,d*(1.27+.094*j),.002,.051*j,.19,.008,.156,7,4)
     }
    }
    const s=54.6+6.5*u,x=pathX(s)+6.9*(u-.5);
    shadow.position.set(x,floorLevel(x,s)+.058,-s);shadow.rotation.y=-.72;render(shadow)
   }
   prop('Fallen trunk',{x:pathX(89),s:89},g=>{
    rod(g,'Log',bark3,[-1.54,.2,0],[1.5,.17,-.2],.245,.182,12);
    rod(g,'Branch',bark3,[.66,.16,-.12],[.96,.55,-.44],.093,.045)
   });
  }

  prop('Shepherd’s flock',a.shepherd,g=>{
   for(let j=1;j<=4;j++){
    const h=joint(g,'Ewe',-.55-j*.65,.54,Math.cos(j*7)*2.7);h.rotation.y=j*2.1;
    oval3(h,'Wool',paint(0xb5aba0),0,0,0,.33,.32,.57);
    oval3(h,'Muzzle',leather,0,.03,.51,.16,.22,.21);
    for(const v of [-1,1])for(const w of [-1,1])rod(h,'Leg',dark,[v*.17,-.15,w*.34],[v*.17,-.57,w*.34],.061,.046)
   }
  },32);
  if(mode==='play'&&distance(player,a.shepherd)<32){
   man??=Object.assign(actor('shepherd'),a.shepherd,{stageRole:'shepherd',civilian:true,portrait:9,highlander:true,angle:-1.1,stow:.65});
   animateFigure(man,dt)
  }
  if(player.s>=46&&player.s<73&&!q.met){
   distant??=Object.assign(actor('devi'),{angle:2.1,speed:1.6});
   distant.x=pathX(98)+5+sin(now*.33)*8;distant.s=98;
   animateFigure(distant,dt)
  }
  // The fork and the hollow are one uninterrupted stretch of forest.
  if(a.cross&&distance(player,a.cross)<54){
   const {x,s}=a.cross;
   prop('Bent pine',{x:x+3.82,s:s+.74},g=>{
    rod(g,'Trunk',bark3,[0,-1,0],[-.42,2,0],.39,.24,10);
    rod(g,'Trunk',bark3,[-.42,2,0],[-2.11,6,-1.22],.27,.12,10);
    for(let j=0;j<4;j++)rod(g,'Root',bark3,[0,.2,0],[1.22*cos(j*2),-.39,1.1*sin(j*2)],.28,.04);
    const p=pinePerch,y=floorLevel(x+p.x,s+p.s)+p.height-g.position.y-.105;
    const bx=p.x+p.dx-3.82,bz=.74-p.s-p.ds;
    const fork=d=>[bx-d*cos(p.yaw),y,bz+d*sin(p.yaw)];
    rod(g,'Limb',bark3,[-.33,1.61,0],fork(.34),.245,.105,10);
    rod(g,'Perch',bark3,fork(.34),fork(-.41),.105,.105,10);
    rod(g,'Limb',bark3,fork(-.41),[-3.93,y+.19,-1.02],.098,.027);
    for(let j=0;j<13;j++){
     const v=j/12;
     rod(g,'Needles',paint(j%2?0x304731:0x526449),[-3.92+v*1.63,y+.18-.19*v,-1.02+.28*v],[-4.18+v*1.62,y-.026-.33*sin(j*4)**2,-1.04+.29*cos(j)],.106,.007,5)
    }
    for(let j=0;j<18;j++){
     const a=j*2.4;
     rod(g,'Bough',bark3,[-1.85,5.4,-1],[-1.98+2.44*cos(a),4.28+.11*j,-1+2.1*sin(a)],.07,.022);
     oval3(g,'Balsam',paint(j%2?0x2d442b:0x354935),-1.99+2.01*cos(a),4.41+.11*j,-1+1.97*sin(a),.92,.48,1.17,6,3)
    }
   });
   prop('Shrine stone',{x:x+1.64,s:s+2.13},g=>{
    form(g,'Slate',stone3,[[1.24,.23,.22],[1.1,.42,.27],[.24,.51,.31],[-.42,.62,.38]],8);
    ram(g,0,.84,.316,1.95);
    for(let j=0;j<6;j++)oval3(g,'Moss',mossBark,.49*cos(j*2),.06,.37*sin(j*2),.22,.12,.16,7,4);
    for(let j=-1;j<=1;j++)rod(g,'Cloth',cloth,[.075*j,1.237,.145],[.147+.067*j,.874,.276],.049,.033)
   });
   prop('Pine roots',{x:x-.62,s:s+.28},g=>{
    rod(g,'Root',bark3,[-.38,.026,-.15],[.42,.048,.18],.059,.076);
    rod(g,'Root',bark3,[.41,.05,.18],[.61,-.02,.47],.074,.013)
   });
   const alone=a.onFoot?.alone??q.forkOnFoot;
   const track=deviTrack(a.cross,alone);
   prop(alone?'Giant track alone':'Giant track',track,g=>stampTrack(g,track))
  }
  if(q.step==='hollow'||q.step==='fight'||a.reunion){
   for(const [i,o] of a.posts.entries())if(i===2||!a.giant?.broken.includes(i))prop('Pine cover '+i,o,g=>{
    if(i===2){
     form(g,'Bedrock',stone3,[[1.75,.01,.01],[1.75,1.55,1.07],[1.42,1.84,1.22],[.02,2.28,1.49],[-.68,2.52,1.69]],11);
     for(let k=0;k<7;k++)oval3(g,'Shale',stone3,1.87*cos(k*2.51),.34,1.34*sin(k*2.51),.54,.66,.45,6,4);
    }else{
     rod(g,'Pine',bark3,[0,-.43,0],[0,1.22,.05],.53,.38,12);
     rod(g,'Heartwood',oak,[0,1.21,.05],[0,1.225,.05],.33,.34,12);
     for(let k=0;k<9;k++){
      const c=cos(k*2.4),v=sin(k*2.4);
      rod(g,'Snag',bark3,[.34*c,1.12,.05+.34*v],[.39*c,1.39+.23*sin(k)**2,.04+.4*v],.062,.011);
      rod(g,'Buttress',bark3,[.28*c,.46,.28*v],[.99*c,-.17,1.01*v],.19,.035)
     }
    }
   })
  }
  if(q.body&&!a.falling&&distance(player,q.body)<48){
   const sleeping=field.sleeper??=Object.assign(actor('devi'),{keeper:true,cut:true,down:1,closed:1,drop:1});
   Object.assign(sleeping,q.body);
   animateFigure(sleeping,dt)
  }
  if(q.step==='seal'&&mode==='play'&&distance(player,q.pickup)<52){
   const reward=field.reward??=seal(null,0,0,0,2.8);
   reward.position.set(q.pickup.x,floorLevel(q.pickup.x,q.pickup.s)+.37+.044*sin(now*2),-q.pickup.s);
   reward.rotation.y=now*.87;render(reward)
  }
  if(q.step==='hollow'&&distance(player,a.hollow)<58&&mode==='play'){
   const guard=field.guard??=Object.assign(actor('devi'),a.hollow,{keeper:true,angle:pi});
   guard.beat={bend:1,nod:.16,turn:.16*sin(now),lift:0,reach:0,lean:.19,speech:0,club:0};animateFigure(guard,dt)
  }
  if((q.step==='fight'||q.step==='hollow')&&distance(player,a.hollow)<50){
   const tree=field.tree??=deadTree();tree.position.set(a.hollow.x+5,floorLevel(a.hollow.x+5,a.hollow.s+1),-a.hollow.s-1);
   tree.rotation.z=a.giant?.phaseNo===3?-1.53*seaSmooth(1-a.giant.collapse/1.4):0;render(tree)
  }
 }
 function deadTree(){
  const t=joint(null,'Dead pine');rod(t,'Trunk',bark3,[0,0,0],[0,5.4,0],.32,.12);
  for(let j=0;j<9;j++)rod(t,'Branch',bark3,[0,j*.46,0],[1.5*cos(j*4),.82+j*.47,1.5*sin(j*4)],.12,.03);
  return t
 }
 function render(g){g.updateMatrixWorld(true);drawTree(g)}
 function flame(g,x,y,z,k=1){
  let f=joint(g,'Embers',x,y,z);f.scale.setScalar(k);
  for(let i=0;i<9;i++)rod(f,'Flame',paint(i%3?0xff9c35:0xffef95),[.13*sin(i*4),0,.13*cos(i*4)],[.14*sin(i*5),.36+.19*cos(i*4),.18*cos(i*5)],.12,.006);return f
 }
 function link(g,x,y,z,r,m=steel){
  const l=joint(g,'Link',x,y,z);l.scale.setScalar(r);
  for(let i=0;i<10;i++){
   const u=i*pi/5,v=u+pi/5;
   rod(l,'Iron',m,[.68*cos(u),sin(u),0],[.68*cos(v),sin(v),0],.188,.188,6)
  }return l
 }
 function seal(g,x,y,z,k=1){
  const o=joint(g,'Seal of Flesh',x,y,z);o.scale.setScalar(k);
  rod(o,'Bronze',gold,[0,0,-.019],[0,0,.017],.085,.085,18);
  for(let j=-1;j<=1;j++)rod(o,'Trident',blackIron,[0,-.056,.02],[.045*j,.053,.02],.01);return o
 }
 function sword(g){
  const h=joint(g,'Carved wooden sword');
  rod(h,'Hilt',oak,[0,-.106,0],[0,.105,0],.017,.016,12);
  oval3(h,'Pommel',wood3,0,-.11,0,.026,.019,.026,12,6);
  box(h,oak,0,.375,0,.084,.56,.032);box(h,wood3,0,.095,0,.28,.046,.056);
  for(let i=0;i<3;i++)box(h,leather,-.036,.43+i*.035,.012,.02,.012,.023);
  rod(h,'Point',oak,[0,.65,0],[0,.74,0],.044,.004);h.rotation.z=-.52;return h
 }
 function ram(g,x,y,z,size=1){
  const o=joint(g,'Ram of Svaneti',x,y,z);o.scale.setScalar(size);
  for(const d of [-1,1])rod(o,'Braided cord',leather,[d*.105,.197,-.091],[0,.058,0],.006);
  rod(o,'Border',bronze,[0,0,-.012],[0,0,.011],.075,.075,26);
  rod(o,'Enamel',paint(0x27413d,.2),[0,0,.012],[0,0,.015],.064,.064,24);
  oval3(o,'Ram',gold,0,-.007,.018,.017,.034,.012,10,6);
  for(const d of [-1,1]){
   let last=[0,.019,.02];
   for(let j=0;j<=12;j++){
    const a=2.86-j*.424,r=.026-.00112*j;
    const p=[d*(.026+r*cos(a)),.01+r*sin(a),.024];
    rod(o,'Horn',gold,last,p,.0055-j*.00022,.0051-j*.00022,6);last=p
   }
   oval3(o,'Eye',blackIron,.009*d,-.004,.028,.003,.003,.003,5,4)
  }
  return o
 }
 function reunion(base,arms,weight,archer){
  if(!weight)return;
  base.updateWorldMatrix(true,true);
  const point=b=>new T.Vector3().setFromMatrixPosition(b.matrixWorld);
  function turn(b,child,goal){
   const centre=point(b),q=new T.Quaternion().setFromUnitVectors(point(child).sub(centre).normalize(),goal.clone().sub(centre).normalize());
   const parent=b.parent.getWorldQuaternion(new T.Quaternion());
   b.quaternion.premultiply(parent.clone().invert().multiply(q).multiply(parent));b.updateMatrixWorld(true)
  }
  for(let j=0;j<2;j++){
   const d=j?1:-1,{shoulder,elbow,hand}=arms[j];
   const start=point(shoulder),hinge=point(elbow),wrist=point(hand);
   const a=hinge.distanceTo(start),b=wrist.distanceTo(hinge);
   const target=new T.Vector3(archer?d*.182+.104:(j?.295:.019),archer?1.337:.225,archer?.537:.437).applyMatrix4(base.matrixWorld);
   const line=target.sub(start),len=clamp(line.length(),.08,a+b-.001);
   line.normalize();
   const along=(len*len+a*a-b*b)/(2*len);
   const pole=new T.Vector3(d,archer?-.52:-.24,.09).transformDirection(base.matrixWorld);
   const bend=pole.addScaledVector(line,-pole.dot(line)).normalize().multiplyScalar(Math.sqrt(Math.max(0,a*a-along*along)));
   bend.addScaledVector(line,along).add(start);
   const upper=shoulder.quaternion.clone(),lower=elbow.quaternion.clone();
   turn(shoulder,elbow,bend);turn(elbow,hand,line.multiplyScalar(len).add(start));
   shoulder.quaternion.slerp(upper,1-weight);elbow.quaternion.slerp(lower,1-weight);
   shoulder.updateMatrixWorld(true)
  }
 }
 // Millimetre contours from the crown to the chin. The atlas landmarks are
 // per character so a shared head turn never shifts a brow or a lip.
 function familyFace(r,boy){
  const h=r.head;
  h.clear();h.position.y=boy?.505:.531;
  h.scale.set(boy?1.24:1.04,boy?1.16:1,boy?1.22:1);
  const portrait=ink('kinship',0,0,1023,511,.028),cx=boy?450:1340;
  const patch=(x,y,w,d,tint=0xffffff)=>ink('kinship',x*1024/1774,y*512/887,(x+w)*1024/1774,(y+d)*512/887,.01,tint);
  const hair=boy?patch(254,46,228,81):patch(1216,50,245,65);
  const flesh=patch(cx-163,558,65,67,0xb39a91);
  const rows=[
   [301,3,4,8,12],[290,46,59,62,39],[264,74,87,93,107],[235,86,101,108,190],
   [214,89,103,113,257],[203,89,103,112,299],[193,89,103,111,346],[183,89,101,109,384],
   [178,89,99,108,399],[173,88,98,107,410],[169,88,98,106,423],[164,88,98,104,437],[161,88,98,102,444],
   [154,88,99,98,468],[146,87,100,94,497],[138,85,101,90,532],[132,83,100,86,551],
   [127,82,99,82,567],[122,81,98,78,583],[115,79,99,75,606],[108,77,99,72,635],
   [103,75,100,69,652],[99,73,101,66,666],[98,73,101,65,668],[94,72,101,63,680],
   [89,69,99,56,699],[83,66,97,48,719],[76,61,96,38,747],[69,54,95,25,768],
   [62,45,94,7,793],[56,34,88,-19,815],[51,20,81,-43,830],[50,2,67,-61,834]
  ];
  const bell=(x,w)=>Math.exp(-((x/w)**2)),weights=[];
  const mesh=grid(h,boy?'Ediseu as a boy':'Grandmother',portrait,76,rows.length-1,(u,v,i,j)=>{
   const [y,w,front,back,py]=rows[j],a=2*pi*(u-.5),s=sin(a),f=cos(a),q=Math.max(f,0);
   const x=s*w*(boy?1+.044*bell(y-140,36):1-.068*bell(y-116,27));
   const ax=Math.abs(x),eye=bell(ax-34,16),lips=bell(x,21),bridge=bell(x,10);
   let z=(front-back)*.5+f*(front+back)*.5;
   z+=q*((boy?16:23)*bell(x,13)*bell(y-135,10)+(boy?10:15)*bridge*bell(y-155,25)
     +7*bell(ax-13,7)*bell(y-130,5)-7*eye*bell(y-170,12)+5*eye*bell(y-168,5)
     +4*eye*bell(y-188,7)+(boy?11:8)*bell(ax-45,27)*bell(y-143,25)
     +5*lips*bell(y-105,12)+2*lips*bell(y-94,4)+6*bell(x,24)*bell(y-72,11));

   const limit=boy?259+19*bell(y-172,44):268+9*bell(y-180,36);
   const tx=cx+Math.sign(x)*Math.min(limit,Math.abs(x)*(boy?3.42:3.65));
   let ty=py-(boy?0:16*bell(y-171,25));
   if(f<0){
    const rear=clamp((-f-.43)*2.65,0,1);
    ty=ty*(1-rear)+(boy?84:99)*rear
   }
   if(y<83)ty=Math.min(ty,771+62*q);
   const lid=q*bell(ax-34,19)*bell(y-169,8);
   const jaw=q*clamp((99-y)*.24,0,1)*bell(x,40);
   weights.push([lid,jaw,q*lips*(j>=23?1:0)*bell(y-98,8),q*eye*bell(y-188,8)]);
   return [x*.001,y*.001,z*.001,tx/1774,ty/887]
  },false,true);
  const {position,uv}=mesh.geometry.attributes,rest=position.array.slice(),map=uv.array.slice();
  const opening=joint(h,'Mouth opening',0,.0985,.105);
  oval3(opening,'Inner lip',paint(0x361712),0,0,0,.021,.005,.002,16,6,(p,a)=>{p[2]-=p[0]*p[0]*9});
  r.expression=(speech,phase)=>{
   const worry=r.worry||0;
   const blink=Math.pow(Math.max(0,cos(phase*(boy?1.62:1.39)+.36*sin(.93*phase)+(boy?.78:2.18))),196);
   const glance=(r.look||0)*.004+.0014*Math.tanh(6*sin(phase*1.32));
   const lift=(boy?.0017:.0009)*sin(phase*2.06)+.0018*speech;
   opening.visible=speech>.055;opening.scale.y=.88*speech;opening.position.y=.0985-.0045*speech;
   for(let i=0;i<weights.length;i++){
    const [lid,jaw,lower,brow]=weights[i],idx=3*i+1;
    position.array[idx]=rest[idx]-(jaw*.006+lower*.008)*speech+brow*lift;
    position.array[idx]+=.003*brow*worry+.0016*lid*(1-blink)*worry;
    uv.array[i*2]=map[i*2]+glance*lid;
    uv.array[i*2+1]=map[i*2+1]-lid*blink*.052-brow*worry*.009
   }
   position.needsUpdate=uv.needsUpdate=true
  };
  form(h,'Neck',flesh,[[.136,.056,.061,-.02],[.043,.054,.055,-.015],[-.072,.078,.075,-.012]],20);
  for(const d of [-1,1]){
   const ear=patch(boy?100:989,440,77,190);
   oval3(h,'Ear',ear,d*.091,.145,.015,.016,.031,.021,16,10,(p,a)=>{p[3]=.5+.49*sin(a)*-d;p[0]+=d*.17*(p[1]-.14)});
   if(!boy)oval3(h,'Ear stud',bronze,d*.103,.118,.027,.0055,.006,.004);
  }
  // Swept locks follow the cranium down to the nape, with a free hairline.
  const cap=joint(null,'Hair');
  grid(cap,'Hairline',hair,54,21,(u,v)=>{
   const a=2*pi*u,f=cos(a),forehead=clamp((f-.12)*1.52,0,1);
   const b=v*(2.43-(boy?1.19:1.34)*forehead+.054*sin(9*a)+.04*cos(5*a));
   const radius=sin(b)*(1+.037*sin(12*a+3*b)+.018*sin(25*a+5*b));
   return [sin(a)*radius*(boy?.105:.101),.191+(boy?.136:.126)*cos(b),-.012+f*radius*.133,u,v]
  },false,true);
  for(let i=0;i<25;i++){
   const a=2*pi*i/25,f=cos(a),front=clamp((f-.15)*1.65,0,1);
   const end=2.33-(boy?1.07:1.21)*front+.083*sin(i*5);
   grid(cap,'Waves',hair,8,12,(u,v)=>{
    const b=.17+v*(end-.17),angle=a+.49*(1-v)+.086*sin(8*v+i);
    const width=(boy?.022:.014)*Math.pow(sin(pi*(.08+.916*v)),.7),across=width*sin(2*pi*u);
    const radial=sin(b)*(.101+.005*sin(9*v+i))+width*cos(2*pi*u)*.61;
    return [sin(angle)*radial+cos(angle)*across,.192+(boy?.14:.13)*cos(b)+.005*sin(11*v+i),-.011+cos(angle)*(radial+.027*sin(b))-sin(angle)*across,u,v]
   },false,true)
  }
  h.add(bakeScenery(cap));
  if(!boy){
   const veil=ink('ksani-cast',950,1370,1056,1482,.02,0xc0ae90);
   form(h,'Linen veil',veil,[[.335,.017,.022,-.043],[.319,.072,.101,-.037],[.276,.111,.139,-.026],[.211,.126,.141,-.025],[.127,.129,.146,-.024],[.048,.15,.154,-.022],[-.108,.202,.182,-.045]],38,(p,t,j,u)=>{
    p[0]+=.005*sin(16*t+.41*j);p[2]+=.008*cos(14*t);p[3]=u
   },1.21,2*pi-1.21)
  }
 }
 // The wooden hilt lies along local Z through the fist. Mount the sword
 // and fingers to one wrist so gestures cannot pull the grip apart.
 function familyHands(r,role){
  const child=role==='child',old=role==='grandmother',ox=child?0:887;
  const handTone=old?0xffefe0:child?0xfff2de:0xdcb19c;
  const skin=ink('knuckles',0,0,1023,511,.018,handTone);
  for(let j=0;j<2;j++){
   const {hand}=r.arms[j],d=j?1:-1;
   hand.clear();
   const sculpt=joint(null,'Wrist');
   const rows=[[.048,.03,.032,0],[.012,.029,.033,0],[-.017,.027,.039,-.003],[-.047,.025,.048,-.007],[-.069,.021,.049,-.01],[-.084,.015,.042,-.01],[-.09,.005,.034,-.011]];
   form(sculpt,'Palm',skin,rows,20,(p,a,k)=>{
    p[0]+=d*rows[k][3];p[2]-=rows[k][3];p[3]=(ox+407+cos(a)*144)/1774;p[4]=(42+69*k)/887
   })
   const fingers=joint(null,'Resting fingers'),curled=joint(null,'Closed fingers');
   for(let f=0;f<4;f++){
    const z=(f-1.5)*.0225,reach=[.72,.95,1,.89][f],w=f===0?.0095:.0112;
    for(const grasp of [true,false]){
     const path=grasp?[[.013,-.065],[.014,-.089],[.008,-.104],[-.006,-.11],[-.023,-.108],[-.039,-.096],[-.041,-.082],[-.039,-.076]]:
      [[.011,-.067],[.013,-.082],[.011,-.099],[.007,-.116],[.002,-.13],[-.006,-.143],[-.014,-.154],[-.016,-.156]];
     grid(grasp?curled:fingers,'Digit',skin,10,7,(u,v,i,k)=>{
      const [x,y]=path[k],a=2*pi*u,q=w*[1.16,1.07,1.02,.94,.95,.83,.59,.035][k];
      const prev=path[Math.max(0,k-1)],next=path[Math.min(k+1,7)],t=Math.atan2(next[0]-prev[0],prev[1]-next[1]);
      return [d*(x-.012+q*cos(a)*cos(t)),-.065+(y+.065)*(grasp?.93+reach*.07:reach)+q*cos(a)*sin(t),z+q*sin(a)+.005*v*(f-1.5),
       (ox+[292,364,446,526][f]+28*sin(a))/1774,(395+v*(f===0?344:435))/887]
     },d>0,true)
    }
   }
   const thumb=ink('knuckles',(ox+587)*.577,177,(ox+634)*.577,319,.026,handTone);
   form(sculpt,'Thumb',thumb,[[.002,.006,.008,.016,-d*.01],[-.02,.021,.021,.029,-d*.014],[-.039,.017,.017,.041,-d*.026],[-.06,.013,.014,.04,-d*.039],[-.076,.011,.013,.029,-d*.046],[-.08,.004,.004,.023,-d*.049]],14);
   hand.add(bakeScenery(sculpt));
   hand.resting=bakeScenery(fingers);hand.closed=bakeScenery(curled);
   hand.add(hand.resting,hand.closed);
   if(child)hand.scale.setScalar(1.075)
  }
 }
 // Roll around the belt, letting the uphill shoulder and both knees
 // meet the local incline. Reuse this pose for gameplay, reload and film.
 function keeperRest(r,a,root){
  const d=a.down||0,closed=a.closed||0;
  if(!d)return;
  const ease=v=>seaSmooth(clamp(v,0,1)),fold=ease(d/.41),roll=ease((d-.29)/.69);
  const breath=sin(now*1.64)*.5+.5;
  const base=floorLevel(a.x,a.s);
  const slope=clamp(Math.atan2(floorLevel(a.x+1.7,a.s)-floorLevel(a.x-1.7,a.s),3.4),-.47,.47);
  const angle=roll*(1.36+slope);
  // Never move the stored actor anchor. The torso rolls about its centre.
  r.body.rotation.z=angle;
  r.body.position.x=1.04*sin(angle);
  r.body.position.y=1.04*(1-cos(angle))-.382*fold-.104*roll+.012*breath*roll;
  r.body.position.z=.053*fold;
  r.torso.rotation.set(.26*fold-.18*roll,.14*roll,-.15*fold+.357*roll);
  r.torso.scale.set(1+roll*breath*.026,1,1+.077*breath*roll);
  for(let j=0;j<2;j++){
   const {hip,knee,ankle}=r.legs[j],{shoulder,elbow}=r.arms[j];
   const bend=fold*(j?1.14:.72);
   hip.rotation.set(-bend+(j?.62:.42)*roll,0,(j?1:-1)*(.21*fold-.23*roll)-.011*roll);
   knee.rotation.set(bend*1.87-(j?1.26:.65)*roll,0,0);
   ankle.rotation.set(-bend*.85+.58*roll,0,0);
   const reach=sin(pi*ease((d-.12)/.85));
   // The upper arm follows the fall, then folds across the ribs.
   // The bracer used to settle in front of the middle and lower faces.
   const rest=ease((d-.54)/.42);
   shoulder.rotation.set(j?-1.425*roll-.22*fold+.885*rest:-1.03*roll-.81*reach,0,j?-1.26*roll+.68*rest:.4*roll);
   elbow.rotation.set(j?-.31*roll+.89*rest:-.31*roll-.13*reach,0,j?-.244*roll-.436*rest:.33*roll);
   r.arms[j].hand.rotation.x=j?.21*roll:0;
  }
  for(let j=-1;j<=1;j++){
   const skull=r.torso.getObjectByName('Head '+j),settle=ease((d-.64-.048*j)/.26);
   skull.rotation.x=.13+.18*settle-.17*(1-closed);
   skull.rotation.y=.34*j+.19*settle+.062*sin(now*.94+j)*(1-closed);
   skull.rotation.z=-j*.19+.12*closed;
   r.jaws[j+1].rotation.x+=.151*closed;
  }
  // The club is separate from the fallen wrist and rests beside his feet.
  const club=r.arms[0].sword,drop=a.drop||0;
  if(drop>0){
   if(!r.groundClub){r.groundClub=club.clone();root.add(r.groundClub)}
   club.visible=false;
   const stick=r.groundClub;
   stick.visible=true;
   const endY=floorLevel(a.x+2.01,a.s-1.47)-base;
   const startY=floorLevel(a.x,a.s-1.47)-base;
   const pitch=Math.asin(clamp((endY-startY+.23)/2.04,-.72,.72));
   stick.position.set(-.56*(1-drop),.82*(1-drop*drop)+(.093+startY/2.04)*drop,.39+drop*.33);
   stick.rotation.set(0,0,-2.06+drop*(pitch-2.6524));
  }
 }
 function costume(r,a,root){
  const role=a.stageRole;
  if(a.rideHeight!=null)root.position.y=a.rideHeight;
  if(a.mounted&&a.innGuest&&role==='badri'){root.position.y=0;root.rotation.x=root.rotation.z=0}
  if(r.giant){
   if(!r.cuff){
    r.jaws=[];r.lids=[];
    for(let j=-1;j<=1;j++)rod(r.torso,'Cuts',gold,[-.055+j*.045,.346,.261],[.007+j*.045,.439,.221],.009,.008,5);
    for(let d=-1;d<=1;d++){
     const skull=r.torso.getObjectByName('Head '+d);
     const jaw=joint(skull,'Lower jaw',0,-.076,.153);r.jaws.push(jaw);
     oval3(jaw,'Muzzle',ink('monster',1187,314,1273,377),0,-.023,.014,.088,.037,.053,12,6);
     for(const side of [-1,1]){
      rod(jaw,'Fang',paint(0xe3cb96),[side*.067,-.013,.047],[side*.078,.033+.012*d*side,.046],.011,.001);
      const eye=joint(skull,'Eyelids',side*.052,.029,.196);
      r.lids.push(eye);
      oval3(eye,'Ember',paint(0xf2b956),0,0,0,.012,.006,.006,7,4);
      rod(skull,'Lash',blackHair,[side*.026,.028,.193],[side*.089,.026,.173],.0055,.003,6);
      rod(skull,'Brow',blackHair,[side*.019,.05,.194],[side*.092,.071,.16],.011,.006);
      for(let k=0;k<4;k++)rod(skull,'Tuft',dark,[side*.112,.15-.035*k,-.026],[side*(.135+.021*k),-.11-.049*k,-.041],.04,.004)
     }
     if(d!==0)rod(skull,'Mark',paint(0x652f25),[.042*d,.11,.153],[d*.087,-.009,.172],.004,.002)
    }
    for(let d of [-1,1])for(let j=0;j<3;j++){
     box(r.torso,j===1?bronze:blackIron,.29*d,.4-.069*j,.197,.21,.061,.056).rotation.z=d*(.13+.05*j)
    }
    const h=r.arms[1].hand;r.cuff=joint(h,'Shackle');
    rod(r.cuff,'Iron',steel,[0,.145,-.02],[0,-.065,0],.17,.17,14);
    r.glow=joint(r.cuff,'Mist');r.iron=joint(r.cuff,'Plate');
    for(const d of [-1,1]){
     box(r.iron,blackIron,d*.078,.061,.162,.16,.26,.06);
     rod(r.glow,'Fracture',paint(0x9affff),[0,-.1,.188],[d*.12,.16,.188],.028)
    }
    r.chain=joint(h,'Chain',0,-.1,.081);
    for(let j=0;j<4;j++)link(r.chain,0,-.088*j,0,.069,j%2?bronze:silver).rotation.y=j%2*1.2;
    seal(r.chain,0,-.39,0,1.34)
   }
   r.chain.rotation.x=.26*sin(now*3);r.chain.visible=!a.cut;
   r.glow.visible=a.open>0;r.iron.visible=a.phaseNo>=2&&!a.open;
   if(a.wind){r.arms[0].shoulder.rotation.x-=a.move==='sweep'?.65:1.31;r.torso.rotation.y+=a.move==='sweep'?.7:0}
   if(a.pinned){r.body.position.y-=.47;r.torso.rotation.x+=.42}
   for(let j=-1;j<=1;j++){
    const skull=r.torso.getObjectByName('Head '+j);
    const speaking=a.head===j||a.chorus;
    const aperture=a.closed==null?1:1-clamp(a.closed+(a.closed>0&&a.closed<1?j*.06:0),0,1);
    for(let k=0;k<2;k++){
     const lid=r.lids[2*(j+1)+k];lid.visible=aperture>.015;lid.scale.y=Math.max(.01,aperture);
    }
    r.jaws[j+1].rotation.x=(speaking?.59*(a.beat?.speech||0):.054+.044*sin(now*2+j));
    if(a.beat){
     skull.rotation.y+=.093*sin(now*(1.1+j*.22)+j*3);
     skull.rotation.z+=.056*sin(2.61*now+3*j);
     if(speaking)skull.rotation.y-=.13*j;
     if(speaking)skull.rotation.x+=.035*sin(now*3)+.115*(a.beat.speech||0);
     else if(a.sleep&&j===1)skull.rotation.x+=.63
    }
   }
   keeperRest(r,a,root);return
  }
  if(!r.regalia){
   r.regalia=joint(r.torso,'Dress');const h=r.head,c=r.regalia;
   if(role!=='hero'){
    if(role==='child'||role==='grandmother')familyFace(r,role==='child');
    if(role==='badri'){
     for(const d of [-1,1]){
      rod(h,'Family brow',blackHair,[d*.016,.182,.101],[d*.061,.191,.084],.005,.003);
      rod(c,'Pack strap',leather,[d*.143,.56,.08],[d*.16,.08,.18],.036);
      box(c,bronze,d*.16,.285,.172,.068,.071,.016).rotation.z=.7
     }
     const salt=ink('ediseuBeard',0,0,383,191,.034,0xe6d6cb);
     for(const side of [-1,1]){
      form(h,'Sideburn',salt,[[.151,.004,.01,.019,.086*side],[.125,.009,.025,.024,.082*side],[.099,.014,.041,.034,.078*side],[.065,.018,.046,.046,.068*side],[.036,.019,.039,.06,.058*side]],16,(p,a,j)=>{p[3]=.5+side*(.38-.111*cos(a));p[4]=.09*j});
      const lip=oval3(h,'Moustache',salt,side*.027,.109,.109,.032,.009,.012,19,8);lip.rotation.z=-side*.32
     }
     for(let j=0;j<21;j++){
      const x=(j-10)*.006;
      if(Math.abs(x)>.024)rod(h,'Silver strand',paint(j%3?0x54463e:0x8d8173),[x,.067,.132-x*x*7],[x*.81,.012+.018*sin(j*3),.149-x*x*5],.0018,.0004,5)
     }
     r.badriJaw=joint(h,'Badri jaw',0,.092,0);
     form(r.badriJaw,'Trimmed beard',salt,[[.018,.078,.047,.042],[-.01,.084,.059,.052],[-.034,.08,.064,.063],[-.055,.075,.059,.075],[-.079,.061,.046,.09],[-.095,.042,.032,.103],[-.105,.019,.015,.113],[-.107,.003,.002,.114]],42,(p,a,j,u)=>{
      if(j<2)p[1]-=(j?.012:.045)*Math.max(0,cos(a))**4;
      p[2]+=.0025*sin(19*a+j*.31)+.0014*cos(11*a-j*.36);p[3]=u;p[4]=j/7
     });
    }
    if(role==='usupi'){
     const wool=ink('mantle',180,301,380,501,.016,0x51716d);
     form(h,'Travelling hood',wool,[[.354,.014,.014,-.04],[.315,.106,.131,-.014],[.261,.135,.162],[.18,.141,.147,-.013],[.025,.162,.156,-.035],[-.083,.224,.195,-.054]],22,(p,a,j,u)=>{p[3]=u;p[2]+=.01*sin(7*a);if(j<3)p[2]+=.044*cos(a)},.87,2*pi-.87);
     oval3(h,'Cowl',wool,0,.278,-.029,.129,.067,.151,18,8);
     form(c,'Shoulder mantle',wool,[[.592,.152,.158],[.525,.293,.207],[.415,.359,.221],[.339,.371,.239]],24,(p,a,j,u)=>{p[3]=u;p[1]+=.017*sin(a*9+j)});
     button3(c,'Bronze clasp',bronze,.111,.463,.21,.037);
    }
    if(role==='mother'||role==='elder'){
     form(h,'Headscarf',ink('ksani-cast',932,1350,1108,1783,.018,0x9b8069),[[.345,.04,.06],[.266,.125,.142],[.142,.128,.132],[.02,.159,.162],[-.159,.218,.182]],24,null,1.02,2*pi-1.02)
    }
    if(role==='grandmother'){
     for(const d of [-1,1]){
      for(let j=0;j<7;j++)rod(h,'Silver wisp',paint(j%2?0xa69b8d:0x80756b),[d*(.079+j*.002),.235,.069],[d*(.085+.003*cos(j)),.134+.017*sin(j*2),.04+.003*j],.002,.0006,5);
      rod(h,'Pin',bronze,[d*.089,.107,.019],[d*.091,.084,.019],.005,.007)
     }
    }
    if(r.foe&&role!=='smith'){
     const officer=role==='general',trim=officer?gold:bronze;
     form(h,'Brow guard',trim,[[.09,.12,.15],[.054,.126,.153]],16);
     box(h,blackIron,0,.019,.134,.186,.041,.018);
     box(h,trim,0,.021,.147,.014,.124,.019);
     for(let d of [-1,1])rod(h,'Cheek guard',steel,[d*.099,.04,.089],[d*.078,-.112,.119],.032,.023);
     if(officer){
      const red=paint(0x761720);
      for(let j=0;j<=10;j++){
       const a=j*.208;
       rod(h,'Plume',red,[0,.092+.133*cos(a),.099-.2*sin(a)],[.012*sin(j),.103+.288*cos(a),.107-.4*sin(a)],.018,.05,6)
      }
      form(c,'Gorget',bronze,[[.569,.17,.17],[.484,.306,.223],[.417,.336,.229]],18);
      form(c,'Officer’s mantle',red,[[.492,.298,.117,-.137],[-.03,.39,.106,-.277],[-.72,.443,.115,-.415]],16);
      oval3(c,'Clasp',gold,0,.434,.234,.049,.06,.017)
     }
     if(role==='escort'||officer)r.arms[1].hand.getObjectByName('Round shield').visible=false
    }
    if(role==='smith'){
     const mask=a.mask||0;
     oval3(h,'Mask',[bronze,steel,blackIron][mask],0,.143,.102,.126-mask*.01,.188,.093);
     for(let k=-1;k<=1;k++)rod(h,'Crest',gold,[k*.052,.187,.19],[k*.077,.306+(mask===1?.11:0)-.04*Math.abs(k),.132],.007,.016);
     box(h,bronze,0,.114,.199,.019,.11,.033);
     for(let v of [-1,1])box(h,blackIron,.046*v,.167,.194,.066,.019,.015);
     const arm=r.arms[0].hand;
     if(mask===2){rod(arm,'Haft',leather,[0,0,-.22],[0,0,.59],.04);box(arm,steel,0,0,.5,.28,.24,.32)}
     else if(!mask)for(let d of [-1,1]){
      rod(arm,'Tongs',blackIron,[d*.03,0,-.18],[-d*.055,0,.51],.018);
      rod(arm,'Jaw',steel,[-d*.055,0,.51],[0,0,.62],.022)
     }else seal(arm,0,-.07,.15,1.61)
    }
    if(role==='goga'){
     const grey=paint(0x776962);
     for(let j=-7;j<=7;j++)rod(h,'Silver beard',grey,[j*.009,.061,.092],[j*.006,-.042+.007*cos(j),.097],.017,.005,6);
     form(h,'Smith cap',paint(0x393337),[[.32,.046,.04],[.27,.13,.125],[.205,.137,.135]],14)
    }
    if(role==='shepherd'){
     for(let j=0;j<26;j++)rod(c,'Pelt',leather,[.35*sin(j),.49,.216*cos(j)],[.42*sin(j),.27+.083*cos(2*j),.263*cos(j)],.11,.018);
     r.torch=joint(r.arms[1].hand,'Torch');rod(r.torch,'Branch',oak,[0,-.12,0],[0,.61,0],.044);flame(r.torch,0,.61,0,.72)
    }
    if(role==='child'||role==='badri'||role==='grandmother')familyHands(r,role);
    if(role==='child'||role==='badri'){
     r.toy=sword(r.arms[1].hand);
     r.toy.position.set(-.025,-.078,0);
     r.toy.rotation.set(pi/2,0,0)
    }
    if(role==='badri'){r.packToy=sword(c);r.packToy.position.set(.08,.12,-.44);r.packToy.rotation.z=.37;const pack=joint(c,'Strapped pack',0,.187,-.316);
     form(pack,'Travelling bag',leather,[[.318,.169,.076],[.26,.242,.13],[-.217,.239,.124],[-.283,.209,.096]],14);
     rod(pack,'Bedroll',cloth,[-.28,.292,0],[.28,.292,0],.098,.098,14);
     for(const d of [-1,1]){
      box(pack,boot,.128*d,.028,-.125,.044,.517,.033);
      rod(pack,'Strap',boot,[d*.13,.292,0],[d*.17,.292,0],.102,.102,12);
      box(pack,bronze,d*.128,.086,-.148,.063,.065,.01)
     }}
   }
   r.token=['child','badri','hero'].includes(role)?ram(c,0,.34,a.civilian?.191:.241,.97):joint(c,'Hidden')
  }
  if(r.toy)r.toy.visible=!!a.toy;
  if(r.arms[0].hand.closed)for(let j=0;j<2;j++){
   const b=r.arms[j],grip=j===1&&!!a.toy;
   b.hand.closed.visible=grip;b.hand.resting.visible=!grip;
   b.hand.rotation.set(grip?clamp(-pi/2-b.shoulder.rotation.x-b.elbow.rotation.x+.18,-.86,.78):-.09,0,grip?-.17:.034)
  }
  if(r.packToy)r.packToy.visible=!!a.packToy;
  if(a.beat){
   const mouth=a.beat.speech||0;
   r.look=a.beat.turn;r.worry=a.worry||0;
   const breath=sin(now*2.15+a.x*2);
   if(!a.mounted&&!a.embrace&&!a.reunion){
    r.torso.rotation.z+=.012*breath;
    r.torso.rotation.x+=.013*cos(now*2.1+a.x);
    r.head.rotation.z+=.018*breath;
    r.head.rotation.x+=.018*mouth
   }
   if(r.head.beard)r.head.beard.position.y=.093-.009*mouth;
   const lip=!r.expression&&r.head.getObjectByName('Lips');
   if(lip)lip.scale.y=1+2.6*mouth;
   if(r.badriJaw){r.badriJaw.rotation.x=.074*mouth;r.badriJaw.position.y=.092-.003*mouth}
   if(r.expression)r.expression(mouth,now);
   if(a.embrace)for(let j=0;j<2;j++){
    const b=r.arms[j],d=j?1:-1;
    b.shoulder.rotation.set(-1.36+(role==='child'?-.41:.17),-d*.07,d*.11);
    b.elbow.rotation.set(-.36,0,-d*(role==='child'?.57:1.29))
   }
  }
  if(role==='grandmother'||role==='mother'||role==='child'&&!a.toy&&!a.embrace){
   for(let j=0;j<2;j++){
    const grandma=role==='grandmother';
    const b=r.arms[j],d=j?1:-1;
    const tend=grandma?(j?a.tend:.21*a.tend):0,warm=a.warm||0;
    const arc=sin(2.8*now+d*.63);
    b.shoulder.rotation.set(grandma?-.29-.72*tend-.38*a.soothe:-.65-.29*warm+.083*arc,0,-d*(grandma?.08:.23));
    b.elbow.rotation.x=grandma?-.59+.16*tend-.5*a.soothe:-.91+.19*warm+.045*arc;
    b.hand.rotation.x+=.15*arc*warm-.27*tend;
    b.hand.rotation.z+=d*(.39*warm+.245*tend);
    if(b.hand.resting)b.hand.resting.rotation.x=.068*arc*warm-.08*tend
   }
  }
  if(r.torch){r.torch.visible=!!a.torch;r.torch.rotation.x=-(r.arms[1].shoulder.rotation.x+r.arms[1].elbow.rotation.x)+.13}
  r.token.visible=!!a.token;
  if(a.kneel){
   r.body.position.y-=a.kneel*.39;
   for(const leg of r.legs){leg.hip.rotation.x-=.85*a.kneel;leg.knee.rotation.x+=1.66*a.kneel;leg.ankle.rotation.x-=.82*a.kneel}
  }
  // The guard carried the messenger on a door. Keep the head beside
  // Ediseu's hand, the boots at the far end and the plank level above ground.
  if(role==='messenger'&&a.fall){
   root.rotation.set(-1.39,0,1.57,'YXZ');
   root.position.x+=1.22;
   root.position.y+=.214;
   r.torso.rotation.x=-.014;r.torso.rotation.z=-.042;
   r.head.rotation.set(.04,-.13+.04*sin(now),.04);
   for(let j=0;j<2;j++){
    const limb=r.arms[j];
    limb.shoulder.rotation.set(j?-.41:-.11,0,j?.06:-.09);
    limb.elbow.rotation.x=j?-1.14:-.22;
    r.legs[j].hip.rotation.x=-.13-.073*j;
    r.legs[j].knee.rotation.x=.19+.131*j
   }
   if(!r.litter){
    const o=r.litter=joint(root,'Stable door');
    o.quaternion.copy(root.quaternion).invert();
    o.position.set(-.91,-.345,0).applyQuaternion(o.quaternion);
    for(let j=-2;j<=2;j++)box(o,wood3,0,0,j*.184,2.165,.092,.181);
    for(const x of [-.8,.8])box(o,blackIron,x,.051,0,.115,.024,.92)
   }
  }
  if(role==='villager'&&a.name.startsWith('villager:wood')){
   if(!r.firewood){
    r.firewood=joint(r.torso,'Bundle of wood',0,.33,-.253);
    for(let n=0;n<6;n++){
     const x=.116*(n%3-1),z=-.105*Math.floor(n/3);
     rod(r.firewood,'Split pine',bark3,[x,-.291,z],[x,.53+.08*sin(5*n),z],.059,.047,6)
    }
    for(const y of [-.17,.29])oval3(r.firewood,'Binding',leather,0,y,-.054,.195,.035,.159,9,4)
   }
   for(let arm of r.arms)arm.elbow.rotation.x=-1.14
  }else if(role==='villager'){
   const b=r.arms[1];b.shoulder.rotation.set(-.49,0,-.12);b.elbow.rotation.x=-1.05;
   if(!b.cup){
    b.cup=joint(b.hand,'Coal cup',0,.03,.035);
    form(b.cup,'Bowl',paint(0xb67242),[[.081,.092,.092],[.004,.046,.046]],13);
    oval3(b.cup,'Coal',paint(0xff9f27),0,.078,0,.054,.039,.045)
   }
   b.cup.rotation.x=1.54-b.hand.rotation.x
  }
  if(a.reunion)reunion(r.torso,r.arms,a.reunion,false);
  if(role==='smith'){
   const arm=r.arms[0],lift=a.hammer||0;
   arm.shoulder.rotation.set(-.79-1.49*lift,-.11-.13*lift,-.18);
   r.torso.rotation.y+=.19*lift-.051*sin(now*2.14+a.x);
   r.head.rotation.y-=.115*lift;
   arm.elbow.rotation.set(-.44-.48*lift,.06,0);
   arm.hand.rotation.x=.96+.32*lift;
   r.arms[1].shoulder.rotation.x=-.43-.28*lift;
   r.arms[1].elbow.rotation.x=-.77
  }
  if(a.seize){
   const side=a.seize,arm=r.arms[side>0?0:1];
   arm.shoulder.rotation.set(-1.42,-side*.28,-side*.18);arm.elbow.rotation.set(-.47,side*.15,0)
  }
  if(role==='general'){
   const arm=r.arms[1],v=a.command;
   arm.shoulder.rotation.set(-.24-1.19*v,.26*v,.2);
   arm.elbow.rotation.set(-.26-.36*v,0,0)
  }
  if(r.arms[0].sword)r.arms[0].sword.visible=false;
  if(r.weapon&&role!=='hero')r.weapon.mount.visible=false
 }
 return {familyHands,pinePerch,reunion,ram,deviTrack,field,costume,flame,box,seal,link,lamp,render,sword,arch}
})();
