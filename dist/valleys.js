// Survey coordinates on atlas.webp, measured from the upper-left corner.
// Both renderer paths, the walkable ground and radar use the same channels.
const wildlands=(()=>{
 const names=[
  {id:'salkhine',x:748,s:786,en:'Salkhino Keep',ka:'სალხინოს ციხე'},
  {id:'elderspire',x:541,s:493,en:'Elderspire Valleys',ka:'ელდერსპაირის ხეობები'},
  {id:'oasis',x:1814,s:1378,en:'The Sunken Oasis',ka:'ჩაძირული ოაზისი'},
  {id:'twins',x:703,s:915,en:'Whispering Gorge · Twin Falls',ka:'ჩურჩულის ხეობა · ტყუპი ჩანჩქერი'},
  {id:'moss-shrine',x:858,s:475,en:'Mossy Ruin Shrines',ka:'ხავსიანი ნანგრევები'},
  {id:'sunscorch',x:1653,s:1700,en:'Sunscorch Canyon · Crimson Mesa',ka:'წითელი კანიონი'},
  {id:'spire',x:1605,s:1444,en:'Shattered Obelisk',ka:'გატეხილი ობელისკი'},
  {id:'fords',x:2004,s:1568,en:'Nomad Fords',ka:'მომთაბარეთა ფონი'}
 ];
 landmarks.push(...names);
 // Four bridle paths, from the east bank to the valley road. Heights stay
 // continuous across the old 304 m boundary and the coarse terrain at 368.
 const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
 const passes=[
  [109,131,-.17,9.6,22,'South Saddle','სამხრეთის უღელტეხილი'],
  [383,336,14,18,24,'Martvili Pass','მარტვილის უღელტეხილი'],
  [510,528,-4.96,14.9,27,'Pine Gate','ფიჭვის კარი'],
  [672,609,10.6,17,29,'North Spur','ჩრდილოეთის ქედი']
 ].map(([start,end,low,high,rise,en,ka],i)=>{
  const x0=eastern(start),x1=528+34*Math.sin(end*.014),path=new Float32Array(624);
  for(let x=0;x<path.length;x++){
   const bend=ease((x-155)/75)*(1-ease((x-448)/62));
   path[x]=start+(end-start)*ease((x-160)/330)+bend*(13*Math.sin(x*.031+i*2)+5*Math.cos(x*.057+i))
  }
  const pin={x:304,s:path[304],id:'pass-'+i,en,ka};
  landmarks.push(pin);
  return {x0,x1,start,end,low,high,rise,pin,path}
 });
 function lane(a,x){
  const i=Math.floor(x);
  return a.path[i]+(x-i)*(a.path[i+1]-a.path[i])
 }
 function routeAt(s){return passes[s<240?0:s<433?1:s<578?2:3]}
 function track(x,s){
  if(x<100||x>566||s<65||s>688)return 999;
  const a=routeAt(s);
  return Math.abs(s-lane(a,x))+Math.max(0,a.x0-x,x-a.x1)
 }
 function passGrade(x,s,y){
  const a=routeAt(s),dx=x-a.x0,end=x-a.x1;
  if(dx<=-4||end>38)return y;
  const d=Math.abs(s-lane(a,x));
  if(d>92)return y;
  const width=13+seaSmooth(dx/96)*seaSmooth((26-end)/90)*(61+10*sin(x*.048+.02*s));
  // The feather of each route must reach zero before the next catchment.
  const limit=Math.min(Math.abs(s-240),Math.abs(s-433),Math.abs(s-578));
  const bank=seaSmooth((d-9)/Math.min(width,limit+d-9));
  if(bank===1)return y;
  const summit=seaSmooth((x-165)/187)*(1-seaSmooth((x-352)/142));
  const h=a.low+(a.high-a.low)*seaSmooth(dx/(a.x1-a.x0))+a.rise*summit+
   (1.4*sin(x*.035+s*.019)+.27*sin(x*.108))*seaSmooth(dx/66)*seaSmooth(-end/52);
  const nearFork=s>620&&x>310?seaSmooth((shore(x,s,false)-5)/14):1;
  const k=seaSmooth((dx+4)/5)*(1-seaSmooth((end-4)/34))*(1-bank)*nearFork;
  return y+(h+.013*d*d*(1-bank)-y)*k
 }
 function passRoute(west,east){
  let best=Infinity,choice;
  for(const a of passes){
   if(distance(west,a.pin)<1||distance(east,a.pin)<1){choice=a;break}
   const u=clamp(west.x,a.x0,304),v=clamp(east.x,304,a.x1);
   const cost=Math.hypot(u-west.x,lane(a,u)-west.s)+Math.hypot(v-east.x,lane(a,v)-east.s)+(v-u);
   if(cost<best){best=cost;choice=a}
  }
  const a=choice,start=clamp(west.x,a.x0,304),end=clamp(east.x,304,a.x1);
  const route=west.x<a.x0-2?pathRoute(west,{x:a.x0,s:a.start}):[west];
  for(let x=start;x<end;x+=9)route.push({x,s:lane(a,x)});
  route.push({x:end,s:lane(a,end)},east);
  return route
 }
 function guides(){
  for(const a of passes)for(const x of [a.x0+11,302,a.x1-12]){
   const s=lane(a,x)+4.65,g=joint(null,'Pass marker');
   block3(g,'Post',bark3,0,1,0,.23,2.6,.23);
   for(const dir of [-1,1]){
    const y=dir===1?1.97:1.56;
    block3(g,'Wayboard',wood3,.22*dir,y,.16,1.7,.32,.1);
    for(const k of [-1,1])rod(g,'Painted arrow',paint(0xf2d594),[.61*dir,y+.12*k,.225],[.86*dir,y,.225],.039,.039,5)
   }
   putStructure(g,x,s,0,terrainLevel(x,s),4)
  }
 }

 const inValley=(x,s)=>x>304&&x<943&&s>-48&&s<1040;
 const inGold=(x,s)=>x>1582&&x<2221&&s>1040&&s<2128;
 // Sample Hermite splines once per metre, including the ends of each tributary.
 function trace(east,width,points,across=false){
  const origin=east?1361:765,dx=639/(east?298:299);
  const pts=points.map(([u,v])=>[(u-origin)*dx+(east?1582:304),Math.round(1040+(724-v)*1088/506)]).reverse();
  if(across)for(const p of pts)[p[0],p[1]]=[p[1],Math.round(p[0])];
  const lo=pts[0][1],hi=pts.at(-1)[1],line=new Float32Array(hi-lo+1);
  for(let i=1;i<pts.length;i++){
   const [x,a]=pts[i-1],[y,b]=pts[i],[p,r]=pts[Math.max(0,i-2)],[q,t]=pts[Math.min(pts.length-1,i+1)];
   for(let s=a;s<=b;s++){
    const u=(s-a)/(b-a);
    line[s-lo]=x+(y-x)*u*u*(3-2*u)+(b-a)*u*(1-u)*((1-u)*(y-p)/(b-r)-u*(q-x)/(t-a))
   }
  }
  return {lo,hi,width,line,across}
 }
 const west=[
  trace(false,12,[[924,712],[957,733],[949,755],[949,770],[940,788],[947,802],[917,834],[912,874],[890,911],[941,948],[935,985],[897,1021],[935,1060],[886,1100],[904,1140],[884,1178],[834,1229]]),
  trace(false,6,[[854,788],[895,806],[917,834]]),
  trace(false,6,[[799,861],[848,891],[890,911]])
 ];
 const east=[
  trace(true,10,[[1385,330],[1390,354],[1370,392],[1406,450],[1390,496],[1433,552],[1429,573],[1455,611],[1501,649],[1441,694],[1421,724]]),
  trace(true,7,[[1494,218],[1488,241],[1517,265],[1510,279],[1541,318],[1510,385],[1550,432],[1565,478],[1540,521],[1433,552]]),
  trace(true,5,[[1659,312],[1592,322],[1541,318]],true),
  trace(true,17,[[1592,493],[1595,510],[1593,523]]),
  trace(true,6,[[1595,510],[1578,513],[1561,511],[1540,521]],true)
 ];
 // Follow the existing steppe ravine into the head of the western fork.
 const melt={lo:west[1].hi,hi:2128,width:7,line:new Float32Array(2129-west[1].hi)};
 for(let i=0;i<melt.line.length;i++){
  const s=melt.lo+i,x=437+42*Math.sin(.014*s)+11*Math.cos(.041*s),join=west[1].line.at(-1);
  melt.line[i]=join+(x-join)*ease(i/138)
 }
 west.push(melt);
 // Use distance perpendicular to the river even where a tributary runs
 // almost east-west. Otherwise a 4 m terrain triangle can dam a bend.
 for(const a of west.concat(east)){
  a.normal=a.line.map((x,i,v)=>1/Math.hypot(1,((v[i+1]??x)-(v[i-1]??x))*.5))
 }
 function riverXAt(a,s){
  const t=Math.min(a.line.length-1,Math.max(0,s-a.lo)),i=Math.floor(t);
  return a.line[i]+(t-i)*((a.line[i+1]??a.line[i])-a.line[i])
 }
 // Signed distance from the shore, with rounded spring heads.
 function shore(x,s,hot){
  const set=hot?east:west;
  let d=1e4;
  for(let i=0;i<set.length;i++){
   const a=set[i],t=a.across?x:s,v=Math.max(a.lo-t,t-a.hi,0);
   if(v>d+a.width)continue;
   const u=(a.across?s:x)-riverXAt(a,t);
   d=Math.min(d,(v?Math.sqrt(u*u+v*v):Math.abs(u)*a.normal[Math.round(t-a.lo)])-a.width)
  }
  return d
 }
 // Sink the surface at the map limits so no vertical sheet is visible.
 const level=s=>7.6+.006*(s>1040?s-1040:s)-12*(1-seaSmooth(Math.min(s+48,Math.abs(s-1040),2128-s)/26));
 function surface(x,s,hot=s>1040){
  // A 29 m drop between two adjacent mesh rows. The glacial source
  // runs beyond the northern divide into the steppe.
  if(!hot&&x<550&&s>=902)return 7.6+.006*s+7*seaSmooth((s-912)/122);
  if(!hot&&s>=944)return 7.6+.006*s+29*seaSmooth((s-944)/4)*(1-seaSmooth((Math.abs(x-696)-41)/104));
  return level(s)-(x>2187?12*(1-seaSmooth((2221-x)/34)):0)
 }
 // Reserve full-detail distant tiles for the channel and its banks.
 function riverTile(x,s,w,h){
  for(const hot of [false,true]){
   const left=hot?1582:304,base=hot?1040:-48;
   if(x>=left+639||x+w<=left||s>=base+(hot?1088:2176)||s+h<=base)continue;
   for(const a of hot?east:west){
    const u=a.across?s:x,v=a.across?x:s,margin=a.width+16;
    const end=Math.min(a.hi,v+(a.across?w:h)+margin);
    for(let t=Math.max(a.lo,v-margin);t<=end;t+=2){
     const offset=a.line[t-a.lo]-u;
     if(offset>=-margin&&offset<=(a.across?h:w)+margin)return true
    }
   }
  }
  return false
 }
 const upperS=528,upperX=riverXAt(west[0],upperS),fordS=1568,fordX=riverXAt(east[1],fordS);
 const bridgeS=131,bridgeX=riverXAt(west[0],bridgeS);
 function deck(x,s){
  if(Math.abs(s-fordS)<1.4&&Math.abs(x-fordX)<11){
   const i=Math.round((x-fordX)/1.5);
   if(Math.hypot(x-fordX-1.5*i,s-fordS-.26*sin(1.7*i))<.86)return level(fordS)+.18
  }
  const high=s>350,bridge=high?upperS:bridgeS;
  const d=Math.abs(x-(high?upperX:bridgeX));
  if(Math.abs(s-bridge)>2.6||d>22)return null;
  return level(bridge)+1.52-1.13*(d/22)**2
 }
 function grade(x,s,y,hot){
  const u=x-(hot?1582:304),v=s-(hot?1040:-48);
  const margin=40+11*sin(.046*x+.013*s)+6*cos(.076*s-.023*x);
  const d=shore(x,s,hot),w=surface(x,s,hot);
  const blend=seaSmooth(Math.min(u,639-u,v,1088-v)/(14+(margin-14)*seaSmooth((d-3)/25)));
  const bands=sin(.024*x+.009*s)+.65*cos(.035*s-.015*x)+.32*sin(.078*x+.054*s);
  const crags=Math.abs(sin(.051*x+.014*s+.79*bands));
  const turf=2.6+1.8*sin(.022*x+.013*s)+1.2*cos(.037*s-.016*x)+.26*sin(.12*s+.08*x);
  let relief;
  if(hot){
   const gorge=riverXAt(east[0],s);
   const wall=seaSmooth((Math.abs(x-gorge)-21-6*bands)/19)*seaSmooth((s-1420)/146)*seaSmooth((1980-s)/120);
   const plateau=seaSmooth((gorge+215-x+18*bands)/87);
   const butte=seaSmooth((bands-.39)*2.35);
   const savanna=seaSmooth((v-870)/160)+seaSmooth((182-v)/114);
   relief=4+turf+wall*plateau*(34+6*bands+16*butte+14*seaSmooth((bands+.58)*4)+11*seaSmooth((bands-.86)*6))+butte*(9+13*crags)+savanna*(13+24*crags);
   // A curved caravan trail cuts through the mesa foothills.
   const road=1444+.37*(x-1605)+13*sin((x-1605)*.044);
   relief*=1-.72*(1-seaSmooth((Math.abs(s-road)-5)/18))*seaSmooth((2020-x)/80);
   // Leave a clear line of sight along the southern approach to the pillar.
   const pathDistance=Math.hypot(x-1605,Math.max(0,1418-s,s-1451));
   relief+=(3.1-relief)*(1-seaSmooth((pathDistance-11)/31));
   relief+=(2.1-relief)*(1-seaSmooth((Math.hypot(x-fordX,s-fordS)-33)/25));
   // Flat river terrace under the sandstone village.
   relief+=(5-relief)*(1-seaSmooth((Math.hypot(x-1814,s-1362)-37)/30))
  }else{
   const spine=seaSmooth((176-u+19*bands)/104)*(.67+.33*seaSmooth(v/540));
   const summit=seaSmooth((v-803+32*bands)/215)*(.47+.53*crags);
   const slope=seaSmooth((u-440+15*bands)/188);
   relief=3+turf+2*bands+Math.max(148*spine,125*summit,77*slope)*(.62+.38*crags)+
     15*seaSmooth((bands-.18)/.66)+9*seaSmooth((bands-.85)/.33);
   const mesa=Math.hypot(x-748,s-812);
   relief+=(31-relief)*(1-seaSmooth((mesa-43)/39));
   const tooth=Math.abs(sin(x*.088+s*.057+bands*.7));
   const rim=Math.min(u-67-17*bands,999-v+24*bands);
   relief+=seaSmooth((155-Math.abs(rim))/143)*(18+39*(1-tooth)**2);
   const lowerRoad=bridgeS+13*sin((x-602)*.024)*seaSmooth((Math.abs(x-602)-30)/56);
   const upperRoad=upperS+10*sin((x-687)*.039)*seaSmooth((Math.abs(x-687)-32)/54);
   const cut=Math.min(Math.abs(s-lowerRoad)+Math.max(0,Math.abs(x-601)-157),Math.abs(s-upperRoad)+Math.max(0,Math.abs(x-650)-150));
   relief*=1-.92*seaSmooth((38-cut)/32);
   relief+=(3.3-relief)*(1-seaSmooth((Math.min(Math.hypot(x-559,s-527),Math.hypot(x-747,s-530))-26)/23));
   const ruins=Math.min(Math.hypot(x-858,s-485),Math.hypot(x-820,s-622));
   relief+=(12-relief)*(1-seaSmooth((ruins-21)/39))
  }
  // The water plane meets a shallow stony lip, then a walkable bank.
  const rock=Math.max(0,relief)*seaSmooth((d-8)/48);
  let h=w-.88+1.73*seaSmooth((d+6)/12)+rock;
  if(hot&&Math.abs(s-fordS)<6){
   h+=(w-.21-h)*(1-seaSmooth((d+1)/4))*(1-seaSmooth((Math.abs(s-fordS)-2)/4))
  }
  if(!hot&&Math.min(Math.abs(s-bridgeS),Math.abs(s-upperS))<12){
   const high=s>350,B=high?upperS:bridgeS,X=high?upperX:bridgeX;
   const bank=seaSmooth((Math.abs(x-X)-17)/5)*(1-seaSmooth((Math.abs(x-X)-22)/15));
   h+=(level(B)+.37-h)*bank*(1-seaSmooth((Math.abs(s-B)-3)/9))
  }
  return y+(h-y)*blend
 }
 function meltGrade(x,s,y){
  const d=Math.abs(x-riverXAt(melt,s))-melt.width;
  if(d>49)return y;
  const bed=surface(x,s,false)-.88+1.73*seaSmooth((d+6)/12);
  // Raise both banks before blending out, even on low stretches of steppe.
  const ridge=bed+seaSmooth((d-5)/25)*Math.max(2,(y-bed)*.29);
  return y+(ridge-y)*seaSmooth((s-932)/32)*(1-seaSmooth((d-7)/42))
 }
 function runOff(x,s,y){
  if(s<980||s>1104||x<580||x>838)return y;
  const d=shore(x,s,false);
  const slope=surface(x,s,false)-.88+1.73*seaSmooth((d+6)/12)+26*seaSmooth((d-6)/45);
  return y+(slope-y)*seaSmooth((s-980)/28)*seaSmooth((1104-s)/24)*(1-seaSmooth((d-11)/64))
 }
 function wet(x,s){
  if(deck(x,s)!=null)return false;
  if(s>=1040&&(x>340&&x<550&&s<=2128||x>580&&x<838&&s<1104))return shore(x,s,false)<3&&terrainLevel(x,s)<surface(x,s,false)-.035;
  if(!inGold(x,s)&&!inValley(x,s))return false;
  return shore(x,s,s>1040)<3&&terrainLevel(x,s)<surface(x,s)-.035
 }
 const waters=[],plants=[];
 // A signed coordinate follows each bend and gives the foam a continuous
 // path between tiles. At junctions weight the deeper channel more heavily.
 function streamU(x,s,hot){
  let sum=0,count=0;
  for(const a of hot?east:west){
   const t=a.across?x:s,v=Math.max(a.lo-t,t-a.hi,0);
   if(v>20)continue;
   const u=((a.across?s:x)-riverXAt(a,t))*(v?1:a.normal[Math.round(t-a.lo)]),k=a.width+17;
   const weight=Math.max(0,1-(u*u+v*v)/(k*k))**3;
   count+=weight;sum+=weight*u/a.width
  }
  return .5+.49*clamp(sum/(count||1),-1,1)
 }
 function waterMesh(hot){
  // Snap the sheet to the same 4 m lattice as the river bed. Only one
  // surface at confluences, with no coincident triangles or exposed edges.
  const material=ink('current',0,0,127,127);
  for(let a=hot?1040:-48;a<2128;a+=64){
   const g=joint(null,'River reach');
   let min=Infinity,max=-Infinity;
   for(let s=a;s<a+64&&s<2128;s+=4){
    let left=null;
    for(let x=hot?1584:304;x<=(hot?2220:944);x+=4){
     const keep=x<(hot?2220:944)&&shore(x+2,s+2,hot)<11;
     if(keep&&left==null)left=x;
     if(!keep&&left!=null){
      min=Math.min(min,left);max=Math.max(max,x);
      grid(g,'Channel',material,(x-left)/4,1,(u,v)=>{
       const X=left+(x-left)*u,S=s+v*4;
       return [X,surface(X,S,hot),-S,streamU(X,S,hot),v]
      },true);
      left=null
     }
    }
   }
   if(max<min)continue;
   const mesh=bakeScenery(g);mesh.updateMatrixWorld();
   waters.push({mesh,x:(min+max)*.5,s:a+32,r:(max-min)*.5+48})
  }
 }
 const sandstone=ink('colchis-stone',3,3,622,622,.03,0xffbc78);
 const ochre=ink('soils',16,649,612,1215,0,0xdf7944);
 function fort(){
  const x=748,s=812,y=level(s)+31.85;
  const g=joint(null,'Salkhino Keep');
  // Positions are local, positive north. Leave a real gate and courtyard.
  function wall(X,S,w,d,h,tower=false){
   block3(g,'Dressed stone',ashlar,X,h/2-1,-S,w,h+2,d,tower?.88:1);
   block3(g,'String course',coping,X,h-.75,-S,w+.28,.48,d+.28);
   block3(g,'Rampart',ashlar,X,h-.28,-S,w+.42,.64,d+.42);
   boundary(x+X,s+S,w,d,h);
   for(let k=0;k<4;k++){
    if(!tower&&k%2!==(w>d?0:1))continue;
    const face=joint(g,'Battlements',X,0,-S);face.rotation.y=k*pi/2;
    const span=k%2?d:w,out=(k%2?w:d)/2;
    const count=Math.ceil(span/2);
    for(let i=0;i<count;i++){
     const u=((i+.5)/count-.5)*span;
     block3(face,'Merlon',coping,u,h+.54,out-.22,span/count*.62,1.08,.85);
     if(tower){
      block3(face,'Bracket',ashlar,u,h-1.14,out-.15,.44,1.1,.76,.78);
      if(i%2)for(let j=4;j<h-2;j+=5)
       block3(face,'Arrow loop',blackIron,u*.83,j,out*(1-.12*(j+2)/(h+2))+.03,.33,1.45,.12)
     }
    }
   }
  }
  for(const i of [-1,1]){
   for(const j of [-1,1])wall(i*21,j*17,7.2,7.2,j===1?16:13,true);
   wall(i*21,0,2.4,28,7);
   wall(i*10.5,-17,14.8,2.5,7);
   wall(i*4.8,-17,3.7,5.6,10,true);
   const standard=joint(g,'Wine red pennant',21*i,13,17);
   rod(standard,'Staff',wood3,[0,0,0],[0,6,0],.093);
   grid(standard,'Pennant',paint(0x932922),8,2,(u,v)=>[3.9*u,5.82-1.8*v-.44*u+.21*sin(u*6),.35*sin(7*u)])
  }
  wall(0,17,36,2.4,8);
  wall(0,6,13,12,25,true);
  block3(g,'Oak door',oakGate,0,2.8,.18,4,5.6,.28);
  block3(g,'Lintel',coping,0,7.1,17,6.5,2.7,3.6);
  for(let i=0;i<8;i++)block3(g,'Portcullis',blackIron,i*.77-2.7,5.5,17,.12,.92,.16);
  putStructure(g,x,s,0,y,42);
  for(const [X,S,H] of [[715,676,9],[771,697,12],[827,361,15],[888,382,18],[750,139,17],[836,122,11]]){
   const tower=build3(3);tower.scale.setScalar(H);
   putStructure(tower,X,S,0,terrainLevel(X,S)-.6,H);
   boundary(X,S,.33*H,.33*H,.94*H)
  }
 }
 function village(){
  const g=joint(null,'Oasis of the Two Rivers'),x=1814,s=1362;
  const lintel=paint(0xffdb95),door=paint(0x372219);
  for(const [X,S,w,d,h] of [[-11,-7,11,9,6],[9,-11,12,8,5],[18,3,8,11,8],[-13,6,10,8,9],[1,7,11,10,13],[0,-19,6,7,4]]){
   const house=joint(g,'Sun-baked walls',X,0,-S);
   block3(house,'Sandstone',sandstone,0,h/2-1,0,w,h+2,d,.95);
   block3(house,'Parapet',lintel,0,h,0,w+.38,.42,d+.38);
   boundary(x+X,s+S,w,d,h);
   for(let k=0;k<4;k++){
    const face=joint(house,'Arcade');face.rotation.y=k*pi/2;
    const a=k%2?d:w,b=(k%2?w:d)/2;
    for(let j=-1;j<=1;j++){
     const tall=!j&&k%2===0,u=j*a*.29;
     block3(face,'Recess',door,u,tall?1.34:2.37,b-.02,tall?1.48:.88,tall?2.68:1.3,.22);
     block3(face,'Lintel',lintel,u,3.16,b+.15,1.89,.27,.57);
     if(h>6)block3(face,'Upper vent',door,u,h-1.66,b-.12,.64,1.14,.21);
     block3(face,'Parapet',sandstone,u,h+.52,b-.32,a*.21,1,.58)
    }
   }
   if(h>7){
    block3(house,'Upper storey',sandstone,0,h+1.42,0,w*.64,2.8,d*.62);
    block3(house,'Coping',lintel,0,h+2.9,0,w*.67,.37,d*.66);
    if(h>10)oval3(house,'Copper dome',paint(0x5c9080,.28),0,h+3,0,2.95,2.44,2.95,16,8)
   }else{
    for(const k of [-1,1])rod(house,'Canopy post',wood3,[k*2,0,bottom(d)],[k*2,3,bottom(d)],.079);
    grid(house,'Woven canopy',paint(h>5?0xa54325:0x256765),8,4,(u,v)=>[(u-.5)*4.47,3.25-.39*v-.37*sin(u*pi),d/2+3*v])
   }
  }
  // Four gates keep the oasis traversable from both banks.
  for(let j=0;j<4;j++){
   const side=joint(g,'Oasis ramparts');side.rotation.y=pi*j/2;
   for(const i of [-1,1]){
    block3(side,'Curtain',sandstone,i*15,1.43,27,24,4.9,1.56);
    block3(side,'Cornice',lintel,i*15,3.81,27,24,.38,1.89);
    for(let k=0;k<11;k++)block3(side,'Merlon',sandstone,i*(4+k*2.16),4.28,27,1.21,.91,1.6);
    const X=x+(j%2?(j===1?27:-27):i*15),S=s+(j%2?i*15:(j===0?-27:27));
    boundary(X,S,j%2?1.6:24,j%2?24:1.6,4.5)
   }
   block3(side,'Lookout',sandstone,26,2.87,26,5.56,8.1,5.56,.87);
   block3(side,'Tower cap',lintel,26,6.89,26,5.45,.35,5.45);
   for(let k=-1;k<=1;k++)block3(side,'Vent',door,26+k,5.55,28.6,.41,1.26,.17);
   boundary(x+(j<2?26:-26),s+(j===1||j===2?26:-26),5.56,5.56,7)
  }
  for(const i of [-1,1]){
   const a=i*19.5;
   block3(g,'Cistern',sandstone,a,.06,-16,7.7,.65,10.7);
   grid(g,'Irrigation pool',ink('polarWater',0,0,255,255,.17,0x6be9d1),4,6,(u,v)=>[a+6.7*(u-.5),.4,-16+9.7*(.5-v),u,v],true);
   boundary(x+a,s+16,7.7,10.7,.44)
  }
  function bottom(d){return d/2+3}
  putStructure(g,x,s,0,level(s)+5.85,36)
 }
 function crossing(bridgeX,bridgeS){
  const g=joint(null,'Elderspire bridge');
  for(let i=-22;i<22;i++){
   const h=deck(bridgeX+i+.5,bridgeS);
   const p=block3(g,'Planks',wood3,i+.5,h-.21,0,1.03,.42,5.2);
   p.rotation.z=-(i+.5)*2.26/484;
   if(!(i%6))block3(g,'River pier',ashlar,i,h-2,0,1.19,3.8,5.16)
  }
  for(const j of [-1,1])for(let i=-22;i<22;i+=4){
   const a=deck(bridgeX+i,bridgeS),b=deck(bridgeX+i+4,bridgeS);
   block3(g,'Post',wood3,i,a+.49,j*2.5,.21,1.28,.21);
   rod(g,'Rail',wood3,[i,a+.91,j*2.5],[i+4,b+.91,j*2.5],.1,.1,6)
  }
  putStructure(g,bridgeX,bridgeS,0,0,25)
 }
 const umbrella=[];
 function acacia(far){
  const lod=+far;
  if(umbrella[lod])return umbrella[lod];
  const g=joint(null,'Umbrella thorn');
  sweepTree(g,'Twisted bark',bark3,[[0,-.14,0],[.014,.21,0],[-.062,.42,.027],[0,.72,0]],[.075,.046,.032,.021],far?5:9);
  for(let i=0;i<(far?5:9);i++){
   const a=i*2.4,r=i?.32+.09*cos(i*5):0,X=sin(a)*r,Z=cos(a)*r,h=.94-.35*r+.03*sin(i*7);
   rod(g,'Fork',bark3,[-.04,.37,0],[X,h,Z],.03,.009,5);
   oval3(g,'Flat crown',ink('grove',623,265,901,543,0,i%2?0xa2a554:0x838b40),X,h,Z,.34,.125,.29,far?5:9,far?3:5,
    (p,a,b)=>{p[1]+=.024*cos(a*3+b)})
  }
  return umbrella[lod]=bakeScenery(g)
 }
 function stacks(){
  for(const [x,s,r,h] of [[1680,1188,13,35],[1652,1182,7,19],[2062,1252,15,44],[2107,1238,9,28],[2159,1586,12,18],[1696,1784,10,37]]){
   const g=joint(null,'Wind-cut sandstone'),y=terrainLevel(x,s);
   for(let j=0;j<4;j++){
    const t=j/4,base=j?h*t:-12,size=r*(1-.68*t);
    const mat=j%2?ochre:ink('soils',16,649,612,1215,0,0xffa367);
    form(g,'Sedimentary band',mat,[[h*t+h*.26,.01,.01],[h*t+h*.254,.78*size,.78*size],[h*t+h*.224,.91*size,.91*size],[base,size,size]],11,
     (p,a)=>{p[0]*=1+.085*sin(4*a+x);p[2]*=1+.13*cos(a*3+s);p[1]+=.48*cos(a*2+s)})
   }
   putStructure(g,x,s,0,y,h);
   boundary(x,s,1.63*r,1.63*r,h)
  }
 }
 function canvasTent(X,S,i){
  const a=joint(null,'Caravan bivouac');
  form(a,'Canvas',paint(i>0?0x9c4f32:0xdfb673),[[3.51,.09,.09],[1.31,2.96,2.96],[-.87,3.24,3.24]],10,undefined,.42,2*pi-.42);
  for(let j=0;j<10;j++){
   const t=j*.6283;
   rod(a,'Guy rope',wood3,[2.88*sin(t),1.4,2.88*cos(t)],[4*sin(t),-.41,4*cos(t)],.024)
  }
  boundary(X,S,5.66,5.66,3.5);
  putStructure(bakeScenery(a),X,S,0,terrainLevel(X,S),9)
 }
 function landmarkScenes(){
  const moss=ink('soils',16,649,612,1215,0,0x83965b),straw=ink('mosini',7,394,1015,756,0,0xffcf82);
  // Make the lip and splash line coincide with the river lattice.
  const x=riverXAt(west[0],948),top=surface(x,948),bottom=surface(x,940);
  const g=joint(null,'Whispering Gorge'),ice=paint(0xe1f6fa,.22);
  for(const side of [-1,1]){
   for(let j=0;j<3;j++){
    grid(g,'Glacial curtain',ink('falling',0,0,127,127,.12,0xcdfafa),6,18,(u,v)=>{
     const lane=j+u;
     return [side*(1.9+lane*3.15+.22*sin(4*lane+7*v)*v),.08-(top-bottom+.4)*v*v,
      9*v+.57*v*sin(4*lane)+.17*v*cos(16*v+lane),u,v*v]
    })
   }
   for(let j=0;j<19;j++){
    const a=side*(2+j*.52);
    oval3(g,'White water',ice,a,bottom-top+.03+.09*sin(9*j),9+.57*sin(a),.71,.17+.24*cos(j)**2,1.1,7,4)
   }
  }
  for(let j=-5;j<=5;j++){
   const u=j?Math.sign(j)*(14+2.8*(Math.abs(j)-1)):0,h=j?4+2.3*cos(j*4):1;
   oval3(g,'Schist',j%2?moss:rockFace,u,-16,1, j?5:2.3,17+h,6.5,9,7);
   oval3(g,'Rime',ice,u,h+.72,1,j?3.2:1.5,.47,3.5,9,4)
  }
  putStructure(g,x,948,0,top,48);
  // Two inhabited-looking hamlets with space for the trade road.
  for(const [cx,cs] of [[559,527],[747,530]]){
   for(const [u,v,h] of [[-14,12,3.8],[10,14,4.2],[-13,-13,3.4],[12,-11,3.2]]){
    const X=cx+u,S=cs+v,a=joint(null,'Elderspire hamlet');
    block3(a,'Stone footing',ashlar,0,-.18,0,7.7,1.68,5.7);
    block3(a,'Plastered walls',paint(0xcbb290),0,h*.5,0,7.4,h,5.4);
    for(const i of [-1,1]){
     for(const k of [-1,1]){
      block3(a,'Shutters',wood3,2.21*i,1.92,2.72*k,1.14,1.28,.15);
      block3(a,'Warm pane',litGlass,2.21*i,1.92,2.81*k,.74,.98,.08);
      block3(a,'Upright',bark3,3.59*i,h*.5,2.64*k,.28,h,.28)
     }
     block3(a,'Side beam',wood3,3.73*i,h-.16,0,.2,.27,5.6);
     block3(a,'Shutters',wood3,3.74*i,1.91,0,.17,1.65,1.77);
     block3(a,'Warm pane',litGlass,3.84*i,1.91,0,.09,1.35,1.03);
     block3(a,'Oak entry',wood3,0,1.22,i*2.76,1.56,2.5,.17);
     block3(a,'Lintel',bark3,0,2.54,i*2.81,1.96,.19,.23)
    }
    block3(a,'Thatch',straw,0,h+1,0,8.9,2.58,6.9,.24);
    block3(a,'Ridge cap',wood3,0,h+2.27,0,2.31,.22,1.76);
    block3(a,'Flue',ashlar,2.35,h+1,1.08,.97,3.12,.87);
    putStructure(a,X,S,0,terrainLevel(X,S),9);boundary(X,S,7.7,5.7,h+2)
   }
  }
  for(const [X,S] of [[858,485],[820,622]]){
   const a=joint(null,'Mossy shrine');
   for(const i of [-1,1]){
    for(let j=0;j<4;j++){
     const h=j===2?5.6:2.9+2*sin(i+3*j);
     block3(a,'Standing stone',rockFace,i*3,h/2-1,4-j*3,1.35,h+2,1.54,.81);
     block3(a,'Moss',moss,i*3,h,4-j*3,1.44,.46,1.58,.75);
     boundary(X+i*3,S-4+j*3,1.4,1.54,h)
    }
    block3(a,'Broken lintel',moss,i*2.2,5.6,-2,2.85,.65,1.6);
    for(let j=0;j<6;j++)oval3(a,'Rubble',j%2?rockFace:moss,i*(3.5+sin(j)),.17,j*2-5,.9,.65,.73,7,4)
   }
   block3(a,'Altar',ashlar,0,.3,-4.8,3,1.95,1.45,.84);
   const cross=build3(5);cross.position.set(0,1.21,-4.8);cross.scale.setScalar(2.7);a.add(cross);
   boundary(X,S+4.8,3,1.45,1.4);
   putStructure(a,X,S,0,terrainLevel(X,S),13)
  }
  const spire=joint(null,'Shattered Obelisk');
  for(let j=0;j<3;j++)block3(spire,'Terrace',sandstone,0,.59*j-.2,0,7-j,1.3,7-j);
  form(spire,'Fractured pillar',ochre,[[14,1,1],[1.49,1.82,1.82]],4,(p,t,j)=>{if(!j)p[1]+=1.4*sin(t)+.54*cos(t)});
  for(let j=0;j<6;j++)block3(spire,'Sun glyph',bronze,0,3+j*1.54,1.79-.09*j,.66,.69,.13).rotation.z=pi/4;
  const tip=joint(spire,'Fallen cap',5,.84,-2);tip.rotation.z=-1.44;
  form(tip,'Broken tip',ochre,[[4,.05,.05],[0,1,1]],4);
  putStructure(spire,1605,1451,0,terrainLevel(1605,1451),18);boundary(1605,1451,7,7,16);boundary(1612,1453,4,2,1.8);
  const steps=joint(null,'Nomad Fords');
  for(let j=-7;j<=7;j++)oval3(steps,'Stepping stone',rockFace,j*1.5,-.24,-.26*sin(j*1.7),1,.42,1.02,8,4);
  putStructure(steps,fordX,fordS,0,level(fordS),14);
  for(const i of [-1,1]){
   const X=fordX+i*24,S=fordS+i*9;
   canvasTent(X,S,i);
   if(typeof easternPass!=='undefined')for(const camp of easternPass.camps)canvasTent(camp.x+i*5,camp.s+3+i,i);
   const f=joint(null,'Campfire'),fx=X-3*i,fs=S-5;
   for(let j=0;j<10;j++){
    oval3(f,'Hearth ring',rockFace,.81*sin(j*.628),.11,.81*cos(j*.628),.27,.18,.26,6,4);
    form(f,'Flame',paint(j%2?0xff7322:0xffcd53,1),[[.61+.4*sin(j),.01,.01,0,.3*cos(j)],[.09,.2,.2,.34*sin(j),.35*cos(j)]],5)
   }
   lamps.push({x:fx,s:fs,hearth:true});putStructure(f,fx,fs,0,terrainLevel(fx,fs),3)
  }
  // Batches follow the watercourse and can be culled independently.
  for(let start=1260;start<1840;start+=64){
   const bank=joint(null,'River reeds'),cx=riverXAt(east[0],start+32);
   for(let j=0;j<32;j++){
    const s=start+2*j,x=riverXAt(east[0],s)+(j%3?1:-1)*(10.3+1.6*cos(2.45*j)),y=terrainLevel(x,s);
    if(y<level(s)-.42||y>level(s)+1.3)continue;
    for(let n=0;n<8;n++){
     const u=x-cx+.71*sin(n*2.4),v=start+32-s+.77*cos(n*2.4);
     rod(bank,'Rush',paint(n%2?0x808241:0xa3a246),[u,y-.36,v],[u+.26*sin(n),y+.7+.48*sin(n+j),v+.13],.061,.006,3)
    }
   }
   putStructure(bank,cx,start+32,0,0,125)
  }
 }

 function seedTrees(){
  let seed=43123;
  const roll=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  function plant(x,s,kind,h){
   if(track(x,s)<6.7)return;
   if(s>897&&s<951&&Math.abs(x-702)<21)return;
   if(names.some(a=>Math.abs(x-a.x)<4&&Math.abs(s-a.s)<4)||shore(x,s,s>1040)<4||deck(x,s)!=null||Math.abs(s-bridgeS)<5||!pointOpen(x,s,1.6,4))return;
   const y=terrainLevel(x,s);
   if(y>(kind===4?142:94)||Math.abs(y-terrainLevel(x+1,s))>.79||Math.abs(y-terrainLevel(x,s+1))>.79)return;
   plants.push({x,s,kind,h,y,rot:roll()*6.28,v:Math.floor(roll()*3)});
   const r=kind===1?.084*h:kind===2?.038*h:.051*h;
   plants.at(-1).r=r
  }
  for(let i=0;i<3460;i++){
   const x=337+575*roll(),s=-28+1038*roll();
   const forest=sin(x*.031+s*.018)+cos(s*.036-x*.013)+.52*sin(x*.071+s*.067);
   if(forest<.28&&roll()>.15||Math.hypot(x-748,s-812)<43||Math.abs(x-528-34*sin(s*.014))<5)continue;
   if(Math.abs(s-upperS)<5||Math.abs(x-748-19*sin((s-528)*.024))<5&&s>528&&s<790)continue;
   const snowy=s>752+50*sin(.025*x)&&x<551||s>904;
   plant(x,s,snowy?4:s<756&&roll()<.32?3:0,7+12*roll())
  }
  // Shelter the ruins while keeping their southern entrances open.
  for(const [x,s] of [[858,485],[820,622]]){
   for(let i=0;i<21;i++){
    const a=2.4*i,r=11+roll()*9;
    if(cos(a)<-.76)continue;
    plant(x+r*sin(a),s+r*cos(a),i%3?0:3,9+roll()*8)
   }
  }
  for(let i=0;i<230;i++){
   const x=1616+570*roll(),s=1068+1010*roll();
   if(Math.hypot(x-1814,s-1362)<34)continue;
   if(Math.abs(s-1444-.37*(x-1605)-13*sin((x-1605)*.044))>4)plant(x,s,1,4+6*roll())
  }
  for(let i=0;i<161;i++){
   const s=1304+roll()*128;
   if(i<48){const a=i*2.4;plant(1814+34*cos(a),1362+33*sin(a),2,6+7*roll())}
   else{
    const q=i%2?1430+roll()*448:s;
    plant(riverXAt(east[0],q)+(i%4<2?-1:1)*(16+roll()*10),q,2,6+8*roll())
   }
  }
 }
 function build(){
  iceTextures();
  const first=barriers.length;
  guides();fort();village();crossing(bridgeX,bridgeS);crossing(upperX,upperS);stacks();landmarkScenes();seedTrees();
  for(const p of plants)boundary(p.x,p.s,p.r,p.r,p.h*.82);
  for(let i=first;i<barriers.length;i++)barriers[i].wildland=true;
  if(atlasSize.current){waterMesh(false);waterMesh(true)}
 }
 function water(){
  for(const w of waters)if((viewX-w.x)**2+(viewS-w.s)**2<(w.r+620)**2)drawTree(w.mesh)
 }
 function draw(){
  if(viewX< -170||viewX>2640)return;
  const fast=typeof gpu!=='undefined'&&gpu,fov=W/(2*F);
  const limit=fast?335:135;
  if((viewX<337-limit||viewX>912+limit||viewS< -28-limit||viewS>1010+limit)&&
     (viewX<1582-limit||viewX>2221+limit||viewS<1040-limit||viewS>2128+limit))return;
  for(const p of plants){
   const dx=p.x-viewX,ds=p.s-viewS,d=dx*V+ds*U;
   if(d< -p.h||Math.abs(dx*U-ds*V)>d*fov+p.h||dx*dx+ds*ds>limit*limit)continue;
   const far=d>(fast?54:22);
   const m=p.kind===1?acacia(far):p.kind===2?islandPlant(0,far):
    libraryMesh(p.kind===4?13:p.kind===3?1:p.v===1?10:0,far?2:d>(fast?21:9)?1:0,p.v);
   m.position.set(p.x,p.y,-p.s);m.rotation.set(0,p.rot,0);m.scale.setScalar(p.h);
   m.updateMatrixWorld();drawTree(m)
  }
 }
 function radar(c,p){
  if(p.x<224||p.x>2301)return;
  for(const hot of [false,true]){
   const x=hot?1582:304,s=hot?1040:-48;
   if(p.x<x-80||p.x>x+719||p.s<s-80||p.s>s+(hot?1168:2256))continue;
   c.save();c.beginPath();c.rect(x,s,639,hot?1088:2176);c.clip();
   c.fillStyle=hot?'#987039':'#36472b';c.fillRect(x,s,639,1088);
   c.lineCap='round';c.lineJoin='round';
   for(const r of hot?east:west){
    c.beginPath();
    const axis=r.across?p.x:p.s;
    for(let t=Math.max(r.lo,axis-82);t<=Math.min(r.hi,axis+82);t+=2){
     const z=riverXAt(r,t);
     if(r.across)c.lineTo(t,z);else c.lineTo(z,t)
    }
    c.lineWidth=r.width*2;c.strokeStyle=hot?'#305984':'#71bbd7';c.stroke()
   }
   c.fillStyle='#dcaf64';if(!hot){c.fillRect(bridgeX-22,bridgeS-2.6,44,5.2);c.fillRect(upperX-22,upperS-2.6,44,5.2)}
   for(const a of names)c.fillRect(a.x-1.5,a.s-1.5,3,3);
   c.restore()
  }
 }
 return {grade,runOff,meltGrade,melt,riverXAt,west,east,surface,passes,passGrade,lane,track,passRoute,upperX,upperS,fordX,fordS,riverTile,inValley,inGold,build,draw,water,radar,wet,deck,shore,level,bridgeX,bridgeS,names,plants,waters}
})();
