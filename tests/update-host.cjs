// Run after npm run build. Use the actual launcher paths, including HTML mirrors.
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {urlFor,hash}=require('../desktop/launcher/update.cjs');
const {checkFeed,preserveRelease}=require('../tools/update-host.cjs');
const root=path.join(__dirname,'..'),out=path.join(root,'out');
const m=checkFeed(out);
for(const f of m.files){
 const u=new URL(urlFor(f));
 assert.equal(hash(fs.readFileSync(path.join(out,decodeURIComponent(u.pathname)))),f.sha,f.name)
}
const page=fs.readFileSync(path.join(out,'index.html'),'utf8');
const web=page.includes('src="/play-')?path.join(out,'play'):out;
const bundle=fs.readFileSync(path.join(web,fs.readFileSync(path.join(web,'index.html'),'utf8').match(/src="(ediseu-[a-f0-9]+\.js)"/)[1]),'utf8');
for(const [,script] of fs.readFileSync(path.join(root,'dist/index.html'),'utf8').matchAll(/<script src="([\w-]+\.js)(?:\?v=[\da-f]+)?"><\/script>/g))
 assert(bundle.includes(fs.readFileSync(path.join(root,'dist',script),'utf8')),script);
const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'ediseu-update-host-'));
try{
 fs.cpSync(out,temp,{recursive:true});
 const file=path.join(temp,'campaign.js');
 fs.appendFileSync(file,'\n// separate browser edit');
 assert.throws(()=>checkFeed(temp),/mismatched bytes/);
 // A shallow or unpacked tree might not contain the signed revision.
 // In that case the gate above still prevents publication of broken data.
 if(fs.existsSync(path.join(root,'.git'))&&!fs.existsSync(path.join(temp,'play'))){
  fs.appendFileSync(path.join(temp,'style.css'),'\n/* browser only */');
  assert.equal(preserveRelease(root,temp).isolate,false);
  assert.match(fs.readFileSync(path.join(temp,'index.html'),'utf8'),/style\.web-[0-9a-f]+\.css/);
  const name=m.files.find(f=>f.name.endsWith('.webp')).name;
  fs.writeFileSync(path.join(temp,name),'development texture');
  assert.equal(preserveRelease(root,temp).isolate,true);
  assert.equal(fs.readFileSync(path.join(temp,'play',name),'utf8'),'development texture');
  checkFeed(temp);
 }
 const f=path.join(temp,'pc/latest.json'),bad=JSON.parse(fs.readFileSync(f));
 bad.payload+=' ';fs.writeFileSync(f,JSON.stringify(bad));
 assert.throws(()=>checkFeed(temp),/verification failed/);
}finally{fs.rmSync(temp,{recursive:true,force:true})}
console.log('Verified browser bundle, launcher paths, content hashes and tamper detection');
