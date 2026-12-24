// Evaluate the live skeletons over complete strides, including both supports.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
process.chdir(require('node:path').resolve(__dirname,'../dist'))
const source=['figures','cast'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')
const env={T:require(process.cwd()+'/three.js'),Math,Blob,TextDecoder,console,assert,
 read:path=>{const b=fs.readFileSync(path);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}}
vm.runInNewContext(source+`
const {sin,cos,PI:pi}=Math,clamp=(a,b,c)=>Math.max(b,Math.min(c,a)),textures={},mode='play';
(async()=>{
 const m=await readCast('saba',read(castFiles.saba),async()=>({}));
 const hero=human('ediseu'),position=o=>new T.Vector3().setFromMatrixPosition(o.matrixWorld);
 const wrist=m.bones.find(b=>b.node.name==='Hand.L').node;
 for(const [name,build] of Object.entries(walkerBuild)){
  const actor3=actor(name),isHero=name==='ediseu';
  for(const speed of [1.16,2.06,3.25,5.55]){
   for(const grade of [null,{forward:.24,cross:.15},{forward:-.24,cross:-.15}]){
    const footsteps=[[],[]],hands=[],flight=[];
    let previous;
    for(let i=0;i<=120;i++){
     const phase=i*pi/60;
     Object.assign(actor3,{speed,gait:speed,phase,footSlope:grade});
     if(isHero){pose(hero,actor3,i/120);hero.body.updateMatrixWorld(true)}
     else castPose(m,actor3,i/120);
     const legs=isHero?hero.legs:m.legs;
     const boots=[];
     for(const [j,l] of legs.entries()){
      const side=j?1:-1,hip=position(l.hip),knee=position(l.knee),ankle=position(l.ankle);
      assert(ankle.x*side>.103&&knee.x*side>.073,name+' crossed the midline');
      assert(Math.abs(knee.distanceTo(hip)-build.upper)<.001);
      assert(Math.abs(knee.distanceTo(ankle)-build.lower)<.001);
      const mid=hip.clone().lerp(ankle,.5);
      assert((knee.x-mid.x)*side>-.009,name+' knee collapsed inward');
      assert(knee.z>mid.z+.012,name+' knee reversed');
      const q=l.ankle.getWorldQuaternion(new T.Quaternion()).multiply(l.bootRest.clone().invert());
      const ground=[-.076,.204].map(z=>{
       const v=new T.Vector3(0,-build.sole,z).applyQuaternion(q).add(ankle);
       return v.y*build.sy-(grade?build.sx*(v.x*grade.cross+(v.z+(isHero?0:.01))*grade.forward):0)
      });
      boots.push(Math.min(...ground));
      if(!grade&&speed===2.06){
       const t=(i/120+(j?0:.5))%1;
       if(t>.11&&t<.37)footsteps[j].push(ankle.z*build.sx+t*build.stride)
      }
     }
     if(!grade){
      assert(Math.min(...boots)>-.003,name+' sinking');
      if(Math.min(...boots)>.007)flight.push(i)
     }else if(speed===2.06)assert(Math.abs(Math.min(...boots))<.03,name+' slope error '+boots);
     if(speed===2.06&&i%60===0)hands.push(position(isHero?hero.arms[1].hand:wrist).z);
     const height=position(legs[0].hip).y;
     if(previous!=null&&speed===2.06)assert(Math.abs(height-previous)<.017,name+' unstable pelvis');
     previous=height
    }
    if(!grade&&speed<=2.06)assert.equal(flight.length,0,name+' airborne during walk');
    if(!grade&&speed===5.55)assert(flight.length>10);
    if(!grade&&speed===2.06){
     for(const points of footsteps)assert(points.length>20&&Math.max(...points)-Math.min(...points)<.002,name+' foot slide');
     assert(hands[0]<hands[1]&&hands[2]<hands[1],name+' arm swing')
    }
   }
  }
  for(const fps of [30,60,120]){
   const a=Object.assign(actor(name),{speed:2.06,walkSpeed:2.06});
   for(let i=0;i<fps;i++){
    advanceWalk(a,2.06/fps,1/fps);
    for(const forward of [0,.24,-.24]){
     a.phase=a.walkPhase;a.gait=a.walkSpeed;a.footSlope={forward,cross:forward*.45};
     const {drop,feet}=walkCycle(a,build);
     assert(Number.isFinite(drop)&&drop<.17);
     assert(feet[1].x>0&&feet[0].x<0);
    }
   }
   assert(Math.abs(a.walkPhase-2*pi*(2.06/build.stride-1))<1e-5);
   a.speed=0;for(let i=0;i<fps;i++)advanceWalk(a,0,1/fps);
   assert(a.walkSpeed<.001);a.mounted=true;advanceWalk(a,.3,.03);assert.equal(a.walkPhase,null)
  }
  console.info(name,'joint alignment, uphill and downhill support, foot planting, opposed arms, cadence and sprint passed')
 }
})()
`,env).catch(error=>{console.error(error);process.exitCode=1})
