const petalTextures = (() => {
  const params=new URLSearchParams(location.search);
  // The 2D road uses canvas art. Skip the valley's three large image files.
  if(params.get('drive')==='1'&&params.get('lite')==='1')return null;
  const files = [
    ['botanical-atlas-588d37143f6b.webp', 2075482],
    ['surfaces-59fac791baec.webp', 2667554],
    ['foliage-af583f8a603c.webp', 1954410]
  ];
  const ar = new URLSearchParams(location.search).get('lang') === 'ar';
  const bytes = files.map(() => 0);
  const total = files.reduce((sum, [, size]) => sum + size, 0);
  function update() {
    const bar = document.getElementById('texture-progress');
    if (!bar) return;
    const percent = Math.floor(100 * bytes.reduce((a, b) => a + b, 0) / total);
    bar.value = percent;
    document.getElementById('load-label').textContent = percent >= 100
      ? (ar ? 'جارٍ تجهيز الوادي…' : 'Preparing the valley…')
      : (ar ? 'جارٍ تحميل درب الزهور… ' : 'Loading Petal Lane… ') + percent + '%';
  }
  document.addEventListener('DOMContentLoaded', update, { once: true });
  function fetchTexture([file, size], index) {
    return new Promise((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open('GET', 'textures/' + file);
      request.responseType = 'blob';
      request.timeout = 90000;
      request.onprogress = (event) => {
        bytes[index] = Math.min(event.loaded, size);
        update();
      };
      request.onerror = () => reject(new Error('Could not load ' + file));
      request.ontimeout=request.onabort=request.onerror;
      request.onload = () => {
        if (request.status !== 200 || request.response.size !== size) return request.onerror();
        bytes[index] = size;
        update();
        resolve(request.response);
      };
      request.send();
    });
  }
  // Start all downloads while the browser parses the game and Three.js.
  let pending = Promise.all(files.map(fetchTexture)).catch(error => ({ error }));
  return async function loadTextures() {
    const blobs = await pending;
    pending = null;
    if (blobs.error) throw blobs.error;
    const loader = new THREE.TextureLoader();
    return Promise.all(blobs.map(async (blob, index) => {
      if (index === 2 && typeof createImageBitmap === 'function') {
        try {
          return { image: await createImageBitmap(blob, { premultiplyAlpha: 'none' }) };
        } catch {
          // Older browsers may only support the standard image decoder.
        }
      }
      const url = URL.createObjectURL(blob);
      try {
        return await loader.loadAsync(url);
      } finally {
        URL.revokeObjectURL(url);
      }
    }));
  };
})();
