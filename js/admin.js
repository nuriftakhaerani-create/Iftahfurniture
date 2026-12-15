/* =========================================================================
 * fthFurniture — js/admin.js
 * Dasbor admin: login demo, navigasi view, CRUD produk/artikel, tabel
 * pesanan, statistik live, dan grafik batang CSS (tanpa dependensi).
 * ========================================================================= */
(function () {
  'use strict';

  var FTH = window.FTH;
  if (!FTH) { console.error('fthFurniture: store.js belum termuat.'); return; }
  var esc = FTH.escapeHtml;
  var searchQuery = '';

  /* ---------- Toast ---------- */
  function toast(msg, isError) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast' + (isError ? ' toast-error' : '');
    el.setAttribute('role', 'status');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () { el.remove(); }, 3200);
  }

  /* ---------- Login / session ---------- */
  var loginView = document.getElementById('login-view');
  var dashView = document.getElementById('dash-view');

  function showLogin() {
    dashView.hidden = true;
    loginView.hidden = false;
  }
  function showDash() {
    loginView.hidden = true;
    dashView.hidden = false;
    refreshAll();
  }

  document.getElementById('login-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    var ok = FTH.login(f.username.value, f.password.value);
    var err = document.getElementById('login-error');
    if (ok) {
      err.textContent = '';
      toast('Login demo berhasil. Selamat datang!');
      showDash();
    } else {
      err.textContent = 'Username atau password salah. Coba: admin / fth12345';
    }
  });

  document.getElementById('btn-logout').addEventListener('click', function () {
    FTH.logout();
    toast('Anda telah keluar.');
    showLogin();
  });

  /* ---------- Sidebar: navigasi view + off-canvas mobile ---------- */
  var sidebar = document.getElementById('sidebar');
  var scrim = document.getElementById('sidebar-scrim');
  var hamburger = document.getElementById('hamburger');

  function closeSidebar() {
    sidebar.classList.remove('open');
    scrim.classList.remove('show');
    hamburger.setAttribute('aria-expanded', 'false');
  }
  hamburger.addEventListener('click', function () {
    var open = sidebar.classList.toggle('open');
    scrim.classList.toggle('show', open);
    hamburger.setAttribute('aria-expanded', String(open));
  });
  scrim.addEventListener('click', closeSidebar);

  function setView(name) {
    document.querySelectorAll('.nav-item[data-view]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-view') === name);
    });
    document.querySelectorAll('[data-panel]').forEach(function (p) {
      p.hidden = p.getAttribute('data-panel') !== name;
    });
    closeSidebar();
    renderCharts();
  }
  document.querySelectorAll('.nav-item[data-view]').forEach(function (b) {
    b.addEventListener('click', function () { setView(b.getAttribute('data-view')); });
  });

  /* Quick action di banner → buka form baru */
  document.querySelectorAll('[data-quick]').forEach(function (b) {
    b.addEventListener('click', function () {
      var q = b.getAttribute('data-quick');
      if (q === 'produk') openProductModal();
      if (q === 'artikel') openArticleModal();
    });
  });

  /* ---------- Tanggal dinamis + sapaan ---------- */
  function updateGreeting() {
    var d = new Date();
    var pill = document.getElementById('date-pill');
    pill.textContent = d.toLocaleDateString('id-ID', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
    var h = d.getHours();
    var salam = h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 19 ? 'sore' : 'malam';
    document.getElementById('greeting-text').textContent =
      'Selamat ' + salam + ', Administrator!';
  }

  /* ---------- Render tabel ---------- */
  function fmtDate(iso) {
    var d = new Date(String(iso) + 'T00:00:00');
    if (isNaN(d)) return String(iso || '');
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function rowActions(id, kind) {
    return '<div class="actions">' +
      '<button class="btn btn-soft btn-sm" data-edit="' + kind + '" data-id="' + esc(id) + '">Edit</button>' +
      '<button class="btn btn-danger btn-sm" data-del="' + kind + '" data-id="' + esc(id) + '">Hapus</button>' +
      '</div>';
  }

  function renderProductTable(tb, items, withDesc) {
    var tbody = tb ? tb.querySelector('tbody') : null;
    if (!tbody) return;
    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="5"><div class="state-box">' +
        '<h3>Belum ada produk</h3><p>Tekan “+ Produk Baru” untuk menambahkan item pertama.</p>' +
        '</div></td></tr>';
      return;
    }
    tbody.innerHTML = items.map(function (p) {
      var img = p.image || FTH.ART.generic;
      return '<tr>' +
        '<td><div class="prod-cell"><img class="thumb" src="' + esc(img) + '" alt="" loading="lazy" onerror="this.src=window.FTH.ART.generic">' +
        '<div><b>' + esc(p.name) + '</b>' + (withDesc && p.description ? '<br><span class="muted" style="font-size:.8rem">' + esc(String(p.description).slice(0, 60)) + '…</span>' : '') + '</div></div></td>' +
        '<td><span class="badge">' + esc(p.category || '—') + '</span></td>' +
        '<td><b>' + FTH.rupiah(p.price) + '</b></td>' +
        '<td>' + (Number(p.stock) || 0) + '</td>' +
        '<td>' + rowActions(p.id, 'produk') + '</td>' +
        '</tr>';
    }).join('');
  }

  function renderArticleTable(tb, items) {
    var tbody = tb ? tb.querySelector('tbody') : null;
    if (!tbody) return;
    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="4"><div class="state-box">' +
        '<h3>Belum ada artikel</h3><p>Tekan “+ Artikel Baru” untuk menulis cerita pertama.</p>' +
        '</div></td></tr>';
      return;
    }
    tbody.innerHTML = items.map(function (a) {
      var statusBadge = a.status === 'published'
        ? '<span class="badge">Published</span>'
        : '<span class="badge badge-warm">Draft</span>';
      return '<tr>' +
        '<td><b>' + esc(a.title) + '</b></td>' +
        '<td>' + esc(fmtDate(a.date)) + '</td>' +
        '<td>' + statusBadge + '</td>' +
        '<td>' + rowActions(a.id, 'artikel') + '</td>' +
        '</tr>';
    }).join('');
  }

  function renderOrders() {
    var tb = document.getElementById('table-orders');
    var tbody = tb.querySelector('tbody');
    var orders = FTH.getOrders();
    document.getElementById('order-count-label').textContent = orders.length + ' pesanan';
    document.getElementById('bell-dot').hidden = orders.length === 0;
    if (!orders.length) {
      tbody.innerHTML = '<tr><td colspan="5"><div class="state-box">' +
        '<h3>Belum ada pesanan</h3><p>Pesanan demo dari tombol “Pesan” di halaman depan akan muncul di sini.</p>' +
        '</div></td></tr>';
      return;
    }
    tbody.innerHTML = orders.map(function (o) {
      var total = (Number(o.unitPrice) || 0) * (Number(o.qty) || 1);
      return '<tr>' +
        '<td><b>' + esc(o.productName) + '</b></td>' +
        '<td>' + esc(o.customer) + (o.phone ? ' · ' + esc(o.phone) : '') + (o.note ? '<br><span class="muted" style="font-size:.8rem">' + esc(o.note) + '</span>' : '') + '</td>' +
        '<td>' + (Number(o.qty) || 1) + '</td>' +
        '<td><b>' + FTH.rupiah(total) + '</b></td>' +
        '<td>' + rowActions(o.id, 'order') + '</td>' +
        '</tr>';
    }).join('');
  }

  /* ---------- Statistik live ---------- */
  function renderStats() {
    var s = FTH.stats();
    document.getElementById('stat-total-value').textContent = FTH.rupiah(s.totalValue);
    document.getElementById('stat-products').textContent = s.productCount;
    document.getElementById('stat-articles').textContent = s.articleCount;
    document.getElementById('produk-count-label').textContent = s.productCount + ' produk';
    document.getElementById('artikel-count-label').textContent = s.articleCount + ' artikel';
  }

  function applySearch(items, field) {
    if (!searchQuery) return items;
    var q = searchQuery.toLowerCase();
    return items.filter(function (x) {
      return String(x[field] || '').toLowerCase().indexOf(q) !== -1;
    });
  }

  function refreshAll() {
    renderProductTable(document.getElementById('table-produk'), applySearch(FTH.getProducts(), 'name'), true);
    renderProductTable(document.getElementById('table-produk-dash'), FTH.getProducts().slice(0, 4), false);
    renderArticleTable(document.getElementById('table-artikel'), applySearch(FTH.getArticles(), 'title'));
    renderArticleTable(document.getElementById('table-artikel-dash'), FTH.getArticles().slice(0, 4));
    renderOrders();
    renderStats();
    renderCharts();
  }

  document.getElementById('top-search').addEventListener('input', function (e) {
    searchQuery = e.target.value.trim();
    renderProductTable(document.getElementById('table-produk'), applySearch(FTH.getProducts(), 'name'), true);
    renderArticleTable(document.getElementById('table-artikel'), applySearch(FTH.getArticles(), 'title'));
    toastQueryHint();
  });

  var toastQueryHint = debounce(function () {
    if (searchQuery) toast('Menyaring: “' + searchQuery + '”');
  }, 700);

  function debounce(fn, ms) {
    var t;
    return function () {
      clearTimeout(t);
      t = setTimeout(fn, ms);
    };
  }

  /* ---------- Grafik batang CSS (tanpa dependensi) ---------- */
  function cssBarChart(el, data, fmt) {
    if (!el) return;
    if (!data.length) {
      el.innerHTML = '<div class="state-box"><h3>Belum ada data</h3><p>Grafik akan muncul setelah ada data.</p></div>';
      return;
    }
    var max = Math.max.apply(null, data.map(function (d) { return d.value; })) || 1;
    el.innerHTML =
      '<div style="display:flex;align-items:flex-end;gap:14px;height:100%;padding:10px 6px 0;flex-wrap:wrap">' +
      data.map(function (d) {
        var pct = Math.max(6, Math.round((d.value / max) * 100));
        return '<div style="flex:1 1 90px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:8px;height:100%;min-width:80px">' +
          '<b style="font-size:.78rem;color:var(--text)">' + (fmt ? fmt(d.value) : d.value) + '</b>' +
          '<div style="width:100%;max-width:86px;height:' + pct + '%;min-height:12px;border-radius:12px 12px 6px 6px;background:linear-gradient(180deg,#8FA9F5,#3B5BDB)"></div>' +
          '<span style="font-size:.72rem;font-weight:700;color:var(--text-muted);text-align:center">' + esc(d.label) + '</span>' +
          '</div>';
      }).join('') + '</div>';
  }

  function renderCharts() {
    /* Grafik 1: nilai stok (harga × stok) per kategori */
    var perCat = {};
    FTH.getProducts().forEach(function (p) {
      var cat = p.category || 'Lainnya';
      perCat[cat] = (perCat[cat] || 0) + (Number(p.price) || 0) * (Number(p.stock) || 0);
    });
    var data1 = Object.keys(perCat).map(function (k) { return { label: k, value: perCat[k] }; })
      .sort(function (a, b) { return b.value - a.value; });
    cssBarChart(document.getElementById('chart-stock'), data1, FTH.rupiah);
    var c1 = document.getElementById('chart1-count');
    if (c1) c1.textContent = data1.length + ' kategori';

    /* Grafik 2: artikel per bulan */
    var perMonth = {};
    FTH.getArticles().forEach(function (a) {
      var m = String(a.date || '').slice(0, 7);           // YYYY-MM
      if (!m) return;
      perMonth[m] = (perMonth[m] || 0) + 1;
    });
    var data2 = Object.keys(perMonth).sort().map(function (m) {
      var d = new Date(m + '-01T00:00:00');
      var label = isNaN(d) ? m : d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
      return { label: label, value: perMonth[m] };
    });
    cssBarChart(document.getElementById('chart-articles'), data2, null);
    var c2 = document.getElementById('chart2-count');
    if (c2) c2.textContent = data2.length + ' bulan';
  }

  /* ---------- Modal umum ---------- */
  function openModal(id) {
    var m = document.getElementById(id);
    m.classList.add('open');
    var first = m.querySelector('input:not([type=hidden]), select, textarea');
    if (first) setTimeout(function () { first.focus(); }, 60);
  }
  function closeModal(id) {
    document.getElementById(id).classList.remove('open');
  }
  document.querySelectorAll('[data-close]').forEach(function (b) {
    b.addEventListener('click', function () { closeModal(b.getAttribute('data-close')); });
  });
  document.querySelectorAll('.modal-backdrop').forEach(function (m) {
    m.addEventListener('click', function (e) {
      if (e.target === m) m.classList.remove('open');
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') document.querySelectorAll('.modal-backdrop.open').forEach(function (m) { m.classList.remove('open'); });
  });

  /* ---------- CRUD produk ---------- */
  var formProduk = document.getElementById('form-produk');
  var mpTitle = document.getElementById('mp-title');
  var fpError = document.getElementById('fp-error');

  function openProductModal(p) {
    formProduk.reset();
    fpError.textContent = '';
    mpTitle.textContent = p ? 'Edit Produk' : 'Produk Baru';
    formProduk.id.value = p ? p.id : '';
    if (p) {
      formProduk.name.value = p.name || '';
      formProduk.category.value = p.category || '';
      formProduk.price.value = p.price || 0;
      formProduk.stock.value = p.stock || 0;
      formProduk.image.value = p.image || '';
      formProduk.description.value = p.description || '';
    }
    openModal('modal-produk');
  }

  document.getElementById('btn-add-produk').addEventListener('click', function () { openProductModal(null); });

  formProduk.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = formProduk;
    var name = f.name.value.trim();
    var price = Number(f.price.value);
    var stock = Number(f.stock.value);
    if (!name) { fpError.textContent = 'Nama produk wajib diisi.'; return; }
    if (!f.category.value.trim()) { fpError.textContent = 'Kategori wajib diisi.'; return; }
    if (isNaN(price) || price < 0) { fpError.textContent = 'Harga harus angka ≥ 0.'; return; }
    if (isNaN(stock) || stock < 0) { fpError.textContent = 'Stok harus angka ≥ 0.'; return; }
    fpError.textContent = '';
    FTH.saveProduct({
      id: f.id.value || null,
      name: name,
      category: f.category.value.trim(),
      price: price,
      stock: stock,
      image: f.image.value.trim() || FTH.ART.generic,
      description: f.description.value.trim()
    });
    closeModal('modal-produk');
    toast('Produk “' + name + '” tersimpan.');
    refreshAll();
  });

  /* ---------- CRUD artikel ---------- */
  var formArtikel = document.getElementById('form-artikel');
  var maTitle = document.getElementById('ma-title');
  var faError = document.getElementById('fa-error');

  function openArticleModal(a) {
    formArtikel.reset();
    faError.textContent = '';
    maTitle.textContent = a ? 'Edit Artikel' : 'Artikel Baru';
    formArtikel.id.value = a ? a.id : '';
    if (a) {
      formArtikel.title.value = a.title || '';
      formArtikel.content.value = a.content || '';
      formArtikel.date.value = a.date || new Date().toISOString().slice(0, 10);
      formArtikel.status.value = a.status || 'draft';
    } else {
      formArtikel.date.value = new Date().toISOString().slice(0, 10);
    }
    openModal('modal-artikel');
  }

  document.getElementById('btn-add-artikel').addEventListener('click', function () { openArticleModal(null); });

  formArtikel.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = formArtikel;
    var title = f.title.value.trim();
    var content = f.content.value.trim();
    var date = f.date.value;
    if (!title) { faError.textContent = 'Judul wajib diisi.'; return; }
    if (!content) { faError.textContent = 'Konten wajib diisi.'; return; }
    if (!date) { faError.textContent = 'Tanggal wajib dipilih.'; return; }
    faError.textContent = '';
    FTH.saveArticle({
      id: f.id.value || null,
      title: title,
      content: content,
      date: date,
      status: f.status.value
    });
    closeModal('modal-artikel');
    toast('Artikel “' + title + '” tersimpan.');
    refreshAll();
  });

  /* ---------- Edit / Hapus via delegasi ---------- */
  var pendingDelete = null;

  document.querySelector('.admin-main').addEventListener('click', function (e) {
    var editBtn = e.target.closest('[data-edit]');
    var delBtn = e.target.closest('[data-del]');
    if (editBtn) {
      var kind = editBtn.getAttribute('data-edit');
      var id = editBtn.getAttribute('data-id');
      if (kind === 'produk') openProductModal(FTH.getProduct(id));
      if (kind === 'artikel') openArticleModal(FTH.getArticles().find(function (a) { return a.id === id; }));
      return;
    }
    if (delBtn) {
      pendingDelete = { kind: delBtn.getAttribute('data-del'), id: delBtn.getAttribute('data-id') };
      document.getElementById('mc-text').textContent =
        'Item akan dihapus dari localStorage dan hilang dari halaman depan.';
      openModal('modal-confirm');
    }
  });

  document.getElementById('btn-confirm-delete').addEventListener('click', function () {
    if (!pendingDelete) return;
    if (pendingDelete.kind === 'produk') FTH.deleteProduct(pendingDelete.id);
    if (pendingDelete.kind === 'artikel') FTH.deleteArticle(pendingDelete.id);
    if (pendingDelete.kind === 'order') FTH.deleteOrder(pendingDelete.id);
    pendingDelete = null;
    closeModal('modal-confirm');
    toast('Item dihapus.');
    refreshAll();
  });

  /* ---------- Reset data demo ---------- */
  document.getElementById('btn-reset').addEventListener('click', function () {
    FTH.resetDemo();
    toast('Data demo dikembalikan ke kondisi awal.');
    refreshAll();
  });

  /* ---------- Notifikasi ---------- */
  document.getElementById('bell').addEventListener('click', function () {
    var n = FTH.getOrders().length;
    toast(n ? n + ' pesanan demo menunggu diproses.' : 'Tidak ada pesanan baru.');
  });

  /* ---------- Mulai ---------- */
  updateGreeting();
  setInterval(updateGreeting, 60000);
  FTH.onChange(refreshAll);
  if (FTH.session()) showDash(); else showLogin();
})();
