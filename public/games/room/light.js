// Shared by the original front view and the rotating head. Work in
// portrait coordinates so light stays registered with all five complexions.
export const portraitLight = `
uniform float yaw;
uniform vec4 body,cloth,bones;
float lobe(vec2 point,vec2 center,vec2 radii){
 vec2 d=(point-center)/radii;
 return exp(-dot(d,d));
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
 skin*=vec3(1.)-vec3(.095,.145,.158)*shade-vec3(.032,.054,.057)*jaw-vec3(.048,.071,.073)*rolloff;
 vec2 q=p-shift;
 float cheek=lobe(q,vec2(431.,230.),vec2(26.,14.))+lobe(q,vec2(560.,213.),vec2(15.,10.));
 float nose=lobe(q,vec2(512.,240.),vec2(4.,4.))+.34*lobe(q,vec2(503.,222.),vec2(4.,14.));
 float lip=lobe(q,vec2(508.,277.),vec2(9.,1.85));
 float eyes=lobe(q,vec2(457.,204.),vec2(2.1,2.4))+lobe(q,vec2(546.,191.),vec2(1.9,2.3));
 float reflection=lobe(q,vec2(449.,213.),vec2(3.5,1.6))+lobe(q,vec2(539.,201.),vec2(3.,1.6));
 skin+=vec3(1.,.94,.87)*(.035*cheek+.085*nose+.09*lip+.28*eyes+.085*reflection);
 return skin;
}
`;
