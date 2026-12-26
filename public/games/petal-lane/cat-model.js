// A small articulated calico. Local +Z is her nose. Bake rigid pieces together
// so the whiskers, toes and markings don't each cost a draw on mobile.
function createKitten() {
  const T = THREE, pi = Math.PI;
  const cream = 0xfff3df, white = 0xfffcf5, peach = 0xf2aa63, ginger = 0xb76037;
  const ink = 0x372137, rose = 0xf08c91, cocoa = 0x65424b;
  const fur = Art.satin(new T.MeshStandardMaterial({ vertexColors: true, roughness: .84 }), .16);
  const pieces = new Map();
  function joint(parent, x=0, y=0, z=0) {
    const g = new T.Group();
    g.position.set(x,y,z);
    if (parent) parent.add(g);
    pieces.set(g, { p:[], n:[], c:[], i:[] });
    return g;
  }
  const transform = new T.Object3D(), normal = new T.Matrix3(), v = new T.Vector3();
  function shape(g, geo, tint, x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0) {
    transform.position.set(x,y,z);
    transform.scale.set(w,h,d);
    transform.rotation.set(rx,ry,rz);
    transform.updateMatrix();
    normal.getNormalMatrix(transform.matrix);
    const batch = pieces.get(g), start = batch.p.length/3;
    const color = new T.Color(tint), a = geo.attributes;
    for (let j=0; j<a.position.count; j++) {
      v.fromBufferAttribute(a.position,j).applyMatrix4(transform.matrix);
      batch.p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(a.normal,j).applyNormalMatrix(normal);
      batch.n.push(v.x,v.y,v.z);
      batch.c.push(color.r,color.g,color.b);
    }
    for (let j=0; j<(geo.index?.count ?? a.position.count); j++)
      batch.i.push(start+(geo.index ? geo.index.getX(j) : j));
  }
  const sphere = new T.SphereGeometry(1,16,12), bead = new T.SphereGeometry(1,9,7);
  function ball(g,c,x,y,z,w,h=w,d=w,rz=0,rx=0) {
    shape(g, w>.046 ? sphere : bead,c,x,y,z,w,h,d,rx,0,rz);
  }
  function line(g,c,r,...points) {
    const path = new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    shape(g,new T.TubeGeometry(path,12,r,6,false),c);
  }
  const root=joint(), body=joint(root), head=joint(body,0,.51,.192);
  ball(body,cream,0,.298,-.035,.169,.174,.292,0,-.16);
  ball(body,peach,-.031,.353,-.16,.149,.137,.164);
  ball(body,white,0,.333,.13,.163,.185,.147);
  for (let i=-2;i<=2;i++)
    ball(body,white,.055*i,.292+.012*Math.abs(i),.236-.013*i*i,.045,.086,.042,i*.23);
  ball(head,cream,0,0,0,.236,.202,.205);
  ball(head,white,0,-.052,.054,.228,.149,.158);
  ball(head,peach,-.105,.068,.048,.136,.14,.15,-.17);
  ball(head,cocoa,.126,.106,-.048,.111,.098,.125,.4);
  for(let j=-1;j<=1;j++)
    ball(head,ginger,-.109+.034*j,.142,.144-.014*Math.abs(j),.009,.041,.009,-.34);
  const eyes=[], ears=[], paws=[], lids=joint(head);
  for(const k of [-1,1]) {
    const ear=joint(head,k*.145,.113,-.025);
    ears.push(ear);
    // Rounded triangular ears with a recessed pink lining.
    const outline=new T.Shape();
    outline.moveTo(-.102,0);
    outline.quadraticCurveTo(-.109,.046,-.021,.172);
    outline.quadraticCurveTo(0,.201,.021,.172);
    outline.quadraticCurveTo(.109,.046,.102,0);
    outline.lineTo(-.102,0);
    const geo = new T.ExtrudeGeometry(outline,{depth:.028,bevelThickness:.012,bevelSize:.009,bevelSegments:3,curveSegments:7});
    shape(ear,geo,k<0?peach:cocoa,0,0,-.015);
    shape(ear,geo,0xff999c,0,.019,.023,.7,.76,.5);
    for(let j=-1;j<=1;j++) ball(ear,cream,j*.029,.045,.045,.019,.042,.014,-j*.28);
    for(let i=0;i<3;i++)
      ball(head,white,k*(.208-.009*i),-.043-.033*i,.042,.052,.029,.051,-k*(.24+i*.19));
    const eye=joint(head,k*.098,.006,.188);
    eye.rotation.y=k*.34;
    eyes.push(eye);
    line(lids,ink,.005,[k*.049,-.013,.212],[k*.094,.006,.218],[k*.143,-.011,.192]);
    ball(eye,ink,0,0,0,.059,.065,.024);
    ball(eye,0x248886,0,-.004,.007,.054,.057,.024);
    ball(eye,0x87e1be,0,-.018,.015,.048,.039,.019);
    ball(eye,0x241c35,0,.006,.022,.037,.051,.021);
    ball(eye,white,-.016,.027,.042,.015);
    ball(eye,white,.019,-.016,.042,.006);
    line(head,cocoa,.004,[k*.069,.087,.18],[k*.096,.097,.169],[k*.121,.094,.15]);
    ball(head,0xffb5ac,k*.152,-.061,.177,.032,.014,.01);
    ball(head,white,k*.034,-.072,.2,.051,.039,.026);
    line(head,cocoa,.003,[0,-.063,.227],[k*.019,-.081,.226],[k*.041,-.074,.226]);
    for(let j=0;j<3;j++) {
      ball(head,0xc98f7a,k*(.052+j*.009),-.057-j*.009,.224-j*.002,.003);
      line(head,0xe8ccae,.0017,[k*.079,-.069-j*.011,.215],
        [k*.196,-.061-j*.024,.208],[k*.315,-.047-j*.046,.169]);
    }
    for(const front of [true,false]) {
      const leg=joint(root,k*.102,.29,front?.135:-.19);
      paws.push({leg,k,front});
      ball(leg,front?white:cream,0,-.066,0,front?.054:.08,.12,front?.059:.094);
      ball(leg,k<0&&front?peach:cream,0,-.173,0,.047,.09,.052);
      ball(leg,white,0,-.243,.023,.058,.046,.077);
      for(let j=-1;j<=1;j++) ball(leg,white,j*.031,-.251,.068,.024,.031,.032);
      ball(leg,rose,0,-.285,.028,.026,.006,.025);
    }
  }
  ball(head,0xc86577,0,-.048,.229,.022,.014,.013);
  ball(head,rose,0,-.054,.23,.014,.014,.012);
  ball(head,white,-.006,-.045,.242,.005);
  const tail=joint(root,0,.315,-.259);
  const curve=new T.CatmullRomCurve3([[0,0,0],[.066,.05,-.133],[.157,.23,-.188],
    [.21,.391,-.163],[.279,.443,-.117],[.344,.398,-.06]].map(p=>new T.Vector3(...p)));
  for(let j=0;j<22;j++){
    const p=curve.getPoint(j/21),r=.049+.013*Math.sin(pi*j/21);
    ball(tail,j>17?white:j%7<3?ginger:peach,p.x,p.y,p.z,r);
  }
  const looks=[];
  const heart=Art.heartGeometry();
  function bow(g,x,y,z,c) {
    for(const k of [-1,1]) ball(g,c,x+.044*k,y,z,.048,.038,.025,k*.38);
    ball(g,0xffcd55,x,y,z+.018,.024);
  }
  for (const [id,c] of [0xf75e87,0x13bba7,0x9071df,0xe64e69,0x4073c9,0xffb437].entries()){
    const bib=joint(body), hat=joint(head);
    looks.push({bib,hat});
    shape(bib,new T.TorusGeometry(.147,.021,8,32),c,0,.374,.141,1,1,1,pi/2);
    shape(bib,heart,0xffbf39,0,.262,.303,.055,.055,.058);
    if(id===0) bow(bib,0,.297,.304,c);
    if(id===1 || id===4) {
      // Scalloped cape with a contrasting border and neck ribbon.
      for(let j=-2;j<=2;j++){
        const x=j*.071, y=.47-.024*j*j;
        ball(bib,c,x,y,-.052,.066,.048,.223,-j*.52,-.18);
        ball(bib,0xffdfa1,x,y-.033,-.238,.064,.034,.049);
      }
      bow(bib,0,.297,.304,c);
      if(id===4) {
        ball(hat,c,0,.206,0,.142,.061,.123);
        ball(hat,0xffca62,0,.267,0,.025);
        shape(hat,heart,white,0,.21,.122,.051,.051,.05);
      }
    }
    if(id===2 || id===5) {
      for(let j=-3;j<=3;j++){
        const x=.046*j,y=.209-.005*j*j,z=.063+.014*(3-Math.abs(j));
        if(id===2){
          for(let k=0;k<5;k++)ball(hat,j%2?0xf4bdff:c,x+.021*Math.sin(1.257*k),y+.021*Math.cos(1.257*k),z,.016);
          ball(hat,0xffcd45,x,y,z+.014,.012);
        }else{
          shape(hat,new T.ConeGeometry(.034,j%2?.073:.118,10),c,x,y,z);
          ball(hat,0xff668e,x,y+(j%2?.036:.059),z,.014);
        }
      }
      bow(bib,0,.297,.304,c);
    }
    if(id===3){
      ball(hat,c,0,.204,0,.153,.084,.136,.18);
      ball(hat,0x5baf65,.018,.286,0,.023,.038,.017,-.6);
      for(let j=-3;j<=3;j++)ball(hat,white,j*.034,.231-.004*j*j,.133-.006*j*j,.006,.011,.006);
      bow(bib,0,.297,.304,c);
    }
  }
  for(const [g,a] of pieces) {
    if(!a.i.length) continue;
    const geo=new T.BufferGeometry();
    for(const [attr,data] of [['position',a.p],['normal',a.n],['color',a.c]])
      geo.setAttribute(attr,new T.Float32BufferAttribute(data,3));
    geo.setIndex(a.i);
    g.add(new T.Mesh(geo,fur));
  }
  pieces.clear();
  function dress(choice) {
    looks.forEach(({bib,hat},i)=>{bib.visible=hat.visible=i===choice});
  }
  dress(0);
  function pose(t,phase,pace,action='',sit=0,focus=0) {
    const sleep=action==='nap', eat=action==='feed'||action==='water';
    const love=action==='pet'||action==='brush'||action==='hug', play=action==='play';
    const blink=(t+.24)%3.29;
    const closed=sleep||love ? .06 : .08+.92*Math.min(1,Math.abs(blink-.12)/.085);
    const breathe=.006*Math.sin(t*3.5), bob=.018*pace*Math.abs(Math.sin(phase));
    body.position.y=breathe+bob-.036*sit-(sleep?.115:0);
    body.rotation.x=-.16*sit+(sleep?.21:0);
    head.position.y=.51+(eat?-.161+.021*Math.sin(t*9):sleep?-.049:love?.023:0);
    head.position.z=eat?.304:.192;
    head.rotation.set(eat?.82:sleep?.11:love?-.26:.05*Math.cos(t*3)-.077*pace,
      focus+.115*Math.sin(t*1.73),sleep?.35:love?.22*Math.cos(t*5):.058*Math.sin(t*2));
    lids.visible=closed<.29;
    eyes.forEach(e=>{e.visible=!lids.visible;e.scale.y=closed;});
    ears.forEach((e,i)=>e.rotation.z=(i? -1:1)*(.39+.035*Math.sin(t*3)+.18*Math.pow(Math.max(0,Math.cos(5*t+i)),12)));
    tail.rotation.set(-.83*sit-.13*pace+.08*Math.sin(t*3),.51*Math.sin(3*t),-.15-.34*sit);
    for(const {leg,k,front} of paws){
      const a=phase+(k<0?pi:0)+(front?0:pi);
      leg.rotation.x=pace*.65*Math.sin(a)+(play&&front&&k===1?-1.01:0);
      leg.position.y=.29+Math.max(0,Math.cos(a))*.052*pace;
      leg.scale.y=sleep?.48:front?1:1-.31*sit;
      if(!front||sleep)leg.position.y*=leg.scale.y;
    }
  }
  return {root,dress,pose};
}
