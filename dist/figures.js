const viewFigures0={}, viewFigures1={};
// Y up, +Z forward in model space. All rig pivots and dimensions are in metres.
function actor(name){return {name,boss:name==='devi',root:{visible:true},phase:0,wind:0,hurt:0,attack:0,guard:false,fall:0,dodge:0,speed:0,angle:0,shot:0,hp:0}}
const sabaScale=.947;
const rigs=new WeakMap();

// Use world distance to the camera, never forward depth (which changes as
// the camera pans). Keep a small dead band at each boundary so footsteps,
// camera spring and idle sway cannot toggle detail on consecutive frames.
// Key by actor, not a shared mesh or pooled rig. No changes to save data.
const characterDetails=new WeakMap();
function characterTier(actor,d2){
 if(mode==='inspect'||mode==='story')return 0;
 // On software rendering, only use lighter rigs once automatic resolution
 // has stepped down. Keep close-ups, faces and the moving cape intact.
 const reduced=mode==='play'&&!gpu&&typeof autoPixels!=='undefined'&&autoPixels<100&&
  opts.detail===4&&opts.adaptive&&!opts.pixelScale&&!opts.resolution;
 if(actor===player)return reduced&&d2>9?1:0;
 const prev=characterDetails.get(actor);
 const near=gpu?(prev===0?28:24):reduced?(prev===0?9:7):(prev===0?20:17);
 const far=gpu?(prev===2?46:52):reduced?(prev===2?17:21):(prev===2?31:36);
 const tier=d2<=near*near?0:d2<=far*far?1:2;
 if(tier!==prev)characterDetails.set(actor,tier);
 return tier
}
function actorRange2(a){return (a.x-viewX)**2+(a.s-viewS)**2}
function joint(parent,name,x=0,y=0,z=0){
 const node=new T.Group();node.name=name;node.position.set(x,y,z);if(parent)parent.add(node);return node
}
function ink(source,l,t,r,b,shine=0,tint=0xffffff){
 return {source,l,t,r,b,shine,tint};
}
function paint(tint,shine=0){return ink('solid',0,0,0,0,shine,tint)}
const bronze=paint(0xc69a53,.88),gold=paint(0xe9bf73,.98),blackIron=paint(0x312921,.46),silver=paint(0xb6baca,1),
 leather=ink('hero',196,699,221,721,.12),boot=ink('hero',187,726,226,768,.12),
 gloves=ink('hero',109,399,135,443,.06),chain=ink('hero',161,217,196,244,.38),
 cloth=ink('mantle',170,296,380,501),blackHair=ink('hero',256,111,310,144),
 skin=ink('hero',265,37,304,55,.04),
 trim=ink('mantle',225,606,322,635,.46),steel=ink('guards',1356,57,1439,92,.57),
 dark=ink('hero',188,533,251,556),strap=ink('hero',276,263,298,284,.12);
// Polished metal and waxed hide use separate highlight responses.
for(const m of [bronze,gold,blackIron,silver,chain,trim,steel])m.coat=2;
for(const m of [leather,boot,strap])m.coat=1;
const atlasSize={kinship:[1024,512],knuckles:[1024,512],'ksani-cast':[1536,1792],ediseuSkin:[384,192],ediseuBeard:[384,192],saba9:[1774,887],"saba-turnaround":[1962,801],"king-turnaround":[1942,809],"saba-front":[608,1080],"saba-left":[608,1080],"saba-right":[608,1080],colchis:[1254,1254],soils:[1254,1254],hero:[576,832],mantle:[576,832],profile:[576,832],guards:[1672,941],monster:[1536,1024],riders:[1536,1024],grove:[1254,1254],land:[1254,1254],solid:[1,1],ground:[2048,4096]};
function grid(g,name,mat,w,h,point,reverse=false,wrap=false){
 const geo=new T.BufferGeometry(),xyz=[],uv=[],idx=[],size=atlasSize[mat.source];geo.userData.grid=[w,h,reverse];
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
 let [x,y,z,s=i/w,t=j/h]=point(i/w,j/h,i,j);
 xyz.push(x,y,z);uv.push((mat.l+(mat.r-mat.l)*s+.5)/size[0],(mat.t+(mat.b-mat.t)*t+.5)/size[1]);
 if(i&&j){let d=i+j*(w+1),a=d-w-2,b=a+1,c=d-1;
 if(reverse)idx.push(a,b,c,c,b,d);else idx.push(a,c,b,b,c,d)}
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
 if(wrap){let n=geo.attributes.normal.array;for(let j=0;j<=h;j++)for(let k=0;k<3;k++){let s=3*j*(w+1)+k;n[s]=n[s+3*w]=(n[s]+n[s+3*w])*.5}}
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:mat.tint,side:T.DoubleSide}));mesh.name=name;mesh.userData.ink=mat;
 g.add(mesh);return mesh
}
// Ring list [height, half width, half depth, centre z, centre x, texture v].
function form(g,n,m,rows,count=16,edit=null,from=-pi,to=pi){
 let top=rows[0][0],bottom=rows.at(-1)[0];
 return grid(g,n,m,count,rows.length-1,(u,v,i,j)=>{
 let a=from+u*(to-from),[y,w,d,z=0,x=0,t=(top-y)/(top-bottom||1)]=rows[j];
 let p=[x+w*sin(a),y,z+d*cos(a),.5+.49*sin(a),t];
 if(edit)edit(p,a,j,u);return p
 },false,to-from>6.28)
}
function oval3(g,n,m,x,y,z,w,h,d,k=12,r=8,edit=null){
 let rows=[];for(let j=0;j<=r;j++){let b=pi*j/r,q=Math.max(.001,sin(b));rows.push([y+h*cos(b),q*w,q*d,z,x])}
 return form(g,n,m,rows,k,edit)
}
function rod(g,n,m,a,b,r,R=r,k=8){
 const dir=new T.Vector3(...b).sub(new T.Vector3(...a)),length=dir.length();
 let obj=form(g,n,m,[[length,.0001,.0001],[length,R,R],[0,r,r],[0,.0001,.0001]],k);
 obj.position.set(...a);obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return obj
}
function button3(g,n,m,x,y,z,r){
 let o=oval3(g,n,bronze,x,y,z,r*1.08,r*1.08,.017,16);
 oval3(g,n+' relief',m,x,y,z+.009,r,r,.015,18,9)
}
function sword3(g){
 const h=joint(g,'Sword · hand forged',0,-.01,.005);h.rotation.x=1.04;h.rotation.z=-.28;
 rod(h,'Grip',strap,[0,-.135,0],[0,.14,0],.022,.021,12);
 for(let i=-4;i<=4;i++)rod(h,'Wire wrap',bronze,[0,i*.025,0],[0,i*.025+.003,0],.0225,.0225);
 oval3(h,'Pommel',bronze,0,.16,0,.036,.039,.036);
 for(let i of [-1,1]){
 rod(h,'Guard',bronze,[0,-.113,0],[.135*i,-.13,0],.025,.012);
 oval3(h,'Quillon',gold,.135*i,-.13,0,.016,.018,.018)
 }
 oval3(h,'Collar',bronze,0,-.12,0,.048,.029,.028);
 h.edge=joint(h,'Sword steel');
 form(h.edge,'Double edged blade',ink('hero',99,486,107,497,.92),[[-.13,.036,.011],[-.19,.034,.011],[-.80,.025,.008],[-.925,.0002,.0002]],4);
 for(let s of [-1,1])rod(h.edge,'Fuller',paint(0x7a7770,.63),[0,-.14,s*.012],[0,-.8,s*.008],.004,.001,6)
 return h
}
function sabaHead(g){
 let h=joint(g,'Saba portrait head',0,.593,.019);
 // Head outline reconstructed from front and the two side photographs.
 let rings=[[.282,.007,.009],[.271,.046,.055],[.253,.078,.086],[.233,.091,.105],[.211,.093,.107],[.183,.091,.106],[.162,.089,.101],[.144,.085,.097],[.124,.081,.094],[.103,.080,.091],[.083,.071,.086],[.067,.061,.074],[.052,.031,.045],[.049,.004,.011]];
 let m=ink('saba-front',146,203,521,763,.035),sideR=ink('saba-right',130,261,587,812,.035),sideL=ink('saba-left',96,266,567,804,.035);
 function edit(p,a,j){let y=p[1],x=p[0],q=cos(a),G=(x,y,a,b)=>Math.exp(-x*x/(a*a)-y*y/(b*b));
 if(q>0)p[2]+=.019*G(x,y-.139,.018,.035)+.011*G(x,y-.126,.02,.012)-.006*G(Math.abs(x)-.039,y-.166,.026,.012);
 p[3]=clamp(.5+x/.195,.01,.99);p[4]=clamp((.282-y)/.233,.01,.99)}
 form(h,'Saba detailed front',m,rings,34,edit,-pi/2,pi/2);
 form(h,'Saba right profile',sideR,rings,22,(p,a,j)=>{edit(p,a,j);p[3]=clamp(.6+p[2]*3.4,.03,.97)},pi/2,pi);
 form(h,'Saba left profile',sideL,rings,22,(p,a,j)=>{edit(p,a,j);p[3]=clamp(.42-p[2]*3.4,.03,.97)},pi,1.5*pi);
 let hair=ink('saba9',247,20,288,35,0,0xaca49b);
 form(h,'Short textured hair',hair,[[.291,.006,.007],[.278,.053,.059],[.263,.085,.092],[.243,.099,.108],[.227,.098,.106]],28,(p,a,j)=>{p[1]+=.006*sin(a*9+j);p[2]+=.005*sin(a*11+j)});
 for(let sign of [-1,1]){oval3(h,'Ear',skin,sign*.092,.148,-.005,.016,.031,.023,12,8);let mo=oval3(h,'Mustache',ink('saba-front',231,597,278,637),sign*.030,.111,.104,.037,.010,.014,14,7);mo.rotation.z=-sign*.27}
 oval3(h,'Lips',paint(0x8d5046),0,.097,.095,.024,.003,.006,12,4);form(h,'Embossed headband',ink('saba9',242,42,293,57,.48),[[.244,.101,.111],[.223,.101,.111]],32);button3(h,'Headband medallion',gold,0,.233,.113,.014);
 form(h,'Neck',skin,[[.086,.067,.065],[.01,.087,.08],[-.078,.105,.09]],18);
 return h;
}
const headProfile=[[18,0,0,0],[20,13,16,0],[24,22,25,0],[30,30,35,0],[38,34,40,1],[47,36,44,1],[54,36,45,1],[59,36,46,1],[63,36,44,1],[67,36,42,1],[71,36,43,1],[75,36,44,1],[79,35,43,2],[83,34,41,3],[87,33,40,3],[91,31,39,3],[97,30,37,4],[102,28,36,6],[109,23,32,7],[115,14,22,9],[119,1,2,10]];
// Project the existing portrait onto the face only. Wrap the rest of the skull
// in forehead skin, keeping the atlas background and beard off the crown.
function ediseuSkin(im){
 const [w,h]=atlasSize.ediseuSkin,data=new Uint32Array(w*h);
 const ease=(v,a,b)=>{let t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
 function sample(x,y,k){
  let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,b=i+j*im.w;
  const c=n=>im.data[n]>>>k&255;
  return ((1-u)*c(b)+u*c(b+1))*(1-v)+((1-u)*c(b+im.w)+u*c(b+im.w+1))*v
 }
 const undertone=[.008,.042,.075];
 const base=[0,8,16].map(k=>{
  let sum=0;
  for(let v=32;v<44;v++)for(let u=266;u<301;u++)sum+=sample(u,v,k);
  return sum/(12*35)
 });
 for(let j=0;j<h;j++){
  let y=18+101*j/(h-1),i=1;
  while(i<headProfile.length-1&&headProfile[i][0]<y)i++;
  const [v0,x0]=headProfile[i-1],[v1,x1]=headProfile[i],width=x0+(x1-x0)*(y-v0)/(v1-v0);
  for(let u=0;u<w;u++){
   const a=2*pi*(u/(w-1)-.5),x=sin(a)*width;
   const mask=ease(y,32,51)*ease(cos(a),.05,.53)*(1-ease(Math.abs(x),29,33));
   const shade=1-.105*ease(y,46,103)-.022*(1-cos(a))*ease(y,22,65);
   const warmth=ease(y,32,77);
   let pixel=0xff000000;
   for(let k=0;k<24;k+=8){
    let skinTone=(base[k>>3]+.12*(sample(283+.46*x,32+(y-18)*.14,k)-base[k>>3]))*shade*(1-warmth*undertone[k>>3]);
    let face=sample(283+x*72/78,y,k);
    pixel|=Math.round(skinTone+(face-skinTone)*mask)<<k
   }
   data[j*w+u]=pixel
  }
 }
 return {w,h,data}
}
// Bake fine curved strands into the beard once. Stronger silver at the temples,
// scattered shorter threads through the chin. No extra transparent geometry.
function beardAtlas(im){
 const [w,h]=atlasSize.ediseuBeard,data=new Uint32Array(w*h);
 let seed=4377;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h;
  // Keep pale details of the original portrait from stretching into stripes.
  const src=im.data[(256+Math.floor(53*u))+(111+Math.floor(32*v))*im.w];
  const tone=Math.round(16+.48*Math.min(53,src&255)+5*random()+2*sin(.59*x+v*5));
  data[x+w*y]=0xff000000|tone|(tone-6)<<8|(tone-9)<<16
 }
 for(let i=0;i<1410;i++){
  const start=random()*w,top=Math.floor(random()*(h+55))-55;
  const side=Math.abs(start/w-.5)*2;
  const silver=random()<.047+.13*side*side,weight=silver?.52+.38*random():.19;
  const color=silver?142+70*random():15+random()*52;
  const len=30+random()*91,phase=random()*pi*2;
  for(let j=0;j<len;j++){
   const y=top+j;if(y<0||y>=h)continue;
   const px=start+(w*.5-start)*j*.00068+1.4*sin(phase+.096*j)+.46*sin(phase+.26*j);
   const f=weight*sin(pi*j/len)**.6;
   for(let x=Math.floor(px);x<=Math.ceil(px);x++){
    if(x<0||x>=w)continue;
    const k=x+w*y,src=data[k],a=f*(1-Math.abs(px-x));
    let c=0xff000000;
    for(let b=0;b<24;b+=8)c|=Math.round((src>>>b&255)*(1-a)+(color-b*.43)*a)<<b;
    data[k]=c
   }
  }
 }
 return {w,h,data}
}
function makeHead(g){
 const h=joint(g,'Head',0,.593,.019),rings=headProfile;
 const face=ink('ediseuSkin',0,0,383,191,.08);
 // More samples along the brow, eyelids, nostrils and cheek transition.
 const fine=[];
 for(let i=0;i<rings.length;i++){
  if(i&&rings[i][0]>=54&&rings[i][0]<=97)fine.push(rings[i].map((v,k)=>(v+rings[i-1][k])*.5));
  fine.push(rings[i])
 }
 function relief(p,a,i,u){
  const [v]=fine[i],x=p[0]*396,d=Math.abs(x),q=cos(a);
  const spot=(dx,dy,w,h)=>Math.exp(-(dx*dx/(w*w)+dy*dy/(h*h)));
  p[3]=u;
  if(q<0){
   const back=clamp(-q*2,0,1),fade=back*back*(3-2*back);
   const depth=46*Math.sqrt(Math.max(0,1-((v-62)/(v<62?44:58))**2));
   p[2]+=(q*depth/396-p[2])*fade
  }
  const nose=spot(x,v-76,5,18)*9+spot(x,v-83,7,5)*10+spot(d-7,v-85,4,3)*5;
  const brow=spot(d-14,v-62,12,3.5)*3.8-spot(d-15,v-68,9,4)*4.5;
  const cheek=spot(d-19,v-77,11,7)*4+spot(x,v-99,10,5)*4;
  p[2]+=(nose+brow+cheek)*clamp(q*4,0,1)/396
 }
 const skull=form(h,'Face',face,fine.map(([v,w,d,z])=>[(129-v)/396,w/396,d/396,z/396,0,(v-18)/101]),96,relief);
 // Only move the eyelid and pupil texels on the front of the face.
 const eyelids=[],uvFace=skull.geometry.attributes.uv;
 for(let j=0;j<fine.length;j++)for(let i=25;i<72;i++){
  const n=j*97+i,d=Math.abs(skull.geometry.attributes.position.getX(n)*396);
  const weight=Math.exp(-((d-15)**2)/47-((fine[j][0]-68)**2)/12);
  if(weight>.022)eyelids.push([n,uvFace.getX(n),uvFace.getY(n),weight])
 }
 h.glance=(t,turn,closed=0)=>{
  const blink=Math.max(closed,Math.max(0,cos(t*1.78+.39*sin(1.42*t)+.51))**162);
  const look=.003*Math.tanh(7*sin(1.65*t))+.012*turn;
  for(const [n,u,v,w] of eyelids)uvFace.setXY(n,u+look*w,v-.051*blink*w);
  uvFace.needsUpdate=true
 };
 // The duplicated pole and seam samples must light as one continuous surface.
 for(let i=0;i<=96;i++)skull.geometry.attributes.normal.setXYZ(i,0,1,0);
 // Relax the nape normals toward the neck and remove the hard rings
 // left by the sparse silhouette samples behind the ears.
 const normals=skull.geometry.attributes.normal;
 const n=new T.Vector3();
 for(let j=1;j<fine.length;j++)for(let i=0;i<=96;i++){
  const a=pi*(i/48-1),z=cos(a),v=fine[j][0];
  const w=clamp((.39-z)*2.5,0,1),k=j*97+i;
  if(!w)continue;
  const y=clamp((61-v)/45,-.51,1)*(1-clamp((v-80)/25,0,1));
  const f=Math.sqrt(1-y*y);
  n.fromBufferAttribute(normals,k).lerp(new T.Vector3(sin(a)*f,y,z*f),w).normalize();
  normals.setXYZ(k,n.x,n.y,n.z)
 }
 for(let s of [-1,1]){
 // A tapered helix, recessed concha and soft lobe in the same skin as the temple.
 const ear=joint(h,'Ear',s*.089,.141,-.008);
 ear.rotation.z=-s*.15;ear.rotation.x=-.22;
 const flesh=ink('ediseuSkin',43,71,69,146,.035,0xfff6ef);
 oval3(ear,'Pinna',flesh,0,0,0,.013,.033,.019,24,20,(p,a)=>{
  const y=p[1]/.033,z=p[2]/.019;
  p[2]*=.91+.21*y;
  if(s*p[0]>0){
   const d=Math.hypot((z-.11)*.97,(y-.06)*1.08);
   p[0]+=s*(.0043*Math.exp(-((d-.77)**2)/.012)-.006*Math.exp(-d*d/.15)+.0018*Math.exp(-((d-.45)**2)/.013))
  }
 });
 oval3(ear,'Tragus',flesh,s*.008,-.004,.010,.004,.006,.004,9,6);
 oval3(ear,'Ear hollow',ink('ediseuSkin',44,110,55,148,0,0xd4aca0),s*.0065,-.001,.004,.0015,.006,.004,12,8);
 }
 const neck=form(h,'Neck',ink('ediseuSkin',4,133,64,190,.065),[
  [.126,.071,.076,-.008],[.091,.073,.076,-.009],[.058,.076,.076,-.008],
  [.018,.084,.08,-.008],[-.024,.096,.087,-.006],[-.079,.11,.091]],40);
 // At the nape, keep the light continuous across the two overlapping meshes.
 const nn=neck.geometry.attributes.normal;
 for(let j=0;j<4;j++)for(let i=0;i<=40;i++){
  const a=pi*(i/20-1),k=j*41+i,y=[-.45,-.37,-.14,.06][j];
  const f=Math.sqrt(1-y*y);
  n.fromBufferAttribute(nn,k).lerp(new T.Vector3(sin(a)*f,y,cos(a)*f),clamp((.4-cos(a))*2,0,1)).normalize();
  nn.setXYZ(k,n.x,n.y,n.z)
 }

 let beard=h.beard=joint(h,'Beard',0,.093,.001);
 const saltPepper=ink('ediseuBeard',0,0,383,191,.06);
 // Keep the top of the sideburn fixed beside the ear. The lower edge
 // overlaps the jaw even when the chin moves during speech.
 for(const side of [-1,1]){
  form(h,'Sideburn',saltPepper,[
   [.159,.004,.012,.017,.088*side],[.143,.006,.017,.020,.088*side],
   [.121,.010,.026,.024,.084*side],[.098,.015,.040,.036,.079*side],
   [.069,.022,.049,.051,.074*side],[.043,.019,.041,.061,.067*side]
  ],18,(p,a,j)=>{
   p[3]=.5+side*(.37-.108*cos(a));p[4]=.06+j*.10;
   p[1]+=.0022*cos(a*5+j*.3)
  })
 }
 form(beard,'Chin beard',saltPepper,[
  [.015,.086,.046,.042],[-.012,.094,.061,.055],[-.046,.098,.067,.069],
  [-.081,.092,.063,.090],[-.11,.077,.050,.114],[-.14,.050,.034,.134],
  [-.158,.023,.021,.151],[-.167,.012,.012,.155]
 ],44,(p,a,j)=>{
  const front=Math.max(0,cos(a));
  if(j<2)p[1]-=(j?.017:.042)*front**3;
  p[2]+=.0026*sin(13*a+j*.23)+.0015*sin(21*a-j*.19);
  p[3]=.5+a*.156;p[4]=j/7
 });
 for(const side of [-1,1]){
  const lip=oval3(beard,'Moustache',blackHair,side*.029,.001,.113,.036,.010,.012,14);
  lip.rotation.z=-side*.32
 }
 // The plait pivots at the chin, independently of the armour and collar.
 const braid=h.plait=joint(beard,'Plait',0,-.156,.151);
 for(const side of [-1,1]){
  form(braid,'Woven strand',blackHair,Array.from({length:19},(_,i)=>{
   const t=i/18,a=t*pi*4.5,r=.011-.003*t;
   return [-.10*t,r,r,.007*side*cos(a),.009*side*sin(a)]
  }),8)
 }
 form(braid,'Beard clasp',gold,[[-.092,.015,.015],[-.096,.016,.016],[-.108,.014,.014],[-.111,.015,.015]],14);
 form(braid,'Beard tassel',blackHair,[[-.108,.011,.011],[-.125,.016,.016],[-.15,.012,.011],[-.16,.002,.003]],14);
 return h
}
function tailor(r){
 let g=r.torso,saba=r.saba,foe=r.foe,armor=foe?ink('guards',1332,205,1521,320,.51):saba?ink('saba9',212,236,251,318,.22):ink('hero',211,170,355,362,.54);
 form(g,'Lamellar cuirass',armor,[[.54,.09,.091],[.519,.18,.127],[.464,.267,.152],[.39,.261,.167],[.331,.241,.161],[.286,.219,.146],[.248,.209,.144],[.185,.19,.143],[.122,.202,.15],[.055,.207,.161],[-.01,.22,.155],[-.036,.12,.13]],32,foe||saba?null:(p,a,j,u)=>{
  // Sample clean plate columns to either side of the portrait's painted braid.
  // Mirror the unadorned metal across the sternum above the lower belt.
  if(j<=5)p[3]=(.5-Math.abs(sin(a))*.50)*.30+.655
 });
 for(let y of [.406,.331,.22,.151]){
 let d=y>.3?.164:.146,w=y>.37?.26:y>.3?.24:y>.2?.207:.199;
 form(g,'Bound plates',foe?steel:strap,[[y+.006,w,d],[y,w+.005,d+.006],[y-.006,w,d]],28)
 }
 form(g,'Belt',ink('hero',217,318,350,353,.18),[[.123,.211,.158],[.109,.222,.167],[.047,.225,.169],[.036,.217,.165]],32);
 oval3(g,'Buckle',ink('hero',249,321,302,347,.81),0,.081,.165,.078,.039,.016,18);
 for(let side of [-1,1]){
 let o=joint(g,'Belt pouch',.216*side,.035,.043);o.rotation.y=side*.98;
 form(o,'Pouch',ink('hero',202,355,229,395,.22),[[.054,.037,.016],[.04,.061,.037],[-.092,.056,.033],[-.103,.046,.023]],14);
 button3(o,'Stud',bronze,0,-.001,.035,.012)
 }
 if(saba){outfitSaba(r);for(let side of [-1,1]){
 let panel=grid(g,'Embroidered split tunic',ink('saba9',187,433,263,607),10,9,(u,v)=>[side*(.025+u*(.20+.035*v)),.025-v*.59,.169+v*.041-.025*u*u,u,v]);
 let back=grid(g,'Scale skirt',armor,9,7,(u,v)=>[side*(.018+u*.215),.025-v*.145,.178-.035*u*u,u,v]);
 }form(g,'Amber pendant',gold,[[.425,.014,.009,.184],[.395,.019,.012,.188],[.377,.002,.002,.18]],12)}
 if(!foe){
 grid(g,'Shoulder baldric',strap,2,16,(u,v)=>{let x=-.215+.385*v+.053*(u-.5),y=.481-.397*v-.039*(u-.5),w=.267-.06*v;
 return [x,y,.021+(.15+.018*sin(v*pi))*Math.sqrt(Math.max(.05,1-x*x/w/w)),u,v]});
 for(let x of [-.128,.045]){
 let b=joint(g,'Strap buckle',x,.259-x,.19-.46*Math.abs(x));b.rotation.z=.76;
 for(let s of [-1,1]){rod(b,'Edge',gold,[s*.031,-.021,0],[s*.031,.021,0],.004);rod(b,'Edge',gold,[-.031,s*.021,0],[.031,s*.021,0],.004)}
 }
 }
}
// A two-bone reach in chest coordinates. The wrist remains a child of the
// lower arm, and a moving elbow pole keeps both hands clear of the face.
function coatReach(arm,d,x,y,z,amount){
 const {shoulder,elbow,hand}=arm;
 const target=new T.Vector3(x,y,z).sub(shoulder.position);
 const a=elbow.position.length(),b=hand.position.length();
 const len=clamp(target.length(),Math.abs(a-b)+.001,a+b-.001);
 target.normalize();
 const along=(len*len+a*a-b*b)/(2*len);
 const pole=new T.Vector3(d*.84,-.35,.68);
 const upper=pole.addScaledVector(target,-target.dot(pole)).normalize()
  .multiplyScalar(Math.sqrt(Math.max(0,a*a-along*along))).addScaledVector(target,along);
 const lower=target.multiplyScalar(len).sub(upper);
 const q=new T.Quaternion().setFromUnitVectors(elbow.position.clone().normalize(),upper.normalize());
 shoulder.quaternion.slerp(q,amount);
 lower.applyQuaternion(q.invert()).normalize();
 elbow.quaternion.slerp(q.setFromUnitVectors(hand.position.clone().normalize(),lower),amount)
}
function stormCowl(r){
 const g=joint(r.head,'Hood sewn to mantle');
 const cloth=ink('mantle',163,168,398,558,.12,0xd3afaa);
 // y, width, depth, depth offset, half aperture. The opening narrows
 // into a projecting brow. Back folds disappear inside the shoulder wrap.
 const rows=[[.333,.014,.023,-.051,0],[.318,.081,.132,-.038,0],
  [.289,.114,.192,-.026,0],[.259,.126,.193,-.021,.31],
  [.213,.131,.185,-.019,.64],[.145,.137,.178,-.02,.8],
  [.067,.159,.176,-.028,.78],[.008,.188,.186,-.036,.74],
  [-.047,.206,.196,-.053,.84],[-.12,.248,.208,-.059,.85]];
 const surface=(v,i,j)=>{
  const [y,w,h,z,gap]=rows[j],a=gap+v*(2*pi-2*gap);
  const fold=.0019+.0084*(j/9)**2;
  return [sin(a)*(w+fold*cos(9*a+j*.22)),y-.007*cos(3*a),z+h*cos(a)+fold*cos(7*a)]
 };
 grid(g,'Storm hood',cloth,32,9,(u,v,i,j)=>surface(u,i,j));
 for(const d of [-1,1]){
  for(let j=2;j<9;j++){
   const a=surface(d<0?1:0,0,j),b=surface(d<0?1:0,0,j+1);
   rod(g,'Bound edge',ink('mantle',200,201,386,478,.14,0x913e3e),a,b,.009,.009,7);
   if(j<8)rod(g,'Ochre stitching',bronze,a.map((x,k)=>k===2?x+.008:x),b.map((x,k)=>k===2?x+.008:x),.0017,.0017,5)
  }
 }
 const drops=joint(g,'Beads of rain');
 for(let j=0;j<17;j++){
  const a=(j%2?.95:1.62)+sin(7*j)*.265;
  const y=.21-.014*j;
  oval3(drops,'Water',paint(0xc2bbc2,.98),(j%2?1:-1)*(.133+.034*j/17)*sin(a),y,.18*cos(a)-.021,.0022,.0039+j%3*.001,.0023,5,3)
 }
 return {g,drops}
}
function rainMantle(r,a,dt){
 if(a.greet){
  const v=a.greet;
  r.torso.rotation.x+=.112*v;r.head.rotation.x+=.159*v;
  coatReach(r.arms[0],-1,-.23,.297+.063*sin(now*4.37),.55,v)
 }
 const outdoor=a===player?!a.tavern&&!a.swimming&&!a.eagle&&!roomMix&&caveMix<.45:
  a.stageRole==='hero'&&!a.innGuest;
 const rain=a.rainScene?1:outdoor?globalThis.weatherManager?.rain||0:0;
 const cover=a.storyHood??(a===player&&!a.guardian?.met&&['road','cross'].includes(a.guardian?.step)?1:null);
 if(!r.hood&&rain<.12&&!cover)return;
 const hood=r.hood??=stormCowl(r);
 const busy=a.bout||a.attack||a.guard||a.dodge||a.flight||a.mountBlend!=null&&!a.mounted||
  a.song!=null||a.fishing||a.whistle>0||a.traverse||a.revel||a.greet||(!a.mounted&&(a.stow??.65)<.64);
 const goal=cover??(rain>.21?1:rain<.065?0:hood.goal||0);
 hood.goal=goal;
 if(hood.lift==null)hood.lift=a.stageRole?goal:0;
 if(a.stageRole||cover!=null)hood.lift=goal;
 else if(!busy||!outdoor||hood.lift>0&&hood.lift<1)
  hood.lift+=clamp(goal-hood.lift,-.79*dt,.81*dt);
 const v=hood.lift,k=seaSmooth((v-.18)/.61),arc=sin(pi*k);
 const grip=seaSmooth(v/.24)*(1-seaSmooth((v-.78)/.22));
 const {g,drops}=hood;
 g.visible=v>.17;
 // Roll the crown up the back of the skull before drawing it over the brow.
 g.scale.set(1,.13+.87*k,.51+.49*k);
 g.position.set(.004*sin(4*now)*rain,-.091*(1-k)+.144*arc,-.177*(1-k)-.098*arc);
 g.rotation.x=.43*(1-k)+.012*sin(3.41*now)*rain;
 drops.visible=rain>.32&&!a.passWind;drops.position.y=-.012*((now*1.5)%1);
 if(grip&&!busy&&(!a.stageRole||a.storyHood!=null)){
  r.head.rotation.x+=.26*grip;
  for(let j=0;j<2;j++){
   const d=j?1:-1;
   coatReach(r.arms[j],d,d*(.157+.046*(1-k)),.544+.26*k+.165*arc,-.121+.25*k,grip)
  }
 }
 const wet=Math.round(16*rain);
 if(wet!==hood.wet){
  hood.wet=wet;
  const f=wet/16,ink=r.cloak.userData.ink;
  ink.tint=(255-48*f)<<16|(255-89*f)<<8|(255-70*f)|0;ink.shine=.19*f
 }
}

function cape3(r){
 let g=r.torso,saba=r.saba;
 const fabric=saba?ink('saba9',966,231,1030,334):cloth;
 for(let s of [-1,1]){
 for(let i=0;i<3;i++){
 let wrap=joint(g,'Draped shoulder',s*(.205+i*.014),.512-i*.033,-.008);wrap.rotation.z=-s*(.19+i*.095);
 oval3(wrap,'Wool',fabric,0,0,0,.179,.061,.174,20,8,(p,a)=>p[1]+=.008*cos(5*a))
 }
 button3(g,'Cloak brooch',ink('hero',213,169,231,184,.87),s*.157,.47,.162,.038)
 }
 for(let i=0;i<3;i++)oval3(g,'Folded cowl',fabric,0,.528-i*.029,-.102,.177+.031*i,.05,.087+i*.017,24,8,(p,a)=>p[1]-=.063*Math.max(0,-cos(a)));
 let m=saba?ink('saba9',985,433,1215,653):ink('mantle',112,106,439,644);
 let clothMesh=grid(g,'Embroidered travelling cloak',m,38,28,(u,v)=>{
 let q=u*2-1,f=Math.abs(q),t=v**.64;
 let width=.157+.165*Math.min(1,v*7.5)+.117*t;
 let y=.577-.120*f*f*(1-v)**6-v*(1.276-.223*q*q);
 let z=-.134-.147*Math.min(1,v*3)-.204*t+f*f*(.159+.142*t)+(.009+.032*t)*cos(q*15+.32*sin(12*v))-.022*sin(v*30-q*q*4)*(1-v)**4;
 let x=width*q;
 return [x,y,z,.5+.47*q*(.46+.54*Math.min(1,v*8)),clamp((.576-y)/1.298,.02,.992)]
 },true);r.cloak=clothMesh;r.base=clothMesh.geometry.attributes.position.array.slice();

 if(saba){
 const q=joint(g,'Quiver',-.085,.251,-.421);r.quiver=q;q.rotation.z=.53;
 rod(q,'Quiver',ink('saba9',1090,235,1137,300,.26),[0,-.208,0],[0,.292,0],.055,.067,14);
 for(let y of [-.194,.265])rod(q,'Rim',bronze,[0,y,0],[0,y+.015,0],.068,.068,14);
 for(let i=-2;i<=2;i++){let u=i*.02;rod(q,'Arrow',bronze,[u,.27,0],[1.8*u,.51,.06],.005);rod(q,'Fletching',leather,[u*1.6,.42,.039],[1.85*u,.53,.06],.017,.009)}
 }
}
function leg3(r,s){
 const hero=!r.foe&&!r.saba, hip=joint(r.body,s<0?'Thigh.R':'Thigh.L',s*.133,.954,0);
 const knee=joint(hip,s<0?'Knee.R':'Knee.L',0,-.414,.016),ankle=joint(knee,'Ankle',0,-.393,-.013);
 form(hip,'Breeches',dark,[[.097,.107,.105],[.02,.13,.15],[-.19,.116,.135],[-.257,.118,.129],[-.318,.127,.116],[-.348,.116,.125],[-.37,.101,.112],[-.412,.084,.089],[-.451,.067,.082]],18,(p,a,j)=>{if(j>3)p[1]+=.012*sin(3*a+j)});
 let skirt=hero?ink('hero',178,359,257,518,.47):r.foe?ink('guards',1319,390,1371,571,.36):ink('guards',768,382,862,667);
 form(hip,'Tassets',r.saba?ink('saba9',201,426,254,585):skirt,[[.158,.113,.139],[.109,.124,.156],[.033,.129,.172],[-.047,.135,.178],[-.121,.139,.192],[-.189,.141,.196],[-.224,.142,.2]],20,(p,a)=>{p[0]+=s*.005;p[2]-=.015});
 form(hip,'Tunic hem',hero?cloth:dark,[[-.141,.145,.182],[-.241,.146,.192],[-.252,.15,.194]],18,(p,a)=>p[1]+=.007*sin(5*a));
 oval3(knee,'Knee',leather,0,0,0,.098,.095,.105);
 form(knee,'Greaves',r.saba?ink('saba9',177,691,236,796):hero?ink('hero',190,595,224,719,.59):leather,[[.007,.082,.083],[-.057,.094,.102],[-.098,.091,.098],[-.15,.086,.092],[-.244,.075,.076],[-.338,.063,.074],[-.384,.067,.067],[-.413,.06,.059]],18);
 for(let y of [-.086,-.236,-.319]){
 let d=y>-.15?.1:y>-.25?.079:.072;
 form(knee,'Greave strap',strap,[[y+.011,d,d+.004],[y-.012,d,d+.005]],16);
 button3(knee,'Rivet',bronze,d*s*.76,y,d*.69,.009)
 }
 if(!r.saba)oval3(knee,'Poleyn',hero?ink('hero',183,556,240,608,.73):steel,0,-.003,.075,.078,.071,.041,14,9);
 form(ankle,'Leather boot',ink('hero',185,735,220,793),[[.057,.065,.07],[.014,.072,.093,.012],[-.044,.078,.143,.059],[-.075,.079,.162,.077],[-.119,.083,.163,.077],[-.127,.065,.13,.077]],18,(p,a,j)=>p[0]+=s*Math.max(0,p[2])*.17);
 form(ankle,'Sole',blackIron,[[-.111,.082,.161,.078],[-.139,.081,.16,.078],[-.14,.001,.001,.078]],18,(p)=>p[0]+=s*Math.max(0,p[2])*.17);
 return {hip,knee,ankle,
  thighRest:new T.Quaternion().setFromUnitVectors(knee.position.clone().normalize(),legDown),
  shinRest:new T.Quaternion().setFromUnitVectors(ankle.position.clone().normalize(),legDown),
  bootRest:new T.Quaternion()}
}
function arm3(r,s){
 const shoulder=joint(r.torso,s<0?'Upper arm.R':'Upper arm.L',s*.266,.411,0);
 const elbow=joint(shoulder,'Elbow',0,-.326,0),hand=joint(elbow,'Hand',0,-.29,.018);
 let armor=r.foe?steel:r.saba?ink('saba9',144,265,176,333):chain;
 form(shoulder,'Hauberk',armor,[[.079,.035,.061],[.047,.092,.095],[-.012,.106,.108],[-.069,.102,.11],[-.139,.091,.093],[-.246,.076,.081],[-.315,.079,.075],[-.359,.054,.057]],18);
 form(shoulder,'Pauldron',r.foe?steel:r.saba?armor:ink('hero',150,245,200,271,.42),[[-.087,.108,.108],[-.142,.107,.113],[-.157,.102,.109]],20);
 for(let y of [-.086,-.151])form(shoulder,'Edging',bronze,[[y,.108,.114],[y-.005,.108,.114]],18);
 oval3(elbow,'Mail',armor,0,-.023,0,.081,.092,.079);
 form(elbow,'Vambrace',r.foe?steel:r.saba?ink('saba9',130,361,168,419,.28):ink('hero',131,313,152,373,.57),[[-.018,.078,.077],[-.041,.085,.085],[-.066,.082,.081],[-.188,.063,.065],[-.232,.058,.061],[-.254,.055,.058]],18);
 for(let y of [-.056,-.23]){let w=y>-.1?.086:.061;form(elbow,'Rim',bronze,[[y,w,w],[y-.006,w,w]],16)}
 oval3(hand,'Glove',gloves,0,-.008,0,.057,.098,.054);
 let closed=s===-1||r.foe||r.saba;
 for(let j=0;j<4;j++){
 let z=(j-1.5)*.027,l=.066-.004*(j-1)**2;
 rod(hand,'Finger',gloves,[s*.032,-.03,z],[s*.03,-.03-l,z-.007],.021,.016,8);
 rod(hand,'Fingertip',gloves,[s*.03,-.03-l,z-.007],[closed?-s*.027:s*.011,-.044-l-(closed?0:.032),z-.015],.017,.012,8)
 }
 oval3(hand,'Thumb',gloves,-s*.035,-.016,.048,.024,.046,.025);
 let sword;
 if(s<0&&!r.saba)sword=sword3(hand);
 if(s>0&&r.foe){
 const shield=joint(hand,'Round shield',.039,.08,.104);
 shield.rotation.y=.61;
 oval3(shield,'Embossed shield',ink('guards',1492,277,1654,546,.52),0,0,0,.325,.415,.073,28,16);
 button3(shield,'Boss',bronze,0,0,.061,.077)
 }
 if(s>0&&r.saba){
 const bow=joint(hand,'Recurve bow',0,0,.04);
 for(let i=-10;i<10;i++){
 const spot=j=>[0,j*.073,.16-.39*(j/10)**2+.055*cos(j*.58)];
 rod(bow,'Yew',strap,spot(i),spot(i+1),.018,.018,6)
 }
 rod(bow,'String',bronze,[0,-.73,-.18],[0,.73,-.18],.002)
 }
 return {shoulder,elbow,hand,sword}
}
// The scabbard pivots from the belt and trails beside the saddle.
// The mouth is its local origin. The blade points along negative local Y.
function beltSword(r){
 const mount=joint(r.torso,'Belt hanger',-.187,.075,-.081);
 const sheath=joint(mount,'Leather scabbard',-.108,-.070,-.034);
 const hide=ink('hero',197,695,219,723,.17,0xb9957d);
 rod(mount,'Suspension strap',hide,[0,.017,0],[-.106,-.084,-.038],.024,.019);
 rod(mount,'Suspension strap',strap,[.035,-.012,-.036],[-.107,-.088,-.046],.017,.019);
 oval3(mount,'Belt rivet',bronze,-.013,0,0,.018,.023,.022);
 form(sheath,'Tooled leather',hide,[[0,.047,.026],[-.18,.046,.025],[-.635,.037,.021],[-.79,.02,.016],[-.82,.004,.003]],12);
 form(sheath,'Bronze throat',bronze,[[0,.002,.002],[0,.052,.031],[-.011,.052,.031],[-.018,.049,.029],[-.046,.049,.028]],16);
 form(sheath,'Chape',bronze,[[-.706,.035,.024],[-.73,.034,.023],[-.795,.023,.018],[-.825,.009,.009],[-.829,.001,.001]],12);
 for(const y of [-.067,-.092])form(sheath,'Binding',gold,[[y,.048,.027],[y-.006,.048,.027]],12);
 return {mount,sheath,grip:new T.Vector3(),target:new T.Vector3(),line:new T.Vector3(),
  upper:new T.Vector3(),lower:new T.Vector3(),carry:new T.Quaternion(),handQ:new T.Quaternion(),
  shoulderQ:new T.Quaternion(),elbowQ:new T.Quaternion(),bladeQ:new T.Quaternion()}
}
// Stow amount runs from zero in the palm to .64 at full release.
// A second strike reverses the current motion without snapping to the belt.
function drawBlade(elapsed,from=.64){
 return from*clamp(1-elapsed/.165,0,1)
}
function weaponPose(r,a){
 const kit=r.weapon,{mount,sheath,grip,target,line,upper,lower,carry,handQ,shoulderQ,elbowQ,bladeQ}=kit;
 const {shoulder,elbow,hand,sword}=r.arms[0];
 const ride=a.mounted?1:a.mountBlend||0;
 // A single sword slides through the same belt socket on foot and on horseback.
 const progress=a.mounted||a.atSea||a.innGuest?1:Math.max(a.stow??.64,a.swordBlend??0);
 const ease=(l,h)=>{let t=clamp((progress-l)/(h-l),0,1);return t*t*(3-2*t)};
 const lift=ease(0,.27),insert=ease(.27,.49),release=ease(.49,.64);
 // Stand the sheath up to receive the point, then lay it back for riding.
 sheath.rotation.set(.66+.58*ride+.05*(1-lift),1.52,-.12-.15*ride,'XZY');
 mount.position.y=.075+.025*ride;
 sword.edge.visible=insert<1;
 shoulder.rotation.z-=.13*ride;
 if(!lift&&!a.attack&&!a.guard){
  // Keep the backswing outside the brass throat when running.
  shoulder.rotation.z-=.17*clamp(shoulder.rotation.x*4,0,1)
 }
 if(insert===1){
  if(sword.parent!==sheath)sheath.add(sword);
  sword.position.set(0,.15,0);sword.quaternion.identity();
  if(release===1)return
 }else{
  if(sword.parent!==hand)hand.add(sword);
  sword.position.set(0,-.01*(1-lift),.005*(1-lift));
  if(!lift)return
 }
 // Calculate in torso space, so a turning player or an inclined road cannot
 // pull the hand off the grip. The same path runs backwards on dismount.
 handQ.copy(shoulder.quaternion).multiply(elbow.quaternion).multiply(hand.quaternion);
 carry.copy(handQ).multiply(sword.quaternion);
 grip.set(0,.94-.79*insert,0).applyQuaternion(sheath.quaternion).add(sheath.position).add(mount.position);
 target.copy(hand.position).applyQuaternion(elbow.quaternion).add(elbow.position)
  .applyQuaternion(shoulder.quaternion).add(shoulder.position).lerp(grip,lift);
 const sweep=4*lift*(1-lift);
 target.x-=.13*sweep;target.z+=.256*sweep;
 // Two rigid segments with an outward elbow pole, retaining the exact wrist
 // offset from the rig. Blend the free arm back into the mounting pose.
 line.copy(target).sub(shoulder.position);
 const length=line.length(),bicep=elbow.position.length(),forearm=hand.position.length();
 line.normalize();
 const reach=clamp(length,.04,bicep+forearm-.00001);
 const along=(reach*reach+bicep*bicep-forearm*forearm)/(2*reach);
 upper.set(-1,-.42,-.64);upper.addScaledVector(line,-upper.dot(line)).normalize()
  .multiplyScalar(Math.sqrt(Math.max(0,bicep*bicep-along*along))).addScaledVector(line,along);
 lower.copy(line).multiplyScalar(reach).sub(upper);
 shoulderQ.setFromUnitVectors(target.copy(elbow.position).normalize(),upper.normalize());
 lower.applyQuaternion(handQ.copy(shoulderQ).invert()).normalize();
 elbowQ.setFromUnitVectors(target.copy(hand.position).normalize(),lower);
 const hold=ease(0,.09)*(1-release);
 shoulder.quaternion.slerp(shoulderQ,hold);
 elbow.quaternion.slerp(elbowQ,hold);
 if(insert<1){
  handQ.copy(shoulder.quaternion).multiply(elbow.quaternion).multiply(hand.quaternion);
  bladeQ.copy(carry).slerp(sheath.quaternion,lift);
  sword.quaternion.copy(handQ.invert()).multiply(bladeQ)
 }
}
// Soles to crown, using the spine, neck and head profile in the playable rig.
const standingScale=1.095;
function human(name){
 let body=joint(null,name),torso=joint(body,'Spine',0,1.09,0);
 const r={body,torso,saba:name==='saba',foe:name==='raider',legs:[],arms:[]};
 tailor(r);if(!r.foe){r.head=r.saba?sabaHead(torso):makeHead(torso);cape3(r)}
 if(r.foe){
 r.head=joint(torso,'Helm',0,.655,0);
 form(r.head,'Iron helmet',ink('guards',1359,14,1444,159,.62),[[.213,.004,.004],[.161,.052,.064],[.109,.104,.123],[.087,.108,.135],[.021,.11,.128],[-.083,.119,.133],[-.146,.139,.156]],26)
 }
 for(let s of [-1,1]){r.legs.push(leg3(r,s));r.arms.push(arm3(r,s))}
 if(name==='ediseu')r.weapon=beltSword(r);
 return r
}
// Both walkers measure a stride in metres. Their meshes have different
// proportions and the archer's bones point up the local Y axis.
const walkerBuild={
 ediseu:{hip:.133,height:.954,sole:.14,upper:Math.hypot(.414,.016),lower:Math.hypot(.393,.013),
  width:.131,stride:1.51,sprint:3.12,sx:1.042,sy:standingScale},
 saba:{hip:.095,height:.94,sole:.11,upper:Math.hypot(.41,.035),lower:Math.hypot(.42,.034),
  width:.112,stride:1.39,sprint:2.88,sx:sabaScale,sy:sabaScale}
};
function onFoot(a){
 return !a.mounted&&a.mountBlend==null&&!a.traverse&&!a.flight&&!a.eagle&&!a.atSea&&!a.launch&&!a.dive&&
  !a.attack&&!a.dodge&&!a.guard&&!a.row&&!a.fireTask&&!a.revel&&a.dance==null&&a.song==null&&
  !a.seat&&!a.petBear&&!a.petFox&&!a.petCat&&!a.catMeal?.kneel&&!a.petPenguin&&!a.fishing&&!a.reeling
}
// Stride length grows with speed. Blend the pose separately so steps keep
// their cadence while the runner shifts weight into the first push-off.
function runWeight(speed,build){
 const x=clamp((speed-2.23)/(build===walkerBuild.ediseu?4.33:3.22),0,1);
 return x*x*(3-2*x)
}
function walkStride(build,speed){
 const x=clamp((speed-2.23)/3.32,0,1);
 return (build.stride+(build.sprint-build.stride)*x)*clamp(speed/1.68,.51,1)
}
// Damped throttle for the extra speed from Shift. Integrate analytically
// so a tap, reversal or missed frame can never restart the stride.
const footSprintSpeed=5.55*1.2;
function runningPace(p,dash,dt){
 const target=dash?1:0,w=12,delta=(p.runDrive||0)-target;
 const v=(p.driveRate||0)+w*delta,k=Math.exp(-w*dt);
 p.driveRate=(v-w*(delta+v*dt))*k;
 p.runDrive=target+(delta+v*dt)*k;
 return 2.06+(footSprintSpeed-2.06)*p.runDrive
}
function walkingGrade(a,distance){
 if(a.innGuest||a.roof||distance>18)return null;
 const sa=sin(a.angle),ca=cos(a.angle),dx=floorLevel(a.x+.5,a.s)-floorLevel(a.x-.5,a.s);
 const ds=floorLevel(a.x,a.s+.5)-floorLevel(a.x,a.s-.5);
 return {forward:clamp(-sa*dx+ca*ds,-.45,.45),cross:clamp(-ca*dx-sa*ds,-.44,.44)}
}
// Cubic segments specify value and velocity at each end of the swing.
function strideArc(t,a,b,va,vb){
 return a+(b-a)*t*t*(3-2*t)+t*(1-t)*(va*(1-t)-vb*t)
}
function footPath(build,phase,side,amount,run,length,grade,contact,out={}){
 const t=(phase/(2*pi)+(side>0?0:.5)+1)%1;
 // Keep the original touchdown fixed while the other foot accelerates.
 // Remaining distance is an estimate until that foot actually lands.
 const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 const walked=contact?contact.distance*amount:t*length;
 const plantRun=contact?contact.run:run;
 const span=Math.min(build.stride,length)*(.553-.026*plantRun);
 const stance=span>0?walked/span:0;
 const behind=Math.max(0,walked-span),rate=behind+(1-t)*length;
 const f=rate>0?behind/rate:0,arc=sin(pi*f);
 const sweep=span/2;
 let z=sweep-walked;
 if(f>0){
  const walk=-sweep*cos(pi*f)-sin(2*pi*f)*rate/(2*pi*(1+3*arc*arc));
  // The heel trails the pelvis, folds up underneath it, then travels
  // backwards into contact. Match ground velocity at both boundaries.
  const recovery=f<.13?strideArc(f/.13,-sweep,-1.35*sweep,-rate*.13,0):
   f<.90?strideArc((f-.13)/.77,-1.35*sweep,1.21*sweep,0,0):
   strideArc((f-.90)/.1,1.21*sweep,sweep,0,-rate*.1);
  // Move the next landing closer to the hips as the runner leans in.
  const nextReach=.5*Math.min(build.stride,length)*(.553-.026*run);
  z=walk+run*(recovery-walk)+(nextReach-sweep-.062*(run-plantRun)*amount)*ease(f)
 }
 z-=(.035+.062*plantRun)*amount;
 const heel=-.17+.14*run,toe=.51+.23*run;
 const roll=amount*(f===0?heel*(1-ease(stance/.17))+toe*ease((stance-.69)/.31):
  toe+(heel-toe)*ease((f-.21)/.7)+(.09+.25*run)*sin(2*pi*f)*arc);
 const pivot=roll<0?-.076:.204;
 const x=side*(build.width+.017*(1-amount)+.009*arc*amount);
 const forward=z/build.sx+build.sole*sin(roll)+pivot*(1-cos(roll))+(grade?.forward||0)*.21*amount;
 const ground=grade?clamp((forward*grade.forward+x*grade.cross)*build.sx/build.sy,-.18,.18):0;
 const recoveryHeight=f<.32?strideArc(f/.32,0,.228,0,0):
  f<.82?strideArc((f-.32)/.50,.228,.102,0,-.12):
  strideArc((f-.82)/.18,.102,0,-.0432,0);
 const lift=amount*((1-run)*.055*arc*arc*(1+.67*cos(pi*f))+run*recoveryHeight);
 const pitch=grade?Math.atan(grade.forward*build.sx/build.sy):0;
 const bank=grade?Math.atan(grade.cross*build.sx/build.sy):0;
 const y=ground+(build.sole*cos(roll)+pivot*sin(roll))/(cos(pitch)*cos(bank))+lift;
 out.x=x;out.y=y;out.z=forward;out.pitch=roll-pitch;out.bank=bank;return out
}
// The solver copies into the skeleton synchronously. No scratch references
// escape a pose. Callers that sample strides for later comparison own their output.
const poseCycle={feet:[{},{}]};
function walkCycle(a,build,out={feet:[{},{}]}){
 const speed=a.gait??a.speed??0,amount=clamp(speed/1.68,0,1),run=runWeight(speed,build);
 const phase=a.phase||0,length=walkStride(build,speed)*Math.min(1,amount/.51);
 const sway=(.028-.015*run)*amount*sin(phase-.13+.78*run);
 const feet=out.feet;
 for(let i=0;i<2;i++)footPath(build,phase,i?1:-1,amount,run,length,a.footSlope,a.bootContacts?.[i],feet[i]);
 // Transfer weight to the support leg. Lower the hips on steps where a
 // downhill heel would otherwise extend the knee beyond its natural limit.
 const walkDrop=.038+.029*cos(2*phase-.28),load=cos(2*phase-1.44);
 const runDrop=.087+.042*load;
 let drop=.011+amount*(walkDrop-.011+run*(runDrop-walkDrop));
 for(let i=0;i<2;i++){
  const {x,y,z}=feet[i],dx=x-sway-(i?1:-1)*build.hip;
  const reach=build.upper+build.lower-.003-.009*run;
  const needed=build.height-y-Math.sqrt(Math.max(.01,reach*reach-z*z-dx*dx));
  const delta=needed-drop;
  drop+=.5*(delta+Math.hypot(delta,.017))
 }
 // Shoulders lead the opposite foot. The head counter-rotates against
 // the chest to keep the gaze steady during loading and push-off.
 const drive=cos(phase+.24);
 const lean=run*(.158+.022*load+.23*(a.footSlope?.forward||0));
 out.sway=sway;out.drop=drop;out.run=run;out.drive=drive;out.lean=lean;return out
}
// Solve in pelvis space. Aim each knee slightly outward along its boot.
const legDown=new T.Vector3(0,-1,0);
const stepLine=new T.Vector3(),stepPole=new T.Vector3(),stepUpper=new T.Vector3();
const stepThigh=new T.Quaternion(),stepShin=new T.Quaternion(),stepBoot=new T.Quaternion(),stepEuler=new T.Euler();
const stirrupTransform=new T.Matrix4(),stirrupBase=new T.Vector3(0,.92,.01);
const stirrupCycle={sway:0,drop:0,feet:[new T.Vector3(),new T.Vector3()]};
const bladeSample=[0,0,0,0,0,0],legSample=[0,0,0],jointSample=[0,0];
function solveStep(leg,cycle,i,build,poleWidth=.135){
 const {hip,knee,ankle}=leg,side=i?1:-1,foot=cycle.feet[i];
 const line=stepLine.set(foot.x-cycle.sway-side*build.hip,foot.y-build.height+cycle.drop,foot.z);
 const a=build.upper,b=build.lower,d=clamp(line.length(),.08,a+b-.001);
 line.normalize();
 const pole=stepPole.set(side*poleWidth,0,1);
 pole.addScaledVector(line,-pole.dot(line)).normalize();
 const along=(d*d+a*a-b*b)/(2*d);
 const upper=stepUpper.copy(line).multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)));
 const lower=line.multiplyScalar(d).sub(upper).normalize();
 const thighQ=stepThigh.setFromUnitVectors(legDown,upper.normalize()).multiply(leg.thighRest);
 const shinQ=stepShin.setFromUnitVectors(legDown,lower).multiply(leg.shinRest);
 const bootQ=stepBoot.setFromEuler(stepEuler.set(foot.pitch,0,foot.bank,'ZXY')).multiply(leg.bootRest);
 hip.quaternion.copy(thighQ);
 knee.quaternion.copy(thighQ.invert().multiply(shinQ));
 ankle.quaternion.copy(shinQ.invert().multiply(bootQ))
}
// Transform each stirrup into rider space. A wide knee pole leaves room
// for the barrel while the heels stay down and the knees take the load.
function ridingLegs(legs,body,spine,build,pelvis=null){
 const relative=stirrupTransform.copy(body).invert().multiply(spine);
 const cycle=stirrupCycle;
 for(let i=0;i<2;i++){
  const side=i?1:-1;
  const foot=cycle.feet[i].set(side*.473,1.025+build.sole*build.sx,.047).applyMatrix4(relative);
  if(pelvis)foot.sub(pelvis.position).add(stirrupBase);
  foot.pitch=-.083;foot.bank=0;
  solveStep(legs[i],cycle,i,build,1.27)
 }
}
// Keep steps and boot sounds on the simulation clock, even on skipped frames.
function advanceWalk(a,metres,dt){
 const build=walkerBuild[a.name];
 if(!build||a.mounted||a.mountBlend!=null||a.traverse||a.launch||a.dive||a.flight||a.eagle){
  a.bootContacts=a.walkPhase=a.walkSpeed=null;return false
 }
 a.walkSpeed=(a.walkSpeed||0)+(a.speed-(a.walkSpeed||0))*(1-Math.exp(-dt*15));
 const old=a.walkPhase??a.phase;
 const stride=walkStride(build,a.walkSpeed),phase=old+metres*(2*pi)/stride;
 // Accumulate metres per boot. Recomputing elapsed distance from the
 // latest stride length would drag a planted foot backwards on Shift.
 if(a.walkSpeed<.01||!onFoot(a))a.bootContacts=null;
 else{
  // Normalise the last, shortened steps as the runner comes to rest.
  const first=!a.bootContacts,scale=Math.max(1,build.stride/stride);
  a.bootContacts??=[{},{}];
  for(let i=0;i<2;i++){
   const boot=a.bootContacts[i],offset=i?0:.5;
   const p=phase/(2*pi)+offset;
   if(first||Math.floor(p)>Math.floor(old/(2*pi)+offset)){
    boot.distance=(p%1)*stride*scale;boot.run=runWeight(a.walkSpeed,build)
   }else boot.distance+=metres*scale
  }
 }
 a.walkPhase=phase%(2*pi);
 return Math.floor(phase/pi)>Math.floor(old/pi)
}

// Foot paths have a planted half-cycle, then a swing with accelerating toe clearance.
function legTarget(phase,amount,running,out=[]){
 const p=((phase/(2*pi))%1+1)%1,stance=.53-.258*running,f=clamp((p-stance)/(1-stance),0,1);
 // Match stance velocity at contact and toe-off. A compact heel recovery
 // precedes knee extension and a backwards sweep into the next footfall.
 const reach=(1.5+1.61*running)*stance*.5;
 const cycle=2*pi*f;
 const swing=-reach*cos(f*pi)-running*(.276*sin(cycle)+.043*sin(2*cycle));
 const z=p<stance?reach*(1-2*p/stance):swing;
 const high=.325*sin(pi*f)**2*(1+.57*cos(pi*f))+.044*sin(pi*f);
 out[0]=z*amount;out[1]=amount*((1-running)*.109*sin(f*pi)**2+running*high);out[2]=f;return out
}
function jointAngles(z,y,a,b,out=[]){
 let reach=clamp(Math.hypot(y,z),Math.abs(a-b)+.0001,a+b-.0001);
 let bend=Math.acos(clamp((reach*reach-a*a-b*b)/(2*a*b),-1,1));
 out[0]=-Math.atan2(z,y)-Math.atan2(b*sin(bend),a+b*cos(bend));out[1]=bend;return out
}
// Wind-up, crossing cut, follow-through and recovery. Timings are relative to the attack.
const cuts=[
 [[0,0,0,0,0,0],[.25,-.78,-.94,-.76,-.56,-.94],[.49,.13,-1.28,-.18,-.19,.12],[.71,.82,-1.19,.66,-.18,.42],[1,0,0,0,0,0]],
 [[0,0,0,0,0,0],[.23,.79,-1.42,.56,-.68,-.81],[.48,.18,-1.36,-.06,-.18,-.16],[.75,-.83,-1.1,-1.01,-.12,.38],[1,0,0,0,0,0]],
 [[0,0,0,0,0,0],[.28,-.48,-2.27,-.46,-.81,-.98],[.5,.1,-1.44,-.12,-.17,-.09],[.73,.51,-.84,.24,-.14,.05],[1,0,0,0,0,0]],
 // Point in line, draw elbow back, extend, withdraw. The blade axis is -Y.
 [[0,0,0,0,0,0],[.26,-.37,-.22,-.24,-1.44,.09],[.47,.18,-1.43,-.05,-.19,.045],[.65,.21,-1.39,-.04,-.22,.05],[1,0,0,0,0,0]],
 // Rising diagonal from the outside hip. Carry the tip up past the far shoulder.
 [[0,0,0,0,0,0],[.22,-.71,-.37,-.83,-.37,.28],[.49,.09,-1.16,-.17,-.29,.09],[.76,.86,-1.93,.54,-.67,-.39],[1,0,0,0,0,0]],
 // Flat, returning waist cut with a low shoulder.
 [[0,0,0,0,0,0],[.24,.87,-1.02,.82,-.94,-.56],[.46,-.06,-1.14,-.06,-.25,-.24],[.69,-.97,-1.21,-1.27,-.18,.28],[1,0,0,0,0,0]],
 // Short counter from high guard, elbow leading.
 [[0,0,0,0,0,0],[.18,-.24,-1.48,-.43,-1.15,-.47],[.46,.32,-1.59,-.04,-.12,.16],[.61,.39,-1.47,.06,-.12,.11],[1,0,0,0,0,0]]
];
function slashPose(combo,t,out=[]){
 let a=cuts[combo||0],i=1;while(i<4&&a[i][0]<t)i++;
 let from=a[i-1],to=a[i],f=(t-from[0])/(to[0]-from[0]);f=f*f*(3-2*f);
 for(let j=0;j<from.length;j++)out[j]=from[j]+(to[j]-from[j])*f;
 return out
}
// Body-local targets, +Z toward the opponent. A bent elbow stays outside
// the ribs while the shoulder turns under a planted hand or closed fist.
const palmLine=new T.Vector3(),palmUpper=new T.Vector3(),palmAxis=new T.Vector3(),
 palmTorso=new T.Quaternion(),palmQ=new T.Quaternion(),palmElbow=new T.Quaternion();
function reachPalm(r,i,x,y,z,weight=1,poleY=-1,poleZ=-.48,flare=.57){
 const {shoulder,elbow,hand}=r.arms[i],torso=r.torso;
 const inverse=palmTorso.copy(torso.quaternion).invert();
 const line=palmLine.set(x,y,z).sub(torso.position).applyQuaternion(inverse).divide(torso.scale).sub(shoulder.position);
 const a=elbow.position.length(),b=hand.position.length(),d=clamp(line.length(),Math.abs(a-b)+.005,a+b-.001);
 line.normalize();
 const h=(d*d+a*a-b*b)/(2*d);
 const arm=palmUpper.set(i?flare:-flare,poleY,poleZ).applyQuaternion(inverse);
 arm.addScaledVector(line,-arm.dot(line)).normalize().multiplyScalar(Math.sqrt(Math.max(0,a*a-h*h))).addScaledVector(line,h);
 const fore=line.multiplyScalar(d).sub(arm).normalize();
 palmQ.setFromUnitVectors(palmAxis.copy(elbow.position).normalize(),arm.normalize());
 fore.applyQuaternion(inverse.copy(palmQ).invert());
 palmElbow.setFromUnitVectors(palmAxis.copy(hand.position).normalize(),fore);
 shoulder.quaternion.slerp(palmQ,weight);elbow.quaternion.slerp(palmElbow,weight)
}
const fightingStep={sway:0,drop:0,feet:[{},{}]};
function fightFeet(r,a,lead,plant,lift,height,depth,width,turn){
 const cycle=fightingStep,b=walkerBuild.ediseu;
 cycle.sway=r.body.position.x/b.sx;
 cycle.drop=depth;
 for(let i=0;i<2;i++){
  const side=i?1:-1,front=i===lead,f=cycle.feet[i];
  const roll=front?lift*.91:turn*.51;
  f.x=side*(.15+width*plant)-(front?side*.09*lift:0);
  const z=front?.31*plant+.067*lift:-.056*plant;
  f.z=z-r.body.position.z/b.sx;
  const slope=a.footSlope;
  f.y=.14*cos(roll)+.2*sin(roll)+(front?lift*height:0)+(slope?clamp(z*slope.forward+f.x*slope.cross,-.09,.09):0);
  f.pitch=roll-Math.atan(slope?.forward||0);f.bank=Math.atan(slope?.cross||0);
  const dx=f.x-cycle.sway-side*b.hip;
  cycle.drop=Math.max(cycle.drop,b.height-f.y-Math.sqrt(Math.max(.04,.803**2-f.z*f.z-dx*dx)))
 }
 r.body.position.y=-cycle.drop*b.sy;
 for(let i=0;i<2;i++){
  solveStep(r.legs[i],cycle,i,b,.23);
  r.legs[i].ankle.rotateY((i?1:-1)*(i===lead?.12:.58)*turn)
 }
}
// Original Khevsuruli-inspired accents. Gather on one foot, open the
// free arm, plant on the beat, then let the rear heel turn with the cut.
function highlandCut(r,a,u,move){
 const id=a.combo||0,high=id===2,low=id===5,back=id===1||low,point=id===3||id===6;
 const gather=sin(pi*clamp(u/.445,0,1))**2;
 const plant=seaSmooth((u-.19)/.25)*(1-seaSmooth((u-.69)/.31));
 const open=seaSmooth(u/.22)*(1-seaSmooth((u-.63)/.37));
 const turn=seaSmooth((u-.26)/.23)*(1-seaSmooth((u-.65)/.35));
 const lead=back||id===4?0:1,sign=lead?1:-1;
 const free=r.arms[1],twist=(back?-1:1);
 r.torso.rotation.x+=(high?.27:low?.14:point?.09:-.10)*plant-.17*gather;
 r.torso.rotation.z+=twist*(.14*gather-.10*plant);
 r.head.rotation.x+=.10*gather-(high?.18:0)*plant;
 free.shoulder.rotation.set(.34*gather+.41*turn,-.42*twist*open,.21+(point?.61:1.18)*open-.18*turn);
 free.elbow.rotation.set(-.25-(point?.89:.54)*gather-.17*turn,0,.08*open);
 free.hand.rotation.z=-.09-.29*open;
 r.body.position.x=sign*(.077*plant-.102*gather);
 r.body.position.z=(point?.326:.208)*plant-.038*gather;
 const depth=.014+(low?.255:high?.196:point?.135:.092)*plant+(id===4?.15:.016)*gather;
 fightFeet(r,a,lead,plant,gather,high?.287:id===4?.159:.05,depth,low?.18:.115,turn);
 // The arm leads and the tip follows across the body.
 r.arms[0].sword.rotation.z+=twist*(.27*turn-.19*gather)
}
function bareHands(r,a,u,move,t){
 const id=a.combo||0,hook=id===2,rise=id===3,lead=(id===0||hook)?1:0;
 const active=a.attack>0,ready=active||a.guard?1:clamp(a.fistReady||0,0,1);
 const w=active?seaSmooth(u/.17)*(1-seaSmooth((u-.53)/.4)):0;
 const load=active?sin(pi*clamp(u/.42,0,1))**2:0;
 const extend=active?seaSmooth((u-.2)/.25)*(1-seaSmooth((u-.55)/.38)):0;
 const side=lead?1:-1,k=hook?.72:rise?.43:.50;
 const bob=sin(t*6)*.015*ready;
 r.torso.rotation.set(.115*ready+.139*extend+.15*load-.12*a.hurt,
  -.16*ready+side*(.29*load-k*extend),side*(.095*load-.08*extend)+bob);
 r.head.rotation.set(.024*ready-.15*extend,-.79*r.torso.rotation.y,-bob);
 r.body.position.z=.033*ready+.171*extend;
 r.body.position.x=side*(.063*extend-.077*load);
 if(active||move<.15)fightFeet(r,a,1,.52*ready+.37*extend,0,0,.014+.058*ready+.079*load+.046*extend+bob,.137,extend);
 for(let i=0;i<2;i++){
  const sign=i?1:-1,hit=i===lead?extend:0,coil=i===lead?load:0;
  const x=sign*((a.guard?.115:.204)+(hook?.34:.09)*coil-(hook?.327:.142)*hit);
  const y=1.627+(a.guard?.072:0)+bob-(rise?.332:.061)*coil+(rise?.178:hook?-.026:.012)*hit;
  const z=(a.guard?.29:.35)+(.53*hit-.101*coil);
  reachPalm(r,i,x,y,z,ready,-1+.87*(hook&&i===lead?w:0),-.53,hook&&i===lead?1.22:.33);
  r.arms[i].hand.rotation.set(-.04*ready,0,sign*.12*ready);
  r.arms[i].hand.scale.y=1-.18*ready
 }
}

function pose(r,a,t){
 const mounted=!!a.mounted,move=clamp((a.gait??a.speed)/1.68,0,1),phase=a.phase,step=sin(phase)*move,lift=cos(phase)*move;
 const seat=mounted?saddleMotion(a,r.ride??={}):null;
 const cycle=a.name==='ediseu'&&onFoot(a)?walkCycle(a,walkerBuild.ediseu,poseCycle):null;
 const run=cycle?cycle.run:clamp(((a.gait??a.speed)-2.35)/3,0,1),attack=clamp(1-a.attack/(a.cutDuration||.49),0,1),poseKey=slashPose(a.combo,a.unarmed?1:attack,bladeSample);
 const lunge=(a.combo===3||a.combo===6)&&a.attack>0?seaSmooth((attack-.21)/.24)*(1-seaSmooth((attack-.62)/.36)):0;
 let strike=a.attack>0?sin(pi*attack):0,wind=a.wind>0?1:0,guard=a.guard?1:0;
 let duck=a.dodge>0?sin(pi*a.dodge/.42):0,hurt=clamp(a.hurt*3,0,1);
 let bounce=mounted?seat.rise:move*(-.055-.039*cos(phase*2)+.031*run*sin(phase*2));
 const sprint=!cycle&&!mounted&&!r.giant&&!a.attack&&!a.guard&&!a.dodge?run:0;
 // Low at mid-stance, followed by a flight interval with both feet clear.
 const strideBeat=phase-.83;
 bounce+=sprint*(-.088-.043*cos(2*strideBeat)-bounce);
 if(cycle)bounce=-cycle.drop;
 let cut=(!r.giant&&!r.saba&&a.attack>0)?Math.min(1,attack*7,(1-attack)*5):0;
 r.body.position.y=(mounted?.697:0)+bounce-.166*duck-.061*strike;
 r.body.position.z=mounted?-.121:.145*strike+.168*lunge;
 r.body.position.x=cycle?cycle.sway:mounted?seat.sway:.039*step*(1-.55*sprint);
 r.torso.rotation.set((mounted?.122:.045+.12*run)*move+.21*strike+.47*duck-.17*hurt+.009*sin(t*2.4),.128*lift+poseKey[1]-.27*wind,.047*step-.07*hurt-.089*strike);
 r.head.rotation.set(-.145*strike-.13*duck+.015*sin(t*2.4)-.083*run,-.084*lift-.62*poseKey[1]+.038*sin(t*.95),0);
 if(seat){
  r.torso.rotation.x+=seat.lean-.122*move;
  r.torso.rotation.y+=seat.twist-.128*lift;
  r.torso.rotation.z+=1.45*seat.sway-.047*step;
  r.head.rotation.x+=.083*run-.79*seat.lean-.6*seat.pitch;
  r.head.rotation.y+=.084*lift-.8*seat.twist;
  r.head.rotation.z=-seat.sway-.54*(a.bank||0)
 }else if(cycle){
  r.torso.rotation.x+=cycle.lean-.12*run;
  r.torso.rotation.y+=run*(.153*cycle.drive-.128*lift);
  r.torso.rotation.z-=run*.021*step;
  r.head.rotation.x+=.083*run-.82*cycle.lean;
  r.head.rotation.y+=run*(.084*lift-.124*cycle.drive);
  r.head.rotation.z=-.022*run*step
 }else if(sprint){
  r.torso.rotation.x+=sprint*(.061+.017*cos(2*strideBeat));
  r.torso.rotation.y+=sprint*(.134*cos(phase-.39)-.128*lift);
  r.head.rotation.x-=.081*sprint;r.head.rotation.y-=.068*sprint*cos(phase-.39)
 }
 if(a.name==='ediseu'){
  const breath=sin(t*2.32+.26*sin(t*.69)),idle=1-move;
  const recoil=sin(pi*clamp((a.hurt||0)/.41,0,1));
  r.torso.scale.set(1+.005*breath,.997+.005*breath,1+.012*breath);
  r.torso.rotation.y+=.11*recoil+.035*idle*sin(.91*t);
  r.head.rotation.x+=.14*recoil-.011*breath;
  r.head.rotation.z-=.079*recoil;
  if(r.head.beard)r.head.beard.rotation.set(-.036*step+.044*strike+.022*breath,0,.031*lift+.05*poseKey[1]);
  if(!mounted){
   r.body.position.z+=strike*.044-recoil*.059;
   r.torso.rotation.z+=strike*(a.combo===1?.08:-.041);
  }
 }
 if(a.combo===4&&cut){
  const lift=sin(2*pi*attack)*strike;
  r.torso.rotation.x+=.24*lift;r.body.position.y-=.13*Math.max(0,lift)
 }
 if(a.combo===5&&cut){r.torso.rotation.z+=.19*strike;r.body.position.y-=.09*strike}
 if(r.giant)r.torso.rotation.x+=.123;
 for(let i=0;i<2;i++){
 const s=i?1:-1,{hip,knee,ankle}=r.legs[i],{shoulder,elbow,hand,sword}=r.arms[i];
 let stride=lift*s,swing=i?0:strike;
 if(mounted){
 hip.rotation.set(-.87+.7*seat.flex-seat.pitch,.51*s,.64*s,'ZYX');
 knee.rotation.set(1.21-1.32*seat.flex,0,-.38*s);ankle.rotation.x=-.31+.62*seat.flex
 }else if(cycle){
  solveStep(r.legs[i],cycle,i,walkerBuild.ediseu)
 }else{
 let [z,high,f]=legTarget(phase+(i?0:pi),move,run,legSample);
 z+=s*.24*strike+s*.075*lunge;
 ankle.rotation.z=0;
 if(a.footSlope){
 let foot=clamp(a.footSlope.forward*z+a.footSlope.cross*s*.127,-.14,.14);
 high+=foot*(1-.64*sin(pi*f));ankle.rotation.z=.34*Math.atan(a.footSlope.cross)
 }
 let [upper,lower]=jointAngles(z,.806+bounce-high-.163*duck-.064*strike,.414,.393,jointSample);
 hip.rotation.set(upper,-s*.065,s*(r.giant?.33:.073+.147*strike+.055*duck),'XYZ');
 knee.rotation.set(lower,0,0);
 ankle.rotation.y=0;
 ankle.rotation.x=-(upper+lower)+.36*sin(f*pi*2)*move*(1-sprint)+sprint*(.86*sin(f*pi)**2+.25*sin(2*pi*f)-.16*cos(2*pi*f))+.06*step-(a.footSlope?Math.atan(a.footSlope.forward)*.64:0)
 }
 if(mounted)ankle.rotation.y=ankle.rotation.z=0;
 let base=mounted?-.514+.32*seat.lean-seat.hand:(.329+.23*run)*stride;
 if(cycle)base+=run*(.51+.69*s*cycle.drive-base);
 else if(sprint)base+=sprint*(.49+.723*s*cos(phase-.39)-base);
 shoulder.rotation.set(base-.71*guard-1.05*wind-(r.saba&&a.shot>3.7?.98:0),-.16*s*guard,s*(.214+.17*guard+.63*wind));
 if(r.weapon||a.revel)elbow.rotation.set(0,0,0);
 elbow.rotation.x=(mounted?-.615-.29*seat.drive-.12*seat.fast+1.25*seat.hand:-.235-.35*run*move-.19*Math.abs(stride))-.59*guard-.31*wind;
 if(cycle){
  const bend=-1.48+.24*s*cos(phase-.13);
  elbow.rotation.x+=run*(bend-elbow.rotation.x);
  shoulder.rotation.y-=s*run*.17;
  shoulder.rotation.z-=s*run*.068
 }else if(sprint){
  elbow.rotation.x+=sprint*(-1.29+.25*s*cos(phase-.67)-elbow.rotation.x);
  shoulder.rotation.y-=s*sprint*.13
 }
 if(r.weapon){hand.rotation.set(0,0,s*-.09,'XYZ');hand.scale.y=1}
 else hand.rotation.z=s*-.09;
 if(!sword&&lunge){shoulder.rotation.x+=.72*lunge;shoulder.rotation.z+=.27*lunge;elbow.rotation.x-=.45*lunge}
 if(sword&&r.giant){shoulder.rotation.x-=1.02*swing;sword.rotation.set(-2.12+1.95*swing-.53*wind,0,-.65+.52*swing)}
 else if(sword){
 shoulder.rotation.x=shoulder.rotation.x*(1-cut)+poseKey[2];
 shoulder.rotation.z=shoulder.rotation.z*(1-cut)+poseKey[3];shoulder.rotation.y+=poseKey[1]*.24;
 elbow.rotation.x=elbow.rotation.x*(1-cut)+poseKey[4];
 sword.rotation.set((-.53-1.27*guard-.43*wind)*(1-cut)+poseKey[5],0,-.31*(1-cut)+.61*guard+.24*poseKey[1])
 }else if(cut){shoulder.rotation.z+=.46*strike;elbow.rotation.x-=.45*strike}
 }

 if(r.saba){
  let draw=clamp((a.shot-3.5)/.6,0,1);
  r.arms[1].shoulder.rotation.x-=.57*draw;
  r.arms[0].elbow.rotation.x-=1.61*draw;r.arms[0].shoulder.rotation.z-=.39*draw;
  r.quiver.rotation.z=.53+.046*step;r.quiver.position.z=-.42-.14*(mounted?1:run)
 }
 if(a.civilian||r.saba){
  let dialogue=a.talking>0||(typeof mode!=='undefined'&&mode==='story'&&typeof lines!=='undefined'&&lines[sceneID]?.[0]===(r.saba?'Saba':a.name));
  let speech=dialogue&&(typeof voice==='undefined'||!voice||!voice.ended);
  let clock=typeof voice!=='undefined'&&voice&&!voice.paused?voice.currentTime:t;
  let intensity=a.beat?a.beat.speech:speech?.34+.66*Math.abs(sin(clock*13.4)*cos(clock*6.6)):0;
  let mouth=r.portrait==null?(r.mouth??=r.head.getObjectByName('Lips')):null;
  if(mouth)mouth.scale.y=1+intensity*1.84;
  r.head.rotation.x+=intensity*.068;r.head.rotation.y+=.065*sin(t*1.29+(a.variant||0));
  if(a.civilian){
   if([5,7].includes(a.variant))r.torso.rotation.x+=.126;
   if(r.spear){
    const arm=r.arms[0];arm.shoulder.rotation.x=-.17;arm.elbow.rotation.x=-.93;
    arm.hand.rotation.set(1.1,0,.214,'XZY')
   }
   if(a.royal)r.arms[0].elbow.rotation.x-=.74;
   r.arms[1].elbow.rotation.x-=intensity*.86;r.arms[1].shoulder.rotation.z+=intensity*.24;
   r.arms[1].shoulder.rotation.x-=intensity*.62;
  }
 }
 if(a.fieldJob)husbandry.pose(a,r,t);
 if(a.whistle>0){
 let q=Math.sin(pi*clamp(a.whistle/.85,0,1)),arm=r.arms[1];arm.shoulder.rotation.x=-1.34*q;arm.shoulder.rotation.z=.26*q;arm.elbow.rotation.x=-1.62*q;r.head.rotation.x=-.1*q
 }
 if(a.mountBlend!=null&&!mounted)stirrupPose(r,a);
 if(r.weapon){
  if(!mounted&&a.mountBlend==null&&!a.traverse&&!a.dodge&&!a.launch&&!a.atSea&&!a.bout&&!a.beat&&!a.freshWater&&a.song==null){
   if(a.unarmed&&(a.attack||a.guard||a.fistReady))bareHands(r,a,attack,move,t);
   else if(a.attack&&!a.unarmed)highlandCut(r,a,attack,move)
  }
  weaponPose(r,a);
  if(a.song!=null)playPipe(r,a.song);
  else if(r.pipe)r.pipe.g.visible=false
 }
 if(r.cloak)cloakMotion(r,a,t,move,run,strike,poseKey[1])
}

// A short chain of damped bends carries changes in airflow and turn rate
// down the wool. Integrate angles along the original panel so the hem
// lifts as it trails, without stretching the fabric to reach a target.
function cloakMotion(r,a,t,move,run,strike,cutYaw){
 const geo=r.cloak.geometry,pos=geo.attributes.position,[w,h]=geo.userData.grid;
 const ride=a.mounted?1:a.mountBlend||0,wing=a.eagle,air=wing?.lift||0;
 const speed=wing?wing.speed||0:a.gait??a.speed??0;
 const gallop=ride*gallopBlend(a.saddleSpeed??speed);
 const wind=air?air*clamp(speed/(gallopSpeed*swiftFactor),0,1):0,ground=(1-ride)*(1-air);
 const walk=ground*move,rush=ground*run,phase=a.phase||0;
 const jump=a.flight?sin(pi*a.flight.u):0;
 const landing=a.landed>t?.09*sin(pi*clamp((a.landed-t)/.16,0,1)):0;
 const pull=.095*walk+.263*rush+.16*strike+
  ride*(.086*clamp(speed/6.3,0,1)+.113*gallop+.082*jump)+landing+
  air*(.132+.69*Math.sqrt(wind));
 const yaw=a.angle||0;
 if(!r.clothState||t<r.clothState.time||t-r.clothState.time>.5){
  r.clothState={time:t,angle:yaw,wave:0,bend:pull,v:0,tip:pull,vTip:0,side:0,vSide:0}
 }
 const c=r.clothState,dt=clamp(t-c.time,0,.15);
 const turn=Math.atan2(sin(yaw-c.angle),cos(yaw-c.angle))/Math.max(.001,dt);
 const side=clamp(turn*(.032+.048*move+.05*air),-.31,.31)+.19*cutYaw-.54*ride*(a.bank||0)-.45*air*(wing?.bank||0);
 c.time=t;c.angle=yaw;
 // Small bounded steps keep the trailing edge stable after a long frame.
 for(let left=dt;left>0;left-=1/120){
  const step=Math.min(left,1/120);
  c.v+=step*(218*(pull-c.bend)-23*c.v);c.bend+=step*c.v;
  c.vTip+=step*(129*(c.bend-c.tip)-13*c.vTip);c.tip+=step*c.vTip;
  c.vSide+=step*(102*(side-c.side)-14*c.vSide);c.side+=step*c.vSide
 }
 const weather=globalThis.weatherManager;
 const gustWind=a.passWind??(weather&&!a.innGuest?weather.windStrength*(weather.rain||0):0);
 const pressure=.24*gustWind+.16*walk+.35*rush+ride*(.05+.23*clamp(speed/6.3,0,1))+.39*gallop+.21*air+.79*wind;
 c.wave+=dt*(2.4+8*pressure);
 const downwash=air?air*eagleFlap(wing,false):0;
 const seated=a.song==null?0:seaSmooth(a.song/1.14);
 const stride=(w+1)*3,base=r.base,xyz=pos.array;
 // The first two rows stay sewn to the cowl. Adjacent panels bend with
 // the centre, retaining their embroidered edge and longitudinal pleats.
 const panel=r.clothPanel??=new Float32Array(stride);
 xyz.set(r.seam??=base.subarray(0,2*stride));
 panel.set(r.panelStart??=base.subarray(stride,2*stride));
 for(let row=2;row<=h;row++){
  const f=(row-1)/(h-1),q=f*f;
  const lag=3.6*f,travel=c.wave-6.7*f;
  const roll=(.022*walk+.12*rush)*cos(2*phase-1.44-lag)
   +ride*(.059*(1-gallop)*move*sin(2*phase-lag)+.115*gallop*cos(phase-lag))
   +.138*downwash*sin((wing?.phase||0)-lag);
  const gust=(.025+.13*pressure)*sin(travel)+.068*pressure*sin(1.67*c.wave-10.4*f);
  const bend=c.bend+(c.tip-c.bend)*f;
  // Spread the wool over the cantle at rest as well as during a gallop.
  const angle=clamp(.758*ride*Math.min(1,6*f)+bend*(.45+.82*f)+f*(roll+gust),-.12,1.24);
  const co=cos(angle),si=sin(angle);
  const sway=q*(c.side+.17*(a.passWind||0)+.084*gustWind*sin(t*4.13-f*3.62)+.023*sin(1.64*t-3*f)+(.018+.048*pressure)*cos(travel)
   +(.03*walk+.042*rush)*sin(phase-lag*.65));
  const curl=f*(.16*c.side+.047*pressure*cos(1.26*travel)+.02*sin(t*2.4-lag));
  for(let col=0,j=row*stride;col<=w;col++,j+=3){
   const dy=base[j+1]-base[j+1-stride],dz=base[j+2]-base[j+2-stride];
   // Integrate the untwisted panel in a one-row buffer. Keep local
   // ripples out of the sum so they cannot stretch the next segment.
   const k=3*col;
   panel[k+1]+=dy*co-dz*si;
   panel[k+2]+=dy*si+dz*co;
   const u=2*col/w-1;
   const wrinkle=curl*u+q*(.014+.033*pressure)*sin(travel+u*4.1)
    +f*.016*sin(14*u+2.2*f+.61*sin(travel+u));
   let X=base[j]+sway,Y=panel[k+1]+si*wrinkle,Z=panel[k+2]-co*wrinkle;
   // Wrap the side edges behind the arms and hem behind the belt.
   Z=Math.min(Z,-.115-.18*f-.18*ride*f);
   if(seated){const drape=seated*Math.max(0,-.202-Y);Z-=drape*.91;Y+=drape}
   if(r.weapon&&base[j]<0){
    const edge=.256+.104*Math.max(0,-Y)+.082*ride*Math.max(0,-Z);
    if(X< -edge)X=-edge+.021*Math.tanh((X+edge)/.062)
   }
   xyz[j]=X;xyz[j+1]=Y;xyz[j+2]=Z
  }
 }
 pos.needsUpdate=true;geo.computeVertexNormals()
}

// A transverse wooden flute. The instrument, its grips and the perch all
// inherit the musician's breathing and head movement in the same frame.
function makePipe(r){
 const g=joint(r.head,'Mountain flute');
 const maple=paint(0xb26b31,.32),ebony=paint(0x23150e);
 rod(g,'Bore',maple,[.075,0,0],[-.79,0,0],.023,.019,16);
 for(const x of [.071,.042,-.082,-.28,-.49,-.735,-.767]){
  rod(g,'Engraving',gold,[x,0,0],[x-.012,0,0],.024,.024,16)
 }
 for(const x of [0,-.136,-.178,-.22,-.336,-.378,-.42,-.53])
  oval3(g,'Tone hole',ebony,x,.019,.005,.009,.005,.009,9,5);
 const bird=joint(g,'Kingfisher'),body=joint(bird,'Breast',0,.086,0),head=joint(body,'Crown',0,.073,.057);
 bird.scale.setScalar(.49);
 const blue=paint(0x087c98,.35),sky=paint(0x3de0df,.31),navy=paint(0x153650),rust=paint(0xed872d),ivory=paint(0xffeac3);
 oval3(body,'Back',blue,0,.007,-.011,.067,.069,.113,16,10).rotation.x=-.48;
 oval3(body,'Amber breast',rust,0,-.012,.03,.058,.06,.072,16,9);
 oval3(head,'Cap',blue,0,.001,.002,.062,.059,.071,16,10);
 oval3(head,'Gorget',ivory,0,-.033,.044,.041,.03,.036);
 rod(head,'Beak',navy,[0,-.003,.039],[0,-.008,.183],.019,.001);
 rod(head,'Lower bill',rust,[0,-.012,.044],[0,-.01,.152],.011,.001);
 const wings=[];
 for(const s of [-1,1]){
  oval3(head,'White nape',ivory,s*.049,-.009,-.031,.01,.013,.024);
  oval3(head,'Dark eye stripe',navy,s*.052,.005,.016,.009,.011,.045);
  for(let k=0;k<3;k++)rod(bird,'Toe',rust,[s*.023,.018,.008],[s*(.011+k*.012),.008,.036],.003,.0016);
  rod(bird,'Leg',rust,[s*.022,.023,.008],[s*.023,.067,-.017],.005,.005);
  rod(bird,'Claw',rust,[s*.02,.024,-.016],[s*.023,.016,.026],.005,.002);
  oval3(head,'Cheek',rust,s*.053,-.011,-.001,.008,.021,.037);
  oval3(head,'Eye',ebony,s*.053,.006,.034,.012,.013,.012);
  oval3(head,'Catchlight',ivory,s*.061,.01,.038,.003,.003,.003);
  for(let i=0;i<4;i++)oval3(head,'Freckle',sky,s*.041,.045,-.021+i*.014,.005,.005,.005,6,4);
  const wing=joint(body,'Wing',s*.038,.024,0);wings.push(wing);
  for(let i=0;i<6;i++){
   const L=.114+.011*i;
   rod(wing,'Flight feather',i%3===0?sky:i%2?navy:blue,[0,0,.037-i*.014],[s*L,0,-.022-.018*i],.02,.005,8)
  }
  rod(body,'Tail',blue,[0,.007,-.053],[s*.021,-.077,-.19],.03,.009)
 }
 return {g,bird,body,head,wings}
}
function fluteHands(r,pipe,mix){
 const kit=r.weapon;
 for(const [i,arm] of r.arms.entries()){
  const {shoulder,elbow,hand}=arm;
  const {target,line,upper,lower,handQ,shoulderQ,elbowQ}=kit;
  target.set(i?-.119:-.409,-.039,.008).applyQuaternion(pipe.g.quaternion).add(pipe.g.position)
   .applyQuaternion(r.head.quaternion).add(r.head.position);
  line.copy(target).sub(shoulder.position);
  const b=elbow.position.length(),f=hand.position.length(),d=clamp(line.length(),.06,b+f-.00001);
  line.normalize();
  const along=(d*d+b*b-f*f)/(2*d);
  upper.set(i?1:-1,-1,-.08);upper.addScaledVector(line,-upper.dot(line)).normalize()
   .multiplyScalar(Math.sqrt(Math.max(0,b*b-along*along))).addScaledVector(line,along);
  lower.copy(line).multiplyScalar(d).sub(upper);
  shoulderQ.setFromUnitVectors(target.copy(elbow.position).normalize(),upper.normalize());
  lower.applyQuaternion(handQ.copy(shoulderQ).invert()).normalize();
  elbowQ.setFromUnitVectors(target.copy(hand.position).normalize(),lower);
  shoulder.quaternion.slerp(shoulderQ,mix);
  elbow.quaternion.slerp(elbowQ,mix);
  hand.rotation.z+=mix*(i?-.62:.49)
 }
}
const birdLanding=7.22;
function playPipe(r,t){
 const clock=typeof concert!=='undefined'&&concert?concert.motion:t;
 const sit=seaSmooth(t/1.14),lower=sin(pi*sit),play=seaSmooth((t-.91)/.93),sway=sin(clock*2.16);
 r.body.position.y-=.843*sit;
 r.body.position.z-=.105*lower;
 r.torso.rotation.x+=.43*lower+sit*(.103+.027*sway);
 r.torso.rotation.y+=sit*.045*sin(t*1.28);
 r.head.rotation.x-=.25*lower+play*(.112+.04*sway);
 r.head.rotation.y-=.18*play;
 for(const [i,l] of r.legs.entries()){
  const sign=i?1:-1;
  // Lower through a squat, settle on the pelvis, one knee up and one open.
  // Use the slope beneath each heel so both soles have support.
  const spread=i?.25:.42,forward=i?.533:.69;
  const slope=player.footSlope;
  const grade=slope?clamp((slope.forward*forward+slope.cross*sign*(spread+.133))*.93,-.15,.16):0;
  const depth=.806-.77*sit-grade*sit;
  const extension=forward*sit+.078*lower;
  const [a,b]=jointAngles(extension,depth,.414,.393);
  l.hip.rotation.set(a,sign*spread*sit,sign*(.07+.115*lower),'YZX');
  l.knee.rotation.set(b,0,0);
  l.ankle.rotation.set(-a-b-.056*sit,0,-sign*.06*sit)
 }
 r.weapon.sheath.rotation.x+=.81*sit;
 const pipe=r.pipe??=makePipe(r);
 pipe.g.visible=t>.86;pipe.g.scale.setScalar(Math.max(.001,seaSmooth((t-.86)/.32)));
 pipe.g.position.set(.006,.093-.51*(1-play),.14+.16*(1-play));
 pipe.g.rotation.set(.02,.45,.115+.022*sway+.94*(1-play),'YXZ');
 fluteHands(r,pipe,seaSmooth((t-.54)/.58));
 const {bird,body,wings,head}=pipe;
 bird.visible=t>=4.3;
 if(!bird.visible)return;
 const land=seaSmooth((t-4.3)/(birdLanding-4.3)),fly=1-land;
 bird.scale.setScalar(.49*seaSmooth((t-4.3)/.55));
 t=clock;
 const flutter=fly*(.12*sin(t*8.7)+.54*sin(land*pi));
 bird.position.set(-.666-4*fly,.009+1.93*fly+flutter,.02+fly*(1.96-3.4*sin(pi*land)));
 bird.rotation.set(-.18*fly,1.13-.43*land+.12*sin(2*t),-.115-.022*sway);
 body.rotation.x=.23*fly+.12*sin(t*3)+.08*cos(t*5);
 head.rotation.y=.42*Math.tanh(4*sin(t*1.76))+.17*sin(3*t);
 head.rotation.x=.35*Math.max(0,sin(t*2.65))**6;
 const fold=seaSmooth((land-.89)/.11);body.rotation.z=.064*sin(2*t);
 for(let i=0;i<2;i++){
  const sign=i?1:-1;
  wings[i].rotation.set(0,sign*1.24*fold,sign*((1-fold)*(1.19*sin(t*39)+.25)-.42*fold),'ZYX')
 }
}

function beast(){
 const body=joint(null,'Devi'),torso=joint(body,'Shoulders',0,1.09,0),r={body,torso,legs:[],arms:[],giant:true};
 const hide=ink('monster',1187,314,1273,377,.15),fur=ink('monster',633,291,732,379),belt=ink('monster',661,460,1010,600,.64);
 form(torso,'Torso',ink('monster',639,304,1032,512),[[.49,.16,.17],[.456,.397,.214],[.371,.446,.257],[.301,.424,.26],[.222,.38,.215],[.091,.287,.19],[-.08,.237,.178]],24);
 form(torso,'Colchian belt',belt,[[.116,.291,.201],[.057,.306,.231],[-.044,.314,.232]],24);
 form(torso,'Pelts',ink('monster',572,583,964,661),[[.013,.28,.234],[-.108,.381,.256],[-.3,.417,.271]],27,(p,a,j)=>{if(j===2)p[1]+=.067*sin(a*13)});
 for(let s of [-1,0,1]){
 let g=joint(torso,'Head '+s,s*.286,s?.46:.54,s?.091:.124);
 if(!s)r.head=g;g.rotation.set(-.04,s*.37,s*-.22);
 oval3(g,'Mane',fur,0,0,-.046,.192,.237,.184,20,13);
 oval3(g,'Snarling face',ink('monster',736,82,889,286),0,0,.043,.144,.181,.161,24,15,(p,a)=>{if(cos(a)<0)p[2]-=.035});
 for(let i=-4;i<=4;i++)rod(g,'Tangled hair',fur,[i*.04,.066,-.061],[i*.06,-.214-.038*cos(i),-.04],.058,.002)
 }
 for(let s of [-1,1]){
 let hip=joint(body,'Thigh',s*.201,.961,0),knee=joint(hip,'Knee',0,-.454,.067),ankle=joint(knee,'Ankle',0,-.365,-.041);
 oval3(hip,'Thigh',hide,0,-.237,.023,.168,.305,.175);
 oval3(knee,'Shin',hide,0,-.162,0,.121,.263,.145);
 oval3(ankle,'Heel',hide,0,-.024,.017,.125,.143,.143);
 oval3(ankle,'Foot',hide,0,-.084,.108,.148,.084,.208);
 for(let i=-2;i<=2;i++)oval3(ankle,'Toe',hide,i*.054,-.116,.296-.014*Math.abs(i),.036,.038,.067,9,6);
 rod(knee,'Binding',leather,[0,-.32,0],[0,-.226,0],.127,.134);
 r.legs.push({hip,knee,ankle});
 let shoulder=joint(torso,'Upper arm',s*.389,.36,0),elbow=joint(shoulder,'Elbow',s*.171,-.336,.012),hand=joint(elbow,'Fist',s*.06,-.322,.142);
 oval3(shoulder,'Deltoid',hide,0,-.04,0,.174,.175,.182);
 rod(shoulder,'Arm',hide,[0,0,0],[s*.165,-.378,0],.164,.104,16);
 oval3(elbow,'Elbow',hide,0,0,0,.117,.126,.121);
 rod(elbow,'Bracer',ink('monster',1286,387,1355,447,.42),[0,0,0],[s*.06,-.272,.118],.137,.104,16);
 oval3(hand,'Palm',hide,0,0,0,.113,.144,.129);
 for(let j=-2;j<=2;j++)rod(hand,'Finger',hide,[.039*j,-.04,.069],[.042*j,-.138,.132],.034,.019);
 let sword;
 if(s===-1){
 sword=joint(hand,'Great club');
 let wood=ink('monster',198,224,230,265,.06);
 rod(sword,'Club',wood,[0,.204,0],[0,-.976,0],.05,.184,16);
 rod(sword,'Reinforced end',blackIron,[0,-.957,0],[0,-.997,0],.189,.179,16);
 oval3(sword,'Cap',bronze,0,-.998,0,.087,.018,.087,12,6);
 for(let y of [.2,-.71,-.951]){
 let w=y>.1?.067:y>-.85?.175:.197;
 rod(sword,'Studded iron',steel,[0,y-.037,0],[0,y+.037,0],w,w,16);
 for(let i=0;i<10;i++)oval3(sword,'Stud',bronze,w*sin(i*.628),y,w*cos(i*.628),.022,.023,.022,6,4)
 }}
 r.arms.push({shoulder,elbow,hand,sword})
 }
 return r
}
function mount(gray){
 const g=joint(null,'Horse'),spine=joint(g,'Withers'),legs=[],reins=[];
 const coat=gray?ink('riders',1124,446,1182,593):ink('riders',318,470,376,590,.28,0xf2e0d4);
 const mane=ink('riders',409,512,462,699);
 // Longitudinal anatomy, from dock to brisket. Broad hindquarters taper at the flank.
 const sections=[[-1.06,1.31,.017,.026],[-1.025,1.326,.18,.17],[-.95,1.321,.292,.258],[-.799,1.31,.37,.328],[-.65,1.30,.399,.356],[-.506,1.283,.381,.35],[-.353,1.269,.347,.336],[-.172,1.234,.369,.329],[.028,1.212,.398,.365],[.218,1.232,.396,.416],[.428,1.272,.361,.449],[.581,1.295,.349,.401],[.709,1.287,.316,.328],[.817,1.291,.212,.224],[.88,1.284,.019,.035]];
 grid(spine,'Ribcage and croup',coat,36,sections.length-1,(u,v,i,j)=>{
 let [z,y,w,d]=sections[j],a=(u-.5)*pi*2;
 let muscle=1+.052*cos(a*3)*Math.exp(-((z+.7)**2)/.061);
 return [sin(a)*w*muscle,y+cos(a)*d,z,.09+.81*v,.48-.454*cos(a)]
 },false,true);
 const hide=ink('riders',336,338,450,358,.13,0xb6a999);
 for(let s of [-1,1]){
 oval3(spine,'Shoulder',coat,s*.183,1.259,.536,.167,.369,.22,20,11);
 oval3(spine,'Saddle flap',hide,s*.37,1.329,-.068,.078,.275,.293,20,11);
 for(let j of [-1,1]){
 rod(spine,'Girth',strap,[s*.372,1.46,j*.232-.086],[s*.285,.946,j*.136-.071],.034,.028,10);
 rod(spine,'Stirrup leather',strap,[s*.418,1.449,.08],[s*.454,1.023,.122+j*.089],.015,.013,8)
 }
 rod(spine,'Stirrup',bronze,[s*.459,1.006,.024],[s*.459,1.006,.221],.023,.023);
 oval3(spine,'Saddlebag',ink('hero',198,359,220,391),s*.377,1.402,-.511,.071,.151,.173,18,10);
 button3(spine,'Harness boss',bronze,s*.381,1.418,-.384,.04)
 }

 const neck=joint(spine,'Neck',0,1.35,.522);
 form(neck,'Neck',coat,[[.847,.097,.134,.521],[.732,.15,.208,.469],[.547,.161,.251,.341],[.314,.211,.319,.265],[.126,.279,.364,.123],[-.18,.235,.275,.027]],22);
 const locks=[]; for(let j=0;j<15;j++){let lock=rod(neck,'Mane',mane,[-.036,.81-j*.042,.369-j*.031],[-.18-.025*sin(j*7),.579-j*.042,.35-j*.031],.058,.016);locks.push([lock,lock.quaternion.clone()])}
 const h=joint(neck,'Head',0,.693,.587);h.rotation.x=-.498;
 form(h,'Face',coat,[[.15,.076,.119],[.112,.147,.18],[.02,.157,.22],[-.134,.131,.194,.031],[-.304,.095,.13,.026],[-.438,.111,.14,.023],[-.517,.084,.086,.03],[-.53,.01,.02]],20);
 for(let s of [-1,1]){
 let ear=joint(h,'Ear',s*.086,.069,-.058);ear.rotation.z=-s*.236;
 form(ear,'Pinna',coat,[[.214,.003,.004],[.162,.032,.024],[.103,.043,.031],[0,.041,.039]],12);
 oval3(ear,'Inner ear',mane,0,.12,.021,.024,.064,.011);
 oval3(h,'Cheek',coat,s*.074,-.045,-.069,.091,.168,.142,16,10);
 button3(h,'Bridle clasp',bronze,s*.134,-.135,.079,.022);
 oval3(h,'Eye',paint(0x140f0c,.83),s*.14,.003,.081,.021,.023,.034);
 oval3(h,'Nostril',blackIron,s*.069,-.435,.136,.018,.031,.019);
 rod(h,'Bridle',strap,[s*.161,.076,-.012],[s*.107,-.406,.034],.017);
 let links=[];
 for(let j=0;j<6;j++){
  let link=rod(spine,'Rein',strap,[0,0,0],[0,1,0],.011,.011,6);
  Object.assign(link.userData,{end:new T.Vector3(),dir:new T.Vector3()});links.push(link)
 }
 reins.push({side:s,links,bit:new T.Vector3()});
 oval3(h,'Bit ring',bronze,s*.117,-.402,.04,.024,.028,.029,10,6)
 oval3(spine,'Haunch',coat,s*.19,1.294,-.69,.208,.34,.288,18,12)
 oval3(spine,'Knee roll',hide,s*.32,1.548,.185,.074,.114,.162,14,9)
 for(let j=0;j<7;j++)button3(spine,'Saddle rivet',bronze,s*(.266-.013*j),1.692-.021*j,-.443,.011)
 }
 oval3(h,'Muzzle',ink('riders',365,543,389,606,.11,0x8b8a8a),0,-.445,.024,.119,.096,.143,20,10);
 for(let s of [-1,1])oval3(h,'Nostril rim',blackIron,s*.065,-.434,.152,.022,.027,.012);
 for(let y of [.044,-.367]){let w=y>0?.161:.116,d=y>0?.229:.143;form(h,'Harness',hide,[[y,w,d,.014],[y-.037,w,d,.014]],20)}
 oval3(spine,'Saddle blanket',cloth,0,1.49,-.151,.446,.176,.557,22);
 oval3(spine,'Saddle',hide,0,1.592,-.126,.359,.118,.429,22);
 oval3(spine,'Cantle',ink('riders',344,366,493,385,.34),0,1.646,-.446,.331,.119,.128);
 let tail=joint(spine,'Tail',0,1.505,-1.023);
 for(let j=-5;j<=5;j++){
 let a=j*.019;
 form(tail,'Tail locks',mane,[[.02,.028,.026,0,a*.44],[-.36,.034,.046,-.213,a],[-.792,.028,.033,-.268,a*1.17],[-1.21+.069*cos(j*4),.004,.001,-.352,a*.82]],7)
 }
 form(tail,'Tail hair',mane,[[.04,.048,.045],[0,.081,.076],[-.342,.122,.121,-.142],[-.781,.103,.095,-.209],[-1.122,.072,.051,-.262],[-1.208,.018,.012,-.324]],16,(p,a,j)=>{p[3]=.5+a/(2*pi);p[2]+=.019*sin(7*a+j*.26);if(j===5)p[1]+=.047*cos(6*a)});
 for(let s of [-1,1])for(let front of [-1,1]){
 let thigh=joint(g,'Upper leg',s*.226,1.226,front*.598);
 let knee=joint(thigh,'Hock',0,-.566,front*.082),foot=joint(knee,'Fetlock',0,-.44,-front*.067);
 form(thigh,'Limb',coat,[[.254,.014,.025],[.161,.119,.16],[.065,.154,.212],[-.04,.147,.213],[-.234,.123,.169,.033*front],[-.435,.071,.104,front*.064],[-.571,.068,.077,front*.082],[-.616,.048,.062,front*.082]],14);
 form(knee,'Cannon',coat,[[.046,.069,.083],[-.066,.068,.077],[-.214,.048,.054,-front*.043],[-.399,.061,.065,-front*.064],[-.46,.064,.065,-front*.067]],12);
 rod(foot,'Pastern',coat,[0,.033,0],[0,-.144,.031],.062,.072,10);
 form(foot,'Hoof',blackIron,[[-.092,.071,.081,.034],[-.203,.093,.124,.059],[-.219,.088,.115,.063]],12);
 legs.push({thigh,knee,foot,s,front})
 }
 return {g,neck,legs,tail,locks,spine,head:h,reins,up:new T.Vector3(0,1,0)}
}
// One continuous stride clock drives the hooves, sound, tack and both riders.
// Follow measured speed through turns without snapping the pose on a blocked step.
function gallopBlend(speed){
 const x=clamp((speed-6.3)/7.5,0,1);
 return x*x*(3-2*x)
}
function horseStride(speed){
 const trot=clamp((speed-2.3)/3.7,0,1);
 return 1.82+1.54*trot+2.64*clamp((speed-6.3)/7.5,0,1)
}
const leadStart=.264;
function horseLegOffset(speed,s,front){
 const trot=clamp((speed-2.3)/3,0,1),fast=gallopBlend(speed);
 // Centre the four new contacts between the two diagonals. No hoof
 // has to travel more than .264 of a cycle during the change of lead.
 const diagonal=(s>0?.5:0)+(front>0?.25+.25*trot:0);
 const gallop=leadStart+(s>0?.148:0)+(front>0?.324:0);
 return -2*pi*(diagonal+(gallop-diagonal)*fast)
}
function saddleMotion(a,out){
 const speed=a.saddleSpeed??a.speed??a.gait??0,f=gallopBlend(speed);
 const p=a.phase||0,g=p-2*pi*leadStart,second=a.name==='saba';
 const contact=1-(a.flight?sin(pi*a.flight.u):0);
 const move=clamp(speed/2.3,0,1)*contact;
 const slow=move*(1-f),fast=move*f,lag=second?.47:.32;
 // The rider absorbs the upwards impulse at the hip. At speed the seat
 // stays lighter, with one forward sweep per stride and a delayed shoulder.
 const beat=cos(2*p-lag),lift=sin(g-lag);
 out.rise=slow*(.014+.013*beat)+fast*(.044+.031*lift);
 out.reach=slow*.009*sin(2*p-lag)+fast*(.024+.026*cos(g-lag));
 out.sway=.011*slow*sin(p-.22)+.008*fast*sin(g-.61);
 out.pitch=.022*slow*sin(2*p-lag)+.046*fast*cos(g-lag);
 out.lean=slow*(.086+.037*sin(2*p-lag-.35))+fast*((second?.238:.269)+.072*cos(g-lag-.38));
 out.twist=slow*.022*cos(p-lag)+fast*.031*sin(g-.75);
 out.flex=slow*.047*beat+fast*(.082+.081*lift);
 out.hand=slow*.055*sin(2*p-lag-.56)+fast*.113*cos(g-lag-.73);
 out.drive=move;out.fast=fast;
 return out
}
function horsePose(h,phase,speed,t,rider=null){
 const rear=rider?.rear?sin(pi*rider.rear/1.18)**2:0;
 const plane=rider&&!rider.flight?mountGrade(rider):null;
 h.plane=plane;
 const alert=rider?.alarmed>t?clamp((rider.alarmed-t)*3,0,1):0;
 const resting=1-clamp(speed/2,0,1),breath=sin(t*(2.05+Math.min(2,speed*.2)));
 h.spine.scale.x=1+.009*breath*(1+.6*resting);
 h.neck.rotation.y=resting*(.046*sin(t*.87)+.034*sin(t*1.4));
 const run=clamp(speed/1.95,0,1),gallop=gallopBlend(speed),lead=phase-2*pi*leadStart;
 const contact=clamp(.61-.033*speed,.187,.61);
 const reach=run*Math.min(.61,horseStride(speed)*contact*.5);
 let nod=.029*sin(t*1.34)+run*((1-gallop)*.061*cos(2*phase)+.127*gallop*cos(lead));
 h.neck.rotation.x=nod-.135*alert+.011*breath;h.head.rotation.x=-.498-.54*nod+.084*alert;
 const ai=globalThis.npcWeather;
 if(ai){
  const u=ai.clock-ai.shakeAt;
  h.head.rotation.y=u>=0&&u<.93?.23*sin(31*u)*sin(pi*u/.93):0
 }
 if(rider?.greet){
  const v=rider.greet;
  h.neck.rotation.y+=.41*v;h.neck.rotation.x+=.145*v;
  h.head.rotation.y=.17*v+.075*v*sin(t*7.7);h.head.rotation.x-=.11*v
 }
 if(h.ears){
  h.ears.forEach((ear,i)=>{
   let flick=Math.max(0,sin(t*2.2+i*2.9))**12;
   ear.rotation.set((globalThis.currentWeather==='sandstorm'?-1.03:0)-.19*alert+.31*flick,.1*sin(t*1.2+i), (i?1:-1)*(.26*flick+.06*resting))
  });
  h.crest.rotation.set(.06*run*sin(phase-.7),0,.044*sin(t*2.1)+run*.145*sin(phase-.43))
 }
 h.spine.rotation.x=.057*run*gallop*sin(lead);
 const flutter=.04+.09*run+.11*gallop;
 h.tail.rotation.set(.099+.29*run+.17*gallop+.071*run*sin(phase-.64),.084*sin(t*2.06),.092*sin(t*2.85)+.087*run*cos(phase-.37));
 for(let j=0;j<h.locks.length;j++){
  let [lock,base]=h.locks[j];lock.quaternion.copy(base);lock.rotateX(.23*gallop+flutter*sin(t*5.8-j*.39+phase));lock.rotateZ(.071*cos(t*3.7-j*.31))
 }
 h.spine.position.y=(.022*(1-cos(2*phase))*(1-gallop)-.067*gallop*sin(lead))*run+.006*sin(t*2.25);
 for(let {thigh,knee,foot,s,front} of h.legs){
  let f=((phase+horseLegOffset(speed,s,front))/(2*pi)%1+1)%1;
  const swing=clamp((f-contact)/(1-contact),0,1),arc=sin(pi*swing);
  // Match the backwards sweep at lift-off and touchdown. Taper the
  // extra travel quickly to keep the cannon within its normal reach.
  const sweep=sin(2*pi*swing)*(1-contact)/(pi*contact*(1+72*arc*arc));
  const stride=reach*(f<contact?1-2*f/contact:-cos(swing*pi)-sweep);
  let lift=run*(front>0?.18:.147)*arc*arc*(1+gallop);
  // Hip slides with the shoulder blade. Solve the two actual bone vectors
  // so the sole stays on the contact plane throughout stance.
  let shift=stride*(front>0?.36:.31),z=stride-shift;
  if(plane&&!rear){
   // Compare each hoof against the fitted support plane, including the stride offset.
   let u=front*.61+stride,v=s*.226,c=cos(rider.angle),b=sin(rider.angle);
   let Y=floorLevel(rider.x-b*u-c*v,rider.s+c*u-b*v);
   lift+=clamp(Y-plane.y+u*sin(plane.pitch)-v*sin(plane.roll),-.095,.105)*(1-.75*arc*run)
  }
  let L=Math.hypot(.566,.082),M=Math.hypot(.44,.067);
  let y=Math.min(1.007-lift,Math.sqrt((L+M-.002)**2-z*z));
  thigh.position.set(s*.226,y+lift+.219,front*.598+shift);
  let [upper,k]=jointAngles(z*front,y,L,M);
  thigh.rotation.x=front*(upper+Math.atan2(.082,.566));
  knee.rotation.x=front*(k-Math.atan2(.082,.566)-Math.atan2(.067,.44));
  foot.rotation.x=-thigh.rotation.x-knee.rotation.x+.37*arc*run;
  foot.rotation.z=0;
  if(plane&&!rear&&(f<contact||run<1)){
   const u=front*.61+stride,v=s*.226,c=cos(rider.angle),b=sin(rider.angle);
   const x=rider.x-b*u-c*v,z=rider.s+c*u-b*v;
   const tilt=Math.atan2(floorLevel(x+.13*b,z-.13*c)-floorLevel(x-.13*b,z+.13*c),.26);
   const settle=1-run+run*clamp(12*Math.min(f,contact-f),0,1);
   foot.rotation.x+=clamp(tilt-plane.pitch,-.19,.19)*settle
  }
  if(rear&&front>0){
   // Fold from the current stride, without adding a second full bend
   // when a foreleg is already flexed.
   thigh.rotation.x+=rear*(-.92-thigh.rotation.x);
   knee.rotation.x+=rear*(1.68-knee.rotation.x);
   foot.rotation.x+=rear*(.42-foot.rotation.x)
  }
 }
 if(rider?.flight){
  let u=rider.flight.u,arc=sin(u*pi),takeoff=sin(2*pi*u);
  h.neck.rotation.x+=.22*arc-.09*takeoff;h.tail.rotation.x+=.31*arc;
  h.spine.position.y=.026*arc;h.spine.rotation.x=0;
  for(let {thigh,knee,foot,front,s} of h.legs){
   const lead=front>0,blend=clamp(arc*3.5,0,1);
   let fold=sin(pi*clamp((u-(lead?0:.17))/.83,0,1));
   thigh.position.y+=(1.226-thigh.position.y)*blend;
   thigh.position.z+=(front*.598-thigh.position.z)*blend;
   thigh.rotation.x+=((lead?-.87*fold-.22*arc:.59*arc-.31*fold)-thigh.rotation.x)*blend;
   knee.rotation.x+=((lead?1.76*fold:-1.05*fold)-knee.rotation.x)*blend;
   foot.rotation.x+=((lead?.49*fold:.84*fold)-foot.rotation.x)*blend
  }
 }else if(rider?.landed>t){
  const load=sin(pi*clamp((rider.landed-t)/.16,0,1))*(rider.landingStrength||1);
  h.spine.position.y-=.102*load;h.neck.rotation.x+=.092*load;h.head.rotation.x-=.057*load
 }
 fitReins(h,run,t)
}
// Transform the live grip into saddle space after the rider has leaned.
// Hold both reins in the free hand while the sword is drawn.
function fitReins(h,run,t,grip=null){
 for(let {side,links,bit} of h.reins){
  bit.set(side*.116,-.402,.04).applyQuaternion(h.head.quaternion).add(h.head.position).applyQuaternion(h.neck.quaternion).add(h.neck.position);
  let a=bit;
  links.forEach((link,i)=>{
   let b=link.userData.end,u=(i+1)/links.length;
   let mid=sin(pi*u),slack=.103-.05*run+.017*sin(4*t+.6*side);
   let tx=grip?grip.x+side*.014:side*.277,ty=grip?grip.y:1.921,tz=grip?grip.z:.23;
   b.set(bit.x+(tx-bit.x)*u+side*.149*mid,bit.y+(ty-bit.y)*u-slack*mid,bit.z+(tz-bit.z)*u);
   if(grip&&side<0)b.x-=.15*mid;
   link.position.copy(a);let v=link.userData.dir.subVectors(b,a);
   link.scale.y=v.length();link.quaternion.setFromUnitVectors(h.up,v.normalize());a=b
  })
 }
}
function reinGrip(h,handWorld,speed,t){
 if(!handWorld||!h.reins.length)return;
 const grip=h.grip??=new T.Vector3(),inverse=h.gripInverse??=new T.Matrix4();
 grip.set(0,-.04,0).applyMatrix4(handWorld).applyMatrix4(inverse.copy(h.spine.matrixWorld).invert());
 fitReins(h,clamp(speed/1.95,0,1),t,grip);
 for(let r of h.reins)for(let l of r.links)l.updateMatrixWorld(true)
}
function settleRidingCloak(r,a,pitch){
 if(!r.cloak)return;
 // Pivot around the cowl seam. Let the rider lean independently of the
 // trailing wool so the lower edge cannot flip forward across the head.
 let riding=a.mounted?1:a.mountBlend||0;
 let lean=pitch+r.body.rotation.x+r.torso.rotation.x;
 let tilt=-riding*Math.max(0,lean-.042);
 let c=cos(tilt),s=sin(tilt);
 r.cloak.rotation.x=tilt;
 r.cloak.position.set(0,.52*(1-c)-.15*s,-.15*(1-c)-.52*s)
}
// Dialogue is additive to the normal walk, weight transfer and breathing.
// Only cinematic actors own these props, so nothing leaks back into combat.
function filmPose(r,a){
 r.head.glance?.(now,a.beat.turn);
 const b=a.beat,head=r.head.rotation,spine=r.torso.rotation;
 spine.x+=b.lean;spine.y+=.32*b.turn;
 head.x+=b.nod-.3*b.lean;head.y+=.72*b.turn;
 if(r.giant){
  r.body.position.y-=.34*b.bend;
  r.body.position.z-=.15*b.bend;
  for(let n=0;n<2;n++){
   const dir=n?1:-1,leg=r.legs[n];
   leg.hip.rotation.x-=.85*b.bend;leg.knee.rotation.x+=1.71*b.bend;leg.ankle.rotation.x-=.86*b.bend;
   const skull=r.torso.getObjectByName(n?'Head 1':'Head -1');
   skull.rotation.set(.17-.12*b.bend+.076*sin(now*1.74+n*3),dir*(.31-.29*b.club)+.15*sin(now*1.51+n),-dir*.21)
  }
  head.x+=.072*b.speech;
  r.arms[0].shoulder.rotation.x-=.94*b.club-.37*b.bend;
  r.arms[0].elbow.rotation.x-=.44*b.club;
  r.arms[1].shoulder.rotation.x-=b.lift+.42*b.bend;
  r.arms[1].elbow.rotation.x-=.58*b.lift;
  return
 }
 if(a.passWind){
  // Keep the gloved right fist beside the bit while the left arm swings freely.
  coatReach(r.arms[0],-1,-.50,.035+.022*cos(a.phase*2),-.144+.052*cos(a.phase),1);
 }
 const arm=r.arms[1];
 arm.shoulder.rotation.x-=.65*b.lift+.96*b.reach;arm.shoulder.rotation.z+=.19*b.lift;
 arm.elbow.rotation.x-=.97*b.lift+.21*b.reach;
 if(r.head.beard)r.head.beard.rotation.x+=.072*b.speech;
 if(r.relic)r.relic.visible=false;
 if(!b.prop)return;
 r.props??={};r.relic=r.props[b.prop];
 if(!r.relic){
  const paper=b.prop==='map',g=r.relic=r.props[b.prop]=joint(r.torso,'Evidence',0,.19,.39);
  if(paper){
   const vellum=paint(0xd5b479),edge=paint(0x987044);
   oval3(g,'Vellum',vellum,0,0,0,.219,.009,.143,20,5);
   for(let d of [-1,1])rod(g,'Rolled edge',edge,[.165*d,0,-.14],[.165*d,0,.14],.023);
   for(let n=-3;n<=3;n++)oval3(g,'Seal',paint(0x8b3326),.037*n,.009,.03*sin(n*1.9),.011,.004,.011,8,4)
  }else{
   rod(g,'Seal',bronze,[0,0,-.012],[0,0,.012],.067,.067,16);
   button3(g,'Sun',gold,0,0,.015,.031)
  }
 }
 r.relic.visible=true;r.relic.position.y=.174+.115*b.lift;
 r.relic.rotation.x=(b.prop==='map'?-.56:.46)+.083*sin(now*1.6);
 for(let n=0;n<2;n++){
  const d=n?1:-1,hand=r.arms[n];
  hand.shoulder.rotation.set(-.46*b.lift,-d*.15,-d*.105);
  hand.elbow.rotation.set(-1.61*b.lift,0,-d*.16)
 }
}
function animateFigure(a,dt){
 let view=locationOf(a,viewFigures0);if(view.s<.18||Math.abs(view.x)>view.s*W/(2*F)+(a.boss?3:1.93))return;
 if((a.stageRole==='badri'||a.stageRole==='usupi')&&castModels[a.stageRole])return brotherStage.draw(a,dt);
 if(a.queen)return drawQueen(a);
 if(a.model&&a.portrait==null)return drawResident(a,dt,actorRange2(a));
 if(a.royal||a.name==='saba'||a.name==='stranger')return drawCast(a,dt,Math.sqrt(actorRange2(a)));
 let r=rigs.get(a);if(!r){r=a.boss?(a.frost?iceBeast():beast()):a.civilian?villagerRig(a):human(a.name);rigs.set(a,r)}
 let pos=locationOf(a,viewFigures1);if(pos.s<.18)return;
 let y=a.innGuest?0:a===player?ediseuHeight(a):floorLevel(a.x,a.s),scale=a.boss?2.04:a.scale|| (r.saba?sabaScale:r.foe?.98:1);
 a.gait=(a.gait??0)+(a.speed-(a.gait??0))*(1-Math.exp(-dt*15));
 let pace=clamp((a.gait-2.35)/3,0,1);
 let stride=a.mounted?horseStride(a.gait):a.boss?3.38:scale*(1.50+1.61*pace)*clamp(a.gait/1.68,.62,1);
 a.footSlope=!a.mounted&&!a.dive&&!r.giant?walkingGrade(a,pos.s):null;
 let metres=a.odometer==null?dt*a.gait:Math.max(0,a.odometer-(a.lastDistance??0));a.lastDistance=a.odometer;
 if(a.name==='ediseu'&&onFoot(a)){
  a.gait=a.walkSpeed??a.gait;
  a.phase=a.walkPhase??(a.phase+2*pi*metres/walkStride(walkerBuild.ediseu,a.gait))%(2*pi)
 }else if(!a.mounted||a!==player||typeof a.ridePhase!=='number')a.phase=(a.phase+2*pi*metres/stride)%(2*pi);else a.phase=a.ridePhase%(2*pi);
 if(a.revel){a.phase=a.revel.phase;a.gait=a.speed}
 if(r.wrestled){
  r.body.rotation.set(0,0,0);r.wrestled=false;
  if(r.weapon){r.weapon.mount.visible=true;r.cloak.visible=true}
 }
 pose(r,a,a.revel?.clock??now);if(a.beat)filmPose(r,a);if(a===player)vaultPose(r,a);
 if(a.petBear){
  const w=strokeMix(a.petBear.stroke);
  r.torso.rotation.x+=w*.175;r.head.rotation.x+=w*.26
 }
 if(a.petFox){
  const f=a.petFox.fox;
  crouchForPet(r,a,strokeMix(a.petFox.stroke),floorLevel(f.x,f.s)+(f.kind===2?.644:.726))
 }
 if(a.listenBeat){
  r.head.rotation.x+=.22*a.listenBeat;
  r.head.rotation.y-=.09*a.listenBeat;
  r.torso.rotation.x+=.044*a.listenBeat
 }
 if(a.petCat){
  const f=a.petCat.cat;
  crouchForPet(r,a,strokeMix(a.petCat.stroke),f.y+.53*villageCats.designs[f.id][5])
 }
 if(a.petPenguin)crouchForPenguin(r,a);
 if(a.fishing||a.reeling)anglerPose(r,a.fishing||a.reeling);
 if(a.eagle)carriedPose(r,a.eagle);
 if(a.revel)revelPose(r,a.revel);
 // Size the rider in body space. Scaling the root would enlarge the mount
 // and pull the stirrups, saddle and hooves away from their anchors.
 if(a.name==='ediseu'){
  const seated=a.mounted?1:a.mountBlend||0;
  const extra=standingScale-1-.056*seated;
  r.body.scale.set(1.042,1+extra,1.042);
  if(!a.mounted&&seated)r.body.position.y-=1.014*extra*seated
 }
 const root=r.pivot??=joint(null,a.name);if(!r.body.parent)root.add(r.body);
 if(!r.giant&&!r.seat)r.seat=oval3(r.body,'Riding coat',r.saba?dark:cloth,0,1.005,0,.228,.142,.172);
 if(r.seat)r.seat.visible=!!a.mounted;
 if(r.saba){r.head.scale.set(1.04,.99,.974);r.torso.scale.x=.92;r.body.scale.x=.947}
 if(a.mounted){
 let horse=r.mount??=r.saba?ridingHorse(true):personalSteed(a);if(!horse.g.parent)root.add(horse.g);
 horse.g.visible=true;horsePose(horse,a.phase,a.saddleSpeed??a.speed,now,a);
 if(a.flight){let u=sin(pi*a.flight.u);r.torso.rotation.x+=.39*u;r.head.rotation.x-=.26*u}
 // Rotate the saddle anchor with the spine, including compression on landing.
 const seat=horse.seat??=new T.Vector3();
 seat.set(r.ride.sway,1.712+r.ride.rise,-.126+r.ride.reach).applyQuaternion(horse.spine.quaternion).add(horse.spine.position);
 r.body.rotation.x=horse.spine.rotation.x*.64+r.ride.pitch;
 }else if(r.mount){r.mount.g.visible=false;r.body.rotation.x=r.body.rotation.z=0}
 if(a.mountBlend!=null){
  const mount=a===player?horseState:companionMount;
  if(mount)y+=(mountGrade(mount).y-y)*a.mountBlend
 }
 root.position.set(a.x,y+(a.stageY||0),-a.s);
 // Pitch through the hoof contact points while traversing slopes.
 let pitch=0,roll=0;
 if(a.mounted){
  const plane=a.innGuest&&a.stageRole?{y:0,pitch:0,roll:0}:r.mount.plane||mountGrade(a);root.position.y=plane.y;pitch=plane.pitch;roll=plane.roll;
  if(a.rear){let v=.71*sin(pi*a.rear/1.18)**2;pitch-=v;root.position.y+=.61*sin(v);r.torso.rotation.x+=v*.41}
  r.body.rotation.x-=pitch*.48;r.body.rotation.z=-roll*.52+(a.bank||0);
  // Apply bank and pitch about the pelvis.
  const hip=r.hipOffset??=new T.Vector3();
  hip.set(0,1.014*r.body.scale.y,0).applyQuaternion(r.body.quaternion);
  r.body.position.copy(r.mount.seat).sub(hip);
  if(a.flight)r.body.position.y+=.12*sin(pi*a.flight.u)
 }
 if(a.mounted&&!a.launch&&a.name==='ediseu'){
  r.body.updateMatrix();r.mount.spine.updateMatrix();
  ridingLegs(r.legs,r.body.matrix,r.mount.spine.matrix,walkerBuild.ediseu)
 }
 if(a.dive){
  pitch=a.dive.turn;
  flipPose(r,a.dive);
  // Rotate about the hips, not the soles.
  const offset=1.06*sin(pitch);
  root.position.x+=sin(a.angle)*offset;root.position.y+=1.06*(1-cos(pitch));root.position.z+=cos(a.angle)*offset
 }
 if(a.launch)vaultOffPose(r,a.launch);
 if(r.head.plait){
  // Counter a nod so the knot hangs clear of the raised chest plates.
  const tilt=r.head.rotation.x+r.head.beard.rotation.x;
  r.head.beard.rotation.x-=.72*tilt;
  r.head.plait.rotation.set(-.38-.55*tilt+.036*sin(now*3.5),0,.049*sin(a.phase)*clamp(a.speed/3,0,1))
 }
 if(a.bout){
  r.wrestled=true;
  if(r.weapon){r.weapon.mount.visible=false;r.cloak.visible=false}
  chidaoba.posture(r,a)
 }
 settleRidingCloak(r,a,pitch);
 root.rotation.set(pitch,pi+a.angle,a.fall*1.48+roll,'YXZ');
 root.scale.setScalar(scale);if(a.stageRole||a.keeper)guardianArt.costume(r,a,root);
 if(a.name==='ediseu'&&r.weapon&&(a===player||a.stageRole==='hero'))rainMantle(r,a,Math.min(.09,dt));
 if(a.wake)guardianFilm.wakePose(r,a);
 if(typeof caverns!=='undefined')caverns.grip(a,r);
 if(a.innGuest&&a.sip!=null)drinkPose(r,a,root);
 root.updateMatrixWorld();
 if(a.petBear)strokeBear(r,a.petBear);
 if(a.petCat)villageCats.stroke(r,a.petCat);
 if(a.petFox)strokeFox(r,a.petFox);
 if(a.petPenguin)strokePenguin(r,a.petPenguin);
 if(a.fishing||a.reeling)drawFishingRod(r,a.fishing||a.reeling);
 if(a.mounted&&!a.launch)reinGrip(r.mount,r.arms[1].hand.matrixWorld,a.speed,now);
 if(typeof caverns!=='undefined')caverns.torch(a,r);
 actorTier=characterTier(a,actorRange2(a));
 drawTree(root,true,a.hurt);if(a.mounted)drawSteed(r.mount,actorTier?2:0);actorTier=0;
}
function outfitSaba(r){
 const g=r.torso,hem=ink('saba9',278,422,297,607,.28),hide=ink('saba9',1064,262,1104,319,.17);
 for(let side of [-1,1]){
  for(let k=0;k<=7;k++){
   let t=k/7;
   oval3(g,'Carved bead',k%2?paint(0xe8d7bd):bronze,side*.106*t,.428+.12*t,.194-.041*t,.009,.014,.008,7,4)
  }
  grid(g,'Gilt vine braid',hem,3,7,(u,v)=>[side*(.022+u*.021),.014-.57*v,.177+.044*v]);
  grid(g,'Tunic border',hem,7,2,(u,v)=>[side*(.024+.229*u),-.536-.022*v,.221-.025*u*u,v,u]);
 }
 let scabbard=joint(g,'Hunting knife',.21,.064,.124);scabbard.rotation.z=.29;
 rod(scabbard,'Carved sheath',hide,[0,-.32,0],[0,.015,0],.009,.031,9);
 rod(scabbard,'Silver bands',silver,[0,-.022,0],[0,.004,0],.032,.035,10);
 rod(scabbard,'Hilt',strap,[0,0,0],[0,.118,0],.016,.015,10);
 oval3(scabbard,'Pommel',silver,0,.122,0,.021,.018,.021,9,6);
 button3(g,'Carnelian pendant',paint(0xb24b2e,.7),0,.406,.204,.017);
 for(let row=0;row<5;row++)for(let i=-4;i<=4;i++){
  let x=.044*i+.01*(row%2),y=.167+.056*row,z=.015+(.146+.017*row/4)*Math.sqrt(Math.max(.06,1-(x/(.202+.013*row))**2));
  let scale=oval3(g,'Overlapping leather scale',ink('saba9',224,260,239,280,.16),x,y,z,.024,.033,.008,7,4);scale.rotation.y=x*3
 }
}

// Preserve the two end rings and the wrap seam when reducing small
// accessories on distant characters. Articulated transforms stay intact.
const figureLODs=new WeakMap();
function simplifyFigure(o,tier){
 let g=o.geometry,grid=g.userData.grid;
 if(!grid||o.name.includes('cloak')||o.name.includes('cape')||o.name==='Saba detailed front')return;
 if(tier===1&&(o.name==='Face'||o.name==='Sculpted NPC head'))return;
 let [w,h,reverse]=grid;
 if(w<7||h<2||g.attributes.position.version)return;
 let saved=figureLODs.get(g);
 if(!saved){saved=[g];figureLODs.set(g,saved)}
 if(!saved[tier]){
  // Keep rounded limb profiles and the original UV seam at mid range.
  const W=tier===2?Math.max(5,Math.ceil(w/3.5)):Math.min(w,Math.max(8,2*Math.ceil(w*.35)));
  const H=tier===2?Math.max(2,Math.ceil(h/2.8)):Math.min(h,Math.max(3,Math.ceil(h*.72)));
  if(W===w&&H===h)return g;
  let low=new T.BufferGeometry(),idx=[];
  for(let name of ['position','normal','uv']){
   let values=[],a=g.attributes[name];
   for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){
    let z=(Math.round(j*h/H)*(w+1)+Math.round(i*w/W))*a.itemSize;
    for(let k=0;k<a.itemSize;k++)values.push(a.array[z+k])
   }
   low.setAttribute(name,new T.Float32BufferAttribute(values,a.itemSize))
  }
  for(let j=1;j<=H;j++)for(let i=1;i<=W;i++){
   let d=i+j*(W+1),a=d-W-2,b=a+1,c=d-1;
   if(reverse)idx.push(a,b,c,c,b,d);else idx.push(a,c,b,b,c,d)
  }
  low.setIndex(idx);saved[tier]=low
 }
 return saved[tier]
}
let actorTier=0;

function mountGrade(a){
 if(a.flight){let f=a.flight;return {y:f.y,pitch:-.225*sin(2*pi*f.u),roll:0}}
 const c=cos(a.angle),b=sin(a.angle);
 const at=(z,x)=>floorLevel(a.x-b*z-c*x,a.s+c*z-b*x);
 const f1=at(.61,.226),f2=at(.61,-.226),r1=at(-.61,.226),r2=at(-.61,-.226);
 return {y:(f1+f2+r1+r2)*.25,pitch:clamp(Math.atan2(r1+r2-f1-f2,2.44),-.43,.43),
 roll:clamp(Math.atan2(f1+r1-f2-r2,.904),-.19,.19)}
}

// Rider faces local +Z. The near ankle is held over the iron while the
// opposite boot travels behind the cantle. Release both feet to slide down.
function stirrupPose(r,a){
 const u=a.stirrup??a.swordBlend??a.mountBlend,side=a.mountSide||1;
 const ramp=(l,h)=>seaSmooth((u-l)/(h-l));
 const rise=ramp(.21,.58),seat=ramp(.70,1),reach=ramp(.26,.52)*(1-seat);
 const sweep=sin(pi*ramp(.35,.88)),weight=sin(pi*ramp(.20,.385));
 const absorb=a.gettingOff?sin(pi*ramp(0,.23)):weight*.62;
 const height=.94*rise-.242*seat-.137*absorb;
 const slide=ramp(.34,.83),lean=side*.115*reach;
 r.body.position.set(lean,height,-.126*rise);
 r.torso.rotation.set(.46*reach+.26*absorb,side*(.65*reach-.33*sweep),-side*.29*reach);
 r.head.rotation.set(.21*reach,-side*.36*reach,0);
 for(let i=0;i<2;i++){
  const s=i?1:-1,{hip,knee,ankle}=r.legs[i],arm=r.arms[i];
  const near=s===-side,plant=near?ramp(.035,.28)*(a.gettingOff?ramp(.26,.55):1):0;
  const across=side*(1.14*(1-slide)-.459)-lean-s*.133;
  const down=.806+height-plant*.99;
  const [upper,lower]=jointAngles(.18*plant,Math.hypot(down,across*plant),.414,.393);
  const free=near?0:sweep;
  hip.rotation.set((upper+free*1.42)*(1-seat)-.87*seat,
    s*(.51*seat+.32*free),(.07*s*(1-plant)+Math.atan2(across*plant,Math.max(.08,down))+s*.72*free)*(1-seat)+.64*s*seat,'ZYX');
  knee.rotation.set((lower+.42*free)*(1-seat)+1.21*seat,0,-.38*s*seat);
  ankle.rotation.x=-(upper+lower)*(1-seat)-.31*seat-.3*free;
  arm.shoulder.rotation.set(-(near?1.42:.88)*reach-.51*seat,.17*side*reach,.214*s+.27*side*reach);
  arm.elbow.rotation.x=-.235-.68*reach-.38*seat
 }
}
function flipPose(r,a){
 const u=a.u,crouch=sin(pi*clamp(a.time/.28,0,1)),tuck=seaSmooth((u-.055)/.17)*(1-seaSmooth((u-.52)/.2));
 const air=sin(pi*u),reach=seaSmooth(u/.06)*(1-seaSmooth((u-.11)/.11));
 r.body.position.set(0,-.255*crouch,0);r.body.rotation.set(0,0,0);
 r.torso.rotation.set(.55*crouch+.52*tuck,0,0);r.head.rotation.set(.34*tuck-.2*crouch,0,0);
 for(let i=0;i<2;i++){
  const s=i?1:-1,{hip,knee,ankle}=r.legs[i],arm=r.arms[i];
  hip.rotation.set(-.78*crouch-1.65*tuck,0,s*.10);
  knee.rotation.set(1.52*crouch+2.12*tuck,0,0);
  ankle.rotation.x=-.67*crouch-.38*tuck+.3*air;
  arm.shoulder.rotation.set(.68*crouch-2.24*reach-.9*tuck,0,s*(.13+1.35*air*(1-tuck)));
  arm.elbow.rotation.x=-.14-.95*tuck
 }
}
function vaultOffPose(r,a){
 const rise=seaSmooth(a.t/.335),extend=seaSmooth((a.t-.33)/.235);
 const u=clamp((a.t-.78)/1.25,0,1),air=sin(pi*u);
 const land=sin(pi*clamp((a.t-2.03)/.41,0,1)**.70);
 const crouch=rise*(1-extend)+.29*sin(pi*clamp((a.t-.64)/.14,0,1)),lift=rise*(.59+.41*extend);
 if(a.t<.78){
  r.body.position.y+=lift*1.06-.042*sin(pi*clamp((a.t-.64)/.14,0,1));r.body.position.z+=.116*rise;
  r.body.rotation.x*=1-rise;r.body.rotation.z*=1-rise
 }else r.body.position.set(0,-.305*land,0);
 r.torso.rotation.set(.79*crouch+.23*air+.68*land,.11*a.side*air,0);
 r.head.rotation.x=-.31*crouch-.24*land;
 for(let i=0;i<2;i++){
  const s=i?1:-1,{hip,knee,ankle}=r.legs[i],arm=r.arms[i];
  const bend=.99*crouch+.77*air+.91*land;
  hip.rotation.set(-.87*(1-rise)-bend+.21*s*air,.51*s*(1-rise),s*(.64-.56*rise+.23*air+.092*land),'ZYX');
  knee.rotation.set(1.21*(1-rise)+2*bend,0,-.38*s*(1-rise));
  ankle.rotation.x=-.31*(1-rise)-bend+.26*air;
  arm.shoulder.rotation.set(-.51*(1-rise)+.57*crouch-1.07*land-.39*air,0,s*(.13+.71*crouch+1.24*air+.28*land));
  arm.elbow.rotation.x=-.19-.42*(1-rise)-.39*land
 }
}
