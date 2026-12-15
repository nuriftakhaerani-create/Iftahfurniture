/* =========================================================================
 * fthFurniture — store.js
 * Data layer: localStorage-backed demo database (products, articles, admin).
 * Dipakai bersama oleh index.html (landing) dan admin.html (dashboard).
 * ========================================================================= */
(function () {
  'use strict';

  var PREFIX = 'fth_';
  var KEYS = {
    products: PREFIX + 'products',
    articles: PREFIX + 'articles',
    orders: PREFIX + 'orders',
    session: PREFIX + 'session',
    seeded: PREFIX + 'seeded'
  };

  /* ------------------------------------------------------------------ */
  /* Util                                                                 */
  /* ------------------------------------------------------------------ */
  var rupiah = function (n) {
    n = Number(n) || 0;
    return 'Rp ' + n.toLocaleString('id-ID');
  };
  var escapeHtml = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  };
  var uid = function () {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  };
  var read = function (key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.warn('store: gagal membaca', key, e);
      return fallback;
    }
  };
  var write = function (key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.warn('store: gagal menulis', key, e);
      return false;
    }
  };

  /* ------------------------------------------------------------------ */
  /* Seed data (demonstrasi)                                             */
  /* ------------------------------------------------------------------ */

  /* Ilustrasi SVG inline sederhana per kategori — bebas jaringan, ringan. */
  function svgArt(colorTop, colorBot, label) {
    var svg =
      "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 420' role='img' aria-label='" + label + "'>" +
      "<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>" +
      "<stop offset='0' stop-color='" + colorTop + "'/><stop offset='1' stop-color='" + colorBot + "'/></linearGradient></defs>" +
      "<rect width='640' height='420' rx='32' fill='url(#g)'/>" +
      "<g fill='rgba(255,255,255,0.85)'>" +
      "<rect x='150' y='235' width='340' height='46' rx='20'/>" +
      "<rect x='150' y='120' width='60' height='161' rx='20'/>" +
      "<rect x='430' y='120' width='60' height='161' rx='20'/>" +
      "<rect x='190' y='120' width='260' height='70' rx='18' fill='rgba(255,255,255,0.55)'/>" +
      "<rect x='168' y='281' width='24' height='60' rx='10'/>" +
      "<rect x='448' y='281' width='24' height='60' rx='10'/>" +
      "<circle cx='320' cy='52' r='20' fill='rgba(255,255,255,0.35)'/>" +
      "</g></svg>";
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  var ART = {
    sofa: svgArt('#8FA9F5', '#3D6BEA', 'Ilustrasi sofa'),
    table: svgArt('#8FA9F5', '#5B84EE', 'Ilustrasi meja'),
    chair: svgArt('#8FA9F5', '#3D6BEA', 'Ilustrasi kursi'),
    wardrobe: svgArt('#8FA9F5', '#5B84EE', 'Ilustrasi lemari'),
    desk: svgArt('#8FA9F5', '#3D6BEA', 'Ilustrasi meja kerja'),
    generic: svgArt('#E4E8FB', '#8FA9F5', 'Ilustrasi produk')
  };

  var SEED_PRODUCTS = [
    { id: 'p1', name: 'Sofa Kanara 3 Seater', category: 'Sofa', price: 4250000, stock: 12, image: ART.sofa,
      description: 'Sofa tiga duduk dengan rangka kayu jati belanda dan kain beludru premium. Cocok untuk ruang tamu keluarga. Dimensi 190 × 85 × 95 cm.' },
    { id: 'p2', name: 'Meja Makan Kayu Jati "Rustic"', category: 'Meja', price: 2850000, stock: 7, image: ART.table,
      description: 'Meja makan solid kayu jati finishing natural, muat 6 kursi. Sudah diinspeksi lapis kedua sebelum dikirim. 160 × 80 × 75 cm.' },
    { id: 'p3', name: 'Kursi Kantor Ergonomis "Flow"', category: 'Kursi', price: 1250000, stock: 24, image: ART.chair,
      description: 'Kursi kerja ergonomis dengan penyangga punggung mesh dan roda senyap. Ideal untuk ruang kerja dan kantor kecil.' },
    { id: 'p4', name: 'Lemari Pakaian "Arvira" 2 Pintu', category: 'Lemari', price: 3150000, stock: 5, image: ART.wardrobe,
      description: 'Lemari dua pintu dengan cermin dan lima rak interior. Material MDF grade E1 yang aman untuk keluarga. 110 × 55 × 190 cm.' },
    { id: 'p5', name: 'Meja Kerja Minimalis "Slate"', category: 'Meja Kerja', price: 1450000, stock: 15, image: ART.desk,
      description: 'Meja kerja minimalis dengan kaki baja ringan dan dua rak bawaan. Permukaan scratch-resistant 120 × 60 cm.' },
    { id: 'p6', name: 'Sofa Bed "Luna" 2 Seater', category: 'Sofa', price: 3600000, stock: 9, image: ART.sofa,
      description: 'Sofa dua duduk yang bisa dibentuk kasur. Kain microfiber mudah dibersihkan, cocok untuk apartemen dan kamar kos.' },
    { id: 'p7', name: 'Kursi Tamu "Nara" (Set 2)', category: 'Kursi', price: 890000, stock: 18, image: ART.chair,
      description: 'Set dua kursi tamu dengan bantalan tebal dan kaki kayu solid. Warna netral yang mudah dipadukan ruangan mana pun.' },
    { id: 'p8', name: 'Meja Kopi "Pulau" Oval', category: 'Meja', price: 950000, stock: 11, image: ART.table,
      description: 'Meja kopi bentuk oval dengan tepi membulat, aman untuk anak kecil. Bagian bawah ada rak majalah.' }
  ];

  var SEED_ARTICLES = [
    { id: 'a1', title: '5 Cara Merawat Sofa Beludru Agar Awet Bertahun-tahun',
      content: 'Sofa beludru tetap halus bila dibersihkan dengan benar. Vakum seminggu dua kali searah serat, segera keringkan tumpahan dengan kain bersih, dan jauhkan dari sinar matahari langsung. Rotasi bantalan setiap bulan agar tidak kempis sebelah. Terakhir, gunakan pelindung kain saat pindahan atau renovasi.',
      date: '2026-11-28', status: 'published' },
    { id: 'a2', title: 'Checklist Kami Sebelum Perabot Sampai ke Rumah Anda',
      content: 'Setiap pesanan diterima dari vendor, lalu diperiksa ulang oleh tim fthFurniture: konstruksi, finishing, kelengkapan baut dan kaki, hingga bau bahan. Hanya setelah lolos inspeksi kami bayar vendor dan jadwalkan pengiriman. Ini cara kami menjaga janji kualitas untuk setiap ruang Anda.',
      date: '2026-12-02', status: 'published' },
    { id: 'a3', title: 'Menata Ruang Kerja Kecil: Prinsip 60-30-10',
      content: 'Ruang kerja sempit tetap nyaman dengan prinsip 60-30-10: 60 persen warna netral untuk furnitur besar, 30 persen warna pendukung untuk aksen dinding, dan 10 persen warna cerah pada aksesori. Pilih meja dengan kaki ramping dan kursi tanpa armrest agar ruang terasa lebih lega.',
      date: '2026-12-10', status: 'draft' }
  ];

  var ADMIN_USER = { username: 'admin', password: 'fth12345', name: 'Administrator', handle: '@admin' };

  /* ------------------------------------------------------------------ */
  /* API                                                                  */
  /* ------------------------------------------------------------------ */
  function ensureSeed() {
    if (!read(KEYS.seeded, false)) {
      write(KEYS.products, SEED_PRODUCTS);
      write(KEYS.articles, SEED_ARTICLES);
      write(KEYS.seeded, true);
    }
  }
  ensureSeed();

  var listeners = [];
  function emit() {
    listeners.forEach(function (fn) {
      try { fn(); } catch (e) { console.warn('store: listener error', e); }
    });
  }

  window.FTH = {
    KEYS: KEYS,
    rupiah: rupiah,
    escapeHtml: escapeHtml,
    uid: uid,
    ART: ART,

    /* --- auth (demo saja, bukan autentikasi produksi) --- */
    login: function (username, password) {
      var u = String(username || '').trim();
      if (u === ADMIN_USER.username && String(password) === ADMIN_USER.password) {
        write(KEYS.session, { user: ADMIN_USER.name, handle: ADMIN_USER.handle, at: Date.now() });
        return true;
      }
      return false;
    },
    logout: function () {
      localStorage.removeItem(KEYS.session);
    },
    session: function () {
      return read(KEYS.session, null);
    },

    /* --- products --- */
    getProducts: function () {
      var p = read(KEYS.products, []);
      return Array.isArray(p) ? p.slice() : [];
    },
    getProduct: function (id) {
      return this.getProducts().find(function (p) { return p.id === id; }) || null;
    },
    saveProduct: function (data) {
      var list = this.getProducts();
      if (data.id) {
        var i = list.findIndex(function (p) { return p.id === data.id; });
        if (i >= 0) { list[i] = data; } else { list.push(data); }
      } else {
        data.id = uid();
        list.unshift(data);
      }
      write(KEYS.products, list);
      emit();
      return data;
    },
    deleteProduct: function (id) {
      var list = this.getProducts().filter(function (p) { return p.id !== id; });
      write(KEYS.products, list);
      emit();
    },

    /* --- articles --- */
    getArticles: function () {
      var a = read(KEYS.articles, []);
      return Array.isArray(a) ? a.slice() : [];
    },
    saveArticle: function (data) {
      var list = this.getArticles();
      if (data.id) {
        var i = list.findIndex(function (a2) { return a2.id === data.id; });
        if (i >= 0) { list[i] = data; } else { list.push(data); }
      } else {
        data.id = uid();
        list.unshift(data);
      }
      write(KEYS.articles, list);
      emit();
      return data;
    },
    deleteArticle: function (id) {
      var list = this.getArticles().filter(function (a) { return a.id !== id; });
      write(KEYS.articles, list);
      emit();
    },

    /* --- orders (pesanan demo dari landing) --- */
    getOrders: function () {
      var o = read(KEYS.orders, []);
      return Array.isArray(o) ? o.slice() : [];
    },
    saveOrder: function (data) {
      var list = this.getOrders();
      data.id = uid();
      list.unshift(data);
      write(KEYS.orders, list);
      emit();
      return data;
    },
    deleteOrder: function (id) {
      var list = this.getOrders().filter(function (o) { return o.id !== id; });
      write(KEYS.orders, list);
      emit();
    },

    /* --- stats --- */
    stats: function () {
      var p = this.getProducts();
      var totalValue = p.reduce(function (s, x) { return s + (Number(x.price) || 0) * (Number(x.stock) || 0); }, 0);
      return {
        totalValue: totalValue,
        productCount: p.length,
        articleCount: this.getArticles().length,
        orderCount: this.getOrders().length
      };
    },

    /* --- reset demo --- */
    resetDemo: function () {
      write(KEYS.products, SEED_PRODUCTS);
      write(KEYS.articles, SEED_ARTICLES);
      localStorage.removeItem(KEYS.orders);
      write(KEYS.seeded, true);
      emit();
    },

    /* --- subscribe to changes (antar tab / halaman) --- */
    onChange: function (fn) {
      listeners.push(fn);
      if (typeof fn === 'function') {
        window.addEventListener('storage', function () { fn(); });
      }
      return fn;
    }
  };
})();
