// Local coordinates for the lower works. Forward on the pier is south.
const riverArt=(()=>{
 const {box,link,seal,render,lamp}=guardianArt;
 const red=paint(0xb22f21),foam=paint(0xf2ffff),pitch=paint(0x19282b),rope=paint(0xbe9860),green=paint(0x557438),verdigris=paint(0x47665e);
 const patina=ink('guards',1356,57,1439,92,.21,0xa27b40);
 const root=n=>joint(null,n),post=(g,x,z,h=1.36)=>{
  rod(g,'Wet pile',wood3,[x,-1.6,z],[x,h,z],.16,.145,8);
  for(let i=0;i<3;i++)rod(g,'Bound hemp',rope,[x,h-.15-i*.055,z],[x,h-.11-i*.055,z],.163,.163,9)
 };
 function boots(g,x,y,z,two){
  for(let i=0;i<(two?2:1);i++){
   const u=x+i*.23;rod(g,'Boot',leather,[u,y+.05,z],[u,y+.33,z],.087,.11,8);
   oval3(g,'Toe',leather,u,y+.061,z+.085,.1,.066,.18,9,5);
   for(let k=0;k<4;k++)box(g,green,u-.04+k*.023,y+.25,z+.104,.011,.027,.011)
  }
 }
 // Bake the rigid pieces in each joint's own space. The parent remains
 // live for animation, including the individual floorboards during a wave.
 function consolidate(node,moving=[]){
  const local=root(node.name);
  for(const child of node.children.slice())if(!moving.includes(child))local.add(child);
  if(local.children.length)node.add(bakeScenery(local))
 }
 function works(){
  const o=root('The lower works'),rows=[],floats=[],rails=[],gate=joint(o,'Service gate',-1.6,0,-6),wheel=joint(o,'Winch',0,.84,-4),grate=joint(o,'Grating',0,0,0);
  for(let j=0;j<34;j++){
   const z=-6.82+j*.382,mid=Math.abs(z)<2.39,l=mid?3.5:11;
   const row=joint(o,'Floor',0,0,z);rows.push(row);
   for(const side of mid?[-1,1]:[0]){
    const x=side*3.75;box(row,j%4?wood3:oak,x,-.093,0,l,.18,.371);
    for(const d of [-1,1])box(row,j%3===0?foam:steel,d*4.21,.003,0,.083,.016,.083)
   }
  }
  for(let i=0;i<12;i++)box(grate,blackIron,-1.86+i*.34,-.065,0,.159,.11,5.12);
  for(let i=-2;i<=2;i++)box(grate,steel,0,-.047,i,4,.066,.088);
  for(const d of [-1,1]){
   const f=joint(o,'Red cork',4.2*d,.69,-1.08);floats.push(f);
   oval3(f,'Buoy',red,0,0,0,.31,.46,.31,10,7);box(f,rope,0,0,0,.64,.095,.57);
   for(let n=-2;n<=2;n++)post(o,d*5.25,n*2.7);
   const rail=joint(o,'Rail',d*5.25,.98,.8);rails.push(rail);box(rail,oak,0,0,0,.16,.17,7.1);
   for(const z of [-6.1,5.3])lamp(o,d*5.18,1.68,z);
   form(joint(o,'Capstan',d*3.64,0,-3.67),'Drum',wood3,[[1.15,.55,.55],[.99,.55,.55],[.89,.36,.36],[.2,.36,.36],[.13,.6,.6],[0,.62,.62]],12);
   for(let j=0;j<5;j++)rod(o,'Hemp',rope,[d*3.64,.3+j*.1,-3.67],[d*3.64,.39+j*.1,-3.67],.4,.4,12);
   box(o,oak,d*.63,.46,-4,.18,.96,.2);
   post(o,d*1.6,-6);
   for(let j=0;j<6;j++)rod(o,'Side steps',wood3,[d*3.8,j*.09,-4.76-j*.29],[d*5,j*.09,-4.76-j*.29],.16)
  }
  // The upper maintenance beam carries Saba across the working floor.
  for(let j=0;j<3;j++)box(o,j===1?oak:wood3,0,2.22,-6+j*.3,10.86,.18,.297);
  for(const d of [-1,1]){
   box(o,oak,d*5.13,1.07,-5.7,.26,2.16,.24);
   rod(o,'Brace',wood3,[d*5.13,1.39,-5.7],[d*4.4,2.16,-5.7],.088)
  }
  for(let j=0;j<8;j++)box(gate,wood3,j*.4,.55,0,.15,1.06,.14);
  box(gate,blackIron,1.5,.6,0,3.1,.097,.16);link(gate,1.5,.55,.12,.21,gold);
  rod(wheel,'Axle',steel,[-.9,0,0],[.9,0,0],.15);
  for(let i=0;i<12;i++){
   const a=i*pi/6,b=a+pi/6;
   rod(wheel,'Rim',bronze,[.76,.66*cos(a),.66*sin(a)],[.76,.66*cos(b),.66*sin(b)],.068);
   if(i%2===0)rod(wheel,'Spoke',wood3,[.76,0,0],[.76,.61*cos(a),.61*sin(a)],.044)
  }
  rod(wheel,'Long handle',oak,[-.76,0,0],[-.76,.73,.42],.062);rod(wheel,'Short handle',gold,[.78,.66,0],[1.15,.66,0],.058);
  const moving=[gate,wheel,grate,...rows,...floats,...rails];
  consolidate(o,moving);
  for(const node of moving)consolidate(node);
  return {o,gate,wheel,grate,rows,floats,rails}
 }
 function monster(){
  const o=root('Drowned Bell'),coat=joint(o,'Empty coat',0,1.28,0),bell=joint(coat,'Casting'),arms=[],tongue=joint(bell,'Iron tongue',0,.24,0);
  form(bell,'Old bronze',patina,[[.91,.19,.19],[.83,.49,.49],[.66,.65,.65],[.32,.67,.67],[-.29,.87,.87],[-.42,1.01,1.01],[-.51,1.04,1.04],[-.55,.89,.89]],26);
  for(const [y,r] of [[.68,.66],[.31,.7],[-.29,.897],[-.47,1.06]]){
   rod(bell,'Band',y<0?verdigris:gold,[0,y,0],[0,y+.044,0],r,r,26)
  }
  for(let j=0;j<18;j++){
   const a=j*pi/9,x=sin(a),z=cos(a);
   rod(bell,'Verdigris',j%3?verdigris:patina,[x*.678,.27,z*.678],[x*.877,-.318,z*.877],.032,.013,5);
   oval3(bell,'Stud',gold,x*.689,.13,z*.689,.048,.048,.048,6,4)
  }
  rod(bell,'Mouth',pitch,[0,-.544,0],[0,-.558,0],.89,.89,24);
  rod(tongue,'Hinge',steel,[0,0,0],[0,-1.14,0],.098,.126);
  oval3(tongue,'Weight',blackIron,0,-1.14,0,.227,.268,.23,9,5);
  for(let j=-3;j<=3;j++){
   const x=j*.23;
   rod(coat,'Torn cloak',pitch,[x,.98,.36],[x*1.42,-1.1-.25*cos(j*7),.66],.22,.11);
   link(coat,x,.53-.25*cos(j*.5),-.677+.19*x*x,.131,j%2?blackIron:steel).rotation.z=pi*.39
  }
  form(joint(coat,'Collar',0,.95,0),'Warden',pitch,[[.41,.35,.29],[.28,.47,.42],[.08,.82,.45],[-.18,1.13,.53]],12);
  oval3(coat,'Hollow',blackIron,0,1.36,0,.34,.052,.27);
  link(coat,0,1.04,-.46,.136,gold);
  for(const d of [-1,1]){
   const arm=joint(coat,'Shoulder',d*.81,.91,0),fore=joint(arm,'Elbow',d*.86,-.74,-.3),hand=joint(fore,'Iron hand',d*.26,-.93,-.53);
   arms.push({arm,fore,hand,d});
   rod(arm,'Sleeve',pitch,[0,0,0],[d*.86,-.74,-.3],.38,.221,9);
   rod(fore,'Gauntlet',steel,[0,0,0],[d*.26,-.93,-.53],.22,.15,8);
   for(let i=0;i<5;i++)link(arm,d*i*.18,.12-i*.168,-.3-i*.068,.132).rotation.z=d*.86;
   oval3(hand,'Palm',blackIron,0,0,0,.25,.246,.14,8,5);
   for(let j=-2;j<=2;j++){
    let x=j*.106;rod(hand,'Digit',steel,[x,0,0],[x*1.32,-.37,-.12],.07,.052);
    rod(hand,'Tip',blackIron,[x*1.32,-.37,-.12],[x*1.45,-.43,-.29],.061,.013)
   }
  }
  consolidate(coat,[bell,...arms.map(a=>a.arm)]);
  consolidate(bell,[tongue]);consolidate(tongue);
  for(const {arm,fore,hand} of arms){
   consolidate(arm,[fore]);consolidate(fore,[hand]);consolidate(hand)
  }
  return {o,coat,bell,tongue,arms}
 }
 function pose(b,t,lift=1,strike=0,kneel=0){
  b.coat.position.y=1.3-2.63*(1-lift)-.49*kneel+.05*sin(t*2.4);
  b.coat.rotation.z=.27*(1-lift)+.047*sin(t*2);
  b.bell.rotation.x=.46+.48*kneel+.13*sin(2*t);
  b.tongue.rotation.x=.57+.57*sin(t*3);
  for(const {d,arm,fore,hand} of b.arms){
   arm.rotation.z=d*(.12+.25*sin(t*1.61+d)+strike*1.24);
   fore.rotation.x=.27+.24*sin(t*2+d)+strike*.57;
   hand.rotation.y=sin(t)*.37*d
  }
 }
 function line(){
  const o=root('Towing lines'),beads=[];
  rod(o,'Loaded',pitch,[-2.48,.42,0],[2.48,.82,0],.063);
  for(let j=0;j<12;j++){
   const p=k=>[-2.48+4.96*k/12,.83-.42*sin(k*pi/12)-.22*k/12,.33];
   rod(o,'Loose',rope,p(j),p(j+1),.043);beads.push(oval3(o,'Mist',foam,0,0,0,.067,.108,.066,6,4))
  }
  const strand=joint(o,'White strand');
  rod(strand,'Condensation',foam,[-2.48,.42,0],[2.48,.82,0],.072,.072);
  consolidate(o,[...beads,strand]);return {o,beads,strand}
 }
 function stitch(l,t,on){
  l.strand.visible=!!on;l.strand.position.y=on?.019*sin(t*29):0;
  l.beads.forEach((b,i)=>{
   b.visible=on;const x=i*.42-2.32;
   b.position.set(x,.62+x*.081+(.71*t+i*.19)%1-.34,-.065)
  })
 }
 function place(o,x,y,s){o.position.set(x,y,-s);render(o)}
 function field(c,p,r,g,dt){
  const prop=(k,a,build)=>{if(!near(a))return;const o=c[k]??=root(k);if(!o.children.length){build(o);consolidate(o)}place(o,a.x,floorLevel(a.x,a.s),a.s)};
  const near=a=>distance(a,player)<(touch?30:49);
  prop('Mint',p.mint,o=>{
   for(let i=-7;i<=7;i++)rod(o,'Leaf',green,[.47,2.09,-.56],[.47+i*.029,1.68+sin(i)*.073,-.4],.014,.052,5);
   box(o,rope,.47,2,-.53,.16,.057,.12)
  });
  if(r.told)prop('Shoes'+r.boot,p.mint,o=>boots(o,.42,.03,.26,r.boot===2));
  if(!r.boot)prop('Creel',p.net,o=>{
   for(let j=0;j<16;j++)rod(o,'Willow',rope,[.55+.26*sin(j*pi/8),0,.24+.26*cos(j*pi/8)],[.55+.32*sin(j*pi/8),.43,.24+.32*cos(j*pi/8)],.016);
   boots(o,.5,.24,.31,false)
  });
  prop('Shutters',p.smith,o=>{
   for(const d of [-1,1])for(let j=0;j<4;j++)box(o,red,d*(.89+.13*j),1.44,-.69,.122,1.27,.13)
  });
  if(!near(p.rope))return;
  if(!g&&r.step!=='ferry'&&near(p.ferry)){
   const f=c.ferryWoman??=RiverfolkRig.citizen(3,'porter');RiverfolkRig.animate(f,now,0,0,0,'idle');
   f.root.rotation.y=1.7;place(f.root,p.ferry.x-.51,9,p.ferry.s+.77)
  }
  const w=c.works??=works();
  w.gate.rotation.y=r.gate?1.56:0;w.wheel.rotation.x=r.open&&!r.lock?1.8:0;
  w.grate.rotation.x=r.silent?1.57:r.open&&!r.lock?1.19:0;
  w.grate.position.y=r.silent?2.61:r.open&&!r.lock?2.4:0;w.grate.position.z=r.silent?4.9:0;
  w.floats.forEach((f,i)=>{f.visible=!r.evacuated;f.position.y=(r.floats&(1<<i)?1.69:.72)+.05*sin(now*2+i)});
  w.rails[1].rotation.x=g?.rail||r.silent?.92:0;
  const wave=g?.hp===2&&!g.mist?(g.clock-1.1)*4.7:-10;
  for(const row of w.rows)row.position.y=.27*Math.max(0,1-Math.abs(row.position.z-2+wave+.85)*1.6);
  place(w.o,p.rope.x,9,p.rope.s);
  if(r.silent)prop('Empty coat',p.copper,o=>{
   for(let j=-2;j<=2;j++)box(o,pitch,j*.181,.036,.11,.19,.067,1.21+.071*cos(7*j));
   for(const d of [-1,1])box(o,pitch,d*.63,.046,-.22,.62,.076,.23).rotation.y=d*.42
  });
  if(r.silent&&!r.copper)prop('Map',p.copper,o=>{
   box(o,bronze,0,.093,.58,.56,.045,.32);
   for(let j=0;j<9;j++)box(o,pitch,-.19+j*.05,.118,.57+.047*sin(j),.023,.013,.043)
  });
  if(g?.shot>0&&saba){
   const a=c.arrow??=root('Mist shaft'),k=1-g.shot/.34;
   if(!a.children.length)rod(a,'Shaft',foam,[0,0,0],[0,0,.73],.032,.013);
   a.rotation.y=-g.side*.59;place(a,saba.x+(p.rope.x-saba.x)*k,12.97-3.31*k,saba.s+(p.rope.s-saba.s)*k)
  }
  if(g||r.cut&&!r.silent){
   const b=c.boss??=monster();pose(b,now,g?1:.48,g&&!g.mist?Math.max(0,1-Math.abs(1.3-g.clock)):.05,g?.hp===1?1:0);
   if(g?.pinned)b.tongue.rotation.x=1.15;
   if(g&&g.hp<4){
    const dropped=b.arms[0];dropped.arm.rotation.z=.65;dropped.fore.rotation.x=.32
   }
   place(b.o,p.bell.x,9,p.bell.s)
  }
  if(r.open&&!r.cut||g){
   const l=c.tow??=line();stitch(l,now,g?g.mist:r.mist);
   l.o.rotation.y=g&&!g.mist?g.side*clamp(1.87-g.clock,0,1):0;
   place(l.o,p.rope.x,9,p.rope.s)
  }
  // The white water appears on the same clock and centre as the damage test.
  if(g?.hp===2&&!g.mist&&g.clock<1.1){
   const o=c.ripples??=root('Tidal draw');
   if(!o.children.length){
    for(let j=0;j<24;j++){
     const a=j*pi/12;
     rod(o,'Water',foam,[sin(a),0,cos(a)],[sin(a+.19),0,cos(a+.19)],.025,.009,4)
    }
    consolidate(o)
   }
   const radius=2.14-1.7*g.clock;
   o.scale.set(radius,1,radius);place(o,p.bell.x,9.18,p.bell.s)
  }
  if(wave>0&&wave<11){
   const o=c.wave??=root('Crest');
   if(!o.children.length){for(let i=0;i<40;i++){
    const a=i*pi/20,b=a+pi/20;
    rod(o,'Foam',foam,[sin(a),0,cos(a)],[sin(b),0,cos(b)],.022)
   }
   consolidate(o)}
   o.scale.set(wave,3,wave);place(o,p.bell.x,9.24,p.bell.s)
  }
 }
 function oven(o){
  const fire=paint(0xe77635);
  for(let j=0;j<3;j++)rod(o,'Stone hearth',stone3,[0,.14*j,0],[0,.14*j+.14,0],.68-j*.02,.66-j*.02,12);
  oval3(o,'Shared bread oven',stone3,0,.39,0,.63,.59,.61,14,7);
  rod(o,'Blackened vent',stone3,[0,.74,-.17],[0,1.63,-.17],.23,.164,8);
  oval3(o,'Soot',pitch,0,.43,.54,.36,.275,.094);
  box(o,wood3,0,.19,.65,.79,.082,.33);
  for(let j=-2;j<=2;j++)rod(o,'Coal',fire,[j*.097,.28,.63],[j*.07,.4+.083*cos(j*3),.62],.066,.01,6);
  for(let j=0;j<4;j++)oval3(o,'Queue token',stone3,-.29+j*.18,.26,.73,.058,.04,.04)
 }
 function cart(o){
  box(o,wood3,0,.37,0,1.43,.21,.67);
  for(const d of [-1,1]){
   rod(o,'Wheel',oak,[0,.26,d*.37],[0,.26,d*.46],.26,.26,12);
   rod(o,'Handle',wood3,[-1.56,.53,d*.27],[.65,.37,d*.27],.046)
  }
  rod(o,'Tongue',blackIron,[-.58,.58,0],[.59,.58,0],.094);
  oval3(o,'Clapper',bronze,.4,.61,0,.17,.15,.15)
 }
 function toy(o){
  oval3(o,'Chestnut hull',oak,0,.075,0,.27,.08,.114);
  rod(o,'Mast',wood3,[0,.084,0],[0,.486,0],.018,.012,5);
  for(let j=0;j<5;j++)box(o,paint(0xc6d3c4),.096-.016*j,.19+j*.047,0,.184-j*.032,.047,.026)
 }
 function village(c,r,done,phase){
  const blue=paint(0x417aa2),clay=paint(0x924f38),flax=paint(0xae9a70);
  function object(key,x,s,build,dy=0,water=false){
   const a=1220+x,b=512+s;
   if(Math.hypot(player.x-a,player.s-b)>(touch?22:34))return;
   let o=c[key];
   if(!o){o=root(key);build(o);consolidate(o);c[key]=o}
   place(o,a,(water?8.32:floorLevel(a,b))+dy,b)
  }
  object('One hearth',.95,12.54,oven);
  object('Cooking pots',1.07,11.8,o=>{
   for(let i=0;i<3;i++){
    oval3(o,'Patchwork pot',i===1?blue:clay,0,.19,i*.52,.23,.195,.23);
    rod(o,'Lid',wood3,[0,.362,i*.52],[0,.4,i*.52],.21)
   }
  });
  if(!r.copper&&r.silent||r.copper&&!r.sword&&!done(r,7))object('Cart',-5.17,-18.7,cart);
  if(!r.pin)return;
  const skiff=(o)=>{
   for(const d of [-1,1])box(o,wood3,0,.29,d*.71,4.12,.52,.101);
   for(let j=-6;j<=6;j++)box(o,j%2?oak:wood3,j*.314,.12,0,.301,.139,1.411)
  };
  object('Freight',-31.86,-20.82,skiff,.025*sin(now),true);
  if(!phase(r,5))object('Stored wood',-32,-20.82,o=>{
   for(let j=0;j<12;j++)rod(o,'Split log',j%3?wood3:oak,[-1.51,.3+.182*(j>>2),-.37+.21*(j%4)],[1.31,.3+.182*(j>>2),-.37+.21*(j%4)],.104)
  },.025*sin(now),true);
  if(done(r,0))object('Nursery trap',-17.41,10.75,o=>{
   for(let k=0;k<17;k++)rod(o,'Wicker',rope,[.08*k,0,0],[.08*k,.43,.13*sin(k)],.03,.024,5)
  },-.04,true);
  if(done(r,1))object('Bowls',-6.82,28.24,o=>{
   for(let k=0;k<3;k++)rod(o,'Empty bowl',clay,[k*.54,.01,0],[k*.54,.18,0],.108,.21,7);
   for(let k=-4;k<=4;k++)box(o,wood3,k*.494,2.29,.17,.484,.104,1.43).rotation.x=.41
  });
  if(done(r,2))object('Place at the oven',-.95,11.65,o=>{
   box(o,oak,0,.44,0,.41,.075,.41);
   for(const j of [-1,1])box(o,wood3,j*.171,.212,0,.05,.424,.39);
   rod(o,'Bowl',clay,[0,.49,0],[0,.61,0],.091,.165,9)
  });
  if(done(r,3))object('Dispatch',r.reader==='elders'?-41.4:-32,r.reader==='elders'?37:-14,o=>{
   box(o,wood3,0,.65,0,.17,1.3,.139);
   box(o,flax,0,1,.079,.38,.46,.015);
   for(let i=0;i<7;i++)box(o,blackIron,0,1.115-i*.047,.089,.24-.09*sin(i),.017,.012);
   box(o,red,.113,.831,.097,.066,.061,.02)
  });
  if(phase(r,4))for(let i=1;i<=3;i++){
   const a=riverTales.paths[4][i].p;
   if(i===3&&done(r,4)||!done(r,4)&&phase(r,4)===i)object('Blue pennant'+i,a.x-1220,a.s-512,o=>{
    box(o,oak,0,.64,0,.053,1.28,.05);
    for(let k=0;k<5;k++)box(o,blue,.032+k*.065,1.076,.055*sin(k),.072,.244-k*.037,.043)
   })
  }
  if(phase(r,4)===3||done(r,4)&&r.silent)object('Boat',done(r,4)?-25+sin(now*.47): -8,done(r,4)?15:-3.12,toy,.019*sin(3*now),true);
  if(r.silent){
   object('Broken bell drawing',-14.67,-2.88,o=>{
    for(let i=-1;i<=1;i+=2)rod(o,'Chalk',foam,[0,.63,0],[.157*i,.328,0],.017);
    box(o,foam,0,.33,0,.36,.03,.035);box(o,foam,0,.464,.02,.025,.608,.03).rotation.z=-.79
   });
   for(let i=0;i<6;i++)object('Shoal',-10+.48*sin(now+i),-30.1-((now+i)%6),o=>oval3(o,'Fry',steel,0,0,0,.042,.037,.116,5,3),.011,true)
  }
  if(r.visits?.[7])for(const x of [-31,-36])object('Spring harvest'+x,x,-2.69,o=>{
   for(let j=0;j<9;j++)oval3(o,'Apple',j%2?red:green,(j-4)*.195,1.07,.044*cos(j),.1,.11,.089,6,3)
  })
 }
 return {field,works,monster,pose,line,stitch,boots,village,oven,toy,cart}
})();
