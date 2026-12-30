'use strict';
const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),{openSaves}=require('../desktop/saves.cjs');
const read=f=>fs.readFile(path.join(__dirname,'..',f),'utf8');
async function test(){
 const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'ediseu-'));
 try{
  const folder=path.join(tmp,'Advantures of Ediseu');
  let disk=await openSaves(tmp);
  assert.equal(disk.file,path.join(folder,'SaveGame.json'));
  const key='ediseuChains2game',make=x=>JSON.stringify({x,s:100,camp:4,found:[0],potions:2,hp:73,inventory:{coins:0,slots:['wood']}});
  await disk.put(key,make(11));
  await Promise.all([disk.put('ediseuChains2winter',make(22)),disk.put('ediseuChains2crown',make(33)),
    disk.put('ediseu2game','{"camp":2,"coins":4}'),disk.put('ediseuChains2waypoint','{"x":10,"s":1}'),disk.put(key,make(44))]);
  const expected=disk.load();
  disk=await openSaves(tmp);assert.deepEqual(disk.load(),expected);
  await disk.put(key,make(55));
  await fs.writeFile(disk.file,'{"broken":');
  disk=await openSaves(tmp);assert(disk.recovered);assert.deepEqual(disk.load(),expected);
  await disk.flush();
  assert.throws(()=>disk.put('../somewhere','{}'));
  assert.throws(()=>disk.put(key,'{}'));
  await fs.rename(folder,folder+'-hold');
  await fs.writeFile(folder,'read only stand-in');
  await assert.rejects(disk.put(key,make(66)));await assert.rejects(disk.flush());
  await fs.unlink(folder);await fs.rename(folder+'-hold',folder);
  assert.equal((await openSaves(tmp)).load()[key],make(44));
  await disk.flush();assert.equal((await openSaves(tmp)).load()[key],make(66));
  console.info('Offline saves, queued writes, separate campaigns, recovery, disk error and retry passed');
  const status={classList:{toggle(){}}};
  let quit,exits=0,safe=true,accept=false,x=67,blocked=false,bridge;
  const native={sendSync:()=>disk.load(),send:(type,k,v)=>{if(type==='ediseu:write')disk.put(k,v)},
   invoke:async(_,exit)=>{if(blocked)return false;await disk.flush();if(exit)exits++;return true},
   on:(_,callback)=>{quit=callback}};
  vm.runInNewContext(await read('desktop/preload.cjs'),{require:()=>({ipcRenderer:native,contextBridge:{exposeInMainWorld:(_,api)=>bridge=api}})});
  const doc={getElementById:()=>status,documentElement:{classList:{add(){}}}};
  const ui=await read('dist/save-menu.js'),campaign=await read('dist/campaign.js');
  const storage=campaign.slice(campaign.indexOf('const villageVisit='),campaign.indexOf('let mode='));
  const game={ediseuPC:bridge,window:{ediseuPC:bridge,confirm:()=>accept},document:doc,mode:'pause',setTimeout(){},clearTimeout(){},
    menu(m){game.mode=m},checkpoint(){if(safe)return game.api.set('game',JSON.parse(make(x)))}};
  const items=vm.runInNewContext(storage+ui+';globalThis.api=storage;const items=[];saveMenu.add(items,mode);items',game);
  const button=t=>items.find(b=>b[0]===t)[1];
  assert.equal(game.api.get('game').x,66);
  await button('Save Game')();assert.match(status.textContent,/Documents/);
  assert.equal((await openSaves(tmp)).load()[key],make(67));
  safe=false;await button('Exit Game')();assert.equal(exits,0);
  accept=true;await button('Exit Game')();assert.equal(exits,1);
  safe=true;blocked=true;await button('Exit Game')();assert.equal(exits,1);assert.match(status.textContent,/failed/);
  blocked=false;x=71;game.mode='play';await quit();assert.equal(exits,2);
  assert.equal((await openSaves(tmp)).load()[key],make(71));
  game.mode='title';x=92;await quit();assert.equal((await openSaves(tmp)).load()[key],make(71));
  const web=vm.runInNewContext(ui+';let buttons=[];saveMenu.add(buttons,"pause");buttons',{window:{},document:doc,setTimeout(){},clearTimeout(){}});
  assert.deepEqual(Array.from(web,i=>i[0]),['Save Game']);
  console.info('Manual save, safe fallback confirmation, denied close, simulated window close, title and browser passed')
 }finally{await fs.rm(tmp,{recursive:true,force:true})}
}
test().catch(e=>{console.error(e);process.exitCode=1})
