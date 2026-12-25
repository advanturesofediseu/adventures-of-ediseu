// The illustrated sheet is sampled in the northern mountains, steppe, desert and sea.
// Keep the game's zoom-independent typesetting, routes, player and markers.
const easternPass=(()=>{
 let page,source,sea;
 function atlas(c){
  if(!source){
   source=new Image();
   source.onload=()=>{if(mode==='map'&&wideAtlas)drawMap(true)};
   source.src='atlas.webp'
  }
  if(!source.naturalWidth)return;
  if(!page){
   page=document.createElement('canvas');page.width=1356;page.height=540;
   const pen=page.getContext('2d');
   pen.drawImage(source,21,12,1356,540,0,0,1356,540);
   sea=document.createElement('canvas');sea.width=400;sea.height=542;
   const water=sea.getContext('2d');
   water.drawImage(source,21,554,400,542,0,0,400,542);
   // Cover baked lettering with neighbouring water. Island names and
   // waypoints are translated and drawn at screen resolution by wideMap.
   for(const [x,y,w,h,from] of [[200,682,158,34,735],[40,849,170,34,897],[157,1070,205,26,918],[361,824,60,33,792]]){
    water.drawImage(source,x,from,w,h,x-21,y-554,w,h)
   }
   // Feather the printed numerals into the local paper, so only the
   // original game labels remain when the player zooms or pans.
   for(const [x,y,dx,dy] of [[559,257,-57,0],[877,258,58,-2],[1197,269,56,0]]){
    const layer=document.createElement('canvas');layer.width=82;layer.height=96;
    const q=layer.getContext('2d'),fade=q.createRadialGradient(41,48,27,41,48,41);
    q.drawImage(page,x-41+dx,y-48+dy,82,96,0,0,82,96);
    q.globalCompositeOperation='destination-in';q.translate(41,48);q.scale(1,1.2);q.translate(-41,-48);
    fade.addColorStop(0,'black');fade.addColorStop(1,'transparent');
    q.fillStyle=fade;q.fillRect(0,0,82,96);pen.drawImage(layer,x-41,y-48)
   }
  }
  c.save();c.translate(-1136,2128);c.scale(1,-1);
  c.drawImage(page,0,0,2718,1088);
  c.drawImage(sea,0,1088,801,1088);c.restore();
  if(typeof polarBears!=='undefined')polarBearMarkers(c,true,null)
 }
 // Fade relief to zero on the original shared edge samples.
 function grade(x,s,y){
  const blend=seaSmooth(Math.min((x-304)/65,(1580-x)/62,(s-1040)/70,(2128-s)/55));
  if(!blend)return y;
  const bend=sin(s*.016)+.46*cos(x*.039+s*.026);
  const sand=seaSmooth((x-829+26*bend)/233);
  const drift=.078*x+.035*s+1.67*bend;
  const dune=(.5+.5*cos(drift+.56*sin(drift)))**2;
  const rock=.53*cos(.023*x+.009*s)+.36*sin(.019*s-.016*x)+.17*cos(.05*x-.024*s)+.041*sin(.18*x+.21*s);
  const bench=seaSmooth((rock-.26)/.31)*23+seaSmooth((rock-.68)/.21)*16;
  const braid=Math.abs(x-437-42*sin(.014*s)-11*cos(.041*s));
  const ravine=Math.abs(s-1430-.39*(x-930)-34*sin(.021*x)-9*bend);
  const shelf=seaSmooth((x-325)/134)*(1-seaSmooth((x-639)/425));
  const ridges=(1-Math.abs(sin(.047*x+.018*s+bend)))**2;
  const relief=(1-sand)*(30*shelf+10*ridges)+bench*(1-.23*sand)+sand*(12*dune+2*cos(.042*x-.09*s));
  return y+blend*(relief*seaSmooth(braid/58)*(.27+.73*seaSmooth(ravine/26))-3*(1-seaSmooth(braid/10))-4*(1-seaSmooth(ravine/13)))
 }
 const dens=Array.from({length:25},(_,i)=>({i,x:943+(i%5+.5)*127.8,s:1040+(Math.floor(i/5)+.5)*217.6,next:0,t:2}));
 let clock=0,rig,detail;
 function tick(dt,p){
  clock+=dt;
  if(p.x<=943||p.x>1582||p.s<=1040||p.s>2128)return;
  for(const a of dens){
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
  const tuft=joint(null,'Wind bent grass'),rock=joint(null,'Outcrop');
  for(let i=0;i<12;i++){
   const x=.13*sin(i*9),z=.15*cos(i*8);
   rod(tuft,'Stem',paint(i%2?0xc69952:0x927236),[x,-.09,z],[x*1.42+.17,.21+.12*sin(i*7),z*1.35],.029,.002,3)
  }
  for(let i=0;i<4;i++)oval3(rock,'Scree',paint(i%2?0x988470:0x746353),.6*sin(i*4),.03,.69*cos(i*3),.34,.27+.14*sin(7*i),.38,6,4);
  return [bakeScenery(tuft),bakeScenery(rock)]
 }
 function draw(){
  if(viewS<990||viewX<250||viewX>1640||viewS>2180)return;
  detail??=plants();
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
   const u=Math.floor(viewX/9)+i,v=Math.floor(viewS/9)+j;
   const n=sin(354.71*u+13.53*v),x=9*u+4*n,s=9*v+4*cos(6*u-47*v);
   if(x<308||s<1044||s>2124||x>1578||x>944&&n<.85)continue;
   const d=Math.hypot(x-viewX,s-viewS);
   if(d>39||(x-viewX)*V+(s-viewS)*U< -2)continue;
   const mesh=detail[+(n>.54||x<439)];
   mesh.position.set(x,floorLevel(x,s),-s);mesh.rotation.y=n*7;
   mesh.scale.setScalar((.96+.45*n)*seaSmooth((39-d)/10));mesh.updateMatrixWorld();drawTree(mesh)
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
 return {atlas,grade,draw,tick,dens}
})();
