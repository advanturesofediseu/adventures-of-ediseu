// Chidaoba at the south end of the royal road. Terrain and the map
// share this location. Only the two competitors need full animated rigs.
const chidaoba=(()=>{
 const pin=highroad.ring;
 const watchers=[],cheers=[];
 let crowd,ground,rival,official;
 const radius=5.38;
 function build(){
  if(watchers.length)return;
  for(let row=0;row<2;row++){
   const count=row?55:44;
   for(let j=0;j<count;j++){
    const a=(j+.34*row)*2*pi/count;
    if(Math.abs(sin(a))<.247)continue;
    const d=(row?7.33:6.2)+.105*sin(j*3.72);
    const x=sin(a)*d,s=cos(a)*d;
    watchers.push({x,s,a,j:j+row*count,sit:!row});
    barriers.push({x:pin.x+x,s:pin.s+s,w:.62,d:.62,h:2.05,wildland:true})
   }
  }
  rival=Object.assign(castCitizen(actor('Wrestler'),12,true),{name:'Givi',ka:'გივი',role:'Wrestler',tint:0x314762,civilian:true,variant:12,scale:1.073});
  official=Object.assign(castCitizen(actor('Referee'),9,true),{role:'Referee',tint:0xb99355,civilian:true,variant:9,x:pin.x+2.41,s:pin.s+3.45,angle:2.54,scale:.998});
  reset()
 }
 function reset(){
  if(!rival)return;
  Object.assign(rival,{x:pin.x+.6,s:pin.s-.97,angle:.25,speed:0,phase:0,bout:null,attack:0,fall:0})
 }
 function field(){
  const g=joint(null,'Trampled earth');
  const ochre=ink('soils',16,649,612,1215,0,0xd99364),sand=paint(0xd3ad77),earth=paint(0x845436);
  // Planar UVs keep the soil grain consistent out to the ragged edge.
  grid(g,'Sawdust',ochre,96,11,(u,v)=>{
   const a=u*2*pi,d=.002+v*(6.43+.087*cos(14*a)+.15*sin(19*a));
   const x=sin(a)*d,z=cos(a)*d;
   return [x,.035+.007*cos(5*a)*v,z,.5+x/14,.5+z/14]
  },false,true);
  for(const [d,w,m] of [[5.21,.084,sand],[5.07,.044,earth],[1.03,.043,sand]]){
   grid(g,'Chalk',m,112,1,(u,v)=>{
    const a=u*2*pi,r=d+w*v+.023*sin(7*a)+.013*cos(21*a+v);
    return [r*sin(a),.052,r*cos(a)]
   },false,true)
  }
  for(let i=0;i<149;i++){
   const a=i*2.401,d=4.95*Math.sqrt((i+.5)/149),x=sin(a)*d,z=cos(a)*d;
   const o=oval3(g,'Scuff',i%4?earth:sand,x,.045,z,.049+.044*cos(i),.004,.119+.08*sin(i),5,2);
   o.rotateY(i);o.position.set(x*(1-cos(i))-z*sin(i),0,z*(1-cos(i))+x*sin(i))
  }
  const oak=ink('soils',642,650,1234,1234,.04,0xaf794c);
  for(const side of [-1,1])for(const end of [-1,1]){
   const pole=joint(g,'Carved standard',side*1.8,0,end*7.22);
   rod(pole,'Pole',oak,[0,-.06,0],[0,3.64,0],.089,.054,9);
   rod(pole,'Crossbar',oak,[-.49,3.36,0],[.49,3.36,0],.05,.05,8);
   oval3(pole,'Finial',bronze,0,3.72,0,.101,.14,.101);
   const wool=end<0?cloth:ink('ksani-cast',932,1350,1108,1783,.018,0x305064);
   const flag=(u,v,z=0)=>[(u-.5)*.79,3.35-v*(1.19+.43*(1-Math.abs(u*2-1))),z+.049*sin(u*13+v)+.21*v*v];
   grid(pole,'Wool pennant',wool,10,9,(u,v)=>flag(u,v));
   for(const face of [-1,1])for(const size of [1,.64]){
    grid(pole,'Woven diamond',size===1?gold:wool,4,8,(u,v)=>flag(.5+size*.37*(1-Math.abs(v*2-1))*(u*2-1),.39+size*.51*(v-.5),face*(size===1?.025:.041)))
   }
  }
  return bakeScenery(g)
 }
 function audience(){
  const g=joint(null,'Royal village spectators');
  const palette=[0x833628,0x344e59,0xc99860,0x3f5140,0x804627,0x87675b,0xc5ad84,0x482e38].map(c=>ink('ksani-cast',932,1350,1108,1783,.015,c));
  const skins=[0xc0825b,0xaa6945,0xd59b74,0xc28b60].map(c=>paint(c));
  const hair=[0x211c1b,0x4c3429,0x776451,0x332522].map(c=>paint(c));
  const wool=paint(0x332829),felt=paint(0x50382b),linen=paint(0xe2caa1);
  for(const {x,s,a,j,sit} of watchers){
   const man=joint(g,'Onlooker',x,.046,-s);
   man.rotation.y=-a+.095*sin(j);
   man.scale.set(.96+.11*sin(j*17),.95+.072*cos(j*3.3),1);
   const coat=palette[(j*5+Math.floor(j/7))%8],skin=skins[j%4],locks=hair[(j*7+2)%4];
   const lady=j%5===0||j%7===0;
   const y=sit?.284:.93,body=joint(man,'Chokha',0,y,0);
   body.rotation.x=sit?.17+.12*sin(j):.07*sin(j*12);
   form(body,'Wool',coat,[[.644,.11,.098],[.57,.255,.138],[.46,.28,.161],[.19,.208,.129],[.05,.219,.149],[sit?-.123:lady?-.81:-.32,lady?.303:.266,.184]],9);
   form(body,'Sash',j%3?felt:linen,[[.205,.215,.144],[.12,.22,.154]],9);
   const head=joint(body,'Head',0,.745,.026);
   head.rotation.set(-.11+.13*cos(j),.27*sin(j*4.2),.09*sin(j));
   // Sample the same portrait tiles as the village, with a reduced
   // profile and a separate cap/backcloth that leaves the face uncovered.
   const id=lady?[10,11,13][j%3]:[0,1,2,3,4,5,6,7,8,9,12][(j*7)%11];
   const tx=id%4*384,ty=(id>>2)*448;
   const tile=ink('ksani-cast',tx+2,ty+2,tx+381,ty+445,.02);
   const face=[[.157,.025,.027],[.112,.095,.101],[.055,.103,.123],[.009,.10,.126],[-.056,.092,.119],[-.092,.076,.111],[-.12,.054,.093],[-.148,.012,.073]];
   grid(head,'Face',tile,14,7,(u,v,i,l)=>{
    const [h,width,z]=face[l],a=(u-.5)*2*pi,c=cos(a),d=Math.abs(a)*2/pi;
    return [sin(a)*width,h,c*z+(l===3&&i===7?.023:0),.5+.5*Math.sign(a)*(d<=1?.76*d:.76+.24*(d-1)),(.157-h)/.305]
   },false,true);
   form(head,'Neck',skin,[[-.067,.058,.058],[-.188,.07,.069]],7);
   const cap=lady?(j%3?linen:coat):j%4===0?felt:locks;
   form(head,'Cap',cap,[[.187,.004,.004],[.156,.101,.108],[.098,.129,.13],[.069,.125,.108,-.018]],10);
   if(lady)form(head,'Veil',cap,[[.114,.13,.111,-.014],[-.079,.136,.122,-.029],[-.28,.172,.139,-.066]],9,null,1.06,2*pi-1.06);
   for(const k of [-1,1]){
    const knee=[k*(sit?.231:.126),sit?.218:.54,sit?.362:.022];
    const boot=[k*(sit?.168:.172),.129,sit?.676:.026];
    rod(man,'Trousers',wool,[k*.104,y,.015],knee,.127,.098,7);
    rod(man,'Boot',felt,knee,boot,.10,.068,7);
    oval3(man,'Shoe',wool,boot[0],.075,boot[2]+.053,.08,.067,.15,6,3);
    const wave=!sit&&(j%4===1||j%6===0);
    const arm=joint(body,'Sleeve',k*.228,.517,0);
    const elbow=[k*.086,-.252,.102],hand=[k*-.111,sit?-.183:wave?-.48:-.326,.314];
    rod(arm,'Sleeve',coat,[0,0,0],elbow,.106,.084,7);
    rod(arm,'Cuff',coat,elbow,hand,.083,.055,7);
    oval3(arm,'Palm',skin,...hand,.067,.074,.071,6,3);
    if(wave){
     arm.rotation.x=-1.68;body.updateWorldMatrix(true,true);
     const pivot=joint(null,'Cheers');
     arm.getWorldPosition(pivot.position);body.remove(arm);arm.position.set(0,0,0);pivot.add(arm);
     cheers.push({arm,pivot,k,j,a})
    }
   }
  }
  return bakeScenery(g)
 }
 function draw(){
  if(!rival||Math.abs(viewX-pin.x)>121||Math.abs(viewS-pin.s)>121)return;
  if(!ground){
   ground=field();crowd=audience();
   for(const obj of [ground,crowd]){obj.position.set(pin.x,14,-pin.s);obj.updateMatrixWorld(true)}
   for(const {pivot} of cheers){pivot.position.x+=pin.x;pivot.position.y+=14;pivot.position.z-=pin.s}
  }
  drawTree(ground);drawTree(crowd)
 }
 function animateCrowd(){
  if(!crowd||Math.abs(viewX-pin.x)>121||Math.abs(viewS-pin.s)>121)return;
  for(const {arm,pivot,k,j,a} of cheers){
   arm.rotation.set(-1.64-.32*cos(j+now*4)-(player?.bout?.phase==='fall'?.51:0),-a,k*(.38+.19*sin(j+now*6)),'YXZ');
   pivot.updateMatrixWorld(true);drawTree(pivot)
  }
 }
 function nearby(p){
  return !combat&&!concert&&!p.bout&&!p.roof&&!p.traverse&&!p.attack&&!p.dodge&&!p.flight&&!p.launch&&!p.eagle&&!p.mounted&&!rideTransition&&
    Math.abs(p.x-pin.x)<radius&&distance(p,pin)<radius+.18
 }
 function enter(p){
  if(!nearby(p))return false;
  const m={home:{x:p.x,s:p.s,angle:p.angle,heading},phase:'ready',time:0,turn:0,wins:0,losses:0,circle:0,side:1};
  p.bout=rival.bout=m;
  Object.assign(p,{speed:0,gait:0,walkSpeed:0,queueCut:0,stow:.64,guard:false,whistle:0,attack:0,fistReady:0,lastSwing:-10});
  p.switchStyle=false;idleSeconds=0;toastTime=0;$('toast').textContent='';
  touchPrompts?.clear();layout(m);return true
 }
 function exit(p){
  const m=p.bout;
  if(!m)return;
  const {x,s,angle}=m.home;
  Object.assign(p,{x,s,angle,bout:null,guard:false,speed:0,walkSpeed:0,phase:0});
  heading=m.home.heading;
  delete keys.KeyJ;delete keys.mouseGuard;delete keys.guardUntil;
  reset();hide();lastHud=-1;
  announce(m.wins===2?L('Victory at the village ring','სოფლის წრეში გაიმარჯვე'):m.losses===2?L('Givi wins the bout','გივიმ გაიმარჯვა'):L('Left the ring','წრიდან გახვედი'),1.9)
 }
 function next(m,phase){
  m.fromLock=m.lock||0;m.phase=phase;m.time=0;
  if(phase==='grip'){m.open=.85+.43*rand();m.window=.78-.09*m.turn;noise(.16,.115,961)}
  if(phase==='counter'){m.window=.96;bell(390)}
 }
 function score(m,won){
  m.won=won;next(m,'throw');m.turn++
 }
 function control(k){
  const m=player.bout;
  if(k==='KeyE'){exit(player);return}
  if(k==='KeyJ'&&m.phase==='ready'){next(m,'grip');return}
  if(k==='KeyK'&&m.phase==='brace'){next(m,'counter');return}
  if(k==='Space'){
   if(m.phase==='counter'||m.phase==='grip'&&m.time>=m.open&&m.time<=m.open+m.window)score(m,true);
   else if(m.phase==='grip'&&m.time>.15)next(m,'brace')
  }
 }
 // Missed throws allow a short defensive response. A successful brace
 // turns the attack into a counter. The score is separate from hero HP.
 function tick(dt){
  const m=player.bout;
  m.time+=dt;
  if(m.phase==='ready'||m.phase==='grip')m.circle+=clamp((keys.KeyD?1:0)-(keys.KeyA?1:0)+stickX,-1,1)*dt*1.29;
  if(m.phase==='ready'&&m.time>4.5)next(m,'brace');
  if(m.phase==='grip'&&m.time>m.open+m.window)next(m,'brace');
  if(m.phase==='brace'){
   if(guardInput()&&m.time>.16)next(m,'counter');
   else if(m.time>.98-.095*m.turn)score(m,false)
  }
  if(m.phase==='counter'&&m.time>m.window)score(m,false);
  if(m.phase==='throw'&&m.time>=.89){
   if(m.won)m.wins++;else m.losses++;
   next(m,'fall');fistSound(true);noise(.31,.41,288)
  }
  if(m.phase==='fall'&&m.time>1.06)next(m,'rise');
  if(m.phase==='rise'&&m.time>.9){
   m.side*=-1;
   if(m.wins===2||m.losses===2)next(m,'done');
   else next(m,'ready')
  }
  if(m.phase==='done'&&m.time>3){exit(player);return}
  layout(m)
 }
 function layout(m){
  const t=m.time,phase=m.phase,stand=phase==='rise'?seaSmooth(t/.88):0;
  const fall=phase==='throw'?seaSmooth(t/.89):phase==='fall'||phase==='rise'?1:0;
  const thrower=m.won?1:-1;
  const lock=phase==='ready'||phase==='done'?0:phase==='grip'?seaSmooth(t/.32):phase==='rise'?0:phase==='brace'?Math.max(m.fromLock,seaSmooth(t/.22)):1;
  const lift=sin(pi*fall),roll=seaSmooth((fall-.16)/.84)*(1-stand);
  m.lock=lock*(1-seaSmooth((fall-.24)/.5));m.roll=roll;m.lift=lift;m.stand=stand;m.fall=fall;
  const distanceIn=.91-.351*lock;
  const step=.061*sin(now*5.7);
  for(const [a,sign] of [[player,1],[rival,-1]]){
   const win=thrower===sign,side=sign*m.side;
   // Turn into the grip, then carry the other wrestler past the hip.
   // They keep their exchanged sides when they stand up for the next point.
   const turn=win?seaSmooth(fall/.53):seaSmooth((fall-.22)/.62);
   const travel=win?seaSmooth(fall/.91):seaSmooth((fall-.15)/.84);
   const start=-side*distanceIn+step,land=side*(win?.24:1.59);
   const d=start*(1-travel)+land*travel*(1-stand)+(side*.91+step)*stand;
   const offset=(win?-.16:.29)*lift;
   a.x=pin.x+d*cos(m.circle)+offset*sin(m.circle);a.s=pin.s-d*sin(m.circle)+offset*cos(m.circle);
   a.angle=side*pi*(turn-.5)-m.circle;
   a.speed=0
  }
 }
 function posture(r,a){
  const m=a.bout,hero=a===player,win=m.won===hero;
  const sign=hero?1:-1,k=m.lock,air=m.lift,roll=m.roll;
  const pulse=.5+.5*sin(now*5.7+sign),load=m.phase==='brace'?1:m.phase==='counter'?.7:0;
  const bend=.12+.091*k+.03*pulse+(win?.21*air:.05*air)+.078*load;
  r.body.position.set(.081*k+sign*.026*pulse,-bend+.044,.031*k);
  r.torso.rotation.set(.19+.21*k+.086*pulse+(win?.51*air:0),sign*(.15+.11*pulse-.36*air),.067*sign);
  r.head.rotation.set(-.14-.23*k,-.13*sign,0);
  for(let i=0;i<2;i++){
   const side=i?1:-1,leg=r.legs[i],advance=(i?1:-1)*sign;
   leg.hip.rotation.set(-.53-.19*advance-bend*1.2-(win?0:air*(.77+.41*side)),0,side*(.28+.09*k),'XYZ');
   leg.knee.rotation.set(.83+1.87*bend+(!win?.38*air:0),0,0);
   leg.ankle.rotation.set(-.35+.16*advance,0,0);
   reachPalm(r,i,side*(.247-.048*k+.17*air),1.36+.078*side+.085*k+.17*air,.43+.278*k+.033*pulse,1,-.65,-.38,.74)
  }
  if(!win&&roll>0){
   // Rotate about the pelvis so the back settles on the dirt, with the
   // feet carried up and over in an arc instead of sliding on the floor.
   const pitch=-pi*.54*roll,bank=.57*air*sign;
   r.body.rotation.set(pitch,0,bank);
   const anchor=pivotOffset.set(0,1,0).applyQuaternion(r.body.quaternion);
   r.body.position.set(-anchor.x,(1.045-bend)*(1-roll)+.32*roll+1.06*air-anchor.y,-anchor.z);
   r.torso.rotation.x*=1-roll;
   r.head.rotation.x+=.29*roll
  }
 }
 const pivotOffset=new T.Vector3();
 function cast(list){
  if(!rival||Math.abs(player.x-pin.x)>44||distance(player,pin)>44)return;
  list.push(rival,official)
 }
 function render(dt){
  const m=player.bout;
  const yaw=m.circle+.185+(gpu?.14*sin(.54*now):0);
  const zoom=Math.max(4.84,4.35*H/W)+(gpu?.52*m.lift:0);
  // Keep the line between both shoulders readable as the pair circle.
  frameWorld(pin.x,pin.s,yaw,zoom,0,1.98,.49-.87*F/(H*zoom),.81);
  characterPass([player,rival,official],dt);
  panel(m)
 }
 function hud(p){
  if(!nearby(p))return;
  $('hint').textContent=(touch?'':'E  ·  ')+L('Chidaoba  ·  Wrestle Givi','ჭიდაობა  ·  შეეჭიდე გივის');
  if(touch)$('boatAction').textContent=L('Wrestle','ჭიდაობა')
 }
 function hide(){
  $('hud').classList.remove?.('wrestling');
  if($('ringHUD'))$('ringHUD').hidden=true;
  if(touch){
   $('guardAction').textContent=L('Guard','დაცვა');
   $('strikeAction').textContent=player?.unarmed?L('Punch','მუშტი'):L('Strike','დარტყმა');
   $('jumpAction').textContent=L('Jump','ნახტომი');$('boatAction').textContent=L('Ride','ცხენი')
  }
 }
 function panel(m){
  $('hud').classList.add('wrestling');$('ringHUD').hidden=false;
  const grip=touch?L('Grip','ჩავლება'):padHint('R1','RB','J'),brace=touch?L('Brace','დაცვა'):padHint('L1','LB','K');
  const throwKey=touch?L('Throw','გდება'):padHint('✕','A','Space'),leave=touch?L('Leave','გასვლა'):padHint('○','B','E');
  const label=(key,en,ka)=>touch?L(en,ka):key+'  ·  '+L(en,ka);
  const t=m.time,stage=m.phase;
  let msg=label(grip,'Grip his jacket','ჩაავლე ხელი ჩოხაში'),f=0,alert='';
  if(stage==='grip'&&t<m.open){msg=L('Keep your grip…','არ გაუშვა ხელი…');f=t/m.open}
  else if(stage==='grip'||stage==='counter'){
   msg=label(throwKey,stage==='counter'?'Counterthrow!':'Throw now!',stage==='counter'?'კონტრგდება!':'ახლავე გადააგდე!');
   f=1-(stage==='counter'?t:t-m.open)/m.window;alert='gold'
  }else if(stage==='brace'){
   msg=label(brace,'Brace!','დაიცავი თავი!');f=1-t/(.98-.095*m.turn);alert='red'
  }else if(stage==='throw')msg=L('Hip throw','თეძოზე გადავლება');
  else if(stage==='rise'||stage==='fall')msg=m.won?L('Ediseu scores','ქულა ედისეუს'):L('Givi scores','ქულა გივის');
  else if(stage==='done')msg=m.wins===2?L('Victory','გამარჯვება'):L('Givi wins','გივიმ გაიმარჯვა');
  $('ringScore').textContent=L('Ediseu','ედისეუ')+'   '+m.wins+'  –  '+m.losses+'   '+L('Givi','გივი');
  $('ringCue').textContent=msg;$('ringHUD').dataset.beat=alert;
  $('ringTime').style.transform='scaleX('+clamp(f,0,1)+')';
  $('hint').textContent=touch?L('First to two throws','ორი გდება მოსაგებად'):L('First to two throws','ორი გდება მოსაგებად')+'   ·   '+leave+'  '+L('Leave','გასვლა');
  if(touch){
   $('boatAction').textContent=leave;$('strikeAction').textContent=grip;
   $('guardAction').textContent=brace;$('jumpAction').textContent=throwKey
  }
 }
 return {pin,build,draw,animateCrowd,cast,enter,control,tick,render,posture,hud,hide,reset,nearby}
})();
