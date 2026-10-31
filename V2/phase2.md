# 🏍️ Motorku V2 — Phase 2: Dual-Metric Wear Engine & Predictive Maintenance Timeline
> **Dokumen Spesifikasi Teknis & Desain Arsitektur Produk**  
> **Status:** Siap Diimplementasikan (Membangun di atas Phase 1)  
> **Fokus Utama:** Mesin Keausan Dual-Metrik (KM + Waktu/Bulan) di `/dashboard`, Estimator Laju Odometer Harian, Proyeksi Tanggal Servis di Kalender, Paket Rekomendasi Cerdas (*Smart Service Bundling*), Wizard Pencatatan Servis Masa Lalu (*Retroactive Onboarding*), dan Dialog Penanganan Anomali/Lonjakan KM (Typo vs Lupa Update).

---

## 1. Latar Belakang & Analisis Masalah UX

### 1.1 Kebutuhan Mesin Prediktif Dual-Metrik
Pelumas dan cairan motor rusak oleh dua hal: jarak tempuh gesekan (KM) dan oksidasi waktu (Bulan). Phase 2 menghadirkan kalkulasi cerdas berbasis aturan pabrikan: **"Tiap 2.000 KM atau 2 Bulan, mana yang tercapai lebih dulu"**.

### 1.2 Penanganan Khusus Anomali Odometer (Typo vs Lupa Update Berbulan-bulan)
Pengguna manusia sering salah ketik (*typo*) atau justru baru ingat membuka aplikasi setelah berbulan-bulan motor dipakai. Jika sistem langsung memproses angka anomali tanpa konfirmasi, rumus prediksi akan rusak atau memicu kepanikan pengguna karena indikator merah tiba-tiba menyala di semua komponen.

Oleh karena itu, Phase 2 menyematkan **Dialog Validasi Konfirmasi Edukatif** yang ramah dan jelas mengenai dampaknya.

---

## 2. Logika Penanganan Anomali Odometer (`odometerValidator.js`)

### 2.1 Skenario A: Angka KM Menurun (Potensi Typo)
* **Kondisi:** KM baru diinput < KM servis terakhir yang tercatat.
* **Tampilan Modal:**
  ```
  ┌─────────────────────────────────────────────────────────┐
  │ ⚠️ ODOMETER LEBIH RENDAH                                │
  │ Angka yang kamu masukkan (1.500 KM) lebih kecil dari   │
  │ catatan servis terakhirmu (15.000 KM).                  │
  │                                                         │
  │ Apakah kamu salah ketik angka, atau baru saja mengganti │
  │ spidometer motor baru?                                  │
  │                                                         │
  │ [ Koreksi Angka ]      [ Lanjutkan (Spidometer Baru) ]  │
  └─────────────────────────────────────────────────────────┘
  ```

### 2.2 Skenario B: Lonjakan KM Drastis (Lupa Update Berbulan-bulan)
* **Kondisi:** KM baru bertambah > 2.000 KM dari catatan terakhir dalam waktu singkat.
* **Tampilan Modal Konfirmasi & Edukasi Dampak:**
  ```
  ┌─────────────────────────────────────────────────────────┐
  │ ℹ️ KONFIRMASI PEMBARUAN ODOMETER                        │
  │ Odometer motormu bertambah cukup jauh (+3.500 KM).      │
  │ Apakah kamu baru sempat memperbarui setelah beberapa    │
  │ bulan?                                                  │
  │                                                         │
  │ ⚠️ Dampak Pembaruan:                                    │
  │ Beberapa komponen (seperti oli mesin & oli gardan)      │
  │ mungkin akan langsung berstatus 'Waktunya Ganti'        │
  │ atau 'Lewat Jadwal' sesuai jarak tempuh baru ini.       │
  │                                                         │
  │ [ Periksa Ulang ]           [ Ya, Angka Sudah Benar ➔ ] │
  └─────────────────────────────────────────────────────────┘
  ```

---

## 3. Algoritma Kalkulasi Cerdas di `/dashboard`

### 3.1 Estimator Laju Harian (`avgDailyKm`)
Menghitung rata-rata KM per hari dari riwayat pembaruan odometer di IndexedDB untuk memproyeksikan tanggal jatuh tempo servis di kalender.

### 3.2 Dynamic Degradation Scoring (`wearEngine.js`)
Mengevaluasi keausan berbasis formula:
$$\text{wearPercent} = \max(\text{wearByKm}, \text{wearByTime})$$
Komponen akan memicu status *Warning* atau *Overdue* jika batas KM tercapai **atau** batas bulan terlampaui.

---

## 4. Desain Antarmuka & User Flow di `/dashboard`

### 4.1 Quick Odometer Sync di Header Dashboard
Tombol edit pensil di samping angka KM untuk memperbarui spidometer kapan saja dalam 5 detik.

### 4.2 Predictive Timeline View ("Proyeksi Servis")
Linimasa yang memperlihatkan perkiraan tanggal servis berikutnya di kalender:
* Contoh: *"Ganti Oli Mesin diperkirakan 18 November 2026 (18 hari lagi)"*.
* Opsi ekspor jadwal kalender `.ics` langsung ke ponsel.

### 4.3 Smart Service Bundling ("Sekalian Servis Aja!")
Jika oli mesin wajib diganti dan CVT tersisa <500 KM, sistem menyarankan pengerjaan serentak agar hemat ongkos bongkar dan waktu ke bengkel.

### 4.4 Retroactive Setup Wizard ("Catat Servis Lalu")
Panduan 3 langkah bagi pengguna baru untuk memasukkan baseline servis terakhir mereka.

---

## 5. Rincian Komponen Teknis Baru

| File Path | Tipe | Deskripsi & Tanggung Jawab |
| :--- | :--- | :--- |
| `src/utils/predictiveEngine.js` | Business Logic | Menghitung rata-rata laju harian dan proyeksi tanggal kalender. |
| `src/utils/odometerValidator.js` | Business Logic | Validasi anomali KM (penurunan angka vs lonjakan drastis). |
| `src/components/v2/OdometerAnomalyModal.jsx` | UI Modal | Dialog konfirmasi edukasi dampak lonjakan KM. |
| `src/components/v2/PredictiveTimeline.jsx` | UI Component | Tampilan visual linimasa masa depan terurut tanggal. |
| `src/components/v2/SmartBundleCard.jsx` | UI Component | Kartu rekomendasi pengerjaan servis bersamaan. |
| `src/components/v2/RetroactiveWizardModal.jsx` | UI Modal | Panduan 3 langkah setting awal riwayat servis masa lalu. |

---

## 6. Kriteria Keberhasilan & Uji Validasi (Acceptance Criteria)

- [ ] **Validasi KM Bekerja:** Pengguna yang salah ketik angka lebih kecil dicegah dengan modal peringatan yang jelas.
- [ ] **Edukasi Dampak Lonjakan:** Jika KM melonjak >2.000 KM, modal konfirmasi menampilkan penjelasan dampak perubahan status komponen sebelum data disimpan.
- [ ] **Dual-Metric Akurat:** Oli mesin berumur >60 hari langsung berstatus kuning/merah meskipun KM motor belum mencapai batas interval.
- [ ] **Smart Bundling Relevan:** Rekomendasi servis sekalian hanya muncul jika komponen lain berada dalam rentang toleransi efisiensi bengkel.
