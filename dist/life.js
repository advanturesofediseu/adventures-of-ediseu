const viewLife0={}, viewLife1={}, viewLife2={}, viewLife3={}, viewLife4={};
// Independent living actors and mount state. Transitions advance in simulation time.
let companionMount=null,horseState=null,rideTransition=null,hoofClock=0,breathClock=0,worldAmbience=null,ambientKind='';
const soundPool={},effectCache=new Map(),playingEffects=new Set();
// Each voice plays every take once per shuffle. Exclude the last take
// when refilling, without consuming the world's seeded random sequence.
function soundTakes(prefix,count){
 const files=Array.from({length:count},(_,i)=>prefix+(i+1)),bag=[];
 let last;
 return {files,next(){
  if(!bag.length)bag.push(...files);
  const skip=bag.indexOf(last);
  let i=Math.floor(Math.random()*(bag.length-(skip>=0?1:0)));
  if(skip>=0&&i>=skip)i++;
  last=bag.splice(i,1)[0];
  return last
 }}
}
const horseVoices={
 whistle:soundTakes('ediseu-whistle-',6),
 neigh:soundTakes('horse-neigh-',6),
 snort:soundTakes('horse-snort-',2)
};
const horseVoiceFiles=Object.values(horseVoices).flatMap(v=>v.files);
function warmEffect(name){
 if(!ac||!opts.sound||effectCache.has(name)||typeof ac.decodeAudioData!=='function'||typeof fetch!=='function')return;
 effectCache.set(name,null);
 fetch('audio/fx/'+name+'.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b))
  .then(buffer=>effectCache.set(name,buffer)).catch(()=>{}) // Fall back to HTML audio.
}
function warmFooting(surface){
 for(let i=0;i<5;i++)warmEffect('hp-'+surface+i)
}
function quietEffects(){
 if(typeof catAudio!=='undefined')catAudio.mute();
 for(const src of playingEffects)src.stop();
 playingEffects.clear()
}
// Track ongoing calls as the listener moves, including the HTML audio fallback.
const positionalVoices=new Map();
function followSound(channel,source,write){
 if(!source)return;
 positionalVoices.set(channel,{source,write})
}
function updateVoices(){
 for(const [channel,v] of positionalVoices){
  if(channel.ended||channel.paused){positionalVoices.delete(channel);continue}
  const {at,range,level}=v.source;
  v.write(player.tavern?0:level*(opts.fxGain??1)*nearGain(at,range),soundPan(at))
 }
}
function nearGain(at,range){
 if(at===player)return 1;
 return 1-seaSmooth(Math.hypot(at.x-player.x,at.s-player.s,player.eagle?.height||0)/range)
}
function soundPan(at){
 const dx=at.x-player.x,ds=at.s-player.s;
 return .82*(dx*cos(heading)-ds*sin(heading))/Math.max(Math.hypot(dx,ds),2)
}
function localSound(at,name,level,range,rate=1,pan=0){
 if(at===player)return effect(name,level,rate,pan);
 const volume=level*nearGain(at,range);
 if(volume<=0||player.tavern)return;
 return effect(name,volume,rate,soundPan(at),{at,level,range})
}
function effect(name,volume=.6,rate=1,pan=0,source=null){
 if(!opts.sound||!begun)return;
 volume*=opts.fxGain??1;
 // The player's call is centred. Positional companion calls keep their own voice.
 if(Object.hasOwn(horseVoices,name)&&!(name==='whistle'&&source)){
  if(volume<=0)return;
  name=horseVoices[name].next()
 }
 const clip=effectCache.get(name);
 if(clip&&ac?.state==='running'){
  const src=ac.createBufferSource(),gain=ac.createGain(),stereo=(pan||source)&&ac.createStereoPanner?.();
  src.buffer=clip;src.playbackRate.value=rate;gain.gain.value=clamp(volume,0,1);
  src.connect(gain);if(typeof caverns!=='undefined')caverns.echo(gain);
  // Only gameplay impacts feed the rock reflection. Dialogue and music
  // stay on their existing buses. The tap naturally ends with its source.
  if(name.startsWith('hp-')&&player&&player.s>820&&player.s<976&&player.x<30&&ac.createDelay){
   const wall=player.s>867&&player.s<883&&Math.abs(player.x+166)<4;
   const tap=ac.createDelay(.3),echo=ac.createGain();
   tap.delayTime.value=wall?.062:.185;echo.gain.value=wall?.29:.11;
   gain.connect(tap);tap.connect(echo);echo.connect(ac.destination)
  }
  if(stereo){stereo.pan.value=clamp(pan,-1,1);gain.connect(stereo);stereo.connect(ac.destination)}
  else gain.connect(ac.destination);
  playingEffects.add(src);
  followSound(src,source,(v,p)=>{
   gain.gain.setTargetAtTime(v,ac.currentTime,.018);
   if(stereo)stereo.pan.setTargetAtTime(p,ac.currentTime,.018)
  });
  src.onended=()=>{positionalVoices.delete(src);playingEffects.delete(src);gain.disconnect();if(stereo)stereo.disconnect()};
  src.start();
  if(!name.startsWith('bear-')&&name!=='cat-purr')return;
  return ()=>{
   if(!playingEffects.has(src))return;
   positionalVoices.delete(src);gain.gain.setTargetAtTime(0,ac.currentTime,.035);src.stop(ac.currentTime+.15)
  }
 }
 let list=soundPool[name]??=[];
 if(!list.some(a=>a.paused||a.ended)&&list.length<3)list.push(new Audio('audio/fx/'+name+'.mp3'));
 let a=list.find(a=>a.paused||a.ended);if(!a)return;a.currentTime=0;a.volume=clamp(volume,0,1);a.playbackRate=rate;a.play().catch(()=>{});
 positionalVoices.delete(a);followSound(a,source,v=>{a.volume=clamp(v,0,1)});
 if(name.startsWith('bear-')||name==='cat-purr')return ()=>a.pause()
}
// Only nearby animals enter the mix. Pan against the camera, not the rider.
function wildlifeSound(b,name,level,range,rate=1){
 if(!begun||!opts.sound||player.tavern||document.hidden)return;
 if(player.urgeUntil>now)level*=.33;
 return localSound(b,name,level,range*.5,rate)
}
function stopAmbient(){if(worldAmbience){worldAmbience.pause();worldAmbience=null}ambientKind=''}
// Audible inland range in metres, including the beaches on the islands.
const surfRange=21;
function updateAmbient(){
 if(!begun||!opts.sound){stopAmbient();return}
 const {x,s}=player,shore=dryDistance(x,s);
 // Water at the falls spans s=369..371. River banks carry only a quiet wash.
 let stream=0;
 if(canyonWeight(s)>0||voyage){
  const h=player.eagle?.height||0;
  const falls=Math.hypot(x-riverX(370)-10,s-370,h);
  const river=Math.hypot(Math.max(0,Math.abs(x-riverX(s))-6),h);
  stream=Math.max(.44*(1-seaSmooth(falls/28)),.12*(1-seaSmooth(river/12))*canyonWeight(s))
 }
 const cascade=Math.min(Math.hypot(x-114,s-1017,player.eagle?.height||0),Math.hypot(x-698,s-940,player.eagle?.height||0));
 if(typeof wildlands!=='undefined'&&(wildlands.inValley(x,s)||wildlands.inGold(x,s)||x>321&&x<836&&s>1040&&s<=2128)){
  const bank=Math.max(0,wildlands.shore(x,s,x>1582));
  stream=Math.max(stream,.12*(1-seaSmooth(Math.hypot(bank,player.eagle?.height||0)/13)))
 }
 if(cascade<49)stream=.49*(1-seaSmooth(cascade/49));
 if(typeof caverns!=='undefined'&&!player.eagle&&caverns.at(x,s))stream=caverns.stream(x,s)*(opts.fxGain??1);
 const type=player.tavern?(opts.dub===2?'':'pub'):Math.abs(x+65)<9&&s>956&&s<974?'royal':
  cascade<49?'stream':winterMix(x,s)>.5?'snow':voyage?'stream':typeof kingPalace!=='undefined'&&kingPalace.inside(x,s)?'royal':shore<surfRange?'surf':
  stream>0?'stream':'';
 const volume=type==='stream'?stream:type==='surf'?.32*(1-seaSmooth(shore/surfRange)):.32;
 if(type===ambientKind){
  if((type==='surf'||type==='stream')&&worldAmbience&&worldAmbience.volume!==volume)worldAmbience.volume=volume;
  return
 }
 stopAmbient();ambientKind=type;soundMix();
 if(type&&type!=='royal'&&type!=='snow'){
  worldAmbience=new Audio('audio/fx/'+type+'.mp3');
  worldAmbience.loop=true;worldAmbience.volume=volume;worldAmbience.play().catch(()=>{})
 }
}
function resetLife(){
 if(typeof fieldWildlife!=='undefined')fieldWildlife.reset();
 if(typeof resetPolarLife==='function')resetPolarLife();
 if(typeof resetBirds==='function')resetBirds();
 createVisitors();planTradeRoutes();
 horseState={x:player.x+1.8*cos(player.angle),s:player.s-2,angle:player.angle,phase:0,speed:0,state:player.mounted?'ridden':'waiting',rig:null};
 if(!player.mounted&&inRoyalHall(player.x,player.s)){horseState.x=-336;horseState.s=118;horseState.angle=0}
 if(!player.mounted&&!inRoyalHall(player.x,player.s)&&(palaceGround(horseState.x,horseState.s)||!clearPoint(horseState.x,horseState.s,.7,obstaclesNear(player.x,player.s,6))))parkHorse(horseState,player);
 if(!player.mounted)hitchOutside(horseState,player,-1);
 if(!player.mounted&&inAudience(player.x,player.s))Object.assign(horseState,{x:-69,s:952,angle:0});
 snowTracks.length=0;trackIndex=0;companionMount=null;rideTransition=null;hoofClock=0;breathClock=3.5;stopAmbient();
 if(!folk.length){
 const people=[
 ['Giorgi','გიორგი',5,8,'Stable keeper','მეჯინიბე',touch?'Tap Ride beside your horse to mount, or from farther away to call it.':'Press E beside your horse to mount, or from farther away to call it.',touch?'ცხენთან შეეხე „ცხენს“ შესაჯდომად, შორიდან კი მის დასაძახებლად.':'ახლოს E ღილაკით ცხენზე შეჯდები, შორიდან კი დაუძახებ.'],
 ['Tamar','თამარი',-12,35,'Healer','მკურნალი','The old seals still hold a secret. Take a remedy for the journey.','ძველი ბეჭდები საიდუმლოს ინახავს. წამალი წაიღე.'],
 ['Lado','ლადო',18,65,'Watchman','გუშაგი','The watchtower road is dangerous. Keep your blade ready.','კოშკის გზა საშიშია. მზად იყავი.'],
 ['Davit','დავითი',-280,105,'Royal guard','სამეფო მცველი','Welcome to Gonio. Keep the peace within these walls.','კეთილი იყოს შენი მობრძანება გონიოში.'],
 ['Mariam','მარიამი',-338,98,'Merchant','ვაჭარი','The market is open. Take a remedy before the long journey.','ბაზარი ღიაა. წამალი წაიღე.'],
 ['Ilia','ილია',-323,119,'Court noble','დიდებული','Old stories tell of a prison beneath the mountains.','ძველი ამბები მთის ქვეშ საპყრობილეზე მოგვითხრობს.'],
 ['Nika','ნიკა',-330,121,'Royal guard','სამეფო მცველი','The path east leads into the forests of Colchis.','აღმოსავლეთის გზა კოლხეთის ტყეში მიდის.'],
 ['Sandro','სანდრო',106,405,'Guide','მეგზური','The canyon is deep. Follow the eastern ledge to the cave.','კანიონი ღრმაა. აღმოსავლეთ ბილიკს გაჰყევი.'],
 ['Gela','გელა',shoreX(344)+17,344,'Fisherman','მეთევზე','The sea carries strange voices when the mist comes in.','ნისლში ზღვა უცნაურ ხმებს გვაწვდის.'],
 ['Tea','თეა',shoreX(326)+24,326,'Fisher','მეთევზე','Safe travels, wanderer.','მშვიდობიანი მგზავრობა.']
 ];
 for(let i=0;i<people.length;i++){
 let [name,ka,x,s,role,roleKa,en,lineKa]=people[i];
 folk.push({...actor(name),civilian:true,ka,role,roleKa,en,lineKa,x,s,homeX:x,homeS:s,scale:.9+.10*sin(i*4),variant:i,gift:role==='Healer'||role==='Merchant'})
 }
 }
 if(!folk.some(a=>a.royal)){folk.push({...actor('King'),royal:true,civilian:true,ka:'მეფე',role:'King of Georgia',roleKa:'საქართველოს მეფე',en:'Guard the kingdom and restore the seals, Ediseu.',lineKa:'დაიცავი სამეფო და აღადგინე ბეჭდები, ედისეუ.',x:royalSeat.x,s:royalSeat.s,homeX:royalSeat.x,homeS:royalSeat.s,scale:1.02,variant:0,gift:false})}
 if(!folk.some(a=>a.north))for(let [name,ka,x,s,n,role,roleKa,en,lineKa] of [
 ['Lile','ლილე',-177,783,1,'Bell keeper','მეზარე','The little bell answers the great one. Listen after the last chime.','დიდ ზარს პატარა პასუხობს. ბოლო ხმას ყური დაუგდე.'],
 ['Beka','ბექა',-150,785,2,'Guard','მცველი','Run along the north roofs. Medicine is waiting on the last terrace.','ჩრდილოეთის სახურავებზე გაირბინე. ბოლო ტერასაზე წამალია.'],
 ['Mzia','მზია',-163,776,9,'Weaver','ფეიქარი','When the road disappears we hang red cloth above the snow.','როცა გზა იკარგება, თოვლს ზემოთ წითელ ქსოვილს ვკიდებთ.']
 ])folk.push({...actor(name),civilian:true,north:true,ka,role,roleKa,en,lineKa,x,s,homeX:x,homeS:s,scale:.96,variant:n});
 for(let a of folk)if(!a.placed){
  if(!a.royal)castCitizen(a,a.north?({1:13,2:9,9:10})[a.variant]:[0,10,12,1,13,5,2,3,7,11][a.variant]);
  let q=a.royal?null:safeSpot(a,.61,12);if(q)Object.assign(a,q,{homeX:q.x,homeS:q.s});
  a.placed=true;a.angle=pi;a.speech=a.north?null:20+(a.royal?10:a.variant)
 }
 if(typeof addGonioPeople==='function')addGonioPeople();
 if(typeof tsikhisdziri!=='undefined')tsikhisdziri.residents();
 if(typeof kingPalace!=='undefined'){kingPalace.guards();kingPalace.court()}
 if(typeof highroad!=='undefined')highroad.residents();
 if(typeof husbandry!=='undefined')husbandry.residents();
 if(typeof emerald!=='undefined')emerald.residents()
 for(const a of wild)a.joy=0;
 // Retain all seven antlered animals and the original fox territories.
 if(!wild.length)for(let i=0;i<62;i++){
 let s=304+i*13.1,x=pathX(s)+(i%2?1:-1)*(9+6*sin(i*7)**2);
 if(i>=22){
  const n=i>=52?((i-52)*3+.5):i-22;
  s=301+n*9.54+2*sin(n*4);
  x=pathX(s)+(i%2?1:-1)*(i>=52?40+4*sin(i):20+12*cos(n*3.7)**2)
 }
 const a={x,s,kind:i<22?i%3:i%2*2,phase:i*.81,speed:0,angle:i*2.399,rig:null};
 if(a.kind!==1&&!pointOpen(x,s,.48)){
  Object.assign(a,safeSpot(a,1.25,7))
 }
 a.homeX=a.x;a.homeS=a.s;wild.push(a)
 }
}
// Resuming indoors must not create a horse in the room or block the door.
function hitchOutside(h,p,side){
 if(typeof caverns!=='undefined'&&(caverns.at(p.x,p.s)||caverns.at(h.x,h.s))){
  const curb={x:157+side*1.84,s:p.s>430?451:409};
  Object.assign(h,safeSpot(curb,.78,1)||curb,{angle:p.s>430?pi:0});return true
 }
 const house=typeof highroad!=='undefined'&&(highroad.inside(p.x,p.s)||highroad.inside(h.x,h.s));
 if(house){
  const curb=highroad.place(house,side*2.5,7.5);
  Object.assign(h,safeSpot(curb,.83,2)||curb,{angle:house.yaw});return true
 }
 if(typeof kingPalace!=='undefined'&&kingPalace.inside(p.x,p.s)){
  Object.assign(h,kingPalace.at(side*7.5,9),{angle:Math.PI});return true
 }
 if(typeof riverTour!=="undefined"&&!p.mounted){
  const upper=distance(p,riverTour.start)<6,lower=distance(p,riverTour.exit)<5;
  if(upper||lower){
   const bank=upper?{x:103,s:985.6+side*2.1}:{x:131.5+side*1.22,s:318.34};
   Object.assign(h,safeSpot(bank,.78,2)||bank,{angle:side>0?pi:0});return true
  }
 }
 const lot=inCottage(p)||inCottage(h);
 if(!lot)return false;
 const curb=cottagePoint(lot,side*(lot.w/2-1.48),lot.d/2+3.71);
 const point=safeSpot(curb,1,2.3)||curb;
 Object.assign(h,point,{angle:side>0?pi:0});
 return true
}
function parkHorse(h,p){
 if(hitchOutside(h,p,h===companionMount?1:-1))return;
 let spots=[[-1,1],[1,1],[-1,-1],[1,-1]];
 for(let [k,j] of spots){
  let q={x:p.x+k*2.4*cos(heading)-j*3.3*sin(heading),s:p.s-k*2.4*sin(heading)-j*3.3*cos(heading)};
  let spot=safeSpot(q,.69,2);if(spot&&!palaceGround(spot.x,spot.s)){Object.assign(h,spot);return}
 }
}
function palaceGround(x,s){return typeof highroad!=="undefined"&&!!highroad.inside(x,s)||inRoyalHall(x,s)||inAudience(x,s)||typeof kingPalace!=='undefined'&&kingPalace.inside(x,s)}
function haltCall(h){
 if(!h||h.transition||h.state==='ridden')return;
 Object.assign(h,{state:'waiting',speed:0,dock:null,route:null,blocked:0,finalBearing:null,request:null})
}
function orderSabaWait(){
 const a=saba,h=partnerHorse();
 a.wait=!a.wait;a.path=null;a.routeTime=0;delete a.jumpCue;
 if(a.wait){
  a.whistle=0;h.request=null;
  if(!a.flight&&!h.transition){a.speed=0;haltCall(h)}
 }else if(!h.transition&&!a.flight&&a.mounted!==player.mounted)callPartner(player.mounted)
}
// Allow space for both the other rider and the other horse at the stirrup.
function flankClear(q,p){
 const other=p===player?saba:player,h=p===player?companionMount:horseState;
 if(other&&distance(q,other)<(other.mounted?1.26:.84))return false;
 if(h&&h.state!=='ridden'&&distance(q,h)<1.03)return false;
 for(let i=0;i<3;i++){
  const group=i===0?folk:i===1?visitors:crownPeople;
  for(let j=0;j<group.length;j++)if(distance(group[j],q)<.8)return false
 }
 return true
}
function setTransition(h,tr){
 h.transition=tr;if(h===horseState)rideTransition=tr
}
const nearbyMountRange=4;
function startMount(p,h,side){
 setTransition(h,{type:'on',time:0,hx:h.x,hs:h.s,dx:p.x-h.x,dz:p.s-h.s,side,startAngle:p.angle});
 h.state='mounting';p.mountBlend=0;p.speed=0;
 if(p===player)p.swordBlend=0;
 localSound(h,'saddle',p===player?.44:.21,9)
}
// A parked horse keeps its position and bearing. Approach the nearer
// stirrup, stepping around the muzzle or rump when arriving end-on.
function mountParked(p,h){
 const c=cos(h.angle),b=sin(h.angle),x=p.x-h.x,z=p.s-h.s;
 const lateral=x*c+z*b,along=z*c-x*b,near=lateral<0?-1:1;
 const level=floorLevel(h.x,h.s);
 if(inSnowHome(h)||inCottage(h)||palaceGround(h.x,h.s))return false;
 for(const side of [near,-near]){
  if(side!==near&&Math.abs(lateral)>.45&&Math.abs(along)<1.6)continue;
  const q={x:h.x+side*1.14*c,s:h.s+side*1.14*b};
  if(!flankClear(q,p)||!freeLine(h,q,.43)||palaceGround(q.x,q.s)||inCottage(q)||inSnowHome(q)||
     Math.abs(floorLevel(q.x,q.s)-level)>.65)continue;
  let corner=null;
  if((side*lateral<.86||side!==near)&&Math.abs(along)>.78){
   const offset=Math.sign(along)*Math.min(Math.abs(along),1.63);
   corner={x:q.x-b*offset,s:q.s+c*offset};
   if(!freeLine(p,corner,.43)||!flankClear(corner,p))continue
  }
  if(!freeLine(corner||p,q,.43))continue;
  h.speed=p.whistle=0;
  if(distance(p,q)<.19)startMount(p,h,side);
  else setTransition(h,{type:'walk',time:0,side,corner,q,pace:0});
  if(p===player)callPartner(true,true);
  return true
 }
 return false
}
function walkToMount(dt,p,h,tr){
 const target=tr.corner||tr.q,d=distance(p,target);
 if(tr.time>3.5||!flankClear(tr.q,p)){
  p.speed=0;setTransition(h,null);haltCall(h);
  if(p===player){callPartner(false);announce(L('Move beside the saddle','უნაგირს მიუახლოვდი'))}
  return
 }
 if(d<.04){
  if(tr.corner){tr.corner=null;p.speed=0}
  else startMount(p,h,tr.side);
  return
 }
 const dx=target.x-p.x,dz=target.s-p.s;
 const turn=steerYaw(p,Math.atan2(-dx,dz),dt*8);
 tr.pace=Math.min(tr.pace+dt*12,2.65,tr.corner?3:Math.sqrt(17*d));
 const step=Math.min(d,dt*tr.pace*clamp(cos(turn),0,1)),x=p.x,s=p.s;
 move(p,dx*step/d,dz*step/d);
 p.speed=Math.hypot(p.x-x,p.s-s)/dt
}
function whistleHorse(p=player,h=horseState,quiet=false){
 const main=p===player;
 if(!h||h.transition||p.flight)return;
 p.bank=0;
 function tell(...args){if(main)announce(...args)}

 if(combat){tell(L('Finish the fight first','ჯერ ბრძოლა დაასრულე'));return}

 if(!p.mounted&&typeof caverns!=='undefined'&&caverns.at(p.x,p.s)){tell(L('The horses wait outside','ცხენები გარეთ გელოდებიან'));return}
 if(!p.mounted&&(inRoyalHall(p.x,p.s)||inAudience(p.x,p.s))){tell(L('Call your horse outside the palace','ცხენს სასახლის გარეთ დაუძახე'));return}
 if(p.mounted){
  for(let side of [-1,1])for(let off of [0,-.52,.52]){
   let dx=cos(p.angle)*side*1.14-sin(p.angle)*off,dz=sin(p.angle)*side*1.14+cos(p.angle)*off,q={x:p.x+dx,s:p.s+dz};
   if(palaceGround(q.x,q.s)||!freeLine(p,q,.43)||!flankClear(q,p)||Math.abs(floorLevel(q.x,q.s)-floorLevel(p.x,p.s))>.65)continue;
   Object.assign(h,{x:p.x,s:p.s,angle:p.angle,state:'dismount',speed:0,phase:p.ridePhase||0});
   setTransition(h,{type:'off',time:0,hx:h.x,hs:h.s,dx,dz,side});p.mounted=false;p.mountBlend=1;if(main)p.swordBlend=1;p.mountSide=side;p.speed=0;localSound(p,'saddle',main?.42:.19,9);if(main)callPartner(false);return
  }
  tell(L('Move to level ground to dismount','ჩამოსასვლელად სწორ ადგილზე გადადი'));return
 }
 if(h.state==='coming'||h.state==='aligning'){tell(L('Your horse is coming','ცხენი მოდის'));return}
 if(distance(p,h)<=nearbyMountRange){
  if(p.attack>.08)return;
  if(!mountParked(p,h))tell(L('Move beside the saddle','უნაგირს მიუახლოვდი'));
  return
 }
 if(distance(p,h)>32||!walkRoute(h,p,.53)){
  for(let j=0;j<12;j++){
   let angle=heading+j*2.4,q=safeSpot({x:p.x-sin(angle)*12,s:p.s-cos(angle)*12},.75,2);
   if(q&&!palaceGround(q.x,q.s)&&walkRoute(q,p,.56)){Object.assign(h,q,{angle:-angle});break}
  }
 }
 Object.assign(h,{state:'coming',callTime:0,speed:0,dock:null,route:null,settling:false,retry:0,blocked:0,ridePhase:h.phase,saddleSpeed:0,lastHorseSpeed:0,contacts:null,finalBearing:null,travelTurn:0});
 h.quiet=quiet;
 if(!quiet){p.whistle=.85;localSound(p,'whistle',main?.65:.28,16,main?1:1.19)}
 // Both horses come together. Only the lead pair exchange calls.
 if(main)callPartner(true,true);
 tell(L('Your horse is coming','ცხენი მოდის'),2.4)
}
function dockHorse(h,p){
 let candidates=[];
 // Either flank can face along either direction of the trail. Prefer
 // a continuation of the approach direction over a 180 degree pivot.
 for(let side of [-1,1])for(let delta of [0,.58,-.58,1.57]){
  let a=p.angle+delta,x=p.x-cos(a)*side*1.15,s=p.s-sin(a)*side*1.15;
  let q={x,s,side,angle:a,rider:{x:p.x,s:p.s}};
  if(!freeLine(p,q,.54)||palaceGround(x,s)||Math.abs(floorLevel(x,s)-floorLevel(p.x,p.s))>.74||!flankClear(q,p))continue;
  let other=p===player?companionMount:horseState,friend=p===player?saba:player;
  let reserved=other?.dock||other;
  if(friend&&distance(friend,q)<1.34||reserved&&distance(reserved,q)<1.62)continue;
  let approach=distance(h,q)>.45?Math.atan2(h.x-x,s-h.s):h.angle;
  let dot=cos(a-approach);
  if(dot<0){q.angle+=pi;q.side=-side}
  q.cost=distance(h,q)+1.7*(1-Math.abs(dot))+.85*Math.abs(delta)+.6*(1-cos(approach-h.angle));candidates.push(q)
 }
 for(let q of candidates.sort((a,b)=>a.cost-b.cost)){
  let route=walkRoute(h,q,.65);
  if(route){
   // Pick the facing from the last segment, even after going round a corner.
   let last=route.at(-2)||h;
   if(distance(last,q)>.45&&cos(q.angle-Math.atan2(last.x-q.x,q.s-last.s))<0){q.angle+=pi;q.side*=-1}
   h.finalBearing=null;h.route=route;h.dock=q;h.state='coming';return true}
 }
 return false
}
function mountTick(dt,p=player,h=horseState){
 if(!h)return false;
 const main=p===player;
 if(h.state==='waiting'&&!p.mounted&&globalThis.currentWeather==='sandstorm'){
  h.speed=0;steerYaw(h,Math.atan2(windDirection.x,-windDirection.s),dt*1.42)
 }
 if((h.state==='coming'||h.state==='aligning')&&inCottage(p)){haltCall(h);p.whistle=0}
 p.whistle=Math.max(0,(p.whistle||0)-dt);
 if(combat){
  setTransition(h,null);delete p.mountBlend;delete p.stirrup;delete p.gettingOff;delete p.swordBlend;h.state='waiting';
  let threat=enemies.find(e=>e.hp>0&&distance(e,h)<5.8);
  if(threat){
   h.alarmed=now+1.1;if(!(h.alert>now)){localSound(h,'neigh',.25,16,1.12);h.alert=now+8}
   let e=steerYaw(h,Math.atan2(threat.x-h.x,h.s-threat.s),dt*2.7);
   if(Math.abs(e)<.65&&distance(h,p)<13){
    let q={x:h.x-sin(h.angle)*.83,s:h.s+cos(h.angle)*.83};
    if(freeLine(h,q,.63)){move(h,-sin(h.angle)*dt*2.6,cos(h.angle)*dt*2.6);h.speed=2.6;gaitSound(h,h.speed,dt,.19);h.phase=h.ridePhase;return false}
   }
  }
  h.speed=0;return false
 }
 if(h.transition){
  let tr=h.transition;tr.time+=dt;
  if(tr.type==='walk'){walkToMount(dt,p,h,tr);return true}
  const time=clamp(tr.time/1.28,0,1),q=time*time*(3-2*time);
  const progress=tr.type==='on'?time:1-time;
  // Keep the rider planted while guiding the blade into the belt. Mirror on exit.
  if(main)p.swordBlend=progress;
  // Lead with the near stirrup. The pelvis only crosses the saddle
  // once the rider's weight is clear of the ground.
  const u=tr.type==='on'?progress:1-time;
  const mix=main?seaSmooth((u-.18)/.69):seaSmooth(u),slide=seaSmooth((u-.34)/.49);
  p.mountBlend=mix;p.mountSide=tr.side;p.stirrup=u;p.gettingOff=tr.type==='off';
  if(!tr.step&&q>.29){tr.step=true;localSound(h,'saddle',main?.22:.1,9,tr.type==='on'?1.13:.92)}p.x=tr.hx+tr.dx*(1-slide);p.s=tr.hs+tr.dz*(1-slide);
  if(tr.startAngle!=null)p.angle=tr.startAngle+Math.atan2(sin(h.angle-tr.startAngle),cos(h.angle-tr.startAngle))*q;
  p.speed=0;
  if(tr.time>=1.28){
   p.mounted=tr.type==='on';if(p.mounted)p.angle=h.angle;delete p.mountBlend;delete p.stirrup;delete p.gettingOff;delete p.swordBlend;h.state=p.mounted?'ridden':'waiting';p.ridePhase=h.phase;
   p.reinBrake=false;p.gait=0;p.saddleSpeed=0;p.lastHorseSpeed=0;p.contacts=null;p.whistle=0;h.dock=null;h.route=null;h.speed=0;
   setTransition(h,null);if(main)checkpoint()
  }
  return true
 }
 if(p.mounted){h.x=p.x;h.s=p.s;h.angle=p.angle;h.state='ridden';return false}
 if(h.state!=='coming'&&h.state!=='aligning')return false;
 let was=h.callTime;h.callTime+=dt;
 if(p.roof||p.traverse||palaceGround(p.x,p.s)||h.callTime>26||h.retry>3){
  haltCall(h);if(main)announce(L('Call again on open ground','თავისუფალ ადგილზე დაუძახე'));return false
 }
 // Leave room for the longest call (1.12 s). The horse moves immediately
 // on its usual schedule, and cancelling the approach cancels its reply.
 const replyAt=main?1.18:.84;
 if(!h.quiet&&was<replyAt&&h.callTime>=replyAt)localSound(h,'neigh',main?.29:.17,main?38:16,main?.97:1.09);
 // Stop the rider for the last few strides. Replanning continuously against
 // held movement used to leave the horse parked behind the player.
 if(p.dodge>0||p.attack>.08){h.settling=false;h.dock=null;h.speed=0;return false}
 if(h.callTime<.42)return false;
 if(!h.settling&&(distance(p,h)<3.8||h.callTime>2.3||h.travelTurn>pi))h.settling=true;
 if(!h.dock||distance(p,h.dock.rider)>.48){
  if(!dockHorse(h,p)){h.speed=0;h.retry++;h.settling=true;return true}
 }
 let q=h.dock,t=h.route[0],d=distance(h,t),final=h.route.length===1;
 if(!final&&d<.14){h.route.shift();return h.settling}
 if(d>.075){
  let bearing=Math.atan2(h.x-t.x,t.s-h.s),u=final?clamp((1.35-d)*.83,0,1):0;
  if(final&&d<1.35)bearing=h.finalBearing??=bearing;
  let angle=bearing+u*Math.atan2(sin(q.angle-bearing),cos(q.angle-bearing));
  // Lock the final facing. A moving rider cannot swap sides in the last stride.
  let prior=h.angle,e=steerYaw(h,angle,dt*3.15);h.travelTurn+=Math.abs(h.angle-prior);
  let goal=Math.min(6.3,Math.sqrt(7*d))*Math.max(0,cos(e));
  h.speed+=clamp(goal-h.speed,-dt*8,dt*5);
  let a=h.x,b=h.s,step=Math.min(d,h.speed*dt);
  move(h,(t.x-a)*step/d,(t.s-b)*step/d);
  let speed=Math.hypot(h.x-a,h.s-b)/dt;
  h.blocked=speed<.08&&Math.abs(e)<.4?h.blocked+dt:0;
  if(h.blocked>.44){h.dock=null;h.retry++;h.blocked=0}
  gaitSound(h,speed,dt,main?.64:.34);h.phase=h.ridePhase||0;
 }else{
  h.state='aligning';h.speed=0;
  if(Math.abs(steerYaw(h,q.angle,dt*2.4))<.055&&p.speed<.18){
   startMount(p,h,q.side)
  }
 }
 return h.settling||!!h.transition
}
function terrainSound(a){
 if(a.s>=860&&a.s<=900&&Math.abs(a.x+196)<1.87&&pilgrimDeck(a.x,a.s)!=null)return a.s<880?'wood':'stone';
 if(a.s>815&&a.s<940&&a.x< -156&&a.x> -220&&pilgrimDistance(a.x,a.s)<1.84)return 'gravel';
 if(mireDepth(a.x,a.s)>14&&altitude(a.x,a.s)<marshLevel+.03)return 'water';
 if(crossings(a.s)<2.6&&Math.abs(a.x-riverX(a.s))<8)return a.s<200?'stone':'wood';
 if(Math.abs(a.x-riverX(a.s))<6&&crossings(a.s)>2.5)return 'water';
 if(fortWeight(a.x,a.s)>.8||canyonWeight(a.s)>.5&&Math.abs(a.x-riverX(a.s))<27)return 'stone';
 if(a.x<shoreX(a.s)+20)return 'gravel';
 if(polarPool(a.x,a.s)||typeof wildlands!=='undefined'&&wildlands.wet(a.x,a.s))return 'water';
 if(a.x>304&&a.s>1040&&a.x<1582)return 'gravel';
 if(winterMix(a.x,a.s)>.35)return 'snow';
 return shadeForest(a.s)>.5?'forest':'grass'
}
// Boots use a short heel impact and surface noise, never the hoof sample pool.
function bootStep(a,gain){
 if(!ac||!opts.sound||gain<.035)return;
 const surface=typeof caverns!=='undefined'&&caverns.at(a.x,a.s)?'stone':terrainSound(a),snow=surface==='snow',water=surface==='water';
 const hard=surface==='stone'||surface==='wood';
 tone((hard?120:88)+rand()*9,.088,.15*gain,'sine',hard?73:53,.006);
 noise(water?.26:snow?.18:hard?.071:.117,(water?.28:.13)*gain,water?2800:snow?1890:hard?1250:760)
}
// Use the same contact phase as horsePose. A trotting diagonal lands as
// one heavier beat. At a gallop the four contacts leave a suspension gap.
function gaitSound(a,speed,dt,volume=.7){
 const old=a.ridePhase||0,travel=speed*dt;
 const last=a.saddleSpeed??speed;
 // Smooth the gait, never the distance travelled. Braking to a halt
 // still plants the feet immediately.
 speed=a.saddleSpeed=speed<.45?speed:speed+(last-speed)*Math.exp(-dt*15);
 const gallop=gallopBlend(speed);
 if(travel<.45*dt){a.lastHorseSpeed=speed;return}
 const phase=old+2*pi*travel/horseStride(speed);
 let count=0,fore=false,side=0;
 a.contacts??=[-1,-1,-1,-1];
 for(let s of [-1,1])for(let front of [-1,1]){
  const slot=(s>0?2:0)+(front>0?1:0);
  const before=old+horseLegOffset(a.lastHorseSpeed||speed,s,front);
  const after=phase+horseLegOffset(speed,s,front);
  if(Math.floor(after/(2*pi))>Math.floor(before/(2*pi))&&now-a.contacts[slot]>.18){
   count++;fore||=front>0;side+=s;a.contacts[slot]=now
  }
 }
 if(count&&volume>.01){
  const terrain=terrainSound(a);
  if(!effectCache.has('hp-'+terrain+0))warmFooting(terrain);
  const n=((a.lastSample??0)+1+(rand()*4|0))%5;a.lastSample=n;
  // Leave room for the two tongue clicks even if the feet land with them.
  if(a.urgeUntil>now)volume*=1-.58*clamp((a.urgeUntil-now-.39)/.13,0,1);
  const weight=(fore?1:.81)*(count>1?1.13:1)*(.64+.1*clamp(speed/6,0,1)+.2*gallop);
  localSound(a,'hp-'+terrain+n,volume*weight,12,(fore?1:.94)+rand()*.071-.035,side*.105);
  if(fore&&now>(a.nextTack??0)){
   localSound(a,rand()<.5?'bridle':'saddle',volume*(.17+.065*gallop),8,.94+rand()*.13);
   a.nextTack=now+2.4+rand()*3.6
  }
 }
 a.ridePhase=phase;a.lastHorseSpeed=speed
}
function urgeHorse(p,dash){
 // Latch through coasting, jumps, low stamina and held controller triggers.
 if(!sprintHeld()){p.urging=false;return}
 if(!dash||!p.mounted||p.urging||p.flight||p.dodge||p.speed<.45)return;
 p.urging=true;
 if(now<(p.nextUrge||0)||!opts.sound||opts.dub===2)return;
 p.nextUrge=now+1.65;p.urgeUntil=now+.81;
 breathClock=Math.max(breathClock,1.35);
 effect('urge',.76)
}
const visibleFolk=[];
function nearbyFolk(){
 const visible=visibleFolk;visible.length=0;
 if(combat)return visible;
 const limit=gpu?9:5;
 for(let j=0;j<2;j++)for(const a of j?visitors:folk){
  const d=(a.x-player.x)**2+(a.s-player.s)**2;
  if(d>=26*26||!present(a)||!citizenReady(a))continue;
  if((a.s-viewS)*U+(a.x-viewX)*V<=.4)continue;
  let i=visible.length;
  if(i===limit&&d>=visible[i-1].viewRange2)continue;
  if(i===limit)i--;
  while(i>0&&visible[i-1].viewRange2>d){visible[i]=visible[i-1];i--}
  a.viewRange2=d;visible[i]=a
 }
 return visible
}
function talk(){
 if(!combat&&typeof woodYard!=='undefined'&&woodYard.greet())return;
 if(combat)return;
 let a=interlocutor();if(!a){announce(L('No one nearby','ახლოს არავინ არის'));return}
 a.talking=5;silence();if(!a.model&&!a.palaceWatch&&!a.highroad&&a.speech!=null)playLine(a.speech);
 // Resolve the quest beat before huntDialogue changes the objective.
 const dali=a.model==='Dali'&&!a.highlander;
 const beat=dali&&[0,15,31].includes(player.hunt)?player.hunt:1;
 let msg=a.model?huntDialogue(a):L(a.en,a.lineKa);
 if(dali&&typeof sideSpeech==='function')a.talking=Math.max(a.talking,sideSpeech('d'+beat));
 const label=L(a.name,a.ka)+' · '+L(a.role,a.roleKa);
 if(a.portrait==null)announce(label,2.5);else announce('',0);
 $('bark').textContent=msg;
 if(a.portrait!=null)portraitCaption($('bark'),a.portrait,label);
 $('bark').hidden=false;barkTime=Math.max(7,a.talking);
 if(a.gift&&!a.given){let gifts=storage.get(winterSlot?'winterGifts':'gifts',[]);const key=a.giftKey||a.name;if(!gifts.includes(key)){potions++;storage.set(winterSlot?'winterGifts':'gifts',[...gifts,key]);checkpoint()}a.given=true}
}
const schedules=[
 [[0,0],[2,-3],[4,1],[1,4]],[[0,0],[2,-1],[1,3],[-3,1]],[[0,0],[4,1],[0,5],[-3,4]],
 [[-3,1],[-3,9],[6,9],[6,1]],[[0,0],[3,2],[3,6],[-1,6]],[[0,-4],[-4,-5],[-2,-8]],
 [[3,-1],[4,-5],[-6,-5],[-6,-1]],[[0,0],[2,-2],[3,3]],[[0,0],[-3,3],[0,6]],[[0,0],[4,2],[2,6],[-2,4]]
];
// One list of live references per simulation step, shared by the three
// settlements. The extra four metres include the widest avoidance radius.
const localCrowd=[];
function gatherCrowd(){
 localCrowd.length=0;
 for(let i=0;i<3;i++){
 const group=i===0?folk:i===1?visitors:crownPeople;
 for(const b of group){
  if((b.x-player.x)**2+(b.s-player.s)**2>68*68)continue;
  if(group!==visitors||present(b))localCrowd.push(b)
 }}
 localCrowd.push(player);
 if(horseState&&!player.mounted)localCrowd.push(horseState);
 if(saba)localCrowd.push(saba);
 return localCrowd
}
function townStep(a,dt,crowd){
 const d2=(a.x-player.x)**2+(a.s-player.s)**2;
 if(d2>64*64){a.speed=0;return}
 const d=Math.sqrt(d2);
 if(d>29){a.sleep=(a.sleep||0)+dt;if(a.sleep<.18)return;dt=a.sleep;a.sleep=0}
 a.talking=Math.max(0,(a.talking||0)-dt);
 const personal=player.mounted?2.15:1.07,goal=player.angle;
 if(a.palaceWatch||a.tsikhisdziri&&!a.tour){a.speed=0;steerYaw(a,d<4?Math.atan2(a.x-player.x,player.s-a.s):pi,dt*2.05);return}
 if(a.royal){
  a.speed=0;a.angle=pi;
  const look=clamp(Math.atan2(player.x-a.x,Math.max(.55,a.s-player.s)),-.62,.62);
  a.gaze=((a.gaze||0)+(d<6?look:0)*dt*4)/(1+dt*4);
  return
 }
 if(a.talking>0||d>personal&&d<2.26&&!player.mounted&&player.speed<.55){
  a.speed=0;
  let angle=d<6?Math.atan2(a.x-player.x,player.s-a.s):pi;
  steerYaw(a,angle,dt*2.05);return
 }
 let n=a.variant,loop=a.tour||schedules[n],night=globalThis.isNight??(cos(now*.0046)<-.25);
 a.pause=Math.max(0,(a.pause||0)-dt);
 const guard=a.role.toLowerCase().includes('guard')||a.role==='Watchman',senior=n===5||n===7;
 if(!crowd)crowd=gatherCrowd();
 let avoidX=0,avoidS=0;
 for(let b of crowd){
  if(b===a)continue;
  let r=b===player?personal:b.mounted||b===horseState?1.9:1.02;
  const x=a.x-b.x,z=a.s-b.s,gap2=x*x+z*z;
  if(gap2>r*r)continue;
  const gap=Math.sqrt(gap2);
  let scale=(r-gap)*2.3/Math.max(.01,gap);avoidX+=(a.x-b.x)*scale;avoidS+=(a.s-b.s)*scale;
  if(gap<.01)avoidX+=.5
 }
 if(!a.path?.length&&!a.pause){
  a.index=night&&!guard?0:((a.index??n)+1)%loop.length;
  let [dx,ds]=loop[a.index],q=safeSpot({x:a.homeX+dx,s:a.homeS+ds},.56,2);
  if(q)a.path=walkRoute(a,q,.47);
  if(!a.path)a.pause=2
 }
 let t=a.path?.[0],dx=t?t.x-a.x:0,ds=t?t.s-a.s:0,r=Math.hypot(dx,ds);
 if(t&&r<.18){a.path.shift();if(!a.path.length)a.pause=guard?.52:1.3+.37*(n%6)}
 let v=t&&r>.15?Math.min(1,r*2.5):0;
 if(r>.01){dx=dx/r*v;ds=ds/r*v}
 dx+=avoidX;ds+=avoidS;
 let norm=Math.hypot(dx,ds),pace=guard?1.45:senior?.82:1.07+.1*(n%4);
 let error=norm>.07?steerYaw(a,Math.atan2(-dx,ds),dt*(guard?3.1:2.76)):0;
 let speed=pace*Math.min(1,norm)*Math.max(0,cos(error));
 let oldX=a.x,oldS=a.s;
 a.walk=(a.walk||0)+clamp(speed-(a.walk||0),-dt*4,dt*2.9);
 if(a.walk>.015)move(a,-sin(a.angle)*dt*a.walk,cos(a.angle)*dt*a.walk);
 let covered=Math.hypot(a.x-oldX,a.s-oldS);
 a.speed=covered/dt;a.odometer=(a.odometer||0)+covered;
 if(d<9&&Math.floor(a.odometer/.68)!==Math.floor((a.odometer-covered)/.68))bootStep(a,.24*(1-d/10));
 a.stall=t&&a.speed<.1&&Math.abs(error)<.5?(a.stall||0)+dt:0;
 if(a.stall>.75){a.path=null;a.pause=.34;a.stall=0}
}
function lifeTick(dt){
 if(typeof fieldWildlife!=='undefined')fieldWildlife.tick(dt);
 const crowd=gatherCrowd();
 leaveTracks(player);leaveTracks(saba);visitorTick(dt,crowd);crownTick(dt,crowd);tradeTick(dt);pastureTick(dt);
 if(player.mounted&&!player.flight&&!(player.landed>now)){
  if(player.speed<.45&&ac)warmFooting(terrainSound(player));
  gaitSound(player,player.speed,dt);
  const running=player.speed>7;
  if((breathClock-=dt*(running?1:.34))<=0){
   effect(running?(rand()<.5?'huff0':'huff1'):'snort',running?.32:.22,.91+.14*rand());
   breathClock=2.5+rand()*1.9
  }
 }
 if(typeof kingPalace!=='undefined')kingPalace.court();
 if(!combat)for(let a of folk){
  if((a.x-player.x)**2+(a.s-player.s)**2>110**2){
   a.distantTime=(a.distantTime||0)+dt;
   if(a.distantTime<.1)continue
  }
  if(a.fieldJob){husbandry.tick(a,a.distantTime||dt);a.distantTime=0;continue}
  townStep(a,a.distantTime||dt,crowd);a.distantTime=0
 }
 for(let a of wild){
 const d2=(a.x-player.x)**2+(a.s-player.s)**2;if(d2>42*42)continue;
 const refuge=globalThis.npcWeather?.units.get(a);
 if(refuge?.action==='trees'&&!a.joy){
  const q=refuge.goal,dx=q.x-a.x,ds=q.s-a.s,len=Math.hypot(dx,ds),step=Math.min(len,dt*2.8);
  if(len>.13&&refuge.state!=='HUDDLE'){
   const x=a.x,s=a.s;move(a,dx/len*step,ds/len*step);
   a.speed=step/(dt||1);a.stride=(a.stride||0)+step*9;
   steerYaw(a,Math.atan2(-dx,ds),dt*5);
   if(Math.hypot(a.x-x,a.s-s)<step*.05)npcWeather.arrive(refuge)
  }else{a.speed=0;npcWeather.arrive(refuge)}
  continue
 }
 if(typeof isForestFox==='function'&&isForestFox(a)&&foxTick(a,d2,dt))continue;
 let wander=now*.16+a.phase,homeD=Math.hypot(a.homeX-a.x,a.homeS-a.s);
 let flee=d2<7*7&&homeD<19&&(!(typeof isForestFox==='function'&&isForestFox(a))||combat||player.mounted||player.attack),rest=!flee&&homeD<6&&cos(wander)>.57;
 a.behavior=flee?'flee':rest?'idle':'wander';
 let tx=flee?a.x+(a.x-player.x)*2:a.homeX+4*sin(wander),ts=flee?a.s+(a.s-player.s)*2:a.homeS+3*cos(wander*1.25);
 let dx=tx-a.x,dz=ts-a.s,r=Math.hypot(dx,dz);a.speed=rest||r<.12?0:flee?4.2:1.1;
 if(a.speed){move(a,dx/r*a.speed*dt,dz/r*a.speed*dt);steerYaw(a,Math.atan2(-dx,dz),dt*5);a.stride=(a.stride||0)+dt*a.speed*10}
 }
}
// Portrait slots are permanent identities. The route, quest and dialogue ids
// belong to the job, so changing the casting cannot reset a player's progress.
// English, Georgian, build, stature, jaw, hair, skin, wool, mantle
const ksaniCast=[
 ['Ako','აკო',.97,.966,.95,'wave',0xc48664,0x37756e,0x713325],
 ['Adesha','ადეშა',1.12,1.014,1.03,'shaved',0xaf7659,0x782d27,0x61232a],
 ['Giorgi','გიორგი',1.07,.984,.96,'shaved',0xb87a57,0x384f61,0x48232a],
 ['Zuki','ზუკი',.91,.94,.87,'ringlet',0xd19670,0x668452,0x473933],
 ['Saba','საბა',.94,.96,.97,'crop',0xd4966f,0x4f6650,0x9e6933],
 ['Kupre','კუპრე',1,.993,.98,'swept',0xd59477,0x394781,0x872b34],
 ['Saba','საბა',.95,.974,.91,'wave',0xcf8d6b,0x244c58,0x783132],
 ['Fella','ფელა',1.08,.961,1,'buzz',0xc37f5b,0xbb702f,0x3c5350],
 ['Sabro','საბრო',.9,.929,.86,'fringe',0xe4a27b,0x587485,0x62392b],
 ['Shurgha','შურღა',1.13,1.002,1.06,'shaved',0xa56d52,0x9a4a2c,0x392925],
 ['Tina','თინა',.93,.913,.93,'braid',0xd19574,0x28665e,0x952f31],
 ['Tina','თინა',.95,.926,.9,'curls',0xe3a17c,0x91304a,0x26455a],
 ['Semi','სემი',1.09,.99,1.05,'shaved',0xc18662,0x35435b,0x28394a],
 ['Mariam','მარიამი',.87,.932,.89,'locks',0xc98c6b,0x374b7a,0x763448]
];
// Both Tinas and both Sabas share their respective wardrobe rules everywhere.
function citizenGender(id){
 return ['Mariam','Tina'].includes(ksaniCast[id][0])?'female':'male'
}
function castCitizen(a,portrait,keepName=false){
 const [name,ka,,scale]=ksaniCast[portrait];
 if(a.gift)a.giftKey??=a.name;
 if(!keepName)Object.assign(a,{name,ka});
 const gender=citizenGender(portrait);
 return Object.assign(a,{portrait,scale,gender,female:gender==='female'})
}
// Attach the medallion to the line itself. Replacing textContent for a
// quest, companion or ambient line also removes the previous speaker.
function portraitCaption(node,id,name){
 if(!node.prepend||id==null)return;
 const portrait=document.createElement('span');
 portrait.className='speaker-portrait';
 portrait.style.backgroundPosition=(id%7*100/6)+'% '+Math.floor(id/7)*100+'%';
 portrait.setAttribute('aria-hidden','true');
 if(name){
  const label=document.createElement('strong');
  label.className='speaker-name';label.textContent=name;
  node.prepend(label)
 }
 node.prepend(portrait)
}
function citizenReady(a){return a.portrait!=null||!a.model||!!localModels.get(a.model)}
function citizenHead(torso,id){
 const [name,,build,,jaw,hair,tone]=ksaniCast[id];
 const h=joint(torso,name+' · portrait',0,.539,.004);
 const tileX=id%4*384,tileY=(id>>2)*448;
 const flesh=ink('ksani-cast',775,1594,922,1776,.02,tone),tile=ink('ksani-cast',tileX+2,tileY+2,tileX+381,tileY+445,.02);
 const bearded=[1,2,9].includes(id),long=['ringlet','curls','locks'].includes(hair);
 const scalp=hair==='shaved'||hair==='buzz',full=hair==='ringlet'||hair==='curls';
 const hairMat=ink('ksani-cast',771,1346,921,1565,.09,[0x402f29,0x251d19,0x1e1917,0x403635,0x2c2523,0x473533,0x322821,0x453329,0x352c28,0x211917,0x42312b,0x604034,0x4b3023,0x342927][id]);
 // Profiles in mm. The face and the back of the cranium have different
 // depth curves. Only the forward hemisphere receives the portrait.
 const rows=[[298,2,3,2],[293,32,34,33],[280,58,61,62],[260,75,81,85],[234,85,93,103],[210,88,97,108],[194,88,100,107],[184,88,100,104],[176,87,96,102],[168,87,95,99],[159,86,96,95],[150,85,98,93],[141,83,99,88],[134,81,99,84],[128,80,98,80],[119,78,98,77],[110,76,99,73],[104,74,99,68],[97,72,97,61],[89,69,95,54],[80,65,96,42],[71,58,96,24],[62,47,91,4],[55,34,84,-30],[51,17,73,-48],[50,1,61,-59]];
 if(bearded)rows.splice(21,5,[65,62,108,19],[44,51,113,-22],[26,39,111,-57],[10,25,106,-72],[4,3,94,-86]);
 const width=.97+(build-1)*.36, nose=[22,21,22,17,24,19,24,21,17,23,16,16,22,19][id];
 grid(h,'Sculpted NPC head',tile,48,rows.length-1,(u,v,i,j)=>{
  const [y,w,front,back]=rows[j],a=2*pi*(u-.5),q=cos(a),t=sin(a),x=t*w*(1+(jaw-1)*clamp((150-y)/80,0,1));
  const bell=(d,r)=>Math.exp(-(d*d)/(r*r)),abs=Math.abs(x);
  let z=(front-back)*.5+q*(front+back)*.5;
  if(q>0){
   z+=q*(nose*bell(x,13)*bell(y-138,11)+14*bell(x,9)*bell(y-157,22)+7*bell(abs-12,7)*bell(y-134,6)
    -5*bell(abs-33,16)*bell(y-170,9)+8*bell(abs-45,20)*bell(y-148,18)+6*bell(x,25)*bell(y-104,9)+5*bell(x,21)*bell(y-74,10))
  }
  const angle=Math.abs(a)/(pi*.5);
  const s=Math.sign(a)*(angle<=1?.76*angle:.76+.24*(angle-1));
  return [x*width*.001,y*.001,z*.001,.5+.5*s,1-y/300]
 },false,true);
 form(h,'Neck',flesh,[[.139,.057,.062,-.017],[.045,.059,.063,-.019],[-.065,.088,.078,-.014]],16);
 for(let k of [-1,1]){
  oval3(h,'Pinna',flesh,k*.086*width,.151,-.004,.016,.034,.022,12,8,(p,a)=>p[0]+=k*.16*(p[1]-.15));
  oval3(h,'Ear fold',paint(0x955742),k*.097*width,.153,.005,.006,.02,.01,9,6);
  if(id===2&&k===1||citizenGender(id)==='female'){
   oval3(h,'Gold pendant',bronze,k*.093,.115,.006,.007,.012,.007,8,5)
  }
 }
 if(!scalp){
  const rise=full?.021:hair==='wave'?.013:.006;
  // Wavy hairline with an open face, tapering down to the nape.
  grid(h,'Hair cap',hairMat,36,13,(u,v)=>{
   const a=2*pi*u,f=cos(a),end=2.32-1.07*clamp((f+.09)*1.7,0,1)+.048*sin(7*a+id),b=end*v;
   const r=(1+.036*cos(a*12+4*b)+.024*sin(7*a+id))*sin(b);
   return [(.096+rise*.4)*r*sin(a),.19+(.124+rise)*cos(b),-.014+(.125+rise*.6)*r*f,u,v]
  },false,true);
  const locks=joint(null,'Locks');
  const count=long?18:hair==='braid'?9:13;
  for(let i=0;i<count;i++){
   const a=(i+.5)/count*2*pi,f=cos(a),front=f>.59;
   if(front&&hair==='braid')continue;
   let start=.304+rise*.62-.014*sin(4*a),end=front?(full||hair==='fringe'?.208:.222):long?-.09:.138;
   end+=.017*sin(i*7+id);
   if(!front&&hair==='braid')end=.16;
   const length=start-end;
   grid(locks,'Locks',hairMat,7,long?10:6,(u,v)=>{
    let y=start-length*v,q=a+(hair==='swept'?.74:.33)*(1-v)+(full?.12:.046)*sin(v*(full?12:5)+i);
    let curl=full?.012*cos(i+v*14):.004*sin(v*8+i);
    let w=sin(pi*(.14+.856*v))*(full?.038:.029),r=Math.sqrt(Math.max(.05,1-clamp((y-.184)/(.14+rise),0,1)**2));
    let reach=(.09+rise*.55)*r+curl+w*cos(2*pi*u)*.6;
    let x=sin(q)*reach+w*sin(2*pi*u)*cos(q),z=cos(q)*(reach+.021*r)-w*sin(2*pi*u)*sin(q)-.012;
    if(!front&&long){x*=1+.36*v;z-=.048*v*v}
    return [x,y,z,u,v]
   },false,true)
  }
  if(hair==='braid'){
   oval3(locks,'Chignon',hairMat,0,.235,-.121,.082,.07,.067,14,9);
   for(let k of [-1,1])for(let i=0;i<7;i++)oval3(locks,'Braids',hairMat,k*(.083-.002*i),.211+.012*i,-.061+.018*i,.024,.023,.026,8,5)
  }
  const curls=bakeScenery(locks);
  // Keep the hairstyle silhouette even with adaptive resolution enabled.
  for(const lock of locks.children)lock.geometry=simplifyFigure(lock,2)||lock.geometry;
  const low=bakeScenery(locks);
  curls.children.forEach((part,i)=>{
   part.name='Fine locks';part.userData.distantHair=low.children[i].geometry
  });
  h.add(curls)
 }
 return h
}
// Cut the wool and armour from the two remaining swatches in the face atlas.
// Clothes are bound to the same joints used by walking, pouring and drinking.
function villagerRig(a){
 if(a.gonioId!=null)return gonioRig(a);
 const id=a.portrait??0,[name,,build,,,,tone,base,accent]=ksaniCast[id];
 const woman=citizenGender(id)==='female',guard=/guard|watchman/i.test(a.role||''),court=/noble|queen|priestess/i.test(a.role||'');
 const seated=a.seated,smith=a.woodcutter||/smith/i.test(a.role||''),cloak=guard||court||a.highlander||a.north||['Guide','Herbalist','Shepherd','Huntress'].includes(a.role);
 const body=joint(null,a.name||name),torso=joint(body,'Spine',0,1.09,0),r={body,torso,legs:[],arms:[],portrait:id};
 const wool=color=>ink('ksani-cast',932,1350,1108,1783,.018,color);
 const dye=wool(a.tint||base),over=wool(accent),flesh=paint(tone,.019);
 const piping=ink('ksani-cast',1154,1678,1528,1732,.29);
 const scales=ink('ksani-cast',1165,1350,1520,1668,.53);
 const hide=wool(0x593427),pants=wool(id%2?0x41352e:0x39343a),lining=wool(0xe2c99b);
 const waist=woman?.153:.183*build,shoulder=woman?.199:.244*build;
 const drape=(p,a,j,u)=>{
  const f=1+.025*sin(16*a+p[1]*3)+.013*cos(11*a-3*p[1]);
  p[0]*=f;p[2]*=f;p[3]=u
 };
 const band=(g,y,w,d,m,h=.028,n=28)=>form(g,'Brocade',m,[[y,w,d],[y-h,w+.002,d+.002]],n,(p,a,j,u)=>{p[3]=u});
 const chest=[[.536,.091,.092],[.504,.173,.13],[.47,shoulder,.142],[.376,shoulder+.004,.163],[.313,shoulder-.006,.164],[.21,waist+.018,.146],[.12,waist+.013,.14],[.066,waist,.132],[0,waist+.017,.15],[-.123,.218,.154]];
 form(torso,'Doublet',guard?scales:dye,chest,32,drape);
 form(torso,'Standing collar',lining,[[.562,.088,.083],[.518,.114,.105],[.489,.139,.122]],20,drape);
 band(torso,.554,.104,.103,piping,.032);
 for(let k of [-1,1]){
  grid(torso,'Braid',piping,3,7,(u,v,i,j)=>{
   const [y,w,d]=chest[j],x=k*((u-.5)*(court?.047:.026)+.009+.054*(1-v)**3);
   return [x,y,d*Math.sqrt(Math.max(0,1-(x/w)**2))+.008,v,u]
  })
 }
 if(!seated){
  const hem=woman?-.935:court?-.446:guard?-.356:-.264-(id%3)*.044;
  const w=woman?.348:court?.317:.284,d=woman?.292:court?.264:.228;
  const skirt=form(torso,woman?'Pleated dress':'Belted tunic',guard?scales:dye,[[.024,waist+.02,.153],[-.129,.248,.198],[hem*.79,w-.018,d-.019],[hem,w,d]],32,drape);
  band(torso,hem+.058,w+.005,d+.007,piping,.045,32);
  if(woman){
   // The applied panel uses the actual skirt's vertices through every fold.
   const shape=skirt.geometry.attributes.position;
   grid(torso,'Apron panel',over,4,3,(u,v,i,j)=>{
    const idx=j*33+14+i;
    return [shape.getX(idx)*1.018,shape.getY(idx),shape.getZ(idx)*1.024,u,v]
   })
  }
 }
 if(smith)grid(torso,'Smith apron',hide,12,8,(u,v)=>[(u-.5)*(.216+.17*v),.411-.806*v,.197+.082*v-.064*(u-.5)**2]);
 if(cloak){
  const edge=guard?-.56:-.71;
  form(torso,'Travelling mantle',over,[[.522,.164,.118],[.42,.278,.185],[.192,.307,.211],[edge,.349,.259,-.052]],28,drape,1.35,2*pi-1.35);
  const shawl=form(torso,'Shoulder folds',over,[[.562,.101,.112],[.522,.202,.151],[.45,.286,.182],[.411,.308,.198],[.394,.31,.197]],32,(p,a,j,u)=>{
   p[1]-=Math.max(0,cos(a))*.084*j/4;p[1]+=.031*sin(a);drape(p,a,j,u)
  });
  const shawlPos=shawl.geometry.attributes.position;
  grid(torso,'Mantle braid',piping,32,1,(u,v,i,j)=>{
   const k=3*33+i;
   return [shawlPos.getX(k)*1.025,shawlPos.getY(k)-v*.019,shawlPos.getZ(k)*1.032,u,v]
  });
  button3(torso,'Cloak pin',court?gold:bronze,.135,.405,.176,.033);
 }else if(!seated){
  grid(torso,'Cross belt',hide,3,7,(u,v,i,j)=>{
   let [y,w,d]=chest[j],x=.122-.268*v+.041*(u-.5);
   return [x,Math.min(.482,y),d*Math.sqrt(1-Math.min(.89,(x/w)**2))+.017,u,v]
  })
 }
 band(torso,.105,waist+.022,.161,hide,.082);
 band(torso,.092,waist+.025,.165,piping,.031);
 button3(torso,'Buckle',gold,0,.067,.17,.028);
 if(!seated&&!guard){
  oval3(torso,'Purse',hide,-.186,-.019,.129,.071,.091,.045,12,7);
  oval3(torso,'Purse stud',bronze,-.186,-.012,.174,.009,.009,.005,8,5)
 }
 r.head=citizenHead(torso,id);
 if(a.role==='Highland queen'){
  band(r.head,.249,.103,.124,gold,.032);
  for(let i=0;i<12;i++){const t=i*pi/6;oval3(r.head,'Diadem',gold,.1*sin(t),.25,.123*cos(t),.015,.024,.014,7,5)}
 }
 for(let sign of [-1,1]){
  const hip=joint(body,'Hip',sign*.108,.95,0),knee=joint(hip,'Knee',0,-.414,0),ankle=joint(knee,'Foot',0,-.393,0);
  form(hip,'Trousers',pants,[[.048,.116,.13],[-.22,.102,.102],[-.33,.101,.098],[-.365,.105,.105],[-.408,.076,.086]],14);
  form(knee,'Riding boots',hide,[[.044,.086,.096],[-.043,.089,.096],[-.11,.08,.079],[-.32,.055,.061],[-.414,.065,.076]],14);
  band(knee,-.24,.069,.072,strap,.026,12);
  band(knee,-.021,.09,.099,piping,.026,12);
  oval3(ankle,'Shoe',hide,0,-.082,.049,.076,.067,.139,14,7);
  oval3(ankle,'Sole',pants,0,-.126,.051,.079,.023,.144,14,5);
  r.legs.push({hip,knee,ankle});
  const arm=joint(torso,'Arm',sign*(shoulder+.008),.42,0),elbow=joint(arm,'Elbow',0,-.326,0),hand=joint(elbow,'Hand',0,-.29,.018);
  form(arm,'Upper sleeve',guard?scales:woman?over:dye,[[.066,.009,.018],[.045,.059,.068],[.029,.073,.078],[-.04,.088,.094],[-.123,.081,.083],[-.243,.07,.072],[-.275,.079,.083],[-.335,.063,.066]],16,drape);
  band(arm,-.136,.083,.085,piping,.036,14);
  if(a.woodcutter){
   form(elbow,'Forearm',flesh,[[.04,.069,.072],[-.035,.078,.081],[-.11,.073,.069],[-.21,.048,.055],[-.294,.038,.042]],16);
   band(elbow,-.193,.054,.058,hide,.063,16);
   band(elbow,-.195,.055,.059,bronze,.012,16)
  }else form(elbow,'Lower sleeve',guard?hide:dye,[[.033,.065,.065],[-.061,.069,.067],[-.184,.053,.053],[-.251,.043,.048],[-.281,.042,.042]],14,drape);
  if(!a.woodcutter)band(elbow,-.225,.053,.052,piping,.044,14);
  for(let j=0;j<4;j++)oval3(hand,'Finger',flesh,-sign*.004,-.077+.006*Math.abs(j-1),.017*j-.026,.014,.042-.005*Math.abs(j-1),.012,6,4);
  oval3(hand,'Palm',flesh,0,-.023,0,.034,.066,.049,10,6);
  oval3(hand,'Thumb',flesh,-.021*sign,-.026,.04,.019,.039,.019,8,5);
  r.arms.push({shoulder:arm,elbow,hand})
 }
 if(a.fieldJob)husbandry.kit(a,r);
 torso.scale.x=build;
 if(guard){
  const haft=r.arms[0].hand;r.spear=true;
  rod(haft,'Ash spear',hide,[0,-.71,.045],[0,1.15,.045],.016,.013,8);
  form(haft,'Leaf blade',silver,[[1.35,.001,.001,.045],[1.207,.043,.012,.045],[1.15,.013,.014,.045]],8)
 }
 return r
}
function littleCreature(a){
 let g=joint(null,'Mythical woodland animal'),fur=paint([0x526345,0x514a46,0x304950][a.kind]),eye=paint(a.kind===2?0x9cdce1:0xd3b46a,.4);
 let scale=a.kind===1?.71:.91;
 oval3(g,'Body',fur,0,.33,-.12,.154,.193,.34,12,8);
 let head=joint(g,'Head',0,.44,.19);oval3(head,'Skull',fur,0,0,.04,.12,.115,.14,12,7);oval3(head,'Muzzle',fur,0,-.028,.16,.07,.054,.119,10,6);
 for(let s of [-1,1]){
 oval3(head,'Eye glimmer',eye,s*.096,.022,.115,.024,.019,.017,8,5);
 form(head,'Ear',fur,[[.24+(a.kind===1?.12:0),.003,.002,.014,s*.092],[.15,.045,.032,.01,s*.08],[.06,.059,.025,0,s*.08]],9)
 if(a.kind===1)rod(head,'Antler',paint(0x756b4c),[s*.079,.15,-.03],[s*.16,.32,-.06],.018,.007,6)
 }
 let tail=joint(g,'Tail',0,.35,-.35);form(tail,'Bushy tail',fur,[[.07,.075,.077],[-.05,.104,.125,-.16],[-.12,.09,.14,-.30],[-.14,.005,.005,-.48]],11);
 let legs=[];for(let side of [-1,1])for(let z of [-.3,.13]){
 let p=joint(g,'Leg',side*.104,.26,z);rod(p,'Leg',fur,[0,0,0],[0,-.24,.02],.043,.028,7);legs.push(p);
 }g.scale.setScalar(scale);return {g,head,tail,legs}
}
function drawParkedHorse(h){
 let r=h.rig??=h===companionMount?ridingHorse(true):personalSteed(player);horsePose(r,h.phase,h.speed?(h.saddleSpeed??h.speed):0,now,h);
 let plane=r.plane||mountGrade(h);
 r.g.position.set(h.x,plane.y,-h.s);r.g.rotation.set(plane.pitch,pi+h.angle,plane.roll,'YXZ');r.g.updateMatrixWorld();actorTier=gpu?0:2;drawTree(r.g,true,0);drawSteed(r);actorTier=0
}
function drawLife(dt){
 if(typeof fieldWildlife!=='undefined')fieldWildlife.draw();
 if(typeof drawCaravans==='function')drawCaravans();
 if(typeof woodYard!=='undefined')woodYard.draw();
 if(typeof headwaters!=='undefined'){headwaters.draw();snowVillage.draw();if(typeof household!=="undefined")household.draw()}
 if(typeof treasure!=='undefined'&&!player.tavern)treasure.draw();
 if(viewS>540&&viewX<880&&typeof drawPolarLife==='function')drawPolarLife();
 if(typeof drawBirds==='function')drawBirds();
 drawTracks();drawPassWildlife();drawCrown(dt);renderTrade();drawHerd();drawPastures();
 for(let h of [horseState,saba&&companionMount]){
 if(h&&h.state!=='ridden'&&(!inRoyalHall(player.x,player.s)||inRoyalHall(h.x,h.s))&&distance(player,h)<42&&locationOf(h,viewLife0).s>.1&&!(player.dialoguePan>.12&&locationOf(h,viewLife1).s<3.35)){
 let projected=locationOf(h,viewLife2);
 if(Math.abs(projected.x)>projected.s*W/(2*F)+2.4)continue;
 drawParkedHorse(h)
 }}
 for(let a of wild){
 let p=locationOf(a,viewLife3);if(p.s<.3||p.s>24||Math.abs(p.x)>p.s*.85)continue;
 if(typeof isForestFox==='function'&&isForestFox(a)){
  const previous=actorTier;
  if(!gpu&&mode==='play'&&opts.detail===4&&typeof autoPixels!=='undefined'&&autoPixels<100)actorTier=characterTier(a,actorRange2(a));
  drawTree(poseFox(a).g,true);actorTier=previous;continue
 }
 let r=a.rig??=littleCreature(a);r.g.scale.y=globalThis.npcWeather?.units.get(a)?.state==='HUDDLE'?.72:1;let stride=a.stride||0;
 r.g.position.set(a.x,altitude(a.x,a.s)+Math.abs(sin(stride))*.07*Math.min(1,a.speed),-a.s);r.g.rotation.y=pi+a.angle;
 r.head.rotation.y=.22*sin(now*1.3+a.phase);r.tail.rotation.y=.35*sin(now*3+a.phase);
 r.legs.forEach((l,i)=>l.rotation.x=.58*sin(stride+(i%2===0?0:pi)+(i>1?pi:0))*Math.min(1,a.speed));r.g.updateMatrixWorld();actorTier=gpu?0:2;drawTree(r.g,true,0);actorTier=0
 }
}

// Both riders share docking, lead changes, stirrup timing and dismount checks.
// Saba's horse persists at the hitch point while he travels on foot.
function partnerHorse(){
 if(!saba)return null;
 if(companionMount)return companionMount;
 const a=saba;
 let h=companionMount={x:a.x,s:a.s,phase:0,speed:0,angle:a.angle,state:a.mounted?'ridden':'waiting'};
 if(!a.mounted){
  if(hitchOutside(h,player,1))return h;
  if(isleAt(player.x,player.s)||offshore)return Object.assign(h,shoreSpot(player));
  if(inAudience(player.x,player.s))return Object.assign(h,{x:-61,s:952,angle:0});
  for(let k of [0,-.75,.75,1.6,-1.6,pi]){
   let dir=heading+k;
   let q=safeSpot({x:a.x-4.6*cos(dir)+3*sin(dir),s:a.s+4.6*sin(dir)+3*cos(dir)},.78,2);
   if(q&&!inCottage(q)&&!palaceGround(q.x,q.s)&&distance(q,player)>2.7&&distance(q,horseState)>2.3&&freeLine(q,a,.54)){
    Object.assign(h,q,{angle:Math.atan2(q.x-a.x,a.s-q.s)});return h
   }
  }
  parkHorse(h,a)
  if(inRoyalHall(h.x,h.s))Object.assign(h,{x:-339,s:119})
 }
 return h
}
function callPartner(on,quiet=false){
 const h=partnerHorse();if(!h)return;
 if(saba.wait)return;
 h.request={on,quiet,after:now+(on?.34:.16)};
 saba.path=null;saba.routeTime=0;saba.speed=0
}
function resetArcherAim(a){a.drawing=false;a.shot=1.05;a.aimYaw=0}
function stopPartnerRide(){
 if(!saba)return;
 const h=partnerHorse();h.state='waiting';h.request=null;h.speed=0;setTransition(h,null);resetArcherAim(saba);
 if(saba.mounted||saba.mountBlend!=null)parkHorse(h,saba);
 saba.mounted=false;delete saba.mountBlend;delete saba.flight;delete saba.jumpCue;saba.path=null
}
// If the leader already crossed a low fence, choose a safe independent arc.
// The same full sweep used by Space rejects walls and occupied landings.
function autoClearRail(a,p){
 if(!p.mounted||a.wait||a.flight||a.jumpCue||a.jumpReady>now||a.landed>now||combat)return false;
 let dx=p.x-a.x,ds=p.s-a.s,d=Math.hypot(dx,ds);
 if(d<3.7||d>14)return false;
 for(const rail of localWalls(a.x,a.s)){
  if(!rail.rail||(a.s-rail.s)*(p.s-rail.s)>=0||Math.abs(a.s-rail.s)>2.85)continue;
  const x=a.x+dx*(rail.s-a.s)/ds;
  if(Math.abs(rail.x-x)>rail.w*.5+.24)continue;
  let yaw=Math.atan2(-dx,ds),delta=Math.atan2(sin(yaw-a.angle),cos(yaw-a.angle));
  if(Math.abs(delta)>.38)return false;
  const arc=horseArc(a,dx/d,ds/d,Math.min(6,d-1.9));
  if(!arc||(arc.es-rail.s)*(p.s-rail.s)<=0)return false;
  a.angle+=delta;a.flight=arc;a.path=null;a.routeTime=0;return true
 }
 return false
}
function trailConversation(dt){
 const a=saba;
 if(a)a.talking=Math.max(0,(a.talking||0)-dt);
 if(!a||combat||mode!=='play'||a.wait||rideTransition||a.flight||player.flight||distance(player,a)>7||barkTime>0||globalThis.guardianChapter?.speaking||voice&&!voice.ended&&!voice.paused)return;
 if(a.answerAt){
  if(now<a.answerAt)return;
  $('bark').textContent=''+L('Ediseu','ედისეუ')+' · '+L(...a.reply);
  $('bark').hidden=false;barkTime=3.4;a.answerAt=0;return
 }
 if(a.speed<1||player.speed<1||player.mounted!==a.mounted)return;
 a.travelTime=(a.travelTime||0)+dt;
 if(a.travelTime<(a.chats?85:19))return;
 const id=player.s>700?0:shadeForest(player.s)>.4?1:player.x<shoreX(player.s)+55?2:3;
 const talks=[
  [['Fresh tracks. Someone crossed before dawn.','ახალი ნაკვალევია. ვიღაცამ გათენებამდე გაიარა.'],['Watch the ridge, Saba.','ქედს თვალი ადევნე, საბა.']],
  [['Even the jays have gone quiet.','ჩხიკვებიც კი გაჩუმდნენ.'],['Keep an arrow ready.','ისარი მოიმარჯვე.']],
  [['Can you smell the sea?','ზღვის სუნს გრძნობ?'],['And the smoke from the fishing boats.','მეთევზეების ნავების კვამლსაც.']],
  [['You still owe me a race to the next tower.','შემდეგ კოშკამდე შეჯიბრს დამპირდი.'],['You still owe me a horse that can win.','ჯერ ისეთი ცხენი მომიყვანე, რომ გავიმარჯვო.']]
 ];
 a.chats??=new Set();if(a.chats.has(id)){a.travelTime=80;return}
 a.chats.add(id);a.travelTime=0;a.talking=3.4;a.reply=talks[id][1];a.answerAt=now+4;
 $('bark').textContent=L('Saba','საბა')+' · '+L(...talks[id][0]);$('bark').hidden=false;barkTime=3.7
}
function partnerTick(dt){
 const a=saba,h=partnerHorse();
 if(combat){a.answerAt=0;if(a.mounted&&enemies[0]?.frost){delete a.jumpCue;return false}if(a.mounted||h.request||h.state!=='waiting')stopPartnerRide();return false}
 if(a.flight){flightTick(a,dt);return true}
 if(a.wait&&!h.transition){a.speed=0;delete a.jumpCue;return true}
 let req=h.request;
 if(req&&!h.transition&&req.after<=now){
  h.request=null;
  if(req.on!==a.mounted){
   a.speed=0;whistleHorse(a,h,req.quiet)
  }else if(!req.on)haltCall(h)
 }
 if(mountTick(dt,a,h)){a.path=null;a.routeTime=0;return true}
 let busy=!!(h.request||h.transition||h.state==='coming'||h.state==='aligning');
 if(!busy&&player.mounted!==a.mounted&&!rideTransition&&horseState.state!=='coming'&&horseState.state!=='aligning'&&(h.retryAt||0)<now){
  // Reattempt on open ground if either rider rode off during the other call.
  h.retryAt=now+2.5;
  if(!inRoyalHall(a.x,a.s)&&!inRoyalHall(player.x,player.s)&&!inAudience(player.x,player.s))callPartner(player.mounted)
 }
 if(busy){a.speed=0;return true}
 if(a.jumpCue&&a.mounted&&now>=a.jumpCue.at){
  let q=a.jumpCue;
  let dx=player.x-a.x,ds=player.s-a.s,d=Math.hypot(dx,ds);
  if(tryPartnerJump(a,d?dx/d:q.dx,d?ds/d:q.ds,Math.max(2,d-1.65)))return true
 }
 return false
}

// Validate the entire swept path up front. Only purpose-built low rails can be cleared.
function horseArc(a,dx,ds,length){
 const duration=.76+.17*clamp(length/11,0,1),height=1.02+.41*clamp(length/11,0,1);
 const x=a.x,s=a.s,y0=mountGrade(a).y,ex=x+dx*length,es=s+ds*length;
 let obs=obstaclesNear(x,s,length+2),solid=obs.filter(o=>!o.rail);
 if(!clearPoint(ex,es,.71,obs)||palaceGround(ex,es))return null;
 // A waiting mount is a solid obstacle. An accompanying jumper has its own lane.
 if(a===player&&saba?.wait)solid.push({x:saba.x,s:saba.s,hit:saba.mounted?.82:.42});
 for(const h of [horseState,companionMount])if(h&&h.state!=='ridden'&&distance(a,h)>1.24)solid.push({x:h.x,s:h.s,hit:.61});
 if(a===saba){
  const landing=player.flight?{x:player.flight.ex,s:player.flight.es}:player;
  if(Math.hypot(landing.x-ex,landing.s-es)<1.55)return null
 }
 let goal=mountGrade({x:ex,s:es,angle:Math.atan2(-dx,ds)}),y1=goal.y;
 if(Math.abs(y1-y0)>1.66||Math.abs(goal.roll)>.18||Math.abs(goal.pitch)>.4)return null;
 let n=Math.max(8,Math.ceil(length/.19));
 for(let i=1;i<=n;i++){
  let u=i/n,X=x+dx*u*length,S=s+ds*u*length,Y=y0+(y1-y0)*u+4*height*u*(1-u);
  if(palaceGround(X,S)||!clearPoint(X,S,.615,solid)||floorLevel(X,S)>Y+.12)return null;
  for(let o of obs)if(o.rail&&Math.abs(X-o.x)<o.w/2+.23&&Math.abs(S-o.s)<o.d/2+.2&&Y<o.top-.05)return null
 }
 return {x,s,ex,es,y0,y1,y:y0,elapsed:0,duration,height,u:0}
}
function riderJump(){
 const a=player;
 if(!a.mounted||a.rear>0||a.flight||combat||rideTransition||a.jumpReady>now||palaceGround(a.x,a.s))return;
 if(a.tired||a.endurance<12){announce(L('Let your horse rest','დაასვენე ცხენი'));return}
 let [x,s]=input(),n=a.reinBrake?0:Math.hypot(x,s);
 // Releasing W between physics frames must not turn a gallop into a standing jump.
 let pace=Math.max(a.speed,n>.06?(keys.KeyX?2.3:sprintHeld()?10:5.5):0);
 let angle=a.angle;
 if(n>.06)angle+=clamp(Math.atan2(sin(Math.atan2(-x,s)-angle),cos(Math.atan2(-x,s)-angle)),-.48,.48);
 let dx=-sin(angle),ds=cos(angle),len=clamp(pace*.81,2.85,11.4);
 for(let k of [1,.82,.62,.42]){
  if(k<1&&len*k<2.15)continue;
  let arc=horseArc(a,dx,ds,len*k);
  if(arc){
   arc.yaw=angle;a.flight=arc;a.endurance-=12;a.guard=false;a.attack=0;
   localSound(a,'saddle',.42,9,1.06);localSound(a,'huff1',.38,11,1.13);
   if(saba?.mounted&&!saba.wait&&!saba.flight&&!companionMount?.transition&&distance(saba,a)<12)saba.jumpCue={dx,ds,len:len*k,at:now+.20};
   return
  }
 }
 announce(L('Find a clear landing','იპოვე თავისუფალი ადგილი'),1.25)
}
function tryPartnerJump(a,dx,ds,d){
 let cue=a.jumpCue;if(!cue||now<cue.at)return false;
 delete a.jumpCue;if(now>cue.at+1.1)return false;
 let arc=horseArc(a,cue.dx,cue.ds,cue.len)||horseArc(a,cue.dx,cue.ds,cue.len*.66)||horseArc(a,dx,ds,Math.min(cue.len,d));
 if(!arc)return false;
 const yaw=Math.atan2(a.x-arc.ex,arc.es-a.s);
 const delta=Math.atan2(sin(yaw-a.angle),cos(yaw-a.angle));
 if(Math.abs(delta)>1.83)return false;
 // Hold the jump request briefly to turn rather than snap the mount sideways.
 if(Math.abs(delta)>.47){a.jumpCue=cue;return false}
 arc.yaw=yaw;a.flight=arc;a.path=null;a.routeTime=0;return true
}
function flightTick(a,dt){
 let f=a.flight,u=f.u=Math.min(1,(f.elapsed+=dt)/f.duration);
 if(f.phase==null)f.phase=a.ridePhase||0;
 if(f.yaw!=null)steerYaw(a,f.yaw,dt*4.3);
 // Advance to the first forefoot contact, silently, through the flight.
 const touchdown=-horseLegOffset(a.speed,-1,1);
 a.ridePhase=f.phase+u*(2*pi*(Math.floor(f.phase/(2*pi))+1)+touchdown-f.phase);
 a.x=f.x+(f.ex-f.x)*u;a.s=f.s+(f.es-f.s)*u;
 f.y=f.y0+(f.y1-f.y0)*u+4*f.height*u*(1-u);
 a.speed=Math.hypot(f.ex-f.x,f.es-f.s)/f.duration;
 if(u<1)return;
 delete a.flight;a.saddleSpeed=a.speed;a.jumpReady=now+.41;a.landed=now+.16;a.ridePhase=-horseLegOffset(a.speed,-1,1);a.lastHorseSpeed=a.speed;a.contacts=[now,now,now,now];
 let volume=a===player?.59:.21;
 localSound(a,'hp-'+terrainSound(a)+(rand()*5|0),volume,12,.82);localSound(a,'saddle',volume*.56,9,.94);
 a.landingStrength=clamp(a.speed/10,.48,1);
 if(a===player){shake=Math.max(shake,.056);checkpoint()}
}

// The two supplied meshes use the same 16-joint palette in bind space.
// This lets each gait, the hill solver and the jumping pose share one set of pivots.
const horseSkins={},pastures=[];
async function loadSteeds(){
 await Promise.all(['Onyx','Tusheti'].map(async key=>{
  let r=await fetch(key+'.glb');if(!r.ok)throw Error(key+' '+r.status);
  horseSkins[key]=await readCast(key,await r.arrayBuffer())
 }))
}
// Onyx's hanging tail overlaps both hocks and a foreleg crosses the centreline.
// Identify connected surfaces once in bind space, welding UV seams for this
// classification only. Keep the imported mesh and its UV islands intact.
function onyxRegions(pos,idx){
 const n=pos.length/3,root=new Int32Array(n),seams=new Map(),region=new Int8Array(n);
 function find(i){
  while(root[i]!==i){root[i]=root[root[i]];i=root[i]}
  return i
 }
 function join(a,b){root[find(a)]=find(b)}
 let tip=0;
 for(let i=0;i<n;i++){
  root[i]=i;
  if(pos[i*3+1]>=1.48)continue;
  const id=Math.round(pos[i*3]*10000)+32768*Math.round(pos[i*3+1]*10000)+1073741824*Math.round(pos[i*3+2]*10000);
  if(seams.has(id))join(i,seams.get(id));else seams.set(id,i);
  if(pos[i*3+2]<pos[tip*3+2])tip=i
 }
 function connect(height){
  for(let i=0;i<idx.length;i+=3)for(let k=0;k<3;k++){
   let a=idx[i+k],b=idx[i+(k+1)%3];
   if(pos[a*3+1]<height&&pos[b*3+1]<height)join(a,b)
  }
 }
 connect(.94);
 const side=new Float32Array(n);
 for(let i=0;i<n;i++)side[find(i)]+=pos[3*i];
 for(let i=0;i<n;i++)region[i]=Math.sign(side[find(i)]);
 connect(1.48);
 const tail=find(tip);
 for(let i=0;i<n;i++)if(find(i)===tail)region[i]=3;
 return region
}
// Tusheti has no embedded coat. A continuous ramp with subtle grain avoids
// dragging unrelated parts of the rider photograph across the horse.
function tushetiCoat(){
 if(textures.tushetiCoat)return;
 const data=new Uint32Array(256*128);
 let seed=438;
 for(let i=0;i<data.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const v=i>>8,tone=23+v*.79+(seed/4294967296-.5)*10;
  data[i]=(255<<24)|((tone*.9)<<16)|((tone*.96)<<8)|(tone*1.04)
 }
 textures.herdCoat={w:256,h:128,data};
 // Saba's bay. A warm sunlit flank, cooler umber shadow and near-black
 // points. Fine hair follows the length of the coat in rest-space UVs.
 const w=768,h=256,bay=new Uint32Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const t=y/255,u=x/w;
  const grain=(seed/4294967296-.5)*4.6+1.05*sin(4.21*y+u*32+2*sin(u*41));
  const dapple=sin(63*u+14*t)*cos(49*t-20*u)*sin(37*u+31*t);
  const v=seaSmooth((t-.12)/.86)+.017*dapple;
  bay[y*w+x]=(255<<24)|(Math.max(5,16+v*41+grain*.56)<<16)|(Math.max(6,17+v*78+grain*.77)<<8)|Math.max(8,23+v*151+grain)
 }
 textures.tushetiCoat={w,h,data:bay}
}
// Imported faces split vertices at texture seams. Share lighting across
// coincident points in bind space without changing UVs or skin weights.
function smoothHorseNormals(pos,nor,idx){
 const ids=new Map(),group=new Uint32Array(pos.length/3);
 const sums=new Float32Array(pos.length);
 for(let i=0;i<pos.length;i+=3){
  const key=Math.round(pos[i]*10000)+32768*Math.round(pos[i+1]*10000)+1073741824*Math.round(pos[i+2]*10000);
  if(!ids.has(key))ids.set(key,i);
  const k=group[i/3]=ids.get(key);
  for(let j=0;j<3;j++)sums[k+j]+=nor[i+j]
 }
 function normalize(v){
  for(const k of ids.values()){
   const len=Math.hypot(v[k],v[k+1],v[k+2])||1;
   for(let j=0;j<3;j++)v[k+j]/=len
  }
 }
 normalize(sums);
 // A single pass along connected edges softens broad muscles. Reject
 // opposing faces so thin ears and overlapping strands stay defined.
 const out=sums.slice();
 for(let i=0;i<idx.length;i+=3)for(let e=0;e<3;e++){
  const a=group[idx[i+e]],b=group[idx[i+(e+1)%3]];
  const dot=sums[a]*sums[b]+sums[a+1]*sums[b+1]+sums[a+2]*sums[b+2];
  if(dot<.45)continue;
  for(let k=0;k<3;k++){
   out[a+k]+=.16*dot*sums[b+k];out[b+k]+=.16*dot*sums[a+k]
  }
 }
 normalize(out);
 for(let i=0;i<group.length;i++){
  const k=group[i];
  if(out[k]||out[k+1]||out[k+2])for(let j=0;j<3;j++)nor[3*i+j]=out[k+j]
 }
}
// Reduce baked highlights before the renderer adds directional lighting.
// Leave deep hair shadows and light markings distinct from the charcoal coat.
function onyxFinish(map){
 if(!map?.data)return;
 const curve=Uint8Array.from({length:256},(_,x)=>Math.round(
  x+(.77*(37-x))*seaSmooth(x/29)*(1-seaSmooth((x-115)/92))));
 for(let i=0;i<map.data.length;i++){
  const c=map.data[i];
  map.data[i]=(c&0xff000000)|(curve[(c>>16)&255]<<16)|(curve[(c>>8)&255]<<8)|curve[c&255]
 }
}
function bindSteed(key,g,get,source){
 let p=g.meshes[0].primitives[0],a=p.attributes,pos=get(a.POSITION),nor=get(a.NORMAL),uv=get(a.TEXCOORD_0);
 let j=new Uint8Array(pos.length/3*4),w=new Float32Array(j.length),black=key==='Onyx';
 const idx=get(p.indices),region=black?onyxRegions(pos,idx):null;
 if(!black)tushetiCoat();
 function ramp(x,l,r){let t=clamp((x-l)/(r-l),0,1);return t*t*(3-2*t)}
 for(let n=0,i=0;n<pos.length;n+=3,i+=4){
  let x=pos[n],y=pos[n+1],z=pos[n+2],front=z>0;
  // Onyx was scanned with the right forefoot tipped up 6.8 cm.
  // Unroll the sole in bind space before assigning the common gait weights.
  if(black&&front&&region[n/3]===-1&&y<.94){
   const toe=1-ramp(y,.17,.32),leg=1-ramp(y,.62,.94);
   const dy=y-.06846,dz=z-.62;
   pos[n+1]=y=Math.max(.001,y-.06846*leg+toe*(-.28*dy-.69*dz));
   pos[n+2]=z=z-.115*leg+toe*(.174-.28*dz+.69*(dy-.05));
   pos[n]=x=x+.044*leg;
   const normalY=nor[n+1],normalZ=nor[n+2];
   nor[n+1]+=toe*(-.28*normalY-.69*normalZ);
   nor[n+2]+=toe*(-.28*normalZ+.69*normalY)
  }
  let hair=black?region[n/3]===3:z<-.98;
  // Shape the shoulder and haunch under the hide without widening the saddle.
  const shoulder=Math.exp(-((z-.56)**2/.038+(y-1.25)**2/.092));
  const haunch=Math.exp(-((z+.70)**2/.047+(y-1.29)**2/.105));
  pos[n]=x*(1+.07*shoulder+.054*haunch);
  nor[n]/=1+.07*shoulder+.054*haunch;
  let f=0,k=0;
  if(hair){k=3;f=black?1-ramp(y,1.27,1.48):ramp(-z,.98,1.26)}
  else if(z>.17&&y>1.13){
   f=ramp(y+.59*z,1.59,2.08);
   let d=ramp(z+.17*y,1.26,1.49);
   j[i+2]=2;w[i+2]=f*d;k=1;f*=1-d
  }else if(y<1.34){
   let leg=4+((black?region[n/3]:x)>0?6:0)+(front?3:0);
   // Fade into the shared chest before the two legs meet.
   let support=1-clamp((y-.64)/(black?.34:.226),0,1)*(1-clamp(Math.abs(x)/.16,0,1));
   let l=support*ramp(Math.abs(z),.17,.43)*(1-clamp((y-.66)/(front?.47:.63),0,1));
   let knee=1-ramp(y,.51,.79),foot=1-ramp(y,.155,.33);
   k=leg;f=l*(1-knee);j[i+2]=leg+1;w[i+2]=l*(knee-foot);
   j[i+3]=leg+2;w[i+3]=l*foot
  }
  j[i+1]=k;w[i+1]=f;w[i]=Math.max(0,1-f-w[i+2]-w[i+3]);
  // Blend the tips of the actual ears and the mane into accessory joints.
  // The 16 locomotion pivots stay identical for both horse skins.
  const ear=ramp(y,black?2.13:2.01,black?2.25:2.11)*ramp(Math.abs(x),.044,.087)*ramp(z,.74,.96);
  const hairFlow=ramp(y-.79*z,1.21,1.48)*ramp(y,1.58,1.72)*ramp(z,.19,.36)
    *(1-ramp(z,.68,.86))*(1-ramp(Math.abs(x),.04,.15));
  if(ear||hairFlow){
   let weight=ear||hairFlow;
   for(let a=0;a<3;a++)w[i+a]*=1-weight;
   j[i+3]=ear?(x>0?17:16):18;w[i+3]=weight
  }
  if(!black){
   // Lower the outstretched tail from the 3DS rest pose at the dock.
   if(z< -1.05&&y>1.25){
    let curl=(-z-1.05);
    pos[n+1]-=curl*1.48;pos[n+2]+=curl*.59
   }
   // Rest-space shading makes the fetlocks, muzzle and mane darker.
   // Duplicate UV seam vertices get identical coordinates in this lookup.
   const points=Math.max(1-ramp(y,.11,.57),ramp(-z,.87,1.09),hairFlow,ramp(z,1.21,1.5));
   const tone=.71+.09*ramp(y,.91,1.46)-.51*points+.024*sin(14*z+5*y)*cos(9*y-8*x);
   uv[i/2]=.49+.27*z+.10*x;
   uv[i/2+1]=tone
  }
 }
 smoothHorseNormals(pos,nor,idx);
 if(black)onyxFinish(textures[source(0)]);
 return {name:key,info:{source:black?source(0):'tushetiCoat',tint:0xffffff,shine:black?.047:.072},pos,nor,uv,idx,j,w}
}
function ridingHorse(second=false,bare=false,tint=0xffffff){
 const h=mount(second),part=horseSkins.Onyx||(second?horseSkins.Tusheti:null);
 if(!part)return h;
 h.nodes=[h.spine,h.neck,h.head,h.tail,...h.legs.flatMap(l=>[l.thigh,l.knee,l.foot])];
 h.ears=[-1,1].map(side=>joint(h.head,'Ear motion',side*.092,part.name==='Tusheti'?-.055:.067,-.014));
 h.crest=joint(h.neck,'Crest motion',0,.46,.08);
 h.skinBones=[...h.nodes,...h.ears,h.crest];
 h.g.updateMatrixWorld(true);
 h.rest=h.skinBones.map(b=>b.matrixWorld.clone().invert());
 h.skin={palette:new Float32Array(16*h.skinBones.length),tiers:[],chunks:[{...part,info:{...part.info,tint}}]};
 const tack=new Set(['Saddle blanket','Saddle','Saddle flap','Saddlebag','Harness boss','Girth','Stirrup leather','Stirrup','Knee roll','Saddle rivet','Cantle','Rein','Bit ring','Bridle','Bridle clasp','Harness']);
 // Detach procedural surfaces, retaining the articulated bones and tack.
 for(let b of h.nodes)b.children.slice().forEach(o=>{
  if(!h.skinBones.includes(o)&&(bare||!tack.has(o.name)))b.remove(o)
 });
 h.locks=[];if(bare)h.reins=[];
 if(second){
  const surface=h.skin.chunks[0];
  {
   tushetiCoat();
   surface.info.source='tushetiCoat';surface.info.shine=.072;
   if(bare||tint!==0xffffff){
    // Colour the chest, flanks and neck independently from the mane and dark points.
    const key='coat'+tint;
    if(!textures[key]){
     const {w,h,data}=textures.tushetiCoat,coat=new Uint32Array(data.length);
     for(let i=0;i<coat.length;i++){
      const t=clamp(((data[i]&255)-20)/155,0,1);
      coat[i]=(255<<24)|(Math.min(255,14+t*(tint&255))<<16)|(Math.min(255,16+t*(tint>>8&255))<<8)|Math.min(255,20+t*(tint>>16))
     }
     textures[key]={w,h,data:coat}
    }
    surface.info.source=key;surface.info.tint=0xffffff
   }
   const im=textures[part.info.source];
   const uv=surface.uv=part.uv.slice();
   for(let n=0,i=0;n<part.pos.length;n+=3,i+=2){
    const x=part.pos[n],y=part.pos[n+1],z=part.pos[n+2];
    const shoulder=Math.exp(-(((z-.5)/.24)**2)-((y-1.24)/.3)**2);
    const flank=Math.exp(-(((z+.52)/.31)**2)-((y-1.28)/.26)**2);
    const belly=.135*seaSmooth((1.2-y)/.32)*seaSmooth((.6-Math.abs(z))/.28);
    const crest=seaSmooth((y-.77*z-1.14)/.18)*seaSmooth((y-1.55)/.2)*seaSmooth((.9-z)/.21)*(1-seaSmooth((Math.abs(x)-.025)/.079));
    const mane=seaSmooth((y-.59*z-1.35)/.157)*seaSmooth((z-.03)/.3)*seaSmooth((.99-z)/.19);
    const points=Math.max(mane,crest,seaSmooth((-z-.87)/.19),seaSmooth((z-1.14)/.33),1-seaSmooth((y-.14)/.63));
    uv[i]=clamp(.486+.265*z+.093*x+.027*y,.01,.99);
    const u=part.uv[i]-Math.floor(part.uv[i]),v=part.uv[i+1]-Math.floor(part.uv[i+1]);
    const tone=part.name==='Onyx'&&im?.data?Math.min(62,im.data[Math.floor(u*im.w)+im.w*Math.floor(v*im.h)]&255):55;
    uv[i+1]=clamp(.675+.0005*(tone-37)+.057*shoulder+.044*flank-.59*points-belly+.019*sin(12*y+7*z)*cos(9*z-5*x),.04,.98)
   }
  }
 }
 if(second&&part.name==='Onyx')for(const side of [-1,1]){
  oval3(h.head,'Lid',paint(0x36231c),side*.151,-.088,.002,.025,.027,.044,12,8);
  oval3(h.head,'Dark eye',paint(0x130d09,.66),side*.169,-.094,.008,.016,.019,.032,12,8);
  oval3(h.head,'Glint',paint(0xffe3b7),side*.184,-.087,.014,.0038,.0047,.005,8,5);
  oval3(h.head,'Nostril',paint(0x261713),side*.091,-.505,.056,.013,.021,.04,12,7)
 }
 if(second&&part.name==='Tusheti')for(let side of [-1,1]){
  oval3(h.head,'Eye',paint(0x221611,.72),side*.129,-.015,.034,.018,.025,.03);
  oval3(h.head,'Nostril',paint(0x301d17,.22),side*.082,-.441,.135,.016,.028,.013)
 }
 return h
}
const invSteed=new T.Matrix4(),localSteed=new T.Matrix4();
function drawSteed(h,tier=0){
 if(!h.skin)return;
 let m=h.skin;
 invSteed.copy(h.g.matrixWorld).invert();
 for(let i=0;i<h.skinBones.length;i++){
  localSteed.multiplyMatrices(invSteed,h.skinBones[i].matrixWorld).multiply(h.rest[i]).toArray(m.palette,i*16)
 }
 for(let part of castTier(m,gpu?tier:2)){
  // On reduced meshes, projecting triangles across unrelated UV islands
  // produces white flashes in the hair. Interpolate local coat tones instead.
  if((!gpu||tier)&&m.chunks[0].info.source===horseSkins.Onyx?.info.source&&m.chunks[0].name==='Onyx'&&!part.toned)compactCoat(part);
  if(!gpu)softwareSkin(part,m.palette);
  part.o.matrixWorld.copy(h.g.matrixWorld);drawGeometry(part.o,true,0)
 }
}
function compactCoat(part){
 const o=part.o,im=textures[o.userData.ink.source];if(!im?.data)return;
 const uv=o.geometry.attributes.uv.array;
 if(!textures.onyxLuma){
  const data=new Uint32Array(256);
  for(let i=0;i<128;i++)data[i+128]=data[i]=(255<<24)|((i+4)<<16)|((i+1)<<8)|i;
  textures.onyxLuma={w:128,h:2,data}
 }
 for(let i=0,j=0;i<uv.length;i+=2,j+=3){
  let x=clamp(Math.floor(uv[i]*im.w),0,im.w-1),y=clamp(Math.floor(uv[i+1]*im.h),0,im.h-1);
  let c=im.data[y*im.w+x],tone=(c&255)*.3+(c>>8&255)*.6+(c>>16&255)*.1;
  let Y=part.pos[j+1],Z=part.pos[j+2],mane=Z< -1.04||Y>1.69&&Z<.8;
  uv[i]=clamp(tone*.62+11,16,mane?36:63)/128;uv[i+1]=.25
 }
 o.userData.ink={...o.userData.ink,source:'onyxLuma'};part.toned=true
}
function buildPastures(){
 pastures.length=0;
 let coats=[0xb27245,0x7d3b20,0xb7b4ad,0x552b1c,0xbf8354];
 for(let [x,s] of [[-4,12],[pathX(85)+10,85],[-116,36],[western(158)-9,158],[eastern(321)+9,321],[pathX(491)-9,491],[34,683],[-42,750],[-130,794]]){
  for(let i=0;i<3;i++){
   let q=safeSpot({x:x+1.6*i,s:s+3.5*i},1.42,4);
   if(!q||roadDistance(q.x,q.s)<3.4||pastures.some(a=>distance(a,q)<2.9)||Math.abs(q.x-riverX(q.s))<8)continue;
   let a={...q,home:q,angle:1.7*i+s,phase:s*.42+2*i,tint:coats[pastures.length%5],size:.975+.061*(i/2)};
   pastures.push(a)
  }
 }
 // Reserve two personal mounts, three wagon teams of one, and two foal slots.
 const candidates=pastures.splice(0);
 for(const s of [36,750,321,12,491,683,158,85,794]){
  const local=candidates.filter(a=>Math.abs(a.s-s)<8);
  if(local.length>=2&&pastures.length<8)pastures.push(...local.slice(0,2))
 }
 for(const a of candidates)if(pastures.length<8&&!pastures.includes(a))pastures.push(a);
 resetHerd();
 // Rails are off the main trail with unobstructed run-up and landing strips.
 for(let s of [28,82,153,493,681,747]){
  for(let x of (s===747?[35,40,10]:[10,-10,14,-14,18,-18].map(k=>pathX(s)+k))){
   let q={x,s},obs=obstaclesNear(x,s,10);
   if(roadDistance(x,s)<6||!clearPoint(x,s,2.7,obs)||!freeLine({x,s:s-6},{x,s:s+6},1.04,obs)||pastures.some(a=>distance(a,q)<4))continue;
   let g=joint(null,'Jump rail'),y=floorLevel(x,s);
   for(let side of [-1,1]){
    let X=side*2.1;
    block3(g,'Oak post',leather,X,.29,0,.17,1.32,.19);
    block3(g,'Brass cap',bronze,X,.95,0,.195,.07,.21);
    block3(g,'Wool binding',cloth,X,.72,0,.2,.14,.24)
   }
   for(let Y of [.31,.67])rod(g,'Jump pole',leather,[-2.19,Y,0],[2.19,Y,0],.073,.073,9);
   for(let X of [-1.26,-.46,.46,1.26])rod(g,'Paint',paint(0xe2c893),[X-.16,.67,0],[X+.16,.67,0],.078,.078,9);
   putStructure(g,x,s,0,y,4);
   barriers.push({x,s,w:4.4,d:.22,rail:true,top:y+.76});break
  }
 }
}
const wildCapacity=15-2-3;
function resetHerd(history=[]){
 pastures.splice(8);
 for(const [i,a] of pastures.slice(0,8).entries()){
  Object.assign(a,a.home,{speed:0,sleep:0,bond:0,expect:0,goal:null,mode:i%3?'graze':'walk',hold:i*.87,foal:null});
  const saved=history?.[i];
  if(saved?.foal)birth(a);
  else if(saved?.expect>0)a.expect=Math.min(110,saved.expect)
 }
}
function birth(mare){
 if(pastures.length>=wildCapacity||mare.foal)return;
 for(let j=0;j<12;j++){
  const q={x:mare.x+2.3*cos(j*2.4),s:mare.s+2.3*sin(j*2.4)};
  if(!freeLine(mare,q,.66)||pastures.some(b=>distance(b,q)<1.52))continue;
  mare.foal={...q,home:mare.home,mother:mare,mode:'graze',hold:1,speed:0,sleep:0,phase:mare.phase+1,angle:mare.angle,tint:0xc58c55,size:.59};
  pastures.push(mare.foal);mare.expect=0;return
 }
 mare.expect=2; // Try again when the surrounding ground clears.
}
function pastureTick(elapsed){
 for(let i=0;i<pastures.length;i++){
  const a=pastures[i];
  const d2=(a.x-player.x)**2+(a.s-player.s)**2,close=d2<3.2**2;
  let dt=elapsed;
  if(globalThis.npcWeather?.units.get(a)?.action==='rump'){
   steerYaw(a,Math.atan2(windDirection.x,-windDirection.s),dt*1.43);a.speed=0;continue
  }
  const mate=!a.mother&&i%2===0&&pastures[i+1];
  // Pairs that graze together may later be joined by one foal.
  if(mate&&!mate.mother&&!a.foal&&pastures.length<wildCapacity){
   if(a.expect>0){a.expect-=dt;if(a.expect<=0)birth(a)}
   else if(!close&&distance(mate,a)<7&&a.mode!=='sleep'&&mate.mode!=='sleep'){
    a.bond+=dt;if(a.bond>12){a.expect=80+rand()*30;a.bond=0}
   }
  }
  const d=a.mother?distance(a,a.mother):0;
  a.hold-=dt;
  if(close||d>6||a.hold<=0){
   const r=rand();
   a.mode=close||d>6||a.mode!=='walk'?'walk':r<.22?'sleep':'graze';
   a.hold=close?1.5:a.mode==='walk'?5+rand()*7:a.mode==='sleep'?17+rand()*24:6+rand()*10;
   if(a.mode==='sleep'){
    // Choose a side only on entry, and stay tucked if the ground is crowded.
    const space=clearPoint(a.x,a.s,1.68*a.size,obstaclesNear(a.x,a.s,3))&&
     !pastures.some(b=>b!==a&&distance(a,b)<2.36*a.size);
    a.restSide=space&&i%4!==3?(i%2?-1:1):0
   }
   if(a.mode==='walk'){
    const anchor=close?a:a.mother||a.home;
    const yaw=close?Math.atan2(a.x-player.x,a.s-player.s):rand()*2*pi;
    const r=close?4:a.mother?2.4:3+rand()*10;
    a.goal={x:anchor.x+r*sin(yaw),s:anchor.s+r*cos(yaw)}
   }
  }
  a.sleep=clamp(a.sleep+(a.mode==='sleep'?dt*.31:-dt*.59),0,1);
  if(a.mode!=='walk'||a.sleep>0||!a.goal){a.speed=0;a.walkDebt=0;continue}
  // Keep family, sleep and proximity clocks live. Only defer terrain
  // and collision probes on walks beyond the entire pasture view.
  dt+=a.walkDebt||0;
  if(d2>210**2&&dt<.12){a.walkDebt=dt;continue}
  a.walkDebt=0;a.speed=0;
  if(distance(a,a.goal)<.36){a.hold=0;continue}
  const error=steerYaw(a,Math.atan2(a.x-a.goal.x,a.goal.s-a.s),dt*1.9);
  const pace=(close?2.9:d>6?2.2:1.13)*Math.max(0,cos(error)),x=a.x-sin(a.angle)*pace*dt,s=a.s+cos(a.angle)*pace*dt;
  if(pace<.03)continue;
  if(distance({x,s},a.home)>18||Math.abs(x-riverX(s))<7||mireDepth(x,s)>0||
   Math.abs(floorLevel(x,s)-floorLevel(a.x,a.s))>pace*dt*.73||
   !pointOpen(x,s,.82)||
   pastures.some(b=>b!==a&&Math.hypot(x-b.x,s-b.s)<Math.min(1.68,distance(a,b)))){
   a.hold=0;continue
  }
  a.speed=pace;a.x=x;a.s=s;a.stride=((a.stride||0)+dt*2*pi*pace/(horseStride(pace)*a.size))%(2*pi)
 }
}
// First fold onto the sternum. Roll about the ribcage, not the hoof plane,
// then ease the neck and upper pair of legs down. Waking retraces the pose.
function pastureRest(h,a,t){
 const u=a.sleep,side=a.restSide??1,plane=h.plane;
 const fold=seaSmooth(u/.59),roll=side?seaSmooth((u-.50)/.46):0;
 const settle=seaSmooth((u-.68)/.32),angle=side*roll*1.535;
 const breath=.013*sin(t*1.64);
 const height=1.256-.778*fold-.102*roll+.117*sin(pi*fold)+.095*sin(pi*roll)+breath*fold;
 const lateral=side*roll*.22,dx=a.size*(lateral+1.256*sin(angle));
 const dy=a.size*(height-1.256*cos(angle));
 h.g.scale.setScalar(a.size);
 h.g.rotation.set(plane.pitch,pi+a.angle,plane.roll,'YXZ');
 h.g.position.set(dx,dy,0).applyQuaternion(h.g.quaternion);
 h.g.position.x+=a.x;h.g.position.y+=plane.y;h.g.position.z-=a.s;
 h.g.rotateZ(angle);
 h.neck.rotation.x+=fold*(.90+breath)-roll*.59;
 h.neck.rotation.y+=-side*settle*.36;
 h.head.rotation.x+=fold*.35-roll*.22;
 h.tail.rotation.x+=fold*1.05-roll*.52;
 for(const {front,s,thigh,knee,foot} of h.legs){
  const upper=s===side,relax=seaSmooth((roll-.55)/.45)*(upper?.56:.75);
  const bend=fold*(1-relax);
  thigh.rotation.x+=(-front*1.16-thigh.rotation.x)*bend-front*relax*.35;
  knee.rotation.x+=(front*2.46-knee.rotation.x)*bend+front*relax*.46;
  foot.rotation.x+=(-front*.67-foot.rotation.x)*bend;
  thigh.rotation.z=-side*roll*(upper?.34:.05)
 }
}
function drawPastures(){
 if(inRoyalHall(player.x,player.s))return;
 for(let a of pastures){
  let v=locationOf(a,viewLife4);if(v.s<.1||v.s>(gpu?102:38)||Math.abs(v.x)>v.s*W/(2*F)+1.7)continue;
  const h=a.rig??=ridingHorse(true,true,a.tint),t=now+a.phase,near=distance(player,a)<4;
  const elapsed=clamp(now-(a.lastPose??now-.033),0,.15);a.lastPose=now;
  const graze=near||a.sleep>0||a.mode!=='graze'?0:1.53+.052*sin(t*1.7);
  a.graze=(a.graze||0)+(graze-(a.graze||0))*(1-Math.exp(-elapsed*3.2));
  horsePose(h,a.stride||0,a.speed||0,t,a);h.head.rotation.x-=a.graze*.44;
  h.neck.rotation.x+=a.graze;h.neck.rotation.y=.15*sin(t*.71);
  h.head.rotation.y=near?.17*sin(t*1.8):0;
  pastureRest(h,a,t);
  const tier=characterTier(a,actorRange2(a));
  h.g.updateMatrixWorld();drawSteed(h,tier?2:0);if(tier!==2)drawTree(h.g,true)
 }
}

const yards=[{x:9,s:6},{x:-146,s:784},{x:-54,s:941}];
function inYard(){return yards.some(o=>distance(player,o)<5.7)}
function selectSteed(){
 if(!inYard()||player.mounted||combat||player.traverse||rideTransition||horseState.state!=='waiting')return;
 let p=player;p.coat=(p.coat+1)%4;
 let r=rigs.get(p);if(r?.mount){r.mount.g.removeFromParent();r.mount=null}
 horseState.rig=null;
 let q=safeSpot({x:p.x-1.8*cos(heading)+2*sin(heading),s:p.s+1.8*sin(heading)+2*cos(heading)},.8,3);
 if(q)Object.assign(horseState,q);
 let name=L(['Onyx','Chestnut','Dapple grey','Dark bay'],['ონიქსი','წაბლა','ნაცრისფერი','მუქი ქურანა'])[p.coat];
 announce(name+'  ·  '+L('E to call','E · დაძახება'),2.5);effect('neigh',.23,.86+.08*p.coat);checkpoint()
}
function personalSteed(a){
 return a?.coat?ridingHorse(true,false,[0,0xdc8754,0xe1ebff,0x845338][a.coat]):ridingHorse(false)
}

// Check both paths before committing. The horse runs straight and slows while
// the rider jumps diagonally clear of its shoulder.
function ridingVault(p){
 const dx=-sin(p.angle),ds=cos(p.angle),v=p.speed;
 const obs=obstaclesNear(p.x,p.s,23);
 const point=(d,w=0)=>({x:p.x+dx*d+ds*w,s:p.s+ds*d-dx*w});
 const ground=a=>floorLevel(a.x,a.s);
 const clear=(a,b,r)=>freeLine(a,b,r,obs)&&Array.from({length:19},(_,i)=>{
  const x=a.x+(b.x-a.x)*i/18,s=a.s+(b.s-a.s)*i/18;
  return !palaceGround(x,s)&&mireDepth(x,s)<0&&Math.abs(floorLevel(x,s)-ground(a))<.6+.215*distance({x,s},a)&&Math.abs(floorLevel(x+.5,s)-floorLevel(x-.5,s))<.58&&Math.abs(floorLevel(x,s+.5)-floorLevel(x,s-.5))<.58&&
   (!saba||distance({x,s},saba)>1.34)&&
   (sector(x,s)||Math.abs(x-riverX(s))>6.1||crossings(s)<2.5)
 }).every(Boolean);
 for(const length of [1,.73]){
  const ride=v*.62*length,run=ride*.68,launch=point(ride);
  if(!clear(p,point(ride+run),.73))continue;
  for(const side of [-1,1]){
   const target=point(ride+run*1.38,side*3.04);
   if(!clear(launch,target,.58))continue;
   p.launch={x:p.x,s:p.s,angle:p.angle,ride,run,dx,ds,side,launch,target,t:0,riding:1,pan:0,
    takeoff:ground(launch)+1.72,ground:ground(target)};
   p.bank=0;effect('saddle',.38);return
  }
 }
 announce(L('Find a clear stretch to vault off','გადმოსახტომად ღია ადგილი იპოვე'))
}
function advanceVault(p,dt){
 const a=p.launch,h=horseState,t=a.t+=dt;
 const rise=clamp(t/.78,0,1),air=clamp((t-.78)/1.25,0,1);
 a.pan=seaSmooth(t/.88)*(1-seaSmooth((t-1.64)/.8));
 a.riding=1-seaSmooth((t-.78)/1.03);
 if(t<.78){
  const d=a.ride*rise*(1.24-.24*rise);
  p.x=a.x+a.dx*d;p.s=a.s+a.ds*d;
  p.speed=a.ride*(1.24-.48*rise)/.78;gaitSound(p,p.speed,dt);
  return
 }
 if(p.mounted){
  Object.assign(h,{x:a.launch.x,s:a.launch.s,angle:a.angle,state:'waiting',
   phase:p.ridePhase,ridePhase:p.ridePhase,speed:p.speed,saddleSpeed:p.saddleSpeed,contacts:p.contacts});
  p.mounted=false;p.contacts=null;p.gait=p.speed=p.lastHorseSpeed=0;
  effect('saddle',.26,1.18);noise(.42,.13,620);callPartner(false)
 }
 const d=a.run*air*(2-air);
 h.x=a.launch.x+a.dx*d;h.s=a.launch.s+a.ds*d;h.speed=2*a.run*(1-air)/1.25;
 gaitSound(h,h.speed,dt,.47);h.phase=h.ridePhase;
 const k=air*(1.25-.25*air);
 p.x=a.launch.x+(a.target.x-a.launch.x)*k;p.s=a.launch.s+(a.target.s-a.launch.s)*k;
 a.y=a.takeoff+(a.ground-a.takeoff)*air+12.4*air*(1-air);
 p.angle=a.angle-a.side*.34*seaSmooth(air*3);
 if(t>=2.03&&!a.landed){a.landed=true;bootStep(p,1.45);noise(.18,.12,240)}
 if(t>=2.44){delete p.launch;checkpoint()}
}
