const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','tkashmafa','realm','life','hunt','winter','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;createScenery();addRegions()
const step=n=>{for(let t=0;t<n;t++)update(1/60,false)}
const base={region:2,camp:3,x:shoreX(325)+1,s:325,hp:100,mounted:false,heading:-pi/2,potions:4,found:[]}
function load(q={}){keys={};start({...base,...q})}
const elements=new Map(),getElement=document.getElementById
document.getElementById=id=>{
 if(!elements.has(id))elements.set(id,getElement(id))
 return elements.get(id)
}
let area=0
for(let s=LIMITS.minS;s<LIMITS.maxS;s+=2){
 for(let x=LIMITS.minX;x<LIMITS.maxX;x+=2)if(mireDepth(x,s)>0)area+=4
 assert(mireDepth(western(s),s)<0&&mireDepth(coastalRoad(s),s)<0)
}
const fraction=area/((LIMITS.maxX-LIMITS.minX)*(LIMITS.maxS-LIMITS.minS))
console.info("Area",fraction);assert(fraction>.049&&fraction<.051)
for(let x=-311;x<=-90;x++)assert(mireDepth(x,344)<0)
for(const q of stages.concat(stones))assert(mireDepth(q.x,q.s)<0)
const spot=landmarks.find(o=>o.id==='marsh')
assert(mireDepth(spot.x,spot.s)>20)
assert(clearPoint(spot.x,spot.s,.76,obstaclesNear(spot.x,spot.s,4)))
load({s:344,x:-207,hp:64})
// Isolate poison from spell hits throughout this exposure test.
player.immune=120
const lastDry=save
Object.assign(player,{x:spot.x,s:461})
step(1)
assert(!$('mireWarning').hidden&&$('mireClock').textContent==='15')
assert.equal(zone(),'Tkashmafa’s Mire')
step(899)
assert.equal(player.hp,64)
assert.equal(player.mireTime,15)
step(60)
assert(Math.abs(player.hp-63)<1e-7)
step(120)
assert(Math.abs(player.hp-61)<1e-7)
checkpoint();assert.equal(save,lastDry)
opts.ka=true;mireWarning(player)
assert.equal($('mireLabel').textContent,'დატოვე ნისლი')
player.s=344;step(1)
assert($('mireWarning').hidden&&player.mireTime===0)
const hp=player.hp
player.s=461;step(899);assert.equal(hp,player.hp)
update(.05,false)
assert(Math.abs(player.hp-hp+1/30)<1e-6)
let died=false;menu=m=>{died=m==='dead'}
player.hp=.5;step(30);assert(died&&player.hp===0)
load({s:461,x:-207,mounted:true});player.immune=120;step(960)
assert(player.mounted&&Math.abs(player.hp-99)<1e-6)
assert(mireTiles.length>100&&mireTiles.some(t=>t.pool))
let draws=0
gpu={queue(o){assert(o.matrixWorld.elements.every(Number.isFinite));draws++}}
W=760;H=450;F=405;viewX=-207;viewS=494;V=0;U=1;cam={y:6,hz:154};mireMix=1
drawMire()
assert(draws>10)
const mapContext=new Proxy({},{get:(o,k)=>o[k]||(()=>mapContext)})
ctx=mapContext
mireLights()
markMire(ctx,true,player)
assert(mireRows.length>145)
for(let [x,s,w] of mireRows)assert(mireDepth(x,s)>0&&mireDepth(x+w-2,s)>0)
console.info('Mire coverage',fraction,'draw calls',draws,'health, warning, safety, re-entry and defeat passed')
`,ctx)
