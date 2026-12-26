// Exercise real site selection, tree ownership, nap poses and the landing
// path in a populated world. No manually placed trees or canned routes.
require('./creature-scene.cjs')(`
{
const {all,perches}=villageCats;
assert.equal(all.length,80);
assert.equal(new Set(all.map(a=>a.region)).size,10);
for(const island of islands)assert(all.some(a=>isleAt(a.x,a.s)===island));
assert.equal(new Set(perches.map(q=>q.tree)).size,perches.length);
for(const q of perches){
 assert(q.y>q.ay+2&&q.y>q.by+2);
 assert(pointOpen(q.ax,q.as,.34,3)&&pointOpen(q.bx,q.bs,.34,3))
}
const observer={x:0,s:0,speed:0,hp:100},studies=new Set(),finished=new Set(),wandered=new Set(),running=new Set();
const phases=new Set();
let focus=all[0],climbs=0,landings=0;
for(let i=0;i<3600;i++){
 if(i%660===0)focus=all.find(a=>!studies.has(a.id)&&perches.some(q=>distance(a,q)<15))||all[23];
 observer.x=focus.x;observer.s=focus.s+2.7;
 villageCats.tick(.05,observer);
 for(const a of all){
  const d=Math.hypot(a.x-a.homeX,a.s-a.homeS);
  assert(d<=catTuning.roamRadius+.001);
  if(d>7)wandered.add(a);
  if(a.speed>3.3)running.add(a);
  if(i%9===0)assert.equal(sector(a.x,a.s),a.region);
  if(a.treeState){
   const q=a.fork;
   assert(q&&q.owner===a);
   phases.add(a.treeState);
   if(a===focus&&a.treeState!=='nap'){
    const rig=villageCats.model(a.id,true);
    villageCats.pose(a,rig);assert(rig.palette.every(Number.isFinite));
    if(a.grip>.95)assert(rig.root.rotation.x< -1.3);
    if(a.motion.flight>.85)assert(a.motion.paws[1].forward>a.motion.paws[0].forward);
   }
   if(a.treeState==='nap'){
    assert(Math.abs(a.y-q.y)<.0001);
    assert(Math.abs(distance(a,q)-q.reach)<.0001);
    assert.notEqual(villageCats.target({x:a.x,s:a.s,hp:100,speed:0}),a);
    if(!a.slept)climbs++;
    a.slept=q;
    studies.add(a.id);
    if(a===focus&&a.rest>.98&&i%8===0){
     const r=villageCats.model(a.id,false);
     villageCats.pose(a,r);
     assert(r.gaze.scale.y<.07&&r.palette.every(Number.isFinite));
    }
   }
  }else if(a.slept){
   const q=a.slept;
   assert(Math.hypot(a.x-q.bx,a.s-q.bs)<.01&&Math.abs(a.y-q.by)<.01);
   assert(!a.fork&&!a.treeState);
   a.slept=null;finished.add(a);landings++
  }
 }
}
console.info({forks:perches.length,climbs,landings,designs:[...studies],climbers:finished.size,excursions:wandered.size,runners:running.size});
assert.equal(phases.size,4);assert.equal(studies.size,8);
assert(finished.size>=16&&wandered.size>=55&&running.size>=50);
for(let i=0;i<8;i++)for(const far of [true,false]){
 const r=villageCats.model(i,far),sibling=villageCats.model(i,far,1);
 assert.notEqual(r.palette,sibling.palette);assert.equal(r.skin.pos,sibling.skin.pos);
 assert.equal(r.palette.length,26*16);
 assert(r.skin.index.count/3<(far?3000:25000));
 assert(r.skin.uv.array.every(u=>u>=0&&u<=1));
 assert(r.skin.j.every(j=>j<26));
}
}`)
