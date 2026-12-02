/* =====================================================================
   WargaHub — demo.js: adaptor CC.env di browser (gas-scale-turbo2 §3.11)
   Logika bisnis yang SAMA dengan server (logika.js) berjalan di memori + localStorage,
   dengan latensi buatan 80–140 ms. Aktif otomatis bila GAS_API_URL di js/config.js belum diisi.
   ===================================================================== */
var Demo = (function () {
  var KUNCI = 'wh_demo_v1', KUNCI_B = 'wh_demo_berkas_v1', T = {}, IDX = {}, META = { seq: {}, token: '' }, BERKAS = {}, CACHE = {};
  /* ---------- SHA-256 & HMAC sinkron (WebCrypto asinkron, logika butuh sinkron) ---------- */
  function utf8(s) { return unescape(encodeURIComponent(s)).split('').map(function (c) { return c.charCodeAt(0); }); }
  var K = []; (function () { var n = 2, c = 0; while (c < 64) { var p = true; for (var f = 2; f * f <= n; f++) if (n % f === 0) { p = false; break; } if (p) { K[c++] = (Math.pow(n, 1 / 3) % 1) * 4294967296 | 0; } n++; } })();
  function sha256(b) {
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], l = b.length * 8, m = b.slice();
    m.push(0x80); while (m.length % 64 !== 56) m.push(0); for (var i = 7; i >= 0; i--) m.push(i > 3 ? 0 : (l >>> (i * 8)) & 255);
    var r = function (x, n) { return (x >>> n) | (x << (32 - n)); };
    for (var o = 0; o < m.length; o += 64) {
      var w = [], a = H.slice();
      for (var t = 0; t < 64; t++) {
        if (t < 16) w[t] = (m[o + t * 4] << 24) | (m[o + t * 4 + 1] << 16) | (m[o + t * 4 + 2] << 8) | m[o + t * 4 + 3];
        else { var s0 = r(w[t - 15], 7) ^ r(w[t - 15], 18) ^ (w[t - 15] >>> 3), s1 = r(w[t - 2], 17) ^ r(w[t - 2], 19) ^ (w[t - 2] >>> 10); w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0; }
        var S1 = r(a[4], 6) ^ r(a[4], 11) ^ r(a[4], 25), ch = (a[4] & a[5]) ^ (~a[4] & a[6]), t1 = (a[7] + S1 + ch + K[t] + w[t]) | 0;
        var S0 = r(a[0], 2) ^ r(a[0], 13) ^ r(a[0], 22), mj = (a[0] & a[1]) ^ (a[0] & a[2]) ^ (a[1] & a[2]), t2 = (S0 + mj) | 0;
        a = [(t1 + t2) | 0, a[0], a[1], a[2], (a[3] + t1) | 0, a[4], a[5], a[6]];
      }
      for (var j = 0; j < 8; j++) H[j] = (H[j] + a[j]) | 0;
    }
    var out = []; H.forEach(function (h) { out.push((h >>> 24) & 255, (h >>> 16) & 255, (h >>> 8) & 255, h & 255); }); return out;
  }
  function hmac(kunci, pesan) {
    var k = utf8(kunci); if (k.length > 64) k = sha256(k); while (k.length < 64) k.push(0);
    return sha256(k.map(function (x) { return x ^ 0x5c; }).concat(sha256(k.map(function (x) { return x ^ 0x36; }).concat(utf8(pesan)))));
  }
  function b64(bytes) { return btoa(String.fromCharCode.apply(null, bytes)); }
  function hex(bytes) { return bytes.map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }

  /* ---------- tabel di memori ---------- */
  function idx(t) { if (!IDX[t]) { IDX[t] = {}; T[t].forEach(function (r, i) { if (r.id) IDX[t][r.id] = i; }); } return IDX[t]; }
  var db = {
    all: function (t) { return (T[t] = T[t] || []).filter(function (r) { return !r.__kosong; }); },
    get: function (t, id) { T[t] = T[t] || []; var i = idx(t)[id]; return i === undefined ? null : T[t][i]; },
    insert: function (t, rows) { T[t] = T[t] || []; rows.forEach(function (r) { r = JSON.parse(JSON.stringify(r)); if (r.id !== undefined) r.id = String(r.id); T[t].push(r); if (r.id) idx(t)[r.id] = T[t].length - 1; }); kotor = true; },
    update: function (t, id, patch) { var r = db.get(t, id); if (!r) throw new Error('Baris ' + id + ' tidak ada di ' + t + '.'); Object.keys(patch).forEach(function (k) { r[k] = patch[k]; }); if (Object.keys(patch).every(function (k) { return patch[k] === ''; })) r.__kosong = true; kotor = true; }
  };
  db.append = db.insert;
  var kotor = false, dalamKunci = false;
  var simpan = function () {
    if (!kotor) return; kotor = false;
    try { localStorage.setItem(KUNCI, JSON.stringify({ T: T, META: META })); } catch (e) { console.warn('Demo: penyimpanan lokal penuh, data hanya di memori.'); }
  };
  var simpanBerkas = function () { try { var o = {}; Object.keys(BERKAS).forEach(function (k) { if (BERKAS[k].simpan) o[k] = BERKAS[k]; }); localStorage.setItem(KUNCI_B, JSON.stringify(o)); } catch (e) { } };

  /* ---------- berkas contoh ---------- */
  function buktiContoh() {
    var c = document.createElement('canvas'); c.width = 420; c.height = 560; var g = c.getContext('2d');
    g.fillStyle = '#F6FAF7'; g.fillRect(0, 0, 420, 560); g.fillStyle = '#28796A'; g.fillRect(0, 0, 420, 90);
    g.fillStyle = '#fff'; g.font = 'bold 22px Arial'; g.fillText('Bank Contoh · m-Banking', 24, 54);
    g.fillStyle = '#166534'; g.font = 'bold 26px Arial'; g.fillText('✓ Transfer Berhasil', 24, 150);
    g.fillStyle = '#1F2D2B'; g.font = '16px Arial';
    [['Tanggal', F.tgl(F.hariIni())], ['Ke rekening', 'Kas RT a.n. Bendahara'], ['Berita', 'Iuran bulan ini'], ['No. referensi', 'TRX' + Math.floor(Math.random() * 1e9)]].forEach(function (x, i) { g.fillStyle = '#7A8C88'; g.fillText(x[0], 24, 210 + i * 56); g.fillStyle = '#1F2D2B'; g.fillText(x[1], 24, 232 + i * 56); });
    g.font = 'bold 34px Arial'; g.fillText('Rp 125.000', 24, 480); g.font = '12px Arial'; g.fillStyle = '#7A8C88'; g.fillText('Gambar contoh mode demo', 24, 530);
    return c.toDataURL('image/jpeg', 0.8);
  }
  function htmlSurat(s, d) {
    var qr = ''; try { var q = qrcode(0, 'M'); q.addData(d.URL_VERIFIKASI || d.KODE_VERIFIKASI); q.make(); qr = q.createImgTag(3, 2); } catch (e) { }
    var baris = [['Nama', d.NAMA], ['NIK', d.NIK], ['Nomor KK', d.NO_KK], ['Tempat, tanggal lahir', d.TTL], ['Jenis kelamin', d.JENIS_KELAMIN], ['Agama', d.AGAMA], ['Pekerjaan', d.PEKERJAAN], ['Status perkawinan', d.STATUS_KAWIN], ['Alamat', d.ALAMAT]];
    var e = function (x) { return String(x == null ? '' : x).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
    return '<!doctype html><html lang="id"><head><meta charset="utf-8"><title>' + e(d.NOMOR) + '</title><style>body{font:14px/1.6 Arial,sans-serif;max-width:720px;margin:32px auto;padding:0 32px;color:#111}.kop{text-align:center;border-bottom:3px double #111;padding-bottom:8px}.kop b{display:block;font-size:17px}h2{text-align:center;text-decoration:underline;font-size:16px;margin:24px 0 0}.no{text-align:center;margin:0 0 18px}td{padding:2px 6px;vertical-align:top}.ttd{display:flex;justify-content:space-between;margin-top:36px;text-align:center}.ttd div{width:45%}.kaki{font-size:11px;color:#555;font-style:italic;margin-top:24px;border-top:1px solid #ddd;padding-top:8px}.demo{background:#FEF9C3;padding:8px 12px;border-radius:8px;font-size:12px}@media print{.demo{display:none}}</style></head><body>' +
      '<p class="demo">Pratinjau mode demo — di server asli, surat ini dibuat dari template Google Docs dan diunduh sebagai PDF. Tekan Ctrl+P untuk mencetak.</p>' +
      '<div class="kop"><b>RUKUN TETANGGA ' + e(d.RT) + ' / RUKUN WARGA ' + e(d.RW) + '</b><b>' + e(String(d.WILAYAH).toUpperCase()) + ' — KELURAHAN ' + e(String(d.KELURAHAN).toUpperCase()) + '</b><span>Kecamatan ' + e(d.KECAMATAN) + ', ' + e(d.KOTA) + ' · Sekretariat: ' + e(d.ALAMAT_SEKRETARIAT) + '</span></div>' +
      '<h2>' + e(d.JENIS_SURAT) + '</h2><p class="no">Nomor: ' + e(d.NOMOR) + '</p><p>Yang bertanda tangan di bawah ini, Ketua RT ' + e(d.RT) + ' RW ' + e(d.RW) + ' ' + e(d.WILAYAH) + ', menerangkan bahwa:</p><table>' +
      baris.map(function (b) { return '<tr><td style="width:170px">' + b[0] + '</td><td>:</td><td>' + e(b[1]) + '</td></tr>'; }).join('') + '</table>' +
      '<p>Orang tersebut benar warga kami yang berdomisili di alamat di atas. Surat pengantar ini diberikan untuk keperluan: <b>' + e(d.KEPERLUAN) + '</b>.</p>' +
      Object.keys(d).filter(function (k) { return ['NAMA_USAHA', 'ALAMAT_USAHA', 'BIDANG_USAHA', 'PENGHASILAN', 'NAMA_PASANGAN'].indexOf(k) > -1; }).map(function (k) { return '<p>' + e(k.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, function (c) { return c.toUpperCase(); })) + ': ' + e(d[k]) + '</p>'; }).join('') +
      '<p>Demikian surat ini dibuat untuk dipergunakan sebagaimana mestinya.</p><div class="ttd"><div>Mengetahui,<br>Pemohon<br><br><br><br><br>' + e(d.NAMA) + '</div><div>' + e(d.KELURAHAN) + ', ' + e(d.TANGGAL) + '<br>' + e(d.JABATAN) + '<br>' + qr + '<br><b>' + e(String(d.NAMA_KETUA).toUpperCase()) + '</b></div></div>' +
      '<p class="kaki">Ditandatangani elektronik (' + e(d.METODE_TTD) + '). Periksa keaslian: pindai QR atau buka ' + e(d.URL_VERIFIKASI) + ' — kode ' + e(d.KODE_VERIFIKASI) + '.</p></body></html>';
  }
  function keB64(html) { return btoa(unescape(encodeURIComponent(html))); }

  /* ---------- adaptor env ---------- */
  var SECRET = 'demo-secret-wargahub';
  function pasangEnv() {
    CC.env = {
      demo: true, db: db,
      lock: function (fn) {
        if (dalamKunci) return fn();
        var cadang = JSON.stringify(T), cadMeta = JSON.stringify(META); dalamKunci = true;
        try { var r = fn(); return r; } catch (e) { T = JSON.parse(cadang); META = JSON.parse(cadMeta); IDX = {}; throw e; } finally { dalamKunci = false; }
      },
      now: function () { return new Date(); }, uuid: function () { return crypto.randomUUID ? crypto.randomUUID() : 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2); },
      hmac: function (s) { return b64(hmac(SECRET, s)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_'); },
      sha256hex: function (s) { return hex(sha256(utf8(s))); },
      b64enc: function (s) { return btoa(unescape(encodeURIComponent(s))); }, b64dec: function (s) { return decodeURIComponent(escape(atob(s))); },
      seq: function (k) { META.seq[k] = (META.seq[k] || 0) + 1; return META.seq[k]; }, seqSet: function (k, v) { META.seq[k] = Math.max(v, META.seq[k] || 0); },
      revokedSejak: function () { return 0; }, cabutSesi: function () { },
      cacheGet: function (k) { var x = CACHE[k]; return x && x.e > Date.now() ? x.v : null; }, cachePut: function (k, v, ttl) { CACHE[k] = { v: String(v), e: Date.now() + (ttl || 600) * 1000 }; },
      googleClientId: function () { return ''; },
      verifikasiGoogle: function (t) { var m = String(t).match(/^demo:(.+@.+)$/); if (!m) { var e = new Error('Token Google tidak valid.'); e.code = 'AUTH'; throw e; } return { email: m[1], nama: m[1].split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }).replace(/\d+/g, '').trim() }; },
      cekDarurat: function (u, p) { return u === 'darurat' && p === 'demo12345' ? { ok: true } : { ok: false, code: 'AUTH', pesan: 'Nama pengguna atau kata sandi salah. (Demo: darurat / demo12345)' }; },
      simpanBerkas: function (o) { var id = 'demo-' + CC.env.uuid().slice(0, 12); BERKAS[id] = { mime: o.mime, data: String(o.data).replace(/^data:[^,]+,/, ''), nama: o.nama }; return { id: id, url: 'demo:' + id }; },
      ambilBerkas: function (ref) {
        ref = String(ref || '');
        if (ref === 'contoh:bukti') { var u = buktiContoh(); return { mime: 'image/jpeg', data: u.split(',')[1], nama: 'bukti-contoh.jpg' }; }
        var b = BERKAS[ref.replace(/^demo:/, '')]; if (!b) throw CC.galat('NOT_FOUND', 'Berkas demo tidak ditemukan (berkas demo hanya tersimpan selama sesi browser).');
        return b;
      },
      renderSurat: function (s, d) { var id = 'demo-srt-' + s.id; BERKAS[id] = { mime: 'text/html', data: keB64(htmlSurat(s, d)), nama: (s.nomor_surat || s.id) + '.html', simpan: true }; simpanBerkas(); return { fileId: 'demo:' + id, url: 'demo:' + id, hash: CC.env.sha256hex(id) }; },
      pindaiTemplate: function () { return { nama: 'Template contoh (demo)', sistem: ['NOMOR', 'NAMA', 'NIK', 'ALAMAT', 'KEPERLUAN', 'TANGGAL', 'QR'], bidang: [{ kunci: 'TUJUAN_INSTANSI', label: 'Tujuan Instansi', tipe: 'teks', wajib: false }], punyaQR: true }; },
      punyaTokenWA: function () { return !!META.token; }, tokenWASamar: function () { return META.token ? META.token.slice(0, 4) + '••••••' + META.token.slice(-3) : ''; },
      simpanTokenWA: function (v) { META.token = v; }, sisaKuotaEmail: function () { return 100; }, statusTrigger: function () { return ['pemicuMenit (demo)']; }, pasangTrigger: function () { },
      waDevice: function () { return { device: '6281200000000', status: 'connect', paket: 'Demo', kuota: '1000', kedaluwarsa: '-' }; },
      waKirimLangsung: function () { return { terkirim: true }; }, emailKirimLangsung: function () { return { terkirim: true, sisaKuota: 99 }; },
      waValidate: function (n) { var o = {}; n.forEach(function (x) { o[x] = (+x.slice(-1)) % 7 === 3 ? 'Tidak Terdaftar' : 'Terdaftar'; }); return o; },
      prosesAntrianNotif: function (opsi) {
        opsi = opsi || {}; var w = CC.waktu(), n = 0, tujuan = [], per = {};
        CC.env.lock(function () {
          var blast = {}; db.all('BlastWA').forEach(function (b) { if (b.Status === 'Berjalan') blast[b.id] = b; });
          db.all('AntrianNotif').forEach(function (r) {
            if (r.Status !== 'Antri') return;
            if (r.BlastID) { if (opsi.blastId && r.BlastID !== opsi.blastId) return; var b = blast[r.BlastID]; if (!b) return; per[r.BlastID] = (per[r.BlastID] || 0) + 1; if (per[r.BlastID] > +b.UkuranBatch) return; }
            else if (opsi.hanyaBlast) return;
            db.update('AntrianNotif', r.id, { Status: 'Terkirim', Respon: 'OK (demo)', DikirimPada: w }); n++; tujuan.push(r.Tujuan);
          });
          Object.keys(blast).forEach(function (id) { var rows = db.all('AntrianNotif').filter(function (r) { return r.BlastID === id; }), t = rows.filter(function (r) { return r.Status === 'Terkirim'; }).length, sisa = rows.filter(function (r) { return r.Status === 'Antri'; }).length; db.update('BlastWA', id, { Terkirim: t, Status: sisa ? 'Berjalan' : 'Selesai', SelesaiPada: sisa ? '' : w }); });
          if (tujuan.length) CC.crmCatatKirim(tujuan);
        });
        return { dikirim: n, gagal: 0, sisa: false };
      },
      ai: function (prompt, o) {
        var d = {};
        if (/pengaduan warga/.test(prompt)) d = { tanggapan: 'Terima kasih atas laporannya. Petugas lingkungan akan mengecek lokasi besok pukul 09.00 WIB dan kami kabari hasilnya di sini.', statusDisarankan: 'Diproses' };
        else if (/pengumuman warga/.test(prompt)) { var poin = (prompt.split('Poin: ')[1] || '').split('\n')[0]; d = { judul: 'Pemberitahuan untuk Warga', isi: 'Assalamu\'alaikum warga yang kami hormati,\n\n' + poin.charAt(0).toUpperCase() + poin.slice(1) + '.\n\nMohon kehadiran dan partisipasinya. Terima kasih.' }; }
        else if (/3 poin ringkas/.test(prompt)) { var k = JSON.parse(prompt.split('pribadi): ')[1].split('\n')[0]); d = { poin: ['Kolektibilitas iuran bulan ini ' + k.iuranPersen + '% dengan saldo kas ' + CC.rupiah(k.saldo) + '.', k.tunggakanKK + ' KK masih menunggak (total ' + CC.rupiah(k.tunggakanNominal) + ') dan ' + k.aduanOpen + ' pengaduan belum selesai.', 'Saran: kirim pengingat WA ke KK menunggak dan jadwalkan penanganan pengaduan terlama minggu ini.'] }; }
        else if (/bukti transfer/.test(prompt)) d = { nominal: 125000, tanggal: F.hariIni(), bank: 'Bank Contoh', penerima: 'Kas RT', catatan: 'Contoh hasil baca (demo)', keyakinan: 0.91 };
        else d = { ok: true, pesan: 'siap' };
        return { data: d, teks: JSON.stringify(d), penyedia: 'Demo AI', model: 'contoh', ms: 120, percobaan: [] };
      },
      aiAktif: function () { return true; }, nq: function () { setTimeout(function () { CC.env.prosesAntrianNotif({}); }, 1500); }, log: function (s) { console.log('[demo]', s); }
    };
  }
  /* ---------- aksi khusus server, versi demo ---------- */
  function aksiDemo() {
    var AI = { gemini: { penyedia: 'Google Gemini', jenis: 'gemini', endpoint: 'https://generativelanguage.googleapis.com/v1beta', kunciUrl: 'https://aistudio.google.com/apikey', batas: 'Paket gratis AI Studio', model: [{ id: 'gemini-flash-latest', ket: 'Flash terbaru (alias)', gambar: true }, { id: 'gemini-flash-lite-latest', ket: 'Flash-Lite terbaru', gambar: true }] },
      groq: { penyedia: 'Groq', jenis: 'openai', endpoint: 'https://api.groq.com/openai/v1', kunciUrl: 'https://console.groq.com/keys', batas: 'Cek batas di console.groq.com', model: [{ id: 'qwen/qwen3.8-27b', ket: 'Qwen 3.8 27B — teks + gambar', gambar: true }, { id: 'llama-3.3-70b-versatile', ket: 'Llama 3.3 70B — teks saja', gambar: false }] },
      openrouter: { penyedia: 'OpenRouter', jenis: 'openai', endpoint: 'https://openrouter.ai/api/v1', kunciUrl: 'https://openrouter.ai/settings/keys', batas: 'Model :free dibatasi per hari', model: [{ id: 'openrouter/free', ket: 'Router model gratis', gambar: true, gratis: true }] },
      mistral: { penyedia: 'Mistral', jenis: 'openai', endpoint: 'https://api.mistral.ai/v1', kunciUrl: 'https://console.mistral.ai/api-keys', batas: 'Cek batas paket', model: [{ id: 'mistral-small-latest', ket: 'Mistral Small — teks + gambar', gambar: true }] } };
    var preset = function (ep) { return /generative/.test(ep) ? 'gemini' : /groq/.test(ep) ? 'groq' : /openrouter/.test(ep) ? 'openrouter' : /mistral/.test(ep) ? 'mistral' : 'lain'; };
    var daftar = function () { return CC.urut(db.all('Pengaturan_AI'), 'Urutan_Prioritas').map(function (r) { return { id: r.id, penyedia: r.Penyedia, model: r.Model, urutan: +r.Urutan_Prioritas, aktif: r.Status_Aktif === 'Aktif', jenis: r.Jenis_API, endpoint: r.Endpoint, preset: preset(r.Endpoint), batas: r.Batas_Harian_Catatan, punyaKunci: !!META['ai_' + r.id], kunci: META['ai_' + r.id] ? 'demo••••••key' : '', hariIni: 0, berhasil: 0, gagal: 0, rataMs: 0, errTerakhir: '', dingin: false, kunciUrl: (AI[preset(r.Endpoint)] || {}).kunciUrl || '' }; }); };
    var SA = ['SUPER_ADMIN'];
    CC.aksi('ai.list', { roles: SA, fn: function () { return daftar(); } });
    CC.aksi('ai.katalog', { roles: SA, fn: function () { return { kebutuhan: 'gambar', urutan: ['gemini', 'groq', 'openrouter', 'mistral'], preset: AI }; } });
    CC.aksi('ai.model', { roles: SA, fn: function (c, d) { var p = daftar().filter(function (x) { return x.id === d.id; })[0]; return { id: p.id, penyedia: p.penyedia, model: p.model, kebutuhan: 'gambar', rekomendasi: (AI[p.preset] || { model: [] }).model, langsung: null, diambil: '', galat: d.muat ? 'Mode demo: daftar model langsung hanya tersedia di server asli.' : '' }; } });
    CC.aksi('ai.kunci', { roles: SA, fn: function (c, d) { META['ai_' + d.id] = d.nilai === '__HAPUS__' ? '' : 'ada'; c.pesan = 'Kunci tersimpan (demo).'; return { id: d.id, ada: !!META['ai_' + d.id], samar: META['ai_' + d.id] ? 'demo••••••key' : '' }; } });
    CC.aksi('ai.uji', { roles: SA, fn: function (c, d) { var p = daftar().filter(function (x) { return x.id === d.id; })[0]; CC.cek(p.punyaKunci, 'Kunci API belum diisi.'); c.pesan = p.penyedia + ' · ' + (d.model || p.model) + ' tersambung (demo, 120 ms).'; return { ms: 120 }; } });
    CC.aksi('ai.hapus', { roles: SA, tulis: true, fn: function (c, d) { var k = {}; CC.SKEMA.Pengaturan_AI.forEach(function (x) { k[x] = ''; }); db.update('Pengaturan_AI', d.id, k); c.pesan = 'Penyedia dihapus.'; return null; } });
    CC.aksi('ai.simpan', { roles: SA, tulis: true, fn: function (c, d) {
      if (d.urutanIds) { d.urutanIds.forEach(function (id, i) { db.update('Pengaturan_AI', id, { Urutan_Prioritas: i + 1 }); }); c.pesan = 'Urutan disimpan.'; return null; }
      if (d.hanyaModel) { db.update('Pengaturan_AI', d.id, { Model: d.model }); c.pesan = 'Model disimpan.'; return { id: d.id, model: d.model }; }
      var pr = AI[d.preset] || {}, rec = { Penyedia: d.penyedia || pr.penyedia, Model: d.model || (pr.model && pr.model[0].id), Status_Aktif: d.aktif === false ? 'Nonaktif' : 'Aktif', Jenis_API: d.jenis || pr.jenis, Endpoint: d.endpoint || pr.endpoint, Batas_Harian_Catatan: d.batas || pr.batas || '' };
      if (d.id) { db.update('Pengaturan_AI', d.id, rec); c.pesan = 'Diperbarui.'; return { id: d.id }; }
      rec.id = 'AI-' + CC.pad(CC.env.seq('SEQ_AI') + 10, 3); rec.Urutan_Prioritas = db.all('Pengaturan_AI').length + 1; db.insert('Pengaturan_AI', [rec]); c.pesan = 'Penyedia ditambahkan.'; return { id: rec.id };
    } });
    CC.aksi('rahasia.status', { roles: SA, fn: function () { return { GOOGLE_CLIENT_ID: { ada: false, samar: '' }, FONNTE_TOKEN: { ada: !!META.token, samar: CC.env.tokenWASamar() }, darurat: { user: 'darurat', terkunci: false }, versi: CC.VERSI + ' (demo)', spreadsheet: true, template: true, pemicu: ['pemicuMenit (demo)'] }; } });
    CC.aksi('rahasia.simpan', { roles: SA, fn: function () { throw CC.galat('DEMO', 'Mode demo: Client ID diisi setelah backend Apps Script terpasang.'); } });
    CC.aksi('darurat.ganti', { roles: SA, fn: function () { throw CC.galat('DEMO', 'Mode demo: sandi darurat tetap "demo12345".'); } });
    CC.aksi('sesi.keluarSemua', { roles: CC.SEMUA, fn: function () { return { ok: true }; } });
    ['migrasi.sumber', 'migrasi.impor'].forEach(function (a) { CC.aksi(a, { roles: SA, fn: function () { throw CC.galat('DEMO', 'Impor dari spreadsheet lama hanya tersedia di server Apps Script.'); } }); });
  }
  function seed() {
    T = {}; IDX = {}; META = { seq: {}, token: '' }; Object.keys(CC.SKEMA).forEach(function (t) { T[t] = []; });
    CC.seedBawaan();
    CC.env.db.insert('Pengaturan_AI', [['Google Gemini', 'gemini-flash-latest', 'gemini', 'https://generativelanguage.googleapis.com/v1beta'], ['Groq', 'qwen/qwen3.8-27b', 'openai', 'https://api.groq.com/openai/v1'], ['OpenRouter', 'openrouter/free', 'openai', 'https://openrouter.ai/api/v1'], ['Mistral', 'mistral-small-latest', 'openai', 'https://api.mistral.ai/v1']].map(function (x, i) {
      return { id: 'AI-00' + (i + 1), Penyedia: x[0], Model: x[1], Urutan_Prioritas: i + 1, Status_Aktif: 'Aktif', Jenis_API: x[2], Endpoint: x[3], Batas_Harian_Catatan: '' }; }));
    CC.dataContoh({ adminContoh: true });
    CC.env.db.all('Surat').forEach(function (s) { if (s.file_id === 'contoh:pdf') { var h = CC.env.renderSurat(s, CC.dataTemplate(s)); CC.env.db.update('Surat', s.id, { file_id: h.fileId, link_PDF: h.url, hash_pdf: h.hash }); } });
    if (CC.setelan('APP_URL') === '') CC.env.db.update('Pengaturan', 'APP_URL', { nilai: location.origin + location.pathname.replace(/index\.html$/, '') });
    CC.crmSync({ me: { nama: 'demo' } }); kotor = true; simpan();
  }
  return {
    siapkan: function () {
      pasangEnv(); aksiDemo();
      try { var raw = localStorage.getItem(KUNCI); if (raw) { var o = JSON.parse(raw); T = o.T; META = o.META; } BERKAS = JSON.parse(localStorage.getItem(KUNCI_B) || '{}'); } catch (e) { T = {}; }
      if (!T.Warga || !T.Warga.length) seed();
      setInterval(simpan, 2000); window.addEventListener('pagehide', simpan);
      return Promise.resolve();
    },
    reset: function () { localStorage.removeItem(KUNCI); localStorage.removeItem(KUNCI_B); BERKAS = {}; seed(); },
    kirim: function (req) {
      req = JSON.parse(JSON.stringify(req));
      return new Promise(function (ok) {
        setTimeout(function () {
          var t0 = performance.now(), res;
          if (req.action === 'batch') res = { ok: true, data: (req.payload.calls || []).slice(0, 10).map(function (c) { var a = CC.A[c.action]; return !a || a.tulis ? { ok: false, error: { code: 'VALIDATION', message: 'Batch hanya untuk aksi baca.' } } : CC.handle({ action: c.action, token: req.token, payload: c.payload || {} }); }) };
          else {
            var ses = req.payload && req.payload._sesudah; if (ses) delete req.payload._sesudah;
            res = CC.handle(req);
            if (res.ok && ses) { var tok = res.tokenBaru || (res.data && res.data.token) || req.token; res.sesudah = ses.map(function (c) { return CC.handle({ action: c[0], token: tok, payload: c[1] || {} }); }); }
          }
          res.ms = Math.round(performance.now() - t0); res.v = CC.VERSI + '-demo';
          ok(JSON.parse(JSON.stringify(res)));
        }, 80 + Math.random() * 60);
      });
    }
  };
})();
