/* Sector 6 surface library. The WebGL and software renderers read ink,
 * not Three material shaders. RGB is the dye multiplier, A is microrelief.
 * Tileable 256² maps are shared by every resident and every village lot. */
const OasisCraft=(()=>{
 const {PI,sin,cos,cosh,min,max,abs,hypot}=Math,tau=2*PI;
 const spans={oasisPlaster:2.65,oasisWood:1.35,oasisCloth:1.66,oasisSand:3.1,oasisClay:.89};
 for(const key in spans)atlasSize[key]=[256,256];
 const surface=(m,source)=>({...m,source,l:-.5,t:-.5,r:255.5,b:255.5});
 const dye=(color,source)=>surface(paint(color),source);
 function load(){
  if(textures.oasisSand)return;
  let seed=0x86af31;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const byte=x=>min(255,max(0,x+.5))|0;
  for(const name in spans){
   const ctx=canvas(256,256),im=ctx?.createImageData(256,256);
   // Also allow headless, deterministic layout tests without a DOM canvas.
   const pixels=new Uint32Array(im?im.data.buffer:256*256);
   for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const u=x*tau/256,v=y*tau/256,grain=random()-.5;
    const wash=sin(2*u+cos(v*3))+cos(v-u+sin(3*u))+.7*sin(6*v+4*u);
    let l=235,h=128,r=0,g=0,b=0;
    if(name==='oasisPlaster'){
     const row=y+.82*sin(u*2)+.54*sin(u*5+v*3),edge=abs(row-32*Math.round(row/32));
     const seam=x+32*(Math.floor(row/32)&1)+1.28*sin(v*5+u);
     const cut=max(0,1-min(edge,abs(seam-64*Math.round(seam/64))*.98)/1.9);
     const grit=grain*32-(random()<.018?35:0);
     l=237+wash*6+grit-cut*(23+4*wash);h=154+grit*1.8-83*cut;
     r=5;b=-6+wash*3
    }else if(name==='oasisCloth'){
     const thread=((x^y)&1?1:-1)*9+4*sin(64*v)+grain*17;
     const edge=abs((y&127)-64),dx=abs((x&63)-32),diamond=abs(dx+edge-24);
     const line=edge===32||edge===37||edge===42;
     const motif=diamond<3||dx+edge<8||abs((32-dx)+edge-11)<2;
     const faded=.85+.11*wash;
     l=237+thread+3*wash-(line?83:motif?53:edge>35&&edge<43?36:0)*faded;
     h=127+thread*3+(line||motif?37:0);r=motif?18:2;b=motif?-19:-2
    }else if(name==='oasisWood'){
     const fibre=u*13+2*sin(v+u*3)+.48*sin(5*v+u);
     const cut=max(0,cos(3*fibre+.24*sin(9*v)))**8;
     l=221+15*sin(fibre)+5*wash-38*cut+grain*24;
     r=11;b=-13;h=140+16*sin(fibre)-60*cut+grain*39
    }else if(name==='oasisSand'){
     const wave=sin(11*v+1.7*sin(2*u+v)+.71*cos(4*u-v));
     const crest=wave*.64+wave**3*.36;
     l=238+crest*11+grain*19+wash*2;h=124+70*crest+grain*49;
     if(random()<.009){l=255;h=255}
     r=3;b=-3
    }else{
     const wheel=sin(v*32+.6*sin(2*u))+cos(14*v+sin(u));
     l=233+wash*6+4*wheel+grain*20;h=138+10*wheel+grain*44;r=6;b=-6
    }
    pixels[y*256+x]=byte(l+r)|byte(l+g)<<8|byte(l+b)<<16|byte(h)<<24
   }
   // Keep the original pixels. Canvas readback would premultiply the height channel.
   if(ctx)ctx.putImageData(im,0,0);
   textures[name]={w:256,h:256,data:pixels,repeat:true}
  }
 }
 // Each cross-section is a rounded rectangle with short returns. Extra
 // samples before each corner keep broad walls flat under smooth shading.
 function box(g,n,m,x,y,z,w,h,d,top=1){
  if(m.source!=='oasisPlaster'&&!(m.source==='oasisWood'&&min(w,h,d)>.12))
   return block3(g,n,m,x,y,z,w,h,d,top);
  const radius=min(.146,.21*w,.19*d,.22*h),e=radius*.52;
  const taper=top===1&&h>1.25?.974:top;
  const sections=[[h/2,e],[h/2-e*.42,e*.21],[h/2-e,0],[-h/2+e,0],[-h/2,e]];
  if(h>1.45&&y-h/2<.12)sections.splice(3,0,[.69-y,0],[.084-y,0]);
  function rim(i,j){
   const [v,inset]=sections[j],t=.5+v/h,k=1+(taper-1)*t;
   const hw=w*.5*k-inset,hd=d*.5*k-inset,R=radius-inset;
   const q=Math.floor((i%20)/5),a=q*PI/2,jj=i%5;
   const sx=q===0||q===1?1:-1,sz=q===0||q===3?1:-1;
   let px=sx*(hw-R),pz=sz*(hd-R);
   const angle=a+clamp(jj-1,0,2)*PI/4;
   px+=R*sin(angle);pz+=R*cos(angle);
   if(jj===0||jj===4){
    const dist=min(.29,(q%2===+(jj===0)?hd:hw)*.32);
    px+=(jj===0?-cos(a):cos(a+PI/2))*dist;
    pz+=(jj===0?sin(a):-sin(a+PI/2))*dist
   }
   const wear=e*.15*t*sin(3.8*px+1.1*pz+.7*y);
   return [x+px+wear,y+v+wear,z+pz+.53*wear]
  }
  const side=grid(g,n,m,20,sections.length-1,(u,v,i,j)=>rim(i,j),false,true);
  side.geometry.userData.corners=true;
  grid(g,'Cap',m,20,1,(u,v,i)=>v?rim(i,0):[x,y+h/2,z],false,true);
  return side
 }
 // Unit catenary, pinned at u=0 and 1. The same function is used for
 // the flysheet and its binding so no seam opens between the two.
 const sag=u=>(cosh(1.32)-cosh(2.64*(u-.5)))/(cosh(1.32)-1);
 function tie(g,a,b,rope,wood){
  const [x,y,z]=b;
  rod(g,'Stake',wood,[x-.06,y-.19,z],[x+.09,y+.29,z],.059,.047,8);
  const mid=a.map((v,i)=>(v+b[i])*.5-(i===1?.093:0));
  rod(g,'Guy',rope,a,mid,.022,.022,5);rod(g,'Guy',rope,mid,b,.022,.022,5);
  rod(g,'Knot',rope,[x+.024,y-.026,z],[x+.046,y+.051,z],.073,.071,7)
 }
 // Retile unmerged pieces in local metres (including rod-local Y). A
 // common circumference across lathe rows prevents shear at tapered necks.
 function tile(o){
  const geo=o.geometry,{position:p,uv}=geo.attributes,m=o.userData.ink,span=spans[m.source];
  if(!span||!geo.userData.grid)return;
  const [w,h]=geo.userData.grid,n=w+1;
  if(m.source==='oasisSand'||o.name==='Cap'){
   for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/span,p.getZ(i)/span);
   return
  }
  const len=(i,j)=>hypot(p.getX(i)-p.getX(j),p.getY(i)-p.getY(j),p.getZ(i)-p.getZ(j));
  const u=new Float32Array(n),v=new Float32Array(h+1);
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   const k=j*n+i;
   if(i)u[i]=max(u[i],len(k,k-1));
   if(j)v[j]=max(v[j],len(k,k-n))
  }
  for(let i=1;i<n;i++)u[i]+=u[i-1];
  for(let i=1;i<=h;i++)v[i]+=v[i-1];
  const timber=m.source==='oasisWood',across=timber?.69:span;
  for(let j=0;j<=h;j++)for(let i=0;i<n;i++)
   uv.setXY(j*n+i,u[i]/across,v[j]/span)
 }
 function shade(root){
  const tent=root.name.startsWith('tent_')||root.name==='Council hall';
  const market=root.name==='tent_bazaar_canopy';
  for(const obj of root.children){
   const geo=obj.geometry,{position:p,normal:n}=geo.attributes,m=obj.userData.ink;
   if(!spans[m.source])continue;
   const a=new Float32Array(p.count);
   for(let i=0;i<a.length;i++){
    const x=p.getX(i),z=p.getZ(i),y=p.getY(i);
    const base=clamp(1-y/.78,0,1);
    let v=.095*max(0,-n.getY(i));
    if(m.source==='oasisPlaster'){
     const corner=abs(n.getX(i)*n.getZ(i))*2;
     v+=.275*base+.115*corner+.045*(1+sin(2*x+z))*base
    }else if(m.source!=='oasisSand')v+=base*.11;
    if(tent)v+=clamp(1-y/(market?3.1:3.8),0,1)*clamp(.89-.23*z,.18,1)*.33;
    a[i]=min(.54,v)
   }
   geo.setAttribute('occlusion',new T.BufferAttribute(a,1))
  }
  return root
 }
 function finish(root){
  root.traverse(o=>{if(o.isMesh)tile(o)});
  return shade(bakeScenery(root))
 }
 // Build shared detail tiers once per prototype. The skyline keeps the
 // actual ridgelines, colours and open tent entrances, without tiny trim.
 function pair(root){
  const near=finish(root),far=joint(null,root.name);
  const skyline=/^house_|^tent_|^(Palm|Date grove|Watchtower|Council hall)$/.test(root.name)?joint(null,root.name):null;
  root.traverse(o=>{
   if(!o.isMesh||o.userData.closeOnly)return;
   const geo=o.geometry,layout=geo.userData.grid;if(!layout)return;
   const [w,h,reverse]=layout,attr=geo.attributes,p=attr.position;
   geo.computeBoundingBox();const size=geo.boundingBox.getSize(new T.Vector3());
   if(max(size.x,size.y,size.z)<.25||['Mortar','Slip','Rope','Tassel','Handle','Braid','Joint','Felt patch'].includes(o.name))return;
   const pole=h===3&&abs(p.getX(0)-p.getX(1))+abs(p.getZ(0)-p.getZ(1))<.0005&&
    abs(p.getX(p.count-1)-p.getX(p.count-2))+abs(p.getZ(p.count-1)-p.getZ(p.count-2))<.0005;
   if(pole&&size.x<.083&&size.z<.083)return;
   const box=geo.userData.corners||(o.name==='Cap'&&w===20);
   function resample(target,coarse){
    const W=box?4:w<4?w:coarse?(pole?3:min(w,6)):min(14,max(4,Math.ceil(w*.39)));
    const H=box||pole?1:coarse?min(h,3):h<=3?h:Math.ceil(h*.51);
    const sample=(i,j)=>{
     const col=box?(i*5+2)%20:Math.round(i*w/W);
     return (pole?j+1:Math.round(j*h/H))*(w+1)+col
    };
    const simple=grid(target,o.name,o.userData.ink,W,H,(u,v,i,j)=>{
     const k=sample(i,j);
     return [p.getX(k),p.getY(k),p.getZ(k)]
    },reverse);
    for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){
     const k=sample(i,j);
     simple.geometry.attributes.uv.setXY(j*(W+1)+i,box&&i===W&&geo.userData.corners?attr.uv.getX(w)+attr.uv.getX(2):attr.uv.getX(k),attr.uv.getY(k))
    }
    simple.geometry.applyMatrix4(o.matrixWorld)
   }
   resample(far,false);
   if(!skyline)return;
   // Retain broad surfaces, long poles and palm leaves. Cull small fittings.
   const extent=max(size.x,size.y,size.z);
   const area=size.x*size.y+size.y*size.z+size.z*size.x;
   if(extent>=1.3&&(area>=1.15||pole&&extent>2.1))resample(skyline,true)
  });
  return {near,far:shade(bakeScenery(far)),skyline:skyline?.children.length?shade(bakeScenery(skyline)):null}
 }
 // Rolled lip, hollow throat and loop handles, all in vessel-local space.
 function amphora(g,m,x,y,z,k,slip){
  const a=joint(g,'Painted amphora',x,y,z);a.scale.setScalar(k);
  const lathe=(name,mat,profile)=>form(a,name,mat,profile.map(([y,r])=>[y,r,r]),16);
  lathe('Throat',paint(0x49231c),[[.836,.09],[.72,.073],[.705,.001]]);
  lathe('Throw',m,[[.829,.089],[.862,.098],[.862,.14],[.844,.153],[.808,.146],[.787,.106],
   [.718,.096],[.668,.119],[.61,.199],[.53,.244],[.415,.26],[.261,.232],[.09,.129],[.04,.122],[-.012,.148]]);
  lathe('Slip',slip,[[.592,.216],[.572,.229],[.532,.252]]);
  for(const j of [-1,1]){
   grid(a,'Handle',m,10,5,(u,v)=>{
    const t=u*PI,b=tau*v,r=.121+.028*cos(b);
    return [j*(.1+.112*u+r*sin(t)),.653+r*cos(t),.028*sin(b)]
   })
  }
 }
 function well(g,stone,rust,wood,rope,clay){
  const ring=(m,rows)=>form(g,'Well',m,rows.map(([h,r])=>[h,r,r]),24);
  ring(rust,[[1.01,.777],[.44,.76],[.23,.78],[.18,1.188],[-.19,1.27]]);
  ring(stone,[[.96,1.11],[.74,1.072],[.17,1.18]]);
  ring(stone,[[.94,.752],[1.043,.759],[1.09,.804],[1.09,1.146],[1.04,1.20],[.94,1.2],[.91,1.15]]);
  ring(paint(0x28666d,.27),[[.52,.001],[.52,.765]]);
  for(const j of [-1,1])rod(g,'Well post',wood,[j*.977,.21,0],[j*.977,2.65,0],.1,.08,12);
  rod(g,'Windlass',wood,[-1.19,2.28,0],[1.34,2.28,0],.101,.101,12);
  for(let i=-4;i<=4;i++)rod(g,'Coil',rope,[i*.047,2.28,0],[i*.047+.04,2.28,0],.131,.136,12);
  rod(g,'Hawser',rope,[.071,2.27,.117],[.071,1.31,.117],.022,.022,6);
  form(g,'Bucket',clay,[[1.34,.01,.01,.117,.071],[1.25,.221,.221,.117,.071],[.92,.16,.16,.117,.071]],16)
 }
 function wares(g,wood,reed,clay,linen,blue,rust,gold){
  const t=joint(g,'Wares');
  const dark=paint(0x673921),fiber=surface(reed,'oasisCloth');
  for(const [x,y,z,r] of [[-1.8,0,1.39,.34],[-1.8,.421,1.39,.277],[-1.19,0,1.46,.25]]){
   const a=joint(t,'Coiled rushes',x,y,z);a.scale.setScalar(r);
   form(a,'Basket',fiber,[[1.28,.88,.88],[1.32,.99,.99],[1.22,1,1],[.81,.942,.942],[.11,.746,.746],[0,.66,.66]],14);
   form(a,'Hollow',dark,[[1.29,.88,.88],[1.03,.81,.81],[.78,.001,.001]],14);
   for(let j=0;j<4;j++){
    const h=.31+j*.299,d=.82+j*.066;
    form(a,'Braid',j%2?linen:wood,[[h+.061,d,d],[h,d,d]],14)
   }
  }
  amphora(t,clay,1.98,.016,1.39,1.24,linen);
  amphora(t,surface(reed,'oasisClay'),1.435,0,1.29,.81,blue);
  for(let i=0;i<3;i++){
   const a=joint(t,'Kilim roll',-2.295+.107*(i%2),.184+.324*i,.42);
   a.rotation.x=PI/2;
   const roll=(m,y,z,r)=>form(a,'Roll',m,[[y,r,r],[z,r,r]],14);
   roll([rust,blue,gold][i],.82,-.82,.164);
   for(const k of [-1,1]){
    roll(linen,k*.57+.032,k*.57-.032,.171);
    form(a,'End',linen,[[k*.82,.164,.164],[k*.821,.013,.013]],14);
    roll(dark,k*.82,k*.827,.096);
    form(a,'Spiral',dark,[[k*.828,.096,.096],[k*.828,.078,.078]],14)
   }
  }
  const fruit=[paint(0xc33418,.21),paint(0xf79017,.19),paint(0x96a633,.11),paint(0x783748,.13)];
  for(const i of [-2,0,2])for(let j=0;j<10;j++){
   const t0=j*2.399,r=j<7?.232:.105;
   const x=i*.85+cos(t0)*r,z=.44+sin(t0)*r,y=1.349+(j>=7?.132:0);
   oval3(t,'Fruit',fruit[(i/2+1+(j===3?1:0)+(j===7?3:0))%4],x,y,z,.101,.102,.107,8,4);
   if(j>=7)rod(t,'Stem',wood,[x,y+.074,z],[x+.032,y+.14,z],.012,.009,4)
  }
  // Only the high-detail prototype needs the small table dressing.
  t.traverse(o=>{if(o.isMesh)o.userData.closeOnly=true})
 }
 // A 1.8 MiB ambient shadow field for software rendering. 2 samples/m
 // cover the full settlement. Bilinear reads avoid square shadow edges.
 function shadowTile(shadows,cx,cs){
  const data=new Uint8Array(1024*1792);
  for(const p of shadows){
   const x0=(p.x-cx)*2+512,y0=(p.s-cs)*2+896,r=p.r*2.59;
   for(let y=max(0,Math.floor(y0-r));y<min(1792,y0+r);y++)
    for(let x=max(0,Math.floor(x0-r));x<min(1024,x0+r);x++){
     const dx=(x-x0)/r,dz=(y0-y)/r,i=y*1024+x;
     const u=abs(dx*p.u+dz*p.v),v=abs(dz*p.u-dx*p.v);
     const d=p.palm?min(max(u,4*v),max(4*u,v),max(u,v)+2*abs(u-v)):max(u,1.2*v)+.15*min(u,v);
     const shafts=max(0,.57*sin(1.72*x+cos(.87*y))+.45*cos(.82*x+1.14*y));
     const shade=clamp((.88-d)*2.7,0,1)*(1-.61*shafts);
     data[i]=max(data[i],(p.palm?76:112)*shade)
    }
  }
  return data
 }
 return {shadowTile,load,dye,surface,box,sag,tie,tile,finish,pair,amphora,well,wares}
})();
