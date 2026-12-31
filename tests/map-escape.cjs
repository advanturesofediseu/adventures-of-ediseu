// Browser may release pointer lock asynchronously after changing to the map.
const vm=require('node:vm'),assert=require('node:assert/strict')
const code=require('node:fs').readFileSync(require.resolve('../dist/campaign.js'),'utf8')
const slice=(a,b)=>code.slice(code.indexOf(a),code.indexOf(b,code.indexOf(a)))
for(const lock of [true,false]){
 const handlers={},events=[],on=(k,f)=>handlers[k]=f
 const document={addEventListener:on,pointerLockElement:null,activeElement:{blur(){}},body:{}}
 if(lock)document.body.requestPointerLock=()=>{events.push('lock');document.pointerLockElement=document.body;handlers.pointerlockchange()}
 const c={document,storyVisit:'',addEventListener:on,player:{},mode:'map',keys:{},concert:null,atlasDrag:{},listen(){},
  matchMedia:()=>({matches:false}),menu:m=>{c.mode=m;events.push(m)}}
 vm.runInNewContext(slice('let mapEscapeHeld','let touchControls')+
  code.match(/^function back\(\).*$/m)[0]+
  '\nfunction resume(){ mode="play";captureLook() }\n'+
  slice("document.addEventListener('pointerlockchange'","addEventListener('pagehide'"),c)
 const clicks=[];
 c.$=id=>({click:()=>clicks.push(id)});
 for(const code of ['KeyZ','KeyX','KeyO']){
  const e={code,preventDefault(){},target:{tagName:'BODY'}};
  handlers.keydown(e);handlers.keydown({...e,repeat:true});
  handlers.keydown({...e,target:{tagName:'SELECT'}})
 }
 assert.deepEqual(clicks,['atlasZoom','clearPin','storyPin']);
 const esc={code:'Escape',preventDefault(){},target:{tagName:'SELECT'}}
 handlers.keydown(esc);handlers.pointerlockchange()
 handlers.keydown({...esc,repeat:true});assert.equal(c.mode,'play')
 assert.equal(c.atlasDrag,null);assert.deepEqual(events,[])
 handlers.keyup(esc);handlers.pointerlockchange()
 assert.equal(c.mode,'play')
 if(lock){document.pointerLockElement=null;handlers.pointerlockchange()}
 else handlers.keydown(esc)
 assert.equal(c.mode,'pause');assert.equal(events.filter(s=>s==='pause').length,1)
}
console.info('Map closes to gameplay, held Esc ignored and second Esc pauses with or without pointer lock.')
