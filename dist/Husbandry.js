// Cultivated strips around five settled valleys. +s is north, rendered as -Z.
// Survey, planting, map, ground cover and farm work use the same corners.
const husbandry=(()=>{
 const {abs,cos,sin,PI,min,max,hypot,ceil,floor}=Math;
 const plots=[],lanes=[],groups=[],props=[],hands=[],cells=new Map();
 const key=(x,s)=>floor(x/32)+128*floor(s/32);
 const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const lerp=(a,b,t)=>a+t*(b-a);
 const along=(a,b,t)=>({x:lerp(a.x,b.x,t),s:lerp(a.s,b.s,t)});
 const at=(p,u,v)=>along(along(p.q[0],p.q[1],u),along(p.q[3],p.q[2],u),v);
 const side=(a,b,p)=>(b.x-a.x)*(p.s-a.s)-(b.s-a.s)*(p.x-a.x);
 const order={W:'Wheat',B:'Barley',F:'Blue flax',G:'Young grain',V:'Grapevines',H:'Stubble',T:'Ploughed land',L:'Cart track'};
 function piece(q,type){
  const x=q.reduce((t,p)=>t+p.x,0)/4,s=q.reduce((t,p)=>t+p.s,0)/4;
  const span=(a,b)=>hypot(b.x-a.x,b.s-a.s);
  const p={x,s,q,type,w:(span(q[0],q[1])+span(q[3],q[2]))/2,h:(span(q[0],q[3])+span(q[1],q[2]))/2,
   r:max(...q.map(a=>hypot(a.x-x,a.s-s)))+2,id:plots.length+lanes.length};
  (type==='L'?lanes:plots).push(p);
  for(let a=floor((x-p.r-3)/32);a<=floor((x+p.r+3)/32);a++)
   for(let b=floor((s-p.r-3)/32);b<=floor((s+p.r+3)/32);b++){
    const k=a+128*b;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(p)
   }
  return p
 }
 // Irregular furlongs along a shared winding lane. Keep the wider headlands
 // open for a horse, and the narrow cross-paths free for hand harvesting.
 function farm(x,s,angle,lengths,widths,pattern,track,crew){
  const c=cos(angle),v=sin(angle),n=groups.length,roll=rng(433+n*89);
  const frame=(a,b)=>({x:x+c*a-v*b,s:s+v*a+c*b});
  const corners=widths.map((b,j)=>lengths.map((a,i)=>{
   const bend=1.46*sin(i*1.8+n*.8);
   return frame(a+(roll()-.5)*3.5+(b*.07)*sin(i*2+n),b+bend+(j===track?0:(roll()-.5)*2.3))
  }));
  const parcels=[];
  for(let j=0;j<pattern.length;j++)for(let i=0;i<lengths.length-1;i++){
   const type=pattern[j][i];if(type==='-')continue;
   const a=corners[j][i],b=corners[j][i+1],e=corners[j+1][i],d=corners[j+1][i+1];
   const left=along(a,b,.96/(lengths[i+1]-lengths[i])),right=along(b,a,.96/(lengths[i+1]-lengths[i]));
   const endL=along(e,d,.03),endR=along(d,e,.03),h=widths[j+1]-widths[j];
   const start=(j===track?2.45:.64)/h,end=(j+1===track?2.45:.64)/h;
   const q=[along(left,endL,start),along(right,endR,start),along(right,endR,1-end),along(left,endL,1-end)];
   // Split the upper meadows at the floodplain. The cart lane stays on
   // the south bank, with the northern fields reached by a timber bridge.
   if(n===0&&j>=2)for(const a of q){a.s+=48;a.x-=4}
   const p=piece(q,type);
   p.farm=n;p.row=j;p.col=i;parcels.push(p)
  }
  const road=corners[track];
  const shift=(p,k)=>({x:p.x-v*k,s:p.s+c*k});
  for(let i=1;i<road.length;i++)piece([shift(road[i-1],-1.26),shift(road[i],-1.26),shift(road[i],1.26),shift(road[i-1],1.26)],'L');
  for(const [i,j,task,u,toward] of crew){
   const plot=parcels.find(p=>p.col===i&&p.row===j);
   hands.push({plot,task,u,toward,id:hands.length})
  }
  groups.push({parcels,road,angle,frame})
 }
 farm(2039,860,-.12,[-167,-123,-78,-36,-2],[-44,-22,0,22,43,66],
  ['-BGH','FWBW','GVWG','BHTV','-GB-'],2,
  [[3,1,'reap',.71,-1],[3,2,'sow',.47,1],[2,2,'reap',.66,1],[1,2,'vine',.35,1],[2,3,'hoe',.25,1],[0,3,'reap',.6,-1],[1,1,'reap',.6,-1]]);
 farm(2081,953,.35,[-9,17,46],[0,15,30],['WG','HT'],1,[[1,1,'hoe',.45,1]]);
 farm(1858,253,.17,[0,29,58,87],[-28,-13,0,19],['-BG','VWV','HFW'],2,
  [[1,1,'reap',.43,-1],[0,1,'vine',.28,-1],[2,2,'reap',.62,1]]);
 farm(1720,265,-.08,[0,29,63],[-22,0,20],['FT','WB'],1,[[1,0,'hoe',.51,-1],[0,1,'reap',.63,1]]);
 farm(1585,376,.05,[0,23,47],[-17,0,18],['VB','GW'],1,[[0,0,'vine',.58,-1],[1,1,'reap',.4,1]]);
 farm(630,194,.12,[0,27,59,92],[-39,-19,0,22,43],['WGV','BH-','TWF','-BG'],2,
  [[0,2,'hoe',.34,1],[1,2,'reap',.53,1],[2,0,'vine',.39,-1]]);
 farm(556,321,.12,[0,26,56],[-17,0,18],['GW','BF'],1,[[1,0,'reap',.53,-1]]);
 farm(708,578,-.17,[0,28,49],[-17,0,17],['BV','WT'],1,[[0,1,'reap',.53,1],[1,0,'vine',.51,-1]]);
 // The two southern grain belts follow the base of the royal hills.
 farm(1598,154,-.075,[0,57,112,172,226],[-70,-35,0,38,78],
  ['-WBG','BWWF','GVBT','WGW-'],2,[[1,1,'reap',.53,-1],[1,2,'vine',.44,1],[3,2,'hoe',.38,-1]]);
 farm(1852,148,.067,[0,55,121,177,238],[-77,-37,0,34,69],
  ['-WB-','BWGW','WFTB','GWWG'],2,[[1,1,'reap',.46,1],[2,2,'hoe',.42,-1],[0,3,'sow',.41,1]]);
 farm(2012,260,-.08,[0,44,90,136],[-35,0,31,61],['BVG','FWB','-GT'],1,
  [[1,0,'vine',.62,-1],[1,1,'reap',.5,1]]);
 // Riverfolk Hollow: leave a wooded strip between the fields and the bends.
 farm(1000,372,.081,[0,45,92,138],[-91,-45,0,35,66],
  ['-GB','BWG','WVF','GBW'],2,[[0,2,'reap',.43,1],[1,2,'vine',.44,-1],[2,1,'sow',.62,-1]]);
 farm(1293,370,-.127,[0,51,108,164],[-91,-44,0,35,66],
  ['-BG','-WF','GTW','BVB'],2,[[1,2,'hoe',.51,1],[1,3,'vine',.41,1],[2,2,'reap',.52,-1]]);
 // Western riverside villages and the low plain below the fort.
 farm(649,81,-.041,[0,40,80,117],[-31,0,31],['WBG','BVF'],1,[[0,0,'reap',.47,-1],[1,1,'vine',.51,1]]);
 farm(739,419,.07,[0,33,65],[-27,0,31],['TG','WB'],1,[[0,0,'hoe',.44,-1],[1,1,'reap',.44,1]]);
 // Irrigated lots occupy the wedges between the caravan tracks.
 farm(805,1481,-.053,[0,32,67],[-50,-23,0,26,50],['BG','VB','GW','TB'],2,
  [[0,1,'vine',.63,-1],[1,2,'reap',.4,1]]);
 farm(603,1377,.024,[0,23,48],[-46,-21,0,24,49],['GB','BW','VF','TG'],2,[[0,2,'vine',.44,1],[1,1,'reap',.39,-1]]);
 // Rich alluvium to the east of the Sunken Oasis, short of the north road.
 farm(2002,1337,-.073,[0,35,78,114],[-53,-24,0,28,54],
  ['-BG','WVB','BGT','FVB'],2,[[1,1,'vine',.44,-1],[0,2,'reap',.53,1],[2,2,'hoe',.51,1]]);
 const all=plots.concat(lanes);
 function contains(x,s,pad=0){
  const list=cells.get(key(x,s));if(!list)return false;
  for(const p of list){
   if(abs(p.x-x)>p.r+pad||abs(p.s-s)>p.r+pad)continue;
   let inside=true;
   for(let i=0;i<4;i++){
    const a=p.q[i],b=p.q[(i+1)%4],dx=b.x-a.x,ds=b.s-a.s;
    if(dx*(s-a.s)-ds*(x-a.x)<-pad*(abs(dx)+abs(ds))){inside=false;break}
   }
   if(inside)return true
  }
  return false
 }
 function detailed(x,s,w,h){
  if(x<368||x>2200||s>=1570)return false;
  if(x>1320&&s+h>540&&s<1040)return true;
  return all.some(p=>abs(p.x-x-w*.5)<p.r+w*.5&&abs(p.s-s-h*.5)<p.r+h*.5)
 }
 // The snowfields feed a shallow braided river. Its two arms share a
 // water plane, including at the divide and at their downstream confluence.
 const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
 const bell=t=>Math.exp(-t*t);
 const level=x=>9.36+.0102*(2024-x);
 const channel=x=>885+.12*(2040-x)+7*sin((x-1963)*.063)+
   ease((1870-x)/58)*(23*sin((x-1810)*.047)+12*cos(x*.024)-22);
 const braid=x=>channel(x)-(36+9*sin(x*.087))*sin(PI*(x-1680)/166)**2;
 const width=x=>9.1+1.23*sin(.058*x)+.86*cos(.139*x)+5.3*bell((x-2011)/14);
 function bank(x,s){
  const t=min(2021,max(1653,x));
  let d=hypot(x-t,s-channel(t))-width(t);
  if(x>1680&&x<1846)d=min(d,abs(s-braid(x))-5.85);
  return d
 }
 const bridge={x:1963,s:channel(1963)},span=18;
 const bridgeY=t=>level(bridge.x)+1.36+.83*(1-(t/span)**2);
 function deck(x,s){
  return abs(x-bridge.x)<2.24&&abs(s-bridge.s)<=span?bridgeY(s-bridge.s):null
 }
 function wet(x,s){
  return x>1630&&x<2045&&s>785&&s<1000&&bank(x,s)<4&&deck(x,s)==null&&terrainLevel(x,s)<level(x)-.024
 }
 function relief(x,s,y){
  if(x<=1360||x>=2050||s<=540||s>=1040)return y;
  const fade=ease((x-1360)/93)*ease((2050-x)/25)*ease((1040-s)/50)*ease((s-540)/110);
  // Preserve the palace ramp and the old forest path at the south end.
  const keep=ease((s-728)/80)+(1-ease((s-728)/80))*ease((1705-x)/111);
  if(!keep)return y;
  const axis=1527+28*sin(.017*s)+11*cos(.031*s+.007*x);
  const q=x-axis,t=s+.14*q;
  const height=87+49*bell((t-758)/97)+46*bell((t-937)/98)+12*cos(t*.037)+4*sin(t*.085);
  const flutes=6*sin(.076*t+.035*q)+3.4*cos(.144*t-.067*q)+1.8*sin(.24*t+.05*x);
  const range=(height+flutes)*bell(q/106)+21*bell((q-82)/119);
  // Tilt and offset successive shale ledges. Flat shoulders carry grass.
  const mid=889+12*sin(.021*x)+6*cos(.049*x);
  const d=abs(s-mid)+6*sin(.038*x+.02*s)+3*cos(x*.087+s*.035);
  const ledges=(13*ease((d-54)/34)+23*ease((d-78)/10)+9*ease((d-87)/24)+20*ease((d-109)/13))*
   ease((1897-x)/90)*ease((x-1530)/145);
  const h=14.15+1.82*sin(.026*x+.032*s)+1.12*cos(.037*s-.013*x)+.36*sin(.107*x-.029*s);
  let plain=h+range+ledges+ease((1853-x)/159)*(2.3*sin(.022*x+.043*s)+1.48*cos(.077*x-.046*s));
  if(x>1612&&s>766&&s<1009){
   const b=bank(x,s),surface=level(x);
   if(b<21){
    const bed=surface-1.04+2.08*ease((b+4)/8)+.095*sin(.64*x+.41*s);
    plain=lerp(plain,bed,ease((21-b)/18))
   }
   const u=abs(x-bridge.x),v=abs(s-bridge.s);
   plain=lerp(plain,bridgeY(span)-.045,ease((8-u)/4)*ease((v-10)/5)*ease((26-v)/6))
  }
  return lerp(y,plain,fade*keep)
 }
 let waterMesh;
 function water(){
  if(viewX<1110||viewX>2550||viewS<240||viewS>1620)return;
  if(!waterMesh){
   const pos=[],uv=[],idx=[];
   for(let x=1624;x<2052;x+=4)for(let s=772;s<1020;s+=4){
    if(bank(x+2,s+2)>10)continue;
    const k=pos.length/3;
    for(const [a,b] of [[x,s],[x+4,s],[x+4,s+4],[x,s+4]]){
     pos.push(a-1824,level(a),896-b);
     const main=b-channel(a),split=b-braid(a);
     uv.push(.5+.5*(a>1680&&a<1846&&abs(split)<abs(main)?split/6:main/width(a)),a*.08)
    }
    idx.push(k,k+1,k+2,k,k+2,k+3)
   }
   waterMesh=batch({x:1824,s:896,type:'river'},ink('current',0,0,127,127),pos,uv,idx);
   waterMesh.name='High meadow river'
  }
  drawGeometry(waterMesh,false,0)
 }
 function crossing(){
  const g=joint(null,'Meadow footbridge'),base=bridgeY(0),plank=ink('colchis-stone',14,14,614,614,.01,0x946a43);
  for(let j=0;j<90;j++){
   const z=-span+(j+.5)*.4;
   block3(g,'Bridge board',j%5===1?oak:plank,0,bridgeY(z)-base-.09,z,4.57,.18,.396)
  }
  for(const x of [-2.14,2.14]){
   for(let j=0;j<=15;j++){
    const z=-span+j*2.4,y=bridgeY(z)-base;
    rod(g,'Pile',twig,[x,y-2.81,z],[x,y+1.09,z],.141,.097,7);
    if(!j)continue;
    for(const h of [-.23,.42,.93])rod(g,'Rail',oak,[x,bridgeY(z-2.4)-base+h,z-2.4],[x,y+h,z],h<0?.165:.071)
   }
   obstacle({x:bridge.x+x,s:bridge.s-span},{x:bridge.x+x,s:bridge.s+span},.23,1.04)
  }
  detail(bridge,g,21,325)
 }
 const colors={W:0xe4b04d,B:0xbca143,G:0x94ac41,H:0xc1965d,T:0x985d38,F:0x638655,V:0x71913c,L:0xc4a17a};
 const mats={},soil={};
 function texture(name,c,repeat,cut=false){
  const t=textures[name]=tex(c);t.repeat=repeat;
  atlasSize[name]=[t.w,t.h];
  return {...ink(name,0,0,t.w-1,t.h-1),cut,crop:cut}
 }
 function materials(){
  if(soil.L)return;
  // Tileable furrow shadows and scattered fragments of last year's straw.
  const rand=rng(84722),tile=canvas(256,256),d=tile.createImageData(256,256);
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
   const b=2*PI*j/256,a=2*PI*i/256;
   const furrow=cos(8*b+.46*sin(a)+.38*sin(3*a+b)+.2*cos(5*a-b));
   const value=clamp(175+26*furrow+17*sin(5*b+3*a)+12*sin(11*a-13*b)+23*cos(b+2*a)+75*(rand()-.5),68,255);
   d.data.set([value,value,value,255],4*(i+j*256))
  }
  tile.putImageData(d,0,0);
  for(let i=0;i<1280;i++){
   tile.fillStyle=i%4?'#442c163d':'#fff4b446';
   tile.fillRect(rand()*256,rand()*256,1+8*rand(),1+rand()*1.6)
  }
  const loam=texture('tilled',tile,true);
  for(const t in colors)soil[t]={...loam,tint:({W:0xe5ad50,B:0xc6a443,F:0x758655,V:0xa27c52,G:0x718139,H:0xe4ba74})[t]||colors[t]};
  // A grassy crown and two worn wheel ruts. The ends line up across
  // the bends because the transverse coordinate is shared by both edges.
  const track=canvas(512,256),td=track.createImageData(512,256);
  for(let j=0;j<256;j++)for(let i=0;i<512;i++){
   const a=2*PI*i/512,b=2*PI*j/256;
   const v=abs(j-128+3*sin(a)+2*cos(3*a)),rut=abs(v-67);
   const noise=(rand()-.5)*58+9*sin(7*a+11*b)+6*cos(13*a-9*b)+16*cos(2*a+3*b);
   const moss=clamp((v-86+noise*.49)/26,0,1)+.72*clamp((46-v+noise*.65)/43,0,1);
   const shade=noise-34*max(0,1-rut/18);
   td.data.set([185-107*moss+shade,145-47*moss+shade,101-61*moss+shade,255],4*(i+j*512))
  }
  track.putImageData(td,0,0);
  for(let j=0;j<540;j++){
   const x=rand()*512,y=54+rand()*35+(j%2)*114;
   track.fillStyle='#513c2b94';track.fillRect(x,y,2+rand()*5,3);
   track.fillStyle='#ffeeaa85';track.fillRect(x,y,3,1)
  }
  soil.L=texture('cartway',track,true);
  const verge=canvas(512,128);
  for(let j=0;j<580;j++){
   const x=rand()*512,y=28+rand()*99,k=x+(rand()-.48)*45;
   stroke(verge,['#4f662a','#757129','#ae9d44','#35451c'][j%4],2+rand()*1.5,x,130,k,y);
   if(j%11===0){
    verge.fillStyle=j%3?'#ddae3c':'#b8381e';
    verge.beginPath();verge.arc(k,y,3+rand()*2,0,2*PI);verge.fill()
   }
  }
  mats.verge=texture('verge',verge,false,true);
  // Graded near-black roots, broad leaves, alternating awns and paired
  // grains. The transparent margins are shared by both rendering paths.
  function stroke(c,col,w,x,y,u,v){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke()
  }
  for(const type of ['W','B','F','G','H','V']){
   const c=canvas(512,256),gr=type==='G',fl=type==='F',vine=type==='V',bar=type==='B';
   if(vine){
    for(let j=0;j<44;j++){
     const x=rand()*512;
     stroke(c,'#5e4327',4,x,256,x+(rand()-.5)*132,60+rand()*66)
    }
    for(let i=0;i<490;i++){
     const x=rand()*512,y=rand()*150+44+19*sin(x/62),r=10+rand()*13;
     c.fillStyle=['#345123','#536925','#89962e','#627b26','#afad43'][min(4,floor(rand()*3+1.9*(1-y/230)))];
     c.beginPath();for(let k=0;k<12;k++){
      const a=k*PI/6,q=r*(k%2?.63:1);c.lineTo(x+cos(a)*q,y+sin(a)*q)
     }c.fill();stroke(c,'#d6c76680',1,x,y-r*.58,x+4,y+r*.61)
    }
    for(let j=0;j<7;j++){
     const x=29+70*j+20*rand(),y=156+27*rand();
     for(let i=0;i<17;i++){
      const u=x+(rand()-.5)*(25-i),v=y+i*2.1;
      c.fillStyle=i%3?'#3b2240':'#603657';c.beginPath();c.arc(u,v,4.7,0,2*PI);c.fill();
      stroke(c,'#a48797',1.8,u-2,v-2,u,v-2)
     }
    }
   }else{
    const palette=gr||fl?['#273e1b','#455726','#84972b','#a4b337','#d2c965']:bar?
     ['#48310e','#806420','#b69436','#dec557','#f5df85']:['#542d13','#92551e','#c39035','#eeb854','#ffe49a'];
    for(let j=0;j<350;j++){
     const x=rand()*538-12,y=42+rand()*94+14*sin(x/34+j*.5);
     const u=x+54*(rand()-.45),k=min(3,floor(j/134+rand()*1.8));
     stroke(c,palette[k],2+rand()*1.5,x,258,u,y);
     const f=.23+rand()*.48,v=lerp(258,y,f),q=lerp(x,u,f),m=q+(rand()>.5?1:-1)*(13+21*rand());
     c.fillStyle=palette[k];c.beginPath();c.moveTo(q,v);c.quadraticCurveTo(m,v-64,m+18,v-39);c.quadraticCurveTo(m,v-53,q,v+17);c.fill();
     if(type==='H')continue;
     if(fl){
      for(let l=0;l<5;l++){
       c.beginPath();c.fillStyle=['#7c94df','#a6c2f3','#596ac7'][j%3];
       c.arc(u+5*cos(l*1.257),y+5*sin(l*1.257),4,0,PI*2);c.fill()
      }
      c.fillStyle='#edd599';c.fillRect(u-2,y-2,4,4)
     }else if(!gr||j%3===0){
      for(let l=0;l<7;l++){
       const z=y-3.2*l,q=u+l*.81,r=q+(l%2?4:-3.4),color=palette[min(4,k+(l%2))];
       if(bar||l>=4)stroke(c,color,1,r,z-5,r+3*(r-q),z-(bar?25:12));
       stroke(c,color,3.8,q,z,r,z-6.5)
      }
     }
    }
    const sh=c.createLinearGradient(0,0,0,256);sh.addColorStop(.37,'#29140000');sh.addColorStop(1,'#26170ce0');
    c.globalCompositeOperation='source-atop';c.fillStyle=sh;c.fillRect(0,0,512,256)
   }
   mats[type]=texture('harvest'+type,c,false,true)
  }
  const straw=canvas(256,256);
  straw.fillStyle='#ab7231';straw.fillRect(0,0,256,256);
  for(let i=0;i<5500;i++){
   const u=rand()*256,v=rand()*330-60;
   stroke(straw,['#6b451dc9','#e2ae55c4','#ffe79992','#604620b0'][i%4],.7+rand()*1.1,u,v,u+9*rand()-4,v+9+rand()*38)
  }
  mats.straw=texture('ryeStraw',straw,true)
 }
 // The farm sites all use the four-metre mountain grid. Reuse its
 // shared vertices for the many thousands of stems in a single field.
 const surface=new Map();
 function corner(x,s){
  const id=x+1024*s;
  if(!surface.has(id))surface.set(id,altitude(x*4,s*4));
  return surface.get(id)
 }
 function ground(x,s){
  const i=floor(x/4),j=floor(s/4),u=x/4-i,v=s/4-j;
  return corner(i,j)*(1-max(u,v))+corner(i+1,j+1)*min(u,v)+
   (u>v?corner(i+1,j)*(u-v):corner(i,j+1)*(v-u))
 }
 // Clip the land decals to the actual two triangles per four-metre cell.
 // A single offset is enough on steep banks, even at the edges of plots.
 function soilMesh(p){
  const verts=[],uv=[],idx=[],a=p.q[0],b=p.q[1];
  const yaw=Math.atan2(b.s-a.s,b.x-a.x),c=cos(yaw),v=sin(yaw);
  function triangle(A,B,C){
   let points=[A,B,C];
   for(let j=0;j<4&&points.length;j++){
    const start=p.q[j],end=p.q[(j+1)%4],out=[];
    let r=points.at(-1),d=side(start,end,r);
    for(const z of points){
     const f=side(start,end,z);
     if((d<0)!==(f<0))out.push(along(r,z,d/(d-f)));
     if(f>=0)out.push(z);r=z;d=f
    }
    points=out
   }
   if(points.length<3)return;
   const o=verts.length/3;
   for(const z of points){
    const dx=z.x-a.x,ds=z.s-a.s;
    verts.push(z.x-p.x,ground(z.x,z.s)+.032,-z.s+p.s);
    if(p.type==='L'){
     const d=p.q[3];
     uv.push((dx*c+ds*v)*.184,side(a,b,z)/side(a,b,d))
    }else uv.push((dx*c+ds*v)*.16,(ds*c-dx*v)*(p.type==='T'?.28:.19))
   }
   for(let j=2;j<points.length;j++)idx.push(o,o+j-1,o+j)
  }
  for(let x=floor(min(...p.q.map(o=>o.x))/4)*4;x<max(...p.q.map(o=>o.x));x+=4)
   for(let s=floor(min(...p.q.map(o=>o.s))/4)*4;s<max(...p.q.map(o=>o.s));s+=4){
    const u={x,s},v={x:x+4,s},w={x:x+4,s:s+4},z={x,s:s+4};
    triangle(u,v,w);triangle(u,w,z)
   }
  return batch(p,soil[p.type],verts,uv,idx)
 }
 function batch(p,m,pos,uv,idx){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);geo.computeVertexNormals();
  const o=new T.Mesh(geo);o.name=order[p.type];o.userData.ink=m;o.position.set(p.x,0,-p.s);o.updateMatrixWorld();return o
 }
 const heights={W:1.08,B:.94,F:.72,G:.68,H:.22,V:1.53};
 // Crossed windbreaks stop rows disappearing when seen end-on. More
 // infill and seed heads are drawn close to the traveller.
 function stand(p,fine){
  const pos=[],uv=[],idx=[],type=p.type,vine=type==='V',rand=rng(731+p.id*433+fine);
  const h=heights[type],rows=ceil(p.h/(vine?2.68:p.w>45?1.08:.87));
  function blade(a,b,height,foot){
   const k=pos.length/3,ax=a.x-p.x,az=p.s-a.s,bx=b.x-p.x,bz=p.s-b.s;
   const y=ground(a.x,a.s),z=ground(b.x,b.s);
   const lean=vine?0:(rand()-.46)*.23,sway=vine?0:(rand()-.5)*.18;
   const dy=vine?0:.077*sin(a.x*.37+a.s*.8)*h;
   pos.push(ax,y+foot,az,bx,z+foot,bz,ax+lean,y+height+dy,az+sway,bx+lean,z+height, bz+sway);
   uv.push(.001,.998,.999,.998,.001,.002,.999,.002);idx.push(k,k+1,k+2,k+2,k+1,k+3)
  }
  const cols=ceil(p.w/(vine?1.95:1.65));
  for(let j=0;j<rows;j++){
   const v=(j+(fine?.83:.3))/rows;
   for(let i=0;i<cols;i++){
    const a=at(p,i/cols,v),b=at(p,(i+1)/cols,v);
    blade(a,b,h*(.931+.127*rand()),vine?.27:-.105);
    if(vine){
     const u=(i+.5)/cols;
     blade(at(p,u,v-.14/rows),at(p,u,v+.14/rows),1.5,.31)
    }else{
     const u=(i+.14+.65*rand())/cols;
     blade(at(p,u,j/rows),at(p,u+.15/cols,(j+1)/rows),h*(.83+.22*rand()),-.084)
    }
   }
  }
  return batch(p,mats[type],pos,uv,idx)
 }
 function verge(p){
  const pos=[],uv=[],idx=[],rand=rng(p.id*87),n=ceil(p.w/1.29);
  for(const sign of [-1,1])for(let j=0;j<n;j++){
   const t=(j+.5)/n;
   for(let r=0;r<3;r++){
    const v=.5+sign*(.53+.12*r+.074*rand()),h=.14+.23*rand(),d=(rand()-.5)*.24;
    const a=at(p,t-.53/n,v),b=at(p,t+.53/n,v+d),k=pos.length/3;
    for(const e of [a,b]){
     const x=e.x-p.x,s=p.s-e.s,y=ground(e.x,e.s);
     pos.push(x,y-.06,s,x+.065,y+h,s-.048)
    }
    uv.push(.001,.999,.001,.001,.999,.999,.999,.001);idx.push(k,k+2,k+1,k+1,k+2,k+3)
   }
  }
  return batch(p,mats.verge,pos,uv,idx)
 }
 const oak=paint(0x694428),twig=paint(0x45301b),cord=paint(0xae8757);
 function vineyard(p){
  const pos=[],uv=[],idx=[];
  const rows=ceil(p.h/2.68),n=ceil(p.w/3.4);
  function beam(a,b,r){
   const k=pos.length/3;
   for(const q of [a,b])for(let j=0;j<4;j++){
    const t=j*PI*.5+.42;
    pos.push(q.x-p.x+cos(t)*r,q.y+(a.y===b.y||a.x!==b.x?sin(t)*r:0),p.s-q.s+sin(t)*r);uv.push(0,0)
   }
   for(let j=0;j<4;j++){const x=k+j,y=k+(j+1)%4;idx.push(x,y,x+4,y,y+4,x+4)}
   idx.push(k+4,k+6,k+5,k+4,k+7,k+6)
  }
  for(let j=0;j<rows;j++){
   let last;
   for(let i=0;i<=n;i++){
    const a=at(p,i/n,(j+.3)/rows),y=ground(a.x,a.s);
    beam({...a,y:y-.12},{...a,y:y+1.55+.084*sin(i*7+j)},.062);
    const here={...a,y:y+.88};
    if(last)beam(here,last,.035);last=here
   }
  }
  return batch(p,oak,pos,uv,idx)
 }
 function obstacle(a,b,width,height){
  const dx=b.x-a.x,ds=b.s-a.s,len=hypot(dx,ds),c=len?dx/len:1,v=len?ds/len:0;
  barriers.push({...along(a,b,.5),h:height,w:abs(dx)+abs(v)*width,d:abs(ds)+abs(c)*width,
   c,v,halfW:len/2,halfD:width/2,obb:true,wildland:true,farmStone:true})
 }
 function detail(p,g,r,limit=128,yaw=0){
  const o=bakeScenery(g);o.position.set(p.x,floorLevel(p.x,p.s),-p.s);o.rotation.y=yaw;o.updateMatrixWorld(true);
  props.push({x:p.x,s:p.s,r,limit,o})
 }
 function wall(a,b,id,ruin=0){
  const g=joint(null,'Dry stone dyke'),rand=rng(391+id);
  const len=hypot(b.x-a.x,b.s-a.s),yaw=Math.atan2(b.s-a.s,b.x-a.x);
  const base=floorLevel(a.x,a.s),m=ink('colchis-stone',14,14,614,614,.018,ruin?0xcac4ad:0xada488);
  for(let j=0;j<(ruin?26:4);j++){
   for(let t=0;t<len;){
    const w=min(len-t,.38+.5*rand()),q=t+w*.5,v=q/len;t+=w;
    if(w<.07)continue;
    if(ruin){
     // The west corner still stands. Loose steps in the upper courses
     // fall away to the open doorway and gaps in the enclosure.
     const high=ruin>0?v:1-v;
     const courses=3+2*sin(14*v+id)+rand()*2.3+(abs(ruin)-4)*high**1.65;
     if(j>courses)continue
    }else if(j===3&&(rand()<.32||v<.06||v>.96))continue;
    const e=along(a,b,v),y=floorLevel(e.x,e.s)-base;
    const o=block3(g,'Dry stone',m,q,y+.226*j-.028,.078*rand()-.039,w*.991,.249+rand()*.059,ruin?.98-j*.017+.13*rand():.54-j*.055+.08*rand(),.94);
    o.rotation.z=(rand()-.5)*.144;o.rotation.y=.13*(rand()-.5)
   }
  }
  detail(a,g,len+1,ruin?322:155,yaw);
  if(!ruin)obstacle(a,b,.52,.74);
  else for(let i=0;i<6;i++){
   const f=ruin>0?(i+.5)/6:1-(i+.5)/6;
   obstacle(along(a,b,i/6),along(a,b,(i+1)/6),.94,.226*(4+(abs(ruin)-4)*f**1.65))
  }
 }
 const stacks=new Map();
 function stack(a,size,variant){
  const sheaf=variant===1;
  if(!stacks.has(variant)){
   const g=joint(null,sheaf?'Tied sheaves':'Hayrick');
   if(sheaf){
    for(let j=0;j<6;j++){
     const t=PI*j/3,x=cos(t),z=sin(t);
     form(g,'Bundle',mats.straw,[[1.25,.047,.045,.1*z,.1*x],[1.07,.162,.152,.19*z,.19*x],[.67,.086,.081,.15*z,.15*x],[.06,.19,.189,.34*z,.34*x],[-.11,.21,.189,.365*z,.365*x]],8,
      (p,a,j,u)=>{p[3]=u;p[1]+=.052*cos(4*a)})
    }
    form(g,'Twisted straw',twig,[[.76,.28,.28],[.69,.27,.27],[.667,.277,.277]],14)
   }else{
    rod(g,'Hay pole',oak,[0,0,0],[0,3.64,0],.093,.061,8);
    for(let j=0;j<5;j++){
     const y=3.51-.65*j,r=.32+j*.265;
     form(g,'Thatched hay',mats.straw,[[y,max(.01,r-.49),max(.01,r-.49)],[y-.26,r-.15,r-.15],[y-.73,r,r],[y-.94,r+.058,r+.058],[y-1.02,r*.8,r*.8]],22,
      (p,a,i,u)=>{const k=1+.038*sin(7*a+j)+.044*cos(3*a+.1*i);p[0]*=k;p[2]*=k;p[1]+=.073*sin(8*a+j);p[3]=u*4;p[4]=i*.29})
    }
    for(let j of [-1,1])rod(g,'Weighting pole',oak,[0,3.31,j*.36],[j*1.39,.39,j*.65],.047,.041,7)
   }
   stacks.set(variant,bakeScenery(g))
  }
  const o=stacks.get(variant).clone();
  o.scale.setScalar(size);o.rotation.y=a.s*7;
  o.position.set(a.x,floorLevel(a.x,a.s),-a.s);o.updateMatrixWorld(true);
  props.push({...a,r:4,limit:sheaf?86:237,o});
  if(!sheaf)barriers.push({...a,w:size*2.48,d:size*2.48,h:size*3.3,hit:size*1.24,wildland:true,farmStone:true})
 }
 // An open timber shelter beside the threshing floor. Stone footings and
 // separate uprights leave the passage clear even on horseback.
 function shelter(a,yaw){
  const g=joint(null,'Threshing shelter');
  for(const i of [-1,1])for(const j of [-1,1]){
   const x=i*2.7,z=j*1.64;
   rod(g,'Chestnut post',oak,[x,-.47,z],[x,2.82,z],.146,.117,8);
   rod(g,'Brace',twig,[x,1.87,z],[x-i*.81,2.64,z],.081);
   rod(g,'Brace',twig,[x,2.14,z],[x,2.68,z-j*.6],.08);
   const b={x:a.x+x*cos(yaw)+z*sin(yaw),s:a.s+x*sin(yaw)-z*cos(yaw)};
   barriers.push({...b,w:.37,d:.37,h:2.74,wildland:true,farmStone:true})
  }
  for(let j of [-1,1]){
   block3(g,'Tie',twig,0,2.68,j*1.64,6.37,.214,.2);
   for(let i=-3;i<=3;i++)rod(g,'Rafters',oak,[i,3.96,0],[i,2.37,j*2.13],.092);
   for(let layer=0;layer<3;layer++){
    const t=layer*.33;
    grid(g,'Thatch',mats.straw,26,3,(u,v,i)=>{
     const f=t+v*.404;
     return [(u-.5)*6.69,4.15-f*1.65+.062*sin(i*14+layer)-.115*v*v,j*2.25*f,u*5,v]
    },j<0)
   }
  }
  rod(g,'Ridge',twig,[-3.55,4.14,0],[3.55,4.14,0],.124);
  detail(a,g,5,234,yaw)
 }
 // Windbreaks around the exposed shoulders. Keep the cartway and the
 // approaches to hamlet doors clear. Trees share the high road renderer.
 function windbreaks(trees){
  const rand=rng(4078),home=groups[0];
  const plant=(x,s,h,fir)=>{
   if(bank(x,s)<4||contains(x,s,2.1)||highroad.near(x,s,8)||trees.some(p=>(x-p.x)**2+(s-p.s)**2<13))return;
   const y=ground(x,s);
   if(abs(y-ground(x+1,s))>.65||abs(y-ground(x,s+1))>.65)return;
   trees.push({x,s,y:y-.21,h,j:fir?10:1,v:floor(rand()*3),rot:rand()*6.28,windbreak:true})
  };
  for(const [a,b,count,width,depth] of [[-230,-25,38,30,27],[-186,91,31,38,21],[-92,-53,34,63,10],[-101,74,42,62,15],[-43,53,14,18,6]]){
   for(let i=0;i<count;i++){
    const {x,s}=home.frame(a+width*(2*rand()-1),b+depth*(2*rand()-1));
    plant(x,s,5.1+rand()*11,rand()<(a< -160?.78:.21))
   }
  }
  for(let i=0;i<115;i++){
   const x=1640+rand()*271,s=channel(x)+(rand()<.5?-1:1)*(16+rand()*23);
   plant(x,s,3.4+rand()*8.8,rand()<.72)
  }
  for(const [a,b,h] of [[-79,-21,8],[-117,64,7.4],[-124,40,9.8],[-134,-42,10],[-63,46,7.2]]){
   const {x,s}=home.frame(a,b);plant(x,s,h,false)
  }
 }
 // Low shingle and tufted grass soften the waterline. Batch a short
 // reach at a time so distant shores need no individual draw calls.
 function riverside(){
  const rand=rng(10323);
  for(let start=1650;start<2022;start+=48){
   const p={x:start+24,s:channel(start+24),type:'bank'},pos=[],uv=[],idx=[];
   const stones=joint(null,'River gravel'),base=floorLevel(p.x,p.s);
   for(let i=0;i<142;i++){
    const x=start+rand()*48,side=rand()<.5?-1:1;
    if(x>2025||abs(x-bridge.x)<3.2)continue;
    const s=channel(x)+side*(width(x)-1.2+rand()*5.8),y=ground(x,s);
    if(y<level(x)-.29||contains(x,s,.81))continue;
    if(i%3===1){
     const r=.14+.36*rand();
     oval3(stones,'Shingle',gravel,x-p.x,y-base-.09,p.s-s,r*1.42,r*.63,r,5,3)
    }else{
     for(let j=0;j<3;j++){
      const a=2.1*j+.61*rand(),k=pos.length/3,h=.45+.77*rand();
      for(const sign of [-1,1]){
       const u=x+sign*.53*cos(a),v=s+sign*.53*sin(a),b=ground(u,v);
       pos.push(u-p.x,b-.13,p.s-v,u-p.x+.14,b+h,p.s-v-.07)
      }
      idx.push(k,k+2,k+1,k+1,k+2,k+3);
      uv.push(.001,.999,.001,.001,.999,.999,.999,.001)
     }
    }
   }
   if(pos.length)props.push({...p,r:55,limit:140,o:batch(p,mats.verge,pos,uv,idx)});
   if(stones.children.length)detail(p,stones,55,168)
  }
 }
 const gravel=ink('colchis-stone',14,14,614,614,.02,0xb8b5a3);
 function build(){
  if(props.length)return;
  materials();crossing();riverside();
  for(const p of plots){
   if(p.type==='H'){
    const r=rng(9271+p.id),shed=p.farm===0&&p.row===0;
    for(let j=0;j<6;j++){
     const u=.12+.23*(j%3)+.1*r(),v=.12+.38*floor(j/3)+.11*r();
     if(!shed||v<.34||u>.49)stack(at(p,u,v),.82+.39*r(),1)
    }
    stack(at(p,.8,.82),.86+.26*r(),0);stack(at(p,.68,.81),.71+.21*r(),0)
   }
   // Short lengths follow the cross-slope. Breaks connect the headlands.
   if((p.farm<8?p.id%3===1||p.type==='T':p.id%6===1)&&p.w>16){
    wall(at(p,.091,-.015),at(p,.394,-.015),p.id+18);
    wall(at(p,.57,-.015),at(p,.94,-.015),p.id+33)
   }
  }
  const west={x:1854,s:838},east={x:1865,s:841},south={x:1857,s:829},cornerSE={x:1868,s:832};
  wall(west,east,307,-25);wall(west,south,308,-24);
  wall(east,along(east,cornerSE,.36),309,-9);
  wall(cornerSE,along(cornerSE,east,.36),310,-12);
  wall(south,along(south,cornerSE,.45),311,-8);wall(cornerSE,along(cornerSE,south,.22),312,-12);
  const home=groups[0],edge=home.parcels.find(p=>p.row===2&&p.col===3);
  wall(at(edge,.12,-.019),at(edge,.30,-.019),74);
  const apron=home.parcels.find(p=>p.type==='H'&&p.row===0);
  shelter(at(apron,.29,.54),home.angle);
  const r=at(apron,.32,.56);
  stack({x:r.x+5,s:r.s+1},.79,0);
  for(const [x,s,t] of [[1885,849,.94],[1891,848,.73],[1863,877,1.07],[1860,879,.86],[1878,939,1.13]])stack({x,s},t,0)
 }
 // Reuse the village portraits and clothing. Each worker moves a few
 // paces at a time and faces the player during an ordinary T conversation.
 const work={
  reap:['Reaper','მომკელი',[
   ['Feel how dry the ears are. We have until the next rain to bring this in.','ნახე, როგორ გამშრალა თავთავი. წვიმამდე მოსავალი უნდა ავიღოთ.'],
   ['Leave the short stalks for the sheep. They’ll be here by sunset.','ნამჯა ცხვარს დავუტოვოთ. მზის ჩასვლამდე ფარაც აქ იქნება.'],
   ['We leave a narrow path between the strips. Take it if you’re riding.','ყანებს შორის ვიწრო ბილიკს ვტოვებთ. ცხენით თუ ხარ, იქ გაიარე.']]],
  sow:['Sower','მთესველი',[
   ['Keep a handful from the fullest ears. That’s next year’s seed.','ყველაზე სავსე თავთავებიდან ერთი მუჭა მარცვალი გადაინახე. გაისად დასათესად გამოგადგება.']]],
  hoe:['Field hand','მიწათმოქმედი',[
   ['Every stone I dig out of this row goes straight into that wall.','ამ კვალში ამოღებული ყოველი ქვა იმ ყორეში მიდის.'],
   ['The earth crumbles in your hand today. It’s a good day to sow.','დღეს მიწა ხელში იფშვნება. თესვის დროა.']]],
  vine:['Vine grower','მევენახე',[
   ['We tie the shoots loosely. By harvest they’ll be twice as thick.','რქებს თავისუფლად ვაბამთ. რთველამდე ორჯერ გასქელდება.'],
   ['Our clay jars are buried up to the neck. The wine stays cool through summer.','ქვევრები ყელამდე მიწაში გვაქვს ჩაფლული. ღვინო ზაფხულშიც გრილად ინახება.']]]
 };
 function residents(){
  if(folk.some(a=>a.fieldJob))return;
  const ids=[9,10,3,11,1,8,0,12,2,10,8,13,6,5,7,12,11,1,3,9,13],counts={};
  for(const h of hands){
   const {id,plot,task,u,toward}=h,[role,roleKa,lines]=work[task];
   const [en,lineKa]=lines[(counts[task]||0)%lines.length];counts[task]=(counts[task]||0)+1;
   // Work the outside row. Vineyard hands stand between the trellises.
   const inset=(task==='vine'?1.58:.64)/plot.h;
   const v=toward>0?inset:1-inset;
   const a=at(plot,u,v),end=at(plot,u+.065,v),angle=Math.atan2(end.s-a.s,end.x-a.x);
   const job={...h,v,angle,progress:u,dir:u>.6?-1:1,still:1.3+(id*.743)%4,face:angle+(toward<0?PI:0),mix:1};
   const person=castCitizen(actor('Villager'),ids[id%ids.length]);
   Object.assign(person,a,{homeX:a.x,homeS:a.s,angle:job.face,placed:true,civilian:true,variant:id%4,
    fieldJob:job,role,roleKa,en,lineKa,tint:[0xaa5026,0x668091,0x745235,0xad613f,0x67714a,0x8a3e34,0xd4b47c][id%7]});
   folk.push(person)
  }
 }
 function tick(a,dt){
  const j=a.fieldJob,d=hypot(player.x-a.x,player.s-a.s);
  if(d>76)return;
  a.talking=max(0,(a.talking||0)-dt);a.speed=0;
  const greet=a.talking>0||d<2.35;
  if(greet)steerYaw(a,Math.atan2(a.x-player.x,player.s-a.s),dt*3.6);
  else if(j.still>0){
   j.still-=dt;steerYaw(a,j.face,dt*2.84)
  }else{
   const q=at(j.plot,j.progress+j.dir*.85*dt/j.plot.w,j.v);
   const turn=steerYaw(a,Math.atan2(a.x-q.x,q.s-a.s),dt*3.65);
   if(abs(turn)<.32){
    a.x=q.x;a.s=q.s;a.speed=.85;
    j.progress+=j.dir*.85*dt/j.plot.w;j.steps=(j.steps||0)+dt;
    if(j.progress<.17||j.progress>.83||j.steps>2.54){
     if(j.progress<.17||j.progress>.83)j.dir*=-1;
     j.steps=0;j.still=4.4+1.4*sin(j.id+now)
    }
   }
  }
  j.mix+=((!greet&&j.still>0?1:0)-j.mix)*(1-Math.exp(-dt*6))
 }
 function kit(a,r){
  const job=a.fieldJob.task,hand=r.arms[0].hand;
  if(!a.female){
   form(r.head,'Plaited brim',mats.straw,[[.333,.067,.064],[.302,.118,.122],[.235,.135,.14],[.223,.248,.242],[.211,.255,.244],[.202,.125,.12]],22,(p,a,i,u)=>p[3]=u*3);
   form(r.head,'Hatband',twig,[[.26,.135,.14],[.238,.138,.145]],20)
  }
  if(job==='vine'||job==='sow'){
   form(r.torso,'Willow basket',mats.straw,[[.441,.218,.174,-.316],[.409,.218,.175,-.316],[-.057,.15,.131,-.267],[-.061,.01,.01,-.267]],14);
   for(let j=0;j<=4;j++){
    const y=.06+j*.09,z=-.27-j*.012,w=.171+.013*j;
    form(r.torso,'Wicker',oak,[[y,w,w*.81,z],[y-.017,w,w*.81,z]],14)
   }
   for(const i of [-1,1])rod(r.torso,'Carrying straps',leather,[.135*i,.435,-.28],[.157*i,.498,.086],.023);
   oval3(r.torso,'Woven lining',twig,0,.417,-.314,.214,.03,.165,12,4)
  }else{
   const sickle=job==='reap';
   const tool=r.fieldTool=joint(hand,'Farm tool',0,-.056,.014);
   rod(tool,'Ash handle',oak,[0,.13,0],[0,sickle?-.23:-.91,0],.024,.022,7);
   if(sickle){
    grid(tool,'Sickle',silver,13,1,(u,v)=>{
     const t=PI*(u*1.24-.18),d=.176+.043*v*(1-u*u);
     return [0,-.39+d*cos(t),.095+d*sin(t)]
    })
   }else block3(tool,'Hoe',blackIron,0,-.904,-.061,.19,.046,.198,.84)
  }
 }
 function pose(a,r,time){
  const j=a.fieldJob,t=time*(j.task==='hoe'?3:2.26)+j.id*1.615,k=j.mix;
  const stroke=(.5-.5*cos(t)),[l,b]=r.arms;
  const bend=j.task==='reap'?.36+.61*stroke:j.task==='hoe'?.16+.4*stroke:.086;
  r.torso.rotation.x+=bend*k;r.torso.rotation.y+=.18*sin(t)*k;r.head.rotation.x+=k*(.21-.35*bend);
  const arm=(o,x,y,z)=>{
   o.shoulder.rotation.x=lerp(o.shoulder.rotation.x,x,k);
   o.shoulder.rotation.z=lerp(o.shoulder.rotation.z,z,k);
   o.elbow.rotation.x=lerp(o.elbow.rotation.x,y,k)
  };
  if(j.task==='vine'){
   arm(l,-1.11-.17*sin(t),-.64+.24*cos(t),-.04);arm(b,-.89-.25*cos(t),-.7,.025)
  }else if(j.task==='sow'){
   arm(l,-.41-.55*stroke,-.76+.43*stroke,-.77*stroke);arm(b,-.28,-1.24,-.11)
  }else{
   const cut=j.task==='reap';
   arm(l,cut?-.87:-1.07+.36*stroke,cut?-.53+.29*stroke:-1.26+.98*stroke,-.18+.52*sin(t));
   arm(b,cut?-1.28:-.38,cut?-.29:-.67,.17);
   // Counter-rotate the grip so the blade sweeps along the earth.
   r.fieldTool.rotation.x=lerp(-.25,(cut?-.94:-.99+.56*stroke),k)-r.torso.rotation.x-l.shoulder.rotation.x-l.elbow.rotation.x-l.hand.rotation.x
  }
 }
 function draw(){
  const fast=typeof gpu!=='undefined'&&gpu;
  const frustum=W/(2*F),maxGround=fast?445:262;
  function range(p){
   const dx=p.x-viewX,ds=p.s-viewS,h=dx*V+ds*U;
   if(h< -p.r||abs(dx*U-ds*V)>h*frustum+p.r*(1+frustum))return Infinity;
   return hypot(dx,ds)-p.r
  }
  for(const p of all){
   const d=range(p);if(d>maxGround)continue;
   drawGeometry(p.ground??=soilMesh(p),false,0);
   if(p.type==='L'&&d<65)drawGeometry(p.verge??=verge(p),false,0);
   if(!heights[p.type]||d>(fast?113:62))continue;
   drawGeometry(p.coarse??=stand(p,0),false,0);
   if(p.type==='V')drawGeometry(p.trellis??=vineyard(p),false,0);
   else if(d<(fast?26:14))drawGeometry(p.near??=stand(p,1),false,0)
  }
  for(const p of props)if(range(p)<p.limit){if(p.o.isMesh)drawGeometry(p.o,false,0);else drawTree(p.o)}
 }
 function map(c,zoom,p){
  const mini=!!p;
  c.save();c.lineJoin='round';c.globalAlpha=mini?.66:.73;
  if(!mini||p.x>1460&&p.x<2224&&p.s>620&&p.s<1150){
   c.strokeStyle='#599ba6';c.lineCap='round';
   for(const [start,end,w,line] of [[1653,2021,18,channel],[1680,1846,11,braid]]){
    c.beginPath();c.lineWidth=w;
    for(let x=start;x<=end;x+=2)c.lineTo(x,line(x));c.stroke()
   }
   c.fillStyle='#784f32';c.fillRect(bridge.x-2.5,bridge.s-span,5,2*span)
  }
  for(const parcel of all){
   if(mini&&(abs(p.x-parcel.x)>180||abs(p.s-parcel.s)>180))continue;
   const lane=parcel.type==='L';
   c.beginPath();for(const a of parcel.q)c.lineTo(a.x,a.s);c.closePath();
   c.fillStyle='#'+colors[parcel.type].toString(16).padStart(6,'0');c.fill();
   if(lane)continue;
   c.lineWidth=mini?.56:1.1/zoom;c.strokeStyle='#4c361e';c.stroke();
   if(mini||zoom>1.64){
    c.beginPath();c.strokeStyle='#5337108c';c.lineWidth=mini?.37:.8/zoom;
    for(let n=1;n<5;n++){
     const a=at(parcel,.04,n/5),b=at(parcel,.96,n/5);c.moveTo(a.x,a.s);c.lineTo(b.x,b.s)
    }
    c.stroke()
   }
  }
  c.restore()
 }
 const visit={...along(groups[0].road[2],groups[0].road[3],.72),heading:-1.32};
 return {water,deck,wet,bridge,channel,level,bank,reserveTrees:(x,s)=>x>1610&&s>755&&s<1024&&(bank(x,s)<4||x>1936&&x<2053&&s>846&&s<912)||contains(x,s,2.8)||abs(x-1861)<11&&abs(s-835)<10,build,windbreaks,draw,residents,kit,pose,tick,relief,contains,detailed,map,visit,groups,plots,props,lanes,hands,at}
})();
