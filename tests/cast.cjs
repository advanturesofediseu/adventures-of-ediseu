const fs=require('fs'),assert=require('assert'),vm=require('vm'),crypto=require('crypto')
process.chdir(require('path').resolve(__dirname,'../dist'))
const ctx={T:require(process.cwd()+'/three.js'),assert,Blob,TextDecoder,console,performance,
 read:file=>{const data=fs.readFileSync(file);console.info(file,crypto.createHash('sha256').update(data).digest('hex'));return data.buffer.slice(data.byteOffset,data.byteOffset+data.length)}}
vm.runInNewContext(['figures','village','cast','Amirani'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
const pi=Math.PI,cos=Math.cos,sin=Math.sin,clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),textures={},mode='play',gpu=null,seaSmooth=v=>v*v*(3-2*v);
(async()=>{
 for(let key in castFiles){
 let m=await readCast(key,read(castFiles[key]),async blob=>{assert.ok(blob.size>512);return {}})
 if(key==='badri'||key==='usupi'){
  assert.equal(m.bones.length,20)
  assert.equal(m.duration,4)
  let height=0
  for(const p of castTier(m,0)){
   assert(p.j.every(i=>i<m.bones.length))
   for(let i=0;i<p.w.length;i+=4)assert(Math.abs(p.w[i]+p.w[i+1]-1)<1e-5)
   for(let i=1;i<p.pos.length;i+=3)height=Math.max(height,p.pos[i])
  }
  assert(height>2.15&&height<2.25)
  assert(m.root.getObjectByName('Blink')&&m.root.getObjectByName('Jaw'))
  assert(m.chunks.some(c=>c.name===(key==='badri'?'11 | Ram':'12 | Lamellar')))
  continue
 }
 if(key==='Amirani'){
  assert.equal(m.bones.length,23);
  for(const i of [0,1,2,3,4,8,9,13,165]){
   const seals=amiraniStage.pose(m,{i,u:.85,total:3,mouth:.52,duration:10});
   assert.equal(seals,i===0||i>=9?3:0);
   assert(m.palette.every(Number.isFinite));
   assert(m.parts.some(({o})=>o.visible&&o.userData.section===1))
  }
  continue
 }
 assert.equal(m.bones.length,key==='stranger'?5:21)
 if(key!=='stranger'){
  const jaw=m.bones.find(b=>b.node.name==='Jaw').node
  assert(m.chunks[0].j.includes(20))
  const beat={turn:0,lean:0,nod:0,lift:0,reach:0,speech:1}
  castPose(m,{beat,royal:key==='King'},0)
  assert(jaw.rotation.x>.09)
  castPose(m,{},0);assert(Math.abs(jaw.rotation.x)<.00001)
 }
 if(key==='King'){
  assert.equal(castFiles.King,'Ediseu-King-V2.glb')
  assert.equal(m.duration,6)
  assert.equal(m.chunks.find(p=>p.name==='01 | Portrait').info.source,'cast/King/2')
  assert(m.root.getObjectByName('Jaw')&&m.root.getObjectByName('Arm.R'))
  const jointPos=name=>new T.Vector3().setFromMatrixPosition(m.bones.find(b=>b.node.name===name).node.matrixWorld)
  for(let t of [0,1.2,2.7]){
   castPose(m,{royal:true,gaze:.45,talking:1},t)
   assert(Math.abs(jointPos('Foot.L').y-jointPos('Foot.R').y)<.015)
   assert(jointPos('Foot.L').x-jointPos('Foot.R').x>.28)
   assert(jointPos('Shin.L').z-jointPos('Pelvis').z>.34)
   assert(jointPos('Head').y>jointPos('Pelvis').y+.55)
  }
 }
 if(key==='stranger'){
  assert.equal(m.duration,Math.fround(5.1))
  assert(m.bones.some(b=>b.node.name==='Jaw'))
  assert(m.chunks[0].j.includes(4))
  assert(m.chunks.some(p=>p.name==='Boar shield'))
  assert(m.chunks.some(p=>p.name==='Leaf spearhead'))
  assert(m.chunks.every(p=>p.uv.every(t=>t>=0&&t<=1)))
  castPose(m,{},0);const rest=m.palette.slice()
  castPose(m,{},1.41);assert.notDeepStrictEqual(rest,m.palette)
  for(const track of m.tracks)assert.deepStrictEqual(track.value.slice(0,4),track.value.slice(-4))
 }
 for(let tier=0;tier<=2;tier++){
 let parts=castTier(m,tier),tris=0
 for(let part of parts){
 let {o,pos,idx}=part;assert(o.geometry.index.array.every(i=>i<pos.length/3));tris+=o.geometry.index.count/3
 }
 if(key==='King'){
  castPose(m,{royal:true,gaze:0},1)
  for(const p of parts){
   softwareSkin(p,m.palette)
   const xyz=p.o.geometry.attributes.position.array
   assert(xyz.every(Number.isFinite))
   if(p.o.name==='Sole'){
    const sole=new T.Box3().setFromBufferAttribute(p.o.geometry.attributes.position)
    // Apply the same seated transform as drawCast, relative to the dais.
    const heel=.707+(sole.min.y-.96375)*1.035
    assert(Math.abs(heel-.109)<.02)
    assert(sole.min.z*1.035+.172>.46)
   }
  }
 }
 if(tier===0)assert.equal(tris,key==='King'?237346:key==='stranger'?52814:165326)
 let t=performance.now()
 for(let j=0;j<12;j++){
 castPose(m,{mounted:j>=6,phase:j,gait:j===0?0:4},j*.4)
 assert(m.palette.every(Number.isFinite))
 for(let part of parts)softwareSkin(part,m.palette)
 if(!j){
 let box=new T.Box3()
 for(let part of parts){let g=part.o.geometry;g.computeBoundingBox();box.union(g.boundingBox)}
 assert(box.max.y>1.8&&box.max.y<1.93&&Math.abs(box.min.y)<.06,JSON.stringify(box))
 }
 }
 console.info(key,tier,tris,((performance.now()-t)/12).toFixed(2),'ms')
 }
 }
})()`,ctx)
