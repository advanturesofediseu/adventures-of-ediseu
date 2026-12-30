const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
process.chdir(path.resolve(__dirname,'../dist'))
const index = fs.readFileSync('index.html','utf8')
for(let [,file] of index.matchAll(/(?:href|src)="([^"#]+)"/g))assert(fs.existsSync(file.split('?')[0]),file)
const lines=Function(fs.readFileSync('lines.js','utf8')+';return lines')()
assert.equal(lines.length,20)
for(let i=0;i<31;i++)for(let lang of ['','en/'])assert(fs.statSync('audio/'+lang+i+'.mp3').size>3000)
for(let surface of ['water','forest','stone','snow','gravel','grass','wood'])for(let i=0;i<5;i++)assert(fs.statSync('audio/fx/hp-'+surface+i+'.mp3').size>250)
for(const fx of ['caw0','caw1','wings','bray','peep','chirrup','huff0','huff1','snort','saddle','bridle','urge','fish-splash',
 'bear-growl','bear-grumble','bear-chuff','bear-pleased','paddle0','paddle1','sword-cut','sword-point','sword-mail','sword-block','sword-parry']){
 assert(fs.statSync('audio/fx/'+fx+'.mp3').size>1000,fx)
}
const checklist=JSON.parse(fs.readFileSync('update-9.html','utf8').split('const rows=')[1].split('];')[0]+']').filter(r=>r[0]!=='#')
assert.equal(checklist.length,154)
console.info('Asset and audio paths passed. Checklist:',checklist.length,'items,',checklist.filter(r=>r.startsWith('~')).length,'open')
const navigation = ['campaign.js','navigation.js','chains.css'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+index
assert.doesNotMatch(navigation,/navline|#73cbde|#78e6ed|#84f3ff|#87dfed|blue: route/i)
assert.match(navigation,/drawPinRoute\(c,full,p\)/)
assert.match(navigation,/if\(full&&waypoint\)/)
console.info('No blue guidance overlay. Gold route on the world map and radar.')
