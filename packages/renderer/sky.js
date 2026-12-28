import * as T from 'three';

// The CC0 cloud strip covers the upper hemisphere. Keep the lower
// hemisphere neutral so reflections in the glazing have a ground return.
export function urbanSky(src='assets/scenes/kloofendal-sky.webp'){
  const image=new Image();
  return new Promise(resolve=>{
    image.onerror=()=>resolve(null);
    image.onload=()=>{
      const dome=document.createElement('canvas');
      dome.width=1024;dome.height=512;
      const ctx=dome.getContext('2d');
      ctx.fillStyle='#919689';ctx.fillRect(0,0,1024,512);
      ctx.drawImage(image,0,0,1024,256);
      const texture=new T.CanvasTexture(dome);
      texture.mapping=T.EquirectangularReflectionMapping;
      texture.colorSpace=T.SRGBColorSpace;
      resolve(texture);
    };
    image.src=src;
  });
}

export function daylightSky(maps,scene){
 const sky=new T.Mesh(new T.SphereGeometry(10800,64,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{sky:{value:maps.sky}},
  vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 dir;uniform sampler2D sky;void main(){
    vec3 d=normalize(dir);vec2 p=vec2(atan(d.z,d.x)/6.283185+.5,asin(d.y)/3.14159+.5);
    vec3 s=textureLod(sky,p,0.).rgb;
    gl_FragColor=vec4(mix(vec3(.69,.78,.83),s*1.09,smoothstep(-.045,.24,d.y)),1.);
    #include <colorspace_fragment>
  }`}))
 sky.renderOrder=9;sky.material.depthTest=true;scene.add(sky)
 return sky
}
