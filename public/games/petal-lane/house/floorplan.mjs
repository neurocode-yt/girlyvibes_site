// The number is the room number in maryam-house.md. Local metres, +Z south.
// Each entry gives a threshold, an inward unit vector and the clear span.
// The court, towers and roof are open loggias, delineated by inlaid borders.
export const destinations=[
  ['gate',0,'Rose Walk','طريق الورد',[-4.8,4.8,32,37],[0,35.35,0,-1,5.5]],
  ['fountain',0,'Fountain Court','فناء النافورة',[-9.6,10.7,17,32],[0,32,0,-1,5.4]],
  ['winter',0,'Winter Garden','الحديقة الشتوية',[10.7,20.7,23.3,33.3],[10.7,29.55,1,0,2.5]],
  ['grotto',-1,'Moonlit Grotto','مغارة القمر',[10.62,23.8,.4,16.8],[17,.4,0,1,3.58]],
  ['archive',-1,'Lost Letters Archive','أرشيف الرسائل المفقودة',[-10.3,10.3,-17,-10],[6,-10,0,-1,3.4]],
  ['theatre',-1,'Lantern Theatre','مسرح الفوانيس',[-23.8,-12.14,10.56,17],[-17.35,10.56,0,1,2.74]],
  ['library',0,'Story Library','مكتبة القصص',[-18.9,-10.3,-17,-11],[-10.3,-13.2,-1,0,3.2]],
  ['desk',0,'Grand Hall','البهو الكبير',[-10.3,10.3,-6.3,17],[0,17,0,-1,5.3]],
  ['talks',0,'Girly Talks Salon','جلسة بنات',[-23.8,-13.6,4,13.2],[-13.6,10.81,-1,0,2.7]],
  ['kitchen',0,'Maryam’s Kitchen','مطبخ مريم',[12.9,23.8,-1.6,11.9],[15.6,11.9,0,-1,3.2]],
  ['cafe',0,'Pookie Boba Café','مقهى بوكي بوبا',[-21,-9.6,22,36.5],[-9.6,29.55,-1,0,3.3]],
  ['ballroom',0,'Rose Ballroom','قاعة الورد',[3.25,10.15,-17,-6.3],[6.7,-6.3,0,-1,2.85]],
  ['school',1,'School Studio','مرسم المدرسة',[-23.8,-10.3,-1.14,17],[-11.86,-1.14,0,1,2.24]],
  ['musicBox',1,'Rose Bridge','جسر الورد',[-10.3,10.3,-10,-2],[-10.3,-5.15,1,0,4]],
  ['salon',1,'Confidence Salon','صالون الثقة',[12.94,23.8,9.52,17],[12.94,11.69,1,0,2.22]],
  ['post',1,'Friend Post Office','بريد الأصدقاء',[12.94,23.8,.36,9.52],[12.94,4.94,1,0,2.84]],
  ['dream',1,'Dream Atelier','مرسم الأحلام',[-10.3,-2.9,-17,-10.3],[-6.6,-10.3,0,-1,3.2]],
  ['calm',1,'Calm Room','غرفة الهدوء',[2.9,10.3,-17,-10.3],[6.6,-10.3,0,-1,3.2]],
  ['studio',2,'Maryam’s Studio','استوديو مريم',[12.4,23.8,7.7,17],[18.35,7.7,0,1,2.7]],
  ['loft',2,'Editing Loft','غرفة المونتاج',[16.75,23.8,-2,5],[16.75,2.38,1,0,2.68]],
  ['wardrobe',2,'Wardrobe','خزانة الملابس',[-23.8,-13.3,.46,8.5],[-13.3,5.06,-1,0,2.68]],
  ['braids',2,'Style & Braids Studio','استوديو الأناقة والضفائر',[-23.8,-13.3,8.5,17],[-13.3,13.48,-1,0,2.72]],
  ['suite',2,'My Suite','جناحي',[-10.3,10.3,-1.4,17],[10.3,6.55,-1,0,3.4]],
  ['nursery',2,'Coco’s Nursery','غرفة كوكو',[3.05,10.2,-17,-7.8],[6.6,-7.8,0,-1,2.8]],
  ['swing',3,'Sunset Pavilion','جناح الغروب',[.45,6.55,10.15,13.85],[4.7,10.15,0,1,2.66]],
  ['bridge',3,'Skybridge','جسر السماء',[-10.5,10.5,21.6,26.2],[10.5,23.9,-1,0,3.8]],
  ['telescope',3,'Observatory','المرصد',[-4.35,4.35,-11.95,-3.25],[0,-3.25,0,-1,4]],
  ['clock',3,'Clock Room','غرفة الساعة',[-15.02,-10.1,-12.38,-7.16],[-15.02,-8.78,1,0,2.56]],
  ['lanterns',3,'Lantern Garden','حديقة الفوانيس',[-14.5,-8.9,24.7,28.3],[-11.7,24.7,0,1,3.4]],
  ['sundial',3,'Sundial Court','فناء المزولة',[-7.35,-1.35,6,13.57],[-4.35,13.57,0,-1,3.32]]
].map(([id,f,en,ar,bounds,door],i)=>({id,f,en,ar,bounds,door,number:i+1}));
export const byRoom=Object.fromEntries(destinations.map(d=>[d.id,d]));
export function roomAt(p){
  if(p.flight)return;
  let match;
  for(const d of destinations){
    if(p.floor!==d.f)continue;
    const [l,r,n,s]=d.bounds;
    if(p.x<l||p.x>r||p.z<n||p.z>s)continue;
    // Right on a shared edge, prefer the room that owns the sign.
    if(p.x===d.door[0]&&p.z===d.door[1])return d;
    match??=d;
  }
  return match;
}
// Only the footprints and doors belong to the shared plan. The two
// activities on the north gallery remain independent of these shells.
export const gallerySpots={dream:[1,-6.6,-12.6],calm:[1,6.6,-12.6]};
export const partitions=[
  [-1,-3.95,-10,12.7,.24],[-1,9,-10,2.6,.24],
  [0,13.45,11.9,1.1,.26],[0,17.425,11.9,.45,.26],[0,22.075,11.9,3.45,.26],
  [0,12.9,9.79,.26,4.22],[0,12.9,1.55,.26,6.3],
  ...[-1,1].flatMap(s=>[
    [1,3.95*s,-10.3,2.1,.25],[1,9.25*s,-10.3,2.1,.25],
    [1,2.9*s,-13.6,.24,6.6],[1,10.3*s,-10.79,.24,.98],[1,10.3*s,-15.59,.24,2.42]
  ]),
  [2,-6.25,-1.4,8.1,.25],[2,8.92,-1.4,2.76,.25],[2,2.88,-1.4,2.16,.25],
];
// Fronts that need a new arch. The other thresholds use their existing bays.
export const arches=['archive','kitchen','dream','calm'];
export const gardenArches=['cafe','sundial'];
export function guardDestinations(block,h){
  for(const [f,x,z,w,d] of partitions)block(x,z,w,d,f*h,h);
  for(const id of gardenArches){
    const {f,door:[x,z,dx,dz,w]}=byRoom[id];
    for(const s of [-1,1])block(x+dz*s*w/2,z-dx*s*w/2,.26,.26,f===0?-.96:f*h,3.6);
  }
}

// Keep the base furniture in the movement plan even with no renderer.
// Preserve the order of the bookcases for the seeded book colours.
export const rampRails=[-8.75,-5.05],pots=[3.88,8.92];
export const topiary=Array.from({length:6},(_,i)=>19+i*3);
export const spires=[15.3,-15.3];
const cases=[
  [-19,-14,-6,6,14,19].map(x=>[x,-16.29]),
  [[-15.9,-15.96],[15.9,-15.96]],
  [[-15.23,-1.14],[-19.69,-1.14]],
  [[-13.28,-16.25],[13.28,-16.25]]
];
const benches=[
  [],
  [[-6.54,-15.63],[-22.66,6.5,1],[22.66,6.5,-1]],
  [[-22.68,6.45,1],[-6.5,-15.6],[6.5,-15.6]],
  [[-6.5,-15.6]]
];
export function furnishings(f,rise,shelves,seat){
  for(const [x,z] of cases[f+1])shelves(x,rise*f,z,0);
  for(const [x,z,side=0] of benches[f+1])seat(x,rise*f,z,side*Math.PI/2);
}
export function guardFurnishings(block,rise){
  for(const f of [-1,0,1,2])furnishings(f,rise,
    (x,y,z)=>block(x,z,4.16,.8,y,3.94),
    (x,y,z,a)=>block(x,z,a?1.63:3.73,a?3.73:1.63,y,1.21,false));
  for(const x of rampRails)block(x,23.6,.12,8.8,-1,2);
  for(const side of [-1,1]){
    for(const z of topiary)block(side*22,z,1.36,1.36,-1,5);
    for(const x of pots)block(side*x,7.8,1.19,1.09,0,1.3,false);
    for(const z of spires)block(side*25.46,z,3.56,3.56,3*rise,3);
  }
}
