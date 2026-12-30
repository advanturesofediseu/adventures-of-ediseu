// Level 2. Persist decisions and tools, never a live boss, actor or clip.
function createRiverChapter({get,bridge,step,sequence,page,skip,near,park,grounded,landed,bark,track,hour,advance}){
 const at=(x,s)=>({x:1220+x,s:512+s}),fork={x:948,s:512+riverfolk.trail(-272)};
 const P={bridge,disc:bridge,fork,ferry:at(-15,-18),bank:at(-4,-14),mint:at(5.8,7.1),net:at(-2.65,5.68),smith:at(1.55,41.3),dachi:at(3.1,25.4),gate:at(-9,-16.9),wheel:at(-10,-19),rope:at(-10,-23),west:at(-14,-22),east:at(-6,-22),bell:at(-10,-25),copper:at(-10,-26.8),horses:at(-2,39)};
 const titles={
 bridge:['The Wounded Stranger · Return to the old bridge','დაჭრილი უცნობი · დაბრუნდი ძველ ხიდთან'],
 disc:['Examine the bronze disc','დაათვალიერე ბრინჯაოს ფირფიტა'],fit:['Fit the pieces','შეაერთე ნაწილები'],
 fork:['Follow Saba to the river road','გაჰყევი საბას მდინარის გზამდე'],ferry:['Find the ferry landing','იპოვე ბორნის ნავმისადგომი'],
 bank:['Board the ferry or follow the bank','ადი ბორანზე ან ნაპირს გაუყევი'],mint:['Find Mzia · Look for the hanging mint','იპოვე მზია · მოძებნე დაკიდებული პიტნა'],
 smith:['Red shutters · Knock twice quickly, once slowly','წითელი დარაბები · ორჯერ სწრაფად დააკაკუნე, ერთხელ ნელა'],
 wax:['Inspect the wax map · Take the iron pin','დაათვალიერე ცვილის რუკა და აიღე რკინის სოლი'],
 gate:['Open the service gate with the pin','სოლით გახსენი ჭიშკარი'],wheel:['Find a way to lift the bell · Inspect the wheel','ზარი ამოსწიე · შეამოწმე ბორბალი'],
 grate:['Pull the short handle','მოქაჩე მოკლე სახელური'],rope:['Face the rope · Signal Saba','თოკს მიუბრუნდი და საბას ანიშნე'],
 cut:['Cut the trembling rope with your sword','ხმლით გადაჭერი მოცახცახე თოკი'],
 lock:['Lock the grating with the short handle','მოკლე სახელურით დაამაგრე ცხაური'],
 floats:['Release the red floats','გაათავისუფლე წითელი ტივტივები'],raise:['Raise the bell','ამოსწიე ზარი'],
 copper:['The bell is silent. Recover the copper strip','ზარი დადუმდა. აიღე სპილენძის ფირფიტა'],
 return:['Take the copper to Goga','მიუტანე სპილენძი გოგას'],horses:['Meet Saba at the horses','შეხვდი საბას ცხენებთან'],
 align:['Turn the rubbing to match the river','მოარგე ნახატი მდინარის მოსახვევებს']};
 const dst={fit:'disc',wax:'smith',grate:'wheel',cut:'rope',lock:'wheel',raise:'wheel',return:'smith',align:'horses'};
 const state=()=>get()?.river, range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i), say=n=>bark(200+n);

 // Both dubs use the river voices. Captions always follow the UI language.
 const useKa=()=>opts.ka;
 const subtitle=n=>riverLines[n]?.[useKa(n)?2:1]||'';
 const role=n=>{
  const en=riverLines[n]?.[0]||'';
  if(en.includes('BELOW')||en.includes('INSIDE')||n===78)return L('Voice below','ხმა ქვემოდან');
  return useKa(n)?({EDISEU:'ედისეუ',SABA:'საბა',BADRI:'ბადრი',CAPTAIN:'კაპიტანი',MESSENGER:'მაცნე',FERRYWOMAN:'მებორნე',MZIA:'მზია',BUTA:'ბუტა',GOGA:'გოგა',DACHI:'დაჩი',IRIA:'ირია',CHILD:'ბავშვი',TSIRA:'ცირა',KOTE:'კოტე',NATIA:'ნათია',BEKA:'ბექა',FATHER:'მამა',LILE:'ლილე',GIRL:'გოგონა',GUARD:'მცველი'})[en]||'':en
 };
 let g,cache={},prompt;
 const closure=()=>L('By order of the court, close the northern road to carts and boats until the flood bell is heard again above water. Retain the grain allocation at the pass. Review at first thaw.','სამეფო ბრძანება. ჩაიკეტოს ჩრდილოეთის გზა ურმებისა და ნავებისთვის, სანამ ზარის ხმა კვლავ არ გაისმება წყლის ზემოთ. მარცვლეული უღელტეხილზე დარჩეს. გადაიხედოს პირველი დათბობისას.');
 function reset(){g=null;cache={};if(prompt)prompt.hidden=true}
 function load(){
  const q=get();q.step='river';q.met=true;q.river??={step:'bridge',floats:0,boot:0};
  if(q.river.step==='battle')q.river.step='raise'
 }
 function loaded(){if(state().step==='raise'&&saba)saba.wait=false}
 function next(s){state().step=s;step('river');aim()}
 function scene(ids,to,fn){player.speed=0;sequence(ids,()=>{if(fn)fn();if(to)next(to);else checkpoint()})}
 function goal(){
  const r=state(),s=r.step;
  if(g)return g;
  if(s==='floats')return r.floats&1?P.east:r.floats&2?P.west:distance(player,P.east)<distance(player,P.west)?P.east:P.west;
  return P[dst[s]||s]
 }
 const task=()=>g?L('The Drowned Bell','ჩაძირული ზარი'):L(...titles[state().step])+(state().step==='floats'?' '+(state().floats?1:0)+'/2':'');
 function journal(){
  const r=state();let log=[];
  if(r.promise)log.push(L('Tell Mzia he crossed with dry boots.','უთხარი მზიას, რომ მის ძმას ჩექმები არ დასველებია.'));
  if(r.fitted)log.push(L('Fitted medallion · Red shutters','მთლიანი მედალიონი · წითელი დარაბები'));
  if(r.north)log.push(r.away?L('Saba rode north to warn the valley.','საბა ჩრდილოეთით წავიდა ხეობის გასაფრთხილებლად.'):L('Saba returned from the north.','საბა ჩრდილოეთიდან დაბრუნდა.'));
  if(r.told)log.push(L('A pair of boots · ','წყვილი ჩექმა · ')+[L('Look in Buta’s creel','მოძებნე ბუტას გოდორში'),L('Return the boot to Mzia','დაუბრუნე ჩექმა მზიას'),r.reward?L('Collect two remedies','აიღე ორი წამალი'):L('Returned','დაბრუნებულია')][r.boot]);
  if(r.pin)log.push(L('Wax map · Goga’s iron pin','ცვილის რუკა · გოგას რკინის სოლი'));
  if(r.silent)log.push(L('The bell is silent.','ზარი დადუმდა.'));
  if(r.sword)log.push(L('Wooden sword · Copper map','ხის ხმალი · სპილენძის რუკა'));
  if(r.pin){log.push(L('The northern road has been closed for twelve winters. The pass is waiting for the flood bell.','ჩრდილოეთის გზა თორმეტი ზამთარია ჩაკეტილია. უღელტეხილზე ზარის ხმას ელიან.'));log.push(...riverTales.journal(r))}
  const jobs=riverfolk.journal();if(jobs)log.push(jobs);
  return '\n\n'+log.join('\n')
 }
 function reward(){
  const r=state();r.reward=(satchel?.freeSlots??2)<2;
  if(!r.reward)potions+=2;
  announce(r.reward?L('Make room for two remedies and return to Mzia.','გაათავისუფლე ორი ადგილი და დაბრუნდი მზიასთან.'):L('Two remedies','ორი წამალი'));checkpoint()
 }
 function complete(){
  const q=get(),r=q.river;r.complete=true;r.step='done';r.away=false;q.seals=1;q.chains=0;camp=1;
  if(saba){saba.wait=false;Object.assign(saba,at(-.26,39.8),{mounted:true,angle:pi,speed:0})}
  Object.assign(player,P.horses,{mounted:true,angle:pi,speed:0});
  for(const [a,h] of [[player,horseState],[saba,companionMount]])if(a&&h)Object.assign(h,{state:'ridden',x:a.x,s:a.s,angle:a.angle,speed:0});
  step('done');aim();announce(L('Follow the copper map to the watchtower','სპილენძის რუკით საგუშაგოსკენ წადი'),6)
 }
 function align(){
  let r=state();r.turn=((r.turn||0)+1)%4;
  if(r.turn===3)return depart();
  checkpoint();
  page(task(),L('The river turns east below the saddle.','უნაგირის ქვემოთ მდინარე აღმოსავლეთით უხვევს.')+'\n\n'+['↓','←','↑','→'][r.turn]+'    ∿     ∿    →',[[L('Align automatically','ავტომატურად მორგება'),()=>{skip();depart()}],[L('Rotate','შემოაბრუნე'),()=>{skip();align()}]])
 }
 function depart(){scene([132,103,104,105,209,210,211,133,134,106,135,136],null,complete)}
 function arrival(boat){
  scene([...(boat?[113]:[]),114,155,156,157,158,115,116],'mint',()=>{
   state().route=boat?'ferry':'bank';park();if(boat)Object.assign(player,P.bank);
   if(horseState)Object.assign(horseState,at(-15.6,-17.5),{state:'waiting',speed:0});hour(15.5)
  })
 }
 function interaction(){
  const r=state(),s=r.step;
  if(g)return [instruction(),signal];
  if(r.told&&near(P.net,3.25)&&!r.boot)return [L('Search Buta’s creel','შეამოწმე ბუტას გოდორი'),()=>scene([43,166],null,()=>r.boot=1)];
  if(r.told&&near(P.mint,3.25)){
   if(r.boot===1)return [L('Return the boot','დააბრუნე ჩექმა'),()=>scene([44,167],null,()=>{r.boot=2;reward()})];
   if(r.reward)return [L('Collect remedies','აიღე წამლები'),reward];
   if(r.sword&&!r.goodbye)return [L('Visit Mzia','მოინახულე მზია'),()=>scene([100,101,102,207,208,131],null,()=>r.goodbye=true)]
  }
  if(s==='wheel'&&!r.dachi&&near(P.dachi,3.6))return [L('Talk to Dachi','დაელაპარაკე დაჩის'),()=>scene([59,60,61,180,181,182],null,()=>r.dachi=true)];
  if(r.pin&&s!=='return'&&near(P.smith,1.95)&&!near(P.horses,2.4))return [L('Read the closure order','წაიკითხე ბრძანება'),()=>page(L('Order of the court','სამეფო ბრძანება'),closure(),[[L('Back','უკან'),skip]])];
  if(r.route||r.pin){
   const option=riverTales.nearby(r);
   // Keep the main interaction and the old notices reachable.
   if(option&&(r.complete||!near(goal(),3.15)))return [option.title,()=>riverTales.start(r,option,{scene,skip,page,hour})]
  }
  if(r.complete)return;
  if(s==='floats'){
   for(const [o,bit] of [[P.west,1],[P.east,2]])if(!(r.floats&bit)&&near(o,2.65))return [task(),()=>{
    r.floats|=bit;effect('fish-splash',.6);
    if(r.floats===3)scene([122,188,73,74,75,76],'raise',()=>r.evacuated=true);else checkpoint()
   }]
  }
  if(s==='bank'&&near(P.ferry,3.2))return [L('Board with horse','ცხენთან ერთად ადი'),()=>arrival(true)];
  if(!near(goal(),s==='fork'?7:s==='bridge'?9:s==='ferry'?5:3.15))return;
  const actions={
   bridge:()=>scene([107,0,1,2,3,4,5,108,6,7,8,147,109,271],'disc',()=>r.promise=true),
   disc:()=>scene([110],'fit'),fit:()=>scene([111,...range(9,14),112,15,16,17],'fork',()=>r.fitted=true),
   fork:()=>scene([...range(18,24),148,149,137],'ferry',()=>{r.north=r.away=true;hour(12)}),
   ferry:()=>scene([138,25,26,27,150,151,152,...range(28,32),153,154],'bank'),bank:()=>arrival(false),
   mint:()=>scene([...range(33,37),139,...range(38,42),162,163,164,165],'smith',()=>{r.told=true;r.promise=false;hour(16.7)}),
   smith:()=>scene([117,45,46,47,48,118,...range(49,55),168,169,140,56,57,58,170,272,...range(171,177)],'wax',()=>r.metGoga=true),
   wax:()=>scene([141,178,179],'gate',()=>r.pin=true),
   gate:()=>{r.gate=true;track('gate','guardian/chain',.6);next('wheel')},
   wheel:()=>page(task(),L('Short handle · Lift grating\nLong handle · Raise bell','მოკლე სახელური · აწიე ცხაური\nგრძელი სახელური · ამოსწიე ზარი'),[[L('Inspect the short handle','შეამოწმე მოკლე სახელური'),()=>{skip();next('grate')}]]),
   grate:()=>scene([119,62,120,...range(63,67),183,68,184,185,186],'rope',()=>{r.away=false;r.open=true;hour(18.5)}),
   rope:()=>{if(!facing(P.rope))return faceHint();scene([142,69,187],'cut',()=>r.mist=true)},
   lock:()=>{track('gate','guardian/chain',.64);r.lock=true;next('floats')},
   raise:()=>{park();checkpoint();page(task(),L('The landing is clear. Saba is ready.','ნავმისადგომი ცარიელია. საბა მზადაა.'),[[task(),()=>{skip();sequence([123,124],battle)}],[L('Leave','გასვლა'),skip]])},
   copper:()=>{track('metal','guardian/paper',.5);scene([191,192,193],'return',()=>r.copper=true)},
   return:()=>scene([194,195,87,88,89,196,197,143,...range(90,96),130,198,97,98,99,199,200,...range(201,205),273,206],'horses',()=>{r.sword=r.map=true;hour(20);r.lastHour=globalThis.timeManager?.timeOfDay??20;if(saba)Object.assign(saba,P.horses,{wait:true})}),
   horses:()=>scene([144],'align'),align
  };
  if(actions[s])return [s==='bank'?L('Walk onto the landing','ადი ნავმისადგომზე'):task(),actions[s]]
 }
 function action(){
  if(!state()||player.eagle||player.flight||player.traverse||player.spirit||voyage||offshore||combat&&!g)return false;
  let v=interaction();if(!v)return false;
  if(!g&&state().step!=='bank'&&state().step!=='fork'&&state().step!=='bridge'&&near(P.mint,66))park();
  v[1]();return true
 }
 function tick(dt){
  const r=state();
  if(grounded()&&(r.step==='bridge'&&near(bridge,8)||r.step==='bank'&&near(P.bank,3.4)))return action();
  if(r.step==='cut'&&near(P.rope,3.45)&&bladeBeat(player)&&facing(P.rope)){
   if(player.unarmed){player.struck=true;announce(L('Switch to your sword to cut the rope','თოკის გადასაჭრელად ხმალი გამოიყენე'),1.6);return false}
   player.struck=true;scene([121,70,71,145,72,146],'lock',()=>r.cut=true);return true
  }
 }
 const facing=o=>touch||distance(player,o)<1.1||((o.s-player.s)*cos(player.angle)-(o.x-player.x)*sin(player.angle))>.13*distance(player,o);
 function faceHint(){announce(L('Face the marked rope','მიუბრუნდი მონიშნულ თოკს'),1.5)}
 function stand(){
  if(!saba)return;
  Object.assign(saba,at(g.side*4.4-10,-17.3),{wait:false,drawing:g.ready,angle:pi,shot:g.ready?4.15:g.mist?.15:0,speed:0,stageY:2.31,mounted:false})
 }
 function cycle(){
  Object.assign(g,{clock:0,ready:false,mist:false,hitWave:false,called:false,hook:false,pinned:false,side:-g.side,miss:false})
 }
 function battle(){
  park();stopPartnerRide();
  for(const [i,h] of [horseState,companionMount].entries())if(h&&distance(h,P.rope)<13)Object.assign(h,at(-18-2.5*i,-18),{state:'waiting',request:null,speed:0});
  if(near(P.wheel,1.32))Object.assign(player,at(-8.75,-20.12));
  g=Object.assign(actor('raider'),P.bell,{keeper:true,boss:true,bellBoss:true,hp:4,max:4,angle:0,wind:0,stunned:0,side:1,round:0});
  enemies=[g];combat=true;player.dodge=player.attack=0;cycle();stand();aim();soundMix();say(77)
 }
 function instruction(){
  if(g.pinned)return L('Strike the trapped tongue','დაარტყი გაჭედილ ენას');
  if(g.mist)return g.hp===1?(g.hook?L('Drive the pin','ჩაარტყი სოლი'):L('Hook the cord to the winch','გამოაბი თოკი ჯალამბარს')):L('Cut the white strand','გადაჭერი თეთრი ძაფი');
  if(g.ready)return L('Signal Saba','ანიშნე საბას');
  return g.hp===1?L('Watch Saba’s raised hand','დააკვირდი საბას ხელს'):g.hp===2?L('Dodge or stand on bolted boards','აირიდე ან დადექი მოჭედილ ფიცრებზე'):L('Dodge or shelter behind a capstan','აირიდე ან ჯალამბარს ამოეფარე')
 }
 function signal(){
  if(g.pinned)return;
  if(g.hp===1&&g.mist){
   if(!g.hook){if(!near(P.wheel,3.35))return announce(L('Return to the winch','დაბრუნდი ჯალამბართან'));g.hook=true}
   else {g.pinned=true;track('pin','guardian/hammer',.78)}
   return
  }
  if(g.mist)return;
  if(!g.ready){
   if(!g.warned){say(g.hp<3?190:189);g.warned=true}
   if(g.hp<=2&&g.clock>1.15&&!g.miss){effect('fish-splash',.73);g.miss=true;g.side=-g.side;g.clock=1}
   return
  }
  if(!facing(g))return faceHint();
  g.ready=false;g.mist=true;g.clock=0;g.shot=.34;effect('sword-cut',.55)
 }
 function cleanup(){
  if(saba){delete saba.stageY;saba.drawing=false;saba.shot=0;saba.wait=false}
  g=null;combat=false;enemies=[];player.attack=0;player.stamina=100;soundMix()
 }
 function fight(a,dt,contact){
  if(!g||g!==a)return;
  if(!near(P.rope,8.2)||player.freshWater){
   cleanup();next('raise');return
  }
  g.clock+=dt;g.shot=Math.max(0,(g.shot||0)-dt);
  const t=g.clock,final=g.hp===1,wave=g.hp===2;
  if(g.mist){
   if(contact&&(g.pinned||!final)&&near(g,player.unarmed?2.6:3.6)&&facing(g)){
    g.hp--;g.hurt=.35;shake=.1;if(player.unarmed)fistSound(true);else effect('sword-mail',.7);cycle();g.round=0;
    if(g.hp===2){g.rail=false;sequence([125,78,79,78],()=>{aim();cycle()})}
    if(g.hp===1){g.rail=true;sequence([126,127,80,81,82,128],()=>{aim();cycle()})}
    return
   }
   if(!g.pinned&&t>(final?8:5.7))cycle()
  }else{
   const start=final?2.1:wave?3.35:2.55;
   if((final||wave)&&!g.called&&t>.2){g.called=true;say(78)}
   if(!final&&!g.hitWave&&(wave?distance(player,g)<(t-1.1)*4.7:t>=1.8)){
    g.hitWave=true;const x=Math.abs(player.x-g.x);
    if(!player.dodge&&!player.immune&&!(wave?x>3.25:x>2.48&&player.s>g.s+2.6)){
     enemyHit(g,Math.min(4,distance(player,g)));if(mode!=='play')return
    }
    if(wave&&g.round>0)g.rail=true;shake=.07;effect('fish-splash',.57)
   }
   if(t>=start&&!g.ready){g.ready=true;if(final)say(83);stand()}
   if(t>start+(final?3.8:4.35)){g.round++;cycle()}
  }
  stand()
 }
 function won(){
  if(!g||g.hp>0)return;
  cleanup();state().silent=true;next('copper');scene([84,129,85,86],null)
 }
 function hud(){
  if(!state()||player.tavern||combat&&!g||player.eagle||offshore||voyage)return;
  const r=state(),it=interaction();
  if(r.step==='wheel'&&!r.dachi&&near(P.dachi,15))drawGoalMarker(P.dachi);
  if(r.told&&!r.boot&&near(P.net,14))drawGoalMarker(P.net);
  if((r.boot===1||r.reward||r.sword&&!r.goodbye)&&near(P.mint,17))drawGoalMarker(P.mint);
  if(r.step==='floats'&&!r.floats)drawGoalMarker(goal()===P.west?P.east:P.west);
  if(g){
   $('enemyName').textContent=task();
   if(!g.hitWave&&!g.mist&&!g.ready&&g.hp>1){
    const wave=g.hp===2,impact=wave?1.1+distance(player,g)/4.7:1.8;
    const left=Math.max(0,impact-g.clock);
    $('enemyName').textContent+=' · '+(wave?L('Wave','ტალღა'):L('Slam','დარტყმა'))+' '+left.toFixed(1);
   }
   if(g.ready&&saba){
    const b=project(saba,4.33),x=clamp(b.d>0?b.x:g.side>0?W*.11:W*.89,W*.11,W*.89),y=clamp(b.d>0?b.y:H*.35,H*.24,H*.65);
    ctx.save();ctx.translate(x,y);ctx.scale(H/540,H/540);
    ctx.lineWidth=3;ctx.strokeStyle='#fff6ba';ctx.fillStyle='#0b111be0';ctx.beginPath();ctx.arc(0,0,19,0,2*pi);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(-11,10);ctx.quadraticCurveTo(-11,-11,11,-10);ctx.lineTo(-11,10);ctx.moveTo(-6,-6);ctx.lineTo(8,8);ctx.stroke();ctx.restore()
   }
   if(g.hp===1&&g.mist&&!g.hook)drawGoalMarker(P.wheel)
  }
  if(!g&&(r.pin||r.route)&&near(P.bank,92))riverTales.hud(r);
  if(it){
   $('hint').textContent=(touch?'':g&&(g.pinned||g.mist&&g.hp>1)?'J · ':g&&!g.ready&&!g.mist?'':'E · ')+it[0];
   if(touch)$('boatAction').textContent=g?L('Signal','ნიშანი'):L('Use','ქმედება')
  }
 }
 function tap(e){
  const r=state();
  if(!r||!touch||!g&&r.step!=='rope'||g&&(!g.ready||g.mist))return false;
  const b=project(P.rope,.72);
  if(b.d<=0||Math.abs(e.clientX/innerWidth-b.x/W)>.32||Math.abs(e.clientY/innerHeight-b.y/H)>.24)return false;
  return action()
 }
 function draw(dt){
  const r=state();if(!r)return;
  if(near(P.rope,92)){riverArt.field(cache,P,r,g,dt);if(!g&&(r.route||r.pin))riverTales.render(cache,r)}
 }
 function cue(a,ui){
  const n=a.i-200;
  a.transition=a.i===a.first;a.endFade=(a.i===a.end&&n!==42)||n===106;
  if(n===272)a.duration=8.1;
  if(n===273)a.duration=6;
  if(n===271)a.duration=3.3;
  if(n===274)a.duration=4;
  if(n>=107&&n<147)a.duration=({107:3.3,113:9,114:5,115:3,116:4,123:4.8,124:3.3,126:4,129:5.8,130:4,131:4,133:5,134:4,135:2,136:4.6,137:4})[n]||2.5;
  const slate={116:L('The Riverfolk<small>Ancient Colchis</small>','მდინარელები<small>ძველი კოლხეთი</small>'),124:L('The Drowned Bell','ჩაძირული ზარი'),136:L('The Road to the Watchtower<small>Level 2 complete</small>','გზა საგუშაგოსკენ<small>დონე 2 დასრულებულია</small>')}[n];
  if(slate){ui.slate.hidden=false;ui.slate.innerHTML=slate}
  if(n===135)ui.el.style.setProperty('--veil','1');
  if([108,139].includes(n))track('cough','river/cough',.72);
  if(n===107)track('hoof','fx/hp-wood1',.44);
  if(n===129)track('escape','river/escape',.65);
  if(n===106)track('scrape','guardian/cloth',.33);
  if(n===135){a.duration=2;track('scrape',null)}
  if([119,123,126,146].includes(n))track('iron','guardian/chain',.62);
  if([112,120,142].includes(n))effect('sword-cut',.62);
  if([115,127,129,130].includes(n))track('strike','guardian/hammer',.47);
  if([113,138].includes(n))effect('oar0',.7);
  if(n===117||n===131)track('door','guardian/door',.6)
 }
 function frame(a,ui){
  const n=a.i-200;
  if(n===135)ui.el.style.setProperty('--veil','1');
  if(n===117||n===114||n===127){
   const times=n===114?[.18,.29]:n===127?[.08,.21,.8]:[.04,.19,.59];
   if(a.u>=times[a.mark]){track('knock','guardian/hammer',.5,false,n===117?1.3:.89);a.mark++}
  }
  if(n===129&&a.u>.66&&!a.mark){a.mark=1;effect('giggle',.78)}
  if(n===271&&a.u>.55&&!a.mark){effect('fish-splash',.51);a.mark++}
  if(n===272)ui.speech.textContent=closure();
  if(n===273){
   const beats=[.11,.24,.69,.92];if(a.u>=beats[a.mark]){track('tongue','guardian/hammer',a.mark===3?.23:.78,false,a.mark===3?1.7:.79);a.mark++}
  }
  if(riverLines[n])ui.speech.textContent=role(n)+'  ·  '+subtitle(n);
 }
 return {tap,load,loaded,reset,task,goal,action,tick,draw,hud,inFight:()=>!!g,won,fight,role,subtitle,cue,frame,journal,points:P}
}

// River stories use the chapter's persisted state, never the red-notice bitmasks.
// The six routes may overlap or be completed after leaving the chapter.
const riverTales=(()=>{
 const pt=(x,s)=>({x:x+1220,s:s+512});
 const action=(x,s,en,ka,lines=[],note)=>({p:pt(x,s),en,ka,lines,note});
 const paths=[
  [action(-3.4,4,'The Empty Net','ცარიელი ბადე',[212,213,214,215]),
   action(-18,12.1,'Clear the first screen','გაწმინდე პირველი ბადე'),
   action(-38.5,12.1,'Clear the mill screen','გაწმინდე წისქვილის ბადე'),
   action(-3.4,4,'Return Buta’s screen','ბუტას ბადე დაუბრუნე',[216,217])],
  [action(-6.8,27.7,'A Roof Before Rain','სახურავი წვიმამდე',[218,219,220]),
   action(-6.93,2.24,'Ask Beka for three shingles','ბექას სამი ყავარი სთხოვე',[221]),
   action(-3.3,34,'Carry the shingles upstairs','აიტანე ყავარი კიბეზე'),
   action(-6.8,27.7,'Overlap the shingles at the eaves','ყავარი კარნიზიდან დააგე',[222])],
  [action(0,12,'The Last Loaf','უკანასკნელი პური',[223,224,225]),
   action(-41,12,'Collect dough from the mill','წისქვილიდან ცომი წამოიღე'),
   action(0,12,'Bake at the common oven','გამოაცხვე საერთო ღუმელში'),
   action(-2.5,31,'Take hot bread upstairs','ცხელი პური ზემოთ აიტანე',[227])],
  [action(-32,-14,'Letters Never Delivered','მიუტანელი წერილები',[228,229,230]),
   action(-32,-9,'Match three petitions','შეუსაბამე სამი თხოვნა'),
   action(-32,-14,'Open the dispatch chest','გახსენი საფოსტო სკივრი',[231]),
   action(-32,-14,'Send the petitions','გააგზავნე თხოვნები',[232])],
  [action(-24.8,23,'A Child’s Treasure','ბავშვის განძი',[233,234,235]),
   action(-25,12,'Follow the blue wool','გაჰყევი ლურჯ ძაფს'),
   action(-18.6,-1.83,'Look under the second piling','შეამოწმე მეორე ბურჯი'),
   action(-8,-1.82,'Recover the little boat','ამოიღე პატარა ნავი'),
   action(-24.8,23,'Fit Lile’s mast','ლილეს ანძა დაუყენე',[236,237,238])],
  [action(-32,-18,'The Forgotten Ferry','მივიწყებული ბორანი',[239,240,241]),
   action(-31,.5,'Move firewood under the awning','შეშა გადახურულ ადგილას გადაიტანე'),
   action(-6.93,2.24,'Ask Beka to patch the seam','ბექას ნაკერის ამოვსება სთხოვე'),
   action(-15,-18,'Fit the cable shoe','დაამაგრე ბაგირის დამჭერი'),
   action(-32,-18,'Haul with the Ferrywoman','მებორნეს დაეხმარე',[242,243])],
  [action(-3.45,-8,'Tsira’s grapes','ცირას ყურძენი',[159,160,161]),
   action(0,16,'Give the girl half the firewood','შეშის ნახევარი გოგონას მიეცი')],
  [action(-6.3,-17.6,'Push the handcart','ურიკა მიაწექი')]
 ];
 const phase=(r,i)=>r.tales?.[i]||0;
 const done=(r,i)=>phase(r,i)>=paths[i].length;
 const available=(r,i)=>i===6?r.route&&(!r.told||phase(r,6)===1):i===7?r.copper&&!r.sword:r.pin;
 function entries(r){
  let list=[];
  for(let i=0;i<paths.length;i++){
   const n=phase(r,i),step=paths[i][n];
   if(available(r,i)&&step)list.push({i,n,p:step.p,title:L(step.en,step.ka),step})
  }
  if(r.sword)for(const [day,x,s,en,ka,lines] of [
   [1,-4,-14,'When the water falls','როცა წყალი დაიკლებს',[263,264,265,266]],
   [3,-34,-15.15,'The road hearing','გზის გახსნის განხილვა',[267,268,269]],
   [7,5.8,7.1,'The high window','მაღალი სარკმელი',[270]]]){
   if((r.days||0)>=day&&!r.visits?.[day]){list.push({day,p:pt(x,s),title:L(en,ka),lines});break}
  }
  if(done(r,1))list.push({rest:true,p:pt(-6.8,27.7),title:L('Rest until dawn','დაისვენე განთიადამდე')});
  if(done(r,5)&&r.silent)for(const dir of [0,1])list.push({cross:paths[5][dir?0:3].p,p:paths[5][dir?3:0].p,title:L('Take the freight ferry','გადადი სატვირთო ბორნით')});
  if(phase(r,4)===3)list.push({i:4,n:3,step:paths[4][3],p:pt(-3.4,4),title:L('Borrow Buta’s pole','ითხოვე ბუტას ჭოკი')});
  return list
 }
 function journal(r){
  let log=[];
  paths.forEach((path,i)=>{
   if(i>5||!r.pin)return;
   const n=phase(r,i),step=path[n],start=L(path[0].en,path[0].ka);
   log.push((n?step?'◇ ':'✓ ':'○ ')+start+(n&&step?' · '+L(step.en,step.ka):''))
  });
  if(r.ration)log.push(L('Travel bread · Restores stamina on foot when you tire.','საგზალი · დაღლისას ფეხით მოსიარულეს გამძლეობას უბრუნებს.'));
  if(r.boatName)log.push(L('Lile’s boat · ','ლილეს ნავი · ')+r.boatName);
  if(r.reader)log.push(r.reader==='elders'?L('Petitions · The elders','თხოვნები · უხუცესები'):L('Petitions · The captain','თხოვნები · კაპიტანი'));
  if(r.sword)log.push(L('Mornings since the bell · ','ზარის შემდეგ გასული დილები · ')+(r.days||0)+'/7');
  return log
 }
 function nearby(r){
  if(Math.abs(player.x-1220)>55||Math.abs(player.s-512)>60||player.freshWater||player.dive)return;
  let best,dist=1.65;
  for(const a of entries(r)){
   const d=distance(a.p,player);
   if(d<dist&&Math.abs(floorLevel(a.p.x,a.p.s)-floorLevel(player.x,player.s))<1.4){best=a;dist=d}
  }
  return best
 }
 const words=id=>riverLines[id][opts.ka?2:1];
 const names={KOTE:'კოტე',BUTA:'ბუტა',EDISEU:'ედისეუ',NATIA:'ნათია',BEKA:'ბექა',IRIA:'ირია',FATHER:'მამა',DACHI:'დაჩი',LILE:'ლილე',FERRYWOMAN:'მებორნე',TSIRA:'ცირა',GUARD:'მცველი',GIRL:'გოგონა',MZIA:'მზია'};
 function exchange(ids){return ids.map(n=>{const who=riverLines[n][0];return (opts.ka?names[who]||who:who)+' · '+words(n)}).join('\n\n')}
 function start(r,a,{scene,skip,page,hour}){
  const {i,n,step,title}=a;
  if(a.cross)return scene([113],null,()=>{Object.assign(player,a.cross,{speed:0});if(saba&&!saba.mounted)Object.assign(saba,a.cross,{s:a.cross.s+.65})});
  const accept=(label,fn)=>[label,()=>{skip();fn()}];
  if(a.rest)return page(title,L('Natia’s room is dry.','ნათიას ოთახში აღარ წვიმს.'),[accept(title,()=>{
   player.hp=100;player.stamina=100;
   if(!globalThis.timeManager?.locked){
    hour(7);if(r.sword){r.lastHour=7;r.days=Math.min(7,(r.days||0)+1)}
   }
   checkpoint()
  }),[L('Leave','გასვლა'),skip]]);
  if(a.day){
   let note=a.day===3?(r.reader==='elders'?L('The elders read the first name.','უხუცესები პირველ სახელს კითხულობენ.'):r.reader==='captain'?L('The captain reads the first name.','კაპიტანი პირველ სახელს კითხულობს.'):L('Dachi sets down the old receipt book.','დაჩი ძველ დავთარს დებს.')):'';
   if(a.day===7)note=[
    done(r,1)&&L('Natia’s mother teaches four apprentices in the dry room.','ნათიას დედა მშრალ ოთახში ოთხ შეგირდს ასწავლის.'),
    done(r,5)?L('The timber came by ferry.','ხე ბორნით მოიტანეს.'):L('Two workers haul timber up the slope.','ორ მუშას ხე ფერდობზე ააქვს.'),
    player.hollow?.done&8?L('Iria buys local flour.','ირია ადგილობრივ ფქვილს ყიდულობს.'):''
   ].filter(Boolean).join('\n');
   return scene(a.lines,null,()=>{(r.visits??={})[a.day]=true;if(note)announce(note,7)})
  }
  const commit=(reader)=>{
   if(reader)r.reader=reader;
   (r.tales??={})[i]=n+1;
   if(i===2&&n===1)r.bake=0;
   if(i===2&&n===2)r.flat=(r.bake||0)>90;
   const next=paths[i][n+1];
   if(next){r.tracking=i;announce(L(next.en,next.ka),4)}
   else{
    if(r.tracking===i)delete r.tracking;
    if(i===2){r.ration=true;player.stamina=100}
    if(i===4&&r.route==='ferry')r.boatName=horseState?.name||'Onyx';
    announce('✓ '+L(paths[i][0].en,paths[i][0].ka),4)
   }
   checkpoint()
  };
  const later=[L('Later','მოგვიანებით'),skip];
  if(i===3&&n===3)return page(title,exchange([232]),[accept(L('Give to the elders','გადაეცი უხუცესებს'),()=>commit('elders')),accept(L('Give to the captain','გადაეცი კაპიტანს'),()=>commit('captain')),later]);
  if(i===3&&n===1){
   function match(k){
    const marks=['Ⅰ','Ⅱ','Ⅲ'],answer=[1,2,0][k];
    page(title,L('Seal on the petition','თხოვნის ბეჭედი')+'  ·  '+marks[answer],marks.map((key,m)=>accept(key,()=>{if(m!==answer)return match(k);if(k===2)commit();else match(k+1)})).concat([later]))
   }
   return match(0)
  }
  if(i===0&&n===3)return page(title,L('Minnows twist in the mesh.','ბადეში ლიფსიტები ფრთხიალებენ.'),[accept(L('Open the net','გაშალე ბადე'),()=>scene([216,217],null,commit)),accept(L('Let Buta lift it','ბუტას ააწევინე'),()=>scene([216,217],null,commit)),later]);
  if(i===2&&n===2&&(r.bake||0)>90)return scene([226],null,commit);
  if(i===7)return scene([274],null,commit);
  if(!step.lines.length)return commit();
  if(n===0&&i<7)return page(title,exchange(step.lines),[accept(L('Help','დახმარება'),commit),later]);
  scene(step.lines,null,commit)
 }
 function hud(r){
  for(const a of entries(r)){
   const d=distance(player,a.p);
   if(a.i===r.tracking&&a.n&&d>8){drawGoalMarker(a.p);continue}
   if(d>12||d<1.2||a.cross||a.rest)continue;
   const m=project(a.p,1.73);
   if(m.d<=.25)continue;
   ctx.save();ctx.fillStyle='#a8f1ed';ctx.strokeStyle='#172126';ctx.font='bold '+Math.max(15,H*.029)+'px Georgia';ctx.textAlign='center';ctx.lineWidth=3;
   ctx.strokeText('◇',m.x,m.y);ctx.fillText('◇',m.x,m.y);ctx.restore()
  }
 }
 function render(c,r){riverArt.village(c,r,done,phase)}
 function elapsed(p,dt){
  const r=p?.guardian?.river;if(!r)return;
  if(r.ration&&!p.mounted&&p.stamina<25&&mode==='play'){
   r.ration=false;p.stamina=Math.min(100,p.stamina+45);announce(L('Travel bread · +45 stamina','საგზალი · +45 გამძლეობა'))
  }
  if(phase(r,2)===2)r.bake=(r.bake||0)+dt;
  if(!r.sword||!globalThis.timeManager)return;
  const h=timeManager.timeOfDay;
  if(((r.lastHour??h)+18)%24>=(h+18)%24+12)r.days=Math.min(7,(r.days||0)+1);
  r.lastHour=h
 }
 return {hud,elapsed,render,journal,nearby,start,entries,done,paths}
})();
