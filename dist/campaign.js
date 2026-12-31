const viewCampaign0={};
const $=id=>document.getElementById(id),clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),pi=Math.PI,sin=Math.sin,cos=Math.cos,rand=Math.random;
// Visits use temporary storage so the campaign and its pins survive.
const villageVisit=typeof highroad!=='undefined'&&highroad.towns[['?villages','?woodland','?mountain','?farm'].indexOf(globalThis.location?.search)];
const storyVisit=['?crossing','?saba','?devi','?iron','?mzia','?hollow','?gonio-room','?tkashmafa','?kajis'].includes(globalThis.location?.search)?globalThis.location.search.slice(1):'';
const valleyVisit=typeof emerald!=='undefined'&&['?emerald','?valley','?falls'].includes(globalThis.location?.search)?globalThis.location.search.slice(1):'';
const nightVisit=typeof blackthorn!=='undefined'&&['?sector9','?highland','?snowroad','?nightfall','?chapel','?witches','?serpent','?gonio','?throne'].includes(globalThis.location?.search)?globalThis.location.search.slice(1):'';
const fortVisit=typeof tsikhisdziri!=='undefined'&&globalThis.location?.search==='?tsikhisdziri';
const wildlifeVisit=typeof fieldWildlife!=='undefined'&&Object.hasOwn(fieldWildlife.visits,globalThis.location?.search?.slice(1))?
 fieldWildlife.visits[globalThis.location.search.slice(1)]:null;
const ringVisit=typeof chidaoba!=='undefined'&&globalThis.location?.search==='?wrestling';
const parkourVisit=globalThis.location?.search==='?parkour';
const fieldsVisit=typeof husbandry!=='undefined'&&globalThis.location?.search==='?fields';
const courtVisit=fieldsVisit||ringVisit||parkourVisit||!!wildlifeVisit||fortVisit||!!nightVisit||!!valleyVisit||!!storyVisit||!!villageVisit||globalThis.location?.search==='?palace'&&typeof kingPalace!=='undefined';
const visitData=new Map();
const storage={
 get(k,f){if(courtVisit&&k!=='options')return visitData.has(k)?JSON.parse(visitData.get(k)):f;try{return JSON.parse((globalThis.ediseuPC||localStorage).getItem('ediseuChains2'+k))??f}catch{return f}},
 set(k,v){if(courtVisit){visitData.set(k,JSON.stringify(v));return true}try{(globalThis.ediseuPC||localStorage).setItem('ediseuChains2'+k,JSON.stringify(v));return true}catch{return false}}
};
if(typeof journeys!=='undefined')journeys.attach(storage);
let mode='title',panel='',lastMode='',selection=0,opts=storage.get('options',{sound:true,music:true,quality:2,difficulty:1,ka:false,voices:true}),save=storage.get('game',null),keys={},ac,mix,beat=0;
// Use adaptive detail for unconfigured installations. Respect explicit
// presets and legacy low, medium and ultra choices.
if(opts.detail==null&&opts.quality===2)opts.detail=4;
// v70 enabled the classic crop automatically. From here it is opt-in.
if(!opts.frameChoice){opts.classic=0;opts.frameChoice=1}
winterSave=storage.get('winter',null);crownSave=storage.get('crown',null);
opts.brightness??=1;opts.cinema??=true;opts.ao??=true;opts.fps??=false;opts.adaptive??=true;opts.dub??=opts.voices===false?2:+!!opts.ka;
function tone(f,t,v,w='sine',end=0,r=.012){if(!ac||!opts.sound)return;let o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=w;o.frequency.value=f;if(end)o.frequency.exponentialRampToValueAtTime(end,n+t);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+r);g.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(g);g.connect(mix);if(typeof caverns!=='undefined')caverns.echo(g,mix);o.start(n);o.stop(n+t)}
function noise(t,v,f){if(!ac||!opts.sound)return;let b=ac.createBuffer(1,Math.ceil(ac.sampleRate*t),ac.sampleRate),p=b.getChannelData(0),src=ac.createBufferSource(),filter=ac.createBiquadFilter(),n=ac.currentTime;for(let i=0;i<p.length;i++)p[i]=(rand()*2-1)*(1-i/p.length)**2;filter.type='lowpass';filter.frequency.value=f;filter.Q.value=2;src.buffer=b;src.connect(filter);let gain=ac.createGain();gain.gain.value=v;filter.connect(gain);gain.connect(mix);if(typeof caverns!=='undefined')caverns.echo(gain,mix);src.start(n)}
function bell(f=587){tone(f,.7,.12);tone(f*1.5,1,.07)}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
function select(i,mute=false){let a=$('menu').querySelectorAll('nav button');
 if(mode==='title'&&typeof oathMenu!=='undefined'&&!mute&&oathMenu.reveal())return;
 let next=(i+a.length)%a.length;
 if(a[next]?.disabled)next=(next+(i<selection?-1:1)+a.length)%a.length;
 selection=next;a.forEach((b,j)=>b.classList.toggle('sel',j===selection));
 if(mode==='pause'&&a[next]){
  if(!mute&&document.activeElement?.closest?.('footer'))document.activeElement.blur();
  if(typeof oathMenu==='undefined')a[next].scrollIntoView?.({block:'nearest'})
 }
 if(!mute)tone(380,.16,.09,'sine',230)}
const emb=$('embers'),ec=emb.getContext('2d'),sparks=Array.from({length:103},()=>[rand(),rand(),rand(),rand()*6]);
function motes(t){
 if(typeof oathMenu!=='undefined'&&(mode==='title'||mode==='pause'||mode==='panel'&&panel!=='ending')){
  oathMenu.draw(t,mode==='panel'?panelIndex:selection);return
 }
 if(mode==='play')return;
 let w=innerWidth,h=innerHeight;if(emb.width!==w||emb.height!==h){emb.width=w;emb.height=h}else ec.clearRect(0,0,w,h);ec.globalCompositeOperation='lighter';
 for(let [x,y,r,p] of sparks){let a=r*r*2+.32,u=(x*w+t*.009*r+sin(p+t*.001)*17)%w,v=h-((y*h+t*.022*(.25+r))%h);ec.fillStyle='rgba(255,152,49,'+(.39+sin(t*.002+p)*.29)+')';ec.shadowBlur=a*4;ec.shadowColor='#f73d05';ec.beginPath();ec.ellipse(u,v,a*.58,a*1.3,.6,0,7);ec.fill()}
}
let player,enemies=[],camp,combat,now=0,last=0,toastTime=0,shake=0,stickX=0,stickY=0,combo=0,burst=[],surge=0;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.s-b.s),touch=matchMedia('(pointer:coarse)').matches;
if(![0,1,2,3].includes(opts.motionBlur))opts.motionBlur=touch?1:2;
function announce(s,t=2.3){$('toast').textContent=s;toastTime=t}
const L=(en,ka)=>opts.ka?ka:en;
const arrowShot={life:0,target:null};
let saba=null,found=[],potions,shot=null,drag=null,autosave=0,barkTime=0,voice=null,library={},begun=false,sceneID,panelIndex=0;
// The rest scene is transient. It never advances a quest or enters a save.
const gallopSpeed=13.8;
const fullGallopSeconds=80;
let idleSeconds=0,concert=null,fluteTrack=null;
function wakePlayer(){
 idleSeconds=0;
 if(!concert)return false;
 concert.state='IDLE_REWIND';
 return true
}
function heldInput(){for(const k in keys)if(keys[k])return true;return false}
function restTick(dt,p){
 if(mode!=='play'||document.hidden||p.petCat||p.petFox||p.petPenguin||p.eagle||p.launch||offshore||voyage||p.tavern||inSnowHome(p)||inCottage(p,1)||inRoyalHall(p.x,p.s)||p.speed>.035||p.mounted||p.attack||p.guard||p.dodge||p.hurt||p.traverse||
    p.flight||p.roof||p.whistle>0||p.rally||rideTransition||combat||p.spirit||p.mireTime||p.hp<=0||
    horseState?.state==='coming'||horseState?.state==='aligning'||stickX||stickY||heldInput()){
  wakePlayer();return
 }
 idleSeconds+=dt;
 if(idleSeconds>=15-1e-7)beginCampfire(p,Math.max(0,idleSeconds-15))
}

let lastSavedOptions='';
// Match the shared theme level in Siege, including the 60% music trim.
const ambientGain=.60*10**(-2.8/20);
function persistOptions(){
 const key=JSON.stringify(opts);
 if(key!==lastSavedOptions&&storage.set('options',opts))lastSavedOptions=key
}
opts.dialogueGain??=1;opts.musicGain??=1;opts.fxGain??=1;
function soundMix(){
 globalThis.guardianChapter?.syncVoice?.();
 if(!opts.sound||mode!=='play')quietEffects();
 else if(begun&&ac){
  for(const fx of [...horseVoiceFiles,'urge','caw0','caw1','wings','bray','peep','chirrup','saddle','bridle','huff0','huff1',
                   'bear-growl','bear-grumble','bear-chuff','bear-pleased','cat-meow0','cat-meow1','cat-purr','paddle0','paddle1',...oarSamples,'sword-cut','sword-point','sword-block','sword-mail','sword-parry','hearth','giggle','treasure'])warmEffect(fx)
 }
 if(mode!=='play')for(let list of Object.values(soundPool))for(let a of list)if(!a.paused)a.pause();
 if(!opts.sound){stopAmbient();for(let list of Object.values(soundPool))for(let a of list)a.pause()}
 // The menus share the exploration loop. Never carry combat drums into Pause.
 const menuMusic=mode==='title'||mode==='pause'||mode==='panel';
 const hall=!menuMusic&&(ambientKind==='royal'||mode==='story'&&[11,16].includes(sceneID));
 const battle=!menuMusic&&combat;
 for(const name in library){
  let level=0;
  if(opts.music){
   if(name==='drums')level=battle?.36:0;
   if(name==='royal')level=hall?.29:0;
   if(name==='megruli-nana-remix')level=(hall?0:battle?.07:.25)*ambientGain;
  }
  if(concert?.started)level*=.08;
  if(mode==='story')level*=.46;
  if(globalThis.guardianChapter&&(descent||guardianChapter.busy))level=0;
  library[name].volume=opts.sound?level*opts.musicGain:0
 }
 if(voice)voice.volume=.78*opts.dialogueGain;
 if(voice){
  if(!opts.sound||opts.dub===2||voice.spokenDub!==opts.dub){voice.pause();voice=null}
  else if(document.hidden||mode!=='story'&&mode!=='play')voice.pause();
  else if(voice.paused&&!voice.ended)resumeDialogue(voice)
 }
 globalThis.audioEngine?.setEnabled(opts.sound&&mode==='play'&&!document.hidden);
 if(mix)mix.gain.value=opts.sound?.32*opts.fxGain:0;
 if(typeof mireQueen!=='undefined'&&encounter?.mire)mireQueen.audio(encounter);
 $('sound').classList.toggle('mute',!opts.sound);
 persistOptions()
}
function listen(){
 if(!begun){begun=true;
 if(window.AudioContext){ac=new AudioContext();mix=ac.createGain();mix.connect(ac.destination)}
 for(const k of ['megruli-nana-remix','drums','royal']){
  const a=library[k]=new Audio('audio/'+k+'.mp3');
  a.loop=true;
  a.volume=0;a.play().catch(()=>{})
 }
 soundMix()}
 if(globalThis.audioEngine)audioEngine.init(ac);
 else if(ac?.state==='suspended')ac.resume()
}
function silence(){if(voice)voice.pause();voice=null;barkTime=0;$('bark').hidden=true}
function resumeDialogue(sample){
 sample.play().catch(()=>{if(voice===sample&&!document.hidden&&(mode==='play'||mode==='story'))voice=null})
}
function playLine(i,kind=''){
 if(!opts.sound||opts.dub===2||i==null||!begun)return;
 if(voice)voice.pause();
 const folder=kind?'dialogue/'+(opts.dub===1?'ka/':'en/'):(opts.dub===1?'':'en/');
 const sample=voice=new Audio('audio/'+folder+i+'.mp3');
 if(typeof caverns!=='undefined')caverns.speech(sample);
 sample.spokenDub=opts.dub;sample.volume=.78*opts.dialogueGain;
 sample.onerror=()=>{if(voice===sample)voice=null};
 if(!document.hidden)resumeDialogue(sample);
 return sample
}
// Travel and quest subtitles remain usable when a role has no recording.
function sideSpeech(key){
 const track=typeof journeySpeech!=='undefined'&&journeySpeech[key]?.[opts.dub];
 if(!track||!opts.sound||globalThis.guardianChapter?.speaking)return 0;
 playLine(key,'travel');
 return track.length/20+.2
}
function winterAudioKey(i){
 if(i===20)return 'w20'+(['liberator','guardian','sacrifice'].includes(player.ending)?player.ending:'guest');
 if(i===30||i===32)return 'w'+i+(player.vow==='river'?'river':'watch');
 return 'w'+i
}
function say(i,bark=false){
 silence();if(i==null)return;
 if(lines[i][0]==='Saba'&&!saba)return;
 playLine(i)
 if(bark){$('bark').textContent=lines[i][opts.ka?1:2];$('bark').hidden=false;barkTime=5.2}
}
function labels(){
 document.documentElement.lang=L('en','ka');$('language').textContent=L('ქართული','English');
 document.querySelector('h1 span').textContent=L('Adventures of','ედისეუს');document.querySelector('h1 strong').textContent=L('Ediseu','თავგადასავალი');
 $('subtitle').textContent=L('The Chains of Amirani','ამირანის ჯაჭვები');
 $('oathConfirm').querySelector('span').textContent=L('Select','არჩევა');
 $('oathBack').querySelector('span').textContent=L('Back','უკან');
 $('guide').innerHTML='<span class="key">↑</span><span class="key">↓</span>'+L('Select','არჩევა')+'<span class="key">Enter</span>'+L('Confirm','დადასტურება');
 ;['sound','fullscreen','close','pause','chart','exitMap'].forEach((k,i)=>{let title=L(['Sound','Fullscreen','Back','Pause','Map','Close'][i],['ხმა','სრული ეკრანი','უკან','პაუზა','რუკა','დახურვა'][i]);$(k).title=title;$(k).setAttribute('aria-label',title)})
 document.querySelectorAll('#actions button').forEach((b,i)=>b.textContent=L(['Heal','Ride','Guard','Roll','Eagle','Strike'][i],['წამალი','ცხენი','დაცვა','არიდება','არწივი','დარტყმა'][i]))
}
let launchRequest=0;
// Pointer lock needs transient user activation. Retry on the next gameplay gesture
// when a browser requires a fresh click after the user escaped from lock.
// A map dismissal and the browser releasing pointer lock can arrive
// out of order. Reacquire on key-up, only pause on a real gameplay unlock.
let mapEscapeHeld=false,gameLookLocked=false;
function captureLook(){
 const b=document.body;
 if(mapEscapeHeld||mode!=='play'||!b.requestPointerLock||document.pointerLockElement||matchMedia('(pointer:coarse)').matches)return;
 try{b.requestPointerLock()?.catch?.(()=>{})}catch{}
}
let touchControls=null,touchPrompts=null;
function sprintHeld(){return !!(keys.ShiftLeft||keys.ShiftRight||touchControls?.sprinting)}
function screen(m){
 if(mode==='map'&&m!=='map'&&typeof caveMap!=='undefined')caveMap.close();
 if(mode==='map'&&m!=='map'&&typeof atlasWeather!=='undefined')atlasWeather.hide();
 if(typeof cameraShutter!=='undefined')cameraShutter.reset();
 touchControls?.reset();touchPrompts?.clear();
 idleSeconds=0;if(concert)finishCampfire();
 drag=null;
 launchRequest++;
 if(m!=='play')stopAmbient();
 if(typeof villageCats!=='undefined'){
  if(m==='play'&&mode!=='play')villageCats.resumeAudio();
  else if(m==='title'||m==='story'||m==='dead')villageCats.reset()
 }
 // The scenery is cached during this close-up. Use the selected resolution
 // for the captain without changing the adaptive scale for gameplay.
 const closeup=m==='story'&&(sceneID===1||!!film||!!encounter?.mire);
 if(portraitDetail!==closeup){portraitDetail=closeup;if(opts.adaptive)resizeGame()}
 mode=m;document.body.className=m;
 document.body.classList?.toggle('bronze',m==='pause'||m==='panel'&&panel!=='ending');
 document.body.classList?.toggle('prologue',!!descent||!!encounter||!!film);
 document.body.classList?.toggle('choosing',film?.id===29);
 const classic=!!opts.classic&&m!=='title'&&m!=='inspect'&&(m!=='panel'||lastMode==='pause');
 document.body.classList?.toggle('classic',classic);
 if(classicFrame!==classic){
  if(touch&&touchControls)touchLayout.redraw();
  classicFrame=classic;pixelExtent=null;
  if(screenCanvas)resizeGame()
 }
 if(m!=='play'){gameLookLocked=false;if(document.pointerLockElement)document.exitPointerLock?.()}
 else captureLook();
 $('viewer').hidden=m!=='inspect';$('menu').hidden=!['title','pause','dead'].includes(m);$('hud').hidden=m!=='play';$('panel').hidden=m!=='panel';$('scene').hidden=m!=='story';$('mapScreen').hidden=m!=='map';$('damage').style.opacity=0;keys={};stickX=stickY=0;drag=null;soundMix()
}
function menu(m='title'){
 if(m==='pause'&&mode==='play')checkpoint();
 if(m==='title'){crownSlot=false;winterSlot=false;save=storage.get('game',save)}
 silence();screen(m);$('backdrop').style.cssText=m==='title'?'':'display:none';$('menu').querySelector('header').hidden=m!=='title';
 const bronze=m==='title'&&typeof oathMenu!=='undefined';
 const slots=typeof journeys!=='undefined'?journeys:null;
 const resumable=slots?slots.available:!!save;
 let nav=document.querySelector('nav'),items=m==='title'?[...(save||bronze?[[L('Continue','გაგრძელება'),()=>slots?slots.resumeSlot():start(save)]]:[]),[L('New Game','ახალი თამაში'),()=>slots?slots.ask():save?openPanel('reset'):story(0)]]:m==='dead'?[[L('Retry','თავიდან ცდა'),()=>start(crownSlot?crownSave:winterSlot?winterSave:save)]]:[[L('Resume','გაგრძელება'),resume],[L('Map','რუკა'),showMap]];
 if(slots&&resumable&&(m==='title'||m==='pause'))items.push([L('Load Game','ჩატვირთვა'),slots.load]);
 if(m==='title')items.push([winterSave?L('Resume Winter','ზამთრის გაგრძელება'):L('Winter Chapter','ზამთრის თავი'),winterStart],[crownSave?L('Resume Frozen Kingdom','გაყინული სამეფო · გაგრძელება'):L('The Frozen Kingdom','გაყინული სამეფო'),crownStart]);
 if(m==='pause'&&player?.guardian&&!combat&&globalThis.guardianChapter)items.push([L('Guardian journal','მცველის დღიური'),guardianChapter.journal]);
 if(m==='pause')items.push([L('Ediseu in 3D','ედისეუ 3D-ში'),inspectHero]);
 if(m!=='dead')items.push([L('Controls','მართვა'),()=>openPanel('Controls')],[L('Graphics','გრაფიკა'),()=>openPanel('Graphics')],[L('Settings','პარამეტრები'),()=>openPanel('Settings')]);
 if(m!=='title')items.push([L('Main Menu','მთავარი მენიუ'),()=>menu()]);
 if(typeof saveMenu!=='undefined')saveMenu.add(items,m);
 nav.innerHTML=m==='title'?'':'<h2>'+(m==='dead'?L('Ediseu has fallen','ედისეუ დაეცა'):L('Paused','პაუზა'))+'</h2>';
 items.forEach(([t,fn],i)=>{let b=document.createElement('button');b.innerHTML='<i></i>'+t;
  if(bronze&&i===0&&!resumable)b.disabled=true;
  if(!bronze)b.onpointerenter=()=>select(i);
  b.onfocus=()=>{if(bronze)oathMenu.reveal();select(i,true)};
  b.onclick=()=>{if(bronze&&oathMenu.reveal())return;bell(294);fn()};nav.append(b)
 });
 select(bronze&&!resumable?1:0,true);
 if(bronze)oathMenu.bind(nav,selection);
 else if(m==='pause'&&typeof oathMenu!=='undefined')oathMenu.bind(nav,selection,m,L('Paused','პაუზა'))
}
function graphicsPanel(c){
 const levels=L(['Low','Medium','High','Ultra','Auto','Performance','Cinematic'],['დაბალი','საშუალო','მაღალი','ულტრა','ავტო','სწრაფი','კინემატოგრაფიული']);
 const details=L(['Simpler distant foliage and terrain','Balanced terrain and foliage detail','Full foliage and fine terrain detail'],
 ['გამარტივებული მცენარეულობა და რელიეფი','დაბალანსებული დეტალიზაცია','დეტალური მცენარეულობა და რელიეფი']);
 const resolutions=[0,480,720,1080,2160];
 const formats=[L('Auto · Match display','ავტომატური'),'480p  (854 × 480)','720p  (1280 × 720)','1080p  (1920 × 1080)','4K  (3840 × 2160)'];
 function choice(key,label,values,id,ids){
  const b=document.createElement('button');
  b.className='row';b.innerHTML=label+'<b>'+values[id]+'</b>';
  const i=c.querySelectorAll('button').length;
  b.onfocus=()=>panelIndex=i;
  b.adjust=direction=>{
   panelIndex=i;
   const next=(id+direction+values.length)%values.length;
   opts[key]=ids?ids[next]:next;
   if(key==='motionBlur'&&!next&&typeof gpu!=='undefined')gpu?.releaseBlur?.();
   if(['detail','resolution','pixelScale','limit'].includes(key)){
    autoPixels=100;slowSamples=fastSamples=0
   }
   stillKey='';resizeGame();persistOptions();
   bell();openPanel('Graphics')
  };
  b.onclick=()=>b.adjust(1);c.append(b)
 }
 choice('resolution',L('Resolution','გარჩევადობა'),formats,Math.max(0,resolutions.indexOf(opts.resolution||0)),resolutions);
 choice('detail',L('Graphics quality','გრაფიკის ხარისხი'),levels,opts.detail??sceneDetail());
 const choices=[L('Preset','პროფილი'),...levels.slice(0,4)];
 choice('viewLevel',L('View distance','ხედვის მანძილი'),choices,opts.viewLevel||0);
 choice('plants',L('Vegetation','მცენარეულობა'),choices,opts.plants||0);
 choice('shading',L('Shadows','ჩრდილები'),choices,opts.shading||0);
 choice('particles',L('Weather effects','ამინდის ეფექტები'),choices,opts.particles||0);
 choice('motionBlur',L('Motion blur','მოძრაობის დაბინდვა'),[L('Off','გამორთული'),...levels.slice(0,3)],opts.motionBlur);
 choice('crowd',L('Crowd density','ხალხმრავლობა'),[levels[4],'18','24','35','50','65'],opts.crowd||0);
 choice('crowdSound',L('Market sounds','ბაზრის ხმები'),['0%','25%','50%','75%','100%'],opts.crowdSound??3);
 const sizes=[0,100,85,75,60],caps=[0,30,60,90,120];
 choice('pixelScale',L('Render scale','რენდერის მასშტაბი'),sizes.map(n=>n?n+'%':L('Auto','ავტო')),Math.max(0,sizes.indexOf(opts.pixelScale)),sizes);
 choice('limit',L('Frame limit','კადრების ზღვარი'),[L('Display','ეკრანი'),'30 FPS','60 FPS','90 FPS','120 FPS'],Math.max(0,caps.indexOf(opts.limit)),caps);
 choice('classic',L('Gameplay framing','ეკრანის ფორმატი'),[L('Full display','სრული ეკრანი'),L('Classic 4:3','კლასიკური 4:3')],Number(!!opts.classic));
 const help=document.createElement('p'),out=document.createElement('output');
 help.textContent=opts.detail===4?L('Adjusts scene detail to your frame rate','დეტალები იცვლება კადრების სიხშირით'):opts.detail===3?L('Extended scenery, denser foliage and weather','შორი ხედები და მეტი დეტალი'):details[sceneDetail()];out.id='renderStatus';out.setAttribute('aria-live','polite');
 c.append(help,out);updateRenderStatus()
}
function updateRenderStatus(){
 if(panel!=='Graphics'||mode!=='panel')return;
 const out=$('renderStatus');if(!out)return;
 out.textContent=screenCanvas&&W&&H?((gpu?'WebGL 2':'CPU')+'  ·  '+W+' × '+H+
  '  ·  '+L('Display scale ','ეკრანის მასშტაბი ')+Math.round(renderDpr*100)+'%'+
  (!gpu&&opts.resolution>=1080?L('  ·  High CPU load','  ·  CPU-ს მაღალი დატვირთვა'):'')):L('Preparing renderer…','იტვირთება…')
}
// One carousel for keyboard, touch and pad. Left/right change the selected value.
function movePanel(horizontal,vertical){
 const a=$('content').querySelectorAll('button');
 if(!a.length)return;
 if(horizontal&&a[panelIndex]?.adjust){a[panelIndex].adjust(horizontal);return}
 a[(panelIndex+(vertical||horizontal)+a.length)%a.length]?.focus({preventScroll:true})
}
function openPanel(name){
 const entering=mode!=='panel'||panel!==name;
 if(mode!=='panel')lastMode=mode;
 panel=name;
 if(entering){panelIndex=0;screen('panel')}
 $('panel').querySelector('h2').textContent=({Controls:L('Controls','მართვა'),Graphics:L('Graphics','გრაფიკა'),Settings:L('Settings','პარამეტრები'),reset:L('New game','ახალი თამაში'),legacy:L('The Siege','ალყა')})[name];
 let c=$('content');c.innerHTML='';
 function bindPanel(){
  if(typeof oathMenu!=='undefined')oathMenu.bind(c,panelIndex,name,$('panel').querySelector('h2').textContent);
  c.querySelectorAll('button')[panelIndex]?.focus({preventScroll:true})
 }
 if(name==='Controls'){
 let rows=[
 [L('Chidaoba · join or leave','ჭიდაობა · დაწყება ან გასვლა'),touch?L('Wrestle / Leave','ჭიდაობა / გასვლა'):'E'],
 [L('Grip · brace · throw','ჩავლება · დაცვა · გდება'),touch?L('Grip · Brace · Throw','ჩავლება · დაცვა · გდება'):'J · K · Space'],
 ...(touch?[
  [L('Sprint or gallop','სირბილი ან ჭენება'),L('Slide up to the runner','აწიე ჯოისტიკი მორბენლის ნიშნამდე')],
  [L('Summon eagle / land','არწივის მოხმობა / დაშვება'),L('Eagle / Land','არწივი / დაშვება')],
  [L('Fly faster','სწრაფი ფრენა'),L('Slide up to the runner','აწიე ჯოისტიკი მორბენლის ნიშნამდე')]
 ]:[]),[L('Pet an animal','ცხოველის მოფერება'),touch?L('Pet','მოფერება'):'E'],[L('Inventory · double-click to brew or drink','ინვენტარი · ორჯერ დააწკაპუნე'),touch?L('Bag','ჩანთა'):'I'],[L('Gather fruit and tulips','მოკრიფე ხილი და ტიტები'),touch?L('Gather','მოკრეფა'):'F'],...(!touch?[[L('Call a sea turtle while swimming / dismount','ცურვისას კუს მოხმობა / ჩამოსვლა'),'E'],[L('Board / leave a fishing boat','ნავში ასვლა / ჩამოსვლა'),'E'],[L('Row and steer','ნიჩბები და მართვა'),'WASD'],[L('Jump overboard','წყალში გადახტომა'),'Space'],[L('Choose horse at a stable','ცხენის არჩევა საჯინიბოში'),'Y'],[L('Eagle · summon on foot / land','არწივი · მოხმობა / დაშვება'),'H'],[L('Fly / accelerate','ფრენა / აჩქარება'),'WASD / Shift'],[L('Saba · wait or follow','საბა · დარჩენა ან გაყოლა'),'L'],[L('Rear at a standstill','ცხენის ყალყზე დაყენება'),'B'],[L('Hang · move sideways · pull up','ჩამოკიდება · გადაადგილება · ასვლა'),'Hold G · A/D · Space']]:[]),[L('Vault off at a gallop','ჭენებისას გადმოხტომა'),touch?L('Sprint + Ride','სირბილი + ცხენი'):'Shift + E'],[L('Jump on foot or horseback','ფეხით ან ცხენით გადახტომა'),touch?L('Jump','ნახტომი'):'Space'],[L('Winter · vault, climb or jump','ზამთარი · აცოცება ან ნახტომი'),touch?L('Dodge','არიდება'):'Space'],[L('Free-run over roofs','სახურავებზე სირბილი'),touch?L('Push stick up','აწიე ჯოისტიკი'):'W + Shift'],[L('3D model','3D მოდელი'),touch?L('Pause menu','პაუზის მენიუ'):'V'],[L('Move','მოძრაობა'),touch?L('Left stick','ჯოისტიკი'):'W A S D'],[L('Turn camera','კამერის მობრუნება'),touch?L('Drag on the right','გაასრიალე თითი მარჯვნივ'):L('Move mouse or Q / C','მაუსი ან Q / C')],...(!touch?[[L('Face objective','მიზნისკენ გახედვა'),'Tab']]:[]),[L('Mount or dismount','ცხენზე შეჯდომა ან ჩამოსვლა'),touch?L('Ride','ცხენი'):'E'],[L('Talk to villagers','ესაუბრე მოსახლეს'),touch?L('Tap the prompt','შეეხე მინიშნებას'):'T'],...(!touch?[[L('Slow horse walk','ცხენით ნელი სიარული'),'Hold X'],[L('Sprint or gallop','სირბილი ან ჭენება'),'Shift']]:[]),[L('Sword / bare hands','ხმალი / ხელჩართული ბრძოლა'),touch?L('Hold Guard + tap Strike','გეჭიროს დაცვა და დააჭირე დარტყმას'):'U'],[L('Strike · hold for a combo','დარტყმა · გეჭიროს კომბოსთვის'),touch?L('Strike','დარტყმა'):'J / LMB'],[L('Forward thrust','წინ ჩხვლეტა'),touch?L('Forward + Strike','წინ + დარტყმა'):'W + J'],[L('Rising cut / returning cut','აღმავალი და უკუდარტყმა'),touch?L('Left or right + Strike','მარცხნივ ან მარჯვნივ + დარტყმა'):'A / D + J'],[L('Riposte after a perfect parry','ზუსტი მოგერიების შემდეგ კონტრშეტევა'),touch?L('Strike','დარტყმა'):'J'],[L('Guard and parry','დარტყმის მოგერიება'),touch?L('Guard','დაცვა'):L('Right click / K','მარჯვენა კლიკი / K')],[L('Dodge in combat','ბრძოლაში თავის არიდება'),touch?L('Roll','არიდება'):'Space'],[L('Heal','განკურნება'),touch?L('Heal','წამალი'):'R'],[L('Map / Pause','რუკა / პაუზა'),touch?'M / Ⅱ':'M / Esc']];
 if(typeof phoenix!=='undefined')rows.unshift(
  [L('Phoenix · transform / land','ფენიქსი · გარდასახვა / დაშვება'),touch?L('Hold Eagle / tap Land','დააჭირე არწივს / შეეხე დაშვებას'):'Z'],
  [L('Rise · descend · brake','ასვლა · ჩამოსვლა · მუხრუჭი'), 'Space · Ctrl / K · S'],
  [L('Solar Burst · dive · roll','აჩქარება · პიკირება · ბრუნი'), 'Shift · X · E']);
 if(!touch&&globalThis.guardianChapter)rows.unshift([L('Guardian journal','მცველის დღიური'),'N'],[L('Next line / skip scene','შემდეგი ფრაზა / გამოტოვება'),'Enter / Esc']);
 if(typeof padGuide==="function")rows.unshift(...padGuide());
 rows.forEach(([a,b])=>row(a,b,back));
 const tip=L('Approach a gold marker to advance. Guard when a red diamond appears, then counter. Visit stone crosses for stronger strikes.','მიუახლოვდი ოქროს ნიშნულს. წითელ რომბზე დაიცავი თავი და შემდეგ შეუტიე. ქვის ჯვრები ხმალს აძლიერებს.');
 for(const line of tip.split('. '))row(line,'',back);bindPanel();return
 }
 function row(a,b,fn){let o=document.createElement('button');o.innerHTML=a+'<b>'+b+'</b>';o.className='row';let i=c.querySelectorAll('button').length;o.onclick=()=>{panelIndex=i;fn(1)};o.onfocus=()=>panelIndex=i;c.append(o);return o}
 if(name==='Graphics'){
  graphicsPanel(c);

 }else if(name==='legacy'||name==='reset'){
 let old=name==='legacy';c.innerHTML='<p>'+(old?L('Play the original English-language adventure with its own save.','ითამაშე თავდაპირველი ინგლისურენოვანი თავგადასავალი ცალკე შენახული პროგრესით.'):L('Replace your saved journey when you enter Svaneti?','სვანეთში შესვლისას წაიშალოს წინა თამაშის პროგრესი?'))+'</p>';
 row(L('Back','უკან'),'Esc',back);row(old?L('Play','თამაში'):L('Start over','თავიდან დაწყება'),'',()=>{if(old)location.href='siege.html';else story(0)})
 }else{
 if(touch&&name==='Settings')row(L('Touch layout','სენსორული მართვა'),L('Edit','შეცვლა'),()=>touchLayout.edit());
 for(let [a,k,values] of [[L('Language','ენა'),'ka',['English','ქართული']],[L('Sound','ხმა'),'sound'],[L('Music','მუსიკა'),'music'],[L('Voice language','გახმოვანება'),'dub',['English','ქართული',L('Off','გამორთული')]],[L('Brightness','სიკაშკაშე'),'brightness',['84%','100%','117%','132%']],[L('Cinematic lighting','კინემატოგრაფიული განათება'),'cinema'],[L('Ambient occlusion','გარემოს დაჩრდილვა'),'ao'],[L('CPU fallback limits','CPU რეჟიმის ლიმიტები'),'adaptive'],[L('FPS counter','FPS მაჩვენებელი'),'fps'],[L('Difficulty','სირთულე'),'difficulty',L(['Story','Warrior','Legend'],['ამბავი','მეომარი','ლეგენდა'])]]){
 let v=values||L(['Off','On'],['გამორთული','ჩართული']);const adjust=direction=>{
  opts[k]=v.length===2?!opts[k]:(opts[k]+direction+v.length)%v.length;
  if(k==='ka')labels();
  soundMix();bell();if(k==='adaptive')resizeGame();openPanel(name)
 };
 row(a,v[+opts[k]],adjust).adjust=adjust
 }}
 if(name==='Settings')for(const [k,label] of [['dialogueGain',L('Voice volume','საუბრის ხმა')],['musicGain',L('Music volume','მუსიკის ხმა')],['fxGain',L('Effects volume','ეფექტების ხმა')]]){
  const adjust=dir=>{opts[k]=((Math.round(opts[k]*4)+dir+5)%5)/4;soundMix();bell();openPanel(name)};
  row(label,Math.round(opts[k]*100)+'%',adjust).adjust=adjust
 }
 if(name==='Settings')row(L('Fullscreen','სრული ეკრანი'),'F',fullscreen);
 if(name==='Settings'&&lastMode==='title')row(L('Original game','ძველი თამაში'),L('The Siege','ალყა'),()=>{panelIndex=0;openPanel('legacy')});
 bindPanel()
}
function resume(){screen('play');$('backdrop').style.cssText='';last=performance.now()}
function back(){if(globalThis.guardianChapter?.busy)return guardianChapter.skip();if(mode==='title'&&typeof oathMenu!=='undefined'){oathMenu.back();return}if(mode==='panel'&&panel==='ending'){story(19);return}if(mode==='inspect'){if(inspectLast==='play')resume();else menu(inspectLast)}else if(mode==='panel')menu(lastMode);else if(mode==='pause'||mode==='map')resume();else if(mode==='play')menu('pause');else if(mode==='story')nextScene();else if(mode==='dead')menu()}
const scenes=()=>[
 ['cover',L('Level 1   ·   The Last Guardian','დონე 1   ·   უკანასკნელი მცველი'),L('Svaneti','სვანეთი')],
 ['home',L('Level 2   ·   The Price of a Crossing','დონე 2   ·   გადასასვლელის ფასი'),L('Riverfolk Hollow','მდინარელთა სოფელი')],
 ['mist',L('Level 3   ·   The watchtower','დონე 3   ·   საგუშაგო კოშკი'),L('Seven Seals','შვიდი ბეჭედი')],
 ['companions',L('Level 4   ·   An old friend','დონე 4   ·   ძველი მეგობარი'),L('Saba','საბა')],
 ['mist',L('The Forest of Colchis','კოლხეთის ტყე'),L('Ediseu','ედისეუ')],
 ['mist',L('The Forest of Colchis','კოლხეთის ტყე'),L('Saba','საბა')],
 ['devi',L('The first seal','პირველი ბეჭედი'),L('The Three-Headed Devi','სამთავიანი დევი')],
 ['devi',L('Level 5   ·   The first seal','დონე 5   ·   პირველი ბეჭედი'),L('Devi','დევი')],
 ['citadel',L('Chapter II · The Awakening of Amirani','თავი II · ამირანის გაღვიძება'),L('The Road to Vani','გზა ვანისკენ')],
 ['mist','',''],['mist','',''],...extraDialogue.map((a,i)=>['mist',L('Level '+(i+6)+' · '+chapterNames[i][0],'დონე '+(i+6)+' · '+chapterNames[i][1]),L(a[0],['მეფე','საბა','დალი','მეთევზე','ედისეუ','მეფე','საბა','ედისეუ','ამირანი'][i])])
];
// New Game runs on the story clock. No free-roam input, AI or checkpoint
// writes until both the skip path and the full ride reach the same mark.
const ridgeStart=-42, saddleCue=4.4, departCue=6.1, descentDuration=20.1;
let descent=null;
function roadBearing(s){
 return Math.atan(.391*cos(.023*s)+.329*cos(.047*s))
}
function newJourney(){
 globalThis.guardianChapter?.reset();
 saba=shot=null;fieldZoom=1;fieldHeight=0;sceneID=0;
 descent={time:0,loading:true,skip:false,spoke:false};
 $('scene').style.setProperty?.('--black',1);
 screen('story');
 $('vow').hidden=true;$('royalPortrait').hidden=true;
 $('chapter').textContent=scenes()[0][1];
 $('story').querySelector('h2').textContent=scenes()[0][2];
 $('story').querySelector('p').textContent=lines[0][opts.ka?1:2];
 $('next').textContent=L('Entering Svaneti…','სვანეთში შესვლა…');
 $('backdrop').style.cssText='background:#030405';
 const take=descent;
 function prepare(){
  if(descent!==take||mode!=='story')return;
  if(!ready){$('next').textContent=L('Reload to retry','განაახლე გვერდი');return}
  const s=ridgeStart,x=pathX(s),yaw=roadBearing(s);
  now=0;
  globalThis.weatherManager?.resumeAt?.(null,true);
  start({region:2,camp:0,x:x-1.14*cos(yaw),s:s+1.14*sin(yaw),heading:yaw,
   mounted:false,found:[],potions:3,hp:100},true);
  Object.assign(horseState,{x,s,angle:-yaw,state:'waiting'});
  take.loading=false;
  if(globalThis.guardianChapter){
   guardianChapter.begin(take);return
  }
  if(take.skip){finishDescent();return}
  $('next').innerHTML=L('Skip','გამოტოვება')+(touch?'':' <span class="key">Enter</span>');
  last=performance.now()
 }
 if(ready)prepare();else worldReady.then(prepare)
}
function finishDescent(){
 if(!descent)return;
 if(descent.loading){descent.skip=true;return}
 descent=null;silence();
 const p=player;
 heading=roadBearing(0);
 Object.assign(p,{x:0,s:0,mounted:true,angle:-heading,speed:0,gait:0,saddleSpeed:0,whistle:0});
 delete p.mountBlend;delete p.stirrup;delete p.gettingOff;delete p.swordBlend;
 setTransition(horseState,null);
 Object.assign(horseState,{x:0,s:0,angle:p.angle,speed:0,state:'ridden'});
 waypoint=null;storage.set('waypoint',null);
 lastHud=-1;lastDraw=now;toastTime=0;$('toast').textContent='';
 p.rideLesson=now;
 resume();checkpoint()
}
function stepDescent(dt){
 const take=descent;
 if(take.loading)return;
 const p=player,h=horseState,t=take.time=Math.min(take.time+dt,descentDuration);
 if(!p.guardian&&!take.spoke&&t>=3.5){take.spoke=true;say(0)}
 if(!p.mounted&&t>=saddleCue){
  if(!h.transition)startMount(p,h,-1);
  mountTick(Math.min(dt,t-saddleCue),p,h)
 }
 if(t>departCue&&dt>0){
  // Integrate a trapezoidal speed curve with smooth starts and stops.
  const d=t-departCue,total=descentDuration-departCue,ramp=1.6;
  const a=Math.min(d,total-d,ramp)/ramp;
  const ease=ramp*a*a*a*(1-.5*a);
  const along=d<ramp?ease:d>total-ramp?total-ramp-ease:d-ramp/2;
  const s=ridgeStart*(1-along/(total-ramp)),x=pathX(s);
  p.speed=Math.hypot(x-p.x,s-p.s)/dt;
  h.x=p.x=x;h.s=p.s=s;h.angle=p.angle=-roadBearing(s);
  gaitSound(p,p.speed,dt,.52)
 }
}
function descentFrame(elapsed){
 if(!descent||descent.loading||elapsed<=0)return;
 // Follow the voice track on slow GPUs without ever feeding a stall
 // into the gait or stirrup solver. Hidden tabs do not accrue time.
 const frames=Math.ceil(elapsed*60),dt=elapsed/frames;
 for(let i=0;i<frames;i++){now+=dt;stepDescent(dt)}
 const p=player,h=horseState,t=descent.time;
 if(t>=descentDuration){finishDescent();paintWorld(dt);return}
 const title=seaSmooth(t/.9)*(1-seaSmooth((t-2.65)/.8));
 const line=seaSmooth((t-3.45)/.42)*(1-seaSmooth((t-10.3)/.7));
 const release=seaSmooth((t-17.5)/2.6);
 const style=$('scene').style;
 style.setProperty?.('--location',title);style.setProperty?.('--voice',line);
 style.setProperty?.('--black',1-seaSmooth(t/1.25));
 style.setProperty?.('--matte',1-release);
 // Start behind the traveller, arc past the near stirrup and settle
 // into the playable camera on the road tangent. Keep the horizon stable.
 const reveal=seaSmooth(t/6.6),follow=seaSmooth((t-5.4)/11.4);
 const yaw=.045-.43*reveal+(roadBearing(h.s)+.385)*follow-1.08*sin(pi*seaSmooth((t-6.4)/12))**2;
 const side=(-1.92+.66*reveal)*(1-follow)+.404*follow;
 const zoom=8.1-1.86*reveal+1.26*sin(pi*follow)-.66*follow;
 const eye=3.16-1.08*reveal+.88*sin(pi*follow)+.6*follow;
 const hz=.345+.025*reveal-.104*sin(pi*follow)-.01*follow-.047*follow*(1-release);
 const focal=F;
 // Preserve the entire composition in a landscape strip on tall screens.
 const scale=Math.min(1,W/H*.75);
 F+=(Math.min(F,W*.7725)-F)*(1-release);
 try{
  frameWorld(h.x,h.s,yaw,zoom,side,eye,.5+(hz-.5)*(scale+(1-scale)*release),.132);
  cinemaCast.length=1;cinemaCast[0]=p;characterPass(cinemaCast,dt)
 }finally{F=focal}
}
function ridingLesson(p){
 const age=now-p.rideLesson;
 if(age>=15||!p.mounted||rideTransition||p.flight||combat||camp!==0){delete p.rideLesson;return}
 if(touch){
  $('hint').textContent=age<8?L('Slide up to the runner to gallop','აჭენებისთვის აწიე ჯოისტიკი მორბენლის ნიშნამდე'):L('Pull back to brake','შესანელებლად ჩამოწიე ჯოისტიკი');
  return
 }
 if(typeof padState!=='undefined'&&padState.style)return;
 $('hint').textContent=age<5?L('W  Ride forward    ·    A / D  Steer    ·    Mouse  Look','W  წინ    ·    A / D  მოხვევა    ·    მაუსი  გახედვა'):
  age<10?L('Shift  Gallop    ·    S  Brake    ·    X  Walk','Shift  ჭენება    ·    S  დამუხრუჭება    ·    X  ნაბიჯით'):
  L('Space  Jump    ·    E  Dismount    ·    M  Map','Space  ნახტომი    ·    E  ჩამოქვეითება    ·    M  რუკა')
}
// Level 2 reuses the opening matte. Only the actor poses and camera run;
// autosave and the enemy AI resume once the player is back in control.
const watchScene=33;
let encounter=null;
function beginEncounter(id){
 const tower=id===watchScene,p=player;
 const dub=opts.dub===1||opts.dub===2&&opts.ka?1:0;
 const lineLength=dub?7.92:5.93;
 const mounted=tower&&p.mounted;
 sceneID=id;
 const q=encounter={tower,time:0,dub,lineLength,mounted,
  length:tower?(mounted?5.55:3.28):lineLength+2.54,
  pace:mounted?clamp(p.speed,0,15):0,yaw:heading,stepStart:mounted?2.36:.12};
 if(tower){
  haltCall(horseState);
  q.raiders=makeOpponents();
  for(const a of q.raiders){
   a.markX=a.x;a.markS=a.s;a.angle=Math.atan2(a.x-p.x,p.s-a.s)
  }
  p.attack=p.dodge=p.queueCut=0;p.guard=false;p.stow=.64;
  q.brake=clamp(7.2/Math.max(q.pace,1),.47,.96)
 }else{
  const x=pathX(56);
  Object.assign(stranger,{x:x+.68,s:56,angle:pi-.66,lineTime:-1,speech:0,lineFraction:0});
  Object.assign(studioHero,{x:x-.73,s:55.39,angle:-1.14,mounted:false,attack:0,speed:0,stow:.64,combo:0,listenBeat:0})
 }
 screen('story');
 $('vow').hidden=true;$('royalPortrait').hidden=true;
 $('backdrop').style.cssText='background:#030405';
 $('chapter').textContent=tower?L('Level 2','დონე 2'):scenes()[1][1];
 $('story').querySelector('h2').textContent=tower?L('The Watchtower','საგუშაგო კოშკი'):scenes()[1][2];
 $('story').querySelector('p').textContent=tower?'':lines[1][opts.ka?1:2];
 $('next').innerHTML=L('Skip','გამოტოვება')+(touch?'':' <span class="key">Enter</span>');
 cinematicBars(1,0,0,0);last=performance.now()
}
function cinematicBars(matte,black,title,line){
 const style=$('scene').style;
 style.setProperty?.('--matte',matte);style.setProperty?.('--black',black);
 style.setProperty?.('--location',title);style.setProperty?.('--voice',line)
}
function medallionShot(q,dt){
 const t=q.time,u=t-1.4,clock=voice?.currentTime>0?voice.currentTime:u;
 const env=captainSpeech[q.dub],i=Math.floor(20*clock),f=20*clock-i;
 const intensity=(parseInt(env[i]||'0',16)*(1-f)+parseInt(env[i+1]||'0',16)*f)/15;
 stranger.speech+=(intensity-stranger.speech)*(1-Math.exp(-dt*26));
 stranger.lineTime=clock;stranger.lineFraction=clock/q.lineLength;
 studioHero.listenBeat=seaSmooth((stranger.lineFraction-.55)/.18)*(1-seaSmooth((stranger.lineFraction-.74)/.15));
 const push=seaSmooth(u/q.lineLength),reverse=1.4+q.lineLength*.63;
 const fade=Math.max(1-seaSmooth(t/.43),1-seaSmooth(Math.abs(t-1.4)/.29),
  1-seaSmooth(Math.abs(t-reverse)/.23),1-seaSmooth((q.length-t)/.42));
 cinematicBars(1,fade,seaSmooth(t/.32)*(1-seaSmooth((t-.93)/.35)),seaSmooth(u/.25)*seaSmooth((q.length-t-.33)/.42));
 const x=stranger.x,s=stranger.s;
 cinemaCast.length=2;cinemaCast[0]=stranger;cinemaCast[1]=studioHero;
 if(u<0)frameWorld(x-.7,s-.25,.12,3.93-t*.26,0,1.48,.43,.12);
 else if(t<reverse){
  // A shallow push toward the captain, with the listener at frame left.
  frameWorld(x,s,.34+.14*push,1.49-.36*push,-.22+.08*push,1.6,.47,.12)
 }else{
  // Stay on the same side of the line joining their eyes.
  frameWorld(studioHero.x,studioHero.s,-1.32-.13*push,1.83-.24*push,.19,1.72,.46,.12)
 }
 characterPass(cinemaCast,dt)
}
function approachStep(q,dt,skip){
 const t=q.time,p=player,h=horseState;
 if(q.mounted&&!q.off){
  const speed=q.pace*(1-seaSmooth(t/q.brake));
  if(speed>0){
   move(p,-sin(p.angle)*speed*dt,cos(p.angle)*speed*dt);
   if(!skip)gaitSound(p,speed,dt,.5)
  }
  p.reinBrake=true;p.speed=speed;h.x=p.x;h.s=p.s;h.angle=p.angle;
  if(t>=q.brake+.1){
   q.off=true;p.speed=p.saddleSpeed=0;
   whistleHorse(p,h,true); // Mounted branch only. Uses the real flank and stirrup solver.
   if(p.mounted){
    // A wall can obstruct both stirrups. Use a clear landing on the road.
    const loc=safeSpot({x:p.x+sin(p.angle)*1.25,s:p.s-cos(p.angle)*1.25},.44,2);
    const dx=(loc?.x??p.x)-p.x,dz=(loc?.s??p.s)-p.s;
    const side=dx*cos(p.angle)+dz*sin(p.angle)>0?1:-1;
    setTransition(h,{type:'off',time:0,hx:h.x,hs:h.s,dx,dz,side});
    p.mounted=false;p.mountBlend=p.swordBlend=1;p.mountSide=side;h.state='dismount'
   }
  }
 }
 if(h.transition)mountTick(dt,p,h);
 if(!p.mounted&&!h.transition){
  p.speed=0;
  const target=q.boss||stages[1];face(p,target.x-p.x,target.s-p.s,dt);
  p.stow=.64*(1-seaSmooth((t-q.stepStart-1.04)/.52));p.bladeRest=0;
  if(!skip&&!q.drawn&&p.stow<.49){q.drawn=true;effect('sword-point',.47,.74)}
 }
}
function towerStep(q,dt,skip){
 approachStep(q,dt,skip);
 const t=q.time;
 for(const a of q.raiders){
  const f=clamp((t-q.stepStart)/1.98,0,1),d=1.8*seaSmooth(f);
  a.x=a.markX-sin(a.angle)*d;a.s=a.markS+cos(a.angle)*d;
  a.speed=1.8*6*f*(1-f)/1.98;
  a.guard=f>.69
 }
}
function towerShot(q,dt){
 const p=player,t=q.time,cut=q.stepStart+.16,back=cut+1.83;
 const fade=Math.max(1-seaSmooth(Math.abs(t-cut)/.26),1-seaSmooth(Math.abs(t-back)/.29));
 const open=seaSmooth(t/.31),release=seaSmooth((t-back-.22)/.88);
 cinematicBars(open*(1-release),fade,t>cut&&t<back?seaSmooth((t-cut)/.34)*seaSmooth((back-t)/.4):0,0);
 const a=q.raiders[0],b=q.raiders[1],yaw=Math.atan2(stages[1].x-p.x,stages[1].s-p.s);
 cinemaCast.length=3;cinemaCast[0]=p;cinemaCast[1]=a;cinemaCast[2]=b;
 if(t<cut){
  const arc=seaSmooth(t/cut),ride=p.mounted?1:p.mountBlend||0;
  const angle=q.yaw-(p.mountSide||-1)*.87*arc;
  const boom=cameraBoom(p,angle,(4.28+1.3*ride)*fieldZoom+1.06*arc,.404*(1-arc),dt);
  frameWorld(p.x,p.s,angle,boom[0],boom[1],2.04+.64*ride+fieldHeight*(1-arc),.36+.026*arc,.12)
 }else if(t<back){
  frameWorld((a.x+b.x)*.5,(a.s+b.s)*.5,yaw,4.9-.58*(t-cut),.22,1.25,.48,.12)
 }else{
  const boom=cameraBoom(p,yaw,4.28+.54*(1-release),.404+.59*(1-release),dt);
  frameWorld(p.x,p.s,yaw,boom[0],boom[1],2.04+fieldHeight*release,.36,.12)
 }
 characterPass(cinemaCast,dt)
}
function finishEncounter(){
 const q=encounter;
 if(q?.mire)return mireQueen.finish(q);
 if(!q)return;
 if(q.tower){
  // Skip and watch share the final positions, including the loose horse.
  while(q.time<q.length){const dt=Math.min(1/60,q.length-q.time);q.time+=dt;towerStep(q,dt,true)}
  for(const a of q.raiders){a.guard=false;a.speed=0}
 }
 studioHero.listenBeat=0;encounter=null;silence();resume();
 if(q.tower)engage(q.raiders);
 else{aim();checkpoint()}
}
function encounterFrame(elapsed){
 const q=encounter;
 if(q?.mire)return mireQueen.frame(q,elapsed);
 if(!q||elapsed<=0)return;
 const n=Math.ceil(elapsed*60),dt=elapsed/n;
 for(let i=0;i<n;i++){
  q.time+=dt;now+=dt;
  if(q.tower)towerStep(q,dt,false);
  else if(!q.said&&q.time>=1.4){q.said=true;say(1)}
 }
 if(q.time>=q.length){finishEncounter();paintWorld(dt);return}
 const original=F;
 F=Math.min(F,W*.7725);
 try{if(q.tower)towerShot(q,elapsed);else medallionShot(q,elapsed)}
 finally{F=original}
}
// Speech energy at 20 Hz, quantized to four bits per sample, EN then KA.
// These are animation cues only. The soundtrack stays in the existing MP3s.
const storyCues={
 "2": [
  "000000fdfc19ebb9eeb44debccbba940000012feaefd511ffffb766421000000005f61ffdbb410bfeaabdeafedb7106dccc9104f703afd7188421110000000000000",
  "4efc8fa44af97c63212afa74227e64af8dda6211000002543af759c56bfc538f745aa631100000017fa443dd5aa326fc95229f436b5321114ff85599adc9321000000000"
 ],
 "3": [
  "000000b7eff14ffe81b910efeb37532898655100002fa8ffff52b9711aa8862000785dd438921139b72010000000000000000000",
  "efa5a537e8aa722100000134ff8631127fc84249fb5325d5349842110000016ff648aff754ab44965cfc532111000000008fc544339d53212df78adfa57fd548621100000000000"
 ],
 "4": [
  "000005effeb82d89aba879fffddc8864211000000000000",
  "1cf84228ff848ee9421000000000"
 ],
 "5": [
  "000000ff4f9ffc6bef91172119a87a985300000000000000000",
  "3ef7aa43ff96428fa53957942dfc5310cf43cd43fb44b8e83228c46f946dc932100000000"
 ],
 "6": [
  "00000006fcda8fa7fffdaacfb8b87e8578ef7435c64225a97432110000000000000000",
  "41134337ffa55aa6333355334dea647cffab64110005ffff8332347ffd6545edd732356ddf9531100000000000000000"
 ],
 "7": [
  "0000004ab75459ffbfdfc944eeffddabba987632216fffa6dceffb56a88a7423ffb44cfac4678cbac975452111000000dfcaab98436e9cf9424ffcaa7333111000000000000000000",
  "0122133ffd775112234431133225fd957de7559fd843348cefda74311100000000000005fffd6429ffc646cb7438ff7422235ad9532236fffa865322111223347898622111100000000000002cfd632bc8436dffefff7544333ff95332228fc7458a42211699863110000000000000000"
 ],
 "8": [
  "0000004ff1215efffa5ffc55788aa950010000193efc9132bfd876555411775541000000000000000000",
  "248fd53bd45cdb32113af737f65bdff747e5aa4248ff68fe6ea433544dca321000002ffaa8322ed756ea5329835de732100014ef84db48f944fe732100000000"
 ],
 "11": [
  "fa73dfeb5ad21afc411111d75ffc723ea4aaffb5b52014ceeb7676331000000000018ffc988315c4cffd511114ff7a9520007d65123d51cfa2101df8a8137ffb7755c6430000000000",
  "ffc327e937e9ff49a35fc4b82119fa1227e826c8112fd21012cb41dc511112be55cf821110000000006fc13f824ce63ff726fa326f75ca38eb3117d926bd838e928fea92115fd33b9219fd4ad424dd930000000000"
 ],
 "12": [
  "2fd2cf314d58ffe98511000000013d23df79bb65affb3c93139b618fcba65d21ff637b73118fe96874100000000",
  "ff715ae735bb4a8dfb2000000001ff7a9fe5b711104ef72256c56fcab35e83bf519e83c9fa4d78f726eea400000000"
 ],
 "13": [
  "6affb676699a9410002b81cf921029f615fe87bf3110000000028717fda848b8ffe8844cfa988714b3a47aa9843a83100000000",
  "57fd4224cdbd42afc61002ff8c311af93bc228f87a21116dda610000002bf729f74d85512ff5df6113ab5218f8c9621bf713b7112477210000000000"
 ],
 "14": [
  "2b729fc47e3103cec411eb213ff8af211115d8b6cffaa9111bf95522cb510000007f838fe85d814fb411129a4efcba5c74139eda5211000000000",
  "23333dff66433dd5a916ff3335c614df641112223bc36e938c53ff74f738824cdb30000000ffb33eb48dcf62333ea2113fc214b7111be8237fc31110000000000"
 ],
 "15": [
  "6b814ffa78513b51cfb8a921cf9b8f63b31dfb6ab9228efd888631000000017c66fe6115e619ec9831a64a23ffa6757a43000000000",
  "ff42324e61124ff5f72135ac49f96fd39f826d92aa229e51ca22ab411000000001cfaae32ef546cafa859d73efc21127a544b9210000000000"
 ],
 "16": [
  "4e935d8211dfed832113d733ffe9964c953000000000c92bffa8b314e76ffa77516fa63000000005e968fff96e6211cfd9318ffb521118f85cf925edb9677723100000000000",
  "256fd67319fc4ea328f938ff63ccaf83124a536cb8100000000bfe324de64301ff938e9ff825b97100000000ffa6c53ef77d4117fd53c8245ec6736fbce52bfa4cb216b43c926a846a951000000000"
 ],
 "17": [
  "2a723fea994ce73bfc634f8727fa5fc734b4bfc66418f6510000003fac539f337efeb830004eb31afea87751000000000",
  "417fa217ffb445da3af9123da38d9fb43229d427fca1000000035ce851bf86236ffc73200049fb44f84de529fb6100000000"
 ],
 "18": [
  "eb63ffd48bf920c928fb518c21000000036ffb78d76ee82114d51ffb93d959dfd5a4211add9611000000000",
  "ff933dc46d62df77d62011129b26a6899dc710000008fd226fbff4c73ef4b8115ec35cbf974bd52ff83bb2111115b31ba411000000000"
 ],
 "19": [
  "4bb523fff9317e854c31cc96a634a14ff721e6128ff9733bb100000000",
  "25af95befc3137f63ff5b711ff523be52113da4ec212afa31115fe7513c922222238d71111000000000"
 ]
};
let film=null;
function filmActor(a,x,s,angle){
 a.x=x;a.s=s;a.angle=angle;
 a.beat={nod:0,turn:0,lean:0,lift:0,reach:0,speech:0,bend:0,club:0};
 return a
}
function beginFilm(i,text){
 const dub=opts.dub===1||opts.dub===2&&opts.ka?1:0;
 // IDs 20–30 in the older voice bank belong to villagers.
 const audioKey=i>=20?winterAudioKey(i):null;
 const env=audioKey?(typeof journeySpeech!=='undefined'&&journeySpeech[audioKey]?.[dub]):storyCues[i]?.[dub];
 const mounted=i===6&&player.mounted;
 const lead=mounted?3.55:i===6?1.96:i===3?1.78:i===4||i===5?.38:1.48;
 const duration=env?env.length/20:clamp(text.length/14,4.6,11);
 const q=film={id:i,time:0,lead,duration,env,audioKey,length:lead+duration+(i===6?1.7:i===4?.46:.89),mounted};
 const anchor=i>=25?frostGoals[i-25]:i>=20?winterGoals[i-20]:i>=11?stages[i-6]:site(sceneStops[i]);
 const king=i===11||i===16;
 const npc=i===13||i===14?visitors.find(a=>a.model===(i===13?'Dali':'Fisherman')):i>=25?crownPeople[castIndex[i]]:null;
 const friend=[3,5,8,12,17,20,22,24,26,30,32].includes(i);
 const x=q.x=king?royalSeat.x:anchor.x,s=q.s=king?royalSeat.s:anchor.s;
 const hero=q.hero=filmActor(i===6?player:actor('ediseu'),i===6?player.x:x-(i===2?0:.91),i===6?player.s:king?s-1.95:s,i===6?player.angle:king?-.46:-1.88);
 hero.stow=.64;
 const partner=q.partner=filmActor(npc?{...npc,root:{visible:true},speed:0,arrival:now-6}:king?{...storyRoyal}:actor('saba'),king?x:x+.91,king?s:s+.12,king?2.94:1.87);
 q.king=king;q.speaker=friend||npc||king?partner:hero;
 q.cast=i===2?[hero]:[hero,partner];
 if(npc&&npc.portrait==null){q.load=partner;streamVisitor(partner)}
 if(i===2||i===8){hero.beat.prop='map';hero.angle=i===2?2.95:-2.37}
 if(i===27||i===15||i===31)hero.beat.prop='seal';
 if(i===6||i===7||i===31){
  const boss=q.boss=i===6?makeOpponents()[0]:actor('devi');
  boss.frost=i===31;
  filmActor(boss,i===6?x:x+.87,i===6?s:s+1.52,2.45);
  q.cast.push(boss);
  if(i!==31)q.speaker=boss;
  if(i===6){
   haltCall(horseState);
   q.yaw=heading;q.pace=mounted?clamp(player.speed,0,15):0;
   q.brake=clamp(7.2/Math.max(q.pace,1),.47,.96);
   q.stepStart=lead+duration-1.87;
   player.attack=player.dodge=player.queueCut=0;player.guard=false;
   boss.angle=Math.atan2(x-player.x,player.s-s)
  }else{
   hero.angle=-.93;partner.x=x-2.17;partner.s=s+.66;partner.angle=-1.29
  }
 }
 silence();screen('story');cinematicBars(1,1,0,0);last=performance.now()
}
function guardianStep(q,dt,skip){
 const a=q.boss,p=q.hero,b=q.partner;
 approachStep(q,dt,skip);
 const t=q.time,dx=p.x-q.x,ds=p.s-q.s,d=Math.hypot(dx,ds)||1;
 const u=clamp((t-q.lead+.62)/1.76,0,1),stride=clamp(d-4,0,1.95);
 a.x=q.x+dx/d*stride*seaSmooth(u);a.s=q.s+ds/d*stride*seaSmooth(u);
 a.speed=stride*6*u*(1-u)/1.76;a.angle=Math.atan2(-dx,ds);
 // The archer flanks the swordsman, keeping a clear line to the guardian.
 // During the cutaway, walk the loose horse out of the line of fire.
 if(q.mounted&&t>=q.lead){
  const h=horseState;
  if(!q.hitch){
   const sign=((h.x-p.x)*ds-(h.s-p.s)*dx)>=0?1:-1;
   for(const step of [3.85,2.9,2.1]){
    const target={x:p.x+(sign*step*ds+1.6*dx)/d,s:p.s+(-sign*step*dx+1.6*ds)/d};
    if(freeLine(h,target,.65)){q.hitch=target;break}
   }
   q.hitch??={x:h.x,s:h.s}
  }
  const dxh=q.hitch.x-h.x,dsh=q.hitch.s-h.s,left=Math.hypot(dxh,dsh);
  const turn=left>.06?steerYaw(h,Math.atan2(-dxh,dsh),3.78*dt):0;
  h.speed=h.saddleSpeed=left>.06&&Math.abs(turn)<.6?Math.min(2.55,4*left):0;
  h.x-=sin(h.angle)*dt*h.speed;h.s+=cos(h.angle)*dt*h.speed;
  h.phase+=dt*h.speed*2*pi/horseStride(h.speed);
  if(!skip&&h.speed>.3)gaitSound(h,h.speed,dt,.19)
 }
 if(!q.flank&&t>=q.lead-.04){
  q.flank=safeSpot({x:p.x+1.8*ds/d+.35*dx/d,s:p.s-1.8*dx/d+.35*ds/d},.43,2);
 }
 b.root.visible=!!q.flank;
 if(q.flank){
  b.x=q.flank.x;b.s=q.flank.s;b.angle=Math.atan2(b.x-a.x,a.s-b.s);
  b.drawing=true;b.shot=.69-.63*seaSmooth((t-q.lead+.62)/1.33)
 }
 if(!skip&&!q.foot&&u>.68){q.foot=true;tone(91,.38,.22,'triangle',37)}
}
function releaseFilm(){
 const q=film;
 if(q.id===6){
  while(q.time<q.length){const dt=Math.min(1/60,q.length-q.time);q.time+=dt;guardianStep(q,dt,true)}
  stopPartnerRide();
  if(saba&&q.flank)Object.assign(saba,{x:q.partner.x,s:q.partner.s,angle:q.partner.angle,speed:0,path:null});
  delete player.beat;player.reinBrake=false;
  delete q.boss.beat;q.boss.speed=0;
  heading=Math.atan2(q.boss.x-player.x,q.boss.s-player.s)
 }
 film=null
}
function gesture(u,a,b,c,d){
 return seaSmooth((u-a)/(b-a))*seaSmooth((d-u)/(d-c))
}
function directActors(q,dt){
 const {id:i,hero:a,partner:b,boss:g,speaker,time:t,lead,duration}=q;
 const u=clamp((t-lead)/duration,0,1),clock=voice?.currentTime>0?voice.currentTime:t-lead;
 const j=Math.floor(20*clock),k=clock*20-j;
 const syllable=q.env?((1-k)*parseInt(q.env[j]||'0',16)+k*parseInt(q.env[j+1]||'0',16))/15:
  (.55+.31*sin(11*t)+.14*sin(17*t))*gesture(u,0,.08,.91,1);
 const talk=speaker.beat,listen=(speaker===a?b:a).beat;
 talk.speech+=((i===19?0:syllable)-talk.speech)*(1-Math.exp(-24*dt));
 const emph=gesture(u,.03,.19,.32,.49),answer=gesture(u,.57,.76,.8,.96);
 talk.nod=.081*emph-.084*answer+.058*talk.speech;
 talk.lift=.58*emph+.22*answer+.095*talk.speech;
 talk.lean=.081*emph+.03*answer;
 // A listener may have gestured on the previous frame. Never accumulate rotations.
 listen.lift=listen.reach=0;
 listen.nod=.17*gesture(u,.4,.53,.56,.7)+.12*gesture(u,.82,.92,.94,1);
 listen.lean=.054*gesture(u,.15,.35,.64,.96);
 const h=a.beat,r=b.beat;
 if(i===3||i===4||i===5){
  const f=i===3?clamp(t/2.28,0,1):1,go=1-seaSmooth(f);
  b.x=q.x+.91+1.64*go;b.s=q.s+.12+2.45*go;b.speed=2.95*6*f*(1-f)/2.28;
  b.angle=1.87+.68*go;a.angle=-1.88*(i===3?seaSmooth((t-.41)/1.12):1);
  const trail=i===3?seaSmooth((u-.53)/.32):i===4?1-seaSmooth((u-.12)/.64):0;
  r.lift+=i===3?1.15*gesture(t,.23,.83,1.29,1.97):0;
  r.lean+=.36*trail;r.nod+=.17*trail;r.reach=.81*trail;
  h.nod+=.41*trail;h.lean+=.14*trail;
  if(i===4){h.lift+=.71*gesture(u,.08,.38,.61,.96);h.turn=-.12*emph}
  if(i===5){
   const alert=seaSmooth((u-.32)/.53),follow=seaSmooth((u-.61)/.39);
   r.turn=-.58*alert;b.angle-=.7*alert;
   h.turn=.46*follow;a.angle+=.59*follow
  }
 }else if(g){
  const down=i===6?0:i===31?1:seaSmooth(t/1.63);
  g.beat.bend=down;g.beat.lean=.18+.29*down+.09*emph;
  g.beat.club=i===6?gesture(t,lead-.71,lead+.51,lead+duration*.67,lead+duration+.64):0;
  g.beat.nod=.12+.11*answer+.072*g.beat.speech;
  h.nod-=.28-.13*down;r.nod=-.24+.09*down;
  if(i!==6){
   b.drawing=t<1.5;b.shot=.08+.6*seaSmooth(t/1.5);
   a.stow=.64*seaSmooth((t-1.14)/.79);
   const step=clamp((t-.41)/1.26,0,1);a.x=q.x-1.32+.51*seaSmooth(step);a.speed=.51*6*step*(1-step)/1.26;
   if(i===7){h.lift=.13*answer;h.nod+=.085*answer}
   else h.lift+=.5*answer
  }
 }else if(i===2||i===8||i===15||i===27){
  const study=1-seaSmooth((u-.59)/.32);
  h.nod+=.42*study;h.lean+=.1*study;r.nod+=.31*study;r.lean+=.17*study;
  h.lift=.87+.1*study;h.turn=i===8?.37*(1-study):-.25*(1-study);
  r.reach=i===8?.69*emph:0
 }else if(q.king){
  h.lean+=.32*gesture(t,.08,.69,.92,1.72);h.nod+=.21*gesture(t,.1,.63,1.08,1.81);
  r.turn=-.16*answer;r.lift+=.42*answer
 }else if(i===19){
  const heed=seaSmooth(t/1.61);a.angle=-1.91-.86*heed;b.angle=1.93+.89*heed;
  h.nod=-.41*heed;r.nod=-.38*seaSmooth((t-.39)/1.62);h.lift=.24*heed
 }else if([12,14,20,21,22,23,24,26,30,32].includes(i)){
  const low=i===21||i===26||i===20;
  const point=gesture(u,.18,.41,.69,.89),follow=seaSmooth((u-.32)/.31);
  talk.reach=point;talk.turn=(speaker===a?1:-1)*.48*point;
  talk.lean+=low?.43*point:0;talk.nod+=(low?.32:-.13)*point;
  listen.nod+=(low?.37:-.15)*follow;listen.turn=(speaker===a?-1:1)*.53*follow;
  if(i===24&&!q.rang&&u>.72){q.rang=true;bell(784)}
 }else{
  const offer=gesture(u,.28,.51,.7,.93);
  talk.reach=.54*offer;listen.lift=.48*answer;
  listen.turn=.14*offer;talk.turn=-.12*offer;
  if(i===17){
   const step=clamp((t-.33)/1.24,0,1);
   b.x=q.x+.91-.67*seaSmooth(step);b.speed=.67*6*step*(1-step)/1.24
  }
 }
}
// Keep the cameras on the same side of the conversation axis. A reaction
// follows the main phrase, even if the player has disabled the voice track.
function filmShot(q,dt){
 const {id:i,time:t,lead,duration,length,hero:a,partner:b,boss:g,speaker}=q;
 const u=seaSmooth((t-lead)/duration),cut=lead+duration*(i===6?.82:.69);
 const end=i===29?0:1-seaSmooth((length-t)/(i===3||i===4?.12:.39));
 const fade=Math.max(1-seaSmooth(t/.33),end,
  lead>1?1-seaSmooth(Math.abs(t-lead)/.23):0,
  duration>=3?1-seaSmooth(Math.abs(t-cut)/.19):0);
 cinematicBars(1,fade,lead>1?gesture(t,.08,.42,lead-.47,lead-.09):0,seaSmooth((t-lead)/.2)*(1-end));
 const wide=t<lead&&lead>1,reverse=duration>=3&&t>=cut;
 const push=seaSmooth(t/lead);
 if(i===6){
  const yaw=Math.atan2(g.x-a.x,g.s-a.s);
  if(wide){
   const ride=a.mounted?1:a.mountBlend||0;
   const angle=yaw-.55*sin(pi*push);
   const arm=cameraBoom(a,angle,4.7+1.51*ride,.5,dt);
   frameWorld(a.x,a.s,angle,arm[0],arm[1],1.93+.71*ride,.39,.18)
  }else if(!reverse){
   frameWorld(g.x,g.s,yaw+.34-.32*u,4.24-1.16*u,-.29,2.86+.23*u,.55,.22)
  }else{
   const settle=seaSmooth((t-cut)/(length-cut)),boom=cameraBoom(a,yaw,4.28+1.28*(1-settle),.404-.67*(1-settle),dt);
   frameWorld(a.x,a.s,yaw,boom[0],boom[1],1.97+.07*settle,.54-.18*settle,.16)
  }
 }else if(g){
  if(wide)frameWorld(q.x,q.s,.04-.24*push,6.5-push,.04,1.61,.51,.2);
  else if(!reverse&&i===7)frameWorld(g.x,g.s,.43+.18*u,3.68-.57*u,-.37,2.07,.51,.21);
  else frameWorld(a.x,a.s,-1.54-.11*u,2.11-.29*u,.31,1.69,.46,.18)
 }else if(q.king){
  if(wide)frameWorld(q.x,q.s,.04,5.83-.79*push,-.14,1.36,.5,.14);
  else if(!reverse)frameWorld(b.x,b.s,.02+.22*u,2.47-.62*u,-.18,1.39,.46,.12);
  else frameWorld(a.x,a.s,-2.02,2.18,.24,1.77,.47,.12)
 }else if(i===2){
  frameWorld(a.x,a.s,wide?.41-.33*push:reverse?-.58:.03-.28*u,wide?3.44-.47*push:reverse?1.49:2.1-.32*u,0,reverse?1.74:1.63,.49,.17)
 }else if(i===19){
  frameWorld(q.x,q.s,wide?.4-.38*push:reverse?-.36:.07-.18*u,wide?5.1-push:reverse?5.51:3.44-.43*u,0,reverse?2.9:1.28,.57,.3)
 }else if(wide||reverse&&[3,8,12,17,20,21,22,23,24,26,27,30,32].includes(i)){
  const opening=i===3&&wide?1-push:0;
  frameWorld(q.x+.46*opening,q.s,.1-.16*push+(reverse?-.17:0),4.08+1.19*opening+.58*(1-push)-.35*u,.01,1.36,.45,.17)
 }else{
  const target=reverse&&!q.alone?(speaker===b?a:b):speaker;
  const side=target===a?-1:1;
  const tall=target.model==='Dali',eye=target===a?1.72:target===b&&b.name==='saba'?1.55:tall?1.68:1.52;
  frameWorld(target.x,target.s,side*(.77+.22*u),tall?2.65-.31*u:1.79-.36*u,-side*.24,eye-.06,.47,.16)
 }
 characterPass(q.cast,dt)
}
function filmFrame(elapsed){
 const q=film;if(!q||elapsed<=0)return;
 // Hold the opening matte briefly for a streamed cast member. Never hold
 // a branch or a skip hostage to an unavailable file.
 if(q.load&&!citizenReady(q.load)){
  streamVisitor(q.load);q.wait=(q.wait||0)+elapsed;
  if(q.wait<2)return;
  q.speaker=q.hero;q.cast.length=1;q.load=null;q.alone=true
 }
 const n=Math.ceil(elapsed*60),dt=elapsed/n;
 for(let k=0;k<n;k++){
  q.time+=dt;now+=dt;
  if(q.id===6)guardianStep(q,dt,false);
  if(!q.said&&q.time>=q.lead){
   q.said=true;
   if(q.env&&q.audioKey)q.sample=playLine(q.audioKey,'journey');
   else if(q.env){say(q.id);q.sample=voice}
   else bell(q.id===24?784:392)
  }
 }
 // Allow an in-flight recording to finish after a slow start. Bound a
 // stalled download so loss of connectivity cannot strand the player.
 if(q.time>=q.length&&q.id!==29&&q.sample&&q.sample===voice&&!voice.ended&&!voice.error){
  if(voice.currentTime>(q.lastHeard||0))q.audioWait=0;
  else q.audioWait=(q.audioWait||0)+elapsed;
  q.lastHeard=voice.currentTime;
  if(q.audioWait<4)q.time=q.length-.001
 }
 if(q.time>=q.length&&q.id!==29){nextScene();if(mode==='play')paintWorld(dt);return}
 directActors(q,elapsed);
 const original=F;F=Math.min(F,W*.7725);
 try{filmShot(q,elapsed)}finally{F=original}
}
function story(i){
 if(i===0)return newJourney()
 // Keep an interrupted scene in the checkpoint until its dialogue ends.
 if(i>0)checkpoint(i);
 if(i===1||i===watchScene)return beginEncounter(i);
 sceneID=i;
 const winter=i>=20,dialogue=i>=25?crownText(i-25):winter?winterText(i-20):null;
 let [,sub,name]=winter?['mist',L('Level 15 · The Fires of Enguri','დონე 15 · ენგურის კოცონები'),dialogue[0]]:scenes()[i];
 if(i>=25)sub=L('Level ','დონე ')+(i-9)+' · '+L(frostChapters[i-25][0],frostChapters[i-25][1]);
 $('vow').hidden=i!==29;
 let portrait=$('royalPortrait');if(portrait)portrait.hidden=true;
 $('backdrop').style.cssText='background:#030405';
 const text=winter?dialogue[1]:lines[i][opts.ka?1:2];
 $('chapter').textContent=sub;$('story').querySelector('h2').textContent=name;$('story').querySelector('p').textContent=text;
 $('next').innerHTML=L('Skip','გამოტოვება')+(touch?'':' <span class="key">Enter</span>');
 beginFilm(i,text);
 if(i===29){
  $('next').textContent=L('Open the spring · 1','გახსენი წყარო · 1');
  $('vow').textContent=L('Keep the watch · 2','დარჩი დარაჯად · 2')
 }
}
function nextScene(choice){
 if(globalThis.guardianChapter?.busy)return guardianChapter.advance();
 if(mode!=='story')return;silence();if(sceneID===29)player.vow=choice==='watch'?'watch':'river';
 if(sceneID===0)return finishDescent();
 if(encounter)return finishEncounter();
 const foe=film?.id===6?film.boss:null;
 if(film)releaseFilm();
 if([3,4].includes(sceneID))story(sceneID+1);
 else if(sceneID===19){chooseEnding();return}
 else{resume();if(sceneID===6){checkpoint();engage(foe?[foe]:null)}else{aim();if(sceneID===8)announce(L('Meet the King in Sector 3','შეხვდი მეფეს მესამე სექტორში'),4);checkpoint()}}
}
function chooseEnding(){
 panel='ending';screen('panel');lastMode='story';$('panel').querySelector('h2').textContent=L('The Fate of Georgia','საქართველოს ბედი');let c=$('content');c.innerHTML='';
 for(let [id,en,ka] of [['guardian','Restore the chains','ჯაჭვების აღდგენა'],['liberator','Release Amirani','ამირანის გათავისუფლება'],['sacrifice','Surrender your power','საკუთარ ძალაზე უარის თქმა']]){
 let b=document.createElement('button');b.className='row';b.textContent=L(en,ka);b.onclick=()=>{player.ending=id;camp=14;player.winter=0;resume();aim();checkpoint();announce(L('Your choice has been recorded. The kingdom remembers.','შენი არჩევანი სამეფოს ემახსოვრება.'),6)};c.append(b)}
 c.querySelector('button')?.focus()
}
function checkpoint(pendingScene=null){
 if(player?.bout||globalThis.guardianChapter?.river?.traveling)return;
 if(globalThis.guardianChapter?.busy||descent||encounter||film||combat||!player||player.hp<=0||player.eagle||player.launch||player.dive||(player.tavern&&!globalThis.guardianChapter?.doorSave)||(player.mireTime&&pendingScene===null)||offshore?.motion||player.flight||player.traverse||(rideTransition&&pendingScene===null))return;
 let {x,s,hp,mounted}=player;
 const waiting=saba?.wait&&!saba.flight&&saba.mountBlend==null?{x:saba.x,s:saba.s,angle:saba.angle,mounted:!!saba.mounted}:null;
 let data={region:2,gonio:1,unarmed:!!player.unarmed,sabaWait:!!saba?.wait,waiting,crown:player.crown||0,vow:player.vow||null,coat:player.coat||0,winter:player.winter||0,roof:player.roof?.id||null,runner:!!player.runner,hunt:player.hunt,herb:player.herb,endurance:player.endurance,camp,x,s,hp,mounted,found:found.slice(),potions,heading,rideAngle:mounted?player.angle:null,pendingScene,ending:player.ending||null};
 if(player.mireSeen)data.mireSeen=true;
 if(player.thorns)data.thorns={...player.thorns};
 if(player.hollow)data.hollow={...player.hollow};
 if(player.guardian){data.guardian=guardianChapter.snapshot();if(player.tavern)data.heading=player.tavern.returnYaw}
 if(globalThis.weatherManager?.snapshot)data.sky=weatherManager.snapshot();
 data.meteorWait=Math.max(0,meteorWait);
 if(satchel)data.inventory=satchel.snapshot();
 if(typeof treasure!=='undefined')data.treasure=treasure.snapshot();
 if(typeof household!=='undefined')data.polarFamily=household.snapshot();
 if(typeof woodYard!=='undefined')data.woodStock=woodYard.stock;
 if(typeof saveKupre==='function'&&player.kupre)data.kupre=saveKupre(player);
 data.herd=pastures.slice(0,8).map(a=>({foal:!!a.foal,expect:a.expect}));
 saveCoast(data);if(voyage?.tour)riverTour.saveLocation(data);
 const written=crownSlot?storage.set('crown',crownSave=data):winterSlot?storage.set('winter',winterSave=data):storage.set('game',save=data);
 autosave=5;
 return written
}
function level(){if(globalThis.guardianChapter?.active)return player.guardian.complete?2:1;if(camp===1&&player?.guardian?.river?.complete)return 3;if(player?.guardian?.complete&&camp===0&&!inCrown()&&!winterActive())return 2;return inCrown()?Math.min(23,16+player.crown):winterActive()?15:Math.min(camp+1,14)}
function syncCompanion(){
 if(globalThis.guardianChapter?.active?!guardianChapter.friend:level()<4&&!player?.guardian?.river?.complete){saba=null;companionMount=null;shot=null;return}
 if(!saba){
  const r=player.mounted?.71:.46,obs=obstaclesNear(player.x,player.s,5);
  let spawn;
  formation:for(let reach of [3.1,2.1,1.35])for(let offset of [-.88,.88,-2.25,2.25,0,Math.PI]){
   let p={x:player.x+reach*sin(heading+offset),s:player.s+reach*cos(heading+offset)};
   if((!player.mounted||!palaceGround(p.x,p.s))&&freeLine(player,p,r,obs)){spawn=p;break formation}
  }
  saba=Object.assign(actor('saba'),spawn||safeSpot(player,r,4)||{x:player.x,s:player.s},{mounted:player.mounted,angle:player.angle,shot:1.2})
 }
}
function start(data,opening=false){
 if(typeof caveMap!=='undefined')caveMap.reset();
 if(typeof kajiPass!=='undefined')kajiPass.reset();
 if(player?.bout){chidaoba.hide();chidaoba.reset()}
 if(typeof villageCats!=='undefined')villageCats.reset();
 encounter=null;film=null;
 if(concert)finishCampfire();
 silence();if(!ready){let request=++launchRequest;$('next').textContent=L('Loading…','იტვირთება…');worldReady.then(()=>{if(ready&&request===launchRequest)start(data)}).catch(e=>{console.error(e);$('next').textContent=L('Reload to retry','განაახლე გვერდი')});return}
 if(!data.gonio&&data.region){
  const relocate=p=>p&&Math.abs(p.x+104)<31&&p.s>51&&p.s<109?{...p,x:p.x-228,s:p.s+(p.s>81?41:28)}:p;
  data={...relocate(data),waiting:relocate(data.waiting)};
  if(data.x> -365&&data.x< -250&&data.s>15&&data.s<200&&!gonioDeck(data.x,data.s)&&!data.coastTrip)Object.assign(data,{x:-239,s:108});
 }
 if(typeof closedGonio==='function'){
  if(closedGonio(data.x,data.s))data={...data,x:-332,s:118,heading:Math.PI,mounted:false};
  if(data.waiting&&closedGonio(data.waiting.x,data.waiting.s))data={...data,waiting:{...data.waiting,x:-334,s:117}}
 }
 if(!opening&&data.sky)globalThis.weatherManager?.resumeAt?.(data.sky);
 if(!data.region&&data.s){
 let old=[-12,0,37,84,148,201,230,239],next=[-48,0,58,198,377,520,670,720],i=clamp(old.findIndex(v=>v>=data.s),1,7);
 let s=next[i-1]+(next[i]-next[i-1])*(data.s-old[i-1])/(old[i]-old[i-1]);
 let offset=data.x-12*sin(data.s*.037)+6*sin(data.s*.067)-5*sin(data.s*.106);
 data={...data,s,x:pathX(s)+offset}
 }
 $('hud').classList.toggle('inn',false);offshore=null;voyage=null;
 if(typeof riverTour!=='undefined'){riverTour.reset();$('leaveBoat').style.display=''}
 $('hud').classList.toggle('boating',false);
 waypoint=typeof navTarget==='function'?storage.get(crownSlot?'crownPin':winterSlot?'winterPin':'waypoint',null):null;
 if(waypoint&&typeof closedGonio==='function'&&closedGonio(waypoint.x,waypoint.s)){waypoint={...stages[5]};storage.set('waypoint',waypoint)}
 camp=clamp(data.camp||0,0,14);found=data.found.slice();potions=data.potions;combat=false;shake=combo=surge=0;burst.length=0;shot=null;heading=data.heading||0;
 player=Object.assign(actor('ediseu'),{x:data.x,s:data.s,unarmed:data.unarmed===true,lastSwing:-10,hp:data.hp,stamina:100,angle:-heading,mounted:data.mounted??true,cooldown:0,immune:0});
 // Old saves could place a horse in the throne room. Keep the rider's position.
 if(player.mounted&&(typeof caverns!=='undefined'&&caverns.at(player.x,player.s)||inSnowHome(player)||inCottage(player)||palaceGround(player.x,player.s)))player.mounted=false;
 // Older checkpoints can be inside the new, wider foundations.
 const radius=player.mounted?.72:.43;
 const onWatch=!player.mounted&&roofs.some(b=>b.kind==='mosini'&&data.roof===b.id&&onRoof(b,player.x,player.s));
 const inNewLand=[4,9].includes(sector(player.x,player.s))||typeof wildlands!=='undefined'&&(wildlands.inValley(player.x,player.s)||wildlands.inGold(player.x,player.s));
 if(!onWatch&&localWalls(player.x,player.s).some(b=>(b.home||b.wildland||b.karst||gonioDeck(player.x,player.s))&&Math.abs(b.x-player.x)<b.w/2+radius&&Math.abs(b.s-player.s)<b.d/2+radius)){
  const safe=safeSpot(player,radius,inNewLand?24:9);
  if(safe)Object.assign(player,safe)
 }
 if(player.mounted&&Number.isFinite(data.rideAngle))player.angle=data.rideAngle;
 player.endurance=Number.isFinite(data.endurance)?clamp(data.endurance,0,100):100;player.tired=player.endurance<3;
 player.hunt=[1,3,5,7,9,11,13,15,31].includes(data.hunt)?data.hunt:0;player.herb=!!data.herb;
 ambientDebt=0;lastDraw=now;player.ending=data.ending||null;
 player.winter=Number.isInteger(data.winter)?clamp(data.winter,0,5):0;
 player.crown=player.winter===5&&Number.isInteger(data.crown)?clamp(data.crown,0,8):0;
 player.vow=['watch','river'].includes(data.vow)?data.vow:null;
 player.coat=Number.isInteger(data.coat)?clamp(data.coat,0,3):0;
 player.runner=!!data.runner;restoreRoof(player,data.roof);
 if(data.mireSeen)player.mireSeen=true;
 if(data.thorns)player.thorns={...data.thorns};
 if(data.hollow)player.hollow={...data.hollow};
 globalThis.guardianChapter?.restore(data.guardian);
 saba=null;syncCompanion();
 if(saba&&data.sabaWait){
  saba.wait=true;
  const q=data.waiting;
  if(q&&[q.x,q.s,q.angle].every(Number.isFinite)&&distance(q,player)>1.5&&
    (!q.mounted||!palaceGround(q.x,q.s))&&clearPoint(q.x,q.s,q.mounted?.61:.37,obstaclesNear(q.x,q.s,2)))
    Object.assign(saba,{x:q.x,s:q.s,angle:q.angle,mounted:!!q.mounted})
 }
 shower=null;meteorWait=Number.isFinite(data.meteorWait)?clamp(data.meteorWait,0,900):600+300*Math.random();
 satchel?.restore(data.inventory);
 if(typeof woodYard!=='undefined')woodYard.reset(data.woodStock);
 enemies=[];resetHerd(data.herd);resetLife();
 if(typeof restoreKupre==='function')restoreKupre(data.kupre);
 if(typeof treasure!=='undefined')treasure.reset(data.treasure);
 if(typeof household!=='undefined')household.reset(data.polarFamily);
 if(isleAt(player.x,player.s))Object.assign(horseState,shoreSpot(player));crownReset();restoreCoast(data);
 if(opening)return;
 if(globalThis.guardianChapter?.active){resume();guardianChapter.loaded();return}
 if(inCrown()&&player.crown>0&&data.pendingScene===24+player.crown){story(data.pendingScene);return}
 if(winterActive()&&player.winter>0&&data.pendingScene===19+player.winter){story(data.pendingScene);return}
 if([[],[1,watchScene],[2],[3,4,5,6],[7],[8],[11],[12],[13],[14],[15],[16],[17],[18],[19]][camp]?.includes(data.pendingScene)){story(data.pendingScene);return}
 mireWarning(player);resume();checkpoint();announce(zone(),1.6)
}
function zone(){let name=regionName(player.x,player.s);if(name)return name;if(Math.abs(player.x-riverX(player.s))<16)return L('River of Mists','ნისლის მდინარე');if(player.x<-83)return L('Western Ridge','დასავლეთის ქედი');if(player.s>612)return L('Pass of Vani','ვანის უღელტეხილი');return player.s<142?L('Svaneti','სვანეთი'):player.s<286?L('The Watchtower','საგუშაგო კოშკი'):L('Colchis','კოლხეთი')}
function makeOpponents(){
 const boss=camp===3||inCrown();
 const foes=boss?[actor('devi')]:camp===12?[Object.assign(actor('raider'),{ardazi:true})]:camp===10?[actor('raider'),actor('raider'),actor('raider')]:[actor('raider'),actor('raider')];
 foes.forEach((o,i)=>{
 o.frost=inCrown();let max=o.frost?460:o.boss?405:o.ardazi?260:camp===10?120:84;Object.assign(o,{...stageGoal(),x:stageGoal().x+(boss?0:i?1.6:-1.6),hp:max,max,wind:0,stunned:0,cooldown:.9+i*.25,angle:pi})
 });
 return foes
}
function engage(staged=null){
 const boss=camp===3||inCrown();
 if(!staged){
  checkpoint();player.mounted=false;
  if(!(inCrown()&&saba?.mounted&&!saba.flight))stopPartnerRide();
  setTransition(horseState,null);delete player.mountBlend;delete player.swordBlend;
  if(horseState){horseState.state='waiting';parkHorse(horseState,player)}
 }
 combat=true;player.dodge=player.attack=0;
 enemies=staged||makeOpponents();
 if(!staged&&distance(player,stageGoal())<3)player.s-=4;
 aim();soundMix();tone(86,1,.4,'triangle',33);if(!staged?.[0]?.nightBoss&&!boss&&!winterActive()&&!(camp===1&&player.guardian?.river?.complete))say(10,true)
}
function nearest(){let best,range=Infinity;for(const a of enemies)if(a.hp>0){let d=distance(player,a);if(d<range){best=a;range=d}}return best}
let waypoint=null;
function aim(){
 let o=combat?objective():waypoint||objective();
 if(!combat&&o&&typeof routePoint==='function'&&!(winterActive()&&!waypoint&&distance(player,o)<63&&freeLine(player,o,.65))){recalcRoute(true);o=routePoint()||o}
 if(o)heading=Math.atan2(o.x-player.x,o.s-player.s)
}
function action(k){
 if(mode==='play'&&globalThis.guardianChapter?.river?.traveling&&guardianChapter.river.travelInput(k))return;
 if(mode==='play'&&typeof kajiPass!=='undefined'&&kajiPass.skip())return;
 if(mode==='play'&&typeof kajiPass!=='undefined'&&(kajiPass.traveling||k==='KeyE'&&kajiPass.use(player)))return;
 if(mode==='play'&&player?.bout){chidaoba.control(k);return}
 if(mode==='play'&&k==='KeyE'&&player&&typeof chidaoba!=='undefined'&&chidaoba.enter(player))return;
 if(k==='KeyE'&&mode==='play'&&typeof blackthorn!=='undefined'&&blackthorn.inside(player)){
  if(wakePlayer()||blackthorn.use())return
 }
 if(mode==="play"&&globalThis.guardianChapter?.action(k))return;
 if(wakePlayer())return;
 if(mode==='play'&&k==='KeyE'&&typeof riverfolk!=='undefined'&&riverfolk.use(player))return;
 if(mode==='play'&&player?.dive)return;
 if(mode==='play'&&player?.eagle?.phoenix){
  if(k==='KeyH'||k==='KeyZ')callEagle(player);
  else if(k==='KeyE')phoenix.roll(player);
  return
 }
 if(mode==='play'&&k==='Space'&&typeof headwaters!=='undefined'&&headwaters.dive(player))return;
 if(mode==='play'&&typeof riverTour!=='undefined'){
  if(k==='KeyE'&&riverTour.interact())return;
  if(voyage?.tour)return
 }
 if(mode==='play'&&player?.bathing&&k!=='KeyE')delete player.bathing;
 if(player?.petCat&&k==='KeyE')return;
 if(player?.petCat&&['KeyH','KeyZ','Space','KeyJ','KeyK','KeyF'].includes(k))villageCats.reset();
 if(mode==='play'&&k==='KeyE'&&typeof headwaters!=='undefined'){
  if(headwaters.toggle(player)||treasure.open(player))return;
  const local=snowVillage.nearby(player);
  if(local){snowVillage.speak(local);return}
  if(headwaters.wet(player))return
 }
 if(mode==='play'&&typeof headwaters!=='undefined'&&headwaters.wet(player)&&['Space','KeyH','KeyZ','KeyJ','KeyK'].includes(k))return;
 if(player?.petFox&&k!=='KeyE')delete player.petFox;
 if(mode==='play'&&k==='KeyE'){
  const elder=nearbyElder(player);
  if(elder){greetElder(elder);return}
  if(typeof kupreInteract==='function'&&kupreInteract(player))return;
  if(typeof villageCats!=='undefined'&&villageCats.pet(player))return;
  if(typeof petFox==='function'&&petFox(player))return;
  if(typeof petPenguin==='function'&&petPenguin(player))return;
  if(typeof petBear==='function'&&petBear(player))return
 }
 if(player?.fishing&&k!=='KeyF'&&k!=='KeyI')player.fishing=null;
 if(player?.launch||player?.traverse?.kind==='hop')return;
 if(mode==='play'&&!player.mounted&&(inCottage(player)||inSnowHome(player))&&['KeyE','KeyH','KeyZ','KeyY','Space'].includes(k)){
  if(k!=='Space')announce(L('Step outside first','ჯერ გარეთ გადი'),1.5);
  return
 }
 if(mode==='play'&&k==='KeyH'){callEagle(player);return}
 if(mode==='play'&&k==='KeyZ'&&!player.eagle&&typeof phoenix!=='undefined'){callEagle(player,true);return}
 if(player?.eagle)return;
 if(mode==='play'&&k==='KeyI'){satchel?.open();return}
 if(mode==='play'&&k==='KeyF'){satchel?.gather();return}
 if(player?.flight||rideTransition)return;
 if(mode==='play'&&k==='KeyE'&&player.mounted&&player.speed>8.5&&sprintHeld()&&!combat&&!player.rear){
  ridingVault(player);return
 }
 if(voyage){if(k==='KeyT')landBoat(false);return}
 if(player&&mode==='play'&&(player.tavern||atInn(player))&&innAction(k))return;
 if(player&&mode==='play'&&!offshore&&k==='KeyE'&&eatFruit(player))return;
 if(player&&mode==='play'&&seaAction(k))return;
 if(k==='KeyT'&&!combat&&riverLanding(player)>=0){embark(riverLanding(player));return}
 if(k==="Tab")aim();if(k==="KeyR"){if(player.hp>=100||!potions){announce(L("Cannot heal","განკურნება შეუძლებელია"),1);return} player.hp=Math.min(100,player.hp+47);potions--;bell(742);checkpoint()}
 let p=player;if(!p||mode!=='play')return;
 if(k==='KeyY'){selectSteed();return}
 if(p.traverse?.hang&&k==='Space'){p.traverse.hang=false;p.traverse.pulled=true;return}
 if(k==='KeyL'&&!combat&&saba){orderSabaWait();checkpoint();announce(saba.wait?L('Saba will wait here','საბა აქ დაგელოდება'):L('Saba is following','საბა მოგყვება'));return}
 if(k==='KeyB'&&!combat&&p.mounted&&!p.rear&&p.speed<.5&&p.endurance>=6){p.rear=1.18;p.endurance-=6;effect('neigh',.4);return}
 if(p.rear>0)return;
 if(k==='KeyT'&&(crownAction()||winterAction()))return;
 if(p.traverse)return;
 if(k==='KeyU'&&!p.mounted&&!p.dodge&&!p.tavern&&!p.freshWater){
  if(p.attack)p.switchStyle=!p.switchStyle;
  else changeStyle(p);
  return
 }
 if(k==='KeyE'&&p.roof){announce(L('Climb down before calling your horse','ჯერ სახურავიდან ჩამოდი'));return}
 if(k==='Space'&&!p.mounted&&!combat&&useMosiniLadder(p))return;
 if(k==='Space'&&p.mounted){riderJump();return}
 if(k==='Space'&&!p.mounted&&!combat&&!p.spirit){
  const [dx,ds]=input();
  if(p.s>=730&&(p.roof||dx||ds||keys.KeyG)&&beginLeap(p,dx,ds,false,!p.roof))return;
  if(!p.attack&&!p.dodge&&!p.guard&&!p.rally&&!p.land)footJump(p,dx,ds);
  return
 }
 if(k==='KeyV'){inspectHero();return}
 if(k==='KeyE'&&!p.dodge)whistleHorse();
 if(k==='KeyT')talk();
 if(k==='Space'&&!rideTransition&&p.stamina>=24&&p.dodge<=0&&p.cooldown<=0){
 let [x,z]=input();p.dx=x;p.dz=z;if(!x&&!z&&p.spirit){
  const side=freeLine(p,{x:p.x+cos(heading)*2,s:p.s-sin(heading)*2},.42)?1:-1;
  p.dx=side*cos(heading);p.dz=-side*sin(heading)
 }else if(!x&&!z){p.dx=sin(heading)*(combat?-1:1);p.dz=cos(heading)*(combat?-1:1)}
 p.dodge=.42;p.immune=.53;p.stamina-=24;p.cooldown=.55;p.attack=0;p.queueCut=0;noise(.34,.24,750)
 }
 if(k==='KeyJ'&&!guardInput()){player.guard=false;strike(true)}
}
// The same normalized clock drives the poses, whoosh and contact window.
// Each profile sets seconds, stamina, reach adjustment, cone cosine and sound.
const swordMoves=[
 [.49,13,0,-.22,'sword-cut',1], [.46,13,0,-.22,'sword-cut',1.1],
 [.61,16,.1,.36,'sword-cut',.74], [.45,13,.38,.77,'sword-point',1],
 [.52,13,.05,.12,'sword-cut',.89], [.48,13,0,-.35,'sword-cut',1.18],
 [.39,10,.29,.51,'sword-point',1.19]
];
const cutOrder=[0,3,2,1,4,5],pointOrder=[3,0,2,5,4,1];
// A jab, rear cross, compact left hook, and a rising counter. Like cuts,
// duration, energy, reach and facing use the contact clock below.
const fistMoves=[[.34,7,-1.16,.48],[.4,9,-1.06,.42],[.49,11,-1.16,.18],[.39,8,-1.09,.37]];
function changeStyle(p){
 p.unarmed=!p.unarmed;p.switchStyle=false;
 p.lastSwing=-10;p.queueCut=p.counterUntil=0;
 p.bladeRest=4;p.fistReady=p.unarmed?.14:0;
 announce(p.unarmed?L('Bare hands','ხელჩართული ბრძოლა'):L('Sword','ხმალი'),1.25)
}
function fistSound(strong=false){
 noise(.115,strong?.37:.26,strong?610:850);tone(strong?125:166,.115,.14,'sine',51)
}
function strike(buffer=false){
 const p=player;
 if(p.mounted||rideTransition||p.traverse||p.flight||p.dodge>0||p.guard||p.eagle||p.launch||p.bout)return;
 if(p.unarmed&&(p.stow??.64)<.64){
  if(buffer)p.queueCut=now+.35;
  return
 }
 if(p.attack>0){
  if(buffer&&p.attack<=.145)p.queueCut=now+.18;
  return
 }
 const chain=now-p.lastSwing<1.01,idx=chain?(combo+1)%(p.unarmed?3:6):0;
 if(!chain)p.leadThrust=!!(keys.KeyW||keys.ArrowUp||stickY>.44);
 const riposte=p.counterUntil>now;
 let moveId=(p.leadThrust?pointOrder:cutOrder)[idx];
 if(!chain&&(keys.KeyA||keys.ArrowLeft||stickX<-.45))moveId=4;
 if(!chain&&(keys.KeyD||keys.ArrowRight||stickX>.45))moveId=5;
 if(riposte)moveId=6;
 if(p.unarmed)moveId=riposte?3:idx;
 const spec=(p.unarmed?fistMoves:swordMoves)[moveId];
 if(p.stamina<spec[1])return;
 p.drawFrom=p.stow??.64;p.bladeRest=0;
 if(p.unarmed){p.stow=.64;p.fistReady=1}
 p.attack=p.cutDuration=spec[0];p.stamina-=spec[1];p.struck=false;
 p.queueCut=p.counterUntil=0;p.cutSound=false;
 combo=idx;p.combo=moveId;p.lastSwing=now
}
function bladeBeat(p){
 if(!p.attack||p.struck)return false;
 const phase=1-p.attack/(p.cutDuration||.49),spec=swordMoves[p.combo]||swordMoves[0];
 if(!p.cutSound&&phase>=.26){
  if(p.unarmed)noise(.09,.085,1220);
  else effect(spec[4],.73,spec[5],p.combo===5?.16:-.12);
  p.cutSound=true
 }
 return phase>=.45
}
const moveAxes=[0,0];
function input(){
 let x=+(keys.KeyD||keys.ArrowRight||0)-+(keys.KeyA||keys.ArrowLeft||0)+stickX,z=+(keys.KeyW||keys.ArrowUp||0)-+(keys.KeyS||keys.ArrowDown||0)+stickY;
 let n=Math.max(1,Math.hypot(x,z));moveAxes[0]=(x*cos(heading)+z*sin(heading))/n;moveAxes[1]=(z*cos(heading)-x*sin(heading))/n;return moveAxes
}
function face(a,x,z,dt){if(Math.abs(x)+Math.abs(z)<.015)return;let ang=Math.atan2(-x,z)-a.angle;a.angle+=Math.atan2(sin(ang),cos(ang))*Math.min(1,dt*16)}
// Active particles occupy the prefix. Recycle expired slots in place.
const sparkPool=Array.from({length:224},()=>({x:0,s:0,y:0,vx:0,v:0,life:0}));
function sparksAt(a){
 for(let j=0;j<14&&burst.length<sparkPool.length;j++){
  const o=sparkPool[burst.length];
  o.x=a.x;o.s=a.s;o.y=1.38;o.vx=rand()*6-3;o.v=rand()*4;o.life=.17+rand()*.24;
  burst.push(o)
 }
}
function advanceSparks(dt){
 for(let i=burst.length-1;i>=0;i--){
  const o=burst[i];
  if((o.life-=dt)<=0){
   const last=burst.pop();
   if(i<burst.length){burst[i]=sparkPool[i]=last;sparkPool[burst.length]=o}
   continue
  }
  o.x+=o.vx*dt;o.y+=o.v*dt;o.v-=dt*8
 }
}
function hit(a,d){
 if(a.immortal)return;
 let p=player,spec=(p.unarmed?fistMoves:swordMoves)[p.combo]||swordMoves[0];
 if(p.struck||!freeLine(p,a,.03)||d>(a.boss?3.91:2.96)+spec[2])return;
 if(d>.65&&((a.s-p.s)*cos(p.angle)-(a.x-p.x)*sin(p.angle))<d*spec[3])return;
 let power=(p.combo===2?45:p.combo===6?36:28)+found.length*6+(player.guardian?.seals?5:0);
 if(p.unarmed)power=[16,21,29,33][p.combo];
 if(a.keeper)return guardianChapter.hit(a,power);
 if(a.boss&&a.wind>0&&opts.difficulty>0){power=Math.floor(power*.2);bell(1230);announce(L('Guard or dodge','დაიცავი თავი ან აირიდე'),.65)}
 if(a.shield&&a.wind<=0&&a.attack<=0&&a.stunned<=0)power=Math.max(12,Math.round(power*.58));
 if(a.stunned>0)power+=20;
 a.hp-=power;a.hurt=.23;shake=.065;
 let kb=p.unarmed?(p.combo<2?.065:.21):a.boss?.16:.48;move(a,kb*(a.x-p.x)/Math.max(.4,d),kb*(a.s-p.s)/Math.max(.4,d));
 if(!a.boss&&p.combo===2)a.wind=0;
 if(p.unarmed){fistSound(p.combo>=2);p.struck=true}
 else{effect('sword-mail',.82,p.combo===2?.8:1+.03*(p.combo||0));sparksAt(a)}
 if(a.hp<=0){p.hp=Math.min(100,p.hp+9);a.wind=0}
}
// A short click spans at least one simulation frame. A held mouse button
// is separate from K, touch and the temporary gamepad input object.
function guardInput(){return !!(keys.KeyK||keys.mouseGuard||keys.guardUntil>now)}
function pressGuard(e){
 if(e.button!==2||mode!=='play'||e.target.closest('button,select,#radar,#stick,#actions'))return;
 const p=player;
 if(!p||p.eagle||p.mounted||rideTransition||p.flight||p.launch||p.traverse||p.tavern||offshore||voyage)return;
 keys.mouseGuard=true;keys.guardUntil=now+.38;
 drag=null;
 // A defensive input interrupts a swing before the next damage frame.
 if(p.attack>0){p.attack=0;p.struck=true;p.queueCut=0}
}
function releaseGuard(e){if(e.button===2)delete keys.mouseGuard}
function enemyHit(a,d){
 let p=player;if(!freeLine(a,p,.03)||d>(a.boss?4.55:2.52)||p.immune>0)return;
 if(p.guard&&p.stamina>=8&&now-p.guardStart<=.21){
  p.guardStart=-1;p.stamina=Math.min(100,p.stamina+10);a.stunned=1.85;a.hurt=.27;p.immune=.48;shake=.065;
  p.counterUntil=now+1.05;if(p.unarmed)fistSound();else{sparksAt(a);effect('sword-parry',.82)}announce(L('Perfect parry · Strike now','ზუსტი მოგერიება · შეუტიე'),1.25);return
 }
 if(p.guard&&p.stamina>=8){p.stamina-=8;if(p.unarmed)fistSound();else{effect('sword-block',.78);sparksAt(p)}a.cooldown+=.68;a.stunned=1.1;p.immune=.29;shake=.036;announce(L('Counter now','ახლა შეუტიე'),.85);return}
 if(!a.boss)effect('sword-mail',.58,.84);
 p.hp-=(a.boss?26:14)*[.48,1,1.52][opts.difficulty];p.hurt=.41;p.immune=.59;shake=.123;noise(.4,.54,740);tone(115,.28,.23,'sawtooth',39);
 if(p.hp<=0){p.hp=0;menu('dead');tone(123,.93,.3,'triangle',48)}
}
function inSnowHome(p){return typeof snowVillage!=='undefined'&&snowVillage.inside(p)}
function move(p,x,z){
 let ox=p.x,os=p.s;p.x=clamp(p.x+x,worldEdge.minX,worldEdge.maxX);p.s=clamp(p.s+z,worldEdge.minS,worldEdge.maxS);
 if(combat&&enemies[0]?.levy&&guardianChapter.river.bounds(p))return;
 const steed=p.mounted||p===horseState||p===companionMount;
 resolveBarriers(p,ox,os);
 if(combat&&p===player&&!globalThis.guardianChapter?.fighting){let c=stageGoal(),d=distance(p,c);if(d>14){p.x=c.x+(p.x-c.x)*14/d;p.s=c.s+(p.s-c.s)*14/d}}
 nearby(p.x,p.s,7,b=>{if(!b.hit||Math.abs(b.s-p.s)>6||Math.abs(b.x-p.x)>6)return;
 let d=distance(p,b),r=b.hit+(p.mounted||p===horseState||p===companionMount?.61:.37);if(d===0)p.x+=r;else if(d<r){p.x=b.x+(p.x-b.x)*r/d;p.s=b.s+(p.s-b.s)*r/d}});
 resolveBarriers(p,ox,os)

 // Deflect side-on approaches without pushing either horse through a wall.
 if(p===player&&p.mounted&&saba?.mounted&&!saba.flight&&distance(p,saba)<1.46){
  let gap=distance(p,saba),limit=Math.min(1.46,Math.hypot(ox-saba.x,os-saba.s));
  if(gap<limit){
   let q={x:saba.x+(p.x-saba.x)*limit/(gap||1),s:saba.s+(p.s-saba.s)*limit/(gap||1)};
   if(gap>.001&&clearPoint(q.x,q.s,.62,obstaclesNear(q.x,q.s,2))&&!palaceGround(q.x,q.s))Object.assign(p,q);
   else{p.x=ox;p.s=os}
  }
 }
 if(steed){
  if(typeof caverns!=='undefined')caverns.gate(p,ox,os);
  if(inSnowHome(p)&&!inSnowHome({x:ox,s:os})){p.x=ox;p.s=os}
  if(palaceGround(p.x,p.s)&&!palaceGround(ox,os)){p.x=ox;p.s=os}
  // Check the front and hindquarters in addition to the central collider.
  // Only block movement deeper into a wall. Reversing must remain possible.
  if(p.mounted&&Number.isFinite(p.angle)&&(ox!==p.x||os!==p.s)){
   const b=sin(p.angle),c=cos(p.angle),lead=(p.s-os)*c-(p.x-ox)*b>=0?.81:-.68;
   const X=p.x-lead*b,S=p.s+lead*c,obs=obstaclesNear(X,S,1.4);
   if(palaceGround(X,S)||!clearPoint(X,S,.32,obs)&&clearPoint(ox-lead*b,os+lead*c,.32,obs)){p.x=ox;p.s=os}
  }
 }
 if(!maySwim(p)&&isleAt(ox,os)&&dryDistance(p.x,p.s)<.32){p.x=ox;p.s=os}
 p.s=clamp(p.s,worldEdge.minS,worldEdge.maxS);p.x=clamp(p.x,beachEdge(p),worldEdge.maxX)
}
// Explore the immediate area without tying a companion's feet to the camera.
// Keep a retreat to Ediseu open before committing to a point of interest.
function companionGoal(a,p,gap,dt){
 const r=a.mounted?.71:.45;
 const ride=!!a.mounted,still=p.speed<.16;
 if(!a.roam||a.roam.ride!==ride)a.roam={ride,side:1,until:0,checking:0,seen:true};
 const state=a.roam;
 if(now>=state.checking){
  state.seen=gap<2||freeLine(a,p,.24);
  state.checking=now+.23
 }
 if(gap>(ride?(still?6.15:8.45):6.6)||!state.seen||p.rally||p.spirit){
  if(!state.returning){a.path=null;a.routeTime=0}
  state.returning=true
 }
 else if(gap<(ride?(p.speed>6?5.45:4.4):3.3))state.returning=false;
 if(state.returning){
  state.outing=null;state.parked=false;state.until=0;state.still=false;
  // A direct approach stops outside the player's collision capsule.
  const f=Math.min(.82,(ride?2.62:1.95)/Math.max(.1,gap));
  return {x:p.x+(a.x-p.x)*f,s:p.s+(a.s-p.s)*f}
 }
 // A stopped horse looks for room to amble on the same flank, away
 // from the rider, the cliff edges, wet ground and narrow crossings.
 if(ride){
  if(!still){
   if(state.still||!state.cruise){
    state.parked=false;state.cruise=true;state.still=false;state.outing=null;
    state.until=now+2.15+rand()*.88;state.width=state.lead=state.offset=state.advance=0;
    a.routeTime=0
   }
   if(now>=state.until){
    state.until=now+3.6+rand()*4.8;
    // Alternate between taking the lead and lingering on the verge.
    state.width=.14+rand()*2.94;state.lead=state.ahead?-2.7-rand()*2.1:1.6+rand()*2.34;
    state.ahead=!state.ahead
   }
   const k=1-Math.exp(-dt*1.13);
   state.offset+=(state.width-state.offset)*k;
   state.advance+=(state.lead-state.advance)*k;
   return p
  }
  state.cruise=false;
  if(!state.still){
   state.still=true;state.until=now+3.65+rand()*1.53;state.outing=null
  }
  if(state.outing&&(distance(a,state.outing)<.5||a.stalled>.46||now>state.until)){
   state.outing=null;a.path=null;a.routeTime=0;state.until=now+3+rand()*3
  }
  if(!state.outing&&now>state.until){
   state.until=now+5.4+rand()*3;
   if(!rideTransition&&!p.flight&&!p.rear&&!(a.narrowUntil>now)&&
      !inYard()&&Math.abs(p.x-riverX(p.s))>12&&p.x>shoreX(p.s)+9){
    for(let i=0;i<18;i++){
     const yaw=a.angle+(rand()-.5)*3.25,d=2.45+rand()*3.15;
     const q={x:a.x-sin(yaw)*d,s:a.s+cos(yaw)*d},gapEnd=distance(q,p);
     if(gapEnd<2.65||gapEnd>5.92||mireDepth(q.x,q.s)>0||palaceGround(q.x,q.s)||isSea(q.x,q.s))continue;
     if(Math.abs(q.x-riverX(q.s))<10||Math.abs(floorLevel(q.x,q.s)-floorLevel(a.x,a.s))>.8)continue;
     const near=clamp(((p.x-a.x)*(q.x-a.x)+(p.s-a.s)*(q.s-a.s))/(d*d),0,1);
     if(Math.hypot(a.x-p.x+near*(q.x-a.x),a.s-p.s+near*(q.s-a.s))<1.96)continue;
     if(!freeLine(a,q,.84)||!freeLine(p,q,.78))continue;
     state.parked=true;state.outing=q;a.routeTime=0;a.path=null;break
    }
   }
  }
  return state.outing||p
 }
 if(still){
  if(!state.still){
   state.until=now+1.55+rand()*2;state.still=true;state.outing=null
  }
  if(now>=state.until){
   state.until=now+3.1+rand()*4.3;state.outing=null;
   for(let i=0;i<10;i++){
    const yaw=2*pi*rand(),reach=2.4+rand()*3.45;
    const q={x:p.x+sin(yaw)*reach,s:p.s+cos(yaw)*reach};
    if(distance(a,q)<1.55||distance(a,q)>6.4||!freeLine(a,q,r)||!freeLine(p,q,r))continue;
    if(mireDepth(q.x,q.s)>0||palaceGround(q.x,q.s)!==palaceGround(p.x,p.s)||Math.abs(floorLevel(q.x,q.s)-floorLevel(p.x,p.s))>1.15)continue;
    state.outing=q;a.routeTime=0;break
   }
  }
  if(!state.outing||distance(a,state.outing)<.42){
   state.outing=null;a.path=null;a.routeTime=0;
   return {x:a.x,s:a.s}
  }
  return state.outing
 }
 if(state.still||now>=state.until){
  state.still=false;state.until=now+2.6+3.5*rand();
  state.side=(rand()<.23?-1:1)*state.side;
  state.width=1.55+rand()*1.86;
  state.lead=rand()*5.7-4.5;state.pace=.76+rand()*.34
 }
 const c=cos(p.angle),b=sin(p.angle);
 const width=state.side*state.width,lead=state.lead;
 const q={x:p.x+c*width-b*lead,s:p.s+b*width+c*lead};
 if(freeLine(p,q,r)&&(p.mireTime||mireDepth(q.x,q.s)<=0))return q;
 return {x:p.x+2*b,s:p.s-2*c}
}
function waitForSaba(goal){
 const a=saba,p=player;
 if(!goal||!a||a.wait||combat||p.mireTime||p.traverse||p.roof)return false;
 const gap=distance(p,a);
 if(!p.rally){
  // Long discontinuities are restores/fast travel. Normal follow logic
  // resolves those separately without interrupting the destination scene.
  if(!(p.odometer>.1)||gap<3.65||gap>38||a.arrivedAt===goal)return false;
  p.rally={goal,since:now};a.routeTime=0;a.path=null;
  a.answerAt=0;
 }
 if(now-p.rally.since<1.85||gap>3.6&&now-p.rally.since<6)return true;
 a.arrivedAt=goal;delete p.rally;return false
}
function follow(dt,target){
 let p=player,a=saba;if(!a||a.catMeal)return;
 if(partnerTick(dt)||a.wait&&!combat){
  if(!a.flight&&a.wait)a.speed=0;
  if(!a.speed&&!a.flight){a.saddleSpeed=0;a.bank=0}
  advanceWalk(a,companionMount?.transition?.type==='walk'?a.speed*dt:0,dt);return
 }

 let gap=distance(p,a);
 if(!combat&&!p.traverse&&!p.roof&&!p.flight&&(gap>38||gap>8&&a.stalled>2.4)){
  // Rejoin behind the camera only after losing a route, never inside a solid.
  for(let d of [7,5,3]){let q=safeSpot({x:p.x-d*sin(heading),s:p.s-d*cos(heading)},a.mounted?.78:.47,2);
   if(q&&(!a.mounted||!palaceGround(q.x,q.s))&&freeLine(q,p,a.mounted?.62:.4)){Object.assign(a,q,{path:null,routeTime:0,stalled:0});break}
  }
 }
 gap=distance(p,a);
 const free=!target&&!a.jumpCue&&!inRoyalHall(p.x,p.s);
 const goal=free?companionGoal(a,p,gap,dt):null;
 const regroup=!!(free&&a.roam?.returning);
 // Hold formation in the lead horse's frame, independent of camera motion.
 const exploring=free&&a.mounted&&!!a.roam.outing&&!regroup;
 if(a.mounted&&!target&&!a.jumpCue&&!exploring&&p.speed<.16&&gap<(regroup?3.45:a.roam?.parked?6.15:4.6)&&gap>1.6){
  a.speed=a.saddleSpeed=0;a.bank=(a.bank||0)*Math.exp(-8*dt);a.path=null;a.routeTime=0;a.stalled=0;return
 }
 let tx=goal?.x??p.x,tz=goal?.s??p.s;
 if(a.mounted&&!exploring){
  let c=cos(p.angle),b=sin(p.angle),lateral=(a.x-p.x)*c+(a.s-p.s)*b;
  if(!a.flank||a.flank*lateral< -1.15)a.flank=lateral>0?1:-1;
  const ease=clamp(1-p.speed/9,0,1)*clamp((p.odometer||0)/18,0,1);
  let side=(2.55+.76*ease*sin(now*.49))*a.flank,lead=clamp(.16*p.speed-.84+ease*1.2*sin(now*.81),-2.4,1.56);
  if(free&&a.roam.cruise&&!regroup){
   const open=clamp((8.4-gap)/2,0,1);
   side+=a.flank*a.roam.offset*open;lead+=a.roam.advance*open
  }
  // Go single file across a narrow span or through a gate. Stay behind
  // until both riders can safely return to riding abreast.
  if(!(a.checkLane>now)){
   const lane={x:p.x+side*c-lead*b,s:p.s+side*b+lead*c};
   // Allow a galloping horse time to tuck in before an obstacle on its flank.
   const look=Math.min(8,p.speed*.65);
   const tight=look>3&&!freeLine(lane,{x:lane.x-b*look,s:lane.s+c*look},.89);
   if(tight||crossings(p.s)<3.8&&Math.abs(p.x-riverX(p.s))<11||!freeLine(p,lane,.74)||palaceGround(lane.x,lane.s)||isSea(lane.x,lane.s)||!p.mireTime&&mireDepth(lane.x,lane.s)>0)a.narrowUntil=now+.86;
   a.checkLane=now+.19
  }
  if(a.narrowUntil>now){side=0;lead=-3.25}
  if(!regroup||a.narrowUntil>now||p.speed>5&&gap<7.5){tx=p.x+side*c-lead*b;tz=p.s+side*b+lead*c}
 }
 if(target){let flank=a.mounted?5.25:2.45;tx=p.x-flank*cos(heading);tz=p.s+flank*sin(heading)}
 if(inRoyalHall(p.x,p.s)){tx=p.x-.97*cos(p.angle)+1.32*sin(p.angle);tz=p.s-.97*sin(p.angle)-1.32*cos(p.angle)}
 if(!(a.routeTime>now)||a.mounted&&a.path?.length===1&&Math.hypot(a.path[0].x-tx,a.path[0].s-tz)>2.5){
  a.routeTime=now+(a.mounted?.17:.38);let q=safeSpot({x:tx,s:tz},a.mounted?.72:.48,3);a.path=q&&distance(a,q)<32?walkRoute(a,q,a.mounted?.68:.43):null}
 if(a.mounted&&regroup&&gap>7.5&&a.path?.length===1&&freeLine(a,{x:tx,s:tz},.7))a.path=null;
 if(a.path?.length){if(distance(a,a.path[0])<.45)a.path.shift();if(a.path.length){tx=a.path[0].x;tz=a.path[0].s}}
 let dx=tx-a.x,dz=tz-a.s,d=Math.hypot(dx,dz);
 if(a.mounted&&!target&&autoClearRail(a,p))return;
 let speed=d<.35?0:Math.min(a.mounted?16:6,p.speed+(a.mounted?7:5),d*3.4);
 if(free&&!a.mounted){
  const blend=clamp((gap-3)/5,0,1);
  const amble=p.speed<.16?1.18:Math.max(1.48,p.speed*(a.roam.pace||.9));
  const rush=6.5;
  const desired=regroup?Math.max(amble,Math.min(rush,p.speed+3.4+blend*3)):amble+(rush-amble)*blend*.78;
  speed=d<.36?0:Math.min(desired,d*2.45);
  speed=clamp(speed,Math.max(0,a.speed-9*dt),a.speed+dt*(regroup?8.2:4.4))
 }
 if(a.mounted){
  if(free&&a.roam.cruise&&!regroup&&!exploring&&!(a.narrowUntil>now)&&gap<7.8){
   const pace=clamp(p.speed+1.35*cos(now*1.44)+1.72*sin(now*.79),1.95,16);
   speed=Math.min(speed,pace+Math.max(0,d-3)*1.32)
  }
  if(exploring)speed=Math.min(1.65,a.speed+2.1*dt,speed);
  let angle=d>.36?Math.atan2(-dx,dz):target?Math.atan2(a.x-target.x,target.s-a.s):p.angle;
  if(a.jumpCue)angle=Math.atan2(-a.jumpCue.dx,a.jumpCue.ds);
  let yaw=steerYaw(a,angle,dt*(a.jumpCue?5.6:4.4-.12*Math.min(a.speed,16)));
  speed*=Math.max(0,cos(yaw));
  speed=clamp(speed,a.speed-26*dt,a.speed+17*dt);
  a.bank=(a.bank||0)+(-clamp(yaw,-1,1)*.096*clamp(speed/7,0,1)-(a.bank||0))*(1-Math.exp(-dt*6));
  dx=-sin(a.angle);dz=cos(a.angle)
 }else if(d>.1){dx/=d;dz/=d}else{speed=0}
 let ox=a.x,os=a.s;
 if(speed>0){
  let end={x:a.x+dx*dt*speed,s:a.s+dz*dt*speed};
  if(distance(end,p)>Math.min(a.mounted?1.72:.95,gap))move(a,dx*dt*speed,dz*dt*speed)
 }
 a.speed=Math.hypot(a.x-ox,a.s-os)/dt;a.odometer=(a.odometer||0)+a.speed*dt;
 advanceWalk(a,a.speed*dt,dt);
 a.stalled=d>1.8&&a.speed<.32?(a.stalled||0)+dt:0;
 if(a.mounted&&!(a.landed>now))gaitSound(a,a.speed,dt,.26);
 if(!a.mounted){
  if(target||a.speed>.1)face(a,target?target.x-a.x:dx,target?target.s-a.s:dz,dt);
  else if(!a.roam?.outing)face(a,p.x-a.x,p.s-a.s,dt*.33)
 }
 a.shot-=dt;
 if(!target){a.shot=1.05;a.drawing=false;a.aimYaw=0;return}
 a.aimYaw=clamp(Math.atan2(sin(Math.atan2(a.x-target.x,target.s-a.s)-a.angle),cos(Math.atan2(a.x-target.x,target.s-a.s)-a.angle)),-1.18,1.18);
 a.drawing=a.shot<=.68&&freeLine(a,target,.06);
 if(a.shot<=0&&a.drawing){
 a.drawing=false;a.shot=a.mounted?3.65:4.3;shot=arrowShot;shot.life=.26;shot.target=target;tone(420,.23,.08,'triangle',100);if(!target.keeper)target.hp=Math.max(1,target.hp-9)
 }}
let lastDraw=0,ambientDebt=0;
// Exposure belongs to a single uninterrupted visit, counted in game
// seconds. Apply only the fraction of a simulation step past the deadline.
function mireWarning(p){
 const box=$('mireWarning'),elapsed=p.mireTime||0;
 box.hidden=!elapsed;
 if(!elapsed)return;
 const limit=Math.max(0,15-elapsed),unsafe=elapsed>=15;
 box.className=unsafe?'toxic':limit<=5?'urgent':'';
 $('mireClock').textContent=String(Math.ceil(limit)).padStart(2,'0');
 $('mireLabel').textContent=unsafe?L('Leave the fog','დატოვე ნისლი'):L('Poison mist','შხამიანი ნისლი');
 $('mireCost').textContent=unsafe?L('Losing 1 HP per second','წამში −1 სიცოცხლე'):L('Until health loss','სიცოცხლის კლებამდე');
 $('mireBar').style.width=limit/15*100+'%'
}
function mireTick(p,dt){
 const t=p.mireTime||0;
 if(mireDepth(p.x,p.s)<=0){
  if(t){
   if(p.spirit){p.spirit.bolts.length=0;p.spirit=null;announce(L('The mist releases you','ნისლმა გაგათავისუფლა'),1.35)}
   p.mireTime=0;lastHud=-100;autosave=0;mireWarning(p)}
  return false
 }
 const sum=t+dt,elapsed=p.mireTime=Math.abs(sum-Math.round(sum))<1e-9?Math.round(sum):sum;
 if(!t){lastHud=-100;mireWarning(p);noise(.94,.092,380)}
 if(Math.floor(t)!==Math.floor(elapsed)&&elapsed>=10&&elapsed<15)tone(312, .34,.068,'sine',169);
 if(t<15&&elapsed>=15){tone(107,1.35,.12,'triangle',39);lastHud=-100}
 if(elapsed>15){
  p.hp=Math.max(0,p.hp-(elapsed-Math.max(t,15)));
  if(p.hp<1e-6){p.hp=0;menu('dead');tone(123,.93,.3,'triangle',48);return true}
 }
 return false
}
const heroTimers=['attack','hurt','immune','cooldown','dodge'],noMotion=[0,0];
const markerReach=[4.7,11,5,12,5];
function update(dt,draw=true,elapsed=dt,frameDt=dt){
 if(globalThis.guardianChapter?.river?.traveling){guardianChapter.river.travelTick(dt,draw,frameDt);lastDraw=now;return}
 if(typeof kajiPass!=='undefined'&&kajiPass.reveal(dt,draw))return;
 if(typeof kajiPass!=='undefined'&&kajiPass.traveling){kajiPass.tick(dt,draw,frameDt);return}
 if(player?.bout){
  now+=dt;chidaoba.tick(dt);
  if(draw&&player.bout){chidaoba.render(frameDt);lastDraw=now}
  return
 }
 // Suspend world simulation, quest timers and controls for both directions.
 const resting=!!concert;
 if(typeof household!=='undefined'&&player.s>1040&&player.x<=304)household.tick(elapsed);
 if(!resting&&(player.dive||player.bathing||player.freshWater||(typeof household!=="undefined"&&household.observing(player))))idleSeconds=0;
 else if(!resting&&player.s>1200&&typeof polarBusy==='function'&&polarBusy())idleSeconds=0;
 else if(!resting)restTick(elapsed,player);
 if(concert){
  if(resting)advanceCampfire(elapsed);
  if(draw&&mode==='play'){paintWorld(frameDt);if(!concert)hud(nearest())}
  lastDraw=now;return
 }
 now+=dt;
 if(burst.length)advanceSparks(dt);
 if(shot&&shot.life>0)shot.life-=dt;
 if(typeof riverTour!=='undefined'&&riverTour.boat.state==='return')riverTour.advance(dt);
 if(typeof easternPass!=='undefined')easternPass.tick(dt,player);
 // Flight and boarding bypass the ground simulation. Keep the surf fade
 // continuous on those paths too, including when flying back inland.
 if(positionalVoices.size)updateVoices();
 if(!player.tavern&&!voyage&&(ambientKind==='surf'||ambientKind==='stream'||player.x< -286||canyonWeight(player.s)>0||now%1<dt))updateAmbient();
 // Background actors share a fixed 60 Hz cadence. Combat and player
 // movement retain the smaller integration step even on fast displays.
 ambientDebt+=dt;
 const ambientDt=ambientDebt+1e-9>=1/60?ambientDebt:0;
 if(ambientDt){
  ambientDebt=0;
  if(typeof villageCats!=='undefined')villageCats.tick(ambientDt,player);
  if(typeof woodYard!=='undefined')woodYard.tick(ambientDt);
  if(typeof birdTick==='function')birdTick(ambientDt);
  villageTick(ambientDt,player)
 }
 if(player.fishing)fishTick(player,dt);
 if(player.reeling&&((player.reeling.t+=dt)>.72||player.attack||player.guard||player.mounted||player.eagle||player.traverse||player.fishing))player.reeling=null;
 if(ambientDt&&player.s>986&&player.x<390&&typeof polarTick==='function')polarTick(ambientDt);
 satchel?.tick(elapsed);meteorTick(elapsed);if(offshore){seaTick(dt,draw,frameDt);return}if(voyage?.tour){riverTour.tick(dt,draw);return}if(voyage){riverTick(dt,draw);return}let p=player;let ridingLocked=p.dive||p.launch||mountTick(dt);p.rear=Math.max(0,(p.rear||0)-dt);if(p.rear)ridingLocked=true;
 const mountStep=rideTransition?.type==='walk'?p.speed*dt:0;
 if(toastTime>0&&(toastTime-=dt)<=0)$('toast').textContent='';
 if(barkTime>0&&(barkTime-=dt)<=0)$('bark').hidden=true;
 if(p.dive||p.launch){
  if(p.dive)headwaters.advanceDive(p,dt);else advanceVault(p,dt);
  if(draw){paintWorld(clamp(now-lastDraw,.001,.05));lastDraw=now;if(p.dive||p.launch)$('hint').textContent='';else hud(null)}
  return
 }
 if(p.eagle){
  eagleTick(p,dt);
  if(draw){paintWorld(clamp(now-lastDraw,.001,.05));lastDraw=now;hud(null)}
  return
 }
 if(p.tavern){innTick(p.tavern,dt,draw);return}
 let enemy=nearest();if(enemy){
 let delta=Math.atan2(enemy.x-p.x,enemy.s-p.s)-heading;
 heading+=Math.atan2(sin(delta),cos(delta))*Math.min(1,dt*4.6)
 }else heading+=((keys.KeyC?1:0)-(keys.KeyQ?1:0))*dt*1.98;
 let [x,z]=ridingLocked?noMotion:input(),target=enemy,d=target?distance(p,target):999;
 for(const k of heroTimers)p[k]=Math.max(0,p[k]-dt);
 // The draw finishes during wind-up, before the first damage frame.
 // Hold through a combo, then return the point to the scabbard.
 if(!p.attack&&p.switchStyle)changeStyle(p);
 if(p.mounted||p.traverse)p.stow=.64;
 else if(p.unarmed){
  p.stow=Math.min(.64,(p.stow??.64)+dt*3.6);
  const ready=p.attack||guardInput()||combat||now-p.lastSwing<2.15;
  p.fistReady=clamp((p.fistReady||0)+dt*(ready?9:-4),0,1)
 }
 else if(p.attack>0){p.bladeRest=0;p.stow=drawBlade((p.cutDuration||.49)-p.attack,p.drawFrom)}
 else if(guardInput()&&(combat||p.spirit)&&!rideTransition&&!p.dodge&&!p.traverse){
  p.bladeRest=0;p.stow=Math.max(0,(p.stow??.64)-dt*4.9)
 }
 else if((p.bladeRest=guardInput()?0:(p.bladeRest??3)+elapsed)>3||rideTransition||horseState.state==='coming'||horseState.state==='aligning')
  p.stow=Math.min(.64,(p.stow??.64)+dt*1.37);
 const defending=!p.mounted&&!rideTransition&&!p.traverse&&guardInput()&&p.attack<=0&&p.dodge<=0&&p.stamina>=8;
 if(defending&&!p.guard)p.guardStart=now;
 p.guard=defending;
 if(p.rally){
  if(keys.KeyS||keys.ArrowDown||saba?.wait){if(saba)saba.arrivedAt=p.rally.goal;delete p.rally}
  else if(now-p.rally.since<6){x=0;z=0}
 }
 let dash=sprintHeld()&&p.stamina>2&&!p.guard&&(x||z)&&!combat;
 if(p.tired&&p.endurance>=28)p.tired=false;
 // Pull back while moving to set the reins. Keep them set through
 // standstill until release. A fresh backward input at rest can turn.
 const pull=keys.KeyS||keys.ArrowDown?1:clamp((-stickY-.17)/.83,0,1);
 if(p.mounted&&!p.flight&&!ridingLocked){
  if(!pull)p.reinBrake=false;
  else if(!p.pullHeld&&p.speed>.18)p.reinBrake=true;
  p.pullHeld=pull>0;
  if(p.tired||p.reinBrake||keys.KeyX)dash=false
 }else p.pullHeld=p.reinBrake=false;
 let vel=p.mounted?dash?gallopSpeed:keys.KeyX?2.3:6.3:combat?3.1:2.06;
 if(p.mounted&&p.x>1172&&p.x<1204&&p.s>508&&p.s<526)vel=Math.min(vel,5.8);
 if(!combat&&!ridingLocked&&onFoot(p)&&(x||z))vel=runningPace(p,dash,dt);
 else{
  p.runDrive=p.driveRate=0;
  if(dash&&!p.mounted)vel=footSprintSpeed
 }
 if(!p.mounted&&satchel)vel*=satchel.speedMultiplier;
 let water=Math.abs(p.x-riverX(p.s))<5.8&&crossings(p.s)>2.5;
 if(water&&!sector(p.x,p.s)||polarPool(p.x,p.s)||typeof wildlands!=='undefined'&&wildlands.wet(p.x,p.s))vel*=.57;if(p.mounted&&inRoyalHall(p.x,p.s))vel*=.45;
 if(!combat&&x*x+z*z>.01){let incline=altitude(p.x+x,p.s+z)-altitude(p.x,p.s);vel*=clamp(1-incline*.45,.62,1.09)}
 const inPool=typeof headwaters!=='undefined'&&headwaters.wet(p);
 if(inPool)vel=dash?4.35:2.37;
 if(p.guard)vel*=.45;if(p.attack>.12)vel*=.6;
 if(p.dodge>0&&!ridingLocked){x=p.dx;z=p.dz;vel=p.mounted?17:9}
 if(p.mounted&&!p.flight&&!ridingLocked){
  let throttle=p.reinBrake?0:Math.hypot(x,z),want=vel*throttle;
  if(throttle>.03){
   let diff=steerYaw(p,Math.atan2(-x,z),dt*(4.6-.135*p.speed));
   want*=clamp(1-Math.abs(diff)*.42,0,1);
   p.bank=(p.bank||0)+(-clamp(diff,-1,1)*.105*clamp(p.speed/7,0,1)-(p.bank||0))*Math.min(1,dt*6)
  }else p.bank=(p.bank||0)*Math.exp(-dt*8);
  // Release to coast. Pulling the reins shortens the stop, with
  // proportional pressure on a stick. Bleed speed gently near the halt.
  const pace=clamp(p.speed/gallopSpeed,0,1),thrust=12+4*clamp(p.speed/3,0,1);
  const brake=throttle>.03?13+8*pace:10+10*pace+(p.reinBrake?pull*(10+4*pace):0);
  const approach=want>0?1-Math.exp(-dt*12):1;
  vel=p.speed+clamp((want-p.speed)*approach,-dt*brake,dt*thrust);
  if(!want&&vel<.06)vel=0;
  x=-sin(p.angle);z=cos(p.angle)
 }
 if(typeof caverns!=='undefined'&&p.x>146&&p.x<264&&p.s>384&&p.s<490)vel*=caverns.step(p,x,z);
 let oldX=p.x,oldS=p.s;
 p.speed=vel*Math.hypot(x,z);
 if(guardInput())p.queueCut=0;
 if(!inPool&&(keys.KeyJ||p.queueCut>now)&&!ridingLocked&&!p.guard&&(!combat||d<4.3))strike();
 if(!p.dodge)p.stamina=clamp(p.stamina+dt*(dash&&!p.mounted?-7:p.guard?6:p.attack?5:27),0,100);
 const airborne=!!p.flight;
 if(airborne)flightTick(p,dt);
 else if(!ridingLocked&&!roofMotion(p,x*vel,z*vel,dt,dash))move(p,x*vel*dt,z*vel*dt);
 if(maySwim(p)&&dryDistance(p.x,p.s)<0&&!onJetty(p.x,p.s)){
  openSea();seaTick(dt,draw,frameDt);return
 }
 if(typeof mireQueen!=='undefined'&&p.x< -46&&p.x> -377&&p.s>190&&p.s<722)mireQueen.warm();
 if(mireTick(p,dt))return;
 if(p.mireTime&&!combat){
  if(!p.spirit)wakeQueen(p);
  if(!p.mireSeen&&typeof mireQueen!=='undefined'&&mireQueen.begin(p))return;
  queenTick(p.spirit,dt);if(mode!=='play')return
 }
 if(typeof headwaters!=='undefined'&&p.mounted&&headwaters.at(p)&&floorLevel(p.x,p.s)<11.35){
  p.x=oldX;p.s=oldS
 }
 let covered=mountStep+Math.hypot(p.x-oldX,p.s-oldS);
 p.speed=covered/dt;
 urgeHorse(p,dash&&!ridingLocked&&!airborne);
 p.endurance=clamp(p.endurance+dt*(p.mounted&&dash&&p.speed>7?-100/fullGallopSeconds:p.mounted&&p.speed>4?4:12),0,100);
 if(!p.tired&&p.endurance<=.01){p.tired=true;effect('snort',.5);announce(L('Horse winded · Slow down','ცხენი დაიღალა · შეანელე'))}
 p.odometer=(p.odometer||0)+covered;
 if(combat&&target&&d<6.8)face(p,target.x-p.x,target.s-p.s,dt);else if(!p.mounted&&!airborne&&!p.traverse&&(x||z))face(p,x,z,dt);
 if(ambientDt){lifeTick(ambientDt);swingDoors(ambientDt);if(!globalThis.guardianChapter?.active)trailConversation(ambientDt)}
 if(typeof headwaters!=='undefined')headwaters.tick(p,dt);
 if(typeof caverns!=='undefined')caverns.tick(p,dt);
 if(!p.freshWater&&advanceWalk(p,covered,dt)&&p.speed>1&&!rideTransition&&!p.dodge)bootStep(p,1)
 if(!combat&&!p.flight&&!rideTransition&&p.traverse?.kind!=='hop'){
 for(let i=0;i<stones.length;i++)if(!found.includes(i)&&distance(stones[i],p)<3.1){
 found.push(i);potions++;p.hp=100;bell(880);announce(L('Blade strengthened','ხმალი გაძლიერდა')+'  ·  '+found.length+' / 3');checkpoint()
 }
 // Keep the last safe checkpoint while crossing poisonous ground.
 if(!p.mireTime&&(autosave-=dt)<0)checkpoint();
 if(p.rally&&(!saba||saba.wait||distance(p,p.rally.goal)>13||now-p.rally.since>6.1))delete p.rally;
 if(globalThis.guardianChapter?.active){if(guardianChapter.tick(dt))return}else{
 if(frostTrigger()||winterTrigger())return;
 if(camp>=5&&camp<=13&&distance(p,stages[camp])<(camp===5?3.3:6)&&!waitForSaba(stages[camp])){
 if(camp===10||camp===12){engage();return}
 let old=camp++;p.hp=Math.min(100,p.hp+18);potions++;story(old+6);return
 }
 if(camp<5&&distance(p,stages[camp])<markerReach[camp]&&!waitForSaba(stages[camp])){
 if(camp===1){if(p.guardian?.river?.complete)engage();else story(watchScene);return}
 else if(camp===3){
  if(p.guardian?.seals){camp=4;aim();checkpoint();announce(L('The hollow is quiet. Follow the road to Gonio.','ხეობაში სიჩუმეა. გაჰყევი გზას გონიოსკენ.'));return}
  story(6);return
 }
 else if(camp===2&&p.guardian?.met){camp=3;syncCompanion();aim();checkpoint();announce(L('Saba rejoins you on the forest road.','საბა ტყის გზაზე გიერთდება.'));return}
 else{let i=[1,0,3,0,8][camp++];syncCompanion();story(i);return}
 }}
 }
 target=nearest();if(target?.levy)guardianChapter.river.support(dt);else if(!target?.keeper)follow(dt,target);
 const contact=bladeBeat(p);
 for(let a of enemies){
 if(!a.root.visible)continue;
 if(a.hp<=0){a.fall+=dt*2.33;if(a.fall>=1)a.root.visible=false;continue}
 let r=distance(a,p);
 a.hurt=Math.max(0,a.hurt-dt);a.attack=Math.max(0,a.attack-dt);
 if(combat){
 if(a.nightBoss&&blackthorn.tick(dt,a))return;
 if(a.levy&&a.archer){guardianChapter.river.arrow(a,dt);if(mode!=='play')return;if(contact)hit(a,r);continue}
 if(a.keeper){guardianChapter.fight(a,dt,contact);if(mode!=="play")return;continue}
 if(a.frost){frostAttack(a,dt);if(mode!=='play')return}
 a.stunned=Math.max(0,a.stunned-dt);a.cooldown=Math.max(0,a.cooldown-dt);face(a,p.x-a.x,p.s-a.s,dt);
 a.speed=0;
 if(a.stunned>0){a.hurt=.13}else if(a.wind>0){a.wind-=dt;if(a.wind<=0){a.attack=.49;if(!a.boss)localSound(a,'sword-cut',.44,8,.85);enemyHit(a,r);if(mode!=="play")return;if(a.boss){shake=.11;noise(.52,.55,310)}a.cooldown=(a.boss?.76:1.26)+rand()*.64+(a.stunned>0?.72:0)}}
 else if(r>(a.boss?2.86:1.68)&&a.attack<.22){
 a.speed=(a.boss?a.hp<a.max*.5?4.52:3.19:2.35+camp*.17)*(a.hurt>0?.42:1);
 let t=p;
 if(!freeLine(a,p,.28)){
  if(!(a.repath>now)){a.repath=now+.54;a.path=walkRoute(a,p,.32)}
  if(a.path?.length){if(distance(a,a.path[0])<.3)a.path.shift();t=a.path[0]||p}
 }
 let n=Math.max(distance(t,a),.05);move(a,(t.x-a.x)/n*dt*a.speed,(t.s-a.s)/n*dt*a.speed)
 }else if(a.cooldown<=0){a.wind=(a.boss&&a.hp<a.max*.5?.62:.86)*[1.28,1,.82][opts.difficulty];tone(183,.19,.14,'triangle',380)}
 for(let b of enemies)if(b!==a&&b.hp>0){let v=distance(a,b);if(v<1.42){move(a,(a.x-b.x)*dt*4,(a.s-b.s)*dt*4)}}
 if(r<(a.boss?2.18:1.18)){move(a,(a.x-p.x)*dt*5,(a.s-p.s)*dt*5)}
 if(contact)hit(a,r)
 }
 }
 if(contact)p.struck=true;
 if(mode!=='play')return;
 if(combat&&!enemies.some(a=>a.hp>0)){
 if(enemies[0]?.nightBoss)return blackthorn.finish(enemies[0]);
 if(globalThis.guardianChapter?.fighting)return guardianChapter.won();
 combat=false;
 if(winterActive()){p.attack=0;p.hp=Math.min(100,p.hp+32);p.stamina=100;soundMix();if(inCrown())frostAdvance();else advanceWinter();return}
 camp++;p.attack=0;p.hp=Math.min(100,p.hp+32);p.stamina=100;aim();bell(440);soundMix();
 if(camp===2&&p.guardian?.river?.complete){camp=4;syncCompanion();aim();checkpoint();return}
 story(camp===2?2:camp===4?7:camp===11?16:18);return
 }
 surge+=((combat?1:0)-surge)*Math.min(1,dt*4);shake*=Math.exp(-10*dt);if(shake<.00001)shake=0;if(surge<.00001)surge=0;
 if(draw){paintWorld(clamp(now-lastDraw,.001,.05));lastDraw=now;hud(nearest())}
}
function objective(){if((ringVisit||parkourVisit)&&!combat)return null;if(wildlifeVisit&&!combat)return null;if((nightVisit==='highland'||nightVisit==='snowroad')&&!combat&&Math.hypot(player.x+65,player.s-939)<179)return null;if(fortVisit&&!combat&&Math.hypot(player.x+313,player.s-264)<127)return null;if(!combat&&typeof blackthorn!=='undefined'&&blackthorn.inside(player))return blackthorn.goal();if(valleyVisit&&!combat&&sector(player.x,player.s)===4)return null;return nearest()||globalThis.guardianChapter?.goal()||(inCrown()?crownGoal():winterActive()?winterGoal():stages[camp]||stones.find((_,i)=>!found.includes(i)))}
function goalText(){
 if(ringVisit&&!combat)return L('Wrestle Givi in the circle','შეეჭიდე გივის წრეში');
 if(parkourVisit&&!combat)return player.runner?L('Course complete','გზა დასრულებულია'):L('Reach the last rooftop','მიაღწიე ბოლო სახურავს');
 if(wildlifeVisit&&!combat)return player.wildlifeView?L('Walk to leave the viewing spot','გასასვლელად გაიარე'):L('Explore the wilds','გამოიკვლიე ბუნება');
 if((nightVisit==='highland'||nightVisit==='snowroad')&&!combat&&Math.hypot(player.x+65,player.s-939)<179)return L('Explore Highland Crown','დაათვალიერე მთის გვირგვინი');
 if(fortVisit&&!combat&&Math.hypot(player.x+313,player.s-264)<127)return L('Explore Tsikhisdziri Fortress','დაათვალიერე ციხისძირის ციხე');
 if(typeof blackthorn!=='undefined'&&blackthorn.inside(player))return blackthorn.task();
 if(valleyVisit&&!combat&&sector(player.x,player.s)===4)return L('Explore the valley','გამოიკვლიე ხეობა');
 if(globalThis.guardianChapter?.active)return guardianChapter.task();
 if(player?.guardian?.river?.complete&&camp===1&&!combat)return L('Find the watchtower spring','მოძებნე კოშკის წყარო');
 if(player?.guardian?.complete&&camp===3&&!combat&&!winterActive()&&!inCrown())return L('Follow the road through the hollow','გაჰყევი გზას ხეობაში');
 if(player?.rally)return L('Wait for Saba','დაელოდე საბას');
 if(player?.spirit)return L('Tkashmafa is immortal · Escape the mist','ტყაშმაფა უკვდავია · დატოვე ნისლი');
 if(inCrown()){
 let f=frostChapters[player.crown];return combat?L('Defeat the Frost Devi','დაამარცხე ყინულის დევი'):f?L(f[2],f[3]):player.vow==='river'?L('The spring runs free','წყარო თავისუფალია'):L('The watch has begun','დარაჯობა დაიწყო')
 }if(winterActive())return combat?L('Defeat the pass raiders','დაამარცხე უღელტეხილის მძარცველები'):L(...winterTasks[player.winter]);if(camp>=5){if(combat)return camp===12?L('Defeat Ardazi','დაამარცხე არდაზი'):L('Defend Gonio','დაიცავი გონიო');return (camp<14?L(chapterNames[camp-5][0],chapterNames[camp-5][1]):L('Explore the kingdom','გამოიკვლიე სამეფო'))}return combat?(camp===1?L('Defeat the raiders','დაამარცხე მძარცველები'):L('Face the Devi','შეებრძოლე დევს')):L(['Find the stranger','Reach the watchtower','Follow the forest trail','Find the first seal','Reach the pass','Explore the valley'],['იპოვე უცნობი','მიაღწიე კოშკს','გაჰყევი ტყის ბილიკს','იპოვე პირველი ბეჭედი','მიაღწიე უღელტეხილს','გამოიკვლიე ხეობა'])[camp]}
let lastHud=-100,compassTime=-1,compassX=NaN,compassS=NaN,compassHeading=NaN;
// Preserve responsive heading and motion. Only throttle the expensive compass
// paint while stationary, still refreshing moving visitors and quest markers.
function refreshCompass(){
 if(now>=compassTime&&now-compassTime<.09&&compassX===player.x&&compassS===player.s&&compassHeading===heading)return;
 compassTime=now;compassX=player.x;compassS=player.s;compassHeading=heading;
 drawMap(false);
}
function hud(a){
 if(typeof kupreHud==='function')kupreHud(player);
 let p=player,o=waypoint&&!combat?waypoint:objective(),dist=o?Math.round(distance(p,o)):0;
 if(p.eagle){
  if(now-lastHud>.1||now<lastHud){
   lastHud=now;
   $('task').textContent=(waypoint?waypointName(waypoint):goalText())+(o?'  ·  '+dist+L('\u00a0m','\u00a0მ'):'');
   touchPrompts?.refresh(p);
   eagleHUD(p.eagle)
  }
  refreshCompass();
  const focal=F;
  if(p.eagle.phoenix)F*=1-.091*p.eagle.burst;
  try{drawGoalMarker(o)}finally{F=focal}
  return
 }
 if(now-lastHud>.1||now<lastHud){lastHud=now;
 mireWarning(p);
 $('hp').style.width=p.hp+'%';$('energy').style.width=(p.mounted?p.endurance:p.stamina)+'%';$('damage').style.opacity=p.hurt*1.65;
 $('zone').textContent=zone();$('task').textContent=(waypoint&&!combat&&!p.spirit?waypointName(waypoint):goalText())+(!combat&&!p.spirit&&o?'  ·  '+dist+L('\u00a0m','\u00a0მ'):'');
 $('kit').textContent=L('Level ','დონე ')+level()+'  ·  '+L('Remedy','წამალი')+'  × '+potions+'  ·  ✧  '+found.length+'/3';
 if(nightVisit==='gonio'&&!waypoint&&!combat&&distance(p,{x:-332,s:118})<12)$('task').textContent=L('Palace closed · King in Sector 3','სასახლე დაკეტილია · მეფე მესამე სექტორშია');
 if(courtVisit&&distance(p,kingPalace.pin)<105&&!combat&&!waypoint){
  $('task').textContent=kingPalace.inside(p.x,p.s)?L('Audience with the king','მეფესთან შეხვედრა'):p.s<kingPalace.S-18?L('Cross the stone bridge','გადაკვეთე ქვის ხიდი'):L('Enter the throne hall','შედი სატახტო დარბაზში')
 }
 $('foe').hidden=!combat||!a;
 if(combat&&a){$('enemyName').textContent=a.nightBoss?L(a.en,a.ka):a.frost?L('Frost Devi','ყინულის დევი'):a.ardazi?L('Ardazi','არდაზი'):a.boss?L('Devi','დევი')+(a.hp<.5*a.max?L('   ·   Enraged','   ·   განრისხებული'):''):L('Raider','მძარცველი');$('enemyHP').style.width=clamp(a.hp/a.max*100,0,100)+'%'}
 $('hint').textContent=touch?(combat?L('Guard on red','წითელზე დაიცავი თავი'):''):combat?L('J  Strike  ·  U  Sword / fists  ·  RMB / K  Guard  ·  Space  Dodge  ·  R  Heal','J  დარტყმა  ·  U  იარაღი  ·  RMB / K  დაცვა  ·  Space  არიდება  ·  R  წამალი'):p.s<20?L('WASD   Move   ·   Mouse   Look   ·   V   3D model   ·   E   Horse   ·   H   Eagle   ·   M   Map','WASD   მოძრაობა   ·   V   3D მოდელი   ·   E   ცხენი   ·   H   არწივი   ·   M   რუკა'):L('Space   Jump     ·     E   Horse     ·     H   Eagle     ·     M   Map','Space   ნახტომი     ·     E   ცხენი     ·     H   არწივი     ·     M   რუკა');
 if(touch&&!p.eagle){
  const button=$('strikeAction'),label=p.bout?L('Grip','ჩავლება'):p.unarmed?L('Punch','მუშტი'):L('Strike','დარტყმა');
  if(button&&button.textContent!==label)button.textContent=label
 }
 if(touch)$('jumpAction').textContent=combat||p.spirit&&!p.mounted?L('Roll','არიდება'):L('Jump','ნახტომი');
 else if(p.mounted&&p.speed>8.5&&sprintHeld())$('hint').textContent=L('S   Brake    ·    Space   Jump    ·    Shift + E   Vault off','S   დამუხრუჭება    ·    Space   ნახტომი    ·    Shift + E   გადმოხტომა');
 else if(p.mounted)$('hint').textContent=L('S   Brake    ·    Space   Jump    ·    Shift   Gallop    ·    E   Dismount    ·    M   Map','S   დამუხრუჭება    ·    Space   ნახტომი    ·    Shift   ჭენება    ·    E   ჩამოქვეითება    ·    M   რუკა');
 if(p.rideLesson!=null)ridingLesson(p);
 if(!combat&&camp>=5&&!winterActive()&&p.hunt!==31){
  let n=[2,4,8].filter(k=>p.hunt&k).length;
  $('hint').textContent=!p.hunt?L('M · Find Dali at the gold mark','M · იპოვე დალი ოქროს ნიშანთან'):n===3?L('M · Return to Dali','M · დაბრუნდი დალისთან'):L('Dali · Cross the marked bridges','დალი · გადაიარე მონიშნული ხიდები')+'  '+n+' / 3'
 }
 const speaker=!combat&&interlocutor();
 if(!combat){let a=speaker;if(a)$('hint').textContent=L('T · Talk to '+a.name,'T · ესაუბრე '+a.ka);else if(rideTransition)$('hint').textContent='';else if(['coming','aligning'].includes(horseState?.state))$('hint').textContent=L('Your horse is approaching','ცხენი მოდის');
  else if(!touch&&!p.mounted&&!p.roof&&!p.traverse&&horseState?.state==='waiting'&&distance(p,horseState)<=nearbyMountRange)$('hint').textContent=L('E   Mount','E   შეჯდომა')}
 if(!combat&&(!touch||p.mounted)&&riverLanding(p)>=0)$('hint').textContent=p.mounted?L('E · Dismount for the boat','E · ჩამოქვეითდი ნავთან'):L('T · Board the river boat','T · ჩაჯექი ნავში');
 if(p.s>699&&!rideTransition&&horseState.state!=='coming'&&horseState.state!=='aligning'){
  let hint=frostHint()||(!combat&&winterHint());if(hint)$('hint').textContent=hint
 }
 if(!touch&&!combat&&!p.mounted&&inYard())$('hint').textContent=L('Y   Choose horse    ·    E   Ride    ·    T   Talk','Y   აირჩიე ცხენი    ·    E   შეჯდომა    ·    T   საუბარი');
 if(p.mounted&&(Math.abs(p.x+65)<4&&p.s>952&&p.s<956||Math.abs(p.x-1872)<4&&p.s>580&&p.s<588))$('hint').textContent=L('E · Dismount at the palace','E · ჩამოქვეითდი სასახლესთან');
 if(p.traverse?.hang)$('hint').textContent=L('A / D   Shimmy    ·    Space   Pull up    ·    S   Drop','A / D   გადაადგილება    ·    Space   ასვლა    ·    S   ჩამოსვლა');
 const boatNearby=!combat&&!rideTransition&&!p.mounted&&nearSkiff(p);
 if(boatNearby)$('hint').textContent=L('E   Board fishing boat','E   ჩაჯექი სათევზაო ნავში');
 else if(!combat&&nearFruit(p))$('hint').textContent=L('E · Eat mango','E · მიირთვი მანგო');
 else if(!combat&&!p.mounted&&dryDistance(p.x,p.s)<7)$('hint').textContent=L('Walk into the sea to swim','საცურაოდ შედი ზღვაში');
 if(touch)$('boatAction').textContent=boatNearby?L('Board','ასვლა'):L('Ride','ცხენი');
 if(p.spirit&&!p.mounted&&!rideTransition)$('hint').textContent=touch?L('Dodge the green spell','აირიდე მწვანე შელოცვა'):L('Space   Dodge     ·     K   Timed parry     ·     Shift   Run','Space   არიდება     ·     K   მოგერიება     ·     Shift   სირბილი');
 if(!combat&&!rideTransition&&atInn(p)){
  $('hint').textContent=p.mounted?L('E   Dismount at McLaren’s Pub','E   ჩამოქვეითდი დუქანთან'):L('E   Enter McLaren’s Pub','E   შედი დუქანში');
  if(touch&&!p.mounted)$('boatAction').textContent=L('Enter','შესვლა')
 }
 if(!touch&&typeof woodYard!=='undefined'&&!p.mounted&&!combat&&distance(p,woodYard.worker)<3)$('hint').textContent=L('T · Koxi — Woodcutter','T · კოქსი — შეშის მჭრელი');
 if(!combat&&inCottage(p))$('hint').textContent=L('Martvili   ·   Walk through the open door to leave','მარტვილი   ·   გასასვლელად ღია კარში გაიარე');
 const elder=nearbyElder(p),local=typeof snowVillage!=='undefined'&&snowVillage.nearby(p);
 if(typeof riverTour!=='undefined'&&riverTour.near(p)){
  const ready=riverTour.boat.state==='ready';
  $('hint').textContent=ready?L('E · River tour to Martvili bridge','E · მდინარის ტური მარტვილის ხიდამდე'):L('Boat returning','ნავი ბრუნდება');
  if(touch)$('boatAction').textContent=L('Board','ჩაჯდომა')
 }else if(typeof headwaters!=='undefined'&&headwaters.canDive(p)){
  $('hint').textContent=L('Space · Front flip into the pool','Space · სალტო წყალში')
 }else if(typeof headwaters!=='undefined'&&headwaters.canRest(p)){
  const text=p.bathing?L('Leave hot spring','დატოვე წყარო'):L('Relax in hot spring','დაისვენე ცხელ წყაროში');
  $('hint').textContent='E · '+text;if(touch)$('boatAction').textContent=text
 }else if(typeof treasure!=='undefined'&&treasure.near(p)){
  const text=L('Open chest','გახსენი სკივრი');
  $('hint').textContent='E · '+text;if(touch)$('boatAction').textContent=text
 }else if(local){
  if(!touch)$('hint').textContent=L('E · Talk to '+local.name,'E · საუბარი — '+local.ka);
 }else if(p.freshWater){
  $('hint').textContent=touch?L('Slide up to swim faster','ასაჩქარებლად აწიე ჯოისტიკი'):L('Highland Falls · Shift to swim faster','მთის ჩანჩქერი · Shift სწრაფად ცურვა')
 }else if(elder){
  if(!touch)$('hint').textContent=L('E · Talk to '+elder.name[0],'E · საუბარი — '+elder.name[1]);
 }else if(typeof kupreAction==='function'&&kupreAction(p)){
  const verb=kuprePrompt(kupreAction(p));
  $('hint').textContent='E · '+verb;
  if(touch)$('boatAction').textContent=verb
 }else if(typeof villageCats!=='undefined'&&(p.petCat||villageCats.prompt(p))){
  $('hint').textContent=p.petCat?L('Petting the cat','კატას ეფერები'):L('E · Pet cat','E · მოეფერე კატას');
  if(touch)$('boatAction').textContent=L('Pet','მოფერება')
 }else if(typeof foxTarget==='function'&&(p.petFox||foxTarget(p))){
  $('hint').textContent=p.petFox?L('Petting the fox','მელას ეფერები'):L('E · Pet fox','E · მოეფერე მელას');
  if(touch)$('boatAction').textContent=L('Pet','მოფერება')
 }else if(typeof penguinTarget==='function'&&(p.petPenguin||penguinTarget(p))){
  $('hint').textContent=p.petPenguin?L('Petting the penguin','პინგვინს ეფერები'):L('E · Pet penguin','E · მოეფერე პინგვინს');
  if(touch)$('boatAction').textContent=L('Pet','მოფერება')
 }else if(typeof petTarget==='function'&&(p.petBear||petTarget(p))){
  $('hint').textContent=p.petBear?L('Petting the polar bear','თეთრ დათვს ეფერები'):L('E · Pet polar bear','E · მოეფერე თეთრ დათვს');
  if(touch)$('boatAction').textContent=L('Pet','მოფერება')
 }
 if(p.traverse?.kind==='ladder')$('hint').textContent=L(mosiniPin.en,mosiniPin.ka);
 else if(!combat&&!rideTransition&&!p.traverse&&mosiniLadder(p)){
  const verb=p.roof?L('Climb down','ჩამოსვლა'):L('Climb','ასვლა');
  $('hint').textContent=p.mounted?L('E · Dismount to climb','E · ასასვლელად ჩამოქვეითდი'):(touch?'':'Space · ')+verb;
  if(touch&&!p.mounted)$('jumpAction').textContent=verb
 }
 if(!combat&&Math.abs(p.x+332)<4.3&&p.s>116.5&&p.s<122.7&&!p.eagle&&!rideTransition)
  $('hint').textContent=L('Palace closed · The King is in Sector 3','სასახლე დაკეტილია · მეფე მესამე სექტორშია');
 if(typeof blackthorn!=='undefined'&&blackthorn.inside(p)){
  const a=blackthorn.nearby(p);
  if(a)$('hint').textContent=(touch?'':'E · ')+blackthorn.verb(a)+' · '+L(a.en,a.ka)
 }
 if(typeof kajiPass!=='undefined')kajiPass.prompt(p);
 if(typeof caveMap!=='undefined')caveMap.hud(p);
 touchPrompts?.refresh(p,speaker,elder,local);
 if(waypoint&&!combat&&distance(player,waypoint)<1.65){
  if(!atInn(p))announce(L('Destination reached','დანიშნულების ადგილზე ხარ'),1.6);
  setWaypoint(null)
 }
 }
 refreshCompass();
 if(!combat&&distance(p,pubDoor)<29&&!inRoyalHall(p.x,p.s)){
  if(typeof prepareGates==='function')prepareGates(true);
  const q=project(pubDoor,4.18);
  if(q.d>1&&q.x>0&&q.x<W&&q.y>0&&q.y<H){
   ctx.save();ctx.font='bold '+clamp(H*.026,13,22)+'px Kartuli,Georgia,serif';ctx.textAlign='center';
   const label=ramName(),w=ctx.measureText(label).width+24;
   ctx.fillStyle='#211208e8';ctx.fillRect(q.x-w/2,q.y-21,w,31);
   ctx.fillStyle='#ffdb8e';ctx.fillText(label,q.x,q.y+1);ctx.restore()
  }
 }
 if(!combat&&waypoint)o=routePoint()||waypoint;
 if(typeof caveMap!=='undefined'&&caveMap.inside(p)&&!caveMap.inside(o))o=null;
 if(typeof kajiPass!=='undefined'&&kajiPass.hall(p))kajiPass.guide(p);
 if(!combat&&!(typeof kajiPass!=='undefined'&&kajiPass.hall(p)&&!waypoint)&&!(courtVisit&&!waypoint&&(distance(p,kingPalace.pin)<105||nightVisit==='gonio'&&Math.hypot(p.x+332,p.s-118)<12)))drawGoalMarker(o);
 if(typeof riverfolk!=='undefined')riverfolk.hud(p);
 if(globalThis.guardianChapter?.active)guardianChapter.hud();else if(player?.guardian?.river)guardianChapter.river.hud();
 if(typeof chidaoba!=='undefined')chidaoba.hud(p);
 if(a&&a.wind>0){ctx.save();ctx.fillStyle='#ff6135';ctx.font='bold '+H*.045+'px Georgia';ctx.textAlign='center';ctx.fillText('◆',W/2,H*.175);ctx.restore()}
}
function drawGoalMarker(o){
 if(!o||!ctx)return;
 // Use the actual aerial camera, including its orbit. Fly straight to a
 // custom pin instead of steering towards the next turn of a walking route.
 const q=project(o,2.72),ahead=q.d>.01;
 const px=ahead?q.x:locationOf(o,viewCampaign0).x>0?W:0;
 const x=clamp(px,W*.06,W*.94),y=clamp(ahead?q.y:H*.46,H*.24,H*(player.eagle?.78:.56));
 const size=Math.max(.8,Math.min(H/720,W/680));
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);
 // Turn the gilded point towards a target beyond either side of the view.
 if(!ahead||px<0||px>W)ctx.rotate(px>x?-pi/2:pi/2);
 ctx.lineJoin='round';ctx.strokeStyle='#291911';ctx.lineWidth=2.2;
 ctx.beginPath();ctx.moveTo(-9,-4);ctx.lineTo(0,.25);ctx.lineTo(9,-4);
 ctx.lineTo(0,9);ctx.closePath();ctx.stroke();
 ctx.fillStyle='#ffe4a0';ctx.fill();
 ctx.beginPath();ctx.moveTo(0,.25);ctx.lineTo(9,-4);ctx.lineTo(0,9);
 ctx.fillStyle='#d89944';ctx.fill();
 // A small four-point star above the open notch, legible against snow or trees.
 ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(1.3,-7.3);ctx.lineTo(4.4,-6);
 ctx.lineTo(1.3,-4.7);ctx.lineTo(0,-1.5);ctx.lineTo(-1.3,-4.7);
 ctx.lineTo(-4.4,-6);ctx.lineTo(-1.3,-7.3);ctx.closePath();
 ctx.stroke();ctx.fillStyle='#fff1bc';ctx.fill();ctx.restore()
}
let radarTile,wideAtlas=false;
const atlasView={zoom:1,x:-56,s:496};
let atlasDrag=null,atlasRedraw=false;
function atlasScale(){return (wideAtlas?1862/3996:.61)*atlasView.zoom}
function atlasPoint(e){
 const a=$('atlas'),r=a.getBoundingClientRect(),z=atlasScale();
 const dx=((e.clientX-r.left)/r.width-.5)*a.width,dy=((e.clientY-r.top)/r.height-.5)*a.height;
 return {x:atlasView.x+dx/z,s:atlasView.s-dy/z,dx,dy}
}
function moveAtlas(x,s){
 const a=$('atlas'),z=atlasScale(),v=atlasView;
 const limit=(n,center,d)=>center+clamp(n-center,-d,d);
 v.x=limit(x,wideAtlas?862:-56,a.width*(v.zoom-1)/(2*z));
 v.s=limit(s,wideAtlas?1040:496,a.height*(v.zoom-1)/(2*z));
 if(!atlasRedraw){
  atlasRedraw=true;
  requestAnimationFrame(()=>{atlasRedraw=false;if(mode==='map')drawMap(true)})
 }
}
function zoomAtlas(e){
 if(typeof caveMap!=='undefined'&&caveMap.open){e.preventDefault();caveMap.wheel(e);return}
 if(mode!=='map'||!e.deltaY)return;
 e.preventDefault();
 const p=atlasPoint(e),delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?300:1);
 atlasView.zoom=clamp(atlasView.zoom*Math.exp(-clamp(delta,-160,160)*.0022),1,8);
 moveAtlas(p.x-p.dx/atlasScale(),p.s+p.dy/atlasScale())
}

function toggleAtlas(wide){
 wideAtlas=wide;atlasDrag=null;Object.assign(atlasView,{zoom:1,x:wide?862:-56,s:wide?1040:496});
 const sheet=$('atlas');sheet.width=wide?1862:570;sheet.height=wide?1014:720;
 sheet.classList.toggle('wide',wide);
 $('atlasZoom').textContent=wide?L('Detail map','ძირითადი რუკა'):L('All sectors','ყველა სექტორი');
 drawMap(true)
}
function coastDrawing(c){
 for(const a of islands){
  c.beginPath();
  for(let i=0;i<=100;i++){
   const yaw=i*pi/50,r=reef(a,a.x+cos(yaw),a.s+sin(yaw))+1;
   c.lineTo(a.x+r*cos(yaw),a.s+r*sin(yaw))
  }
  c.closePath();c.fillStyle='#395734';c.fill();c.lineWidth=5;c.strokeStyle='#d3b978';c.stroke()
 }
}
// North stays up, with the same heading convention and arrow on both maps.
function atlasArrow(c,p,scale){
 c.save();c.translate(p.x,p.s);c.rotate(-heading);c.scale(scale,scale);
 c.beginPath();c.moveTo(0,34);c.lineTo(-21,-22);c.lineTo(0,-13);c.lineTo(21,-22);c.closePath();
 c.fillStyle='#fff8cf';c.fill();c.strokeStyle='#140f1b';c.lineWidth=6;c.stroke();
 c.beginPath();c.moveTo(0,24);c.lineTo(15,-16);c.lineTo(0,-9);c.closePath();
 c.fillStyle='#df9536';c.fill();c.restore()
}
function wideMap(top,w,h,p){
 const layer=typeof atlasWeather!=='undefined'&&atlasWeather.prepare(atlasView);
 let c=layer?layer.ground:top;
 const z=atlasScale(),cx=atlasView.x,cs=atlasView.s;
 c.clearRect(0,0,w,h);c.fillStyle='#0d1c21';c.fillRect(0,0,w,h);
 c.save();c.translate(w/2,h/2);c.scale(z,-z);c.translate(-cx,-cs);
 if(typeof easternPass==='undefined'||!easternPass.atlas(c)){
  mapTerrain(c,true,p);coastDrawing(c);
  if(typeof polarMap==='function')polarMap(c,true,p)
 }
 if(typeof caverns!=='undefined'&&atlasView.zoom>=1.65)caverns.chart(c);
 if(typeof drawPassMap==='function'&&atlasView.zoom>=1.65)drawPassMap(c,atlasView.zoom);
 if(typeof riverfolkMap!=='undefined'&&atlasView.zoom>=3)riverfolkMap.detail(c);
 if(typeof husbandry!=='undefined')husbandry.map(c,atlasView.zoom);
 if(typeof highroad!=='undefined')highroad.map(c,atlasView.zoom);
 if(typeof emerald!=='undefined')emerald.map(c,atlasView.zoom);
 if(typeof blackthorn!=='undefined')blackthorn.map(c,atlasView.zoom);
 for(const b of fleet){c.fillStyle='#ffdea2';c.fillRect(b.x-6,b.s-7,12,14)}
 if(atlasView.zoom>=1.65)for(const o of landmarks){
  if(typeof highroad!=='undefined'&&highroad.pins.includes(o)||typeof emerald!=='undefined'&&emerald.pins.includes(o)||typeof blackthorn!=='undefined'&&blackthorn.pins.includes(o))continue;
  if(o.id==='tsikhisdziri'){tsikhisdziri.chart(c,atlasView.zoom);continue}
  if(o.id==='highCourt'){kingPalace.chart(c,atlasView.zoom);continue}
  if(o.id==='riverfolk'&&typeof riverfolkMap!=='undefined'){riverfolkMap.label(c,o,atlasView.zoom);continue}
  if(typeof wildlands!=='undefined'&&wildlands.names.includes(o)){
   if(atlasView.zoom>=2){
    c.save();c.translate(o.x,o.s);c.scale(1/atlasView.zoom,-1/atlasView.zoom);
    c.textAlign='center';c.font='bold 28px Kartuli,Georgia,serif';c.lineWidth=6;c.strokeStyle='#241910';c.fillStyle='#ffe3a8';
    const label=opts.ka?o.ka:o.en;c.strokeText(label,0,42);c.fillText(label,0,42);c.restore()
   }
   continue
  }
  c.beginPath();c.arc(o.x,o.s,5.8/atlasView.zoom,0,7);c.fillStyle='#f7d090';c.fill();c.strokeStyle='#49341e';c.lineWidth=2/atlasView.zoom;c.stroke()

 }
 const goal=waypoint||objective();
 if(layer){
  c.restore();c=top;c.clearRect(0,0,w,h);
  c.save()
 }
 if(typeof surveyLegend!=='undefined'){
  c.restore();surveyLegend.draw(c,atlasView.zoom,cx,cs,false,[p,goal],layer?.prints);
  if(layer)atlasWeather.paint();
  c.save();c.translate(w/2,h/2);c.scale(z,-z);c.translate(-cx,-cs)
 }
 if(typeof riverfolkMap!=='undefined')riverfolkMap.notices(c,p,atlasView.zoom);
 if(waypoint&&!combat)drawPinRoute(c,true,p);
 if(goal){
  // The red gem is centred on the exact waypoint, even when zoomed.
  c.save();c.translate(goal.x,goal.s);c.scale(1/atlasView.zoom,1/atlasView.zoom);
  c.beginPath();c.moveTo(0,28);c.lineTo(21,0);c.lineTo(0,-28);c.lineTo(-21,0);c.closePath();
  c.fillStyle='#a21f1d';c.fill();c.lineWidth=10;c.strokeStyle='#241420';c.stroke();
  c.lineWidth=5;c.strokeStyle='#ffdb80';c.stroke();
  c.beginPath();c.moveTo(0,19);c.lineTo(14,0);c.lineTo(-14,0);c.closePath();c.fillStyle='#ff8263';c.fill();
  c.fillStyle='#fffad4';c.fillRect(-4,-4,8,8);c.restore()
 }
 if(typeof kuprePin==='function')kuprePin(c,p,17/atlasView.zoom);
 atlasArrow(c,p,1/atlasView.zoom);c.restore()
}
function mapTerrain(c,full,p){
 let start=full?-48:p.s-80,end=full?1040:p.s+80;
 if(full){c.fillStyle='#202918';c.fillRect(-416,-48,720,1088);c.fillStyle='#284d58';c.beginPath();c.moveTo(-416,-48);for(let s=-48;s<=1040;s+=8)c.lineTo(shoreX(s),s);c.lineTo(-416,1040);c.closePath();c.fill()}
 if(end>694){
  c.beginPath();c.moveTo(-277,1040);
  for(let x=-277;x<=304;x+=5)c.lineTo(x,701+6*sin(x*.09)+3*sin(x*.4));
  c.lineTo(304,1040);c.fillStyle='#80939b';c.fill()
 }
 for(let i=full?-416:p.x-80;i<(full?305:p.x+80);i+=full?5:4){c.beginPath();for(let s=start;s<end;s+=4)c.lineTo(i+3*sin(i*.09+s*.08)+2*sin(s*.22+i*.12),s);c.strokeStyle='#b0a0793b';c.lineWidth=full?.8:.25;c.stroke()}
 const dot=b=>{if(!b.hit||b.j===6)return;c.fillStyle=b.j===3||b.j===4?'#e6c193':b.s>268?'#08161099':'#51613888';let m=b.j===3||b.j===4?5:1.65;c.fillRect(b.x-m/2,b.s-m/2,m,m)};
 if(full)blocks.forEach(dot);else nearby(p.x,p.s,115,dot);
 markMire(c,full,p);
 if(!full&&typeof wildlands!=='undefined')wildlands.radar(c,p);
 if(!full&&p.s>960&&p.x<380&&typeof polarMap==="function")polarMap(c,false,p);
 function trail(fn,w,color){c.beginPath();for(let s=start;s<Math.min(1040,end);s+=2)c.lineTo(fn(s),s);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 trail(riverX,10,'#387184');trail(western,2.1,'#aa9361');trail(eastern,2.1,'#aa9361');trail(coastalRoad,1.5,'#aa9361');trail(pathX,4,'#875632');trail(pathX,1.75,'#ebc893');
 c.fillStyle='#b9a77a';c.fillRect(-144,43,2,73);c.fillRect(-143,42,40,2);c.fillRect(-143,114,144,2);c.fillRect(156,408,2,39);c.fillRect(Math.min(eastern(408),157),407,Math.abs(eastern(408)-157),2);
 for(let b of barriers){if(b.ice)continue;if(!full&&(Math.abs(b.x-p.x)>95||Math.abs(b.s-p.s)>95))continue;c.fillStyle='#c6ab78';c.fillRect(b.x-b.w/2,b.s-b.d/2,b.w,b.d)}
 c.fillStyle='#cab48c';c.fillRect(coastalRoad(344),343,western(344)-coastalRoad(344),2);c.fillRect(western(42),41,pathX(42)-western(42),2);
 for(let s of fords){c.fillStyle='#cab48c';c.fillRect(western(s),s-1,eastern(s)-western(s),2)}
 if(end>684){
  c.beginPath();for(let [x,s] of snowRoad)c.lineTo(x,s);c.moveTo(-151,783);for(let [x,s] of ridgeWay)c.lineTo(x,s);if(typeof crownTrail!=='undefined'){c.moveTo(...crownTrail[0]);for(let [x,s] of crownTrail)c.lineTo(x,s)}c.strokeStyle='#584739';c.lineWidth=3;c.stroke();c.strokeStyle='#fbe5b6';c.lineWidth=1.55;c.stroke();
 }
 if(!full&&p.x<shoreX(p.s)+126){
  c.beginPath();c.moveTo(p.x-80,start);for(let k=start;k<=end;k+=2)c.lineTo(shoreX(k),k);
  c.lineTo(p.x-80,end);c.closePath();c.fillStyle='#244653';c.fill();
  if(p.x< -380)coastDrawing(c);
  c.fillStyle='#bf9860';c.fillRect(jettyX-7,341.5,14,3)
 }
}
// Fit roughly 310 m across the brass ring. Keep the original marker sizes
// in screen pixels and use the close-range sketch only while art is missing.
const sketchScale=3.08,compassScale=.94;
function radarUnit(){return typeof easternPass!=='undefined'&&easternPass.chartReady?sketchScale/compassScale:1}
function drawMap(full){
 if(typeof caveMap!=='undefined'&&(full?caveMap.open:caveMap.inside(player)))return caveMap.draw(full);
 const unit=full?1:radarUnit(),z=full?atlasScale():sketchScale/unit;
 const canvas=$(full?'atlas':'radar'),c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,p=player;
 if(full&&wideAtlas)return wideMap(c,w,h,p);
 if(full&&typeof atlasWeather!=='undefined')atlasWeather.hide();
 c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);
 let circle=(x,y,r,color,edge,l=1)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=color;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke()}};
 if(full){c.fillStyle='#132021';c.fillRect(-w/2,-h/2,w,h)}
 else{circle(0,0,156,'#201a12','#17110a',10);circle(0,0,154,'#13201af2','#d3ac6b',4);circle(0,0,146,'transparent','#806236',2);c.clip()}
 let ox=full?atlasView.x:p.x,os=full?atlasView.s:p.s;
 c.scale(z,-z);c.translate(-ox,-os);
 if(full&&typeof easternPass!=='undefined'&&easternPass.atlas(c,{x:ox,s:os},Math.max(w,h)/z*.51)){
  c.restore();surveyLegend.draw(c,atlasView.zoom,ox,os,true);
  c.save();c.translate(w/2,h/2);c.scale(z,-z);c.translate(-ox,-os)
 }else if(!full&&typeof easternPass!=='undefined'&&easternPass.atlas(c,p,146/z)){
  if(typeof riverfolkMap!=='undefined')riverfolkMap.detail(c,p);
  if(typeof kingPalace!=='undefined'&&distance(p,kingPalace.pin)<161)kingPalace.chart(c,1,true);
  if(typeof polarBears!=='undefined')polarBearMarkers(c,true,p)
 }else if(full||!document.createElement)mapTerrain(c,full,p);
 else{
  // Cache the procedural fallback if the illustration is unavailable.
  const tile=radarTile??=document.createElement('canvas');
  if(!tile.anchor||distance(p,tile.anchor)>24){
   tile.anchor={x:Math.round(p.x/8)*8,s:Math.round(p.s/8)*8};
   if(tile.width!==640||tile.height!==640)tile.width=tile.height=640;
   const paper=tile.getContext('2d');
   paper.setTransform(1,0,0,1,0,0);paper.clearRect(0,0,640,640);
   paper.setTransform(4,0,0,-4,320-4*tile.anchor.x,320+4*tile.anchor.s);
   mapTerrain(paper,false,tile.anchor)
  }
  c.save();c.scale(1,-1);c.imageSmoothingEnabled=true;
  c.drawImage(tile,tile.anchor.x-80,-tile.anchor.s-80,160,160);c.restore()
 }
 if(typeof caverns!=='undefined'&&(full||Math.abs(p.x-204)<123&&Math.abs(p.s-436)<123))caverns.chart(c);
 if(typeof drawPassMap==='function'&&(full||Math.abs(p.x+183)<125&&Math.abs(p.s-877)<148))drawPassMap(c,full?atlasView.zoom:0);
 if(full||Math.abs(p.x+332)<230&&Math.abs(p.s-108)<245){if(typeof gonioMap==='function')gonioMap(c)}
 if(typeof tsikhisdziri!=='undefined'&&(full||distance(p,tsikhisdziri.pin)<221))tsikhisdziri.chart(c,1,true);
 if(typeof husbandry!=='undefined')husbandry.map(c,full?atlasView.zoom:1,full?null:p);
 if(typeof highroad!=='undefined')highroad.map(c,full?atlasView.zoom:1,full?null:p);
 if(!full&&typeof emerald!=='undefined')emerald.map(c,1,p);
 if(!full&&typeof blackthorn!=='undefined')blackthorn.map(c,1,p);
 if(!full)for(let i=0;i<3;i++){
  const group=i===0?folk:i===1?visitors:crownPeople;
  for(let j=0;j<group.length;j++){
   const f=group[j];
   if((f.x-p.x)**2+(f.s-p.s)**2<2209&&(i!==1||present(f)))circle(f.x,f.s,1.09*unit,f.royal?'#ffbd41':'#dbceb4','#2a180d',.35*unit)
  }
 }
 if(full||p.s>622)for(let [i,o] of snowFires.entries())circle(o.x,o.s,full?3:1.45*unit,p.winter>=[2,4,5][i]?'#ff9428':'#45382b','#ebd088',.5*unit)
 if(full)huntMap(circle);
 for(let y of yards)if(full||distance(player,y)<42*unit)circle(y.x,y.s,full?3.3:1.5*unit,'#e1b77b','#3c2716',unit);
 for(const b of fleet)if(b!==offshore?.boat&&(full||distance(b,p)<48*unit||!offshore?.boat&&offshore?.lastBoat===b)){
  const ratio=full?1:Math.min(1,43*unit/distance(b,p));
  c.save();c.translate(p.x+(b.x-p.x)*ratio,p.s+(b.s-p.s)*ratio);c.rotate(-b.yaw);c.scale(unit,unit);
  c.beginPath();c.moveTo(0,3.4);c.lineTo(1.4,1);c.lineTo(1,-2.8);c.lineTo(-1,-2.8);c.lineTo(-1.4,1);c.closePath();
  c.fillStyle='#ffe1a4';c.fill();c.strokeStyle='#492e15';c.lineWidth=.47;c.stroke();c.restore()
 }
 if(full||p.s>727){
  c.fillStyle='#9e301e';c.fillRect(-194,792,42,2.4);
  circle(-152,793,full?2.6:1.2*unit,'#fad378','#642816',.5*unit)
 }
 for(let [i,o] of stones.entries()){let k=full?3.2:1.4*unit;c.fillStyle=found.includes(i)?'#625f52':'#e5faff';c.fillRect(o.x-.53*k,o.s-2.4*k,1.06*k,4.8*k);c.fillRect(o.x-1.7*k,o.s+.48*k,3.4*k,k)}
 for(let a of enemies)if(a.hp>0)circle(a.x,a.s,2*unit,'#d44419');
 if(waypoint&&!combat)drawPinRoute(c,full,p);
 let o=waypoint&&!combat?null:objective();if(o){
 let factor=full?1:Math.min(1,42*unit/distance(p,o));c.save();c.translate(p.x+(o.x-p.x)*factor,p.s+(o.s-p.s)*factor);c.rotate(.785);const iconScale=full?3/atlasView.zoom:unit;c.scale(iconScale,iconScale);c.fillStyle='#ed6021';c.fillRect(-2,-2,4,4);c.strokeStyle='#ffe898';c.lineWidth=.56;c.strokeRect(-2,-2,4,4);c.restore()
 }
 if(full)for(let a of landmarks){circle(a.x,a.s,5,'#ddb274','#322716',1.4);circle(a.x,a.s,1.8,'#342519')}
 if(!full&&distance(p,pubDoor)<46*unit)circle(pubDoor.x,pubDoor.s,1.75*unit,'#ffc64d','#442209',.65*unit);
 if(full&&waypoint){circle(waypoint.x,waypoint.s,8/atlasView.zoom,'#952a1e','#f4d9a6',1.7/atlasView.zoom);circle(waypoint.x,waypoint.s,2.9/atlasView.zoom,'#fff1d6')}
 if(saba&&(!offshore?.crew||offshore.buddy))circle(saba.x,saba.s,1.2*unit,'#8db47a','#121d11',.5*unit);
 if(typeof kuprePin==='function')kuprePin(c,p,full?5/atlasView.zoom:1.86*unit,full?0:38*unit);
 if(!full)atlasArrow(c,p,.59/z);
 else{
 c.translate(p.x,p.s);c.rotate(-heading);c.scale(2.3/atlasView.zoom,2.3/atlasView.zoom);c.fillStyle='#ffefd0';c.strokeStyle='#481d0b';c.lineWidth=.51;c.beginPath();c.moveTo(0,4.4);c.lineTo(-2.68,-2.9);c.lineTo(0,-1.8);c.lineTo(2.68,-2.9);c.closePath();c.fill();c.stroke();
 }
 c.restore();
 if(full){
 c.fillStyle='#f0d094';c.font='600 18px Cinzel,Kartuli';c.textAlign='center';
 for(let [s,x,label] of [[-9,-65,L('Svaneti','სვანეთი')],[191,85,L('Watchtower','კოშკი')],[390,-95,L('Colchis','კოლხეთი')],[388,32,L('First Seal','პირველი ბეჭედი')],[664,-96,L('Vani Pass','ვანის უღელტეხილი')]])c.fillText(label,w/2+(x-ox)*z,h/2+(os-s)*z);
 for(let o of landmarks){
  let dx=o.id==='cascade'?52:o.id==='mosini'?73:o.id==='ram'?-115:o.id==='crown'?-45:o.id==='shrine'?34:o.id==='enguri'?-20:o.id==='ushguli'?19:o.id==='hall'?-16:o.id==='gonio'?73:o.id==='martvili'?-24:0,dy=o.id==='mosini'?44:o.id==='ram'?1:o.id==='shrine'?-10:o.id==='hall'?-14:o.id==='gonio'?12:o.id==='cave'?-15:21;
  c.fillStyle='#f9e7bf';c.font='600 13px Cinzel,Kartuli';c.shadowColor='#101511';c.shadowBlur=5;
  const name=opts.ka?o.ka:o.en,px=w/2+(o.x-ox)*z+dx,py=h/2+(os-o.s)*z+dy;
  if(o.id==='ram'){
   c.beginPath();c.moveTo(px+56,py-4);c.lineTo(px-dx,py-dy);c.strokeStyle='#e6ad60';c.lineWidth=1.4;c.stroke();
   c.fillStyle='#471b10';c.fillRect(px-59,py-14,118,21);c.fillStyle='#ffde86'
  }
  c.fillText(name,px,py)
 }c.shadowBlur=0;
 }else{
  c.save();c.font='bold 20px Georgia';c.textAlign='center';c.lineWidth=5;
  c.strokeStyle='#291909';c.strokeText('N',w/2,h/2-124);
  c.fillStyle='#ffe1a2';c.fillText('N',w/2,h/2-124);c.restore()
 }
}
// Fixed game datum, independent of viewport, zoom, map pin or the player's device.
// Inverse for placing content: s=(latitude-42)*111320, x=(longitude-42)*82727.
function mapPosition(p){
 return {lat:(42+p.s/111320).toFixed(6)+'° N',lon:(42+p.x/82727).toFixed(6)+'° E'}
}
function showPosition(p){
 const button=$('mapPosition'),{lat,lon}=mapPosition(p);
 const label=L('Copy position','მდებარეობის კოპირება');
 button.title=label;
 button.setAttribute('aria-label',label+' · '+lat+', '+lon);
 button.querySelector('span:first-child').textContent=L('Lat ','გან. ')+lat;
 button.querySelector('span:last-child').textContent=L('Lon ','გრძ. ')+lon;
 button.onclick=async()=>{
  try{
   await navigator.clipboard.writeText(lat+', '+lon);
   button.classList.add('copied');
   setTimeout(()=>button.classList.remove('copied'),1400)
  }catch{
   const r=document.createRange(),sel=window.getSelection();
   r.selectNodeContents(button);sel.removeAllRanges();sel.addRange(r)
  }
 }
}
function showMap(){
 if(mode==='map'){resume();return}
 if(!player||!['play','pause'].includes(mode))return;screen('map');showPosition(player);showAtlasPage(typeof caveMap!=='undefined'&&caveMap.inside(player))
}
function showAtlasPage(underground){
 atlasDrag=null;
 if(typeof caveMap!=='undefined'){
  caveMap.layer(underground);
  if(underground)return
 }
 toggleAtlas(true);
 let list=$('landmarkSelect');list.setAttribute('aria-label',L('Choose landmark','აირჩიე ადგილი'));list.innerHTML='';let empty=document.createElement('option');empty.value='';empty.textContent=L('Choose landmark…','აირჩიე ადგილი…');list.append(empty);for(let a of landmarks){let e=document.createElement('option');e.value=a.id;e.textContent=L(a.en,a.ka);list.append(e)}
 $('mapScreen').querySelector('h2').textContent=L('World map','მსოფლიოს რუკა');$('clearPin').textContent=L('Clear pin','ნიშნულის წაშლა');$('storyPin').textContent=L('Objective','მიზანი');$('mapNext').textContent=L('Return','დაბრუნება');mapCaption()
}
$('mapLayer').onclick=()=>showAtlasPage(!caveMap.open);
$('atlasZoom').onclick=()=>caveMap.open?caveMap.zoom():toggleAtlas(!wideAtlas);
$('atlas').onpointerdown=e=>{
 atlasDrag=null;
 if(caveMap.open)return caveMap.beginDrag(e);
 if(e.button!==0||atlasView.zoom<=1)return;
 $('atlas').setPointerCapture(e.pointerId);
 atlasDrag={id:e.pointerId,x:e.clientX,y:e.clientY,anchor:atlasPoint(e)}
};
$('atlas').onpointermove=e=>{
 if(caveMap.open)return caveMap.drag(e);
 const d=atlasDrag;
 if(!d||d.id!==e.pointerId||!(e.buttons&1))return;
 if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<4)return;
 d.moved=true;
 const q=atlasPoint(e);
 moveAtlas(d.anchor.x-q.dx/atlasScale(),d.anchor.s+q.dy/atlasScale())
};
$('atlas').onpointercancel=()=>atlasDrag=null;
$('atlas').onclick=e=>{
 if(atlasDrag?.moved){atlasDrag=null;return}
 atlasDrag=null;
 if(caveMap.open)return caveMap.pick(e);
 const {x,s,dx,dy}=atlasPoint(e),p={x,s};
 if(p.x<worldEdge.minX||p.x>worldEdge.maxX||p.s<worldEdge.minS||p.s>worldEdge.maxS)return;
 const side=typeof kupreTarget==='function'&&kupreTarget(player);
 if(side&&distance(p,side)*atlasScale()<9){setWaypoint(side);return}
 const pubLabel=!wideAtlas&&Math.abs(dx-(pubDoor.x-atlasView.x)*atlasScale()+115)<=60&&Math.abs(dy-(atlasView.s-pubDoor.s)*atlasScale()+3)<12;
 const near=landmarks.filter(a=>distance(a,p)<(wideAtlas&&(typeof blackthorn!=='undefined'&&blackthorn.pins.includes(a)||typeof emerald!=='undefined'&&emerald.pins.includes(a)||typeof highroad!=='undefined'&&highroad.pins.includes(a)||a.id==='highCourt'||a.id==='riverfolk'||typeof wildlands!=='undefined'&&wildlands.names.includes(a))?49:8/Math.sqrt(atlasView.zoom))).sort((a,b)=>distance(a,p)-distance(b,p))[0];
 if(!pubLabel&&!near&&isSea(p.x,p.s)){$('mapScreen').querySelector('p').textContent=L('Pick a point on land for directions','მარშრუტისთვის აირჩიე ხმელეთი');return}
 setWaypoint(pubLabel?pubDoor:near||p)
};
const satchel=typeof installSatchel==='function'?installSatchel():null;
$('leaveBoat').onclick=()=>landBoat(false);
$('clearPin').onclick=()=>caveMap.open?caveMap.pin(null):setWaypoint(null);
$('landmarkSelect').onchange=e=>{
 if(caveMap.open)return caveMap.select(e.target.value);
 const a=landmarks.find(a=>a.id===e.target.value);if(a)setWaypoint(a)
};
$('storyPin').onclick=()=>{if(caveMap.open)return caveMap.center();setWaypoint(null);aim()};
$('mapNext').onclick=resume;
$('exitMap').onclick=$('chart').onclick=$('radar').onclick=showMap;
// Only actual mouse movement changes the cursor. Keyboard navigation
// must keep its highlight when the pointer is parked over a different row.
$('content').onpointermove=e=>{
 if(e.pointerType!=='mouse'||!document.body.classList.contains('bronze'))return;
 const button=e.target.closest('button');
 if(button&&button!==document.activeElement)button.focus({preventScroll:true})
};
$('oathConfirm').onclick=()=>{
 if(mode==='pause')$('menu').querySelector('.sel')?.click();
 else if(mode==='panel')$('content').querySelectorAll('button')[panelIndex]?.click()
};
$('oathBack').onclick=()=>{$('oathBack').blur();back()};
$('close').onclick=back;$('pause').onclick=()=>menu('pause');
$('language').onclick=()=>{opts.ka=!opts.ka;labels();soundMix();if(mode==='panel')openPanel(panel);else if(encounter?.mire)mireQueen.labels();else if(mode==='story'&&!globalThis.guardianChapter?.busy)story(sceneID);else if(mode==='map')mapCaption();else if(['title','pause','dead'].includes(mode))menu(mode);$('language').blur()};
$('sound').onclick=()=>{opts.sound=!opts.sound;soundMix();bell();$('sound').blur();if(mode==='panel')openPanel(panel)};$('fullscreen').onclick=fullscreen;$('scene').onclick=e=>{if((sceneID!==29&&sceneID!==0&&!encounter&&!film)||e.target.closest('button'))nextScene(e.target.id==='vow'?'watch':'river')};
for(const event of ['keydown','keyup','pointermove','mousemove','pointerdown','pointerup','pointercancel','mousedown','mouseup','click','contextmenu','touchstart','touchmove','wheel','blur'])
 addEventListener(event,e=>{
  if(typeof padState!=='undefined'&&['keydown','pointerdown','touchstart'].includes(event))padState.style='';
  if(!wakePlayer())return;
  if(e?.code&&/^(Key[WASDQC]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(e.code)){
   if(event==='keydown')concert.held.add(e.code);
   if(event==='keyup')concert.held.delete(e.code)
  }
  if(event==='blur'){concert.held.clear();concert.pause=true}
  if(e?.cancelable)e.preventDefault();
  e?.stopImmediatePropagation?.()
 },{capture:true,passive:false});
document.addEventListener('pointerdown',listen);
document.addEventListener('pointerlockchange',()=>{
 const previouslyLocked=gameLookLocked;
 gameLookLocked=!!document.pointerLockElement&&mode==='play'&&!mapEscapeHeld;
 if(document.pointerLockElement){
  if(mode!=='play')document.exitPointerLock()
 }else if(concert){wakePlayer();concert.pause=true}
 else if(previouslyLocked&&mode==='play'&&!mapEscapeHeld)menu('pause')
});
document.addEventListener('mousedown',e=>{
 if(e.button===0&&mode==='play'&&!e.target.closest('button,select,#radar,#stick,#actions'))captureLook()
});

addEventListener('keydown',e=>{
 if(typeof journeys!=='undefined'&&journeys.open)return;
 // Keep the launch overlay in charge until the isolated visit starts.
 if((storyVisit==='crossing'||storyVisit==='tkashmafa'||storyVisit==='kajis')&&mode==='title'&&$('courtLoading')){
  if(e.code==='Enter'||e.code==='Space'){
   e.preventDefault();if(!e.repeat)$('courtLoading').querySelector('button')?.click()
  }
  return
 }
 if(globalThis.guardianChapter?.keyboard(e)){e.preventDefault();return}
 if(e.code==='Escape'&&(mode==='map'||mapEscapeHeld)){
  e.preventDefault();e.stopImmediatePropagation?.();
  if(!e.repeat&&!mapEscapeHeld){
   mapEscapeHeld=true;gameLookLocked=false;atlasDrag=null;
   document.activeElement?.blur?.();resume()
  }
  return
 }
 if(mode==='play'&&player?.eagle?.phoenix&&e.ctrlKey&&!e.altKey&&!e.metaKey&&
  ['ControlLeft','ControlRight','KeyW','KeyS','KeyA','KeyD','KeyX','Space','ShiftLeft','ShiftRight'].includes(e.code)){
  e.preventDefault();keys[e.code]=true;return
 }
 if(e.ctrlKey||e.altKey||e.metaKey||(e.target.tagName==='SELECT'&&e.code!=='Escape'&&e.code!=='KeyM'))return;listen();let k=e.code;if(k==='Tab'){if(mode!=='play')return;e.preventDefault()}
 if(mode==='inventory'){
   if(['KeyI','Escape','KeyP'].includes(k)){e.preventDefault();if(!e.repeat)satchel.close()}
   if(e.repeat&&['Space','Enter'].includes(k))e.preventDefault();
   return
 }
 if(mode==='play'&&(k==='KeyF'||k==='KeyI')){e.preventDefault();if(!e.repeat)action(k);return}
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(k))e.preventDefault();
 if(e.repeat)return;
 if((k==='Enter'||k==='Space')&&document.activeElement.matches('#utilities button:focus-visible,#oathGuide button:focus-visible,#mapScreen button:focus-visible')){document.activeElement.click();return}
 if(k==='KeyM'&&['map','play'].includes(mode))showMap();else if(k==='KeyF')fullscreen();else if(k==='Escape'||k==='KeyP')back();
 else if(mode==='inspect'){
 if(k==='KeyV')back();
 else if(k==='Space')$('rotate3').click();
 else if(k==='Enter')$('action3').click();
 else{keys[k]=true;studioSpin=false;viewerLabels()}
 }else if(mode==='play'){captureLook();keys[k]=true;action(k)}
 else if(mode==='map'){
  const button={KeyZ:'atlasZoom',KeyX:'clearPin',KeyO:'storyPin'}[k];
  if(button){e.preventDefault();$(button).click()}
  else if(k==='Enter')resume()
 }else if(mode==='story'){if(sceneID===29&&(k==='Digit1'||k==='Digit2'||k==='Enter'||k==='Space'))nextScene(k==='Digit2'||k!=='Digit1'&&document.activeElement===$('vow')?'watch':'river');else if(sceneID!==29&&['Enter','Space','KeyJ'].includes(k))nextScene()}
 else if(mode==='panel'){let a=$('content').querySelectorAll('button');if(k==='Enter'||k==='Space'){if(document.activeElement.matches('#panel button'))document.activeElement.click();else back()}else if(a.length){
  const x=['ArrowRight','KeyD'].includes(k)?1:['ArrowLeft','KeyA'].includes(k)?-1:0;
  const y=['ArrowDown','KeyS'].includes(k)?1:['ArrowUp','KeyW'].includes(k)?-1:0;
  if(x||y)movePanel(x,y)
 }}
 else if(['ArrowDown','KeyS'].includes(k))select(selection+1);else if(['ArrowUp','KeyW'].includes(k))select(selection-1);else if(['Enter','Space','KeyJ'].includes(k))$('menu').querySelector('.sel').click()
})
addEventListener('keyup',e=>{
 delete keys[e.code];
 if(e.code==='Escape'&&mapEscapeHeld){
  mapEscapeHeld=false;
  if(mode==='play')captureLook()
 }
});addEventListener('blur',()=>{mapEscapeHeld=false;drag=null;keys={};if(mode==='play')menu('pause')})
addEventListener('pagehide',()=>{if(mode==='play')checkpoint()});
document.addEventListener('visibilitychange',()=>{
 globalThis.audioEngine?.setEnabled(!document.hidden&&mode==='play'&&opts.sound);
 if(encounter?.mire)mireQueen.audio(encounter);
 globalThis.guardianChapter?.syncVoice?.();last=0;fpsCount=fpsTime=0;
 for(let a of [...Object.values(library),voice,concert?.started&&fluteTrack].filter(Boolean)){if(document.hidden)a.pause();else if(a!==voice||!a.ended&&opts.sound&&opts.dub===a.spokenDub&&(mode==='play'||mode==='story'))a.play().catch(()=>{})}});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('pointerdown',e=>{if(!['play','inspect'].includes(mode)||e.target.closest('button,#radar,#stick'))return;
 if(e.button!==0||drag&&drag.id!==e.pointerId)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,total:0}
});
function orbitPointer(e){
 const held=drag?.id===e.pointerId;
 const hover=e.pointerType==='mouse'&&mode==='play';
 if(!held&&!hover)return;
 if(!held&&e.target?.closest?.('button,select,#radar,#stick,#actions,#mapScreen'))return;
 const locked=!!document.pointerLockElement;
 const dx=held&&!locked?e.clientX-drag.x:e.movementX||0;
 const dy=held&&!locked?e.clientY-drag.y:e.movementY||0;
 if(held){drag.x=e.clientX;drag.y=e.clientY;drag.total+=Math.abs(dx)+Math.abs(dy)}
 if(mode==='inspect'){inspectYaw+=dx*.009;inspectTilt=clamp(inspectTilt+dy*.004,-.38,.49);return}
 if(mode!=='play'||combat||player?.bout||(!dx&&!dy))return;
 const turn=clamp(dx,-135,135)*.0057;
 if(offshore?.boat)offshore.look+=turn;
 else if(voyage)voyage.look=clamp(voyage.look+turn,-1.85,1.85);
 else{
  heading+=turn;
  if(player?.tavern)player.tavern.watch=false;
  else fieldHeight=clamp(fieldHeight+clamp(dy,-110,110)*.0038,-.86,.96)
 }
}
addEventListener('pointermove',e=>{
 if(!document.pointerLockElement||e.pointerType!=='mouse')orbitPointer(e)
});
// Use relative mouse deltas under lock, including browsers that freeze pointer coordinates.
addEventListener('mousemove',e=>{
 if(!document.pointerLockElement||mode!=='play'||(!e.movementX&&!e.movementY))return;
 if(wakePlayer())return;
 orbitPointer({pointerId:drag?.id??-1,pointerType:'mouse',target:e.target,
  movementX:e.movementX,movementY:e.movementY,clientX:e.clientX,clientY:e.clientY})
});
// Pointer lock and chorded mouse buttons still emit mousedown/up.
addEventListener('mousedown',pressGuard);
addEventListener('mouseup',releaseGuard);
addEventListener('pointerup',e=>{if(e.button===0&&drag?.id===e.pointerId){if(mode==='play'&&drag.total<5)action('KeyJ');drag=null}});
touchControls=bindTouchControls();
if(touch){touchPrompts=bindTouchPrompts();touchLayout.init(true)}
let simulationDebt=0;
let fpsTime=0,fpsCount=0,fpsAvg=60,scale3=1;
// A short stall must not keep resizing the canvas. Lower distant detail
// first and recover gradually. Only auto resolution + auto scale can
// change the pixel budget. Manual graphics settings always win.
let slowSamples=0,fastSamples=0,nextRender=0;
function scaleQuality(raw){
 if(typeof opts!=='undefined'&&opts.detail===4&&raw>0&&raw<.5&&!document.hidden){
  const goal=Math.min(opts.limit||60,60);
  const pixels=(gpu||opts.adaptive)&&!opts.resolution&&!opts.pixelScale;
  slowSamples=fpsAvg<.82*goal?slowSamples+1:0;
  fastSamples=fpsAvg>=.96*goal?fastSamples+1:0;
  if(slowSamples>=2||fastSamples>=10){
   const prev=autoPixels,prevTier=autoTier;
   if(slowSamples){
    if(autoTier===2)autoTier=1;
    else if(pixels&&autoPixels===100)autoPixels=85;
    else if(autoTier===1)autoTier=0;
    else if(pixels&&autoPixels===85&&fpsAvg<.66*goal)autoPixels=75;
    else if(!gpu&&pixels&&autoPixels===75&&fpsAvg<22)autoPixels=60;
   }else if(pixels&&autoPixels===60)autoPixels=75;
   else if(pixels&&autoPixels===75)autoPixels=85;
   else if(!autoTier)autoTier=1;
   else if(pixels&&autoPixels===85)autoPixels=100;
   else autoTier=2;
   slowSamples=fastSamples=0;
   if(prevTier!==autoTier)stillKey='';
   if(autoPixels!==prev)resizeGame()
  }
 }
 if(!opts.adaptive||gpu){scale3=1;return}
 if(raw<=0||raw>=.5||document.hidden)return;
 // Hysteresis avoids a foliage tier flip every second at 27/42 FPS.
 if(fpsAvg<27)scale3=.50;
 else if(fpsAvg>=46)scale3=1;
 else if((scale3===1&&fpsAvg<42)||(scale3===.50&&fpsAvg>=31))scale3=.63
}
function animate(t){
 if(document.hidden){last=0;simulationDebt=0;fpsCount=fpsTime=0;requestAnimationFrame(animate);return}
 if(opts.limit&&(mode==='play'||mode==='story')){
  const spacing=1000/opts.limit;
  if(nextRender>t+.65&&nextRender-t<=spacing){requestAnimationFrame(animate);return}
  nextRender=(Math.abs(nextRender-t)<spacing?nextRender:t)+spacing
 }else nextRender=0;
 if(screenCanvas&&renderDpr!==(window.devicePixelRatio||1))resizeGame();
 // Pace to the display. Discard suspended time and bound the cost of
 // recovering from shader compilation, window moves and other stalls.
 const gap=last?(t-last)*.001:0,resumed=!last||gap>.5;
 const raw=resumed?1/60:Math.max(0,gap),dt=Math.min(raw,0.05);last=t;
 if(resumed)simulationDebt=0;
 const releasePad=typeof pollPad==="function"?pollPad(dt):null;
 if(mode==='play'){
  if(typeof tickEnvironment==='function'&&player)tickEnvironment(dt,player);
  if(resumed){fpsCount=0;fpsTime=0;slowSamples=fastSamples=0}
  else{
   fpsCount++;fpsTime+=raw;
   if(fpsTime>=1){
    const millis=1000*fpsTime/fpsCount;fpsAvg=Math.round(fpsCount/fpsTime);fpsTime=0;fpsCount=0;
    scaleQuality(raw);
    const r=$('fpsReadout');r.hidden=!opts.fps;
    if(opts.fps)r.textContent=fpsAvg+' FPS · '+millis.toFixed(1)+' ms · '+(gpu?'WebGL 2':'CPU')+' · '+W+'×'+H
   }
  }
 }else{fpsTime=0;fpsCount=0;slowSamples=fastSamples=0}
 if(mode==='play'){
  // Accumulate fractional ticks across irregular RAF intervals. Use the
  // same quantum at 60, 144 and 240 Hz, with at most twelve catch-up ticks.
  const step=1/240;
  simulationDebt+=dt;
  const steps=Math.min(12,Math.floor((simulationDebt+1e-9)*240));
  simulationDebt=Math.max(0,simulationDebt-steps*step);
  for(let i=0;i<steps&&mode==='play';i++)update(step,i===steps-1,step,steps*step)
 }else{
 simulationDebt=0;
 if(globalThis.guardianChapter?.busy)guardianChapter.frame(Math.min(.35,gap||dt));
 else if(ready&&descent)descentFrame(gap>0?Math.min(gap,.5):dt);
 else if(ready&&encounter)encounterFrame(gap>0?Math.min(gap,.5):dt);
 else if(ready&&film)filmFrame(gap>0?Math.min(gap,.5):dt);
 else if(ready&&(mode==='story'||mode==='inspect')){now+=dt;cinema(dt)}
 if(!globalThis.guardianChapter?.busy&&!descent&&!encounter&&!film&&mode!=='inspect'&&mode!=='inventory')motes(t)
 }
 releasePad?.();
 if(mode==='map'&&wideAtlas&&typeof atlasWeather!=='undefined')atlasWeather.tick(t);
 if(typeof padPrompts==="function")padPrompts();
 requestAnimationFrame(animate)
}
let inspectLast='title';
function viewerLabels(){
 $('inspectHeader').querySelector('h2').textContent=L('Ediseu','ედისეუ');
 $('inspectHeader').querySelector('p').textContent=L('Drag to rotate · Scroll to zoom','გადაათრიე მოსაბრუნებლად · გაადიდე ბორბლით');
 $('leave3').title=L('Back','უკან');
 $('rotate3').textContent=studioSpin?L('Stop rotation','შეჩერება'):L('Rotate','ბრუნვა');
 $('action3').textContent=L(['Idle','Walk','Sword','Trot','Run','Gallop','Bare hands'],['დგომა','სიარული','ხმალი','ჩორთი','სირბილი','ჭენება','ხელჩართული ბრძოლა'])[studioAction]+'  ›'
}
function inspectHero(){
 inspectLast=mode;inspectYaw=-.38;studioSpin=true;studioAction=0;inspectZoom=1;inspectTilt=0;
 screen('inspect');viewerLabels()
}
$('leave3').onclick=back;
$('rotate3').onclick=()=>{studioSpin=!studioSpin;viewerLabels()};
$('action3').onclick=()=>{studioAction=(studioAction+1)%inspectSpeeds.length;studioTime=0;viewerLabels()};
$('out3').onclick=()=>inspectZoom=Math.min(1.28,inspectZoom+.14);
$('in3').onclick=()=>inspectZoom=Math.max(.36,inspectZoom-.14);
addEventListener('wheel',e=>{
 if(mode==='map'&&e.target===$('atlas'))return zoomAtlas(e);
 let d=Math.sign(e.deltaY)*.07;
 if(mode==='inspect')inspectZoom=clamp(inspectZoom+d,.36,1.28);
 if(mode==='play'&&!combat)fieldZoom=clamp(fieldZoom+d,.74,1.54)
},{passive:false});
addEventListener('pointercancel',e=>{
 if(drag?.id===e.pointerId)drag=null;
 if(e.pointerType==='mouse'){delete keys.mouseGuard;delete keys.guardUntil}
});
labels();menu();requestAnimationFrame(animate);
if(courtVisit){
 const wait=document.createElement('div');
 wait.id='courtLoading';wait.setAttribute('role','status');
 wait.style.cssText='position:fixed;inset:0;background:#0e1016ed;color:#f6da9e;display:grid;place-items:center;z-index:2147483647;font:1.3rem Georgia,serif';
 if(valleyVisit)wait.style.background='#091711 linear-gradient(150deg,#152b2d,#0c1d1a 64%,#111915)';
 if(storyVisit==='kajis'){
  wait.style.background='linear-gradient(180deg,#03101311 10%,#02070800 53%,#020809ed 100%),#091113 url("kaji-cave.webp") center 36%/cover no-repeat';
  wait.style.alignContent='end';wait.style.paddingBottom='11vh';wait.style.textShadow='0 2px 5px black';
 }
 wait.textContent=fieldsVisit?L('Entering Farming Hamlet…','მიწათმოქმედთა სოფელში შესვლა…'):storyVisit==='crossing'?L('Riding to the old bridge…','ძველი ხიდისკენ…'):storyVisit==='kajis'?L('Entering the Cave of the Kajis…','ქაჯების მღვიმეში შესვლა…'):storyVisit==='tkashmafa'?L('Entering Tkashmafa’s Mire…','ტყაშმაფას ჭაობში შესვლა…'):ringVisit?L('Entering the wrestling ground…','საჭიდაო მოედანი…'):parkourVisit?L('Entering Enguri…','ენგური…'):wildlifeVisit?L(...wildlifeVisit.title)+'…':fortVisit?L('Entering Tsikhisdziri…','ციხისძირში შესვლა…'):nightVisit==='highland'||nightVisit==='snowroad'?L('Entering Highland Crown…','მთის გვირგვინი…'):nightVisit?(nightVisit==='gonio'||nightVisit==='throne'?L('Entering the court…','ეზოში შესვლა…'):L('Entering Blackthorn Hollow…','ეკლიან ხეობაში შესვლა…')):valleyVisit?L('Entering Emerald Valley…','ზურმუხტის ხეობაში შესვლა…'):storyVisit?L('Entering Colchis…','კოლხეთში შესვლა…'):villageVisit?L('Entering Sector 3…','მესამე სექტორში შესვლა…'):L('Entering the King’s Palace…','მეფის სასახლეში შესვლა…');
 document.body.append(wait);
 document.documentElement.classList.remove('at-start');
 oathMenu.reveal()
}
const worldReady=Promise.all([assets,loadSteeds(),...Object.keys(castFiles).map(loadCast)]).then(initRealm).then(()=>{document.documentElement.classList.add('rendered')}).catch(e=>{console.error(e);$('subtitle').textContent=L('Reload to retry','განაახლე გვერდი')});

if(courtVisit)worldReady.then(()=>{
 const wait=$('courtLoading');
 if(ready&&mode==='title'&&storyVisit){
  const devi=storyVisit==='devi',iron=storyVisit==='iron'||devi,street=storyVisit==='hollow';
  const enter=document.createElement('button');
  enter.type='button';
  if(storyVisit==='crossing')$('menu').hidden=true;
  if(storyVisit==='tkashmafa'){
   mireQueen.warm();wait.style.background='radial-gradient(ellipse at 50% 67%,#203b34 0%,#101e1b 48%,#040908 98%)';
   $('menu').hidden=true
  }
  enter.textContent=storyVisit==='crossing'?L('Play Level 2 · The Price of a Crossing','დონე 2 · გადასასვლელის ფასი'):storyVisit==='tkashmafa'?L('Play · Tkashmafa’s Mire','ნახვა · ტყაშმაფას ჭაობი'):storyVisit==='saba'?L('Play · Saba in the pines','ნახვა · საბა ფიჭვნარში'):storyVisit==='gonio-room'?L('Play · Morning at Gonio','ნახვა · დილა გონიოში'):devi?L('Play · The Fallen Devi','ნახვა · დამარცხებული დევი'):iron?L('Play · The Iron Seal','ნახვა · რკინის ბეჭედი'):street?L('Visit Riverfolk Hollow','მდინარელთა სოფელში შესვლა'):L('Play · Mzia’s Threshold','ნახვა · მზიას ზღურბლთან');
  enter.style.cssText='cursor:pointer;font:inherit;color:inherit;padding:1em 2em;background:#211d18;border:1px solid #b9975e;letter-spacing:.04em';
  if(storyVisit==='tkashmafa'){
   enter.style.cssText+=';background:#0d1e1ad1;color:#f0d7a2;font-family:Cinzel,Kartuli,serif;font-size:clamp(16px,2.9vh,28px);letter-spacing:.08em'
  }
  if(storyVisit==='kajis'){
   $('menu').hidden=true;enter.textContent=L('Enter the Cave of the Kajis','შედი ქაჯების მღვიმეში');
   enter.style.cssText+=';background:#0a1417ec;font-family:Cinzel,Kartuli,Georgia,serif;font-size:clamp(15px,2.6vh,28px);letter-spacing:.05em'
  }
  wait.replaceChildren(enter);enter.focus();
  enter.onclick=()=>{
   enter.disabled=true;listen();wait.remove();
   if(storyVisit==='kajis'){
    timeManager.setTime(16.5);
    start({region:2,gonio:1,x:181.7,s:406.85,heading:Math.PI+.094,mounted:false,camp:0,found:[],hp:100,potions:3});
    kajiPass.intro();
    return
   }
   if(storyVisit==='tkashmafa'){
    timeManager.setTime(17.5);
    start({region:2,gonio:1,x:-207,s:498,heading:0,mounted:false,camp:0,found:[],hp:100,potions:3});
    return
   }
   if(storyVisit==='crossing'){
    // Visits are session-only so trying a chapter cannot replace a campaign save.
    timeManager.setTime(8.1);
    start({region:2,gonio:1,...guardianChapter.river.points.bridge,mounted:true,heading:0,camp:0,found:[],hp:100,potions:3,
     guardian:{v:1,coastal:1,step:'river',complete:true,met:true,seals:1,chains:0,ring:true,letter:true,river:{step:'bridge'}}});
    guardianChapter.tick(.01);return
   }
   if(storyVisit==='saba'){
    timeManager.setTime(16.5);
    start({region:2,x:pathX(377),s:377,heading:0,mounted:false,camp:0,found:[],hp:100,potions:3,
     guardian:{v:1,step:'cross',letter:true,bridge:2}});
    return
   }
   if(storyVisit==='gonio-room'){
    start({region:2,gonio:1,x:-346,s:99,heading:0,mounted:false,camp:0,found:[],hp:100,potions:3,
     guardian:{v:1,step:'morning',met:true,ring:true,letter:true,seals:1}});
    return
   }
   const p=iron?{x:pathX(388)-1.35,s:386.6}:street?{x:1189,s:515}:guardianChapter.river.points.mint;
   const guardian=iron?{v:1,fallen:devi,step:'seal',met:true,ring:true,letter:true}:
    {v:1,coastal:1,step:'river',complete:true,met:true,seals:1,river:{step:'mint',route:'bank',away:true,promise:true,boot:0}};
   timeManager.setTime(iron?17:15.5);
   start({region:2,...p,heading:street?1.54:0,mounted:false,camp:0,found:[],hp:100,potions:3,guardian});
   if(street)announce(L('Riverfolk Hollow · Temporary visit','მდინარელთა სოფელი · დროებითი ვიზიტი'),4);
   else if(!devi)guardianChapter.action('KeyE')
  };
  return
 }
 wait.remove();
 if(!ready||mode!=='title')return;
 if(wildlifeVisit){
  const {x,s,heading,title}=wildlifeVisit;
  timeManager.setTime(10.5);
  start({region:2,gonio:1,x,s,heading,mounted:false,camp:0,found:[],hp:100,potions:3});
  player.wildlifeView=1;
  Object.assign(horseState,safeSpot({x:x-6,s:s-4},.83,4)||horseState);
  announce(L(...title)+L(' · Temporary visit',' · დროებითი ვიზიტი'),3);
  return
 }
 if(nightVisit){
  if(nightVisit==='highland'||nightVisit==='snowroad'){
   const ridge=nightVisit==='highland';
   timeManager.setTime(ridge?18.85:15.94);
   weatherManager.resumeAt({sector:5});
   const pos=ridge?[-37,848,.024]:[-133.32,847.34,.781];
   start({region:2,x:pos[0],s:pos[1],heading:pos[2],mounted:false,camp:0,found:[],hp:100,potions:5});
   Object.assign(horseState,{x:pos[0]-6,s:pos[1]-6});
   announce(L('Highland Crown · Temporary visit','მთის გვირგვინი · დროებითი ვიზიტი'),4);
   return
  }
  const palace=nightVisit==='throne',fort=nightVisit==='gonio';
  const pos=palace?[1872,612,0]:fort?[-332,115.7,0]:nightVisit==='nightfall'?[2552.62,1422.21,-.167]:nightVisit==='chapel'?[2724.35,1546.62,-.46]:nightVisit==='serpent'?[2519.6,1802.63,.02]:[2535.6,1507.31,.042];
  timeManager.setTime(palace||fort?11:18.48);
  weatherManager.resumeAt({sector:palace?3:fort?0:9});
  start({region:2,gonio:1,x:pos[0],s:pos[1],heading:pos[2],mounted:false,camp:0,found:[],hp:100,potions:5});
  if(!palace)Object.assign(horseState,{x:pos[0]-6.8,s:pos[1]-4});
  announce((palace?L('King’s Palace · Sector 3','მეფის სასახლე · სექტორი 3'):fort?L('Gonio Fortress','გონიოს ციხე'):L('Blackthorn Hollow · Sector 9','ეკლიანი ხეობა · სექტორი 9'))+L(' · Temporary visit',' · დროებითი ვიზიტი'),4);
  return
 }
 if(fortVisit){
  timeManager.setTime(16.6);
  start({region:2,gonio:1,...tsikhisdziri.at(9,39.8),heading:0,mounted:true,camp:0,found:[],hp:100,potions:3});
  announce(L('Tsikhisdziri · Temporary visit','ციხისძირი · დროებითი ვიზიტი'),3);
  return
 }
 if(valleyVisit){
  const pos=valleyVisit==='valley'?[2509,524,-1.57]:valleyVisit==='falls'?[2506,847,.79]:[2556.9,531.8,.19];
  timeManager.setTime(15.25);
  start({region:2,x:pos[0],s:pos[1],heading:pos[2],mounted:false,camp:0,found:[],hp:100,potions:3});
  Object.assign(horseState,{x:pos[0]-3.7,s:pos[1]-1.2});
  announce(L('Emerald Valley · Sector 4 · Temporary visit','ზურმუხტის ხეობა · სექტორი 4 · დროებითი ვიზიტი'),4);
  return
 }
 timeManager.setTime(10);
 if(ringVisit||parkourVisit){
  const pos=ringVisit?{x:chidaoba.pin.x,s:chidaoba.pin.s+3.9,heading:pi}:{x:-149.6,s:793,heading:-pi/2};
  start({region:2,gonio:1,...pos,mounted:false,camp:ringVisit?0:14,winter:parkourVisit?5:0,found:[],hp:100,potions:3});
  Object.assign(horseState,ringVisit?{x:1826,s:268}:{x:-148,s:788});
  announce(ringVisit?L('Chidaoba · Royal Village','ჭიდაობა · სამეფო სოფელი'):touch?L('Push the stick up to free-run','სირბილისთვის აწიე ჯოისტიკი'):L('Hold Shift + W to free-run','გეჭიროს Shift + W სირბილისთვის'),3);
  return
 }
 if(fieldsVisit){
  timeManager.setTime(16.35);weatherManager.resumeAt({sector:3});
  const place=husbandry.visit;
  start({region:2,...place,mounted:false,camp:0,found:[],hp:100,potions:3});
  player.farmView=1;
  const hitch=safeSpot({x:place.x+4,s:place.s+5.4},.84,4);
  if(hitch)Object.assign(horseState,hitch);
  announce(L('Farming Hamlet · Temporary visit','მიწათმოქმედთა სოფელი · დროებითი ვიზიტი'),3);
  return
 }
 if(villageVisit){
  const t=villageVisit,p=highroad.place(t,-9,.3);
  start({region:2,...p,heading:t.i===3?.43:-.87,mounted:false,camp:0,found:[],hp:100,potions:3});
  Object.assign(horseState,highroad.place(t,-12,3.5));
  setWaypoint(t.i===0?kingPalace.pin:highroad.towns[0]);
  announce(L(t.en+' · Sector 3 · Temporary visit',t.ka+' · სექტორი 3 · დროებითი ვიზიტი'),4);
  return
 }
 start({region:2,...kingPalace.at(9.8,78),heading:0,mounted:false,camp:0,found:[],hp:100,potions:3});
 Object.assign(horseState,kingPalace.at(5.7,88));
 setWaypoint(kingPalace.pin);
 announce(L('King’s Palace · Sector 3 · Temporary visit','მეფის სასახლე · სექტორი 3 · დროებითი ვიზიტი'),4)
});
