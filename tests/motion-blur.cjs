const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=n=>fs.readFileSync(require('node:path').join(__dirname,'../dist/'+n+'.js'),'utf8')
const source=read('world'),campaign=read('campaign')
const settings=campaign.split('\n').find(l=>l.includes('includes(opts.motionBlur)'))
for(const [touch,saved,expected] of [[true,null,1],[false,undefined,2],[true,0,0],[true,3,3],[false,99,2]]){
 const opts={motionBlur:saved}
 vm.runInNewContext(settings,{opts,touch});assert.equal(opts.motionBlur,expected)
}
const calls=[],env={viewX:0,viewS:0,U:1,V:0,cam:{hz:320,y:2},W:1280,H:720,F:740,mode:'play',
 opts:{motionBlur:2},performance:{now:()=>t},gpu:{flush(){},motionBlur:m=>calls.push(m)}}
let t=0
vm.runInNewContext(source.slice(source.indexOf('const cameraShutter=')),env)
function step(angle=0,scene='field',ms=16){
 t+=ms;env.U=Math.cos(angle);env.V=Math.sin(angle)
 const n=calls.length;env.presentWorld(scene);return calls[n]
}
assert(!step());assert(!step())
const a=step(.03),b=step(.09,'field',32)
assert(a.x<0&&Math.abs(a.x-b.x)<.00001)
assert(!step(.09));assert(!step(1));assert(!step(1.02,33));assert(!step(1.04,34))
assert(!step(1.06,34,500))
env.W=1920;assert(!step(1.07,34));env.viewX=80;assert(!step(1.08,34))
env.mode='panel';assert(!step());env.mode='play';assert(!step())
env.viewS=.4;assert(step().zoom>0)
env.opts.motionBlur=0;assert(!step(.11));env.opts.motionBlur=1;assert(!step())
assert(Math.abs(step(.03).x)<Math.abs(a.x))
let draws=0
env.gpu=null;env.frame={};env.ctx={canvas:{},putImageData(){},save(){},restore(){},drawImage(){draws++}}
step(.03);step(.08);step(.08);assert.equal(draws,1)
const trace=[],gl=new Proxy({TEXTURE0:100},{get:(o,k)=>o[k]??(k===k.toUpperCase()?k:(...args)=>{trace.push([k,...args]);return k})})
const g=read('gpu'),mock={gl,program:()=>1,W:1280,H:720,F:740,cam:env.cam,console}
vm.runInNewContext(g.slice(g.indexOf(' let blur=null'),g.indexOf(' screenCanvas.before(el)')),mock)
mock.motionBlur(a);mock.motionBlur(b);mock.W=1440;mock.motionBlur(a)
assert.equal(trace.filter(x=>x[0]==='texImage2D').length,2)
assert.equal(trace.filter(x=>x[0]==='copyTexSubImage2D').length,3)
assert.equal(trace.filter(x=>x[0]==='drawArrays').length,3)
assert.deepEqual(trace.slice(-3),[['activeTexture',100],['depthMask',true],['enable','DEPTH_TEST']])
mock.releaseBlur();assert.equal(trace.at(-2)[0],'deleteTexture')
console.log('Camera, device defaults, Off, cuts, resize, CPU and GPU state passed')
