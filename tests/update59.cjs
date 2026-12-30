const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {Updates,hash,verify,feed}=require('../desktop/launcher/update.cjs');
const {publicKey:pub,privateKey}=crypto.generateKeyPairSync('ed25519');
function sign(version,game){
 const payload=JSON.stringify({product:'ediseu-game',format:1,version,notes:'Test',files:Object.entries(game).map(([name,body])=>({name,bytes:Buffer.byteLength(body),sha:hash(body)}))});
 return {payload,signature:crypto.sign(null,Buffer.from(payload),privateKey).toString('base64')}
}
async function main(){
 const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'ediseu-update-'));
 try{
 const documents=path.join(tmp,'Documents'),folder=path.join(documents,'Advantures of Ediseu'),save=path.join(folder,'SaveGame.json');
 const bundled=path.join(tmp,'baseline.json'),base=path.join(tmp,'game'),root=path.join(tmp,'updates');
 await fs.mkdir(base);await fs.mkdir(folder,{recursive:true});
 const bytes='{"version":1,"slots":{"ediseu2game":{"camp":1,"coins":4}}}';
 await fs.writeFile(save,bytes);await fs.writeFile(path.join(folder,'SaveGame.bak.json'),bytes);
 const starting={'index.html':'main page','siege.html':'Siege','save-menu.js':'menu','campaign.js':'game','King.glb':'unchanged','removed.png':'unused'};
 await fs.writeFile(bundled,JSON.stringify(sign(59,starting)));
 for(const [name,value] of Object.entries(starting))await fs.writeFile(path.join(base,name),value);
 let game={...starting,'campaign.js':'new game','new.png':'new art'};delete game['removed.png'];
 let outages=0,release=sign(60,game),requests=[],broken=false,stop=null;
 const get=async(url,options)=>{
  if(url===feed)return new Response(JSON.stringify(release));
  const file=new URL(url).pathname.slice(1);
  requests.push(file);
  if(outages>0){outages--;return new Response('',{status:503})}
  const v=broken?'changed':game[file];
  if(stop){const c=stop;stop=null;return new Response(new ReadableStream({start(controller){controller.enqueue(Buffer.from(v.slice(0,3)));controller.close()}}))}
  if(options.headers.Range){
   assert.equal(options.headers.Range,'bytes=3-');
   return new Response(v.slice(3),{status:206,headers:{'Content-Range':'bytes 3-7/8'}})
  }
  return new Response(v)
 };
 async function boot(){const x=new Updates({root,documents,base,bundled,pub,get});await x.init();return x}
 const sig=new AbortController().signal;
 let u=await boot();const plan=await u.plan(await u.latest(sig),sig);
 assert.equal(plan.total,15);
 assert.equal(u.active.m.version,59);
 assert.throws(()=>verify({...release,payload:release.payload+' '},pub));
 assert.throws(()=>verify(sign(60,{...game,'../x.js':'p'}),pub));
 assert.throws(()=>verify(sign(60,{...game,'bad.exe':'p'}),pub));
 broken=true;
 await assert.rejects(u.install(plan,sig,()=>{}));assert.equal((await boot()).active.m.version,59);broken=false;
 const controller=new AbortController();stop=controller;
 await assert.rejects(u.install(plan,controller.signal,()=>controller.abort()));
 requests=[];await u.install(plan,sig,()=>{});
 assert.deepEqual(requests,['campaign.js','new.png']);assert.equal(u.active.m.version,60);
 assert.equal(await fs.readFile(save,'utf8'),bytes);
 const copies=await fs.readdir(path.join(folder,'Backups'));
 for(const f of ['SaveGame.json','SaveGame.bak.json'])assert.equal(await fs.readFile(path.join(folder,'Backups',copies[0],f),'utf8'),bytes);
 await assert.rejects(fs.access(path.join(u.active.dir,'removed.png')));
 await u.start();u=await boot();assert.equal(u.active.m.version,59);assert.equal(u.state.auto,false);
 await u.install(await u.plan(await u.latest(sig),sig),sig,()=>{});await u.start();await u.healthy();u=await boot();
 assert.equal(u.active.m.version,60);
 await fs.writeFile(path.join(u.active.dir,'campaign.js'),'corrupt');
 const repair=await u.plan(await u.latest(sig),sig);assert.equal(repair.need.length,1);
 await u.install(repair,sig,()=>{});assert.equal(await fs.readFile(path.join(u.active.dir,'campaign.js'),'utf8'),'new game');
 release=sign(61,{...game,'x.js':'extra'});game['x.js']='extra';
 await u.install(await u.plan(await u.latest(sig),sig),sig,()=>{});await u.rollback();
 assert.equal(u.active.m.version,60);assert.equal(await fs.readFile(save,'utf8'),bytes);
 release=sign(60,game);await assert.rejects(u.latest(sig));
 // Upgrade a failed trial in place. Its rollback directory must not win
 // over the newer installer. Exercise concurrent writes and one transient 503.
 for(let i=0;i<12;i++)game['clip'+i+'.mp3']='audio'+(i%10);
 release=sign(62,game);outages=1;requests=[];
 let last=0;
 await u.install(await u.plan(await u.latest(sig),sig),sig,(done,total)=>{
  assert(done>=last&&done<=total);last=done
 });
 assert.equal(outages,0);assert.equal(requests.length,12); // ten clips, x.js, one retry
 await u.start();await fs.writeFile(bundled,JSON.stringify(sign(63,starting)));
 u=await boot();assert.equal(u.active.m.version,63);assert.equal(u.state.high,63);
 assert.equal(u.state.previous,null);assert.equal(u.state.trying,false);
 assert.equal(await fs.readFile(save,'utf8'),bytes);
 console.info('Passed changed-only update, partial resume, corrupt download rejection, signature and path checks, backups, repair, crash recovery, manual rollback and downgrade rejection.');
 }finally{await fs.rm(tmp,{recursive:true,force:true})}
}
main().catch(e=>{console.error(e);process.exitCode=1})
