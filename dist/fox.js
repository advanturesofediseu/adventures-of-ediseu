// Two sizes of red fox share the woodland routes with the antlered spirits.
function isForestFox(a){return a.kind===0||a.kind===2}
function foxTarget(p){
 if(!p||p.petFox||p.roof||p.s<260||p.s>620||!petReady(p))return;
 let best,range=1.95;
 for(const a of wild){
  if(!isForestFox(a))continue;
  const d=distance(a,p);
  if(d<range&&Math.abs(floorLevel(a.x,a.s)-floorLevel(p.x,p.s))<.59&&freeLine(p,a,.14)){
   best=a;range=d
  }
 }
 return best
}
function petFox(p){
 if(p.petFox)return true;
 const fox=foxTarget(p);
 if(!fox)return false;
 p.petFox={fox,time:0,stroke:0};p.bladeRest=4;
 return true
}
// Choose a reachable clearing instead of continuously pushing into a blocked
// sinusoidal target. Keep a body-length margin around trunks when turning.
function roamFox(a,d2,dt){
 const p=player,home={x:a.homeX,s:a.homeS},range=distance(a,home);
 const flee=d2<49&&range<18&&(combat||p.mounted||p.attack);
 if(flee!==a.fleeing){a.fleeing=flee;a.path=null;a.waitFox=0}
 if(a.waitFox>0&&!flee){a.waitFox-=dt;a.speed=0;return true}
 if(!a.path?.length){
  for(let k=0;k<7;k++){
   const angle=flee?Math.atan2(a.x-p.x,a.s-p.s)+(k%2?1:-1)*k*.39:
     a.phase+now*.32+2.4*k;
   const radius=flee?6:2+4.8*(.5+.5*sin(now*.61+a.phase+k));
   const center=flee?a:home;
   const q=range>16&&!flee?home:{x:center.x+sin(angle)*radius,s:center.s+cos(angle)*radius};
   const len=distance(a,q);
   if(len<1.1||Math.abs(floorLevel(q.x,q.s)-floorLevel(a.x,a.s))>len*.69)continue;
   if(freeLine(a,q,.5)){a.path=[q];break}
   if(k===3)a.path=walkRoute(a,q,.46);
   if(a.path?.length)break
  }
  if(!a.path?.length){a.waitFox=.26;a.speed=0;return true}
 }
 const goal=a.path[0],d=distance(a,goal);
 if(d<.09){
  a.path.shift();
  if(!a.path.length&&!flee)a.waitFox=.55+1.45*(.5+.5*cos(a.phase+now));
  a.speed=0;return true
 }
 const turn=steerYaw(a,Math.atan2(a.x-goal.x,goal.s-a.s),dt*(flee?8:5.6));
 const want=(flee?4.2:1.48)*clamp(d*1.8,.25,1)*Math.max(0,cos(turn));
 const step=Math.min(d,dt*(a.speed+clamp(want-a.speed,-dt*10,dt*6)));
 const ox=a.x,os=a.s;
 if(step>.00001)move(a,(goal.x-a.x)*step/d,(goal.s-a.s)*step/d);
 const actual=Math.hypot(a.x-ox,a.s-os);
 a.stall=step>.001&&actual<step*.45?(a.stall||0)+dt:0;
 if(a.stall>.24){a.path=null;a.phase+=1.7;a.stall=0}
 a.speed=actual/Math.max(dt,.0001);a.stride=(a.stride||0)+actual*(flee?5.2:7.3);
 return true
}
function foxTick(a,d2,dt){
 const p=player,state=p.petFox?.fox===a?p.petFox:null;
 a.joy=Math.max(0,(a.joy||0)-dt);
 if(!state&&(d2>4.7*4.7||combat||p.mounted||p.attack||p.eagle))return roamFox(a,d2,dt);
 a.speed=0;a.path=null;a.behavior='curious';
 const dx=a.x-p.x,ds=a.s-p.s,d=Math.hypot(dx,ds);
 steerYaw(a,Math.atan2(dx,-ds),dt*6);
 if(!state)return true;
 state.time+=dt;
 if(!petReady(p)||d>2.25||keys.KeyJ||keys.KeyK||input().some(v=>Math.abs(v)>.12)||state.time>4.4){
  delete p.petFox;return true
 }
 if(!state.stroke){
  const gap=d-.94,step=clamp(gap,-dt*1.42,dt*1.42);
  move(p,step*(d>.01?dx/d:-sin(p.angle)),step*(d>.01?ds/d:cos(p.angle)));
  face(p,dx,ds,dt);
  if(Math.abs(gap)>.045||state.time<.47)return true
 }
 state.stroke+=dt;
 if(state.stroke>.48)a.joy=3.4;
 if(state.stroke>=2.48)delete p.petFox;
 return true
}
function makeFox(a){
 const g=joint(null,'Red fox'),legs=[],ears=[],eyes=[],lashes=[],smile=[];
 const orange=paint(a.kind===2?0xcd5620:0xe77529),honey=paint(0xff9e45),cream=paint(0xffefd2),
  socks=paint(0x422921),inkBlack=paint(0x1d1514,.19),pink=paint(0xe4ab81);
 // Cross-sections from the tail end toward the nose, with a separate belly.
 function coat(parent,name,mat,rows,lo=0,hi=2*pi){
  const m=grid(parent,name,mat,12,rows.length-1,(u,v,i,j)=>{
   const [z,y,w,h]=rows[j],t=lo+(hi-lo)*u;
   return [w*sin(t),y+h*cos(t),z,u,v]
  },false,hi-lo>6.28);
  // Keep broad planes of light across the coat and mask.
  const geo=m.geometry.toNonIndexed(),smooth=geo.attributes.normal.array.slice();
  geo.computeVertexNormals();
  const n=geo.attributes.normal.array;
  for(let i=0;i<n.length;i++)n[i]=.65*n[i]+.35*smooth[i];
  geo.normalizeNormals();geo.setIndex(Array.from({length:n.length/3},(_,i)=>i));
  m.geometry.dispose();m.geometry=geo
 }
 const trunk=[[-.375,.362,.01,.045],[-.32,.344,.119,.122],[-.212,.356,.14,.158],[-.066,.359,.125,.132],[.117,.351,.137,.167],[.198,.379,.13,.161],[.247,.391,.07,.128],[.257,.412,.01,.07]];
 coat(g,'Russet coat',orange,trunk,-2.49,2.49);
 coat(g,'Pale belly',cream,trunk,2.49,2*pi-2.49);
 form(g,'Ruff',orange,[[.596,.07,.07,.197],[.492,.125,.132,.165],[.34,.12,.134,.13]],9);
 form(g,'White bib',cream,[[.55,.088,.08,.248],[.42,.119,.093,.214],[.29,.08,.077,.199],[.211,.02,.02,.161]],9);
 const head=joint(g,'Fox head',0,.535,.217);
 const face=[[-.122,.011,.016,.051],[-.069,.012,.122,.114],[.008,.012,.16,.144],[.072,.008,.14,.122],[.113,-.005,.097,.083],[.158,-.034,.064,.054],[.222,-.047,.036,.03],[.236,-.047,.012,.017]];
 coat(head,'Fox mask',orange,face,-1.67,1.67);
 coat(head,'Cream muzzle',cream,face,1.67,2*pi-1.67);
 rod(head,'Philtrum',inkBlack,[0,-.058,.239],[0,-.081,.221],.0026,.0025,5);
 oval3(head,'Nose',inkBlack,0,-.045,.232,.035,.023,.022,7,4);
 for(const sign of [-1,1]){
  form(head,'Cheek tuft',cream,[[.002,.033,.047,.037,sign*.116],[-.02,.041,.052,.03,sign*.132],[-.066,.02,.036,.038,sign*.103],[-.086,.005,.012,.035,sign*.081]],6);
  const ear=joint(head,'Ear',sign*.092,.086,-.017);
  form(ear,'Pinna',orange,[[.182,.003,.004,-.035,sign*.045],[.118,.038,.031,-.021,sign*.027],[.012,.072,.054,0],[0,.065,.04,0]],5);
  form(ear,'Dark tip',socks,[[.188,.002,.002,-.035,sign*.045],[.13,.036,.032,-.023,sign*.03]],5);
  form(ear,'Tuft',cream,[[.148,.002,.004,.005,sign*.037],[.024,.051,.02,.048]],5);
  form(ear,'Inner ear',pink,[[.116,.002,.002,.028,sign*.028],[.041,.027,.009,.063]],5);ears.push(ear);
  const eye=joint(head,'Eye',sign*.073,.025,.127);
  eye.rotation.y=sign*.51;
  oval3(eye,'Sable',inkBlack,0,0,0,.031,.021,.012,7,5);
  oval3(eye,'Reflected light',cream,-.007,.006,.012,.005,.005,.003,5,4);
  eyes.push(eye);
  const lid=joint(head,'Happy eyes',sign*.073,.025,.136);
  lid.rotation.y=sign*.52;
  for(const side of [-1,1])rod(lid,'Lid',inkBlack,[0,.009,0],[side*.026,-.003,-.004],.005,.003,5);
  lashes.push(lid);
  const lip=joint(head,'Smile',sign*.028,-.082,.197);
  rod(head,'Lip',inkBlack,[0,-.081,.221],[sign*.028,-.082,.197],.003,.004,5);
  rod(lip,'Smile',inkBlack,[0,0,0],[sign*.037,.012,-.042],.004,.0035,6);
  rod(lip,'Dimple',inkBlack,[sign*.037,.012,-.042],[sign*.056,.027,-.064],.0035,.002,5);
  smile.push(lip);
  for(const rear of [true,false]){
   const leg=joint(g,'Leg',sign*.083,.35,rear?-.235:.155);
   const knee=rear?.071:.004,heel=rear?-.057:-.014;
   form(leg,'Haunch',orange,[[.091,.023,.04],[-.014,.079,rear?.115:.082],[-.09,.065,.066,knee],[-.154,.047,.054,knee*.36+heel*.64],[-.19,.036,.042,heel]],8);
   form(leg,'Stocking',socks,[[-.19,.036,.042,heel],[-.2,.037,.045,heel],[-.306,.029,.036,heel+.008],[-.345,.036,.037,heel+.013]],8);
   oval3(leg,'Paw',socks,0,-.321,heel+.041,.042,.031,.066,8,4);
   legs.push(leg)
  }
 }
 const tail=joint(g,'Brush',0,.386,-.305);
 coat(tail,'Plume',orange,[[-.505,-.185,.084,.089],[-.41,-.174,.117,.126],[-.28,-.1,.112,.121],[-.15,-.044,.089,.084],[0,0,.041,.039]]);
 coat(tail,'Snow tip',cream,[[-.673,-.111,.002,.002],[-.605,-.166,.053,.053],[-.505,-.185,.084,.089]]);
 g.scale.setScalar(a.kind===2?.94:1.06);
 return {g,head,legs,tail,ears,smile,eyes,lashes}
}
function poseFox(a){
 const r=a.rig??=makeFox(a),t=now+a.phase,joy=seaSmooth((a.joy||0)/.75),stride=a.stride||0;
 const walk=clamp(a.speed/1.5,0,1),stroke=player.petFox?.fox===a?strokeMix(player.petFox.stroke):0;
 r.g.position.set(a.x,floorLevel(a.x,a.s)+.048*walk*Math.abs(sin(stride)),-a.s);
 const dx=-sin(a.angle)*.26,ds=cos(a.angle)*.26;
 const slope=Math.atan2(floorLevel(a.x-dx,a.s-ds)-floorLevel(a.x+dx,a.s+ds),.52);
 r.g.rotation.set(clamp(slope,-.42,.42),pi+a.angle,.026*walk*sin(stride),'YXZ');
 r.head.rotation.set(-.16*joy+.058*sin(t*2)+.083*stroke*cos(6.7*t),.14*sin(t*2.38)*(1-stroke),.115*joy);
 r.tail.rotation.set(.038+.42*joy,.14*sin(3*t)+walk*.13*sin(stride+.5)+.84*joy*sin(t*14),.056*cos(3*t));
 for(let i=0;i<2;i++){
  r.eyes[i].visible=joy<.32;r.lashes[i].visible=!r.eyes[i].visible;
  r.smile[i].rotation.x=-.32+.62*joy;
  r.ears[i].rotation.z=(i?1:-1)*(-.03-.39*joy+.058*sin(t*4+i))
 }
 r.legs.forEach((leg,i)=>leg.rotation.x=walk*.64*sin(stride+(i===0||i===3?0:pi)));
 r.g.updateMatrixWorld(true);return r
}
function strokeFox(r,state){
 const w=strokeMix(state.stroke);
 if(!w)return;
 const fox=poseFox(state.fox);
 reachForPet(r,fox.head.localToWorld(new T.Vector3(0,.15,.016+.052*cos(state.stroke*6.7))),w)
}
