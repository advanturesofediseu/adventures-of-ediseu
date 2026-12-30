// Pointer events in game coordinates. Two different IDs represent two thumbs.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'../dist',file),'utf8');
const html=read('index.html'),game=read('campaign.js');
const buttons=Array.from(html.match(/<div id="actions">(.*?)<\/div>/s)[1].matchAll(/<button [^>]*data-key="(\w+)"/g),m=>({
 dataset:{key:m[1]},setPointerCapture(id){this.captured=id}
}));
assert(buttons.some(b=>b.dataset.key==='KeyH'));
assert(!buttons.some(b=>b.dataset.key==='KeyT'));
for(const key of ['ShiftLeft','KeyQ','KeyC']){
 assert(!buttons.some(b=>b.dataset.key===key));
 assert(!read('siege.html').includes('data-key="'+key+'"'))
}
assert.equal(buttons.length,6);
const eagleAction=buttons.find(b=>b.dataset.key==='KeyH');
const classes=new Set(),stick={
 getBoundingClientRect:()=>({width:100,height:100,left:50,top:250}),
 firstElementChild:{style:{}},setPointerCapture(id){this.captured=id},
 classList:{add:k=>classes.add(k),remove:(...names)=>names.forEach(k=>classes.delete(k)),
  toggle:(k,on)=>on?classes.add(k):classes.delete(k)}
};
const tapAction={hidden:true,firstElementChild:{},lastElementChild:{},dataset:{}};
const nodes={stick,eagleAction,tapAction},actions=[],handlers={};
const listen=(k,fn)=>handlers[k]=fn,document={querySelectorAll:()=>buttons,addEventListener:listen};
let speaker=null,elder=null,local=null,landing=-1,goal=null,signal=null;
const context={
 document,$:id=>nodes[id],addEventListener:listen,keys:{},mode:'play',action:k=>actions.push(k),
 stickX:0,stickY:0,drag:null,heading:0,fieldHeight:0,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),
 combat:false,concert:null,rideTransition:null,voyage:null,offshore:null,player:{hp:100,crown:0,winter:0},
 riverLanding:()=>landing,landings:[{}],availableCrownGoal:()=>goal,crownGoal:()=>goal,
 inReachOfSignal:()=>!!signal,winterGoal:()=>signal,winterTasks:[['Light signal']],
 frostChapters:[['','','Greet the queen']],riverTour:{near:()=>false},
 headwaters:{canRest:()=>false,wet:()=>false},treasure:{near:()=>false},kupreAction:()=>null,
 woodYard:{worker:{},near:()=>false},distance:()=>5,L:en=>en,
 interlocutor:()=>speaker,nearbyElder:()=>elder,snowVillage:{nearby:()=>local}
};
const extract=(from,to)=>game.slice(game.indexOf(from),game.indexOf(to,game.indexOf(from)));
vm.runInNewContext([
 read('touch.js'),extract('function sprintHeld()', 'function screen('),
 extract("addEventListener('pointerdown',e=>{if(!['play','inspect']", "// Use relative mouse"),
 extract("addEventListener('pointercancel',e=>{","labels();menu();"),
 'this.touchControls=bindTouchControls();this.prompts=bindTouchPrompts()'
].join('\n'),context);
const e=(id,x=100,y=300)=>({pointerType:'touch',pointerId:id,button:0,clientX:x,clientY:y,
 target:{closest:()=>null},preventDefault(){}});
const guard=buttons.find(b=>b.dataset.key==='KeyK'),strike=buttons.find(b=>b.dataset.key==='KeyJ');
context.changeStyle=()=>{};
for(const bout of [null,{phase:'ready'}]){
 context.player.bout=bout;
 guard.onpointerdown(e(21));strike.onpointerdown(e(22));
 assert.deepEqual(actions.splice(0),['KeyK',bout?'KeyJ':'KeyU']);
 strike.onpointerup(e(22));guard.onpointerup(e(21));
 assert(!context.keys.KeyK&&!context.keys.KeyJ)
}
delete context.player.bout;
const sprint=()=>context.sprintHeld();
stick.onpointerdown(e(1));assert.equal(stick.captured,1);
stick.onpointermove(e(1,100,283));assert(Math.abs(context.stickY-.5)<1e-12);
stick.onpointermove(e(1,100,245));assert.equal(context.stickY,1);assert(!sprint());
stick.onpointermove(e(1,100,191));assert(sprint()&&classes.has('sprinting'));
handlers.pointerdown(e(2,500,190));
stick.onpointerdown(e(2));stick.onpointermove(e(2));stick.onpointercancel(e(2));
assert.equal(stick.captured,1);
handlers.pointermove(e(2,550,202));assert(context.heading>0&&context.fieldHeight>0&&sprint());
const before=context.heading;
stick.onpointermove(e(1,150,220));assert(sprint());
stick.onpointermove(e(1,100,234));assert(!sprint());
stick.onpointermove(e(1,270,198));assert(!sprint());
stick.onpointermove(e(1,100,187));assert(sprint());
handlers.pointercancel(e(1));stick.onpointercancel(e(1));
assert(!sprint()&&!context.stickY&&!context.stickX);
handlers.pointermove(e(2,590,202));assert(context.heading>before);
handlers.pointercancel(e(2));assert.equal(context.drag,null);
stick.onpointerdown(e(3));stick.onpointermove(e(3,100,186));
stick.onlostpointercapture(e(3));assert(!sprint());
context.keys.ShiftLeft=true;assert(sprint());
delete context.keys.ShiftLeft;assert(!sprint());
stick.onpointerdown(e(5));stick.onpointermove(e(5,100,183));
handlers.blur();assert(!sprint()&&!classes.size);
stick.onpointerdown(e(7));stick.onpointermove(e(7,100,180));document.hidden=true;
handlers.visibilitychange();assert(!sprint()&&!context.stickY);document.hidden=false;
const p=context.player,refresh=()=>context.prompts.refresh(p,speaker,elder,local);
const tap=()=>tapAction.onpointerdown(e(8));
refresh();assert(tapAction.hidden);
speaker={name:'Ako'};refresh();assert(!tapAction.hidden);assert.equal(tapAction.lastElementChild.textContent,'Ako');
tap();assert.equal(actions.pop(),'KeyT');
elder={name:['Mzia']};refresh();assert.equal(tapAction.lastElementChild.textContent,'Mzia');
elder=null;tap();assert(!actions.length&&tapAction.hidden);
local={name:'Marina'};refresh();tap();assert.equal(actions.pop(),'KeyE');
local=null;speaker=null;landing=0;refresh();assert.equal(tapAction.firstElementChild.textContent,'Board river boat');
tap();assert.equal(actions.pop(),'KeyT');
landing=-1;goal={};refresh();assert.equal(tapAction.firstElementChild.textContent,'Greet the queen');
goal=null;signal={};refresh();assert.equal(tapAction.firstElementChild.textContent,'Light signal');
context.combat=true;refresh();assert(tapAction.hidden);context.combat=false;
signal=null;eagleAction.onpointerdown(e(9));eagleAction.onpointerup(e(9));assert.equal(actions.pop(),'KeyH');
p.eagle={stage:'approach'};refresh();assert(eagleAction.disabled&&tapAction.hidden);
p.eagle.stage='soar';refresh();assert(!eagleAction.disabled&&eagleAction.textContent==='Land');
eagleAction.onpointerdown(e(10));eagleAction.onpointerup(e(10));assert.equal(actions.pop(),'KeyH');
p.eagle=null;refresh();assert.equal(eagleAction.textContent,'Eagle');
let timer;
context.phoenix={};
context.setTimeout=(fn,ms)=>{assert.equal(ms,430);timer=fn;return 1};
context.clearTimeout=()=>{timer=null};
const up={...e(11),type:'pointerup'};
eagleAction.onpointerdown(e(11));eagleAction.onpointerup(up);
assert.equal(actions.pop(),'KeyH');assert.equal(timer,null);
eagleAction.onpointerdown(e(11));eagleAction.onpointercancel(e(11));
assert.equal(timer,null);assert.equal(actions.length,0);
eagleAction.onpointerdown(e(11));timer();eagleAction.onpointerup(up);
assert.deepEqual(actions.splice(0),['KeyZ']);
p.eagle={stage:'soar',phoenix:true};refresh();
assert.deepEqual(buttons.map(b=>b.textContent),['Dive','Roll','Down','Up','Land','Brake']);
eagleAction.onpointerdown(e(11));eagleAction.onpointerup(up);assert.equal(actions.pop(),'KeyH');
p.eagle=null;refresh();assert.equal(eagleAction.textContent,'Eagle');
console.info('Touch sprint, two-finger orbit, cancellation, contextual targets and eagle controls passed');

const layout=vm.runInNewContext(read('touch-layout.js')+'\ntouchLayout');
for(const file of ['index.html','siege.html']){
 const markup=read(file);
 assert(!/data-key="(ShiftLeft|KeyQ|KeyC)"/.test(markup));
 assert(markup.includes('touch-layout.js')&&markup.includes('touch-layout.css'))
}
const custom=layout.clean({KeyJ:{x:.67,y:.55,size:135},stick:{x:-1,y:-1,size:180},pause:{size:9},KeyQ:{x:0,y:0}});
assert(!custom.KeyQ&&custom.stick.size===170&&custom.pause.size===70);
for(const [w,h] of [[320,568],[390,844],[640,360],[844,390],[900,720],[1366,768]]){
 const base=layout.boxes(w,h,{},true),moved=layout.boxes(w,h,custom,true);
 assert.equal(Object.keys(base).length,12);
 assert.equal(Object.keys(layout.boxes(w,h,{},false)).length,6);
 assert.equal(moved.KeyJ.x,w*.67);assert.equal(moved.KeyJ.y,h*.55);
 assert.equal(moved.KeyJ.w,base.KeyJ.w*1.35);
 assert(moved.stick.y-1.34*moved.stick.h>=4.999);
 assert.equal(moved.KeyE.x,base.KeyE.x);
 for(const [id,b] of Object.entries(base)){
  for(const [other,q] of Object.entries(base)){
   if(id!==other)assert(Math.abs(b.x-q.x)>=(b.w+q.w)/2||Math.abs(b.y-q.y)>=(b.h+q.h)/2,
    w+'x'+h+' overlap '+id+' '+other)
  }
  for(const edge of [0,1]){
   const p=layout.boxes(w,h,{[id]:{x:edge,y:edge,size:170}},true)[id];
   assert(p.x-p.w/2>=4.99&&p.x+p.w/2<=w-4.99&&p.y-p.h/2>=4.99&&p.y+p.h/2<=h-4.99)
  }
 }
}
console.info('Touch layouts passed for portrait, landscape, scaling and safe edges');
