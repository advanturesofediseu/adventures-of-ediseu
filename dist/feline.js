// One skinned mesh per cat. Shared rest data for each breed/detail level.
// Each visible cat gets its own palette, including when two siblings meet.
const felineRig=(()=>{
 const assets=[],cache=[];
 const tau=2*Math.PI;
 const face=[0,0,384,332],flank=[384,0,384,332],tailTex=[0,332,400,96],
  legTex=[400,332,176,262],ruff=[576,332,192,262],earTex=[0,428,136,166],
  iris=[136,428,168,166],whiskerPad=[304,428,96,166];
 const swatches=Array.from({length:32},(_,i)=>[i%12*64,594+Math.floor(i/12)*58,64,58]);
 const BACK=0,HIP=1,SPINE=2,CHEST=3,HEAD=4,EYES=5,LEG=8,TAIL=20;
 const bound=t=>Math.max(0,Math.min(1,t));
 function meshData(id,far){
  const coon=id===3,silk=id===5,plush=id===2||coon||silk,grey=id===4,
   rex=id===6,bare=id===7,gear=id<2||coon||rex||bare;
  const size=plush?1.14:grey?1.19:bare?.83:rex?.88:1;
  const P=[],UV=[],index=[],joints=[],weights=[];
  const sides=far?9:24;
  // UV islands have inset margins, including space for the mip filter.
  function patch(nx,ny,atlas,bone,point,reverse=false){
   const [l,t,w,h]=typeof atlas==='number'?swatches[atlas]:atlas;
   for(let v=0;v<=ny;v++)for(let u=0;u<=nx;u++){
    const [x,y,z,s=u/nx,r=v/ny,b2=bone,f=0]=point(u/nx,v/ny,u,v);
    P.push(x,y,z);UV.push((l+4+(w-8)*bound(s))/768,(t+4+(h-8)*bound(r))/768);
    joints.push(bone,b2,0,0);weights.push(1-f,f,0,0);
    if(u&&v){
     const d=P.length/3-1,c=d-1,b=d-nx-1,a=b-1;
     if(reverse)index.push(a,b,c,c,b,d);else index.push(a,c,b,b,c,d)
    }
   }
  }
  // Profiles are [y, horizontal radius, depth radius, z, x]. Catmull-Rom
  // interpolation keeps the cheek, hock and neck silhouettes continuous.
  function sample(rows,t){
   const p=t*(rows.length-1),k=Math.min(rows.length-2,Math.floor(p)),f=p-k;
   const a=rows[Math.max(0,k-1)],b=rows[k],c=rows[k+1],d=rows[Math.min(rows.length-1,k+2)];
   return b.map((q,i)=>q+.5*f*(c[i]-a[i]+f*(2*a[i]-5*q+4*c[i]-d[i]+f*(3*(q-c[i])+d[i]-a[i]))))
  }
  function loft(rows,mat,bone,edit,ns=sides,n=rows.length-1){
   patch(ns,n,mat,bone,(u,v)=>{
    const [y,w,d,z=0,x=0]=sample(rows,v),a=tau*(u-.5);
    const p=[x+Math.max(.01,w)*sin(a),y,z+Math.max(.01,d)*cos(a),u,v];
    if(edit)edit(p,a,u,v);
    return p
   })
  }
  function oval(mat,bone,x,y,z,w,h,d,n=far?7:14,m=far?4:8){
   patch(n,m,mat,bone,(u,v)=>{
    const a=tau*(u-.5),r=Math.max(.001,sin(v*pi));
    return [x+w*r*sin(a),y+h*cos(pi*v),z+d*r*cos(a)]
   })
  }
  function cord(mat,bone,a,b,r,R=r,n=far?4:7){
   const t=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
   const x=new T.Vector3().crossVectors(t,Math.abs(t.y)<.94?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize();
   const y=new T.Vector3().crossVectors(t,x);
   patch(n,1,mat,bone,(u,v)=>{
    const k=r+(R-r)*v,c=cos(u*tau)*k,s=sin(u*tau)*k;
    return [a[0]+(b[0]-a[0])*v+c*x.x+s*y.x,a[1]+(b[1]-a[1])*v+c*x.y+s*y.y,a[2]+(b[2]-a[2])*v+c*x.z+s*y.z]
   },true)
  }
  // A single trunk from the rounded hindquarters to the sternum, with a
  // soft waist, distinct shoulder blades and a tapered abdominal line.
  const body=[[-23,.05,.1,24],[-21,5.1,6.2,24],[-17,7.7,9.5,24.9],[-12,8.2,9.7,25.5],
   [-5,7.5,8.55,26.3],[3,8.4,9.85,25.9],[11,8.23,10.5,25.6],[16,7.65,10.6,25.8],[20,6,8.45,26.5],[23,.1,.14,27]];
  patch(sides,far?9:29,flank,SPINE,(u,v)=>{
   const [z,w,h,y]=sample(body,v),a=u*tau;
   const wt=seaSmooth((Math.abs(z)-3)/14);
   return [Math.max(.1,w)*size*sin(a),y+Math.max(.1,h)*cos(a),z,v,Math.acos(cos(a))/pi,z<0?HIP:CHEST,wt]
  });
  const collar=plush?1.23:grey?1.1:bare?.81:.95;
  loft([[41,3,4,20],[38,5.55,5.9,20],[35,6.45,6.7,18],[31,7.3,7.74,16.5],[27,7.2,7.3,16],[20,5,4,14]],ruff,CHEST,
   p=>{p[0]*=collar;p[5]=HEAD;p[6]=.85*seaSmooth((p[1]-29)/11)},sides,far?5:15);
  const hw=grey?10.1:plush?9.67:bare||rex?8.33:8.66;
  const skull=[[48.4,.1,.1,19.2],[47.7,.45,4.1,19.3],[45.8,.765,6.65,19.5],[43.1,.91,7.49,19.7],
   [40.3,.945,7.5,19.78],[38.15,1,7.71,20],[36.3,.89,7.36,20.5],[34.8,.65,6.26,21.1],[33.1,.33,4.06,22.5],[32.8,.04,.5,23]];
  loft(skull,face,HEAD,(p,a)=>{
   p[0]*=hw;
   const x=Math.abs(p[0]),y=p[1]-40;
   // Brow ridge, eye socket and the bridge of the nose.
   if(cos(a)>0){
    p[2]+=1.2*Math.exp(-x*x*.28-(y+1)**2/9)-.85*Math.exp(-((x-4)**2+y*y)*.27)+
     .66*Math.exp(-((x-4)**2+(y-2.4)**2)*.22);
    if(grey)p[2]+=.27
   }
   p[4]=(48.4-p[1])/15.6
  },far?12:36,far?9:28);
  const ex=hw*.432,ez=grey?26.7:26.39,eye=grey||rex?1.95:bare?1.8:1.62;
  for(const side of [-1,1]){
   const bone=side<0?6:7,h=bare?11:rex?10:coon?9.7:grey?6.25:8.2;
   // Concave ear cup, rolled edge and fur on the back.
   function cup(u,v,inside){
    const f=.012+Math.pow(1-v,.61),w=(bare||rex?4.28:3.4)*f;
    const x=side*(5.64+v*(bare?4.76:rex?4.33:2.73)+u*w);
    return [x,43+h*v+1.15*(1-u*u)*(1-v),20.4-1.56*v-1.69*u*f+
     (inside?1.08+1.18*u*u:-1.69*(1-u*u))*f]
   }
   for(let inner=0;inner<2;inner++)patch(far?4:12,far?4:11,inner?earTex:silk?1:0,bone,(u,v)=>cup(2*u-1,1-v,inner),side*(inner?1:-1)<0);
   if(!far)for(const edge of [-1,1]){
    let prev=cup(edge,0,1);
    for(let i=1;i<=6;i++){
     const q=cup(edge,i/6,1);
     cord(silk?1:bare?4:0,bone,prev,q,.47-.05*i,.4-.05*i);prev=q
    }
   }
   if(coon&&!far)for(let i=0;i<5;i++){
    const q=cup(0,.98,1);cord(1,bone,q,[q[0]+side*(i*.26+.4),q[1]+1.4+i*.39,q[2]-.5],.22,.015,4)
   }
   if(bare&&!far)oval(8,bone,side*11.2,50.55,19,.4,.71,.53);
   // Curved, outlined eyes with separate eyelid motion. Inner corners
   // sit slightly lower than the outer corners.
   for(let k=0;k<2;k++){
    const radius=eye+(k?0:.24);
    patch(far?9:26,far?3:8,k?iris:16,EYES,(u,v)=>{
     const a=(2*u-1)*pi,b=v*1.52,q=sin(b);
     const dx=q*sin(a),dy=q*cos(a),z=cos(b);
     return [side*(ex+dx*radius),40.15+dy*radius*(grey||rex?.88:.77)+dx*.274,ez-.86*dx+.83*z+(k?.18:0),
      .5+side*.5*dx,.5-.5*dy]
    },side===1)
   }
   // Whisker pads blend toward the chin and narrow nose.
   oval(whiskerPad,HEAD,side*1.69,36.98,27.1,2.39,1.91,2.5,far?8:19,far?5:11);
   if(!far){
    for(let i=0;i<4;i++){
     const from=[side*(2.1+.28*i),37.53-.43*i,29.24-.19*i],to=[side*(11.7+.93*i),39.28-1.41*i,30-i*1.05];
     const mid=[side*7.6,38.99-.91*i,30.2-i*.77];
     cord(17,HEAD,from,mid,.069,.047,4);cord(17,HEAD,mid,to,.047,.003,4)
    }
    cord(3,HEAD,[0,36.02,29.42],[side*1.6,35.68,28.81],.085,.033);
    cord(3,HEAD,[side*1.6,35.68,28.81],[side*2.5,36.1,28.4],.05,.02)
   }
  }
  oval(bare?25:2,HEAD,0,35.06,26.17,2.89,1.65,2.35);
  loft([[40.9,.53,.5,27.07],[39.3,1.1,1.15,27.53],[38.31,1.44,1.23,28.16],[37.9,.85,1,28.22]],bare?24:0,HEAD,null,far?7:16,6);
  loft([[38.7,.15,.2,29.19],[38.47,1.34,.6,29.26],[38.06,1.15,.72,29.23],[37.32,.25,.42,29.42]],bare||grey?28:4,HEAD,null,far?7:16,7);
  if(!far){
   cord(3,HEAD,[0,37.46,29.62],[0,35.98,29.44],.077);
   for(const k of [-1,1])oval(3,HEAD,.82*k,38.12,29.75,.36,.15,.2)
  }
  // Feather the mane and cheeks of long-haired breeds in overlapping locks.
  if(plush){
   loft([[37,5.1,4.4,19],[34,8.35,7.8,18],[30,9.64,8.66,17],[25,8.73,8.4,16],[20,6.42,6.7,15],[17,3.1,4,15]],ruff,CHEST,
    (p,a)=>{p[1]+=1.4*sin(a)**2;p[2]+=cos(15*a)*.28},sides,far?5:14);
  }
  if(plush&&!far)for(const side of [-1,1]){
   for(let i=0;i<20;i++){
    const t=(i%10)/10,u=t*1.68,j=i<10?0:1;
    const x=side*sin(u)*(8.96-j*.43),z=17+cos(u)*(7.9-j*.46);
    const y=30.6+4*j+1.23*sin(i*4.2),h=4.6+4.1*(1-t)-1.65*j+1.46*cos(5*i);
    loft([[y,1.6,1.32,z-.63,x],[y-h*.42,1.62,1.02,z,x*1.04],
      [y-h*.8,.89,.61,z+.13,x*1.13+.29*side],[y-h,.01,.01,z-.42,x*1.2+.7*side]],ruff,CHEST,
      p=>{p[3]=.37+t*.39+.11*p[3];p[4]=.27+.52*(35-p[1])/16},7,5)
   }
   for(let j=0;j<10;j++){
    const x=side*7.3,y=40.6-.52*j,z=21+2.16*cos(j*.87);
    cord(j<3?0:j%3?25:26,HEAD,[x,y,z],[side*(11.47-.32*j+.53*sin(j*4.2)),y-2.22,z-2],1.83,.08,5)
   }
  }

  // Each leg is one continuous weighted contour, from scapula to ankle.
  // The rear profile bulges at the thigh and narrows at the hock.
  for(let i=0;i<4;i++){
   const front=i%2===1,side=i<2?-1:1,b=LEG+i*3,w=front?.94:1;
   const Z=front?14:-14,X=side*5.6*size,knee=front?0:-4;
   const profile=front?[[31,.4,.55,-.6],[28,2.9,4.1,-.4],[23,3.68,4.42,0],[18,3.05,3.36,-.9],[13,2.44,2.75,-.76],
    [10,2.21,2.29,-.28],[6,1.96,2.16,0],[3.23,2.05,2.07,.47],[2,1.16,1.77,1.4]]:
    [[32,.62,1.18,.63],[29,3.3,5.23,.41],[24,4.4,6.17,.34],[19,4.18,5.58,1.19],
     [16,3.54,4.3,.44],[13,2.41,3.36,-2.91],[11.5,2.22,2.37,-4.25],[8,1.82,2.03,-4.08],[4,1.99,2.18,-3.57],[2,1.57,1.74,-3.4]];
   loft(profile,legTex,b,(p,a)=>{
    p[0]=p[0]*w*(plush?1.12:bare?.81:1)+X;p[2]+=Z;
    p[4]=1-p[1]/33;
    if(p[1]>24){p[5]=front?CHEST:HIP;p[6]=seaSmooth((p[1]-24)/8)*.7}
    else{p[5]=b+1;p[6]=seaSmooth((16.5-p[1])/9)}
   },far?7:15,far?9:21);
   const paw=coon||silk?2:bare?25:0,z=Z+knee;
   oval(paw,b+2,X,2.2,z+1.63,2.61,2.19,3.53);
   if(!far)for(let j=-1;j<=1;j++)oval(paw,b+2,X+j*1.45,1.49,z+3.96-.43*j*j,1.12,1.46,1.71,9,5);
   if(!far&&front&&(id===1||rex||bare)){
    loft([[8.25,2.32,2.43,Z,X],[4.12,2.29,2.39,Z+.32,X]],id===1?14:6,b+1,null,12);
    for(const y of [4.62,6.12,7.79])loft([[y+.3,2.42,2.52,Z+.22,X],[y,2.42,2.52,Z+.22,X]],id===1?21:15,b+1,null,12)
   }
  }
  // One tapering skin across the six articulated tail joints.
  patch(far?7:14,far?13:41,tailTex,TAIL,(u,v)=>{
   const a=tau*u,r=(bare?1.34-.68*v:plush?3.61+1.89*sin(pi*v):grey?3.1-.43*v:2.35-.53*v)*
    Math.sqrt(Math.max(.0001,1-bound((v-.917)*12)**2));
   return [r*sin(a),28+r*cos(a),-19-34.55*v,v,u]
  },true);
  const count=far?7:14,n=far?13:41;
  for(let k=0;k<=(n+1)*(count+1)-1;k++){
   const t=Math.min(5,Math.floor(k/(count+1))/n*6),i=Math.floor(t),b=(P.length/3-(n+1)*(count+1)+k)*4;
   joints[b]=TAIL+i;joints[b+1]=TAIL+Math.min(5,i+1);
   weights[b]=1-(t-i);weights[b+1]=t-i
  }
  // Worn leather, soft cloth and accessories from the eight design sheets.
  if(gear||grey){
   if(id===1||bare){
    loft([[37,7,7.3,19],[35,7.6,8.10,18.6],[32,8.24,8.92,17.74],[29.2,8.38,8.56,17.6]],bare?11:10,CHEST,(p,a,u,v)=>{
     p[1]-=5*v*v*Math.max(0,cos(a))**7;p[2]+=.32*sin(14*v)
    },far?9:24,far?4:12);
    cord(bare?11:10,CHEST,[-4,35,13],[-11,37,6],1.93,.04)
   }else{
    loft([[36,7.02*collar,7.18,19],[33.3,7.76*collar,7.92,18]],6,CHEST,null,far?10:26)
   }
   if(gear){
    patch(sides,1,6,SPINE,(u,v)=>[sin(u*tau)*8.82*size,25.89+10.37*cos(u*tau),2+3*v],false);
    for(const side of [-1,1]){
     // Tuck the harness under the neckerchief and follow the back.
     const scarf=id===1||bare;
     if(!scarf)cord(6,CHEST,[side*7.55,34.05,19.79],[side*1.07,25.11,25.38],1.49);
     else cord(6,CHEST,[side*5.75,29.9,21],[side*.76,22.94,23.1],1.2);
     cord(6,SPINE,[side*5.74*size,33.18,16],[side*6.44*size,31.99,-6.3],1.12);
     if(!far&&!scarf){
      oval(8,CHEST,side*4.96,30.82,22.78,1.07,.93,.96);
      oval(6,CHEST,side*4.96,30.82,23.25,.71,.59,.6)
     }
     // Raised rolled edges, rounded gussets and a clasp on each pannier.
     const x=side*(size*7.96+.9);
     loft([[34,1,3,-2.6,x],[33.1,2,5.3,-2.6,x],[25.35,2.2,5.42,-2.6,x],[24.48,1.26,4.2,-2.6,x]],6,SPINE,null,far?7:12,far?3:8);
     if(!far){
      oval(7,SPINE,x+side*1.51,31,-2.62,1.23,2.96,5.25);
      cord(15,SPINE,[x+side*2.91,31.4,-2.62],[x+side*2.53,25.68,-2.62],.83);
      oval(8,SPINE,x+side*3.46,28.22,-2.6,.34,1.02,1.09);
      oval(6,SPINE,x+side*3.67,28.22,-2.6,.33,.72,.73)
     }
    }
    if(coon){
     cord(21,SPINE,[-8.15,38.18,-3],[8.15,38.18,-3],3.35,3.35,14);
     for(const side of [-1,1]){
      cord(6,SPINE,[side*4.19,38.18,-3],[side*5.95,38.18,-3],3.49,3.49,12);
      oval(14,SPINE,side*8.08,38.18,-3,.52,3.34,3.34);
      if(!far)oval(19,SPINE,side*8.47,38.18,-3,.24,1.99,1.99)
     }
    }
    if(id===0)for(const s of [-1,1]){
     oval(6,HEAD,s*3.48,47.7,24.1,3.66,2.76,2.32);
     oval(8,HEAD,s*3.48,47.95,25.23,3.42,2.44,1.93);
     oval(12,HEAD,s*3.48,48.04,25.72,2.96,2.03,1.74);
     if(!far)oval(23,HEAD,s*3.48-.94,48.98,27.06,1.18,.41,.42)
    }
   }
   if(!far){
    const h=grey?30.12:26.16;
    cord(8,CHEST,[0,h+3.8,25.95],[0,h,26.52],.21);
    oval(8,CHEST,0,h,26.69,1.99,2.03,.63);
    oval(bare||rex?13:14,CHEST,0,h,27.14,1.62,1.64,.43);
    if(!rex&&!bare)cord(11,CHEST,[-.63,h-.99,27.58],[.64,h+1.03,27.57],.33,.04);
    if(grey){
     cord(8,CHEST,[-3.1,34,25.12],[-3.85,30.45,25.79],.23);
     oval(8,CHEST,-3.89,30.2,25.79,1.97,1.18,.44);
     cord(8,CHEST,[-5,30,25.76],[-6.52,30,25.68],.13,1.33)
    }
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(P,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(UV,2));geo.setIndex(index);
  geo.computeVertexNormals();
  return {pos:geo.attributes.position.array,nor:geo.attributes.normal.array,uv:geo.attributes.uv,index:geo.index,
   j:new Uint8Array(joints),w:new Float32Array(weights)}
 }
 function make(id,far,design){
  const key=id+(far?8:0),data=assets[key]??=meshData(id,far);
  const root=joint(null,design[0]),back=joint(root,'Shoulders'),rump=joint(root,'Pelvis');
  const spine=joint(back,'Spine',0,25,0),chest=joint(back,'Breast'),head=joint(back,'Head',0,40,20);
  const gaze=joint(head,'Blink',0,.15,0),ears=[joint(head,'Left ear',-6,3,0),joint(head,'Right ear',6,3,0)];
  const legs=[],tail=[],nodes=[back,rump,spine,chest,head,gaze,...ears];
  const width=id===4?1.19:[2,3,5].includes(id)?1.14:id===7?.83:id===6?.88:1;
  for(let i=0;i<4;i++){
   const hip=joint(root,'Hip',(i<2?-5.6:5.6)*width,24,i%2?14:-14);
   const foot=joint(hip,'Hock',0,-12,i%2?0:-4),pad=joint(foot,'Pad',0,-10,0);
   legs.push({hip,foot,pad,x:hip.position.x});nodes.push(hip,foot,pad)
  }
  for(let i=0;i<6;i++){
   const q=joint(i?tail[i-1]:root,'Caudal',0,i?0:28,i?-5.75:-19);
   tail.push(q);nodes.push(q)
  }
  root.updateMatrixWorld(true);
  const bind=nodes.map(q=>q.matrixWorld.clone().invert());
  const geo=new T.BufferGeometry(),o=new T.Mesh(geo),palette=new Float32Array(nodes.length*16);
  geo.setAttribute('position',new T.BufferAttribute(data.pos,3));
  geo.setAttribute('normal',new T.BufferAttribute(data.nor,3));
  geo.setAttribute('uv',data.uv);geo.setIndex(data.index);
  const skin={...data,palette};
  geo.userData.skeleton=skin;o.name='Feline';o.userData.ink={source:'feline-'+id,tint:0xffffff,shine:.052};
  root.add(o);root.scale.setScalar(.011*design[5]);
  return {root,back,rump,spine,chest,head,gaze,ears,legs,tail,nodes,bind,palette,skin:{...skin,o}}
 }
 const inv=new T.Matrix4(),bone=new T.Matrix4();
 function apply(r){
  r.root.updateMatrixWorld(true);inv.copy(r.root.matrixWorld).invert();
  for(let i=0;i<r.nodes.length;i++){
   bone.multiplyMatrices(inv,r.nodes[i].matrixWorld).multiply(r.bind[i]).toArray(r.palette,16*i)
  }
  if(!gpu)softwareSkin(r.skin,r.palette)
 }
 function model(id,far,design,slot=0){
  const pool=cache[id+(far?8:0)]??=[];
  return pool[slot]??=make(id,far,design)
 }
 return {model,apply}
})();
