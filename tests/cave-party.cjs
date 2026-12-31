const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
let state=2356
const seeded=Object.create(Math)
seeded.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
const elements=new Map();const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math:seeded,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(id){if(!elements.has(id))elements.set(id,{classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}});return elements.get(id)}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','igloos','headwaters','caverns'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+read('campaign').slice(read('campaign').indexOf('function orbitPointer'),read('campaign').indexOf("addEventListener('pointermove'"))+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
const step=n=>{for(let t=0;t<n;t++)update(1/60,false)}
const base={region:2,camp:3,x:shoreX(325)+1,s:325,hp:100,mounted:false,heading:-pi/2,potions:4,found:[]}
function load(q={}){keys={};start({...base,...q})}
landscape3()
load({x:157,s:408.8,heading:0,camp:5,mounted:true})
opts.sound=false;keys={KeyW:true};step(300)
console.log('pair enter',player.x,player.s,saba?.x,saba?.s,player.mounted,saba?.mounted,horseState.x,horseState.s,companionMount?.x,companionMount?.s)
assert(!player.mounted&&player.s>413)
keys={};step(90)
assert(!saba.mounted)
load({x:186,s:430,heading:1.57,camp:5,mounted:true});step(5)
console.log('restored',player.x,player.s,saba?.x,saba?.s,player.mounted,saba?.mounted,horseState.x,horseState.s,companionMount?.x,companionMount?.s)
assert(!player.mounted&&!saba.mounted);for(const h of [horseState,companionMount])assert(!caverns.at(h.x,h.s))
W=750;H=432;F=445;U=0;V=1;viewX=player.x-4;viewS=player.s;let count=0,torch=false;gpu={queue(o){if(o.name==='Flame')torch=true;count++},begin(){}}
frameWorld(player.x,player.s,pi/2,4,0,2.3,.61,.5)
console.log('underground draws',count)
animateFigure(player,1/60)
assert(count>20&&caveMix>.97&&torch)
assert(rigs.get(player).arms[0].sword)
player.attack=.19;animateFigure(player,1/60)
assert(rigs.get(player).arms[0].sword)

console.log('pair and draw passed')
`,ctx)
