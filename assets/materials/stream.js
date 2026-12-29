// Stream coordinates are in metres. Positive depth is below the water.
// Both the planar mirror and the distant sky use this same submerged bed.
export function streamSurface(mat,geometry){
  const bed=geometry?.hasAttribute('streamBed');
  mat.onBeforeCompile=shader=>{
    const varying='varying vec2 vBank; varying vec2 vBed;\n';
    shader.vertexShader=varying+(bed?'attribute vec2 streamBed;\n':'')+
      shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vBank=uv;
        vBed=${bed?'streamBed':'vec2(uv.x*5.54,min(uv.x,1.-uv.x))'};
      `);
    shader.fragmentShader=varying+`
      float waveHash(vec2 p){
        vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      // Fade an octave as its cells approach one pixel. Compute screen
      // derivatives before entering the optional reflection branch.
      float wave(vec2 p,vec2 footprint){
        float gain=1.-smoothstep(.42,1.1,max(footprint.x,footprint.y));
        vec2 i=floor(p),r=fract(p);
        r=r*r*(3.-2.*r);
        return gain*(mix(mix(waveHash(i),waveHash(i+vec2(1,0)),r.x),
          mix(waveHash(i+vec2(0,1)),waveHash(i+vec2(1)),r.x),r.y)-.5);
      }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 riverPoint=vec2(vBed.x,vBank.y);
      vec2 bedPixel=fwidth(riverPoint);
      // Slowly varying gravel deposits and fine ripples are appearance
      // inferences. The terrain still controls the actual waterline.
      float shoal=wave(riverPoint*vec2(.26,.093),bedPixel*vec2(.26,.093))+.43*wave(riverPoint*.67,bedPixel*.67);
      float grain=wave(riverPoint*3.6,bedPixel*3.6)+.65*wave(riverPoint*11.,bedPixel*11.);
      float streamDepth=max(0.,vBed.y)*(1.-.78*shoal);
      float fres=clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.);
      vec3 bedTransmission=exp(-streamDepth*(1.+fres)*vec3(2.5,1.53,1.27));
      vec3 gravel=mix(vec3(.105,.083,.049),vec3(.23,.217,.169),.5+shoal);
      gravel*=max(.42,1.+grain*.86);
      vec3 streamBody=mix(vec3(.021,.057,.049),gravel,bedTransmission);
      vec3 bedIrradiance=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(.01));
      streamBody*=clamp(bedIrradiance,vec3(.28),vec3(1.55));
      float flow=wave(riverPoint*vec2(2.,5.),bedPixel*vec2(2.,5.));
      vec3 sky=mix(vec3(.09,.13,.083),vec3(.33,.39,.43),smoothstep(.0,.7,streamDepth));
      outgoingLight=mix(streamBody,sky,clamp(.07+.76*pow(fres,2.65)+.095*flow,.02,.87));
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey=()=>bed?'stream-surface-bed':'stream-surface';
  return mat;
}
