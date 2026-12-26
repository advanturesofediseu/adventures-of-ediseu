// Measure stance, print registration, damping and the Web Audio mix at multiple frame rates.
require('./creature-scene.cjs')(`
{ const near={x:0,s:0};
const cat=villageCats.all[0],rig=villageCats.model(cat.id,false);
cat.x=cat.s=cat.yaw=cat.look=cat.time=cat.left=0;cat.timer=9;cat.restPose=true;
const rateTest=(hz)=>{
 catMotion.attach(cat,rig.root.scale.x/.011);const m=cat.motion,h=1/hz;
 let prints=0,walkY=0,hipY=0;
 function move(speed,duration,spin=0){
  for(let j=0;j<Math.round(duration*hz);j++){
   cat.yaw+=spin*h;cat.time+=h;
   cat.x+=sin(cat.yaw)*speed*h;cat.s-=cos(cat.yaw)*speed*h;
   const paw=m.paws[0],before=paw.planted,last=paw.s;
   catMotion.tick(cat,near,null,h,.3);
   if(speed===.72&&j>hz){
    if(paw.planted&&before)assert.equal(paw.s,last);
    if(paw.planted&&!before){assert.ok(Math.abs(paw.s-m.paws[1].printS)<.00001);prints++}
   }
   villageCats.pose(cat,rig);
   if(speed===.72&&j>hz){
    const head=rig.head.matrixWorld.elements[13];
    walkY=Math.max(walkY,Math.abs(head-cat.y-40*rig.root.scale.x));hipY=Math.max(hipY,Math.abs(rig.rump.position.y))
   }
   for(const n of m.tail)assert.ok(Number.isFinite(n.pitch+n.yaw)&&Math.abs(n.pitch)<2.3);
   for(const l of rig.legs)assert.ok(l.pad.matrixWorld.elements.every(Number.isFinite));
  }
 }
 move(.72,4);assert.ok(prints>=4);assert.ok(m.tail[0].pitch>.8&&hipY>.15&&walkY<.0035);
 move(2.1,1);assert.ok(m.trot>.98&&m.run<.05);
 move(4.3,1,1.9);assert.ok(m.run>.98&&m.neck>m.shoulders&&m.shoulders>m.hips);
 assert.ok(Math.abs(m.tail[0].pitch)<.2&&m.tail[5].yaw>.09);
 cat.prowling=true;move(.33,1.2);assert.ok(m.tail[0].pitch<-.6&&m.prowl>.99);
 cat.prowling=false;move(0,2);assert.ok(m.sit>.99&&m.purr>.99&&rig.gaze.scale.y<.5);
 return m.phase
};
const ref=rateTest(60);
for(const hz of [120,240])assert.ok(Math.abs(rateTest(hz)-ref)<.1);
let wave,src,level,pan,stopped;
const link={connect(){},disconnect(){}},param=()=>({setTargetAtTime(val,t,tau){this.value=val;assert.ok(tau>0)}});
ac={sampleRate:48000,currentTime:1,
 createBuffer(n,count){wave=new Float32Array(count);return {getChannelData:()=>wave}},
 createBufferSource(){return src={...link,playbackRate:{},start(){},stop(t){stopped=t}}},
 createGain(){return level={...link,gain:param()}},createStereoPanner(){return pan={...link,pan:param()}}};
begun=true;cat.x=.3;cat.s=0;cat.motion.breath=1;
catAudio.update(cat,near,.3);const loud=level.gain.value;
assert.ok(src.loop&&pan.pan.value>0&&loud>0&&loud<=catTuning.purrVolume);
let best=0,amp=0;
for(let f=10;f<=75;f++){
 let v=0;for(let i=0;i<wave.length;i++)v+=wave[i]*sin(2*pi*f*i/wave.length);
 if(v>amp){best=f;amp=v}
}
assert.equal(best,32);
cat.motion.breath=-1;catAudio.update(cat,near,.3);assert.ok(level.gain.value<loud*.7);
catAudio.update(cat,near,catTuning.purrDistance*.9);assert.ok(level.gain.value<loud*.08);
catAudio.update(cat,near,catTuning.purrDistance);assert.equal(level.gain.value,0);assert.ok(stopped>ac.currentTime);
console.info('Stance, gait transitions, head stabilization, six tail joints and purr envelope passed.')
}`)
