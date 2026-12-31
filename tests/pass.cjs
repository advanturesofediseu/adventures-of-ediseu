const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','realm','life','hunt','winter','navigation','cast','river-animals'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
landscape3()
const entry={x:-151,s:825};
for(const core of [false,true]){
 const tile=terrainPatch(core?-196:704,core?864:1536,16,16,4,core)
 const {occlusion,position}=tile.geometry.attributes
 assert.equal(position.count,occlusion.count)
 assert.ok(occlusion.array.every(v=>v>=0&&v<=.23))
}
for(const o of scenery)if(o.j<=2)assert.ok(Math.abs(rootLevel(o.x,o.s)-o.y)<1e-6)
let rise=0
for(let j=1;j<pilgrimWay.length;j++){
 const [x,s]=pilgrimWay[j-1],[u,v]=pilgrimWay[j]
 const a={x,s},b={x:u,s:v}
 assert.ok(freeLine(a,b,.78),'Trail clearance '+j)
 let last=floorLevel(x,s)
 const count=Math.ceil(Math.hypot(u-x,v-s)*4)
 for(let i=1;i<=count;i++){
  const X=x+(u-x)*i/count,S=s+(v-s)*i/count,y=floorLevel(X,S)
  rise=Math.max(rise,Math.abs(y-last))
  assert.ok(Math.abs(y-last)<.26,'Too steep '+X+' '+S)
  last=y
 }
}
console.info('biggest rise',rise, 'canyon',altitude(-196,868),floorLevel(-196,868))
assert.ok(pathRoute(entry,pilgrimPin).some(o=>o.x===-196))
assert.ok(floorLevel(-196,868)>altitude(-196,868)+7)
assert.ok(freeLine({x:-185,s:905},pilgrimPin,.78))
assert.equal(terrainSound({x:-196,s:868}),'wood')
assert.equal(terrainSound({x:-196,s:888}),'stone')
let draws=0
drawGeometry=m=>{draws++;assert(m.matrixWorld.elements.every(Number.isFinite))}
W=600;F=300;U=1;V=0;viewS=890;viewX=-175;now=0
drawPassWildlife();assert(passWolf&&draws)
viewS=827;viewX=-155;drawPassWildlife();assert(passEagle)
viewS=17;viewX=shoreX(17);drawPassWildlife();assert(shoreGull)
for(const o of structures)if(o.x< -155&&o.s>842)for(const m of o.g.children)if(m.geometry)assert(m.geometry.attributes.position.array.every(Number.isFinite),o.g.name)
`,ctx)
