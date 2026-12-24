const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;createScenery();addRegions()
const step=n=>{for(let t=0;t<n;t++)update(1/60,false)}
const base={region:2,camp:3,x:shoreX(325)+1,s:325,hp:100,mounted:false,heading:-pi/2,potions:4,found:[]}
function load(q={}){keys={};start({...base,...q})}
const elements=new Map(),getElement=document.getElementById
document.getElementById=id=>{
 if(!elements.has(id))elements.set(id,getElement(id))
 return elements.get(id)
}
const inn=landmarks.find(q=>q.id==='ram')
assert(clearPoint(inn.x,inn.s,.62,obstaclesNear(inn.x,inn.s,3)))
load({x:inn.x,s:inn.s,camp:5,hp:72})
action('KeyE')
let t=player.tavern
assert(t&&atExit(t)&&!rideTransition)
keys.KeyW=true;step(165);keys={}
assert(atCounter(t)&&t.s<2)
const reference=save
assert.equal(innLines.length,5)
let previous=-1
for(let n=0;n<7;n++){
 opts.ka=!!(n%2)
 action('KeyE')
 assert(t.pour&&t.round!==previous)
 previous=t.round
 step(30);action('KeyE')
 assert(t.pour<2.1)
 step(95)
 assert(t.served&&$('bark').textContent.includes(innLines[t.round][+opts.ka]))
 step(30)
}
checkpoint();assert.equal(reference,save);assert.equal(potions,4)
assert.equal(camp,5);assert.equal(player.hp,72)
assert(!innClear(-3.76,-2.61)&&!innClear(0,2.86))
let draws=0
gpu={begin(){},flush(){},queue(o){draws++;assert(o.matrixWorld.elements.every(Number.isFinite))}}
ctx=new Proxy({},{get:()=>()=>ctx});W=800;H=480;F=490
action('KeyE');step(69);paintInn(t,.016);assert(draws>15)
keys.KeyS=true;step(172);keys={};assert(atExit(t));action('KeyE')
assert(!player.tavern&&!player.mounted&&atInn(player)&&!rideTransition)
assert.equal(save.x,inn.x)
// Each visit has its own indoor actors. A waiting or unrecruited Saba stays out.
for(const data of [{camp:2},{camp:3,sabaWait:true}]){
 load({x:inn.x,s:inn.s,...data});action('KeyE')
 t=player.tavern;assert(t&&!t.friend)
 assert(!pubBeat(t,hearthTable).active)
 action('KeyE')
}
load({x:inn.x,s:inn.s,camp:3})
const outdoor={x:saba.x,s:saba.s}
action('KeyE');t=player.tavern
assert(t.friend&&t.friend!==saba)
step(60);assert(t.friend.s>-4.68&&t.friend.speed>0&&!t.friend.seat)
Object.assign(t,{x:-1.49,s:-1.24})
step(150)
assert(t.friend.speed===0&&distance(t.friend,t)>.59)
Object.assign(t,{x:0,s:0});step(365)
assert.equal(t.friend.seat,1)
assert(distance(t.friend,{x:-3.04,s:1.45})<.01)
assert.equal(distance(saba,outdoor),0)
Object.assign(t,{x:-2.32,s:.65})
step(1);assert(!$('bark').hidden&&$('bark').textContent.includes('Giorgi'))
opts.ka=true;step(1);assert($('bark').textContent.includes('გიორგი'))
opts.ka=false;step(274);assert($('bark').textContent.includes('Saba'))
Object.assign(t,{x:0,s:1});step(1);assert($('bark').hidden)
assert.equal(innSet.regulars.length,7)
for(const guest of innSet.regulars){
 const names=pubPairs[guest.index].names[guest.side===1?1:0];
 assert.equal(names.join(','),ksaniCast[guest.r.portrait].slice(0,2).join(','));
 assert(guest.r.head.getObjectByName('Sculpted NPC head'))
}
const drinker=innSet.regulars[1]
viewX=0;viewS=-7;U=1;V=0
paintRegular(drinker,{elapsed:0})
const down=drinker.cup.getWorldPosition(new T.Vector3())
paintRegular(drinker,{elapsed:1.9})
assert(drinker.cup.getWorldPosition(new T.Vector3()).y>down.y+.3)
assert(drinker.cup.rotation.x<-.85)
Object.assign(t,{x:0,s:-4});action('KeyE')
assert(!player.tavern&&$('bark').hidden&&distance(saba,outdoor)===0)
console.info('Seated patrons, mug lift, localized chatter, Saba entry, yielding, seating and return passed')
load({x:-207,s:498})
step(70)
let q=player.spirit;q.s=player.s+14;q.x=player.x
let gait=[]
for(let j=0;j<55;j++){
 step(1)
 const [left,right]=q.rig.legs
 gait.push(left.foot.matrixWorld.elements[13]-right.foot.matrixWorld.elements[13])
}
assert(q.running>.91&&Math.min(...gait)<-.11&&Math.max(...gait)>.11)
console.info('Golden Ram entry, collisions, pouring, five jokes, localization, return, save and alternating stride passed')
`,ctx)
