import assert from 'node:assert/strict';
import {frameSample,mipBytes,textureSample} from '../public/games/petal-lane/house/device-sample.mjs';
const run=frameSample();
for(const ms of [-11,Infinity,NaN,0])run.add(ms,0,0);
assert.equal(run.report().frames,0);assert.equal(run.report().fps,null);
for(let i=0;i<94;i++)run.add(16.67,18,982);
for(let i=0;i<5;i++)run.add(33.33,48,1800);
run.add(1200,20,290);
assert.deepEqual(run.report(),{frames:100,activeSeconds:2.93,fps:34.09,medianMs:16.75,p95Ms:33.25,
  worstMs:1200,stallsOverOrAt100ms:1,meanCalls:19.52,peakCalls:48,peakTriangles:1800});
const gap=frameSample();
gap.add(10058.6,15,900);
assert.equal(gap.report().p95Ms,10060);
gap.add(70000,10,300);assert.equal(gap.report().worstMs,70000);
assert.equal(gap.report().p95Ms,60000);
const long=frameSample();
for(let i=0;i<360000;i++)long.add(1000/60,30,500);
assert.equal(long.report().fps,60);assert.equal(long.report().activeSeconds,6000);
assert.equal(mipBytes(5,3,3,4),72);assert.equal(mipBytes(1,8,4,1),15);
const gl={TEXTURE0:33984,TEXTURE_CUBE_MAP:34067,TEXTURE_CUBE_MAP_POSITIVE_X:34069,
  TEXTURE_CUBE_MAP_NEGATIVE_Z:34074,RGBA8:32856,RGBA16F:34842,
  activeTexture(){},bindTexture(){},texStorage2D(){},texStorage3D(){},texImage2D(){},deleteTexture(){}};
const textures=textureSample(gl),a={},b={},c={},d={},e={},target=3553;
gl.bindTexture(target,a);gl.texStorage2D(target,1,gl.RGBA8,512,512);
gl.activeTexture(gl.TEXTURE0+1);gl.bindTexture(target,b);gl.texStorage2D(target,1,gl.RGBA16F,512,512);
gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_CUBE_MAP,c);
gl.texStorage2D(gl.TEXTURE_CUBE_MAP,1,gl.RGBA8,256,256);
assert.equal(textures.report().estimatedMiB,4.5);
gl.deleteTexture(a);gl.deleteTexture(b);gl.deleteTexture(b);
gl.bindTexture(target,d);gl.texImage2D(target);gl.texImage2D(target);
gl.bindTexture(32879,e);gl.texStorage3D(32879);
assert.deepEqual(textures.report(),{texturesMeasured:1,otherAllocations:2,estimatedMiB:1.5,peakEstimatedMiB:4.5});
gl.deleteTexture(e);assert.equal(textures.report().otherAllocations,1);
textures.reset();gl.deleteTexture(c);
assert.deepEqual(textures.report(),{texturesMeasured:0,otherAllocations:0,estimatedMiB:0,peakEstimatedMiB:0});
console.log('Device diagnostics passed long synthetic intervals, quantiles, texture units, mips, cubemaps, deletes and restoration.');
