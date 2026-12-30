// Inspect automation targets and pool reuse without relying on a sound device.
const assert=require('node:assert/strict')
require('../dist/AudioWeatherEngine.js')
let nodes=0,buffers=0
class Param {
  setTargetAtTime(value,t,tc){assert.ok(tc>0);this.setValueAtTime(value,t)}
  setValueAtTime(value,t){assert.ok(Number.isFinite(value)&&Number.isFinite(t));this.value=value}
  exponentialRampToValueAtTime(value,t){assert.ok(value>0);this.setValueAtTime(value,t)}
  linearRampToValueAtTime(value,t){this.setValueAtTime(value,t)}
}
const node=()=>{
  nodes++
  const n={connect(){},disconnect(){},start(){},stop(){}}
  for(const key of 'gain frequency Q threshold knee ratio attack release'.split(' '))n[key]=new Param()
  return n
}
const ctx={
 sampleRate:44100,currentTime:0,state:'suspended',destination:{},
 createDynamicsCompressor:node,createGain:node,createOscillator:node,createBiquadFilter:node,createBufferSource:node,
 createBuffer(c,n,hz){
  assert.equal(hz,44100);assert.equal(c,1);buffers++
  const data=new Float32Array(n)
  return {getChannelData:()=>data}
 },
 async resume(){this.state='running'}
}
async function test(){
 const a=new AudioWeatherEngine()
 a.update(1,'clear',false,.016)
 assert.equal(nodes,0)
 assert.ok(await a.init(ctx));assert.equal(buffers,3)
 const count=nodes
 assert.ok(await a.init(ctx));assert.equal(nodes,count)
 for(const n of Object.values(a.noise)){
   const b=n.buffer.getChannelData(0)
   assert.ok(n.loop&&b.every(Number.isFinite)&&b.some(x=>Math.abs(x)>.01))
 }
 const level=k=>a.beds[k].level.gain.value
 for(const [sector,weather,night] of [[1,'clear',true],[1,'storm'],[5,'clear'],[5,'blizzard'],[6,'desertRain'],[7,'distantStorm'],[8,'rain']]){
   a.forcePreset(sector,weather,night,.5)
   for(let i=0;i<960;i++){ctx.currentTime+=1/60;a.update(1,'clear',false,1/60)}
   if(sector===1&&night)assert.ok(a.effects.cricket.gate.value>0&&a.effects.chirp.gate.value===0)
   if(sector===5||sector===7)assert.equal(level('patter'),0)
   if(weather==='blizzard')assert.ok(level('howl')>.5&&a.beds.howl.filter.Q.value===9)
   if(sector===6)assert.ok(!level('rainBed')&&level('patter')>0)
   if(sector===8)assert.ok(level('leaves')&&level('drone')&&level('rainBed'))
 }
 assert.equal(nodes,count);assert.equal(buffers,3)
 a.forcePreset(null);a.update(6,'sandstorm',false,.1);assert.equal(level('patter'),0)
 const at=(k,v)=>assert.ok(Math.abs(level(k)-v)<.00001,k)
 a.forcePreset(6,'sandstorm');at('sand',.61*.20);at('bass',.52*.20);at('howl',.42*.20)
 a.forcePreset(6,'desertRain');at('patter',.52);at('drone',.033)
 a.forcePreset(7,'dryWind');at('howl',.46*.30)
 a.forcePreset(5,'blizzard');at('howl',.83)
 a.forcePreset(1,'clear');at('leaves',.23)
 a.forcePreset(9,'storm');at('patter',0);at('rainBed',0);
 assert.equal(a.rainGain.gain.value,0);
 assert.equal(a.effects.thunder.gate.value,1);
 assert.equal(a.effects.roll.gate.value,1);
 a.forcePreset(1,'rain');assert.equal(a.rainGain.gain.value,1);at('patter',.32)
 a.setMasterVolume(.45);a.toggleMute();assert.equal(a.masterGain.gain.value,0)
 a.toggleMute();assert.equal(a.masterGain.gain.value,.45)
 a.dispose();assert.equal(a.ctx,null)
 console.info('Audio graph passed. Three loops and',count,'nodes reused.')
}
test().catch(e=>{console.error(e);process.exitCode=1})
