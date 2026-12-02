/* =====================================================================
   WargaHub — app.js: shell (sidebar, header chip, profil, bottom nav, aksi cepat),
   boot 1 panggilan, F5 tanpa menunggu, login Google/darurat/demo, daftar warga baru,
   polling adaptif, tema gelap, PWA.
   ===================================================================== */
var Shell = {
  gambar: function () {
    var b = Sesi.boot, me = b.me, st = b.setelan || {}, menu = b.menu, utama = menu.filter(function (m) { return !m.bawah; }), bawah = menu.filter(function (m) { return m.bawah; });
    var sub = me.role === 'PENGURUS_RW' || me.role === 'SUPER_ADMIN' ? 'RW ' + st.NAMA_RW + ' ' + st.NAMA_WILAYAH + ' (' + (b.daftarRT || []).length + ' RT)' : 'RT ' + me.rt + ' / RW ' + st.NAMA_RW + ' ' + st.NAMA_WILAYAH;
    var navHP = utama.filter(function (m) { return m.id !== 'audit' && m.id !== 'wa'; }).slice(0, 4);
    $('#app').innerHTML = '<div class="rangka"><div class="panel">' +
      '<header class="kepala"><a class="merek" href="#/dashboard" aria-label="WargaHub beranda"><span class="logo">' + ic('home', 'lg') + '</span><span><b>WargaHub</b><span>' + esc(sub) + '</span></span></a>' +
      '<div class="chips" id="chip-kepala"></div>' +
      '<button class="profil" id="btn-profil" aria-label="Menu profil"><span><b>' + esc(me.nama) + '</b><span>' + esc(me.peran + (me.rt ? ' ' + me.rt : '')) + '</span></span>' + ava(me.nama) + '</button></header>' +
      '<nav class="sisi" aria-label="Menu utama">' + utama.map(Shell.itemSisi).join('') + '<div class="spasi"></div>' + bawah.map(Shell.itemSisi).join('') + '</nav>' +
      '<main id="isi" tabindex="-1"></main></div></div>' +
      '<nav class="navbawah" aria-label="Navigasi bawah">' + navHP.map(function (m) { return '<a href="#/' + m.id + '" data-menu="' + m.id + '">' + ic(m.ikon) + '<span>' + esc(m.id === 'dashboard' ? 'Beranda' : m.label.split(' ')[0]) + '</span><span class="lencana-angka" data-badge="' + m.id + '" hidden></span></a>'; }).join('') +
      '<a href="#" id="nav-lain">' + ic('menu') + '<span>Lainnya</span></a></nav>' + Shell.aksiCepat(me);
    Shell.chip(b.chip); Shell.badge(b.badge);
    $('#btn-profil').onclick = Shell.menuProfil; $('#nav-lain').onclick = function (e) { e.preventDefault(); Shell.menuLain(); };
  },
  itemSisi: function (m) { return '<a href="#/' + m.id + '" data-menu="' + m.id + '" aria-label="' + esc(m.label) + '">' + ic(m.ikon) + '<span class="tip">' + esc(m.label) + '</span><span class="lencana-angka" data-badge="' + m.id + '" hidden></span></a>'; },
  aksiCepat: function (me) {
    var a = { KETUA_RT: [['surat?status=Diproses', 'check', 'Setujui Surat'], ['info?baru=1', 'megaphone', 'Buat Pengumuman'], ['warga?verifikasi=Menunggu', 'users', 'Verifikasi Warga']],
      SEKRETARIS: [['surat?status=Diajukan', 'doc', 'Proses Surat'], ['warga?baru=1', 'plus', 'Tambah Warga'], ['info?baru=1', 'megaphone', 'Buat Pengumuman']],
      BENDAHARA: [['iuran?tab=tagihan&status=Menunggu', 'check', 'Verifikasi Bukti'], ['iuran?tab=kas&baru=1', 'cash', 'Catat Kas'], ['iuran?tab=laporan', 'chart', 'Laporan Kas']],
      PENGURUS_RW: [['rekap', 'chart', 'Rekap RT'], ['info?baru=1', 'megaphone', 'Pengumuman RW']],
      SUPER_ADMIN: [['pengaturan?tab=pengguna', 'users', 'Pengguna'], ['pengaturan?tab=ai', 'sparkle', 'Penyedia AI'], ['wa', 'chat', 'WA & CRM']] }[me.role];
    if (!a) return '';
    return '<div class="aksi-cepat" role="toolbar" aria-label="Aksi cepat"><span>Aksi Cepat ' + esc(me.rt ? 'RT ' + me.rt : 'RW') + '</span>' + a.map(function (x) { return '<a href="#/' + x[0] + '">' + ic(x[1], 'sm') + esc(x[2]) + '</a>'; }).join('') + '</div>';
  },
  chip: function (chip) {
    var el = $('#chip-kepala'); if (!el) return;
    el.innerHTML = (chip || []).map(function (c) {
      return '<span class="chip-h ' + (c.nada || '') + '">' + (c.avatar ? '<span class="ava-tumpuk">' + c.avatar.map(function (n) { return ava(n, 'sm'); }).join('') + '</span>' : '<span class="titik">' + ic(c.ikon, 'sm') + '</span>') +
        c.teks.replace(/^(\d+( dari \d+)?)/, '<b class="angka">$1</b>') + '</span>';
    }).join('') + '<span class="chip-h bahaya" id="chip-putus" hidden><span class="titik">' + ic('alert', 'sm') + '</span>Offline</span>';
  },
  badge: function (b) { $$('[data-badge]').forEach(function (el) { var n = (b || {})[el.dataset.badge] || 0; el.hidden = !n; el.textContent = n > 99 ? '99+' : n; }); },
  tandaiMenu: function (id) { $$('[data-menu]').forEach(function (a) { a.classList.toggle('aktif', a.dataset.menu === id); if (a.dataset.menu === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); },
  jaringan: function (ok) { var c = $('#chip-putus'); if (c) c.hidden = ok; },
  menuProfil: function () {
    var me = Sesi.me, gelap = document.documentElement.dataset.tema === 'gelap';
    var l = UI.laci({ judul: 'Akun', isi: '<div class="baris">' + ava(me.nama, 'lg') + '<div><h3>' + esc(me.nama) + '</h3><div class="redup">' + esc(me.peran + (me.rt ? ' RT ' + me.rt : '')) + '</div><div class="kecil redup">' + esc(me.email) + '</div></div></div>' +
      '<div class="daftar">' +
      '<a class="item" href="#/profil" data-tutup>' + ic('user') + '<span class="teks"><b>Profil & PIN tanda tangan</b><span>Nama, nomor WA, PIN persetujuan surat</span></span>' + ic('chev-r', 'sm') + '</a>' +
      '<label class="item"><span>' + ic('moon') + '</span><span class="teks"><b>Mode gelap</b><span>Nyaman di malam hari</span></span><span class="saklar"><input type="checkbox" id="sk-tema" ' + (gelap ? 'checked' : '') + '><span></span></span></label>' +
      (App.promptPasang ? '<button class="item" id="btn-pasang" style="border:0;text-align:left;width:100%">' + ic('install') + '<span class="teks"><b>Pasang di layar utama</b><span>Buka WargaHub seperti aplikasi</span></span></button>' : '') +
      '<button class="item" id="btn-keluar" style="border:0;text-align:left;width:100%">' + ic('logout') + '<span class="teks"><b>Keluar</b><span>Akhiri sesi di perangkat ini</span></span></button></div>' +
      '<div class="kecil redup">WargaHub v' + esc(Sesi.boot.versi) + (CFG.USE_MOCK ? ' · mode demo (data contoh di browser)' : ' · server ' + esc(API.versiServer || '')) + '</div>' });
    $('#sk-tema', l.el).onchange = function (e) { App.tema(e.target.checked ? 'gelap' : 'terang'); };
    $('#btn-keluar', l.el).onclick = function () { l.tutup(); App.keluar(); };
    var bp = $('#btn-pasang', l.el); if (bp) bp.onclick = function () { l.tutup(); App.pasangPWA(); };
  },
  menuLain: function () {
    var l = UI.laci({ judul: 'Menu', isi: '<div class="daftar">' + Sesi.boot.menu.map(function (m) {
      return '<a class="item" href="#/' + m.id + '" data-tutup>' + ic(m.ikon) + '<span class="teks"><b>' + esc(m.label) + '</b></span><span class="lencana-angka" style="position:static" data-badge="' + m.id + '" hidden></span>' + ic('chev-r', 'sm') + '</a>';
    }).join('') + '</div><button class="btn lebar" id="ml-akun">' + ic('user') + 'Akun & keluar</button>' });
    Shell.badge(Sesi.boot.badge);
    $('#ml-akun', l.el).onclick = function () { l.tutup(); Shell.menuProfil(); };
  }
};

var App = {
  promptPasang: null,
  mulai: function () {
    App.tema(localStorage.getItem('wh_tema') || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang'), true);
    var siap = CFG.USE_MOCK ? App.muatDemo() : Promise.resolve();
    siap.then(function () {
      window.addEventListener('hashchange', function () { if (Router.urai().id === 'v') return App.verifikasiPublik(); if (Sesi.boot) Router.tampilkan(); });
      if (Router.urai().id === 'v') return App.verifikasiPublik();
      Sesi.muat();
      if (Sesi.punya()) {
        var lama = Sesi.bootTersimpan();
        if (lama) {                                                     // F5: 0 menunggu — gambar dari boot tersimpan + cache SWR
          Sesi.terapkanBoot(lama); Data.pulihkanSesi(); Shell.gambar(); Router.tampilkan();
          API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
            if (hashData(b) !== hashData(lama)) { Sesi.terapkanBoot(b); Shell.gambar(); Router.tampilkan(true); }
          }).catch(function (e) { if (e.code === 'AUTH_REQUIRED') Sesi.berakhir(e.message); });
        } else { $('#app').innerHTML = '<div class="rangka"><div class="panel"><div></div><main id="isi">' + Router.kerangka('dashboard') + '</main></div></div>'; App.muatBoot(); }
      } else App.layarMasuk();
      App.polling(); App.pwa();
    });
  },
  muatDemo: function () {
    var muat = function (src) { return new Promise(function (ok, gagal) { var s = document.createElement('script'); s.src = src + '?v=' + (CFG.VERSI || '1'); s.onload = ok; s.onerror = gagal; document.head.appendChild(s); }); };
    return muat('js/demo/qrcode.js').then(function () { return muat('js/demo/logika.js'); }).then(function () { return muat('js/demo/demo.js'); }).then(function () { return Demo.siapkan(); });
  },
  muatBoot: function () {
    return API.panggil('auth.boot', {}).then(function (b) { Sesi.terapkanBoot(b); App.setelahBoot(); })
      .catch(function (e) { if (e.code === 'AUTH_REQUIRED') return Sesi.berakhir(e.message); App.layarMasuk(e.message); });
  },
  setelahBoot: function () {
    Shell.gambar(); Router.tampilkan();
    var menu = Sesi.boot.menu.slice(0, 5);
    Data.prefetch(menu.reduce(function (a, m) { var d = Halaman[m.id]; return d && d.muat ? a.concat(d.muat({})) : a; }, []));
  },
  /* ------------------------------ layar masuk ------------------------------ */
  layarMasuk: function (pesan, jenis) {
    API.hangatkan('masuk');
    $('#app').innerHTML = '<div class="layar-masuk"><div class="kartu-masuk"><div class="ilus"><img src="img/login-ilustrasi.webp" alt="Ilustrasi warga di lingkungan perumahan" width="900" height="502"></div>' +
      '<div class="form-masuk" id="form-masuk"><div class="baris"><span class="merek"><span class="logo">' + ic('home', 'lg') + '</span></span><span class="judul-app">WargaHub</span></div>' +
      '<p class="redup2">Administrasi RT/RW lebih rapi, transparan, dan dekat dengan warga.</p>' +
      (pesan ? '<div class="catatan ' + (jenis || 'waspada') + '">' + ic(jenis === 'ok' ? 'check-circle' : 'alert') + '<span>' + esc(pesan) + '</span></div>' : '') +
      '<div id="gis"><button class="tombol-google" id="btn-google">' + App.logoG() + 'Masuk dengan Google</button></div>' +
      (CFG.USE_MOCK ? '<div class="pemisah">Mode demo · coba sebagai</div><div class="peran-demo">' + [['WARGA', 'user', 'Warga'], ['KETUA_RT', 'check', 'Ketua RT'], ['SEKRETARIS', 'doc', 'Sekretaris'], ['BENDAHARA', 'wallet', 'Bendahara'], ['PENGURUS_RW', 'chart', 'Pengurus RW'], ['SUPER_ADMIN', 'gear', 'Super Admin']].map(function (x) {
        return '<button data-peran="' + x[0] + '">' + ic(x[1]) + esc(x[2]) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="pemisah">atau</div><div class="baris antara"><button class="btn teks" id="btn-daftar">' + ic('plus', 'sm') + 'Daftar sebagai warga baru</button><button class="btn teks" id="btn-darurat">' + ic('key', 'sm') + 'Akses darurat</button></div>' +
      '<p class="kecil redup tengah" id="info-wilayah"></p></div></div></div>';
    $$('[data-peran]').forEach(function (b) { b.onclick = function () { UI.sibuk(b, App.masuk('auth.demo', { role: b.dataset.peran })).catch(UI.galat); }; });
    $('#btn-darurat').onclick = App.formDarurat;
    $('#btn-daftar').onclick = function () { App.mintaGoogle(true); };
    $('#btn-google').onclick = function () { App.mintaGoogle(false); };
    Q('auth.config', {}, { ttl: 300000 }).then(function (c) {
      App.konfigurasi = c; $('#info-wilayah') && ($('#info-wilayah').textContent = 'RW ' + c.rw + ' ' + c.wilayah + ' · RT ' + c.daftarRT.join(', '));
      if (c.googleClientId && !CFG.USE_MOCK) App.pasangGIS(c.googleClientId);
    }).catch(function (e) { var f = $('#form-masuk'); if (f) f.insertAdjacentHTML('afterbegin', '<div class="catatan bahaya">' + ic('alert') + '<span>' + esc(e.message) + '</span></div>'); });
  },
  logoG: function () { return '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.1.8-4.6l-7.9-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>'; },
  pasangGIS: function (cid) {
    var mulai = function () {
      google.accounts.id.initialize({ client_id: cid, callback: function (r) { App.saatGoogle(r.credential); }, auto_select: false, ux_mode: 'popup' });
      var wad = $('#gis'); if (!wad) return; wad.innerHTML = '';
      google.accounts.id.renderButton(wad, { theme: 'outline', size: 'large', shape: 'rectangular', text: 'signin_with', locale: 'id', width: Math.min(360, wad.clientWidth || 320) });
    };
    if (window.google && google.accounts) return mulai();
    var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = mulai; document.head.appendChild(s);
  },
  mintaGoogle: function (daftar) {
    App.modeDaftar = daftar;
    if (CFG.USE_MOCK) {
      return UI.tanya(daftar ? 'Daftar warga baru (demo)' : 'Masuk dengan Google (demo)', 'Email akun Google', { tipe: 'email', contoh: daftar ? 'nama.anda@gmail.com' : 'budi.santoso55@contoh.id', ok: 'Lanjut',
        bantu: daftar ? 'Mode demo meniru login Google.' : 'Mode demo: email warga contoh atau email baru untuk mencoba pendaftaran.' }).then(function (em) { if (em) App.saatGoogle('demo:' + em.toLowerCase()); });
    }
    if (!App.konfigurasi || !App.konfigurasi.googleClientId) return UI.toast('Login Google belum dikonfigurasi admin. Gunakan akses darurat lalu isi Client ID di Pengaturan → Keamanan.', 'waspada');
    if (window.google && google.accounts) google.accounts.id.prompt();
  },
  saatGoogle: function (idToken) {
    App.masuk('auth.google', { idToken: idToken }).catch(function (e) {
      if (e.code === 'BELUM_TERDAFTAR') return App.formDaftar(idToken, e.fields || {});
      App.layarMasuk(e.message, e.code === 'MENUNGGU_VERIFIKASI' ? 'waspada' : 'bahaya');
    });
  },
  masuk: function (aksi, payload) {
    Data.hapusSemua();
    return T(aksi, payload, { lengkap: true, sesudah: [['auth.boot', {}], ['dash.data', {}]] }).then(function (res) {
      Sesi.simpan(res.data.token, res.data.me);
      var boot = res.sesudah && res.sesudah[0];
      if (!boot || !boot.ok) return App.muatBoot();                       // cadangan: server tanpa _sesudah
      Sesi.terapkanBoot(boot.data);
      history.replaceState(null, '', '#/dashboard'); App.setelahBoot();
      UI.toast('Selamat datang, ' + res.data.me.nama.split(' ')[0] + '!', 'ok');
    });
  },
  formDarurat: function () {
    UI.modal('Akses darurat', '<div class="form"><div class="catatan waspada">' + ic('key') + '<span>Hanya untuk Super Admin saat login Google belum dikonfigurasi atau bermasalah.</span></div>' +
      UI.medan('u', 'Nama pengguna', { nilai: 'darurat', attr: ' autocomplete="username"' }) + UI.medan('p', 'Kata sandi', { tipe: 'password', attr: ' autocomplete="current-password"' }) + '</div>',
      [{ teks: 'Batal', nilai: null }, { teks: 'Masuk', kelas: 'utama', nilai: function (l) { return { username: l.querySelector('[name=u]').value.trim(), password: l.querySelector('[name=p]').value }; } }]).then(function (v) {
      if (v) App.masuk('auth.darurat', v).catch(function (e) { App.layarMasuk(e.message, 'bahaya'); });
    });
  },
  formDaftar: function (idToken, info) {
    var rts = (App.konfigurasi && App.konfigurasi.daftarRT) || ['01', '02', '03', '04'];
    var l = UI.laci({ judul: 'Daftar warga baru', isi: '<div class="catatan">' + ic('info') + '<span>Email <b>' + esc(info.email || '') + '</b> belum terdaftar. Isi data Kartu Keluarga Anda. Pengurus RT akan memverifikasi sebelum akun aktif.</span></div>' +
      '<form class="form" id="f-daftar">' + UI.medan('rt', 'RT', { tipe: 'select', opsi: rts.map(function (r) { return [r, 'RT ' + r]; }), wajib: true }) +
      UI.medan('no_kk', 'Nomor KK', { mono: true, mode: 'numeric', maks: 16, wajib: true, contoh: '16 digit angka' }) + UI.medan('kepala_keluarga', 'Nama kepala keluarga', { nilai: info.nama || '', wajib: true }) +
      UI.medan('nik', 'NIK kepala keluarga', { mono: true, mode: 'numeric', maks: 16, wajib: true }) +
      '<div class="grid-2">' + UI.medan('jenis_kelamin', 'Jenis kelamin', { tipe: 'select', opsi: ['Laki-laki', 'Perempuan'] }) + UI.medan('tanggal_lahir', 'Tanggal lahir', { tipe: 'date' }) + '</div>' +
      UI.medan('tempat_lahir', 'Tempat lahir') + UI.medan('alamat', 'Alamat (jalan)', { contoh: 'Jl. Melati' }) + '<div class="grid-2">' + UI.medan('blok_nomor', 'Blok / nomor rumah', { contoh: 'Blok C-12' }) +
      UI.medan('status_hunian', 'Status hunian', { tipe: 'select', opsi: [['tetap', 'Tetap'], ['kontrak', 'Kontrak'], ['kost', 'Kost'], ['pendatang', 'Pendatang']] }) + '</div>' +
      UI.medan('no_wa', 'Nomor WhatsApp', { tipe: 'tel', mode: 'tel', contoh: '0812xxxxxxx', wajib: true, bantu: 'Untuk pemberitahuan status surat & iuran.' }) + '</form>',
      kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" id="kirim-daftar">' + ic('send') + 'Kirim pendaftaran</button>' });
    $('#kirim-daftar', l.el).onclick = function (e) {
      var d = UI.formData($('#f-daftar', l.el));
      UI.sibuk(e.currentTarget, T('auth.daftar', { idToken: idToken, data: d }, { tanpaEpoch: true })).then(function (r) { l.tutup(); App.layarMasuk(r.pesan, 'ok'); }, UI.galat);
    };
  },
  keluar: function () { Sesi.hapus(); if (window.google && google.accounts) try { google.accounts.id.disableAutoSelect(); } catch (e) { } App.layarMasuk('Anda sudah keluar.', 'ok'); },
  tema: function (t, awal) { document.documentElement.dataset.tema = t; try { localStorage.setItem('wh_tema', t); } catch (e) { } var m = $('meta[name=theme-color]'); if (m) m.content = t === 'gelap' ? '#141917' : '#28796A'; if (!awal && Sesi.boot) Router.segarkanDiam(); },
  /* polling adaptif: 60 dtk saat aktif, 180 dtk saat diam > 2 mnt, hanya bila tab terlihat */
  polling: function () {
    var aktifTerakhir = Date.now(), terakhir = Date.now();
    ['click', 'keydown', 'touchstart', 'scroll'].forEach(function (ev) { document.addEventListener(ev, function () { aktifTerakhir = Date.now(); }, { passive: true }); });
    setInterval(function () {
      if (!Sesi.boot || document.hidden || API.putus) return;
      var jeda = Date.now() - aktifTerakhir > 120000 ? 180000 : 60000;
      if (Date.now() - terakhir < jeda) return; terakhir = Date.now();
      API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
        if (hashData(b.badge) !== hashData(Sesi.boot.badge) || hashData(b.chip) !== hashData(Sesi.boot.chip)) { Sesi.terapkanBoot(b); Shell.badge(b.badge); Shell.chip(b.chip); }
      }).catch(function () { });
    }, 15000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && Sesi.boot) terakhir = 0; });
  },
  pwa: function () {
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(function () { });
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); App.promptPasang = e; });
  },
  pasangPWA: function () {
    if (App.promptPasang) { App.promptPasang.prompt(); App.promptPasang.userChoice.then(function () { App.promptPasang = null; }); return; }
    UI.modal('Pasang WargaHub di HP', '<div class="tumpuk"><div><b>Android (Chrome)</b><p class="redup2">Menu ⋮ → <b>Instal aplikasi</b> / <b>Tambahkan ke layar utama</b>.</p></div><div><b>iPhone (Safari)</b><p class="redup2">Tombol Bagikan ⬆ → <b>Tambahkan ke Layar Utama</b>.</p></div></div>', [{ teks: 'Mengerti', kelas: 'utama' }]);
  },
  /* halaman verifikasi publik (tanpa login): #/v/KODE — FR-13 */
  verifikasiPublik: function () {
    var kode = Router.urai().sub;
    $('#app').innerHTML = '<div class="layar-masuk"><div class="verif tumpuk" style="width:100%"><div class="baris"><span class="merek"><span class="logo">' + ic('qr', 'lg') + '</span><span><b>Verifikasi Surat</b><span>WargaHub · keaslian dokumen</span></span></span></div>' +
      '<div class="kartu" id="hasil-verif">' + (kode ? '<div class="sk" style="height:220px"></div>' : '') + '</div>' +
      '<form class="kartu form" id="f-verif"><div class="medan"><label for="in-kode">Kode verifikasi pada surat</label><input id="in-kode" class="mono" value="' + esc(kode) + '" placeholder="ABCDEF1234-xxxxxx" autocomplete="off"></div><button class="btn utama">' + ic('search') + 'Periksa keaslian</button>' +
      '<div class="medan"><label for="in-pdf">Cocokkan berkas PDF (opsional)</label><input id="in-pdf" type="file" accept="application/pdf"><div class="bantu">Hash SHA-256 dihitung di perangkat Anda — berkas tidak diunggah.</div></div><div id="hasil-hash"></div></form>' +
      '<a class="btn teks" href="#/dashboard" onclick="location.hash=\'#/dashboard\';location.reload()">' + ic('chev-l', 'sm') + 'Ke aplikasi WargaHub</a></div></div>';
    var data = null;
    var cek = function (k) {
      if (!k) return;
      Q('verif.cek', { kode: k }, { ttl: 0 }).then(function (r) {
        data = r;
        aman($('#hasil-verif')).innerHTML = r.sah ? '<div class="tumpuk"><div class="catatan ok">' + ic('check-circle', 'lg') + '<span><b>DOKUMEN SAH</b><br>Tercatat di WargaHub dan ditandatangani elektronik.</span></div>' +
          '<div class="tumpuk rapat">' + [['Nomor', '<span class="mono">' + esc(r.nomor_surat) + '</span>'], ['Jenis', esc(r.jenis_surat)], ['Atas nama', esc(r.nama_pemohon)], ['Tanggal', esc(r.tanggal_setuju)],
            ['Penanda tangan', esc(r.disetujui_oleh) + ' — ' + esc(r.jabatan)], ['Metode', esc(r.metode_ttd)], ['Wilayah', esc(r.wilayah)], ['Status', lencana(r.status)]].map(function (x) { return '<div class="baris antara item datar"><span class="redup">' + x[0] + '</span><span class="kanan">' + x[1] + '</span></div>'; }).join('') + '</div></div>'
          : '<div class="catatan bahaya">' + ic('x-circle', 'lg') + '<span><b>TIDAK TERVERIFIKASI</b><br>' + esc(r.pesan || ('Status dokumen: ' + r.status)) + '</span></div>';
      }, function (e) { aman($('#hasil-verif')).innerHTML = kosong(e.message, 'alert'); });
    };
    $('#f-verif').onsubmit = function (e) { e.preventDefault(); var k = $('#in-kode').value.trim(); history.replaceState(null, '', '#/v/' + k); cek(k); };
    $('#in-pdf').onchange = function (e) {
      var f = e.target.files[0]; if (!f || !crypto.subtle) return;
      f.arrayBuffer().then(function (buf) { return crypto.subtle.digest('SHA-256', buf); }).then(function (h) {
        var hex = Array.from(new Uint8Array(h)).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
        aman($('#hasil-hash')).innerHTML = !data || !data.hash_pdf ? '<div class="catatan">' + ic('info') + '<span>Periksa kode dulu, lalu pilih berkas.</span></div>' : hex === data.hash_pdf ?
          '<div class="catatan ok">' + ic('check-circle') + '<span>Berkas PDF identik dengan dokumen asli.</span></div>' : '<div class="catatan bahaya">' + ic('alert') + '<span>Berkas berbeda dari dokumen asli (mungkin telah diubah).</span></div>';
      });
    };
    if (kode) cek(kode); else aman($('#hasil-verif')).innerHTML = kosong('Masukkan kode yang tercetak di bawah QR surat.', 'qr');
  }
};
document.addEventListener('DOMContentLoaded', App.mulai);
