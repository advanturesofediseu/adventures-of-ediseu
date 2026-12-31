// The first survey's grid and lettering stay upright. The compass crops
// just the relief, so a letter can never cover its player marker.
const surveyLegend=(()=>{
 const regions=[
  [748,786,'Salkhino Keep','სალხინოს ციხე'],
  [541,493,'Elderspire Valleys','ელდერსპაირის ხეობები'],
  [1216,500,'Riverfolk Hollow','მდინარელთა სოფელი'],
  [1872,592,'King’s Palace','მეფის სასახლე'],
  [2536,524,'Emerald Valley','ზურმუხტის ხეობა'],
  [724,1547,'Grand Bazaar','დიდი ბაზარი'],
  [1814,1358,'Two Rivers','ორი მდინარე'],
  [2536,1450,'Blackthorn Hollow','ეკლიანი ხეობა']
 ];
 const places=[
  [-65,939,'Highland Crown','მთის გვირგვინი'],
  [-332,108,'Gonio Fortress','გონიოს ციხე'],
  [-625,905,'Palm Isle','პალმების კუნძული'],
  [-924,569,'Amber Cay','ქარვის კუნძული'],
  [-663,121,'Sunbird Isle','მზის ჩიტის კუნძული'],
  [-207,498,'Tkashmafa’s Mire','ტყაშმაფას ჭაობი'],
  [99,390,'Martvili Canyon','მარტვილის კანიონი']
 ];
 // Overhead labels turn into individual streets and entrances at 1.65x.
 const prints=[[1216.2,500,'river'],[724,1580,'bazaar'],[2576,1980,'keep'],[2563,539,'valley']];
 function print(c,kind,x,y,live=false){
  c.save();c.translate(Math.round(x),Math.round(y));c.lineJoin='round';
  const edge='#271b19',sun='#ffe1a0',shade='#704324',red='#a53e21';
  function face(ink,points,line=1.9){
   c.beginPath();c.moveTo(points[0],points[1]);
   for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
   c.closePath();c.fillStyle=ink;c.fill();
   if(line){c.strokeStyle=edge;c.lineWidth=line;c.stroke()}
  }
  function bar(a,b,w,h,ink){c.fillStyle=ink;c.fillRect(a,b,w,h)}
  c.beginPath();c.ellipse(1,1,34,6,-.05,0,Math.PI*2);c.fillStyle='#180e1a92';c.fill();
  if(kind==='river'){
   for(const [u,v] of [[0,-11],[-19,-1],[17,0]]){
    c.save();c.translate(u,v);
    face('#dfac68',[-12,-15,0,-27,13,-15,13,-1,-12,-1]);
    face('#865335',[2,-13,13,-15,13,-1,2,-1],1);
    face(red,[-16,-13,-5,-28,6,-28,16,-16,1,-14,-5,-23,-13,-13]);
    face('#eb9253',[-16,-13,-5,-28,-5,-23,-13,-13],0);
    bar(-8,-12,6,10,edge);bar(5,-12,4,4,sun);c.restore()
   }
   for(let i=-27;i<=27;i+=9)bar(i,-1,3,9,edge);
   bar(-34,-4,68,6,edge);bar(-33,-3,66,2,sun);
   bar(-22,7,15,2,'#8fd4cb');bar(4,8,18,2,'#8fd4cb')
  }else if(kind==='bazaar'){
   bar(-1,-45,2,28,edge);
   if(!live)face(red,[0,-46,18,-43,11,-40,15,-37,0,-39],1.4);
   face('#dca758',[-25,-17,25,-17,27,0,-27,0]);
   face(shade,[13,-12,25,-17,27,0,13,0],1);
   face(edge,[-10,0,0,-16,10,0]);bar(-21,-13,2,14,red);bar(17,-12,2,13,red);
   face(sun,[-32,-14,-9,-27,0,-36,10,-27,32,-14,18,-10,0,-12,-16,-10]);
   face(red,[-19,-12,-5,-26,0,-34,-9,-12],0);
   face('#b94928',[0,-34,7,-26,21,-12,10,-12],0);
   bar(-28,-16,55,2,shade)
  }else if(kind==='keep'){
   const tower=(u,v,r)=>{
    face('#897481',[u-r,v,u+r,v,u+r,0,u-r,0]);
    bar(u+1,v,r-2,-v,'#433347');bar(u-r+1,v,2,-v-1,'#e8ba83');
    face('#34425a',[u-r-3,v,u,v-r*2.5,u+r+3,v]);face('#7c99ac',[u-r-1,v-1,u,v-r*2.3,u,v-1],0);
    for(let j=v+3;j<-4;j+=9)bar(u-3,j,2.6,4,'#ffdb85')
   };
   tower(-8,-30,9);tower(8,-24,8);tower(-22,-17,6);tower(23,-14,6);
   face('#685269',[-16,0,-16,-12,-7,-12,0,-24,8,-12,15,-12,15,0]);
   face(edge,[-5,0,-5,-7,0,-12,5,-7,5,0]);bar(-1,-8,2,7,sun);
  }else{
   bar(10,-36,8,20,edge);bar(11,-33,5,9,'#a2653e');bar(8,-38,12,4,edge);
   face('#bb8b51',[-29,-1,-25,-16,0,-27,25,-16,29,-1]);
   face('#647234',[-33,-9,-27,-21,-12,-28,2,-30,19,-24,28,-19,34,-10,19,-14,5,-21,-11,-18]);
   face('#bcbe67',[-30,-14,-24,-21,-12,-27,1,-28,16,-24,0,-25,-13,-22],0);
   for(const u of [-16,16]){bar(u-3,-11,6,6,edge);bar(u-2,-10,4,3,sun)}
   c.beginPath();c.arc(0,-9,9,0,Math.PI*2);c.fillStyle='#397892';c.fill();c.lineWidth=2.5;c.strokeStyle=edge;c.stroke();
   bar(-3,-15,1,12,'#94c0bb');bar(3,-9,3,2,sun)
  }
  c.restore()
 }

 // A north rose printed in the open sea, independent of player heading.
 function north(c,x,y,ka){
  c.save();c.translate(x,y);
  c.lineWidth=1.6;c.strokeStyle='#d4b87bb0';
  for(const r of [48,53]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()}
  for(let i=0;i<32;i++){
   c.rotate(Math.PI/16);c.beginPath();c.moveTo(0,48);c.lineTo(0,i%4?44:40);c.stroke()
  }
  for(let i=0;i<8;i++){
   const len=i%2?37:i?62:73,half=i%2?6:10;
   c.beginPath();c.moveTo(-half,0);c.lineTo(0,-len);c.lineTo(half,0);c.closePath();
   c.fillStyle=i===0?'#b44935':'#845b34';c.fill();c.strokeStyle='#19151c';c.lineWidth=2;c.stroke();
   c.beginPath();c.moveTo(-half,0);c.lineTo(0,-len);c.lineTo(0,0);
   c.fillStyle=i===0?'#ffad73':'#f4d08a';c.fill();c.rotate(Math.PI/4)
  }
  c.beginPath();c.arc(0,0,7,0,Math.PI*2);c.fillStyle='#ffdfa0';c.fill();c.stroke();
  c.font='bold 26px Kartuli,Georgia,serif';c.fillText(ka?'ჩ':'N',0,-88);c.restore()
 }
 function draw(c,zoom,cx,cs,local=false,markers=[],moving=null){
  const z=zoom*(local?.61:1862/3996),wide=local?570:1862,high=local?720:1014;
  const X=x=>wide/2+(x-cx)*z,Y=s=>high/2-(s-cs)*z;
  const ka=opts.ka,overview=zoom<1.65&&!local;
  const occupied=(x,y,r,h)=>markers.some(p=>p&&Math.abs(X(p.x)-x)<r&&Math.abs(Y(p.s)-y)<h);
  c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  function word(text,x,y,size,width,number=false){
   x=Math.round(x);y=Math.round(y);
   c.font='bold '+size+'px Kartuli, Georgia, "Liberation Serif", serif';
   c.strokeStyle=number?'#331c11':'#16141b';c.lineWidth=number?5:size*.19;
   c.strokeText(text,x+1,y+2,width);
   c.fillStyle=number?'#945128':'#694527';
   c.fillText(text,x+1,y+(number?4:2),width);
   const gold=number&&c.createLinearGradient(x,y-size*.37,x,y+size*.36);
   if(gold){
    gold.addColorStop(0,'#fff7c0');gold.addColorStop(.43,'#ffda79');
    gold.addColorStop(.52,'#db8838');gold.addColorStop(1,'#ffe395')
   }
   c.fillStyle=gold||'#fff1c2';c.fillText(text,x,y,width)
  }
  if(overview){
   c.beginPath();
   for(const x of [304,943,1582,2221]){c.moveTo(X(x),Y(-48));c.lineTo(X(x),Y(2128))}
   c.moveTo(X(-336),Y(1040));c.lineTo(X(2860),Y(1040));
   c.lineWidth=4;c.strokeStyle='#110e1f9d';c.stroke();
   c.lineWidth=1.45;c.strokeStyle='#f0c574b4';c.stroke();
   const nx=X(-834),ny=Y(1610);
   if(!occupied(nx,ny,83,110))north(c,nx,ny,ka);
   for(const [x,s,kind] of prints){
    const u=X(x),v=Y(s);
    if(u>-40&&u<wide+40&&v>-10&&v<high+60&&!occupied(u,v-14,53,42)){
     if(moving)moving.push({kind,x:u,y:v});else print(c,kind,u,v)
    }
   }
   for(let n=1;n<=9;n++){
    // Keep the southern numbers clear of the populated valleys.
    const u=X(n<5?624+(n-1)*639:-16+(n-5)*639-(n===6?42:0)),v=Y(n<5?157:1600);
    word(String(n),u,occupied(u,v,38,46)?v-65:v,62,52,true)
   }
  }
  function place([x,s,en,ge],primary){
   const u=X(x),v=Y(s),island=x< -450;
   if(u< -138||u>wide+138||v< -98||v>high+18||island&&local)return;
   const size=local?15:primary?28:25,width=local?137:primary?270:205;
   let y=v+(island?66*zoom:local?15:29);
   if(overview&&island)y=Math.min(y,high-20);
   if(occupied(u,y,width/2+9,29))y-=58;
   word(ka?ge:en,u+(local&&x===-332?24:0),y,size,width)
  }
  if(overview)for(const label of regions)place(label,true);
  for(const label of places)place(label,false);
  c.strokeStyle='#271610';c.lineWidth=7;c.strokeRect(2,2,wide-4,high-4);
  c.strokeStyle='#dab375';c.lineWidth=2;c.strokeRect(2,2,wide-4,high-4);
  c.restore()
 }
 return {draw,print}
})();


const easternPass=(()=>{
 // Two camps in each dry sector, on surveyed terraces. The tent symbols,
 // scenery and cat homes all use these same coordinates.
 const camps=[
  {x:518,s:1359,y:39.08},{x:847,s:1732,y:26.82},
  {x:1023,s:1478,y:9.22},{x:1458,s:1544,y:13.54}
 ];
 const source=new Image();
 source.onload=()=>{if(typeof wideAtlas!=='undefined'&&wideAtlas&&mode==='map')drawMap(true)};
 source.src='atlas.webp';
 function atlas(c,focus=null,radius=0){
  if(!source.naturalWidth)return false;
  const ratio=3996/1862,W=1862,H=1014;
  const scaleX=source.naturalWidth/W,scaleY=source.naturalHeight/H;
  const X=W/2+((focus?.x||0)-862)/ratio,Y=H/2-((focus?.s||0)-1040)/ratio;
  const r=radius/ratio;
  const left=focus?Math.max(0,Math.floor(X-r-1)):0,top=focus?Math.max(0,Math.floor(Y-r-1)):0;
  const right=focus?Math.min(W,Math.ceil(X+r+1)):W,bottom=focus?Math.min(H,Math.ceil(Y+r+1)):H;
  c.save();c.translate(-1136,1040+H*ratio/2);c.scale(ratio,-ratio);c.imageSmoothingEnabled=true;
  function blit(x,y,w,h,u=x,v=y,a=w,b=h){
   if(w>0&&h>0)c.drawImage(source,x*scaleX,y*scaleY,w*scaleX,h*scaleY,u,v,a,b)
  }
  blit(left,top,right-left,bottom-top);
  if(focus){
   c.globalAlpha=.43;
   if(!top)blit(left,0,right-left,5,left,-90,right-left,90);
   if(!left)blit(0,top,5,bottom-top,-90,top,90,bottom-top);
   if(right===W)blit(W-5,top,5,bottom-top,W,top,90,bottom-top);
   if(bottom===H)blit(left,H-5,right-left,5,left,H,right-left,90)
  }
  c.restore();
  if(!focus&&typeof polarBears!=='undefined')polarBearMarkers(c,true,null);
  return true
 }
 // Fade relief to zero on the original shared edge samples.
 const dunes=[{x:606,s:1192,h:12,w:42,r:68},{x:904,s:1290,h:11,w:34,r:55},{x:602,s:1978,h:15,w:41,r:65}];
 function grade(x,s,y){
  const blend=seaSmooth(Math.min((x-304)/65,(1580-x)/62,(s-1040)/70,(2128-s)/55));
  if(!blend)return y;
  const bend=sin(s*.016)+.46*cos(x*.039+s*.026);
  const sand=seaSmooth((x-829+26*bend)/233);
  const drift=.055*x+.026*s+1.14*bend;
  const dune=(.5+.5*cos(drift+.19*sin(drift)))**1.42;
  const rock=.51*cos(.019*x+.009*s)+.33*sin(.016*s-.013*x)+.106*cos(.04*x-.021*s);
  const bench=seaSmooth((rock+.04)/.81)*19+seaSmooth((rock-.42)/.65)*12;
  const braid=Math.abs(x-437-42*sin(.014*s)-11*cos(.041*s));
  const ravine=Math.abs(s-1430-.39*(x-930)-34*sin(.021*x)-9*bend);
  const shelf=seaSmooth((x-325)/134)*(1-seaSmooth((x-639)/425));
  const ridges=.5+.5*cos(.056*x+.026*s+bend);
  const relief=(1-sand)*(19*shelf+5*ridges)+bench*(1-.23*sand)+sand*(9*dune+1.4*cos(.042*x-.059*s));
  let h=y+blend*(relief*seaSmooth(braid/69)*(.59+.41*seaSmooth(ravine/54))-3*(1-seaSmooth(braid/18))-3*(1-seaSmooth(ravine/22)));
  if(typeof desertGrade==='function')h=desertGrade(x,s,h);
  // Three asymmetric, crescent-shaped dune shoulders outside the town.
  if(x<950)for(const d of dunes){
   const u=(x-d.x)/d.w,v=(s-d.s)/d.r;
   if(Math.abs(u)<2.4&&Math.abs(v)<2.4)h+=d.h*blend*Math.exp(-1.36*((u+.34*v*v+.24*v)**2+v*v))*(1-seaSmooth((Math.max(Math.abs(u),Math.abs(v))-2)/.4))
  }
  if(s>1325&&s<1766)for(const a of camps){
   const r=(a.x-x)**2+(a.s-s)**2;
   if(r<900)return h+(a.y-h)*(1-seaSmooth((Math.sqrt(r)-11)/19))
  }
  return h
 }
 const dens=Array.from({length:25},(_,i)=>({i,x:943+(i%5+.5)*127.8,s:1040+(Math.floor(i/5)+.5)*217.6,next:0,t:2}));
 let clock=0,rig,detail;
 function tick(dt,p){
  clock+=dt;
  if(p.x<=943||p.x>1582||p.s<=1040||p.s>2128)return;
  for(const a of dens){
   if(globalThis.currentWeather==='sandstorm'){a.start=-10;a.t=2;continue}
   a.t=clock-a.start;
   if(a.t<1.5)continue;
   a.t=2;
   if(clock<a.next||Math.abs(p.x-a.x)>63.91||Math.abs(p.s-a.s)>108.81||p.eagle)continue;
   // Each burrow has its own territory. Footsteps stir the sand ahead
   // of the player. The small animal crosses the path and burrows again.
   const sign=(a.i+Math.floor(clock))%2?1:-1;
   const side=1.51*sign,reach=3.1+Math.random()*1.9;
   const x=p.x+reach*sin(heading)+side*cos(heading),s=p.s+reach*cos(heading)-side*sin(heading);
   const yaw=heading-sign*pi/2+.31*sin(clock);
   Object.assign(a,{start:clock,t:0,next:clock+7+Math.random()*11,yaw,x0:clamp(x,947,1578),s0:clamp(s,1044,2124)})
  }
 }
 function scorpion(){
  const body=joint(null,'Dune scorpion'),legs=[],shell=paint(0x552e21,.35),amber=paint(0xb56023,.21);
  for(let i=0;i<4;i++)oval3(body,'Plate',i%2?shell:amber,0,.059,.068-.046*i,.067,.044,.04,7,4);
  for(const side of [-1,1]){
   for(let i=0;i<4;i++){
    const knee=joint(body,'Leg',side*.041,.05,.066-.041*i);
    rod(knee,'Thigh',amber,[0,0,0],[side*.076,.03,0],.014,.009,5);
    rod(knee,'Tip',shell,[side*.076,.03,0],[side*.12,-.046,.03-.021*i],.012,.003,5);
    legs.push({knee,side,i})
   }
   rod(body,'Arm',amber,[.04*side,.05,.082],[.112*side,.06,.163],.018,.023,6);
   oval3(body,'Claw',shell,.112*side,.064,.179,.039,.031,.054,7,4);
   for(const k of [-1,1])rod(body,'Pincer',amber,[(.112+k*.025)*side,.068,.197],[(.099+.011*k)*side,.068,.264],.017,.002,6)
  }
  const tail=joint(body,'Tail',0,.058,-.104);
  for(let i=0;i<7;i++)oval3(tail,'Segment',i%2?amber:shell,0,.085-.085*cos(.56*i),-.104*sin(.56*i),.024,.033,.036,6,4);
  rod(tail,'Sting',shell,[0,.166,.014],[0,.098,.073],.027,.001,6);
  return {body,legs,tail}
 }
 function plants(){
  const tuft=joint(null,'Wind bent grass');
  for(let i=0;i<12;i++){
   const x=.13*sin(i*9),z=.15*cos(i*8);
   rod(tuft,'Stem',paint(i%2?0xc69952:0x927236),[x,-.09,z],[x*1.42+.17,.21+.12*sin(i*7),z*1.35],.029,.002,3)
  }
  return bakeScenery(tuft)
 }
 function byTent(x,s){
  for(let i=0;i<camps.length;i++)if((camps[i].x-x)**2+(camps[i].s-s)**2<125)return true;
  return false
 }
 function draw(){
  if(viewS<990||viewX<250||viewX>1640||viewS>2180)return;
  detail??=plants();
  const radius=viewX<944?(typeof gpu!=='undefined'&&gpu?68:46):39;
  const cells=Math.ceil((radius+9)/9);
  for(let i=-cells;i<=cells;i++)for(let j=-cells;j<=cells;j++){
   const u=Math.floor(viewX/9)+i,v=Math.floor(viewS/9)+j;
   const n=sin(354.71*u+13.53*v),x=9*u+4*n,s=9*v+4*cos(6*u-47*v);
   if(x<308||s<1044||s>2124||x>1578||x>944&&n<.19)continue;
   const d=Math.hypot(x-viewX,s-viewS);
   const front=(x-viewX)*V+(s-viewS)*U,side=(x-viewX)*U-(s-viewS)*V;
   if(d>radius||front< -2||Math.abs(side)>Math.max(0,front)*W/(2*F)+3)continue;
   if(x<550&&typeof wildlands!=='undefined'&&wildlands.shore(x,s,false)<2)continue;
   if(byTent(x,s)||typeof husbandry!=='undefined'&&husbandry.contains(x,s,.8))continue;
   if(n>.54||x<439||Math.hypot(x-724,s-1580)<29)continue;
   const mesh=detail;
   mesh.position.set(x,floorLevel(x,s),-s);mesh.rotation.y=n*7;
   mesh.scale.setScalar((.96+.45*n)*seaSmooth((radius-d)/10));mesh.updateMatrixWorld();drawTree(mesh)
  }
  for(const a of dens){
   const t=clock-a.start;
   if(!(t>=0&&t<1.5))continue;
   const f=seaSmooth((t-.18)/1.12),rise=seaSmooth(Math.min(t,1.5-t)/.23);
   const x=a.x0+3.07*f*sin(a.yaw),s=a.s0+3.07*f*cos(a.yaw);
   if((x-viewX)**2+(s-viewS)**2>625)continue;
   const {body,legs,tail}=rig??=scorpion();
   body.position.set(x,floorLevel(x,s)-.46*(1-rise)+.012,-s);
   body.rotation.set(Math.atan((floorLevel(x,s-.15)-floorLevel(x,s+.15))/.3),pi-a.yaw+.1*sin(t*21),Math.atan((floorLevel(x+.15,s)-floorLevel(x-.15,s))/.3),'ZXY');
   body.scale.setScalar(1.46);tail.rotation.x=.28*sin(t*13);
   for(const {knee,side,i} of legs)knee.rotation.y=side*.47*sin(t*43+pi*i);
   body.updateMatrixWorld();drawTree(body)
  }
 }
 return {get chartReady(){return source.naturalWidth>0},atlas,grade,draw,tick,dens,camps,dunes}
})();
