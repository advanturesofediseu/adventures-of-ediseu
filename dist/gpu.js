// Optional hardware renderer. The software renderer remains a complete fallback.
let gpu=null;
// These meshes have world-space vertices and do not move. Cache their bounds
// once and test all four side planes, including the raised horizon on slopes.
const tileBounds=new WeakMap();
function outsideView(g){
 const pos=g.attributes.position;
 let box=tileBounds.get(g);
 if(!box||box.position!==pos||box.version!==pos.version){
  g.computeBoundingBox();
  const {min,max}=g.boundingBox;
  box={position:pos,version:pos.version,x:(min.x+max.x)*.5,s:-(min.z+max.z)*.5,
   w:(max.x-min.x)*.5,l:(max.z-min.z)*.5,lo:min.y,hi:max.y};
  tileBounds.set(g,box)
 }
 const x=box.x-viewX,s=box.s-viewS,d=x*V+s*U,side=x*U-s*V;
 const wide=Math.abs(U)*box.w+Math.abs(V)*box.l;
 const span=Math.abs(V)*box.w+Math.abs(U)*box.l;
 if(d+span<.139||Math.abs(side)-wide>(d+span)*W/(2*F)+.01)return true;
 const near=Math.max(.139,d-span),far=d+span;
 return (box.lo-cam.y)*F>cam.hz*(cam.hz>0?far:near)+1 ||
        (box.hi-cam.y)*F<(cam.hz-H)*(cam.hz>H?near:far)-1
}
function initGPU(){
 try{
 const el=document.createElement('canvas');
 let gl;
 try{gl=el.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',depth:true})}catch{}
 if(!gl)gl=el.getContext('webgl2',{alpha:false,antialias:false,depth:true});
 if(!gl)return;
 function program(v,f){let p=gl.createProgram();for(let [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);gl.deleteShader(s)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
 // One instanced pass for fire, sparks and bloom. Reuse the opaque
 // geometry's projection and depth buffer without reading it back to JS.
 const fx=program(`#version 300 es
 precision highp float;
 layout(location=0) in vec2 corner;
 layout(location=1) in vec4 bounds;
 layout(location=2) in vec4 color;
 layout(location=3) in vec3 effect;
 out vec2 uv;
 flat out vec4 tint;
 flat out vec2 style;
 void main(){
  uv=corner;
  float d=effect.x;
  gl_Position=vec4((bounds.xy+bounds.zw*uv)*d,1.00012*d-0.28,d);
  tint=color;style=effect.yz;
 }`,`#version 300 es
 precision highp float;
 in vec2 uv;
 flat in vec4 tint;
 flat in vec2 style;
 uniform highp sampler2D hotData;
 uniform vec4 heatRect;
 uniform float heatTime;
 out vec4 frag;
 void main(){
  if(style.x==3.){
   vec2 p=gl_FragCoord.xy-heatRect.xy;
   float envelope=1.-smoothstep(.02,.98,length(uv));
   if(envelope<=0.)discard;
   vec2 jitter=vec2(sin(p.y*.16+heatTime*14.+sin(p.x*.08)),cos(p.x*.09+heatTime*9.));
   ivec2 q=ivec2(clamp(p+jitter*envelope*style.y,vec2(0.),heatRect.zw-1.));
   frag=vec4(texelFetch(hotData,q,0).rgb,1.);return;
  }
  vec3 rgb=tint.rgb;
  float a=tint.a;
  if(style.x==0.){
   float f=max(0.,1.-length(uv));
   a*=f*f;
  }else if(style.x==4.){
   float a0=atan(uv.y,uv.x);
   a*=1.-smoothstep(.4,.96,length(uv)+.066*sin(a0*6.+style.y));
  }else if(style.x==1.){
   float t=.5+.5*uv.y;
   float w=.49*sqrt(max(0.,1.-uv.y*uv.y))*(1.3-.7*t);
   float x=abs(uv.x-style.y*t*t);
   float edge=min(.15,fwidth(x));
   a*=1.-smoothstep(w-edge,w+edge+.0001,x);
  }else if(style.x==2.){
   float t=.5+.5*uv.y;
   float x=abs(uv.x-style.y*t*(1.55-.55*t));
   a*=max(0.,1.-smoothstep(.34*(1.-t),.49*(1.-t)+.01,x))*(1.-smoothstep(.42,1.,t));
   rgb=mix(rgb,vec3(1.,.39,.035),smoothstep(0.,.46,t));
  }
  frag=vec4(rgb*a,a);
 }`);
 const fireVAO=gl.createVertexArray(),fireBuffer=gl.createBuffer();
 gl.bindVertexArray(fireVAO);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,fireBuffer);
 for(let i=0;i<3;i++){
  gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,i===2?3:4,gl.FLOAT,false,44,i*16);gl.vertexAttribDivisor(i+1,1)
 }
 gl.bindVertexArray(null);
 let lights=new Float32Array(11*128),cursor=0;
 function fireSprite(x,y,rx,ry,d,rgb,alpha,shape=0,bend=0){
  if(x+rx<0||y+ry<0||x-rx>W||y-ry>H||alpha<=0||rx<=0||ry<=0)return;
  if(cursor===lights.length){const old=lights;lights=new Float32Array(old.length*2);lights.set(old)}
  lights[cursor++]=2*x/W-1;lights[cursor++]=1-2*y/H;
  lights[cursor++]=2*rx/W;lights[cursor++]=2*ry/H;
  lights[cursor++]=(rgb>>16)/255;lights[cursor++]=(rgb>>8&255)/255;
  lights[cursor++]=(rgb&255)/255;lights[cursor++]=alpha;
  lights[cursor++]=d;lights[cursor++]=shape;lights[cursor++]=bend
 }
 function flushFire(additive=false,refract=false,smoke=false){
  if(!cursor)return;
  gl.useProgram(fx);gl.bindVertexArray(fireVAO);gl.bindBuffer(gl.ARRAY_BUFFER,fireBuffer);
  gl.bufferData(gl.ARRAY_BUFFER,lights,gl.STREAM_DRAW,0,cursor);
  gl.enable(gl.DEPTH_TEST);gl.depthMask(false);if(refract)gl.disable(gl.BLEND);else gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.ONE,smoke?gl.ONE_MINUS_SRC_ALPHA:additive?gl.ONE:gl.ONE_MINUS_SRC_COLOR,gl.ZERO,gl.ONE);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,cursor/11);
  gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);cursor=0
 }
 // Sample only the pixels behind the plume. Reuse one small texture,
 // keep the depth test and never copy the entire drawing buffer.
 let hotData=null;
 const heatRect=gl.getUniformLocation(fx,'heatRect'),heatTime=gl.getUniformLocation(fx,'heatTime');
 function shimmer(x,y,r,d,t,strength){
  if(!Number.isFinite(x+y+r+d)||d<.4||r<4)return;
  r=Math.min(244,r);
  const left=Math.max(0,Math.floor(x-r-5)),bottom=Math.max(0,Math.floor(H-y-r-5));
  const w=Math.min(W-left,Math.ceil(x+r+5)-left),h=Math.min(H-bottom,Math.ceil(H-y+r+5)-bottom);
  if(w<2||h<2)return;
  flushFire();
  gl.activeTexture(gl.TEXTURE0);
  if(!hotData){
   hotData=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,hotData);
   gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGB8,512,512);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
  }else gl.bindTexture(gl.TEXTURE_2D,hotData);
  gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,left,bottom,w,h);
  gl.useProgram(fx);
  gl.uniform4f(heatRect,left,bottom,w,h);gl.uniform1f(heatTime,t);
  fireSprite(x,y,r,r,d,0,1,3,strength*Math.min(3.5,1+r*.017));
  flushFire(false,true)
 }
 const vs=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 pos; layout(location=1) in vec3 norm; layout(location=2) in vec2 uv;
 layout(location=3) in mat4 instances;
 uniform mat4 singleModel;
 uniform bool instanced;
 layout(location=7) in vec4 boneId;
 layout(location=8) in vec4 weight;
 layout(location=9) in float occlusion;
 uniform float aoStrength;
 uniform bool rigged,planted;
 uniform highp sampler2D heightMap;
 float groundAt(vec2 xz){
  vec2 grid=clamp((xz+vec2(448.,96.))*.75+1.,vec2(1.),vec2(613.,889.));
  ivec2 i=ivec2(grid);vec2 f=fract(grid);
  return texelFetch(heightMap,i,0).r*(1.-max(f.x,f.y))
   +texelFetch(heightMap,i+ivec2(1),0).r*min(f.x,f.y)
   +texelFetch(heightMap,i+ivec2(1,0),0).r*max(0.,f.x-f.y)
   +texelFetch(heightMap,i+ivec2(0,1),0).r*max(0.,f.y-f.x);
 }
 uniform mat4 joints[26];
 flat out float treeFade,lodBlend;
 uniform vec3 eye; uniform vec2 basis,proj; uniform float horizon,shininess,actor,cut,kind;
 uniform vec4 solar,windField;uniform vec3 sunColor,upperSky,lowerSky;uniform float time,clothMotion;
 out vec3 bounce,craftNormal;
 out vec2 texUV; out float dist,light; out vec3 worldPos;
 void main(){
 mat4 model=instanced?instances:singleModel;
 mat4 transform=model;
 if(rigged){
  ivec4 j=ivec4(boneId);
  transform=model*(weight.x*joints[j.x]+weight.y*joints[j.y]+weight.z*joints[j.z]+weight.w*joints[j.w]);
 }
 vec3 p=(transform*vec4(pos,1.)).xyz;treeFade=0.;lodBlend=model[0].w;
 if(planted){
  if(pos.y<.145&&model[3].x<368.&&model[3].z> -1088.)p.y+=(groundAt(vec2(p.x,-p.z))-model[3].y)*(1.-smoothstep(.074,.145,pos.y));
  treeFade=smoothstep(176.,205.,length(model[3].xz-eye.xz));
 }
 float gust=sin(time*2.47+p.x*.39-p.z*.28)+.41*cos(p.z*.71+time*4.18);
 if(planted||cut>0.||clothMotion>0.){
  float amount=clothMotion>0.?smoothstep(.45,2.,pos.y)*(.12+.054*cos(pos.x*3.)):min(.36,max(0.,pos.y)*.042);
  p.xz+=amount*windField.xy*gust;
 }
 worldPos=p;vec3 v=p-eye;float s=-v.z;
 float x=v.x*basis.x-s*basis.y,d=v.x*basis.y+s*basis.x;
 if(windField.z>.02&&d>18.&&kind!=10.){
  x+=windField.z*.00092*d*sin(p.y*2.2+time*3.4+p.z*.18)*smoothstep(18.,72.,d)*(1.-smoothstep(4.,29.,p.y-eye.y));
 }
 gl_Position=vec4(proj.x*x,(horizon*d+proj.y*v.y),1.00012*d-0.28,d);
 dist=d;texUV=uv;
 vec3 n=mat3(transform)*norm;
 n*=inversesqrt(max(.000001,dot(n,n)));craftNormal=n;
 float sun=dot(n,solar.xyz),view=n.z*basis.x-n.x*basis.y;
 float rim=max(0.,1.-abs(view)),spec=max(0.,view*.86+n.y*.38-n.x*.32);
 vec3 hemi=mix(lowerSky,upperSky,clamp(.56+.39*n.y,0.,1.));
 bounce=.38+hemi*.48+sunColor*(.41*solar.w*max(0.,sun));
 light=(kind==1.||kind==2.)?(.85+.16*n.y):mix(.755,.8,actor)+.17*max(sun,0.)+.153*n.y+.16*max(view,0.)+.196*rim*rim;
 if(kind!=1.&&kind!=2.&&shininess>0.)light+=shininess*(.12+.47*pow(min(spec,1.),12.)+.29*pow(max(0.,dot(n,normalize(vec3(-basis.y-.626,.692,basis.x+.36)))),36.)+.07*rim);
 if(cut>0.)light=.79+.29*abs(sun);
 light*=1.-aoStrength*occlusion;
 }`;
 const fs=`#version 300 es
 precision highp float;
 uniform vec4 birdShadows[5]; uniform int birdCount;
 in vec3 bounce,craftNormal;
 uniform float aoStrength;
 uniform vec4 solar,windField,hearths[6];uniform vec4 shades[12],shadeAxes[12];uniform int shadeCount;uniform int hearthCount;uniform float clothMotion;uniform float wetness,candle;
 uniform vec4 shadow0,shadow1,bearShadow;uniform sampler2D image,soil,leaf,rock,grass,oasisSand; uniform vec3 tint,fog,eye; uniform float darkness,time,actor,cut,kind,mire;
 flat in float treeFade,lodBlend;
 in vec2 texUV;in float dist,light;in vec3 worldPos;out vec4 color;
 vec3 riverColor(float u){
  float x=worldPos.x,s=-worldPos.z;
  // A slow forest backwater. Project each nearby lantern onto the
  // rippling water plane without another scene or reflection buffer.
  if(x>1100.&&x<1340.&&s<1040.){
   float w=sin(x*4.2+s*10.3+time*.91)+.58*sin(s*18.3-x*5.7+time*1.26);
   float b=sin(2.2*x+.54*s+.55*w)+.74*sin(6.4*x-.91*s+.43*w);
   vec3 pool=mix(vec3(.065,.144,.133),vec3(.34,.48,.465),smoothstep(-1.,1.84,b)*.77+.08*w);
   pool+=vec3(.24,.29,.285)*smoothstep(1.28,1.62,w);
   for(int i=0;i<hearthCount;i++){
    vec3 a=hearths[i].xyz;
    float k=max(.0,eye.y-worldPos.y)/max(.1,eye.y+a.y-2.*worldPos.y);
    vec2 r=worldPos.xz-mix(eye.xz,a.xz,k);
    vec2 dir=normalize(a.xz-eye.xz+vec2(.0001));
    float spill=dot(r,dir);
    float side=dot(r,vec2(-dir.y,dir.x))+.15*w;
    pool+=hearths[i].w*vec3(.95,.465,.092)*(.46+.29*w)/(1.+side*side*31.+spill*spill*.27);
   }
   return pool;
  }
  // Carry froth down the channel and west along the two desert feeders.
  float side=max(0.,x-1965.)*smoothstep(1840.,1910.,s)
    +max(0.,x-1995.)*(1.-smoothstep(42.,64.,abs(s-1490.)));
  float f=s+side+time*2.35+.44*sin(.87*x+.32*s+time*.68);
  float bank=smoothstep(.13,.5,abs(u)),dry=smoothstep(930.,1100.,x);
  vec3 c=mix(mix(vec3(.157,.446,.608),vec3(.35,.61,.695),bank),
             mix(vec3(.034,.19,.386),vec3(.086,.407,.609),bank),dry);
  float swell=sin(1.34*f+1.2*sin(17.*u+.67*f));
  float lane=sin(u*64.+1.7*sin(f*.6+12.*u)+.62*swell);
  float ripple=sin(f*5.35+2.8*lane)+.71*sin(8.9*f+28.*u+swell);
  float drift=smoothstep(.62,1.,lane)*smoothstep(.14,1.,swell+.26*sin(f*3.1+u*34.));
  float froth=smoothstep(1.21,1.7,ripple)*(.21+.5*bank)+.57*drift;
  c+=.034*swell+.014*lane+(1.-smoothstep(18.,110.,dist))*(.029*ripple+froth*vec3(.59,.64,.655));
  return c;
 }
 void main(){
 if(treeFade>0.||lodBlend!=0.){
  float mask=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
  if(mask<treeFade||(lodBlend>0.&&mask<lodBlend)||(lodBlend<0.&&mask>=1.+lodBlend))discard;
 }
 vec4 sampled=texture(image,texUV);vec3 c=sampled.rgb;
 bool seaSurface=(kind==3.&&worldPos.x< -230.)||(kind==1.&&abs(sampled.a*255.-4.)<.5);
 if(cut>0.&&(sampled.a<.5||(c.r+c.g+c.b>2.33&&min(c.r,min(c.g,c.b))>.604)))discard;
 if(kind==1.||kind==2.){
 float type=floor(sampled.a*255.+.5),trail=sampled.r,woods=sampled.g,lgt=sampled.b*1.371;
 vec2 tile=(worldPos.xz*vec2(2.,-3.25)+vec2(1024.,546.))*21./512.;
 vec2 strata=worldPos.xz*vec2(.104,.079)+worldPos.y*vec2(.036,.087);
 bool hillside=kind==2.||type>=5.;
 float stone=kind==2.?texUV.y:(type-5.)/250.;
 float cover=kind==2.?texUV.x:woods;
 if(kind==2.){lgt=1.;trail=0.;type=0.;}
 else if(hillside&&dist<90.){
  // Only interpolate packed channels inside the same material family.
  vec2 coord=texUV*vec2(2048.,4096.)-.5;ivec2 p=ivec2(floor(coord));vec2 t=fract(coord);
  vec4 a=texelFetch(image,p,0),b=texelFetch(image,p+ivec2(1,0),0);
  vec4 d=texelFetch(image,p+ivec2(0,1),0),e=texelFetch(image,p+ivec2(1,1),0);
  if(min(min(a.a,b.a),min(d.a,e.a))>4.5/255.){
   vec4 blend=mix(mix(a,b,t.x),mix(d,e,t.x),t.y);
   cover=blend.g;stone=(blend.a*255.-5.)/250.;trail=blend.r;lgt=blend.b*1.371;
  }
 }
 if(hillside||type==1.)woods=0.;
 vec3 mud=texture(soil,tile).rgb,fol=texture(leaf,tile).rgb,slate=texture(rock,tile).rgb,gr=texture(grass,tile).rgb;
 if(type==3.){
  float s=-worldPos.z;
  c=riverColor((worldPos.x-96.-18.*sin(s*.027)-8.*sin(s*.045))/12.);lgt=1.;
 }else c=type==2.?slate:mix(mix(gr*.87,fol,woods),mud,trail);
 if(hillside||type==1.){
  vec3 vein=texture(rock,strata).rgb;
  float mottling=texture(soil,tile*.167).r-.39;
  float grit=mud.r-.4;
  float exposed=clamp(stone+(.49*mottling+.24*grit)*stone*(1.-stone)*4.,0.,1.);
  c=mix(c,vec3(.12,.142,.162)+vein*.52+slate*.18,exposed*(1.-trail*.8));
  float frost=clamp(cover+(mottling*.98+.36*grit)*cover*(1.-cover)*4.,0.,1.);
  c=mix(c,vec3(.77,.844,.905)+grit*.096+mottling*.074-vec3(.224,.231,.22)*trail,frost);
  float X=worldPos.x,S=-worldPos.z;
  if(X>943.&&X<1582.&&S> -48.&&S<1040.){
   float edge=smoothstep(0.,40.,min(min(X-943.,1582.-X),min(S+48.,1040.-S)));
   float t=X-1205.;
   float path=494.+(9.*sin(t*.044)+18.*sin(t*.021))*smoothstep(0.,36.,-t);
   float road=1.-smoothstep(1.56,3.4,abs(S-path)+max(0.,t)+1.33*mottling);
   vec3 moss=mix(vec3(.171,.231,.094),vec3(.37,.443,.197),smoothstep(-.38,.35,mottling+grit*.56))+.34*(gr-.35);
   moss*=.68+.32*smoothstep(8.3,10.,worldPos.y);
   c=mix(c,mix(moss,vec3(.511,.39,.247)+grit*.53,road),edge*(1.-exposed*.7));
  }
  if(X>304.&&X<943.&&S> -48.&&S<1040.){
   float edge=smoothstep(0.,32.,min(min(X-304.,943.-X),min(S+48.,1040.-S)));
   float hummock=sin(X*.052+S*.033)+cos(S*.048-X*.017)+3.*mottling;
   vec3 meadow=mix(vec3(.194,.285,.128),vec3(.515,.55,.252),smoothstep(-2.,2.,hummock))+.24*(gr-.32)+.13*grit;
   float trailX=528.+34.*sin(S*.014);
   float road=min(abs(X-trailX),abs(S-131.-13.*sin((X-602.)*.024)*smoothstep(30.,86.,abs(X-602.))));
   road=min(road,abs(S-528.-10.*sin((X-687.)*.039)*smoothstep(32.,86.,abs(X-687.)))+max(0.,abs(X-650.)-150.));
   road=min(road,abs(X-748.-19.*sin((S-528.)*.024))+max(0.,abs(S-657.)-129.));
   if(X<566.){
    vec4 route=S<240.?vec4(109.,131.,0.,561.):S<433.?vec4(383.,336.,1.,494.):S<578.?vec4(510.,528.,2.,558.):vec4(672.,609.,3.,555.);
    float bend=smoothstep(155.,230.,X)*(1.-smoothstep(448.,510.,X));
    float passY=mix(route.x,route.y,smoothstep(160.,490.,X))+bend*(13.*sin(X*.031+route.z*2.)+5.*cos(X*.057+route.z));
    road=min(road,abs(S-passY)+max(0.,X-route.w));
   }
   c=mix(c,c*vec3(.63,.83,.53),edge*exposed*(1.-frost)*smoothstep(-.5,1.,hummock));
   meadow=mix(meadow,vec3(.58,.459,.305)+grit*.32,1.-smoothstep(1.75,3.8,road+1.8*mottling));
   c=mix(c,meadow,edge*(1.-frost)*(1.-exposed));
  }
  if(X>1582.&&X<2221.&&S>1040.&&S<2128.){
   float edge=smoothstep(0.,32.,min(min(X-1582.,2221.-X),min(S-1040.,2128.-S)));
   float scrub=smoothstep(-.44,.57,2.7*mottling+.22*sin(X*.099+S*.061)+.16*cos(S*.073));
   vec3 savanna=mix(vec3(.896,.704,.41),vec3(.625,.536,.238),scrub)+.28*grit+.19*(gr-.31);
   vec3 cliff=vec3(.546,.247,.111)+.32*vein+.06*sin(worldPos.y*1.57+.4*sin(X*.36))+.08*cos(worldPos.y*.39);
   float riverbank=1.-smoothstep(8.6,11.4,worldPos.y-.006*(S-1040.)+.6*grit);
   savanna=mix(savanna,vec3(.407,.44,.189)+grit*.3,riverbank);
   float trail=abs(S-1444.-.37*(X-1605.)-13.*sin((X-1605.)*.044));
   savanna=mix(savanna,vec3(.67,.445,.234)+grit*.24,1.-smoothstep(1.4,3.3,trail+2.*mottling));
   c=mix(c,mix(savanna,cliff,exposed),edge);
  }
  if(X>304.&&X<1582.&&S>1040.&&S<2512.){
   float endS=2128.+384.*(1.-smoothstep(90.,195.,abs(X-436.)));
   float edge=smoothstep(0.,48.,min(min(X-304.,1582.-X),min(S-1040.,endS-S)));
   float band=X+32.*sin(S*.017)+51.*mottling;
   float warm=smoothstep(376.,704.,band),sand=smoothstep(808.,1066.,band);
   float ripple=sin(X*4.2+S*2.8+2.*sin(S*.74)+1.4*mottling)*(1.-smoothstep(12.,48.,dist));
   float dry=abs(S-1430.-.39*(X-930.)-34.*sin(.021*X)-9.*(sin(S*.016)+.46*cos(X*.039+S*.026)));
   vec3 earth=mix(vec3(.54,.624,.676),vec3(.683,.529,.326),warm);
   earth=mix(earth,vec3(.937,.741,.452)+ripple*.032,sand);
   earth+=mottling*.29+grit*.176;
   earth=mix(earth,mix(vec3(.29,.353,.392),vec3(.61,.316,.173),warm)+vein*.31+.039*sin(worldPos.y*2.2),exposed);
   earth=mix(earth,vec3(.85,.92,.96),frost*(1.-smoothstep(304.,351.,X)));
   earth*=.76+.24*smoothstep(2.,10.,dry);
   vec2 delta=(worldPos.xz-vec2(724.,-1580.))/vec2(181.,411.);
   float local=(1.-smoothstep(.91,1.16,dot(delta,delta)))*(1.-exposed);
   vec4 dunes=texture(oasisSand,worldPos.xz/3.1);
   vec3 bed=mix(earth,vec3(.93,.735,.472)+grit*.145+mottling*.18,.46);
   bed*=dunes.rgb*1.066+.07*(dunes.a-.5)*solar.w;
   float glint=smoothstep(.88,.99,dunes.a)*max(0.,solar.y)*solar.w;
   earth=mix(earth,bed+vec3(.19,.16,.09)*glint,local);
   c=mix(c,earth,edge);
  }
  if(X>1490.&&X<1638.&&S>1040.&&S<2128.){
   float braid=sin(S*.036)+.5*cos(X*.081+S*.066);
   float seam=(1.-smoothstep(8.,80.,abs(X-1572.+10.*braid)))*smoothstep(0.,38.,min(S-1040.,2128.-S));
   vec3 dune=vec3(.887,.667,.36)+mottling*.32+grit*.19+.027*sin(X*.66+S*.29+braid);
   vec3 red=vec3(.54,.245,.126)+vein*.27+.062*cos(worldPos.y*1.34);
   c=mix(c,mix(dune,red,exposed),seam);
  }
  if(X>369.&&X<938.&&abs(S-1040.)<82.){
   float snow=smoothstep(45.,113.,worldPos.y+25.*mottling+8.*sin(X*.051+S*.04));
   float seam=(1.-smoothstep(8.,77.,abs(S-1040.+5.*sin(X*.08))))*smoothstep(0.,98.,min(X-369.,938.-X));
   vec3 shale=mix(vec3(.48,.47,.315)+.25*grit,vec3(.39,.419,.452)+vein*.3,exposed);
   c=mix(c,mix(shale,vec3(.841,.9,.924)+.1*grit,snow*(1.-.65*exposed)),seam);
  }
 }
 c*=lgt;
 }else if(kind==9.){
  c=riverColor(texUV.x-.5);
 }else if(kind==8.){
  vec2 q=worldPos.xz;
  float warp=sin(q.x*1.8+q.y*2.2+time)+cos(q.x*3.1-q.y*1.45-time*.53);
  float ripple=sin(q.x*3.+q.y*9.+time*2.2+warp*2.3)+.7*sin(q.x*6.-q.y*15.+time*1.6+warp*3.);
  c+=vec3(.018,.033,.035)*(ripple+.46*warp)+vec3(.21,.22,.2)*smoothstep(1.45,1.7,ripple)*(1.-smoothstep(7.,35.,dist));
 }else if(kind==3.||kind==4.){
 float wave=sin(worldPos.x*.37+worldPos.z*.51+time*.9)+sin(worldPos.x*.21-worldPos.z*.39+time*1.2);
 if(kind==4.)wave=sin(texUV.x*98.+texUV.y*27.-time*9.)+sin(texUV.x*55.-texUV.y*48.+time*13.);
 c+=wave*.035+max(0.,wave-.88)*.09;
 }
 if(kind==5.){
  vec2 p=worldPos.xz;
  float ripples=sin(p.x*4.2+p.y*9.+time*1.3)+.48*sin(p.x*8.-p.y*16.+time);
  float trunks=sin(p.x*2.1+p.y*.45+.31*ripples)+.51*sin(p.x*6.7-p.y*.71+ripples*.41);
  float sheen=smoothstep(-.45,1.54,trunks)*.48+smoothstep(1.1,1.48,ripples)*.19;
  c=mix(vec3(.031,.105,.112),vec3(.45,.73,.55),sheen)+.045*sin(1.6*p.y+.32*p.x);
 }
 if(seaSurface){
 vec2 p=vec2(worldPos.x,-worldPos.z);
 float ripple=sin(p.y*.77+p.x*.33+time*.78);
 float wave=sin(p.x*.76+p.y*.13+1.2*ripple-time*.71)+.54*sin(p.y*1.44-p.x*.57+time)+.21*sin(p.x*3.+p.y*4.+time*2.)*(1.-smoothstep(10.,32.,dist));
 wave*=1.-smoothstep(20.,87.,dist);
 c=(vec3(30.,80.,97.)+wave*vec3(7.,10.,13.)+58.*max(0.,wave-.87)*clamp((48.-dist)*.035,0.,1.))/255.;
 }

 if(kind==7.){
  // Project existing mipmapped detail across the crown and cliff-facing walls.
  // The irregular lighting stays anchored to the world while the camera pans.
  vec2 p=worldPos.xz*vec2(.063,.074)+worldPos.y*vec2(.043,-.086);
  float detail=texUV.x<.334?texture(leaf,p).g:texture(rock,p).r;
  c*=1.+clamp((detail-.36)*.91,-.24,.24)*(1.-smoothstep(420.,975.,dist));
 }
 c*=tint*(kind==10.?1.25:((seaSurface||kind==5.)?1.07:light));
 if(kind!=10.)c*=bounce;
 // Screen-space height derivatives give a tangent-free bump gradient.
 // One RGBA lookup supplies albedo, relief and the local finish mask.
 if(kind>=11.){
  vec3 n=craftNormal;
  n*=inversesqrt(max(.00001,dot(n,n)));
  vec3 dp=dFdx(worldPos),dq=dFdy(worldPos),a=cross(dq,n),b=cross(n,dp);
  float det=dot(dp,a);
  vec3 grad=sign(det)*(dFdx(sampled.a)*a+dFdy(sampled.a)*b)/max(abs(det),.000001);
  float relief=(kind==14.?.027:kind==13.?.0021:.006)*(1.-smoothstep(8.,29.,dist));
  vec3 micro=n-clamp(relief*grad,vec3(-.34),vec3(.34));
  micro*=inversesqrt(max(.00001,dot(micro,micro)));
  float ndl=dot(micro,solar.xyz);
  float roughness=clamp((kind==15.?.67:kind==12.?.81:.90)+.23*(.5-sampled.a),.48,.98);
  float shine=max(0.,dot(reflect(normalize(worldPos-eye),micro),solar.xyz));
  c*=1.04+.52*solar.w*(max(0.,ndl)-max(0.,dot(n,solar.xyz)));
  c+=vec3(1.,.79,.48)*solar.w*max(0.,ndl)*(1.-roughness)*.39*pow(shine,mix(64.,12.,roughness));
  if(kind==13.)c+=tint*sampled.rgb*vec3(.23,.147,.073)*solar.w*max(0.,-ndl);
  if(kind==14.)c+=vec3(.17,.15,.097)*smoothstep(.88,.999,sampled.a)*max(0.,ndl)*solar.w;
 }
 if(kind==0.&&actor<.5&&worldPos.x>507.&&worldPos.x<935.&&worldPos.z< -1130.&&worldPos.z> -2016.){
  vec2 surface=worldPos.xz+worldPos.y*vec2(.55,1.);
  vec3 sandGrain=texture(rock,surface*.206).rgb;
  c*=clamp(.76+sandGrain*.48,.72,1.21);
  if(clothMotion>0.){
   float thread=abs(fract(surface.x*1.63+surface.y*1.61)-.5);
   c*=.92+.10*smoothstep(.05,.175,thread);
  }
  if(abs(worldPos.y-26.88)<.025&&abs(worldPos.x-724.)<10.5&&abs(worldPos.z+1580.)<8.){
   vec2 q=worldPos.xz;
   float waves=sin(q.x*4.+q.y*8.+time*1.5+2.*sin(q.x+time*.61))+cos(q.y*11.-time*1.96+sin(5.*q.x));
   float bank=smoothstep(5.5,10.,length((q-vec2(724.,-1580.))*vec2(1.,1.35)));
   c=mix(vec3(.045,.33,.41),vec3(.29,.69,.61),bank)*bounce;
   c+=vec3(.84,.91,.93)*(.17*smoothstep(1.34,2.,waves)+.022*waves);
  }
 }
 if(shadeCount>0&&dist<37.&&(kind==2.||actor>.5||kind==0.||kind>=11.)){
  float cover=0.,contact=0.;
  vec2 sunSlope=solar.xz/max(.28,solar.y);
  for(int i=0;i<shadeCount;i++){
   vec4 o=shades[i];vec2 p=worldPos.xz-o.xy;
   vec4 axes=shadeAxes[i];
   float gap=o.z-worldPos.y;
   float below=smoothstep(-.22,.58,gap)*axes.w;
   if(below<=0.)continue;
   mat2 local=mat2(axes.x,-axes.y,axes.y,axes.x);
   vec2 q=abs(local*(p+sunSlope*max(0.,gap)))/o.w;
   // Feather oriented fabric edges and separate the palm fronds.
   // Overlap takes the strongest caster, so it never stacks to black.
   float edge=max(q.x,q.y*1.2)+.15*min(q.x,q.y);
   if(axes.z>.5){
    edge=min(min(max(q.x,4.*q.y),max(4.*q.x,q.y)),max(q.x,q.y)+2.*abs(q.x-q.y));
    below*=.64;
   }else{
    vec2 foot=abs(local*p)/o.w;
    contact=max(contact,below*(1.-smoothstep(.22,1.,max(foot.x,foot.y*1.2))));
   }
   cover=max(cover,(1.-smoothstep(.56,1.13,edge))*below);
  }
  vec2 p=worldPos.xz+sunSlope*(31.-worldPos.y);
  float spots=sin(5.1*p.x+2.7*p.y+sin(6.*p.y))+.77*cos(10.7*p.y-3.2*p.x);
  float shafts=smoothstep(.86,1.69,spots);
  float shade=(.075*aoStrength*contact+solar.w*cover*(.29-.18*shafts))*(1.-smoothstep(22.,37.,dist));
  c*=vec3(1.)-vec3(.93,.99,.90)*min(shade,.36);
 }
 if(kind==1.||kind==2.)c*=1.-wetness*.19;
 if(seaSurface||kind==5.){
  vec3 refl=reflect(normalize(worldPos-eye),vec3(0.,1.,0.));
  c+=vec3(.72,.83,1.)*.54*solar.w*pow(max(0.,dot(refl,solar.xyz)),36.);
 }
 if(dist<38.)for(int i=0;i<hearthCount;i++){
  vec3 delta=worldPos-hearths[i].xyz;
  float r2=dot(delta,delta);
  c+=vec3(1.,.43,.098)*hearths[i].w*(.29+c)*max(0.,1.-r2/64.)/(1.+r2*.44);
 }
 if(candle>0.)c=mix(c,vec3(1.,.653,.29),candle);
 // Warm pools from the paired braziers and cool falloff above the galleries.
 if(kind==0. && abs(worldPos.x+104.)<25. && worldPos.z< -39. && worldPos.z> -108.5){
  float s=-worldPos.z;
  float x=abs(worldPos.x+104.);
  vec3 q=vec3(x,worldPos.y,s);
  vec3 lamp=vec3(4.09,15.,s<89.?87.01:(s<96.?91.52:100.62));
  if(x>10.)lamp=vec3(21.87,worldPos.x< -104.?15.:12.6,s<96.?93.34:98.66);
  if(s<62.)lamp=vec3(5.95,s<47.?13.6:15.,s<47.?43.5:50.65);
  if(s>102.7){
   q.x=worldPos.x;
   lamp=vec3(worldPos.x< -116.?-120.4:(worldPos.x< -104.?-111.2:-96.36),17.4,107.1);
  }
  float d2=dot(q-lamp,q-lamp);
  float glow=(1.+.056*sin(time*8.+lamp.z)+.035*sin(time*19.))/(1.+.23*d2);
  if(s>89.&&worldPos.y<21.7)c*=vec3(.78,.77,.82);
  c+=glow*(vec3(.95,.41,.074)*c+vec3(.12,.037,.005));
 }
 if(actor<.5&&(kind==1.||kind==2.||kind==8.)&&craftNormal.y>.15){
 vec3 a=worldPos-shadow0.xyz,b=worldPos-shadow1.xyz;
 float occl=aoStrength*.65*max(shadow0.w*exp(-dot(a*a,vec3(4.,7.,2.4))),shadow1.w*exp(-dot(b*b,vec3(5.,7.,3.))));
 if((kind==1.||kind==2.)&&dist<52.){
  // Project a tapered silhouette away from the same vector as the sky disc.
  vec2 axis=-solar.xz*1.8/max(.17,solar.y);
  float d2=max(.0001,dot(axis,axis));
  vec2 qa=a.xz-axis*clamp(dot(axis,a.xz)/d2,0.,1.);
  vec2 qb=b.xz-axis*clamp(dot(axis,b.xz)/d2,0.,1.);
  float shadow=max(shadow0.w*exp(-6.*dot(qa,qa)-a.y*a.y),shadow1.w*exp(-7.*dot(qb,qb)-b.y*b.y));
  occl=max(occl,solar.w*shadow);
 }
 if(bearShadow.w>0.&&(kind==2.||kind==8.)){
  vec3 q=worldPos-bearShadow.xyz;
  occl=max(occl,bearShadow.w*exp(-1.33*dot(q,q)));
 }
 if(birdCount>0&&dist<26.){
  for(int i=0;i<birdCount;i++){
   vec3 delta=worldPos-birdShadows[i].xyz;
   float weight=max(0.,1.-dot(delta,delta)*birdShadows[i].w);
   occl=max(occl,.78*weight*weight);
  }
 }
 c*=1.-.31*smoothstep(.15,.76,craftNormal.y)*occl;
 }
 if(actor<.5)c*=vec3(1.05-.18*darkness,1.016,.98+.08*darkness);
 c=mix(c,vec3(1.)-exp(-1.28*c),.22);

 float radius=length(worldPos.xz-eye.xz);
 float opacity=1.;
 float haze=1.-exp(-max(0.,dist-mix(3.5,8.,actor))*(mix(.003,.004,actor)+darkness*.028));
 if(kind==1.||kind==2.||kind==6.){
  haze=1.-exp(-radius*(.00105+darkness*.0048));
  float fade=smoothstep(1070.,1490.,radius);
  if(kind==2.)opacity=1.-fade;
  else haze=mix(haze,1.,fade);
 }
 if(kind==7.){
  haze=mix(1.-exp(-radius*(.00079+darkness*.005)),1.,smoothstep(1120.,1490.,radius));
 }
 // Keep the oasis skyline separate from the valley cutoff. Weather
 // extinction still applies below, including sandstorm whiteout.
 if(actor<.5&&(kind==0.||kind>=11.)&&worldPos.x>304.&&worldPos.x<944.&&worldPos.z< -1040.){
  haze=1.-exp(-radius*(.00195+darkness*.021));
  haze=mix(haze,1.,smoothstep(320.,420.,radius));
 }else if(kind==0.&&actor<.5)haze=mix(haze,1.,smoothstep(195.,330.,dist));
 if(seaSurface)haze=mix(clamp((radius*.72+darkness*72.)/256.,.098,.78),1.,smoothstep(280.,1180.,radius));
 if(mire>0.){
  float low=1.-smoothstep(4.5,8.5,worldPos.y);
  float veil=mire*(1.-exp(-max(0.,dist-4.8)*(.047+.028*low)));
  haze=mix(haze,1.,veil);
  if(kind==1.)c*=mix(vec3(1.),vec3(.54,.81,.65),mire);
 }
 float hollow=1.-smoothstep(56.,176.,length(eye.xz-vec2(1220.,-512.)));
 if(hollow>0.)haze=mix(haze,1.,hollow*.67*smoothstep(19.,137.,radius));
 haze=1.-(1.-haze)*exp(-windField.w*max(0.,dist-1.8));
 color=vec4(mix(clamp(c,0.,1.),fog,haze),opacity);
 }`;
 const p=program(vs,fs),sky=program(`#version 300 es
 out vec2 uv;void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=q;gl_Position=vec4(q*2.-1.,1.,1.);}`,`#version 300 es
 precision highp float;in vec2 uv;uniform vec3 fog;uniform float darkness,time,horizon,yaw,focal,moon,mire,meteorScale,aurora;
 uniform vec3 zenith,skyEdge,keyTint;uniform float cloudCover;
 uniform vec4 disc,meteor[3];uniform vec3 intensity;out vec4 color;
 void main(){float k=clamp((uv.y-(horizon+1.)*.5)*1.8,0.,1.);vec3 c=mix(mix(fog,skyEdge,smoothstep(0.,.14,k)),zenith,smoothstep(.08,.85,k));float bearing=atan((uv.x-.5)/focal)+yaw+time*.003;
 float altitude=(uv.y-.5-.5*horizon)*11.;
 float cloud=sin(4.*bearing+sin(altitude)*1.5)+.48*sin(10.*bearing+altitude*1.67)+.24*sin(22.*bearing-altitude*2.9);c=mix(c,mix(vec3(.76,.81,.82),vec3(.17,.24,.29),darkness),smoothstep(.64-cloudCover*2.,1.24,cloud)*k*(.18+.64*cloudCover));
 if(moon>.5&&k>.07){
  vec2 cell=vec2(atan((uv.x-.5)/focal)+yaw,altitude*.13)*218.;
  float hash=fract(sin(dot(floor(cell),vec2(17.17,43.89)))*18461.113);
  c+=vec3(.72,.81,1.)*step(.986,hash)*(1.-smoothstep(.04,.29,length(fract(cell)-.5)))*(1.-cloudCover)*k;
 }
 if(aurora>0. && altitude>0.){
  float h=altitude/11.;
  for(int j=0;j<2;j++){
   float i=float(j),a=bearing-time*.003+1.8*i;
   float u=a+.028*sin(7.*a+time*.18)+h*.072;
   float v=h-(.10+.102*i+.049*sin(4.*u+time*.12)+.026*sin(10.*u-time*.11));
   float folds=(.62+.23*sin(6.*u+time*.21))*(.78+.14*sin(u*133.+time*.4)+.08*sin(u*241.-time*.7));
   float ray=smoothstep(-.019,.003,v)*exp(-max(0.,v)*12.);
   vec3 band=mix(mix(vec3(.18,.92,.6),vec3(.10,.59,.62),i),vec3(.56,.36,1.),smoothstep(.045,.16,v));
   c+=aurora*folds*(band*ray+vec3(.01,.078,.063)*exp(-abs(v)*17.));
  }
 }
 if(disc.w>0.){
  float a=length(gl_FragCoord.xy-disc.xy)/disc.z;
  vec3 glow=mix(vec3(.27,.2,.12),vec3(.13,.17,.24),moon);
  c+=disc.w*(exp(-a*.52)*glow+(1.-smoothstep(.93,1.05,a))*keyTint);
 }
 for(int i=0;i<3;i++){
  if(intensity[i]<=0.)continue;
  vec2 d=meteor[i].xy-meteor[i].zw;
  vec2 p=gl_FragCoord.xy-meteor[i].zw;
  float t=clamp(dot(p,d)/max(0.001,dot(d,d)),0.,1.);
  float scale=max(.68,meteorScale);
  float a=length(p-t*d)/scale,b=length(p-d)/scale;
  c+=intensity[i]*(vec3(.48,.78,1.)*t*t*(.95*exp(-a*a)+.26*exp(-.4*a))
    +vec3(1.,.95,.74)*1.3*exp(-.35*b));
 }
 color=vec4(mix(c,fog,mire*.84),1.);}`);
 const u=(name)=>gl.getUniformLocation(p,name), uniforms=Object.fromEntries(['aoStrength','shadeCount','shades[0]','shadeAxes[0]','solar','sunColor','upperSky','lowerSky','windField','clothMotion','wetness','hearths[0]','hearthCount','candle','singleModel','instanced','heightMap','oasisSand','planted','mire','rigged','joints[0]','shadow0','shadow1','bearShadow','birdShadows[0]','birdCount','eye','basis','proj','horizon','shininess','actor','cut','kind','image','soil','leaf','rock','grass','tint','fog','darkness','time'].map(k=>[k,u(k)]));
 const su=Object.fromEntries(['zenith','skyEdge','keyTint','cloudCover','aurora','mire','fog','darkness','time','horizon','yaw','disc','focal','moon','meteor[0]','meteor[1]','meteor[2]','meteorScale','intensity'].map(k=>[k,gl.getUniformLocation(sky,k)]));
 const heights=gl.createTexture();gl.activeTexture(gl.TEXTURE5);
 gl.bindTexture(gl.TEXTURE_2D,heights);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,615,891,0,gl.RED,gl.FLOAT,rootHeights);
 for(const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,filter,gl.NEAREST);
 gl.useProgram(p);gl.uniform1i(uniforms.heightMap,5);gl.uniform1i(uniforms.oasisSand,6);gl.activeTexture(gl.TEXTURE0);
 const texs=new Map(), cache=new WeakMap(), batches=[], ridges=[], records=new WeakMap(), inst=gl.createBuffer();
 // Keep attribute locations valid even if the first frame has no repeated meshes.
 gl.bindBuffer(gl.ARRAY_BUFFER,inst);
 gl.bufferData(gl.ARRAY_BUFFER,64,gl.STREAM_DRAW);
 let serial=0;
 const materials={ground:1,mountain:2,ocean:3,falling:4,mire:5,atoll0:6,atoll1:6,atoll2:6,vista:7,polarWater:8,current:9,solar:10,
  oasisPlaster:11,oasisWood:12,oasisCloth:13,oasisSand:14,oasisClay:15};
 const landscape=['mud','leaves','slate','grass'];
 for(let i=0;i<4;i++)gl.uniform1i(uniforms[['soil','leaf','rock','grass'][i]],i+1);
 gl.uniform1i(uniforms.image,0);
 // Account for all mip levels. Keep the active scene at full resolution
 // and retire cold maps only under pressure. CPU sources allow re-entry
 // and context restoration without downloading or decoding a second time.
 const smallDevice=(globalThis.navigator?.deviceMemory||8)<=4;
 const budget=(smallDevice?128:224)*1024*1024;
 let residentBytes=rootHeights?.byteLength||0,landBound=false;
 function bindMap(name,pinned=false){
  let entry=texs.get(name);
  if(entry){
   entry.frame=serial;gl.bindTexture(gl.TEXTURE_2D,entry.texture);return
  }
  const data=textures[name],w=data.w||512,h=data.h||512,arr=data.data||data;
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  const source=arr.buffer?new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength):null;
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,source);
  const repeat=data.repeat||landscape.includes(name),nearest=name==='ground',mip=!nearest&&w>32;
  let bytes=w*h*4;
  if(mip){
   gl.generateMipmap(gl.TEXTURE_2D);
   for(let x=w,y=h;x>1||y>1;){
    x=Math.max(1,x>>1);y=Math.max(1,y>>1);bytes+=x*y*4
   }
  }
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,nearest?gl.NEAREST:mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,nearest?gl.NEAREST:gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
  texs.set(name,{texture,frame:serial,bytes,pinned});residentBytes+=bytes
 }
 function trimMaps(){
  if(residentBytes<=budget||serial%60)return;
  const cold=[];
  for(const pair of texs)if(!pair[1].pinned&&serial-pair[1].frame>240)cold.push(pair);
  cold.sort((a,b)=>a[1].frame-b[1].frame);
  for(const [name,entry] of cold){
   gl.deleteTexture(entry.texture);texs.delete(name);residentBytes-=entry.bytes;
   if(residentBytes<=budget)break
  }
 }
 function mesh(g){
  let cached=cache.get(g);
  if(cached){
   for(let i=0;i<cached.attrs.length;i++){
    const b=cached.attrs[i],a=g.attributes[b.key];
    if(b.version===a.version)continue;
    gl.bindBuffer(gl.ARRAY_BUFFER,b.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,a.array);b.version=a.version
   }
   return cached
  }
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  const attrs=[],skin=g.userData.skeleton;
  // After a software fallback the attributes may contain a posed copy.
  // Restore the original mesh before applying the GPU bone palette.
  if(skin?.pos){g.attributes.position.array=skin.pos;g.attributes.normal.array=skin.nor}
  for(const [i,k] of ['position','normal','uv'].entries()){
   const a=g.attributes[k],buffer=gl.createBuffer();
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,a.array,gl.STATIC_DRAW);
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,a.itemSize,gl.FLOAT,false,0,0);
   attrs.push({key:k,buffer,version:a.version})
  }
 if(g.attributes.occlusion){
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,g.attributes.occlusion.array,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(9);gl.vertexAttribPointer(9,1,gl.FLOAT,false,0,0)
 }
 if(g.userData.skeleton){
  let {j,w}=g.userData.skeleton;
  for(let [idx,array] of [[7,j],[8,w]]){
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,array,gl.STATIC_DRAW);
   gl.enableVertexAttribArray(idx);gl.vertexAttribPointer(idx,4,array instanceof Uint8Array?gl.UNSIGNED_BYTE:array instanceof Uint16Array?gl.UNSIGNED_SHORT:gl.FLOAT,false,0,0)
  }
 }
 let b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.index.array,gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,inst);
 for(let i=0;i<4;i++){gl.enableVertexAttribArray(3+i);gl.vertexAttribPointer(3+i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(3+i,1)}
 let m={vao,attrs,n:g.index.count,type:g.index.array instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT};cache.set(g,m);return m}
 const fog=new Float32Array(3),skyDisc={};
 const shadowNames=['shadow0','shadow1'],meteorNames=['meteor[0]','meteor[1]','meteor[2]'];
 function begin(yaw){
 if(el.width!==W)el.width=W;
 if(el.height!==H)el.height=H;
 gl.viewport(0,0,W,H);cursor=0;batches.length=0;ridges.length=0;serial++;ctx.clearRect(0,0,W,H);
 fog[0]=(cam.fog&255)/255;fog[1]=(cam.fog>>8&255)/255;fog[2]=(cam.fog>>16&255)/255;
 gl.clearColor(fog[0],fog[1],fog[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.useProgram(sky);gl.uniform3fv(su.fog,fog);gl.uniform1f(su.darkness,darkness);gl.uniform1f(su.mire,mireMix);gl.uniform1f(su.time,now);gl.uniform1f(su.aurora,auroraStrength());gl.uniform1f(su.horizon,1-2*cam.hz/H);gl.uniform1f(su.yaw,yaw);
 if(globalThis.weatherManager){
  const c=weatherManager.sky;
  gl.uniform3fv(su.zenith,c,9,3);gl.uniform3fv(su.skyEdge,c,12,3);
  gl.uniform3fv(su.keyTint,c,0,3);gl.uniform1f(su.cloudCover,weatherManager.cloud)
 }
 const body=projectSkyBody(now,yaw,skyDisc);
 const trails=meteors(yaw);
 gl.uniform1f(su.meteorScale,W/1150);
 gl.uniform3f(su.intensity,trails[0]?.light||0,trails[1]?.light||0,trails[2]?.light||0);
 for(let i=0;i<trails.length;i++){
  const {head,tail}=trails[i];
  gl.uniform4f(su[meteorNames[i]],head[0],H-head[1],tail[0],H-tail[1])
 }
 gl.uniform1f(su.focal,F/W);gl.uniform1f(su.moon,body?.moon?1:0);
 if(body)gl.uniform4f(su.disc,body.x,H-body.y,body.radius,body.opacity);
 else gl.uniform4f(su.disc,0,0,1,0);

 }
 // Adjacent ground patches share a vertex array and one material. Upload
 // each immutable patch once, then send only its range when it is visible.
 // Keep separate commands on browsers without the multi-draw extension.
 const ranges=new WeakMap(),multiDraw=gl.getExtension?.('WEBGL_multi_draw');
 let terrainPage,buildingPage;
 function groundRange(g,info,building=false){
  let page=building?buildingPage:terrainPage;
  let range=ranges.get(g);
  if(!range){
   const n=g.attributes.position.count,count=g.index.count;
   if(!page||page.n+n>65535||page.end+count>393210){
    const vao=gl.createVertexArray(),buffers=[];
    gl.bindVertexArray(vao);
    for(let i=0;i<3;i++){
     const b=gl.createBuffer(),size=i===2?2:3;
     gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,65535*size*4,gl.STATIC_DRAW);
     gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,0,0);
     buffers.push(b)
    }
    // Each static page can mix meshes with and without an AO stream.
    // Unwritten ranges are zero (unoccluded) in WebGL.
    const ao=gl.createBuffer();buffers.push(ao);
    gl.bindBuffer(gl.ARRAY_BUFFER,ao);gl.bufferData(gl.ARRAY_BUFFER,65535*4,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(9);gl.vertexAttribPointer(9,1,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,393210*2,gl.STATIC_DRAW);
    page={vao,buffers,n:0,end:0,counts:new Int32Array(256),offsets:new Int32Array(256),
      info,g,actor:0,hurt:0,planted:false,used:16,mat:new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])}
   }
   if(building)buildingPage=page;else terrainPage=page;
   gl.bindVertexArray(page.vao);
   for(const [i,k] of ['position','normal','uv'].entries()){
    const a=g.attributes[k];
    gl.bindBuffer(gl.ARRAY_BUFFER,page.buffers[i]);gl.bufferSubData(gl.ARRAY_BUFFER,page.n*a.itemSize*4,a.array)
   }
   if(g.attributes.occlusion){
    gl.bindBuffer(gl.ARRAY_BUFFER,page.buffers[3]);
    gl.bufferSubData(gl.ARRAY_BUFFER,page.n*4,g.attributes.occlusion.array)
   }
   const index=new Uint16Array(count);
   for(let i=0;i<count;i++)index[i]=page.n+g.index.array[i];
   const offset=page.end*2;
   gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,offset,index);
   gl.bindVertexArray(null);
   let group=page;
   if(building){
    // A shared vertex page can serve many materials. Never combine state
    // across texture, tint, clipping or specular boundaries.
    const groups=page.groups??=new Map();
    const key=JSON.stringify(info);
    group=groups.get(key);
    if(!group){
     group={vao:page.vao,mat:page.mat,g,info,actor:0,hurt:0,planted:false,used:16,
      counts:new Int32Array(16),offsets:new Int32Array(16)};
     groups.set(key,group)
    }
   }
   range={page:group,count,offset};ranges.set(g,range);page.n+=n;page.end+=count
  }
  const b=range.page;
  if(b.frame!==serial){b.frame=serial;b.length=0;batches.push(b)}
  let k=b.length;
  if(k&&b.offsets[k-1]+b.counts[k-1]*2===range.offset){b.counts[k-1]+=range.count;return}
  if(k===b.counts.length){
   for(const field of ['counts','offsets']){
    const next=new Int32Array(k*2);next.set(b[field]);b[field]=next
   }
  }
  b.counts[k]=range.count;b.offsets[k]=range.offset;b.length++
 }
 function queue(o,actor,hurt){
  const g=o.geometry,info=o.userData.ink;if(!info)return;
  if((info.source==='ground'||info.source==='mountain')&&outsideView(g))return;
  if(info.source==='ground'&&o.name==='Terrain'&&!stageFade&&!actor&&!hurt)return groundRange(g,info);
  if(o.userData.staticArchitecture&&!stageFade&&!actor&&!hurt&&!o.userData.blend&&
     !o.userData.planted&&!g.userData.skeleton&&info.source!=='mountain'&&
     g.attributes.position.count<=65535&&g.index.count<=393210)return groundRange(g,info,true);
  // Reuse per-geometry instance arrays across frames, preserving first-use
  // order (important for blended ridges). Discarded meshes can be collected.
  append(record(g,actor,hurt),info,!!o.userData.planted,o.matrixWorld.elements,stageFade||o.userData.blend||0)
 }
 function record(g,actor,hurt){
  const damage=Math.round(hurt*12),key=(actor?32:0)+damage;
  let byState=records.get(g);
  if(!byState){byState=[];records.set(g,byState)}
  let a=byState[key];
  if(!a)a=byState[key]={g,actor:actor?1:0,hurt:damage/12,mat:new Float32Array(16)};
  return a
 }
 // Baked plant parts never change geometry. Resolve batch identities once
 // per model, then copy each visible transform directly into the stream.
 const groves=new WeakMap();
 function plant(model,matrix,blend){
  let parts=groves.get(model);
  if(!parts){
   parts=model.children.map(o=>({batch:record(o.geometry,false,0),info:o.userData.ink,planted:!!o.userData.planted}));
   for(const part of parts)part.batch.immutable=true;
   groves.set(model,parts)
  }
  for(let i=0;i<parts.length;i++){
   const part=parts[i];
   append(part.batch,part.info,part.planted,matrix,stageFade||blend||0)
  }
 }
 function append(a,info,planted,matrix,fade){
  if(a.frame!==serial){
   a.info=info;a.frame=serial;a.used=0;a.planted=planted;
   if(info.source==="mountain")ridges.push(a);else batches.push(a)
  }
  if(a.used===a.mat.length){let next=new Float32Array(a.used*2);next.set(a.mat);a.mat=next}
  a.mat.set(matrix,a.used);
  // The affine bottom row is unused when transforming XYZ. Copy per-instance coverage here.
  a.mat[a.used+3]=fade;a.used+=16
 }
 const birdShadows=new Float32Array(5*4);
 function flush(){
 gl.useProgram(p);
 gl.uniform1f(uniforms.aoStrength,typeof opts!=='undefined'&&opts.ao===false?0:1);
 let birdCount=0;
 if(mode==='play'&&viewS>1000&&typeof penguins!=='undefined'){
  for(const b of penguins){
   if(b.mode==='swim'||(b.x-viewX)**2+(b.s-viewS)**2>=24**2)continue;
   const i=4*birdCount,size=b.height*(b.mode==='sleep'?.55:.42);
   birdShadows[i]=b.x;birdShadows[i+1]=b.y;birdShadows[i+2]=-b.s;birdShadows[i+3]=1/(size*size);
   if(++birdCount===5)break
  }
 }
 gl.uniform1i(uniforms.birdCount,birdCount);
 if(birdCount)gl.uniform4fv(uniforms['birdShadows[0]'],birdShadows);
 const bear=mode==='play'&&viewS>1100&&typeof polarBears!=='undefined'&&polarBears.find(b=>(b.x-viewX)**2+(b.s-viewS)**2<45*45);
 if(bear)gl.uniform4f(uniforms.bearShadow,bear.x,Math.max(floorLevel(bear.x,bear.s),bear.l.y),-bear.s,.83);
 else gl.uniform4f(uniforms.bearShadow,0,0,0,0);
 for(let idx=0;idx<2;idx++){
  const a=mode==='play'?(idx?(concert?.archer||saba):player):typeof descent!=='undefined'&&descent?(idx?(player.mounted?null:horseState):player):null;
  const grounded=a&&a.root?.visible!==false&&!a.eagle&&!a.roof&&!a.traverse&&!a.swimming&&!a.dive;
  gl.uniform4f(uniforms[shadowNames[idx]],a?.x||0,grounded?floorLevel(a.x,a.s):0,-(a?.s||0),grounded?1:0)
 }gl.uniform3f(uniforms.eye,viewX,cam.y,-viewS);gl.uniform2f(uniforms.basis,U,V);gl.uniform2f(uniforms.proj,2*F/W,2*F/H);gl.uniform1f(uniforms.horizon,1-2*cam.hz/H);gl.uniform3fv(uniforms.fog,fog);gl.uniform1f(uniforms.darkness,darkness);gl.uniform1f(uniforms.mire,mireMix);gl.uniform1f(uniforms.time,now);
 if(globalThis.weatherManager){
  const w=weatherManager,c=w.sky,l=w.light,dir=w.windDirection;
  gl.uniform4f(uniforms.solar,l[0],l[1],l[2],w.keyPower);
  gl.uniform4f(uniforms.windField,dir.x*w.windStrength,-dir.s*w.windStrength,w.heat,roomMix?0:w.fogDensity);
  gl.uniform3fv(uniforms.sunColor,c,0,3);gl.uniform3fv(uniforms.upperSky,c,3,3);gl.uniform3fv(uniforms.lowerSky,c,6,3);
  const sc=canopyShadows(viewX,viewS);
  gl.uniform1i(uniforms.shadeCount,sc);
  if(sc){gl.uniform4fv(uniforms['shades[0]'],desertOccluders);gl.uniform4fv(uniforms['shadeAxes[0]'],desertShadeAxes)}
  gl.uniform1f(uniforms.wetness,w.rain);
  gl.uniform1i(uniforms.hearthCount,atmosphereLights.count);
  if(atmosphereLights.count)gl.uniform4fv(uniforms['hearths[0]'],atmosphereLights.uniforms)
 }
 let lastCandle=-1,lastCloth=-1;
 // Texture units 1–5 are reserved for the terrain for this context.
 if(!landBound){
  for(let i=0;i<4;i++){gl.activeTexture(gl.TEXTURE1+i);bindMap(landscape[i],true)}
  gl.activeTexture(gl.TEXTURE0+6);bindMap(textures.oasisSand?'oasisSand':'mud',true);
  gl.activeTexture(gl.TEXTURE0);landBound=true
 }
 let last='',lastSkin=null;gl.uniform1i(uniforms.rigged,0);
 let blending=false,wasMulti=null,lastPlanted=null,lastActor=-1,lastCut=-1,lastShine=-1,lastKind=-1,lastTint=-1,lastHurt=-1;
 // Resolve opaque depth first. The sky shader can then skip hidden
 // fragments. Translucent mountains still blend over the finished sky.
 for(let pass=0;pass<2;pass++){
 const list=pass?ridges:batches;
 if(pass){
  gl.useProgram(sky);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
  if(!ridges.length)break;
  gl.useProgram(p);blending=true;
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE)
 }
 for(let i=0;i<list.length;i++){
 const {g,info,actor,hurt,mat,used,planted}=list[i];
 if(lastPlanted!==planted){gl.uniform1i(uniforms.planted,planted?1:0);lastPlanted=planted}
 let skin=g.userData.skeleton?.palette||null;
 if(skin!==lastSkin){gl.uniform1i(uniforms.rigged,skin?1:0);if(skin)gl.uniformMatrix4fv(uniforms['joints[0]'],false,skin);lastSkin=skin}
 const batch=list[i],multi=used>16;
 // The baked plant geometry is immutable, even when its transforms sway.
 const m=batch.counts?batch:batch.immutable?(batch.mesh??=mesh(g)):mesh(g);
 gl.bindVertexArray(m.vao);
 if(multi!==wasMulti){gl.uniform1i(uniforms.instanced,multi?1:0);wasMulti=multi}
 if(multi){
  gl.bindBuffer(gl.ARRAY_BUFFER,inst);gl.bufferData(gl.ARRAY_BUFFER,mat,gl.STREAM_DRAW,0,used)
 }else gl.uniformMatrix4fv(uniforms.singleModel,false,mat,0,16);
 if(last!==info.source){bindMap(info.source);last=info.source}
 const kind=materials[info.source]||0,t=info.tint,shine=info.shine||0,cut=info.cut?1:0;
 if(globalThis.weatherManager){
  const flame=info.candle||0,cloth=info.windCloth?1:0;
  if(flame!==lastCandle){gl.uniform1f(uniforms.candle,flame);lastCandle=flame}
  if(cloth!==lastCloth){gl.uniform1f(uniforms.clothMotion,cloth);lastCloth=cloth}
 }
 if(t!==lastTint||actor!==lastActor||hurt!==lastHurt||kind!==lastKind){
  const k=actor?.974:kind===1||kind===2?1:.93;
  gl.uniform3f(uniforms.tint,(t>>16)/255*k*(1-darkness*(actor?.24:.45)+hurt*.92),(t>>8&255)/255*k*(1-darkness*(actor?.136:.29)),(t&255)/255*k*(1.02+darkness*(actor?.1:.013)));
  lastTint=t;lastHurt=hurt
 }
 if(shine!==lastShine){gl.uniform1f(uniforms.shininess,shine);lastShine=shine}
 if(actor!==lastActor){gl.uniform1f(uniforms.actor,actor);lastActor=actor}
 if(cut!==lastCut){gl.uniform1f(uniforms.cut,cut);lastCut=cut}
 if(kind!==lastKind){gl.uniform1f(uniforms.kind,kind);lastKind=kind}
 if(m.counts){
  if(typeof multiDraw?.multiDrawElementsWEBGL==='function')
   multiDraw.multiDrawElementsWEBGL(gl.TRIANGLES,m.counts,0,gl.UNSIGNED_SHORT,m.offsets,0,m.length);
  else for(let j=0;j<m.length;j++)gl.drawElements(gl.TRIANGLES,m.counts[j],gl.UNSIGNED_SHORT,m.offsets[j])
 }else if(multi)gl.drawElementsInstanced(gl.TRIANGLES,m.n,m.type,0,used/16);
 else gl.drawElements(gl.TRIANGLES,m.n,m.type,0);
 }
 }
 if(blending)gl.disable(gl.BLEND);
 trimMaps();
 gl.bindVertexArray(null);
 }
 screenCanvas.before(el);screenCanvas.style.background='transparent';
 gpu={begin,queue,plant,flush,fireSprite,flushFire,shimmer,el,gl,get textureBytes(){return residentBytes}};
 el.addEventListener('webglcontextlost',e=>{
  e.preventDefault();gpu=null;texs.clear();residentBytes=0;el.hidden=true;stillKey='';resizeGame()
 });
 el.addEventListener('webglcontextrestored',()=>{
  el.remove();initGPU();scale3=gpu?1:.63;resizeGame()
 },{once:true});
 }catch(e){console.warn('GPU unavailable; software mode',e)}
}
