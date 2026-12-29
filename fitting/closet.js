/* Reuse one WebGL context. The stills are independent renders of the same twelve
 * three-dimensional outfits. They also serve visitors without GPU rendering. */
(() => {
  'use strict';
  const id = name => document.getElementById(name);
  const ui = id('fitting'), stand = id('mirror'), portrait = id('portrait');
  const shelf = id('months'), notice = id('closet-message');
  const controls = id('spin-panel'), spin = controls.querySelector('[data-turn=spin]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const limited = !!navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || '');
  const TWO_PI = Math.PI * 2;
  let T, renderer, scene, camera, world, loader, scripts;
  let current = 4, ticket = 0, request, active = false, available = true, shown = false, initialized = false;
  let angle = 0, animation = 0, drag, pendingSpin = false, currentObject = null;
  const pad = n => String(n).padStart(2,'0');
  function message(text) {
    notice.textContent = text;
    notice.hidden = !text;
  }
  function script(url) {
    return new Promise((resolve,reject) => {
      const item = document.createElement('script');
      item.src = url; item.onload = resolve; item.onerror = reject;
      document.head.append(item);
    });
  }
  function prepare() {
    if (!scripts) {
      scripts = (async () => {
        if (!window.THREE) await script('three.min.js');
        if (!window.THREE?.GLTFLoader) await script('fitting/GLTFLoader.js');
        T = window.THREE;
        const canvas = document.createElement('canvas');
        renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
        renderer.outputEncoding = T.sRGBEncoding;
        renderer.setClearColor(0,0);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.8));
        loader = new T.GLTFLoader();
        scene = new T.Scene();
        world = new T.Group();
        scene.add(world);
        // The framing includes hats, the large July wave and its side views.
        camera = new T.OrthographicCamera(-2.6,2.6,2.6,-2.6,.1,60);
        camera.position.set(0,2.09+4.31,44);
        camera.lookAt(0,2.09,0);
        scene.add(new T.HemisphereLight(0xfffcff,0xfce2bf,.641));
        for (const [color,power,x,y,z] of [[0xfff1d7,.933,-4,7,5],[0xe6f6ff,.318,4,1,5],[0xfffbd5,1.214,4,6,-5]]) {
          const key = new T.DirectionalLight(color,power);
          key.position.set(x,y,z); scene.add(key);
        }
        canvas.setAttribute('aria-hidden','true');
        canvas.addEventListener('webglcontextlost', event => {
          event.preventDefault();
          available = false;
          cancel(); presentStill();
          message('정면 이미지로 옷을 계속 고를 수 있어요.');
        });
        canvas.addEventListener('webglcontextrestored', () => {
          available = true;
          fit(current);
        });
        stand.append(canvas);
        resize();
        if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stand);
        else window.addEventListener('resize', resize, {passive:true});
      })().catch(error => { scripts = null; throw error; });
    }
    return scripts;
  }
  // The .bin files contain a single gzip-compressed GLB. The magic bytes
  // support hosts that already apply content decoding to the response.
  async function unpack(bytes) {
    if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
      const reader = new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'));
      bytes = new Uint8Array(await new Response(reader).arrayBuffer());
    }
    if (bytes.length > 2500000 || bytes.length < 32 || new DataView(bytes.buffer).getUint32(0,true) !== 0x46546c67) throw Error('invalid GLB');
    return new Promise((resolve,reject) => loader.parse(bytes.buffer,'',gltf => resolve(gltf.scene),reject));
  }
  function release(model) {
    if (!model) return;
    model.parent?.remove(model);
    const resources = new Set();
    model.traverse(node => {
      if (!node.isMesh) return;
      resources.add(node.geometry);
      const list = Array.isArray(node.material) ? node.material : [node.material];
      for (const material of list) {
        resources.add(material);
        for (const value of Object.values(material)) if (value?.isTexture) resources.add(value);
      }
    });
    // Each GLB embeds its own images. Disposing the texture frees the GPU
    // allocation, while ImageBitmap memory lives until it is closed.
    const images = new Set();
    for (const res of resources) {
      if (res.isTexture && typeof res.image?.close === 'function') images.add(res.image);
      res.dispose();
    }
    for (const image of images) image.close();
  }
  function paint() {
    if (!renderer || !currentObject || !available) return;
    world.rotation.y = angle;
    renderer.render(scene,camera);
  }
  function resize() {
    const side = Math.max(1,Math.min(720,Math.round(stand.clientWidth)));
    renderer.setSize(side,side,false);
    paint();
  }
  function stop() {
    cancelAnimationFrame(animation);
    animation = 0;
    pendingSpin = false;
    spin.querySelector('span').textContent = '한 바퀴';
  }
  function turn() {
    if (!currentObject || !active) return;
    if (animation) { stop(); return; }
    const begin = performance.now(), start = angle;
    spin.querySelector('span').textContent = '멈추기';
    const tick = time => {
      const t = Math.max(0,Math.min(1,(time-begin)/3650));
      // A user-initiated turn always finishes at the starting angle.
      angle = start + TWO_PI * (.5-.5*Math.cos(t*Math.PI));
      paint();
      if (t < 1 && shown && !document.hidden) animation = requestAnimationFrame(tick);
      else { angle %= TWO_PI; stop(); }
    };
    animation = requestAnimationFrame(tick);
  }
  function cancel() {
    ticket++;
    request?.abort();
    stop();
    drag = null;
    stand.setAttribute('aria-busy','false');
  }
  function presentStill() {
    active = false;
    stand.classList.remove('live');
    stand.removeAttribute('tabindex');
    stand.removeAttribute('role');
    stand.removeAttribute('aria-label');
    id('rotation-hint').hidden = true;
    controls.hidden = true;
    release(currentObject);
    currentObject = null;
  }
  async function fit(number, manual = false) {
    if (!available || (!manual && (!shown || limited))) return;
    const serial = ++ticket;
    request?.abort();
    const controller = new AbortController();
    request = controller;
    stand.setAttribute('aria-busy','true');
    message('');
    try {
      const [response] = await Promise.all([
        fetch('fitting/' + pad(number) + '.bin',{signal:controller.signal}),
        prepare()
      ]);
      if (!response.ok || serial !== ticket) throw Error('model unavailable');
      const model = await unpack(new Uint8Array(await response.arrayBuffer()));
      if (serial !== ticket || current !== number || !available) { release(model); return; }
      release(currentObject);
      currentObject = model;
      world.add(model);
      angle = 0;
      resize();
      active = true;
      stand.classList.add('live');
      stand.tabIndex = 0;
      stand.setAttribute('role','group');
      stand.setAttribute('aria-label', portrait.alt + '. 좌우로 드래그하거나 방향키로 돌려 볼 수 있어요.');
      id('rotation-hint').hidden = false;
      controls.hidden = false;
      controls.querySelector('[data-turn=home]').hidden = false;
      if (pendingSpin) {pendingSpin = false; turn();}
    } catch (error) {
      if (serial !== ticket || error.name === 'AbortError') return;
      presentStill();
      message('이 기기에서는 정면 이미지로 옷을 볼 수 있어요.');
    } finally {
      if (serial === ticket) stand.setAttribute('aria-busy','false');
    }
  }
  function dragStart(event) {
    if (!active || !event.isPrimary || event.button !== 0) return;
    stop();
    drag = {id:event.pointerId, x:event.clientX, begin:angle};
    stand.setPointerCapture(event.pointerId);
  }
  function dragMove(event) {
    if (!drag || drag.id !== event.pointerId) return;
    angle = drag.begin + (event.clientX - drag.x) / Math.max(1,stand.clientWidth) * TWO_PI;
    id('rotation-hint').hidden = true;
    paint();
  }
  function dragEnd(event) {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    if (stand.hasPointerCapture(event.pointerId)) stand.releasePointerCapture(event.pointerId);
  }
  stand.addEventListener('pointerdown',dragStart);
  stand.addEventListener('pointermove',dragMove);
  for (const e of ['pointerup','pointercancel','lostpointercapture']) stand.addEventListener(e,dragEnd);
  stand.addEventListener('keydown', e => {
    if (!active || !['Home','ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault(); stop();
    angle = e.key === 'Home' ? 0 : angle + (e.key === 'ArrowLeft' ? -1 : 1)*Math.PI/8;
    paint();
  });
  spin.addEventListener('click', () => {
    if (!active) {
      pendingSpin = true;
      fit(current,true);
    } else turn();
  });
  controls.querySelector('[data-turn=home]').addEventListener('click', () => {
    stop(); angle = 0; paint();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  reduced.addEventListener?.('change', () => { if (reduced.matches) stop(); });

  function choose(look) {
    if (current === look.n && (active || stand.getAttribute('aria-busy') === 'true')) return;
    cancel();
    presentStill();
    message('');
    current = look.n;
    ui.dataset.season = ['winter','spring','summer','fall'][Math.floor((current % 12)/3)];
    portrait.src = 'fitting/' + pad(current) + '.webp';
    portrait.alt = look.name + ' 코디의 아바타';
    id('outfit-name').textContent = look.name;
    id('outfit-items').textContent = look.items.join(' · ');
    for (const b of shelf.children) b.setAttribute('aria-pressed',String(Number(b.dataset.month) === current));
    if (limited && available) {
      controls.hidden = false;
      spin.querySelector('span').textContent = '3D로 돌려 보기';
      controls.querySelector('[data-turn=home]').hidden = true;
      return;
    }
    if (available) fit(current);
    else message('이 기기에서는 정면 이미지로 옷을 볼 수 있어요.');
  }
  async function init() {
    if (initialized) return;
    initialized = true;
    try {
      const reply = await fetch('fitting/looks.json');
      if (!reply.ok) throw Error('costumes');
      const looks = await reply.json();
      if (looks.length !== 12) throw Error('catalog');
      for (const look of looks) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'swatch';
        b.dataset.month = look.n;
        b.title = look.name;
        b.setAttribute('aria-label',look.n+'월 '+look.name);
        const img = new Image(150,150);
        img.alt = ''; img.decoding = 'async';
        img.src = 'fitting/thumb-' + pad(look.n) + '.webp';
        const text = document.createElement('span');
        text.textContent = look.n + '월';
        b.append(img,text);
        b.addEventListener('click',() => choose(look));
        shelf.append(b);
      }
      available = !!(window.WebGLRenderingContext && window.DecompressionStream);
      choose(looks[current-1]);
    } catch {
      initialized = false;
      message('옷장 목록을 불러오지 못했어요. ');
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = '다시 시도';
      b.addEventListener('click', init);
      notice.append(b);
    }
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(changes => {
      shown = changes[changes.length-1].isIntersecting;
      if (!shown) { stop(); return; }
      if (!initialized) init();
      else if (shelf.children.length && !active && stand.getAttribute('aria-busy') !== 'true') fit(current);
    }, {rootMargin:'240px 0px'});
    observer.observe(ui);
  } else { shown = true; init(); }
})();
