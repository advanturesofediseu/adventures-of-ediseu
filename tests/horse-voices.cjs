// Exercise the real E action and both audio paths without speakers or a network.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
process.chdir(require('node:path').resolve(__dirname,'../dist'))
const read=n=>fs.readFileSync(n+'.js','utf8')
const events=[],paths=new Set()
const context={
 assert,console,events,Math,performance,gpu:null,window:{addEventListener(){}},
 THREE:require(process.cwd()+'/three.js'),Image:class{},matchMedia:()=>({matches:false}),
 document:{body:{},getElementById(){return {style:{},classList:{toggle(){}},getContext(){},querySelector(){return {}}}}},
 localStorage:{getItem(){},setItem(){}},
 Audio:class{
  constructor(url){this.url=url;this.paused=true}
  play(){events.push([this.url,this.volume,this.playbackRate,'media']);this.ended=true;return Promise.resolve()}
  pause(){this.paused=true}
 },
 loadSample:async url=>{
  assert(fs.statSync(url).size>1000,url)
  paths.add(url)
  return {arrayBuffer:async()=>url}
 },
 paths
}
const files=['world','lines','figures','village','regions','realm','life','hunt','winter','navigation','cast']
vm.runInNewContext(files.map(read).join('\n')+read('campaign').split("$('leaveBoat').onclick")[0]+`
;(async()=>{
 world=new T.Scene();ready=true;createScenery();addRegions()
 start({region:2,x:pathX(10),s:10,mounted:false,camp:3,hp:100,found:[],potions:3,heading:0})
 opts.sound=begun=true;opts.fxGain=.5
 const clips=()=>events.filter(e=>/whistle|neigh|snort/.test(e[0]))
 const remote=()=>{
  haltCall(horseState)
  Object.assign(horseState,{x:player.x,s:player.s-10,angle:0})
  events.length=0
  action('KeyE');action('KeyE')
  assert.equal(horseState.state,'coming')
  assert(companionMount.request?.quiet)
 }
 const step=n=>{for(let i=0;i<n;i++)mountTick(1/60)}
 opts.sound=false;remote();step(90);assert.equal(clips().length,0)
 opts.sound=true;opts.fxGain=0;remote();step(90);assert.equal(clips().length,0)
 opts.fxGain=.5
 const series=[[],[],[]]
 for(let n=0;n<24;n++){
  if(n===12){
   globalThis.fetch=loadSample
   ac={state:'running',destination:{},decodeAudioData:async url=>url,
    createGain:()=>({gain:{},connect(){},disconnect(){}}),
    createBufferSource:()=>({playbackRate:{},connect(g){this.g=g},
     start(){events.push([this.buffer,this.g.gain.value,this.playbackRate.value,'buffer']);this.onended()}})}
   soundMix()
   for(let j=0;j<12;j++)await Promise.resolve()
   assert.equal(horseVoiceFiles.length,14)
   for(const file of horseVoiceFiles)assert(paths.has('audio/fx/'+file+'.mp3')&&effectCache.get(file))
  }
  remote()
  assert.equal(clips().length,1)
  step(69);assert.equal(clips().length,1)
  step(21);assert.equal(clips().length,2)
  effect('snort',.22)
  const trio=clips();assert.equal(trio.length,3)
  assert.equal(trio[0][1],.325);assert.equal(trio[0][2],1)
  assert(trio[1][1]>0&&trio[1][1]<=.145)
  assert.equal(trio[2][1],.11)
  trio.forEach(([url,,,backend],i)=>{
   assert.equal(backend,n<12?'media':'buffer')
   const key=['ediseu-whistle-','horse-neigh-','horse-snort-'][i]
   assert(url.startsWith('audio/fx/'+key)&&url.endsWith('.mp3'),url)
   assert.notEqual(series[i].at(-1),url)
   series[i].push(url)
   const size=i===2?2:6
   if((n+1)%size===0)assert.equal(new Set(series[i].slice(-size)).size,size)
  })
 }
 remote();step(25);haltCall(horseState);step(74)
 assert.equal(clips().length,1,'cancelled approach must not reply')
 console.info('24 E calls, both audio backends, all 14 takes, no repeats, mute, volume, spam and cancellation passed')
})()
`,context).catch(e=>{console.error(e);process.exitCode=1})
