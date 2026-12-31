/* The only file which binds the standalone systems to Ediseu's game loop. */
const timeManager=new TimeOfDayManager(),weatherManager=new WeatherManager(timeManager);
const audioEngine=new AudioWeatherEngine(),atmosphereLights=new WorldAtmosphereLights({three:T});
const npcWeather=new NPCWeatherReactionSystem(globalThis);
audioEngine.syncLightning=true;
Object.assign(globalThis,{weatherManager,timeManager,audioEngine,atmosphereLights,npcWeather,
 setTime:h=>timeManager.setTime(h),
 setWeather:w=>{weatherManager.setWeather(w);weatherManager.update(0,weatherManager.currentSector,weatherManager.hybridMix)},
 setBiome:s=>{weatherManager.setBiome(s);weatherManager.update(0,player?sector(player.x,player.s):1,weatherManager.hybridMix)}});
for(const key of ['currentSector','currentWeather','windDirection','windStrength','hybridMix','timeOfDay','isNight']){
 Object.defineProperty(globalThis,key,{configurable:true,get:()=>key in timeManager?timeManager[key]:weatherManager[key]})
}
function skyHex(index){
 const c=weatherManager.sky;
 return 'rgb('+Math.round(255*c[index])+','+Math.round(255*c[index+1])+','+Math.round(255*c[index+2])+')'
}
function windowInk(p,y,id){
 const m=paint(0x4d5e6f,.17);
 m.paneID=atmosphereLights.props.length;
 atmosphereLights.registerWindow({x:p.x,s:p.s,y},{sector:id,mesh:m});
 return m
}
function buildEnvironment(){
 globalThis.desertVillage=buildDesertVillage(structures,terrainLevel);
 for(const p of lamps){
  const point={x:p.x,s:p.s,y:floorLevel(p.x,p.s)+(p.hearth?.68:p.bowl?1.57:1.24)};
  const opts={sector:sector(p.x,p.s),always:inRoyalHall(p.x,p.s)};
  if(p.hearth)atmosphereLights.registerCampfire(point,opts);
  else atmosphereLights.registerLantern(point,opts)
 }
 for(const r of snowVillage.rooms){
  const p=r.point(0,4.14);
  atmosphereLights.registerWindow({...p,y:floorLevel(p.x,p.s)+1.2},{sector:5,ice:true});
  atmosphereLights.registerCampfire({...r.fire,y:floorLevel(r.x,r.s)+.8},{sector:5,always:true,smokeOnly:false,indoor:true})
 }
 const f=household.fire;
 atmosphereLights.registerCampfire({...f,y:floorLevel(f.x,f.s)+.61},{sector:5,always:true});
 npcWeather.registerShelter(f,'fire');
 for(const {household:o} of martviliResidents){
  const a=o.a;
  o.homePoint=cottagePoint(a,0,a.d/2+.4);
  o.shelterPoint=cottagePoint(a,o.watch?-1.4:1.1,a.d/2+(o.watch?-.54:.46));
  npcWeather.registerShelter(o.shelterPoint);
  npcWeather.register(o,'gardeners',{homePoint:o.homePoint,shelterPoint:o.shelterPoint})
 }
 const yard=woodYard.worker,lean={x:-320.89,s:325.86};
 npcWeather.registerShelter(lean);
 npcWeather.register(yard,'woodcutters',{shelterPoint:lean,homePoint:{x:-320.88,s:325.19},angleOffset:pi});
 // The wood yard is remote. Give its worker a covered bunk off the rack.
 const shed=joint(null,'Lumberjack lean-to');
 for(const j of [-1,1])for(const k of [-1,1])
  rod(shed,'Post',wood3,[j*.83,-.45,k*1.44],[j*.83,2.35-j*.23,k*1.44],.073);
 block3(shed,'Cedar roof',wood3,0,2.34,0,2.36,.18,3.55).rotation.z=-.24;
 putStructure(bakeScenery(shed),lean.x,lean.s);
 for(const p of scenery)if(p.j===0||p.j===1)npcWeather.registerShelter(p,'tree');
 npcWeather.refresh()
}
let refreshWeatherActors=0;
npcWeather.refresh=function(){
 // Some actors are replaced on loading a checkpoint. Remove stale bindings.
 for(const [a,r] of this.units)if(r.dynamic)this.units.delete(a);
 const reg=(a,profile,point)=>a&&this.register(a,profile,{dynamic:true,shelterPoint:point,firePoint:household.fire});
 for(const a of household.adults)reg(a,'inuitAdults',household.fire);
 for(const a of snowVillage.neighbors)reg(a,'inuitAdults',snowVillage.rooms[a.home]?.fire);
 for(const a of household.kids)reg(a,'babies',household.fire);
 for(const a of snowVillage.people)reg(a,'inuitAdults',household.fire);
 for(const a of crows)reg(a,'birds');
 for(const a of wild){
  const r=reg(a,'wildlife');
  const tree=this.closest(r,'tree'),d=distance(a,tree);
  if(d>.01&&d<45){
   const t=Math.max(0,1-((tree.hit||.65)+.66)/d);
   r.shelterPoint={x:a.x+(tree.x-a.x)*t,s:a.s+(tree.s-a.s)*t}
  }else r.shelterPoint={x:a.homeX,s:a.homeS}
 }
 for(const a of polarBears){
  const r=reg(a,'arcticWildlife');
  r.onChange=q=>{
   if(q.action==='leeward'){
    const w=weatherManager.windDirection;
    q.goal=lakePoint(a.l,Math.atan2(-w.x,-w.s),1.16)
   }
  }
 }
 for(const a of penguins){
  const r=reg(a,'arcticWildlife',a.origin||a.home);
  r.onChange=q=>{
   if(q.action==='leeward'){
    const w=weatherManager.windDirection,b=a.origin||a;
    q.goal=a.l?lakePoint(a.l,Math.atan2(-w.x,-w.s),1.08):{x:b.x+1.1*w.x,s:b.s+1.1*w.s}
   }
  }
 }
 for(const a of pastures)reg(a,'horses');
 for(const a of easternPass.dens)reg(a,'scorpions');
 reg(horseState,'horses');reg(player,'horses')
};
function tickEnvironment(dt,p){
 const w=weatherManager;
 const id=sector(p.x,p.s),k=id===0&&winterMix(p.x,p.s)>.56?5:id;
 let f=.5;
 if(k===8)f=Math.max(seaSmooth((p.x-1582)/610),1-seaSmooth(Math.max(0,wildlands.shore(p.x,p.s,true))/64));
 timeManager.update(dt);w.update(dt,k,f);
 if(refreshWeatherActors!==p){
  refreshWeatherActors=p;npcWeather.refresh()
 }
 audioEngine.exposure=k===5&&id===0?seaSmooth((p.s-775)/92)*seaSmooth((floorLevel(p.x,p.s)-37)/51):0;
 audioEngine.daylight=timeManager.daylight;audioEngine.hybridMix=w.hybridMix;
 if(typeof caveMix!=='undefined'&&audioEngine.cave!==caveMix){
  audioEngine.cave=caveMix;audioEngine.setMasterVolume(.72*(1-.98*caveMix))
 }
 audioEngine.setEnabled(opts.sound&&!p.tavern&&!document.hidden);
 audioEngine.update(w.currentSector,w.currentWeather,timeManager.isNight,dt);
 if(w.lightning&&!audioEngine.override)audioEngine.triggerThunder(w.currentSector===7);
 if(typeof riverfolk!=='undefined')riverfolk.tick(dt,p);
 npcWeather.update(dt,p);atmosphereLights.update(dt,p,w,timeManager);
 const town=globalThis.desertVillage;
 if(!town||Math.abs(p.x-724)>270||Math.abs(p.s-1580)>520)return;
 OasisLife.animate(town,dt,p,w)
}
// Pack a dozen nearby canopy projections. One uniform block, no shadow pass.
const desertOccluders=new Float32Array(12*4);
const desertShadeAxes=new Float32Array(12*4);
const canopyRank=new Float32Array(12);
function canopyShadows(x,s){
 const t=globalThis.desertVillage;
 if(!t||Math.abs(x-724)>256||Math.abs(s-1580)>486)return 0;
 let n=0;
 for(const p of t.shadows){
  const d=(p.x-x)**2+(p.s-s)**2;
  if(d>29**2)continue;
  // The old first-come order gave palms all twelve slots at the bazaar.
  const rank=d-.8*p.r*p.r;
  if(n===12&&rank>=canopyRank[11])continue;
  let i=Math.min(n,11);
  while(i>0&&rank<canopyRank[i-1]){
   canopyRank[i]=canopyRank[i-1];
   desertOccluders.copyWithin(i*4,i*4-4,i*4);
   desertShadeAxes.copyWithin(i*4,i*4-4,i*4);
   --i
  }
  canopyRank[i]=rank;
  desertOccluders[4*i]=p.x;desertOccluders[4*i+1]=-p.s;
  desertOccluders[4*i+2]=p.top;desertOccluders[4*i+3]=p.r;
  desertShadeAxes[4*i]=p.u;desertShadeAxes[4*i+1]=p.v;
  desertShadeAxes[4*i+2]=p.palm?1:0;
  desertShadeAxes[4*i+3]=1-seaSmooth((d-18**2)/(29**2-18**2));
  if(n<12)n++
 }
 return n
}
function drawCaravans(){
 const t=globalThis.desertVillage;
 if(!t||viewS<1100||viewX<450||viewX>1010)return;
 OasisLife.draw(t);
 for(const a of t.horses)if(distance(a,player)<(gpu?72:48)&&locationOf(a,viewLife0).s>.1){
  a.rig??=ridingHorse(false,true);drawParkedHorse(a)
 }
}
// One reusable projection result per pass. GPU billboards share the depth buffer.
const envPoint={};
function projectEnv(x,y,s){
 const a=x-viewX,b=s-viewS,d=b*U+a*V;
 if(d<=.46||d>92)return false;
 const f=F/d;
 envPoint.x=W*.5+(a*U-b*V)*f;envPoint.y=cam.hz+(cam.y-y)*f;
 envPoint.f=f;envPoint.d=d;
 return envPoint.x>-f*2&&envPoint.x<W+f*2&&envPoint.y>-f*2&&envPoint.y<H+f*2
}
let drawingLight;
function glowPass(d,sprite){
 const p=envPoint,l=drawingLight,fire=l.kind==='fire',win=l.kind==='window';
 const a=l.intensity*(1-seaSmooth((d-20)/65)),r=p.f*(win?1.18:fire?1.84:.93);
 fireGlow(sprite,d,p.x,p.y,r,l.color,a*(win?.33:.61));
 if(win)return;
 fireGlow(sprite,d,p.x,p.y,r*.25,0xff9131,a);
 const height=r*.235*Math.min(1,a);
 if(sprite)sprite(p.x,p.y-height*.51,r*.088,height*.63,d,0xffd867,Math.min(1,a),1,.42*sin(now*13+l.phase));
 else fireGlow(sprite,d,p.x,p.y-height*.4,r*.11,0xffdc81,a)
}
function drawEnvironmentLights(){
 const p=envPoint;
 const lightRange=[1369,3025,5625,8100][sceneBudget('shading')];
 for(const l of atmosphereLights.props){
  if(l.distance2>lightRange||l.intensity<.006||l.smokeOnly||!projectEnv(l.x,l.y,l.s))continue;
  drawingLight=l;fireLayer(p,p.f*2,glowPass)
 }
 if(gpu)gpu.flushFire?.();
 ctx.globalCompositeOperation='source-over';
 for(const q of atmosphereLights.smoke){
  if(q.life<=0||!projectEnv(q.x,q.y,q.s))continue;
  const r=p.f*q.radius;
  if(gpu?.fireSprite)gpu.fireSprite(p.x,p.y,r,r,p.d,parseInt(q.color.slice(1),16),q.alpha,4,q.phase);
  else if(!depth||depth[(p.y|0)*W+(p.x|0)]<=1/p.d){
   ctx.globalAlpha=q.alpha;ctx.fillStyle=q.color;ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*.79,q.phase,0,2*pi);ctx.fill()
  }
 }
 if(gpu)gpu.flushFire?.(false,false,true);
 ctx.globalAlpha=1;ctx.globalCompositeOperation='screen'
}
// Screen-bound precipitation plus a small world-space pool for contact effects.
// Streak phase integrates velocity, so changes in wind never teleport flakes.
const climateMotes=Array.from({length:520},(_,i)=>({x:(i*.61803)%1,y:(i*.3347)%1,
 z:(i*.75488)%1,a:i*2.4,life:0}));
let weatherStamp=0,airDriftX=0,airDriftS=0,resetSplashes=false;
const climateCounts=[375,512,71,226,54];
function drawLocalWeather(){
 const w=weatherManager;
 // The film places precipitation in 3D. The gameplay overlay has no
 // depth test and would put frozen streaks and splash rings over actors.
 if(mode==='story'||globalThis.guardianChapter?.busy){
  resetSplashes=true;weatherStamp=w.total;return
 }
 if(resetSplashes){
  for(const p of climateMotes)p.life=0;
  resetSplashes=false
 }
 if(roomMix||caveMix>.45||player?.tavern||!player||snowVillage.inside(player))return;
 const dt=Math.min(.05,w.total-weatherStamp);weatherStamp=w.total;
 const wind=w.windStrength,side=w.windDirection.x*U-w.windDirection.s*V,t=w.total;
 airDriftX+=wind*dt*w.windDirection.x;airDriftS+=wind*dt*w.windDirection.s;
 const driftX=airDriftX*U-airDriftS*V;
 const night=timeManager.isNight,leaf=w.channels[6],ice=w.channels[7];
 ctx.save();
 if(w.flash>.02){
  ctx.fillStyle='#d4e2ff';ctx.globalAlpha=w.flash*.21;ctx.fillRect(0,0,W,H)
 }
 const riverNight=night&&w.rain<.12&&Math.abs(viewX-1204)<48&&Math.abs(viewS-518)<52;
 const bugs=riverNight||night&&w.weights[1]>.7&&(woodsMix>.38||mireMix>.1)&&w.rain<.12;
 const crownSnow=typeof blackthorn==='undefined'||w.rain>0?0:blackthorn.crownMix(viewX,viewS);
 const snow=Math.max(w.snow,.23*crownSnow),rain=w.rain;
 const rate=[.4,.71,1,1.21][sceneBudget('particles')];
 for(let layer=0;layer<5;layer++){
  const amount=layer===0?rain:layer===1?snow:layer===2?ice:layer===3?w.dust:riverNight?Math.max(.43,leaf):leaf;
  if(amount<.01)continue;
  const count=Math.min(climateMotes.length,Math.ceil(climateCounts[layer]*amount*rate));
  ctx.globalAlpha=Math.min(1,amount*4)*(layer===0?.42:layer===1?.77:layer===3?.32:.61);
  ctx.fillStyle=layer===3?'#dbab63':layer===4?(bugs?'#ffeb83':'#d5b372'):'#eaf8ff';
  ctx.strokeStyle='#d0e6fb';ctx.lineWidth=Math.max(.86,H/824);ctx.beginPath();
  for(let i=0;i<count;i++){
   const p=climateMotes[i],q=.42+p.z,r=H*.0018*q;
   const v=layer===0?1.37:layer===1?.17:layer===2?.03:layer===3?.04:.046;
   const x=W*((p.x+t*.006+side*wind*.04*sin(t+p.a)+driftX*.18*q-Math.atan2(V,U)/pi+99999)%1);
   const y=H*((p.y+t*v*q+.016*sin(p.a+t*1.5)+9)%1);
   if(!layer){ctx.moveTo(x,y);ctx.lineTo(x+side*wind*H*.027,y+H*.021)}
   else if(layer===1){ctx.moveTo(x-r,y);ctx.lineTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.closePath()}
   else if(layer===3)ctx.rect(x,y,r*(1+wind*5),r*.78);
   else ctx.rect(x,y,r*1.3,r)
  }
  if(!layer)ctx.stroke();else ctx.fill()
 }
 // Rain splashes, sand trails and spindrift sample real ground on respawn.
 if(rain+snow+w.dust>.03){
  const count=Math.round(rate*(rain>.03?54:39)),devil=w.currentWeather==='dryWind';
  ctx.strokeStyle=rain>.03?'#bdd9ed':snow>.05?'#edfaff':'#f4cc80';
  ctx.lineWidth=1.3;
  for(let j=0;j<count;j++){
   const q=climateMotes[j],d=rain>.03?2.8:.51+wind*.52;
   if((q.life-=dt*d)<=0||Math.abs(q.wx-viewX)>33||Math.abs(q.ws-viewS)>33){
    q.life=.52+Math.random()*.48;
    const z=1+Math.random()*20,a=(Math.random()-.5)*z*1.78;
    q.wx=viewX+U*a+V*z;q.ws=viewS-V*a+U*z;
    q.ground=floorLevel(q.wx,q.ws)+.069;
    if(rain>.03&&typeof roofs!=='undefined')for(const b of roofs){
     if(onRoof(b,q.wx,q.ws))q.ground=Math.max(q.ground,b.top+.028)
    }
    if(typeof wildlands!=='undefined'&&wildlands.wet(q.wx,q.ws))q.ground=Math.max(q.ground,(q.wx>2221&&typeof emerald!=='undefined'?emerald.level(q.ws):q.wx>943&&q.wx<1582&&typeof riverfolk!=='undefined'?riverfolk.WATER:wildlands.level(q.ws))+.03);
    if(isSea(q.wx,q.ws))q.ground=Math.max(q.ground,seaY+.04)
   }
   const r=1-q.life,bend=devil&&j<15;
   const drift=rain>.03?0:r*wind*4;
   const x=bend?viewX+V*12+Math.cos(t*4+j)*r*2:q.wx+drift*w.windDirection.x;
   const s=bend?viewS+U*12+Math.sin(t*4+j)*r*2:q.ws+drift*w.windDirection.s;
   const y=bend?floorLevel(x,s)+r*4.7:q.ground+(rain>.03?0:q.z*.33);
   if(!projectEnv(x,y,s)||envPoint.d<1.1)continue;
   const p=envPoint;
   ctx.globalAlpha=.47*Math.sin(r*pi)*Math.max(rain,snow,w.dust);ctx.beginPath();
   if(rain>.03)ctx.ellipse(p.x,p.y,r*p.f*.26,.04*r*p.f,0,0,2*pi);
   else{ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+(side+.05)*p.f*.7,p.y-2*q.z)}
   ctx.stroke()
  }
 }
 if(rain>.16&&woodsMix>.24&&typeof plantList!=='undefined'){
  ctx.strokeStyle='#c3ddeb';ctx.globalAlpha=.51*rain;ctx.beginPath();
  let shown=0;
  for(const o of plantList){
   if(o.j>2||o.viewDepth<2||o.viewDepth>14)continue;
   const phase=(t*1.73+Math.abs(o.x*.74))%1,x=o.x+.66*sin(4*o.s),s=o.s+.59*cos(7*o.x);
   const y=o.y+Math.min(4.1,o.h*.49)*(1-phase*phase);
   if(projectEnv(x,y,s)){ctx.moveTo(envPoint.x,envPoint.y);ctx.lineTo(envPoint.x+side,envPoint.y+.091*envPoint.f)}
   if(++shown>16*rate)break
  }
  ctx.stroke()
 }
 if(w.currentSector===5&&(night||snow>.6)){
  for(const a of household.adults){
   const q=(t*.61+Math.abs(a.x))%1;
   if(projectEnv(a.x,floorLevel(a.x,a.s)+1.55+q*.17,a.s)&&envPoint.d<18)
    halo(envPoint.x+envPoint.f*q*.16,envPoint.y,envPoint.f*(.04+.21*q),'#def5ff',.27*sin(q*pi))
  }
 }
 ctx.restore()
}
