'use strict';
const {setTimeout:delay}=require('node:timers/promises');
const path=require('node:path'),fs=require('node:fs/promises'),crypto=require('node:crypto');
const {githubManifest}=require('./github.cjs');
const origin='https://adventures-of-ediseu.adeptmoat32.chatgpt.site';
const feed=origin+'/pc/latest.json';
const key=require('node:fs').readFileSync(path.join(__dirname,'release.pub'));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const bad=()=>{throw Error('Release verification failed. Your installed game is unchanged.')};
function verify(envelope,pub=key){
 const {payload,signature}=envelope;
 if(typeof payload!=='string'||typeof signature!=='string'||!crypto.verify(null,Buffer.from(payload),pub,Buffer.from(signature,'base64')))bad();
 const m=JSON.parse(payload);
 if(m.product!=='ediseu-game'||m.format!==1||!Number.isSafeInteger(m.version)||m.version<59||
    typeof m.notes!=='string'||m.notes.length>3000||!Array.isArray(m.files)||m.files.length>5000)bad();
 let size=0;const names=new Set();
 for(const {name,bytes,sha} of m.files){
  if(typeof name!=='string'||name.length>145||!/^([a-z0-9_-]+\/)*[a-z0-9_() -][a-z0-9_(). -]*\.(html|css|js|png|webp|woff2|mp3|glb|txt)$/i.test(name)
     ||/(^|\/)(con|prn|aux|nul|com[0-9]|lpt[0-9])([./]|$)/i.test(name)||names.has(name.toLowerCase())
     ||!Number.isSafeInteger(bytes)||bytes<1||bytes>134217728||!/^[a-f0-9]{64}$/.test(sha))bad();
  names.add(name.toLowerCase());size+=bytes
 }
 if(size>1073741824||!['index.html','campaign.js','save-menu.js','siege.html'].every(k=>names.has(k)))bad();
 return m
}
const urlFor=f=>origin+'/'+(f.name.endsWith('.html')?'pc/'+f.name+'.txt':f.name.split('/').map(encodeURIComponent).join('/'))+'?rev='+f.sha.slice(0,16);
async function json(file){return JSON.parse(await fs.readFile(file,'utf8'))}
async function atomic(file,body){
 const tmp=file+'.tmp';
 const fd=await fs.open(tmp,'w');
 try{await fd.writeFile(JSON.stringify(body));await fd.sync()}finally{await fd.close()}
 await fs.rename(tmp,file)
}
async function matches(file,f){
 try{const st=await fs.lstat(file);return st.isFile()&&st.size===f.bytes&&hash(await fs.readFile(file))===f.sha}
 catch(e){if(e.code==='ENOENT')return false;throw e}
}
async function limited(response,n){
 const a=[];let used=0;
 for await (const b of response.body){used+=b.length;if(used>n)bad();a.push(b)}
 return Buffer.concat(a).toString('utf8')
}
async function backup(documents,version){
 const root=path.join(documents,'Advantures of Ediseu');
 let dir;
 for(const name of ['SaveGame.json','SaveGame.bak.json']){
  let b;
  try{b=await fs.readFile(path.join(root,name))}catch(e){if(e.code==='ENOENT')continue;throw e}
  if(!dir){dir=path.join(root,'Backups','before-v'+version+'-'+Date.now()+'-'+crypto.randomUUID().slice(0,6));await fs.mkdir(dir,{recursive:true})}
  await fs.writeFile(path.join(dir,name),b,{flag:'wx'})
 }
}
class Updates{
 constructor({root,documents,base=path.join(__dirname,'../game'),bundled=path.join(__dirname,'baseline.json'),pub=key,get=fetch,github=get===fetch}){
  Object.assign(this,{root,documents,base,bundled,pub,get,github});
  this.pointer=path.join(root,'active.json');this.parts=path.join(root,'partial');
 }
 async open(id){
  if(id!=='base'&&!/^[a-f0-9-]{36}$/.test(id))bad();
  const dir=id==='base'?this.base:path.join(this.root,id);
  const signed=await json(id==='base'?this.bundled:path.join(dir,'release.json'));
  return {id,dir,signed,m:verify(signed,this.pub)}
 }
 async persist(change){
  const next={...this.state,...change};await atomic(this.pointer,next);this.state=next
 }
 async init(){
  await fs.mkdir(this.parts,{recursive:true});
  const base=await this.open('base');
  let st={id:'base',previous:null,high:base.m.version,auto:false};
  try{st={...st,...await json(this.pointer)}}catch(e){if(e.code!=='ENOENT'&&!(e instanceof SyntaxError))throw e}
  this.state=st;
  try{this.active=await this.open(st.id)}catch{this.active=base;this.recovery='Recovered the bundled game.'}
  // A new installer can supersede both a pending trial and its rollback.
  // Check the version floor *after* resolving every candidate, including
  // a previous release from an interrupted first boot.
  let previous=null;
  if(st.previous)try{
   const candidate=await this.open(st.previous);
   if(candidate.m.version>=base.m.version)previous=candidate
  }catch{}
  const superseded=this.active.m.version<base.m.version;
  if(superseded)this.active=base;
  else if(st.trying&&st.previous){
   this.active=previous||base;
   this.recovery='The last launch did not finish. Restored the previous version.'
  }
  const high=Math.max(st.high,base.m.version,this.active.m.version);
  if(this.recovery||superseded||st.id!==this.active.id)
   await this.persist({id:this.active.id,high,previous:null,trying:false,trial:false,auto:false});
  else if(high!==st.high||st.previous&&!previous)
   await this.persist({high,previous:previous?.id||null});
  for(const d of await fs.readdir(this.root)){
   if(/^[a-f0-9-]{36}$/.test(d)&&d!==this.state.id&&d!==this.state.previous)
    await fs.rm(path.join(this.root,d),{recursive:true,force:true}).catch(()=>{})
  }
 }
 async latest(signal){
  const validate=(signed,source)=>{
   const m=verify(signed,this.pub);
   if(m.version<Math.max(this.state.high,this.active.m.version)){
    // A new installer may be ahead of the public feed. Never plan a downgrade.
    const error=new Error('The published version is older than the installed release.');
    error.code='STALE_FEED';throw error
   }
   if(m.version===this.active.m.version&&signed.payload!==this.active.signed.payload)bad();
   return {m,signed,source}
  };
  signal.throwIfAborted();
  const fromSite=async()=>{
   const r=await this.get(feed,{redirect:'error',credentials:'omit',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.any([signal,AbortSignal.timeout(10000)])});
   if(!r.ok)throw Error('Update server returned HTTP '+r.status+'. You can still play offline.');
   return validate(JSON.parse(await limited(r,1500000)),'Game site')
  };
  if(!this.github)return fromSite();
  // A stale Release tag must not mask a newer signed patch on the game site.
  const fromGithub=async()=>{
   const release=await githubManifest(this.get,signal,limited);
   if(!release)return null;
   const target=validate(release.signed,'GitHub');
   if(target.m.version!==release.version)bad();
   return target
  };
  const [gh,site]=await Promise.allSettled([fromGithub(),fromSite()]);
  signal.throwIfAborted();
  if(gh.value&&(!site.value||gh.value.m.version>=site.value.m.version))return gh.value;
  if(site.value)return site.value;
  throw site.reason
 }
 async plan(target,signal){
  const local=new Map(),need=[];let total=0;
  for(const f of target.m.files){
   signal.throwIfAborted();
   let found=false;
   for(const dir of new Set([this.active.dir,this.base])){
    const file=path.join(dir,f.name);
    if(await matches(file,f)){local.set(f.name,file);found=true;break}
   }
   if(!found){need.push(f);total+=f.bytes}
  }
  return {target,local,need,total}
 }
 async fetchFile(f,signal,progress){
  const file=path.join(this.parts,f.sha);
  if(await matches(file,f)){progress(f.bytes);return file}
  let start=0;
  try{start=(await fs.stat(file)).size}catch(e){if(e.code!=='ENOENT')throw e}
  if(start>=f.bytes)start=0;
  const res=await this.get(urlFor(f),{redirect:'error',credentials:'omit',signal:AbortSignal.any([signal,AbortSignal.timeout(120000)]),
    headers:start?{Range:'bytes='+start+'-','Accept-Encoding':'identity'}:{}});
  if(res.status===200)start=0;
  else if(res.status===408||res.status===429||res.status>=500||res.status===416&&start){
   await res.body?.cancel();
   if(res.status===416)await fs.rm(file,{force:true});
   throw Object.assign(Error('Download interrupted. Retry to resume.'),{transient:true})
  }
  else if(res.status!==206||!res.headers.get('content-range')?.startsWith('bytes '+start+'-'))throw Error('Download interrupted. Retry to resume.');
  const out=await fs.open(file,start?'a':'w');
  try{
   for await(const chunk of res.body){
    signal.throwIfAborted();start+=chunk.length;if(start>f.bytes)bad();
    await out.writeFile(chunk);progress(start)
   }
  }finally{await out.close()}
  if(!await matches(file,f)){await fs.rm(file,{force:true});bad()}
  return file
 }
 async install(plan,signal,progress){
  const {target,local,need,total}=plan;
  const id=crypto.randomUUID(),dir=path.join(this.root,id);
  // Files with identical bytes share a partial. Only one writer per hash.
  // Keep short updates sequential. Batch large voice packs four at a time.
  const batches=new Map();
  for(const f of need){
   if(!batches.has(f.sha))batches.set(f.sha,[]);
   batches.get(f.sha).push(f)
  }
  const queue=batches.values(),stop=new AbortController();
  const combined=AbortSignal.any([signal,stop.signal]);
  let received=0;
  const work=async()=>{
   for(const group of queue){
    const f=group[0];let last=0;
    const advance=n=>{
     received+=Math.max(0,n-last)*group.length;last=Math.max(last,n);
     progress(received,total)
    };
    for(let attempt=0;;attempt++){
     combined.throwIfAborted();
     try{
      const file=await this.fetchFile(f,combined,advance);
      for(const item of group)local.set(item.name,file);
      break
     }catch(e){
      combined.throwIfAborted();
      if(attempt>=2||!(e.transient||e.name==='TimeoutError'||e instanceof TypeError&&e.cause))throw e;
      await delay(650*(1<<attempt),undefined,{signal:combined})
     }
    }
   }
  };
  const workers=Array.from({length:batches.size>=8?4:1},work);
  try{await Promise.all(workers)}
  catch(e){stop.abort();await Promise.allSettled(workers);throw e}
  signal.throwIfAborted();await fs.mkdir(dir);
  try{
   for(const f of target.m.files){
    signal.throwIfAborted();
    const dest=path.join(dir,f.name);
    await fs.mkdir(path.dirname(dest),{recursive:true});
    await fs.copyFile(local.get(f.name),dest);
    if(!await matches(dest,f))bad()
   }
   await atomic(path.join(dir,'release.json'),target.signed);
   await backup(this.documents,target.m.version);
   signal.throwIfAborted();
   const previous=this.active.id;
   await this.persist({id,high:target.m.version,previous,trial:true,trying:false});
   this.active={id,dir,...target}
  }catch(e){await fs.rm(dir,{recursive:true,force:true}).catch(()=>{});throw e}
  for(const f of need)await fs.rm(path.join(this.parts,f.sha),{force:true}).catch(()=>{})
 }
 async rollback(){
  if(!this.state.previous)throw Error('No previous version available.');
  const prev=await this.open(this.state.previous);
  for(const f of prev.m.files)if(!await matches(path.join(prev.dir,f.name),f))throw Error('Previous files are damaged. Use Verify files.');
  await backup(this.documents,prev.m.version);
  await this.persist({id:prev.id,previous:null,trial:false,trying:false,auto:false});this.active=prev
 }
 async start(){if(this.state.trial)await this.persist({trying:true})}
 async healthy(){if(this.state.trying)await this.persist({trying:false,trial:false})}
}
module.exports={Updates,verify,hash,feed,urlFor};
