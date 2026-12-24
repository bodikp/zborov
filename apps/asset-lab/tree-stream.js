const openWorker = () =>
  new Worker(new URL('./tree-worker.js', import.meta.url), { type: 'module' });

// The inspector always needs exactly the user's latest choice. Cancel work
// on superseded selections, and keep only the current species' map buffers.
// A null packet asks treeModel to use the main-thread generator.
export function specimenLoader(open = openWorker) {
  let job,
    cached,
    unavailable = false;
  function cancel(kind) {
    job?.finish(null);
    if (kind !== cached?.kind) cached = null;
  }
  function prepare(info) {
    cancel(info.kind);
    if (unavailable) return Promise.resolve(null);
    return new Promise((resolve) => {
      let worker;
      function finish(packet) {
        if (job?.finish !== finish) return;
        job = null;
        worker?.terminate();
        resolve(packet);
      }
      function fail(event) {
        event?.preventDefault?.();
        if (job?.finish !== finish) return;
        unavailable = true;
        finish(null);
      }
      job = { finish };
      try {
        worker = open();
        worker.onerror = worker.onmessageerror = fail;
        worker.onmessage = ({ data }) => {
          if (job?.finish !== finish) return;
          const packet = data.packet;
          if (!packet || packet.id !== info.id) return fail();
          if (packet.maps) cached = { kind: info.kind, maps: packet.maps };
          else if (cached?.kind === info.kind) packet.maps = cached.maps;
          else return fail();
          finish(packet);
        };
        worker.postMessage({ ...info, geometryOnly: !!cached });
      } catch {
        fail();
      }
    });
  }
  return { cancel, prepare };
}

// Each landscape owns one running job and one reusable result at most.
// The current mesh stays mounted while another form is being prepared.
// Any number of placements can use the same species/size/seed packet.
export function treeStream({ upload, workerFactory, make } = {}) {
  const open = workerFactory ?? openWorker;
  let worker,
    request,
    staged,
    packet,
    failed = false,
    closed = false;
  let since = 0,
    intent,
    still = 0,
    lastId;
  let buildMs = 0,
    installMs = 0,
    uploadMs = 0,
    uploads = 0;
  const errors = () => {
    worker?.terminate();
    worker = null;
    failed = true;
    request = packet = null;
  };
  function load(info) {
    try {
      if (!worker) {
        worker = open();
        worker.onerror = (e) => {
          e.preventDefault?.();
          errors();
        };
        worker.onmessageerror = errors;
        worker.onmessage = ({ data }) => {
          if (closed || !request) return;
          if (data.error || data.packet?.id !== request.id) {
            errors();
            return;
          }
          buildMs = data.buildMs;
          packet = intent?.id === data.packet.id ? data.packet : null;
          request = null;
        };
      }
      request = info;
      worker.postMessage(info);
    } catch {
      errors();
    }
  }

  function prepare(info, time, immediate, stationary) {
    if (closed) return;
    if (!stationary) still = time;
    if (intent !== info) {
      intent = info;
      since = time;
    }
    if (!info) {
      if (staged) {
        staged.dispose();
        staged = null;
        uploads = 0;
      }
      packet = null;
      return;
    }
    if (staged?.tree.info.id === info.id) {
      if (uploads > 0) {
        const start = performance.now();
        upload(staged.maps[--uploads]);
        uploadMs = Math.max(uploadMs, performance.now() - start);
      }
      return;
    }
    if (!immediate && time - since < 0.09) return;
    if (request) return;
    if (packet && packet.id !== info.id) packet = null;
    // If workers or worker canvases are blocked, wait until motion stops.
    // This path never attempts speculative work on the main thread.
    if (failed && (!immediate || !stationary || time - still < 0.32)) return;
    if (!packet && !failed) {
      staged?.dispose();
      staged = null;
      uploads = 0;
      load(info);
      return;
    }
    const start = performance.now();
    staged?.dispose();
    staged = make(info, packet);
    lastId = info.id;
    packet = null;
    installMs = performance.now() - start;
    uploads = upload ? staged.maps.length : 0;
  }

  return {
    prepare,
    take(info) {
      if (!staged || staged.tree.info.id !== info.id || uploads) return null;
      const result = staged;
      staged = null;
      return result;
    },
    get busy() {
      return (
        !!intent && !closed && (failed ? false : staged?.tree.info.id !== intent.id || uploads > 0)
      );
    },
    get diagnostic() {
      if (!worker && !failed && !lastId) return null;
      return {
        mode: failed ? 'idle fallback' : 'worker',
        form: lastId,
        pending: request?.id ?? packet?.id ?? (uploads ? staged?.tree.info.id : undefined),
        buildMs,
        installMs,
        uploadMs,
      };
    },
    dispose() {
      closed = true;
      worker?.terminate();
      worker = null;
      request = packet = intent = null;
      staged?.dispose();
      staged = null;
    },
  };
}
