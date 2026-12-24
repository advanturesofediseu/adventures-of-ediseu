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
const enter=(s=498,data={})=>{
 load({s:344,x:-207,heading:0,...data})
 Object.assign(player,{s,x:-207})
}
enter(498,{queenWon:true})
assert(!player.spirit)
step(1)
let a=player.spirit
assert(a?.queen&&a.immortal&&!combat&&!nearest()&&a.appearance<.05)
assert(goalText().includes('immortal'))
W=760;H=450;F=420;viewX=-207;viewS=494;V=0;U=1;cam={y:6,hz:154}
let geometry=0,lights=0
gpu={queue(o){
 assert(o.matrixWorld.elements.every(Number.isFinite))
 if(o.userData.ink.source==='tkashmafa')geometry++
}}
let puffs=0,cache=0
canvas=(w,h)=>({canvas:{},createImageData(){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(img){cache++;assert(img.data.some((x,i)=>i%4===3&&x>120))}})
const overlay=new Proxy({drawImage(){puffs++},createRadialGradient(){lights++;return overlay}},{get:(o,k)=>o[k]||(()=>overlay)})
ctx=overlay
queenGlow(a);animateFigure(a,.016)
assert(puffs>0&&geometry===0)
step(38);queenGlow(a);animateFigure(a,.016)
assert(geometry>0&&puffs>=52&&cache===1)
step(80)
assert(a.charge>.99&&a.casts===0)
const count=puffs
animateFigure(a,.016);drawThorns(a);queenGlow(a)
assert(geometry>=8&&lights>5&&puffs===count)
const palm={...a.hand}
step(1)
assert(distance(palm,a.bolts[0])<.05)
assert.equal(a.casts,1)
assert.equal(a.bolts[0].from,0)
assert.equal(player.hp,100)
step(60)
assert.equal(player.hp,90)
step(60)
assert.equal(a.casts,2)
assert.equal(a.bolts[0].from,1)
step(60)
assert.equal(player.hp,80)
step(60)
assert.equal(a.casts,3)
step(60)
assert.equal(player.hp,70)
assert.equal(camp,3)
step(60);assert(a.bolts.length)
player.s=344;step(1)
assert(!combat&&!nearest()&&!player.spirit&&!a.bolts.length)
for(const [s,dir] of [[351,0],[337,pi],[445,0],[590,pi]]){
 heading=dir;player.s=s;step(1)
 const spirit=player.spirit
 assert(spirit&&spirit!==a&&spirit.appearance<.02&&spirit.casts===0)
 assert(mireDepth(spirit.x,spirit.s)>0&&distance(spirit,player)<13)
 player.s=344;step(1);assert(!player.spirit)
}
for(let difficulty=0;difficulty<=2;difficulty++){
 opts.difficulty=difficulty
 enter(493,{camp:0})
 for(let i=0;i<61;i++)update(1/31,false)
 assert(!player.spirit.casts)
 update(.046,false)
 assert.equal(player.spirit.casts,1)
 keys.KeyD=true;step(55);keys={};step(30)
 assert.equal(player.hp,100)
 step(120)
 assert.equal(player.hp,90)
}
enter()
step(140);action('Space');step(65);assert.equal(player.hp,100)
enter()
step(144);keys.KeyK=true;step(15);keys={};assert.equal(player.hp,100)
enter(498,{mounted:true})
step(110);assert(player.mounted&&!combat&&player.spirit?.immortal)
enter(498,{queenWon:true})
step(73)
const ghost=player.spirit
player.s=ghost.s-2;player.x=ghost.x
keys.KeyJ=true
step(310)
assert(player.spirit===ghost&&ghost.hp===Infinity&&ghost.casts===3&&ghost.root.visible)
assert(player.struck||ghost.effects.length)
assert.equal(camp,3)
assert(!combat&&!nearest()&&save.s===344&&!save.queenWon)
player.s=344;keys={};step(1)
assert(!player.spirit)
const savedHp=player.hp
load(storage.get('game'))
player.s=498;step(1)
assert(player.spirit&&player.hp===savedHp)
enter(498,{camp:0})
step(960)
assert.equal(player.spirit.casts,8)
assert(Math.abs(player.hp-29)<.00001)
let dead=false;menu=m=>{dead=m==='dead'}
for(let i=0;i<400&&!dead;i++)step(1)
assert(dead&&player.hp===0&&!save.queenWon&&save.s===344)
console.info('Smoke, immunity, repeated entry, previous victories, horse, timing, dodge, parry, poison and checkpoint passed')
`,ctx)
