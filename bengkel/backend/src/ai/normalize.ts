export interface DraftServis {
  namaPelanggan: string;
  platNomor: string;
  jenisKendaraan: 'motor' | 'mobil';
  keluhan: string;
  catatan: string;
}

// Hanya string, tanpa karakter kontrol/tag, dan tidak melebihi batas
function teks(nilai: unknown, maks: number): string {
  if (typeof nilai !== 'string') return '';
  const bersih = nilai.replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim();
  return bersih.length <= maks ? bersih : '';
}

function plat(nilai: unknown): string {
  const p = teks(nilai, 15).toUpperCase().replace(/[\s.\-\u2010-\u2015]/g, '');
  const cocok = p.match(/^([A-Z]{1,2})(\d{1,4})([A-Z]{0,3})$/);
  return cocok ? cocok.slice(1).filter(Boolean).join(' ') : '';
}

// Output model TIDAK dipercaya: hanya field yang dikenal yang diambil,
// sisanya (biaya, status, sudahDibayar, dll.) dibuang.
export function normalize(mentah: string): DraftServis {
  let data: any = {};
  try {
    const hasil = JSON.parse(mentah);
    if (hasil && typeof hasil === 'object' && !Array.isArray(hasil)) data = hasil;
  } catch {
    // bukan JSON: semua field memakai fallback
  }
  return {
    namaPelanggan: teks(data.namaPelanggan, 60),
    platNomor: plat(data.platNomor),
    jenisKendaraan: data.jenisKendaraan === 'mobil' ? 'mobil' : 'motor',
    keluhan: teks(data.keluhan, 300),
    catatan: teks(data.catatan, 200),
  };
}
