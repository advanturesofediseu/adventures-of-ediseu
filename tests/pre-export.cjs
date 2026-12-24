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
 update(dt,draw,elapsed){assert.equal(dt,1/240);assert.equal(elapsed,dt);updates.push(dt);if(draw)paints++}}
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
for(const hz of [30,60,90,120,144,165,200,240]){
 updates=[];paints=polls=frames=0;
 for(let j=0;j<hz;j++)env.animate(time+=1000/hz)
 assert.equal(paints,hz);assert.equal(polls,hz);assert.equal(frames,hz)
 assert(Math.abs(updates.reduce((x,y)=>x+y,0)-1)<1e-7)
}
env.document.hidden=true;updates=[];env.animate(time+=4500);assert.equal(updates.length,0)
env.document.hidden=false;env.animate(time+=3000);assert.equal(updates.length,4)
updates=[];env.animate(time+=190)
assert.equal(updates.length,12);assert(Math.abs(updates.reduce((x,y)=>x+y,0)-.05)<1e-7)
assert.match(status.textContent,/ms/)
console.info('Passed fractional display scaling, 30–240 Hz, resume and long-frame recovery')

// Exercise the independent classic scheduler too, including discontinuities.
const classic=read('main')
let ticks=0,draws=0
const old={last:1000,mode:'play',document:{hidden:false},update(dt,draw){
 assert.equal(dt,1/240);ticks++;if(draw)draws++
}}
vm.runInNewContext(classic.slice(classic.indexOf('let siegeDebt='),classic.indexOf("addEventListener('contextmenu'")),old)
for(const hz of [60,75,90,120,144,165,200,240]){
 const start=old.last;ticks=draws=0
 for(let i=1;i<=hz;i++)old.tick(start+i*1000/hz)
 assert.equal(ticks,240);assert.equal(draws,hz)
}
ticks=0;old.tick(old.last+147);assert.equal(ticks,12)
ticks=0;old.document.hidden=true;old.tick(old.last+2900);assert.equal(ticks,0)
old.document.hidden=false;old.tick(old.last+1200);assert.equal(ticks,4)
console.info('Classic 60–240 Hz scheduler and stall handling passed')
