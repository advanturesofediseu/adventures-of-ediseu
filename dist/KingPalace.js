// Sector 3. In this survey +z points south, toward the causeway.
// Everything from the cliff grade to waypoint routing uses the same datum.
const kingPalace=(()=>{
 const X=1872,S=592,Y=52,bridge=10,seatZ=-26.72;
 const {abs,sin,cos,PI,hypot,max,min}=Math;
 const at=(x,z)=>({x:X+x,s:S-z});
 const pin={id:'highCourt',...at(0,10),en:'King’s Palace · Sector 3',ka:'მეფის სასახლე · სექტორი 3'};
 landmarks.push(pin);
 const ramp=z=>min(1,max(0,(z-86)/143));
 const road=z=>bridge-58*ramp(z)**2;
 function grade(wx,ws,base){
  const x=wx-X,z=S-ws;
  if(abs(x)>245||z< -221||z>252)return base;
  const edge=max(abs(x),abs(z+6));
  const fold=sin(.054*x+.031*z)+.54*cos(.12*z-.061*x)+.36*sin(.191*x+.077*z);
  const ledge=max(abs(x)-24,abs(z+8)-26);
  const rough=sin(x*.32+z*.28)*1.4+cos(x*.53-z*.2)+fold*1.3;
  const cliff=seaSmooth((ledge-1.5+rough*seaSmooth(ledge/7))/14);
  const ridge=seaSmooth((edge-50)/90)*(1-seaSmooth((edge-142)/78));
  let y=base+(7+fold*2-base)*(1-seaSmooth((edge-42)/68))+ridge*(21+12*fold+6*abs(sin(.18*x+.08*z)));
  y+=(Y-.46-y)*(1-cliff);
  if(z>56){
   const f=ramp(z),lane=abs(x-road(z));
   const shoulder=seaSmooth((z-60)/19)*(1-seaSmooth((lane-6)/max(15,30+rough*3)));
   const h=Y-.06-39*seaSmooth(f)-.35*seaSmooth((84-z)/6);
   y+=(h-y)*shoulder*(1-seaSmooth((z-214)/34))
  }
  return y
 }
 const inside=(x,s)=>s>S-5&&s<S+29&&abs(x-X)<(s<S+7?2.66:8.51);
 function deck(wx,ws){
  const x=wx-X,z=S-ws;
  if(z>=18&&z<=82&&abs(x-bridge)<=2.55)return Y;
  if(abs(x)>24||z>18||z< -34)return null;
  if(z< -20&&abs(x)<4.31)return Y+royalRise(x-104,74-z);
  return Y
 }
 const slate=ink('colchis-stone',12,12,617,615,.12,0x485572);
 const stone=ink('rubbleWall',-.5,-.5,511.5,511.5,.044,0xc0cce7);
 const basalt=ink('colchis',634,640,1241,1242,.04,0x787f92);
 const cut=ink('colchis-stone',10,9,619,620,.14,0x919fb8);
 const trimStone=ink('colchis-stone',200,110,351,176,.08,0xd0d7dd);
 const paving=ink('colchis-stone',6,6,619,619,.31,0x8996ad);
 const lead={...paint(0x2b303e,.45),coat:2},shade=paint(0x131519);
 const glass={...paint(0xffb45d),candle:.77};
 paving.coat=1;trimStone.cutStone=slate.cutStone=basalt.cutStone=cut.cutStone=true;
 const parts=[];
 function weather(x,s){
  return 1-seaSmooth((hypot(x-X,s-S+22)-96)/89)
 }
 // Engraved overview. The close map uses the survey itself for navigation.
 function parchment(c,{line,wash,icon}){
  let seed=8743;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const px=x=>95+(X+x+1136)*1862/3996,py=z=>218+(2128-S+z)*1012/2176;
  c.save();c.beginPath();c.rect(px(-290),py(-448),639*1862/3996,1088*1012/2176);c.clip();
  const g=c.createLinearGradient(0,722,0,1229);
  for(const [k,v] of [[0,'#b19d6a'],[.23,'#85825e'],[.46,'#666745'],[.73,'#8d8650'],[1,'#685f39']])g.addColorStop(k,v);
  c.fillStyle=g;c.fillRect(1350,716,317,523);
  for(let j=0;j<870;j++)wash(1353+rand()*319,719+rand()*530,18+rand()*31,7+rand()*32,['#dfc88854','#40453070','#b7a96442','#1e29253b'][j%4]);
  for(let j=0;j<13500;j++){
   c.fillStyle=j%2?'#fff3c921':'#24170f2a';c.fillRect(1350+rand()*316,717+rand()*519,rand()+.66,.9)
  }
  const peak=()=>{
   wash(0,2,34,14,'#2e32249f');
   line('M-30 5L-16 -5L-12 -5L-3 -17L1 -21L9 -10L12 -9L24 2L29 6L5 1Z','#514733',.84,'#a49870');
   line('M1 -21L5 -8L9 -5L11 -1L23 2L13 -6L10 -7Z','#524630',.63,'#675f46');
   line('M-21 1L-10 -5L0 -19L-3 -9L-8 -7L-13 -1M-4 -3L2 -10','#e2cd96',1.27);
   for(let k=0;k<7;k++)line('M'+(4+k*2)+' '+(-10+k*1.51)+'l3 4','#30271e90',.67)
  };
  for(let i=0;i<56;i++){
   const a=rand()*PI*2,r=122+68*rand();
   const x=cos(a)*r,z=sin(a)*r;
   if(z>0&&abs(x-road(z))<62)continue;
   icon(px(x),py(z),.48+rand()*.72,peak)
  }
  wash(px(0),py(13),49,57,'#172126dc');
  let path='M'+px(10)+' '+py(17);
  for(let z=26;z<=222;z+=4)path+='L'+px(road(z))+' '+py(z);
  line(path,'#3d311f',4.2);line(path,'#cbb07c',2.1);
  icon(px(0),py(0),1.13,()=>{
   line('M-20 2L-15 -8L15 -7L20 2L14 6L-9 6Z','#373324',1.2,'#817b5b');
   line('M-14 1V-11H14V1Z','#372a20',1,'#b7a376');
   for(const [x,h] of [[-12,13],[11,16],[-3,23]]){
    icon(x,1,1,()=>{
     line('M-4 0V-'+h+'H4V0Z','#33291e',1,'#c7b38c');
     line('M1 0V-'+h+'H4V0Z','#544533',.6,'#807255');
     line('M-5 -'+h+'l5 -9l5 9Z','#362a24',1,'#4d5451');
     line('M-1 -'+(h-3)+'v3','#362b23',1.4)
    })
   }
   line('M-5 0V-4Q-3 -8 -1 -4V0','#3c3326',1,'#3f382d')
  });
  c.restore()
 }
 function install(g,x,z,r,range=370){
  const baked=bakeScenery(g);
  // Bake the shade beneath cornices and within the passage into the masonry.
  for(const mesh of baked.children){
   const geo=mesh.geometry,pos=geo.attributes.position;
   if(![stone,basalt,cut,slate].includes(mesh.userData.ink))continue;
   const ao=new Float32Array(pos.count);
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const vault=abs(x)<2.7&&z<5.1&&z> -8&&y<6.82;
    const floor=.23*(1-seaSmooth(y/2.3));
    const rim=.28*(1-seaSmooth(abs(y-19.74)/1.53));
    const recess=.29*(1-seaSmooth(abs(abs(x)-7.69)/2.9))*(1-seaSmooth((z+5)/10));
    ao[i]=min(.68,floor+rim+recess+(vault?.42:0))
   }
   geo.setAttribute('occlusion',new T.BufferAttribute(ao,1))
  }
  baked.position.set(X,Y,-S);baked.updateMatrixWorld(true);
  parts.push({...at(x,z),r,range,g:baked})
 }
 function enclosed(){
  return viewS>S+8.1&&viewS<S+28.95&&abs(viewX-X)<8.46&&cam.y<Y+12.7&&U>abs(V)*W/(2*F)
 }
 function draw(){
  if(abs(viewX-X)>455||abs(viewS-S)>470)return;
  const fov=W/(2*F),fast=typeof gpu!=='undefined'&&gpu;
  const hallOnly=enclosed();
  for(const a of parts){
   if(hallOnly&&a.s<S+10)continue;
   const dx=a.x-viewX,ds=a.s-viewS,d=dx*V+ds*U;
   if(d< -a.r||abs(dx*U-ds*V)>d*fov+a.r*(1+fov)||dx*dx+ds*ds>(min(fast?410:185,a.range)+a.r)**2)continue;
   drawTree(a.g)
  }
 }
 const wall=(x,z,w,d,h=10)=>barriers.push({...at(x,z),w,d,h,wildland:true,highCourt:true,...(h<=1.15?{part:'coping'}:{})});
 const block=(g,m,x,y,z,w,h,d,t=1)=>block3(g,'Stonework',m,x,y,z,w,h,d,t);
 const mass=(g,m,x,y,z,w,h,d)=>courses(g,'Coursed wall',x,y,z,w,h,d,1,m);
 function pavingSlabs(g,x,z,w,d,m,top=0){
  const nx=Math.ceil(w/4),nz=Math.ceil(d/4);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
   grid(g,'Flagstones',m,1,1,(u,v)=>[x+w*((i+u)/nx-.5),top,z+d*((j+v)/nz-.5),i%2?1-u:u,j%2?1-v:v])
 }
 function ring(g,m,x,y,z,r,h,top=r,n=20){
  return form(g,'Drum',m,[[y+h,.001,.001,z,x],[y+h,top,top,z,x],[y,r,r,z,x]],n,(p,a,j,u)=>{p[3]=u})
 }
 function lantern(g,x,z,y){
  ring(g,blackIron,x,y,z,.225,.16,.165,8);
  ring(g,glass,x,y+.16,z,.133,.41,.148,8);
  ring(g,lead,x,y+.57,z,.235,.21,.045,8);
  for(const k of [-1,1])block(g,blackIron,x+k*.109,y+.36,z+.088,.023,.428,.028);
  if(typeof atmosphereLights!=='undefined')atmosphereLights.registerLantern({...at(x,z),y:Y+y+.37},{sector:3,always:true,base:1.05})
 }
 function windows(g,x,y,z,yaw=0,luminous=false,w=.87,h=2.12){
  const a=joint(g,'Recessed light',x,y,z);a.rotation.y=yaw;
  block(a,shade,0,0,0,w,h,.13);
  block(a,luminous?glass:lead,0,0,.074,w*.71,h*.91,.03);
  block(a,blackIron,0,0,.108,.068,h,.058);
  block(a,blackIron,0,h*.16,.113,w,.07,.076);
  for(const q of [-1,1]){
   block(a,trimStone,q*(w*.5+.06),0,.03,.124,h+.15,.24);
   block(a,trimStone,0,q*(h*.5+.082),.08,w+.46,.164,.35)
  }
 }
 // Arched opening with an actual curved soffit and individual wedge stones.
 function arch(g,x,z,r,spring,d,outer,m=trimStone){
  const n=18;
  for(let k=0;k<n;k++){
   const point=(u,radius)=>{let a=(u+k)*PI/n;return [x-radius*cos(a),spring+radius*sin(a)]};
   for(const q of [-1,1]){
    grid(g,'Spandrel',stone,1,1,(u,v)=>{
     const [a,b]=point(u,r);return [a,v?b:spring+r+.16,z+q*d/2,u,v]
    });
    grid(g,'Voussoir',k%3?m:cut,1,1,(u,v)=>{
     const [a,b]=point(.015+u*.97,r+(1-v)*(outer+(k===8||k===9?.15:0)));return [a,b,z+q*(d/2+.09)]
    })
   }
   grid(g,'Vault',basalt,1,1,(u,v)=>[...point(u,r),z+(v-.5)*(d+.18)])
  }
 }
 function causeway(){
  const g=joint(null,'Palace · bridge of the ravine');
  mass(g,basalt,bridge,-1.25,50,5,2.49,64);
  pavingSlabs(g,bridge,50,5,64,paving);
  for(const k of [-1,1]){
   const x=bridge+2.34*k;
   mass(g,stone,x,.19,50,.55,.96,64);
   wall(x,50,.56,64,.87);
   for(let i=0;i<48;i++)block(g,cut,x,.737+.024*sin(i*3.74),18+(i+.5)*64/48,.646,.17,1.316);
   for(let i=0;i<=4;i++){
    const z=18+16*i;
    block(g,basalt,x,.49,z,.86,1.28,.94);
    block(g,trimStone,x,1.17,z,.94,.14,1.01);
    if(i%2===0)lantern(g,x,z,1.24)
   }
  }
  for(let j=0;j<5;j++){
   const z=18+j*16;
   mass(g,basalt,bridge,-26,z,4.68,50,3.35);
   for(const k of [-1,1])block(g,stone,bridge+2.31*k,-20,z,1.34,36,3.6,.51)
  }
  const vault=joint(g,'Bridge arches',bridge,0,0);vault.rotation.y=-PI/2;
  for(let j=0;j<4;j++)arch(vault,26+j*16,0,6.41,-8.9,4.7,.57,stone);
  install(g,bridge,50,35)
 }
 function turret(g,x,z,r,foot,h,spire,slim=false){
  const n=slim?12:24,bottom=foot+(slim?2.4:0);
  if(slim)ring(g,basalt,x,foot,z,.15,2.4,r,n);
  const rows=Math.ceil((h-bottom)/4.1),cols=slim?3:6;
  for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
   const low=bottom+j*(h-bottom)/rows;
   const a=k*2*PI/cols;
   form(g,'Round tower',j===0?basalt:stone,[[low+(h-bottom)/rows,r,r,z,x],[low,r,r,z,x]],n/cols,
    (p,t,b,u)=>{p[3]=(k+j)%2?u:1-u},a,a+2*PI/cols)
  }
  ring(g,cut,x,h-1.14,z,r,.82,r*1.14,n);
  ring(g,basalt,x,h-.32,z,r*1.14,.29,r*1.14,n);
  ring(g,stone,x,h-.03,z,r*1.14,2.14,r*1.105,n);
  for(let j=0;j<n;j++){
   const a=2*PI*j/n;
   block(g,cut,x+r*1.06*sin(a),h-.83,z+r*1.06*cos(a),slim?.23:.43,1.04,.51,1.21).rotation.y=a
  }
  for(let j=0;j<(slim?4:8);j++){
   const a=j*2*PI/(slim?4:8);
   windows(g,x+sin(a)*r*1.117,h+.99,z+cos(a)*r*1.117,a,!slim&&j%3===0,.41,1.12);
   if(!slim)for(const y of [5.43,h-4.15])windows(g,x+sin(a)*r,y,z+cos(a)*r,a,j%3===1,.69,1.84)
  }
  const y=h+2.11;
  ring(g,lead,x,y,z,r*1.24,.22,r*1.24,n);
  for(let k=0;k<4;k++){
   const radius=t=>r*(1.24*(1-t)+.012);
   ring(g,slate,x,y+.22+spire*k/4,z,radius(k/4)+.063,spire/4,radius((k+1)/4),n)
  }
  rod(g,'Finial',blackIron,[x,y+spire,z],[x,y+spire+1.62,z],.071,.025,6);
  oval3(g,'Gilt ball',bronze,x,y+spire+.52,z,.146,.16,.146,7,4);
  if(!slim){
   block(g,lead,x+.34,y+spire+1.18,z,1.37,.09,.088);
   block(g,bronze,x+.93,y+spire+1.18,z,.56,.38,.079,.36);
   wall(x,z,1.82*r,1.82*r,h)
  }
 }
 function roof(g,x,y,z,w,d,h,tip){
  for(let i=0;i<4;i++){
   const k=i/4,l=k+.25,a=w*(1-k)+tip*k,b=d*(1-k)+tip*k;
   const A=w*(1-l)+tip*l,B=d*(1-l)+tip*l;
   for(let j=0;j<4;j++){
    const p=joint(g,'Slate roof',x,y+h*k,z);p.rotation.y=j*PI/2;
    const n=Math.ceil((j%2?b:a)/4);
    for(let c=0;c<n;c++)grid(p,'Slate',slate,1,1,(u,v)=>[
     ((c+u)/n-.5)*(j%2?v?b+.15:B:v?a+.15:A),h*.25*(1-v),.5*(j%2?v?a+.15:A:v?b+.15:B),u,v])
   }
  }
  block(g,lead,x,y+h,z,tip,.2,tip)
 }
 function keep(){
  const g=joint(null,'Palace · high gate');
  for(const k of [-1,1]){
   mass(g,stone,k*5.07,3.4,-1,4.94,6.8,12);
   wall(k*5.07,-1,4.94,12,21);
   for(const x of [3.05,6.01]){
    block(g,cut,k*x,3.74,5.28,.76,7.48,.76,.86);
    block(g,trimStone,k*x,.65,5.33,1.05,1.3,1.04,.88);
    block(g,trimStone,k*x,7.44,5.27,.96,.35,.97)
   }
   block(g,oakGate,k*2.52,1.94,2.32,.2,3.89,4.93);
   lantern(g,k*3.05,5.78,2.29);
   for(const z of [4.94,-6.94])turret(g,k*7.33,z,1.42,12.78,22,5.05,true);
   stagStandard(g,k*4.54,9.17,5.19,1.76,5.49)
  }
  arch(g,0,-1,2.6,4.04,12,.53);
  mass(g,stone,0,13.84,-1,15.08,14.08,12);
  for(const y of [7.58,14.13,19.84,20.94])block(g,cut,0,y,-1,15.52,.32,12.45);
  for(let i=0;i<4;i++){
   const a=joint(g,'Gallery',0,0,-1);a.rotation.y=i*PI/2;
   const z=i%2?7.55:6.01,w=i%2?12:15;
   for(let j=-1;j<=1;j++){
    const x=j*(w*.24);
    for(const y of [11.63,16.67])windows(a,x,y,z,0,(i+j+y>17&&j!==0),1.02,2.1);
    if(j===0)block(a,trimStone,x,18.3,z+.14,1.66,.23,.49,.81)
   }
   for(let j=-6;j<=6;j++){
    const x=j*(w/14);
    block(a,cut,x,19.82,z+.32,.43,1.26,.65,1.35);
    block(a,stone,x,22.19,z+.19,.71,1.05,.71)
   }
  }
  block(g,basalt,0,20.67,-1,16.22,.51,13.12);
  mass(g,stone,0,21.27,-1,15.86,.91,12.8);
  roof(g,0,21.7,-1,15.18,12.37,10.55,.42);
  for(const k of [-1,1]){
   block(g,stone,k*4.27,25,-1.92,1.05,7.18,1.04);
   block(g,cut,k*4.27,28.6,-1.92,1.22,.34,1.22)
  }
  block(g,stone,0,23.16,4.48,3.39,3.83,2.02);
  block(g,cut,0,26.41,4.48,3.65,2.75,2.31,.04);
  windows(g,0,23.77,5.55,0,false,1.04,1.72);
  rod(g,'Lightning rod',lead,[0,31.8,-1],[0,35.04,-1],.084,.031,6);
  oval3(g,'Orb',bronze,0,32.76,-1,.18,.18,.18,8,5);
  block(g,ramStone,0,8.87,5.11,1.95,1.95,.35);
  install(g,0,-1,15)
 }
 function curtain(){
  const g=joint(null,'Palace · outer ward');
  mass(g,basalt,0,-3.75,-8,48,7.44,52);
  // Break up the straight silhouette of the underlying terrain grid.
  for(let i=0;i<31;i++){
   const k=i%2?1:-1,x=i<15?-24+i*3.28:k*(24.6+1.35*cos(i*9)),z=i<15?18.19+sin(i*4):14-3.19*(i-15);
   if(z>16&&abs(x-bridge)<4)continue;
   const y=-2.5-3.1*abs(sin(i*3.67)),r=2.55+1.21*sin(i*1.72);
   form(g,'Fractured escarpment',rockFace,[[y,.32,.35,z,x],[y-2,r,r*.89,z,x],
    [y-10,r*1.38,r*1.55,z+1,x+k*1.9],[y-22,r*1.3,r*1.52,z+2,x+k*2.65],
    [y-40,r*.94,r*1.19,z+2,x+k*4.8]],9,(p,a,j,u)=>{p[1]+=.78*sin(3*a+i);p[3]=u})
  }
  pavingSlabs(g,0,-8,48,52,paving);
  for(const [x,z,w,d,h] of [[-8.2,17.72,31.6,.77,1.05],[18.2,17.72,11.6,.77,1.05],[23.65,-8,.78,51.5,2.75],[-23.65,-8,.78,51.5,2.75],[0,-33.6,48,.8,3.14]]){
   mass(g,stone,x,h/2-.05,z,w,h+.1,d);
   block(g,cut,x,h,z,w+.16,.2,d+.16);
   wall(x,z,w,d,h);
   const count=Math.floor(max(w,d)/2);
   for(let j=0;j<count;j++){
    const u=(j+.5)/count-.5;
    block(g,stone,x+(w>d?w*u:0),h+.31,z+(w<d?d*u:0),.87,.62,.85)
   }
  }
  for(const k of [-1,1]){
   mass(g,stone,14*k,5.93,-12,10,12.1,17.1);
   wall(k*14,-12,10,17.1,12);
   block(g,cut,14*k,11.89,-12,10.71,.42,17.74);
   roof(g,14*k,12.06,-12,10.83,17.8,6.31,.5);
   for(const j of [-1,0,1])for(const y of [4.81,9.18])windows(g,k*14+2.58*j,y,-3.36,0,j===0);
   for(let j=0;j<9;j++){
    block(g,cut,k*(9.52+j*1.1),11.47,-3.27,.41,.79,.78,1.26);
    block(g,stone,k*(9.52+j*1.1),12.52,-3.4,.61,.94,.61)
   }
   turret(g,k*19.4,k>0?-2.38:-7,3.95,-4,k>0?16.1:13.5,k>0?8.4:7.12);
   turret(g,k*17.81,-26.5,3.62,-4,k>0?14:17.9,7.62);
   for(const j of [-1,1])block(g,stone,k*21+j*.85,2.2,15.5,1.55,4.42,2.28);
   block(g,cut,k*21,4.36,15.5,3.66,.36,2.54);
   wall(k*21,15.5,3.35,2.32,4.5);
   fireBowl(g,k*4.91,7.18,X+k*4.91,S-7.18);
  }
  install(g,0,-8,39)
 }
 function hall(){
  const shell=joint(null,'Palace · long hall');
  mass(shell,stone,0,6.78,-29.47,19,13.8,.94);wall(0,-29.47,19,.94,14);
  for(const k of [-1,1]){
   mass(shell,stone,k*9,6.78,-18,1,13.8,22);wall(k*9,-18,1,22,14);
   mass(shell,stone,k*5.52,3.38,-7.49,5.86,6.84,.98);wall(k*5.52,-7.49,5.86,.98);
   for(const z of [-22,-25,-28])for(const y of [5,10])windows(shell,k*9.51,y,z,k*PI/2,abs(z)===25)
  }
  mass(shell,stone,0,10.18,-7.5,19,6.76,1);
  block(shell,wood3,0,13.67,-18,19.73,.45,23.04);
  grid(shell,'Timber vault',wood3,1,1,(u,v)=>[19*(u-.5),13.44,-29.5+23*v],true);
  roof(shell,0,13.89,-18,20,23.57,8.25,1.4);
  install(shell,0,-18,18);
  const g=joint(null,'Palace · audience chamber');
  pavingSlabs(g,0,-18.5,17,21,marbleCourt,.012);
  pavingSlabs(g,0,-9.77,3.29,27,royalRug,.039);
  for(const k of [-1,1]){
   block(g,bronze,k*1.663,.043,-9.75,.064,.017,27);
   for(const z of [-10,-15.35,-20.7,-26.05]){
    const x=k*5.67;
    ring(g,cut,x,0,z,.74,.73,.59,12);
    ring(g,basalt,x,.73,z,.455,7.51,.398,12);
    for(const y of [.72,1.01,7.67,8.16])ring(g,bronze,x,y,z,.524,.146,.544,12);
    block(g,vineGold,x,8.55,z,1.01,.69,1.01,1.51);
    wall(x,z,1.13,1.13,9);
    block(g,wood3,k*7.1,9.15,z,3.53,.64,.58);
    if(k>0)block(g,wood3,0,11.9,z,17,.34,.42);
    const a=joint(g,'Gallery tapestry',k*8.35,0,z);a.rotation.y=-k*PI/2;
    block(a,z===-15.35?fleeceMural:stagSilk,0,5.18,0,3.41,7.41,.081);
    block(a,bronze,0,8.92,0,3.78,.14,.15);
    lantern(g,k*5.18,z+.44,2.14)
   }
   block(g,vineGold,k*5.67,9.06,-18,.92,.42,22);
   fireBowl(g,k*3.71,-21.19,X+k*3.71,S+21.19)
  }
  for(const z of [-10,-15.35,-20.7,-26.05])arch(g,0,z,5.16,6.57,.48,.47,cut);
  for(const z of [-12.63,-18,-23.37])royalLamp(g,0,6.67,z,1.69,13.45,12);
  const throne=joint(g,'Royal dais',0,-.08,-22);
  kingsThrone(throne,at(0,seatZ));
  install(g,0,-14,21,48)
 }
 function court(){
  const king=folk.find(a=>a.royal);
  if(king&&(!king.atHighCourt||king.x!==X||king.s!==S-seatZ))
   Object.assign(king,{x:X,s:S-seatZ,homeX:X,homeS:S-seatZ,atHighCourt:true,gaze:0,talking:0})
 }
 function guards(){
  if(folk.some(a=>a.palaceWatch))return;
  for(const [i,x,z] of [[0,-3.46,6.9],[1,3.46,6.9],[2,-3.9,-17.7],[3,3.9,-17.7]]){
   const p=at(x,z),a=actor('Guard');
   castCitizen(a,[3,5,8,12][i]);
   folk.push(Object.assign(a,p,{homeX:p.x,homeS:p.s,civilian:true,palaceWatch:true,placed:true,variant:3,angle:PI,
    role:'Royal guard',roleKa:'სამეფო მცველი',en:i<2?'The king awaits you beyond the arch.':'The banners bear the golden stag of Colchis.',
    lineKa:i<2?'თაღის მიღმა მეფე გელოდება.':'დროშებზე კოლხეთის ოქროს ირემია გამოსახული.'}))
  }
 }
 function route(from,to){
  const x=from.x-X,z=S-from.s;
  if(abs(x)<23.4&&z<17.5&&z> -33){
   const path=walkRoute(from,to,.64)||walkRoute(from,to,.4);
   if(path)return [from,...path];
   if(inside(from.x,from.s))return [from,at(0,-9),at(0,7),to]
  }
  let list=[from];
  if(z>82||abs(x-bridge)>2.54||z<17.5){
   if(z<82)list=pathRoute(from,at(x<0?-82:82,106));
   else if(z>213)list=pathRoute(from,at(road(218),218));
   for(let j=207;j>83;j-=8)if(j<max(107,z))list.push(at(road(j),j));
   list.push(at(bridge,82))
  }
  return [...list,at(bridge,14),to]
 }
 function chart(c,zoom,mini=false){
  c.save();c.translate(X,S);
  if(zoom>=3||mini){
  c.fillStyle='#374046';c.strokeStyle='#e4c88e';c.lineWidth=1.1;
  c.fillRect(-24,-18,48,52);c.strokeRect(-24,-18,48,52);
  c.fillStyle='#b6a483';c.fillRect(7.6,-82,4.8,64);
  c.fillStyle='#80634b';c.fillRect(-19,3,38,18);c.fillRect(-9,7,18,23);c.fillRect(-7.5,-5,15,13);
  for(const k of [-1,1])for(const z of [4,26]){
   c.beginPath();c.arc(k*18.8,z,3.8,0,2*PI);c.fill();c.stroke()
  }
  c.fillStyle='#f4ca7c';c.fillRect(-1.5,24,3,4);
  }
  if(!mini){
   c.translate(0,-10);c.scale(1/zoom,-1/zoom);
   if(zoom>=3){
   c.fillStyle='#eac481';c.strokeStyle='#2e1c16';c.lineWidth=3;
   c.beginPath();c.moveTo(-17,6);for(const [x,y] of [[-20,-15],[-9,-5],[0,-20],[9,-5],[20,-15],[17,6]])c.lineTo(x,y);
   c.closePath();c.fill();c.stroke();
   }
   c.font='bold 34px Kartuli,Georgia,serif';c.textAlign='center';c.lineWidth=6;
   const name=L(pin.en,pin.ka);
   const offset=zoom<3?-108: -38;
   c.strokeText(name,0,offset);c.fillStyle='#ffdf9c';c.fillText(name,0,offset)
  }
  c.restore()
 }
 function build(){
  if(parts.length)return;
  causeway();curtain();keep();hall()
 }
 return {X,S,Y,pin,enclosed,weather,parchment,parts,grade,inside,deck,draw,build,court,guards,route,chart,at}
})();
