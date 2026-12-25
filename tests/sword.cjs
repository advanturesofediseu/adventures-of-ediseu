const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','lines','figures','village','regions','realm','life','hunt','winter','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
// Mark every pixel outside the forehead swatch. Nothing from surrounding
// regions of the portrait should be sampled at the crown or the back seam.
const data=new Uint32Array(576*832),testTone=0xff788fcd
for(let y=31;y<49;y++)data.fill(testTone,y*576+264,y*576+302)
const atlas=ediseuSkin({data,w:576,h:832})
for(let y=0;y<atlas.h;y++){
 const start=y*atlas.w
 assert.equal(atlas.data[start],atlas.data[start+atlas.w-1])
 assert((atlas.data[start]&255)>146)
 if(y<22)for(let x=0;x<atlas.w;x++)assert((atlas.data[start+x]&255)>180)
}
const r=human('ediseu'),arm=r.arms[0],s=arm.sword,scabbard=r.weapon.sheath
assert.equal(r.head.plait.parent,r.head.beard)
assert(r.head.plait.getObjectByName('Beard clasp'))
assert.equal(r.head.plait.children.filter(c=>c.name==='Woven strand').length,2)
const sides=r.head.children.filter(c=>c.name==='Sideburn')
assert.equal(sides.length,2)
for(const side of sides){
 side.geometry.computeBoundingBox()
 const b=side.geometry.boundingBox
 assert(b.max.y>=.15&&b.min.y<.06&&b.min.z<.01)
 assert.equal(side.userData.ink.source,'ediseuBeard')
}
const chin=r.head.beard.getObjectByName('Chin beard')
chin.geometry.computeBoundingBox()
assert(chin.geometry.boundingBox.max.x>.095)
const pepper=beardAtlas({data,w:576,h:832})
assert(pepper.data.some(c=>(c&255)>105))
assert.deepEqual(pepper.data,beardAtlas({data,w:576,h:832}).data)
assert.equal(r.head.getObjectByName('Face').userData.ink.source,'ediseuSkin')
assert(!r.head.getObjectByName('Hair'))
let count=0;r.body.traverse(o=>{if(o.name==='Sword · hand forged')count++})
assert.equal(count,1)
const point=(o,y=0)=>new T.Vector3(0,y,0).applyMatrix4(o.matrixWorld)
function samplePose(p,t){
 pose(r,p,t);vaultPose(r,p);r.body.updateMatrixWorld(true)
 const progress=p.mounted?1:Math.max(p.stow??.64,p.swordBlend||0)
 assert.equal(s.parent,progress>=.49?scabbard:arm.hand)
 assert.equal(s.edge.visible,progress<.49)
 assert.equal(s.visible,!p.traverse)
 if(progress>=.27){
  const u=clamp((progress-.27)/.22,0,1),seat=.94-.79*u*u*(3-2*u)
  for(let y of [0,-.925]){
   assert(point(s,y).distanceTo(point(scabbard,seat+y))<1e-5,'blade deviated from sheath')
  }
  if(progress<=.49)assert(point(s).distanceTo(point(arm.hand))<1e-5)
 }
 return [point(s),point(s,-.925),point(arm.hand),point(arm.elbow)]
}
for(let side of [-1,1]){
 const p=actor('ediseu')
 p.stow=0;p.mountSide=side
 let prev
 for(let i=0;i<=600;i++){
  let q=1-Math.abs(300-i)/300,u=clamp((q-.38)/.62,0,1)
  p.swordBlend=q;p.mountBlend=u*u*(3-2*u);p.mounted=i===300
  if(p.mounted||!q){delete p.swordBlend;delete p.mountBlend}
  const pts=samplePose(p,i/300*1.28)
  if(prev)pts.forEach((v,k)=>assert(v.distanceTo(prev[k])<.04,'discontinuous weapon or arm pose'))
  prev=pts
 }
}
console.info('Scalp coverage, two-sided mount and draw, grip alignment and handoff passed')
world=new T.Scene();ready=true;createScenery();addRegions()
const base={region:2,x:pathX(10),s:10,mounted:false,camp:3,hp:100,found:[],potions:3,heading:0}
start(base);samplePose(player,now);assert.equal(s.parent,scabbard)
function tick(){update(1/60,false);samplePose(player,now)}
action('KeyE')
for(let i=0;i<600&&!player.mounted;i++)tick()
assert(player.mounted)
checkpoint();start(save);tick()
keys={KeyJ:true,KeyK:true,ShiftLeft:true,KeyW:true}
for(let i=0;i<40;i++)tick()
assert(!player.guard&&!player.attack&&player.mounted)
keys={};action('Space');assert(player.flight)
for(let i=0;i<100;i++)tick()
action('KeyE')
for(let i=0;i<90;i++)tick()
assert(!player.mounted&&!rideTransition&&!('swordBlend' in player))
action('KeyJ');assert(player.attack>0)
for(let i=0;i<12;i++)tick()
assert(s.edge.visible&&s.parent===arm.hand)
for(let i=0;i<190;i++)tick()
assert(s.edge.visible&&s.parent===arm.hand)
action('KeyJ')
for(let i=0;i<207;i++)tick()
assert(s.edge.visible&&s.parent===arm.hand)
for(let i=0;i<38;i++)tick()
assert.equal(s.parent,scabbard);assert(!s.edge.visible)
keys={KeyW:true,KeyK:true};for(let i=0;i<60;i++)tick()
assert.equal(s.parent,scabbard)
console.info('Horse call, mounted save, gallop, jump, dismount and on-foot attack passed')
`,ctx)
