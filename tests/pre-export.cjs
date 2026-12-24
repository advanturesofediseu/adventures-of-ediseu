// Fractional display scales, hidden tabs and bounded animation substeps.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(path.join(__dirname,'../dist/'+file+'.js'),'utf8')
const world=read('world'),campaign=read('campaign')
let observer,updates=[],polls=0,frames=0,paints=0
const stage={},status={}
const env={innerWidth:1536,innerHeight:864,window:{devicePixelRatio:1.25},document:{hidden:false},
 ResizeObserver:class{constructor(fn){observer=fn}observe(target){assert.equal(target,stage)}},
 gpu:{},screenCanvas:{parentElement:stage},opts:{quality:2,adaptive:true,fps:true},
 mode:'play',portraitDetail:false,last:0,$:()=>status,
 requestAnimationFrame(){frames++},pollPad(){polls++},
 update(dt,draw,elapsed){assert(dt<=.020001);updates.push(dt);if(draw)paints++}}
vm.runInNewContext('let W,H,F,frame,pixels,depth,stillKey;'+
 world.slice(world.indexOf('function renderSize('),world.indexOf("window.addEventListener('resize'"))+
 campaign.slice(campaign.indexOf('let fpsTime='),campaign.indexOf("let inspectLast=")),env)
env.watchDisplay()
function physical(w,h){observer([{devicePixelContentBoxSize:[{inlineSize:w,blockSize:h}]}])}
function size(w,h){assert.deepEqual([env.screenCanvas.width,env.screenCanvas.height],[w,h])}
env.resizeGame();size(1920,1080)
physical(1919,1080);size(1919,1080)
let time=1000
for(let dpr of [1,1.25,1.5,1.75,2]){
 env.window.devicePixelRatio=dpr;env.innerWidth=Math.round(1920/dpr);env.innerHeight=Math.round(1080/dpr)
 env.animate(time+=1000/60);physical(1920,1080);size(1920,1080)
 env.opts.resolution=720;env.resizeGame();size(1280,720)
 env.opts.resolution=0;env.resizeGame()
}
for(const hz of [30,60,90,120,144]){
 updates=[];paints=polls=frames=0;
 for(let j=0;j<hz;j++)env.animate(time+=1000/hz)
 assert.equal(paints,hz);assert.equal(polls,hz);assert.equal(frames,hz)
 assert(Math.abs(updates.reduce((x,y)=>x+y,0)-1)<1e-7)
}
env.document.hidden=true;updates=[];env.animate(time+=4500);assert.equal(updates.length,0)
env.document.hidden=false;env.animate(time+=3000);assert.deepEqual(updates,[1/60])
updates=[];env.animate(time+=190)
assert.equal(updates.length,5);assert(Math.abs(updates.reduce((x,y)=>x+y,0)-.1)<1e-7)
assert.match(status.textContent,/ms/)
console.log('Passed fractional display scaling, 30–144 Hz, resume and long-frame recovery')
