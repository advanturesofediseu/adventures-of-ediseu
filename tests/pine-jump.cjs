// Sample the same imported model and pose solver as the forest reunion.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(require('node:path').resolve(__dirname,'../dist'));
const js=n=>fs.readFileSync(n+'.js','utf8');
const film=js('guardian-film'),art=js('guardian-art');
const source=[js('figures'),js('cast'),
 art.slice(art.indexOf(' const pinePerch='),art.indexOf(' let bridgeShade;')),
 film.slice(film.indexOf(' function pineJump('),film.indexOf(' function pineFork('))].join('\n');
const env={T:require(process.cwd()+'/three.js'),Math,Blob,TextDecoder,console,assert,
 read:path=>{const b=fs.readFileSync(path);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}};
vm.runInNewContext(source+`
const {sin,cos,PI:pi}=Math,clamp=(a,b,c)=>Math.max(b,Math.min(c,a)),mode='story',textures={};
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
(async()=>{
 const model=await readCast('saba',read(castFiles.saba),async()=>({}));
 const a=Object.assign(actor('saba'),{angle:pinePerch.yaw,stageRole:'archer',drawing:true,shot:.13});
 const pos=node=>new T.Vector3().setFromMatrixPosition(node.matrixWorld);
 const jump=t=>pineJump(t,pinePerch.height),contact=-jump(0).land;
 assert(contact>1.13&&contact<1.21);
 for(const fps of [24,30,60,120]){
  const dt=1/fps;
  let before=null,landed=null,settled=null,lowest=Infinity,peak=0,lift=0;
  for(let frame=0;frame<=2*fps;frame++){
   const t=frame/fps,j=a.pineJump=jump(t);
   castPose(model,a,t);
   const legs=model.legs,feet=legs.map(l=>pos(l.ankle)),hip=pos(legs[0].hip);
   assert(feet[0].x<-.09&&feet[1].x>.09);
   for(const l of legs){
    assert(Math.abs(pos(l.hip).distanceTo(pos(l.knee))-walkerBuild.saba.upper)<.001);
    assert(Math.abs(pos(l.knee).distanceTo(pos(l.ankle))-walkerBuild.saba.lower)<.001);
   }
   if(j.f===0||j.land>=0){
    for(const f of feet)assert(Math.abs(f.y-.11)<.015,'Boot above or below its support at '+t+'s '+f.y);
   }
   if(j.f>.38&&j.f<.47)assert(feet[0].z-feet[1].z>.4,'Need a leading knee and trailing boot');
   if(before&&j.f>0&&j.f<1&&t>.36+2*dt)
    assert(Math.abs((j.height-2*before.h+before.prev)/(dt*dt)+9.81)<1e-6);
   before={prev:before?.h,h:j.height};
   if(j.land>=0){
    assert.equal(j.height,0);
    landed??=feet;
    for(const i of [0,1])assert(landed[i].distanceTo(feet[i])<.016,'Boot slides after contact');
    lowest=Math.min(lowest,hip.y);
    settled=hip.y
   }
   peak=Math.max(peak,j.height);lift=Math.max(lift,feet[0].y)
  }
  assert(peak>pinePerch.height+.05&&lift>.4);
  assert(settled-lowest>.30);
  const end=model.legs.map(l=>pos(l.ankle));
  a.pineJump=null;castPose(model,a,2);
  for(const i of [0,1])assert(end[i].distanceTo(pos(model.legs[i].ankle))<1e-5);
 }
 console.log('Saba jumps clear, lands at '+contact.toFixed(3)+' s, compresses, holds both boots and returns to idle at 24–120 fps.');
})()
`,env).catch(e=>{console.error(e);process.exitCode=1});
