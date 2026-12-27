// World assets. Each level of detail is fixed in world space.
// Show the castle and town in detail during the opening panorama.
function buildingRange(soft){
 return soft&&!(typeof descent!=='undefined'&&descent)?104:184
}
const geoCache=new Map(),terrainChunks=[];
const rockFace=ink('soils',16,649,612,1215),bark3=ink('soils',642,650,1234,1234),
 stone3=ink('grove',184,550,214,756),roof3=ink('grove',556,514,685,541),
 wood3=ink('grove',609,722,666,778);
function block3(g,n,m,x,y,z,w,h,d,top=1){
 let f=joint(g,n,x,y,z);
 for(let k=0;k<4;k++){
 let a=k*pi*.5,t=k%2?d:w,b=k%2?w:d;
 let o=grid(f,'Wall',Array.isArray(m)?m[k]:m,1,1,(u,v)=>[(u-.5)*t*(v?1:top),(.5-v)*h,b*.5*(v?1:top)]);
 o.rotation.y=a
 }
 grid(f,'Cap',Array.isArray(m)?stone3:m,1,1,(u,v)=>[(u-.5)*w*top,h/2,(v-.5)*d*top]);
 return f
}
function build3(j){
 let g=joint(null,'Architecture');
 if(j===3){
 const wall=ink('grove',128,525,210,825),side=ink('grove',228,535,284,816);
 block3(g,'Svan tower',[wall,side,side,side],0,.381,0,.334,.858,.334,.82);
 block3(g,'Corbel course',stone3,0,.793,0,.27,.054,.27,1.097);
 block3(g,'Gallery',ink('grove',124,480,211,533),0,.853,0,.302,.09,.302);
 for(let k=0;k<4;k++){
 let face=joint(g,'Corbels');face.rotation.y=k*pi/2;
 for(let i=-1;i<=1;i++){
 let x=i*.094;
 block3(face,'Machicolation',blackIron,x,.827,.151,.044,.045,.003);
 oval3(face,'Arch',blackIron,x,.846,.151,.022,.021,.002,8,4);
 block3(face,'Bracket',stone3,x-.037,.806,.142,.024,.062,.023)
 }
 }
 block3(g,'Eaves',roof3,0,.907,0,.371,.021,.371);
 block3(g,'Slate roof',roof3,0,.955,0,.368,.09,.368,.105)
 }else if(j===4){
 const door=ink('grove',464,558,788,808),side=ink('grove',467,684,567,797);
 block3(g,'Stone house',[door,side,side,side],0,.359,0,1.19,.82,1.03);
 block3(g,'Roof',roof3,0,.889,0,1.35,.244,1.18,.15);
 block3(g,'Carved balcony',ink('grove',515,628,773,679),0,.467,.586,.866,.147,.18);
 for(let i=-1;i<=1;i++)block3(g,'Post',wood3,i*.423,.619,.65,.035,.327,.039);
 block3(g,'Chimney',stone3,.411,.877,.186,.116,.416,.138);
 block3(g,'Chimney cap',roof3,.411,1.088,.186,.142,.052,.151)
 }else if(j===5){
 block3(g,'Pedestal',stone3,0,.05,0,.43,.191,.34,.84);
 block3(g,'Grapevine cross',ink('grove',1001,454,1080,789),0,.541,0,.221,.892,.148);
 for(let s of [-1,1])block3(g,'Cross arm',ink('grove',930,533,991,605),s*.201,.688,0,.194,.201,.132);
 button3(g,'Medallion',ink('grove',1008,646,1080,717),0,.673,.068,.086)
 }else{
 rod(g,'Fire post',wood3,[0,-.16,0],[0,1.09,0],.062,.038,7);
 form(g,'Brazier',blackIron,[[1.204,.129,.129],[1.18,.134,.134],[.98,.068,.068]],9);
 for(let j of [0,1,2,3])rod(g,'Iron tine',bronze,[.06*sin(j*1.57),1,.06*cos(j*1.57)],[.135*sin(j*1.57),1.26,.135*cos(j*1.57)],.017,.012,5);
 oval3(g,'Coals',paint(0xff9418),0,1.19,0,.116,.061,.116,8,4)
 }
 return g
}
// Continuous swept tubes with irregular radial cross-sections. No camera-facing tree cards.
function sweepTree(g,name,mat,pts,radii,sides,seed=0){
 let tang=pts.map((p,i)=>new T.Vector3(...pts[Math.min(pts.length-1,i+1)]).sub(new T.Vector3(...pts[Math.max(0,i-1)])).normalize());
 let axes=tang.map(t=>{let a=new T.Vector3(0,0,1);if(Math.abs(t.z)>.94)a.set(1,0,0);let b=new T.Vector3().crossVectors(t,a).normalize();return [b,new T.Vector3().crossVectors(b,t).normalize()]});
 return grid(g,name,mat,sides,pts.length-1,(u,v,i,j)=>{
 let a=u*2*pi,r=radii[j]*(1+.095*cos(a*5+seed+j*.47)+.06*sin(a*9+j*.31));
 let [b,c]=axes[j],p=pts[j];
 return [p[0]+r*(b.x*cos(a)+c.x*sin(a)),p[1]+r*(b.y*cos(a)+c.y*sin(a)),p[2]+r*(b.z*cos(a)+c.z*sin(a)),.03+.94*u,.025+.95*v]
 },false,true)
}
function tree3(j,lod,variant){
 let g=joint(null,'Ancient woodland oak'),pine=j===0,ancient=j===2;
 let sides=lod?7:16,steps=lod?7:15,w=ancient?.059:pine?.025:.038,seed=variant*3.72+j*5;
 let bark=ancient?ink('colchis',12,12,610,612,0,0x5d734f):ink('soils',642,650,1234,1234,0,0xafa797);
 let lichen=ink('colchis',35,45,536,564,0,0x709546);
 function center(t){return [.085*sin(t*3.1+seed)*t+.044*sin(t*8+seed)*t,t*.99,.072*sin(t*4.7+seed*.3)*t]}
 let trunk=[],r=[];
 for(let k=0;k<=steps;k++){let t=k/steps;trunk.push(center(t));r.push(w*(.12+.88*(1-t)**.73)*(1+.66*Math.exp(-15*t)))}
 trunk.unshift([0,-.068,0]);r.unshift(w*1.46);
 sweepTree(g,'Gnarled trunk',bark,trunk,r,sides,seed);
 for(let i=0;i<(lod?4:9);i++){
 let a=i*2.399+seed,pts=[],rs=[],reach=w*(2.9+1.25*sin(i+seed));
 for(let k=0;k<=(lod?3:7);k++){let t=k/(lod?3:7),rad=reach*t+.015;pts.push([cos(a+.25*sin(t*4+i))*rad,.105*(1-t)**3-.006-.027*t*t+.004*sin(t*6+i),sin(a+.25*sin(t*4+i))*rad]);rs.push(w*(.78*(1-t)**1.4+.025))}
 sweepTree(g,'Buttress root',ancient&&i%2?lichen:bark,pts,rs,lod?5:9,seed+i);
 }
 if(ancient){
  for(let i=0;i<3;i++){
   let a=seed+i*2.399,root=center(.131+.049*i),b=[],r=[];
   for(let j=0;j<=8;j++){
    let f=j/8,l=.49*f,ang=a+.28*sin(f*6);
    b.push([root[0]+cos(ang)*l,root[1]+.117*f+.043*sin(6*f)+.019*sin(f*11),root[2]+sin(ang)*l]);
    r.push(.039*(1-f)**1.25+.0024)
   }
   sweepTree(g,'Low arching limb',bark,b,r,lod?5:9,i);
   if(!lod){
    sweepTree(g,'Moss ridge',lichen,b.map(([x,y,z],j)=>[x,y+r[j]*.78,z]),r.map(q=>q*.45),6,i);
    for(let j=3;j<7;j++){
     let [x,y,z]=b[j],c=cos(a+j),t=sin(a+j);
     sweepTree(g,'Twisted fork',bark,[b[j],[x+c*.07,y+.039,z+t*.055],[x+c*.11,y+.05,z+t*.11],[x+c*.157,y+.084,z+t*.188]],[.009,.006,.004,.0007],5)
    }
   }
  }
 }
 let crownMat=ink('grove',565,113,665,208,0,ancient?0x496544:0x849661);
 // Each bough has multiple curved 3D forks and irregular volumetric leaf clusters.
 let boughs=pine?(lod?5:8):(lod?4:8);
 for(let i=0;i<boughs;i++){
 let a=i*2.399+seed,y=pine?.30+.62*i/boughs:.28+.54*i/boughs,reach=pine?.28*(1-y):.34+.075*sin(seed+i);
 let p=center(y),pts=[],rs=[],n=lod?4:9;
 for(let k=0;k<=n;k++){
 let t=k/n,ang=a+.25*sin(t*3+i);
 pts.push([p[0]+reach*t*cos(ang),p[1]+(pine?.13:.21)*t+.11*sin(t*pi),p[2]+reach*t*sin(ang)]);
 rs.push(w*(.62*(1-t)**1.27+.036))
 }
 sweepTree(g,'Curved bough',bark,pts,rs,lod?5:10,i+seed);
 for(let k=1;k<=(lod?2:5);k++){
 let t=k/(lod?2:5),start=pts[Math.min(n,Math.round(t*n))],a2=a+(k%2?1:-1)*(.65+.2*sin(i));
 let len=(pine?.10:.18)*(1-t*.48),end=[start[0]+cos(a2)*len,start[1]+.075+.07*sin(i+k),start[2]+sin(a2)*len];
 let middle=[(start[0]+end[0])*.5,start[1]+.05,(start[2]+end[2])*.5];
 sweepTree(g,'Forked branch',bark,[start,middle,end],[w*.19,w*.12,w*.035],lod?4:7,seed+k);
 if(!lod){
 for(let side of [-1,1]){
 let tip=[end[0]+cos(a2+side*.7)*.07,end[1]+.055,end[2]+sin(a2+side*.7)*.07];
 sweepTree(g,'Twig',bark,[middle,end,tip],[w*.09,w*.05,.0013],5,k)
 }}
 // Ancient forest trees have a sparse overhead crown, with the exposed trunks visible.
 let size=pine?.08:ancient?.085:.118;
 if(!ancient||k>1)oval3(g,'Leaf cluster',crownMat,end[0],end[1]+.023,end[2],size*(1+.18*sin(i)),size*.56,size*.91,lod?6:10,lod?4:6,(p,a,j)=>{let m=1+.18*sin(a*5+j*2+i)+.09*cos(a*9-j);p[0]=end[0]+(p[0]-end[0])*m;p[2]=end[2]+(p[2]-end[2])*m});
 }
 }
 return g
}
function shrub(j,lod,v){
 const g=joint(null,'Undergrowth');
 if(j===6){
 oval3(g,'Outcrop',rockFace,0,.321,0,.743,.548,.622,lod?5:10,lod?3:6,(p,a,k)=>{
 p[3]=.5+.39*sin(a)+.064*cos(3*a+k);p[4]=.53-.61*p[1]+.073*sin(2*a+k);let r=1+.173*sin(3*a+k*2+v)+.085*cos(a*5-3*k);p[0]*=r;p[2]*=r;p[1]+=.08*cos(3*a+v)
 });
 return g
 }
 let mat=Object.assign(j===7?ink('grove',421,859,821,1242,0,[0xbed9af,0xacc083,0x98ada2][v]):ink('grove',843,860,1242,1235,0,[0xabab86,0xf3cf95,0x859374][v]),{cut:true});
 for(let i=0;i<(lod?2:4);i++){
 const part=grid(g,'Leaves',mat,2,1,(u,w)=>[(u-.5)*1.18,1-w*1.1,(w-.74)*.283+.064*cos(u*pi*2)]);
 part.rotation.y=i*2.398
 }
 return g
}
// Merge static meshes sharing a material into a single indexed mesh. This preserves full geometry and drastically reduces repeated draw calls.
function bakeScenery(root){
 root.updateMatrixWorld(true);let groups=new Map();
 root.traverse(o=>{if(!o.isMesh)return;let m=o.userData.ink,key=JSON.stringify(m);let b=groups.get(key);if(!b){b={m,pos:[],norm:[],uv:[],idx:[]};groups.set(key,b)}
 let g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);let offset=b.pos.length/3;
 for(let v of g.attributes.position.array)b.pos.push(v);for(let v of g.attributes.normal.array)b.norm.push(v);for(let v of g.attributes.uv.array)b.uv.push(v);for(let x of g.index.array)b.idx.push(offset+x);g.dispose()
 });
 let merged=joint(null,root.name);for(let b of groups.values()){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.norm,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.setIndex(b.idx);let mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:b.m.tint}));mesh.userData.ink=b.m;merged.add(mesh)
 }return merged;
}
function libraryMesh(j,lod,v){
 let key=j*16+(+lod)*4+v;
 if(!geoCache.has(key))geoCache.set(key,bakeScenery(j===13||j===14?snowyMesh(j,lod,v):j===12?woodlandFloor(v):j===0||j===10?conifer(j===10,lod,v):j<=2?lod===2?distantOak(j,v):tree3(j,lod,v):j<6||j===9?build3(j):shrub(j,lod,v)));
 return geoCache.get(key)
}
// Match the diagonals of the rendered terrain grid, including on steep banks.
let rootHeights;
const skylineCells=new Map(),understoryCells=new Map(),terrainGroups=[];
function rootLevel(x,s){
 const X=clamp((x+448)*.75+1,1,613),Z=clamp((s+96)*.75+1,1,889);
 const a=Math.floor(X),b=Math.floor(Z),u=X-a,v=Z-b,i=b*615+a,h=rootHeights;
 return h[i]*(1-Math.max(u,v))+h[i+616]*Math.min(u,v)+h[i+1]*Math.max(0,u-v)+h[i+615]*Math.max(0,v-u)
}
function landscape3(){
 skylineCells.clear();understoryCells.clear();
 const field=ink('ground',0,0,2047,4095);textures.ground={data:terrain,w:2048,h:4096};
 // Cache shared vertices and finite differences. All neighboring chunks
 // use the same samples along a seam, even when their interior LOD differs.
 // The distant tile uses 48 rim samples and four interior corners.
 // A continuous perimeter prevents cracks even at a mixed-detail junction.
 const rim=[],faces=[48,51,49,49,51,50];
 for(let side=0;side<4;side++){
  const first=[0,12,168,156][side],delta=[1,13,-1,-13][side],inner=48+side,next=48+(side+1)%4;
  for(let a=0;a<12;a++){
   let t=side*12+a;rim.push(first+a*delta);faces.push(t,a<6?inner:next,(t+1)%48)
  }
  faces.push(inner,next,side*12+6)
 }
 rim.push(56,60,112,108);
 const stride=51*12+3,heights=new Float32Array(stride*(74*12+3)),step=16/12;
 rootHeights=heights;
 for(let j=-1;j<=74*12+1;j++)for(let i=-1;i<=51*12+1;i++){
  heights[(j+1)*stride+i+1]=altitude(-448+step*i,-96+step*j)
 }
 // Generate shared topology once. Crossing a tile boundary only copies
 // the sampled surface, with no temporary scene or second normal pass.
 const triangles=[];
 for(let j=0;j<12;j++)for(let i=0;i<12;i++){
  const a=j*13+i;
  triangles.push(a,a+13,a+1,a+1,a+13,a+14)
 }
 const fullIndex=new T.BufferAttribute(new Uint16Array(triangles),1);
 const coarseIndex=new T.BufferAttribute(new Uint16Array(faces),1);
 const material=new T.MeshBasicMaterial({color:field.tint,side:T.DoubleSide});
 for(let j=0;j<74;j++)for(let i=0;i<51;i++){
  let x=(i-28)*16,s=j*16-96;
  terrainChunks.push({x:x+8,s:s+8,load(){
  const full=new T.BufferGeometry(),mesh=new T.Mesh(full,material);
  const xyz=new Float32Array(169*3),norm=new Float32Array(169*3),uv=new Float32Array(169*2),ao=new Float32Array(169);
  for(let b=0;b<=12;b++)for(let a=0;a<=12;a++){
   const n=b*13+a,X=x+a*step,S=s+16-b*step,k=(j*12+13-b)*stride+i*12+a+1;
   const dx=(heights[k+1]-heights[k-1])/(2*step),dz=(heights[k+stride]-heights[k-stride])/(2*step),inv=1/Math.hypot(dx,1,dz);
   xyz[n*3]=X;xyz[n*3+1]=heights[k];xyz[n*3+2]=-S;
   norm[n*3]=-dx*inv;norm[n*3+1]=inv;norm[n*3+2]=dz*inv;
   ao[n]=terrainOcclusion(heights[k],heights[k+1],heights[k-1],heights[k+stride],heights[k-stride],inv);
   uv[n*2]=((X*2+1024)*2047/2048+.5)/2048;
   uv[n*2+1]=((S+168)*3.25*4095/4096+.5)/4096
  }
  full.setAttribute('position',new T.BufferAttribute(xyz,3));
  full.setAttribute('normal',new T.BufferAttribute(norm,3));
  full.setAttribute('uv',new T.BufferAttribute(uv,2));
  full.setAttribute('occlusion',new T.BufferAttribute(ao,1));
  full.setIndex(fullIndex);mesh.name='Terrain';mesh.userData.ink=field;
  this.mesh=mesh;if(!this.low)this.loadLow();this.load=null}})
 }
 // The coarse rim already lives in the parent block. Use views of those
 // arrays when a tile enters the mixed-detail band. Only build the 169
 // full-resolution samples when a close-up actually needs the detailed mesh.
 function loadLow(){
  const geo=new T.BufferGeometry(),low=new T.Mesh(geo,material);
  low.userData.ink=field;low.name='Terrain';
  for(const key of ['position','normal','uv','occlusion']){
   const attr=this.block.attributes[key],size=attr.itemSize,first=this.first*size;
   const points=attr.array.subarray(first,first+rim.length*size);
   geo.setAttribute(key,new T.BufferAttribute(points,size))
  }
  geo.setIndex(coarseIndex);this.low=low
 }
 // Build distant blocks from the same boundary and normals as individual tiles.
 // A long view no longer instantiates hundreds of detailed tiles on first sight.
 terrainGroups.length=0;
 for(let j=0;j<74;j+=4)for(let i=0;i<51;i+=4){
  const columns=Math.min(4,51-i),rows=Math.min(4,74-j),count=columns*rows;
  const geo=new T.BufferGeometry(),mesh=new T.Mesh(geo),cells=[];
  const pos=new Float32Array(count*rim.length*3),norm=new Float32Array(pos.length);
  const uv=new Float32Array(count*rim.length*2),ao=new Float32Array(count*rim.length),idx=new Uint16Array(count*faces.length);
  let n=0,f=0;
  for(let b=j;b<j+rows;b++)for(let a=i;a<i+columns;a++){
   const cell=terrainChunks[b*51+a];cells.push(cell);
   cell.block=geo;cell.first=n;cell.loadLow=loadLow;
   for(const face of faces)idx[f++]=n+face;
   for(const point of rim){
    const col=a*12+point%13,row=b*12+12-Math.floor(point/13);
    const k=(row+1)*stride+col+1,X=col*step-448,S=row*step-96;
    const dx=(heights[k+1]-heights[k-1])/(2*step),dz=(heights[k+stride]-heights[k-stride])/(2*step),inv=1/Math.hypot(dx,1,dz);
    pos[n*3]=X;pos[n*3+1]=heights[k];pos[n*3+2]=-S;
    norm[n*3]=-dx*inv;norm[n*3+1]=inv;norm[n*3+2]=dz*inv;
    ao[n]=terrainOcclusion(heights[k],heights[k+1],heights[k-1],heights[k+stride],heights[k-stride],inv);
    uv.set(groundUV(X,S),n*2);
    n++
   }
  }
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.BufferAttribute(norm,3));
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  geo.setAttribute('occlusion',new T.BufferAttribute(ao,1));
  geo.setIndex(new T.BufferAttribute(idx,1));mesh.name='Terrain';mesh.userData.ink=field;
  terrainGroups.push({cells,mesh,far:terrainPatch(i*16-448,j*16-96,columns*16,rows*16,8,true),x:i*16-448+columns*8,s:j*16-96+rows*8,r:8*Math.hypot(columns,rows)})
 }
 // Bake slope and drift masks from the playable ground, before tree shadows.
 // Alpha 0..4 is reserved for the valley, 5..255 encodes exposed rock.
 if(textures.mud){
  const ice=new Float32Array(heights.length),stone=new Float32Array(heights.length);
  for(let j=-1;j<=889;j++)for(let i=0;i<=613;i++){
   const x=i*step-448,s=j*step-96;
   if(s> -47&&s<647&&x<304)continue;
   const k=(j+1)*stride+i+1;
   const slope=Math.hypot(heights[k+1]-heights[k-1],heights[k+stride]-heights[k-stride])/(2*step);
   [ice[k],stone[k]]=alpine(x,s,heights[k],slope)
  }
  // Iterate texels once, including fractional edge rows. Interpolating from
  // shared samples prevents stepped snow bands and single-pixel strips.
  for(let v=233;v<=4083;v++){
   const s=v/3.25-168,z=clamp((s+96)*.75,0,888),row=Math.floor(z),b=z-row;
   for(let u=s> -49&&s<649?1636:128;u<=1761;u++){
    const id=v*2048+u,c=terrain[id],type=c>>>24;
    const x=(u-1024)/2,col=clamp((x+448)*.75,0,612),i=Math.floor(col),a=col-i;
    const mix=seaSmooth(Math.max((s-649)/42,(-s-49)/42,(x-306)/54));
    const edge=seaSmooth(Math.max((s-1040)/48,(-s-49)/47,(x-306)/62));
    if(type===4||type>=2&&type<=3&&edge<.5)continue;
    const k=(row+1)*stride+i+1;
    const snow=(ice[k]*(1-a)+ice[k+1]*a)*(1-b)+(ice[k+615]*(1-a)+ice[k+616]*a)*b;
    const rock=(stone[k]*(1-a)+stone[k+1]*a)*(1-b)+(stone[k+615]*(1-a)+stone[k+616]*a)*b;
    const light=(c>>16&255)*(1-mix)+mix*186;
    terrain[id]=((c&255)*(1-edge))|((snow*255)<<8)|(light<<16)|((5+250*rock*mix)<<24)
   }
  }
 }
 let n=0,shade=new Uint8Array(terrain.length);
 for(let o of [...scenery,...lamps]){
 if(o.bowl)continue;
 if(o.j==null){o.j=9;o.h=1;o.w=.28;let k=bin(o.x,o.s);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o)}
 o.rot=o.j===3||o.j===4||o.j===5?.18+.43*sin(n*17):n*2.399;o.v=n++%3;
 o.y=o.outer?floorLevel(o.x,o.s):o.j<=2?rootLevel(o.x,o.s):altitude(o.x,o.s);
 if(o.j<=5&&!o.court){
  const key=bin(o.x,o.s);
  if(!skylineCells.has(key))skylineCells.set(key,[]);
  skylineCells.get(key).push(o)
 }
 // Keep only soft, directional shade for trees and substantial structures.
 // Never bake a dark disc underneath each stone or tuft of grass.
 if(o.outer||o.j>5)continue;
 const tree=o.j<=2,r=Math.min(5.6,Math.max(.35,o.h*.177));
 const X=1024+o.x*2+(tree?r:0),Y=(o.s+168)*3.25;
 const rx=r*(tree?4.5:3),ry=r*(tree?3.15:4.1);
 for(let j=Math.max(0,Y-ry|0);j<Math.min(4096,Y+ry);j++)for(let i=Math.max(0,X-rx|0);i<Math.min(2048,X+rx);i++){
  const u=(i-X)/rx,v=(j-Y)/ry;
  const d=tree?u*u+(v+.34*u)**2:Math.max(u*u,v*v);
  if(d>=1)continue;
  const light=tree?(.74+.26*sin(i*1.05+j*.71)*cos(.84*j-i*.49)):1;
  const a=j*2048+i;
  shade[a]=Math.max(shade[a],(1-d)**2*light*(tree?72:52))
 }
 }
 for(let a=0;a<shade.length;a++)if(shade[a]){let c=terrain[a];terrain[a]=(c&0xff00ffff)|(((c>>16&255)*(255-shade[a])/255)<<16)}
 // Preserve the collision index and the original order within each bin.
 for(const [key,objects] of buckets){
  const small=objects.filter(o=>o.j>5);
  if(small.length)understoryCells.set(key,small)
 }
 for(const cells of [skylineCells,understoryCells])for(const cell of cells.values()){
  let pad=0;
  for(const o of cell){
   o.viewBound=(o.j<=2?.59:o.j===4?1:.72)*o.h;
   pad=Math.max(pad,o.viewBound*(o.j<=2?1.35:1))
  }
  cell.pad=pad
 }
 indexVistas();
 for(let j of [0,1,2,10])for(let i=0;i<3;i++)libraryMesh(j,2,i)
}

// Reuse a bounded list of visible references, never allocate per-plant
// tuples or modify the order of the collision bins.
const plantList=[];
function drawVillage(zoom,shoulder){
 let soft=typeof gpu==='undefined'||!gpu,scale=typeof scale3==='undefined'||!opts.adaptive?1:scale3,low=soft&&scale<.75;
 const stressed=opts.adaptive&&scale<.56;
 const quality=sceneDetail(),near=[12,18,25][quality],far=[30,42,55][quality];
 const nearGround=soft?Math.min(low?29:43,[18,29,43][quality]):[42,68,opts.quality===3?112:85][quality];
 const end=mireMix>.98?120:landReach,fov=.5*W/F,corner=Math.hypot(fov,1);
 if(!soft)drawGround(end,fov,corner,nearGround,soft,stressed);
 let list=plantList;list.length=0;
 // Keep distant buildings and canopy in a sparse index, separate from ground litter.
 const range=soft?(low?82:108):205;
 function collect(o){
 let dx=o.x-viewX,ds=o.s-viewS,x=dx*U-ds*V,s=ds*U+dx*V,h=o.h;
 if((o.j===3||o.j===4)&&dx*dx+ds*ds>=buildingRange(soft)**2)return;
 const bound=o.viewBound;
 if(o.j<=2){
  if(s< -bound||dx*dx+ds*ds>range*range||Math.abs(x)>Math.max(0,s)*fov+bound*1.35)return;
 }else{
  if(s< -Math.min(2,bound)||s>(o.j<=5?(soft?183:332):!soft?92:o.j===12?37:h<1.5?(low?19:34):h<4?55:88)||Math.abs(x)>Math.max(s,0)*fov+bound)return;
 }
 if(soft&&stressed&&o.j===12&&s>14)return;
 // Use a world-space range so rotating the view cannot reveal a cutoff.
 let fade=0;
 if(o.j>5&&!soft){
  const reach=o.j===12?(stressed?19:43):h<1.5?41:h<4?66:92;
  const d2=dx*dx+ds*ds;
  if(d2>=reach*reach)return;
  if(d2>(.71*reach)**2)fade=clamp((Math.sqrt(d2)/reach-.71)/.29,0,1)
 }
 o.viewDepth=s;o.viewBlend=fade;list.push(o)
 }
 // Project the entire 24 m cell before touching any of its contents.
 // Include the largest crown, with the same padding as the per-object test.
 const extent=12*(Math.abs(U)+Math.abs(V));
 function scan(cells,span){
  const x0=Math.floor((viewX-span)/24),x1=Math.floor((viewX+span)/24);
  const s0=Math.floor((viewS-span)/24),s1=Math.floor((viewS+span)/24);
  for(let j=s0;j<=s1;j++)for(let i=x0;i<=x1;i++){
   const cell=cells.get(i+j*64);if(!cell)continue;
   const x=i*24+12-viewX,z=j*24+12-viewS,far=z*U+x*V+extent;
   if(far< -cell.pad||Math.abs(x*U-z*V)>Math.max(0,far)*fov+extent+cell.pad)continue;
   for(let n=0;n<cell.length;n++)collect(cell[n])
  }
 }
 scan(understoryCells,92);
 scan(skylineCells,buildingRange(soft)+26);
 // WebGL already regroups by geometry and resolves depth in hardware.
 if(soft)list.sort((a,b)=>a.viewDepth-b.viewDepth);
 for(let o of list){
 const s=o.viewDepth,fade=o.viewBlend;
 const radius=o.j<=2?Math.sqrt((o.x-viewX)**2+(o.s-viewS)**2):0;
 let detail=o.j<=2?sceneryDetail(o,radius,soft,low):s>(low?7:10);
 if(soft&&o.j<=2&&quality<2)detail=Math.max(detail,radius>(quality?18:12)?2:radius>(quality?7:4)?1:0);
 if(soft&&o.species===13&&s>12)detail=2;
 if(stressed&&soft&&o.j<=2&&s>13)detail=2;
 if(o.drowned){
  if(s>(soft?34:52)&&mireMix>.85)continue;
  const snag=marshPlant('Alder',o.v);
  for(const part of snag.children)part.userData.planted=true;
  snag.position.set(o.x,o.y,-o.s);snag.rotation.y=o.rot;
  snag.scale.setScalar(.62+o.h*.061);snag.updateMatrixWorld();drawTree(snag);continue
 }
 if(!soft&&o.j<=2){
  // Complementary masks switch meshes without ever showing a transparent trunk.
  if(radius>=near-3&&radius<=near+3||radius>=far-7&&radius<=far+7){
   const tier=radius<(near+far)*.5?0:1,blend=tier?(radius-far+7)/14:(radius-near+3)/6;
   drawPlant(o,tier,blend);drawPlant(o,tier+1,blend-1);continue
  }
  detail=radius<near?0:radius<far?1:2
 }
 // Clear only foliage between the lens and the performance. Fade the same
 // instances back in on the return trip, leaving world collision untouched.
 if(typeof concert!=='undefined'&&concert&&o.j<=2&&s<13){
  const side=Math.abs((o.x-viewX)*U-(o.s-viewS)*V);
  const covered=1-seaSmooth((side-3.7)/1.6);
  stageFade=seaSmooth(concert.mix*3)*covered;
  if(stageFade<1)drawPlant(o,detail,fade);
  stageFade=0
 }else drawPlant(o,detail,fade)
 }
 if(soft){
  drawGround(end,fov,corner,nearGround,soft,stressed);
  drawMountains()
 }
 drawVistas(soft,low,fov,range)
}
function drawGround(end,fov,corner,nearGround,soft,stressed){
 drawOuter(end,fov);
 for(const block of terrainGroups){
  const bx=block.x-viewX,bs=block.s-viewS,depth=bs*U+bx*V;
  if(depth< -block.r||depth>end+block.r||Math.abs(bx*U-bs*V)>depth*fov+block.r*corner+1)continue;
  const range2=bx*bx+bs*bs;
  if(range2>(end+block.r)**2)continue;
  if(range2>((soft&&stressed?140:soft?260:475)+block.r)**2){drawGeometry(block.far,false,0);continue}
  if(depth>nearGround+block.r){drawGeometry(block.mesh,false,0);continue}
  for(const c of block.cells){
   const dx=c.x-viewX,ds=c.s-viewS,d=ds*U+dx*V;
   if(d< -13||d>end+13||Math.abs(dx*U-ds*V)>d*fov+12*corner+1)continue;
   if(d>nearGround){
    if(!c.low)c.loadLow();
    drawGeometry(c.low,false,0)
   }else{
    if(c.load)c.load();
    drawGeometry(c.mesh,false,0)
   }
  }
 }
}
// Euler XYZ, exactly as in the shared mesh. Cache the fixed yaw and
// write the scaled basis directly without dirtying a scene hierarchy.
function treeWind(o,m,t){
 const a=.002*sin(t*.85+o.s),b=.0025*sin(t*.61+o.x);
 const c=cos(a),s=sin(a),u=cos(b),v=sin(b),h=o.h;
 const r=o.yawCos??=cos(o.rot),q=o.yawSin??=sin(o.rot);
 m[0]=h*r*u;m[1]=h*(c*v+s*u*q);m[2]=h*(s*v-c*u*q);
 m[4]=-h*r*v;m[5]=h*(c*u-s*v*q);m[6]=h*(s*u+c*v*q);
 m[8]=h*q;m[9]=-h*s*r;m[10]=h*c*r;
 m[12]=o.x;m[13]=o.y;m[14]=-o.s;m[15]=1
}
function drawPlant(o,detail,blend){
 let model=libraryMesh(o.species??o.j,detail,o.v);
 if(o.j<=2&&!model.userData.planted){
  model.userData.planted=true;
  for(const part of model.children)part.userData.planted=true
 }
 // bakeScenery already put every part into the same local space.
 // Build a single transform for the entire plant, including both LODs.
 let matrix=o.plantMatrix;
 if(!matrix||o.j<=2&&o.windFrame!==now){
  if(!matrix){
   matrix=o.plantMatrix=new T.Matrix4();
   matrix.elements=new Float32Array(16)
  }
  if(o.j<=2){
   treeWind(o,matrix.elements,now);o.windFrame=now
  }else{
   matrix.makeRotationY(o.rot);
   matrix.scale(model.scale.setScalar(o.h));matrix.setPosition(o.x,o.y,-o.s)
  }
 }
 if(typeof gpu!=='undefined'&&gpu?.plant)return gpu.plant(model,matrix.elements,blend);
 for(const part of model.children){
  part.userData.blend=blend;
  part.matrixWorld.copy(matrix);
  drawGeometry(part,false,0)
 }
}

// Needle fans are ridged, drooping meshes fixed to each branch, including
// the far tier. Their silhouette never rotates to face the camera.
function conifer(fir,lod,v,snow=false){
 const g=joint(null,fir?'Caucasian fir':'Oriental spruce'),far=lod===2,seed=v*2.9+.7,lean=.023*sin(seed);
 const bark=ink('colchis',16,18,602,605,0,fir?0x988775:0xa9947b);
 const leaf=ink('grove',559,132,690,228,0,fir?0x547967:0x436457);
 let p=[],rs=[],n=far?4:lod?7:14;
 for(let j=0;j<=n;j++){let t=j/n;p.push([lean*t*t,.999*t-.012,.012*sin(t*4)*t]);rs.push(.002+.026*(1-t)+.018*Math.exp(-t*21))}
 p.unshift([0,-.059,0]);rs.unshift(.04);
 sweepTree(g,'Furrowed trunk',bark,p,rs,lod?6:12,v);
 if(!far)for(let j=0;j<(lod?4:7);j++){
  let a=j*2.4+seed,c=cos(a),s=sin(a);
  sweepTree(g,'Moss root',bark,[[0,.09,0],[.037*c,.009,.037*s],[.068*c,.001,.068*s],[.107*c,-.03,.107*s]],[.018,.014,.009,.002],lod?4:7,j)
 }
 if(snow){
  // A dense inner crown joins the whorls even at the far detail tier.
  form(g,'Inner needles',leaf,[[1,.001,.001],[.79,.048,.048],[.47,.105,.105],[.19,.132,.132],[.15,.058,.058]],far?6:12,(p,a,j)=>{
   let f=.87+.12*sin(3*a+v+j*.3);
   p[0]=p[0]*f+lean*p[1]**2;p[2]=p[2]*f+.012*sin(p[1]*4)*p[1]
  })
 }
 let layers=far?(snow?6:8):lod?10:13;
 for(let k=0;k<layers;k++){
  let h=(fir?.21:.15)+k*(fir?.79:.85)/layers,w=(fir?.213:.176)*(1-h)**.76+.013;
  if(snow){
   let a=(1-h)**.72*.235+.011,mid=lean*h*h;
   let whorl=(p,t,j)=>{
    let f=1+.16*sin(5*t+seed+k*3)+.09*cos(11*t+k);
    p[0]=mid+p[0]*f;p[2]=p[2]*f+.012*sin(h*4)*h;
    p[1]-=j*(.009*f+.009*sin(7*t+k))
   };
   form(g,'Winter boughs',leaf,[[h+.073,a*.21,a*.21],[h+.005,a*.87,a*.87],[h-.026,a,a]],far?6:18,whorl);
   form(g,'Snow layer',k%3===0?frost:snowCap,[[h+.103,a*.11,a*.11],[h+.026,a*.76,a*.76],[h+.005,a*.92,a*.92]],far?6:18,whorl)
  }
  if(snow&&far)continue;
  let count=far?5:lod?6:8;
  for(let j=0;j<count;j++){
   let a=seed+k*2.4+j*2*pi/count,c=cos(a),s=sin(a),len=w*(.82+.19*sin(j*7+k*3+seed)),dy=(fir?.18:-.32)*len;
   function point(t,u=0){let d=len*t,b=u*len*(.4+.18*t);return [lean*h*h+c*d-s*b,h+dy*t-.19*len*sin(pi*t)+.024*t*t-.04*Math.abs(u),s*d+c*b+.012*sin(h*4)*h]}
   if(!lod&&k<10)sweepTree(g,'Swept branch',bark,[point(0),point(.53),point(1)],[.005,.003,.0006],5,k);
   if(snow&&!far&&(k+j+v)%6!==0){
    grid(g,'Fresh powder',k%3===1?frost:snowCap,far?1:2,lod?2:4,(u,t)=>{
     let e=(u*2-1)*(1-t*t)*.77,q=point(t*.91,e);
     q[1]+=.004+.012*(1-Math.abs(e))+(far?.038*(1-t):0);
     return q
    })
   }
   grid(g,'Evergreen needle spray',leaf,far?1:lod?2:4,lod?2:5,(u,t,i,l)=>{
    let edge=(2*u-1)*(1-t*t)*(.8+.18*sin(l*11+j));let q=point(t,edge);
    if(far)q[1]+=.038*(1-t);else q[1]+=.012*sin(i*15+l*5+k)*Math.abs(edge);
    return q
   })
  }
 }
 return g
}
function woodlandFloor(v){
 const g=joint(null,'Fallen timber'),moss=ink('colchis',36,39,520,601,0,0x86a76c);
 sweepTree(g,'Nurse log',moss,[[-.5,.033,0],[-.18,.064,.035],[.26,.045,-.044],[.5,.042,-.04]],[.07,.066,.058,.046],8,v);
 for(let j=0;j<6;j++){
  let x=.31*sin(3*j+v),z=.07+.08*sin(j*7),h=.09+j*.007;
  rod(g,'Stalk',paint(0xcca874),[x,.03,z],[x,h,z],.009,.006,5);
  oval3(g,'Mushroom',paint(0xba6137),x,h,z,.031,.017,.031,7,4)
 }
 return g
}
function distantOak(j,v){
 let g=joint(null,'Woodland canopy'),m=ink('grove',565,113,665,208,0,j===2?0x496544:0x849661);
 let seed=v*3.72+j*5;
 sweepTree(g,'Trunk',bark3,[[0,-.04,0],[0,.35,0],[.05*sin(seed),.88,0]],[j===2?.08:.044,j===2?.05:.03,.009],5);
 for(let k=0;k<6;k++){
 let a=seed+k*2.399,h=.48+k*.084,x=.32*cos(a),z=.32*sin(a);
 rod(g,'Bough',bark3,[0,h-.16,0],[x,h,z],.022,.008,4);
 oval3(g,'Crown',m,x,h+.06,z,.21,.095,.2,5,3)
 }
 return g
}
function sceneryDetail(o,d,soft,low){
 const near=soft?(low?5.8:9):25,far=soft?(low?14:22):55;
 // Schmitt trigger bands stop rapid swaps at each threshold.
 if(o.tier===0&&d<near+2)return 0;
 if(o.tier===2&&d>far-3)return 2;
 return o.tier=d<near-1?0:d>far+1?2:1
}

// Island tiles use local UVs for sand and vegetation.
const fieldCache=new Map();
function meadowTexture(a){
 const key=a?'atoll'+islands.indexOf(a):'meadow';
 if(textures[key])return key;
 const size=a?1024:512,data=new Uint32Array(size*size);
 let seed=9871;
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const x=a?a.x+(i-512)*.3125:i,s=a?a.s+(j-512)*.3125:j;
  const index=(j&511)*512+(i&511),g=textures.grass?.[index]??0xff436857,m=textures.mud?.[index]??0xff4a6274;
  seed=Math.imul(seed,1664525)+1013904223|0;
  const noise=(seed>>>24)/255-.5;
  const soil=seaSmooth((sin(i*pi/64+.8*cos(j*pi/32))+cos(j*pi/128+sin(i*pi/128))+noise-.72)*.84)*.82;
  const sand=a?seaSmooth((13-reef(a,x,s)+2*sin(.71*s)+noise*3)/7):0;
  let pixel=0xff000000;
  for(let c=0;c<3;c++){
   const v=(g>>8*c&255)*(1-soil)+(m>>8*c&255)*soil;
   const green=v*(a?(c===0?.68:c===1?1.12:.79):.94)+noise*19;
   pixel|=clamp(Math.round(green*(1-sand)+((c===0?210:c===1?185:127)+noise*44)*sand),0,255)<<(c*8)
  }
  data[j*size+i]=pixel
 }
 atlasSize[key]=[size,size];textures[key]={w:size,h:size,data,repeat:!a};return key
}
function outerTile(x,s,a){
 const id=x+8192*s;
 let mesh=fieldCache.get(id);
 if(mesh){fieldCache.delete(id);fieldCache.set(id,mesh);return mesh}
 if(!a)return terrainPatch(x,s,48,48,4);
 const key=meadowTexture(a),width=textures[key].w;
 mesh=grid(joint(null,'Frontier'),'Turf',ink(key,0,0,width-1,width-1),24,24,(u,v)=>{
  const X=x+48*u,S=s+48*(1-v);
  return [X,altitude(X,S),-S,.5+(X-a.x)/320,.5+(S-a.s)/320]
 });
 const {position,normal}=mesh.geometry.attributes;
 for(let i=0;i<position.count;i++){
  const X=position.getX(i),S=-position.getZ(i);
  const dx=altitude(X-2,S)-altitude(X+2,S),dz=altitude(X,S+2)-altitude(X,S-2);
  const k=1/Math.hypot(dx,4,dz);normal.setXYZ(i,dx*k,4*k,dz*k)
 }
 if(fieldCache.size>=580)fieldCache.delete(fieldCache.keys().next().value);
 fieldCache.set(id,mesh);return mesh
}
// Reduce the island interiors behind the new groves. Retain all 24 samples
// on every edge, so coarse shores still meet the detailed island tiles.
const islandLod=new WeakMap();
function distantIslet(mesh){
 if(islandLod.has(mesh))return islandLod.get(mesh);
 const ids=[],indices=[],remap=new Map();
 function vertex(i){
  if(!remap.has(i)){remap.set(i,ids.length);ids.push(i)}
  return remap.get(i)
 }
 for(let y=0;y<24;y+=4)for(let x=0;x<24;x+=4){
  const a=y*25+x,ring=[a,a+100,a+104,a+4,a];
  if(x&&y&&x<20&&y<20){
   indices.push(...[a,a+100,a+4,a+4,a+100,a+104].map(vertex));continue
  }
  for(let edge=0;edge<4;edge++){
   const n=[x===0,y===20,x===20,y===0][edge]?4:1;
   const step=(ring[edge+1]-ring[edge])/n;
   for(let i=0;i<n;i++)indices.push(vertex(a+52),vertex(ring[edge]+step*i),vertex(ring[edge]+step*(i+1)))
  }
 }
 const geo=new T.BufferGeometry();
 for(const name of ['position','uv','normal']){
  const source=mesh.geometry.attributes[name],n=source.itemSize,out=new Float32Array(ids.length*n);
  ids.forEach((i,j)=>out.set(source.array.subarray(i*n,i*n+n),j*n));
  geo.setAttribute(name,new T.BufferAttribute(out,n))
 }
 geo.setIndex(indices);
 const low=new T.Mesh(geo,mesh.material);low.name=mesh.name;low.userData.ink=mesh.userData.ink;
 islandLod.set(mesh,low);return low
}
function drawOuter(clip,fov){
 const reach=clip,margin=36*Math.hypot(1,fov);
 const visible=(x,s)=>{
  const dx=x+24-viewX,dz=s+24-viewS,d=dx*V+dz*U;
  return d>=-35&&dx*dx+dz*dz<(clip+35)**2&&Math.abs(dx*U-dz*V)<d*fov+margin
 };
 for(const a of islands){
  const d2=(viewX-a.x)**2+(viewS-a.s)**2;
  if(d2>(reach+190)**2)continue;
  for(let j=-3;j<3;j++)for(let i=-3;i<3;i++){
   const x=a.x+i*48,s=a.s+j*48;
   if(visible(x,s)){
    const mesh=outerTile(x,s,a);
    drawGeometry((x+24-viewX)**2+(s+24-viewS)**2>340**2?distantIslet(mesh):mesh,false,0)
   }
  }
  if(d2<435**2)drawGrove(a,fov)
 }
}

// Distant woodland and town silhouettes. Each shape has one indexed mesh.
// All copies of a shape share a GPU draw and a fixed world-space transform.
const vistas=[],vistaModels=new Map();
function vistaModel(shape){
 if(vistaModels.has(shape))return vistaModels.get(shape);
 const colors=[0x44372a,0x142b24,0x1b392d,0x2b482c,0x42603a,0x637b42,0x698373,0xcad8da,
  0xdbc090,0xc6aa7c,0x94806b,0x56453d,0x774136,0x4e5155,0xdbe2e4,0x342e2b,
  0xa01e25,0xf3c866,0xe6cc9f,0x52673d,0x40572b,0x3e5843,0x31514b,0x75834a];
 if(!textures.vista)textures.vista={w:colors.length,h:1,data:Uint32Array.from(colors,c=>0xff000000|(c&255)<<16|(c&65280)|(c>>16))};
 const xyz=[],uv=[],idx=[];
 // Horizontal rings in local metres. A single pole terminates each pointed roof.
 function solid(sides,rows,offset=0){
  let last;
  for(let [y,w,d,color,x=0,z=0] of rows){
   const first=xyz.length/3;
   for(let i=0;i<(w?sides:1);i++){
    const a=(i+.5)*pi*2/sides+offset;
    const twig=shape<6&&w>.08?sin(17*a+shape+11*y):0;
    xyz.push(x+w*sin(a)*(1+.2*twig),y+.068*twig,z+d*cos(a)*(1+.14*twig));uv.push((color+.5+.48*twig)/colors.length,.5)
   }
   if(last!==undefined)for(let i=0;i<sides;i++){
    const j=(i+1)%sides;
    idx.push(last+i,last+j,first+(w?j:0));
    if(w)idx.push(last+i,first+j,first+i)
   }
   last=first
  }
 }
 function box(y,h,w,d,c,t=1,x=0,z=0){
  const a=w*.707107,b=d*.707107;
  solid(4,[[y,a,b,c,x,z],[y+h,a*t,b*t,c,x,z],[y+h,0,0,c,x,z]])
 }
 if(shape>=14){
  // At sea-crossing distances the crown is only a few pixels wide.
  // Closed, asymmetric crowns retain depth and parallax with 11 triangles.
  const pine=shape===14,snow=shape===15;
  solid(3,[[-.15,.046,.046,0],[.69,0,0,0]]);
  const a=xyz.length/3;
  const w=pine||snow?.214:.534,b=pine||snow?.33:.64;
  for(const [x,y,z,c] of [[0,b-.29,0,1],[w,b,0,3],[0,b+.07,-w,2],[-w,b+.05,0,3],[0,b-.04,w,2],[.036,1.04,0,snow?7:pine?4:5]]){
   xyz.push(x,y,z);uv.push((c+.5)/colors.length,.5)
  }
  for(let i=1;i<=4;i++){
   const j=i%4+1;
   idx.push(a,a+j,a+i,a+i,a+j,a+5)
  }
 }else if(shape===13){
  solid(3,[[-.12,.023,.023,0],[.9,.013,.013,0,.115]]);
  solid(5,[[.74,.08,.08,2,.11],[.87,.33,.29,4,.11],[1.06,0,0,5,.14]]);
 }else if(shape<6){
  const pine=shape<3,snow=shape===2;
  solid(3,[[-.17,.04,.04,0],[.64,0,0,0]]);
  if(pine){
   const w=shape===1?.205:.165;
   solid(5,[[.11,w*.79,w*.79,1],[.28,w,w,2],[.68,w*.51,w*.53,snow?6:3,.015],[1,0,0,snow?7:4,.023]])
  }else{
   const w=shape===4?.5:.435;
   solid(5,[[.27,.135,.12,1],[.55,w,w*.92,shape===3?2:3],[.83,w*.78,w*.67,shape===4?3:4,.06],[1.01,0,0,shape===5?5:4,-.05]])
   if(shape!==3)solid(4,[[.45,.09,.09,1,-.19],[.68,.29,.25,3,-.24],[.91,0,0,4,-.26]],.25)
  }
 }else if(shape===6){
  box(-.17,.95,1,1,9);box(.78,.26,1.15,1.15,12,.12)
 }else if(shape===7){
  box(-.15,1.04,1,1,8,.81);box(.78,.1,.94,.94,11);box(.89,.115,1.12,1.12,13,.1)
 }else if(shape===8){
  box(-.09,1.09,1,1,8,.79);box(.98,.1,.91,.91,10);box(1.08,.02,.94,.94,9)
 }else if(shape===9){
  box(-.14,1.14,1,1,9);box(.94,.1,1,1,18)
 }else if(shape===10||shape===11){
  box(-.21,1.21,1,1,10);box(1,shape===10?.07:.145,1.1,1.1,14,shape===10?1:.13)
 }else if(shape===12){
  box(13,21,15.8,15.8,8,.79);box(34,2,13.6,13.6,10);
  for(const k of [-1,1]){
   const y=k===1?5.56:7.96,h=k===1?14:18;
   box(y,h,10.1,10.1,8,.79,k*16.53);box(y+h,2,9,9,10,1,k*16.53)
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(idx);geo.computeVertexNormals();
 vistaModels.set(shape,geo);return geo
}
function indexVistas(){
 vistas.length=0;
 const tiles=new Map(),canopies=new Set(),groves=new Set();
 function put(x,s,y,w,h,d,angle,shape,island=false){
  const forest=shape<6||island,key=Math.floor(x/96)+64*Math.floor(s/96);
  let tile=tiles.get(key);
  if(!tile){tile={x:96*Math.floor(x/96)+48,s:96*Math.floor(s/96)+48,items:[]};tiles.set(key,tile);vistas.push(tile)}
  const matrixWorld=new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(w,h,d));
  matrixWorld.setPosition(x,y,-s);matrixWorld.elements=new Float32Array(matrixWorld.elements);
  const obj={geometry:vistaModel(shape),matrixWorld,name:forest?'Forest skyline':'Town skyline',userData:{ink:ink('vista',0,0,23,0),blend:0}};
  // Retain a representative from each grove all the way to the horizon.
  // Thin subordinate crowns first. Never thin buildings.
  let tier=0;
  if(forest){
   const grove=Math.floor(x/17)+128*Math.floor(s/17),crown=Math.floor(x/11)+128*Math.floor(s/11);
   tier=!groves.has(grove)?0:!canopies.has(crown)?1:2;
   groves.add(grove);canopies.add(crown)
  }
  const far=forest&&!island?vistaModel(shape===2?15:shape<2?14:16):obj.geometry;
  tile.items.push({x,s,y,h,forest,tier,obj,r:shape===12?14:Math.max(w,d)*.78+1,island,mid:obj.geometry,far})
 }
 // A representative tree per patch keeps a few tall outliers from
 // completely hiding the ridge behind a forest at kilometre distances.
 const ordered=scenery.filter(o=>o.j<=4&&!o.court&&!o.drowned);
 ordered.sort((a,b)=>Math.abs(a.h-14)-Math.abs(b.h-14));
 for(const o of ordered){
  if(o.j<=2){
   const shape=o.species===13?2:o.species===10?1:o.species===0?0:3+o.v;
   put(o.x,o.s,o.y,o.h,o.h,o.h,o.rot,shape)
  }else{
   const tower=o.j===3;
   put(o.x,o.s,o.y,o.h*(tower?.334:1.19),o.h,o.h*(tower?.334:1.03),o.rot,tower?7:6)
  }
 }
 for(const a of islands)for(const o of a.trees||[]){
  if(o.kind===2)continue;
  put(o.x,o.s,o.y,o.h*(o.kind?.76:1),o.h,o.h*(o.kind?.76:1),o.rot,o.kind?5:13,true)
 }
 for(const o of structures){
  if(!o.outline)continue;
  const [w,h,d,shape,rot=0]=o.outline;
  put(o.x,o.s,altitude(o.x,o.s),w,h,d,rot,shape)
 }
}
// The CPU already has terrain depth. Reject a tree only if its entire
// projected box is hidden, including the crown and the sunken trunk.
function hiddenCrown(o,x,d){
 const near=d-o.r,far=d+o.r;
 if(near<1)return false;
 const left=x-o.r,right=x+o.r,top=cam.y-o.y-o.h*1.22,bottom=cam.y-o.y+o.h*.22;
 const a=Math.max(0,Math.floor(W*.5+F*left/(left<0?near:far)));
 const b=Math.min(W-1,Math.ceil(W*.5+F*right/(right>0?near:far)));
 const c=Math.max(0,Math.floor(cam.hz+F*top/(top<0?near:far)));
 const e=Math.min(H-1,Math.ceil(cam.hz+F*bottom/(bottom>0?near:far)));
 const z=1/near;
 for(let j=c;j<=e;j++)for(let i=j*W+a,end=j*W+b;i<=end;i++)if(depth[i]<z)return false;
 return true
}
function drawVistas(soft,low,fov,treeLimit){
 if(mireMix>.98||roomMix>.99)return;
 const corner=Math.hypot(1,fov),reach=landReach-10;
 const fineRange=Math.min(low?168:soft?290:405,[142,224,405][sceneDetail()]);
 for(const tile of vistas){
  const dx=tile.x-viewX,ds=tile.s-viewS,depth=dx*V+ds*U;
  if(depth< -101||Math.abs(dx*U-ds*V)>depth*fov+101*corner||dx*dx+ds*ds>(reach+101)**2)continue;
  for(const item of tile.items){
   const x=item.x-viewX,s=item.s-viewS,d=x*V+s*U;
   if(d< -item.r||Math.abs(x*U-s*V)>d*fov+item.r*corner)continue;
   const start=item.island?(soft?88:215):item.forest?(soft?treeLimit:176):buildingRange(soft);
   const stop=!item.tier?reach:item.tier===1?(soft?low?310:455:570):(soft?low?151:215:420);
   const r2=x*x+s*s;
   if(r2<start*start||r2>stop*stop)continue;
   if(soft&&item.forest&&hiddenCrown(item,x*U-s*V,d))continue;
   const r=Math.sqrt(r2);
   item.obj.geometry=r>fineRange?item.far:item.mid;
   // Fade small groups out over a band instead of switching a whole tile.
   item.obj.userData.blend=!soft&&item.forest&&!item.island&&r<treeLimit?seaSmooth((r-start)/(treeLimit-start))-1:item.tier?seaSmooth((r/stop-.78)/.22):0;
   drawGeometry(item.obj,false,0)
  }
 }
}
