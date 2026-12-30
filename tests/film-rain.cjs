// Exercise the real gate camera and precipitation passes without a GPU.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const read=file=>fs.readFileSync(require('node:path').join(__dirname,'../dist',file+'.js'),'utf8');
const weather=read('environment'),guardian=read('guardian'),film=read('guardian-film'),realm=read('realm');
let lines=0,rings=0,groundSamples=0,passes=0,horses=0;
const ctx={
 save(){},restore(){},beginPath(){},stroke(){},moveTo(){},
 lineTo(){lines++},ellipse(){rings++}
};
const sim=vm.createContext({
 ctx,pi:Math.PI,sin:Math.sin,imul:Math.imul,viewX:-293,viewS:109,U:1,V:0,W:1280,H:720,
 weatherManager:{total:12,rain:1,snow:0,dust:0,flash:0,windStrength:.2,
  windDirection:{x:1,s:0},channels:new Float64Array(10),weights:[],currentSector:1},
 timeManager:{isNight:false},mode:'play',guardianChapter:{busy:false},player:{},
 roomMix:0,woodsMix:0,caveMix:0,snowVillage:{inside:()=>false},
 sceneBudget:()=>2,projectEnv:()=>true,envPoint:{x:1,y:1,d:5,f:15},
 floorLevel:()=>{groundSamples++;return 0},isSea:()=>false,
 frameWorld(x,s,yaw,z){sim.U=Math.cos(yaw);sim.V=Math.sin(yaw);sim.viewX=x-z*sim.V;sim.viewS=s-z*sim.U},
 personalSteed(){},ridingHorse(){},drawParkedHorse(){horses++},
 presentWorld(){},gpu:{},cam:{y:1.5},saba:null,nightMix:0,coastMix:0,atmosphere(){},mireLights(){},
 winterWeather(){},crownWeather(){},drawFleet(){},drawLife(){},animateFigure(){passes++}
});
vm.runInContext(realm.slice(realm.indexOf('function weather()'),realm.indexOf('let fieldZoom='))+
 realm.slice(realm.indexOf('function characterPass('),realm.indexOf('const frameCast='))+
 weather.slice(weather.indexOf('const climateMotes='))+
 guardian.slice(guardian.indexOf(' function gateFrame('),guardian.indexOf(' return {river,gateFrame')),sim);
sim.drawLocalWeather();
assert(lines>0&&rings>0);
const before=[lines,rings,groundSamples];
// Saba's two-horses line. Try both edges of the transition, including a frozen clock.
for(const [mode,busy] of [['story',false],['story',true],['story',true],['play',true]]){
 sim.mode=mode;sim.guardianChapter.busy=busy;
 sim.gateFrame({kind:'gate',i:187,u:.52,hasHorse:true},1/30,{
  localPerson:()=>({beat:{},root:{visible:true}}),smooth:x=>x,talk(){},keep:(key,f)=>f()
 });
 assert.deepEqual([lines,rings,groundSamples],before,'No gameplay overlay on the conversation')
}
assert.equal(passes,12);assert.equal(horses,8);
sim.guardianChapter.busy=false;sim.weatherManager.total+=.01;sim.drawLocalWeather();
assert(lines>before[0]&&rings>before[1]&&groundSamples>before[2],'Refresh splashes after the shot');
assert.equal(sim.weatherManager.rain,1);

// Test the separate cinematic rain, including its depth and shelter rules.
const pool={};
let particles;
Object.assign(sim,{viewX:0,viewS:0,V:0,U:1,stage:1,paint:x=>x,rod(){},
 keep:(k,f)=>pool[k]??=f(),render:g=>particles=g.children,
 joint:()=>({children:[],add(o){this.children.push(o)},clone(){
  return {visible:true,position:{set(x,y,z){this.x=x;this.y=y;this.s=-z}}}
 }})
});
vm.runInContext(film.slice(film.indexOf(' function hash('),film.indexOf(' function noise2('))+
 film.slice(film.indexOf(' function storm('),film.indexOf(' function fire(')),sim);
sim.storm(3,false,0,7.28,{windowShot:true});
assert(particles.every(p=>p.position.s>4.6),'Tower rain must stay outdoors');
const heights=particles.map(p=>p.position.y);
sim.storm(3.04,false,0,7.28,{windowShot:true});
assert(particles.every((p,i)=>p.position.y!==heights[i]),'Drops should move with the film');
const x=-346.21,s=106.43,ground=3.8;
sim.viewX=x;sim.viewS=s-2;
let sheltered=0,visible=0;
for(let i=0;i<12;i++){
 sim.storm(i/30,false,x,s,{awningY:ground});
 for(const p of particles){
  const d=p.position;
  assert(d.y>=ground&&d.y<=ground+7);
  if(Math.abs(d.x-x)<2.38&&Math.abs(d.s-s-.35)<1.34&&d.y<ground+3.15){
   sheltered++;assert(!p.visible)
  }
  if(p.visible){visible++;assert(d.s-sim.viewS>1.55)}
 }
}
assert(sheltered>0&&visible>0);
sim.storm(1,true);
assert(particles.every(p=>p.visible),'No hidden rain particles reused for snow');
console.log('Gonio gate, gameplay re-entry, tower, market awning and cinematic snow passed');
