const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
const elements=new Map()
function element(){
 const parts=new Map()
 return {style:{},dataset:{},classList:{toggle(){}},children:[],replaceChildren(){this.children=[]},append(el){this.children.push(el)},
   querySelector(key){if(!parts.has(key))parts.set(key,element());return parts.get(key)},
   focus(){this.onfocus?.()},setAttribute(){},showModal(){this.open=true},close(){this.open=false},getContext(){}}
}
Object.assign(ctx.document,{createElement:element,getElementById(id){
 if(!elements.has(id))elements.set(id,element())
 return elements.get(id)
}})
Object.assign(ctx,{navigator:{},clearTimeout(){},setTimeout(){}})
const files=['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','polar','eagle','pad','cast','inventory','foraging','satchel']
vm.runInNewContext(files.map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
const base={region:2,camp:14,hp:72,potions:3,found:[],mounted:false}
function atLake(l,inventory){start({...base,...lakePoint(l,l.bank+pi,1.04),heading:l.bank,inventory})}
const step=n=>{for(let i=0;i<n;i++)update(1/60,false)}
for(const l of polarLakes){
 atLake(l)
 const b=polarBears[l.i]
 assert.equal(fishingSpot(player),b)
 nightMix=0;assert.equal(auroraStrength(),0)
 nightMix=1;assert(auroraStrength()>.99)
 action('KeyF')
 const f=player.fishing
 assert(f);assert(lakeRadius(l,f.x,f.s)<1)
 headToLake(b);assert.notEqual(f.fish,b.prey)
 action('KeyF');assert.equal(player.fishing,f)
 step(Math.ceil(f.bite*60)+2)
 assert(distance(f.fish,f)<.05)
 action('KeyF');assert(!player.fishing)
 assert(f.fish.hidden);assert.equal(satchel.snapshot().counts.char,1)
}
const l=polarLakes[0]
atLake(l,satchel.snapshot())
assert.equal(satchel.snapshot().slots[0],'char')
player.x=750;assert.equal(auroraStrength(),0)
atLake(l,{counts:{pear:50}})
action('KeyF');assert(!player.fishing);assert.equal(satchel.snapshot().counts.char,0)
atLake(l);action('KeyF')
const reserved=player.fishing.fish
satchel.restore({counts:{pear:50}});step(235);action('KeyF')
assert(!reserved.hidden);assert(!player.fishing);assert.equal(satchel.snapshot().counts.pear,50)
atLake(l);action('KeyF');step(460);assert(!player.fishing)
action('KeyF');keys.KeyW=true;step(35);assert(!player.fishing);keys={}
for(const [id,key] of [['DualSense Wireless Controller','□'],['Xbox Wireless Controller','X']]){
 atLake(l);begun=true
 const g={id,index:0,mapping:'standard',axes:[0,0,0,0]}
 navigator.getGamepads=()=>[null,g]
 function tap(...pressed){
  g.buttons=Array.from({length:17},(_,i)=>({pressed:pressed.includes(i)}))
  return pollPad(.016)?.()
 }
 tap(2);assert(player.fishing)
 step(Math.ceil(player.fishing.bite*60)+1)
 tap(2);assert(player.fishing,'held button must not reel')
 tap();tap(2);assert(!player.fishing);assert.equal(satchel.snapshot().counts.char,1)
 assert.equal(padHint('□','X','F'),key)
 $('hint').textContent='F   Cast · E   Mount';padPrompts()
 assert($('hint').textContent.startsWith(key))
 tap();tap(15);assert.equal(mode,'inventory');tap(15)

 tap();tap(0);tap();tap(15);tap();tap(0)
 assert.equal(satchel.snapshot().slots[1],'char')
 tap();tap(2);assert.equal(player.hp,82);assert.equal(satchel.snapshot().counts.char,0)
 tap();tap(1);assert.equal(mode,'play')
 const yaw=heading
 g.axes=[.08,-.04,.11,0];tap();assert.equal(heading,yaw)
 g.axes=[0,-1,.75,0]
 g.buttons[7].pressed=true
 const release=pollPad(.016)
 assert(keys.ShiftLeft);assert.equal(stickY,1);assert(heading>yaw)
 release();assert(!keys.ShiftLeft);assert.equal(stickY,0)
 const calls=[]
 const real=action
 action=k=>calls.push(k)
 g.axes=[0,0,0,0]
 for(let i of [0,1,3,5,10,11,12,13,14]){tap();tap(i)}
 assert.equal(calls.join(','),'Space,KeyE,KeyT,KeyJ,KeyY,Tab,KeyH,KeyR,KeyL')
 tap();tap(6,11);assert.equal(calls.pop(),'KeyU')
 player.bout={};tap();tap(4);assert.equal(calls.pop(),'KeyK')
 delete player.bout
 action=real
 const original=back;let paused=false;back=()=>paused=true
 tap();tap(9);assert(paused);paused=false
 const prevMap=showMap,prevDraw=drawMap
 showMap=()=>mode='map';drawMap=()=>{}
 const canvas=$('atlas')
 canvas.width=1240;canvas.height=700
 canvas.getContext=()=>new Proxy({},{get:()=>()=>{}})
 canvas.getBoundingClientRect=()=>({left:0,top:0,width:1240,height:700})
 let pin
 canvas.onclick=e=>pin=e
 tap();tap(8);assert.equal(mode,'map')
 for(const id of ['mapActions','atlasZoom','clearPin','storyPin','mapNext'])$(id).dataset??={}
 padPrompts()
 assert.equal($('atlasZoom').dataset.key,padState.style==='ps'?'△':'Y')
 assert.equal($('mapNext').dataset.key,padState.style==='ps'?'○':'B')
 let aimed=0;$('storyPin').click=()=>aimed++;
 tap();tap(11);assert.equal(aimed,1)
 tap();tap(15);tap(0)
 assert(pin.clientX>620);assert.equal(pin.clientY,350)
 tap();tap(1);assert.equal(mode,'play')
 showMap=prevMap;drawMap=prevDraw

 navigator.getGamepads=()=>[];tap();assert(paused);back=original
}
console.info('Passed polar sky boundaries, all eight lakes, bear reservation, missed bites, walking, full bag, save/restore, simulated DualSense and Xbox inputs, inventory move and eat, dead zones and disconnect.')
`,ctx)
