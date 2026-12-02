/* WargaHub — hal-info.js: pengumuman, agenda, arsip aturan (FR-22–24) + pengaduan & aspirasi (FR-25–27) */
function bolehInfo() { return ['KETUA_RT', 'SEKRETARIS', 'PENGURUS_RW', 'SUPER_ADMIN'].indexOf(Sesi.me.role) > -1; }
Router.daftar('info', {
  judul: 'Pengumuman',
  muat: function (q) { var t = q.tab || 'info'; return t === 'agenda' ? [['agenda.list', { mendatang: !q.semua }]] : [['info.list', t === 'aturan' ? { kategori: 'Aturan', cari: q.cari || '' } : { cari: q.cari || '' }]]; },
  render: function (ctx) {
    var q = ctx.q, tab = q.tab || 'info', m = this.muat(q)[0];
    return Q(m[0], m[1]).then(function (d) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = '<div class="kepala-hal"><div><h1>Pengumuman & Agenda</h1><p>Info, jadwal kegiatan, dan aturan lingkungan RT/RW.</p></div><div class="aksi">' + (bolehInfo() ? '<button class="btn utama" data-baru>' + ic('plus') + (tab === 'agenda' ? 'Tambah Agenda' : 'Buat Pengumuman') + '</button>' : '') + '</div></div>' +
        '<div class="baris antara"><div class="tab-garis">' + [['info', 'Pengumuman', 'megaphone'], ['agenda', 'Agenda', 'calendar'], ['aturan', 'Arsip Aturan', 'shield']].map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (tab === t[0] ? 'aktif' : '') + '">' + ic(t[2], 'sm') + t[1] + '</button>'; }).join('') + '</div>' +
        (tab !== 'agenda' ? '<label class="cari" style="min-width:220px">' + ic('search', 'sm') + '<input id="cari-i" placeholder="' + (tab === 'aturan' ? 'Cari aturan…' : 'Cari pengumuman…') + '" value="' + esc(q.cari || '') + '"></label>' : '<label class="cek kecil"><input type="checkbox" id="semua-ag" ' + (q.semua ? 'checked' : '') + '> Tampilkan yang sudah lewat</label>') + '</div>' +
        (tab === 'agenda' ? daftarAgenda(d) : (d.rows.length ? '<div class="grid-2">' + d.rows.map(kartuInfo).join('') + '</div>' : '<div class="kartu">' + kosong(tab === 'aturan' ? 'Belum ada aturan yang diarsipkan.' : 'Belum ada pengumuman aktif.', 'megaphone') + '</div>'));
      ctx.on('click', '[data-tab]', function (e, b) { Router.setQ({ tab: b.dataset.tab, cari: '' }); });
      var cari = debounce(function (v) { Router.setQ({ cari: v }); }, 350);
      ctx.on('input', '#cari-i', function (e, el) { cari(el.value.trim()); });
      ctx.on('change', '#semua-ag', function (e, el) { Router.setQ({ semua: el.checked ? '1' : '' }); });
      ctx.on('click', '[data-baru]', function () { tab === 'agenda' ? formAgenda(null) : formInfo(null, tab === 'aturan' ? 'Aturan' : 'Info'); });
      ctx.on('click', '[data-info]', function (e, b) { var r = (d.rows || []).filter(function (x) { return x.id === b.dataset.info; })[0]; if (r) detailInfo(r); });
      ctx.on('click', '[data-ag]', function (e, b) { formAgenda(d.filter(function (x) { return x.id === b.dataset.ag; })[0]); });
      if (ctx.sub) { var r0 = (d.rows || []).filter(function (x) { return x.id === ctx.sub; })[0]; if (r0) setTimeout(function () { detailInfo(r0); }, 0); }
      if (q.baru && bolehInfo()) { history.replaceState(null, '', '#/info'); formInfo(null, 'Info'); }
    });
  }
});
function kartuInfo(r) {
  return '<button class="kartu klik tumpuk rapat" data-info="' + esc(r.id) + '" style="text-align:left;border:0;width:100%;color:inherit;font:inherit"><div class="baris antara">' +
    '<span class="baris rapat">' + lencana(r.kategori === 'Aturan' ? 'Disetujui' : r.kategori === 'Agenda' ? 'Berjalan' : 'Diajukan', r.kategori) + '<span class="lencana">' + esc(r.target === 'RW' ? 'Tingkat RW' : 'RT ' + r.rt) + '</span></span>' +
    '<span class="kecil redup">' + F.tgl(r.tanggal_mulai) + '</span></div><h3>' + (r.penting ? '📌 ' : '') + esc(r.judul) + '</h3><p class="redup2" style="display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">' + esc(r.isi) + '</p>' +
    '<span class="kecil redup">' + esc(r.dibuat_oleh) + (r.tanggal_berakhir ? ' · tayang s.d. ' + F.tgl(r.tanggal_berakhir) : '') + (r.lampiran ? ' · ' + ic('image', 'sm') + ' lampiran' : '') + '</span></button>';
}
function detailInfo(r) {
  var l = UI.laci({ judul: r.kategori, isi: '<h2>' + esc(r.judul) + '</h2><div class="baris">' + lencana(r.kategori === 'Aturan' ? 'Disetujui' : 'Diajukan', r.kategori) + '<span class="kecil redup">' + esc(r.dibuat_oleh + ' · ' + F.tgl(r.tanggal_mulai)) + '</span></div><p style="white-space:pre-wrap;line-height:1.6">' + esc(r.isi) + '</p>' +
    (r.lampiran ? '<button class="btn" id="lamp">' + ic('image') + 'Lihat lampiran</button>' : ''), kaki: r.bolehUbah ? '<button class="btn bahaya" id="hps">' + ic('trash') + 'Hapus</button><button class="btn" id="ubh">' + ic('edit') + 'Ubah</button>' : '' });
  var lp = $('#lamp', l.el); if (lp) lp.onclick = function () { UI.lihatBerkas('info', r.id, 'Lampiran'); };
  var u = $('#ubh', l.el); if (u) u.onclick = function () { l.tutup(); formInfo(r); };
  var h = $('#hps', l.el); if (h) h.onclick = function () { UI.konfirmasi('Hapus pengumuman?', 'Pengumuman "' + esc(r.judul) + '" tidak akan tampil lagi bagi warga.', 'Hapus', true).then(function (ok) { if (ok) simpanDanSegarkan(l, 'info.hapus', { id: r.id }, h); }); };
}
function formInfo(r, kat) {
  var berkas = null, rw = Sesi.me.role === 'PENGURUS_RW', adm = Sesi.me.role === 'SUPER_ADMIN';
  var l = UI.laci({ judul: r ? 'Ubah pengumuman' : 'Buat pengumuman', isi: '<div class="ai-kotak"><div class="kepala-ai">' + ic('sparkle') + 'Tulis dengan AI</div><textarea class="input" id="poin-ai" rows="2" placeholder="Tulis poin singkat, mis.: kerja bakti minggu 7 pagi di balai warga, bawa cangkul"></textarea><button class="btn sm" id="btn-ai" type="button">' + ic('sparkle', 'sm') + 'Susun pengumuman</button></div>' +
    '<form class="form" id="f-info">' + UI.medan('judul', 'Judul', { nilai: r && r.judul, wajib: true, maks: 150 }) + UI.medan('isi', 'Isi', { tipe: 'area', nilai: r && r.isi, wajib: true }) +
    '<div class="grid-2">' + UI.medan('kategori', 'Kategori', { tipe: 'select', nilai: r ? r.kategori : kat, opsi: ['Info', 'Agenda', 'Aturan'] }) + (adm ? UI.medan('target', 'Target', { tipe: 'select', nilai: r && r.target, opsi: [['RT', 'RT tertentu'], ['RW', 'Seluruh RW']] }) : '<div class="medan"><label>Target</label><div class="input">' + (rw ? 'Seluruh RW' : 'RT ' + esc(Sesi.me.rt)) + '</div></div>') + '</div>' +
    (adm ? UI.medan('rt', 'RT (bila target RT)', { tipe: 'select', nilai: r && r.rt, opsi: Sesi.boot.daftarRT.map(function (x) { return [x, 'RT ' + x]; }) }) : '') +
    '<div class="grid-2">' + UI.medan('tanggal_mulai', 'Mulai tayang', { tipe: 'date', nilai: r ? r.tanggal_mulai : F.hariIni() }) + UI.medan('tanggal_berakhir', 'Berakhir (opsional)', { tipe: 'date', nilai: r && r.tanggal_berakhir }) + '</div>' +
    '<label class="cek"><input type="checkbox" name="penting" ' + (r && r.penting ? 'checked' : '') + '> Penting — sematkan & kirim notifikasi WA/email</label>' +
    '<label class="unggah" for="in-lamp">' + ic('image') + '<span id="nm-lamp">Lampiran foto/poster (opsional)</span></label><input type="file" id="in-lamp" accept="image/*" hidden></form>',
    kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" id="s-info">' + ic('send') + 'Terbitkan</button>' });
  $('#in-lamp', l.el).onchange = function (e) { kompresFoto(e.target.files[0]).then(function (f) { berkas = f; $('#nm-lamp', l.el).textContent = 'Lampiran siap (' + f.kb + ' KB)'; }, UI.galat); };
  $('#btn-ai', l.el).onclick = function (e) {
    UI.sibuk(e.currentTarget, T('ai.tulisPengumuman', { poin: $('#poin-ai', l.el).value, kategori: $('[name=kategori]', l.el).value }, { tanpaEpoch: true })).then(function (x) {
      $('[name=judul]', l.el).value = x.judul; $('[name=isi]', l.el).value = x.isi; UI.toast('Draf dari AI siap — periksa sebelum menerbitkan.', 'ok');
    }, UI.galat);
  };
  $('#s-info', l.el).onclick = function (e) { var d = UI.formData($('#f-info', l.el)); if (r) d.id = r.id; if (berkas) d.berkas = { data: berkas.data, mime: berkas.mime, nama: 'lampiran' }; simpanDanSegarkan(l, 'info.simpan', d, e.currentTarget); };
}
function daftarAgenda(d) {
  if (!d.length) return '<div class="kartu">' + kosong('Belum ada agenda.', 'calendar') + '</div>';
  return '<div class="grid-3">' + d.map(function (a) {
    var m = String(a.tanggal).match(/^(\d{4})-(\d{2})-(\d{2})/) || [], hari = new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString('id-ID', { weekday: 'long' });
    return '<div class="kartu baris" style="align-items:flex-start"><div class="kpi tengah" style="width:58px;background:var(--utama-lembut);border-radius:14px;padding:8px 0;color:var(--utama)"><b style="font:700 22px var(--f-judul)">' + (+m[3]) + '</b><span class="kecil">' + BLN[+m[2] - 1] + '</span></div>' +
      '<div class="tumbuh tumpuk rapat"><b>' + esc(a.judul) + '</b><span class="kecil redup2">' + ic('clock', 'sm') + ' ' + esc(hari + ', ' + (a.jam || '—')) + '</span><span class="kecil redup2">' + ic('pin', 'sm') + ' ' + esc(a.lokasi || '-') + '</span>' + (a.deskripsi ? '<span class="kecil">' + esc(a.deskripsi) + '</span>' : '') +
      '<span class="lencana" style="justify-self:start">' + (a.rt ? 'RT ' + esc(a.rt) : 'Tingkat RW') + '</span></div>' + (a.bolehUbah ? '<button class="btn ikon sm" data-ag="' + esc(a.id) + '" aria-label="Ubah agenda">' + ic('edit', 'sm') + '</button>' : '') + '</div>';
  }).join('') + '</div>';
}
function formAgenda(a) {
  var adm = Sesi.me.role === 'SUPER_ADMIN';
  var l = UI.laci({ judul: a ? 'Ubah agenda' : 'Tambah agenda', isi: '<form class="form" id="f-ag">' + UI.medan('judul', 'Kegiatan', { nilai: a && a.judul, wajib: true, contoh: 'Kerja bakti, rapat warga, posyandu…' }) +
    '<div class="grid-2">' + UI.medan('tanggal', 'Tanggal', { tipe: 'date', nilai: a && a.tanggal, wajib: true }) + UI.medan('jam', 'Jam', { tipe: 'time', nilai: a && a.jam }) + '</div>' + UI.medan('lokasi', 'Lokasi', { nilai: a && a.lokasi }) + UI.medan('deskripsi', 'Keterangan', { tipe: 'area', nilai: a && a.deskripsi }) +
    (adm ? '<div class="grid-2">' + UI.medan('target', 'Target', { tipe: 'select', opsi: [['RT', 'RT'], ['RW', 'Seluruh RW']], nilai: a && !a.rt ? 'RW' : 'RT' }) + UI.medan('rt', 'RT', { tipe: 'select', nilai: a && a.rt, opsi: Sesi.boot.daftarRT.map(function (x) { return [x, 'RT ' + x]; }) }) + '</div>' : '') + '</form>',
    kaki: (a ? '<button class="btn bahaya" id="h-ag">' + ic('trash') + 'Hapus</button><span class="tumbuh"></span>' : '') + '<button class="btn" data-tutup>Batal</button><button class="btn utama" id="s-ag">' + ic('check') + 'Simpan</button>' });
  $('#s-ag', l.el).onclick = function (e) { var d = UI.formData($('#f-ag', l.el)); if (a) d.id = a.id; simpanDanSegarkan(l, 'agenda.simpan', d, e.currentTarget); };
  var h = $('#h-ag', l.el); if (h) h.onclick = function () { UI.konfirmasi('Hapus agenda?', esc(a.judul), 'Hapus', true).then(function (ok) { if (ok) simpanDanSegarkan(l, 'agenda.hapus', { id: a.id }, h); }); };
}

/* ------------------------------ Pengaduan ------------------------------ */
var KAT_ADUAN = [['fasilitas', 'Fasilitas', 'bolt'], ['kebersihan', 'Kebersihan', 'trash'], ['keamanan', 'Keamanan', 'shield'], ['lainnya', 'Lainnya', 'chat']];
function bolehTanggapi() { return ['KETUA_RT', 'SEKRETARIS', 'SUPER_ADMIN'].indexOf(Sesi.me.role) > -1; }
Router.daftar('pengaduan', {
  judul: 'Pengaduan',
  muat: function (q) { var p = {}; ['status', 'kategori', 'cari', 'halaman'].forEach(function (k) { if (q[k]) p[k] = q[k]; }); return [['aduan.list', p]]; },
  render: function (ctx) {
    var q = ctx.q, p = this.muat(q)[0][1], warga = Sesi.me.role === 'WARGA';
    return Q('aduan.list', p).then(function (h) {
      if (ctx.basi()) return;
      var f = h.facet, pilih = ctx.sub || (!warga && window.innerWidth >= 1024 && h.rows[0] ? h.rows[0].id : '');
      ctx.el.innerHTML = '<div class="kepala-hal"><div><h1>' + (warga ? 'Laporan Saya' : 'Pengaduan & Aspirasi Warga') + '</h1><p>' + (f.Open || 0) + ' laporan terbuka • Target tanggapan ≤ ' + esc(Sesi.boot.setelan.TARGET_ADUAN_HARI) + ' hari</p></div><div class="aksi">' +
        (warga ? '<button class="btn utama" data-lapor>' + ic('plus') + 'Buat Laporan</button>' : '<button class="btn" data-rekap>' + ic('download') + 'Unduh Rekap</button>') + '</div></div>' +
        '<div class="dua-kolom' + (warga ? '' : ' lebar') + '"><div class="kolom"><div class="kartu pad-s"><div class="chips">' + [['', 'Semua', f.semua], ['Open', 'Open', f.Open], ['Diproses', 'Diproses', f.Diproses], ['Selesai', 'Selesai', f.Selesai]].map(function (c) { return '<button class="chip ' + ((q.status || '') === c[0] ? 'aktif' : '') + '" data-st="' + c[0] + '">' + c[1] + ' <span class="n">' + (c[2] || 0) + '</span></button>'; }).join('') + '</div></div>' +
        (warga ? (h.rows.length ? '<div class="tumpuk">' + h.rows.map(function (a) { return '<button class="kartu klik tumpuk rapat" data-a="' + esc(a.id) + '" style="text-align:left;border:0;width:100%;font:inherit;color:inherit"><div class="baris antara"><b>' + esc(a.judul) + '</b>' + lencana(a.status) + '</div><span class="kecil redup2">' + esc(cap(a.kategori)) + ' · ' + F.tglJam(a.created_at) + '</span>' + (a.tanggapan ? '<div class="catatan">' + ic('chat') + '<span><b>' + esc(a.ditangani_oleh) + ':</b> ' + esc(a.tanggapan) + '</span></div>' : '') + '</button>'; }).join('') + '</div>' : '<div class="kartu">' + kosong('Belum ada laporan. Ada fasilitas rusak atau masalah lingkungan? Laporkan di sini.', 'alert', '<button class="btn utama" data-lapor>' + ic('plus') + 'Buat Laporan</button>') + '</div>') :
          '<div class="kartu p0"><div class="tabel-wrap"><table class="tabel"><thead><tr><th>Pelapor & Judul</th><th class="sembunyi-hp">Kategori</th><th>Umur</th><th>Status</th></tr></thead><tbody>' +
          (h.rows.length ? h.rows.map(function (a) { return '<tr class="klik ' + (a.id === pilih ? 'pilih' : '') + '" data-a="' + esc(a.id) + '" tabindex="0"><td><div class="orang">' + ava(a.pelapor, 'sm') + '<div><b>' + esc(a.judul) + '</b><span>' + esc(a.pelapor + (a.blok_nomor ? ' • ' + a.blok_nomor : '')) + '</span></div></div></td><td class="sembunyi-hp">' + esc(cap(a.kategori)) + '</td><td class="waktu-umur' + (a.terlambat ? ' turun' : '') + '">' + F.umur(a.umurJam) + '</td><td>' + lencana(a.status) + '</td></tr>'; }).join('') : '<tr><td colspan="4">' + kosong('Tidak ada laporan.', 'check-circle') + '</td></tr>') +
          '</tbody></table></div>' + pager(h, 'laporan') + '</div>') + '</div>' +
        (warga ? '' : '<div class="kolom kolom-kanan sembunyi-hp" id="detail-a">' + (pilih ? '<div class="sk" style="height:560px"></div>' : '<div class="kartu">' + kosong('Pilih laporan untuk ditanggapi.', 'chat') + '</div>') + '</div>') + '</div>';
      var muatDetail = function (id, wadah) { wadah.innerHTML = '<div class="sk" style="height:560px"></div>'; Q('aduan.detail', { id: id }).then(function (a) { wadah.innerHTML = htmlDetailAduan(a); pasangDetailAduan(wadah, a); }, function (e) { wadah.innerHTML = '<div class="kartu">' + kosong(e.message, 'alert') + '</div>'; }); };
      if (pilih && !warga && window.innerWidth >= 1024) muatDetail(pilih, $('#detail-a', ctx.el));
      ctx.on('click', '[data-st]', function (e, b) { Router.setQ({ status: b.dataset.st, halaman: '' }); });
      ctx.on('click', '[data-hal]', function (e, b) { Router.setQ({ halaman: b.dataset.hal }); });
      ctx.on('click', '[data-a]', function (e, b) {
        if (warga || window.innerWidth < 1024) { var l = UI.laci({ judul: 'Detail laporan', isi: '' }); return muatDetail(b.dataset.a, l.isi); }
        $$('tr.pilih', ctx.el).forEach(function (x) { x.classList.remove('pilih'); }); b.classList.add('pilih'); muatDetail(b.dataset.a, $('#detail-a', ctx.el));
      });
      ctx.on('click', '[data-lapor]', formLapor);
      ctx.on('click', '[data-rekap]', function () { var rows = h.rows.map(function (a) { return { ID: a.id, Judul: a.judul, Kategori: a.kategori, Pelapor: a.pelapor, Status: a.status, Dibuat: a.created_at, 'Umur (jam)': a.umurJam, Tanggapan: a.tanggapan, Petugas: a.ditangani_oleh, Selesai: a.tanggal_selesai }; }); Ekspor.xlsx(rows, 'Rekap pengaduan'); });
      if (q.baru && warga) { history.replaceState(null, '', '#/pengaduan'); formLapor(); }
    });
  }
});
function htmlDetailAduan(a) {
  var akhir = (a.riwayat || []).slice(-1)[0] || {};
  return '<div class="kartu tumpuk"><div class="baris antara"><span class="mono redup">#' + esc(a.id) + '</span>' + lencana(a.status) + '</div><div><h3>' + esc(a.judul) + '</h3><div class="kecil redup2">' + esc(a.pelapor + (a.blok_nomor ? ' • ' + a.blok_nomor : '') + ' • ' + cap(a.kategori)) + '</div></div>' +
    (a.link_foto ? '<div id="foto-a" class="sk" style="height:200px"></div>' : '') + '<p style="white-space:pre-wrap">' + esc(a.deskripsi) + '</p>' +
    (a.riwayat && a.riwayat.length > 1 ? '<div class="kartu pad-s" style="box-shadow:none;border:1px solid var(--garis)"><b class="kecil">Tanggapan terakhir • ' + esc(akhir.oleh) + ' (' + F.tglJam(akhir.w) + ')</b><p class="kecil" style="margin-top:4px">' + esc(akhir.teks) + '</p></div>' : '') +
    '<details><summary class="kecil redup">Riwayat (' + (a.riwayat || []).length + ')</summary><div class="timeline" style="margin-top:8px">' + (a.riwayat || []).slice().reverse().map(function (r) { return '<div class="tl"><b>' + esc(r.status) + '</b> — ' + esc(r.oleh) + '<span>' + F.tglJam(r.w) + ' · ' + esc(r.teks) + '</span></div>'; }).join('') + '</div></details>' +
    (bolehTanggapi() ? '<div class="form"><div class="medan"><label>Ubah status</label><select id="st-a">' + ['Open', 'Diproses', 'Selesai'].map(function (s) { return '<option ' + (s === a.status ? 'selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +
      '<div class="medan"><label class="baris antara">Tanggapan pengurus <button type="button" class="btn teks sm" id="ai-tg">' + ic('sparkle', 'sm') + 'Draf AI</button></label><textarea id="tg-a" placeholder="Tulis pembaruan penanganan untuk warga…"></textarea></div><button class="btn utama lebar" id="kirim-tg">' + ic('send') + 'Kirim Tanggapan</button></div>' : '') + '</div>';
}
function pasangDetailAduan(w, a) {
  if (a.link_foto) Q('berkas.lihat', { ref: 'aduan', id: a.id }, { ttl: 600000 }).then(function (b) { var f = $('#foto-a', w); if (f) f.outerHTML = '<img src="data:' + b.mime + ';base64,' + b.data + '" alt="Foto laporan ' + esc(a.judul) + '" style="width:100%;border-radius:14px;max-height:280px;object-fit:cover">'; }, function () { var f = $('#foto-a', w); if (f) f.outerHTML = '<div class="catatan waspada">' + ic('image') + '<span>Foto tidak dapat dimuat.</span></div>'; });
  var k = $('#kirim-tg', w); if (!k) return;
  k.onclick = function () { UI.sibuk(k, T('aduan.tanggapi', { id: a.id, status: $('#st-a', w).value, tanggapan: $('#tg-a', w).value }, { lengkap: true })).then(function (r) { UI.toast(r.pesan, 'ok'); var l = w.closest('.lapis'); if (l) l.remove(); Router.tampilkan(true); }, UI.galat); };
  $('#ai-tg', w).onclick = function (e) { UI.sibuk(e.currentTarget, T('ai.draftTanggapan', { id: a.id }, { tanpaEpoch: true })).then(function (r) { $('#tg-a', w).value = r.tanggapan; $('#st-a', w).value = r.statusDisarankan; UI.toast('Draf AI siap — sesuaikan sebelum dikirim.', 'ok'); }, UI.galat); };
}
function formLapor() {
  var foto = null, kat = 'fasilitas';
  var l = UI.laci({ judul: 'Buat laporan', isi: '<form class="form" id="f-lapor"><div class="medan"><label>Kategori</label><div class="chips" id="kat-a">' + KAT_ADUAN.map(function (k) { return '<button type="button" class="chip ' + (k[0] === kat ? 'aktif' : '') + '" data-k="' + k[0] + '">' + ic(k[2], 'sm') + k[1] + '</button>'; }).join('') + '</div></div>' +
    UI.medan('judul', 'Judul singkat', { wajib: true, contoh: 'Mis. Lampu jalan Blok C mati', maks: 120 }) + UI.medan('deskripsi', 'Ceritakan masalahnya', { tipe: 'area', wajib: true, contoh: 'Lokasi, sejak kapan, dampaknya…', maks: 2000 }) +
    '<label class="unggah" for="in-foto">' + ic('camera', 'lg') + '<span id="nm-foto">Ambil foto (opsional)</span><span class="kecil redup">Dikompres otomatis ≤ 2 MB</span><img id="pv-foto" hidden alt="Pratinjau foto"></label><input type="file" id="in-foto" accept="image/*" capture="environment" hidden></form>',
    kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" id="kirim-lapor">' + ic('send') + 'Kirim laporan</button>' });
  $('#kat-a', l.el).onclick = function (e) { var b = e.target.closest('[data-k]'); if (!b) return; kat = b.dataset.k; $$('#kat-a .chip', l.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); };
  $('#in-foto', l.el).onchange = function (e) { kompresFoto(e.target.files[0]).then(function (f) { foto = f; var p = $('#pv-foto', l.el); p.src = f.pratinjau; p.hidden = false; $('#nm-foto', l.el).textContent = 'Foto siap (' + f.kb + ' KB)'; }, UI.galat); };
  $('#kirim-lapor', l.el).onclick = function (e) { var d = UI.formData($('#f-lapor', l.el)); d.kategori = kat; if (foto) d.foto = { data: foto.data, mime: foto.mime }; simpanDanSegarkan(l, 'aduan.buat', d, e.currentTarget); };
}
