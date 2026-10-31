# 🏍️ Motorku V2 — Phase 3: Sustainable Export, Sanitized Import & Device Transfer via QR
> **Dokumen Spesifikasi Teknis & Desain Arsitektur Produk**  
> **Status:** Siap Diimplementasikan (Puncak Evolusi V2)  
> **Fokus Utama:** Floating Pill Bottom Bar (Capsule Sticking Style), Ekspor Excel Murni (`xlsx` / SheetJS), Ekspor Paspor PDF Vektor Tajam (`jspdf` + `jspdf-autotable`), Pelacak Biaya Suku Cadang/Jasa, Sanitasi Validasi Impor Skema Menggunakan **Zod**, dan Pindah Perangkat 100% Gratis via **Scan QR Code**.

---

## 1. Latar Belakang & Analisis Masalah UX

### 1.1 Menghilangkan Masalah Teknis Klasik Dokumen & Ekspor
* **Excel Indonesia Fix:** File `.csv` sering bermasalah di Excel Windows (separator titik koma vs koma serta format mata uang Rupiah yang kacau). Solusinya: gunakan library **`xlsx` (SheetJS)** untuk membuat file `.xlsx` murni dengan tipe data angka/currency asli dan rumus sum otomatis.
* **PDF Tajam & Presisi (Tanpa Blur):** Hindari `html2canvas` yang membuat teks buram di HP atau `window.print()` yang memotong margin. Gunakan **`jspdf` + `jspdf-autotable`** untuk dokumen PDF vektor yang tajam, bisa dicopy, dan pas dengan format A4.
* **Keamanan Data Tanpa Server:** Mengimpor file JSON dari luar berisiko merusak state React jika tipe data salah atau disusupi skrip. Solusinya: validasi skema ketat menggunakan **Zod**.
* **Pindah Device Paling Mudah (Scan QR):** Karena data dibatasi 1 motor tanpa foto (ukuran ringkas <100 KB), data dapat dikompresi dan ditampilkan sebagai **QR Code** di layar HP lama, lalu di-scan langsung oleh HP baru dalam 2 detik tanpa unduh file dan tanpa server (Rp 0).

### 1.2 Navigasi Melayang: Floating Pill Capsule Style
Untuk navigasi antar tab di `/dashboard` pada layar smartphone, digunakan elemen navigasi mengambang (*floating navbar*) dengan aturan desain khusus:
* **Sticking Style & Bentuk:** Bentuk kapsul membulat penuh (*pill shape / rounded-full*) yang mengambang sekitar 16px (`bottom-4`) di atas tepi bawah layar HP, berposisi presisi di tengah (`fixed bottom-4 left-1/2 -translate-x-1/2`).
* **Sistem Pewarnaan Brand Motorku (Anti-Liquid Glass):**  
  Tidak menggunakan efek liquid glass warna-warni yang silau atau blur norak. Pewarnaan murni menggunakan sistem warna Motorku yang tenang:
  * Latar belakang: `bg-canvas` bersih.
  * Border: `border border-hairline` (1px halus).
  * Bayangan: Bayangan lembut minimalis (`shadow-lg`).
  * Tab Aktif: Aksen `text-signature-coral` dengan indikator dot atau latar peach redup.

---

## 2. Arsitektur Sanitasi & Validasi Impor Menggunakan Zod (`importValidator.js`)

Mencegah aplikasi crash akibat file korup atau salah tipe data:

```javascript
// src/utils/importValidator.js
import { z } from 'zod';

export const ServiceLogSchema = z.object({
  id: z.string(),
  taskId: z.string(),
  taskName: z.string(),
  category: z.string(),
  km: z.number().int().nonnegative(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}/), // Format YYYY-MM-DD
  workshop: z.string().optional().default(''),
  notes: z.string().optional().default(''),
  cost: z.object({
    parts: z.number().nonnegative().default(0),
    labor: z.number().nonnegative().default(0),
    total: z.number().nonnegative().default(0)
  }).optional()
});

export const MotorDataSchema = z.object({
  version: z.string(),
  id: z.string(),
  type: z.string(),
  name: z.string(),
  currentKm: z.number().int().nonnegative(),
  lastOdometerUpdate: z.string(),
  healthStatus: z.record(z.any()),
  serviceLogs: z.array(ServiceLogSchema)
});

export function validateImportedData(rawJson) {
  try {
    const parsed = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
    const result = MotorDataSchema.safeParse(parsed);
    if (!result.success) {
      return {
        isValid: false,
        error: 'Struktur data tidak sesuai standar Motorku V2. ' + result.error.errors[0]?.message
      };
    }
    return { isValid: true, data: result.data };
  } catch {
    return { isValid: false, error: 'File bukan format JSON yang valid.' };
  }
}
```

---

## 3. Spesifikasi Ekspor Berkelanjutan (Excel & PDF)

### 3.1 Generator Excel Murni (`exportExcel.js` via SheetJS / `xlsx`)
Menghasilkan file `.xlsx` dengan format kolom terstandarisasi:
* **Kolom:** No, Tanggal Servis, Odometer (KM), Kategori, Jenis Servis, Suku Cadang, Bengkel, Biaya Sparepart (Rp), Biaya Jasa (Rp), Total Biaya (Rp), Catatan.
* Tipe kolom biaya diset sebagai `type: 'n'` (Number) dengan format tampilan Rupiah.
* Baris terakhir memuat formula `=SUM(J2:J[N])` untuk total biaya riil.

### 3.2 Generator Paspor Servis Resmi PDF (`exportPdf.js` via `jspdf` + `autotable`)
* **Ukuran Kertas:** A4 Portrait.
* **Header:** Judul Resmi *"Buku Catatan Perawatan Mandiri — Motorku Log"*, Nama Motor, Tanggal Terakhir Servis, KM Saat Ini.
* **Tabel Kesehatan Komponen:** Ringkasan status 4 pilar mesin (Oli Mesin, Oli Gardan, Coolant, Servis Rutin).
* **Tabel Riwayat Servis:** Garis grid profesional, kolom tanggal, KM, bengkel, suku cadang, dan catatan.
* **Footer:** Cap stempel digital transparan *"Terekam Mandiri Secara Berkala via Motorku"*.

---

## 4. Mekanisme Pindah Device via Scan QR Code

### 4.1 Cara Kerja 100% Client-Side (Rp 0 & Bebas Server):
1. **Di HP Lama:**
   * Masuk ke menu **"Pindah Perangkat"** di `/dashboard`.
   * Klik tombol **"Tampilkan QR Code Pindah HP"**.
   * Sistem mengompresi data JSON motor aktif dengan `lz-string` dan merendernya menjadi gambar QR Code di layar.
2. **Di HP Baru:**
   * Buka Motorku di browser HP baru -> Buka `/dashboard` -> Menu **"Pindah Perangkat"**.
   * Klik **"Scan QR dari HP Lama"** (menggunakan library kamera web seperti `html5-qrcode`).
   * Arahkan kamera ke layar HP lama.
   * Data terbaca, divalidasi dengan Zod, dan langsung tersimpan di IndexedDB HP baru. Selesai dalam 2 detik!

---

## 5. Rincian Komponen Teknis Baru

| File Path | Tipe | Deskripsi & Tanggung Jawab |
| :--- | :--- | :--- |
| `src/components/v2/FloatingBottomNav.jsx` | UI Component | Navigasi melayang bentuk pill kapsul bulat (`rounded-full fixed bottom-4`) dengan palet kanvas Motorku. |
| `src/utils/exportExcel.js` | Utility | Generator file `.xlsx` menggunakan library `xlsx` (SheetJS). |
| `src/utils/exportPdf.js` | Utility | Generator dokumen PDF tajam menggunakan `jspdf` & `jspdf-autotable`. |
| `src/utils/importValidator.js` | Utility | Validator sanitasi skema impor menggunakan `zod`. |
| `src/components/v2/QrTransferModal.jsx` | UI Modal | Dialog penampil QR Code di HP lama dan scanner kamera di HP baru. |
| `src/components/v2/ExpenseAnalyticsCard.jsx` | UI Component | Kartu ringkasan total biaya perawatan dan rasio biaya per KM. |

---

## 6. Kriteria Keberhasilan & Uji Validasi (Acceptance Criteria)

- [ ] **Floating Pill Nyaman:** Navbar melayang berbentuk kapsul bulat pas di area jempol layar smartphone dan tidak menutupi tombol konten terbawah (diberi bottom padding kompensasi `pb-24`).
- [ ] **Excel Valid:** File `.xlsx` dapat dibuka di Microsoft Excel Windows tanpa eror separator dan angka biaya langsung bisa dihitung otomatis.
- [ ] **PDF Tajam:** Dokumen PDF paspor servis tercetak tajam dalam format A4, tidak buram, dan teks dapat diseleksi/dicopy.
- [ ] **Sanitasi Zod Bekerja:** File impor dengan tipe data salah (misal KM berisi teks) langsung ditolak dengan notifikasi eror yang jelas.
- [ ] **Transfer QR Cepat:** Memindahkan data dari satu HP ke HP lain via scan kamera berhasil dalam hitungan detik tanpa perantara server backend.
