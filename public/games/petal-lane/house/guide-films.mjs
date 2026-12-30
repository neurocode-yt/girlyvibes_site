// Full videos linked from the public Arabic guides, chosen for the Lantern Theatre.
// Only these fixed IDs can be played. New uploads and private activity drafts
// never enter this list automatically. The last field is the runtime in seconds.
const films=[
  ['school-bag','jUpGneP8Cso','school','Packing a school bag','تجهيز حقيبة المدرسة',669],
  ['study-desk','1Z5a1BSdsHY','school','A desk for studying','ترتيب مكتب المذاكرة',490],
  ['study-methods','vxtvEgJVhGs','school','Study tips by subject','طرق المذاكرة لكل مادة',778],
  ['school-day','nT5abavMktU','school','A day at school','روتين يوم دراسي',801],
  ['weekend-routine','tz60lloVNV4','routines','A weekend with Maryam','نهاية الأسبوع مع مريم',524],
  ['morning-intention','pq8gHGtND9Q','routines','Morning podcast','بودكاست الصباح',1374],
  ['holiday-ideas','GOss_2lU-0U','creativity','15 ideas for the holidays','١٥ فكرة للإجازة',830],
  ['confidence-practice','fd_-tLUinn0','kindness','Building confidence','خطوات لبناء الثقة بالنفس',856],
  ['making-videos','dE0xP_VtMLM','channel','Making Girly Vibes videos','كيف تصنع مريم فيديوهاتها؟',2362],
];

export const guideFilms=films.map(([guide,id,topic,en,ar,seconds])=>({
  guide,id:'video-'+id,topic,title:[en,ar],seconds,watch:true,embed:true,short:false,
}));
