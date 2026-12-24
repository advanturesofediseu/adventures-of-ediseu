const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','lines','figures','village','regions','realm','life','hunt','winter','navigation'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;createScenery();addRegions();
for(let i=1;i<snowRoad.length;i++){
 let [x,s]=snowRoad[i-1], [X,S]=snowRoad[i];
 let a={x,s},b={x:X,s:S};
 if(i<=10)assert(freeLine(a,b,.72),'Winter road blocked at '+i+' '+JSON.stringify(obstaclesNear(x,s,65).filter(o=>!freeLine(a,b,.72,[o])).slice(0,3)))
}
console.info('Winter road open through Enguri')
for(let ending of ['liberator','guardian','sacrifice']){
 start({region:2,x:45,s:692,hp:99,mounted:false,potions:3,found:[1],camp:14,ending})
 assert.equal(level(),15);assert.equal(winterGoal().s,743)
 Object.assign(player,winterGoal());update(.032,false);
 assert.equal(sceneID,20);assert.equal(save.ending,ending);assert.equal(save.winter,1)
}
const original=JSON.stringify(save)
winterStart();assert.equal(sceneID,20);nextScene();
for(let i=1;i<=4;i++){
 const goal=winterGoal();assert.ok(goal)
 Object.assign(player,goal)
 if(i===2){
  update(.033,false);assert(combat)
  for(let frame=0;frame<1600&&combat&&mode==='play';frame++){
   let t=nearest();keys=t.wind>0&&t.wind<.40?{KeyK:true}:{KeyJ:true}
   if(player.hp<54)action('KeyR')
   update(.035,false)
  }
  assert(!combat&&player.hp>0,'Pass battle')
 }else action('KeyT')
 assert.equal(player.winter,i+1);assert.equal(mode,'story');assert.equal(sceneID,20+i)
 let old=JSON.parse(JSON.stringify(winterSave));start(old);assert.equal(sceneID,i+20);assert.equal(mode,'story')
 nextScene();assert.equal(mode,'play')
}
assert.equal(winterGoal(),undefined)
assert(!winterAction())
assert.equal(JSON.stringify(save),original)
assert.equal(storage.get('game').ending,'sacrifice')
assert.equal(storage.get('winter').winter,5)
console.info('Three endings, independent saves, winter dialogue, battle, both fires and bell passed')
start({...winterSave,x:-151.5,s:793,mounted:false,heading:-pi/2})
keys={KeyW:true,ShiftLeft:true};let seen=new Set(),route=new Set()
for(let i=0;i<480;i++){
 update(.032,false)
 if(player.traverse)seen.add(player.traverse.kind)
 if(player.roof)route.add(player.roof.id)
 if(player.runner)break
}
console.info('Course',seen,route,player.x,player.s)
assert(player.runner);assert.equal(route.size,5)
for(let kind of ['jump','climb','vault'])assert(seen.has(kind))
start(JSON.parse(JSON.stringify(winterSave)))
assert.equal(player.roof.id,'Gallery 4');keys={};heading=pi
action('Space')
for(let i=0;i<55;i++)update(.032,false)
assert(!player.roof&&!player.traverse)
assert(clearPoint(player.x,player.s,.34,obstaclesNear(player.x,player.s,3)))
console.info('Roof checkpoint and descent passed')
`,ctx)
