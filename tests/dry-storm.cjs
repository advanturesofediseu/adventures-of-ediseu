const assert=require('node:assert/strict');
require('../dist/weather.js');
const w=new WeatherManager(new TimeOfDayManager(),()=>.521);
w.setWeather('storm');w.update(7,1);
assert.equal(w.rain,1);
w.setWeather('auto');w.update(.01,9);
assert.equal(w.rain,0);
for(const old of ['rain','clear','storm','mist']){
 w.resumeAt({sector:9,hour:16,regions:[[9,old,32,1.8]]});
 w.setWeather(old);w.update(.01,9);w.setWeather('auto');
 let strikes=0,age=0;
 for(let i=0;i<5400;i++){
  w.time.update(.1);w.update(.1,9);age+=.1;
  assert.equal(w.rain+w.snow+w.dust,0);
  assert.equal(w.currentWeather,'storm');
  assert.equal(w.channels[3],0);
  assert(w.sky.every(Number.isFinite)&&Math.abs(Math.hypot(...w.light)-1)<.001);
  if(w.lightning){strikes++;assert.equal(w.bolt,1);age=0}
  assert(age<=13.4)
 }
 assert(strikes>35)
}
w.update(7,1);w.setWeather('rain');w.update(7,1);
assert.equal(w.bolt,0);assert.equal(w.rain,1);assert.equal(w.weights[9],0)
console.log('Passed four legacy schedules, wet borders and 36 minutes of dry lightning.');
// Profiles used by multiple sectors share the same regional forecast.
const dry=new WeatherManager(new TimeOfDayManager(),()=>.99);
for(const [id,preset] of [[1,'rain'],[1,'storm'],[6,'desertRain'],[8,'mist'],[8,'rain']]){
 dry.resumeAt({sector:id,regions:[[id,preset,90,1.8]]});
 assert.equal(dry.rain,0);assert.equal(dry.regions[id].state,'clear')
}
for(let i=0;i<100;i++){
 dry.random=()=>(i+.5)/100;
 for(let s=0;s<=9;s++){
  dry.update(200,s);
  assert.equal(dry.rain,0);
  assert.equal(dry.channels[3],0)
 }
}
console.log('Automatic weather stays dry in all ten sectors and on resuming rainy saves.');
