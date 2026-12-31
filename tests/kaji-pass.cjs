const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
let state=2356
const seeded=Object.create(Math)
seeded.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
const elements=new Map();const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math:seeded,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(id){if(!elements.has(id))elements.set(id,{classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}});return elements.get(id)}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','igloos','headwaters','KajiPass','caverns'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+read('campaign').slice(read('campaign').indexOf('function orbitPointer'),read('campaign').indexOf("addEventListener('pointermove'"))+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
const step=n=>{for(let t=0;t<n;t++)update(1/60,false)}
const base={region:2,camp:3,x:shoreX(325)+1,s:325,hp:100,mounted:false,heading:-pi/2,potions:4,found:[]}
function load(q={}){keys={};start({...base,...q})}
landscape3()
opts.sound=false
const P=kajiPass
const open=new Set(),todo=[[181,389]]
while(todo.length){
 const [x,s]=todo.pop(),k=x*1000+s
 if(open.has(k)||!caverns.at(x,s)||!pointOpen(x,s,.45)||caverns.water({x,s}))continue
 open.add(k);todo.push([x-1,s],[x+1,s],[x,s-1],[x,s+1])
}
console.log('Dry approach',open.size)
for(const [x,s] of [[173,390],[189,390],[157,430],[181,411],[183,407]])assert(open.has(x*1000+s),'dry path to '+x+'/'+s)
assert(freeLine({x:181,s:385},{x:181,s:395},.51))
for(let id=0;id<4;id++){
 const r=P.witch(id);r.body.updateMatrixWorld(true)
 let uv=false
 r.body.traverse(o=>{
  if(!o.isMesh)return
  assert(o.matrixWorld.elements.every(Number.isFinite))
  if(o.userData.ink.source==='kaji')uv=true
  for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite))
 })
 assert(uv)
 if(id===0)for(let i=0;i<60;i++){
  P.row(r,i*.136);r.body.updateMatrixWorld(true)
  const edge=new T.Vector3(1.709,-.998,0).normalize().applyQuaternion(r.paddle.quaternion)
  for(const hand of r.grips){
   const pos=hand.position.clone().applyQuaternion(hand.parent.quaternion).add(hand.parent.position)
   assert(pos.sub(r.paddle.position).cross(edge).length()<.001)
  }
 }
}
for(const r of P.routes){
 load({x:r.x,s:r.s+.4,camp:5,heading:Math.PI})
 assert(P.near(player)===r)
 combat=true;assert(!P.use(player));combat=false
 action('KeyE');assert(P.traveling);step(60)
 assert(!P.traveling);assert.equal(sector(player.x,player.s),r.x===189?3:9)
 assert(pointOpen(player.x,player.s,.47))
 assert(distance(saba,player)<3&&!saba.mounted)
 assert(!P.near(player))
 assert.equal(storage.get('game').x,player.x)
 Object.assign(player,{x:r.exit.x,s:r.exit.s})
 assert(P.near(player)===r.exit);assert(!P.use({...player,mounted:true}))
 assert(P.use(player));step(60);assert(!P.traveling&&P.hall(player))
 assert.equal(player.x,r.x);assert(pointOpen(player.x,player.s,.47))
 assert(!P.near(player)&&!saba.mounted&&distance(saba,player)<3)
 console.log('Round trip',r.en,'with Saba')
}
load({x:181.7,s:406.85,heading:Math.PI+.094,camp:0})
W=750;H=432;F=445;U=-1;V=0;viewX=183;viewS=410;let models=0
gpu={queue(o){if(o.userData.ink.source==='kaji')models++},begin(){}}
frameWorld(player.x,player.s,Math.PI,4,0,2.3,.61,.5)
assert(models>=3&&caveMix>.95)
console.log('Rendered the cave and three witches.')
`,ctx)
