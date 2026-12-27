// The map is drawn from the player's original sheet. Only the illustration
// is sampled. The surrounding panel and coordinate display are live UI.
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
 // Paint the illustrated layer once. All live pins remain in world space.
 // Source coordinates below include the frame of the original atlas.
 let parchment;
 function chart(){
  if(parchment)return parchment;
  const sheet=document.createElement('canvas');
  sheet.width=source.naturalWidth;sheet.height=source.naturalHeight;
  const c=sheet.getContext('2d');
  c.drawImage(source,0,0);
  let seed=1189;
  const rand=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  c.lineJoin=c.lineCap='round';
  // Interpolate across the survey rules without reading back the canvas,
  // including when the atlas loads from the desktop installer. Skip type.
  function lift(x,y,n,vertical){
   c.save();c.imageSmoothingEnabled=false;
   if(vertical){
    c.drawImage(source,x-1,y,1,n,x,y,6,n);
    for(let j=0;j<6;j++){c.globalAlpha=(j+1)/7;c.drawImage(source,x+6,y,1,n,x+j,y,1,n)}
   }else{
    c.drawImage(source,x,y-1,n,1,x,y,n,6);
    for(let j=0;j<6;j++){c.globalAlpha=(j+1)/7;c.drawImage(source,x,y+6,n,1,x,y+j,n,1)}
   }
   c.restore()
  }
  lift(466,221,756,true);lift(466,1008,218,true);
  lift(762,221,808,true);lift(762,1060,167,true);lift(1061,221,500,true);
  lift(1358,221,500,true);lift(466,721,595,false);
  function line(d,ink,w=.9,fill){
   const p=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(p)}
   c.lineWidth=w;c.strokeStyle=ink;c.stroke(p)
  }
  function wash(x,y,w,h,color){
   c.save();c.translate(x,y);c.scale(w,h);
   const f=c.createRadialGradient(0,0,0,0,0,1);
   f.addColorStop(0,color);f.addColorStop(1,color.slice(0,7)+'00');
   c.fillStyle=f;c.fillRect(-1,-1,2,2);c.restore()
  }
  function icon(x,y,size,fn){
   c.save();c.translate(x,y);c.scale(size,size);fn();c.restore()
  }
  function fir(){
   line('M0 0V-4','#3c3d2b',1.1);
   line('M0 -15L-3 -8L-1 -9L-4 -4L-2 -5L-5 -2L0 -1L5 -2L2 -5L4 -4L1 -9L3 -8Z','#323b2e',.65,'#536044');
   line('M0 -14L-2 -9L0 -10L-3 -5L0 -7L-3 -3L0 -4','#e0eae4',.95)
  }
  function peak(){
   line('M-30 7L-19 0L-17 -5L-11 -9L-7 -16L-5 -15L0 -24L7 -14L10 -13L15 -5L27 4L30 8','#465058',.91,'#bfcbd1');
   line('M0 -23L5 -11L4 -7L11 -3L17 4L24 6L14 -5L8 -13Z','#596673',.63,'#77868e');
   line('M-23 4L-12 -7L-7 -15L-5 -14L0 -23L1 -17L8 -11L3 -12L1 -9L-1 -15L-6 -6L-8 -8Z','#71808a',.46,'#f1f6f8');
   line('M-2 -11L-5 -6L-4 -4L-11 3M4 -5L8 -2L11 3M-17 5L-11 0L-8 0','#53626b',.71);
   for(let j=0;j<6;j++)line('M'+(3+j*1.6)+' '+(-16+j*2.3)+'l5 8','#565d66',.48)
  }
  // Drifts and forest fingers follow a broken contour below Highland Crown.
  for(let j=0;j<60;j++){
   const x=481+rand()*243,y=882+10*sin(x*.062)+14*rand();
   if(Math.abs(x-673)<17)continue;
   wash(x,y,16+rand()*25,13+rand()*17,j%3?'#c5d3ca5b':'#6978616b');
   if(j%2===0)icon(x,y+9,.55+rand()*.46,fir)
  }
  for(let j=0;j<9;j++)wash(458+rand()*24,694+rand()*91,27,14,'#e4f5ff36');
  for(const [x,y,z] of [[755,675,.65],[782,719,1.23],[818,737,.86],[851,748,1.01],[883,751,.68],[758,837,.91],[769,907,.69]]){
   wash(x,y,36*z,16*z,'#d0dce7b1');icon(x,y,z,peak);wash(x,y+7,31*z,8*z,'#cdd6d8bd')
  }
  for(let j=0;j<21;j++)icon(778+rand()*48,882+rand()*50,.58+rand()*.34,fir);
  function stream(d,w){
   line(d,'#394849',w+1.7);line(d,'#588b8d',w);line(d,'#9cc4b9',.87)
  }
  for(const a of camps)icon(765+(a.x-304)*596/1278,724-(a.s-1040)*506/1088,.96,()=>{
   wash(0,2,14,5,'#5b361f55');
   for(const i of [-1,1])icon(i*5,i*2,i>0?.82:.61,()=>{
    line('M-9 3L-8 -1L0 -9L8 -1L9 3L0 6Z','#462e1b',1.2,'#f1d092');
    line('M-3 4L0 -3L3 4Z','#52321a',1,'#563a28');
    line('M0 -9L8 -1L9 3L4 4Z','#673e25',.75,'#ad6234')
   })
  });
  if(typeof wildlands!=='undefined'){
   const inlet=wildlands.melt;
   let channel='';
   for(let s=inlet.lo;s<Math.min(inlet.hi,2128);s+=6){
    const x=765+(wildlands.riverXAt(inlet,s)-304)*299/639;
    channel+=(channel?'L':'M')+x+' '+(724+(1040-s)*506/1088)
   }
   stream(channel,2.6)
  }
  stream('M1540 521C1560 503 1573 519 1595 510',2.9);
  stream('M918 702Q939 711 937 725T949 770Q933 781 944 793',3.5);
  icon(947,766,1,()=>{
   line('M-18 6L-14 -10L-7 -13L10 -11L14 1L19 8L8 5L-9 4Z','#404032',.93,'#766951');
   line('M-16 4L-11 -7L-12 1M-1 -9L1 6M9 -9L13 4','#332e28',1.1);
   for(const i of [-1,1])icon(i*5,0,1,()=>{
    line('M-3 -11Q2 -6 -2 6L-5 9Q0 12 5 8Q2 7 3 -11Z','#456c73',.86,'#a2d8dd');
    line('M-1 -10Q1 -2 -3 7M1 -10L2 2M-4 9L0 7L4 9','#f4ffff',1.36)
   });
   wash(0,9,20,6,'#e3f5efd9')
  });
  if(typeof wildlands!=='undefined')for(const a of wildlands.passes){
   let trail='';
   for(let x=a.x0;x<=a.x1;x+=3){
    const y=724+(1040-wildlands.lane(a,x))*506/1088;
    trail+=(trail?'L':'M')+(765+(x-304)*299/639)+' '+y
   }
   line(trail,'#513820ac',3.2);line(trail,'#d9b678',1.86)
  }
  function bridge(){
   line('M-11 1L9 -3L11 2L-10 6Z','#473821',1,'#b69663');
   for(let i=-8;i<11;i+=3)line('M'+i+' '+(1-.19*i)+'l1 4','#59442c',.81);
   line('M-10 -2L9 -6M-10 -4L-9 4M9 -8L10 1','#563e29',1.2)
  }
  const road='M852 940Q876 952 913 958Q961 963 979 947T974 886';
  line(road,'#705438',3);line(road,'#c6ac78',1.9);icon(944,957,.95,bridge);
  function hut(){
   line('M-6 -4L5 -4L5 1L-1 3L-6 1Z','#514128',.8,'#c7af78');
   line('M-8 -4L-3 -10L4 -11L8 -5L-1 -2Z','#4d3924',.8,'#a16e3e');
   line('M-8 -4L-3 -10L-1 -2Z','#624c30',.68,'#e5bd77');
   line('M-4 1V-2M1 -3L4 -4','#523525',1.34)
  }
  for(const x of [882,978])for(const [u,v] of [[-6,-6],[7,-4],[0,3]])icon(x+u,948+v,.85,hut);
  function ruin(){
   for(const [x,h] of [[-8,11],[-2,6],[5,16]]){
    line('M'+x+' 0v-'+h+'l5 -2v'+h+'Z','#3c3d2b',.92,'#a49773');
    line('M'+(x+4)+' -2v-'+(h-2),'#6f644e',1.35)
   }
   line('M-10 1L-6 -2L-2 0L6 -4L11 -1','#535d35',2)
  }
  icon(1024,997,.98,ruin);icon(1006,925,.83,ruin);
  // Keep the open desert legible between the dunes and the mesa.
  for(let j=0;j<19;j++)wash(1357+rand()*18,260+rand()*367,12+rand()*11,22,'#c07f322d');
  function palm(){
   line('M0 1Q-2 -4 0 -10','#5a4323',1.23);
   for(let i=-2;i<=2;i++)line('M0 -9Q'+(i*2)+' -15 '+(i*3.2)+' '+(-13+i*i*1.28),'#505a2d',1.76)
  }
  // The oasis pin shares the chart projection with the four older camps.
  icon(765+(724-304)*596/1278,724-(1580-1040)*506/1088,1,()=>{
   wash(0,0,21,13,'#93532f75');
   line('M-12 1Q-7 -9 7 -5Q15 0 4 4Q-8 6 -12 1Z','#6e522b',1,'#469090');
   icon(8,-3,.94,palm);icon(12,0,.73,palm);icon(-11,2,.86,hut);icon(2,8,.66,hut)
  });
  for(const [x,y] of [[1388,359],[1383,372],[1371,382],[1421,534],[1464,535],[1492,598],[1431,599],[1510,580],[1478,612]])icon(x,y,.8+rand()*.45,palm);
  icon(1372,532,1,()=>{
   line('M-9 0L1 -5L11 -2L4 3Z','#693c23',.88,'#af6739');
   line('M-4 -1L-3 -24L0 -21L3 -26L4 -2L0 0Z','#582f23',.97,'#da9458');
   line('M0 -21L3 -26L4 -2L0 0Z','#683921',.6,'#8b482e');
   line('M6 3L14 1L12 6Z','#6e4020',.84,'#b37442')
  });
  icon(1565,479,1,()=>{
   for(let j=-3;j<=3;j++)line('M'+(j*2.4)+' 0l2 -1','#f3da9f',1.75);
   for(const i of [-1,1])icon(i*14,i*5,.93,()=>{
    line('M-7 2L-1 -8L7 1L2 4Z','#714524',1,'#eed498');
    line('M-1 -8L2 4L7 1Z','#713c22',.7,'#995431');
    line('M-2 6L1 9M1 6L-2 9','#653e22',1);
    line('M-1 7Q-4 5 0 2L1 7Z','#a44720',1,'#ffca63')
   })
  });
  // Match the waypoint spelling of Salkhino using the same engraved o as Crown.
  wash(983,862,11,10,"#281f12e0");
  c.drawImage(source,644,783,14,15,976,855,14,15);
  if(typeof riverfolkMap!=='undefined')riverfolkMap.chart(c,{icon,line,wash,bridge});
  return parchment=sheet
 }

 // One survey for both maps. Crop the cached illustration in source pixels
 // before drawing the compass, preserving fractional positions at the rim.
 function atlas(c,focus=null,radius=0){
  if(!source.naturalWidth)return false;
  const sx=3996/1862,sy=2176/1012;
  let left=0,top=0,right=1862,bottom=1016;
  if(focus){
   left=Math.max(0,Math.floor((focus.x+1136-radius)/sx)-1);
   top=Math.max(0,Math.floor((2128-focus.s-radius)/sy)-1);
   right=Math.min(right,Math.ceil((focus.x+1136+radius)/sx)+1);
   bottom=Math.min(bottom,Math.ceil((2128-focus.s+radius)/sy)+1)
  }
  c.save();c.translate(-1136,2128);c.scale(sx,-sy);
  c.imageSmoothingEnabled=true;
  const width=right-left,height=bottom-top;
  if(width>0&&height>0)c.drawImage(chart(),95+left,218+top,width,height,left,top,width,height);
  if(opts.ka){
   c.textAlign='center';c.textBaseline='middle';c.font='bold 23px Kartuli';
   for(const [x,y,width,text] of [
    [335,858,151,islands[2].ka],[194,1014,180,islands[1].ka],[316,1220,187,islands[0].ka],
    [595,789,212,'მთის გვირგვინი'],[527,992,231,'ტყაშმაფას ჭაობი'],[671,1044,210,'მარტვილის კანიონი'],
    [576,1187,189,'ქსნის ციხე'],[969,860,184,'სალხინოს ციხე'],[919,973,263,'ელდერსპაირის ხეობები']
   ]){
    const cy=Math.min(1211,y)-218;
    if(cy+23<top||cy-17>bottom||x-95+width/2<left||x-95-width/2>right)continue;
    c.fillStyle='#111e1c';c.fillRect(x-95-width/2,cy-17,width,y===1220?40:34);
    c.fillStyle='#f8dfa5';c.fillText(text,x-95,cy,width-9)
   }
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
   if(byTent(x,s))continue;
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
