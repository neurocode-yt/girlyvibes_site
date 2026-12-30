// Keep companion ownership independent of the resettable treasure hunt.
// The best hunt total earns credit once. Daily care earns repeatable credit.
const CatCare = (() => {
  const key = 'petal-lane.companion.v1';
  // One global playtest window. Never add promotional credit to permanent earnings.
  const trialStart = Date.parse('2026-12-26T15:03:00Z');
  const trialEnd = trialStart + 24 * 60 * 60 * 1000;
  const price = 100, reward = 15;
  const outfits = [
    ['Rose ribbon','شريطة وردية',0,'🎀'],['Mint cape','عباءة النعناع',25,'🍃'],
    ['Lilac garland','إكليل البنفسج',35,'🌸'],['Berry beret','قبعة الفراولة',45,'🍓'],
    ['Sailor suit','زي البحّارة',55,'⚓'],['Honey crown','تاج العسل',75,'👑'],
  ];
  const needs = ['feed','water','play','brush','nap'];
  function dateKey(ms) {
    const d = new Date(ms);
    return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
  }
  function start(amount) {
    let saved,raw,persistent=true;
    try { raw=localStorage.getItem(key);saved=JSON.parse(raw); } catch { persistent=false; }
    const count=v=>Number.isSafeInteger(v)&&v>0?v:0;
    const valid=i=>Number.isInteger(i)&&!!outfits[i];
    const owned=new Set([0,...(Array.isArray(saved?.owned)?saved.owned.filter(valid):[])]);
    // Some older saves have just the worn outfit. Keep it on reload.
    if(valid(saved?.worn))owned.add(saved.worn);
    const data = {
      name:typeof saved?.name==='string'?Array.from(saved.name.trim()).slice(0,18).join(''):'',
      best:count(saved?.best),spent:count(saved?.spent),trialSpent:count(saved?.trialSpent),
      days:count(saved?.days),day:count(saved?.day),
      done:Array.isArray(saved?.done)?[...new Set(saved.done.filter(n=>needs.includes(n)||n==='hug'))]:[],
      worn:valid(saved?.worn)?saved.worn:0,owned:[...owned],
      last:Object.fromEntries(needs.filter(n=>Number.isFinite(saved?.last?.[n])).map(n=>[n,saved.last[n]])),
    };
    function save() {
      try {
        if(localStorage.getItem(key)!==raw){persistent=false;return;}
        const next=JSON.stringify(data);
        localStorage.setItem(key,next);raw=next;persistent=true;
      }
      catch { persistent=false; }
    }
    function earn(total) {
      if(total>data.best) { data.best=total; save(); }
    }
    earn(amount);
    function bonus(now=Date.now()) {
      if(now<trialStart || now>=trialEnd) return 0;
      return Math.max(0,1000-(data.trialSpent || 0));
    }
    function balance() { return data.best+data.days*reward-data.spent+bonus(); }
    function spend(cost) {
      const credit=bonus();
      if(credit) {
        if(credit<cost) return false;
        data.trialSpent=(data.trialSpent || 0)+cost;
      } else {
        if(data.best+data.days*reward-data.spent<cost) return false;
        data.spent+=cost;
      }
      return true;
    }
    function rename(name) {
      if(!data.name || !name.trim()) return false;
      data.name=Array.from(name.trim()).slice(0,18).join('');
      save();
      return true;
    }
    function adopt(name,ms=Date.now()) {
      if(data.name || !name.trim() || !spend(price)) return false;
      data.name=Array.from(name.trim()).slice(0,18).join('');
      for(const need of needs) data.last[need]=ms-5*3600000;
      save();
      return true;
    }
    function wear(i) {
      if(!data.name || !Number.isInteger(i) || !outfits[i]) return false;
      if(!data.owned.includes(i)){
        const cost=outfits[i][2];
        if(!spend(cost)) return false;
        data.owned.push(i);
      }
      data.worn=i;
      save();
      return true;
    }
    function today(ms=Date.now()) {
      return data.day===dateKey(ms)?data.done:[];
    }
    function care(action,ms=Date.now()) {
      if(!data.name || !(needs.includes(action)||action==='hug')) return 0;
      const day=dateKey(ms);
      if(action==='hug') data.last.play=Math.max(data.last.play??0,ms-4*3600000);
      else data.last[action]=ms;
      if(day>data.day){ data.day=day; data.done=[]; }
      let bonus=0;
      if(day===data.day && !data.done.includes(action)){
        data.done.push(action);
        if(data.done.length===3){ data.days++; bonus=reward; }
      }
      save();
      return bonus;
    }
    function health(ms=Date.now()){
      // Offline time has a gentle floor. No illness, lost purchases or reset streaks.
      return needs.map((k,i)=>Math.round(Math.max(30,100-
        Math.max(0,ms-(data.last[k]??ms))/3600000*[2.1,2.4,1.7,1.25,1.65][i])));
    }
    return {data,earn,bonus,balance,adopt,wear,rename,care,today,health,get persistent(){return persistent}};
  }
  return {trialStart,trialEnd,start,outfits,price,reward,needs};
})();
