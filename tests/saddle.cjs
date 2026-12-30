// Use the actual game rigs and track both boots in saddle coordinates.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
process.chdir(require('node:path').resolve(__dirname,'../dist'))
const source=['figures','cast','eagle'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')
const env={roomMix:0,caveMix:0,T:require(process.cwd()+'/three.js'),Blob,TextDecoder,console,assert,
 read:path=>{const b=fs.readFileSync(path);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}}
vm.runInNewContext(source+`
const {sin,cos,PI:pi}=Math,clamp=(a,b,c)=>Math.max(b,Math.min(c,a)),textures={},mode='play',gallopSpeed=13.8;
let player,combat=false,now=0,gpu=true,W=1600,F=900;
function seaSmooth(x){x=clamp(x,0,1);return x*x*(3-2*x)}
const viewX=0,viewS=-4;
function locationOf(a){return {x:a.x-viewX,s:a.s-viewS}}
function floorLevel(){return 0}
function ediseuHeight(){return 0}
function personalSteed(){return mount(false)}
function ridingHorse(){return mount(true)}
function drawTree(){}
function vaultPose(){}
function drawGeometry(){}
function drawSteed(){}
;(async()=>{
 const m=castModels.saba=await readCast('saba',read(castFiles.saba),async()=>({}));
 const chunk=castTier(m,0)[0],attrs=chunk.o.geometry.attributes;
 assert.equal(attrs.position.array,chunk.pos);
 assert.equal(attrs.normal.array,chunk.nor);
 const memory=castTier(m,0).reduce((n,p)=>n+p.pos.byteLength+p.nor.byteLength,0);
 console.info('Saba tier 0 avoids',memory,'bytes of software buffers on WebGL');
 for(const name of ['ediseu','saba']){
  const a=player={...actor(name),mounted:true,x:0,s:1,speed:6.3,gait:6.3,ridePhase:0};
  let maxRise=0,maxStep=0,lastLean=0,minKnee=1,maxSlip=0;
  for(let i=0;i<180;i++){
   const speed=a.speed=6.3+clamp(Math.min((i-30)/32,(147-i)/32),0,1)*7.5;
   a.ridePhase+=2*pi*speed/60/horseStride(speed);
   a.bank=.065*sin(i*.052);now=i/60;
   animateFigure(a,1/60);
   const hero=name==='ediseu',r=hero?rigs.get(a):m;
   const inv=r.mount.spine.matrixWorld.clone().invert();
   if(!hero)inv.multiply(r.pose.matrixWorld);
   const point=o=>new T.Vector3().setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv);
   maxRise=Math.max(maxRise,r.ride.rise);
   if(i)maxStep=Math.max(maxStep,Math.abs(lastLean-r.ride.lean));
   lastLean=r.ride.lean;
   for(const [k,leg] of r.legs.entries()){
    const s=k?1:-1,boot=point(leg.ankle);
    maxSlip=Math.max(maxSlip,Math.abs(boot.x-.473*s),Math.abs(boot.z-.047));
    minKnee=Math.min(minKnee,s*point(leg.knee).x);
    assert(s*boot.x>.385,'feet crossed the barrel at '+i);
   }
  }
  console.info(name,{maxStep,maxRise,minKnee,maxSlip});
  assert(minKnee>.30&&maxSlip<.082);
  assert(maxRise>.068&&maxRise<.08&&maxStep<.024);
 }
 const original=chunk.pos.slice();
 softwareSkin(chunk,m.palette);
 assert.notEqual(attrs.position.array,chunk.pos);
 assert.deepEqual(chunk.pos,original);
 for(const side of [-1,1])for(const front of [-1,1]){
  const angle=v=>horseLegOffset(v,side,front);
  assert(Math.abs(angle(13.8)-angle(6.3))<=.265*2*pi);
  for(const v of [6.3,13.8])assert(Math.abs(angle(v+.001)-angle(v-.001))<1e-6)
 }
})()
`,env)
