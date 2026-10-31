# 🚀 Motorku V2: Panduan Agung & Master Roadmap Elevasi Produk
> **Master Blueprint & Arsitektur Transformasi Sistem Perawatan Motor Digital**  
> **Folder:** `V2/`  
> **Dokumen Terkait:** [phase1.md](file:///d:/Dokumen/SaaS%20with%20AI/Motorcare/V2/phase1.md) • [phase2.md](file:///d:/Dokumen/SaaS%20with%20AI/Motorcare/V2/phase2.md) • [phase3.md](file:///d:/Dokumen/SaaS%20with%20AI/Motorcare/V2/phase3.md)

---

## 1. Eksekutif Ringkasan: Tiga Pilar Arsitektur Motorku V2

Motorku versi 1 (V1) telah membuktikan kekuatannya sebagai alat rekomendasi servis berbasis kecerdasan pabrikan yang menyajikan panduan cepat untuk 20 tipe motor.

Pada elevasi **Motorku V2**, tiga pilar arsitektur fundamental ditetapkan:

### 1.1 Pemisahan Jalur: Homepage Kalkulator Cepat vs Dashboard Pribadi
* **Homepage (`/`):** Tetap menjadi kalkulator sederhana sekali pakai. Tidak dipenuhi form panjang dan tidak menyimpan riwayat.
* **Ajakan Ringkas di Homepage (Tanpa AI-Slop, <= 10 Kata):**  
  Tepat di bawah kontainer form kalkulator:
  > *"Mau catat riwayat servis motormu? Buka Dashboard"*  
  > Tombol: `[ Buka Dashboard Motorku ➔ ]`
* **Dashboard Terpusat di `[link]/dashboard`:**  
  Ruang pribadi untuk 1 motor aktif: memantau sisa umur oli mesin, oli gardan, coolant, mencatat tanggal/KM servis, kalender prediksi, hingga ekspor dokumen resmi.

### 1.2 Penyimpanan Kuat di IndexedDB Lokal (`idb-keyval`) — 100% Gratis & Tanpa Akun
* **Zero-Account & Zero-Cost (Rp 0):** Tidak perlu registrasi, email, atau password.
* **Aman & Tahan Hapus:** Menggunakan **IndexedDB** melalui library ringan **`idb-keyval`** (600 bytes) dipadukan dengan `navigator.storage.persist()`, menghilangkan risiko data terhapus otomatis oleh browser Safari iOS/Android.

### 1.3 Aspek Sustainable, Sanitasi Skema & Pindah Device via QR Code
1. **Migration Runner Dinamis:** Data dilengkapi `version: "2.0"` dengan fungsi runner terpusat untuk transisi mulus ke versi berikutnya tanpa risiko crash.
2. **Ekspor Excel Asli (`.xlsx` via SheetJS):** Menghindari masalah separator titik koma dan format rupiah kacau di Excel Windows.
3. **Ekspor PDF Tajam (`jspdf` + `jspdf-autotable`):** Paspor servis A4 vektor tajam anti-buram.
4. **Sanitasi Impor Menggunakan Zod:** Memastikan file impor lolos verifikasi tipe data dan aman dari script jahat.
5. **Pindah Device Instan via Scan QR Code:** Mengompresi data 1 motor teks menjadi QR Code di layar HP lama, lalu di-scan oleh HP baru dalam 2 detik tanpa server backend.

---

## 2. Standar Desain UI & Rambu-Rambu Humanis V2 (Anti AI-Slop)

Seluruh implementasi V2 wajib mematuhi 8 pakem desain berikut:

1. **Mobile-First Centered:**  
   Tata letak diprioritaskan penuh untuk layar smartphone (`max-w-md mx-auto` / maks 448px). Semua target sentuh tombol minimal **44px × 44px** (ramah jempol).
2. **Anti Card-Nesting (Haram Kartu di Dalam Kartu):**  
   Dilarang keras membungkus komponen dalam kartu lalu memasukkannya ke kartu lain. Gunakan *Single-Surface Layout*: satu kartu bersih dengan pembatas garis tipis horizontal (*hairline divider*).
3. **Informasi Mengalir Sederhana (Bukan Panel MID yang Ramai):**  
   Informasi disusun mengalir vertikal yang santai dan mudah dibaca sambil jalan, persis seperti kesederhanaan `MotorDetail.jsx` saat ini.
4. **Sistem Spacing Humanis Kelipatan 4px (Diterjemahkan ke REM):**
   * `4px` = `0.25rem` (`p-1`, `gap-1`) — Padding badge mikro & jarak ikon ke teks.
   * `8px` = `0.5rem` (`p-2`, `gap-2`) — Jarak elemen dalam 1 baris input.
   * `12px` = `0.75rem` (`p-3`, `gap-3`) — Padding tombol ringkas.
   * `16px` = `1rem` (`p-4`, `gap-4`) — Padding standar kontainer konten mobile.
   * `20px` = `1.25rem` (`p-5`, `gap-5`) — Padding kartu utama yang lega.
   * `24px` = `1.5rem` (`p-6`, `gap-6`) — Jarak pemisah antar section besar.
   * `32px` = `2rem` (`p-8`, `gap-8`) — Margin pemisah blok halaman.
5. **Zero Ilustrasi Vektor/3D AI Generik:**  
   Tidak ada robot lucu atau motor kartun melayang. Hanya gunakan ikon SVG teknis bergaris tipis (`stroke-width: 1.5px`) dan tipografi berbobot.
6. **Anti-Form Fatigue (Progressive Disclosure):**  
   Default pencatatan servis cukup **1 ketukan** ("Simpan untuk KM & Tanggal Hari Ini"). Form opsional (merek oli, bengkel) tersembunyi di balik accordion.
7. **100% Reuse Branding & UI Eksisting:**  
   Menggunakan kembali class `.btn-primary`, `.btn-secondary`, `bg-canvas`, `border-hairline`, `text-signature-coral`, dan modal pattern `MaintenanceGuideModal.jsx`.
8. **Floating Bottom Elements (Pill / Capsule Sticking Style):**  
   Elemen melayang (seperti Bottom Nav di `/dashboard`) menggunakan bentuk kapsul lonjong membulat (*pill shape / rounded-full*) yang mengambang di atas bawah layar (`fixed bottom-4 left-1/2 -translate-x-1/2 shadow-lg`).  
   *Pewarnaan tetap mengikuti identitas Motorku:* permukaan `bg-canvas`, border tipis `border border-hairline`, dan aksen aktif `signature-coral` (tanpa efek liquid glass neon).

---

## 3. Peta Perjalanan 3 Phase Elevasi V2

```
┌────────────────────────────────────────────────────────────────────────┐
│                        TRILOGI ELEVASI MOTORKU V2                      │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│   PHASE 1: THE CORE TRACKING FOUNDATION & DIGITAL SERVICE PASSPORT     │
│   "Fondasi IndexedDB, Migration Runner & Buku Servis 1 Motor"         │
│   • Rute Baru: [link]/dashboard sebagai Hub Pribadi Tanpa Akun         │
│   • CTA Ringkas di Bawah Form Homepage (<= 10 kata)                    │
│   • Database IndexedDB Lokal (idb-keyval) + Skema version: "2.0"       │
│   • Modul Migration Runner Tersentralisasi                             │
│   • Quick-Log Sheet 1-Ketukan (KM & Tanggal)                           │
│   • 4 Kartu Kesehatan Komponen (Oli Mesin, Gardan, Coolant, Servis)   │
│   • Batasan: Fokus 1 Motor Aktif & Tanpa Fitur Upload Foto            │
│                                                                        │
│                                   │                                    │
│                                   ▼                                    │
│                                                                        │
│   PHASE 2: DUAL-METRIC WEAR ENGINE & PREDICTIVE MAINTENANCE TIMELINE   │
│   "Keausan Dual-Metrik, Proyeksi Kalender & Validasi Anomali KM"       │
│   • Mesin Dual-Metrik: Batas KM vs Batas Waktu (Oli 2 Bulan / 2.000KM) │
│   • Estimator Laju Odometer Harian (KM/hari)                           │
│   • Proyeksi Kalender Servis Masa Depan (Predictive Timeline)          │
│   • Smart Service Bundling ("Sekalian Servis Aja!")                   │
│   • Quick Odometer Sync di Header Dashboard                            │
│   • Dialog Edukatif Lonjakan KM (Membedakan Typo vs Lupa Update)       │
│   • Wizard Pencatatan Servis Masa Lalu (Retroactive Onboarding)        │
│                                                                        │
│                                   │                                    │
│                                   ▼                                    │
│                                                                        │
│   PHASE 3: SUSTAINABLE EXPORT, SANITIZED IMPORT & QR DEVICE TRANSFER  │
│   "Ekspor Excel Murni, PDF Tajam, Sanitasi Zod & Pindah HP via QR"     │
│   • Floating Pill Bottom Nav (Kapsul Melayang Bergaya Humanis)         │
│   • Pelacak Biaya Suku Cadang & Ongkos Bengkel (Rp/KM)                 │
│   • Ekspor Excel Murni (.xlsx via SheetJS) Lengkap Rumus SUM Otomatis  │
│   • Paspor Servis Resmi PDF Vektor Tajam (jspdf + jspdf-autotable)     │
│   • Sanitasi Validasi File Impor Skema Menggunakan Zod                 │
│   • Pindah Device 100% Client-Side via Scan QR Code Antar Layar HP     │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Tampilan Gateway CTA di Homepage (`/`)

Sesuai arahan agar tidak bertele-tele, di bawah form kalkulator utama disematkan kartu elegan dan ringkas:

```
┌────────────────────────────────────────────────────────┐
│  FORM KALKULATOR CEPAT                                 │
│  [Pilih Merk] [Pilih Tipe Motor] [Masukkan Odometer]   │
│  [ Cek Jadwal Servis Sekarang → ]                      │
└────────────────────────────────────────────────────────┘

──────────────────────────────────────────────────────────

┌────────────────────────────────────────────────────────┐
│  Mau catat riwayat servis motormu? Buka Dashboard      │
│  [ Buka Dashboard Motorku ➔ ]                          │
└────────────────────────────────────────────────────────┘
```

---

## 5. Kesimpulan & Status Kesiapan

Seluruh dokumen di folder [`V2/`](file:///d:/Dokumen/SaaS%20with%20AI/Motorcare/V2) telah diselaraskan dengan kebutuhan nyata:
* **Zero Cost (Rp 0):** Tanpa server dan tanpa biaya bulanan database.
* **Mobile-First & Clean UI:** Tanpa card-nesting, spacing kelipatan 4px humanis, dan floating pill bottom bar.
* **Tahan Banting:** IndexedDB menjaga data tidak terhapus, Migration Runner menjaga aplikasi tidak crash saat update versi, dan Zod menjaga data tidak korup.
* **Praktis:** Pindah HP cukup dengan scan QR code di layar.
* **Bersih:** Homepage tetap menjadi kalkulator kilat yang simpel.

Dokumen master dan seluruh phase siap dieksekusi ke dalam kode kapan saja!
