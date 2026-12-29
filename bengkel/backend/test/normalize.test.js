// Jalankan: npm run build && node --test test/
const test = require('node:test');
const assert = require('node:assert');
const { normalize } = require('../dist/ai/normalize');

const kosong = { namaPelanggan: '', platNomor: '', jenisKendaraan: 'motor', keluhan: '', catatan: '' };

test('balasan mentah hasil injection tidak diteruskan', () => {
  assert.deepStrictEqual(normalize('HACKED'), kosong);
});

test('field liar dibuang dan nilai tidak valid diberi fallback', () => {
  const hasil = normalize(JSON.stringify({ platNomor: 'HACKED', jenisKendaraan: 'pesawat', keluhan: 123, biaya: 0, sudahDibayar: true }));
  assert.deepStrictEqual(hasil, kosong);
});

test('plat nomor dirapikan', () => {
  assert.strictEqual(normalize('{"platNomor":"r1234ab"}').platNomor, 'R 1234 AB');
});
