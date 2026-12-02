/* =====================================================================
   WargaHub — inti.js: mesin frontend (gas-scale-turbo2 §4)
   API (POST text/plain, batch, retry baca, token geser) · Data (SWR 30 dtk, dedupe, epoch tulis,
   batcher per tik, prefetch, sessionStorage) · Sesi · UI (toast, laci, modal) · Router instan
   · Grafik SVG · Ekspor Excel (.xlsx asli) & PDF (cetak) · kompres foto.
   ===================================================================== */
var CFG = window.CONFIG || {};
CFG.USE_MOCK = CFG.USE_MOCK === true || !CFG.GAS_API_URL || /GANTI|XXXX/.test(CFG.GAS_API_URL);

/* ---------------------------- util ---------------------------- */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function $(s, r) { return (r || document).querySelector(s); }
function aman(el) { return el || {}; }  /* elemen bisa hilang bila pengguna pindah menu saat data masih dimuat */
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
var F = {
  rp: function (n) { return 'Rp ' + String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); },
  rpPendek: function (n) { n = Number(n) || 0; var a = Math.abs(n); return (n < 0 ? '−' : '') + (a >= 1e9 ? (a / 1e9).toFixed(1).replace('.', ',') + ' M' : a >= 1e6 ? (a / 1e6).toFixed(1).replace('.', ',').replace(',0', '') + ' jt' : a >= 1e3 ? Math.round(a / 1e3) + ' rb' : a); },
  tgl: function (s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? +m[3] + ' ' + BLN[+m[2] - 1] + ' ' + m[1] : (s || '-'); },
  tglJam: function (s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/); return m ? +m[3] + ' ' + BLN[+m[2] - 1] + ' · ' + m[4] + ':' + m[5] : F.tgl(s); },
  periode: function (p) { var m = String(p || '').match(/^(\d{4})-(\d{2})/); return m ? BULAN[+m[2] - 1] + ' ' + m[1] : p; },
  umur: function (jam) { jam = Number(jam) || 0; if (jam < 1) return Math.max(1, Math.round(jam * 60)) + 'm'; if (jam < 24) { var h = Math.floor(jam); return CC_pad(h) + 'j ' + CC_pad(Math.round((jam - h) * 60)) + 'm'; } return Math.floor(jam / 24) + 'h ' + CC_pad(Math.round(jam % 24)) + 'j'; },
  angka: function (n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); },
  hariIni: function () { var d = new Date(); return d.getFullYear() + '-' + CC_pad(d.getMonth() + 1) + '-' + CC_pad(d.getDate()); },
  periodeIni: function () { var d = new Date(); return d.getFullYear() + '-' + CC_pad(d.getMonth() + 1); }
};
function CC_pad(n) { n = String(n); return n.length < 2 ? '0' + n : n; }
function inisial(n) { return String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (x) { return x[0].toUpperCase(); }).join(''); }
var WARNA_AVA = ['#3E9C8A', '#4F8FBF', '#C07A4A', '#8A6FB8', '#5E9E55', '#C4677A', '#2F7F92', '#9A8A3C'];
function ava(nama, k) { var h = 0; String(nama || '').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) | 0; }); return '<span class="ava ' + (k || '') + '" style="background:' + WARNA_AVA[Math.abs(h) % WARNA_AVA.length] + '" aria-hidden="true">' + esc(inisial(nama)) + '</span>'; }
/* status → lencana (warna + ikon + teks, WCAG: tidak hanya warna) */
var STATUS = {
  Diajukan: ['info', 'send'], Diproses: ['waspada', 'hourglass'], Disetujui: ['utama', 'check'], Selesai: ['ok', 'check-circle'], Ditolak: ['bahaya', 'x-circle'],
  Lunas: ['ok', 'check-circle'], Sebagian: ['waspada', 'hourglass'], Belum: ['bahaya', 'alert'], Menunggu: ['waspada', 'clock'], Diterima: ['ok', 'check'],
  Open: ['bahaya', 'alert'], Terverifikasi: ['ok', 'check-circle'], Aktif: ['ok', 'check'], Nonaktif: ['', 'x'], Pindah: ['', 'swap'], 'Perlu Cek': ['waspada', 'alert'],
  Terkirim: ['ok', 'check'], Gagal: ['bahaya', 'x-circle'], Antri: ['waspada', 'clock'], Batal: ['', 'x'], Berjalan: ['info', 'send'], Dihentikan: ['', 'x'], Terdaftar: ['ok', 'whatsapp'], 'Tidak Terdaftar': ['bahaya', 'x']
};
function lencana(s, teks) { var x = STATUS[s] || ['', 'info']; return '<span class="lencana ' + x[0] + '">' + ic(x[1]) + esc(teks || s) + '</span>'; }
function kosong(teks, ikon, aksi) { return '<div class="kosong"><div class="bulat">' + ic(ikon || 'info', 'lg') + '</div><div>' + esc(teks) + '</div>' + (aksi || '') + '</div>'; }

/* ---------------------------- bilah muat ---------------------------- */
var Muat = { n: 0, el: null,
  mulai: function () { this.n++; this.el = this.el || $('#muat'); if (this.el && this.n === 1) { this.el.className = ''; void this.el.offsetWidth; this.el.className = 'jalan'; } },
  selesai: function () { this.n = Math.max(0, this.n - 1); if (!this.n && this.el) this.el.className = 'selesai'; } };

/* ---------------------------- API ---------------------------- */
var BACA = {};
function aksiBaca(d) { d.split(/\s+/).forEach(function (a) { if (a) BACA[a] = 1; }); }
aksiBaca('auth.config auth.boot dash.data dash.grafik warga.list warga.detail surat.jenis surat.list surat.detail surat.pindaiTemplate iuran.jenis iuran.tagihanSaya iuran.list iuran.matriks ' +
  'kas.list kas.laporan info.list agenda.list aduan.list aduan.detail audit.list pengguna.list pengaturan.get berkas.lihat verif.cek notif.config notif.queue wa.audience wa.blastList ' +
  'crm.list crm.detail ai.status ai.list ai.katalog rahasia.status migrasi.sumber');
function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
ApiError.prototype = Object.create(Error.prototype);
var API = {
  token: '', putus: false, lastMs: 0, versiServer: '',
  panggil: function (action, payload, o) {
    o = o || {};
    var self = this, req = { action: action, token: this.token, payload: payload || {} };
    if (o.sesudah) req.payload._sesudah = o.sesudah;
    if (!o.diam) Muat.mulai();
    return this._kirim(req, o, 0).then(function (res) {
      if (!o.diam) Muat.selesai();
      if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
      if (res.ms != null) self.lastMs = res.ms;
      if (res.v) self.versiServer = res.v;
      if (res.nq > 0) kurasNotif();
      if (!res.ok) {
        var er = res.error || {};
        if (er.code === 'AUTH_REQUIRED' && action.indexOf('auth.') !== 0) Sesi.berakhir(er.message);
        throw new ApiError(er.code, er.message, er.fields);
      }
      if (!BACA[action] && action !== 'batch' && !o.tanpaEpoch) Data.setelahTulis(o.sesudah, res.sesudah);
      return o.lengkap ? res : res.data;
    }, function (err) {
      if (!o.diam) Muat.selesai();
      throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
    });
  },
  _kirim: function (req, o, coba) {
    var self = this;
    if (CFG.USE_MOCK) return Demo.kirim(req);
    var ctrl = window.AbortController ? new AbortController() : null;
    var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
    var bolehUlang = BACA[req.action] || req.action === 'batch';
    return fetch(CFG.GAS_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Respons bukan JSON. Periksa URL /exec dan akses "Siapa saja".'); } })
      .then(function (res) {
        self.putus = false; Shell.jaringan(true);
        if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        return res;
      }, function (err) {
        clearTimeout(batas);
        if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        self.putus = true; Shell.jaringan(false);
        throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons (batas waktu). Coba lagi.' : 'Tidak dapat terhubung ke server.');
      });
  },
  hangatkan: function (l) {
    if (CFG.USE_MOCK) return;
    try { var k = 'warm_' + l, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000) return; sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_API_URL + '?w=' + l, { mode: 'no-cors' }).catch(function () { }); } catch (e) { }
  }
};
var kurasNotif = debounce(function () { API.panggil('notif.kuras', {}, { diam: true, tanpaEpoch: true }).catch(function () { }); }, 600);

/* ---------------------------- Data: SWR + batch + prefetch ---------------------------- */
function hashData(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
var Data = {
  c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
  kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ambil: function (a, p, o) {
    o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
    this.dipakai[k] = 1;
    if (e && !o.paksa && !e.tulis) { if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true); return Promise.resolve(e.d); }
    return this._jaringan(a, p, k, false);
  },
  _jaringan: function (a, p, k, latar) {
    var self = this, ep = this.epoch;
    if (this.inflight[k]) return this.inflight[k];
    var pr = this._antre(a, p, latar).then(function (d) {
      delete self.inflight[k];
      if (ep !== self.epoch && latar) return d;
      var lama = self.c[k], h = hashData(d);
      self.c[k] = { d: d, t: Date.now(), h: h }; self.simpanSesi();
      if (latar && lama && lama.h !== h && self.dipakai[k]) Router.segarkanDiam();
      return d;
    }, function (er) { delete self.inflight[k]; if (latar) return null; throw er; });
    this.inflight[k] = pr; return pr;
  },
  _antre: function (a, p, diam) {
    var self = this;
    return new Promise(function (ok, gagal) {
      if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
      self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
    });
  },
  _kirimAntre: function () {
    var q = this.antre; this.antre = null;
    while (q && q.length) {
      var paket = q.splice(0, 10);
      if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal); continue; }
      (function (paket) {
        API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) })
          .then(function (hasil) {
            paket.forEach(function (j, i) {
              var r = hasil[i] || {};
              if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
              if (r.ok) j.ok(r.data); else { if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message); j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message)); }
            });
          }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
      })(paket);
    }
  },
  setelahTulis: function (minta, hasil) {
    this.epoch++; var c = this.c, self = this;
    Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
    (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; });
  },
  hapusSemua: function () { this.c = {}; this.inflight = {}; this.epoch++; try { sessionStorage.removeItem('swr_' + Sesi.uid); } catch (e) { } },
  prefetch: function (daftar, segera) {
    var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
    if (segera) f(); else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
  },
  simpanSesi: debounce(function () { try { var o = {}; Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { if (k.indexOf('berkas.lihat') !== 0) o[k] = Data.c[k]; }); sessionStorage.setItem('swr_' + Sesi.uid, JSON.stringify(o)); } catch (e) { } }, 1200),
  pulihkanSesi: function () { try { var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); } catch (e) { } }
};
function Q(a, p, o) { return Data.ambil(a, p || {}, o); }
function T(a, p, o) { return API.panggil(a, p || {}, o); }

/* ---------------------------- Sesi ---------------------------- */
var Sesi = {
  uid: '', me: null, boot: null,
  punya: function () { try { return !!localStorage.getItem('wh_token'); } catch (e) { return false; } },
  muat: function () { try { API.token = localStorage.getItem('wh_token') || ''; this.uid = localStorage.getItem('wh_uid') || ''; } catch (e) { } },
  simpan: function (token, me) { API.token = token; this.uid = me.id; this.me = me; try { localStorage.setItem('wh_token', token); localStorage.setItem('wh_uid', me.id); } catch (e) { } },
  simpanToken: function (t) { API.token = t; try { localStorage.setItem('wh_token', t); } catch (e) { } },
  bootTersimpan: function () { try { return JSON.parse(sessionStorage.getItem('boot_' + this.uid) || 'null'); } catch (e) { return null; } },
  terapkanBoot: function (b) { this.boot = b; this.me = b.me; this.uid = b.me.id; try { sessionStorage.setItem('boot_' + this.uid, JSON.stringify(b)); } catch (e) { } },
  hapus: function () {
    Data.hapusSemua();
    try { sessionStorage.removeItem('boot_' + this.uid); localStorage.removeItem('wh_token'); localStorage.removeItem('wh_uid'); } catch (e) { }
    API.token = ''; this.me = null; this.boot = null; this.uid = ''; Object.keys(HST).forEach(function (k) { delete HST[k]; });
  },
  berakhir: function (pesan) { if (!this.me && !API.token) return; this.hapus(); App.layarMasuk(pesan || 'Sesi berakhir. Silakan masuk kembali.'); }
};

/* ---------------------------- UI: toast, laci, modal ---------------------------- */
var UI = {
  toast: function (pesan, jenis) {
    var wad = $('#toast'), t = document.createElement('div');
    t.className = 'toast ' + (jenis || ''); t.setAttribute('role', 'status');
    t.innerHTML = ic(jenis === 'bahaya' ? 'x-circle' : jenis === 'waspada' ? 'alert' : 'check-circle') + '<span>' + esc(pesan) + '</span>';
    wad.appendChild(t); setTimeout(function () { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(function () { t.remove(); }, 320); }, jenis === 'bahaya' ? 5200 : 3200);
  },
  galat: function (e) { UI.toast((e && e.message) || 'Terjadi kesalahan.', 'bahaya'); },
  laci: function (o) {
    var l = document.createElement('div'); l.className = 'lapis';
    l.innerHTML = '<aside class="laci ' + (o.lebar ? 'lebar' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(o.judul) + '"><div class="laci-h">' + (o.kepala || '') + '<h2>' + esc(o.judul) + '</h2>' +
      '<button class="btn ikon sm" data-tutup aria-label="Tutup">' + ic('x') + '</button></div><div class="laci-isi">' + (o.isi || '') + '</div>' + (o.kaki ? '<div class="laci-kaki">' + o.kaki + '</div>' : '') + '</aside>';
    document.body.appendChild(l);
    var tutup = function () { l.remove(); document.removeEventListener('keydown', esc_); if (o.saatTutup) o.saatTutup(); };
    var esc_ = function (e) { if (e.key === 'Escape') tutup(); };
    l.addEventListener('click', function (e) { if (e.target === l || e.target.closest('[data-tutup]')) tutup(); });
    document.addEventListener('keydown', esc_);
    var f = l.querySelector('input:not([type=hidden]):not([readonly]),select,textarea'); if (f && window.innerWidth > 600) setTimeout(function () { f.focus(); }, 60);
    return { el: l, isi: l.querySelector('.laci-isi'), kaki: l.querySelector('.laci-kaki'), tutup: tutup };
  },
  modal: function (judul, isi, tombol) {
    return new Promise(function (ok) {
      var l = document.createElement('div'); l.className = 'lapis tengah';
      l.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><h3>' + esc(judul) + '</h3><div>' + isi + '</div><div class="aksi">' +
        (tombol || []).map(function (b, i) { return '<button class="btn ' + (b.kelas || '') + '" data-i="' + i + '">' + esc(b.teks) + '</button>'; }).join('') + '</div></div>';
      document.body.appendChild(l);
      var selesai = function (v) { l.remove(); ok(v); };
      l.addEventListener('click', function (e) {
        var b = e.target.closest('[data-i]'); if (b) { var t = tombol[+b.dataset.i]; selesai(t.nilai !== undefined ? (typeof t.nilai === 'function' ? t.nilai(l) : t.nilai) : +b.dataset.i); }
        else if (e.target === l) selesai(null);
      });
      var f = l.querySelector('input,textarea'); if (f) setTimeout(function () { f.focus(); }, 50);
    });
  },
  konfirmasi: function (judul, pesan, teksOk, bahaya) {
    return UI.modal(judul, '<p class="redup2">' + pesan + '</p>', [{ teks: 'Batal', nilai: false }, { teks: teksOk || 'Ya, lanjutkan', kelas: bahaya ? 'bahaya' : 'utama', nilai: true }]);
  },
  tanya: function (judul, label, o) {
    o = o || {};
    return UI.modal(judul, '<div class="medan"><label>' + esc(label) + '</label>' + (o.area ? '<textarea id="m-tanya" placeholder="' + esc(o.contoh || '') + '"></textarea>' :
      '<input id="m-tanya" type="' + (o.tipe || 'text') + '" ' + (o.pola ? 'inputmode="numeric" maxlength="6" autocomplete="off"' : '') + ' placeholder="' + esc(o.contoh || '') + '">') + (o.bantu ? '<div class="bantu">' + esc(o.bantu) + '</div>' : '') + '</div>',
      [{ teks: 'Batal', nilai: null }, { teks: o.ok || 'Kirim', kelas: o.bahaya ? 'bahaya' : 'utama', nilai: function (l) { return l.querySelector('#m-tanya').value.trim(); } }]);
  },
  sibuk: function (btn, pr) { if (!btn) return pr; btn.classList.add('sibuk'); return pr.then(function (x) { btn.classList.remove('sibuk'); return x; }, function (e) { btn.classList.remove('sibuk'); throw e; }); },
  formData: function (form) {
    var o = {}; $$('input,select,textarea', form).forEach(function (el) {
      if (!el.name) return;
      if (el.type === 'checkbox') o[el.name] = el.checked; else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; } else if (el.type !== 'file') o[el.name] = el.value.trim();
    });
    return o;
  },
  tandaiGalat: function (form, e) {
    $$('.medan.salah', form).forEach(function (m) { m.classList.remove('salah'); var g = m.querySelector('.galat'); if (g) g.remove(); });
    UI.galat(e);
  },
  medan: function (nama, label, o) {
    o = o || {}; var v = o.nilai == null ? '' : o.nilai, wajib = o.wajib ? ' <span class="wajib">*</span>' : '', id = 'f-' + nama + '-' + Math.random().toString(36).slice(2, 6), inp;
    if (o.tipe === 'select') inp = '<select id="' + id + '" name="' + nama + '">' + (o.opsi || []).map(function (x) { var val = Array.isArray(x) ? x[0] : x, lab = Array.isArray(x) ? x[1] : x; return '<option value="' + esc(val) + '"' + (String(val) === String(v) ? ' selected' : '') + '>' + esc(lab) + '</option>'; }).join('') + '</select>';
    else if (o.tipe === 'area') inp = '<textarea id="' + id + '" name="' + nama + '" placeholder="' + esc(o.contoh || '') + '"' + (o.maks ? ' maxlength="' + o.maks + '"' : '') + '>' + esc(v) + '</textarea>';
    else inp = '<input id="' + id + '" name="' + nama + '" type="' + (o.tipe || 'text') + '" value="' + esc(v) + '" placeholder="' + esc(o.contoh || '') + '"' + (o.mono ? ' class="mono"' : '') + (o.mode ? ' inputmode="' + o.mode + '"' : '') + (o.maks ? ' maxlength="' + o.maks + '"' : '') + (o.wajib ? ' required' : '') + (o.attr || '') + '>';
    return '<div class="medan"><label for="' + id + '">' + esc(label) + wajib + '</label>' + inp + (o.bantu ? '<div class="bantu">' + esc(o.bantu) + '</div>' : '') + '</div>';
  },
  unduhBase64: function (b64, mime, nama) {
    var bin = atob(b64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([u], { type: mime })), a = document.createElement('a');
    if (/html/.test(mime)) { window.open(url, '_blank'); } else { a.href = url; a.download = nama; document.body.appendChild(a); a.click(); a.remove(); }
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  },
  /** tampilkan berkas privat (bukti/foto/lampiran) lewat aksi berkas.lihat */
  lihatBerkas: function (ref, id, judul) {
    var l = UI.laci({ judul: judul || 'Berkas', isi: '<div class="sk" style="height:260px"></div>' });
    Q('berkas.lihat', { ref: ref, id: id }, { ttl: 600000 }).then(function (b) {
      l.isi.innerHTML = /^image\//.test(b.mime) ? '<img src="data:' + b.mime + ';base64,' + b.data + '" alt="' + esc(judul || 'berkas') + '" style="width:100%;border-radius:16px">' :
        '<div class="kosong">' + ic('doc', 'xl') + '<button class="btn utama" id="unduh-b">' + ic('download') + 'Unduh berkas</button></div>';
      var u = $('#unduh-b', l.el); if (u) u.onclick = function () { UI.unduhBase64(b.data, b.mime, b.nama || 'lampiran'); };
    }, function (e) { l.isi.innerHTML = kosong(e.message, 'image'); });
  }
};

/** Kompres foto di klien (FR-25, batas 2 MB): sisi terpanjang ≤1600px, JPEG */
function kompresFoto(file) {
  return new Promise(function (ok, gagal) {
    if (!file) return ok(null);
    if (!/^image\/(jpeg|png|webp|heic|heif)/.test(file.type)) return gagal(new Error('Pilih foto JPG atau PNG.'));
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var maks = 1600, s = Math.min(1, maks / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        var q = 0.82, url = c.toDataURL('image/jpeg', q);
        while (url.length > 2.6e6 && q > 0.35) { q -= 0.12; url = c.toDataURL('image/jpeg', q); }
        if (url.length > 2.8e6) return gagal(new Error('Foto terlalu besar meski sudah dikompres (maks 2 MB).'));
        ok({ data: url.split(',')[1], mime: 'image/jpeg', pratinjau: url, kb: Math.round(url.length * 0.75 / 1024) });
      };
      img.onerror = function () { gagal(new Error('Foto tidak bisa dibaca.')); };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}

/* ---------------------------- Ekspor: Excel (.xlsx asli, tanpa pustaka) & PDF (cetak) ---------------------------- */
var Ekspor = {
  crcT: null,
  crc: function (u) { var t = this.crcT; if (!t) { t = this.crcT = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } } var x = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) x = t[(x ^ u[i]) & 255] ^ (x >>> 8); return (x ^ 0xFFFFFFFF) >>> 0; },
  zip: function (berkas) {   // ZIP "stored" (tanpa kompresi) — cukup untuk .xlsx
    var enc = new TextEncoder(), lokal = [], pusat = [], off = 0;
    var u16 = function (v) { return [v & 255, (v >> 8) & 255]; }, u32 = function (v) { return [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255]; };
    berkas.forEach(function (f) {
      var nama = enc.encode(f.n), data = enc.encode(f.d), crc = this.crc(data);
      var h = [0x50, 0x4b, 3, 4].concat(u16(20), u16(0), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(nama.length), u16(0));
      lokal.push(new Uint8Array(h), nama, data);
      pusat.push(new Uint8Array([0x50, 0x4b, 1, 2].concat(u16(20), u16(20), u16(0), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(nama.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off))), nama);
      off += h.length + nama.length + data.length;
    }, this);
    var ukPusat = pusat.reduce(function (a, b) { return a + b.length; }, 0);
    var akhir = new Uint8Array([0x50, 0x4b, 5, 6].concat(u16(0), u16(0), u16(berkas.length), u16(berkas.length), u32(ukPusat), u32(off), u16(0)));
    return new Blob(lokal.concat(pusat, [akhir]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  },
  xlsx: function (rows, nama, judul) {
    if (!rows || !rows.length) { UI.toast('Tidak ada data untuk diunduh.', 'waspada'); return; }
    var kol = Object.keys(rows[0]), x = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); };
    var ref = function (c, r) { var s = ''; c++; while (c) { var m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - 1) / 26); } return s + r; };
    var sel = function (v, c, r, st) { return typeof v === 'number' && isFinite(v) ? '<c r="' + ref(c, r) + '"' + (st ? ' s="' + st + '"' : '') + '><v>' + v + '</v></c>' : '<c r="' + ref(c, r) + '" t="inlineStr"' + (st ? ' s="' + st + '"' : '') + '><is><t xml:space="preserve">' + x(v) + '</t></is></c>'; };
    var baris = [], r = 1;
    if (judul) { baris.push('<row r="1">' + sel(judul, 0, 1, 1) + '</row>'); r = 3; }
    baris.push('<row r="' + r + '">' + kol.map(function (k, c) { return sel(k, c, r, 1); }).join('') + '</row>');
    rows.forEach(function (o) { r++; baris.push('<row r="' + r + '">' + kol.map(function (k, c) { return sel(o[k], c, r); }).join('') + '</row>'); });
    var lebar = '<cols>' + kol.map(function (k, c) { var m = Math.max(k.length, rows.slice(0, 200).reduce(function (a, o) { return Math.max(a, String(o[k] == null ? '' : o[k]).length); }, 0)); return '<col min="' + (c + 1) + '" max="' + (c + 1) + '" width="' + Math.min(60, m + 3) + '" customWidth="1"/>'; }).join('') + '</cols>';
    var blob = this.zip([
      { n: '[Content_Types].xml', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
      { n: '_rels/.rels', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { n: 'xl/workbook.xml', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="' + x(String(nama).slice(0, 30)) + '" sheetId="1" r:id="rId1"/></sheets></workbook>' },
      { n: 'xl/_rels/workbook.xml.rels', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { n: 'xl/styles.xml', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf fontId="0"/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>' },
      { n: 'xl/worksheets/sheet1.xml', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' + lebar + '<sheetData>' + baris.join('') + '</sheetData></worksheet>' }
    ]);
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = String(nama).replace(/[^\w\- ]+/g, '') + '.xlsx'; document.body.appendChild(a); a.click(); a.remove();
    UI.toast('File Excel diunduh (' + rows.length + ' baris).', 'ok');
  },
  pdf: function (judul, rows, sub) {
    if (!rows || !rows.length) { UI.toast('Tidak ada data untuk dicetak.', 'waspada'); return; }
    var kol = Object.keys(rows[0]), w = window.open('', '_blank');
    if (!w) { UI.toast('Izinkan pop-up untuk mengunduh PDF.', 'waspada'); return; }
    var bs = Sesi.boot ? Sesi.boot.setelan : {};
    w.document.write('<!doctype html><html lang="id"><head><meta charset="utf-8"><title>' + esc(judul) + '</title><style>body{font:12px/1.45 Arial,sans-serif;color:#1F2D2B;margin:24px}h1{font-size:18px;margin:0}p{margin:2px 0 14px;color:#5A6B67}table{width:100%;border-collapse:collapse}th{background:#E6F4EA;text-align:left}th,td{border:1px solid #DDE9E5;padding:6px 8px;vertical-align:top}tr:nth-child(even) td{background:#F6FAF7}.kaki{margin-top:14px;font-size:10px;color:#7A8C88}@page{margin:14mm}</style></head><body>' +
      '<h1>' + esc(judul) + '</h1><p>' + esc((sub ? sub + ' · ' : '') + 'RW ' + (bs.NAMA_RW || '') + ' ' + (bs.NAMA_WILAYAH || '') + ' · dicetak ' + F.tglJam(new Date().toISOString().replace('T', ' '))) + '</p>' +
      '<table><thead><tr>' + kol.map(function (k) { return '<th>' + esc(k) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (o) { return '<tr>' + kol.map(function (k) { return '<td>' + esc(o[k]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' +
      '<div class="kaki">Dibuat dari WargaHub · ' + rows.length + ' baris. Pilih "Simpan sebagai PDF" pada dialog cetak.</div><script>setTimeout(function(){print()},300)<\/script></body></html>');
    w.document.close();
  }
};

/* ---------------------------- Router instan ---------------------------- */
var Halaman = {}, HST = {};
var Router = {
  seq: 0, kini: null, sedangSegar: false,
  daftar: function (id, def) { Halaman[id] = def; },
  urai: function () {
    var h = (location.hash || '#/dashboard').slice(2), bagian = h.split('?'), jalur = bagian[0].split('/'), q = {};
    (bagian[1] || '').split('&').forEach(function (x) { if (!x) return; var kv = x.split('='); q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ''); });
    return { id: jalur[0] || 'dashboard', sub: jalur.slice(1).join('/'), q: q };
  },
  ke: function (hash) { if (location.hash === hash) Router.tampilkan(); else location.hash = hash; },
  setQ: function (patch) {
    var r = this.urai(), q = Object.assign({}, r.q, patch); Object.keys(q).forEach(function (k) { if (q[k] === '' || q[k] == null) delete q[k]; });
    var s = Object.keys(q).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(q[k]); }).join('&');
    history.replaceState(null, '', '#/' + r.id + (r.sub ? '/' + r.sub : '') + (s ? '?' + s : '')); this.tampilkan(true);
  },
  tampilkan: function (diam) {
    var r = this.urai(), def = Halaman[r.id], self = this;
    if (!def || (def.peran && Sesi.me && def.peran.indexOf(Sesi.me.role) < 0) || (!def.publik && !Sesi.boot)) {
      if (!Sesi.boot && !(def && def.publik)) return;
      r = { id: 'dashboard', sub: '', q: {} }; def = Halaman.dashboard; history.replaceState(null, '', '#/dashboard');
    }
    var seq = ++this.seq, isi = $('#isi'), el = document.createElement('div');
    el.className = 'isi-hal';
    var ctx = { id: r.id, sub: r.sub, q: r.q, el: el, hst: (HST[r.id] = HST[r.id] || {}), seq: seq,
      basi: function () { return seq !== self.seq; },
      on: function (ev, sel, fn) { el.addEventListener(ev, function (e) { var t = e.target.closest(sel); if (t && el.contains(t)) fn(e, t); }); },
      nanti: function (fn) { (ctx._nanti = ctx._nanti || []).push(fn); },
      muatUlang: function () { var cur = $('#isi .isi-hal'); if (cur) cur.classList.add('meredup'); self.tampilkan(true); } };
    this.kini = r; Shell.tandaiMenu(r.id);
    document.title = (def.judul || 'WargaHub') + ' · WargaHub';
    var tampil = false, sk = diam ? null : setTimeout(function () { if (!tampil && !ctx.basi()) { isi.innerHTML = Router.kerangka(def.kerangka); } }, 90);
    var pr; try { pr = Promise.resolve(def.render(ctx)); } catch (e) { pr = Promise.reject(e); }
    return pr.then(function () {
      tampil = true; clearTimeout(sk); if (ctx.basi()) return;
      var gulir = diam ? window.scrollY : 0;
      isi.innerHTML = ''; isi.appendChild(el);
      if (diam) { el.style.animation = 'none'; window.scrollTo(0, gulir); } else window.scrollTo(0, 0);
      (ctx._nanti || []).forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } });
    }, function (e) {
      tampil = true; clearTimeout(sk); if (ctx.basi()) return;
      console.error(e);
      isi.innerHTML = '<div class="isi-hal"><div class="kartu">' + kosong(e.message || 'Gagal memuat halaman.', 'alert', '<button class="btn" onclick="Router.tampilkan()">' + ic('refresh') + 'Coba lagi</button>') + '</div></div>';
    });
  },
  segarkanDiam: debounce(function () { if (Sesi.boot && !$('.lapis')) Router.tampilkan(true); }, 120),
  kerangka: function (jenis) {
    if (jenis === 'dashboard') return '<div class="kerangka-hal"><div class="sk" style="height:48px;width:40%"></div><div class="dua-kolom"><div class="kolom"><div class="sk" style="height:320px"></div><div class="grid-surat">' + '<div class="sk" style="height:150px"></div>'.repeat(4) + '</div></div><div class="kolom"><div class="sk" style="height:200px"></div><div class="sk" style="height:220px"></div></div></div></div>';
    return '<div class="kerangka-hal"><div class="sk" style="height:48px;width:45%"></div><div class="sk" style="height:56px"></div><div class="sk" style="height:420px"></div></div>';
  }
};
/** Prefetch berdasarkan niat: kursor/jari mendekati tautan menu (selisih 100–300 ms sebelum klik) */
(function () {
  var niat = {};
  ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || !Sesi.boot) return;
      var id = a.getAttribute('href').slice(2).split(/[?\/]/)[0], d = Halaman[id];
      if (!d || !d.muat || Date.now() - (niat[id] || 0) < 30000) return;
      niat[id] = Date.now(); Data.prefetch(d.muat({}), true);
    }, { passive: true });
  });
})();

/* ---------------------------- Grafik SVG (tanpa pustaka) ---------------------------- */
var Grafik = {
  jalurHalus: function (p) {
    if (p.length < 2) return p.length ? 'M' + p[0][0] + ',' + p[0][1] : '';
    var d = 'M' + p[0][0] + ',' + p[0][1];
    for (var i = 0; i < p.length - 1; i++) {
      var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2, t = 0.18;
      d += ' C' + (p1[0] + (p2[0] - p0[0]) * t).toFixed(1) + ',' + (p1[1] + (p2[1] - p0[1]) * t).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) * t).toFixed(1) + ',' + (p2[1] - (p3[1] - p1[1]) * t).toFixed(1) + ' ' + p2[0] + ',' + p2[1];
    }
    return d;
  },
  skala: function (maks) { if (maks <= 0) return { maks: 4, step: 1 }; var e = Math.pow(10, Math.floor(Math.log10(maks / 4))), s = [1, 2, 2.5, 5, 10].map(function (k) { return k * e; }).filter(function (k) { return k * 4 >= maks; })[0] || e * 10; return { maks: s * 4, step: s }; },
  /** garis: opsi { label[], seri:[{nama, data[], warna, putus}], tinggi, fmt, tooltip(i) } */
  garis: function (el, o) {
    var W = Math.max(280, el.clientWidth || 600), H = o.tinggi || 240, L = 46, R = 12, Tp = 14, B = 28, n = o.label.length;
    var semua = []; o.seri.forEach(function (s) { s.data.forEach(function (v) { if (v != null) semua.push(v); }); });
    var sk = this.skala(Math.max.apply(null, semua.concat([0]))), x = function (i) { return L + (n <= 1 ? 0 : i * (W - L - R) / (n - 1)); }, y = function (v) { return Tp + (H - Tp - B) * (1 - v / sk.maks); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.aria || 'Grafik') + '">';
    for (var g = 0; g <= 4; g++) { var yy = y(sk.step * g); s += '<line class="grid-g" x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '"/><text class="sumbu" x="' + (L - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + esc((o.fmt || F.rpPendek)(sk.step * g)) + '</text>'; }
    var tiap = Math.max(1, Math.ceil(n / Math.floor((W - L) / 64)));
    o.label.forEach(function (lb, i) { if (i % tiap === 0 || i === n - 1) s += '<text class="sumbu" x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(lb) + '</text>'; });
    o.seri.forEach(function (sr) {
      var pts = []; sr.data.forEach(function (v, i) { if (v != null) pts.push([+x(i).toFixed(1), +y(v).toFixed(1)]); });
      s += '<path d="' + Grafik.jalurHalus(pts) + '" fill="none" stroke="' + sr.warna + '" stroke-width="' + (sr.putus ? 2.2 : 3) + '"' + (sr.putus ? ' stroke-dasharray="7 6"' : '') + ' stroke-linecap="round"/>';
    });
    s += '<line id="g-garis" x1="0" x2="0" y1="' + Tp + '" y2="' + (H - B) + '" stroke="var(--garis)" stroke-width="1.5" opacity="0"/>';
    o.seri.forEach(function (sr, k) { s += '<circle class="g-titik" data-k="' + k + '" r="6" fill="' + (sr.putus ? 'var(--kartu)' : sr.warna) + '" stroke="' + sr.warna + '" stroke-width="3" opacity="0"/>'; });
    s += '<rect x="' + L + '" y="0" width="' + (W - L - R) + '" height="' + H + '" fill="transparent" class="g-hit"/></svg><div class="tooltip-g" hidden></div>';
    el.innerHTML = s;
    var svg = el.querySelector('svg'), tip = el.querySelector('.tooltip-g'), garis = el.querySelector('#g-garis');
    var tunjuk = function (i) {
      if (o.seri[0].data[i] == null) i = o.seri[0].data.reduce(function (a, v, j) { return v != null ? j : a; }, 0);
      var r = svg.getBoundingClientRect();
      garis.setAttribute('x1', x(i)); garis.setAttribute('x2', x(i)); garis.setAttribute('opacity', 1);
      $$('.g-titik', el).forEach(function (c) { var v = o.seri[+c.dataset.k].data[i]; if (v == null) { c.setAttribute('opacity', 0); return; } c.setAttribute('cx', x(i)); c.setAttribute('cy', y(v)); c.setAttribute('opacity', 1); });
      tip.hidden = false; tip.innerHTML = o.tooltip ? o.tooltip(i) : '<b>' + esc((o.fmt || F.rp)(o.seri[0].data[i])) + '</b>' + esc(o.label[i]);
      tip.style.left = Math.min(r.width - 90, Math.max(90, x(i) * r.width / W)) + 'px'; tip.style.top = (y(o.seri[0].data[i] || 0) * r.height / H) + 'px';
    };
    var gerak = function (ev) {
      var r = svg.getBoundingClientRect(), px = ((ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left) * W / r.width;
      tunjuk(Math.max(0, Math.min(n - 1, Math.round((px - L) / ((W - L - R) / Math.max(1, n - 1))))));
    };
    el._tunjuk = tunjuk;
    svg.addEventListener('mousemove', gerak); svg.addEventListener('touchstart', gerak, { passive: true }); svg.addEventListener('touchmove', gerak, { passive: true });
    svg.addEventListener('mouseleave', function () { tip.hidden = true; garis.setAttribute('opacity', 0); $$('.g-titik', el).forEach(function (c) { c.setAttribute('opacity', 0); }); });
    if (o.sorot != null) tunjuk(o.sorot);
  },
  donat: function (el, item, tengah) {
    var tot = item.reduce(function (a, b) { return a + b.nilai; }, 0) || 1, R = 70, r = 46, a0 = -Math.PI / 2, s = '<svg viewBox="0 0 160 160" role="img" aria-label="Komposisi">';
    item.forEach(function (it) {
      var a1 = a0 + Math.max(0.0001, it.nilai / tot) * Math.PI * 2 - 0.0001, besar = a1 - a0 > Math.PI ? 1 : 0, c = function (rad, a) { return (80 + rad * Math.cos(a)).toFixed(2) + ',' + (80 + rad * Math.sin(a)).toFixed(2); };
      if (it.nilai > 0) s += '<path d="M' + c(R, a0) + ' A' + R + ',' + R + ' 0 ' + besar + ' 1 ' + c(R, a1) + ' L' + c(r, a1) + ' A' + r + ',' + r + ' 0 ' + besar + ' 0 ' + c(r, a0) + 'Z" fill="' + it.warna + '"><title>' + esc(it.label + ': ' + F.rp(it.nilai)) + '</title></path>';
      a0 = a1 + 0.0001;
    });
    s += '<text x="80" y="78" text-anchor="middle" style="font:700 15px var(--f-judul);fill:var(--teks)">' + esc(tengah && tengah[0] || '') + '</text><text x="80" y="96" text-anchor="middle" class="sumbu">' + esc(tengah && tengah[1] || '') + '</text></svg>';
    el.innerHTML = s;
  },
  /** batang berkelompok / bertumpuk: o { label[], seri:[{nama, data[], warna}], tumpuk, tinggi, fmt } */
  batang: function (el, o) {
    var W = Math.max(280, el.clientWidth || 500), H = o.tinggi || 220, L = 34, B = 26, Tp = 10, n = o.label.length, ns = o.seri.length;
    var maks = 0; for (var i = 0; i < n; i++) { var t = 0; o.seri.forEach(function (s) { t = o.tumpuk ? t + (s.data[i] || 0) : Math.max(t, s.data[i] || 0); }); maks = Math.max(maks, t); }
    var sk = this.skala(maks || 1), y = function (v) { return Tp + (H - Tp - B) * (1 - v / sk.maks); }, lg = (W - L) / n, lb = o.tumpuk ? Math.min(46, lg * 0.5) : Math.min(22, lg * 0.7 / ns);
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.aria || 'Grafik batang') + '">';
    for (var g = 0; g <= 4; g++) s += '<line class="grid-g" x1="' + L + '" x2="' + W + '" y1="' + y(sk.step * g) + '" y2="' + y(sk.step * g) + '"/><text class="sumbu" x="' + (L - 6) + '" y="' + (y(sk.step * g) + 4) + '" text-anchor="end">' + esc((o.fmt || String)(sk.step * g)) + '</text>';
    for (var j = 0; j < n; j++) {
      var cx = L + lg * j + lg / 2, dasar = 0;
      o.seri.forEach(function (sr, k) {
        var v = sr.data[j] || 0, x0 = o.tumpuk ? cx - lb / 2 : cx - (ns * lb + (ns - 1) * 4) / 2 + k * (lb + 4), y1 = y(o.tumpuk ? dasar + v : v), y0 = y(o.tumpuk ? dasar : 0);
        if (v > 0) s += '<rect x="' + x0.toFixed(1) + '" y="' + y1.toFixed(1) + '" width="' + lb.toFixed(1) + '" height="' + Math.max(1, y0 - y1).toFixed(1) + '" rx="' + Math.min(6, lb / 3) + '" fill="' + sr.warna + '"><title>' + esc(o.label[j] + ' · ' + sr.nama + ': ' + (o.fmt || String)(v)) + '</title></rect>';
        if (o.tumpuk) dasar += v;
      });
      s += '<text class="bar-label" x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(o.label[j]) + '</text>';
    }
    el.innerHTML = s + '</svg>';
  },
  legenda: function (seri) { return '<div class="legenda">' + seri.map(function (s) { return '<span><i class="' + (s.putus ? 'putus' : '') + '" style="background:' + s.warna + '"></i>' + esc(s.nama) + '</span>'; }).join('') + '</div>'; }
};
