'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const base=path.resolve(__dirname,'../dist');
process.chdir(base);
const files=fs.readdirSync('.',{recursive:true}).map(n=>n.replaceAll('\\','/')).filter(n=>!n.startsWith('pc/')&&fs.statSync(n).isFile());
const destinations=new Set(files),used=new Set();
function local(name,from='index.html'){
 if(name.startsWith('#')||name.startsWith('data:'))return;
 assert(name&&!/^(?:[a-z]+:|[\\/])|\\/i.test(name),from+' has nonlocal path '+name);
 const n=path.posix.join(path.posix.dirname(from),decodeURIComponent(name.split(/[?#]/)[0]));
 assert(destinations.has(n),from+' references missing file '+n);
 used.add(n);
}
const read=n=>fs.readFileSync(n,'utf8');
let text='',models=0;
for(const file of files){
 assert(fs.statSync(file).size>0,file);
 if(file.endsWith('.glb')){
  const b=fs.readFileSync(file);
  assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(8),b.length);
  const json=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
  for(const a of [...json.buffers,...json.images||[]])if(a.uri)local(a.uri,file);
  models++;continue;
 }
 if(!/\.(html|css|js)$/.test(file))continue;
 const body=read(file);
 if(file.endsWith('.html')){
  for(const m of body.matchAll(/\b(?:src|href|poster)=["']([^"']*)/gi))local(m[1],file);
  const scripts=Array.from(body.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)/gi),m=>read(m[1].split(/[?#]/)[0]));
  new vm.Script(scripts.join('\n;\n'),{filename:file});
 }
 if(!file.endsWith('.js')){
  for(const m of body.matchAll(/url\(\s*["']?([^)"']+)/g))local(m[1],file);
 }else{
  assert(!/\bconsole\.log\b|\bdebugger\b/.test(body),file);
  if(file==='three.js')continue; // Vendored documentation and XML namespace strings.
  assert(!/https?:\/\/|(?:fetch\(|new Audio\(|\.src\s*=\s*)["'`]\//i.test(body),file);
  for(const m of body.matchAll(/['"]([^'"\n]+\.(?:mp3|glb|webp|png|woff2|html))['"]/g))local(m[1],file);
 }
 text+='\n'+body;
}
// Both languages and all gait surfaces are selected dynamically.
for(const name of ['open','edi-backstory','edi-svaneti','rain','chain','cloth','door','hammer','paper','debris','keeper','rumble','shutters'])local('audio/guardian/'+name+'.mp3');
for(const id of ['cough','escape'])local('audio/river/'+id+'.mp3');
for(let i=0;i<107;i++)for(const lang of ['', 'ka/'])local('audio/river/'+lang+i+'.mp3');
const crossing=vm.runInNewContext(read('river-voice.js')+';crossingVoice');
assert.equal(crossing.length,2);
assert.deepEqual(Object.keys(crossing[0]),Object.keys(crossing[1]));
for(const [dub,set] of crossing.entries())for(const id of Object.keys(set)){
 assert(set[id][0]>0&&set[id][1].length);
 local('audio/river/'+(dub?'ka/':'')+'crossing-'+id+'.mp3')
}
const takes=vm.runInNewContext(read('guardian-voice.js')+';guardianTakes');
for(const [dub,set] of takes.entries())for(const id of Object.keys(set))
 local('audio/guardian/'+(dub?'ka/':'')+'take-'+id+'.mp3');
const tracks=vm.runInNewContext(read('guardian-voice.js')+';guardianTracks');
// Use the same dynamic coast chapter IDs as the live scene director.
const speech=JSON.parse(read('guardian.js').match(/const newSpeech=new Set\((\[[0-9, ]+\])\)/)[1]);
for(const id of Object.keys(tracks))if(+id<179||!speech.includes(+id))local('audio/guardian/'+id+'.mp3');
for(const lang of ['', 'ka/']){
 for(const id of speech)local('audio/'+(id>=200?'river/':'guardian/')+lang+'coast-'+(id>=200?id-200:id)+'.mp3');
 for(const name of ['iron-118','iron-120','iron-warning','ravine-8','ravine-10','ravine-14','warrant-11','warrant-12','warrant-36','warrant-168'])local('audio/guardian/'+lang+name+'.mp3')
}
for(const name of ['ridge-wind','ravine-hammer','ravine-chain'])local('audio/guardian/'+name+'.mp3');
for(let n=0;n<=30;n++)for(const dir of ['audio/','audio/en/'])local(dir+n+'.mp3');
for(const n of ['royal','drums','megruli-nana-remix'])local('audio/'+n+'.mp3');
for(const retired of ['reed','ossetian-tunes','guardian/coal','fx/mountain-air'])assert(!destinations.has('audio/'+retired+'.mp3'),'Retired track in offline build: '+retired);
for(const surface of ['grass','stone','snow','forest','wood','water','gravel'])
 for(let i=0;i<5;i++)local('audio/fx/hp-'+surface+i+'.mp3');
for(const [prefix,count] of [['ediseu-whistle-',6],['horse-neigh-',6],['horse-snort-',2]])
 for(let i=1;i<=count;i++)local('audio/fx/'+prefix+i+'.mp3');
for(const name of 'axle bear-chuff bear-growl bear-grumble bear-pleased bray breath bridle cat-meow0 cat-meow1 cat-purr caw0 caw1 chirrup fish-splash gallop giggle hearth hoof huff0 huff1 neigh oar0 oar1 oar2 paddle0 paddle1 peep pub saddle snort stream surf tack treasure urge whistle wings'.split(' '))local('audio/fx/'+name+'.mp3');
for(const name of 'Blacksmith Boatwoman Dali Fisherman Herbalist Huntress Merchant Palace-Guard Priestess Shepherd Stablehand'.split(' '))local('citizens/'+name+'.glb');
for(const n of ['Onyx','Tusheti'])local(n+'.glb');
for(const file of files){
 if(used.has(file)||file.endsWith('.html')||file.endsWith('-license.txt'))continue;
 const id=path.parse(file).name;
 assert(text.includes("'"+id+"'")||text.includes('"'+id+'"'),'Unaccounted file '+file);
}
for(const file of ['launcher.html','launcher.css']){
 const code=read('../desktop/launcher/'+file);
 for(const m of code.matchAll(/(?:url\(|src=|href=)["']([^"']+)/g)){
  if(m[1].startsWith('../game/'))local(m[1].slice(8));
  else assert(fs.existsSync('../desktop/launcher/'+m[1]),m[1]);
 }
}
console.info(files.length,'offline files checked including',models,'binary glTF models');
