/* =====================================================================
   WargaHub — logika.js mode demo (sama dengan backend/Logika.gs)
   Logika bisnis murni: skema, RBAC, warga, surat, iuran/kas, info, pengaduan,
   dashboard, notifikasi/CRM, asisten AI. Sama persis dengan mode demo di browser.
   ===================================================================== */

/* ---------- L0_Skema.js ---------- */
/* =====================================================================
   WargaHub — L0_Skema (logika murni, dipakai server GAS & mode demo)
   Skema tabel, peran, menu, dan setelan bawaan.
   Berkas ini disalin apa adanya ke backend sebagai Logika0_Skema.gs
   ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};
CC.A = CC.A || {};
CC.env = CC.env || {};
CC.VERSI = '1.0.0';

/* Kolom audit wajib di setiap sheet (PRD 4.1) */
CC.KOLOM_AUDIT = ['created_at', 'updated_at', 'updated_by'];

/* Skema: nama sheet → kolom. Kolom pertama selalu `id` (kunci utama).
   Kolom bertanda di CC.KOLOM_TEKS diformat teks '@' saat setup (NIK, KK, HP tidak kehilangan 0). */
CC.SKEMA = {
  Warga: ['id', 'no_kk', 'kepala_keluarga', 'alamat', 'blok_nomor', 'rt', 'rw', 'status_hunian', 'status_aktif',
    'tanggal_mutasi', 'status_verifikasi', 'catatan_verifikasi', 'no_wa', 'email', 'StatusWA', 'CekWAAt', 'hapus'],
  Anggota_KK: ['id', 'id_kk', 'nik', 'nama', 'hubungan_keluarga', 'jenis_kelamin', 'tempat_lahir', 'tanggal_lahir',
    'agama', 'pekerjaan', 'status_kawin', 'status', 'rt', 'hapus'],
  Mutasi: ['id', 'id_kk', 'id_anggota', 'nama', 'jenis', 'tanggal', 'keterangan', 'rt', 'dicatat_oleh'],
  Pengguna: ['id', 'email', 'nama', 'role', 'rt', 'rw', 'id_kk', 'no_wa', 'status_aktif', 'last_login', 'pin_hash', 'pin_salt'],
  Jenis_Surat: ['id', 'kode', 'nama_surat', 'id_template_docs', 'field_dinamis', 'keterangan', 'aktif', 'urutan'],
  Surat: ['id', 'id_kk', 'id_pemohon', 'nama_pemohon', 'jenis_id', 'jenis_surat', 'keperluan', 'data_isian', 'tanggal_pengajuan',
    'status', 'nomor_surat', 'catatan', 'diproses_oleh', 'disetujui_oleh', 'tanggal_setuju', 'metode_ttd', 'link_PDF', 'file_id',
    'kode_verifikasi', 'hash_pdf', 'rt', 'rw', 'riwayat'],
  Jenis_Iuran: ['id', 'nama', 'nominal', 'periode', 'rt', 'aktif'],
  Tagihan: ['id', 'periode', 'id_kk', 'id_jenis', 'nama_jenis', 'nominal', 'status_bayar', 'jumlah_dibayar', 'tanggal_bayar',
    'link_bukti', 'bukti_file_id', 'status_bukti', 'catatan', 'diverifikasi_oleh', 'rt'],
  Kas: ['id', 'tanggal', 'rt', 'jenis', 'kategori', 'nominal', 'keterangan', 'id_tagihan', 'link_bukti', 'dicatat_oleh', 'hapus'],
  Pengumuman: ['id', 'judul', 'isi', 'kategori', 'tanggal_mulai', 'tanggal_berakhir', 'target', 'rt', 'rw', 'lampiran', 'penting', 'dibuat_oleh', 'hapus'],
  Agenda: ['id', 'judul', 'tanggal', 'jam', 'lokasi', 'deskripsi', 'rt', 'rw', 'dibuat_oleh', 'hapus'],
  Pengaduan: ['id', 'id_kk', 'pelapor', 'kategori', 'judul', 'deskripsi', 'link_foto', 'foto_file_id', 'status', 'tanggapan',
    'riwayat_tanggapan', 'ditangani_oleh', 'tanggal_selesai', 'rt'],
  Audit_Log: ['id', 'timestamp', 'user_email', 'role', 'aksi', 'modul', 'id_rekaman', 'nilai_lama', 'nilai_baru', 'rt'],
  Pengaturan: ['id', 'nilai', 'keterangan'],
  Antrian_Dok: ['id', 'jenis', 'ref_id', 'status', 'percobaan', 'galat', 'dibuat'],
  AntrianNotif: ['id', 'Kanal', 'Tujuan', 'NamaPenerima', 'Subjek', 'Pesan', 'Event', 'RefID', 'BlastID', 'Status', 'Percobaan',
    'Respon', 'DibuatPada', 'DikirimPada'],
  BlastWA: ['id', 'Judul', 'Pesan', 'Sasaran', 'Total', 'Terkirim', 'Gagal', 'UkuranBatch', 'JedaDetik', 'Status', 'DibuatOleh',
    'Tanggal', 'SelesaiPada'],
  CRM_Kontak: ['id', 'Nama', 'Email', 'NoWA', 'Segmen', 'Sumber', 'RefID', 'Tag', 'StatusWA', 'CekWAAt', 'EmailValid', 'OptOut',
    'Catatan', 'JumlahPesan', 'TerakhirDihubungi', 'Info', 'rt', 'DibuatPada', 'DiperbaruiPada'],
  CRM_Interaksi: ['id', 'KontakID', 'Kanal', 'Arah', 'Ringkasan', 'RefID', 'Oleh', 'Tanggal'],
  Pengaturan_AI: ['id', 'Penyedia', 'Model', 'Urutan_Prioritas', 'Status_Aktif', 'Pemakaian_Hari_Ini', 'Batas_Harian_Catatan',
    'Jenis_API', 'Endpoint', 'Tanggal_Pemakaian', 'Total_Berhasil', 'Total_Gagal', 'Rata_ms', 'Terakhir_Error', 'Diperbarui']
};
CC.KOLOM_TEKS = ['id', 'no_kk', 'nik', 'no_wa', 'NoWA', 'Tujuan', 'rt', 'rw', 'periode', 'nomor_surat', 'kode', 'tanggal', 'tanggal_lahir',
  'tanggal_mulai', 'tanggal_berakhir', 'jam', 'id_kk', 'nilai', 'kode_verifikasi'];

/* Peran (PRD 3.1) */
CC.ROLE = {
  WARGA: 'Warga', KETUA_RT: 'Ketua RT', SEKRETARIS: 'Sekretaris RT', BENDAHARA: 'Bendahara RT',
  PENGURUS_RW: 'Pengurus RW', SUPER_ADMIN: 'Super Admin'
};
CC.PENGURUS_RT = ['KETUA_RT', 'SEKRETARIS', 'BENDAHARA'];
CC.SEMUA = ['WARGA', 'KETUA_RT', 'SEKRETARIS', 'BENDAHARA', 'PENGURUS_RW', 'SUPER_ADMIN'];

/* Menu per peran — dipakai boot & router (id halaman frontend) */
CC.MENU = [
  { id: 'dashboard', label: 'Dashboard', ikon: 'home', roles: CC.SEMUA },
  { id: 'warga', label: 'Data Warga', ikon: 'users', roles: ['KETUA_RT', 'SEKRETARIS', 'BENDAHARA', 'SUPER_ADMIN'] },
  { id: 'keluarga', label: 'Keluarga Saya', ikon: 'users', roles: ['WARGA'] },
  { id: 'surat', label: 'Surat', ikon: 'doc', roles: CC.SEMUA.filter(function (r) { return r !== 'PENGURUS_RW'; }) },
  { id: 'iuran', label: 'Iuran & Kas', ikon: 'wallet', roles: CC.SEMUA.filter(function (r) { return r !== 'PENGURUS_RW'; }) },
  { id: 'info', label: 'Pengumuman', ikon: 'megaphone', roles: CC.SEMUA },
  { id: 'pengaduan', label: 'Pengaduan', ikon: 'alert', roles: CC.SEMUA },
  { id: 'rekap', label: 'Rekap RW', ikon: 'chart', roles: ['PENGURUS_RW', 'SUPER_ADMIN'] },
  { id: 'wa', label: 'WA & CRM', ikon: 'chat', roles: ['KETUA_RT', 'SEKRETARIS', 'SUPER_ADMIN'] },
  { id: 'audit', label: 'Audit Log', ikon: 'shield', roles: ['KETUA_RT', 'PENGURUS_RW', 'SUPER_ADMIN'] },
  { id: 'pengaturan', label: 'Pengaturan', ikon: 'gear', roles: ['SUPER_ADMIN'], bawah: true },
  { id: 'profil', label: 'Profil', ikon: 'user', roles: CC.SEMUA, bawah: true }
];

/* Setelan bawaan (sheet Pengaturan). Rahasia TIDAK pernah di sini — semuanya di Script Properties. */
CC.SETELAN_BAWAAN = [
  ['NAMA_RW', '05', 'Nomor RW'],
  ['NAMA_WILAYAH', 'Sukamaju', 'Nama perumahan / lingkungan'],
  ['KELURAHAN', 'Sukamaju', 'Kelurahan/Desa'],
  ['KECAMATAN', 'Cileungsi', 'Kecamatan'],
  ['KOTA', 'Kabupaten Bogor', 'Kota/Kabupaten'],
  ['ALAMAT_SEKRETARIAT', 'Balai Warga RW 05', 'Alamat sekretariat (kop surat)'],
  ['DAFTAR_RT', '01,02,03,04', 'Daftar RT di RW ini, dipisah koma'],
  ['FORMAT_NOMOR', '{urut}/{kode}/RT{rt}/RW{rw}/{bulan_romawi}/{tahun}', 'Format nomor surat'],
  ['TARGET_IURAN_PERSEN', '90', 'Target kolektibilitas iuran (%)'],
  ['TARGET_SURAT_JAM', '24', 'Target surat selesai (jam)'],
  ['TARGET_ADUAN_HARI', '3', 'Target pengaduan ditanggapi (hari)'],
  ['LOGO_URL', '', 'URL logo (opsional)'],
  ['APP_URL', '', 'Alamat aplikasi (GitHub Pages) untuk {link} & QR verifikasi'],
  ['NOTIF_WA_AKTIF', 'TIDAK', 'YA/TIDAK — saklar utama WhatsApp (Fonnte)'],
  ['NOTIF_EMAIL_AKTIF', 'TIDAK', 'YA/TIDAK — saklar utama Email'],
  ['NOTIF_MATRIKS', '', 'JSON matriks event × kanal'],
  ['WA_BATCH_DEFAULT', '20', 'Ukuran batch blast (10/20/50)'],
  ['WA_JEDA_DETIK', '5', 'Jeda antarpesan, boleh acak "3-8"'],
  ['WA_DETEKSI_OTOMATIS', 'YA', 'Cek otomatis nomor kontak baru terdaftar WA'],
  ['EMAIL_NAMA_PENGIRIM', 'WargaHub', 'Nama pengirim email'],
  ['CRM_SYNC_MENIT', '30', 'Interval sinkron otomatis CRM']
];
/* Setelan yang boleh dikirim ke browser lewat boot (bukan rahasia) */
CC.SETELAN_PUBLIK = ['NAMA_RW', 'NAMA_WILAYAH', 'KELURAHAN', 'KECAMATAN', 'KOTA', 'ALAMAT_SEKRETARIAT', 'DAFTAR_RT',
  'TARGET_IURAN_PERSEN', 'TARGET_SURAT_JAM', 'TARGET_ADUAN_HARI', 'LOGO_URL', 'APP_URL', 'FORMAT_NOMOR'];

/* Jenis surat bawaan (PRD 4.1) — field_dinamis = kolom isian tambahan per jenis */
CC.JENIS_SURAT_BAWAAN = [
  { kode: 'DOM', nama_surat: 'Surat Pengantar Domisili', field_dinamis: [] },
  { kode: 'SKCK', nama_surat: 'Surat Pengantar SKCK', field_dinamis: [] },
  { kode: 'SKU', nama_surat: 'Surat Keterangan Usaha', field_dinamis: [{ kunci: 'NAMA_USAHA', label: 'Nama Usaha', tipe: 'teks', wajib: true }, { kunci: 'ALAMAT_USAHA', label: 'Alamat Usaha', tipe: 'area', wajib: true }, { kunci: 'BIDANG_USAHA', label: 'Bidang Usaha', tipe: 'teks' }] },
  { kode: 'SKTM', nama_surat: 'Surat Keterangan Tidak Mampu', field_dinamis: [{ kunci: 'PENGHASILAN', label: 'Penghasilan per bulan (Rp)', tipe: 'angka' }] },
  { kode: 'NKH', nama_surat: 'Surat Pengantar Nikah', field_dinamis: [{ kunci: 'NAMA_PASANGAN', label: 'Nama calon pasangan', tipe: 'teks', wajib: true }] },
  { kode: 'KET', nama_surat: 'Surat Keterangan Umum', field_dinamis: [] }
];

/* Event notifikasi (gas-notifikasi-wa-crm) */
CC.NOTIF_EVENTS = {
  DAFTAR_MASUK: { label: 'Pendaftaran warga diterima sistem', wa: true, email: true, subjek: 'Pendaftaran WargaHub Diterima',
    pesan: 'Assalamu\'alaikum {nama},\nPendaftaran KK Anda di RT {rt} sudah kami terima dan menunggu verifikasi pengurus.\n— {institusi}' },
  AKUN_AKTIF: { label: 'Akun warga diverifikasi', wa: true, email: true, subjek: 'Akun WargaHub Aktif',
    pesan: 'Selamat {nama}, data KK Anda sudah diverifikasi. Silakan masuk: {link}\n— {institusi}' },
  SURAT_DIAJUKAN: { label: 'Surat baru diajukan (ke pengurus)', wa: true, email: false, subjek: 'Surat Baru Diajukan',
    pesan: 'Ada pengajuan *{jenis}* dari {pemohon}. Mohon diproses: {link}' },
  SURAT_SELESAI: { label: 'Surat selesai & siap diunduh', wa: true, email: true, subjek: 'Surat Anda Sudah Selesai',
    pesan: 'Assalamu\'alaikum {nama},\n*{jenis}* nomor {nomor} sudah selesai. Unduh di aplikasi: {link}\n— {institusi}' },
  SURAT_DITOLAK: { label: 'Surat ditolak', wa: true, email: true, subjek: 'Pengajuan Surat Ditolak',
    pesan: 'Mohon maaf {nama}, pengajuan *{jenis}* ditolak.\nAlasan: {alasan}\n— {institusi}' },
  TAGIHAN_TERBIT: { label: 'Tagihan bulanan terbit', wa: false, email: false, subjek: 'Tagihan Iuran {periode}',
    pesan: 'Assalamu\'alaikum {nama},\nTagihan iuran *{periode}* sebesar *{jumlah}*. Bayar & unggah bukti di: {link}\n— {institusi}' },
  PEMBAYARAN_VERIFIKASI: { label: 'Pembayaran diverifikasi / ditolak', wa: true, email: false, subjek: 'Status Pembayaran Iuran',
    pesan: 'Pembayaran iuran {periode}: *{status}*.\n{catatan}\n— {institusi}' },
  PENGINGAT_TUNGGAKAN: { label: 'Pengingat tunggakan (mingguan)', wa: true, email: true, subjek: 'Pengingat Iuran',
    pesan: 'Assalamu\'alaikum {nama}, tercatat tunggakan iuran {jumlahBulan} bulan sebesar *{jumlah}*. Terima kasih atas perhatiannya.\n— {institusi}' },
  ADUAN_DITANGGAPI: { label: 'Pengaduan ditanggapi', wa: true, email: false, subjek: 'Tanggapan Pengaduan',
    pesan: 'Pengaduan "{judul}" kini berstatus *{status}*.\nTanggapan: {tanggapan}\n— {institusi}' },
  PENGUMUMAN_PENTING: { label: 'Pengumuman penting', wa: false, email: false, subjek: '{judul}',
    pesan: '📢 *{judul}*\n{isi}\n— {institusi}' }
};

/* Sumber CRM (gas-notifikasi-wa-crm §2.2) */
CC.SUMBER_KONTAK = {
  kk: { tabel: 'Warga', nama: 'kepala_keluarga', email: 'email', hp: 'no_wa', segmen: 'Kepala Keluarga', info: ['blok_nomor', 'status_hunian'] },
  pengurus: { tabel: 'Pengguna', nama: 'nama', email: 'email', hp: 'no_wa', segmen: 'Pengurus',
    filter: function (r) { return r.role !== 'WARGA' && r.status_aktif === 'Aktif'; }, info: ['role'] }
};

/* ---------- L1_Inti.js ---------- */
/* =====================================================================
   WargaHub — L1_Inti (logika murni)
   Helper, router aksi + RBAC, token sesi HMAC, login, boot, pengguna,
   pengaturan, audit log. Hanya memakai CC.env (adaptor server / demo).
   ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};
CC.A = CC.A || {};

/* ------------------------------ helper umum ------------------------------ */
CC.galat = function (code, message, fields) { var e = new Error(message); e.code = code; if (fields) e.fields = fields; return e; };
CC.cek = function (syarat, message, code) { if (!syarat) throw CC.galat(code || 'VALIDATION', message); };
CC.pad = function (n, w) { n = String(n); while (n.length < (w || 2)) n = '0' + n; return n; };
CC.tgl = function (d) { d = d || CC.env.now(); return d.getFullYear() + '-' + CC.pad(d.getMonth() + 1) + '-' + CC.pad(d.getDate()); };
CC.waktu = function (d) { d = d || CC.env.now(); return CC.tgl(d) + ' ' + CC.pad(d.getHours()) + ':' + CC.pad(d.getMinutes()); };
CC.periodeIni = function (d) { d = d || CC.env.now(); return d.getFullYear() + '-' + CC.pad(d.getMonth() + 1); };
CC.keDate = function (s) {
  if (s instanceof Date) return s; s = String(s || '');
  var m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : new Date(NaN);
};
CC.BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
CC.ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
CC.tglPanjang = function (s) { var d = CC.keDate(s); return isNaN(d) ? String(s || '') : d.getDate() + ' ' + CC.BULAN[d.getMonth()] + ' ' + d.getFullYear(); };
CC.rupiah = function (n) { return 'Rp ' + String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
CC.num = function (v, def) { var n = Number(v); return isFinite(n) && v !== '' && v !== null && v !== undefined ? n : (def === undefined ? 0 : def); };
CC.json = function (s, def) { if (s && typeof s === 'object') return s; try { return s ? JSON.parse(s) : def; } catch (e) { return def; } };
/* Sanitasi input server: buang karakter kontrol & tag, batasi panjang */
CC.teks = function (v, maks) {
  if (v === null || v === undefined) return '';
  var s = String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/<[^>]*>/g, '').trim();
  return s.length > (maks || 500) ? s.slice(0, maks || 500) : s;
};
CC.digit = function (v) { return String(v == null ? '' : v).replace(/\D/g, ''); };
CC.hp08 = function (v) {
  var s = String(v == null ? '' : v).trim().replace(/\.0+$/, '').replace(/[^0-9+]/g, '').replace(/^\+/, '');
  if (!s) return '';
  if (s.indexOf('62') === 0) s = '0' + s.substring(2); else if (s.indexOf('8') === 0) s = '0' + s;
  return s;
};
CC.hp62 = function (v) { var s = CC.hp08(v); return s ? (s[0] === '0' ? '62' + s.substring(1) : s) : ''; };
CC.hpValid = function (v) { return /^08\d{8,12}$/.test(CC.hp08(v)); };
CC.emailValid = function (e) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(e || '').trim()); };
CC.nik16 = function (v) { return /^\d{16}$/.test(String(v || '')); };
CC.rtNorm = function (v) { var d = CC.digit(v); return d ? CC.pad(+d, 2) : ''; };
CC.isiTemplate = function (tpl, v) { return String(tpl || '').replace(/\{(\w+)\}/g, function (m, k) { return v[k] == null ? '' : String(v[k]); }); };
CC.samarNik = function (n) { n = String(n || ''); return n.length >= 16 ? n.slice(0, 6) + '••••••' + n.slice(-4) : n; };
CC.inisial = function (n) { return String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (x) { return x[0].toUpperCase(); }).join(''); };
CC.urut = function (arr, kunci, turun) {
  return arr.slice().sort(function (a, b) { var x = a[kunci] || '', y = b[kunci] || ''; return (x < y ? -1 : x > y ? 1 : 0) * (turun ? -1 : 1); });
};
CC.halaman = function (rows, p, per) {
  per = Math.min(200, CC.num(p.per, per || 25)); var hal = Math.max(1, CC.num(p.halaman, 1)), total = rows.length;
  return { rows: rows.slice((hal - 1) * per, hal * per), total: total, halaman: hal, per: per, jumlahHalaman: Math.max(1, Math.ceil(total / per)) };
};

/* ------------------------------ akses data ------------------------------ */
CC.db = function () { return CC.env.db; };
CC.semua = function (t) { return CC.env.db.all(t).filter(function (r) { return r.hapus !== '1' && r.hapus !== 1 && r.hapus !== true; }); };
CC.ambil = function (t, id) { var r = CC.env.db.get(t, String(id || '')); return r && r.hapus !== '1' ? r : null; };
CC.wajib = function (t, id, nama) { var r = CC.ambil(t, id); if (!r) throw CC.galat('NOT_FOUND', (nama || 'Data') + ' tidak ditemukan.'); return r; };
CC.idBaru = function (prefix) { return prefix + '-' + CC.pad(CC.env.seq('SEQ_' + prefix), 4); };
CC.siapaUbah = function (ctx) { return ctx && ctx.me ? ctx.me.email || ctx.me.nama : 'sistem'; };
CC.simpanBaru = function (t, obj, ctx, prefix) {
  if (!obj.id) obj.id = CC.idBaru(prefix || t.slice(0, 3).toUpperCase());
  var w = CC.waktu(); obj.created_at = w; obj.updated_at = w; obj.updated_by = CC.siapaUbah(ctx);
  CC.env.db.insert(t, [obj]); return obj;
};
CC.ubah = function (t, id, patch, ctx) { patch.updated_at = CC.waktu(); patch.updated_by = CC.siapaUbah(ctx); CC.env.db.update(t, id, patch); return Object.assign({}, CC.ambil(t, id) || {}, patch); };
CC.audit = function (ctx, aksi, modul, id, lama, baru) {
  var me = (ctx && ctx.me) || {};
  (CC.env.db.append || CC.env.db.insert)('Audit_Log', [{ id: 'LOG-' + CC.env.uuid().slice(0, 12), timestamp: CC.waktu(), user_email: me.email || 'sistem', role: me.role || '',
    aksi: aksi, modul: modul, id_rekaman: id || '', nilai_lama: CC.teks(typeof lama === 'object' ? JSON.stringify(lama) : lama, 400),
    nilai_baru: CC.teks(typeof baru === 'object' ? JSON.stringify(baru) : baru, 400), rt: me.rt || '' }]);
};
CC.setelan = function (k, def) {
  var r = CC.env.db.get('Pengaturan', k);
  if (r && r.nilai !== '' && r.nilai !== undefined && r.nilai !== null) return String(r.nilai);
  if (def !== undefined) return def;
  for (var i = 0; i < CC.SETELAN_BAWAAN.length; i++) if (CC.SETELAN_BAWAAN[i][0] === k) return CC.SETELAN_BAWAAN[i][1];
  return '';
};
CC.daftarRT = function () { return CC.setelan('DAFTAR_RT').split(',').map(CC.rtNorm).filter(Boolean); };
CC.institusi = function (rt) { return 'Pengurus ' + (rt ? 'RT ' + rt + ' / ' : '') + 'RW ' + CC.setelan('NAMA_RW') + ' ' + CC.setelan('NAMA_WILAYAH'); };

/* ------------------------------ RBAC & lingkup ------------------------------ */
CC.adalah = function (ctx, roles) { return roles.indexOf(ctx.me.role) > -1; };
CC.pengurusRT = function (ctx) { return CC.PENGURUS_RT.indexOf(ctx.me.role) > -1; };
/** RT yang boleh diakses: pengurus RT → RT-nya; admin → p.rt (opsional, '' = semua); warga → RT-nya */
CC.lingkupRT = function (ctx, p) {
  if (ctx.me.role === 'SUPER_ADMIN') return CC.rtNorm(p && p.rt);
  if (ctx.me.role === 'PENGURUS_RW') return CC.rtNorm(p && p.rt);
  return ctx.me.rt;
};
CC.bolehRT = function (ctx, rt) {
  if (ctx.me.role === 'SUPER_ADMIN') return true;
  return String(rt) === String(ctx.me.rt);
};
CC.saringRT = function (rows, rt) { return rt ? rows.filter(function (r) { return String(r.rt) === String(rt); }) : rows; };
CC.jagaRT = function (ctx, rt) { if (!CC.bolehRT(ctx, rt)) throw CC.galat('FORBIDDEN', 'Data ini milik RT lain.'); };
CC.jagaKK = function (ctx, idkk) {
  if (ctx.me.role === 'WARGA' && String(idkk) !== String(ctx.me.id_kk)) throw CC.galat('FORBIDDEN', 'Anda hanya dapat mengakses data keluarga sendiri.');
};

/* ------------------------------ registry aksi ------------------------------ */
/** def: { roles?, tulis?, publik?, pra?(ctx,p), fn(ctx,p) } */
CC.aksi = function (nama, def) { CC.A[nama] = def; };
CC.handle = function (req) {
  var def = CC.A[req.action], ctx = { req: req, sesi: {}, pesan: '' };
  try {
    if (!def) throw CC.galat('VALIDATION', 'Aksi tidak dikenal: ' + req.action);
    if (!def.publik) {
      var u = CC.verifikasiToken(req.token, ctx.sesi);
      if (!u) throw CC.galat('AUTH_REQUIRED', 'Sesi berakhir. Silakan masuk kembali.');
      ctx.me = u;
      if (def.roles && def.roles.indexOf(u.role) < 0) throw CC.galat('FORBIDDEN', 'Anda tidak memiliki akses untuk tindakan ini.');
    }
    var p = req.payload || {};
    if (def.pra) def.pra(ctx, p);                     // kerja lambat (unggah Drive) DI LUAR kunci
    var data = def.tulis ? CC.env.lock(function () { return def.fn(ctx, p); }) : def.fn(ctx, p);
    var res = { ok: true, data: data === undefined ? null : data };
    if (ctx.pesan) res.pesan = ctx.pesan;
    if (ctx.sesi.tokenBaru) res.tokenBaru = ctx.sesi.tokenBaru;
    return res;
  } catch (e) {
    if (!e.code && CC.env.log) CC.env.log('GALAT ' + req.action + ': ' + (e.stack || e.message));
    return { ok: false, error: { code: e.code || 'SERVER', message: e.message || 'Terjadi kesalahan.', fields: e.fields || null } };
  }
};

/* ------------------------------ token sesi HMAC ------------------------------ */
CC.SESI_JAM = 12;
CC.b64url = function (s) { return CC.env.b64enc(s).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_'); };
CC.b64urlDec = function (s) { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return CC.env.b64dec(s); };
CC.samaAman = function (a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; var r = 0; for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
CC.buatToken = function (u, darurat) {
  var now = Date.now();
  var body = CC.b64url(JSON.stringify({ u: u.id, e: u.email, r: u.role, t: u.rt || '', i: now, x: now + CC.SESI_JAM * 3600e3, d: darurat ? 1 : 0 }));
  return body + '.' + CC.env.hmac(body);
};
CC.verifikasiToken = function (token, sesi) {
  try {
    var parts = String(token || '').split('.');
    if (parts.length !== 2 || !CC.samaAman(CC.env.hmac(parts[0]), parts[1])) return null;
    var p = JSON.parse(CC.b64urlDec(parts[0]));
    if (!p.x || p.x < Date.now()) return null;
    if (p.i < CC.env.revokedSejak(p.e)) return null;
    var u;
    if (p.d) u = { id: 'DARURAT', email: 'darurat', nama: 'Akses Darurat', role: 'SUPER_ADMIN', rt: '', rw: CC.setelan('NAMA_RW'), darurat: true };
    else {
      var r = CC.env.db.get('Pengguna', p.u);
      if (!r || r.status_aktif !== 'Aktif' || r.role !== p.r) return null;    // dinonaktifkan / peran diubah → sesi ditolak
      u = CC.profil(r);
    }
    if (sesi && Date.now() - p.i > CC.SESI_JAM * 1800e3) sesi.tokenBaru = CC.buatToken(u, p.d);   // sliding session
    return u;
  } catch (e) { return null; }
};
CC.profil = function (r) {
  return { id: r.id, email: r.email, nama: r.nama, role: r.role, peran: CC.ROLE[r.role] || r.role, rt: CC.rtNorm(r.rt), rw: r.rw || CC.setelan('NAMA_RW'),
    id_kk: r.id_kk || '', no_wa: r.no_wa || '', punyaPin: !!r.pin_hash };
};

/* ------------------------------ AUTH ------------------------------ */
CC.aksi('auth.config', { publik: true, fn: function () {
  return { googleClientId: CC.env.googleClientId(), demo: !!CC.env.demo, wilayah: CC.setelan('NAMA_WILAYAH'), rw: CC.setelan('NAMA_RW'),
    daftarRT: CC.daftarRT(), versi: CC.VERSI };
} });

CC.loginPengguna_ = function (r, ctx) {
  if (r.status_aktif === 'Menunggu') throw CC.galat('MENUNGGU_VERIFIKASI', 'Pendaftaran Anda sedang menunggu verifikasi pengurus RT ' + r.rt + '.');
  if (r.status_aktif !== 'Aktif') throw CC.galat('FORBIDDEN', 'Akun Anda dinonaktifkan. Hubungi pengurus RT.');
  CC.env.db.update('Pengguna', r.id, { last_login: CC.waktu() });
  var me = CC.profil(r);
  ctx.me = me;
  return { token: CC.buatToken(me, false), me: me };
};
CC.aksi('auth.google', { publik: true, tulis: true, pra: function (ctx, p) {
  ctx.google = CC.env.verifikasiGoogle(String(p.idToken || ''));        // UrlFetch di luar kunci
}, fn: function (ctx) {
  var g = ctx.google, email = String(g.email).toLowerCase();
  var r = CC.env.db.all('Pengguna').filter(function (x) { return String(x.email).toLowerCase() === email; })[0];
  if (!r) throw CC.galat('BELUM_TERDAFTAR', 'Email ' + email + ' belum terdaftar. Silakan daftar sebagai warga baru.', { email: email, nama: g.nama || '' });
  return CC.loginPengguna_(r, ctx);
} });

CC.aksi('auth.demo', { publik: true, tulis: true, fn: function (ctx, p) {
  if (!CC.env.demo) throw CC.galat('FORBIDDEN', 'Mode demo tidak aktif.');
  var jml = {}; CC.semua('Warga').forEach(function (w) { jml[w.rt] = (jml[w.rt] || 0) + 1; });
  var r = CC.env.db.all('Pengguna').filter(function (x) { return x.role === p.role && x.status_aktif === 'Aktif'; })
    .sort(function (a, b) { return (jml[b.rt] || 0) - (jml[a.rt] || 0); })[0];      // demo: pakai RT dengan data terbanyak
  CC.cek(r, 'Akun contoh untuk peran ini tidak ada.');
  return CC.loginPengguna_(r, ctx);
} });

CC.aksi('auth.darurat', { publik: true, tulis: true, pra: function (ctx, p) {
  ctx.darurat = CC.env.cekDarurat(String(p.username || ''), String(p.password || ''));
}, fn: function (ctx) {
  if (!ctx.darurat.ok) throw CC.galat(ctx.darurat.code || 'AUTH', ctx.darurat.pesan);
  var me = { id: 'DARURAT', email: 'darurat', nama: 'Akses Darurat', role: 'SUPER_ADMIN', peran: 'Super Admin', rt: '', rw: CC.setelan('NAMA_RW'), darurat: true };
  ctx.me = me; CC.audit(ctx, 'LOGIN_DARURAT', 'Keamanan', '', '', 'Akses darurat dipakai');
  return { token: CC.buatToken(me, true), me: me };
} });

/** FR-02: pendaftaran warga baru (email Google belum terdaftar) */
CC.aksi('auth.daftar', { publik: true, tulis: true, pra: function (ctx, p) {
  ctx.google = CC.env.verifikasiGoogle(String(p.idToken || ''));
}, fn: function (ctx, p) {
  var email = String(ctx.google.email).toLowerCase(), d = p.data || {};
  CC.cek(!CC.env.db.all('Pengguna').some(function (x) { return String(x.email).toLowerCase() === email; }), 'Email ini sudah terdaftar. Silakan masuk.');
  var rt = CC.rtNorm(d.rt);
  CC.cek(CC.daftarRT().indexOf(rt) > -1, 'Pilih RT yang tersedia.');
  CC.cek(/^\d{16}$/.test(CC.digit(d.no_kk)), 'Nomor KK harus 16 digit angka.');
  CC.cek(CC.nik16(CC.digit(d.nik)), 'NIK harus 16 digit angka.');
  CC.cek(CC.teks(d.kepala_keluarga), 'Nama kepala keluarga wajib diisi.');
  CC.cek(CC.hpValid(d.no_wa), 'Nomor WhatsApp tidak valid (contoh 0812xxxxxxx).');
  CC.cek(!CC.semua('Warga').some(function (w) { return w.no_kk === CC.digit(d.no_kk); }), 'Nomor KK sudah terdaftar. Hubungi pengurus RT untuk dihubungkan ke akun Anda.');
  CC.cek(!CC.semua('Anggota_KK').some(function (a) { return a.nik === CC.digit(d.nik); }), 'NIK sudah terdaftar di sistem.');
  ctx.me = { email: email, nama: d.kepala_keluarga, role: 'WARGA', rt: rt };
  var kk = CC.simpanBaru('Warga', { no_kk: CC.digit(d.no_kk), kepala_keluarga: CC.teks(d.kepala_keluarga, 120), alamat: CC.teks(d.alamat, 200),
    blok_nomor: CC.teks(d.blok_nomor, 30), rt: rt, rw: CC.setelan('NAMA_RW'), status_hunian: CC.teks(d.status_hunian, 20) || 'tetap', status_aktif: 'Aktif',
    tanggal_mutasi: CC.tgl(), status_verifikasi: 'Menunggu', no_wa: CC.hp08(d.no_wa), email: email }, ctx, 'KK');
  CC.simpanBaru('Anggota_KK', { id_kk: kk.id, nik: CC.digit(d.nik), nama: CC.teks(d.kepala_keluarga, 120), hubungan_keluarga: 'Kepala Keluarga',
    jenis_kelamin: CC.teks(d.jenis_kelamin, 12), tempat_lahir: CC.teks(d.tempat_lahir, 60), tanggal_lahir: CC.teks(d.tanggal_lahir, 10),
    pekerjaan: CC.teks(d.pekerjaan, 60), agama: CC.teks(d.agama, 20), status: 'aktif', rt: rt }, ctx, 'AGT');
  CC.simpanBaru('Pengguna', { email: email, nama: CC.teks(d.kepala_keluarga, 120), role: 'WARGA', rt: rt, rw: CC.setelan('NAMA_RW'), id_kk: kk.id,
    no_wa: CC.hp08(d.no_wa), status_aktif: 'Menunggu' }, ctx, 'USR');
  CC.audit(ctx, 'DAFTAR_WARGA', 'Pengguna', kk.id, '', email);
  CC.kirimNotif('DAFTAR_MASUK', { nama: kk.kepala_keluarga, hp: kk.no_wa, email: email }, { rt: rt }, kk.id);
  return { status: 'Menunggu', pesan: 'Pendaftaran terkirim. Pengurus RT ' + rt + ' akan memverifikasi data Anda.' };
} });

/** Boot: semua yang dibutuhkan shell dalam 1 panggilan (gas-scale-turbo2 §4.3) */
CC.aksi('auth.boot', { fn: function (ctx) {
  var me = ctx.me, setelan = {};
  CC.SETELAN_PUBLIK.forEach(function (k) { setelan[k] = CC.setelan(k); });
  var menu = CC.MENU.filter(function (m) { return m.roles.indexOf(me.role) > -1; })
    .map(function (m) { return { id: m.id, label: m.label, ikon: m.ikon, bawah: !!m.bawah }; });
  var kk = me.id_kk ? CC.ambil('Warga', me.id_kk) : null;
  return { me: me, menu: menu, badge: CC.hitungBadge(ctx), setelan: setelan, daftarRT: CC.daftarRT(),
    keluarga: kk ? { id: kk.id, kepala_keluarga: kk.kepala_keluarga, blok_nomor: kk.blok_nomor, alamat: kk.alamat, status_verifikasi: kk.status_verifikasi } : null,
    chip: CC.chipHeader(ctx), versi: CC.VERSI, demo: !!CC.env.demo };
} });

CC.hitungBadge = function (ctx) {
  var me = ctx.me, rt = me.role === 'SUPER_ADMIN' ? '' : me.rt, b = {};
  if (me.role === 'WARGA') {
    b.iuran = CC.semua('Tagihan').filter(function (t) { return t.id_kk === me.id_kk && t.status_bayar !== 'Lunas' && t.status_bukti !== 'Menunggu'; }).length;
    b.surat = CC.semua('Surat').filter(function (s) { return s.id_kk === me.id_kk && s.status === 'Selesai' && !CC.json(s.riwayat, []).some(function (x) { return x.aksi === 'Diunduh'; }); }).length;
    return b;
  }
  if (me.role === 'PENGURUS_RW') return b;
  var surat = CC.saringRT(CC.semua('Surat'), rt);
  if (me.role === 'SEKRETARIS' || me.role === 'SUPER_ADMIN') b.surat = surat.filter(function (s) { return s.status === 'Diajukan'; }).length;
  if (me.role === 'KETUA_RT') b.surat = surat.filter(function (s) { return s.status === 'Diproses'; }).length;
  if (me.role !== 'BENDAHARA') b.warga = CC.saringRT(CC.semua('Warga'), rt).filter(function (w) { return w.status_verifikasi === 'Menunggu'; }).length;
  if (me.role === 'BENDAHARA' || me.role === 'SUPER_ADMIN') b.iuran = CC.saringRT(CC.semua('Tagihan'), rt).filter(function (t) { return t.status_bukti === 'Menunggu'; }).length;
  b.pengaduan = CC.saringRT(CC.env.db.all('Pengaduan'), rt).filter(function (a) { return a.status === 'Open'; }).length;
  return b;
};
CC.chipHeader = function (ctx) {
  var me = ctx.me;
  if (me.role === 'WARGA') return [];
  var rt = (me.role === 'SUPER_ADMIN' || me.role === 'PENGURUS_RW') ? '' : me.rt;
  var kk = CC.saringRT(CC.semua('Warga'), rt), aktif = kk.filter(function (w) { return w.status_aktif === 'Aktif' && w.status_verifikasi === 'Terverifikasi'; }).length;
  var per = CC.periodeIni(), tunggak = {};
  CC.saringRT(CC.semua('Tagihan'), rt).forEach(function (t) { if (t.periode < per && t.status_bayar !== 'Lunas') tunggak[t.id_kk] = 1; });
  var chip = [{ ikon: 'users', teks: aktif + ' dari ' + kk.length + ' KK aktif', avatar: kk.slice(0, 3).map(function (w) { return CC.inisial(w.kepala_keluarga); }) },
    { ikon: 'alert', teks: Object.keys(tunggak).length + ' tunggakan', nada: Object.keys(tunggak).length ? 'bahaya' : '' }];
  if (me.role !== 'PENGURUS_RW') {
    var sm = CC.saringRT(CC.semua('Surat'), rt).filter(function (s) { return s.status === 'Diajukan' || s.status === 'Diproses'; }).length;
    chip.push({ ikon: 'doc', teks: sm + ' surat menunggu', nada: sm ? 'waspada' : '' });
  } else chip[1] = { ikon: 'shield', teks: 'Agregat Non-Pribadi' };
  return chip;
};

/* ------------------------------ PROFIL & PIN ------------------------------ */
CC.aksi('profil.simpan', { tulis: true, fn: function (ctx, p) {
  CC.cek(!ctx.me.darurat, 'Akun darurat tidak punya profil.');
  var patch = { nama: CC.teks(p.nama, 120) || ctx.me.nama };
  if (p.no_wa !== undefined) { CC.cek(!p.no_wa || CC.hpValid(p.no_wa), 'Nomor WhatsApp tidak valid.'); patch.no_wa = CC.hp08(p.no_wa); }
  CC.ubah('Pengguna', ctx.me.id, patch, ctx);
  ctx.pesan = 'Profil tersimpan.';
  return CC.profil(CC.ambil('Pengguna', ctx.me.id));
} });
CC.hashPin = function (pin, salt) { return CC.env.sha256hex(salt + ':' + pin); };
CC.aksi('profil.pin', { tulis: true, roles: ['KETUA_RT', 'SEKRETARIS', 'BENDAHARA', 'PENGURUS_RW', 'SUPER_ADMIN'], fn: function (ctx, p) {
  CC.cek(!ctx.me.darurat, 'Akun darurat tidak dapat memakai PIN.');
  CC.cek(/^\d{6}$/.test(String(p.pinBaru || '')), 'PIN harus 6 angka.');
  var r = CC.wajib('Pengguna', ctx.me.id, 'Pengguna');
  if (r.pin_hash) CC.cek(CC.samaAman(CC.hashPin(String(p.pinLama || ''), r.pin_salt), r.pin_hash), 'PIN lama salah.');
  var salt = CC.env.uuid();
  CC.ubah('Pengguna', r.id, { pin_salt: salt, pin_hash: CC.hashPin(String(p.pinBaru), salt) }, ctx);
  CC.audit(ctx, 'PIN_UBAH', 'Keamanan', r.id, '', 'PIN diperbarui');
  ctx.pesan = 'PIN tanda tangan tersimpan.';
  return { punyaPin: true };
} });

/* ------------------------------ PENGGUNA (Super Admin) ------------------------------ */
CC.aksi('pengguna.list', { roles: ['SUPER_ADMIN', 'KETUA_RT'], fn: function (ctx, p) {
  var rows = CC.env.db.all('Pengguna');
  if (ctx.me.role === 'KETUA_RT') rows = CC.saringRT(rows, ctx.me.rt);
  var q = String(p.cari || '').toLowerCase();
  if (q) rows = rows.filter(function (r) { return (r.nama + ' ' + r.email).toLowerCase().indexOf(q) > -1; });
  if (p.role) rows = rows.filter(function (r) { return r.role === p.role; });
  return CC.urut(rows, 'nama').map(function (r) {
    return { id: r.id, email: r.email, nama: r.nama, role: r.role, peran: CC.ROLE[r.role], rt: r.rt, id_kk: r.id_kk, no_wa: r.no_wa, status_aktif: r.status_aktif, last_login: r.last_login, punyaPin: !!r.pin_hash };
  });
} });
CC.aksi('pengguna.simpan', { roles: ['SUPER_ADMIN'], tulis: true, fn: function (ctx, p) {
  var email = String(p.email || '').trim().toLowerCase();
  CC.cek(CC.emailValid(email), 'Email tidak valid.');
  CC.cek(CC.ROLE[p.role], 'Peran tidak dikenal.');
  var rt = CC.rtNorm(p.rt);
  if (p.role !== 'PENGURUS_RW' && p.role !== 'SUPER_ADMIN') CC.cek(CC.daftarRT().indexOf(rt) > -1, 'Pilih RT.');
  CC.cek(!CC.env.db.all('Pengguna').some(function (x) { return String(x.email).toLowerCase() === email && x.id !== p.id; }), 'Email sudah dipakai pengguna lain.');
  if (p.role === 'WARGA') CC.cek(p.id_kk && CC.ambil('Warga', p.id_kk), 'Akun warga wajib dihubungkan ke satu KK.');
  var data = { email: email, nama: CC.teks(p.nama, 120), role: p.role, rt: rt, rw: CC.setelan('NAMA_RW'), id_kk: p.role === 'WARGA' ? p.id_kk : (p.id_kk || ''),
    no_wa: CC.hp08(p.no_wa), status_aktif: ['Aktif', 'Nonaktif', 'Menunggu'].indexOf(p.status_aktif) > -1 ? p.status_aktif : 'Aktif' };
  if (p.id) {
    var lama = CC.wajib('Pengguna', p.id, 'Pengguna');
    CC.ubah('Pengguna', p.id, data, ctx);
    if (lama.role !== data.role || data.status_aktif !== 'Aktif') CC.env.cabutSesi(lama.email);
    CC.audit(ctx, 'PENGGUNA_UBAH', 'Pengguna', p.id, lama.role + '/' + lama.status_aktif, data.role + '/' + data.status_aktif);
    ctx.pesan = 'Pengguna diperbarui.'; return { id: p.id };
  }
  var baru = CC.simpanBaru('Pengguna', data, ctx, 'USR');
  CC.audit(ctx, 'PENGGUNA_TAMBAH', 'Pengguna', baru.id, '', email + ' · ' + data.role);
  ctx.pesan = 'Pengguna ditambahkan.'; return { id: baru.id };
} });

/* ------------------------------ PENGATURAN ------------------------------ */
CC.aksi('pengaturan.get', { roles: ['SUPER_ADMIN'], fn: function () {
  return CC.SETELAN_BAWAAN.filter(function (s) { return s[0].indexOf('NOTIF_') !== 0 && s[0].indexOf('WA_') !== 0; })
    .map(function (s) { return { kunci: s[0], nilai: CC.setelan(s[0]), keterangan: s[2] }; });
} });
CC.aksi('pengaturan.simpan', { roles: ['SUPER_ADMIN'], tulis: true, fn: function (ctx, p) {
  var izin = {}; CC.SETELAN_BAWAAN.forEach(function (s) { izin[s[0]] = s[2]; });
  var n = 0;
  Object.keys(p.nilai || {}).forEach(function (k) {
    if (!izin[k]) return;
    var v = CC.teks(p.nilai[k], 2000);
    if (k === 'DAFTAR_RT') v = v.split(',').map(CC.rtNorm).filter(Boolean).join(',');
    if (k === 'FORMAT_NOMOR') CC.cek(v.indexOf('{urut}') > -1, 'Format nomor wajib memuat {urut}.');
    var lama = CC.env.db.get('Pengaturan', k);
    if (lama) { if (String(lama.nilai) !== v) { CC.env.db.update('Pengaturan', k, { nilai: v }); n++; } }
    else { CC.env.db.insert('Pengaturan', [{ id: k, nilai: v, keterangan: izin[k] }]); n++; }
  });
  CC.audit(ctx, 'PENGATURAN', 'Pengaturan', '', '', Object.keys(p.nilai || {}).join(','));
  ctx.pesan = n + ' pengaturan disimpan.'; return { berubah: n };
} });

/* ------------------------------ AUDIT LOG (baca saja, FR-31) ------------------------------ */
CC.aksi('audit.list', { roles: ['KETUA_RT', 'PENGURUS_RW', 'SUPER_ADMIN'], fn: function (ctx, p) {
  var rows = CC.env.db.all('Audit_Log');
  if (ctx.me.role === 'KETUA_RT') rows = CC.saringRT(rows, ctx.me.rt);
  if (p.modul) rows = rows.filter(function (r) { return r.modul === p.modul; });
  var q = String(p.cari || '').toLowerCase();
  if (q) rows = rows.filter(function (r) { return (r.user_email + ' ' + r.aksi + ' ' + r.id_rekaman + ' ' + r.nilai_baru).toLowerCase().indexOf(q) > -1; });
  var modul = {}; CC.env.db.all('Audit_Log').forEach(function (r) { modul[r.modul] = 1; });
  var h = CC.halaman(CC.urut(rows, 'timestamp', true), p, 50); h.modul = Object.keys(modul).sort(); return h;
} });

/* ------------------------------ BERKAS PRIBADI (bukti, foto, lampiran) ------------------------------
   Berkas di Drive tidak dibagikan publik; browser memintanya lewat aksi ini setelah hak akses dicek. */
CC.aksi('berkas.lihat', { roles: CC.SEMUA, fn: function (ctx, p) {
  var ref = p.ref, r, url;
  if (ref === 'tagihan') { r = CC.wajib('Tagihan', p.id); if (ctx.me.role === 'WARGA') CC.jagaKK(ctx, r.id_kk); else CC.jagaRT(ctx, r.rt); url = r.link_bukti; }
  else if (ref === 'kas') { r = CC.wajib('Kas', p.id); CC.cek(ctx.me.role !== 'WARGA', 'Tidak diizinkan.', 'FORBIDDEN'); CC.jagaRT(ctx, r.rt); url = r.link_bukti; }
  else if (ref === 'aduan') { r = CC.wajib('Pengaduan', p.id); CC.cek(ctx.me.role !== 'PENGURUS_RW', 'Tidak diizinkan.', 'FORBIDDEN'); if (ctx.me.role === 'WARGA') CC.jagaKK(ctx, r.id_kk); else CC.jagaRT(ctx, r.rt); url = r.link_foto; }
  else if (ref === 'info') { r = CC.wajib('Pengumuman', p.id); CC.cek(CC.terlihat(ctx, r), 'Tidak diizinkan.', 'FORBIDDEN'); url = r.lampiran; }
  else throw CC.galat('VALIDATION', 'Jenis berkas tidak dikenal.');
  CC.cek(url, 'Berkas tidak ada.', 'NOT_FOUND');
  var b = CC.env.ambilBerkas(url);
  return { mime: b.mime, data: b.data, nama: b.nama || '' };
} });

/* ---------- L2_Warga.js ---------- */
/* =====================================================================
   WargaHub — L2_Warga (logika murni): Data Warga & KK, anggota, mutasi,
   verifikasi, ekspor, impor CSV. FR-04 s/d FR-08.
   ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};

CC.R_WARGA_BACA = ['KETUA_RT', 'SEKRETARIS', 'BENDAHARA', 'SUPER_ADMIN'];
CC.R_WARGA_TULIS = ['SEKRETARIS', 'SUPER_ADMIN'];
CC.R_VERIF = ['KETUA_RT', 'SEKRETARIS', 'SUPER_ADMIN'];

CC.anggotaKK = function (idkk) {
  return CC.semua('Anggota_KK').filter(function (a) { return a.id_kk === idkk; })
    .sort(function (a, b) { return (a.hubungan_keluarga === 'Kepala Keluarga' ? -1 : 0) - (b.hubungan_keluarga === 'Kepala Keluarga' ? -1 : 0) || (a.tanggal_lahir < b.tanggal_lahir ? -1 : 1); });
};
CC.ringkasKK = function (w, jml) {
  return { id: w.id, no_kk: w.no_kk, kepala_keluarga: w.kepala_keluarga, alamat: w.alamat, blok_nomor: w.blok_nomor, rt: w.rt,
    status_hunian: w.status_hunian, status_aktif: w.status_aktif, status_verifikasi: w.status_verifikasi, no_wa: w.no_wa, jumlah: jml || 0, updated_at: w.updated_at };
};

CC.aksi('warga.list', { roles: CC.R_WARGA_BACA, fn: function (ctx, p) {
  var rt = CC.lingkupRT(ctx, p), rows = CC.saringRT(CC.semua('Warga'), rt);
  var jml = {}; CC.semua('Anggota_KK').forEach(function (a) { if (a.status === 'aktif') jml[a.id_kk] = (jml[a.id_kk] || 0) + 1; });
  var q = String(p.cari || '').toLowerCase().trim();
  if (q) {
    var nikCocok = {}; if (/^\d{4,}$/.test(q)) CC.semua('Anggota_KK').forEach(function (a) { if (String(a.nik).indexOf(q) > -1) nikCocok[a.id_kk] = 1; });
    rows = rows.filter(function (w) { return (w.kepala_keluarga + ' ' + w.blok_nomor + ' ' + w.alamat + ' ' + w.no_kk).toLowerCase().indexOf(q) > -1 || nikCocok[w.id]; });
  }
  if (p.status_hunian) rows = rows.filter(function (w) { return w.status_hunian === p.status_hunian; });
  if (p.status_aktif) rows = rows.filter(function (w) { return w.status_aktif === p.status_aktif; });
  if (p.verifikasi) rows = rows.filter(function (w) { return w.status_verifikasi === p.verifikasi; });
  var semua = CC.saringRT(CC.semua('Warga'), rt);
  var facet = { total: semua.length, tetap: 0, kontrak: 0, kost: 0, pendatang: 0, menunggu: 0 };
  semua.forEach(function (w) { facet[w.status_hunian] = (facet[w.status_hunian] || 0) + 1; if (w.status_verifikasi === 'Menunggu') facet.menunggu++; });
  rows = rows.sort(function (a, b) { return (a.status_verifikasi === 'Menunggu' ? -1 : 0) - (b.status_verifikasi === 'Menunggu' ? -1 : 0) || (a.blok_nomor < b.blok_nomor ? -1 : 1); });
  var h = CC.halaman(rows.map(function (w) { return CC.ringkasKK(w, jml[w.id]); }), p, 20); h.facet = facet; return h;
} });

/** Detail KK + anggota + riwayat mutasi. Warga hanya KK-nya; NIK hanya untuk pemilik & pengurus RT terkait. */
CC.detailKK = function (ctx, id) {
  var w = CC.wajib('Warga', id, 'KK');
  CC.jagaKK(ctx, w.id);
  if (ctx.me.role !== 'WARGA') CC.jagaRT(ctx, w.rt);
  var lihatNik = ctx.me.role === 'WARGA' || ctx.me.role === 'SUPER_ADMIN' || CC.pengurusRT(ctx);
  var anggota = CC.anggotaKK(w.id).map(function (a) {
    return { id: a.id, nik: lihatNik ? a.nik : CC.samarNik(a.nik), nama: a.nama, hubungan_keluarga: a.hubungan_keluarga, jenis_kelamin: a.jenis_kelamin,
      tempat_lahir: a.tempat_lahir, tanggal_lahir: a.tanggal_lahir, agama: a.agama, pekerjaan: a.pekerjaan, status_kawin: a.status_kawin, status: a.status,
      nikValid: CC.nik16(a.nik) };
  });
  var mutasi = CC.urut(CC.env.db.all('Mutasi').filter(function (m) { return m.id_kk === w.id; }), 'tanggal', true);
  var akun = CC.env.db.all('Pengguna').filter(function (u) { return u.id_kk === w.id; }).map(function (u) { return { email: u.email, status_aktif: u.status_aktif }; });
  return { kk: Object.assign(CC.ringkasKK(w, anggota.length), { email: w.email, catatan_verifikasi: w.catatan_verifikasi, tanggal_mutasi: w.tanggal_mutasi }),
    anggota: anggota, mutasi: mutasi, akun: akun };
};
CC.aksi('warga.detail', { roles: CC.SEMUA, fn: function (ctx, p) { return CC.detailKK(ctx, p.id || ctx.me.id_kk); } });

CC.validasiKK_ = function (d, idLama) {
  var nokk = CC.digit(d.no_kk);
  CC.cek(/^\d{16}$/.test(nokk), 'Nomor KK harus tepat 16 digit angka.');
  CC.cek(CC.teks(d.kepala_keluarga), 'Nama kepala keluarga wajib diisi.');
  CC.cek(!CC.semua('Warga').some(function (w) { return w.no_kk === nokk && w.id !== idLama; }), 'Nomor KK sudah terdaftar.');
  CC.cek(!d.no_wa || CC.hpValid(d.no_wa), 'Nomor WhatsApp tidak valid.');
  CC.cek(!d.email || CC.emailValid(d.email), 'Email tidak valid.');
  CC.cek(['tetap', 'kontrak', 'kost', 'pendatang'].indexOf(d.status_hunian || 'tetap') > -1, 'Status hunian tidak dikenal.');
  return nokk;
};
CC.aksi('warga.simpanKK', { roles: ['SEKRETARIS', 'SUPER_ADMIN', 'WARGA'], tulis: true, fn: function (ctx, p) {
  var warga = ctx.me.role === 'WARGA', rt;
  if (warga) { CC.cek(p.id && p.id === ctx.me.id_kk, 'Anda hanya dapat mengubah KK sendiri.'); }
  var lama = p.id ? CC.wajib('Warga', p.id, 'KK') : null;
  if (lama && !warga) CC.jagaRT(ctx, lama.rt);
  rt = lama ? lama.rt : (ctx.me.role === 'SUPER_ADMIN' ? CC.rtNorm(p.rt) : ctx.me.rt);
  CC.cek(CC.daftarRT().indexOf(rt) > -1, 'RT tidak valid.');
  var nokk = CC.validasiKK_(p, lama && lama.id);
  var data = { no_kk: nokk, kepala_keluarga: CC.teks(p.kepala_keluarga, 120), alamat: CC.teks(p.alamat, 200), blok_nomor: CC.teks(p.blok_nomor, 30),
    status_hunian: p.status_hunian || 'tetap', no_wa: CC.hp08(p.no_wa), email: String(p.email || '').trim().toLowerCase() };
  if (!warga) { data.status_aktif = p.status_aktif || (lama ? lama.status_aktif : 'Aktif'); if (ctx.me.role === 'SUPER_ADMIN' && p.rt) data.rt = rt; }
  if (lama) {
    if (warga) { data.status_verifikasi = 'Menunggu'; data.catatan_verifikasi = 'Perubahan data oleh warga ' + CC.waktu(); }
    CC.ubah('Warga', lama.id, data, ctx);
    CC.audit(ctx, 'KK_UBAH', 'Warga', lama.id, lama.kepala_keluarga + ' / ' + lama.blok_nomor, data.kepala_keluarga + ' / ' + data.blok_nomor);
    ctx.pesan = warga ? 'Perubahan dikirim dan menunggu verifikasi pengurus.' : 'Data KK diperbarui.';
    return { id: lama.id };
  }
  data.rt = rt; data.rw = CC.setelan('NAMA_RW'); data.status_verifikasi = 'Terverifikasi'; data.tanggal_mutasi = CC.tgl();
  var kk = CC.simpanBaru('Warga', data, ctx, 'KK');
  if (p.nik_kepala) {
    CC.cek(CC.nik16(CC.digit(p.nik_kepala)), 'NIK kepala keluarga harus 16 digit.');
    CC.cek(!CC.semua('Anggota_KK').some(function (a) { return a.nik === CC.digit(p.nik_kepala); }), 'NIK sudah terdaftar.');
    CC.simpanBaru('Anggota_KK', { id_kk: kk.id, nik: CC.digit(p.nik_kepala), nama: data.kepala_keluarga, hubungan_keluarga: 'Kepala Keluarga', status: 'aktif', rt: rt,
      jenis_kelamin: CC.teks(p.jenis_kelamin, 12), tanggal_lahir: CC.teks(p.tanggal_lahir, 10), pekerjaan: CC.teks(p.pekerjaan, 60) }, ctx, 'AGT');
  }
  CC.simpanBaru('Mutasi', { id_kk: kk.id, nama: data.kepala_keluarga, jenis: 'datang', tanggal: CC.tgl(), keterangan: 'KK didaftarkan pengurus', rt: rt, dicatat_oleh: ctx.me.nama }, ctx, 'MUT');
  CC.audit(ctx, 'KK_TAMBAH', 'Warga', kk.id, '', data.kepala_keluarga);
  ctx.pesan = 'KK baru ditambahkan.';
  return { id: kk.id };
} });

CC.validasiAnggota_ = function (p, idLama) {
  var nik = CC.digit(p.nik);
  CC.cek(CC.nik16(nik), 'NIK harus tepat 16 digit angka (saat ini ' + nik.length + ' digit).');
  CC.cek(!CC.semua('Anggota_KK').some(function (a) { return a.nik === nik && a.id !== idLama; }), 'NIK sudah terdaftar pada anggota lain.');
  CC.cek(CC.teks(p.nama), 'Nama anggota wajib diisi.');
  if (p.tanggal_lahir) {
    var d = CC.keDate(p.tanggal_lahir);
    CC.cek(!isNaN(d) && d <= CC.env.now() && d.getFullYear() > 1900, 'Tanggal lahir tidak valid.');
  }
  return nik;
};
CC.aksi('warga.simpanAnggota', { roles: ['SEKRETARIS', 'SUPER_ADMIN', 'WARGA'], tulis: true, fn: function (ctx, p) {
  var lama = p.id ? CC.wajib('Anggota_KK', p.id, 'Anggota') : null;
  var idkk = lama ? lama.id_kk : p.id_kk, kk = CC.wajib('Warga', idkk, 'KK');
  CC.jagaKK(ctx, kk.id); if (ctx.me.role !== 'WARGA') CC.jagaRT(ctx, kk.rt);
  var nik = CC.validasiAnggota_(p, lama && lama.id);
  var data = { nik: nik, nama: CC.teks(p.nama, 120), hubungan_keluarga: CC.teks(p.hubungan_keluarga, 30) || 'Anak', jenis_kelamin: CC.teks(p.jenis_kelamin, 12),
    tempat_lahir: CC.teks(p.tempat_lahir, 60), tanggal_lahir: CC.teks(p.tanggal_lahir, 10), agama: CC.teks(p.agama, 20), pekerjaan: CC.teks(p.pekerjaan, 60),
    status_kawin: CC.teks(p.status_kawin, 20) };
  if (lama) CC.ubah('Anggota_KK', lama.id, data, ctx);
  else { data.id_kk = kk.id; data.status = 'aktif'; data.rt = kk.rt; lama = CC.simpanBaru('Anggota_KK', data, ctx, 'AGT'); }
  if (ctx.me.role === 'WARGA') CC.ubah('Warga', kk.id, { status_verifikasi: 'Menunggu', catatan_verifikasi: 'Perubahan anggota oleh warga ' + CC.waktu() }, ctx);
  CC.audit(ctx, p.id ? 'ANGGOTA_UBAH' : 'ANGGOTA_TAMBAH', 'Anggota_KK', lama.id, '', data.nama);
  ctx.pesan = ctx.me.role === 'WARGA' ? 'Tersimpan, menunggu verifikasi pengurus.' : 'Data anggota tersimpan.';
  return { id: lama.id };
} });

CC.aksi('warga.verifikasi', { roles: CC.R_VERIF, tulis: true, fn: function (ctx, p) {
  var w = CC.wajib('Warga', p.id, 'KK'); CC.jagaRT(ctx, w.rt);
  var ok = p.keputusan === 'Terverifikasi';
  CC.cek(ok || CC.teks(p.catatan).length >= 5, 'Alasan penolakan wajib diisi (min. 5 karakter).');
  CC.ubah('Warga', w.id, { status_verifikasi: ok ? 'Terverifikasi' : 'Ditolak', catatan_verifikasi: CC.teks(p.catatan, 300) }, ctx);
  CC.env.db.all('Pengguna').forEach(function (u) {
    if (u.id_kk === w.id && u.status_aktif === 'Menunggu') CC.ubah('Pengguna', u.id, { status_aktif: ok ? 'Aktif' : 'Nonaktif' }, ctx);
  });
  CC.audit(ctx, ok ? 'KK_VERIFIKASI' : 'KK_TOLAK', 'Warga', w.id, w.status_verifikasi, ok ? 'Terverifikasi' : 'Ditolak: ' + p.catatan);
  if (ok) CC.kirimNotif('AKUN_AKTIF', { nama: w.kepala_keluarga, hp: w.no_wa, email: w.email }, {}, w.id);
  ctx.pesan = ok ? 'KK ' + w.kepala_keluarga + ' terverifikasi.' : 'Data dikembalikan ke warga.';
  return { id: w.id, status_verifikasi: ok ? 'Terverifikasi' : 'Ditolak' };
} });

/** FR-06 mutasi: lahir, datang, pindah, meninggal — dengan riwayat */
CC.aksi('warga.mutasi', { roles: ['SEKRETARIS', 'SUPER_ADMIN'], tulis: true, fn: function (ctx, p) {
  var kk = CC.wajib('Warga', p.id_kk, 'KK'); CC.jagaRT(ctx, kk.rt);
  var jenis = String(p.jenis || ''), tgl = CC.teks(p.tanggal, 10) || CC.tgl(), nama = '', idAgt = p.id_anggota || '';
  CC.cek(['lahir', 'datang', 'pindah', 'meninggal', 'pindah_kk'].indexOf(jenis) > -1, 'Jenis mutasi tidak dikenal.');
  if (jenis === 'lahir' || (jenis === 'datang' && p.anggota)) {
    var a = p.anggota || {}, nik = CC.validasiAnggota_(a);
    var baru = CC.simpanBaru('Anggota_KK', { id_kk: kk.id, nik: nik, nama: CC.teks(a.nama, 120), hubungan_keluarga: CC.teks(a.hubungan_keluarga, 30) || 'Anak',
      jenis_kelamin: CC.teks(a.jenis_kelamin, 12), tempat_lahir: CC.teks(a.tempat_lahir, 60), tanggal_lahir: jenis === 'lahir' ? tgl : CC.teks(a.tanggal_lahir, 10),
      agama: CC.teks(a.agama, 20), pekerjaan: CC.teks(a.pekerjaan, 60), status: 'aktif', rt: kk.rt }, ctx, 'AGT');
    nama = baru.nama; idAgt = baru.id;
  } else if (idAgt) {
    var ag = CC.wajib('Anggota_KK', idAgt, 'Anggota'); CC.cek(ag.id_kk === kk.id, 'Anggota bukan bagian KK ini.');
    CC.ubah('Anggota_KK', ag.id, { status: jenis === 'meninggal' ? 'meninggal' : 'pindah' }, ctx); nama = ag.nama;
  } else if (jenis === 'pindah') {
    CC.ubah('Warga', kk.id, { status_aktif: 'Pindah', tanggal_mutasi: tgl }, ctx);
    CC.anggotaKK(kk.id).forEach(function (x) { if (x.status === 'aktif') CC.ubah('Anggota_KK', x.id, { status: 'pindah' }, ctx); });
    nama = kk.kepala_keluarga + ' (sekeluarga)';
  } else throw CC.galat('VALIDATION', 'Pilih anggota keluarga untuk mutasi ini.');
  CC.ubah('Warga', kk.id, { tanggal_mutasi: tgl }, ctx);
  var m = CC.simpanBaru('Mutasi', { id_kk: kk.id, id_anggota: idAgt, nama: nama, jenis: jenis, tanggal: tgl, keterangan: CC.teks(p.keterangan, 200), rt: kk.rt,
    dicatat_oleh: ctx.me.nama }, ctx, 'MUT');
  CC.audit(ctx, 'MUTASI_' + jenis.toUpperCase(), 'Warga', kk.id, '', nama);
  ctx.pesan = 'Mutasi "' + jenis + '" tercatat.';
  return { id: m.id };
} });

/** FR-08 ekspor (hanya pengurus) — baris datar untuk Excel/CSV di browser */
CC.aksi('warga.ekspor', { roles: ['KETUA_RT', 'SEKRETARIS', 'SUPER_ADMIN'], tulis: true, fn: function (ctx, p) {
  var rt = CC.lingkupRT(ctx, p), kk = {}; CC.saringRT(CC.semua('Warga'), rt).forEach(function (w) { kk[w.id] = w; });
  var rows = CC.semua('Anggota_KK').filter(function (a) { return kk[a.id_kk] && (p.semuaStatus || a.status === 'aktif'); }).map(function (a) {
    var w = kk[a.id_kk];
    return { 'No KK': w.no_kk, 'Kepala Keluarga': w.kepala_keluarga, 'RT': w.rt, 'Blok': w.blok_nomor, 'Alamat': w.alamat, 'Status Hunian': w.status_hunian,
      'NIK': a.nik, 'Nama': a.nama, 'Hubungan': a.hubungan_keluarga, 'JK': a.jenis_kelamin, 'Tempat Lahir': a.tempat_lahir, 'Tanggal Lahir': a.tanggal_lahir,
      'Agama': a.agama, 'Pekerjaan': a.pekerjaan, 'Status': a.status, 'Verifikasi KK': w.status_verifikasi };
  });
  CC.audit(ctx, 'EKSPOR_WARGA', 'Warga', '', '', rows.length + ' baris RT ' + (rt || 'semua'));
  return rows;
} });

/** Impor massal (CSV dari Excel lama) — upsert by no_kk & nik, aman diulang, dry-run (gas-migrasi-database) */
CC.ALIAS_KOLOM = {
  no_kk: ['no_kk', 'no kk', 'nomor kk', 'no. kk', 'nokk', 'kk'], nik: ['nik', 'no nik', 'nomor nik', 'no. nik'],
  nama: ['nama', 'nama lengkap', 'nama anggota'], kepala_keluarga: ['kepala_keluarga', 'kepala keluarga', 'nama kk', 'nama kepala keluarga'],
  hubungan_keluarga: ['hubungan_keluarga', 'hubungan', 'shdk', 'status dalam keluarga'], jenis_kelamin: ['jenis_kelamin', 'jk', 'jenis kelamin', 'l/p'],
  tempat_lahir: ['tempat_lahir', 'tempat lahir'], tanggal_lahir: ['tanggal_lahir', 'tanggal lahir', 'tgl lahir', 'tgl_lahir'],
  agama: ['agama'], pekerjaan: ['pekerjaan'], alamat: ['alamat'], blok_nomor: ['blok_nomor', 'blok', 'no rumah', 'nomor rumah', 'blok/no'],
  rt: ['rt'], status_hunian: ['status_hunian', 'status hunian', 'hunian'], no_wa: ['no_wa', 'wa', 'no wa', 'hp', 'no hp', 'whatsapp', 'telepon'], email: ['email', 'e-mail']
};
CC.petakan = function (row) {
  var o = {}, keys = Object.keys(row);
  Object.keys(CC.ALIAS_KOLOM).forEach(function (k) {
    for (var i = 0; i < keys.length; i++) if (CC.ALIAS_KOLOM[k].indexOf(String(keys[i]).trim().toLowerCase()) > -1) { o[k] = row[keys[i]]; break; }
  });
  return o;
};
CC.normTanggal = function (v) {
  v = String(v || '').trim(); var m;
  if ((m = v.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/))) return m[3] + '-' + CC.pad(m[2]) + '-' + CC.pad(m[1]);
  if ((m = v.match(/^(\d{4})-(\d{2})-(\d{2})/))) return m[0];
  return '';
};
CC.imporWarga = function (ctx, baris, dryRun, rtPaksa) {
  var kkByNo = {}, nikAda = {}, hasil = { kkBaru: 0, kkUpdate: 0, anggotaBaru: 0, dilewati: 0, peringatan: [] }, rts = CC.daftarRT();
  CC.semua('Warga').forEach(function (w) { kkByNo[w.no_kk] = w; });
  CC.semua('Anggota_KK').forEach(function (a) { nikAda[a.nik] = 1; });
  (baris || []).slice(0, 5000).forEach(function (raw, i) {
    var r = CC.petakan(raw), nokk = CC.digit(r.no_kk), nik = CC.digit(r.nik), rt = rtPaksa || CC.rtNorm(r.rt);
    if (!/^\d{16}$/.test(nokk)) { hasil.dilewati++; if (hasil.peringatan.length < 30) hasil.peringatan.push('Baris ' + (i + 2) + ': No KK tidak 16 digit'); return; }
    if (rts.indexOf(rt) < 0) { hasil.dilewati++; if (hasil.peringatan.length < 30) hasil.peringatan.push('Baris ' + (i + 2) + ': RT "' + (r.rt || '') + '" tidak dikenal'); return; }
    if (ctx.me.role !== 'SUPER_ADMIN' && rt !== ctx.me.rt) { hasil.dilewati++; return; }
    var kk = kkByNo[nokk];
    if (!kk) {
      kk = { id: dryRun ? 'KK-baru' + i : '', no_kk: nokk, kepala_keluarga: CC.teks(r.kepala_keluarga || r.nama, 120), alamat: CC.teks(r.alamat, 200), blok_nomor: CC.teks(r.blok_nomor, 30),
        rt: rt, rw: CC.setelan('NAMA_RW'), status_hunian: String(r.status_hunian || 'tetap').toLowerCase(), status_aktif: 'Aktif', status_verifikasi: 'Terverifikasi',
        tanggal_mutasi: CC.tgl(), no_wa: CC.hp08(r.no_wa), email: String(r.email || '').toLowerCase() };
      if (!dryRun) kk = CC.simpanBaru('Warga', kk, ctx, 'KK');
      kkByNo[nokk] = kk; hasil.kkBaru++;
    } else if (!kk.no_wa && r.no_wa) { if (!dryRun) CC.ubah('Warga', kk.id, { no_wa: CC.hp08(r.no_wa) }, ctx); kk.no_wa = CC.hp08(r.no_wa); hasil.kkUpdate++; }
    if (nik) {
      if (!CC.nik16(nik)) { if (hasil.peringatan.length < 30) hasil.peringatan.push('Baris ' + (i + 2) + ': NIK ' + nik + ' tidak 16 digit — anggota dilewati'); return; }
      if (nikAda[nik]) return;
      nikAda[nik] = 1; hasil.anggotaBaru++;
      if (!dryRun) CC.simpanBaru('Anggota_KK', { id_kk: kk.id, nik: nik, nama: CC.teks(r.nama || r.kepala_keluarga, 120),
        hubungan_keluarga: CC.teks(r.hubungan_keluarga, 30) || (CC.teks(r.nama) === kk.kepala_keluarga ? 'Kepala Keluarga' : 'Anggota'),
        jenis_kelamin: /^p/i.test(r.jenis_kelamin || '') ? 'Perempuan' : /^l/i.test(r.jenis_kelamin || '') ? 'Laki-laki' : '',
        tempat_lahir: CC.teks(r.tempat_lahir, 60), tanggal_lahir: CC.normTanggal(r.tanggal_lahir), agama: CC.teks(r.agama, 20), pekerjaan: CC.teks(r.pekerjaan, 60),
        status: 'aktif', rt: kk.rt }, ctx, 'AGT');
    }
  });
  if (!dryRun) CC.audit(ctx, 'IMPOR_WARGA', 'Warga', '', '', JSON.stringify({ kk: hasil.kkBaru, anggota: hasil.anggotaBaru }));
  return hasil;
};
CC.aksi('warga.impor', { roles: ['SEKRETARIS', 'SUPER_ADMIN'], tulis: true, fn: function (ctx, p) {
  var h = CC.imporWarga(ctx, p.baris, !!p.dryRun, ctx.me.role === 'SUPER_ADMIN' ? CC.rtNorm(p.rt) : ctx.me.rt);
  ctx.pesan = (p.dryRun ? 'Pindai: ' : 'Impor selesai: ') + h.kkBaru + ' KK baru, ' + h.anggotaBaru + ' anggota baru, ' + h.dilewati + ' dilewati.';
  return h;
} });

/* ---------- L3_Surat.js ---------- */
/* =====================================================================
   WargaHub — L3_Surat (logika murni): surat pengantar digital.
   Alur: Diajukan → Diproses (Sekretaris) → Disetujui (Ketua RT + PIN) → Selesai (PDF ber-QR)
   FR-09 s/d FR-14. Render PDF dikerjakan adaptor (CC.env.renderSurat) di luar kunci.
   ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};

CC.jenisSurat = function () {
  return CC.urut(CC.env.db.all('Jenis_Surat'), 'urutan').map(function (j) {
    return { id: j.id, kode: j.kode, nama_surat: j.nama_surat, id_template_docs: j.id_template_docs, field_dinamis: CC.json(j.field_dinamis, []),
      keterangan: j.keterangan, aktif: j.aktif !== 'TIDAK' && j.aktif !== false };
  });
};
CC.umurJam = function (s) { var d = CC.keDate(s); return isNaN(d) ? 0 : Math.max(0, (CC.env.now() - d) / 36e5); };
CC.ringkasSurat = function (s) {
  var target = CC.num(CC.setelan('TARGET_SURAT_JAM'), 24), umur = CC.umurJam(s.tanggal_pengajuan), aktif = ['Diajukan', 'Diproses', 'Disetujui'].indexOf(s.status) > -1;
  return { id: s.id, id_kk: s.id_kk, nama_pemohon: s.nama_pemohon, jenis_surat: s.jenis_surat, keperluan: s.keperluan, status: s.status, nomor_surat: s.nomor_surat,
    tanggal_pengajuan: s.tanggal_pengajuan, umurJam: Math.round(umur * 10) / 10, terlambat: aktif && umur > target, catatan: s.catatan, rt: s.rt,
    diproses_oleh: s.diproses_oleh, disetujui_oleh: s.disetujui_oleh, link_PDF: s.status === 'Selesai' ? s.link_PDF : '', kode_verifikasi: s.status === 'Selesai' ? s.kode_verifikasi : '' };
};
CC.riwayat = function (s, aksi, ctx, catatan) {
  var r = CC.json(s.riwayat, []); r.push({ w: CC.waktu(), aksi: aksi, oleh: ctx && ctx.me ? ctx.me.nama : 'sistem', catatan: catatan || '' });
  return JSON.stringify(r.slice(-30));
};
CC.suratBoleh = function (ctx, s) {
  if (ctx.me.role === 'WARGA') CC.jagaKK(ctx, s.id_kk); else CC.jagaRT(ctx, s.rt);
};

CC.aksi('surat.jenis', { roles: CC.SEMUA, fn: function (ctx, p) {
  return CC.jenisSurat().filter(function (j) { return p.semua && ctx.me.role === 'SUPER_ADMIN' ? true : j.aktif; });
} });
CC.aksi('surat.jenisSimpan', { roles: ['SUPER_ADMIN'], tulis: true, fn: function (ctx, p) {
  var kode = String(p.kode || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  CC.cek(kode && CC.teks(p.nama_surat), 'Kode dan nama surat wajib diisi.');
  CC.cek(!CC.env.db.all('Jenis_Surat').some(function (j) { return j.kode === kode && j.id !== p.id; }), 'Kode surat sudah dipakai.');
  var tpl = (String(p.id_template_docs || '').match(/[-\w]{25,}/) || [''])[0];
  var fields = (Array.isArray(p.field_dinamis) ? p.field_dinamis : []).slice(0, 20).map(function (f) {
    return { kunci: String(f.kunci || '').toUpperCase().replace(/[^A-Z0-9_]/g, ''), label: CC.teks(f.label, 80), tipe: ['teks', 'area', 'angka', 'tanggal', 'pilihan'].indexOf(f.tipe) > -1 ? f.tipe : 'teks',
      wajib: !!f.wajib, opsi: (f.opsi || []).slice(0, 20) };
  }).filter(function (f) { return f.kunci; });
  var data = { kode: kode, nama_surat: CC.teks(p.nama_surat, 100), id_template_docs: tpl, field_dinamis: JSON.stringify(fields), keterangan: CC.teks(p.keterangan, 200),
    aktif: p.aktif === false ? 'TIDAK' : 'YA' };
  if (p.id) { CC.wajib('Jenis_Surat', p.id); CC.ubah('Jenis_Surat', p.id, data, ctx); }
  else { data.urutan = CC.env.db.all('Jenis_Surat').length + 1; p.id = CC.simpanBaru('Jenis_Surat', data, ctx, 'JS').id; }
  CC.audit(ctx, 'JENIS_SURAT', 'Surat', p.id, '', data.nama_surat);
  ctx.pesan = 'Jenis surat tersimpan.'; return { id: p.id };
} });
/** gas-doc-engine: pindai placeholder {{...}} di template Docs → usulan kolom isian (adaptor server) */
CC.aksi('surat.pindaiTemplate', { roles: ['SUPER_ADMIN'], fn: function (ctx, p) {
  var id = (String(p.url || '').match(/[-\w]{25,}/) || [''])[0];
  CC.cek(id, 'Tempel URL Google Docs template.');
  return CC.env.pindaiTemplate(id);
} });

CC.aksi('surat.list', { roles: CC.SEMUA, fn: function (ctx, p) {
  var rows = CC.semua('Surat');
  if (ctx.me.role === 'WARGA') rows = rows.filter(function (s) { return s.id_kk === ctx.me.id_kk; });
  else if (ctx.me.role === 'PENGURUS_RW') throw CC.galat('FORBIDDEN', 'Pengurus RW hanya melihat rekap agregat.');
  else rows = CC.saringRT(rows, CC.lingkupRT(ctx, p));
  var facet = { semua: rows.length }; rows.forEach(function (s) { facet[s.status] = (facet[s.status] || 0) + 1; });
  if (p.status === 'aktif') rows = rows.filter(function (s) { return ['Diajukan', 'Diproses', 'Disetujui'].indexOf(s.status) > -1; });
  else if (p.status) rows = rows.filter(function (s) { return s.status === p.status; });
  var q = String(p.cari || '').toLowerCase();
  if (q) rows = rows.filter(function (s) { return (s.nama_pemohon + ' ' + s.jenis_surat + ' ' + s.nomor_surat + ' ' + s.id).toLowerCase().indexOf(q) > -1; });
  var h = CC.halaman(CC.urut(rows, 'tanggal_pengajuan', true).map(CC.ringkasSurat), p, 24); h.facet = facet; return h;
} });
CC.aksi('surat.detail', { roles: CC.SEMUA, fn: function (ctx, p) {
  var s = CC.wajib('Surat', p.id, 'Surat'); CC.suratBoleh(ctx, s);
  return Object.assign(CC.ringkasSurat(s), { data_isian: CC.json(s.data_isian, {}), riwayat: CC.json(s.riwayat, []), metode_ttd: s.metode_ttd,
    tanggal_setuju: s.tanggal_setuju, id_pemohon: s.id_pemohon, jenis_id: s.jenis_id });
} });

CC.aksi('surat.ajukan', { roles: ['WARGA', 'SEKRETARIS', 'SUPER_ADMIN'], tulis: true, fn: function (ctx, p) {
  var j = CC.wajib('Jenis_Surat', p.jenis_id, 'Jenis surat'), ag = CC.wajib('Anggota_KK', p.id_pemohon, 'Pemohon'), kk = CC.wajib('Warga', ag.id_kk, 'KK');
  CC.jagaKK(ctx, kk.id); if (ctx.me.role !== 'WARGA') CC.jagaRT(ctx, kk.rt);
  CC.cek(ag.status === 'aktif', 'Pemohon bukan anggota keluarga aktif.');
  CC.cek(kk.status_verifikasi === 'Terverifikasi' || ctx.me.role !== 'WARGA', 'Data KK Anda belum terverifikasi pengurus RT.');
  var kep = CC.teks(p.keperluan, 300); CC.cek(kep.length >= 3, 'Keperluan surat wajib diisi.');
  var isian = {}, f = CC.json(j.field_dinamis, []);
  f.forEach(function (x) {
    var v = CC.teks((p.isian || {})[x.kunci], 500);
    CC.cek(!x.wajib || v, x.label + ' wajib diisi.', 'VALIDATION');
    isian[x.kunci] = x.tipe === 'angka' ? CC.num(v, '') : v;
  });
  CC.cek(!CC.semua('Surat').some(function (s) { return s.id_pemohon === ag.id && s.jenis_id === j.id && ['Diajukan', 'Diproses'].indexOf(s.status) > -1; }),
    'Pengajuan ' + j.nama_surat + ' untuk ' + ag.nama + ' masih diproses.');
  var s = { id_kk: kk.id, id_pemohon: ag.id, nama_pemohon: ag.nama, jenis_id: j.id, jenis_surat: j.nama_surat, keperluan: kep, data_isian: JSON.stringify(isian),
    tanggal_pengajuan: CC.waktu(), status: 'Diajukan', rt: kk.rt, rw: kk.rw || CC.setelan('NAMA_RW') };
  s.riwayat = CC.riwayat(s, 'Diajukan', ctx, kep);
  s = CC.simpanBaru('Surat', s, ctx, 'SRT');
  CC.audit(ctx, 'SURAT_AJUKAN', 'Surat', s.id, '', j.nama_surat + ' · ' + ag.nama);
  CC.env.db.all('Pengguna').filter(function (u) { return u.role === 'SEKRETARIS' && u.rt === kk.rt && u.status_aktif === 'Aktif'; }).forEach(function (u) {
    CC.kirimNotif('SURAT_DIAJUKAN', { nama: u.nama, hp: u.no_wa, email: u.email }, { jenis: j.nama_surat, pemohon: ag.nama }, s.id);
  });
  ctx.pesan = 'Pengajuan terkirim. Target selesai ≤ ' + CC.setelan('TARGET_SURAT_JAM') + ' jam.';
  return CC.ringkasSurat(s);
} });

CC.aksi('surat.proses', { roles: ['SEKRETARIS', 'SUPER_ADMIN'], tulis: true, fn: function (ctx, p) {
  var s = CC.wajib('Surat', p.id, 'Surat'); CC.suratBoleh(ctx, s);
  CC.cek(s.status === 'Diajukan', 'Surat tidak dalam status Diajukan.');
  var patch = { status: 'Diproses', diproses_oleh: ctx.me.nama, catatan: CC.teks(p.catatan, 300) };
  if (p.keperluan) patch.keperluan = CC.teks(p.keperluan, 300);
  if (p.isian) patch.data_isian = JSON.stringify(Object.assign(CC.json(s.data_isian, {}), p.isian));
  patch.riwayat = CC.riwayat(s, 'Diproses', ctx, patch.catatan);
  CC.ubah('Surat', s.id, patch, ctx);
  CC.audit(ctx, 'SURAT_PROSES', 'Surat', s.id, s.status, 'Diproses');
  ctx.pesan = 'Surat diteruskan ke Ketua RT untuk ditandatangani.';
  return { id: s.id, status: 'Diproses' };
} });

CC.nomorSurat = function (s, j) {
  var d = CC.env.now(), urut = CC.env.seq('NOS_' + s.rt + '_' + d.getFullYear());
  return CC.setelan('FORMAT_NOMOR').replace('{urut}', CC.pad(urut, 3)).replace('{kode}', j ? j.kode : 'UM').replace('{rt}', s.rt)
    .replace('{rw}', CC.setelan('NAMA_RW')).replace('{bulan_romawi}', CC.ROMAWI[d.getMonth()]).replace('{bulan}', CC.pad(d.getMonth() + 1)).replace('{tahun}', d.getFullYear());
};
CC.kodeVerifikasi = function () { var a = CC.env.uuid().replace(/-/g, '').slice(0, 10).toUpperCase(); return a + '-' + CC.env.hmac('V' + a).slice(0, 6); };
CC.kodeSah = function (k) { var m = String(k || '').match(/^([A-Z0-9]{10})-(.{6})$/); return !!m && CC.samaAman(CC.env.hmac('V' + m[1]).slice(0, 6), m[2]); };

/** Ketua RT menyetujui dengan PIN (Google login + PIN). Super Admin boleh bypass dengan alasan (tercatat). */
CC.aksi('surat.setujui', { roles: ['KETUA_RT', 'SUPER_ADMIN'], tulis: true, fn: function (ctx, p) {
  var s = CC.wajib('Surat', p.id, 'Surat'); CC.suratBoleh(ctx, s);
  CC.cek(s.status === 'Diproses' || (s.status === 'Diajukan' && ctx.me.role === 'SUPER_ADMIN'), 'Surat belum diproses sekretaris.');
  var metode;
  if (ctx.me.role === 'SUPER_ADMIN' && p.bypass) {
    CC.cek(CC.teks(p.alasan).length >= 5, 'Alasan bypass wajib diisi.'); metode = 'BYPASS (' + ctx.me.nama + ')';
  } else {
    CC.cek(!ctx.me.darurat, 'Akun darurat hanya bisa menyetujui lewat bypass.');
    var u = CC.wajib('Pengguna', ctx.me.id), kunci = 'pin_' + u.id, gagal = CC.num(CC.env.cacheGet(kunci), 0);
    CC.cek(u.pin_hash, 'Atur PIN tanda tangan Anda dulu di menu Profil.', 'PIN_BELUM');
    if (gagal >= 5) throw CC.galat('LOCKED', 'PIN terkunci 15 menit karena 5 kali salah.');
    if (!CC.samaAman(CC.hashPin(String(p.pin || ''), u.pin_salt), u.pin_hash)) {
      CC.env.cachePut(kunci, String(gagal + 1), 900);
      throw CC.galat('PIN_SALAH', 'PIN salah. Sisa ' + Math.max(0, 4 - gagal) + ' percobaan.');
    }
    CC.env.cachePut(kunci, '0', 1); metode = 'Google + PIN';
  }
  var j = CC.ambil('Jenis_Surat', s.jenis_id), nomor = s.nomor_surat || CC.nomorSurat(s, j);
  var patch = { status: 'Disetujui', nomor_surat: nomor, disetujui_oleh: ctx.me.nama, tanggal_setuju: CC.waktu(), metode_ttd: metode,
    kode_verifikasi: s.kode_verifikasi || CC.kodeVerifikasi() };
  patch.riwayat = CC.riwayat(s, 'Disetujui', ctx, metode + (p.alasan ? ' · ' + CC.teks(p.alasan, 200) : ''));
  CC.ubah('Surat', s.id, patch, ctx);
  CC.env.db.insert('Antrian_Dok', [{ id: 'DOK-' + CC.env.uuid().slice(0, 10), jenis: 'SURAT_PDF', ref_id: s.id, status: 'Antri', percobaan: 0, galat: '', dibuat: CC.waktu() }]);
  CC.audit(ctx, 'SURAT_SETUJUI', 'Surat', s.id, s.status, nomor + ' · ' + metode);
  ctx.pesan = 'Disetujui dengan nomor ' + nomor + '. PDF sedang dibuat…';
  return { id: s.id, status: 'Disetujui', nomor_surat: nomor, dok: true };
} });

CC.aksi('surat.tolak', { roles: ['SEKRETARIS', 'KETUA_RT', 'SUPER_ADMIN'], tulis: true, fn: function (ctx, p) {
  var s = CC.wajib('Surat', p.id, 'Surat'); CC.suratBoleh(ctx, s);
  CC.cek(['Diajukan', 'Diproses'].indexOf(s.status) > -1, 'Surat ini tidak bisa ditolak lagi.');
  var alasan = CC.teks(p.alasan, 300); CC.cek(alasan.length >= 5, 'Alasan penolakan wajib diisi (min. 5 karakter).');
  CC.ubah('Surat', s.id, { status: 'Ditolak', catatan: alasan, riwayat: CC.riwayat(s, 'Ditolak', ctx, alasan) }, ctx);
  CC.audit(ctx, 'SURAT_TOLAK', 'Surat', s.id, s.status, 'Ditolak: ' + alasan);
  var kk = CC.ambil('Warga', s.id_kk) || {};
  CC.kirimNotif('SURAT_DITOLAK', { nama: s.nama_pemohon, hp: kk.no_wa, email: kk.email }, { jenis: s.jenis_surat, alasan: alasan }, s.id);
  ctx.pesan = 'Pengajuan ditolak. Warga mendapat pemberitahuan.';
  return { id: s.id, status: 'Ditolak' };
} });

CC.aksi('surat.unduh', { roles: CC.SEMUA, tulis: true, fn: function (ctx, p) {
  var s = CC.wajib('Surat', p.id, 'Surat'); CC.suratBoleh(ctx, s);
  CC.cek(s.status === 'Selesai' && s.link_PDF, 'PDF belum tersedia.');
  if (ctx.me.role === 'WARGA' && !CC.json(s.riwayat, []).some(function (x) { return x.aksi === 'Diunduh'; }))
    CC.ubah('Surat', s.id, { riwayat: CC.riwayat(s, 'Diunduh', ctx) }, ctx);
  var b = CC.env.ambilBerkas(s.file_id || s.link_PDF);
  return { nama: String(s.nomor_surat || s.id).replace(/[^\w-]+/g, '_') + '.pdf', mime: b.mime || 'application/pdf', data: b.data, nomor: s.nomor_surat };
} });

/* ---------- Antrean dokumen: render PDF di luar kunci (gas-scale-turbo2 §3.7) ---------- */
CC.dataTemplate = function (s) {
  var kk = CC.ambil('Warga', s.id_kk) || {}, a = CC.ambil('Anggota_KK', s.id_pemohon) || {}, isian = CC.json(s.data_isian, {});
  var ketua = CC.env.db.all('Pengguna').filter(function (u) { return u.role === 'KETUA_RT' && u.rt === s.rt && u.status_aktif === 'Aktif'; })[0] || {};
  var url = (CC.setelan('APP_URL') || '').replace(/\/+$/, '') + '/#/v/' + s.kode_verifikasi;
  var d = { NOMOR: s.nomor_surat, JENIS_SURAT: String(s.jenis_surat || '').toUpperCase(), NAMA: a.nama || s.nama_pemohon, NIK: a.nik, NO_KK: kk.no_kk,
    TTL: [a.tempat_lahir, CC.tglPanjang(a.tanggal_lahir)].filter(Boolean).join(', '), TEMPAT_LAHIR: a.tempat_lahir, TANGGAL_LAHIR: CC.tglPanjang(a.tanggal_lahir),
    JENIS_KELAMIN: a.jenis_kelamin, AGAMA: a.agama, PEKERJAAN: a.pekerjaan, STATUS_KAWIN: a.status_kawin, KEWARGANEGARAAN: 'WNI',
    ALAMAT: [kk.alamat, kk.blok_nomor].filter(Boolean).join(' ') + ', RT ' + s.rt + '/RW ' + CC.setelan('NAMA_RW') + ', ' + CC.setelan('KELURAHAN') + ', ' + CC.setelan('KECAMATAN'),
    KEPERLUAN: s.keperluan, RT: s.rt, RW: CC.setelan('NAMA_RW'), WILAYAH: CC.setelan('NAMA_WILAYAH'), KELURAHAN: CC.setelan('KELURAHAN'), KECAMATAN: CC.setelan('KECAMATAN'),
    KOTA: CC.setelan('KOTA'), ALAMAT_SEKRETARIAT: CC.setelan('ALAMAT_SEKRETARIAT'), TANGGAL: CC.tglPanjang(s.tanggal_setuju || CC.waktu()),
    NAMA_KETUA: s.disetujui_oleh || ketua.nama || '', JABATAN: 'Ketua RT ' + s.rt, METODE_TTD: s.metode_ttd, KODE_VERIFIKASI: s.kode_verifikasi, URL_VERIFIKASI: url };
  Object.keys(isian).forEach(function (k) { d[k.toUpperCase()] = isian[k]; });
  return d;
};
CC.aksi('dok.proses', { roles: CC.SEMUA, fn: function () {
  var jobs = CC.env.lock(function () {
    var q = CC.env.db.all('Antrian_Dok').filter(function (j) { return j.status === 'Antri' && CC.num(j.percobaan) < 3; }).slice(0, 3);
    q.forEach(function (j) { CC.env.db.update('Antrian_Dok', j.id, { status: 'Proses', percobaan: CC.num(j.percobaan) + 1 }); });
    return q;
  });
  var hasil = [];
  jobs.forEach(function (job) {
    var s = CC.ambil('Surat', job.ref_id), jenis = s && CC.ambil('Jenis_Surat', s.jenis_id);
    try {
      CC.cek(s, 'Surat tidak ada.');
      var h = CC.env.renderSurat(s, CC.dataTemplate(s), jenis ? jenis.id_template_docs : '');   // Docs → PDF (lambat), tanpa kunci
      CC.env.lock(function () {
        var s2 = CC.ambil('Surat', s.id);
        CC.env.db.update('Surat', s.id, { status: 'Selesai', link_PDF: h.url, file_id: h.fileId, hash_pdf: h.hash || '', riwayat: CC.riwayat(s2, 'Selesai', null, 'PDF terbit'),
          updated_at: CC.waktu() });
        CC.env.db.update('Antrian_Dok', job.id, { status: 'Selesai', galat: '' });
        var kk = CC.ambil('Warga', s.id_kk) || {};
        CC.kirimNotif('SURAT_SELESAI', { nama: s.nama_pemohon, hp: kk.no_wa, email: kk.email }, { jenis: s.jenis_surat, nomor: s.nomor_surat }, s.id);
      });
      hasil.push({ id: s.id, ok: true });
    } catch (e) {
      CC.env.lock(function () { CC.env.db.update('Antrian_Dok', job.id, { status: CC.num(job.percobaan) + 1 >= 3 ? 'Gagal' : 'Antri', galat: String(e.message).slice(0, 200) }); });
      if (CC.env.log) CC.env.log('Render surat gagal ' + job.ref_id + ': ' + e.message);
      hasil.push({ id: job.ref_id, ok: false, pesan: e.message });
    }
  });
  return { diproses: hasil.length, hasil: hasil };
} });

/** FR-13: verifikasi publik (tanpa login, tanpa data pribadi lengkap) */
CC.aksi('verif.cek', { publik: true, fn: function (ctx, p) {
  var k = String(p.kode || '').trim().replace(/[^A-Za-z0-9_\-]/g, ''); k = k.slice(0, 10).toUpperCase() + k.slice(10);
  var tebak = CC.num(CC.env.cacheGet('verif_gagal'), 0);
  CC.cek(tebak < 200, 'Terlalu banyak percobaan. Coba lagi nanti.', 'LOCKED');
  var s = CC.kodeSah(k) ? CC.semua('Surat').filter(function (x) { return String(x.kode_verifikasi) === k; })[0] : null;
  if (!s) { CC.env.cachePut('verif_gagal', String(tebak + 1), 600); return { sah: false, pesan: 'Kode verifikasi tidak dikenal. Dokumen ini TIDAK tercatat di WargaHub.' }; }
  var nm = String(s.nama_pemohon || '').split(' ').map(function (w, i) { return i === 0 ? w : w[0] + '.'; }).join(' ');
  return { sah: s.status === 'Selesai' || s.status === 'Disetujui', status: s.status, nomor_surat: s.nomor_surat, jenis_surat: s.jenis_surat, nama_pemohon: nm,
    tanggal_setuju: CC.tglPanjang(s.tanggal_setuju), disetujui_oleh: s.disetujui_oleh, jabatan: 'Ketua RT ' + s.rt + ' / RW ' + CC.setelan('NAMA_RW'),
    metode_ttd: s.metode_ttd, hash_pdf: s.hash_pdf, wilayah: CC.setelan('NAMA_WILAYAH') + ', ' + CC.setelan('KELURAHAN') };
} });

/* ---------- L4_Keuangan.js ---------- */
/* =====================================================================
   WargaHub — L4_Keuangan (logika murni): jenis iuran, tagihan otomatis,
   bukti bayar, verifikasi, kas, laporan transparan, matriks. FR-15 s/d FR-21.
   ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};
CC.R_BENDAHARA = ['BENDAHARA', 'SUPER_ADMIN'];
CC.R_KEU_BACA = ['KETUA_RT', 'SEKRETARIS', 'BENDAHARA', 'SUPER_ADMIN'];

CC.aksi('iuran.jenis', { roles: CC.SEMUA, fn: function (ctx, p) {
  var rt = ctx.me.role === 'SUPER_ADMIN' ? CC.rtNorm(p.rt) : ctx.me.rt;
  return CC.saringRT(CC.env.db.all('Jenis_Iuran'), rt).map(function (j) { return { id: j.id, nama: j.nama, nominal: CC.num(j.nominal), periode: j.periode, rt: j.rt, aktif: j.aktif !== 'TIDAK' }; });
} });
CC.aksi('iuran.jenisSimpan', { roles: CC.R_BENDAHARA, tulis: true, fn: function (ctx, p) {
  var rt = ctx.me.role === 'SUPER_ADMIN' ? CC.rtNorm(p.rt) : ctx.me.rt, nominal = CC.num(p.nominal, -1);
  CC.cek(CC.daftarRT().indexOf(rt) > -1, 'Pilih RT.'); CC.cek(CC.teks(p.nama), 'Nama iuran wajib diisi.');
  CC.cek(nominal > 0 && nominal <= 100000000, 'Nominal tidak valid.');
  var data = { nama: CC.teks(p.nama, 60), nominal: nominal, periode: p.periode === 'sekali' ? 'sekali' : 'bulanan', rt: rt, aktif: p.aktif === false ? 'TIDAK' : 'YA' };
  if (p.id) { var l = CC.wajib('Jenis_Iuran', p.id); CC.jagaRT(ctx, l.rt); CC.ubah('Jenis_Iuran', p.id, data, ctx); }
  else p.id = CC.simpanBaru('Jenis_Iuran', data, ctx, 'JI').id;
  CC.audit(ctx, 'JENIS_IURAN', 'Iuran', p.id, '', data.nama + ' ' + CC.rupiah(nominal));
  ctx.pesan = 'Jenis iuran tersimpan.'; return { id: p.id };
} });

/** Buat tagihan semua KK aktif terverifikasi untuk periode (idempoten: kunci periode+KK+jenis). Dipakai pemicu bulanan. */
CC.buatTagihan = function (ctx, periode, rtSaja) {
  CC.cek(/^\d{4}-\d{2}$/.test(periode), 'Periode harus YYYY-MM.');
  var ada = {}; CC.env.db.all('Tagihan').forEach(function (t) { ada[t.periode + '|' + t.id_kk + '|' + t.id_jenis] = 1; });
  var jenis = CC.env.db.all('Jenis_Iuran').filter(function (j) { return j.aktif !== 'TIDAK' && j.periode === 'bulanan' && (!rtSaja || j.rt === rtSaja); });
  var kk = CC.semua('Warga').filter(function (w) { return w.status_aktif === 'Aktif' && w.status_verifikasi === 'Terverifikasi' && (!rtSaja || w.rt === rtSaja); });
  var baru = [], penerima = {}, w = CC.waktu(), oleh = CC.siapaUbah(ctx);
  kk.forEach(function (k) {
    jenis.forEach(function (j) {
      if (j.rt !== k.rt || ada[periode + '|' + k.id + '|' + j.id]) return;
      baru.push({ id: 'TGH-' + periode.replace('-', '') + '-' + k.id.replace(/\D/g, '') + '-' + j.id.replace(/\D/g, ''), periode: periode, id_kk: k.id, id_jenis: j.id,
        nama_jenis: j.nama, nominal: CC.num(j.nominal), status_bayar: 'Belum', jumlah_dibayar: 0, tanggal_bayar: '', link_bukti: '', bukti_file_id: '', status_bukti: '',
        catatan: '', diverifikasi_oleh: '', rt: k.rt, created_at: w, updated_at: w, updated_by: oleh });
      penerima[k.id] = penerima[k.id] || { k: k, total: 0 }; penerima[k.id].total += CC.num(j.nominal);
    });
  });
  if (baru.length) CC.env.db.insert('Tagihan', baru);                 // 1× setValues untuk ratusan baris
  CC.kirimNotifBatch('TAGIHAN_TERBIT', Object.keys(penerima).map(function (id) {
    var x = penerima[id]; return { penerima: { nama: x.k.kepala_keluarga, hp: x.k.no_wa, email: x.k.email }, vars: { periode: CC.namaPeriode(periode), jumlah: CC.rupiah(x.total) }, refId: id };
  }));
  return { dibuat: baru.length, kk: Object.keys(penerima).length };
};
CC.namaPeriode = function (p) { var m = String(p).match(/^(\d{4})-(\d{2})/); return m ? CC.BULAN[+m[2] - 1] + ' ' + m[1] : p; };
CC.aksi('iuran.generate', { roles: CC.R_BENDAHARA, tulis: true, fn: function (ctx, p) {
  var rt = ctx.me.role === 'SUPER_ADMIN' ? CC.rtNorm(p.rt) : ctx.me.rt, h = CC.buatTagihan(ctx, p.periode || CC.periodeIni(), rt);
  CC.audit(ctx, 'TAGIHAN_GENERATE', 'Iuran', p.periode, '', h.dibuat + ' tagihan');
  ctx.pesan = h.dibuat ? h.dibuat + ' tagihan dibuat untuk ' + h.kk + ' KK.' : 'Semua tagihan periode ini sudah ada.';
  return h;
} });

CC.ringkasTagihan = function (t, kk) {
  return { id: t.id, periode: t.periode, namaPeriode: CC.namaPeriode(t.periode), id_kk: t.id_kk, kepala_keluarga: kk ? kk.kepala_keluarga : '', blok_nomor: kk ? kk.blok_nomor : '',
    nama_jenis: t.nama_jenis, nominal: CC.num(t.nominal), status_bayar: t.status_bayar, jumlah_dibayar: CC.num(t.jumlah_dibayar), tanggal_bayar: t.tanggal_bayar,
    status_bukti: t.status_bukti, link_bukti: t.link_bukti, catatan: t.catatan, diverifikasi_oleh: t.diverifikasi_oleh, rt: t.rt };
};
CC.aksi('iuran.tagihanSaya', { roles: ['WARGA'], fn: function (ctx) {
  var kk = CC.ambil('Warga', ctx.me.id_kk);
  var rows = CC.urut(CC.semua('Tagihan').filter(function (t) { return t.id_kk === ctx.me.id_kk; }), 'periode', true).map(function (t) { return CC.ringkasTagihan(t, kk); });
  var belum = rows.filter(function (t) { return t.status_bayar !== 'Lunas'; });
  return { tagihan: rows, totalBelum: belum.reduce(function (a, t) { return a + t.nominal - t.jumlah_dibayar; }, 0), jumlahBelum: belum.length,
    menungguVerifikasi: rows.filter(function (t) { return t.status_bukti === 'Menunggu'; }).length };
} });

/** Warga mengunggah 1 bukti untuk 1..n tagihan. Unggah Drive di `pra` (di luar kunci). */
CC.aksi('iuran.bayar', { roles: ['WARGA'], tulis: true, pra: function (ctx, p) {
  CC.cek(p.bukti && p.bukti.data, 'Lampirkan foto bukti transfer.');
  CC.cek(String(p.bukti.data).length < 2.9e6, 'Ukuran foto maksimal 2 MB.');
  CC.cek(/^image\/(jpeg|png|webp)$/.test(p.bukti.mime || ''), 'Format foto harus JPG/PNG.');
  ctx.berkas = CC.env.simpanBerkas({ data: p.bukti.data, mime: p.bukti.mime, nama: 'bukti-' + ctx.me.id_kk + '-' + Date.now(), folder: 'Bukti_Bayar', rt: ctx.me.rt });
}, fn: function (ctx, p) {
  var ids = (p.ids || []).slice(0, 24); CC.cek(ids.length, 'Pilih tagihan yang dibayar.');
  ids.forEach(function (id) {
    var t = CC.wajib('Tagihan', id, 'Tagihan'); CC.jagaKK(ctx, t.id_kk);
    CC.cek(t.status_bayar !== 'Lunas', 'Tagihan ' + CC.namaPeriode(t.periode) + ' sudah lunas.');
    CC.ubah('Tagihan', id, { status_bukti: 'Menunggu', link_bukti: ctx.berkas.url, bukti_file_id: ctx.berkas.id, tanggal_bayar: CC.tgl(), catatan: CC.teks(p.catatan, 200) }, ctx);
  });
  CC.audit(ctx, 'BUKTI_UNGGAH', 'Iuran', ids.join(','), '', ids.length + ' tagihan');
  ctx.pesan = 'Bukti terkirim. Bendahara akan memverifikasi.';
  return { ids: ids, link: ctx.berkas.url };
} });

CC.lunasi_ = function (ctx, t, jumlah, ket) {
  jumlah = Math.min(CC.num(t.nominal) - CC.num(t.jumlah_dibayar), jumlah > 0 ? jumlah : CC.num(t.nominal) - CC.num(t.jumlah_dibayar));
  var total = CC.num(t.jumlah_dibayar) + jumlah, status = total >= CC.num(t.nominal) ? 'Lunas' : 'Sebagian';
  CC.ubah('Tagihan', t.id, { jumlah_dibayar: total, status_bayar: status, status_bukti: 'Diterima', diverifikasi_oleh: ctx.me.nama, tanggal_bayar: t.tanggal_bayar || CC.tgl() }, ctx);
  var kk = CC.ambil('Warga', t.id_kk) || {};
  CC.simpanBaru('Kas', { tanggal: CC.tgl(), rt: t.rt, jenis: 'Masuk', kategori: 'Iuran ' + t.nama_jenis, nominal: jumlah,
    keterangan: (ket || 'Pembayaran') + ' ' + CC.namaPeriode(t.periode) + ' · ' + (kk.blok_nomor || kk.kepala_keluarga || t.id_kk), id_tagihan: t.id, link_bukti: t.link_bukti,
    dicatat_oleh: ctx.me.nama }, ctx, 'KAS');
  return status;
};
CC.aksi('iuran.verifikasi', { roles: CC.R_BENDAHARA, tulis: true, fn: function (ctx, p) {
  var ids = (p.ids || []).slice(0, 50), terima = p.keputusan === 'terima', n = 0, perKK = {};
  CC.cek(ids.length, 'Pilih tagihan.');
  CC.cek(terima || CC.teks(p.catatan).length >= 3, 'Tulis alasan penolakan bukti.');
  ids.forEach(function (id) {
    var t = CC.wajib('Tagihan', id, 'Tagihan'); CC.jagaRT(ctx, t.rt);
    if (t.status_bayar === 'Lunas') return;
    var st;
    if (terima) st = CC.lunasi_(ctx, t, ids.length === 1 ? CC.num(p.jumlah, 0) : 0, 'Iuran');
    else { CC.ubah('Tagihan', t.id, { status_bukti: 'Ditolak', catatan: CC.teks(p.catatan, 200), diverifikasi_oleh: ctx.me.nama }, ctx); st = 'Bukti ditolak'; }
    perKK[t.id_kk] = perKK[t.id_kk] || []; perKK[t.id_kk].push(CC.namaPeriode(t.periode) + ' ' + st); n++;
  });
  Object.keys(perKK).forEach(function (idkk) {
    var kk = CC.ambil('Warga', idkk) || {};
    CC.kirimNotif('PEMBAYARAN_VERIFIKASI', { nama: kk.kepala_keluarga, hp: kk.no_wa, email: kk.email }, { periode: perKK[idkk].join(', '), status: terima ? 'DITERIMA' : 'DITOLAK', catatan: CC.teks(p.catatan, 200) }, idkk);
  });
  CC.audit(ctx, terima ? 'BAYAR_TERIMA' : 'BAYAR_TOLAK', 'Iuran', ids.join(','), '', n + ' tagihan');
  ctx.pesan = n + ' tagihan ' + (terima ? 'diverifikasi & tercatat di kas.' : 'dikembalikan ke warga.');
  return { diproses: n };
} });
/** Bendahara mencatat pembayaran tunai langsung */
CC.aksi('iuran.catatTunai', { roles: CC.R_BENDAHARA, tulis: true, fn: function (ctx, p) {
  var ids = (p.ids || []).slice(0, 24), n = 0; CC.cek(ids.length, 'Pilih tagihan.');
  ids.forEach(function (id) { var t = CC.wajib('Tagihan', id); CC.jagaRT(ctx, t.rt); if (t.status_bayar !== 'Lunas') { CC.lunasi_(ctx, t, ids.length === 1 ? CC.num(p.jumlah) : 0, 'Tunai'); n++; } });
  CC.audit(ctx, 'BAYAR_TUNAI', 'Iuran', ids.join(','), '', n + ' tagihan');
  ctx.pesan = n + ' pembayaran tunai dicatat.'; return { diproses: n };
} });

CC.aksi('iuran.list', { roles: CC.R_KEU_BACA, fn: function (ctx, p) {
  var rt = CC.lingkupRT(ctx, p), kkMap = {}; CC.saringRT(CC.semua('Warga'), rt).forEach(function (w) { kkMap[w.id] = w; });
  var rows = CC.saringRT(CC.semua('Tagihan'), rt);
  if (p.periode) rows = rows.filter(function (t) { return t.periode === p.periode; });
  var facet = { semua: rows.length, Belum: 0, Sebagian: 0, Lunas: 0, Menunggu: 0 };
  rows.forEach(function (t) { facet[t.status_bayar] = (facet[t.status_bayar] || 0) + 1; if (t.status_bukti === 'Menunggu') facet.Menunggu++; });
  if (p.status === 'Menunggu') rows = rows.filter(function (t) { return t.status_bukti === 'Menunggu'; });
  else if (p.status) rows = rows.filter(function (t) { return t.status_bayar === p.status; });
  var q = String(p.cari || '').toLowerCase();
  if (q) rows = rows.filter(function (t) { var k = kkMap[t.id_kk] || {}; return (k.kepala_keluarga + ' ' + k.blok_nomor + ' ' + t.nama_jenis).toLowerCase().indexOf(q) > -1; });
  rows = rows.sort(function (a, b) { return (a.status_bukti === 'Menunggu' ? -1 : 0) - (b.status_bukti === 'Menunggu' ? -1 : 0) || (a.periode < b.periode ? 1 : a.periode > b.periode ? -1 : 0); });
  var h = CC.halaman(rows.map(function (t) { return CC.ringkasTagihan(t, kkMap[t.id_kk]); }), p, 30); h.facet = facet; return h;
} });

/** FR-20 matriks status iuran per KK per bulan (12 bulan) */
CC.aksi('iuran.matriks', { roles: CC.R_KEU_BACA, fn: function (ctx, p) {
  var rt = CC.lingkupRT(ctx, p), th = String(CC.num(p.tahun, CC.env.now().getFullYear())), per = CC.periodeIni();
  var kk = CC.urut(CC.saringRT(CC.semua('Warga'), rt).filter(function (w) { return w.status_aktif === 'Aktif'; }), 'blok_nomor'), sel = {};
  CC.saringRT(CC.semua('Tagihan'), rt).forEach(function (t) {
    if (t.periode.slice(0, 4) !== th) return;
    var k = t.id_kk + '|' + t.periode, o = sel[k] = sel[k] || { n: 0, bayar: 0 };
    o.n += CC.num(t.nominal); o.bayar += CC.num(t.jumlah_dibayar);
  });
  var rows = kk.map(function (w) {
    var bulan = [];
    for (var m = 1; m <= 12; m++) {
      var pr = th + '-' + CC.pad(m), o = sel[w.id + '|' + pr];
      bulan.push(!o ? (pr <= per ? 'kosong' : 'nanti') : o.bayar >= o.n ? 'lunas' : o.bayar > 0 ? 'sebagian' : pr < per ? 'tunggak' : 'belum');
    }
    return { id: w.id, kepala_keluarga: w.kepala_keluarga, blok_nomor: w.blok_nomor, bulan: bulan, tunggak: bulan.filter(function (b) { return b === 'tunggak'; }).length };
  });
  return { tahun: th, rows: rows };
} });

/* ------------------------------ KAS ------------------------------ */
CC.aksi('kas.list', { roles: CC.R_KEU_BACA, fn: function (ctx, p) {
  var rt = CC.lingkupRT(ctx, p), rows = CC.saringRT(CC.semua('Kas'), rt);
  if (p.bulan) rows = rows.filter(function (k) { return String(k.tanggal).slice(0, 7) === p.bulan; });
  if (p.jenis) rows = rows.filter(function (k) { return k.jenis === p.jenis; });
  var q = String(p.cari || '').toLowerCase();
  if (q) rows = rows.filter(function (k) { return (k.kategori + ' ' + k.keterangan).toLowerCase().indexOf(q) > -1; });
  return CC.halaman(CC.urut(rows, 'tanggal', true).map(function (k) {
    return { id: k.id, tanggal: k.tanggal, jenis: k.jenis, kategori: k.kategori, nominal: CC.num(k.nominal), keterangan: k.keterangan, link_bukti: k.link_bukti, dicatat_oleh: k.dicatat_oleh, id_tagihan: k.id_tagihan, rt: k.rt };
  }), p, 30);
} });
CC.aksi('kas.simpan', { roles: CC.R_BENDAHARA, tulis: true, pra: function (ctx, p) {
  if (p.bukti && p.bukti.data) {
    CC.cek(String(p.bukti.data).length < 2.9e6, 'Ukuran nota maksimal 2 MB.');
    ctx.berkas = CC.env.simpanBerkas({ data: p.bukti.data, mime: p.bukti.mime, nama: 'nota-' + Date.now(), folder: 'Bukti_Bayar', rt: ctx.me.rt || CC.rtNorm(p.rt) });
  }
}, fn: function (ctx, p) {
  var rt = ctx.me.role === 'SUPER_ADMIN' ? CC.rtNorm(p.rt) : ctx.me.rt, nominal = CC.num(p.nominal, -1);
  CC.cek(CC.daftarRT().indexOf(rt) > -1, 'Pilih RT.'); CC.cek(nominal > 0, 'Nominal harus lebih dari 0.');
  CC.cek(p.jenis === 'Masuk' || p.jenis === 'Keluar', 'Pilih jenis Masuk/Keluar.'); CC.cek(CC.teks(p.kategori), 'Kategori wajib diisi.');
  var tgl = CC.teks(p.tanggal, 10) || CC.tgl(); CC.cek(!isNaN(CC.keDate(tgl)), 'Tanggal tidak valid.');
  var data = { tanggal: tgl, rt: rt, jenis: p.jenis, kategori: CC.teks(p.kategori, 60), nominal: nominal, keterangan: CC.teks(p.keterangan, 200), dicatat_oleh: ctx.me.nama };
  if (ctx.berkas) data.link_bukti = ctx.berkas.url;
  if (p.id) { var l = CC.wajib('Kas', p.id); CC.jagaRT(ctx, l.rt); CC.cek(!l.id_tagihan, 'Transaksi dari iuran tidak bisa diubah manual.'); CC.ubah('Kas', p.id, data, ctx); CC.audit(ctx, 'KAS_UBAH', 'Kas', p.id, CC.rupiah(l.nominal), CC.rupiah(nominal)); }
  else { p.id = CC.simpanBaru('Kas', data, ctx, 'KAS').id; CC.audit(ctx, 'KAS_' + p.jenis.toUpperCase(), 'Kas', p.id, '', data.kategori + ' ' + CC.rupiah(nominal)); }
  ctx.pesan = 'Transaksi kas tersimpan.'; return { id: p.id };
} });
CC.aksi('kas.hapus', { roles: CC.R_BENDAHARA, tulis: true, fn: function (ctx, p) {
  var l = CC.wajib('Kas', p.id); CC.jagaRT(ctx, l.rt); CC.cek(!l.id_tagihan, 'Transaksi iuran tidak bisa dihapus.');
  CC.cek(CC.teks(p.alasan).length >= 5, 'Alasan hapus wajib diisi.');
  CC.ubah('Kas', p.id, { hapus: '1' }, ctx); CC.audit(ctx, 'KAS_HAPUS', 'Kas', p.id, l.kategori + ' ' + CC.rupiah(l.nominal), 'Dihapus: ' + p.alasan);
  ctx.pesan = 'Transaksi dihapus (tercatat di audit).'; return { id: p.id };
} });

/** FR-19 laporan kas bulanan — juga untuk warga (rekap transparan, tanpa data pribadi) */
CC.laporanKas = function (rt, bulan) {
  var rows = CC.saringRT(CC.semua('Kas'), rt), awal = 0, masuk = 0, keluar = 0, kat = {};
  rows.forEach(function (k) {
    var b = String(k.tanggal).slice(0, 7), n = CC.num(k.nominal) * (k.jenis === 'Masuk' ? 1 : -1);
    if (b < bulan) awal += n;
    else if (b === bulan) {
      if (k.jenis === 'Masuk') masuk += CC.num(k.nominal); else keluar += CC.num(k.nominal);
      var key = k.jenis + '|' + k.kategori; kat[key] = (kat[key] || 0) + CC.num(k.nominal);
    }
  });
  return { bulan: bulan, namaBulan: CC.namaPeriode(bulan), saldoAwal: awal, pemasukan: masuk, pengeluaran: keluar, saldoAkhir: awal + masuk - keluar,
    kategori: Object.keys(kat).map(function (k) { var x = k.split('|'); return { jenis: x[0], kategori: x[1], nominal: kat[k] }; }).sort(function (a, b) { return b.nominal - a.nominal; }) };
};
CC.aksi('kas.laporan', { roles: CC.SEMUA, fn: function (ctx, p) {
  var rt = ctx.me.role === 'WARGA' ? ctx.me.rt : CC.lingkupRT(ctx, p), bulan = /^\d{4}-\d{2}$/.test(p.bulan || '') ? p.bulan : CC.periodeIni();
  var lap = CC.laporanKas(rt, bulan);
  if (ctx.me.role === 'WARGA' || ctx.me.role === 'PENGURUS_RW') return lap;
  lap.transaksi = CC.urut(CC.saringRT(CC.semua('Kas'), rt).filter(function (k) { return String(k.tanggal).slice(0, 7) === bulan; }), 'tanggal').map(function (k) {
    return { tanggal: k.tanggal, jenis: k.jenis, kategori: k.kategori, nominal: CC.num(k.nominal), keterangan: k.keterangan };
  });
  return lap;
} });

/* ---------- L5_Info.js ---------- */
/* =====================================================================
   WargaHub — L5_Info (logika murni): pengumuman, agenda, arsip aturan,
   pengaduan & aspirasi. FR-22 s/d FR-27.
   ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};
CC.R_INFO = ['KETUA_RT', 'SEKRETARIS', 'PENGURUS_RW', 'SUPER_ADMIN'];
CC.R_ADUAN = ['KETUA_RT', 'SEKRETARIS', 'SUPER_ADMIN'];

CC.terlihat = function (ctx, r) {
  if (ctx.me.role === 'SUPER_ADMIN' || ctx.me.role === 'PENGURUS_RW') return true;
  return r.target === 'RW' || String(r.rt) === String(ctx.me.rt);
};
CC.bolehUbahInfo = function (ctx, r) {
  if (ctx.me.role === 'SUPER_ADMIN') return true;
  if (ctx.me.role === 'PENGURUS_RW') return r.target === 'RW';
  return r.target === 'RT' && String(r.rt) === String(ctx.me.rt) && CC.R_INFO.indexOf(ctx.me.role) > -1;
};

/* ------------------------------ PENGUMUMAN ------------------------------ */
CC.aksi('info.list', { roles: CC.SEMUA, fn: function (ctx, p) {
  var hari = CC.tgl(), rows = CC.semua('Pengumuman').filter(function (r) { return CC.terlihat(ctx, r); });
  if (p.kategori) rows = rows.filter(function (r) { return r.kategori === p.kategori; });
  if (!p.arsip && p.kategori !== 'Aturan') rows = rows.filter(function (r) { return r.kategori === 'Aturan' || ((!r.tanggal_mulai || r.tanggal_mulai <= hari) && (!r.tanggal_berakhir || r.tanggal_berakhir >= hari)); });
  var q = String(p.cari || '').toLowerCase();
  if (q) rows = rows.filter(function (r) { return (r.judul + ' ' + r.isi).toLowerCase().indexOf(q) > -1; });
  rows = rows.sort(function (a, b) { return (b.penting === 'YA' ? 1 : 0) - (a.penting === 'YA' ? 1 : 0) || (a.tanggal_mulai < b.tanggal_mulai ? 1 : -1); });
  return CC.halaman(rows.map(function (r) {
    return { id: r.id, judul: r.judul, isi: r.isi, kategori: r.kategori, tanggal_mulai: r.tanggal_mulai, tanggal_berakhir: r.tanggal_berakhir, target: r.target, rt: r.rt,
      lampiran: r.lampiran, penting: r.penting === 'YA', dibuat_oleh: r.dibuat_oleh, bolehUbah: CC.bolehUbahInfo(ctx, r) };
  }), p, 30);
} });
CC.aksi('info.simpan', { roles: CC.R_INFO, tulis: true, pra: function (ctx, p) {
  if (p.berkas && p.berkas.data) {
    CC.cek(String(p.berkas.data).length < 2.9e6, 'Lampiran maksimal 2 MB.');
    ctx.berkas = CC.env.simpanBerkas({ data: p.berkas.data, mime: p.berkas.mime, nama: CC.teks(p.berkas.nama || 'lampiran', 80), folder: 'Lampiran_Pengumuman', rt: ctx.me.rt || 'RW' });
  }
}, fn: function (ctx, p) {
  var target = ctx.me.role === 'PENGURUS_RW' ? 'RW' : ctx.me.role === 'SUPER_ADMIN' ? (p.target === 'RW' ? 'RW' : 'RT') : 'RT';
  var rt = target === 'RW' ? '' : (ctx.me.role === 'SUPER_ADMIN' ? CC.rtNorm(p.rt) : ctx.me.rt);
  CC.cek(target === 'RW' || CC.daftarRT().indexOf(rt) > -1, 'Pilih RT tujuan.');
  CC.cek(CC.teks(p.judul).length >= 3, 'Judul wajib diisi.'); CC.cek(CC.teks(p.isi, 5000).length >= 3, 'Isi pengumuman wajib diisi.');
  CC.cek(['Info', 'Agenda', 'Aturan'].indexOf(p.kategori) > -1, 'Pilih kategori.');
  var data = { judul: CC.teks(p.judul, 150), isi: CC.teks(p.isi, 5000), kategori: p.kategori, tanggal_mulai: CC.teks(p.tanggal_mulai, 10) || CC.tgl(),
    tanggal_berakhir: CC.teks(p.tanggal_berakhir, 10), target: target, rt: rt, rw: CC.setelan('NAMA_RW'), penting: p.penting ? 'YA' : 'TIDAK', dibuat_oleh: ctx.me.nama };
  CC.cek(!data.tanggal_berakhir || data.tanggal_berakhir >= data.tanggal_mulai, 'Tanggal berakhir harus setelah tanggal mulai.');
  if (ctx.berkas) data.lampiran = ctx.berkas.url;
  var baru = !p.id;
  if (p.id) { var l = CC.wajib('Pengumuman', p.id); CC.cek(CC.bolehUbahInfo(ctx, l), 'Anda tidak bisa mengubah pengumuman ini.'); CC.ubah('Pengumuman', p.id, data, ctx); }
  else p.id = CC.simpanBaru('Pengumuman', data, ctx, 'INF').id;
  CC.audit(ctx, baru ? 'INFO_TAMBAH' : 'INFO_UBAH', 'Pengumuman', p.id, '', data.judul);
  if (baru && data.penting === 'YA') {
    var kk = CC.semua('Warga').filter(function (w) { return w.status_aktif === 'Aktif' && (target === 'RW' || w.rt === rt); });
    CC.kirimNotifBatch('PENGUMUMAN_PENTING', kk.map(function (w) { return { penerima: { nama: w.kepala_keluarga, hp: w.no_wa, email: w.email }, vars: { judul: data.judul, isi: data.isi.slice(0, 600) }, refId: p.id }; }));
  }
  ctx.pesan = 'Pengumuman tersimpan.'; return { id: p.id };
} });
CC.aksi('info.hapus', { roles: CC.R_INFO, tulis: true, fn: function (ctx, p) {
  var l = CC.wajib('Pengumuman', p.id); CC.cek(CC.bolehUbahInfo(ctx, l), 'Anda tidak bisa menghapus pengumuman ini.');
  CC.ubah('Pengumuman', p.id, { hapus: '1' }, ctx); CC.audit(ctx, 'INFO_HAPUS', 'Pengumuman', p.id, l.judul, 'dihapus');
  ctx.pesan = 'Pengumuman dihapus.'; return { id: p.id };
} });

/* ------------------------------ AGENDA ------------------------------ */
CC.aksi('agenda.list', { roles: CC.SEMUA, fn: function (ctx, p) {
  var rows = CC.semua('Agenda').filter(function (r) { return ctx.me.role === 'SUPER_ADMIN' || ctx.me.role === 'PENGURUS_RW' || !r.rt || String(r.rt) === String(ctx.me.rt); });
  if (p.mendatang) rows = rows.filter(function (r) { return r.tanggal >= CC.tgl(); });
  if (p.bulan) rows = rows.filter(function (r) { return String(r.tanggal).slice(0, 7) === p.bulan; });
  return CC.urut(rows, 'tanggal').slice(0, CC.num(p.batas, 100)).map(function (r) {
    return { id: r.id, judul: r.judul, tanggal: r.tanggal, jam: r.jam, lokasi: r.lokasi, deskripsi: r.deskripsi, rt: r.rt, bolehUbah: CC.bolehUbahInfo(ctx, { target: r.rt ? 'RT' : 'RW', rt: r.rt }) };
  });
} });
CC.aksi('agenda.simpan', { roles: CC.R_INFO, tulis: true, fn: function (ctx, p) {
  var rw = ctx.me.role === 'PENGURUS_RW' || (ctx.me.role === 'SUPER_ADMIN' && p.target === 'RW'), rt = rw ? '' : (ctx.me.role === 'SUPER_ADMIN' ? CC.rtNorm(p.rt) : ctx.me.rt);
  CC.cek(CC.teks(p.judul).length >= 3, 'Judul agenda wajib diisi.'); CC.cek(/^\d{4}-\d{2}-\d{2}$/.test(p.tanggal || ''), 'Tanggal wajib diisi.');
  var data = { judul: CC.teks(p.judul, 150), tanggal: p.tanggal, jam: CC.teks(p.jam, 5), lokasi: CC.teks(p.lokasi, 120), deskripsi: CC.teks(p.deskripsi, 1000), rt: rt,
    rw: CC.setelan('NAMA_RW'), dibuat_oleh: ctx.me.nama };
  if (p.id) { var l = CC.wajib('Agenda', p.id); CC.cek(CC.bolehUbahInfo(ctx, { target: l.rt ? 'RT' : 'RW', rt: l.rt }), 'Tidak diizinkan.'); CC.ubah('Agenda', p.id, data, ctx); }
  else p.id = CC.simpanBaru('Agenda', data, ctx, 'AGD').id;
  CC.audit(ctx, 'AGENDA_SIMPAN', 'Agenda', p.id, '', data.judul + ' ' + data.tanggal);
  ctx.pesan = 'Agenda tersimpan.'; return { id: p.id };
} });
CC.aksi('agenda.hapus', { roles: CC.R_INFO, tulis: true, fn: function (ctx, p) {
  var l = CC.wajib('Agenda', p.id); CC.cek(CC.bolehUbahInfo(ctx, { target: l.rt ? 'RT' : 'RW', rt: l.rt }), 'Tidak diizinkan.');
  CC.ubah('Agenda', p.id, { hapus: '1' }, ctx); CC.audit(ctx, 'AGENDA_HAPUS', 'Agenda', p.id, l.judul, 'dihapus');
  ctx.pesan = 'Agenda dihapus.'; return { id: p.id };
} });

/* ------------------------------ PENGADUAN ------------------------------ */
CC.KATEGORI_ADUAN = ['fasilitas', 'kebersihan', 'keamanan', 'lainnya'];
CC.ringkasAduan = function (ctx, a, kk) {
  var anon = ctx.me.role === 'PENGURUS_RW';
  return { id: a.id, judul: a.judul, kategori: a.kategori, deskripsi: a.deskripsi, status: a.status, link_foto: anon ? '' : a.link_foto, pelapor: anon ? 'Warga RT ' + a.rt : a.pelapor,
    blok_nomor: anon || !kk ? '' : kk.blok_nomor, tanggapan: a.tanggapan, ditangani_oleh: a.ditangani_oleh, tanggal_selesai: a.tanggal_selesai, created_at: a.created_at,
    umurJam: Math.round(CC.umurJam(a.created_at) * 10) / 10, rt: a.rt, terlambat: a.status !== 'Selesai' && CC.umurJam(a.created_at) > 24 * CC.num(CC.setelan('TARGET_ADUAN_HARI'), 3) };
};
CC.aksi('aduan.list', { roles: CC.SEMUA, fn: function (ctx, p) {
  var rows = CC.env.db.all('Pengaduan'), kk = {};
  if (ctx.me.role === 'WARGA') rows = rows.filter(function (a) { return a.id_kk === ctx.me.id_kk; });
  else rows = CC.saringRT(rows, CC.lingkupRT(ctx, p));
  CC.semua('Warga').forEach(function (w) { kk[w.id] = w; });
  var facet = { semua: rows.length, Open: 0, Diproses: 0, Selesai: 0 }; rows.forEach(function (a) { facet[a.status] = (facet[a.status] || 0) + 1; });
  if (p.status) rows = rows.filter(function (a) { return a.status === p.status; });
  if (p.kategori) rows = rows.filter(function (a) { return a.kategori === p.kategori; });
  var q = String(p.cari || '').toLowerCase();
  if (q) rows = rows.filter(function (a) { return (a.judul + ' ' + a.pelapor + ' ' + a.deskripsi).toLowerCase().indexOf(q) > -1; });
  rows = rows.sort(function (a, b) { var o = { Open: 0, Diproses: 1, Selesai: 2 }; return (o[a.status] - o[b.status]) || (a.created_at < b.created_at ? 1 : -1); });
  var h = CC.halaman(rows.map(function (a) { return CC.ringkasAduan(ctx, a, kk[a.id_kk]); }), p, 25); h.facet = facet; return h;
} });
CC.aksi('aduan.detail', { roles: CC.SEMUA, fn: function (ctx, p) {
  var a = CC.wajib('Pengaduan', p.id, 'Pengaduan');
  if (ctx.me.role === 'WARGA') CC.jagaKK(ctx, a.id_kk); else if (ctx.me.role !== 'PENGURUS_RW') CC.jagaRT(ctx, a.rt);
  return Object.assign(CC.ringkasAduan(ctx, a, CC.ambil('Warga', a.id_kk)), { riwayat: CC.json(a.riwayat_tanggapan, []) });
} });
CC.aksi('aduan.buat', { roles: ['WARGA'], tulis: true, pra: function (ctx, p) {
  if (p.foto && p.foto.data) {
    CC.cek(String(p.foto.data).length < 2.9e6, 'Ukuran foto maksimal 2 MB.');
    CC.cek(/^image\/(jpeg|png|webp)$/.test(p.foto.mime || ''), 'Format foto harus JPG/PNG.');
    ctx.berkas = CC.env.simpanBerkas({ data: p.foto.data, mime: p.foto.mime, nama: 'aduan-' + ctx.me.id_kk + '-' + Date.now(), folder: 'Foto_Pengaduan', rt: ctx.me.rt });
  }
}, fn: function (ctx, p) {
  CC.cek(CC.KATEGORI_ADUAN.indexOf(p.kategori) > -1, 'Pilih kategori.');
  CC.cek(CC.teks(p.judul).length >= 5, 'Judul minimal 5 karakter.'); CC.cek(CC.teks(p.deskripsi, 2000).length >= 10, 'Ceritakan masalahnya minimal 10 karakter.');
  var kk = CC.wajib('Warga', ctx.me.id_kk, 'KK');
  var a = CC.simpanBaru('Pengaduan', { id_kk: kk.id, pelapor: ctx.me.nama, kategori: p.kategori, judul: CC.teks(p.judul, 120), deskripsi: CC.teks(p.deskripsi, 2000),
    link_foto: ctx.berkas ? ctx.berkas.url : '', foto_file_id: ctx.berkas ? ctx.berkas.id : '', status: 'Open', tanggapan: '',
    riwayat_tanggapan: JSON.stringify([{ w: CC.waktu(), oleh: ctx.me.nama, status: 'Open', teks: 'Laporan dibuat' }]), rt: kk.rt }, ctx, 'ADU');
  CC.audit(ctx, 'ADUAN_BUAT', 'Pengaduan', a.id, '', a.judul);
  ctx.pesan = 'Laporan terkirim. Target ditanggapi ≤ ' + CC.setelan('TARGET_ADUAN_HARI') + ' hari.';
  return { id: a.id };
} });
CC.aksi('aduan.tanggapi', { roles: CC.R_ADUAN, tulis: true, fn: function (ctx, p) {
  var a = CC.wajib('Pengaduan', p.id, 'Pengaduan'); CC.jagaRT(ctx, a.rt);
  var st = ['Open', 'Diproses', 'Selesai'].indexOf(p.status) > -1 ? p.status : a.status, teks = CC.teks(p.tanggapan, 1000);
  CC.cek(teks.length >= 3 || st !== a.status, 'Tulis tanggapan atau ubah status.');
  var r = CC.json(a.riwayat_tanggapan, []); r.push({ w: CC.waktu(), oleh: ctx.me.nama, status: st, teks: teks });
  var patch = { status: st, riwayat_tanggapan: JSON.stringify(r.slice(-30)), ditangani_oleh: ctx.me.nama };
  if (teks) patch.tanggapan = teks;
  if (st === 'Selesai' && a.status !== 'Selesai') patch.tanggal_selesai = CC.waktu();
  CC.ubah('Pengaduan', a.id, patch, ctx);
  CC.audit(ctx, 'ADUAN_TANGGAPI', 'Pengaduan', a.id, a.status, st + (teks ? ': ' + teks.slice(0, 100) : ''));
  var kk = CC.ambil('Warga', a.id_kk) || {};
  CC.kirimNotif('ADUAN_DITANGGAPI', { nama: a.pelapor, hp: kk.no_wa, email: kk.email }, { judul: a.judul, status: st, tanggapan: teks || '-' }, a.id);
  ctx.pesan = 'Tanggapan terkirim ke pelapor.'; return { id: a.id, status: st };
} });

/* ---------- L6_Dash.js ---------- */
/* =====================================================================
   WargaHub — L6_Dash (logika murni): dashboard per peran, statistik,
   grafik laporan, rekap agregat RW (tanpa data personal). FR-28 s/d FR-30.
   ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};
CC.HARI_PENDEK = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

/** Seri pemasukan iuran vs target. mode: hari (kumulatif dalam 1 bulan) | minggu (8 minggu) | bulan (12 bulan) */
CC.seriKeuangan = function (rt, mode, ref) {
  var kas = CC.saringRT(CC.semua('Kas'), rt).filter(function (k) { return k.jenis === 'Masuk' && String(k.kategori).indexOf('Iuran') === 0; });
  var tagihan = CC.saringRT(CC.semua('Tagihan'), rt), targetBulan = {};
  tagihan.forEach(function (t) { targetBulan[t.periode] = (targetBulan[t.periode] || 0) + CC.num(t.nominal); });
  var now = CC.env.now(), label = [], aktual = [], target = [], trx = [], tanggal = [];
  if (mode === 'bulan') {
    var th = /^\d{4}/.test(ref || '') ? +String(ref).slice(0, 4) : now.getFullYear();
    for (var m = 1; m <= 12; m++) {
      var pr = th + '-' + CC.pad(m), isi = kas.filter(function (k) { return String(k.tanggal).slice(0, 7) === pr; });
      label.push(CC.BULAN[m - 1].slice(0, 3)); tanggal.push(pr);
      aktual.push(isi.reduce(function (a, k) { return a + CC.num(k.nominal); }, 0)); trx.push(isi.length); target.push(targetBulan[pr] || 0);
    }
  } else if (mode === 'minggu') {
    var akhir = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    for (var w = 7; w >= 0; w--) {
      var b = new Date(akhir); b.setDate(b.getDate() - w * 7 - 6); var e = new Date(akhir); e.setDate(e.getDate() - w * 7);
      var bs = CC.tgl(b), es = CC.tgl(e), isiW = kas.filter(function (k) { return k.tanggal >= bs && k.tanggal <= es; });
      label.push(b.getDate() + '/' + (b.getMonth() + 1)); tanggal.push(bs);
      aktual.push(isiW.reduce(function (a, k) { return a + CC.num(k.nominal); }, 0)); trx.push(isiW.length);
      target.push(Math.round((targetBulan[CC.periodeIni(e)] || 0) / 4.345));
    }
  } else {
    var per = /^\d{4}-\d{2}$/.test(ref || '') ? ref : CC.periodeIni(), y = +per.slice(0, 4), mo = +per.slice(5, 7), hari = new Date(y, mo, 0).getDate();
    var tb = targetBulan[per] || 0, kum = 0, batas = per === CC.periodeIni() ? now.getDate() : hari;
    for (var d = 1; d <= hari; d++) {
      var ds = per + '-' + CC.pad(d), isiD = kas.filter(function (k) { return k.tanggal === ds; });
      kum += isiD.reduce(function (a, k) { return a + CC.num(k.nominal); }, 0);
      label.push(CC.pad(d) + ' ' + CC.HARI_PENDEK[new Date(y, mo - 1, d).getDay()]); tanggal.push(ds);
      aktual.push(d <= batas ? kum : null); trx.push(isiD.length); target.push(Math.round(tb * d / hari));
    }
  }
  var totA = mode === 'hari' ? (aktual.filter(function (x) { return x !== null; }).slice(-1)[0] || 0) : aktual.reduce(function (a, b) { return a + (b || 0); }, 0);
  var totT = mode === 'hari' ? target[target.length - 1] : target.reduce(function (a, b) { return a + b; }, 0);
  return { mode: mode || 'hari', label: label, tanggal: tanggal, aktual: aktual, target: target, transaksi: trx, total: totA, totalTarget: totT,
    persen: totT ? Math.round(totA / totT * 100) : 0 };
};

CC.kpiRT = function (rt) {
  var per = CC.periodeIni(), kk = CC.saringRT(CC.semua('Warga'), rt), aktif = kk.filter(function (w) { return w.status_aktif === 'Aktif'; });
  var tgh = CC.saringRT(CC.semua('Tagihan'), rt), tBulan = tgh.filter(function (t) { return t.periode === per; });
  var lunasBulan = tBulan.filter(function (t) { return t.status_bayar === 'Lunas'; }).length, tunggak = {};
  tgh.forEach(function (t) { if (t.periode < per && t.status_bayar !== 'Lunas') tunggak[t.id_kk] = (tunggak[t.id_kk] || 0) + CC.num(t.nominal) - CC.num(t.jumlah_dibayar); });
  var surat = CC.saringRT(CC.semua('Surat'), rt), aduan = CC.saringRT(CC.env.db.all('Pengaduan'), rt), lap = CC.laporanKas(rt, per);
  var selesai = aduan.filter(function (a) { return a.status === 'Selesai' && a.tanggal_selesai; });
  return { kkTotal: kk.length, kkAktif: aktif.length, kkTerverifikasi: aktif.filter(function (w) { return w.status_verifikasi === 'Terverifikasi'; }).length,
    warga: CC.semua('Anggota_KK').filter(function (a) { return a.status === 'aktif' && (!rt || a.rt === rt); }).length,
    iuranPersen: tBulan.length ? Math.round(lunasBulan / tBulan.length * 100) : 0, tunggakanKK: Object.keys(tunggak).length,
    tunggakanNominal: Object.keys(tunggak).reduce(function (a, k) { return a + tunggak[k]; }, 0),
    saldo: lap.saldoAkhir, pemasukanBulan: lap.pemasukan, pengeluaranBulan: lap.pengeluaran,
    suratBulan: surat.filter(function (s) { return String(s.tanggal_pengajuan).slice(0, 7) === per; }).length,
    suratSelesaiBulan: surat.filter(function (s) { return s.status === 'Selesai' && String(s.tanggal_setuju).slice(0, 7) === per; }).length,
    suratAktif: surat.filter(function (s) { return ['Diajukan', 'Diproses', 'Disetujui'].indexOf(s.status) > -1; }).length,
    aduanOpen: aduan.filter(function (a) { return a.status !== 'Selesai'; }).length,
    rataSelesaiHari: selesai.length ? Math.round(selesai.reduce(function (a, x) { return a + (CC.keDate(x.tanggal_selesai) - CC.keDate(x.created_at)) / 864e5; }, 0) / selesai.length * 10) / 10 : 0 };
};

CC.aksi('dash.data', { roles: CC.SEMUA, fn: function (ctx, p) {
  var me = ctx.me, out = { peran: me.role, hariIni: CC.tgl() };
  var info = CC.A['info.list'].fn(ctx, { per: 4 }).rows, agenda = CC.A['agenda.list'].fn(ctx, { mendatang: true, batas: 3 });
  out.pengumuman = info; out.agenda = agenda;
  if (me.role === 'WARGA') {
    var per = CC.periodeIni(), tg = CC.semua('Tagihan').filter(function (t) { return t.id_kk === me.id_kk; });
    var bulanIni = tg.filter(function (t) { return t.periode === per; }), belum = tg.filter(function (t) { return t.status_bayar !== 'Lunas'; });
    out.tagihan = { periode: CC.namaPeriode(per), item: bulanIni.map(function (t) { return t.nama_jenis; }).join(' & ') || 'Belum ada tagihan',
      nominal: bulanIni.reduce(function (a, t) { return a + CC.num(t.nominal) - CC.num(t.jumlah_dibayar); }, 0),
      status: !bulanIni.length ? 'Kosong' : bulanIni.every(function (t) { return t.status_bayar === 'Lunas'; }) ? 'Lunas' : bulanIni.some(function (t) { return t.status_bukti === 'Menunggu'; }) ? 'Menunggu' : 'Belum',
      totalTunggakan: belum.filter(function (t) { return t.periode < per; }).reduce(function (a, t) { return a + CC.num(t.nominal) - CC.num(t.jumlah_dibayar); }, 0),
      jatuhTempo: '10 ' + CC.BULAN[CC.env.now().getMonth()].slice(0, 3) };
    var s = CC.urut(CC.semua('Surat').filter(function (x) { return x.id_kk === me.id_kk; }), 'tanggal_pengajuan', true)[0];
    out.suratTerakhir = s ? CC.ringkasSurat(s) : null;
    out.kas = CC.laporanKas(me.rt, CC.periodeIni());
    out.aduan = CC.env.db.all('Pengaduan').filter(function (a) { return a.id_kk === me.id_kk && a.status !== 'Selesai'; }).length;
    return out;
  }
  if (me.role === 'PENGURUS_RW' || (me.role === 'SUPER_ADMIN' && !p.rt)) {
    var rts = CC.daftarRT(), per2 = CC.periodeIni();
    out.perRT = rts.map(function (rt) { var k = CC.kpiRT(rt); k.rt = rt; return k; });
    out.total = CC.kpiRT('');
    out.seri = CC.seriKeuangan('', p.mode || 'bulan', p.ref);
    out.surat = rts.map(function (rt) { return CC.saringRT(CC.semua('Surat'), rt).filter(function (s) { return s.status === 'Selesai' && String(s.tanggal_setuju).slice(0, 7) === per2; }).length; });
    if (me.role === 'SUPER_ADMIN') {
      out.sistem = { pengguna: CC.env.db.all('Pengguna').length, penggunaMenunggu: CC.env.db.all('Pengguna').filter(function (u) { return u.status_aktif === 'Menunggu'; }).length,
        jenisSurat: CC.env.db.all('Jenis_Surat').length, antreanNotif: CC.env.db.all('AntrianNotif').filter(function (a) { return a.Status === 'Antri'; }).length,
        antreanDok: CC.env.db.all('Antrian_Dok').filter(function (a) { return a.status === 'Antri' || a.status === 'Gagal'; }).length,
        aiAktif: CC.env.db.all('Pengaturan_AI').filter(function (a) { return a.Status_Aktif === 'Aktif'; }).length,
        auditTerakhir: CC.urut(CC.env.db.all('Audit_Log'), 'timestamp', true).slice(0, 6) };
    }
    return out;
  }
  var rt = me.role === 'SUPER_ADMIN' ? CC.rtNorm(p.rt) : me.rt, kpi = CC.kpiRT(rt);
  out.kpi = kpi;
  out.seri = CC.seriKeuangan(rt, p.mode || 'hari', p.ref);
  var surat = CC.saringRT(CC.semua('Surat'), rt);
  out.suratBerjalan = CC.urut(surat.filter(function (s) { return ['Diajukan', 'Diproses', 'Disetujui'].indexOf(s.status) > -1; }), 'tanggal_pengajuan').slice(0, 8).map(CC.ringkasSurat);
  out.suratBaru = CC.urut(surat.filter(function (s) { return s.status === 'Diajukan'; }), 'tanggal_pengajuan', true).slice(0, 4).map(CC.ringkasSurat);
  var kkMap = {}; CC.saringRT(CC.semua('Warga'), rt).forEach(function (w) { kkMap[w.id] = w; });
  out.aduanTerbuka = CC.saringRT(CC.env.db.all('Pengaduan'), rt).filter(function (a) { return a.status !== 'Selesai'; })
    .sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; }).slice(0, 4).map(function (a) { return CC.ringkasAduan(ctx, a, kkMap[a.id_kk]); });
  out.verifikasi = Object.keys(kkMap).map(function (k) { return kkMap[k]; }).filter(function (w) { return w.status_verifikasi === 'Menunggu'; }).slice(0, 5)
    .map(function (w) { return CC.ringkasKK(w); });
  if (me.role === 'BENDAHARA' || me.role === 'SUPER_ADMIN') {
    out.buktiMenunggu = CC.saringRT(CC.semua('Tagihan'), rt).filter(function (t) { return t.status_bukti === 'Menunggu'; }).slice(0, 6).map(function (t) { return CC.ringkasTagihan(t, kkMap[t.id_kk]); });
    var per3 = CC.periodeIni(), tung = {};
    CC.saringRT(CC.semua('Tagihan'), rt).forEach(function (t) { if (t.periode < per3 && t.status_bayar !== 'Lunas') { var o = tung[t.id_kk] = tung[t.id_kk] || { n: 0, bulan: {} }; o.n += CC.num(t.nominal) - CC.num(t.jumlah_dibayar); o.bulan[t.periode] = 1; } });
    out.tunggakan = Object.keys(tung).map(function (id) { var w = kkMap[id] || {}; return { id: id, kepala_keluarga: w.kepala_keluarga, blok_nomor: w.blok_nomor, nominal: tung[id].n, bulan: Object.keys(tung[id].bulan).length }; })
      .sort(function (a, b) { return b.nominal - a.nominal; }).slice(0, 8);
  }
  return out;
} });

/** Grafik laporan (7.6): komposisi kas (donat), surat per jenis (batang), pengaduan per kategori×status (bertumpuk) */
CC.aksi('dash.grafik', { roles: CC.SEMUA.filter(function (r) { return r !== 'WARGA'; }), fn: function (ctx, p) {
  var rt = CC.lingkupRT(ctx, p), bulan = /^\d{4}-\d{2}$/.test(p.bulan || '') ? p.bulan : CC.periodeIni(), th = bulan.slice(0, 4);
  var lap = CC.laporanKas(rt, bulan), sj = {}, ad = {};
  CC.saringRT(CC.semua('Surat'), rt).forEach(function (s) { if (String(s.tanggal_pengajuan).slice(0, 4) === th) sj[s.jenis_surat] = (sj[s.jenis_surat] || 0) + 1; });
  CC.saringRT(CC.env.db.all('Pengaduan'), rt).forEach(function (a) { var o = ad[a.kategori] = ad[a.kategori] || { Open: 0, Diproses: 0, Selesai: 0 }; o[a.status] = (o[a.status] || 0) + 1; });
  return { bulan: bulan, kas: lap, suratPerJenis: Object.keys(sj).map(function (k) { return { label: k.replace(/^Surat (Pengantar |Keterangan )?/, ''), nilai: sj[k] }; }).sort(function (a, b) { return b.nilai - a.nilai; }),
    aduan: CC.KATEGORI_ADUAN.map(function (k) { var o = ad[k] || { Open: 0, Diproses: 0, Selesai: 0 }; return { label: k, Open: o.Open, Diproses: o.Diproses, Selesai: o.Selesai }; }) };
} });

/* ---------- L7_Notif.js ---------- */
/* =====================================================================
   WargaHub — L7_Notif (logika murni): antrean notifikasi WA/Email,
   matriks event, blast per batch, CRM Kontak (gas-notifikasi-wa-crm).
   Pengiriman sesungguhnya (Fonnte/Gmail) dikerjakan adaptor: CC.env.prosesAntrianNotif()
   ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};
CC.R_WA = ['KETUA_RT', 'SEKRETARIS', 'SUPER_ADMIN'];

CC.waAktif = function () { return CC.setelan('NOTIF_WA_AKTIF') === 'YA' && CC.env.punyaTokenWA(); };
CC.emailAktif = function () { return CC.setelan('NOTIF_EMAIL_AKTIF') === 'YA'; };
CC.matriksNotif = function () {
  var simpan = CC.json(CC.setelan('NOTIF_MATRIKS', ''), {}) || {}, out = {};
  Object.keys(CC.NOTIF_EVENTS).forEach(function (k) {
    var d = CC.NOTIF_EVENTS[k], s = simpan[k] || {};
    out[k] = { kode: k, label: d.label, wa: s.wa !== undefined ? !!s.wa : d.wa, email: s.email !== undefined ? !!s.email : d.email,
      subjek: s.subjek || d.subjek, pesan: s.pesan || d.pesan, subjekDefault: d.subjek, pesanDefault: d.pesan };
  });
  return out;
};
CC.barisAntrian = function (kanal, tujuan, nama, subjek, pesan, event, refId, blastId) {
  return { id: 'ANT-' + CC.env.uuid().slice(0, 12), Kanal: kanal, Tujuan: tujuan, NamaPenerima: nama || '', Subjek: subjek || '', Pesan: pesan, Event: event || '',
    RefID: refId || '', BlastID: blastId || '', Status: 'Antri', Percobaan: 0, Respon: '', DibuatPada: CC.waktu(), DikirimPada: '' };
};
/** Satu-satunya pintu notifikasi otomatis. Tidak pernah melempar galat ke pemanggil. */
CC.kirimNotif = function (event, penerima, vars, refId) { return CC.kirimNotifBatch(event, [{ penerima: penerima, vars: vars, refId: refId }]); };
CC.kirimNotifBatch = function (event, daftar) {
  try {
    var waOn = CC.waAktif(), emOn = CC.emailAktif();
    if ((!waOn && !emOn) || !daftar || !daftar.length) return 0;
    var m = CC.matriksNotif()[event]; if (!m || (!m.wa && !m.email)) return 0;
    var app = (CC.setelan('APP_URL') || '').replace(/\/+$/, ''), rows = [];
    daftar.forEach(function (d) {
      var p = d.penerima || {}, v = Object.assign({ institusi: CC.institusi(d.vars && d.vars.rt), link: app }, { nama: p.nama || 'Bapak/Ibu' }, d.vars || {});
      if (waOn && m.wa && CC.hpValid(p.hp)) rows.push(CC.barisAntrian('WA', CC.hp62(p.hp), p.nama, '', CC.isiTemplate(m.pesan, v), event, d.refId, ''));
      if (emOn && m.email && CC.emailValid(p.email)) rows.push(CC.barisAntrian('EMAIL', String(p.email).trim(), p.nama, CC.isiTemplate(m.subjek, v), CC.isiTemplate(m.pesan, v), event, d.refId, ''));
    });
    if (!rows.length) return 0;
    CC.env.db.insert('AntrianNotif', rows);
    if (CC.env.nq) CC.env.nq(rows.length);
    return rows.length;
  } catch (e) { if (CC.env.log) CC.env.log('kirimNotif (tidak fatal): ' + e.message); return 0; }
};

/* ------------------------------ konfigurasi ------------------------------ */
CC.aksi('notif.config', { roles: ['SUPER_ADMIN'], fn: function () {
  return { waAktif: CC.setelan('NOTIF_WA_AKTIF') === 'YA', emailAktif: CC.emailAktif(), token: CC.env.tokenWASamar(), tokenAda: CC.env.punyaTokenWA(),
    batchDefault: CC.num(CC.setelan('WA_BATCH_DEFAULT'), 20), jeda: CC.setelan('WA_JEDA_DETIK'), deteksiOtomatis: CC.setelan('WA_DETEKSI_OTOMATIS') === 'YA',
    namaPengirim: CC.setelan('EMAIL_NAMA_PENGIRIM'), appUrl: CC.setelan('APP_URL'), sisaEmail: CC.env.sisaKuotaEmail(), trigger: CC.env.statusTrigger(),
    matriks: CC.matriksNotif() };
} });
CC.aksi('notif.configSave', { roles: ['SUPER_ADMIN'], tulis: true, fn: function (ctx, p) {
  if (p.token !== undefined && p.token !== '') CC.env.simpanTokenWA(p.token === '__HAPUS__' ? '' : String(p.token).trim());
  CC.cek(!p.waAktif || CC.env.punyaTokenWA(), 'Isi token Fonnte dulu sebelum mengaktifkan WhatsApp.');
  CC.cek([10, 20, 50].indexOf(CC.num(p.batchDefault, 20)) > -1, 'Ukuran batch harus 10, 20, atau 50.');
  CC.cek(/^\d{1,3}(-\d{1,3})?$/.test(String(p.jeda || '5')), 'Format jeda: angka (5) atau rentang (3-8).');
  var simpan = {}, def = CC.NOTIF_EVENTS;
  Object.keys(p.matriks || {}).forEach(function (k) {
    if (!def[k]) return; var m = p.matriks[k], o = {};
    if (!!m.wa !== def[k].wa) o.wa = !!m.wa; if (!!m.email !== def[k].email) o.email = !!m.email;
    if (m.pesan && m.pesan !== def[k].pesan) o.pesan = CC.teks(m.pesan, 2000); if (m.subjek && m.subjek !== def[k].subjek) o.subjek = CC.teks(m.subjek, 150);
    if (Object.keys(o).length) simpan[k] = o;
  });
  var set = { NOTIF_WA_AKTIF: p.waAktif ? 'YA' : 'TIDAK', NOTIF_EMAIL_AKTIF: p.emailAktif ? 'YA' : 'TIDAK', WA_BATCH_DEFAULT: String(CC.num(p.batchDefault, 20)),
    WA_JEDA_DETIK: String(p.jeda || '5'), WA_DETEKSI_OTOMATIS: p.deteksiOtomatis ? 'YA' : 'TIDAK', EMAIL_NAMA_PENGIRIM: CC.teks(p.namaPengirim, 60) || 'WargaHub',
    APP_URL: CC.teks(p.appUrl, 200), NOTIF_MATRIKS: JSON.stringify(simpan) };
  Object.keys(set).forEach(function (k) { if (CC.env.db.get('Pengaturan', k)) CC.env.db.update('Pengaturan', k, { nilai: set[k] }); else CC.env.db.insert('Pengaturan', [{ id: k, nilai: set[k], keterangan: '' }]); });
  if (p.waAktif || p.emailAktif) CC.env.pasangTrigger();
  CC.audit(ctx, 'NOTIF_CONFIG', 'Notifikasi', '', '', 'WA ' + set.NOTIF_WA_AKTIF + ' · Email ' + set.NOTIF_EMAIL_AKTIF);
  ctx.pesan = 'Konfigurasi notifikasi tersimpan.'; return { ok: true };
} });
CC.aksi('wa.device', { roles: ['SUPER_ADMIN'], fn: function () { return CC.env.waDevice(); } });
CC.aksi('wa.test', { roles: ['SUPER_ADMIN'], fn: function (ctx, p) { CC.cek(CC.hpValid(p.nomor), 'Nomor tidak valid.'); return CC.env.waKirimLangsung(CC.hp62(p.nomor), 'Tes WargaHub ✅ Notifikasi WhatsApp tersambung.'); } });
CC.aksi('email.test', { roles: ['SUPER_ADMIN'], fn: function (ctx, p) { CC.cek(CC.emailValid(p.email), 'Email tidak valid.'); return CC.env.emailKirimLangsung(p.email, 'Tes WargaHub', 'Notifikasi email WargaHub tersambung ✅'); } });

/* ------------------------------ antrean ------------------------------ */
CC.aksi('notif.kuras', { roles: CC.SEMUA, fn: function () { return CC.env.prosesAntrianNotif({ paksa: true }); } });
CC.aksi('notif.processNow', { roles: CC.R_WA, fn: function () { return CC.env.prosesAntrianNotif({ paksa: true }); } });
CC.aksi('notif.queue', { roles: CC.R_WA, fn: function (ctx, p) {
  var rows = CC.env.db.all('AntrianNotif').slice(-3000), ringkas = { Antri: 0, Terkirim: 0, Gagal: 0, Batal: 0 };
  rows.forEach(function (r) { ringkas[r.Status] = (ringkas[r.Status] || 0) + 1; });
  if (p.status) rows = rows.filter(function (r) { return r.Status === p.status; });
  if (p.kanal) rows = rows.filter(function (r) { return r.Kanal === p.kanal; });
  if (p.blastId) rows = rows.filter(function (r) { return r.BlastID === p.blastId; });
  return { ringkas: ringkas, rows: rows.slice(-300).reverse().map(function (r) { return { id: r.id, Kanal: r.Kanal, Tujuan: r.Tujuan, NamaPenerima: r.NamaPenerima, Event: r.Event || (r.BlastID ? 'Blast' : ''),
    Pesan: String(r.Pesan).slice(0, 140), Status: r.Status, Respon: r.Respon, DibuatPada: r.DibuatPada, DikirimPada: r.DikirimPada }; }) };
} });
CC.aksi('notif.retry', { roles: ['SUPER_ADMIN'], tulis: true, fn: function (ctx) {
  var n = 0; CC.env.db.all('AntrianNotif').forEach(function (r) { if (r.Status === 'Gagal') { CC.env.db.update('AntrianNotif', r.id, { Status: 'Antri', Percobaan: 0 }); n++; } });
  if (CC.env.nq) CC.env.nq(n); CC.audit(ctx, 'NOTIF_RETRY', 'Notifikasi', '', '', n + ' pesan'); ctx.pesan = n + ' pesan gagal diantrekan ulang.'; return { n: n };
} });

/* ------------------------------ blast WA ------------------------------ */
CC.kontakLingkup = function (ctx) {
  var rows = CC.env.db.all('CRM_Kontak').filter(function (k) { return String(k.Tag).indexOf('merged→') < 0; });
  return ctx.me.role === 'SUPER_ADMIN' ? rows : CC.saringRT(rows, ctx.me.rt);
};
CC.aksi('wa.audience', { roles: CC.R_WA, fn: function (ctx, p) {
  var rows, lihat = {}, r = { total: 0, valid: 0, tidakValid: 0, ganda: 0, terdaftarWA: 0, tidakTerdaftarWA: 0, optOut: 0 };
  if (p.sumber === 'manual') {
    rows = String(p.teks || '').split(/\n/).map(function (l) { var x = l.split('|'); return { id: '', nama: CC.teks(x[1] || '', 80), hp: CC.hp08(x[0]), statusWA: '', optOut: false }; }).filter(function (x) { return x.hp; });
  } else {
    rows = CC.kontakLingkup(ctx);
    if (p.segmen) rows = rows.filter(function (k) { return k.Segmen === p.segmen; });
    if (p.rt) rows = rows.filter(function (k) { return k.rt === CC.rtNorm(p.rt); });
    if (p.tag) rows = rows.filter(function (k) { return (',' + k.Tag + ',').indexOf(',' + p.tag + ',') > -1; });
    if (p.ids && p.ids.length) { var s = {}; p.ids.forEach(function (i) { s[i] = 1; }); rows = rows.filter(function (k) { return s[k.id]; }); }
    if (p.tunggakan) {
      var per = CC.periodeIni(), t = {}; CC.semua('Tagihan').forEach(function (x) { if (x.periode < per && x.status_bayar !== 'Lunas') t[x.id_kk] = 1; });
      rows = rows.filter(function (k) { return k.Sumber === 'kk' && t[k.RefID]; });
    }
    rows = rows.map(function (k) { return { id: k.id, nama: k.Nama, hp: CC.hp08(k.NoWA), statusWA: k.StatusWA, optOut: k.OptOut === 'YA', rt: k.rt, segmen: k.Segmen }; });
  }
  rows.forEach(function (x) {
    r.total++; x.valid = CC.hpValid(x.hp); x.ganda = !!lihat[x.hp]; lihat[x.hp] = 1;
    if (!x.valid) r.tidakValid++; else if (x.ganda) r.ganda++; else r.valid++;
    if (x.optOut) r.optOut++; if (x.statusWA === 'Terdaftar') r.terdaftarWA++; if (x.statusWA === 'Tidak Terdaftar') r.tidakTerdaftarWA++;
  });
  return { rows: rows.slice(0, 5000), ringkas: r };
} });
CC.aksi('wa.blastCreate', { roles: CC.R_WA, tulis: true, fn: function (ctx, p) {
  var ukuran = CC.num(p.ukuranBatch, 20); CC.cek([10, 20, 50].indexOf(ukuran) > -1, 'Ukuran batch harus 10, 20, atau 50.');
  CC.cek(CC.env.punyaTokenWA(), 'Token Fonnte belum diisi (menu Konfigurasi).');
  var pesan = CC.teks(p.pesan, 3000); CC.cek(pesan.length >= 5, 'Tulis isi pesan.');
  var jeda = String(p.jeda || CC.setelan('WA_JEDA_DETIK')); CC.cek(/^\d{1,3}(-\d{1,3})?$/.test(jeda), 'Format jeda tidak valid.');
  var opt = {}; CC.env.db.all('CRM_Kontak').forEach(function (k) { if (k.OptOut === 'YA') opt[CC.hp08(k.NoWA)] = 1; });
  var lihat = {}, list = (p.penerima || []).filter(function (x) { var h = CC.hp08(x.hp); if (!CC.hpValid(h) || lihat[h] || opt[h]) return false; lihat[h] = 1; return true; });
  CC.cek(list.length, 'Tidak ada penerima yang valid.'); CC.cek(list.length <= 5000, 'Maksimal 5.000 penerima per blast.');
  var id = CC.idBaru('BLW'), inst = CC.institusi(ctx.me.rt);
  CC.env.db.insert('AntrianNotif', list.map(function (x) { return CC.barisAntrian('WA', CC.hp62(x.hp), x.nama, '', CC.isiTemplate(pesan, Object.assign({ nama: x.nama || 'Bapak/Ibu', institusi: inst }, x.vars || {})), '', x.id || '', id); }));
  CC.env.db.insert('BlastWA', [{ id: id, Judul: CC.teks(p.judul, 100) || 'Blast ' + CC.tgl(), Pesan: pesan, Sasaran: CC.teks(p.sasaran, 100), Total: list.length, Terkirim: 0, Gagal: 0,
    UkuranBatch: ukuran, JedaDetik: jeda, Status: 'Berjalan', DibuatOleh: ctx.me.nama, Tanggal: CC.waktu(), SelesaiPada: '' }]);
  if (CC.env.nq) CC.env.nq(list.length);
  CC.audit(ctx, 'BLAST_BUAT', 'Notifikasi', id, '', list.length + ' penerima');
  ctx.pesan = 'Blast dibuat: ' + list.length + ' penerima, ' + Math.ceil(list.length / ukuran) + ' batch.';
  return { id: id, total: list.length };
} });
CC.aksi('wa.blastList', { roles: CC.R_WA, fn: function () {
  return CC.env.db.all('BlastWA').slice(-100).reverse().map(function (b) {
    var tot = CC.num(b.Total), sel = CC.num(b.Terkirim) + CC.num(b.Gagal);
    return { id: b.id, Judul: b.Judul, Sasaran: b.Sasaran, Total: tot, Terkirim: CC.num(b.Terkirim), Gagal: CC.num(b.Gagal), UkuranBatch: b.UkuranBatch, JedaDetik: b.JedaDetik,
      Status: b.Status, Tanggal: b.Tanggal, persen: tot ? Math.round(sel / tot * 100) : 0, sisa: Math.max(0, tot - sel) };
  });
} });
CC.aksi('wa.blastProcess', { roles: CC.R_WA, fn: function (ctx, p) { CC.env.prosesAntrianNotif({ paksa: true, blastId: p.blastId, hanyaBlast: true }); return CC.A['wa.blastList'].fn(ctx, {}).filter(function (b) { return b.id === p.blastId; })[0]; } });
CC.aksi('wa.blastStop', { roles: CC.R_WA, tulis: true, fn: function (ctx, p) {
  var n = 0; CC.env.db.all('AntrianNotif').forEach(function (r) { if (r.BlastID === p.blastId && r.Status === 'Antri') { CC.env.db.update('AntrianNotif', r.id, { Status: 'Batal' }); n++; } });
  CC.env.db.update('BlastWA', p.blastId, { Status: 'Dihentikan', SelesaiPada: CC.waktu() });
  CC.audit(ctx, 'BLAST_STOP', 'Notifikasi', p.blastId, '', n + ' dibatalkan'); ctx.pesan = 'Blast dihentikan, ' + n + ' pesan dibatalkan.'; return { n: n };
} });
CC.aksi('wa.validate', { roles: CC.R_WA, fn: function (ctx, p) {
  var nomor = (p.nomor || []).map(CC.hp08).filter(CC.hpValid).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, 50);
  CC.cek(nomor.length, 'Tidak ada nomor valid untuk dicek.');
  var peta = CC.env.waValidate(nomor);           // { '08…': 'Terdaftar' | 'Tidak Terdaftar' }
  CC.env.lock(function () {
    var w = CC.waktu();
    CC.env.db.all('CRM_Kontak').forEach(function (k) { var s = peta[CC.hp08(k.NoWA)]; if (s) CC.env.db.update('CRM_Kontak', k.id, { StatusWA: s, CekWAAt: w }); });
    CC.env.db.all('Warga').forEach(function (k) { var s = peta[CC.hp08(k.no_wa)]; if (s) CC.env.db.update('Warga', k.id, { StatusWA: s, CekWAAt: w }); });
  });
  return { hasil: peta, dicek: nomor.length };
} });

/* ------------------------------ CRM Kontak ------------------------------ */
CC.crmSync = function (ctx) {
  var lama = CC.env.db.all('CRM_Kontak'), idx = {}, baru = [], ubah = 0, now = CC.waktu();
  lama.forEach(function (k) { idx[k.Sumber + ':' + k.RefID] = k; });
  Object.keys(CC.SUMBER_KONTAK).forEach(function (kode) {
    var s = CC.SUMBER_KONTAK[kode];
    CC.env.db.all(s.tabel).filter(function (r) { return r.hapus !== '1' && (!s.filter || s.filter(r)); }).forEach(function (r) {
      var nama = r[s.nama], hp = CC.hp08(r[s.hp]), email = String(r[s.email] || '').trim().toLowerCase();
      if (!nama && !hp && !email) return;
      var info = {}; (s.info || []).forEach(function (f) { info[f] = r[f]; });
      var data = { Nama: nama, Email: email, NoWA: hp, Segmen: s.segmen, Sumber: kode, RefID: r.id, rt: CC.rtNorm(r.rt), EmailValid: email ? (CC.emailValid(email) ? 'YA' : 'TIDAK') : '',
        Info: JSON.stringify(info), DiperbaruiPada: now };
      var l = idx[kode + ':' + r.id];
      if (!l) { data.id = 'KTK-' + CC.env.uuid().slice(0, 10); data.Tag = ''; data.OptOut = 'TIDAK'; data.Catatan = ''; data.JumlahPesan = 0; data.TerakhirDihubungi = ''; data.StatusWA = r.StatusWA || ''; data.CekWAAt = r.CekWAAt || ''; data.DibuatPada = now; baru.push(data); }
      else if (['Nama', 'Email', 'NoWA', 'Info', 'rt'].some(function (f) { return String(l[f]) !== String(data[f]); })) {
        if (CC.hp08(l.NoWA) !== hp) { data.StatusWA = ''; data.CekWAAt = ''; }
        CC.env.db.update('CRM_Kontak', l.id, data); ubah++;
      }
    });
  });
  if (baru.length) CC.env.db.insert('CRM_Kontak', baru);
  CC.env.cachePut('crm_sync', String(Date.now()), 21600);
  return { ditambah: baru.length, diperbarui: ubah, total: lama.length + baru.length };
};
CC.aksi('crm.sync', { roles: CC.R_WA, tulis: true, fn: function (ctx) { var h = CC.crmSync(ctx); ctx.pesan = 'Sinkron CRM: +' + h.ditambah + ' baru, ' + h.diperbarui + ' diperbarui.'; return h; } });
CC.aksi('crm.list', { roles: CC.R_WA, fn: function (ctx, p) {
  var semua = CC.kontakLingkup(ctx), rows = semua, dup = {};
  semua.forEach(function (k) { var h = CC.hp08(k.NoWA); if (h) dup[h] = (dup[h] || 0) + 1; });
  var q = String(p.cari || '').toLowerCase();
  if (q) rows = rows.filter(function (k) { return (k.Nama + ' ' + k.Email + ' ' + k.NoWA).toLowerCase().indexOf(q) > -1; });
  if (p.segmen) rows = rows.filter(function (k) { return k.Segmen === p.segmen; });
  if (p.statusWA) rows = rows.filter(function (k) { return (k.StatusWA || 'Belum') === p.statusWA; });
  if (p.optOut) rows = rows.filter(function (k) { return k.OptOut === 'YA'; });
  if (p.tag) rows = rows.filter(function (k) { return (',' + k.Tag + ',').indexOf(',' + p.tag + ',') > -1; });
  if (p.masalah) rows = rows.filter(function (k) { return !CC.hpValid(k.NoWA) || dup[CC.hp08(k.NoWA)] > 1 || k.EmailValid === 'TIDAK'; });
  var st = { total: semua.length, waValid: 0, terdaftarWA: 0, emailValid: 0, belumCek: 0, optOut: 0, duplikat: 0, segmen: {} };
  semua.forEach(function (k) {
    if (CC.hpValid(k.NoWA)) st.waValid++; if (k.StatusWA === 'Terdaftar') st.terdaftarWA++; if (k.EmailValid === 'YA') st.emailValid++;
    if (!k.StatusWA && CC.hpValid(k.NoWA)) st.belumCek++; if (k.OptOut === 'YA') st.optOut++; if (dup[CC.hp08(k.NoWA)] > 1) st.duplikat++;
    st.segmen[k.Segmen] = (st.segmen[k.Segmen] || 0) + 1;
  });
  var h = CC.halaman(CC.urut(rows, 'Nama').map(function (k) {
    return { id: k.id, Nama: k.Nama, Email: k.Email, NoWA: CC.hp08(k.NoWA), Segmen: k.Segmen, Tag: k.Tag, StatusWA: k.StatusWA, EmailValid: k.EmailValid, OptOut: k.OptOut === 'YA',
      JumlahPesan: CC.num(k.JumlahPesan), TerakhirDihubungi: k.TerakhirDihubungi, rt: k.rt, Catatan: k.Catatan, duplikat: dup[CC.hp08(k.NoWA)] > 1, Info: CC.json(k.Info, {}) };
  }), p, 50);
  h.stats = st; h.syncTerakhir = CC.num(CC.env.cacheGet('crm_sync'), 0); return h;
} });
CC.aksi('crm.detail', { roles: CC.R_WA, fn: function (ctx, p) {
  var k = CC.wajib('CRM_Kontak', p.id, 'Kontak'); CC.jagaRT(ctx, k.rt || ctx.me.rt);
  var hp = CC.hp62(k.NoWA), em = String(k.Email || '').toLowerCase();
  var pesan = CC.env.db.all('AntrianNotif').filter(function (r) { return (hp && r.Tujuan === hp) || (em && String(r.Tujuan).toLowerCase() === em); }).slice(-50)
    .map(function (r) { return { w: r.DikirimPada || r.DibuatPada, kanal: r.Kanal, ringkas: (r.Event || 'Blast') + ': ' + String(r.Pesan).slice(0, 80), status: r.Status }; });
  var inter = CC.env.db.all('CRM_Interaksi').filter(function (i) { return i.KontakID === k.id; }).map(function (i) { return { w: i.Tanggal, kanal: i.Kanal, ringkas: i.Ringkasan, status: i.Oleh }; });
  return { kontak: k, timeline: pesan.concat(inter).sort(function (a, b) { return a.w < b.w ? 1 : -1; }) };
} });
CC.aksi('crm.save', { roles: CC.R_WA, tulis: true, fn: function (ctx, p) {
  var k = CC.wajib('CRM_Kontak', p.id, 'Kontak'); CC.jagaRT(ctx, k.rt || ctx.me.rt);
  var patch = { Tag: CC.teks(p.Tag, 200), Catatan: CC.teks(p.Catatan, 1000), OptOut: p.OptOut ? 'YA' : 'TIDAK', DiperbaruiPada: CC.waktu() };
  CC.env.db.update('CRM_Kontak', k.id, patch); CC.audit(ctx, 'CRM_SIMPAN', 'CRM', k.id, '', 'Tag ' + patch.Tag + ' · OptOut ' + patch.OptOut);
  ctx.pesan = 'Kontak disimpan.'; return { id: k.id };
} });
CC.aksi('crm.bulk', { roles: CC.R_WA, tulis: true, fn: function (ctx, p) {
  var ids = (p.ids || []).slice(0, 2000), n = 0, tag = CC.teks(p.nilai, 40).replace(/,/g, '');
  ids.forEach(function (id) {
    var k = CC.ambil('CRM_Kontak', id); if (!k || (ctx.me.role !== 'SUPER_ADMIN' && k.rt !== ctx.me.rt)) return;
    var tags = String(k.Tag || '').split(',').filter(Boolean), patch = {};
    if (p.aksi === 'tag' && tag && tags.indexOf(tag) < 0) patch.Tag = tags.concat(tag).join(',');
    if (p.aksi === 'untag') patch.Tag = tags.filter(function (t) { return t !== tag; }).join(',');
    if (p.aksi === 'optout') patch.OptOut = 'YA'; if (p.aksi === 'optin') patch.OptOut = 'TIDAK';
    if (Object.keys(patch).length) { CC.env.db.update('CRM_Kontak', id, patch); n++; }
  });
  CC.audit(ctx, 'CRM_BULK', 'CRM', '', '', p.aksi + ' ' + n + ' kontak'); ctx.pesan = n + ' kontak diperbarui.'; return { n: n };
} });
CC.aksi('crm.interaksi', { roles: CC.R_WA, tulis: true, fn: function (ctx, p) {
  var k = CC.wajib('CRM_Kontak', p.kontakId, 'Kontak'); CC.cek(CC.teks(p.ringkasan).length >= 3, 'Tulis ringkasan interaksi.');
  CC.env.db.insert('CRM_Interaksi', [{ id: 'INT-' + CC.env.uuid().slice(0, 10), KontakID: k.id, Kanal: CC.teks(p.kanal, 30) || 'Catatan', Arah: 'Keluar', Ringkasan: CC.teks(p.ringkasan, 500),
    RefID: '', Oleh: ctx.me.nama, Tanggal: CC.waktu() }]);
  CC.env.db.update('CRM_Kontak', k.id, { TerakhirDihubungi: CC.waktu() }); ctx.pesan = 'Interaksi dicatat.'; return { ok: true };
} });
/** dipanggil prosesor antrean adaptor setelah kirim */
CC.crmCatatKirim = function (tujuanList) {
  var hit = {}; tujuanList.forEach(function (t) { hit[String(t).toLowerCase()] = (hit[String(t).toLowerCase()] || 0) + 1; });
  var w = CC.waktu();
  CC.env.db.all('CRM_Kontak').forEach(function (k) {
    var n = (hit[CC.hp62(k.NoWA)] || 0) + (hit[String(k.Email || '').toLowerCase()] || 0);
    if (n) CC.env.db.update('CRM_Kontak', k.id, { JumlahPesan: CC.num(k.JumlahPesan) + n, TerakhirDihubungi: w });
  });
};

/* ---------- L8_AI.js ---------- */
/* =====================================================================
   WargaHub — L8_AI (logika murni): fitur Asisten AI peringan kerja admin.
   Pemanggilan model lewat CC.env.ai() → server: aiJalankan_ (failover multi-penyedia, setup-ai-api).
   Hasil AI selalu SARAN — pengurus memeriksa sebelum dipakai.
   ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};
CC.R_AI = ['KETUA_RT', 'SEKRETARIS', 'BENDAHARA', 'PENGURUS_RW', 'SUPER_ADMIN'];

CC.aiPanggil = function (prompt, opsi) {
  try { return CC.env.ai(prompt, opsi || {}); }
  catch (e) { throw CC.galat('AI_GAGAL', e.message || 'AI belum tersedia. Isi kunci API di Pengaturan → Penyedia AI.', { percobaan: e.percobaan || [] }); }
};

CC.aksi('ai.status', { roles: CC.R_AI, fn: function () { return { aktif: CC.env.aiAktif() }; } });

/** Draf tanggapan pengaduan yang sopan & konkret */
CC.aksi('ai.draftTanggapan', { roles: ['KETUA_RT', 'SEKRETARIS', 'SUPER_ADMIN'], fn: function (ctx, p) {
  var a = CC.wajib('Pengaduan', p.id, 'Pengaduan'); CC.jagaRT(ctx, a.rt);
  var r = CC.aiPanggil('Anda membantu pengurus RT ' + a.rt + ' di Indonesia membalas pengaduan warga. Tulis tanggapan singkat (2-3 kalimat), sopan, ' +
    'bahasa Indonesia sehari-hari, menyebut langkah tindak lanjut yang realistis dan perkiraan waktu. Jangan menjanjikan hal di luar kewenangan RT.\n' +
    'Kategori: ' + a.kategori + '\nJudul: ' + a.judul + '\nIsi laporan: ' + a.deskripsi + '\nStatus sekarang: ' + a.status +
    '\nBalas HANYA JSON {"tanggapan":"...","statusDisarankan":"Diproses|Selesai"}', { json: true });
  return { tanggapan: String(r.data.tanggapan || ''), statusDisarankan: r.data.statusDisarankan === 'Selesai' ? 'Selesai' : 'Diproses', penyedia: r.penyedia + ' · ' + r.model };
} });

/** Tulis pengumuman rapi dari poin singkat */
CC.aksi('ai.tulisPengumuman', { roles: CC.R_INFO, fn: function (ctx, p) {
  var poin = CC.teks(p.poin, 1500); CC.cek(poin.length >= 8, 'Tulis poin pengumuman dulu (minimal 8 karakter).');
  var r = CC.aiPanggil('Ubah poin berikut menjadi pengumuman warga RT/RW yang jelas, ramah, mudah dipahami lansia, maksimal 120 kata, bahasa Indonesia. ' +
    'Sertakan hari/tanggal/jam/lokasi bila ada di poin; jangan mengarang fakta baru.\nKategori: ' + (p.kategori || 'Info') + '\nPoin: ' + poin +
    '\nBalas HANYA JSON {"judul":"maks 8 kata","isi":"..."}', { json: true });
  return { judul: CC.teks(r.data.judul, 150), isi: CC.teks(r.data.isi, 3000), penyedia: r.penyedia + ' · ' + r.model };
} });

/** Ringkasan kondisi RT dalam 3 poin untuk rapat pengurus */
CC.aksi('ai.ringkasRT', { roles: CC.R_AI, fn: function (ctx, p) {
  var rt = ctx.me.role === 'PENGURUS_RW' || ctx.me.role === 'SUPER_ADMIN' ? CC.rtNorm(p.rt) : ctx.me.rt, k = CC.kpiRT(rt);
  var r = CC.aiPanggil('Data kondisi ' + (rt ? 'RT ' + rt : 'seluruh RW') + ' bulan ' + CC.namaPeriode(CC.periodeIni()) + ' (angka agregat, tanpa data pribadi): ' + JSON.stringify(k) +
    '\nTulis 3 poin ringkas (masing-masing 1 kalimat) untuk rapat pengurus: hal yang baik, hal yang perlu perhatian, dan satu saran tindakan. ' +
    'Gunakan angka dari data. Balas HANYA JSON {"poin":["...","...","..."]}', { json: true });
  return { poin: (r.data.poin || []).slice(0, 5).map(function (x) { return CC.teks(x, 300); }), penyedia: r.penyedia + ' · ' + r.model };
} });

/** Baca foto bukti transfer → saran nominal & tanggal untuk verifikasi bendahara */
CC.aksi('ai.bacaBukti', { roles: CC.R_BENDAHARA, fn: function (ctx, p) {
  var t = CC.wajib('Tagihan', p.id, 'Tagihan'); CC.jagaRT(ctx, t.rt); CC.cek(t.bukti_file_id || t.link_bukti, 'Tagihan ini belum punya bukti bayar.');
  var g = CC.env.ambilBerkas(t.link_bukti || t.bukti_file_id);
  var r = CC.aiPanggil('Ini foto bukti transfer/pembayaran. Baca dan balas HANYA JSON ' +
    '{"nominal":0,"tanggal":"YYYY-MM-DD","bank":"","penerima":"","catatan":"","keyakinan":0.0}. Nominal angka rupiah tanpa titik. Keyakinan 0-1.', { gambar: g.data, mime: g.mime, json: true });
  var d = r.data || {}, nominal = CC.num(d.nominal, 0);
  return { nominal: nominal, tanggal: CC.teks(d.tanggal, 10), bank: CC.teks(d.bank, 40), penerima: CC.teks(d.penerima, 60), catatan: CC.teks(d.catatan, 200),
    keyakinan: CC.num(d.keyakinan, 0), cocok: nominal > 0 && nominal >= CC.num(t.nominal) - CC.num(t.jumlah_dibayar), tagihan: CC.num(t.nominal) - CC.num(t.jumlah_dibayar),
    penyedia: r.penyedia + ' · ' + r.model };
} });

/* ---------- L9_Contoh.js ---------- */
/* =====================================================================
   WargaHub — L9_Contoh (logika murni): data bawaan & data contoh.
   CC.seedBawaan()  → pengaturan, jenis surat, jenis iuran (dipakai setup server & demo)
   CC.dataContoh()  → warga, pengguna, surat, tagihan, kas, info, pengaduan (opsional, untuk mencoba)
   ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};

CC.seedBawaan = function () {
  var db = CC.env.db, w = CC.waktu(), n = 0;
  CC.SETELAN_BAWAAN.forEach(function (s) { if (!db.get('Pengaturan', s[0])) { db.insert('Pengaturan', [{ id: s[0], nilai: s[1], keterangan: s[2] }]); n++; } });
  if (!db.all('Jenis_Surat').length) db.insert('Jenis_Surat', CC.JENIS_SURAT_BAWAAN.map(function (j, i) {
    return { id: 'JS-' + CC.pad(i + 1, 4), kode: j.kode, nama_surat: j.nama_surat, id_template_docs: '', field_dinamis: JSON.stringify(j.field_dinamis), keterangan: '', aktif: 'YA', urutan: i + 1,
      created_at: w, updated_at: w, updated_by: 'setup' };
  }));
  if (!db.all('Jenis_Iuran').length) {
    var rows = [], i = 0;
    CC.daftarRT().forEach(function (rt) {
      [['Iuran Kebersihan', 40000], ['Iuran Keamanan', 60000], ['Iuran Kas RT', 25000]].forEach(function (x) {
        rows.push({ id: 'JI-' + CC.pad(++i, 4), nama: x[0], nominal: x[1], periode: 'bulanan', rt: rt, aktif: 'YA', created_at: w, updated_at: w, updated_by: 'setup' });
      });
    });
    db.insert('Jenis_Iuran', rows);
  }
  return n;
};

/** Data contoh realistis untuk mencoba aplikasi (4 RT). Aman: hanya jalan bila tabel Warga masih kosong. */
CC.dataContoh = function (opsi) {
  opsi = opsi || {};
  var db = CC.env.db;
  if (db.all('Warga').length) return { info: 'Tabel Warga sudah berisi data — data contoh tidak ditambahkan.' };
  var acak = (function (s) { return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; })(42);
  var pilih = function (a) { return a[Math.floor(acak() * a.length)]; };
  var DEPAN_L = ['Budi', 'Agus', 'Hendra', 'Slamet', 'Rizky', 'Darmawan', 'Wahyu', 'Joko', 'Bambang', 'Andi', 'Dedi', 'Eko', 'Fajar', 'Gilang', 'Hadi', 'Imam', 'Kurniawan', 'Lukman', 'Rudi', 'Teguh', 'Yusuf', 'Arif', 'Bayu', 'Dimas'];
  var DEPAN_P = ['Siti', 'Dewi', 'Rina', 'Nurul', 'Yulianti', 'Farida', 'Ratna', 'Sri', 'Lestari', 'Indah', 'Maya', 'Putri', 'Wulan', 'Ayu', 'Fitri', 'Rahayu'];
  var BELAKANG = ['Santoso', 'Pratama', 'Wijaya', 'Riyadi', 'Ramadhan', 'Nugroho', 'Kusuma', 'Hidayat', 'Saputra', 'Setiawan', 'Gunawan', 'Permana', 'Hakim', 'Susanto', 'Firmansyah', 'Kurnia'];
  var KERJA = ['Karyawan Swasta', 'Wiraswasta', 'PNS', 'Guru', 'Pedagang', 'Ibu Rumah Tangga', 'Pelajar', 'Mahasiswa', 'Driver Online', 'Buruh', 'Pensiunan'];
  var JALAN = { '01': 'Jl. Anggrek', '02': 'Jl. Kenanga', '03': 'Jl. Melati', '04': 'Jl. Mawar' };
  var now = CC.env.now(), w = CC.waktu(), kkRows = [], agt = [], usr = [], mut = [], nKK = 0, nA = 0;
  var tglMundur = function (hari, jam) { var d = new Date(now); d.setDate(d.getDate() - hari); if (jam !== undefined) { d.setHours(jam, Math.floor(acak() * 59)); return CC.waktu(d); } return CC.tgl(d); };
  var nik = function (jk, lahir) { var d = CC.keDate(lahir), tgl = d.getDate() + (jk === 'Perempuan' ? 40 : 0); return '320116' + CC.pad(tgl) + CC.pad(d.getMonth() + 1) + String(d.getFullYear()).slice(2) + CC.pad(Math.floor(acak() * 9999), 4); };
  var jumlahKK = opsi.kecil ? { '01': 6, '02': 6, '03': 10, '04': 5 } : { '01': 26, '02': 28, '03': 36, '04': 22 };
  CC.daftarRT().forEach(function (rt) {
    var n = jumlahKK[rt] || 15;
    for (var i = 0; i < n; i++) {
      var id = 'KK-' + CC.pad(++nKK, 4), blok = String.fromCharCode(65 + (i % 4)) + '-' + CC.pad(1 + Math.floor(i / 4) * 2 + (i % 2)), hunian = acak() < 0.72 ? 'tetap' : acak() < 0.6 ? 'kontrak' : 'kost';
      var kepala = (rt === '03' && i === 0) ? 'Budi Santoso' : pilih(DEPAN_L) + ' ' + pilih(BELAKANG), verif = (i % 11 === 4) ? 'Menunggu' : 'Terverifikasi';
      var lahirK = (1965 + Math.floor(acak() * 30)) + '-' + CC.pad(1 + Math.floor(acak() * 12)) + '-' + CC.pad(1 + Math.floor(acak() * 27));
      kkRows.push({ id: id, no_kk: '320116' + CC.pad(Math.floor(acak() * 1e6), 6) + CC.pad(nKK, 4), kepala_keluarga: kepala, alamat: JALAN[rt] || 'Jl. Melati', blok_nomor: 'Blok ' + blok,
        rt: rt, rw: CC.setelan('NAMA_RW'), status_hunian: hunian, status_aktif: i === n - 1 ? 'Pindah' : 'Aktif', tanggal_mutasi: tglMundur(400 + i * 7), status_verifikasi: verif,
        catatan_verifikasi: '', no_wa: '08' + (12 + (nKK % 7)) + CC.pad(Math.floor(acak() * 1e8), 8), email: kepala.toLowerCase().replace(/\s+/g, '.') + nKK + '@contoh.id', StatusWA: '', CekWAAt: '', hapus: '',
        created_at: w, updated_at: w, updated_by: 'contoh' });
      var istri = pilih(DEPAN_P) + ' ' + pilih(BELAKANG), anak = 1 + Math.floor(acak() * 3);
      var anggota = [[kepala, 'Kepala Keluarga', 'Laki-laki', lahirK, pilih(KERJA.slice(0, 6)), 'Kawin'],
        [istri, 'Istri', 'Perempuan', (+lahirK.slice(0, 4) + 2) + lahirK.slice(4), acak() < 0.5 ? 'Ibu Rumah Tangga' : pilih(KERJA.slice(0, 5)), 'Kawin']];
      for (var c = 0; c < anak; c++) { var jk = acak() < 0.5 ? 'Laki-laki' : 'Perempuan'; anggota.push([(jk === 'Laki-laki' ? pilih(DEPAN_L) : pilih(DEPAN_P)) + ' ' + kepala.split(' ').slice(-1)[0], 'Anak', jk, (2003 + Math.floor(acak() * 20)) + '-' + CC.pad(1 + Math.floor(acak() * 12)) + '-' + CC.pad(1 + Math.floor(acak() * 27)), acak() < 0.7 ? 'Pelajar' : 'Mahasiswa', 'Belum Kawin']); }
      anggota.forEach(function (a, k) {
        agt.push({ id: 'AGT-' + CC.pad(++nA, 4), id_kk: id, nik: (rt === '03' && i === 0 && k === 2) ? '317401150115' : nik(a[2], a[3]), nama: a[0], hubungan_keluarga: a[1], jenis_kelamin: a[2],
          tempat_lahir: pilih(['Bogor', 'Jakarta', 'Bandung', 'Depok', 'Bekasi', 'Sukabumi']), tanggal_lahir: a[3], agama: acak() < 0.88 ? 'Islam' : pilih(['Kristen', 'Katolik', 'Hindu', 'Buddha']),
          pekerjaan: a[4], status_kawin: a[5], status: kkRows[kkRows.length - 1].status_aktif === 'Pindah' ? 'pindah' : 'aktif', rt: rt, hapus: '', created_at: w, updated_at: w, updated_by: 'contoh' });
      });
      if (i % 9 === 2) mut.push({ id: 'MUT-' + CC.pad(mut.length + 1, 4), id_kk: id, id_anggota: 'AGT-' + CC.pad(nA, 4), nama: agt[agt.length - 1].nama, jenis: 'lahir', tanggal: agt[agt.length - 1].tanggal_lahir, keterangan: 'Kelahiran anak', rt: rt, dicatat_oleh: 'Sekretaris RT ' + rt, created_at: w, updated_at: w, updated_by: 'contoh' });
      mut.push({ id: 'MUT-' + CC.pad(mut.length + 1, 4), id_kk: id, id_anggota: '', nama: kepala, jenis: 'datang', tanggal: kkRows[kkRows.length - 1].tanggal_mutasi, keterangan: 'Pindah masuk RT ' + rt, rt: rt, dicatat_oleh: 'Sekretaris RT ' + rt, created_at: w, updated_at: w, updated_by: 'contoh' });
    }
  });
  db.insert('Warga', kkRows); db.insert('Anggota_KK', agt); db.insert('Mutasi', mut);

  /* pengguna: 3 pengurus per RT + RW + admin + akun warga contoh */
  var pengurus0 = { '01': ['Hendra Wijaya', 'Maya Lestari', 'Arif Hakim'], '02': ['Joko Susanto', 'Indah Permata', 'Teguh Saputra'], '03': ['Darmawan Riyadi', 'Rina Kusuma', 'Ratna Sari'], '04': ['Bambang Hidayat', 'Wulan Sari', 'Lukman Hakim'] }, nU = 0;
  var pengurus = {}; CC.daftarRT().forEach(function (rt) { pengurus[rt] = pengurus0[rt] || ['Ketua RT ' + rt, 'Sekretaris RT ' + rt, 'Bendahara RT ' + rt]; });
  CC.daftarRT().forEach(function (rt) {
    var nm = pengurus[rt];
    [['KETUA_RT', nm[0]], ['SEKRETARIS', nm[1]], ['BENDAHARA', nm[2]]].forEach(function (x) {
      usr.push({ id: 'USR-' + CC.pad(++nU, 4), email: x[0].toLowerCase().replace('_', '') + '.rt' + rt + '@contoh.id', nama: x[1], role: x[0], rt: rt, rw: CC.setelan('NAMA_RW'), id_kk: '',
        no_wa: '0812' + CC.pad(1000000 + nU * 7919, 8), status_aktif: 'Aktif', last_login: '', pin_hash: '', pin_salt: '', created_at: w, updated_at: w, updated_by: 'contoh' });
    });
  });
  usr.push({ id: 'USR-' + CC.pad(++nU, 4), email: 'ketua.rw@contoh.id', nama: 'Sutrisno', role: 'PENGURUS_RW', rt: '', rw: CC.setelan('NAMA_RW'), id_kk: '', no_wa: '081300112233', status_aktif: 'Aktif', created_at: w, updated_at: w, updated_by: 'contoh' });
  if (opsi.adminContoh) usr.push({ id: 'USR-' + CC.pad(++nU, 4), email: 'admin@contoh.id', nama: 'Admin Sistem', role: 'SUPER_ADMIN', rt: '', rw: CC.setelan('NAMA_RW'), id_kk: '', no_wa: '', status_aktif: 'Aktif', created_at: w, updated_at: w, updated_by: 'contoh' });
  kkRows.filter(function (k) { return k.status_aktif === 'Aktif'; }).forEach(function (k, i) {
    if (i % 3 !== 0 && k.kepala_keluarga !== 'Budi Santoso') return;
    usr.push({ id: 'USR-' + CC.pad(++nU, 4), email: k.email, nama: k.kepala_keluarga, role: 'WARGA', rt: k.rt, rw: k.rw, id_kk: k.id, no_wa: k.no_wa,
      status_aktif: k.status_verifikasi === 'Menunggu' ? 'Menunggu' : 'Aktif', created_at: w, updated_at: w, updated_by: 'contoh' });
  });
  /* akun Budi Santoso jadi akun warga contoh pertama */
  usr.sort(function (a, b) { return (a.nama === 'Budi Santoso' ? -1 : 0) - (b.nama === 'Budi Santoso' ? -1 : 0); });
  db.insert('Pengguna', usr);
  ['SEQ_USR', nU, 'SEQ_KK', nKK, 'SEQ_AGT', nA, 'SEQ_MUT', mut.length].forEach(function (v, i, a) { if (i % 2 === 0) CC.env.seqSet && CC.env.seqSet(v, a[i + 1]); });

  /* tagihan 6 bulan terakhir + bulan ini, pembayaran & kas */
  var jenis = db.all('Jenis_Iuran'), tg = [], kas = [], nKas = 0, aktifKK = kkRows.filter(function (k) { return k.status_aktif === 'Aktif' && k.status_verifikasi === 'Terverifikasi'; });
  for (var b = 6; b >= 0; b--) {
    var d = new Date(now.getFullYear(), now.getMonth() - b, 1), per = CC.periodeIni(d);
    aktifKK.forEach(function (k, ki) {
      jenis.filter(function (j) { return j.rt === k.rt; }).forEach(function (j) {
        var r = acak(), lunas = b > 0 ? r < (0.93 - (ki % 13 === 3 ? 0.8 : 0)) : r < 0.48, sebagian = !lunas && b > 0 && r < 0.95, menunggu = !lunas && b === 0 && r < 0.6;
        var hariBayar = Math.min(27, 2 + Math.floor(acak() * 20)), tglBayar = per + '-' + CC.pad(b === 0 ? Math.min(hariBayar, now.getDate()) : hariBayar);
        var t = { id: 'TGH-' + per.replace('-', '') + '-' + k.id.replace(/\D/g, '') + '-' + j.id.replace(/\D/g, ''), periode: per, id_kk: k.id, id_jenis: j.id, nama_jenis: j.nama, nominal: CC.num(j.nominal),
          status_bayar: lunas ? 'Lunas' : sebagian ? 'Sebagian' : 'Belum', jumlah_dibayar: lunas ? CC.num(j.nominal) : sebagian ? Math.round(CC.num(j.nominal) / 2) : 0,
          tanggal_bayar: lunas || sebagian ? tglBayar : menunggu ? CC.tgl() : '', link_bukti: menunggu ? 'contoh:bukti' : '', bukti_file_id: '', status_bukti: lunas || sebagian ? 'Diterima' : menunggu ? 'Menunggu' : '',
          catatan: '', diverifikasi_oleh: lunas || sebagian ? pengurus[k.rt][2] : '', rt: k.rt, created_at: w, updated_at: w, updated_by: 'contoh' };
        tg.push(t);
        if (t.jumlah_dibayar) kas.push({ id: 'KAS-' + CC.pad(++nKas, 4), tanggal: tglBayar, rt: k.rt, jenis: 'Masuk', kategori: 'Iuran ' + j.nama, nominal: t.jumlah_dibayar,
          keterangan: 'Iuran ' + CC.namaPeriode(per) + ' · ' + k.blok_nomor, id_tagihan: t.id, link_bukti: '', dicatat_oleh: pengurus[k.rt][2], hapus: '', created_at: w, updated_at: w, updated_by: 'contoh' });
      });
    });
    CC.daftarRT().forEach(function (rt) {
      [['Gaji Petugas Kebersihan', 1200000], ['Honor Satpam', 1800000], ['Listrik Pos & PJU', 180000 + Math.floor(acak() * 90000)]].forEach(function (x) {
        if (b === 0 && x[0] !== 'Listrik Pos & PJU') return;
        kas.push({ id: 'KAS-' + CC.pad(++nKas, 4), tanggal: per + '-' + (b === 0 ? CC.pad(Math.min(5, now.getDate())) : '25'), rt: rt, jenis: 'Keluar', kategori: x[0], nominal: x[1],
          keterangan: x[0] + ' ' + CC.namaPeriode(per), id_tagihan: '', link_bukti: '', dicatat_oleh: pengurus[rt][2], hapus: '', created_at: w, updated_at: w, updated_by: 'contoh' });
      });
      if (b === 3) kas.push({ id: 'KAS-' + CC.pad(++nKas, 4), tanggal: per + '-14', rt: rt, jenis: 'Masuk', kategori: 'Donasi', nominal: 500000, keterangan: 'Donasi warga untuk kerja bakti', id_tagihan: '', link_bukti: '', dicatat_oleh: pengurus[rt][2], hapus: '', created_at: w, updated_at: w, updated_by: 'contoh' });
    });
  }
  CC.daftarRT().forEach(function (rt) { kas.push({ id: 'KAS-' + CC.pad(++nKas, 4), tanggal: CC.tgl(new Date(now.getFullYear(), now.getMonth() - 7, 1)), rt: rt, jenis: 'Masuk', kategori: 'Saldo Awal', nominal: 6500000 + Math.floor(acak() * 4) * 1e6, keterangan: 'Saldo awal pembukuan', id_tagihan: '', link_bukti: '', dicatat_oleh: 'sistem', hapus: '', created_at: w, updated_at: w, updated_by: 'contoh' }); });
  db.insert('Tagihan', tg); db.insert('Kas', kas); CC.env.seqSet && CC.env.seqSet('SEQ_KAS', nKas);

  /* surat dalam berbagai status */
  var js = db.all('Jenis_Surat'), sr = [], nS = 0, st = ['Diajukan', 'Diajukan', 'Diproses', 'Diproses', 'Disetujui', 'Selesai', 'Selesai', 'Selesai', 'Ditolak', 'Diajukan', 'Diproses', 'Selesai'];
  CC.daftarRT().forEach(function (rt, ri) {
    var kkRT = aktifKK.filter(function (k) { return k.rt === rt; }), m = rt === '03' ? 12 : 5;
    for (var s = 0; s < m; s++) {
      var k = kkRT[(s * 3) % kkRT.length], a = agt.filter(function (x) { return x.id_kk === k.id; })[s % 2], j = js[(s + ri) % js.length], status = st[s % st.length], jam = [2, 28, 1, 4, 11, 30, 52, 76, 40, 9, 6, 120][s % 12];
      var dt = new Date(now.getTime() - jam * 36e5 - s * 600000), tgl = CC.waktu(dt), sid = 'SRT-' + CC.pad(++nS, 4);
      var r = { id: sid, id_kk: k.id, id_pemohon: a.id, nama_pemohon: a.nama, jenis_id: j.id, jenis_surat: j.nama_surat, keperluan: pilih(['Persyaratan melamar kerja', 'Pembuatan rekening bank', 'Pengurusan KTP baru', 'Pendaftaran sekolah anak', 'Pengajuan KUR usaha', 'Pengurusan BPJS']),
        data_isian: JSON.stringify(j.kode === 'SKU' ? { NAMA_USAHA: 'Warung ' + a.nama.split(' ')[0], ALAMAT_USAHA: k.alamat + ' ' + k.blok_nomor, BIDANG_USAHA: 'Kuliner' } : j.kode === 'NKH' ? { NAMA_PASANGAN: pilih(DEPAN_P) + ' ' + pilih(BELAKANG) } : {}),
        tanggal_pengajuan: tgl, status: status, nomor_surat: '', catatan: status === 'Ditolak' ? 'Data KTP belum diperbarui, mohon lampirkan KK terbaru.' : '', diproses_oleh: status !== 'Diajukan' ? pengurus[rt][1] : '',
        disetujui_oleh: '', tanggal_setuju: '', metode_ttd: '', link_PDF: '', file_id: '', kode_verifikasi: '', hash_pdf: '', rt: rt, rw: CC.setelan('NAMA_RW'),
        riwayat: JSON.stringify([{ w: tgl, aksi: 'Diajukan', oleh: a.nama, catatan: '' }]), created_at: tgl, updated_at: tgl, updated_by: 'contoh' };
      if (status === 'Disetujui' || status === 'Selesai') {
        var d2 = new Date(dt.getTime() + 5 * 36e5); r.tanggal_setuju = CC.waktu(d2); r.disetujui_oleh = pengurus[rt][0]; r.metode_ttd = 'Google + PIN';
        r.nomor_surat = CC.pad(s + 1, 3) + '/' + j.kode + '/RT' + rt + '/RW' + CC.setelan('NAMA_RW') + '/' + CC.ROMAWI[d2.getMonth()] + '/' + d2.getFullYear(); r.kode_verifikasi = CC.kodeVerifikasi();
        if (status === 'Selesai') { r.link_PDF = 'contoh:pdf'; r.file_id = 'contoh:pdf'; }
      }
      sr.push(r);
    }
  });
  db.insert('Surat', sr); CC.env.seqSet && CC.env.seqSet('SEQ_SRT', nS);

  /* pengumuman, agenda, pengaduan */
  var hari = CC.tgl(), dpn = function (n) { var d = new Date(now); d.setDate(d.getDate() + n); return CC.tgl(d); };
  db.insert('Pengumuman', [
    { id: 'INF-0001', judul: 'Kerja Bakti Saluran Air', isi: 'Minggu pukul 07:00 WIB berkumpul di Balai Warga RT 03. Bawa cangkul dan karung. Konsumsi disediakan pengurus.', kategori: 'Agenda', tanggal_mulai: tglMundur(2), tanggal_berakhir: dpn(5), target: 'RT', rt: '03', rw: CC.setelan('NAMA_RW'), lampiran: '', penting: 'YA', dibuat_oleh: 'Darmawan Riyadi', hapus: '', created_at: w, updated_at: w, updated_by: 'contoh' },
    { id: 'INF-0002', judul: 'Posyandu Balita & Lansia', isi: 'Pemeriksaan kesehatan gratis di Posyandu Melati, Rabu pukul 08:00–11:00. Bawa buku KIA.', kategori: 'Info', tanggal_mulai: tglMundur(1), tanggal_berakhir: dpn(3), target: 'RW', rt: '', rw: CC.setelan('NAMA_RW'), lampiran: '', penting: 'TIDAK', dibuat_oleh: 'Sutrisno', hapus: '', created_at: w, updated_at: w, updated_by: 'contoh' },
    { id: 'INF-0003', judul: 'Jadwal Angkut Sampah Berubah', isi: 'Mulai bulan ini sampah diangkut Senin, Rabu, dan Sabtu pagi. Mohon kantong sampah diletakkan sebelum pukul 06:30.', kategori: 'Info', tanggal_mulai: tglMundur(5), tanggal_berakhir: dpn(25), target: 'RW', rt: '', rw: CC.setelan('NAMA_RW'), lampiran: '', penting: 'TIDAK', dibuat_oleh: 'Sutrisno', hapus: '', created_at: w, updated_at: w, updated_by: 'contoh' },
    { id: 'INF-0004', judul: 'Aturan Tamu Menginap 1x24 Jam', isi: 'Tamu yang menginap lebih dari 1x24 jam wajib melapor ke Ketua RT dengan membawa fotokopi KTP. Kendaraan tamu diparkir di area yang disediakan.', kategori: 'Aturan', tanggal_mulai: tglMundur(200), tanggal_berakhir: '', target: 'RW', rt: '', rw: CC.setelan('NAMA_RW'), lampiran: '', penting: 'TIDAK', dibuat_oleh: 'Sutrisno', hapus: '', created_at: w, updated_at: w, updated_by: 'contoh' },
    { id: 'INF-0005', judul: 'Iuran Keamanan Naik Mulai Januari', isi: 'Hasil rapat warga: iuran keamanan menjadi Rp 60.000/bulan untuk penambahan satu petugas ronda malam.', kategori: 'Aturan', tanggal_mulai: tglMundur(30), tanggal_berakhir: '', target: 'RT', rt: '03', rw: CC.setelan('NAMA_RW'), lampiran: '', penting: 'TIDAK', dibuat_oleh: 'Darmawan Riyadi', hapus: '', created_at: w, updated_at: w, updated_by: 'contoh' }
  ]);
  db.insert('Agenda', [
    { id: 'AGD-0001', judul: 'Kerja Bakti Saluran Air', tanggal: dpn(4), jam: '07:00', lokasi: 'Balai Warga RT 03', deskripsi: 'Membersihkan saluran Jl. Melati', rt: '03', rw: CC.setelan('NAMA_RW'), dibuat_oleh: 'Darmawan Riyadi', hapus: '', created_at: w, updated_at: w, updated_by: 'contoh' },
    { id: 'AGD-0002', judul: 'Rapat Pengurus RW', tanggal: dpn(9), jam: '19:30', lokasi: 'Sekretariat RW 05', deskripsi: 'Evaluasi iuran & keamanan', rt: '', rw: CC.setelan('NAMA_RW'), dibuat_oleh: 'Sutrisno', hapus: '', created_at: w, updated_at: w, updated_by: 'contoh' },
    { id: 'AGD-0003', judul: 'Posyandu Lansia', tanggal: dpn(2), jam: '08:00', lokasi: 'Posyandu Melati', deskripsi: '', rt: '', rw: CC.setelan('NAMA_RW'), dibuat_oleh: 'Sutrisno', hapus: '', created_at: w, updated_at: w, updated_by: 'contoh' }
  ]);
  var aduan = [['fasilitas', 'Lampu Jalan Blok C Mati', 'Lampu PJU di depan rumah C-08 padam sejak semalam sehingga jalan cukup gelap saat warga pulang kerja.', 'Open', 2],
    ['kebersihan', 'Jadwal Angkut Sampah Terlambat', 'Sampah belum diangkut sejak Senin, mulai menumpuk di tikungan Blok A.', 'Diproses', 5],
    ['keamanan', 'Engsel Portal Pos Keamanan Longgar', 'Portal di pos depan susah ditutup karena engselnya longgar.', 'Open', 28],
    ['fasilitas', 'Saluran Air Blok B Tersumbat', 'Air menggenang saat hujan di depan B-08.', 'Selesai', 72],
    ['kebersihan', 'Pohon Rimbun Menutupi Rambu Gang', 'Dahan pohon menutupi rambu masuk gang Mawar.', 'Selesai', 120],
    ['lainnya', 'Usul Lomba 17 Agustus', 'Usul tahun ini ada lomba untuk lansia juga.', 'Open', 8]];
  db.insert('Pengaduan', aduan.map(function (x, i) {
    var rt = i < 5 ? '03' : '01', k = aktifKK.filter(function (q) { return q.rt === rt; })[i + 1], t = new Date(now.getTime() - x[4] * 36e5);
    var riw = [{ w: CC.waktu(t), oleh: k.kepala_keluarga, status: 'Open', teks: 'Laporan dibuat' }];
    if (x[3] !== 'Open') riw.push({ w: CC.waktu(new Date(t.getTime() + 36e5)), oleh: pengurus[rt][1], status: x[3], teks: x[3] === 'Selesai' ? 'Sudah ditangani bersama petugas lingkungan. Terima kasih laporannya.' : 'Laporan diterima, petugas akan mengecek sore ini pukul 16:30 WIB.' });
    return { id: 'ADU-' + CC.pad(i + 1, 4), id_kk: k.id, pelapor: k.kepala_keluarga, kategori: x[0], judul: x[1], deskripsi: x[2], link_foto: '', foto_file_id: '', status: x[3],
      tanggapan: riw.length > 1 ? riw[1].teks : '', riwayat_tanggapan: JSON.stringify(riw), ditangani_oleh: riw.length > 1 ? pengurus[rt][1] : '', tanggal_selesai: x[3] === 'Selesai' ? CC.waktu(new Date(t.getTime() + 30 * 36e5)) : '', rt: rt,
      created_at: CC.waktu(t), updated_at: CC.waktu(t), updated_by: 'contoh' };
  }));
  CC.env.seqSet && CC.env.seqSet('SEQ_ADU', aduan.length); CC.env.seqSet && CC.env.seqSet('SEQ_INF', 5); CC.env.seqSet && CC.env.seqSet('SEQ_AGD', 3);
  return { kk: kkRows.length, anggota: agt.length, pengguna: usr.length, tagihan: tg.length, kas: kas.length, surat: sr.length };
};
