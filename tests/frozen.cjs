const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','lines','figures','village','regions','realm','life','hunt','winter','navigation'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;createScenery();addRegions();
for(let i=1;i<ridgeWay.length;i++){
 let [x,s]=ridgeWay[i-1],[X,S]=ridgeWay[i],a={x,s},b={x:X,s:S}
 assert.ok(freeLine(a,b,.75),'Road '+i+' '+JSON.stringify(obstaclesNear(a.x,a.s,45).filter(o=>!freeLine(a,b,.75,[o])).slice(0,4)))
 for(let j=0;j<100;j++){
  let X0=x+(X-x)*j/100,S0=s+(S-s)*j/100
  assert(Math.abs(altitude(X0,S0)-altitude(X0+(X-x)/100,S0+(S-s)/100))<.31,'slope '+i)
 }
}
console.info('High road and mountain gates clear')
const orig={camp:14,winter:5,ending:'liberator',x:-187,s:783,found:[],potions:4,region:2,hp:100}
start(orig);assert.equal(level(),16);assert.equal(objective().s,802)
const prev=JSON.stringify(save)
for(let vow of ['river','watch']){
 crownSave=null;crownStart()
 for(let i=0;i<8;i++){
  assert.equal(level(),16+i);let g=objective();assert(g)
  Object.assign(player,g)
  if(i===1||i===6)update(.035,false)
  else action('KeyT')
  if(i===6){
   assert(combat&&nearest().frost);assert(iceBeast().giant)
   for(let f=0;f<2400&&combat&&mode==='play';f++){
    let t=nearest();keys=t.wind>0&&t.wind<.39?{KeyK:true}:{KeyJ:true}
    if(player.hp<51)action('KeyR')
    update(.034,false)
   }
   assert(!combat&&player.hp>0,'boss')
  }
  assert.equal(mode,'story','stage '+i);assert.equal(sceneID,25+i);
  let c=JSON.parse(JSON.stringify(crownSave))
  start(c);assert.equal(mode,'story');assert.equal(sceneID,25+i)
  nextScene(vow);assert.equal(mode,'play')
  assert.equal(JSON.stringify(save),prev)
 }
 assert.equal(player.vow,vow);assert.equal(storage.get('crown').vow,vow)
 assert.equal(objective(),undefined)
 console.info('8 chapters and ending',vow,goalText())
}
start({...orig,x:-151,s:784,mounted:false})
action('KeyY');assert.equal(player.coat,1);start({...crownSave});assert.equal(player.coat,1)
action('KeyL');assert(saba.wait);action('KeyL');assert(!saba.wait)
start({...orig,x:-154,s:793,heading:-pi/2,mounted:false})
keys={KeyG:true};action('Space');for(let i=0;i<55;i++)update(.03,false);assert(player.traverse?.hang)
let z=player.s;keys={KeyD:true};for(let i=0;i<16;i++)update(.03,false);assert(Math.abs(player.s-z)>.4)
action('Space');keys={};for(let i=0;i<35;i++)update(.03,false);assert.equal(player.roof.id,'Gallery 0')
start({...orig,x:-65,s:962,crown:4,mounted:false})
for(let h of [horseState,partnerHorse()]){
 assert(!inAudience(h.x,h.s));assert(clearPoint(h.x,h.s,.77,obstaclesNear(h.x,h.s,4)))
}
action('KeyE');assert.equal(horseState.state,'waiting')
start({...orig,x:-65,s:955,crown:4,mounted:true});action('KeyB');assert(player.rear>0);action('Space');assert(!player.flight);for(let i=0;i<42;i++)update(.03,false);assert(!player.rear);move(player,0,1);assert(!inAudience(player.x,player.s))
action('KeyE');for(let i=0;i<75;i++)update(.03,false);assert(!player.mounted)
console.info('Palace checkpoints and hitching passed')
console.info('Stable save, Saba commands and ledge traversal OK')
`,ctx)
