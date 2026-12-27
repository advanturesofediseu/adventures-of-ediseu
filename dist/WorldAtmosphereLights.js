/* Hardware-independent light selection. Positives x/east, s/north, y/up
 * in metres. Supply a THREE namespace for pooled, shadowless PointLights,
 * or consume the six vec4 records (x,y,-s,strength) in a custom renderer. */
(function(root){
'use strict';
const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
const severe=new Set(['rain','storm','blizzard','sandstorm','desertRain','freezingFog','distantStorm']);
class WorldAtmosphereLights {
 constructor({three=null,random=Math.random,budget=6}={}){
  this.random=random;this.props=[];this.clock=0;this.stormTime=0;
  this.points=Array.from({length:Math.max(0,Math.min(8,budget))},()=>{
   if(!three?.PointLight)return null;
   const l=new three.PointLight(0xff963e,0,9,2);l.castShadow=false;l.visible=false;return l
  });
  this.uniforms=new Float32Array(this.points.length*4);
  this.near=new Array(this.points.length);this.count=0;
  this.smoke=Array.from({length:80},()=>({life:0}));
  this.wind={x:1,s:0};this.strength=0;this.windOverride=null;
 }
 register(kind,pos,options){
  const o={x:pos.x,s:pos.s??-pos.z,y:pos.y||0,sector:1,base:1,source:pos,
   ...options,kind,phase:this.random()*6.283,ignitionOffset:this.random()*.5,
   stormDelay:1+this.random()*5,intensity:0,level:0,next:this.random()*.4};
  o.color=o.sector===5?0xffb86c:o.sector===6||o.sector===7?0xff9c3b:0xffaa51;
  this.props.push(o);return o
 }
 registerLantern(p,opts){return this.register('lantern',p,opts)}
 registerCampfire(p,opts){return this.register('fire',p,opts)}
 registerWindow(p,opts){return this.register('window',p,opts)}
 unregister(prop){const i=this.props.indexOf(prop);if(i>=0)this.props.splice(i,1)}
 forceNightGlow(on=true){this.force=!!on}
 setSmokeWind(dir,strength=1){
  this.windOverride=dir?{x:dir.x,s:dir.s??-dir.z,strength:Math.min(1,Math.max(0,strength))}:null
 }
 emit(o,wet){
  for(const p of this.smoke)if(p.life<=0){
   const ice=o.sector===5,dry=o.sector===6||o.sector===7;
   p.life=1;p.x=o.x;p.s=o.s;p.y=o.y;p.phase=this.random()*6.28;
   p.dry=dry;p.wet=wet;p.steam=wet>.35&&this.random()<.19;
   p.color=p.steam?'#f5f9ff':wet>.35?'#49484c':ice?'#dde7ee':dry?'#a99d89':'#9e9690';
   p.size=.16+this.random()*.14;p.power=Math.min(1,o.intensity);return
  }
 }
 update(deltaTime,playerPos,weatherState,timeState){
  const dt=Math.min(.1,Math.max(0,deltaTime)),w=weatherState,h=timeState.timeOfDay;
  const dir=this.windOverride||w.windDirection||this.wind;
  this.strength=this.windOverride?.strength??w.windStrength??0;
  const s=dir.s??-dir.z,len=Math.hypot(dir.x,s)||1;
  this.wind.x=dir.x/len;this.wind.s=s/len;
  const v=this.strength,wet=w.rain??(/rain/i.test(w.currentWeather)?1:0);
  this.clock+=dt;this.flameTime=(this.flameTime||0)+dt*(1+.63*v);
  this.stormTime=severe.has(w.currentWeather)?this.stormTime+dt:0;
  this.count=0;const near=this.near,ease=1-Math.exp(-dt*(this.force?14:2.4));
  for(const o of this.props){
   // Compress the individual fade intervals to fit the full twilight window.
   const target=this.force||o.always||this.stormTime>o.stormDelay?1:
    h<12?1-smooth((h-5.5-o.ignitionOffset)/1):smooth((h-17.5-o.ignitionOffset)/1.5);
   o.level+=(target-o.level)*ease;
   const d2=(playerPos.x-o.x)**2+((playerPos.s??-playerPos.z)-o.s)**2;
   o.distance2=d2;
   if(!o.mesh&&(d2>8100||o.level<.001)){o.intensity=o.level*o.base;continue}
   const pane=o.kind==='window',phase=o.phase,t=this.flameTime;
   const flicker=pane?1+.068*Math.sin(this.clock*.81+phase):
    1+(.074+.073*v)*Math.sin(4.2*t+phase)+(.036+.061*v)*Math.sin(17.4*t+phase*4);
   o.intensity=o.level*o.base*flicker;
   if(o.mesh){
    const m=o.mesh.material||o.mesh;
    if(m.emissive?.setHex)m.emissive.setHex(o.color);
    m.emissiveIntensity=o.intensity;
    // The baked Ediseu renderer uses an ink record instead of a PBR material.
    if(m.tint!=null){
     const a=Math.min(1,o.intensity),b=1-a;
     m.tint=((77*b+255*a)<<16)|((94*b+(o.color>>8&255)*a)<<8)|(111*b+(o.color&255)*a)|0;
     m.candle=a
    }
   }
   if(o.intensity<.003||d2>8100)continue;
   if(o.kind==='fire'&&!o.indoor&&d2<2500&&this.clock>=o.next){
    this.emit(o,wet);o.next=this.clock+(.29+wet*.25)*(1+.27*this.random())
   }
   if(pane||o.smokeOnly||d2>26*26)continue;
   // Insert into a bounded nearest-neighbour list. No full sort or allocations.
   let i=this.count;
   while(i>0&&near[i-1].distance2>d2){if(i<near.length)near[i]=near[i-1];i--}
   if(i<near.length){near[i]=o;if(this.count<near.length)this.count++}
  }
  this.uniforms.fill(0);
  for(let i=0;i<near.length;i++){
   const light=this.points[i];if(light)light.visible=i<this.count;
   if(i>=this.count)continue;
   const o=near[i],u=this.uniforms,j=i*4;
   u[j]=o.x;u[j+1]=o.y;u[j+2]=-o.s;u[j+3]=o.intensity*(o.kind==='fire'?1.65:1)*(1-smooth((o.distance2-324)/352));
   if(light){light.position.set(o.x,o.y,-o.s);light.intensity=u[j+3]*4}
  }
  for(const p of this.smoke)if(p.life>0){
   const drift=Math.max(0,v-.19)*5.6,age=1-p.life;
   p.life-=dt*(p.steam?1.32:.31+.38*v+(p.dry?.14:0));
   p.phase+=dt*(.46+v);p.radius=p.size+age*(p.steam?.24:.86);
   p.x+=dt*(drift*this.wind.x+.093*Math.sin(p.phase));
   p.s+=dt*(drift*this.wind.s+.077*Math.cos(p.phase));
   p.y+=dt*(1.54-.92*v-.36*p.wet-(p.dry?.24:0));
   p.alpha=p.power*smooth(age*6)*smooth(p.life)*(p.dry?.19:.29)*(1-.34*p.wet)
  }
 }
}
root.WorldAtmosphereLights=WorldAtmosphereLights
})(globalThis);
