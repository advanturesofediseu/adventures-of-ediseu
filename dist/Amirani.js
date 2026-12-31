// The GLB is sculpted in the seated pose. Build one joint palette in its own
// coordinate system, shared by the hardware and software cast renderers.
const amiraniStage=(()=>{
 const ramp=(a,b,x)=>seaSmooth(clamp((x-a)/(b-a),0,1));
 const vec=(x,y,z)=>new T.Vector3(x,y,z);
 function bind(g,get,source){
  const bones=[],chunks=[],root=joint(null,'Amirani'),sides=[];
  function bone(parent,name,x=0,y=0,z=0){
   const p=vec(x,y,z),n=joint(parent,name);
   n.position.copy(p);if(parent)n.position.sub(parent.rest);
   n.rest=p;n.slot=bones.length;bones.push(n);return n
  }
  const fixed=bone(null,'Rock'),hip=bone(fixed,'Pelvis',0,.621,.007),
    chest=bone(hip,'Ribs',0,.812,0),neck=bone(chest,'Head',0,1.315,-.035),
    lids=bone(neck,'Blink',0,1.436,.056),jaw=bone(neck,'Jaw',0,1.371,.029),hair=bone(neck,'Hair',0,1.434,-.084),
    hem=bone(chest,'Mantle',0,1.124,-.136),iron=bone(fixed,'Chain sag',0,1,0);
  for(const s of [-1,1]){
   const thigh=bone(hip,'Thigh',s*.103,.621,.007),
    knee=bone(thigh,'Knee',s*.224,s<0?.549:.583,s<0?.491:.437),
    foot=bone(knee,'Foot',s*.285,.125,s<0?.709:.406),
    arm=bone(chest,'Shoulder',s*.233,1.148,-.024),
    elbow=bone(arm,'Elbow',s*.451,.947,-.036),
    hand=bone(elbow,'Wrist',s*(s<0?.66:.612),s<0?.773:.742,s<0?.05:.005),
    flap=bone(hip,'Tunic',s*.095,.774,.143);
   sides.push({s,thigh,knee,foot,arm,elbow,hand,flap})
  }
  fixed.updateMatrixWorld(true);
  for(const n of bones){n.bind=n.matrixWorld.clone().invert();n.base=n.position.clone()}
  const groups=g.nodes.map(n=>joint(null,n.name));
  g.nodes.forEach((n,i)=>{
   if(n.translation)groups[i].position.fromArray(n.translation);
   if(n.rotation)groups[i].quaternion.fromArray(n.rotation);
   if(n.scale)groups[i].scale.fromArray(n.scale);
   for(const c of n.children||[])groups[i].add(groups[c])
  });
  groups[g.scenes[g.scene||0].nodes[0]].updateMatrixWorld(true);
  g.nodes.forEach((n,id)=>{
   if(n.mesh==null)return;
   const part=parseInt(n.name,10);
   for(const p of g.meshes[n.mesh].primitives){
    const a=p.attributes,mat=g.materials[p.material],base=mat.pbrMetallicRoughness;
    const map=source(g.textures[base.baseColorTexture.index].source);
    const pos=get(a.POSITION).slice(),nor=get(a.NORMAL).slice(),uv=get(a.TEXCOORD_0).slice();
    const j=new Uint8Array(pos.length/3*4),w=new Float32Array(j.length),scratch=vec(0,0,0);
    const mat4=groups[id].matrixWorld;
    for(let k=0,b=0;k<pos.length;k+=3,b+=4){
     scratch.fromArray(pos,k).applyMatrix4(mat4).toArray(pos,k);
     scratch.fromArray(nor,k).transformDirection(mat4).toArray(nor,k);
     const x=pos[k],y=pos[k+1],z=pos[k+2],r=Math.abs(x);
     const {thigh,knee,foot,arm,elbow,hand,flap}=sides[+(x>=0)];
     const blend=(lo,hi=lo,f=0)=>{j[b]=lo.slot;w[b]=1-f;j[b+1]=hi.slot;w[b+1]=f};
     switch(part){
      case 1:
       if(n.name.endsWith(' - face')&&z>.024&&Math.abs(y-1.436)<.021&&r<.062){
        const lid=ramp(.021,.006,Math.abs(y-1.436))*ramp(.062,.046,r)*ramp(.008,.021,r);
        blend(neck,lids,lid)
       }else if(/mane|silver/i.test(n.name)&&z<-.04)blend(neck,hair,ramp(-.04,-.14,z)*ramp(1.48,1.31,y));
       else blend(neck,jaw,ramp(1.367,1.349,y)*ramp(.006,.072,z));
       break;
      case 2:case 3:
       if(part===3&&y<.80&&z>.14)blend(hip,flap,ramp(.14,.198,z));
       else if(y>1.237)blend(chest,neck,.48*ramp(1.237,1.388,y));
       else blend(hip,chest,ramp(.78,1.016,y));
       break;
      case 4:blend(chest,hem,ramp(1.1,.46,y)*ramp(.01,-.13,z));break;
      case 5:blend(hip);break;
      case 6:
       if(r<.284)blend(chest,arm,ramp(.175,.284,r));
       else if(r<.55)blend(arm,elbow,ramp(.365,.54,r));
       else blend(elbow,hand,ramp(.55,.645,r));
       break;
      case 7:blend(elbow);break;
      case 8:
       if(z<.19)blend(hip,thigh,ramp(-.1,.19,z));
       else blend(thigh,knee,ramp(.11,-.105,y-knee.rest.y-(z-knee.rest.z)*.68));
       break;
      case 9:blend(knee,foot,ramp(.192,.101,y));break;
      case 10:
       if(x<-.43&&y<.91)blend(iron,elbow,ramp(.43,.625,r));
       else blend(iron,chest,ramp(-.04,.16,z)*ramp(.45,.18,r));
       break;
      case 11:blend(fixed,elbow,ramp(-.222,.032,z));break;
      case 12:blend(fixed,iron,ramp(.81,.51,y));break;
      default:blend(fixed)
     }
    }
    const info={source:map,tint:0xffffff,shine:base.metallicFactor>.5?.78:.055};
    const chunk={info,pos,nor,uv,idx:get(p.indices).slice(),j,w,name:n.name,part};
    // Keep whole triangles with their own shackle for the three hammer cues.
    if(part===7||part===11){
     for(const s of [-1,1]){
      const idx=[];
      for(let k=0;k<chunk.idx.length;k+=3)if(s*pos[3*chunk.idx[k]]>0)idx.push(chunk.idx[k],chunk.idx[k+1],chunk.idx[k+2]);
      chunks.push({...chunk,idx:new chunk.idx.constructor(idx),side:s})
     }
    }else chunks.push(chunk)
   }
  });
  const m={key:'Amirani',root,bones,chunks,tiers:[],palette:new Float32Array(16*bones.length),fixed,hip,chest,neck,lids,jaw,hair,hem,iron,sides};
  m.parts=castTier(m,0);
  m.parts.forEach(({o},k)=>{
   o.userData.section=chunks[k].part;
   if(chunks[k].part>=13)delete o.geometry.userData.skeleton;
   root.add(o)
  });
  return m
 }
 function pose(m,a){
  const {i,u}=a,t=a.total,opening=i===0,village=i>=1&&i<=3,judgment=i>=4&&i<=8,
   seat=opening||i>=9?1:i===8?ramp(.29,.94,u):0,
   bow=i===3?ramp(0,.36,u):0,walk=i===2?sin(pi*u)**.5:0,phase=6*pi*u,
   speech=[5,7,165,166].includes(i)?a.mouth:0;
  const {fixed,hip,chest,neck,lids,jaw,hair,hem,iron,root,sides}=m;
  const breathing=sin(2.46*t+.35*sin(t*.93)),wind=sin(t*3.71)+.41*cos(t*6.11);
  const effort=sin(pi*u)**2;
  const pull=opening?ramp(.16,.39,u)*(1-ramp(.42,.68,u)):i===165?sin(pi*u):
   i===9?.48*effort:i===166?.39*effort:0;
  let recoil=0,rattle=0;
  if(i===9)for(let n=0;n<3;n++){
   const age=(u*3.8-.57-n)*a.duration/3.8;
   if(age>=0){recoil+=Math.exp(-age*3.6)*sin(10*age);rattle+=Math.exp(-age*3.1)*sin(25*age)}
  }
  const accent=sin(pi*u),answer=i===7?accent:0;
  const look=opening?-.41+.65*ramp(.19,.86,u):village?-.17:judgment?[-.45,-.36,.57,.51,.17][i-4]*ramp(0,.56,u):i===9?.21*cos(u*3*pi):-.38;
  const lift=opening?.37-.53*ramp(.19,.81,u):village?.19+.17*bow:judgment?-.05+.29*seat:i===9?.28-.12*u:.18;
  const move=i===2?u:i===3?1:0;
  root.position.set(village?2.15-1.15*move:0,village?0:1.089,village?-2.4+1.99*move:-2.22);
  root.rotation.y=village?-.51-.72*move:-.15;
  root.scale.setScalar(village?1.43:1.56);
  chest.rotation.set(.016+.018*breathing+.105*pull-.12*recoil+.28*bow+.054*answer,
     .057*look+.052*walk*sin(phase),.02*sin(t*.94)+.049*recoil);
  chest.scale.y=1+.016*breathing+.019*pull;
  chest.scale.x=1+.024*pull+.008*breathing;
  iron.rotation.z=.031*pull*sin(15*t)+.032*rattle;
  iron.rotation.x=.026*rattle+.022*pull*sin(11*t);
  iron.position.x=.014*sin(12*t)*pull;
  neck.rotation.set(lift-.085*accent-.125*answer+.068*speech+.27*recoil+.025*cos(1.63*t),look+.036*sin(1.8*t),-.078*pull+.025*sin(t*1.28));
  const blink=Math.min(Math.abs(t%4.8-1.63),Math.abs(t%7.3-5.07));
  lids.scale.y=1-.93*ramp(.094,.014,blink);
  jaw.rotation.x=.151*speech+.05*pull+.074*Math.max(recoil,0);
  jaw.position.y=jaw.base.y-.0055*speech;
  hair.rotation.set(.066*wind,.089*wind,.042*sin(4.07*t));
  hem.rotation.set(.035*wind,.062*wind,.031*sin(t*2.1));
  iron.position.y=.017*pull+.024*rattle+.003*breathing;
  iron.position.z=.021*pull+.009*rattle;
  hip.position.copy(hip.base);
  if(!village)hip.position.z+=.47*(1-seat);
  for(const {s,arm,elbow,hand,thigh,knee,foot,flap} of sides){
   const step=s*walk*sin(phase),swing=Math.max(0,-s*cos(phase))*walk;
   const stride=.21*step,shinBend=.32*swing;
   const thighAngle=(s<0?1.42:1.477)-stride-(s<0?1.56:.06)*bow;
   const shinAngle=(s<0?.472:-.067)+shinBend-stride+(s<0?.68:1.81)*bow;
   thigh.rotation.x=thighAngle*(1-seat);
   knee.rotation.x=(shinAngle-thighAngle)*(1-seat);
   foot.rotation.x=-shinAngle*(1-seat)+.085*swing+(s>0?1.32*bow:0);
   flap.rotation.x=.99*(1-seat)-.72*bow-.13*step;
   const carry=village&&s===1,reach=carry?.92+.34*bow:0;
   arm.rotation.set(-.29*step-.25*reach,s*(-.09*(1-seat)+.029*pull),-s*(.62*(1-seat)-.075*pull+.098*recoil-.16*reach));
   elbow.rotation.set(-.12*(1-seat)-.83*reach-.39*answer*(1-seat)-.074*pull,
       -s*(.14*(1-seat)+.49*reach),s*(.048*pull+.068*rattle));
   hand.rotation.z=s*(.07*pull+.083*rattle);
  }
  // Keep the supporting sole on the ground as the hip rises from the rock.
  fixed.updateMatrixWorld(true);
  const sole=Math.min(...sides.map(({foot,s})=>{
   const z=foot.matrixWorld.elements;
   return z[13]-.125*z[5]-(s>0?.20:.19)*Math.max(0,-z[9])
  }));
  hip.position.y-=sole;
  fixed.updateMatrixWorld(true);root.updateMatrixWorld(true);
  for(const n of m.bones)castMatrix.multiplyMatrices(n.matrixWorld,n.bind).toArray(m.palette,n.slot*16);
  const seals=i===9?clamp(Math.floor(u*3.8-.57)+1,0,3):seat===1&&!judgment?3:0;
  for(let k=0;k<m.parts.length;k++){
   const {part,side}=m.chunks[k],p=m.parts[k];
   p.o.visible=part>=13?!village:part===7||part===11?seals>=(side<0?1:2):part===10||part===12?seals===3:true;
   if(!gpu&&p.o.visible&&part<13)softwareSkin(p,m.palette)
  }
  return seals
 }
 function point(m,n,x=0,y=0,z=0){
  return vec(x,y,z).applyMatrix4(n.matrixWorld).applyMatrix4(m.root.matrixWorld)
 }
 function draw(a){
  const m=castModels.Amirani,seals=pose(m,a);
  drawTree(m.root,true,0);
  return {seals,hand:point(m,m.sides[1].hand,.044,-.038,.014),
   hits:[...m.sides.map(({hand})=>point(m,hand,0,.042,.054)),point(m,m.chest,0,.143,.185)]}
 }
 return {bind,pose,draw}
})();

// The brothers have standing bind poses, independent of Amirani's seated rig.
// Skin in local space so the same pose works in a room, on the ledge and on horseback.
const brotherStage=(()=>{
 function setup(m){
  const bones=Object.fromEntries(m.bones.map(({node})=>[node.name,node]));
  const stage=joint(null,m.key),parts=castTier(m,0);
  for(const {o} of parts)stage.add(o);
  const props=joint(stage,'Story props'),gear=joint(props,'Travelling pack');
  const toy=guardianArt.sword(gear);toy.position.set(.08,.08,-.49);toy.rotation.z=.37;
  const pack=joint(gear,'Pack',0,.136,-.361);
  form(pack,'Hide',leather,[[.318,.169,.076],[.26,.242,.13],[-.217,.239,.124],[-.283,.209,.096]],14);
  rod(pack,'Bedroll',cloth,[-.28,.292,0],[.28,.292,0],.098,.098,14);
  for(const d of [-1,1]){
   guardianArt.box(pack,boot,.128*d,.028,-.125,.044,.517,.033);
   rod(pack,'Strap',boot,[d*.13,.292,0],[d*.17,.292,0],.102,.102,12);
   guardianArt.box(pack,bronze,d*.128,.086,-.148,.063,.065,.01)
  }
  const arms=['Hand.R','Hand.L'].map(id=>{
   const pivot=joint(stage,'Glove socket'),hand=joint(pivot,'Palm');
   pivot.matrixAutoUpdate=false;
   hand.scale.set(1.46,1.21,1.19);
   return {pivot,hand,id}
  });
  guardianArt.familyHands({arms},m.key);
  const sword=guardianArt.sword(arms[1].hand);
  sword.position.set(-.025,-.078,0);sword.rotation.set(pi/2,0,0);
  props.matrixAutoUpdate=false;
  return {bones,stage,parts,props,arms,sword}
 }
 function draw(a,dt){
  const m=castModels[a.stageRole],r=m.actorRig??=setup(m);
  const {stage,bones:b,props,arms,sword,parts}=r;
  const {nod,turn,lift,reach,lean,speech}=a.beat;
  const ledge=a.stageY>0,usupi=m.key==='usupi',ride=!!a.mounted,k=a.kneel||0;
  const t=now+(usupi?1.74:0),breath=sin(2.02*t),wind=sin(t*3.24)+.27*cos(5.25*t);
  a.phase=(a.phase+dt*a.speed*(ride?3.16:3.92))%(2*pi);
  const step=ride?0:clamp(a.speed/2.4,0,1)*sin(a.phase),hug=!!a.embrace;
  stage.position.set(a.x,a.stageY,-a.s);stage.rotation.y=pi+a.angle;
  b.Root.position.set(0,.031*step*step,0);
  b.Hips.rotation.y=-.09*step;
  b.Chest.rotation.set(lean+.013*breath+.061*reach+.034*k,.155*step+.13*turn,.011*sin(t*2.05));
  b.Chest.scale.y=1+.009*breath;
  b.Head.rotation.set(nod+(ledge?-.119:ride?0:.071)-.046*k+.025*speech,turn+.027*sin(t*1.91),-.017*breath);
  b.Jaw.rotation.x=.119*speech;
  b.Blink.scale.y=1-.926*clamp(1-Math.abs(t%4.31-1.64)/.088,0,1);
  b.Hair.rotation.y=.049*wind;b.Cape.rotation.x=(ride?.32:0)+.032*wind;
  b.Cape.rotation.z=.027*sin(t*1.75);
  for(const s of [-1,1]){
   const side=s<0?'.R':'.L',stride=s*step;
   const arm=b['Arm'+side],elbow=b['Forearm'+side],wrist=b['Hand'+side];
   const gesture=reach*(s>0?1:ledge?.32:.64),liftArm=lift*(s>0?.67:1);
   arm.rotation.set(hug?-1.16:ride?-.73:.33*stride-gesture*(ledge?1.34:.97)-liftArm-.048,
     -s*(.065+.29*gesture),-s*(.165+(hug?.12:ride?.18:.022*breath)),'YXZ');
   elbow.rotation.set(hug?-.48:ride?-.51:-.19-.32*gesture-.85*liftArm-.046*breath,
     -s*(hug?.96:ride?.46:.094+.19*gesture),-s*(hug?.23:0));
   wrist.rotation.x=a.toy&&s>0?-.62:-.07+.11*gesture;
   const upper=b['Thigh'+side],lower=b['Shin'+side],foot=b['Foot'+side];
   // Left boot stays forward while the right knee folds under the cloak.
   upper.rotation.set(ride?-1.15:k*(s>0?-1.47:.064)-.415*stride,0,ride?s*.49:0,'ZXY');
   lower.rotation.x=ride?1.22:k*(s>0?1.48:1.62)+.41*Math.max(0,stride);
   foot.rotation.x=ride?.1:-upper.rotation.x-lower.rotation.x+(s<0?1.37*k:0)
   if(a.restrained){
    arm.rotation.set(.4,0,-s*.25);
    elbow.rotation.set(.8,-s*.55,-s*.55)
   }else if(a.captive){
    arm.rotation.set(-.14,0,s*1.88);elbow.rotation.set(-.08,0,s*.29);
    wrist.rotation.set(.32,.15*s,.16*s);
    upper.rotation.x=s>0?-.21:.045;lower.rotation.x=s>0?.51:.24;
    foot.rotation.x=.44;
   }else if(a.escape){
    const {air,stride:elapsed}=a.escape;
    const lift=clamp(air/.34,0,1),phase=elapsed*3.7*pi;
    const swing=s*sin(phase);
    b.Root.position.y=.058*sin(phase)**2*(1-lift);
    b.Cape.rotation.x=.37+.077*cos(phase)+.4*lift;
    b.Chest.rotation.y=.165*sin(phase)*(1-lift);
    arm.rotation.set((.24+.95*swing)*(1-lift)-.31*lift,0,s*(1.14*lift-.17));
    elbow.rotation.x=-1.23+.81*lift;
    upper.rotation.x=(-.32-.83*swing)*(1-lift)+(s<0?-1.22:.16)*lift;
    lower.rotation.x=(.44+.91*Math.max(0,s*cos(phase)))*(1-lift)+1.18*lift;
    foot.rotation.x=-(upper.rotation.x+lower.rotation.x)*.67+.37*lift
   }
  }
  if(k){
   m.root.updateMatrixWorld(true);
   b.Root.position.y+=.135-b['Foot.L'].matrixWorld.elements[13]
  }
  if(ride){
   const h=m.mount??=ridingHorse(),seat=saddleMotion(a,m.ride??={});
   horsePose(h,a.phase,a.saddleSpeed??a.speed,now,a);
   h.g.position.copy(stage.position);h.g.rotation.y=stage.rotation.y;h.g.updateMatrixWorld(true);
   stage.position.set(seat.sway,1.727+seat.rise,-.119+seat.reach).applyMatrix4(h.spine.matrixWorld);
   stage.position.y-=b.Hips.position.y;
   b.Chest.rotation.x+=seat.pitch;
   drawTree(h.g,true);drawSteed(h)
  }
  m.root.updateMatrixWorld(true);
  m.bones.forEach(({node,bind},i)=>castMatrix.multiplyMatrices(node.matrixWorld,bind).toArray(m.palette,i*16));
  props.visible=!!a.packToy;sword.visible=!!a.toy;
  for(const {pivot,hand,id} of arms){
   pivot.matrix.copy(b[id].matrixWorld);
   hand.rotation.z=id==='Hand.L'?.28:-.29;
   hand.closed.visible=ride||a.toy&&id==='Hand.L';
   hand.resting.visible=!hand.closed.visible
  }
  props.matrix.copy(b.Chest.matrixWorld);
  for(const p of parts){
   p.o.visible=p.o.name!=='11 | Ram'||a.token||ledge&&!a.toy;
   if(!gpu&&p.o.visible)softwareSkin(p,m.palette)
  }
  stage.updateMatrixWorld(true);drawTree(stage,true,0)
 }
 return {draw}
})();
