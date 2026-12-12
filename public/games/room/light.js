export function blinkAt(ms, reduced) {
  if (reduced) return 0;
  const t = ms % 10700;
  const age = t < 5200 ? t - 3270 : t < 8500 ? t - 7370 : t - 9920;
  if (age < 0 || age > 204) return 0;
  const u = age < 82 ? age / 82 : (204 - age) / 122;
  return u * u * (3 - 2 * u);
}
// Light the rotating head in portrait coordinates across all five complexions.
export const portraitLight = `
uniform float yaw;
uniform sampler2D portraitMap;

// The lid slides over the unmodified iris. Each eye has its own canthus,
// lash curve and aperture, measured on the original portrait tile.
uniform float blink;
vec3 eyelid(vec3 skin,vec2 p){
 if(blink<=0. || p.y>227. || p.y<171. || p.x<409. || p.x>574.)return skin;
 bool left=p.x<500.;
 float u=left?(482.-p.x)/51.:(p.x-525.)/41.;
 if(u<-.05||u>1.4)return skin;
 float t=clamp(u,0.,1.);
 float arc=sin(3.14159*t);
 float corner=left?mix(212.,211.,t):mix(206.,191.,t);
 float bottom=corner+arc*(left?7.:6.);
 float top=corner-arc*(left?15.:14.)-3.*t;
 float h=mix(top,bottom,blink);
 float wing=max(u-1.,0.);
 h-=wing*(left?15.:21.);
 float height=p.y-h;
 float density=smoothstep(-.02,.104,u)*(1.-smoothstep(1.,left?1.34:1.094,u));
 float blend=smoothstep(-.075,.051,u)*(1.-smoothstep(left?1.29:1.032,left?1.43:1.192,u));
 float fold=left?mix(198.,193.,t)-7.*arc:mix(186.,173.,t)-7.*arc;
 float mask=blend*smoothstep(fold-3.,fold+3.,p.y)*(1.-smoothstep(-.8+blink*5.,1.+blink*7.,height-wing*38.-smoothstep(.8,1.,u)*1.7));
 // Shade the lid from the wearer's own skin and preserve the lash line.
 vec2 cheek=vec2(left?449.:541.,left?232.:220.);
 vec3 tone=textureLod(portraitMap,(cheek-vec2(288.,0.))/352.,0.).rgb;
 vec3 lid=tone*vec3(1.022,1.035,1.035);
 lid*=1.-vec3(.14,.25,.25)*exp(-abs(height)/4.);
 lid+=.06*arc*exp(-abs(height+9.)*.26);
 float lash=(1.-smoothstep(.5,2.2+1.45*t,abs(height+1.)))*density;
 float flick=sin(43.*u-height*.54-.03*height*height);
 lash=max(lash,smoothstep(.53,1.,flick)*smoothstep(-.5,1.,height)*(1.-smoothstep(.5,5.3,height))*smoothstep(.3,.92,u)*density*.94);
 lid*=1.-vec3(.045,.099,.11)*exp(-abs(p.y-(fold+5.))*.67)*arc;
 vec3 closed=mix(skin,lid,mask);
 closed=mix(closed,vec3(.103,.036,.035),lash);
 return mix(skin,closed,smoothstep(0.,.16,blink));
}
uniform vec4 body,cloth,bones;
float lobe(vec2 point,vec2 center,vec2 radii){
 vec2 d=(point-center)/radii;
 return exp(-dot(d,d));
}
float paintedEar(vec2 p){
 return smoothstep(212.,232.,p.y)*(1.-smoothstep(263.,280.,p.y))*(1.-smoothstep(403.,422.,p.x));
}
vec3 illuminate(vec3 skin,vec2 p){
 float turn=sin(yaw+cloth.z);
 vec2 shift=vec2(-turn*4.+(bones.w+body.x)*5.,body.w*4.);
 // Warm occlusion from the fringe, with soft falloff over the temples.
 float arch=123.+25.*smoothstep(467.,550.,p.x)+.009*pow(abs(min(0.,p.x-466.)),2.);
 float shade=1.-smoothstep(arch-9.,arch+32.,p.y);
 float socket=(1.-smoothstep(32.,47.,abs(p.x-(p.x<500.?450.:545.))))*(1.-smoothstep(29.,46.,abs(p.y-(p.x<500.?194.:182.))));
 shade*=1.-.88*socket;
 float jaw=smoothstep(283.,326.,p.y);
 float rolloff=(1.-.87*socket)*smoothstep(35.,130.,abs(p.x-493.+turn*53.));
 // The painted ear already contains the occlusion cast by the sideburn.
 // Avoid applying the temple gradient twice across the ear and lobe.
 float ear=paintedEar(p);
 rolloff*=1.-ear;
 shade*=1.-ear;
 skin*=vec3(1.)-vec3(.095,.145,.158)*shade-vec3(.032,.054,.057)*jaw-vec3(.048,.071,.073)*rolloff;
 vec2 q=p-shift;
 float cheek=lobe(q,vec2(431.,230.),vec2(26.,14.))+lobe(q,vec2(560.,213.),vec2(15.,10.));
 float nose=lobe(q,vec2(512.,240.),vec2(4.,4.))+.34*lobe(q,vec2(503.,222.),vec2(4.,14.));
 float lip=lobe(q,vec2(508.,277.),vec2(9.,1.85));
 float eyes=lobe(q,vec2(457.,204.),vec2(2.1,2.4))+lobe(q,vec2(546.,191.),vec2(1.9,2.3));
 float reflection=lobe(q,vec2(449.,213.),vec2(3.5,1.6))+lobe(q,vec2(539.,201.),vec2(3.,1.6));
 skin+=vec3(1.,.94,.87)*(.035*cheek+.085*nose+.09*lip+.28*eyes+.085*reflection);
 return eyelid(skin,p);
}
`;
