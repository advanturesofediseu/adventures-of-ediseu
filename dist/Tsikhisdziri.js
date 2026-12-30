// The coast road runs through the hillfort. Local +z is south, toward Gonio.
// The bridge spans a dry ditch, so its riding surface is separate from the hill.
const tsikhisdziri=(()=>{
 const {abs,min,max,hypot,ceil,cos,sin,PI,round}=Math;
 const X=-313,S=264,Y=12,lane=9,TAU=2*PI;
 const at=(x,z)=>({x:X+x,s:S-z});
 const pin={id:'tsikhisdziri',...at(lane,4),en:'Tsikhisdziri Fortress',ka:'ციხისძირის ციხე'};
 landmarks.push(pin);
 const ring=[[-11,25],[18,25],[25,18],[28,7],[28,-8],[23,-18],[14,-25],[-9,-25],[-19,-19],[-24,-8],[-25,7],[-21,17]];
 const huts=[[18,10,4.15],[20,-2,4.1],[16,-14,4.35],[1,-16,4.25],[-10,-16,3.55]];
 const bounds=ring.map(([a,b],i)=>{
  const [x,z]=ring[(i+1)%ring.length],u=x-a,v=z-b,d=hypot(u,v);
  return {a,b,x,z,d,c:u/d,t:v/d}
 });
 function edge(x,z){
  let r=-100;
  for(const f of bounds)r=max(r,(z-f.b)*f.c-(x-f.a)*f.t);
  return r
 }
 function inside(x,s){return x>X-26&&x<X+29&&s>S-26&&s<S+26&&edge(x-X,S-s)<=0}
 function road(s,original){
  if(s<=214||s>=302)return original;
  const k=seaSmooth((s-214)/10)*seaSmooth((302-s)/12);
  return original+(X+lane-original)*k
 }
 // Measure perpendicular to the bend rather than the x axis at the sharp turn.
 function path(x,s){
  if(s<213||s>302)return 99;
  const d=abs(x-coastalRoad(s));
  if(s>225&&s<290)return d;
  let best=d;
  for(let i=-20;i<=20;i++){
   const t=i*.25;
   best=min(best,hypot(t,x-coastalRoad(s+t)))
  }
  return best
 }
 function reserve(x,s){
  return x< -216&&x> -355&&s>208&&s<303&&
    (edge(x-X,S-s)<6||path(x,s)<7||s>219&&s<241&&abs(x+304)<15)
 }
 const bridgeY=z=>Y-.16*max(0,min(15,z-25));
 function deck(x,s){
  if(abs(x-X-lane)<=3.25&&s>=224&&s<=239)return bridgeY(S-s);
  return null
 }
 function grade(x,s,base){
  const u=x-X,z=S-s,r=edge(u,z),coast=seaSmooth((x-shoreX(s)-2)/5);
  const cut=seaSmooth((r-.95)/(u<-15?7:12));
  let h=Y+(base-Y)*cut;
  if(z>24&&z<51){
   const roadbed=path(x,s);
   const approach=(1-seaSmooth((roadbed-3.6)/8))*seaSmooth((51-z)/9);
   const trench=5.6*seaSmooth((z-26)/4.8)*seaSmooth((39.4-z)/5);
   h+=(bridgeY(z)-trench-h)*approach
  }
  if(z< -25&&z> -38){
   const north=1-seaSmooth((abs(x-coastalRoad(s))-3.5)/6);
   h+=(Y+(base-Y)*seaSmooth((-z-25)/13)-h)*north
  }
  return base+(h-base)*coast
 }
 function surface(x,s,road,noise){
  const u=x-X,z=S-s;
  let d=path(x,s);
  if(edge(u,z)<1){
   d=min(d,hypot(max(-8-u,u-lane,0),z-4+.7*sin(u*.35))+.92,
    hypot(u+.4*z,max(-14-z,z-4,0))+1.1,hypot(max(-5-u,u-lane,0),z-12)+1.05);
  }
  const blend=seaSmooth((s-213)/3)*seaSmooth((303-s)/3)*seaSmooth((x+355)/8)*seaSmooth((-215-x)/8);
  return road+(min(10,d+noise)-road)*blend
 }
 // The terrain mask and local collision clearings are independent of the
 // global random stream that places trees and quest props elsewhere.
 function barrier(x,z,w,d,h=4,c=1,t=0){
  barriers.push({...at(x,z),w:w*abs(c)+d*abs(t),d:w*abs(t)+d*abs(c),h,
   obb:true,c,v:-t,halfW:w/2,halfD:d/2,tsikhisdziri:true,wildland:true})
 }
 function circle(x,z,r){
  // Inscribed strips follow the curved footprint, without a square invisible corner.
  const n=ceil(r*2);
  for(let i=0;i<n;i++){
   const off=r*((2*i+1)/n-1);
   barrier(x,z+off,2*Math.sqrt(r*r-off*off),2*r/n,8)
  }
 }
 function route(from,to){
  const within=p=>inside(p.x,p.s)||deck(p.x,p.s)!=null;
  const left=within(from),right=within(to);
  if(!left&&!right)return null;
  function local(a,b){return walkRoute(a,b,.75)||walkRoute(a,b,.43)||[b]}
  if(left&&right)return [from,...local(from,to)];
  if(distance(from,to)<76&&abs(from.x-X-lane)<3&&abs(to.x-X-lane)<3&&
    min(from.s,to.s)>=223&&max(from.s,to.s)<=302&&freeLine(from,to,.75))return [from,to];
  const inner=left?from:to,outer=left?to:from;
  const sign=outer.s>=S?-1:1,entry=at(lane,20*sign);
  const points=[inner];
  if(sign<0||inner.s>entry.s)points.push(...local(inner,entry));
  for(const z of sign>0?[25,33,40]:[-25,-31]){
   const q=at(lane,z);if(sign>0?q.s<inner.s:q.s>inner.s)points.push(q)
  }
  // The outside point is deliberately beyond the wall, avoiding recursion.
  if(sign>0)for(let s=223;s>=212;s--)points.push({x:coastalRoad(s),s});
  const path=pathRoute(outer,points.at(-1));
  points.push(...path.reverse().slice(1));
  return left?points:points.reverse()
 }

 // Each piece is an independent indexed world-space batch per material,
 // with a second, lighter mesh for the horizon and the software renderer.
 atlasSize.tsikhisdziri=[1254,1254];
 const banner=ink('tsikhisdziri',4,4,623,623,.14),relief=ink('tsikhisdziri',631,5,1249,620,.22);
 const wood=ink('mosini',8,22,1005,208,.12),reed=ink('mosini',10,402,1011,711),
  lime=ink('mosini',260,781,500,1008,0,0xffeed1),tile=ink('colchis-stone',160,82,342,148,.12,0xd56f48),
  door=ink('colchis-stone',8,635,618,1247,.18),trim=ink('colchis-stone',68,70,300,164,.1,0xffe2b5);
 const stone=ink('petraStone',0,0,511,511,.11),straw=ink('petraReed',0,0,511,511,.04);
 const dark=paint(0x241914),iron=paint(0x473328,.32),gilt=paint(0xd6a452,.46),rope=paint(0xb08a50),
  light=Object.assign(paint(0xffb951,.34),{candle:.6}),grass=paint(0x718037);
 door.coat=1;iron.coat=gilt.coat=2;stone.cutStone=true;
 function materials(){
  const src=textures.tsikhisdziri;
  for(const [name,left] of [['petraStone',629],['petraReed',2]]){
   atlasSize[name]=[512,512];
   const data=new Uint32Array(512*512);
   if(src)for(let y=0;y<512;y++)for(let x=0;x<512;x++)
    data[y*512+x]=src.data[(630+Math.floor(y*620/512))*src.w+left+Math.floor(x*621/512)];
   textures[name]={w:512,h:512,data,repeat:true}
  }
 }
 function model(name,far,make){
  const root=joint(null,'Tsikhisdziri · '+name),groups=new Map();
  function quad(m,a,b,c,d,ao=0,uv=null){
   let g=groups.get(m);
   if(!g){g={p:[],uv:[],idx:[],ao:[]};groups.set(m,g)}
   const n=g.ao.length,[w,h]=atlasSize[m.source];
   let i=0;
   for(const p of [a,b,c,d]){
    g.p.push(X+p[0],Y+p[1],p[2]-S);
    const u=uv?uv[i*2]:+(i===1||i===2),v=uv?uv[i*2+1]:+(i<2);
    g.uv.push((m.l+.5+u*(m.r-m.l))/w,(m.t+.5+v*(m.b-m.t))/h);
    g.ao.push(typeof ao==='number'?ao:ao[i]);i++
   }
   g.idx.push(n,n+1,n+2,n,n+2,n+3)
  }
  function rect(u,v,w,h){return [u,v+h,u+w,v+h,u+w,v,u,v]}
  function box(m,x,y,z,w,h,d,ao=0,angle=0){
   const c=cos(angle),t=sin(angle);
   const corners=[[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]];
   const points=height=>corners.map(([a,b])=>[x+c*a-t*b,height,z+t*a+c*b]);
   const p=points(y),q=points(y+h);
   for(let i=0;i<4;i++){
    const j=(i+1)%4;
    quad(m,p[i],p[j],q[j],q[i],ao,m===stone?rect(0,0,(i%2?d:w)/4,h/3.4):null)
   }
   quad(m,...q,0,m===stone?rect(0,0,w/4,d/4):null);
   if(y>1.2&&!far)quad(m,...p.reverse(),.43)
  }
  // Timber axes use pole length as U, so grain follows diagonal braces as well.
  function beam(m,a,b,r,r2=r,n=far?4:6){
   const v=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
   const u=new T.Vector3(0,abs(v.y)<.95?1:0,abs(v.y)<.95?0:1).cross(v).normalize();
   const w=new T.Vector3().crossVectors(v,u);
   function section(p,R,i){
    const t=TAU*i/n,du=R*cos(t),dw=R*sin(t);
    return [p[0]+u.x*du+w.x*dw,p[1]+u.y*du+w.y*dw,p[2]+u.z*du+w.z*dw]
   }
   for(let i=0;i<n;i++){
    const pa=section(a,r,i),pb=section(b,r2,i),pc=section(b,r2,i+1),pd=section(a,r,i+1);
    quad(m,pd,pc,pb,pa,.04);
    if(!far&&r2>.08)quad(m,pb,pc,b,b,.1)
   }
  }
  function drum(m,x,z,y0,y1,r0,r1,n,ao=0,repeats=1,v=1,phase=0){
   const p=(i,y,r)=>[x+r*sin(i*TAU/n),y,z+r*cos(i*TAU/n)];
   for(let i=0;i<n;i++){
    const a=p(i,y0,r0),b=p(i+1,y0,r0),c=p(i+1,y1,r1),d=p(i,y1,r1);
    quad(m,a,b,c,d,ao,m===stone||m===straw?rect(i*repeats/n,phase,repeats/n,v):null)
   }
  }
  function roof(x,z,y,r,h,n,lip=.29){
   drum(straw,x,z,y-lip,y,r-.08,r,n,.24,round(r*1.7),.24);
   drum(straw,x,z,y,y+h,r,.22,n,[.13,.13,0,0],round(r*1.7),max(1,h*.61));
   drum(dark,x,z,y-lip,y-lip-.07,r-.08,.01,n,.5);
   beam(wood,[x,y+h-.25,z],[x,y+h+.45,z],.25,.17);
   if(!far){
    for(let i=0;i<n;i++){
     const a=TAU*i/n,j=.12+.11*cos(17*i);
     beam(wood,[x+(r-.82)*sin(a),y-lip-.11,z+(r-.82)*cos(a)],
      [x+(r-.07)*sin(a),y-lip-.13,z+(r-.07)*cos(a)],.08,.066,4);
     const pt=(a,l)=>[x+(r+.01)*sin(a),y-lip+l,z+(r+.01)*cos(a)];
     quad(straw,pt(a,-j),pt(a+TAU/n,-j*.34),pt(a+TAU/n,lip),pt(a,lip),.15,rect(i*.67,.72,.67,.27))
    }
   }
  }
  function panel(m,x,y,z,w,h,angle=0,ao=0){
   const a=cos(angle)*w/2,b=sin(angle)*w/2;
   quad(m,[x-a,y,z-b],[x+a,y,z+b],[x+a,y+h,z+b],[x-a,y+h,z-b],ao)
  }
  make({far,quad,box,beam,drum,roof,panel,rect});
  for(const [m,g] of groups){
   const geo=new T.BufferGeometry();
   for(const [key,arr,size] of [['position',g.p,3],['uv',g.uv,2],['occlusion',g.ao,1]])
    geo.setAttribute(key,new T.Float32BufferAttribute(arr,size));
   geo.setIndex(g.idx);geo.computeVertexNormals();
   const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:m.tint,side:T.DoubleSide}));
   mesh.name=name;mesh.userData={ink:m,staticArchitecture:true,cullRigid:true};root.add(mesh)
  }
  root.updateMatrixWorld();return root
 }
 function part(name,x,z,r,make,lod=[28,83]){
  structures.push({...at(x,z),r,citadel:true,tsikhisdziri:true,lod,
   g:model(name,false,make),far:model(name,true,make)})
 }
 function curtain(a,b,x,z){
  const d=hypot(x-a,z-b),c=(x-a)/d,t=(z-b)/d;
  const p=(u,y,w=0)=>[a+u*c-w*t,y,b+u*t+w*c];
  barrier((a+x)/2,(b+z)/2,d+.21,.74,3.5,c,t);
  part('Oak stockade',(a+x)/2,(b+z)/2,d*.6+6,({far,quad,beam,rect})=>{
   // Two battered faces with a grassy step between them. Foundations extend
   // down into the sloping coast, never below the waterline.
   for(const [lo,hi,r,R] of [[-13,-3.05,3.4,2.2],[-3.05,-2.78,2.2,1.35],[-2.78,.48,1.35,.43],[.48,.56,.43,-.41],[.56,-1,-.41,-.46]]){
    const m=hi===-2.78?grass:stone;
    quad(m,p(-.28,lo,r),p(d+.28,lo,r),p(d+.28,hi,R),p(-.28,hi,R),
      [.29,.29,.04,.04],rect(0,0,d/4.3,max(.16,abs(hi-lo)/3.6)));
    for(const u of [0,d])quad(m,p(u,lo,r),p(u,hi,R),p(u,hi,0),p(u,lo,0),.14)
   }
   const n=ceil(d/.39);
   if(far){
    for(let j=0;j<ceil(d/3);j++){
     let i=j*d/ceil(d/3),k=(j+1)*d/ceil(d/3);
     quad(wood,p(i,.4),p(k,.4),p(k,2.74),p(i,2.74),.12,[0,0,0,1,1,1,1,0])
    }
   }
   for(let j=0;j<n;j++){
    const v=(j+.5)*d/n,high=j%5===0;
    if(far&&!high)continue;
    const h=2.59+.23*sin(17*v+a)+.35*high,r=high?.252:.21;
    beam(wood,p(v,.25),p(v,h),r,r*.96,5);
    beam(trim,p(v,h-.05),p(v+.04,h+.52),r,.014,5);
    if(!far&&high)for(const y of [1,2.19])beam(rope,p(v,y),p(v,y+.12),r+.03,r+.03)
   }
   for(const side of [-.21,.21])for(const y of [1,2.19])
    beam(wood,p(-.18,y,side),p(d+.18,y+.07,side),.116,.119,5)
  },[20,58])
 }
 function bridge(){
  const height=z=>bridgeY(z)-Y;
  for(const s of [-1,1])barrier(lane+3.1*s,32.5,.28,14.6,1.05);
  part('Bridge of the Ram',lane,32.5,10,({far,beam,box,quad,rect})=>{
   const p=(u,z,offset=0)=>[lane+u,height(z)+offset,z];
   for(const i of [-1,1]){
    const x=3.08*i;
    beam(wood,p(x,25,-.32),p(x,40,-.32),.29);
    for(const y of [.55,1.13])beam(wood,p(x,25,y),p(x,40,y),.113);
    for(let j=0;j<=6;j++){
     const z=25+2.5*j;
     beam(wood,p(x,z,-.64),p(x,z,1.39),.164,.148);
     if(!far)for(const y of [.47,1.04,1.15])beam(rope,p(x,z,y),p(x,z,y+.078),.184);
     if(j%2===1){
      beam(wood,p(x,z,-6.8),p(x,z,-.32),.28);
      for(const dir of [-1,1])beam(wood,p(x,z,-2.64),p(x,z+2.5*dir,-.38),.17)
     }
    }
    if(!far)for(let j=0;j<6;j++)
     beam(wood,p(x,25+2.5*j,.22),p(x,27.5+2.5*j,1.06),.065)
   }
   const n=far?5:39;
   for(let j=0;j<n;j++){
    const z=25+15*j/n,k=25+15*(j+1)/n;
    quad(wood,p(-3.21,k),p(3.21,k),p(3.21,z),p(-3.21,z),.08);
    quad(dark,p(-3.21,k,-.18),p(3.21,k,-.18),p(3.21,k),p(-3.21,k),.2);
    quad(wood,p(-3.19,z,-.18),p(3.19,z,-.18),p(3.19,k,-.18),p(-3.19,k,-.18),.22)
   }
   if(!far)for(let j=0;j<24;j++){
    const z=25+15*j/24,k=z+.617;
    for(let i=-2;i<=2;i++){
     const a=i*.91-.45,b=a+.90;
     quad(stone,p(a,k,.024),p(b,k,.024),p(b,z,.024),p(a,z,.024),.09,rect(j*.3,i*.18,.27,.18))
    }
   }
  })
 }
 function gate(sign){
  const z=25*sign,front=sign>0;
  for(const i of [-1,1]){
   barrier(lane+4.82*i,z,3.55,4.1,7);
   if(front)barrier(lane+2.99*i,z-1.54,.2,3.13,4)
  }
  part(front?'Carved south gate':'Mosini gate',lane,z,10,({far,beam,box,roof,panel,quad})=>{
   const h=front?5.45:5.05;
   for(const i of [-1,1]){
    const x=lane+4.82*i;
    box(stone,x,-2.8,z,3.54,h+2.8,4.08,[.34,.34,.09,.09]);
    box(trim,x,h-.26,z,3.84,.25,4.35);
    panel(relief,x,.55,z+sign*2.055,3.08,h-.98,sign<0?PI:0);
    if(front){
     box(wood,x,h,z,3.75,.28,4.29);
     box(reed,x,h+.27,z,3.58,1.12,3.72);
     for(const k of [-1,1])for(const l of [-1,1]){
      const a=x+k*1.62,b=z+l*1.75;
      beam(wood,[a,h-.26,b],[a,h+2.68,b],.177);
      if(!far)beam(wood,[a,h+.15,b],[x+k*.28,h-1.03,b],.127)
     }
     roof(x,z,h+2.84,3.02,1.8,far?8:16);
     box(wood,lane+2.99*i,.05,z-1.54,.19,4.93,3.13);
     panel(door,lane+2.88*i,.08,z-1.54,3.1,4.83,i*PI/2);
     for(const k of [-1,1])beam(wood,[x+k*1.67,-.33,z+2.12],[x+k*1.67,h+.28,z+2.12],.163)
    }
   }
   box(wood,lane,h-.34,z,7.2,.61,4.48,.12);
   box(reed,lane,h+.27,z,7,1.15,3.45);
   for(const side of [-1,1]){
    for(const y of [h+.32,h+1.48])beam(wood,[lane-3.66,y,z+1.91*side],[lane+3.66,y,z+1.91*side],.17);
    for(let i=-3;i<=3;i++)beam(wood,[lane+i,h-.13,z+1.93*side],[lane+i,h+1.78,z+1.93*side],.113);
    for(const i of [-1,1])beam(wood,[lane+i*3.05,h-1.39,z+1.78*side],[lane+i*1.62,h-.24,z+1.78*side],.2);
    // Bronze sun wheels with raised spiral wire on the gallery.
    for(const i of [-1,0,1]){
     const x=lane+i*2.26,b=z+side*2.12,y=h+.9;
     beam(iron,[x,y,b],[x,y,b+.13*side],.65,.65,far?8:16);
     if(!far&&side===sign){
      const pt=t=>[x+(.06+.47*t)*cos(t*14),y+(.06+.47*t)*sin(t*14),b+.15*side];
      for(let j=0;j<28;j++)beam(gilt,pt(j/28),pt((j+1)/28),.047,.047,4)
     }
    }
   }
   if(front)for(const i of [-1,1]){
    const a=z+i*2.52;
    quad(straw,[lane-3.8,h+3.04,a],[lane+3.8,h+3.04,a],[lane+3.8,h+4.06,z],[lane-3.8,h+4.06,z],.07,[0,1,3,1,3,0,0,0]);
    beam(wood,[lane-3.8,h+2.9,a],[lane+3.8,h+2.9,a],.175);
    for(let j=-3;j<=3;j++)beam(wood,[lane+j,h+1.31,z+1.95*i],[lane+j,h+2.95,z+1.95*i],.094)
   }
  },[32,86])
 }
 function tower(){
  const x=-11,z=-3,r=7.65;
  circle(x,z,r);
  part('Ram watchtower',x,z,17,({far,drum,beam,roof,panel,quad})=>{
   const n=far?20:40;
   drum(stone,x,z,-.5,1.32,r+.28,r,n,[.4,.4,.08,.08],11,.53);
   drum(stone,x,z,1.32,13.86,r,6.14,n,[.09,.09,.26,.26],11,4.31);
   drum(stone,x,z,13.86,14.52,6.14,6.55,n,.26,11,.2);
   drum(wood,x,z,14.52,14.91,6.73,6.73,n,.18);
   drum(dark,x,z,14.86,17.7,4.54,4.54,n,.35);
   const p=(a,y,d)=>[x+d*sin(a),y,z+d*cos(a)];
   for(let j=0;j<18;j++){
    const a=TAU*j/18,b=TAU*(j+1)/18;
    beam(wood,p(a,14.6,6.3),p(a,17.99,6.3),.185);
    beam(wood,p(a,16.02,6.3),p(b,16.02,6.3),.109);
    quad(reed,p(a,14.85,6.3),p(b,14.85,6.3),p(b,15.95,6.3),p(a,15.95,6.3),.21);
    if(!far){
     beam(wood,p(a,13.14,6.13),p(a,14.62,6.79),.148);
     beam(wood,p(a,16.47,6.3),p(b,17.92,6.3),.12);
     beam(wood,p(a,14.85,6.3),p(b,15.97,6.3),.073);
     beam(wood,p(a,16,6.3),p(b,14.89,6.3),.073)
    }
   }
   for(let j=0;j<12;j++)for(const y of [4.42,9.32]){
    const a=TAU*j/12+(y<5?0:PI/12),R=r-.12*(y-1.32)+.035;
    const corners=(w,lo,hi,offset)=>[p(a-w,y+lo,R+offset-.12*lo),p(a+w,y+lo,R+offset-.12*lo),
      p(a+w,y+hi,R+offset-.12*hi),p(a-w,y+hi,R+offset-.12*hi)];
    if(!far)quad(trim,...corners(.077,-.14,1.93,0),.19);
    quad(dark,...corners(.048,0,1.73,.025));
    if(!far)quad(light,...corners(.012,.08,1.59,.04),.41)
   }
   const arch=1.09;
   panel(door,x+6.97,.04,z+3.61,2.4,3.22,-arch);
   for(const i of [-1,1])beam(wood,p(arch+i*.17,0,7.9),p(arch+i*.17,3.45,7.9),.21);
   beam(wood,p(arch-.22,3.38,7.99),p(arch+.22,3.38,7.99),.24);
   roof(x,z,18.19,7.38,4.14,n,.5);
   // Curved, pleated cloth follows the batter of the stone drum.
   const cloth=(u,v)=>{
    const a=.44+(u-.5)*.82;
    return p(a,15.89-8.75*v-.3*sin(u*PI)*v,6.79+.69*v+.1*sin(u*29+v*2)+.13*v*sin(u*11-v*4))
   };
   const count=far?6:24;
   for(let i=0;i<count;i++)for(let j=0;j<5;j++){
    const l=i/count,h=(i+1)/count,t=j/5,b=(j+1)/5;
    quad(banner,cloth(l,b),cloth(h,b),cloth(h,t),cloth(l,t),0,[l,b,h,b,h,t,l,t])
   }
  },[45,109])
 }
 function hall(){
  barrier(-10,12,11.8,6.9,6);
  circle(-15.86,12,3.44);
  part('Vine hall',-11,12,11,({box,beam,drum,quad,panel,far})=>{
   box(stone,-10,-.32,12,11.8,5,6.9,[.32,.32,.04,.04]);
   drum(stone,-15.86,12,-.3,4.68,3.45,3.45,far?12:24,[.21,.21,.13,.13],5,1.55);
   const apex=[-15.86,6.9,12];
   for(const i of [-1,1]){
    const z=12+i*3.96;
    for(let j=0;j<(far?1:16);j++){
     const l=-15.86+j*(far?12.26:.76625),h=l+(far?12.26:.76625);
     quad(tile,[l,4.66,z],[h,4.66,z],[h,6.9,12],[l,6.9,12]);
     if(!far)beam(tile,[l,4.72,z],[l,6.94,12],.092,.076,6)
    }
    beam(wood,[-16,4.52,z],[-3.48,4.52,z],.157)
   }
   for(let j=0;j<16;j++){
    const pt=k=>[-15.86-3.95*sin(k*PI/16),4.65,12+3.95*cos(k*PI/16)];
    quad(tile,pt(j),pt(j+1),apex,apex);
    if(!far)beam(tile,pt(j),apex,.087,.045,5)
   }
   quad(stone,[-4.1,4.64,8.55],[-4.1,4.64,15.45],[-4.1,6.83,12],[-4.1,6.83,12]);
   panel(door,-4.08,.03,12,2.07,3.25,-PI/2);
   for(const i of [-1,1]){
    const z=12+2.35*i;
    beam(wood,[-1.51,0,z],[-1.51,3.56,z],.169);
    beam(wood,[-4.15,4.29,z],[-1.04,3.53,z],.143)
   }
   for(let j=0;j<8;j++){
    let a=9.22+j*.695;
    quad(tile,[-1,3.61,a],[-1,3.61,a+.695],[-4.18,4.34,a+.695],[-4.18,4.34,a])
   }
   // Recessed arched windows, stone voussoirs and projecting sills.
   function window(x,z,angle){
    const pt=(u,y,d)=>[x+u*cos(angle)-d*sin(angle),y,z+u*sin(angle)+d*cos(angle)];
    panel(dark,x,1.28,z,.92,1.74,angle);
    for(const i of [-1,1]){
     const [a,,b]=pt(.555*i,0,.06);
     box(trim,a,1.1,b,.19,1.92,.24,.03,angle)
    }
    box(trim,x,1.12,z,1.55,.17,.39,0,angle);
    for(let j=0;j<8;j++){
     const top=(k,r)=>pt(r*cos(k*PI/8),3.01+r*sin(k*PI/8),.154);
     quad(trim,top(j,.45),top(j,.69),top(j+1,.69),top(j+1,.45),.07);
     quad(dark,top(j,.46),top(j+1,.46),pt(0,3,.01),pt(0,3,.01))
    }
    if(!far){
     const [a,,b]=pt(0,0,.039);
     panel(light,a,1.32,b,.175,1.54,angle,.17)
    }
   }
   for(const x of [-14,-10.5,-7]){window(x,15.47,0);window(x,8.53,PI)}
   for(const a of [.71,PI/2,PI-.71])window(-15.86-3.48*sin(a),12+3.48*cos(a),a)
  })
 }
 function house(x,z,r){
  circle(x,z,r);
  part('Reed roundhouse',x,z,r+2,({drum,roof,beam,panel,far})=>{
   const n=far?12:24,a=Math.atan2(4-x,3-z);
   const pt=(u,h,w)=>[x+cos(a)*u+w*sin(a),h,z-sin(a)*u+w*cos(a)];
   drum(stone,x,z,-.42,.74,r+.15,r,n,[.38,.38,.16,.16],6,.38);
   drum(lime,x,z,.74,3.12,r,r*.965,n,[.12,.12,.32,.32]);
   roof(x,z,3.32,r+.79,2.77+r*.22,n,.39);
   const [u,,v]=pt(0,0,r+.045);
   panel(door,u,.04,v,1.58,2.27,-a);
   for(const i of [-1,1]){
    beam(wood,pt(.85*i,0,r+.06),pt(.85*i,2.4,r+.06),.13);
    if(!far){
     const t=a+i*.65,a1=x+r*sin(t),a2=z+r*cos(t);
     panel(dark,a1,1.37,a2,.75,.94,-t);
     panel(light,a1+.02*sin(t),1.4,a2+.02*cos(t),.52,.78,-t)
    }
   }
   beam(wood,pt(-1,2.39,r+.07),pt(1,2.39,r+.07),.175);
   for(let i=0;i<10;i++){
    const t=a+TAU*(i+.5)/10;
    const p=h=>[x+(r-.024*h)*sin(t),h,z+(r-.024*h)*cos(t)];
    beam(wood,p(.24),p(3.13),.112)
   }
  },[23,66])
 }
 function yard(){
  part('Courtyard',0,0,31,({far,beam,drum,box,quad})=>{
   for(const [x,z] of [[4.27,27.62],[13.73,27.62],[2.2,-2.6]]){
    const fire=z<0,h=fire?.1:.96,r=fire?.86:.51;
    drum(stone,x,z,-.6,h,r*.89,r*.61,9,.14,1,.4);
    drum(iron,x,z,h,h+.31,r*.61,r,10);
    drum(light,x,z,h+.31,h+.33,r,.03,10);
    for(let j=-2;j<=2;j++)beam(j%2?light:gilt,[x+j*.125,h+.3,z],[x+j*.14+.09,h+1-.083*abs(j),z+.04],.134,.008,5)
   }
   if(far)return;
   for(const [x,z] of [[-2.6,14.94],[-3.43,15.47],[-1.94,15.55],[12.9,-10],[12.9,-11],[-3.53,-5]]){
    drum(wood,x,z,0,.61,.37,.47,10);
    drum(wood,x,z,.61,1.18,.47,.37,10);
    drum(wood,x,z,1.18,1.19,.37,.01,10);
    for(const h of [.2,.91])drum(iron,x,z,h,h+.1,.429,.429,10)
   }
   for(const [x,z] of [[-15,-11],[13,16],[1,-9]]){
    for(let i=0;i<=5;i++)beam(wood,[x+i,0,z],[x+i,1+.21*sin(i),z],.082);
    for(let i=0;i<5;i++)for(let j=0;j<6;j++){
     const d=.071*cos(PI*(j+i));
     beam(reed,[x+i,.13+j*.13,z+d],[x+i+1,.13+j*.13,z-d],.049,.058,4)
    }
   }
   // Deterministic tussocks in the pockets beyond the two paths.
   for(let i=0;i<690;i++){
    const x=25*sin(49.63*i),z=24*cos(i*51.73);
    if(edge(x,z)>-.44||abs(x-lane)<3.5||abs(z-4)<2.46||abs(x+z*.4)<1.93||
       x<0&&abs(z-12)<4.28||hypot(x+11,z+3)<7.7||huts.some(([u,v,r])=>hypot(x-u,z-v)<r))continue;
    for(let j=0;j<6;j++){
     const u=x+.17*cos(i+j),v=z+.19*sin(i-j),h=.21+.17*sin(4*i+j);
     const tip=[u+.18*sin(j),h,v+.13*cos(j)];
     quad(grass,[u-.055,0,v],[u+.055,0,v+.079],tip,tip,[.34,.34,.03,.03])
    }
   }
  },[26,63]);
  for(const [x,z] of [[4.27,27.62],[13.73,27.62],[2.2,-2.6]]){
   lamps.push({...at(x,z),bowl:true,hearth:z<0});barrier(x,z,1.05,1.05,1)
  }
 }
 function build(){
  if(structures.some(o=>o.tsikhisdziri))return;
  materials();
  for(const {a,b,x,z} of bounds){
   if(b===z&&abs(z)===25){
    curtain(min(a,x),z,2.55,z);
    if(max(a,x)>15.4)curtain(15.4,z,max(a,x),z)
   }else curtain(a,b,x,z)
  }
  bridge();gate(1);gate(-1);tower();hall();
  for(const h of huts)house(...h);
  yard()
 }
 function residents(){
  if(folk.some(a=>a.tsikhisdziri))return;
  const people=[
   [3,6.61,26.63,'Gate guard','კარიბჭის მცველი','The golden ram marks Tsikhisdziri. Follow the road through the yard to Mosini.','ოქროს ვერძი ციხისძირის ნიშანია. ეზოს გზას გაჰყევი და მოსინებთან მიხვალ.'],
   [5,11.39,26.63,'Gate guard','კარიბჭის მცველი','South across this bridge lies Gonio. Watch the tide on the way back.','ხიდის გადაღმა, სამხრეთით, გონიოა. უკან რომ დაბრუნდები, ზღვის მოქცევას გაუფრთხილდი.'],
   [10,1,7,'Net maker','მებადე','We mend the nets here when the surf is too high.','როცა ზღვა ღელავს, ბადეებს აქ ვკერავთ.',[[0,0],[2,-3],[3,-7],[-1,-6]]],
   [8,5,-7,'Watchman','გუშაგი','From the tower we can see the sails long before we hear the oars.','კოშკიდან იალქნებს ბევრად ადრე ვხედავთ, ვიდრე ნიჩბების ხმას გავიგონებთ.',[[0,0],[1,-9],[-4,-4],[-6,3]]]
  ];
  for(const [portrait,x,z,role,roleKa,en,lineKa,tour] of people){
   const p=at(x,z),a=castCitizen(actor('Guard'),portrait);
   folk.push(Object.assign(a,p,{tsikhisdziri:true,civilian:true,placed:true,homeX:p.x,homeS:p.s,
    angle:PI,variant:tour?portrait===8?3:4:3,role,roleKa,en,lineKa,tour,index:0,pause:2,speech:null}))
  }
 }
 function chart(c,zoom,mini=false){
  c.save();c.translate(X,S);c.scale(1,-1);c.lineJoin='round';
  c.beginPath();for(const [x,z] of ring)c.lineTo(x,z);c.closePath();
  c.fillStyle='#83834a';c.fill();c.lineWidth=3;c.strokeStyle='#473522';c.stroke();
  c.strokeStyle='#e3bf84';c.lineWidth=1.1;c.stroke();
  c.fillStyle='#dbb069';c.fillRect(6,-27,6,67);
  c.fillStyle='#893f2c';c.fillRect(-17,8.5,13,7);
  for(const [x,z,r] of [[-11,-3,7.6],...huts]){
   c.fillStyle=r>6?'#923f2c':'#d19953';
   c.strokeStyle='#432d1e';c.beginPath();c.arc(x,z,r,0,TAU);c.fill();c.stroke()
  }
  if(!mini){
   c.translate(lane,4);c.scale(1/zoom,1/zoom);
   c.fillStyle='#f7cd79';c.lineWidth=3;c.beginPath();c.arc(0,0,7,0,TAU);c.fill();c.stroke();
   c.font='bold 29px Kartuli, Georgia, serif';c.textAlign='left';
   c.lineWidth=6;c.strokeStyle='#241910';c.fillStyle='#ffe5ac';
   const title=opts.ka?pin.ka:pin.en;
   c.strokeText(title,23,8);c.fillText(title,23,8)
  }
  c.restore()
 }
 return {pin,at,inside,road,path,grade,surface,reserve,deck,route,build,residents,chart}
})();
