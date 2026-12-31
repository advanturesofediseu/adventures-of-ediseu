// The Martvili karst runs in world coordinates. The Kaji tunnels link distant roads.
// Four metre survey squares, centred on the existing road through the rock.
const caverns=(()=>{
 const names=[
 ['Whispering Cave','ჩურჩულის მღვიმე'],['Martvili Depths','მარტვილის სიღრმეები'],
 ['Cave of the Lost Guardians','დაკარგულ მცველთა მღვიმე'],['The Black Hollow','შავი ღრმული'],
 ['Dali’s Crystal Sanctuary','დალის ბროლის სავანე'],['Amirani’s Prison','ამირანის საპყრობილე'],['Cave of the Kajis','ქაჯების მღვიმე']];
 const cells=new Map(),key=(i,j)=>i*100+j,room=(i,j)=>cells.get(key(i,j)),stone=[],lamps=[],secrets=[];
 const at=(x,s)=>x>=155-8&&x<265&&s>385&&s<493?room(Math.round((x-157)/4),Math.round((s-430)/4)):null;
 function band(n,j,a,b){for(let i=a;i<=b;i++)cells.set(key(i,j),{i,j,x:157+i*4,s:430+j*4,n})}
 band(0,-4,0,0);band(0,-3,-1,1);band(0,-3,4,8);
 band(0,-2,-1,10);band(0,-1,-1,11);band(0,0,-1,12);band(0,1,-1,11);band(0,2,-1,10);
 band(0,3,0,1);band(0,3,4,9);band(0,4,0,0);
 for(let j=4;j<=6;j++)band(1,j,7,7);
 for(let j=7;j<=13;j++)band(1,j,j===13?7:j===7?6:5,j===13?10:j===7?9:11);
 band(1,10,12,14);
 for(let j=7;j<=12;j++)band(2,j,j===7||j===12?16:15,j===12?17:19);
 for(let j=2;j<=6;j++)band(2,j,17,17);
 for(let j=-2;j<=1;j++)band(3,j,16,19);
 band(3,0,13,15);band(3,0,20,22);
 for(let j=-3;j>=-6;j--)band(5,j,17,17);
 for(let j=-7;j>=-10;j--)band(5,j,j===-10?16:14,j===-10?18:20);
 for(let j=-1;j<=7;j++)band(4,j,j<1?23:22,j>5?24:25);
 band(4,7,20,21);
 // The southern branch from Whispering Cave. Both footpaths skirt the pool.
 if(typeof kajiPass!=='undefined'){
  band(6,-4,5,7);band(6,-5,5,7);
  for(let j=-6;j>=-8;j--)band(6,j,3,9);
  for(let j=-9;j>=-10;j--){band(6,j,4,4);band(6,j,6,6);band(6,j,8,8)}
 }
 const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t));
 function mix(x,s){
  if(!at(x,s))return 0;
  if(x>178&&x<184&&s<394)return smooth((s-388)/6);
  return x>163?1:Math.max(smooth((x-159)/4),smooth((18-Math.abs(s-430))/6))
 }
 function reserve(x,s){
  if(x<147||x>264||s<384||s>490)return false;
  for(let i=-4;i<=4;i+=4)for(let j=-4;j<=4;j+=4)if(at(x+i,s+j))return true;
  return false
 }
 const pools=[{x:184,s:425,w:8,h:4.6,y:14.82},{x:189,s:471,w:10,h:8.6,y:14.82}];
 if(typeof kajiPass!=='undefined')pools.push({x:181,s:401.8,w:4.2,h:3.65,y:14.82});
 const radius=(x,s,q)=>Math.hypot((x-q.x)/q.w,(s-q.s)/q.h);
 const water=p=>at(p.x,p.s)&&p.x<201?pools.find(q=>radius(p.x,p.s,q)<1.04):null;
 function bed(x,s){
  const d=Math.abs(s-430),east=.64*smooth((x-233)/14)+.36*smooth((x-239)/2.3),prison=smooth((421-s)/15)*smooth((x-203)/7);
  let y=15.1+east*6.6-prison*4.8+smooth((x-163)/10)*(.22*sin(x*.45+s*.69)+.17*sin(s*1.3-x*.34)+.15*cos(.93*x));
  for(const q of pools)y-=smooth((1.1-radius(x,s,q))*1.54)*(q.w===10?3.95:1.63);
  return y-10.5*smooth((x-204)/5)*smooth((220-x)/5)*smooth((d-1.4)/2.5)*smooth((448-s)/6)*smooth((s-413)/5)
 }
 function grade(x,s,y){
  if(x<146||x>266||s<383||s>492)return y;
  let weight=at(x,s)?1:0;
  if(!weight){
   const i=Math.round((x-157)/4),j=Math.round((s-430)/4);
   for(let a=i-2;a<=i+2;a++)for(let b=j-2;b<=j+2;b++){
    const t=room(a,b);if(!t)continue;
    weight=Math.max(weight,smooth((6-Math.max(0,Math.abs(x-t.x)-2,Math.abs(s-t.s)-2))/5))
   }
  }
  // Keep the original heights under the Martvili houses.
  weight*=1-smooth((s-447)/5)*smooth((159-x)/6);
  return weight?y+(bed(x,s)-y)*weight:y
 }
 const domes=[[182,430,26,14,15],[190,471,15,14,11],[225,469,11,13,7],[251,445,11,17,12],[226,396,14,10,15],[226,429,10,9,5]];
 if(typeof kajiPass!=='undefined')domes.push([181,402,15,9,9]);
 function vault(x,s){
  let h=0;
  for(const [a,b,w,d,r] of domes)h=Math.max(h,r*Math.sqrt(Math.max(0,1-((x-a)/w)**2-((s-b)/d)**2)));
  return bed(x,s)+5.65+h+.75*sin(.59*x+.34*s)+.58*cos(1.26*s-x*.51)+.32*sin(x*2.7+s*1.7)
 }
 // A separate random stream keeps the surrounding world and spawns stable.
 let seed=21499;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const sites=[[166,426,1.2],[171,435,1.45],[178,432.9,.82],[188,437,1.4],[196,426,1.05],[199,434,.77],[183,466,1.28],[195,477,1.38],[228,433,.88],[247,443,1.2],[218,397,1.12],[232,394,1.26]];
 const finds=[
 [174,423,'A soaked journal · “We followed the river through the falling water.”','სველი დღიური · „ჩანჩქერის მიღმა მდინარეს გავყევით.“'],
 [185,479,'A boatman’s chart · The tombs lie east of the lake.','მენავის რუკა · სამარხები ტბის აღმოსავლეთითაა.'],
 [224,475,'Burial tablet · “We stood watch until the iron sang.”','სამარხის წარწერა · „ვდარაჯობდით, სანამ რკინა არ ამღერდა.“'],
 [231,425,'A blind guardian’s note · “Climb toward the blue stones.”','ბრმა მცველის ჩანაწერი · „ლურჯ ქვებთან ადი.“'],
 [255,450,'Offering to Dali · A silver ibex, worn smooth by many hands.','ძღვენი დალის · ხელით გაპრიალებული ვერცხლის ჯიხვი.'],
 [225,391,'An iron seal · “He hears us through the mountain.”','რკინის ბეჭედი · „მას მთის იქითაც ესმის ჩვენი.“']];
 const curtains=[[185,445,3.9,5.6],[197,438,2.3,10],[192,482,3,7]];
 function build(){
  if(stone.length)return;
  const first=barriers.length;
  const groups=new Map(),m=rockFace,calcite=fieldMaterial('quarry',0xb8c8bb),moss=fieldMaterial('quarry',0x667151);
  const bronzeAge=paint(0x95744a,.3),iron=paint(0x49484a,.32),ivory=paint(0xcab999),glow=paint(0x62ffe4,.9);
  function group(x,s,fine=false){
   const i=Math.floor(x/16),j=Math.floor(s/16),k=(i*40+j)*2+Number(fine);
   if(!groups.has(k))groups.set(k,{x:i*16+8,s:j*16+8,fine,g:joint(null,'Martvili · karst')});
   return groups.get(k).g
  }
  function fang(g,x,s,y,h,w,mat=m){
   const lean=(rand()-.5)*w,phase=rand()*6;
   form(g,'Fluted limestone',mat,[[0,1.38],[.16,.94],[.51,.53],[.84,.22],[1,.014]].map(([v,r])=>[y+v*h,w*r,w*r*.84,-s+v*w*.17,x+v*lean]),w>.55?11:6,(p,a,j,u)=>{
    const f=.81+.18*sin(5*a+phase)+.12*cos(3*a+j*.9);
    p[0]=x+(p[0]-x)*f;p[2]=-s+(p[2]+s)*f;p[3]=u*w*1.7;p[4]=p[1]*.31
   })
  }
  function boulder(g,x,s,y,w,h,d,mat=m){
   oval3(g,'Karst',mat,x,y,-s,w,h,d,8,5,(p,a,j,u)=>{
    const f=.95+.17*sin(a*3+j*.55+x)+.085*cos(a*5+s);
    p[0]=x+(p[0]-x)*f+(p[1]-y)*.16;p[2]=-s+(p[2]+s)*f;p[3]=u*w;p[4]=p[1]*.3
   })
  }
  for(const {x,s,i,j,n} of cells.values()){
   const g=group(x,s),detail=group(x,s,true);
   grid(g,'Vault',m,4,4,(u,v)=>{
    const a=x-2+4*u,b=s-2+4*v;
    return [a,vault(a,b),-b,a*.29,b*.29]
   });
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    if(room(i+dx,j+dz)||n===6&&i===6&&j===-10&&dz===-1||i===0&&j*dz===4)continue;
    const a=x+dx*2,b=s+dz*2,bridge=j===0&&i>=13&&i<=15;
    boundary(a+dx*.86,b+dz*.86,dx?1.8:4,dz?1.8:4,bridge?.6:24);
    // Wings overlap adjacent facets, with a vertical skirt down to the hillside.
    if(bridge){
     // Above the ledge, the chamber widens. The rail collider only
     // guards the fall, leaving the opposite cliff visible across the gulf.
     for(let side of [-1,1]){
      const A=x+side*2;
      if(i===13&&side<0||i===15&&side>0)
       grid(g,'Chasm return',m,5,8,(u,v)=>[A,2+v*21,-s-dz*(1.85+u*5),u,v*4])
     }
     grid(g,'Ravine',m,5,9,(u,v)=>[x+4.2*(u-.5),2+23*v,-s-dz*(6.4+.38*sin(19*v+u*5)),u,v*4]);
     grid(g,'Rock lip',m,6,6,(u,v)=>[x+4*(u-.5),vault(x+4*(u-.5),s+2*dz)+v*2,-s-dz*(2+4.9*v),u,v]);
     for(let k=0;k<3;k++)fang(g,x+k-1,s+dz*5,5,3+rand()*5,.53);
     continue
    }
    grid(g,'Fault',m,6,9,(u,v)=>{
     const l=(u-.5)*4.85,X=a+l*dz,S=b-l*dx,H=vault(X,S)+1.25;
     const out=.06+.39*sin(X*2.5+S*2.1+v*9)+.23*cos(v*26+X-S)+v*v*.38;
     return [X+out*dx,H-(H-bed(X,S)+6)*v,-S-out*dz,(X+S)*.32,v*4]
    });
    boulder(g,a+dx*1.1,b+dz*1.1,bed(a,b)+1.3,dx?1.75:3.1,4.6+rand()*2,dz?1.75:3.1);
    for(let k=0;k<3;k++){
     const l=rand()*4-2,X=a+l*dz,S=b-l*dx;
     if(k===1){
      const y=bed(X,S),height=vault(X,S)-y;
      boulder(g,X,S,y+height*.58,.68+rand()*.31,height*.53,.76,k%2?m:calcite);
     }
     fang(g,X-dx*.35,S-dz*.35,bed(X,S)-.55,1+rand()*3,.24+rand()*.35,k%3?m:moss);
     if(k<2)rod(detail,'Root',bark3,[X,vault(X,S)+.3,-S],[X-dx*.52,vault(X,S)-1-rand()*2,-S+dz*.45],.056,.008,5)
    }
   }
   const H=vault(x,s)-bed(x,s);
   for(let k=0;k<5;k++){
    const a=x+rand()*4-2,b=s+rand()*4-2,scale=k===0?.95:.22+rand()*.36;
    fang(k<3?g:detail,a,b,vault(a,b)+.66,-Math.max(.9,Math.min(H-(n===6?4:3),scale*H*(.18+.5*rand())+.65)),scale*(.25+rand()*.59),k%3?m:calcite)
   }
   for(let k=0;k<4;k++){
    const a=x+rand()*4-2,b=s+rand()*4-2,w=.07+rand()*.27;
    boulder(detail,a,b,bed(a,b)-.05,w,w*.57,w*.66,k%2?m:moss)
   }
  }
  for(const [x,s] of [[164,427],[172,424],[169,436],[177,434],[182,422],[190,436],[186,440],[195,431],[182,472],[193,476],[184,463],[222,401]]){
   const g=group(x,s);
   for(let i=0;i<16;i++){
    const a=x+sin(i*2.4)*rand()*1.45,b=s+cos(i*2.4)*rand()*1.38;
    const w=.12+.28*rand();
    fang(g,a,b,bed(a,b)-.29,.46+rand()*1.91,w,i%4?calcite:moss)
   }
  }
  for(const [x,s,r] of sites){
   const g=group(x,s),y=bed(x,s),h=vault(x,s)-y+2;
   boundary(x,s,1.9*r,1.9*r,h);
   fang(g,x,s,y-1,h,r*1.43);fang(g,x,s,y+h-1,-h,r*1.6,calcite);
   for(let k=0;k<14;k++){
    const a=x+cos(k*2.4)*r*1.14,b=s+sin(k*2.4)*r*1.15;
    fang(g,a,b,bed(a,b)-.6,1+rand()*3,r*(.14+.27*rand()),k%2?calcite:moss)
   }
  }
  for(const q of pools){
   const g=group(q.x,q.s);
   grid(g,'Underground spring',ink('ocean',0,0,127,127),36,5,(u,v)=>{
    const a=2*pi*u;
    return [q.x+cos(a)*q.w*v*1.17,q.y,-q.s+sin(a)*q.h*v*1.17,.5+.48*v*cos(a),.5+.48*v*sin(a)]
   })
  }
  for(const [x,s,w,h] of curtains){
   const g=group(x,s);
   for(let j=0;j<9;j++){
    const start=(j-4)*w/9,width=w/9*(1+rand()*.63);
    grid(g,'Veil',ink('falling',0,0,127,127),4,10,(u,v)=>[x+(start+width*(u-.5))*(.79+.28*v)+.13*sin(6*v+j),15+(h+1.4)*(1-v)-.43*v,-s+.14*sin(u*7+j)+.47*v*v+.16*sin(j*5),u,v])
   }
   for(let j=0;j<12;j++)boulder(g,x+w*(rand()-.5),s+.15,14.99,.34,.19,.31,calcite)
  }
  // The western shore feeds the concealed lake.
  grid(group(186,451),'Rill',ink('falling',0,0,127,127),5,30,(u,v)=>{
   const s=444+v*22,x=185+sin(v*7)*.51+(u-.5)*1.87+v*2;
   return [x,Math.max(14.83,bed(x,s)+.071),-s,u,v]
  });
  for(let i=0;i<3;i++){
   const x=209+i*4;
   boulder(group(x,430),x,430,13.64,3.15,1.21,2.08);
  }
  for(let i=0;i<34;i++){
   const x=247+rand()*11,s=434+rand()*20;
   if(Math.abs(x-252)<2||Math.abs(s-450)<1.6)continue;
   fang(group(x,s),x,s,bed(x,s)-.39,1+rand()*3,.19+rand()*.42,paint(i%2?0x6cdace:0x7caccb,.88))
  }
  for(let i=0;i<6;i++){
   const x=i%2?231:220,s=461+Math.floor(i/2)*5,g=group(x,s),y=bed(x,s);
   block3(g,'Sarcophagus',stone3,x,y+.28,-s,1.3,1,2.8,.81);
   block3(g,'Lid',calcite,x,y+.89,-s,1.46,.22,2.94).rotation.y=.06*i;
   boundary(x,s,1.42,2.88,1.2);
   if(i<3){
    oval3(g,'Broken guardian',stone3,x,y+1.8,-s,.44,.91,.33);
    oval3(g,'Stone head',stone3,x+.69,y+.26,-s,.3,.38,.32)
   }
  }
  for(let i=0;i<2;i++){
   const g=group(225,390),x=221+i*8;
   block3(g,'Portal jamb',stone3,x,13.7,-389,1,7,1);
   for(let j=0;j<24;j++){
    const t=j/23,X=x+(i?-1:1)*t*5,Y=16.8-3.6*t-1.3*sin(pi*t);
    grid(g,'Chain',iron,9,4,(u,v)=>{
     const a=2*pi*u,b=2*pi*v,w=.135+.037*cos(b),z=.037*sin(b);
     return [X+w*cos(a)+z,Y+w*1.52*sin(a),-390.1+(j%2?w*cos(a):z)]
    })
   }
  }
  block3(group(225,390),'Sealed basalt door',iron,225,13.42,-388.92,7.47,6.7,.75);
  for(const [n,[x,s]] of finds.entries()){
   const y=bed(x,s),g=group(x,s,true);
   block3(g,'Votive altar',stone3,x,y+.17,-s,.91,.82,.64,.78);
   block3(g,'Manuscript',ivory,x,y+.605,-s,.45,.026,.32);
   secrets.push({x,s,y:y+.66,n});
   for(const side of [-1,1])rod(g,'Scroll',bronzeAge,[x+side*.214,y+.63,-s-.2],[x+side*.214,y+.63,-s+.2],.042);
   for(let j=0;j<12;j++){
    const X=x+sin(j*2.4)*(1+rand()),S=s+cos(j*2.4)*1.28,Y=bed(X,S);
    rod(g,'Gill',moss,[X,Y-.13,-S],[X,Y+.19,-S],.034,.02,5);
    oval3(g,'Foxfire',glow,X,Y+.2,-S,.11,.062,.11,6,3)
   }
   if(n===0||n===3){
    for(let j=0;j<7;j++){
     const X=x+1+j*.12,Y=bed(X,s);
     rod(g,'Ribs',ivory,[X,Y+.09,-s+.32],[X+.05,Y+.21,-s-.05],.024)
    }
    rod(g,'Broken blade',iron,[x+.6,y+.12,-s-.62],[x+1.31,y+.22,-s-.39],.064,.024);
    rod(g,'Crossguard',bronzeAge,[x+.57,y+.16,-s-.77],[x+.49,y+.16,-s-.41],.036);
    block3(g,'Expedition chest',wood3,x-1.3,y+.19,-s,1,.62,.61)
   }
  }
  for(let i=first;i<barriers.length;i++)barriers[i].karst=true;
  if(typeof kajiPass!=='undefined')kajiPass.build(bed);
  // Only the outcrop and the two mouths matter across the valley. Build
  // an inexpensive common shell with no interior props for distant views.
  for(const {x,s,i,j,n} of cells.values()){
   const groupX=Math.floor(x/16),groupS=Math.floor(s/16);
   const batch=groups.get(2*(groupX*40+groupS));
   const g=batch.shell??=joint(null,'Limestone ridge');
   grid(g,'Crest',m,2,2,(u,v)=>{
    const a=x-2+4*u,b=s-2+4*v;
    return [a,vault(a,b),-b,a*.29,b*.29]
   });
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    if(room(i+dx,j+dz)||n===6&&i===6&&j===-10&&dz===-1||i===0&&j*dz===4)continue;
    grid(g,'Cliff',m,2,2,(u,v)=>{
     const a=x+dx*2+dz*(u-.5)*4,b=s+dz*2-dx*(u-.5)*4;
     const y=vault(a,b),k=v*(1.3+sin(a*.37+b*.65));
     return [a+k*dx,y+(bed(a,b)-y-7)*v,-b-k*dz,u,v*4]
    })
   }
  }
  for(const b of groups.values()){
   if(b.shell){
    b.shell=bakeScenery(b.shell);b.shell.updateMatrixWorld(true);
    for(const mesh of b.shell.children)mesh.userData.staticArchitecture=mesh.userData.cullRigid=true
   }
   b.g=bakeScenery(b.g);b.g.updateMatrixWorld(true);
   for(const child of b.g.children)child.userData.staticArchitecture=child.userData.cullRigid=true;
   stone.push(b)
  }
 }
 let roost=null,current=-1,discovered=0,visited=0,started=false,adapt=0,bats=-10,nextDrop=0,nextCall=0,nextClink=0;
 function deep(){return caveMix>.97&&viewX>174&&!!at(viewX,viewS)}
 // Rebuild visibility only on a survey square crossing. Cast a fan from
 // the centre and corners, keeping one batch of margin at occluding edges.
 let visibleFrom;
 function sight(q){
  if(!q||visibleFrom===q)return;
  visibleFrom=q;
  const seen=new Set();
  for(const dx of [-1.75,1.75])for(const ds of [-1.75,1.75])for(let k=0;k<132;k++){
   const a=k*pi/66,X=cos(a),S=sin(a);
   for(let t=0;t<91;t+=1.7){
    const v=at(q.x+dx+t*X,q.s+ds+t*S);if(!v)break;
    seen.add(v)
   }
  }
  for(const b of stone){
   b.lit=false;
   for(const v of seen)if(Math.abs(v.x-b.x)<14&&Math.abs(v.s-b.s)<14){b.lit=true;break}
  }
 }
 function draw(){
  if(typeof kajiPass!=='undefined')kajiPass.draw();
  if(viewX< -66||viewX>475||viewS<182||viewS>707)return;
  const enclosed=deep(),fov=W/(2*F),edge=13*Math.hypot(1,fov);
  if(enclosed)sight(at(viewX,viewS));
  function visible(b,end){
   const x=b.x-viewX,s=b.s-viewS,d=x*V+s*U;
   return d> -13&&d<end&&Math.abs(x*U-s*V)<d*fov+edge
  }
  for(const b of stone){
   if(enclosed&&!b.lit||!visible(b,b.fine?(opts.quality<2?17:30):enclosed?85:215))continue;
   const range=(viewX-b.x)**2+(viewS-b.s)**2;
   drawTree(!caveMix&&b.shell&&range>(opts.quality<2?61:92)**2?b.shell:b.g)
  }
  if(enclosed)for(let i=37;i<=44;i++)for(let j=30;j<=36;j++){
   const c=terrainChunks[j*51+i];if(!c||!visible(c,85))continue;
   if(!stone.some(b=>b.lit&&Math.abs(b.x-c.x)<=16&&Math.abs(b.s-c.s)<=16))continue;
   if(c.load)c.load();drawGeometry(c.mesh,false,0)
  }
 }
 function narrow(p){return at(p.x,p.s)&&!room(at(p.x,p.s).i-1,at(p.x,p.s).j)&&!room(at(p.x,p.s).i+1,at(p.x,p.s).j)}
 // The ledge to the sanctuary uses the regular hand-over-hand animation.
 function climb(p,x,z){
  if(p.mounted||p.traverse||p.attack||p.guard||p.dodge||x<.3||Math.abs(z)>x||p.x<237.8||p.x>=239.1||!at(p.x,p.s))return false;
  const tx=241.65,ts=p.s;
  if(!at(tx,ts)||!freeLine(p,{x:tx,s:ts},.32))return false;
  const y=floorLevel(p.x,p.s),h=floorLevel(tx,ts);
  p.angle=-pi/2;p.traverse={kind:'climb',x:p.x,s:p.s,tx,ts,y,y0:y,h,t:0,time:1.35,edge:.67,arc:0,pulled:true,to:null};
  return true
 }
 function step(p,x,z){
  if(!at(p.x,p.s)||p.mounted||p.flight||p.freshWater)return 1;
  return narrow(p)?.6:bed(p.x+x,p.s+z)-bed(p.x,p.s)>.04?.7:1
 }
 function gate(p,ox,os){
  if(!at(p.x,p.s)||at(ox,os))return;
  p.x=ox;p.s=os;p.speed=0;
  if(p.mounted&&!p.flight&&(p===player||p===saba))whistleHorse(p,p===player?horseState:companionMount,true);
  else if(p===horseState||p===companionMount)haltCall(p)
 }
 function tick(p,dt){
  const q=p.eagle?null:at(p.x,p.s);
  if(!q&&current<0&&!adapt)return;
  readSurvey()
  adapt=clamp(adapt+(q?.54:-1.8)*dt,0,1);
  if(!q){current=-1;roost=null;return}
  if(p.speed>1.1&&now>nextClink&&opts.sound&&ac){
   nextClink=now+.6+Math.random()*.48;
   noise(.054,.044,3600);tone(1590,.063,.013,'sine',1170)
  }
  if(current!==q.n){
   const fresh=!(visited&1<<q.n);
   current=q.n;visited|=1<<current;
   if(fresh)storage.set('martviliSurvey',[visited,discovered]);
   if(fresh||current===0)announce(L(...names[current]));
   if(current===0||current===3){bats=now;roost={x:p.x,s:p.s,a:p.angle};effect('wings',.24,.83)}
  }
  if(horseState&&!p.mounted&&horseState.state==='coming')haltCall(horseState);
  for(const f of secrets)if(Math.abs(p.x-f.x)<1.65&&Math.abs(p.s-f.s)<1.65){
   if(!(discovered&1<<f.n)){
    discovered|=1<<f.n;storage.set('martviliSurvey',[visited,discovered]);
    const a=finds[f.n];announce(L(a[2],a[3]),5.6);effect('treasure',.19,.66)
   }
  }
  if(opts.sound&&ac&&begun){
   if(now>nextDrop){
    nextDrop=now+.82+Math.random()*3.8;
    if(Math.random()<.35)noise(.086,.065,1050);
    else tone(680+Math.random()*280,.21,.058,'sine',1280,.006)
   }
   if(now>nextCall){
    nextCall=now+12+Math.random()*16;
    noise(2.8,.046,184);if(current===3||current===5)effect('caw1',.105,.39)
   }
  }
 }
 function echo(src,output){
  if(!caveMix||!ac?.createDelay||!src||!opts.sound||mode!=='play')return;
  output??=ac.destination;
  const tap=ac.createDelay(.5),gain=ac.createGain(),tap2=ac.createDelay(.5),trail=ac.createGain();
  tap.delayTime.value=current===0?.167:.246;tap2.delayTime.value=.22;
  gain.gain.value=.29*caveMix;trail.gain.value=.46;
  src.connect(tap);tap.connect(gain);gain.connect(output);gain.connect(tap2);tap2.connect(trail);trail.connect(output)
 }
 function speech(a){
  if(!caveMix||ac?.state!=='running'||!ac.createMediaElementSource)return;
  try{const s=ac.createMediaElementSource(a);s.connect(ac.destination);echo(s)}catch{}
 }
 function readSurvey(){
  if(!started){started=true;[visited,discovered]=storage.get('martviliSurvey',[0,0])}
 }
 function chart(c){
  readSurvey();
  if(!visited)return;
  c.save();c.fillStyle='#102225';c.strokeStyle='#ac9970';c.lineWidth=1.35;
  for(const t of cells.values())if(visited&1<<t.n)c.strokeRect(t.x-2,t.s-2,4,4);
  for(const t of cells.values())if(visited&1<<t.n)c.fillRect(t.x-2.24,t.s-2.24,4.48,4.48);
  for(const q of pools)if(visited&1<<at(q.x,q.s).n){
   c.beginPath();c.ellipse(q.x,q.s,q.w,q.h,0,0,7);c.fillStyle='#397979';c.fill()
  }
  c.fillStyle='#ffe4a4';
  for(const t of secrets)if(discovered&1<<t.n)c.fillRect(t.x-1,t.s-1,2,2);
  if(visited&64&&typeof kajiPass!=='undefined')for(const a of kajiPass.routes){
   c.fillStyle=a.color;c.fillRect(a.x-1.4,a.s-1,2.8,2)
  }
  c.restore()
 }
 function armed(a){return a&&!a.traverse&&!a.eagle&&!a.mounted&&!a.freshWater&&!a.swimming&&mode==='play'&&mix(a.x,a.s)>.19}
 function grip(a,r){
  if(!caveMix||a!==player&&a!==saba||!armed(a)||a.attack||a.guard||a.shot||a.dodge||a.flight||a.traverse)return;
  const l=r.arms[1];l.shoulder.rotation.set(-.61+.06*sin(a.phase),0,.42);l.elbow.rotation.set(-1.25,0,0);
  if(narrow(a))r.torso.rotation.y=.29
 }
 function torch(a,r,hand=null){
  if(!caveMix||a!==player&&a!==saba||!armed(a))return;
  const i=+(a!==player);
  if(!lamps[i]){
   const g=joint(null,'Pine torch');
   rod(g,'Pine',bark3,[0,-.24,0],[0,.39,0],.021,.034);
   rod(g,'Pitch',blackIron,[0,.31,0],[0,.48,0],.047,.066);
   for(let j=0;j<3;j++)rod(g,'Flame',paint([0xff7421,0xffca54,0xffed9d][j],1),[0,.46,j*.028],[.042-j*.038,.76-j*.065,.03],.077-j*.015,.006,6);
   lamps[i]=g
  }
  const g=lamps[i];g.position.setFromMatrixPosition(hand||r.arms[1].hand.matrixWorld);
  g.rotation.z=.075*sin(now*9);g.scale.y=1+.035*sin(19*now);g.updateMatrixWorld(true);drawTree(g,true);g.userData.last=now
 }
 function overlay(){
  if(!caveMix||mode!=='play')return;
  ctx.save();ctx.globalAlpha=caveMix;
  function project(x,y,s){
   const a=x-viewX,b=s-viewS,d=a*V+b*U;
   if(d<.55||d>48)return;
   const k=F/d,X=W*.5+(a*U-b*V)*k,Y=cam.hz+(cam.y-y)*k;
   if(X<0||X>W||Y<0||Y>H||!gpu&&depth[(Y|0)*W+(X|0)]>1/(d-.23))return;
   return [X,Y,k]
  }
  for(const g of lamps){
   if(!g||g.userData.last!==now)continue;
   const p=project(g.position.x,g.position.y+.58,-g.position.z);if(!p)continue;
   const [x,y,k]=p,r=k*.51,b=ctx.createRadialGradient(x,y,0,x,y,r);
   b.addColorStop(0,'#fff3ad');b.addColorStop(.16,'#ff9b408a');b.addColorStop(1,'#ff6a1800');
   ctx.fillStyle=b;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  for(const f of secrets){
   if(Math.hypot(player.x-f.x,player.s-f.s)>4.5)continue;
   const p=project(f.x,f.y+.2,f.s);if(!p)continue;
   ctx.textAlign='center';ctx.font='bold '+Math.max(12,W*.012)+'px serif';ctx.fillStyle='#f5d598';
   ctx.fillText(['ႨႰႫႨ','ႼႷႠႪႨ','ႫႺႥႤႪႨ','ႶႠႫႤ','ႣႠႪႨ','ႠႫႨႰႠႬႨ'][f.n],p[0],p[1])
  }
  for(let i=0;i<(opts.quality<2?45:97);i++){
   const p=project(viewX+sin(i*94+.14*now)*7,cam.y+3.1-((i*17.7+now*(i%8?.13:3.8))%6.2),viewS+cos(i*4.36+.07*now)*7);
   if(p){ctx.fillStyle=i%8?'#bde2cb54':'#e5fffa75';ctx.fillRect(p[0],p[1],1.3,i%8?1.3:p[2]*.13)}
  }
  // Anchor the flock to the entry point, visible only in the travel direction.
  const t=now-bats;
  if(roost&&t>=0&&t<2.5)for(let i=0;i<9;i++){
   const d=6.7-t*3+i*.28,side=1.5*sin(7*i+t*1.5);
   const p=project(roost.x-d*sin(roost.a)+side*cos(roost.a),bed(roost.x,roost.s)+2.8+.42*sin(i+t*3),roost.s+d*cos(roost.a)+side*sin(roost.a));
   if(!p)continue;
   const [x,y]=p,k=.124*p[2];
   ctx.fillStyle='#090e10';ctx.beginPath();ctx.moveTo(x-k,y-k*sin(now*24+i));ctx.lineTo(x,y);ctx.lineTo(x+k,y-k*cos(now*24+i));ctx.lineTo(x,y+k*.54);ctx.fill()
  }
  ctx.restore()
 }
 function uniforms(gl,u){
  if(!caveMix){gl.uniform4f(u.grotto,0,0,0,0);return}
  const a=armed(player),b=armed(saba);
  gl.uniform4f(u.grotto,caveMix,.74+adapt*.26,a?1+.082*sin(now*19):0,b?1:0);
  if(caveMix)gl.uniform4f(u.brands,player.x,player.s,saba?.x||0,saba?.s||0)
 }
 return {climb,armed,grade,build,draw,deep,at,mix,reserve,water,step,gate,tick,chart,echo,speech,grip,torch,overlay,uniforms,
  label(x,s){const q=at(x,s);return q&&L(...names[q.n])},
  stream(x,s){return mix(x,s)*(.038+.24*(1-smooth(Math.min(...curtains.map(([a,b])=>Math.hypot(x-a,s-b)))/18)))},
  cells,stone,finds,pools,sites,names,
  survey(){readSurvey();return {visited,discovered}}}
})();
