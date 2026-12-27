const viewPolar0={}, viewPolar1={}, viewPolar2={};
// Arctic wildlife is ambient. It has no combat actor, target, loot or save slot.
const polarBears=[];
function lakePoint(l,a,r){
 const t=r*iceRim(l,a);
 return {x:l.x+l.w*t*sin(a),s:l.s+l.h*t*cos(a)}
}
function charPoint(l,j,time){
 const a=j*2.4+(j%2?1:-1)*time*(.064+.012*(j%4))+.084*sin(time*1.6+j);
 const r=.39+.12*(j%4)+.074*sin(.63*time+j*2);
 return lakePoint(l,a,r)
}
function resetPolarLife(){
 polarBears.length=0;
 for(const l of polarLakes){
  const home=lakePoint(l,l.bank,1.116);
  const school=Array.from({length:15},(_,j)=>({...charPoint(l,j,0),j,angle:0,hidden:0}));
  polarBears.push({...home,home,l,school,angle:l.bank,step:l.i,time:0,clock:0,mode:'wander',speed:0,cool:0,voiceStart:0,voiceSpan:0,growlWait:1.5+rand()*4.5})
 }
}
function polarState(b,mode){
 b.mode=mode;b.time=0
}
function bearWalk(b,target,dt,pace,stop){
 const dx=target.x-b.x,ds=target.s-b.s,d=Math.hypot(dx,ds);
 const angle=Math.atan2(dx,ds);
 const turn=steerYaw(b,angle,dt*2.75);
 const stride=Math.min(Math.max(0,d-stop),dt*pace*clamp(1-Math.abs(turn)/1.36,0,1));
 b.speed=stride/dt;b.step+=stride*3.65;
 b.x+=stride*sin(b.angle);b.s+=stride*cos(b.angle);
 return d<=stop+.075&&Math.abs(turn)<.19
}
function headToLake(b){
 const l=b.l,a=Math.atan2((b.x-l.x)/l.w,(b.s-l.s)/l.h);
 // Choose an inlet a little to one side so the catch is visible from
 // shore, and never turn straight through a player standing in the shallows.
 const left=lakePoint(l,a-.143,.87),right=lakePoint(l,a+.143,.87);
 b.target=distance(left,player)>distance(right,player)?left:right;
 b.prey=b.school.filter(f=>!f.hidden&&f!==player.fishing?.fish).sort((u,v)=>distance(u,b.target)-distance(v,b.target))[0];
 if(!b.prey){polarState(b,'home');return}
 b.source={x:b.prey.x,s:b.prey.s};
 b.chase=0;b.duration=.87+distance(b,b.target)/2.38;
 polarState(b,'wade')
}
// Only the bear asking for attention can take the mount key. The
// reservation is transient and never lives in a checkpoint or inventory.
function petReady(p){
 return p&&p.hp>0&&!p.mounted&&!rideTransition&&!p.flight&&!p.launch&&!p.eagle&&!p.traverse&&
  !p.attack&&!p.guard&&!p.hurt&&!p.dodge&&!p.fishing&&!p.reeling&&!p.tavern&&!offshore&&!voyage&&
  !concert&&!combat&&p.speed<.42&&horseState?.state!=='coming'&&horseState?.state!=='aligning'
}
function petTarget(p){
 if(!p||p.s<1150||p.petBear||p.petPenguin||!petReady(p))return;
 return polarBears.find(b=>(b.mode==='sniff'||b.mode==='approach'||b.mode==='wander'||b.mode==='home')&&distance(p,b)<=2.45)
}
function bearVoice(b,sound,level,span,range){
 if(typeof b.quietVoice==='function')b.quietVoice();
 b.voiceStart=b.clock;b.voiceSpan=span;
 b.quietVoice=wildlifeSound(b,sound,level,range,.96+.055*sin(b.l.i*3.6+b.clock*.17))
}
function bearGrowl(b,p,d,dt){
 if(d>38||p.eagle||p.petBear||p.petPenguin||p.fishing||p.tavern)return;
 if(b.mode!=='wander'&&b.mode!=='home'&&b.mode!=='approach')return;
 if(b.clock<b.voiceStart+b.voiceSpan||d<2.6)return;
 if((b.growlWait-=dt)>0)return;
 b.growlWait=14+rand()*17;
 const long=rand()<.46;
 bearVoice(b,long?'bear-growl':'bear-grumble',long?.55:.43,long?2:1.5,42)
}
function petBear(p){
 if(p.petBear)return true;
 const b=petTarget(p);
 if(!b)return false;
 if(typeof b.quietVoice==='function')b.quietVoice();
 b.quietVoice=null;b.voiceSpan=0;b.growlWait=14+rand()*17;
 p.petBear=b;b.stroke=0;polarState(b,'pet');return true
}
function petTick(b,p,d,dt){
 if(p.petBear!==b||!petReady(p)||d>2.65||keys.KeyJ||keys.KeyK||input().some(x=>Math.abs(x)>.12)||b.time>6){
  delete p.petBear;polarState(b,'approach');return
 }
 const a=d>.01?Math.atan2(p.x-b.x,p.s-b.s):b.angle;
 const gap=clamp(d-1.94,-1.3*dt,1.3*dt);
 const turn=steerYaw(b,a,dt*2.85);
 if(gap<0||Math.abs(turn)<.42){
  b.x+=gap*sin(a);b.s+=gap*cos(a);b.speed=Math.abs(gap)/dt;b.step+=gap*3.65
 }
 face(p,b.x-p.x,b.s-p.s,dt);
 if(Math.abs(turn)<.12&&Math.abs(d-1.94)<.04&&b.time>.21){
  const before=b.stroke;b.stroke+=dt;
  if(before<.48&&b.stroke>=.48)bearVoice(b,'bear-pleased',.63,1.79,16)
 }
 if(b.stroke>=2.48){delete p.petBear;headToLake(b)}
}
function strokeMix(t){return seaSmooth(t/.5)*seaSmooth((2.48-t)/.48)}
function polarBusy(){
 return polarBears.some(b=>b.mode!=='wander'&&b.mode!=='home'&&distance(player,b)<29)
}
function polarTick(dt){
 const p=player;
 for(const b of polarBears){
  const l=b.l;
  if(distance(p,l)>150)continue;
  b.clock+=dt;b.time+=dt;b.cool=Math.max(0,b.cool-dt);b.speed=0;
  const d=distance(p,b),sniffRange=p.mounted?2.24:1.81;
  const ai=globalThis.npcWeather?.units.get(b);
  if(ai?.action==='leeward'&&b.mode!=='pet'){
   if(bearWalk(b,ai.goal,dt,1.53,.39))npcWeather.arrive(ai);
   if(b.prey)b.prey.hidden=0;
   b.mode='wander';b.target=b.home;b.time=0;continue
  }
  bearGrowl(b,p,d,dt);
  // If the player stops almost on top of a bear, give its muzzle room.
  if(b.mode==='pet')petTick(b,p,d,dt);
  else if(b.mode==='approach'&&d<sniffRange-.14){
   const a=d>.02?Math.atan2(b.x-p.x,b.s-p.s):b.angle+pi;
   const back=Math.min(dt*1.28,sniffRange-d);
   b.x+=sin(a)*back;b.s+=cos(a)*back;
   steerYaw(b,a+pi,dt*2.75);b.step-=back*3.65;b.speed=1.28
  }else if(b.mode==='wander'){
   if(!p.eagle&&!p.launch&&!p.flight&&!b.cool&&d<=9)polarState(b,'approach');
   else{
    const a=l.bank+.17*sin(b.clock*.19+l.i);
    bearWalk(b,lakePoint(l,a,1.112+.031*sin(b.clock*.6)),dt,.66,.28)
   }
  }else if(b.mode==='approach'){
   if(d>16||p.eagle||distance(b,b.home)>24||b.time>11)polarState(b,'home');
   else if(bearWalk(b,p,dt,2.23,sniffRange))polarState(b,'sniff')
  }else if(b.mode==='sniff'){
   steerYaw(b,Math.atan2(p.x-b.x,p.s-b.s),dt*2.8);
   if(d<6&&b.time-dt<.32&&b.time>=.32&&b.clock>=b.voiceStart+b.voiceSpan)bearVoice(b,'bear-chuff',.24,.88,11);
   if(b.time>1.65||d>5)headToLake(b)
  }else if(b.mode==='wade'){
   b.chase+=dt;
   if(bearWalk(b,b.target,dt,2.42,.12))polarState(b,'dip')
  }else if(b.mode==='dip'){
   b.chase+=dt;
   if(b.time>.69){
    b.prey.hidden=22;b.prey=null;b.catchTime=b.clock;
    wildlifeSound(b,'fish-splash',.58,26,.84);
    polarState(b,'eat')
   }
  }else if(b.mode==='eat'){
   if(b.time>.54){
    const toShore=Math.atan2(b.home.x-b.x,b.home.s-b.s);
    steerYaw(b,toShore+.77,1.75*dt)
   }
   if(b.time>3.36){b.cool=26;polarState(b,'home')}
  }else if(bearWalk(b,b.home,dt,1.17,.32)){
   b.cool=Math.max(b.cool,5);polarState(b,'wander')
  }
  // Offer a view past the cloak when a curious bear would be directly
  // obscured. The world heading and the player's mouse controls stay live.
  const focus=!p.petPenguin&&!p.eagle&&!p.launch&&!p.traverse&&!combat&&d<15&&p.speed<.3&&b.mode!=='wander'&&b.mode!=='home';
  if(focus||p.bearView?.id===l.i){
   const pan=p.bearView??={id:l.i,w:0};
   const front=((b.x-p.x)*sin(heading)+(b.s-p.s)*cos(heading))/Math.max(.1,d);
   const side=((b.x-p.x)*cos(heading)-(b.s-p.s)*sin(heading))/Math.max(.1,d);
   const target=focus?seaSmooth((front-.68)/.26)*seaSmooth((15-d)/4):0;
   if(pan.w<.02){
    const rightHorse=horseState&&distance(p,horseState)<4.7&&(horseState.x-p.x)*cos(heading)-(horseState.s-p.s)*sin(heading)>0;
    pan.side=side<-.09||rightHorse&&side<.23?-1:1
   }
   pan.pet=(pan.pet||0)+((b.mode==='pet'?1:0)-(pan.pet||0))*(1-Math.exp(-dt*4));
   pan.w+=(target-pan.w)*(1-Math.exp(-dt*(focus?3:6)));
   if(!focus&&pan.w<.002)delete p.bearView
  }
  for(const f of b.school){
   f.hidden=Math.max(0,f.hidden-dt);
   let q;
   if(f===p.fishing?.fish){
    const cast=p.fishing,w=seaSmooth(cast.t/cast.bite);
    q={x:cast.from.x+(cast.x-cast.from.x)*w,s:cast.from.s+(cast.s-cast.from.s)*w}
   }else if(f===b.prey){
    // Guide a real member of the shoal to the muzzle, then remove it
    // from the water for the bite and digestion interval.
    const w=b.mode==='dip'?1:seaSmooth(b.chase/b.duration);
    const yaw=b.mode==='dip'?b.angle:Math.atan2(l.x-b.target.x,l.s-b.target.s);
    q={x:b.source.x+(b.target.x+1.42*sin(yaw)-b.source.x)*w,
       s:b.source.s+(b.target.s+1.42*cos(yaw)-b.source.s)*w}
    if(b.mode==='dip'){
     const k=1-Math.exp(-dt*11);
     q.x=f.x+(q.x-f.x)*k;q.s=f.s+(q.s-f.s)*k
    }
   }else{
    q=charPoint(l,f.j,b.clock);
    const gap=distance(f,q);
    if(gap>dt*7){q.x=f.x+(q.x-f.x)*dt*7/gap;q.s=f.s+(q.s-f.s)*dt*7/gap}
   }
   if(distance(q,f)>.0001)steerYaw(f,Math.atan2(q.x-f.x,q.s-f.s),dt*6);
   Object.assign(f,q)
  }
 }
}
function polarGust(){return .5+.37*sin(now*.57+.7*cos(.42*now))+.13*cos(1.41*now)}
function polarWind(f,yaw){
 if(!f)return;
 const gust=polarGust(),vx=cos(yaw-.15),vy=.19;
 ctx.save();
 const fog=ctx.createLinearGradient(0,0,0,H);
 fog.addColorStop(0,'#5a8db9');fog.addColorStop(.45,'#d2edff');fog.addColorStop(.83,'#afd7f0');fog.addColorStop(1,'#6b99ba');
 ctx.globalAlpha=f*(.1+.16*gust);ctx.fillStyle=fog;ctx.fillRect(0,0,W,H);
 // Streaks and elongated ground-level plumes share an integrated wind phase.
 const t=.53*now-.24*cos(.57*now)-.046*sin(now*1.4);
 ctx.globalCompositeOperation='screen';
 for(let i=0;i<9;i++){
  const x=((i*.723+t*(.2+.01*i)*vx-yaw/pi)%1+1)%1;
  ctx.save();ctx.translate((1.65*x-.33)*W,H*(.46+.047*i+.026*sin(i+t)));
  ctx.scale(1,.047+.02*sin(i));
  halo(0,0,W*.38,'#c4e6f9',f*(.042+.13*gust));ctx.restore()
 }
 ctx.globalAlpha=f*(.24+.34*gust);ctx.strokeStyle='#e8fbff';ctx.lineWidth=Math.max(.65,H*.0011);
 ctx.beginPath();
 for(let i=0;i<152;i++){
  const v=.37+.36*sin(i*43)**2;
  const x=(((i*.31417+t*v*vx-yaw/pi)%1+1)%1)*W,y=H*((i*.387+now*.132*v)%1);
  ctx.moveTo(x,y);ctx.lineTo(x+W*(.007+.017*gust)*v*vx,y+H*vy*.02*v)
 }
 ctx.stroke();ctx.restore()
}
function polarMap(c,wide,p){
 c.save();
 c.beginPath();c.moveTo(304,1040);
 for(let s=1040;s<=2128;s+=8)c.lineTo(shoreX(s),s);
 c.lineTo(304,2128);c.closePath();c.fillStyle=wide?'#6e899a':'#718791';c.fill();
 for(const l of polarLakes){
  if(!wide&&distance(l,p)>137)continue;
  c.beginPath();
  for(let k=0;k<64;k++){const q=lakePoint(l,k*pi/32,1);c.lineTo(q.x,q.s)}
  c.closePath();c.fillStyle='#17647c';c.fill();c.lineWidth=wide?4:.94;c.strokeStyle='#beeaf3';c.stroke()
 }
 c.restore();polarBearMarkers(c,wide,p)
}
function polarBearMarkers(c,wide,p){
 c.save();
 for(const b of polarBears){
  if(!wide&&distance(b,p)>66)continue;
  c.beginPath();c.arc(b.x,b.s,wide?8:1.36,0,2*pi);
  c.fillStyle='#fffae5';c.fill();c.lineWidth=wide?2:.52;c.strokeStyle='#4b3929';c.stroke()
 }
 c.restore()
}

// Shared meshes are posed and submitted immediately. Both the software
// rasterizer and the WebGL instance queue take a snapshot at submission.
let polarRig,charRig,iceRing;
function iceTextures(){
 if(textures.polarWater)return;
 for(const name of ['polarWater','winterCoat','bearScarf']){
  const n=name==='polarWater'?256:128,data=new Uint32Array(n*n);
  let seed=16791;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   seed=Math.imul(seed,1664525)+1013904223|0;
   const u=i/n,v=j/n,grain=(seed>>>24)/255-.5;
   if(name==='winterCoat'){
    // Warm, ivory guard hairs over pale winter underfur.
    const k=clamp(211+grain*9+3*cos(383*u+2*sin(v*6.2))+3*sin(69*u+v*5)+5*cos(18*v+sin(21*u)),0,255)|0;
    data[j*n+i]=0xff000000+k*65793
   }else if(name==='bearScarf'){
    // Woven blue wool, with subtle stripes along the folded hem.
    const edge=Math.min(v,1-v);
    const k=clamp(210+grain*12+6*cos(2*pi*i/3)+4*cos(2*pi*j/4)
      +(edge<.065?-32:edge<.15?20:edge<.22?-11:Math.abs(v-.5)<.06?12:0)+9*sin(u*14+v*4),0,255)|0;
    data[j*n+i]=0xff000000+k*65793
   }else{
    const veins=.034*sin(u*55+v*32)+.028*cos(23*u-17*v)+.015*grain;
    const edge=seaSmooth((v+veins-.32)/.64);
    const shine=seaSmooth((v+.38*veins-.92)/.08);
    const k=3*sin(47*v+2*cos(78*u))+grain*8;
    data[j*n+i]=0xff000000|(16+32*edge+87*shine+k)|((63+69*edge+51*shine+k)<<8)|((80+67*edge+42*shine+k)<<16)
   }
  }
  textures[name]={data,w:n,h:n};atlasSize[name]=[n,n]
 }
}
function indexIce(){
 for(const l of polarLakes){
  l.rocks=[];
  for(let i=0;i<24;i++){
   const q=lakePoint(l,l.bank+pi+(i-11.5)*.037,.934+.041*sin(i*31));
   const w=1.37+.55*cos(21*i);
   const rock={...q,w,d:w,ice:true,top:l.y+.71+1.32*cos((i-12)*.12)**2+.45*sin(i*13+l.i)};
   l.rocks.push(rock);barriers.push(rock)
  }
 }
}
// Share the exact ice surfaces with resting wildlife.
function lakeFloes(l){
 if(l.floes)return l.floes;
 l.floes=[];
 for(let j=0;j<57;j++){
  const a=j*2.399+l.i*.81;
  if(cos(a-l.bank)>.82||l.i===5&&sin(a)>.94)continue;
  const r=.79+.18*sin(j*5.7),q=lakePoint(l,a,r);
  const width=.34+1.86*(.5+.5*cos(j*43)),h=.06+.093*(1+cos(j*19));
  l.floes.push({j,a,q,width,h})
 }
 return l.floes
}
function lakeMesh(l){
 const g=joint(null,'Glacial tarn');
 grid(g,'Meltwater',ink('polarWater',0,0,255,255),80,10,(u,v)=>{
  const a=2*pi*u,p=lakePoint(l,a,1.28*v);
  return [p.x,l.y,-p.s,u,Math.min(1,v*1.28)]
 },true,true);
 // Broken sheets at the edge leave a clear inlet by the fishing bank.
 const rim=paint(0x92bfd1,.12),top=paint(0xe2f3f9,.17);
 for(const {j,a,q,width,h} of lakeFloes(l)){
  const chip=joint(g,'Floe',q.x,l.y,-q.s);chip.rotation.y=a;
  const edge=(p,t)=>{const k=1+.14*cos(t*3+j)+.09*sin(t*5);p[0]*=k;p[2]*=k};
  form(chip,'Blue ice',rim,[[h,width,.61*width],[-.22,.89*width,.54*width]],7,edge);
  form(chip,'Powder',top,[[h+.048,.001,.001],[h+.027,.88*width,.52*width],[h,width,.61*width]],7,edge)
 }
 // A weathered blue ice face on the far bank and broken rock along
 // the waterline. The outer shelf stays clear for walking and landings.
 const slate=paint(0x4f6575),seam=paint(0x488699,.15);
 for(let i=0;i<77;i++){
  const a=l.bank+pi+(i<24?(i-11.5)*.037:2.399*i);
  if(cos(a-l.bank)>.83||l.i===5&&sin(a)>.94)continue;
  const q=i<24?l.rocks[i]:lakePoint(l,a,1.004+.06*cos(i*13));
  const cliff=i<24;
  const w=cliff?q.w*.62:.37+.21*sin(i*29);
  const h=cliff?.71+1.32*cos((i-12)*.12)**2+.45*sin(i*13+l.i):.24+.13*cos(i*23);
  const chip=joint(g,'Pressure ridge',q.x,l.y,-q.s);
  chip.rotation.y=-a;chip.rotation.z=.14*sin(5*i);
  const cut=(p,t,j)=>{p[0]+=.13*w*sin(3*t+i);p[2]+=.12*w*cos(2*t+4*i)};
  form(chip,'Shelf',cliff?seam:slate,[[h*.93,w*.73,w*.49],[h*.43,w*.94,w*.62],[-.28,w*1.13,w*.81]],8,cut);
  form(chip,'Rime',cliff?rim:top,[[h,w*.54,w*.37],[h*.91,w*.76,w*.53],[h*.72,w*.86,w*.57]],8,cut);
  form(chip,'Cap',top,[[h+.09,.001,.001],[h+.06,w*.59,w*.43],[h*.93,w*.73,w*.5]],8,cut)
 }
 const baked=bakeScenery(g);baked.updateMatrixWorld();return baked
}
function drawWake(x,y,s,t,r){
 if(!iceRing){
  iceRing=joint(null,'Wake');
  grid(iceRing,'Ripple',paint(0x95d8df),36,1,(u,v)=>[cos(2*pi*u)*(1+.036*v),0,sin(2*pi*u)*(1+.036*v)])
 }
 const k=.08+r*t;
 iceRing.position.set(x,y+.018,-s);iceRing.scale.set(k,1,k*.87);iceRing.updateMatrixWorld();drawTree(iceRing)
}
function makeChar(){
 const root=joint(null,'Arctic char'),tail=joint(root,'Tail',0,0,-.213);
 const silver=paint(0x67b4b8,.31),dorsal=paint(0x174354),fin=paint(0xce7643);
 oval3(root,'Flank',silver,0,0,0,.081,.109,.344,9,6);
 oval3(root,'Back',dorsal,0,.048,-.012,.075,.073,.307,8,5);
 oval3(root,'Fin',fin,0,.112,-.068,.014,.063,.086,6,4);
 for(const side of [-1,1]){
  oval3(root,'Eye',blackIron,.05*side,.04,.22,.016,.016,.017,6,4);
  oval3(root,'Flipper',fin,.078*side,0,.013,.068,.013,.06,6,4).rotation.y=side*.72;
  oval3(tail,'Fork',fin,0,.043*side,-.132,.02,.05,.107,7,4).rotation.x=side*.53
 }
 return {root,tail}
}
function bearRig(){
 iceTextures();
 const root=joint(null,'Polar bear'),torso=joint(root,'Shoulders'),neck=joint(torso,'Neck',0,1.075,.575);
 const jaw=joint(neck,'Jaw',0,-.108,.69),legs=[];
 const fur=ink('winterCoat',0,0,127,127,.012,0xf8f1df),cream=ink('winterCoat',0,0,127,127,.018,0xfff9ed);
 const dark=paint(0x28242a,.11),nose=paint(0x292a30,.35),umber=paint(0x847569),glint=paint(0xfff7e6,.65);
 const wool=ink('bearScarf',0,0,127,127,.015,0x416b96),fold=ink('bearScarf',0,0,127,127,.012,0x335576);
 // The turnaround's broad shoulders, thick hindquarters and sloping
 // belly are continuous surfaces, rather than separate round primitives.
 function pelt(g,m,rings,count=20){
  const mesh=grid(g,'Sculpted winter coat',m,count,rings.length-1,(u,v,i,j)=>{
   const [z,h,w,r,belly=r]=rings[j],a=u*2*pi,c=cos(a);
   const tuft=1+.014*sin(7*a+j*.9)+.009*cos(a*5-j*.63);
   return [w*sin(a)*tuft*(1-.045*c),h+(c>0?r:belly)*c*tuft,z,u,v]
  },false,true);
  // Soft faceted shading evokes the reference's sculpted plane changes
  // without making the coat blocky. Keep the indexed renderer contract.
  const source=mesh.geometry,geo=source.toNonIndexed(),pos=geo.attributes.position,normal=geo.attributes.normal;
  const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),n=new T.Vector3(),smooth=new T.Vector3();
  for(let j=0;j<pos.count;j+=3){
   A.fromBufferAttribute(pos,j);B.fromBufferAttribute(pos,j+1);C.fromBufferAttribute(pos,j+2);
   n.crossVectors(B.sub(A),C.sub(A)).normalize();
   for(let k=j;k<j+3;k++){
    smooth.fromBufferAttribute(normal,k).lerp(n,.46).normalize();
    normal.setXYZ(k,smooth.x,smooth.y,smooth.z)
   }
  }
  geo.setIndex(Array.from({length:pos.count},(_,i)=>i));mesh.geometry=geo;source.dispose();
  return mesh
 }
 pelt(torso,fur,[[-1.36,.91,.012,.035],[-1.29,.95,.24,.29],[-1.17,.99,.39,.40],[-1.02,1,.457,.46],[-.84,.992,.486,.473,.49],[-.59,.966,.47,.445,.502],[-.32,.926,.458,.426,.52],[-.06,.94,.49,.47,.545],[.18,.976,.50,.52,.55],[.38,1.016,.47,.50,.526],[.56,1.034,.423,.45,.484],[.70,1.045,.374,.395,.427],[.83,1.05,.30,.31,.35],[.94,1.066,.18,.21,.23],[1.00,1.067,.02,.04]]);
 form(torso,'Short tapered tail',fur,[[1.03,.02,.02,-1.27],[.998,.077,.077,-1.30],[.938,.081,.095,-1.335],[.873,.048,.067,-1.371],[.843,.002,.007,-1.39]],12);
 // A substantial neck, broad forehead and a distinct short wedge muzzle.
 pelt(neck,cream,[[-.30,-.04,.292,.31],[-.12,-.035,.351,.365],[.06,-.018,.337,.353],[.22,-.018,.314,.326],[.35,.014,.295,.313],[.46,.035,.313,.307],[.57,.041,.306,.286],[.65,.034,.284,.257],[.72,.014,.257,.222],[.79,-.015,.222,.155],[.88,-.045,.171,.119],[.966,-.052,.139,.09],[1.027,-.042,.059,.046]]);
 for(const side of [-1,1]){
  const ear=joint(neck,'Ear',side*.232,.226,.446);
  ear.rotation.set(-.15,.40*side,-side*.38);
  form(ear,'Rounded ear',cream,[[.119,.018,.016],[.104,.055,.041],[.067,.077,.054],[.012,.071,.048],[-.035,.05,.039],[-.062,.012,.012]],12);
  form(ear,'Warm inner ear',umber,[[.093,.012,.008,.039],[.077,.043,.015,.041],[.032,.048,.015,.043],[-.008,.028,.009,.037],[-.025,.008,.003,.029]],10);
  const eye=joint(neck,'Friendly eye',side*.217,.095,.749);
  eye.rotation.y=side*.62;
  oval3(eye,'Eye rim',paint(0x958779,.04),0,0,.004,.045,.043,.024,12,7);
  oval3(eye,'Deep brown eye',paint(0x34302a,.35),0,0,.020,.034,.033,.018,12,7);
  oval3(eye,'Pupil',dark,.001,-.001,.033,.024,.025,.009,10,6);
  oval3(eye,'Catchlight',glint,-.010,.010,.041,.007,.008,.004,7,4);
  form(eye,'Furred brow ridge',cream,[[.060,.012,.009,-.007],[.047,.047,.02,-.007],[.035,.053,.026,-.002],[.023,.036,.019,-.002]],12);
  oval3(neck,'Whisker pad',cream,side*.075,-.087,.904,.109,.075,.116,12,7);
  for(let j=0;j<3;j++)oval3(neck,'Whiskers',umber,side*(.146-.004*j),-.088-.012*j,.903+j*.021,.004,.004,.005,5,3);
  oval3(neck,'Nostril',dark,.060*side,-.025,1.073,.027,.014,.008,9,5);
  // Upturned corners trace the cheek rather than a painted grin billboard.
  const smile=[[side*.105,-.151,.974],[side*.161,-.144,.934],[side*.183,-.132,.875],[side*.206,-.119,.82],[side*.219,-.102,.789]];
  for(let j=1;j<smile.length;j++)rod(neck,'Mouth corner',dark,smile[j-1],smile[j],.0065,.0065,6);
 }
 form(neck,'Black nose',nose,[[.033,.044,.026,1.012],[.014,.088,.055,1.017],[-.021,.109,.066,1.016],[-.056,.096,.062,1.018],[-.09,.044,.04,1.024],[-.10,.012,.014,1.016]],16);
 oval3(neck,'Mouth opening',dark,0,-.149,.884,.128,.023,.139,14,7);
 oval3(jaw,'Lower lip',dark,0,-.025,.171,.121,.033,.137,14,7);
 oval3(jaw,'Tongue',paint(0x986c61,.12),0,-.005,.194,.065,.014,.065,10,5);
 oval3(jaw,'Chin',cream,0,-.061,.16,.126,.061,.145,14,8);
 // The scarf wraps around the shoulder/neck base. Its folded contour
 // droops in front, keeping it clear of the articulated head during fishing.
 const collar=joint(torso,'Blue wool scarf');
 const scarfRings=[[.69,.455,.442,.47],[.72,.467,.451,.477],[.76,.445,.43,.455],[.81,.446,.428,.44],[.86,.418,.408,.41],[.92,.410,.399,.39],[.98,.38,.38,.355],[1.03,.366,.367,.33],[1.06,.353,.35,.31]];
 grid(collar,'Wrapped scarf folds',wool,24,scarfRings.length-1,(u,v,i,j)=>{
  const [z,w,top,bottom]=scarfRings[j],a=2*pi*u,c=cos(a),ridge=1+.015*sin(6*a+v*9);
  return [w*sin(a)*ridge,1.034+(c>0?top:bottom)*c*ridge,z+.09*Math.max(0,-c)+.012*sin(a*2),u,v]
 },false,true);
 oval3(collar,'Scarf knot',fold,.224,.71,1.13,.095,.069,.061,12,7);
 const scarfEnds=joint(collar,'Hanging scarf',.224,.702,1.165);
 // Two fabric ends and separate woven tassels. The same UV direction
 // keeps the border stripe continuous down each drape.
 for(const [offset,len,lean,width,z] of [[-.041,.36,-.035,.141,0],[.067,.277,.047,.111,-.017]]){
  function clothPoint(u,v){
   const x=offset+lean*v+(u-.5)*width*(.83+.17*v);
   return [x,-len*v+.017*sin(u*pi)*v,z+.024*sin(v*pi)+.014*cos(2*pi*u)*v]
  }
  grid(scarfEnds,'Wool scarf end',wool,8,7,(u,v)=>[...clothPoint(u,v),v,u],true);
  grid(scarfEnds,'Wool reverse',fold,8,7,(u,v)=>{let a=clothPoint(u,v);a[2]-=.009;return [...a,v,u]});
  for(let i=0;i<7;i++){
   const u=(i+.5)/7,[x,y,Z]=clothPoint(u,1),length=.045+.015*sin(i*7+len*20);
   grid(scarfEnds,'Fringe',wool,1,2,(u,v)=>[x+(u-.5)*width*.11+.005*sin(i)*v,y-length*v,Z+.009*v,u,.4+v*.2],true)
  }
 }
 for(const side of [-1,1])for(const front of [true,false]){
  const ox=side*(front?.303:.317),oz=front?.52:-.87;
  const leg=joint(root,'Stride',ox,.966,oz),shin=joint(leg,'Hock',0,-.472,front?-.07:.10);
  const paw=joint(shin,'Paw',0,-.41,front?.063:-.154);
  form(leg,front?'Heavy shoulder':'Rounded haunch',fur,front?
   [[.444,.001,.001,-.14,-side*.14],[.42,.095,.115,-.115,-side*.115],[.30,.176,.276,-.08,-side*.075],[.123,.222,.305,-.04,-side*.025],[-.074,.227,.28,-.008],[-.242,.197,.222,-.034],[-.414,.155,.175,-.068],[-.539,.135,.144,-.073],[-.60,.093,.11,-.07]]:
   [[.42,.001,.001,-.047,-side*.135],[.39,.12,.17,-.047,-side*.10],[.29,.198,.28,-.021,-side*.065],[.14,.229,.352,.013,-side*.025],[-.055,.231,.352,.046],[-.241,.206,.287,.093],[-.394,.173,.223,.134],[-.51,.145,.161,.099],[-.589,.083,.104,.077]],16);
  form(shin,'Tapered shank',fur,[[.166,.12,.143],[.047,.161,.185],[-.098,.145,.159,front?.012:-.094],[-.224,.135,.14,front?.027:-.168],[-.34,.124,.124,paw.position.z],[-.439,.109,.12,paw.position.z+.018]],14);
  form(paw,'Broad weight-bearing paw',fur,[[.161,.075,.076,0],[.10,.129,.133,.021],[.049,.18,.20,.064],[-.025,.184,.223,.082],[-.079,.178,.226,.084],[-.10,.16,.206,.082]],14);
  for(let k=-2;k<=2;k++){
   const z=.297-.022*k*k;
   oval3(paw,'Digit',cream,.066*k,-.051,z-.027,.047,.051,.072,7,5);
   grid(paw,'Dark tapered claw',paint(0x544d45,.09),7,3,(u,v,i,j)=>{
    const [Z,y,w,h]=[[z+.016,-.057,.021,.025],[z+.041,-.068,.019,.024],[z+.069,-.084,.011,.016],[z+.085,-.099,.001,.001]][j],a=2*pi*u;
    return [.066*k+w*sin(a),y+h*cos(a),Z,u,v]
   },false,true)
  }
  legs.push({leg,shin,paw,front,side,ox,oz})
 }
 // Bake rigid components by material while retaining each animated pivot.
 // No image billboards, imported resources, or additional wildlife entities.
 for(const part of [torso,neck,jaw,collar,scarfEnds,...legs.flatMap(o=>[o.paw,o.leg])]){
  const layer=joint(null,'Bear surface');
  for(const child of [...part.children])if(child.isMesh||child.name==='Ear'||child.name==='Friendly eye')layer.add(child);
  part.add(bakeScenery(layer))
 }
 return {root,torso,neck,jaw,legs,scarfEnds,meal:makeChar()}
}
function posePolar(b){
 const {root,torso,neck,jaw,legs,scarfEnds,meal}=polarRig??=bearRig();
 const y=floorLevel(b.x,b.s),k=Math.min(1,b.speed/1.14),t=b.time;
 const sniff=b.mode==='sniff'?seaSmooth(t/.24)*seaSmooth((1.65-t)/.28):0;
 const eating=b.mode==='eat',dip=b.mode==='dip'?seaSmooth(t/.56):eating?1-seaSmooth(t/.72):0;
 const bite=eating?seaSmooth(t/.75)*seaSmooth((3.36-t)/.38):0;
 const snout=b.angle,dx=sin(snout),ds=cos(snout);
 root.position.set(b.x,y,-b.s);root.rotation.y=pi-b.angle;
 root.scale.y=globalThis.npcWeather?.units.get(b)?.state==='HUDDLE'?.69:1;
 torso.position.y=.036*k*sin(2*b.step)+.012*sin(b.clock*1.62)-.081*dip;
 torso.rotation.z=.054*k*sin(b.step);
 const dipAngle=Math.asin(clamp((1.02+y-b.l.y)/.96,.12,.96))-.106;
 neck.rotation.set(.11+.064*k*sin(b.step*2-.31)+sniff*(.1+.094*sin(10*t))+dip*(dipAngle-.11)-bite*(.24+.053*sin(11*t)),
   .072*sin(b.clock*2)+sniff*.109*sin(5.7*t),-.055*k*sin(b.step)+sniff*.135);
 if(b.mode==='pet'){
  const w=strokeMix(b.stroke);
  neck.rotation.x-=w*(.145+.041*sin(6*b.stroke));
  neck.rotation.z+=w*.136;
  neck.rotation.y+=w*.08
 }
 const vocal=b.voiceSpan?sin(pi*clamp((b.clock-b.voiceStart)/b.voiceSpan,0,1)):0;
 const pet=b.mode==='pet';
 neck.rotation.x-=vocal*(pet?.052:.098);
 jaw.rotation.x=.075+.45*dip+.26*bite*(1+cos(12*t))+vocal*(pet?.03:.21+.025*sin(b.clock*24));
 scarfEnds.rotation.x=.055*sin(b.clock*2.1)+.12*k*sin(b.step-.4);
 scarfEnds.rotation.z=.075*sin(b.clock*1.6)+.095*k*cos(b.step);
 for(const {leg,shin,paw,side,front,ox,oz} of legs){
  const phase=b.step+(side>0?pi:0)+(front?1.36:0);
  const lift=Math.max(0,sin(phase))*k;
  leg.rotation.x=.398*k*cos(phase)+(front?.18:-.23)*lift;
  shin.rotation.x=(front?.49:-.58)*lift+.09*k*cos(phase);
  paw.rotation.x=-leg.rotation.x-shin.rotation.x+.2*lift;
  const z=oz-.472*sin(leg.rotation.x)-.41*sin(leg.rotation.x+shin.rotation.x)+shin.position.z*cos(leg.rotation.x)+paw.position.z*cos(leg.rotation.x+shin.rotation.x);
  const h=floorLevel(b.x+dx*z-ds*ox,b.s+ds*z+dx*ox);
  // Solve the vertical hip offset using both rotated limb segments.
  const a=leg.rotation.x,c=a+shin.rotation.x;
  leg.position.y=.1+clamp(h-y,-.22,.22)+.095*lift+.472*cos(a)+.41*cos(c)+shin.position.z*sin(a)+paw.position.z*sin(c)
 }
 root.updateMatrixWorld(true);
 if(eating){
  const scale=1-seaSmooth((t-1.62)/1.44);
  meal.root.scale.setScalar(scale);
  meal.root.rotation.set(0,pi*.5,.17*sin(9*t));meal.tail.rotation.y=.59*sin(22*t)*scale;
  meal.root.position.set(0,-.185-.07*dip,.874-.35*(1-scale));
  meal.root.updateMatrix();meal.root.matrixWorld.multiplyMatrices(neck.matrixWorld,meal.root.matrix);
  for(const c of meal.root.children)c.updateMatrixWorld(true)
 }
 return polarRig
}
// Bake static lake shores during world loading. Turning toward a previously
// unseen lake should never have to construct hundreds of ice and rock meshes.
async function prepareLakes(yieldStage){
 iceTextures();
 for(const l of polarLakes){
  await yieldStage(75+Math.floor(l.i/2));
  l.mesh??=lakeMesh(l)
 }
}
function drawPolarLife(){
 for(const b of polarBears){
  const l=b.l,d=Math.hypot(viewX-l.x,viewS-l.s),q=locationOf(l,viewPolar0);
  if(d>1080||q.s< -65||Math.abs(q.x)>q.s*W/(2*F)+110)continue;
  iceTextures();
  drawTree(l.mesh??=lakeMesh(l));
  if(d>132)continue;
  for(const f of b.school){
   if(f.hidden||Math.hypot(viewX-f.x,viewS-f.s)>50||locationOf(f,viewPolar1).s<-.45)continue;
   const {root,tail}=charRig??=makeChar();
   const beat=b.clock*10+f.j*5;
   root.position.set(f.x,l.y-.014+.022*sin(beat*.49),-f.s);
   root.rotation.set(.043*sin(beat*.49),pi-f.angle+.108*sin(beat),.13*sin(beat*.29),'YXZ');
   tail.rotation.y=.64*sin(beat-.63);
   root.updateMatrixWorld(true);drawTree(root,true);
   const t=(b.clock*.73+.363*f.j)%1;if(t<.48)drawWake(f.x,l.y,f.s,t,.81)
  }
  if(distance(player,l)<58&&polarPool(player.x,player.s)===l&&!player.eagle)drawWake(player.x,l.y,player.s,now%1,.63);
  if(Math.hypot(viewX-b.x,viewS-b.s)>103||locationOf(b,viewPolar2).s< -2)continue;
  const {root,meal}=posePolar(b);
  drawTree(root,true);
  if(b.mode==='eat'&&b.time<3.06)drawTree(meal.root,true);
  if(polarPool(b.x,b.s)){
   drawWake(b.x,l.y,b.s,b.clock%1,1.09);
   if(b.clock-b.catchTime<1)drawWake(b.x+1.37*sin(b.angle),l.y,b.s+1.37*cos(b.angle),b.clock-b.catchTime,1.52)
  }
 }
}

// A cast reserves one visible fish, never an inventory cell. Only a
// successful reel transfers ownership. Casts are intentionally transient.
function fishingSpot(p){
 if(p.s<1220||p.s>2080||p.mounted||p.eagle||p.flight||p.launch||p.traverse||p.attack||p.guard||
    p.dodge||p.hurt||p.roof||combat||rideTransition||offshore||voyage||concert)return null;
 return polarBears.find(b=>{
  const l=b.l;
  return Math.abs(p.s-l.s)<58&&Math.abs(p.x-l.x)<60&&
   (lakeRadius(l,p.x,p.s)-1)*Math.max(l.w,l.h)<=4
 })
}
function fishAction(p,shoal,bag){
 const f=p.fishing;
 if(bag.currentUsedSpace>=bag.maxCapacity){
  p.fishing=null;announce(L('Inventory full','ინვენტარი სავსეა'),1.4);return false
 }
 if(f){
  if(f.t<f.bite)return false;
  p.fishing=null;
  if(f.shoal!==shoal||f.fish.hidden||f.fish===shoal.prey||!bag.add('char'))return false;
  f.fish.hidden=22;
  p.reeling={x:f.x,s:f.s,y:f.shoal.l.y,t:0};
  announce(L('+1 Arctic char','+1 არქტიკული თევზი'),1.7);
  return true
 }
 const l=shoal.l,d=distance(l,p);
 const reach=Math.min(12,Math.max(7,d*.31));
 const x=p.x+(d<8?sin(heading):(l.x-p.x)/d)*reach;
 const s=p.s+(d<8?cos(heading):(l.s-p.s)/d)*reach;
 const target={x,s};
 const fish=shoal.school.filter(a=>!a.hidden&&a!==shoal.prey).sort((a,b)=>distance(a,target)-distance(b,target))[0];
 if(!fish){announce(L('The shoal is returning…','თევზები მალე დაბრუნდებიან…'),1.6);return false}
 p.fishing={shoal,fish,x,s,from:{x:fish.x,s:fish.s},origin:{x:p.x,s:p.s},t:0,
  bite:Math.max(1.8+Math.random()*1.6,distance(fish,target)/6)};
 p.stow=.64;
 return false
}
function fishTick(p,dt){
 const f=p.fishing;
 if(fishingSpot(p)!==f.shoal||distance(p,f.origin)>.28||keys.KeyJ||keys.KeyK){
  p.fishing=null;return
 }
 f.t+=dt;
 face(p,f.x-p.x,f.s-p.s,dt);
 if(f.t<.59){
  const turn=Math.atan2(f.x-p.x,f.s-p.s)-heading;
  heading+=Math.atan2(sin(turn),cos(turn))*Math.min(1,dt*7)
 }
 if(f.t>f.bite+3){
  p.fishing=null;announce(L('The fish slipped away','თევზი გაგისხლტა'),1.3)
 }
}
// Track the moving crown in the local space of Ediseu's spine. Solve
// both links so the palm brushes the fur even on a sloping bank.
const petWorldPoint=new T.Vector3(),petDirection=new T.Vector3(),petPole=new T.Vector3(),petUpper=new T.Vector3();
const petQ=new T.Quaternion(),petLower=new T.Quaternion(),petDown=new T.Vector3(0,-1,0);
const rodStart=new T.Vector3(),rodOffset=new T.Vector3(),rodTip=new T.Vector3(),rodDelta=new T.Vector3(),rodUp=new T.Vector3(0,1,0);
function strokeBear(r,b){
 const w=strokeMix(b.stroke);
 if(!w)return;
 const {neck}=posePolar(b);
 const z=.69+.08*cos(6.7*b.stroke);
 const point=neck.localToWorld(petWorldPoint.set(-.067,.306-(z-.55)*.71,z));
 reachForPet(r,point,w)
}
function reachForPet(r,point,w){
 const {shoulder,elbow,hand}=r.arms[1];
 const delta=r.torso.worldToLocal(point).sub(shoulder.position);
 const dir=petDirection.copy(delta).normalize(),a=.326,len=.348,d=clamp(delta.length(),.09,a+len-.001);
 const along=(d*d+a*a-len*len)/(2*d);
 const pole=petPole.set(.48,-1,0);
 pole.addScaledVector(dir,-dir.dot(pole)).normalize();
 const upper=petUpper.copy(dir).multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)));
 const lower=dir.multiplyScalar(d).sub(upper).normalize();
 const down=petDown,q=petQ.setFromUnitVectors(down,upper.normalize());
 shoulder.quaternion.slerp(q,w);
 elbow.quaternion.slerp(q.invert().multiply(petLower.setFromUnitVectors(down,lower)),w);
 hand.rotation.z+=w*.16;
 r.torso.updateMatrixWorld(true)
}
function anglerPose(r,f){
 const lift=f.shoal?sin(pi*seaSmooth(f.t/.58)):sin(pi*f.t/.72);
 for(let i=0;i<2;i++){
  const {shoulder,elbow}=r.arms[i];
  shoulder.rotation.set(-.65-lift*.52,0,i?-.16:.16);
  elbow.rotation.set(-.72-lift*.23,i?-.28:.28,0)
 }
}
let fishingGear;
function buildTackle(){
 const root=joint(null,'Lake tackle');
 const shaft=rod(root,'Hazel rod',paint(0x975127),[0,0,0],[0,1,0],.032,.011);
 const line=rod(root,'Linen line',paint(0xe1d4ac),[0,0,0],[0,1,0],.008,.006,5);
 const cork=joint(root,'Cork');
 oval3(cork,'Float',paint(0xed421a),0,.079,0,.094,.123,.094);
 oval3(cork,'Tip',paint(0xffefca),0,.19,0,.043,.061,.043);
 return {root,shaft,line,cork}
}
function drawFishingRod(r,f){
 const {root,shaft,line,cork}=fishingGear??=buildTackle();
 const start=rodStart.setFromMatrixPosition(r.arms[0].hand.matrixWorld);
 const off=rodOffset.set(f.x,start.y,-f.s).sub(start).normalize();
 const reel=!f.shoal,bite=f.t>=f.bite,cast=reel?1-seaSmooth(f.t/.65):seaSmooth(f.t/.65);
 const pitch=.34+(reel?.72:1.21)*sin(pi*seaSmooth(f.t/.61))+(bite?.066*sin(17*f.t):.018*sin(4*f.t));
 const tip=rodTip.copy(start).addScaledVector(off,2.35*cos(pitch));tip.y+=2.35*sin(pitch);
 const water=reel?f.y:f.shoal.l.y;
 cork.position.set(f.x,water+(bite?.111*sin(17*f.t):.02*sin(4*f.t)),-f.s).lerp(tip,1-cast);
 cork.position.y+=(reel?.76:1.25)*sin(pi*cast);
 for(let i=0;i<2;i++){
  const part=i?line:shaft,a=i?tip:start,b=i?cork.position:tip;
  const dir=rodDelta.copy(b).sub(a);part.position.copy(a);part.scale.y=dir.length();
  if(part.scale.y>.0001)part.quaternion.setFromUnitVectors(rodUp,dir.normalize())
 }
 root.updateMatrixWorld(true);drawTree(root,true);
 if(reel&&cast>.01){
  const {root:catchRig,tail}=charRig??=makeChar();
  catchRig.position.copy(cork.position);catchRig.position.y-=.32;
  catchRig.rotation.set(-1.18+.26*sin(f.t*25),f.t*6,.35*cos(f.t*21));
  tail.rotation.y=.85*sin(f.t*32);
  catchRig.updateMatrixWorld(true);drawTree(catchRig,true)
 }
 if(cast===1)drawWake(f.x,water,f.s,(f.t*(bite?2.7:.84))%1,bite?1.13:.41)
}
