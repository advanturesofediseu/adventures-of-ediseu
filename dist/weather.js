/* Ediseu environment. Sector 0 and Elderspire share the woodland profile.
 * Rows: sunrise / noon / golden hour / sunset / night. Columns are sRGB
 * key (sun or moon), upper hemi, lower hemi, zenith, horizon, fog. */
(function(root){
'use strict';
const BiomePalette={
 1:['ffbb68 f4cbaf 74668b 657ab0 ffb770 e5ab7b','fff2d1 d5edff 989467 4378a4 c6e1e6 afc8c2','ffb544 ffd391 8d655d 547aa4 ffb951 edb274','ff7637 f69171 584471 343361 f8844c c57062','bedbff 55719f 322f50 071120 202c49 253752'],
 5:['ffe7aa ffd4eb a6b9f5 858ecd ffc8d5 dbc8e2','fffbed e0f4ff 96bcf2 558cca dcf5ff c0daef','ffdb92 ffdcde 96aee8 758ec4 ffc3ad e7cccf','ffae91 dea6f1 8789d0 504c93 f589ab ae98c6','f3fbff 769adb 3d5585 050d2d 20356a 314877'],
 6:['ff983a ffaf84 764366 685074 ff7b34 da774f','fff3be ffeac1 cc965d 468bc2 ffe5af e6c697','ff9d32 ffa867 893d4a 846179 ff7929 e59141','ff4825 ff7850 632447 52224e f64622 b14d42','c2ddff 586dac 3d2c52 090921 212044 302b50'],
 7:['ff8949 ffb38d 794660 775179 ff7635 d07148','ffdfa2 f0d4b0 b77f66 637eaa eac18b d9ac84','ff883c ff9863 7b3b56 865577 ff712c d67646','ff4f31 ed744d 5e2247 491d4c dd392e a74549','b7d3ff 596ca0 35294f 090a23 211d40 302843'],
 9:['bfd5ff 93a7c2 454564 111836 8498cb 615e87','bde2ff 9fbcd0 46586c 0c1931 95bbd1 59768d','d0e0ff 9caecf 505070 192041 938eca 686e9c','c5dbff 97add0 40495e 131530 919fe3 536592','bfedff 869cca 383960 070f29 5875a3 304564'],
 8:['ffaa51 ffbf9a 755578 675695 ff994a e09165','fff3c8 eaeccc b29661 4482b3 e3d3ae cbc7a3','ffa93b ffbf7c 8b5054 6c6d8f ff993d e9a25b','ff602e f98561 5e345c 432b58 f76537 bb5f52','c0dcff 576fa6 382e51 080d21 21264a 2b314e']
};
const saturate=x=>Math.min(1,Math.max(0,x)),smooth=x=>(x=saturate(x),x*x*(3-2*x)),lerp=(a,b,t)=>a+(b-a)*t;
const colors={};
for(const key in BiomePalette)colors[key]=BiomePalette[key].map(row=>row.replaceAll(' ','').match(/../g).map(v=>parseInt(v,16)/255));
// States are local to a region. Tuple = wind, cloud, fog per metre,
// rain, snow, sand, leaves, ice glitter, heat shimmer, lightning.
const states={
 1:{clear:[.14,.09,.0003,0,0,0,1],overcast:[.26,.67,.0036,0,0,0,.25],rain:[.45,.81,.007,1],storm:[.92,.94,.014,1,0,0,0,0,0,1]},
 5:{clear:[.09,.04,0,0,0,0,0,1],snowfall:[.32,.48,.004,0,.49],blizzard:[1,.9,.045,0,1],freezingFog:[.72,.96,.054,0,.77]},
 6:{clear:[.13,.02,.0004,0,0,.09,0,0,1],windy:[.59,.23,.005,0,0,.66,0,0,.55],sandstorm:[1,.87,.051,0,0,1],desertRain:[.61,.97,.012,1]},
 7:{clear:[.2,.12,.001,0,0,.13,0,0,.61],dryWind:[.63,.29,.004,0,0,.48],distantStorm:[.57,.85,.008,0,0,.26,0,0,0,1]},
 // Blackthorn is under a permanent electrical storm. Its schedule
 // changes wind bearing, never the storm or precipitation.
 9:{storm:[.69,.85,.0067,0,0,0,.09,0,0,1]},
 8:{clear:[.22,.16,.001,0,0,.24,.84,0,.55],windy:[.49,.32,.003,0,0,.5,.54],mist:[.19,.53,.006,.18],rain:[.35,.62,.007,.49]}
};
const names={},odds={1:[70,30],5:[45,35,13,7],6:[64,30,6],7:[48,35,17],8:[66,34],9:[100]};
// Only explicitly directed scenes may opt into liquid precipitation.
const scheduled={};
for(const k in states){
 names[k]=Object.keys(states[k]);
 scheduled[k]=names[k].filter(name=>!states[k][name][3])
}
const synonyms={snow:'snowfall',dustHaze:'windy',dustDevils:'dryWind',breeze:'clear',sleet:'snowfall'};
const profile=n=>states[n]?n:1;
class TimeOfDayManager{
 constructor(period=2*Math.PI/.0046){this.period=period;this.timeOfDay=12;this.locked=false;this.update(0)}
 setTime(h){
  if(h!=null&&!Number.isFinite(+h))throw Error('Use hours or null');
  this.locked=h!=null;if(this.locked)this.timeOfDay=((+h%24)+24)%24;this.update(0)
 }
 update(dt){
  if(!this.locked)this.timeOfDay=(this.timeOfDay+24*dt/this.period)%24;
  const h=this.timeOfDay;
  this.isNight=h>=19.5||h<5.5;this.daylight=smooth((h-5)/2.65)*smooth((20.2-h)/2.7);
  this.phase=(h-12.5)*Math.PI/12.5;
  if(h<6.25||h>18.75)this.phase=Math.PI/2+((h+24-18.75)%24)*Math.PI/11.5;
  // Extend noon to mid-afternoon and hold true midnight for clear stars.
  this.a=h<6.25?4:h<12?0:h<17.5?1:h<18.75?2:3;
  this.b=(this.a+1)%5;
  this.mix=smooth(h<6.25?(h-5)/1.25:h<12?(h-6.25)/5.75:h<17.5?(h-14.5)/3:h<18.75?(h-17.5)/1.25:(h-18.75)/1.55)
 }
}
class WeatherManager{
 constructor(time=new TimeOfDayManager(),random=Math.random){
  this.time=time;this.random=random;this.duration=6;this.elapsed=0;
  this.regions={};this.windDirection={x:1,s:0};this.windAngle=0;
  this.sky=new Float32Array(18);this.light=new Float32Array(3);
  this.channels=new Float32Array(11);this.from=this.channels.slice();
  this.weights=new Float32Array(10);this.origin=this.weights.slice();
  this.hybridMix=.5;this.currentWeather='clear';this.currentSector=1;
  this.flash=0;this.strike=6;this.bolt=0;this.arc=0;this.fork=0;this.gust=0;this.total=0;
  for(const k in states)this.regions[k]={state:names[k][0],remaining:48+random()*42,angle:random()*6.28};
  this.update(0,1,.5)
 }
 // Checkpoints store regional schedules separately from the story clock.
 snapshot(){
  return {sector:this.currentSector,mix:this.hybridMix,hour:this.time.timeOfDay,regions:Object.entries(this.regions).map(([id,r])=>[+id,r.state,r.remaining,r.angle])}
 }
 resumeAt(data,opening=false){
  if(!opening&&!data)return;
  if(!this.time.locked){
   if(opening)this.time.timeOfDay=17.75;
   else if(Number.isFinite(data.hour)&&data.hour>=0&&data.hour<24)this.time.timeOfDay=data.hour;
   this.time.update(0)
  }
  if(opening){
   Object.assign(this.regions[1],{state:'clear',remaining:103,angle:1.13})
  }else if(Array.isArray(data.regions))for(const row of data.regions){
   if(!Array.isArray(row))continue;
   const [id,name,remaining,angle]=row;
   if(names[id]?.includes(name)&&Number.isFinite(remaining)&&Number.isFinite(angle))
    Object.assign(this.regions[id],{state:scheduled[id].includes(name)?name:scheduled[id][0],remaining,angle})
  }
  this.flash=0;this.last=null;
  const sector=opening?1:Number.isInteger(data.sector)&&data.sector>=0&&data.sector<=9?data.sector:this.currentSector;
  this.hybridMix=opening?.5:Number.isFinite(data.mix)?saturate(data.mix):this.hybridMix;
  this.update(0,sector,this.hybridMix)
 }
 setBiome(id){
  if(id!=null&&(!Number.isInteger(id)||id<0||id>9))throw Error('Unknown sector');
  this.override=id;this.forced=null
 }
 setWeather(name){
  if(!name||name==='auto'){this.forced=null;return}
  const k=profile(this.override??this.currentSector);
  if(k===9&&['rain','mist','clear','overcast'].includes(name))name='storm';
  if(k===5&&/rain|storm/i.test(name))name='freezingFog';
  if(k===6&&name==='rain')name='desertRain';
  if(k===7&&name==='windy')name='dryWind';
  if(k===7&&name==='overcast')name='distantStorm';
  name=synonyms[name]||name;
  if(!states[k][name])throw Error('Allowed weather '+names[k].join(', '));
  this.forced=name
 }
 schedule(k,dt){
  const q=this.regions[k];
  if((q.remaining-=dt)>0)return;
  let v=this.random()*100,i=0;
  while(i<odds[k].length-1&&(v-=odds[k][i])>0)i++;
  q.state=scheduled[k][i];
  q.remaining=/storm|blizzard/i.test(q.state)?35+this.random()*36:60+this.random()*100;
  q.angle=this.random()*6.283
 }
 update(dt,sectorId,forestFraction=.5){
  this.total+=dt;
  const s=this.currentSector=this.override??sectorId,k=profile(s),clock=this.time;
  if(k===9&&this.last!==9){this.strike=2.65;this.arc=0;this.bolt=0}
  this.schedule(k,dt);
  const region=this.regions[k],name=states[k][this.forced]?this.forced:region.state;
  const target=states[k][name];
  if(this.last!==k||this.currentWeather!==name||this.heading!==region.angle){
   this.from.set(this.channels);this.origin.set(this.weights);
   this.elapsed=this.last==null?this.duration:0;this.last=k;this.currentWeather=name;
   this.heading=region.angle;this.startAngle=this.windAngle;
   this.turn=Math.atan2(Math.sin(this.heading-this.windAngle),Math.cos(this.heading-this.windAngle))
  }
  const u=smooth((this.elapsed+=dt)/this.duration);
  this.hybridMix=lerp(this.hybridMix,saturate(forestFraction),1-Math.exp(-dt*.85));
  for(let j=1;j<=9;j++)this.weights[j]=lerp(this.origin[j],+(k===j),u);
  const f=this.hybridMix,c=this.channels;
  for(let i=0;i<c.length;i++){
   let v=target[i]||0;
   if(k===8)v*=i===3?.36+.64*f:i===5||i===8?1-f:i===6?f:1;
   c[i]=lerp(this.from[i],v,u)
  }
  // On crossing the ice line convert leftover liquid into drifting crystals.
  if(k===9){c[3]=c[4]=c[5]=c[7]=c[8]=0;c[9]=1}
  this.rain=k===5?0:c[3];this.snow=Math.min(1,c[4]+(k===5?c[3]*.48:0));
  this.windAngle=this.startAngle+this.turn*u;
  this.windDirection.x=Math.cos(this.windAngle);this.windDirection.s=Math.sin(this.windAngle);
  this.gust=.5+.31*Math.sin(this.total*.81)+.19*Math.cos(this.total*1.61);
  this.windStrength=saturate(c[0]*(.83+.32*this.gust));this.cloud=c[1];
  // Thin ordinary haze while retaining a visibility penalty in severe weather.
  this.fogDensity=c[2]*(.55+.24*smooth((c[2]-.012)/.032));this.dust=c[5];this.heat=c[8]*clock.daylight;
  this.flash*=Math.exp(-dt*7);this.lightning=false;
  this.bolt=k===9?this.bolt*Math.exp(-dt*4.3):0;
  if(k===9&&(this.strike-=dt)<=0){
   // Alternate nearby forks and distant sheet-light. Keep the cloud
   // discharge brilliant but the full-screen exposure change subdued.
   this.flash=.235;this.bolt=1;this.lightning=true;
   this.fork=this.arc++%2?this.random()*6.283:.26+.68*this.random();
   this.strike=6.8+this.random()*6.4
  }else if(k!==9&&c[9]>.5&&(this.strike-=dt)<=0){
   this.flash=k===7?.39:.65;this.strike=13+this.random()*26;this.lightning=true
  }
  this.palette()
 }
 palette(){
  const t=this.time,c=this.sky,polar=this.weights[5],f=this.hybridMix;
  const dry=this.weights[6]+this.weights[7]+this.weights[8]*(1-f);
  for(let j=0;j<18;j++){
   let v=0;
   for(let k=1;k<=9;k++)if(this.weights[k]){
    const row=colors[k];let m=lerp(row[t.a][j],row[t.b][j],t.mix);
    if(k===8){
     const edge=colors[f<.5?6:1];
     m=lerp(m,lerp(edge[t.a][j],edge[t.b][j],t.mix),Math.abs(2*f-1))
    }
    v+=this.weights[k]*m
   }
   const ix=j%3;
   if(j>=9){
    const grey=(.16+.84*t.daylight)*(.48+.057*ix+.21*polar);
    v=lerp(v,grey,this.cloud*(.87-.65*this.weights[9]));
    v=lerp(v,(.2+.8*t.daylight)*(.91-.23*ix),dry*this.dust*.94)
   }
   c[j]=saturate(v+this.flash*(j>=9?.73:.33))
  }
  this.fog=Math.round(c[15]*255)|(Math.round(c[16]*255)<<8)|(Math.round(c[17]*255)<<16);
  // A grazing key stays visible over the western ridge through the last hour.
  const dusk=smooth((t.timeOfDay-16.2)/1.55)*(1-smooth((t.timeOfDay-18.5)/.25))*this.weights[1];
  const day=Math.cos(t.phase);this.moon=day<0;
  const tilt=.94-.57*polar,h=Math.abs(day)*Math.cos(tilt),x=Math.sin(t.phase)*(this.moon?-1:1);
  this.light[0]=h*Math.sin(.42)+x*Math.cos(.42);
  this.light[1]=Math.abs(day)*Math.sin(tilt);
  this.light[2]=x*Math.sin(.42)-h*Math.cos(.42);
  if(dusk>0){
   const a=Math.atan2(this.light[0],-this.light[2])-1.49*smooth((t.timeOfDay-16.2)/1.55)*this.weights[1];
   const h=lerp(this.light[1],.164,dusk),r=Math.sqrt(1-h*h);
   this.light.set([r*Math.sin(a),h,-r*Math.cos(a)]);
   const palette=[1,.73,.38,.99,.78,.64,.39,.34,.46,.30,.45,.64,1,.696,.411,.91,.622,.42];
   for(let j=0;j<18;j++)c[j]=lerp(c[j],palette[j],dusk*(1-this.cloud));
   this.fog=Math.round(c[15]*255)|(Math.round(c[16]*255)<<8)|(Math.round(c[17]*255)<<16)
  }
  this.keyPower=(1-.81*this.cloud)*(.23+.77*t.daylight)*smooth(this.light[1]/.15)+this.flash;
  // North-west moonlight cuts across the road even during daytime.
  const cover=this.weights[9];
  if(cover>0){
   const l=this.light;
   l[0]=lerp(l[0],-.307,cover);l[1]=lerp(l[1],.273,cover);l[2]=lerp(l[2],-.912,cover);
   const inv=1/Math.max(.001,Math.hypot(...l));
   for(let i=0;i<3;i++)l[i]*=inv;
   this.keyPower=lerp(this.keyPower,.71+.09*t.daylight+this.flash,cover)
  }
 }
}
Object.assign(root,{TimeOfDayManager,WeatherManager,BiomePalette,weatherProfiles:states});
})(globalThis);
