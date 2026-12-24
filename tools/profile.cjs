// Node 24. Run with --random-seed=66 and optional path to another dist.
const fs=require('fs')
process.chdir(require('path').resolve(process.argv[2]||__dirname+'/../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const memo=new Map()
const ctx={scale3:1,gpu:null,Blob,TextDecoder,bytes:key=>{const b=fs.readFileSync(key+'.glb');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},console,Math,performance,matchMedia:()=>({matches:false}),window:{addEventListener(){}},THREE:require(process.cwd()+'/three.js'),Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{body:{},getElementById(){return {classList:{toggle(){}},style:{},getContext(){},querySelector(){return {}}}}},localStorage:{setItem:(k,v)=>memo.set(k,v),getItem:k=>memo.get(k)}}
const elements=new Map()
function element(){
 const parts=new Map()
 return {style:{},dataset:{},classList:{toggle(){}},children:[],replaceChildren(){this.children=[]},append(el){this.children.push(el)},
   querySelector(key){if(!parts.has(key))parts.set(key,element());return parts.get(key)},
   setAttribute(){},showModal(){this.open=true},close(){this.open=false},getContext(){}}
}
Object.assign(ctx.document,{createElement:element,getElementById(id){
 if(!elements.has(id))elements.set(id,element())
 return elements.get(id)
}})
Object.assign(ctx,{clearTimeout(){},setTimeout(){}})
const files=['world','raster','lines','figures','village','regions','tavern','tkashmafa','realm','life','hunt','winter','navigation','cast','inventory','foraging','satchel','polar','birds','koxi','fox','eagle','igloos','household','headwaters','treasure','steppe','river']
const prep=files.map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
world=new T.Scene();ready=true;seed=2141995312;createScenery();addRegions()
snowVillage.build()
const base={region:2,camp:0,x:98,s:1000,hp:47,potions:3,found:[],mounted:false}
start(base)

keys.KeyW=true; opts.music=opts.sound=false;autosave=10000;
// Single-pass benchmark by default. With --frames60 run a full 60 Hz
// simulation budget per camera sweep, respecting each version's scheduler.
const frames60=process.argv.includes('--frames60');
const hz=frames60?60:120,substeps=frames60&&typeof ambientDebt!=='undefined'?4:1;
function runSim(n){
 for(let j=0;j<n;j++){
  if(j%hz===0){player.x=90;player.s=298;heading=0;now=10}
  for(let i=0;i<substeps;i++)update(1/(hz*substeps),false);
  cameraBoom(player,heading,5,.4,1/hz);
 }
}
runSim(480);
const times=[];
const ins=process.getBuiltinModule("inspector"),ss=new ins.Session();
ss.connect();
ss.post("HeapProfiler.startSampling",{
 samplingInterval:4096,includeObjectsCollectedByMinorGC:true,includeObjectsCollectedByMajorGC:true
});
for(let i=0;i<5;i++){
 const t=performance.now();
 runSim(2400);
 times.push((performance.now()-t)/2.4)
}
console.info({hz,substeps,usPerPass:times,x:player.x,s:player.s,mode});
ss.post("HeapProfiler.stopSampling",{},(err,result)=>{
 if(err)throw err;
 const bytes={};
 function walk(n,par){
  const name=n.callFrame.functionName||"anon",key=name+" "+n.callFrame.lineNumber+" <- "+par;
  bytes[key]=(bytes[key]||0)+n.selfSize;
  for(const child of n.children)walk(child,name)
 }
 walk(result.profile.head,"");
 console.info("Sampled bytes per pass, total bytes per site",
  Object.values(bytes).reduce((x,y)=>x+y)/12000,
  Object.entries(bytes).sort((a,b)=>b[1]-a[1]).slice(0,18))
});
ss.disconnect();
`
Function(...Object.keys(ctx),prep)(...Object.values(ctx))
