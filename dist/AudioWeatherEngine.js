/* Native Web Audio. Load as a classic script, no assets or audio worklets.
 * Pass the game's context to init() from a trusted gesture, or call arm()
 * once to install standalone unlock listeners. All voices stay allocated. */
(function (root) {
'use strict';
const sat = n => Math.max(0, Math.min(1, n));
class AudioWeatherEngine {
 constructor(random = Math.random) {
  this.random=random; this.volume=.72; this.muted=false; this.enabled=true;
  this.sector6Wind=.20;this.desertWind=.30;this.windMix=1;this.hybridMix=.5; // fraction of forest, shared with the visual renderer
  this.wait=0; this.bird=3; this.ice=5; this.thunder=7; this.insect=.5;
  this.effects={}; this.beds={}; this.daylight=1; this.syncLightning=false;
 }
 arm(target=root.document) {
  if(!target || this.unlock)return this;
  this.unlock=()=>this.init().then(ok=>{if(ok)this.disarm()});
  this.target=target;
  for(const e of ['pointerdown','keydown','click'])target.addEventListener(e,this.unlock,true);
  return this
 }
 disarm(){
  if(this.unlock)for(const e of ['pointerdown','keydown','click'])this.target.removeEventListener(e,this.unlock,true);
  this.unlock=null
 }
 async init(sharedContext){
  try{
   if(!this.ctx){
    const AC=root.AudioContext||root.webkitAudioContext;
    if(!AC&&!sharedContext)return false;
    this.ctx=sharedContext||new AC();this.owned=!sharedContext;this.build()
   }
   if(this.ctx.state!=='running')await this.ctx.resume();
   return this.ctx.state==='running'
  }catch(e){return false} // A later gesture can retry a blocked resume.
 }
 gain(out,value=0){
  const n=this.ctx.createGain();n.gain.value=value;n.connect(out);return n
 }
 osc(hz,out,type='sine'){
  const n=this.ctx.createOscillator();n.frequency.value=hz;n.type=type;
  n.connect(out);n.start();this.sources.push(n);return n
 }
 build(){
  const c=this.ctx;
  this.sources=[];
  // Four buses -> user volume -> soft safety compressor -> destination.
  const guard=this.guard=c.createDynamicsCompressor();
  guard.threshold.value=-10;guard.knee.value=6;guard.ratio.value=12;
  guard.attack.value=.004;guard.release.value=.24;guard.connect(c.destination);
  this.masterGain=this.gain(guard);
  for(const k of ['wind','rain','drone','wildlife'])this[k+'Gain']=this.gain(this.masterGain,1);
  this.master();
  // Independent drivers avoid combing when several filtered layers overlap.
  // Prime the recursive filters and cross-wrap the ends of each 6s buffer.
  this.noise={};
  for(const name of ['white','pink','brown']){
   const len=Math.round(c.sampleRate*6), b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);
   let a=0,f=0,g=0,walk=0;
   for(let i=-2048;i<len+512;i++){
    const w=this.random()*2-1;
    a=.99765*a+.099046*w;f=.963*f+.2965164*w;g=.57*g+1.0526913*w;
    walk=.994*walk+.05*w;
    const y=name==='white'?w*.7:name==='brown'?walk:(a+f+g+.1848*w)*.18;
    if(i>=len){const j=i-len;d[j]+= (y-d[j])*(1-j/512)}
    else if(i>=0)d[i]=y
   }
   const n=c.createBufferSource();n.buffer=b;n.loop=true;n.start();
   this.noise[name]=n;this.sources.push(n)
  }
  // Noise -> swept filter -> level -> modulated gust VCA -> bus.
  const bed=(id,source,kind,hz,q,bus=this.windGain)=>{
   const filter=c.createBiquadFilter();filter.type=kind;filter.frequency.value=hz;filter.Q.value=q;
   const swell=this.gain(bus,.8),level=this.gain(swell);
   const sweep=this.gain(filter.frequency),amount=this.gain(swell.gain);
   const lfo=this.osc(.1,sweep);this.osc(.17,amount);
   this.osc(.071,this.gain(swell.gain,.075));
   filter.connect(level);if(source)this.noise[source].connect(filter);
   this.beds[id]={filter,level,sweep,lfo,amount};return filter
  };
  bed('leaves','pink','bandpass',650,1);
  bed('air','white','highpass',5200,0);
  bed('sand','pink','bandpass',2100,.88);
  bed('bass','brown','bandpass',175,.84);
  bed('howl','pink','bandpass',700,9);
  bed('patter','white','bandpass',3150,1.16,this.rainGain);
  bed('rainBed','brown','bandpass',450,1.4,this.rainGain);
  const heat=bed('drone',null,'lowpass',133,-4,this.droneGain);
  this.osc(55,heat);this.osc(55.4,heat,'triangle');
  // Events use reusable silent envelopes. No timers survive a paused game.
  for(const id of ['thunder','roll','ice','chirp','cricket']){
   const storm=id==='thunder'||id==='roll';
   const v=this.gain(storm?this.windGain:this.wildlifeGain,.00001);
   const gate=this.gain(v);let tone;
   if(storm||id==='ice'){
    tone=c.createBiquadFilter();tone.type=storm?'lowpass':'bandpass';tone.Q.value=storm?0:4;
    this.noise[id==='roll'?'brown':'white'].connect(tone);tone.connect(gate)
   }else tone=this.osc(2500,gate);
   this.effects[id]={env:v.gain,pitch:tone.frequency,gate:gate.gain}
  }
 }
 master(){
  if(this.masterGain)this.masterGain.gain.setTargetAtTime(this.enabled&&!this.muted?this.volume:0,this.ctx.currentTime,.035)
 }
 setMasterVolume(v){if(Number.isFinite(+v))this.volume=sat(+v);this.master()}
 toggleMute(){this.muted=!this.muted;this.master();return this.muted}
 setEnabled(v){if(this.enabled!==!!v){this.enabled=!!v;this.master()}}
 forcePreset(sector,weather='clear',night=false,mix=.5){
  this.override=sector==null?null:{sector,weather,night,mix:sat(mix)};
  this.wait=0;this.thunder=1.6;this.bird=1.3;this.ice=2;
  if(this.override)this.update(sector,weather,night,0)
 }
 // At 1.3s per time constant the mix moves 99% in six seconds.
 layer(id,amp,hz,depth=0,rate=.09,gust=.09,q){
  const b=this.beds[id],t=this.ctx.currentTime;
  if(id==='leaves'||id==='air'||id==='sand'||id==='bass'||id==='howl')amp*=this.windMix;
  b.level.gain.setTargetAtTime(amp,t,1.3);b.filter.frequency.setTargetAtTime(hz,t,1.3);
  b.sweep.gain.setTargetAtTime(depth,t,1.3);b.lfo.frequency.setTargetAtTime(rate,t,1.3);
  b.amount.gain.setTargetAtTime(gust,t,1.3);
  if(q!=null)b.filter.Q.setTargetAtTime(q,t,1.3)
 }
 pulse(id,hz,end,volume,duration,count=1,period=0,delay=0){
  if(!this.ctx)return;
  const {pitch,env}=this.effects[id],now=this.ctx.currentTime;
  for(let i=0;i<count;i++){
   const t=now+delay+i*period;
   pitch.setValueAtTime(hz,t);pitch.exponentialRampToValueAtTime(end,t+duration);
   env.setValueAtTime(.00001,t);env.linearRampToValueAtTime(volume,t+Math.min(.04,duration*.14));
   env.exponentialRampToValueAtTime(.00001,t+duration)
  }
 }
 triggerThunder(dry=false){
  this.pulse('roll',119,68,.32,5,1,0,.65);
  if(!dry)this.pulse('thunder',198,122,1.1,3.4,1,0,.48)
 }
 update(sectorId,weatherType,isNight,deltaTime){
  if(!this.ctx||this.ctx.state!=='running')return;
  const dt=Math.min(.25,Math.max(0,deltaTime||0));
  this.wait-=dt;this.bird-=dt;this.ice-=dt;this.insect-=dt;this.thunder-=dt;
  if(this.wait>0)return;
  this.wait=.1;
  const o=this.override,s=+(o?o.sector:sectorId),night=o?o.night:isNight;
  const w=String(o?o.weather:weatherType).toLowerCase().replace(/[-_ ]/g,'');
  const arctic=s===5,rock=s===7,forest=s===8?(o?o.mix:sat(this.hybridMix)):(s===1||s===0?1:0);
  const dry=s===8?1-forest:s===6?1:0;
  // Apply before the existing gain ramp. Do not mute the rumbles that
  // also feed the wind bus, or the separate rain, drone and wildlife buses.
  this.windMix=s===6?this.sector6Wind:1-(1-this.desertWind)*(rock?1:dry);
  const snow=w==='snowfall'||w==='snow',howl=arctic&&(w==='blizzard'||w==='freezingfog');
  const storm=s===9||w==='storm'||w==='distantstorm',sand=w==='sandstorm',wind=/wind|dust/.test(w);
  const wet=s!==9&&!arctic&&!rock&&(/rain|mist/.test(w)||storm);
  const rain=wet?(s===8?.44:storm?1.3:1):0;
  this.layer('leaves',forest*(storm?.51:wet?.17:.23),650,250,storm?.42:.084,storm?.47:.15);
  const summit=!o&&arctic?(this.exposure||0):0;
  this.layer('air',arctic?(howl?.068:snow?.012:.026)+summit*.041:0,howl?2400:5200-1450*summit);
  this.layer('sand',dry*(sand?.61:wind?.36:.044),2100,900,sand?.49:.16,sand?.57:.22);
  this.layer('bass',s===9?.205:howl?.41:sand?.52:storm?.14:snow?.09:.018,howl?175:sand?300:198,howl?75:55,.14,sand?.65:.26);
  this.layer('howl',s===9?.084:howl?.83:rock?(wind?.46:.27):summit>0?.22*summit+(snow?.14:0):snow?.14:sand?.42:0,howl?700:450,howl?400:200,.094,rock?.49:.28,howl?9:rock?4:1.6);
  // Rain tails from the valley should not cross the dry storm boundary.
  if(this.dryHollow!==(s===9)){
   this.dryHollow=s===9;
   this.rainGain.gain.setTargetAtTime(s===9?0:1,this.ctx.currentTime,.035)
  }
  this.layer('patter',rain*(.32+.2*dry),3150,370,.12,.035);
  this.layer('rainBed',rain*forest*.42,450,120,.11,.04);
  this.layer('drone',dry*(night?.018:.033),night?88:133);
  const t=this.ctx.currentTime,e=this.effects,song=wet||storm?0:forest;
  e.chirp.gate.setTargetAtTime(night?0:song*(o?1:this.daylight),t,1.3);
  e.cricket.gate.setTargetAtTime(night?song:0,t,1.3);
  e.ice.gate.setTargetAtTime(arctic&&!howl?1:0,t,1.3);
  e.roll.gate.setTargetAtTime(storm?1:0,t,1.3);e.thunder.gate.setTargetAtTime(storm&&!rock?1:0,t,1.3);
  if(song&&!night&&this.bird<=0){
   this.pulse('chirp',1980+this.random()*480,3600,.03,.22,2,.27);this.bird=7+this.random()*18
  }
  if(song&&night&&this.insect<=0){
   this.pulse('cricket',3880,4200,.011,.052,5,.068);this.insect=.85+this.random()*.65
  }
  if(arctic&&!howl&&this.ice<=0){
   this.pulse('ice',3200,540,.19,.16,2,.19);this.ice=8+this.random()*26
  }
  if(storm&&(!this.syncLightning||o)&&this.thunder<=0){
   this.triggerThunder(rock);this.thunder=14+this.random()*25
  }
 }
 dispose(){
  this.disarm();
  if(this.ctx){
   for(const n of this.sources)n.stop();
   this.guard.disconnect();if(this.owned)this.ctx.close();
   this.ctx=this.masterGain=null;this.effects={};this.beds={}
  }
 }
}
root.AudioWeatherEngine=AudioWeatherEngine
})(globalThis);
