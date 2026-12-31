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
  }else if(style.x==5.){
   // Each depth-tested ribbon carries a moving hot core and a thin, torn outer edge.
   float y=.5+.5*uv.y,t=style.y;
   float flow=y*9.-t*6.;
   float bend=.2*sin(flow+sin(t*3.))+.105*sin(flow*1.97+t*1.11)+.17;
   float x=uv.x-bend*y;
   float ripple=.095*sin(13.*x+flow*1.7)+.066*cos(25.*x+flow*2.6);
   float width=(.69+.16*sin(flow*1.11)+ripple)*pow(1.02-y,.74);
   float edge=abs(x)+.066*cos(16.*x+flow*1.88)*y;
   float core=1.-smoothstep(.0,max(.01,width),edge);
   a*=smoothstep(.012,.128,y)*(1.-smoothstep(.61,.99,y))*(1.-smoothstep(width*.34,width+.033,edge));
   float temp=clamp(.64*core+.66-y*1.19+ripple*.45,0.,1.);
   rgb=mix(vec3(1.,.108,.008),vec3(1.,.57,.052),smoothstep(.0,.63,temp));
   rgb=mix(rgb,vec3(1.,.98,.758),smoothstep(.65,1.,temp));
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
 layout(location=10) in vec3 dye;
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
 if(planted||cut>0.||clothMotion>0.||kind==31.){
  float gust=sin(time*2.47+p.x*.39-p.z*.28)+.41*cos(p.z*.71+time*4.18);
  float amount=clothMotion>0.?smoothstep(.45,2.,pos.y)*(.12+.054*cos(pos.x*3.)):min(.36,max(0.,pos.y)*.042);
  if(cut>.5&&cut<.9)amount=.072*(1.-uv.y);
  if(kind==31.)amount=.076*smoothstep(.0,.27,pos.y)*min(1.,length(model[1].xyz));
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
 // Non-painted meshes have the default (0,0,0) attribute.
 if(rigged)bounce*=1.+dye;
 }`;
 const fs=`#version 300 es
 precision highp float;
 uniform float tavern; uniform vec4 grotto,brands;uniform vec4 birdShadows[5]; uniform int birdCount;
 in vec3 bounce,craftNormal;
 uniform float aoStrength;
 uniform vec4 solar,windField,hearths[6];uniform vec4 shades[12],shadeAxes[12];uniform int shadeCount;uniform int hearthCount;uniform float clothMotion;uniform float wetness,candle;
 uniform vec3 sunColor;uniform float filmSet,strikeLight;uniform vec4 sceneLamp;uniform vec4 shadow0,shadow1,bearShadow;uniform sampler2D image,soil,leaf,rock,grass,oasisSand,highRoad,valleyTurf,valleyCliff,valleyShade,nightRoad,nightFlags,nightCliff,nightHeather; uniform vec3 tint,fog,eye; uniform float darkness,time,actor,cut,kind,mire;
 flat in float treeFade,lodBlend;
 in vec2 texUV;in float dist,light;in vec3 worldPos;out vec4 color;
 vec3 riverColor(float u){
  float x=worldPos.x,s=-worldPos.z;
  if(x>1610.&&x<2050.&&s>765.&&s<1040.){
   float shoal=smoothstep(.16,.52,abs(u));
   float flow=x-1.25*time+1.1*sin(.48*s+.11*x)+.6*sin(.85*x+.31*s);
   float chop=sin(3.6*flow+.5*s+cos(1.3*s))+.61*cos(6.8*flow-2.1*s-.8*time);
   float wake=sin(.62*x+1.7*s-.85*time+.8*chop);
   vec3 water=mix(vec3(.117,.311,.327),vec3(.393,.615,.583),.15+.61*shoal+.16*wake+.09*chop);
   return water+vec3(.25,.28,.31)*smoothstep(1.27,1.90,chop+.32*wake)+.056*sin(.16*x-s*.14);
  }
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
 if(kind>=21.&&kind<=27.){
  vec2 coord=texUV;
  if(kind==26.&&filmSet!=4.)coord.x+=.014*sin(.137*time);
  vec3 peak=texture(image,coord).rgb;
  if(kind<26.&&filmSet==4.)peak*=vec3(1.19,1.016,.86);
  color=kind==27.?vec4(1.,.79,.44,1.):vec4(peak+strikeLight*vec3(.28,.35,.46),1.);return;
 }
 // Ridge snow, exposure and rock come from the vertex climate weights.
 vec2 surfaceUV=texUV;
 if(kind==4.&&worldPos.x>2221.)surfaceUV.y-=time*.65625;
 // Reduce stretching on boulders and escarpments in local and imported meshes.
 if(kind==30.)surfaceUV=worldPos.xz*.234+vec2(.062,.212)*worldPos.y;
 vec4 sampled=kind==2.?vec4(0.,0.,0.,1.):texture(image,surfaceUV);vec3 c=sampled.rgb;
 // Indoor lighting is independent of the outdoor weather and shadow maps.
 if(tavern>.5){
  if(cut>0.&&(sampled.a<.5||(c.r+c.g+c.b>2.33&&min(c.r,min(c.g,c.b))>.604)))discard;
  vec3 p=worldPos;
  vec2 a=vec2(abs(p.x),p.z);
  vec3 b=vec3(a.x-1.46,p.y-1.59,a.y+2.73);
  vec3 q=vec3(a.x-3.94,p.y-1.85,abs(a.y-.43)-2.04);
  vec3 f=p-vec3(-7.05,.74,.62);
  float fire=(1.+.092*sin(time*8.)+.056*sin(time*13.))/(1.+dot(f,f)*.58);
  float candles=(1.+.037*sin(7.*time+p.x))*(1.69/(1.+dot(b,b)*.88)+1.37/(1.+dot(q,q)*.87));
  vec3 aperture=vec3(a.x-8.08,p.y-2.,abs(a.y+.49)-2.72);
  float windowLight=(p.x>0.?2.52:1.21)/(1.+dot(aperture,aperture)*.46);
  float glow=candles+2.5*fire;
  float normalLight=.81+.19*craftNormal.y+.13*abs(craftNormal.x);
  vec3 base=sampled.rgb*tint;
  vec3 illumination=vec3(.415,.38,.37)+vec3(.89,.554,.294)*glow+
    vec3(.793,.696,.56)*windowLight+vec3(.13,.15,.17)*actor;
  vec3 lit=base*normalLight*illumination+vec3(.052,.018,.005)*glow*glow;
  if(kind==32.)lit=base*(1.37+.072*sin(p.y*4.));
  if(kind==33.)lit=base*1.14;
  if(kind==34.)lit=tint*1.46;
  color=vec4(lit,1.);return;
 }
 if(kind==30.&&dist<130.){
  vec3 w=abs(craftNormal);w=w*w*w*w;w/=max(.0001,w.x+w.y+w.z);
  vec4 outcrop=texture(image,worldPos.zy*vec2(.242,-.316))*w.x+
    texture(image,worldPos.xz*.267)*w.y+texture(image,worldPos.xy*vec2(.242,-.316))*w.z;
  sampled=mix(sampled,outcrop,1.-smoothstep(80.,130.,dist));
  c=sampled.rgb;
  // Iron staining on fracture planes and lichen on damp upward shelves.
  vec3 beds=texture(rock,worldPos.xz*.089+worldPos.y*vec2(.028,-.141)).rgb;
  float green=smoothstep(.28,.85,craftNormal.y)*smoothstep(.36,.52,beds.g);
  float woods=smoothstep(155.,245.,-worldPos.z)*(1.-smoothstep(558.,710.,-worldPos.z));
  c=mix(c,c*vec3(.79,.96,.56),green*woods);
  c+=vec3(.13,.086,.035)*(beds.r-.37);
 }
 if(kind==4.&&worldPos.x>2221.&&sampled.a<.325)discard;
 bool seaSurface=(kind==3.&&worldPos.x< -230.)||(kind==1.&&abs(sampled.a*255.-4.)<.5);
 if(cut>0.&&(sampled.a<.5||(c.r+c.g+c.b>2.33&&min(c.r,min(c.g,c.b))>.604)))discard;
 // Meadow tip mipmaps average transparent black into their edge pixels.
 // Restore their leaf colour so thin, receding tufts do not leave dark rims.
 if(cut>1.5)c=min(vec3(.88,.9,.48),c/sampled.a);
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
 vec3 mud=texture(soil,tile).rgb,fol=kind==2.?vec3(0.):texture(leaf,tile).rgb,slate=texture(rock,tile).rgb,gr=texture(grass,tile).rgb;
 if(type==3.){
  float s=-worldPos.z;
  c=riverColor((worldPos.x-96.-18.*sin(s*.027)-8.*sin(s*.045))/12.);lgt=1.;
 }else c=type==2.?slate:mix(mix(gr*.87,fol,woods),mud,trail);
 if(hillside||type==1.){
  vec3 vein=texture(rock,strata).rgb;
  float mottling=texture(soil,tile*.167).r-.39;
  float grit=mud.r-.4;
  float exposed=clamp(stone+(.49*mottling+.24*grit)*stone*(1.-stone)*4.,0.,1.);
  vec3 bedrock=vec3(.12,.142,.162)+vein*.52+slate*.18;
  float drift=0.;
  if(worldPos.x<415.&&(worldPos.z< -636.||worldPos.z>46.)&&stone>.012){
   // Coarse bedding has a common dip through adjoining cliffs. The
   // smaller fractures use a second projection in the near pass below.
   vec3 n=abs(craftNormal);n*=n;n*=n;n/=max(.0001,dot(n,vec3(1.)));
   float seam=worldPos.y+.147*worldPos.x-.069*worldPos.z+2.6*mottling;
   float layer=sin(seam*1.14+.46*sin(seam*2.4));
   float fissure=smoothstep(.69,.98,layer)*(1.-smoothstep(.29,1.9,fwidth(seam)));
   float nearRock=1.-smoothstep(108.,340.,dist);
   vec3 grain=vein;
   if(dist<340.){
    vec3 p=vec3(worldPos.x*.064,-seam*.089,worldPos.z*.064);
    grain=mix(vein,texture(rock,p.zy).rgb*n.x+texture(rock,p.xz).rgb*n.y+texture(rock,p.xy).rgb*n.z,nearRock);
   }
   float ledge=smoothstep(.35,.86,craftNormal.y);
   vec3 face=mix(vec3(.218,.256,.302),vec3(.393,.389,.369),ledge);
   float warm=smoothstep(-.13,.16,mottling+.18*layer)*nearRock;
   bedrock=face+.86*(grain-vec3(.387,.4,.42))+.29*mottling+.17*(vein-.39)
     +warm*vec3(.074,.033,-.013)-.079*fissure;
   bedrock*=.88+.12*ledge+.22*solar.w*max(0.,dot(craftNormal,solar.xyz));
   drift=clamp((.38+ledge)*(.83*(grain.g-.4)+.14*fissure)+.11*craftNormal.z,-.31,.33)*nearRock;
  }
  c=mix(c,bedrock,exposed*(1.-trail*.8));
  float frost=clamp(cover+(mottling*.98+.36*grit)*cover*(1.-cover)*4.,0.,1.);
  frost=clamp(frost+drift*4.*frost*(1.-frost),0.,1.);
  vec3 firn=vec3(.77,.844,.905)+grit*.096+mottling*.074-vec3(.224,.231,.22)*trail;
  float basin=(1.-clamp(craftNormal.y,0.,1.))*stone;
  firn=mix(firn,vec3(.335,.546,.688)+.37*vein,basin*.74);
  c=mix(c,firn,frost);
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
  if(X>1360.&&X<2050.&&S>540.&&S<1040.){
   float w=smoothstep(0.,58.,min(min(X-1360.,2050.-X),min(S-540.,1040.-S)));
   float seam=worldPos.y+.092*X+.073*S+1.35*mottling+sin(.074*X+.047*S);
   float cleft=smoothstep(.51,.93,sin(1.31*seam+.52*sin(.4*seam)));
   float strata=.031*cos(.89*seam)-.086*cleft;
   float patchiness=.32*sin(.027*X+.061*S)+.21*cos(.058*X-.015*S)+mottling;
   vec3 grass=mix(vec3(.13,.249,.112),vec3(.485,.527,.219),smoothstep(-.7,.75,patchiness))+.32*(gr-.32)+.15*grit;
   vec3 rockface=vec3(.412,.393,.361)+strata+.32*mottling+.62*(vein-.39);
   c=mix(c,mix(mix(grass,rockface,exposed),firn,frost),w*(1.-.96*trail)*.84);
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
  if(X>2221.&&X<2860.&&S> -48.&&S<1040.){
   float edge=smoothstep(0.,38.,min(min(X-2221.,2860.-X),min(S+48.,1040.-S)));
   float field=sin(X*.066+S*.049)+.59*cos(S*.14-X*.037)+mottling*3.4;
   vec3 meadow=mix(vec3(.18,.313,.117),vec3(.493,.589,.226),smoothstep(-1.74,1.87,field))+.45*(gr-.34)+.21*grit;
   // Low-frequency swathes stay legible beyond the last individual blades.
   vec3 swath=texture(valleyTurf,mat2(.019,.009,-.009,.019)*worldPos.xz).rgb;
   meadow+=smoothstep(6.,34.,dist)*.47*(swath-vec3(.375,.475,.161));
   float contour=sin(1.34*worldPos.y+.41*sin(X*.43)+.66*sin(S*.36));
   vec3 chalk=vec3(.291,.32,.308)+.46*vein+.18*slate+.037*contour+.12*mottling;
   // World-space projection also covers the steep faces of the upper ravine.
   vec3 weights=pow(abs(craftNormal),vec3(4.));
   weights/=max(.0001,dot(weights,vec3(1.)));
   vec3 cliff=weights.x*texture(valleyCliff,worldPos.zy*.119).rgb+
              weights.y*texture(valleyCliff,worldPos.xz*.146).rgb+
              weights.z*texture(valleyCliff,worldPos.xy*.119).rgb;
   vec3 fine=texture(valleyTurf,worldPos.xz*.39).rgb;
   vec3 moss=texture(valleyTurf,mat2(.117,.053,-.053,.117)*worldPos.xz).rgb;
   meadow+=.88*(fine-vec3(.375,.475,.161))+.43*(moss-vec3(.375,.475,.161));
   chalk+=.79*(cliff-vec3(.585,.56,.51))+.117*(texture(valleyCliff,strata*.38).rgb-.5);
   float fault=sin(X*.143+S*.128+worldPos.y*.017)+.63*cos(X*.298-S*.27-worldPos.y*.073)+.43*sin(.73*X+.64*S+.094*worldPos.y);
   chalk+=smoothstep(24.,141.,dist)*(.093*fault-.076+.04*sin(.47*worldPos.y+.23*fault));
   float shelf=(1.-smoothstep(49.,139.,worldPos.y+10.*fault))*smoothstep(.07,.75,craftNormal.y);
   chalk=mix(chalk*vec3(.91,.98,1.04),meadow*vec3(.71,.84,.94),shelf*.68);
   float upland=smoothstep(147.,201.,worldPos.y+18.*mottling+field*4.);
   vec3 ridge=mix(chalk,vec3(.85,.91,.93)+grit*.13,upland*(.64+.36*frost));
   meadow=mix(meadow,vec3(.33,.355,.286)+slate*.19,1.-smoothstep(9.7,11.34,worldPos.y-.0045*(S-524.)+.32*grit));
   c=mix(c,mix(meadow,ridge,exposed),edge);
  }
  if(X>1180.&&X<2775.&&S>100.&&S<1660.){
   float track=texture(highRoad,(vec2(X,S)-vec2(1152.,96.))*1.25/2048.).r;
   float wear=smoothstep(.05,.92,track+clamp(.46*mottling+.23*grit,-.14,.14)*min(1.,track*6.));
   vec3 path=vec3(.584,.447,.301)+grit*.56+.39*mottling+.16*(slate-.35);
   if(X>1819.&&X<1890.&&S>266.&&S<511.){
    vec2 uv=vec2(X*1.34,S*2.13)+.07*grit;
    uv.x+=.48*mod(floor(uv.y),2.);
    vec2 edge=abs(fract(uv)-.5);
    float seam=smoothstep(.424,.496,max(edge.x,edge.y))*(1.-smoothstep(17.,45.,dist));
    path=mix(path,vec3(.505,.45,.38)+.4*(slate-.33)+.42*grit-.14*seam,smoothstep(309.,318.,S));
   }
   c=mix(c,path,wear);
  }
  if(X>2112.&&S>800.&&X<2860.&&S<2128.){
   float road=texture(nightRoad,(vec2(X,S)-vec2(2112.,800.))/vec2(768.,1344.)).r;
   float edge=smoothstep(0.,43.,min(min(X-2221.,2860.-X),min(S-1040.,2128.-S)));
   vec3 weights=pow(abs(craftNormal),vec3(4.));
   weights/=max(.0001,dot(weights,vec3(1.)));
   vec3 cliff=weights.x*texture(nightCliff,worldPos.zy*.145).rgb+weights.y*texture(nightCliff,worldPos.xz*.151).rgb+weights.z*texture(nightCliff,worldPos.xy*.145).rgb;
   vec2 groundUV=mat2(.303,.112,-.112,.303)*worldPos.xz;
   vec3 turf=texture(nightHeather,groundUV).rgb;
   vec3 moss=texture(nightHeather,worldPos.xz*.082).rgb;
   vec3 floor9=(turf*.78+.27*moss)*vec3(.61,.87,.81);
   floor9+=mottling*vec3(.041,.083,.059);
   vec3 crag=cliff*vec3(.72,.85,1.03)+.15*grit+.038*sin(1.52*worldPos.y+.3*X+S*.18);
   c=mix(c,mix(floor9,crag,max(exposed,1.-smoothstep(.5,.93,abs(craftNormal.y)))),edge);
   vec2 uv=worldPos.xz*.276+(.022*sin(worldPos.zx*.677)+.064*moss.rg);
   vec4 flags=texture(nightFlags,uv);
   vec3 pathStone=flags.rgb*vec3(.79,.86,.976)+.19*mottling;
   float grain=smoothstep(.22,.59,flags.a);
   vec3 facets=normalize(craftNormal+vec3(dFdx(flags.a)*.72,0.,dFdy(flags.a)*.72));
   vec3 viewDir=normalize(eye-worldPos);
   float sheen=.036+.26*pow(1.-abs(dot(facets,viewDir)),4.);
   pathStone+=grain*sheen*(fog*.68+vec3(.14,.32,.46)*pow(max(0.,dot(reflect(-viewDir,facets),solar.xyz)),19.));
   c=mix(c,pathStone,smoothstep(.04,.95,road+.24*(flags.a-.46))*smoothstep(0.,16.,min(X-2130.,S-810.)));

  }
  if(X>2221.&&X<2860.&&S> -48.&&S<1040.){
   c*=1.-texture(valleyShade,(vec2(X,S)-vec2(2220.,-48.))/vec2(640.,1088.)).r*(.41+.59*aoStrength);
  }
 }
 // Near-field geological detail, projected along the three world axes.
 // Reuse the soil slots, including the height stored in the alpha channel.
 if(dist<104.&&type!=3.&&!seaSurface){
  float face=clamp(max(stone,smoothstep(.14,.58,1.-abs(craftNormal.y)))+(type==2.?1.:0.),0.,1.);
  float arid=smoothstep(992.,1104.,-worldPos.z)*smoothstep(242.,367.,worldPos.x)*(1.-smoothstep(2172.,2240.,worldPos.x));
  float snow=hillside||type==1.?cover:0.;
  float green=(1.-trail)*(1.-arid)*(1.-face)*(1.-snow);
  float nearFade=1.-smoothstep(28.,104.,dist);
  vec2 uv=mat2(.419,.101,-.101,.419)*worldPos.xz;
  if(green>.2&&dist<32.)uv+=vec2(.012,-.007)*sin(time*1.8+worldPos.x*.85+.6*worldPos.z)*(1.-smoothstep(10.,32.,dist));
  vec4 grain=texture(grass,uv);
  float blades=(grain.a-.37);
  float strataHeight=0.;
  if(face>.015){
   vec3 axis=abs(craftNormal);axis*=axis;axis*=axis;
   axis/=max(.0001,dot(axis,vec3(1.)));
   vec4 facet=texture(rock,worldPos.zy*vec2(.179,-.216))*axis.x+
      texture(rock,worldPos.xz*.214)*axis.y+texture(rock,worldPos.xy*vec2(.179,-.216))*axis.z;
   strataHeight=facet.a-.49;
   c+=face*nearFade*(.58*strataHeight+.13*(facet.rgb-vec3(.39,.4,.42)))*(1.-snow*.86);
  }
  float dust=texture(soil,uv*.69).r-.38;
  float depth=mix(.07*dust,.45*blades,green)+.28*face*strataHeight;
  vec3 bump=dFdx(worldPos),rise=dFdy(worldPos);
  vec3 a=cross(rise,craftNormal),b=cross(craftNormal,bump);
  float det=dot(bump,a);
  vec3 slope=sign(det)*(.023*dFdx(depth)*a+.023*dFdy(depth)*b)/max(abs(det),.000002);
  vec3 lifted=craftNormal-clamp(slope,vec3(-.33),vec3(.33));
  lifted*=inversesqrt(max(.00001,dot(lifted,lifted)));
  float diffuse=max(dot(lifted,solar.xyz),0.)-max(dot(craftNormal,solar.xyz),0.);
  c+=nearFade*(green*.56*blades+(.18+.16*trail)*dust+.18*diffuse*solar.w);
 }
 // The coastal mask is baked into the ground map. Reconstruct the
 // shoreline between texels so even the low-angle view has no stair steps.
 if(type==2.&&worldPos.x< -210.&&worldPos.z<=48.&&worldPos.z> -649.
    &&(worldPos.x> -270.||abs(worldPos.z+108.)>70.)){
  vec2 grid=worldPos.xz*vec2(2.,-3.25)+vec2(1024.,546.);
  ivec2 p=ivec2(floor(grid));vec2 f=fract(grid);
  vec2 m=mix(mix(texelFetch(image,p,0).rg,texelFetch(image,p+ivec2(1,0),0).rg,f.x),
             mix(texelFetch(image,p+ivec2(0,1),0).rg,texelFetch(image,p+ivec2(1,1),0).rg,f.x),f.y);
  float bank=worldPos.y+2.2;
  float grit=texture(oasisSand,worldPos.zx/3.1).r-.945;
  float patchy=texture(soil,worldPos.xz*.047).r-.38;
  float edge=smoothstep(.01,.99,m.x+(patchy*.92+grit*.55)*4.*m.x*(1.-m.x));
  float dry=smoothstep(.38,.81,m.y+patchy*.14+grit*.17);
  vec3 sand=mix(vec3(.435,.35,.255),vec3(.808,.706,.539),dry)+grit*.74+patchy*.152;
  float line=.062+.032*sin(time*1.31+worldPos.z*.54)+.019*sin(worldPos.z*1.83-time)+.12*grit;
  sand=mix(sand,vec3(.335,.495,.477)+grit,.72*(1.-smoothstep(line-.03,line,bank)));
  sand+=vec3(.43,.445,.418)*(1.-smoothstep(.001,.021,abs(bank-line)))*clamp(.53+grit*5.+patchy,.0,1.);
  vec3 margin=mix(mix(gr*.87,fol,.84),slate,.28*edge);
  c=mix(mix(margin,sand,edge),slate, edge*smoothstep(2.2,5.4,bank)*smoothstep(.16,.53,1.-abs(craftNormal.y)));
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
  if(p.x> -385.&&p.y>=-48.&&p.y<649.&&dist<110.){
   float inlet=1.-smoothstep(86.,132.,abs(p.y-108.));
   float coast=mix(-335.+15.*sin(p.y*.019)+8.*sin(p.y*.047),-253.+1.5*sin((p.y-108.)*.056),inlet);
   float shallows=(1.-smoothstep(.0,6.,coast-p.x+.24*wave))*(1.-smoothstep(64.,110.,dist));
   c=mix(c,vec3(.262,.48,.47)+wave*.046,shallows*.85);
   float curl=sin((coast-p.x)*3.17+time*2.31+.72*ripple+wave*.27);
   float lace=texture(soil,p*.48+vec2(-.08*time,0.)).r;
   c=mix(c,vec3(.795,.87,.83),shallows*smoothstep(.85,1.36,curl+lace-.12)*(.32+.52*shallows));
  }
 }

 if(kind==6.&&dist<62.){
  float turf=1.-smoothstep(.47,.72,c.r);
  float grassHeight=texture(grass,mat2(.39,.114,-.114,.39)*worldPos.xz).a-.37;
  c+=mix(.21*(texture(soil,worldPos.zx*.33).r-.39),grassHeight*.69,turf)*(1.-smoothstep(16.,62.,dist));
 }
 if(kind==7.){
  // Project existing mipmapped detail across the crown and cliff-facing walls.
  // The irregular lighting stays anchored to the world while the camera pans.
  vec2 p=worldPos.xz*vec2(.063,.074)+worldPos.y*vec2(.043,-.086);
  float detail=texUV.x<.334?texture(leaf,p).g:texture(rock,p).r;
  c*=1.+clamp((detail-.36)*.91,-.24,.24)*(1.-smoothstep(420.,975.,dist));
 }
 c*=tint*(kind==10.?1.25:((seaSurface||kind==5.)?1.07:light));
 ${typeof gonioReflectionGLSL==='function'?gonioReflectionGLSL(-332,108,1.4,-2.2):''}
 if(kind!=10.)c*=bounce;
 // Screen-space height derivatives give a tangent-free bump gradient.
 // One RGBA lookup supplies albedo, relief and the local finish mask.
 if(kind>=11.){
  vec3 n=craftNormal;
  n*=inversesqrt(max(.00001,dot(n,n)));
  vec3 dp=dFdx(worldPos),dq=dFdy(worldPos),a=cross(dq,n),b=cross(n,dp);
  float det=dot(dp,a);
  vec3 grad=sign(det)*(dFdx(sampled.a)*a+dFdy(sampled.a)*b)/max(abs(det),.000001);
  float relief=(kind==30.?.061:kind==28.?.034:kind==29.?.012:kind==31.?.0008:kind==19.?.047:kind==20.?.019:kind==16.?.003:kind==14.?.027:kind==13.?.0021:.006)*(1.-smoothstep(8.,29.,dist));
  vec3 micro=n-clamp(relief*grad,vec3(-.34),vec3(.34));
  micro*=inversesqrt(max(.00001,dot(micro,micro)));
  float ndl=dot(micro,solar.xyz);
  float roughness=clamp((kind==15.?.67:kind==12.?.81:.90)+.23*(.5-sampled.a),.48,.98);
  float shine=max(0.,dot(reflect(normalize(worldPos-eye),micro),solar.xyz));
  c*=1.04+.52*solar.w*(max(0.,ndl)-max(0.,dot(n,solar.xyz)));
  c+=vec3(1.,.79,.48)*solar.w*max(0.,ndl)*(1.-roughness)*.39*pow(shine,mix(64.,12.,roughness));
  if(kind==19.&&worldPos.x>2221.&&worldPos.z> -1040.&&worldPos.y>38.){
   // Broken shale strata and darker seams follow the world, not repeated UVs.
   float fold=sin(dot(worldPos.xz,vec2(.084,.103)))+cos(.17*worldPos.z-.13*worldPos.x);
   float vein=sin(worldPos.y*.38+fold*1.3);
   float low=1.-smoothstep(62.,142.,worldPos.y+9.*fold);
   vec2 rockUV=vec2(.029*(worldPos.x+worldPos.z),.041*worldPos.y+.012*fold);
   vec3 grain=texture(valleyCliff,rockUV).rgb;
   c=mix(c,grain*tint*bounce*clamp(light,.42,1.1),smoothstep(29.,124.,dist)*.53);
   c*=vec3(.86,.96,1.055)*(.87+.11*fold+.048*vein+.12*max(0.,ndl));
   c*=mix(vec3(1.),vec3(.68,.81,.59),low*smoothstep(-.33,.55,n.y));
  }
  // The local varnish is a dielectric layer over pigmented grain or burnished metal.
  if(kind==16.||kind==17.){
   vec3 v=normalize(eye-worldPos),h=normalize(v+solar.xyz);
   if(dot(micro,v)<0.)micro=-micro;
   float nv=max(.005,dot(v,micro)),nl=max(0.,dot(micro,solar.xyz));
   float nh=clamp(dot(micro,h),0.,1.),vh=clamp(dot(v,h),0.,1.);
   float r=(kind==16.?.32+.08*(.5-sampled.a):.25)+.11*smoothstep(6.,27.,dist);
   float a=r*r,a2=a*a,k=.5*a,den=nh*nh*(a2-1.)+1.;
   float ggx=a2/(3.14159*den*den);
   float vis=.25/max(.0001,mix(nv,1.,k)*mix(nl,1.,k));
   float fresnel=.04+.96*pow(1.-vh,5.);
   vec3 ray=reflect(-v,micro);
   float sky=smoothstep(-.08,.38,ray.y+.032*sin(17.*ray.x));
   vec3 environment=mix(vec3(.18,.24,.11),fog+vec3(.11,.145,.18),sky)*(1.-.81*darkness);
   float coat=.04+.96*pow(max(0.,1.-nv),5.);
   float highlight=min(1.,ggx*vis*nl*fresnel*solar.w);
   c=mix(c,environment,coat*.86)+highlight*sunColor;
   if(kind==17.)c+=tint*(.22*sky+.23*pow(max(0.,dot(ray,solar.xyz)),16.))*solar.w;
  }
  if(kind==31.){
   float back=max(0.,-ndl);
   c*=.63+.55*smoothstep(.03,.82,1.-texUV.y);
   c+=sampled.rgb*tint*vec3(.52,.46,.19)*solar.w*back;
  }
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
 if(wetness>.025&&actor<.5&&(kind==1.||kind==2.||kind==0.)){
  float mud=kind==1.?sampled.r:0.;
  float slick=smoothstep(.45,.95,craftNormal.y);
  c*=1.-wetness*(.11+.13*mud);
  if(dist<48.&&slick>.01){
   vec3 eyeRay=normalize(worldPos-eye);
   float sheen=pow(1.-abs(eyeRay.y),4.);
   float puddle=smoothstep(.28,.74,texture(rock,worldPos.xz*.073).r+.28*mud);
   c+=wetness*sheen*puddle*slick*vec3(.18,.22,.28);
  }
 }
 if(actor>.5&&solar.y<.35&&solar.y>.04&&filmSet==0.){
  float edge=1.-abs(dot(normalize(eye-worldPos),craftNormal));
  c+=sunColor*solar.w*max(0.,dot(craftNormal,solar.xyz))*.54*edge*edge;
 }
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
 if(candle<0.)c=mix(c,tint*vec3(1.2,1.3,1.38),-candle);
 // Warm pools from the paired braziers and cool falloff above the galleries.
 if(kind==0. && abs(worldPos.x+332.)<25. && worldPos.z< -122. && worldPos.z> -149.5){
  vec3 hallPos=worldPos+vec3(228.,12.,41.);
  float s=-hallPos.z;
  float x=abs(hallPos.x+104.);
  vec3 q=vec3(x,hallPos.y,s);
  vec3 lamp=vec3(4.09,15.,s<89.?87.01:(s<96.?91.52:100.62));
  if(x>10.)lamp=vec3(21.87,hallPos.x< -104.?15.:12.6,s<96.?93.34:98.66);
  if(s<62.)lamp=vec3(5.95,s<47.?13.6:15.,s<47.?43.5:50.65);
  if(s>102.7){
   q.x=hallPos.x;
   lamp=vec3(hallPos.x< -116.?-120.4:(hallPos.x< -104.?-111.2:-96.36),17.4,107.1);
  }
  float d2=dot(q-lamp,q-lamp);
  float glow=(1.+.056*sin(time*8.+lamp.z)+.035*sin(time*19.))/(1.+.23*d2);
  if(s>89.&&hallPos.y<21.7)c*=vec3(.78,.77,.82);
  c+=glow*(vec3(.95,.41,.074)*c+vec3(.12,.037,.005));
 }
 if(actor<.5&&(kind==1.||kind==2.||kind==8.||filmSet>0.)&&craftNormal.y>.15){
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
 float haze=1.-exp(-max(0.,dist-mix(3.5,8.,actor))*(mix(.0018,.0024,actor)+darkness*.016));
 if(kind==1.||kind==2.||kind==6.){
  haze=1.-exp(-radius*(.00066+darkness*.0031));
  // Broken wisps below the snowline. Keep actors, the crown and the
  // nearby road clear even in the lowest visibility settings.
  if(worldPos.x<330.&&worldPos.z< -708.&&worldPos.z> -1320.&&radius>65.){
   float bank=sin(worldPos.z*.056+time*.081)+sin(worldPos.x*.083-time*.117);
   float envelope=1.-smoothstep(4.,21.,abs(worldPos.y-79.+4.1*bank));
   float cloud=smoothstep(-1.36,1.81,bank)*envelope*smoothstep(65.,234.,radius);
   haze=mix(haze,1.,cloud*.24);
   c*=1.-.085*cloud;
  }
  float fade=smoothstep(1070.,1490.,radius);
  if(kind==2.)opacity=1.-fade;
  else haze=mix(haze,1.,fade);
 }
 if(kind==7.){
  haze=mix(1.-exp(-radius*(.00051+darkness*.0032)),1.,smoothstep(1120.,1490.,radius));
 }
 // Keep the oasis skyline separate from the valley cutoff. Weather
 // extinction still applies below, including sandstorm whiteout.
 if(actor<.5&&(kind==0.||kind>=11.)&&worldPos.x>304.&&worldPos.x<944.&&worldPos.z< -1040.){
  haze=1.-exp(-radius*(.00132+darkness*.014));
  haze=mix(haze,1.,smoothstep(320.,420.,radius));
 }else if(kind==0.&&actor<.5)haze=mix(haze,1.,smoothstep(195.,330.,dist));
 if(seaSurface)haze=mix(clamp((radius*.49+darkness*46.)/256.,.056,.78),1.,smoothstep(280.,1180.,radius));
 if(mire>0.){
  float low=1.-smoothstep(4.5,8.5,worldPos.y);
  float veil=mire*(1.-exp(-max(0.,dist-4.8)*(.047+.028*low)));
  haze=mix(haze,1.,veil);
  if(kind==1.)c*=mix(vec3(1.),vec3(.54,.81,.65),mire);
 }
 // Give the valley floor, vegetation and rock the same depth response.
 // Fade across region boundaries and leave weather extinction to windField.
 float valleyAir=0.;
 if(eye.x>2180.&&eye.z> -1040.&&actor<.5&&filmSet==0.&&!seaSurface){
  float edge=min(min(eye.x-2180.,2896.-eye.x),min(eye.z+1040.,88.-eye.z));
  float inner=min(min(worldPos.x-2172.,2910.-worldPos.x),min(worldPos.z+1090.,96.-worldPos.z));
  valleyAir=smoothstep(0.,85.,edge)*smoothstep(0.,50.,inner);
  float depth=1.-exp(-max(0.,radius-4.)*(.00048+.0021*darkness));
  haze=mix(haze,mix(depth,1.,smoothstep(1070.,1490.,radius)),valleyAir);
 }
 // Cool, drifting fog collects below the palace causeway, leaving the skyline legible.
 float ravine=1.-smoothstep(61.,155.,length(worldPos.xz-vec2(1872.,-570.)));
 if(ravine>0.){
  float bank=sin(worldPos.x*.13+time*.29)+cos(worldPos.z*.21+time*.18)+.6*cos(worldPos.x*.32-worldPos.z*.18+time*.35);
  float mist=1.-smoothstep(26.,53.,worldPos.y+bank*2.3);
  vec3 palace=worldPos-vec3(1872.,52.,-592.);
  float gate=1.-smoothstep(2.44,2.69,abs(palace.x));
  float tunnel=gate*(1.-smoothstep(2.,5.,palace.z))*smoothstep(-11.,-6.,palace.z)*(1.-smoothstep(4.,6.7,palace.y));
  float eaves=1.-smoothstep(0.,1.78,abs(palace.y-19.85));
  float corner=exp(-abs(abs(palace.x)-7.55)*.83)*(1.-smoothstep(-3.,5.,palace.z));
  float rail=(1.-smoothstep(0.,.87,abs(abs(palace.x-10.)-2.09)))*step(18.,palace.z)*step(palace.z,82.)*(1.-smoothstep(.02,.85,palace.y));
  c*=1.-min(.73,tunnel*.64+eaves*.38+corner*.33+rail*.39);
  if(kind==0.&&actor<.5&&palace.y>12.)c*=vec3(.83,.91,1.04);
  haze=mix(haze,1.,ravine*mist*smoothstep(5.,32.,radius)*.67);
  c=mix(c,vec3(dot(c,vec3(.299,.587,.114))),.19*ravine);
 }
 float watch=1.-smoothstep(90.,176.,length(eye.xz-vec2(1872.,-570.)));
 haze=mix(haze,1.,watch*.94*smoothstep(79.,220.,radius));
 float hollow=1.-smoothstep(56.,176.,length(eye.xz-vec2(1220.,-512.)));
 if(hollow>0.)haze=mix(haze,1.,hollow*.39*smoothstep(28.,147.,radius));
 haze=1.-(1.-haze)*exp(-windField.w*max(0.,dist-1.8));
 if(sceneLamp.w!=0.){
  float spread=abs(sceneLamp.w);
  vec3 delta=worldPos-sceneLamp.xyz;
  float heat=(.88+.074*sin(time*12.)+.041*sin(time*23.))/(1.+dot(delta,delta)*spread);
  if(sceneLamp.w>0.){
   if(sceneLamp.w>4.){
    float facing=max(0.,dot(normalize(craftNormal),-delta/max(.01,length(delta))));
    heat*=.56+.83*facing;
    c*=vec3(.67,.64,.67)+heat*vec3(1.12,.57,.17);
   }else c*=vec3(.88,.81,.79)+heat*vec3(1.37,.68,.20);
   c+=heat*vec3(.17,.06,.009);
  }else{
   float air=smoothstep(7.,45.,dist);
   c*=mix(vec3(.9,.98,1.09),vec3(.79,.94,1.14),air);
   c+=heat*vec3(.34,.135,.037);
   c=mix(c,vec3(.56,.66,.73),air*(.29+.19*sin(worldPos.y*.85+time*.25)));
  }
  float focusLoss=smoothstep(4.,22.,dist);
  c=mix(c,texture(image,texUV,1.6).rgb*tint*light,.115*focusLoss);
  float noise=fract(52.982*fract(dot(floor(gl_FragCoord.xy)+floor(time*12.),vec2(.06711,.005838))));
  c=floor(c*96.+noise*1.55-.27)/96.;
 }
 if(filmSet==3.)c+=strikeLight*(.16+.46*max(.0,craftNormal.y-craftNormal.x*.32))*vec3(.64,.82,1.);
 if(filmSet==1.&&actor==0.){
  vec3 offset=vec3(abs(worldPos.x)-1.206,worldPos.y-2.213,worldPos.z+2.455);
  float warmth=(.92+.08*sin(9.*time))/(1.+2.84*dot(offset,offset));
  vec3 hearth=worldPos-vec3(-2.64,.66,-1.06);
  warmth+=.58*(.93+.07*sin(13.*time))/(1.+1.73*dot(hearth,hearth));
  c=c*(vec3(.73,.71,.75)+warmth*vec3(1.46,1.06,.45))+warmth*vec3(.22,.115,.03);
 }else if(filmSet==1.){
  c*=vec3(1.066,.975,.915)+.032*sin(time*9.15+worldPos.z);
 }else if(filmSet==5.){
  // The abandoned room has a single source of light through the casement.
  float z=worldPos.z+3.;
  float dx=worldPos.x+.23*z,dy=worldPos.y-1.96+.39*z;
  float shaft=1./(1.+.88*dx*dx+.68*dy*dy+.095*z*z);
  float luma=dot(c,vec3(.28,.57,.15));
  if(actor<.5){
   c=mix(c,vec3(luma),.48)*vec3(.79,.91,1.04);
   c+=vec3(.034,.046,.057)+shaft*vec3(.104,.133,.154);
  }else c=c*vec3(.9,.96,1.04)+shaft*vec3(.047,.063,.081);
  haze=0.;
 }else if(filmSet==6.){
  vec3 p=vec3(abs(worldPos.x)-4.83,worldPos.y-.76,worldPos.z+1.7);
  float fire=(1.+.071*sin(time*12.))/(1.+.44*dot(p,p));
  float shaft=exp(-.09*dot(worldPos.xz,worldPos.xz));
  c=c*vec3(.48,.61,.77)+vec3(.029,.046,.069);
  c+=fire*vec3(.53,.186,.045)+shaft*(.059+.081*actor)*vec3(.81,.88,.94)+c*actor*shaft*.45;
  c=mix(c,vec3(.062,.11,.154),clamp((dist-8.)*.023,0.,.82));haze=0.;
 }else if(filmSet>=2.){
  vec3 mist=filmSet==4.?vec3(.94,.762,.6):filmSet==3.?vec3(.42,.51,.6):vec3(.44,.55,.59);
  c*=filmSet==4.?vec3(1.18,1.007,.851):vec3(.74,.89,.95);
  if(filmSet==2.)c+=vec3(.52,.142,.026)*(.94+.06*sin(time*14.))/(1.+.81*dot(worldPos,worldPos));
  c=mix(c,mist,clamp((dist-4.5)*(filmSet==2.?.029:.017),0.,.85));haze=0.;
 }
 vec3 air=fog*mix(vec3(1.),vec3(.80,.94,1.07),valleyAir*(1.-darkness)*.76);
 if(eye.x>2221.&&eye.z< -1040.&&filmSet==0.){
  float edge=smoothstep(0.,62.,min(eye.x-2221.,-eye.z-1040.));
  float smoke=sin(time*.29+.2*worldPos.x+.086*worldPos.z)+cos(.28*worldPos.z+time*.17);
  float ground=1.-smoothstep(-.31,2.7,worldPos.y-eye.y+.64*smoke);
  float low=ground*smoothstep(4.,32.,radius);
  float veil=1.-smoothstep(10.,76.,min(length(eye.xz-vec2(2520.,-1808.)),length(eye.xz-vec2(2684.,-1740.))));
  float depth=1.-exp(-max(0.,radius-3.)*(.0078+.012*low+.005*veil));
  haze=mix(haze,depth,edge);
  if(kind==2.)opacity*=1.-edge*.985*smoothstep(102.,510.,radius)*smoothstep(.025,.18,(worldPos.y-eye.y)/max(radius,1.));
  air=mix(air,vec3(.402,.564,.739),edge*low*.54);
  air=mix(air,vec3(.045,.53,.484),veil*edge*.89);
  c*=mix(vec3(1.),mix(vec3(.76,.9,1.055),vec3(.37,1.19,1.089),veil),edge*(1.-.64*actor)*(1.-candle));
  c+=edge*veil*vec3(.0,.109,.086)*max(0.,dot(craftNormal,solar.xyz));
 }
 if(eye.x<115.&&eye.z< -780.&&filmSet==0.){
  float pass=1.-smoothstep(95.,172.,length((eye.xz-vec2(-65.,-939.))*vec2(1.,1.22)));
  float rise=worldPos.y-eye.y;
  float low=1.-smoothstep(1.,17.,rise+sin(.23*worldPos.x+time*.25)*1.94);
  float fogRate=.0021+.0024*low+.46*windField.w;
  haze=mix(haze,1.-exp(-max(0.,radius-4.)*fogRate),pass);
  c*=mix(vec3(1.),vec3(.51,.76,.904),pass*(1.-.74*actor)*(.81-.29*darkness));
  if(kind==2.)opacity*=1.-pass*.72*smoothstep(230.,621.,radius)*smoothstep(.04,.19,rise/max(1.,radius));
 }
 // In the karst, occlusion is local. Daylight only reaches the two portals and sinkholes.
 vec3 finalRGB=mix(clamp(c,0.,1.),air,haze);
 if(grotto.x>.001&&filmSet==0.){
  vec2 xy=worldPos.xz*vec2(1.,-1.);
  vec2 origin=eye.xz*vec2(1.,-1.);
  float ingress=smoothstep(411.,418.,xy.y)*(1.-smoothstep(442.,449.,xy.y));
  float interior=max(ingress,smoothstep(159.,166.,xy.x));
  float fadeIn=max(interior,.28)*(1.-smoothstep(49.,94.,dist)*(1.-interior));
  vec2 lumen=xy.y<414.&&xy.x<198.?vec2(181.,402.):origin.x>239.?vec2(252.,449.):origin.x>207.?vec2(225.,origin.y<413.?396.:467.):
   origin.y>452.?vec2(191.,474.):vec2(189.,432.);
  float below=worldPos.y-15.;
  vec2 offset=xy-lumen-vec2(.32,.09)*below;
  float shaft=exp(-dot(offset,offset)*.039);
  float rift=exp(-abs(offset.x*.4+offset.y+sin(.48*offset.x))*1.45)*shaft;
  float diffuse=exp(-dot(offset,offset)*.005);
  float black=smoothstep(204.,220.,xy.x)*(1.-smoothstep(231.,243.,xy.x))*(1.-smoothstep(1.,16.,abs(xy.y-430.)));
  vec3 teal=mix(vec3(.46,.89,.83),vec3(.53,.69,.96),smoothstep(231.,245.,xy.x));
  vec3 N=normalize(craftNormal+vec3(.00001)),ray=normalize(eye-worldPos);
  vec3 L=normalize(vec3(lumen.x+5.,36.,-lumen.y)-worldPos);
  float side=.16+.84*abs(dot(N,L));
  float brand=grotto.z/(1.+dot(xy-brands.xy,xy-brands.xy)*.43)+.81*grotto.w/(1.+dot(xy-brands.zw,xy-brands.zw)*.5);
  brand*=1.-smoothstep(1.3,5.5,abs(worldPos.y-eye.y));
  float slick=pow(abs(dot(N,normalize(L+ray))),24.)*(.24+sampled.a*.22);
  float dusk=(1.-.82*black)*grotto.y;
  vec3 pigment=kind==1.?mix(vec3(dot(c,vec3(.33))),c,.23):c;
  if(kind==1.)pigment=mix(pigment,texture(rock,xy*.23).rgb,.68);
  vec3 local=pigment*(vec3(.27,.31,.32)*dusk+actor*.37+teal*side*(.56*diffuse+shaft*.95)+vec3(1.52,.69,.26)*brand);
  if(xy.y<417.&&abs(xy.x-181.)<16.){
   vec2 lamp=vec2(abs(xy.x-181.)-8.,min(abs(xy.y-397.),abs(xy.y-390.)));
   float glow=(.94+.06*sin(time*5.3+xy.x))/(1.+.26*dot(lamp,lamp)+.31*pow(abs(below-2.3),2.));
   local+=(xy.x>181.?vec3(1.65,.69,.18):vec3(.22,1.28,1.4))*glow*(.06+pigment);
   if(kind==0.&&tint.r>.99&&tint.g>.62&&tint.b<.39)local+=tint*.88;
  }
  local+=teal*(.15+diffuse)*slick*(1.-actor);
  if(kind==30.)local+=vec3(.026,.084,.061)*max(0.,N.y)*diffuse;
  if(kind==0.&&tint.g>.93&&tint.b>.75&&tint.r<.59)local+=tint*.62;
  if(kind==3.||kind==4.){
   float wave=sin(xy.y*12.+time*2.+sin(xy.x*4.9+time))+sin(xy.x*3.6+xy.y*29.-time*1.3);
   float glitter=smoothstep(1.,1.94,wave);
   if(kind==3.)local=teal*(.073+.12*diffuse+glitter*.19+.025*wave)+teal*shaft*(.28+.08*wave)+vec3(1.,.54,.16)*brand*(.14+glitter*.74);
   else local=teal*(.29+.21*diffuse+.084*sin(texUV.x*105.+sin(time*3.+texUV.y*24.))+.13*wave);
  }
  // Integrate a tilted light shaft up to the first visible surface.
  vec2 start=origin-lumen-vec2(.32,.09)*(eye.y-15.),path=offset-start;
  float l2=max(dot(path,path),.001),t=clamp(-dot(start,path)/l2,0.,1.);
  vec2 nearest=start+path*t;
  float width=dot(nearest,nearest);
  float beam=exp(-width*.119)*smoothstep(0.,6.,t*dist)*smoothstep(0.,5.,(1.-t)*dist+2.);
  float veil=(1.-exp(-.018*max(dist-4.,0.)))*dusk;
  local=mix(local,teal*(.135+.27*diffuse+.047*sin(.66*xy.x+time*.17)*sin(.38*xy.y)),veil);
  float lowMist=1.-smoothstep(.0,2.9,abs(below-.65+.42*sin(xy.x*.42+time*.3)+.23*sin(xy.y*.77+time*.24)));
  local+=teal*.086*lowMist*veil;
  local+=teal*beam*(.24+.026*max(0.,below))*(.85+.15*cos(3.*nearest.y));
  local+=vec3(.74,1.,.94)*(shaft*.85+rift*2.2)*smoothstep(7.,16.,below);
  if(actor<.5&&kind==1.){
   float ghost=length((xy-vec2(225.+2.2*sin(time*.36),429.+sin(time*.51)))*vec2(.93,2.8));
   local*=.48+.52*smoothstep(.18,1.,ghost);
  }
  finalRGB=mix(finalRGB,local,grotto.x*fadeIn);
 }
 color=vec4(finalRGB,opacity);
 }`;
 const p=program(vs,fs),sky=program(`#version 300 es
 out vec2 uv;void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=q;gl_Position=vec4(q*2.-1.,1.,1.);}`,`#version 300 es
 precision highp float;in vec2 uv;uniform vec3 fog;uniform float darkness,time,horizon,yaw,focal,moon,mire,meteorScale,aurora;
 uniform vec3 zenith,skyEdge,keyTint;uniform float cloudCover;
 uniform sampler2D bankMap,forkMap;
 uniform vec3 tempest;uniform vec2 winterCourt;uniform float aspect;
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
 // Cylindrical projection anchored to the world, independent of screen aspect.
 if(tempest.x>0.||winterCourt.x>0.){
  float az=atan((uv.x-.5)/focal)+yaw;
  float alt=atan((uv.y-.5-.5*horizon)*aspect/focal*cos(az-yaw));
  float h=clamp(alt/.525,0.,1.);
  float u=az*.477464829+.55;
  vec3 drift=textureLod(bankMap,vec2(fract(u+time*.002),.998-h*.992),0.).rgb;
  if(tempest.x>0.){
   vec3 deck=textureLod(bankMap,vec2(fract(az*.477464829+.31+time*.00063),.998-h*.993),0.).rgb;
   vec3 shroud=mix(deck,drift,.117+.1*(1.-h));
   shroud*=vec3(.91,.92,1.)*(1.-darkness*.53);
   shroud=mix(shroud,zenith,smoothstep(.88,1.15,alt/.525));
   // Cratered disc shines through the thinner moving veils.
   vec2 coord=vec2(atan(sin(az+.32),cos(az+.32))*.96,alt-.27)/.028;
   float d=length(coord);
   if(d<4.){
    vec3 air=vec3(.61,.81,.98);
    float m=textureLod(bankMap,vec2(.59,.39)+coord*.18,0.).g;
    float e=textureLod(bankMap,vec2(.34,.43)+coord*.35,0.).r;
    shroud+=air*(.27*exp(-d*.84)+.075*exp(-abs(d-1.)*4.));
    vec3 pearl=mix(vec3(.43,.62,.72),vec3(1.,.98,.82),clamp(.27+1.57*m+.79*e,0.,1.));
    shroud=mix(shroud,pearl,(.58-.39*drift.g)*(1.-smoothstep(.973,1.02,d)));
   }
   if(tempest.y>.01){
    float t=fract((az-tempest.z)*.7957747+.5)-.5;
    float bend=sin(tempest.z*7.);
    vec2 q=vec2(.5+t*(bend<0.?-2.5:2.5)+bend*.19*(h-.5),1.-h);
    vec4 discharge=texture(forkMap,clamp(q,0.,1.));
    float flare=exp(-17.*t*t-3.*(h-.54)*(h-.54));
    shroud+=tempest.y*(discharge.rgb*discharge.a*2.38+flare*vec3(.26,.31,.54));
   }
   c=mix(c,mix(fog,shroud,smoothstep(-.003,.121,alt)),tempest.x);
  }
  if(winterCourt.x>0.){
   float sunset=winterCourt.y,around=cos(az+.34);
   float rose=exp(-10.*(1.-around)-39.*(alt-.115)*(alt-.115));
   vec3 glow=vec3(.075,.215,.301)+drift*vec3(.32,.41,.48);
   glow+=sunset*rose*(.72+drift.r)*vec3(.98,.237,.225);
   glow=mix(fog,glow,smoothstep(-.044,.12,alt));
   c=mix(c,glow,winterCourt.x*(.35+.65*sunset));
  }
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
 const u=(name)=>gl.getUniformLocation(p,name), uniforms=Object.fromEntries(['tavern','grotto','brands','strikeLight','filmSet','sceneLamp','aoStrength','shadeCount','shades[0]','shadeAxes[0]','solar','sunColor','upperSky','lowerSky','windField','clothMotion','wetness','hearths[0]','hearthCount','candle','singleModel','instanced','heightMap','oasisSand','highRoad','planted','mire','rigged','joints[0]','shadow0','shadow1','bearShadow','birdShadows[0]','birdCount','eye','basis','proj','horizon','shininess','actor','cut','kind','image','soil','leaf','rock','grass','tint','fog','darkness','time'].map(k=>[k,u(k)]));
 const su=Object.fromEntries(['tempest','aspect','winterCourt','bankMap','forkMap','zenith','skyEdge','keyTint','cloudCover','aurora','mire','fog','darkness','time','horizon','yaw','disc','focal','moon','meteor[0]','meteor[1]','meteor[2]','meteorScale','intensity'].map(k=>[k,gl.getUniformLocation(sky,k)]));
 const heights=gl.createTexture();gl.activeTexture(gl.TEXTURE5);
 gl.bindTexture(gl.TEXTURE_2D,heights);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,615,891,0,gl.RED,gl.FLOAT,rootHeights);
 for(const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,filter,gl.NEAREST);
 gl.useProgram(p);gl.uniform1i(uniforms.heightMap,5);gl.uniform1i(uniforms.oasisSand,6);
 gl.activeTexture(gl.TEXTURE7);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 const roads=typeof highroad!=='undefined'?highroad.mask:null,side=roads?2048:1;
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,side,side,0,gl.RED,gl.UNSIGNED_BYTE,roads||new Uint8Array(1));
 for(const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,filter,gl.LINEAR);
 gl.activeTexture(gl.TEXTURE0+11);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 const emeraldShade=typeof emerald==='undefined'?null:emerald.shade;
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,emeraldShade?1280:1,emeraldShade?2176:1,0,gl.RED,gl.UNSIGNED_BYTE,emeraldShade||new Uint8Array(1));
 for(const f of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,f,gl.LINEAR);
 gl.uniform1i(u('valleyShade'),11);
 gl.activeTexture(gl.TEXTURE0+12);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 const blackRoad=typeof blackthorn!=='undefined'?blackthorn.mask:null;
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,blackRoad?768:1,blackRoad?1344:1,0,gl.RED,gl.UNSIGNED_BYTE,blackRoad||new Uint8Array(1));
 for(const f of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,f,gl.LINEAR);
 gl.uniform1i(u('nightRoad'),12);
 gl.uniform1i(u('nightFlags'),13);gl.uniform1i(u('nightCliff'),14);gl.uniform1i(u('nightHeather'),15);
 gl.uniform1i(u('valleyTurf'),9);gl.uniform1i(u('valleyCliff'),10);
 gl.uniform1i(uniforms.highRoad,7);gl.activeTexture(gl.TEXTURE0);
 const texs=new Map(), cache=new WeakMap(), batches=[], ridges=[], records=new WeakMap(), inst=gl.createBuffer();
 // Keep attribute locations valid even if the first frame has no repeated meshes.
 gl.bindBuffer(gl.ARRAY_BUFFER,inst);
 gl.bufferData(gl.ARRAY_BUFFER,64,gl.STREAM_DRAW);
 let serial=0;
 const materials={innGlass:32,innFloor:33,rubbleWall:28,oakRelief:29,quarry:30,bladeBed:31,gonioAshlar:28,petraStone:28,ground:1,mountain:2,ocean:3,falling:4,torrent:4,mire:5,atoll0:6,atoll1:6,atoll2:6,vista:7,polarWater:8,current:9,solar:10,
  oasisPlaster:11,oasisWood:12,oasisCloth:13,oasisSand:14,oasisClay:15,valleyOak:18,valleyStone:19,valleyRock:19,nightWall:19,nightCliff:19,nightFlags:19,nightHeather:20,meadow4:20};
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
 if(g.attributes.dye){
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,g.attributes.dye.array,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(10);gl.vertexAttribPointer(10,3,gl.FLOAT,false,0,0)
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
 // Sky and terrain use the same three units on WebGL2 devices.
 let specialSky=false;
 function bindTrio(a,b,c){
  gl.activeTexture(gl.TEXTURE0+13);bindMap(a);
  gl.activeTexture(gl.TEXTURE0+14);bindMap(b);
  gl.activeTexture(gl.TEXTURE0+15);bindMap(c);gl.activeTexture(gl.TEXTURE0)
 }
 function begin(yaw){
 if(el.width!==W)el.width=W;
 if(el.height!==H)el.height=H;
 gl.viewport(0,0,W,H);cursor=0;batches.length=0;ridges.length=0;serial++;ctx.clearRect(0,0,W,H);
 fog[0]=(cam.fog&255)/255;fog[1]=(cam.fog>>8&255)/255;fog[2]=(cam.fog>>16&255)/255;
 gl.clearColor(fog[0],fog[1],fog[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.useProgram(sky);gl.uniform3fv(su.fog,fog);gl.uniform1f(su.darkness,darkness);gl.uniform1f(su.mire,mireMix);gl.uniform1f(su.time,now);gl.uniform1f(su.aurora,auroraStrength());gl.uniform1f(su.horizon,1-2*cam.hz/H);gl.uniform1f(su.yaw,yaw);
 if(globalThis.weatherManager){
  const c=weatherManager.sky;
  gl.uniform3fv(su.zenith,c,9,3);gl.uniform3fv(su.skyEdge,c,12,3);
  gl.uniform3fv(su.keyTint,c,0,3);gl.uniform1f(su.cloudCover,weatherManager.cloud);
  if(typeof kingPalace!=='undefined'&&viewX>1680&&viewX<2070){
   const k=kingPalace.weather(viewX,viewS);
   if(k>0){
    const channel=(i,j,v)=>c[i+j]*(1-k)+fog[j]*k*v;
    gl.uniform3f(su.zenith,channel(9,0,.77),channel(9,1,.79),channel(9,2,.82));
    gl.uniform3f(su.skyEdge,channel(12,0,1.03),channel(12,1,1.02),channel(12,2,1.01));
    gl.uniform1f(su.cloudCover,Math.max(.94*k,weatherManager.cloud))
   }
  }
 }
 const sequence=mode==='story'?globalThis.guardianChapter?.cueIndex:null;
 if(sequence!=null&&(sequence<=41||sequence>=165&&sequence<=176)){
  gl.uniform3f(su.zenith,.25,.53,.74);gl.uniform3f(su.skyEdge,.91,.84,.77);
  gl.uniform1f(su.cloudCover,.54)
 }
 const env=globalThis.weatherManager,amount=env?.weights?.[9]||0;
 const crown=typeof blackthorn==='undefined'?0:blackthorn.crownMix(viewX,viewS);
 specialSky=!!((amount>0||crown>0)&&textures.forks);
 gl.uniform3f(su.tempest,specialSky?amount:0,env?.bolt||0,env?.fork||0);
 gl.uniform1f(su.aspect,H/W);
 gl.uniform2f(su.winterCourt,specialSky?crown:0,env?Math.max(0,1-Math.abs(env.time.timeOfDay-18.85)/2.1):0);
 gl.uniform1i(su.bankMap,14);gl.uniform1i(su.forkMap,15);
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
 let terrainPage,buildingPage,ridgePage;
 function groundRange(g,info,building=false,ridge=false){
  let page=ridge?ridgePage:building?buildingPage:terrainPage;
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
   if(ridge)ridgePage=page;else if(building)buildingPage=page;else terrainPage=page;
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
  // Keep the mountain pass separate. These tiles share boundaries and
  // never overlap, but the sky must still render before any of them.
  const b=range.page;
  if(b.frame!==serial){b.frame=serial;b.length=0;(ridge?ridges:batches).push(b)}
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
  if((info.source==='ground'||info.source==='mountain')&&o.name==='Terrain'&&!stageFade&&!actor&&!hurt)
   return groundRange(g,info,false,info.source==='mountain');
  if(o.userData.staticArchitecture&&!stageFade&&!actor&&!hurt&&!o.userData.blend&&
     !o.userData.planted&&!g.userData.skeleton&&info.source!=='mountain'&&
     g.attributes.position.count<=65535&&g.index.count<=393210){
   // Building pages are world-space. Animated cloth and cutout leaves
   // can sway beyond the rigid bounds.
   if(!info.cut&&!info.windCloth&&o.userData.cullRigid&&outsideView(g))return;
   return groundRange(g,info,true)
  }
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
 function plant(model,matrix,blend,outer=false){
  let parts=groves.get(model);
  if(!parts){
   parts=model.children.map(o=>({batch:record(o.geometry,false,0),info:o.userData.ink,mesh:o}));
   for(const part of parts)part.batch.immutable=true;
   groves.set(model,parts)
  }
  for(let i=0;i<parts.length;i++){
   const part=parts[i];
   const batch=outer?(part.outer??={g:part.mesh.geometry,actor:0,hurt:0,mat:new Float32Array(16),immutable:true}):part.batch;
   append(batch,part.info,!outer&&!!part.mesh.userData.planted,matrix,stageFade||blend||0)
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
 const shot=mode==='story'&&globalThis.guardianChapter?.cueIndex;
 gl.uniform1f(uniforms.tavern,cam?.pub?1:0);
 gl.uniform1f(uniforms.strikeLight,typeof guardianFilm!=='undefined'&&mode==='story'?guardianFilm.flash:0);
 gl.uniform1f(uniforms.filmSet,typeof guardianFilm!=='undefined'&&mode==='story'?guardianFilm.stage:0);
 if(typeof shot!=='number'||!opts.cinema||shot>=37&&shot<=41||shot>=42&&shot<=46)gl.uniform4f(uniforms.sceneLamp,0,0,0,0);
 else if(shot===-1||shot===41)gl.uniform4f(uniforms.sceneLamp,0,.34,0,5.2);
 else if(shot>=15&&shot<=40||shot>=170&&shot<=173)gl.uniform4f(uniforms.sceneLamp,-1.74,1.18,.53,.46);
 else if(shot>=131&&shot<=150)gl.uniform4f(uniforms.sceneLamp,-.46,1.78,-2.55,.7);
 else if(shot>=1&&shot<=3)gl.uniform4f(uniforms.sceneLamp,0,.43,0,-.75);
 else gl.uniform4f(uniforms.sceneLamp,-2.52,1.96,-1.04,-.62);
 const shadeLevel=typeof sceneBudget==='function'?sceneBudget('shading'):2;
 gl.uniform1f(uniforms.aoStrength,typeof opts!=='undefined'&&opts.ao===false?0:[.28,.72,1,1.16][shadeLevel]);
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
  const subject=mode==='story'&&typeof guardianFilm!=='undefined'&&guardianFilm.contact(idx);
  if(subject){
   gl.uniform4f(uniforms[shadowNames[idx]],subject.x,subject.y,-subject.s,1);continue
  }
  const a=mode==='play'?(idx?(concert?.archer||saba):player):typeof descent!=='undefined'&&descent?(idx?(player.mounted?null:horseState):player):null;
  const grounded=a&&a.root?.visible!==false&&!a.eagle&&!a.roof&&!a.traverse&&!a.swimming&&!a.dive;
  gl.uniform4f(uniforms[shadowNames[idx]],a?.x||0,grounded?floorLevel(a.x,a.s):0,-(a?.s||0),grounded?1:0)
 }if(typeof caverns!=="undefined")caverns.uniforms(gl,uniforms);gl.uniform3f(uniforms.eye,viewX,cam.y,-viewS);gl.uniform2f(uniforms.basis,U,V);gl.uniform2f(uniforms.proj,2*F/W,2*F/H);gl.uniform1f(uniforms.horizon,1-2*cam.hz/H);gl.uniform3fv(uniforms.fog,fog);gl.uniform1f(uniforms.darkness,darkness);gl.uniform1f(uniforms.mire,mireMix);gl.uniform1f(uniforms.time,now);
 if(globalThis.weatherManager){
  const w=weatherManager,c=w.sky,l=w.light,dir=w.windDirection;
  gl.uniform4f(uniforms.solar,l[0],l[1],l[2],w.keyPower);
  gl.uniform4f(uniforms.windField,dir.x*w.windStrength,-dir.s*w.windStrength,w.heat,roomMix?0:w.fogDensity);
  gl.uniform3fv(uniforms.sunColor,c,0,3);gl.uniform3fv(uniforms.upperSky,c,3,3);gl.uniform3fv(uniforms.lowerSky,c,6,3);
  const sc=shadeLevel?Math.min([0,6,12,12][shadeLevel],canopyShadows(viewX,viewS)):0;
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
  gl.activeTexture(gl.TEXTURE0+9);bindMap(textures.meadow4?'meadow4':'grass',true);
  gl.activeTexture(gl.TEXTURE0+10);bindMap(textures.valleyRock?'valleyRock':'slate',true);
  gl.activeTexture(gl.TEXTURE0);landBound=true
 }
 const nightLands=viewX>1670&&viewS>440&&!!textures.nightFlags;
 if(nightLands)bindTrio('nightFlags','nightCliff','nightHeather');
 let last='',lastSkin=null;gl.uniform1i(uniforms.rigged,0);
 let blending=false,wasMulti=null,lastPlanted=null,lastActor=-1,lastCut=-1,lastShine=-1,lastKind=-1,lastTint=-1,lastHurt=-1;
 // Resolve opaque depth first. The sky shader can then skip hidden
 // fragments. Translucent mountains still blend over the finished sky.
 for(let pass=0;pass<2;pass++){
 const list=pass?ridges:batches;
 if(pass){
  if(typeof caverns!=='undefined'&&caverns.deep())break;
  if(specialSky){
   gl.activeTexture(gl.TEXTURE0+14);bindMap('storm-drift');
   gl.activeTexture(gl.TEXTURE0+15);bindMap('forks');gl.activeTexture(gl.TEXTURE0)
  }
  gl.useProgram(sky);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
  if(specialSky&&nightLands&&ridges.length)bindTrio('nightFlags','nightCliff','nightHeather');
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
 const kind=info.pubFlame?34:info.alpine?20+info.alpine:info.coat?15+info.coat:materials[info.source]||0,t=info.tint,shine=info.shine||0,cut=info.source==='meadowTips'?2:info.crop?.75:info.cut?1:0;
 if(globalThis.weatherManager){
  const flame=info.spirit?-.81:info.candle||0,cloth=info.windCloth?1:0;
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
 // Single pass over scene colour only. Texture units 0–7 belong to the
 // material renderer. Preserve depth for fire and other later effects.
 let blur=null,blurUnavailable=false;
 function releaseBlur(){
  if(!blur)return;
  gl.deleteTexture(blur.tex);gl.deleteProgram(blur.p);blur=null
 }
 function motionBlur(m){
  if(blurUnavailable)return;
  try{
   if(!blur){
    const bp=program(`#version 300 es
    void main(){
     vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
     gl_Position=vec4(v*2.-1.,0.,1.);
    }`,`#version 300 es
    precision highp float;
    uniform sampler2D scene;
    uniform vec4 lens, motion;
    uniform float radius;
    uniform int taps;
    out vec4 result;
    void main(){
     vec2 uv=gl_FragCoord.xy/lens.xy;
     vec2 p=gl_FragCoord.xy-vec2(.5*lens.x,lens.y-lens.z);
     vec2 velocity=motion.xy+p*(motion.z-motion.w*p.x/lens.w);
     // Keep the reticle, hero and nearby action legible during turns.
     float edge=smoothstep(.07,.55,length((uv-vec2(.5,.45))*vec2(1.4,1.)));
     vec2 extent=velocity*min(1.,radius/max(.01,length(velocity)))*mix(.16,1.,edge)/lens.xy;
     vec3 colour=texture(scene,uv).rgb*1.5;
     for(int i=1;i<=3;i++){
      if(i>taps)break;
      vec2 d=extent*(float(i)/float(taps));
      colour+=texture(scene,uv+d).rgb+texture(scene,uv-d).rgb;
     }
     result=vec4(colour/(1.5+2.*float(taps)),1.);
    }`);
    const loc=name=>gl.getUniformLocation(bp,name);
    blur={p:bp,tex:gl.createTexture(),w:0,h:0,lens:loc('lens'),motion:loc('motion'),radius:loc('radius'),taps:loc('taps')};
    gl.useProgram(bp);gl.uniform1i(loc('scene'),8)
   }
   gl.activeTexture(gl.TEXTURE0+8);gl.bindTexture(gl.TEXTURE_2D,blur.tex);
   if(blur.w!==W||blur.h!==H){
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB8,W,H,0,gl.RGB,gl.UNSIGNED_BYTE,null);
    blur.w=W;blur.h=H
   }
   gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,W,H);
   gl.useProgram(blur.p);
   gl.uniform4f(blur.lens,W,H,cam.hz,F);gl.uniform4f(blur.motion,m.x,-m.y,m.zoom,m.turn);
   gl.uniform1f(blur.radius,m.limit);gl.uniform1i(blur.taps,m.level);
   gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,3)
  }catch(e){blurUnavailable=true;releaseBlur();console.warn('Motion blur unavailable',e)}
  finally{gl.activeTexture(gl.TEXTURE0);gl.depthMask(true);gl.enable(gl.DEPTH_TEST)}
 }
 screenCanvas.before(el);screenCanvas.style.background='transparent';
 gpu={motionBlur,releaseBlur,begin,queue,plant,flush,fireSprite,flushFire,shimmer,el,gl,get textureBytes(){return residentBytes}};
 el.addEventListener('webglcontextlost',e=>{
  e.preventDefault();gpu=null;texs.clear();residentBytes=0;el.hidden=true;stillKey='';resizeGame()
 });
 el.addEventListener('webglcontextrestored',()=>{
  el.remove();initGPU();scale3=gpu?1:.63;resizeGame()
 },{once:true});
 }catch(e){console.warn('GPU unavailable; software mode',e)}
}
