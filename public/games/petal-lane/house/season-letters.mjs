// Original in-house correspondence. Calendar rotation only changes the
// featured envelope. Every letter stays available, including offline.
export const letters=[
  {id:'spring',name:['Spring','الربيع'],title:['The pink umbrella','المظلّة الوردية'],mark:'✿',
    text:['I took my umbrella into the garden. When I got home, I found a little roof of petals inside it. Shall we hang them over the stairs?','أخذت مظلّتي إلى الحديقة، ولما رجعت وجدت بداخلها سقفًا صغيرًا من البتلات. هل نعلّقها فوق الدرج؟'],
    event:['Petal shower','مطر البتلات'],colors:[0xf6739b,0xffdae5,0x93d7ab]},
  {id:'summer',name:['Summer','الصيف'],title:['A pocket of sunshine','شمس في جيبي'],mark:'☀',
    text:['I tried to save a sunbeam in my pocket for the evening. It slipped away, so I folded a dozen little suns instead. Will you help me light them?','حاولت أن أحتفظ بشعاع شمس في جيبي للمساء، لكنه أفلت منّي. فطويت اثنتي عشرة شمسًا من الورق. هل تساعدينني في إضاءتها؟'],
    event:['Sun parade','موكب الشمس'],colors:[0xffab35,0xffec88,0x48c7ba]},
  {id:'autumn',name:['Autumn','الخريف'],title:['A tiny boat','قارب صغير'],mark:'❧',
    text:['A copper leaf sailed all the way across the fountain. I picked it up before the second lap. What would a whole fleet look like?','أبحرت ورقة نحاسية اللون عبر النافورة. التقطتُها قبل دورتها الثانية. كيف سيبدو أسطول كامل من الأوراق؟'],
    event:['Leaf dance','رقصة الأوراق'],colors:[0xc6533e,0xffae55,0xe3784f]},
  {id:'winter',name:['Winter','الشتاء'],title:['Four little prints','أربع طبعات صغيرة'],mark:'❄',
    text:['I followed four tiny prints to the warmest chair in the house. Our kitten slept through the snow. Let’s make snowflakes that can stay indoors.','تبعتُ أربع طبعات صغيرة إلى أدفأ كرسي في البيت. نامت قطّتنا طوال تساقط الثلج. لنصنع رقاقات ثلج تبقى معنا في الداخل.'],
    event:['Snow lanterns','فوانيس الثلج'],colors:[0x74b8ed,0xe3f7ff,0xba92e8]}
];
export function seasonalSave(value){
  return {theme:letters.find(l=>l.id===value?.theme)?.id??null,
    read:Number.isInteger(value?.read)&&value.read>=0&&value.read<=15?value.read:0};
}
export function seasonalView(data,now=Date.now()){
  const week=Math.floor((now-Date.UTC(2026,11,28))/604800000);
  const featured=((week%4)+4)%4;
  return {featured,index:featured,open:false,time:-1};
}
export function seasonalAction(data,v,action){
  const l=letters[v.index];
  if(!l)return false;
  if(Number.isInteger(action)&&letters[action]){
    v.index=action;v.open=false;v.time=-1;
  }else if(action==='read'){
    data.read|=1<<v.index;v.open=true;
  }else if(action==='hang'&&v.open){
    data.theme=l.id;v.time=0;
  }else if(action==='clear'){
    data.theme=null;v.time=-1;v.open=false;
  }else if(action==='stop'){
    v.time=-1;
  }else return false;
  return true;
}
export function seasonalPanel({data,v,tr,button,grid,h,element,explain,primary,draw,show,save}){
  const l=letters[v.index],active=data.theme===l.id;
  function choose(id){
    if(!seasonalAction(data,v,id))return;
    if(['read','hang','clear'].includes(id))save();
    draw();
  }
  h(...l.title);
  const row=grid();
  for(const [i,s] of letters.entries()){
    const b=button(s.mark+' '+tr(...s.name),()=>choose(i),row);
    b.setAttribute('aria-pressed',String(i===v.index));
    b.classList.add('season-choice');
  }
  if(!v.open){
    explain('This week · '+letters[v.featured].name[0]+'  ·  '+(data.read&(1<<v.index)?'Read':'Sealed'),
      'هذا الأسبوع · '+letters[v.featured].name[1]+'  ·  '+(data.read&(1<<v.index)?'مقروءة':'مختومة'));
    primary('Open the letter','افتحي الرسالة',()=>choose('read'));
  }else{
    const letter=element('p',tr(...l.text),undefined,'season-letter');
    element('strong','♡ '+tr('Maryam','مريم'),letter);
    if(v.time>=0)explain(...l.event);
    if(active)primary('Replay celebration','أعيدي الاحتفال',()=>choose('hang'));
    else primary('Decorate the hall','زيّني البهو',()=>choose('hang'));
    if(v.time>=0)button(tr('Stop celebration','أوقفي الاحتفال'),()=>choose('stop'));
  }
  if(data.theme)button(tr('Put decorations away','أزيلي الزينة'),()=>choose('clear'));
  button(tr('Back to the invitation','العودة إلى الدعوة'),()=>show('desk'));
}
