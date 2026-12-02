/* WargaHub — hal-surat.js: surat pengantar digital (FR-09 s/d FR-14) + jenis surat & template (gas-doc-engine) */
function paramSurat(q) { var p = {}; ['status', 'cari', 'halaman'].forEach(function (k) { if (q[k]) p[k] = q[k]; }); return p; }
Router.daftar('surat', {
  judul: 'Surat', peran: ['WARGA', 'KETUA_RT', 'SEKRETARIS', 'BENDAHARA', 'SUPER_ADMIN'],
  muat: function (q) { return [['surat.list', paramSurat(q)], ['surat.jenis', {}]]; },
  render: function (ctx) {
    var q = ctx.q, warga = Sesi.me.role === 'WARGA';
    if (q.tab === 'jenis' && Sesi.me.role === 'SUPER_ADMIN') return halJenisSurat(ctx);
    return Promise.all([Q('surat.list', paramSurat(q)), Q('surat.jenis', {})]).then(function (h) {
      if (ctx.basi()) return;
      var L = h[0], J = h[1], f = L.facet;
      ctx.el.innerHTML = '<div class="kepala-hal"><div><h1>' + (warga ? 'Surat Saya' : 'Surat Pengantar') + '</h1><p>' + (warga ? 'Ajukan surat pengantar dari rumah. Target selesai ≤ ' + esc(Sesi.boot.setelan.TARGET_SURAT_JAM) + ' jam.' : 'Alur: Diajukan → Diproses (Sekretaris) → Disetujui (Ketua RT) → Selesai') + '</p></div><div class="aksi">' +
        (Sesi.me.role === 'SUPER_ADMIN' ? '<a class="btn" href="#/surat?tab=jenis">' + ic('gear') + 'Jenis & Template</a>' : '') +
        (warga || Sesi.me.role === 'SEKRETARIS' || Sesi.me.role === 'SUPER_ADMIN' ? '<button class="btn utama" data-ajukan>' + ic('plus') + (warga ? 'Ajukan Surat' : 'Buat untuk warga') + '</button>' : '') + '</div></div>' +
        '<div class="kartu pad-s"><div class="baris"><label class="cari tumbuh" style="max-width:320px">' + ic('search', 'sm') + '<input id="cari-s" placeholder="Cari nama, nomor, jenis…" value="' + esc(q.cari || '') + '" aria-label="Cari surat"></label><div class="chips">' +
        [['', 'Semua', f.semua], ['aktif', 'Berjalan', (f.Diajukan || 0) + (f.Diproses || 0) + (f.Disetujui || 0)], ['Diajukan', 'Diajukan', f.Diajukan], ['Diproses', 'Diproses', f.Diproses], ['Selesai', 'Selesai', f.Selesai], ['Ditolak', 'Ditolak', f.Ditolak]].map(function (c) {
          return '<button class="chip ' + ((q.status || '') === c[0] ? 'aktif' : '') + '" data-st="' + c[0] + '">' + c[1] + ' <span class="n">' + (c[2] || 0) + '</span></button>'; }).join('') + '</div></div></div>' +
        (L.rows.length ? (warga ? '<div class="grid-2">' + L.rows.map(kartuSuratWarga).join('') + '</div>' : '<div class="grid-surat">' + L.rows.map(kartuSurat).join('') + '</div>') + (L.jumlahHalaman > 1 ? '<div class="kartu p0">' + pager(L, 'surat') + '</div>' : '')
          : '<div class="kartu">' + kosong(warga ? 'Belum ada pengajuan. Tekan "Ajukan Surat" untuk memulai.' : 'Tidak ada surat pada filter ini.', 'doc', warga ? '<button class="btn utama" data-ajukan>' + ic('plus') + 'Ajukan Surat</button>' : '') + '</div>');
      var cari = debounce(function (v) { Router.setQ({ cari: v, halaman: '' }); }, 350);
      ctx.on('input', '#cari-s', function (e, el) { cari(el.value.trim()); });
      ctx.on('click', '[data-st]', function (e, b) { Router.setQ({ status: b.dataset.st, halaman: '' }); });
      ctx.on('click', '[data-hal]', function (e, b) { Router.setQ({ halaman: b.dataset.hal }); });
      ctx.on('click', '[data-ajukan]', function () { formAjukan(J); });
      ctx.on('click', '[data-unduh]', function (e, b) { e.preventDefault(); unduhSurat(b.dataset.unduh, b); });
      if (ctx.sub) setTimeout(function () { detailSurat(ctx.sub); }, 0);
      if (q.baru && warga) { history.replaceState(null, '', '#/surat'); formAjukan(J); }
    });
  }
});
function kartuSuratWarga(s) {
  return '<a class="kartu klik tumpuk" href="#/surat/' + esc(s.id) + '" style="text-decoration:none;color:inherit"><div class="baris antara"><div><b>' + esc(s.jenis_surat) + '</b><div class="kecil redup2">' + esc(s.nama_pemohon) + ' • ' + F.tgl(s.tanggal_pengajuan) + '</div></div><span class="mono redup">#' + esc(s.id) + '</span></div>' +
    langkahSurat(s.status) + (s.status === 'Ditolak' ? '<div class="kecil turun">' + esc(s.catatan) + '</div>' : '') +
    (s.status === 'Selesai' ? '<div class="baris antara"><span class="mono kecil">' + esc(s.nomor_surat) + '</span><button class="btn utama sm" data-unduh="' + esc(s.id) + '">' + ic('download', 'sm') + 'Unduh PDF</button></div>' : '') + '</a>';
}
function unduhSurat(id, btn) {
  return UI.sibuk(btn, T('surat.unduh', { id: id }, { tanpaEpoch: true })).then(function (r) { UI.unduhBase64(r.data, r.mime, r.nama); UI.toast('Surat ' + r.nomor + ' diunduh.', 'ok'); }, UI.galat);
}
function formAjukan(J) {
  var warga = Sesi.me.role === 'WARGA', aktif = J.filter(function (j) { return j.aktif; });
  var l = UI.laci({ judul: 'Ajukan surat pengantar', isi: '<form class="form" id="f-srt">' + (warga ? '' : '<div class="medan"><label>Cari KK warga</label><label class="cari">' + ic('search', 'sm') + '<input id="cari-kk" placeholder="Ketik nama kepala keluarga / blok"></label><select name="id_kk" id="pilih-kk"><option value="">— pilih KK —</option></select></div>') +
    UI.medan('jenis_id', 'Jenis surat', { tipe: 'select', opsi: aktif.map(function (j) { return [j.id, j.nama_surat]; }), wajib: true }) +
    '<div class="medan"><label>Atas nama (anggota keluarga) <span class="wajib">*</span></label><select name="id_pemohon" id="pilih-pemohon"><option value="">Memuat…</option></select><div class="bantu">Data identitas terisi otomatis dari profil KK.</div></div>' +
    UI.medan('keperluan', 'Keperluan', { tipe: 'area', wajib: true, contoh: 'Mis. persyaratan membuka rekening bank', maks: 300 }) + '<div id="isian-dinamis" class="form"></div></form>',
    kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" id="kirim-srt">' + ic('send') + 'Kirim pengajuan</button>' });
  var isiPemohon = function (idkk) {
    var sel = $('#pilih-pemohon', l.el); sel.innerHTML = '<option value="">Memuat…</option>';
    if (!warga && !idkk) { sel.innerHTML = '<option value="">— pilih KK dulu —</option>'; return; }
    Q('warga.detail', warga ? {} : { id: idkk }).then(function (d) { sel.innerHTML = d.anggota.filter(function (a) { return a.status === 'aktif'; }).map(function (a) { return '<option value="' + esc(a.id) + '">' + esc(a.nama + ' — ' + a.hubungan_keluarga) + '</option>'; }).join(''); }, function (e) { sel.innerHTML = '<option value="">' + esc(e.message) + '</option>'; });
  };
  var isiDinamis = function () {
    var j = aktif.filter(function (x) { return x.id === $('[name=jenis_id]', l.el).value; })[0];
    aman($('#isian-dinamis', l.el)).innerHTML = (j && j.field_dinamis || []).map(function (f) { return UI.medan('isi_' + f.kunci, f.label, { tipe: f.tipe === 'area' ? 'area' : f.tipe === 'angka' ? 'number' : f.tipe === 'tanggal' ? 'date' : f.tipe === 'pilihan' ? 'select' : 'text', opsi: f.opsi, wajib: f.wajib }); }).join('');
  };
  $('[name=jenis_id]', l.el).onchange = isiDinamis; isiDinamis();
  if (warga) isiPemohon(); else {
    var cari = debounce(function (v) { Q('warga.list', { cari: v, per: 20 }).then(function (h) { aman($('#pilih-kk', l.el)).innerHTML = '<option value="">— ' + h.rows.length + ' KK ditemukan —</option>' + h.rows.map(function (w) { return '<option value="' + esc(w.id) + '">' + esc(w.kepala_keluarga + ' · ' + w.blok_nomor) + '</option>'; }).join(''); }); }, 300);
    $('#cari-kk', l.el).oninput = function (e) { cari(e.target.value.trim()); }; cari('');
    $('#pilih-kk', l.el).onchange = function (e) { isiPemohon(e.target.value); }; isiPemohon('');
  }
  $('#kirim-srt', l.el).onclick = function (e) {
    var d = UI.formData($('#f-srt', l.el)), isian = {};
    Object.keys(d).forEach(function (k) { if (k.indexOf('isi_') === 0) isian[k.slice(4)] = d[k]; });
    UI.sibuk(e.currentTarget, T('surat.ajukan', { jenis_id: d.jenis_id, id_pemohon: d.id_pemohon, keperluan: d.keperluan, isian: isian }, { lengkap: true })).then(function (r) { l.tutup(); UI.toast(r.pesan, 'ok'); Router.ke('#/surat'); }, UI.galat);
  };
}
function detailSurat(id) {
  var l = UI.laci({ judul: 'Detail surat', isi: '<div class="sk" style="height:420px"></div>', saatTutup: function () { if (Router.urai().sub) history.replaceState(null, '', '#/surat'); } });
  Q('surat.detail', { id: id }, { ttl: 0 }).then(function (s) {
    var me = Sesi.me, aksi = [], isian = s.data_isian || {};
    if (s.status === 'Diajukan' && (me.role === 'SEKRETARIS' || me.role === 'SUPER_ADMIN')) aksi.push('<button class="btn bahaya" data-a="tolak">' + ic('x') + 'Tolak</button><button class="btn utama" data-a="proses">' + ic('send') + 'Proses & teruskan</button>');
    if (s.status === 'Diproses' && me.role === 'KETUA_RT') aksi.push('<button class="btn bahaya" data-a="tolak">' + ic('x') + 'Tolak</button><button class="btn utama" data-a="setujui">' + ic('check') + 'Setujui & tanda tangani</button>');
    if (s.status === 'Diproses' && me.role === 'SEKRETARIS') aksi.push('<span class="kecil redup">Menunggu persetujuan Ketua RT</span>');
    if ((s.status === 'Diproses' || s.status === 'Diajukan') && me.role === 'SUPER_ADMIN') aksi.push('<button class="btn" data-a="bypass">' + ic('key') + 'Setujui (bypass)</button>');
    if (s.status === 'Disetujui') aksi.push('<button class="btn" data-a="pdf">' + ic('refresh') + 'Buat PDF sekarang</button>');
    if (s.status === 'Selesai') aksi.push('<button class="btn" data-a="verif">' + ic('qr') + 'Cek verifikasi</button><button class="btn utama" data-a="unduh">' + ic('download') + 'Unduh PDF</button>');
    l.isi.innerHTML = '<div class="baris">' + ava(s.nama_pemohon, 'lg') + '<div class="tumbuh"><h3>' + esc(s.nama_pemohon) + '</h3><div class="kecil redup2">' + esc(s.jenis_surat) + '</div><div class="mono redup">#' + esc(s.id) + (s.nomor_surat ? ' · ' + esc(s.nomor_surat) : '') + '</div></div>' + lencana(s.status) + '</div>' +
      langkahSurat(s.status) + (s.terlambat ? '<div class="catatan bahaya">' + ic('clock') + '<span>Melewati target ' + esc(Sesi.boot.setelan.TARGET_SURAT_JAM) + ' jam (umur ' + F.umur(s.umurJam) + ').</span></div>' : '') +
      '<div class="kartu pad-s tumpuk rapat" style="box-shadow:none;border:1px solid var(--garis)"><div class="label-kecil">Keperluan</div><div>' + esc(s.keperluan) + '</div>' +
      Object.keys(isian).map(function (k) { return '<div class="label-kecil" style="margin-top:6px">' + esc(k.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, function (c) { return c.toUpperCase(); })) + '</div><div>' + esc(isian[k]) + '</div>'; }).join('') + '</div>' +
      (s.catatan ? '<div class="catatan ' + (s.status === 'Ditolak' ? 'bahaya' : '') + '">' + ic('info') + '<span>' + esc(s.catatan) + '</span></div>' : '') +
      (s.metode_ttd ? '<div class="catatan ok">' + ic('shield') + '<span>Ditandatangani ' + esc(s.disetujui_oleh) + ' · ' + esc(s.metode_ttd) + ' · ' + F.tglJam(s.tanggal_setuju) + (s.kode_verifikasi ? '<br>Kode verifikasi <b class="mono">' + esc(s.kode_verifikasi) + '</b>' : '') + '</span></div>' : '') +
      '<b>Riwayat</b><div class="timeline">' + (s.riwayat || []).slice().reverse().map(function (r) { return '<div class="tl"><b>' + esc(r.aksi) + '</b> — ' + esc(r.oleh) + '<span>' + F.tglJam(r.w) + (r.catatan ? ' · ' + esc(r.catatan) : '') + '</span></div>'; }).join('') + '</div>';
    if (aksi.length) { var k = document.createElement('div'); k.className = 'laci-kaki'; k.innerHTML = aksi.join(''); l.el.querySelector('.laci').appendChild(k); }
    l.el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return;
      var selesai = function (r) { l.tutup(); UI.toast(r.pesan || 'Tersimpan.', 'ok'); if (r.data && r.data.dok) T('dok.proses', {}, { diam: true }).then(function (h) { if (h.hasil.some(function (x) { return x.ok; })) UI.toast('PDF surat terbit ✓', 'ok'); Router.tampilkan(true); }, function () { }); Router.tampilkan(true); };
      var a = b.dataset.a;
      if (a === 'proses') UI.tanya('Proses surat', 'Catatan untuk Ketua RT (opsional)', { area: true, ok: 'Teruskan' }).then(function (c) { if (c !== null) UI.sibuk(b, T('surat.proses', { id: s.id, catatan: c }, { lengkap: true })).then(selesai, UI.galat); });
      if (a === 'tolak') UI.tanya('Tolak pengajuan', 'Alasan (dikirim ke warga)', { area: true, ok: 'Tolak', bahaya: true, contoh: 'Mis. mohon perbarui data KK terlebih dahulu' }).then(function (c) { if (c !== null) UI.sibuk(b, T('surat.tolak', { id: s.id, alasan: c }, { lengkap: true })).then(selesai, UI.galat); });
      if (a === 'setujui') {
        if (!Sesi.me.punyaPin) return UI.konfirmasi('PIN belum diatur', 'Persetujuan surat memakai PIN 6 angka sebagai tanda tangan elektronik. Atur PIN di Profil dulu.', 'Atur PIN').then(function (ok) { if (ok) { l.tutup(); Router.ke('#/profil'); } });
        UI.tanya('Tanda tangani surat', 'PIN tanda tangan (6 angka)', { tipe: 'password', pola: true, ok: 'Setujui', bantu: 'Nomor surat dibuat otomatis dan PDF ber-QR diterbitkan.' }).then(function (pin) { if (pin) UI.sibuk(b, T('surat.setujui', { id: s.id, pin: pin }, { lengkap: true })).then(selesai, UI.galat); });
      }
      if (a === 'bypass') UI.tanya('Setujui atas nama Ketua RT', 'Alasan bypass (tercatat di audit & halaman verifikasi)', { area: true, ok: 'Setujui' }).then(function (c) { if (c) UI.sibuk(b, T('surat.setujui', { id: s.id, bypass: true, alasan: c }, { lengkap: true })).then(selesai, UI.galat); });
      if (a === 'pdf') UI.sibuk(b, T('dok.proses', {})).then(function (h) { l.tutup(); UI.toast(h.diproses ? 'PDF diproses.' : 'Tidak ada antrean PDF.', 'ok'); Router.tampilkan(true); }, UI.galat);
      if (a === 'unduh') unduhSurat(s.id, b);
      if (a === 'verif') window.open('#/v/' + encodeURIComponent(s.kode_verifikasi), '_blank');
    });
  }, function (e) { l.isi.innerHTML = kosong(e.message, 'alert'); });
}

/* ----- Super Admin: jenis surat & template Google Docs ----- */
function halJenisSurat(ctx) {
  return Q('surat.jenis', { semua: true }).then(function (J) {
    if (ctx.basi()) return;
    ctx.el.innerHTML = '<div class="kepala-hal"><div><a class="btn teks sm" href="#/surat">' + ic('chev-l', 'sm') + 'Surat</a><h1>Jenis Surat & Template</h1><p>Template Google Docs memakai penanda seperti <span class="mono">{{NAMA}}</span>, <span class="mono">{{NIK}}</span>, <span class="mono">{{NOMOR}}</span>, <span class="mono">{{QR}}</span>. Kolom isian tambahan dibuat otomatis dari hasil pindai.</p></div>' +
      '<div class="aksi"><button class="btn utama" data-js-baru>' + ic('plus') + 'Jenis baru</button></div></div>' +
      '<div class="kartu p0"><div class="tabel-wrap"><table class="tabel"><thead><tr><th>Kode</th><th>Nama surat</th><th>Template</th><th>Kolom tambahan</th><th>Status</th><th></th></tr></thead><tbody>' +
      J.map(function (j) { return '<tr><td class="mono">' + esc(j.kode) + '</td><td class="tebal">' + esc(j.nama_surat) + '</td><td>' + (j.id_template_docs ? '<a href="https://docs.google.com/document/d/' + esc(j.id_template_docs) + '/edit" target="_blank" rel="noopener">' + ic('link', 'sm') + ' Template sendiri</a>' : '<span class="redup">Template bawaan</span>') + '</td><td>' + (j.field_dinamis.map(function (f) { return '<span class="lencana">' + esc(f.label) + '</span>'; }).join(' ') || '<span class="redup">—</span>') + '</td><td>' + lencana(j.aktif ? 'Aktif' : 'Nonaktif') + '</td><td><button class="btn ikon sm" data-js="' + esc(j.id) + '" aria-label="Ubah">' + ic('edit', 'sm') + '</button></td></tr>'; }).join('') +
      '</tbody></table></div></div><div class="catatan">' + ic('info') + '<span>Template bawaan dibuat otomatis saat setup (folder Drive <b>WargaHub/Template_Surat</b>). Salin dan ubah tampilannya di Google Docs, lalu tempel URL-nya di jenis surat. Master template tidak pernah diubah aplikasi.</span></div>';
    ctx.on('click', '[data-js],[data-js-baru]', function (e, b) { formJenis(b.dataset.js ? J.filter(function (x) { return x.id === b.dataset.js; })[0] : null); });
  });
}
function formJenis(j) {
  var fields = (j && j.field_dinamis || []).slice();
  var l = UI.laci({ judul: j ? 'Ubah jenis surat' : 'Jenis surat baru', lebar: true, isi: '<form class="form" id="f-js"><div class="grid-2">' + UI.medan('kode', 'Kode (untuk nomor surat)', { nilai: j && j.kode, mono: true, maks: 8, wajib: true }) + UI.medan('nama_surat', 'Nama surat', { nilai: j && j.nama_surat, wajib: true }) + '</div>' +
    '<div class="medan"><label>URL template Google Docs (opsional)</label><div class="baris"><input class="input tumbuh" name="id_template_docs" value="' + esc(j && j.id_template_docs ? 'https://docs.google.com/document/d/' + j.id_template_docs + '/edit' : '') + '" placeholder="https://docs.google.com/document/d/…"><button class="btn" type="button" id="pindai">' + ic('search') + 'Pindai</button></div><div class="bantu">Kosongkan untuk memakai template bawaan.</div></div>' +
    '<div id="hasil-pindai"></div><div class="judul-bagian"><b>Kolom isian tambahan</b><button type="button" class="btn teks sm" id="f-tambah">' + ic('plus', 'sm') + 'Kolom</button></div><div id="daftar-f" class="tumpuk rapat"></div>' +
    '<label class="cek"><input type="checkbox" name="aktif" ' + (!j || j.aktif ? 'checked' : '') + '> Aktif (bisa dipilih warga)</label></form>', kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" id="s-js">' + ic('check') + 'Simpan</button>' });
  var gambar = function () {
    aman($('#daftar-f', l.el)).innerHTML = fields.map(function (f, i) { return '<div class="baris" data-i="' + i + '"><input class="input mono" style="max-width:150px" data-k="kunci" value="' + esc(f.kunci) + '" placeholder="KUNCI"><input class="input tumbuh" data-k="label" value="' + esc(f.label) + '" placeholder="Label">' +
      '<select class="input" style="max-width:120px" data-k="tipe">' + ['teks', 'area', 'angka', 'tanggal'].map(function (t) { return '<option ' + (f.tipe === t ? 'selected' : '') + '>' + t + '</option>'; }).join('') + '</select><label class="cek kecil"><input type="checkbox" data-k="wajib" ' + (f.wajib ? 'checked' : '') + '>Wajib</label><button type="button" class="btn ikon sm" data-hapus="' + i + '">' + ic('trash', 'sm') + '</button></div>'; }).join('') || '<div class="kecil redup">Tidak ada kolom tambahan.</div>';
  };
  var baca = function () { $$('#daftar-f [data-i]', l.el).forEach(function (r) { var f = fields[+r.dataset.i]; $$('[data-k]', r).forEach(function (x) { f[x.dataset.k] = x.type === 'checkbox' ? x.checked : x.value.trim(); }); }); };
  gambar();
  $('#f-tambah', l.el).onclick = function () { baca(); fields.push({ kunci: '', label: '', tipe: 'teks', wajib: false }); gambar(); };
  $('#daftar-f', l.el).addEventListener('click', function (e) { var b = e.target.closest('[data-hapus]'); if (b) { baca(); fields.splice(+b.dataset.hapus, 1); gambar(); } });
  $('#pindai', l.el).onclick = function (e) {
    UI.sibuk(e.currentTarget, Q('surat.pindaiTemplate', { url: $('[name=id_template_docs]', l.el).value }, { ttl: 0 })).then(function (h) {
      baca(); h.bidang.forEach(function (b) { if (!fields.some(function (f) { return f.kunci === b.kunci; })) fields.push(b); }); gambar();
      aman($('#hasil-pindai', l.el)).innerHTML = '<div class="catatan ok">' + ic('check-circle') + '<span><b>' + esc(h.nama) + '</b>: ' + h.sistem.length + ' penanda sistem (' + esc(h.sistem.slice(0, 8).join(', ')) + (h.sistem.length > 8 ? '…' : '') + '), ' + h.bidang.length + ' kolom tambahan.' + (h.punyaQR ? '' : ' ⚠ Tidak ada {{QR}} — QR verifikasi tidak akan tercetak.') + '</span></div>';
    }, UI.galat);
  };
  $('#s-js', l.el).onclick = function (e) { baca(); var d = UI.formData($('#f-js', l.el)); d.field_dinamis = fields; if (j) d.id = j.id; simpanDanSegarkan(l, 'surat.jenisSimpan', d, e.currentTarget); };
}
