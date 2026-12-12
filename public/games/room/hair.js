import { groom, dynamics, segments } from "./strands.js";
const vertex = `#version 300 es
precision highp float;
uniform highp sampler2D paths;
uniform float yaw,scale;
uniform vec2 size;
uniform vec4 bones,body,cloth;
layout(location=0) in vec4 traits;
layout(location=1) in vec3 mid;
layout(location=2) in vec3 tip;
out vec3 color;
out float side,coverage;
const int sections=${segments};
vec2 pivot(vec2 p,vec2 o,float a){
 float c=cos(a),s=sin(a);
 return o+mat2(c,s,-s,c)*(p-o);
}
vec3 strand(int j){
 float t=float(j)/float(sections);
 int x=(gl_InstanceID%8)*(sections+1)+j;
 vec3 p=texelFetch(paths,ivec2(x,gl_InstanceID/8),0).xyz;
 vec3 d=mid*(4.*t*(1.-t))+tip*t*t*t;
 // Slide over the head on contact. Suppress radial compression and
 // limit the bangs so no strand is blown through the eyes.
 vec3 axis=vec3(0.,680.,0.);
 vec3 n=normalize(p-axis);
 float radial=dot(n,d);
 d-=n*min(radial,0.)*.98;
 d-=n*max(radial,0.)*.44;
 if(traits.w<.5)d.y=max(-9.,d.y);
 // Keep the side sweep behind the cheek, and the nape behind the neck.
 if(traits.w<.5 && p.x< -65.)d.x=mix(d.x,min(d.x,max(0.,-74.-p.x)),1.-smoothstep(642.,697.,p.y));
 if(traits.w>1.5)d.x*=mix(1.,.45,smoothstep(-18.,45.,p.x));
 p+=d;
 p.xy=pivot(p.xy,vec2(10.,490.),bones.w);
 p.xy=pivot(p.xy,vec2(16.,96.),body.x);
 p.yz=pivot(p.yz,vec2(96.,0.),body.w);
 p.xy+=vec2(body.y,-body.z);
 p.xz=pivot(p.xz,vec2(15.,0.),-yaw-cloth.z);
 return p;
}
void main(){
 int j=gl_VertexID/2;
 float t=float(j)/float(sections);
 vec3 p=strand(j);
 vec3 tangent=normalize(strand(min(j+1,sections))-strand(max(j-1,0)));
 vec2 normal=normalize(vec2(-tangent.y,tangent.x)+vec2(.0001));
 side=(gl_VertexID%2==0)?-1.:1.;
 float width=traits.y*(1.-.94*smoothstep(.65,1.,t));
 float radius=max(.94,width*scale*.5);
 coverage=min(1.,width*scale/(radius*1.32));
 // Stagger the fade-in of overlapping courses to avoid a seam at the roots.
 coverage*=smoothstep(.005,.21+.21*traits.z,t);
 p.xy+=side*normal*radius/scale;
 vec3 key=normalize(vec3(-.45,.61,.76));
 vec3 halfVector=normalize(key+vec3(0.,0.,1.));
 float alignment=dot(halfVector,tangent)+.11*(traits.z-.5);
 float glint=exp(-alignment*alignment*59.);
 float broad=exp(-alignment*alignment*7.);
 vec3 base=vec3(.37,.236,.192)*traits.x;
 float shade=.76+.24*smoothstep(590.,789.,p.y)+.06*cos(7.*t+traits.z);
 color=shade*base+vec3(1.,.815,.715)*(.125*broad+.155*glint)*traits.x;
 gl_Position=vec4(p.xy/size,-p.z/1400.,1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 color;
in float side,coverage;
out vec4 result;
void main(){
 float alpha=coverage*(1.-smoothstep(.16,1.,abs(side)));
 if(alpha<.015)discard;
 result=vec4(color*alpha,alpha);
}`;

export function createHair(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const stage = gl.createShader(type);
    gl.shaderSource(stage, source);
    gl.compileShader(stage);
    if (!gl.getShaderParameter(stage, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(stage));
    gl.attachShader(program, stage);
    gl.deleteShader(stage);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  const loc = Object.fromEntries(
    ["yaw", "size", "scale", "bones", "body", "cloth", "paths"].map((k) => [
      k,
      gl.getUniformLocation(program, k),
    ]),
  );
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const hair = groom(matchMedia("(pointer:coarse)").matches ? 0.62 : 1);
  const solver = dynamics(hair);
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  const width = 8 * (segments + 1),
    height = Math.ceil(hair.count / 8);
  const packed = new Float32Array(width * height * 4);
  packed.set(hair.points);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, width, height, 0, gl.RGBA, gl.FLOAT, packed);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.activeTexture(gl.TEXTURE0);
  function attribute(i, n, stride, offset) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, offset * 4);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, hair.properties, gl.STATIC_DRAW);
  attribute(0, 4, 4, 0);
  const bends = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bends);
  gl.bufferData(gl.ARRAY_BUFFER, hair.count * 24, gl.DYNAMIC_DRAW);
  attribute(1, 3, 6, 0);
  attribute(2, 3, 6, 3);
  const zero = new Float32Array(4);
  const count = hair.count;
  function draw(degrees, h, pose, now, reduced, motionPose) {
    const state = solver.advance(now, degrees, motionPose, reduced);
    gl.bindVertexArray(vao);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, bends);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, state);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(loc.paths, 2);
    gl.activeTexture(gl.TEXTURE0);
    const scale = h / 1672;
    gl.uniform1f(loc.yaw, (degrees * Math.PI) / 180);
    gl.uniform1f(loc.scale, scale);
    gl.uniform2f(loc.size, (0.5 * gl.canvas.width) / scale, (0.5 * gl.canvas.height) / scale);
    for (const k of ["bones", "body", "cloth"]) gl.uniform4fv(loc[k], pose?.[k] || zero);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    // Blend subpixel fibers against the head depth without one translucent
    // hair punching a hole in the next.
    gl.depthMask(false);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (segments + 1), count);
    gl.depthMask(true);
    gl.enable(gl.CULL_FACE);
  }
  return { draw, count };
}
