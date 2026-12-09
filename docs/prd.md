# Product Requirements Document (PRD)

# Sistem Informasi Manajemen Ekstrakurikuler Band

**Versi:** 1.0  
**Status:** Draft  
**Platform:** Web Application  
**Teknologi:** Google Apps Script, Google Sheets, HTML, CSS, JavaScript  
**Target Pengguna:** Anggota dan pengurus ekstrakurikuler band

---

## 1. Project Overview

### 1.1 Deskripsi Produk

Sistem Informasi Manajemen Ekstrakurikuler Band adalah aplikasi berbasis web yang dirancang untuk mengelola administrasi, aktivitas, keuangan, dan inventaris ekstrakurikuler band secara terpusat.

Aplikasi ini bertujuan menggantikan proses administrasi manual yang sebelumnya menggunakan pencatatan kertas menjadi sistem digital yang lebih terstruktur, mudah diakses, dan transparan.

Aplikasi menyediakan dua kelompok pengalaman pengguna:

- **Member Portal:** digunakan anggota untuk melihat informasi, jadwal, pengumuman, dan data yang relevan dengan aktivitas mereka.
- **Management Portal:** digunakan pengurus untuk mengelola data anggota, keuangan, jadwal, presensi, inventaris, dan administrasi lainnya sesuai hak akses.

Kedua portal menggunakan sumber data yang sama dan menerapkan pengaturan hak akses berdasarkan peran pengguna.

### 1.2 Gambaran Skala Organisasi

| Komponen          |         Estimasi |
| ----------------- | ---------------: |
| Jumlah anggota    |      40–70 orang |
| Jumlah grup band  |        6–10 grup |
| Sistem keuangan   | Satu kas bersama |
| Pengguna aplikasi |  Seluruh anggota |
| Platform          |  Web Application |

### 1.3 Visi Produk

Membangun sistem administrasi ekstrakurikuler band yang terintegrasi, transparan, efisien, dan mudah digunakan oleh seluruh anggota maupun pengurus.

---

## 2. Latar Belakang dan Permasalahan

### 2.1 Latar Belakang

Kegiatan ekstrakurikuler band memiliki berbagai aktivitas yang membutuhkan pengelolaan administrasi, seperti pengelolaan anggota, pembagian grup, jadwal latihan, penampilan, pembagian tugas, keuangan, serta inventaris alat musik.

Apabila seluruh aktivitas tersebut dikelola secara manual, informasi berpotensi tersebar di berbagai dokumen dan sulit diperbarui secara konsisten.

Oleh karena itu, dibutuhkan aplikasi terintegrasi yang dapat menjadi pusat pengelolaan informasi dan administrasi organisasi.

### 2.2 Identifikasi Permasalahan

| Permasalahan                                     | Dampak                                                |
| ------------------------------------------------ | ----------------------------------------------------- |
| Data anggota belum terpusat                      | Kesulitan mencari dan memperbarui informasi anggota   |
| Data grup band dikelola terpisah                 | Kesulitan memantau komposisi dan keanggotaan grup     |
| Pencatatan kas menggunakan kertas                | Rekapitulasi dan pemeriksaan transaksi kurang efisien |
| Jadwal latihan dan penampilan tidak terpusat     | Risiko informasi terlewat atau tidak diperbarui       |
| Pembagian tugas dilakukan manual                 | Kesulitan memantau tanggung jawab anggota             |
| Presensi belum terdigitalisasi                   | Rekap kehadiran membutuhkan waktu                     |
| Inventaris belum terkelola secara sistematis     | Kesulitan memantau kondisi dan ketersediaan alat      |
| Peminjaman alat belum terdokumentasi dengan baik | Riwayat peminjaman dan pengembalian sulit ditelusuri  |

Catatan: Identifikasi di atas merupakan permasalahan awal berdasarkan konteks proyek. Kondisi aktual setiap proses perlu dikonfirmasi kepada pengurus.

---

## 3. Tujuan Pengembangan

### 3.1 Tujuan Utama

1. Mendigitalisasi proses administrasi ekstrakurikuler band.
2. Menyatukan informasi organisasi dalam satu aplikasi.
3. Meningkatkan transparansi pencatatan keuangan.
4. Mempermudah pengelolaan jadwal dan aktivitas.
5. Meningkatkan akurasi pencatatan data anggota dan inventaris.
6. Memudahkan anggota mendapatkan informasi terbaru.
7. Mengurangi pekerjaan administratif yang berulang.

### 3.2 Tujuan Operasional

- Pengurus dapat mengelola data tanpa harus memperbarui banyak dokumen terpisah.
- Anggota dapat melihat jadwal dan pengumuman melalui satu tempat.
- Bendahara dapat memantau saldo dan riwayat transaksi.
- Koordinator dapat memantau aktivitas grup band dan inventaris sesuai kewenangannya.
- Pengurus dapat menghasilkan rekapitulasi administrasi dengan lebih mudah.

---

## 4. Target Pengguna dan User Personas

### 4.1 Target Pengguna

Aplikasi ditujukan kepada:

1. Pengurus inti organisasi.
2. Bendahara.
3. Sekretaris.
4. Koordinator grup band.
5. Koordinator inventaris atau peralatan.
6. Anggota aktif.

### 4.2 User Personas

#### A. Super Admin

**Karakteristik:** Pengguna dengan kewenangan administratif tertinggi.

Kebutuhan:

- Mengelola akun pengguna.
- Mengatur peran dan hak akses.
- Mengelola konfigurasi aplikasi.
- Memantau aktivitas administrasi.
- Mengakses seluruh modul sesuai kebijakan organisasi.

#### B. Ketua / Pengurus Inti

**Karakteristik:** Bertanggung jawab terhadap koordinasi dan jalannya organisasi.

Kebutuhan:

- Memantau aktivitas organisasi.
- Melihat jadwal latihan dan penampilan.
- Memantau laporan keuangan.
- Mengawasi pembagian tugas.
- Melihat perkembangan administrasi.

#### C. Bendahara

**Karakteristik:** Bertanggung jawab terhadap pencatatan kas bersama.

Kebutuhan:

- Mencatat pemasukan dan pengeluaran.
- Mengelola kategori transaksi.
- Melihat saldo kas.
- Memeriksa riwayat transaksi.
- Membuat laporan keuangan.

#### D. Sekretaris

**Karakteristik:** Bertanggung jawab terhadap administrasi dan informasi organisasi.

Kebutuhan:

- Mengelola data anggota.
- Mengelola informasi dan pengumuman.
- Membantu mengelola jadwal kegiatan.
- Membuat rekap administrasi.

#### E. Koordinator Band

**Karakteristik:** Bertanggung jawab terhadap satu atau beberapa grup band.

Kebutuhan:

- Melihat dan mengelola komposisi anggota grup sesuai kewenangan.
- Mengelola jadwal latihan grup.
- Mengelola persiapan penampilan.
- Memantau presensi dan pembagian tugas grup.

#### F. Koordinator Inventaris

**Karakteristik:** Bertanggung jawab terhadap pengelolaan alat musik dan perlengkapan.

Kebutuhan:

- Melihat daftar inventaris.
- Memperbarui kondisi alat.
- Memantau ketersediaan barang.
- Memproses peminjaman dan pengembalian.

#### G. Anggota

**Karakteristik:** Pengguna umum yang mengikuti kegiatan ekstrakurikuler.

Kebutuhan:

- Melihat informasi akun dan profil.
- Melihat jadwal kegiatan.
- Melihat pengumuman.
- Melihat informasi kas yang boleh diakses.
- Melihat riwayat presensi pribadi.
- Mengajukan peminjaman alat jika fitur tersebut diaktifkan.

Catatan: Satu pengguna dapat memiliki lebih dari satu peran apabila kebijakan organisasi mengizinkan. Mekanisme ini berstatus TBD.

---

## 5. Analisis Permasalahan dan Solusi

| Area              | Kondisi Awal                          | Solusi Sistem                      | Prioritas |
| ----------------- | ------------------------------------- | ---------------------------------- | --------- |
| Data anggota      | Pencatatan terpisah                   | Database anggota terpusat          | Wajib     |
| Grup band         | Komposisi sulit dipantau              | Manajemen grup dan keanggotaan     | Wajib     |
| Keuangan          | Pencatatan kas manual                 | Buku kas digital dan laporan saldo | Wajib     |
| Jadwal penampilan | Informasi tersebar                    | Kalender atau daftar penampilan    | Wajib     |
| Jadwal latihan    | Informasi tidak terpusat              | Manajemen jadwal latihan           | Wajib     |
| Pengumuman        | Informasi disampaikan secara terpisah | Pusat pengumuman                   | Wajib     |
| Presensi          | Rekap manual                          | Presensi dan rekap digital         | Penting   |
| Piket             | Pembagian tugas manual                | Jadwal piket dan penugasan         | Penting   |
| Inventaris        | Data alat kurang terstruktur          | Database inventaris                | Penting   |
| Peminjaman alat   | Riwayat sulit dilacak                 | Sistem peminjaman dan pengembalian | Penting   |

---

## 6. User Journey

### 6.1 Anggota

1. Membuka aplikasi.
2. Melakukan autentikasi.
3. Masuk ke Member Portal.
4. Melihat dashboard anggota.
5. Memeriksa pengumuman dan jadwal kegiatan.
6. Melihat informasi grup band.
7. Mengakses informasi presensi atau kas sesuai hak akses.
8. Keluar dari aplikasi.

### 6.2 Pengurus

1. Membuka aplikasi.
2. Melakukan autentikasi.
3. Masuk ke Management Portal sesuai hak akses.
4. Memilih modul administrasi.
5. Melakukan penambahan, perubahan, atau pengelolaan data.
6. Sistem memvalidasi data.
7. Perubahan disimpan ke database.
8. Sistem menampilkan hasil operasi.
9. Aktivitas penting dicatat dalam log administrasi.

### 6.3 Bendahara

1. Masuk ke aplikasi.
2. Membuka modul keuangan.
3. Melihat saldo kas dan transaksi terbaru.
4. Mencatat pemasukan atau pengeluaran.
5. Memasukkan kategori dan keterangan transaksi.
6. Menyimpan transaksi.
7. Sistem memperbarui saldo berdasarkan transaksi yang valid.
8. Bendahara dapat melihat laporan berdasarkan periode.

### 6.4 Koordinator Inventaris

1. Masuk ke aplikasi.
2. Membuka modul inventaris.
3. Melihat daftar barang dan ketersediaannya.
4. Memeriksa permintaan peminjaman apabila fitur diaktifkan.
5. Melakukan tindakan sesuai kewenangan.
6. Memperbarui status pengembalian dan kondisi barang.

---

## 7. Modul dan Deskripsi Fungsional

Prioritas fitur:

- **Wajib:** diperlukan dalam MVP.
- **Penting:** diperlukan untuk operasional, tetapi dapat dikembangkan setelah MVP.
- **Tambahan:** peningkatan yang dapat dipertimbangkan pada versi berikutnya.

### 7.1 Autentikasi dan Manajemen Pengguna

**Prioritas: Wajib**

Fungsi:

- Login dan logout.
- Pengelolaan akun pengguna.
- Pengaturan status akun aktif atau nonaktif.
- Pengaturan peran dan hak akses.
- Pembatasan akses berdasarkan kewenangan.
- Pencatatan aktivitas login dan aktivitas penting.

Ketentuan:

- Pengguna tidak boleh mendapatkan hak akses hanya berdasarkan manipulasi tampilan frontend.
- Validasi hak akses wajib dilakukan pada sisi server.
- Metode autentikasi: TBD.

### 7.2 Manajemen Anggota

**Prioritas: Wajib**

Fungsi:

- Menambahkan anggota.
- Mengubah data anggota.
- Melihat daftar anggota.
- Melihat detail anggota.
- Mengubah status keanggotaan.
- Mencari dan memfilter anggota.
- Melihat riwayat keanggotaan apabila diperlukan.

Data anggota dapat mencakup:

- Nomor anggota.
- Nama lengkap.
- Kelas.
- Kontak.
- Instrumen utama.
- Tanggal bergabung.
- Status keanggotaan.

Aturan validasi data anggota:

- NIS hanya berisi angka; angka nol di awal harus dipertahankan.
- NISN harus tepat 10 digit angka.
- Nomor telepon harus berisi 11–13 digit angka dan disimpan sebagai teks.
- Instrumen dan status harus dipilih dari opsi Data Validation pada Google Sheets. Jika aturan tidak tersedia, gunakan daftar konfigurasi enum terpusat tanpa menyimpulkan opsi dari data lama.
- Validasi yang sama wajib diterapkan kembali di sisi server.
- Saat anggota ditambahkan, status awal adalah Aktif; saat diedit, status tetap dapat dipilih dari opsi yang sah.
- NIS, NISN, dan nomor telepon dimasukkan sebagai teks numerik agar angka nol di awal tetap tersimpan.

### 7.3 Manajemen Grup Band

**Prioritas: Wajib**

Fungsi:

- Membuat grup band.
- Mengubah informasi grup.
- Menambahkan anggota ke grup.
- Menghapus atau mengakhiri keanggotaan grup.
- Menentukan koordinator grup.
- Melihat daftar anggota setiap grup.

Ketentuan:

- Sistem harus mendukung 6–10 grup.
- Riwayat perpindahan anggota sebaiknya tetap dapat ditelusuri.
- Aturan apakah anggota boleh bergabung dengan lebih dari satu grup: TBD.
- Nama grup wajib diisi dan harus unik tanpa membedakan kapitalisasi atau spasi di awal/akhir.
- Deskripsi maksimal 1000 karakter.
- Status harus dipilih dari opsi Data Validation Google Sheets atau nilai status yang sudah digunakan pada kolom terkait.

### 7.4 Manajemen Keuangan

**Prioritas: Wajib**

Fungsi:

- Mencatat pemasukan.
- Mencatat pengeluaran.
- Mengelola kategori transaksi.
- Melihat saldo kas.
- Melihat riwayat transaksi.
- Memfilter transaksi berdasarkan tanggal dan jenis.
- Membuat laporan keuangan.
- Menyimpan bukti transaksi apabila tersedia.

Aturan bisnis:

- Organisasi menggunakan satu kas bersama.
- Saldo dihitung dari total pemasukan dikurangi total pengeluaran yang berstatus valid.
- Setiap transaksi harus memiliki identitas unik.
- Transaksi yang sudah tercatat tidak boleh dihapus secara sembarangan.
- Koreksi transaksi sebaiknya dilakukan melalui mekanisme pembatalan atau transaksi koreksi agar riwayat tetap tersedia.
- Hak pencatatan transaksi: bendahara dan pihak yang diberi kewenangan, TBD.
- Mekanisme persetujuan pengeluaran: TBD.

### 7.5 Jadwal Penampilan

**Prioritas: Wajib**

Fungsi:

- Membuat jadwal penampilan.
- Mengubah jadwal.
- Menghapus atau membatalkan jadwal sesuai kewenangan.
- Menentukan grup yang tampil.
- Mencatat lokasi dan waktu.
- Mencatat deskripsi acara.
- Melihat daftar penampilan mendatang dan sebelumnya.

Informasi jadwal:

- Nama acara.
- Grup band.
- Tanggal.
- Waktu mulai dan selesai.
- Lokasi.
- Catatan persiapan.
- Status acara.

### 7.6 Jadwal Latihan

**Prioritas: Wajib**

Fungsi:

- Membuat jadwal latihan.
- Mengubah jadwal.
- Menentukan grup atau seluruh anggota yang mengikuti latihan.
- Menentukan lokasi.
- Mencatat materi latihan.
- Melihat jadwal latihan berdasarkan periode.

Informasi jadwal:

- Nama kegiatan.
- Grup band.
- Tanggal.
- Waktu.
- Lokasi.
- Materi atau lagu.
- Catatan evaluasi.

#### Implementasi Jadwal Latihan Portal Band Seven

- Setiap record mewakili satu sesi pada tanggal tertentu; jadwal tidak berulang mingguan.
- Sheet `JadwalLatihan` menggunakan header: `JadwalID`, `BandID`, `Tanggal`, `JamMulai`, `JamSelesai`, `Lokasi`, `Materi`, `Keterangan`, `Status`, `CreatedAt`, `UpdatedAt`.
- `BandID` merujuk ke `GrupBand.BandID`; ID dan timestamp dikelola backend.
- Status yang diizinkan: `Terjadwal`, `Selesai`, dan `Dibatalkan`.
- Jam selesai harus lebih besar dari jam mulai. Jadwal aktif untuk band dan tanggal yang sama tidak boleh beririsan; sesi yang berdempetan diperbolehkan. Jadwal berstatus `Dibatalkan` tidak memblokir waktu.
- Sheet dibuat atau diverifikasi hanya dengan menjalankan `setupJadwalLatihanSheet()` secara eksplisit. Setup menolak header yang berbeda dan tidak menghapus atau menimpa record.
- Daftar jadwal mendukung filter tanggal, bulan, band, periode, dan pencarian; dashboard menghitung sesi berstatus `Terjadwal` yang belum lewat.

### 7.7 Jadwal Piket dan Pembagian Tugas

**Prioritas: Penting**

Fungsi:

- Membuat jadwal piket.
- Menentukan anggota yang bertugas.
- Menentukan jenis pekerjaan.
- Melihat daftar tugas.
- Memperbarui status tugas.
- Memantau penyelesaian tugas.

Status tugas dapat mencakup:

- Belum dikerjakan.
- Sedang dikerjakan.
- Selesai.
- Perlu verifikasi.

### 7.8 Presensi Anggota

**Prioritas: Penting**

Fungsi:

- Membuat sesi presensi.
- Mencatat kehadiran anggota.
- Menentukan status kehadiran.
- Melihat riwayat presensi.
- Membuat rekapitulasi kehadiran.

Status kehadiran:

- Hadir.
- Izin.
- Sakit.
- Tidak hadir.

Ketentuan:

- Satu anggota tidak boleh memiliki lebih dari satu catatan presensi pada sesi yang sama.
- Metode pengisian presensi: TBD.
- Pihak yang berwenang mencatat dan mengubah presensi: TBD.

### 7.9 Manajemen Inventaris

**Prioritas: Penting**

Fungsi:

- Menambahkan barang.
- Mengubah informasi barang.
- Melihat daftar inventaris.
- Mengelompokkan barang berdasarkan kategori.
- Memperbarui kondisi barang.
- Melihat jumlah dan lokasi penyimpanan.
- Memantau ketersediaan barang.

Informasi barang:

- Kode barang.
- Nama barang.
- Kategori.
- Jumlah.
- Jumlah tersedia.
- Kondisi.
- Lokasi penyimpanan.
- Keterangan.

### 7.10 Peminjaman dan Pengembalian Alat

**Prioritas: Penting**

Fungsi:

- Mencatat permintaan peminjaman.
- Memproses persetujuan peminjaman.
- Mencatat tanggal peminjaman.
- Menentukan tanggal pengembalian.
- Mencatat pengembalian.
- Memperbarui kondisi barang.
- Melihat riwayat peminjaman.

Ketentuan:

- Jumlah yang dipinjam tidak boleh melebihi ketersediaan.
- Sistem harus mencegah peminjaman ganda yang menyebabkan stok menjadi negatif.
- Proses persetujuan dan pihak yang berwenang: TBD.

### 7.11 Pengumuman

**Prioritas: Wajib**

Fungsi:

- Membuat pengumuman.
- Mengubah pengumuman.
- Menampilkan pengumuman kepada anggota.
- Menentukan status publikasi.
- Menentukan masa berlaku pengumuman apabila diperlukan.

Informasi pengumuman:

- Judul.
- Isi.
- Pembuat.
- Tanggal publikasi.
- Masa berlaku.
- Status.

### 7.12 Dashboard

**Prioritas: Wajib**

Dashboard anggota:

- Informasi akun.
- Jadwal latihan terdekat.
- Jadwal penampilan.
- Pengumuman terbaru.
- Informasi grup band.
- Ringkasan presensi pribadi jika tersedia.

Dashboard pengurus:

- Jumlah anggota.
- Jumlah grup band.
- Saldo kas.
- Ringkasan transaksi terbaru.
- Jadwal kegiatan mendatang.
- Ringkasan tugas.
- Informasi inventaris sesuai hak akses.

Data yang ditampilkan harus menyesuaikan peran dan kewenangan pengguna.

---

## 8. Hak Akses dan Gambaran Role Pengguna

### 8.1 Rekomendasi Role

| Role                   | Tanggung Jawab                                 |
| ---------------------- | ---------------------------------------------- |
| Super Admin            | Mengelola sistem, akun, dan seluruh hak akses  |
| Ketua                  | Mengawasi dan mengelola operasional organisasi |
| Sekretaris             | Mengelola administrasi dan informasi           |
| Bendahara              | Mengelola pencatatan keuangan                  |
| Koordinator Band       | Mengelola aktivitas grup band                  |
| Koordinator Inventaris | Mengelola inventaris dan peminjaman            |
| Anggota                | Mengakses informasi dan layanan anggota        |

### 8.2 Matriks Hak Akses Awal

Keterangan:

- **CRUD:** Membuat, membaca, memperbarui, dan menghapus sesuai aturan.
- **Read:** Hanya melihat.
- **Limited:** Akses terbatas sesuai kewenangan.
- **TBD:** Perlu persetujuan organisasi.

| Modul             | Super Admin | Ketua   | Sekretaris | Bendahara | Koordinator | Anggota |
| ----------------- | ----------- | ------- | ---------- | --------- | ----------- | ------- |
| Pengguna dan role | CRUD        | Read    | Limited    | Read      | -           | -       |
| Anggota           | CRUD        | Read    | CRUD       | Read      | Limited     | Limited |
| Grup band         | CRUD        | Limited | Limited    | Read      | Limited     | Read    |
| Keuangan          | CRUD        | Read    | Read       | CRUD      | -           | Read    |
| Penampilan        | CRUD        | Limited | CRUD       | Read      | Limited     | Read    |
| Latihan           | CRUD        | Limited | Limited    | Read      | Limited     | Read    |
| Piket             | CRUD        | Limited | Limited    | -         | Limited     | Read    |
| Presensi          | CRUD        | Read    | Limited    | -         | Limited     | Read    |
| Inventaris        | CRUD        | Read    | Read       | -         | Limited     | Read    |
| Peminjaman        | CRUD        | Read    | -          | -         | Limited     | Limited |
| Pengumuman        | CRUD        | Limited | CRUD       | -         | -           | Read    |
| Dashboard         | Read        | Read    | Read       | Read      | Read        | Read    |

Catatan:

- Matriks ini merupakan rancangan awal, bukan kebijakan final.
- Akses `Limited` harus didefinisikan secara spesifik sebelum implementasi.
- Hak akses harus diperiksa di backend.
- Anggota hanya boleh mengakses data pribadi atau informasi organisasi yang memang diperuntukkan bagi anggota.
- Penghapusan data transaksi dan riwayat penting harus dibatasi.

---

## 9. Ruang Lingkup Aplikasi

### 9.1 In Scope

Hal-hal yang termasuk dalam pengembangan:

- Aplikasi web responsif.
- Autentikasi dan manajemen pengguna.
- Pengelolaan anggota dan grup.
- Pencatatan kas bersama.
- Pengelolaan jadwal.
- Pengelolaan pengumuman.
- Presensi dan pembagian tugas.
- Pengelolaan inventaris.
- Peminjaman dan pengembalian alat.
- Dashboard berdasarkan role.
- Laporan dan rekap administrasi dasar.

### 9.2 Out of Scope

Fitur berikut tidak menjadi prioritas pada pengembangan awal:

- Aplikasi Android atau iOS native.
- Integrasi pembayaran otomatis.
- Sistem akuntansi profesional dengan standar akuntansi perusahaan.
- Integrasi perangkat keras presensi.
- Pelacakan lokasi anggota secara real-time.
- Sistem komunikasi instan seperti chat.
- Integrasi kompleks dengan sistem eksternal.
- Notifikasi push native.

Fitur di luar scope dapat dievaluasi kembali apabila kebutuhan organisasi meningkat.

---

## 10. Rekomendasi MVP

### 10.1 Definisi MVP

Minimum Viable Product (MVP) adalah versi awal aplikasi yang memiliki fitur inti untuk menyelesaikan masalah administrasi paling penting tanpa membangun seluruh fitur sekaligus.

MVP harus dapat digunakan secara nyata oleh pengurus dan anggota dalam skala terbatas.

### 10.2 Fitur MVP

| Modul       | Fitur Minimum                              |
| ----------- | ------------------------------------------ |
| Autentikasi | Login, logout, dan validasi hak akses      |
| Pengguna    | Pengelolaan akun dan role dasar            |
| Anggota     | Tambah, lihat, ubah, dan pencarian anggota |
| Grup band   | Pengelolaan grup dan keanggotaan           |
| Keuangan    | Pemasukan, pengeluaran, saldo, dan riwayat |
| Penampilan  | Tambah dan lihat jadwal                    |
| Latihan     | Tambah dan lihat jadwal                    |
| Pengumuman  | Membuat dan menampilkan pengumuman         |
| Dashboard   | Ringkasan informasi berdasarkan role       |

### 10.3 Fitur yang Ditunda

**Versi 1.1 — Aktivitas dan Kehadiran**

- Presensi anggota.
- Rekap kehadiran.
- Jadwal piket.
- Pembagian tugas.
- Status penyelesaian tugas.

**Versi 1.2 — Inventaris**

- Data inventaris.
- Peminjaman alat.
- Pengembalian alat.
- Riwayat peminjaman.
- Pemantauan kondisi alat.

**Versi 2.0 — Pengembangan Lanjutan**

- Pengelolaan setlist lagu.
- Kalender kegiatan terintegrasi.
- Notifikasi otomatis.
- Analitik aktivitas organisasi.
- Laporan lanjutan.
- Fitur tambahan berdasarkan evaluasi pengguna.

### 10.4 Kriteria MVP Siap Digunakan

MVP dianggap siap untuk uji coba apabila:

1. Pengguna dapat login dan mendapatkan akses sesuai role.
2. Pengurus dapat mengelola data anggota.
3. Pengurus dapat mengelola grup band.
4. Bendahara dapat mencatat transaksi dengan benar.
5. Saldo kas sesuai dengan transaksi yang tercatat.
6. Jadwal latihan dan penampilan dapat dibuat dan dilihat.
7. Pengumuman dapat dipublikasikan.
8. Anggota tidak dapat mengakses fungsi administratif tanpa izin.
9. Aplikasi dapat digunakan melalui perangkat mobile dan desktop.
10. Tidak ditemukan bug kritis pada alur utama.

---

## 11. Non-Functional Requirements

### 11.1 Performance

- Halaman utama ditargetkan dapat dimuat dalam sekitar 3–5 detik pada kondisi jaringan normal.
- Operasi baca dan tulis data harus menggunakan pendekatan yang efisien.
- Pengambilan data dilakukan secara terstruktur dan menghindari pembacaan seluruh spreadsheet secara berulang.
- Daftar data yang besar sebaiknya menggunakan pagination atau pembatasan jumlah data.

Target waktu merupakan sasaran awal dan perlu diuji pada kondisi penggunaan sebenarnya.

### 11.2 Security

- Hak akses harus divalidasi pada sisi server.
- Data sensitif tidak boleh hanya dilindungi melalui frontend.
- Kredensial pengguna tidak boleh disimpan sebagai plaintext.
- Pengguna hanya boleh mengakses data sesuai kewenangannya.
- Operasi penting harus memiliki validasi input.
- Perubahan data penting perlu dicatat dalam audit log.
- Metode autentikasi harus disesuaikan dengan mekanisme deployment Google Apps Script.

### 11.3 Reliability dan Data Integrity

- Setiap entitas utama harus memiliki ID unik.
- Relasi antar data harus konsisten.
- Sistem harus mencegah duplikasi transaksi dan presensi.
- Perubahan saldo dan stok harus menjaga konsistensi data.
- Operasi yang rentan terhadap akses bersamaan harus mempertimbangkan penggunaan mekanisme penguncian seperti `LockService`.
- Data penting harus memiliki mekanisme pencadangan.

### 11.4 Usability

- Antarmuka mudah dipahami oleh pengguna nonteknis.
- Navigasi konsisten.
- Tampilan responsif untuk ponsel, tablet, dan desktop.
- Formulir memiliki validasi dan pesan kesalahan yang jelas.
- Status data ditampilkan secara informatif.
- Informasi penting mudah ditemukan.

### 11.5 Maintainability

- Kode harus modular.
- Pemisahan frontend dan backend dilakukan secara jelas.
- Logika bisnis tidak boleh seluruhnya ditempatkan di file frontend.
- Struktur data dan konfigurasi harus terdokumentasi.
- Perubahan satu modul tidak boleh merusak modul lain.

### 11.6 Scalability

- Sistem harus mampu menangani skala awal 40–70 anggota dan 6–10 grup.
- Struktur data harus memungkinkan penambahan anggota dan grup.
- Implementasi harus memperhatikan kuota eksekusi Google Apps Script dan keterbatasan Google Sheets.
- Apabila kebutuhan berkembang melampaui kemampuan platform, migrasi database dapat dipertimbangkan pada masa mendatang.

### 11.7 Availability

- Ketersediaan layanan mengikuti layanan dan batasan infrastruktur Google Apps Script dan Google Sheets.
- Sistem harus menampilkan pesan yang jelas apabila layanan gagal diakses.
- Tidak menjanjikan ketersediaan 24/7 tanpa mempertimbangkan ketergantungan platform.

---

## 12. Success Metrics

Keberhasilan aplikasi akan dievaluasi berdasarkan indikator berikut.

| Indikator                       | Target Awal                                                     |
| ------------------------------- | --------------------------------------------------------------- |
| Digitalisasi data anggota       | Seluruh anggota aktif terdata                                   |
| Penggunaan aplikasi             | Mayoritas anggota aktif menggunakan aplikasi                    |
| Digitalisasi transaksi          | Seluruh transaksi baru dicatat melalui sistem setelah penerapan |
| Akurasi saldo                   | Saldo sistem sesuai dengan hasil verifikasi bendahara           |
| Pengelolaan jadwal              | Jadwal latihan dan penampilan terpusat                          |
| Pengelolaan pengumuman          | Informasi organisasi tersedia di aplikasi                       |
| Pengurangan administrasi manual | Waktu rekap lebih singkat dibanding proses sebelumnya           |
| Keamanan akses                  | Tidak ditemukan akses tidak sah pada pengujian                  |
| Stabilitas MVP                  | Tidak ada bug kritis pada alur utama                            |

Catatan:

- Target persentase adopsi dan pengurangan waktu administrasi perlu ditentukan setelah pengukuran kondisi awal.
- Target awal bukan jaminan hasil, tetapi tolok ukur evaluasi.

---

## 13. Asumsi dan Keputusan yang Perlu Dikonfirmasi

Bagian ini penting karena beberapa keputusan dapat memengaruhi desain database, arsitektur, dan implementasi.

| No. | Pertanyaan                                                                                | Status |
| --- | ----------------------------------------------------------------------------------------- | ------ |
| 1   | Apakah anggota menggunakan akun Google sekolah atau Gmail pribadi?                        | TBD    |
| 2   | Apakah login menggunakan akun Google atau sistem akun internal?                           | TBD    |
| 3   | Apakah anggota boleh bergabung dengan lebih dari satu grup band?                          | TBD    |
| 4   | Siapa yang berhak menambahkan dan menonaktifkan anggota?                                  | TBD    |
| 5   | Siapa yang boleh mencatat pemasukan dan pengeluaran?                                      | TBD    |
| 6   | Apakah pengeluaran memerlukan persetujuan ketua?                                          | TBD    |
| 7   | Apakah anggota dapat melihat seluruh detail transaksi kas?                                | TBD    |
| 8   | Bagaimana mekanisme pengisian presensi: oleh pengurus, anggota sendiri, atau kombinasi?   | TBD    |
| 9   | Siapa yang berhak mengubah data presensi?                                                 | TBD    |
| 10  | Apakah anggota dapat mengajukan peminjaman alat sendiri?                                  | TBD    |
| 11  | Siapa yang menyetujui peminjaman dan pengembalian alat?                                   | TBD    |
| 12  | Apakah satu akun dapat memiliki beberapa role?                                            | TBD    |
| 13  | Apakah perlu persetujuan pembina atau pihak sekolah untuk transaksi tertentu?             | TBD    |
| 14  | Apakah aplikasi hanya digunakan selama masa keanggotaan aktif atau juga menyimpan alumni? | TBD    |
| 15  | Apakah aplikasi perlu menyediakan ekspor laporan PDF atau Excel sejak awal?               | TBD    |

### 13.1 Asumsi Teknologi

- Google Apps Script digunakan sebagai backend dan platform deployment.
- Google Sheets digunakan sebagai database awal.
- HTML, CSS, dan JavaScript digunakan untuk frontend.
- Komunikasi frontend dan backend menggunakan mekanisme yang didukung Apps Script, seperti `google.script.run`.
- Google Drive dapat digunakan untuk menyimpan bukti transaksi atau file pendukung apabila diperlukan.
- Penggunaan Google Calendar dan layanan Google lainnya merupakan pengembangan opsional.
- Arsitektur harus mempertimbangkan kuota Apps Script, batas Google Sheets, dan akses bersamaan.

### 13.2 Risiko Teknis

| Risiko                         | Dampak                              | Mitigasi                                           |
| ------------------------------ | ----------------------------------- | -------------------------------------------------- |
| Kuota Apps Script              | Operasi gagal atau tertunda         | Optimasi operasi dan pembatasan pemanggilan        |
| Google Sheets sebagai database | Performa menurun jika data membesar | Batch read/write, cache, dan struktur data efisien |
| Akses bersamaan                | Data tidak konsisten                | Validasi dan LockService                           |
| Konfigurasi autentikasi        | Anggota tidak dapat login           | Uji metode autentikasi sebelum implementasi        |
| Kesalahan hak akses            | Kebocoran atau perubahan data       | Validasi otorisasi pada backend                    |
| Kesalahan input                | Data tidak valid                    | Validasi server dan frontend                       |
| Kehilangan data                | Administrasi terganggu              | Backup berkala                                     |

---

## 14. Product Principles

Seluruh pengembangan harus mengikuti prinsip berikut:

1. **Simplicity First:** Utamakan fitur yang benar-benar dibutuhkan.
2. **Centralized Data:** Data organisasi dikelola melalui satu sumber terpusat.
3. **Role-Based Access:** Setiap pengguna hanya mendapatkan akses sesuai kewenangannya.
4. **Data Integrity:** Riwayat transaksi dan perubahan data penting harus dapat dipertanggungjawabkan.
5. **Mobile First:** Aplikasi harus nyaman digunakan melalui ponsel.
6. **Maintainable Architecture:** Kode dan struktur aplikasi harus mudah dipahami serta dikembangkan.
7. **Incremental Development:** Fitur dikembangkan dan diuji secara bertahap.
8. **User-Centered:** Keputusan desain harus mempertimbangkan kebutuhan anggota dan pengurus.

---

## 15. Definition of Done

Sebuah fitur dianggap selesai apabila:

- Kebutuhan dan alur bisnisnya sudah jelas.
- Implementasi sesuai dokumentasi.
- Validasi input tersedia.
- Otorisasi backend diterapkan.
- Kondisi berhasil dan gagal ditangani.
- Tidak merusak fitur lain.
- Pengujian fungsional telah dilakukan.
- Tampilan responsif.
- Tidak terdapat bug kritis yang diketahui.
- Perubahan terdokumentasi apabila memengaruhi struktur atau perilaku sistem.

---

## 16. Penutup

PRD ini menjadi dasar awal pengembangan Sistem Informasi Manajemen Ekstrakurikuler Band.

Pengembangan akan dilakukan secara bertahap dengan mengutamakan kebutuhan operasional utama melalui MVP. Fitur lanjutan baru akan diimplementasikan setelah fitur inti stabil dan kebutuhan organisasi tervalidasi.

Dokumen ini dapat diperbarui apabila terdapat perubahan kebutuhan, keputusan organisasi, atau temuan selama proses pengembangan.

**Dokumen:** PRD.md  
**Versi:** 1.0  
**Status:** Draft — Menunggu validasi kebutuhan organisasi
