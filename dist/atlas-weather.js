// The paused survey gets its own clock. Only the transparent weather
// sheet redraws. No simulation steps, checkpoint changes or world RNG.
const atlasWeather=(()=>{
 const W=1862,H=1014,{sin,cos,PI,floor,min,max,abs}=Math;
 const frac=v=>v-floor(v),clamp=v=>min(1,max(0,v));
 const seed=n=>frac(Math.sin(n*43.193+1.77)*8750.636);
 const ramp=t=>t*t*(3-2*t),blend=(a,b,t)=>a+t*(b-a);
 const sprites=new Map();
 let active=null,elapsed=0,stamp=null,play=null;
 const weatherNames={
  clear:['Clear','მოწმენდილი'],overcast:['Overcast','ღრუბლიანი'],rain:['Rain','წვიმა'],
  storm:['Thunderstorm','ჭექა-ქუხილი'],snowfall:['Snow','თოვლი'],blizzard:['Blizzard','ქარბუქი'],
  freezingFog:['Ice fog','ყინულის ნისლი'],windy:['Wind','ქარი'],sandstorm:['Sandstorm','ქვიშის ქარიშხალი'],
  desertRain:['Desert rain','უდაბნოს წვიმა'],dryWind:['Dry wind','მშრალი ქარი'],
  distantStorm:['Distant thunder','შორეული ქუხილი'],mist:['Mist','ნისლი']
 };
 function readSky(manager,time,profiles){
  const area={},here=manager.currentSector,k=profiles[here]?here:1;
  for(const id of [1,5,6,7,8,9]){
   const schedule=manager.regions[id],profile=profiles[id];
   const state=id===9?'storm':id===k&&profile[manager.currentWeather]?manager.currentWeather:schedule.state;
   const row=profile[state]||profile.clear;
   area[id]={state,wind:row[0],cloud:row[1],rain:id===9||id===5?0:row[3]||0,
    snow:row[4]||0,dust:row[5]||0,storm:!!row[9],drift:cos(schedule.angle)}
  }
  const hour=floor(time.timeOfDay*60),two=n=>String(n).padStart(2,'0');
  const name=k===9?['Dry lightning','მშრალი ელვა']:weatherNames[area[k].state];
  return {area,night:1-time.daylight,clock:two(floor(hour/60)%24)+':'+two(hour%60),name}
 }
 function updateKey(){
  const b=$('mapWeather'),s=active.sky;
  const action=play?L('Pause map animation','რუკის ანიმაციის შეჩერება'):L('Play map animation','რუკის ანიმაციის ჩართვა');
  const label=s.clock+'  ·  '+L(...s.name);
  b.querySelector('span').textContent=label;b.title=action;
  b.setAttribute('aria-label',action+' · '+label);b.setAttribute('aria-pressed',String(play))
 }
 function hide(){
  if(!active)return;
  for(const id of ['atlasGround','atlasAir','mapWeather'])$(id).hidden=true;
  active=null;stamp=null
 }
 function prepare(view){
  // At closer scales give the entire sheet to the street and house symbols.
  if(view.zoom>=1.65){hide();return null}
  const ground=$('atlasGround'),air=$('atlasAir'),key=$('mapWeather');
  if(!ground?.getContext||!air?.getContext||!key||!globalThis.weatherManager)return null;
  if(!active){
   if(play===null)play=!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
   const width=globalThis.innerWidth<820?932:1396;
   if(ground.width!==W){ground.width=W;ground.height=H}
   if(air.width!==width){air.width=width;air.height=Math.round(width*H/W)}
   const g=ground.getContext('2d'),c=air.getContext('2d');
   if(!g||!c)return null;
   active={ground:g,c,prints:[],sky:readSky(weatherManager,timeManager,weatherProfiles)};
   ground.hidden=air.hidden=key.hidden=false;
   key.onclick=()=>{
    if(!active)return;
    play=!play;stamp=null;updateKey();paint()
   };
   updateKey()
  }
  active.prints.length=0;
  const z=view.zoom,unit=z*W/3996;
  active.zoom=z;
  active.left=W/2*(1-z)+(862-view.x)*unit;
  active.top=H/2*(1-z)+(view.s-1040)*unit;
  return active
 }
 function tick(ms){
  if(!active||!play)return;
  if(stamp==null){stamp=ms;return}
  const delta=ms-stamp;
  if(delta<1000/24-.25)return;
  stamp=ms;elapsed+=min(100,delta)/1000;paint()
 }
 // Deterministic, shaded cloud banks. Sculpt the upper surface in a
 // small texture once, then drift the same banks over the terrain.
 const noiseTable=Float32Array.from({length:4096},(_,i)=>seed(i));
 function noise(x,y){
  const u=floor(x),v=floor(y),a=ramp(x-u),b=ramp(y-v),i=u+v*67,n=noiseTable;
  return blend(blend(n[i&4095],n[(i+1)&4095],a),blend(n[(i+67)&4095],n[(i+68)&4095],a),b)
 }
 function sprite(kind){
  if(sprites.has(kind))return sprites.get(kind);
  const canvas=document.createElement('canvas'),w=canvas.width=204,h=canvas.height=96;
  const c=canvas.getContext('2d'),p=c.createImageData(w,h),rgba=p.data;
  const heights=new Float32Array(w*h),off=kind==='storm'?24:kind==='dust'?13:4;
  for(let j=0,i=0;j<h;j++)for(let x=0;x<w;x++,i++){
   const u=x/w*2-1,v=j/h*2-1;
   let a=0;
   for(let k=0;k<5;k++){
    const f=1<<k;
    a+=noise(off+3.6*f*u,off+2.2*f*v)*.56/f
   }
   heights[i]=clamp((a-.38+.29*(1-u*u-v*v))*2.2)*clamp((1-u*u-v*v)*2.1)
  }
  const [lo,hi]=kind==='dust'?[[159,81,29],[255,226,149]]:kind==='storm'?[[11,19,48],[124,148,184]]:[[60,77,110],[255,247,223]];
  for(let j=1;j<h-1;j++)for(let x=1;x<w-1;x++){
   const i=x+j*w,b=heights[i],light=clamp(.28+.36*b+1.34*(heights[i+w+1]-heights[i-w-1])-.18*(j/h-.5));
   for(let q=0;q<3;q++)rgba[4*i+q]=blend(lo[q],hi[q],light);
   rgba[4*i+3]=b*255
  }
  c.putImageData(p,0,0);sprites.set(kind,canvas);return canvas
 }
 function glow(c,x,y,r,rgb,power){
  c.save();c.globalAlpha*=clamp(power);
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba('+rgb+',1)');g.addColorStop(.3,'rgba('+rgb+',.5)');g.addColorStop(1,'rgba('+rgb+',0)');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function bank(c,t,x,y,w,h,opacity,phase,kind='mist',wind=1){
  const a=t*wind*.29+phase;
  c.save();c.globalAlpha*=opacity;c.translate(x+w*.18*sin(a),y+h*.12*cos(a*.72));
  c.rotate(-.095+.063*sin(phase));if(phase%2<1)c.scale(-1,1);
  c.drawImage(sprite(kind),-w/2,-h/2,w,h);c.restore()
 }
 function weatherField(c,t,x,y,w,h,area,kind){
  // Precipitation is clipped to the region that scheduled it.
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);
  const gust=area.drift*area.wind;
  if(kind==='frost'){
   const count=95+floor(190*area.snow);
   c.fillStyle='#fffef0';
   for(let i=0;i<count;i++){
    const d=seed(i+2),q=frac(seed(i*3)+t*(.035+.065*d+.075*area.snow));
    const u=frac(seed(i*5)+.026*sin(2*t*d+i)+t*.14*gust);
    const a=1.15+d*3.25;
    c.globalAlpha=(.56+.44*d)*clamp(9*Math.min(q,1-q,u,1-u));
    const px=w*u,py=q*h;
    c.fillRect(px,py,a,a);
    if(d>.87){c.fillRect(px-a,py+a*.35,3*a,1.2);c.fillRect(px+a*.35,py-a,1.2,3*a)}
   }
  }
  if(area.rain){
   c.globalAlpha=.54*area.rain;c.beginPath();c.lineWidth=1.7;c.strokeStyle='#dbecfc';
   for(let i=0;i<floor(w*h/1540);i++){
    const v=frac(seed(i+71)+t*(.55+.49*seed(i+5))),d=7+10*seed(i*5);
    const u=frac(seed(i*6+1)+v*gust*.4);
    c.moveTo(u*w,v*h);c.lineTo(u*w+d*gust*.6,v*h+d)
   }
   c.stroke()
  }
  c.restore()
 }
 function bolt(c,t,x,y,span,period){
  // One slow, local pulse per discharge. Never brighten the full map.
  const event=floor(t/period),q=t-event*period;
  if(q>1.32)return;
  const u=x+span*(seed(event+11)-.5),a=clamp(q*6)*Math.exp(-2.55*max(0,q-.21));
  glow(c,u,y+34,125,'141,191,255',.54*a);
  c.save();c.globalAlpha*=a;c.lineJoin='round';c.lineCap='round';c.beginPath();
  let px=u,py=y;
  c.moveTo(px,py);
  for(let i=0;i<18;i++){
   px+=22*(seed(event*39+i)-.54);py+=4+7*seed(5+i);c.lineTo(px,py);
   if(i===4||i===8||i===12){
    const dir=i===8?1:-1;
    for(let j=0;j<5;j++)c.lineTo(px+dir*(j*6+seed(i+j)*8),py+6*j+seed(j+i)*7);
    c.moveTo(px,py)
   }
  }
  for(const [ink,width] of [['#6592ff66',11],['#a5e5ffcc',5],['#fffaff',2]]){
   c.lineWidth=width;c.strokeStyle=ink;c.stroke()
  }
  c.restore()
 }
 function desert(c,t,sky,run){
  const d=sky.area[7],w=sky.area[6];
  bank(c,t,819,399,320,103,.35+w.dust*.39,1,'dust',1+w.wind);
  bank(c,t,1116,172,373,122,.51+d.dust*.3,2.1,'dust',1+d.wind);
  bank(c,t,1277,427,328,119,.55,5,'dust',1.4);
  for(let k=0;k<3;k++){
   const speed=1+d.wind,phase=t*speed*.34+k*2.4;
   c.save();c.translate(1020+113*k+42*sin(phase),350-107*k);
   c.strokeStyle='#ffe3a4';c.lineWidth=2;
   for(let i=0;i<11;i++){
    const v=frac(i/11+t*.61),a=phase+i*1.5+t*4,r=5+19*v;
    c.globalAlpha=sin(v*PI)*.72;c.beginPath();
    c.ellipse(19*v,-v*62,r,r*.24,-.08,a,a+2.55);c.stroke()
   }
   c.restore()
  }
  if(w.rain){
   bank(c,t,825,96,354,128,.76,2.17,'storm');
   weatherField(c,t,671,0,296,506,w)
  }
  if(d.storm){
   bank(c,t,1119,86,356,140,.72,1.6,'storm');
   if(run)bolt(c,t,1129,53,74,9)
  }
 }

 // All coordinates below are native chart pixels. Effects on castles and
 // cascades follow the painted towers and ledges, not the label anchors.
 function flag(c,t,x,y,scale,cloth='#ba3426'){
  c.save();c.translate(x,y);c.scale(scale,scale);c.lineJoin='round';
  c.fillStyle='#31212a';c.fillRect(-1.8,-23,3.6,24);
  c.fillStyle='#ffce6f';c.fillRect(-.65,-23,1.3,23);c.fillRect(-2.6,-26,5.2,4);
  const wave=u=>(3.7*sin(t*5.1-6*u)+1.8*sin(8*u-t*3.6))*u;
  const len=31+2*cos(t*4);
  c.beginPath();c.moveTo(0,-22);
  for(let i=1;i<=10;i++)c.lineTo(i*len/10,-22+wave(i/10)+i*.13);
  c.lineTo(.78*len,-15+wave(.78));
  for(let i=10;i>=0;i--)c.lineTo(i*len/10,-8+wave(i/10)-i*.11);
  c.closePath();c.strokeStyle='#411b1b';c.lineWidth=2;c.fillStyle=cloth;c.fill();c.stroke();
  c.strokeStyle='#ffe3a0';c.lineWidth=1.7;c.beginPath();c.moveTo(8,-20+wave(.3));c.lineTo(8,-10+wave(.3));
  c.moveTo(4,-15+wave(.3));c.lineTo(13,-15+wave(.3));c.stroke();c.restore()
 }
 function light(c,t,x,y,r,blue=false){
  const a=.76+.13*sin(4*t+x)+.08*cos(7*t-y);
  glow(c,x,y,r*(.98+.12*sin(4*t+y)),blue?'54,240,216':'255,149,34',a*.91);
  c.fillStyle=blue?'#aefff1':'#fff3b0';c.fillRect(x-1.8,y-2.6,3.6,5)
 }
 function smoke(c,t,x,y,r){
  c.save();c.translate(x,y);
  const cloud=sprite('mist');
  for(let i=0;i<8;i++){
   const k=frac(i/8+t*.236),size=r*(.27+k);
   c.globalAlpha=(1-k)*.82;
   c.drawImage(cloud,27*k*k+5*k*sin(7*k-2.2*t)-size/2,-58*k-size*.35,size,size*.76)
  }
  c.restore()
 }
 function sea(c,t){
  c.save();c.lineWidth=1.8;
  for(let i=0;i<136;i++){
   const x=16+seed(i+55)*274,y=25+seed(i+19)*954;
   if((x-240)**2+(y-569)**2<5550||(x-99)**2+(y-725)**2<5160||(x-220)**2+(y-930)**2<5700||
    (x-140)**2+(y-232)**2<5200||y<460&&x>224)continue;
   const v=frac(seed(i+83)+t*(.18+.19*seed(i+551))),w=6+16*seed(i+123);
   c.globalAlpha=(.27+.56*seed(i))*sin(v*PI);c.strokeStyle=i%3?'#79bac1':'#ffebbd';
   c.beginPath();c.moveTo(x-6*v,y+8*v);c.quadraticCurveTo(x+w*.42-6*v,y-5+7*v,x+w-6*v,y+7*v);c.stroke()
  }
  for(const [x,y,a] of [[239,565,56],[100,720,57],[221,923,57]]){
   for(let j=0;j<3;j++){
    const v=frac(.25*t+j*.31);
    c.globalAlpha=.67*sin(PI*v);c.strokeStyle='#9fdeda';c.beginPath();
    c.ellipse(x,y,a+14*v,a*.92+14*v,.12,j*2.22+.13*t,j*2.22+1.46+.13*t);c.stroke()
   }
  }
  c.globalAlpha=1;
  // A small lateen coaster tacks across the open water north of Palm Isle.
  const a=t*.174-.56,x=146+99*sin(a),y=436+30*cos(a)+1.3*sin(t*3);
  c.translate(x,y);c.scale(cos(a)<0?-1:1,1);c.rotate(.05*sin(t*2.8));
  c.strokeStyle='#addace';c.beginPath();c.moveTo(12,0);c.lineTo(-27,3);c.moveTo(-13,6);c.lineTo(-31,7);c.stroke();
  c.strokeStyle='#170f17';c.fillStyle='#8c502b';c.lineWidth=2.8;
  c.beginPath();c.moveTo(-21,-8);c.lineTo(23,-10);c.lineTo(11,0);c.lineTo(-15,-1);c.closePath();c.stroke();c.fill();
  c.fillStyle='#ffca71';c.fillRect(-17,-7,33,2);c.fillRect(-3,-43,2,36);
  c.beginPath();c.moveTo(-4,-42);c.quadraticCurveTo(-26-1.5*cos(t*3),-24,-19,-13);c.lineTo(-4,-14);c.closePath();
  c.moveTo(0,-37);c.lineTo(18,-15);c.lineTo(0,-14);c.closePath();
  c.fillStyle='#ffe6a9';c.stroke();c.fill();c.fillStyle='#aa3825';c.fillRect(-13,-27,2,9);c.fillRect(-16,-24,8,2);c.restore()
 }
 function flock(c,t,x,y,rad,n,black=false){
  c.save();c.lineWidth=2.2;c.strokeStyle=black?'#130e24':'#382b29';c.lineCap='round';
  for(let i=0;i<n;i++){
   const a=.375*t+.22*i+seed(i)*.29,wing=sin(6*t+4*i),r=rad*(1-.07*i);
   c.save();c.translate(x+r*cos(a),y+.4*r*sin(a*2)-i*4);c.rotate(.32*cos(a));
   c.beginPath();c.moveTo(-8,-5*wing);c.quadraticCurveTo(-4,-3,0,1);c.quadraticCurveTo(4,-3,8,-5*wing);c.stroke();c.restore()
  }
  c.restore()
 }
 function sparks(c,t,x,y,rx,ry,n,colour){
  c.save();c.fillStyle=colour;
  for(let i=0;i<n;i++){
   const u=x+rx*sin(i*71+t*.38),v=y+ry*cos(i*31+t*.58),a=max(0,sin(t*1.83+4*i));
   c.globalAlpha=a;c.fillRect(u-2,v-2,4,4);
   if(a>.88){c.fillRect(u-.7,v-6,1.4,12);c.fillRect(u-5,v-.6,10,1.2)}
  }
  c.restore()
 }
 function landmarks(c,t){
  flag(c,t,1398,683,1.16);flag(c,t+.65,881,575,.92,'#9b3121');
  flag(c,t+.22,395,909,.86);flag(c,t+1.7,509,529,.79,'#245383');
  for(const [x,y] of [[1393,704],[1406,705],[871,608],[889,601],[354,939],[396,939],[508,547],[499,549],[1378,365],[1371,361]])light(c,t,x,y,18);
  smoke(c,t,879,716,39);smoke(c,t+.5,787,713,28);
  // Two waterfalls and the foam at the lip of the gorge.
  c.save();c.strokeStyle='#edffff';c.lineWidth=2;
  for(let i=0;i<16;i++){
   const v=frac(i*.32+t*1.43),x=845+10*(i%2)+(seed(i)-.5)*4,y=536+v*15;
   c.globalAlpha=sin(v*PI);c.beginPath();c.moveTo(x,y);c.lineTo(x+1,y+6);c.stroke()
  }
  c.restore();glow(c,850,555,21,'201,245,255',.6+.18*sin(5*t));
  flock(c,t,691,728,69,4);flock(c,t+4,1462,283,67,3);
  sparks(c,t,432,755,53,59,17,'#d8ff7e');sparks(c,t,1720,315,78,51,11,'#86ffd3');
  for(let j=0;j<3;j++)light(c,t,1711+47*cos(2.094*j+t*.46),290+21*sin(2.094*j+t*.46),17,true)
 }
 function insets(c,t,prints){
  for(const {kind,x,y} of prints){
   surveyLegend.print(c,kind,x,y,true);
   if(kind==='valley'){
    smoke(c,t,x+14,y-38,42);light(c,t,x-16,y-8,16);light(c,t,x+16,y-8,16)
   }else if(kind==='river'){
    smoke(c,t+.92,x-4,y-38,31);
    for(const u of [-14,5,22])light(c,t,x+u,y-(u===5?21:11),14)
   }else if(kind==='bazaar'){
    flag(c,t+.4,x,y-28,.75);light(c,t,x-15,y-6,14);light(c,t,x+14,y-6,14)
   }else{
    light(c,t,x-11,y-25,18,true);light(c,t,x+5,y-19,14,true);
    flock(c,t,x,y+35,57,5,true)
   }
  }
 }
 // Curtains of light over the ice fields after dusk. Cache the colour
 // falloff, but vary each ray with the polar wind.
 function aurora(c,t,night){
  if(night<.03)return;
  c.save();c.globalCompositeOperation='screen';c.translate(278,124);
  const band=c.createLinearGradient(0,-106,0,45);
  band.addColorStop(0,'#866ddb00');band.addColorStop(.56,'#3bcac071');
  band.addColorStop(.72,'#69ffcea1');band.addColorStop(1,'#54baed00');
  c.fillStyle=band;
  for(let x=0;x<376;x+=3){
   const y=27*sin(.016*x+t*.82)+10*sin(.06*x-t*1.2);
   c.globalAlpha=night*sin(PI*x/376)*(.54+.44*noise(x*.12,t*.55));
   c.save();c.translate(x,y);c.transform(1,0,-.17,1,0,0);
   c.fillRect(0,-107,3.4,152);c.restore()
  }
  c.restore()
 }
 function landscape(c,t,sky,run){
  const biome=sky.area,woods=biome[1],frost=biome[5],delta=biome[8];
  c.save();
  c.fillStyle='rgba(6,16,56,'+(.04+.35*sky.night)+')';c.fillRect(0,0,W,H);
  sea(c,t);aurora(c,t,sky.night);
  // Snow across the crown is perennial. Further north the flurry density
  // and drift come from the polar weather schedule.
  bank(c,t,471,125,394,134,.59+frost.cloud*.34,0,'mist',1.2);
  bank(c,t,561,475,318,157,.71,2.4);
  weatherField(c,t,347,0,322,508,frost,'frost');
  weatherField(c,t,373,507,296,151,{...frost,snow:.16+frost.snow*.7},'frost');
  sparks(c,t,478,267,106,207,19,'#fffefa');
  desert(c,t,sky,run);
  bank(c,t,1425,197,324,137,.48+.37*delta.cloud,5.6,'mist',1+delta.wind);
  if(delta.rain)weatherField(c,t,1267,0,289,506,delta);
  bank(c,t,379,776,243,79,.43,.4);
  for(const [i,x,y] of [[0,797,811],[1,1087,629],[2,1458,842],[3,1740,584]]){
   bank(c,t,x,y,310,114,.52+woods.cloud*.42,1.4+i*2,'mist',1.25+woods.wind)
  }
  if(woods.rain){
   bank(c,t,815,595,474,164,.54,1.75,'storm');
   bank(c,t,1335,566,445,155,.53,4.3,'storm');
   weatherField(c,t,0,660,670,354,woods);weatherField(c,t,670,509,1192,505,woods)
  }
  if(run&&woods.storm)bolt(c,t,1119,604,140,8.4);
  c.save();c.beginPath();c.rect(1564,0,298,506);c.clip();
  c.fillStyle='#10183b4a';c.fillRect(1564,0,298,506);
  for(const [i,x,y] of [[0,1647,104],[1,1775,143],[2,1690,422],[3,1819,338]])
   bank(c,t,x,y,356,158,.9,i*2.41,'storm',1.34);
  if(run)bolt(c,t+.27,1718,125,120,5.8);
  c.restore();
  landmarks(c,t);c.restore()
 }
 function paint(){
  if(!active)return;
  const {c,sky,prints,zoom,left,top}=active;
  c.save();c.scale(c.canvas.width/W,c.canvas.height/H);c.clearRect(0,0,W,H);
  c.save();c.translate(left,top);c.scale(zoom,zoom);
  landscape(c,elapsed,sky,play);
  c.restore();insets(c,elapsed,prints);c.restore()
 }
 return {prepare,tick,hide,paint}
})();
