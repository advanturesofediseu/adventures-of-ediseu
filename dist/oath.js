// A single renderer and input surface. Campaign owns all commands and saves.
const oathMenu=(()=>{
 const canvas=document.getElementById('oath'), c=canvas.getContext('2d');
 const bg=document.getElementById('oathBg'), logo=document.getElementById('oathLogo'), ui=document.getElementById('oathType');
 const english=['Continue','New Game','Winter Chapter','The Frozen Kingdom','Controls','Graphics','Settings'];
 const start=document.getElementById('oathStart'),page=document.documentElement;
 // The uploaded title plate is the first paint. It can receive a gesture
 // before the heavier campaign scripts finish downloading.
 let opening=!!page?.classList.contains('at-start'),requested=false,decoded=false;
 let buttons=[],labels=[],open=!opening,motion=1,last=-Infinity,drag=null,swiped=false,ready=false;
 let heading='',message='',kind='title',dirty=true,light,prevPad='',prevStatus='',status;
 // The menu uses canvas. Repaint even if a Georgian glyph was first
 // requested after the title plate was decoded or the language changed.
 document.fonts?.load?.('600 34px Kartuli','ქართული ᲥᲐᲠᲗᲣᲚᲘ').then(()=>{dirty=true}).catch(()=>{});
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)');
 // Rasterize the selection light once. No full-screen filters or particle pass.
 function glowMap(color){
  const tile=document.createElement('canvas');tile.width=tile.height=128;
  const g=tile.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,color);grad.addColorStop(1,color+'00');
  g.fillStyle=grad;g.fillRect(0,0,128,128);return tile
 }
 function enter(){
  if(!opening)return;
  requested=true;
  if(buttons.length&&typeof listen==='function')listen();
  if(!buttons.length||!decoded)return;
  open=true;opening=requested=false;dirty=true;last=-Infinity;
  if(ready)draw(performance.now(),current());
  page.classList.remove('at-start')
 }
 if(start&&page){
  start.onclick=enter;
  document.addEventListener('keydown',e=>{
   if(!opening||e.ctrlKey||e.altKey||e.metaKey)return;
   if(e.code==='Tab')return;
   e.preventDefault();e.stopImmediatePropagation();
   if(!e.repeat&&['Enter','NumpadEnter','Space','KeyJ'].includes(e.code))enter()
  },true)
 }
 Promise.all([bg,logo,ui].map(image=>image.decode())).then(()=>{
  light=glowMap('#ffc978');
  ready=true;document.documentElement.classList.add('oath-ready');
  document.fonts?.ready.then(()=>{dirty=true})
 }).catch(()=>{ready=false}).finally(()=>{
  decoded=true;if(requested)enter()
 });
 function bind(nav,index,name='title',title=''){
  kind=name;heading=title;
  buttons=Array.from(nav.querySelectorAll('button'));
  labels=buttons.map(b=>{
   const value=b.querySelector?.('b')?.textContent;
   const label=value?b.firstChild.textContent:b.textContent;
   const id=english.indexOf(label);
   return {id,text:value&&kind!=='reset'?(label+'   ·   '+value).toUpperCase():label.toUpperCase()}
  });
  status=nav.querySelector?.('#renderStatus');
  message=nav.querySelector?.('p')?.textContent||'';
  motion=index;open=!opening;dirty=true;last=-Infinity;drag=null;
  if(requested)enter()
 }
 function reveal(){
  if(opening){enter();return true}
  if(open)return false;
  open=true;dirty=true;last=-Infinity;return true
 }
 function back(){
  open=false;dirty=true;last=-Infinity;
  if(start&&page){
   opening=true;requested=false;page.classList.add('at-start')
  }
 }
 function current(){return mode==='panel'?panelIndex:selection}
 function step(direction){
  if(reveal())return;
  if(mode==='panel')movePanel(0,direction);
  else select(selection+direction)
 }
 function pos(e){
  const b=canvas.getBoundingClientRect();
  return [(e.clientX-b.left)*1280/b.width,(e.clientY-b.top)*720/b.height]
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return;
  canvas.setPointerCapture(e.pointerId);drag=pos(e);swiped=false
 };
 canvas.onpointercancel=()=>{drag=null};
 canvas.onpointerup=e=>{
  if(!drag||!e.isPrimary)return;
  const [x,y]=pos(e),dy=y-drag[1],dx=x-drag[0];drag=null;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)&&adjustable()){
   movePanel(Math.sign(dx),0);swiped=true
  }else if(Math.abs(dy)>38){swiped=true;step(dy<0?1:-1)}
 };
 function adjustable(){return kind==='Graphics'||kind==='Settings'}
 function confirm(){return kind==='reset'||kind==='legacy'}
 canvas.onclick=e=>{
  if(swiped){swiped=false;return}
  if(reveal())return;
  const [x,y]=pos(e),index=current();
  if(y>=625&&y<=693){
   if(mode==='title'){if(Math.abs(x-640)<=150)buttons[index]?.click()}
   else if(x>=395&&x<640)buttons[index]?.click();
   else if(x>=640&&x<=885)document.getElementById('oathBack').click();
   return
  }
  if(confirm()){
   const row=Math.round((y-507)/48);
   if(Math.abs(x-640)<240&&row>=0&&row<2){
    // Moving onto Start over never confirms it in the same gesture.
    if(row!==index)buttons[row].focus();else buttons[row].click()
   }
   return
  }
  if(y<381||y>=601||Math.abs(x-640)>(mode==='panel'?465:270))return;
  const offset=Math.round((y-491)/44);
  if(offset){
   if(buttons.length<=3&&Math.abs(offset)>1)return;
   const row=(index+offset+buttons.length)%buttons.length;
   if(!buttons[row]?.disabled)step(offset);
  }else if(adjustable()&&buttons[index].adjust)movePanel(x<640?-1:1,0);
  else buttons[index]?.click()
 };
 canvas.onwheel=e=>{e.preventDefault();if(e.deltaY)step(Math.sign(e.deltaY))};
 function copy(x,y,k,l,dx,dy,s=1,sy=s){
  c.drawImage(ui,x-k/2,y-l/2,k,l,dx-k*s/2,dy-l*sy/2,k*s,l*sy)
 }
 function text(label,x,y,size,color,width){
  // Match dynamic headings and options to the save menus. Keep small
  // explanatory lines mixed-case and readable at console resolution.
  c.font=size>=30?'600 '+size+'px Cinzel, Kartuli, Georgia, serif':
   size+'px Kartuli, Georgia, "Times New Roman", serif';
  c.shadowColor='#150900';c.shadowBlur=size>=30?3:1;
  c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#110600';c.fillText(label,x,y+2,width);
  c.fillStyle=color;c.fillText(label,x,y,width);c.shadowBlur=0
 }
 function option(i,y,scale,alpha,gold){
  const row=labels[i];
  c.save();c.globalAlpha=alpha;
  if(row.id>=0)copy(gold?735:245,45+row.id*90,490,70,640,y,scale,scale*.88);
  else{
   c.translate(640,y);c.scale(scale,scale*.88);
   const settings=mode==='panel'&&!confirm();
   const value=row.text;
   text(value,0,0,settings?30:34,gold?'#ffe3a1':'#ddd3bf',settings?730:480);
   if(gold&&adjustable()&&buttons[i].adjust){
    const x=Math.min(730,c.measureText(value).width)/2+26;
    text('‹',-x,0,36,'#ffe1a3',20);text('›',x,0,36,'#ffe1a3',20)
   }
  }
  c.restore()
 }
 function guide(pad){
  c.globalAlpha=.85;
  if(kind==='title'){
   copy(245,854,55,53,547,656,.96);
   if(opts.ka)text('არჩევა',651,656,24,'#f4e5cd',140);
   else copy(245,762,173,54,651,656,1.04,.91);
  }else{
   if(pad==='xb'){
    text('A',445,656,32,'#aadd80',42);text('B',690,656,32,'#fb8169',42)
   }else{
    copy(245,854,55,53,445,656,.96);copy(735,854,55,53,690,656,.96)
   }
   if(opts.ka){
    text('არჩევა',545,656,24,'#f4e5cd',140);text('უკან',780,656,24,'#f4e5cd',120)
   }else{
    copy(245,762,173,54,545,656,1.04,.91);copy(735,762,173,54,780,656,1.04,.91)
   }
  }
  c.globalAlpha=1
 }
 function draw(ms,index){
  if(opening||!ready||!buttons.length)return;
  const pad=typeof padState==='undefined'?'':padState.style;
  const statusLine=status?.textContent||'';
  const still=reduced?.matches;
  if(!dirty&&prevPad===pad&&prevStatus===statusLine&&motion===index&&
     (open||still||ms-last<1000/30-1))return;
  const n=buttons.length,t=ms/1000,wave=still?.5:.5+.5*Math.sin(3*t);
  let delta=index-motion;
  if(!confirm()&&Math.abs(delta)>n/2)delta-=Math.sign(delta)*n;
  motion=index-(still?0:delta*Math.exp(-Math.min(ms-last,50)*.022));last=ms;
  if(Math.abs(index-motion)<.005)motion=index;
  // Repaint just the lower strip. The backdrop and footer stay put.
  if(dirty||pad!==prevPad||prevStatus!==statusLine||!open){
   c.clearRect(0,0,1280,720);
   if(open)guide(pad);
   dirty=false;prevPad=pad;prevStatus=statusLine
  }else c.clearRect(0,305,1280,325);
  if(!open){
   c.drawImage(logo,292,339,696,256);
   c.globalAlpha=.72+.28*wave;copy(735,680,356,58,640,621,.89);c.globalAlpha=1;return
  }
  if(heading){
   const id=english.indexOf(heading);
   if(id>=0)copy(735,45+id*90,490,70,640,352,.89,.78);
   else text(heading.toUpperCase(),640,352,30,'#ffda95',660)
  }
  if(confirm()){
   if(message.length>62){
    const mid=message.indexOf(' ',Math.floor(message.length/2)-4);
    text(message.slice(0,mid),640,411,26,'#fff1d8',870);
    text(message.slice(mid+1),640,444,26,'#fff1d8',870)
   }else text(message,640,427,26,'#fff1d8',960);
   c.globalAlpha=.68;c.drawImage(light,386,479+motion*48,508,56);c.globalAlpha=1;
   for(let i=0;i<n;i++)option(i,507+i*48,i===index?1.08:.92,i===index?1:.55,i===index);
   return
  }
  const f=Math.round(motion),radius=n<=3?1:2;
  for(let j=f-radius;j<=f+radius;j++){
   const d=j-motion,v=Math.abs(d),k=Math.max(0,1-v),y=491+d*44;
   if(k){c.globalAlpha=k*.68;c.drawImage(light,mode==='panel'?245:386,y-28,mode==='panel'?790:508,56);c.globalAlpha=1}
   if(v<2.38)option((j%n+n)%n,y,.92+.16*k,Math.pow(1-v/2.38,1.26),k>.5)
  }
  if(kind==='Graphics'){
   text(message,640,581,22,'#efd9bc',840);
   text(statusLine,640,608,19,'#dbbd9b',840)
  }
 }
 return {draw,bind,back,reveal,get opening(){return opening}}
})();
