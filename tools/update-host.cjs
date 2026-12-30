'use strict';
// The PC and Android clients use the same path as the browser, with ?rev=
// appended. Static hosting doesn't select a different file by query string.
const fs=require('node:fs'), path=require('node:path');
const {execFileSync}=require('node:child_process');
const {verify,hash}=require('../desktop/launcher/update.cjs');
const remote=name=>name.endsWith('.html')?'pc/'+name+'.txt':name;
const read=file=>fs.existsSync(file)?fs.readFileSync(file):null;

function checkFeed(out){
 const signed=JSON.parse(fs.readFileSync(path.join(out,'pc/latest.json')));
 const m=verify(signed);
 for(const entry of m.files){
  const bytes=read(path.join(out,remote(entry.name)));
  if(bytes?.length!==entry.bytes||hash(bytes)!==entry.sha)
   throw Error('Update v'+m.version+' has mismatched bytes for '+entry.name);
 }
 return m
}

function preserveRelease(root,out){
 const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:140*1024*1024});
 const feed='dist/pc/latest.json',raw=fs.readFileSync(path.join(root,feed));
 const m=verify(JSON.parse(raw));
 const changes=[];
 let commit;
 for(const f of m.files){
  const name=remote(f.name),dest=path.join(out,name),current=read(dest);
  if(current&&current.length===f.bytes&&hash(current)===f.sha)continue;
  // HTML has always been downloaded from pc/*.html.txt. Other files
  // must come from the revision that last published this signed feed.
  if(!commit){
   commit=git('log','-1','--format=%H','--',feed).toString().trim();
   if(!/^[0-9a-f]{40,64}$/.test(commit)||!raw.equals(git('show',commit+':'+feed)))
    throw Error('No matching release revision for update v'+m.version);
  }
  const data=git('show',commit+':dist/'+name);
  if(data.length!==f.bytes||hash(data)!==f.sha)throw Error('Invalid signed release source for '+name);
  changes.push({name,dest,current,data})
 }
 // JS in the main browser page is already bundled. Give loose scripts
 // and styles referenced in any HTML entry point their own browser URLs.
 // A changed texture, model, font or audio file can be loaded by a dynamic
 // name. Isolate the complete web tree in that case to keep relative URLs.
 const pages=fs.readdirSync(out).filter(n=>n.endsWith('.html'));
 const isolate=changes.some(c=>c.current&&!c.name.startsWith('pc/')&&!/\.(js|css)$/.test(c.name));
 if(isolate){
  const web=path.join(out,'play');
  fs.mkdirSync(web);
  for(const name of fs.readdirSync(out)){
   if(name!=='pc'&&name!=='play')fs.cpSync(path.join(out,name),path.join(web,name),{recursive:true})
  }
  const redirect="location.replace('/play/'+location.pathname.split('/').pop()+location.search+location.hash)";
  const entry='play-'+hash(redirect).slice(0,16)+'.js';
  fs.writeFileSync(path.join(out,entry),redirect);
  for(const file of pages)fs.writeFileSync(path.join(out,file),
   '<!doctype html><meta charset="utf-8"><title>Adventures of Ediseu</title><script src="/'+entry+'"></script>');
 }else{
  const names=new Map();
  for(const {name,current} of changes){
   if(!current||name.startsWith('pc/'))continue;
   const alias=name.replace(/\.(js|css)$/,'.web-'+hash(current).slice(0,16)+'.$1');
   fs.writeFileSync(path.join(out,alias),current);
   names.set(name,alias)
  }
  for(const file of pages){
   const p=path.join(out,file);
   const html=fs.readFileSync(p,'utf8').replace(/\b(src|href)="([^"?#]+)([^"]*)"/g,
     (original,attr,name,suffix)=>names.has(name)?attr+'="'+names.get(name)+suffix+'"':original);
   fs.writeFileSync(p,html)
  }
 }
 for(const {dest,data} of changes){
  fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,data)
 }
 const released=checkFeed(out);
 console.log('Verified',released.files.length,'signed paths for v'+released.version,'with',changes.length,'separate browser assets');
 return {version:released.version,count:released.files.length,separate:changes.length,isolate}
}
module.exports={checkFeed,preserveRelease};
if(require.main===module)console.log('Verified update v'+checkFeed(path.resolve(process.argv[2]||'out')).version);
