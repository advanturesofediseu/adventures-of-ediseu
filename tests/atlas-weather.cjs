// The survey is paused gameplay. Check the real weather model, chart and
// animation clock together, recording the calls made to each canvas.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=id=>fs.readFileSync(require('node:path').join(__dirname,'../dist/'+id+'.js'),'utf8');
const campaign=read('campaign'),maps=campaign.slice(campaign.indexOf('let radarTile'),campaign.indexOf('function mapPosition'));
function surface(width=1862,height=1014){
 const canvas={width,height},ctx=new Proxy({canvas,globalAlpha:1,clears:0,words:[],images:0,depth:0,
  clearRect(){this.clears++},drawImage(){this.images++},strokeText(word){this.words.push(word)},
  save(){this.depth++},restore(){assert(this.depth>0);this.depth--},
  createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},
  createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})
 },{get:(o,k)=>o[k]??((...args)=>args.forEach(v=>{if(typeof v==='number')assert(Number.isFinite(v),k)}))});
 canvas.getContext=()=>ctx;canvas.c=ctx;return canvas
}
for(const reduce of [false,true]){
 const atlas=surface(),atlasGround=surface(),atlasAir=surface(1396,760);
 const mapWeather={setAttribute(n,v){this[n]=v},querySelector(){return this}};
 const nodes={atlas,atlasGround,atlasAir,mapWeather};
 let sprites=0;
 const c=vm.createContext({Math,document:{createElement(){sprites++;return surface()}},$:id=>nodes[id],
  L:(en,ka)=>c.opts.ka?ka:en,opts:{ka:false},innerWidth:reduce?700:1380,
  Image:class{naturalWidth=1862;naturalHeight=1014},matchMedia:()=>({matches:reduce}),
  landmarks:[],fleet:[],player:{x:1655,s:415},heading:0,waypoint:null,objective:()=>({x:1824,s:308})});
 vm.runInContext(['weather','steppe','atlas-weather'].map(read).join('\n')+'\n'+maps+`
  globalThis.timeManager=new TimeOfDayManager();timeManager.setTime(22.5);
  globalThis.weatherManager=new WeatherManager(timeManager,()=>.43);
  weatherManager.setWeather('rain');weatherManager.update(7,1);
  wideAtlas=true;Object.assign(atlasView,{x:862,s:1040});
  Object.assign(globalThis,{atlasWeather,atlasView});`,c);
 const before=JSON.stringify(c.weatherManager.snapshot());
 c.drawMap(true);
 assert.equal(mapWeather.textContent,'22:30  ·  Rain');assert.equal(mapWeather['aria-pressed'],String(!reduce));
 assert.equal(atlasAir.hidden,false);assert.equal(atlasAir.width,reduce?932:1396);
 assert(atlas.c.words.includes('Blackthorn Hollow'));assert.equal(atlasGround.c.words.length,0);
 assert.equal(atlasAir.c.words.length,0);assert.equal(atlasGround.c.images,1);
 c.atlasWeather.tick(0);c.atlasWeather.tick(16);c.atlasWeather.tick(50);
 assert.equal(atlasAir.c.clears,reduce?1:2);
 if(reduce)mapWeather.onclick();
 const initial=atlasAir.c.clears;
 for(let i=0;i<144;i++)c.atlasWeather.tick(100+i*1000/60);
 const frames=atlasAir.c.clears-initial;
 assert(frames>=40&&frames<=58,'Throttle motion');assert.equal(sprites,3,'Reuse cloud textures');
 assert.equal(atlas.c.clears,1);assert.equal(atlasGround.c.clears,1);
 assert.equal(JSON.stringify(c.weatherManager.snapshot()),before);
 mapWeather.onclick();const paused=atlasAir.c.clears;
 c.atlasWeather.tick(7000);c.atlasWeather.tick(7050);
 assert.equal(atlasAir.c.clears,paused);
 c.atlasView.zoom=1.43;c.atlasView.x=940;c.drawMap(true);
 assert.equal(sprites,3);assert.equal(mapWeather['aria-pressed'],'false');
 c.atlasView.zoom=2;c.drawMap(true);
 assert(atlasGround.hidden&&atlasAir.hidden&&mapWeather.hidden);
 const closed=atlasAir.c.clears;c.atlasWeather.tick(9600);assert.equal(atlasAir.c.clears,closed);
 c.weatherManager.setWeather('auto');c.weatherManager.update(7,9);c.opts.ka=true;
 c.atlasView.zoom=1;c.drawMap(true);
 const info=c.atlasWeather.prepare(c.atlasView);
 assert.equal(info.sky.area[9].rain,0);assert(info.sky.area[9].storm);assert.equal(info.sky.area[5].rain,0);
 assert.equal(info.prints.length,0,'Refresh the active prints before plotting');
 assert(mapWeather.textContent.includes('მშრალი ელვა'));assert(atlas.c.words.includes('გონიოს ციხე'));
 c.atlasWeather.hide();
 for(const sheet of [atlasGround,atlasAir,atlas])assert.equal(sheet.c.depth,0)
}
console.log('Weather overlays, regional rain limits, reduced motion, time freeze, zoom and both map languages passed');
