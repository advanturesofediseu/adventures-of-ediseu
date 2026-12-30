// The wrist chain belongs to Devi. Only the player's last melee contact can sever it.
const guardianDevi=(()=>{
 let g,arena,call,fx;
 const moves={sweep:[.9,1.2,'Sweep · Dodge or parry','მოქნევა · აირიდე ან მოიგერიე'],smash:[1.3,1.8,'Overhead · Sidestep','ზემოდან · გადახტი გვერდით'],rush:[1.1,1,'Charge · Move aside','თავდასხმა · გაიწიე'],rock:[1.4,1.2,'Rock · Keep moving','ლოდი · იმოძრავე'],stomp:[1,1.25,'Stomp · Dodge the ring','ბიძგი · აირიდე ტალღა']};
 function start(a,bark){
  arena=a;call=bark;
  g=Object.assign(actor('devi'),a.hollow,{keeper:true,angle:pi,hp:450,max:450,phaseNo:1,stunned:0,cooldown:1.8,wind:0,turns:0,elapsed:0,broken:[],open:0,arrow:0,focus:0,miss:0});
  enemies=[g];combat=true;aim();soundMix();call(105);
  if(saba)Object.assign(saba,{x:a.hollow.x-3,s:a.hollow.s+3,stageY:0,mounted:false,drawing:false,shot:0,speed:0})
 }
 function clear(){
  if(saba&&g){delete saba.stageY;saba.shot=0;saba.drawing=false;saba.speed=0}
  g=arena=fx=null
 }
 function task(){return g?.pinned?L('Strike the exposed chain','დაარტყი ღია ჯაჭვს'):g?.phaseNo===3?L('Draw Devi away from Saba','ჩამოაშორე დევი საბას'):g?.phaseNo===2?L('Wait for the mist arrow','დაელოდე ნისლის ისარს'):L('Keeper of the First Seal','პირველი ბეჭდის მცველი')}
 function hud(){
  $('enemyName').textContent=L('Devi · Keeper of the First Seal','დევი · პირველი ბეჭდის მცველი');
  const v=g.wind||g.charge>0?moves[g.move]:null;
  const ready=g.phaseNo===3&&g.hp===1;
  const tip=g.shift?L('Cover Saba as he moves','დაიცავი საბა გადაადგილებისას'):
   g.arrow>0?L('Mist arrow in flight','ნისლის ისარი მიფრინავს'):
   g.phaseNo===3?(ready?task()+' · '+Math.min(3,Math.floor(g.focus))+'/3 s':L('Break his guard · Protect Saba','გაარღვიე დაცვა · დაიცავი საბა')):
   g.phaseNo===2?L('Draw him into the open · Stay close','გამოიყვანე ღია ადგილზე · ახლოს დარჩი'):task();
  $('hint').textContent=g.pinned?task()+' · '+Math.ceil(g.open)+' s':v?L(v[2],v[3])+(g.wind>0?' · '+g.wind.toFixed(1):''):g.open>0?L('Strike the glowing iron','დაარტყი მოელვარე რკინას')+' · '+Math.ceil(g.open)+' s':tip;
 }
 function stagger(t){
  g.stunned=t;g.wind=g.charge=0;g.speed=0;g.cooldown=t+.4;g.threat=false
 }
 function hitKeeper(a,power){
  if(g!==a||!g.hp)return;
  const phase=g.phaseNo,armored=phase===2&&!g.open;
  if(phase===2&&g.open)g.fractured=true;
  if(player.unarmed)fistSound(true);else{sparksAt(g);effect('sword-mail',.8)}
  g.hurt=.18;shake=.05;
  if(g.pinned){g.hp=0;g.wind=0;noise(.32,.46,630);return}
  if(armored){power=Math.max(1,Math.floor(power*.15));bell(630)}
  else if(g.stunned)power+=18;
  g.hp=Math.max(phase===2&&!g.fractured?136:[0,293,135,1][phase],g.hp-power);
  if(phase===3){
   if(g.threat||!g.cooldown||power>=36||g.hp===1)stagger(1.3);
   g.protected=4.6
  }
  if(phase===1&&g.hp===293){
   stagger(1.45);g.phaseNo=2;g.dialogue=106;g.next=0;g.load=3.7;noise(.53,.23,900)
  }else if(phase===2&&g.hp===135){
   g.phaseNo=3;g.open=g.arrow=g.draw=g.blocked=0;g.focus=0;g.broken=[0,1];g.collapse=1.4;g.protected=0;g.dialogue=0;
   stagger(1.25);g.turns=0;noise(1,.5,275);call(109)
  }
 }
 function aimAt(o){let d=Math.max(.01,distance(o,g));g.dx=(o.x-g.x)/d;g.ds=(o.s-g.s)/d;g.angle=-Math.atan2(g.dx,g.ds)}
 function hurt(r,unblockable=false){
  if(player.dodge>0||player.immune>0||!freeLine(g,player,.03))return;
  const guard=player.guard;if(unblockable)player.guard=false;
  enemyHit(g,Math.min(r,4));player.guard=guard;
  if(g.stunned)stagger(g.stunned)
 }
 function strike(){
  const r=distance(g,player),dot=((player.x-g.x)*g.dx+(player.s-g.s)*g.ds)/Math.max(.1,r);
  if(g.move==='smash'||g.move==='stomp')g.impactAge=.72;
  g.attack=.49;g.cooldown=moves[g.move][1];noise(.4,.34,220);shake=.074;
  if(g.move==='rush'){g.charge=.81;g.collided=false;return}
  if(g.move==='stomp'){g.ring=.1;g.passed=false;return}
  if(g.move==='rock'){g.stone={x:g.x,s:g.s,tx:g.mark.x,ts:g.mark.s,t:0};return}
  if(r<4.45&&dot>(g.move==='sweep'?-.12:.6))hurt(r,g.move==='smash')
 }
 function projectiles(dt,d){
  if(g.stone){
   const b=g.stone;b.t+=dt/.88;
   if(b.t>=1){if(Math.hypot(player.x-b.tx,player.s-b.ts)<2)hurt(d,true);g.stone=null;noise(.22,.2,240)}
  }
  if(g.ring){
   g.ring+=dt*7.5;
   if(!g.passed&&Math.abs(d-g.ring)<.5){g.passed=true;hurt(d,true)}
   if(g.ring>9)g.ring=0
  }
 }
 function arrows(dt,d){
  if(!saba)syncCompanion();
  const b=saba,spot=arena.posts[2],phase=g.phaseNo;
  if(!b)return;
  const rise=seaSmooth(g.elapsed/2.2);
  if(!g.relocated){b.x=spot.x-3*(1-rise);b.s=spot.s-2*(1-rise);b.speed=rise<1?2.2:0;b.stageY=1.75*rise}
  b.angle=Math.atan2(b.x-g.x,g.s-b.s);b.aimYaw=0;b.drawing=false;
  if(g.shift){
   const r=g.shift; r.t=Math.min(1,r.t+dt/r.span);
   const k=seaSmooth(r.t);
   b.x=r.x+(r.to.x-r.x)*k;b.s=r.s+(r.to.s-r.s)*k;b.stageY=r.y*(1-k)+.28*sin(pi*k);
   b.speed=3.9;b.angle=Math.atan2(r.x-r.to.x,r.to.s-r.s);
   if(r.t>=1){g.shift=null;b.speed=0;b.stageY=0}
   return
  }
  if(phase===1)return;
  if(g.dialogue&&(g.next-=dt)<=0){call(g.dialogue++);g.next=3.2;if(g.dialogue>107)g.dialogue=0}
  if(g.open>0){
   g.open=Math.max(0,g.open-dt);
   if(!g.open){g.pinned=false;g.load=1.4;g.miss++;g.focus=0;g.protected=0;g.stunned=0;g.cooldown=.65}
   return
  }
  if(g.arrow>0){
   g.arrow-=dt;
   if(g.arrow<=0){
    g.open=8;g.pinned=phase===3;g.arrow=0;bell(1060);call(g.pinned?110:108);
    if(g.pinned){stagger(8);g.ring=0;g.stone=null}else stagger(1.1)
   }
   return
  }
  if(phase===3){
   if(g.hp>1)return;
   g.protected=Math.max(0,g.protected-dt);
   if(g.threat&&!g.protected){g.focus=0;return}
   if(g.protected||distance(b,g)>4.5)g.focus+=dt;else g.focus=0;
   if(g.focus<3)return
  }else if((g.load-=dt)>0)return;
  if(!freeLine(b,g,.04)){
   g.blocked=(g.blocked||0)+dt;
   g.draw=0;b.shot=0;
   if(g.blocked>1.8){
    let to,closest=Infinity;
    for(const radius of [5.6,7.1,4.8])for(let j=0;j<20;j++){
     const t=j*pi/10,loc={x:g.x+radius*cos(t),s:g.s+radius*sin(t)},r=distance(b,loc);
     if(r<closest&&distance(arena.hollow,loc)<14&&freeLine(loc,g,.04)&&clearPoint(loc.x,loc.s,.4,obstaclesNear(loc.x,loc.s,2))){to=loc;closest=r}
    }
    if(to){g.relocated=true;g.shift={x:b.x,s:b.s,y:b.stageY||0,to,t:0,span:clamp(closest/5,.55,2.4)}}
    g.blocked=0
   }
   return
  }
  g.blocked=0;if(d>7.5&&phase===2){g.draw=0;b.shot=0;return}
  b.drawing=true;g.draw=(g.draw||0)+dt;b.shot=.68*(1-g.draw);
  if(g.draw>=1){g.arrow=.45;g.draw=0;b.drawing=false;b.shot=4.2;tone(520,.23,.08,'triangle',110)}
 }
 function tick(a,dt,contact){
  const p=player,d=distance(p,g);
  g.impactAge=Math.max(0,(g.impactAge||0)-dt);
  g.elapsed+=dt;g.speed=0;g.stunned=Math.max(0,g.stunned-dt);g.cooldown=Math.max(0,g.cooldown-dt);
  g.collapse=Math.max(0,(g.collapse||0)-dt);
  projectiles(dt,d);if(mode!=='play')return;
  arrows(dt,d);
  if(contact)hit(g,d);
  if(g.stunned||!g.hp)return;
  if(g.charge>0){
   g.charge-=dt;g.speed=11;move(g,dt*g.dx*11,dt*g.ds*11);
   const reach=distance(g,arena.hollow);
   if(reach>14){
    g.x=arena.hollow.x+(g.x-arena.hollow.x)*14/reach;g.s=arena.hollow.s+(g.s-arena.hollow.s)*14/reach;g.charge=0
   }
   if(!g.collided&&d<2.15){g.collided=true;hurt(d)}
   const j=arena.posts.findIndex((a,i)=>i<2&&!g.broken.includes(i)&&distance(g,a)<1.5);
   if(j>=0){g.broken.push(j);g.collapse=1.4;stagger(2);noise(.6,.38,352)}
   if(g.threat&&distance(g,saba)<2.45){g.focus=0;g.threat=false;g.charge=0;saba.hurt=.55;g.cooldown=1.7}
   if(g.charge<=0){g.threat=false;g.cooldown=1.1}return
  }
  if(g.wind>0){g.wind=Math.max(0,g.wind-dt);if(!g.wind)strike();return}
  if(g.cooldown>0)return;
  const danger=saba&&g.phaseNo===3&&g.turns%3===0&&!g.protected&&!g.focus;
  if(!danger&&d>4&&d<8){
   g.speed=g.phaseNo===3?4.5:3.1;face(g,p.x-g.x,p.s-g.s,dt);
   move(g,(p.x-g.x)/d*dt*g.speed,(p.s-g.s)/d*dt*g.speed);return
  }
  g.threat=danger;
  g.move=danger?'rush':d>=8?'rock':(g.phaseNo===3?['rush','stomp','sweep']:['sweep','smash','rush','sweep'])[g.turns%(g.phaseNo===3?3:4)];
  g.turns++;g.wind=moves[g.move][0]*[1.23,1,.89][opts.difficulty];
  g.mark={x:p.x,s:p.s};aimAt(danger?saba:p);tone(162,.19,.11,'triangle',310)
 }
 function draw(){
  if(!g)return;
  if(!fx){
   const ring=joint(null,'Shockwave');
   for(let j=0;j<36;j++)oval3(ring,'Dust',paint(0xe4ad71),cos(j*pi/18),0,sin(j*pi/18),.1,.12,.1,6,4);
   fx={ring,rock:oval3(joint(null,'stone'),'Stone',stone3,0,0,0,.54,.43,.51,9,6),bolt:joint(null,'Mist')};
   for(let i=0;i<7;i++)oval3(fx.bolt,'Mist',paint(0x9dfaff),0,0,i*.16,.09,.081,.17,6,4)
  }
  const show=(o,x,y,s)=>{o.position.set(x,y,-s);o.updateMatrixWorld(true);drawTree(o)};
  if(g.impactAge>0||g.stunned>0&&g.phaseNo>=2&&!g.open){
   const v=g.impactAge?1-g.impactAge/.72:clamp(1-g.stunned/1.45,0,1);
   fx.ring.scale.set(.63+v*2.1,1.38*sin(pi*v),.63+v*2.1);
   show(fx.ring,g.x,floorLevel(g.x,g.s)+.12+.25*sin(pi*v),g.s)
  }
  if(g.collapse>0){
   const age=1-g.collapse/1.4;
   for(const j of g.broken){
    const post=arena.posts[j];
    fx.ring.scale.set(.46+age*1.41,(1-age)*2.21,.46+age*1.41);
    show(fx.ring,post.x,floorLevel(post.x,post.s)+.21+.28*sin(pi*age),post.s)
   }
  }
  if(g.ring){fx.ring.scale.set(g.ring,1,g.ring);show(fx.ring,g.x,floorLevel(g.x,g.s)+.15,g.s)}
  if(g.stone){const b=g.stone,t=b.t;show(fx.rock,b.x+(b.tx-b.x)*t,floorLevel(b.tx,b.ts)+2*(1-t)+4*sin(t*pi),b.s+(b.ts-b.s)*t)}
  if(g.arrow>0){const u=g.arrow/.45,x=g.x+(saba.x-g.x)*u,s=g.s+(saba.s-g.s)*u;fx.bolt.rotation.y=saba.angle;show(fx.bolt,x,floorLevel(x,s)+1.45+(saba.stageY||0)*u,s)}
 }
 return {start,clear,hit:hitKeeper,task,hud,tick,draw}
})();
