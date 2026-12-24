// Procedural surface maps, sampled in object space.
const mats={},res=256;
function surface(paint){
 let c=canvas(res,res);paint(c);return tex(c).data
}
function textureNoise(c,amount,streak=0,grain=0){
 let im=c.getImageData(0,0,256,256),d=im.data,n=new Float32Array(65536);
 for(let i=0;i<n.length;i++)n[i]=rng()-.5;
 function value(x,y,m){
 let X=x>>m,Y=y>>m,f=(x-(X<<m))/(1<<m),g=(y-(Y<<m))/(1<<m),i=X+Y*256;
 return (1-g)*(n[i]*(1-f)+n[i+1]*f)+g*(n[i+256]*(1-f)+n[i+257]*f)
 }
 for(let i=0;i<65536;i++){
 let x=i&255,y=i>>8,s=amount*(n[i]+value(x,y,2)*.75+value(x,y,4)*.66+value(x,y,5)*.5)+streak*value(x,y*.075,1)+grain*(((x+y)%2)-.5);
 d[i*4]+=s;d[i*4+1]+=s*.88;d[i*4+2]+=s*.7
 }c.putImageData(im,0,0)
}
function designCape(c,boss){
 let base=c.createLinearGradient(0,0,0,256);
 base.addColorStop(0,boss?'#241425':'#46120c');base.addColorStop(.3,boss?'#53203f':'#8c2817');base.addColorStop(.83,boss?'#411a3e':'#702211');base.addColorStop(1,'#3a160d');
 c.fillStyle=base;c.fillRect(0,0,256,256);
 c.save();c.translate(128,73);c.scale(1,.78);
 c.strokeStyle='#c79a55';c.lineWidth=1.35;
 for(let j=0;j<32;j++){c.rotate(Math.PI/16);c.beginPath();c.moveTo(0,39);c.lineTo(-1.4,43);c.lineTo(0,j%2?45:49);c.lineTo(1.4,43);c.closePath();c.stroke()}
 for(let r of [35,38]){c.beginPath();c.arc(0,0,r,0,7);c.stroke()}
 c.fillStyle='#d3a65d';c.beginPath();
 for(let i=0;i<4;i++){
 c.lineTo(-5,-5);c.lineTo(-6,-22);c.lineTo(-11,-30);c.lineTo(11,-30);c.lineTo(6,-22);c.lineTo(5,-5);c.rotate(Math.PI*.5)
 }c.closePath();c.fill();c.restore();
 c.strokeStyle='#b58946';c.lineWidth=1.4;
 for(let i of [3,8,12])c.strokeRect(i,i,256-2*i,256-2*i)
 for(let i=0;i<29;i++){
 let x=i*8.8+4;
 for(let [a,b] of [[x,250],[6,x],[250,x]]){
 c.save();c.translate(a,b);c.rotate(.785);c.fillStyle='#deb670';c.fillRect(-1.8,-1.8,3.6,3.6);c.restore()
 }}
 textureNoise(c,13,11,7)
}
function makeMaterials(){
 mats.crimson=surface(c=>designCape(c,false));mats.plum=surface(c=>designCape(c,true));
 mats.mail=surface(c=>{
 c.fillStyle='#282522';c.fillRect(0,0,256,256);
 for(let j=0;j<44;j++)for(let i=-1;i<24;i++){
 let x=12*i+6*(j%2),y=j*6;
 c.beginPath();c.ellipse(x,y,5,3.6,.36,0,7);c.lineWidth=2.35;c.strokeStyle='#807760';c.stroke();
 c.beginPath();c.ellipse(x,y,5,3.6,.36,3.45,5.44);c.strokeStyle='#d5bf8c';c.lineWidth=1.28;c.stroke()
 }textureNoise(c,21)
 });
 mats.bronze=surface(c=>{
 c.fillStyle='#7f6039';c.fillRect(0,0,256,256);
 for(let i=0;i<5;i++){
 c.strokeStyle=i%2?'#3a2a19':'#dab972';c.lineWidth=4;c.strokeRect(3+i*5,4+i*5,250-i*10,248-i*10)}
 for(let j=0;j<8;j++){c.strokeStyle='#412916';c.lineWidth=4;c.strokeRect(j*32,22,32,212);c.fillStyle='#c4a056';c.beginPath();c.arc(j*32+16,44,6,0,7);c.fill()}
 textureNoise(c,29,12)
 });
 mats.granite=surface(c=>{
 c.fillStyle='#736f59';c.fillRect(0,0,256,256);
 for(let j=0;j<800;j++){c.fillStyle=j%2?'#1b1d0a22':'#cec78329';c.beginPath();c.ellipse(rng()*256,rng()*256,rng()*25,rng()*6,-.22,0,7);c.fill()}
 for(let j=0;j<28;j++){
 let x=rng()*256,y=rng()*256;c.beginPath();c.moveTo(x,y);for(let a=0;a<6;a++){x+=rng()*12-2;y+=rng()*14-7;c.lineTo(x,y)}
 c.strokeStyle='#2f2a20aa';c.stroke()
 }textureNoise(c,43)
 });
 mats.masonry=surface(c=>{
 c.fillStyle='#504635';c.fillRect(0,0,256,256);
 for(let j=0;j<12;j++)for(let i=-1;i<7;i++){
 let x=i*43+(j%2)*21,y=j*21.33,z=rng();
 c.fillStyle='rgb('+(150+z*57)+','+(131+z*49)+','+(100+z*43)+')';c.fillRect(x+.65,y+.5,42.1,20.6);
 c.fillStyle='#ead7ac73';c.fillRect(x+1,y+1,41,1.6);c.fillStyle='#271d1266';c.fillRect(x+1,y+19,41,2)
 }
 textureNoise(c,29)
 });
 mats.tiles=surface(c=>{
 c.fillStyle='#482616';c.fillRect(0,0,256,256);
 for(let y=0;y<256;y+=16)for(let x=0;x<256;x+=12){
 let t=rng();c.fillStyle='rgb('+(125+t*61)+','+(58+t*37)+',34)';c.fillRect(x,y,11,14);c.fillStyle='#da8757';c.fillRect(x+1,y,2,14)}
 textureNoise(c,23)
 });
 mats.horse=surface(c=>{c.fillStyle='#593520';c.fillRect(0,0,256,256);textureNoise(c,10,17)});
 mats.grip=surface(c=>{c.fillStyle='#43291b';c.fillRect(0,0,256,256);textureNoise(c,15,7);for(let a of [12,242]){c.strokeStyle='#92633b';c.setLineDash([5,4]);c.beginPath();c.moveTo(0,a);c.lineTo(256,a);c.stroke()}})
 mats.wood=surface(c=>{c.fillStyle='#5b391e';c.fillRect(0,0,256,256);textureNoise(c,21,41);for(let a=0;a<256;a+=32){c.fillStyle='#27180d';c.fillRect(a,0,2,256)}})
}
// A continuous, pleated mantle with a wind-driven hem.
function makeMantle(chest,boss){
 let plane=new T.PlaneGeometry(1,1,40,21);
 let cloak=solid(chest,plane,0x952c15,0,.601,0,1,1,1);
 cloak.map=boss?mats.plum:mats.crimson;cloak.cloak=true;
 return cloak
}
function drape(cloak,riding,time,run,step){
 let shape=cloak.shape,p=shape.attributes.position;
 for(let i=0,k=0;i<=21;i++){
 let v=i/21,v2=v*v;
 for(let j=0;j<=40;j++,k++){
 let u=j/20-1;
 let f=sin(u*15+v*1.5+sin(time*2-v*3)*v*.67)+.43*cos(24*u-v*1.92);
 let heave=sin(time*6.5-7*v+u*1.8)*(.015+.065*run);
 let corner=v2*(.07*u*u+heave+.024*sin(u*21));
 let x=u*(.418+.122*v+.062*run*v)-v2*(run*.42+.035+.048*sin(time*3.3))+v*.041*step;
 let y=-v*(riding?.96-.38*run:1.35-.23*run)+corner-.065*(1-u*u)*(1-v);
 let z=.324-.109*u*u*(1-v)+.041*f*(.7+.58*v)+(riding?.92:.163)*v+.275*run*v+v*heave;
 z+=sin(pi*v)*.119+sin(v*19-3*u*u)*.025*(1-v);
 p.setXYZ(k,x,y,z)
 }}
 shape.computeVertexNormals()
}
function createCrag(){
 let rock=new T.IcosahedronGeometry(1,3),p=rock.attributes.position,n=rock.attributes.normal;
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
 let r=1+.119*sin(4*x+3*y)*cos(5*z)+.049*sin(x*12+4*z+4*y);
 p.setXYZ(i,x*r,y*r,z*r);n.setXYZ(i,x+.15*sin(y*7),y+.17*cos(x*7+z*2),z+.14*sin(x*3+y*4))
 }
 return rock
}
const lum=new Float32Array(2048),glint=new Float32Array(2048),tu=new Float32Array(2048),tv=new Float32Array(2048),nm=new T.Matrix3();
function drawSurface(o){
 if(!o.shape)return;
 let e=o.matrixWorld.elements,d=-e[14]-cam.s;
 if(d>130||d< -4)return;
 let geom=o.shape,rock=geom===primitive.rock;
 if(rock&&d>52)geom=primitive.farRock;
 if(d>19&&geom===primitive.sphere)geom=primitive.small;
 let pos=geom.attributes.position.array,idx=geom.index?.array,norm=geom.attributes.normal.array,uv=geom.attributes.uv.array;
 let M=nm.getNormalMatrix(o.matrixWorld).elements;
 let spec=o.shine||0,fac=o.skin?.1:spec,wrap=o.skin?.32:.095;
 let color=o.tint,map=o.map||(o.stone?mats.masonry:null);
 let ul=o.stone?Math.max(.5,o.scale.x/5.4):rock?1.7:1,vl=o.stone?Math.max(.5,o.scale.y/5.4):1;
 for(let j=0,i=0;j<pos.length;j+=3,i++){
 let x=pos[j],y=pos[j+1],z=pos[j+2],u=e[0]*x+e[4]*y+e[8]*z+e[12]-cam.x,v=e[1]*x+e[5]*y+e[9]*z+e[13]-cam.y,w=e[2]*x+e[6]*y+e[10]*z+e[14]+cam.s;
 let k=vz[i]=w<-.18?-1/w:-1;vx[i]=W/2+u*k*F;vy[i]=cam.hz-v*k*F;
 let a=norm[j],b=norm[j+1],c=norm[j+2];
 let nx=M[0]*a+M[3]*b+M[6]*c,ny=M[1]*a+M[4]*b+M[7]*c,nz=M[2]*a+M[5]*b+M[8]*c;
 let inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz+.00000001);nx*=inv;ny*=inv;nz*=inv;
 let sun=(.72*nx+.68*ny-.12*nz+wrap)/(1+wrap);
 let shine=Math.max(0,nx*.548+ny*.568+nz*.614);shine*=shine;shine*=shine;shine*=shine;
 let rim=Math.max(0,.745*nx+.592*ny-.272*nz);
 let light=baseLight-.112+.137*ny+.824*Math.max(0,sun)+.106*Math.max(0,-nx);
 if(o.cloak)light*=.6+Math.min(.4,(1-uv[2*i+1])*1.7);
 if(rock||o.stone)light*=.62+.38*Math.min(1,Math.max(0,v+cam.y)*.46);
 if(o.skin)light+=.04;
 lum[i]=o.lit?1.36:light;
 glint[i]=fac*shine*shine*shine+Math.max(0,rim-.64)*((rock||o.stone)?8:48);
 if(map){tu[i]=uv[2*i]*256*ul*k;tv[i]=(1-uv[2*i+1])*256*vl*k}
 }
 let t=256*fog(d)|0,ink=((color&255)<<16)|(color&65280)|(color>>16);
 for(let j=0,n=idx?idx.length:pos.length/3;j<n;j+=3){
 let a=idx?idx[j]:j,l=idx?idx[j+1]:j+1,m=idx?idx[j+2]:j+2;
 if((vx[l]-vx[a])*(vy[m]-vy[a])>=(vy[l]-vy[a])*(vx[m]-vx[a])){
 if(o.cloak)triangle(a,m,l,ink,map,t);
 continue
 }
 triangle(a,l,m,ink,map,t)
 }}

// Profile rings describe the skull, temples, cheekbones, jaw and beard.
// UVs on the front follow the supplied portrait, with a separate scalp at the rear.
const portrait=new Image();portrait.src='forest.webp';
function heroHead(head){
 const rings=[
 [.483,.017,.019,.011,48],[.476,.057,.075,.024,49],[.452,.104,.121,.023,52],
 [.411,.14,.163,.018,58],[.357,.163,.185,.018,66],[.305,.17,.194,.016,73],
 [.274,.169,.195,.014,81],[.25,.164,.183,.011,85],[.223,.166,.189,.01,90],
 [.192,.162,.19,.006,96],[.16,.155,.197,.006,101],[.127,.15,.204,.005,105],
 [.099,.148,.188,-.02,110],[.068,.146,.161,-.053,114],[.026,.14,.128,-.091,118],
 [-.016,.132,.097,-.122,122],[-.072,.104,.072,-.156,126],[-.116,.074,.047,-.167,129],[-.144,.02,.018,-.167,132]];
 let N=40,points=[],inds=[],uvs=[];
 rings.forEach(([y,w,r,cz,v],j)=>{
 for(let i=0;i<=N;i++){
 let a=(i/N-.5)*2*pi,s=sin(a),c=cos(a),x=w*s;
 let z=cz-c*r-Math.exp(-(a*a)*31)*Math.exp(-((y-.186)**2)/.0016)*.052;
 points.push(x,y,z);uvs.push(i/N,1-j/(rings.length-1));
 if(i<N&&j<rings.length-1){let k=j*(N+1)+i;inds.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}
 }});
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setIndex(inds);geo.computeVertexNormals();
 let face=solid(head,geo,skin,0,0,0,1,1,1);face.skin=true;
 const attach=()=>{
 let c=canvas(128,160);c.drawImage(portrait,0,0);
 let src=c.getImageData(0,0,128,160).data;
 let pixels=new Uint32Array(65536);
 for(let j=0;j<256;j++){
 let k=j/256*(rings.length-1),l=Math.floor(k),u=k-l,v=rings[l][4]*(1-u)+rings[l+1][4]*u;
 for(let i=0;i<256;i++){
 let a=(i/256-.5)*2*pi,f=clamp((cos(a)+.13)*2,0,1)*clamp((v-49)/8,0,1);
 let width=Math.min(25,11+Math.max(0,v-49)*.84);
 let x=87-width*sin(a),p=4*(Math.floor(v)*128+Math.floor(x)),b=p+512,dx=x%1,dy=v%1;
 let beard=clamp((v-105+Math.max(0,cos(a))*6)/10,0,1);
 let rgb=0;
 for(let n=0;n<3;n++){
 let sampled=(src[p+n]*(1-dx)+src[p+n+4]*dx)*(1-dy)+(src[b+n]*(1-dx)+src[b+n+4]*dx)*dy;
 let base=[188,127,78][n]*(1-beard)+[32,21,14][n]*beard;
 let tone=clamp(base*(1-f)+sampled*f+(rng()-.5)*7,0,255);
 rgb|=tone<<(n*8)
 }
 pixels[j*256+i]=rgb
 }}
 face.map=pixels
 };
 if(portrait.complete&&portrait.naturalWidth)attach();else portrait.onload=attach;
 oval(head,skin,0,.062,.044,.243,.208,.258);
 for(let side of [-1,1]){
 oval(head,0xb27851,side*.166,.212,.008,.051,.116,.069,0,0,-side*.15);
 oval(head,0x885137,side*.182,.215,-.005,.026,.074,.05);
 }
}
