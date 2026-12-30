const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={scale3:1,gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{add(){},remove(){},toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
const elements=new Map()
function element(){
 const parts=new Map()
 return {style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},children:[],replaceChildren(){this.children=[]},append(el){this.children.push(el)},
   querySelector(key){if(!parts.has(key))parts.set(key,element());return parts.get(key)},
   setAttribute(){},showModal(){this.open=true},close(){this.open=false},getContext(){}}
}
Object.assign(ctx.document,{createElement:element,getElementById(id){
 if(!elements.has(id))elements.set(id,element())
 return elements.get(id)
}})
Object.assign(ctx,{clearTimeout(){},setTimeout(){}})
const files=['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle','igloos','headwaters','treasure','steppe','valleys','river-animals','river','OasisCraft','RiverHouse','RiverfolkRig','RiverfolkHollow','RiverfolkMap','KingPalace','Highroad','Chidaoba']
vm.runInNewContext(files.map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions();
{
atlasSize.current=[128,128];kingPalace.build();riverfolk.build();highroad.build();highroad.residents();
chidaoba.build();
const pin=chidaoba.pin;
assert.equal(sector(pin.x,pin.s),3);
assert.equal(waypointName(pin),'Chidaoba');
assert(freeLine(pin,highroad.towns[0],.74));
for(let i=0;i<48;i++){
 const a=i*Math.PI/24;
 for(const d of [0,2,5,7]){
  const x=pin.x+Math.cos(a)*d,s=pin.s+Math.sin(a)*d;
  assert(Math.abs(floorLevel(x,s)-14)<.025);
  if(d<=5)assert(pointOpen(x,s,.32))
 }
}
start({region:2,...pin,s:pin.s+3.9,heading:pi,mounted:false,camp:0,found:[],hp:87,potions:3});
let count=0;
const rig=human('ediseu'),hand=rig.arms[0].hand;
const point=o=>new T.Vector3().setFromMatrixPosition(o.matrixWorld);
const step=(n=1)=>{while(n--)update(1/60,false)};
const sample=(r,a)=>{
 pose(r,a,now);
 if(a===player)vaultPose(r,a);
 if(a.bout)chidaoba.posture(r,a);
 r.body.updateMatrixWorld(true);
 for(const o of [...r.arms.map(v=>v.hand),...r.legs.map(v=>v.ankle),r.head])assert(o.matrixWorld.elements.every(Number.isFinite));
 count++
};
action('KeyU');assert(player.unarmed);
const foe=Object.assign(actor('raider'),{x:player.x,s:player.s-1.5,hp:110});
for(let i=0;i<3;i++){
 action('KeyJ');assert.equal(player.combo,i);
 let contacts=0,reach=0;
 while(player.attack){
  step();sample(rig,player);assert.equal(rig.arms[0].sword.parent,rig.weapon.sheath);assert(!rig.arms[0].sword.edge.visible);
  reach=Math.max(reach,point(rig.arms[i===1?0:1].hand).z);
  if(player.struck&&!contacts){
   player.struck=false;hit(foe,2.45);assert(!player.struck);
   hit(foe,1.65);assert(player.struck);contacts++
  }
 }
 assert.equal(contacts,1);assert(reach>.77)
}
assert.equal(foe.hp,44);assert.equal(burst.length,0);
keys={KeyK:true};step(4);assert(player.guard);enemyHit(foe,1);assert.equal(player.hp,87);keys={};step();
action('KeyJ');assert.equal(player.combo,3);action('KeyU');assert(player.unarmed);step(30);assert(!player.unarmed);
for(let i=0;i<6;i++){
 player.stamina=100;action('KeyJ');assert.equal(player.combo,[0,3,2,1,4,5][i]);
 let lift=0;
 while(player.attack){
  step();sample(rig,player);
  lift=Math.max(lift,point(rig.legs[1].ankle).y);
  if(player.attack&&player.struck)assert.equal(rig.arms[0].sword.parent,hand)
 }
 if(i===2)assert(lift>.5)
}
console.log('Bare hands, damage, stow, riposte, switch queue and six sword steps passed');
step(40);action('KeyU');step(14);
const home=[player.x,player.s,player.hp,camp,potions,player.unarmed],saved=JSON.stringify(save);
action('KeyE');assert(player.bout);
const cast=[];chidaoba.cast(cast);assert.equal(cast.length,2);
const other=villagerRig(cast[0]);
function until(phase){
 for(let i=0;i<760&&player.bout?.phase!==phase;i++){
  step();sample(rig,player);sample(other,cast[0])
 }
 assert.equal(player.bout?.phase,phase)
}
action('KeyJ');assert.equal(player.bout.phase,'grip');
assert(!player.attack);checkpoint();assert.equal(JSON.stringify(save),saved);
step(Math.ceil(player.bout.open*60)+2);action('Space');until('fall');assert.equal(player.bout.wins,1);assert(player.x>cast[0].x);until('ready');assert(player.x>cast[0].x);
action('KeyJ');step(18);action('Space');assert.equal(player.bout.phase,'brace');
keys={KeyK:true};until('counter');keys={};action('Space');until('done');assert.equal(player.bout.wins,2);assert(player.x<cast[0].x);
step(190);assert(!player.bout);
assert.deepEqual([player.x,player.s,player.hp,camp,potions,player.unarmed],home);
action('KeyE');until('fall');assert.equal(player.bout.losses,1);until('done');assert.equal(player.bout.losses,2);step(186);
action('KeyE');action('KeyJ');step(14);action('Space');action('KeyK');assert.equal(player.bout.phase,'counter');action('KeyE');assert(!player.bout);assert(!player.attack);
assert.deepEqual([player.x,player.s,player.hp,camp,potions,player.unarmed],home);
console.log('Chidaoba, ring access, grip, throw, brace, counter, defeat and safe exit passed');
start({region:2,x:-149.6,s:793,mounted:false,hp:100,found:[],camp:14,winter:5,potions:3,heading:-pi/2});
keys={KeyW:true,ShiftLeft:true,KeyG:true};
const seen=new Set();
for(let i=0;i<1100&&!player.runner;i++){
 step();sample(rig,player);
 const q=player.traverse;
 if(q){seen.add(q.kind);if(q.hang){keys={KeyD:true};step(7);sample(rig,player);assert(q.shimmy);action('Space');keys={KeyW:true,ShiftLeft:true};seen.add('pull')}}
}
assert(player.runner);for(const k of ['climb','vault','jump','pull'])assert(seen.has(k));
console.log('Sprinting, vaults, hanging, shimmy, pull-up and roof jumps passed across',count,'rig samples')
}
`,ctx)
