// Canvas fallback for WebGL-disabled browsers. Project the very same Three
// meshes into a reciprocal depth buffer. No frame downloads or video.
import * as T from 'three';
const texels = new WeakMap();
function texture(map) {
  if (!map) return null;
  if (texels.has(map)) return texels.get(map);
  const image = map.image;
  if (ArrayBuffer.isView(image?.data)) return image; // DataTextures in the generator are Y-up.
  const c = document.createElement('canvas');
  c.width = image.width;
  c.height = image.height;
  const ctx = c.getContext('2d');
  if (map.flipY) {
    ctx.translate(0, c.height);
    ctx.scale(1, -1);
  }
  ctx.drawImage(image, 0, 0);
  const result = ctx.getImageData(0, 0, c.width, c.height);
  texels.set(map, result);
  c.width = c.height = 1;
  return result;
}
const srgb = new Uint8Array(2048);
for (let i = 0; i < srgb.length; i++) srgb[i] = Math.round(255 * Math.min(1, (i / 1024) ** 0.46));
const channel = (x) => srgb[Math.max(0, Math.min(2047, (x * 1024) | 0))];
export function softwareRenderer(canvas, sun, state) {
  const context = canvas.getContext('2d');
  if (!context) return null;
  let width = 0,
    height = 0,
    ratio = 1,
    depth,
    out,
    rgba,
    scratch = new Float32Array(0),
    sunDir = new T.Vector3();
  const layer = document.createElement('canvas'),
    ink = layer.getContext('2d');
  const vp = new T.Matrix4(),
    world = new T.Matrix4(),
    basis = new T.Matrix4(),
    combined = new T.Matrix4(),
    inv = new T.Matrix4();
  const localEye = new T.Vector3(),
    tint = new T.Color();
  const draw = { calls: 0, triangles: 0 };
  let glass = 0;
  let ca, cb, cc, fogDensity, near, far, frameTime, shadow, sceneMode, clipNear;
  const api = {
    cpu: true,
    domElement: canvas,
    shadowMap: {},
    info: {
      render: draw,
      reset() {
        draw.calls = draw.triangles = 0;
      },
    },
    setPixelRatio(r) {
      ratio = r;
    },
    setSize(w, h) {
      w = Math.max(1, Math.floor(w * ratio));
      h = Math.max(1, Math.floor(h * ratio));
      if (width === w && height === h) return;
      width = canvas.width = layer.width = w;
      height = canvas.height = layer.height = h;
      depth = new Float32Array(w * h);
      shadow = new Uint8Array(w * h);
      out = ink.createImageData(w, h);
      rgba = out.data;
    },
    render(scene, camera) {
      clipNear = camera.near;
      const fog = scene.fog;
      sceneMode = !!fog?.isFogExp2;
      fogDensity = fog?.density || 0;
      near = fog?.near ?? Infinity;
      far = fog?.far ?? Infinity;
      const fogColor = fog?.color;
      ca = channel(fogColor?.r ?? 1);
      cb = channel(fogColor?.g ?? 1);
      cc = channel(fogColor?.b ?? 1);
      sunDir.subVectors(sun.position, sun.target.position).normalize();
      vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      frameTime = performance.now() * 0.001;
      depth.fill(0);
      rgba.fill(0);
      shadow.fill(0);
      scene.updateMatrixWorld();
      const panes = [];
      scene.traverseVisible((o) => {
        if (o.isMesh && state.prepareMesh) {
          o = state.prepareMesh(o, camera);
          if (!o) return;
        }
        if (
          !o.isMesh ||
          o.material.isShaderMaterial ||
          o.material.isShadowMaterial ||
          o.userData.overlay
        )
          return;
        if (o.material.name === 'glass' && o.material.transparent) panes.push(o);
        else drawObject(o, camera);
      });
      // Draw thin glass after the opaque surfaces it reveals.
      for (const pane of panes) {
        glass = pane.material.opacity;
        drawObject(pane, camera);
      }
      glass = 0;
      state.shadeFrame?.(camera, width, height, depth, rgba);
      context.clearRect(0, 0, width, height);
      if (sceneMode) horizon(camera);
      else {
        const area = ink.createImageData(width, height);
        for (let j = 0; j < shadow.length; j++) if (shadow[j]) area.data[4 * j + 3] = 65;
        ink.putImageData(area, 0, 0);
        context.filter = 'blur(4px)';
        context.drawImage(layer, 0, 0);
        context.filter = 'none';
      }
      ink.putImageData(out, 0, 0);
      context.drawImage(layer, 0, 0);
    },
  };

  function horizon(camera) {
    const line =
      height * 0.5 * (1 - camera.matrixWorld.elements[9] * camera.projectionMatrix.elements[5]);
    const grad = context.createLinearGradient(0, 0, 0, Math.max(1, line));
    grad.addColorStop(0, state.weather === 'sun' ? '#87b8df' : '#9aadb9');
    grad.addColorStop(1, 'rgb(' + ca + ',' + cb + ',' + cc + ')');
    context.fillStyle = grad;
    context.fillRect(0, 0, width, height);
    for (let i = 0; i < 3; i++) {
      context.fillStyle = ['#9daea5', '#899f83', '#78905f'][i];
      context.beginPath();
      context.moveTo(0, height);
      for (let x = 0; x < width + 5; x += 4) {
        const u = x / width + camera.matrixWorld.elements[8] * 2 + i * 4;
        context.lineTo(
          x,
          line +
            height *
              (-0.091 +
                0.048 * i +
                0.021 * Math.sin(11 * u) +
                0.016 * Math.cos(25 * u) +
                0.003 * Math.sin(u * 116)),
        );
      }
      context.lineTo(width, height);
      context.fill();
    }
  }

  // CPU fallback uses the same fitted skin and face shapes as the GPU.
  const deformation = new WeakMap(), vertex = new T.Vector3();
  function posed(obj) {
    let geometry = deformation.get(obj);
    if (!geometry) {
      geometry = obj.geometry.clone();
      deformation.set(obj,geometry);
    }
    const p = geometry.attributes.position;
    for (let i=0;i<p.count;i++) {
      obj.getVertexPosition(i,vertex);
      p.setXYZ(i,vertex.x,vertex.y,vertex.z);
    }
    geometry.computeVertexNormals();
    return geometry;
  }

  function drawObject(obj, camera) {
    const geo = obj.isSkinnedMesh ? posed(obj) : obj.geometry,
      mat = obj.material,
      attrs = geo.attributes;
    const { position, normal, uv, color, corner } = attrs;
    const p = position.array,
      n = normal?.array,
      // Architecture batches pack linear RGB into normalized bytes.
      // Three's component getters decode the attribute just as WebGL does.
      c = color?.normalized ? null : color?.array,
      coords = uv?.array,
      index = geo.index?.array;
    const tex = texture(mat.map);
    const lighting = mat.lightMap && attrs.uv1 ? texture(mat.lightMap) : null;
    const stride = lighting ? 10 : 8;
    const size = position.count;
    if (scratch.length < size * stride) scratch = new Float32Array(size * stride);
    const a = scratch;
    const instanced = obj.isInstancedMesh,
      num = instanced ? obj.count : 1;
    const total = index ? index.length : size;
    const occlusion = !!mat.polygonOffset && mat.transparent;
    const sway = !!obj.customDepthMaterial && !!coords;
    const radius = obj.userData.clipRadius?.value || 0;
    const cast = !sceneMode && obj.castShadow;
    if (!num) return;
    draw.calls++;
    const cols = obj.userData.cols || 1,
      rows = obj.userData.rows || 1;
    const base = mat.color ?? white;
    const luminous = mat.isMeshBasicMaterial;
    if (radius) localEye.copy(camera.position).applyMatrix4(inv.copy(obj.matrixWorld).invert());
    for (let slot = 0; slot < num; slot++) {
      if (instanced) {
        obj.getMatrixAt(slot, basis);
        const m = basis.elements;
        if (
          radius &&
          (m[12] - localEye.x) ** 2 + (m[13] - localEye.y) ** 2 + (m[14] - localEye.z) ** 2 <
            radius * radius
        )
          continue;
        world.multiplyMatrices(obj.matrixWorld, basis);
      } else world.copy(obj.matrixWorld);
      if (obj.instanceColor) obj.getColorAt(slot, tint);
      else tint.copy(white);
      const u0 = corner ? corner.array[slot * 2] : 0,
        v0 = corner ? corner.array[slot * 2 + 1] : 0;
      combined.multiplyMatrices(vp, world);
      const m = combined.elements,
        w = world.elements;
      const red = tint.r * base.r,
        green = tint.g * base.g,
        blue = tint.b * base.b;
      const sunX = w[0] * sunDir.x + w[1] * sunDir.y + w[2] * sunDir.z;
      const sunY = w[4] * sunDir.x + w[5] * sunDir.y + w[6] * sunDir.z;
      const sunZ = w[8] * sunDir.x + w[9] * sunDir.y + w[10] * sunDir.z;
      const norm = 1 / Math.max(0.0001, Math.sqrt(sunX * sunX + sunY * sunY + sunZ * sunZ));
      const breeze = state.wind * Math.sin(frameTime * 2.8 + w[12] * 1.44 + w[14] * 0.71);
      const intensity = sceneMode ? 0.61 + 0.42 * state.light : 1;
      const illuminance = sun.intensity * 0.26;
      draw.triangles += total / 3;
      for (let i = 0; i < size; i++) {
        const j = i * 3,
          k = i * stride;
        let x = p[j],
          y = p[j + 1],
          z = p[j + 2];
        if (sway) x += coords[i * 2 + 1] * breeze * 0.089;
        if (corner) x += breeze * 0.008 * coords[i * 2 + 1];
        const d = m[3] * x + m[7] * y + m[11] * z + m[15];
        const q = d < clipNear ? 1 : 1 / d;
        const px = width * 0.5 * (1 + (m[0] * x + m[4] * y + m[8] * z + m[12]) * q);
        const py = height * 0.5 * (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) * q);
        a[k] = px;
        a[k + 1] = py;
        a[k + 2] = d < clipNear ? d - 1 : q;
        const cos = n ? (n[j] * sunX + n[j + 1] * sunY + n[j + 2] * sunZ) * norm : 1;
        const bake = lighting && attrs.uv1.array[2*i]>=0;
        if(lighting) {
          a[k+8]=attrs.uv1.array[2*i];
          a[k+9]=attrs.uv1.array[2*i+1];
        }
        const light = luminous || bake
          ? 1
          : intensity *
            (0.46 + illuminance * (mat.side === T.DoubleSide ? Math.abs(cos) : Math.max(0, cos)));
        a[k + 3] = red * light * (c ? c[j] : color?.getX(i) ?? 1);
        a[k + 4] = green * light * (c ? c[j + 1] : color?.getY(i) ?? 1);
        a[k + 5] = blue * light * (c ? c[j + 2] : color?.getZ(i) ?? 1);
        if (coords) {
          a[k + 6] = corner ? u0 + (0.01 + 0.98 * coords[i * 2]) / cols : coords[i * 2];
          a[k + 7] = corner ? v0 + (0.01 + 0.98 * coords[i * 2 + 1]) / rows : coords[i * 2 + 1];
        }
        if (cast && (size < 6 || i % 2 === 0)) {
          const y0 = w[1] * x + w[5] * y + w[9] * z + w[13];
          const xx = w[0] * x + w[4] * y + w[8] * z + w[12] - (y0 * sunDir.x) / sunDir.y;
          const zz = w[2] * x + w[6] * y + w[10] * z + w[14] - (y0 * sunDir.z) / sunDir.y;
          const b = vp.elements,
            l = 1 / (b[3] * xx + b[11] * zz + b[15]);
          const sx = Math.floor(width * 0.5 * (1 + (b[0] * xx + b[8] * zz + b[12]) * l)),
            sy = Math.floor(height * 0.5 * (1 - (b[1] * xx + b[9] * zz + b[13]) * l));
          if (sx >= 0 && sx < width - 1 && sy >= 0 && sy < height - 1) {
            const h = sx + sy * width;
            shadow[h] = shadow[h + 1] = shadow[h + width] = shadow[h + width + 1] = 1;
          }
        }
      }
      for (let i = 0; i < total; i += 3) {
        const h = (index ? index[i] : i) * stride,
          j = (index ? index[i + 1] : i + 1) * stride,
          k = (index ? index[i + 2] : i + 2) * stride;
        if (a[h + 2] < 0 || a[j + 2] < 0 || a[k + 2] < 0) {
          if (a[h + 2] > 0 || a[j + 2] > 0 || a[k + 2] > 0) clip(a, h, j, k, tex, occlusion, lighting, stride);
        } else triangle(a, h, j, k, tex, occlusion, lighting, stride);
      }
    }
  }

  // Clip crossing triangles before the perspective divide. This matters at
  // walking height where an entire road tile can straddle the eye plane.
  const polygon = new Float32Array(40);
  function clip(a, h, j, k, tex, shade, lighting, stride) {
    let out = 0;
    for (let edge = 0; edge < 3; edge++) {
      const x = edge === 0 ? h : edge === 1 ? j : k,
        y = edge === 0 ? j : edge === 1 ? k : h;
      const ax = a[x + 2],
        by = a[y + 2];
      if (ax > 0) {
        for (let i = 0; i < stride; i++) polygon[out++] = a[x + i];
      }
      if (ax > 0 === by > 0) continue;
      const d1 = ax > 0 ? 1 / ax : ax + 1,
        d2 = by > 0 ? 1 / by : by + 1,
        t = (clipNear - d1) / (d2 - d1);
      for (let i = 0; i < 2; i++) {
        const half = (i ? height : width) * 0.5;
        const px = (a[x + i] - half) * (ax > 0 ? d1 : 1),
          py = (a[y + i] - half) * (by > 0 ? d2 : 1);
        polygon[out++] = half + (px + (py - px) * t) / clipNear;
      }
      polygon[out++] = 1 / clipNear;
      for (let i = 3; i < stride; i++) polygon[out++] = a[x + i] + (a[y + i] - a[x + i]) * t;
    }
    triangle(polygon, 0, stride, 2*stride, tex, shade, lighting);
    if (out === 4*stride) triangle(polygon, 0, 2*stride, 3*stride, tex, shade, lighting);
  }

  function triangle(a, h, j, k, tex, shade, lighting) {
    const bake=lighting && a[h+8]>=0 && a[j+8]>=0 && a[k+8]>=0;
    const za = a[h + 2],
      zb = a[j + 2],
      zc = a[k + 2];
    if (za <= 0 || zb <= 0 || zc <= 0) return;
    const ax = a[h],
      ay = a[h + 1],
      bx = a[j],
      by = a[j + 1],
      cx = a[k],
      cy = a[k + 1];
    const l = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)),
      r = Math.min(width - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
    if (l > r) return;
    const top = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)),
      bot = Math.min(height - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
    if (top > bot) return;
    const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(det) < 0.001) return;
    const u = (by - cy) / det,
      v = (cx - bx) / det,
      s = (cy - ay) / det,
      t = (ax - cx) / det;
    const useUV = !!tex || shade;
    const dist = 3 / (za + zb + zc);
    const f = fogDensity
      ? 1 - Math.exp(-((fogDensity * dist) ** 2))
      : dist > near
        ? Math.min(1, (dist - near) / (far - near))
        : 0;
    const red = (a[h + 3] + a[j + 3] + a[k + 3]) / 3,
      green = (a[h + 4] + a[j + 4] + a[k + 4]) / 3,
      blue = (a[h + 5] + a[j + 5] + a[k + 5]) / 3;
    const red0 = tex ? Math.sqrt(red) : channel(red),
      green0 = tex ? Math.sqrt(green) : channel(green),
      blue0 = tex ? Math.sqrt(blue) : channel(blue);
    for (let y = top; y <= bot; y++) {
      let b0 = (l + 0.5 - cx) * u + (y + 0.5 - cy) * v,
        b1 = (l + 0.5 - cx) * s + (y + 0.5 - cy) * t;
      for (let x = l, offset = y * width + x; x <= r; x++, offset++, b0 += u, b1 += s) {
        const b2 = 1 - b0 - b1;
        if (b0 < 0 || b1 < 0 || b2 < 0) continue;
        const z = za * b0 + zb * b1 + zc * b2;
        if (z <= depth[offset]) continue;
        let cr = red0,
          cg = green0,
          cbv = blue0;
        const at = offset * 4;
        if (useUV) {
          const pu = (a[h + 6] * za * b0 + a[j + 6] * zb * b1 + a[k + 6] * zc * b2) / z;
          const pv = (a[h + 7] * za * b0 + a[j + 7] * zb * b1 + a[k + 7] * zc * b2) / z;
          if (shade) {
            const k = 1 - Math.max(0, 1 - 4 * ((pu - 0.5) ** 2 + (pv - 0.5) ** 2)) * 0.42;
            rgba[at] *= k;
            rgba[at + 1] *= k;
            rgba[at + 2] *= k;
            continue;
          }
          const tx = ((pu - Math.floor(pu)) * tex.width) | 0,
            ty = ((pv - Math.floor(pv)) * tex.height) | 0;
          const to = 4 * (tx + tex.width * ty);
          if (tex.data[to + 3] < 88) continue;
          cr *= tex.data[to];
          cg *= tex.data[to + 1];
          cbv *= tex.data[to + 2];
        }
        if (bake) {
          // The DOM image cache is Y-flipped for base maps. Cycles stored
          // its first row at V=0, so address the light map in reverse.
          const u=(a[h+8]*za*b0+a[j+8]*zb*b1+a[k+8]*zc*b2)/z;
          const v=(a[h+9]*za*b0+a[j+9]*zb*b1+a[k+9]*zc*b2)/z;
          const ww=lighting.width, hh=lighting.height;
          const px=u*ww-.5, py=(1-v)*hh-.5;
          const ix=px|0, iy=py|0, dx=px-ix, dy=py-iy;
          const pos=4*(ix+ww*iy), data=lighting.data;
          cr*=factor(data,pos,ww,dx,dy);
          cg*=factor(data,pos+1,ww,dx,dy);
          cbv*=factor(data,pos+2,ww,dx,dy);
        }
        if (glass) {
          const back = (1 - glass) * rgba[at + 3] / 255, a = glass + back;
          rgba[at] = (glass * cr + back * rgba[at]) / a;
          rgba[at + 1] = (glass * cg + back * rgba[at + 1]) / a;
          rgba[at + 2] = (glass * cbv + back * rgba[at + 2]) / a;
          rgba[at + 3] = 255 * a;
          continue;
        }
        depth[offset] = z;
        // Interpolate the depth of the farmyard out to the horizon so
        // that long triangles do not resolve into distinct bands of mist.
        const fade=!sceneMode && far<Infinity?Math.max(0,Math.min(1,(1/z-near)/(far-near))):f;
        rgba[at] = cr * (1 - fade) + ca * fade;
        rgba[at + 1] = cg * (1 - fade) + cb * fade;
        rgba[at + 2] = cbv * (1 - fade) + cc * fade;
        rgba[at + 3] = 255;
      }
    }
  }
  function factor(data,i,w,x,y) {
    const j=i+4*w;
    const t=((data[i]*(1-x)+data[i+4]*x)*(1-y)+(data[j]*(1-x)+data[j+4]*x)*y)/255;
    return Math.sqrt(.118+4.32*t*t);
  }
  const white = new T.Color(0xffffff);
  return api;
}
