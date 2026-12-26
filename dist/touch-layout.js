// The editor and the playable HUD share one set of sizes and anchors.
// Only user-moved centres are stored, as fractions of the safe viewport.
const touchLayout=(()=>{
 const clampTo=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
 const names={
  stick:['Joystick','ჯოისტიკი'],KeyR:['Heal','წამალი'],KeyE:['Ride','ცხენი'],
  KeyK:['Guard','დაცვა'],Space:['Jump','ახტომა'],KeyH:['Eagle','არწივი'],
  KeyJ:['Strike','დარტყმა'],pause:['Pause','პაუზა'],chart:['Map','რუკა'],
  bagHud:['Bag','ჩანთა'],tapAction:['Talk','საუბარი'],gatherNode:['Gather','შეგროვება']
 };
 const word=(en,ka)=>campaign&&opts.ka?ka:en;
 const ids=Object.keys(names);
 let campaign=false,controls,dialog,area,bar,status,scale,selected,drag,draft,preview;
 function clean(data){
  const out={};
  for(const key of ids){
   const entry=data?.[key];
   if(!entry||typeof entry!=='object')continue;
   const v=out[key]={};
   if(Number.isFinite(entry.size))v.size=clampTo(entry.size,70,170);
   if(Number.isFinite(entry.x)&&Number.isFinite(entry.y)){
    v.x=clampTo(entry.x,0,1);v.y=clampTo(entry.y,0,1)
   }
  }
  return out
 }
 function boxes(w,h,settings,full){
  const result={};
  const d=clampTo(Math.min(w*.11,h*.135),40,80),gap=Math.max(6,d*.14);
  const joy=Math.min(w*.245,h*.275,178),margin=Math.max(11,w*.029);
  const right=w-margin-d/2,bottom=h-Math.max(h*.055,14)-d/2;
  const step=d+gap,cols=full?3:2;
  const size=clampTo(d*.86,37,58);
  const mapX=Math.min(w*.075,h*.08)+.015*w;
  const yTools=bottom-2*step-5;
  const promptX=clampTo((right-(cols-1)*step-d/2+joy*1.5)/2,w*.42,w*.5);
  const font=clampTo(d*.246,11,17);
  function add(id,cx,cy,width,height=width,px=font){
   const p=settings[id],factor=(p?.size||100)/100;
   const ratio=Math.min(factor,(w-10)/width,(h-10)/(height*(id==='stick'?1.86:1)));
   const a=width*ratio,b=height*ratio;
   const boundX=t=>clampTo(t,a/2+5,w-a/2-5);
   const boundY=t=>clampTo(t,b*(id==='stick'?1.34:.5)+5,h-b/2-5);
   const x=boundX(p?.x==null?cx:p.x*w),y=boundY(p?.y==null?cy:p.y*h);
   result[id]={x,y,w:a,h:b,font:px*ratio}
  }
  add('stick',Math.max(joy*.97,.13*w),h-joy/2-Math.max(h*.055,14),joy);
  const keys=full?['KeyR','KeyE','KeyK','Space','KeyH','KeyJ']:['KeyE','KeyK','Space','KeyJ'];
  keys.forEach((key,i)=>add(key,right-(cols-1-i%cols)*step,bottom-(i<cols?step:0),d));
  add('pause',right,yTools,size,size,font*1.18);
  if(full){
   const bagWidth=Math.max(103,2.15*d);
   add('chart',mapX,h*.5+size/2+5,size,size,font*1.16);
   add('bagHud',right-size/2-gap-bagWidth/2,yTools,bagWidth,size*.88,font);
   // If the space between the thumbs is too narrow, place both prompts
   // above the action area where longer names can still fit.
   const leftEdge=Math.max(joy*.97,.13*w)+joy/2,rightEdge=right-(cols-1)*step-d/2;
   const narrow=rightEdge-leftEdge<Math.max(125,d*3)+12;
   const px=narrow?w/2:clampTo(promptX,leftEdge+d*1.5+6,rightEdge-d*1.5-6);
   const pw=narrow?Math.min(.36*w,200):Math.max(125,d*3),ph=clampTo(.116*h,44,54);
   const py=(narrow?yTools-size/2-9:h-12)-ph/2;
   add('tapAction',px,py,pw,ph,font*1.1);
   add('gatherNode',px,py-8-ph,pw,ph,font)
  }
  return result
 }
 function bounds(){
  const r=area.getBoundingClientRect();
  const side=campaign&&opts.classic?Math.max(0,(innerWidth-innerHeight*4/3)/2):0;
  const left=Math.max(r.left,side),right=Math.min(r.right,innerWidth-side);
  return {left,top:r.top,width:right-left,height:r.height,side}
 }
 function place(el,b,x,y){
  const style=el.style;
  style.setProperty('--tx',x+'px');style.setProperty('--ty',y+'px');
  style.setProperty('--tw',b.w+'px');style.setProperty('--th',b.h+'px');
  style.setProperty('--tf',b.font+'px')
 }
 function redraw(){
  const r=bounds(),editing=!!dialog?.open;
  const layout=boxes(r.width,r.height,editing?draft:clean(opts.touchLayout),campaign);
  for(const [id,b] of Object.entries(layout)){
   const x=b.x+r.left,y=b.y+r.top;
   if(editing)place(preview[id],b,x,y);
   else{
    const localX=x-(id==='chart'?0:r.side);
    place(controls[id],b,localX,y);
    if(id==='tapAction')place($('leaveBoat'),b,localX,y)
   }
  }
 }
 function init(full){
  campaign=full;
  area=document.createElement('div');area.className='touch-bounds';document.body.append(area);
  controls={stick:$('stick'),pause:$('pause')};
  for(const button of document.querySelectorAll('#actions button'))controls[button.dataset.key]=button;
  if(full){
   for(const id of ['chart','bagHud','tapAction','gatherNode'])controls[id]=$(id);
   $('leaveBoat').classList.add('touch-position')
  }
  for(const node of Object.values(controls))node.classList.add('touch-position');
  document.documentElement.classList.add('touch-placed');
  addEventListener('resize',()=>{release();redraw()});
  if(typeof ResizeObserver==='function')new ResizeObserver(redraw).observe(area);
  redraw()
 }
 function release(e){
  if(!drag||e&&drag.pointer!==e.pointerId)return;
  drag=null;dialog.classList.remove('moving')
 }
 function choose(key){
  selected=key;
  for(const [id,el] of Object.entries(preview))el.setAttribute('aria-pressed',id===key?'true':'false');
  scale.value=draft[key]?.size||100;
  bar.querySelector('output').textContent=scale.value+'%';
  bar.querySelector('.layout-name').textContent=word(...names[key])
 }
 function edit(){
  if(dialog?.open)return;
  draft=clean(opts.touchLayout);preview={};
  dialog=document.createElement('dialog');dialog.id='touchEditor';
  dialog.setAttribute('aria-labelledby','layoutTitle');
  dialog.innerHTML=`
   <div class="layout-tools">
    <header>
     <button type="button" data-act="cancel">${word('Cancel','გაუქმება')}</button>
     <h2 id="layoutTitle">${word('Touch layout','სენსორული მართვა')}</h2>
     <button type="button" data-act="save">${word('Save','შენახვა')}</button>
    </header>
    <div class="layout-size">
     <button class="layout-name" type="button" data-act="next"></button>
     <label>${word('Size','ზომა')}<input type="range" min="70" max="170" step="5"><output></output></label>
     <button type="button" data-act="reset">${word('Reset all','აღდგენა')}</button>
     <button type="button" data-act="flip" aria-label="${word('Move toolbar','პანელის გადატანა')}">↕</button>
    </div>
    <p role="status">${word('Drag a control to move it. Tap to resize.','გადაადგილებისთვის გადაათრიე, ზომის შესაცვლელად შეეხე.')}</p>
   </div>`;
  bar=dialog.querySelector('.layout-tools');status=bar.querySelector('p');
  scale=bar.querySelector('input');
  const button=key=>bar.querySelector('[data-act="'+key+'"]');
  button('next').setAttribute('aria-label',word('Select next control','შემდეგი ღილაკი'));
  button('next').onclick=()=>{const keys=Object.keys(preview);choose(keys[(keys.indexOf(selected)+1)%keys.length])};
  button('flip').onclick=()=>bar.classList.toggle('lower');
  button('cancel').onclick=cancel;
  button('reset').onclick=()=>{draft={};choose('stick');redraw()};
  button('save').onclick=()=>{
   const saved=clean(draft);
   if(!storage.set('options',{...opts,touchLayout:saved})){
    status.textContent=word('Storage unavailable. Check browser settings.','შენახვა ვერ მოხერხდა. შეამოწმე ბრაუზერის პარამეტრები.');
    return
   }
   opts.touchLayout=saved;cancel()
  };
  scale.oninput=()=>{
   (draft[selected]??={}).size=Number(scale.value);
   choose(selected);redraw()
  };
  for(const id of Object.keys(controls)){
   const el=preview[id]=document.createElement('button');
   el.type='button';el.className='touch-position touch-sample';el.dataset.slot=id;
   const name=word(...names[id]);el.setAttribute('aria-label',name);
   if(id==='stick'){
    const mark=$('sprintMark').cloneNode(true);mark.removeAttribute('id');mark.className='sample-runner';
    el.append(document.createElement('i'),mark)
   }else{
    el.textContent=id==='pause'?'Ⅱ':id==='chart'?'M':id==='bagHud'?name+'   0 / 50':
     id==='tapAction'?word('Tap to talk','შეეხე საუბრისთვის'):
     !campaign&&id==='KeyK'?'Block':!campaign&&id==='Space'?'Roll':name
   }
   el.onclick=()=>choose(id);
   el.onpointerdown=e=>{
    if(e.button!==0||drag)return;
    choose(id);el.setPointerCapture(e.pointerId);
    const r=el.getBoundingClientRect();
    drag={pointer:e.pointerId,x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2}
   };
   el.onpointermove=e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    const r=bounds();
    dialog.classList.add('moving');
    const pos=draft[id]??={};
    pos.x=clampTo((e.clientX-drag.x-r.left)/r.width,0,1);
    pos.y=clampTo((e.clientY-drag.y-r.top)/r.height,0,1);
    redraw()
   };
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=release;
   dialog.append(el)
  }
  dialog.onkeydown=e=>e.stopPropagation();
  dialog.oncancel=e=>{e.preventDefault();cancel()};
  document.body.append(dialog);dialog.showModal();choose('stick');redraw()
 }
 function cancel(){
  release();dialog.close();dialog.remove();dialog=preview=draft=bar=scale=status=null;
  redraw()
 }
 return {init,edit,cancel,redraw,get open(){return !!dialog?.open},boxes,clean}
})();
