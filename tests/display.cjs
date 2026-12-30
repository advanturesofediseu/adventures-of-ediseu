const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(require('node:path').join(__dirname,'../dist/'+name+'.js'),'utf8')
const world=read('world'),campaign=read('campaign')
const test={gpu:{},opts:{quality:2,adaptive:true},innerWidth:1920,innerHeight:1080,
 screenCanvas:{},ctx:{createImageData:(width,height)=>({width,height,data:new Uint8Array(4*width*height)})},
 window:{devicePixelRatio:1},document:{hidden:false},portraitDetail:false,fpsAvg:9,scale3:1}
vm.runInNewContext('let W,H,F,frame,depth,pixels,stillKey;'+
 world.slice(world.indexOf('function renderSize('),world.indexOf("window.addEventListener('resize',resizeGame)"))+
 campaign.slice(campaign.indexOf('function scaleQuality('),campaign.indexOf('function animate(t)')),test)
function check(w,h,d,q,x,y){
 const size=test.renderSize(w,h,d,q,!!test.gpu,true)
 assert.deepEqual([...size],[x,y])
}
check(1920,1080,1,2,1920,1080)
check(1920,1080,1,1,1600,900)
check(3840,2160,1,3,2560,1440)
const [x,y]=test.renderSize(844,390,3,2,true,true)
assert(x>1900&&y>=900&&Math.abs(x/y-844/390)<.003)
check(390,844,3,2,y,x)
test.resizeGame()
for(let i=0;i<200;i++)test.scaleQuality(.11)
assert.equal(test.scale3,1)
assert.equal(test.screenCanvas.height,1080)
test.gpu=null;test.resizeGame()
check(1363,936,1,0,699,480)
check(1920,1080,1,1,960,540)
assert.equal(test.screenCanvas.height,600)
test.opts.adaptive=false;test.resizeGame()
assert.equal(test.screenCanvas.height,1080)
test.gpu={};test.resizeGame()
assert(vm.runInNewContext('frame===null&&depth===null&&pixels===null',test))
console.info('Passed phone rotation, pixel density, quality, slow frames, CPU fallback and recovery')
for(const [res,wide] of [[480,854],[720,1280],[1080,1920],[2160,3840]]){
 for(const hw of [true,false])for(const level of [0,1,2]){
  test.opts.detail=level
  assert.equal(test.sceneDetail(),level)
  assert.deepEqual([...test.renderSize(1920,1080,2,2,hw,true,false,res)],[wide,res])
  assert.deepEqual([...test.renderSize(1080,1920,3,2,hw,true,false,res)],[res,wide])
 }
 test.opts.resolution=res
 test.resizeGame()
 assert.equal(test.screenCanvas.width,wide)
 assert.equal(test.screenCanvas.height,res)
}
assert.equal(test.renderSize(2560,1080,2,2,true,true,false,2160)[0],4096)
console.info('Passed manual resolutions, rotation, independent presets and wide aspect cap')
vm.runInNewContext('classicFrame=true',test)
test.opts.resolution=1080
test.resizeGame()
assert.equal(test.screenCanvas.width,1440)
assert.equal(test.screenCanvas.height,1080)
vm.runInNewContext('classicFrame=false',test)
test.resizeGame()
assert.equal(test.screenCanvas.width,1920)
console.info('Passed 4:3 and full display switching')

// Only sustained low delivery on fully automatic settings can change
// pixel count. Respect a frame cap, manual output and a suspended tab.
vm.runInNewContext('let slowSamples=0,fastSamples=0;',test)
Object.assign(test.opts,{detail:4,resolution:0,pixelScale:0,limit:0})
test.resizeGame()
function samples(n,fps,dt=1/fps){
 test.fpsAvg=fps
 while(n--)test.scaleQuality(dt)
 return test.screenCanvas.height
}
assert.equal(samples(1,19),1080)
assert.equal(samples(1,19),1080)
assert.equal(test.sceneDetail(),1)
assert.equal(samples(2,25),918)
assert.equal(samples(4,20),810)
assert.equal(test.sceneDetail(),0)
assert.equal(samples(100,12),810)
assert.equal(samples(9,60),810)
assert.equal(samples(31,60),1080)
assert.equal(test.sceneDetail(),2)
test.opts.limit=30
assert.equal(samples(30,30),1080)
test.document.hidden=true
assert.equal(samples(20,10),1080)
test.document.hidden=false
assert.equal(samples(20,10,.55),1080)
test.opts.resolution=720;test.resizeGame()
assert.equal(samples(10,15),720)
test.opts.resolution=0;test.opts.pixelScale=85;test.resizeGame()
assert.equal(samples(10,12),918)
test.opts.detail=2;test.opts.pixelScale=0;test.resizeGame()
assert.equal(samples(10,12),1080)
console.info('Auto quality, bounded recovery, explicit preferences and pause passed')
Object.assign(test.opts,{detail:4,adaptive:true,resolution:0,pixelScale:0,limit:0})
test.gpu=null;test.resizeGame()
assert.equal(samples(12,4),360)
assert.equal(samples(50,60),600)
test.opts.resolution=720;test.resizeGame()
assert.equal(samples(10,4),720)
console.info('Software rendering under load, recovery and manual resolution passed')
