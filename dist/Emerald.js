// Emerald Valley. One survey supplies both renderers, walking, roads and maps.
// North is +s. The existing pass ends at 2360 / 524.
const emerald=(()=>{
 const {sin,cos,PI,abs,min,max,floor,round,hypot,sqrt}=Math, tau=PI*2;
 const smooth=t=>{t=max(0,min(1,t));return t*t*(3-2*t)};
 const blend=(a,b,k)=>a+(b-a)*k;
 let rng=94603;
 const rand4=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
 const frame=(x,s,y,yaw=0)=>({x,s,y,yaw,c:cos(yaw),v:sin(yaw)});
 const at=(h,u,z)=>({x:h.x+h.c*u+h.v*z,s:h.s+h.v*u-h.c*z});
 const pins=[
  {id:'emerald',x:2536,s:524,en:'Emerald Valley',ka:'ზურმუხტის ხეობა'},
  {id:'walnut',x:2563,s:539,en:'The Blue Door',ka:'ლურჯი კარი'},
  {id:'veil',x:2510,s:854,en:'Silver Veil Falls',ka:'ვერცხლის ჩანჩქერი'},
  {id:'orchard',x:2472,s:282,en:'Pear Orchard',ka:'მსხლის ბაღი'},
  {id:'eastTower',x:2656,s:688,en:'East Watch',ka:'აღმოსავლეთის კოშკი'}
 ];
 landmarks.push(...pins);
 const bridges=[{x:2536,s:524,y:13.3,rise:1.65,w:6},{x:2552,s:728,y:14.2,rise:.62,w:4.8},{x:2516,s:308,y:12.3,rise:.55,w:4.8}];
 const level=s=>9.7+(s-524)*.0045;
 function river(s){
  let x=2530+24*sin((s-510)*.019)+10*sin((s-465)*.046)+7*sin(s*.067);
  for(const b of bridges)if(abs(s-b.s)<77)x=blend(b.x,x,smooth((abs(s-b.s)-14)/63));
  return blend(x,2544,smooth((s-805)/55))
 }
 const width=s=>7.3+1.05*cos(s*.048)+.57*sin(s*.12)+8*smooth((s-823)/41);
 function deck(x,s){
  for(const b of bridges)if(abs(s-b.s)<=b.w/2&&abs(x-b.x)<=16)return b.y+b.rise*(1-((x-b.x)/16)**2);
  return null
 }
 const wet=(x,s)=>s>54&&s<907&&abs(x-river(s))<width(s)+3&&deck(x,s)==null&&terrainLevel(x,s)<level(s)-.028;
 const roads=[],nodes=new Map(),bins=new Map();
 function node(x,s,y){
  const k=x+'/'+s;
  if(!nodes.has(k))nodes.set(k,{x,s,y,edges:[]});
  return nodes.get(k)
 }
 function lane(w,rows,spur=false){
  const pts=[];
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i],pre=rows[max(i-2,0)],post=rows[min(i+1,rows.length-1)];
   const n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/4);
   for(let j=0;j<n;j++){
    const t=j/n,f=k=>blend(a[k],b[k],t)+(spur?0:.5*t*(1-t)*((1-t)*(2*a[k]-pre[k]-b[k])+t*(2*b[k]-a[k]-post[k])));
    pts.push(node(f(0),f(1),f(2)))
   }
  }
  pts.push(node(...rows.at(-1)));roads.push({pts,w,spur});
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i];a.edges.push(b);b.edges.push(a);
   const dx=b.x-a.x,ds=b.s-a.s,seg={a,dx,ds,dy:b.y-a.y,inv:1/(dx*dx+ds*ds)};
   for(let j=floor((a.s-24)/32);j<=floor((a.s+24)/32);j++)for(let k=floor((a.x-24)/32);k<=floor((a.x+24)/32);k++){
    const key=k+j*128;if(!bins.has(key))bins.set(key,[]);bins.get(key).push(seg)
   }
   // Paint the same GPU / software atlas as the royal highway.
   const mx=floor((a.x-1152)*1.25),ms=floor((a.s-96)*1.25);
   for(let v=ms-10;v<=ms+10;v++)for(let u=mx-10;u<=mx+10;u++){
    const x=(u+.5)/1.25+1152,s=(v+.5)/1.25+96;
    const f=max(0,min(1,((x-a.x)*dx+(s-a.s)*ds)*seg.inv));
    const d=hypot(x-a.x-f*dx,s-a.s-f*ds);
    if(d>w/2+1)continue;
    const k=u+v*2048;
    highroad.mask[k]=max(highroad.mask[k],round((spur?203:248)*smooth((w/2+.67+.18*sin(x*3+s)+.15*cos(4*s-x)-d)/1.25)))
   }
  }
 }
 const west=[2492,524,15],east=[2580,524,15],wN=[2496,728,17],eN=[2600,728,17],wS=[2468,308,15],eS=[2584,308,16];
 lane(5.6,[[2360,524,16],[2392,529,20],[2426,510,24],[2458,506,20],west,[2516,524,13.3],[2536,524,13.3],[2556,524,13.3],east]);
 lane(4.1,[wN,[2532,728,14.2],[2552,728,14.2],[2572,728,14.2],eN]);
 lane(4.1,[wS,[2496,308,12.3],[2516,308,12.3],[2536,308,12.3],eS]);
 lane(4.6,[[2460,173,20],[2484,226,17],[2472,282,15],wS,[2460,348,17],[2475,400,18],[2464,454,19],west,[2488,572,17],[2465,620,19],[2476,670,17],wN,[2484,780,18],[2494,820,17],[2510,854,16]]);
 lane(4.1,[[2592,193,21],[2604,250,19],eS,[2612,373,19],[2590,429,17],[2600,477,16],east,[2590,558,16],[2612,614,19],[2598,669,18],eN,[2624,770,21],[2610,810,20]]);
 lane(3.4,[[2598,669,18],[2630,654,22],[2656,688,29],[2633,708,24],eN]);
 // House coordinates give the centre of the threshold. The positive local Z
 // axis points out to the garden. A separate ramp leads to each front door.
 const lots=[
  [2564,544,14.1,-.14,0,[2556,524,13.3]],[2614,542,20,-1.08,2,east],
  [2622,581,22,-1.31,1,[2590,558,16]],[2647,622,25,-1.52,3,[2612,614,19]],
  [2454,551,21,1.15,1,west],[2449,586,24,1.72,2,[2488,572,17]],
  [2433,631,25,1.2,3,[2465,620,19]],[2442,678,23,1.43,0,[2476,670,17]],
  [2465,749,22,1.06,2,wN],[2635,751,24,-1.18,0,eN],
  [2438,399,24,1.62,0,[2475,400,18]],[2430,327,20,1.18,1,wS],
  [2438,266,20,1.81,3,[2472,282,15]],[2630,411,23,-1.9,2,[2590,429,17]],
  [2619,307,21,-1.56,3,eS],[2628,224,23,-2.05,1,[2604,250,19]]
 ];
 const homes=lots.map(([x,s,y,yaw,color,junction],i)=>{
  const p={...frame(x,s,y,yaw),color,i},q=at(p,0,6);
  const doorstep=at(p,0,1.55);
  lane(2.15,[junction,[q.x,q.s,y],[doorstep.x,doorstep.s,y]],true);
  return p
 });
 const towers=[frame(2666,688,29),frame(2410,382,34)];
 function road(x,s,base=0){
  const arr=bins.get(floor(x/32)+128*floor(s/32));
  if(!arr)return [999,base];
  let best=529,y=base;
  for(const q of arr){
   const dx=x-q.a.x,ds=s-q.a.s,t=max(0,min(1,(dx*q.dx+ds*q.ds)*q.inv));
   const k=(dx-t*q.dx)**2+(ds-t*q.ds)**2;
   if(k<best){best=k;y=q.a.y+t*q.dy}
  }
  return [sqrt(best),y]
 }
 // Terrain tiles, camera and foot planting all revisit the same 4 m vertices.
 // Store the final heights once, leaving off-grid queries continuous.
 const ground=new Float64Array(161*273).fill(NaN);
 function grade(x,s,base){
  if(x%4||s%4)return surveyHeight(x,s,base);
  const key=(x-2220)/4+161*((s+48)/4);
  return Number.isFinite(ground[key])?ground[key]:(ground[key]=surveyHeight(x,s,base))
 }
 function surveyHeight(x,s,base){
  if(x<=2221||x>=2860||s<=-48||s>=1040)return base;
  const edge=smooth(min(x-2221,2860-x,s+48,1040-s)/39);
  const rx=river(s),d=abs(x-rx),bank=d-width(s);
  // Cut a long glacial trough. Break the escarpments into overlapping shelves.
  const wall=abs(x-2540)+15*sin(s*.027+x*.01)+8*cos(s*.071-x*.026)+4*sin(.19*s+x*.052);
  const throat=smooth((abs(s-502-19*sin((x-2290)*.02))-31)/74);
  const flank=smooth((wall-100)/73)*24+smooth((wall-161)/32)*92+smooth((wall-205)/59)*49;
  const crest=24*sin(s*.034+x*.014)+17*cos(x*.067-s*.023)+12*sin(x*.13+s*.099)+6*cos(x*.23+s*.169);
  const peaks=(flank+smooth((wall-129)/62)*crest)*(x<2460?throat:1);
  const headEdge=smooth((abs(x-2544)-13)/39);
  const ribs=14*sin(x*.082)+9*cos(x*.153+.027*s)+3*sin(x*.34);
  const head=smooth((s-893+headEdge*ribs)/(31+headEdge*(8+13*sin(x*.056)))),tail=1-smooth((s-28)/95);
  const ramp=12+min(25,d*.128)+3.6*sin(.043*x+.024*s)+2.5*cos(.074*s-.011*x)+1.1*sin(x*.13+s*.089);
  let h=ramp+peaks+(148+crest*.7+29*sin(.049*x+.23)*sin(x*.093+.5))*head+(98+.8*crest)*tail;
  const crown=smooth((s-885)/45)*smooth((76-abs(x-2544))/51);
  h+=crown*max(0,176-h);
  h+=headEdge*smooth((s-862)/41)*(12+9*sin(x*.104+s*.046)+8*cos(x*.181-s*.038));
  const [dist,y]=road(x,s,h);
  h=blend(h,y,smooth((19-dist)/14));
  for(const a of towers)h=blend(h,a.y,smooth((22-max(abs(a.x-x),abs(a.s-s)))/13));
  for(const a of homes){
   const dx=x-a.x,ds=s-a.s;
   if(abs(dx)>24||abs(ds)>24)continue;
   const u=abs(dx*a.c+ds*a.v),v=dx*a.v-ds*a.c;
   const back=3.5*smooth((-v-1)/9);
   h=blend(h,a.y+back,smooth(min((20-u)/11,(17-v)/10,(23+v)/10)))
  }
  // A shallow, fordable channel. The bridge feet share the bank grade.
  const bed=level(s)-.84+1.62*smooth((bank+4)/7)+.09*sin(x*.74+s*.38);
  const cut=smooth((s-52)/72)*(1-smooth((s-890)/16));
  h=blend(h,bed,cut*smooth((12-bank)/11));
  for(const b of bridges){
   const u=abs(x-b.x),v=abs(s-b.s);
   if(u<28&&v<16)h=blend(h,b.y,smooth((u-8)/7)*smooth((28-u)/8)*smooth((16-v)/10))
  }
  return blend(base,h,edge)
 }
 function nearest(p){
  let best=Infinity,n;
  for(const q of nodes.values()){
   const d=(q.x-p.x)**2+(q.s-p.s)**2;
   if(d<best){best=d;n=q}
  }
  return n
 }
 function route(from,to,forced=false){
  const isPin=p=>forced||pins.some(a=>distance(a,p)<3);
  if(!isPin(to)&&!(from.x>2360&&from.s<1040&&[...highroad.pins,kingPalace.pin,riverfolk.pin].some(a=>distance(a,to)<3)))return null;
  const entry=highroad.pins[4],leaving=!isPin(to);
  const lead=from.x<2359&&!leaving?pathRoute(from,entry):[from];
  const a=nearest(lead.at(-1)),b=nearest(leaving?entry:to),queue=[a],prev=new Map([[a,null]]);
  for(const p of queue){
   if(p===b)break;
   for(const q of p.edges)if(!prev.has(q)){prev.set(q,p);queue.push(q)}
  }
  if(!prev.has(b))return null;
  const path=[];
  for(let p=b;p;p=prev.get(p))path.push({x:p.x,s:p.s});
  return [...lead,...path.reverse(),...(leaving&&distance(entry,to)>3?pathRoute(entry,to):[to])]
 }


 const pieces=[],trees=[],prototypes=new Map(),signs=[-1,1];
 const tile=(name,tint=0xffffff,shine=0)=>ink(name,0,0,511,511,shine,tint);
 const timber=tile('valleyOak',0xb89b82),oak=tile('valleyOak',0xfff7d6);
 oak.coat=1;
 const masonry=tile('valleyStone',0xeee3d3),slab=tile('valleyRock',0xcebcaa);
 const bronze={...paint(0xc88837,.5),coat:2},gold={...paint(0xe9b553,.58),coat:2};
 const charcoal=paint(0x241c16),iron={...paint(0x544434,.27),coat:2},light={...paint(0xb87d43),candle:.35,coat:1};
 const doorColors=[0x2f91ae,0xb94434,0xe8ae39,0x608e59],sod=tile('meadow4',0xb5dfaa);
 const leaf=tile('meadow4',0x8aba85),clover=tile('meadow4',0xcce9ab),flowers=[paint(0xffc73e),paint(0xfff4da),paint(0xbf6383)];
 // Four rings around an octagonal profile. Split the broad faces from the
 // chamfer so a grazing highlight follows the bevel without rounding the plane.
 function box(g,m,x,y,z,w,h,d,t=1){
  const group=joint(g,'Joinery',x,y,z);
  const bevel=min(.043,.19*min(w*t,d*t,h,w,d)),A=w/2,B=h/2,C=d/2;
  const surface=m===slab||m===masonry?2.22:1.35;
  const rings=[[-B,bevel,1],[-B+bevel,0,1],[B-bevel,0,t],[B,bevel,t]].map(([Y,e,k])=>{
   const a=A*k-e,b=C*k-e,q=bevel*1.37-e;
   return [[-a+q,Y,b],[a-q,Y,b],[a,Y,b-q],[a,Y,-b+q],[a-q,Y,-b],[-a+q,Y,-b],[-a,Y,-b+q],[-a,Y,b-q]]
  });
  for(let j=0;j<8;j++){
   const i=(j+1)%8;
   grid(group,'Eased edge',m,1,3,(u,v,k,l)=>{
    const [a,b,c]=rings[3-l][k?i:j],s=(j===2||j===6?c:a);
    return [a,b,c,(x+s)/surface,(y-b)/surface]
   })
  }
  for(const r of [0,3])grid(group,'End grain',m,8,1,(u,v,i)=>{
   const [a,b,c]=rings[r][i%8];return [a*v,b,c*v,(x+a*v)/surface,(z+c*v)/surface]
  },r===0);
  return group
 }
 const pole=(g,m,a,b,r=.064,R=r,n=7)=>rod(g,'Timber',m,a,b,r,R,n);
 function piece(p,g,r,far=185,near=0){
  const model=g.clone();model.position.set(p.x,p.y,-p.s);model.rotation.y=p.yaw;model.updateMatrixWorld(true);
  pieces.push({...p,g:model,r,far,near})
 }
 function patina(model){
  for(const child of model.children){
   const geo=child.geometry,p=geo.attributes.position,n=geo.attributes.normal,ao=new Float32Array(p.count);
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),lip=roofY(x,.4)-y;
    const eaves=.36*smooth((1.23-lip)/1.15)*smooth(lip/.19)*smooth((.91-z)/.8);
    const seam=.21*smooth((.17-abs(hypot(x,y-1.44)-1.37))/.16)*smooth((.39-z)/.15);
    ao[i]=min(.58,.13*max(0,-n.getY(i))+.31*smooth(1-y/.89)+eaves+seam)
   }
   geo.setAttribute('occlusion',new T.BufferAttribute(ao,1))
  }
  return model
 }
 function shared(p,key,draw,r,far,near){
  if(!prototypes.has(key)){
   const g=joint(null,key);draw(g);const model=OasisCraft.finish(g);
   prototypes.set(key,key.startsWith('Limestone')?model:patina(model))
  }
  piece(p,prototypes.get(key),r,far,near)
 }
 function solid(p,u,z,w,d,h){
  const {c,v}=p;
  barriers.push({...at(p,u,z),w:w*abs(c)+d*abs(v),d:d*abs(c)+w*abs(v),h,obb:true,c,v,halfW:w/2,halfD:d/2,wildland:true,emerald:true})
 }
 function meadow(){
  // Store height in alpha, derived from the same grain and mortar as the colour.
  const img=typeof art==='undefined'||!art['emerald-materials']?.width?null:art['emerald-materials'];
  const tiles=['valleyStone','valleyOak','meadow4','valleyRock','lacquer'];
  for(const [i,key] of tiles.entries()){
   const a=i===4?1:i;
   atlasSize[key]=[512,512];
   const map=textures[key]=img?sample(img,4+(a%2)*627,4+floor(a/2)*627,619,619,512):
     {w:512,h:512,data:new Uint32Array(512*512).fill(0xff64876e)};
   map.repeat=true;
   const px=map.data;
   for(let j=0;j<px.length;j++){
    const p=px[j],r=p&255,g=(p>>8)&255,b=(p>>16)&255,y=(r+g*2+b)>>2;
    const grain=min(255,round(136+y*.56));
    px[j]=(y<<24)|(i===4?grain*65793:(p&0xffffff))
   }
   // Soften the tile seam without mirroring the entire texture.
   for(const step of [1,512])for(let j=0;j<512;j++)for(let k=0;k<12;k++){
    const n=j*(step===1?512:1),l=n+k*step,r=n+(511-k)*step;
    const a=px[l],b=px[r],f=.5*smooth(1-k/12);
    let L=0,R=0;
    for(let shift=0;shift<32;shift+=8){
     const x=a>>>shift&255,y=b>>>shift&255;
     L|=round(blend(x,y,f))<<shift;R|=round(blend(y,x,f))<<shift
    }
    px[l]=L;px[r]=R
   }
  }
  if(img)delete art['emerald-materials']
 }
 function arch(g,m,x,y,z,r,w,from=0,to=tau,count=32){
  grid(g,'Carved ring',m,count,5,(u,v)=>{
   const ang=blend(from,to,u),b=v*PI,t=r+w*cos(b);
   return [x+t*cos(ang),y+t*sin(ang),z+w*sin(b)]
  },true)
 }
 const roofY=(x,z)=>3.91-.055*x*x+.087*cos(.98*x+z*.61)+.09*cos(z*1.12+x*.19);
 function dwelling(g,color,far){
  const planks={...tile('lacquer',doorColors[color],.085),coat:1};
  const lip=(x)=>1.02-.68*smooth((abs(x)-1.5)/4);
  // The earth cap runs out under the rear bank and wraps down either side.
  grid(g,'Living turf',sod,far?16:44,far?6:24,(u,v)=>{
   const x=(u-.5)*17.8,z=blend(lip(x),-12.2,v);
   const y=roofY(x,z)-smooth((v-.51)/.49)*5.6;
   return [x,y,z,x*.42,z*.42]
  },true);
  grid(g,'Roof edge',timber,28,1,(u,v)=>{
   const x=(u-.5)*16.6,z=lip(x);return [x,roofY(x,z)-v*.31,z-.04*v,v*.38,x*.39]
  });
  for(const side of signs)for(let k=0;k<3;k++){
   grid(g,'Fieldstone',masonry,6,far?1:9,(u,v)=>{
    const x=side*(k+u)*2.67;
    const y=blend(roofY(x,.4)-.09,-1.34,v);
    return [x,y,-.06-.027*abs(x),x*.37,-y*.37]
   },side<0)
  }
  // Timber lintel and two sunken casements.
  grid(g,'Bowed eave',oak,24,1,(u,v)=>{
   const x=(u-.5)*13.8;return [x,roofY(x,.4)-.22-v*.29,.14-.04*abs(x),v*.4,x*.44]
  });
  for(const side of signs){
   const x=side*3.39;
   pole(g,timber,[side*2.05,-.43,.12],[side*1.92,3.39,.12],.18,.145);
   pole(g,timber,[side*5.1,-.48,-.07],[side*5,2.17,-.07],.17);
   oval3(g,'Round window',charcoal,x,1.41,.019,.94,.91,.14,16,6);
   oval3(g,'Amber panes',light,x,1.41,.102,.76,.72,.12,16,6);
   arch(g,oak,x,1.41,.17,.8,.108,0,tau,far?12:24);
   box(g,timber,x,.997,.238,1.75,.61,.133);
   box(g,oak,x,1.24,.26,1.88,.11,.33);
   if(!far){
    for(const u of [-.35,0,.35])box(g,iron,x+u,1.59,.25,.047,.91-u*u,.057);
    box(g,iron,x,1.69,.254,1.48,.046,.062);
    pole(g,timber,[side*2,2.11,.125],[side*3.08,3.12,.112],.12,.095)
   }
  }
  oval3(g,'Threshold recess',charcoal,0,1.44,.071,1.69,1.68,.17,26,7);
  arch(g,timber,0,1.44,.2,1.56,.16,0,tau,far?16:36);
  arch(g,oak,0,1.44,.266,1.41,.068,0,tau,far?16:36);
  for(let i=-6;i<=6;i++){
   const x=i*.201,dy=sqrt(1.315**2-x*x);
   grid(g,'Painted chestnut',planks,far?1:6,far?1:3,(u,v,k,l)=>{
    const xx=x+(far?(u-.5)*.196:[-.098,-.092,-.082,0,.082,.092,.098][k]);
    const yy=(1-2*v)*sqrt(max(.001,1.31**2-xx*xx));
    const z=far?.26:.269+.004*cos(i)-[.019,.005,0,0,0,.005,.019][k];
    return [xx,1.44+yy,z,xx*.59+.51,-yy*.39+i*.37]
   })
  }
  box(g,slab,0,.025,.56,2.13,.19,1.05);
  box(g,slab,0,.009,1.21,2.38,.093,.38);
  if(far)courses(g,'Chimney',-3.68,3.85,-2.92,.83,2.54,.83,.81,masonry);
  else for(let j=0;j<8;j++){
   const width=.92-.024*j;
   box(g,j===6?slab:masonry,-3.68,2.79+j*.31,-2.92,width,.314,width,.967).rotation.y=.056*sin(j*4)
  }
  box(g,slab,-3.68,5.16,-2.92,.97,.17,.97);
  box(g,iron,-3.68,5.25,-2.92,.54,.08,.54);
  if(far)return;
  arch(g,bronze,0,1.44,.309,1.337,.019,0,tau,48);
  arch(g,timber,0,1.44,.32,1.49,.034,0,tau,48);
  for(let i=0;i<23;i++){
   const a=(i+.5)*tau/23;
   oval3(g,'Forged stud',bronze,1.56*cos(a),1.44+1.56*sin(a),.358,.033,.033,.024,7,4)
  }
  // Lattice peephole, hinge straps, ring pull, carved sun wheel.
  oval3(g,'Light',light,.13,2.058,.29,.37,.37,.018,16,5);
  arch(g,timber,.13,2.058,.324,.376,.048);
  for(const a of [-1,0,1]){
   box(g,iron,.13+a*.16,2.058,.336,.032,.71-abs(a)*.08,.031);
   box(g,iron,.13,2.058+a*.16,.34,.71-abs(a)*.08,.03,.032)
  }
  for(const a of signs){
   box(g,iron,-.834,1.44+a*.52,.307,.71,.092,.05);
   const y=1.44+a*.52;
   pole(g,bronze,[-1.116,y-.124,.342],[-1.116,y+.124,.342],.044,.044,10);
   for(const sign of signs){
    arch(g,iron,-.461,y+.085*sign,.342,.083,.018,sign>0?-PI/2:PI/2,sign>0?PI*1.05:PI*2.05,16)
   }
   for(const u of [-1.08,-.82,-.54])oval3(g,'Rivet',bronze,u,1.44+a*.52,.35,.028,.028,.018,6,3)
  }
  oval3(g,'Latch',bronze,.81,1.39,.34,.107,.126,.07,12,6);
  arch(g,bronze,.81,1.271,.421,.117,.023,0,tau,16);
  for(let i=0;i<6;i++){
   const a=i*PI/3;
   const o=oval3(g,'Rosette',gold,0,0,0,.133,.058,.03,8,4);
   o.rotation.z=a;o.position.set(.16*cos(a),3.29+.16*sin(a),.186);

  }
  // Split logs, stool and ceramic crocks.
  for(let j=0;j<3;j++)for(let i=0;i<7-j;i++){
   const x=-4.21+i*.267+.133*j,y=.136+j*.229;
   pole(g,bark3,[x,y,.19],[x,y,.93],.129,.128);
   pole(g,oak,[x,y,.93],[x,y,.94],.101)
  }
  box(g,oak,3.08,.52,.94,2.06,.12,.51);
  for(const i of signs)box(g,timber,3.08+i*.77,.24,.94,.145,.54,.45);
  for(const [x,z,k] of [[1.86,1.1,.59],[2.28,1.47,.4],[-1.82,.83,.46]]){
   const q=joint(g,'Wine crock',x,0,z);q.scale.setScalar(k);
   form(q,'Pottery',OasisCraft.dye(0xc57642,'oasisClay'),[[.98,.25,.25],[.93,.28,.28],[.81,.19,.19],[.54,.39,.39],[.26,.35,.35],[0,.21,.21]],10);
   oval3(q,'Neck',charcoal,0,.96,0,.225,.027,.225,10,3)
  }
  for(let i=0;i<104;i++){
   const x=(rand4()-.5)*14.8,z=lip(x)-rand4()*4.84,y=roofY(x,z);
   sprayMesh(g,tufts,x,y-.07,z,.74+rand4()*.63,.27+rand4()*.21,rand4()*tau,.22)
  }
  for(let i=0;i<42;i++){
   const x=i*.35-7.13,z=lip(x),y=roofY(x,z);
   sprayMesh(g,tufts,x,y-.119,z+.03,.78,.25+.21*rand4(),.28*sin(i*3),-.26);
   if(i%4===1)sprayMesh(g,spray,x,y-.26,z,.63,.38,.4*cos(i),-.18)
  }
  for(let i=0;i<154;i++){
   const x=rand4()*14-7,z=lip(x),y=roofY(x,z)-.03;
   const h=.05+.2*rand4();
   grid(g,'Grass fringe',i%3?leaf:clover,1,1,(u,v)=>[x+(u-.5)*.067+v*.1,y+v*h,z+.09*v])
  }
 }
 function cobble(g,x,y,z,w,h,d,seed){
  const a=seed*4.45;
  form(g,'Fractured stone',slab,[[y+h,w*.57,d*.64,z,x+.061*cos(a)],[y+h*.68,w*.87,d*.84,z,x],
   [y+h*.12,w,d,z,x],[y-h*.64,w*.95,d*.85,z,x-.044],[y-h,w*.62,d*.76,z,x]],9,(p,t,i,u)=>{
    p[0]+=.061*cos(t*3+a+i*.26);p[1]+=.036*sin(a+t*2+i);p[2]+=.045*cos(t*4+a+i*.31);
    p[3]=a+u*.72;p[4]=a+p[1]*.53
   })
 }
 function garden(g,k){
  for(const side of signs){
   const z0=1.56+rand4()*.45;
   for(let j=0;j<8;j++){
    const x=side*(2.7+j*.48);
    for(let k=0;k<6;k++)sprayMesh(g,spray,x+.18*cos(k),-.085,z0+.23*sin(k),.77,.48+.26*rand4(),k*2.2,.26);
    cobble(g,x,.021,z0+.49,.29,.149+.044*cos(x*7),.19,x)
   }
   for(let j=0;j<49;j++){
    const x=side*(2.66+3.63*rand4()),z=z0+rand4()*.72-.41,y=.27+.4*rand4();
    pole(g,leaf,[x-.056,.09,z],[x,y,z],.011,.009,3);
    const m=flowers[(j+k)%3];
    for(let n=0;n<5;n++){
     const a=n*tau/5,dx=cos(a),dz=sin(a);
     grid(g,'Petal',m,2,2,(u,v)=>{
      const d=.016+.081*u,b=(v-.5)*(.008+.063*sin(u*PI));
      return [x+d*dx+b*dz,y+.008+u*.037+.18*dz*d,z+d*dz-b*dx]
     })
    }
    oval3(g,'Wildflowers',flowers[0],x,y+.021,z,.033,.021,.032,5,3);
    if(j%3===1)oval3(g,'Pollen',flowers[0],x,y+.034,z+.035,.039,.03,.031,5,3)
   }
   for(let i=0;i<6;i++){
    const z=2.61+i*.81;
    pole(g,timber,[side*6,-.2,z],[side*5.97,.84+rand4()*.23,z],.069,.06,5)
   }
   for(const y of [.31,.75])pole(g,oak,[side*6,y,2.61],[side*6,y,6.77],.06)
  }
  for(let i=0;i<8;i++){
   const x=.24*sin(i*2.84),z=1.66+.66*i;
   cobble(g,x,.012,z,.76+.07*sin(i),.067,.375,i)
  }
  // Stone borders and a second line of daisies along the garden gate.
  for(const sign of signs)for(let j=0;j<9;j++){
   const x=sign*(1.62+j*.58);
   cobble(g,x,.056,6.65,.352,.152+rand4()*.139,.26+.05*sin(x*13),x*3);
   for(let k=0;k<4;k++)sprayMesh(g,spray,x+.11*sin(k),-.04,6.35,.85,.52+.2*rand4(),k*1.77,-.42);
   for(let k=0;k<4;k++)oval3(g,'Daisy',flowers[(k+j)%2],x+rand4()*.47-.23,.363+rand4()*.17,6.48+.15*sin(k*2),.063,.058,.068,5,2)
  }
  if(k===1){
   for(const x of [-5.7,-2.1])pole(g,timber,[x,-.11,3.22],[x,2.48,3.22],.054);
   for(const x of [-5.7,-2.1])pole(g,iron,[x,2.33,3.22],[-3.9,2.08,3.22],.012);
   for(let i=0;i<4;i++)grid(g,'Linen',OasisCraft.dye([0xf9ead2,0xcb845c,0xe3d7b7,0x9caeab][i],'oasisCloth'),6,4,(u,v)=>{
    const x=-5.5+i*.82+u*.71;
    return [x,2.08+.139*abs(x+3.9)-v*(i%2?.72:1.08),3.22+.091*sin(u*14+i)+.26*v*v]
   })
  }
 }
 function install(h){
  shared(h,'Turf dwelling '+h.color,g=>dwelling(g,h.color,false),13,46);
  shared(h,'Hill silhouette '+h.color,g=>dwelling(g,h.color,true),13,296,46);
  shared(h,'Wildflower garden '+(h.i%3),g=>garden(g,h.i%3),11,46);
  solid(h,0,-4.1,14.7,8.84,4.4);
  for(const side of signs)solid(h,side*6,4.7,.16,4.3,.96);
  if(typeof atmosphereLights!=='undefined'){
   atmosphereLights.registerCampfire({...at(h,-3.68,-2.92),y:h.y+5.34},{sector:4,always:true,smokeOnly:true});
   atmosphereLights.registerLantern({...at(h,.7,1.25),y:h.y+2},{sector:4,base:1.18})
  }
 }


 function crossing(b,i){
  const p=frame(b.x,b.s,b.y),g=joint(null,'River crossing'),w=b.w/2;
  const top=x=>b.rise*(1-x*x/256);
  const soffit=x=>.68-5.18*(1-sqrt(max(0,1-(x/12.6)**2)));
  if(!i){
   // Continuous stone intrados, spandrels, individual voussoirs and parapet.
   grid(g,'Barrel vault',slab,40,4,(u,v)=>{
    const x=u*32-16;return [x,soffit(x),b.w*(v-.5)]
   },true);
   for(const side of signs){
    for(let j=-4;j<4;j++){
     grid(g,'Spandrel',masonry,8,1,(u,v)=>{
      const x=4*(j+u);return [x,blend(top(x),soffit(x),v),side*(w-.016)]
     },side<0)
    }
    for(let j=-14;j<14;j++){
     grid(g,'Arch stone',j%3?slab:masonry,2,1,(u,v)=>{
      const a=(j+.017+.966*u)*PI/28;
      return [(12.58+.54*v)*sin(a),-4.49+(5.2+.56*v)*cos(a),side*(w+.036)]
     },side>0)
    }
   }
  }
  const n=i?64:32;
  for(let k=0;k<n;k++){
   const step=32/n,x=-16+step*(k+.5),y=top(x);
   box(g,i?oak:slab,x,y-.136,0,step+.014,.27,b.w).rotation.z=-2*b.rise*x/256;
   for(const side of signs){
    if(i){
     if(k%8===0){
      pole(g,timber,[x,-4.67,side*(w-.16)],[x,y+.97,side*(w-.16)],.139);
      pole(g,oak,[x,y+.86,side*(w-.16)],[x+4,top(x+4)+.86,side*(w-.16)],.076)
     }
    }else{
     const z=side*(w-.205);
     box(g,masonry,x,y+.219,z,.996,.52,.41).rotation.z=-2*b.rise*x/256;
     box(g,slab,x,y+.519,z,1,.13,.48).rotation.z=-2*b.rise*x/256
    }
   }
  }
  for(const side of signs){
   solid(p,0,side*(w-.16),31.94,.33,i?1:.63);
   for(const u of signs){
    const x=15.68*u,z=side*(w-.15);
    box(g,slab,x,.43,z,.69,1.21,.69,.81);
    box(g,oak,x,1.1,z,.71,.14,.71);
    if(!i){
     box(g,light,x,1.4,z,.37,.5,.37);
     box(g,iron,x,1.77,z,.69,.27,.69,.15);
     for(const a of signs)for(const d of signs)box(g,iron,x+a*.184,1.4,z+d*.184,.05,.5,.05);
     if(typeof atmosphereLights!=='undefined')atmosphereLights.registerLantern({...at(p,x,z),y:b.y+1.4},{sector:4,base:1.3})
    }
   }
  }
  piece(p,OasisCraft.finish(g),20,364)
 }
 function watch(p){
  solid(p,0,0,6.55,6.55,19);
  shared(p,'Valley watchtower',g=>{
   courses(g,'Watch',0,7.7,0,6.9,18.9,6.9,.79,masonry);
   for(let k=0;k<4;k++){
    const q=joint(g,'Corbels');q.rotation.y=PI*k/2;
    for(const i of [-1,0,1]){
     box(q,slab,i*1.82,16.59,2.91,.52,1.42,.92,1.2);
     box(q,charcoal,i*1.71,18.39,3.112,.92,1.53,.057);
     arch(q,slab,i*1.71,18.8,3.19,.52,.11,0,PI,12)
    }
    for(let i=0;i<3;i++)box(q,charcoal,0,4+i*4.12,3.24-i*.146,.25,1.1,.14)
   }
   courses(g,'Gallery',0,18.33,0,6.2,2.66,6.2,1,masonry);
   box(g,timber,0,19.85,0,6.97,.63,6.97,.83);
   box(g,slab,0,20.89,0,6.61,1.59,6.61,.2)
  },25,592)
 }
 function stream(){
  atlasSize.falling=[128,128];
  const mat=ink('current',0,0,127,127);
  for(let j=60;j<906;j+=48){
   const end=min(906,j+48),s0=(j+end)/2,p=frame(river(s0),s0,0),g=joint(null,'Glacial stream');
   grid(g,'River',mat,8,48,(u,v)=>{
    const s=blend(j,end,v);
    return [river(s)-p.x+(2*u-1)*(width(s)+3.27),level(s),p.s-s,u,v]
   },true);
   for(let k=0;k<14;k++){
    const s=j+(end-j)*rand4(),x=river(s)+(k%2?1:-1)*(width(s)-1+rand4()*3);
    if(bridges.some(b=>abs(s-b.s)<6))continue;
    const r=.29+rand4()**2*1.22;
    oval3(g,'Boulder',k%3?rockFace:slab,x-p.x,level(s)-.27,p.s-s,r,.74*r,.87*r,7,4,(q,a,n)=>{q[1]+=.1*sin(3*a+n)*r});
    if(r>.88)barriers.push({x,s,w:r*1.23,d:r*1.32,h:r*.69,wildland:true,emerald:true})
   }
   piece(p,bakeScenery(g),63,520)
  }
  const g=joint(null,'Silver Veil'),p=frame(2544,884,level(884));
  // Periodic strands: air entrained between sheets, ragged edges and a
  // brighter core. Each band runs at a slightly different world-space scale.
  const foam=new Uint32Array(256*512);
  atlasSize.torrent=[256,512];textures.torrent={w:256,h:512,data:foam,repeat:true};
  let seed=768;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let j=0;j<512;j++){
   const v=j*tau/512;
   for(let i=0;i<256;i++){
    const x=i+.91*sin(v*5+i*.19)+2.33*sin(2*v+i*.07);
    const p=sin(.132*x+v)+.59*sin(.42*x-v*3)+.61*sin(x*.93+v*5)+.54*sin(x*.032-v*4);
    const edge=smooth((min(i,255-i)+p*16-3)/66);
    const alpha=smooth(.54+p*.18+(r()-.5)*.54)*edge;
    const value=floor(136+104*smooth((.88+.52*p+r()*.71)/2.14));
    foam[j*256+i]=(round(255*alpha)<<24)|(min(value+51,255)<<16)|(min(value+43,255)<<8)|value
   }
  }
  const sheet=ink('torrent',0,0,255,511,.09,0xe8f9ff);
  for(let k=-9;k<=10;k++){
   const a=(k-1)*.71+sin(k*1.04)*.48,span=1.49+1.76*r(),height=121+1.7*cos(k*3);
   const shift=r(),pace=4.66+2.72*r(),reach=42.24+2.05*sin(k*4.24)+2*r();
   grid(g,'Veil',sheet,5,55,(u,v)=>{
    const bend=sin(9*v+k)*.4+.24*sin(34*v+3.1*u+shift)+.17*sin(k+76*v);
    const x=a*(1+.23*v*v)+(u-.5)*span*(1+.41*v)+bend;
    return [x,height-(height+.89)*v*v,-40.2+reach*v**.72+.84*sin(u*3+k+v*9)+.62*bend,u,shift+v*pace]
   })
  }
  // An irregular splash zone, edged with slivers of spray and partly
  // submerged slabs. Leave the landing at the road clear.
  for(let j=0;j<140;j++){
   const x=r()*20-10,z=1+r()*5,y=.21+r()**3*1.28;
   grid(g,'Spray',sheet,2,3,(u,v)=>[x+(u-.5)*1.7,y+1.24*sin(PI*v)-v*(y+.21),z+v*3.56,u,v*.23+j*.071])
  }
  for(const side of signs)for(let i=0;i<12;i++){
   const x=side*(9.7+r()*9),z=1+r()*9,y=r()*2.54+.56;
   cobble(g,x,-.29,z,1.08+r()*2.27,y,2.33,i);
   barriers.push({x:p.x+x,s:p.s-z,w:2.1,d:2.1,h:y,wildland:true,emerald:true})
  }
  piece(p,bakeScenery(g),150,880)
 }
 // Cutouts carry the small leaves and seed heads, while the load-bearing
 // roots, trunks and forked branches remain geometry from every direction.
 const spray={...tile('walnutLeaves'),cut:true},needle={...tile('silverFir'),cut:true};
 const tufts={...tile('valleyBlades'),cut:true};
 function plantMaps(){
  let z=81232;
  const r=()=>((z=Math.imul(z,1664525)+1013904223>>>0)/4294967296);
  for(const name of ['walnutLeaves','silverFir','valleyBlades']){
   atlasSize[name]=[512,512];
   const c=canvas(512,512);
   if(!c){textures[name]=textures.meadow4;continue}
   function line(x,y,a,b,w,color){
    c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.moveTo(x,y);c.lineTo(a,b);c.stroke()
   }
   if(name==='valleyBlades'){
    for(let i=0;i<360;i++){
     const x=39+434*r(),h=(.16+.74*r())*(1-.54*abs(x-256)/256),y=517-h*506;
     const lean=(x-246)*.3+135*(r()-.5),a=3+6*r();
     const top=['#a9bf54','#7aa640','#638c39','#b2c665','#84a533','#cabe6b'][i%6];
     const gradient=c.createLinearGradient(0,y,0,521);
     gradient.addColorStop(0,top);gradient.addColorStop(1,'#243812');
     c.fillStyle=gradient;c.beginPath();c.moveTo(x-a,523);
     c.quadraticCurveTo(x+lean*.17-a,y+h*131,x+lean,y);
     c.quadraticCurveTo(x+lean*.17+a,y+h*157,x+a,523);c.fill();
     if(i%31===0)line(x+lean,y,x+lean*1.09,y-24,4,'#c2ac61')
    }
   }else if(name==='walnutLeaves'){
    const palette=['#22391d','#304f22','#47682b','#5e7e2a','#86a336','#a7b64d'];
    for(let j=0;j<67;j++){
     const a=j*2.4,k=.94*sqrt(r()),x=256+207*k*cos(a),y=242+193*k*sin(a);
     line(256,297,x,y,1.2+r()*3,'#463f21');
     for(let i=0;i<48;i++){
      const b=r()*tau,s=61*sqrt(r()),u=x+cos(b)*s,v=y+sin(b)*s*.77,l=r()*11+7;
      c.fillStyle=palette[min(5,max(0,floor(3.74-2.1*k*sin(a)-.021*(v-y)+r()*2.8-1.7)))];
      c.beginPath();c.ellipse(u,v,l,l*.47,b-.33,0,tau);c.fill();
      if(i%3===0)line(u,v,u+cos(b-.33)*l,v+sin(b-.33)*l,1.4,'#94a954')
     }
    }
   }else{
    line(256,505,256,25,6,'#54472d');
    for(let j=0;j<33;j++){
     const y=500-j*13,a=256+(j%2?1:-1)*(.55+r()*.45)*(y*.37+46),b=y-98*r()-16;
     line(256,y,a,b,3,'#364430');
     for(let i=0;i<110;i++){
      const t=r(),x=blend(256,a,t),v=blend(y,b,t);
      line(x,v,x+59*(r()-.5),v-r()*62+9,2.1+r()*4,['#152f25','#285238','#3c643c','#5e814a'][i%4])
     }
    }
   }
   textures[name]=tex(c);c.canvas.width=c.canvas.height=1
  }
 }
 function sprayMesh(g,m,x,y,z,w,h,a,tilt=0){
  const dx=cos(a),dz=sin(a);
  grid(g,'Leaf spray',m,2,2,(u,v)=>{
   const d=(u-.5)*w,l=(1-v)*h,depth=tilt*l+sin(u*PI)*w*.07;
   return [x+d*dx+dz*depth,y+l,z+d*dz-dx*depth]
  })
 }
 const canopyCache=new Map();
 function groveModel(t,detail){
  const fir=t.j===10,key=(fir?0:3)+t.v+detail*9;
  if(canopyCache.has(key))return canopyCache.get(key);
  let z=157+key%9;
  const rand=()=>((z=Math.imul(z,1664525)+1013904223>>>0)/4294967296);
  const g=joint(null,fir?'Silver fir':'River walnut'),wood=textures.oakRelief?tile('oakRelief',fir?0xb4a495:0xbfaf98):tile('valleyOak',fir?0x817069:0x907d68);
  const r=fir?.019:.039;
  form(g,'Twisted bole',wood,[[fir?1:.76,.003,.003,0,.007],[.48,r*.58,r*.59,.006,-.009],
   [.32,r*.72,r*.74,-.007,.006],[.14,r*.87,r*.91],[.05,r*1.3,r*1.14,.001,-.012],
   [-.05,r*1.67,r*1.81]],detail?7:14,(q,a,j,u)=>{
    q[0]+=.002*cos(4*a+j);q[2]+=.002*sin(5*a+j);q[3]=1.6*u;q[4]=-q[1]*3
   });
  if(!detail)for(let i=0;i<8;i++){
   const a=tau*i/8+rand()*.4,l=r*(1.89+2.97*rand()),mid=[.56*l*cos(a-.29),.031,.56*l*sin(a-.29)];
   pole(g,wood,[-.008,.052+.063*rand(),0],mid,r*.74,.012,7);
   pole(g,wood,mid,[l*cos(a),-.035,l*sin(a)],.012,.006,6)
  }
  if(fir){
   for(let i=0;i<(detail?34:58);i++){
    const f=i/(detail?34:58),a=i*2.399+.34*rand(),y=.13+.84*f,L=(.206+.078*rand())*(1-f*.88);
    const dx=cos(a),dz=sin(a),end=[L*dx,y-.026,L*dz];
    if(!detail)pole(g,wood,[0,y+.014,0],end,.006*(1-.7*f),.001,4);
    for(let j=0;j<(detail?2:3);j++){
     const k=.27+j*.236;
     sprayMesh(g,needle,L*dx*k,y-.061,L*dz*k,1.39*L,.051+L*.52,a+1.19+j*.39,.83)
    }
   }
  }else{
   for(let i=0;i<13;i++){
    const a=i*2.399+rand()*.48,f=i/13,L=(.24+.112*rand())*(1-.79*f),
     start=[0,.23+.36*f,0],fork=[cos(a-.24)*L*.52,.39+.33*f+rand()*.054,sin(a-.24)*L*.52],
     end=[cos(a)*L,fork[1]+.12+rand()*.11,sin(a)*L];
    const elbow=[fork[0]*.41+.021*cos(a+2),blend(start[1],fork[1],.64),fork[2]*.41+.025*sin(a+2)];
    pole(g,wood,start,elbow,.021-.009*f,.015,detail?4:8);
    pole(g,wood,elbow,fork,.015,.013,detail?4:8);
    pole(g,wood,fork,end,.014,.005,detail?4:7);
    for(let j=-1;j<=1;j++){
     const b=a+j*.47,p=j?[cos(b)*L*.95,end[1]-.061+.118*rand(),sin(b)*L*.95]:end;
     if(j&&!detail)pole(g,wood,fork,p,.008,.002,5);
     for(let k=0;k<(detail?1:4);k++){
      const angle=b+k*2.38+rand()*.24;
      const dx=.086*cos(angle),dz=.091*sin(angle),size=detail?.345:.22+.084*rand();
      sprayMesh(g,spray,p[0]+dx*.64,p[1]-.092+rand()*.062,p[2]+dz*.64,size,size*.82,angle+.83,(rand()-.5)*1.24)
     }
    }
   }
  }
  const model=bakeScenery(g);canopyCache.set(key,model);return model
 }
 const grassCache=[],pasture=new Map();
 function clump(index){
  if(grassCache[index])return grassCache[index];
  const g=joint(null,'Meadow grasses');
  for(let i=0;i<4;i++){
   const a=i*2.399+index;
   sprayMesh(g,tufts,.34*cos(a),-.048,.38*sin(a),1.14,.328+.134*sin(i*9+index),a,.28)
  }
  // Separate curved blade silhouettes stand out above the dense undergrowth.
  for(let i=0;i<11;i++){
   const a=i*3.93+index,c=cos(a),s=sin(a),h=.18+.14*(.5+.5*sin(i*2.39));
   grid(g,'Bent grass',clover,1,3,(u,v)=>{
    const b=(u-.5)*.029*(.03+v),l=.19+.16*(1-v)**2;
    return [l*c-b*s,h*(1-v)-.018,l*s+b*c,.26+u*.017,.56+v*.084]
   })
  }
  return grassCache[index]=bakeScenery(g)
 }
 function fieldGrass(fast,seen){
  if(viewX<2221||viewX>2860||viewS>1040||viewS< -48)return;
  const cx=floor(viewX/5),cs=floor(viewS/5),range=fast?5:3;
  for(const [key,cell] of pasture)if(abs(cell.i-cx)>range+1||abs(cell.j-cs)>range+1)pasture.delete(key);
  for(let i=cx-range;i<=cx+range;i++)for(let j=cs-range;j<=cs+range;j++){
   if(!seen({x:i*5+2.5,s:j*5+2.5},4,range*5+3))continue;
   const key=i+1024*j;
   if(!pasture.has(key)){
    let z=key^17839;
    const r=()=>((z=Math.imul(z,1664525)+1013904223>>>0)/4294967296),bunches=[];
    for(let k=0;k<28;k++){
     const x=5*(i+r()),s=5*(j+r());
     if(x<=2221||x>=2860||s<=-48||s>=1040||abs(x-river(s))<width(s)+2.9)continue;
     if(highroad.mask[floor((x-1152)*1.25)+2048*floor((s-96)*1.25)]>52)continue;
     const y=floorLevel(x,s);
     if(y>112||y<level(s)+.47||abs(floorLevel(x+.4,s)-y)>.24)continue;
     const h=.57+r()*.69+.19*sin(.84*x+.47*s);
     bunches.push({x,s,y,h,v:k%3,rot:r()*tau})
    }
    pasture.set(key,{i,j,bunches})
   }
   for(const t of pasture.get(key).bunches)if(seen(t,1,fast?23:14)){
    const g=clump(t.v);
    if(fast?.plant)submitGrove(g,t);
    else{g.position.set(t.x,t.y,-t.s);g.rotation.y=t.rot;g.scale.setScalar(t.h);g.updateMatrixWorld();drawTree(g)}
   }
  }
 }
 // Fixed, soft contact shade under masonry, hedges and tree canopies.
 // 2 samples per metre, shared between the software and WebGL terrain.
 const shade=new Uint8Array(1280*2176);
 function shadeGround(){
  function spot(x,s,rx,rs,strength){
   const cx=(x-2220)*2,cy=(s+48)*2;
   for(let j=max(0,floor(cy-2*rs));j<min(2176,cy+2*rs);j++)
    for(let i=max(0,floor(cx-2*rx));i<min(1280,cx+2*rx);i++){
     const k=i+j*1280;
     const d=((i+.5-cx)/(2*rx))**2+((j+.5-cy)/(2*rs))**2;
     if(d<1)shade[k]=max(shade[k],round(strength*smooth(1-d)))
    }
  }
  for(const t of trees){
   const a=t.j===10?.19:.41;
   spot(t.x+.088*t.h,t.s-.061*t.h,t.h*a,t.h*a*.91,77);
   spot(t.x,t.s,1.8,1.57,122)
  }
  for(const h of homes){
   for(let j=-8;j<=8;j++){
    const p=at(h,j,-.22);
    spot(p.x,p.s,2.3,2.3,119);
    if(abs(j)<2||abs(j)>6)continue;
    for(const v of [1.9,6.54]){
     const a=at(h,j,v);spot(a.x,a.s,1.32,1.3,91)
    }
   }
  }
  for(const t of towers)spot(t.x,t.s,9,9,158)
 }
 const trunks=[];
 function plant(x,s,y,j,h,v,rot=0,root=true){
  if(typeof blackthorn!=='undefined'&&s>810&&x>2600&&blackthorn.track(x,s)<5)return;
  trees.push({x,s,y,j,h,v,rot});
  if(root)trunks.push({x,s,w:h*.055,d:h*.055,h:h*.69,wildland:true,emerald:true})
 }
 function countryside(){
  // The old walnut grows from the high side of the Blue Door.
  const root=at(homes[0],2.46,-4.16);
  plant(root.x,root.s,homes[0].y+3.43,2,10.65,1,.92,false);
  for(const h of homes){
   for(const side of signs){
    const q=at(h,side*(9.74+rand4()*1.24),rand4()*5-3);
    if(abs(q.x-river(q.s))<width(q.s)+3.86||road(q.x,q.s)[0]<4.5||!pointOpen(q.x,q.s,.75))continue;
    plant(q.x,q.s,floorLevel(q.x,q.s)-.09,2,6.8+rand4()*4,h.i%3,rand4()*tau)
   }
  }
  for(let i=0;i<20;i++){
   const x=2479+i%5*4.7,s=264+floor(i/5)*5.1;
   if(road(x,s)[0]>4&&abs(x-river(s))>width(s)+5)plant(x,s,floorLevel(x,s)-.17,1,4.9+.84*rand4(),i%3,i)
  }
  // Deterministic, irregular stands. Reserve a corridor for every road and gate.
  for(let i=0;i<4410;i++){
   const x=2259+rand4()*568,s=rand4()*978-12;
   const d=abs(x-river(s)),outside=abs(x-2540)>115;
   if(!outside&&rand4()>.094)continue;
   if(d<width(s)+6||sin(.063*x+s*.048)+cos(.051*s-x*.024)+rand4()*.85<.08)continue;
   if(road(x,s)[0]<(outside?8:5.5)||highroad.near(x,s,8))continue;
   if(homes.some(p=>(p.x-x)**2+(p.s-s)**2<182)||towers.some(a=>hypot(a.x-x,a.s-s)<11))continue;
   const y=floorLevel(x,s),slope=max(abs(floorLevel(x+1,s)-y),abs(floorLevel(x,s+1)-y));
   if(y>160||slope>1.5||!pointOpen(x,s,.86)||trees.some(t=>(t.x-x)**2+(t.s-s)**2<15))continue;
   plant(x,s,y-.27,outside?10:i%4?1:10,(outside?8:5)+rand4()*(outside?14:6),i%3,rand4()*tau)
  }
  // Shallow, rooted fir belts under the north wall give scale to the falls.
  for(let j=0;j<152;j++){
   const s=868+rand4()*24,x=2544+(j%2?1:-1)*(22+rand4()*120);
   if(road(x,s)[0]<6||trees.some(t=>(t.x-x)**2+(t.s-s)**2<11))continue;
   plant(x,s,floorLevel(x,s)-.29,10,8+12*rand4(),j%3,j)
  }
  barriers.push(...trunks);
  // Fractured limestone buttresses break the straight edges of the ridge.
  for(const side of signs)for(let i=0;i<68;i++){
   const s=i*14+23,x=2540+side*(181+sin(i*.7)*12+rand4()*17);
   if(side<0&&abs(s-508)<87||typeof blackthorn!=='undefined'&&s>830&&blackthorn.track(x,s)<24)continue;
   const y=floorLevel(x,s),h=57+rand4()*69;
   if(y<77)continue;
   const p=frame(x,s,y-23,i*.67);
   shared(p,'Limestone '+i%5,g=>{
    const rock=tile('valleyRock',0xc5c8c8);
    for(let j=0;j<4;j++){
     const a=j*1.5,X=cos(a)*7,S=sin(a)*7,H=h*(.52+rand4()*.44);
     form(g,'Crag',rock,[[H*.76,1,1,S,X],[H*.66,7,7,S,X],[H*.23,10,9,S,X-1],[-26,11,12,S,X+1],[-111,13,14,S,X+4]],8,(q,t,n)=>{q[0]+=1.27*sin(3*t+n);q[1]+=3.1*sin(2*t+i+n);q[2]+=1.3*cos(5*t+n);q[3]=t*1.32;q[4]=-q[1]*.074})
    }
   },95,660);
   solid(p,0,0,26,26,68)
  }
 }
 // A cheap silhouette is enough at distance. Share one geometry per species.
 const farTrees=new Map();
 function farTree(t){
  const key=t.j===10?0:1;
  if(farTrees.has(key))return farTrees.get(key);
  const g=joint(null,'Valley grove');
  if(key){
   for(let k=0;k<4;k++){
    const a=k*2.4;
    sprayMesh(g,spray,.081*cos(a),.29+.072*sin(a),.081*sin(a),.61,.72,a,.03)
   }
  }else{
   for(let k=0;k<11;k++){
    const a=k*2.39,q=(k%4)*.125;
    sprayMesh(g,needle,.043*cos(a),.103+q,.043*sin(a),.54-q*.57,.89-q,a+1.57,.105)
   }
  }
  pole(g,bark3,[0,-.035,0],[0,.49,0],.028,.018,4);
  const model=bakeScenery(g);farTrees.set(key,model);return model
 }
 function build(){
  if(pieces.length)return;
  OasisCraft.load();meadow();plantMaps();homes.forEach(install);bridges.forEach(crossing);towers.forEach(watch);stream();countryside();shadeGround()
 }
 function draw(){
  if(viewX<1680||viewS>1660||!pieces.length)return;
  const fast=typeof gpu!=='undefined'&&gpu,fov=W/(2*F);
  function seen(p,r,far,near=0){
   const x=p.x-viewX,s=p.s-viewS,d=x*V+s*U,q=x*x+s*s;
   return d> -r&&abs(x*U-s*V)<d*fov+r*(1+fov)&&q<far*far&&q>=near*near
  }
  for(const p of pieces)if(seen(p,p.r,fast?p.far:min(p.far,p.r>60?420:141),p.near))drawTree(p.g);
  fieldGrass(fast,seen);
  for(const t of trees)if(seen(t,t.h,fast?451:t.s>855?407:244)){
   const q=(t.x-viewX)**2+(t.s-viewS)**2;
   const model=q>(fast?145:81)**2?farTree(t):groveModel(t,q<(fast?47:26)**2?0:1);
   if(fast?.plant){submitGrove(model,t);continue}
   model.position.set(t.x,t.y,-t.s);model.rotation.set(0,t.rot,0);model.scale.setScalar(t.h);model.updateMatrixWorld();drawTree(model)
  }
 }


 function residents(){
  if(folk.some(a=>a.emerald))return;
  const lines=[
   [0,10,'Herbalist','მკურნალი','Pick the yellow flowers before the sun reaches the doorstep. By noon the bees claim them.','ყვითელი ყვავილები მანამდე დაკრიფე, სანამ მზე ზღურბლს მოადგება. შუადღეს უკვე ფუტკრებისაა.'],
   [4,9,'Path keeper','ბილიკის მცველი','Keep the river on your right. Past the last wooden bridge you’ll hear the falls.','მდინარე მარჯვნივ მოიტოვე. ბოლო ხის ხიდს რომ გასცდები, ჩანჩქერის ხმას გაიგონებ.'],
   [1,13,'Weaver','ფეიქარი','See the red thread on my washing line? I dyed it with madder from the lower fields.','წითელ ძაფს ხედავ თოკზე? ქვედა მინდვრების ენდროთი შევღებე.'],
   [5,2,'Mason','ქვისმთლელი','My grandfather laid the keystone. He made the whole village walk across at once.','ხიდის თაღის ბოლო ქვა ბაბუამ ჩასვა. მერე მთელი სოფელი ერთად გადაატარა ხიდზე.'],
   [8,3,'Shepherd','მწყემსი','When the mist covers both towers I bring the flock home.','ნისლი ორივე კოშკს რომ დაფარავს, ფარა შინ მომყავს.'],
   [12,11,'Orchard keeper','მებაღე','The wind shakes the pears loose. Listen for them in the grass.','ქარი მსხალს ჩამოყრის ხოლმე. ყური დაუგდე, ბალახში როგორ ცვივა.'],
   [3,7,'Watchman','მცველი','From the eastern tower I can see the pass all the way to the king’s road.','აღმოსავლეთის კოშკიდან უღელტეხილიც ჩანს და მეფის გზაც.'],
   [10,0,'Carpenter','დურგალი','A round door takes twice the work. My daughter insisted.','მრგვალ კარს ორჯერ მეტი შრომა უნდა. ჩემმა გოგომ აიჩემა.']
  ];
  for(const [i,id,role,roleKa,en,lineKa] of lines){
   const h=homes[i],q=at(h,-2.3,4.46),a=castCitizen(actor('Villager'),id);
   const tour=[[0,0],[2.1,1],[4.2,-.17],[2.5,-.9]].map(([x,z])=>[x*h.c+z*h.v,x*h.v-z*h.c]);
   folk.push(Object.assign(a,q,{homeX:q.x,homeS:q.s,civilian:true,emerald:true,placed:true,tour,index:0,variant:i%5,speech:null,role,roleKa,en,lineKa}))
  }
 }
 const px=x=>95+(x+1136)*1862/3996,py=s=>218+(2128-s)*1012/2176;
 function parchment(c,{line,icon,wash,fir,peak}){
  let z=456;const r=()=>((z=Math.imul(z,1664525)+1013904223>>>0)/4294967296);
  c.save();c.beginPath();c.rect(px(2221)-1,py(1040)-1,px(2860)-px(2221)+2,py(-48)-py(1040)+2);c.clip();
  const color=c.createLinearGradient(px(2221),0,px(2860),0);
  for(const [stop,tone] of [[0,'#687553'],[.17,'#969976'],[.37,'#93a460'],[.51,'#cbbe78'],[.7,'#8d9d5a'],[.88,'#7e8866'],[1,'#adad89']])color.addColorStop(stop,tone);
  c.fillStyle=color;c.fillRect(px(2221)-2,py(1040)-2,304,512);
  for(let i=0;i<800;i++){
   const x=2221+r()*639,s=r()*1088-48;
   wash(px(x),py(s),6+r()*22,4+r()*12,i%3===0?'#e9d6934f':'#364d392a')
  }
  for(let i=0;i<980;i++){
   const x=px(2221+r()*639),y=py(r()*1088-48);
   line('M'+x+' '+y+' l'+(3+6*r())+' -2','#293e2e29',.55)
  }
  for(let s=1029;s> -30;s-=25+17*r()){
   for(const side of signs){
    if(side<0&&abs(s-510)<70+54*r())continue;
    for(let j=0;j<2;j++)icon(px(2540+side*(175+j*86+60*r())),py(s),.47+r()*.62,peak)
   }
  }
  for(let i=0;i<228;i++){
   const s=20+r()*947,x=2540+(i%2?1:-1)*(94+r()*91);
   if(road(x,s)[0]>11)icon(px(x),py(s),.52+.5*r(),fir)
  }
  for(let x=2325;x<2850;x+=55)icon(px(x),py(949+r()*40),1+r()*.5,peak);
  let path='';
  for(let s=895;s>=76;s-=3)path+=(path?'L':'M')+px(river(s))+' '+py(s);
  line(path,'#374346',8.5);line(path,'#548b8b',6.2);line(path,'#aed6bb',1.52);
  icon(px(2544),py(878),1,()=>{
   line('M-15 3L-11-13L7-16L15 3Z','#3d4639',1,'#797461');
   line('M-7-11Q-4 1-10 7L8 9Q2 2 4-12Z','#345053',1,'#9cd4d4');
   line('M-4-10L-5 3M1-11L2 4','#eef6d5',1.6)
  });
  for(const a of towers)icon(px(a.x),py(a.s),1,()=>{
   line('M-6 2L-5-16L-7-20L0-25L6-21L4-16L6 1Z','#3e3429',1.05,'#b7a678');
   line('M0-19L5-19L5 1L0 2Z','#4f402d',.83,'#736444');
   line('M-3-16V-12M2-16V-12','#3d3323',1.4)
  });
  for(const a of homes)icon(px(a.x),py(a.s),.85,()=>{
   line('M-10 2Q-7-12 4-8Q9-6 10 2Z','#3a4028',1,'#78813f');
   line('M-7 2Q-6-8 3-5Q7-4 7 2Z','#3a3020',.93,'#e0be7b');
   c.beginPath();c.arc(0,-1.2,3.04,0,tau);c.fillStyle=['#29677a','#9f3f25','#e3a12c','#486139'][a.color];c.fill();c.stroke()
  });
  c.restore()
 }
 function map(c,zoom,p){
  if(p&&(p.x<2160||p.s>1140))return;
  const mini=!!p,detail=mini||zoom>2.4;
  c.save();c.lineJoin=c.lineCap='round';
  for(const outline of [true,false])for(const {pts,w,spur} of roads){
   if(spur&&!detail)continue;
   c.strokeStyle=outline?'#4e442b':spur?'#c7a361':'#ead198';
   c.lineWidth=(outline?2.9:0)/(mini?1:zoom)+max(w*.73,3.8/zoom);
   c.beginPath();for(const q of pts)c.lineTo(q.x,q.s);c.stroke()
  }
  for(const b of bridges){
   c.fillStyle='#493726';c.fillRect(b.x-16,b.s-5,32,10);
   c.fillStyle='#ebd7ab';c.fillRect(b.x-16,b.s-2.9,32,5.8)
  }
  if(detail)for(const a of homes){
   c.save();c.translate(a.x,a.s);c.rotate(a.yaw);
   c.beginPath();c.ellipse(0,4,8.4,6.3,0,0,tau);c.fillStyle='#797e40';c.fill();c.strokeStyle='#4a3721';c.lineWidth=1.2;c.stroke();
   c.fillStyle='#e3ba79';c.fillRect(-6,-.53,12,3.8);c.fillStyle=['#287b98','#b63d29','#f5b62f','#53764b'][a.color];c.fillRect(-1.6,-1.32,3.2,3.2);
   c.restore()
  }
  if(p||zoom>=1.65)for(const a of pins){
   if(!mini&&a!==pins[0]&&(zoom<1.65||a===pins[1]&&zoom<3.6))continue;
   c.save();c.translate(a.x,a.s);c.scale(1/zoom,-1/zoom);
   c.beginPath();c.arc(0,0,mini?2.8:6,0,tau);c.fillStyle='#ffe19b';c.fill();c.strokeStyle='#352c18';c.lineWidth=mini?1:2;c.stroke();
   if(!mini){
    if(a===pins[0]&&zoom<1.4){
     c.font='bold 85px Georgia,serif';c.textAlign='center';c.lineWidth=6;
     c.strokeStyle='#43361eb3';c.fillStyle='#fae0a2';c.strokeText('4',0,211);c.fillText('4',0,211)
    }
    c.font='bold '+(a===pins[0]?37:28)+'px Kartuli,Georgia,serif';c.textAlign='center';
    c.strokeStyle='#292515';c.fillStyle='#ffe4ac';c.lineWidth=5;
    const y=a===pins[0]?61:-23,txt=L(a.en,a.ka);c.strokeText(txt,0,y,292);c.fillText(txt,0,y,292)
   }
   c.restore()
  }
  c.restore()
 }
 const craft={tile,box,arch,cobble,sprayMesh,groveModel,farTree,clump,tufts,spray};
 return {craft,shade,grade,deck,wet,build,draw,residents,parchment,map,pins,route,bridges,roads,homes,trees,pieces,river,level,at}
})();
