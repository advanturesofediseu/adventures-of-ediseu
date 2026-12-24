// Pure gameplay state. Time values are seconds of active play.
const inventoryRules = Object.freeze({
  baseCapacity: 50,
  startingCoins: 2,
  woodPrice: 2,
  foodPrice: 2,
  speedBonus: .25,
  speedSeconds: 30,
  stackElixirs: false, // When enabled each fruit has its own refreshable timer.
  healFraction: .15
});
const inventoryItems = {
  wood: {name:['Firewood','შეშა'],cost:1},
  pear: {name:['Pear','მსხალი'], cost:1, brew:'pearElixir', respawn:45},
  pomegranate: {name:['Pomegranate','ბროწეული'], cost:1, brew:'pomegranateElixir', respawn:45},
  redTulip: {name:['Red Tulip','წითელი ტიტა'], cost:1, brew:'tulipPotion', respawn:30},
  pearElixir: {name:['Pear Elixir','მსხლის ელექსირი'], cost:1, effect:'speed'},
  pomegranateElixir: {name:['Pomegranate Elixir','ბროწეულის ელექსირი'], cost:1, effect:'speed'},
  smokedChar: {name:['Smoked char','შებოლილი თევზი'], cost:1, effect:'heal',fraction:.20},
  char: {name:['Arctic char','არქტიკული თევზი'], cost:1, effect:'heal',fraction:.10},
  tulipPotion: {name:['Tulip Health Potion','ტიტის სამკურნალო წამალი'], cost:1, effect:'heal'}
};
// Cells 0–34 are individual pockets. Each of the next five rows holds
// three individual items or one long item. Upgrades append extra pockets.
const bagLayout = Object.freeze({pockets:35, rows:5, width:3});
class Inventory {
  constructor(rules=inventoryRules) {
    this.rules=rules;
    this.restore();
  }
  // Each unit lives at one index. A wide item's other cells resolve to
  // its leading index, so an item is only counted and saved once.
  get maxCapacity(){return this.slots.length}
  get counts(){
    const result=Object.fromEntries(Object.keys(inventoryItems).map(id=>[id,0]));
    for(const id of this.slots)if(id)result[id]++;
    return result;
  }
  get currentUsedSpace(){
    return this.slots.reduce((n,id)=>id?n+inventoryItems[id].cost:n,0);
  }
  EquipBackpack(newCapacity) {
    if(!Number.isSafeInteger(newCapacity)||newCapacity<this.rules.baseCapacity||
       newCapacity>10000||newCapacity<this.currentUsedSpace)return false;
    if(newCapacity<this.maxCapacity){
      const overflow=this.slots.splice(newCapacity);
      for(const id of overflow)if(id)this.add(id);
    }else if(newCapacity>this.maxCapacity){
      this.slots.push(...Array(newCapacity-this.maxCapacity).fill(null));
    }
    return true;
  }
  rowStart(i){
    const {pockets,rows,width}=bagLayout;
    return i>=pockets&&i<pockets+rows*width?i-(i-pockets)%width:-1;
  }
  anchor(i){
    if(!Number.isInteger(i)||i<0||i>=this.maxCapacity)return -1;
    const start=this.rowStart(i);
    return start>=0&&inventoryItems[this.slots[start]]?.cost===bagLayout.width?start:i;
  }
  // A matching item size may be exchanged. A long item must have a
  // completely free row, even when dropped on its middle or last cell.
  destination(id,i){
    if(!Object.hasOwn(inventoryItems,id)||this.anchor(i)<0)return -1;
    const start=this.anchor(i), width=inventoryItems[id].cost;
    if(this.slots[start])return inventoryItems[this.slots[start]].cost===width?start:-1;
    if(width===1)return i;
    const row=this.rowStart(i);
    if(width!==bagLayout.width||row<0)return -1;
    return this.slots.slice(row,row+width).some(Boolean)?-1:row;
  }
  place(id,i){
    const target=this.destination(id,i);
    if(target<0||this.slots[target])return false;
    this.slots[target]=id;
    return true;
  }
  add(id){
    for(let i=0;i<this.maxCapacity;i++)if(this.place(id,i))return true;
    return false;
  }
  move(from,to){
    const source=this.anchor(from),id=this.slots[source];
    if(!id)return false;
    const target=this.destination(id,to);
    if(target<0||source===target)return false;
    this.slots[source]=this.slots[target];
    this.slots[target]=id;
    return true;
  }
  buyFish(){
    if(this.coins<this.rules.foodPrice)return 'poor';
    if(!this.add('smokedChar'))return 'full';
    this.coins-=this.rules.foodPrice;
    return 'bought';
  }
  buyWood(yard){
    if(yard.stock<1)return 'empty';
    if(this.coins<this.rules.woodPrice)return 'poor';
    if(!this.add('wood'))return 'full';
    this.coins-=this.rules.woodPrice;
    yard.stock--;
    return 'bought';
  }
  get healFraction(){return Math.max(.10,Math.min(.20,this.rules.healFraction))}
  get speedMultiplier(){return 1+this.speed.size*this.rules.speedBonus}
  gather(node) {
    const item=inventoryItems[node.item];
    if(!item?.respawn||this.cooldowns.has(node.id))return 'unavailable';
    if(this.currentUsedSpace+item.cost>this.maxCapacity||!this.add(node.item))return 'full';
    this.cooldowns.set(node.id,item.respawn);
    return 'gathered';
  }
  use(id,hp,maxHP) {
    return this.useAt(this.slots.indexOf(id),hp,maxHP);
  }
  useAt(index,hp,maxHP){
    const slot=this.anchor(index),id=this.slots[slot];
    if(!id)return null;
    const item=inventoryItems[id];
    if(item.brew) {
      if(inventoryItems[item.brew].cost!==item.cost)return null;
    } else if(item.effect==='speed') {
      if(!this.rules.stackElixirs)this.speed.clear();
      this.speed.set(id,this.rules.speedSeconds);
    } else if(item.effect==='heal') {
      if(!(hp>0&&maxHP>0))return null;
      hp=Math.min(maxHP,hp+maxHP*(item.fraction??this.healFraction));
    } else return null;
    this.slots[slot]=item.brew??null;
    return {hp,brewed:item.brew};
  }
  tick(dt) {
    if(!(dt>0))return;
    for(const timers of [this.speed,this.cooldowns])for(const [id,left] of timers){
      if(left-dt<=1e-8)timers.delete(id);
      else timers.set(id,left-dt);
    }
  }
  snapshot() {
    return {coins:this.coins,slots:this.slots.slice(),counts:this.counts,maxCapacity:this.maxCapacity,speed:[...this.speed],cooldowns:[...this.cooldowns]};
  }
  restore(data,nodes=new Map()) {
    this.slots=Array(this.rules.baseCapacity).fill(null);
    this.speed=new Map();
    this.cooldowns=new Map();
    this.coins=Number.isSafeInteger(data?.coins)&&data.coins>=0?data.coins:this.rules.startingCoins;
    if(!data)return;
    this.EquipBackpack(data.maxCapacity);
    if(Array.isArray(data.slots)){
      for(let i=0;i<Math.min(data.slots.length,this.maxCapacity);i++){
        const id=data.slots[i];
        if(typeof id==='string')this.place(id,i);
      }
    }else{
      // Older saves only have totals. Expand them once in catalog order.
      for(const id of Object.keys(inventoryItems)){
        const n=data.counts?.[id];
        if(Number.isSafeInteger(n))for(let j=0;j<n;j++)if(!this.add(id))break;
      }
    }
    const valid=entries=>Array.isArray(entries)?entries.filter(e=>Array.isArray(e)&&Number.isFinite(e[1])&&e[1]>0):[];
    for(const [id,t] of valid(data.speed))if(inventoryItems[id]?.effect==='speed'){
      this.speed.set(id,Math.min(t,this.rules.speedSeconds));
      if(!this.rules.stackElixirs)break;
    }
    for(const [id,t] of valid(data.cooldowns)){
      const node=nodes.get(id);
      if(node)this.cooldowns.set(id,Math.min(t,inventoryItems[node.item].respawn));
    }
  }
}
