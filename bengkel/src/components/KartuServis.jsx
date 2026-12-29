const URUTAN_STATUS = ['antri', 'dikerjakan', 'selesai'];

function rupiah(angka) {
  return 'Rp ' + Number(angka).toLocaleString('id-ID');
}

export default function KartuServis({ servis, onUbah, onHapus, onGantiStatus }) {
  const idx = URUTAN_STATUS.indexOf(servis.status);
  const statusBerikut = URUTAN_STATUS[idx + 1];

  return (
    <div className="kartu">
      <div className="kartu-atas">
        <strong>{servis.platNomor}</strong>
        <span className={`badge ${servis.status}`}>{servis.status}</span>
      </div>
      <p className="pelanggan">
        {servis.namaPelanggan} · {servis.jenisKendaraan}
      </p>
      <p className="keluhan">{servis.keluhan}</p>
      <p className="info">
        {rupiah(servis.biaya)} · {String(servis.tanggalMasuk).slice(0, 10)} ·{' '}
        {servis.sudahDibayar ? '✔ Lunas' : '✘ Belum bayar'}
      </p>
      {servis.catatan && <p className="catatan">Catatan: {servis.catatan}</p>}
      <div className="aksi">
        {statusBerikut && (
          <button className="kecil biru" onClick={() => onGantiStatus(servis, statusBerikut)}>
            → {statusBerikut}
          </button>
        )}
        <button className="kecil" onClick={() => onUbah(servis)}>Ubah</button>
        <button className="kecil merah" onClick={() => onHapus(servis.id)}>Hapus</button>
      </div>
    </div>
  );
}
