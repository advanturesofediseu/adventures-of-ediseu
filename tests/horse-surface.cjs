const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','lines','figures','village','regions','realm','life','hunt','winter','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
;(async()=>{
 // Pose the actual GLBs and check the same skin palette used by the vertex shader.
 globalThis.drawGeometry=()=>{}
 for(const key of ['Onyx','Tusheti']){
  const c=horseSkins[key]=await readCast(key,bytes(key),async()=>({w:2,h:2,data:new Uint32Array(4).fill(0xff323130)}))
  const soles=[1,1,1,1];
  for(let n=0;n<c.pos.length;n+=3){
   const leg=(c.pos[n]>0?2:0)+(c.pos[n+2]>0?1:0);
   soles[leg]=Math.min(soles[leg],c.pos[n+1])
  }
  assert(soles.every(y=>Math.abs(y)<.006),'All four hooves must rest on the bind plane')
  // A split in the texture must not split the light across a horse's body.
  const seams=new Map()
  for(let i=0;i<c.pos.length;i+=3){
   const point=c.pos.subarray(i,i+3).join(',')
   const n=c.nor.subarray(i,i+3)
   assert(Math.abs(Math.hypot(...n)-1)<.001,'invalid coat normal')
   if(seams.has(point))assert.deepEqual(n,seams.get(point),'faceted seam')
   seams.set(point,n)
  }
  if(key==='Onyx'){
   const grey=ridingHorse(true,false,0xe1ebff)
   const coat=textures[grey.skin.chunks[0].info.source].data
   assert(coat.some(p=>(p&255)>220))
   assert(coat.every(p=>(p&255)<210||((p>>16)&255)>220),'grey highlights must not wrap')
   const tones={data:Uint32Array.from([0,30,80,255],v=>0xff000000+v*65793)}
   onyxFinish(tones)
   assert.equal(tones.data[0],0xff000000);assert.equal(tones.data[3],0xffffffff)
   assert((tones.data[2]&255)-(tones.data[1]&255)<25)
  }
  const horse=ridingHorse(key==='Tusheti')
  const originalUV=c.uv.slice()
  const surfaces=[0,2].map(tier=>{
   const p=castTier(horse.skin,tier)[0],idx=p.o.geometry.index.array
   const lengths=new Float32Array(idx.length)
   for(let i=0;i<idx.length;i++){
    const a=idx[i]*3,b=idx[i%3===2?i-2:i+1]*3,v=p.pos
    lengths[i]=Math.hypot(v[a]-v[b],v[a+1]-v[b+1],v[a+2]-v[b+2])
   }
   return {tier,p,idx,lengths,worst:0,peak:0}
  })
  for(const speed of [0,2.3,6.3,13.8,16,-1,-2])for(let frame=0;frame<16;frame++){
   const u=frame/15,rider=speed===-1?{flight:{u}}:speed===-2?{angle:0,x:0,s:0,rear:u*1.18}:null
   horsePose(horse,frame*pi/8,speed<0?12:speed,frame*.2,rider)
   horse.g.updateMatrixWorld(true);drawSteed(horse)
   for(const surface of surfaces){
    const {p,idx,lengths,tier}=surface
    if(!tier)softwareSkin(p,horse.skin.palette)
    const v=p.o.geometry.attributes.position.array
    for(let i=0;i<idx.length;i++){
     const a=idx[i]*3,b=idx[i%3===2?i-2:i+1]*3
     const length=Math.sqrt((v[a]-v[b])**2+(v[a+1]-v[b+1])**2+(v[a+2]-v[b+2])**2)
     surface.worst=Math.max(surface.worst,length-lengths[i])
     surface.peak=Math.max(surface.peak,length-3*lengths[i])
    }
   }
  }
  assert.deepEqual(c.uv,originalUV,'distant meshes must leave full detail UVs unchanged')
  for(const {tier,p,worst,peak} of surfaces){
   console.info(key,'tier',tier,'112 poses, maximum edge growth (m)',worst.toFixed(3),'over 3x (m)',peak.toFixed(3))
   assert(worst<.32&&peak<.02,'skin stretched across moving parts')
   const ink=p.o.userData.ink.source,uv=p.o.geometry.attributes.uv.array
   assert(uv.every(v=>v>=0&&v<=1))
   if(key==='Tusheti')assert.equal(ink,'tushetiCoat')
   if(tier)assert(textures[ink].h>=2,'bilinear filtering needs a second row')
  }
 }
})()
`,ctx)
