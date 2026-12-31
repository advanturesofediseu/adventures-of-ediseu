// Riverfolk Hollow • The Price of a Crossing. Persist stable objectives, never a live rig or encounter.
function createRiverChapter({get,bridge,step,sequence,page,skip,near,park,grounded,bark,track,hour}){
 const at=(x,s)=>({x:1220+x,s:512+s}), P={bridge,ferry:at(-15,-18),bank:at(-4,-14),mint:at(0,12),smith:at(1.55,41.3),
  choice:at(-9,-16.9),deck:at(0,-36),yard:at(-10,-24),tow:at(-10,-18),oven:at(0,12),pool:at(-3.25,-7),horses:at(-15,-18)};
 const atTower=()=>({x:stages[1].x,s:stages[1].s-18});
 const titles={
  bridge:['Ride to the old bridge','მიდი ძველ ხიდთან'],ferry:['Find the Ferrywoman in Riverfolk Hollow','მდინარელთა სოფელში მებორნე იპოვე'],
  bank:['Take the ferry or ride the shallows','ბორნით ან ფონით გადადი'],
  mint:['Find Mzia by the common oven','იპოვე მზია საერთო თონესთან'],smith:['Reach Goga’s forge','მიდი გოგას სამჭედლოსთან'],
  choice:['Board the prison barge','ადი ტყვეების გემზე'],roof:['Follow Mzia over the roofs','მიჰყევი მზიას სახურავებზე'],
  fish:['Ride the millrace with the White Sturgeon','თეთრ ზუთხთან ერთად გაცურე წისქვილის არხში'],
  roofGuard:['Defeat the archers','დაამარცხე მშვილდოსნები'],deck:['Free the Riverfolk','გაათავისუფლე მდინარელები'],crossing:['Defend the crossing','დაიცავი გადასასვლელი'],
  yard:['Face the King’s Hound','შეებრძოლე მეფის მწევარს'],tow:['Bring the barge home','დააბრუნე გემი სოფელში'],
  pool:['Speak to the White Sturgeon','დაელაპარაკე თეთრ ზუთხს'],horses:['Meet Mzia at the ferry','შეხვდი მზიას ბორანთან'],
  spring:['Ride with Saba to the watchtower spring','საბასთან ერთად მიდი კოშკის წყაროსთან']};
 const state=()=>get()?.river, range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a);
 let enemy=null,cache={},travel=null,engaged=false;
 const names={EDISEU:'ედისეუ',SABA:'საბა','BADRI’S LIKENESS':'ბადრი',CAPTAIN:'კაპიტანი',MESSENGER:'მაცნე',FERRYWOMAN:'მებორნე',MZIA:'მზია',BUTA:'ბუტა',GOGA:'გოგა',DACHI:'დაჩი',IRIA:'ირია',CHILD:'ბავშვი',TSIRA:'ცირა',KOTE:'კოტე',NATIA:'ნათია',BEKA:'ბექა',FATHER:'მამა',LILE:'ლილე',GIRL:'გოგონა',GUARD:'მცველი',HUNTSMAN:'მონადირე',KING:'მეფე','KING, DISTANT':'მეფე','WHITE STURGEON':'თეთრი ზუთხი'};
 const subtitle=n=>riverLines[n]?.[opts.ka?2:1]||'';
 function role(n){const en=riverLines[n]?.[0]||'';return opts.ka?names[en]||en:en==='BADRI’S LIKENESS'?'BADRI':en==='KING, DISTANT'?'KING':en}
 function reset(){enemy=null;cache={};travel=null;engaged=false}
 function migrate(r){
  if(r.crossingVersion)return;
  const old=r.step;
  const map={disc:'ferry',fit:'ferry',fork:'ferry',mint:'mint',smith:'mint',wax:'smith',gate:'choice',wheel:'choice',grate:'choice',rope:'choice',cut:'choice',lock:'choice',floats:'choice',raise:'choice',battle:'choice',copper:'tow',return:'tow',horses:'pool',align:'pool'};
  if(old==='mint'&&r.told)r.told=false;
  r.step=r.complete?'done':map[old]||old||'bridge';r.away=false;r.crossingVersion=1;
  if(['choice','tow','pool','done'].includes(r.step)){r.metGoga=true;r.told=true}
  if(['tow','pool','done'].includes(r.step)){r.rescued=r.silent=true;r.evacuated=false}
  if(r.complete)r.home=true;
  for(const key of ['pin','wax','fitted','gate','open','lock','cut','floats','turn','mist','copper','sword','map','north'])delete r[key]
 }
 function load(){
  const q=get();q.step='river';q.met=true;q.river??={step:'bridge'};migrate(q.river)
 }
 function loaded(){
  const r=state();if(saba)saba.wait=false;
  if(['roofGuard','deck','crossing','yard'].includes(r.step))battle(r.step);
  else if(['roof','fish'].includes(r.step))startTravel(r.step)
 }
 function next(s){state().step=s;step('river');aim()}
 function scene(ids,to,fn){
  player.speed=0;sequence(ids,()=>{if(fn)fn();if(to)next(to);else if(!combat&&!travel)checkpoint()})
 }
 function goal(){const s=state().step;return enemy||travel?.goal||(s==='spring'?atTower():P[s==='crossing'||s==='roofGuard'?'deck':s])}
 const task=()=>L(...(titles[state().step]||titles.spring));
 function journal(){
  const r=state(),log=[L('The Price of a Crossing','გადასასვლელის ფასი')];
  if(r.step!=='bridge')log.push(L('Mzia’s brother made it across with dry boots.','მზიას ძმა გაღმა მშრალი ჩექმებით გავიდა.'));
  if(r.told)log.push(L('The Crown offered prisoners in exchange for me. A man with my father’s face called from the barge.','მეფე ჩემს სანაცვლოდ ტყვეებს გაუშვებდა. გემიდან მამაჩემის სახის მქონე კაცმა დამიძახა.'));
  if(r.path)log.push(r.path==='roof'?L('Mzia led us over the roofs.','მზიამ სახურავებზე გადაგვიყვანა.'):L('The White Sturgeon took me under the quay.','თეთრმა ზუთხმა ნავმისადგომის ქვეშ გამატარა.'));
  if(r.rescued)log.push(L('We broke the collar and freed the Hound.','საყელური გავტეხეთ და მწევარი გავათავისუფლეთ.'));
  if(r.spring)log.push(L('The upper road is bait. Look for Amirani beneath the watchtower.','ზედა გზა მახეა. ამირანი კოშკის ქვეშ უნდა ვეძებო.'));
  if(r.metGoga)log.push(...riverTales.journal(r));
  const jobs=riverfolk.journal();if(jobs)log.push(jobs);
  return '\n\n'+log.join('\n')
 }
 function relocate(p,angle=0){
  Object.assign(player,p,{angle,speed:0,attack:0,dodge:0,freshWater:false,swimming:false});
  if(saba)Object.assign(saba,p,{x:p.x+1.36,angle,speed:0,wait:false,shot:0,drawing:false})
 }
 function walk(){park();stopPartnerRide();if(saba)saba.wait=false}
 function ride(){
  for(const [a,h] of [[player,horseState],[saba,saba&&partnerHorse()]])if(a&&h){
   a.mounted=true;setTransition(h,null);Object.assign(h,{state:'ridden',x:a.x,s:a.s,angle:a.angle,speed:0,request:null})
  }
 }
 function complete(){
  const q=get(),r=q.river;
  r.complete=true;r.step='done';r.away=false;camp=1;
  if(saba)saba.wait=false;step('done');aim();announce(L('Find the spring below the watchtower','იპოვე წყარო საგუშაგო კოშკის ძირში'),5)
 }
 function arrival(boat){
  scene([boat?113:451,452],'mint',()=>{state().route=boat?'ferry':'bank';walk();relocate(P.bank);hour(10.5)})
 }
 function routes(){
  const take=path=>{skip();const r=state();r.path=path;walk();
   scene(path==='roof'?[455,368,369]:[456,370,371,372,373],null,()=>{next(path);startTravel(path)})
  };
  page(task(),L('Mzia has a way across the roofs. Buta is waiting by the millrace.','მზიამ სახურავებზე გადასასვლელი იცის. ბუტა წისქვილის არხთან გელოდება.'),[
   [L('Cross the roofs with Mzia','მზიას გაჰყევი სახურავებზე'),()=>take('roof')],
   [L('Swim with the White Sturgeon','გაცურე თეთრ ზუთხთან ერთად'),()=>take('fish')],
   [L('Stay in the Hollow','დარჩი სოფელში'),skip]])
 }
 function interaction(){
  const r=state(),s=r.step;
  if(combat||travel)return;
  if(s==='bank'&&near(P.ferry,3.1))return [L('Board the ferry','ადი ბორანზე'),()=>arrival(true)];
  if(!r.complete&&near(goal(),s==='bridge'?9:s==='ferry'?5:s==='spring'?9:3.05)){
   const actions={
    bridge:()=>{r.rodeIn=!!player.mounted;walk();scene([450,...range(300,313),...range(314,318)],'ferry',()=>{r.promise=true;ride()})},
    ferry:()=>scene(range(319,324),'bank'),bank:()=>arrival(false),
    mint:()=>scene([...range(325,340),453,...range(341,347),454,...range(348,355)],'smith',()=>{r.told=true;r.promise=false;hour(12)}),
    smith:()=>scene([...range(356,367),456],'choice',()=>{r.metGoga=true;hour(15)}),
    choice:routes,
    tow:()=>{r.towStarted=true;checkpoint();startTravel('tow')},
    pool:()=>scene(range(409,423),'horses',()=>{r.spring=true;hour(6.7)}),
    horses:()=>scene([424,425,426,427,428],'spring',()=>{ride();hour(7)}),
    spring:()=>scene([466,...range(429,432),467],null,complete)
   };
   if(actions[s])return [s==='bank'?L('Ride the shallows','გადი ფონით'):task(),actions[s]]
  }
  if(r.reward&&near(P.mint,3)&&satchel?.freeSlots>=2)return [L('Collect remedies','აიღე წამლები'),()=>{potions+=2;r.reward=false;checkpoint()}];
  if(r.route||r.metGoga){
   const option=riverTales.nearby(r);
   if(option)return [option.title,()=>riverTales.start(r,option,{scene,skip,page,hour})]
  }
 }
 function action(){
  if(!state()||player.eagle||player.flight||player.traverse||player.spirit||voyage||offshore||combat||travel)return false;
  const v=interaction();if(!v)return false;
  if(!['bridge','bank','ferry','tow','spring'].includes(state().step))walk();
  v[1]();return true
 }
 function tick(){
  if(combat||!grounded())return false;
  const s=state().step;
  if(s==='bridge'&&near(bridge,8)||s==='bank'&&near(P.bank,3.4)||s==='spring'&&near(goal(),8))return action();
  return false
 }
 // Traversals run on a short, local 3D course. World saves stay at the entry.
 function startTravel(kind){
  const tow=kind==='tow';
  travel={kind,x:0,d:0,speed:0,t:0,jump:0,goal:tow?P.oven:P.deck,horse:tow&&player.mounted,len:tow?36:kind==='roof'?34:45};
  player.attack=player.dodge=player.speed=0;heading=0;keys={};
  announce(task(),3)
 }
 function travelInput(k){
  if(!travel)return false;
  if(k==='KeyE'&&travel.kind!=='tow'){
   travel=null;guardianFilm.clear();keys={};state().path=null;next('choice');return true
  }
  if(k==='Space'&&travel.kind==='roof'&&!travel.jump)travel.jump=.68;
  return true
 }
 function travelTick(dt,draw,frameDt=dt){
  const b=travel,roof=b.kind==='roof',fish=b.kind==='fish';
  now+=dt;b.t+=dt;heading=0;
  const [dx,dz]=input(),speed=(sprintHeld()?1.32:1)*(fish?5.4:roof?4.1:b.horse?4.3:3.15);
  b.speed=dz*speed;
  b.x=clamp(b.x+dx*dt*(fish?4:3.8),-2.9,2.9);
  b.jump=Math.max(0,b.jump-dt);
  const prev=b.d;b.d=clamp(b.d+dt*b.speed,0,b.len);
  if(fish){
   for(const [z,x] of riverArt.piles){
    if(b.d>=z-.86&&b.d<z+.76&&Math.abs(b.x-x)<.99){
     b.d=Math.max(0,Math.min(prev,z-.87));b.x+=Math.sign(b.x-x||1)*dt*2.25;
     if(!b.bump){effect('fish-splash',.45);b.bump=.37}
    }
   }
   b.bump=Math.max(0,(b.bump||0)-dt)
  }
  if(roof){
   if(b.side){
    b.d=Math.max(b.loft-2,b.d);
    const climb=clamp((b.d-b.loft+2)/5,0,1);
    b.x=b.side*(4.68-3.72*climb);b.jump=0;
    if(climb===1){b.side=0;b.loft=0}
   }else if(!b.loft&&Math.abs(b.x)>(b.d>7.5&&b.d<11.5||b.d>20.5&&b.d<24.5?.93:2.16)&&!b.jump){b.side=Math.sign(b.x);b.loft=clamp(b.d,2,b.len-3.5);b.d=b.loft-2;b.x=b.side*4.68;effect('hp-wood0',.53)}
  }
  if(b.d>=b.len){
   travel=null;guardianFilm.clear();
   if(b.kind==='tow'){
    walk();relocate(P.oven);hour(20);
    scene([399,400,464,...range(401,408),...(state().path==='fish'?[433]:[])],'pool',()=>{state().home=true;state().lastHour=20})
   }else if(roof)beginBattle('roofGuard');
   else scene([457],null,()=>beginBattle('deck'));
   return
  }
  if(draw){
   guardianFilm.travel(b,frameDt);
   $('task').textContent=task();$('hint').textContent=(touch?L('Move forward','წადი წინ'):L('W / ↑  Move','W / ↑  წინ'))+
    (fish?L('  ·  Steer clear of posts','  ·  გვერდი აუარე ბოძებს'):roof?L('  ·  Space  Jump','  ·  Space  ახტომა'):'')+
    (b.kind==='tow'?'':L('  ·  E  Go back','  ·  E  დაბრუნება'));
   if(touch)$('boatAction').textContent=b.kind==='tow'?L('Tow','გაბმა'):L('Go back','დაბრუნება')
  }
 }
 function bounds(a){
  if(!engaged||!(a===player||a.levy||a===saba))return false;
  const yard=state().step==='yard',p=yard?P.yard:P.deck;
  const w=yard?6.35:2.64,h=yard?6.8:5.48;
  a.x=clamp(a.x,p.x-w,p.x+w);a.s=clamp(a.s,p.s-h,p.s+h);return true
 }
 function beginBattle(kind){
  walk();const yard=kind==='yard',p=yard?P.yard:P.deck;
  relocate({x:p.x,s:p.s-(yard?4.4:3.8)});
  if(yard)hour(18.4);
  next(kind);battle(kind)
 }
 function battle(kind){
  walk();engaged=true;
  const yard=kind==='yard',p=yard?P.yard:P.deck;
  if(!near(p,7))relocate({x:p.x,s:p.s-4});
  bounds(player);
  if(saba)Object.assign(saba,p,{x:p.x-2.2,s:p.s-4.8,wait:true,drawing:true,shot:.6,mounted:false});
  const foe=(x,s,hp)=>Object.assign(actor('raider'),{levy:true,x:p.x+x,s:p.s+s,angle:pi,wind:0,stunned:0,cooldown:1+.23*x,hp,max:hp});
  if(yard){
   enemy=Object.assign(foe(0,3,380),{hound:true,boss:true,keeper:true,round:1,cycle:0,clock:0,mode:'seek',stunned:0,cover:state().path});
   enemies=[enemy];effect('bear-growl',.66,1.26)
  }else{
   const archers=kind==='roofGuard'||kind==='deck'&&state().path==='fish';
   enemies=[foe(-1.6,1.9,archers?50:83),foe(1.65,3.85,archers?50:83)];
   for(const a of enemies){a.archer=archers;a.shield=kind==='deck'&&!archers}
   if(archers&&kind==='deck'){enemies[0].hp=0;effect('sword-point',.57)}
  }
  combat=true;player.dodge=player.attack=0;player.stamina=100;aim();soundMix()
 }
 function support(dt){
  if(!engaged||!saba)return;
  const target=nearest();if(!target)return;
  const p=state().step==='yard'?P.yard:P.deck;
  Object.assign(saba,{x:p.x-(enemy?5:2.65),s:p.s-(enemy?5:4.8),speed:0,wait:true});
  face(saba,target.x-saba.x,target.s-saba.s,dt);saba.shot-=dt;saba.drawing=saba.shot<.7;
  if(saba.shot<=0){
   shot=arrowShot;shot.life=.26;shot.target=target;effect('sword-cut',.28,1.65);
   if(enemy?.shade&&enemy.saved===true)shot.target=enemy.shade;
   if(!enemy)target.hp=Math.max(1,target.hp-13);
   saba.shot=3.8
  }
 }
 function arrow(a,dt){
  if(!a.archer)return false;
  a.cooldown-=dt;a.stunned=Math.max(0,a.stunned-dt);face(a,player.x-a.x,player.s-a.s,dt);
  a.speed=0;a.drawing=a.cooldown<.75;a.shot=Math.max(0,a.cooldown);
  if(a.cooldown<=0){
   a.cooldown=3.2;a.aim={x:player.x,s:player.s};a.fly=.44;effect('sword-cut',.35,1.56)
  }
  if(a.fly>0&&(a.fly-=dt)<=0&&distance(player,a.aim)<1.13&&!player.dodge)enemyHit(a,1);
  return true
 }
 function cleanup(){
  if(saba)Object.assign(saba,{wait:false,drawing:false,shot:0,speed:0});
  enemy=null;engaged=false;combat=false;enemies=[];shot=null;player.attack=0;player.stamina=100;
  player.hp=Math.min(100,player.hp+18);soundMix()
 }
 function won(){
  if(!engaged||enemies.some(e=>e.hp>0))return;
  const s=state().step;cleanup();
  if(s==='roofGuard')return scene([458],null,()=>beginBattle('deck'));
  if(s==='deck')return scene([374,375,459,...range(376,383)],null,()=>{state().evacuated=true;beginBattle('crossing')});
  if(s==='crossing')return scene([384,460,385,386,461],null,()=>beginBattle('yard'));
  if(s==='yard'){
   const r=state();r.silent=r.rescued=true;r.evacuated=false;
   scene([462,391,392,463,...range(393,398)],'tow',()=>{hour(19);relocate(at(-10,-22))})
  }
 }
 function fight(g,dt,contact){
  if(g!==enemy)return;
  g.clock+=dt;g.stunned=Math.max(0,g.stunned-dt);
  const d=distance(player,g),t=g.clock;
  const mode=m=>{g.clock=0;g.mode=m;g.hit=false;g.speed=0};
  function rush(a,v){
   const dist=Math.max(distance(a,player),.1);
   a.dx=(player.x-a.x)/dist*v;a.ds=(player.s-a.s)/dist*v;
   a.angle=Math.atan2(-a.dx,a.ds)
  }
  function harm(radius){
   if(g.hit||d>radius||player.dodge)return;
   g.hit=true;enemyHit(g,d);shake=.105
  }
  if(contact&&!g.hurt&&d<(player.unarmed?2.74:3.49)){
   player.struck=true;g.hp=Math.max(0,g.hp-(player.unarmed?22:36)-(g.mode==='rest'?12:0));g.hurt=.24;
   if(player.unarmed)fistSound(true);else{effect('sword-mail',.64);sparksAt(g)}
   if(!g.hp)return;
   if(g.round<3&&g.hp<=g.max*(3-g.round)/3){
    g.round++;g.shade=null;mode('rest');
    if(g.round===2)sequence([387,388],()=>{mode('seek');aim()});
    else sequence([468,389,390],()=>{mode('seek');aim()});
    return
   }
  }
  if(g.shade){
   const b=g.shade;b.t+=dt;
   if(b.t>.64){
    b.x+=b.dx*dt;b.s+=b.ds*dt;
    if(contact&&distance(b,player)<3.15){effect('sword-cut',.5);g.shade=null}
    else if(distance(b,player)<1.21&&!player.dodge){enemyHit(g,1.35);g.shade=null}
   }
   if(b.t>2.24||distance(b,P.yard)>10)g.shade=null
  }
  if(player.hp<=0||g.stunned>0)return;
  if(g.mode==='seek'){
   face(g,player.x-g.x,player.s-g.s,dt);
   if(t>.44){
    if(g.round===2){
     const side=player.x>P.yard.x?-1:1;
     const b=g.shade={x:P.yard.x+side*5.8,s:clamp(player.s+1,P.yard.s-5,P.yard.s+5),t:0};rush(b,8.4);
     effect('sword-cut',.58,.56);
     if(!g.saved){g.saved=true;if(saba)saba.shot=.35}
    }
    mode('crouch');effect('bear-growl',.44,1.5)
   }
  }else if(g.mode==='crouch'){
   face(g,player.x-g.x,player.s-g.s,dt);
   if(g.saved===true&&t>.41){
    g.saved=2;g.shade=null;
    announce(L('Saba stopped the shadow','საბამ ჩრდილი შეაჩერა'),1.9)
   }else if(g.saved===2&&g.shade&&t>.38){
    g.saved=3;
    if(g.cover==='fish'){
     effect('fish-splash',.8);g.wash=2.1;
     announce(L('The Sturgeon exposes the shadow','ზუთხმა ჩრდილი გამოაჩინა'),2.3)
    }else{
     g.sun=2.1;g.shade=null;effect('hp-wood1',.62);
     announce(L('Natia lets the sunlight in','ნათიამ მზის შუქი შემოუშვა'),2.3)
    }
   }
   if(t>(g.round===3?.5:.94)){rush(g,g.round===2?11:9.4);mode('charge')}
  }else if(g.mode==='charge'){
   g.x+=g.dx*dt;g.s+=g.ds*dt;g.speed=9;bounds(g);
   harm(2.04);
   const fence=Math.abs(g.x-P.yard.x)>6.27||Math.abs(g.s-P.yard.s)>6.73;
   if(fence){effect('hp-wood1',.74);sparksAt(g);shake=.064;mode('rest')}
   else if(t>.99||d<1.5||g.hit){g.cycle++;g.bites=0;mode(g.round===3?'bite':'rest')}
  }else if(g.mode==='bite'||g.mode==='sweep'){
   face(g,player.x-g.x,player.s-g.s,dt);
   if(t>.38)harm(g.mode==='bite'?2.32:3.46);
   if(t>.68)mode(g.mode==='bite'?(++g.bites<2?'bite':'sweep'):'rest')
  }else if(t>1.12)mode('seek');
  if(g.sun)g.sun=Math.max(0,g.sun-dt);
  if(g.wash)g.wash=Math.max(0,g.wash-dt)
 }
 function hud(){
  if(!state()||player.tavern||player.eagle||offshore||voyage||travel||combat&&!engaged)return;
  const r=state();
  if(engaged){
   $('enemyName').textContent=enemy?L('The King’s Hound','მეფის მწევარი'):task();
   if(enemy)$('hint').textContent=enemy.mode==='rest'?L('Strike the collar','დაარტყი საყელურს'):enemy.mode==='crouch'?L('Dodge the charge','აიცილე შეტევა'):enemy.round===3?L('Guard the bites · Dodge the sweep','მოიგერიე კბენა · აიცილე დარტყმა'):L('Guard or dodge','დაიცავი თავი ან აიცილე');
   return
  }
  if((r.metGoga||r.route)&&near(P.bank,92))riverTales.hud(r);
  const it=interaction();
  if(it){$('hint').textContent=(touch?'':'E · ')+it[0];if(touch)$('boatAction').textContent=it[0]}
 }
 function draw(dt){
  const r=state();if(!r||travel)return;
  if(near(P.yard,114)){riverArt.field(cache,P,r,enemy,dt);if(!engaged&&(r.route||r.metGoga))riverTales.render(cache,r)}
  if((r.step==='spring'||r.complete&&camp===1)&&near(atTower(),65))riverArt.spring(cache,stages[1])
 }
 function cue(a,ui){
  const n=a.i-200;
  a.transition=a.i===a.first;a.endFade=a.i===a.end;
  if(n>=450)a.duration=({450:4.4,453:4,457:3.8,461:3.5,464:4,466:5,467:7})[n]||2.85;
  else if(!riverLines[n])a.duration=n===113?7:3.4;
  else a.duration=Math.max(a.duration,subtitle(n).split(/\s+/).length/2.85+.72);
  const slate={450:L('Level 2<small>The Price of a Crossing</small>','დონე 2<small>გადასასვლელის ფასი</small>'),461:L('The King’s Hound','მეფის მწევარი'),467:L('The Lower Road<small>Level 2 complete</small>','ქვედა გზა<small>დონე 2 დასრულებულია</small>')}[n];
  if(slate){ui.slate.hidden=false;ui.slate.innerHTML=slate}
  if(n===450&&state().rodeIn)effect('saddle',.41);
  if([450,455,468,399].includes(n))effect('hp-wood1',.48);
  if([113,451,453,456,457,460,407,409].includes(n))effect('oar0',.58);
  if([325,464].includes(n))track('ambient','fx/hearth',.21,true);
  if([113,451,453,456,407,409,424].includes(n))track('ambient','fx/surf',.13,true);
  if([450,462,463].includes(n))track('breath','fx/breath',.29);
  if(n===383||n===390){track('metal','guardian/ravine-chain',.27);noise(.44,.16,140)}
  if([454,461].includes(n))effect('bear-growl',.44,1.27);
  if([459,462,463].includes(n))track('iron','guardian/ravine-chain',.64);
  if([331,340,346,424].includes(n))track('paper','guardian/paper',.42);
  if(n===464)track('door','guardian/door',.62)
 }
 function frame(a,ui){const n=a.i-200;if(riverLines[n])ui.speech.textContent=role(n)+'  ·  '+subtitle(n)}
 return {load,loaded,migrate,reset,task,goal,action,tick,draw,hud,inFight:()=>engaged,won,fight,role,subtitle,cue,frame,journal,points:P,
  bounds,arrow,support,travelInput,travelTick,get traveling(){return !!travel},get journey(){return travel}}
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
   action(-32,-9,'Collect the petitions','აიღე თხოვნები'),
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
 const available=(r,i)=>i===6?r.route&&(!r.told||phase(r,6)===1):i===7?r.rescued&&!r.home:r.metGoga;
 function entries(r){
  let list=[];
  for(let i=0;i<paths.length;i++){
   const n=phase(r,i),step=paths[i][n];
   if(available(r,i)&&step)list.push({i,n,p:step.p,title:L(step.en,step.ka),step})
  }
  if(r.home)for(const [day,x,s,en,ka,lines] of [
   [1,-4,-14,'When the water falls','როცა წყალი დაიკლებს',[263,264,265,266]],
   [3,-34,-15.15,'The road hearing','გზის გახსნის განხილვა',[434,435,436]],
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
   if(i>5||!r.metGoga)return;
   const n=phase(r,i),step=path[n],start=L(path[0].en,path[0].ka);
   log.push((n?step?'◇ ':'✓ ':'○ ')+start+(n&&step?' · '+L(step.en,step.ka):''))
  });
  if(r.ration)log.push(L('Travel bread · Restores stamina on foot when you tire.','საგზალი · დაღლისას ფეხით მოსიარულეს გამძლეობას უბრუნებს.'));
  if(r.boatName)log.push(L('Lile’s boat · ','ლილეს ნავი · ')+r.boatName);
  if(r.reader)log.push(r.reader==='elders'?L('Petitions · The elders','თხოვნები · უხუცესები'):L('Petitions · The captain','თხოვნები · კაპიტანი'));
  if(r.home)log.push(L('Mornings since the rescue · ','გადარჩენის შემდეგ გასული დღეები · ')+(r.days||0)+'/7');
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
    hour(7);if(r.home){r.lastHour=7;r.days=Math.min(7,(r.days||0)+1)}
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
  if(!r.home||!globalThis.timeManager)return;
  const h=timeManager.timeOfDay;
  if(((r.lastHour??h)+18)%24>=(h+18)%24+12)r.days=Math.min(7,(r.days||0)+1);
  r.lastHour=h
 }
 return {hud,elapsed,render,journal,nearby,start,entries,done,paths}
})();
