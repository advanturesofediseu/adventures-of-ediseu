const $=id=>document.getElementById(id),clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),pi=Math.PI,sin=Math.sin,cos=Math.cos,rand=Math.random;
const storage={
 get(k,f){try{return JSON.parse((globalThis.ediseuPC||localStorage).getItem('ediseu2'+k))??f}catch{return f}},
 set(k,v){try{(globalThis.ediseuPC||localStorage).setItem('ediseu2'+k,JSON.stringify(v));return true}catch{return false}}
};
let mode='title',panel='',lastMode='',selection=0,opts=storage.get('options',{sound:true,music:true,quality:1,difficulty:1}),save=storage.get('game',null),keys={},ac,mix,beat=0,stepTimer=0;
function listen(){
 if(!ac&&window.AudioContext){
 ac=new AudioContext();mix=ac.createGain();mix.connect(ac.destination);mix.gain.value=opts.sound?.34:0;
 setInterval(()=>{if(!opts.sound||!opts.music)return;let i=beat++%32,bass=[73.42,55,65.41,49][i>>3];if(i%8===0){tone(bass,4,.12,'sine',0,1);tone(bass*1.5,3.8,.055,'triangle',0,.8)}
 let note=[293.66,0,440,392,349.23,0,293.66,0,220,0,261.63,293.66,0,0,220,0,261.63,0,329.63,392,0,349.23,329.63,0,196,293.66,0,220,246.94,0,0,0][i];
 if(note){tone(note,2,.062,'triangle',0,.06);tone(note*.999,2.4,.033,'sine',0,.35)}
 if(mode==='play'&&i%2===0)tone(90,.32,.18,'sine',38)
 },430)}
 if(ac?.state==='suspended')ac.resume()
}
function tone(f,t,v,w='sine',end=0,r=.012){if(!ac||!opts.sound)return;let o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=w;o.frequency.value=f;if(end)o.frequency.exponentialRampToValueAtTime(end,n+t);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+r);g.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(g);g.connect(mix);o.start(n);o.stop(n+t)}
function noise(t,v,f){if(!ac||!opts.sound)return;let b=ac.createBuffer(1,Math.ceil(ac.sampleRate*t),ac.sampleRate),p=b.getChannelData(0),src=ac.createBufferSource(),filter=ac.createBiquadFilter(),n=ac.currentTime;for(let i=0;i<p.length;i++)p[i]=(rand()*2-1)*(1-i/p.length)**2;filter.type='lowpass';filter.frequency.value=f;filter.Q.value=2;src.buffer=b;src.connect(filter);let gain=ac.createGain();gain.gain.value=v;filter.connect(gain);gain.connect(mix);src.start(n)}
function bell(f=587){tone(f,.7,.12);tone(f*1.5,1,.07)}
function refreshSound(){if(mix)mix.gain.value=opts.sound?.34:0;$('sound').classList.toggle('mute',!opts.sound);storage.set('options',opts)}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
$('fullscreen').onclick=fullscreen;$('sound').onclick=()=>{opts.sound=!opts.sound;refreshSound();bell()};refreshSound();
document.addEventListener('pointerdown',listen)
function select(i,mute=false){let a=$('menu').querySelectorAll('nav button');selection=(i+a.length)%a.length;a.forEach((b,j)=>b.classList.toggle('sel',j===selection));if(!mute)tone(380,.16,.09,'sine',230)}
function screen(m){
 mode=m;document.body.className=m;$('menu').hidden=!['title','pause','dead'].includes(m);$('hud').hidden=m!=='play';$('panel').hidden=m!=='panel';$('scene').hidden=m!=='story';$('damage').style.opacity=0;keys={}
}
function menu(m='title'){
 screen(m);$('backdrop').style.cssText=m==='title'?'':'display:none';$('menu').querySelector('header').hidden=m!=='title'
 let nav=$('menu').querySelector('nav'),items=m==='title'?[...(save?[['Continue',()=>start(save)]]:[]),['New Game',()=>story(0)],['Controls',()=>openPanel('Controls')],['Settings',()=>openPanel('Settings')]]:m==='dead'?[['Retry',()=>start(save)],['Main Menu',()=>menu()]]:[['Resume',resume],['Controls',()=>openPanel('Controls')],['Settings',()=>openPanel('Settings')],['Main Menu',()=>menu()]]
 if(m==="title")items.push(["The Chains of Amirani",()=>location.href="index.html"]);
 if(typeof saveMenu!=='undefined')saveMenu.add(items,m);
 nav.innerHTML=m==='title'?'':'<h2>'+(m==='dead'?'Ediseu has fallen':'Paused')+'</h2>';
 items.forEach(([t,fn],i)=>{let b=document.createElement('button');b.innerHTML='<i></i>'+t;b.onpointerenter=()=>select(i);b.onfocus=()=>select(i,true);b.onclick=()=>{bell(294);fn()};nav.append(b)});select(0,true)
}
let panelIndex=0;
function openPanel(name){
 if(mode!=='panel'){lastMode=mode;panelIndex=0}panel=name;screen('panel');$('panel').querySelector('h2').textContent=name;let c=$('content');c.innerHTML=''
 let controls=[['Move','W A S D / Arrows'],['Sprint or gallop','Hold Shift'],['Sword strike','J / Left click'],['Guard','K / Right click'],['Dodge','Space'],['Mount or dismount','E'],['Pause','Esc / P'],['Sound / Fullscreen','M / F']]
 if(matchMedia('(pointer:coarse)').matches)controls=[['Move','Left stick'],['Sprint or gallop','Hold Run'],['Sword attack','Strike'],['Guard','Block'],['Dodge','Roll'],['Mount or dismount','Ride']]
 if(name==='Controls'){c.innerHTML=controls.map(([k,v])=>'<div class="row">'+k+'<b>'+v+'</b></div>').join('')+'<small>Follow the golden marker. Collect three sun shards to upgrade your blade. Block when a diamond appears over an enemy, then strike for extra damage.</small>';return}
 const settings=[['Sound','sound',['Off','On']],['Music','music',['Off','On']],['Resolution','quality',['Retro','Standard','High']],['Difficulty','difficulty',['Story','Warrior','Legend']]]
 settings.forEach(([label,k,a],idx)=>{let b=document.createElement('button');b.className='row';b.innerHTML=label+'<b>'+a[+opts[k]]+'</b>';b.onclick=()=>{opts[k]=a.length===2?!opts[k]:(opts[k]+1)%3;refreshSound();bell();panelIndex=idx;openPanel(name);if(k==='quality')resizeGame()};b.onfocus=()=>panelIndex=idx;c.append(b)});c.children[panelIndex].focus()
}
function back(){if(mode==='panel')menu(lastMode);else if(mode==='pause')resume();else if(mode==='play')menu('pause');else if(mode==='story')nextScene()}
$('close').onclick=back;$('pause').onclick=()=>menu('pause');
function resume(){screen('play')}
let sceneID;
function story(i){
 sceneID=i;screen('story');let [img,name,txt]=[
 ['oath','The King’s Oath','“They’ve taken the pass, Ediseu. If the gate stays shut until dawn, no one in the valley will survive.”'],
 ['ride','The High Road','Ride through the woods, defeat the raiders and break the siege at the city gate.'],
 ['sword','The Last Watch','“You’ve come a long way to die at my gate.” The Iron Captain draws his sword. Ediseu dismounts.'],
 ['river','The Siege Is Broken','The gates open. From the river to the highest tower, the bells of the city answer one another.'],
 ['valley','Tower Valley','A bell rings twice across the valley. Two more bands of raiders stand between Ediseu and the Iron Captain.']
 ][i]
 $('backdrop').style.cssText='transform:none;background-image:url('+img+'.webp);background-position:center;filter:none';$('story').querySelector('h2').textContent=name;$('story').querySelector('p').textContent=txt;
 $('next').innerHTML=['Continue','Begin Journey','Fight','Main Menu','Continue'][i]+' <span class="key">Enter</span>';bell(220)
}
function nextScene(){if(mode!=='story')return;if(sceneID===0)story(1);else if(sceneID===1)start({camp:0,coins:0});else if(sceneID===2||sceneID===4)resume();else menu()}
$('scene').onclick=nextScene;
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;listen();let k=e.code;if(k==='Tab')return;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(k))e.preventDefault();
 if(e.repeat)return;
 if((k==='Enter'||k==='Space')&&document.activeElement.matches('#utilities button:focus-visible')){document.activeElement.click();return}
 if(k==='KeyM')$('sound').click();else if(k==='KeyF')fullscreen();else if(k==='Escape'||k==='KeyP')back();
 else if(mode==='play'){keys[k]=true;action(k)}
 else if(mode==='story'){if(['Enter','Space','KeyJ'].includes(k))nextScene()}
 else if(mode==='panel'){let a=$('content').children;if(k==='Enter'||k==='Space'){if(document.activeElement.matches('#panel button'))document.activeElement.click();else back()}else if(panel==='Settings')a[(panelIndex+(['ArrowDown','KeyS'].includes(k)?1:-1)+a.length)%a.length].focus()}
 else if(['ArrowDown','KeyS'].includes(k))select(selection+1);else if(['ArrowUp','KeyW'].includes(k))select(selection-1);else if(['Enter','Space','KeyJ'].includes(k))$('menu').querySelector('.sel').click()
})
addEventListener('keyup',e=>delete keys[e.code]);addEventListener('blur',()=>{keys={};if(mode==='play')menu('pause')})
const emb=$('embers'),ec=emb.getContext('2d'),sparks=Array.from({length:103},()=>[rand(),rand(),rand(),rand()*6]);
function motes(t){
 if(mode==='play')return;
 let w=innerWidth,h=innerHeight;if(emb.width!==w||emb.height!==h){emb.width=w;emb.height=h}else ec.clearRect(0,0,w,h);ec.globalCompositeOperation='lighter';
 for(let [x,y,r,p] of sparks){let a=r*r*2+.32,u=(x*w+t*.009*r+sin(p+t*.001)*17)%w,v=h-((y*h+t*.022*(.25+r))%h);ec.fillStyle='rgba(255,152,49,'+(.39+sin(t*.002+p)*.29)+')';ec.shadowBlur=a*4;ec.shadowColor='#f73d05';ec.beginPath();ec.ellipse(u,v,a*.58,a*1.3,.6,0,7);ec.fill()}
}
menu()
function animate(t){requestAnimationFrame(animate);motes(t);if(typeof tick==='function')tick(t)}
requestAnimationFrame(animate)
const camps=[54,119,185,243],zones=['The King’s Wood','Tower Valley','The Old Road','The Iron Gate','The City Gate'],counts=[2,3,3,1];
let player,enemies=[],pickups=[],camp,coins,combat,now=0,last=0,toastTime=0,shake=0,stickX=0,stickY=0,combo=0,burst=[],surge=0;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.s-b.s),touch=matchMedia('(pointer:coarse)').matches;
function announce(s,t=2.3){$('toast').textContent=s;toastTime=t}
function checkpoint(){return storage.set('game',save={camp,coins})}
function start(data){
 if(!world){initWorld();player=fighter(true);for(let i=0;i<3;i++)enemies.push(fighter(false));enemies.push(fighter(false,true));
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
 let s=camps[i]-40+j*11,x=road(s)+(j%2===0?1:-1)*(i?2.6:1.47),root=group(world,x,1.4,-s);
 let relic=box(root,0xffb82f,0,0,0,.38,.38,.11,0,0,pi/4);relic.lit=true;box(root,0xfff4bd,0,0,0,.26,.26,.13,0,0,pi/4).lit=true;
 pickups.push({root,x,s,camp:i})}}
 camp=data.camp;coins=data.coins;combat=false;shake=combo=surge=0;stickX=stickY=0;burst.length=0;
 let s=camp?camps[camp-1]+4:0;
 Object.assign(player,{x:road(s),s,lastSwing:-10,hp:100,stamina:100,angle:0,mounted:camp<4,hurt:0,guard:false,attack:0,dodge:0,cooldown:0,fall:0,immune:0,speed:0});
 cam={s:s-5.15,x:player.x+.55,y:3.34,hz:H*.326};gate.position.y=camp===4?6:0;
 for(let o of pickups)o.root.visible=o.camp>=camp;
 setupFoes();screen('play');checkpoint();announce(zones[camp],2);$('backdrop').style.cssText='';last=performance.now()
}
function setupFoes(){
 enemies.forEach((a,i)=>{
 let active=camp===3?a.boss:camp<3&&!a.boss&&i<counts[camp];
 a.root.visible=active;a.hp=0;if(!active)return;
 let max=a.boss?265:55+camp*12;
 Object.assign(a,{s:camps[camp]+(i===1?2:0),x:road(camps[camp])+(a.boss?0:(i-(counts[camp]-1)*.5)*2.4),hp:max,max,hit:0,wind:0,stunned:0,cooldown:.75+i*.49,angle:pi,hurt:0,attack:0,fall:0,speed:0})
 })
}
function action(k){
 let p=player;if(!p||mode!=='play')return;
 if(k==='KeyE'){
 if(combat||camp===4){announce(combat?'Finish the fight first':'Continue on foot',1.3);return}
 if(!p.dodge){p.mounted=!p.mounted;tone(230,.31,.13,'triangle',p.mounted?460:130)}
 }
 if(k==='Space'&&p.stamina>=24&&p.dodge<=0&&p.cooldown<=0){
 let [x,z]=input();p.dx=x;p.dz=z;if(!x&&!z){p.dx=0;p.dz=combat?-1:1}
 p.dodge=.42;p.immune=.53;p.stamina-=24;p.cooldown=.55;p.attack=0;noise(.34,.24,750)
 }
 if(k==='KeyJ'){if(!keys.KeyK)player.guard=false;strike()}
}
function strike(){
 let p=player;if(p.attack>0||p.dodge>0||p.stamina<13||p.guard)return;
 p.attack=.49;p.stamina-=13;p.struck=false;combo=now-p.lastSwing<1.01?(combo+1)%3:0;p.lastSwing=now;noise(.32,.32,1550);tone(280,.21,.086,'triangle',65)
}
const moveAxes=[0,0];
function input(){
 let x=+(keys.KeyD||keys.ArrowRight||0)-+(keys.KeyA||keys.ArrowLeft||0)+stickX,z=+(keys.KeyW||keys.ArrowUp||0)-+(keys.KeyS||keys.ArrowDown||0)+stickY;
 let n=Math.max(1,Math.hypot(x,z));moveAxes[0]=x/n;moveAxes[1]=z/n;return moveAxes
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
  o.x+=o.vx*dt;o.y+=o.v*dt;o.v-=dt*12
 }
}
function hit(a,d){
 let p=player;if(p.struck||d>(p.mounted?3.45:2.84))return;
 let power=(combo===2?45:28)+Math.floor(coins/3)*4;
 if(a.boss&&a.wind>0&&opts.difficulty>0){power=Math.floor(power*.2);bell(1230);announce('Shield raised   ·   Block or dodge',.65)}
 if(a.stunned>0)power+=20;
 a.hp-=power;a.hurt=.23;shake=.065;
 let kb=a.boss?.16:.48;a.x+=kb*(a.x-p.x)/Math.max(.4,d);a.s+=kb*(a.s-p.s)/Math.max(.4,d);
 if(!a.boss&&combo===2)a.wind=0;
 tone(108,.21,.32,'triangle',38);noise(.25,.35,970);bell(746);sparksAt(a);
 if(a.hp<=0){p.hp=Math.min(100,p.hp+9);a.wind=0}
}
function enemyHit(a,d){
 let p=player;if(d>(a.boss?3.45:2.52)||p.immune>0)return;
 if(p.guard&&p.stamina>=8){p.stamina-=8;bell(1250);sparksAt(p);a.cooldown+=.68;a.stunned=1.1;p.immune=.29;shake=.036;announce('Guard broken   ·   Strike now',.85);return}
 p.hp-=(a.boss?24:13)*[.48,1,1.52][opts.difficulty];p.hurt=.41;p.immune=.59;shake=.123;noise(.4,.54,740);tone(115,.28,.23,'sawtooth',39);
 if(p.hp<=0){p.hp=0;menu('dead');tone(123,.93,.3,'triangle',48)}
}
function update(dt,draw=true){
 now+=dt;let p=player;
 toastTime-=dt;if(toastTime<=0)$('toast').textContent='';
 if(!combat&&camp<4&&p.s>camps[camp]-11){
 combat=true;p.mounted=false;p.dodge=p.attack=0;announce(camp===3?'Defeat the Iron Captain':'Ambush!',1.55);tone(90,.75,.28,'triangle',46);
 if(camp===3){story(2);return}
 }
 let [x,z]=input(),target,d=999;
 for(const a of enemies)if(a.hp>0){
  const range=distance(p,a);if(range<d){target=a;d=range}
 }
 for(let k of ['attack','hurt','immune','cooldown','dodge'])p[k]=Math.max(0,p[k]-dt);
 p.guard=!!(keys.KeyK||keys.mouseGuard||keys.guardUntil>now)&&p.attack<=0&&p.dodge<=0&&p.stamina>3;
 let dash=(keys.ShiftLeft||keys.ShiftRight)&&p.stamina>2&&!p.guard&&(x||z)&&!combat;
 let vel=p.mounted?dash?15:9.6:dash?7.4:4.95;
 if(p.guard)vel*=.45;if(p.attack>.12)vel*=.6;
 if(p.dodge>0){x=p.dx;z=p.dz;vel=p.mounted?17:9}
 p.speed=vel*Math.hypot(x,z);
 if(keys.KeyJ&&!p.guard&&(!combat||d<3.25))strike();
 if(!p.dodge)p.stamina=clamp(p.stamina+dt*(dash?-7:p.guard?6:p.attack?5:27),0,100);
 let limit=camp===4?263:camps[camp]+6,low=combat?camps[camp]-13:camp?camps[camp-1]-4:-3;
 p.s=clamp(p.s+z*vel*dt,low,limit);
 let mid=road(p.s),radius=5.25;
 if(p.s>248){mid=road(251);radius=4.35}
 p.x=clamp(p.x+x*vel*dt,mid-radius,mid+radius);
 if(p.s>248)p.x+=(mid-p.x)*dt*1.5;
 if(combat&&target&&d<6.8)face(p,target.x-p.x,target.s-p.s,dt);else if(x||z)face(p,x,z,dt);
 if(p.speed>1&&!p.dodge){
 stepTimer-=dt;if(stepTimer<0){stepTimer=(p.mounted?1.82:1.21)/p.speed;tone(p.mounted?131:90,.12,.19,'triangle',47);noise(.103,.16,700)}
 }
 for(let o of pickups)if(o.root.visible){
 o.root.rotation.y=now*2.5;o.root.position.y=1.35+sin(now*3+o.s)*.13;
 if(distance(o,p)<1.43){o.root.visible=false;coins++;bell(880);p.hp=Math.min(100,p.hp+13);announce(coins%3?'Sun shard   '+(coins%3)+' / 3':'Sword strengthened   +4',1.3)}
 }
 for(let a of enemies){
 if(!a.root.visible)continue;
 if(a.hp<=0){a.fall+=dt*2.33;if(a.fall>=1)a.root.visible=false;else pose(a,dt,now);continue}
 let r=distance(a,p);
 a.hurt=Math.max(0,a.hurt-dt);a.attack=Math.max(0,a.attack-dt);
 if(combat){
 a.stunned=Math.max(0,a.stunned-dt);a.cooldown=Math.max(0,a.cooldown-dt);face(a,p.x-a.x,p.s-a.s,dt);
 a.speed=0;
 if(a.stunned>0){a.hurt=.13}else if(a.wind>0){a.wind-=dt;if(a.wind<=0){a.attack=.49;enemyHit(a,r);a.cooldown=(a.boss?.76:1.26)+rand()*.64+(a.stunned>0?.72:0)}}
 else if(r>(a.boss?2.15:1.68)&&a.attack<.22){
 a.speed=(a.boss?3.19:2.35+camp*.17)*(a.hurt>0?.42:1);
 a.s+=(p.s-a.s)/r*dt*a.speed;a.x+=(p.x-a.x)/r*dt*a.speed
 }else if(a.cooldown<=0){a.wind=(a.boss?.58:.72)*[1.28,1,.82][opts.difficulty];tone(183,.19,.14,'triangle',380)}
 for(let b of enemies)if(b!==a&&b.hp>0){let v=distance(a,b);if(v<1.42){a.x+=(a.x-b.x)*dt*4;a.s+=(a.s-b.s)*dt*4}}
 if(r<1.18){a.x+=(a.x-p.x)*dt*5;a.s+=(a.s-p.s)*dt*5}
 if(p.attack<.333&&p.attack>.17)hit(a,r)
 }
 pose(a,dt,now)
 }
 if(p.attack<.333&&p.attack>.17)p.struck=true;
 if(mode!=='play')return;
 if(combat&&!enemies.some(a=>a.hp>0)){
 combat=false;camp++;p.attack=0;p.hp=Math.min(100,p.hp+32);p.stamina=100;checkpoint();setupFoes();bell(440);
 if(camp===1){announce('Checkpoint saved');story(4);return}
 announce(camp===4?'The gate is open':'Pass secured   ·   Checkpoint saved',2.6)
 }
 if(camp===4){gate.position.y=Math.min(6,gate.position.y+dt*3);if(p.s>261){save=null;storage.set('game',null);story(3);return}}
 pose(p,dt,now);
 surge+=((combat?1:0)-surge)*Math.min(1,dt*4);let k=1-Math.exp(-9*dt);
 cam.s+=((p.s-(p.mounted?5.07:4.52)-surge*2.16)*1-cam.s)*k;cam.x+=(p.x*.94+(1-surge)*.69-cam.x)*k;
 cam.y+=((p.mounted?3.32:2.58)+surge*1.53-cam.y)*k;
 cam.s=Math.min(p.s-3.81,cam.s);
 cam.hz=H*(.316-.133*surge);shake*=Math.exp(-12*dt);cam.x+=shake*(rand()-.5);cam.hz+=H*shake*(rand()-.5)*.56;
 advanceSparks(dt);
 if(!draw)return;
 render();
 for(let o of burst){
 let q=F/(o.s-cam.s);
 ctx.fillStyle=rand()>.5?'#fffac7':'#ffad27';ctx.fillRect(W*.5+(o.x-cam.x)*q,cam.hz+(cam.y-o.y)*q,3,4)
 }
 hud(target)
}
function hud(a){
 let p=player;
 $('hp').style.width=p.hp+'%';$('energy').style.width=p.stamina+'%';
 $('damage').style.opacity=p.hurt*1.65;
 $('zone').textContent=zones[camp];$('task').textContent=combat?(camp===3?'Defeat the Iron Captain':'Raiders left  ·  '+enemies.reduce(countLiving,0)):camp===4?'Enter the city':'Reach the '+['forest pass','watchtower','outpost','city gate'][camp]+'  ·  '+Math.max(0,Math.round(camps[camp]-p.s))+' m';
 $('foe').hidden=!combat||!a;if(combat&&a){$('enemyName').textContent=a.boss?'Iron Captain':'Raider';$('enemyHP').style.width=clamp(a.hp/a.max*100,0,100)+'%'}
 $('hint').textContent=touch?(combat?'Block when the diamond appears':''):combat?'J  Strike     ·     K  Block     ·     Space  Dodge':camp===4?'W   Enter the city':!p.mounted?'E   Call horse':p.s<15?'W A S D   Move     ·     Shift   Gallop     ·     E   Dismount':camp===0&&p.s<34?'Collect three sun shards to strengthen your sword':'';
 let c=$('radar').getContext('2d');c.clearRect(0,0,330,330);c.save();c.translate(165,165);
 function dot(x,y,r,fill,line,w=3){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=fill;c.fill();if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}}
 dot(0,0,154,'#17170de0','#201207',10);dot(0,0,150,'#31311660','#b18a50',4);dot(0,0,142,'transparent','#6e522c',2);c.clip();
 c.beginPath();for(let j=-27;j<=30;j++)c.lineTo((road(p.s+j)-p.x)*6,-j*6);c.strokeStyle='#c494535e';c.lineWidth=29;c.stroke();
 c.lineWidth=3;c.strokeStyle='#c19c5d';c.stroke();
 for(let o of pickups)if(o.root.visible)dot((o.x-p.x)*6,(p.s-o.s)*6,6,'#ffd05b');
 for(let a of enemies)if(a.hp>0)dot((a.x-p.x)*6,(p.s-a.s)*6,9,'#f03617','#410900',2);
 if(!combat){let goal=camps[camp]||263;c.save();c.translate((road(goal)-p.x)*6,-Math.min(117,(goal-p.s)*6));c.rotate(.785);c.strokeStyle='#ffdf93';c.lineWidth=5;c.strokeRect(-10,-10,20,20);c.restore()}
 c.rotate(-p.angle);c.beginPath();c.moveTo(0,-19);c.lineTo(12,13);c.lineTo(0,8);c.lineTo(-12,13);c.closePath();c.fillStyle='#fffce3';c.fill();c.restore()
}
function countLiving(n,a){return n+(a.hp>0)}
let siegeDebt=0;
function tick(t){
 const gap=(t-last)*.001;last=t;
 if(mode!=='play'||document.hidden){siegeDebt=0;return}
 siegeDebt+=Math.min(gap>.5?1/60:Math.max(gap,0),0.05);
 const steps=Math.min(12,Math.floor((siegeDebt+1e-9)*240));
 siegeDebt=Math.max(0,siegeDebt-steps/240);
 for(let i=0;i<steps&&mode==='play';i++)update(1/240,i===steps-1)
}
addEventListener('contextmenu',e=>e.preventDefault())
addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&mode==='play'&&!e.target.closest('button')){if(e.button===0){keys.KeyJ=true;action('KeyJ')}}})
addEventListener('mousedown',e=>{if(e.button===2&&mode==='play'&&!e.target.closest('button')){keys.mouseGuard=true;keys.guardUntil=now+.38;player.attack=0}})
addEventListener('mouseup',e=>{if(e.button===2)delete keys.mouseGuard;if(e.button===0)delete keys.KeyJ})
for(let b of document.querySelectorAll('#actions button')){
 let k=b.dataset.key;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[k]=true;action(k)};b.onlostpointercapture=()=>delete keys[k]
}
let joy=$('stick');
function joystick(e){let r=joy.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(.34*r.width),y=(r.top+r.height/2-e.clientY)/(.34*r.width),n=Math.max(1,Math.hypot(x,y));stickX=x/n;stickY=y/n;joy.firstChild.style.transform='translate('+stickX*71+'%,'+-stickY*71+'%)'}
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);joystick(e)}
joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))joystick(e)}
joy.onlostpointercapture=()=>{stickX=stickY=0;joy.firstChild.style.transform=''}
