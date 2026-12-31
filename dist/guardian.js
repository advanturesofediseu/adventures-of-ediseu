// Only the chapter state travels with a journey. The director and enemies are transient.
globalThis.guardianChapter=(()=>{
 const road=s=>({x:pathX(s),s}),bridge=road(58),cross=road(377),hollow=road(388),coast={x:-237,s:108},gate={x:-294,s:108};
 const shift=(o,x,s=0)=>({x:o.x+x,s:o.s+s}),shepherd=shift(road(36),-3.1);
 const posts=[shift(hollow,-4),shift(hollow,4),shift(hollow,0,5)];
 const area={bridge,cross,hollow,posts,shepherd};
 const names=[null,['Badri’s Journal I','ბადრის დღიური I'],['Captain’s orders','კაპიტნის ბრძანება'],['Badri’s Journal II','ბადრის დღიური II'],['Devi','დევი'],['Mountain Tremors','მიწისძვრა']];
 const who=['NARRATOR','EDISEU','SABA','AMIRANI','BADRI','FIRST SMITH','SECOND SMITH','THIRD SMITH','YOUNG EDISEU','EDISEU, V.O.','SHEPHERD','UNKNOWN ARCHER','FIRST HEAD','SECOND HEAD','THIRD HEAD','DEVI, TOGETHER','DEVI','GATES','MESSENGER','GATES, BELOW','GUARD','GENERAL'];
 const ka=['მთხრობელი','ედისეუ','საბა','ამირანი','ბადრი','პირველი მჭედელი','მეორე მჭედელი','მესამე მჭედელი','ბავშვი ედისეუ','ედისეუ','მწყემსი','უცნობი მშვილდოსანი','პირველი თავი','მეორე თავი','მესამე თავი','დევი','დევი','გეითსი','მაცნე','გეითსი','მცველი','სარდალი'];
 let q,take,ui,voiceLine,card,doorSave=false,delay=0;
 // Retain only the current and next readings. Forget audio handles on scene exit.
 let prepared=null,queued=null;
 const beds=new Map();
 // Subtitle language is independent of the selected performance. Never fall
 // through to English if a Georgian asset is absent.
 const dub=()=>opts.dub===1?1:opts.dub===2?2:0;
 const newSpeech=new Set([78, 79, 80, 84, 85, 86, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 212, 347, 348, 349, 383, 384, 385, 386, 387, 389, 390, 398, 409, 410, 411]);
 function audioId(i){
  if(i>=500){const reused={304:3,325:35,326:36,327:37,329:34}[i-200];if(reused)return 200+reused}
  if(take?.kind==='fork'&&!take.hasHorse)return i===79?85:i===84?86:i;
  return i
 }
 function reading(i,d=dub()){
  if(i===59||i===193||i===194)return null;
  i=audioId(i);
  if(i>=200){
   if(d===2)return;
   const n=i-200;
   if(n>=300)return typeof crossingVoice!=='undefined'?crossingVoice[d]?.[n]:null;
   if(n>=25&&n<=32)return riverTracks[0][n];
   return (typeof riverMegrelian!=='undefined'&&riverMegrelian[n])||riverTracks[d]?.[n]
  }
  if(guardianTakes[d]?.[i])return guardianTakes[d][i];
  if(d===1)return typeof guardianKaTracks!=='undefined'&&guardianKaTracks[i];
  if(d===0)return typeof guardianTracks!=='undefined'&&guardianTracks[i];
 }
 function source(i,d){
  i=audioId(i);
  if(guardianTakes[d]?.[i])return 'audio/guardian/'+(d===1?'ka/':'')+'take-'+i+'.mp3';
  if(i>=500)return 'audio/river/'+(d===1?'ka/':'')+'crossing-'+(i-200)+'.mp3';
  if(i>=225&&i<=232)d=0;
  if(i>=200&&typeof riverMegrelian!=='undefined'&&riverMegrelian[i-200])return 'audio/river/xmf/'+(i-200)+'.mp3';
  if(newSpeech.has(i))return 'audio/'+(i>=200?'river/':'guardian/')+(d===1?'ka/':'')+'coast-'+(i>=200?i-200:i)+'.mp3';
  if(i===118||i===120)return 'audio/guardian/'+(d===1?'ka/':'')+(i===118?'iron-118':'iron-warning')+'.mp3';
  if([11,12,36,168].includes(i))return 'audio/guardian/'+(d===1?'ka/':'')+'warrant-'+i+'.mp3';
  if(i===8)return 'audio/guardian/'+(d===1?'ka/':'')+'ravine-'+i+'.mp3';
  if(i>=200)return 'audio/river/'+(d===1?'ka/':'')+(i-200)+'.mp3';
  return 'audio/guardian/'+(d===1?'ka/':'')+(i===-1?'open':i)+'.mp3'
 }
 function prime(i,d=dub()){
  if(!opts.sound||d===2||!reading(i,d)||prepared?.i===i&&prepared.d===d)return;
  const v=new Audio(source(i,d));v.preload='auto';prepared={i,d,v}
 }
 function track(slot,name,level,loop=false,rate=1){
  let old=beds.get(slot);
  if(old?.name===name&&loop)return;
  if(old){old.v.pause();beds.delete(slot)}
  if(!name||!opts.sound||(!opts.music&&slot==='score'))return;
  const v=new Audio('audio/'+name+'.mp3');v.loop=loop;v.playbackRate=rate;
  beds.set(slot,{v,name,level});
  v.onended=v.onerror=()=>{if(beds.get(slot)?.v===v)beds.delete(slot)};
  mixTracks()
 }
 function mixTracks(){
  for(const [slot,{v,level}] of beds){
   const music=slot==='score';
   v.volume=Math.min(1,level*(music?opts.musicGain:opts.fxGain)*(voiceLine?(music?.42:.67):1));
   if(document.hidden||take?.paused||!opts.sound||(music&&!opts.music))v.pause();
   else if(!v.ended&&v.paused!==false)v.play().catch(()=>{if(beds.get(slot)?.v===v)beds.delete(slot)})
  }
 }
 function audioCue(i){
  if(i===0||i===165)track('pass','guardian/ridge-wind',.42,true);
  if(i===118)track('vision','guardian/rumble',.16,true,.71);
  if(i===122){track('vision',null);track('woods','fx/wings',.18,false,.83)}
  if(i===14||i===15||i===167||i===169)track('pass',null);
  if(i===14||i===167)track('vault','guardian/rumble',.17,true,.68);
  if(i===15||i===169||i===176)track('vault',null);
  if(i===12||i===11)track('mail','fx/sword-mail',.34,false,.81);
  if(i===14||i===167)track('fetters','guardian/ravine-chain',.45,false,.76);
  if(i===4)track('thunder','guardian/rumble',.32,false,.74);
  if(i===9)track('air','fx/wings',.43);
  if(i===13)track('stones','guardian/debris',.31,false,1.16);
  if(i===15)track('clasp','fx/tack',.28,false,.83);
  if(i===193||i===151||i===169)track('surf','fx/surf',.28,true);
  if(i===194)track('order','guardian/paper',.51);
  const rain=i>=15&&i<=41;
  track('bed',rain?'guardian/rain':i<0?'fx/hearth':null,.29,true);
  // Own the short crackle on the scene clock so pause, skip and the
  // transition to the abandoned house always silence it.
  if(i===15)track('hearth','fx/hearth',.27);
  if(i===35||i===37)track('hearth',null);
  // The uploaded performance runs continuously across both childhood and myth.
  // Bring its last movement back as the house gives way to the high pass.
  if(i===-1)track('score','guardian/edi-backstory',.245);
  if(i===41)track('score','guardian/edi-svaneti',.26);
  if(i===42&&!beds.has('score'))track('score','guardian/edi-svaneti',.24);
  if(i===111||i===151)track('score','guardian/edi-backstory',.245);
  // The summit and its title card share a single uninterrupted music cue.
  if(i===165)track('score','guardian/edi-svaneti',.24);
  const fx=({0:'chain',3:'cloth',15:'cloth',29:'cloth',35:'cloth',39:'cloth',40:'paper',74:'paper',91:'paper',94:'chain',111:'chain',136:'cloth',165:'chain'})[i];
  if(fx)track('movement','guardian/'+(fx==='chain'&&(i===0||i===165)?'ravine-chain':fx),.49);

  if(i===15||i===35)track('foot','fx/hp-wood1',.19);
  if(i===2||i===10)track('foot','fx/hp-snow1',.33);
  if(i===0)track('air','fx/wings',.41);
  if(i===4||i===8)track('metal','fx/sword-mail',.26,false,.86);
  if(i===10)track('stones','guardian/debris',.38);
  if(i===40)track('wind','guardian/rumble',.18);
  if(i===41)track('wind',null);
  if(i===118)track('lock','guardian/chain',.31);
  if(i===62)track('foot','fx/hp-forest1',.41);
  if(i===66||i===34)track('fold','guardian/cloth',.3);
  if(i===93||i===94)track('tremor','guardian/rumble',.67);
  if(i===97)track('beast','guardian/keeper',.53);
  if(i===111)track('tremor','guardian/rumble',.39);
  if(i===178)track('wind',null);
  if(i===38)track('movement',null);
 }
 function silenceScene(carryScore=false){
  for(const [slot,{v}] of beds){
   if(carryScore&&slot==='score')continue;
   v.pause();v.onerror=v.onended=null;beds.delete(slot)
  }
  prepared=null;queued=null
 }
 const active=()=>!!q&&player?.guardian===q&&q.step!=='done';
 const friend=()=>active()&&q.met&&!q.river?.away, near=(o,r)=>o&&distance(player,o)<=r;
 const head=i=>i>=200?river.role(i-200):opts.ka?ka[who.indexOf(guardianLines[i][0])]:guardianLines[i][0],words=i=>i>=200?river.subtitle(i-200):guardianLines[i][opts.ka?2:1];
 function reset(){river.reset();silenceScene();q=take=card=null;delay=0;hide();stopVoice();guardianFilm.clear();guardianDevi.clear()}
 function restore(data){
  reset();if(data?.v===1){
   player.guardian=q={letter:true,fruit:[],clues:0,seals:0,chains:0,...JSON.parse(JSON.stringify(data))};
   if(['tower','search','fight'].includes(q.step)){q.step='hollow';q.met=true;q.key=true}
   if(!q.coastal){
    if(q.step==='seal'||q.seals)q.body={...hollow,angle:pi};
    if(q.step==='seal')q.pickup=shift(hollow,-1.35,-1.4);
    if(q.step==='pub'&&!gonioDeck(player.x,player.s))q.step='coast';
    if(['exit','pub','eagle','peak','morning','river','done'].includes(q.step))q.clues=4;
    q.coastal=1;delete q.roar;delete q.returnLine
   }
   if(q.step==='seal'&&!q.pickup)q.pickup={...hollow};
   if(['hollow','seal','coast','gate','pub','exit','eagle','peak','morning'].includes(q.step))q.met=true;
   if(q.step==='shrine')q.step='road';
   for(const id of ['inscription','errors','bowls'])delete q[id];
   if(q.step==='river'||q.complete&&camp===0&&q.step==='done'&&!q.river?.complete)river.load();
   else if(q.river)river.migrate(q.river)
  }
 }
 function hour(h){if(globalThis.timeManager&&!timeManager.locked){timeManager.timeOfDay=h;timeManager.update(0);if(globalThis.weatherManager)weatherManager.update(0,weatherManager.currentSector,weatherManager.hybridMix)}}
 function evening(){
  if(!globalThis.timeManager||timeManager.locked||q.extraDay)return;
  if(timeManager.timeOfDay>=7&&timeManager.timeOfDay<19)hour(19+40/60);
 }
 function step(s){
  q.step=s;lastHud=-1;syncCompanion();
  doorSave=!!player.tavern;try{checkpoint()}finally{doorSave=false}
 }
 function begin(d){
  player.guardian=q={v:1,coastal:1,step:'road',letter:true,cloth:true,medallion:true,seals:0,chains:0,clues:0,fruit:[],met:false};
  hour(17.75);if(d.skip)return finishDescent();
  play(-1,41,()=>play(42,46,finishDescent,'ridge'),'myth')
 }
 function loaded(){if(q.step==='river')return river.loaded();if(q.step==='exit'&&atInn(player)){step('eagle');eagle();return}if(q.step==='eagle')eagle();if(q.step==='peak')peak();if(q.step==='morning')morning()}
 function layout(){
  if(ui)return;
  const el=document.createElement('section');el.id='chronicle';
  el.innerHTML='<div class="glass"></div><div class="slug"></div><div class="slate"></div><div class="speech" aria-live="polite"></div><div class="page"></div><div class="keys"><button>Next</button><button>Skip</button><button>Pause</button></div>';
  document.body.append(el);ui={el};for(const c of ['slug','slate','speech','page','keys'])ui[c]=el.querySelector('.'+c);
  const b=ui.keys.children;b[0].onclick=advance;b[1].onclick=skip;b[2].onclick=pause
 }
 function show(){
  layout();queued=null;stopVoice();silence();screen('story');keys={};document.body.classList.add('guardian-film');
  ui.el.dataset.scene='';ui.el.dataset.paused='0';ui.el.classList.remove('reading');ui.el.style.setProperty('--mask','1');ui.el.style.setProperty('--veil','0');ui.el.hidden=false;ui.page.hidden=true;ui.speech.hidden=false;ui.slate.hidden=true;ui.slug.textContent=ui.speech.textContent='';
  const b=ui.keys.children;b[0].hidden=b[2].hidden=false;b[0].textContent=L('Next ↵','შემდეგი ↵');b[1].textContent=L('Skip scene · Esc','გამოტოვება · Esc');b[2].textContent=L('Pause · P','პაუზა · P');
  $('backdrop').style.cssText='display:none';last=performance.now()
 }
 function hide(){if(ui){ui.el.hidden=true;document.body.classList.remove('guardian-film')}}
 const memory=[
  [.95,4.23,'The first time I heard the name Amirani,','ამირანის სახელი პირველად რომ გავიგე,'],
  [4.23,7.38,'I was six years old.','ექვსი წლის ვიყავი.'],
  [7.38,11.7,'My grandmother was banking the fire for the night.','ბებია ღამით კერაზე ნაკვერჩხალს ნაცარს აყრიდა.'],
  [11.7,16.4,'I asked her why she always left one coal burning.','ვკითხე, ერთ ნაკვერჩხალს მუდამ ანთებულს რატომ ტოვებ-მეთქი.'],
  [17.25,20.7,'“So he can see us,” she said.','„რომ დაგვინახოსო“, — მითხრა.'],
  [21.62,26.55,'Then she took me to the window and pointed to the mountain.','მერე სარკმელთან მიმიყვანა და მთისკენ გაიშვირა ხელი.']
 ];
 const wordsSafe=i=>i===194?L(...guardianDocs[2]):i>=200||i>=0&&i<175||i>=179&&i<=192?words(i>=500?i:audioId(i)):'';
 function stopVoice(){
  const v=voiceLine;voiceLine=null;
  if(v){v.onended=v.onerror=null;v.pause()}
 }
 function syncVoice(){
  mixTracks();
  if(prepared&&(!opts.sound||prepared.d!==dub()))prepared=null;
  const v=voiceLine;if(!v)return;
  if(!opts.sound||v.chapterDub!==dub()){stopVoice();mixTracks();return}
  v.volume=Math.min(1,.94*(opts.dialogueGain??1));
  if(document.hidden||mode!=='play'&&mode!=='story'||take?.paused)v.pause();
  else if(v.paused&&!v.ended)startVoice(v)
 }
 function startVoice(v){
  v.play().catch(()=>{if(v===voiceLine&&!document.hidden&&!take?.paused&&(mode==='play'||mode==='story')){stopVoice();mixTracks()}})
 }
 function speak(i){
  stopVoice();
  const d=dub();
  if(!opts.sound||d===2||!(i===-1||reading(i,d)))return;
  if(voice){voice.pause();voice=null}
  const v=voiceLine=prepared?.i===i&&prepared.d===d?prepared.v:new Audio(source(i,d));
  prepared=null;v.chapterDub=d;
  v.volume=Math.min(1,.94*(opts.dialogueGain??1));mixTracks();
  v.onended=v.onerror=()=>{if(v===voiceLine){voiceLine=null;mixTracks()}};
  if(!document.hidden&&!take?.paused)startVoice(v)
 }
 function bark(i){
  if(voiceLine&&![108,109,110].includes(i)){queued=i;return}
  queued=null;
  $('bark').textContent=head(i)+'  ·  '+words(i);$('bark').hidden=false;
  barkTime=Math.max(2.2,words(i).length/16+.9,reading(i)?.[0]||0);speak(i)
 }
 function pause(){
  if(!take)return;
  take.paused=!take.paused;ui.el.dataset.paused=take.paused?'1':'0';ui.keys.children[2].textContent=take.paused?L('Resume','გაგრძელება'):L('Pause · P','პაუზა · P');
  syncVoice()
 }
 function filmRun(list,kind,done,props={}){
  show();const [first,...order]=list;
  take={first,end:list.at(-1),kind,done,total:0,order,...props};soundMix();cue(first)
 }
 const span=(a,b)=>Array.from({length:b-a+1},(_,j)=>a+j);
 function play(first,end,done,kind='field'){show();take={first,end,kind,done,total:0};soundMix();cue(first)}
 function elStyle(i){
  ui.el.dataset.scene=i===14||i===167||i===168?'dungeon':i>=118&&i<=121?'vision':i===178?'pass':i>=37&&i<=41?'return':i===-1?'hearth':i>=15&&i<=40||i>=131&&i<=150||i>=170&&i<=173?'room':i<=14||i>=165&&i<=168||i===176?'summit':'road';
  ui.el.style.setProperty('--light','0');
 }
 function cue(i){
  const a=take;ui.keys.children[0].style.opacity="";a.u=0;a.envelope=0;a.door=false;a.i=i;a.time=a.mark=a.mouth=a.stalled=a.lastSample=0;stopVoice();
  ui.el.style.setProperty('--veil',i===42?'1':'0');
  if(i===42)ui.slug.style.opacity='0';
  ui.slate.hidden=i!==176&&i!==177&&i!==178;
  ui.slate.style.opacity='0';
  ui.slate.innerHTML=({178:L('<span>The Adventures of</span> <strong>Ediseu</strong>','<span>ედისეუს</span> <strong lang="ka">თავგადასავალი</strong>'),176:L('Level 1 complete<small>The Last Guardian · Iron Seals 1/3 · Chains Broken 0/3</small><small>The first seal recovered · Badri’s trail rediscovered</small>','დონე 1 დასრულებულია<small>უკანასკნელი მცველი · ბეჭდები 1/3 · ჯაჭვები 0/3</small>'),177:L('Level 2<small>The Price of a Crossing</small>','დონე 2<small>გადასასვლელის ფასი</small>')})[i]||'';
  if([0,10,14,15,37,38,94,167,193].includes(i))a.total=0;
  const title=i===0?[L('The Caucasus','კავკასია'),L('The First Fire','პირველი ცეცხლი')]:
   i===10?[L('Twelve years ago','თორმეტი წლის წინ'),L('The northern pass','ჩრდილოეთის უღელტეხილი')]:
   i===14?[L('The cliff prison','კლდეში ნაკვეთი საპყრობილე'),L('The lower dungeon','ქვედა დილეგი')]:
   i===37?[L('Twelve years later','თორმეტი წლის შემდეგ'),L('Svaneti','სვანეთი')]:
   i===38?[L('Wanted by order of the crown','მეფის ბრძანებით იძებნება'),L('Ediseu, son of Badri','ედისეუ, ბადრის ძე')]:
   i>=15&&i<=17?[L('Before the journey','გამგზავრებამდე'),L('Svaneti','სვანეთი')]:i>=42&&i<=43?[L('Level 1 · The Last Guardian','დონე 1 · უკანასკნელი მცველი'),L('Svaneti','სვანეთი')]:i===193?[L('Gonio Fortress','გონიოს ციხე'),L('Black Sea coast','შავი ზღვის სანაპირო')]:i===94?[L('The First Seal','პირველი ბეჭედი'),L('The Hollow of Bones','ძვლების ხეობა')]:null;
  ui.slug.innerHTML=title?title[0]+'<strong>'+title[1]+'</strong>':'';
  ui.speech.textContent=wordsSafe(i)||'';
  elStyle(i);
  a.transition=[0,1,4,10,15,36,37,38,41,42,59,193,111,131,151,165,167,169,170,176,177,178].includes(i);
  a.endFade=[-1,3,14,35,36,37,41,150,164,168,169,173,176,178].includes(i);
  a.language=opts.ka;
  a.dub=dub();
  a.reading=reading(i,a.dub===2?+!!opts.ka:a.dub);
  const clip=a.reading?.[0];
  // Give Saba time to land before answering. Streaming either dub must
  // never suspend him in the air or skip the landing on audio catch-up.
  a.lead=i===62?1.46:i===111?3:i===174?2.6:0;a.pendingSpeech=a.lead>0;
  const planned=({59:7,60:3,111:6.5,174:6,179:3.4,193:6.8,194:8,'-1':29,0:12,1:6,2:6,3:10,9:11,10:4.6,11:5.35,12:3,13:11.8,14:13.2,32:2.16,167:4,15:3.7,17:2.1,19:3.32,21:2.32,23:2.9,25:2.1,27:2.73,31:2.59,34:2.34,28:3.4,29:3.3,35:7,36:8,37:6,38:4.6,39:4.4,40:10,41:6,61:4,66:5.6,94:5,117:2.25,136:3.2,146:5,157:6,163:5.4,169:6,173:3,176:5,177:6.2,178:16.4})[i]||0;
  // Keep the original Svaneti camera timing even when a translation is shorter.
  a.duration=a.kind==='ridge'?Math.max([3.45,3.86,4.66,2.45,5.678][i-42],(reading(i,0)?.[0]||0)+.18,(clip||0)+.18):Math.max(1.88,planned,(wordsSafe(i)||'').length/17+.69,(clip||0)+.4);
  if(i===118||i===120)a.duration=Math.max(i===118?3.12:3.74,(clip||1)+1.33);
  if(i===119)a.duration=Math.max(2.29,a.duration);
  if(i===8)a.duration=Math.max(a.duration,(clip||1)+1.45);
  if(a.lead){a.duration=Math.max(a.duration,a.lead+(clip||2)+.4);ui.speech.textContent=''}
  if(a.seq){
   river.cue(a,ui);speak(i);guardianFilm.cue(a);
   const next=a.seq.find(j=>reading(j));if(next!=null)prime(next);
   return
  }
  if(!a.pendingSpeech)speak(i);
  audioCue(i);guardianFilm.cue(a);
  if(a.order){const next=a.order.find(j=>reading(j));if(next!=null)prime(next);return}
  if(a.dub!==2&&opts.sound)for(let j=i+1;j<=Math.min(a.end,174);j++)if(reading(j)){prime(j);break}
 }
 function advance(){
  if(card)return card.buttons[card.index]?.click();
  if(!take)return;
  if(take.paused)return pause();
  const i=take.i;
  if(take.order)return take.order.length?cue(take.order.shift()):skip();
  if(take.seq)return take.seq.length?cue(take.seq.shift()):skip();
  if(i===41)return cue(178);
  if(i===168)return cue(176);
  if(i===173)return cue(177);
  if(i>=take.end)return skip();
  cue(i+1)
 }
 function skip(){
  if(card){card=null;hide();resume();return}
  if(!take)return;
  silenceScene(take.i===178);
  const a=take;take=null;stopVoice();hide();guardianFilm.clear();keys={};
  if(!descent)resume();
  a.done();soundMix()
 }
 function frame(dt){
  const a=take;if(!a||a.paused||document.hidden)return;
  // On the ridge the original continuous camera and rider share one clock.
  // A buffered line catching up must never fast-forward the horse or orbit.
  if(a.kind==='ridge'){
   dt=Math.min(dt,.125);
   if(voiceLine&&!voiceLine.ended){
    if(voiceLine.currentTime>(a.lastSample||0))a.stalled=0;
    else if((a.stalled+=dt)>(voiceLine.readyState<3?6:2.5))stopVoice();
    a.lastSample=voiceLine?.currentTime||0
   }
  }else if(voiceLine&&!voiceLine.ended){
   const elapsed=voiceLine.currentTime+a.lead-a.time;
   if(elapsed>0){dt=elapsed;a.stalled=0}
   else if((a.stalled+=dt)<(voiceLine.readyState<3?6:2.5))dt=0;
   else stopVoice()
  }
  if(a.i===62&&a.pendingSpeech)dt=Math.min(dt,1/12);
  a.time+=dt;a.total+=dt;a.u=Math.min(1,a.time/a.duration);
  const i=a.i,t=a.time,el=ui.el.style;
  if(a.pendingSpeech&&t>=a.lead){a.pendingSpeech=false;ui.speech.textContent=wordsSafe(i);speak(i)}
  if(i===13){
   const foot=Math.floor(t*3.7);
   if(t<10.27&&foot!==a.mark){a.mark=foot;track('sprint'+foot%2,'fx/hp-snow'+foot%4,.27,false,1.17+.08*(foot%3))}
   if(t>=10.27&&a.mark<50){a.mark=50;track('stones','guardian/debris',.47);track('air','guardian/cloth',.47,false,.74)}
  }
  if(i===14&&t>=4.2&&!a.mark){a.mark=1;track('gate','guardian/chain',.64,false,.82);noise(.53,.22,93)}
  if(i===3)while((a.strike||0)<3&&t>6.9+(a.strike||0)*1.06){a.strike=(a.strike||0)+1;track('iron'+a.strike,'guardian/ravine-hammer',.11*a.strike,false,.75+.08*a.strike)}
  if(a.language!==opts.ka){a.language=opts.ka;ui.speech.textContent=a.pendingSpeech?'':wordsSafe(i)||''}
  if(i>=0&&a.kind!=='ridge'){
   const fadeIn=a.transition?1-seaSmooth(Math.min(1,t/.46)):0;
   const fadeOut=i===178?seaSmooth((t-14.2)/1.7):a.endFade?1-seaSmooth(Math.min(1,Math.max(0,(a.duration-t)/.42))):0;
   el.setProperty('--veil',String(Math.max(fadeIn,fadeOut)))
  }
  if(i===38&&t>=1.24&&!a.door){a.door=true;track('movement','guardian/door',.53)}

  if(i===-1){
   if(t>20.71&&!a.shutterSound){a.shutterSound=true;track('open','guardian/shutters',.61)}
   if(t>23.54&&!a.passSound){a.passSound=true;track('bird','fx/wings',.26)}
   const sub=memory.find(([start,end],j)=>{
    const bounds=a.dub===1&&typeof hearthKaTiming!=='undefined'&&hearthKaTiming[j];
    return bounds?t>=bounds[0]&&t<bounds[1]:t>=start&&t<end
   });
   ui.speech.textContent=sub?sub[opts.ka?3:2]:'';
   el.setProperty('--veil',String(Math.max(1-seaSmooth(t/1.05),seaSmooth((t-28.4)/.6))))
  }
  const titleAge=a.total;
  if(i===178)ui.slate.style.opacity=String(seaSmooth((t-8.2)/1.7)*seaSmooth((15.65-t)/1.35));
  else if(!ui.slate.hidden)ui.slate.style.opacity=String(seaSmooth(t/.88)*seaSmooth((a.duration-t)/.62));
  if(i===-1||i>=15&&i<=36)el.setProperty('--light',String((i===-1&&t>20.7?0:1)*(.74+.11*sin(now*10)+.08*cos(now*17))));
  if(i===177)ui.speech.textContent=t<4.8?L('The guards took the stranger to the bridge.','მცველებმა უცნობი ხიდთან წაიყვანეს.'):'';
  if(i===163&&t<1.12)ui.speech.textContent=L('Wait…','მოიცადე…');
  if(i===163&&t>=1.12&&(t<=1.9||voiceLine))ui.speech.textContent=L('Now!','ახლა!');
  ui.slug.style.opacity=String(seaSmooth(titleAge/.9)*(1-seaSmooth((titleAge-2.65)/.8)));
  if(i===40){
   const parts=opts.ka?[badriLetter.slice(0,2).join(' '),badriLetter.slice(2).join(' ')]:
    [words(i).split('. ')[0]+'.',words(i).split('. ').slice(1).join('. ')];
   ui.speech.textContent=parts[+(t>=a.duration*.43)]
  }
  if(a.seq&&river.frame(a,ui))return;
  if((i===35&&t>2.1||i===36&&t>2.93)&&!voiceLine)ui.speech.textContent='';
  if(i===163&&t>1.9&&!voiceLine)ui.speech.textContent='';
  if(i===9&&t>6.9&&!voiceLine)ui.speech.textContent='';
  const env=a.reading?.[1];
  const clock=voiceLine?.currentTime??(t-a.lead),m=Math.floor(clock/.06),f=clock/.06-m;
  a.mouth=a.pendingSpeech?0:env?(Number(env[m]||0)*(1-f)+Number(env[m+1]||0)*f)/9:wordsSafe(i)&&a.u<.83?.48+.4*sin(now*15):0;
  // Ease the jaw between audio samples without delaying the spoken line.
  a.mouth=a.envelope=(a.envelope??0)+(a.mouth-(a.envelope??0))*(1-Math.exp(-Math.min(dt,.1)*43));
  if(i===46){
   const score=beds.get('score');
   if(score){score.level=.24*seaSmooth((a.duration-t)/2.45);mixTracks()}
  }
  if(a.kind==='ridge'){
   const times=[0,3.45,7.31,11.97,14.42,descentDuration-.002],j=i-42;
   const target=times[j]+(times[j+1]-times[j])*a.u;
   el.setProperty('--mask',String(1-seaSmooth((target-17.5)/2.6)));
   el.setProperty('--veil',String(1-seaSmooth(target/1.25)));
   if(descent&&target>descent.time)descentFrame(target-descent.time);
  }else{now+=dt;guardianFilm.frame(a,dt,area,q)}
  if(a.time>=a.duration&&(!voiceLine||voiceLine.ended)){

   advance()
  }
 }
 function page(name,text,choices){
  show();ui.el.classList.add('reading');card={index:0,buttons:[]};ui.speech.hidden=true;ui.keys.children[0].hidden=ui.keys.children[2].hidden=true;ui.keys.children[1].textContent=L('Back · Esc','უკან · Esc');ui.page.hidden=false;ui.page.scrollTop=0;
  ui.page.innerHTML='<h2>'+name+'</h2><p>'+text+'</p>';
  for(const [label,fn] of choices){const b=document.createElement('button');b.textContent=label;b.onclick=fn;ui.page.append(b);card.buttons.push(b)}
  card.buttons[0]?.focus?.({preventScroll:true})
 }
 function choose(dir){if(!card)return;card.index=(card.index+Math.sign(dir)+card.buttons.length)%card.buttons.length;card.buttons[card.index].focus?.()}
 function keyboard(e){
  if(!take&&!card){if(e.code==='KeyN'&&mode==='play'&&q&&!combat&&!concert&&!rideTransition){if(!e.repeat)journal();return true}return false}
  if(e.repeat)return true;
  if(card&&['ArrowUp','ArrowLeft','KeyW','KeyA'].includes(e.code))choose(-1);
  else if(card&&['ArrowDown','ArrowRight','KeyS','KeyD','Tab'].includes(e.code))choose(1);
  else if(e.code==='KeyP')pause();else if(e.code==='Escape')skip();else if(['Enter','Space','KeyE','KeyJ'].includes(e.code))advance();
  return true
 }
 function read(n){page(n===6?L('Badri’s letter','ბადრის წერილი'):L(...names[n]),n===6?words(40):L(...guardianDocs[n]),[[L('Close','დახურვა'),skip],[L('Journal','დღიური'),journal]])}
 function journal(){
  const ids=[6,q.key?1:null,q.clues&4?2:null,q.seals?3:null,q.seals?4:null,q.shepherd?5:null].filter(n=>n!==null);
  let text=L('Iron seals ','რკინის ბეჭდები ')+q.seals+'/3   ·   '+L('Chains broken ','გაწყვეტილი ჯაჭვები ')+q.chains+'/3\n'+L('Ram medallion · Family cloth','ვერძის მედალიონი · ოჯახის ქსოვილი')+(q.key?L(' · Bronze key',' · ბრინჯაოს გასაღები'):'')+(q.seals?L('\nFlesh · Mist arrows','\nხორცი · ნისლის ისრები'):'')+(q.ring?L(' · Badri’s ring',' · ბადრის ბეჭედი'):'');
  if(q.river)text+=river.journal();
  if(active())text=(q.step==='road'?L('In My Father’s Footsteps','მამის ნაკვალევზე')+'\n':'')+task()+'\n\n'+text;
  page(q.river?L('The Price of a Crossing','გადასასვლელის ფასი'):L('The Last Guardian','უკანასკნელი მცველი'),text,ids.map(n=>[n===6?L('Badri’s letter','ბადრის წერილი'):L(...names[n]),()=>read(n)]).concat([[L('Return','დაბრუნება'),skip]]))
 }
 const tasks={
  road:['Cross the old bridge · Follow Badri’s trail','გადაკვეთე ძველი ხიდი და გაჰყევი ბადრის კვალს'],cross:['Follow Badri’s trail','გაჰყევი ბადრის კვალს'],
  coast:['Take the coast road to Gonio Fortress','სანაპიროს გზით მიდი გონიოს ციხესთან'],gate:['Cross the bridge · Enter Gonio','გადადი ხიდზე და შედი გონიოში'],hollow:['The Hollow of Bones','ძვლების ხეობა'],
  seal:['Take the first iron seal','აიღე პირველი ბეჭედი'],pub:['McLaren’s Pub · Speak to Gates','მაკლარენის პაბი · დაელაპარაკე გეითსს'],exit:['Step outside with Saba','გადი გარეთ საბასთან ერთად']
 };
 function task(){if(q.step==='river')return river.task();return q.step==='fight'?guardianDevi.task():L(...(tasks[q.step]||tasks.exit))}
 function goal(){
  if(!active())return null;
  if(q.step==='river')return river.goal();
  switch(q.step){
   case 'road':
   case 'cross': return cross;
   case 'coast':return coast;
   case 'gate':return gate;
   case 'hollow': case 'fight': return hollow;
   case 'seal': return q.pickup;
   case 'pub': case 'exit': return pubDoor
  }
 }
 function fruit(){
  while(q.fruit.length&&satchel?.giveFruit(q.fruit[0]))q.fruit.shift();
  announce(q.fruit.length?L('Inventory full · Return to the shepherd','ჩანთა სავსეა · დაუბრუნდი მწყემსს'):L('Two pears · Pomegranate · Mountain Tremors','ორი მსხალი · ბროწეული · მიწისძვრა'),4);checkpoint()
 }
 function reunion(){
  const mounted=player.mounted,hasHorse=!!(mounted||horseState&&distance(horseState,player)<14);
  park();player.speed=0;
  const reveal=typeof storyVisit!=='undefined'&&storyVisit==='saba';
  filmRun([...span(reveal?61:59,80),84,81,82,83,...span(94,104)],'fork',()=>{
   q.key=q.met=q.intro=true;q.forkOnFoot=!hasHorse;
   if(hasHorse&&horseState)Object.assign(horseState,shift(hollow,-3.94,-8.8),{state:'waiting',speed:0,angle:pi-.18});
   step('hollow');battle(true)
  },{mounted,hasHorse})
 }
 function arrive(){
  player.speed=0;
  const inside=gonioDeck(player.x,player.s)&&player.x< -284;
  if(!q.extraDay)hour(18.16);
  filmRun([193,184,185],'gate',()=>{step('gate');aim();if(inside)orders()},{mounted:player.mounted,hasHorse:!!horseState})
 }
 function orders(){
  player.speed=0;
  filmRun([186,187,194,188,189],'gate',()=>{
   q.clues=4;step('pub');aim();announce(L('Captain’s orders · Added to journal','კაპიტნის ბრძანება · დაემატა დღიურს'),4)
  },{mounted:player.mounted,hasHorse:!!horseState})
 }
 function interact(){
  if(near(shepherd,3.1)&&(!q.shepherd||q.fruit.length))return [L('Old shepherd','მწყემსი'),()=>q.shepherd?fruit():play(47,56,()=>{q.shepherd=true;q.fruit=['pear','pear','pomegranate'];fruit()})];
  if((q.step==='road'||q.step==='cross')&&near(cross,11))return [L('Follow the trail','გაჰყევი ბილიკს'),reunion];
  if(q.step==='seal'&&near(q.pickup,3.5))return [task(),()=>{
   park();filmRun(span(118,124),'field',()=>{
    if(!q.seals){q.seals=1;q.mist=true;potions++;bell(864)}
    step('coast');filmRun([...span(125,130),181,182,183],'coast',()=>{
     if(horseState){haltCall(horseState);parkHorse(horseState,player)}
     if(saba){saba.wait=false;const partner=partnerHorse();if(partner)parkHorse(partner,saba)}
     aim();checkpoint();announce(L('Iron Seal I · Blade strengthened · Journal II','პირველი რკინის ბეჭედი · ხმალი გაძლიერდა · დღიური II'),5)
    },{hasHorse:!!horseState})
   })
  }]
 }
 const grounded=()=>!player.flight&&!player.attack&&!player.dodge&&!player.traverse&&!player.roof&&!rideTransition&&!player.eagle&&!player.spirit&&!player.freshWater&&!player.swimming&&!offshore&&!voyage&&!concert;
 const landed=()=>!player.mounted&&grounded();
 function park(){
  if(!player.mounted)return;
  player.speed=0;player.mounted=false;setTransition(horseState,null);
  if(horseState){horseState.state='waiting';parkHorse(horseState,player)}
 }
 function approach(){
  if(!grounded()||combat||take||card)return false;
  if(q.step==='hollow'&&near(hollow,8)){
   park();if(q.intro)battle();else play(94,104,()=>{q.intro=true;battle()});return true
  }
  if((q.step==='road'||q.step==='cross')&&near(cross,8)){reunion();return true}
  const inside=gonioDeck(player.x,player.s)&&player.x< -288;
  if(q.step==='coast'&&(near(coast,17)||near(gate,49)||inside)){arrive();return true}
  if(q.step==='gate'&&(near(gate,5)||inside)){orders();return true}
  return false
 }
 function action(k){
  if(q?.river&&k==='KeyE'&&!rideTransition&&!player.tavern&&river.action())return true;
  if(q?.step==='river')return false;
  if(!active()||k!=='KeyE'||combat||!grounded())return false;
  if(approach())return true;
  if(player.mounted&&atInn(player)&&q.step==='pub'){park();return innAction(k)}
  if(player.mounted){const it=interact();if(!it)return false;player.speed=0;it[1]();return true}
  const t=player.tavern;
  if(!t&&atInn(player)&&['pub','exit'].includes(q.step))return innAction(k);
  if(t){
   if(q.step==='pub'&&atCounter(t)&&!t.pour){
    bar();
    return true
   }
   if(q.step==='exit'&&atExit(t)){innAction(k);step('eagle');eagle();return true}
   return false
  }
  const item=interact();if(!item)return false;item[1]();return true
 }
 function bar(){evening();play(131,150,()=>{
  const t=player.tavern;t.focus=t.pour=0;t.sip=null;t.empty=true;t.served=false;t.cleared=1;q.ring=true;step('exit');announce(L('Badri’s ring','ბადრის ბეჭედი'))
 },'pub')}
 function pubHint(t){
  if(q.step==='pub'||q.step==='exit'){$('task').textContent=task();if(q.step==='pub'&&atCounter(t))$('hint').textContent=(touch?'':'E   ')+L('Speak to Gates','დაელაპარაკე გეითსს')}
 }
 function eagle(){hour(0);play(151,164,()=>{step('peak');peak()})}
 function peak(){play(165,168,()=>{step('morning');morning()},'myth')}
 function morning(){hour(7.5);filmRun([169,170,171,172,173,190,191,192,174,177],'morning',()=>{
  Object.assign(player,{x:-265,s:108,angle:-pi/2,mounted:true,speed:0});heading=pi/2;
  if(horseState){haltCall(horseState);Object.assign(horseState,{state:'ridden',x:player.x,s:108,angle:-pi/2})}
  if(saba){Object.assign(saba,{x:-264.06,s:110.12,angle:-pi/2,mounted:true,wait:false,speed:0});Object.assign(partnerHorse(),{state:'ridden',x:saba.x,s:saba.s,angle:-pi/2})}
  q.complete=true;river.load();step('river');aim();checkpoint();announce(L('The guards took the stranger to the bridge.','მცველებმა უცნობი ხიდთან წაიყვანეს.'),6)
 })}
 function battle(arrival=false){
  syncCompanion();if(saba){stopPartnerRide();saba.wait=false}
  if(arrival){Object.assign(player,shift(hollow,-1.3,-3.75),{angle:-.31});if(saba)Object.assign(saba,shift(hollow,1.04,-3.48))}
  else if(near(hollow,3))Object.assign(player,shift(hollow,0,-4));
  checkpoint();q.step='fight';guardianDevi.start(area,bark)
 }
 function won(){
  if(q?.step==='river')return river.won();
  if(!active()||q.step!=='fight'||!enemies[0]?.keeper||q.victory)return;
  const g=enemies[0];combat=false;enemies=[];q.body={x:g.x,s:g.s,angle:pi};q.pickup=shift(g,-1.35,-1.4);q.victory=true;player.attack=0;player.stamina=100;
  guardianDevi.clear();soundMix();q.fallen=true;step('seal');fallen()
 }
 function fallen(){filmRun([...span(111,117),179,180],'field',()=>{q.fallen=false;checkpoint();aim()})}
 function fight(g,dt,contact){
  if(g.hound)return river.fight(g,dt,contact);
  if(!near(hollow,20)){
   queued=null;stopVoice();barkTime=0;$('bark').hidden=true;
   combat=false;enemies=[];guardianDevi.clear();soundMix();step('hollow');return
  }
  guardianDevi.tick(g,dt,contact)
 }
 function tick(dt){
  if(queued!=null&&!voiceLine&&barkTime<=0)bark(queued);
  if(q.step==='river')return river.tick(dt);
  if(!q.seals&&globalThis.timeManager){
   const h=timeManager.timeOfDay;
   if(h<(q.lastHour??17.75)-12||h<7)q.extraDay=true;
   q.lastHour=h
  }
  if(q.fallen){fallen();return true}
  if(player.eagle||offshore||player.spirit||player.freshWater||player.tavern||voyage)return;
  if(player.s>35&&player.s<100){
   if(!q.bridge&&near(bridge,13)){q.bridge=1;bark(57)}
   if(q.bridge===1&&player.s>60&&!voiceLine){q.bridge=2;bark(58)}
  }
  return approach()
 }
 function hud(){
  if(player.spirit||player.eagle||offshore)return;
  $('kit').textContent=L('Remedy × ','წამალი × ')+potions+'    ✧ '+found.length+'/3    '+L('Iron Seals ','ბეჭდები ')+q.seals+'/3';
  if(q.step==='river')return river.hud();
  if(q.step==='fight')return guardianDevi.hud();
  if(q.step==='road'&&near(shepherd,14)&&!q.shepherd)drawGoalMarker(shepherd);
  if(player.s>74&&player.s<89&&player.mounted)$('hint').textContent=L('Space · Jump the trunk or ride around it','Space · გადაახტი მორს ან შემოუარე');
  if(atInn(player)&&['pub','exit'].includes(q.step)){
   $('hint').textContent=(touch?'':'E   ')+L('Enter McLaren’s Pub','შედი პაბში');return
  }
  const item=interact();
  if(item&&!rideTransition){
   const txt=item[0];
   $('hint').textContent=(touch?'':'E   ')+txt;
   if(touch)$('boatAction').textContent=txt
  }
 }

 // Local solids leave the entire road open and the altar reachable from every side.
 function draw(dt){
  if(take?.kind==='coast'){guardianArt.field({...area,q},dt);return}
  if(q?.river&&!take&&!player.tavern&&!offshore&&!player.eagle){
   if((q.river.step==='bridge'&&near(bridge,60))||(q.body&&near(q.body,50)))guardianArt.field({...area,q},dt);
   return river.draw(dt)
  }
  if(!active()||player.eagle||offshore||player.tavern||take&&take.kind!=='ridge')return;

  if(player.s< -25||player.s>618||Math.abs(player.x)>110)return;
  if(player.flight&&player.mounted&&near(road(89),2)&&!q.jumped){q.jumped=true;bark(174)}
  guardianArt.field({...area,giant:enemies.find(a=>a.keeper),q},dt);
  if(q.step==='fight')guardianDevi.draw()
 }
 function sequence(ids,done){
  show();const seq=ids.map(n=>200+n),first=seq.shift();
  take={first,end:seq.at(-1)??first,kind:'river',done,total:0,seq};
  soundMix();cue(first)
 }
 const river=createRiverChapter({get:()=>q,bridge,step,sequence,page,skip,near,park,grounded,landed,bark,track,hour,advance});
 function gateFrame(a,dt,{localPerson,keep,talk,smooth}){
  const {i,u}=a, v=smooth(u), lens=Math.max(1,1.28*H/W);
  if(i===193){
   const dx=81-7*v,ds=66+6*v;
   F=W*.562*lens;
   frameWorld(-366,102,Math.atan2(dx,ds),Math.hypot(dx,ds),0,2.7+1.2*v,.638,.1);
   characterPass([],dt);return
  }
  let e,b,cast=[],horses=[];
  function pair(x,s,angle){
   if(!a.hasHorse)return;
   horses=[{x,s,angle,rig:keep('sea steed',()=>personalSteed(player))},
    {x:x+2.4,s:s+.22,angle:angle-.13,rig:keep('sea mare',()=>ridingHorse(true))}];
  }
  if(a.kind==='coast'){
   const pos=q.body||hollow,travel=i>=181?(i-181+u)/3:0;
   const x=pos.x-.93-1.76*travel,s=pos.s-2.7-3.94*travel;
   e=localPerson('hero',x-.84,s,travel?pi-.33:-1.44);
   b=localPerson('archer',x+.84,s+.24,travel?pi-.44:1.68,'saba');
   if(travel){e.speed=b.speed=.83;e.beat.turn=.35;b.beat.turn=-.42}
   pair(pos.x-3.94,pos.s-8.8,pi-.18);
   const close=i<130&&i!==125;
   frameWorld(x+(close?(i===126||i===129?-.47:.47):0),s,travel?-.94-.22*v:.16+.12*v,(close?2.86:travel?5.65:4.75)*lens,0,close?1.51:1.42,.48,.18);
  }else if(i===184||i===185){
   const x=-255-10*(i-184+u);
   e=localPerson('hero',x,107.03,pi/2);
   b=localPerson('archer',x+.42,109.1,pi/2,'saba');
   e.mounted=b.mounted=a.mounted;e.speed=b.speed=e.saddleSpeed=b.saddleSpeed=10/a.duration;
   e.beat.turn=-.32;b.beat.turn=.33;
   frameWorld(x,108,i===184?-1.19+.24*v:1.11+.14*v,6.6*lens,0,a.mounted?2.22:1.48,.51,.18);
  }else{
   e=localPerson('hero',-293.1,108.86,.47);
   b=localPerson('archer',-291.78,108.1,.61,'saba');
   const guard=localPerson('guard',-295,110.31,pi+.86,'raider');
   talk(guard,i===186||i===188);
   if(i===186)guard.beat.reach=.63*sin(pi*u);
   cast.push(guard);pair(-294.7,106.4,pi/2);
   if(i===194)frameWorld(-294,111.15,.02-.05*v,2.58*lens,0,1.61,.49,.15);
   else frameWorld(-293.72,109.55,i===187||i===189?-1.96+.15*v:-.8+.12*v,4.68*lens,0,1.48,.47,.18);
  }
  talk(e,[126,129,182,185,189].includes(i));talk(b,[125,127,128,130,181,183,184,187].includes(i));
  for(const h of horses)drawParkedHorse({...h,phase:0,speed:0});
  characterPass([e,b,...cast],dt)
 }

 return {river,gateFrame,syncVoice,impact(name,gain=.56){track('impact','guardian/'+(name==='hammer'||name==='chain'?'ravine-':'')+name,gain)},get speaking(){return !!voiceLine},get cueIndex(){return take?.i??null},begin,reset,restore,loaded,action,goal,task,tick,hud,pubHint,draw,frame,advance,skip,pause,choose,keyboard,journal,won,fight,hit:(a,power)=>a.hound?false:guardianDevi.hit(a,power),
  snapshot:()=>JSON.parse(JSON.stringify(q)),get active(){return active()},get friend(){return friend()},get busy(){return !!(take||card)},get fighting(){return active()&&(q.step==='fight'||river.inFight())},get inPub(){return active()&&!!player.tavern&&q.step==='pub'},get doorSave(){return doorSave}}
})();
