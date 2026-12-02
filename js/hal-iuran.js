/* WargaHub — hal-iuran.js: iuran & kas (FR-15 s/d FR-21) — warga & bendahara */
function bendahara() { return ['BENDAHARA', 'SUPER_ADMIN'].indexOf(Sesi.me.role) > -1; }
var WARNA_KAT = ['#3E9C8A', '#8FD19E', '#4F8FBF', '#F2C14E', '#C07A4A', '#8A6FB8', '#E86A5E', '#7A8C88'];
Router.daftar('iuran', {
  judul: 'Iuran & Kas', peran: ['WARGA', 'KETUA_RT', 'SEKRETARIS', 'BENDAHARA', 'SUPER_ADMIN'],
  muat: function (q) {
    if (Sesi.me && Sesi.me.role === 'WARGA') return [['iuran.tagihanSaya', {}], ['kas.laporan', {}]];
    var tab = q.tab || 'tagihan';
    if (tab === 'matriks') return [['iuran.matriks', { tahun: q.tahun || '' }]];
    if (tab === 'kas') return [['kas.list', { bulan: q.bulan || F.periodeIni(), jenis: q.jenis || '' }]];
    if (tab === 'laporan') return [['kas.laporan', { bulan: q.bulan || F.periodeIni() }], ['dash.grafik', { bulan: q.bulan || F.periodeIni() }]];
    if (tab === 'jenis') return [['iuran.jenis', {}]];
    return [['iuran.list', { periode: q.periode || '', status: q.status || '', cari: q.cari || '', halaman: q.halaman || '' }]];
  },
  render: function (ctx) {
    if (Sesi.me.role === 'WARGA') return iuranWarga(ctx);
    var tab = ctx.q.tab || 'tagihan', self = this;
    var tabs = [['tagihan', 'Tagihan', 'wallet'], ['matriks', 'Matriks Iuran', 'sheet'], ['kas', 'Buku Kas', 'cash'], ['laporan', 'Laporan', 'chart'], ['jenis', 'Jenis Iuran', 'tag']];
    var kepala = '<div class="kepala-hal"><div><h1>Iuran & Kas</h1><p>' + esc(Sesi.me.rt ? 'RT ' + Sesi.me.rt + ' · ' : '') + 'Transparan: setiap transaksi tercatat dan rekapnya bisa dilihat warga.</p></div><div class="aksi" id="aksi-iuran"></div></div>' +
      '<div class="tab-garis" role="tablist">' + tabs.map(function (t) { return '<button role="tab" data-tab="' + t[0] + '" class="' + (tab === t[0] ? 'aktif' : '') + '">' + ic(t[2], 'sm') + t[1] + '</button>'; }).join('') + '</div>';
    var x = self.muat(ctx.q);
    return Promise.all(x.map(function (m) { return Q(m[0], m[1]); })).then(function (h) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = kepala + '<div id="isi-tab"></div>';
      var w = $('#isi-tab', ctx.el), aksi = $('#aksi-iuran', ctx.el);
      ({ tagihan: tabTagihan, matriks: tabMatriks, kas: tabKas, laporan: tabLaporan, jenis: tabJenis })[tab](ctx, w, aksi, h);
      ctx.on('click', '[data-tab]', function (e, b) { Router.setQ({ tab: b.dataset.tab, status: '', halaman: '', cari: '' }); });
      if (ctx.q.baru && tab === 'kas' && bendahara()) { Router.setQ({ baru: '' }); formKas(null); }
    });
  }
});

function iuranWarga(ctx) {
  return Promise.all([Q('iuran.tagihanSaya', {}), Q('kas.laporan', {})]).then(function (h) {
    if (ctx.basi()) return;
    var d = h[0], lap = h[1], belum = d.tagihan.filter(function (t) { return t.status_bayar !== 'Lunas' && t.status_bukti !== 'Menunggu'; });
    var perPeriode = {}; d.tagihan.forEach(function (t) { (perPeriode[t.periode] = perPeriode[t.periode] || []).push(t); });
    ctx.el.innerHTML = '<div class="kepala-hal"><div><h1>Iuran Saya</h1><p>Pilih tagihan, transfer, lalu unggah foto bukti. Bendahara akan memverifikasi.</p></div></div>' +
      '<div class="dua-kolom"><div class="kolom"><div class="grid-3 tetap3">' + [['Belum dibayar', F.rp(d.totalBelum), d.totalBelum ? 'turun' : 'naik'], ['Tagihan terbuka', d.jumlahBelum, ''], ['Menunggu verifikasi', d.menungguVerifikasi, '']].map(function (x) { return '<div class="kartu pad-s kpi"><span class="label-kecil">' + x[0] + '</span><span class="nilai angka ' + x[2] + '" style="font-size:20px">' + x[1] + '</span></div>'; }).join('') + '</div>' +
      '<div class="kartu p0"><div class="alat-tabel"><b class="tumbuh">Tagihan</b><button class="btn utama" id="btn-bayar" ' + (belum.length ? '' : 'disabled') + '>' + ic('upload') + 'Bayar / Unggah Bukti</button></div>' +
      Object.keys(perPeriode).sort().reverse().map(function (p) {
        return '<div style="padding:0 16px 8px"><div class="label-kecil" style="padding:8px 0">' + esc(F.periode(p)) + '</div>' + perPeriode[p].map(function (t) {
          var bisa = t.status_bayar !== 'Lunas' && t.status_bukti !== 'Menunggu';
          return '<label class="item datar">' + (bisa ? '<input type="checkbox" class="pilih-t" value="' + esc(t.id) + '" data-n="' + (t.nominal - t.jumlah_dibayar) + '" style="width:20px;height:20px;accent-color:var(--utama)" aria-label="Pilih ' + esc(t.nama_jenis) + '">' : '<span style="width:20px"></span>') +
            '<span class="teks"><b>' + esc(t.nama_jenis) + '</b><span>' + (t.status_bukti === 'Ditolak' ? 'Bukti ditolak: ' + esc(t.catatan) : t.tanggal_bayar ? 'Dibayar ' + F.tgl(t.tanggal_bayar) : 'Jatuh tempo 10 ' + esc(F.periode(p))) + '</span></span><b class="angka">' + F.rp(t.nominal) + '</b>' +
            (t.status_bukti === 'Menunggu' ? lencana('Menunggu', 'Diverifikasi') : lencana(t.status_bayar === 'Belum' ? 'Belum' : t.status_bayar)) + '</label>';
        }).join('') + '</div>';
      }).join('') + (d.tagihan.length ? '' : kosong('Belum ada tagihan.', 'wallet')) + '</div></div>' +
      '<div class="kolom kolom-kanan">' + kartuRekapKas(lap) + '</div></div>';
    ctx.nanti(function () { gambarDonat(ctx.el, lap); });
    $('#btn-bayar', ctx.el).onclick = function () {
      var dipilih = $$('.pilih-t:checked', ctx.el); if (!dipilih.length) { $$('.pilih-t', ctx.el).slice(0, 1).forEach(function (c) { c.checked = true; }); dipilih = $$('.pilih-t:checked', ctx.el); }
      formBayar(dipilih.map(function (c) { return c.value; }), dipilih.reduce(function (a, c) { return a + +c.dataset.n; }, 0));
    };
  });
}
function kartuRekapKas(lap) {
  return '<div class="kartu tumpuk"><div><h3>Rekap Kas RT</h3><p class="kecil redup2">' + esc(lap.namaBulan) + ' · transparan untuk warga</p></div>' +
    '<div class="donat-wrap"><div id="donat-kas"></div><div class="tumpuk rapat">' + [['Saldo awal', lap.saldoAwal, ''], ['Pemasukan', lap.pemasukan, 'naik'], ['Pengeluaran', lap.pengeluaran, 'turun'], ['Saldo akhir', lap.saldoAkhir, 'tebal']].map(function (x) {
      return '<div class="baris antara"><span class="kecil redup2">' + x[0] + '</span><span class="angka ' + x[2] + '">' + F.rp(x[1]) + '</span></div>'; }).join('') + '</div></div>' +
    '<div class="tumpuk rapat">' + lap.kategori.slice(0, 8).map(function (k, i) { return '<div class="baris antara kecil"><span class="baris rapat"><i style="width:10px;height:10px;border-radius:50%;display:inline-block;background:' + WARNA_KAT[i % 8] + '"></i>' + esc(k.kategori) + '</span><span class="angka ' + (k.jenis === 'Masuk' ? 'naik' : 'turun') + '">' + (k.jenis === 'Masuk' ? '+' : '−') + F.rpPendek(k.nominal) + '</span></div>'; }).join('') + '</div></div>';
}
function gambarDonat(root, lap) {
  var el = $('#donat-kas', root); if (!el) return;
  Grafik.donat(el, lap.kategori.slice(0, 8).map(function (k, i) { return { label: k.kategori, nilai: k.nominal, warna: WARNA_KAT[i % 8] }; }), [F.rpPendek(lap.saldoAkhir), 'saldo']);
}
function formBayar(ids, total) {
  var foto = null;
  var l = UI.laci({ judul: 'Bayar iuran', isi: '<div class="kartu pad-s utama tumpuk rapat"><span class="kecil">Total yang dibayar</span><span class="kpi"><span class="nilai angka">' + F.rp(total) + '</span></span><span class="kecil">' + ids.length + ' tagihan</span></div>' +
    '<div class="catatan">' + ic('info') + '<span>Transfer ke rekening kas RT sesuai informasi bendahara, atau bayar tunai ke bendahara lalu foto kuitansinya.</span></div>' +
    '<label class="unggah" for="in-bukti">' + ic('camera', 'lg') + '<span id="nm-bukti">Ambil foto / pilih bukti transfer</span><span class="kecil redup">JPG/PNG, dikompres otomatis ≤ 2 MB</span><img id="pv-bukti" hidden alt="Pratinjau bukti"></label><input type="file" accept="image/*" capture="environment" id="in-bukti" hidden>' +
    UI.medan('catatan', 'Catatan untuk bendahara (opsional)', { tipe: 'area', contoh: 'Mis. transfer dari rekening a.n. istri' }), kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" id="kirim-bayar" disabled>' + ic('send') + 'Kirim bukti</button>' });
  $('#in-bukti', l.el).onchange = function (e) { kompresFoto(e.target.files[0]).then(function (f) { foto = f; var pv = $('#pv-bukti', l.el); pv.src = f.pratinjau; pv.hidden = false; $('#nm-bukti', l.el).textContent = 'Foto siap (' + f.kb + ' KB)'; $('#kirim-bayar', l.el).disabled = false; }, UI.galat); };
  $('#kirim-bayar', l.el).onclick = function (e) { UI.sibuk(e.currentTarget, T('iuran.bayar', { ids: ids, bukti: { data: foto.data, mime: foto.mime }, catatan: $('[name=catatan]', l.el).value }, { lengkap: true })).then(function (r) { l.tutup(); UI.toast(r.pesan, 'ok'); Router.tampilkan(true); }, UI.galat); };
}

function tabTagihan(ctx, w, aksi, h) {
  var L = h[0], q = ctx.q, f = L.facet;
  if (bendahara()) aksi.innerHTML = '<button class="btn" id="gen">' + ic('refresh') + 'Buat tagihan bulan ini</button><button class="btn" data-x="xlsx">' + ic('sheet') + 'Excel</button><button class="btn" data-x="pdf">' + ic('pdf') + 'PDF</button>';
  else aksi.innerHTML = '<button class="btn" data-x="xlsx">' + ic('sheet') + 'Excel</button><button class="btn" data-x="pdf">' + ic('pdf') + 'PDF</button>';
  w.innerHTML = '<div class="kartu p0" style="margin-top:16px"><div class="alat-tabel"><label class="cari" style="min-width:200px">' + ic('search', 'sm') + '<input id="cari-t" placeholder="Cari nama / blok" value="' + esc(q.cari || '') + '"></label>' +
    '<input type="month" class="input" style="max-width:170px;min-height:40px" id="per-t" value="' + esc(q.periode || '') + '" aria-label="Periode"><div class="chips">' +
    [['', 'Semua', f.semua], ['Menunggu', 'Bukti menunggu', f.Menunggu], ['Belum', 'Belum', f.Belum], ['Sebagian', 'Sebagian', f.Sebagian], ['Lunas', 'Lunas', f.Lunas]].map(function (c) { return '<button class="chip ' + ((q.status || '') === c[0] ? 'aktif' : '') + '" data-st="' + c[0] + '">' + c[1] + ' <span class="n">' + (c[2] || 0) + '</span></button>'; }).join('') + '</div></div>' +
    (bendahara() ? '<div class="alat-tabel" id="massal" hidden style="background:var(--utama-lembut)"><b id="n-pilih"></b><button class="btn ok sm" data-massal="terima">' + ic('check', 'sm') + 'Terima bukti</button><button class="btn sm" data-massal="tunai">' + ic('cash', 'sm') + 'Catat tunai</button></div>' : '') +
    '<div class="tabel-wrap"><table class="tabel"><thead><tr>' + (bendahara() ? '<th style="width:36px"><input type="checkbox" id="pilih-semua" aria-label="Pilih semua"></th>' : '') + '<th>Kepala Keluarga</th><th class="sembunyi-hp">Iuran</th><th>Nominal</th><th>Status</th><th></th></tr></thead><tbody>' +
    (L.rows.length ? L.rows.map(function (t) {
      return '<tr>' + (bendahara() ? '<td>' + (t.status_bayar !== 'Lunas' ? '<input type="checkbox" class="pilih-t" value="' + esc(t.id) + '" aria-label="Pilih">' : '') + '</td>' : '') +
        '<td><div class="orang">' + ava(t.kepala_keluarga, 'sm') + '<div><b>' + esc(t.kepala_keluarga) + '</b><span>' + esc(t.blok_nomor + ' · ' + t.namaPeriode) + '</span></div></div></td><td class="sembunyi-hp">' + esc(t.nama_jenis) + '</td>' +
        '<td class="angka">' + F.rp(t.nominal) + (t.jumlah_dibayar && t.status_bayar !== 'Lunas' ? '<div class="kecil redup">dibayar ' + F.rp(t.jumlah_dibayar) + '</div>' : '') + '</td>' +
        '<td>' + (t.status_bukti === 'Menunggu' ? lencana('Menunggu', 'Bukti masuk') : lencana(t.status_bayar === 'Belum' ? 'Belum' : t.status_bayar)) + '</td>' +
        '<td class="kanan"><div class="baris rapat" style="justify-content:flex-end">' + (t.link_bukti ? '<button class="btn ikon sm" data-bukti="' + esc(t.id) + '" title="Lihat bukti" aria-label="Lihat bukti">' + ic('image', 'sm') + '</button>' : '') +
        (bendahara() && t.status_bukti === 'Menunggu' ? '<button class="btn ikon sm" data-ai="' + esc(t.id) + '" title="Baca bukti dengan AI" aria-label="Baca bukti dengan AI">' + ic('sparkle', 'sm') + '</button><button class="btn sm ok" data-v="' + esc(t.id) + '">Verifikasi</button>' : '') + '</div></td></tr>';
    }).join('') : '<tr><td colspan="6">' + kosong('Tidak ada tagihan pada filter ini.', 'wallet') + '</td></tr>') + '</tbody></table></div>' + pager(L, 'tagihan') + '</div>';
  var cari = debounce(function (v) { Router.setQ({ cari: v, halaman: '' }); }, 350);
  ctx.on('input', '#cari-t', function (e, el) { cari(el.value.trim()); });
  ctx.on('change', '#per-t', function (e, el) { Router.setQ({ periode: el.value, halaman: '' }); });
  ctx.on('click', '[data-st]', function (e, b) { Router.setQ({ status: b.dataset.st, halaman: '' }); });
  ctx.on('click', '[data-hal]', function (e, b) { Router.setQ({ halaman: b.dataset.hal }); });
  ctx.on('click', '[data-bukti]', function (e, b) { UI.lihatBerkas('tagihan', b.dataset.bukti, 'Bukti pembayaran'); });
  var pilih = function () { var n = $$('.pilih-t:checked', ctx.el).length, m = $('#massal', ctx.el); if (m) { m.hidden = !n; $('#n-pilih', ctx.el).textContent = n + ' dipilih'; } };
  ctx.on('change', '.pilih-t', pilih);
  ctx.on('change', '#pilih-semua', function (e, el) { $$('.pilih-t', ctx.el).forEach(function (c) { c.checked = el.checked; }); pilih(); });
  ctx.on('click', '[data-massal]', function (e, b) {
    var ids = $$('.pilih-t:checked', ctx.el).map(function (c) { return c.value; }), tunai = b.dataset.massal === 'tunai';
    UI.konfirmasi(tunai ? 'Catat pembayaran tunai' : 'Terima bukti pembayaran', ids.length + ' tagihan akan ditandai lunas dan dicatat sebagai kas masuk.', 'Ya, catat').then(function (ok) {
      if (ok) UI.sibuk(b, T(tunai ? 'iuran.catatTunai' : 'iuran.verifikasi', { ids: ids, keputusan: 'terima' }, { lengkap: true })).then(function (r) { UI.toast(r.pesan, 'ok'); Router.tampilkan(true); }, UI.galat);
    });
  });
  ctx.on('click', '[data-v]', function (e, b) { verifikasiTagihan(L.rows.filter(function (t) { return t.id === b.dataset.v; })[0]); });
  ctx.on('click', '[data-ai]', function (e, b) { verifikasiTagihan(L.rows.filter(function (t) { return t.id === b.dataset.ai; })[0], true); });
  var g = $('#gen', ctx.el); if (g) g.onclick = function () { UI.sibuk(g, T('iuran.generate', { periode: F.periodeIni() }, { lengkap: true })).then(function (r) { UI.toast(r.pesan, 'ok'); Router.tampilkan(true); }, UI.galat); };
  ctx.on('click', '[data-x]', function (e, b) {
    var rows = L.rows.map(function (t) { return { 'Kepala Keluarga': t.kepala_keluarga, Blok: t.blok_nomor, Periode: t.namaPeriode, Iuran: t.nama_jenis, Nominal: t.nominal, Dibayar: t.jumlah_dibayar, Status: t.status_bayar, 'Tgl Bayar': t.tanggal_bayar, Verifikator: t.diverifikasi_oleh }; });
    b.dataset.x === 'xlsx' ? Ekspor.xlsx(rows, 'Tagihan iuran') : Ekspor.pdf('Daftar Tagihan Iuran', rows, q.periode ? F.periode(q.periode) : 'Semua periode');
  });
}
function verifikasiTagihan(t, pakaiAI) {
  var l = UI.laci({ judul: 'Verifikasi pembayaran', isi: '<div class="baris">' + ava(t.kepala_keluarga) + '<div class="tumbuh"><b>' + esc(t.kepala_keluarga) + '</b><div class="kecil redup2">' + esc(t.nama_jenis + ' · ' + t.namaPeriode) + '</div></div><b class="angka">' + F.rp(t.nominal - t.jumlah_dibayar) + '</b></div>' +
    '<div id="pv" class="sk" style="height:260px"></div><div id="ai-bukti"></div>' + UI.medan('jumlah', 'Jumlah diterima (kosong = penuh)', { tipe: 'number', mode: 'numeric', contoh: String(t.nominal - t.jumlah_dibayar) }),
    kaki: '<button class="btn" id="ai-baca">' + ic('sparkle') + 'Baca dengan AI</button><span class="tumbuh"></span><button class="btn bahaya" id="tolak-b">' + ic('x') + 'Tolak</button><button class="btn utama" id="terima-b">' + ic('check') + 'Terima</button>' });
  Q('berkas.lihat', { ref: 'tagihan', id: t.id }, { ttl: 600000 }).then(function (b) { $('#pv', l.el).outerHTML = '<img src="data:' + b.mime + ';base64,' + b.data + '" alt="Bukti pembayaran" style="width:100%;border-radius:14px">'; }, function (e) { $('#pv', l.el).outerHTML = '<div class="catatan waspada">' + ic('image') + '<span>' + esc(e.message) + '</span></div>'; });
  var bacaAI = function (btn) {
    aman($('#ai-bukti', l.el)).innerHTML = '<div class="ai-kotak"><div class="kepala-ai">' + ic('sparkle') + 'Membaca bukti…</div></div>';
    UI.sibuk(btn, T('ai.bacaBukti', { id: t.id }, { tanpaEpoch: true })).then(function (r) {
      aman($('#ai-bukti', l.el)).innerHTML = '<div class="ai-kotak"><div class="kepala-ai">' + ic('sparkle') + 'Hasil baca AI · keyakinan ' + Math.round(r.keyakinan * 100) + '%</div><div class="grid-2 tetap2 kecil"><span>Nominal: <b class="angka">' + F.rp(r.nominal) + '</b></span><span>Tanggal: <b>' + esc(F.tgl(r.tanggal)) + '</b></span><span>Bank: <b>' + esc(r.bank || '-') + '</b></span><span>Penerima: <b>' + esc(r.penerima || '-') + '</b></span></div>' +
        (r.cocok ? '<div class="catatan ok">' + ic('check') + '<span>Nominal cukup untuk tagihan ini.</span></div>' : '<div class="catatan waspada">' + ic('alert') + '<span>Nominal kurang dari tagihan (' + F.rp(r.tagihan) + '). Periksa manual.</span></div>') + '<span class="kecil redup">Saran AI (' + esc(r.penyedia) + ') — keputusan tetap di bendahara.</span></div>';
      if (r.nominal && !r.cocok) $('[name=jumlah]', l.el).value = r.nominal;
    }, function (e) { aman($('#ai-bukti', l.el)).innerHTML = '<div class="catatan waspada">' + ic('sparkle') + '<span>' + esc(e.message) + '</span></div>'; });
  };
  $('#ai-baca', l.el).onclick = function (e) { bacaAI(e.currentTarget); }; if (pakaiAI) bacaAI($('#ai-baca', l.el));
  $('#terima-b', l.el).onclick = function (e) { simpanDanSegarkan(l, 'iuran.verifikasi', { ids: [t.id], keputusan: 'terima', jumlah: +$('[name=jumlah]', l.el).value || 0 }, e.currentTarget); };
  $('#tolak-b', l.el).onclick = function (e) { UI.tanya('Tolak bukti', 'Alasan (dikirim ke warga)', { area: true, ok: 'Tolak', bahaya: true }).then(function (c) { if (c) simpanDanSegarkan(l, 'iuran.verifikasi', { ids: [t.id], keputusan: 'tolak', catatan: c }, e.currentTarget); }); };
}
function tabMatriks(ctx, w, aksi, h) {
  var M = h[0], th = +M.tahun;
  aksi.innerHTML = '<div class="seg"><button data-th="' + (th - 1) + '">' + ic('chev-l', 'sm') + '</button><button class="aktif">' + th + '</button><button data-th="' + (th + 1) + '">' + ic('chev-r', 'sm') + '</button></div><button class="btn" data-x>' + ic('sheet') + 'Excel</button>';
  w.innerHTML = '<div class="kartu p0" style="margin-top:16px"><div class="alat-tabel"><div class="legenda-matriks">' + [['var(--ok)', 'Lunas'], ['var(--waspada)', 'Sebagian'], ['var(--bahaya)', 'Tunggakan'], ['transparent;border:2px solid var(--waspada)', 'Belum (bulan berjalan)']].map(function (x) { return '<span><i style="background:' + x[0] + '"></i>' + x[1] + '</span>'; }).join('') + '</div></div>' +
    '<div class="tabel-wrap"><table class="tabel"><thead><tr><th>Kepala Keluarga</th><th>' + BLN.map(function (b) { return '<span style="display:inline-block;width:18px;text-align:center;font-size:10px">' + b[0] + '</span>'; }).join('') + '</th><th>Tunggak</th></tr></thead><tbody>' +
    M.rows.map(function (r) { return '<tr><td><div class="orang">' + ava(r.kepala_keluarga, 'sm') + '<div><b>' + esc(r.kepala_keluarga) + '</b><span>' + esc(r.blok_nomor) + '</span></div></div></td><td><div class="matriks" role="img" aria-label="' + esc(r.bulan.map(function (b, i) { return BLN[i] + ' ' + b; }).join(', ')) + '">' + r.bulan.map(function (b, i) { return '<i class="' + b + '" title="' + BLN[i] + ': ' + b + '"></i>'; }).join('') + '</div></td><td>' + (r.tunggak ? lencana('Belum', r.tunggak + ' bln') : lencana('Lunas', 'Aman')) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
  ctx.on('click', '[data-th]', function (e, b) { Router.setQ({ tahun: b.dataset.th }); });
  ctx.on('click', '[data-x]', function () { Ekspor.xlsx(M.rows.map(function (r) { var o = { 'Kepala Keluarga': r.kepala_keluarga, Blok: r.blok_nomor }; r.bulan.forEach(function (b, i) { o[BLN[i]] = b; }); o['Bulan Tunggak'] = r.tunggak; return o; }), 'Matriks iuran ' + th); });
}
function tabKas(ctx, w, aksi, h) {
  var K = h[0], q = ctx.q, bulan = q.bulan || F.periodeIni();
  aksi.innerHTML = '<input type="month" class="input" style="min-height:40px;max-width:170px" id="bln-k" value="' + esc(bulan) + '" aria-label="Bulan">' + (bendahara() ? '<button class="btn utama" id="catat-k">' + ic('plus') + 'Catat Kas</button>' : '');
  w.innerHTML = '<div class="kartu p0" style="margin-top:16px"><div class="alat-tabel"><div class="chips">' + [['', 'Semua'], ['Masuk', 'Masuk'], ['Keluar', 'Keluar']].map(function (c) { return '<button class="chip ' + ((q.jenis || '') === c[0] ? 'aktif' : '') + '" data-j="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div></div>' +
    '<div class="tabel-wrap"><table class="tabel"><thead><tr><th>Tanggal</th><th>Kategori</th><th class="sembunyi-hp">Keterangan</th><th class="kanan">Nominal</th><th></th></tr></thead><tbody>' +
    (K.rows.length ? K.rows.map(function (k) { return '<tr><td class="mono">' + esc(F.tgl(k.tanggal)) + '</td><td><span class="baris rapat">' + ic(k.jenis === 'Masuk' ? 'arr-in' : 'arr-out', 'sm') + esc(k.kategori) + '</span></td><td class="sembunyi-hp kecil redup2">' + esc(k.keterangan) + '</td>' +
      '<td class="kanan angka tebal ' + (k.jenis === 'Masuk' ? 'naik' : 'turun') + '">' + (k.jenis === 'Masuk' ? '+' : '−') + F.rp(k.nominal) + '</td><td class="kanan">' + (k.link_bukti ? '<button class="btn ikon sm" data-nota="' + esc(k.id) + '" aria-label="Lihat nota">' + ic('image', 'sm') + '</button>' : '') +
      (bendahara() && !k.id_tagihan ? '<button class="btn ikon sm" data-hapus="' + esc(k.id) + '" aria-label="Hapus">' + ic('trash', 'sm') + '</button>' : '') + '</td></tr>'; }).join('') : '<tr><td colspan="5">' + kosong('Belum ada transaksi di bulan ini.', 'cash') + '</td></tr>') + '</tbody></table></div>' + pager(K, 'transaksi') + '</div>';
  ctx.on('change', '#bln-k', function (e, el) { Router.setQ({ bulan: el.value, halaman: '' }); });
  ctx.on('click', '[data-j]', function (e, b) { Router.setQ({ jenis: b.dataset.j, halaman: '' }); });
  ctx.on('click', '[data-hal]', function (e, b) { Router.setQ({ halaman: b.dataset.hal }); });
  ctx.on('click', '[data-nota]', function (e, b) { UI.lihatBerkas('kas', b.dataset.nota, 'Nota / bukti kas'); });
  ctx.on('click', '[data-hapus]', function (e, b) { UI.tanya('Hapus transaksi', 'Alasan penghapusan (tercatat di audit log)', { area: true, ok: 'Hapus', bahaya: true }).then(function (a) { if (a) UI.sibuk(b, T('kas.hapus', { id: b.dataset.hapus, alasan: a }, { lengkap: true })).then(function (r) { UI.toast(r.pesan, 'ok'); Router.tampilkan(true); }, UI.galat); }); });
  var c = $('#catat-k', ctx.el); if (c) c.onclick = function () { formKas(null); };
}
function formKas() {
  var foto = null;
  var l = UI.laci({ judul: 'Catat transaksi kas', isi: '<form class="form" id="f-kas"><div class="seg" id="seg-jenis" role="radiogroup"><button type="button" class="aktif" data-v="Keluar">' + ic('arr-out', 'sm') + ' Pengeluaran</button><button type="button" data-v="Masuk">' + ic('arr-in', 'sm') + ' Pemasukan</button></div>' +
    '<div class="grid-2">' + UI.medan('tanggal', 'Tanggal', { tipe: 'date', nilai: F.hariIni(), wajib: true }) + UI.medan('nominal', 'Nominal (Rp)', { tipe: 'number', mode: 'numeric', wajib: true }) + '</div>' +
    UI.medan('kategori', 'Kategori', { wajib: true, contoh: 'Mis. Listrik Pos & PJU', attr: ' list="dl-kat"' }) + '<datalist id="dl-kat">' + ['Gaji Petugas Kebersihan', 'Honor Satpam', 'Listrik Pos & PJU', 'Perbaikan Fasilitas', 'Kegiatan Warga', 'Santunan', 'Donasi', 'ATK & Administrasi', 'Lain-lain'].map(function (x) { return '<option value="' + x + '">'; }).join('') + '</datalist>' +
    UI.medan('keterangan', 'Keterangan', { tipe: 'area' }) + '<label class="unggah" for="in-nota">' + ic('camera') + '<span id="nm-nota">Lampirkan foto nota (opsional)</span><img id="pv-nota" hidden alt=""></label><input type="file" accept="image/*" capture="environment" id="in-nota" hidden></form>',
    kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" id="s-kas">' + ic('check') + 'Simpan</button>' });
  var jenis = 'Keluar';
  $('#seg-jenis', l.el).onclick = function (e) { var b = e.target.closest('[data-v]'); if (!b) return; jenis = b.dataset.v; $$('#seg-jenis button', l.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); };
  $('#in-nota', l.el).onchange = function (e) { kompresFoto(e.target.files[0]).then(function (f) { foto = f; var p = $('#pv-nota', l.el); p.src = f.pratinjau; p.hidden = false; $('#nm-nota', l.el).textContent = 'Nota siap (' + f.kb + ' KB)'; }, UI.galat); };
  $('#s-kas', l.el).onclick = function (e) { var d = UI.formData($('#f-kas', l.el)); d.jenis = jenis; d.nominal = +d.nominal; if (foto) d.bukti = { data: foto.data, mime: foto.mime }; simpanDanSegarkan(l, 'kas.simpan', d, e.currentTarget); };
}
function tabLaporan(ctx, w, aksi, h) {
  var lap = h[0], G = h[1], bulan = ctx.q.bulan || F.periodeIni();
  aksi.innerHTML = '<input type="month" class="input" style="min-height:40px;max-width:170px" id="bln-l" value="' + esc(bulan) + '" aria-label="Bulan"><button class="btn" data-x="xlsx">' + ic('sheet') + 'Excel</button><button class="btn" data-x="pdf">' + ic('pdf') + 'PDF</button>';
  w.innerHTML = '<div class="tumpuk" style="margin-top:16px"><div class="grid-4">' + [['Saldo awal', lap.saldoAwal, ''], ['Pemasukan', lap.pemasukan, 'naik'], ['Pengeluaran', lap.pengeluaran, 'turun'], ['Saldo akhir', lap.saldoAkhir, '']].map(function (x) { return '<div class="kartu kpi"><span class="label-kecil">' + x[0] + '</span><span class="nilai angka ' + x[2] + '" style="font-size:22px">' + F.rp(x[1]) + '</span></div>'; }).join('') + '</div>' +
    '<div class="grid-2">' + kartuRekapKas(lap) + '<div class="kartu"><div class="kartu-h"><h3>Surat per Jenis (' + bulan.slice(0, 4) + ')</h3></div><div class="grafik" id="g-surat"></div></div></div>' +
    '<div class="kartu"><div class="kartu-h"><h3>Pengaduan per Kategori & Status</h3>' + Grafik.legenda([{ nama: 'Open', warna: 'var(--bahaya)' }, { nama: 'Diproses', warna: 'var(--waspada)' }, { nama: 'Selesai', warna: 'var(--ok)' }]) + '</div><div class="grafik" id="g-aduan"></div></div>' +
    '<div class="kartu p0"><div class="kartu-h" style="padding:18px 18px 0"><h3>Rincian transaksi ' + esc(lap.namaBulan) + '</h3></div><div class="tabel-wrap"><table class="tabel"><thead><tr><th>Tanggal</th><th>Kategori</th><th>Keterangan</th><th class="kanan">Masuk</th><th class="kanan">Keluar</th></tr></thead><tbody>' +
    (lap.transaksi || []).map(function (k) { return '<tr><td class="mono">' + F.tgl(k.tanggal) + '</td><td>' + esc(k.kategori) + '</td><td class="kecil redup2">' + esc(k.keterangan) + '</td><td class="kanan angka naik">' + (k.jenis === 'Masuk' ? F.rp(k.nominal) : '') + '</td><td class="kanan angka turun">' + (k.jenis === 'Keluar' ? F.rp(k.nominal) : '') + '</td></tr>'; }).join('') + '</tbody></table></div></div></div>';
  ctx.nanti(function () {
    gambarDonat(ctx.el, lap);
    Grafik.batang($('#g-surat', ctx.el), { label: G.suratPerJenis.map(function (x) { return x.label.slice(0, 12); }), seri: [{ nama: 'Surat', data: G.suratPerJenis.map(function (x) { return x.nilai; }), warna: 'var(--teal)' }], tinggi: 220 });
    Grafik.batang($('#g-aduan', ctx.el), { label: G.aduan.map(function (x) { return cap(x.label); }), tumpuk: true, seri: [{ nama: 'Open', data: G.aduan.map(function (x) { return x.Open; }), warna: 'var(--bahaya)' }, { nama: 'Diproses', data: G.aduan.map(function (x) { return x.Diproses; }), warna: 'var(--waspada)' }, { nama: 'Selesai', data: G.aduan.map(function (x) { return x.Selesai; }), warna: 'var(--ok)' }], tinggi: 220 });
  });
  ctx.on('change', '#bln-l', function (e, el) { Router.setQ({ bulan: el.value }); });
  ctx.on('click', '[data-x]', function (e, b) {
    var rows = [{ Tanggal: '', Kategori: 'SALDO AWAL', Keterangan: '', Masuk: lap.saldoAwal, Keluar: '' }].concat((lap.transaksi || []).map(function (k) { return { Tanggal: k.tanggal, Kategori: k.kategori, Keterangan: k.keterangan, Masuk: k.jenis === 'Masuk' ? k.nominal : '', Keluar: k.jenis === 'Keluar' ? k.nominal : '' }; }),
      [{ Tanggal: '', Kategori: 'TOTAL', Keterangan: '', Masuk: lap.pemasukan, Keluar: lap.pengeluaran }, { Tanggal: '', Kategori: 'SALDO AKHIR', Keterangan: '', Masuk: lap.saldoAkhir, Keluar: '' }]);
    b.dataset.x === 'xlsx' ? Ekspor.xlsx(rows, 'Laporan kas ' + bulan, 'Laporan Kas RT ' + (Sesi.me.rt || '') + ' — ' + lap.namaBulan) : Ekspor.pdf('Laporan Kas RT ' + (Sesi.me.rt || ''), rows.map(function (r) { return { Tanggal: r.Tanggal, Kategori: r.Kategori, Keterangan: r.Keterangan, Masuk: r.Masuk === '' ? '' : F.rp(r.Masuk), Keluar: r.Keluar === '' ? '' : F.rp(r.Keluar) }; }), lap.namaBulan);
  });
}
function tabJenis(ctx, w, aksi, h) {
  var J = h[0];
  if (bendahara()) aksi.innerHTML = '<button class="btn utama" id="ji-baru">' + ic('plus') + 'Jenis iuran</button>';
  w.innerHTML = '<div class="grid-3" style="margin-top:16px">' + (J.map(function (j) { return '<div class="kartu tumpuk rapat"><div class="baris antara"><b>' + esc(j.nama) + '</b>' + lencana(j.aktif ? 'Aktif' : 'Nonaktif') + '</div><span class="kpi"><span class="nilai angka" style="font-size:22px">' + F.rp(j.nominal) + '</span></span><span class="kecil redup2">' + esc(j.periode === 'bulanan' ? 'Ditagih tiap bulan' : 'Sekali bayar') + ' · RT ' + esc(j.rt) + '</span>' + (bendahara() ? '<button class="btn sm" data-ji="' + esc(j.id) + '">' + ic('edit', 'sm') + 'Ubah</button>' : '') + '</div>'; }).join('') || '<div class="kartu">' + kosong('Belum ada jenis iuran.', 'tag') + '</div>') + '</div>' +
    '<div class="catatan" style="margin-top:16px">' + ic('info') + '<span>Tagihan bulanan dibuat otomatis tiap tanggal 1 untuk semua KK aktif terverifikasi. Mengubah nominal hanya berlaku untuk tagihan berikutnya.</span></div>';
  var form = function (j) {
    var l = UI.laci({ judul: j ? 'Ubah jenis iuran' : 'Jenis iuran baru', isi: '<form class="form" id="f-ji">' + (Sesi.me.role === 'SUPER_ADMIN' && !j ? UI.medan('rt', 'RT', { tipe: 'select', opsi: Sesi.boot.daftarRT.map(function (r) { return [r, 'RT ' + r]; }) }) : '') + UI.medan('nama', 'Nama iuran', { nilai: j && j.nama, wajib: true, contoh: 'Iuran Kebersihan' }) +
      UI.medan('nominal', 'Nominal (Rp)', { tipe: 'number', nilai: j && j.nominal, wajib: true }) + UI.medan('periode', 'Periode', { tipe: 'select', nilai: j && j.periode, opsi: [['bulanan', 'Bulanan'], ['sekali', 'Sekali bayar']] }) +
      '<label class="cek"><input type="checkbox" name="aktif" ' + (!j || j.aktif ? 'checked' : '') + '> Aktif</label></form>', kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" id="s-ji">' + ic('check') + 'Simpan</button>' });
    $('#s-ji', l.el).onclick = function (e) { var d = UI.formData($('#f-ji', l.el)); d.nominal = +d.nominal; if (j) { d.id = j.id; d.rt = j.rt; } simpanDanSegarkan(l, 'iuran.jenisSimpan', d, e.currentTarget); };
  };
  ctx.on('click', '[data-ji]', function (e, b) { form(J.filter(function (x) { return x.id === b.dataset.ji; })[0]); });
  var bb = $('#ji-baru', ctx.el); if (bb) bb.onclick = function () { form(null); };
}
