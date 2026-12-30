// Gonio. Coordinates are in metres, +s north, +x inland.
// The north stair climbs 14 m to a sentry walk. Edge barriers keep feet on
// the steps and prevent a jump from the yard to the top of the wall.
let gonioSurvey;
function gonioWalkHeight(x,s){
 const a=gonioSurvey;
 if(!a)return null;
 const u=x-a.x,v=s-a.s;
 if(v>=55.5&&v<=61.2&&Math.abs(u)<=37)return a.y+14;
 if(v>=51.25&&v<=55.5&&u>=-21&&u<=11)return a.y+Math.min(14,(u+21)*.5);
 return null
}
function buildGonio(x,s,y,waterY,bridgeLength=35){
 const {sin,cos,PI,abs,min,max,ceil}=Math,wet=waterY-y,foot=wet-1.25;
 gonioSurvey={x,s,y};
 // Reuse the Colchian masonry as an independently repeating texture. A
 // single UV scale keeps all courses aligned from gate to round tower.
 const key='gonioAshlar',src=textures['colchis-stone'];
 if(!textures[key]&&src?.data){
  const w=616,h=616,data=new Uint32Array(w*h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const c=src.data[(j+5)*src.w+i+6],r=c&255,g=(c>>8)&255,b=(c>>16)&255;
   data[j*w+i]=0xff000000|Math.min(255,78+r*.76)|Math.min(255,65+g*.73)<<8|Math.min(255,41+b*.63)<<16
  }
  textures[key]={w,h,data,repeat:true}
 }
 const stone=ink(key,0,0,615,615,.064),stoneCap=ink(key,0,0,615,615,.1,0xfff6df);
 const recess=paint(0x261c17),tide=ink(key,0,0,615,615,.18,0x938266);
 const tx=(m,u,v)=>[(m.l+.5+u*(m.r-m.l))/1254,(m.t+.5+v*(m.b-m.t))/1254];
 const wall=(u,v,w,d,h=16,rail=false)=>{
  boundary(x+u,s+v,w,d,h);
  if(rail)barriers.at(-1).part='coping'
 };
 // Direct indexed batches with independent bounds and ambient occlusion.
 // Vertices are already in world space for the static architecture pass.
 function part(name,X,S,r,draw,lod=[38,108]){
  function model(far){
   const root=joint(null,'Gonio · '+name),groups=new Map();
   let originX=x+X,originS=s+S,c=1,t=0;
   function frame(dx,ds,angle){
    originX=x+X+dx;originS=s+S+ds;c=cos(angle);t=sin(angle)
   }
   function quad(m,a,b,d,e,shade=0,tw=0,th=0,offU=0,offV=0){
    let g=groups.get(m);
    if(!g){g={p:[],uv:[],ao:[],idx:[]};groups.set(m,g)}
    const base=g.ao.length,pts=[a,b,d,e];
    for(let i=0;i<4;i++){
     const [u,h,z]=pts[i];
     g.p.push(originX+c*u+t*z,y+h,-originS-t*u+c*z);
     const U=i===1||i===2?1:0,V=i<2?1:0;
     if(m.source===key)g.uv.push(U*tw/4.8+offU,V*th/4.8+offV);
     else if(m.source==='solid')g.uv.push(.5,.5);
     else g.uv.push(...tx(m,U,V));
     g.ao.push(Array.isArray(shade)?shade[i]:shade)
    }
    g.idx.push(base,base+1,base+2,base,base+2,base+3)
   }
   function face(m,mid,z,w,lo,hi,shade=0){
    const a=mid-w/2,b=mid+w/2;
    quad(m,[a,lo,z],[b,lo,z],[b,hi,z],[a,hi,z],shade,w,hi-lo,a/4.8,-hi/4.8)
   }
   function box(m,U,lo,Z,w,h,d,shade=0,top=1,bottom=false){
    const corners=[[-1,1],[1,1],[1,-1],[-1,-1]];
    const p=corners.map(([a,b])=>[U+a*w/2,lo,Z+b*d/2]);
    const q=corners.map(([a,b])=>[U+a*w*top/2,lo+h,Z+b*d*top/2]);
    for(let i=0;i<4;i++){
     const k=(i+1)%4;
     quad(m,p[i],p[k],q[k],q[i],shade,i%2?d:w,h,(U+Z)/4.8,-(lo+h)/4.8)
    }
    quad(m,...q,0,w,d);
    if(bottom)quad(m,...p.reverse(),.43,w,d)
   }
   function loop(m,lo,hi,rl,rh,count,shade){
    for(let i=0;i<count;i++){
     const a=i*2*PI/count,b=(i+1)*2*PI/count;
     const w=2*PI*rl/count;
     quad(m,[rl*sin(a),lo,rl*cos(a)],[rl*sin(b),lo,rl*cos(b)],
      [rh*sin(b),hi,rh*cos(b)],[rh*sin(a),hi,rh*cos(a)],shade,w,hi-lo||1,i*w/4.8,-hi/4.8)
    }
   }
   // Recessed lancets with a deep sill and cut stone arch.
   function lancet(u,z,lo,w,h,trim=true){
    const r=w/2,spring=lo+h-r;
    face(recess,u,z,w,lo,spring,.1);
    const crown=(a,R)=>[u+cos(a)*R,spring+sin(a)*R,z];
    for(let i=0;i<5;i++){
     const a=i*PI/5,b=a+PI/5;
     quad(recess,[u,spring,z],crown(a,r),crown(b,r),[u,spring,z],.15);
     if(trim)quad(stoneCap,crown(a,r),crown(a,r+.19),crown(b,r+.19),crown(b,r),.04,.7,.3)
    }
    if(trim){
     for(const dir of [-1,1])box(stoneCap,u+dir*(r+.092),lo,z,.18,spring-lo,.21,.1);
     box(stoneCap,u,lo-.16,z,w+.6,.16,.42,.05)
    }
   }
   draw({frame,quad,face,box,loop,lancet,far});
   for(const [m,g] of groups){
    const geo=new T.BufferGeometry();
    for(const [label,data,n] of [['position',g.p,3],['uv',g.uv,2],['occlusion',g.ao,1]])
     geo.setAttribute(label,new T.Float32BufferAttribute(data,n));
    geo.setIndex(g.idx);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:m.tint,side:T.DoubleSide}));
    mesh.name=name;mesh.userData={ink:m,staticArchitecture:true,cullRigid:true};root.add(mesh)
   }
   root.updateMatrixWorld();return root
  }
  structures.push({x:x+X,s:s+S,g:model(false),far:model(true),r,lod,citadel:true,gonio:true})
 }
 // Circular drums, staggered lights and a heavy flared plinth. The round
 // silhouettes carry through to the distance model.
 function drum(X,S,h){
  part('Coastal drum',X,S,13,({frame,loop,box,lancet,far})=>{
   const n=far?16:36,r=8.26;
   loop(tide,foot,wet+.64,8.75,8.67,n,[.32,.32,.09,.09]);
   loop(stone,wet+.64,1.75,8.67,r,n,[.25,.25,.03,.03]);
   loop(stone,1.75,h-2,r,r,n,[.03,.03,.14,.14]);
   loop(stone,h-2,h-.12,r,r+.12,n,.01);
   loop(stoneCap,h-.12,h,r+.12,0,n,.15);
   if(!far){
    loop(stoneCap,h-2.17,h-1.93,r,r+.39,n,.23);
    loop(stoneCap,h-1.93,h-1.66,r+.39,r+.39,n,0);
    loop(stoneCap,h-1.66,h-1.52,r+.39,r+.03,n,.05);
    loop(stoneCap,.77,1.07,8.52,8.48,n,.11)
   }
   for(let i=0;i<12;i++){
    const a=(i+.5)*PI/6;
    frame(0,0,a);
    box(stone,0,h-.23,7.8,2.73,1.68,1.28,.03);
    if(!far)box(stoneCap,0,h+1.43,7.8,2.88,.17,1.42);
    if(i%2===0){
     lancet(0,r+.02,h-6,.62,1.84,!far);
     if(!far){
      frame(0,0,a+.33);
      lancet(0,r+.02,8.6,.55,1.67);
      frame(0,0,a-.19);
      lancet(0,r+.02,2.38,.48,1.43);
     }
    }
   }
  },[51,132]);
  // Five partially overlapping strips approximate the curved foot and
  // allow the horse to turn close to the base without catching a corner.
  for(let i=-2;i<=2;i++)wall(X,S+i*3.4,[16.9,15.6,10.55][abs(i)],3.44,h)
 }
 for(const X of [-45,45])for(const S of [-60,60])drum(X,S,(S>0?22.6:19.7)+(X<0?.58:0));
 // The curtain's inner face and outer sea face share course heights.
 function curtain(X,S,angle,len,north=false){
  part('Battlements',X,S,len*.5+5,({frame,box,face,quad,lancet,far})=>{
   frame(0,0,angle);
   const a=-len/2,b=len/2,back=north?-4.5:-2;
   face(tide,0,2,len,foot,wet+.65,.12);
   const cols=far?1:4;
   for(let i=0;i<cols;i++){
    const l=a+i*len/cols,r=l+len/cols;
    const shade=i=>.04+.16*(1-Math.min(1,4*Math.min(i,cols-i)/cols));
    quad(stone,[l,wet+.65,2],[r,wet+.65,2],[r,14,2],[l,14,2],
      [shade(i)+.15,shade(i+1)+.15,shade(i+1),shade(i)],r-l,14-wet-.65,l/4.8,-14/4.8)
   }
   quad(stone,[b,foot,back],[a,foot,back],[a,14,back],[b,14,back],[.42,.42,.08,.08],len,14-foot);
   quad(stoneCap,[a,14,2],[b,14,2],[b,14,back],[a,14,back],.02,len,2-back);
   box(stone,0,14,1.59,len,.71,.82,.015);
   const n=Math.round(len/3.77);
   for(let j=0;j<n;j++){
    const u=a+(j+.5)*len/n;
    box(stone,u,14.7,1.59,2.45,1.23,.82,.02);
    if(!far)box(stoneCap,u,15.92,1.59,2.58,.16,.96,.034)
   }
   if(!far){
    box(stoneCap,0,13.79,2,len,.18,.21,.02);
    for(let j=-1;j<=1;j++){
     const u=j*len*.27;
     if(j===0){
      for(const k of [-1,1])lancet(u+k*.48,2.02,5,.7,3.3);
      box(stoneCap,u,6.4,2.05,2.06,.17,.29)
     }else face(recess,u,2.035,.29,9.78,11.1)
    }
   }
   if(north){
    // Break the inner guard wall at the stair landing.
    for(const [l,r] of [[-X-len, -11],[-7,-X+len]]){
     const p=max(a,l+X),q=min(b,r+X);
     if(q>p)box(stone,(p+q)*.5,14,-4.38,q-p,.86,.34)
    }
   }
  })
 }
 for(const dir of [-1,1]){
  for(const side of [-1,1]){
   curtain(dir*45,side*31.5,dir*PI/2,47.02);
   curtain(side*20,dir*60,dir===1?PI:0,40.02,dir===1);
   wall(dir*45,side*31.5,4,47.01)
  }
 }
 wall(0,-60,80,4);
 wall(0,61.61,80,.8,1,true);
 wall(-15,55.65,44,.32,14.86);wall(24,55.65,26,.32,14.86);
 // The North Walk is reached via one continuous flight behind the granary.
 part('North Walk',-5,53,21,({box,quad,far})=>{
  const start=-16,end=12;
  box(stone,14,0,-1.25,4,14,6);
  if(far)quad(stone,[start,0,1.75],[end,14,1.75],[end,14,-1.75],[start,0,-1.75],0,31,3.5);
  else for(let i=0;i<56;i++){
   const a=start+.5*i;
   quad(stone,[a,i*.25,1.75],[a,i*.25,-1.75],[a,(i+1)*.25,-1.75],[a,(i+1)*.25,1.75],.18,3.5,.25);
   const h=(i+1)*.25;
   quad(stoneCap,[a,h,1.75],[a+.5,h,1.75],[a+.5,h,-1.75],[a,h,-1.75],.035,.5,3.5)
  }
  for(const side of [-1,1]){
   const z=side*1.75;
   quad(stone,[start,0,z],[end,0,z],[end,14,z],[start,0,z],.12,28,14);
   const a=start,b=end;
   for(const Z of [z-.14,z+.14])
    quad(stone,[a,0,Z],[b,14,Z],[b,14.92,Z],[a,.92,Z],.15,28,.92);
   quad(stoneCap,[a,.92,z+.14],[b,14.92,z+.14],[b,14.92,z-.14],[a,.92,z-.14],0,28,.28)
  }
  box(stone,14,14,1.75,4,.92,.28);
  box(stone,16,14,-1.2,.28,.92,6.2)
 });
 wall(-5,51.25,32,.28,4);wall(-7,54.75,28,.28,4);
 wall(11,53.4,.28,4.4,15);
 // A single square gatehouse on each axis. The eastern crown projects
 // over the entrance on a row of carved brackets and murder holes.
 function gate(dir){
  const X=dir*45,angle=dir*PI/2,top=dir===1?20.4:17.8;
  part(dir===1?'Land gate':'Sea gate',X,0,14,({frame,box,face,quad,lancet,far})=>{
   frame(0,0,angle);
   const rise=4.66,r=4,depth=5.5;
   box(stone,0,foot,0,8,.046-foot,11,.14);
   for(const sign of [-1,1]){
    box(stone,sign*6,foot,0,4,rise-foot,11,.08);
    box(tide,sign*6,foot-.04,0,4.04,wet+.71-foot,11.05,.2)
   }
   // Radial voussoirs continue through the opening as a barrel vault.
   const steps=far?8:18;
   const point=(i,R,z)=>[R*cos(i*PI/steps),rise+R*sin(i*PI/steps),z];
   for(let j=0;j<steps;j++){
    const a=point(j,r,depth),b=point(j+1,r,depth),c=point(j+1,r,-depth),d=point(j,r,-depth);
    quad(stone,a,d,c,b,.44,11,PI*r/steps);
    for(const sign of [-1,1]){
     const z=sign*depth;
     const p=point(j,r,z),q=point(j+1,r,z);
     const faceHigh=rise+r+.78;
     const corners=[q,p,[p[0],faceHigh,z],[q[0],faceHigh,z]];
     quad(stone,...(sign===1?corners:corners.reverse()),.05,abs(p[0]-q[0]),faceHigh-p[1]);
     if(!far){
      const A=point(j,r,z+sign*.23),B=point(j+1,r,z+sign*.23);
      const C=point(j+1,r+.72,z+sign*.23),D=point(j,r+.72,z+sign*.23);
      const edge=[B,A,D,C];quad(stoneCap,...(sign===1?edge:edge.reverse()),j%2?.04:.14,.69,.72);
      quad(stone,p,q,B,A,.32,.69,.22);quad(stone,C,D,point(j,r+.72,z),point(j+1,r+.72,z),.17,.69,.22)
     }
    }
   }
   for(const d of [-1,1]){
    box(stone,d*6,rise,0,4,r+.78,11,.05);
    if(!far)for(const side of [-1,1]){
     box(stoneCap,d*4.36,0,side*5.59,.72,rise,.38);
     box(stoneCap,d*4.36,rise-.24,side*5.62,.94,.29,.49);
     box(stoneCap,d*4.36,0,side*5.61,.92,.46,.46,.13)
    }
   }
   const base=rise+r+.78;
   box(stone,0,base,0,16,top-base-1,11,[.02,.02,.22,.22]);
   box(stone,0,top-1.22,0,17.65,1.77,12.69,.015,1,true);
   for(let i=0;i<4;i++){
    frame(0,0,angle+PI*i/2);
    const z=i%2?8:5.5,w=i%2?11:16,n=i%2?7:10;
    if(i%2===0){
     face(ramStone,0,z+.034,2.52,9.44,11.96);
     lancet(0,z+.023,12.84,.87,top-16.2,!far);
     if(!far)for(let a of [-1,1]){
      const u=5.98*a;
      face(stagSilk,u,z+.081,1.51,8.83,14.08);
      box(bronze,u,14.08,z+.18,1.97,.11,.15);
      box(stoneCap,u,8.58,z+.05,1.93,.29,.22)
     }
    }
    if(!far){
     if(i===0)box(stoneCap,0,top+.52,0,w+1.99,.23,2*z+1.99);
     for(let j=0;j<=n;j++){
      const U=(j/n-.5)*(w-.21);
      box(stoneCap,U,top-3.44,z+.14,.44,.64,.44,.19,1.18);
      box(stoneCap,U,top-2.88,z+.32,.51,.62,.78,.14,1.27);
      box(stone,U,top-2.34,z+.38,.72,1.2,1,.06);
      if(j<n)lancet(U+(w-.21)/n*.5,z+.018,top-2.19,.97,1.53,false)
     }
    }
   }
   frame(0,0,angle);
   for(const a of [-1,1]){
    box(stone,a*7.66,top+.55,0,1.88,1.18,12.35,.05);
    if(!far){
     // Oak leaves are folded fully against the reveal, out of the road.
     box(oakGate,a*3.957,.07,2.95,.12,4.34,3.99,.17);
     for(const v of [1.1,2.99])box(blackIron,a*3.87,v,2.95,.095,.11,4);
     for(const z of [-3.9,0,3.9]){
      box(bronze,a*3.82,3.13,z,.19,.45,.35);
      box(paint(0xffba59,.76),a*3.79,3.31,z,.29,.41,.27)
     }
    }
   }
   if(!far&&dir===1){
    // Iron grating raised above the arch leaves clear headroom for riders.
    for(let i=-8;i<=8;i++){
     const u=i*.434,h=rise+Math.sqrt(r*r-u*u);
     box(blackIron,u,h-.57,-4.56,.1,.89,.11)
    }
   }
  },[57,163]);
  for(const sign of [-1,1])wall(X,sign*5.94,11,4.12,top+1)
 }
 gate(1);gate(-1);
 // Stone arched viaduct from the eastern road. Keep the low side rails
 // out of the chase camera even when crossing on horseback.
 if(bridgeLength>0){
  const mid=50+bridgeLength/2,n=Math.ceil(bridgeLength/9),span=bridgeLength/n;
  part('Tide bridge',mid,0,bridgeLength*.52+5,({box,quad,far})=>{
   const a=-bridgeLength/2;
   box(stone,0,-.64,0,bridgeLength,.69,9.18,.08,1,true);
   box(stoneCap,0,.046,0,bridgeLength,.025,8.75);
   for(const dir of [-1,1]){
    const z=dir*4.46;
    box(stone,0,.05,z,bridgeLength,.76,.41,.05);
    box(stoneCap,0,.8,z,bridgeLength,.14,.54)
   }
   for(let j=0;j<=n;j++){
    const X=a+j*span;
    box(stone,X,foot,0,1.42,-foot-.61,9.38,.16,.92);
    if(!far)for(const dir of [-1,1]){
     box(stone,X,.09,dir*4.46,.77,1.09,.77,.05);
     box(stoneCap,X,1.17,dir*4.46,.9,.19,.9)
    }
    if(j===n)continue;
    const steps=far?4:10;
    for(let k=0;k<steps;k++){
     const p=(i,z)=>[X+.67+(span-1.34)*i/steps,wet+.32+(-1.08-wet)*sin(i*PI/steps),z];
     for(const sign of [-1,1]){
      const z=sign*4.5,l=p(k,z),r=p(k+1,z);
      const side=[l,r,[r[0],-.63,z],[l[0],-.63,z]];
      quad(stone,...(sign===1?side:side.reverse()),[.27,.27,.12,.12],r[0]-l[0],-.63-l[1])
     }
     quad(stone,p(k,-4.5),p(k+1,-4.5),p(k+1,4.5),p(k,4.5),.46,span/steps,9)
    }
   }
  });
  for(let dir of [-1,1])wall(mid,dir*4.46,bridgeLength,.5,.96,true)
 }
}

// Screen-independent reflection for the enclosed tide pool. A distorted
// reflected ray hits the wall slab and the four drum proxies. Approximate
// rather than draw the town twice, and leave the open sea shader unchanged.
function gonioReflectionGLSL(x,s,y,waterY){
 const f=a=>Number(a).toFixed(3);
 return `
 if(seaSurface&&abs(worldPos.x-(${f(x)}))<141.&&abs(worldPos.z+(${f(s)}))<153.){
  vec2 p=worldPos.xz-vec2(${f(x)},${f(-s)});
  float edge=max(abs(p.x)-47.,abs(p.y)-62.);
  if(edge> -1.){
   float w=sin(11.6*p.y+3.1*p.x+time*1.56)+.64*sin(12.3*p.x-16.1*p.y+time*.73);
   float w2=.59*sin(1.97*p.x+4.9*p.y-time)+.36*sin(19.2*p.x+8.2*p.y+time*.53);
   vec3 ray=worldPos-eye;
   vec2 D=ray.xz/max(.12,length(ray.xz));
   D+=vec2(-D.y,D.x)*.018*(w+w2);
   float slope=max(.004,-ray.y/max(.2,length(ray.xz))+.021*w+.017*w2);
   vec2 invD=vec2(1.)/(D+mix(vec2(-.0001),vec2(.0001),step(vec2(0.),D)));
   vec2 t1=(vec2(-47.,-62.)-p)*invD,t2=(vec2(47.,62.)-p)*invD;
   vec2 lo=min(t1,t2),hi=max(t1,t2);
   float t=max(lo.x,lo.y);
   bool east=lo.x>=lo.y;
   float u=east?p.y+t*D.y:p.x+t*D.x;
   bool gate=east&&abs(u)<8.;
   float h=gate?(p.x>0.?21.:18.):15.+step(.36,fract(u/3.77));
   if(t<0.||t>min(hi.x,hi.y))t=10000.;
   float modulate=east?1.:.82;
   for(int j=0;j<4;j++){
    vec2 relative=p-vec2(j<2?-45.:45.,j%2==0?-60.:60.);
    float b=dot(D,relative),disc=b*b-dot(relative,relative)+72.;
    float nearT=-b-sqrt(max(disc,0.));
    if(disc>0.&&nearT>0.&&nearT<t){
     t=nearT;h=j%2==0?24.:21.;
     modulate=.73+.31*max(0.,dot((relative+D*t)/8.5,vec2(.778,-.628)));
     gate=false;
    }
   }
   float Y=t*slope-${f(y-waterY)}+.46*w;
   if(gate&&abs(u)<4.&&Y<8.3)modulate=.42;
   float shade=1.-smoothstep(h-.49,h+.72,Y);
   float reach=1.-smoothstep(35.,87.,edge);
   float lum=.68+.25*solar.w+.08*w+.09*w2;
   vec3 skyTone=mix(vec3(.23,.39,.46),vec3(.95,.69,.36),.39+.41*solar.w);
   vec3 stoneTone=mix(vec3(.245,.22,.154),vec3(.79,.493,.224),smoothstep(-3.2,1.2,Y));
   vec3 surface=mix(skyTone,stoneTone*modulate,shade)*lum;
   c=mix(c,surface,(.59+.25*shade)*reach*(1.-darkness*.84));
  }
 }`
}

// The compass and the sector chart share world-space coordinates. Keep
// this overlay independent of the player's heading and of atlas language.
function gonioMap(c){
 c.save();c.translate(-332,108);
 const shape=(x,s,w,d,colour,border)=>{
  c.fillStyle=colour;c.fillRect(x-w/2,s-d/2,w,d);
  if(border){c.strokeStyle=border;c.lineWidth=.87;c.strokeRect(x-w/2,s-d/2,w,d)}
 };
 const ink='#4a321e',stone='#d7ae70',road='#d9b97b';
 shape(156,0,145,4,road);
 shape(67,0,35,10,road,ink);
 shape(-56,0,23,6,road,ink);
 shape(0,0,94,124,'#726b44',ink);
 shape(0,0,94,9,road);
 shape(0,15,6,30,road);
 shape(-10,-6,8,12,road);
 for(const dir of [-1,1]){
  shape(0,60*dir,90,4,stone,ink);
  for(const side of [-1,1]){
   shape(45*dir,side*31,4,49,stone,ink);
   shape(45*dir,side*6,11,4,'#e4bd7d',ink);
   c.beginPath();c.arc(45*dir,60*side,8.5,0,Math.PI*2);
   c.fillStyle=stone;c.fill();c.strokeStyle=ink;c.stroke();
   c.beginPath();c.arc(45*dir,60*side,5.1,0,Math.PI*2);
   c.fillStyle='#a57849';c.fill()
  }
  for(const d of [-41,-28,-16,16,29,41])shape(dir<0?-33:32,d,7,9,'#baa069',ink)
 }
 shape(0,29,47,13,'#caad75',ink);shape(0,25,19,22,'#c9915b',ink);
 shape(-18,-9,7,11,'#ba6143',ink);
 for(const x of [-17,17])for(const d of [-44,-31])shape(x,d,7,9,'#baa069',ink);
 for(const x of [-3,8,19])for(const d of [-17,-8])shape(x,d,5,3.5,'#d49063',ink);
 shape(-5,53,32,3.5,'#d6b679',ink);
 c.restore()
}
