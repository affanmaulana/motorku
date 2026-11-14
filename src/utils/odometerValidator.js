/**
 * Motorku V2 — Odometer Anomaly Validator
 * Detects whether an odometer update is a drop (possible typo) or a spike (gap of months).
 */

export function validateOdometerChange(currentKm, newKm, lastUpdateDate) {
  const current = Number(currentKm) || 0;
  const next = Number(newKm) || 0;

  // Skenario 1: Angka sama persis
  if (current === next) {
    return { type: 'identical', shouldBlock: false, diff: 0 };
  }

  // Skenario 2: KM Menurun (Penurunan drastis / potensi typo)
  if (next < current) {
    const diff = current - next;
    return {
      type: 'drop',
      diff,
      title: 'Odometer Lebih Rendah',
      message: `Angka yang kamu masukkan (${next.toLocaleString('id-ID')} KM) lebih kecil dari odometer tercatat sebelumnya (${current.toLocaleString('id-ID')} KM).`,
      question: 'Apakah kamu salah ketik angka, atau baru saja memasang spidometer motor baru?',
      confirmLabel: 'Lanjutkan (Spidometer Baru)',
      cancelLabel: 'Koreksi Angka'
    };
  }

  // Skenario 3: Lonjakan drastis (> 2.000 KM)
  const diff = next - current;
  if (diff >= 2000) {
    // Estimasi selang hari jika lastUpdateDate tersedia
    let daysPassed = 0;
    if (lastUpdateDate) {
      try {
        const last = new Date(lastUpdateDate).getTime();
        const now = Date.now();
        daysPassed = Math.max(0, Math.round((now - last) / (1000 * 60 * 60 * 24)));
      } catch {
        daysPassed = 0;
      }
    }

    return {
      type: 'spike',
      diff,
      daysPassed,
      title: 'Konfirmasi Pembaruan Odometer',
      message: `Odometer motormu bertambah cukup jauh (+${diff.toLocaleString('id-ID')} KM)${daysPassed > 30 ? ` dalam selang waktu sekitar ${Math.round(daysPassed / 30)} bulan` : ''}.`,
      question: 'Apakah kamu baru sempat memperbarui setelah beberapa bulan tidak membuka aplikasi?',
      impactText: 'Beberapa komponen (seperti oli mesin & oli gardan) mungkin akan langsung berubah status menjadi Waktunya Ganti atau Lewat Jadwal sesuai jarak tempuh baru ini.',
      confirmLabel: 'Ya, Angka Sudah Benar',
      cancelLabel: 'Periksa Ulang'
    };
  }

  // Skenario 4: Pembaruan normal (< 2.000 KM kenaikan)
  return { type: 'normal', diff, shouldBlock: false };
}
