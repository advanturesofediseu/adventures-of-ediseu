const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','realm','life','hunt','winter','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;createScenery();addRegions()
textures.slate=new Uint32Array(512*512).fill(0xff888888)
textures.mud=textures.grass=textures.slate
makeMountains()
assert.equal(seaTiles.length,1)
const shell=seaTiles[0].mesh.geometry
shell.computeBoundingBox()
assert(shell.boundingBox.min.x<LIMITS.minX-4000&&shell.boundingBox.max.z>4000&&shell.boundingBox.min.z< -5000)
const edges=new Map()
const left=-448,right=Math.max(...distant.map(o=>o.x+o.w/2))
const bottom=Math.min(...distant.map(o=>o.s-o.h/2)),top=Math.max(...distant.map(o=>o.s+o.h/2))
assert(right>=worldEdge.maxX+landReach&&top>=worldEdge.maxS+landReach&&bottom<=worldEdge.minS-landReach)
let count=0,area=0,joined=0
for(const tile of distant){
 const mesh=tile.mesh.geometry,pos=mesh.attributes.position,idx=mesh.index.array
 assert(tile.x>=368||tile.s>=1088||tile.s<=-96)
 let sum=0
 for(let f=0;f<idx.length;f+=3){
  const i=idx[f],j=idx[f+1],k=idx[f+2]
  const a=(pos.getZ(j)-pos.getZ(i))*(pos.getX(k)-pos.getX(i))-(pos.getZ(k)-pos.getZ(i))*(pos.getX(j)-pos.getX(i))
  assert(a>0,'folded triangle');sum+=a/2
 }
 assert(Math.abs(sum-tile.w*tile.h)<.01);area+=sum
 for(const i of new Set(idx)){
  const x=pos.getX(i),s=-pos.getZ(i),y=pos.getY(i)
  assert(Number.isFinite(y));count++
  if(Math.abs(tile.x-x)<tile.w/2&&Math.abs(tile.s-s)<tile.h/2)continue
  if(x===left)assert(y<seaY)
  const key=x+','+s
  const normal=new T.Vector3().fromBufferAttribute(mesh.attributes.normal,i)
  const e=edges.get(key)||{y,count:0,x,s,normal}
  assert(e.normal.distanceTo(normal)<1e-6,'shared rim normal')
  assert.equal(y,e.y,'shared edge height')
  e.count++;edges.set(key,e)
 }
}
assert.equal(area,(right-left)*(top-bottom)-816*1184)
assert(count>100000)
for(const {x,s,count,y} of edges.values()){
 if((x<=368&&(s===-96||s===1088))||(x===368&&s>=-96&&s<=1088)){
  assert(Math.abs(y-altitude(x,s))<.001);joined++;continue
 }
 if(x===left||x===right||s===bottom||s===top)continue
 assert(count===4||count===2,'continuous mountain rim at '+x+','+s)
}
assert.equal(joined,2*612+889)
for(let x=-416;x<=600;x+=.5)assert(Math.abs(altitude(x,1040)-altitude(x,1040.001))<.02,'northern join')
for(let s=-48;s<=1300;s+=.5)assert(Math.abs(altitude(304,s)-altitude(304.001,s))<.02,'eastern join')
console.info(count,'vertices,',joined,'junction samples, terrain area',area)
W=212;H=120;F=114;cam={y:1.55,hz:38,fog:0xffb5a792};darkness=0;coastMix=1
pixels=new Uint32Array(W*H);depth=new Float32Array(W*H);setHaze()
for(const s of [-47,330,1039])for(const angle of [-pi/2,-2.65,0,pi/2,pi]){
 V=sin(angle);U=cos(angle);viewX=worldEdge.minX;viewS=s
 pixels.fill(0);depth.fill(0);drawMountains()
 assert(depth.subarray(W*40).every(d=>d>0),'uncovered water or mountain base at '+s+' '+angle)
}
console.info('15 skyline views and',edges.size,'shared ridge samples passed')
`,ctx)
