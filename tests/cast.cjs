const fs=require('fs'),assert=require('assert'),vm=require('vm'),crypto=require('crypto')
process.chdir(require('path').resolve(__dirname,'../dist'))
const ctx={T:require(process.cwd()+'/three.js'),assert,Blob,TextDecoder,console,performance,
 read:file=>{const data=fs.readFileSync(file);console.info(file,crypto.createHash('sha256').update(data).digest('hex'));return data.buffer.slice(data.byteOffset,data.byteOffset+data.length)}}
vm.runInNewContext(['figures','village','cast'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
const pi=Math.PI,cos=Math.cos,sin=Math.sin,clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),textures={},mode='play';
(async()=>{
 for(let key in castFiles){
 let m=await readCast(key,read(castFiles[key]),async blob=>{assert.ok(blob.size>512);return {}})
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
  const jointPos=name=>new T.Vector3().setFromMatrixPosition(m.bones.find(b=>b.node.name===name).node.matrixWorld)
  for(let t of [0,1.2,2.7]){
   castPose(m,{royal:true,gaze:.45,talking:1},t)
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
 if(tier===0)assert.equal(tris,key==='King'?162032:key==='stranger'?52814:165326)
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
