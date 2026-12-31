// Survey coordinates on atlas.webp, measured from the upper-left corner.
// Both renderer paths, the walkable ground and radar use the same channels.
const wildlands=(()=>{
 const names=[
  {id:'salkhine',x:748,s:786,en:'Salkhino Keep',ka:'სალხინოს ციხე'},
  {id:'elderspire',x:541,s:493,en:'Elderspire Valleys',ka:'ელდერსპაირის ხეობები'},
  {id:'oasis',x:1814,s:1358,en:'The Sunken Oasis',ka:'ჩაძირული ოაზისი'},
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
  return {x0,x1,start,end,low,high,rise:rise*mountainRise,pin,path}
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
 // The chart and movement limits still stop at 2128. The headwater
 // curves inland for another 320 m, out of sight behind two dune shoulders.
 const sourceEnd=2448;
 const melt={lo:west[1].hi,hi:sourceEnd,width:7,line:new Float32Array(sourceEnd+1-west[1].hi)};
 for(let i=0;i<melt.line.length;i++){
  const s=melt.lo+i,x=437+42*Math.sin(.014*s)+11*Math.cos(.041*s),join=west[1].line.at(-1);
  const turn=ease((s-2128)/65);
  melt.line[i]=join+(x-join)*ease(i/138)+turn*(433+57*Math.sin((s-2160)/39)-x)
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
  if(!hot&&x<550&&s>=902)return 7.6+.006*s+7*seaSmooth((s-912)/122)+13*seaSmooth((s-2150)/260);
  if(!hot&&s>=944)return 7.6+.006*s+29*seaSmooth((s-944)/4)*(1-seaSmooth((Math.abs(x-696)-41)/104));
  return level(s)-(x>2187?12*(1-seaSmooth((2221-x)/34)):0)
 }
 // Reserve full-detail distant tiles for the channel and its banks.
 function riverTile(x,s,w,h){
  for(const hot of [false,true]){
   const left=hot?1582:304,base=hot?1040:-48;
   if(x>=left+639||x+w<=left||s>=(hot?2128:sourceEnd+32)||s+h<=base)continue;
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
   relief=3+turf+2*bands+mountainRise*(Math.max(148*spine,125*summit,77*slope)*(.62+.38*crags)+
     15*seaSmooth((bands-.18)/.66)+9*seaSmooth((bands-.85)/.33));
   const mesa=Math.hypot(x-748,s-812);
   relief+=(31-relief)*(1-seaSmooth((mesa-43)/39));
   const tooth=Math.abs(sin(x*.088+s*.057+bands*.7));
   const rim=Math.min(u-67-17*bands,999-v+24*bands);
   relief+=mountainRise*seaSmooth((155-Math.abs(rim))/143)*(18+39*(1-tooth)**2);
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
  if(hot&&Math.abs(x-court.x)<44&&Math.abs(s-court.s)<44)h=courtGrade(x,s,h,d);
  return y+(h-y)*blend
 }
 function meltGrade(x,s,y){
  const d=Math.abs(x-riverXAt(melt,s))-melt.width;
  if(d>49)return y;
  const bed=surface(x,s,false)-.88+1.73*seaSmooth((d+6)/12);
  const ridge=bed+seaSmooth((d-5)/25)*Math.max(2,(y-bed)*.29);
  const old=ridge+(y-ridge)*seaSmooth((d-7)/42);
  // The old grade decayed through the water plane before the mesh ended.
  // Retain the bank crown until well outside the last submerged triangle.
  const dune=seaSmooth((s-2110)/105)*seaSmooth((d-4)/24)*(16+6*sin(s*.05+x*.017));
  const raised=bed+seaSmooth((d-4)/23)*Math.max(1.65,(y-bed)*.4)+dune;
  const bank=raised+(y-raised)*seaSmooth((d-13)/36);
  const spring=seaSmooth((s-2360)/72)*3.6;
  const grade=old+(bank+spring*(1-seaSmooth((d-10)/39))-old)*seaSmooth((s-1050)/54);
  return y+(grade-y)*seaSmooth((s-932)/32)*(1-seaSmooth((s-2448)/84))
 }
 function runOff(x,s,y){
  if(s<980||s>1104||x<580||x>838)return y;
  const d=shore(x,s,false);
  const slope=surface(x,s,false)-.88+1.73*seaSmooth((d+6)/12)+26*seaSmooth((d-6)/45);
  return y+(slope-y)*seaSmooth((s-980)/28)*seaSmooth((1104-s)/24)*(1-seaSmooth((d-11)/64))
 }
 function wet(x,s){
  if(x>1630&&x<2045&&s>785&&s<1000&&typeof husbandry!=='undefined'&&husbandry.wet(x,s))return true;
  if(x>2221&&x<2860&&s<1040&&typeof emerald!=='undefined')return emerald.wet(x,s);
  if(x>943&&x<1582&&s<1040&&typeof riverfolk!=='undefined')return riverfolk.wet(x,s);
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
  // Above the last fork use a narrow continuous ribbon. Its hidden edge
  // is at most 3 m into the bank even at the outside of the tightest turn.
  // Adjacent reaches share an identical cross-section at each join.
  if(!hot)for(let start=1104;start<sourceEnd;start+=64){
   const span=Math.min(64,sourceEnd-start),g=joint(null,'Headwater');
   grid(g,'Channel',material,8,span/2,(u,v)=>{
    const S=start+span*v,across=(2*u-1)*(melt.width+3);
    const X=riverXAt(melt,S)+across;
    return [X,surface(X,S,false),-S,streamU(X,S,false),v]
   },true);
   const mesh=bakeScenery(g);mesh.updateMatrixWorld();
   waters.push({mesh,x:riverXAt(melt,start+span/2),s:start+span/2,r:92,headwater:true})
  }
  const stop=hot?2128:1104;
  for(let a=hot?1040:-48;a<stop;a+=64){
   const g=joint(null,'River reach');
   let min=Infinity,max=-Infinity;
   for(let s=a;s<a+64&&s<stop;s+=4){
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
 const sandstone=ink('rubbleWall',-.5,-.5,511.5,511.5,.03,0xffbc78);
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
 // The terrace dimensions, thresholds, walkable stairs, wall joints and
 // collision all use the same local frame. +Z faces the southern road.
 const court={x:1814,s:1362,half:26,y:7.6+.006*(1362-1040)+5.85,gate:3,flags:[],walls:[],towers:[]};
 function courtGrade(x,s,h,d){
  const X=Math.abs(x-court.x),z=court.s-s,r=Math.max(X,Math.abs(z));
  if(r>44)return h;
  const k=(1-seaSmooth((r-31)/13))*seaSmooth((d-6)/9);
  return h+(court.y-h)*k
 }
 function stairs(x,s){
  const z=court.s-s;
  if(Math.abs(x-court.x)>2.65||z>-.8||z< -5.6)return null;
  return court.y+Math.ceil(clamp((-.8-z)/.42,0,10))*.17
 }
 function village(){
  const {x,s,half:A,y,gate}=court;
  court.flags.length=court.walls.length=court.towers.length=0;
  const sand=ink('colchis-stone',9,8,615,609,0,0xffcd93),edge=ink('colchis-stone',75,270,356,363,0,0xffdfa8);
  const foot=ink('colchis-stone',7,4,618,615,0,0xc99467),tile=ink('colchis-stone',10,12,609,612,0,0xa34029);
  const shadow=paint(0x291b19),red=paint(0xb13023),linen=paint(0xffcb80),blue=paint(0x24716c);
  const cobble=ink('colchis-stone',4,7,618,611,0,0xc3a27d);
  const TAU=pi*2;
  tile.coat=blue.coat=1;
  // Independent of simulation time and the random scenery stream.
  function castle(far){
   const g=joint(null,'Sunken Oasis · Caravan Citadel');
   const solid=(X,Z,w,d,h)=>{if(!far)boundary(x+X,s-Z,w,d,h)};
   // Maintain the scale of the masonry on skirts, parapets and trim,
   // including trapezoidal faces. Small details sample a slice of the atlas.
   function block(parent,label,mat,X,Y,Z,w,h,d,top=1){
    if(far||mat!==sand&&mat!==edge&&mat!==foot&&mat!==tile)
     return block3(parent,label,mat,X,Y,Z,w,h,d,top);
    const part=joint(parent,label,X,Y,Z);
    const density=mat===edge?.31:.16;
    for(let k=0;k<5;k++){
     const cap=k===4,width=cap?w*top:k%2?d:w,height=cap?d*top:h,depth=k%2?w:d;
     const cols=Math.ceil(width*density),rows=Math.ceil(height*density);
     for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const mesh=grid(part,label,mat,1,1,(u,v)=>{
       const x=width*((i+u)/cols-.5),t=(j+v)/rows,ratio=top+(1-top)*t;
       const a=.5+(u-.5)*width*density/cols,b=.5+(v-.5)*height*density/rows;
       return cap?[x,h*.5,(t-.5)*height,a,b]:[x*ratio,(.5-t)*h,depth*ratio*.5,a,b]
      });
      if(!cap)mesh.rotation.y=k*pi*.5
     }
    }
    return part
   }
   // Lay masonry in courses with a consistent texel density, even on
   // long curtains. Partition coordinates are computed from both endpoints.
   function masonry(p,X,Z,base,w,d,h,mat=sand){
    const faces=joint(p,'Ashlar courses',X,base,Z);
    for(let j=0;j<4;j++){
     const wide=j%2?d:w,out=(j%2?w:d)/2,cols=far?1:Math.ceil(wide/6),rows=far?1:Math.ceil(h/5);
     const face=joint(faces,'Coursed face');face.rotation.y=j*pi/2;
     for(let i=0;i<cols;i++)for(let k=0;k<rows;k++){
      const u0=.08+.06*sin(4*i+2*k+j),v0=.08+.05*cos(3*k-i);
      grid(face,'Bond',mat,1,far?1:3,(u,v)=>[wide*((i+u)/cols-.5),h*(1-(k+v)/rows),out,
       u0+u*Math.min(.84,wide/cols*.144),v0+v*Math.min(.84,h/rows*.16)])
     }
    }
    grid(faces,'Wall walk',edge,1,1,(u,v)=>[w*(u-.5),h,d*(v-.5)])
   }
   // A round-headed opening with an inner reveal and a ring of voussoirs.
   function arch(p,X,Y,Z,r,rise,depth,open=false){
    const frame=joint(p,'Dressed arch',X,Y,Z),trim=r*.22;
    const n=far?8:16;
    for(const side of [-1,1])block(frame,'Jamb',edge,side*(r+trim/2),rise/2,0,trim,rise,.32);
    if(!open){
     const skin=depth>.24?oakGate:shadow;
     grid(frame,'Recess',skin,n,1,(u,v)=>[-r*cos(pi*u),(rise+r*sin(pi*u))*(1-v),-.012,u,v]);
     block(frame,'Sill',edge,0,.03,.07,r*2+trim*3,.15,.45)
    }
    for(const sign of open?[-1,1]:[1]){
     const z=sign===1?.16:-depth-.16;
     grid(frame,'Arch stones',edge,n,1,(u,v)=>[-(r+trim*v)*cos(pi*u),rise+(r+trim*v)*sin(pi*u),z,u,v]);
     if(open)grid(frame,'Spandrel',sand,n,1,(u,v)=>[-r*cos(pi*u),rise+r*sin(pi*u)+v*(r+.22-r*sin(pi*u)),z-sign*.22])
    }
    grid(frame,'Vault',foot,n,1,(u,v)=>[-r*cos(pi*u),rise+r*sin(pi*u),.16-v*(depth+.32)]);
    if(!far)block(frame,'Keystone',edge,0,rise+r+.07,.18,trim*.92,trim*1.47,.29)
   }
   function tower(X,Z,R,H,base=0,roof=true){
    const t=joint(g,'Octagonal watchtower',X,base,Z);
    if(!base){
     const w=R*2.03;
     solid(X,Z,w,w*.56,H);solid(X,Z,w*.56,w,H);
     if(!far)court.towers.push({x:X,z:Z,r:R,h:H})
    }
    function drum(name,m,Y,h,a,b){
     const sections=far?1:4;
     for(let j=0;j<sections;j++){
      const start=TAU*j/sections-pi/8;
      form(t,name,m,[[Y+h,b,b],[Y,a,a]],8/sections,
       (p,angle,row,u)=>{p[3]=u;p[4]=.5+(row-.5)*Math.min(1,h*.17)},start,start+TAU/sections)
     }
    }
    drum('Battered footing',foot,base?-.22:-2,base?.7:4,R*1.16,R);
    const ap=R*cos(pi/8),span=2*R*sin(pi/8);
    for(let j=0;j<8;j++){
     const panel=joint(t,'Tower face');panel.rotation.y=j*pi/4;
     const bottom=base?0:1.95;
     if(far)grid(panel,'Stone',sand,1,1,(u,v)=>[(u-.5)*span,H-(H-bottom)*v,ap]);
     else{
      const sl=.115,lo=H*.61,hi=lo+1.38;
      // Split the face around the slot, with the shadow set behind the reveal.
      const patch=(l,r,b,h)=>{
       const n=Math.ceil((h-b)/5.8),step=(h-b)/n;
       for(let row=0;row<n;row++)grid(panel,'Stone',sand,1,2,(u,v)=>{
        const px=l+(r-l)*u,y=h-(row+v)*step;
        return [px,y,ap,.5+.19*sin(3*j+Z)+px*.157,.5+(v-.5)*step*.16]
       })
      };
      patch(-span/2,span/2,bottom,lo);patch(-span/2,span/2,hi,H);
      patch(-span/2,-sl,lo,hi);patch(sl,span/2,lo,hi);
      block(panel,'Arrow slit',shadow,0,(hi+lo)/2,ap-.17,sl*3.6,hi-lo+.28,.09);
      for(const side of [-1,1])block(panel,'Reveal',foot,side*(sl+.045),(lo+hi)/2,ap-.09,.09,hi-lo,.24);
      block(panel,'Dripstone',edge,0,lo-.055,ap,.5,.13,.45)
     }
     const count=far?1:R>2.1?2:1;
     for(let k=0;k<count;k++)block(panel,'Merlon',sand,span*((k+.5)/count-.5),H+.71,ap-.1,span*.58/count,.92,.57);
     if(!far)block(panel,'Corbel',edge,0,H-.56,ap,.37,.85,.56,.81)
    }
    drum('String course',edge,H*.5,.18,R+.11,R+.11);
    drum('Machicolation',edge,H-.46,.58,R,R+.26);
    drum('Parapet',sand,H,.37,R+.23,R+.23);
    form(t,'Recessed platform',edge,[[H+.32,.001,.001],[H+.32,R+.2,R+.2]],8);
    if(roof){
     const cap=R*.86;
     drum('Roof lantern',foot,H+.28,1.09,cap*.82,cap*.82);
     drum('Eaves',shadow,H+1.32,.24,cap,cap*1.08);
     drum('Terracotta spire',tile,H+1.55,1.55*R,cap*1.08,.044);
     if(!far)oval3(t,'Finial',edge,0,H+1.55+R*1.55,0,.16,.24,.16,8,5)
    }
   }
   // One canonical face, rotated in exact quarter turns. Wall axes end
   // at the same four tower centres. Openings run all the way through.
   for(let i=0;i<4;i++){
    const face=joint(g,'Curtain');face.rotation.y=i*pi/2;
    const dx=[1,0,-1,0][i],dz=[0,-1,0,1][i],nx=-dz,nz=dx;
    const at=(u,v)=>[u*dx+v*nx,u*dz+v*nz];
    const main=i===0,gap=main?gate:i===2?0:2.1,H=7.65;
    const slab=(a,b)=>{
     const center=(a+b)*.5,w=b-a;
     masonry(face,center,A,-2,w,2.24,H+2);
     block(face,'Foundation skirt',foot,center,-.63,A,w,3.55,3.09,.79);
     block(face,'Cordon',edge,center,H-.4,A,w,.29,2.56);
     block(face,'Parapet',sand,center,H+.29,A+.86,w,.58,.64);
     const count=Math.round(w/1.92);
     for(let j=0;j<count;j++)block(face,'Battlement',edge,a+(j+.5)*w/count,H+1,A+.86,w/count*.59,.91,.68);
     const [X,Z]=at(center,A);
     solid(X,Z,dx?w:2.65,dx?2.65:w,H+1.45);
     if(!far){
      court.walls.push({a:at(a,A),b:at(b,A),width:2.24});
      const n=Math.ceil(w/7);
      for(let j=1;j<n;j++){
       const u=a+j*w/n;
       block(face,'Buttress',foot,u,2.24,A+1.32,1.62,7.5,1.66,.56);
       block(face,'Weathering cap',edge,u,6.02,A+1.32,1.1,.28,1.13,.8);
       const [bx,bz]=at(u,A+1.67);solid(bx,bz,1.26,1.26,6)
      }
     }
    };
    if(!gap)slab(-A,A);
    else{
     slab(-A,-gap);slab(gap,A);
     const D=main?5:2.68,top=main?10.8:8.1,Y=main?3.82:3.46;
     const sill=Y+gap+.2;
     for(const side of [-1,1]){
      const offset=gap+.96;
      masonry(face,side*offset,A,-1.1,1.92,D,sill+1.1);
      const [X,Z]=at(side*offset,A);solid(X,Z,dx?1.92:D,dx?D:1.92,top)
     }
     arch(face,0,0,A+D/2+.06,gap,Y,D,true);
     masonry(face,0,A,sill,2*gap+3.84,D,top-sill);
     block(face,'Gate cornice',edge,0,top,A,gap*2+4,.39,D+.26);
     if(main){
      for(const side of [-1,1])tower(side*6.07,A+.6,3.18,14.1);
      for(let j=-3;j<=3;j++){
       block(face,'Crown',sand,j*1.3,top+.64,A+2.16,.8,1,.76);
       if(j%2===0&&!far)arch(face,j*1.23,7.72,A+2.52,.39,1.03,.08)
      }
      // Portcullis locked above the clearance of a mounted rider.
      for(let j=-6;j<=6;j++){
       const r=j*.44;
       rod(face,'Raised portcullis',blackIron,[r,7.34,A+1.65],[r,4.32,A+1.65],.082,.077,5);
       rod(face,'Spike',blackIron,[r,4.32,A+1.65],[r,4.01,A+1.65],.121,.001,5)
      }
      for(let j=0;j<4;j++)block(face,'Cross brace',blackIron,0,4.63+j*.64,A+1.65,5.94,.14,.18)
     }
    }
    const [X,Z]=at(A,A);tower(X,Z,3.6,i===1||i===2?15.4:13.4)
   }
   // The north range dominates the skyline. A clear axis leads through
   // the south gate to the staircase, with side lanes behind the turrets.
   const K=-11.6;
   block(g,'Donjon plinth',foot,0,.75,K,16,5.7,13.2,.86);
   solid(0,K,15.25,12.32,23);
   masonry(g,0,K,3.42,13.7,11.23,11.46);
   masonry(g,0,K,14.8,10.95,8.55,7.61);
   for(const h of [3.55,8.6,14.7,19.68,22.38]){
    const w=h>15?11:13.77,d=h>15?8.7:11.37;
    block(g,'Belt course',edge,0,h,K,w+.46,.38,d+.46)
   }
   for(const side of [-1,1]){
    for(const end of [-1,1])tower(side*6.37,K+end*5.01,2.04,end===1?16.16:17.7,0,end===1);
    if(!far)for(let j=-1;j<=1;j++){
     const face=joint(g,'Hall facade',0,0,K);face.rotation.y=side===1?0:pi;
     arch(face,j*3.17,10.14,5.65,.7,1.96,.12);
     arch(face,j*2.63,16.3,4.31,.49,1.68,.11);
     const sideFace=joint(g,'Side gallery',0,0,K);sideFace.rotation.y=side*pi/2;
     arch(sideFace,j*2.2,10.14,6.88,.55,1.76,.11)
    }
    for(let j=-3;j<=3;j++){
     block(g,'Crown',sand,j*1.65,23.1,K+side*4.14,.95,1.28,.67);
     if(Math.abs(j)<3)block(g,'Crown',sand,side*5.19,23.1,K+j*1.51,.67,1.28,.92)
    }
    const h=side===1?30:27.45;
    rod(g,'Standard',wood3,[side*4,22,K+1],[side*4,h,K+1],.091,.061);
    if(!far){
     const flag=grid(joint(null,'Wind'),'Lion standard',stagSilk,12,5,(u,v)=>[3.87*u,-2.28*v,0]);
     flag.position.set(x+side*4,y+h-.15,K+1-s);
     flag.updateMatrixWorld();court.flags.push(flag)
    }
   }
   // A stone portal projects beyond the battered plinth.
   block(g,'Portal',sand,0,4.16,-5.64,5.63,5.31,1.91);
   arch(g,0,1.68,-4.64,1.86,2.65,.31);
   for(let i=0;i<10;i++)block(g,'Grand stair',edge,0,(i+1)*.085,-1.01-i*.42,5.34,(i+1)*.17,.43);
   for(let i=0;i<2;i++){
    const side=i*2-1;
    const rail=block(g,'Stair cheek',foot,side*2.89,.41,-3,.53,1.72,4.71);
    rail.rotation.x=.39;solid(side*2.89,-3,.54,4.65,2)
   }
   // Ground-hugging paving. Paths stop at the terrace, where they blend
   // into sand. Offset the well so the mounted route stays unobstructed.
   function road(X,Z,w,d,H){
    const n=Math.ceil(w/4),m=Math.ceil(d/4);
    for(let j=0;j<m;j++)for(let i=0;i<n;i++)grid(g,'Sand-worn paving',cobble,1,1,(u,v)=>[X+w*((i+u)/n-.5),H,Z+d*((j+v)/m-.5)])
   }
   road(0,14.31,5.13,30.4,.034);road(0,0,60,3.7,.019);
   road(-13,10.31,3.2,19,.017);road(13,5,3.2,28,.017);
   for(const side of [-1,1])road(side*6.7,10,10.4,2.93,.027);
   if(!far){
    // Radial masonry ring, oak windlass and rope.
    const well=joint(g,'Courtyard well',7.2,0,9.98);
    for(let i=0;i<14;i++){
     const b=joint(well,'Coping');b.rotation.y=i*TAU/14;
     block(b,'Cistern',sand,0,.48,1.32,.62,1.12,.44);
     block(b,'Ledge',edge,0,1.08,1.32,.66,.2,.58)
    }
    oval3(well,'Water',blue,0,.5,0,1.25,.06,1.25,16,4);
    for(const j of [-1,1])block(well,'Oak',wood3,j*1.32,1.6,0,.15,3.21,.18);
    rod(well,'Windlass',wood3,[-1.7,2.68,0],[1.7,2.68,0],.16);
    rod(well,'Hemp',foot,[0,2.7,0],[0,.52,0],.037);solid(7.2,9.98,3,3,1.2)
   }
   for(const side of [-1,1]){
    for(const north of [true,false]){
     const Z=north?-12.7:12.9,X=side*20.41,stables=north&&side===1,forge=!north&&side===-1;
     const range=joint(g,stables?'Stable yard':forge?'Smithy':'Barracks',X,0,Z);
     range.rotation.y=-side*pi/2;
     const w=north?14:12,h=stables?3.31:4.14;
     if(stables){
      masonry(range,0,-2.66,-.7,w,.65,h+.7);solid(X+side*2.66,Z,.65,w,h);
      for(let j=-2;j<=2;j++){
       block(range,'Stall post',wood3,j*3.42,h*.5,2.63,.25,h,.25);
       block(range,'Stall divider',wood3,j*3.42,.61,.05,.23,1.26,5.26);
       solid(X,Z+j*3.42,5.4,.25,h);
       if(!far&&j<2)block(range,'Hay',linen,j*3.42+1.71,.45,-1,2.29,.95,1.92,.8)
      }
     }else{
      masonry(range,0,0,-1,w,5.91,h+1);solid(X,Z,5.94,w,h);
      if(!far){
       arch(range,0,.01,2.99,1.07,2.05,.32);
       for(let i of [-1,1])arch(range,i*w*.32,1.43,2.99,.58,1.1,.11)
      }
     }
     for(const j of [-1,1]){
      const part=block(range,'Pitched tiles',tile,0,h+.92,1.63*j,w+.82,.24,3.9);
      part.rotation.x=j*.54;
      grid(range,'Gable',sand,1,1,(u,v)=>[j*w/2,h+1.9*(1-v),v*(u-.5)*6.26]);
      if(!far)block(range,'Rafter',wood3,0,h,3*j,w+.38,.27,.3)
     }
     if(forge){
      masonry(range,3.75,1.19,3.3,1.58,1.37,5.75,foot);
      block(range,'Chimney cap',edge,3.75,9.1,1.19,1.94,.38,1.74);
      block(range,'Forge',foot,3.8,.61,3.56,2.43,1.23,1.34);
      block(range,'Coals',red,3.8,1.26,3.61,1.88,.17,1);
      solid(X+3.56,Z-3.8,1.34,2.43,1.31)
     }
    }
    for(let j=0;j<2;j++){
     const X=side*(9.91+5.74*j),Z=20.8,stall=joint(g,'Bazaar',X,0,Z);
     stall.rotation.y=.09*side;solid(X,Z-1,4.42,1.48,1.28);
     block(stall,'Merchant counter',wood3,0,.62,-.93,4.56,1.28,1.45);
     for(const l of [-1,1])for(const f of [-1,1]){
      const h=3.24+f*.44;rod(stall,'Upright',wood3,[l*2.18,0,1.54*f],[l*2.18,h,1.54*f],.081)
     }
     for(let k=0;k<7;k++){
      const cloth=k%2?linen:j?blue:red;
      grid(stall,'Awning',cloth,1,4,(u,v)=>[(u+k-3.5)*.73,2.77+v-.18*sin(pi*v),(v-.5)*3.96]);
      if(!far)grid(stall,'Scallop',cloth,4,1,(u,v)=>[(u+k-3.5)*.73,2.77-v*(.21+.18*sin(pi*u)),-1.98])
     }
    }
   }
   // Batch by finish once. The scalar AO stream defaults to zero on all
   // existing meshes. Occlusion darkens mortar at footings and tower joins.
   const baked=bakeScenery(g);
   for(const mesh of baked.children){
    const geo=mesh.geometry,pos=geo.attributes.position,shade=new Float32Array(pos.count);
    for(let i=0;i<pos.count;i++){
     const X=Math.abs(pos.getX(i)),Z=Math.abs(pos.getZ(i)),Y=pos.getY(i);
     const seam=Math.hypot(X-A,Z-A),base=1-seaSmooth(Y/3.7);
     shade[i]=.21*base+.13*(1-seaSmooth((seam-3.3)/2.7))+.032*(1+sin(.81*X+Z*.37+Y))
    }
    geo.setAttribute('occlusion',new T.BufferAttribute(shade,1))
   }
   baked.position.set(x,y,-s);baked.updateMatrixWorld(true);return baked
  }
  structures.push({g:castle(false),far:castle(true),x,s,r:44,citadel:true})
 }
 function flags(){
  if((viewX-court.x)**2+(viewS-court.s)**2>170**2)return;
  for(const flag of court.flags){
   const a=flag.geometry.attributes.position;
   for(let i=0;i<a.count;i++){
    const u=a.getX(i)/3.87;
    a.setZ(i,u*(.49*sin(8*u-now*4+flag.position.x)+.14*sin(16*u-now*8+a.getY(i))));
   }
   a.needsUpdate=true;drawTree(flag)
  }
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
   if(!far&&textures.walnutLeaves&&typeof emerald!=='undefined'){
    for(let j=0;j<8;j++){
     const k=j*2.4+a,u=X+.22*cos(k),v=Z+.22*sin(k),m=h-.03+.036*sin(i+j);
     rod(g,'Thorn twig',bark3,[X,h-.03,Z],[u,m,v],.006,.002,4);
     emerald.craft.sprayMesh(g,{...emerald.craft.spray,tint:0xeaca7a},u,m-.03,v,.39,.155,k,.57)
    }
   }else oval3(g,'Flat crown',ink('grove',623,265,901,543,0,i%2?0xa2a554:0x838b40),X,h,Z,.34,.125,.29,far?5:9,far?3:5,
    (p,a,b)=>{p[1]+=.024*cos(a*3+b)})
  }
  return umbrella[lod]=bakeScenery(g)
 }
 function stacks(){
  for(const [x,s,r,h] of [[1680,1188,13,35],[1652,1182,7,19],[2062,1252,15,44],[2107,1238,9,28],[2159,1586,12,18],[1696,1784,10,37]]){
   const g=joint(null,'Wind-cut sandstone'),y=terrainLevel(x,s);
   for(let j=0;j<4;j++){
    const t=j/4,base=j?h*t:-12,size=r*(1-.68*t);
    const mat=ink('quarry',-.5,-.5,511.5,511.5,.012,j%2?0xd77343:0xffb880);
    form(g,'Sedimentary band',mat,[[h*t+h*.26,.01,.01],[h*t+h*.254,.78*size,.78*size],[h*t+h*.224,.91*size,.91*size],[base,size,size]],11,
     (p,a)=>{p[0]*=1+.085*sin(4*a+x);p[2]*=1+.13*cos(a*3+s);p[1]+=.48*cos(a*2+s)})
   }
   putStructure(g,x,s,0,y,h);
   boundary(x,s,1.63*r,1.63*r,h)
  }
 }
 function canvasTent(X,S,i){
  const a=joint(null,'Caravan bivouac');
  const linen=paint(i>0?0xb25739:0xddb776),rope=paint(0xb39871);
  form(a,'Canvas',linen,[[3.51,.09,.09],[2.16,1.6,1.6],[1.31,2.96,2.96],[.94,3,3],[-.87,3.24,3.24]],30,
   (p,t,j)=>{p[1]-=.066*sin(t*10)**2*(j>0);p[0]*=1+.009*cos(t*10);p[2]*=1+.009*cos(t*10)},.42,2*pi-.42);
  form(a,'Copper crown',bronze,[[3.94,.01,.01],[3.78,.109,.109],[3.68,.066,.066],[3.52,.078,.078],[3.34,.32,.32]],12);
  for(const side of [-1,1]){
   const X=side*1.22;
   rod(a,'Door post',wood3,[X,-.17,2.78],[X,1.65,2.78],.065,.055,8);
   for(const y of [.25,1.22,1.59])rod(a,'Bronze binding',bronze,[X,y-.055,2.78],[X,y+.055,2.78],.084,.084,10);
   const chest=joint(a,'Lacquered coffer',side*2.2,.22,2.52);chest.rotation.y=-side*.72;
   block3(chest,'Planking',wood3,0,0,0,.91,.51,.48);
   block3(chest,'Lid',wood3,0,.31,0,.97,.13,.53);
   for(const p of [-.31,.31])block3(chest,'Forged strap',blackIron,p,.053,0,.053,.635,.54);
   block3(chest,'Clasp',bronze,0,.19,.27,.11,.16,.059);
  }
  for(let j=0;j<10;j++){
   const t=j*.6283;
   rod(a,'Guy rope',rope,[2.88*sin(t),1.4,2.88*cos(t)],[4*sin(t),-.41,4*cos(t)],.024)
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
    const pane=typeof windowInk==='function'?windowInk({x:X,s:S-2.9},terrainLevel(X,S)+1.92,1):litGlass;
    for(const i of [-1,1]){
     for(const k of [-1,1]){
      block3(a,'Shutters',wood3,2.21*i,1.92,2.72*k,1.14,1.28,.15);
      block3(a,'Warm pane',pane,2.21*i,1.92,2.81*k,.74,.98,.08);
      block3(a,'Upright',bark3,3.59*i,h*.5,2.64*k,.28,h,.28)
     }
     block3(a,'Side beam',wood3,3.73*i,h-.16,0,.2,.27,5.6);
     block3(a,'Shutters',wood3,3.74*i,1.91,0,.17,1.65,1.77);
     block3(a,'Warm pane',pane,3.84*i,1.91,0,.09,1.35,1.03);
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
   if(Math.abs(x-court.x)<31&&Math.abs(s-court.s)<31)return;
   if(Math.abs(x-court.x)<4&&Math.abs(s-court.s)<38||Math.abs(x-court.x)<39&&Math.abs(s-court.s)<3)return;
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
  if(typeof highroad!=='undefined')for(let i=plants.length-1;i>=0;i--){
   const p=plants[i];if(p.x>1900&&highroad.near(p.x,p.s,5.5))plants.splice(i,1)
  }
  if(typeof husbandry!=='undefined')for(let i=plants.length-1;i>=0;i--){
   const p=plants[i];if(husbandry.contains(p.x,p.s,2.8))plants.splice(i,1)
  }
  for(const p of plants)boundary(p.x,p.s,p.r,p.r,p.h*.82);
  for(let i=first;i<barriers.length;i++)barriers[i].wildland=true;
  if(atlasSize.current){waterMesh(false);waterMesh(true)}
 }
 function water(){
  for(const w of waters)if((viewX-w.x)**2+(viewS-w.s)**2<(w.r+620)**2)drawTree(w.mesh)
 }
 function draw(){
  flags();
  if(viewX< -170||viewX>2640)return;
  const fast=typeof gpu!=='undefined'&&gpu,fov=W/(2*F);
  const limit=fast?335:135;
  if((viewX<337-limit||viewX>912+limit||viewS< -28-limit||viewS>1010+limit)&&
     (viewX<1582-limit||viewX>2221+limit||viewS<1040-limit||viewS>2128+limit))return;
  for(const p of plants){
   const dx=p.x-viewX,ds=p.s-viewS,d=dx*V+ds*U;
   if(d< -p.h||Math.abs(dx*U-ds*V)>d*fov+p.h||dx*dx+ds*ds>limit*limit)continue;
   const far=d>(fast?54:22);
   if(!far&&typeof treeFoot==='function')treeFoot(p);
   const m=p.kind===1?acacia(far):p.kind===2?islandPlant(0,far):
    libraryMesh(p.kind===4?13:p.kind===3?1:p.v===1?10:0,far?2:d>(fast?21:9)?1:0,p.v);
   if(fast?.plant&&p.kind!==1&&p.kind!==2){submitGrove(m,p);continue}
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
 return {court,stairs,grade,runOff,meltGrade,melt,riverXAt,west,east,surface,passes,passGrade,lane,track,passRoute,upperX,upperS,fordX,fordS,riverTile,inValley,inGold,build,draw,water,radar,wet,deck,shore,level,bridgeX,bridgeS,names,plants,waters}
})();
