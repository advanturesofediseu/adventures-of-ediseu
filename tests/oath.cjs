const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(require('path').join(__dirname,'../dist'));
const code=fs.readFileSync('campaign.js','utf8');
const extract=(a,b)=>code.slice(code.indexOf(a),code.indexOf(b,code.indexOf(a)));
const canvas={getContext(){},getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720})};
const buttons=[],nav={set innerHTML(x){buttons.length=0},append:b=>buttons.push(b),querySelectorAll:()=>buttons};
const elements={oath:canvas,menu:{querySelector:()=>({}),querySelectorAll:()=>buttons},backdrop:{style:{}}};
let action,save=null;
const ctx={assert,mode:'title',selection:0,save,winterSave:null,crownSave:null,L:x=>x,
 storage:{get:()=>save},screen:m=>ctx.mode=m,document:{getElementById:id=>elements[id]||{decode:()=>Promise.resolve()},
 querySelector:()=>nav,createElement:()=>({set innerHTML(html){this.textContent=html.replace(/<[^>]+>/g,'')},classList:{toggle(){}},click(){if(!this.disabled)this.onclick()}})},
 $:id=>elements[id],silence(){},tone(){},bell(){},start:s=>action=s,story:i=>action=i,openPanel:p=>action=p,
 winterStart:()=>action='winter',crownStart:()=>action='frozen'};
vm.runInNewContext([fs.readFileSync('oath.js','utf8'),extract('function select(','const emb='),extract('function menu(','function graphicsPanel('),extract('function back()','const scenes=')].join('\n'),ctx);
const click=y=>canvas.onclick({clientX:640,clientY:y});
ctx.menu();
assert.equal(ctx.selection,1);assert.equal(buttons[0].disabled,true);
click(447);assert.equal(ctx.selection,1);
ctx.select(0);assert.equal(ctx.selection,6);
ctx.select(7);assert.equal(ctx.selection,1);
ctx.back();click(621);assert.equal(action,undefined);
click(656);assert.equal(action,0);
click(535);click(491);assert.equal(action,'winter');
canvas.onwheel({preventDefault(){},deltaY:1});click(491);assert.equal(action,'frozen');
save={chapter:4};ctx.menu();assert.equal(ctx.selection,0);
click(491);assert.equal(action,save);
ctx.select(1);click(491);assert.equal(action,'reset');
for(const [i,p] of ['Controls','Graphics','Settings'].entries()){
 ctx.select(i+4);click(491);assert.equal(action,p)
}
console.info('Oath first launch, carousel, title toggle, chapters, continue, reset warning and panels passed');

// A gesture during loading must reveal the carousel once, never click its
// selected item. Escape restores the same artwork for every input method.
const splash={},pages=new Set(['at-start']),inputs={};
let listens=0;
const doc={...ctx.document,
 documentElement:{classList:{contains:c=>pages.has(c),add:c=>pages.add(c),remove:c=>pages.delete(c)}},
 getElementById:id=>id==='oathStart'?splash:ctx.document.getElementById(id),
 addEventListener:(type,fn)=>inputs[type]=fn};
const testStart={document:doc,mode:'title',selection:1,listen(){listens++},padState:{dir:0,repeat:0}};
const pad=fs.readFileSync('pad.js','utf8');
vm.runInNewContext(fs.readFileSync('oath.js','utf8')+';this.cover=oathMenu;'+
 pad.slice(pad.indexOf('function padMenu('),pad.indexOf('const padMove=')),testStart);
const cover=testStart.cover;
const key=code=>inputs.keydown({code,preventDefault(){},stopImmediatePropagation(){}});
action=null;
splash.onclick();
assert(cover.opening);
setImmediate(()=>{
 assert(cover.opening);
 cover.bind(nav,1);
 assert(!cover.opening&&!pages.has('at-start'));
 for(const trigger of [()=>key('Enter'),()=>key('Space'),splash.onclick,
  ()=>testStart.padMenu(.02,0,0,i=>i===9),()=>testStart.padMenu(.02,0,0,i=>i===0)]){
  cover.back();assert(cover.opening&&pages.has('at-start'));
  key('ArrowDown');testStart.padMenu(.02,0,1,()=>false);assert(cover.opening);
  trigger();assert(!cover.opening&&!pages.has('at-start'));
  assert.equal(action,null)
 }
 assert.equal(listens,6);
 console.info('Press Start early click, keyboard, touch/click and pad all stop at the menu')
});
