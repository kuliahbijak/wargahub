/* WargaHub — hal-warga.js: Data Warga & KK (pengurus) dan Keluarga Saya (warga). FR-04 s/d FR-08 */
var HUBUNGAN = ['Kepala Keluarga', 'Istri', 'Suami', 'Anak', 'Menantu', 'Cucu', 'Orang Tua', 'Mertua', 'Famili Lain', 'Lainnya'];
var AGAMA = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu', 'Lainnya'];
var KAWIN = ['Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati'];
function bolehTulisWarga() { return ['SEKRETARIS', 'SUPER_ADMIN'].indexOf(Sesi.me.role) > -1; }
function bolehVerif() { return ['KETUA_RT', 'SEKRETARIS', 'SUPER_ADMIN'].indexOf(Sesi.me.role) > -1; }
function paramWarga(q) { var p = {}; ['cari', 'status_hunian', 'verifikasi', 'status_aktif', 'halaman', 'rt'].forEach(function (k) { if (q[k]) p[k] = q[k]; }); return p; }

Router.daftar('warga', {
  judul: 'Data Warga', peran: ['KETUA_RT', 'SEKRETARIS', 'BENDAHARA', 'SUPER_ADMIN'],
  muat: function (q) { var x = [['warga.list', paramWarga(q)]]; if (q.id) x.push(['warga.detail', { id: q.id }]); return x; },
  render: function (ctx) {
    var q = ctx.q, p = paramWarga(q);
    return Q('warga.list', p).then(function (h) {
      if (ctx.basi()) return;
      var pilih = q.id || (h.rows[0] && window.innerWidth >= 1024 ? h.rows[0].id : '');
      var f = h.facet, filter = q.verifikasi === 'Menunggu' ? 'menunggu' : q.status_hunian || (q.status_aktif === 'Pindah' ? 'pindah' : '');
      ctx.el.innerHTML = '<div class="kepala-hal"><div><h1>Data Warga & Keluarga</h1><p>' + f.total + ' Kartu Keluarga terdaftar • ' + esc(Sesi.me.rt ? 'RT ' + Sesi.me.rt + ' / ' : '') + 'RW ' + esc(Sesi.boot.setelan.NAMA_RW) + '</p></div><div class="aksi">' +
        (Sesi.me.role !== 'BENDAHARA' ? '<button class="btn" data-ekspor="xlsx">' + ic('sheet') + 'Unduh Excel</button><button class="btn" data-ekspor="pdf">' + ic('pdf') + 'Unduh PDF</button>' : '') +
        (bolehTulisWarga() ? '<button class="btn" data-impor>' + ic('upload') + 'Impor</button><button class="btn utama" data-tambah>' + ic('plus') + 'Tambah Warga</button>' : '') + '</div></div>' +
        '<div class="dua-kolom lebar"><div class="kolom"><div class="kartu pad-s"><div class="baris"><label class="cari tumbuh" style="max-width:340px">' + ic('search', 'sm') + '<input id="cari-w" placeholder="Cari nama, NIK, blok…" value="' + esc(q.cari || '') + '" aria-label="Cari warga"></label>' +
        '<div class="chips">' + [['', 'Semua', f.total], ['tetap', 'Tetap', f.tetap], ['kontrak', 'Kontrak', f.kontrak], ['kost', 'Kost', f.kost], ['menunggu', 'Menunggu', f.menunggu], ['pindah', 'Pindah']].map(function (c) {
          return '<button class="chip ' + (filter === c[0] ? 'aktif' : '') + '" data-f="' + c[0] + '">' + c[1] + (c[2] != null ? ' <span class="n">' + c[2] + '</span>' : '') + '</button>'; }).join('') + '</div></div></div>' +
        '<div class="kartu p0"><div class="tabel-wrap"><table class="tabel"><thead><tr><th>Kepala Keluarga</th><th class="sembunyi-hp">No. KK</th><th class="sembunyi-hp">Blok / Alamat</th><th>Status</th></tr></thead><tbody>' +
        (h.rows.length ? h.rows.map(function (w) {
          return '<tr class="klik ' + (w.id === pilih ? 'pilih' : '') + '" data-id="' + esc(w.id) + '" tabindex="0"><td><div class="orang">' + ava(w.kepala_keluarga, 'sm') + '<div><b>' + esc(w.kepala_keluarga) + '</b><span>' + w.jumlah + ' anggota • ' + esc(cap(w.status_hunian)) + '</span></div></div></td>' +
            '<td class="mono sembunyi-hp">' + esc(w.no_kk) + '</td><td class="sembunyi-hp">' + esc(w.alamat) + '<div class="kecil redup">' + esc(w.blok_nomor) + '</div></td><td>' +
            (w.status_aktif !== 'Aktif' ? lencana('Pindah', w.status_aktif) : w.status_verifikasi === 'Terverifikasi' ? lencana('Aktif') : lencana(w.status_verifikasi === 'Ditolak' ? 'Ditolak' : 'Menunggu', w.status_verifikasi)) + '</td></tr>';
        }).join('') : '<tr><td colspan="4">' + kosong('Tidak ada KK yang cocok.', 'users') + '</td></tr>') + '</tbody></table></div>' + pager(h, 'KK') + '</div></div>' +
        '<div class="kolom kolom-kanan sembunyi-hp" id="detail-kk">' + (pilih ? '<div class="sk" style="height:520px"></div>' : '<div class="kartu">' + kosong('Pilih KK untuk melihat detail.', 'users') + '</div>') + '</div></div>';
      if (pilih && window.innerWidth >= 1024) Q('warga.detail', { id: pilih }).then(function (d) { if (!ctx.basi()) aman($('#detail-kk', ctx.el)).innerHTML = htmlDetailKK(d, false); }, function (e) { aman($('#detail-kk', ctx.el)).innerHTML = '<div class="kartu">' + kosong(e.message, 'alert') + '</div>'; });
      var cari = debounce(function (v) { Router.setQ({ cari: v, halaman: '' }); }, 350);
      ctx.on('input', '#cari-w', function (e, el) { cari(el.value.trim()); });
      ctx.on('click', '[data-f]', function (e, b) { var v = b.dataset.f; Router.setQ({ status_hunian: ['tetap', 'kontrak', 'kost'].indexOf(v) > -1 ? v : '', verifikasi: v === 'menunggu' ? 'Menunggu' : '', status_aktif: v === 'pindah' ? 'Pindah' : '', halaman: '' }); });
      ctx.on('click', 'tr[data-id]', function (e, tr) {
        if (window.innerWidth < 1024) return bukaDetailKK(tr.dataset.id);
        $$('tr.pilih', ctx.el).forEach(function (x) { x.classList.remove('pilih'); }); tr.classList.add('pilih');
        history.replaceState(null, '', '#/warga?' + Object.keys(Object.assign({}, q, { id: tr.dataset.id })).map(function (k) { return k + '=' + encodeURIComponent(Object.assign({}, q, { id: tr.dataset.id })[k]); }).join('&'));
        var box = $('#detail-kk', ctx.el); box.innerHTML = '<div class="sk" style="height:520px"></div>';
        Q('warga.detail', { id: tr.dataset.id }).then(function (d) { box.innerHTML = htmlDetailKK(d, false); });
      });
      ctx.on('keydown', 'tr[data-id]', function (e, tr) { if (e.key === 'Enter') tr.click(); });
      ctx.on('click', '[data-hal]', function (e, b) { Router.setQ({ halaman: b.dataset.hal }); });
      ctx.on('click', '[data-tambah]', function () { formKK(null); });
      ctx.on('click', '[data-impor]', formImpor);
      ctx.on('click', '[data-ekspor]', function (e, b) { UI.sibuk(b, T('warga.ekspor', {}, { tanpaEpoch: true })).then(function (rows) { b.dataset.ekspor === 'xlsx' ? Ekspor.xlsx(rows, 'Data Warga RT ' + (Sesi.me.rt || 'semua')) : Ekspor.pdf('Data Warga RT ' + (Sesi.me.rt || 'semua'), rows.map(function (r) { return { 'No KK': r['No KK'], Nama: r.Nama, NIK: r.NIK, Hubungan: r.Hubungan, JK: r.JK, 'Tgl Lahir': r['Tanggal Lahir'], Blok: r.Blok }; })); }, UI.galat); });
      pasangAksiDetail(ctx.el);
      if (q.baru && bolehTulisWarga()) { Router.setQ({ baru: '' }); formKK(null); }
    });
  }
});
function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
function pager(h, unit) {
  return '<div class="kaki-tabel"><span>Menampilkan ' + (h.total ? ((h.halaman - 1) * h.per + 1) + '–' + Math.min(h.total, h.halaman * h.per) : 0) + ' dari ' + h.total + ' ' + unit + '</span><div class="baris rapat">' +
    '<button class="btn sm" data-hal="' + (h.halaman - 1) + '" ' + (h.halaman <= 1 ? 'disabled' : '') + '>' + ic('chev-l', 'sm') + 'Sebelumnya</button><button class="btn sm" data-hal="' + (h.halaman + 1) + '" ' + (h.halaman >= h.jumlahHalaman ? 'disabled' : '') + '>Berikutnya' + ic('chev-r', 'sm') + '</button></div></div>';
}

function htmlDetailKK(d, warga) {
  var k = d.kk, tulis = warga || bolehTulisWarga();
  return '<div class="kartu tumpuk" data-kk="' + esc(k.id) + '"><div class="baris">' + ava(k.kepala_keluarga, 'lg') + '<div class="tumbuh"><h3>' + esc(k.kepala_keluarga) + '</h3><div class="kecil redup">KK</div><div class="mono">' + esc(k.no_kk) + '</div><div class="kecil redup2">' + esc(k.blok_nomor + ' • ' + cap(k.status_hunian)) + (k.rt ? ' • RT ' + esc(k.rt) : '') + '</div></div>' +
    (k.status_verifikasi === 'Terverifikasi' ? lencana('Terverifikasi') : lencana(k.status_verifikasi === 'Ditolak' ? 'Ditolak' : 'Menunggu', k.status_verifikasi)) + '</div>' +
    (k.catatan_verifikasi && k.status_verifikasi !== 'Terverifikasi' ? '<div class="catatan waspada">' + ic('info') + '<span>' + esc(k.catatan_verifikasi) + '</span></div>' : '') +
    '<div class="judul-bagian"><b>Anggota Keluarga (' + d.anggota.length + ')</b>' + (tulis ? '<button class="btn teks sm" data-agt-baru>' + ic('plus', 'sm') + 'Tambah Anggota</button>' : '') + '</div><div class="tumpuk rapat">' +
    d.anggota.map(function (a) {
      return '<div class="kartu pad-s" style="box-shadow:none;border:1px solid var(--garis)"><div class="baris antara"><div><b>' + esc(a.nama) + '</b><div class="kecil redup2">' + esc(a.hubungan_keluarga + ' • ' + (a.pekerjaan || '-')) + '</div></div>' +
        (a.status !== 'aktif' ? lencana('Pindah', cap(a.status)) : a.nikValid ? lencana('Aktif') : lencana('Perlu Cek')) + '</div>' +
        '<div class="baris" style="margin-top:8px"><span class="input mono tumbuh" style="min-height:38px;display:flex;align-items:center">' + esc(a.nik) + '</span>' + (tulis ? '<button class="btn ikon sm" data-agt="' + esc(a.id) + '" aria-label="Ubah ' + esc(a.nama) + '">' + ic('edit', 'sm') + '</button>' : '') + '</div>' +
        (!a.nikValid ? '<div class="kecil turun" style="margin-top:4px">NIK harus tepat 16 digit angka (saat ini ' + String(a.nik).replace(/\D/g, '').length + ' digit).</div>' : '') +
        '<div class="kecil redup" style="margin-top:4px">' + esc([a.jenis_kelamin, [a.tempat_lahir, F.tgl(a.tanggal_lahir)].filter(Boolean).join(', '), a.agama].filter(Boolean).join(' • ')) + '</div></div>';
    }).join('') + '</div>' +
    (d.mutasi.length ? '<b>Riwayat Mutasi</b><div class="timeline">' + d.mutasi.slice(0, 8).map(function (m) { return '<div class="tl"><b>' + esc(cap(m.jenis.replace('_', ' '))) + ' — ' + esc(m.nama) + '</b><span>' + F.tgl(m.tanggal) + ' • ' + esc(m.keterangan || ('Dicatat oleh ' + m.dicatat_oleh)) + '</span></div>'; }).join('') + '</div>' : '') +
    (warga ? '<button class="btn" data-kk-ubah>' + ic('edit') + 'Perbarui data KK</button>' :
      '<div class="baris">' + (bolehTulisWarga() ? '<button class="btn sm" data-kk-ubah>' + ic('edit', 'sm') + 'Ubah</button><button class="btn sm" data-mutasi>' + ic('swap', 'sm') + 'Catat Mutasi</button>' : '') +
      (d.akun.length ? '<span class="kecil redup">' + ic('user', 'sm') + ' ' + esc(d.akun.map(function (x) { return x.email; }).join(', ')) + '</span>' : '') + '</div>' +
      (bolehVerif() && k.status_verifikasi !== 'Terverifikasi' ? '<div class="grid-2 tetap2"><button class="btn bahaya" data-verif="tolak">' + ic('x') + 'Tolak</button><button class="btn utama" data-verif="ok">' + ic('check') + 'Verifikasi</button></div>' : '')) + '</div>';
}
function bukaDetailKK(id) {
  var l = UI.laci({ judul: 'Detail Keluarga', isi: '<div class="sk" style="height:480px"></div>' });
  Q('warga.detail', { id: id }).then(function (d) { l.isi.innerHTML = htmlDetailKK(d, Sesi.me.role === 'WARGA'); pasangAksiDetail(l.el, l); }, function (e) { l.isi.innerHTML = kosong(e.message, 'alert'); });
}
function pasangAksiDetail(root, laci) {
  if (root._aksiKK) return; root._aksiKK = true;
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-agt],[data-agt-baru],[data-kk-ubah],[data-mutasi],[data-verif]'); if (!b) return;
    var box = b.closest('[data-kk]'), id = box && box.dataset.kk;
    var ambil = function () { return Q('warga.detail', { id: id }); };
    if (b.dataset.verif) {
      var ok = b.dataset.verif === 'ok';
      (ok ? Promise.resolve('') : UI.tanya('Tolak data KK', 'Alasan (dikirim ke warga)', { area: true, ok: 'Tolak', bahaya: true, contoh: 'Mis. foto KK buram, mohon perbarui nomor KK' })).then(function (alasan) {
        if (alasan === null) return;
        UI.sibuk(b, T('warga.verifikasi', { id: id, keputusan: ok ? 'Terverifikasi' : 'Ditolak', catatan: alasan })).then(function () { UI.toast(ok ? 'KK terverifikasi. Akun warga aktif.' : 'Dikembalikan ke warga.', 'ok'); if (laci) laci.tutup(); Router.tampilkan(true); }, UI.galat);
      });
    } else if ('agtBaru' in b.dataset || b.dataset.agt) ambil().then(function (d) { formAnggota(d, b.dataset.agt ? d.anggota.filter(function (a) { return a.id === b.dataset.agt; })[0] : null); });
    else if ('kkUbah' in b.dataset) ambil().then(function (d) { formKK(d.kk); });
    else if ('mutasi' in b.dataset) ambil().then(formMutasi);
  });
}
function simpanDanSegarkan(l, aksi, data, btn) {
  return UI.sibuk(btn, T(aksi, data, { lengkap: true })).then(function (r) { l.tutup(); UI.toast(r.pesan || 'Tersimpan.', 'ok'); Router.tampilkan(true); return r; }, UI.galat);
}
function formKK(kk) {
  var baru = !kk, adm = Sesi.me.role === 'SUPER_ADMIN', warga = Sesi.me.role === 'WARGA';
  var l = UI.laci({ judul: baru ? 'Tambah Kartu Keluarga' : 'Ubah data KK', isi: (warga ? '<div class="catatan">' + ic('info') + '<span>Perubahan akan diverifikasi pengurus RT sebelum berlaku.</span></div>' : '') + '<form class="form" id="f-kk">' +
    (adm && baru ? UI.medan('rt', 'RT', { tipe: 'select', opsi: Sesi.boot.daftarRT.map(function (r) { return [r, 'RT ' + r]; }), wajib: true }) : '') +
    UI.medan('no_kk', 'Nomor KK', { nilai: kk && kk.no_kk, mono: true, mode: 'numeric', maks: 16, wajib: true, bantu: '16 digit sesuai Kartu Keluarga' }) + UI.medan('kepala_keluarga', 'Nama kepala keluarga', { nilai: kk && kk.kepala_keluarga, wajib: true }) +
    (baru ? '<div class="grid-2">' + UI.medan('nik_kepala', 'NIK kepala keluarga', { mono: true, mode: 'numeric', maks: 16 }) + UI.medan('jenis_kelamin', 'Jenis kelamin', { tipe: 'select', opsi: ['Laki-laki', 'Perempuan'] }) + '</div>' +
      '<div class="grid-2">' + UI.medan('tanggal_lahir', 'Tanggal lahir', { tipe: 'date' }) + UI.medan('pekerjaan', 'Pekerjaan') + '</div>' : '') +
    UI.medan('alamat', 'Alamat (jalan)', { nilai: kk && kk.alamat, contoh: 'Jl. Melati' }) + '<div class="grid-2">' + UI.medan('blok_nomor', 'Blok / nomor', { nilai: kk && kk.blok_nomor, contoh: 'Blok C-12' }) +
    UI.medan('status_hunian', 'Status hunian', { tipe: 'select', nilai: kk && kk.status_hunian, opsi: [['tetap', 'Tetap'], ['kontrak', 'Kontrak'], ['kost', 'Kost'], ['pendatang', 'Pendatang']] }) + '</div>' +
    '<div class="grid-2">' + UI.medan('no_wa', 'Nomor WhatsApp', { nilai: kk && kk.no_wa, tipe: 'tel', mode: 'tel' }) + UI.medan('email', 'Email', { nilai: kk && kk.email, tipe: 'email' }) + '</div>' +
    (!baru && !warga ? UI.medan('status_aktif', 'Status', { tipe: 'select', nilai: kk.status_aktif, opsi: ['Aktif', 'Pindah', 'Nonaktif'] }) : '') + '</form>',
    kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" id="s-kk">' + ic('check') + 'Simpan</button>' });
  $('#s-kk', l.el).onclick = function (e) { var d = UI.formData($('#f-kk', l.el)); if (kk) d.id = kk.id; simpanDanSegarkan(l, 'warga.simpanKK', d, e.currentTarget); };
}
function formAnggota(d, a) {
  var l = UI.laci({ judul: a ? 'Ubah anggota' : 'Tambah anggota keluarga', isi: '<form class="form" id="f-agt">' + UI.medan('nama', 'Nama lengkap', { nilai: a && a.nama, wajib: true }) +
    UI.medan('nik', 'NIK', { nilai: a && a.nik, mono: true, mode: 'numeric', maks: 16, wajib: true, bantu: 'Tepat 16 digit, tidak boleh sama dengan anggota lain' }) +
    '<div class="grid-2">' + UI.medan('hubungan_keluarga', 'Hubungan', { tipe: 'select', nilai: a ? a.hubungan_keluarga : 'Anak', opsi: HUBUNGAN }) + UI.medan('jenis_kelamin', 'Jenis kelamin', { tipe: 'select', nilai: a && a.jenis_kelamin, opsi: ['Laki-laki', 'Perempuan'] }) + '</div>' +
    '<div class="grid-2">' + UI.medan('tempat_lahir', 'Tempat lahir', { nilai: a && a.tempat_lahir }) + UI.medan('tanggal_lahir', 'Tanggal lahir', { tipe: 'date', nilai: a && a.tanggal_lahir, attr: ' max="' + F.hariIni() + '"' }) + '</div>' +
    '<div class="grid-2">' + UI.medan('agama', 'Agama', { tipe: 'select', nilai: a && a.agama, opsi: AGAMA }) + UI.medan('status_kawin', 'Status perkawinan', { tipe: 'select', nilai: a && a.status_kawin, opsi: KAWIN }) + '</div>' +
    UI.medan('pekerjaan', 'Pekerjaan', { nilai: a && a.pekerjaan }) + '</form>', kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" id="s-agt">' + ic('check') + 'Simpan</button>' });
  $('#s-agt', l.el).onclick = function (e) { var x = UI.formData($('#f-agt', l.el)); if (a) x.id = a.id; else x.id_kk = d.kk.id; simpanDanSegarkan(l, 'warga.simpanAnggota', x, e.currentTarget); };
}
function formMutasi(d) {
  var aktif = d.anggota.filter(function (a) { return a.status === 'aktif'; });
  var l = UI.laci({ judul: 'Catat mutasi — ' + d.kk.kepala_keluarga, isi: '<form class="form" id="f-mut">' + UI.medan('jenis', 'Jenis mutasi', { tipe: 'select', opsi: [['lahir', 'Kelahiran'], ['datang', 'Datang (anggota baru)'], ['pindah', 'Pindah'], ['meninggal', 'Meninggal']] }) +
    '<div id="m-agt">' + UI.medan('id_anggota', 'Anggota', { tipe: 'select', opsi: [['', '— Sekeluarga (pindah) —']].concat(aktif.map(function (a) { return [a.id, a.nama + ' (' + a.hubungan_keluarga + ')']; })) }) + '</div>' +
    '<div id="m-baru" class="form">' + UI.medan('a_nama', 'Nama anggota baru', { wajib: true }) + UI.medan('a_nik', 'NIK', { mono: true, mode: 'numeric', maks: 16, wajib: true }) +
    '<div class="grid-2">' + UI.medan('a_jk', 'Jenis kelamin', { tipe: 'select', opsi: ['Laki-laki', 'Perempuan'] }) + UI.medan('a_hub', 'Hubungan', { tipe: 'select', nilai: 'Anak', opsi: HUBUNGAN }) + '</div>' + UI.medan('a_tempat', 'Tempat lahir') + '</div>' +
    UI.medan('tanggal', 'Tanggal kejadian', { tipe: 'date', nilai: F.hariIni(), attr: ' max="' + F.hariIni() + '"' }) + UI.medan('keterangan', 'Keterangan', { tipe: 'area', contoh: 'Mis. pindah ke Kota Depok' }) + '</form>',
    kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" id="s-mut">' + ic('check') + 'Catat</button>' });
  var jenis = $('[name=jenis]', l.el), atur = function () { var v = jenis.value; $('#m-baru', l.el).hidden = !(v === 'lahir' || v === 'datang'); $('#m-agt', l.el).hidden = v === 'lahir' || v === 'datang'; };
  jenis.onchange = atur; atur();
  $('#s-mut', l.el).onclick = function (e) {
    var x = UI.formData($('#f-mut', l.el)), p = { id_kk: d.kk.id, jenis: x.jenis, tanggal: x.tanggal, keterangan: x.keterangan };
    if (x.jenis === 'lahir' || x.jenis === 'datang') p.anggota = { nama: x.a_nama, nik: x.a_nik, jenis_kelamin: x.a_jk, hubungan_keluarga: x.a_hub, tempat_lahir: x.a_tempat }; else p.id_anggota = x.id_anggota;
    simpanDanSegarkan(l, 'warga.mutasi', p, e.currentTarget);
  };
}
function parseCSV(teks) {
  teks = teks.replace(/^﻿/, ''); var pem = (teks.split('\n')[0].match(/;/g) || []).length > (teks.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  var baris = [], sel = '', row = [], q = false;
  for (var i = 0; i < teks.length; i++) {
    var c = teks[i];
    if (q) { if (c === '"' && teks[i + 1] === '"') { sel += '"'; i++; } else if (c === '"') q = false; else sel += c; }
    else if (c === '"') q = true; else if (c === pem) { row.push(sel); sel = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && teks[i + 1] === '\n') i++; row.push(sel); sel = ''; if (row.join('') !== '') baris.push(row); row = []; } else sel += c;
  }
  row.push(sel); if (row.join('') !== '') baris.push(row);
  var h = (baris.shift() || []).map(function (x) { return x.trim(); });
  return baris.map(function (r) { var o = {}; h.forEach(function (k, j) { o[k] = (r[j] || '').trim(); }); return o; });
}
function formImpor() {
  var adm = Sesi.me.role === 'SUPER_ADMIN', baris = null;
  var l = UI.laci({ judul: 'Impor data warga', lebar: true, isi: '<div class="catatan">' + ic('info') + '<span>Unggah CSV (Simpan Sebagai → CSV dari Excel). Kolom dikenali dari judulnya: <b>No KK, NIK, Nama, Hubungan, JK, Tempat Lahir, Tanggal Lahir, Agama, Pekerjaan, Alamat, Blok, RT, No HP</b>. Aman diulang: KK/NIK yang sudah ada dilewati.</span></div>' +
    '<button class="btn sm" id="tpl-csv">' + ic('download', 'sm') + 'Unduh template CSV</button>' + (adm ? UI.medan('rt', 'RT tujuan (kosong = pakai kolom RT)', { tipe: 'select', opsi: [['', 'Ikuti kolom RT']].concat(Sesi.boot.daftarRT.map(function (r) { return [r, 'RT ' + r]; })) }) : '') +
    '<label class="unggah">' + ic('upload', 'lg') + '<span id="nm-csv">Pilih berkas .csv</span><input type="file" accept=".csv,text/csv" id="in-csv" hidden></label><div id="hasil-impor"></div>',
    kaki: '<button class="btn" id="pindai" disabled>' + ic('search') + 'Pindai (tanpa menyimpan)</button><button class="btn utama" id="jalan" disabled>' + ic('database') + 'Jalankan impor</button>' });
  $('#tpl-csv', l.el).onclick = function () { var b = new Blob(['﻿No KK;NIK;Nama;Hubungan;JK;Tempat Lahir;Tanggal Lahir;Agama;Pekerjaan;Alamat;Blok;RT;No HP\n3201160000000001;3201161212800001;Budi Contoh;Kepala Keluarga;L;Bogor;12/12/1980;Islam;Wiraswasta;Jl. Melati;C-01;03;081234567890\n'], { type: 'text/csv' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'template-impor-warga.csv'; a.click(); };
  $('#in-csv', l.el).onchange = function (e) { var f = e.target.files[0]; if (!f) return; f.text().then(function (t) { baris = parseCSV(t); $('#nm-csv', l.el).textContent = f.name + ' · ' + baris.length + ' baris'; $('#pindai', l.el).disabled = !baris.length; $('#jalan', l.el).disabled = true; }); };
  var jalan = function (dry, btn) {
    var rt = adm ? ($('[name=rt]', l.el) || {}).value : '';
    UI.sibuk(btn, T('warga.impor', { baris: baris, dryRun: dry, rt: rt }, { lengkap: true, tanpaEpoch: dry })).then(function (r) {
      var h = r.data; aman($('#hasil-impor', l.el)).innerHTML = '<div class="kartu pad-s" style="box-shadow:none;border:1px solid var(--garis)"><b>' + esc(r.pesan) + '</b><div class="grid-4 tetap2" style="margin-top:10px">' + [['KK baru', h.kkBaru], ['KK diperbarui', h.kkUpdate], ['Anggota baru', h.anggotaBaru], ['Dilewati', h.dilewati]].map(function (x) { return '<div class="kpi"><span class="label-kecil">' + x[0] + '</span><span class="nilai angka">' + x[1] + '</span></div>'; }).join('') + '</div>' +
        (h.peringatan.length ? '<details style="margin-top:8px"><summary>' + h.peringatan.length + ' peringatan</summary><ul class="kecil">' + h.peringatan.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></details>' : '') + '</div>';
      $('#jalan', l.el).disabled = !dry; if (!dry) { UI.toast('Impor selesai.', 'ok'); Router.tampilkan(true); }
    }, UI.galat);
  };
  $('#pindai', l.el).onclick = function (e) { jalan(true, e.currentTarget); };
  $('#jalan', l.el).onclick = function (e) { UI.konfirmasi('Jalankan impor?', 'Data baru akan ditambahkan. Data yang sudah ada tidak diubah.', 'Jalankan').then(function (ok) { if (ok) jalan(false, e.currentTarget); }); };
}

/* Warga: Keluarga Saya */
Router.daftar('keluarga', {
  judul: 'Keluarga Saya', peran: ['WARGA'], muat: function () { return [['warga.detail', {}]]; },
  render: function (ctx) {
    return Q('warga.detail', {}).then(function (d) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = '<div class="kepala-hal"><div><h1>Keluarga Saya</h1><p>Data Kartu Keluarga & anggota. NIK hanya terlihat oleh Anda dan pengurus RT.</p></div></div><div style="max-width:720px">' + htmlDetailKK(d, true) + '</div>';
      pasangAksiDetail(ctx.el);
    });
  }
});
