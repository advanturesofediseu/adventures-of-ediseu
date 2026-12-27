const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(require('path').join(__dirname,'../dist'));
const code=fs.readFileSync('campaign.js','utf8'),pad=fs.readFileSync('pad.js','utf8');
const fragment=(s,start,end)=>s.slice(s.indexOf(start),s.indexOf(end,s.indexOf(start)));
let focused=null,chosen=null,closed=0,blurred=0;
const buttons=Array.from({length:10},(_,i)=>({
 focus(){focused=i;ctx.panelIndex=i},
 click(){chosen=i}
}));
const nodes={
 content:{querySelectorAll:()=>ctx.panel==='Graphics'?buttons.slice(0,3):buttons},menu:{querySelector:()=>buttons[4]},
 oathConfirm:{},oathBack:{blur(){blurred++}}
};
const ctx={mode:'panel',panel:'Graphics',panelIndex:1,padState:{dir:0,repeat:0},
 $:id=>nodes[id],back:()=>closed++};
vm.runInNewContext([fragment(code,'function movePanel(','function openPanel('),
 fragment(code,"$('oathConfirm').onclick=","$('close').onclick=back;"),
 fragment(pad,'function padMenu(','const padMove=')].join('\n'),ctx);
let adjustment;
for(let i=0;i<3;i++)buttons[i].adjust=d=>adjustment=[i,d];
ctx.movePanel(1,0);assert.deepEqual(adjustment,[1,1]);
ctx.movePanel(0,1);assert.equal(focused,2);
ctx.movePanel(-1,0);assert.deepEqual(adjustment,[2,-1]);
ctx.movePanel(0,1);assert.equal(focused,0);
ctx.padMenu(.5,0,-1,()=>false);assert.equal(focused,2);
ctx.padMenu(.5,0,0,b=>b===0);assert.equal(chosen,2);
ctx.panel='Settings';ctx.panelIndex=0;
ctx.movePanel(0,-1);assert.equal(focused,9);
nodes.oathConfirm.onclick();assert.equal(chosen,9);
ctx.mode='pause';nodes.oathBack.onclick();assert.equal(blurred,1);assert.equal(closed,1);
nodes.oathConfirm.onclick();assert.equal(chosen,4);
console.info('Graphics navigation, gamepad focus and confirm, Settings wrap, Pause and Back passed');
// Exercise the actual sound mixer without a live audio device.
let writes=0;
const tracks={},musicCtx={document:{hidden:false},mode:'title',library:tracks,ambientKind:'',concert:null,combat:false,
 opts:{sound:true,music:true},begun:false,window:{},ac:null,mix:null,voice:null,soundPool:{},
 storage:{set(){writes++;return true}},$:()=>({classList:{toggle(){}}}),quietEffects(){},stopAmbient(){},
 Audio:class{constructor(src){this.src=src;this.plays=0} play(){this.plays++;return Promise.resolve()}}};
vm.runInNewContext(fragment(code,'let lastSavedOptions=','function silence()'),musicCtx);
musicCtx.listen();
const ambient=tracks['megruli-nana-remix'],gain=.6*10**(-2.8/20);
assert.deepEqual(Object.keys(tracks),['megruli-nana-remix','drums','royal']);
for(const [name,track] of Object.entries(tracks)){
 assert.equal(track.src,'audio/'+name+'.mp3');
 assert.equal(track.loop,true);
}
assert.equal(ambient.volume,.25*gain);
assert(!ambient.onended&&!ambient.onerror);
musicCtx.combat=true;
for(const m of ['panel','pause','title']){
 musicCtx.mode=m;musicCtx.soundMix();assert.equal(tracks.drums.volume,0);assert.equal(ambient.volume,.25*gain)
}
assert.equal(writes,1);
musicCtx.mode='play';musicCtx.soundMix();
assert.equal(ambient.volume,.07*gain);assert.equal(tracks.drums.volume,.36);
musicCtx.combat=false;musicCtx.soundMix();
assert.equal(ambient.volume,.25*gain);
musicCtx.concert={started:true};musicCtx.soundMix();
assert.equal(ambient.volume,.25*gain*.08);
musicCtx.concert=null;musicCtx.mode='story';musicCtx.sceneID=2;musicCtx.soundMix();
assert.equal(ambient.volume,.25*gain*.46);
musicCtx.sceneID=11;musicCtx.soundMix();
assert.equal(ambient.volume,0);assert.equal(tracks.royal.volume,.29*.46);
musicCtx.mode='panel';musicCtx.opts.music=false;musicCtx.soundMix();
assert.equal(ambient.volume,0);assert.equal(tracks.wind,undefined);
musicCtx.opts.sound=false;musicCtx.soundMix();assert.equal(tracks.wind,undefined);
musicCtx.opts.sound=musicCtx.opts.music=true;musicCtx.soundMix();musicCtx.listen();
assert.equal(ambient.volume,.25*gain);assert.equal(ambient.plays,1);
console.info('Megruli Nana (Remix) loops alone in menus and exploration, with combat, dialogue, hall, flute and mute levels preserved');

// The original Siege mode has its own audio initialization and settings.
const players=[],events={};
const siege={ac:null,background:null,mix:null,window:{},opts:{music:true,sound:true},
 document:{hidden:false,addEventListener(k,fn){events[k]=fn}},$:musicCtx.$,storage:{set(){}},
 Audio:class{
  constructor(src){this.src=src;this.paused=true;players.push(this)}
  play(){this.paused=false;return Promise.resolve()}
  pause(){this.paused=true}
 }};
vm.runInNewContext(fragment(fs.readFileSync('main.js','utf8'),'function listen()','function fullscreen()'),siege);
siege.listen();siege.listen();
const song=players[0];
assert.equal(players.length,1);assert.equal(song.src,ambient.src);
assert(song.loop&&!song.paused);assert.equal(song.volume,ambient.volume);
siege.opts.music=false;siege.refreshSound();assert(song.paused);
siege.opts.music=true;siege.refreshSound();assert(!song.paused);
siege.document.hidden=true;events.visibilitychange();assert(song.paused);
siege.document.hidden=false;events.visibilitychange();assert(!song.paused);
siege.opts.sound=false;siege.refreshSound();assert(song.paused);
console.info('Siege background loop, visibility, duplicate prevention and mute passed');
