import {thinLeaf} from '../vegetation/transmission.js';
import * as T from 'three';
import { clamp, tau } from './catalog.js';

export const point = (x, y, z) => new T.Vector3(x, y, z);
export const tint = (tone, scale = 1) => new T.Color(tone).multiplyScalar(scale);

// Each patch is a handful of meshes, with vertex colours baked for glTF clients.
// UV.y encodes the height of a flexible vertex above its own root, in metres.
export class Strips {
  xyz = [];
  colors = [];
  uv = [];
  indices = [];
  vertex(p, color, h = 0, u = 0) {
    this.xyz.push(p.x, p.y, p.z);
    this.colors.push(clamp(color.r), clamp(color.g), clamp(color.b));
    this.uv.push(u, Math.max(0, h));
    return this.xyz.length / 3 - 1;
  }
  face(a, b, c) {
    this.indices.push(a, b, c);
  }
  join(a, b, width = 2) {
    for (let k = 0; k < width - 1; k++)
      this.indices.push(a + k, a + k + 1, b + k, b + k, a + k + 1, b + k + 1);
  }
  geometry() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    return g;
  }
  // Tapered three-sided stalks, twigs and awns.
  stem(a, b, width, col, base, tip = 0.6) {
    const dir = b.clone().sub(a).normalize();
    const n = point(0, 0, 1).cross(dir).normalize();
    const v = dir.clone().cross(n);
    const start = this.xyz.length / 3;
    for (let k = 0; k < 3; k++) {
      const angle = (k * tau) / 3;
      const r = n
        .clone()
        .multiplyScalar(width * Math.sin(angle))
        .addScaledVector(v, width * Math.cos(angle));
      this.vertex(a.clone().add(r), tint(col, 0.79), a.y - base);
      this.vertex(b.clone().addScaledVector(r, tip), col, b.y - base);
    }
    for (let k = 0; k < 3; k++) this.join(start + 2 * k, start + 2 * ((k + 1) % 3));
  }
  // Pointed, ridged bract, petal or leaf.
  leaf(a, b, width, col, base, roll = 0) {
    const d = b.clone().sub(a).normalize();
    const n = point(0, 1, 0).cross(d).normalize().applyAxisAngle(d, roll);
    const m = a.clone().lerp(b, 0.54);
    const ridge = n
      .clone()
      .cross(d)
      .multiplyScalar(-width * 0.24);
    const i = this.vertex(a, tint(col, 0.59), a.y - base);
    this.vertex(m.clone().addScaledVector(n, width), col, m.y - base);
    this.vertex(m.add(ridge), tint(col, 1.13), m.y - base);
    this.vertex(m.sub(ridge).addScaledVector(n, -width), tint(col, 0.9), m.y - base);
    this.vertex(b, tint(col, 1.16), b.y - base);
    this.face(i, i + 1, i + 2);
    this.face(i, i + 2, i + 3);
    this.face(i + 1, i + 4, i + 2);
    this.face(i + 2, i + 4, i + 3);
  }
}

// Keep motion coherent across roots and apply the same bend to shadow maps.
// Convert the common wind vector back into the rotated/scaled instance frame.
export function windSurface() {
  const time = { value: 0 },
    speed = { value: 0 };
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.83,
  });
  const depth = new T.MeshDepthMaterial({ side: T.DoubleSide, depthPacking: T.RGBADepthPacking });
  for (const mat of [material, depth]) {
    mat.onBeforeCompile = (shader) => {
      if (mat === material) {
        thinLeaf(shader);
        // Longitudinal veins and the paler midrib fade below pixel size.
        shader.vertexShader =
          'varying float vBladeU, vHeight;\n' +
          shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vBladeU = uv.x; vHeight = uv.y;');
        shader.fragmentShader =
          'varying float vBladeU, vHeight;\n' +
          shader.fragmentShader.replace(
            '#include <color_fragment>',
            `
          #include <color_fragment>
          float rib = 1.0-smoothstep(0.008,0.036,abs(vBladeU-.5));
          float veins = .067*sin(93.0*vBladeU)+.048*sin(39.0*vBladeU);
          float detail = 1.0-smoothstep(.008,.035,fwidth(vBladeU));
          // Mutual shading fades along the first centimetres above each root.
          diffuseColor.rgb *= mix(vec3(.58,.62,.54),vec3(1.),smoothstep(0.,.085,vHeight));
          diffuseColor.rgb *= 1.0+detail*(.31*rib+veins);
        `,
          );
      }
      shader.uniforms.grassTime = time;
      shader.uniforms.grassWind = speed;
      shader.vertexShader =
        'uniform float grassTime, grassWind;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        vec3 grassPos = position;
        float grassHeight = uv.y;
        #ifdef USE_INSTANCING
          mat3 basis = mat3(instanceMatrix);
          grassPos = (instanceMatrix * vec4(position,1.)).xyz;
          grassHeight *= length(basis[1]);
        #endif
        vec2 at = (modelMatrix * vec4(grassPos,1.)).xz;
        float phase = dot(at, vec2(1.6,.71)) - grassTime*2.96;
        float sway = grassWind*grassHeight*(.074+.085*sin(phase)+.041*sin(phase*1.74+at.y*3.1));
        vec3 drift = vec3(sway, -.048*abs(sway), sway*.36);
        #ifdef USE_INSTANCING
          drift = transpose(basis)*drift / max(vec3(.00001),vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2])));
        #endif
        transformed += drift;
      `,
        );
    };
    mat.customProgramCacheKey = () => 'zborov-ground-wind-1';
  }
  return {
    material,
    depth,
    update(t = 0, strength = 0) {
      time.value = t;
      speed.value = clamp(strength);
    },
    dispose() {
      material.dispose();
      depth.dispose();
    },
  };
}
