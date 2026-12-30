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
  checkpoint();haltCall(horseState);silence();p.speed=p.attack=p.dodge=0;
  p.tavern=Object.assign(actor('ediseu'),{innGuest:true,x:0,s:-3.85,angle:0,returnYaw:heading,elapsed:0,friend:saba&&!saba.wait?pubCompanion():null,round:-1,pour:0,served:false});
  updateAmbient();heading=0;keys={};$('hud').classList.toggle('inn',true);
  announce(ramName(),1.6);bell(395);return true
 }
 if(k!=='KeyE')return true;
 if(atExit(t)){
  heading=t.returnYaw;delete p.tavern;stopAmbient();updateAmbient();keys={};silence();lastHud=-100;
  $('hud').classList.toggle('inn',false);announce(zone(),1.4);checkpoint();bell(328)
 }else if(atCounter(t)&&!t.pour){
  // Draw without replacement from the last four alternatives.
  lastRound=(lastRound+1+Math.floor(rand()*(innLines.length-(lastRound>=0?1:0))))%innLines.length;
  t.round=lastRound;t.pour=2.5;t.watch=true;t.served=false;
  $('bark').hidden=true;bell(592);noise(.13,.035,1420)
 }else if(!t.pour)announce(L('Walk up to the bar or the door','მიუახლოვდი დახლს ან კარს'),1.45)
 return true
}
function atExit(t){return Math.abs(t.x)<1.43&&t.s< -3.55}
function atCounter(t){return Math.abs(t.x)<2.16&&t.s>.71}
const innTables=[[-3.76,-2.61],[3.68,-2.5],[-4.15,1.45],[4.15,1.33],[-6.83,2.35],[6.72,-2.82],[6.88,2.46]];
const patrons=[{x:-6.05,s:-.39,variant:4,angle:1.08},{x:5.36,s:-.35,variant:7,angle:-.91}];
function innClear(x,s){
 if(Math.abs(Math.abs(x)-2.89)<.48&&Math.abs(s-2.88)<.48)return false;
 if(patrons.some(o=>Math.hypot(x-o.x,s-o.s)<.62))return false;
 if(Math.abs(x)>7.91||Math.abs(s)>5.08||s>1.94&&Math.abs(x)<3.26||s>3.39)return false;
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
 const [x,s]=input(),v=dt*2.36,ox=t.x,os=t.s;
 const a=t.friend,space=a?Math.min(.6,distance(a,t)):0;
 const clear=(X,S)=>innClear(X,S)&&(!a||Math.hypot(X-a.x,S-a.s)>=space);
 if(clear(t.x+x*v,t.s))t.x+=x*v;
 if(clear(t.x,t.s+s*v))t.s+=s*v;
 t.speed=Math.hypot(t.x-ox,t.s-os)/dt;
 if(t.speed>.04||keys.KeyC||keys.KeyQ)t.watch=false;
 const focus=t.watch&&(t.pour||barkTime>3.2)?1:0;
 t.focus=(t.focus||0)+(focus-(t.focus||0))*(1-Math.exp(-dt*(focus?7:5)));
 if(t.speed>.01)face(t,x,s,dt);
 if(t.pour){
  const old=t.pour;t.pour=Math.max(0,t.pour-dt);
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
 $('boatAction').textContent=t.pour&&!atExit(t)?'':label;
 $('hint').textContent=t.pour?L('Gates is pouring…','გეითსი ლუდს ასხამს…'):atCounter(t)||atExit(t)?(touch?'':'E   ')+label:L('Walk to the bar for a free beer','უფასო ლუდისთვის დახლთან მიდი')
 if(globalThis.guardianChapter?.active)guardianChapter.pubHint(t)
}
const oak=ink('soils',642,650,1234,1234,.04,0xaf794c),walnut=paint(0x452615),copper=paint(0xcb8544,.43),ale=paint(0xdd8a17,.36),cream=paint(0xffecbc);
function mug(g,x,y,z,full=true){
 const cup=joint(g,'Tankard',x,y,z);
 form(cup,'Oak staves',oak,[[.215,.092,.092],[.04,.105,.105],[0,.099,.099]],14);
 for(let h of [.024,.18])form(cup,'Brass hoop',copper,[[h+.018,.109,.109],[h,.109,.109]],14);
 for(let h of [.052,.169])rod(cup,'Handle',bronze,[.08,h,0],[.155,h,0],.014);
 rod(cup,'Grip',bronze,[.155,.052,0],[.155,.169,0],.016);
 if(full)oval3(cup,'Foam',cream,0,.215,0,.096,.022,.096);
 return cup
}
function pubBoard(){
 const c=canvas(768,144);
 c.fillStyle='#30180e';c.fillRect(0,0,768,144);
 for(let j=0;j<70;j++){
  c.fillStyle='rgba(215,123,49,.09)';c.fillRect((j*187)%760,j*2,78+43*cos(j),2)
 }
 c.strokeStyle='#d39e55';c.lineWidth=5;c.strokeRect(6,6,756,132);
 c.lineWidth=1;c.strokeRect(14,14,740,116);
 c.fillStyle='#ffe4a1';c.font='bold 78px Georgia,serif';c.textAlign='center';
 c.fillText('McLaren’s Pub',384,97,614);
 for(let x of [48,720]){
  c.save();c.translate(x,72);c.rotate(pi*.25);c.fillRect(-11,-11,22,22);c.restore()
 }
 textures.pubBoard=tex(c);atlasSize.pubBoard=[768,144]
}
function ramSign(){
 const g=joint(null,'McLaren’s Pub entrance');
 const box=(m,x,y,z,w,h,d)=>block3(g,'Doorway',m,x,y,z,w,h,d);
 box(walnut,0,1.04,0,1.74,2.18,.14);
 for(let i=-3;i<=3;i++)box(oak,i*.215,1.01,.085,.203,2,.055);
 for(let y of [.32,1.66])box(blackIron,0,y,.13,1.55,.083,.04);
 for(let side of [-1,1]){
  box(wood3,side*.86,1.15,.11,.16,2.32,.23);
  box(blackIron,side*1.13,1.51,.16,.25,.51,.23);
  box(cream,side*1.13,1.52,.24,.19,.35,.17)
 }
 box(walnut,0,2.55,1.27,1.48,.78,.15);
 for(let y of [2.19,2.91])box(bronze,0,y,1.361,1.52,.045,.04);
 const sign=mug(g,0,2.3,1.43);sign.scale.setScalar(2.05);
 for(let side of [-1,1]){
  box(bronze,.54*side,2.55,1.361,.12,.12,.04).rotation.z=.78;
  box(blackIron,.55*side,3.05,1.26,.046,.32,.045)
 }
 // Project beyond the balcony and eaves so the name faces the gate.
 if(textures.pubBoard){
  box(walnut,0,3.46,1.34,5.06,.995,.16);
  for(let side of [-1,1])box(wood3,side*2,3.47,.69,.11,.16,1.34);
  grid(g,'Painted pub sign',ink('pubBoard',0,0,767,143,.08),1,1,(u,v)=>[(u-.5)*4.99,3.46+(.5-v)*.937,1.442])
 }
 for(let side of [-1,1]){
  box(cloth,side*1.65,1.58,.34,.64,2.21,.085);
  for(let y of [.76,1.52,2.28])box(gold,side*1.65,y,.396,.22,.22,.042).rotation.z=.785
 }
 putStructure(bakeScenery(g),-347.59,99,pi/2,altitude(-350,99),5)
}
function buildInn(){
 const room=joint(null,'McLaren’s Pub'),lights=[];
 function box(m,x,y,z,w,h,d){return block3(room,'Joinery',m,x,y,z,w,h,d)}
 function candle(x,y,z){
  rod(room,'Beeswax',cream,[x,y,z],[x,y+.21,z],.044);
  oval3(room,'Flame',paint(0xffdf78),x,y+.254,z,.028,.067,.028,7,5);lights.push({x,s:-z,y:y+.26})
 }
 function barrel(x,y,z,r){
  const g=joint(room,'Wine barrel',x,y,z);
  form(g,'Staves',oak,[[2.36*r,.88*r,.88*r],[1.2*r,r,r],[0,.88*r,.88*r]]);
  oval3(g,'Lid',walnut,0,2.36*r,0,.88*r,.024,.88*r);
  for(let h of [.28,1.88])form(g,'Hoop',blackIron,[[(h+.16)*r,.97*r,.97*r],[h*r,.97*r,.97*r]])
 }
 const beams=ink('grove',609,722,666,778,0,0x775435);
 for(let i=0;i<34;i++){
  box(i%3?oak:beams,i*.5-8.25,-.09,0,.495,.18,11.2);
  box(oak,i*.5-8.25,4.49,0,.51,.22,11.2)
 }
 for(let side of [-1,1]){
  for(let j=-2;j<=2;j++){
   box(masonry,j*3.4,2.2,side*5.55,3.41,4.6,.18);
   box(masonry,side*8.5,2.2,j*2.23,.2,4.6,2.26);
   box(beams,j*3.4,2.15,side*5.38,.22,4.5,.22);
   box(beams,side*8.34,2.15,j*2.23,.22,4.5,.22);
   if(side>0)box(beams,0,4.15,j*2.16,17,.42,.31)
  }
  for(let y of [.21,1.08,3.65]){
   box(beams,0,y,side*5.31,17,.16,.2);box(beams,side*8.3,y,0,.26,.16,11)
  }
  for(let x of [3.5,4.7,6.45,7.45])barrel(side*x,0,-4.72,.535);
  box(beams,side*2.89,2.12,-2.88,.26,4.22,.26);
  box(oak,side*2.89,3.53,-2.88,.71,.24,.45);
  box(cloth,side*3.36,2.56,5.22,1.76,2.76,.04);
  for(let j=-1;j<=1;j++)box(gold,side*3.36,2.48+j*.57,5.18,.35,.35,.04).rotation.z=.785;
  // Candlelit side bays, woven hangings and a clear aisle beside the hearth.
  box(wood3,side*5.73,3.79,0,.23,.35,10.8);
  box(walnut,side*5.16,2.1,-5.23,2.45,2.93,.13);
  box(cloth,side*5.16,2.12,-5.14,2.22,2.7,.045);
  for(let i=-1;i<=1;i++){
   box(copper,side*5.16,2.12+i*.71,-5.09,.41,.41,.065).rotation.z=.785
  }
  for(let x of [4.27,6.05]){
   box(blackIron,side*x,2.03,-4.92,.17,.14,.45);
   candle(side*x,2.1,-4.82)
  }
  box(cloth,side*6.26,.004,-2.18,3.6,.012,2.63);
  for(let j of [-1,1])box(copper,side*6.26,.014,-2.18+j*1.21,3.53,.01,.034);
  for(let z of [-3.5,2.9]){
   box(walnut,side*8.21,2.36,z,.16,2,1.57);
   for(let i of [-1,1])for(let j of [-1,1])box(paint(0xf8c16f),side*8.11,2.37+.43*j,z+.33*i,.06,.78,.56);
   box(oak,side*8.04,1.31,z,.39,.14,1.69)
  }
 }
 // Braced entrance door and central patterned runner.
 box(oak,0,1.19,5.18,1.97,2.5,.18);
 for(let h of [.4,1.91])box(blackIron,0,h,5.04,1.9,.09,.1);
 for(let x of [-1,1]){box(beams,x,1.24,5.12,.15,2.5,.26);candle(x*1.22,1.17,5.1)}
 box(wood3,0,2.51,5.11,2.27,.22,.31);
 box(cloth,0,.006,1.42,2.6,.02,6.4);
 for(let side of [-1,1]){
  box(copper,1.196*side,.02,1.42,.041,.017,6.31);
  for(let j=0;j<16;j++)box(copper,side*1.06,.021,j*.39-1.52,.11,.016,.11).rotation.y=.785
 }
 for(let [index,[x,s]] of innTables.entries()){
  const z=-s;
  box(oak,x,.81,z,1.66,.14,1.26);
  for(let a of [-1,1]){
   for(let b of [-1,1])box(beams,x+a*.65,.38,z+b*.46,.14,.8,.14);
   box(beams,x+a*1.11,.25,z,.24,.5,.24);box(oak,x+a*1.11,.52,z,.5,.1,.5)
  }
  candle(x,.883,z-.31);
  if(index>=pubPairs.length||index===hearthTable)mug(room,x+.53,.89,z-.21);
  oval3(room,'Loaf',paint(0xb67230),x-.13,.948,z+.33,.215,.068,.128)
 }
 // Raised hearth, iron grate and hearthstones.
 box(rockFace,-8.01,1.9,.62,.85,4.3,2.39);box(blackIron,-7.54,.78,.62,.2,1.42,1.86);
 box(beams,-7.5,1.58,.62,.61,.22,2.56);box(masonry,-7.5,.12,.62,.58,.26,2.31);
 for(let j=0;j<9;j++){
  const z=j*.18-.1;
  oval3(room,'Embers',j%2?ale:paint(0xe25014),-7.38,.42,z,.084,.16+.32*sin(j*4)**2,.12);
  lights.push({x:-7.25,s:-z,y:.6})
 }
 // Carved bar front, bottles and crockery.
 box(walnut,0,.54,-2.77,5.62,1.13,.73);
 for(let i=-6;i<=6;i++)box(oak,i*.42,.57,-2.4,.38,.91,.06);
 for(let y of [.16,.94])box(copper,0,y,-2.342,5.72,.054,.053);
 for(let i=-1;i<=1;i++)box(oak,0,1.12,-2.77+i*.32,5.82,.145,.319);
 for(let y of [.95,1.83,2.69]){
  box(oak,0,y,-5.06,5.5,.14,.54);
  for(let i=-7;i<=7;i++){
   const h=y+.07,k=.34+.16*cos(i*4+y)**2;
   form(room,'Flask',[paint(0x354232,.48),paint(0x904020,.33),copper][(i+9)%3],
    [[h+k,.05,.05,-5,i*.349],[h+k*.7,.048,.05,-5,i*.349],[h+k*.57,.108,.11,-5,i*.349],[h,.112,.11,-5,i*.349]],9)
  }
 }
 for(let side of [-1,1]){
  candle(side*1.23,1.2,-2.74);candle(side*2.24,1.2,-2.89);
  mug(room,side*1.86,1.2,-2.68)
 }
 mug(room,.05,1.2,-2.88,false);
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
 const stream=joint(null,'Pour'),foam=joint(null,'Froth');
 oval3(stream,'Ale',ale,0,0,0,.016,.5,.016,9,5);
 oval3(foam,'Foam',cream,0,0,0,.09,.021,.09);
 // Carved ram horns over the drinks shelf.
 box(walnut,0,3.48,-5.23,2.56,.88,.12);
 for(let sign of [-1,1]){
  const curl=Array.from({length:20},(_,i)=>{let a=i*.319,r=.375-.013*i;return [sign*(.42-r*cos(a)),3.45+r*sin(a),-5.12]});
  sweepTree(room,'Ram horn',gold,curl,curl.map((_,i)=>.066-i*.0025),7);
  for(let x of [1,1.12])box(copper,sign*x,3.48,-5.13,.127,.127,.04).rotation.z=.78
 }
 const shell=bakeScenery(room);shell.updateMatrixWorld(true);
 const guests=patrons.map((o,i)=>{
  const r=villagerRig({portrait:i?11:10,tint:i?0x7f3645:0x30516e,role:'Merchant'});
  r.body.position.set(o.x,0,-o.s);r.body.rotation.y=o.angle;r.body.scale.setScalar(i?.97:.92);
  if(i)mug(r.arms[0].hand,.02,-.107,.113);
  return r
 });
 return {shell,lights,gates,jug,stream,foam,guests,regulars:pubRegulars.map(seatRegular)}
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
 const [target,pole,upper,lower,rest,rim]=pubIK;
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
 const b=arm.elbow.position.length(),f=arm.hand.position.length(),d=clamp(target.length(),.06,b+f-.00001);
 target.normalize();pole.set(-.68,-1,-.45);pole.addScaledVector(target,-pole.dot(target)).normalize();
 const run=(d*d+b*b-f*f)/(2*d);
 upper.copy(target).multiplyScalar(run).addScaledVector(pole,Math.sqrt(Math.max(0,b*b-run*run)));
 lower.copy(target).multiplyScalar(d).sub(upper);
 arm.shoulder.quaternion.setFromUnitVectors(rest.copy(arm.elbow.position).normalize(),upper.normalize());
 lower.applyQuaternion(arm.hand.quaternion.copy(arm.shoulder.quaternion).invert()).normalize();
 arm.elbow.quaternion.setFromUnitVectors(rest.copy(arm.hand.position).normalize(),lower);
 arm.hand.rotation.set(.18,0,.33)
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

function drawGates(room,t){
 const {gates,stream,foam,jug}=room;
 const f=t.pour?2.5-t.pour:0,lift=seaSmooth(f/.59)*(1-seaSmooth((f-1.88)/.62));
 const tilt=seaSmooth((f-.35)/.43)*(1-seaSmooth((f-1.68)/.36));
 gates.torso.rotation.x=.042+.12*lift+.015*sin(now*2);
 gates.head.rotation.y=clamp(t.x*.14,-.62,.62)*(1-lift);
 gates.head.rotation.x=.24*lift+.05*sin(now*(barkTime>0?8:2));
 if(globalThis.guardianChapter?.inPub){
  const cue=guardianChapter.cueIndex;
  if([136,137,145,146].includes(cue)){gates.head.rotation.x+=.29;gates.head.rotation.y=cue<145?-.27:.14}
  else if(t.barman)gates.head.rotation.x+=.065*t.barman+.028*sin(now*4.7)
 }
 const [arm,rest]=gates.arms;
 arm.shoulder.rotation.x=-.6-.84*lift;arm.elbow.rotation.x=-.66+.08*lift;
 rest.shoulder.rotation.x=-.72;rest.elbow.rotation.x=-.94;
 gates.body.updateMatrixWorld(true);
 drawTree(gates.body,true);
 jug.position.setFromMatrixPosition(arm.hand.matrixWorld);
 jug.position.x+=.085;jug.position.z+=.027;
 jug.rotation.z=-1.45*tilt;jug.updateMatrixWorld(true);drawTree(jug,true);
 const amount=t.served?1:seaSmooth((f-.69)/1.12);
 if(tilt>.67){
  const spout=pourStart.set(.036,.213,0).applyMatrix4(jug.matrixWorld);
  const end=pourEnd.set(.05,1.26+amount*.153,-2.88);
  stream.position.lerpVectors(spout,end,.5);
  stream.scale.set(1,spout.distanceTo(end),1);
  stream.quaternion.setFromUnitVectors(pourUp,spout.sub(end).normalize());
  stream.updateMatrixWorld(true);drawTree(stream,true)
 }
 if(amount>0&&(t.served||t.pour)){
  foam.position.set(.05,1.26+amount*.153,-2.88);foam.updateMatrixWorld(true);drawTree(foam,true)
 }
}
function paintInn(t,dt){
 const room=innSet??=buildInn();
 const focus=seaSmooth(t.focus||0);
 const ringShot=globalThis.guardianChapter?.inPub&&guardianChapter.cueIndex===146;
 const angle=ringShot?0:heading+Math.atan2(-sin(heading+.12),cos(heading+.12))*focus;
 U=cos(angle);V=sin(angle);
 const off=.83,originX=clamp(t.x+U*off,-7.9,7.9),originS=clamp(t.s-V*off,-4.75,4.75);
 let boom=2.86;
 if(Math.abs(V)>.001)boom=Math.min(boom,(7.93+originX*Math.sign(V))/Math.abs(V));
 if(Math.abs(U)>.001)boom=Math.min(boom,(4.85+originS*Math.sign(U))/Math.abs(U));
 // Keep the third-person camera on the guest side of the bar.
 if(U<-.001&&Math.abs(originX)<3.06)boom=Math.max(.08,Math.min(boom,(2.23-originS)/-U));
 viewX=(originX-boom*V)*(1-focus)+.21*focus;viewS=(originS-boom*U)*(1-focus)+1.72*focus;
 darkness=.14;cam={y:(1.67+.14*boom)*(1-focus)+1.68*focus,hz:H*(.39+.04*focus),fog:0x1c2833};
 if(ringShot){viewX=.14;viewS=1.72;cam.y=1.49;cam.hz=H*.32}
 if(gpu)gpu.begin(angle);
 else{depth.fill(0);pixels.fill(0xff152134);setHaze()}
 drawTree(room.shell);drawGates(room,t);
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
 if(focus<.15&&locationOf(t,viewTavern1).s>1.26)animateFigure(t,dt);
 if(globalThis.guardianChapter?.inPub)guardianFilm.counter(t,dt);
 presentWorld('pub');
 ctx.save();ctx.globalCompositeOperation='screen';
 for(let light of room.lights){
  const q=locationOf(light,viewTavern2);if(q.s<.67)continue;
  const f=F/q.s,x=W*.5+q.x*f,y=cam.hz+(cam.y-light.y)*f;
  const r=f*(.71+.059*sin(8*now+light.x+light.s));
  fireLayer({x,y,d:q.s},r,(d,sprite)=>{
   fireGlow(sprite,d,x,y,r,0xff922f,.39);
   fireGlow(sprite,d,x,y,f*.125,0xfff4a5,.9)
  })
 }
 if(gpu)gpu.flushFire?.();
 ctx.restore()
}
