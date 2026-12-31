// Blackthorn Hollow. The pass from the south and the caravan spur from
// the west use the same samples as the terrain and world map.
const blackthorn=(()=>{
 const {sin,cos,floor,ceil,abs,hypot,max,min,sqrt,PI}=Math,tau=2*PI;
 const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
 const crownMix=(x,s)=>ease((172-hypot(x+65,(s-939)*1.22))/77);
 const inside=p=>!!p&&p.x>2221&&p.s>1040;
 const sides=[-1,1];
 let seed=490271;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const {tile,box,arch,cobble,sprayMesh,groveModel,farTree,clump,spray}=emerald.craft;
 const court=[2536,1512,24],west=[2336,1564,19],east=[2720,1524,28],north=[2520,1808,40];
 const pass=[2610,810,20],trade=[2130,1627,15],fork=[2536,1464,24],gate=[2536,1544,24];
 const south=[2624,1228,23],keep=[2576,1980,55],stone=[2392,1748,28],mirror=[2684,1740,32],stag=[2412,1328,26];
 const pins=[
  [court,'coven','Witches’ Court','ჯადოქრების ეზო'],
  [west,'chain','Kaji Crossing','ქაჯების გადასასვლელი'],
  [east,'thorn','The Thorn Wood','ეკლიანი ტყე'],
  [north,'coil','Serpent’s Well','გველის ჭა'],
  [south,'ash','Ash Gate','ფერფლის კარიბჭე'],
  [keep,'nightkeep','The Bell Keep','სამრეკლო'],
  [stone,'ironhill','Devi’s Barrow','დევის სამარხი'],
  [mirror,'veilpool','The Mirror Stones','სარკის ქვები'],
  [stag,'whitehooves','White Hoof Glade','თეთრი ჩლიქის ველი']
 ].map(([[x,s,y],id,en,ka],i)=>({x,s,y,en,ka,id,i}));
 landmarks.push(...pins);
 const roads=[],nodes=new Map(),bins=new Map(),mw=768,mh=1344,mask=new Uint8Array(mw*mh);
 function node(x,s,y){
  const k=x+'~'+s;if(!nodes.has(k))nodes.set(k,{x,s,y,links:[]});return nodes.get(k)
 }
 function road(rows,w=5){
  const pts=[];
  for(let l=1;l<rows.length;l++){
   const b=rows[l],a=rows[l-1],n=ceil(hypot(a[0]-b[0],a[1]-b[1])/5);
   for(let i=0;i<n;i++)pts.push(node(...a.map((v,k)=>mix(v,b[k],i/n))))
  }
  pts.push(node(...rows.at(-1)));roads.push({pts,w});
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i];a.links.push(b);b.links.push(a);
   const x=b.x-a.x,s=b.s-a.s,seg={a,x,s,y:b.y-a.y,inv:1/(x*x+s*s)};
   for(let t=floor((a.s-42)/32);t<=floor((a.s+42)/32);t++)for(let j=floor((a.x-42)/32);j<=floor((a.x+42)/32);j++){
    const key=t*128+j;if(!bins.has(key))bins.set(key,[]);bins.get(key).push(seg)
   }
   for(let v=floor(a.s)-10;v<=a.s+10;v++)for(let u=floor(a.x)-10;u<=a.x+10;u++){
    const X=u+.5-a.x,S=v+.5-a.s,t=max(0,min(1,(X*x+S*s)*seg.inv)),d=hypot(X-t*x,S-t*s);
    const j=(u-2112)+mw*(v-800);
    if(j>=0&&j<mask.length)mask[j]=max(mask[j],Math.round(ease((w*.5+1.1-d+.29*cos(u*.68+v))/2)*255))
   }
  }
 }
 road([pass,[2632,844,23],[2640,887,31],[2656,938,38],[2672,990,30],[2652,1040,22],[2640,1104,16],[2616,1176,21],south,[2584,1308,17],[2592,1352,19],[2556,1412,23],fork,court,gate,[2536,1608,24],[2512,1696,33],north,[2568,1900,49],keep],5.5);
 road([trade,[2184,1628,15],[2224,1616,15],[2276,1604,18],west,[2392,1544,19],[2468,1544,23],[2492,1512,24],court,[2584,1512,24],[2648,1496,19],east]);
 road([west,[2324,1660,23],stone,[2464,1744,33],north,[2604,1800,35],mirror,[2740,1628,34],east],4);
 road([west,[2316,1444,20],stag,[2476,1356,29],fork],4);
 road([stag,[2500,1248,19],south,[2700,1312,21],east],4);
 function nearest(x,s){
  const arr=bins.get(floor(x/32)+floor(s/32)*128);
  let d=1600,y=0;
  if(arr)for(const q of arr){
   const X=x-q.a.x,S=s-q.a.s,f=min(1,max(0,(X*q.x+S*q.s)*q.inv));
   const r=(X-q.x*f)**2+(S-q.s*f)**2;
   if(r<d){d=r;y=q.a.y+f*q.y}
  }
  return [sqrt(d),y]
 }
 const track=(x,s)=>nearest(x,s)[0];
 const chapels=[[2712,1569,.53,31],[2456,1311,2.84,24],[2281,1577,PI,21],[2555,1963,-.86,56]];
 const heights=new Map();
 function grade(x,s,base){
  if(s<798||x<2112||s>2128||x>2860)return base;
  const grid=x%4===0&&s%4===0,k=grid?x+s*4096:0;
  if(grid&&heights.has(k))return heights.get(k);
  const [d,y]=nearest(x,s);
  const t=ease(min(x-2221,s-1040,2860-x,2128-s)/48);
  const a=.84*sin(x*.047+s*.013)+cos(.029*s-.016*x)+.57*sin(.125*x+.083*s);
  const wall=ease((abs(x-2536)+a*16-182)/86)+ease((s-1975+a*13)/94);
  const spire=ease((.6*sin(.045*x+.024*s)+.65*cos(.048*s-.035*x)+.36*a-.48)/.9);
  let h=mix(base,17+.031*max(0,s-1410)+a*4.1+spire*(24+11*sin(s*.057))+wall*(70+12*a)+1.8*sin(.27*x+.14*s),t);
  const cut=d<40?ease((36-d)/26)*ease((s-810)/24)*ease((x-2130)/22):0;
  h=mix(h,y,cut);
  for(const p of pins){
   const dx=abs(p.x-x),ds=abs(p.s-s);
   if(dx>62||ds>64)continue;
   const r=p.i===0?max(dx,ds*.84):hypot(dx,ds);
   h=mix(h,p.y,ease(((p.i?30:51)-r)/13))
  }
  for(const [a,b,angle,rise] of chapels){
   if(abs(x-a)>20||abs(s-b)>20)continue;
   h=mix(h,rise,ease((19-hypot(x-a,s-b))/9)*ease((d-4)/5))
  }
  if(grid)heights.set(k,h);return h
 }
 function closest(p){
  let best=Infinity,out;
  for(const n of nodes.values()){const d=(n.x-p.x)**2+(n.s-p.s)**2;if(d<best){best=d;out=n}}
  return out
 }
 function path(from,to){
  const local=t=>pins.some(q=>distance(q,t)<3);
  if(!local(to)&&!(inside(from)&&[...emerald.pins,...highroad.pins,kingPalace.pin,riverfolk.pin].some(q=>distance(q,to)<3)))return null;
  const anchor=emerald.roads.flatMap(q=>q.pts).find(q=>q.x===2610&&q.s===810);
  const westGate=highroad.pins[5];
  const other=inside(from)?to:from,viaSouth=other.x>2330&&other.s<1040;
  const hub=viaSouth?anchor:westGate;
  const a=closest(inside(from)?from:hub),b=closest(local(to)?to:hub),queue=[a],prev=new Map([[a,null]]);
  for(const p of queue){
   if(p===b)break;
   for(const q of p.links)if(!prev.has(q)){prev.set(q,p);queue.push(q)}
  }
  const route=[];
  for(let p=b;p;p=prev.get(p))route.push({x:p.x,s:p.s});
  function lead(p,q){
   if(viaSouth)return emerald.route(p,q,true)||[p,q];
   return pathRoute(p,q)
  }
  const start=inside(from)?[from]:lead(from,{x:hub.x,s:hub.s});
  const end=local(to)?[to]:lead({x:hub.x,s:hub.s},to);
  return [...start,...route.reverse(),...end]
 }

 // The cloud deck is world-locked. Both renderers sample the same diffuse
 // scans and fork mask, and animate a separate, faster bank of low clouds.
 const maps=['nightWall','nightCliff','nightFlags','nightHeather'];
 for(const name of maps)atlasSize[name]=[512,512];
 const skies={};
 function loadMaps(art){
  const img=art['night-stone'];
  for(const [i,name] of maps.entries()){
   const map=textures[name]=sample(img,4+(i&1)*627,4+(i>>1)*627,619,619,512);
   map.repeat=true;
   const a=map.data;
   for(let k=0;k<a.length;k++){
    const b=a[k],lum=((b&255)+2*(b>>8&255)+(b>>16&255))>>2;
    a[k]=(b&0xffffff)|(lum<<24)
   }
   for(const stride of [1,512])for(let j=0;j<512;j++)for(let d=0;d<14;d++){
    const p=j*(stride===1?512:1)+stride*d,q=p+stride*(511-2*d),weight=.5*ease(1-d/14);
    let l=0,r=0;
    for(let shift=0;shift<32;shift+=8){
     const v=a[p]>>>shift&255,w=a[q]>>>shift&255;
     l|=Math.round(mix(v,w,weight))<<shift;r|=Math.round(mix(w,v,weight))<<shift
    }
    a[p]=l;a[q]=r
   }
  }
  delete art['night-stone'];
  for(const name of ['storm-drift']){
   const c=canvas(1920,640),{width:w,height:h}=c.canvas;
   c.drawImage(art[name],0,0,w,h);delete art[name];
   // Blend the cylinder seam in the storm banks.
   const frame=c.getImageData(0,0,w,h),px=frame.data;
   for(let y=0;y<h;y++)for(let x=0;x<44;x++){
    const t=ease(1-x/44)*.5;
    for(let b=0;b<3;b++){
     const l=4*(y*w+x)+b,r=4*(y*w+w-x-1)+b,a=px[l],v=px[r];
     px[l]=mix(a,v,t);px[r]=mix(v,a,t)
    }
   }
   c.putImageData(frame,0,0);
   skies[name]=c.canvas;textures[name]=tex(c)
  }
  const bolt=canvas(512,512);
  let state=7182;
  const sampleRand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  function strike(x,y,end,bend,power){
   const path=[[x,y]];
   while(y<end){
    y+=1.4+sampleRand()*5.4;x+=bend+(sampleRand()-.5)*11;
    path.push([x,y]);
    if(power>.38&&sampleRand()<.076)strike(x,y,min(end+23,y+45+sampleRand()*102),sampleRand()*7.8-3.9,power*.48)
   }
   for(const [w,a] of [[35,.035],[13,.09],[4,.39],[1.58,1]]){
    bolt.beginPath();bolt.strokeStyle='rgba(206,228,255,'+a*power+')';bolt.lineWidth=w*power;
    bolt.lineJoin='round';
    for(const [x,y] of path)bolt.lineTo(x,y);
    bolt.stroke()
   }
  }
  strike(230,-12,478,.39,1);
  skies.forks=bolt.canvas;textures.forks=tex(bolt)
 }
 function paintSky(yaw,fade){
  if(!skies.forks||cam.hz<=0)return;
  const w=weatherManager,flow=skies['storm-drift'],h=.59*F;
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,cam.hz);ctx.clip();
  const fog=skyHex(15);
  for(let i=0;i<=1;i++){
   const width=F*tau/(3+i);
   const phase=((.31+yaw*(3+i)/tau+now*(i?.0021:.00063))%1+1)%1;
   ctx.globalAlpha=fade*(i?.108:1);
   for(let j=-1;j<=1;j++)ctx.drawImage(flow,W*.5+width*(j-phase),cam.hz-h,width+1,h)
  }
  ctx.globalAlpha=fade*(.065+.29*darkness);
  ctx.fillStyle='#08132a';ctx.fillRect(0,0,W,H);
  const m=-.32-yaw,angle=Math.atan2(sin(m),cos(m));
  if(abs(angle)<1.21){
   const x=W*.5+F*Math.tan(angle),y=cam.hz-.274*F/cos(angle),r=F*.028;
   halo(x,y,r*6.4,'#c8e7ef',fade*.28);
   ctx.save();ctx.globalAlpha=fade*.47;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.clip();
   ctx.fillStyle='#f6f3dc';ctx.fillRect(x-r,y-r,2*r,2*r);
   ctx.globalAlpha=fade*.38;ctx.drawImage(flow,x-r,y-r,2*r,2*r);ctx.restore()
  }
  if(w.bolt>.02){
   ctx.globalCompositeOperation='lighter';ctx.globalAlpha=w.bolt*fade;
   for(let i=0;i<5;i++){
    const a=w.fork+i*tau/5-yaw;
    if(cos(a)>.36)ctx.drawImage(skies.forks,W*.5+F*(Math.tan(a)-.255),cam.hz-.52*F,F*.51,F*.49)
   }
   ctx.globalCompositeOperation='source-over'
  }
  const veil=ctx.createLinearGradient(0,cam.hz-h*.31,0,cam.hz);
  veil.addColorStop(0,'transparent');veil.addColorStop(1,fog);
  ctx.globalAlpha=fade;ctx.fillStyle=veil;ctx.fillRect(0,cam.hz-h*.31,W,h*.32);ctx.restore()
 }

 function winterSky(yaw,k){
  if(!skies.forks||cam.hz<1)return;
  const t=weatherManager.time.timeOfDay,rose=max(0,1-abs(t-18.85)/2.1);
  const width=F*tau/3,phase=((.34+yaw*3/tau+now*.00071)%1+1)%1;
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,cam.hz);ctx.clip();
  ctx.globalAlpha=(.5+.49*rose)*k;
  for(let j=-1;j<=1;j++)ctx.drawImage(skies['storm-drift'],W*.5+width*(j-phase),cam.hz-.72*F,width+1,F*.72);
  ctx.globalAlpha=.41*k;ctx.fillStyle='#154055';ctx.fillRect(0,0,W,cam.hz);
  const a=-yaw-.25;
  if(rose>0&&cos(a)>.33){
   ctx.translate(W*.5+F*Math.tan(a),cam.hz-.125*F);ctx.scale(1,.41);
   const g=ctx.createRadialGradient(0,0,0,0,0,F*.672);
   g.addColorStop(0,'#ff9983');g.addColorStop(.49,'#ff686da0');g.addColorStop(1,'#d3609700');
   ctx.fillStyle=g;ctx.globalAlpha=.93*rose*k;ctx.fillRect(-F,-F,2*F,2*F)
  }
  ctx.restore()
 }
 const slate=tile('nightCliff',0xa2acba),rock=tile('nightCliff',0x7e8798),ashlar=tile('nightWall',0xb9c6db);
 const bark=tile('valleyOak',0x6e6867),blood=tile('valleyOak',0x983037);
 const iron={...paint(0x494252,.42),coat:2},brass={...paint(0xc8944a,.43),coat:2};
 const ember={...paint(0xff9127,.26),candle:.96},bone=paint(0xd5c7a2,.08),dark=paint(0x160f18),red=paint(0x721c24);
 const fireglass={...paint(0x7ad9c5),coat:1},ash=paint(0x696169);
 const pieces=[],groves=[],templates=new Map(),burners=[];
 const orb=(g,m,x,y,z,w,h=w,d=w,n=9)=>oval3(g,'Carving',m,x,y,z,w,h,d,n,6);
 const shaft=(g,m,a,b,r,R=r,k=7)=>rod(g,'Shaft',m,a,b,r,R,k);
 function tube(g,m,points,r,n=7){
  for(let j=1;j<points.length;j++)shaft(g,m,points[j-1],points[j],r[j-1],r[j],n)
 }
 function fixed(key,x,s,y,angle,r,far,make,scale=1){
  if(!templates.has(key)){
   const g=joint(null,key);make(g);templates.set(key,bakeScenery(g))
  }
  const g=templates.get(key).clone();g.position.set(x,y,-s);g.rotation.y=angle;g.scale.setScalar(scale);g.updateMatrixWorld(true);
  pieces.push({x,s,r:r*scale,g,far})
 }
 function solid(x,s,w,d,h){
  barriers.push({x,s,w,d,h,wildland:true,blackthorn:true})
 }
 // A pair of related masonries. Blackthorn has narrow slate belts and
 // bronze finials. Wind-packed snow overhangs the Highland eaves.
 const tileRoof=tile('nightCliff',0x516079),lead={...tile('lacquer',0x565c6e,.28),coat:1};
 const granite=tile('nightWall',0x818e9c),greenGlass={...paint(0x49eee2,.45),coat:2,spirit:true};
 const snowLight={...paint(0xb4dcec,.16),spirit:true};
 function ring(g,m,y,r,h=.25,n=16){
  const R=r+h*.29;
  form(g,'Moulding',m,[[y+h,r*.96,r*.96],[y+h*.73,R,R],[y+h*.29,R,R],[y,r*.93,r*.93]],n,(p,a,j,u)=>{p[3]=u*max(1,r*2);p[4]=-.35*p[1]})
 }
 function lancet(g,x,y,z,w,h,m,trim=true){
  const frame=joint(g,'Deep reveal',x,y,z);
  // Narrow pointed extrados, two layers of mullions and a recessed slit.
  for(const [mat,k,d] of [[dark,1,0],[m,.68,.041]]){
   grid(frame,'Lancet',mat,2,5,(u,v)=>{
    const q=v**.74;
    return [(u-.5)*w*k*(.016+.984*min(1,(3.45*q)**.76)),h*(.94-q)*(.75+.25*k),d]
   })
  }
  if(!trim)return;
  for(const a of sides){
   const b=a*w*.55;
   tube(frame,slate,[[b,-.124,0],[b,h*.65,0],[b*.81,h*.81,0],[0,h*.991,0]],[.094,.108,.093,.091],6)
  }
  shaft(frame,iron,[0,0,.079],[0,h*.87,.079],.044,.04,5);
  shaft(frame,iron,[-.38*w,h*.54,.073],[.38*w,h*.54,.073],.045,.046,5);
  box(frame,slate,0,-.105,.047,w*1.38,.192,.34)
 }
 function spire(g,r,h,ice=false,far=false){
  // A flared bell profile with stepped slate courses, eight metal seams
  // and a copper spike. The silhouette stays the same at the far tier.
  const rings=[],count=far?6:13;
  const radius=t=>r*(.016+.865*(1-t)**1.26+.119*(1-t)**8);
  for(let j=count;j>0;j--){
   const a=j/count,b=(j-1)/count;
   const u=radius(a),v=radius(b);
   rings.push([h*a,u,u],[h*b,v+r*.024,v+r*.024],[h*b-.061,v,v])
  }
  form(g,'Coursed slate',ice?tile('nightCliff',0xe3f6ff):tileRoof,rings,16,(p,a,j,u)=>{
   p[3]=u*5;p[4]=-p[1]*.42
  });
  ring(g,lead,-.27,r,.36);
  if(ice){
   // The lee side holds a broken crust on each slate course.
   grid(g,'Windward snow',snowCap,21,6,(u,v)=>{
    const a=.61+u*4.48,t=1-v*(.91+.072*sin(14*a)+.017*cos(23*a));
    const d=radius(t)+r*.031;
    return [sin(a)*d,h*t,cos(a)*d]
   })
  }
  if(ice)ring(g,snowCap,-.034,r*1.035,.21);
  if(!far)for(let j=0;j<8;j++){
   const a=j*PI/4;
   const path=[0,.16,.46,.79,1].map(t=>[sin(a)*radius(t)*1.018,h*t,cos(a)*radius(t)*1.018]);
   tube(g,ice?snowCap:lead,path,[.087,.086,.065,.049,.029],5)
  }
  shaft(g,brass,[0,h-.62,0],[0,h+1.47,0],.129,.013,8);
  orb(g,brass,0,h+.158,0,.182,.26,.182,7)
 }
 function turret(g,x,y,z,r,h,ice=false,far=false){
  const q=joint(g,'Watch turret',x,y,z);
  form(q,'Dressed masonry',ice?granite:ashlar,[[h,r*1.065,r*1.065],[h-1.45,r*1.03,r*1.03],[h-2.16,r*.938,r*.938],[.4,r,r],[-.9,r*1.09,r*1.09]],16,(p,a,j,u)=>{
   p[3]=u*max(2,Math.round(r*2));p[4]=-p[1]*.358
  });
  for(const d of [h-2.1,h-.31])ring(q,slate,d,r*1.067);
  for(let j=0;j<8;j++){
   const f=joint(q,'Arcade');f.rotation.y=tau*j/8;
   lancet(f,0,h-1.92,r*1.064,min(r*.55,.89),1.66,j%3===2?dark:ice?snowLight:ember,false);
   if(!far&&j%2===0)lancet(f,0,max(.33,h*.37),r*.989,min(r*.5,.79),min(2.4,h*.36),j?dark:ember,false)
  }
  spire(joint(q,'Finial',0,h+.1,0),r*1.231,r*(ice?2.39:2.91)+.73,ice,far)
 }
 function steepHall(g,ice=false,far=false){
  const wall=ice?granite:ashlar;
  box(g,wall,0,2.7,0,9.2,8,13.1,.98);
  for(const d of sides){
   const q=joint(g,'Gable');if(d===-1)q.rotation.y=PI;
   grid(q,'Tympanum',wall,2,1,(u,v)=>[(u-.5)*9.11*(.005+.995*v),13.38-6.87*v,6.51,3*u,v*2.27]);
   // Slates overlap the steep gable. Model a soft snow lip and dark fascia.
   grid(q,'Slates',ice?snowCap:tileRoof,12,4,(u,v)=>{
    const x=5.52*v,y=13.49-v*7.56+.32*v**4,z=(u-.5)*14.5;
    return [x,y,z,4.9*u,3.73*v]
   });
   for(const sign of sides)shaft(q,lead,[0,13.47,7.25*sign],[5.49,6.21,7.25*sign],.155,.213,7);
   shaft(q,lead,[5.48,6.17,-7.24],[5.48,6.17,7.24],.199,.192);
   for(let j=-1;j<=1;j++)lancet(q,j*1.52,3.08,6.63,1.02,j?4.82:6.38,ice?snowLight:ember,!far);
   for(let j=-2;j<=2;j++){
    const face=joint(q,'Reliquary');face.rotation.y=PI/2;
    lancet(face,j*2.4,2.16,4.64,.96,3.78,j===1?dark:ice?snowLight:ember,false);
    if(!far)box(face,slate,j*2.4-1.19,2.43,4.8,.55,7,1.18,.54)
   }
   if(!far){
    arch(q,brass,0,10.04,6.67,.62,.095);
    for(let j=0;j<6;j++)shaft(q,brass,[0,10,6.7],[.58*sin(j*PI/3),10+.58*cos(j*PI/3),6.7],.083,.021,5);
    const door={...tile('lacquer',0x683c36),coat:1};
    box(q,door,0,1.19,6.67,2.58,2.55,.17);
    arch(q,slate,0,2.31,6.71,1.33,.17,0,PI);
    for(let a of sides){
     box(q,slate,1.33*a,1.13,6.7,.31,2.39,.44);
     for(let y of [.48,1.99])shaft(q,iron,[a*1.26,y,6.83],[a*.21,y,6.83],.081,.044,6);
     arch(q,brass,a*.27,1.12,6.89,.107,.029)
    }
   }
  }
  shaft(g,ice?snowCap:lead,[0,13.56,-7.35],[0,13.56,7.35],.179)
 }
 function cloister(g){
  steepHall(g);
  for(const sign of sides)turret(g,sign*4.95,-.4,4.16,1.83,sign<0?10.38:13.43);
  turret(g,0,4,-4.33,2.52,12.4);
  for(const side of sides)for(let j=0;j<4;j++)box(g,slate,0,-.18-j*.21,side*(7.49+j*.51),5.54+j*.35,.39,.7)
 }
 function mourner(g){
  // One continuous hem sweeps out over the broken plinth. Scalloped
  // basalt folds catch the light from the hanging censer.
  for(const [y,r] of [[-.31,1.41],[.13,1.29],[.54,1.12]])ring(g,slate,y,r,.481,12);
  form(g,'Carved mantle',slate,[[5.18,.35,.29],[4.92,.86,.572],[4.21,.773,.616],[3.37,.665,.601],[2.48,.836,.617],[1.44,.949,.864],[.89,1.178,.992]],38,(p,a,j,u)=>{
   const w=.102*cos(11*a+j*.24)+.031*cos(5*a);
   p[0]+=w*sin(a);p[2]+=w*cos(a);p[3]=3*u;p[4]=-p[1]*.59
  });
  orb(g,rock,0,5.25,.11,.712,.926,.682,16);
  orb(g,dark,0,5.14,.55,.482,.664,.431,13);
  for(const d of sides){
   tube(g,slate,[[0,6.17,.36],[.49*d,5.77,.67],[.662*d,5.09,.816],[.54*d,4.4,.75]],[.19,.167,.129,.19],8);
   tube(g,rock,[[.63*d,4.59,.12],[.89*d,3.58,.57],[.41*d,3.929,1.218]],[.391,.412,.23],10);
   orb(g,slate,.306*d,3.92,1.326,.201,.226,.269);
   for(let j=0;j<13;j++)arch(g,iron,d*(.26-.013*j),3.8-j*.121,1.451,.093,.024,0,tau,8)
  }
  orb(g,greenGlass,0,2.193,1.461,.286,.385,.286);
  for(const y of [1.91,2.475])orb(g,brass,0,y,1.46,.357,.12,.357)
 }
 function outcrop(g,v){
  for(let k=0;k<4;k++){
   const x=sin(k*9+v)*.43,z=cos(k*17+v)*.358,h=.54+.57*sin(k*3.6+v)**2;
   form(g,'Sheared gneiss',k?slate:rock,[[h,.068,.087],[h*.839,.331,.292],[h*.42,.441,.474],[.04,.576,.559],[-.72,.66,.577]],13,(p,a,j,u)=>{
    const l=1+.16*sin(3*a+k)+.067*cos(5*a+j)+.08*sin(7*a);
    p[0]=p[0]*l+x+p[1]*.19;p[2]=p[2]*l+z;p[1]+=.062*cos(4*a+k)+.092*sin(2*a+j);
    p[3]=1.31*u;p[4]=-p[1]*.67
   })
  }
 }
 function surroundings(){
  // Moon chapels and the sleeping bell tower face the walking routes.
  for(const [x,s,a] of chapels){
   const y=floorLevel(x,s);
   fixed('Night chapel',x,s,y,a,27,311,cloister);
   solid(x,s,14,14,13)
  }
  for(const i of [3,7]){
   const p=pins[i];
   for(const d of sides){
    const x=p.x+8.95*d,s=p.s+(i===3?4.1:-1.3);
    if(track(x,s)>2.53){
     fixed('Keeper of names',x,s,p.y,-d*.68,11,118,mourner,1.24);
     solid(x,s,2.71,2.71,6)
    }
   }
  }
  const rubble=[];let n=347;
  const r=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  for(const {pts} of roads)for(let j=2;j<pts.length-1;j+=2){
   const p=pts[j],b=pts[j-1],d=r()<.5?1:-1,l=1.24+r()*1.64;
   const x=p.x+(p.s-b.s)*d*l,s=p.s-(p.x-b.x)*d*l;
   if(!inside({x,s})||pins.some(a=>hypot(x-a.x,s-a.s)<(a.i?17:32))||track(x,s)<4.9||!pointOpen(x,s,1.4))continue;
   const k=.47+r()**2*2.2;
   fixed('Schist '+j%3,x,s,floorLevel(x,s)-.08,j,2.1,94,g=>outcrop(g,j%3),k);
   if(k>1.18)rubble.push([x,s,k*1.34,k*1.23,k])
  }
  for(const dims of rubble)solid(...dims)
 }

 function tower(g){
  // Faceted masonry courses, battered plinth, recessed lancets and a
  // broken crown. Repeat the stone at physical scale around the tower.
  form(g,'Basalt drum',ashlar,[[21.2,3.38,3.38],[20.6,3.48,3.48],[19.6,3.16,3.16],[4,3.84,3.84],[2,4.26,4.26],[-4,4.41,4.41]],22,(p,a,j,u)=>{p[3]=u*7;p[4]=-p[1]*.32});
  for(const [y,w] of [[.54,4.4],[2,4.35],[9,3.82],[15,3.55],[19.46,3.49],[20.94,3.78]]){
   form(g,'Eroded ledge',slate,[[y+.56,w-.23,w-.23],[y+.44,w,w],[y+.24,w+.04,w+.04],[y,w-.14,w-.14]],22,(p,a,j,u)=>{p[3]=u*9;p[4]=.4*j})
  }
  for(let j=0;j<12;j++){
   const q=joint(g,'Battlement');q.rotation.y=tau*j/12;
   const h=1.16+1.91*(.51+.5*cos(j*4.72));
   if(j!==4&&j!==9)box(q,ashlar,0,21.14+h/2,3.08,1.33,h,1.1,.86);
   if(j%2)continue;
   for(const y of [6,12.1,17.42]){
    const z=4.04-y*.038;
    box(q,dark,0,y,z,.88,2.18,.24);
    arch(q,slate,0,y+1,z+.13,.52,.124,0,PI,12);
    for(const sign of sides)box(q,slate,sign*.5,y,z+.11,.19,2.11,.33);
    if(j%4===0||y>16)box(q,ember,0,y,z+.15,.152,1.69,.042)
   }
  }
  // Recess the lantern behind the parapet and taper the roof in thirteen courses.
  turret(g,0,19.8,0,2.67,5.16,false);
  for(let j=0;j<8;j++){
   const a=j*PI/4;
   const p=joint(g,'Buttress');p.rotation.y=a;
   box(p,slate,0,5.26,3.799,.804,11.26,1.13,.63);
   box(p,rock,0,11.12,3.63,.663,.89,.77,.41)
  }
 }
 function gateway(g){
  for(const side of sides){
   const x=side*5.75;
   for(let j=0;j<6;j++)box(g,j%2?ashlar:slate,x,j*1.38+.38,0,2.38-j*.056,1.4,3.23-j*.04,.98);
   for(const y of [.38,6.73,8.15])box(g,slate,x,y,0,2.77,.61,3.61);
   for(const k of [-1,0,1])shaft(g,iron,[x+k*.59,7.8,0],[x+k*1.17,14.1-1.3*abs(k),0],.25,.008);
   for(const near of sides){
    const banner=joint(g,'Votive banner',x,7.88,near*1.83);banner.rotation.y=near>0?0:PI;
    grid(banner,'Torn wool',blood,13,7,(u,v,i,j)=>[(u-.5)*1.79,-v*4.39-(j===7?.2+.71*sin(i*6.78)**2:0),.18*cos(9*u+v*2)+.19*v]);
    arch(banner,brass,0,-1.59,.24,.44,.047,0,tau,20);
    shaft(banner,brass,[0,-3.77,.24],[0,-.47,.24],.045);
    for(const sign of sides)shaft(banner,brass,[sign*.48,-2.3,.24],[0,-2.91,.24],.045)
   }
  }
  for(let i=0;i<23;i++){
   const q=joint(g,'Keystone',0,8,0);q.rotation.z=(i-11)*PI/23;
   box(q,i%3?ashlar:slate,0,5.47,0,.87,i===11?2.41:1.85,3.45,.76)
  }
  for(const z of [-1.73,1.73]){
   arch(g,rock,0,8,z,4.58,.21,0,PI,30);
   arch(g,slate,0,8,z,6.22,.154,0,PI,30)
  }
  for(let j=-19;j<=19;j++){
   const x=j*.254,y=8.64+.112*x*x;
   const q=joint(g,'Chain link',x,y,1.97);
   q.rotation.y=j%2?.96:-.28;q.scale.set(1,.7,1);
   arch(q,iron,0,0,0,.199,.048,0,tau,9)
  }
  shaft(g,iron,[0,8.64,1.97],[0,7.79,1.97],.054);
  form(g,'Cracked bronze bell',brass,[[7.91,.11,.11,2],[7.62,.52,.52,2],[6.88,.64,.64,2],[6.64,.9,.9,2],[6.56,.94,.94,2],[6.49,.89,.89,2]],18);
  orb(g,iron,0,6.57,2,.21)
 }
 function fire(g){
  form(g,'Brazier',iron,[[1.48,.39,.39],[1.37,.49,.49],[1.1,.24,.24],[.91,.12,.12],[.24,.18,.18],[.14,.28,.28],[-.21,.35,.35]],12);
  for(let i=0;i<7;i++){
   const a=i*tau/7,x=sin(a)*.41,z=cos(a)*.41;
   shaft(g,brass,[x*.47,1.01,z*.47],[x*1.18,1.82,z*1.18],.049,.021);
   orb(g,ember,x*.56,1.47,z*.56,.19,.12,.19)
  }
 }
 function light(x,s){
  const y=floorLevel(x,s);
  fixed('Coal basket',x,s,y,0,2,90,fire);
  solid(x,s,.76,.76,1.55);burners.push({x,s,y:y+1.48});
  if(typeof atmosphereLights!=='undefined')atmosphereLights.registerCampfire({x,s,y:y+1.65},{sector:9,base:2.2,always:true})
 }
 function circle(g){
  for(let j=0;j<3;j++){
   const r=[3.16,3.39,6.84][j];
   grid(g,'Signs cut in the earth',j===1?brass:slate,68,1,(u,v)=>[(r+v*(j===1?.057:.21))*cos(u*tau),.042,(r+v*(j===1?.057:.21))*sin(u*tau),u*8,v*.18],true)
  }
  for(let j=0;j<18;j++){
   const q=joint(g,'Inlay',0,.066,0);q.rotation.y=tau*j/18;
   for(const sign of sides)shaft(q,brass,[sign*.36,0,4.66],[0,0,3.62],.044,.026,4);
   shaft(q,brass,[0,0,4.14],[0,0,5.53],.029,.057,4)
  }
 }
 function stoneHorn(g){
  form(g,'Splintered black rock',slate,[[7.8,.06,.05,.41,-.76],[6.9,.49,.72,.31,-.47],[4.43,.93,.89,.14,-.12],[.32,1.42,1.32],[-2,1.76,1.43]],9,(p,a,j,u)=>{
   p[0]+=.16*cos(3*a+j);p[1]+=.28*sin(a*4+j);p[3]=u*2;p[4]=-p[1]*.23
  });
  for(let j=0;j<3;j++){
   const y=2.2+j*.89;
   for(const sign of sides)shaft(g,ember,[0,y-.24,1.19-j*.104],[.37*sign,y+.14,1.17-j*.104],.041,.017)
  }
 }
 function lodge(g){
  // Weathered witch houses, stone footings and overlapping plank roofs.
  box(g,ashlar,0,1.56,0,6.3,4.9,5.87,.91);
  for(const side of sides){
   const q=joint(g,'Rafters',0,5.17,0);q.rotation.z=-side*.678;
   for(let j=-5;j<=5;j++)box(q,j%3?bark:rock,side*2.31,.024*sin(j*9),j*.64,4.84,.29,.677);
   shaft(g,bark,[3.48*side,-.38,3.52],[3.28*side,2.56,3.52],.18,.13);
   shaft(g,bark,[4.1*side,1.97,3.41],[0,5.44,3.41],.19,.16);
   box(g,bark,side*2.2,1.48,2.9,1.17,1.42,.34);
   box(g,ember,side*2.2,1.53,3.1,.89,.96,.07);
   for(let j=-1;j<=1;j++)box(g,iron,side*2.2+.27*j,1.52,3.16,.061,1,.09)
  }
  box(g,bark,0,1.21,3.01,1.73,2.5,.28);
  arch(g,iron,0,1.6,3.24,.47,.064);
  for(let j=0;j<6;j++)shaft(g,bark,[-1.5,4.27,3.2],[j*.49-1.35,3.55+.34*sin(j),3.22],.047,.021);
  shaft(g,rock,[1.7,2,-.37],[1.91,6.1,-.37],.45,.38,8)
 }
 function ruin(p){
  const {x,s,y,i}=p;
  fixed('Moon dial',x,s,y,0,8,74,circle);
  if(i===0||i===4||i===5||i===1){
   const u=i===1?0:1,v=1-u,dx=i===0?19:i===5?12:i===1?10:-10;
   const X=x+dx*v,S=s+u*dx-v*3.57;
   fixed('Bell arch',X,S,y,v*PI/2,17,290,gateway);
   for(const side of sides){
    solid(X+u*5.75*side,S+v*5.75*side,u?2.7:3.5,v?2.7:3.5,10);
    if(i!==1){
     const a=X+side*13.2;fixed('Widow tower',a,S,y,side*.19,33,392,tower,i===4?.73:1);
     solid(a,S,8.29,8.29,21)
    }
   }
  }
  if(i===0){
   for(const side of sides){
    for(const d of [-12,12]){
     fixed('Witch lodge',x+side*19,s+d,y,side*PI/2,9,141,lodge);
     solid(x+side*19,s+d,7.06,6.47,5.7)
    }
    for(const v of [-6,6,15])light(x+side*4.28,s+v)
   }
  }else for(const side of sides){
   const a=i===1?6:3.74,b=i===1?3.64:6;
   let X=x+side*a,S=s-b;
   if(track(X,S)<2.21){X=x+side*7.7;S=s-3}
   if(track(X,S)>1.79)light(X,S)
  }
  for(let j=0;j<13;j++){
   const a=tau*j/13+.14,X=x+sin(a)*(i?13.54:29),S=s+cos(a)*(i?13.54:29);
   if(track(X,S)<4.84||!pointOpen(X,S,1.9))continue;
   fixed('Oath stone',X,S,y,-a,9,144,stoneHorn,.58+rand()*.68);
   solid(X,S,2.36,2.36,7)
  }
 }

 function hawthorn(g,low,kind){
  // A crooked trunk, fluted roots and three generations of fine branches.
  const wood=tile('valleyOak',0x867878);
  const leaves={...spray,tint:kind===1?0x799392:0x739599};
  const lean=kind===0?.055:-.045;
  form(g,'Lightning scar',wood,[[.84,.006,.008,0,-lean],[.63,.019,.021,-.023,-.004],[.36,.037,.041,0,lean],[.16,.043,.04,.019,.008],[.035,.071,.06],[0,.096,.091],[-.078,.13,.114]],low?6:12,(p,a,j,u)=>{
   p[0]+=.004*cos(3*a+j);p[2]+=.004*sin(a*5+j);p[3]=u*2;p[4]=-p[1]*3.4
  });
  if(!low)for(let i=0;i<8;i++){
   const a=i*.783;
   tube(g,wood,[[0,.13,0],[cos(a)*.093,.037,sin(a)*.093],[cos(a+.24)*.204,-.046,sin(a+.24)*.204]],[.043,.018,.004],6)
  }
  for(let j=0;j<10;j++){
   const a=j*2.394+kind,f=j/10,h=.337+f*.387,L=.295-.145*f;
   const b=[lean*(1-1.69*f),h,0],k=[b[0]+L*cos(a)*.42,h+.16,.4*L*sin(a)],tip=[k[0]+L*cos(a+.31)*.57,h+.16+.049*sin(j*7),L*sin(a+.22)];
   tube(g,wood,[b,k,tip,[tip[0]+.022,h+.24,tip[2]+.047]],[.025,.017,.009,.0016],low?4:6);
   for(const side of sides){
    const q=[tip[0]+cos(a+side)*.087,h+.266+.06*sin(j+side),tip[2]+.085*sin(a+side)];
    if(!low)tube(g,wood,[k,q,[q[0]+side*.043,q[1]+.091,q[2]]],[.009,.004,.0005],4);
    if(kind&&j%4!==1)sprayMesh(g,leaves,q[0],q[1]-.125,q[2],.278,.221,a*side,-.31)
   }
  }
 }
 function stand(x,s,h,i,important=false){
  const y=floorLevel(x,s);
  if(!Number.isFinite(y)||abs(floorLevel(x+.81,s)-y)>1.28||abs(floorLevel(x,s+.81)-y)>1.28)return;
  if(chapels.some(([u,v])=>hypot(x-u,s-v)<10.3))return;
  groves.push({x,s,y:y-.18,h,v:i%3,j:10,rot:rand()*tau,thorn:important||i%3!==0});
  solid(x,s,h*.083,h*.083,h*.75)
 }
 function forest(){
  // Defer collision indexing until after the forest is placed.
  const n=barriers.length;
  for(let i=0;i<3600;i++){
   const x=2240+rand()*594,s=1067+rand()*1034;
   if(track(x,s)<6.36||pins.some(p=>hypot(x-p.x,s-p.s)<(p.i?24:39)))continue;
   if(cos(x*.042+s*.038)+sin(.09*s-.063*x)+rand()*.98<.34)continue;
   if(groves.some(p=>abs(p.x-x)<5&&abs(p.s-s)<5))continue;
   stand(x,s,6+12*rand(),i)
  }
  for(const sign of sides)for(const z of [-24,-18,-10,9,28])stand(2536+sign*(10+rand()*3),1512+z,10+6*rand(),z===-10?0:2,true);
  for(const p of pins.slice(1))for(let k=0;k<13;k++){
   const a=k*2.4,x=p.x+19*cos(a),s=p.s+19*sin(a);
   if(track(x,s)>5)stand(x,s,9+7*rand(),k,true)
  }
  for(let j=0;j<14;j++)for(const side of sides){
   const x=side<0?2247+rand()*41:2790+rand()*32,s=1106+j*73+21*rand();
   if(track(x,s)<31)continue;
   const scale=.95+rand()*.78;
   fixed('Crag '+j%4,x,s,floorLevel(x,s)-18,j,118,407,g=>{
    for(let k=0;k<6;k++){
     const h=38+rand()*53;
     form(g,'Volcanic spire',rock,[[h,.24,.19,2,k*3-4],[h*.69,3.6,4,0,k*3-6],[h*.41,4.8,5.1,-2,k*3-7],[-68,8,8,-1,k*3-8]],8,(p,a,t,u)=>{
      p[0]+=1.16*sin(a*3+t);p[2]+=.63*sin(a*4+t);p[3]=u*3;p[4]=p[1]*.062
     })
    }
   },scale);
   solid(x,s,16,16,70)
  }
 }
 function visible(a,r,limit){
  const dx=a.x-viewX,ds=a.s-viewS,d=ds*U+dx*V,f=W/(2*F);
  return d> -r&&abs(dx*U-ds*V)<d*f+r*(1+f)&&dx*dx+ds*ds<limit*limit
 }
 const thorns=new Map();
 function tree(t,q){
  if(!t.thorn||t.v===1)return q>87**2?farTree(t):groveModel(t,q<35**2?0:1);
  const low=q>37**2,key=t.v+3*Number(low);
  if(!thorns.has(key)){
   const g=joint(null,'Hawthorn');hawthorn(g,low,t.v);thorns.set(key,bakeScenery(g))
  }
  return thorns.get(key)
 }
 function scatter(g,p){
  if(gpu?.plant){submitGrove(g,p);return}
  g.position.set(p.x,p.y,-p.s);g.rotation.y=p.rot;g.scale.setScalar(p.h);g.updateMatrixWorld();drawTree(g)
 }
 const mulch=new Map();
 function undergrowth(){
  const i=floor(viewX/6),j=floor(viewS/6),reach=gpu?4:2;
  for(const [key,m] of mulch)if(abs(m.x-i)>5||abs(m.s-j)>5)mulch.delete(key);
  for(let x=i-reach;x<=i+reach;x++)for(let s=j-reach;s<=j+reach;s++){
   const key=x+1024*s;
   if(!visible({x:6*x+3,s:6*s+3},5,reach*6+3))continue;
   let m=mulch.get(key);
   if(!m){
    m={x,s,items:[]};mulch.set(key,m);
    let seed=key^383419;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let k=0;k<24;k++){
     const X=x*6+r()*6,S=s*6+r()*6;
     if(track(X,S)<2.87||pins.some(p=>abs(p.x-X)<7&&abs(p.s-S)<7))continue;
     m.items.push({x:X,s:S,y:floorLevel(X,S),rot:r()*tau,h:.52+r()*.86,v:k%5})
    }
   }
   for(const p of m.items)if(visible(p,1,6*reach))scatter(knot(p.v),p)
  }
 }
 const tufts=[];
 function knot(v){
  if(!tufts[v]){
   const g=clump(v%3).clone();
   for(const mesh of g.children)mesh.userData.ink={...mesh.userData.ink,tint:[0x729984,0xa7b6a8,0x678074,0x7ba287,0xa59d84][v]};
   if(v>=3){
    const fresh=tile('nightHeather',0xcfe2af),stem=paint(0x607452);
    for(let j=0;j<8;j++){
     const a=j*2.397+v,c=cos(a),s=sin(a),h=.41+.18*cos(j*4.7),l=.32+.22*sin(a*3)**2;
     grid(g,'Sedge',fresh,2,7,(u,t)=>{
      const w=.046*(u-.5)*(.03+sin(PI*t)**.51),r=l*(1-t)**1.42;
      return [c*r+s*w,h*(1-t)*(1.95-1.44*(1-t))-.015+.011*sin(u*PI),s*r-c*w,.54+u*.076,t*.43]
     });
     if(v===4&&j<3){
      shaft(g,stem,[0,0,0],[c*.248,h,s*.248],.008,.004,4);
      for(let k=0;k<5;k++)orb(g,paint(0xa58ed2),c*(.197+k*.012),h-.074+k*.023,s*(.197+k*.012),.033-k*.004,.032,.03,4)
     }
    }
   }
   tufts[v]=bakeScenery(g)
  }
  return tufts[v]
 }
 function scenery(){
  if(viewX<231&&viewS>624&&viewS<1274)drawHighlands();
  if(viewX<1850||viewS<760||!pieces.length)return;
  for(const p of pieces)if(visible(p,p.r,gpu?p.far:min(p.far,p.r>17?242:111)))drawTree(p.g);
  if(viewS>1028&&viewX>2210)undergrowth();
  for(const t of groves)if(visible(t,t.h*.76,gpu?203:115)){
   const q=(viewX-t.x)**2+(viewS-t.s)**2;
   scatter(tree(t,q),t)
  }
 }
 const crownParts=[],pines=[];
 function buildHighlands(){
  // The original curtain, roofs, Queen's room and quest coordinates are
  // still the playable level. The upper citadel follows their footprints.
  function site(key,x,s,y,angle,r,build,k=1){
   fixed(key,x,s,y,angle,r,330,build,k);
   crownParts.push(pieces.pop())
  }
  for(const [x,s,h] of [[-103,919,15+3*cos(919)],[-27,919,15+3*cos(919)],[-103,961,15+3*cos(961)],[-27,961,15+3*cos(961)],[-53,966,18],[-77,966,18],[-103,980,15+3*cos(980)],[-27,980,15+3*cos(980)]]){
   site('Winter watch',x,s,altitude(x,s)+h+.67,0,18,g=>turret(g,0,0,0,3.12,3.41,true,true))
  }
  site('Halls of Tamaris',-65,965,77.08,0,49,g=>{
   const vault=joint(g,'Roof hall');vault.scale.set(1.82,1.35,1.27);vault.position.y=.36;
   steepHall(vault,true,true);
   turret(g,0,4,-3.48,4.12,23.91,true,true);
   for(const side of sides){
    turret(g,side*4.51,7,-4.66,1.74,16.45,true,true);
    turret(g,side*7.7,.15,7.47,1.58,8.23,true,true)
   }
  });
  // Snow girdles the great western peak and the clustered chimneys.
  site('North lantern',-88,990,67.63,.114,69,g=>{
   const base=joint(g,'Steep gallery');base.scale.set(2.52,2.21,1.72);
   steepHall(base,true,true);turret(g,0,4,-5.05,5.57,32.6,true,true);
   for(const a of sides){
    turret(g,a*9.72,2.33,-6.03,3.12,a>0?21.14:26.44,true,true);
    turret(g,a*10.59,1.05,6.33,2.47,17.2,true,true)
   }
  });
  boundary(-88,990,24,15,29);
  // A tall frost viaduct. The arches are open geometry, with narrow
  // buttresses below the spring line and snow carried across the deck.
  site('Bridge of lanterns',10.5,980,68,0,57,g=>{
   const span=6.25,top=17.8;
   for(let j=0;j<=12;j++){
    const x=(j-6)*span;
    box(g,granite,x,5.43,0,1.77,16.22,3.12,.69);
    box(g,slate,x,13.54,0,1.67,.44,3.68);
    box(g,snowCap,x,13.79,0,1.78,.102,3.78);
    for(const d of sides){
     shaft(g,iron,[x,top,d*1.35],[x,top+1.29,d*1.35],.081,.051,5);
     if(!(j%2))orb(g,snowLight,x,top+1.39,d*1.35,.132,.244,.132,6)
    }
    if(j===12)break;
    const cx=x+span*.5;
    for(const d of sides){
     const edge=u=>13.64+3.48*(1-Math.pow(abs(u*2-1),1.52))**.52;
     grid(g,'Voussoir',granite,18,1,(u,v)=>[cx+(u-.5)*span,mix(top,edge(u),v),1.51*d,2*u,v],d<0);
     grid(g,'Under arch',slate,18,1,(u,v)=>[cx+(u-.5)*span,edge(u),1.51*d*v,2*u,.59*v]);
     shaft(g,lead,[x,top+1.03,d*1.35],[x+span,top+1.03,d*1.35],.061,.061,5)
    }
   }
   box(g,slate,0,top,0,77,.59,3.32);
   box(g,snowCap,0,top+.36,0,77.3,.198,3.39)
  });
  for(let j=1;j<=12;j++)boundary(-27+j*6.25,980,1.7,3.1,17.8);
  site('Eastern bridgehead',49.1,980,67.4,0,38,g=>{
   turret(g,0,-5.23,0,4.36,24.8,true,true);
   for(let j=0;j<5;j++){
    const x=j*3.53+1.12,z=cos(j*7)*4.3,h=16+5*sin(j*7.31)+j*2;
    form(g,'Ice shelf',slate,[[h,.36,1.4,z,x+3],[h-2,3.74,5.22,z,x+2],[.01,5.37,8.19,z,x],[-32,6.18,8.5,z,x]],13,(p,a,n,u)=>{
     p[0]+=.49*sin(5*a+j);p[1]+=.53*cos(a*3+n);p[3]=8*u;p[4]=p[1]*.24
    });
    orb(g,snowCap,x+2,h-1.19,z,3.82,1.81,5.36)
   }
  });
  boundary(54,980,19,14,20);
  // Spindrift across the switchbacks, paired compression tracks and
  // broken stone verges cut through an existing snow-covered terrain.
  if(typeof crownTrail!=='undefined'){
   const x0=-51,s0=868;
   site('Sledge marks',x0,s0,0,0,78,g=>{
    for(let i=1;i<crownTrail.length;i++){
     const a=crownTrail[i-1],b=crownTrail[i],dx=b[0]-a[0],ds=b[1]-a[1],len=hypot(dx,ds);
     for(const d of sides)grid(g,'Wheel rut',tile('nightCliff',0xabc7dc),3,ceil(len*2),(u,v)=>{
      const width=.72*d+.058*sin(v*len*.81)+.24*(u-.5);
      const X=a[0]+v*dx+width*ds/len,S=a[1]+v*ds-width*dx/len;
      return [X-x0,floorLevel(X,S)+.022,s0-S,u*.058,v*len*.41]
     })
    }
   });
   let n=728;
   const random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
   for(const road of [ridgeWay,crownTrail])for(let j=1;j<road.length;j++){
    const [x,s]=road[j-1],[x1,s1]=road[j],ds=s1-s,dx=x1-x,len=hypot(dx,ds);
    if(s<820||s>895)continue;
    for(let k=2;k<len;k+=2.89+random()*2.8)for(const side of sides){
     const d=side*(4.6+random()*3.45);
     const X=x+(k*dx+d*ds)/len,S=s+(k*ds-d*dx)/len;
     if(S>906||highRoad(X,S)<4.54||!pointOpen(X,S,.72)||X< -115&&S>860)continue;
     const foreground=S>845&&S<905&&abs(X+37)<(S-844)*.84+2.8;
     if(foreground&&S<866)continue;
     const h=foreground?1.47+random()*2.5:6+random()*10;
     // Reserve the outside of the first bend for the trailing camera.
     // Take the rotation sample even for excluded trees to preserve the grove.
     const rot=tau*random();
     if(abs(X+37)<4.6&&S>836&&S<847)continue;
     // Leave the view across the White Pass grazing ground clear.
     if(typeof fieldWildlife!=='undefined'&&fieldWildlife.overlooksTur(X,S,h))continue;
     pines.push({x:X,s:S,y:floorLevel(X,S)-.08,h,v:k%3|0,rot,j:10})
    }
   }
   for(const p of pines)boundary(p.x,p.s,p.h*.051,p.h*.051,p.h*.84)
  }
 }
 const frostTrees=new Map();
 function winterFir(t,far){
  const id=t.v+(far?3:0);
  if(frostTrees.has(id))return frostTrees.get(id);
  // Needle sprays and little caps only on the upper side of each bough.
  const g=joint(null,'Winter fir'),fir=groveModel(t,far?1:0).clone();
  for(const b of fir.children)b.userData.ink={...b.userData.ink,tint:b.userData.ink.cut?0x587375:0x594f50};
  g.add(fir);
  for(let j=0;j<23;j++){
   const t=j/23,a=j*2.4+id%3*.3,l=.252*(1-.86*t),y=.217+.796*t;
   grid(g,'Drift crest',j%4?snowCap:frost,3,far?2:5,(u,v)=>{
    const spread=(u-.5)*(1.43-1.14*v)*l,along=(.17+v*.81)*l;
    return [cos(a)*along-sin(a)*spread,y+.013*sin(u*PI)-.043*v*v+.008*sin(j*6.41+v*4),sin(a)*along+cos(a)*spread]
   })
  }
  const out=bakeScenery(g);frostTrees.set(id,out);return out
 }
 function drawHighlands(){
  for(const a of crownParts)if(visible(a,a.r,gpu?294:192))drawTree(a.g);
  for(const t of pines)if(visible(t,t.h*.46,gpu?115:66)){
   // A lens inside a crown can be covered by just one needle spray.
   const d=hypot(t.x-viewX,t.s-viewS);
   if(d<t.h*.34+.2&&cam.y>t.y-.3&&cam.y<t.y+1.08*t.h)continue;
   scatter(winterFir(t,d>(gpu?37:19)),t)
  }
 }
 function build(){
  if(pieces.length)return;
  pins.forEach(ruin);
  for(const {pts} of roads)for(let j=9;j<pts.length;j+=11){
   const p=pts[j],a=pts[j-1],side=j%2?1:-1;
   if(!inside(p)||pins.some(q=>distance(p,q)<28))continue;
   const x=p.x+side*(p.s-a.s),s=p.s-side*(p.x-a.x);
   if(track(x,s)<3.69)continue;
   fixed('Waystone',x,s,floorLevel(x,s),.49*j,5,91,stoneHorn,.397);
   solid(x,s,.87,.87,3)
  }
  surroundings();forest();
  // Frame the main switchback with dark spindles, leaving the axis open.
  for(let i=0;i<22;i++)for(const sign of sides){
   const s=1382+i*5.5;
   const x=(s<1412?2556+(1412-s)*.6:s<1464?2536+(1464-s)*20/52:2536)+sign*(8.7+4.6*sin(i*5.48+sign)**2);
   if(track(x,s)<5.4||hypot(x-2536,s-1512)<32)continue;
   stand(x,s,6+7*cos(4.2*i+sign)**2,i%5?1:0,true)
  }
  buildHighlands()
 }

 // Jointed, reusable models. Keep rigid ornaments on their parent bone.
 function batch(root){
  const g=joint(null,'Parts');
  for(const o of root.children.slice()){
   if(o.isMesh)g.add(o);else batch(o)
  }
  if(g.children.length)root.add(bakeScenery(g))
 }
 function branch(g,x,y,z,d,k,m){
  const q=joint(g,'Antler',x,y,z);q.scale.setScalar(k);
  tube(q,m,[[0,0,0],[.19*d,.17,0],[.23*d,.34,-.07],[.39*d,.53,-.08],[.37*d,.76,.06]],[.067,.049,.039,.024,.002]);
  for(let i=0;i<3;i++){
   const a=.15+i*.108,b=.16+i*.15;
   tube(q,m,[[a*d,b,-.024],[(a-.086)*d,b+.153,-.028],[(a-.047)*d,b+.27,.024]],[.033,.016,.001])
  }
 }
 function maskFace(g,m,eyes,beak=false){
  orb(g,dark,0,0,0,.147,.188,.147,15);
  form(g,'Ritual mask',m,[[.143,.071,.062,.08],[.082,.134,.101,.069],[.011,.127,.097,.066],[-.071,.104,.081,.095],[-.145,.061,.046,.105],[-.172,.047,.034,.096]],14);
  for(const side of sides){
   const socket=orb(g,dark,side*.057,.027,.158,.058,.036,.022);socket.rotation.z=side*.24;
   orb(g,eyes,side*.058,.027,.173,.024,.011,.011);
   shaft(g,m,[side*.008,.056,.18],[side*.125,.09,.125],.016,.022);
   for(let j=0;j<3;j++)shaft(g,iron,[side*(.013+j*.022),-.062,.177],[side*(.012+j*.019),-.14,.143],.005)
  }
  shaft(g,m,[0,.068,.16],[0,beak?-.167:-.053,beak?.336:.212],.038,.004,8)
 }
 function witch(id){
  const body=joint(null,'Witch'),spine=joint(body,'Mantle',0,1,0),head=joint(spine,'Veiled head',0,.667,.03),arms=[];
  const fabric=OasisCraft.dye([0x8c223b,0x325169,0x383041,0x557563][id],'oasisCloth');
  const hem=id===1?ash:brass;
  form(body,'Pleated skirt',fabric,[[1.24,.168,.17],[.96,.212,.19],[.68,.246,.229], [.24,.33,.304,-.076],[.015,.428,.359,-.111]],36,(p,a,j,u)=>{
   const f=.007*j*cos(12*a);
   p[0]+=f*sin(a);p[2]+=f*cos(a);p[3]=u*2;
   if(j===4)p[1]+=.046*cos(8*a)
  });
  form(spine,'Bodice',fabric,[[.58,.098,.09],[.478,.241,.144],[.372,.222,.177,.024],[.179,.158,.132],[.028,.188,.175],[-.17,.241,.191]],18);
  form(spine,'Girdle',hem,[[.18,.168,.144],[.121,.181,.161],[.08,.19,.172]],16);
  for(let j=0;j<13;j++){
   const x=(j-6)*.027;
   orb(spine,j%2?brass:bone,x,.246+abs(x)*1.3,.181-.28*abs(x),.023,.038,.019)
  }
  for(const sign of sides){
   const q=joint(spine,'Sleeve',sign*.222,.457,0);
   arms.push(q);
   form(q,'Flared sleeve',fabric,[[.05,.089,.096],[0,.127,.122],[-.23,.084,.094,.015],[-.4,.12,.16,.131],[-.58,.186,.174,.114]],15,(p,a,j)=>{if(j===4)p[1]+=.18*cos(a)});
   orb(q,bone,0,-.44,.307,.052,.077,.069);
   for(let j=0;j<4;j++)shaft(q,bone,[-.042+j*.023,-.45,.352],[-.042+j*.023,-.507,.36],.014,.009,5);
   for(let j=0;j<9;j++){
    const a=.34*j-.7;
    shaft(spine,j%3?dark:hem,[sign*.17,.456,-.044],[sign*(.36+.109*cos(a)),.534+.187*sin(a),-.24+.046*j],.046,.003,5)
   }
  }
  maskFace(head,id===1?brass:bone,ember,id===2);
  form(head,'Cowl',fabric,[[.353,.023,.019,-.097],[.238,.153,.187,-.036],[.105,.203,.198,-.019],[-.118,.188,.174,-.039],[-.39,.266,.19,-.103]],20,null,.84,tau-.84);
  for(const sign of sides){
   const m=id===1?bone:dark;
   for(let j=0;j<5;j++)tube(head,m,[[sign*(.113+.01*j),.13,.047],[sign*(.14+.011*j),-.09,.104-j*.021],[sign*(.14+j*.014),-.39,.12-.05*j],[sign*(.12+j*.023),-.73+.044*j,.193-j*.09]],[.032,.035,.03,.003],5);
   if(id===0||id===2)branch(head,.14*sign,.124,-.021,sign,id===0?.78:.58,hem)
  }
  if(id===1||id===3){
   arch(head,hem,0,.055,-.12,.339,.021);
   for(let j=-6;j<=6;j++){
    const a=j*.23;
    shaft(head,hem,[.34*sin(a),.055+.34*cos(a),-.12],[.46*sin(a),.055+(.49+.03*cos(j*3))*cos(a),-.13],.026,.002)
   }
  }
  const staff=joint(arms[1],'Thorn crook',0,-.431,.326);
  shaft(staff,bark,[0,-1.06,0],[0,1.117,0],.037,.021);
  arch(staff,hem,0,1.22,0,.133,.02);
  orb(staff,ember,0,1.22,0,.072,.09,.072);
  for(const d of sides)shaft(staff,hem,[0,.94,0],[.19*d,1.51,0],.044,.002);
  const sleeve=arms[0];arch(sleeve,brass,0,-.603,.34,.094,.012);
  orb(sleeve,ember,0,-.797,.34,.089,.139,.09);
  for(let j=0;j<6;j++)shaft(sleeve,iron,[0,-.674,.34],[.121*cos(j*1.047),-.91,.34+.121*sin(j*1.047)],.011);
  batch(body);return {body,spine,head,arms,staff,scale:id===0?1.27:id===1?1.19:1.12}
 }
 function biped(kind){
  if(kind==='kaji'&&typeof kajiPass!=='undefined')return kajiPass.witch(2);
  const brute=kind==='ochokochi',imp=kind==='chinka',body=joint(null,kind),spine=joint(body,'Chest',0,.91,0),head=joint(spine,'Skull',0,.754,.117),arms=[],legs=[];
  const hide=brute?tile('valleyOak',0x8a7564):imp?paint(0x645050):iron;
  const fur=ink('monster',633,291,732,379,0,0x99827d);
  form(spine,'Ribcage',hide,[[.667,.16,.148],[.586,.338,.215],[.444,.355,.267],[.269,.269,.197],[.15,.195,.174],[.044,.209,.158],[-.128,.252,.175]],18);
  maskFace(head,brute?bone:imp?hide:brass,ember,!brute);
  if(!brute&&!imp){
   form(head,'Bronze helm',iron,[[.457,.003,.003],[.258,.147,.139],[.127,.198,.184],[.071,.187,.193]],14);
   for(let i=0;i<5;i++){
    const y=.017+i*.109;
    form(spine,'Lamellar plate',i%2?iron:slate,[[y+.129,.213+i*.033,.156+i*.022],[y+.026,.259+i*.031,.205+i*.023],[y,.253+i*.031,.208+i*.023]],14)
   }
  }else if(brute){
   // The chest blade is part of Ochokochi's silhouette.
   for(let j=0;j<9;j++)shaft(spine,brass,[0,.2+j*.045,.188],[0,.26+j*.041,.359+.112*sin(PI*j/8)],.042,.009);
   for(let j=0;j<22;j++){
    const a=j*tau/22;
    shaft(spine,fur,[.28*sin(a),.56,.185*cos(a)],[.429*sin(a),.284+.082*sin(j),.274*cos(a)],.107,.003)
   }
  }
  for(const d of sides){
   if(brute)branch(head,.11*d,.09,0,d,.7,ash);
   if(imp)shaft(head,hide,[d*.09,.013,.04],[d*.334,.178,-.027],.091,.004);
   const arm=joint(spine,'Shoulder',d*.364,.514,0);arms.push(arm);
   orb(arm,brute?fur:hide,0,0,0,.159,.141,.152);
   tube(arm,hide,[[0,.01,0],[.057*d,-.379,0],[.057*d,-.683,.219]],[.115,.088,.065],9);
   orb(arm,hide,.057*d,-.728,.24,.087,.129,.078);
   for(let k=0;k<4;k++)shaft(arm,bone,[d*(k*.035),-.79,.263],[d*(k*.046),-.935,.354],.023,.003);
   if(!imp&&!brute&&d===1){
    shaft(arm,bark,[.057,-1.31,.26],[.057,.58,.26],.032);
    shaft(arm,brass,[.057,.31,.26],[.057,.887,.26],.104,.002)
   }
   const leg=joint(body,'Haunch',d*.139,.878,0);legs.push(leg);
   tube(leg,hide,[[0,0,0],[d*.044,-.413,.069],[d*.021,-.781,-.03]],[.128,.092,.072],9);
   orb(leg,dark,d*.023,-.807,.01,.106,.097,.175);
  }
  batch(body);return {body,spine,head,arms,legs,scale:brute?1.86:imp?.65:1.24}
 }
 function serpent(){
  const body=joint(null,'Gveleshapi'),parts=[],m=tile('valleyRock',0x486769);
  for(let i=0;i<15;i++){
   const b=joint(body,'Vertebra'),r=.51-.009*i;
   orb(b,m,0,0,0,r,r*.88,r*1.17,12);
   orb(b,ash,0,-.091,.201,r*.84,.278,r*.81);
   shaft(b,iron,[0,.273,-.17],[0,.513,-.58],.192,.007);
   parts.push(b)
  }
  const head=joint(body,'Wyrm skull');
  orb(head,m,0,0,0,.61,.56,.706,16);orb(head,m,0,-.11,.55,.47,.29,.682,14);
  const jaw=joint(head,'Lower jaw',0,-.22,.28);
  orb(jaw,red,0,-.14,.39,.43,.121,.58);
  orb(jaw,m,0,-.24,.394,.445,.119,.593);
  for(const d of sides){
   branch(head,d*.363,.23,-.159,d,1.31,bone);
   orb(head,ember,d*.409,.111,.504,.074,.061,.082);
   shaft(head,bone,[d*.238,.233,.67],[d*.769,.337,-.023],.085,.009);
   for(let j=0;j<6;j++){
    const z=.4+j*.126;
    shaft(head,bone,[d*.316,-.258,z],[d*.318,-.53+.087*(j%2),z+.051],.055,.005);
    shaft(jaw,bone,[d*.26,-.137,z-.26],[d*.26,.064,z-.233],.049,.002)
   }
  }
  batch(body);return {body,head,jaw,parts,scale:1.21}
 }
 function stagRig(){
  const body=joint(null,'White tur'),legs=[],head=joint(body,'Brow',0,1.3,.677);
  orb(body,bone,0,.864,-.043,.263,.384,.636,14);
  shaft(body,bone,[0,.802,.354],[0,1.34,.68],.239,.168);
  orb(head,bone,0,0,.079,.158,.154,.252);
  orb(head,dark,0,-.057,.297,.104,.064,.058);
  for(const d of sides){
   tube(head,brass,[[.11*d,.066,0],[.19*d,.389,-.086],[.25*d,.468,-.357],[.289*d,.337,-.561],[.28*d,.239,-.63]],[.078,.056,.046,.026,.001]);
   orb(head,ember,d*.128,.013,.147,.037);
   for(const z of [-.42,.341]){
    const leg=joint(body,'Leg',d*.148,.839,z);legs.push(leg);
    tube(leg,bone,[[0,0,0],[0,-.389,z>0?.027:-.077],[0,-.754,.015]],[.109,.062,.041]);
    orb(leg,iron,0,-.76,.025,.057,.078,.089)
   }
  }
  batch(body);return {body,head,legs,scale:1.17}
 }


 // Each guardian owns one bit of a separate, optional quest.
 const residents=[];
 function spirit(i,kind,en,ka,hp=0,dx=0,ds=0,id=0){
  const p=pins[i],a=Object.assign(actor(kind),{night:true,i,kind,en,ka,x:p.x+dx,s:p.s+ds,id,angle:PI,
   max:hp,hp,boss:hp>=175,bit:hp?1<<(i-1):0,phaseOffset:residents.length*1.821});
  residents.push(a);return a
 }
 const sisters=[
  spirit(0,'witch','The Ash Witch','ფერფლის ჯადოქარი',0,0,0,0),
  spirit(0,'witch','The Thorn Witch','ეკლის ჯადოქარი',0,-3.7,1.2,1),
  spirit(0,'witch','The Well Witch','ჭის ჯადოქარი',0,3.7,1.2,2)
 ];
 const foes=[
  null,spirit(1,'kaji','Kaji Witch','ქაჯი ჯადოქარი',132),spirit(2,'ochokochi','Ochokochi','ოჩოკოჩი',196),
  spirit(3,'gveleshapi','Gveleshapi','გველეშაპი',252),spirit(4,'chinka','Chinka','ჭინკა',84),
  spirit(5,'witch','The Bell Witch','ზარის ჯადოქარი',310,0,0,3),spirit(6,'devi','Barrow Devi','სამარხის დევი',235)
 ];
 spirit(7,'witch','Ali','ალი',0,-1.6,0,3);
 Object.assign(spirit(7,'tkashmafa','Echo of Tkashmafa','ტყაშმაფას ანარეკლი',0,2.64,1.5),
  {queen:true,immortal:true,stride:0,running:0,appearance:3,casts:0});
 Object.assign(spirit(8,'Dali','Vision of Dali','დალის ხილვა'),{model:'Dali',variant:0});
 spirit(8,'tur','White tur','თეთრი ჯიხვი',0,2.4,.21);
 const familiars=[spirit(0,'chinka','','',0,-2.39,-.42),spirit(0,'ochokochi','','',0,6.75,7.45)];
 function progress(){return player.thorns??={cleared:0,task:0}}
 function nearby(p){
  if(!inside(p)||combat||p.eagle||p.flight||p.dive||p.hurt||p.traverse||p.attack||p.dodge||rideTransition||p.hp<=0)return null;
  let best=null,range=5.7;
  for(const a of residents){
   if(!a.en||a.bit&p.thorns?.cleared||p.mounted&&a.bit)continue;
   const r=distance(p,a);
   if(r<range){best=a;range=r}
  }
  return best
 }
 function verb(a){
  return a.bit?L('Challenge','გამოწვევა'):a.kind==='tur'?L('Rest','დაისვენე'):L('Speak','საუბარი')
 }
 function use(){
  const a=nearby(player);if(!a)return false;
  const q=progress(),tell=(en,ka)=>{announce(L(en,ka),5);return true};
  const all=(q.cleared&7)===7,won=q.cleared&16;
  if(a.bit){
   if(a.i===5&&!all)return tell('Break the three bindings first. Seek the witches.','ჯერ სამი ბორკილი გატეხე. იპოვე ჯადოქრები.');
   checkpoint();
   const enemy={...a,root:{visible:true},nightBoss:true,stunned:0,cooldown:1.38,spell:3.8,wind:0,attack:0,hurt:0,speed:0};
   enemy.angle=Math.atan2(a.x-player.x,player.s-a.s);
   engage([enemy]);return true
  }
  if(a.kind==='tur'){player.hp=player.stamina=100;checkpoint();return tell('The white tur restores your strength.','თეთრი ჯიხვი ძალას გიბრუნებს.')}
  if(a.kind==='Dali')return tell('Dali · Spare the white tur. Rest by its side.','დალი · დაინდე თეთრი ჯიხვი. მის გვერდით დაისვენე.');
  if(a.queen)return tell('Tkashmafa · Even here, no blade can touch me.','ტყაშმაფა · აქაც ვერ მომწვდება შენი ხმალი.');
  if(a.i===7)return tell('Ali · The water remembers the swamp queen.','ალი · წყალს ჭაობის დედოფალი ახსოვს.');
  if(won)return tell('The bell is silent. We can sleep again.','ზარი დადუმდა. ახლა შეგვიძლია დავიძინოთ.');
  let i=all?5:a.id+1;
  if(q.cleared&foes[i].bit)i=[1,2,3].find(n=>!(q.cleared&foes[n].bit));
  q.task=i;checkpoint();aim();
  return tell(...[
   null,['A Kaji stole our bridge. Find her at the western crossing.','ქაჯმა ჩვენი ხიდი მოიპარა. დასავლეთის გადასასვლელთან მოძებნე.'],
   ['Ochokochi guards the east wood. Dodge the blade on his chest.','აღმოსავლეთის ტყეს ოჩოკოჩი იცავს. მკერდზე ნაჯახი აქვს.'],
   ['Gveleshapi coils in the northern well. Break its hold.','ჩრდილოეთის ჭაში გველეშაპია. დაამარცხე იგი.'],
   null,['Go beyond the well. Silence the witch who tolls the bell.','ჭას გასცდი. დაადუმე ზარის ჯადოქარი.']
  ][i])
 }
 function goal(){
  const q=player.thorns;
  if(q?.cleared&16)return null;
  return pins[q?.task||0]
 }
 function task(){
  const n=enemies[0];
  if(combat&&n?.nightBoss)return L('Defeat ','დაამარცხე ')+L(n.en,n.ka);
  const t=goal();
  if(!t)return L('Explore Blackthorn Hollow','გამოიკვლიე ეკლიანი ხეობა');
  if(t.i)return L('Seek ','იპოვე ')+L(foes[t.i].en,foes[t.i].ka);
  return (player.thorns?.cleared&7)?L('Return to the witches','დაბრუნდი ჯადოქრებთან'):L('Speak to the witches','დაელაპარაკე ჯადოქრებს')
 }
 function finish(a,fled=false){
  const q=progress();
  combat=false;enemies=[];player.attack=0;player.guard=false;
  if(!fled){
   q.cleared|=a.bit;
   if(q.task===a.i)q.task=0;
   player.hp=min(100,player.hp+28);player.stamina=100;bell(392);
   if(a.i===5)potions+=3
  }
  aim();soundMix();checkpoint();
  announce(fled?L('You left the duel','ბრძოლას გაერიდე'):a.i===5?L('The bell falls silent · +3 potions','ზარი დადუმდა · +3 წამალი'):
   L(a.en,a.ka)+L(' defeated',' დამარცხებულია')+(a.i<=3?' · '+[1,2,4].filter(v=>v&q.cleared).length+'/3':''),3.6)
 }
 function tick(dt,a){
  if(a.hp<=0)return;
  if(distance(player,pins[a.i])>48){finish(a,true);return true}
  if(a.i!==5&&a.i!==3)return;
  a.spell-=dt;
  if(a.spell<1.46&&!a.sigil){
   a.sigil={x:player.x,s:player.s};
   announce(L('Leave the circle!','გადი წრიდან!'),1.12);tone(191,.85,.11,'triangle',90)
  }
  if(a.spell<=0){
   if(distance(a.sigil,player)<2.15&&player.immune<=0)enemyHit(a,0);
   a.sigil=null;a.spell=a.i===5?4.7:6.35;noise(.23,.18,480)
  }
  return mode!=='play'
 }

 const rigs=new Map();
 function pose(a,dt){
  if(!visible(a,5,gpu?84:52))return;
  const live=a.nightBoss;
  if(!live)a.angle=Math.atan2(a.x-player.x,player.s-a.s);
  if(a.queen||a.model||a.kind==='devi'){
   if(a.queen){a.elapsed=now;a.casts=floor(now/2)}
   animateFigure(a,dt);return
  }
  const key=a.kind+a.id;
  if(!rigs.has(key))rigs.set(key,a.kind==='witch'?witch(a.id):a.kind==='gveleshapi'?serpent():a.kind==='tur'?stagRig():biped(a.kind));
  const r=rigs.get(key),g=r.body,t=now+a.phaseOffset,f=sin(t*1.717);
  const strike=sin(PI*min(1,a.attack/.49)),wind=min(1,a.wind*4),flinch=a.hurt*3;
  const walk=min(1,a.speed*.47),beat=sin(now*(a.boss?6.7:9))*walk;
  g.position.set(a.x,floorLevel(a.x,a.s)+.061+(a.kind==='witch'?.055+.041*f:.032*abs(beat)),-a.s);
  g.rotation.set(.245*strike-.29*flinch,PI+a.angle,0,'YXZ');
  g.scale.setScalar(r.scale*(a.i===5?1.53:1));
  r.head.rotation.set(.053*f+.11*wind,.163*sin(t*.79),.041*sin(t*.708));
  if(r.spine){
   r.spine.rotation.set(.026*f-.15*wind,.08*sin(t*1.34)-strike*.44,.06*beat);
   r.arms.forEach((arm,j)=>{
    const sign=j?1:-1;
    arm.rotation.x=.073*sin(2*t+j)+.46*beat*sign+(j?1.57*wind-.54*strike:.71*strike);
    arm.rotation.z=sign*(.073*sin(t+j)+.15*wind)
   })
  }
  if(r.legs)r.legs.forEach((b,j)=>b.rotation.x=(j%2?1:-1)*.57*beat);
  if(r.parts){
   r.parts.forEach((b,j)=>{
    const u=j/14,v=max(0,(u-.45)/.55),ang=(1-u)*8.68+t*.18,R=1.43*(1-v);
    b.position.set(sin(ang)*R+.34*sin(5*u+t),.38+3.24*v+.14*f*v,cos(ang)*R-.07+v*strike);
    b.rotation.y=ang-1.57
   });
   r.head.position.copy(r.parts.at(-1).position);r.head.position.y+=.32;
   r.head.rotation.x=.19+.09*f+strike*.32;r.jaw.rotation.x=.14+.09*f+.54*wind+.51*strike
  }
  g.updateMatrixWorld(true);drawTree(g,false,a.hurt)
 }
 let spark,flame;
 function glow(o,x,y,s,k,h=k){
  o.position.set(x,y,-s);o.scale.set(k,h,k);o.updateMatrixWorld(true);drawTree(o)
 }
 function draw(dt){
  if(viewX<2120||viewS<938)return;
  if(!spark){
   spark=joint(null,'Wisp');orb(spark,{...fireglass,candle:1},0,0,0,1,1,1,6);
   flame=joint(null,'Ember');orb(flame,ember,0,0,0,1,1,1,6)
  }
  for(const a of residents){
   if(a.bit&&(a.bit&player.thorns?.cleared||combat&&enemies[0]?.nightBoss&&enemies[0].i===a.i))continue;
   pose(a,dt)
  }
  for(const a of burners)if(visible(a,4,60)){
   for(let j=-1;j<=1;j++){
    const t=9*now+j*2+a.x;
    glow(flame,a.x+j*.143+.041*sin(t),a.y+.121,a.s+.06*cos(t),.116,.32+.14*sin(t*1.57))
   }
  }
  const sigil=enemies[0]?.sigil;
  if(sigil)for(let i=0;i<32;i++){
   const az=i*tau/32+now;glow(flame,sigil.x+2.15*sin(az),floorLevel(sigil.x,sigil.s)+.13,sigil.s+2.15*cos(az),.12,.2)
  }
  if(!inside(player))return;
  const X=16*floor(viewX/16),S=16*floor(viewS/16);
  for(let x=X-24;x<=X+40;x+=8)for(let s=S-24;s<=S+40;s+=8){
   if(!visible({x,s},4,32))continue;
   const t=sin(x*8.7+s)*14,xx=x+2*sin(t+now*.31),ss=s+2*cos(t+now*.4);
   glow(spark,xx,floorLevel(xx,ss)+2+1.4*sin(t*8+.73*now),ss,.028+.014*sin(now+t*11))
  }
 }


 function parchment(c,{icon,wash,fir,peak}){
  const px=x=>95+(x+1136)*1862/3996,py=s=>218+(2128-s)*1012/2176;
  c.save();c.beginPath();c.rect(px(2221),py(2128),px(2860)-px(2221),py(1040)-py(2128));c.clip();
  const tint=c.createRadialGradient(px(2536),py(1512),3,px(2536),py(1512),274);
  tint.addColorStop(0,'#a89072');tint.addColorStop(.5,'#665f62');tint.addColorStop(1,'#494154');
  c.fillStyle=tint;c.fillRect(px(2221),py(2128),305,512);
  let z=39;const noise=()=>((z=Math.imul(z,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<685;i++){
   const x=2221+639*noise(),s=1040+noise()*1088;
   wash(px(x),py(s),5+14*noise(),4+6*noise(),i%3?'#3129413a':'#b7aba040');
   if(i%6===0&&track(x,s)>24)icon(px(x),py(s),.42+.36*noise(),abs(x-2536)>209||s>1987?peak:fir)
  }
  c.restore()
 }
 function map(c,zoom,p){
  if(p&&(p.x<2000||p.s<720))return;
  c.save();c.lineJoin=c.lineCap='round';
  for(const edge of [true,false])for(const a of roads){
   c.strokeStyle=edge?'#3b2634':'#d0ae84';c.lineWidth=(edge?3:0)/zoom+max(a.w*.72,3.63/zoom);
   c.beginPath();for(const n of a.pts)c.lineTo(n.x,n.s);c.stroke()
  }
  if(p||zoom>=1.65)for(const a of pins){
   if(!p&&a.i&&zoom<1.72)continue;
   c.save();c.translate(a.x,a.s);c.scale(1/zoom,-1/zoom);
   const r=p?3:8,done=typeof player!=='undefined'&&((player?.thorns?.cleared||0)&foes[a.i]?.bit);
   c.fillStyle=done?'#81d6b0':'#ffc772';c.strokeStyle='#2b1b30';c.lineWidth=p?1.1:2;
   c.beginPath();c.moveTo(0,-r);c.lineTo(r,0);c.lineTo(0,r);c.lineTo(-r,0);c.closePath();c.fill();c.stroke();
   if(!p){
    const label=(text,y,size)=>{
     c.textAlign='center';c.font='bold '+size+'px Kartuli,Georgia,serif';c.lineWidth=5;
     c.strokeStyle='#24162a';c.fillStyle='#fce1b3';c.strokeText(text,0,y,281);c.fillText(text,0,y,281)
    };
    if(!a.i&&zoom<1.4)label('9',210,83);
    label(L(a.en,a.ka),a.i?-22:54,a.i?27:36)
   }
   c.restore()
  }
  c.restore()
 }
 return {winterSky,crownMix,crownParts,pines,loadMaps,paintSky,pins,roads,mask,track,inside,path,grade,build,scenery,draw,pose,nearby,use,verb,tick,finish,goal,task,map,parchment,groves,residents}
})();
