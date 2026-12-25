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
musicCtx.listen();assert.equal(tracks.reed.loop,false);
for(const id of ['wind','drums','royal'])assert.equal(tracks[id].loop,true);
assert.equal(tracks.reed.src,'audio/reed.mp3');assert.equal(tracks.reed.volume,.25);
musicCtx.combat=true;
for(const m of ['panel','pause','title']){
 musicCtx.mode=m;musicCtx.soundMix();assert.equal(tracks.drums.volume,0);assert.equal(tracks.reed.volume,.25)
}
assert.equal(writes,1);
musicCtx.mode='story';musicCtx.sceneID=2;musicCtx.combat=false;musicCtx.soundMix();
assert(tracks.reed.volume>0&&tracks.reed.volume<.25);
musicCtx.mode='panel';musicCtx.opts.music=false;musicCtx.soundMix();
assert.equal(tracks.reed.volume,0);assert(tracks.wind.volume>0);
musicCtx.opts.sound=false;musicCtx.soundMix();assert.equal(tracks.wind.volume,0);
assert.equal(tracks.reed.plays,1);
tracks.reed.onended();
assert.equal(tracks.reed.src,'audio/ossetian-tunes.mp3');
assert.equal(tracks.reed.volume,0);
musicCtx.opts.sound=musicCtx.opts.music=true;musicCtx.soundMix();
assert(Math.abs(tracks.reed.volume-.10867)<.0001);
assert.equal(tracks.reed.plays,2);
tracks.reed.onended();
assert.equal(tracks.reed.src,'audio/reed.mp3');assert.equal(tracks.reed.volume,.25);
assert.equal(tracks.reed.plays,3);
musicCtx.document.hidden=true;tracks.reed.onended();
assert.equal(tracks.reed.plays,3);
musicCtx.document.hidden=false;tracks.reed.onerror();
assert.equal(tracks.reed.src,'audio/reed.mp3');assert.equal(tracks.reed.plays,4);
tracks.reed.onerror();assert.equal(tracks.reed.plays,4);
console.info('Two-track rotation, gain, mute, combat, dialogue, hidden tab and bounded fallback passed');
