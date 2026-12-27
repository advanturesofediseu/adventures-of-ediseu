const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm')
process.chdir(require('path').resolve(__dirname,'../dist'))
const ctx={T:require(process.cwd()+'/three.js'),assert,Blob,TextDecoder,console,performance,files:fs.readdirSync('citizens'),
 read:file=>{const b=fs.readFileSync('citizens/'+file);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}}
vm.runInNewContext(['figures','village','cast','hunt'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
const pi=Math.PI,cos=Math.cos,sin=Math.sin,clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),textures={};
 const mode='play',player={},floorLevel=()=>65;
 let now=0,gpu=null,geometry=0,auras=0;
 function drawGeometry(o){assert(o.matrixWorld.elements.every(Number.isFinite));geometry++}
 function drawTree(g){assert(g.matrixWorld.elements.every(Number.isFinite));if(g.name==='Sun dust')auras++}
(async()=>{
 assert.equal(files.length,11)
 let totals=[0,0,0],original=0
 for(let file of files){
 let m=await readCast(file.slice(0,-4),read(file),async blob=>{assert.ok(blob.size>512);return {}})
 original+=m.chunks.length
 for(let tier=0;tier<3;tier++){
 let parts=castTier(m,tier);assert.equal(parts.length,2)
 for(let p of parts){
 let g=p.o.geometry;assert.ok(g.index.array.every(i=>i<g.attributes.position.count))
 totals[tier]+=g.index.count/3
 for(let i=0;i<p.w.length;i+=4)assert.ok(Math.abs(p.w[i]+p.w[i+1]-1)<.0001)
 }
 for(let i=0;i<8;i++){
 residentPose({gait:1,odometer:i*.17,talking:1},m,i*.2)
 for(let p of parts){
 softwareSkin(p,m.palette)
 assert.ok(p.o.geometry.attributes.position.array.every(Number.isFinite))
 }
 }
 }
 // Exercise the full resident pass, including optional effects. A stale
 // distance variable in Dali's aura once aborted the whole scene here.
 localModels.set(m.key,m);
 for(gpu of [null,{}]){
  for(const highlander of [false,true]){
   const actor={model:m.key,x:highlander?-85:9,s:highlander?889:414,highlander,
    variant:highlander?(m.key==='Priestess'?2:1):0,angle:0,speed:1};
   for(const metres of [55,26,18,17.99,6,19,35]){
    now+=.1;geometry=auras=0;
    drawResident(actor,1/60,metres*metres);
    assert.equal(geometry,2);
    assert.equal(auras,+(m.key==='Dali'&&metres<18));
   }
  }
 }
 console.info(m.key,m.height.toFixed(2),'m')
 }
 assert.ok(totals[2]<totals[0]);console.info('Triangles by tier',totals,'Material batches',original,'to',files.length*2)
})()`,ctx)
