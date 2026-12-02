/* WargaHub — hal-dashboard.js: dashboard per peran (PRD §7.2–7.4) */
function salam() { var h = new Date().getHours(); return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'; }
function kartuSurat(s) {
  var kelas = s.terlambat ? 'telat' : s.status === 'Disetujui' ? 'hampir' : '';
  var aksi = { Diajukan: ['hourglass', 'Menunggu · Sekretaris'], Diproses: ['edit', 'Menunggu · Ketua RT'], Disetujui: ['check', 'Disetujui · PDF dibuat'], Selesai: ['check-circle', 'Selesai'], Ditolak: ['x-circle', 'Ditolak'] }[s.status] || ['info', s.status];
  return '<a class="kartu klik kartu-surat ' + kelas + '" href="#/surat/' + esc(s.id) + '" style="text-decoration:none;color:inherit">' +
    '<div class="atas">' + ava(s.nama_pemohon, 'sm') + '<div style="min-width:0"><b>' + esc(s.nama_pemohon) + '</b><span class="waktu-umur">' + ic('clock', 'sm') + F.umur(s.umurJam) + '</span></div></div>' +
    '<div><div class="tebal">' + esc(s.jenis_surat.replace(/^Surat /, '')) + '</div><div class="kecil redup2">' + esc(aksi[1]) + '</div></div>' +
    '<div class="bawah"><span class="mono redup">' + esc(s.id) + '</span>' + lencana(s.status) + '</div></a>';
}
function itemAduan(a) {
  return '<a class="item" href="#/pengaduan/' + esc(a.id) + '">' + ava(a.pelapor, 'sm') + '<span class="teks"><b>' + esc(a.pelapor) + '</b><span>' + esc(a.judul) + '</span></span><span class="waktu-umur' + (a.terlambat ? ' turun' : '') + '">' + F.umur(a.umurJam) + '</span></a>';
}
function langkahSurat(st) {
  var urut = ['Diajukan', 'Diproses', 'Disetujui', 'Selesai'], ik = ['send', 'hourglass', 'check', 'download'], i = urut.indexOf(st);
  if (st === 'Ditolak') return '<div class="catatan bahaya">' + ic('x-circle') + '<span>Pengajuan ditolak — lihat alasan di menu Surat.</span></div>';
  return '<div class="langkah" role="list">' + urut.map(function (u, k) { return '<div class="l ' + (k < i || st === 'Selesai' ? 'selesai' : k === i ? 'kini' : '') + '" role="listitem"><i>' + ic(k < i || st === 'Selesai' ? 'check' : ik[k], 'sm') + '</i>' + u + '</div>'; }).join('') + '</div>';
}

Router.daftar('dashboard', {
  judul: 'Dashboard', kerangka: 'dashboard',
  muat: function (q) { var h = HST.dashboard || {}; var p = {}; if (h.mode) p.mode = h.mode; if (h.rt) p.rt = h.rt; return [['dash.data', p]]; },
  render: function (ctx) {
    var me = Sesi.me, p = this.muat(ctx.q)[0][1];
    return Q('dash.data', p).then(function (d) {
      if (ctx.basi()) return;
      if (me.role === 'WARGA') return dashWarga(ctx, d);
      if (d.perRT) return dashRW(ctx, d);
      return dashRT(ctx, d);
    });
  }
});

function dashWarga(ctx, d) {
  var b = Sesi.boot, me = b.me, kk = b.keluarga || {}, t = d.tagihan, s = d.suratTerakhir;
  ctx.el.innerHTML = '<div class="dua-kolom"><div class="kolom">' +
    '<div class="baris">' + ava(me.nama, 'lg') + '<div><p class="redup2">' + salam() + ',</p><h1>' + esc(me.nama) + '</h1><p class="redup kecil">' + esc((kk.blok_nomor || '') + ' • RT ' + me.rt + ' / RW ' + b.setelan.NAMA_RW) + '</p></div></div>' +
    (kk.status_verifikasi && kk.status_verifikasi !== 'Terverifikasi' ? '<div class="catatan waspada">' + ic('alert') + '<span>Data KK Anda <b>' + esc(kk.status_verifikasi) + '</b>. Pengajuan surat aktif setelah diverifikasi pengurus.</span></div>' : '') +
    '<div class="grid-2"><div class="kartu tumpuk"><div class="baris antara"><div><h3>Tagihan Bulan Ini</h3><p class="kecil redup2">' + esc(t.item) + ' • ' + esc(t.periode) + '</p></div>' +
    (t.status === 'Kosong' ? '' : lencana(t.status === 'Belum' ? 'Belum' : t.status, t.status === 'Belum' ? 'Belum Lunas' : t.status === 'Menunggu' ? 'Diverifikasi' : t.status)) + '</div>' +
    '<div class="baris antara"><span class="kpi"><span class="nilai angka">' + F.rp(t.nominal) + '</span></span><span class="kecil redup2">Jatuh tempo ' + esc(t.jatuhTempo) + '</span></div>' +
    (t.totalTunggakan ? '<div class="catatan bahaya">' + ic('alert') + '<span>Tunggakan bulan lalu ' + F.rp(t.totalTunggakan) + '</span></div>' : '') +
    '<a class="btn utama lebar besar" href="#/iuran">' + ic('upload') + 'Bayar / Unggah Bukti</a></div>' +
    '<div class="kartu tumpuk"><div class="baris antara"><div><h3>Status Surat Terakhir</h3><p class="kecil redup2">' + (s ? esc(s.jenis_surat) + ' • ' + F.tgl(s.tanggal_pengajuan) : 'Belum ada pengajuan') + '</p></div>' + (s ? '<span class="mono redup">#' + esc(s.id) + '</span>' : '') + '</div>' +
    (s ? langkahSurat(s.status) + '<a class="btn lebar" href="#/surat/' + esc(s.id) + '">' + ic(s.status === 'Selesai' ? 'download' : 'eye') + (s.status === 'Selesai' ? 'Unduh PDF' : 'Lihat detail') + '</a>' : kosong('Ajukan surat pengantar tanpa perlu ke rumah pengurus.', 'doc')) + '</div></div>' +
    '<div class="judul-bagian"><h3>Aksi Cepat</h3></div><div class="grid-3 tetap3">' + [['surat?baru=1', 'doc', 'Buat Surat'], ['iuran', 'wallet', 'Bayar Iuran'], ['pengaduan?baru=1', 'alert', 'Lapor']].map(function (x) {
      return '<a class="kartu klik tengah tumpuk rapat" href="#/' + x[0] + '" style="text-decoration:none;color:inherit;justify-items:center"><span class="kpi"><span class="ikon-kpi">' + ic(x[1], 'lg') + '</span></span><b>' + x[2] + '</b></a>'; }).join('') + '</div>' +
    '<div class="judul-bagian"><h3>Pengumuman Terbaru</h3><a class="btn teks sm" href="#/info">Semua</a></div><div class="grid-2">' +
    (d.pengumuman.length ? d.pengumuman.slice(0, 4).map(kartuInfoRingkas).join('') : '<div class="kartu">' + kosong('Belum ada pengumuman.', 'megaphone') + '</div>') + '</div></div>' +
    '<div class="kolom kolom-kanan"><div class="kartu kpi-kas"><span class="label-kecil">Saldo Kas RT ' + esc(me.rt) + '</span><span class="kpi"><span class="nilai besar angka">' + F.rpPendek(d.kas.saldoAkhir).replace(/^/, 'Rp ') + '</span></span>' +
    '<span class="kecil ' + (d.kas.pemasukan >= d.kas.pengeluaran ? 'naik' : 'turun') + '">' + ic('trend-up', 'sm') + ' Masuk ' + F.rpPendek(d.kas.pemasukan) + ' · Keluar ' + F.rpPendek(d.kas.pengeluaran) + ' bulan ini</span>' +
    '<img src="img/kas-ilustrasi.webp" alt="" loading="lazy" width="900" height="502"><a class="btn teks sm" href="#/iuran?tab=laporan">Lihat rekap transparan</a></div>' +
    kartuAgenda(d.agenda) + '</div></div>';
}
function kartuInfoRingkas(r) {
  return '<a class="kartu klik tumpuk rapat" href="#/info/' + esc(r.id) + '" style="text-decoration:none;color:inherit"><div class="baris antara">' + lencana(r.kategori === 'Aturan' ? 'Disetujui' : r.kategori === 'Agenda' ? 'Berjalan' : 'Diajukan', r.kategori) +
    '<span class="kecil redup">' + F.tgl(r.tanggal_mulai) + '</span></div><b>' + (r.penting ? '📌 ' : '') + esc(r.judul) + '</b><p class="kecil redup2" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' + esc(r.isi) + '</p></a>';
}
function kartuAgenda(ag) {
  return '<div class="kartu"><div class="kartu-h"><h3>Agenda Terdekat</h3><a class="btn teks sm" href="#/info?tab=agenda">Semua</a></div>' + (ag.length ? '<div class="daftar">' + ag.map(function (a) {
    var m = String(a.tanggal).match(/^(\d{4})-(\d{2})-(\d{2})/) || [];
    return '<div class="item datar"><span class="kpi tengah" style="width:44px"><b style="font:700 18px var(--f-judul)">' + (+m[3] || '') + '</b><span class="kecil redup">' + (BLN[+m[2] - 1] || '') + '</span></span><span class="teks"><b>' + esc(a.judul) + '</b><span>' + esc((a.jam || '') + ' · ' + (a.lokasi || '')) + '</span></span></div>';
  }).join('') + '</div>' : kosong('Belum ada agenda.', 'calendar')) + '</div>';
}

function dashRT(ctx, d) {
  var me = Sesi.me, k = d.kpi, sr = d.seri, h = ctx.hst, bend = me.role === 'BENDAHARA';
  var adminRT = me.role === 'SUPER_ADMIN' ? '<div class="chips">' + ['', ].concat(Sesi.boot.daftarRT).map(function (rt) { return '<button class="chip ' + ((HST.dashboard.rt || '') === rt ? 'aktif' : '') + '" data-rt="' + rt + '">' + (rt ? 'RT ' + rt : 'Semua RT') + '</button>'; }).join('') + '</div>' : '';
  var bulanNama = F.periode(sr.tanggal[0] && sr.mode === 'hari' ? sr.tanggal[0].slice(0, 7) : F.periodeIni());
  var hariIni = F.hariIni(), sorot = sr.mode === 'hari' ? Math.max(0, sr.tanggal.indexOf(hariIni)) : sr.label.length - 1;
  ctx.el.innerHTML = adminRT + '<div class="dua-kolom"><div class="kolom">' +
    '<div class="kartu"><div class="kartu-h"><div><h3>Statistik Keuangan</h3><p class="sub">' + esc(bulanNama) + ' • Pemasukan iuran vs target' + (sr.mode === 'hari' ? ' (kumulatif)' : '') + ' · capaian <b class="angka">' + sr.persen + '%</b></p></div>' +
    '<div class="baris"><div class="seg" role="tablist">' + [['hari', 'Hari'], ['minggu', 'Minggu'], ['bulan', 'Bulan']].map(function (x) { return '<button role="tab" data-mode="' + x[0] + '" class="' + (sr.mode === x[0] ? 'aktif' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
    '<button class="btn ikon sm" data-ai-ringkas title="Ringkasan AI untuk rapat" aria-label="Ringkasan AI">' + ic('sparkle') + '</button></div></div>' +
    (sr.mode === 'hari' ? '<div class="strip-tgl" id="strip">' + sr.tanggal.map(function (t, i) { var lb = sr.label[i].split(' '); return '<button data-i="' + i + '" class="' + (i === sorot ? 'aktif' : '') + (t > hariIni ? ' akan' : '') + '"><b>' + lb[0] + '</b><span class="kecil">' + lb[1] + '</span></button>'; }).join('') + '</div>' : '') +
    Grafik.legenda([{ nama: 'Pemasukan aktual', warna: 'var(--teal)' }, { nama: 'Target iuran', warna: 'var(--bahaya)', putus: true }]) + '<div class="grafik" id="g-keu"></div><div id="ai-ringkas"></div></div>' +
    (bend ? blokBendahara(d) : '<div class="judul-bagian"><h3>Surat Berjalan</h3><a class="btn sm" href="#/surat?status=aktif">Lihat semua (' + k.suratAktif + ')</a></div>' +
      (d.suratBerjalan.length ? '<div class="grid-surat">' + d.suratBerjalan.map(kartuSurat).join('') + '</div>' : '<div class="kartu">' + kosong('Tidak ada surat yang sedang berjalan. 🎉', 'check-circle') + '</div>')) +
    '</div><div class="kolom kolom-kanan">' +
    (bend ? '' : '<div><div class="judul-bagian" style="margin-bottom:10px"><h3>Surat Baru Masuk</h3>' + (d.suratBaru.length ? '<span class="lencana info">' + d.suratBaru.length + '</span>' : '') + '</div><div class="daftar">' +
      (d.suratBaru.length ? d.suratBaru.map(function (s) { return '<a class="item" href="#/surat/' + esc(s.id) + '">' + ava(s.nama_pemohon, 'sm') + '<span class="teks"><b>' + esc(s.nama_pemohon) + '</b><span>' + esc(s.jenis_surat.replace(/^Surat (Pengantar )?/, '')) + '</span></span>' + ic('chev-r', 'sm') + '</a>'; }).join('') : '<div class="kartu pad-s kecil redup">Belum ada pengajuan baru.</div>') + '</div></div>') +
    '<div><div class="judul-bagian" style="margin-bottom:10px"><h3>Pengaduan Terbuka</h3><a class="btn teks sm" href="#/pengaduan">Semua</a></div><div class="daftar">' + (d.aduanTerbuka.length ? d.aduanTerbuka.map(itemAduan).join('') : '<div class="kartu pad-s kecil redup">Tidak ada pengaduan terbuka.</div>') + '</div></div>' +
    (d.verifikasi.length && !bend ? '<div class="kartu"><div class="kartu-h"><h3>Menunggu Verifikasi</h3><span class="lencana waspada">' + d.verifikasi.length + '</span></div><div class="daftar">' + d.verifikasi.map(function (w) { return '<a class="item datar" href="#/warga?id=' + esc(w.id) + '">' + ava(w.kepala_keluarga, 'sm') + '<span class="teks"><b>' + esc(w.kepala_keluarga) + '</b><span>' + esc(w.blok_nomor) + '</span></span>' + ic('chev-r', 'sm') + '</a>'; }).join('') + '</div></div>' : '') +
    '<div class="kartu kpi-kas"><span class="label-kecil">Saldo Kas RT ' + esc(me.rt || HST.dashboard.rt || '') + '</span><span class="kpi"><span class="nilai besar angka">Rp ' + F.rpPendek(k.saldo) + '</span></span>' +
    '<span class="kecil naik">' + ic('trend-up', 'sm') + ' +' + F.rpPendek(k.pemasukanBulan) + ' bulan ini</span><img src="img/kas-ilustrasi.webp" alt="Ilustrasi kas warga" loading="lazy" width="900" height="502"></div>' +
    '<div class="grid-2 tetap2"><div class="kartu pad-s kpi"><span class="label-kecil">Iuran lunas</span><span class="nilai angka">' + k.iuranPersen + '%</span></div><div class="kartu pad-s kpi"><span class="label-kecil">Warga aktif</span><span class="nilai angka">' + F.angka(k.warga) + '</span></div></div>' +
    kartuAgenda(d.agenda) + '</div></div>';
  ctx.nanti(function () {
    var g = $('#g-keu', ctx.el);
    Grafik.garis(g, { label: sr.label.map(function (l) { return l.replace(/ \w+$/, ''); }), seri: [{ nama: 'Aktual', data: sr.aktual, warna: 'var(--teal)' }, { nama: 'Target', data: sr.target, warna: 'var(--bahaya)', putus: true }],
      tinggi: 250, sorot: sorot, aria: 'Pemasukan iuran dibanding target',
      tooltip: function (i) { return '<b class="angka">' + F.rp(sr.aktual[i]) + '</b><span class="kecil redup2">' + esc(sr.label[i]) + ' · ' + (sr.transaksi[i] || 0) + ' transaksi · target ' + F.rpPendek(sr.target[i]) + '</span>'; } });
    var st = $('#strip', ctx.el); if (st) { var a = st.querySelector('.aktif'); if (a) st.scrollLeft = a.offsetLeft - st.clientWidth / 2; }
  });
  ctx.on('click', '[data-mode]', function (e, b) { HST.dashboard.mode = b.dataset.mode; Router.tampilkan(true); });
  ctx.on('click', '[data-rt]', function (e, b) { HST.dashboard.rt = b.dataset.rt; Router.tampilkan(true); });
  ctx.on('click', '#strip button', function (e, b) {
    $$('#strip button', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === b); });
    var g = $('#g-keu', ctx.el); if (g && g._tunjuk) g._tunjuk(+b.dataset.i);
  });
  ctx.on('click', '[data-ai-ringkas]', function (e, b) {
    var w = $('#ai-ringkas', ctx.el); w.innerHTML = '<div class="ai-kotak"><div class="kepala-ai">' + ic('sparkle') + 'Menyusun ringkasan…</div><div class="sk" style="height:60px"></div></div>';
    UI.sibuk(b, T('ai.ringkasRT', { rt: HST.dashboard.rt || '' }, { tanpaEpoch: true })).then(function (r) {
      w.innerHTML = '<div class="ai-kotak"><div class="kepala-ai">' + ic('sparkle') + 'Ringkasan untuk rapat pengurus</div><ul style="margin:0;padding-left:18px">' + r.poin.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul><span class="kecil redup">Saran AI (' + esc(r.penyedia) + ') — periksa sebelum dipakai.</span></div>';
    }, function (er) { w.innerHTML = '<div class="catatan waspada">' + ic('sparkle') + '<span>' + esc(er.message) + '</span></div>'; });
  });
}
function blokBendahara(d) {
  return '<div class="grid-2"><div class="kartu"><div class="kartu-h"><h3>Bukti Bayar Menunggu</h3><a class="btn teks sm" href="#/iuran?tab=tagihan&status=Menunggu">Verifikasi</a></div><div class="daftar">' +
    (d.buktiMenunggu.length ? d.buktiMenunggu.map(function (t) { return '<a class="item datar" href="#/iuran?tab=tagihan&status=Menunggu">' + ava(t.kepala_keluarga, 'sm') + '<span class="teks"><b>' + esc(t.kepala_keluarga) + '</b><span>' + esc(t.nama_jenis + ' · ' + t.namaPeriode) + '</span></span><b class="angka">' + F.rpPendek(t.nominal) + '</b></a>'; }).join('') : kosong('Semua bukti sudah diverifikasi.', 'check-circle')) + '</div></div>' +
    '<div class="kartu"><div class="kartu-h"><h3>Tunggakan Terbesar</h3><a class="btn teks sm" href="#/iuran?tab=matriks">Matriks</a></div><div class="daftar">' +
    (d.tunggakan.length ? d.tunggakan.map(function (t) { return '<div class="item datar">' + ava(t.kepala_keluarga, 'sm') + '<span class="teks"><b>' + esc(t.kepala_keluarga) + '</b><span>' + esc(t.blok_nomor + ' · ' + t.bulan + ' bulan') + '</span></span><b class="angka turun">' + F.rpPendek(t.nominal) + '</b></div>'; }).join('') : kosong('Tidak ada tunggakan.', 'check-circle')) + '</div></div></div>';
}

function dashRW(ctx, d) {
  var t = d.total, me = Sesi.me, rts = d.perRT, admin = me.role === 'SUPER_ADMIN';
  ctx.el.innerHTML = (admin ? '<div class="chips">' + [''].concat(Sesi.boot.daftarRT).map(function (rt) { return '<button class="chip ' + ((HST.dashboard.rt || '') === rt ? 'aktif' : '') + '" data-rt="' + rt + '">' + (rt ? 'RT ' + rt : 'Semua RT') + '</button>'; }).join('') + '</div>' : '') +
    '<div class="kepala-hal"><div><h1>Rekap Agregat RW ' + esc(Sesi.boot.setelan.NAMA_RW) + '</h1><p>Perbandingan kinerja RT ' + esc(rts.map(function (r) { return r.rt; }).join(', ')) + ' • ' + esc(F.periode(F.periodeIni())) + ' (tanpa data personal warga)</p></div>' +
    '<div class="aksi"><button class="btn" data-unduh="xlsx">' + ic('sheet') + 'Unduh Excel</button><button class="btn" data-unduh="pdf">' + ic('pdf') + 'Unduh PDF</button></div></div>' +
    '<div class="grid-3">' + [['users', 'Total KK Terdata', F.angka(t.kkTotal) + ' KK', Math.round(t.kkTerverifikasi / Math.max(1, t.kkTotal) * 1000) / 10 + '% terverifikasi aktif'],
      ['wallet', 'Total Saldo Kas RT', 'Rp ' + F.rpPendek(t.saldo), '+' + F.rpPendek(t.pemasukanBulan) + ' pemasukan bulan ini'], ['alert', 'Pengaduan Terbuka', t.aduanOpen + ' Laporan', 'Rata-rata selesai ' + String(t.rataSelesaiHari).replace('.', ',') + ' hari']].map(function (x) {
      return '<div class="kartu kpi"><div class="baris antara"><span class="label-kecil">' + x[1] + '</span><span class="ikon-kpi">' + ic(x[0]) + '</span></div><span class="nilai angka">' + x[2] + '</span><span class="kecil redup2">' + x[3] + '</span></div>'; }).join('') + '</div>' +
    '<div class="dua-kolom lebar" style="grid-template-columns:minmax(0,1fr) minmax(0,1.25fr)"><div class="kartu"><div class="kartu-h"><div><h3>Perbandingan Kinerja per RT</h3><p class="sub">Iuran terkumpul (%), surat selesai, & laporan terbuka</p></div></div>' +
    Grafik.legenda([{ nama: 'Iuran (%)', warna: 'var(--teal)' }, { nama: 'Surat selesai', warna: 'var(--ok)' }, { nama: 'Pengaduan', warna: 'var(--bahaya)' }]) + '<div class="grafik" id="g-rt"></div></div>' +
    '<div class="kartu p0"><div class="kartu-h" style="padding:18px 18px 0"><h3>Ringkasan per RT</h3><span class="kecil redup">' + ic('refresh', 'sm') + ' Update otomatis</span></div><div class="tabel-wrap"><table class="tabel"><thead><tr><th>Wilayah</th><th>KK Aktif</th><th>Iuran Lunas</th><th>Saldo Kas</th><th>Aduan Open</th></tr></thead><tbody>' +
    rts.map(function (r) { return '<tr><td class="tebal">RT ' + esc(r.rt) + '</td><td class="angka">' + r.kkAktif + ' KK</td><td>' + lencana(r.iuranPersen >= +Sesi.boot.setelan.TARGET_IURAN_PERSEN ? 'Lunas' : r.iuranPersen >= 70 ? 'Sebagian' : 'Belum', r.iuranPersen + '%') + '</td><td class="mono">' + F.rp(r.saldo) + '</td><td class="angka">' + r.aduanOpen + '</td></tr>'; }).join('') + '</tbody></table></div></div></div>' +
    '<div class="kartu"><div class="kartu-h"><div><h3>Tren Pemasukan Iuran RW</h3><p class="sub">12 bulan · aktual vs target</p></div></div>' + Grafik.legenda([{ nama: 'Aktual', warna: 'var(--teal)' }, { nama: 'Target', warna: 'var(--bahaya)', putus: true }]) + '<div class="grafik" id="g-tren"></div></div>' +
    (d.sistem ? '<div class="grid-2"><div class="kartu"><div class="kartu-h"><h3>Status Sistem</h3><a class="btn teks sm" href="#/pengaturan">Pengaturan</a></div><div class="grid-2 tetap2">' +
      [['Pengguna', d.sistem.pengguna, 'users'], ['Menunggu aktivasi', d.sistem.penggunaMenunggu, 'clock'], ['Jenis surat', d.sistem.jenisSurat, 'doc'], ['Antrean notifikasi', d.sistem.antreanNotif, 'chat'], ['Antrean PDF', d.sistem.antreanDok, 'pdf'], ['Penyedia AI aktif', d.sistem.aiAktif, 'sparkle']].map(function (x) {
        return '<div class="item datar">' + ic(x[2]) + '<span class="teks"><span>' + x[0] + '</span></span><b class="angka">' + x[1] + '</b></div>'; }).join('') + '</div></div>' +
      '<div class="kartu"><div class="kartu-h"><h3>Audit Terbaru</h3><a class="btn teks sm" href="#/audit">Semua</a></div><div class="timeline">' + d.sistem.auditTerakhir.map(function (a) { return '<div class="tl"><b>' + esc(a.aksi) + '</b> <span class="mono">' + esc(a.id_rekaman) + '</span><span>' + esc(a.user_email + ' · ' + F.tglJam(a.timestamp)) + '</span></div>'; }).join('') + '</div></div></div>' : '');
  ctx.nanti(function () {
    Grafik.batang($('#g-rt', ctx.el), { label: rts.map(function (r) { return 'RT ' + r.rt; }), seri: [{ nama: 'Iuran %', data: rts.map(function (r) { return r.iuranPersen; }), warna: 'var(--teal)' }, { nama: 'Surat selesai', data: d.surat, warna: 'var(--ok)' }, { nama: 'Pengaduan', data: rts.map(function (r) { return r.aduanOpen; }), warna: 'var(--bahaya)' }], tinggi: 240 });
    Grafik.garis($('#g-tren', ctx.el), { label: d.seri.label, seri: [{ nama: 'Aktual', data: d.seri.aktual, warna: 'var(--teal)' }, { nama: 'Target', data: d.seri.target, warna: 'var(--bahaya)', putus: true }], tinggi: 220,
      tooltip: function (i) { return '<b class="angka">' + F.rp(d.seri.aktual[i]) + '</b><span class="kecil redup2">' + esc(d.seri.label[i]) + ' · ' + d.seri.transaksi[i] + ' transaksi</span>'; } });
  });
  var baris = function () { return rts.map(function (r) { return { 'Wilayah': 'RT ' + r.rt, 'KK Total': r.kkTotal, 'KK Aktif': r.kkAktif, 'Warga': r.warga, 'Iuran Lunas (%)': r.iuranPersen, 'KK Menunggak': r.tunggakanKK, 'Saldo Kas': r.saldo, 'Pemasukan Bulan Ini': r.pemasukanBulan, 'Pengeluaran Bulan Ini': r.pengeluaranBulan, 'Surat Selesai Bulan Ini': r.suratSelesaiBulan, 'Aduan Terbuka': r.aduanOpen }; }); };
  ctx.on('click', '[data-unduh]', function (e, b) { b.dataset.unduh === 'xlsx' ? Ekspor.xlsx(baris(), 'Rekap RW ' + F.periodeIni(), 'Rekap Agregat RW ' + Sesi.boot.setelan.NAMA_RW) : Ekspor.pdf('Rekap Agregat RW ' + Sesi.boot.setelan.NAMA_RW, baris(), F.periode(F.periodeIni())); });
  ctx.on('click', '[data-rt]', function (e, b) { HST.dashboard.rt = b.dataset.rt; Router.tampilkan(true); });
}
Router.daftar('rekap', { judul: 'Rekap RW', peran: ['PENGURUS_RW', 'SUPER_ADMIN'], kerangka: 'dashboard', muat: function () { return [['dash.data', { mode: 'bulan' }]]; },
  render: function (ctx) { return Q('dash.data', { mode: 'bulan' }).then(function (d) { if (!ctx.basi()) dashRW(ctx, d); }); } });
