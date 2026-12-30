// One immutable URL for the whole game so a partial script load cannot
// leave the renderer, navigation or collision code on different versions.
// Keep the original files for the desktop client and legacy HTML entries.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),src=path.join(root,'dist'),out=path.join(root,'out');
const html=fs.readFileSync(path.join(src,'index.html'),'utf8');
const pattern=/<script src="([\w-]+\.js)(?:\?v=[\da-f]+)?"><\/script>/g;
const scripts=Array.from(html.matchAll(pattern),m=>m[1]);
if(!scripts.includes('gpu.js')||!scripts.includes('regions.js')||scripts.at(-1)!=='campaign.js')throw Error('Missing game scripts');
const body=scripts.map(name=>'// '+name+'\n'+fs.readFileSync(path.join(src,name),'utf8')).join('\n;\n');
new vm.Script(body);
const hash=crypto.createHash('sha256').update(body).digest('hex').slice(0,16);
const bundle='ediseu-'+hash+'.js';
const page=html.replace(pattern,(_,file)=>file===scripts.at(-1)?'<script src="'+bundle+'"></script>':'');
fs.rmSync(out,{recursive:true,force:true});
fs.cpSync(src,out,{recursive:true});
fs.writeFileSync(path.join(out,bundle),body);
fs.writeFileSync(path.join(out,'index.html'),page);
console.log(scripts.length,'scripts compiled to',bundle);
// Apply only after compiling the current browser revision. A mismatch in
// any launcher's signed download must stop the build before it is packaged.
require('./update-host.cjs').preserveRelease(root,out);
