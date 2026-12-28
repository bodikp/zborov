import * as T from 'three';
import {
  bladeLevels,
  blockSize,
  midPixels,
  finePixels,
  textureWidth,
} from './leaf-clusters.js';

const readPose = `
  ivec2 tc=ivec2((leafID%${textureWidth / 4})*4,leafID/${textureWidth / 4});
  vec4 r0=texelFetch(poses,tc,0);
  vec4 r1=texelFetch(poses,tc+ivec2(1,0),0);
  vec4 r2=texelFetch(poses,tc+ivec2(2,0),0);
  mat3 axes=transpose(mat3(r0.xyz,r1.xyz,r2.xyz));
  vec3 base=vec3(r0.w,r1.w,r2.w);
`;

function leafMaterial(map, poses, uniforms, kind) {
  const material = new T.MeshStandardMaterial({
    map,
    side: T.DoubleSide,
    roughness: kind === 'pear' || kind === 'cherry' ? 0.51 : 0.66,
  });
  material.userData.poses = poses;
  material.customProgramCacheKey = () => 'attached-blades';
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms, { poses: { value: poses } });
    s.vertexShader =
      `
      uniform highp sampler2D poses;
      uniform float focal, reference, clock, windPower, showDetail;
      attribute float blockBase;
      attribute vec3 p0,p1,n0,n1;
      attribute vec2 st0,st1;
      varying vec3 vTint;
    ` +
      s.vertexShader
        .replace(
          '#include <uv_vertex>',
          `
      int leafID=int(blockBase)+gl_InstanceID%${blockSize};
      ${readPose}
      vec4 tone=texelFetch(poses,tc+ivec2(3,0),0);
      vec3 worldRoot=(modelMatrix*vec4(base,1.)).xyz;
      float px=focal*length(modelMatrix[1].xyz)*tone.w/max(.001,distance(cameraPosition,worldRoot));
      float mid=max(reference,smoothstep(${midPixels}.0,11.,px));
      float fine=max(reference,smoothstep(${finePixels}.0,45.,px));
      vMapUv=mix(mix(st0,st1,mid),uv,fine);
      vec3 debugTint=mix(mix(vec3(.14,.44,3.3),vec3(2.9,.92,.05),mid),vec3(.02,1.1,.85),fine);
      vTint=mix(tone.rgb,debugTint,showDetail);
    `,
        )
        .replace(
          '#include <beginnormal_vertex>',
          `
      vec3 unscaled=mix(mix(n0,n1,mid),normal,fine);
      vec3 objectNormal=normalize(axes*(unscaled/max(vec3(.000001),vec3(
        dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2]))))+vec3(0.,0.,.000001));
    `,
        )
        .replace(
          '#include <begin_vertex>',
          `
      vec3 blade=mix(mix(p0,p1,mid),position,fine);
      float phase=dot(worldRoot,vec3(1.18,.66,.91));
      float wave=.21*sin(clock*2.9+phase)+.12*sin(clock*5.2+phase*3.+dot(axes[1],vec3(27.,8.,19.)));
      blade.z+=windPower*vMapUv.y*vMapUv.y*wave;
      vec3 transformed=base+axes*blade;
    `,
        );
    s.fragmentShader =
      'varying vec3 vTint;\n' +
      s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb *= vTint;').replace(
        '#include <opaque_fragment>',
        `
        // Thin tissue transmits a little of the skylight through the underside.
        outgoingLight+=diffuseColor.rgb*vec3(.21,.244,.118)*(gl_FrontFacing?.56:1.);
        #if NUM_DIR_LIGHTS > 0
          // Forward scattering through the blade is strongest when looking
          // towards the sun. Use incident light so shaded shoots stay dark.
          float forwardLight=pow(max(0.,dot(normalize(vViewPosition),-directionalLights[0].direction)),3.);
          float translucency=.09+.31*forwardLight;
          outgoingLight+=reflectedLight.directDiffuse*vec3(.86,1.,.54)*translucency;
        #endif
        #include <opaque_fragment>
      `,
      );
  };
  return material;
}

function depthMaterial(poses) {
  const material = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    side: T.DoubleSide,
  });
  material.customProgramCacheKey = () => 'blade-shadow';
  material.onBeforeCompile = (s) => {
    s.uniforms.poses = { value: poses };
    s.vertexShader =
      'uniform highp sampler2D poses;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      int leafID=gl_InstanceID;
      ${readPose}
      vec3 transformed=base+axes*position;
    `,
      );
  };
  return material;
}

function bladeGeometry(part) {
  const { position, normal, uv } = part.attributes;
  const levels = bladeLevels(position.array, uv.array, part.index);
  return levels.map(({ keep, index }) => {
    const attributes = {};
    function attr(name, a, map, stretch = 1) {
      const { size, array } = a;
      const out = new Float32Array(keep.length * size);
      keep.forEach((id, i) => {
        const j = (map ? map[id] : id) * size;
        for (let d = 0; d < size; d++) out[i * size + d] = array[j + d];
        out[i * size] *= stretch;
      });
      attributes[name] = new T.BufferAttribute(out, size);
    }
    attr('position', position);
    attr('uv', uv);
    attr('normal', normal);
    for (let i = 0; i < 2; i++) {
      attr('p' + i, position, levels[i].map, levels[i].stretch);
      attr('n' + i, normal, levels[i].map);
      attr('st' + i, uv, levels[i].map);
    }
    return { attributes, index: new T.BufferAttribute(index, 1) };
  });
}

// One template per tree form. All of its placements share the transform texture,
// blade buffers and materials. Each placement uploads just a short list of IDs.
export function canopy(kind, blocks, part, map, uniforms) {
  const { records, spheres, count } = blocks;
  const poses = new T.DataTexture(
    records,
    textureWidth,
    records.length / 4 / textureWidth,
    T.RGBAFormat,
    T.FloatType,
  );
  poses.needsUpdate = true;
  const material = leafMaterial(map, poses, uniforms, kind),
    depth = depthMaterial(poses);
  const models = bladeGeometry(part);
  return (root) =>
    models.map(({ attributes, index }, i) => {
      const g = new T.InstancedBufferGeometry();
      for (const [key, attr] of Object.entries(attributes)) g.setAttribute(key, attr);
      g.setIndex(index);
      const ids = new T.InstancedBufferAttribute(
        new Float32Array(spheres.length / 4),
        1,
        false,
        blockSize,
      );
      g.setAttribute('blockBase', ids.setUsage(T.DynamicDrawUsage));
      g.instanceCount = 0;
      const mesh = new T.Mesh(g, material);
      mesh.name = 'Leaf blocks ' + i;
      mesh.frustumCulled = false;
      mesh.receiveShadow = true;
      if (i === 0) {
        // One stable rest-pose shadow for every leaf, including offscreen ones.
        // Never cache shadows from a list culled against the walking camera.
        mesh.castShadow = true;
        mesh.customDepthMaterial = depth;
        let drawn = 0;
        mesh.onBeforeShadow = () => {
          drawn = g.instanceCount;
          g.instanceCount = count;
        };
        mesh.onAfterShadow = () => {
          g.instanceCount = drawn;
        };
      }
      root.add(mesh);
      return { mesh, ids, tris: index.count / 3, used: 0 };
    });
}

// Fixed, reduced geometry for the separate 2D canvas preview only.
export function previewCanopy(kind, blocks, color) {
  const { records, count } = blocks;
  const stride = 13;
  const g = new T.BufferGeometry();
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute([0, 0, 0, -0.29, 0.43, 0.07, 0, 1, 0, 0.29, 0.43, 0.07], 3),
  );
  g.setIndex([0, 3, 1, 1, 3, 2]);
  g.computeVertexNormals();
  const mesh = new T.InstancedMesh(
    g,
    new T.MeshLambertMaterial({ side: T.DoubleSide, color }),
    Math.ceil(count / stride),
  );
  const m = new T.Matrix4(),
    tint = new T.Color(),
    size = new T.Vector3(4.1, 3.85, 3.6);
  for (let i = 0; i < mesh.count; i++) {
    const j = i * stride * 16;
    m.set(...records.subarray(j, j + 12), 0, 0, 0, 1).scale(size);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, tint.fromArray(records, j + 12));
  }
  mesh.name = kind + ' preview';
  return (root) => {
    root.add(mesh.clone());
    return [];
  };
}
