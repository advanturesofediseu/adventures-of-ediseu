const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','realm','life','hunt','winter','navigation','cast','river-animals','igloos','headwaters','caverns'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
landscape3()
player=actor('ediseu');mode='play';opts.sound=false;
let n=0
for(const b of caverns.stone)for(const m of b.g.children){
 assert(m.geometry.attributes.position.array.every(Number.isFinite),m.name);n+=m.geometry.index.count/3
}
console.log('cave triangles',n,'batches',caverns.stone.length)
const connected=new Set(),queue=[caverns.at(157,430)];
while(queue.length){
 const t=queue.pop();if(!t||connected.has(t))continue;connected.add(t);
 for(const [a,b] of [[0,4],[0,-4],[4,0],[-4,0]])queue.push(caverns.at(t.x+a,t.s+b))
}
assert.equal(connected.size,caverns.cells.size)
for(const q of connected){

 assert(Number.isFinite(floorLevel(q.x,q.s)))
}
// Flood the actual walkable area with a full-radius player, including the
// concealed waterfall, bridge and ledge. Main centre-line cells may have columns.
const open=new Set(),pending=[[157,413]]
while(pending.length){
 const [x,s]=pending.pop(),id=x*1000+s;
 if(open.has(id)||!caverns.at(x,s)||!clearPoint(x,s,.41,obstaclesNear(x,s,2)))continue;
 open.add(id);pending.push([x-1,s],[x+1,s],[x,s-1],[x,s+1])
}
for(const [x,s] of caverns.finds)assert(open.has(1000*x+s),'walk to manuscript '+x+', '+s)
assert(open.has(157447))
assert.equal(caverns.mix(157,411),0)
for(let s=411;s<=449;s+=.25)assert(clearPoint(157,s,.4,obstaclesNear(157,s,2)),'road '+s)
for(const [x,s] of caverns.finds){Object.assign(player,{x,s});caverns.tick(player,.03);assert(caverns.at(x,s))}
assert.deepEqual(Array.from(storage.get('martviliSurvey')), [63,63])
for(const s of [430,458]){
 Object.assign(player,{x:238.3,s});assert(caverns.climb(player,1,0));
 for(let i=0;i<85&&player.traverse;i++)traverseTick(player,1/60)
 assert(!player.traverse&&player.x>241)
}
const h={x:180,s:430};assert(hitchOutside(h,player,1));assert(!caverns.at(h.x,h.s))
Object.assign(player,{x:189,s:471});assert(headwaters.wet(player));headwaters.tick(player,.02);assert(player.freshWater)
Object.assign(player,{x:157,s:412.1,mounted:true});horseState={state:'ridden'};heading=0;
caverns.gate(player,157,411.96);assert(!player.mounted);assert(player.s<412);
console.log('Martvili surveys, routes, water and horse checks passed')
`,ctx)
