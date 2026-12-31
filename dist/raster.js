// Triangle rasterizer shared by the entire campaign, including browsers without GPU acceleration.
// Camera basis uses the simulation's +s = -Z convention. Depth is reciprocal camera distance.
let innSurface=0,innFlicker=1,surfaceRelief=0,meadowWind=false;
let valleyAir=0,valleyScenery=false,valleyCrag=false;
let mapW,mapH,mapData,mapRepeat,desertScenery,marketShade,marketSun,marketStrength,craftSurface;
let verts=new Float32Array(0),matRead,ambientR,ambientG,ambientB,gloss,alphaCut,litActor;

const hiddenAtDistance=new Set(['Ear fold','Purse stud','Thumb','Gold pendant','Fingertip','Finger','Saddle rivet','Whiskers','Stud','Rein','Stirrup leather','Strap buckle','Woven strand','Beard clasp','Beard tassel']);
function drawTree(root,actor=false,hurt=0){
 if(!root.visible)return;
 if(actor&&actorTier===2&&hiddenAtDistance.has(root.name))return;
 if(root.isMesh){
 let original=root.geometry;
 if(actor&&actorTier)root.geometry=(actorTier===2&&(root.userData.distantHair||root.userData.distantGeometry))||simplifyFigure(root,actorTier)||original;
 drawGeometry(root,actor,hurt);root.geometry=original
 }
 for(let i=0;i<root.children.length;i++)drawTree(root.children[i],actor,hurt)
}
let stormVeil=0,snowVeil=0,stormLight=0,stageFade=0,filmSlope=0,filmWarmth=0,palaceMist=0,filmSet=0;
let cull=false,vistaPass=false,vistaFade=0,landPass=false,mountainPass=false,waterPass=0;
const enclosed=new Set(['Limb','Cannon','Hoof','Tail hair','Ribcage and croup','Shoulder','Cheek','Muzzle','Head','Face','Saddlebag','Saddle','Upper arm','Forearm','Thigh','Trunk','Outcrop','Torso','Pastern','Pinna']);
// Conservative screen-space test for rigid scenery. Test before transforming
// the vertex array. Leave animated, planted and near-plane geometry alone.
const sceneryBounds=new WeakMap();
function sceneryHidden(g,m){
 const position=g.attributes.position;
 let box=sceneryBounds.get(g);
 if(!box||box.version!==position.version||box.position!==position){
  g.computeBoundingBox();
  const {min,max}=g.boundingBox;
  box={version:position.version,position,x:(max.x+min.x)/2,y:(max.y+min.y)/2,z:(max.z+min.z)/2,
       w:(max.x-min.x)/2,h:(max.y-min.y)/2,l:(max.z-min.z)/2};
  sceneryBounds.set(g,box)
 }
 const {x,y,z,w,h,l}=box;
 const X=m[12]-viewX+m[0]*x+m[4]*y+m[8]*z,S=-m[14]-viewS-m[2]*x-m[6]*y-m[10]*z,
       Y=cam.y-m[13]-m[1]*x-m[5]*y-m[9]*z;
 const side=X*U-S*V,d=X*V+S*U;
 const span=Math.abs(m[0]*U+m[2]*V)*w+Math.abs(m[4]*U+m[6]*V)*h+Math.abs(m[8]*U+m[10]*V)*l,
       extent=Math.abs(m[0]*V-m[2]*U)*w+Math.abs(m[4]*V-m[6]*U)*h+Math.abs(m[8]*V-m[10]*U)*l;
 if(d+extent<.14)return true;
 if(d-extent<=.14)return false;
 const dy=Math.abs(m[1])*w+Math.abs(m[5])*h+Math.abs(m[9])*l;
 const near=F/(d-extent),far=F/(d+extent);
 const x0=Math.max(0,Math.floor(W*.5+(side-span)*(side<span?near:far))),
       x1=Math.min(W-1,Math.ceil(W*.5+(side+span)*(side>-span?near:far))),
       y0=Math.max(0,Math.floor(cam.hz+(Y-dy)*(Y<dy?near:far))),
       y1=Math.min(H-1,Math.ceil(cam.hz+(Y+dy)*(Y>-dy?near:far)));
 if(x0>x1||y0>y1)return true;
 if((x1-x0)*(y1-y0)>12000)return false;
 const closest=1.0002/(d-extent);
 for(let row=y0;row<=y1;row++)
  for(let i=row*W+x0,end=row*W+x1;i<=end;i++)if(depth[i]<closest)return false
 return true
}
function drawGeometry(object,actor,hurt){
 if(typeof gpu!=="undefined"&&gpu){gpu.queue(object,actor,hurt);return}
 const shape=object.geometry,info=object.userData.ink,attrs=shape.attributes,
 xyz=attrs.position.array,normal=attrs.normal.array,uv=attrs.uv.array,indices=shape.index.array;
 const m=object.matrixWorld.elements;
 const planted=object.userData.planted&&rootHeights&&m[12]<368&&m[14]>-1088;
 if(!actor&&!planted&&xyz.length>=216&&sceneryHidden(shape,m))return;
 filmSlope=info.alpine||0;
 filmSet=typeof guardianFilm!=="undefined"&&mode==="story"?guardianFilm.stage:0;
 stormLight=filmSet===3?guardianFilm.flash:0;
 const cue=typeof mode!=='undefined'&&mode==='story'?globalThis.guardianChapter?.cueIndex:null;
 filmWarmth=filmSet===1?2:!filmSet&&(cue===-1||cue===41)?1:0;
 matRead=textures[info.source];alphaCut=!!info.cut;
 let w=mapW=matRead.w,h=mapH=matRead.h;
 mapData=matRead.data;mapRepeat=!!matRead.repeat;
 surfaceRelief=info.source==='quarry'?.29:info.source==='rubbleWall'?.25:info.source==='oakRelief'?.18:0;
 meadowWind=info.source==='bladeBed';
 desertScenery=!actor&&m[12]>304&&m[12]<944&&m[14]< -1040;
 valleyScenery=valleyAir>0&&!actor&&!filmSet&&m[12]>2221&&m[12]<2860&&m[14]>-1040&&m[14]<48;
 valleyCrag=info.source==='valleyRock'&&m[12]>2221&&m[14]>-1040;
 craftSurface=mapRepeat&&info.source.startsWith('oasis');
 vistaPass=info.source==='vista';vistaFade=object.userData.blend||0;
 const aoEnabled=typeof opts==='undefined'||opts.ao!==false;
 const ao=aoEnabled&&attrs.occlusion?.array,dye=attrs.dye?.array;
 litActor=actor;gloss=info.shine;mountainPass=info.source==='mountain';landPass=mountainPass||info.source==='ground'||typeof info.source==='string'&&info.source.startsWith('atoll');waterPass=info.source==='torrent'?7:info.spring?6:info.source==='current'?5:info.source==='polarWater'?4:info.source==='ocean'?1:info.source==='falling'?2:info.source==='mire'?3:0;cull=enclosed.has(object.name);
 let tint=info.tint,k=actor?.974:info.source==='ground'||mountainPass?1:.93;
 k*=cpuExposure;
 ambientR=(tint>>16)/255*k*(1-darkness*(actor?.24:.45)+hurt*.92);
 ambientG=(tint>>8&255)/255*k*(1-darkness*(actor?.136:.29));
 ambientB=(tint&255)/255*k*(1.02+darkness*(actor?.1:.013));
 innSurface=cam?.pub?(info.source==='innGlass'?2:info.source==='innFloor'?3:
  info.pubFlame?4:1):0;
 if(innSurface)innFlicker=1+.092*sin(now*8)+.056*sin(now*13);
 const env=innSurface?null:globalThis.weatherManager,dir=env?.light;
 marketShade=(actor||mountainPass||craftSurface)&&Math.abs(viewX-724)<274&&Math.abs(viewS-1580)<490?
  globalThis.desertVillage?.shadowTile:null;
 marketSun=env?.keyPower??1;
 marketStrength=(aoEnabled?.00065:0)+.00235*marketSun;
 if(env){
  const c=env.sky,day=env.keyPower,wet=landPass?1-env.rain*.18:1;
  ambientR*=wet*(.44+.43*c[3]+.22*c[0]*day);ambientG*=wet*(.44+.43*c[4]+.22*c[1]*day);ambientB*=wet*(.44+.43*c[5]+.22*c[2]*day);
  if(info.spirit){ambientR*=1.27;ambientG*=1.89;ambientB*=1.73}
  if(snowVeil&&!actor){ambientR*=.51;ambientG*=.78;ambientB*=.898}
  if(info.candle){ambientR+=.49*info.candle;ambientG+=.21*info.candle}
 }
 let count=xyz.length/3;if(verts.length<(count+6)*7)verts=new Float32Array((count+6)*7);
 const b=verts,offsetX=m[12]-viewX,offsetS=-m[14]-viewS,offsetY=cam.y-m[13];
 const sx=1/Math.hypot(m[0],m[1],m[2]),sy=1/Math.hypot(m[4],m[5],m[6]),sz=1/Math.hypot(m[8],m[9],m[10]);
 // Transform lighting directions once for each draw, including nonuniform scales.
 const clothWind=info.windCloth&&env&&Math.abs(offsetX)<34&&Math.abs(offsetS)<34?env.windStrength:0;
 const ax=m[0]*sx,ay=m[1]*sx,az=m[2]*sx,bx=m[4]*sy,by=m[5]*sy,bz=m[6]*sy,cx=m[8]*sz,cy=m[9]*sz,cz=m[10]*sz;
 const quarry=info.source==='quarry'&&m[12]===0&&m[14]===0;
 const half=gloss>.4&&actor?1/Math.sqrt(2+1.252*V+.72*U):0;
 let left=0,right=0,front=0,top=0,bottom=0;
 for(let n=0,a=0,d=0;n<count;n++,a+=3,d+=7){
 let x=xyz[a],y=xyz[a+1],z=xyz[a+2];
 let X=offsetX+m[0]*x+m[4]*y+m[8]*z,S=offsetS-m[2]*x-m[6]*y-m[10]*z,Y=offsetY-m[1]*x-m[5]*y-m[9]*z;
 if(clothWind&&y>.45){
  const gust=Math.sin(now*2.47+(X+viewX)*.39+(S+viewS)*.28)+.41*Math.cos(now*4.18-(S+viewS)*.71);
  const sway=gust*clothWind*seaSmooth((y-.45)/1.55)*(.12+.054*Math.cos(x*3));
  X+=env.windDirection.x*sway;S+=env.windDirection.s*sway
 }
 if(info.crop&&env?.windDirection){
  const sway=.072*(1-uv[2*n+1])*(env.windStrength||0)*sin(now*2.47+(X+viewX)*.39+(S+viewS)*.28);
  X+=env.windDirection.x*sway;S+=env.windDirection.s*sway
 }
 if(meadowWind&&env?.windDirection&&y>.025){
  const wind=.043*(env.windStrength||.17)*seaSmooth(y/.28)*sin(now*2.47+X*.39+S*.28);
  X+=env.windDirection.x*wind;S+=env.windDirection.s*wind
 }
 if(planted&&y<.145){
  const w=clamp((.145-y)/.071,0,1);
  Y-=(rootLevel(X+viewX,S+viewS)-m[13])*w*w*(3-2*w)
 }
 let side=X*U-S*V,dist=X*V+S*U;
 let inv=1/Math.max(.14,dist),px=W*.5+F*side*inv;
 b[d]=px;b[d+1]=cam.hz+F*Y*inv;b[d+2]=inv;b[d+3]=uv[2*n]*w*inv;b[d+4]=uv[2*n+1]*h*inv;b[d+6]=dist;
 // Baked plates have world-space vertices. Do not stretch the
 // cylindrical cap UVs over a five-metre vertical fracture.
 if(quarry){
  b[d+3]=(x*.161-z*.109+y*.023)*w*inv;
  b[d+4]=(y*-.191+z*.093+x*.061)*h*inv
 }
 if(b[d+1]<0)top++;if(b[d+1]>H)bottom++;if(px<0)left++;if(px>=W)right++;if(dist>.14)front++;
 if(info.source==='ground'||mountainPass){b[d+5]=dir?.79+.37*env.keyPower*(dir[0]*normal[a]+dir[1]*normal[a+1]+dir[2]*normal[a+2]):.83-.4*normal[a]+.23*normal[a+2]+.16*normal[a+1];if(ao)b[d+5]*=1-ao[n];continue}
 x=normal[a];y=normal[a+1];z=normal[a+2];
 const nx=x*ax+y*bx+z*cx,ny=x*ay+y*by+z*cy,nz=x*az+y*bz+z*cz;
 let sun=dir?(nx*dir[0]+ny*dir[1]+nz*dir[2])*env.keyPower:-.626*nx+.692*ny+.36*nz,view=nz*U-nx*V;
 let rim=Math.max(0,1-Math.abs(view)),spec=Math.max(0,view*.86+ny*.38-nx*.32);
 spec=Math.min(1,spec);let sixth=spec*spec*spec;sixth*=sixth;
 let value=(actor?.703:.689)+.39*Math.max(sun,0)+.153*ny+.16*Math.max(view,0)+.196*rim*rim+gloss*(.12+.48*sixth*sixth+.07*rim);
 if(half){
  let reflection=clamp((view+sun)*half,0,1);
  let a=reflection*reflection;a*=a;a*=a;a*=a;value+=gloss*.29*a*a
 }
 if(info.coat){
  // View-dependent edge and direct glint for the software path.
  const inv=1/Math.max(.001,Math.hypot(X,Y,S)),facing=clamp((-X*nx+Y*ny+S*nz)*inv,0,1);
  const eyeSun=dir?(-X*dir[0]+Y*dir[1]+S*dir[2])*inv:.1;
  const ndh=clamp((facing+sun)/Math.sqrt(Math.max(.001,2+2*eyeSun)),0,1);
  value+=(.04+.96*(1-facing)**5)*.53+marketSun*(info.coat===2?.68:.46)*ndh**72
 }
 if(valleyCrag){
  const fold=sin(.084*(X+viewX)-.103*(S+viewS))+cos(.17*(S+viewS)+.13*(X+viewX));
  value*=.85+.12*fold+.13*Math.max(0,sun)
 }
 if(info.cut)value=.79+.29*Math.abs(sun);
 if(meadowWind)value=(.75+.32*Math.abs(sun))*(.56+.62*seaSmooth(y/.21));
 if(info.source==='solar')value=1.25;
 if(info.source==='oasisCloth')value+=.19*Math.max(0,-sun);
 if(craftSurface)value*=1.04;
 if(innSurface)value=.81+.19*ny+.13*Math.abs(nx);
 if(ao)value*=1-ao[n];
 if(dye)value*=1+.3*dye[a]+.6*dye[a+1]+.1*dye[a+2];
 b[d+5]=value
 }
 if(top===count||bottom===count||left===count||right===count||!front)return;
 for(let n=0;n<indices.length;n+=3){
 let i=indices[n]*7,j=indices[n+1]*7,k=indices[n+2]*7;
 if((b[i+1]<0&&b[j+1]<0&&b[k+1]<0)||(b[i+1]>H&&b[j+1]>H&&b[k+1]>H)||(b[i]<0&&b[j]<0&&b[k]<0)||(b[i]>W&&b[j]>W&&b[k]>W))continue;
 if(b[i+6]>.14&&b[j+6]>.14&&b[k+6]>.14)rasterTri(b,i,j,k);
 else if(b[i+6]>.14||b[j+6]>.14||b[k+6]>.14)clipNear(b,i,j,k,count*7)
 }
}
function clipNear(b,i,j,k,base){
 let points=[],a=k;
 for(let c of [i,j,k]){
 let za=b[a+6],zc=b[c+6];
 if((zc>.14)!==(za>.14)){
 let t=(.14-za)/(zc-za),u=1-t;
 for(let n=0;n<=4;n++){
 let origin=n===0?W*.5:n===1?cam.hz:0;
 b[base+n]=origin+((b[a+n]-origin)*u/b[a+2]+(b[c+n]-origin)*t/b[c+2])/.14
 }
 b[base+5]=b[a+5]*u+b[c+5]*t;b[base+6]=.14;points.push(base);base+=7
 }
 if(zc>.14)points.push(c);a=c
 }
 for(let m=2;m<points.length;m++)rasterTri(b,points[0],points[m-1],points[m])
}
function rasterTri(b,i,j,k){
 let x=b[i],y=b[i+1],x1=b[j],y1=b[j+1],x2=b[k],y2=b[k+1];
 let u0=Math.max(0,Math.ceil(Math.min(x,x1,x2))),u1=Math.min(W-1,Math.floor(Math.max(x,x1,x2))),v0=Math.max(0,Math.ceil(Math.min(y,y1,y2))),v1=Math.min(H-1,Math.floor(Math.max(y,y1,y2)));
 if(u0>u1||v0>v1)return;
 let dx=x1-x,dy=y1-y,ex=x2-x,ey=y2-y,D=dx*ey-dy*ex;if(Math.abs(D)<(landPass?1e-8:.01))return;
 // Back faces of opaque, closed forms cannot contribute to the image.
 if(cull&&D>0)return;
 let ax=ey/D,ay=-ex/D,bx=-dy/D,by=dx/D;
 let z=b[i+2],za=b[j+2]-z,zb=b[k+2]-z,u=b[i+3],ua=b[j+3]-u,ub=b[k+3]-u,v=b[i+4],va=b[j+4]-v,vb=b[k+4]-v;
 let l=b[i+5],la=b[j+5]-l,lb=b[k+5]-l,tw=mapW,th=mapH,data=mapData;
 let longEdge=u1-u0>14&&v1-v0>5;
 let horizontal=longEdge&&Math.abs(y1-y)>.001&&Math.abs(y2-y)>.001&&Math.abs(y2-y1)>.001;
 let m01=dx/dy,m02=ex/ey,m12=(x2-x1)/(y2-y1);
 for(let h=v0;h<=v1;h++){
 let lo=u0,hi=u1;
 if(horizontal){
 let a=x+(h-y)*m01,e=x+(h-y)*m02,c=x1+(h-y1)*m12;
 if((y-h)*(y1-h)>0)a=c;
 if((y-h)*(y2-h)>0)e=c;
 lo=Math.max(lo,Math.floor(Math.min(a,e)));hi=Math.min(hi,Math.ceil(Math.max(a,e)))
 }
 let q=(lo-x)*ax+(h-y)*ay,t=(lo-x)*bx+(h-y)*by;
 for(let col=lo,n=h*W+col;col<=hi;col++,q+=ax,t+=bx,n++){
 if(q<-.00004||t<-.00004||q+t>1.00004)continue;
 let iz=z+q*za+t*zb;if(depth[n]>=iz)continue;let d=1/iz;
 let tx=(u+q*ua+t*ub)*d,ty=(v+q*va+t*vb)*d;
 // Atlas edge samples must leave space for the bilinear neighbours.
 if(waterPass===7)ty-=now*336;
 if(mapRepeat){tx-=Math.floor(tx/tw)*tw;ty-=Math.floor(ty/th)*th}
 if(tw>1){
  const pad=(litActor||tw===2048||mapRepeat)?1.001:.001;
  tx=Math.min(tw-pad,Math.max(0,tx));ty=Math.min(th-pad,Math.max(0,ty))
 }
 let idx=tw===1?0:(ty|0)*tw+(tx|0),c=data[idx];
 let r=c&255,g=c>>8&255,bl=c>>16&255;
 if(valleyCrag&&d>45){
  // Average the fine grain out of high-frequency limestone at a distance.
  const fade=seaSmooth((d-45)/114)*.87;
  const layer=mapData[((tx*.13)&511)+(((ty*.09)&511)<<9)]&255;
  const stone=143+.26*(layer-143);
  r+=(stone-r)*fade;g+=(stone-2-g)*fade;bl+=(stone-6-bl)*fade
 }
 if(waterPass===7&&c>>>24<83)continue;
 if(alphaCut&&(r+g+bl>594&&Math.min(r,g,bl)>154||!(c>>>31)))continue;
 // The slopes carry their own rock, snow, aerial perspective and light.
 if(filmSlope){
  depth[n]=iz;
  if(filmSlope===7)pixels[n]=0xff72cbff;
  else{
   const qx=tx-(tx|0),qy=ty-(ty|0),p1=data[idx+1]||c,p2=data[idx+tw]||c,p3=data[idx+tw+1]||c;
   r+=qx*((p1&255)-r);g+=qx*((p1>>8&255)-g);bl+=qx*((p1>>16&255)-bl);
   r+=qy*((p2&255)*(1-qx)+(p3&255)*qx-r);
   g+=qy*((p2>>8&255)*(1-qx)+(p3>>8&255)*qx-g);
   bl+=qy*((p2>>16&255)*(1-qx)+(p3>>16&255)*qx-bl);
   if(stormLight>0.005){
    r=Math.min(255,r+69*stormLight);g=Math.min(255,g+82*stormLight);bl=Math.min(255,bl+112*stormLight)
   }
   pixels[n]=0xff000000|(r|0)|(g<<8)|(bl<<16)
  }
  continue
 }
 let seaSurface=waterPass===1||tw===2048&&c>>>24===4;
 if(seaSurface){
 let lateral=(col-W*.5)*d/F,X=viewX+d*V+lateral*U,S=viewS+d*U-lateral*V;
 if(d>87){r=30;g=80;bl=97}else{
 let ripple=sin(S*.77+X*.33+now*.78),v=sin(X*.76+S*.13+1.2*ripple-now*.71)+.54*sin(S*1.44-X*.57+now)+.21*sin(X*3+S*4+now*2)*clamp((32-d)/22,0,1);
 v*=clamp((87-d)/67,0,1);
 let foam=Math.max(0,v-.87)*clamp((48-d)*.035,0,1);
 r=30+v*7+foam*58;g=80+v*10+foam*59;bl=97+v*13+foam*62;
 if(X> -385&&X< -230&&S>=-48&&S<649){
  const w=.85*seaSmooth(1-(shoreX(S)-X+.24*v)/6)*seaSmooth((87-d)/23);
  r+=(67+v*12-r)*w;g+=(122+v*12-g)*w;bl+=(120+v*12-bl)*w
 }
 }
 }else if(waterPass===6){
  const side=(col-W*.5)*d/F,X=viewX+d*V+side*U-724,S=viewS+d*U-side*V-1580;
  const bank=seaSmooth((X*X+1.8225*S*S-30)/70);
  const f=sin(X*4-S*8+now*1.5+2*sin(X+now*.61))+cos(S*11+now*1.96-sin(5*X));
  const wave=f*6+47*seaSmooth((f-1.26)/.74);
  r=16+62*bank+wave;g=93+84*bank+wave;bl=117+47*bank+wave
 }else if(waterPass===5||tw===2048&&c>>>24===3){
  const lateral=(col-W*.5)*d/F,X=viewX+d*V+lateral*U,S=viewS+d*U-lateral*V;
  const u=waterPass===5?tx/128-.5:(X-riverX(S))/12;
  const side=Math.max(0,X-1965)*seaSmooth((S-1840)/70)+Math.max(0,X-1995)*(1-seaSmooth((Math.abs(S-1490)-42)/22));
  const f=S+side+now*2.35+.44*sin(.87*X+.32*S+now*.68),edge=seaSmooth((Math.abs(u)-.13)/.37);
  const swell=sin(1.34*f+1.2*sin(17*u+.67*f)),lane=sin(u*64+1.7*sin(f*.6+12*u)+.62*swell);
  let k=9*swell+3.5*lane;
  if(d<110){
   const ripple=sin(f*5.35+2.8*lane)+.71*sin(8.9*f+28*u+swell);
   const drift=seaSmooth((lane-.62)/.38)*seaSmooth((swell+.26*sin(f*3.1+u*34)-.14)/.86);
   k+=seaSmooth((110-d)/92)*(ripple*7+160*(seaSmooth((ripple-1.21)/.49)*(.21+.5*edge)+.57*drift))
  }
  if(X>1100&&X<1340&&S<1040){
   const w=sin(X*4.2+S*10.3+now*.91)+.58*sin(S*18.3-X*5.7+now*1.26);
   const b=sin(2.2*X+.54*S+.55*w)+.74*sin(6.4*X-.91*S+.43*w);
   const ripple=sin(S*36+X*6+now+2*w);
   const shine=seaSmooth((b+1)/2.84)*.53+.072*w+.54*seaSmooth((ripple+.39*w-1.29)/.4);
   r=28+62*shine;g=56+87*shine;bl=53+96*shine;
   if(d<33&&typeof atmosphereLights!=='undefined'){
    const a=atmosphereLights.uniforms;
    let glow=0;
    for(let j=0;j<atmosphereLights.count*4;j+=4){
     const ax=a[j]-viewX,as=-a[j+2]-viewS,sp=cam.y-8.32;
     const k=sp/Math.max(.1,sp+a[j+1]-8.32);
     const u=X-viewX-k*ax,v=S-viewS-k*as,side=u*as-v*ax;
     glow+=a[j+3]/(1+28*side*side/(.1+ax*ax+as*as)+.28*(u*u+v*v))
    }
    glow*=150+78*w+50*ripple;r+=glow;g+=.48*glow;bl+=.14*glow
   }
  }else if(X>1610&&X<2050&&S>765&&S<1040){
   const flow=X-1.25*now+1.1*sin(.48*S+.11*X)+.6*sin(.85*X+.31*S);
   const chop=sin(3.6*flow+.5*S+cos(1.3*S))+.61*cos(6.8*flow-2.1*S-.8*now);
   const wake=sin(.62*X+1.7*S-.85*now+.8*chop);
   const shine=56*(.16+.55*edge+.15*wake+.1*chop)+73*seaSmooth((chop+.32*wake-1.27)/.63)+12*sin(.16*X-S*.14);
   r=30+shine;g=79+shine;bl=84+shine
  }else if(X>1100){r=9+13*edge+k;g=49+55*edge+k;bl=98+57*edge+k}
  else{r=40+49*edge+k;g=114+42*edge+k;bl=155+22*edge+k}
 }else if(waterPass===3){
  const side=(col-W*.5)*d/F,X=viewX+d*V+side*U,Z=-viewS-d*U+side*V;
  const wave=sin(4.2*X+9*Z+now*1.3)+.48*sin(8*X-16*Z+now);
  const line=sin(2.1*X+.45*Z+.31*wave)+.51*sin(6.7*X-.71*Z+.41*wave);
  const k=.48*clamp((line+.45)/1.99,0,1)+.19*clamp((wave-1.1)/.38,0,1);
  r=9+105*k;g=27+159*k;bl=29+111*k
 }else if(waterPass===4){
  const side=(col-W*.5)*d/F,X=viewX+d*V+side*U,Z=-viewS-d*U+side*V;
  const warp=sin(X*1.8+Z*2.2+now)+cos(X*3.1-Z*1.45-now*.53);
  const ripple=sin(X*3+Z*9+now*2.2+warp*2.3)+.7*sin(X*6-Z*15+now*1.6+warp*3);
  const glint=seaSmooth((ripple-1.45)/.25)*52*seaSmooth((35-d)/28),chop=ripple+.46*warp;
  r+=5*chop+glint;g+=8*chop+glint;bl+=9*chop+glint
 }else if(waterPass){
 let wave=waterPass===1?sin(tx*.32+ty*.43+now*.9)+sin(tx*.21-ty*.28+now*1.2):sin(tx*.77+ty*.21-now*9)+sin(tx*.43-ty*.38+now*13);let foam=Math.max(0,wave-.88);r+=wave*8+foam*29;g+=wave*9+foam*24;bl+=wave*10+foam*13;
 }else if(mountainPass||tw===2048&&c>>>24>=5){
  const lateral=(col-W*.5)*d/F,X=viewX+d*V+lateral*U,S=viewS+d*U-lateral*V;
  const Y=cam.y+(cam.hz-h)*d/F;
  let stone=mountainPass?g/255:((c>>>24)-5)/250,cover=mountainPass?r/255:g/255;
  let trail=mountainPass?0:r/255,light=mountainPass?1:bl/186;
  if(!mountainPass&&d<65){
   const a=data[idx+1],b=data[idx+tw],e=data[idx+tw+1];
   if(a>>>24>=5&&b>>>24>=5&&e>>>24>=5){
    const u=tx-(tx|0),v=ty-(ty|0),w0=(1-u)*(1-v),w1=u*(1-v),w2=(1-u)*v,w3=u*v;
    cover=(g*w0+(a>>8&255)*w1+(b>>8&255)*w2+(e>>8&255)*w3)/255;
    stone=((c>>>24)*w0+(a>>>24)*w1+(b>>>24)*w2+(e>>>24)*w3-5)/250;
    trail=(r*w0+(a&255)*w1+(b&255)*w2+(e&255)*w3)/255;
    light=(bl*w0+(a>>16&255)*w1+(b>>16&255)*w2+(e>>16&255)*w3)/186
   }
  }
  const detail=clamp(1-d/125,0,1),broad=clamp(1-d/495,0,1);
  const cell=(X*42&511)+((S*68.25&511)<<9);
  const grass=textures.grass[cell],soil=textures.mud[cell];
  const slate=textures.slate[((X*53+Y*18+S*19)&511)+(((Y*45-S*40)&511)<<9)];
  const grit=((soil&255)-100)*detail,patch=((textures.mud[(X*7&511)+((S*11.4&511)<<9)]&255)-100)*broad;
  const frost=clamp(cover+(patch*.0038+grit*.0014)*cover*(1-cover)*4,0,1);
  const exposed=clamp(stone+(patch*.002+grit*.001)*stone*(1-stone)*4,0,1)*(1-trail*.8);
  const tint=(1-exposed)*(1-trail),shade=(1-exposed)*trail;
  const grain=(grit*.096+patch*.074-58*trail);
  r=(tint*(79+((grass&255)*.87-79)*detail)+shade*(102+grit)+exposed*(91+((slate&255)-97)*.61*broad))*(1-frost)+(196+grain)*frost;
  g=(tint*(93+((grass>>8&255)*.87-93)*detail)+shade*(81+grit)+exposed*(101+((slate>>8&255)-100)*.61*broad))*(1-frost)+(215+grain)*frost;
  bl=(tint*(58+((grass>>16&255)*.87-58)*detail)+shade*(63+grit)+exposed*(111+((slate>>16&255)-104)*.61*broad))*(1-frost)+(231+grain)*frost;
  if(X<415&&(S>636||S< -46)&&exposed>.04&&d<245){
   const seam=Y+.147*X+.069*S+patch*.01;
   const face=textures.slate[((X*34-S*26)&511)+(((-seam*48)&511)<<9)];
   const fissure=Math.max(0,sin(seam*1.14)-.68);
   const earth=exposed*(1-frost)*seaSmooth((245-d)/174);
   const striation=earth*(.36*((face&255)-99)+patch*.21-40*fissure);
   r+=striation+earth*7;g+=striation;bl+=striation-earth*6
  }
  if(X>943&&X<1582&&S>-48&&S<1040&&typeof riverfolk!=='undefined'){
   const edge=seaSmooth(Math.min(X-943,1582-X,S+48,1040-S)/40)*(1-.7*exposed);
   const lane=1-seaSmooth((Math.abs(S-512-riverfolk.trail(X-1220))+Math.max(0,X-1205)+.006*patch-1.56)/1.84);
   const moss=seaSmooth(.5+patch*.011+grit*.006);
   r+=edge*(46+47*moss+grit*.18+lane*(86-47*moss)-r);
   g+=edge*(60+54*moss+grit*.18+lane*(42-54*moss)-g);
   bl+=edge*(24+27*moss+grit*.16+lane*(38-27*moss)-bl)
  }
  if(X>304&&X<943&&S> -48&&S<1040){
   const edge=seaSmooth(Math.min(X-304,943-X,S+48,1040-S)/32)*(1-exposed)*(1-frost);
   const mix=seaSmooth(.5+.25*(sin(X*.052+S*.033)+cos(S*.048-X*.017)+patch*.012));
   let road=Math.min(Math.abs(X-528-34*sin(S*.014)),Math.abs(S-131-13*sin((X-602)*.024)*seaSmooth((Math.abs(X-602)-30)/56)));
   road=Math.min(road,Math.abs(S-528-10*sin((X-687)*.039)*seaSmooth((Math.abs(X-687)-32)/54))+Math.max(0,Math.abs(X-650)-150),
    Math.abs(X-748-19*sin((S-528)*.024))+Math.max(0,Math.abs(S-657)-129));
   if(X<566&&typeof wildlands!=='undefined')road=Math.min(road,wildlands.track(X,S));
   const moss=exposed*(1-frost)*mix*seaSmooth(Math.min(X-304,943-X,S+48,1040-S)/32);
   r*=1-.37*moss;g*=1-.17*moss;bl*=1-.47*moss;
   const path=1-seaSmooth((road+.007*patch-1.75)/2.05);
   r+=edge*(50+81*mix+grit*.2+path*(98-81*mix)-r);
   g+=edge*(73+67*mix+grit*.2+path*(44-67*mix)-g);
   bl+=edge*(33+31*mix+grit*.2+path*(45-31*mix)-bl)
  }
  if(X>1360&&X<2050&&S>540&&S<1040){
   const w=.84*seaSmooth(Math.min(X-1360,2050-X,S-540,1040-S)/58)*(1-frost)*(1-trail);
   const seam=Y+.092*X+.073*S+.0053*patch+sin(.074*X+.047*S);
   const strata=8*cos(.89*seam)-22*seaSmooth((sin(1.31*seam+.52*sin(.4*seam))-.51)/.42)+.32*patch+.61*((slate&255)-99)*broad;
   const field=seaSmooth((.7+.32*sin(.027*X+.061*S)+.21*cos(.058*X-.015*S)+.004*patch)/1.45);
   const fleck=.13*grit+.23*((grass&255)-87)*detail;
   r+=w*((1-exposed)*(33+90*field+fleck)+exposed*(105+strata)-r);
   g+=w*((1-exposed)*(64+71*field+fleck)+exposed*(101+strata)-g);
   bl+=w*((1-exposed)*(29+27*field+fleck)+exposed*(92+strata)-bl)
  }
  if(X>1582&&X<2221&&S>1040&&S<2128){
   const edge=seaSmooth(Math.min(X-1582,2221-X,S-1040,2128-S)/32);
   const scrub=seaSmooth(.44+.0106*patch+.22*sin(X*.099+S*.061)+.16*cos(S*.073));
   const bank=1-seaSmooth((Y-.006*(S-1040)+grit*.0024-8.6)/2.8);
   const stripe=15*sin(Y*1.57+.4*sin(X*.36))+20*cos(Y*.39)+.32*(slate&255);
   r+=edge*((1-exposed)*((228-69*scrub)*(1-bank)+104*bank+grit*.28)+exposed*(139+stripe)-r);
   g+=edge*((1-exposed)*((180-43*scrub)*(1-bank)+112*bank+grit*.28)+exposed*(63+stripe)-g);
   bl+=edge*((1-exposed)*((104-44*scrub)*(1-bank)+48*bank+grit*.28)+exposed*(28+stripe)-bl)
  }
  if(X>1582&&X<2221&&S>1040&&S<2128){
   const track=(1-exposed)*(1-seaSmooth((Math.abs(S-1444-.37*(X-1605)-13*sin((X-1605)*.044))-1.4)/1.9));
   r+=track*(171-r);g+=track*(114-g);bl+=track*(60-bl)
  }
  if(X>304&&X<1582&&S>1040&&S<2512){
   const endS=2128+384*(1-seaSmooth((Math.abs(X-436)-90)/105));
   const edge=seaSmooth(Math.min(X-304,1582-X,S-1040,endS-S)/48);
   const band=X+32*sin(S*.017)+.2*patch,warm=seaSmooth((band-376)/328),sand=seaSmooth((band-808)/258);
   const dry=Math.abs(S-1430-.39*(X-930)-34*sin(.021*X)-9*(sin(S*.016)+.46*cos(X*.039+S*.026)));
   const shadow=.76+.24*seaSmooth((dry-2)/8);
   const relief=patch*.29+grit*.176+(d<48?8*sand*sin(X*4.2+S*2.8+2*sin(S*.74))*(1-seaSmooth((d-12)/36)):0);
   const ice=frost*(1-seaSmooth((X-304)/47));
   const rock=(slate&255)*.31+10*sin(Y*2.2);
   const soil=1-ice,flat=soil*(1-exposed),crag=soil*exposed;
   r+=edge*(shadow*(flat*(138+36*warm+65*sand+relief)+crag*(74+82*warm+rock)+ice*217)-r);
   g+=edge*(shadow*(flat*(159-24*warm+54*sand+relief)+crag*(90-9*warm+rock)+ice*235)-g);
   bl+=edge*(shadow*(flat*(172-89*warm+32*sand+relief)+crag*(100-56*warm+rock)+ice*245)-bl);
   if(d<61&&textures.oasisSand){
    const delta=((X-724)/181)**2+((S-1580)/411)**2;
    const w=flat*seaSmooth((1.16-delta)*4)*(1-seaSmooth((d-33)/28));
    const c=textures.oasisSand.data[((X*82.58)&255)+(((-S*82.58)&255)<<8)];
    const grain=(c&255)-241+((c>>>24)-124)*.075;
    r+=w*(.46*(237-r)+grain);g+=w*(.46*(187-g)+grain);bl+=w*(.46*(120-bl)+grain)
   }
  }
  if(X>1490&&X<1638&&S>1040&&S<2128){
   const f=(1-seaSmooth((Math.abs(X-1572+10*sin(S*.036)+5*cos(X*.081+S*.066))-8)/72))*seaSmooth(Math.min(S-1040,2128-S)/38);
   const dust=patch*.32+grit*.19,stone=.27*(slate&255)+16*cos(Y*1.34);
   r+=f*((226+dust)*(1-exposed)+(138+stone)*exposed-r);
   g+=f*((170+dust)*(1-exposed)+(62+stone)*exposed-g);
   bl+=f*((92+dust)*(1-exposed)+(32+stone)*exposed-bl)
  }
  if(X>369&&X<938&&Math.abs(S-1040)<82){
   const snow=seaSmooth((Y-45+.1*patch+8*sin(X*.051+S*.04))/68)*(1-.65*exposed);
   const f=(1-seaSmooth((Math.abs(S-1040+5*sin(X*.08))-8)/69))*seaSmooth(Math.min(X-369,938-X)/98);
   r+=f*((122-23*exposed)*(1-snow)+215*snow+grit*.21-r);
   g+=f*((120-13*exposed)*(1-snow)+230*snow+grit*.21-g);
   bl+=f*((80+35*exposed)*(1-snow)+236*snow+grit*.21-bl)
  }
  if(X>2221&&X<2860&&S> -48&&S<1040){
   const edge=seaSmooth(Math.min(X-2221,2860-X,S+48,1040-S)/38);
   const swath=textures.meadow4?.data[((X*9.73-S*4.61)&511)+(((S*9.73+X*4.61)&511)<<9)];
   const field=seaSmooth(.48+.28*(sin(X*.066+S*.049)+.59*cos(S*.14-X*.037)+patch*.013)+
    (swath?seaSmooth((d-6)/28)*((swath&255)-96)*.002:0));
   const bare=Math.max(exposed,1-seaSmooth((Y-.0045*(S-524)-9.7)/1.64));
   const turf=textures.meadow4?.data,face=textures.valleyRock?.data;
   const tuft=turf?.[((X*199)&511)+(((S*199)&511)<<9)]||0;
   const chalk=face?.[(((X+S)*61)&511)+(((Y*61+S*11)&511)<<9)]||0;
   const grit4=face ? .71*((chalk&255)-143) : 0;
   const detail4=turf ? .74*(1-seaSmooth((d-6)/32)) : 0;
   let cliff=71+grit4+.59*(slate&255)+9*sin(Y*1.34+sin(X*.43))+.16*patch;
   if(bare>.01&&Y>17&&face){
    const far=seaSmooth((d-17)/135);
    const fault=sin(X*.143+S*.128+Y*.017)+.63*cos(X*.298-S*.27-Y*.073)+.43*sin(.73*X+.64*S+.094*Y);
    const band=face[(((X+S)*6.48)&511)+(((Y*4.2-S*.61)&511)<<9)]&255;
    cliff+=far*(94+.3*(band-141)+22*fault+9*sin(.47*Y+.23*fault)-cliff)
   }
   cliff+=seaSmooth((Y+patch*.18-147)/54)*(frost*39+64);
   r+=edge*((47+78*field+grit*.28+detail4*((tuft&255)-94))*(1-bare)+cliff*bare-r);
   g+=edge*((80+71*field+grit*.3+detail4*((tuft>>8&255)-119))*(1-bare)+(cliff+6)*bare-g);
   bl+=edge*((30+32*field+grit*.19+detail4*((tuft>>16&255)-45))*(1-bare)+(cliff+4)*bare-bl)
  }
  if(X>1180&&X<2775&&S>100&&S<1660&&typeof highroad!=='undefined'){
   let w;
   if(X>2350&&S<1040){
    const f=(X-1152)*1.25-.5,k=(S-96)*1.25-.5,u=f-(f|0),v=k-(k|0),a=(f|0)+((k|0)<<11),m=highroad.mask;
    w=((m[a]*(1-u)+m[a+1]*u)*(1-v)+(m[a+2048]*(1-u)+m[a+2049]*u)*v)/255;
    w=seaSmooth(w+.0021*patch+.0016*grit);
   }else w=highroad.mask[((X-1152)*1.25|0)+(((S-96)*1.25|0)<<11)]/255;
   const gravel=grit*.56+patch*.39,royal=X>1819&&X<1890&&S>312&&S<511;
   r+=w*((royal?129:149)+gravel-r);g+=w*(114+gravel-g);bl+=w*((royal?98:77)+gravel-bl)
  }
  if(X>2112&&X<2860&&S>800&&S<2128&&typeof blackthorn!=='undefined'){
   const edge=seaSmooth(Math.min(X-2221,2860-X,S-1040,2128-S)/43);
   const turf=textures.nightHeather?.data,face=textures.nightCliff?.data;
   const chips=face?(face[(((X+S)*65)&511)+(((Y*67+S*11)&511)<<9)]>>>24)-105:0;
   const moss=turf?(turf[((X*163-S*57)&511)+(((S*163+X*57)&511)<<9)]>>>24)-72:0;
   const shade=exposed*(chips*.84+.12*grit+8*sin(Y*1.52+X*.3+S*.18))+(1-exposed)*(.81*moss+.18*grit);
   r+=edge*(shade+76*exposed+(1-exposed)*37-r);
   g+=edge*(shade+93*exposed+(1-exposed)*66-g);
   bl+=edge*(shade+111*exposed+(1-exposed)*58-bl);
   const x=X-2112.5,s=S-800.5,i=x|0,j=s|0,u=x-i,v=s-j,m=blackthorn.mask,k=i+j*768;
   const w=seaSmooth(((m[k]*(1-u)+m[k+1]*u)*(1-v)+(m[k+768]*(1-u)+m[k+769]*u)*v)/255)*seaSmooth(Math.min(X-2130,S-810)/16);
   const stones=textures.nightFlags?.data;
   const stone=stones?(stones[((X*141)&511)+(((S*141)&511)<<9)]>>>24)-111+.12*patch:.68*chips+.24*grit;
   r+=w*(89+stone-r);g+=w*(99+stone-g);bl+=w*(115+stone-bl)
  }
  if(X>2221&&X<2859&&S> -47&&S<1039&&typeof emerald!=='undefined'){
   const f=(X-2220)*2-.5,k=(S+48)*2-.5,u=f-(f|0),v=k-(k|0),a=(f|0)+(k|0)*1280,m=emerald.shade;
   light-=light*((m[a]*(1-u)+m[a+1]*u)*(1-v)+(m[a+1280]*(1-u)+m[a+1281]*u)*v)/255
  }
  if(X>2221&&S<1040&&d<13&&typeof player!=='undefined'&&player){
   const a=X-player.x,b=S-player.s;
   if(Math.abs(a)<1.45&&Math.abs(b)<1.52)light*=1-.36*seaSmooth(1-2.04*a*a-1.38*b*b)
  }
  if(d<42&&textures.quarry&&textures.bladeBed){
   const chip=(textures.quarry.data[(((X*.21+Y*.09)*512)&511)+((((-S*.21+Y*.247)*512)&511)<<9)]>>>24)-125;
   const tuft=(textures.bladeBed.data[(((X*.367+Y*.18)*512)&511)+((((-S*.367-Y*.12)*512)&511)<<9)]>>>24)-95;
   const organic=(1-trail)*(1-frost)*(1-exposed)*(S>1040&&X>304?0:1);
   const relief=(chip+(tuft-chip)*organic)*(.13+.47*exposed+.36*organic)*(1-.72*frost)*seaSmooth((42-d)/27);
   r+=relief;g+=relief;bl+=relief
  }
  r*=light;g*=light;bl*=light
 }else if(tw===2048){
 let px=tx-(tx|0),py=ty-(ty|0),m=data[idx+1],a=data[idx+tw],e=data[idx+tw+1];
 let lgt=((bl*(1-px)+(m>>16&255)*px)*(1-py)+((a>>16&255)*(1-px)+(e>>16&255)*px)*py)/186;
 let type=c>>>24,trail=r/255,woods=g/255;
 let scale=21;
 let u=tx*scale,v=ty*scale;
 let cell=(u&511)+((v&511)<<9);
 let fine=textures.mud[((u*2.31&511)+((v*2.31&511)<<9))]&255;
 let grain=(fine-94)*.21*clamp(1.37-d*.065,0,1);
 if(d<22&&type!==3&&textures.meadow4&&textures.valleyRock){
  const rock=type===2||trail>.48,tex=rock?textures.valleyRock:textures.meadow4;
  grain+=((tex.data[((tx*83)&511)+(((ty*54)&511)<<9)]&255)-(rock?146:96))*(rock?.47:.29)*seaSmooth((22-d)/12)
 }
 // Smooth the road edge between coarse samples.
 trail=((r*(1-px)+(m&255)*px)*(1-py)+((a&255)*(1-px)+(e&255)*px)*py)/255;
 {
 let rock=type===2||lgt<.09;
 let soil=rock?textures.slate[cell]:textures.mud[cell],leaf=textures.leaves[cell],grass=textures.grass[cell];
 let mix=rock?1:clamp(trail+(fine-94)*.0028,0,1);
 let f=(1-mix)*woods,bg=(1-mix-f)*.87;
 r=(soil&255)*mix+(leaf&255)*f+(grass&255)*bg;
 g=(soil>>8&255)*mix+(leaf>>8&255)*f+(grass>>8&255)*bg;
 bl=(soil>>16&255)*mix+(leaf>>16&255)*f+(grass>>16&255)*bg;
 if(type===1){
  let snow=clamp(woods+(fine-96)*.001,0,1),grain2=(fine-108)*.12;
  r+=(189+grain2-57*trail-r)*snow;
  g+=(208+grain2-59*trail-g)*snow;
  bl+=(225+grain2-56*trail-bl)*snow
 }
 if(type===2&&tx<605&&ty>389&&ty<2656){
  const side=(col-W*.5)*d/F,X=viewX+d*V+side*U,S=viewS+d*U-side*V;
  if(X> -270||Math.abs(S-108)>70){
   const bank=cam.y+(cam.hz-h)*d/F-seaY;
   // Match the WebGL strand. Sample in world metres instead of rounded UVs.
   const x=1024+X*2,y=546+S*3.25,i=x|0,j=y|0,k=i+j*2048,u=x-i,v=y-j;
   const A=data[k],B=data[k+1],C=data[k+2048],D=data[k+2049];
   const mask=(((A&255)*(1-u)+(B&255)*u)*(1-v)+((C&255)*(1-u)+(D&255)*u)*v)/255;
   const wet=(((A>>8&255)*(1-u)+(B>>8&255)*u)*(1-v)+((C>>8&255)*(1-u)+(D>>8&255)*u)*v)/255;
   const grit=textures.oasisSand?((textures.oasisSand.data[((-S*82.58)&255)+(((X*82.58)&255)<<8)]&255)-241)*seaSmooth((39-d)/27):0;
   const patch=(textures.mud[((X*24)&511)+(((-S*24)&511)<<9)]&255)-97;
   const edge=seaSmooth((mask-.01+(.0036*patch+.0022*grit)*4*mask*(1-mask))/.98);
   const dry=seaSmooth((wet-.38+.00055*patch+.00067*grit)/.43);
   const line=bank<.17?.062+.032*sin(now*1.31-S*.54)+.019*sin(-S*1.83-now)+.00047*grit:0;
   const wash=.72*seaSmooth((line-bank)/.03),froth=seaSmooth((.021-Math.abs(bank-line))/.02)*clamp(.53+.02*grit+.004*patch,0,1);
   const detail=grit*.74+patch*.152,stone=seaSmooth((bank-2.2)/3.2)*edge;
   const sand=edge*(1-stone),rim=(1-edge)*(1-stone);
   r+=(111+95*dry+detail+wash*(-26-95*dry)+110*froth-r)*sand+((leaf&255)*.84+(grass&255)*.14-r)*rim;
   g+=(89+91*dry+detail+wash*(37-91*dry)+113*froth-g)*sand+((leaf>>8&255)*.84+(grass>>8&255)*.14-g)*rim;
   bl+=(65+72*dry+detail+wash*(57-72*dry)+107*froth-bl)*sand+((leaf>>16&255)*.84+(grass>>16&255)*.14-bl)*rim;
   grain*=.14
  }
 }
 }
 r=Math.max(0,(r+grain)*lgt);g=Math.max(0,(g+grain)*lgt);bl=Math.max(0,(bl+grain)*lgt)
 }
else if((litActor||mapRepeat&&tw===512&&d<19)&&tw!==1){
 let px=tx-(tx|0),py=ty-(ty|0),m=data[idx+1],a=data[idx+tw],e=data[idx+tw+1];
 r=(r*(1-px)+(m&255)*px)*(1-py)+((a&255)*(1-px)+(e&255)*px)*py;
 g=(g*(1-px)+(m>>8&255)*px)*(1-py)+((a>>8&255)*(1-px)+(e>>8&255)*px)*py;
 bl=(bl*(1-px)+(m>>16&255)*px)*(1-py)+((a>>16&255)*(1-px)+(e>>16&255)*px)*py;
 }
 let shade=seaSurface||waterPass===3?1.07:l+q*la+t*lb;
 if(innSurface){
  let R=r*ambientR,G=g*ambientG,B=bl*ambientB;
  if(innSurface>1){
   const l=innSurface===3?1.14:innSurface===2?1.37:1.46;
   R*=l;G*=l;B*=l
  }else{
   const side=(col-W*.5)*d/F,x=viewX+d*V+side*U,z=-viewS-d*U+side*V,y=cam.y+(cam.hz-h)*d/F;
   const u=Math.abs(x),fire=innFlicker/(1+.58*((x+7.05)**2+(y-.74)**2+(z-.62)**2));
   const glow=2.5*fire+1.69/(1+.88*((u-1.46)**2+(y-1.59)**2+(z+2.73)**2))+
    1.37/(1+.87*((u-3.94)**2+(y-1.85)**2+(Math.abs(z-.43)-2.04)**2));
   const daylight=(x>0?2.52:1.21)/(1+.46*((u-8.08)**2+(y-2)**2+(Math.abs(z+.49)-2.72)**2));
   R=R*shade*((litActor?.545:.415)+.89*glow+.793*daylight)+13*glow*glow;
   G=G*shade*((litActor?.53:.38)+.554*glow+.696*daylight)+4.6*glow*glow;
   B=B*shade*((litActor?.54:.37)+.294*glow+.56*daylight)+1.27*glow*glow
  }
  depth[n]=iz;pixels[n]=0xff000000|clamp(R,0,255)|clamp(G,0,255)<<8|clamp(B,0,255)<<16;continue
 }
 if(surfaceRelief&&d<22){
  const slope=(data[idx+1]>>>24)-(data[idx+tw]>>>24);
  shade*=1+clamp(slope*.007,-.7,.7)*surfaceRelief*(1-d/22)
 }
 if(craftSurface&&d<18)shade*=1+((c>>>24)-134)*.00069*(1-d/18)*marketSun;
 if(marketShade&&d<40){
  const side=(col-W*.5)*d/F;
  const x=(viewX-724+d*V+side*U)*2+512,y=(viewS-1580+d*U-side*V)*2+896;
  const height=cam.y+(cam.hz-h)*d/F;
  if(x>=0&&x<1023&&y>=0&&y<1791&&height<31.5){
   const i=(x|0)+(y|0)*1024,u=x-(x|0),v=y-(y|0);
   const occlusion=(1-v)*(marketShade[i]*(1-u)+marketShade[i+1]*u)+
     v*(marketShade[i+1024]*(1-u)+marketShade[i+1025]*u);
   shade*=1-occlusion*marketStrength*clamp(31.5-height,0,1)*clamp((40-d)*.1,0,1)
  }
 }
 if(!seaSurface&&roomMix)shade*=.86+.21*clamp(1-d/11,0,1);

 if(mireMix&&tw===2048){r*=1-.46*mireMix;g*=1-.19*mireMix;bl*=1-.35*mireMix}
 if(landPass&&!mountainPass&&!seaSurface&&d>40&&tw===2048&&c>>>24===0){
  const k=clamp((d-40)/190,0,1),trail=(c&255)/255,grove=(c>>8&255)/255;
  r+=(78+trail*35-19*grove-r)*k;g+=(94-trail*8-26*grove-g)*k;bl+=(57+trail*11-10*grove-bl)*k
 }
 if(filmWarmth&&d<10){
  const side=(col-W*.5)*d/F,yy=cam.y+(cam.hz-h)*d/F-.47;
  const xx=viewX+d*V+side*U+(filmWarmth===2?2.46:0),zz=viewS+d*U-side*V-(filmWarmth===2?1.15:0);
  const heat=(.92+.072*sin(now*11)+.05*cos(now*17))/(1+(xx*xx+zz*zz+yy*yy)*(filmWarmth===2?.39:1.85));
  r=r*(.96+.79*heat)+27*heat;g=g*(.91+.35*heat)+7*heat;bl*=.88+.11*heat;
 }
 if(filmSet===1&&!litActor){
  const side=(col-W*.5)*d/F,x=Math.abs(viewX+d*V+side*U)-1.206,z=viewS+d*U-side*V-2.455,y=cam.y+(cam.hz-h)*d/F-2.213;
  const candle=(.93+.07*sin(now*9))/(1+(x*x+z*z+y*y)*2.84);
  r=r*(.73+1.46*candle)+42*candle;g=g*(.71+1.06*candle)+23*candle;bl=bl*(.75+.45*candle)+6*candle;
 }
 if(filmSet===6){
  const side=(col-W*.5)*d/F,x=viewX+d*V+side*U,z=viewS+d*U-side*V,y=cam.y+(cam.hz-h)*d/F;
  const heat=(1+.071*sin(now*12))/(1+.44*((Math.abs(x)-4.83)**2+(y-.76)**2+(z-1.7)**2));
  const shaft=Math.exp(-.09*(x*x+z*z))*(litActor?32:16),f=clamp((d-8)*.023,0,.82);
  const R=(r*ambientR*shade*.48+7+heat*136+shaft*.81)*(1-f)+16*f;
  const G=(g*ambientG*shade*.61+12+heat*49+shaft*.88)*(1-f)+28*f;
  const B=(bl*ambientB*shade*.77+18+heat*15+shaft*.94)*(1-f)+39*f;
  depth[n]=iz;pixels[n]=0xff000000|clamp(R,0,255)|clamp(G,0,255)<<8|clamp(B,0,255)<<16;continue
 }
 if(filmSet===5){
  const side=(col-W*.5)*d/F,z=3-(viewS+d*U-side*V);
  const dx=viewX+d*V+side*U+.23*z,dy=cam.y+(cam.hz-h)*d/F-1.96+.39*z;
  const shaft=1/(1+.88*dx*dx+.68*dy*dy+.095*z*z);
  let R=r*ambientR*shade,G=g*ambientG*shade,B=bl*ambientB*shade;
  if(!litActor){
   const grey=(.28*R+.57*G+.15*B)*.48;
   R=(.52*R+grey)*.79+9+27*shaft;G=(.52*G+grey)*.91+12+34*shaft;B=(.52*B+grey)*1.04+15+39*shaft
  }else{R=R*.9+12*shaft;G=G*.96+16*shaft;B=B*1.04+21*shaft}
  depth[n]=iz;pixels[n]=0xff000000|clamp(R,0,255)|clamp(G,0,255)<<8|clamp(B,0,255)<<16;continue
 }
 if(filmSet===2||filmSet===3||filmSet===4){
  const k=filmSet===4?1:0;
  r=r*(.71+.43*k)+64*stormLight;g=g*(.87+.12*k)+84*stormLight;bl=bl*(.98-.16*k)+105*stormLight;
  if(filmSet===2&&d<10){
   const side=(col-W*.5)*d/F,x=viewX+d*V+side*U,z=viewS+d*U-side*V,y=cam.y+(cam.hz-h)*d/F-.48;
   const blaze=(.87+.09*sin(now*11))/(1+.55*(x*x+y*y+z*z));
   r+=blaze*127;g+=blaze*38
  }
 }
 let rgb=clamp(r*ambientR*shade,0,255)|clamp(g*ambientG*shade,0,255)<<8|clamp(bl*ambientB*shade,0,255)<<16;
 if(stageFade){
  const mask=(col*37+h*53)&127;
  if(stageFade>0?mask<stageFade*128:mask>=(1+stageFade)*128)continue
 }
 let fade=0,fog=hazeLUT[Math.min(2047,d*12|0)];
 if(desertScenery&&d>111){
  const radius=d*Math.hypot(1,(col-W*.5)/F);
  fog+=(255-fog)*seaSmooth((radius-165)/71)
 }
 if(vistaPass){
  const side=(col-W*.5)/F,radius=d*Math.sqrt(1+side*side);
  fog=vistaFog[Math.min(1500,radius|0)];fade=vistaFade
 }
 if(landPass||seaSurface||valleyScenery){
  const side=(col-W*.5)/F,radius=d*Math.sqrt(1+side*side);
  fog=landFog[Math.min(1500,radius|0)];
  if(mountainPass&&radius>1070&&h<cam.hz)fade=seaSmooth((radius-1070)/420);
  if(seaSurface){
   fog=Math.min(199,Math.max(14,radius*.49+darkness*46));
   if(radius>280)fog+=(255-fog)*seaSmooth((radius-280)/900)
  }
 }
 if(stormVeil&&d>5){
  const high=(cam.hz-h)/F,low=1-seaSmooth((high*d+.12)/3.2);
  fog+=stormVeil*((Math.min(249,(d-4)*255/(d+98))+low*48*seaSmooth(d/40))*(1-seaSmooth((d-146)/168))+255*seaSmooth((d-146)/168)-fog);
  fog=Math.min(255,fog);
  if(mountainPass&&high>.021)fade=Math.max(fade,stormVeil*seaSmooth((d-105)/329)*seaSmooth((high-.021)/.134))
 }
 if(snowVeil&&d>3){
  const high=(cam.hz-h)/F,low=1-seaSmooth((high*d+.15)/15);
  const range=(low*78+171)*seaSmooth((d-4)/242)+56*seaSmooth((d-82)/320);
  fog+=snowVeil*(Math.min(255,range)-fog);
  if(mountainPass&&d>195)fade=Math.max(fade,.86*snowVeil*seaSmooth((d-195)/415)*seaSmooth((high-.04)/.145))
 }
 if(palaceMist&&d>4){
  const layer=seaSmooth((51-cam.y-(cam.hz-h)*d/F)/31)*seaSmooth(d/20);
  fog+=(255-fog)*Math.max(layer*.64,.93*seaSmooth((d-79)/141))*palaceMist
 }
 if(mireMix&&d>4.8)fog+=(255-fog)*mireMix*mireHaze[Math.min(511,(d-4.8)*8|0)];
 depth[n]=iz;
 if(filmSet>=2){
  const f=clamp((d-4.5)*(filmSet===2?.029:.017),0,.85),hue=filmSet===4?0x9ac3ef:filmSet===3?0x99836b:0x978c70;
  rgb=(((rgb&255)*(1-f)+(hue&255)*f)|0)|(((rgb>>8&255)*(1-f)+(hue>>8&255)*f)<<8)|(((rgb>>16&255)*(1-f)+(hue>>16&255)*f)<<16);
  fog=0
 }
 let result=mixColor(rgb,fog|0);
 if(typeof caverns!=='undefined'&&caveMix>.01&&player){
  const lateral=(col-W*.5)*d/F,x=viewX+d*V+lateral*U,s=viewS+d*U-lateral*V;
  const high=cam.y+(cam.hz-h)*d/F-15;
  const ferry=s<414&&s>386&&x>165&&x<198;
  const beamX=ferry?181:viewX>239?252:viewX>207?225:viewS>452?191:189;
  const beamS=ferry?402:viewX>239?449:viewX>207?(viewS<413?396:467):viewS>452?474:432;
  const a=x-beamX-.32*high,b=s-beamS-.09*high;
  const light=1/(1+.009*(a*a+b*b)),mist=Math.min(.76,Math.max(0,d-4)*.012);
  const cold=(viewX>212&&viewX<235&&Math.abs(viewS-430)<8?.12:.31)+light*.67+(litActor?.44:0);
  const fire=player.freshWater?0:1/(1+.38*((x-player.x)**2+(s-player.s)**2)+.25*(high-1.6)**2);
  const f=caveMix*clamp(Math.max((x-159)/5,(19-Math.abs(s-430))/6),.15,1);
  const glow=mist*(38+80*light)+light*light*clamp(high*8,0,110),k=f*(1-mist);
  const r=Math.min(255,(result&255)*(1-f)+(rgb&255)*k*(cold*.8+fire*1.45)+glow*f*.52);
  const g=Math.min(255,(result>>8&255)*(1-f)+(rgb>>8&255)*k*(cold+fire*.63)+glow*f);
  const blue=Math.min(255,(result>>16&255)*(1-f)+(rgb>>16&255)*k*(cold+fire*.28)+glow*f*.93);
  if(ferry){
   const lateral=Math.abs(x-181)-8,depth=Math.min(Math.abs(s-397.9),Math.abs(s-390.45));
   const intensity=1/(1+.34*lateral*lateral+.42*depth*depth+.55*(high-2.1)**2);
   const orange=x>181,torch=intensity*(.14+((rgb&255)+(rgb>>8&255))/240);
   const silver=litActor?0:Math.min(1,Math.max(0,high-2))*(light**5)*54;
   result=0xff000000|Math.min(255,r+(orange?163:13)*torch+silver*.53)|
    Math.min(255,g+(orange?67:115)*torch+silver*.89)<<8|Math.min(255,blue+(orange?17:130)*torch+silver)<<16
  }else result=0xff000000|r|g<<8|blue<<16
 }
 if(fade){
  const bg=pixels[n],k=1-fade;
  pixels[n]=0xff000000|((bg&255)*fade+(result&255)*k)|(((bg>>8&255)*fade+(result>>8&255)*k)<<8)|(((bg>>16&255)*fade+(result>>16&255)*k)<<16)
 }else pixels[n]=result
 }}
}
const mireHaze=Float32Array.from({length:512},(_,i)=>1-Math.exp(-i*.008));
const landFog=new Uint8Array(1501),vistaFog=new Uint8Array(1501);
const hazeLUT=new Int32Array(2048),fogTables=[new Int32Array(2048),new Int32Array(2048)],fogKeys=[-1,-1];
function setHaze(hero=false){
 stormVeil=!hero&&viewX>2221&&viewS>1040?seaSmooth(Math.min(viewX-2221,viewS-1040)/60):0;
 snowVeil=!hero&&viewX<116&&viewS>781&&typeof blackthorn!=='undefined'?blackthorn.crownMix(viewX,viewS):0;
 palaceMist=typeof kingPalace==='undefined'||hero||roomMix?0:kingPalace.weather(viewX,viewS);
 const hollow=typeof viewX!=='undefined'&&typeof viewS!=='undefined'&&Math.abs(viewX-1220)<176&&Math.abs(viewS-512)<176?
  1-seaSmooth((Math.hypot(viewX-1220,viewS-512)-56)/120):0;
 valleyAir=hero?0:seaSmooth(Math.min(viewX-2180,2896-viewX,1040-viewS,viewS+88)/85);
 const i=+hero,fog=(globalThis.weatherManager?.fogDensity||0)+.004*hollow;
 const key=Math.round(darkness*500)+Math.round(fog*5000)*1000+Math.round(valleyAir*128)*1000000;
 if(!hero&&fogKeys[0]!==key)for(let d=0;d<=1500;d++){
  vistaFog[d]=255*(1-Math.exp(-d*(.00051+darkness*.0032+fog))*(1-seaSmooth((d-1120)/370)));
  landFog[d]=255*(1-Math.exp(-d*(.00066+darkness*.0031+fog-valleyAir*(.00018+.001*darkness)))*(1-seaSmooth((d-1070)/420)));
 }
 if(fogKeys[i]===key){hazeLUT.set(fogTables[i]);return}
 for(let j=0;j<hazeLUT.length;j++)hazeLUT[j]=256*(1-Math.exp(-Math.max(0,j/12-(hero?8:3.5))*(fog+(hero?.0024+darkness*.012:.0018+darkness*.016))))|0
 fogTables[i].set(hazeLUT);fogKeys[i]=key
}
