'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
process.chdir(require('node:path').resolve(__dirname,'../dist'));
const script=n=>fs.readFileSync(n+'.js','utf8');
const data=vm.runInNewContext(script('guardian-lines')+';'+script('guardian-voice')+
 ';({guardianTracks,guardianKaTracks,guardianLines,guardianTakes,journeySpeech,hearthKaTiming})');
const {guardianTracks:en,guardianKaTracks:ka,guardianLines:lines,journeySpeech:journey}=data;
const files=new Set();
function check(p){
 assert(fs.statSync('audio/'+p+'.mp3').size>1000,p);
 files.add(p);
}
const g=script('guardian'),c=script('campaign'),opts={sound:true,dialogueGain:1,dub:0,ka:false};
const ctx={opts,guardianTakes:data.guardianTakes,mode:'story',document:{hidden:false},voice:null,guardianTracks:en,guardianKaTracks:ka,journeySpeech:journey,player:{},Audio:class {
 constructor(src){this.src=src;this.paused=true}
 play(){this.paused=false;return Promise.resolve()} pause(){this.paused=true}
}};
function part(text,a,b){
 const i=text.indexOf(a),j=text.indexOf(b,i);
 assert(i!==-1&&j>i,a);
 return text.slice(i,j)
}
vm.runInNewContext('let begun=true,voiceLine=null,take=null,prepared=null; function mixTracks(){}\n'+
 part(g,' const dub=()=>',' function track(')+part(g,' function stopVoice()',' function bark(')+
 part(c,'function resumeDialogue','function say(')+';globalThis.nowPlaying=()=>voiceLine;',ctx);
// These repeated lines have different intentions. Check that their audio and
// mouth animation follow the chosen scene, even when subtitles use the other language.
for(const [dub,takes] of data.guardianTakes.entries()){
 opts.dub=dub;opts.ka=!dub;
 for(const [i,[seconds,env]] of Object.entries(takes)){
  assert(lines[i][dub+1]&&/[1-9]/.test(env)&&Math.abs(seconds-env.length*.06)<.07);
  assert.deepEqual(ctx.reading(+i),takes[i]);
  check('guardian/'+(dub?'ka/':'')+'take-'+i);
 }
 for(const [a,b] of [[60,119],[63,121]]){
  assert.equal(ctx.audioId(a),a);assert.equal(lines[a][dub+1],lines[b][dub+1]);
  assert(takes[a]&&takes[b]&&takes[a][1]!==takes[b][1]);
  assert(!fs.readFileSync(ctx.source(a,dub)).equals(fs.readFileSync(ctx.source(b,dub))));
 }
}
const gaps=[];
for(let i=0;i<lines.length;i++){
 for(const [language,bank] of Object.entries({en,ka})){
  const want=!!lines[i][language==='en'?1:2];
  if(want&&!bank[i]){
   gaps.push({language,i,speaker:lines[i][0]});
   continue
  }
  assert.equal(!!bank[i],want,language+' '+i);
  if(!want)continue;
  const [duration,shape]=bank[i];assert(duration>.24&&/[1-9]/.test(shape),String(i));
  assert(Math.abs(shape.length*.06-duration)<.13,String(i))
 }
}
for(const dub of [0,1,2]){
 opts.dub=dub;opts.ka=dub!==1;
 for(let i=-1;i<lines.length;i++){
  const prev=ctx.nowPlaying();ctx.prime(i);ctx.speak(i);
  if(prev)assert(prev.paused);
  const v=ctx.nowPlaying();
  if(dub===2||i!==-1&&!(dub?ka:en)[i]){assert(!v);continue}
  const path='guardian/'+(dub?'ka/':'')+(i<0?'open':data.guardianTakes[dub][i]?'take-'+i:i===118?'iron-118':i===120?'iron-warning':[11,12,36,168].includes(i)?'warrant-'+i:i===8?'ravine-'+i:[78,79,80,84,85,86].includes(i)||i>=179?'coast-'+i:i);
  assert.equal(v.src,'audio/'+path+'.mp3');check(path);
  assert(!v.paused);ctx.document.hidden=true;ctx.syncVoice();assert(v.paused);
  ctx.document.hidden=false;ctx.syncVoice();assert(!v.paused);
  v.onended();assert(!ctx.nowPlaying())
 }
 if(dub===2)continue;
 for(let i=0;i<=30;i++)check((dub?'':'en/')+i);
 for(const ending of ['sacrifice','liberator','guardian','guest'])for(const vow of ['watch','river']){
  Object.assign(ctx.player,{ending,vow});
  for(let i=20;i<=32;i++){
   const key=ctx.winterAudioKey(i);assert(journey[key]?.[dub],key);
   const v=ctx.playLine(key,'journey');const p='dialogue/'+(dub?'ka/':'en/')+key;
   assert.equal(v.src,'audio/'+p+'.mp3');check(p)
  }
 }
 for(const [key,env] of Object.entries(journey))if(env[dub]){
  assert(/[1-9a-f]/.test(env[dub]));check('dialogue/'+(dub?'ka/':'en/')+key)
 }
}
opts.dub=0;ctx.prime(43);opts.dub=1;ctx.speak(43);
assert.equal(ctx.nowPlaying().src,'audio/guardian/ka/43.mp3');
opts.dub=2;ctx.syncVoice();assert(!ctx.nowPlaying());
console.log('Verified',files.size,'existing audio files, dialogue routing, mute, pause, and preloading');
assert.deepEqual(gaps,[],'Every story cue requires both dubs');
assert.equal(lines.filter(line=>line[0]==='YOUNG EDISEU').length,9);
// Local dialogue is identical in both performances, including preloads.
// The echoes and Saba's replies remain in the selected language.
const bank=vm.runInNewContext(script('river-voice')+';({riverTracks,riverMegrelian,crossingVoice})')
Object.assign(ctx,bank)
assert.equal(Object.keys(bank.riverMegrelian).length,130)
for(const dub of [1,0,2]){
 opts.dub=dub
 for(const n of [...Object.keys(bank.riverMegrelian).map(Number),25,32,38,41,97,98,99,183,186,198]){
  const regional=bank.riverMegrelian[n]
  if(regional)assert(/[1-9]/.test(regional[1])&&Math.abs(regional[1].length*.06-regional[0])<.13)
  ctx.prime(200+n);ctx.speak(200+n)
  const v=ctx.nowPlaying()
  if(dub===2){assert(!v);continue}
  const path='river/'+(regional?'xmf/':dub&&n>32?'ka/':'')+([183,186,198].includes(n)?'coast-':'')+n
  assert.equal(v.src,'audio/'+path+'.mp3');check(path);v.onended()
 }
}
console.log('Regional performances verified in both dubs and with voices off')

for(const dub of [0,1,2]){
 opts.dub=dub;
 for(let n=300;n<=436;n++){
  ctx.prime(200+n);ctx.speak(200+n);
  const v=ctx.nowPlaying();
  const id=({304:3,325:35,326:36,327:37,329:34})[n];
  if(dub===2||(!id&&!bank.crossingVoice[dub][n])){assert(!v);continue}
  const path='river/'+(id&&id!==3?'xmf/':dub?'ka/':'')+(id||'crossing-'+n);
  assert.equal(v.src,'audio/'+path+'.mp3');check(path);v.onended()
 }
}
console.log('Crossing recordings and subtitle-only cues verified in all three modes')
