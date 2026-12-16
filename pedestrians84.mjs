// CC0 Quaternius: indexed instanced meshes with interpolated vertex animation textures.
import * as THREE from './vendor/three/build/three.module.js';
const BASE='assets/peds84/';
export function parseAvatar(buffer,maxWidth=1024){
 const view=new DataView(buffer);if(buffer.byteLength<32||view.getUint32(0,true)!==0x50343856)throw Error('Malformed pedestrian asset');
 const n=view.getUint32(4,true),ni=view.getUint32(8,true),walk=view.getUint32(12,true),idle=view.getUint32(16,true);
 if(n<1||n>60000||ni<3||ni%3||walk<2||idle<2||walk+idle>32||buffer.byteLength!==32+n*12+ni*4+(walk+idle)*n*12)throw Error('Invalid pedestrian geometry');
 const cols=new Float32Array(buffer,32,n*3),indices=new Uint32Array(buffer,32+n*12,ni);
 const width=Math.min(maxWidth,1024),rows=Math.ceil(n/width),height=rows*(walk+idle),pixels=width*height*4,positions=new Float32Array(pixels),normals=new Float32Array(pixels),basePos=new Float32Array(n*3),baseNorm=new Float32Array(n*3);
 let off=32+n*12+ni*4;
 for(let f=0;f<walk+idle;f++){const p=new Int16Array(buffer,off,n*3);off+=n*6;const nn=new Int16Array(buffer,off,n*3);off+=n*6;
  for(let i=0;i<n;i++){const a=(f*rows*width+i)*4,b=i*3;for(let j=0;j<3;j++){positions[a+j]=p[b+j]/8192;normals[a+j]=nn[b+j]/32767;if(f===0){basePos[b+j]=positions[a+j];baseNorm[b+j]=normals[a+j]}}positions[a+3]=1}}
 const tex=data=>{const t=new THREE.DataTexture(data,width,height,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t};
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(basePos,3));geometry.setAttribute('normal',new THREE.BufferAttribute(baseNorm,3));geometry.setAttribute('color',new THREE.BufferAttribute(cols,3));geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(indices),1));geometry.setAttribute('aVert84',new THREE.BufferAttribute(Float32Array.from({length:n},(_,i)=>i),1));
 return {geometry,pos:tex(positions),nor:tex(normals),width,rows,height,walk,idle,triangles:ni/3,vertices:n};
}
function createBatch(asset,max,name){
 const {geometry,pos,nor,width,rows,height,walk,idle}=asset,anim=new THREE.InstancedBufferAttribute(new Float32Array(max*3),3);anim.setUsage(THREE.DynamicDrawUsage);geometry.setAttribute('aAnim84',anim);
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:0});
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{p84:{value:pos},n84:{value:nor},s84:{value:new THREE.Vector4(width,height,rows,walk)},i84:{value:idle}});
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
attribute float aVert84;attribute vec3 aAnim84;uniform sampler2D p84;uniform sampler2D n84;uniform vec4 s84;uniform float i84;
vec3 at84(sampler2D tex,float frame){float xx=mod(aVert84,s84.x),yy=floor(aVert84/s84.x)+frame*s84.z;return texture2D(tex,vec2((xx+.5)/s84.x,(yy+.5)/s84.y)).xyz;}
vec3 pose84(sampler2D tex){float w=fract(aAnim84.x)*s84.w,ii=fract(aAnim84.y)*i84;
 vec3 walkPose=mix(at84(tex,floor(w)),at84(tex,mod(floor(w)+1.,s84.w)),fract(w));
 vec3 idlePose=mix(at84(tex,s84.w+floor(ii)),at84(tex,s84.w+mod(floor(ii)+1.,i84)),fract(ii));
 return mix(idlePose,walkPose,clamp(aAnim84.z,0.,1.));}
`);
  shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=normalize(pose84(n84));').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=pose84(p84);');
 };mat.customProgramCacheKey=()=> 'vertice-avatar84-vat';
 const mesh=new THREE.InstancedMesh(geometry,mat,max);mesh.name='Pedestre CC0 · '+name;mesh.count=0;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 return {mesh,anim,name,triangles:asset.triangles,vertices:asset.vertices}
}
export class AvatarCrowd84{
 constructor(group,batches){this.group=group;this.batches=batches;this.o=new THREE.Object3D();this.total=0;this.mode='Quaternius CC0 / VAT';group.add(...batches.map(x=>x.mesh))}
 clear(){for(const b of this.batches)b.mesh.count=0;this.total=0}
 render(people,time){const batches=this.batches,counts=batches.map(()=>0),o=this.o;
  for(const p of people){const f=p.phase/(Math.PI*2),j=f<.34?0:f<.57?1:f<.74?2:f<.91?3:4,b=batches[j%batches.length],i=counts[j%batches.length]++;o.position.set(p.x,p.y-.015,p.z);o.rotation.set(0,p.head,0);o.scale.setScalar(p.height);o.updateMatrix();b.mesh.setMatrixAt(i,o.matrix);b.anim.setXYZ(i,p.step/(Math.PI*2)+f,time*.28+f,p.gait)}
  batches.forEach((b,i)=>{b.mesh.count=counts[i];b.mesh.instanceMatrix.needsUpdate=true;b.anim.needsUpdate=true});this.total=people.length
 }
}
export async function loadAvatarCrowd84(renderer,group,max){
 if(!renderer.capabilities.isWebGL2||!renderer.capabilities.vertexTextures)return null;
 const res=await fetch(BASE+'models.json');if(!res.ok)throw Error('Manifesto de personagens indisponível');const models=await res.json();if(models.length!==5)throw Error('Modelos incompletos');
 const b=await Promise.all(models.map(async m=>{const r=await fetch(BASE+m.file);if(!r.ok)throw Error('Modelo ausente: '+m.file);const a=parseAvatar(await r.arrayBuffer(),renderer.capabilities.maxTextureSize);if(a.height>renderer.capabilities.maxTextureSize)throw Error('GPU sem espaço para o atlas de animações');return createBatch(a,max,m.name)}));return new AvatarCrowd84(group,b)
}
