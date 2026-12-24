'use strict';
const fs=require('node:fs/promises');
const path=require('node:path');
const {randomUUID}=require('node:crypto');

const folder='Advantures of Ediseu';
const rewards=['ediseuChains2gifts','ediseuChains2winterGifts'];
const keys=new Set(['game','winter','crown','options','waypoint','winterPin','crownPin'].map(s=>'ediseuChains2'+s)
 .concat(rewards,['ediseu2game','ediseu2options']));

function validate(key,value){
 if(!keys.has(key)||typeof value!=='string'||value.length>1024*1024)throw Error('Unexpected game data');
 const data=JSON.parse(value);
 if(rewards.includes(key)){
  if(!Array.isArray(data)||!data.every(x=>typeof x==='string'))throw Error('Invalid NPC rewards');
  return;
 }
 if(data===null&&!key.endsWith('options'))return;
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid record');
 if(key==='ediseu2game'){
  if(!Number.isInteger(data.camp)||!Number.isFinite(data.coins))throw Error('Invalid Siege checkpoint');
 }else if(/^ediseuChains2(game|winter|crown)$/.test(key)){
  if(!Array.isArray(data.found)||![data.x,data.s,data.hp,data.camp,data.potions].every(Number.isFinite))
   throw Error('Invalid checkpoint');
 }
}
async function read(file){
 let json;
 try{json=await fs.readFile(file,'utf8')}catch(err){if(err.code==='ENOENT')return null;throw err}
 const doc=JSON.parse(json);
 if(doc.version!==1||!doc.slots||typeof doc.slots!=='object'||Array.isArray(doc.slots))throw Error('Unknown save format');
 const result={};
 for(const [k,v] of Object.entries(doc.slots)){
  const value=JSON.stringify(v);validate(k,value);result[k]=value;
 }
 for(const key of rewards){
  if(doc.rewards && Object.hasOwn(doc.rewards,key)){
   const value=JSON.stringify(doc.rewards[key]);validate(key,value);result[key]=value;
  }
 }
 return result;
}
async function replace(file,body){
 const tmp=file+'.'+randomUUID()+'.tmp';
 try{
  const fd=await fs.open(tmp,'wx',0o600);
  try{await fd.writeFile(body);await fd.sync()}finally{await fd.close()}
  await fs.rename(tmp,file)
 }finally{await fs.unlink(tmp).catch(()=>{})}
}
function encode(data){
 const slots=Object.fromEntries(Object.entries(data).map(([k,v])=>[k,JSON.parse(v)]));
 // Keep version 58 portable readers compatible with the original slot list.
 const extra={};
 for(const key of rewards)if(Object.hasOwn(slots,key)){extra[key]=slots[key];delete slots[key]}
 return JSON.stringify({version:1,savedAt:new Date().toISOString(),slots,rewards:extra},null,2)
}
async function openSaves(documents){
 const dir=path.join(documents,folder),file=path.join(dir,'SaveGame.json'),backup=path.join(dir,'SaveGame.bak.json');
 await fs.mkdir(dir,{recursive:true});
 let last,recovered=false;
 try{last=await read(file)}catch(err){
  if(!(err instanceof SyntaxError)&&err.code)throw err;
  last=await read(backup);
  if(!last)throw err;
  // Keep corrupt bytes for manual recovery. Never replace the good backup with them.
  await fs.rename(file,path.join(dir,'Damaged-'+randomUUID()+'.json'));recovered=true;
 }
 if(!last){last=await read(backup);recovered=!!last}
 const data={...last};
 let dirty=recovered,queue=Promise.resolve();
 // Only one writer. Fold changes arriving during disk I/O into the next write.
 function flush(){
  const task=queue.then(async()=>{
   if(!dirty)return;
   const snapshot={...data};dirty=false;
   try{
    if(last)await replace(backup,encode(last));
    await replace(file,encode(snapshot));
    last=snapshot
   }catch(err){dirty=true;throw err}
  });
  queue=task.catch(()=>{});
  return task;
 }
 return {
  file,recovered,flush,load:()=>({...data}),
  put(key,value){
   validate(key,value);
   if(data[key]===value&&!dirty)return Promise.resolve();
   data[key]=value;dirty=true;
   return flush()
  }
 }
}
module.exports={openSaves,folder};
