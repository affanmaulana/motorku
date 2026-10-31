# 🏍️ Motorku V2 — Phase 1: The Core Tracking Foundation & Digital Service Passport
> **Dokumen Spesifikasi Teknis & Desain Arsitektur Produk**  
> **Status:** Siap Diimplementasikan  
> **Fokus Utama:** Pemisahan Rute Homepage (`/`) vs Dashboard (`/dashboard`), Penyimpanan Kuat IndexedDB (`idb-keyval`), Migration Runner Tersentralisasi (Versioning Skema), Batasan 1 Motor Tanpa Foto, Pencatatan Servis berbasis KM & Tanggal, Kartu Kesehatan Komponen (*Health Cards*), dan Buku Servis Digital.

---

## 1. Latar Belakang & Filosofi Arsitektur

### 1.1 Pemisahan Tegas: Homepage Kalkulator Cepat vs Dashboard Pribadi
Aplikasi melayani dua kebutuhan yang berdiri sendiri:
* **Homepage (`/`):** Kalkulator sederhana sekali pakai. Pengguna memilih merk, model, dan KM untuk melihat rekomendasi kilat tanpa menyimpan sesi.
* **Tombol Masuk Dashboard di Homepage:** Kartu ajakan singkat di bawah form kalkulator (di luar kontainer form):
  > *"Mau catat riwayat servis motormu? Buka Dashboard"*  
  > Tombol: `[ Buka Dashboard Motorku ➔ ]`
* **Dashboard (`/dashboard`):** Ruang pribadi pengguna untuk memantau 1 motor aktif, mencatat riwayat tanggal/KM servis, melihat sisa umur oli, dan mencetak laporan tanpa akun login.

### 1.2 Mengapa Memakai IndexedDB (`idb-keyval`) Sejak Phase 1?
Daripada memakai `localStorage` yang rentan terhapus otomatis oleh pembersihan browser (terutama Safari iOS setelah 7 hari) dan dibatasi 5 MB, Phase 1 langsung menggunakan **IndexedDB lokal** melalui library ultra-ringan **`idb-keyval`** (hanya 600 bytes):
* **Gratis 100% (Rp 0):** Berjalan di browser pengguna, tanpa server/cloud.
* **Tahan Hapus:** Dipadukan dengan `navigator.storage.persist()`.
* **Sintaks Simpel:** Async/await yang sangat bersih mirip localStorage.

### 1.3 Ruang Lingkup Phase 1
* **Fokus 1 Motor Aktif:** Menghindari kerumitan switching multi-motor di awal.
* **Tanpa Upload Foto:** Menjaga ukuran data super kecil (<100 KB) dan performa instan.

---

## 2. Arsitektur Data & Migration Runner Tersentralisasi

Setiap data yang disimpan wajib memiliki field `version: "2.0"`.

### 2.1 Skema Data di IndexedDB (`idb-keyval`) — Kunci: `motorku_active_vehicle`
```json
{
  "version": "2.0",
  "id": "motor-active",
  "type": "beat-esp",
  "name": "Honda BeAT eSP (2020-2024)",
  "currentKm": 10500,
  "lastOdometerUpdate": "2026-10-31T09:00:00.000Z",
  "healthStatus": {
    "engine_oil": {
      "lastReplacedKm": 10000,
      "lastReplacedDate": "2026-10-01",
      "intervalKm": 2000,
      "status": "safe"
    },
    "transmission_oil": {
      "lastReplacedKm": 8000,
      "lastReplacedDate": "2026-08-15",
      "intervalKm": 8000,
      "status": "safe"
    },
    "coolant": {
      "lastReplacedKm": null,
      "lastReplacedDate": null,
      "intervalKm": 12000,
      "status": "not_applicable"
    },
    "general_service": {
      "lastReplacedKm": 8000,
      "lastReplacedDate": "2026-08-15",
      "intervalKm": 4000,
      "status": "warning"
    }
  },
  "serviceLogs": [
    {
      "id": "log-001",
      "taskId": "engine_oil",
      "taskName": "Ganti Oli Mesin",
      "category": "fluids",
      "km": 10000,
      "date": "2026-10-01",
      "notes": "MPX2 10W-30 (650 ml)",
      "workshop": "AHASS Setia Budi",
      "createdAt": "2026-10-01T10:30:00.000Z"
    }
  ]
}
```

### 2.2 Modul Migration Runner Tersentralisasi (`migrationRunner.js`)
Mencegah bug `undefined` atau `NaN` jika di masa depan ada penambahan field baru (misal V2.1 atau V2.2):

```javascript
// src/utils/migrationRunner.js
export function runMigrations(rawData) {
  if (!rawData) return null;
  let data = { ...rawData };

  // Migrasi V1 (format lama motorkuData tanpa version) ke V2.0
  if (!data.version) {
    data = {
      version: '2.0',
      id: 'motor-active',
      type: data.type || 'beat-esp',
      name: data.modelName || 'Motor Saya',
      currentKm: Number(data.km) || 0,
      lastOdometerUpdate: new Date().toISOString(),
      healthStatus: {
        engine_oil: { lastReplacedKm: null, lastReplacedDate: null, intervalKm: 2000, status: 'unknown' },
        transmission_oil: { lastReplacedKm: null, lastReplacedDate: null, intervalKm: 8000, status: 'unknown' },
        coolant: { lastReplacedKm: null, lastReplacedDate: null, intervalKm: 12000, status: 'unknown' },
        general_service: { lastReplacedKm: null, lastReplacedDate: null, intervalKm: 4000, status: 'unknown' }
      },
      serviceLogs: []
    };
  }

  // Hook Migrasi Mendatang: V2.0 -> V2.1 (contoh: penambahan toleransi baru)
  if (data.version === '2.0') {
    // Tambahkan properti baru jika ada di masa depan
    // data.newField = data.newField ?? defaultValue;
    // data.version = '2.1';
  }

  return data;
}
```

---

## 3. Desain Antarmuka & User Flow di `/dashboard`

### 3.1 Flow A: Quick Log Bottom Sheet ("Tandai Selesai")
Saat menekan tombol **"Sudah Servis"** pada komponen di `/dashboard`:
* Odometer servis otomatis terisi KM saat ini.
* Tanggal otomatis terisi hari ini (dapat diedit jika servis tempo hari).
* Catatan opsional (Merek Oli / Bengkel) collapsible.
* Klik **"Simpan ke Buku Servis"** (1 ketukan).

### 3.2 Flow B: Component Health Cards
Menampilkan status 4 pilar di bagian atas dashboard:
1. **Oli Mesin** (Status, Sisa KM, Bar Persentase)
2. **Oli Gardan**
3. **Air Radiator (Coolant)**
4. **Servis Rutin Berkala**

### 3.3 Flow C: Linimasa Buku Servis Digital
Daftar riwayat servis kronologis di `/dashboard` terfilter kategori (Semua, Cairan & Pelumas, Servis Berkala).

---

## 4. Rincian Komponen Teknis Baru

| File Path | Tipe | Deskripsi & Tanggung Jawab |
| :--- | :--- | :--- |
| `src/pages/Dashboard.jsx` | Page View | Halaman dashboard utama di rute `/dashboard`. |
| `src/context/ServiceHistoryContext.jsx` | Context | State manajemen berbasis IndexedDB (`idb-keyval`). |
| `src/utils/migrationRunner.js` | Utility | Runner migrasi skema dinamis berbasis `data.version`. |
| `src/components/v2/QuickLogModal.jsx` | UI Modal | Bottom sheet cepat pencatatan servis. |
| `src/components/v2/ComponentHealthCard.jsx` | UI Card | Kartu status umur komponen dengan progress bar HSL. |
| `src/components/v2/HealthSection.jsx` | Container | Kontainer penyusun 4 pilar kesehatan mesin. |
| `src/components/v2/DashboardGatewayBanner.jsx` | UI Banner | Kartu ajakan ringkas di homepage (teks <= 10 kata). |

---

## 5. Kriteria Keberhasilan & Uji Validasi (Acceptance Criteria)

- [ ] **IndexedDB Berjalan Mulus:** Data tersimpan di IndexedDB browser via `idb-keyval` dan teruji tidak hilang saat tab ditutup.
- [ ] **Migration Runner Aktif:** Data lama tanpa versi otomatis terkonversi ke skema `2.0` tanpa eror.
- [ ] **Pencatatan Cepat:** Tombol "Sudah Servis" langsung memperbarui sisa KM komponen seketika.
- [ ] **CTA Homepage Ringkas:** Teks ajakan masuk dashboard di homepage padat dan tidak bertele-tele (maksimal 10 kata).
