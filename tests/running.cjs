// Regression coverage for stride transitions and the animated wool mesh.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
process.chdir(require('node:path').resolve(__dirname,'../dist'))
const source=['figures','cast','eagle'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')
const env={T:require(process.cwd()+'/three.js'),Math,Blob,TextDecoder,console,assert,
 read:path=>{const b=fs.readFileSync(path);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}}
vm.runInNewContext(source+`
const {sin,cos,PI:pi}=Math,clamp=(a,b,c)=>Math.max(b,Math.min(c,a)),textures={},mode='play',gallopSpeed=13.8;
function seaSmooth(x){x=clamp(x,0,1);return x*x*(3-2*x)}
;(async()=>{
 const m=await readCast('saba',read(castFiles.saba),async()=>({})),hero=human('ediseu');
 const wrist=m.bones.find(b=>b.node.name==='Hand.L').node;
 for(const [name,build] of Object.entries(walkerBuild)){
  const isHero=name==='ediseu';
  const a={...actor(name),speed:5.55,gait:5.55},hands=[];
  for(let i=0;i<=60;i++){
   a.phase=i*pi/30;
   if(isHero){pose(hero,a,i/60);hero.body.updateMatrixWorld(true)}
   else castPose(m,a,i/60);
   const leg=(isHero?hero.legs:m.legs)[1];
   const pos=o=>new T.Vector3().setFromMatrixPosition(o.matrixWorld);
   const up=pos(leg.hip).sub(pos(leg.knee)),down=pos(leg.knee).sub(pos(leg.ankle));
   const bend=up.angleTo(down);
   assert(bend>.36&&bend<2.35,name+' locked or overfolded the knee');
   if(i%30===0)hands.push(pos(isHero?hero.arms[1].hand:wrist).z)
  }
  assert(hands[1]-Math.max(hands[0],hands[2])>.5,name+' lost arm drive');
  for(const fps of [30,60,120]){
   if(isHero){const test={};for(let j=0;j<fps*2;j++)runningPace(test,true,1/fps);assert(Math.abs(runningPace(test,true,1/fps)-6.66)<.001)}
   const dt=1/fps;
   for(let j=0;j<12;j++){
    const p={...actor(name),phase:j*pi/6,walkSpeed:2.06,speed:2.06};
    let distance=0,last=0,beats=0,maxRun=0,plant=[null,null];
    for(let i=0;i<fps*3;i++){
     const t=i*dt,press=t>=.1&&t<1.12||t>1.72&&t<1.94||t>2.04&&t<2.1;
     p.speed=isHero?runningPace(p,press,dt):clamp(press?5.55:2.06,p.speed-9*dt,p.speed+4.4*dt);
     assert(p.speed>=2.059&&p.speed<=(isHero?6.661:5.551));
     const old=p.phase;
     distance+=p.speed*dt;
     if(advanceWalk(p,p.speed*dt,dt))beats++;
     p.phase=p.walkPhase;p.gait=p.walkSpeed;
     const c=walkCycle(p,build);
     const diff=(p.phase-old+2*pi)%(2*pi);
     assert(diff>0&&diff<15*dt,'cadence discontinuity');
     assert(Math.abs(c.run-last)<5.65*dt,'abrupt run blend');last=c.run;maxRun=Math.max(maxRun,last);
     for(let k=0;k<2;k++){
      const f=c.feet[k],pivot=f.pitch<0?-.076:.204;
      const height=f.y-build.sole*cos(f.pitch)-pivot*sin(f.pitch);
      if(height>1e-8){plant[k]=null;continue}
      const patch=distance+build.sx*(f.z-build.sole*sin(f.pitch)+pivot*(cos(f.pitch)-1));
      plant[k]??=patch;
      assert(Math.abs(patch-plant[k])<.012,name+' boot slid at '+fps+' Hz')
     }
    }
    assert(maxRun>.98&&last<.01&&beats>=7&&beats<=12);
    p.speed=0;
    for(let i=0;i<fps;i++)advanceWalk(p,0,dt);
    assert(!p.bootContacts&&p.walkSpeed<.001)
   }
  }
  console.info(name,'run cycle, knees, arm drive, speed reversals and planted boots passed')
 }
 const rig=human('ediseu'),cloth=rig.cloak.geometry.attributes.position;
 const a=actor('ediseu'),seam=rig.base.slice(0,39*6);
 let clock=0;
 function sample(speed,mounted,wing,bank=0,frames=90){
  a.mounted=mounted;a.speed=a.gait=wing?0:speed;
  let rear=0,high=0,low=1,peak=-2;
  for(let i=0;i<frames;i++){
   clock+=1/60;
   a.phase=(clock*speed*2*pi/(mounted?horseStride(speed):walkStride(walkerBuild.ediseu,speed)))%(2*pi);
   a.eagle=wing?{stage:'soar',lift:1,bank,phase:7*clock,clock,speed}:null;
   pose(rig,a,clock);
   if(wing)carriedPose(rig,a.eagle);
   settleRidingCloak(rig,a,0);
   rig.body.updateMatrixWorld(true);
   assert.deepEqual(cloth.array.subarray(0,seam.length),seam);
   const shoulder=new T.Vector3(0,.52,-.15).applyMatrix4(rig.torso.matrixWorld);
   const point=i=>new T.Vector3().fromBufferAttribute(cloth,i).applyMatrix4(rig.cloak.matrixWorld).sub(shoulder);
   let length=0,last=point(19);
   for(let row=1;row<=28;row++){
    const p=point(row*39+19);
    length+=p.distanceTo(last);last=p
   }
   assert(length>1.25&&length<1.51,'stretch in embroidered panel');
   if(i<frames-30)continue;
   assert(last.y<-.21&&last.z<-.22,'hem blew over the shoulder');
   rear+=last.z/30;high+=last.y/30;low=Math.min(low,last.y);peak=Math.max(peak,last.y)
  }
  return {rear,high,range:peak-low}
 }
 const rest=sample(0,false,false),walking=sample(2.06,false,false),run=sample(5.55,false,false);
 assert(run.rear<walking.rear-.25&&run.high>walking.high+.14&&run.range>.024);
 const trot=sample(6.3,true,false),gallop=sample(13.8,true,false);
 assert(gallop.high>trot.high+.045&&gallop.range>.05);
 const hover=sample(0,false,true),soar=sample(41.4,false,true),fast=sample(82.8,false,true);
 assert(soar.rear<hover.rear-.28&&fast.high>soar.high+.09);
 sample(82.8,false,true,.4,60);assert(rig.clothState.side<-.15);
 sample(82.8,false,true,-.4,60);assert(rig.clothState.side>.15);
 const landing=sample(0,false,false);
 assert(Math.abs(rest.high-landing.high)<.035&&Math.abs(rig.clothState.side)<.01);
 console.info('Cowl, panel length, footfall, trot, gallop, eagle speed, banking and settling passed')
})()
`,env).catch(error=>{console.error(error);process.exitCode=1})
