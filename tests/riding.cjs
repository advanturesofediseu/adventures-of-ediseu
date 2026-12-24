const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','lines','figures','village','regions','realm','life','hunt','winter','polar','birds','navigation','cast'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;createScenery();addRegions();
;(async()=>{
console.info('Grazing horses',pastures.length,'rails',barriers.filter(b=>b.rail).map(o=>[o.x,o.s]))
assert.equal(pastures.length,8);assert(pastures.length+traders.length+2<=15)
for(let key of ['Onyx','Tusheti']){
 let c=horseSkins[key]=await readCast(key,bytes(key),async blob=>({}))
 let r=ridingHorse(key==='Tusheti'),parts=castTier(r.skin,0)
 assert.equal(r.nodes.length,16)
 for(let k=0;k<c.w.length;k+=4)assert(Math.abs(c.w[k]+c.w[k+1]+c.w[k+2]+c.w[k+3]-1)<.0001)
 let count=0;globalThis.drawGeometry=(o)=>{count++;let p=o.geometry.attributes.position.array;assert(p.every(Number.isFinite));assert(p.every(x=>Math.abs(x)<4))}
 for(let u of [0,.25,.5,.75,1]){
  horsePose(r,u,10,1,{flight:{u}});r.g.updateMatrixWorld(true);drawSteed(r)
 }
 assert.equal(count,5);console.info(key,c.pos.length/3,'vertices',c.idx.length/3,'triangles')
}
let base={region:2,x:pathX(10),s:10,mounted:false,camp:3,hp:100,found:[],potions:3,heading:0}
start({...base,camp:2});action('KeyE');assert(!saba&&!companionMount)
let step=(n=1)=>{for(let i=0;i<n;i++)update(1/30,false)}
start(base);assert(saba&&!saba.mounted)
let p=player,a=saba,states=new Set(),blends=[],sounds=[]
effect=(name)=>sounds.push(name)
// A whistle is emitted synchronously and only when calling from a distance.
horseState.s-=9;action('KeyE')
for(let j=0;j<280&&(!a.mounted||!p.mounted);j++){
 step();states.add(companionMount.state)
 if(a.mountBlend>0&&a.mountBlend<1)blends.push(a.mountBlend)
}
console.info('Saba',states,blends.length,'frames',p.mounted,a.mounted)
assert(p.mounted&&a.mounted&&states.has('coming')&&states.has('mounting')&&blends.length>32)
assert(sounds.includes('whistle'));assert(distance(a,p)>1.4)
action('KeyE');step(52);assert(!p.mounted&&!a.mounted);assert.equal(companionMount.state,'waiting')
action('KeyE');step(175);assert(p.mounted&&a.mounted)
keys={KeyW:true,ShiftLeft:true};step(9);let before=JSON.stringify(save)
action('Space');let arc=p.flight;assert(arc);assert.equal(p.dodge,0);assert(p.endurance<90)
step(8);sounds=[];step(3);assert(p.flight.y>floorLevel(p.x,p.s)+.72)
assert(a.flight);action('KeyE');action('Space');checkpoint();assert.equal(JSON.stringify(save),before);assert(p.mounted&&p.flight===arc)
assert.equal(sounds.filter(x=>x.startsWith('hp-')).length,0)
step(19);assert(!p.flight&&p.mounted&&sounds.some(x=>x.startsWith('hp-')));action('Space');assert(!p.flight)
step(12);assert(!a.flight);let persisted=save;start(persisted);assert(player.mounted&&saba.mounted&&!player.flight)
console.info('Dual call, mount, dismount, synchronised jumps, cooldown, sounds and landing save OK')
let rail=barriers.find(b=>b.rail);assert(rail)
start({...base,x:rail.x,s:rail.s-2,mounted:true});keys={KeyW:true};assert(!freeLine(player,{x:rail.x,s:rail.s+2},.64))
action('Space');assert(player.flight);step(26);assert(player.s>rail.s+.8)
start({...base,x:rail.x,s:rail.s-2,mounted:true});keys={KeyW:true};rail.rail=false;action('Space');assert(!player.flight);rail.rail=true
start({...base,mounted:true,endurance:8});action('Space');assert(!player.flight)
start({...base,mounted:true});keys={};action('Space');assert(player.flight);step(30);assert(!player.flight&&player.s>base.s+2)
start({...base,mounted:false});action('Space');assert(player.traverse?.kind==='hop'&&!player.dodge&&!player.flight)
console.info('Rails, wall rejection, stamina, standing jump and ground jump passed')
for(let [x,s] of [[0,0],[-104,78],[-103.8,61],[pathX(358),358],[-104,86],[157,431],[shoreX(335)+13,335],[22,743],[-151,783]]){
 start({...base,camp:14,x,s});keys={};action('KeyE')
 let i=0;while(i++<450&&(!player.mounted||!saba.mounted))step()
 assert(player.mounted&&saba.mounted&&distance(saba,player)>1.2,'pair mount '+x+','+s)
 action('KeyE');step(64);assert(!player.mounted&&!saba.mounted&&!rideTransition&&!companionMount.transition,'pair dismount '+x+','+s)
}
console.info('Dual mount and dismount in nine locations passed')
})()
`,ctx)
