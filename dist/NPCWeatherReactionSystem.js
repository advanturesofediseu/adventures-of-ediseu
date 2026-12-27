/* Weather decisions are staggered. Animation, collision and steering remain
 * owned by each entity. step() is a direct path for surveyed village lanes. */
(function(root){
'use strict';
const wet=w=>w==='rain'||w==='storm'||w==='desertRain'||w==='mist';
const ice=w=>w==='blizzard'||w==='freezingFog';
const profiles={woodcutters:'wood',gardeners:'garden',inuitAdults:'polar',babies:'polar',
 horses:'horse',wildlife:'wild',birds:'bird',arcticWildlife:'arctic',travelers:'merchant',scorpions:'burrow'};
function dist(a,b){return (a.x-b.x)**2+(a.s-b.s)**2}
class NPCWeatherReactionSystem {
 constructor(world=root,random=Math.random){
  this.world=world;this.random=random;this.clock=0;this.units=new Map();this.anchors=[];
  this.shakeAt=-10;this.wasWet=false;this.cover=0
 }
 registerShelter(shelterPoint,kind='awning'){this.anchors.push({shelterPoint,kind});return shelterPoint}
 register(actor,profile,options={}){
  if(!profiles[profile])throw Error('Unknown NPC profile '+profile);
  if(this.units.has(actor))return this.units.get(actor);
  const homePoint=options.homePoint||{x:actor.x,s:actor.s};
  const a={actor,profile,homePoint,...options,state:'IDLE_WORK',goal:null,
   pose:'work',since:this.clock,next:this.clock+this.random()*1.7,delay:1+this.random()*4};
  this.units.set(actor,a);return a
 }
 unregister(actor){this.units.delete(actor)}
 closest(a,kind){
  let best=null,limit=Infinity;
  for(const tag of this.anchors){
   if(kind&&tag.kind!==kind)continue;
   const d=dist(a.actor,tag.shelterPoint);
   if(d<limit){best=tag.shelterPoint;limit=d}
  }
  return best||a.homePoint
 }
 decide(a){
  const w=this.world,type=profiles[a.profile],weather=w.currentWeather,h=w.timeOfDay;
  const cold=ice(weather),rain=wet(weather),night=w.isNight,storm=weather==='sandstorm',
   wind=storm||weather==='windy'||weather==='dryWind'||weather==='distantStorm',
   desert=w.currentSector===6||w.currentSector===7||(w.currentSector===8&&w.hybridMix<.5);
  if(type==='horse')return storm?'rump':'work';
  if(type==='burrow')return storm?'burrow':'work';
  if(type==='arctic')return cold?'leeward':'work';
  if(type==='polar')return cold?'rescue':night?'hearth':'work';
  if(type==='bird')return night?'sleep':rain?'perch':'work';
  if(type==='wild')return rain||storm?'trees':'work';
  if(type==='merchant'&&desert){
   if(wind)return 'shield';
   if(rain)return 'awe';
   if(a.localLife){
    if(night)return a.nightShift?'work':a.firePoint?'hearth':'sleep';
    return a.shadeBreak&&h>=12&&h<15?'shade':'work'
   }
   if(night)return 'hearth';
   if(h>=12&&h<15)return 'shade';
   return 'work'
  }
  if(night||(type==='garden'&&h>=19))return 'sleep';
  return rain||storm||cold?'awning':'work'
 }
 transition(a,action){
  a.action=action;a.since=this.clock;a.pending=null;a.pose=action;
  const local=a.shelterPoint;
  if(action==='work'){
   a.goal=null;a.state='IDLE_WORK'
  }else{
   a.goal=action==='sleep'?a.homePoint:action==='hearth'?a.firePoint||local:
    action==='leeward'?a.leewardPoint||local:local;
   if(!a.goal&&a.profile==='birds')a.goal=a.actor.perches?.[0];
   if(!a.goal)a.goal=this.closest(a,action==='trees'?'tree':action==='hearth'?'fire':'awning');
   a.state=/shield|burrow|leeward|rescue/.test(action)?'FLEE_STORM':'SEEK_SHELTER';
   if(action==='rump'||action==='burrow'||action==='perch'&&a.actor.mode==='perch')this.arrive(a)
  }
  a.onChange?.(a)
 }
 arrive(a){
  a.state=a.action==='sleep'?'SLEEP_NIGHT':/hearth|leeward|trees|rump|rescue/.test(a.action)?'HUDDLE':'SHELTERED'
 }
 evaluate(a,force=false){
  const action=this.decide(a);
  a.next=this.clock+1+this.random();
  if(force){if(action!==a.action)this.transition(a,action);return}
  if(action===a.action){a.pending=null;return}
  if(a.pending!==action){
   a.pending=action;a.delay=1+4*this.random();a.due=this.clock+a.delay;
   if(action==='work'){this.transition(a,action);return}
  }
 }
 update(dt,player){
  this.clock+=dt;
  const w=this.world,soaked=wet(w.currentWeather)||ice(w.currentWeather);
  if(this.wasWet&&!soaked)this.shakeAt=this.clock;
  this.wasWet=soaked;
  this.cover+=(+(wet(w.currentWeather)||w.currentWeather==='sandstorm')-this.cover)*(1-Math.exp(-dt*.95));
  for(const a of this.units.values()){
   if(player&&dist(a.actor,player)>180*180&&!a.always)continue;
   if(this.clock>=a.next)this.evaluate(a);
   if(a.pending&&this.clock>=a.due){
    if(this.decide(a)===a.pending)this.transition(a,a.pending);
    else a.pending=null
   }
  }
 }
 // Keep watering/chopping paused through the brief glance/gather animation.
 reacting(actor){const a=this.units.get(actor);return !!a&&(a.state!=='IDLE_WORK'||!!a.pending)}
 step(a,dt){
  const b=a.actor;
  if(a.state==='IDLE_WORK'||a.state==='HUDDLE'||a.state==='SHELTERED'||a.state==='SLEEP_NIGHT')return 0;
  if(a.action==='awe'&&this.clock-a.since<1.85)return 0;
  const dx=a.goal.x-b.x,ds=a.goal.s-b.s,d=Math.hypot(dx,ds);
  if(d<.075){this.arrive(a);return 0}
  const v=a.action==='awe'?.94:a.action==='sleep'?1.13:a.state==='FLEE_STORM'?2.36:1.78;
  const step=Math.min(v*dt,d),angle=Math.atan2(dx,-ds)-(a.angleOffset||0),err=angle-(b.angle||0);
  b.angle=(b.angle||0)+Math.atan2(Math.sin(err),Math.cos(err))*Math.min(1,dt*8);
  b.x+=step*dx/d;b.s+=step*ds/d;return step
 }
 poseRig(a,r){
  const age=this.clock-a.since,shield=a.action==='shield',awe=a.action==='awe'&&age<1.85;
  const seated=a.state==='SHELTERED'||a.state==='HUDDLE';
  if(a.state==='IDLE_WORK'&&!a.pending)return;
  r.head.rotation.x=awe||a.pending?-.37:shield?.32:.14;
  r.torso.rotation.x=shield?.34:seated?.23:.1;
  for(let j=0;j<2;j++){
   const arm=r.arms[j],leg=r.legs[j],up=!j&&(shield||a.pending);
   arm.shoulder.rotation.x=up?-1.43:seated?-.72:-.36;
   arm.elbow.rotation.x=up?-1.19:seated?-1.13+.12*Math.sin(5*this.clock+j):-.62;
   if(seated){leg.hip.rotation.x=-.94;leg.knee.rotation.x=1.59;leg.ankle.rotation.x=-.65}
  }
  if(seated)r.body.position.y-=.27
 }
 forceCheck(){for(const a of this.units.values())this.evaluate(a,true)}
 logStates(){
  const rows=Array.from(this.units.values(),a=>({name:a.actor.name||a.profile,profile:a.profile,state:a.state,action:a.action,pending:a.pending,x:a.actor.x,s:a.actor.s}));
  console.table(rows);return rows
 }
}
root.NPCWeatherReactionSystem=NPCWeatherReactionSystem
})(globalThis);
