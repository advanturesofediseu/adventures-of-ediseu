// Validate the WebGL submission contract without requiring hardware acceleration.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(require('node:path').join(__dirname,'../dist/'+name+'.js'),'utf8')
const traces=[],state={}
const gl=new Proxy({
 getUniformLocation:(_,name)=>name,
 uniform1f:(name,v)=>{state[name]=v},
 uniform1i:(name,v)=>{state[name]=v},
 uniformMatrix4fv:(name,transpose,a,offset,size)=>{
  if(name==='singleModel'){assert.equal(size,16);state.matrix=a.slice(offset,offset+size)}
 },
 bufferData:(target,a,usage,start,n)=>{
  if(usage==='STREAM_DRAW'&&n)traces.push(['stream',...a.slice(start,start+n)])
 },
 drawElements:()=>{assert.equal(state.instanced,0);traces.push(['solo',...state.matrix])},
 drawElementsInstanced:(type,n,k,start,count)=>{assert.equal(state.instanced,1);traces.push(['group',count])}
},{get:(o,k)=>o[k]??(k===k.toUpperCase()?k:()=>true)})
const scene={
 console,document:{createElement:()=>({getContext:()=>gl,addEventListener(){}})},
 screenCanvas:{before(){},style:{}},ctx:{clearRect(){}},rootHeights:null,
 W:240,H:120,F:120,viewS:0,viewX:0,U:1,V:0,cam:{y:1,hz:60,fog:0},
 darkness:0,mireMix:0,now:0,stageFade:0,auroraStrength:()=>0,projectSkyBody:()=>null,
 meteors:()=>[],mode:'test',textures:new Proxy({},{get:()=>new Uint32Array(1)})
}
const renderer=vm.runInNewContext(read('gpu')+';initGPU();gpu',scene)
const geometry=()=>({attributes:{position:{},normal:{},uv:{}},userData:{},index:{array:new Uint16Array(3),count:3}})
const a=geometry(),b=geometry()
function submit(g,x,fade=0){
 renderer.queue({geometry:g,userData:{ink:{source:'solid',tint:0xffffff},blend:fade},
  matrixWorld:{elements:[1,0,0,0,0,1,0,0,0,0,1,0,x,0,0,1]}},false,0)
}
renderer.begin(0);submit(a,3);submit(b,7,.5);submit(a,5);renderer.flush()
assert.equal(state.aoStrength,1);scene.opts={ao:false}
assert.deepEqual(traces.map(t=>t[0]),['stream','group','solo'])
assert.equal(traces[0][13],3);assert.equal(traces[0][29],5)
assert.equal(traces[1][1],2);assert.equal(traces[2][4],.5);assert.equal(traces[2][13],7)
traces.length=0
renderer.begin(0);submit(a,9);renderer.flush()
assert.equal(state.aoStrength,0);scene.opts.ao=true
assert.equal(traces.length,1);assert.equal(traces[0][0],'solo');assert.equal(traces[0][13],9)
assert.equal(traces[0][4],0)
const depth=new Float32Array(240*120)
const hidden=vm.runInNewContext(read('raster')+';sceneryHidden',{...scene,depth})
const g=geometry(),m=[1,0,0,0,0,1,0,0,0,0,1,0,0,1,-10,1]
g.computeBoundingBox=()=>{g.boundingBox={min:{x:-1,y:-1,z:-1},max:{x:1,y:1,z:1}}}
assert(!hidden(g,m));depth.fill(.2);assert(hidden(g,m))
depth[60*240+120]=0;assert(!hidden(g,m))
m[14]=-.3;assert(!hidden(g,m));m[14]=3;assert(hidden(g,m))
console.info('Passed renderer batch reuse, single/multiple draw selection, fade and depth bounds')

const ranges=[]
gl.getExtension=name=>name==='WEBGL_multi_draw'?{
 multiDrawElementsWEBGL(mode,counts,start,type,offsets,first,n){
  ranges.push([Array.from(counts.slice(start,start+n)),Array.from(offsets.slice(first,first+n))])
 }
}:null
const aoOffsets=[]
gl.bufferSubData=(target,offset,data)=>{
 if(target==='ARRAY_BUFFER'&&data.length===3)aoOffsets.push(offset)
}
const terrain=vm.runInNewContext(read('gpu')+';initGPU();gpu',{...scene})
function patch(z){
 const g=geometry()
 for(const [k,a] of Object.entries(g.attributes)){
  a.itemSize=k==='uv'?2:3;a.count=3;a.array=new Float32Array(3*a.itemSize)
 }
 g.index.array.set([0,1,2])
 g.computeBoundingBox=()=>{g.boundingBox={min:{x:-1,y:0,z},max:{x:1,y:1,z:z+1}}}
 return {geometry:g,name:'Terrain',userData:{ink:{source:'ground',tint:0xffffff}}}
}
const tiles=[patch(-10),patch(-12),patch(-15),patch(10)]
for(const t of [tiles[0],tiles[2]])t.geometry.attributes.occlusion={array:new Float32Array([0,.19,0]),itemSize:1,count:3}
function draw(visible){terrain.begin(0);for(const o of visible)terrain.queue(o,false,0);terrain.flush()}
draw(tiles);draw([tiles[1]]);draw([tiles[0],tiles[2]]);draw([tiles[3]])
assert.deepEqual(aoOffsets,[0,24],'static pages must preserve AO offsets across tiles without AO')
assert.deepEqual(ranges,[[[9],[0]],[[3],[6]],[[3,3],[0,12]]])
// Interleaved architecture materials share a VAO, never a draw state.
const houses=[patch(-10),patch(-12),patch(-15),patch(-17)];
for(const [i,o] of houses.entries()){
 o.userData.staticArchitecture=true;
 o.userData.ink={source:'solid',tint:i===1?0xabc123:0xffffff};
}
ranges.length=0;draw(houses);draw([houses[1],houses[3]]);
assert.deepEqual(ranges,[[[3,6],[0,12]],[[3],[6]],[[3],[6]],[[3],[18]]]);
const tree={children:[{geometry:a,userData:{ink:{source:'solid',tint:0xffffff},planted:true}}]}
traces.length=0;terrain.begin(0)
terrain.plant(tree,m,.25);terrain.plant(tree,m,.75);terrain.flush()
assert.equal(traces[0][4],.25);assert.equal(traces[0][20],.75)
assert.deepEqual(traces[1],['group',2])
console.info('Passed visible ranges, merged patches, skipped terrain and foliage fades')

const T=require('../dist/three.js')
const village=read("village")
const wind=vm.runInNewContext(village.slice(village.indexOf("function treeWind("),village.indexOf("function drawPlant("))+";treeWind",{sin:Math.sin,cos:Math.cos})
const o={x:120.5,y:1.2,s:-90,rot:1234.5,h:15}
for(let t=0;t<100;t+=.5){
 const actual=new Float32Array(16)
 wind(o,actual,t)
 const ref=new T.Matrix4().makeRotationFromEuler(new T.Euler(.002*Math.sin(t*.85+o.s),o.rot,.0025*Math.sin(t*.61+o.x)))
 ref.scale(new T.Vector3(o.h,o.h,o.h));ref.setPosition(o.x,o.y,-o.s)
 assert.deepEqual(actual,new Float32Array(ref.elements))
}
console.info('Passed 200 wind poses against Three.js')

// A long visit to one biome must allow an unused atlas to leave GPU
// memory, while preserving the four landscape slots and the visible map.
let uploads=0,deletes=0,bindings=0
gl.createTexture=()=>({})
gl.texImage2D=()=>{uploads++}
gl.deleteTexture=()=>{deletes++}
gl.bindTexture=()=>{bindings++}
const tiny={w:1,h:1,data:new Uint32Array([0xffffffff])}
const maps={mud:tiny,leaves:tiny,slate:tiny,grass:tiny,
 old:{...tiny,w:4096,h:4096},current:{...tiny,w:4096,h:4096}}
const tracked=vm.runInNewContext(read('gpu')+';initGPU();gpu',{...scene,navigator:{deviceMemory:4},textures:maps})
const solid=geometry()
function frame(source){
 tracked.begin(0)
 tracked.queue({geometry:solid,matrixWorld:{elements:m},userData:{ink:{source,tint:0xffffff}}},false,0)
 tracked.flush()
}
frame('old');const one=tracked.textureBytes
frame('current');const both=tracked.textureBytes
assert(both>128*1024*1024&&one<128*1024*1024)
const count=uploads,bound=bindings
for(let i=0;i<310;i++)frame('current')
assert.equal(bindings-bound,310)
assert.equal(uploads,count)
assert.equal(deletes,1)
assert.equal(tracked.textureBytes,one)
frame('old')
assert.equal(uploads,count+1)
assert.equal(tracked.textureBytes,both)
console.info('Passed landscape binding reuse, mip accounting, cold eviction and re-upload')

const fireCalls=[]
gl.depthMask=v=>fireCalls.push(v)
gl.drawArraysInstanced=(mode,start,n,count)=>fireCalls.push([mode,n,count])
renderer.fireSprite(50,50,10,15,6,0xffffff,.5)
renderer.fireSprite(51,48,3,6,6,0xff8800,.8,1)
renderer.flushFire()
renderer.flushFire()
assert.deepEqual(fireCalls,[false,['TRIANGLE_STRIP',4,2],true])
assert.equal(traces.at(-1)[9],6)
console.info('Passed batched fire submission and depth write restoration')

// Mountain submissions must never merge with the opaque valley page.
const order=[]
gl.drawArrays=()=>order.push('sky')
gl.multiDrawElementsWEBGL=undefined
gl.getExtension=()=>({multiDrawElementsWEBGL(t,count,first,k,offset,j,n){
 order.push([...count.slice(first,first+n)])
}})
const pages=vm.runInNewContext(read('gpu')+';initGPU();gpu',{...scene})
const ridge=[patch(-21),patch(-31)]
for(const m of ridge)m.userData.ink.source='mountain'
const wall=patch(14)
wall.userData={ink:{source:'slate',tint:0xffffff},staticArchitecture:true,cullRigid:true}
pages.begin(0)
for(const m of [ridge[0],patch(-40),wall,ridge[1]])pages.queue(m,false,0)
pages.flush()
assert.deepEqual(order,[[3],'sky',[6]])
console.info('Opaque and blended pages, offscreen rigid wall and sky ordering passed')
