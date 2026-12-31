// Standard Gamepad mapping: positional buttons are shared by DualSense
// and Xbox. Never retain a live Gamepad object between polls.
const padState={device:null,held:[],style:'',dir:0,repeat:0,mapX:.5,mapY:.5,mode:''};
function padHint(ps,xbox,key){
 return padState.style==='ps'?ps:padState.style==='xb'?xbox:key
}
function padGuide(){
 return [
  [L('Cast at Arctic lakes · reel when prompted','გადააგდე ანკესი · ამოიყვანე მინიშნებაზე'),touch?L('Tap','შეეხე'):'F'],
  [L('Controller · press a button to connect','დასაკავშირებლად დააჭირე ღილაკს'),'PS5 / Xbox'],
  [L('Move · look','მოძრაობა · კამერა'),'L · R'],
  [L('Jump / dodge · mount / interact','ახტომა / არიდება · შეჯდომა / მოქმედება'),'✕ · ○ / A · B'],
  [L('Gather / fish · talk / boat','შეგროვება / თევზაობა · საუბარი / ნავი'),'□ · △ / X · Y'],
  [L('Sword / bare hands','ხმალი / ხელჩართული ბრძოლა'),'L2 / LT + R3'],
  [L('Attack · guard','შეტევა · დაცვა'),'R1 · L1 / RB · LB'],
  [L('Sprint · grip','სირბილი · მოჭიდება'),'R2 · L2 / RT · LT'],
  [L('Eagle · heal · Saba · bag','არწივი · მკურნალობა · საბა · ჩანთა'),'↑ ↓ ← →'],
  [L('Phoenix · transform','ფენიქსი · გარდასახვა'),'L2 / LT + ↑'],
  [L('Horse / rear · objective','ცხენი / ყალყი · მიზანი'),'L3 · R3'],
  [L('Map · pause','რუკა · პაუზა'),'Create · Options / View · Menu'],
  [L('Map · pin / zoom / clear','რუკა · მონიშვნა / მასშტაბი / წაშლა'),'✕ △ □ / A Y X']
 ]
}
function deadStick(x=0,y=0,out=[0,0]){
 const r=Math.hypot(x,y);
 if(!Number.isFinite(r)||r<=.17){out[0]=out[1]=0;return out}
 const w=Math.min(1,(r-.17)/.83)/r;
 out[0]=x*w;out[1]=y*w;return out
}
function padMap(dt,x,y,hit,first){
 if(first){padState.mapX=.5;padState.mapY=.5}
 if(!(first||x||y||hit(0)||hit(2)||hit(3)||hit(11)))return;
 if(hit(11))$('storyPin').click();
 if(hit(3))$('atlasZoom').click();
 if(hit(2))$('clearPin').click();
 const a=$('atlas'),p=padState;
 p.mapX=clamp(p.mapX+x*dt*.56,0,1);p.mapY=clamp(p.mapY+y*dt*.56*a.width/a.height,0,1);
 if(hit(0)){
  const b=a.getBoundingClientRect();
  a.onclick({clientX:b.left+p.mapX*b.width,clientY:b.top+p.mapY*b.height})
 }
 drawMap(true);
 const c=a.getContext('2d');
 c.save();c.translate(p.mapX*a.width,p.mapY*a.height);
 c.beginPath();c.arc(0,0,10,0,2*Math.PI);
 c.moveTo(-15,0);c.lineTo(15,0);c.moveTo(0,-15);c.lineTo(0,15);
 c.strokeStyle='#1d1713';c.lineWidth=5;c.stroke();
 c.strokeStyle='#ffedaf';c.lineWidth=2;c.stroke();c.restore()
}
function padMenu(dt,x,y,hit,first){
 const p=padState;
 const raw=Math.max(Math.abs(x),Math.abs(y))<.42?0:Math.abs(x)>Math.abs(y)?(x>0?1:-1):(y>0?2:-2);
 p.repeat-=dt;
 const dir=raw&&(raw!==p.dir||p.repeat<=0)?raw:0;
 if(dir)p.repeat=raw===p.dir ? .14 : .38;
 p.dir=raw;
 if(typeof touchLayout!=='undefined'&&touchLayout.open){if(hit(1))touchLayout.cancel();return}
 if(typeof journeys!=='undefined'&&journeys.open){journeys.pad(dir,hit);return}
 if(mode==='inventory'){
  if(hit(1)||hit(9))satchel.close();
  else satchel.pad(dir,hit(0),hit(2),first);
  return
 }
 if(mode==='map'){
  if(hit(1)||hit(8)||hit(9))resume();else padMap(dt,x,y,hit,first);
  return
 }
 if(mode==='story'){
  if(globalThis.guardianChapter?.busy){
   if(dir)guardianChapter.choose(dir);
   if(hit(9))guardianChapter.pause();else if(hit(1))guardianChapter.skip();else if(hit(0))guardianChapter.advance();
   return
  }
  if(sceneID===29){
   if(hit(0))nextScene('river');else if(hit(3))nextScene('watch')
  }else if(hit(0)||hit(9))nextScene();
  return
 }
 if(mode==='title'&&typeof storyVisit!=='undefined'&&storyVisit==='tkashmafa'&&$('courtLoading')){
  if(hit(0)||hit(9))$('courtLoading').querySelector('button')?.click();
  return
 }
 if(mode==='title'&&typeof oathMenu!=='undefined'){
  if(oathMenu.opening){if(hit(0)||hit(9))oathMenu.reveal();return}
  if(hit(9)){$('menu').querySelector('.sel')?.click();return}
 }
 if(hit(1)||hit(9)){back();return}
 if(mode==='panel'){
  const a=$('content').querySelectorAll('button');
  if(dir&&a.length)movePanel(Math.abs(dir)===1?dir:0,Math.abs(dir)===2?Math.sign(dir):0);
  if(!a.length&&y)$('panel').querySelector('.box').scrollTop+=dt*y*460;
  if(hit(0)){if(a.length)a[panelIndex]?.click();else back()}
 }else if(mode==='inspect'){
  if(x||y){studioSpin=false;inspectYaw+=x*dt*2;inspectTilt=clamp(inspectTilt+y*dt,-.38,.49)}
  if(hit(0))$('action3').click();if(hit(2))$('rotate3').click()
 }else if(['title','pause','dead'].includes(mode)){
  if(dir)select(selection+Math.sign(dir));
  if(hit(0))$('menu').querySelector('.sel')?.click()
 }
}
const padMove=[0,0],padLook=[0,0];
const padCommands=['Space','KeyE','KeyF','KeyT',null,'KeyJ',null,null,null,null,null,'Tab','KeyH','KeyR','KeyL','KeyI'];
const padOverlay=Object.create(null);
let padOriginal,padX,padY,padPrevious=[],padNext=[];
function padPressed(i){return padState.held[i]&&!padPrevious[i]}
function releaseHolds(){
 if(keys===padOverlay){keys=padOriginal;stickX=padX;stickY=padY}
 padOriginal=null
}
function pollPad(dt){
 const p=padState;
 let g=null;
 try{
  if(!document.hidden&&navigator.getGamepads){
   const list=navigator.getGamepads();
   for(let i=0;i<list.length;i++){
    const a=list[i];
    if(!a||a.connected===false||a.mapping!=='standard')continue;
    if(!g||a.index===p.device)g=a;
    let j=0;while(j<a.buttons.length&&!a.buttons[j].pressed)j++;
    if(j<a.buttons.length){g=a;break}
   }
  }
 }catch{} // Embedded browsers may disable this permission.
 if(!g){
  if(p.device!==null){
   const active=!!p.style;
   Object.assign(p,{held:[],device:null,style:'',dir:0,mode:''});
   if(active&&mode==='play'&&!document.hidden&&!concert)back()
  }
  return
 }
 if(p.device!==g.index){p.device=g.index;p.held=[];p.mode='';p.dir=0;p.openingBag=false}
 const down=padNext,prev=p.held,hit=padPressed;
 padPrevious=prev;padNext=prev;
 down.length=g.buttons.length;
 for(let i=0;i<down.length;i++)down[i]=g.buttons[i].pressed||g.buttons[i].value>.52;
 const [x,y]=deadStick(g.axes[0],g.axes[1],padMove),[rx,ry]=deadStick(g.axes[2],g.axes[3],padLook);
 const first=p.mode!==mode;
 p.held=down;p.mode=mode;
 if(first)p.dir=0;
 // The D-pad press that opens the bag must not also move its cursor.
 if(mode==='inventory'&&down[15]&&prev[15]&&p.openingBag){
  if(first)satchel.pad(0,false,false,true);
  return
 }
 p.openingBag=mode==='play'&&hit(15);
 if(!down.some(Boolean)&&!x&&!y&&!rx&&!ry){
  p.dir=0;
  if(first&&p.style&&mode==='inventory')satchel.pad(0,false,false,true);
  if(first&&p.style&&mode==='map')padMap(dt,0,0,hit,true);
  return
 }
 p.style=/DualSense|054c|PlayStation|^Wireless Controller$/i.test(g.id)?'ps':'xb';
 if(!begun)listen();
 if(wakePlayer())return;
 if(mode!=='play'){
  padMenu(dt,x||Number(!!down[15])-Number(!!down[14]),y||Number(!!down[13])-Number(!!down[12]),hit,first);
  return
 }
 if(hit(9)){back();return}
 if(hit(8)){showMap();return}
 if(!combat&&(rx||ry)){
  const turn=rx*dt*2.65;
  if(offshore?.boat)offshore.look+=turn;
  else if(voyage)voyage.look=clamp(voyage.look+turn,-1.85,1.85);
  else{
   heading+=turn;
   if(player.tavern)player.tavern.watch=false;
   else fieldHeight=clamp(fieldHeight+ry*dt*1.55,-.86,.96)
  }
 }
 // Inject holds for the whole simulation frame. screen() replaces keys
 // and resets axes on mode changes; never restore stale input across it.
 const sx=stickX,sy=stickY;
 padOriginal=keys;padX=sx;padY=sy;
 for(const k in padOverlay)padOverlay[k]=false;
 for(const k in keys)padOverlay[k]=keys[k];
 keys=padOverlay;
 stickX=clamp(sx+x,-1,1);stickY=clamp(sy-y,-1,1);
 if(down[7])keys.ShiftLeft=true;
 if(down[6])keys.KeyG=true;
 padCommands[12]=down[6]&&!player.eagle?'KeyZ':'KeyH';
 if(player.eagle?.phoenix){
  if(down[0])keys.Space=true;
  if(down[6])keys.KeyX=true
 }
 if(down[4])keys.KeyK=true;
 if(down[5])keys.KeyJ=true;
 padCommands[4]=player.bout?'KeyK':null;
 padCommands[11]=down[6]?'KeyU':'Tab';
 padCommands[10]=player.mounted?'KeyB':'KeyY';
 for(let i=0;i<padCommands.length&&mode==='play';i++)if(padCommands[i]&&hit(i))action(padCommands[i]);
 return releaseHolds
}

// Adapt the action tokens in the existing localized HUD, including boats
// and flight. Do not repeatedly translate already converted button names.
let previousHint='',originalHint='',hintStyle='';
function padPrompts(){
 if(mode==='map'){
  const bar=$('mapActions');
  if(bar.dataset.pad!==padState.style){
   bar.dataset.pad=padState.style;
   $('atlasZoom').dataset.key=padHint('△','Y','Z');
   $('clearPin').dataset.key=padHint('□','X','X');
   $('storyPin').dataset.key=padHint('R3','RS','O');
   $('mapNext').dataset.key=padHint('○','B','M')
  }
  return
 }
 if(mode==='panel'||mode==='pause'){
  const guide=$('oathGuide');
  if(guide?.dataset&&guide.dataset.pad!==padState.style)guide.dataset.pad=padState.style;
  return
 }
 if(mode==='story'&&sceneID===29){
  const river=padHint('✕','A','1'),watch=padHint('△','Y','2');
  if(!$('next').textContent.endsWith('· '+river)){
   $('next').textContent=L('Open the spring','გახსენი წყარო')+' · '+river;
   $('vow').textContent=L('Keep the watch','დარჩი დარაჯად')+' · '+watch
  }
 }
 if(mode!=='play')return;
 const hint=$('hint'),style=padState.style;
 if(hint.textContent===previousHint&&hintStyle===style)return;
 if(hint.textContent!==previousHint)originalHint=hint.textContent;
 hintStyle=style;
 $('bagKey').textContent=touch?L('Bag','ჩანთა'):style?'→':'I';
 previousHint=originalHint;
 if(style){
  const ps=style==='ps';
  const tokens={'W / S':'L ↕','A / D':'L ↔',WASD:'L',Mouse:'R',Space:ps?'✕':'A',Shift:ps?'R2':'RT',
   Tab:'R3',U:ps?'L2 + R3':'LT + R3',J:ps?'R1':'RB',K:ps?'L1':'LB',H:'↑',R:'↓',L:'←',I:'→',E:ps?'○':'B',F:ps?'□':'X',
   T:ps?'△':'Y',M:ps?'Create':'View',G:ps?'L2':'LT',Y:'L3',B:'L3',S:'L ↓',V:ps?'Options':'Menu'};
  previousHint=originalHint.replace('RMB / K','K').replace(/\b(W \/ S|A \/ D|WASD|Mouse|Space|Shift|Tab|[UJKHRLIEFTMGYBSV])\b/g,k=>tokens[k])
 }
 if(previousHint!==hint.textContent)hint.textContent=previousHint
}
