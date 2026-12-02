/* WargaHub — hal-admin.js: WA & CRM (gas-notifikasi-wa-crm), Audit Log, Pengaturan (umum, pengguna, keamanan,
   penyedia AI, impor data lama), Profil & PIN. */
var AKSI_SA = ['SUPER_ADMIN'];

/* =============================== WA & CRM =============================== */
Router.daftar('wa', {
  judul: 'WA & CRM', peran: ['KETUA_RT', 'SEKRETARIS', 'SUPER_ADMIN'],
  muat: function (q) { var t = q.tab || 'blast'; return t === 'crm' ? [['crm.list', crmParam(q)]] : t === 'antrean' ? [['notif.queue', {}]] : t === 'konfig' ? [['notif.config', {}]] : [['wa.blastList', {}]]; },
  render: function (ctx) {
    var tab = ctx.q.tab || 'blast', sa = Sesi.me.role === 'SUPER_ADMIN';
    var tabs = [['blast', 'Blast WhatsApp', 'megaphone'], ['crm', 'CRM Kontak', 'users'], ['antrean', 'Antrean & Riwayat', 'clock']].concat(sa ? [['konfig', 'Konfigurasi', 'gear']] : []);
    ctx.el.innerHTML = '<div class="kepala-hal"><div><h1>WhatsApp, Notifikasi & CRM</h1><p>Kirim lewat antrean (tetap jalan walau halaman ditutup). Nomor dideteksi terdaftar WA sebelum blast.</p></div></div>' +
      '<div class="tab-garis">' + tabs.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (tab === t[0] ? 'aktif' : '') + '">' + ic(t[2], 'sm') + t[1] + '</button>'; }).join('') + '</div><div id="isi-wa"></div>';
    ctx.on('click', '[data-tab]', function (e, b) { Router.setQ({ tab: b.dataset.tab, halaman: '' }); });
    var w = $('#isi-wa', ctx.el);
    return ({ blast: tabBlast, crm: tabCRM, antrean: tabAntrean, konfig: tabKonfig })[tab](ctx, w);
  }
});
function crmParam(q) { var p = {}; ['cari', 'segmen', 'statusWA', 'halaman', 'masalah'].forEach(function (k) { if (q[k]) p[k] = q[k]; }); return p; }

function tabBlast(ctx, w) {
  var st = ctx.hst.blast = ctx.hst.blast || { rows: [], ringkas: null, ukuran: 20, jeda: '5', hanyaWA: false, pesan: 'Assalamu\'alaikum {nama},\n\n', judul: '' };
  return Q('wa.blastList', {}).then(function (B) {
    if (ctx.basi()) return;
    var aktif = B.filter(function (b) { return b.Status === 'Berjalan'; })[0];
    w.innerHTML = '<div class="tumpuk" style="margin-top:16px">' + (aktif ? '<div class="kartu tumpuk" id="blast-aktif"><div class="baris antara"><div><h3>' + esc(aktif.Judul) + '</h3><span class="kecil redup2">Batch ' + aktif.UkuranBatch + ' · jeda ' + esc(aktif.JedaDetik) + ' dtk · ' + esc(aktif.Sasaran) + '</span></div>' + lencana('Berjalan') + '</div>' +
      '<div style="height:10px;border-radius:9px;background:var(--kartu-2);overflow:hidden"><i style="display:block;height:100%;width:' + aktif.persen + '%;background:var(--teal)"></i></div><div class="baris antara kecil"><span>Terkirim <b>' + aktif.Terkirim + '</b> · Gagal <b>' + aktif.Gagal + '</b> · Sisa <b>' + aktif.sisa + '</b></span><span>' + aktif.persen + '%</span></div>' +
      '<div class="baris"><button class="btn utama" data-batch="' + esc(aktif.id) + '">' + ic('send') + 'Kirim batch berikutnya sekarang</button><button class="btn bahaya" data-stop="' + esc(aktif.id) + '">' + ic('x') + 'Hentikan</button></div><span class="kecil redup">Server tetap mengirim 1 batch tiap menit walau halaman ditutup.</span></div>' : '') +
      '<div class="dua-kolom" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div class="kartu tumpuk"><h3>1. Pilih sasaran</h3><div class="grid-2">' +
      UI.medan('sumber', 'Sumber', { tipe: 'select', opsi: [['crm', 'Semua kontak CRM'], ['kk', 'Kepala Keluarga'], ['pengurus', 'Pengurus'], ['tunggakan', 'KK yang menunggak'], ['manual', 'Tempel nomor manual']] }) +
      (Sesi.me.role === 'SUPER_ADMIN' ? UI.medan('rt', 'RT', { tipe: 'select', opsi: [['', 'Semua RT']].concat(Sesi.boot.daftarRT.map(function (r) { return [r, 'RT ' + r]; })) }) : '<div></div>') + '</div>' +
      '<div class="medan" id="m-manual" hidden><label>Nomor (satu per baris: 0812…|Nama)</label><textarea id="teks-manual" placeholder="081234567890|Budi\n081298765432|Siti"></textarea></div>' +
      '<div class="baris"><button class="btn" id="muat-p">' + ic('users') + 'Muat penerima</button><button class="btn" id="deteksi">' + ic('whatsapp') + 'Deteksi nomor WA</button></div><div id="ringkas-p"></div>' +
      '<label class="cek"><input type="checkbox" id="hanya-wa" ' + (st.hanyaWA ? 'checked' : '') + '> Kirim hanya ke nomor terdeteksi WhatsApp</label><div class="tabel-wrap" style="max-height:300px;overflow:auto" id="tabel-p"></div></div>' +
      '<div class="kartu tumpuk"><h3>2. Tulis pesan</h3>' + UI.medan('judul_b', 'Judul internal', { nilai: st.judul, contoh: 'Pengingat iuran Desember' }) +
      '<div class="baris rapat">' + ['{nama}', '{institusi}'].map(function (v) { return '<button class="chip" data-var="' + v + '">' + v + '</button>'; }).join('') + '</div><div class="medan"><textarea id="pesan-b" style="min-height:140px">' + esc(st.pesan) + '</textarea></div>' +
      '<div class="label-kecil">Pratinjau</div><div id="pv-wa" style="background:#DCF8C6;color:#111;border-radius:14px 14px 14px 4px;padding:10px 12px;white-space:pre-wrap;font-size:14px;max-width:340px"></div>' +
      '<h3>3. Ukuran batch & jeda</h3><div class="baris"><div class="seg" id="seg-batch">' + [10, 20, 50].map(function (n) { return '<button data-n="' + n + '" class="' + (st.ukuran === n ? 'aktif' : '') + '">' + n + '</button>'; }).join('') + '</div><input class="input" id="jeda-b" style="max-width:120px;min-height:40px" value="' + esc(st.jeda) + '" aria-label="Jeda detik"><span class="kecil redup">detik (boleh acak "3-8")</span></div>' +
      '<div class="kecil redup2" id="estimasi"></div><button class="btn utama besar" id="mulai-b">' + ic('send') + 'Mulai Blast</button>' +
      '<div class="catatan waspada">' + ic('alert') + '<span>Anti-banned: mulai dengan batch 10, jeda acak ≥ 5 detik, dan hindari tautan sama ke ratusan orang dalam 1 jam.</span></div></div></div>' +
      '<div class="kartu p0"><div class="kartu-h" style="padding:18px 18px 0"><h3>Riwayat blast</h3></div><div class="tabel-wrap"><table class="tabel"><thead><tr><th>Judul</th><th>Penerima</th><th>Progres</th><th>Status</th><th></th></tr></thead><tbody>' +
      (B.map(function (b) { return '<tr><td><b>' + esc(b.Judul) + '</b><div class="kecil redup">' + F.tglJam(b.Tanggal) + '</div></td><td class="angka">' + b.Total + '</td><td class="angka">' + b.Terkirim + ' ✓ · ' + b.Gagal + ' ✗ (' + b.persen + '%)</td><td>' + lencana(b.Status) + '</td><td><a class="btn sm" href="#/wa?tab=antrean" data-pantau="' + esc(b.id) + '">Pantau</a></td></tr>'; }).join('') || '<tr><td colspan="5">' + kosong('Belum ada blast.', 'megaphone') + '</td></tr>') + '</tbody></table></div></div></div>';
    var gambarPenerima = function () {
      var r = st.ringkas; if (!r) { aman($('#tabel-p', w)).innerHTML = ''; aman($('#ringkas-p', w)).innerHTML = ''; return; }
      aman($('#ringkas-p', w)).innerHTML = '<div class="chips">' + [['Total', r.total], ['Valid', r.valid], ['Tidak valid', r.tidakValid], ['Ganda', r.ganda], ['Terdaftar WA', r.terdaftarWA], ['Bukan WA', r.tidakTerdaftarWA], ['Opt-out', r.optOut]].map(function (x) { return '<span class="lencana">' + x[0] + ' <b>' + x[1] + '</b></span>'; }).join('') + '</div>';
      aman($('#tabel-p', w)).innerHTML = '<table class="tabel"><tbody>' + st.rows.slice(0, 300).map(function (x) { return '<tr style="' + (!x.valid || x.ganda || x.optOut ? 'opacity:.45' : '') + '"><td>' + esc(x.nama || '-') + '</td><td class="mono">' + esc(x.hp) + '</td><td>' + (x.statusWA === 'Terdaftar' ? lencana('Terdaftar', 'WA') : x.statusWA === 'Tidak Terdaftar' ? lencana('Tidak Terdaftar', 'bukan WA') : '<span class="lencana">? belum dicek</span>') + '</td></tr>'; }).join('') + '</tbody></table>' + (st.rows.length > 300 ? '<div class="kecil redup" style="padding:8px">+' + (st.rows.length - 300) + ' lainnya</div>' : '');
      estimasi();
    };
    var sasaran = function () { return st.rows.filter(function (x) { return x.valid && !x.ganda && !x.optOut && (!st.hanyaWA || x.statusWA === 'Terdaftar'); }); };
    var estimasi = function () { var n = sasaran().length, b = Math.ceil(n / st.ukuran), j = String(st.jeda).split('-').map(Number), rata = j.length > 1 ? (j[0] + j[1]) / 2 : j[0] || 5; $('#estimasi', w).textContent = n + ' penerima → ' + b + ' batch · ±' + Math.max(1, Math.round(n * rata / 60)) + ' menit'; aman($('#mulai-b', w)).innerHTML = ic('send') + 'Mulai Blast (' + n + ' nomor)'; };
    var pratinjau = function () { st.pesan = $('#pesan-b', w).value; var c = sasaran()[0] || { nama: 'Bapak/Ibu' }; aman($('#pv-wa', w)).innerHTML = esc(st.pesan.replace(/\{nama\}/g, c.nama || 'Bapak/Ibu').replace(/\{institusi\}/g, 'Pengurus RT ' + (Sesi.me.rt || ''))).replace(/\*([^*]+)\*/g, '<b>$1</b>'); };
    gambarPenerima(); pratinjau(); estimasi();
    $('[name=sumber]', w).onchange = function (e) { $('#m-manual', w).hidden = e.target.value !== 'manual'; };
    $('#muat-p', w).onclick = function (e) {
      var s = $('[name=sumber]', w).value, p = { sumber: s === 'manual' ? 'manual' : 'crm', rt: ($('[name=rt]', w) || {}).value || '' };
      if (s === 'kk') p.segmen = 'Kepala Keluarga'; if (s === 'pengurus') p.segmen = 'Pengurus'; if (s === 'tunggakan') p.tunggakan = true; if (s === 'manual') p.teks = $('#teks-manual', w).value;
      UI.sibuk(e.currentTarget, Q('wa.audience', p, { ttl: 0, paksa: true })).then(function (r) { st.rows = r.rows; st.ringkas = r.ringkas; gambarPenerima(); pratinjau(); }, UI.galat);
    };
    $('#deteksi', w).onclick = function (e) {
      var nomor = st.rows.filter(function (x) { return x.valid && !x.statusWA; }).map(function (x) { return x.hp; }), b = e.currentTarget, hasil = {}, i = 0;
      if (!nomor.length) return UI.toast('Muat penerima dulu, atau semua nomor sudah dicek.', 'waspada');
      b.classList.add('sibuk');
      var lanjut = function () {
        if (i >= nomor.length) { b.classList.remove('sibuk'); b.innerHTML = ic('whatsapp') + 'Deteksi nomor WA'; st.rows.forEach(function (x) { if (hasil[x.hp]) x.statusWA = hasil[x.hp]; }); gambarPenerima(); UI.toast('Deteksi selesai: ' + Object.keys(hasil).length + ' nomor dicek.', 'ok'); return; }
        b.textContent = 'Mengecek ' + Math.min(nomor.length, i + 50) + '/' + nomor.length;
        T('wa.validate', { nomor: nomor.slice(i, i + 50) }, { diam: true, tanpaEpoch: true }).then(function (r) { Object.assign(hasil, r.hasil); i += 50; lanjut(); }, function (er) { b.classList.remove('sibuk'); b.innerHTML = ic('whatsapp') + 'Deteksi nomor WA'; UI.galat(er); });
      };
      lanjut();
    };
    $('#hanya-wa', w).onchange = function (e) { st.hanyaWA = e.target.checked; estimasi(); pratinjau(); };
    $('#pesan-b', w).oninput = pratinjau; $('[name=judul_b]', w).oninput = function (e) { st.judul = e.target.value; };
    $('#jeda-b', w).oninput = function (e) { st.jeda = e.target.value; estimasi(); };
    $('#seg-batch', w).onclick = function (e) { var b = e.target.closest('[data-n]'); if (!b) return; st.ukuran = +b.dataset.n; $$('#seg-batch button', w).forEach(function (x) { x.classList.toggle('aktif', x === b); }); estimasi(); };
    w.addEventListener('click', function (e) { var v = e.target.closest('[data-var]'); if (v) { var ta = $('#pesan-b', w), p = ta.selectionStart; ta.value = ta.value.slice(0, p) + v.dataset.var + ta.value.slice(ta.selectionEnd); ta.focus(); pratinjau(); } });
    $('#mulai-b', w).onclick = function (e) {
      var s = sasaran(); if (!s.length) return UI.toast('Belum ada penerima valid. Muat penerima dulu.', 'waspada');
      UI.konfirmasi('Mulai blast?', s.length + ' pesan akan diantrekan dalam ' + Math.ceil(s.length / st.ukuran) + ' batch.', 'Mulai').then(function (ok) {
        if (ok) UI.sibuk(e.currentTarget, T('wa.blastCreate', { judul: st.judul, pesan: st.pesan, ukuranBatch: st.ukuran, jeda: st.jeda, sasaran: $('[name=sumber]', w).selectedOptions[0].textContent, penerima: s.map(function (x) { return { id: x.id, hp: x.hp, nama: x.nama }; }) }, { lengkap: true }))
          .then(function (r) { UI.toast(r.pesan, 'ok'); st.rows = []; st.ringkas = null; Router.tampilkan(true); }, UI.galat);
      });
    };
    w.addEventListener('click', function (e) {
      var b = e.target.closest('[data-batch],[data-stop]'); if (!b) return;
      if (b.dataset.batch) UI.sibuk(b, T('wa.blastProcess', { blastId: b.dataset.batch }, { tanpaEpoch: true })).then(function () { Data.setelahTulis(); Router.tampilkan(true); }, UI.galat);
      else UI.konfirmasi('Hentikan blast?', 'Pesan yang belum terkirim akan dibatalkan.', 'Hentikan', true).then(function (ok) { if (ok) UI.sibuk(b, T('wa.blastStop', { blastId: b.dataset.stop })).then(function () { Router.tampilkan(true); }, UI.galat); });
    });
  });
}
function tabAntrean(ctx, w) {
  return Q('notif.queue', {}).then(function (d) {
    if (ctx.basi()) return;
    var r = d.ringkas;
    w.innerHTML = '<div class="tumpuk" style="margin-top:16px"><div class="grid-4">' + [['Menunggu', r.Antri, 'clock'], ['Terkirim', r.Terkirim, 'check-circle'], ['Gagal', r.Gagal, 'x-circle'], ['Dibatalkan', r.Batal, 'x']].map(function (x) { return '<div class="kartu kpi"><div class="baris antara"><span class="label-kecil">' + x[0] + '</span><span class="ikon-kpi">' + ic(x[2]) + '</span></div><span class="nilai angka">' + (x[1] || 0) + '</span></div>'; }).join('') + '</div>' +
      '<div class="kartu p0"><div class="alat-tabel"><b class="tumbuh">300 pesan terakhir</b><button class="btn" id="proses">' + ic('send') + 'Proses sekarang</button>' + (Sesi.me.role === 'SUPER_ADMIN' ? '<button class="btn" id="ulang">' + ic('refresh') + 'Ulangi yang gagal</button>' : '') + '</div><div class="tabel-wrap"><table class="tabel"><thead><tr><th>Waktu</th><th>Kanal</th><th>Tujuan</th><th class="sembunyi-hp">Event / pesan</th><th>Status</th></tr></thead><tbody>' +
      (d.rows.map(function (x) { return '<tr><td class="mono kecil">' + esc(F.tglJam(x.DikirimPada || x.DibuatPada)) + '</td><td>' + lencana(x.Kanal === 'WA' ? 'Terdaftar' : 'Diajukan', x.Kanal) + '</td><td class="mono kecil">' + esc(x.Tujuan) + '<div class="redup">' + esc(x.NamaPenerima) + '</div></td><td class="sembunyi-hp kecil"><b>' + esc(x.Event) + '</b><div class="redup2">' + esc(x.Pesan) + '</div></td><td>' + lencana(x.Status) + (x.Status === 'Gagal' ? '<div class="kecil turun">' + esc(x.Respon) + '</div>' : '') + '</td></tr>'; }).join('') || '<tr><td colspan="5">' + kosong('Antrean kosong. Aktifkan notifikasi di tab Konfigurasi.', 'chat') + '</td></tr>') + '</tbody></table></div></div></div>';
    $('#proses', w).onclick = function (e) { UI.sibuk(e.currentTarget, T('notif.processNow', {}, { tanpaEpoch: true })).then(function (h) { UI.toast((h.dikirim || 0) + ' terkirim, ' + (h.gagal || 0) + ' gagal.', 'ok'); Data.setelahTulis(); Router.tampilkan(true); }, UI.galat); };
    var u = $('#ulang', w); if (u) u.onclick = function () { UI.sibuk(u, T('notif.retry', {}, { lengkap: true })).then(function (h) { UI.toast(h.pesan, 'ok'); Router.tampilkan(true); }, UI.galat); };
  });
}
function tabKonfig(ctx, w) {
  return Q('notif.config', {}, { ttl: 0 }).then(function (c) {
    if (ctx.basi()) return;
    w.innerHTML = '<div class="tumpuk" style="margin-top:16px"><div class="grid-2"><div class="kartu tumpuk"><div class="baris antara"><h3>' + ic('whatsapp') + ' WhatsApp (Fonnte)</h3><label class="saklar"><input type="checkbox" id="wa-on" ' + (c.waAktif ? 'checked' : '') + '><span></span></label></div>' +
      '<div class="medan"><label>Token Fonnte</label><input type="password" id="tok" autocomplete="off" placeholder="' + esc(c.tokenAda ? c.token + ' (isi untuk ganti)' : 'Tempel token dari fonnte.com → Device') + '"><div class="bantu">Disimpan di Script Properties server — tidak pernah tampil utuh.</div></div>' +
      '<div class="baris"><button class="btn sm" id="cek-dev">' + ic('phone', 'sm') + 'Cek perangkat</button><button class="btn sm" id="tes-wa">' + ic('send', 'sm') + 'Kirim tes</button>' + (c.tokenAda ? '<button class="btn teks sm" id="hps-tok">Hapus token</button>' : '') + '</div><div id="info-dev"></div>' +
      '<div class="grid-2">' + UI.medan('batch', 'Batch bawaan', { tipe: 'select', nilai: c.batchDefault, opsi: ['10', '20', '50'] }) + UI.medan('jeda', 'Jeda (detik)', { nilai: c.jeda }) + '</div><label class="cek"><input type="checkbox" id="deteksi-on" ' + (c.deteksiOtomatis ? 'checked' : '') + '> Deteksi otomatis nomor kontak baru</label></div>' +
      '<div class="kartu tumpuk"><div class="baris antara"><h3>' + ic('mail') + ' Email (Gmail)</h3><label class="saklar"><input type="checkbox" id="em-on" ' + (c.emailAktif ? 'checked' : '') + '><span></span></label></div><div class="kecil redup2">Sisa kuota hari ini: <b>' + (c.sisaEmail < 0 ? '—' : c.sisaEmail) + '</b> email</div>' +
      UI.medan('pengirim', 'Nama pengirim', { nilai: c.namaPengirim }) + '<div class="baris"><button class="btn sm" id="tes-em">' + ic('send', 'sm') + 'Kirim tes email</button></div>' +
      UI.medan('appurl', 'Alamat aplikasi (untuk {link} & QR verifikasi)', { nilai: c.appUrl || location.origin + location.pathname.replace(/index\.html$/, ''), tipe: 'url' }) +
      '<div class="kecil redup2">Pemicu server: ' + esc((c.trigger || []).join(', ') || 'belum terpasang') + '</div></div></div>' +
      '<div class="kartu p0"><div class="kartu-h" style="padding:18px 18px 0"><div><h3>Matriks notifikasi otomatis</h3><p class="sub">Pilih kanal per kejadian. Klik ✎ untuk mengubah isi pesan.</p></div></div><div class="tabel-wrap"><table class="tabel"><thead><tr><th>Kejadian</th><th>WA</th><th>Email</th><th></th></tr></thead><tbody>' +
      Object.keys(c.matriks).map(function (k) { var m = c.matriks[k]; return '<tr data-ev="' + k + '"><td><b>' + esc(m.label) + '</b><div class="mono kecil redup">' + k + '</div><div class="ubah-ev" hidden><div class="form" style="margin-top:8px">' + UI.medan('subjek', 'Subjek email', { nilai: m.subjek }) + UI.medan('pesan', 'Isi pesan', { tipe: 'area', nilai: m.pesan }) + '<button type="button" class="btn teks sm" data-bawaan>↺ Kembalikan bawaan</button></div></div></td>' +
        '<td><label class="saklar"><input type="checkbox" data-k="wa" ' + (m.wa ? 'checked' : '') + '><span></span></label></td><td><label class="saklar"><input type="checkbox" data-k="email" ' + (m.email ? 'checked' : '') + '><span></span></label></td><td><button class="btn ikon sm" data-ubah-ev aria-label="Ubah pesan">' + ic('edit', 'sm') + '</button></td></tr>'; }).join('') +
      '</tbody></table></div></div><button class="btn utama besar" id="simpan-n">' + ic('check') + 'Simpan konfigurasi</button></div>';
    w.addEventListener('click', function (e) {
      var u = e.target.closest('[data-ubah-ev]'); if (u) { var x = u.closest('tr').querySelector('.ubah-ev'); x.hidden = !x.hidden; }
      var bw = e.target.closest('[data-bawaan]'); if (bw) { var tr = bw.closest('tr'), m = c.matriks[tr.dataset.ev]; $('[name=subjek]', tr).value = m.subjekDefault; $('[name=pesan]', tr).value = m.pesanDefault; }
    });
    $('#cek-dev', w).onclick = function (e) { UI.sibuk(e.currentTarget, T('wa.device', {}, { tanpaEpoch: true })).then(function (d) { aman($('#info-dev', w)).innerHTML = '<div class="catatan ' + (d.status === 'connect' ? 'ok' : 'waspada') + '">' + ic('phone') + '<span>' + esc(d.device) + ' · ' + esc(d.status) + ' · paket ' + esc(d.paket) + ' · kuota ' + esc(d.kuota) + '</span></div>'; }, UI.galat); };
    $('#tes-wa', w).onclick = function (e) { UI.tanya('Kirim tes WhatsApp', 'Nomor tujuan', { tipe: 'tel', contoh: '0812…' }).then(function (n) { if (n) UI.sibuk(e.target, T('wa.test', { nomor: n }, { tanpaEpoch: true })).then(function () { UI.toast('Pesan tes terkirim.', 'ok'); }, UI.galat); }); };
    $('#tes-em', w).onclick = function (e) { UI.tanya('Kirim tes email', 'Alamat email', { tipe: 'email' }).then(function (n) { if (n) UI.sibuk(e.target, T('email.test', { email: n }, { tanpaEpoch: true })).then(function () { UI.toast('Email tes terkirim.', 'ok'); }, UI.galat); }); };
    var ht = $('#hps-tok', w); if (ht) ht.onclick = function () { $('#tok', w).value = '__HAPUS__'; UI.toast('Token akan dihapus saat disimpan.', 'waspada'); };
    $('#simpan-n', w).onclick = function (e) {
      var mat = {}; $$('tr[data-ev]', w).forEach(function (tr) { mat[tr.dataset.ev] = { wa: $('[data-k=wa]', tr).checked, email: $('[data-k=email]', tr).checked, subjek: $('[name=subjek]', tr).value, pesan: $('[name=pesan]', tr).value }; });
      UI.sibuk(e.currentTarget, T('notif.configSave', { waAktif: $('#wa-on', w).checked, emailAktif: $('#em-on', w).checked, token: $('#tok', w).value.trim(), batchDefault: +$('[name=batch]', w).value, jeda: $('[name=jeda]', w).value,
        deteksiOtomatis: $('#deteksi-on', w).checked, namaPengirim: $('[name=pengirim]', w).value, appUrl: $('[name=appurl]', w).value, matriks: mat }, { lengkap: true })).then(function (r) { UI.toast(r.pesan, 'ok'); Router.tampilkan(true); }, UI.galat);
    };
  });
}
function tabCRM(ctx, w) {
  var q = ctx.q;
  return Q('crm.list', crmParam(q)).then(function (h) {
    if (ctx.basi()) return;
    var s = h.stats;
    w.innerHTML = '<div class="tumpuk" style="margin-top:16px"><div class="grid-3">' + [['Total kontak', s.total, 'users', ''], ['WA terverifikasi', s.terdaftarWA, 'whatsapp', 'Terdaftar'], ['Email valid', s.emailValid, 'mail', ''], ['Belum dicek WA', s.belumCek, 'clock', 'Belum'], ['Opt-out', s.optOut, 'x', ''], ['Duplikat / bermasalah', s.duplikat, 'alert', 'masalah']].map(function (x) {
      return '<button class="kartu klik kpi" data-kpi="' + x[3] + '" style="border:0;text-align:left;font:inherit;color:inherit"><div class="baris antara"><span class="label-kecil">' + x[0] + '</span><span class="ikon-kpi">' + ic(x[2]) + '</span></div><span class="nilai angka">' + x[1] + '</span></button>'; }).join('') + '</div>' +
      '<div class="kartu p0"><div class="alat-tabel"><label class="cari" style="min-width:220px">' + ic('search', 'sm') + '<input id="cari-c" placeholder="Nama, email, nomor…" value="' + esc(q.cari || '') + '"></label><div class="chips">' + [['', 'Semua', s.total]].concat(Object.keys(s.segmen).map(function (k) { return [k, k, s.segmen[k]]; })).map(function (c) { return '<button class="chip ' + ((q.segmen || '') === c[0] ? 'aktif' : '') + '" data-seg="' + esc(c[0]) + '">' + esc(c[1]) + ' <span class="n">' + c[2] + '</span></button>'; }).join('') + '</div>' +
      '<span class="tumbuh"></span><span class="kecil redup">Sinkron: ' + (h.syncTerakhir ? new Date(h.syncTerakhir).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : 'belum') + '</span><button class="btn sm" id="sync">' + ic('refresh', 'sm') + 'Sinkron sekarang</button></div>' +
      '<div class="alat-tabel" id="massal-c" hidden style="background:var(--utama-lembut)"><b id="n-c"></b><button class="btn sm" data-bulk="deteksi">' + ic('whatsapp', 'sm') + 'Deteksi WA</button><button class="btn sm" data-bulk="tag">' + ic('tag', 'sm') + 'Beri tag</button><button class="btn sm" data-bulk="optout">' + ic('x', 'sm') + 'Opt-out</button><button class="btn sm" data-bulk="ekspor">' + ic('download', 'sm') + 'Ekspor</button></div>' +
      '<div class="tabel-wrap"><table class="tabel"><thead><tr><th style="width:36px"><input type="checkbox" id="semua-c" aria-label="Pilih semua"></th><th>Nama</th><th class="sembunyi-hp">Email</th><th>WhatsApp</th><th class="sembunyi-hp">Tag</th><th class="sembunyi-hp">Pesan</th></tr></thead><tbody>' +
      (h.rows.map(function (k) { return '<tr class="klik" data-k="' + esc(k.id) + '" style="' + (k.duplikat || !k.NoWA ? 'background:var(--waspada-bg)' : '') + '"><td><input type="checkbox" class="pilih-c" value="' + esc(k.id) + '" aria-label="Pilih"></td><td><div class="orang">' + ava(k.Nama, 'sm') + '<div><b>' + esc(k.Nama) + '</b><span>' + esc(k.Segmen + (k.rt ? ' · RT ' + k.rt : '')) + '</span></div></div></td>' +
        '<td class="sembunyi-hp kecil">' + esc(k.Email || '-') + (k.Email ? (k.EmailValid === 'YA' ? ' ✓' : ' ⚠') : '') + '</td><td><span class="mono">' + esc(k.NoWA || '-') + '</span> ' + (k.StatusWA === 'Terdaftar' ? lencana('Terdaftar', 'WA') : k.StatusWA === 'Tidak Terdaftar' ? lencana('Tidak Terdaftar', '✕') : '') + (k.OptOut ? ' ' + lencana('Batal', 'opt-out') : '') + '</td>' +
        '<td class="sembunyi-hp">' + String(k.Tag || '').split(',').filter(Boolean).map(function (t) { return '<span class="lencana utama">' + esc(t) + '</span>'; }).join(' ') + '</td><td class="sembunyi-hp angka">' + k.JumlahPesan + '</td></tr>'; }).join('') || '<tr><td colspan="6">' + kosong('Belum ada kontak. Tekan "Sinkron sekarang".', 'users') + '</td></tr>') + '</tbody></table></div>' + pager(h, 'kontak') + '</div></div>';
    var cari = debounce(function (v) { Router.setQ({ cari: v, halaman: '' }); }, 350);
    ctx.on('input', '#cari-c', function (e, el) { cari(el.value.trim()); });
    ctx.on('click', '[data-seg]', function (e, b) { Router.setQ({ segmen: b.dataset.seg, halaman: '' }); });
    ctx.on('click', '[data-kpi]', function (e, b) { var v = b.dataset.kpi; Router.setQ({ statusWA: v === 'Terdaftar' || v === 'Belum' ? v : '', masalah: v === 'masalah' ? '1' : '', halaman: '' }); });
    ctx.on('click', '[data-hal]', function (e, b) { Router.setQ({ halaman: b.dataset.hal }); });
    $('#sync', w).onclick = function (e) { UI.sibuk(e.currentTarget, T('crm.sync', {}, { lengkap: true })).then(function (r) { UI.toast(r.pesan, 'ok'); Router.tampilkan(true); }, UI.galat); };
    var hitung = function () { var n = $$('.pilih-c:checked', w).length; $('#massal-c', w).hidden = !n; $('#n-c', w).textContent = n + ' dipilih'; };
    ctx.on('change', '.pilih-c', hitung); ctx.on('change', '#semua-c', function (e, el) { $$('.pilih-c', w).forEach(function (c) { c.checked = el.checked; }); hitung(); });
    ctx.on('click', '.pilih-c', function (e) { e.stopPropagation(); });
    ctx.on('click', '[data-bulk]', function (e, b) {
      var ids = $$('.pilih-c:checked', w).map(function (c) { return c.value; }), a = b.dataset.bulk, pilih = h.rows.filter(function (k) { return ids.indexOf(k.id) > -1; });
      if (a === 'ekspor') return Ekspor.xlsx(pilih.map(function (k) { return { Nama: k.Nama, Email: k.Email, WhatsApp: k.NoWA, Segmen: k.Segmen, RT: k.rt, Tag: k.Tag, 'Status WA': k.StatusWA, 'Opt-out': k.OptOut ? 'YA' : '' }; }), 'Kontak CRM');
      if (a === 'deteksi') return UI.sibuk(b, T('wa.validate', { nomor: pilih.map(function (k) { return k.NoWA; }) })).then(function (r) { UI.toast(r.dicek + ' nomor dicek.', 'ok'); Router.tampilkan(true); }, UI.galat);
      (a === 'tag' ? UI.tanya('Beri tag', 'Nama tag', { contoh: 'mis. relawan, lansia' }) : UI.konfirmasi('Opt-out kontak?', ids.length + ' kontak tidak akan menerima blast (notifikasi transaksional tetap terkirim).', 'Opt-out')).then(function (v) {
        if (v) UI.sibuk(b, T('crm.bulk', { ids: ids, aksi: a, nilai: v === true ? '' : v }, { lengkap: true })).then(function (r) { UI.toast(r.pesan, 'ok'); Router.tampilkan(true); }, UI.galat);
      });
    });
    ctx.on('click', 'tr[data-k]', function (e, tr) { detailKontak(tr.dataset.k); });
  });
}
function detailKontak(id) {
  var l = UI.laci({ judul: 'Kontak', isi: '<div class="sk" style="height:360px"></div>' });
  Q('crm.detail', { id: id }, { ttl: 0 }).then(function (d) {
    var k = d.kontak, wa = String(k.NoWA || '').replace(/^0/, '62');
    l.isi.innerHTML = '<div class="baris">' + ava(k.Nama, 'lg') + '<div><h3>' + esc(k.Nama) + '</h3><div class="kecil redup2">' + esc(k.Segmen + (k.rt ? ' · RT ' + k.rt : '')) + '</div></div></div>' +
      '<div class="baris">' + (k.NoWA ? '<a class="btn sm" href="https://wa.me/' + esc(wa) + '" target="_blank" rel="noopener">' + ic('whatsapp', 'sm') + esc(k.NoWA) + '</a>' : '') + (k.Email ? '<a class="btn sm" href="mailto:' + esc(k.Email) + '">' + ic('mail', 'sm') + 'Email</a>' : '') + '</div>' +
      '<form class="form" id="f-ktk">' + UI.medan('Tag', 'Tag (pisahkan koma)', { nilai: k.Tag }) + UI.medan('Catatan', 'Catatan', { tipe: 'area', nilai: k.Catatan }) + '<label class="cek"><input type="checkbox" name="OptOut" ' + (k.OptOut === 'YA' ? 'checked' : '') + '> Opt-out (tidak menerima blast)</label><button type="button" class="btn utama" id="s-ktk">' + ic('check') + 'Simpan</button></form>' +
      '<div class="form"><b>Catat interaksi</b><div class="baris"><select class="input" style="max-width:150px" id="kanal-i"><option>Telepon</option><option>WA Manual</option><option>Kunjungan</option><option>Catatan</option></select><input class="input tumbuh" id="ring-i" placeholder="Ringkasan"><button class="btn" id="s-int">' + ic('plus') + '</button></div></div>' +
      '<b>Timeline</b><div class="timeline">' + (d.timeline.map(function (t) { return '<div class="tl"><b>' + esc(t.kanal) + '</b> ' + esc(t.ringkas) + '<span>' + F.tglJam(t.w) + ' · ' + esc(t.status) + '</span></div>'; }).join('') || '<span class="kecil redup">Belum ada riwayat.</span>') + '</div>';
    $('#s-ktk', l.el).onclick = function (e) { var x = UI.formData($('#f-ktk', l.el)); x.id = k.id; simpanDanSegarkan(l, 'crm.save', x, e.currentTarget); };
    $('#s-int', l.el).onclick = function (e) { UI.sibuk(e.currentTarget, T('crm.interaksi', { kontakId: k.id, kanal: $('#kanal-i', l.el).value, ringkasan: $('#ring-i', l.el).value })).then(function () { l.tutup(); detailKontak(id); }, UI.galat); };
  }, function (e) { l.isi.innerHTML = kosong(e.message, 'alert'); });
}

/* =============================== Audit Log =============================== */
Router.daftar('audit', {
  judul: 'Audit Log', peran: ['KETUA_RT', 'PENGURUS_RW', 'SUPER_ADMIN'],
  muat: function (q) { var p = {}; ['modul', 'cari', 'halaman'].forEach(function (k) { if (q[k]) p[k] = q[k]; }); return [['audit.list', p]]; },
  render: function (ctx) {
    var q = ctx.q;
    return Q('audit.list', this.muat(q)[0][1]).then(function (h) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = '<div class="kepala-hal"><div><h1>Audit Log</h1><p>Catatan semua perubahan penting — hanya dapat dibaca, tidak bisa diedit atau dihapus.</p></div><div class="aksi"><button class="btn" id="x-audit">' + ic('sheet') + 'Excel</button></div></div>' +
        '<div class="kartu p0"><div class="alat-tabel"><label class="cari" style="min-width:220px">' + ic('search', 'sm') + '<input id="cari-a" placeholder="Cari pengguna, aksi, ID…" value="' + esc(q.cari || '') + '"></label><select class="input" id="mod-a" style="max-width:200px;min-height:40px"><option value="">Semua modul</option>' + h.modul.map(function (m) { return '<option ' + (q.modul === m ? 'selected' : '') + '>' + esc(m) + '</option>'; }).join('') + '</select></div>' +
        '<div class="tabel-wrap"><table class="tabel"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th class="sembunyi-hp">Rekaman</th><th class="sembunyi-hp">Perubahan</th></tr></thead><tbody>' +
        h.rows.map(function (r) { return '<tr><td class="mono kecil">' + esc(F.tglJam(r.timestamp)) + '</td><td class="kecil">' + esc(r.user_email) + '<div class="redup">' + esc(r.role) + '</div></td><td><span class="lencana">' + esc(r.aksi) + '</span><div class="kecil redup">' + esc(r.modul) + '</div></td><td class="sembunyi-hp mono kecil">' + esc(r.id_rekaman) + '</td><td class="sembunyi-hp kecil">' + (r.nilai_lama ? '<span class="turun">' + esc(r.nilai_lama) + '</span> → ' : '') + esc(r.nilai_baru) + '</td></tr>'; }).join('') +
        '</tbody></table></div>' + pager(h, 'entri') + '</div>';
      var cari = debounce(function (v) { Router.setQ({ cari: v, halaman: '' }); }, 350);
      ctx.on('input', '#cari-a', function (e, el) { cari(el.value.trim()); });
      ctx.on('change', '#mod-a', function (e, el) { Router.setQ({ modul: el.value, halaman: '' }); });
      ctx.on('click', '[data-hal]', function (e, b) { Router.setQ({ halaman: b.dataset.hal }); });
      $('#x-audit', ctx.el).onclick = function () { Ekspor.xlsx(h.rows.map(function (r) { return { Waktu: r.timestamp, Pengguna: r.user_email, Peran: r.role, Aksi: r.aksi, Modul: r.modul, Rekaman: r.id_rekaman, Lama: r.nilai_lama, Baru: r.nilai_baru }; }), 'Audit log'); };
    });
  }
});

/* =============================== Pengaturan (Super Admin) =============================== */
Router.daftar('pengaturan', {
  judul: 'Pengaturan', peran: AKSI_SA,
  muat: function (q) { var t = q.tab || 'umum'; return t === 'pengguna' ? [['pengguna.list', {}]] : t === 'keamanan' ? [['rahasia.status', {}]] : t === 'umum' ? [['pengaturan.get', {}]] : []; },
  render: function (ctx) {
    var tab = ctx.q.tab || 'umum', tabs = [['umum', 'Umum', 'gear'], ['pengguna', 'Pengguna & Peran', 'users'], ['keamanan', 'Keamanan', 'lock'], ['ai', 'Penyedia AI', 'sparkle'], ['impor', 'Impor Data Lama', 'database'], ['surat', 'Jenis Surat', 'doc']];
    if (tab === 'surat') { Router.ke('#/surat?tab=jenis'); return Promise.resolve(); }
    ctx.el.innerHTML = '<div class="kepala-hal"><div><h1>Pengaturan Sistem</h1><p>Nama wilayah, format nomor surat, pengguna, keamanan, AI, dan impor data.</p></div></div><div class="tab-garis">' + tabs.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (tab === t[0] ? 'aktif' : '') + '">' + ic(t[2], 'sm') + t[1] + '</button>'; }).join('') + '</div><div id="isi-set" style="margin-top:16px"></div>';
    ctx.on('click', '[data-tab]', function (e, b) { Router.setQ({ tab: b.dataset.tab }); });
    var w = $('#isi-set', ctx.el);
    return ({ umum: setUmum, pengguna: setPengguna, keamanan: setKeamanan, ai: setAI, impor: setImpor })[tab](ctx, w);
  }
});
function setUmum(ctx, w) {
  return Q('pengaturan.get', {}).then(function (rows) {
    if (ctx.basi()) return;
    w.innerHTML = '<div class="kartu"><form class="form" id="f-set"><div class="grid-2">' + rows.map(function (r) { return UI.medan(r.kunci, r.keterangan, { nilai: r.nilai, mono: /FORMAT|DAFTAR/.test(r.kunci), bantu: r.kunci === 'FORMAT_NOMOR' ? 'Penanda: {urut} {kode} {rt} {rw} {bulan_romawi} {bulan} {tahun}' : r.kunci }); }).join('') + '</div>' +
      '<button type="button" class="btn utama" id="s-set">' + ic('check') + 'Simpan pengaturan</button></form></div>';
    $('#s-set', w).onclick = function (e) { var d = UI.formData($('#f-set', w)); UI.sibuk(e.currentTarget, T('pengaturan.simpan', { nilai: d }, { lengkap: true })).then(function (r) { UI.toast(r.pesan, 'ok'); API.panggil('auth.boot', {}, { diam: true }).then(function (b) { Sesi.terapkanBoot(b); Shell.gambar(); Router.tampilkan(true); }); }, UI.galat); };
  });
}
function setPengguna(ctx, w) {
  return Q('pengguna.list', {}).then(function (rows) {
    if (ctx.basi()) return;
    var ROLES = [['WARGA', 'Warga'], ['KETUA_RT', 'Ketua RT'], ['SEKRETARIS', 'Sekretaris RT'], ['BENDAHARA', 'Bendahara RT'], ['PENGURUS_RW', 'Pengurus RW'], ['SUPER_ADMIN', 'Super Admin']];
    w.innerHTML = '<div class="kartu p0"><div class="alat-tabel"><label class="cari" style="min-width:220px">' + ic('search', 'sm') + '<input id="cari-u" placeholder="Cari nama / email"></label><span class="tumbuh"></span><button class="btn utama" id="u-baru">' + ic('plus') + 'Tambah pengguna</button></div>' +
      '<div class="tabel-wrap"><table class="tabel"><thead><tr><th>Nama</th><th>Peran</th><th class="sembunyi-hp">RT</th><th>Status</th><th class="sembunyi-hp">Login terakhir</th><th></th></tr></thead><tbody id="tb-u">' +
      rows.map(function (u) { return '<tr data-cari="' + esc((u.nama + ' ' + u.email).toLowerCase()) + '"><td><div class="orang">' + ava(u.nama, 'sm') + '<div><b>' + esc(u.nama) + '</b><span>' + esc(u.email) + '</span></div></div></td><td>' + esc(u.peran) + (u.punyaPin ? ' <span title="PIN aktif">' + ic('key', 'sm') + '</span>' : '') + '</td><td class="sembunyi-hp">' + esc(u.rt || '-') + '</td><td>' + lencana(u.status_aktif) + '</td><td class="sembunyi-hp kecil">' + esc(F.tglJam(u.last_login)) + '</td><td><button class="btn ikon sm" data-u="' + esc(u.id) + '" aria-label="Ubah">' + ic('edit', 'sm') + '</button></td></tr>'; }).join('') + '</tbody></table></div></div>' +
      '<div class="catatan" style="margin-top:12px">' + ic('info') + '<span>Login memakai akun Google: email pengguna harus sama persis dengan email Google-nya. Mengubah peran / menonaktifkan langsung mengakhiri sesi pengguna tersebut.</span></div>';
    $('#cari-u', w).oninput = function (e) { var v = e.target.value.toLowerCase(); $$('#tb-u tr', w).forEach(function (tr) { tr.hidden = tr.dataset.cari.indexOf(v) < 0; }); };
    var form = function (u) {
      var l = UI.laci({ judul: u ? 'Ubah pengguna' : 'Tambah pengguna', isi: '<form class="form" id="f-u">' + UI.medan('nama', 'Nama', { nilai: u && u.nama, wajib: true }) + UI.medan('email', 'Email Google', { tipe: 'email', nilai: u && u.email, wajib: true }) +
        '<div class="grid-2">' + UI.medan('role', 'Peran', { tipe: 'select', nilai: u && u.role, opsi: ROLES }) + UI.medan('rt', 'RT', { tipe: 'select', nilai: u && u.rt, opsi: [['', '— (RW / Admin)']].concat(Sesi.boot.daftarRT.map(function (r) { return [r, 'RT ' + r]; })) }) + '</div>' +
        '<div class="medan" id="m-kk"><label>KK (untuk peran Warga)</label><label class="cari">' + ic('search', 'sm') + '<input id="cari-kku" placeholder="Cari kepala keluarga"></label><select name="id_kk"><option value="' + esc(u && u.id_kk || '') + '">' + esc(u && u.id_kk || '— pilih —') + '</option></select></div>' +
        '<div class="grid-2">' + UI.medan('no_wa', 'No. WhatsApp', { nilai: u && u.no_wa, tipe: 'tel' }) + UI.medan('status_aktif', 'Status', { tipe: 'select', nilai: u ? u.status_aktif : 'Aktif', opsi: ['Aktif', 'Nonaktif', 'Menunggu'] }) + '</div></form>',
        kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" id="s-u">' + ic('check') + 'Simpan</button>' });
      var cariKK = debounce(function (v) { Q('warga.list', { cari: v, per: 20 }).then(function (h) { $('[name=id_kk]', l.el).innerHTML = '<option value="">— pilih —</option>' + h.rows.map(function (k) { return '<option value="' + esc(k.id) + '">' + esc(k.kepala_keluarga + ' · RT ' + k.rt + ' · ' + k.blok_nomor) + '</option>'; }).join(''); }); }, 300);
      $('#cari-kku', l.el).oninput = function (e) { cariKK(e.target.value); };
      $('#s-u', l.el).onclick = function (e) { var d = UI.formData($('#f-u', l.el)); if (u) d.id = u.id; simpanDanSegarkan(l, 'pengguna.simpan', d, e.currentTarget); };
    };
    $('#u-baru', w).onclick = function () { form(null); };
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-u]'); if (b) form(rows.filter(function (x) { return x.id === b.dataset.u; })[0]); });
  });
}
function setKeamanan(ctx, w) {
  return Q('rahasia.status', {}, { ttl: 0 }).then(function (s) {
    if (ctx.basi()) return;
    var cid = s.GOOGLE_CLIENT_ID || {};
    w.innerHTML = '<div class="grid-2"><div class="kartu tumpuk"><h3>' + ic('key') + ' Login Google (Client ID)</h3><p class="kecil redup2">Buat OAuth Client ID tipe <b>Web application</b> di Google Cloud Console, tambahkan alamat aplikasi ini sebagai <b>Authorized JavaScript origins</b>:</p>' +
      '<div class="baris"><code class="input mono tumbuh" style="display:flex;align-items:center">' + esc(location.origin) + '</code><button class="btn ikon" id="salin-origin" aria-label="Salin">' + ic('copy') + '</button></div>' +
      '<div class="medan"><label>Client ID</label><input id="cid" class="mono" value="' + esc(cid.samar || '') + '" placeholder="1234-abc.apps.googleusercontent.com"></div><button class="btn utama" id="s-cid">' + ic('check') + 'Simpan Client ID</button></div>' +
      '<div class="kartu tumpuk"><h3>' + ic('lock') + ' Akses darurat</h3><p class="kecil redup2">Nama pengguna: <b class="mono">' + esc(s.darurat.user || '-') + '</b>' + (s.darurat.terkunci ? ' · <span class="turun">terkunci sementara</span>' : '') + '. Ganti sandi bawaan dari log setup sesegera mungkin.</p>' +
      '<div class="medan"><label>Sandi baru (min. 12 karakter, huruf + angka)</label><input type="password" id="sandi-d" autocomplete="new-password"></div><button class="btn" id="s-darurat">' + ic('refresh') + 'Ganti sandi darurat</button></div>' +
      '<div class="kartu tumpuk"><h3>' + ic('database') + ' Status server</h3>' + [['Versi backend', s.versi], ['Database terhubung', s.spreadsheet ? 'Ya' : 'Belum'], ['Template surat', s.template ? 'Ada' : 'Belum'], ['Pemicu terjadwal', (s.pemicu || []).join(', ') || 'belum'], ['Token Fonnte', (s.FONNTE_TOKEN || {}).ada ? s.FONNTE_TOKEN.samar : 'belum diisi']].map(function (x) { return '<div class="item datar"><span class="teks"><span>' + x[0] + '</span></span><b class="kecil">' + esc(x[1]) + '</b></div>'; }).join('') + '</div>' +
      '<div class="kartu tumpuk"><h3>' + ic('shield') + ' Sesi</h3><p class="kecil redup2">Keluarkan akun Anda dari semua perangkat lain. Untuk mengeluarkan semua pengguna, jalankan <span class="mono">rotasiSecretSesi()</span> di editor Apps Script.</p><button class="btn bahaya" id="keluar-semua">' + ic('logout') + 'Keluar dari semua perangkat</button></div></div>';
    $('#salin-origin', w).onclick = function () { navigator.clipboard.writeText(location.origin).then(function () { UI.toast('Origin disalin.', 'ok'); }); };
    $('#s-cid', w).onclick = function (e) { UI.sibuk(e.currentTarget, T('rahasia.simpan', { kunci: 'GOOGLE_CLIENT_ID', nilai: $('#cid', w).value.trim() }, { lengkap: true })).then(function (r) { UI.toast(r.pesan, 'ok'); }, UI.galat); };
    $('#s-darurat', w).onclick = function (e) { UI.sibuk(e.currentTarget, T('darurat.ganti', { sandiBaru: $('#sandi-d', w).value }, { lengkap: true })).then(function (r) { $('#sandi-d', w).value = ''; UI.toast(r.pesan, 'ok'); }, UI.galat); };
    $('#keluar-semua', w).onclick = function (e) { UI.konfirmasi('Keluar dari semua perangkat?', 'Anda juga perlu masuk ulang di perangkat ini.', 'Keluar semua', true).then(function (ok) { if (ok) UI.sibuk(e.target, T('sesi.keluarSemua', {})).then(function () { App.keluar(); }, UI.galat); }); };
  });
}
function setAI(ctx, w) {
  w.innerHTML = '<div id="panel-ai"></div>';
  ctx.nanti(function () {
    AiSetup.pasang($('#panel-ai', ctx.el), {
      api: function (aksi, data) { return API.panggil(aksi, data || {}, { lengkap: true, diam: aksi === 'ai.model', tanpaEpoch: true }).then(function (r) { return { success: true, data: r.data, message: r.pesan || '' }; }, function (e) { return { success: false, data: null, message: e.message }; }); },
      toast: function (p, j) { UI.toast(p, j === 'bad' ? 'bahaya' : j === 'warn' ? 'waspada' : 'ok'); },
      konfirmasi: function (html, op) { return UI.konfirmasi('Konfirmasi', html, (op && op.ok) || 'Ya', op && op.bahaya); },
      ikon: function (n) { return { naik: ic('arr-up', 'sm'), turun: ic('arr-down', 'sm'), uji: ic('bolt', 'sm'), ubah: ic('edit', 'sm'), hapus: ic('trash', 'sm'), tambah: ic('plus', 'sm'), muat: ic('refresh', 'sm'), tautan: ic('link', 'sm'), info: ic('sparkle') }[n]; }
    });
  });
  return Promise.resolve();
}
function setImpor(ctx, w) {
  w.innerHTML = '<div class="kartu tumpuk" style="max-width:820px"><h3>' + ic('database') + ' Impor dari spreadsheet lama</h3><p class="redup2 kecil">Spreadsheet lama hanya <b>dibaca</b>, tidak pernah diubah. Kolom dikenali dari judulnya. Aman diulang (data yang sudah ada dilewati) — jalankan sekali lagi tepat sebelum pindah total untuk menangkap data terbaru.</p>' +
    '<div class="medan"><label>URL spreadsheet lama</label><div class="baris"><input class="input tumbuh" id="src" placeholder="https://docs.google.com/spreadsheets/d/…"><button class="btn" id="baca">' + ic('search') + 'Baca</button></div><div class="bantu">Spreadsheet harus bisa dibuka akun Google pemilik WargaHub.</div></div><div id="opsi-impor"></div><div id="hasil-mig"></div>' +
    '<div class="catatan">' + ic('info') + '<span>Untuk berkas Excel/CSV di komputer, gunakan tombol <b>Impor</b> di menu Data Warga.</span></div></div>';
  $('#baca', w).onclick = function (e) {
    UI.sibuk(e.currentTarget, T('migrasi.sumber', { sumber: $('#src', w).value }, { tanpaEpoch: true })).then(function (s) {
      aman($('#opsi-impor', w)).innerHTML = '<div class="catatan ok">' + ic('check') + '<span>Terbaca: <b>' + esc(s.nama) + '</b> (' + s.sheet.length + ' sheet)' + (s.wargahub ? ' — terdeteksi WargaHub versi lama.' : '') + '</span></div><div class="grid-3">' +
        UI.medan('jenis', 'Jenis data', { tipe: 'select', nilai: s.wargahub ? 'wargahub' : 'warga', opsi: [['warga', 'Data warga (KK & anggota)'], ['kas', 'Buku kas'], ['wargahub', 'WargaHub lama (semua sheet)']] }) +
        UI.medan('sheet', 'Sheet sumber', { tipe: 'select', opsi: s.sheet.map(function (x) { return [x.nama, x.nama + ' (' + x.baris + ' baris)']; }) }) + UI.medan('rt', 'RT tujuan', { tipe: 'select', opsi: [['', 'Ikuti kolom RT']].concat(Sesi.boot.daftarRT.map(function (r) { return [r, 'RT ' + r]; })) }) + '</div>' +
        '<div class="kecil redup">Kolom: ' + esc((s.sheet[0] || {}).kolom ? s.sheet[0].kolom.join(', ') : '') + '</div><div class="baris"><button class="btn" id="pindai-m">' + ic('search') + 'Pindai (dry-run)</button><button class="btn utama" id="jalan-m" disabled>' + ic('database') + 'Jalankan impor</button></div>';
      var jalan = function (dry, b) {
        UI.sibuk(b, T('migrasi.impor', { sumber: $('#src', w).value, jenis: $('[name=jenis]', w).value, sheet: $('[name=sheet]', w).value, rt: $('[name=rt]', w).value, dryRun: dry }, { lengkap: true, tanpaEpoch: dry })).then(function (r) {
          var d = r.data; aman($('#hasil-mig', w)).innerHTML = '<div class="kartu p0" style="box-shadow:none;border:1px solid var(--garis)"><div class="alat-tabel"><b>' + esc(r.pesan) + '</b></div><table class="tabel"><thead><tr><th>Data</th><th>Di sumber</th><th>Ditambah</th><th>Diperbarui</th><th>Dilewati</th></tr></thead><tbody>' +
            Object.keys(d.laporan).map(function (k) { var x = d.laporan[k]; return '<tr><td>' + esc(k) + '</td><td class="angka">' + x.sumber + '</td><td class="angka naik">' + x.ditambah + '</td><td class="angka">' + x.diperbarui + '</td><td class="angka redup">' + x.dilewati + '</td></tr>'; }).join('') + '</tbody></table>' +
            (d.peringatan.length ? '<div style="padding:12px"><b class="kecil">Peringatan</b><ul class="kecil">' + d.peringatan.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div>' : '') + '</div>';
          $('#jalan-m', w).disabled = !dry;
        }, UI.galat);
      };
      $('#pindai-m', w).onclick = function (e) { jalan(true, e.currentTarget); };
      $('#jalan-m', w).onclick = function (e) { UI.konfirmasi('Jalankan impor?', 'Data baru ditambahkan; data yang sudah ada tidak diubah.', 'Jalankan').then(function (ok) { if (ok) jalan(false, e.currentTarget); }); };
    }, UI.galat);
  };
  return Promise.resolve();
}

/* =============================== Profil & PIN =============================== */
Router.daftar('profil', {
  judul: 'Profil',
  render: function (ctx) {
    var me = Sesi.me, pengurus = me.role !== 'WARGA' && !me.darurat;
    ctx.el.innerHTML = '<div class="kepala-hal"><div><h1>Profil</h1><p>' + esc(me.peran + (me.rt ? ' RT ' + me.rt : '')) + ' · ' + esc(me.email) + '</p></div></div><div class="grid-2" style="max-width:960px">' +
      '<div class="kartu tumpuk"><h3>Data diri</h3><form class="form" id="f-prof">' + UI.medan('nama', 'Nama', { nilai: me.nama }) + UI.medan('no_wa', 'Nomor WhatsApp', { nilai: me.no_wa, tipe: 'tel', bantu: 'Dipakai untuk notifikasi.' }) + '<button type="button" class="btn utama" id="s-prof" ' + (me.darurat ? 'disabled' : '') + '>' + ic('check') + 'Simpan</button></form></div>' +
      (pengurus ? '<div class="kartu tumpuk"><h3>' + ic('key') + ' PIN tanda tangan</h3><p class="kecil redup2">PIN 6 angka dipakai Ketua RT saat menyetujui surat (Google + PIN). Salah 5× → terkunci 15 menit.</p>' +
        '<div class="catatan ' + (me.punyaPin ? 'ok' : 'waspada') + '">' + ic(me.punyaPin ? 'check-circle' : 'alert') + '<span>' + (me.punyaPin ? 'PIN sudah diatur.' : 'PIN belum diatur.') + '</span></div><form class="form" id="f-pin">' + (me.punyaPin ? UI.medan('pinLama', 'PIN lama', { tipe: 'password', mode: 'numeric', maks: 6 }) : '') +
        UI.medan('pinBaru', 'PIN baru (6 angka)', { tipe: 'password', mode: 'numeric', maks: 6 }) + '<button type="button" class="btn" id="s-pin">' + ic('key') + 'Simpan PIN</button></form></div>' : '') +
      '<div class="kartu tumpuk"><h3>Aplikasi</h3><label class="baris antara"><span>' + ic('moon') + ' Mode gelap</span><span class="saklar"><input type="checkbox" id="tema-p" ' + (document.documentElement.dataset.tema === 'gelap' ? 'checked' : '') + '><span></span></span></label>' +
      '<button class="btn" id="pasang-p">' + ic('install') + 'Pasang di layar utama HP</button><button class="btn bahaya" id="keluar-p">' + ic('logout') + 'Keluar</button></div></div>';
    $('#s-prof', ctx.el).onclick = function (e) { UI.sibuk(e.currentTarget, T('profil.simpan', UI.formData($('#f-prof', ctx.el)), { lengkap: true })).then(function (r) { UI.toast(r.pesan, 'ok'); API.panggil('auth.boot', {}, { diam: true }).then(function (b) { Sesi.terapkanBoot(b); Shell.gambar(); Router.tampilkan(true); }); }, UI.galat); };
    var sp = $('#s-pin', ctx.el); if (sp) sp.onclick = function () { UI.sibuk(sp, T('profil.pin', UI.formData($('#f-pin', ctx.el)), { lengkap: true })).then(function (r) { UI.toast(r.pesan, 'ok'); Sesi.me.punyaPin = true; API.panggil('auth.boot', {}, { diam: true }).then(function (b) { Sesi.terapkanBoot(b); Router.tampilkan(true); }); }, UI.galat); };
    $('#tema-p', ctx.el).onchange = function (e) { App.tema(e.target.checked ? 'gelap' : 'terang'); };
    $('#pasang-p', ctx.el).onclick = App.pasangPWA; $('#keluar-p', ctx.el).onclick = App.keluar;
    return Promise.resolve();
  }
});
