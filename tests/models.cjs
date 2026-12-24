const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
process.chdir(path.resolve(__dirname,'../dist'));
const code=['figures','village'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n');
const T=require(path.resolve('three.js'));
const {actor,human,mount,horsePose,beast,pose,libraryMesh}=new Function('T','pi','cos','sin','clamp',code+';return {actor,human,mount,horsePose,beast,pose,libraryMesh}')(T,Math.PI,Math.cos,Math.sin,(x,a,b)=>Math.min(b,Math.max(a,x)));
function verify(root){
 root.updateMatrixWorld();
 let tris=0;
 root.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry;
  assert.equal(g.attributes.position.count,g.attributes.uv.count);
  assert.ok(g.attributes.position.array.every(Number.isFinite));
  assert.ok(o.matrixWorld.elements.every(Number.isFinite));
  assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
  tris+=g.index.count/3
 });
 const size=new T.Box3().setFromObject(root).getSize(new T.Vector3());
 assert.ok(Math.min(...size.toArray())>.04);
 return tris
}
for(const name of ['ediseu','saba','devi','raider']){
 const r=name==='devi'?beast():human(name),a=actor(name);
 for(const t of [0,.12,.34,.56,.92]){
 a.speed=3;a.attack=Math.max(0,.49-t);a.phase=t*6.28;a.mounted=t>.55&&!a.boss;
 pose(r,a,t);assert.ok(verify(r.body)>10000)
 }
}
for(const gray of [true,false]){
 const horse=mount(gray);
 let poses=new Set();
 for(let speed of [0,6.3,13.8])for(let t of [0,.25,.5,.75]){
 horsePose(horse,t*2*Math.PI,speed,t);
 assert.ok(verify(horse.g)>4000);poses.add(horse.legs.map(l=>l.knee.rotation.x).join(','))
 }
 assert.ok(poses.size>=6)
}
let hero=human('ediseu'),weapon=new Set();
for(let combo of [0,1,2]){
 pose(hero,{...actor('ediseu'),combo,attack:.36},0);verify(hero.body);
 weapon.add(hero.arms[0].sword.matrixWorld.elements.join(','))
}
assert.equal(weapon.size,3);
for(let j=0;j<10;j++)for(const lod of [true,false])assert.ok(verify(libraryMesh(j,lod,0))>4);
console.info('3D character, horse and scenery mesh checks passed')
