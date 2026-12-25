'use strict';
const vm=require('node:vm'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {openSaves}=require('../desktop/saves.cjs');
const create=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/journeys.js'),'utf8')+';journeyStore');
const cp=n=>({region:2,x:n,s:120,hp:70,camp:n,found:[1],potions:n,inventory:{coins:11*n,slots:['fish']},kupre:{phase:n===4?'done':'lead'}});
(async()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ediseu-slot-'));
 try{
  let disk=await openSaves(temp),queue=[];
  function open(){
   const data=disk.load();
   const io={get:(k,d)=>JSON.parse(data['ediseuChains2'+k]||'null')??d,set:(k,v)=>{
    const key='ediseuChains2'+k;
    data[key]=JSON.stringify(v);queue.push(disk.put(key,data[key]));return true
   }};
   return [io,create(io)]
  }
  for(const [k,v] of Object.entries({game:cp(1),winter:cp(12),crown:cp(14),gifts:['Liza'],waypoint:{x:1,s:7}}))await disk.put('ediseuChains2'+k,JSON.stringify(v));
  let [io,db]=open();
  assert.equal(db.active,0);assert.equal(io.get('winter').x,12);
  assert(db.copy(0,'პირველი'));
  for(let i=1;i<4;i++){
   db.begin(i,'Slot '+(i+1));assert.equal(io.get('game',null),null);assert.equal(io.get('gifts',[]).length,0);
   io.set('waypoint',null);io.set('game',cp(i+1));assert.equal(db.active,i)
  }
  await Promise.all(queue);disk=await openSaves(temp);[io,db]=open();
  assert.equal(db.slots.length,4);assert.equal(db.active,3);
  assert.equal(io.get('game').kupre.phase,'done');
  db.begin(2,'Interrupted');io.set('waypoint',null);db.cancel();
  assert.equal(db.slots[2].data.game.x,3);
  assert(db.select(0));assert.equal(io.get('gifts')[0],'Liza');assert.equal(io.get('waypoint').x,1);
  assert.equal(io.get('crown').camp,14);assert.equal(io.get('game').inventory.coins,11);
  db.begin(1,'New run');io.set('game',cp(0));io.set('game',{...cp(4),pendingScene:7});io.set('winter',cp(9));
  await Promise.all(queue);disk=await openSaves(temp);[io,db]=open();
  assert.equal(db.current().chapter,'winter');assert.equal(io.get('game').pendingScene,7);
  assert.equal(db.slots[0].name,'პირველი');assert.equal(db.slots[2].data.game.camp,3);assert.equal(db.slots[3].data.game.camp,4);
  assert.equal(db.slots[1].name,'New run');assert.equal(io.get('winter').x,9);
  assert(!JSON.stringify(db.slots).includes('journeys'));
  const blocked={get:io.get,set:()=>false},safe=create(blocked);safe.begin(0,'Broken');
  assert(!blocked.set('game',cp(3)));assert.equal(safe.slots[0].data.game.x,4);
  console.info('Four named slots, migration, interrupted intro, isolated quest, checkpoint and inventory state, disk reload and storage failure passed')
 }finally{await fs.promises.rm(temp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})
