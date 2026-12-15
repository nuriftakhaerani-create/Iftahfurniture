/* =========================================================================
 * fthFurniture — js/main.js
 * Logika landing page: render produk & artikel dari localStorage (via
 * window.FTH), navigasi mobile, dan toast sederhana.
 * ========================================================================= */
(function () {
  'use strict';

  var FTH = window.FTH;
  if (!FTH) { console.error('fthFurniture: store.js belum termuat.'); return; }
  var esc = FTH.escapeHtml;

  /* ---------- Toast ---------- */
  window.fthToast = function (msg, isError) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast' + (isError ? ' toast-error' : '');
    el.setAttribute('role', 'status');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () { el.remove(); }, 3200);
  };

  /* ---------- Navigasi mobile ---------- */
  (function navToggle() {
    var btn = document.getElementById('nav-toggle');
    var nav = document.getElementById('nav-links');
    if (!btn || !nav) return;
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  })();

  /* ---------- Format tanggal id-ID ---------- */
  function fmtDate(iso) {
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  /* ---------- Render produk ---------- */
  function renderProducts() {
    var grid = document.getElementById('produk-grid');
    if (!grid) return;
    var items = FTH.getProducts();

    if (!items.length) {
      grid.innerHTML =
        '<div class="state-box" style="grid-column:1/-1">' +
        '<h3>Belum ada produk</h3><p>Produk yang ditambahkan di dasbor admin akan tampil di sini.</p></div>';
      return;
    }
    if (items.length < 3) grid.classList.add('products-grid');

    grid.innerHTML = items.map(function (p) {
      var img = p.image || FTH.ART.generic;
      var stok = Number(p.stock) || 0;
      var stokLabel = stok > 3
        ? '<span class="stock-note">Stok: ' + stok + ' unit</span>'
        : '<span class="badge badge-warm">Sisa ' + stok + ' — pelit</span>';
      return '' +
        '<article class="card card-hover product-card">' +
        '  <div class="product-media"><img src="' + esc(img) + '" alt="Foto produk: ' + esc(p.name) + '" loading="lazy" onerror="this.src=window.FTH.ART.generic"></div>' +
        '  <div class="product-body">' +
        '    <span class="badge">' + esc(p.category || 'Produk') + '</span>' +
        '    <h3>' + esc(p.name) + '</h3>' +
        '    <p class="product-price">' + FTH.rupiah(p.price) + '</p>' +
        '    <p class="product-desc">' + esc(p.description || '') + '</p>' +
        '    <div class="product-foot">' + stokLabel +
        '      <button class="btn btn-primary btn-sm" data-order="' + esc(p.id) + '">Pesan</button></div>' +
        '  </div>' +
        '</article>';
    }).join('');
    var statCount = document.getElementById('stat-count');
    if (statCount) statCount.textContent = items.length;
  }

  /* ---------- Render artikel (microblog) ---------- */
  function renderArticles() {
    var grid = document.getElementById('blog-grid');
    if (!grid) return;
    var items = FTH.getArticles().filter(function (a) { return a.status === 'published'; });

    if (!items.length) {
      grid.innerHTML =
        '<div class="state-box" style="grid-column:1/-1">' +
        '<h3>Belum ada artikel</h3><p>Artikel berstatus “published” dari dasbor admin akan tampil di sini.</p></div>';
      return;
    }

    grid.innerHTML = items.map(function (a) {
      return '' +
        '<article class="card card-hover blog-card">' +
        '  <div class="meta"><span class="badge">' + esc(fmtDate(a.date)) + '</span></div>' +
        '  <h3>' + esc(a.title) + '</h3>' +
        '  <p>' + esc(a.content || '') + '</p>' +
        '  <a class="read-more" href="#berita">Baca cerita &rarr;</a>' +
        '</article>';
    }).join('');
  }

  /* ---------- Pesanan (order) demo ---------- */
  var orderModal, orderForm;

  function orderDialogInit() {
    orderModal = document.getElementById('order-modal');
    orderForm = document.getElementById('order-form');
    if (!orderModal || !orderForm) return;

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-order]');
      if (!btn) return;
      var p = FTH.getProduct(btn.getAttribute('data-order'));
      if (!p) { window.fthToast('Produk tidak ditemukan.', true); return; }
      openOrder(p);
    });

    orderModal.addEventListener('click', function (e) {
      if (e.target === orderModal || e.target.closest('[data-close-order]')) closeOrder();
    });

    orderForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var qty = parseInt(orderForm.elements.qty.value, 10) || 1;
      var name = orderForm.elements.cname.value.trim();
      var p = FTH.getProduct(orderForm.elements.pid.value);
      if (!p) { closeOrder(); return; }
      if (!name) { window.fthToast('Nama wajib diisi.', true); return; }
      FTH.saveOrder({
        productId: p.id, productName: p.name, qty: qty, unitPrice: Number(p.price) || 0,
        customer: name, phone: orderForm.elements.cphone.value.trim(),
        note: orderForm.elements.cnote.value.trim(), date: new Date().toISOString().slice(0, 10)
      });
      closeOrder();
      window.fthToast('Pesanan demo tersimpan. Terima kasih, ' + name + '!');
    });
  }

  function openOrder(p) {
    document.getElementById('order-prod-name').textContent = p.name;
    document.getElementById('order-prod-price').textContent = FTH.rupiah(p.price);
    orderForm.elements.pid.value = p.id;
    orderForm.elements.qty.value = 1;
    orderForm.elements.cname.value = '';
    orderForm.elements.cphone.value = '';
    orderForm.elements.cnote.value = '';
    orderModal.classList.add('open');
    orderForm.elements.cname.focus();
  }

  function closeOrder() {
    if (orderModal) orderModal.classList.remove('open');
  }

  /* ---------- Muat data + berlangganan perubahan (edisi admin muncul di sini) ---------- */
  renderProducts();
  renderArticles();
  orderDialogInit();
  FTH.onChange(function () {
    renderProducts();
    renderArticles();
  });
})();
