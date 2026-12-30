// Build from the same static directory as the desktop client. Browsers can
// reject fetch(file://...), font loads and canvas pixel reads from disk.
// Pack just those resources for the JS and CSS loaders. Music stays seekable.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const out=path.resolve(process.argv[2]||'Adventures-of-Ediseu-Offline.zip');
if(!out.endsWith('.zip')||fs.existsSync(out))throw Error('Choose a new .zip output path');
process.chdir(path.resolve(__dirname,'../dist'));
const tmp=fs.mkdtempSync(path.join(path.dirname(out),'web-'));
const files=fs.readdirSync('.',{recursive:true}).map(n=>n.replaceAll('\\','/'))
 .filter(n=>!n.startsWith('pc/')&&fs.statSync(n).isFile()).sort();
const read=file=>fs.readFileSync(file,'utf8');
const write=(file,data)=>{
 const name=path.join(tmp,file);
 fs.mkdirSync(path.dirname(name),{recursive:true});
 fs.writeFileSync(name,data)
};
const base64=name=>fs.readFileSync(name).toString('base64');
const fonts=txt=>txt.replace(/url\(([\w-]+\.woff2)\)/g,(_,name)=>'url(data:font/woff2;base64,'+base64(name)+')');
const raw=new Set();
const css=files.filter(s=>s.endsWith('.css')).map(read).join('\n');
const art=read('realm.js').match(/const assets=Promise\.all\(\[(.*?)\]\.map/)[1].replaceAll("'",'').split(',');
art.push('atlas.webp','forest.webp');
const markers=[];
function script(src,code){
 write(src,code);
 markers.push('<script src="'+src+'"></script>');
}
try{
 script('assets/offline.js',[
 'const offlineBytes=Object.create(null);',
 'const offlinePictures=Object.create(null);',
 'async function offlineFetch(key){',
 ' const data=offlineBytes[key];',
 ' if(!data)throw Error("Missing local asset "+key);',
 ' return {ok:true,status:200,async arrayBuffer(){',
 '  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(data).buffer;',
 '  const raw=atob(data),bytes=new Uint8Array(raw.length);',
 '  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);',
 '  return bytes.buffer',
 ' }}',
 '}'
 ].join('\n'));
 for(const file of art){
  script('assets/art/'+file+'.js','offlinePictures["'+file+'"]="data:image/'+path.extname(file).slice(1)+';base64,'+base64(file)+'";\n');
  if(css.includes(file))raw.add(file)
 }
 const loader=markers.join('\n');
 const payload=files.filter(n=>n.endsWith('.glb')||n.startsWith('audio/fx/')&&n.endsWith('.mp3'));
 const line=n=>'offlineBytes['+JSON.stringify(n)+']="'+base64(n)+'";\n';
 for(const n of payload.filter(n=>n.endsWith('.glb')))script('assets/models/'+n+'.js',line(n));
 script('assets/effects.js',payload.filter(n=>n.endsWith('.mp3')).map(line).join(''));
 for(const file of files){
  if(file.endsWith('.glb')||file.endsWith('.woff2')||art.includes(file)&&!raw.has(file))continue;
  if(file.endsWith('.html')){
   const html=fonts(read(file)).replace(/(\.js)\?v=[0-9a-f]{10}"/g,'$1"')
    .replace(/(src|href)="([^"#]+?\.(?:webp|png|css))"/g,'$1="assets/$2"')
    .replace("connect-src 'self'","font-src data:; connect-src 'none'")
    .replace(/((?:img|media|style|script)-src 'self')/g,'$1 file:')
    .replace('<script src="three.js">',(file==='index.html'?markers.join('\n'):loader)+'\n<script src="three.js">');
   write(file,html)
  }else if(file.endsWith('.css'))write('assets/'+file,fonts(read(file)));
  else if(file.endsWith('.js')&&file!=='three.js'){
   const js=read(file).replace(/\bfetch\(/g,'offlineFetch(')
    .replace('img.src=name','img.src=offlinePictures[name]')
    .replace(/\.src='(forest|atlas)\.webp'/g,".src=offlinePictures['$1.webp']")
    .replace(/(['"])audio\//g,'$1assets/audio/')
    .replace("offlineFetch('assets/audio/","offlineFetch('audio/")
    .replace("background-image:url('+img+","background-image:url(assets/'+img+");
   write(file,js)
  }else write(file==='three.js'?file:'assets/'+file,fs.readFileSync(file))
 }
 write('README.txt',[
  'ADVENTURES OF EDISEU   |   OFFLINE WEB EDITION','',
  'Extract the entire ZIP to a folder. Open index.html in a recent desktop browser.',
  'Keep the scripts and assets together. No network, launcher or local server is needed.',
  'Your saves use this browser profile and file location. Moving the folder, using a private window',
  'or clearing site data can make saves unavailable. This copy does not read Windows launcher saves.',
  '', 'On a touchscreen, drag the left stick up to the runner to sprint or gallop.',
  'Keep holding it there while dragging on the right to look around. Pull back to slow down.',
  'In Settings, open Touch layout. Drag a control, adjust Size and tap Save. Reset all restores defaults.',
  'Tap Eagle on foot and Land while flying. Tap the name prompt near a villager to talk.',
  '', 'On foot, stand beside a village cat and press E or tap Pet. Stay still until Ediseu finishes petting.',
  'Some cats rub against his boots. When Saba is nearby he may offer food.',
  '', 'Audio files and artwork are under assets. Embedded assets use local JavaScript data files',
  'so browsers can load models and sample textures with network access disabled.'
 ].join('\r\n'));
 // Check every script path, style, image and binary in the actual export.
 const env=vm.createContext({atob});
 const local=n=>{
  assert(!/^(?:[a-z]+:|[\\/])|(?:^|\/)\.\.\//i.test(n),n);
  assert(fs.existsSync(path.join(tmp,n)),n);
 };
 const get=n=>{local(n);return read(path.join(tmp,n))};
 for(const n of files.filter(n=>n.endsWith('.html'))){
  const html=get(n);
  for(const [,src] of html.matchAll(/\b(?:src|href|poster)="([^"#]+)"/g)){
   const body=get(src);
   if(src.endsWith('.js')){
    const script=new vm.Script(body,{filename:src});
    if(src.startsWith('assets/')&&n==='index.html')script.runInContext(env)
   }
   if(src.endsWith('.css'))for(const [,ref] of body.matchAll(/url\(["']?([^'")]+)/g))
    if(!ref.startsWith('data:'))local('assets/'+ref)
  }
 }
 for(const n of payload)assert.equal(vm.runInContext('offlineBytes['+JSON.stringify(n)+']',env),base64(n),n);
 for(const n of art)assert.equal(vm.runInContext('offlinePictures['+JSON.stringify(n)+']',env).split(',')[1],base64(n),n);
 for(const n of files.filter(n=>n.endsWith('.mp3')))assert.deepEqual(fs.readFileSync(path.join(tmp,'assets',n)),fs.readFileSync(n));
 execFileSync('zip',['-q','-6','-r',out,'.'],{cwd:tmp});
 execFileSync('unzip',['-tq',out]);
 console.info('Checked '+files.length+' game files, including '+payload.length+' buffer assets and '+art.length+' textures. '+out)
}finally{fs.rmSync(tmp,{recursive:true,force:true})}

