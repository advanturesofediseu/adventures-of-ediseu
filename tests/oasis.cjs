require('./creature-scene.cjs')(`
{
 const c=wildlands.court,site=structures.find(a=>a.citadel);
 const x=(42.021730-42)*82727,s=(42.012085-42)*111320;
 assert.ok(Math.abs(x-c.x)<c.half&&Math.abs(s-c.s)<c.half);
 assert.ok(pointOpen(x,s,.4,3),'Map pin should be clear of courtyard structures');
 const corners=new Map();
 for(const w of c.walls)for(const [x,z] of [w.a,w.b]){
  if(Math.abs(x)!==c.half||Math.abs(z)!==c.half)continue;
  const key=x+','+z;corners.set(key,(corners.get(key)||0)+1);
  assert.ok(c.towers.some(t=>t.x===x&&t.z===z));
 }
 assert.equal(corners.size,4);assert.equal(c.towers.length,10);
 for(const count of corners.values())assert.equal(count,2);
 for(const w of c.walls)for(let k=0;k<=100;k++){
  const x=c.x+w.a[0]+(w.b[0]-w.a[0])*k/100,s=c.s-w.a[1]-(w.b[1]-w.a[1])*k/100;
  assert.ok(!pointOpen(x,s,.3,3));assert.ok(Math.abs(floorLevel(x,s)-c.y)<.01)
 }
 for(const mounted of [false,true])for(const [dx,ds] of [[0,1],[1,0],[-1,0]]){
  const who={x:c.x-31*dx,s:c.s-31*ds,angle:Math.atan2(-dx,ds),mounted};
  for(let i=0;i<155;i++)move(who,.2*dx,.2*ds);
  assert.ok(Math.hypot(who.x-c.x,who.s-c.s)<.02,JSON.stringify(who))
 }
 for(let h=.8;h<5;h+=.06)assert.ok(Math.abs(floorLevel(c.x,c.s+h)-floorLevel(c.x,c.s+h+.06))<.18);
 const budget=root=>{
  let tris=0;
  for(const o of root.children){
   assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
   assert.ok(o.geometry.attributes.occlusion.array.every(t=>t>=0&&t<.48));
   tris+=o.geometry.index.count/3
  }
  assert.ok(root.children.length<21);return {tris,batches:root.children.length}
 };
 const near=budget(site.g),far=budget(site.far);
 assert.ok(far.tris<near.tris*.64);assert.equal(c.flags.length,2);
 console.info('Mounted and foot access, wall alignment, grade and castle mesh budgets passed',{near,far});
}
`)
