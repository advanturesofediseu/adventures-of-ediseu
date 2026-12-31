const viewTavern0={}, viewTavern1={}, viewTavern2={};
// McLaren’s Pub occupies the western row of Gonio's market. Keep
// the outdoor player and horse coordinates intact while inside.
const innLines=[
 ['I put all my gold into horses. It’s a stable investment.','ცხენს ვკითხე, კიდევ ერთს დალევ-მეთქი? თავი დამიქნია. მას მერე უარს ვეღარ ამბობს.'],
 ['A knight asked for a light beer. So I took the handle off his mug.','მჭედელს მსუბუქი ლუდი ვთხოვე. ცარიელი კათხა მომცა.'],
 ['Why did the bard bring a ladder? He had a few high notes to reach.','მგოსანმა კიბე რად მოიტანა? მაღალ ნოტებს ვერ სწვდებოდა.'],
 ['A ghost walks into my tavern. Orders a beer and a mop.','მოჩვენება შემოვიდა დუქანში და ლუდი შეუკვეთა. თან იატაკის ტილოც მოაყოლეთო.'],
 ['My wife says I tell too many jokes about bread. I knead to stop.','მცხობელმა მითხრა, საქმე კარგად მიდისო. ცომიც ამომივიდა, ხელფასიცო.']
];
const ramName=()=>L('McLaren’s Pub','მაკლარენის პაბი');
let lastRound=-1,innSet;
function innAction(k){
 const p=player,t=p.tavern;
 if(!t){
  if(k!=='KeyE'||combat||p.mounted||p.dodge||!atInn(p))return false;
  prepareGates();
  checkpoint();haltCall(horseState);silence();p.speed=p.attack=p.dodge=0;
  p.tavern=Object.assign(actor('ediseu'),{innGuest:true,x:0,s:-3.85,angle:0,returnYaw:heading,elapsed:0,friend:saba&&!saba.wait?pubCompanion():null,round:-1,pour:0,served:false});
  updateAmbient();heading=0;keys={};$('hud').classList.toggle('inn',true);
  announce(ramName(),1.6);bell(395);return true
 }
 if(k!=='KeyE'||t.sip!=null)return true;
 if(atExit(t)){
  heading=t.returnYaw;delete p.tavern;stopAmbient();updateAmbient();keys={};silence();lastHud=-100;
  $('hud').classList.toggle('inn',false);announce(zone(),1.4);checkpoint();bell(328)
 }else if(atCounter(t)&&!t.pour){
  // Draw without replacement from the last four alternatives.
  lastRound=(lastRound+1+Math.floor(rand()*(innLines.length-(lastRound>=0?1:0))))%innLines.length;
  t.round=lastRound;t.pour=2.5;t.watch=true;t.served=t.empty=false;
  t.walkHeld=input().some(Boolean);t.cleared=0;
  $('bark').hidden=true;bell(592);noise(.13,.035,1420)
 }else if(!t.pour)announce(L('Walk up to the bar or the door','მიუახლოვდი დახლს ან კარს'),1.45)
 return true
}
function atExit(t){return Math.abs(t.x)<1.43&&t.s< -3.55}
function atCounter(t){return Math.abs(t.x)<2.16&&t.s>.71}
const innTables=[[-3.76,-2.61],[3.68,-2.5],[-4.15,1.45],[4.15,1.33],[-6.83,2.35],[6.72,-2.82],[6.88,2.46]];
const patrons=[{x:-6.05,s:-.39,variant:4,angle:1.08},{x:5.36,s:-.35,variant:7,angle:-.91}];
function innClear(x,s){
 if(Math.abs(Math.abs(x)-2.89)<.48&&(Math.abs(s-2.88)<.48||Math.abs(s+.61)<.48))return false;
 if(patrons.some(o=>Math.hypot(x-o.x,s-o.s)<.62))return false;
 if(s>1.94&&Math.abs(x)<3.26||s>3.39||x>2.93&&s>2.93||Math.abs(x)>7.61||s< -4.89)return false;
 if(x< -6.94&&Math.abs(s+.62)<1.49)return false;
 for(let [X,S] of innTables){
  if(Math.hypot(x-X,s-S)<1.11)return false;
  for(let sign of [-1,1])if(Math.hypot(x-X-sign*1.11,s-S)<.57)return false
 }
 return true
}
// Each pair alternates speakers. The reply, gestures and drink all use the
// same clock, even when the camera turns away from the table.
const pubPairs=[
 {names:[['Ako','აკო'],['Tina','თინა']],lines:[
  ['I traded my boots for a map of the old road.','ჩექმები ძველი გზის რუკაში გავცვალე.'],
  ['And how do you plan to walk it?','იმ გზაზე ფეხშიშველი აპირებ სიარულს?'],
  ['The map says there’s a cobbler in Gonio.','რუკაზე წერია, გონიოში მეწაღეაო.'],
  ['There is. He’s wearing your boots.','კი, არის. შენი ჩექმები აცვია.'],
  ['Then I know they’ll fit.','ის მაინც ვიცი, რომ მომერგება.'],
  ['Ask him if he needs a map.','ჰკითხე, რუკა ხომ არ გჭირდებაო.']]},
 {names:[['Tina','თინა'],['Zuki','ზუკი']],lines:[
  ['Did you see the green lights in the reeds?','ლერწმებში მწვანე შუქი დაინახე?'],
  ['I heard my mother calling from the mist.','ნისლიდან დედაჩემის ხმა მომესმა.'],
  ['Did you answer?','უპასუხე?'],
  ['No. Mother was standing right beside me.','არა, დედაჩემი გვერდით მედგა.'],
  ['We’ll take the high road tomorrow.','ხვალ ზედა გზით წავიდეთ.'],
  ['At noon. And we’re taking the dog.','შუადღით. ძაღლიც წავიყვანოთ.']]},
 {names:[['Giorgi','გიორგი'],['Saba','საბა']],lines:[
  ['Saba, is Ediseu always in such a hurry?','საბა, ედისეუს სულ ასე ეჩქარება?'],
  ['He races his own shadow up the pass.','უღელტეხილზე საკუთარ ჩრდილს ეჯიბრება.'],
  ['Who wins?','ვინ იგებს?'],
  ['The shadow. It never stops for beer.','ჩრდილი. ლუდის დასალევად არ ჩერდება.'],
  ['Shall I tell him you said that?','გინდა ვუთხრა, რაც თქვი?'],
  ['Let me finish this first.','ჯერ ეს დამამთავრებინე.']]},
 {names:[['Saba','საბა'],['Mariam','მარიამი']],lines:[
  ['I caught a trout as long as this table.','ამ მაგიდის სიგრძე კალმახი დავიჭირე.'],
  ['Last week it was the length of your arm.','წინა კვირას ერთი მკლავის სიგრძე იყო.'],
  ['That was before I let it go.','მაშინ ჯერ არ გამეშვა.'],
  ['It grew that fast?','ასე სწრაფად გაიზარდა?'],
  ['A little with every telling.','ყოველ მოყოლაზე ცოტას იმატებს.'],
  ['Gates, we’ll need a longer table!','გეითს, უფრო გრძელი მაგიდა დაგვჭირდება!']]}
];
const hearthTable=2;
function pubBeat(t,i){
 const active=i!==hearthTable||t.friend?.seatedFor>0;
 const elapsed=i===hearthTable&&active?t.friend.seatedFor:t.elapsed+[0,2.7,0,6.8][i];
 const period=4.34+.19*i;
 const line=Math.floor(elapsed/period),age=elapsed-line*period;
 return {active,line:line%pubPairs[i].lines.length,age,side:line%2?1:-1}
}
function pubConversation(t){
 if(t.pour||barkTime>0){t.chat=false;return}
 if(atCounter(t)||atExit(t)){
  if(t.chat){$('bark').hidden=true;t.chat=false}
  return
 }
 let nearest=-1,range=2.7;
 for(let i=0;i<pubPairs.length;i++){
  const [x,s]=innTables[i],d=Math.hypot(t.x-x,t.s-s);
  if(d<range){nearest=i;range=d}
 }
 const caption=$('bark');
 if(nearest>=0){
  const b=pubBeat(t,nearest),pair=pubPairs[nearest];
  if(b.active&&b.age<3.8){
   const text=L(...pair.names[b.line%2])+' · '+L(...pair.lines[b.line]);
   if(caption.textContent!==text){
    caption.textContent=text;
    const speaker=pubRegulars.find(([table,side])=>table===nearest&&side===b.side);
    if(speaker)portraitCaption(caption,speaker[2])
   }
   caption.hidden=false;t.chat=true;return
  }
 }
 if(t.chat){caption.hidden=true;t.chat=false}
}
function tableMotion(b,side){
 const speaking=b.active&&side===b.side;
 const time=b.age;
 const pulse=(start,rise,end,fall)=>seaSmooth((time-start)/rise)*(1-seaSmooth((time-end)/fall));
 const talk=speaking?pulse(0,.28,2.85,.44):0;
 const drink=!speaking&&(b.active?(b.line+1)%3!==0:b.line%2===0)?pulse(.55,.88,2.23,.85):0;
 return {talk,drink,tip:drink*pulse(1.15,.59,2.07,.54),nod:!speaking&&b.active?pulse(3.18,.26,3.46,.32):0}
}
// Indoor motion is separate from the saved outdoor companion and his horse.
function pubCompanion(){
 return Object.assign(actor('saba'),{innGuest:true,x:-.69,s:-4.68,seat:0,seatedFor:0,delay:.24,stop:0})
}
const pubWalk=[[-1.34,-3.43],[-1.49,-1.24],[-1.68,.68],[-2.32,1.35],[-3.04,1.45]];
function walkToStool(t,dt){
 const a=t.friend;if(!a)return;
 if((a.delay-=dt)>0)return;
 if(a.stop<pubWalk.length){
  const [x,s]=pubWalk[a.stop];
  const dx=x-a.x,ds=s-a.s,d=Math.hypot(dx,ds);
  a.speed=Math.min(1.52,a.speed+dt*3.6,a.stop===pubWalk.length-1?.45+d*2.3:1.52);
  const step=Math.min(d,dt*a.speed),yaw=Math.atan2(-dx,ds);
  // Yield to Ediseu in the aisle and resume when he passes.
  const X=a.x-step*sin(yaw),S=a.s+step*cos(yaw);
  if(Math.hypot(X-t.x,S-t.s)<Math.min(.67,distance(a,t))){a.speed=0;return}
  steerYaw(a,yaw,dt*3.8);
  a.x=X;a.s=S;
  if(d<=step+.001)a.stop++;
  return
 }
 a.speed=0;
 steerYaw(a,pi/2,dt*3.8);
 a.seat=seaSmooth((t.elapsed-(a.sittingAt??=t.elapsed))/.92);
 if(a.seat>=1){
  a.seatedFor+=dt;
  const motion=tableMotion(pubBeat(t,hearthTable),1);
  a.chat=motion.talk;a.nod=motion.nod
 }
}

function innTick(t,dt,draw){
 t.elapsed+=dt;
 walkToStool(t,dt);
 if(begun&&ambientKind!==(opts.sound&&opts.dub!==2?'pub':''))updateAmbient();
 if(ambientKind==='pub'&&worldAmbience)worldAmbience.volume=t.pour||barkTime>0?.105:.29;
 heading+=((keys.KeyC?1:0)-(keys.KeyQ?1:0))*dt*2;
 let [x,s]=input();
 // Finishing an approach with W held should not cancel the order.
 if(t.walkHeld){
  if(!x&&!s||t.pour<2.22)t.walkHeld=false;
  else x=s=0
 }
 const v=dt*2.36,ox=t.x,os=t.s;
 const a=t.friend,space=a?Math.min(.6,distance(a,t)):0;
 const clear=(X,S)=>innClear(X,S)&&(!a||Math.hypot(X-a.x,S-a.s)>=space);
 if(clear(t.x+x*v,t.s))t.x+=x*v;
 if(clear(t.x,t.s+s*v))t.s+=s*v;
 t.speed=Math.hypot(t.x-ox,t.s-os)/dt;
 if(x||s||keys.KeyC||keys.KeyQ){
  if(t.sip!=null||t.pour){
   t.empty=t.sip!=null||t.served;t.sip=null;t.pour=0;t.served=false
  }
  t.watch=false
 }
 const focus=t.watch&&(t.pour||barkTime>3.2)?1:0;
 t.focus=(t.focus||0)+(focus-(t.focus||0))*(1-Math.exp(-dt*(focus?7:5)));
 if(t.speed>.01)face(t,x,s,dt);
 if(t.sip!=null){
  const old=t.sip;t.sip+=dt;
  drinkSounds(old,t.sip);
  if(t.sip>=sipLength){t.sip=null;t.empty=true;t.served=false}
 }
 if(t.pour){
  // While the camera moves onto Gates, walk to the free place at the bar.
  const dx=-.17-t.x,ds=1.92-t.s,d=Math.hypot(dx,ds),step=Math.min(d,v);
  if(d>.001){t.x+=step*dx/d;t.s+=step*ds/d;face(t,dx,ds,dt)}
  else face(t,0,1,dt);
  t.speed=step/dt;
  const old=t.pour;t.pour=Math.max(0,t.pour-dt);
  if(!t.pour){t.sip=0;t.focus=0;t.watch=false;t.angle=0;t.speed=0}
  if(old>1.9&&t.pour<=1.9){noise(1.48,.092,1060);tone(271,1,.021,'sine',410)}
  if(old>.62&&t.pour<=.62){
   t.served=true;bell(715);
   $('bark').textContent=L('Gates','გეითსი')+'  ·  '+L(...innLines[t.round]);$('bark').hidden=false;barkTime=7
  }
 }
 if(!globalThis.guardianChapter?.inPub)pubConversation(t);
 if(!draw)return;
 paintInn(t,Math.min(.12,now-lastDraw));lastDraw=now;
 $('zone').textContent=ramName();$('task').textContent=L('Gates · Bartender','გეითსი · მედუქნე');
 const label=atExit(t)?L('Leave pub','გასვლა'):atCounter(t)?L('Free beer','უფასო ლუდი'):'';
 $('boatAction').textContent=t.pour||t.sip!=null?'':label;
 $('hint').textContent=t.sip!=null?L('Drinking…','ლუდს სვამ…'):t.pour?L('Gates is pouring…','გეითსი ლუდს ასხამს…'):atCounter(t)||atExit(t)?(touch?'':'E   ')+label:L('Walk to the bar for a free beer','უფასო ლუდისთვის დახლთან მიდი')
 if(globalThis.guardianChapter?.active)guardianChapter.pubHint(t)
}
const oak=ink('mosini',11,12,985,255,.109,0xca9674),walnut=ink('mosini',8,24,878,312,.068,0x785447),copper=paint(0xb77738,.43),ale=paint(0xdd8a17,.36),cream=paint(0xffecbc);
function mug(g,x,y,z,full=true){
 const cup=joint(g,'Tankard',x,y,z);
 form(cup,'Oak staves',oak,[[.215,.092,.092],[.04,.105,.105],[0,.099,.099]],14);
 for(let h of [.024,.18])form(cup,'Brass hoop',copper,[[h+.018,.109,.109],[h,.109,.109]],14);
 for(let h of [.052,.169])rod(cup,'Handle',bronze,[.08,h,0],[.155,h,0],.014);
 rod(cup,'Grip',bronze,[.155,.052,0],[.155,.169,0],.016);
 if(full)oval3(cup,'Foam',cream,0,.215,0,.096,.022,.096);
 return cup
}
// Hand-leaded lights. One texture serves the shutters on both sides of the wall.
atlasSize.innGlass=[256,384];
const pubGlass=()=>ink('innGlass',1,1,254,382,.015);
function innGlazing(){
 const c=canvas(256,384);
 c.fillStyle='#412d20';c.fillRect(0,0,256,384);
 const w=256/12,h=32;
 for(let i=-1;i<=6;i++)for(let j=0;j<=12;j++){
  c.save();c.translate((2*i+j%2)*w,j*h);c.beginPath();
  c.moveTo(-w,0);c.lineTo(0,-h);c.lineTo(w,0);c.lineTo(0,h);c.closePath();
  const l=c.createLinearGradient(0,-h,w,h);
  l.addColorStop(0,'#fffce0');
  l.addColorStop(1,['#b19a77','#9c9980','#dfb978','#ecc77f','#a7a899','#bb9055'][(i*19+j*5+24)%6]);
  c.fillStyle=l;c.fill();c.strokeStyle='#41291e';c.lineWidth=3.1;c.stroke();
  c.strokeStyle='#fff7d5';c.lineWidth=1.2;c.beginPath();
  c.moveTo(-w+4,0);c.lineTo(0,h-6);c.lineTo(w-4,0);c.stroke();c.restore()
 }
 const img=c.getImageData(0,0,256,384);
 for(let j=0;j<img.data.length;j+=4){
  const s=sin(j*1.538+sin(.18*j))*13;
  for(let k=0;k<3;k++)img.data[j+k]+=s
 }
 c.putImageData(img,0,0);textures.innGlass=tex(c)
}
// Bake the light through the diamond panes and the occlusion under all the
// furniture into one floor map. Both renderers share it, even on lower detail.
atlasSize.innFloor=[1536,1024];
function innFloorMap(){
 const tile=textures.nightFlags||textures.rubbleWall;
 if(!tile?.data||!textures.innGlass||textures.innFloor)return;
 const W=1536,H=1024,c=canvas(W,H),p=c.createImageData(W,H);
 const data=new Uint32Array(p.data.buffer);
 const stripe=q=>seaSmooth((Math.abs(q-Math.round(q))-.022)*8);
 const saturate=a=>Math.max(0,Math.min(255,a))|0;
 for(let j=0,n=0;j<H;j++){
  const z=(j/H-.5)*11.12;
  for(let i=0;i<W;i++,n++){
   const x=(i/W-.5)*17;
   const texel=tile.data[((j*1.56&511)<<9)|(i*1.535&511)];
   const red=texel&255,green=texel>>8&255,blue=texel>>16&255;
   const edge=clamp(Math.min(8.4-Math.abs(x),5.44-Math.abs(z)),0,1);
   const bar=clamp(Math.max(Math.abs(x)-2.81,2.34+z)*2,0,1);
   const fire=1/(1+.6*((x+7.019)**2+(z-.62)**2));
   const base=(.47+.23*edge)*(.52+.48*bar);
   // Project the south-west sun from the two long casements.
   const t=8.06-x,v=t*.472-.78,u=Math.abs(z-.305*t+.49)-2.72;
   const beam=seaSmooth(v*6)*seaSmooth((2.41-v)*6)*seaSmooth((1.32-Math.abs(u))*9);
   const mesh=beam?stripe(3.97*u+2.69*v)*stripe(3.97*u-2.69*v):0;
   const bars=beam?stripe(1.13*u+.5)*stripe(.77*v-.19):0;
   const light=beam*(.34+.76*mesh)*(.17+.83*bars)*(.15+.013*(red+green+blue)*.26);
   const bloom=.14/(1+(z-.305*t+.49)**2*.06)*clamp(1-((t-3.98)/4)**2,0,1);
   data[n]=0xff000000|saturate(red*(base*1.07+fire*1.06+light+bloom)+light*33)|
    saturate(green*(base*.91+fire*.41+light*.91+bloom)+light*27)<<8|
    saturate(blue*(base*.75+fire*.097+light*.69+bloom)+light*17)<<16
  }
 }
 c.putImageData(p,0,0);c.translate(W/2,H/2);c.scale(W/17,H/11.12);
 function contact(x,z,w,d,opacity){
  c.save();c.translate(x,z);c.scale(w,d);
  const shade=c.createRadialGradient(0,0,0,0,0,1);
  shade.addColorStop(0,'rgba(15,6,4,'+opacity+')');shade.addColorStop(.53,'rgba(14,5,3,'+opacity*.62+')');shade.addColorStop(1,'rgba(9,3,2,0)');
  c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore()
 }
 for(const [x,s] of innTables){
  contact(x-.27,-s+.12,2.14,1.19,.92);
  for(const side of [-1,1]){
   contact(x+side*1.11,-s,.61,.5,.81);
   for(const k of [-1,1])contact(x+side*.65,-s+k*.46,.26,.26,.91)
  }
 }
 for(const x of [-2.89,2.89])for(const z of [-2.88,.61])contact(x,z,.91,.91,.96);
 for(const a of patrons)contact(a.x,-a.s,.58,.42,.74);
 textures.innFloor=tex(c)
}
// Asomtavruli outlines from the bundled ka.woff2. The wood is painted once,
// before the first 3D frame, including on devices without Georgian system fonts.
const pubInscription='ႢႤႨႺႠႱ ႮႠႡႨ';
function pubBoard(){
 innGlazing();
 const letters={
  "Ⴂ":[771, "M444 0V605H199V380H71V714H573V108H765V0Z"],
  "Ⴄ":[663, "M444 0V605H199V380H71V714H573V0Z"],
  "Ⴈ":[505, "M286 0V606H-1V714H415V0Z"],
  "Ⴚ":[718, "M369 -9Q272 -9 202 34.5Q132 78 94.5 160Q57 242 57 357Q57 472 100 554Q143 636 222.5 680Q302 724 413 724Q473 724 526.5 712.5Q580 701 622 681L577 576Q537 595 495.5 605Q454 615 412 615Q342 615 292.5 583Q243 551 217.5 493Q192 435 192 356Q192 275 215.5 217.5Q239 160 283 129.5Q327 99 387 99Q423 99 458.5 108Q494 117 527 134V300H652V0H527V29Q493 10 453 0.5Q413 -9 369 -9Z"],
  "Ⴀ":[635, "M399 -10Q298 -10 220.5 31Q143 72 100 146Q57 220 57 320Q57 386 77.5 441.5Q98 497 134 539Q170 581 217 607V610H75V714H586V606H457Q373 606 314 571.5Q255 537 224 476Q193 415 193 336Q193 261 219 208Q245 155 294 127Q343 99 412 99Q459 99 502 109Q545 119 586 133V23Q544 6 499 -2Q454 -10 399 -10Z"],
  "Ⴑ":[664, "M345 -10Q263 -10 204.5 22.5Q146 55 115.5 115.5Q85 176 85 259V714H215V268Q215 182 249.5 141Q284 100 348 100Q389 100 418 119.5Q447 139 462 172.5Q477 206 477 247Q477 279 468 311.5Q459 344 440 373L550 419Q581 377 596.5 333.5Q612 290 612 242Q612 173 580 115.5Q548 58 488 24Q428 -10 345 -10Z"],
  " ":[260, ""],
  "Ⴎ":[855, "M484 -10Q347 -10 272 62Q197 134 197 263V606H-1V714H326V268Q326 185 366 142.5Q406 100 482 100Q536 100 571.5 119Q607 138 624 175.5Q641 213 641 268V714H770V265Q770 180 737 118.5Q704 57 640.5 23.5Q577 -10 484 -10Z"],
  "Ⴁ":[814, "M486 0V201Q486 218 487.5 244Q489 270 492 304H487Q459 262 406.5 236Q354 210 289 210Q216 210 162.5 240.5Q109 271 80.5 328.5Q52 386 52 467Q52 533 69.5 595Q87 657 120 714H262Q240 683 222.5 643Q205 603 195 559Q185 515 185 471Q185 422 200 388Q215 354 245.5 336Q276 318 321 318Q376 318 413 339Q450 360 468 403.5Q486 447 486 515V714H616V107L808 108V0Z"]
 };
 const c=canvas(1280,256);
 const grad=c.createLinearGradient(0,0,0,256);
 for(const [v,color] of [[0,'#200f09'],[.36,'#64361c'],[.64,'#482010'],[1,'#210e07']])grad.addColorStop(v,color);
 c.fillStyle=grad;c.fillRect(0,0,1280,256);
 for(let j=0;j<490;j++){
  c.fillStyle=j%2?'#efbc5a16':'#12060328';
  c.fillRect((j*287)%1410-160,(j*79)%256,64+94*sin(j),1.6)
 }
 for(const h of [82,171]){
  c.fillStyle='#160904aa';c.fillRect(0,h,1280,3);
  c.fillStyle='#d6934344';c.fillRect(0,h+3,1280,1)
 }
 for(const [inset,w] of [[8,6],[20,2]]){
  c.strokeStyle='#dda454';c.lineWidth=w;
  c.strokeRect(inset,inset,1280-2*inset,256-2*inset)
 }
 for(const x of [86,1194]){
  c.save();c.translate(x,128);c.rotate(pi*.25);
  c.lineWidth=5;c.strokeRect(-30,-30,60,60);c.fillStyle='#ffe5a0';c.fillRect(-16,-16,32,32);
  for(const k of [-1,1])for(const j of [-1,1])c.fillRect(39*k-4,39*j-4,8,8);
  c.restore()
 }
 const gap=65,span=Array.from(pubInscription,x=>letters[x][0]+gap).reduce((a,b)=>a+b)-gap;
 for(const [dx,dy,col] of [[3,8,'#190704'],[1,4,'#aa5f23'],[0,0,'#ffedb3']]){
  c.save();c.translate(147+dx,189+dy);c.scale(986/span,-.171);
  for(const ch of pubInscription){
   const [w,path]=letters[ch];c.fillStyle=col;
   if(path)c.fill(new Path2D(path));
   c.translate(w+gap,0)
  }
  c.restore()
 }
 textures.pubBoard=tex(c);atlasSize.pubBoard=[1280,256]
}
const pubTitle=()=>ink('pubBoard',0,0,1279,255,.06);
function ramSign(){
 const g=joint(null,'McLaren’s Pub entrance');
 const box=(m,x,y,z,w,h,d)=>block3(g,'Doorway',m,x,y,z,w,h,d);
 const beam=ink('mosini',11,4,813,173,.07,0x916e56),post=ink('mosini',16,7,260,341,.076,0x91705d);
 // The exterior uses the same hung board on both language settings.
 const iron=paint(0x2a221c,.31);
 box(iron,0,1.23,.076,2.11,2.59,.19);
 box(oakGate,0,1.22,.179,1.85,2.52,.091);
 for(const side of [-1,1]){
  const X=side*1.084;
  box(pubGlass(),side*.514,4.88,.186,.96,1.336,.038);
  box(post,X,1.32,.27,.24,2.8,.33);
  for(const y of [.27,2.24,2.62])box(beam,X,y,.27,.34,.12,.42);
  box(masonry,X,.12,.22,.41,.31,.47);
  box(beam,side*1.53,2.63,.36,.15,1.01,.25).rotation.z=side*.91;
  const x=side*1.555;
  box(iron,x,1.92,.26,.076,.76,.078);
  box(iron,x,2.21,.48,.067,.058,.53);
  for(const h of [1.42,1.96])box(iron,x,h,.625,.35,.09,.35);
  box(cream,x,1.69,.625,.265,.47,.265);
  for(const i of [-1,1])box(iron,x+i*.139,1.69,.756,.03,.49,.038);
  block3(g,'Lantern cap',copper,x,2.055,.625,.392,.142,.392,.24);
  box(iron,x,2.167,.625,.048,.19,.048);
  // Two salt-darkened banners and shuttered leaded windows.
  const fx=side*2.47;
  box(beam,fx,2.76,.35,.98,.09,.28);
  box(stagSilk,fx,1.8,.335,.872,1.88,.064);
  for(const k of [-1,1])box(gold,fx+.35*k,2.71,.39,.046,.14,.044);
  const u=side*3.79;
  box(beam,u,1.68,.23,1.55,1.96,.23);
  box(pubGlass(),u,1.69,.359,1.28,1.67,.055);
  box(post,u,1.69,.42,.067,1.82,.089);
  box(beam,u,2.04,.42,1.43,.073,.089);
  box(beam,u,.75,.373,1.75,.16,.51);
  for(const v of [2.77,5.02])box(post,v*side,1.52,.097,.177,3.05,.21)
 }
 box(beam,0,2.625,.31,2.95,.29,.51);
 box(beam,0,2.79,.31,3.23,.095,.625);
 box(masonry,0,.016,.469,2.66,.13,.94);
 box(masonry,0,.012,1.08,3.14,.072,.35);
 if(textures.pubBoard){
  box(beam,0,3.573,1.576,5.56,1.21,.226);
  for(const side of [-1,1]){
   box(beam,side*2.12,3.7,.8,.174,.22,1.72);
   box(iron,side*2.191,4.272,1.31,.065,.97,.07);
   box(iron,side*2.191,4.724,.75,.094,.095,1.55);
   box(copper,0,3.573+side*.578,1.684,5.62,.05,.057);
   box(iron,side*2.68,3.575,1.697,.108,1.145,.067);
   for(const y of [3.14,3.98])button3(g,'Stud',copper,side*2.68,y,1.748,.038)
  }
  grid(g,pubInscription,pubTitle(),1,1,(u,v)=>[(u-.5)*5.25,3.573+(.5-v)*1.059,1.717])
 }
 putStructure(bakeScenery(g),-347.59,99,pi/2,altitude(-350,99),5)
}
function buildInn(){
 const room=joint(null,'McLaren’s Pub'),lights=[];
 function box(m,x,y,z,w,h,d){
  const piece=block3(room,'Joinery',m,x,y,z,w,h,d);
  // Cap the exposed undersides of beams and shelves above eye level.
  if(y-h*.5>1.24&&y<4.4&&Math.min(w,d)>.1&&!m.coat&&!m.cutStone&&m.source!=='rubbleWall')
   grid(piece,'Soffit',m,1,1,(u,v)=>[(u-.5)*w,-h/2,(.5-v)*d]);
  return piece
 }
 const pubFlame=tint=>({...paint(tint),pubFlame:true});
 function candle(x,y,z){
  rod(room,'Beeswax',cream,[x,y,z],[x,y+.21,z],.044);
  oval3(room,'Flame',pubFlame(0xffdf78),x,y+.254,z,.028,.067,.028,7,5);lights.push({x,s:-z,y:y+.26})
 }
 function barrel(x,y,z,r){
  const g=joint(room,'Wine barrel',x,y,z);
  form(g,'Staves',oak,[[2.36*r,.88*r,.88*r],[1.2*r,r,r],[0,.88*r,.88*r]]);
  oval3(g,'Lid',walnut,0,2.36*r,0,.88*r,.024,.88*r);
  for(let h of [.28,1.88])form(g,'Hoop',blackIron,[[(h+.16)*r,.97*r,.97*r],[h*r,.97*r,.97*r]])
 }
 // Local timber kit. The open aisle to Gates and all seven
 // tables retain their old coordinates. The loft begins beyond the rail.
 const beams=ink('mosini',13,12,997,149,.13,0xa77657);
 const posts=textures.valleyOak?ink('valleyOak',12,10,259,499,.095,0xb27453):bark3;
 const iron=paint(0x30231e,.37),brass=paint(0xb58042,.58);
 const plaster=ink('mosini',270,801,495,1002,.02,0xe5d6c4);
 const planks=ink('mosini',8,5,1016,360,.108,0xbf8b62);
 const darkWood=ink('mosini',9,23,1006,180,.067,0x705443);
 const stone=fieldMaterial('rubbleWall',0xe0c7b2);
 const stud=(x,y,z,r=.036)=>oval3(room,'Rose nail',brass,x,y,z,r,r,r,7,4);
 function post(x,z,tall=4.29){
  box(posts,x,tall*.5,z,.365,tall,.37);
  box(masonry,x,.16,z,.51,.32,.51);
  for(const y of [.36,1.09,tall-.61,tall-.34]){
   box(beams,x,y,z,.458,.138,.466);
   box(iron,x,y-.072,z,.47,.036,.48);
   for(const face of [-1,1])stud(x,y,z+face*.231,.043)
  }
  for(const s of [-1,1]){
   box(beams,x+.475*s,tall-.664,z,1.18,.186,.225).rotation.z=.78*s;
   box(beams,x,tall-.664,z+.475*s,.225,.186,1.18).rotation.x=-.78*s
  }
  box(darkWood,x,tall-.17,z,.725,.245,.71)
 }
 function shield(x,y,z,r,colour){
  const boss=joint(room,'Hall shield',x,y,z);boss.rotation.x=pi/2;
  form(boss,'Painted shield',colour,[[.12,r*.02,r*.02],[.083,r*.76,r*.76],[.025,r,r],[-.046,r,r]],20);
  form(boss,'Bound rim',brass,[[.064,r*.89,r*.89],[.045,r*1.015,r*1.015],[-.045,r*1.015,r*1.015]],20);
  for(let i=0;i<12;i++){
   const a=i*pi/6;
   oval3(boss,'Rivet',bronze,r*.808*cos(a),.096,r*.808*sin(a),.022,.018,.022,6,3)
  }
  for(let i=0;i<4;i++)block3(boss,'Iron ray',iron,0,.105,0,r*1.54,.028,.027).rotation.y=i*.7854;
  oval3(boss,'Shield boss',bronze,0,.122,0,r*.294,r*.22,r*.294,12,5)
 }
 function bottle(x,y,z,k){
  const bottleGlass=[paint(0x405122,.48),paint(0x763319,.34),paint(0x33402e,.39),paint(0xad6936,.28)];
  const h=.26+.17*sin(k*4.2)**2,r=.071+.029*cos(k*3.5)**2;
  const b=joint(room,'Cellar flask',x,y,z);
  form(b,'Blown glass',bottleGlass[k%4],[[h,r*.4,r*.4],[h*.68,r*.37,r*.37],[h*.58,r,r],[.028,r,r],[0,r*.87,r*.87]],9);
  form(b,'Stopper',beams,[[h+.024,.027,.027],[h-.037,.034,.034]],7);
  if(k%3===2)form(b,'Twine',paint(0xbf986a),[[h*.56,r*1.016,r*1.016],[h*.27,r*1.016,r*1.016]],9)
 }
 function shelf(x,y,z,w,k){
  box(planks,x,y,z,w,.098,.46);
  for(const s of [-1,1])box(posts,x+s*(w*.5-.127),y-.13,z,.082,.31,.29).rotation.x=.37;
  for(let i=0;i<Math.floor(w/.262);i++){
   const u=x-w/2+.185+i*.262;
   if((k+i)%8===0)mug(room,u,y+.05,z,false);
   else if((k+i)%7!==1)bottle(u,y+.05,z+.062*sin(i*6.8),i+k)
  }
 }
 function gallery(){
  // Back steps up to the storeroom. Continue the stair against the
  // masonry to keep the space below the shutters free for the tables.
  box(darkWood,5.62,.289,-4.61,5.37,.578,1.61);
  for(let i=0;i<6;i++)box(planks,5.62,.6,-5.27+i*.272,5.39,.085,.267);
  for(let i=0;i<3;i++){
   const z=-3.762+(2-i)*.23;
   box(beams,4.22,.102*(i+1),z,2.38,.204*(i+1),.23);
   box(planks,4.22,.204*(i+1),z+.02,2.45,.055,.259);
   box(brass,4.22,.204*(i+1),z+.153,2.32,.024,.014)
  }
  for(let i=0;i<12;i++){
   const x=5.17+i*.26;
   box(beams,x,.76+.215*i,-4.674,.272,.215,1.23);
   box(planks,x,.863+.215*i,-4.67,.29,.06,1.275);
   if(i%2===0)box(posts,x,1.36+.215*i,-4.04,.073,1.06,.074)
  }
  for(const h of [1.912,.735])box(beams,6.63,h+1.187,-4.017,4.18,.129,.14).rotation.z=.691;
  for(const [x,z,y] of [[5.104,-4.01,1.895],[3.019,-3.62,1.48],[5.45,-3.62,1.48]]){
   box(posts,x,y*.5,z,.171,y,.171);
   box(beams,x,y,z,.227,.087,.226);stud(x,y+.09,z,.085)
  }
  for(const x of [3.015,5.452])box(beams,x,1.3,-3.493,.154,.13,.953).rotation.x=.45;
  box(oakGate,3.965,1.741,-5.16,1.31,2.16,.131);
  for(const s of [-1,1])box(posts,3.965+s*.732,1.727,-5.12,.149,2.323,.237);
  box(beams,3.965,2.864,-5.05,1.8,.188,.287);
  box(darkWood,5.45,3.49,-4.991,5.77,.229,.836);
  shield(3.83,3.485,-4.5,.41,paint(0x37513f,.18));
  shield(4.88,3.485,-4.5,.35,paint(0x99492b,.21));
  barrel(5.951,.64,-4.053,.378);
  candle(5.951,1.53,-4.053);
  shelf(6.85,1.181,-5.06,2.32,1);
  for(const x of [-3.86,-4.89,-6.145,-7.35])barrel(x,0,-4.704,.533);
  for(const x of [-4.416,-5.534,-6.719])barrel(x,1.267,-4.69,.421);
  shelf(-5.528,2.38,-4.98,4.74,2);
  stagStandard(room,-5.144,3.853,-4.58,.93,1.304);
  for(const x of [-3.971,-6.316])shield(x,3.32,-4.83,.394,paint(0x414e49,.16))
 }
 innFloorMap();
 const flags=textures.innFloor?ink('innFloor',0,0,1535,1023,.03):masonry;
 grid(room,'Worn flagstones',flags,1,1,(u,v)=>[(u-.5)*17,0,(v-.5)*11.12]);
 for(let j=0;j<20;j++){
  const slab=box(j%3?beams:darkWood,0,4.466,j*.555-5.28,17,.19,.554);
  slab.rotation.z=pi
 }
 for(const side of [-1,1]){
  for(let j=-2;j<=2;j++){
   const z=side*5.55;
   box(stone,j*3.4,1.425,z,3.41,2.94,.18);
   box(plaster,j*3.4,3.64,z,3.41,1.49,.185);
   box(stone,side*8.5,2.19,j*2.23,.2,4.52,2.26);
   box(posts,j*3.4,2.15,side*5.37,.223,4.5,.225);
   box(posts,side*8.34,2.15,j*2.23,.26,4.5,.26);
   if(side>0)box(beams,0,4.15,j*2.16,17,.423,.325)
  }
  for(const y of [.183,2.944,4.08]){
   box(beams,0,y,side*5.284,17,.214,.225);
   box(beams,side*8.29,y,0,.209,.215,11)
  }
  for(const z of [-2.88,.61])post(side*2.89,z);
  for(const x of [2.89,6.087])box(beams,side*x,3.899,0,.35,.38,10.93);
  box(beams,0,3.98,side===1?.61:-2.88,16.83,.311,.359);
  // Deep casements with shutters, mullions and leaded panes.
  for(const z of [-3.21,2.23]){
   const x=side*8.122,w=side===1?2.66:1.93;
   box(walnut,x,2.01,z,.235,2.63,w+.197);
   box(pubGlass(),x-side*.131,2.01,z,.04,2.394,w);
   for(const k of [-1,1]){
    box(posts,x-.165*side,2.01,z+k*w*.5,.144,2.791,.167);
    box(beams,x-.178*side,2.01+k*1.211,z,.24,.169,w+.326);
    box(iron,x-side*.186,2.01,z+k*w*.171,.09,2.39,.06);
    const hinge=joint(room,'Shutter',x-.156*side,2.01,z+k*(w*.5+.1));
    hinge.rotation.y=-k*side*.53;
    block3(hinge,'Cedar slats',posts,0,0,k*.273,.07,2.4,.541);
    for(const h of [-.78,.78])block3(hinge,'Latch',iron,-side*.052,h,k*.272,.038,.066,.534)
   }
   box(beams,x-.194*side,2.304,z,.151,.094,w);
   box(planks,x-.183*side,.747,z,.48,.108,w+.458)
  }
  for(const x of [2.49,5.23,7.15]){
   const g=joint(room,'Mural',side*x,2.931,5.088);g.rotation.y=pi;
   shieldOnWall(g)
  }
 }
 function shieldOnWall(g){
  block3(g,'Rail',brass,0,.04,.03,1.206,.078,.1);
  grid(g,'Fleece tapestry',stagSilk,10,8,(u,v)=>[(u-.5)*1.038,-1.75*v,.035+.034*cos(5*pi*u)]);
 }
 gallery();
 // Carved beams and a tall stack of pitchers behind Gates.
 box(posts,0,1.772,-5.129,5.81,3.492,.181);
 for(const x of [-2.75,-1.54,1.54,2.75])box(posts,x,1.75,-4.821,.141,3.4,.229);
 for(let i=0;i<3;i++)shelf(0,.891+i*.714,-4.783,5.48,5*i);
 for(const x of [-2.13,2.13])candle(x,2.372,-4.561);
 box(beams,0,3.041,-4.838,5.756,.164,.452);
 for(const x of [-1.92,1.92])shield(x,3.469,-4.826,.374,paint(0x74322b,.19));
 const entry=joint(room,'Inn door',0,1.338,5.136);entry.rotation.y=pi;
 block3(entry,'Strapped oak door',oakGate,0,0,0,1.994,2.676,.223);
 for(const x of [-1.128,1.128]){
  box(posts,x,1.339,5.079,.235,2.688,.367);candle(x*1.21,1.286,4.96)
 }
 box(beams,0,2.774,5.112,2.679,.209,.425);
 for(const x of [-3.88,3.88])for(const z of [-1.42,2.46]){
  // Double wrought bands, hooked straps and uneven pairs of candles.
  const wheel=joint(room,'Iron crown',x,3.006,z);
  for(const y of [0,.117]){
   form(wheel,'Fire blackened ring',iron,[[y+.05,.629,.629],[y,.629,.629]],32);
   form(wheel,'Edging',brass,[[y+.051,.632,.632],[y+.042,.632,.632]],32)
  }
  for(let j=0;j<8;j++){
   const a=j*pi*.25,dx=sin(a),dz=cos(a),b=joint(wheel,'Scroll',0,0,0);
   b.rotation.y=a;
   if(j%2===0){
    rod(b,'Iron strap',iron,[0,.14,.614],[0,1.006,.063],.017,.017,6);
    rod(b,'Spoke',iron,[0,0,0],[0,0,.613],.026,.026,6);
    const curls=Array.from({length:10},(_,i)=>[0,.143+.103*sin(i*.556),.44+.104*cos(i*.556)]);
    sweepTree(b,'Scroll',brass,curls,curls.map(()=>.012),5);
    candle(x+.61*dx,3.207,z+.61*dz)
   }else{
    rod(b,'Taper',cream,[0,.21,.61],[0,.307,.61],.035);
    oval3(b,'Flame',pubFlame(0xffdf78),0,.336,.61,.023,.059,.023,6,4)
   }
   rod(b,'Socket',brass,[0,.144,.61],[0,.215,.61],.056,.096,8);
   rod(b,'Spike',iron,[0,-.107,.617],[0,.151,.617],.006,.031,7)
  }
  rod(wheel,'Hub',iron,[0,-.12,0],[0,1.323,0],.063,.04);
  oval3(wheel,'Drop',brass,0,-.125,0,.107,.163,.107)
 }
 for(let [index,[x,s]] of innTables.entries()){
  const z=-s;
  for(let k=-2;k<3;k++)box(k%2?oak:planks,x,.81,z+.253*k,1.66,.14,.249);
  box(walnut,x,.647,z,1.416,.2,1.049);
  for(let a of [-1,1]){
   for(let b of [-1,1])box(beams,x+a*.65,.38,z+b*.46,.14,.8,.14);
   const X=x+a*1.11;
   for(const k of [-1,1]){
    for(const b of [-1,1])box(posts,X+k*.197,.253,z+b*.197,.069,.51,.069);
    box(posts,X+a*.228,.809,z+.19*k,.071,.721,.078);
    box(beams,X,.19,z+.192*k,.437,.055,.052);
   }
   for(const y of [.904,1.095])box(beams,X+a*.214,y,z,.094,.104,.479);
   box(oak,X,.52,z,.493,.1,.502)
  }
  candle(x,.883,z-.31);
  bottle(x-.267,.885,z-.322,index+2);
  if(index%2===0)bottle(x-.128,.885,z-.449,index);
  for(const side of [-1,1])form(room,'Clay plate',paint(0xbca584,.23),[[.92,.162,.162,z+.182,x+side*.567],[.89,.115,.115,z+.182,x+side*.567],[.896,.002,.002,z+.182,x+side*.567]],12);
  if(index>=pubPairs.length||index===hearthTable)mug(room,x+.53,.89,z-.21);
  oval3(room,'Serving board',walnut,x-.01,.902,z+.27,.41,.022,.238,14,5);
  oval3(room,'Loaf',paint(0xb67230),x-.13,.978,z+.29,.215,.068,.128);
  if(index%2)box(paint(0xf3be60),x+.178,.973,z+.25,.142,.1,.17).rotation.y=.39;
  else for(const k of [0,1]){
   const ax=x+.14+k*.128,az=z+.27+.061*k;
   oval3(room,'Apple',paint(k?0x998435:0x9e2615),ax,.98,az,.072,.068,.072,8,6);
   rod(room,'Stem',walnut,[ax,1.032,az],[ax+.015,1.067,az],.007)
  }
 }
 // Raised hearth, iron grate and hearthstones.
 for(const z of [-.501,1.744]){
  box(stone,-7.417,.834,z,.84,1.644,.347);
  for(const y of [.196,1.42])box(ashlar,-7.376,y,z,.929,.257,.417);
 }
 box(stone,-7.779,2.892,.62,1.111,2.559,2.399);
 box(beams,-7.262,1.675,.62,.653,.205,2.769);
 for(const z of [-.223,1.431])candle(-7.041,1.791,z);
 const coat=joint(room,'House crest',-7.191,2.562,.62);coat.rotation.y=pi/2;
 block3(coat,'Ram carving',ramStone,0,0,0,1.05,1.05,.1);

 box(rockFace,-8.01,1.9,.62,.85,4.3,2.39);box(blackIron,-7.54,.78,.62,.2,1.42,1.86);
 box(beams,-7.5,1.58,.62,.61,.22,2.56);box(masonry,-7.5,.12,.62,.58,.26,2.31);
 const flames=[];
 for(let i=0;i<3;i++){
  const x=-7.35+.108*i;
  rod(room,'Charred log',paint(0x39211b),[x,.31,-.19],[x-.04,.36,1.39],.091,.079,9)
 }
 for(let j=0;j<9;j++){
  const z=j*.18-.1;
  const flame=joint(null,'Hearth flame',-7.26+.05*cos(j*4),.39,z);
  form(flame,'Tongue',pubFlame(j%2?0xffad23:0xec5716),[[.68,.003,.003,.054],[.24,.053,.071,-.026],[.05,.078,.094],[0,.031,.064]],7);
  flames.push(flame);
  rod(room,'Grate',blackIron,[-7.04,.23,z],[-7.06,.545,z],.023);
  oval3(room,'Embers',j%2?ale:pubFlame(0xe25014),-7.38,.42,z,.084,.16+.32*sin(j*4)**2,.12);
  if(j%2)lights.push({x:-7.17,s:-z,y:.6})
 }
 rod(room,'Andiron',blackIron,[-7.034,.434,-.24],[-7.034,.434,1.485],.031);
 // Carved bar front, bottles and crockery.
 box(walnut,0,.54,-2.77,5.62,1.13,.73);
 for(let i=-6;i<=6;i++)box(oak,i*.42,.57,-2.4,.38,.91,.06);
 for(let y of [.16,.94])box(copper,0,y,-2.342,5.72,.054,.053);
 for(let i=-1;i<=1;i++)box(oak,0,1.12,-2.77+i*.32,5.82,.145,.319);
 for(const x of [-2.61,-1.73,-.86,0,.86,1.73,2.61]){
  box(posts,x,.56,-2.318,.098,.93,.092);
  for(const y of [.215,.887])stud(x,y,-2.251)
 }
 for(const x of [-1.351,1.351])bottle(x,1.205,-3.01,3);
 for(let side of [-1,1]){
  candle(side*1.23,1.2,-2.74);candle(side*2.24,1.2,-2.89);
  mug(room,side*1.86,1.2,-2.68)
 }
 const tankard=mug(null,0,0,0,false);
 form(tankard,'Brass lip',copper,[[.215,.095,.095],[.203,.096,.096]],16);
 oval3(tankard,'Inside',paint(0x261408),0,.209,0,.086,.004,.086);
 const stream=joint(null,'Pour'),foam=joint(null,'Froth');
 oval3(stream,'Ale',ale,0,0,0,.016,.5,.016,9,5);
 tankard.add(foam);
 oval3(foam,'Amber beer',ale,0,-.013,0,.088,.012,.088);
 oval3(foam,'Foam',cream,0,0,0,.09,.021,.09);
 // Carved ram horns over the drinks shelf.
 box(walnut,0,3.542,-4.904,2.56,.836,.12);
 for(let sign of [-1,1]){
  const curl=Array.from({length:20},(_,i)=>{let a=i*.319,r=.375-.013*i;return [sign*(.42-r*cos(a)),3.486+r*sin(a),-4.762]});
  sweepTree(room,'Ram horn',brass,curl,curl.map((_,i)=>.066-i*.0025),7);
  for(let x of [1,1.12])box(copper,sign*x,3.48,-4.826,.127,.127,.04).rotation.z=.78
 }
 const shell=bakeScenery(room);shell.updateMatrixWorld(true);
 const guests=patrons.map((o,i)=>{
  const r=villagerRig({portrait:i?11:10,tint:i?0x7f3645:0x30516e,role:'Merchant'});
  r.body.position.set(o.x,0,-o.s);r.body.rotation.y=o.angle;r.body.scale.setScalar(i?.97:.92);
  if(i)mug(r.arms[0].hand,.02,-.107,.113);
  return r
 });
 return {shell,lights,flames,stream,foam,tankard,guests,regulars:pubRegulars.map(seatRegular)}
}
// Reserve the inner hearth stool for Saba. All seats use the existing
// table and stool positions so collisions stay in register with the meshes.
const pubRegulars=[
 [0,-1,0,0x52696c],[0,1,11,0xbc6331],
 [1,-1,10,0x246155],[1,1,3,0x794554],
 [2,-1,2,0x8a5530],
 [3,-1,6,0x344570],[3,1,13,0x873527]
];
function seatRegular([index,side,variant,tint]){
 const female=citizenGender(variant)==='female';
 const [x,s]=innTables[index],name=pubPairs[index].names[side===1?1:0][0];
 const r=villagerRig({name,portrait:variant,seated:true,tint});
 const scale=.94+.022*(variant%5);
 const linen=ink('ksani-cast',932,1350,1108,1783,.018,tint);
 r.body.scale.setScalar(scale);
 r.body.position.set(x+side*1.11,.662-.95*scale,-s);
 r.body.rotation.y=-side*pi/2;
 for(let i=0;i<2;i++){
  const l=r.legs[i],tilt=(i===0?.12:-.04)+.025*(variant%3);
  l.hip.rotation.x=-1.33+tilt;
  l.hip.rotation.z=(i?1:-1)*.085;
  l.knee.rotation.x=1.43-tilt;
  l.ankle.rotation.x=-.1
 }
 if(female)form(r.body,'Folded skirt',linen,[[1.065,.19,.156],[.978,.218,.298,.15],[.81,.24,.29,.187],[.705,.25,.19,.282],[.47,.25,.164,.31]],20);
 const cup=bakeScenery(mug(null,0,0,0));
 r.body.add(cup);
 cup.scale.setScalar(.84/scale);
 return {r,cup,index,side,scale,x:r.body.position.x,s,offset:variant*1.72}
}
// Solve the arm to the handle. The rim follows the mouth as the mug tilts.
const pourStart=new T.Vector3(),pourEnd=new T.Vector3(),pourUp=new T.Vector3(0,1,0);
const pubIK=Array.from({length:6},()=>new T.Vector3());
function liftTankard(o,m){
 const {r,cup,scale}=o,arm=r.arms[0];
 const [target,,,,,rim]=pubIK;
 const a=-m.tip*.96;
 cup.rotation.set(a,pi,0,'XYZ');
 const size=cup.scale.x;
 rim.set(0,.215,.089).multiplyScalar(size);
 // The local handle points to the right hand after the half turn.
 rim.applyQuaternion(cup.quaternion);
 target.set(0,.104,.108).applyQuaternion(r.head.quaternion).add(r.head.position)
  .applyQuaternion(r.torso.quaternion).add(r.torso.position);
 target.z+=.024;target.sub(rim);
 cup.position.set(-.123,.95+(.885-.662)/scale,.465/scale).lerp(target,m.drink);
 cup.position.y+=.035*sin(pi*m.drink);
 target.set(.155,.115,0).multiplyScalar(size).applyQuaternion(cup.quaternion).add(cup.position);
 target.sub(r.torso.position).applyQuaternion(arm.hand.quaternion.copy(r.torso.quaternion).invert()).sub(arm.shoulder.position);
 pubGrip(arm,target)
}
function pubGrip(arm,target,side=-1){
 const [,pole,upper,lower,rest]=pubIK;
 const b=arm.elbow.position.length(),f=arm.hand.position.length(),d=clamp(target.length(),.06,b+f-.00001);
 target.normalize();pole.set(side*.68,-1,-.45);pole.addScaledVector(target,-pole.dot(target)).normalize();
 const run=(d*d+b*b-f*f)/(2*d);
 upper.copy(target).multiplyScalar(run).addScaledVector(pole,Math.sqrt(Math.max(0,b*b-run*run)));
 lower.copy(target).multiplyScalar(d).sub(upper);
 arm.shoulder.quaternion.setFromUnitVectors(rest.copy(arm.elbow.position).normalize(),upper.normalize());
 lower.applyQuaternion(arm.hand.quaternion.copy(arm.shoulder.quaternion).invert()).normalize();
 arm.elbow.quaternion.setFromUnitVectors(rest.copy(arm.hand.position).normalize(),lower);
 arm.hand.rotation.set(.18,0,.33)
}
const sipLength=3.2,gripRest=Array.from({length:3},()=>new T.Quaternion());
function drinkSounds(from,to){
 if(from<1.78&&to>=1.78){noise(.14,.032,552);tone(189,.15,.026,'sine',103)}
 if(from<2.89&&to>=2.89){noise(.067,.06,950);tone(138,.115,.065,'sine',76)}
}
function drinkPose(r,t,root){
 const u=t.sip,arm=r.arms[0],cup=innSet.tankard;
 const reach=seaSmooth(u/.42)*(1-seaSmooth((u-2.89)/.31));
 const lift=seaSmooth((u-.42)/.83)*(1-seaSmooth((u-2.13)/.76));
 const tilt=seaSmooth((u-1.21)/.46)*(1-seaSmooth((u-1.93)/.39));
 r.torso.rotation.x+=reach*(.16-.17*lift);
 r.head.rotation.x+=reach*(.22-.25*lift-.26*tilt);
 r.head.rotation.y*=1-reach;
 root.updateMatrixWorld(true);
 const [target,,,,,rim]=pubIK;
 cup.rotation.set(tilt*.94,0,0);
 rim.set(0,.215,.089).applyQuaternion(cup.quaternion);
 target.set(0,.093,.128).applyMatrix4(r.head.matrixWorld).sub(rim);
 cup.position.set(.05,1.2,-2.43).lerp(target,lift);
 cup.position.y+=.07*sin(pi*lift);
 cup.position.x+=.056*sin(pi*lift);
 cup.updateMatrixWorld(true);
 target.set(.155,.115,0).applyMatrix4(cup.matrixWorld);
 r.torso.worldToLocal(target).sub(arm.shoulder.position);
 reachCup(arm,target,reach,-1);
 drawTree(cup,true)
}
function reachCup(arm,target,reach,side){
 const {shoulder,elbow,hand}=arm;
 gripRest[0].copy(shoulder.quaternion);gripRest[1].copy(elbow.quaternion);gripRest[2].copy(hand.quaternion);
 pubGrip(arm,target,side);
 shoulder.quaternion.slerp(gripRest[0],1-reach);
 elbow.quaternion.slerp(gripRest[1],1-reach);
 hand.quaternion.slerp(gripRest[2],1-reach)
}
function drawPatron(r,q){
 const level=actorTier;
 actorTier=characterTier(r,q.x*q.x+q.s*q.s);
 drawTree(r.body,true);actorTier=level
}
function paintRegular(o,t){
 const {r,side,index,offset}=o,q=locationOf(o,viewTavern0);
 if(q.s<.46||Math.abs(q.x)>q.s*W/(2*F)+.69)return;
 const b=pubBeat(t,index),m=tableMotion(b,side),phase=t.elapsed+offset;
 const wave=m.talk*(.5+.5*sin(phase*4.7));
 r.torso.rotation.x=.086+.052*sin(phase*1.5)+.12*wave-.18*m.drink;
 r.torso.rotation.y=.063*sin(phase*1.63)+.086*wave;
 r.head.rotation.y=.14*sin(phase*1.28)+.12*wave;
 r.head.rotation.x=-.05+.18*m.nod+.07*m.talk*sin(phase*6.8)-.24*m.tip;
 r.head.rotation.x+=.029*m.talk*sin(phase*11);
 const free=r.arms[1];
 free.shoulder.rotation.set(-.46-.33*wave,.06,.16+.25*wave);
 free.elbow.rotation.set(-1.05-.64*wave,-.15,.09);
 free.hand.rotation.z=.2+.48*wave;
 liftTankard(o,m);
 r.body.updateMatrixWorld(true);drawPatron(r,q)
}

// Stream the keeper at the pub entrance. A slow or failed fetch must never
// block story progression or put two bartenders behind the counter.
let keeperRequest,keeperPrefetched=false;
function prepareGates(prefetch=false){
 // Only try once from the outdoor HUD. Entry can retry a failed prefetch.
 if(prefetch&&keeperPrefetched)return keeperRequest;
 keeperPrefetched=true;
 if(!keeperRequest&&typeof fetch==='function'){
  keeperRequest=loadCast('Gates').catch(error=>{
   console.warn('McLaren’s Pub: using the reserve bartender',error);
   keeperRequest=null
  })
 }
 return keeperRequest
}
function keeperRig(m){
 const bone=name=>m.bones.find(b=>b.node.name===name);
 const arm=side=>{
  const wrist=bone('Hand.'+side);
  return {shoulder:bone('UpperArm.'+side).node,elbow:bone('Forearm.'+side).node,
   hand:wrist.node,rest:new T.Quaternion().setFromRotationMatrix(wrist.bind).invert()}
 };
 const place=new T.Matrix4().makeScale(1.045,1.045,1.045).setPosition(0,.125,-3.49);
 return {place,local:place.clone().invert(),right:arm('R'),left:arm('L'),
  head:bone('Head').node,jaw:bone('Jaw').node,spine:bone('Spine').node,
  mug:bone('Tankard'),q:new T.Quaternion(),rot:new T.Quaternion(),turn:new T.Euler()}
}
// Align a posed limb, retaining the imported bone roll. All targets are in
// room space, the two-link solve and the palette stay in model space.
function keeperReach(r,arm,target,side,weight,pitch,roll){
 const {shoulder,elbow,hand}=arm;
 const [dir,pole,upper,lower,axis]=pubIK;
 dir.copy(target).applyMatrix4(r.local).sub(axis.setFromMatrixPosition(shoulder.matrixWorld));
 const a=elbow.position.length(),b=hand.position.length(),d=clamp(dir.length(),Math.abs(a-b)+.001,a+b-.0001);
 dir.normalize();pole.set(.53*side,-1,-.48).addScaledVector(dir,-pole.dot(dir)).normalize();
 const along=(d*d+a*a-b*b)/(2*d);
 upper.copy(dir).multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)));
 lower.copy(dir).multiplyScalar(d).sub(upper);
 function aim(joint,offset,vector){
  r.q.setFromRotationMatrix(joint.parent.matrixWorld).invert();
  vector.applyQuaternion(r.q).normalize();
  axis.copy(offset).normalize().applyQuaternion(joint.quaternion);
  r.rot.setFromUnitVectors(axis,vector).multiply(joint.quaternion);
  joint.quaternion.slerp(r.rot,weight);
  joint.updateMatrixWorld(true)
 }
 aim(shoulder,elbow.position,upper);
 aim(elbow,hand.position,lower);
 r.q.setFromRotationMatrix(elbow.matrixWorld).invert();
 r.rot.setFromEuler(r.turn.set(pitch,0,roll)).multiply(arm.rest).premultiply(r.q);
 hand.quaternion.slerp(r.rot,weight);
 hand.updateMatrixWorld(true)
}
function drawKeeper(m,t,f,lift,tilt,slide,push,yaw,nod){
 const r=m.keeper??=keeperRig(m);
 sampleCastClip(m,t.pour?m.serve:m,t.pour?f*m.serve.duration/2.5:t.elapsed);
 r.head.rotateY(yaw);r.head.rotateX(nod);
 r.jaw.rotateX(.104*(t.barman??(barkTime>0&&!t.chat ? .42+.31*sin(19*now) : 0)));
 r.spine.rotateX(.10*lift+.22*push);
 m.root.updateMatrixWorld(true);
 // The brass-bound tankard is already gripped. Lift the wrist first,
 // then tip it over the guest's cup and slide that cup with the free hand.
 if(lift)keeperReach(r,r.right,pubIK[5].set(-.238,1.757,-2.968),-1,lift,0,-1.34*tilt);
 keeperReach(r,r.left,pubIK[5].set(.355-.17*push,1.29+.042*push,-3.16+push*(.103+.45*slide)),1,1,-1.32,.08*push);
 m.bones.forEach(({node,bind},i)=>castMatrix.multiplyMatrices(node.matrixWorld,bind).toArray(m.palette,16*i));
 // Follow the actual lip even when the shoulder is at full extension.
 pourStart.set(-.108,1.267,.333).applyMatrix4(r.mug.bind).applyMatrix4(r.mug.node.matrixWorld).applyMatrix4(r.place);
 const far=(viewX*viewX+(viewS-3.49)**2)>16;
 for(const p of castTier(m,far?1:0)){
  if(!gpu)softwareSkin(p,m.palette);
  p.o.matrixWorld.copy(r.place);drawGeometry(p.o,true,0)
 }
}
function reserveKeeper(){
 const gates=villagerRig({name:'Gates',portrait:7,seated:true});
 gates.body.position.set(0,.13,-3.55);
 gates.head.position.y=.538;
 gates.head.scale.setScalar(1.09);
 form(gates.torso,'Linen collar',cream,[[.573,.109,.115],[.492,.151,.158]],16);
 for(let side of [-1,1]){
  const bib=block3(gates.torso,'Crossed apron ties',strap,side*.102,.338,.145,.042,.326,.026);
  bib.rotation.z=-side*.26;
  button3(gates.torso,'Buckle',bronze,side*.087,.312,.164,.024)
 }
 block3(gates.torso,'Apron',leather,0,.071,.164,.36,.55,.039);
 const jug=joint(null,'Beer pitcher');
 for(let h of [.157,.192,-.093])form(jug,'Rim',bronze,[[h+.009,h<0?.12:.09,h<0?.12:.09],[h,h<0?.12:.09,h<0?.12:.09]],16);
 oval3(jug,'Ale',ale,0,.217,0,.088,.004,.088);
 for(let i=0;i<12;i++){
  const a=i*pi/6;
  oval3(jug,'Stud',walnut,.128*sin(a),.031,.128*cos(a),.014,.019,.014,7,5)
 }
 form(jug,'Glazed clay',paint(0x9e4c26,.23),[[.22,.091,.091],[.138,.076,.076],[.023,.13,.13],[-.119,.11,.11]],16);
 return {gates,jug}
}
function drawReserveKeeper(room,lift,tilt,slide,push,yaw,nod){
 const {gates,jug}=room.reserve??=reserveKeeper();
 gates.torso.rotation.x=.042+.12*lift+.015*sin(now*2);
 gates.head.rotation.y=yaw;gates.head.rotation.x=nod;
 const [arm,rest]=gates.arms;
 arm.shoulder.rotation.x=-.6-.84*lift;arm.elbow.rotation.x=-.66+.08*lift;
 rest.shoulder.rotation.set(-.72,0,0);rest.elbow.rotation.set(-.94,0,0);rest.hand.rotation.set(0,0,0);
 gates.torso.rotation.x+=.29*push;
 gates.body.updateMatrixWorld(true);
 if(push){
  const target=pubIK[0].set(.112,1.34,-2.99+.45*slide);
  gates.torso.worldToLocal(target).sub(rest.shoulder.position);
  reachCup(rest,target,push,1);rest.shoulder.updateMatrixWorld(true)
 }
 drawTree(gates.body,true);
 jug.position.setFromMatrixPosition(arm.hand.matrixWorld);
 jug.position.x+=.085;jug.position.z+=.027;
 jug.rotation.z=-1.45*tilt;jug.updateMatrixWorld(true);drawTree(jug,true);
 pourStart.set(.036,.213,0).applyMatrix4(jug.matrixWorld)
}
function drawGates(room,t){
 const {stream,foam,tankard}=room;
 const f=t.pour?2.5-t.pour:0,lift=seaSmooth(f/.59)*(1-seaSmooth((f-1.88)/.62));
 const tilt=seaSmooth((f-.35)/.43)*(1-seaSmooth((f-1.68)/.36));
 const push=seaSmooth((f-1.5)/.38)*(1-seaSmooth((f-2.14)/.35));
 const slide=t.pour?seaSmooth((f-1.93)/.57):+(!!(t.served||t.empty));
 let yaw=clamp(t.x*.14,-.62,.62)*(1-lift),nod=.24*lift+.05*sin(now*(barkTime>0?8:2));
 if(globalThis.guardianChapter?.inPub){
  const cue=guardianChapter.cueIndex;
  if([136,137,145,146].includes(cue)){nod+=.29;yaw=cue<145?-.27:.14}
  else if(t.barman)nod+=.065*t.barman+.028*sin(now*4.7)
 }
 if(castModels.Gates)drawKeeper(castModels.Gates,t,f,lift,tilt,slide,push,yaw,nod);
 else drawReserveKeeper(room,lift,tilt,slide,push,yaw,nod);
 const amount=t.served?1:seaSmooth((f-.69)/1.12);
 if(tilt>.67){
  const spout=pourStart;
  const end=pourEnd.set(.05,1.26+amount*.153,-2.88);
  stream.position.lerpVectors(spout,end,.5);
  stream.scale.set(1,spout.distanceTo(end),1);
  stream.quaternion.setFromUnitVectors(pourUp,spout.sub(end).normalize());
  stream.updateMatrixWorld(true);drawTree(stream,true)
 }
 const fill=amount*(1-seaSmooth(((t.sip??0)-1.55)/.57));
 foam.visible=fill>.02;foam.position.y=.06+fill*.153;
 if(t.sip==null){
  // Gates clears the empty cup before laying Badri’s ring on the bar.
  const cleared=t.cleared||0;
  tankard.position.set(.05-.91*cleared,1.2,-2.88+.45*slide-.37*cleared);tankard.rotation.set(0,0,0);
  tankard.updateMatrixWorld(true);drawTree(tankard,true)
 }
}
function paintInn(t,dt){
 const room=innSet??=buildInn();
 const focus=seaSmooth(t.focus||0);
 const ringShot=globalThis.guardianChapter?.inPub&&guardianChapter.cueIndex===146;
 let angle=ringShot?0:heading+Math.atan2(-sin(heading+.12),cos(heading+.12))*focus;
 U=cos(angle);V=sin(angle);
 const off=.83,originX=clamp(t.x+U*off,-7.9,7.9),originS=clamp(t.s-V*off,-4.75,4.75);
 let boom=2.86;
 if(Math.abs(V)>.001)boom=Math.min(boom,(7.93+originX*Math.sign(V))/Math.abs(V));
 if(Math.abs(U)>.001)boom=Math.min(boom,(4.85+originS*Math.sign(U))/Math.abs(U));
 // Keep the third-person camera on the guest side of the bar.
 if(U<-.001&&Math.abs(originX)<3.06)boom=Math.max(.08,Math.min(boom,(2.23-originS)/-U));
 // Retract the whole shoulder rig along the sightline, including its
 // sideways offset, when a support would obscure the player.
 const dx=originX-boom*V-t.x,ds=originS-boom*U-t.s,span=dx*dx+ds*ds;
 let reach=1;
 for(const px of [-2.89,2.89])for(const ps of [-.61,2.88]){
  const x=px-t.x,s=ps-t.s,along=x*dx+s*ds,cross=x*ds-s*dx;
  const hit=.394**2*span-cross*cross;
  if(along>0&&hit>0)reach=Math.min(reach,Math.max(0,(along-Math.sqrt(hit))/span))
 }
 viewX=(t.x+dx*reach)*(1-focus)+.21*focus;viewS=(t.s+ds*reach)*(1-focus)+1.72*focus;
 darkness=.14;cam={pub:true,y:(1.67+.14*boom*reach)*(1-focus)+1.68*focus,hz:H*(.39+.04*focus),fog:0x1c2833};
 if(ringShot){viewX=.14;viewS=1.72;cam.y=1.49;cam.hz=H*.32}
 if(t.sip!=null){
  const push=sin(pi*t.sip/sipLength)**2;
  viewX=t.x-1.58+.16*push;viewS=2.77;cam.y=1.82;cam.hz=H*(.41+.023*push);
  angle=Math.atan2(t.x-viewX,t.s+.14-viewS);U=cos(angle);V=sin(angle)
 }
 if(gpu)gpu.begin(angle);
 else{depth.fill(0);pixels.fill(0xff152134);setHaze()}
 drawTree(room.shell);
 for(let i=0;i<room.flames.length;i++){
  const flame=room.flames[i];
  if((flame.position.x-viewX)*V-(flame.position.z+viewS)*U<.1)continue;
  flame.scale.y=.65+.25*sin(now*8+i*3.7)+.21*sin(now*13+i*1.8);
  flame.rotation.x=.19*sin(now*4+i);
  flame.updateMatrixWorld(true);drawTree(flame)
 }
 drawGates(room,t);
 for(const o of room.regulars)paintRegular(o,t);
 if(t.friend)animateFigure(t.friend,dt);
 room.guests.forEach((r,i)=>{
  if(locationOf(patrons[i]).s<.48)return;
  const phase=now*.82+3*i;
  r.head.rotation.y=.31*sin(phase);r.head.rotation.x=.067*cos(phase*1.4);
  r.torso.rotation.z=.035*sin(phase*.71);
  r.arms[0].elbow.rotation.x=i?-1.4-.24*sin(phase):-.29;
  r.arms[1].elbow.rotation.x=i?-.21:-.83-.28*sin(phase);
  r.body.updateMatrixWorld(true);drawPatron(r,locationOf(patrons[i]))
 });
 if(t.sip!=null||focus<.15&&locationOf(t,viewTavern1).s>1.26)animateFigure(t,dt);
 if(globalThis.guardianChapter?.inPub)guardianFilm.counter(t,dt);
 presentWorld('pub');
 // frameWorld reuses the camera object on the first frame outside.
 cam.pub=false;
 ctx.save();ctx.globalCompositeOperation='screen';
 for(let light of room.lights){
  const q=locationOf(light,viewTavern2);if(q.s<.67)continue;
  const f=F/q.s,x=W*.5+q.x*f,y=cam.hz+(cam.y-light.y)*f;
  const r=f*(.59+.047*sin(8*now+light.x+light.s));
  fireLayer({x,y,d:q.s},r,(d,sprite)=>{
   fireGlow(sprite,d,x,y,r,0xff9129,.31);
   fireGlow(sprite,d,x,y,f*.125,0xfff4a5,.9)
  })
 }
 if(gpu)gpu.flushFire?.();
 ctx.restore()
}
