const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
process.chdir(require('path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
let state=2356
const seeded=Object.create(Math)
seeded.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
const elements=new Map();const ctx={gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,assert,Math:seeded,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(id){if(!elements.has(id))elements.set(id,{classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}});return elements.get(id)}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
vm.runInNewContext(['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','igloos','headwaters','KajiPass','caverns','CaveMap'].map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+read('campaign').slice(read('campaign').indexOf('function orbitPointer'),read('campaign').indexOf("addEventListener('pointermove'"))+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
const step=n=>{for(let t=0;t<n;t++)update(1/60,false)}
const base={region:2,camp:3,x:shoreX(325)+1,s:325,hp:100,mounted:false,heading:-pi/2,potions:4,found:[]}
function load(q={}){keys={};start({...base,...q})}
landscape3()
opts.sound=false
load({x:181.7,s:406.85,heading:Math.PI+.094,camp:5})
const realPin=waypoint={x:1872,s:616}
const actions=[],seenLabels=[]
const op=new Proxy({createRadialGradient:()=>({addColorStop(){}}),strokeText(s){seenLabels.push(s)},
 drawImage(img,...args){actions.push('ink');assert(args.every(Number.isFinite))}},
 {get:(o,k)=>o[k]??((...v)=>{for(const x of v)if(typeof x==='number')assert(Number.isFinite(x),String(k))})})
globalThis.Path2D=class {moveTo(){}lineTo(){}quadraticCurveTo(){}closePath(){}}
globalThis.atlasWeather={hide(){}}
const make=()=>({dataset:{},style:{setProperty(){}},classList:{toggle(){},remove(){}},children:[],append(...args){this.children.push(...args)},
 replaceChildren(){this.children=[]},setAttribute(){},removeAttribute(){},getContext:()=>op,
 getBoundingClientRect:()=>({left:0,top:0,width:630,height:507}),querySelector(sel){return this[sel]??=make()}})
document.createElement=make
for(const id of ['atlas','mapLayer','mapScreen','caveLedger','caveRegion','caveChamber','mapNext','storyPin','atlasZoom','clearPin','passageList','landmarkSelect','exitsTitle','radar']){
 const n=make();Object.assign($(id),n)
}
$('radar').width=$('radar').height=330
mode='map';caverns.tick(player,.03);caveMap.layer(true)
assert(caveMap.open&&!wideAtlas);assert.equal($('passageList').children.length,5)
assert.equal($('caveChamber').textContent,'Cave of the Kajis')
assert(seenLabels.includes('Palace Road')&&seenLabels.includes('Kaji Crossing'))
const list=$('landmarkSelect')
for(const option of list.children.slice(1)){
 caveMap.select(option.value)
 const msg=$('mapScreen').querySelector('p').textContent
 console.log(option.value,msg);assert(msg.includes(option.textContent)&&msg.endsWith(' m'))
}
caveMap.center();assert.equal($('atlasZoom').textContent,'Overview')
caveMap.select('room5')
assert.equal($('atlasZoom').textContent,'Zoom in')
assert.equal(list.value,'room5')
caveMap.pin(null);assert($('clearPin').disabled)
caveMap.pick({clientX:(630+(189-205)*8.3)*.5,clientY:(507+(435-390.3)*8.3)*.5})
assert.equal(list.value,'gate0')
caveMap.pick({clientX:12,clientY:19});assert.equal(list.value,'gate0')
caveMap.center();caveMap.zoom();caveMap.draw(false);assert.equal(waypoint,realPin)
const underground=actions.length
assert(caveMap.inside({x:157,s:430})&&!caveMap.inside({x:157,s:430,eagle:{}}))
assert(!caveMap.inside({x:157,s:411.9}));assert(!caveMap.inside({x:181,s:387.9}))
for(const q of kajiPass.routes)assert(!caveMap.inside(q.exit)&&caveMap.inside(q))
opts.ka=true;caveMap.layer(true);assert.equal($('caveChamber').textContent,'ქაჯების მღვიმე')
caveMap.layer(false);assert(!caveMap.open&&$('caveLedger').hidden)
caveMap.hud({x:1814,s:373});caveMap.layer(true);assert($('clearPin').disabled)
assert.equal(waypoint,realPin);assert(underground>10)
console.log('Full survey, minimap, exits, local pins, Georgian and English verified')
`,ctx)
