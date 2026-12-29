// Surface coordinates are fraction across the wetted channel and metres
// along it. Share the same bank shading between the study and world.
export function streamSurface(mat){
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 vBank;\n'+shader.vertexShader.replace('#include <uv_vertex>',
          '#include <uv_vertex>\n vBank = uv;');
    shader.fragmentShader='varying vec2 vBank;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          float s=vBank.x, z=vBank.y;
          float ripple=.016*sin(z*29.+s*32.+sin(s*63.+z*18.)*3.7)
            +.021*sin(z*54.+s*19.+sin(s*102.-z*7.)*2.)+.013*sin(z*13.-s*124.+sin(z*25.));
          float bank=min(s,1.-s)+ripple+.033*sin(z*.63)+.038*sin(z*1.21);
          float fres=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
          vec3 reflection=mix(vec3(.055,.089,.049),vec3(.34,.375,.383),
            smoothstep(.17,.53,bank+fres*.07));
          outgoingLight=mix(outgoingLight*.63,reflection,clamp(.15+fres*.64+ripple,.1,.83));
          #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey=()=> 'stream-surface'
  return mat
}
