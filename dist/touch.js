// Shared by both campaigns. Measure the throw before clamping the movement
// vector so the outer sprint zone never changes analog walking sensitivity.
function bindTouchControls(){
 const stick=$('stick'),cap=stick.firstElementChild;
 const enter=.93,leave=.70,cone=.76,holdCone=.58;
 let owner=null,pushed=false;
 const buttons=[];
 function sample(e){
  const r=stick.getBoundingClientRect();
  if(!r.width||!r.height)return;
  const x=(e.clientX-r.left)/r.width-.5,y=.5-(e.clientY-r.top)/r.height;
  const radius=Math.max(.34,Math.hypot(x,y));
  stickX=x/radius;stickY=y/radius;
  const next=pushed?y>=leave&&stickY>=holdCone:y>=enter&&stickY>=cone;
  if(next!==pushed){
   pushed=next;stick.classList.toggle('sprinting',pushed)
  }
  const lift=Math.max(0,Math.min(1,(y-.34)/(enter-.34)))*Math.max(0,stickY);
  cap.style.transform='translate('+stickX*71+'%,'+(-stickY*71-78*lift)+'%)'
 }
 function end(e){
  if(owner===null||e&&owner!==e.pointerId)return;
  owner=null;pushed=false;stickX=stickY=0;
  cap.style.transform='';
  stick.classList.remove('tracking','sprinting')
 }
 stick.onpointerdown=e=>{
  if(mode!=='play'||owner!==null||e.button!==0)return;
  stick.setPointerCapture(e.pointerId);
  owner=e.pointerId;stick.classList.add('tracking');sample(e)
 };
 stick.onpointermove=e=>{if(owner===e.pointerId)sample(e)};
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=end;
 for(const b of document.querySelectorAll('#actions button')){
  const code=b.dataset.key;
  let id=null,hold=null;
  function release(e){
   if(id===null||e&&id!==e.pointerId)return;
   id=null;
   if(hold!==null){
    clearTimeout(hold);hold=null;
    if(e?.type==='pointerup'&&mode==='play')action('KeyH')
   }
   delete keys[code]
  }
  buttons.push(release);
  b.onpointerdown=e=>{
   if(mode!=='play'||id!==null||e.button!==0)return;
   b.setPointerCapture(e.pointerId);id=e.pointerId;
   if(code==='KeyH'&&typeof phoenix!=='undefined'&&!player?.eagle){
    hold=setTimeout(()=>{
     hold=null;
     if(id!==null&&mode==='play'&&!player.eagle)action('KeyZ')
    },430);
    return
   }
   if(code==='KeyJ'&&keys.KeyK&&typeof changeStyle==='function'&&!player?.bout&&!player?.eagle){
    action('KeyU');return
   }
   keys[code]=true;action(code)
  };
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=release
 }
 function reset(){
  end();for(const release of buttons)release()
 }
 addEventListener('blur',reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
 return {reset,get sprinting(){return pushed}}
}


// A tap must still refer to the person or objective that was shown. In
// particular a stale E prompt must never call the horse after an NPC moves.
function bindTouchPrompts(){
 const button=$('tapAction'),label=button.firstElementChild,name=button.lastElementChild;
 const eagle=$('eagleAction');
 let shown=null;
 function offer(p,speaker,elder,local){
  if(!p||mode!=='play'||combat||concert||rideTransition||voyage||offshore||p.tavern||
    p.hp<=0||p.flight||p.launch||p.eagle||p.dive||p.bathing||p.traverse||p.rear||p.freshWater||
    p.petCat||p.petPenguin||p.petBear||p.petFox||p.attack||p.dodge||p.hurt)return null;
  if(typeof kajiPass!=='undefined'&&!p.mounted){const q=kajiPass.near(p);if(q)return q}
  if(typeof blackthorn!=='undefined'){const n=blackthorn.nearby(p);if(n)return n}
  const landing=riverLanding(p);
  if(landing>=0&&!p.mounted)return landings[landing];
  const goal=availableCrownGoal();
  if(goal)return p.crown===4&&p.mounted?null:goal;
  if(!p.roof&&inReachOfSignal())return winterGoal();
  if(!riverTour.near(p)&&!headwaters.canRest(p)&&!treasure.near(p)&&!headwaters.wet(p)){
   if(local||elder)return local||elder;
   if(kupreAction(p)==='talk')return bridgeTeam()
  }
  if(landing>=0)return null;
  if(distance(p,woodYard.worker)<=3||woodYard.near(p))return woodYard.worker;
  return speaker||null
 }
 function clear(){
  shown=null;
  if(!button.hidden)button.hidden=true
 }
 let soaring=false;
 function refresh(p,speaker,elder,local){
  const flight=p.eagle;
  if(soaring!==!!flight?.phoenix){
   soaring=!!flight?.phoenix;
   const en=soaring?['Dive','Roll','Down','Up','Land','Brake']:['Heal','Ride','Guard','Jump','Eagle','Strike'];
   const ka=soaring?['პიკირება','ბრუნი','დაბლა','მაღლა','დაშვება','მუხრუჭი']:['წამალი','ცხენი','დაცვა','ნახტომი','არწივი','დარტყმა'];
   document.querySelectorAll('#actions button').forEach((b,i)=>{
    if(soaring||i!==1&&i!==3)b.textContent=L(en[i],ka[i])
   })
  }
  const title=flight?L('Land','დაშვება'):L('Eagle','არწივი');
  if(eagle.textContent!==title)eagle.textContent=title;
  eagle.disabled=!!flight&&flight.stage!=='soar';
  const target=offer(p,speaker,elder,local);
  if(!target){clear();return}
  let key='KeyT',text=L('Tap to talk','შეეხე საუბრისთვის'),who='';
  if(target.tunnel){key='KeyE';who=L(target.en,target.ka);text=L('Take passage','გადასვლა')}
  else if(target.night){key='KeyE';who=L(target.en,target.ka);text=blackthorn.verb(target)}
  else if(target===local){key='KeyE';who=L(local.name,local.ka)}
  else if(target===elder){key='KeyE';who=L(...elder.name)}
  else if(target===woodYard.worker)who=L('Koxi','კოქსი');
  else if(target===speaker)who=L(speaker.name,speaker.ka);
  else if(target===crownGoal())text=L(frostChapters[p.crown][2],frostChapters[p.crown][3]);
  else if(target===winterGoal())text=L(...winterTasks[p.winter]);
  else if(landings.includes(target))text=L('Board river boat','ნავში ჩაჯდომა');
  else{key='KeyE';who=L('Kupre','კუპრე')}
  shown=target;
  if(button.dataset.key!==key)button.dataset.key=key;
  if(label.textContent!==text)label.textContent=text;
  if(name.textContent!==who)name.textContent=who;
  if(button.hidden)button.hidden=false
 }
 function use(){
  if(!shown||mode!=='play')return;
  const target=offer(player,interlocutor(),nearbyElder(player),snowVillage.nearby(player));
  if(target!==shown){clear();return}
  action(button.dataset.key)
 }
 button.onpointerdown=e=>{if(e.button===0){e.preventDefault();use()}};
 button.onclick=e=>{if(e.detail===0)use()};
 return {refresh,clear}
}
