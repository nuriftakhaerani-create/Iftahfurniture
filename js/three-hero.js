/* =========================================================================
 * fthFurniture — js/three-hero.js
 * Grafis hero: bentuk low-poly ala perabot (sofa / kursi / kubus) melayang
 * lembut dalam nada biru, mengikuti scroll. WebGL via Three.js (fallback
 * universal); bila navigator.gpu tersedia dicatat begitu saja — build UMD
 * Three.js merender lewat WebGL yang didukung semua browser modern.
 *
 * Optimasi: pixel ratio dibatasi 2, berhenti saat tab tersembunyi atau hero
 * keluar viewport, dan menghormati prefers-reduced-motion.
 * ========================================================================= */
(function () {
  'use strict';

  function boot() {
    var wrap = document.getElementById('hero-canvas-wrap');
    if (!wrap || typeof THREE === 'undefined') return;          // fallback SVG tetap tampil
    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (navigator.gpu) {
      console.info('fthFurniture: WebGPU tersedia di browser ini; merender via WebGL (fallback universal Three.js UMD).');
    }

    /* ---------- Renderer ---------- */
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch (e) {
      console.warn('fthFurniture: WebGL gagal diinisialisasi, memakai ilustrasi SVG.', e);
      return;                                                    // fallback SVG tetap tampil
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(wrap.clientWidth, wrap.clientHeight);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    wrap.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(42, wrap.clientWidth / wrap.clientHeight, 0.1, 100);
    camera.position.set(0, 0.6, 9);

    scene.add(new THREE.AmbientLight(0xdfe6ff, 0.9));
    var key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(4, 6, 6);
    scene.add(key);
    var rim = new THREE.DirectionalLight(0x8fa9f5, 0.8);
    rim.position.set(-5, -2, -4);
    scene.add(rim);

    /* ---------- Geometri perabot low-poly ---------- */
    var BLUE_TONES = [0x8fa9f5, 0xa9bcf7, 0x5b84ee, 0x3d6bea, 0xe4e8fb, 0xc4d0f8];

    function box(w, h, d, color, x, y, z) {
      var m = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color: color, roughness: 0.55, metalness: 0.08 })
      );
      m.position.set(x, y, z);
      return m;
    }

    function makeChair(color) {
      var g = new THREE.Group();
      g.add(box(1.4, 0.22, 1.3, color, 0, 0, 0));                     // dudukan
      g.add(box(1.4, 1.05, 0.18, color, 0, 0.55, -0.55));              // sandaran
      g.add(box(0.14, 0.7, 0.14, color, -0.6, -0.45, -0.5));          // kaki
      g.add(box(0.14, 0.7, 0.14, color, 0.6, -0.45, -0.5));
      g.add(box(0.14, 0.7, 0.14, color, -0.6, -0.45, 0.5));
      g.add(box(0.14, 0.7, 0.14, color, 0.6, -0.45, 0.5));
      return g;
    }

    function makeSofa(color) {
      var g = new THREE.Group();
      g.add(box(2.6, 0.55, 1.15, color, 0, -0.25, 0));                // alas
      g.add(box(2.6, 0.85, 0.25, color, 0, 0.25, -0.5));              // punggung
      g.add(box(0.3, 0.62, 1.15, color, -1.25, 0.1, 0));              // armrest
      g.add(box(0.3, 0.62, 1.15, color, 1.25, 0.1, 0));
      g.add(box(1.1, 0.2, 0.95, 0xffffff, -0.62, 0.12, 0.05));        // bantal
      g.add(box(1.1, 0.2, 0.95, 0xffffff, 0.62, 0.12, 0.05));
      return g;
    }

    function makeCube(color) {
      var g = new THREE.Group();
      g.add(box(0.9, 0.9, 0.9, color, 0, 0, 0));                      // seperti meja/kubus
      g.add(box(1.3, 0.1, 1.3, color, 0, -0.55, 0));
      return g;
    }

    /* Penempatan: membariskan sofa besar di tengah, kursi & kubus mengiringi. */
    var root = new THREE.Group();
    scene.add(root);

    var sofa = makeSofa(BLUE_TONES[2]);
    sofa.position.set(0, 0.1, 0);
    sofa.scale.setScalar(1.25);
    root.add(sofa);

    var chairL = makeChair(BLUE_TONES[0]);
    chairL.position.set(-2.9, 0.4, -1.4);
    root.add(chairL);

    var chairR = makeChair(BLUE_TONES[4]);
    chairR.position.set(2.9, -0.2, -1.2);
    chairR.rotation.y = -0.5;
    root.add(chairR);

    var cubes = [];
    BLUE_TONES.forEach(function (c, i) {
      var cu = makeCube(c);
      var ang = (i / 6) * Math.PI * 2;
      cu.position.set(Math.cos(ang) * 4.4, Math.sin(ang * 1.7) * 1.9, -2.6 - (i % 3) * 1.4);
      cu.rotation.set(i * 0.6, i * 0.9, 0);
      cu.scale.setScalar(0.55 + (i % 3) * 0.14);
      root.add(cu);
      cubes.push(cu);
    });

    /* ---------- Scroll & loop ---------- */
    function currentScrollDepth() {
      var max = Math.max(1, document.body.scrollHeight - window.innerHeight);
      return Math.min(1, (window.scrollY || 0) / max);
  }

    var drifters = [sofa, chairL, chairR].concat(cubes);
    var t = 0;
    var running = !document.hidden && !prefersReduced;
    var inView = true;

    function frame() {
      if (!running || !inView) return;
      t += 0.008;

      var depth = currentScrollDepth();                 // kedalaman & rotasi mengikuti scroll
      root.rotation.y = 0.35 + depth * 1.1;
      camera.position.z = 9 + depth * 3.2;
      camera.position.y = 0.6 - depth * 0.9;
      camera.lookAt(0, 0, 0);

      drifters.forEach(function (d, i) {
        d.position.y += Math.sin(t + i * 1.3) * 0.0035; // drift vertikal lembut
        d.rotation.y += 0.0026 + (i % 3) * 0.0008;     // rotasi pelan
        d.rotation.x = Math.sin(t * 0.6 + i) * 0.12;
      });

      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }

    function resize() {
      var w = wrap.clientWidth, h = wrap.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', function () {
      if (!prefersReduced && !running) { running = true; frame(); }
    }, { passive: true });

    document.addEventListener('visibilitychange', function () {
      running = !document.hidden && !prefersReduced;
      if (running) frame();
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView && running && !prefersReduced) frame();
      }, { threshold: 0.02 }).observe(wrap);
    }

    /* Reduced motion: render satu frame statis tanpa animasi. */
    renderer.render(scene, camera);
    if (running) requestAnimationFrame(frame);

    document.getElementById('hero-fallback').style.display = 'none';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
