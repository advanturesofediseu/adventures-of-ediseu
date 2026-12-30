const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
let state=2356
const seeded=Object.create(Math)
seeded.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
const elements=new Map();const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math:seeded,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(id){if(!elements.has(id))elements.set(id,{classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}});return elements.get(id)}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+read('campaign').slice(read('campaign').indexOf('function orbitPointer'),read('campaign').indexOf("addEventListener('pointermove'"))+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
const step=n=>{for(let t=0;t<n;t++)update(1/60,false)}
const base={region:2,camp:3,x:shoreX(325)+1,s:325,hp:100,mounted:false,heading:-pi/2,potions:4,found:[]}
function load(q={}){keys={};start({...base,...q})}
// Reuse the open stretch before the mountain gate for a full stamina bar.
for(const fps of [60,30]){
 load({x:pathX(4),s:4,heading:0,camp:14,mounted:true})
 if(fps===30){stickY=1;touchControls={sprinting:true,reset(){}}}
 else keys={KeyW:true,ShiftLeft:true}
 let gallop=0,offset=0,maxDistance=0
 for(let i=0;i<85*fps&&!player.tired;i++){
  if(player.s>260){
   const dx=pathX(4)-player.x,ds=4-player.s
   for(const a of [player,saba]){a.x+=dx;a.s+=ds}
  }
  heading=Math.atan2(pathX(player.s+6)-player.x,6)
  update(1/fps,false)
  if(player.speed>7)gallop++
  offset=Math.max(offset,Math.abs(saba.roam?.offset||0))
  maxDistance=Math.max(maxDistance,distance(player,saba))
  if(i===fps*30-1)assert(player.endurance>62&&player.endurance<64)
 }
 console.info('Seconds galloping',gallop/fps,'horse lateral variation',offset,'max separation',maxDistance)
 assert(player.tired&&Math.abs(gallop/fps-80)<.1)
 assert(offset>.1)
 assert(maxDistance<15)
 keys={};stickY=0;touchControls=null
 step(240);assert(!player.tired&&player.endurance>28)
 checkpoint();const stamina=player.endurance;start(save);assert.equal(player.endurance,stamina)
}
`,ctx)
