import { midPixels, finePixels, guard, classify } from './assets/vegetation/leaf-clusters.js';

// The compute pass chooses topology, not visibility. The current WebGL camera
// always culls the hierarchy itself. A late readback can never remove a branch.
export const kernel = `
struct Node { sphere: vec4<f32>, size: vec4<f32> }
@group(0) @binding(0) var<storage, read> nodes: array<Node>;
@group(0) @binding(1) var<uniform> eye: vec4<f32>;
@group(0) @binding(2) var<storage, read_write> tiers: array<u32>;
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3<u32>) {
  if (id.x >= arrayLength(&nodes)) { return; }
  let node = nodes[id.x];
  let d = max(0.001, distance(eye.xyz, node.sphere.xyz) - node.sphere.w - ${guard});
  let pixels = eye.w * node.size.x / d;
  tiers[id.x] = select(select(0u, 1u, pixels >= ${midPixels}.0), 2u, pixels >= ${finePixels}.0);
}`;

export async function gpuClassifier(gpu, nodes) {
  const adapter = await gpu.requestAdapter();
  if (!adapter) throw Error('No compute adapter');
  const device = await adapter.requestDevice();
  try {
    const usage = GPUBufferUsage;
    const module = device.createShaderModule({ code: kernel });
    const pipeline = await device.createComputePipelineAsync({
      layout: 'auto',
      compute: { module, entryPoint: 'main' },
    });
    const buffer = (size, usage) => device.createBuffer({ size, usage });
    const bytes = (nodes.length / 8) * 4;
    const input = buffer(nodes.byteLength, usage.STORAGE | usage.COPY_DST);
    const camera = buffer(16, usage.UNIFORM | usage.COPY_DST);
    const result = buffer(bytes, usage.STORAGE | usage.COPY_SRC);
    const read = buffer(bytes, usage.MAP_READ | usage.COPY_DST);
    device.queue.writeBuffer(input, 0, nodes);
    const bind = device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [input, camera, result].map((buffer, binding) => ({
        binding,
        resource: { buffer },
      })),
    });
    return {
      async compute(eye, focal) {
        device.queue.writeBuffer(camera, 0, new Float32Array([eye.x, eye.y, eye.z, focal]));
        const encoder = device.createCommandEncoder();
        const pass = encoder.beginComputePass();
        pass.setPipeline(pipeline);
        pass.setBindGroup(0, bind);
        pass.dispatchWorkgroups(Math.ceil(bytes / 256));
        pass.end();
        encoder.copyBufferToBuffer(result, 0, read, 0, bytes);
        device.queue.submit([encoder.finish()]);
        await read.mapAsync(GPUMapMode.READ);
        const out = new Uint32Array(read.getMappedRange()).slice();
        read.unmap();
        return out;
      },
      close() {
        device.destroy();
      },
    };
  } catch (e) {
    device.destroy();
    throw e;
  }
}

export function planner(nodes, notify) {
  let gpu,
    busy = false,
    closed = false,
    answer,
    at,
    focus,
    backend = 'CPU';
  const scratch = new Uint32Array(nodes.length / 8);
  const fail = () => {
    gpu?.close();
    gpu = answer = null;
    backend = 'CPU';
  };
  if (globalThis.navigator?.gpu && notify) {
    gpuClassifier(navigator.gpu, nodes)
      .then((engine) => {
        if (closed) engine.close();
        else {
          gpu = engine;
          notify();
        }
      })
      .catch(fail);
  }
  return {
    get backend() {
      return backend;
    },
    levels(eye, focal) {
      const delta = answer && focal === focus ? eye.distanceTo(at) : Infinity;
      if (gpu && !busy && delta > 0) {
        busy = true;
        const requested = eye.clone();
        gpu
          .compute(requested, focal)
          .then((data) => {
            if (closed) return;
            answer = data;
            at = requested;
            focus = focal;
            busy = false;
            notify();
          })
          .catch(fail);
      }
      if (delta <= guard && answer) {
        backend = 'WebGPU';
        return answer;
      }
      backend = 'CPU';
      return classify(nodes, eye, focal, scratch);
    },
    dispose() {
      closed = true;
      fail();
    },
  };
}
