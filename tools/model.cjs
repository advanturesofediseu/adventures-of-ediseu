// Export the campaign rig directly as a GLB, including joint animation clips.
const fs=require('fs'),path=require('path'),out=path.resolve(process.argv[2]);
process.chdir(path.join(__dirname,'../dist'));
const T=require(path.resolve('three.js')),pi=Math.PI,cos=Math.cos,sin=Math.sin,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const type=process.argv[3]||'ediseu';
const code=['figures','village'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n');
const {human,pose,actor,beast,mount,horsePose,build3,tree3,shrub,sword3}=new Function('T','pi','cos','sin','clamp',code+';return {human,pose,actor,beast,mount,horsePose,build3,tree3,shrub,sword3}')(T,pi,cos,sin,clamp);
let r,horse,a=actor(type);
const buildings={tower:3,cottage:4,cross:5,brazier:9};
if(['ediseu','saba','raider','stranger','devi'].includes(type)){
 r=type==='devi'?beast():human(type==='ediseu'?'Ediseu':type);
 r.body.scale.setScalar(({saba:.901,raider:.98,devi:2.04})[type]||1);
 pose(r,a,0)
}else if(type==='bay'||type==='grey'){
 horse=mount(type==='grey');r={body:horse.g}
}else if(type in buildings){
 r={body:build3(buildings[type])};r.body.scale.setScalar(({tower:14,cottage:6,cross:3,brazier:1})[type])
}else if(type==='sword'){r={body:sword3(null)};r.body.rotation.set(0,0,0);r.body.position.set(0,1,0)}
else if(type==='rock')r={body:shrub(6,false,1)}
else if(['oak','pine','ancient'].includes(type)){
 r={body:tree3(({pine:0,oak:1,ancient:2})[type],false,0)};
 r.body.scale.setScalar(12)
}else throw Error(type);
function image(source){
 if(!['monster','guards','riders','soils','grove'].includes(source))return fs.readFileSync(source+'.png')
 const input=source+(source==='grove'?'.png':'.webp');
 let args=source==='grove'?['-fuzz','17%','-transparent','white']:[];
 return require('child_process').execFileSync('convert',[input,...args,'-strip','png:-'],{maxBuffer:24e6})
}
const file={asset:{version:'2.0',generator:'Adventures of Ediseu'},scene:0,scenes:[{nodes:[0]}],nodes:[],meshes:[],accessors:[],bufferViews:[],textures:[],images:[],materials:[],animations:[],buffers:[{}]};
const chunks=[],mats={},textures={},ids=new Map();let length=0,triangles=0;
function view(data){
 const bin=Buffer.from(data.buffer,data.byteOffset,data.byteLength),n=bin.length;
 chunks.push(bin,Buffer.alloc((-n)&3));let index=file.bufferViews.push({buffer:0,byteOffset:length,byteLength:n})-1;
 length+=n+((-n)&3);return index
}
function acc(buf,dim,bounds=false){
 const obj={bufferView:view(buf),componentType:buf instanceof Float32Array?5126:buf instanceof Uint16Array?5123:5125,count:buf.length/dim,type:['','SCALAR','VEC2','VEC3','VEC4'][dim]};
 if(bounds){
 obj.min=Array(dim).fill(Infinity);obj.max=Array(dim).fill(-Infinity);
 buf.forEach((x,i)=>{let j=i%dim;obj.min[j]=Math.min(x,obj.min[j]);obj.max[j]=Math.max(x,obj.max[j])})
 }
 return file.accessors.push(obj)-1
}
function mat(m){
 let key=[m.source,m.shine,m.tint,m.cut].join('/');if(key in mats)return mats[key];
 let p={metallicFactor:.56*m.shine,roughnessFactor:.94-.57*m.shine};
 if(m.source!=='solid'){
 if(!(m.source in textures)){
 let i=file.images.push({bufferView:view(image(m.source)),mimeType:'image/png',name:m.source})-1;
 textures[m.source]=file.textures.push({source:i})-1
 }
 p.baseColorTexture={index:textures[m.source]}
 }
 p.baseColorFactor=[...new T.Color(m.tint).toArray(),1];
 return mats[key]=file.materials.push({doubleSided:true,...(m.cut?{alphaMode:'MASK'}:{}),name:m.source+' '+m.tint.toString(16),pbrMetallicRoughness:p})-1
}
function visit(o){
 let n={name:o.name,translation:o.position.toArray(),rotation:o.quaternion.toArray(),scale:o.scale.toArray()};
 let num=file.nodes.push(n)-1;ids.set(o,num);
 if(o.isMesh){
 let g=o.geometry,b=g.attributes;
 let norm=b.normal.array.slice();
 for(let i=0;i<norm.length;i+=3){let q=Math.hypot(norm[i],norm[i+1],norm[i+2]);if(q<.00001)norm[i+1]=1;else for(let k=0;k<3;k++)norm[i+k]/=q}
 let attrs={POSITION:acc(b.position.array,3,true),NORMAL:acc(norm,3)};
 if(o.userData.ink.source!=='solid')attrs.TEXCOORD_0=acc(b.uv.array,2);
 let primitive={attributes:attrs,indices:acc(g.index.array,1),material:mat(o.userData.ink)};
 n.mesh=file.meshes.push({name:o.name,primitives:[primitive]})-1;triangles+=g.index.count/3
 }
 if(o.children.length)n.children=o.children.map(visit);
 return num
}
visit(r.body);
let clips=r.arms?[['Idle',6.28],['Walk',.879]]:horse?[['Trot',.55],['Gallop',.428]]:[];
const strikes=['Cross cut','Backhand','Overhead'];
if(r.arms&&type==='devi')clips.push(['Club swing',.65]);
else if(r.arms){
 clips.push(['Run',.492]);
 if(type!=='saba'&&type!=='stranger')for(let name of strikes)clips.push([name,.49]);
}
if(!clips.length)delete file.animations;
for(const [name,duration] of clips){
 let animation={name,channels:[],samplers:[]},frames=40,times=Array.from({length:frames+1},(_,i)=>duration*i/frames);
 let input=acc(new Float32Array(times),1,true);
 let tracks=[...ids.keys()].filter(o=>!o.isMesh||o===r.arms?.[0].sword).map(o=>({o,rotation:[],translation:[]}));
 for(let t of times){
 a.phase=2*pi*t/duration;a.speed=({Walk:2.06,Run:5.55,Trot:6.3,Gallop:13.8})[name]||0;
 a.combo=Math.max(0,strikes.indexOf(name));
 a.attack=(strikes.includes(name)||name==='Club swing')?Math.max(0,.49-t):0;
 if(!horse)pose(r,a,name==='Idle'?t:0);
 else horsePose(horse,a.phase,a.speed,0);
 for(let tr of tracks){tr.rotation.push(...tr.o.quaternion.toArray());tr.translation.push(...tr.o.position.toArray())}
 }
 for(let tr of tracks)for(let path of ['rotation','translation']){
 let dim=path==='rotation'?4:3,buf=tr[path];
 for(let k=0;k<dim;k++)buf[buf.length-dim+k]=buf[k];
 if(!buf.some((x,i)=>Math.abs(x-buf[i%dim])>.00001))continue;
 let sampler=animation.samplers.push({input,output:acc(new Float32Array(buf),dim)})-1;
 animation.channels.push({sampler,target:{node:ids.get(tr.o),path}})
 }
 file.animations.push(animation)
}
file.buffers[0].byteLength=length;
let json=Buffer.from(JSON.stringify(file)),txt=Buffer.concat([json,Buffer.alloc((-json.length)&3,32)]);
let u32=(...a)=>Buffer.from(new Uint32Array(a).buffer);
fs.writeFileSync(out,Buffer.concat([u32(0x46546c67,2,28+txt.length+length,txt.length,0x4e4f534a),txt,u32(length,0x004e4942),...chunks]));
console.info(file.meshes.length,'meshes',triangles,'triangles',file.animations?.map(x=>x.name))
