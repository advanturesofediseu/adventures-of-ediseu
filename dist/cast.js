// Reader for the embedded single-skin characters. No external URLs.
const castFiles={badri:'Badri.glb',usupi:'Usupi.glb',Amirani:'Amirani.glb',King:'Ediseu-King-V2.glb',saba:'Saba-Archer(1).glb',stranger:'Guard-Captain.glb'},castModels={};
async function readCast(key,bytes,decode=async blob=>{
 const im=await createImageBitmap(blob);
 try{return sample(im,0,0,im.width,im.height,im.width,im.height)}finally{im.close()}
}){
 const header=new DataView(bytes),size=header.getUint32(12,true);
 if(header.getUint32(0,true)!==0x46546c67||header.getUint32(8,true)!==bytes.byteLength)throw Error('Invalid '+key+' GLB');
 const g=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size))),begin=28+size;
 function get(id){
  let a=g.accessors[id],v=g.bufferViews[a.bufferView],t=({5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType];
  return new t(bytes,begin+(v.byteOffset||0)+(a.byteOffset||0),a.count*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16})[a.type])
 }
 const source=i=>'cast/'+key+'/'+i;
 const images=new Set(g.materials.flatMap(m=>{let t=m.pbrMetallicRoughness.baseColorTexture;return t?[g.textures[t.index].source]:[]}));
 await Promise.all([...images].map(async i=>{
  let img=g.images[i],v=g.bufferViews[img.bufferView],start=begin+(v.byteOffset||0);
  textures[source(i)]={...await decode(new Blob([new Uint8Array(bytes,start,v.byteLength)],{type:img.mimeType})),repeat:true}
 }));
 if(key==="Onyx"||key==="Tusheti")return bindSteed(key,g,get,source);
 if(key==='Amirani')return amiraniStage.bind(g,get,source);
 if(!g.skins)return bindResident(key,g,get,source);
 const nodes=g.nodes.map(n=>{
  // V2 uses glTF humanoid names for the pelvis and upper arms.
  const name=key==='King'?(n.name==='Hips'?'Pelvis':n.name.replace(/^UpperArm\./,'Arm.')):n.name;
  let b=joint(null,name);if(n.translation)b.position.fromArray(n.translation);if(n.rotation)b.quaternion.fromArray(n.rotation);if(n.scale)b.scale.fromArray(n.scale);return b
 });
 g.nodes.forEach((n,i)=>{for(let child of n.children||[])nodes[i].add(nodes[child])});
 const skin=g.skins[0],inv=get(skin.inverseBindMatrices);
 // V2's mesh and skeleton are siblings. Walk the bone tree for the skin palette.
 const root=nodes[key==='King'?skin.skeleton:g.scenes[g.scene||0].nodes[0]];
 const bones=skin.joints.map((j,k)=>({node:nodes[j],bind:new T.Matrix4().fromArray(inv,16*k),base:nodes[j].quaternion.clone()}));
 function clip(anim){
  const tracks=anim.channels.map(({target,sampler})=>{
   const s=anim.samplers[sampler];return {b:nodes[target.node],path:target.path,time:get(s.input),value:get(s.output)}
  });
  return {tracks,duration:Math.max(...tracks.map(t=>t.time.at(-1)))}
 }
 const named=name=>clip(g.animations.find(a=>a.name===name));
 const motion=key==='Gates'?named('Idle'):key==='Tkashmafa'?named('Tkashmafa_Hover'):clip(g.animations[0]);
 const chunks=[];
 for(let n of g.nodes)if(n.mesh!=null)for(let p of g.meshes[n.mesh].primitives){
  let a=p.attributes,m=g.materials[p.material],base=m.pbrMetallicRoughness,t=base.baseColorTexture;
  let color=base.baseColorFactor||[1,1,1,1],vc=a.COLOR_0==null?null:get(a.COLOR_0);
  // Tkashmafa uses a painted gradient, including a dark waterline at the hem.
  const dye=key==='Tkashmafa'?vc:null;
  if(dye)vc=null;
  let tint=0;for(let c=0;c<3;c++)tint=tint*256+Math.round(255*Math.pow(color[c]*(vc?vc[c]/65535:1),1/2.2));
  const info={source:t?source(g.textures[t.index].source):'solid',tint,shine:(1-base.roughnessFactor)*.52};
  const name=key==='King'?(m.name==='Portrait'?'01 | Portrait':m.name):n.name;
  chunks.push({name,info,dye,pos:get(a.POSITION),nor:get(a.NORMAL),uv:get(a.TEXCOORD_0),idx:get(p.indices),j:get(a.JOINTS_0),w:get(a.WEIGHTS_0)})
 }
 if(key==='Tkashmafa')motion.spell=named('Tkashmafa_Spell');
 if(key==='Gates'){
  motion.serve=named('Serve');
  bindJaw(root,bones,chunks,'Gates | Head',1.598,1.50,.016)
 }
 if(key==='stranger')bindJaw(root,bones,chunks,'01 Face',1.742,1.65);
 if(key==='saba')bindJaw(root,bones,chunks,'01 | Portrait',1.617,1.55);
 if(key==='King'){
  bindJaw(root,bones,chunks,'01 | Portrait',1.622,1.55,.035);
  fitCourtGarments(chunks,bones)
 }
 const palette=new Float32Array(16*bones.length);
 return {key,root,bones,...motion,palette,chunks,tiers:[]}
}
// The exported king stands upright. His tunic, scabbard and mantle have
// independent surfaces, so drape them once in bind space for the throne.
function fitCourtGarments(chunks,bones){
 for(const {name,pos,nor,j} of chunks){
  for(let i=0;i<pos.length;i+=3){
   const x=pos[i],y=pos[i+1],z=pos[i+2];
   // Cuffs and boot trim share these materials. Only the waist is fixed to the pelvis.
   if(name!=='Wool'&&name!=='Charcoal'&&bones[j[i/3*4]].node.name!=='Pelvis')continue;
   if(name==='Wool'||name==='Charcoal'){
    // Gather the train on the dais and keep the folds ahead of the backrest.
    if(y<1.22)pos[i+1]=.318+y*.74;
    if(z<-.12)pos[i+2]=-.12+.057*Math.tanh((z+.12)/.11)
   }else if((name==='Linen'||name==='Crease'||name==='Thread')&&y<1.035){
    // The hem curves over both knees, then drops towards the shins.
    const lap=clamp((z+.07)/.19,0,1),bend=clamp((1.035-y)/.35,0,1);
    const lift=Math.sin(1.57*bend)*lap;
    pos[i+1]+=lift*(1.11-y)-.7*lap*Math.max(0,.69-y);
    pos[i+2]+=lift*(.285+.06*(1-bend));
    const turn=lift*clamp((y-.59)/.17,0,1)*1.4,c=Math.cos(turn),s=Math.sin(turn);
    nor[i+1]=c*nor[i+1]+s*nor[i+2];nor[i+2]=c*nor[i+2]-s*nor[i+1]
   }else if((name==='Bronze'||name==='Shadow'||name==='Rivet')&&y<1.07&&z>0){
    const fold=clamp(z/.11,0,1)*(1.07-y);
    pos[i+1]+=fold*1.27;pos[i+2]+=fold*.92
   }else if((name==='Hide'||name==='Chased gold'||name==='Metal trim')&&x>.104&&z>.12&&y>.65&&y<1.18){
    const drop=Math.max(0,1.074-y);
    pos[i]+=.22*drop;pos[i+1]+=.94*drop;pos[i+2]+=drop*.98
   }
  }
 }
}
// Add a small jaw hinge to a rigid portrait. Feather its weights
// over the lower lip and beard, retaining the original mesh and textures.
function bindJaw(root,bones,chunks,mesh,lip,chin,hinge=.079){
 const head=bones.find(b=>b.node.name==='Head').node;
 const jaw=joint(head,'Jaw',0,hinge,.026);
 root.updateMatrixWorld(true);
 const id=bones.length;
 bones.push({node:jaw,base:jaw.quaternion.clone(),bind:jaw.matrixWorld.clone().invert()});
 const {pos,j,w}=chunks.find(c=>c.name===mesh);
 for(let i=0,k=0;i<pos.length;i+=3,k+=4){
  const y=pos[i+1],z=pos[i+2];
  if(y<chin||y>=lip||z<.045||Math.abs(pos[i])>.085)continue;
  const weight=clamp((lip-y)/.027,0,1)*clamp((z-.045)/.054,0,1);
  j[k+1]=id;w[k]=1-weight;w[k+1]=weight;w[k+2]=w[k+3]=0
 }
}
// 50 ms amplitude samples from each shipped line. Silence leaves the jaw at rest.
const captainSpeech=['0000001bfffaadfeccb82015eecd999766403ec42fc611edcc6b955c96cdccb9755300000bfffeb60001a7ddc97045cbba97543200000000000000','357ff99e943ac6af74324c969956211127fd799434cffb64200000008ffab56ca68fd7a734ce8b68a56bfa57c57a7d75899420000000016fd7632559a559d744ba538c735cb5469a5310000000000'];
function captainPose(b,a){
 const t=a.lineTime,breath=sin(3.2*t+.27*sin(t)),look=seaSmooth((t+.55)/.97);
 const f=a.lineFraction,offer=seaSmooth((f-.25)/.12)*(1-seaSmooth((f-.54)/.14));
 const point=seaSmooth((f-.64)/.15)*(1-seaSmooth((f-.89)/.18));
 const sag=seaSmooth((f-.9)/.16);
 if(b.name==='Chest'){
  b.rotateX(.16-.095*look+.019*breath+.092*sag+.053*offer);
  b.rotateZ(-.089+.026*breath);b.rotateY(.12*offer-.08*point)
 }else if(b.name==='Head'){
  b.rotateX(.21-.34*look+.17*offer+.18*sag+.053*a.speech+.021*breath);
  b.rotateY(-.24*look+.51*point+.028*sin(2.15*t));
  b.rotateZ(.086-.061*offer)
 }else if(b.name==='Jaw')b.rotateX(.105*a.speech)
}
function captainPendant(m){
 const g=joint(null,'Guardian seal');
 const aged=paint(0x956129,.3);
 for(const s of [-1,1]){
  rod(g,'Cord',aged,[.115*s,.34,.148],[.066*s,.27,.237],.003);
  rod(g,'Cord',aged,[.066*s,.27,.237],[0,.203,.263],.003)
 }
 button3(g,'Seal',aged,0,.177,.264,.044);
 oval3(g,'Garnet',paint(0x811a14,.86),0,.177,.29,.016,.02,.007);
 for(let i=0;i<8;i++)oval3(g,'Stud',gold,.033*sin(i*pi/4),.177+.033*cos(i*pi/4),.284,.005,.005,.004,6,4);
 g.matrixAutoUpdate=false;
 g.carrier=m.bones.find(b=>b.node.name==='Chest').node;
 return g
}
function loadCast(key){
 const file=key==='Gates'?'Gates.glb':castFiles[key];
 return fetch(file).then(r=>{if(!r.ok)throw Error(key+' '+r.status);return r.arrayBuffer()}).then(bytes=>readCast(key,bytes)).then(model=>castModels[key]=model)
}
function castTier(model,tier){
 if(model.tiers[tier])return model.tiers[tier];
 const parts=model.chunks.map(part=>{
  let {pos,nor,uv,idx,j,w}=part;
  // Tusheti is already a small mesh. Retain its limb boundaries and coat shading.
  // Preserve the overlapping scales' individual UV islands in dialogue close-ups.
  const courtDetail=model.key==='King'&&tier===1&&['Bronze','Chased gold','Linen'].includes(part.name);
  if(tier&&!courtDetail&&idx.length>72&&part.name!=='Tusheti'){
   // Keep the original surface samples and joint weights. Preserve separate UV islands.
   const portrait=part.name.startsWith('01')||part.name==='Gates | Head';
   let cells=new Map(),take=[],faces=[],remap=new Uint32Array(pos.length/3),step=(part.name==="Onyx"?.048:tier===1?.017:.036)*(portrait?.54:1);
   for(let k=0;k<pos.length/3;k++){
    let x=Math.round(pos[3*k]/step),y=Math.round(pos[3*k+1]/step),z=Math.round(pos[3*k+2]/step);
    // Do not weld a sleeve to the torso or a moving jaw to the skull
    // just because the rest positions share a cell. Retain texture tiles
    // at both distances, including across mirrored UV seams.
    let dominant=k*4;
    for(let b=1;b<4;b++)if(w[k*4+b]>w[dominant])dominant=k*4+b;
    const tile=part.name==='Onyx'?0:Math.floor(uv[k*2])+64*Math.floor(uv[k*2+1]);
    const id=x+512*y+262144*z+134217728*(j[dominant]+256*tile);
    if(!cells.has(id)){cells.set(id,take.length);take.push(k)}
    remap[k]=cells.get(id)
   }
   for(let k=0;k<idx.length;k+=3){
    let a=remap[idx[k]],b=remap[idx[k+1]],c=remap[idx[k+2]];
    if(a!==b&&a!==c&&b!==c)faces.push(a,b,c)
   }
   if(faces.length){
    function compact(src,n){let dst=new src.constructor(take.length*n);for(let i=0;i<take.length;i++)for(let k=0;k<n;k++)dst[i*n+k]=src[take[i]*n+k];return dst}
    pos=compact(pos,3);nor=compact(nor,3);uv=compact(uv,2);j=compact(j,4);w=compact(w,4);idx=take.length<65536?new Uint16Array(faces):new Uint32Array(faces)
   }
  }
  let geo=new T.BufferGeometry();
  for(let [key,data,count] of [['position',pos,3],['normal',nor,3],['uv',uv,2]])geo.setAttribute(key,new T.BufferAttribute(data,count));
  geo.setIndex(new T.BufferAttribute(idx,1));
  let o=new T.Mesh(geo);o.name=part.name;o.userData.ink=part.info;
  geo.userData.skeleton={palette:model.palette,j,w,pos,nor};
  return {o,pos,nor,j,w}
 })
 return model.tiers[tier]=model.resident?batchResident(parts,model.palette):parts
}
function softwareSkin({o,pos,nor,j,w},palette){
 // WebGL reads the bind pose directly. Allocate writable arrays only
 // on the first frame that actually uses the software skinning path.
 const attrs=o.geometry.attributes;
 if(attrs.position.array===pos)attrs.position.array=new Float32Array(pos.length);
 if(attrs.normal.array===nor)attrs.normal.array=new Float32Array(nor.length);
 const P=attrs.position.array,N=attrs.normal.array;
 for(let i=0,k=0;i<pos.length;i+=3,k+=4){
  let x=pos[i],y=pos[i+1],z=pos[i+2],a=nor[i],b=nor[i+1],c=nor[i+2],X=0,Y=0,Z=0,A=0,B=0,C=0;
  for(let u=k;u<k+4;u++){
   let f=w[u];if(!f)continue;let m=j[u]*16;
   X+=(palette[m]*x+palette[m+4]*y+palette[m+8]*z+palette[m+12])*f;
   Y+=(palette[m+1]*x+palette[m+5]*y+palette[m+9]*z+palette[m+13])*f;
   Z+=(palette[m+2]*x+palette[m+6]*y+palette[m+10]*z+palette[m+14])*f;
   A+=(palette[m]*a+palette[m+4]*b+palette[m+8]*c)*f;
   B+=(palette[m+1]*a+palette[m+5]*b+palette[m+9]*c)*f;
   C+=(palette[m+2]*a+palette[m+6]*b+palette[m+10]*c)*f;
   if(f===1)break
  }
  P[i]=X;P[i+1]=Y;P[i+2]=Z;N[i]=A;N[i+1]=B;N[i+2]=C
 }
}
const castMatrix=new T.Matrix4(),castQ=new T.Quaternion(),castV=new T.Vector3();
// Cache the GLB's bind orientations. Its thigh and shin run along +Y,
// and each boot has its own pitched bind frame.
function archerLegs(m){
 function bone(name){return m.bones.find(b=>b.node.name===name)}
 function upright(q){
  const direction=new T.Vector3(0,1,0).applyQuaternion(q);
  return new T.Quaternion().setFromUnitVectors(direction,legDown).multiply(q)
 }
 return ['.R','.L'].map(side=>{
  const hip=bone('Thigh'+side),knee=bone('Shin'+side),ankle=bone('Foot'+side);
  const shin=hip.base.clone().multiply(knee.base);
  return {hip:hip.node,knee:knee.node,ankle:ankle.node,
   thighRest:upright(hip.base),shinRest:upright(shin),bootRest:shin.multiply(ankle.base)}
 })
}
// Both boots use the walking solver, so the legs return to exactly the
// next shot's stance. Only the hip descends during landing compression.
function pineJumpLegs(cycle,j){
 const {f,crouch,gather,trail,absorb}=j;
 const ground=f*f*(3-2*f);
 cycle.drop+=crouch;
 cycle.sway+=.031*gather-.022*absorb;
 for(const [i,boot] of cycle.feet.entries()){
  const lift=i?trail:gather;
  boot.y=walkerBuild.saba.sole+(boot.y-walkerBuild.saba.sole)*ground+(i?.21:.32)*lift;
  boot.z=boot.z*ground+(i?-.235:.235)*lift;
  boot.pitch=boot.pitch*ground+(i?.62:.13)*lift;
  boot.bank*=ground
 }
}
function sampleCastClip(m,clip,t){
 for(let b of m.bones)b.node.quaternion.copy(b.base);
 for(let {b,path,time,value} of clip.tracks){
  let f=t%clip.duration,i=0;while(i+2<time.length&&time[i+1]<f)i++;
  let j=Math.min(time.length-1,i+1),k=clamp((f-time[i])/(time[j]-time[i]||1),0,1);
  if(path==='rotation')b.quaternion.fromArray(value,i*4).slerp(castQ.fromArray(value,j*4),k);
  else (path==='translation'?b.position:b.scale).fromArray(value,i*3).lerp(castV.fromArray(value,j*3),k)
 }
}
function castPose(m,a,t,seat=a.mounted?saddleMotion(a,m.ride??={}):null){
 sampleCastClip(m,m,t);
 let s=a.gait||0,phase=a.phase||0,walking=a.mounted?0:clamp(s/1.65,0,1),riding=ridingOffset(a);
 const cycle=a.name==='saba'&&onFoot(a)?walkCycle(a,walkerBuild.saba,poseCycle):null;
 if(cycle){
  const legs=m.legs??=archerLegs(m),pelvis=legs[0].hip.parent;
  if(a.pineJump)pineJumpLegs(cycle,a.pineJump);
  pelvis.position.x=cycle.sway;pelvis.position.y-=cycle.drop;
  for(let i=0;i<2;i++)solveStep(legs[i],cycle,i,walkerBuild.saba)
 }
 const call=a.whistle>0?sin(pi*clamp(a.whistle/.85,0,1)):0;
 if(a.name==='saba'){
  const damp=1-Math.exp(-6*clamp(t-(a.lastMantle??t-.02),0,.14));a.lastMantle=t;
  const turn=Math.atan2(sin(a.angle-(a.coatYaw??a.angle)),cos(a.angle-(a.coatYaw??a.angle)));
  a.coatYaw=a.angle;
  a.coatSwing=(a.coatSwing||0)*(1-damp)+clamp(-turn,-.085,.085);
  a.coatLift=(a.coatLift||0)*(1-damp)+damp*(.17*walking-.55*riding+.12*clamp(s/12,0,1)*(1-2*riding))
 }
 let arc=sin(pi*riding),jump=a.flight?sin(pi*a.flight.u):0,flank=a.mountSide||1;
 const running=!a.mounted&&!a.row&&!a.drawing?(cycle?cycle.run:clamp((s-2.35)/3,0,1)):0;
 let release=a.mounted?3.27:3.92;
 let bow=a.shot>release?clamp((a.shot-release)/.38,0,1):a.drawing?clamp(1-a.shot/.68,0,1):0;
 for(let {node:b} of m.bones){
  let side=b.name.endsWith('.L')?1:-1,swing=side*sin(phase)*walking;
  if(a.name==='stranger'&&a.lineTime!=null){captainPose(b,a);continue}
  if(a.beat){
   const v=a.beat;
   if(b.name==='Jaw')b.rotateX(.104*v.speech);
   if(b.name==='Chest'){b.rotateX(v.lean);b.rotateY(v.turn*.34)}
   if(b.name==='Head'){b.rotateX(v.nod-.25*v.lean+.033*v.speech);b.rotateY(.71*v.turn);b.rotateZ(-.065*v.lift)}
   if(b.name==='Arm.R'){b.rotateX(-.78*v.lift-1.12*v.reach);b.rotateZ(-.28*v.lift)}
   if(b.name==='Forearm.R')b.rotateX(-.76*v.lift-.18*v.reach);
   if(b.name==='Arm.L')b.rotateX(-.27*v.lean)
  }
  if(a.pineJump){
   const {gather,absorb,balance,crouch}=a.pineJump;
   if(b.name==='Spine')b.rotateX(.52*crouch);
   if(b.name==='Chest')b.rotateZ(-.095*gather+.057*absorb);
   if(b.name==='Arm.R'){b.rotateZ(-.85*balance);b.rotateX(.66*gather)}
   if(b.name==='Forearm.R')b.rotateX(.43*balance);
   if(b.name==='Arm.L'){b.rotateZ(.45*balance);b.rotateX(-.28*absorb)}
   if(b.name==='Train')b.rotateX(-.72*gather-.95*crouch);
   if(b.name==='Mantle')b.rotateX(-.25*gather-.18*absorb)
  }
  if(a.royal){
   // Keep hips aligned to the cushion and rotate only the upper body to listen.
   const speak=a.talking>0||mode==='story',look=a.gaze||0;
   if(b.name.startsWith('Thigh.')){b.rotateZ(side*.14);b.rotateX(side<0?-1.411:-1.534)}
   if(b.name.startsWith('Shin.'))b.rotateX(side<0?1.411:1.534);
   if(b.name.startsWith('Arm.')){b.rotateZ(side*.10);b.rotateX(-.17)}
   if(b.name.startsWith('Forearm.'))b.rotateX(-1.14-(speak&&side<0?.12+.085*sin(3*t):0));
   if(b.name==='Chest'){b.rotateX(.024+.012*sin(t*1.74));b.rotateY(look*.24)}
   if(b.name==='Head'){b.rotateX(.04+(speak?.047*sin(t*3):.014*sin(t)));b.rotateY(look*.75+.035*sin(t*1.32))}
   if(b.name==='Jaw'&&!a.beat&&a.talking>0)b.rotateX(.046+.034*sin(14*t));
   continue
  }
  if(a.eagle?.lift){
   const {phase:t,lift:f,speed,bank}=a.eagle,wind=Math.min(1,speed/80);
   if(b.name.startsWith('Thigh.'))b.rotateX(f*(.35*wind-.15+side*.16*cos(.51*t)));
   if(b.name.startsWith('Shin.'))b.rotateX(f*(.38+.13*wind+side*.12*sin(.52*t)));
   if(b.name.startsWith('Arm.')){b.rotateX(f*(.36*wind+.11*cos(.43*t)));b.rotateZ(side*.14*f)}
   if(b.name.startsWith('Forearm.'))b.rotateX(-.42*f);
   if(b.name==='Chest'){b.rotateX(f*(.08+.14*wind));b.rotateZ(.33*bank)}
   if(b.name==='Head')b.rotateX(-.14*wind*f);
   if(b.name==='Train'){b.rotateX(-f*(.29+.66*wind+.08*cos(t)));b.rotateZ(-.43*bank)}
   continue
  }
  if(a.catMeal){
   kindlePose(b,a.catMeal,side);
   if(b.name==='Chest')b.rotateX(.28*a.catMeal.reach);
   if(b.name==='Head')b.rotateX(.17*a.catMeal.pocket)
  }
  if(a.fireTask)kindlePose(b,a.fireTask,side);
  if(a.dance!=null){
   const beat=a.dance*pi/.72,step=side*sin(beat),lift=Math.max(0,step);
   const f=a.fireTask?.dance??seaSmooth(a.dance/.77),wave=sin(.25*beat);
   if(b.name.startsWith('Thigh.')){b.rotateX(-f*(.12+.5*lift));b.rotateZ(side*(.05+.12*lift)*f)}
   if(b.name.startsWith('Shin.'))b.rotateX(f*(.2+.77*lift));
   if(b.name.startsWith('Arm.')){b.rotateZ(side*f*(1.24+.29*side*wave));b.rotateX(f*(-.32+.31*step))}
   if(b.name.startsWith('Forearm.'))b.rotateX(-f*(.51+.47*Math.max(0,side*wave)));
   if(b.name==='Chest'){b.rotateY(f*.38*cos(beat));b.rotateZ(.11*step*f)}
   if(b.name==='Head'){b.rotateY(-.22*cos(beat)*f);b.rotateX(f*.09*sin(2*beat))}
   if(b.name==='Train')b.rotateZ(.17*step*f);
   continue
  }
  if(a.innGuest&&a.seat>0){
   const fold=a.seat,dip=sin(pi*fold),talk=a.chat||0;
   if(b.name.startsWith('Thigh.')){b.rotateX(-1.39*fold);b.rotateZ(side*.145*fold)}
   if(b.name.startsWith('Shin.'))b.rotateX(1.36*fold);
   if(b.name.startsWith('Arm.'))b.rotateX(-.42*fold-.31*dip-.19*talk);
   if(b.name.startsWith('Forearm.'))b.rotateX(-.98*fold-.26*dip-(side>0?.42:.14)*talk);
   if(b.name==='Chest'){b.rotateX(.32*dip+.094*fold+.027*sin(2*t));b.rotateY(.06*talk*sin(2.4*t))}
   if(b.name==='Head'){b.rotateX(-.15*dip+.06*talk*sin(6*t)+.12*(a.nod||0));b.rotateY(.14*sin(1.33*t))}
   if(b.name==='Train')b.rotateX(-.83*fold);
   if(b.name==='Mantle')b.rotateX(.13*fold);
   continue
  }
  if(a.row){
   const {drive,dip}=a.row,c=a.swimPose,wet=c?.amount||0,seat=1-wet;
   if(c){
    const l=strokeLimb(c,side);
    if(b.name.startsWith('Thigh.')){b.rotateX(-1.42*seat+wet*l.hip);b.rotateZ(side*.13)}
    if(b.name.startsWith('Shin.'))b.rotateX(1.29*seat+wet*l.knee);
    if(b.name.startsWith('Arm.')){b.rotateX(-.47);archerArm(b,c,l,true)}
    if(b.name.startsWith('Forearm.')){b.rotateX(-.91);archerArm(b,c,l,false)}
    if(b.name==='Chest'){b.rotateX(.11*seat);b.rotateY(c.roll*wet)}
    if(b.name==='Head'){b.rotateX(c.head*wet);b.rotateY(c.breath*wet)}
    if(b.name==='Train')b.rotateX(-.62*seat-.28*wet);
    continue
   }
   if(b.name.startsWith('Thigh.')){b.rotateX(-1.42);b.rotateZ(side*.13)}
   if(b.name.startsWith('Shin.'))b.rotateX(1.29);
   if(b.name.startsWith('Arm.'))b.rotateX(-.47-.62*drive+.17*dip);
   if(b.name.startsWith('Forearm.'))b.rotateX(-.91+.48*drive-.59*dip);
   if(b.name==='Chest')b.rotateX(.11+.24*drive);
   if(b.name==='Head')b.rotateX(-.15*drive);
   if(b.name==='Train')b.rotateX(-.62);
   continue
  }
  if(cycle){
   if(b.name.startsWith('Thigh.')||b.name.startsWith('Shin.'))continue;
   swing=side*cos(phase-.12)*walking;
   if(b.name==='Chest'){
    b.rotateY(.097*walking*cos(phase));b.rotateZ(.037*walking*sin(phase));b.rotateX(.065*walking)
   }
   if(b.name==='Head')b.rotateY(-.07*walking*cos(phase));
   if(running){
    // Saba's bow arm already has a bent elbow in the bind pose.
    const pump=side*cycle.drive;
    if(b.name==='Spine')b.rotateX(.48*cycle.lean);
    if(b.name==='Chest'){
     b.rotateY(running*(.135*cycle.drive-.097*cos(phase)));
     b.rotateX(.52*cycle.lean)
    }
    if(b.name==='Head'){
     b.rotateX(-.81*cycle.lean);
     b.rotateY(running*(.07*cos(phase)-.112*cycle.drive))
    }
    if(b.name.startsWith('Arm.'))b.rotateX(running*(.56+.68*pump-.33*swing));
    if(b.name.startsWith('Forearm.'))b.rotateX(running*(-1.12+.22*side*cos(phase-.12)))
   }
  }
  if(running&&!cycle){
   if(b.name.startsWith('Thigh.'))b.rotateX(running*(-.27-.29*swing));
   if(b.name.startsWith('Shin.'))b.rotateX(running*(.22+.57*Math.max(0,side*cos(phase))));
   if(b.name.startsWith('Arm.'))b.rotateX(running*(.4+.44*swing));
   if(b.name.startsWith('Forearm.'))b.rotateX(-1.24*running);
   if(b.name==='Chest')b.rotateX(.21*running)
  }
  if(seat){
   const free=(1-bow)*(1-call);
   if(b.name.startsWith('Thigh.'))b.rotateX(.68*seat.flex-seat.pitch);
   if(b.name.startsWith('Shin.'))b.rotateX(-1.21*seat.flex);
   if(b.name.startsWith('Foot.'))b.rotateX(.53*seat.flex);
   if(b.name.startsWith('Arm.'))b.rotateX((.19*seat.lean-seat.hand)*free);
   if(b.name.startsWith('Forearm.'))b.rotateX((1.28*seat.hand-.27*seat.drive)*free);
   if(b.name==='Chest'){b.rotateY(seat.twist*(1-bow));b.rotateZ(1.25*seat.sway)}
   if(b.name==='Head'){b.rotateX(-.77*seat.lean-.63*seat.pitch);b.rotateY(-.76*seat.twist*(1-bow))}
  }
  if(b.name.startsWith('Thigh.')){b.rotateX(-.56*swing-1.16*riding-(side===flank?.93:.42)*arc);b.rotateZ(-side*(.75*riding+.35*arc))}
  if(b.name.startsWith('Shin.'))b.rotateX(.85*walking*Math.max(0,side*cos(phase))+1.05*riding+.68*arc)
  if(b.name.startsWith('Arm.'))b.rotateX(.33*swing-.57*riding-.85*arc-bow*(side>0?1.16:.76));
  if(b.name.startsWith('Forearm.'))b.rotateX(-.34*riding-.5*arc-bow*(side<0?.91:.12))
  if(call&&b.name==='Arm.R'){b.rotateX(-1.34*call);b.rotateZ(-.26*call)}
  if(call&&b.name==='Forearm.R')b.rotateX(-1.62*call)
  if(call&&b.name==='Head')b.rotateX(-.1*call)
  if(b.name==='Chest')b.rotateY((cycle?0:.083*walking*sin(phase))+((a.aimYaw||0)*.78-.24)*bow)
  if(b.name==='Chest'){b.rotateX(.011*sin(t*2.28)+.39*(arc+jump)+(seat?seat.lean+.085*(1-seat.drive):riding*(.085+.115*clamp(s/12,0,1))));b.rotateZ(-flank*.32*arc)}
  if(b.name==='Head'&&(a.talking>0||mode==='story')){b.rotateX(.046*sin(t*3));b.rotateY(.079*sin(t*1.55))}
  if(typeof caverns!=='undefined'&&caveMix>.2&&a===saba&&caverns.armed(a)&&!combat&&!a.drawing){
   if(b.name==='Arm.L'){b.rotateX(-.36);b.rotateZ(.32)}
   if(b.name==='Forearm.L')b.rotateX(-.75)
  }
  if(b.name==='Train'&&a.name==='saba'){
   const lift=a.coatLift??(.14*walking-.57*riding);
   b.rotateX(lift-.044*sin(t*3+.52*sin(phase))-.09*jump);
   b.rotateZ(clamp(a.coatSwing||0,-.29,.29)+.033*sin(t*1.79))
  }
  if(a.name==='saba'&&b.name==='Mantle'){
   if(cycle)b.rotateX(.20*cycle.run+.03*cycle.run*sin(2*phase-.65));
   b.rotateZ(.026*sin(t*1.17)+.04*jump)
  }
 }
 if(seat&&a.name==='saba'&&m.pose&&m.mount){
  const legs=m.legs??=archerLegs(m);
  ridingLegs(legs,m.pose.matrixWorld,m.mount.spine.matrixWorld,walkerBuild.saba,legs[0].hip.parent)
 }
 m.root.updateMatrixWorld(true);
 if(a.reunion){
  const arms=m.reunionArms??=['.R','.L'].map(s=>({shoulder:m.root.getObjectByName('Arm'+s),elbow:m.root.getObjectByName('Forearm'+s),hand:m.root.getObjectByName('Hand'+s)}));
  guardianArt.reunion(m.root,arms,a.reunion,true)
 }
 if(a.catMeal)flintGrips(m,a.catMeal,true);
 if(a.fireTask)flintGrips(m,a.fireTask);
 m.bones.forEach(({node,bind},i)=>castMatrix.multiplyMatrices(node.matrixWorld,bind).toArray(m.palette,i*16))
}
function drawFieldBow(m,a,pose){
 const hand=m.leftHand??=m.bones.find(b=>b.node.name==='Hand.L')?.node;
 if(!hand)return;
 const world=m.handWorld??=new T.Matrix4();
 world.multiplyMatrices(pose.matrixWorld,hand.matrixWorld);
 if(typeof caverns!=='undefined'&&!combat&&!a.drawing)caverns.torch(a,null,world);
 if(a.mounted)reinGrip(m.mount,world,a.speed,now);
 if((!combat&&a.stageRole!=="archer")||!a.drawing&&!(a.shot>(a.mounted?3.27:3.92)))return;
 if(!m.bow){
  let bow=m.bow=joint(null,'Saba · horn bow');
  const edge=j=>[0,.068*j,.097-.253*(j/10)**2+.046*cos(j*.66)];
  for(let i=-10;i<10;i++)rod(bow,'Horn',i>=-1&&i<1?strap:bronze,edge(i),edge(i+1),.012,.01,6);
  m.strings=[-1,1].map(side=>rod(bow,'Bowstring',leather,edge(10*side),[0,0,edge(10)[2]],.0025,.0025,4))
 }
 const pull=a.drawing?clamp(1-a.shot/.68,0,1):0;
 m.bow.position.setFromMatrixPosition(world);m.bow.rotation.set(0,pi+a.angle+(a.aimYaw||0),-.21-1.02*(a.pineJump?.balance||0)+.32*(a.pineJump?.perched||0),'YXZ');
 m.strings.forEach((line,i)=>{
  const d=.32*pull;
  line.rotation.set((i?pi:0)+(i?1:-1)*Math.atan2(d,.68),0,0);
  line.scale.y=Math.hypot(.68,d)/.68
 });
 m.bow.updateMatrixWorld(true);drawTree(m.bow,true,0)
}
function drawCast(a,dt,distance){
 const m=castModels[a.name];if(!m)return;
 let scale=a.royal?1.035:a.name==='stranger'?1:sabaScale,y=(a.innGuest?0:floorLevel(a.x,a.s))+(a.stageY||0);
 a.gait=(a.gait||0)+((a.speed||0)-(a.gait||0))*(1-Math.exp(-dt*14));
 const walking=a.name==='saba'&&onFoot(a);
 if(walking){
  a.footSlope=walkingGrade(a,distance);
  a.gait=a.walkSpeed??a.gait;
  a.phase=a.walkPhase??(a.phase+dt*2*pi*a.gait/walkStride(walkerBuild.saba,a.gait))%(2*pi)
 }else if(a.mounted&&a.ridePhase!=null)a.phase=a.ridePhase;
 else a.phase=(a.phase+dt*2*pi*a.gait/(a.mounted?horseStride(a.gait):1.56+1.55*clamp((a.gait-2.35)/3,0,1)))%(2*pi);
 if(a.fireTask){a.phase=a.fireTask.phase;a.gait=a.speed}
 let rise=walking?0:.033*Math.min(1,a.gait)*sin(a.phase)**2,pitch=0;
 const seat=a.mounted?saddleMotion(a,m.ride??={}):null;
 if(a.eagle)y=a.eagle.y;
 if(a.royal)rise=.707-.96375*scale;
 if(a.innGuest)rise+=(.653-.92*scale)*a.seat;
 if(a.mounted){
  let horse=m.mount??=ridingHorse(true);
  horsePose(horse,a.phase,a.saddleSpeed??a.speed,now,a);
  let plane=a.innGuest&&a.stageRole?{y:0,pitch:0,roll:0}:horse.plane||mountGrade(a);pitch=plane.pitch;y=plane.y;
  horse.g.position.set(a.x,y,-a.s);horse.g.rotation.set(pitch,pi+a.angle,plane.roll,'YXZ');horse.g.updateMatrixWorld();
  m.roll=plane.roll;
  // Track the forward pocket of the saddle in world space. Remove the
  // rotated hip offset below, so the pelvis stays planted even on grades.
  const anchor=m.seat??=new T.Vector3();
  anchor.set(seat.sway,1.71+.88*seat.rise,-.044+seat.reach).applyMatrix4(horse.spine.matrixWorld);
  pitch+=horse.spine.rotation.x;
  rise=a.flight?.07*sin(pi*a.flight.u):0
 }else if(a.mountBlend!=null){
  if(companionMount)y+=(mountGrade(companionMount).y-y)*a.mountBlend;
  rise=(1.713-.92*scale)*a.mountBlend+.25*sin(pi*a.mountBlend)
 }
 // The captain is only shown in a close-up. Keep his eyes and ornaments intact.
 const detail=characterTier(a,distance*distance);
 // Software skinning uses the textured medium mesh for the dense imported cast.
 const distantCourt=a.atHighCourt&&!gpu&&distance>7.1;
 const tier=a.name==='stranger'?0:distantCourt?2:gpu?detail:Math.max(1,detail);
 const parts=castTier(m,tier);
 let pose=m.pose??=joint(null,m.key);
 pose.scale.setScalar(scale);pose.rotation.set(pitch*.4+(seat?.pitch||0),pi+a.angle,a.mounted?m.roll*.46+(a.bank||0):0,'YXZ');
 if(a.mounted){
  const hip=m.hip??=new T.Vector3();
  hip.set(0,.92*scale,-.01*scale).applyQuaternion(pose.quaternion);
  pose.position.copy(m.seat).sub(hip);pose.position.y+=rise
 }else{
  const forward=a.innGuest?.12*sin(pi*a.seat):.064*ridingOffset(a);
  pose.position.set(a.x-forward*sin(a.angle),y+rise,-a.s-forward*cos(a.angle))
 }
 if(a.royal)pose.position.z+=.172; // Clear the front rail and rest the boots on the footstool.
 if(a.catMeal)pose.position.y-=.45*a.catMeal.kneel;
 if(a.fireTask)pose.position.y-=.45*a.fireTask.kneel;
 if(a.dance!=null){
  const beat=a.dance*pi/.72,f=a.fireTask?.dance??seaSmooth(a.dance/.77),step=.184*f*sin(beat);
  pose.position.x+=step*cos(a.angle);pose.position.z-=step*sin(a.angle);
  pose.position.y+=f*(.05*sin(beat)**2-.015);
  pose.rotation.y+=f*(.28*sin(beat*.5)+(a.fireTask?0:2*pi*seaSmooth((a.dance%11.52-8.64)/1.44)))
 }
 pose.updateMatrixWorld();
 // On a nearby running archer, a repeated pose makes a planted foot
 // jump with the moving root on the software renderer.
 const rapid=distance<9&&(a.mounted||walking&&a.gait>2.23);
 let frame=Math.floor(now*(a.gait>.1||mode==='story'?45:detail===0?24:10));
 if(rapid||a.pineJump||a.catMeal||a.fireTask||a.eagle||gpu||m.last!==frame||m.who!==a||tier!==m.lastTier){
  castPose(m,a,a.fireTask?.clock??now,seat);
  if(!gpu)for(let p of parts)softwareSkin(p,m.palette);
  m.last=frame;m.who=a;m.lastTier=tier
 }
 if(a.eagle)a.eagle.poseReady=true;
 if(a.name==='saba'){
  if(a.catMeal)villageCats.inHand(m,pose);
  if(a.dance==null&&!a.innGuest)drawFieldBow(m,a,pose);
  if(a.mounted){
   actorTier=detail;
   drawTree(m.mount.g,true,0);drawSteed(m.mount,detail?2:0);actorTier=0
  }
 }
 if(a.name==='stranger'&&a.lineTime!=null){
  const g=m.seal??=captainPendant(m);
  g.matrix.multiplyMatrices(pose.matrixWorld,g.carrier.matrixWorld);
  g.updateMatrixWorld(true);drawTree(g,true,0)
 }
 for(let {o} of parts){o.matrixWorld.copy(pose.matrixWorld);drawGeometry(o,true,a.hurt||0)}
}
function ridingOffset(a){return a.mounted?1:a.mountBlend||0}
