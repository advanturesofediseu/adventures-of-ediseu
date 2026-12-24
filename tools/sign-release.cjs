// Usage: node tools/sign-release.cjs VERSION NOTES-FILE PRIVATE-KEY-OUTSIDE-REPO
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {hash,verify}=require('../desktop/launcher/update.cjs');
const base=path.resolve(__dirname,'../dist');
const version=Number(process.argv[2]),notes=fs.readFileSync(process.argv[3],'utf8').trim();
const files=[];
fs.mkdirSync(path.join(base,'pc'),{recursive:true});
for(const name of fs.readdirSync(base,{recursive:true}).map(x=>x.replaceAll('\\','/')).sort()){
 const p=path.join(base,name);
 if(name.startsWith('pc/')||fs.statSync(p).isDirectory())continue;
 if(fs.lstatSync(p).isSymbolicLink())throw Error(name);
 const data=fs.readFileSync(p);
 files.push({name,bytes:data.length,sha:hash(data)});
 if(name.endsWith('.html'))fs.writeFileSync(path.join(base,'pc',name+'.txt'),data)
}
const payload=JSON.stringify({product:'ediseu-game',format:1,version,notes,files});
const signature=crypto.sign(null,Buffer.from(payload),fs.readFileSync(process.argv[4])).toString('base64');
const signed={payload,signature};verify(signed);
const latest=path.join(base,'pc/latest.json');
if(fs.existsSync(latest)){
 const old=JSON.parse(fs.readFileSync(latest));
 if(old.payload!==payload&&verify(old).version>=version)throw Error('Increase the PC version before signing changed game data.')
}
fs.writeFileSync(latest,JSON.stringify(signed));
console.info('Signed',version,files.length,'game files');
